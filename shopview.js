// Магазин снаряжения в меню башни: мечи, топоры и щиты за монеты с этажей. Что они дают, написано в tower/wares.js.
import { WARES, ware } from './tower/wares.js';
import { trf } from './lang.js';
let api; const gold = () => Math.max(0, +api.store.get('gold') | 0), read = () => { try { const g = JSON.parse(api.store.get('gear') || '{}'); return { own: Array.isArray(g.own) ? g.own.filter(ware) : [], hand: g.hand || null, back: g.back || null }; } catch { return { own: [], hand: null, back: null }; } }, write = g => api.store.set('gear', JSON.stringify(g));
/** Надетое уходит на этаж вместе с уровнем героя. */
export const gear = a => { api = a; const g = read(); return { hand: g.own.includes(g.hand) ? g.hand : null, back: g.own.includes(g.back) ? g.back : null }; };
/** Кнопка в меню башни. */
export function shopButton(a, open) { api = a; const g = gear(a), { el } = a, pic = [g.hand, g.back].filter(Boolean); return el('button', { type: 'button', className: 'toshop', onclick: open }, el('strong', { textContent: 'Магазин ' }), ...pic.map(k => el('img', { src: `tower/art/x_${k}.webp`, alt: '' })), el('b', { className: 'coins', textContent: gold() })); }
/** Лист магазина. beat(n): пройден ли этаж n. */
export function shop(a, beat, back) { api = a; const { el, btn } = a, purse = el('b', { className: 'coins' }), list = el('div', { className: 'wares' });
  function draw() { const g = read(), n = gold(); for (const w of WARES) if (w.win && beat(w.win) && !g.own.includes(w.k)) { g.own.push(w.k); write(g); } purse.textContent = n;
    list.replaceChildren(...[['hand', 'Оружие'], ['back', 'Щиты']].flatMap(([s, title]) => [el('h3', { textContent: title }), el('div', { className: 'shelf' }, ...WARES.filter(w => w.s === s).map(w => { const own = g.own.includes(w.k), on = own && g[s] === w.k, poor = !own && (w.win || n < w.cost);
      const act = () => { if (!own) { if (poor || gold() < w.cost) return; a.store.set('gold', String(gold() - w.cost)); g.own.push(w.k); g[s] = w.k; a.play('win', .5); } else { g[s] = on ? null : w.k; a.play('mag_in', .7); } write(g); draw(); };
      const b = btn(own ? on ? 'Снять' : 'Надеть' : w.win ? trf('Пройдите этаж {0}', w.win) : String(w.cost), act, own || !w.cost ? '' : 'cost'); b.disabled = !!poor;
      return el('div', { className: 'ware' + (on ? ' on' : own ? ' own' : '') }, el('img', { src: `tower/art/x_${w.k}.webp`, alt: '', loading: 'lazy' }), el('strong', { textContent: w.name }), el('span', { textContent: w.say }), b); }))])); }
  draw(); a.sheet(el('div', { className: 'shophead' }, el('h2', { textContent: 'Магазин ' }), purse), list, el('div', { className: 'row stick' }, btn('Назад', back))); }
