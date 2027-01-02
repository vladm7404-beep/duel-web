// Оболочка игры «За пределом»: заставка, главное меню, звук и настройки. Герои и этажи в towerview.js, магазин в shopview.js, сама башня в папке tower.
import { LANGS, guess, setLang, lang, tr, trf } from './lang.js?7cc6ffff';
import { feel, awake, canFeel, setFeel, inApp } from './phone.js?7cc6ffff';
import { wire, heroes, floors, climb, me, label, face, rank, next, floorName, beat, inTower, newcomers, heroTag, grade, tag3 } from './towerview.js?7cc6ffff';
import { shop } from './shopview.js?7cc6ffff';
import { wireSide, gifts, tasks, events, seasons, calls, days } from './menuview.js';

const $ = id => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); for (const k of ['textContent', 'alt']) if (k in props) e[k] = tr(props[k]); if (props.style) e.setAttribute('style', props.style); e.append(...kids.map(k => typeof k === 'string' ? tr(k) : k)); return e; };
const store = { get(k) { try { return localStorage.getItem('duel.' + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem('duel.' + k, v); } catch { /* приватный режим */ } } };
// Ссылка с ?vse для проверки игры её хозяином: все призванные открыты, вещи за этажи выданы, монет и алмазов вдоволь. Метка остаётся в адресе, чтобы перейти и на значок с домашнего экрана.
if (new URLSearchParams(location.search).has('vse')) { store.set('vse', '1'); for (const [k, n] of [['gold', 50000], ['gem', 2000]]) store.set(k, String(Math.max(n, store.get(k) | 0))); }

// ---------- звук ----------
const audio = { ctx: null, buf: {} }, SOUNDS = ['mag_in', 'swap', 'clap', 'win', 'bolt', 'smash', 'swing', 'boom', 'hit', 'pump', 'chop', 'spin', 'shot_50', 'shot_12', 'shot_57', 'shot_556', 'shot_762'];
window.gameSound = audio; // страницы башни говорят через этот звук, пока их собственный ждёт касания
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
const TOUCH = { win: 'win', mag_in: 'medium', swap: 'light' };
function play(n, vol = 1) {
  if (TOUCH[n]) feel(TOUCH[n]);
  const b = audio.buf[n]; if (mute || !b || audio.ctx.state !== 'running') return;
  const s = audio.ctx.createBufferSource(), g = audio.ctx.createGain(); s.buffer = b; g.gain.value = vol; s.connect(g).connect(audio.ctx.destination); s.start();
}
// Мелодия меню: её записал автор игры. Вступление звучит один раз, дальше круг без шва. В башне молчит.
const LOOP = { boot: null, menu: [0.4000, 38.6447] }, tune = { on: store.get('nomusic') !== '1', key: '', buf: {}, src: null, vol: null, asked: {} };
function music() {
  const x = audio.ctx, box = $('splash'); if (!x || x.state !== 'running') return;
  const quiet = !tune.on || mute || document.hidden || inTower(), key = quiet ? '' : box && !box.classList.contains('go') ? 'boot' : 'menu';
  if (key) for (const k of key === 'boot' ? ['boot', 'menu'] : ['menu']) if (!tune.asked[k]) { tune.asked[k] = true; fetch(`snd/${k}.mp3`).then(r => r.arrayBuffer()).then(b => x.decodeAudioData(b)).then(b => { tune.buf[k] = b; music(); }).catch(() => { tune.asked[k] = false; }); }
  if (key === tune.key || (key && !tune.buf[key])) return;
  if (tune.src) { const { src, vol } = tune, t = key ? 1.1 : .45; tune.src = null; vol.gain.setValueAtTime(vol.gain.value, x.currentTime); vol.gain.linearRampToValueAtTime(0, x.currentTime + t); src.stop(x.currentTime + t + .05); }
  tune.key = key; if (!key) return;
  const s = tune.src = x.createBufferSource(), v = tune.vol = x.createGain(); s.buffer = tune.buf[key]; s.loop = true; if (LOOP[key]) [s.loopStart, s.loopEnd] = LOOP[key]; v.gain.value = .34; s.connect(v).connect(x.destination); s.start();
}
setInterval(music, 250); document.addEventListener('visibilitychange', music);

// ---------- листы поверх меню ----------
const btn = (t, fn, cls = '', props = {}) => el('button', { type: 'button', textContent: t, className: 'btn ' + cls, onclick: fn, ...props });
const row = (...b) => el('div', { className: 'row' }, ...b);
function sheet(...kids) { $('sheet').replaceChildren(...kids); $('sheet').hidden = false; $('sheet').scrollTop = 0; $('menu').inert = true; }
function closeSheet() { $('sheet').hidden = true; $('sheet').replaceChildren(); $('menu').inert = false; }

// ---------- главное меню ----------
/** Кто выбран, какой этаж следующий, сколько монет. */
function drawMenu() {
  const h = me(), r = rank(h), n = next();
  $('coins').textContent = String(Math.max(0, store.get('gold') | 0)); $('gems').textContent = String(Math.max(0, store.get('gem') | 0));
  const say = (e, t) => { const n = tr(t).length; e.style.setProperty('--fit', Math.min(1, 8.5 / n)); return e; }, hot = calls(), dot = on => on ? [el('span', { className: 'dot', textContent: '!' })] : [], tap = fn => () => { play('swap', .5); fn(); };
  $('card').replaceChildren(el('span', { className: 'face' }, el('img', { src: face(h), alt: '' })), el('span', { className: 'who3' }, el('b', {}, label(h)), el('small', {}, el('i', { className: 'rk r' + grade(h), textContent: grade(h) }), ' ' + trf('Уровень {0}', r.lv)), el('span', { className: 'bar' }, el('u', { style: `width:${r.need ? Math.round(r.xp / r.need * 100) : 100}%` }), el('em', {}, r.need ? `${r.xp} / ${r.need}` : 'MAX'))));
  const L = tr('Играть'), word = lang() === 'ru' ? el('img', { src: 'art/m_go.webp', alt: L }) : document.createTextNode(L);
  $('go').replaceChildren(el('b', { className: lang() === 'ru' ? 'pic' : '' }, word), el('small', {}, trf('Этаж {0}. {1}', n, floorName(n)))); $('go').setAttribute('aria-label', `${L}. ${trf('Этаж {0}. {1}', n, floorName(n))}`);
  $('tiles').replaceChildren(...[['heroes', 'Герои', heroes, r.free > 0], ['shop', 'Магазин', store3], ['floors', 'Этажи', floors]].map(([k, t, fn, on]) => say(el('button', { type: 'button', className: k, onclick: tap(fn) }, el('b', { textContent: t }), ...dot(on)), t)));
  $('side').replaceChildren(...[['gift', 'Награды', gifts], ['task', 'Задания', tasks], ['event', 'События', events]].map(([k, t, fn]) => say(el('button', { type: 'button', className: k, onclick: tap(fn) }, el('b', { textContent: t }), ...dot(hot[k])), t)));
  $('season').replaceChildren(el('b', { textContent: 'Сезон Башни' }), el('small', { style: `--fit:${Math.min(1, 16 / days().length)}` }, days()), ...dot(hot.season)); $('season').onclick = tap(seasons);
  // черновик: зал видит только хозяин игры по ссылке с ?vse, пока мы его обставляем
  document.querySelector('.newhall')?.remove(); if (store.get('vse') === '1') $('season').after(el('button', { type: 'button', className: 'newhall', textContent: 'Зал новичков', onclick: () => { wakeAudio(); newcomers(); } }));
}
const store3 = () => shop(api, { beat: n => beat(n) || store.get('vse') === '1', id: me().id, name: label(me()), tag: heroTag() }, home);
function home() { closeSheet(); drawMenu(); }
/** Монета или алмаз крупно: крутится сама и под пальцем. */
const MONEY = { coin: ['Монета башни', 'Тёмное железо в золотом ободке. С одной стороны глаз, с другой башня.', 'Монеты лежат в сундуках, их роняют вожаки и стражи этажей.'], gem: ['Алмаз предела', 'Осколок звёздного неба в золотых когтях. Говорят, в нём видно, что находится за пределом.', 'Алмазы дают боссы: за первую победу на этаже больше, дальше по одному.'] };
function money(k) { play('mag_in', .6); const [name, say, how] = MONEY[k]; sheet(el('h2', { textContent: name }), el('div', { className: 'look' }, el('iframe', { className: 'pose', title: tr(name), tabIndex: -1, src: 'tower/ware.html#' + k })), el('p', { className: 'lookp', textContent: say }), el('p', { className: 'lookp dim', textContent: how }), row(btn('Назад', home))); }
$('purse').onclick = () => money('coin'); $('jewel').onclick = () => money('gem');
$('card').onclick = () => { play('swap', .5); heroes(); }; $('go').onclick = () => { wakeAudio(); climb(next()); };

/** Выбор языка: сразу переводит всё, что на экране. */
function applyLang() {
  document.documentElement.lang = lang() === 'zh' ? 'zh-Hans' : lang(); document.title = tr('За пределом'); $('purse').setAttribute('aria-label', tr('Монета башни')); $('jewel').setAttribute('aria-label', tr('Алмаз предела')); const h = document.querySelector('h1'); h.textContent = tr('ПРЕДЕЛОМ'); h.setAttribute('aria-label', tr('За пределом'));
  $('gear').setAttribute('aria-label', `${tr('Настройки')}, ${tr('Язык')}`); drawMenu();
}
function askLang(back) {
  sheet(el('h2', { textContent: 'Язык' }), el('div', { className: 'langs' }, ...LANGS.map(([k, name]) => { const b = el('button', { type: 'button', className: 'btn' + (k === lang() ? ' main' : ''), textContent: name, lang: k, onclick: () => { store.set('lang', k); setLang(k); applyLang(); back(); } }); b.setAttribute('aria-pressed', k === lang()); return b; })), row(btn('Назад', () => back())));
}
/** Качество графики башни. Числа и что именно выключается лежат в tower/gfx.js. */
const GRADES = [['Авто', 'Игра сама подберёт качество под ваш телефон.'], ['Низкая', 'Для слабых телефонов: без теней, меньше искр и врагов сразу.'], ['Средняя', 'Тени проще, картинка чуть мягче, телефон меньше греется.'], ['Высокая', 'Всё на полную: чёткая картинка, мягкие тени, все искры.']];
function grades() { const v = store.get('gfx'), now = /^[0-2]$/.test(v) ? +v + 1 : 0, told = el('p', { className: 'hardly', textContent: GRADES[now][1] }), box = el('div', { className: 'seg hard' }, ...GRADES.map(([name], i) => { const b = el('button', { type: 'button', textContent: name, onclick: () => { store.set('gfx', i ? String(i - 1) : ''); store.set('gfxauto', ''); [...box.children].forEach((q, k) => q.setAttribute('aria-pressed', k === i)); told.textContent = tr(GRADES[i][1]); play('mag_in', .6); } }); b.setAttribute('aria-pressed', i === now); return b; })); return [box, told]; }
function settings() {
  const flip = (k, was, yes, no, fn) => { const b = btn(was ? yes : no, () => { store.set(k, was ? '1' : '0'); fn(!was); settings(); }, was ? 'main' : ''); b.setAttribute('aria-pressed', was); return b; };
  sheet(el('h2', { textContent: 'Настройки' }), el('div', { className: 'langs' }, flip('mute', !mute, 'Звук включён', 'Звук выключен', v => { mute = !v; play('clap', .6); }), flip('nomusic', tune.on, 'Музыка включена', 'Музыка выключена', v => { tune.on = v; music(); }),
    ...(canFeel() ? [flip('still', store.get('still') !== '1', 'Вибрация включена', 'Вибрация выключена', v => { setFeel(v); feel('heavy'); })] : []), (() => { const top = store.get('cam') === 'top', b = btn(top ? 'Камера: сверху' : 'Камера: за спиной', () => { store.set('cam', top ? '' : 'top'); play('mag_in', .6); settings(); }, 'main'); return b; })(), btn('Язык', () => askLang(settings))), el('h3', { className: 'who', textContent: 'Графика' }), ...grades(), row(btn('Назад', home)));
}
$('gear').onclick = settings;

// ---------- заставка ----------
function splash() {
  const box = $('splash'), text = $('tapme');
  box.querySelector('b').textContent = tr('ПРЕДЕЛОМ'); box.querySelector('em').textContent = tr('ЗА'); box.setAttribute('aria-label', tr('За пределом')); text.textContent = tr('Загрузка');
  const pics = ['art/menu2.webp', 'art/m_play.webp', 'art/m_heroes.webp', 'art/m_shop.webp', 'art/m_floors.webp', 'art/m_season.webp', 'art/m_frame.webp', face(me())], files = ['snd/boot.mp3', 'snd/menu.mp3', ...SOUNDS.map(n => `snd/${n}.mp3`)];
  let done = 0, ready = false, tapped = false; const all = pics.length + files.length, step = () => { $('fill').style.transform = `scaleX(${++done / all})`; };
  const go = () => { if (box.classList.contains('go')) return; box.classList.add('go'); setTimeout(() => box.remove(), 500); };
  const jobs = [...pics.map(u => new Promise(r => { const im = new Image(); im.onload = im.onerror = r; im.src = u; }).then(step)), ...files.map(u => fetch(u).then(r => r.arrayBuffer()).catch(() => {}).then(step))];
  // Браузер включает звук только после касания: первое запускает мелодию, второе открывает меню. Если звук уже идёт или выключен, хватает одного.
  const say = () => { box.classList.toggle('play', ready && tapped); text.textContent = tr(!tapped ? ready ? 'Коснитесь экрана' : 'Загрузка' : ready ? 'Играть' : 'Загрузка'); };
  if (inApp()) wakeAudio();
  Promise.race([Promise.all(jobs), new Promise(r => setTimeout(r, 9000))]).then(() => { ready = true; $('fill').style.transform = 'none'; box.classList.add('ready'); if (audio.ctx?.state === 'running') tapped = true; say(); });
  box.onclick = () => { const silent = !tune.on || mute; wakeAudio(); music(); if (ready && (tapped || silent)) return go(); tapped = true; say(); };
}

// ---------- старт ----------
const api = { $, el, tr, trf, btn, row, play, awake, store, sheet, closeSheet, home }; wire(api); wireSide(api, home, next, () => tag3(me()));
setLang(store.get('lang') || guess()); applyLang(); splash();
// Для автотестов: только чтение.
window.duel = { get info() { return { sounds: Object.keys(audio.buf).length, tune: tune.key, tower: inTower(), hero: me(), next: next() }; } };
