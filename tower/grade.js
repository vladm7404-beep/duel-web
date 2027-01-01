// Выбранное качество графики. null значит «авто»: тогда помним, до чего телефон сам его опустил.
export const get = (s, k) => { try { return window[s].getItem(k); } catch { return null; } }, put = (s, k, v) => { try { v === null ? window[s].removeItem(k) : window[s].setItem(k, v); } catch { /* приватный режим */ } };
// Игра стала легче: прежнее автоматическое понижение забываем один раз, выбор самого игрока не трогаем
if (get('localStorage', 'duel.gfxv') !== '2') { put('localStorage', 'duel.gfxv', '2'); put('localStorage', 'duel.gfxauto', null); put('sessionStorage', 'duel.pr', null); }
export const choice = () => { const v = get('localStorage', 'duel.gfx'); return /^[0-2]$/.test(v) ? +v : null; };
export const level = () => { const c = choice(), a = get('localStorage', 'duel.gfxauto'); return c ?? (/^[01]$/.test(a) ? +a : 2); };
