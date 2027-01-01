// Отряды: враги стоят и ходят не по одному, а вместе, как охрана замка. Впереди бойцы, за ними стрелок, позади шаман или маг.
const R = n => Math.random() * n, any = l => l[R(l.length) | 0];
/** Кто с кем ходит. Чужие в один отряд не попадают. */
const KIN = { goblin: ['gob', 'gobthief', 'gobarch', 'gobsham', 'gobeld', 'hob', 'hobchief'], beast: ['spider', 'leech', 'flower', 'spitter'], ghost: ['ghost'], ash: ['book', 'mage'], fire: ['imp', 'spitfire'], ice: ['frost', 'frostbow'], clock: ['clock', 'turret'], throne: ['seraph', 'herald'], sea: ['drown'], curse: ['hollow', 'eye'], night: ['reaper', 'scrp', 'shrp'], dead: ['skel', 'bow', 'skelr', 'bowr', 'zomb', 'necro', 'dskl', 'brute', 'rev', 'flay', 'hagg', 'archd', 'archb', 'blig', 'axem', 'brev', 'ironb', 'shbow', 'lich'], rats: ['ratt', 'rat2'], shard: ['shrd'], rock: ['crago'] };
export const kin = t => Object.keys(KIN).find(k => KIN[k].includes(t)) || 'dead';
/** Кого можно взять в помощь, если своих стрелков или вожаков нет. */
const LEND = { night: ['bowr', 'shbow', 'lich', 'archb', 'eye', 'necro', 'herald', 'axem'], ghost: ['bowr', 'archd', 'eye', 'herald', 'shrd'], curse: ['crago', 'bowr', 'archb', 'axem', 'blig', 'shrd', 'brev', 'shbow', 'lich', 'necro', 'brute', 'herald', 'mage'], sea: ['bow', 'frostbow', 'brute'], fire: ['brute'], ice: ['brute', 'crago'], clock: ['crago'], throne: ['crago'] };
/** Кому хватит одного на отряд. */
const ONCE = new Set(['gobthief', 'gobsham', 'gobeld', 'crago', 'hobchief', 'brute', 'necro', 'lich', 'mage', 'blig', 'axem', 'hagg', 'shrd', 'brev', 'rat2']);
/** Состав отряда из n: первым идёт старший. set: кто живёт на этаже, TY описания врагов. */
export function compose(set, TY, n, name) { const all = [...new Set([...set.m, ...set.a, set.h].filter(t => TY[t] && !TY[t].still))], homes = [...new Set(set.m.map(kin))], k = name && homes.includes(name) ? name : any(homes), mine = all.filter(t => kin(t) === k || LEND[k]?.includes(t));
  const is = (...a) => t => a.includes(TY[t].ai), M = mine.filter(is('melee')), A = mine.filter(is('shoot')), H = mine.filter(is('mage', 'smash')), out = [], take = l => { const ok = l.filter(t => !(ONCE.has(t) && out.includes(t))); if (!ok.length) return false; const few = Math.min(...ok.map(t => out.filter(q => q === t).length)); out.push(any(ok.filter(t => out.filter(q => q === t).length === few))); return true; };
  const plan = [M, A, H, M, M, A, M, M]; for (const l of plan) { if (out.length >= n) break; if (l === H && H.every(t => TY[t].ai === 'smash') && R(1) < .5) continue; take(l) || take(M) || take(A) || take(H) || (mine.length && out.push(any(mine))); }
  // старший впереди: крепкий боец, а не вор и не лучник
  const rank = t => TY[t].ai === 'smash' ? 0 : TY[t].ai === 'melee' && t !== 'gobthief' ? 1 : t === 'gobthief' ? 2 : TY[t].ai === 'mage' ? 4 : 3; return out.slice(0, n).sort((a, b) => rank(a) - rank(b)); }
/** Места в строю: вбок и назад от старшего. Стрелки и маги сзади. */
export function rows(men, TY) { let f = 0, b = 0; const side = i => (i % 2 ? 1 : -1) * (1 + (i >> 1) * .7); return men.map((t, i) => { if (!i) return [0, 0]; const far = TY[t].ai === 'shoot' || TY[t].ai === 'mage'; if (far) { const s = side(b++); return [s * .95, -3 - (b > 2 ? .8 : 0)]; } const s = side(f++); return [s * 1.25, -1.35 - (f > 2 ? .6 : 0)]; }); }
