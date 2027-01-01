// Монеты и купленное на этаже. Монеты общие для всех героев и хранятся между этажами.
let n = 0; try { n = Math.max(0, +localStorage.getItem('duel.gold') | 0); } catch { /* приватный режим */ }
const keep = () => { try { localStorage.setItem('duel.gold', String(n)); } catch { /* приватный режим */ } };
export const gold = { get n() { return n; }, add(k) { n += k; keep(); }, pay(k) { if (n < k) return false; n -= k; keep(); return true; } };
/** Сумка: склянки, купленные в магазине. Одна на всех героев, лежит рядом с монетами. */
export const bag = { all() { try { const b = JSON.parse(localStorage.getItem('duel.bag')) || {}; return b && typeof b === 'object' ? b : {}; } catch { return {}; } }, n: k => Math.max(0, bag.all()[k] | 0), put(k, d) { const b = bag.all(); b[k] = Math.max(0, (b[k] | 0) + d); try { localStorage.setItem('duel.bag', JSON.stringify(b)); } catch { /* приватный режим */ } } };
/** Сколько монет в сундуке: чем выше этаж, тем больше. */
export const chestGold = fl => 5 + Math.floor(Math.random() * 5) + Math.floor(fl * .3);
