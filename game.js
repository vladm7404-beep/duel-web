import { WEAPONS, CLASSES, SKINS, SUITS, HP, ROUND_MS, weaponById, Gun, Body, Match } from './core.js';
import { drawSuit, mannequin } from './suits.js';
import { Horde, ZOMBIES, touches, axes, axesDrag, heading, project, wrap } from './horde.js';

const $ = id => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const store = { get(k) { try { return localStorage.getItem('duel.' + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem('duel.' + k, v); } catch { /* приватный режим */ } } };
const known = (list, v) => list.some(([k]) => k === v) ? v : '';

let weapon = weaponById(store.get('weapon')) || WEAPONS[0];
let skin = known(SKINS, store.get('skin') || ''), suit = known(SUITS, store.get('suit') || '');
let tab = weapon.cls, note = '', warn = false;
let horde = null, match = null, enemy = { suit: '' };
const art = (kind, w, s) => `art/${kind}_${w.id}${s ? '_' + s : ''}.webp`;

// ---------- звук ----------
const audio = { ctx: null, buf: {} };
const SOUNDS = [...new Set(WEAPONS.map(w => w.cal.sound)), 'mag_out', 'mag_in', 'empty', 'hit', 'hurt', 'beep', 'go', 'win', 'lose', 'z1', 'z2', 'z3', 'bite', 'zdie', 'heal'];
function wakeAudio() {
  if (!audio.ctx) {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    audio.ctx = new C();
    for (const n of SOUNDS) fetch(`snd/${n}.mp3`).then(r => r.arrayBuffer()).then(b => audio.ctx.decodeAudioData(b)).then(b => audio.buf[n] = b).catch(() => {});
  }
  if (audio.ctx.state !== 'running') audio.ctx.resume().catch(() => {});
}
addEventListener('pointerup', wakeAudio);
function play(n, vol = 1, rate = 1, side = 0) {
  const b = audio.buf[n]; if (!b || audio.ctx.state !== 'running') return;
  const s = audio.ctx.createBufferSource(), g = audio.ctx.createGain();
  s.buffer = b; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g); if (side && audio.ctx.createStereoPanner) { const p = audio.ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, side)); g.connect(p).connect(audio.ctx.destination); } else g.connect(audio.ctx.destination); s.start();
}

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
    throw new Error(e.name === 'NotAllowedError' ? 'Камера запрещена. На iPhone нажмите значок слева от адреса, «Настройки веб-сайта», «Камера», «Разрешить», и обновите страницу.' : 'Камера не включилась. Закройте другие приложения с камерой и попробуйте ещё раз.');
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
    if (m.startsWith('H|')) { enemy.suit = known(SUITS, m.slice(2)); return; }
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
  sheet(el('h2', { textContent: 'Соединяемся', className: 'wait' }), el('p', { textContent: `Бой ${code}. Обычно это занимает несколько секунд.` }), row(btn('Отмена', () => leave(''))));
  p.on('open', () => wire(p.connect(PREFIX + code, { reliable: true })));
  setTimeout(() => { if (net.peer === p && !match) leave(NETFAIL); }, 20000);
}
function leave(text) {
  if (match || net.conn) send('B');
  const c = net.conn; net.conn = null; match = horde = null; enemy.suit = '';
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
  if (document.hidden) { trigger = null; if (playing() && match) leave('Вы свернули игру, поэтому бой прерван.'); } else if (playing()) cam.play().catch(() => {}); else if (net.peer?.disconnected && !net.peer.destroyed && !match) net.peer.reconnect();
});
addEventListener('pagehide', () => send('B'));

// ---------- поворот телефона ----------
const tilt = { on: false, yaw: 0, pitch: 0, a: null, drag: null };
addEventListener('deviceorientation', e => { if (e.alpha === null || e.beta === null) return; tilt.on = true; tilt.a = [e.alpha, e.beta, e.gamma]; });
/** iPhone показывает запрос только в ответ на касание, поэтому вызываем сразу по нажатию. */
function askMotion() { try { return window.DeviceOrientationEvent?.requestPermission?.().catch(() => 'denied'); } catch { return null; } }
function sight() { return tilt.on ? axes(...tilt.a, screen.orientation?.angle ?? window.orientation ?? 0) : axesDrag(tilt.yaw, tilt.pitch); }

// ---------- зомби ----------
const zart = {};
function loadZombies() {
  for (const [k, z] of Object.entries(ZOMBIES)) if (!zart[k]) {
    const im = new Image(); zart[k] = { im, red: null }; im.onload = () => {
      const c = el('canvas', { width: im.width, height: im.height }), x = c.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(255,70,40,.55)'; x.fillRect(0, 0, c.width, c.height); zart[k].red = c;
    }; im.src = `art/z_${k}.webp`;
  }
}
function survive() { horde = new Horde(); if (!tilt.on) tilt.yaw = tilt.pitch = 0; closeSheet(); openArena(); lastTick = performance.now(); }
let lastTick = 0, view = null, seen = [];
/** Фокус камеры в пикселях экрана: у главной камеры iPhone при видео около 62° по длинной стороне. */
function focal() { const w = cam.videoWidth || 1280, h = cam.videoHeight || 720; return pxPerUnit() * Math.max(w, h) / Math.min(w, h) / 2 / Math.tan(31 * Math.PI / 180); }
function hordeTick(now) {
  view = sight(); const dt = now - lastTick; lastTick = now; const h = heading(view), F = focal();
  for (const { e, z } of horde.tick(dt, h)) {
    if (e === 'wave') play('go'); else if (e === 'spawn') play(ZOMBIES[z.kind].growl, .5, .92 + Math.random() * .16, Math.sin(wrap(z.az - h)));
    else if (e === 'bite') { hurtAt = now; play('bite', 1, 1, Math.sin(wrap(z.az - h))); }
    else if (e === 'clear') play('win', .6); else if (e === 'over') hordeOver();
  }
  // Проекция всех зомби на экран, дальние первыми.
  seen = horde.list.map(z => {
    const k = ZOMBIES[z.kind], p = project(view, z.az, z.d, -1.5 + k.tall / 2); if (!p) return null;
    return { z, k, x: CW / 2 + p.x * F, y: CH / 2 + p.y * F, s: F * k.tall / p.z, roll: p.roll };
  }).filter(Boolean).sort((a, b) => b.z.d - a.z.d);
  const o = target(0, 0); locked = !!o; if (Math.random() < dt / 5200) { const q = seen.filter(v => !v.z.dead); if (q.length) { const v = q[Math.floor(Math.random() * q.length)]; play(v.k.growl, .28, .9 + Math.random() * .2, Math.sin(wrap(v.z.az - h))); } }
}
/** Ближайший зомби или аптечка под точкой экрана (сдвиг от прицела в пикселях). */
function target(dx, dy) {
  for (let i = seen.length - 1; i >= 0; i--) {
    const v = seen[i]; if (v.z.dead) continue; const X = CW / 2 + dx - v.x, Y = CH / 2 + dy - v.y, c = Math.cos(v.roll), s = Math.sin(v.roll);
    if (touches(v.z.kind, (X * c + Y * s) / v.s, .5 - (-X * s + Y * c) / v.s)) return v;
  }
  return null;
}
const kitAt = k => { const p = project(view, k.az, k.d, -.75 + .06 * Math.sin(horde.t / 300)); return p && { x: CW / 2 + p.x * focal(), y: CH / 2 + p.y * focal(), r: Math.max(16 * u, focal() * .2 / p.z), roll: p.roll }; };
function hordeFire(now, dx, dy) {
  for (const k of horde.kits) { const p = kitAt(k); if (p && Math.hypot(CW / 2 + dx - p.x, CH / 2 + dy - p.y) < p.r * 1.3) { horde.take(k); play('heal'); return; } }
  const v = target(dx, dy); if (!v) return;
  const r = horde.hit(v.z, weapon.cal.damage); hitAt = now; play(r === 'kill' ? 'zdie' : 'hit', r === 'kill' ? .9 : .6); burst(now, r === 'kill' ? 26 : 7, '#9fce5a');
}
function hordeOver() {
  trigger = null; play('lose'); const best = Math.max(+store.get('best') || 0, horde.wave), record = horde.wave > (+store.get('best') || 0); store.set('best', best);
  $('over').replaceChildren(el('h2', { textContent: `Волна ${horde.wave}` }), el('p', { textContent: `Убито зомби: ${horde.kills}. ${record ? 'Это новый рекорд.' : `Рекорд: волна ${best}.`}` }), btn('Ещё раз', survive, 'main'), btn('Выйти', () => leave('')));
  $('over').hidden = false;
}
function drawZombie(v, now) {
  const { z, k, x, y, s, roll } = v, a = zart[z.kind], [fw, fh, top, w, h] = k.art; if (!a?.im.complete || !a.im.naturalWidth) return;
  const t = horde.t, die = z.dead ? Math.min(1, (t - z.dead) / 700) : 0, hurt = !z.dead && t - z.hurt < 110, lunge = z.lunge && t - z.lunge < 300 ? Math.sin((t - z.lunge) / 300 * Math.PI) : 0;
  g.save(); g.translate(x, y); g.rotate(roll); g.translate(0, s / 2);
  g.globalAlpha = .38 * (1 - die) * Math.min(1, (t - z.born) / 500); g.fillStyle = '#000'; g.beginPath(); g.ellipse(0, 0, s * .24 * k.wide, s * .045, 0, 0, 7); g.fill();
  g.globalAlpha = Math.min(1, (t - z.born) / 500) * (1 - die ** 3); if (die) { g.rotate(die * die * 1.35 * (z.id % 2 ? 1 : -1)); g.translate(0, die * s * .1); }
  const m = 1 + lunge * .22; g.scale(m, m); g.drawImage(hurt && a.red ? a.red : a.im, Math.floor(z.step) % 8 * fw, 0, fw, fh, -w * s / 2, -top * s, w * s, h * s);
  if (!z.dead && z.hp < k.hp) { const bw = s * .3, by = -top * s - Math.max(8 * u, s * .05), bh = Math.max(3 * u, s * .014); g.globalAlpha = 1; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(-bw / 2, by, bw, bh); g.fillStyle = RED; g.fillRect(-bw / 2, by, bw * z.hp / k.hp, bh); }
  g.restore();
}
function drawKit(k, now) {
  const p = kitAt(k); if (!p) return; const r = p.r; g.save(); g.translate(p.x, p.y); g.rotate(p.roll); if (k.until - horde.t < 2500 && Math.floor(now / 160) % 2) g.globalAlpha = .35;
  g.fillStyle = '#f7f6f2'; g.strokeStyle = '#17181a'; g.lineWidth = r * .1; g.beginPath(); g.rect(-r, -r * .7, r * 2, r * 1.5); g.fill(); g.stroke(); g.beginPath(); g.rect(-r * .35, -r * .95, r * .7, r * .25); g.stroke();
  g.fillStyle = '#2f9e4f'; g.fillRect(-r * .16, -r * .48, r * .32, r * 1.05); g.fillRect(-r * .52, -r * .11, r * 1.04, r * .32); g.restore();
}
/** Стрелки к зомби за краем экрана: чем ближе, тем крупнее, вплотную красные. */
function arrows(L, R, cy) {
  const h = heading(view), side = { '-1': [], 1: [] };
  for (const z of horde.list) { if (z.dead) continue; const v = seen.find(q => q.z === z); if (v && v.x > 0 && v.x < CW) continue; side[wrap(z.az - h) < 0 ? -1 : 1].push(z.d); }
  for (const d of [-1, 1]) { const q = side[d]; if (!q.length) continue; const m = Math.min(...q), near = m < 3.5, s = (near ? 17 : 12) * u, x = d < 0 ? L + 8 * u : R - 8 * u, y = cy - 62 * u;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x - d * s, y - s); g.lineTo(x - d * s, y + s); g.closePath(); g.fillStyle = near && Math.floor(horde.t / 200) % 2 ? WHITE : near ? RED : WHITE; g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 2 * u; g.stroke(); g.fill(); text(`${Math.round(m)} м`, x, y + s + 17 * u, 13, WHITE, { align: d < 0 ? 'left' : 'right', w: 600 }); }
}
function hordeHud(now, L, R, y, cx, cy) {
  const b = horde.state === 'break';
  text(b && !horde.wave ? 'Зомби' : `Волна ${horde.wave}`, L + 20 * u, y, 15, WHITE); text(b ? `Убито ${horde.kills}` : `Осталось ${horde.left}`, cx, y, 17, WHITE, { w: 600, align: 'center' });
  const y2 = y + 28 * u; battery(L + 6 * u, y2 - 13 * u, 52 * u, 18 * u, horde.hp, now); text(String(horde.hp), L + 68 * u, y2 + 1 * u, 17, horde.hp <= 25 ? RED : WHITE, { w: 700, face: COND });
  if (!b) return arrows(L, R, cy);
  const s = Math.ceil((horde.ends - horde.t) / 1000), first = !horde.wave;
  text(first ? 'Стойте на месте' : `Волна ${horde.wave} пройдена`, cx, cy - 112 * u, 20, WHITE, { w: 700, align: 'center' });
  text(first ? (tilt.on ? 'и поворачивайтесь вокруг себя' : 'и водите пальцем, чтобы осмотреться') : 'Здоровье +25. Перезарядитесь.', cx, cy - 90 * u, 15, WHITE, { align: 'center' });
  text(`Следующая через ${s}`.replace('Следующая', first ? 'Начало' : 'Следующая'), cx, cy - 60 * u, 15, DIM, { align: 'center' });
  const w = 78 * u, by = cy + 62 * u; g.beginPath(); g.rect(cx - w, by - 20 * u, w * 2, 40 * u); g.fillStyle = 'rgba(0,0,0,.45)'; g.fill(); g.strokeStyle = WHITE; g.lineWidth = 1.6 * u; g.stroke(); text('Начать сейчас', cx, by + 5.5 * u, 15, WHITE, { w: 600, align: 'center' });
  zones.push({ x: cx, y: by, r: 0, w, h: 24 * u, act: () => horde?.skip() });
}

// ---------- меню ----------
const btn = (t, fn, cls = '', props = {}) => el('button', { type: 'button', textContent: t, className: 'btn ' + cls, onclick: fn, ...props });
const row = (...b) => el('div', { className: 'row' }, ...b);
function sheet(...kids) { $('sheet').replaceChildren(...kids); $('sheet').hidden = false; $('sheet').scrollTop = 0; $('menu').inert = true; }
function closeSheet() { $('sheet').hidden = true; $('menu').inert = false; }
function say(t, bad = false) { note = t; warn = bad; drawBar(); }

function drawMenu() {
  $('gname').textContent = weapon.name; $('gcal').textContent = weapon.cal.label; $('gimg').src = art('icon', weapon, skin); $('gimg').alt = weapon.name;
  $('stats').replaceChildren(...[['Урон', weapon.cal.damage], ['Магазин', weapon.mag], ['Темп', weapon.auto ? weapon.rpm + ' в мин' : 'одиночный'], ['Перезарядка', (weapon.reload / 1000).toFixed(1).replace('.', ',') + ' с']]
    .map(([k, v]) => el('div', {}, el('dt', { textContent: k }), el('dd', { textContent: v }))));
  $('tabs').replaceChildren(...CLASSES.map(([k, t]) => { const b = el('button', { type: 'button', textContent: t, onclick: () => { tab = k; drawMenu(); } }); b.setAttribute('aria-pressed', k === tab); return b; }));
  $('cards').replaceChildren(...WEAPONS.filter(w => w.cls === tab).map(w => {
    const b = el('button', { type: 'button', onclick: () => choose(() => { weapon = w; store.set('weapon', w.id); play('mag_in', .6); }) }, el('img', { src: art('icon', w, skin), alt: '' }), el('b', { textContent: w.name }), el('span', { textContent: w.cal.label }));
    b.setAttribute('aria-pressed', w === weapon); return b;
  }));
  $('skins').replaceChildren(...SKINS.map(([k, t]) => { const b = el('button', { type: 'button', textContent: t, onclick: () => choose(() => { skin = k; store.set('skin', k); }) }); b.setAttribute('aria-pressed', k === skin); return b; }));
  if (!$('suits').children.length) for (const [k, t] of SUITS) {
    const c = el('canvas', { width: 180, height: 234 }), g = c.getContext('2d'), m = mannequin(180, 234);
    g.strokeStyle = g.fillStyle = '#8f8c83'; g.lineCap = 'round';
    for (const [a, b, w] of [[11, 13, 15], [13, 15, 13], [12, 14, 15], [14, 16, 13], [23, 25, 20], [25, 27, 16], [24, 26, 20], [26, 28, 16]]) { g.lineWidth = w; g.beginPath(); g.moveTo(m.P(a).x, m.P(a).y); g.lineTo(m.P(b).x, m.P(b).y); g.stroke(); }
    g.beginPath(); g.arc(m.P(0).x, m.P(0).y - 3, 16, 0, 7); g.fill(); g.fillRect(m.P(12).x - 6, m.P(12).y - 8, m.P(11).x - m.P(12).x + 12, m.P(23).y - m.P(11).y + 14);
    drawSuit(g, k, m.P, m.s, 1000);
    const b = el('button', { type: 'button', onclick: () => choose(() => { suit = k; store.set('suit', k); send('H|' + k); }) }, c, t); b.dataset.k = k; $('suits').append(b);
  }
  for (const b of $('suits').children) b.setAttribute('aria-pressed', b.dataset.k === suit);
}
function choose(fn) { if (match?.meReady) return; fn(); drawMenu(); }
function drawBar() {
  const p = el('p', { textContent: note, className: warn ? 'warn' : '' });
  if (match) {
    const r = match.meReady;
    p.textContent = match.enemyReady ? 'Соперник готов и ждёт вас.' : r ? 'Ждём, пока соперник нажмёт «Готов».' : note || 'Соперник выбирает оружие.'; p.className = '';
    $('bar').replaceChildren(p, btn(r ? 'Ждём' : 'Готов', () => { match.ready(performance.now()); drawBar(); }, 'main', { disabled: r }), btn('Выйти', () => leave('')));
  } else {
    $('bar').replaceChildren(...(note ? [p] : []), btn('Создать бой', () => begin(host), 'main'), btn('Войти по коду', () => begin(() => askCode())), btn('Тренировка', () => begin(train)), btn('Зомби', () => { const ask = askMotion(); loadZombies(); begin(survive, false, ask); }));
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
  const url = location.origin + location.pathname + '?c=' + net.code;
  const share = btn('Отправить ссылку', async () => {
    try { if (navigator.share) await navigator.share({ title: 'Дуэль в кадре', text: 'Заходи в бой, код ' + net.code, url }); else { await navigator.clipboard.writeText(url); share.textContent = 'Ссылка скопирована'; } } catch { /* передумал */ }
  }, 'main');
  sheet(el('h2', { textContent: 'Ждём соперника', className: 'wait' }), el('p', { textContent: 'Второй игрок открывает эту же страницу, нажимает «Войти по коду» и вводит:' }), el('div', { className: 'code', textContent: net.code }), el('p', { textContent: 'Не сворачивайте страницу, пока он не войдёт.' }), row(share, btn('Отмена', () => leave(''))));
}
function askCode(v = '') {
  const i = el('input', { inputMode: 'numeric', maxLength: 5, placeholder: '00000', value: v, autocomplete: 'off' }); i.setAttribute('aria-label', 'Код боя');
  const go = () => { const c = i.value.replace(/\D/g, ''); if (c.length === 5) { i.blur(); join(c); } else i.focus(); };
  i.onkeydown = e => { if (e.key === 'Enter') go(); };
  sheet(el('h2', { textContent: 'Код боя' }), el('p', { textContent: 'Пять цифр с экрана соперника.' }), i, row(btn('Войти', go, 'main'), btn('Отмена', () => leave(''))));
}
function safety(then) {
  const li = (a, b) => el('li', {}, el('b', { textContent: a }), b);
  sheet(el('h2', { textContent: 'Прежде чем стрелять' }), el('ul', {},
    li('Смотрите по сторонам', 'Играйте там, где нет машин, лестниц и ям. На бегу в экран не смотрите.'),
    li('В руках только телефон', 'Не берите ничего похожего на оружие: прохожие и полиция не знают, что это игра.'),
    li('Только со своими', 'Наводите камеру на того, кто согласился играть. Видео не записывается и не покидает телефон.')),
  row(btn('Понятно, к оружию', () => { store.set('safe', '1'); closeSheet(); then(); }, 'main')));
}

// ---------- бой ----------
const hud = $('hud'), g = hud.getContext('2d');
const RED = '#e0301e', WHITE = '#f7f6f2', DIM = '#d2d0c8', COND = '"Avenir Next Condensed","Roboto Condensed","Arial Narrow",sans-serif', SANS = '-apple-system,system-ui,Roboto,sans-serif';
let gun = null, handsImg = null, run = 0, trigger = null, aim = false, locked = false;
let shots = 0, hits = 0, shotAt = -1e6, hitAt = -1e6, hurtAt = -1e6, lastBeep = -1, sparks = [], wake = null;
let CW = 0, CH = 0, u = 1, safe = [0, 0, 0, 0], zones = [];
const playing = () => !$('arena').hidden;
const canShoot = () => playing() && horde?.state !== 'over' && (!match || (match.state === 'fight' && match.hp > 0));

function train() { shots = hits = 0; closeSheet(); openArena(); }
function openArena() {
  gun = new Gun(weapon); trigger = null; aim = false; shotAt = hitAt = hurtAt = -1e6; sparks = []; eye.body = null; eye.step = 0;
  handsImg = new Image(); handsImg.src = art('fp', weapon, skin); cam.style.transform = '';
  $('over').hidden = true; $('arena').hidden = false; cam.play().catch(() => {}); size();
  navigator.wakeLock?.request('screen').then(l => wake = l).catch(() => {});
  cancelAnimationFrame(run); run = requestAnimationFrame(loop);
}
function closeArena() { if (!playing()) return; cancelAnimationFrame(run); $('arena').hidden = true; trigger = null; wake?.release().catch(() => {}); wake = null; }
function size() {
  const d = Math.min(devicePixelRatio || 1, 2); CW = innerWidth; CH = innerHeight; hud.width = CW * d; hud.height = CH * d; g.setTransform(d, 0, 0, d, 0, 0);
  u = Math.min(CW, CH) / 360; const s = getComputedStyle($('safe')); safe = [s.paddingTop, s.paddingRight, s.paddingBottom, s.paddingLeft].map(parseFloat);
}
addEventListener('resize', () => { if (playing()) size(); });

function onMatch(e) {
  const now = performance.now();
  if (e === 'count') { closeSheet(); if (!playing()) openArena(); else gun.refill(); $('over').hidden = true; sparks = []; }
  else if (e === 'fight') { gun.refill(); play('go'); }
  else if (e === 'hurt') { hurtAt = now; play('hurt'); }
  else if (e === 'hit') { hitAt = now; play('hit', .8); burst(now, match.enemyHp === 0 ? 70 : 10); }
  else if (e === 'pause') { trigger = null; play(match.result === 'won' ? 'win' : 'lose', .7); }
  else if (e === 'over') {
    trigger = null; const won = match.my > match.enemy; play(won ? 'win' : 'lose');
    $('over').replaceChildren(el('h2', { textContent: won ? 'Победа' : 'Поражение' }), el('p', { textContent: `Счёт ${match.my} : ${match.enemy}` }),
      btn('Ещё бой', () => { match?.again(); closeArena(); say('Можно сменить оружие. Нажмите «Готов» для нового боя.'); }, 'main'), btn('Выйти', () => leave('')));
    $('over').hidden = false;
  }
}
function burst(now, n, tone = '#ff7a2e') { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = (.4 + Math.random()) * (n > 20 ? 240 : 110) * u; sparks.push({ x: CW / 2, y: CH / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: now, l: 300 + Math.random() * 500, r: (1.2 + Math.random() * 2.2) * u, tone }); } }

/** Пикселей экрана в единице кадра (короткая сторона видео), с учётом зума. */
function pxPerUnit() { const vw = cam.videoWidth || 1280, vh = cam.videoHeight || 720; return Math.max(CW / vw, CH / vh) * Math.min(vw, vh) * (aim ? 2 : 1); }

function fire(now, b) {
  shotAt = now; shots++; play(weapon.cal.sound, .9, .97 + Math.random() * .06);
  const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * gun.spread / (aim ? 2 : 1);
  if (horde) return hordeFire(now, Math.cos(a) * r * pxPerUnit(), Math.sin(a) * r * pxPerUnit());
  if (!b?.hit(Math.cos(a) * r, Math.sin(a) * r)) return;
  if (match) match.hitEnemy(weapon); else { hits++; hitAt = now; play('hit', .8); burst(now, 10); }
}
function doReload(now) { if (canShoot() && gun.reload(now)) play('mag_out'); }

function loop(now0) {
  run = requestAnimationFrame(loop);
  const now = performance.now(); match?.tick(now); if (!playing()) return;
  if (horde) hordeTick(now); else look(now);
  if (match?.state === 'count') { const s = Math.ceil(match.left(now) / 1000); if (s !== lastBeep) { lastBeep = s; if (s > 0 && s < 4) play('beep'); } }
  const b = eye.body && now - eye.body.at < Body.STALE + eye.ms * 2 ? eye.body : null; if (!horde) locked = !!b?.hit(0, 0);
  const t = gun.tick(now, trigger !== null && canShoot());
  if (!gun.ammo && !gun.reloading && now - shotAt > 250) doReload(now); // пустой магазин меняется сам
  if (t === 'shot') fire(now, b); else if (t === 'dry') { play('empty'); doReload(now); } else if (t === 'loaded') play('mag_in');
  paint(now, b);
}

function text(s, x, y, px, color, { w = 500, face = SANS, align = 'left', shadow = true } = {}) {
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
  const [sT, sR, sB, sL] = safe, L = sL + 12 * u, R = CW - sR - 12 * u, T = sT + 10 * u, B = CH - Math.max(sB, 10 * u), cx = CW / 2, cy = CH / 2, st = match?.state, ended = st === 'pause' || st === 'over' || horde?.state === 'over', alive = !match || match.hp > 0, k = pxPerUnit();
  g.clearRect(0, 0, CW, CH); zones = [];
  // Костюм: в бою соперника, в тренировке ваш собственный, чтобы его можно было оценить.
  const wear = match ? enemy.suit : suit;
  if (b && wear) drawSuit(g, wear, i => { const p = b.j[i]; return { x: cx + p.x * k, y: cy + p.y * k, c: p.c }; }, b.scale * k, now);
  if (horde) { for (const v of seen) drawZombie(v, now); for (const c of horde.kits) drawKit(c, now); }
  let q = g.createLinearGradient(0, 0, 0, 92 * u + sT); q.addColorStop(0, 'rgba(0,0,0,.6)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, CW, 92 * u + sT);
  q = g.createLinearGradient(0, CH, 0, CH - 130 * u); q.addColorStop(0, 'rgba(0,0,0,.6)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, CH - 130 * u, CW, 130 * u);
  if (alive && !ended) hands(now);
  const ht = now - hurtAt; if (ht < 450) { q = g.createRadialGradient(cx, cy, Math.min(CW, CH) * .3, cx, cy, Math.hypot(CW, CH) * .55); q.addColorStop(0, 'rgba(224,48,30,0)'); q.addColorStop(1, `rgba(224,48,30,${.85 * (1 - ht / 450)})`); g.fillStyle = q; g.fillRect(0, 0, CW, CH); }
  sparks = sparks.filter(p => now - p.t < p.l); for (const p of sparks) { const t = (now - p.t) / 1000; g.globalAlpha = 1 - (now - p.t) / p.l; circle(p.x + p.vx * t, p.y + p.vy * t + 220 * u * t * t, p.r, p.tone === '#ff7a2e' && p.r > 2.4 * u ? '#ffd9a0' : p.tone); } g.globalAlpha = 1;
  corners(L - 4 * u, T - 2 * u, R + 4 * u, B, 16 * u, WHITE, 1.6 * u);
  if (ended) { if (st === 'pause') banner(match.result === 'won' ? 'Раунд за вами' : match.result === 'lost' ? 'Раунд проигран' : 'Ничья', `Счёт ${match.my} : ${match.enemy}`); return; }

  // Верх: запись, счёт, заряд батареи как здоровье.
  const y = T + 22 * u; if (st !== 'fight' || Math.floor(now / 500) % 2) circle(L + 9 * u, y - 5 * u, 4.5 * u, RED);
  if (match) {
    const s = Math.ceil((st === 'fight' ? match.left(now) : ROUND_MS) / 1000); text(`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, L + 20 * u, y, 15, WHITE);
    text(`${match.my} : ${match.enemy}`, cx, y + 2 * u, 24, WHITE, { w: 700, face: COND, align: 'center' });
    const y2 = y + 28 * u; battery(L + 6 * u, y2 - 13 * u, 52 * u, 18 * u, match.hp, now); text(String(match.hp), L + 68 * u, y2 + 1 * u, 17, match.hp <= 25 ? RED : WHITE, { w: 700, face: COND });
    text('враг', R - 48 * u, y2, 13, DIM, { align: 'right' }); battery(R - 42 * u, y2 - 10 * u, 34 * u, 13 * u, match.enemyHp, now);
  } else if (horde) hordeHud(now, L, R, y, cx, cy);
  else { text('Тренировка', L + 20 * u, y, 15, WHITE); text(`Попаданий ${hits} из ${shots}`, L + 6 * u, y + 24 * u, 15, WHITE); }
  const ex = R - 14 * u, ey = y - 6 * u; circle(ex, ey, 14 * u, 'rgba(0,0,0,.4)'); g.strokeStyle = WHITE; g.lineWidth = 2 * u; g.beginPath(); for (const d of [-1, 1]) { g.moveTo(ex - 5 * u, ey - 5 * u * d); g.lineTo(ex + 5 * u, ey + 5 * u * d); } g.stroke(); zones.push({ x: ex, y: ey, r: 26 * u, act: () => leave('') });
  if (!alive) return banner('Вы выбыли', '');

  if ((!match || st === 'fight') && !(horde?.state === 'break' && !horde.kits.length)) crosshair(now, cx, cy, k);
  // Низ слева: патроны.
  const low = gun.ammo <= weapon.mag / 5, aw = text(String(gun.ammo), L + 6 * u, B - 28 * u, 38, low ? RED : WHITE, { w: 700, face: COND }); text('/ ' + weapon.mag, L + 12 * u + aw, B - 28 * u, 16, DIM);
  text(gun.reloading ? 'Перезарядка' : gun.ammo ? `${weapon.name}, ${weapon.cal.label}` : 'Пусто', L + 6 * u, B - 10 * u, 12, WHITE);

  // Кнопки: огонь как кнопка записи, перезарядка, зум.
  const fx = R - 38 * u, fy = CH > CW ? CH * .62 : CH * .60, on = trigger !== null && canShoot();
  circle(fx, fy, 35 * u, 'rgba(0,0,0,.25)', WHITE, 3 * u); circle(fx, fy, (on ? 22 : 28) * u, on ? '#a81f11' : RED); zones.push({ x: fx, y: fy, r: 54 * u, fire: true });
  const ry = fy - 82 * u; circle(fx, ry, 22 * u, 'rgba(0,0,0,.4)', WHITE, 1.6 * u); g.beginPath(); g.arc(fx, ry, 9 * u, -.8, 4.1); g.lineWidth = 2.2 * u; g.stroke();
  const tx = fx + Math.cos(-.8) * 9 * u, ty = ry + Math.sin(-.8) * 9 * u; g.beginPath(); g.moveTo(tx - 6 * u, ty); g.lineTo(tx + 1.5 * u, ty - 5.5 * u); g.lineTo(tx + 2.5 * u, ty + 4 * u); g.fillStyle = WHITE; g.fill(); zones.push({ x: fx, y: ry, r: 28 * u, act: () => doReload(performance.now()) });
  const zx = L + 34 * u; circle(zx, fy, 27 * u, aim ? WHITE : 'rgba(0,0,0,.4)', WHITE, 1.6 * u); text(aim ? '2×' : '1×', zx, fy + 6 * u, 17, aim ? '#17181a' : WHITE, { w: 700, align: 'center', shadow: false });
  zones.push({ x: zx, y: fy, r: 40 * u, act: () => { aim = !aim; cam.style.transform = aim ? 'scale(2)' : ''; } });

  if (st === 'count') { const ms = match.left(now); text(match.round === 1 ? 'Разойдитесь на 3–7 метров' : 'Займите новую позицию', cx, cy - 74 * u, 18, WHITE, { w: 600, align: 'center' }); text(String(Math.ceil(ms / 1000)), cx, cy + 26 * u, 82 + 20 * (ms % 1000) / 1000, WHITE, { w: 700, face: COND, align: 'center' }); }
}
function banner(a, b) { g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, 0, CW, CH); text(a, CW / 2, CH / 2 - 6 * u, 44, WHITE, { w: 700, face: COND, align: 'center' }); if (b) text(b, CW / 2, CH / 2 + 26 * u, 18, DIM, { align: 'center' }); }

function hands(now) {
  const im = handsImg; if (!im?.complete || !im.naturalWidth) return;
  const [x, y, w, h, mx, my] = weapon.sprite, tall = CH > CW, G = tall ? Math.min(CH, CW * 1.25) : CH, since = now - shotAt;
  const kick = since < 160 ? (1 - since / 160) ** 2 : 0, pow = .6 + weapon.cal.damage / 34, dip = gun.reloading ? Math.sin(gun.progress(now) * Math.PI) : 0;
  const ox = CW / 2 + ((tall ? .0 : .07) + .004 * Math.sin(now / 900) + kick * .014 * pow) * G, oy = CH - G / 2 + (.10 + .005 * Math.sin(now / 640) + kick * .02 * pow + dip * .3) * G;
  g.save(); const px = ox + (x + w) * G, py = oy + (y + h) * G; g.translate(px, py); g.rotate((-kick * 1.6 * pow + dip * 14) * Math.PI / 180); g.translate(-px, -py);
  if (since < 60) flash(ox + mx * G, oy + my * G, .07 * pow * G * (1 - since / 120));
  g.drawImage(im, ox + x * G, oy + y * G, w * G, h * G); g.restore();
}
function flash(x, y, r) {
  const q = g.createRadialGradient(x, y, 0, x, y, r * 1.9); q.addColorStop(0, 'rgba(255,233,176,.9)'); q.addColorStop(.35, 'rgba(255,154,46,.5)'); q.addColorStop(1, 'rgba(255,106,0,0)'); circle(x, y, r * 1.9, q);
  g.beginPath(); for (let i = 0; i < 14; i++) { const a = shotAt % 6.28 + i * Math.PI / 7, d = i % 2 ? r * .38 : r * (i % 4 ? .85 : 1.25); g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } g.closePath(); g.fillStyle = '#fff3cf'; g.fill();
}
function crosshair(now, cx, cy, k) {
  const gap = Math.max(5 * u, gun.spread * k / (aim ? 2 : 1)), arm = 9 * u;
  for (const [c, w] of [['rgba(0,0,0,.5)', 3.8], [locked ? RED : WHITE, 2]]) { g.strokeStyle = c; g.lineWidth = w * u; g.beginPath(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { g.moveTo(cx + dx * gap, cy + dy * gap); g.lineTo(cx + dx * (gap + arm), cy + dy * (gap + arm)); } g.stroke(); }
  if (locked) for (const [c, w] of [['rgba(0,0,0,.5)', 3.4], [RED, 1.8]]) corners(cx - 34 * u, cy - 34 * u, cx + 34 * u, cy + 34 * u, 9 * u, c, w * u);
  if (gun.reloading) { g.beginPath(); g.arc(cx, cy, 44 * u, -Math.PI / 2, -Math.PI / 2 + 6.283 * gun.progress(now)); g.strokeStyle = WHITE; g.lineWidth = 3 * u; g.stroke(); }
  const t = now - hitAt; if (t < 350) { g.globalAlpha = 1 - t / 350; g.strokeStyle = '#fff'; g.lineWidth = 2.6 * u; g.beginPath(); for (const a of [-1, 1]) for (const b of [-1, 1]) { g.moveTo(cx + 10 * u * a, cy + 10 * u * b); g.lineTo(cx + 20 * u * a, cy + 20 * u * b); } g.stroke(); text('−' + weapon.cal.damage, cx + 30 * u, cy - (24 + 14 * t / 350) * u, 18, '#fff', { w: 700, face: COND }); g.globalAlpha = 1; }
}

hud.addEventListener('pointerdown', e => {
  e.preventDefault(); wakeAudio(); const z = zones.find(z => z.w ? Math.abs(e.clientX - z.x) < z.w && Math.abs(e.clientY - z.y) < z.h : Math.hypot(e.clientX - z.x, e.clientY - z.y) <= z.r);
  if (!z) { if (horde && !tilt.on) tilt.drag = [e.pointerId, e.clientX, e.clientY]; return; }
  if (z.fire) { trigger = e.pointerId; hud.setPointerCapture?.(e.pointerId); } else z.act();
});
hud.addEventListener('pointermove', e => { const d = tilt.drag; if (d?.[0] !== e.pointerId) return; const k = 1 / focal(); tilt.yaw -= (e.clientX - d[1]) * k; tilt.pitch = Math.max(-1, Math.min(1, tilt.pitch + (e.clientY - d[2]) * k)); d[1] = e.clientX; d[2] = e.clientY; });
for (const t of ['pointerup', 'pointercancel']) hud.addEventListener(t, e => { if (e.pointerId === trigger) trigger = null; if (e.pointerId === tilt.drag?.[0]) tilt.drag = null; });
for (const t of ['touchstart', 'touchmove']) hud.addEventListener(t, e => e.preventDefault(), { passive: false });
for (const t of ['gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(t, e => { if (e.target.tagName !== 'INPUT') e.preventDefault(); });

// ---------- старт ----------
drawMenu(); drawBar();
const invite = /^\d{5}$/.exec(new URLSearchParams(location.search).get('c') || '')?.[0];
const first = () => { if (invite) { history.replaceState(null, '', location.pathname); sheet(el('h2', { textContent: 'Вас зовут в бой' }), el('p', { textContent: `Код ${invite}. Оружие и костюм можно выбрать после соединения.` }), row(btn('Войти в бой', () => begin(() => join(invite)), 'main'), btn('Не сейчас', closeSheet))); } };
if (store.get('safe')) first(); else safety(first);
loadModel().catch(e => console.warn('model', e));
// Для автотестов: только чтение.
window.duel = { get info() { return { note, playing: playing(), locked, shots, hits, step: eye.step, ms: eye.ms, scale: eye.body?.scale, model: !!eye.model, code: net.code, enemySuit: enemy.suit, horde: horde && { wave: horde.wave, state: horde.state, hp: horde.hp, kills: horde.kills, left: horde.left, tilt: tilt.on, near: horde.list.filter(z => !z.dead).map(z => ({ id: z.id, d: z.d, off: wrap(z.az - heading(sight())) })) }, match: match && { state: match.state, hp: match.hp, enemyHp: match.enemyHp, my: match.my, enemy: match.enemy, round: match.round } }; } };
