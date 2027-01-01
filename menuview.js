// Боковые значки меню: награды за вход, задания дня, события и сезон башни. Всё хранится на телефоне, как и остальная игра.
import { board } from './tower/quest.js';
import { SIDES, side, table } from './tower/rank.js';
let api, go, where; export const wireSide = (a, redraw, floor, tag) => { api = a; go = redraw; where = { floor, tag }; };
const json = (k, d) => { try { return JSON.parse(api.store.get(k)) || d; } catch { return d; } }, put = (k, v) => api.store.set(k, JSON.stringify(v));
const DAY = 864e5, today = (t = new Date()) => `${t.getFullYear()}-${t.getMonth() + 1}-${t.getDate()}`, num = (t = new Date()) => Math.floor((t - t.getTimezoneOffset() * 6e4) / DAY);
const add = (k, n) => api.store.set(k, String(Math.max(0, api.store.get(k) | 0) + n)), draft = () => api.store.get('vse') === '1';
const prize = ({ gold, gem }) => api.el('span', { className: gold ? 'coins' : 'gems' }, String(gold || gem)), pay = p => { add(p.gold ? 'gold' : 'gem', p.gold || p.gem); api.play('win', .7); };
// ---------- награды: семь подарков по кругу, пропущенный день ничего не сбрасывает ----------
const GIFTS = [{ gold: 20 }, { gold: 30 }, { gold: 40 }, { gold: 50 }, { gold: 60 }, { gold: 80 }, { gem: 3 }];
const gift = () => { const g = json('gift', {}); return { n: g.n | 0, ready: g.d !== today() }; };
export function gifts() { const { el, tr, btn, row } = api, g = gift(), now = g.ready ? g.n % 7 : (g.n + 6) % 7;
  api.sheet(el('h2', { textContent: 'Награды' }), el('p', { textContent: 'Каждый день один подарок. Пропустили день, ничего не сгорит.' }), el('div', { className: 'days' }, ...GIFTS.map((p, i) => { const got = i < now || i === now && !g.ready, e = el('div', { className: 'day' + (got ? ' got' : '') + (i === now && g.ready ? ' now' : '') }, el('b', {}, api.trf('День {0}', i + 1)), prize(p)); return e; })),
    el('div', { className: 'row stick' }, btn(g.ready ? 'Забрать' : 'Приходите завтра', () => { put('gift', { n: g.n + 1, d: today() }); pay(GIFTS[now]); gifts(); }, 'main', { disabled: !g.ready }), btn('Назад', go))); }
// ---------- задания дня ----------
const DAILY = [{ k: 'win', n: 1, t: 'Пройдите этаж', gold: 30 }, { k: 'xp', n: 150, t: 'Наберите {0} опыта', gold: 30 }, { k: 'win', n: 3, t: 'Пройдите этажей: {0}', gold: 60 }];
const daily = () => { const d = json('daily', {}); return d.d === today() ? { win: 0, xp: 0, got: [], ...d } : { d: today(), win: 0, xp: 0, got: [] }; };
const ready = () => { const d = daily(); return DAILY.some((q, i) => d[q.k] >= q.n && !d.got.includes(i)); };
const line = (name, sub, have, need, p, state, fn) => { const { el } = api, e = el('div', { className: 'goal' + (state === 'got' ? ' got' : '') }, el('div', {}, el('b', {}, name), sub ? el('small', {}, sub) : '', el('i', {}, el('u', { style: `width:${Math.min(100, have / need * 100)}%` })), el('small', {}, state === 'got' ? api.tr('Получено') : `${Math.min(have, need)} / ${need}`)), state === 'ready' ? el('button', { type: 'button', className: 'btn main', onclick: fn }, prize(p)) : prize(p)); return e; };
export function tasks() { const { el, btn, row, trf } = api, d = daily(), kids = [el('h2', { textContent: 'Задания' }), el('p', { textContent: 'Новые появляются каждый день.' }), ...DAILY.map((q, i) => line(trf(q.t, q.n), '', d[q.k], q.n, q, d.got.includes(i) ? 'got' : d[q.k] >= q.n ? 'ready' : '', () => { put('daily', { ...d, got: [...d.got, i] }); pay(q); tasks(); }))];
  if (draft()) kids.push(el('h3', { className: 'who', textContent: 'Доска гильдии' }), el('p', { textContent: 'Эти сдают в зале новичков, в доме гильдии.' }), ...board(where.floor()).list.map(q => line(api.tr(q.name), api.tr(q.say), q.have, q.n, q, '')));
  api.sheet(...kids, el('div', { className: 'row stick' }, btn('Назад', go))); }
// ---------- сезон: 28 дней, считаются пройденные этажи ----------
const START = 20818, LONG = 28, STEPS = [{ n: 3, gold: 100 }, { n: 10, gold: 250 }, { n: 20, gem: 5 }, { n: 35, gem: 10 }];
const term = () => Math.floor((num() - START) / LONG), left = () => LONG - ((num() - START) % LONG + LONG) % LONG, weekend = () => [0, 6].includes(new Date().getDay());
const season = () => { const s = json('season', {}); return s.s === term() ? { n: 0, got: [], ...s } : { s: term(), n: 0, got: [] }; };
export const days = () => api.trf('Осталось: {0} д.', left());
export function seasons() { const { el, btn, trf } = api, s = season();
  api.sheet(el('h2', { textContent: 'Сезон Башни' }), el('p', {}, days() + ' ' + api.tr('Проходите этажи, любые и сколько угодно раз. В новом сезоне счёт начнётся заново.')), ...STEPS.map((q, i) => line(trf('Этажей пройдено: {0}', q.n), '', s.n, q.n, q, s.got.includes(i) ? 'got' : s.n >= q.n ? 'ready' : '', () => { put('season', { ...s, got: [...s.got, i] }); pay(q); seasons(); })), el('div', { className: 'row stick' }, btn('Назад', go))); }
// ---------- события ----------
export function events() { const { el, btn, tr, trf } = api, d = new Date().getDay(); put('seen', today());
  const kids = [el('h2', { textContent: 'События' }), el('div', { className: 'goal' + (weekend() ? ' on' : '') }, el('div', {}, el('b', { textContent: 'Выходные у башни' }), el('small', { textContent: 'В субботу и воскресенье каждый пройденный этаж идёт в сезон за два.' }), el('small', { className: 'when' }, weekend() ? tr('Идёт сейчас') : trf('Дней до начала: {0}', 6 - d))))];
  if (draft()) { const own = side(where.tag()); kids.push(el('h3', { className: 'who', textContent: 'Гильдии на этой неделе' }), ...table().map((t, i) => { const e = el('div', { className: 'goal' + (own?.g === t.k ? ' on' : ''), style: `--g:${t.col}` }, el('div', {}, el('b', {}, `${i + 1}. ${tr(t.name)}`), el('small', {}, tr(t.perk))), el('strong', {}, String(t.pts))); return e; })); }
  api.sheet(...kids, el('div', { className: 'row stick' }, btn('Назад', go))); }
/** Где сейчас правда есть что забрать или посмотреть. */
export const calls = () => { const s = season(); return { gift: gift().ready, task: ready(), event: weekend() && api.store.get('seen') !== JSON.stringify(today()), season: STEPS.some((q, i) => s.n >= q.n && !s.got.includes(i)) }; };
/** Башня сообщила об этаже или опыте. */
export function passed({ win, xp }) { const d = daily(); if (xp > 0) d.xp += Math.round(xp); if (win >= 1) { d.win++; const s = season(); s.n += weekend() ? 2 : 1; put('season', s); } put('daily', d); }
