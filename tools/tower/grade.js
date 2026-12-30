// Выбранное качество графики. null значит «авто»: тогда помним, до чего телефон сам его опустил.
export const get = (s, k) => { try { return window[s].getItem(k); } catch { return null; } }, put = (s, k, v) => { try { v === null ? window[s].removeItem(k) : window[s].setItem(k, v); } catch { /* приватный режим */ } };
export const choice = () => { const v = get('localStorage', 'duel.gfx'); return /^[0-2]$/.test(v) ? +v : null; };
export const level = () => { const c = choice(), a = get('localStorage', 'duel.gfxauto'); return c ?? (/^[01]$/.test(a) ? +a : 2); };
