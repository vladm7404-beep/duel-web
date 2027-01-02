// Уровни и древо навыков. Здесь только правила: их читают и меню, и сам этаж.
export const TOP = 10, need = lv => 200 + 120 * (lv - 1); // опыт до следующего уровня
/** Опыт: за врага, вожака, стража этажа, босса и за пройденный этаж. */
export const XP = { foe: 2, champ: 12, elite: 40, boss: 90, win: n => 60 + 15 * n };
export const levelOf = xp => { let lv = 1; while (lv < TOP && xp >= need(lv)) xp -= need(lv++); return { lv, xp: lv < TOP ? xp : 0, need: lv < TOP ? need(lv) : 0 }; };
/** Виды узлов: имя, что даёт, и поправки, которые понимает skills.js. */
export const NODE = {
  d: ['Сильнее', 'Урон способности больше на 25%', { d: 1.25 }],
  r: ['Шире', 'Радиус больше на 30%', { r: 1.3 }],
  t: ['Дольше', 'Действует на 40% дольше', { t: 1.4 }],
  h: ['Тяжелее', 'Оглушает и замораживает в полтора раза дольше', { h: 1.5 }],
  cd: ['Чаще', 'Перезарядка быстрее на 25%', { cd: .75 }],
  cost: ['Легче', 'Маны нужно меньше на 40%', { cost: .6 }],
  far: ['Дальше', 'Молния прыгает на врагов издалека', { far: 1.7 }],
  n: ['Больше целей', 'Молния бьёт ещё четырёх врагов', { n: 4 }],
  heal: ['Жажда', 'Каждое попадание лечит', { heal: 2 }],
  twice: ['Эхо', 'Срабатывает второй раз вполсилы', { twice: 1 }],
  charge: ['Ярость', 'Ульта копится быстрее на 30%', { charge: 1.3 }],
  keep: ['Отголосок', 'После ульты остаётся треть заряда', { keep: .33 }] };
/** Ветка на каждую способность: начало, развилка из двух, вершина. Из развилки берут только одно. */
export const TREE = {
  torg: [['d', 'far', 'n', 'twice'], ['d', 'r', 'h', 'twice'], ['charge', 't', 'd', 'keep']],
  kon: [['d', 'h', 'cd', 'twice'], ['t', 'cd', 'heal', 'd'], ['charge', 'r', 'h', 'keep']],
  lulu: [['d', 'r', 'cd', 'twice'], ['t', 'r', 'd', 'heal'], ['charge', 't', 'd', 'keep']],
  zuza: [['d', 'r', 'cd', 'twice'], ['t', 'r', 'd', 'cost'], ['charge', 'r', 'd', 'keep']],
  ella: [['d', 'heal', 'cd', 'cost'], ['d', 'r', 'heal', 'twice'], ['charge', 'd', 'heal', 'keep']],
  vados: [['d', 'h', 'cd', 'twice'], ['t', 'h', 'cd', 'd'], ['cd', 't', 'd', 'cost'], ['charge', 'r', 't', 'keep']] };
/** Изученное: строки вида "0a": номер ветки и узел (1 начало, a и b развилка, 2 вершина). */
export const SLOT = ['1', 'a', 'b', '2'], canTake = (got, i, s, both) => !got.includes(i + s) && (s === '1' || (s === '2' ? got.includes(i + 'a') || got.includes(i + 'b') : got.includes(i + '1') && (both || !got.includes(i + (s === 'a' ? 'b' : 'a')))));
export const mods = (who, got) => TREE[who].map((row, i) => { const m = { d: 1, r: 1, t: 1, h: 1, cd: 1, cost: 1, far: 1, n: 0, heal: 0, twice: 0, charge: 1, keep: 0 }; row.forEach((k, j) => { if (got.includes(i + SLOT[j])) for (const [q, v] of Object.entries(NODE[k][2])) m[q] = q === 'n' || q === 'heal' || q === 'twice' || q === 'keep' ? m[q] + v : m[q] * v; }); return m; });
/** Сам уровень тоже делает крепче: урон +2% и защита +1% за каждый. */
export const might = lv => 1 + .02 * (lv - 1), guard = lv => 1 - .01 * (lv - 1);
/** Что пришло из меню вместе с этажом. */
export const mine = () => { try { const g = JSON.parse(window.name).grow; return { lv: Math.max(1, Math.min(TOP, g.lv | 0)), got: Array.isArray(g.got) ? g.got : [] }; } catch { return { lv: 1, got: [] }; } };
