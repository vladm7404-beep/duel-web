// Трофеи: что остаётся от побеждённых. Копятся в сумке, в гильдии их меняют на монеты. Общие для всех героев, как и монеты.
const S = (d, c = '#e9dcc0', x = '') => `<svg viewBox="0 0 48 48" width="56" height="56"><path d="${d}" fill="${c}" stroke="#1a120c" stroke-width="2.4" stroke-linejoin="round"/>${x}</svg>`, L = (d, c = '#1a120c', w = 2) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
export const TROPHY = {
  bone: { name: 'Костяной палец', of: ['skel', 'bow', 'skelr', 'bowr', 'dskl'], cost: 1, pic: S('M10 31a5 5 0 1 0 6 7l17-17a5 5 0 1 0-1-9 5 5 0 0 0-5 5L13 31a5 5 0 0 0-3 0z') },
  ear: { name: 'Ухо гоблина', of: ['gob', 'gobthief', 'gobarch', 'gobsham', 'hob', 'hobchief'], cost: 2, pic: S('M8 26C8 15 18 10 42 6 38 24 30 40 18 41 11 41 8 34 8 26z', '#7fae4a', L('M14 28c2-7 10-11 20-15M17 34c3 0 5-3 5-7', '#3f5f22', 2.6)) },
  fang: { name: 'Паучий клык', of: ['spider'], cost: 2, pic: S('M14 8c10-3 20 2 21 12 1 9-5 16-15 21 5-8 6-14 2-18-3-4-9-5-8-15z', '#3b3347', L('M19 12c8 0 12 5 11 12', '#8d7fb0')) },
  petal: { name: 'Ядовитый лепесток', of: ['flower'], cost: 2, pic: S('M24 43C10 33 8 18 24 5c16 13 14 28 0 38z', '#a84f9a', L('M24 40V16M24 30l-7-7M24 24l7-6', '#5c1f55')) },
  ecto: { name: 'Сгусток призрака', of: ['ghost'], cost: 2, pic: S('M10 40V22C10 11 16 6 24 6s14 5 14 16v18l-5-4-5 5-4-5-4 5-5-5z', '#a9cdf5', '<circle cx="19" cy="21" r="3"/><circle cx="29" cy="21" r="3"/>') },
  page: { name: 'Обгоревшая страница', of: ['book', 'mage'], cost: 2, pic: S('M11 6h20l7 7v17l-4 3 1 4-6 1-2 4-6-3-5 3-5-4z', '#e2c48e', L('M17 15h12M17 21h15M17 27h11', '#6b4522')) },
  horn: { name: 'Рог беса', of: ['imp', 'spitfire'], cost: 3, pic: S('M9 33c11 2 22-6 25-27 9 16 2 34-16 37-6 0-9-5-9-10z', '#8a3a22', L('M17 34l5 6M25 29l7 6M30 21l8 3', '#3c130a')) },
  ice: { name: 'Ледяное сердце', of: ['frost', 'frostbow'], cost: 3, pic: S('M24 42L8 24l5-13 11 4 11-4 5 13z', '#a5e2ff', L('M24 15v27M13 11l11 16 11-16', '#4b8fb8')) },
  jaw: { name: 'Челюсть червя', of: ['leech', 'spitter'], cost: 3, pic: S('M6 14c4 16 32 16 36 0l-2 19c-6 9-26 9-32 0z', '#c0605c', '<path d="M11 21l3 8 4-5 3 8 3-7 4 7 3-8 4 5 2-8" fill="#f2e6cc" stroke="#1a120c" stroke-width="1.6"/>') },
  ring: { name: 'Перстень мертвеца', of: ['zomb'], cost: 3, pic: S('M24 18a13 13 0 1 0 .1 0zm0 6a7 7 0 1 1-.1 0z', '#c9a040', '<path d="M17 12l7-7 7 7-7 8z" fill="#7a1f26" stroke="#1a120c" stroke-width="2.2"/>') },
  cog: { name: 'Шестерня стража', of: ['clock', 'turret'], cost: 3, pic: S('M21 5h6l1 6 5 2 5-4 4 5-4 5 2 5 6 1v6l-6 1-2 5 3 4-5 5-4-4-4 2-1 5h-6l-1-5-5-2-5 4-4-5 4-5-2-4-5-1v-6l5-1 2-5-3-5 4-4 5 3 5-2z', '#b98a45', '<circle cx="24" cy="26" r="6.5" fill="#1a120c"/>') },
  plume: { name: 'Перо серафима', of: ['seraph', 'herald'], cost: 4, pic: S('M9 42C8 22 20 8 41 5c0 18-10 31-27 33z', '#cbb4ff', L('M9 42C16 28 24 19 36 10M19 30l-6-6M26 23l-4-8', '#5e47a0')) },
  scale: { name: 'Чешуя утопленника', of: ['drown'], cost: 4, pic: S('M8 12c10-7 22-7 32 0 1 15-5 25-16 31C13 37 7 27 8 12z', '#4fb0b8', L('M14 18c6 5 14 5 20 0M16 26c5 4 11 4 16 0M19 33c3 2 7 2 10 0', '#1f5c66')) },
  hook: { name: 'Мясницкий крюк', of: ['brute'], cost: 6, pic: S('M21 4h7v17c9 2 13 8 12 14-2 8-13 12-21 7-5-3-7-8-6-13l6-1c0 6 3 9 7 9 5 0 8-3 8-7 0-5-5-8-13-8z', '#9aa0a8') },
  orb: { name: 'Глаз жреца', of: ['necro'], cost: 6, pic: S('M4 24C12 12 36 12 44 24 36 36 12 36 4 24z', '#e9f3e0', '<circle cx="24" cy="24" r="8" fill="#3fae6a" stroke="#1a120c" stroke-width="2"/><circle cx="24" cy="24" r="3.4"/>') },
  shard: { name: 'Осколок силы', of: [], cost: 4, pic: S('M26 4l9 15-8 25L13 27z', '#8a6cff', L('M26 4l-2 21 3 19M24 25l11-6', '#3b2a80')) },
  rag: { name: 'Красный платок', of: ['bandit', 'bandbow'], cost: 4, pic: S('M6 12c12 5 24 5 36 0-2 14-9 24-18 31C15 36 8 26 6 12z', '#a32626', L('M12 19c8 4 16 4 24 0M17 27c5 3 9 3 14 0', '#4d0d0d')) },
  seal: { name: 'Перстень атамана', of: [], cost: 45, pic: S('M24 17a14 14 0 1 0 .1 0zm0 7a7 7 0 1 1-.1 0z', '#a9adb5', '<path d="M13 4h22l3 9-14 9-14-9z" fill="#a32626" stroke="#1a120c" stroke-width="2.4" stroke-linejoin="round"/><path d="M18 9l12 7M30 9l-12 7" stroke="#f0dcae" stroke-width="2.6" stroke-linecap="round"/>') },
  mark: { name: 'Знак стража этажа', of: [], cost: 25, pic: S('M24 4l17 6v14c0 10-7 16-17 20C14 40 7 34 7 24V10z', '#d6a33a', '<path d="M24 12l3.6 7.4 8 1.1-5.8 5.6 1.4 8L24 30.3l-7.2 3.8 1.4-8-5.8-5.6 8-1.1z" fill="#5a1a1c" stroke="#1a120c" stroke-width="1.5"/>') } };
const BY = Object.fromEntries(Object.entries(TROPHY).flatMap(([k, t]) => t.of.map(o => [o, k])));
const read = () => { try { const b = JSON.parse(localStorage.getItem('duel.loot')) || {}; return b && typeof b === 'object' ? b : {}; } catch { return {}; } }, keep = b => { try { localStorage.setItem('duel.loot', JSON.stringify(b)); } catch { /* приватный режим */ } };
export const loot = { all: () => Object.entries(read()).filter(([k, n]) => TROPHY[k] && n > 0).map(([k, n]) => ({ k, n: n | 0, ...TROPHY[k] })), put(k, d = 1) { const b = read(); b[k] = Math.max(0, (b[k] | 0) + d); keep(b); }, /** Отдаёт все трофеи этого вида и говорит, сколько за них заплатят. */ sell(k) { const b = read(), n = Math.max(0, b[k] | 0); b[k] = 0; keep(b); return n * (TROPHY[k]?.cost || 0); } };
/** Гильдия пока живёт в черновике зала, поэтому и трофеи падают только там, где он открыт. */
const OPEN = (() => { try { return localStorage.getItem('duel.vse') === '1'; } catch { return false; } })();
/** Упало ли что-нибудь с врага: со стража этажа всегда, с остальных изредка. */
export function drop(type, elite, champ) { if (!OPEN) return null; const k = elite ? 'mark' : type === 'bandlord' ? 'seal' : Math.random() < (champ ? .6 : .2) ? BY[type] || 'shard' : null; if (k) loot.put(k); return k && TROPHY[k]; }
