// Монеты и купленное на этаже. Монеты общие для всех героев и хранятся между этажами.
let n = 0; try { n = Math.max(0, +localStorage.getItem('duel.gold') | 0); } catch { /* приватный режим */ }
const keep = () => { try { localStorage.setItem('duel.gold', String(n)); } catch { /* приватный режим */ } };
export const gold = { get n() { return n; }, add(k) { n += k; keep(); }, pay(k) { if (n < k) return false; n -= k; keep(); return true; } };
/** Сколько монет в сундуке: чем выше этаж, тем больше. */
export const chestGold = fl => 5 + Math.floor(Math.random() * 5) + Math.floor(fl * .3);
