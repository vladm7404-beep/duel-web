// Ранг героя: алтарь назначает его один раз и навсегда запоминает. Выше поднимает уровень (позже: испытания в скрытых подземельях). Гильдии: кто в какой, сколько очков принёс.
export const RANKS = ['F', 'E', 'D', 'C', 'B', 'A', 'S'];
const load = k => { try { const g = JSON.parse(localStorage.getItem('duel.' + k)); return g && typeof g === 'object' ? g : {}; } catch { return {}; } }, save = (k, v) => { try { localStorage.setItem('duel.' + k, JSON.stringify(v)); } catch { /* приватный режим */ } };
/** Сюжетным героям ранг назначен, остальным выпадает: F и E часто, A и S почти никогда. */
const STORY = { ella: 5, torg: 4, kon: 4, vados: 3, zuza: 3, lulu: 2 }, ODDS = [45, 28, 15, 8, 3, .9, .1];
/** tag: герой, как в адресе этажа (стихия, оружие, тело). Тот же набор даёт тот же ранг, пересоздавать героя ради S бесполезно. */
export function altarRank(tag) { const g = load('rank'); if (!(g[tag] >= 0 && g[tag] < 7)) { let r = STORY[tag]; if (r === undefined) { let q = Math.random() * 100; r = ODDS.findIndex(o => (q -= o) < 0); if (r < 0) r = 0; } g[tag] = r; save('rank', g); } return g[tag]; }
export const byLevel = lv => lv >= 10 ? 6 : lv >= 9 ? 5 : lv >= 8 ? 4 : lv >= 6 ? 3 : lv >= 4 ? 2 : lv >= 2 ? 1 : 0;
/** Ранг сейчас. До алтаря (chosen = false) только по уровню. */
export const rankNow = (tag, lv, chosen = true) => Math.max(byLevel(lv), chosen ? altarRank(tag) : 0);
// ---------- гильдии Окаёма ----------
/** need: с какого ранга зовут; m: чем помогают в башне; gift: во сколько раз щедрее подарок за вступление. */
export const SIDES = {
  steel: { name: 'Рдяная Сталь', col: '#b3202a', need: 2, gift: 1, m: { dmg: 1.08 }, perk: 'Урон на 8% выше', say: 'Бойцы. Бьём первыми, считаем потом.' },
  gate: { name: 'Белый Порог', col: '#d8d6cc', need: 0, gift: .8, m: { armor: .08 }, perk: 'Раны на 8% слабее', say: 'Защитники и целители. Стоим между живыми и стеной.' },
  star: { name: 'Чернильная Звезда', col: '#5a3aa8', need: 3, gift: 1.1, m: { flow: 1.2 }, perk: 'Мана возвращается на 20% быстрее', say: 'Маги и книжники. Всё, что горит, сначала было записано.' },
  moss: { name: 'Мшистая Тропа', col: '#3f7a3a', need: 0, gift: .7, m: { hush: 1.5 }, perk: 'Удар исподтишка в полтора раза сильнее', say: 'Следопыты. Ходим там, где для других стена.' },
  amber: { name: 'Янтарный Молот', col: '#d08a1e', need: 1, gift: 1.6, m: { gold: 1.25 }, perk: 'Монет на 25% больше, в лавках скидка 10%', say: 'Торговцы и кузнецы. Всё имеет цену, даже вы.' } };
const GIFT = [20, 40, 80, 150, 250, 400, 700];
export const gift = (k, r) => Math.round(GIFT[r] * SIDES[k].gift / 5) * 5, calls = r => Object.keys(SIDES).filter(k => SIDES[k].need <= r);
export const side = tag => { const s = load('side')[tag]; return s && SIDES[s.g] ? s : null; };
/** Вступить. Подарок дают только один раз; сменил гильдию, очки сгорают. Возвращает, сколько монет подарили. */
export function join(tag, k, r) { const g = load('side'), was = g[tag], n = was?.paid ? 0 : gift(k, r); g[tag] = { g: k, pts: 0, paid: 1 }; save('side', g); return n; }
const week = () => Math.floor((Date.now() / 864e5 + 3) / 7), part = () => (Date.now() / 864e5 + 3) / 7 % 1;
/** Очки за задание: идут и герою, и гильдии этой недели. */
export function score(tag, n) { const g = load('side'), s = g[tag]; if (!s) return; s.pts = (s.pts | 0) + n; save('side', g); const w = load('sweek'), q = w.w === week() ? w : { w: week() }; q[s.g] = (q[s.g] | 0) + n; save('sweek', q); }
/** Таблица недели. Остальных членов гильдий пока изображает счёт: он свой у каждой недели и растёт день за днём. */
export function table() { const w = week(), mine = load('sweek'), rnd = i => { const x = Math.sin(w * 91.7 + i * 37.3) * 43758.5453; return x - Math.floor(x); }; return Object.keys(SIDES).map((k, i) => ({ k, ...SIDES[k], pts: Math.round((420 + rnd(i) * 480) * part() ** (.8 + rnd(i + 9) * .5)) + (mine.w === w ? mine[k] | 0 : 0) })).sort((a, b) => b.pts - a.pts); }
