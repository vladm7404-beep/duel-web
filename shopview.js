// Магазин в меню башни: разделы раскрываются галочкой, по нажатию на вещь опускается шторка с живой моделью. Что вещи дают, написано в tower/wares.js.
import { WARES, SLOTS, BAG, ware } from './tower/wares.js';
import { readBook } from './growview.js';
import { trf, tr } from './lang.js';
export { ware };
let api; const gold = () => Math.max(0, +api.store.get('gold') | 0), rich = w => Math.max(0, +api.store.get(w.gem ? 'gem' : 'gold') | 0), load = k => { try { const g = JSON.parse(api.store.get(k) || '{}'); return g && typeof g === 'object' ? g : {}; } catch { return {}; } }, save = (k, g) => api.store.set(k, JSON.stringify(g)), read = () => { const g = load('gear'); return { ...g, own: Array.isArray(g.own) ? g.own.filter(ware) : [] }; };
/** Надетое уходит на этаж вместе с уровнем героя. */
export const gear = a => { api = a; const g = read(); return Object.fromEntries(SLOTS.map(s => [s, g.own.includes(g[s]) && ware(g[s]).s === s ? g[s] : null])); };
/** Всё купленное: это видно в рюкзаке на этаже. */
export const owned = a => { api = a; return read().own; };
/** На этаже переоделись: запоминаем, что надето. */
export function worn(a, w) { api = a; const g = read(); for (const s of SLOTS) g[s] = g.own.includes(w?.[s]) && ware(w[s]).s === s ? w[s] : null; save('gear', g); }
/** Кнопка в меню башни. */
export function shopButton(a, open) { api = a; const { el } = a, pic = Object.values(gear(a)).filter(Boolean).slice(0, 4); return el('button', { type: 'button', className: 'toshop', onclick: open }, el('strong', { textContent: 'Магазин ' }), el('span', { className: 'worn' }, ...pic.map(k => el('img', { src: `tower/art/x_${k}.webp`, alt: '' }))), el('b', { className: 'coins', textContent: gold() })); }
/** Разделы: какие места снаряжения в них лежат, цвет шторки. */
const RACKS = [['Оружие', ['hand'], '#4a1620'], ['Стволы', ['gun'], '#3a2a18'], ['Щиты', ['back'], '#2b2450'], ['Броня', ['body', 'arms'], '#4a2410'], ['Зелья', ['bag'], '#123f3a'], ['Артефакты', ['charm'], '#3a1650'], ['Книги навыков', ['book'], '#123052']];
/** Лист магазина. o.beat(n): пройден ли этаж n; o.id и o.name: герой, который выбран. */
export function shop(a, o, back) { api = a; const { el, btn } = a, purse = el('b', { className: 'coins' }), gems = el('b', { className: 'gems' });
  { const g = read(); let got = 0; for (const w of WARES) if (w.win && o.beat(w.win) && !g.own.includes(w.k)) { g.own.push(w.k); got = 1; } if (got) save('gear', g); }
  const mark = w => { const g = read(); return w.s === 'bag' ? (load('bag')[w.k] | 0) || '' : g.own.includes(w.k) ? g[w.s] === w.k ? '✓' : '•' : ''; };
  const racks = RACKS.map(([title, slots, bg]) => { const list = WARES.filter(w => slots.includes(w.gun ? 'gun' : w.s)), view = el('iframe', { className: 'pose', title: tr('Магазин '), tabIndex: -1 }), say = el('div', { className: 'about' }), inner = el('div', { className: 'duo' }, el('div', { className: 'stage3' }, view), say), curtain = el('div', { className: 'curtain' }, inner); inner.style.setProperty('--bg', bg); let shown = null, live = false;
    const tiles = list.map(w => { const b = el('button', { type: 'button', className: 'tile', onclick: () => open(w) }, el('img', { src: `tower/art/x_${w.k}.webp`, alt: '', loading: 'lazy' }), el('strong', { textContent: w.name }), el('b', { className: 'badge' })); b.w = w; return b; }), box = el('details', { className: 'zone soon rack' }, el('summary', {}, el('h3', { textContent: title })), el('div', { className: 'tiles' }, ...tiles), curtain);
    const paint = () => { purse.textContent = gold(); gems.textContent = rich({ gem: 1 }); for (const t of tiles) { const m = mark(t.w); t.lastChild.textContent = m; t.lastChild.hidden = !m; t.classList.toggle('worn', m === '✓'); t.setAttribute('aria-pressed', t.w === shown); } if (shown) tell(shown); };
    addEventListener('message', e => { if (live && shown && e.source === view.contentWindow && typeof e.data?.seen === 'string' && e.data.seen !== shown.k) view.contentWindow.postMessage({ ware: shown.k }, '*'); });
    const shut = () => { shown = null; curtain.classList.remove('open'); if (live) { live = false; view.src = 'about:blank'; } paint(); };
    const pay = w => { if (rich(w) < w.cost) return false; a.store.set(w.gem ? 'gem' : 'gold', String(rich(w) - w.cost)); a.play('win', .5); return true; };
    function act(w) { const g = read(); if (w.s === 'bag') { const b = load('bag'); if ((b[w.k] | 0) >= BAG || !pay(w)) return; b[w.k] = (b[w.k] | 0) + 1; save('bag', b); } else if (w.s === 'book') { if (!readBook.can(a, o.id, w.k) || !pay(w)) return; readBook.use(a, o.id, w.k, w.xp); } else if (g.own.includes(w.k)) { g[w.s] = g[w.s] === w.k ? null : w.k; save('gear', g); a.play('mag_in', .7); } else { if (w.win || !pay(w)) return; g.own.push(w.k); g[w.s] = w.k; save('gear', g); } paint(); }
    function tell(w) { const g = read(), own = g.own.includes(w.k), n = load('bag')[w.k] | 0, full = w.s === 'bag' && n >= BAG, done = w.s === 'book' && !readBook.can(a, o.id, w.k), sell = !own && !w.win && !full && !done;
      const b = own ? btn(g[w.s] === w.k ? 'Снять' : 'Надеть', () => act(w), g[w.s] === w.k ? '' : 'main') : btn(full ? 'Сумка полна' : done ? 'Прочитано' : w.win ? trf('Пройдите этаж {0}', w.win) : 'Купить', () => act(w), 'main'); if (sell) b.append(el('b', { className: w.gem ? 'gems' : 'coins', textContent: w.cost })); b.disabled = !own && (!sell || rich(w) < w.cost);
      say.replaceChildren(el('strong', { textContent: w.name }), el('em', { textContent: w.say }), el('p', { textContent: w.tale }), ...(w.s === 'bag' ? [el('small', { textContent: trf('В сумке: {0} из {1}', n, BAG) })] : w.s === 'book' ? [el('small', { textContent: trf('Читает: {0}', tr(o.name)) })] : []), b); }
    function open(w) { if (shown === w) { shut(); return; } shown = w; paint(); if (live) view.contentWindow.postMessage({ ware: w.k }, '*'); else { live = true; view.src = 'tower/ware.html#' + w.k; } a.play('mag_in', .5); curtain.classList.add('open'); setTimeout(() => curtain.isConnected && curtain.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 340); }
    box.addEventListener('toggle', () => { if (box.open) { for (const q of racks) if (q.box !== box) q.box.open = false; } else shut(); }); paint(); return { box }; });
  a.sheet(el('div', { className: 'shophead' }, el('h2', { textContent: 'Магазин ' }), el('span', { className: 'both' }, purse, gems)), ...racks.map(q => q.box), el('div', { className: 'row stick' }, btn('Назад', back))); }
