import { WEAPONS, CLASSES, SKINS, SUITS, HP, ROUND_MS, weaponById, Gun, Body, Match, damageOf, damageTo } from './core.js';
import { LANGS, guess, setLang, lang, tr, trf, decimal } from './lang.js';
import { drawFighter, drawSuit, loadSuit, mannequin } from './suits.js';
import { mazeMenu, wireMaze, mazeInfo, mazeRun, voice } from './mazeview.js';
import { teamMenu, wireTeam, teamInfo, teamRun } from './teamview.js';
import { feel, recoil, awake, share as shareIt, canShare, canFeel, setFeel, inApp } from './phone.js';
import { Haunt, GHOSTS, REACH, touches, axes, axesDrag, heading, local, project, wrap } from './ghosts.js';
import { HEROES, NAMES } from './team.js';

const $ = id => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); for (const k of ['textContent', 'alt']) if (k in props) e[k] = tr(props[k]); e.append(...kids.map(tr)); return e; };
const store = { get(k) { try { return localStorage.getItem('duel.' + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem('duel.' + k, v); } catch { /* приватный режим */ } } };
const known = (list, v) => list.some(([k]) => k === v) ? v : '';

// С собой три вида: основное, пистолет и мачете (только против призраков).
const old = weaponById(store.get('weapon'));
const pickOr = (id, ok, alt) => { const w = weaponById(id); return w && ok(w) ? w : alt; }, isMain = w => w.cls !== 'pistol' && w.cls !== 'melee', isSide = w => w.cls === 'pistol', isBlade = w => w.cls === 'melee';
let main = pickOr(store.get('main') || old?.id, isMain, weaponById('s1')), side = pickOr(store.get('side') || old?.id, isSide, WEAPONS[0]), knife = pickOr(store.get('blade'), isBlade, weaponById('k1'));
let weapon = main, shown = main, kit = [], slot = 0, drawnAt = -1e6, swings = 0, dealt = 0, where = '';
let skin = known(SKINS, store.get('skin') || ''), suit = known(SUITS, store.get('suit') || '');
let panel = 'gun', tab = main.cls, note = '', warn = false;
let haunt = null, match = null, enemy = { suit: '' };
const art = (kind, w, s) => `art/${kind}_${w.id}${s ? '_' + s : ''}.webp`;

// ---------- звук ----------
const audio = { ctx: null, buf: {} };
const SOUNDS = [...new Set(WEAPONS.map(w => w.cal.sound)), 'mag_out', 'mag_in', 'empty', 'hit', 'hurt', 'beep', 'go', 'win', 'lose', 'g1', 'g2', 'g3', 'bite', 'gdie', 'heal', 'pump', 'bolt', 'swap', 'swing', 'clap', 'chop', 'hak1', 'hak2', 'hak3', 'hak4', 'quack', 'pop', 'splat', 'reel', 'gate', 'beam', 'boss', 'groan', 'smash', 'power', 'boom', 'honk', 'spin'];
function wakeAudio() {
  if (!audio.ctx) {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    audio.ctx = new C();
    for (const n of SOUNDS) fetch(`snd/${n}.mp3`).then(r => r.arrayBuffer()).then(b => audio.ctx.decodeAudioData(b)).then(b => audio.buf[n] = b).catch(() => {});
  }
  if (audio.ctx.state !== 'running') audio.ctx.resume().catch(() => {});
}
addEventListener('pointerup', wakeAudio);
let mute = store.get('mute') === '1'; setFeel(store.get('still') !== '1');
// Что чувствует рука вместе со звуком. Только для своих событий: у чужих и дальних звуков указана сторона.
const TOUCH = { hurt: 'hurt', bite: 'hurt', win: 'win', lose: 'lose', heal: 'light', mag_out: 'light', mag_in: 'medium', empty: 'tick', swap: 'light', pump: 'medium', bolt: 'medium', go: 'medium', beep: 'light', gdie: 'medium', chop: 'heavy', reel: 'medium', power: 'heavy', gate: 'medium', boss: 'quake' };
function play(n, vol = 1, rate = 1, side) {
  if (side === undefined && TOUCH[n]) feel(TOUCH[n]);
  const b = audio.buf[n]; if (mute || !b || audio.ctx.state !== 'running') return;
  const s = audio.ctx.createBufferSource(), g = audio.ctx.createGain();
  s.buffer = b; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g); if (side && audio.ctx.createStereoPanner) { const p = audio.ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, side)); g.connect(p).connect(audio.ctx.destination); } else g.connect(audio.ctx.destination); s.start();
}

// Мелодия меню: её записал автор игры. Вступление звучит один раз, дальше круг без шва. В бою затихает.
const LOOP = [0.4000, 38.6447], tune = { on: store.get('nomusic') !== '1', buf: null, src: null, vol: null, asked: false };
function music() {
  const x = audio.ctx, want = tune.on && !mute && !document.hidden && !playing() && !mazeInfo() && !teamInfo();
  if (!x || x.state !== 'running') return;
  if (want && !tune.asked) { tune.asked = true; fetch('snd/menu.mp3').then(r => r.arrayBuffer()).then(b => x.decodeAudioData(b)).then(b => { tune.buf = b; }).catch(() => { tune.asked = false; }); }
  if (want && tune.buf && !tune.src) { const s = tune.src = x.createBufferSource(), v = tune.vol = x.createGain(); s.buffer = tune.buf; s.loop = true; [s.loopStart, s.loopEnd] = LOOP; v.gain.value = .34; s.connect(v).connect(x.destination); s.start(); }
  if (!want && tune.src) { const { src, vol } = tune; tune.src = null; vol.gain.setValueAtTime(vol.gain.value, x.currentTime); vol.gain.linearRampToValueAtTime(0, x.currentTime + .45); src.stop(x.currentTime + .5); }
}
setInterval(music, 250); document.addEventListener('visibilitychange', music);

// ---------- камера и поиск человека ----------
const cam = $('cam');
const SCALES = [1, .6, .36, .22];
const eye = { stream: null, model: null, loading: null, body: null, step: 0, last: 0, frame: -1, ms: 0, crop: document.createElement('canvas') };

function loadModel() {
  return eye.loading ||= (async () => {
    const v = await import('./vendor/vision_bundle.mjs');
    const files = await v.FilesetResolver.forVisionTasks('./vendor/wasm');
    const make = delegate => v.PoseLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: './vendor/pose.task', delegate }, runningMode: 'VIDEO', numPoses: 1 });
    eye.model = await make('GPU').catch(() => make('CPU'));
  })().catch(e => { eye.loading = null; throw e; });
}
async function openCamera() {
  if (eye.stream?.getVideoTracks()[0]?.readyState === 'live') return;
  if (!navigator.mediaDevices?.getUserMedia) throw new Error('Этот браузер не даёт доступ к камере. Откройте ссылку в Safari или Chrome.');
  try {
    eye.stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } } });
  } catch (e) {
    throw new Error(e.name === 'NotAllowedError' ? inApp() ? 'Камера запрещена. Откройте настройки телефона, найдите там эту игру и включите камеру.' : 'Камера запрещена. На iPhone нажмите значок слева от адреса, «Настройки веб-сайта», «Камера», «Разрешить», и обновите страницу.' : 'Камера не включилась. Закройте другие приложения с камерой и попробуйте ещё раз.');
  }
  cam.srcObject = eye.stream; await cam.play().catch(() => {});
}
function closeCamera() { eye.stream?.getTracks().forEach(t => t.stop()); eye.stream = null; cam.srcObject = null; eye.body = null; }

function look(now) {
  if (!eye.model || cam.readyState < 2 || !cam.videoWidth || now - eye.last < Math.max(45, eye.ms * 1.6) || cam.currentTime === eye.frame) return;
  eye.last = now; eye.frame = cam.currentTime;
  // Если на полном кадре никого нет, рассматриваем увеличенный центр: мелкие фигуры модель не видит.
  const vw = cam.videoWidth, vh = cam.videoHeight, s = SCALES[eye.step], w = vw * s, h = vh * s, k = Math.min(1, 640 / Math.max(w, h)), c = eye.crop;
  const cw = Math.round(w * k), ch = Math.round(h * k);
  if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch; }
  c.getContext('2d').drawImage(cam, (vw - w) / 2, (vh - h) / 2, w, h, 0, 0, cw, ch);
  let pose; const t0 = performance.now();
  try { pose = eye.model.detectForVideo(c, now).landmarks[0]; } catch (e) { console.warn('pose', e); return; }
  eye.ms += (performance.now() - t0 - eye.ms) * .1;
  // Единица измерения: короткая сторона кадра. Так разброс одинаков в любом положении телефона.
  const unit = Math.min(vw, vh);
  const b = pose && Body.from(pose.map(p => ({ x: (p.x - .5) * w / unit, y: (p.y - .5) * h / unit, c: p.visibility ?? 1 })), now);
  if (b) { eye.body = b; if (eye.step && b.scale / s > .42) eye.step--; } else eye.step = (eye.step + 1) % SCALES.length;
}

// ---------- связь ----------
const net = { peer: null, conn: null, host: false, heard: 0, beat: 0, code: '' };
const PREFIX = 'duelcam1-';
function hangUp() { const { peer, conn } = net; net.peer = net.conn = null; try { conn?.close(); } catch { /* уже закрыто */ } peer?.destroy(); }
const send = m => { if (net.conn?.open) net.conn.send(m); };
function wire(conn) {
  net.conn = conn;
  conn.on('open', () => {
    if (net.conn !== conn) return;
    net.heard = net.beat = performance.now(); send('H|' + suit);
    match = new Match(net.host, send, onMatch); closeSheet(); say('Соперник на связи. Выберите оружие и нажмите «Готов».'); play('go');
  });
  conn.on('data', m => {
    if (net.conn !== conn || typeof m !== 'string') return;
    net.heard = performance.now();
    if (m === '.') return;
    if (m.startsWith('H|')) { enemy.suit = known(SUITS, m.slice(2)); loadSuit(enemy.suit); return; }
    if (m === 'B') return leave('Соперник вышел из боя.');
    match?.receive(m, performance.now()); if (!playing()) drawBar();
  });
  conn.on('close', () => { if (net.conn === conn) leave('Соперник отключился.'); });
}
const NETFAIL = 'Не получилось соединиться. Проверьте интернет на обоих телефонах или подключитесь к одному Wi-Fi.';
function newPeer(id) {
  if (!window.Peer) { leave(NETFAIL); return null; }
  const p = id ? new window.Peer(id) : new window.Peer(); net.peer = p;
  p.on('error', e => {
    if (net.peer !== p) return;
    if (e.type === 'unavailable-id') { hangUp(); return host(); }
    if (match) return; // Служба знакомств больше не нужна: телефоны уже связаны напрямую.
    leave(e.type === 'peer-unavailable' ? 'Боя с таким кодом нет. Проверьте цифры, и пусть соперник не закрывает экран с кодом.' : NETFAIL);
  });
  return p;
}
function host() {
  net.host = true; net.code = String(10000 + Math.floor(Math.random() * 90000));
  const p = newPeer(PREFIX + net.code); if (!p) return;
  p.on('connection', c => { if (net.conn) return c.close(); wire(c); });
  showCode();
}
function join(code) {
  net.host = false; const p = newPeer(); if (!p) return;
  sheet(el('h2', { textContent: 'Соединяемся', className: 'wait' }), el('p', { textContent: trf('Бой {0}. Обычно это занимает несколько секунд.', code) }), row(btn('Отмена', () => leave(''))));
  p.on('open', () => wire(p.connect(PREFIX + code, { reliable: true })));
  setTimeout(() => { if (net.peer === p && !match) leave(NETFAIL); }, 20000);
}
function leave(text) {
  if (match || net.conn) send('B');
  const c = net.conn; net.conn = null; match = haunt = null; enemy.suit = '';
  const p = net.peer; net.peer = null; setTimeout(() => { try { c?.close(); } catch { /* уже закрыто */ } p?.destroy(); }, 200);
  closeArena(); closeCamera(); closeSheet(); say(text || '', !!text);
}
setInterval(() => {
  if (!match) return;
  const now = performance.now(), stall = now - net.beat; net.beat = now;
  // Если подвис сам телефон, соперник не виноват: сдвигаем отсчёт тишины на время паузы.
  if (stall > 2500) net.heard += stall - 1000;
  send('.'); if (now - net.heard > 12000) leave('Связь с соперником пропала.');
}, 1000);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { trigger = null; if (playing()) freeze(); if (playing() && match) leave('Вы свернули игру, поэтому бой прерван.'); } else if (playing()) cam.play().catch(() => {}); else if (net.peer?.disconnected && !net.peer.destroyed && !match) net.peer.reconnect();
});
addEventListener('pagehide', () => send('B'));

// ---------- поворот телефона ----------
const tilt = { on: false, yaw: 0, pitch: 0, a: null, drag: null };
addEventListener('deviceorientation', e => { if (e.alpha === null || e.beta === null) return; tilt.on = true; tilt.a = [e.alpha, e.beta, e.gamma]; });
/** iPhone показывает запрос только в ответ на касание, поэтому вызываем сразу по нажатию. */
function askMotion() { try { return window.DeviceOrientationEvent?.requestPermission?.().catch(() => 'denied'); } catch { return null; } }
function sight() { return tilt.on ? axes(...tilt.a, screen.orientation?.angle ?? window.orientation ?? 0) : axesDrag(tilt.yaw, tilt.pitch); }

// ---------- призраки ----------
const gart = {};
function loadGhosts() {
  for (const k of Object.keys(GHOSTS)) if (!gart[k]) {
    const im = new Image(); gart[k] = { im, flash: null }; im.onload = () => {
      const c = el('canvas', { width: im.width, height: im.height }), x = c.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(255,255,255,.75)'; x.fillRect(0, 0, c.width, c.height); gart[k].flash = c;
    }; im.src = `art/g_${k}.webp`;
  }
}
function survive() { haunt = new Haunt(); shots = hits = heads = 0; if (!tilt.on) tilt.yaw = tilt.pitch = 0; closeSheet(); openArena(); lastTick = performance.now(); }
let lastTick = 0, view = null, seen = [], heads = 0;
const accuracy = () => shots ? Math.round(hits / shots * 100) : 0;
/** Фокус камеры в пикселях экрана: у главной камеры iPhone при видео около 62° по длинной стороне. */
function focal() { const w = cam.videoWidth || 1280, h = cam.videoHeight || 720; return pxPerUnit() * Math.max(w, h) / Math.min(w, h) / 2 / Math.tan(31 * Math.PI / 180); }
function hauntTick(now) {
  view = sight(); const dt = Math.min(250, now - lastTick); lastTick = now; // после сворачивания призраки не успевают подлететь
  const h = heading(view), F = focal(), pan = z => Math.sin(wrap(z.az - h));
  for (const { e, z } of haunt.tick(dt, h)) {
    if (e === 'wave') play('go'); else if (e === 'spawn') play(GHOSTS[z.kind].cry, .55, .92 + Math.random() * .16, pan(z));
    else if (e === 'bite') { hurtAt = now; play('bite'); play(GHOSTS[z.kind].cry, .5, 1.2, pan(z)); }
    else if (e === 'clear') play('win', .6); else if (e === 'over') hauntOver();
  }
  seen = haunt.list.map(z => { const k = GHOSTS[z.kind], p = project(view, z.az, z.el, z.d); return p && { z, k, x: CW / 2 + p.x * F, y: CH / 2 + p.y * F, s: F * k.tall / p.z, roll: p.roll }; }).filter(Boolean).sort((a, b) => b.z.d - a.z.d);
  locked = !!target(0, 0);
}
/** Ближайший призрак под точкой экрана (сдвиг от прицела в пикселях). */
function target(dx, dy) {
  for (let i = seen.length - 1; i >= 0; i--) {
    const v = seen[i]; if (v.z.dead) continue; const X = CW / 2 + dx - v.x, Y = CH / 2 + dy - v.y, c = Math.cos(v.roll), s = Math.sin(v.roll), part = touches((X * c + Y * s) / v.s, (X * s - Y * c) / v.s);
    if (part) return { v, part };
  }
  return null;
}
const kitAt = k => { const p = project(view, k.az, k.el + .015 * Math.sin(haunt.t / 300), k.d); return p && { x: CW / 2 + p.x * focal(), y: CH / 2 + p.y * focal(), r: Math.max(16 * u, focal() * .2 / p.z), roll: p.roll }; };
/** Все дробины одного выстрела: урон по каждому призраку складывается. */
function hauntFire(now, shot) {
  const sum = new Map(); let ok = false;
  for (const [dx, dy] of shot) {
    const c = haunt.kits.find(k => { const p = kitAt(k); return p && Math.hypot(CW / 2 + dx - p.x, CH / 2 + dy - p.y) < p.r * 1.3; });
    if (c) { haunt.take(c); play('heal'); ok = true; continue; }
    const t = target(dx, dy); if (!t) continue;
    const q = sum.get(t.v) || { n: 0, head: false }; q.n++; q.head ||= t.part === 'head'; sum.set(t.v, q);
  }
  for (const [v, q] of sum) strike(now, v, weapon.cal.damage * q.n, q.head);
  if (ok || sum.size) hits++;
}
function strike(now, v, damage, head) {
  if (head) heads++; const r = haunt.hit(v.z, damage); hitAt = now; dealt = damage; where = ''; play(r === 'kill' ? 'gdie' : 'hit', r === 'kill' ? .9 : .6); burst(now, r === 'kill' ? 34 : 7, `rgb(${v.k.glow})`); return r;
}
let lastHek = 0;
/** Выдох «хэк» на замахе: голос автора игры, четыре варианта, один и тот же два раза подряд не звучит. */
function grunt() { let i; do i = 1 + Math.floor(Math.random() * 4); while (i === lastHek); lastHek = i; play('hak' + i, .8, .95 + Math.random() * .1); }
/** Взмах «Дублем»: бьёт одного, ближайшего призрака рядом с прицелом. */
function slash(now) {
  shotAt = now; swings++; play('swing', .75, (knife.id === 'k2' ? .74 : .93) + Math.random() * .14); grunt(); let any = false;
  // Только один, ближайший: seen отсортирован от дальних к ближним.
  const v = seen.filter(v => !v.z.dead && v.z.d <= knife.reach && Math.hypot(v.x - CW / 2, v.y - CH / 2) < v.s * .5 + 40 * u).pop();
  if (v) { any = true; if (strike(now, v, knife.cal.damage, false) === 'kill') { haunt.hp = Math.min(HP, haunt.hp + knife.heal); play('heal', .5); } }
  for (const c of [...haunt.kits]) { const p = kitAt(c); if (p && c.d < 4 && Math.hypot(p.x - CW / 2, p.y - CH / 2) < p.r + 60 * u) { haunt.take(c); play('heal'); } }
  if (any) setTimeout(() => { if (playing()) { play('chop', .9, (knife.id === 'k2' ? .78 : .94) + Math.random() * .12); if (knife.id === 'k1') play('clap', .45); } }, 90);
}
let frozen = false;
/** Пауза у призраков. В дуэли её нет: соперник живой и ждать не обязан. */
function freeze() {
  if (!haunt || haunt.state === 'over' || frozen) return; frozen = true; trigger = null;
  $('over').replaceChildren(el('h2', { textContent: 'Пауза' }), btn('Продолжить', () => { frozen = false; $('over').hidden = true; lastTick = performance.now(); }, 'main'), btn('Выйти', () => leave(''))); $('over').hidden = false;
}
function hauntOver() {
  trigger = null; play('lose'); const was = +store.get('ghosts') || 0, record = haunt.wave > was; if (record) store.set('ghosts', haunt.wave);
  $('over').replaceChildren(el('h2', { textContent: trf('Волна {0}', haunt.wave) }), el('p', { textContent: record ? 'Это новый рекорд.' : trf('Рекорд: волна {0}.', was) }), el('p', { textContent: trf('Призраков {0}, точность {1}%, в голову {2}', haunt.kills, accuracy(), heads) }), btn('Ещё раз', survive, 'main'), btn('Выйти', () => leave('')));
  $('over').hidden = false;
}
function drawGhost(v) {
  const { z, k, x, y, s, roll } = v, a = gart[z.kind], [fw, fh, top, w, h] = k.art; if (!a?.im.complete || !a.im.naturalWidth) return;
  const t = haunt.t, age = t - z.born, die = z.dead ? Math.min(1, (t - z.dead) / 650) : 0, show = Math.min(1, age / 650), strike = z.d <= REACH && !z.dead ? 1 + .12 * Math.sin(Math.min(1, 1 - (z.bite - t) / 900) * Math.PI / 2) : 1;
  g.save(); g.translate(x, y); g.rotate(roll);
  const glow = g.createRadialGradient(0, 0, s * .1, 0, 0, s * .85); glow.addColorStop(0, `rgba(${k.glow},${.34 * (1 - die)})`); glow.addColorStop(1, `rgba(${k.glow},0)`); g.globalAlpha = show; g.fillStyle = glow; g.fillRect(-s, -s, s * 2, s * 2);
  if (age < 700) { g.globalAlpha = 1 - age / 700; g.strokeStyle = `rgb(${k.glow})`; g.lineWidth = Math.max(1.5 * u, s * .03); g.beginPath(); g.ellipse(0, 0, s * (.15 + .5 * age / 700), s * (.2 + .55 * age / 700), 0, 0, 7); g.stroke(); }
  // Поражённый тает, вытягиваясь вверх.
  g.globalAlpha = show * (.93 - .10 * Math.sin(t / 260 + z.phase)) * (1 - die); g.scale(strike * (1 + die * .35) * (.7 + .3 * show), strike * (1 + die * .9) * (.7 + .3 * show)); g.translate(0, -die * s * .18);
  const f = Math.floor(t / 85 + z.phase * 10) % 10; g.drawImage(!z.dead && t - z.hurt < 80 && a.flash ? a.flash : a.im, f * fw, 0, fw, fh, -w * s / 2, -top * s, w * s, h * s);
  if (!z.dead && z.hp < k.hp) { const bw = s * .34, by = -top * s - Math.max(8 * u, s * .06), bh = Math.max(3 * u, s * .018); g.globalAlpha = 1; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(-bw / 2, by, bw, bh); g.fillStyle = RED; g.fillRect(-bw / 2, by, bw * z.hp / k.hp, bh); }
  g.restore();
}
function drawKit(k, now) {
  const p = kitAt(k); if (!p) return; const r = p.r; g.save(); g.translate(p.x, p.y); g.rotate(p.roll); if (k.until - haunt.t < 2500 && Math.floor(now / 160) % 2) g.globalAlpha = .35;
  g.fillStyle = '#f7f6f2'; g.strokeStyle = '#17181a'; g.lineWidth = r * .1; g.beginPath(); g.rect(-r, -r * .7, r * 2, r * 1.5); g.fill(); g.stroke(); g.beginPath(); g.rect(-r * .35, -r * .95, r * .7, r * .25); g.stroke();
  g.fillStyle = '#2f9e4f'; g.fillRect(-r * .16, -r * .48, r * .32, r * 1.05); g.fillRect(-r * .52, -r * .11, r * 1.04, r * .32); g.restore();
}
/** Стрелки вокруг прицела к тем, кого не видно: в любую сторону, вплотную красные. */
function arrows(cx, cy) {
  const rx = Math.min(CW * .36, CW / 2 - 96 * u), ry = Math.min(CH * .3, 150 * u);
  for (const z of haunt.list) {
    if (z.dead) continue; const v = seen.find(q => q.z === z); if (v && v.x > 0 && v.x < CW && v.y > 0 && v.y < CH) continue;
    const p = local(view, z.az, z.el, z.d); if (p.z < 0) { p.x = (p.x < 0 ? -1 : 1) * Math.max(Math.abs(p.x), 1); p.y *= .3; }
    const n = Math.hypot(p.x, p.y) || 1, dx = p.x / n, dy = p.y / n, near = z.d < 2.8, s = (near ? 17 : 12) * u, x = cx + dx * rx, y = cy + dy * ry;
    g.save(); g.translate(x, y); g.rotate(Math.atan2(dy, dx)); g.beginPath(); g.moveTo(s, 0); g.lineTo(-s * .6, -s * .85); g.lineTo(-s * .25, 0); g.lineTo(-s * .6, s * .85); g.closePath(); g.fillStyle = near ? (Math.floor(haunt.t / 160) % 2 ? WHITE : RED) : `rgb(${GHOSTS[z.kind].glow})`; g.strokeStyle = 'rgba(0,0,0,.65)'; g.lineWidth = 2.5 * u; g.stroke(); g.fill(); g.restore();
  }
}
function hauntHud(now, L, R, y, cx, cy) {
  const b = haunt.state === 'break', first = !haunt.wave;
  text(b && first ? 'Призраки' : trf('Волна {0}', haunt.wave), L + 20 * u, y, 15, WHITE); text(b ? first ? '' : trf('Точность {0}%', accuracy()) : trf('Осталось {0}', haunt.left), cx, y, 17, WHITE, { w: 600, align: 'center' });
  const y2 = y + 28 * u; battery(L + 6 * u, y2 - 13 * u, 52 * u, 18 * u, haunt.hp, now); text(String(haunt.hp), L + 68 * u, y2 + 1 * u, 17, haunt.hp <= 25 ? RED : WHITE, { w: 700, face: COND });
  if (!b) return arrows(cx, cy);
  const s = Math.ceil((haunt.ends - haunt.t) / 1000);
  text(first ? 'Призраки летят из углов' : trf('Волна {0} пройдена', haunt.wave), cx, cy - 78 * u, 20, WHITE, { w: 700, align: 'center' });
  text(first ? (tilt.on ? 'Стойте на месте и поворачивайтесь' : 'Водите пальцем, чтобы осмотреться') : trf('Здоровье +25, в голову {0}', heads), cx, cy - 55 * u, 15, WHITE, { align: 'center' });
  text(trf(first ? 'Начало через {0}' : 'Следующая через {0}', s), cx, cy - 30 * u, 15, DIM, { align: 'center' });
  const w = 78 * u, by = cy + 48 * u; g.beginPath(); g.rect(cx - w, by - 20 * u, w * 2, 40 * u); g.fillStyle = 'rgba(0,0,0,.45)'; g.fill(); g.strokeStyle = WHITE; g.lineWidth = 1.6 * u; g.stroke(); text('Начать сейчас', cx, by + 5.5 * u, 15, WHITE, { w: 600, align: 'center' });
  zones.push({ x: cx, y: by, r: 0, w, h: 24 * u, act: () => haunt?.skip() });
}

// ---------- меню ----------
const btn = (t, fn, cls = '', props = {}) => el('button', { type: 'button', textContent: t, className: 'btn ' + cls, onclick: fn, ...props });
const row = (...b) => el('div', { className: 'row' }, ...b);
function sheet(...kids) { $('sheet').replaceChildren(...kids); $('sheet').hidden = false; $('sheet').scrollTop = 0; $('menu').inert = true; }
function closeSheet() { $('sheet').hidden = true; $('menu').inert = false; }
function say(t, bad = false) { note = t; warn = bad; drawBar(); }

function drawMenu() {
  const w0 = shown, blade = isBlade(w0);
  $('gname').textContent = tr(w0.name); $('gcal').textContent = w0.slow ? trf('бег −{0}%', Math.round(100 - w0.slow * 100)) : tr(w0.cal.label);
  $('stats').replaceChildren(...(blade ? [['Урон', w0.cal.damage], ['Дальность', trf('{0} м', Math.round(w0.reach))], ['Темп', trf('{0} в мин', w0.rpm)], ['За призрака', trf('+{0} здоровья', w0.heal)]]
    : [['Голова/грудь/нога', ['head', 'body', 'leg'].map(z => Math.min(HP, damageTo(w0, z) * w0.pellets)).join('/')], ['Магазин', w0.mag], w0.cls === 'sniper' ? ['Прицел', w0.zoom + '×'] : ['Темп', w0.auto ? trf('{0} в мин', w0.rpm) : 'одиночный'], ['Перезарядка', trf('{0} с', decimal((w0.reload / 1000).toFixed(1)))]])
    .map(([k, v]) => el('div', {}, el('dt', { textContent: k }), el('dd', { textContent: v }))));
  for (const k of ['gun', 'skin', 'suit']) $('p-' + k).hidden = k !== panel;
  $('seg').replaceChildren(...[['gun', 'Оружие'], ['skin', 'Раскраска'], ['suit', 'Костюм']].map(([k, t]) => { const b = el('button', { type: 'button', textContent: t, onclick: () => { panel = k; drawMenu(); } }); b.setAttribute('aria-pressed', k === panel); return b; }));
  $('load').replaceChildren(...[[main, 'Основное'], [side, 'Пистолет'], [knife, 'Ближний бой']].map(([w, t]) => { const b = el('button', { type: 'button', onclick: () => { shown = w; tab = w.cls; panel = 'gun'; drawMenu(); } }, el('img', { src: art('icon', w, skin), alt: `${tr(t)}: ${tr(w.name)}` })); b.setAttribute('aria-pressed', w === shown); return b; }));
  $('tabs').replaceChildren(...CLASSES.map(([k, t]) => { const b = el('button', { type: 'button', textContent: t, onclick: () => { tab = k; drawMenu(); } }); b.setAttribute('aria-pressed', k === tab); return b; }));
  $('cards').replaceChildren(...WEAPONS.filter(w => w.cls === tab).map(w => {
    const b = el('button', { type: 'button', onclick: () => choose(() => { shown = w; if (isSide(w)) { side = w; store.set('side', w.id); } else if (isMain(w)) { main = w; store.set('main', w.id); } else { knife = w; store.set('blade', w.id); } play(w.id === 'k1' ? 'clap' : isBlade(w) ? 'chop' : 'mag_in', .6); }) }, el('img', { src: art('icon', w, skin), alt: '' }), el('b', { textContent: w.name, className: tr(w.name).length > 9 ? 'long' : '' }), el('span', { textContent: w.cal.label }));
    b.setAttribute('aria-pressed', w === main || w === side || w === knife); return b;
  }));
  $('skins').replaceChildren(...SKINS.map(([k, t]) => { const b = el('button', { type: 'button', onclick: () => choose(() => { skin = k; store.set('skin', k); }) }, el('img', { src: art('icon', w0, k), alt: '' }), el('b', { textContent: t })); b.setAttribute('aria-pressed', k === skin); return b; }));
  if (!$('suits').children.length) for (const [k, t] of SUITS) {
    const c = el('canvas', { width: 200, height: 330 }), g = c.getContext('2d'), m = mannequin(200, 330);
    loadSuit(k || 'none', () => drawSuit(g, k || 'none', m.P, m.s, 0, true));
    const b = el('button', { type: 'button', onclick: () => choose(() => { suit = k; store.set('suit', k); send('H|' + k); }) }, c, t); b.dataset.k = k; $('suits').append(b);
  }
  for (const b of $('suits').children) b.setAttribute('aria-pressed', b.dataset.k === suit);
  const on = [...$('tabs').children].find(b => b.getAttribute('aria-pressed') === 'true'); if (on) $('tabs').scrollLeft = on.offsetLeft - ($('tabs').clientWidth - on.offsetWidth) / 2;
  drawHero();
}

/** Боец в студии: выбранный костюм и выбранное оружие. Перерисовывается только при смене выбора или размера. */
let heroKey = '';
function drawHero() {
  const c = $('hero'), W = c.clientWidth, H = c.clientHeight, d = Math.min(devicePixelRatio || 1, 3), w0 = shown, key = [w0.id, skin, suit, W, H, d].join(); if (!W || key === heroKey) return;
  const fresh = heroKey && heroKey.split(',').slice(0, 3).join() !== [w0.id, skin, suit].join(); heroKey = key; c.setAttribute('aria-label', `${tr(suit ? SUITS.find(q => q[0] === suit)[1] : 'Боец')}, ${tr(w0.name)}`);
  const img = new Image(); img.onload = () => loadSuit(suit || 'none', () => {
    if (key !== heroKey) return; c.width = W * d; c.height = H * d; const g = c.getContext('2d'); g.scale(d, d); g.imageSmoothingQuality = 'high';
    const top = document.querySelector('h1').offsetTop, k = Math.min((H - top) / 132, W / 122); drawFighter(g, suit, w0.id, img, W * .46, top + k * 63, k);
    if (fresh && c.animate && !matchMedia('(prefers-reduced-motion:reduce)').matches) c.animate([{ filter: 'brightness(1.9)', transform: 'scale(1.015)' }, { filter: 'brightness(1)', transform: 'none' }], { duration: 260, easing: 'ease-out' });
  }); img.src = art('icon', w0, skin);
}
new ResizeObserver(() => { if (!$('menu').hidden) drawHero(); }).observe($('hero'));
/** Выбор языка: сразу переводит всё, что на экране. */
function applyLang() {
  document.documentElement.lang = lang() === 'zh' ? 'zh-Hans' : lang(); document.title = tr('Дуэль в кадре'); const h = document.querySelector('h1'); h.textContent = tr('ДУЭЛЬ'); h.setAttribute('aria-label', tr('Дуэль в кадре')); document.querySelector('.tag').textContent = tr('В КАДРЕ');
  $('lang').lastChild.textContent = LANGS.find(l => l[0] === lang())[2]; $('gear').setAttribute('aria-label', tr('Настройки')); $('lang').setAttribute('aria-label', `${tr('Язык')}: ${LANGS.find(l => l[0] === lang())[1]}`); heroKey = ''; $('suits').replaceChildren(); drawMenu(); drawBar();
}
function askLang(back = closeSheet) {
  sheet(el('h2', { textContent: 'Язык' }), el('div', { className: 'langs' }, ...LANGS.map(([k, name]) => { const b = el('button', { type: 'button', className: 'btn' + (k === lang() ? ' main' : ''), textContent: name, lang: k, onclick: () => { store.set('lang', k); setLang(k); applyLang(); back(); } }); b.setAttribute('aria-pressed', k === lang()); return b; })), row(btn('Назад', () => back())));
}
$('lang').onclick = () => askLang();
function settings() {
  const flip = (k, was, yes, no, fn) => { const b = btn(was ? yes : no, () => { store.set(k, was ? '1' : '0'); fn(!was); settings(); }, was ? 'main' : ''); b.setAttribute('aria-pressed', was); return b; };
  sheet(el('h2', { textContent: 'Настройки' }), el('div', { className: 'langs' }, flip('mute', !mute, 'Звук включён', 'Звук выключен', v => { mute = !v; play('clap', .6); }), flip('nomusic', tune.on, 'Музыка включена', 'Музыка выключена', v => { tune.on = v; music(); }),
    ...(canFeel() ? [flip('still', store.get('still') !== '1', 'Вибрация включена', 'Вибрация выключена', v => { setFeel(v); feel('heavy'); })] : []), btn('Язык', () => askLang(settings))), row(btn('Назад', closeSheet)));
}
$('gear').onclick = settings;
function choose(fn) { if (match?.meReady) return; fn(); drawMenu(); }
function drawBar() {
  const p = el('p', { textContent: note, className: warn ? 'warn' : '' });
  if (match) {
    const r = match.meReady;
    p.textContent = tr(match.enemyReady ? 'Соперник готов и ждёт вас.' : r ? 'Ждём, пока соперник нажмёт «Готов».' : note || 'Соперник выбирает оружие.'); p.className = '';
    $('bar').replaceChildren(p, btn(r ? 'Ждём' : 'Готов', () => { match.ready(performance.now()); drawBar(); }, 'main', { disabled: r }), btn('Выйти', () => leave('')));
  } else {
    $('bar').replaceChildren(...(note ? [p] : []), btn('Создать бой', () => begin(host), 'main'), btn('Войти по коду', () => begin(() => askCode())), btn('Тренировка', () => begin(train), 'third'), btn('Призраки', () => { const ask = askMotion(); loadGhosts(); begin(survive, false, ask); }, 'third'), btn('Лабиринт', () => { wakeAudio(); mazeMenu(mazeApi); }, 'third'), btn('Команды', () => { wakeAudio(); teamMenu(mazeApi); }, 'third'));
  }
}
/** Камеру и модель готовим заранее, чтобы запрос не всплыл посреди боя. */
async function begin(then, needModel = true, extra = null) {
  wakeAudio();
  sheet(el('h2', { textContent: 'Готовим камеру', className: 'wait' }), el('p', { textContent: needModel ? 'Нажмите «Разрешить», если телефон спросит о камере. В первый раз загрузка может занять до минуты.' : 'Нажмите «Разрешить», если телефон спросит о камере и о движении: по нему игра понимает, куда вы повернулись.' }), row(btn('Отмена', () => { token++; leave(''); })));
  const mine = ++token;
  try {
    await extra; await openCamera(); if (mine !== token) return closeCamera();
    if (needModel) await loadModel().catch(e => { console.error(e); throw new Error('Не загрузилось распознавание человека. Проверьте интернет и попробуйте ещё раз.'); });
    if (mine !== token) return;
    then();
  } catch (e) { if (mine === token) leave(e.message); }
}
let token = 0;
function showCode() {
  const url = (location.protocol === 'https:' ? location.origin + location.pathname : 'https://vladm7404-beep.github.io/duel-web/') + '?c=' + net.code; // из приложения зовём на сайт
  const share = btn('Отправить ссылку', async () => {
    try { if (canShare()) await shareIt({ title: tr('Дуэль в кадре'), text: trf('Заходи в бой, код {0}', net.code), url }); else { await navigator.clipboard.writeText(url); share.textContent = tr('Ссылка скопирована'); } } catch { /* передумал */ }
  }, 'main');
  sheet(el('h2', { textContent: 'Ждём соперника', className: 'wait' }), el('p', { textContent: 'Второй игрок открывает игру, нажимает «Войти по коду» и вводит:' }), el('div', { className: 'code', textContent: net.code }), el('p', { textContent: 'Не сворачивайте игру, пока он не войдёт.' }), row(share, btn('Отмена', () => leave(''))));
}
function askCode(v = '') {
  const i = el('input', { inputMode: 'numeric', maxLength: 5, placeholder: '00000', value: v, autocomplete: 'off' }); i.setAttribute('aria-label', tr('Код боя'));
  const go = () => { const c = i.value.replace(/\D/g, ''); if (c.length === 5) { i.blur(); join(c); } else i.focus(); };
  i.onkeydown = e => { if (e.key === 'Enter') go(); };
  sheet(el('h2', { textContent: 'Код боя' }), el('p', { textContent: 'Пять цифр с экрана соперника.' }), i, row(btn('Войти', go, 'main'), btn('Отмена', () => leave(''))));
}
function safety(then) {
  const li = (a, b) => el('li', {}, el('b', { textContent: a }), b);
  const say = $('lang').cloneNode(true); say.removeAttribute('id'); say.className = 'lang flat'; say.onclick = () => askLang(() => safety(then));
  sheet(say, el('h2', { textContent: 'Прежде чем стрелять' }), el('ul', {},
    li('Смотрите по сторонам', 'Играйте там, где нет машин, лестниц и ям. На бегу в экран не смотрите.'),
    li('В руках только телефон', 'Не берите ничего похожего на оружие: прохожие и полиция не знают, что это игра.'),
    li('Только со своими', 'Наводите камеру на того, кто согласился играть. Видео не записывается и не покидает телефон.')),
  row(btn('Понятно, к оружию', () => { store.set('safe', '1'); closeSheet(); then(); }, 'main')));
}

// ---------- бой ----------
const hud = $('hud'), g = hud.getContext('2d');
const RED = '#e0301e', WHITE = '#f7f6f2', DIM = '#d2d0c8', COND = '"Avenir Next Condensed","Roboto Condensed","Arial Narrow",sans-serif', SANS = '-apple-system,system-ui,Roboto,sans-serif';
let gun = null, run = 0, trigger = null, aim = false, locked = false;
let shots = 0, hits = 0, shotAt = -1e6, hitAt = -1e6, hurtAt = -1e6, lastBeep = -1, sparks = [];
let CW = 0, CH = 0, u = 1, safe = [0, 0, 0, 0], zones = [];
const playing = () => !$('arena').hidden;
const canShoot = () => playing() && haunt?.state !== 'over' && (!match || (match.state === 'fight' && match.hp > 0));

function train() { shots = hits = 0; closeSheet(); openArena(); }
function openArena() {
  kit = [main, side, ...(haunt ? [knife] : [])].map(w => { const im = new Image(), ic = new Image(); im.src = art('fp', w, skin); ic.src = art('icon', w, skin); return { w, im, ic, gun: new Gun(w) }; });
  slot = 0; weapon = main; gun = kit[0].gun; drawnAt = -1e6; trigger = null; aim = false; shotAt = hitAt = hurtAt = -1e6; sparks = []; eye.body = null; eye.step = 0;
  cam.style.transform = '';
  frozen = false; $('over').hidden = true; $('arena').hidden = false; cam.play().catch(() => {}); size();
  awake(true);
  cancelAnimationFrame(run); run = requestAnimationFrame(loop);
}
/** Смена оружия в бою. Патроны в каждом стволе свои. */
function swap(i) {
  if (i === slot || !kit[i]) return; const now = performance.now();
  slot = i; weapon = kit[i].w; gun = kit[i].gun; gun.draw(now); drawnAt = now; shotAt = -1e6; zoom(false); play('swap');
}
function zoom(on) { aim = on; cam.style.transform = on ? `scale(${weapon.zoom})` : ''; }
const mult = () => aim ? weapon.zoom : 1;
function refill() { for (const k of kit) k.gun.refill(); }
function closeArena() { if (!playing()) return; cancelAnimationFrame(run); $('arena').hidden = true; trigger = null; awake(false); }
function size() {
  const d = Math.min(devicePixelRatio || 1, 2); CW = innerWidth; CH = innerHeight; hud.width = CW * d; hud.height = CH * d; g.setTransform(d, 0, 0, d, 0, 0);
  u = Math.min(CW, CH) / 360; const s = getComputedStyle($('safe')); safe = [s.paddingTop, s.paddingRight, s.paddingBottom, s.paddingLeft].map(parseFloat);
}
addEventListener('resize', () => { if (playing()) size(); });

function onMatch(e) {
  const now = performance.now();
  if (e === 'count') { closeSheet(); if (!playing()) openArena(); else refill(); $('over').hidden = true; sparks = []; }
  else if (e === 'fight') { refill(); play('go'); }
  else if (e === 'hurt') { hurtAt = now; play('hurt'); }
  else if (e === 'hit') { hitAt = now; play('hit', .8); burst(now, match.enemyHp === 0 ? 70 : 10); }
  else if (e === 'pause') { trigger = null; play(match.result === 'won' ? 'win' : 'lose', .7); }
  else if (e === 'over') {
    trigger = null; const won = match.my > match.enemy; play(won ? 'win' : 'lose');
    $('over').replaceChildren(el('h2', { textContent: won ? 'Победа' : 'Поражение' }), el('p', { textContent: trf('Счёт {0} : {1}', match.my, match.enemy) }),
      btn('Ещё бой', () => { match?.again(); closeArena(); say('Можно сменить оружие. Нажмите «Готов» для нового боя.'); }, 'main'), btn('Выйти', () => leave('')));
    $('over').hidden = false;
  }
}
function burst(now, n, tone = '#ff7a2e') { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = (.4 + Math.random()) * (n > 20 ? 240 : 110) * u; sparks.push({ x: CW / 2, y: CH / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: now, l: 300 + Math.random() * 500, r: (1.2 + Math.random() * 2.2) * u, tone }); } }

/** Пикселей экрана в единице кадра (короткая сторона видео), с учётом зума. */
function pxPerUnit() { const vw = cam.videoWidth || 1280, vh = cam.videoHeight || 720; return Math.max(CW / vw, CH / vh) * Math.min(vw, vh) * mult(); }

function fire(now, b) {
  if (weapon === knife) return slash(now);
  shotAt = now; shots++; feel(recoil(weapon)); play(weapon.cal.sound, .9, .97 + Math.random() * .06); if (weapon.rack) { const w = weapon; setTimeout(() => { if (weapon === w && playing()) play(w.rack, .7); }, 280); }
  const cone = weapon.hip && !aim ? weapon.hip : gun.spread / mult(), shot = Array.from({ length: weapon.pellets }, () => { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * cone; return [Math.cos(a) * r, Math.sin(a) * r]; });
  if (haunt) { const k = pxPerUnit(); return hauntFire(now, shot.map(([x, y]) => [x * k, y * k])); }
  const parts = {}; if (b) for (const [x, y] of shot) { const z = b.hit(x, y); if (z) parts[z] = (parts[z] || 0) + 1; }
  if (!Object.keys(parts).length) return;
  dealt = Math.min(HP, damageOf(weapon, parts)); where = parts.head ? 'В голову' : parts.body ? '' : parts.leg ? 'В ногу' : 'В руку';
  if (match) match.hitEnemy(weapon, parts); else { hits++; hitAt = now; play('hit', .8); burst(now, parts.head ? 22 : 10); }
}
function doReload(now) { if (canShoot() && gun.reload(now)) play('mag_out'); }

function loop(now0) {
  run = requestAnimationFrame(loop);
  const now = performance.now(); match?.tick(now); if (!playing() || frozen) return;
  if (haunt) hauntTick(now); else look(now);
  if (match?.state === 'count') { const s = Math.ceil(match.left(now) / 1000); if (s !== lastBeep) { lastBeep = s; if (s > 0 && s < 4) play('beep'); } }
  const b = eye.body && now - eye.body.at < Body.STALE + eye.ms * 2 ? eye.body : null; if (!haunt) locked = !!b?.hit(0, 0);
  const t = gun.tick(now, trigger !== null && canShoot());
  if (!gun.ammo && !gun.reloading && now - Math.max(shotAt, drawnAt) > 350) doReload(now); // пустой магазин меняется сам
  if (t === 'shot') fire(now, b); else if (t === 'dry') { play('empty'); doReload(now); } else if (t === 'loaded') play('mag_in'); else if (t === 'spin') play('spin', .6);
  paint(now, b);
}

function text(s, x, y, px, color, { w = 500, face = SANS, align = 'left', shadow = true } = {}) {
  s = tr(s);
  g.font = `${w} ${px * u}px ${face}`; g.textAlign = align; g.fillStyle = color;
  if (shadow) { g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 3 * u; g.shadowOffsetY = .6 * u; }
  g.fillText(s, x, y, CW - 24 * u); g.shadowColor = 'transparent'; g.shadowBlur = g.shadowOffsetY = 0; return g.measureText(s).width;
}
const circle = (x, y, r, fill, line, lw) => { g.beginPath(); g.arc(x, y, r, 0, 7); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = lw; g.stroke(); } };
function corners(l, t, r, b, a, color, w) {
  g.beginPath(); for (const [x, y, dx, dy] of [[l, t, a, a], [r, t, -a, a], [r, b, -a, -a], [l, b, a, -a]]) { g.moveTo(x, y + dy); g.lineTo(x, y); g.lineTo(x + dx, y); }
  g.strokeStyle = color; g.lineWidth = w; g.stroke();
}
function battery(x, y, w, h, hp, now) {
  const low = hp <= 25, c = low ? RED : WHITE; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, y, w, h); g.strokeStyle = c; g.lineWidth = h * .1; g.strokeRect(x, y, w, h); g.fillStyle = c; g.fillRect(x + w + h * .1, y + h * .3, h * .16, h * .4);
  if (hp > 0 && !(low && Math.floor(now / 300) % 2)) g.fillRect(x + h * .2, y + h * .2, (w - h * .4) * hp / HP, h * .6);
}

function paint(now, b) {
  const [sT, sR, sB, sL] = safe, L = sL + 12 * u, R = CW - sR - 12 * u, T = sT + 10 * u, B = CH - Math.max(sB, 10 * u), cx = CW / 2, cy = CH / 2, st = match?.state, ended = st === 'pause' || st === 'over' || haunt?.state === 'over', alive = !match || match.hp > 0, k = pxPerUnit();
  g.clearRect(0, 0, CW, CH); zones = [];
  // Костюм: в бою соперника, в тренировке ваш собственный, чтобы его можно было оценить.
  const wear = match ? enemy.suit : suit;
  if (b && wear) drawSuit(g, wear, i => { const p = b.j[i]; return { x: cx + p.x * k, y: cy + p.y * k, c: p.c }; }, b.scale * k, now);
  if (haunt) { for (const v of seen) drawGhost(v); for (const c of haunt.kits) drawKit(c, now); }
  let q = g.createLinearGradient(0, 0, 0, 92 * u + sT); q.addColorStop(0, 'rgba(0,0,0,.6)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, CW, 92 * u + sT);
  q = g.createLinearGradient(0, CH, 0, CH - 130 * u); q.addColorStop(0, 'rgba(0,0,0,.6)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, CH - 130 * u, CW, 130 * u);
  const scope = aim && weapon.cls === 'sniper' && alive && !ended; if (scope) lens(cx, cy, now); else if (alive && !ended) hands(now);
  const ht = now - hurtAt; if (ht < 450) { q = g.createRadialGradient(cx, cy, Math.min(CW, CH) * .3, cx, cy, Math.hypot(CW, CH) * .55); q.addColorStop(0, 'rgba(224,48,30,0)'); q.addColorStop(1, `rgba(224,48,30,${.85 * (1 - ht / 450)})`); g.fillStyle = q; g.fillRect(0, 0, CW, CH); }
  sparks = sparks.filter(p => now - p.t < p.l); for (const p of sparks) { const t = (now - p.t) / 1000; g.globalAlpha = 1 - (now - p.t) / p.l; circle(p.x + p.vx * t, p.y + p.vy * t + 220 * u * t * t, p.r, p.tone === '#ff7a2e' && p.r > 2.4 * u ? '#ffd9a0' : p.tone); } g.globalAlpha = 1;
  corners(L - 4 * u, T - 2 * u, R + 4 * u, B, 16 * u, WHITE, 1.6 * u);
  if (ended) { if (st === 'pause') banner(match.result === 'won' ? 'Раунд за вами' : match.result === 'lost' ? 'Раунд проигран' : 'Ничья', trf('Счёт {0} : {1}', match.my, match.enemy)); return; }

  // Верх: запись, счёт, заряд батареи как здоровье.
  const y = T + 22 * u; if (st !== 'fight' || Math.floor(now / 500) % 2) circle(L + 9 * u, y - 5 * u, 4.5 * u, RED);
  if (match) {
    const s = Math.ceil((st === 'fight' ? match.left(now) : ROUND_MS) / 1000); text(`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, L + 20 * u, y, 15, WHITE);
    text(`${match.my} : ${match.enemy}`, cx, y + 2 * u, 24, WHITE, { w: 700, face: COND, align: 'center' });
    const y2 = y + 28 * u; battery(L + 6 * u, y2 - 13 * u, 52 * u, 18 * u, match.hp, now); text(String(match.hp), L + 68 * u, y2 + 1 * u, 17, match.hp <= 25 ? RED : WHITE, { w: 700, face: COND });
    text('враг', R - 48 * u, y2, 13, DIM, { align: 'right' }); battery(R - 42 * u, y2 - 10 * u, 34 * u, 13 * u, match.enemyHp, now);
  } else if (haunt) hauntHud(now, L, R, y, cx, cy);
  else { text('Тренировка', L + 20 * u, y, 15, WHITE); text(trf('Попаданий {0} из {1}', hits, shots), L + 6 * u, y + 24 * u, 15, WHITE); }
  const ex = R - 14 * u, ey = y - 6 * u; circle(ex, ey, 14 * u, 'rgba(0,0,0,.4)'); g.strokeStyle = WHITE; g.lineWidth = 2 * u; g.beginPath(); if (haunt) { g.lineWidth = 3 * u; for (const d of [-1, 1]) { g.moveTo(ex + 3.2 * u * d, ey - 5.5 * u); g.lineTo(ex + 3.2 * u * d, ey + 5.5 * u); } } else for (const d of [-1, 1]) { g.moveTo(ex - 5 * u, ey - 5 * u * d); g.lineTo(ex + 5 * u, ey + 5 * u * d); } g.stroke(); zones.push({ x: ex, y: ey, r: 26 * u, act: () => haunt ? freeze() : leave('') });
  if (!alive) return banner('Вы выбыли', '');

  if ((!match || st === 'fight') && !(haunt?.state === 'break' && !haunt.kits.length) && weapon !== knife) crosshair(now, cx, cy, k);
  // Низ слева: патроны.
  if (weapon === knife) { text(weapon.name, L + 6 * u, B - 28 * u, 30, WHITE, { w: 700, face: COND }); text('Удар вблизи, убийство лечит', L + 6 * u, B - 10 * u, 12, WHITE); }
  else {
    const low = gun.ammo <= weapon.mag / 5, aw = text(String(gun.ammo), L + 6 * u, B - 28 * u, 38, low ? RED : WHITE, { w: 700, face: COND }); text('/ ' + weapon.mag, L + 12 * u + aw, B - 28 * u, 16, DIM);
    text(gun.reloading ? 'Перезарядка' : gun.ammo ? `${tr(weapon.name)}, ${tr(weapon.cal.label)}` : 'Пусто', L + 6 * u, B - 10 * u, 12, WHITE);
  }
  // Кнопки: огонь как кнопка записи, перезарядка, зум.
  const fx = R - 38 * u, fy = CH > CW ? CH * .62 : CH * .60, on = trigger !== null && canShoot();
  circle(fx, fy, 35 * u, 'rgba(0,0,0,.25)', WHITE, 3 * u); circle(fx, fy, (on ? 22 : 28) * u, on ? '#a81f11' : RED); zones.push({ x: fx, y: fy, r: 54 * u, fire: true });
  const ry = fy - 82 * u; circle(fx, ry, 22 * u, 'rgba(0,0,0,.4)', WHITE, 1.6 * u); g.beginPath(); g.arc(fx, ry, 9 * u, -.8, 4.1); g.lineWidth = 2.2 * u; g.stroke();
  const tx = fx + Math.cos(-.8) * 9 * u, ty = ry + Math.sin(-.8) * 9 * u; g.beginPath(); g.moveTo(tx - 6 * u, ty); g.lineTo(tx + 1.5 * u, ty - 5.5 * u); g.lineTo(tx + 2.5 * u, ty + 4 * u); g.fillStyle = WHITE; g.fill(); zones.push({ x: fx, y: ry, r: 28 * u, act: () => doReload(performance.now()) });
  const zx = L + 34 * u; circle(zx, fy, 27 * u, aim ? WHITE : 'rgba(0,0,0,.4)', WHITE, 1.6 * u); text(mult() + '×', zx, fy + 6 * u, 17, aim ? '#17181a' : WHITE, { w: 700, align: 'center', shadow: false });
  zones.push({ x: zx, y: fy, r: 40 * u, act: () => { if (weapon !== knife) zoom(!aim); } });
  slots(L, fy - 40 * u);

  if (st === 'count') { const ms = match.left(now); text(match.round === 1 ? 'Разойдитесь на 3–7 метров' : 'Займите новую позицию', cx, cy - 74 * u, 18, WHITE, { w: 600, align: 'center' }); text(String(Math.ceil(ms / 1000)), cx, cy + 26 * u, 82 + 20 * (ms % 1000) / 1000, WHITE, { w: 700, face: COND, align: 'center' }); }
}
/** Три ячейки слева: нажал и сменил оружие. */
function slots(L, bottom) {
  const w = 66 * u, h = 29 * u, gap = 4 * u, top = bottom - kit.length * (h + gap);
  kit.forEach((k, i) => {
    const x = L + 1 * u, y = top + i * (h + gap), on = i === slot; g.fillStyle = on ? 'rgba(247,246,242,.92)' : 'rgba(0,0,0,.42)'; g.fillRect(x, y, w, h); g.strokeStyle = on ? RED : 'rgba(247,246,242,.6)'; g.lineWidth = (on ? 2 : 1.2) * u; g.strokeRect(x, y, w, h);
    if (k.ic.complete && k.ic.naturalWidth) { const s = Math.min((w - 10 * u) / k.ic.naturalWidth, (h - 8 * u) / k.ic.naturalHeight), iw = k.ic.naturalWidth * s, ih = k.ic.naturalHeight * s; if (!on) { g.fillStyle = 'rgba(247,246,242,.30)'; g.fillRect(x + 1 * u, y + 1 * u, w - 2 * u, h - 2 * u); } g.drawImage(k.ic, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih); }
    if (!on && !k.gun.ammo) { g.fillStyle = RED; g.fillRect(x, y + h - 3 * u, w, 3 * u); }
    zones.unshift({ x: x + w / 2, y: y + h / 2, r: 0, w: w / 2 + 4 * u, h: h / 2 + gap / 2, act: () => swap(i) });
  });
}
/** Оптика снайперской винтовки. */
function lens(cx, cy, now) {
  const since = now - shotAt, r = Math.min(CW, CH) * .46 * (since < 220 ? 1 + .05 * (1 - since / 220) : 1);
  g.beginPath(); g.rect(0, 0, CW, CH); g.moveTo(cx + r, cy); g.arc(cx, cy, r, 0, Math.PI * 2, true); g.fillStyle = 'rgba(0,0,0,.93)'; g.fill();
  const q = g.createRadialGradient(cx, cy, r * .8, cx, cy, r); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,.75)'); circle(cx, cy, r, q, '#000', 3 * u);
  g.strokeStyle = 'rgba(0,0,0,.85)'; g.lineWidth = 1.2 * u; g.beginPath(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { g.moveTo(cx + dx * 14 * u, cy + dy * 14 * u); g.lineTo(cx + dx * r, cy + dy * r); } g.stroke();
  g.lineWidth = 4 * u; g.beginPath(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1]]) { g.moveTo(cx + dx * r * .55, cy + dy * r * .55); g.lineTo(cx + dx * r, cy + dy * r); } g.stroke();
}
function banner(a, b) { g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, 0, CW, CH); text(a, CW / 2, CH / 2 - 6 * u, 44, WHITE, { w: 700, face: COND, align: 'center' }); if (b) text(b, CW / 2, CH / 2 + 26 * u, 18, DIM, { align: 'center' }); }

function hands(now) {
  const im = kit[slot]?.im; if (!im?.complete || !im.naturalWidth) return;
  const [x, y, w, h, mx, my] = weapon.sprite, tall = CH > CW, G = tall ? Math.min(CH, CW * 1.25) : CH, since = now - shotAt;
  const kick = since < 160 ? (1 - since / 160) ** 2 : 0, pow = Math.min(2.1, .6 + weapon.cal.damage * weapon.pellets / 34), dip = Math.max(gun.reloading ? Math.sin(gun.progress(now) * Math.PI) : 0, 1 - (now - drawnAt) / 280);
  if (weapon === knife) return blade(im, now, since, Math.max(0, dip), G, tall);
  const ox = CW / 2 + ((tall ? .0 : .07) + .004 * Math.sin(now / 900) + .0022 * gun.turn * Math.sin(now / 7) + kick * .014 * pow) * G, oy = CH - G / 2 + (.10 + .005 * Math.sin(now / 640) + kick * .02 * pow + dip * .3) * G;
  g.save(); const px = ox + (x + w) * G, py = oy + (y + h) * G; g.translate(px, py); g.rotate((-kick * 1.6 * pow + dip * 14) * Math.PI / 180); g.translate(-px, -py);
  if (since < 60) flash(ox + mx * G, oy + my * G, .07 * pow * G * (1 - since / 120));
  g.drawImage(im, ox + x * G, oy + y * G, w * G, h * G); g.restore();
}
function blade(im, now, since, dip, G, tall) {
  const [x, y, w, h] = knife.sprite, [gx, gy] = knife.grip, K = 1.35, p = since / knife.swing, e = t => t * t * (3 - 2 * t), from = swings % 2 ? 34 : -96, to = swings % 2 ? -96 : 34, rest = -14 + 1.5 * Math.sin(now / 800);
  const a = p >= 1 ? rest : p < .18 ? rest + (from - rest) * e(p / .18) : p < .5 ? from + (to - from) * e((p - .18) / .32) : to + (rest - to) * e((p - .5) / .5);
  const px = CW / 2 + (tall ? .27 : .34) * G, py = CH + (.02 + dip * .45 + .006 * Math.sin(now / 640)) * G, lift = p < 1 ? Math.sin(Math.min(1, p) * Math.PI) * .16 * G : 0;
  if (p > .16 && p < .62) { const k = 1 - Math.abs(p - .36) / .28, R = h * K * G * .8; g.save(); g.translate(px, py - lift); g.globalAlpha = Math.max(0, k) * .5; g.strokeStyle = '#fff'; g.lineCap = 'butt'; for (let i = 0; i < 5; i++) { g.lineWidth = R * .09; g.beginPath(); g.arc(0, 0, R * (.62 + i * .09), (Math.min(from, to) - 80) * Math.PI / 180, (Math.max(from, to) - 95) * Math.PI / 180); g.globalAlpha *= .8; g.stroke(); } g.restore(); }
  g.save(); g.translate(px, py - lift); g.rotate(a * Math.PI / 180); g.drawImage(im, -w * K * G * gx, -h * K * G * gy, w * K * G, h * K * G); g.restore();
}
function flash(x, y, r) {
  const q = g.createRadialGradient(x, y, 0, x, y, r * 1.9); q.addColorStop(0, 'rgba(255,233,176,.9)'); q.addColorStop(.35, 'rgba(255,154,46,.5)'); q.addColorStop(1, 'rgba(255,106,0,0)'); circle(x, y, r * 1.9, q);
  g.beginPath(); for (let i = 0; i < 14; i++) { const a = shotAt % 6.28 + i * Math.PI / 7, d = i % 2 ? r * .38 : r * (i % 4 ? .85 : 1.25); g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } g.closePath(); g.fillStyle = '#fff3cf'; g.fill();
}
function crosshair(now, cx, cy, k) {
  const gap = Math.max(5 * u, (weapon.hip && !aim ? weapon.hip : gun.spread / mult()) * k), arm = 9 * u;
  for (const [c, w] of [['rgba(0,0,0,.5)', 3.8], [locked ? RED : WHITE, 2]]) { g.strokeStyle = c; g.lineWidth = w * u; g.beginPath(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { g.moveTo(cx + dx * gap, cy + dy * gap); g.lineTo(cx + dx * (gap + arm), cy + dy * (gap + arm)); } g.stroke(); }
  if (locked) for (const [c, w] of [['rgba(0,0,0,.5)', 3.4], [RED, 1.8]]) corners(cx - 34 * u, cy - 34 * u, cx + 34 * u, cy + 34 * u, 9 * u, c, w * u);
  if (gun.reloading) { g.beginPath(); g.arc(cx, cy, 44 * u, -Math.PI / 2, -Math.PI / 2 + 6.283 * gun.progress(now)); g.strokeStyle = WHITE; g.lineWidth = 3 * u; g.stroke(); }
  const t = now - hitAt; if (t < 600) { g.globalAlpha = 1 - (t / 600) ** 2; g.strokeStyle = '#fff'; g.lineWidth = 2.6 * u; g.beginPath(); for (const a of [-1, 1]) for (const b of [-1, 1]) { g.moveTo(cx + 10 * u * a, cy + 10 * u * b); g.lineTo(cx + 20 * u * a, cy + 20 * u * b); } g.stroke(); text('−' + dealt, cx + 30 * u, cy - (24 + 14 * t / 350) * u, 18, '#fff', { w: 700, face: COND }); if (where) text(where, cx + 30 * u, cy - (8 + 14 * t / 350) * u, 12, '#fff', { w: 700 }); g.globalAlpha = 1; }
}

hud.addEventListener('pointerdown', e => {
  e.preventDefault(); wakeAudio(); const z = zones.find(z => z.w ? Math.abs(e.clientX - z.x) < z.w && Math.abs(e.clientY - z.y) < z.h : Math.hypot(e.clientX - z.x, e.clientY - z.y) <= z.r);
  if (!z) { if (haunt && !tilt.on) tilt.drag = [e.pointerId, e.clientX, e.clientY]; return; }
  if (z.fire) { trigger = e.pointerId; hud.setPointerCapture?.(e.pointerId); } else z.act();
});
hud.addEventListener('pointermove', e => { const d = tilt.drag; if (d?.[0] !== e.pointerId) return; const k = 1 / focal(); tilt.yaw -= (e.clientX - d[1]) * k; tilt.pitch = Math.max(-1, Math.min(1, tilt.pitch + (e.clientY - d[2]) * k)); d[1] = e.clientX; d[2] = e.clientY; });
for (const t of ['pointerup', 'pointercancel']) hud.addEventListener(t, e => { if (e.pointerId === trigger) trigger = null; if (e.pointerId === tilt.drag?.[0]) tilt.drag = null; });
for (const t of ['touchstart', 'touchmove']) hud.addEventListener(t, e => e.preventDefault(), { passive: false });
for (const t of ['gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(t, e => { if (e.target.tagName !== 'INPUT') e.preventDefault(); });

// ---------- заставка ----------
// Нашивки с именами: середина, ширина, высота, поворот, наклон по картинке 1344x756.
const TAPES = [['vik', 209, 337, 45, 10, 1, 0], ['vados', 405, 344, 34, 10, 1, 0], ['kon', 664, 427, 41, 8.5, 1, 0], ['zuza', 889, 371, 25, 8, 3, 0], ['sancho', 1046, 353, 30, 8, 2, 0], ['lulu', 1119, 361, 22, 8, 4, 0]];
function splash(then) {
  const box = $('splash'), text = $('tapme'), NS = 'http://www.w3.org/2000/svg', put = (up, tag, at) => { const n = document.createElementNS(NS, tag); for (const k in at) n.setAttribute(k, at[k]); return up.appendChild(n); };
  box.querySelector('b').textContent = tr('ДУЭЛЬ'); box.querySelector('em').textContent = tr('В КАДРЕ'); box.setAttribute('aria-label', tr('Дуэль в кадре')); text.textContent = tr('Загрузка');
  for (const [id, x, y, w, h, turn] of TAPES) {
    const g = put($('tapes'), 'g', { transform: `translate(${x} ${y}) rotate(${turn})` }); put(g, 'rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: .8, fill: '#23251d', stroke: '#0c0c0a', 'stroke-width': .7 });
    put(g, 'rect', { x: -w / 2 + .9, y: -h / 2 + .9, width: w - 1.8, height: h - 1.8, rx: .4, fill: 'none', stroke: '#8d8a6c', 'stroke-width': .3, 'stroke-dasharray': '1 .6' });
    const t = put(g, 'text', { y: h * .3, 'text-anchor': 'middle', 'font-size': h * .84, fill: '#e9e3c4', class: 'tape' }); t.textContent = tr(NAMES[id]).toUpperCase(); const l = t.getComputedTextLength(); if (l > w - 3.4) { t.setAttribute('textLength', w - 3.4); t.setAttribute('lengthAdjust', 'spacingAndGlyphs'); }
  }
  const pics = ['art/studio.webp', ...HEROES.map(h => `art/h_${h}.webp`), ...WEAPONS.map(w => art('icon', w))], files = ['snd/menu.mp3', ...SOUNDS.map(n => `snd/${n}.mp3`)];
  let done = 0, ready = false, tapped = false; const all = pics.length + files.length, step = () => { $('fill').style.transform = `scaleX(${++done / all})`; };
  const go = () => { if (box.classList.contains('go')) return; box.classList.add('go'); then(); setTimeout(() => box.remove(), 500); };
  const jobs = [...pics.map(u => new Promise(r => { const im = new Image(); im.onload = im.onerror = r; im.src = u; }).then(step)), ...files.map(u => fetch(u).then(r => r.arrayBuffer()).catch(() => {}).then(step))];
  Promise.race([Promise.all(jobs), new Promise(r => setTimeout(r, 9000))]).then(() => { ready = true; $('fill').style.transform = 'none'; box.classList.add('ready'); text.textContent = tr('Коснитесь экрана'); if (tapped) go(); });
  box.onclick = () => { wakeAudio(); tapped = true; if (ready) go(); };
}

// ---------- старт ----------
setLang(store.get('lang') || guess()); applyLang();
const invite = /^\d{5}$/.exec(new URLSearchParams(location.search).get('c') || '')?.[0];
const first = () => { if (invite) { history.replaceState(null, '', location.pathname); sheet(el('h2', { textContent: 'Вас зовут в бой' }), el('p', { textContent: trf('Код {0}. Оружие и костюм можно выбрать после соединения.', invite) }), row(btn('Войти в бой', () => begin(() => join(invite)), 'main'), btn('Не сейчас', closeSheet))); } };
splash(() => { if (store.get('safe')) first(); else safety(first); });
loadModel().catch(e => console.warn('model', e));
// Для автотестов: только чтение.
const mazeApi = { $, el, tr, trf, btn, row, vox: voice, play, feel, recoil, awake, store, art, sheet, closeSheet, wake: wakeAudio, leave: t => leave(t), kit: () => [main, side, knife], skin: () => skin, suit: () => suit };
wireMaze($('mazecv')); wireTeam($('mazecv'));
window.duel = { get team() { return teamInfo(); }, get battle() { return teamRun(); }, get maze() { return mazeInfo(); }, get run() { return mazeRun(); }, get info() { return { note, frozen, sounds: Object.keys(audio.buf).length, music: !!tune.src, playing: playing(), locked, slot, held: weapon.id, ammo: gun?.ammo, aim, shots, hits, step: eye.step, ms: eye.ms, scale: eye.body?.scale, model: !!eye.model, code: net.code, enemySuit: enemy.suit, haunt: haunt && { wave: haunt.wave, state: haunt.state, hp: haunt.hp, kills: haunt.kills, heads, acc: accuracy(), left: haunt.left, tilt: tilt.on, near: haunt.list.filter(z => !z.dead).map(z => ({ id: z.id, d: z.d, el: z.el, off: wrap(z.az - heading(sight())) })) }, match: match && { state: match.state, hp: match.hp, enemyHp: match.enemyHp, my: match.my, enemy: match.enemy, round: match.round } }; } };
