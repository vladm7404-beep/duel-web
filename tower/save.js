// Чекпоинт: последний зал, до которого дошли. Хранится на телефоне, переживает выход из игры; у каждого героя, этажа и сложности свой.
const K = 'duel.cp', all = () => { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch { return {}; } }, put = o => { try { localStorage.setItem(K, JSON.stringify(o)); } catch { /* приватный режим */ } };
/** who: герой, этаж и сложность. Помним последние двенадцать подъёмов. */
export function makeSave(who) { return {
  get() { const q = all()[who]; return q && Date.now() - q.t < 14 * 864e5 ? q : null; },
  set(ci, len, next = 0) { const o = all(); delete o[who]; const l = Object.entries(o).slice(-11); put({ ...Object.fromEntries(l), [who]: { ci, len, next, t: Date.now() } }); },
  clear() { const o = all(); delete o[who]; put(o); } }; }
