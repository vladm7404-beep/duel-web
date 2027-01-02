// Язык тот же, что выбран в игре; надписи берутся из общего словаря.
import { tr, trf, setLang, guess } from '../lang.js?7cc6ffff';
let k = null; try { k = localStorage.getItem('duel.lang'); } catch { /* приватный режим */ }
document.documentElement.lang = setLang(k || guess());
for (const e of document.querySelectorAll('[aria-label]')) e.setAttribute('aria-label', tr(e.getAttribute('aria-label')));
for (const e of document.querySelectorAll('button,h1,p,span')) if (!e.children.length && e.textContent.trim()) e.textContent = tr(e.textContent.trim());
let m = false; try { m = localStorage.getItem('duel.mute') === '1'; } catch { /* приватный режим */ }
export const muted = m; // звук выключен в настройках игры
export { tr, trf };
