// Экран режима «Лабиринт»: вид сверху, свет фонаря, два джойстика.
import { strip, tree, earn, pass } from './growview.js';
import { shop, shopButton, gear, owned, worn } from './shopview.js';
import { Run, LEVELS, BOSSES, REELS, WALL, PROP, DOOR, FLOOR, PITCH, FULL, POWER_MS, GIFT, LOADOUT, BUFFS, GUARD, onBoss, mineOf, wrap } from './maze.js';
import { castle, CASTLE_ART, inCastle } from './castleview.js';
import { limb, loadSuit, drawFighter } from './suits.js';
import { Gun, WEAPONS, weaponById } from './core.js';
import { tr, trf } from './lang.js';

const RED = '#e0301e', WHITE = '#f6f4ee', DIM = '#b1ada5', ACID = '#d6ff2e', HEAD = 'Head,"Avenir Next",Roboto,sans-serif', SANS = '-apple-system,system-ui,Roboto,sans-serif', TAU = Math.PI * 2;
const LOOK = [
  { top: '#1d1916', edge: '#4a3d30', lit: [150, 104, 70], lamp: '255,178,84', dark: '10,7,5' },
  { top: '#101918', edge: '#3d5a56', lit: [124, 158, 150], lamp: '120,255,205', dark: '3,9,9' },
  { top: '#10131a', edge: '#33506b', lit: [84, 106, 138], lamp: '80,190,255', dark: '3,5,11' },
  { top: '#17110c', edge: '#5a4022', lit: [142, 96, 56], lamp: '255,160,70', dark: '6,7,12' },
  { top: '#1c0d10', edge: '#6b2a2a', lit: [172, 60, 50], lamp: '255,205,110', dark: '11,4,6' },
  { top: '#1b1b1a', edge: '#5d5a4c', lit: [104, 98, 84], lamp: '255,150,70', dark: '6,6,10' },
  { top: '#17171d', edge: '#6a6c80', lit: [84, 84, 104], lamp: '120,120,255', dark: '6,5,14' },
];
const ROWS = { duck: 0, toaster: 1, cactus: 2, ghost: 3, crab: 4, bomb: 5 }, BITS = { blot: ['#15131f', '#4a4470'], hand: ['#15131f', '#4a4470'], bat: ['#4b3a4c', '#8a6a86'], mirror: ['#cfe2f2', '#b0803a'], magic: ['#2a2438', '#f4f2ec'], lamp: ['#8a5a34', '#ffe6a0'], puppet: ['#1a1626', '#b060ff', '#e6e0d2'], double: ['#15131f', '#7a4ad0'], candle: ['#f0e6c8', '#ff9a3a'], carpet: ['#8e2a35', '#d9b45a'], moth: ['#a39a86', '#e0e6a0'], armor: ['#8d9196', '#b06a3a'], rack: ['#8a5a34', '#4a4a48'], keeper: ['#8d9196', '#b0703a', '#a39a86'], swarm: ['#a39a86', '#e0e6a0'], duck: ['#ffd42a', '#fff1a8'], toaster: ['#c98a45', '#d9dcde'], cactus: ['#3f9a2f', '#ff77b7'], ghost: ['#9fdcff', '#ffffff'], zombie: ['#cfc4a2', '#7fa05a'], spider: ['#8d9196', '#ff4a30'], crab: ['#f0713a', '#ffd9a0'], bomb: ['#2b2c33', '#ffb03a'], jack: ['#e03a2a', '#ffd23a', '#3a7bd5', '#ffffff'], star: ['#ff9a6a', '#ffd9b0'], slime: ['#4fe08a', '#ff5fc0', '#3aa8ff', '#ffd23a', '#a45cff'], robot: ['#f0c52e', '#8d9196', '#ff5a3a'], syringe: ['#f4f4f0', '#2fc46a'], ufo: ['#aab0bd', '#7dffcf', '#ff8af0'] }, BOSS_ROW = { crab: 0, jack: 1, star: 2, slime: 3, robot: 4, syringe: 5, ufo: 6 }, GOO = ['#ff5fc0', '#3aa8ff', '#ffd23a', '#a45cff', '#4fe08a'];
const PROPS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [12, 13, 14], [15, 16, 17], [0, 1, 2], [0, 1, 2]], BUFF_NAME = { power: 'Двойной урон', rico: 'Рикошет', pierce: 'Пробивные пули', shield: 'Щит', speed: 'Ускорение' };
// Длина ствола по оси: от приклада до дула, в сантиметрах от рукояти.
const AXIS = [[-5.4, 14.6], [-6.5, 16.9], [-5.3, 20.5], [-6.8, 22.1], [-21.3, 32.7], [-18.9, 22.1], [-22, 29.6], [-16.9, 25.4], [-21.2, 50], [-23.4, 47.6], [-25.8, 50], [-21.8, 51.1], [-24.3, 52.1], [-21.5, 46.1], [-24.6, 67.1], [-21.9, 72.7], [0, 40], [0, 40], [-21.9, 64.1], [-11.1, 60.2], [-9.2, 21.9]];

const pics = {}, white = {};
function pic(n) { if (!pics[n]) { pics[n] = new Image(); pics[n].src = `art/${n}.webp`; } return pics[n]; }
const ready = im => im.complete && im.naturalWidth > 0;
/** Белый силуэт листа: вспышка при попадании. */
function flash(n) { const im = pic(n); if (!ready(im)) return im; if (!white[n]) { const c = white[n] = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(255,255,255,.72)'; x.fillRect(0, 0, c.width, c.height); } return white[n]; }

let S3 = null, ask3 = 0, proj = null; // S3: объёмная сцена, proj: как точка пола ложится на экран
let api, box, cv, g, shade, sg, run = null, raf = 0, last = 0, W = 0, H = 0, D = 1, T = 60, u = 1, safe = [0, 0, 0, 0], look = LOOK[0], floor = null;
let kit = [], slot = 0, shotAt = -1e6, swingAt = -1e6, swapAt = 0, swings = 0, cam = { x: 0, y: 0 }, shake = 0, bits = [], marks = [], trails = [], nums = [], says = [], rings = [], zones = [], blasts = [], poly = [], started = 0, shots = 0, hits = 0;
const FINGERS = navigator.maxTouchPoints > 0 || 'ontouchstart' in window || matchMedia('(pointer:coarse)').matches;
const pad = { move: null, aim: null, keys: new Set(), mouse: null }, gun = () => kit[slot].gun, held = () => kit[slot].w, blade = () => held().cls === 'melee';

const old = () => !!run?.map.gates; let K = null; // K рисует замок
// Парные клинки Эллы: быстрее мачете, каждый удар слабее.
const TWIN = (w => ({ ...w, cal: { ...w.cal, damage: 28 }, rpm: 120, slash: 1.35, swing: 440, heal: 3 }))(weaponById('k1'));
const arms = () => LOADOUT[star()].map(id => id === 'k1' && star() === 'sancho' ? TWIN : weaponById(id)), armed = () => ({ sancho: 'Винтовка и парные клинки', vados: 'Пара пистолетов' })[star()] || trf('{0} и пистолет', tr(arms()[0].name));
const pct = k => Math.round(Math.abs(k - 1) * 100), gift = () => GIFT[star()] || {};
const SKILL = { '': () => tr('Ваш костюм'), kon: () => trf('Здоровье {0}', FULL * GIFT.kon.hp), lulu: () => trf('Бег +{0}%', pct(GIFT.lulu.speed)), vik: () => trf('Вблизи +{0}%', pct(GIFT.vik.blade)), zuza: () => trf('Перезарядка −{0}%', pct(GIFT.zuza.reload)), vados: () => trf('Патроны +{0}%', pct(GIFT.vados.mag)), sancho: () => trf('Урон до +{0}%', GIFT.sancho.rage * 100) };
export const voice = h => VOX[h] || 1;
// Кем играть: свой боец в костюме или персонаж с характером.
const CAST = [['', 'Боец'], ['kon', 'Константиныч'], ['lulu', 'Люлю'], ['vik', 'Торгрим'], ['zuza', 'Зуза'], ['vados', 'ВАдос'], ['sancho', 'Элла Санчо']], VOX = { lulu: 1.45, zuza: 1.32, sancho: 1.38, vik: .84, vados: .94 }; // высота голоса
const star = () => { const h = api.store.get('hero') || ''; return CAST.some(c => c[0] === h) ? h : ''; }, who = () => star() || api.suit() || 'none';
// Шторка под карточками: крупный портрет и характеристики рядом с обычным бойцом.
const ABOUT = { kon: 'Выдерживает больше попаданий, чем остальные.', lulu: 'Быстрее всех добегает до укрытия и уходит из-под огня.', vik: 'Вблизи рубит топором и мачете в полтора раза сильнее.', zuza: 'Перезаряжает любое оружие быстрее остальных.', vados: 'В магазин помещается больше патронов.', sancho: 'Чем меньше здоровья, тем больнее бьёт.' };
function profile(k) {
  const { el } = api, q = { hp: 1, speed: 1, blade: 1, reload: 1, mag: 1, rage: 0, ...GIFT[k] }, plus = v => v > 1 ? `+${pct(v)}%` : '';
  const row = (name, v, text) => { const up = v > 1.001, d = el('div', { className: up ? 'stat up' : 'stat' }, el('span', { textContent: name }), el('i', {}), el('b', { textContent: text || 'обычно' })); d.children[1].style.setProperty('--v', Math.min(1, v * .6)); return d; };
  return [el('img', { src: `art/h_${k}.webp`, alt: '' }), el('div', { className: 'facts' }, el('strong', { textContent: CAST.find(c => c[0] === k)[1] }), el('p', { textContent: ABOUT[k] }),
    row('Здоровье', q.hp, String(FULL * q.hp)), row('Бег', q.speed, plus(q.speed)), row('Урон', 1 + q.rage, q.rage ? trf('до +{0}%', q.rage * 100) : ''), row('Вблизи', q.blade, plus(q.blade)), row('Перезарядка', 1 / q.reload, q.reload < 1 ? `−${pct(q.reload)}%` : ''), row('Патроны', q.mag, plus(q.mag)))];
}
/** Карточки персонажей. bare: без обычного бойца, для командного боя. */
export function cast(a = api, bare = false) {
  api = a; const own = k => bare ? null : el2('p', { className: 'own', textContent: trf('{0} и пистолет', tr(weaponById(LOADOUT[k][0]).name)) }); const el2 = api.el; const now = star() || (bare ? 'kon' : '');
  const box = api.el('div', { className: 'cast' }), inner = api.el('div', { className: 'profile' }), curtain = api.el('div', { className: 'curtain' }, inner); let shown = null;
  const drop = k => { if (!k || shown === k) { shown = null; curtain.classList.remove('open'); return; } shown = k; { const p = profile(k), o = own(k); if (o) p[1].children[1].after(o); inner.replaceChildren(...p); } curtain.classList.add('open'); setTimeout(() => curtain.isConnected && curtain.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 330); };
  const gunner = bare ? api.kit()[0] : weaponById(LOADOUT[''][0]); for (const [k, name] of CAST) {
    if (bare && !k) continue;
    const pic = k ? api.el('img', { src: `art/h_${k}.webp`, alt: '' }) : api.el('canvas', { width: 300, height: 330 }), b = api.el('button', { type: 'button', onclick: () => { api.store.set('hero', k); for (const x of box.children) x.setAttribute('aria-pressed', x === b); api.play('mag_in', .6); preload(1); drop(k); } }, pic, api.el('b', { textContent: name }), api.el('small', { textContent: SKILL[k]() }));
    if (!k) { const im = new Image(); im.onload = () => loadSuit(api.suit() || 'none', () => drawFighter(pic.getContext('2d'), api.suit(), gunner.id, im, 146, 150, 3.55)); im.src = api.art(gunner.dual ? 'one' : 'icon', gunner, api.skin()); } b.setAttribute('aria-pressed', k === now); box.append(b);
  }
  requestAnimationFrame(() => { const on = box.querySelector('[aria-pressed=true]'); if (on) box.scrollLeft = on.offsetLeft - (box.clientWidth - on.offsetWidth) / 2; });
  return api.el('div', { className: 'picker' }, box, curtain);
}
/** Аркада: лабиринт на 10 комнат, под ним башня на 100 этажей. */
export function arcadeMenu(a) {
  api = a; const { el, btn } = api, all = LEVELS.length, done = Math.min(all, +api.store.get('maze') || 0);
  const card = (cls, name, about, foot, act) => el('button', { type: 'button', className: 'mode ' + cls, disabled: !act, onclick: act || (() => {}) }, el('strong', { textContent: name }), el('b', { textContent: about }), el('span', { textContent: foot }));
  api.sheet(el('h2', { textContent: 'Аркада' }), el('div', { className: 'modes' }, card('tower', 'Башня предела', 'Место, где проверяются возможности каждого', '100 этажей, открыты первые 50', () => api.store.get('saga') ? towerMenu(api) : saga()), api.store.get('labs') ? card('maze', 'Лабиринт', '10 комнат, в каждой свой босс', trf('Пройдено {0} из {1}', done, all), () => mazeMenu(api)) : card('maze', 'Лабиринт', 'Временно недоступно', 'Ведутся технические работы')), el('div', { className: 'row' }, btn('Назад', () => api.leave('')))); preload(Math.min(all, done + 1));
}
/** Башня предела. Этаж: номер, название, о чём; у пятого и десятого ещё метка и имя. */
const TOWER = [
  ['Этажи 1–10. Начальные руины', 'Начальная зона. Знакомство с башней и её обитателями.', [
    [1, 'Порог забвения', 'Разрушенные коридоры, старые факелы, скелеты и первые ловушки.'],
    [2, 'Зал увядших корней', 'Подземные заросли, ядовитые растения, пауки и мутировавшие существа.'],
    [3, 'Тюрьма безмолвия', 'Камеры заключённых, цепи, призраки и узкие проходы.'],
    [4, 'Библиотека пепла', 'Заброшенные книги, магические ловушки и хранители знаний.'],
    [5, 'Гравен, палач забытых', 'Огромный рыцарь в ржавых доспехах. Вместо лица пустота с двумя красными глазами. Потеряв половину здоровья, двигается значительно быстрее.', 'Босс этажа'],
    [6, 'Пылающая расселина', 'Лавовые потоки, раскалённые мосты, огненные существа.'],
    [7, 'Собор вечного льда', 'Ледяные залы, замороженные противники, опасные скользкие участки.'],
    [8, 'Багровое болото', 'Кровавые воды, паразиты, мутировавшие твари.'],
    [9, 'Механизм вечности', 'Гигантские шестерни, движущиеся стены, механические стражи.'],
    [10, 'Азраэль, первый хранитель', 'Башня назначила его первым хранителем, и он уже не помнит, сколько тысячелетий защищает десятый этаж. Его задача: не дать слабым подняться выше.', 'Хранитель этажа']]],
];
/** Этажи, которых ещё нет: зона, цвет и десять названий. Картинка встанет сама, когда в art появится t_номер.webp и номер попадёт в DRAWN. */
const SOON = [
  ['Этажи 11–20. Королевство костей и забытый лес', 'bone', ['Коридор мёртвых', 'Кладбище безымянных', 'Костяные катакомбы', 'Зал проклятых останков', 'Трон Костяной королевы', 'Врата увядшего леса', 'Тропа шепчущих деревьев', 'Гнездо тысяч глаз', 'Сердце древнего леса', 'Святилище Первобытного']],
  ['Этажи 21–30. Затонувшее царство и цитадель грозы', 'sea', ['Затопленные врата', 'Улицы утонувших', 'Бездна утраченных душ', 'Дворец приливов', 'Трон морского проклятия', 'Подъём грозы', 'Мосты расколотого неба', 'Арсенал грома', 'Крепость молний', 'Трон небесного судьи']],
  ['Этажи 31–40. Святилище вечной ночи и разлом реальности', 'void', ['Врата вечной ночи', 'Галерея безликих', 'Алтарь забытых богов', 'Чертоги чёрного солнца', 'Святилище падшего света', 'Трещина мироздания', 'Коридор невозможного', 'Осколки реальности', 'Преддверие пустоты', 'Чертог последнего предела']],
  ['Этажи 41–50. Царство кровавого проклятия', 'blood', ['Врата алой погибели', 'Долина сломанных клинков', 'Часовня кровавой луны', 'Галерея мучеников', 'Трон алого палача', 'Лес чёрных шипов', 'Озеро кровавых отражений', 'Крепость проклятых рыцарей', 'Сердце багрового проклятия', 'Чертог алой короны']],
  ['Этажи 51–60. Мёртвое царство титанов', 'titan', ['Ступени павших гигантов', 'Долина каменных колоссов', 'Кузница древних титанов', 'Город разрушенных исполинов', 'Трон каменного владыки', 'Пустошь расколотых гор', 'Храм первородного пламени', 'Лабиринт железных великанов', 'Сердце спящего титана', 'Чертог древнего разрушителя']],
  ['Этажи 61–70. Царство звёздной бездны', 'star', ['Врата звёздного забвения', 'Путь среди мёртвых созвездий', 'Обсерватория погибших миров', 'Сад чёрных комет', 'Трон звёздного пожирателя', 'Море парящих осколков', 'Храм безмолвных галактик', 'Лабиринт искривлённого времени', 'Сердце угасающей вселенной', 'Чертог звёздного конца']],
  ['Этажи 71–80. Царство древних богов', 'god', ['Врата забытого пантеона', 'Долина павших божеств', 'Храм тысячи идолов', 'Склеп бессмертных богов', 'Трон верховного божества', 'Небесный некрополь', 'Чертоги божественного гнева', 'Сад вечных душ', 'Сердце божественного пламени', 'Святилище последнего бога']],
  ['Этажи 81–90. Измерение хаоса', 'chaos', ['Врата искривлённого мира', 'Пустыня распадающихся миров', 'Лабиринт живого хаоса', 'Город потерянных измерений', 'Трон повелителя хаоса', 'Река обратного времени', 'Кладбище исчезнувших вселенных', 'Чертоги безумного творения', 'Сердце первозданного хаоса', 'Обитель вечного разрушения']],
  ['Этажи 91–100. Последнее восхождение', 'last', ['Врата конца времён', 'Лестница за гранью вечности', 'Зал забытых создателей', 'Океан бесконечной тьмы', 'Трон падшего мироздания', 'Коридор последнего выбора', 'Чертоги абсолютного ничто', 'Исток всех миров', 'Преддверие вечного творения', 'Трон Абсолютного Предела']],
], LORDS = { 15: 'Ксарис', 20: 'Вердакс', 25: 'Нерейда', 30: 'Таргор', 35: 'Мальверис', 40: 'Нуллар', 45: 'Варграс', 50: 'Каэдрон' }, DRAWN = new Set([11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50]), PARTS = { 3: 'Вторая часть', 6: 'Финальная часть' };
/** Открытые этажи выше десятого: о чём, а у босса ещё метка и имя. Названия берутся из SOON. */
const LAST = 50, OPEN = {
  11: ['Каменный зал с саркофагами. Здесь впервые встречаются недокаменевшие: медленные, крепкие, бьют больно.'],
  12: ['Могилы, склепы и сухие деревья. Жрецы поднимают мёртвых прямо в бою.'],
  13: ['Кольца над пропастью и мосты под арками из рёбер. Зелёные скелеты прыгают издалека.'],
  14: ['Статуи скелетов, красные кристаллы и печать в центре. Стража ведёт за собой мёртвых.'],
  15: ['Парит над полом, бьёт хвостом вокруг себя и поднимает из пола костяные шипы. На половине здоровья впадает в ярость.', 'Босс этажа', 'Ксарис, Костяная королева'],
  16: ['Каменные ворота, лестницы и террасы, оплетённые корнями. Корни бьют из-под плит, когда на них наступишь.'],
  17: ['Длинная тропа по корням над пропастью. Зелёные ключи подбрасывают вверх, а деревья слышат шаги.'],
  18: ['Пещеры в паутине на разной высоте. Мосты падают под ногами, и пауков здесь больше, чем кажется.'],
  19: ['Огромное дерево, вокруг него четыре террасы. Чтобы пройти, нужны три ключа.'],
  20: ['Последнее дерево мира. Бьёт корнями из-под земли, выращивает цветы и лечится в зелёных пятнах.', 'Хранитель', 'Вердакс, древний корень'],
  21: ['Водопады, мосты и сломанные ворота. Из воды поднимаются утонувшие.'],
  22: ['Улицы, каналы и обвалившиеся мосты. Три ключа спрятаны в разных кварталах.'],
  23: ['Почти весь путь идёт над бездной: прыжки, падающие плиты и ледяная стража.'],
  24: ['Дворец с фонтаном и балконами. Вода бьёт столбами, а ключи стерегут.'],
  25: ['Женщина на щупальцах. Гонит волну через весь зал, зовёт утопленников, а её песня тянет к себе.', 'Босс этажа', 'Нерейда, владычица бездны'],
  26: ['Подъём под открытым небом. Молнии бьют в камни, а внизу видны летающие острова.'],
  27: ['Длинные мосты между островами. Часть плит уже не держит.'],
  28: ['Здесь ковали оружие для небесной стражи. По залам ходят пустые доспехи.'],
  29: ['Крепость держит оборону: башни, дворы и отряды пустых доспехов.'],
  30: ['Бьёт молотом по земле, бросает молнии и замыкает вас в кольцо грозы.', 'Босс этажа', 'Таргор, владыка грома'],
  31: ['Кладбище под чёрным небом. Здесь впервые встречаются жнецы.'],
  32: ['Длинная галерея без единого портрета. За колоннами парят глаза.'],
  33: ['Алтари стоят, а молиться некому. Мёртвых здесь поднимают снова и снова.'],
  34: ['Самый тёмный этаж святилища. Идти приходится от факела к факелу.'],
  35: ['Гасит свет, зажигает чёрное солнце и осыпает зал острыми перьями.', 'Босс этажа', 'Мальверис, падший архонт'],
  36: ['Мир треснул, и этаж висит по кускам. Из трещин растут светящиеся кораллы.'],
  37: ['Коридор, который возвращает туда, откуда пришли. Почти весь пол здесь с подвохом.'],
  38: ['Куски чужих мест, сцепленные мостами. Ключи стерегут сильные враги.'],
  39: ['Последние залы перед архонтом. Глаз здесь больше, чем стен.'],
  40: ['Человек из ночного неба. Исчезает, стирает пол под ногами и зовёт свои отражения.', 'Босс этажа', 'Нуллар, архонт пустоты'],
  41: ['Дворы с эшафотами и каменными плахами. Отсюда начинается кровавое царство.'],
  42: ['Поле старой битвы. Клинки торчат из земли, а их хозяева ещё ходят.'],
  43: ['Красная луна светит в разбитые окна. Служба здесь не кончается.'],
  44: ['Каменные фигуры тех, кого осудили. Пустые доспехи ведут последний обход.'],
  45: ['Судья, прикованный к креслу. Кресло ходит само, на ногах из лезвий.', 'Босс этажа', 'Варграс, алый палач'],
  46: ['Чёрный лес, где вместо листьев шипы. Пауки ждут в ветвях.'],
  47: ['Красное озеро и мостки над ним. Отражения в воде не повторяют движений.'],
  48: ['Замок короля. Его рыцари погибли давно, но службу не оставили.'],
  49: ['Проклятие бьётся здесь, как живое. За воротами ждёт король.'],
  50: ['Кровавый дождь, быстрый клинок и рыцари, которые встают по его зову.', 'Босс этажа', 'Каэдрон, король Багровой Короны'] };
// Сама башня живёт в папке tower: объёмный движок, свой экран поверх меню. Герой и язык уходят в адресе.
const CLIMB = { kon: 'kon', lulu: 'lulu', vik: 'torg', zuza: 'zuza', vados: 'vados', sancho: 'ella' };
const HALL = ['Порог забвения', 'Зал увядших корней', 'Тюрьма безмолвия', 'Библиотека пепла', 'Зал забытых', 'Пылающая расселина', 'Собор вечного льда', 'Багровое болото', 'Механизм вечности', 'Трон предела', ...SOON.flatMap(z => z[2]).slice(0, LAST - 10)];
/** Письмо от вложенного экрана. Safari на письмах из таймера ставит отправителем само окно, поэтому годится и оно, если адрес наш. */
const sent = (e, frame) => e.source === frame.contentWindow || e.source === window && e.origin === location.origin;
let tower = null, runner = ''; const climber = () => CLIMB[star()] ? star() : 'vik', times = () => { try { return JSON.parse(api.store.get('tower') || '{}'); } catch { return {}; } }, mmss = t => Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
/** Класс героя из Зала призвания: у каждого свой, хранится по имени. */
const paths = () => { try { return JSON.parse(api.store.get('paths') || '{}'); } catch { return {}; } }, PATH = { fight: 'Боец', kill: 'Убийца', mage: 'Маг', shot: 'Стрелок', ward: 'Страж' }; let after = 0;
/** Зал призвания: сам открывается перед шестым этажом, пока у героя нет класса. */
function calling(n = 0) { after = n; const old = tower; tower = api.el('iframe', { className: 'tower3d', title: tr('Зал призвания'), allow: 'autoplay', name: JSON.stringify({ why: n ? trf('Перед этажом {0} герой выбирает класс', n) : '' }), src: 'tower/zal.html#' + CLIMB[climber()] }); tower.onload = () => { try { tower?.contentWindow.focus(); } catch { /* окно уже закрыто */ } }; if (old) { old.src = 'about:blank'; old.remove(); } document.body.append(tower); api.$('menu').inert = true; api.awake(true); }
/** Сложность подъёма: название и чем отличается. Числа живут в tower/diff.js. */
const HARD = [['Лёгкая', 'Врагов много, но они слабые. Чтобы спокойно пройти и всё рассмотреть.'], ['Средняя', 'Так башня задумана: бодро, но честно. На каждом этаже ждут два вожака.'], ['Сложная', 'Враги быстрее и крепче, появляются вожаки в багровом круге.'], ['Предел', 'Башня против вас, и чекпоинтов нет: пали, начинайте этаж сначала.']];
const hard = () => { const v = api.store.get('hard'); return /^[0-3]$/.test(v) ? +v : 1; }, beaten = () => { try { return JSON.parse(api.store.get('tower.hard') || '{}'); } catch { return {}; } }; let level = 1;
function climb(n) {
  const way = paths()[climber()]; if (n >= 6 && !way) { calling(n); return; } level = hard(); const hero = CLIMB[climber()] + (way ? '-' + way : '') + '-d' + level;
  const old = tower; tower = api.el('iframe', { className: 'tower3d', title: trf('Этаж {0}', n), allow: 'autoplay', name: JSON.stringify({ title: trf('Этаж {0}. {1}', n, tr(HALL[n - 1])), wait: tr('Загружаю этаж…'), hard: trf('Сложность: {0}', tr(HARD[level][0])), grow: pass(api, runner = climber()), gear: gear(api), own: owned(api) }), src: `tower/play.html#f${n}-${hero}` });
  tower.onload = () => { try { tower?.contentWindow.focus(); } catch { /* окно уже закрыто */ } };
  if (old) { old.src = 'about:blank'; old.remove(); } document.body.append(tower); api.$('menu').inert = true; api.awake(true);
}
/** Завязка: играет сама при первом входе в башню, потом по кнопке в её меню. */
function saga() { api.store.set('saga', '1'); const old = tower; tower = api.el('iframe', { className: 'tower3d', title: tr('Башня предела'), allow: 'autoplay', src: 'tower/altar.html' }); if (old) old.remove(); document.body.append(tower); api.$('menu').inert = true; api.awake(true); }
function descend() { if (!tower) return; tower.src = 'about:blank'; tower.remove(); tower = null; api.$('menu').inert = false; api.awake(false); towerMenu(api); }
addEventListener('message', e => {
  if (!tower || !sent(e, tower)) return; const d = e.data || {};
  if (d.wear && typeof d.wear === 'object') worn(api, d.wear);
  if (d.xp > 0) earn(api, runner || climber(), +d.xp);
  if (d.win >= 1 && d.win <= LAST) { const t = times(); t[d.win] = Math.min(t[d.win] || 1e9, Math.round(d.time) || 0); api.store.set('tower', JSON.stringify(t)); const h = beaten(); h[d.win] = Math.max(h[d.win] ?? 0, level); api.store.set('tower.hard', JSON.stringify(h)); }
  if (PATH[d.cls]) { const q = paths(); q[climber()] = d.cls + (d.gift ? '-gift' : ''); api.store.set('paths', JSON.stringify(q)); if (after) climb(after); else descend(); return; }
  if (d.menu || d.go > LAST) descend(); else if (d.go >= 1) climb(d.go | 0);
});
// Герои башни: стихия, цвет шторки, характеристики (в сумме 40), способность и история.
const STATS = ['Здоровье', 'Скорость', 'Урон', 'Ближний бой', 'Перезарядка', 'Патроны', 'Сила стихии'];
const HERO = {
  vik: ['Молния', '#7cc8ff', '#12325c', [6, 5, 7, 10, 4, 3, 5], 'Громовой раскол', 'Бьёт топором в землю: молния ранит и оглушает всех вокруг.', 'Боец отряда, который вёз Люлю в зону эвакуации, когда случился Белый разлом. Единственный подошёл к алтарю уже с оружием: молния ударила в топор, а через него в самого Торгрима. Знает, когда рискнуть, а когда встать из-за стола.'],
  kon: ['Камень', '#e0b070', '#4a3520', [10, 3, 7, 6, 4, 5, 5], 'Каменная крепость', 'Одевается в камень: броня держит удары, а шипы ранят тех, кто рядом.', 'Боец отряда, человек немногословный. Положил ладонь на алтарь, и камень под ней треснул, пол вздыбился, а над лесом вокруг башни взлетели птицы. «Земля выбрала его», тихо сказал старый дворф.'],
  lulu: ['Ветер', '#8ff5df', '#114a48', [5, 10, 5, 3, 6, 5, 6], 'Ветряной разрез', 'Лезвие из ветра летит вперёд сквозь всех врагов на пути.', 'Журналистка с камерой на шее. Её везли подальше от войны, а привезли к вратам башни. Алтарь молчал, и все уже ждали, что она окаменеет, но в темноте её выбрал дух ветра. Теперь он прячется у неё в волосах и шепчет подсказки.'],
  zuza: ['Огонь', '#ffa04a', '#5a2408', [6, 6, 8, 4, 8, 4, 4], 'Огненный шар', 'Бросает огненный шар: он взрывается в толпе и поджигает врагов.', 'Боец отряда, который терпеть не может ждать. Протолкалась к алтарю без очереди: «Ну, давайте уже». Камень раскалился докрасна, и ехидный представитель башни остался без бровей. С тех пор он мечтает ей отомстить, а ей только весело.'],
  vados: ['Лёд', '#8fe0ff', '#123a52', [5, 6, 9, 3, 5, 8, 4], 'Ледяная казнь', 'Замораживает самого сильного врага и роняет на него глыбу льда.', 'Боец отряда, спокойный даже там, где остальным страшно. Молча положил руку на алтарь, камень покрылся инеем, а он не изменился в лице и отошёл. Ледяной отпечаток его ладони не таял, пока к алтарю не подошла Элла.'],
  sancho: ['Кровавое пламя', '#ff6a70', '#560f1c', [5, 6, 10, 4, 5, 5, 5], 'Алый охотник', 'Рывком налетает на сильного врага, бьёт и возвращает себе здоровье.', 'Агент тайной организации «Кипр». Её везли в той же машине как пленницу, и отряд понятия не имел, кто она такая. Она положила ладонь прямо на ледяной след ВАдоса, и лёд разорвало изнутри, а из трещин хлынул тёмно-красный свет. Весь зал замолчал.'],
};
/** Все способности героя в башне, последняя ульта. Сами они живут в tower/skills.js. */
const SKILLS = { vik: ['Цепная молния', 'Громовой раскол', 'Гнев грозы'], kon: ['Каменные шипы', 'Каменная крепость', 'Землетрясение'], lulu: ['Ветряной разрез', 'Вихрь', 'Глаз бури'], zuza: ['Огненный шар', 'Кольцо огня', 'Пылающий меч'], sancho: ['Алый охотник', 'Кровавый вихрь', 'Кровавая жатва'], vados: ['Ледяная казнь', 'Ледяная стена', 'Холодный след', 'Абсолютный холод'] };
/** Легенды оружия: имя, что это, откуда взялось. Остальным героям добавим, когда придумаем. */
const RELIC = {
  sancho: ['twin', 'Ангельский рёв', 'Парные клинки', 'Их выковал лучший дворф своего времени из костей падшего ангела. Говорят, в клинках до сих пор звучит его крик.'],
  vik: ['waxe', 'Громобой', 'Боевой топор', 'Говорят, однажды Торгрим сел за стол с самим Мамоа, и на кону стоял топор, в котором спала гроза. Один бросок костей, и демон впервые узнал вкус проигрыша. С тех пор Мамоа зовёт его на реванш всякий раз, когда подвернётся случай. А Торгрим лишь усмехается: дважды демона одной и той же уловкой не обыгрывают.'],
};
const relic = k => { const q = RELIC[k], { el } = api; return q ? [el('div', { className: 'relic' }, el('img', { src: `art/i3_${q[0]}.webp`, alt: '' }), el('div', {}, el('b', { textContent: q[1] }), el('small', { textContent: q[2] })), el('p', { textContent: q[3] }))] : []; };
/** Чем герой силён в лабиринте: здесь характеристики настоящие, они уже действуют. */
const ARM3 = { kon: 'Дробовик', lulu: 'Автомат', vik: 'Боевой топор', zuza: 'Снайперская винтовка', vados: 'Пара пистолетов', sancho: 'Винтовка' };
const gifts = k => { const q = { hp: 1, speed: 1, blade: 1, reload: 1, mag: 1, rage: 0, ...GIFT[k] }, more = v => v > 1 ? `+${pct(v)}%` : '—', bar = v => Math.min(1, .5 + (v - 1)); return [['Здоровье', bar(q.hp), String(FULL * q.hp)], ['Бег', bar(q.speed), more(q.speed)], ['Урон', bar(1 + q.rage), q.rage ? trf('до +{0}%', q.rage * 100) : '—'], ['Вблизи', bar(q.blade), more(q.blade)], ['Перезарядка', bar(2 - q.reload), q.reload < 1 ? `−${pct(q.reload)}%` : '—'], ['Патроны', bar(q.mag), more(q.mag)]]; };
/** Портреты героев и под ними шторка с живой моделью: общая для башни и лабиринта. */
function team3(maze) { const { el } = api, view = stage(maze), team = el('div', { className: 'climbers' }); for (const [k, name] of CAST) if (k) { const b = el('button', { type: 'button', onclick: () => { api.store.set('hero', k); dispatchEvent(new Event('duel-hero')); for (const x of team.children) x.setAttribute('aria-pressed', x === b); api.play('mag_in', .6); if (maze) preload(1); view.show(k); } }, el('img', { src: `tower/art/p_${CLIMB[k]}.webp`, alt: '' }), el('b', { textContent: name })); b.setAttribute('aria-pressed', k === climber()); team.append(b); } return [el('h3', { className: 'who', textContent: 'Кем пойдёте' }), el('div', { className: 'heroes' }, team, view.curtain)]; }
/** Шторка героя: слева живая модель с коронным жестом, справа характеристики, ниже способность и история. */
function stage(maze = false) {
  const { el } = api, inner = el('div', { className: 'duo' }), curtain = el('div', { className: 'curtain' }, inner), pic = el('iframe', { className: 'pose', title: tr('Герой'), tabIndex: -1 }), facts = el('div', { className: 'facts' }), story = el('div', { className: 'story' }); let shown = null, live = false;
  inner.append(el('div', { className: 'scene3' }, pic, facts), story);
  const hear = e => { if (!pic.isConnected && live) { removeEventListener('message', hear); return; } if (sent(e, pic) && typeof e.data?.snd === 'string' && POSE_SND.has(e.data.snd)) api.play(e.data.snd, .55); }; addEventListener('message', hear);
  return { curtain, show(k) {
    if (shown === k) { shown = null; curtain.classList.remove('open'); return; } shown = k; const [elem, c, bg, st, skill, does, tale] = HERO[k]; inner.style.setProperty('--c', c); inner.style.setProperty('--bg', bg);
    facts.replaceChildren(el('strong', { textContent: CAST.find(x => x[0] === k)[1] }), el('em', { textContent: elem }), ...(maze ? gifts(k) : STATS.map((n, i) => [n, st[i] / 10, String(st[i])])).map(([n, v, t]) => { const d = el('div', { className: 'pip' }, el('span', { textContent: n }), el('i', {}), el('b', { textContent: t })); d.children[1].style.setProperty('--v', v); return d; }));
    if (maze) story.replaceChildren(el('h4', {}, el('b', { textContent: k === 'sancho' ? 'Винтовка и парные клинки' : k === 'vados' ? ARM3[k] : trf('{0} и пистолет', tr(ARM3[k])) })), el('p', { textContent: ABOUT[k] }), ...relic(k), el('p', { className: 'tale', textContent: tale })); else story.replaceChildren(el('h4', {}, el('b', { textContent: skill }), el('small', { textContent: 'Скоро' })), el('p', { textContent: does }), ...relic(k), el('p', { className: 'tale', textContent: tale }), el('p', { className: 'note', textContent: tr('Способности') + ': ' + SKILLS[k].map(q => tr(q)).join(' · ') }));
    if (live) pic.contentWindow.postMessage({ show: CLIMB[k] }, '*'); else { live = true; pic.src = 'tower/pose.html#' + CLIMB[k]; }
    curtain.classList.add('open'); setTimeout(() => curtain.isConnected && curtain.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 340);
  } };
}
const POSE_SND = new Set(['bolt', 'smash', 'swing', 'mag_in', 'shot_50', 'boom', 'hit', 'pump', 'shot_12', 'swap', 'chop', 'spin', 'shot_57', 'shot_556', 'shot_762']);
function towerMenu(a) {
  api = a; const { el, btn } = api, done = times(), best = beaten(), next = Array.from({ length: LAST }, (_, i) => i + 1).find(n => !done[n]) || LAST, img = n => el('img', { src: `art/t_${n}.webp`, alt: '', loading: 'lazy' });
  const floor = ([n, name, about, tag]) => el('button', { type: 'button', className: tag ? 'floor boss' + (n % 10 ? '' : ' warden') : 'floor', onclick: () => climb(n) }, img(n), el('div', {}, el('i', { textContent: n }), ...(tag ? [el('em', { textContent: tag })] : []), el('strong', { textContent: tag ? HALL[n - 1] : name }), ...(tag ? [el('b', { className: 'lord', textContent: name })] : []), el('span', { textContent: about }), ...(done[n] ? [el('small', { textContent: trf('Пройден за {0}', mmss(done[n])) + (n in best ? ' · ' + tr(HARD[best[n]][0]) : '') })] : [])));
  const way = paths()[climber()]?.split('-')[0], hallCard = () => el('button', { type: 'button', className: 'floor boss calling', disabled: !done[5] && !way, onclick: () => calling() }, el('img', { src: 'art/t_zal.webp', alt: '', loading: 'lazy' }), el('div', {}, el('em', { textContent: way ? trf('Ваш класс: {0}', tr(PATH[way])) : done[5] ? 'Коснуться статуи' : 'Откроется после пятого этажа' }), el('strong', { textContent: 'Зал призвания' }), el('span', { textContent: 'Пять статуй и пять путей. Герой касается одной и получает класс.' })));
  new Image().src = 'tower/art/s_gate.webp';
  const growBar = el('div', { className: 'growbox' }), growth = () => growBar.replaceChildren(strip(api, climber(), CLIMB[climber()], () => tree(api, climber(), CLIMB[climber()], CAST.find(q => q[0] === climber())?.[1] || '', SKILLS[climber()], () => towerMenu(api))), shopButton(api, () => shop(api, { beat: n => !!times()[n], id: climber(), name: CAST.find(q => q[0] === climber())?.[1] || '' }, () => towerMenu(api)))); growth(); addEventListener('duel-hero', growth, { signal: AbortSignal.timeout(36e5) });
  const told = el('p', { className: 'hardly', textContent: HARD[hard()][1] }), hards = el('div', { className: 'seg hard' }, ...HARD.map(([name], i) => { const b = el('button', { type: 'button', className: i === 3 ? 'limit' : '', textContent: name, onclick: () => { api.store.set('hard', String(i)); [...hards.children].forEach((q, k) => q.setAttribute('aria-pressed', k === i)); told.textContent = tr(HARD[i][1]); api.play('mag_in', .6); } }); b.setAttribute('aria-pressed', i === hard()); return b; }));
  api.sheet(el('h2', { textContent: 'Башня предела' }), el('p', { textContent: 'Место, где проверяются возможности каждого' }), btn('Как всё началось', saga, 'tale3'), ...team3(false), growBar, el('h3', { className: 'who', textContent: 'Сложность' }), hards, told,
    el('p', { className: 'part', textContent: 'Первая часть' }), ...TOWER.map(([zone, about, list]) => el('section', { className: 'zone' }, el('h3', { textContent: zone }), ...(about ? [el('p', { textContent: about })] : []), ...list.flatMap(f => f[0] === 5 ? [floor(f), hallCard()] : [floor(f)]))),
    ...SOON.flatMap(([zone, look, names], z) => [...(PARTS[z] ? [el('p', { className: 'part', textContent: PARTS[z] })] : []), el('details', { className: 'zone soon ' + look, open: !z || z === 1 }, el('summary', {}, el('h3', { textContent: zone })), ...names.map((name, i) => { const n = 11 + z * 10 + i, lord = LORDS[n]; if (OPEN[n]) return floor([n, OPEN[n][2] || name, OPEN[n][0], OPEN[n][1]]); return el('div', { className: 'later' + (DRAWN.has(n) ? ' drawn' : '') + (lord ? n % 10 ? ' boss' : ' warden' : '') }, el('div', { className: 'plate' }, ...(DRAWN.has(n) ? [img(n)] : []), el('b', { textContent: n }), el('small', { textContent: 'Скоро' })), el('div', {}, el('strong', { textContent: name }), ...(lord ? [el('em', { textContent: trf(n % 10 ? 'Босс: {0}' : 'Хранитель: {0}', tr(lord)) })] : []))); }))]),
    el('div', { className: 'row stick pair' }, btn(trf('Играть этаж {0}', next), () => climb(next), 'main'), btn('Назад', () => arcadeMenu(api))));
}
function mazeMenu(a) {
  api = a; const open = Math.min(LEVELS.length, 1 + (+api.store.get('maze') || 0)), { el, btn } = api;
  const tile = (l, i) => { const n = i + 1, b = el('button', { type: 'button', className: 'scene p' + l.place, disabled: n > open, onclick: () => start(n) }, el('strong', { textContent: n }), el('b', { textContent: l.name }), el('span', { textContent: n > open ? 'Закрыто' : n < open ? 'Пройдено' : trf('Босс: {0}', tr(BOSSES[l.boss])) })); return b; };
  api.sheet(el('h2', { textContent: 'Лабиринт' }), el('p', { textContent: 'Найдите ключи, откройте зал босса и победите его. У каждого персонажа своё оружие.' }), ...team3(true), el('div', { className: 'scenes' }, ...LEVELS.map(tile)), el('div', { className: 'row stick' }, btn(open > 1 ? trf('Играть сцену {0}', open) : 'Начать', () => start(open), 'main'), btn('Назад', () => arcadeMenu(api))));
  preload(1);
}
function preload(n) { for (const f of ['t_foes', 't_spider', 't_props', 't_bosses', 't_guns', 't_zombie', 's_zombie', 'c_buffs', 't_' + who(), 's_' + who(), ...(LEVELS[n - 1].parts ? CASTLE_ART[LEVELS[n - 1].place] : ['floor' + LEVELS[n - 1].place, 'c_props']), 'i3_pist', 'i3_twin', 'i3_' + (ICON3[star()] || 'wrif'), 'icon_k1' + (api.skin() ? '_' + api.skin() : '')]) pic(f); }

function start(n) {
  if (!star()) api.store.set('hero', climber()); preload(n); api.closeSheet(); run = new Run(n, undefined, gift()); look = LOOK[run.level.place]; floor = null;
  K ||= castle({ pic, ready, flash, at, rise, W: () => W, H: () => H }); K.use(run.level.place); run.mine = mineOf(arms()[0]); kit = arms().map(w => ({ w, gun: new Gun({ ...w, ...w.hot, auto: true, reload: w.reload * run.gift.reload, mag: Math.round(w.mag * run.gift.mag) }), ic: pic(`icon_${w.id}${api.skin() ? '_' + api.skin() : ''}`) })); slot = 0; shotAt = swingAt = -1e6; swapAt = 0; shake = 0; bits = []; marks = []; trails = []; nums = []; says = []; rings = []; blasts = []; shots = hits = 0; pad.move = pad.aim = null; pad.keys.clear();
  box = api.$('maze'); cv = api.$('mazecv'); g = cv.getContext('2d'); shade ||= document.createElement('canvas'); sg = shade.getContext('2d'); api.$('mazeover').hidden = true; box.hidden = false; api.$('menu').inert = true; size(); cam.x = run.x; cam.y = run.y;
  tell(trf('Сцена {0}: {1}', n, tr(run.level.name)), old() ? 'Найдите ключ от двери' : 'Найдите ключи', 3600); api.play('clap', .8); api.awake(true); paused = false;
  started = last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); deepen(run);
}
let paused = false, loading = false;
function stop() { cancelAnimationFrame(raf); flatten(); if (box) box.hidden = true; run = null; paused = false; api.awake(false); api.$('menu').inert = false; }
function quit() { stop(); api.leave(''); }
/** Кнопка паузы, звонок или свёрнутая игра: сцена замирает и ждёт, пока игрок сам не продолжит. */
function pause() {
  if (run?.state !== 'play' || paused || loading) return; paused = true; pad.move = pad.aim = null; pad.keys.clear(); if (pad.mouse) pad.mouse.on = false; const { el, btn } = api, o = api.$('mazeover');
  o.replaceChildren(el('h2', { textContent: 'Пауза' }), btn('Продолжить', () => { paused = false; o.hidden = true; last = performance.now(); }, 'main'), btn('Выйти', quit)); o.hidden = false;
}
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
function size() {
  D = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * D; cv.height = H * D; T = Math.min(W, H) / (W > H ? 5.4 : 5.6); T = Math.min(T, 96); if (old()) T *= .86; u = Math.min(W, H) / 360; if (u > 1.7) u = 1.7; if (S3) { S3.size(W, H, D); T = S3.unit(); }
  shade.width = Math.ceil(W / 3); shade.height = Math.ceil(H / 3); const s = getComputedStyle(api.$('safe')); safe = [s.paddingTop, s.paddingRight, s.paddingBottom, s.paddingLeft].map(parseFloat);
}
addEventListener('resize', () => { if (run) size(); });
const tell = (a, b = '', ms = 2200) => says = [{ a: tr(a), b: tr(b), t: performance.now(), ms }];

// ---------- управление ----------
const R = () => 46 * u;
const home = () => ({ mx: safe[3] + 74 * u, ax: W - safe[1] - 74 * u, y: H - Math.max(safe[2], 8 * u) - 86 * u });
function down(e) {
  e.preventDefault(); api.wake(); const x = e.clientX, y = e.clientY, z = zones.find(z => Math.abs(x - z.x) <= z.w && Math.abs(y - z.y) <= z.h); if (z) return z.act(); if (run?.state !== 'play') return;
  if (e.pointerType === 'mouse') { pad.mouse = { x, y, on: true }; return; }
  const s = { id: e.pointerId, x0: x, y0: y, x, y, t: performance.now(), far: false }; if (x < W / 2 ? !pad.move : pad.aim) pad.move ||= s; else pad.aim ||= s;
}
function moved(e) {
  if (e.pointerType === 'mouse') { pad.mouse = { x: e.clientX, y: e.clientY, on: pad.mouse?.on || false }; return; }
  for (const k of ['move', 'aim']) { const s = pad[k]; if (s?.id !== e.pointerId) continue; s.x = e.clientX; s.y = e.clientY; const d = Math.hypot(s.x - s.x0, s.y - s.y0); if (d > 12 * u) s.far = true; if (d > R() * 1.25) { const q = 1 - R() * 1.25 / d; s.x0 += (s.x - s.x0) * q; s.y0 += (s.y - s.y0) * q; } }
}
function up(e) { if (e.pointerType === 'mouse' && pad.mouse) pad.mouse.on = false; for (const k of ['move', 'aim']) if (pad[k]?.id === e.pointerId) pad[k] = null; }
export function wireMaze(canvas) { canvas.addEventListener('pointerdown', down); addEventListener('pointermove', e => { if (run) moved(e); }); addEventListener('pointerup', e => { if (run) up(e); }); addEventListener('pointercancel', e => { if (run) up(e); }); canvas.addEventListener('contextmenu', e => e.preventDefault()); }
const KEYS = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
addEventListener('keydown', e => { if (!run) return; if (KEYS[e.code]) { pad.keys.add(e.code); e.preventDefault(); } else if (e.code === 'KeyR') reload(); else if (/^Digit[123]$/.test(e.code)) take(+e.code[5] - 1); });
addEventListener('keyup', e => pad.keys.delete(e.code)); addEventListener('blur', () => { pad.keys.clear(); pad.move = pad.aim = null; });
function reload() { if (run?.state === 'play' && gun().reload(performance.now())) api.play('mag_out', .7); }
function take(i) { if (!kit[i] || i === slot) return; slot = i; const now = performance.now(); gun().draw(now); swapAt = now; shotAt = -1e6; api.play('swap', .7); }

// ---------- ход игры ----------
function loop(now) {
  raf = requestAnimationFrame(loop); if (!run || paused || loading) return; now = performance.now(); const dt = Math.min(60, now - last); last = now;
  let mx = 0, my = 0, aim = null, fire = false;
  if (pad.move) { mx = (pad.move.x - pad.move.x0) / R(); my = (pad.move.y - pad.move.y0) / R(); if (Math.hypot(mx, my) < .16) mx = my = 0; }
  for (const k of pad.keys) { mx += KEYS[k][0]; my += KEYS[k][1]; }
  const near = blade() ? held().slash + 1.15 : 9;
  if (pad.aim) {
    fire = true; const s = pad.aim; if (s.far) { const a = Math.atan2(s.y - s.y0, s.x - s.x0), t = run.target(near + 2, a, .17); aim = t ? t.a : a; if (Math.hypot(s.x - s.x0, s.y - s.y0) < 9 * u) aim = run.a; }
    else { const t = run.target(near) || run.box(blade() ? held().slash + .85 : 3.6); aim = t ? t.a : null; }
  } else if (pad.mouse && (pad.mouse.on || !FINGERS)) { const [px, py] = at(run.x, run.y); aim = Math.atan2(pad.mouse.y - py, pad.mouse.x - px); fire = pad.mouse.on; }
  react(run.ev.splice(0), now); run.load = held().slow || 1; const ev = run.tick(dt, mx, my, aim); react(ev.splice(0), now);
  if (run.state === 'play') {
    const ok = fire && (aim === null || Math.abs(wrap(aim - run.a)) < .35), e = gun().tick(now, ok); if (e === 'shot') { shoot(now); if (gun().over) { api.play('hiss', .8); api.play('empty', .5); } } else if (e === 'spin') api.play('spin', .6); else if (e === 'loaded') api.play('mag_in', .7); else if (e === 'dry') { api.play('empty'); reload(); }
    if (!gun().ammo && !gun().reloading && now - Math.max(shotAt, swapAt) > 300) reload(); react(run.ev.splice(0), now);
  }
  const look2 = pad.aim?.far || pad.mouse?.on ? 1.1 : .5; const B = run.bossFoe, pull = old() && B.awake && !B.dead ? .36 : 0, lim = (d, m) => Math.max(-m, Math.min(m, d * pull)), cx = run.x + Math.cos(run.a) * look2 * (1 - pull) + run.vx * .12 + lim(B.x - run.x, W / T * .26), cy = run.y + Math.sin(run.a) * look2 * (1 - pull) + run.vy * .12 + lim(B.y - run.y, H / T * .24), k = 1 - Math.exp(-dt / 170); cam.x += (cx - cam.x) * k; cam.y += (cy - cam.y) * k; shake *= Math.exp(-dt / 90);
  draw(now, dt);
}
function shoot(now) {
  const w = held(); shotAt = now; shots++;
  if (blade()) { swings++; swingAt = now; S3?.swing(swings); api.play('swing', .8, (w.id === 'k2' ? .76 : .95) + Math.random() * .1); if (swings % 2) api.play('hak' + (1 + Math.random() * 4 | 0), .7, VOX[star()] || 1);
 const n = Math.round(w.cal.damage * run.power * run.gift.blade * run.fury), q = run.slash(n, w.slash, w.id === 'k2'); if (q?.box) hits++; else if (q) { hits++; const big = q.kill; num(q.f, n); for (const o of q.more || []) { num(o, n); spray(o, 8); } spray(q.f, big ? 0 : 8); setTimeout(() => run && api.play('chop', .8), 60); if (big && run.hp < run.full) { run.hp = Math.min(run.full, run.hp + w.heal); api.play('heal', .4); } } return; }
  if (S3) S3.shot(w.pellets > 1 ? 2.6 : w.cls === 'sniper' ? 2.4 : w.dual ? 1.7 : w.cls === 'pistol' ? 1.6 : 1, w.dual ? shots % 2 : 0);
  api.feel(api.recoil(w)); api.play(w.cal.sound, .75, .97 + Math.random() * .06); if (w.rack) setTimeout(() => run && held() === w && api.play(w.rack, .6), 280); shake = Math.min(1, shake + .12 + w.cal.damage * w.pellets / 160);
  let any = false; const dmg = w.cal.damage * (w.hot?.dmg || 1) * run.power * run.fury, sum = new Map(), [mxp, myp] = muzzle();
  for (let i = 0; i < w.pellets; i++) { const a = run.a + (Math.random() - .5) * 2 * (w.pellets > 1 ? .17 : gun().spread * 1.3), b = run.bullet(a, dmg, w.cls === 'sniper', onBoss(w)); for (const f of b.hits) { any = true; sum.set(f, (sum.get(f) || 0) + dmg * (f.boss || f.owner ? onBoss(w) : 1)); } let ex = 0, ey = 0; b.segs.forEach(([x, y, X, Y], j) => { ex = X; ey = Y; trails.push({ x: j ? x : mxp, y: j ? y : myp, ex, ey, t: now + j * 25, w: w.pellets > 1 ? 1 : 1 + w.cal.damage / 45, c: j ? '255,150,60' : run.has('pierce') ? '220,240,255' : null }); if (j) puff(x, y, now); }); if (b.box) any = true; if (!b.hits.length) puff(ex, ey, now); }
  for (const [f, n] of sum) { num(f, n); spray(f, 5); } if (any) { hits++; api.play('hit', .35); }
}
function num(f, n) { const o = nums.find(o => o.f === f && performance.now() - o.t < 260 && o.hits < 6); if (o) { o.n += n; o.hits++; o.t = performance.now(); return; } nums.push({ f, hits: 1, x: f.x + (Math.random() - .5) * .3, y: f.y - f.r - .15, n, t: performance.now() }); }
function spray(f, n) { if (S3) return S3.spray(f.x, f.y, n * 2, { spider: '#ff5a5a', slime: '#ff4a5a' }[f.kind] || (n > 20 ? '#ffb050' : '#ffd9a0')); const c = BITS[f.kind], now = performance.now(); for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = 1 + Math.random() * 3.4; bits.push({ x: f.x, y: f.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: .03 + Math.random() * .055, c: c[i % c.length], t: now, l: 380 + Math.random() * 380, s: Math.random() * 6 }); } if (bits.length > 260) bits.splice(0, bits.length - 260); }
function puff(x, y, now) { if (S3) return S3.puff(x, y); for (let i = 0; i < 4; i++) { const a = Math.random() * TAU, v = .6 + Math.random() * 1.6; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: .02 + Math.random() * .035, c: i ? '#c9bfae' : '#ffd27a', t: now, l: 200 + Math.random() * 200, s: 0 }); } }
/** Звук тише и сбоку, если источник далеко. */
function near(n, o, vol = .7, rate = 1) { const dx = o.x - run.x, d = Math.hypot(dx, o.y - run.y); if (d < 11) api.play(n, vol * Math.max(.15, 1 - d / 11), rate * (.94 + Math.random() * .12), dx / 7); }
const VOICE = { blot: ['splat', .8], hand: ['groan', .6], bat: ['g2', 1.8], mirror: ['g3', 1.4], magic: ['g1', 1], lamp: ['beam', 1.6], puppet: ['g1', .6], double: ['g2', .7], candle: ['splat', 1.7], carpet: ['groan', 1.4], moth: ['g2', 1.7], armor: ['chop', .6], rack: ['groan', .7], keeper: ['groan', .5], swarm: ['g2', 1.2], duck: ['quack', 1], zombie: ['groan', 1], ghost: ['g1', 1.25], cactus: ['groan', 1.9], toaster: ['pop', .8], spider: ['g3', 1], crab: ['splat', 1.8], bomb: ['beep', 1.5], jack: ['honk', 1], star: ['splat', .7], slime: ['splat', .5], robot: ['gate', 1.6], syringe: ['pop', 1.4], ufo: ['g2', .7] };
function react(ev, now) {
  for (const { e, f, x, y, n, kind, q } of ev) {
    if (e === 'wake') { if (Math.random() < .6) near(VOICE[f.kind][0], f, .45, VOICE[f.kind][1]); } else if (e === 'quack') near('quack', f, .9, f.boss ? .5 : f.size < 1 ? 1.5 : 1); else if (e === 'pop') near('pop', f, .6, f.boss ? .7 : 1); else if (e === 'spike') near('splat', f, .7, 1.6); else if (e === 'bite') near('bite', f, .6);
    else if (e === 'splat') { near('splat', { x, y }, .4); const c = { toast: ['#d9a35a', '#8a5226'], ball: ['#55565c', '#c9a24a'], shard: ['#55565c'], juggle: ['#e03a2a', '#ffd23a', '#3a7bd5'], starlet: ['#ffd23a', '#ff9a6a'], goo: GOO, dark: ['#7a4ad0', '#15131f'], glint: ['#dff0ff'], card: ['#f4f2ec', '#c9302a'], wax: ['#ff9a3a', '#f0e6c8'], spark: ['#ff7a2e', '#ffd27a'], chip: ['#7a766c', '#4e4b45'], hat: ['#4a4a48'], slug: ['#ffd27a'], pill: ['#2fc46a', '#ffffff'], plasma: ['#ff8af0', '#7dffcf'] }[kind] || ['#d8c890']; for (let i = 0; i < 6; i++) { const a = Math.random() * TAU, v = 1 + Math.random() * 2; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: .03 + Math.random() * .04, c: c[i % c.length], t: now, l: 260 + Math.random() * 200, s: 2 }); } }
    else if (e === 'hurt') { api.play('hurt', .8); shake = Math.min(1, shake + .5); } else if (e === 'kit') { api.play('heal', .8); nums.push({ x, y, n: '+35', t: now, good: true }); }
    else if (e === 'boom') { near('boom', { x, y }, 1); if (Math.hypot(x - run.x, y - run.y) < 6) api.feel('quake'); shake = Math.min(1, shake + .7); rings.push({ x, y, t: now, c: '#ffb03a', big: true }); if (S3) S3.boom(x, y); else blasts.push({ x, y, t: now }); for (let i = 0; i < 26; i++) { const a = Math.random() * TAU, v = 2 + Math.random() * 5; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: .04 + Math.random() * .08, c: ['#ffd27a', '#ff7a2e', '#3a3630'][i % 3], t: now, l: 280 + Math.random() * 420, s: Math.random() * 6 }); } marks.push({ x, y, c: '#0d0b0a', r: .75, s: Math.random() * 9 }); if (marks.length > 60) marks.shift(); }
    else if (e === 'splash') { near('splat', f, 1, .55); spray(f, 14); } else if (e === 'clang') { near('chop', f, .5, 1.4); shake = Math.min(1, shake + .2); } else if (e === 'pew') near('shot_57', f, .4, 1.9); else if (e === 'gun') near('shot_545', f, .35, 1.2); else if (e === 'rocket') near('swing', f, 1, .6); else if (e === 'fuse') near('beep', f, .8, 1.7); else if (e === 'leap') near('pop', f, .9, .6); else if (e === 'honk') near('honk', f, .9); else if (e === 'snap') near('splat', f, .9, 1.5); else if (e === 'cannon') { near('boom', f, .7, 1.5); shake = Math.min(1, shake + .25); }
    else if (e === 'crack' || e === 'smash') { const big = e === 'smash'; if (big) api.feel('medium'); const c = run.level.place === 1 ? ['#e9ece9', '#bfc9c5', '#2f9e4f'] : ['#d9d6cf', '#8f8c86', ACID]; near(big ? 'smash' : 'splat', { x, y }, big ? .95 : .4, big ? 1 : .7); for (let i = 0; i < (big ? 26 : 4); i++) { const a = Math.random() * TAU, v = 1 + Math.random() * (big ? 4.6 : 2); bits.push({ x: x + Math.cos(a) * .25, y: y + Math.sin(a) * .25, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: .035 + Math.random() * (big ? .09 : .03), c: c[i % c.length], t: now, l: 340 + Math.random() * 420, s: Math.random() * 6 }); } if (big) shake = Math.min(1, shake + .25); }
    else if (e === 'sign') { f.signAt = run.t; f.sign = kind; near(kind === 'wolf' ? 'groan' : kind === 'bird' ? 'g3' : kind === 'tear' ? 'gate' : 'swing', f, .8, kind === 'wolf' ? .7 : 1.4); } else if (e === 'tear') { near('gdie', f, 1, .6); shake = Math.min(1, shake + .6); rings.push({ x, y, t: now, c: '#9a5cff', big: true }); tell('Это ваша тень!', 'Победите её, и он останется без защиты', 2600); } else if (e === 'stun') { api.play('boss', .7, 1.7); tell('Он беззащитен, стреляйте!', '', 1700); } else if (e === 'fade') { api.play('gate', .9, .5); tell('Он боится света', 'Подойдите к прожектору', 3000); } else if (e === 'light') { api.play('power', .7, 1.5); rings.push({ x, y, t: now, c: '#ffe08a', big: true }); } else if (e === 'burn') near('hiss', f, .7, .8);
    else if (e === 'grab') { near('chop', f, .7, .7); shake = Math.min(1, shake + .15); } else if (e === 'sink') near('splat', f, .4, .7); else if (e === 'ray') near('beam', f, .6, 1.5); else if (e === 'glare') near('beep', f, .5, 2); else if (e === 'ting') near('chop', f, .35, 2.2); else if (e === 'blink') { near('pop', f, .5, 1.3); puff(x, y, now); rings.push({ x, y, t: now, c: '#8a5cff' }); } else if (e === 'mine') near('shot_57', f, .3, .7); else if (e === 'twang') api.play('swing', .5, 1.8);
    else if (e === 'puff') near('pop', f, .35, 1.6); else if (e === 'snarl') near('groan', f, .7, 1.5); else if (e === 'aim2') near('swap', f, .6, .8); else if (e === 'cut') near('swing', f, .8, .8); else if (e === 'throw') near('swing', f, .6, 1.4); else if (e === 'flap') { near('swing', f, .9, .6); near('hiss', f, .3, 1.3); } else if (e === 'split') near('g3', f, .7, 1.3); else if (e === 'born') { near('smash', f, .5, .8); puff(f.x, f.y, now); rings.push({ x: f.x, y: f.y, t: now, c: '#c9bfae' }); }
    else if (e === 'call') { near('gate', f, .8, .7); tell('Рыцари, ко мне!', '', 1300); } else if (e === 'block') { api.play('clap', .5, 1.6); rings.push({ x, y, t: now, c: '#5ab4ff' }); }
    else if (e === 'break') { near('smash', f, 1, .6); api.play('boss', .7, .8); shake = 1; spray(f, 30); } else if (e === 'ignite') { api.play('hiss', .9, .6); tell('Мотыльки летят на огонь', '', 1800); } else if (e === 'phase') { shake = 1; api.feel('quake'); near('boom', f, .9, n === 2 ? 1.2 : .8); spray(f, 60); rings.push({ x: f.x, y: f.y, t: now, c: n === 2 ? '#e0e6a0' : '#ff7a2e', big: true }); if (n === 3) { blasts.push({ x: f.x, y: f.y, t: now }); api.play('boss', 1, 1.25); } }
    else if (e === 'gate') { api.play('gate', .9); shake = Math.min(1, shake + .3); tell(q.boss ? 'Решётка открыта' : 'Дверь открыта', q.boss ? 'Там кто-то есть' : trf('Часть {0} из {1}', q.n + 2, run.map.gates.length), 2200); } else if (e === 'shut') { api.play('gate', .9, .7); shake = Math.min(1, shake + .4); }
    else if (e === 'power') { api.play('power', .9); rings.push({ x, y, t: now, c: ACID }); tell(BUFF_NAME[kind], trf('{0} секунд', POWER_MS / 1000), 1700); }
    else if (e === 'key') continue; else if (e === 'reel' && old()) { api.play('power', .8, 1.3); rings.push({ x, y, t: now, c: '#ffc23a' }); tell(trf('Ключ {0} из {1}', n, REELS), n < REELS ? 'Дверь по стрелке. Здоровье +30' : 'Это ключ от зала босса', 2600); }
    else if (e === 'reel') { api.play('reel', .9); rings.push({ x, y, t: now, c: ACID }); tell(trf('Ключ {0} из {1}', n, REELS), n < REELS ? 'Здоровье +30' : 'Зал босса открыт. Идите по стрелке', n < REELS ? 1700 : 3200); }
    else if (e === 'door') setTimeout(() => run && api.play('gate', .9), 350); else if (e === 'boss') { api.play('boss', 1); shake = 1; tell(run.bossName, 'Босс', 2000); } else if (e === 'slam') { api.feel('heavy'); shake = Math.min(1, shake + .7); near('chop', f, .8, .6); rings.push({ x: x ?? f.x, y: y ?? f.y, t: now, c: '#fff', big: x !== undefined }); }
    else if (e === 'aim') near('beep', f, .8, .7); else if (e === 'beam') near('beam', f, .8); else if (e === 'flash') { near('shot_57', f, .5, .5); rings.push({ x: f.x, y: f.y, t: now, c: '#fff', big: true }); }
    else if (e === 'die') { spray(f, f.boss ? 90 : 20); rings.push({ x: f.x, y: f.y, t: now, c: BITS[f.kind][0], big: f.boss }); marks.push({ x: f.x, y: f.y, c: BITS[f.kind][0], r: f.r * 1.5, s: Math.random() * 9 }); if (marks.length > 60) marks.shift(); near(f.kind === 'duck' ? 'quack' : f.kind === 'ghost' ? 'gdie' : f.kind === 'jack' ? 'honk' : 'splat', f, .9, f.kind === 'duck' ? .65 : .8); if (f.boss) { shake = 1; api.play('boss', .8, 1.5); } }
    else if (e === 'lost' || e === 'won') { pad.move = pad.aim = null; const r = run; setTimeout(() => { if (run === r) finish(e === 'won'); }, e === 'won' ? 1700 : 900); }
  }
}
function finish(won) {
  const n = run.no, s = Math.round(run.t / 1000), time = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, acc = shots ? Math.min(100, Math.round(hits / shots * 100)) : 0, was = +api.store.get('maze') || 0; if (won && n > was) api.store.set('maze', n); api.play(won ? 'win' : 'lose');
  const { el, btn } = api, more = won && n < LEVELS.length, o = api.$('mazeover');
  if (!won && old()) { const r = run; o.replaceChildren(el('h2', { textContent: 'Вы пали' }), el('p', { textContent: trf('Ключей найдено: {0} из {1}. Можно продолжить от последней открытой двери.', run.got, REELS) }), btn('Продолжить', () => { r.revive(); for (const k of kit) k.gun.refill(); o.hidden = true; cam.x = r.x; cam.y = r.y; last = performance.now(); }, 'main'), btn('Начать заново', () => start(n)), btn('Выйти', quit)); o.hidden = false; return; }
  o.replaceChildren(el('h2', { textContent: won ? 'Победа!' : 'Вы пали' }), el('p', { textContent: won ? (more ? trf('Сцена {0} пройдена.', n) : 'Все сцены пройдены. Вы звезда.') : trf('Ключ {0} из {1}', run.got, REELS) }), el('p', { textContent: trf('Время {0}, врагов {1}, точность {2}%', time, run.kills, acc) }), more ? btn('Следующая сцена', () => start(n + 1), 'main') : btn(won ? 'Сыграть снова' : 'Начать заново', () => start(n), 'main'), btn('Выйти', quit)); o.hidden = false;
}

// ---------- рисование ----------
const at = (x, y, h = 0) => proj ? proj(x, y, h) : [W / 2 + (x - cam.x) * T, H / 2 + (y - cam.y) * T];
const LIFT = 1.17; // верх стены ближе к глазу, поэтому крупнее
const rise = (x, y, k = LIFT) => proj ? proj(x, y, 0) : [W / 2 + (x - cam.x) * T * k, H / 2 + (y - cam.y) * T * k];
function muzzle() { if (S3) return S3.muzzle(held().dual ? shots % 2 : 0); const w = WEAPONS.indexOf(held()), l = (24 + 3 + (AXIS[w]?.[1] ?? 20) + (w < 4 ? 16 : 0)) / 78, a = run.a, q = held().dual ? (shots % 2 ? .17 : -.17) : .06; return [run.x + Math.cos(a) * l - Math.sin(a) * q, run.y + Math.sin(a) * l + Math.cos(a) * q]; }
function sight() { // многоугольник видимости
  const m = run.map, n = 300, ox = run.x, oy = run.y; poly.length = 0; for (let i = 0; i < n; i++) { const a = i / n * TAU, d = m.ray(ox, oy, a, 13, false) + .55; poly.push(ox + Math.cos(a) * d, oy + Math.sin(a) * d); }
}
function draw(now, dt) {
  if (S3) return draw3(now, dt);
  const m = run.map, s = shake * 5 * u, jx = Math.sin(now * .09) * s, jy = Math.cos(now * .11) * s; g.setTransform(D, 0, 0, D, jx * D, jy * D); g.fillStyle = look.top; g.fillRect(-20, -20, W + 40, H + 40); g.imageSmoothingQuality = 'high'; sight(); zones = [];
  const x0 = Math.max(0, Math.floor(cam.x - W / 2 / T - .3)), x1 = Math.min(m.w - 1, Math.ceil(cam.x + W / 2 / T + .3)), y0 = Math.max(0, Math.floor(cam.y - H / 2 / T - .3)), y1 = Math.min(m.h - 1, Math.ceil(cam.y + H / 2 / T + .3));
  // Пол
  if (old()) K.floor(g, run, T, [x0, x1, y0, y1]); const fl = old() ? null : pic('floor' + run.level.place); if (fl && ready(fl)) { floor ||= g.createPattern(fl, 'repeat'); g.save(); const k = T / 128; g.translate(...at(0, 0)); g.scale(k, k); g.fillStyle = floor; g.fillRect((x0 - 1) * 128, (y0 - 1) * 128, (x1 - x0 + 3) * 128, (y1 - y0 + 3) * 128); g.restore(); }
  for (const q of m.rooms) { const [x, y] = at(q.x + (q.w || 7) / 2, q.y + (q.h || 7) / 2), r = T * (q.w > 7 ? 7.5 : 4); if (x < -r || y < -r || x > W + r || y > H + r) continue; const boss = q === m.boss, c = g.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, `rgba(${boss ? run.level.place === 6 ? '150,80,255' : '255,60,40' : look.lamp},${.20 + .03 * Math.sin(now / 900 + q.i)})`); c.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2); }
  for (const k of marks) { const [x, y] = at(k.x, k.y); g.globalAlpha = .3; g.fillStyle = k.c; for (let i = 0; i < 7; i++) { const a = k.s + i * 2.4, r = k.r * T * (.15 + i * .13); g.beginPath(); g.ellipse(x + Math.cos(a) * r, y + Math.sin(a) * r, T * k.r * (.16 - i * .012), T * k.r * (.12 - i * .009), a, 0, TAU); g.fill(); } } g.globalAlpha = 1;
  // Тени под стенами: мягкая кромка на полу
  g.fillStyle = 'rgba(0,0,0,.34)'; const e = T * .16; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (m.at(x, y) !== WALL && m.at(x, y) !== DOOR) { const [px, py] = at(x, y); if (m.at(x, y - 1) === WALL) g.fillRect(px, py, T, e); if (m.at(x - 1, y) === WALL) g.fillRect(px, py, e, T); if (m.at(x + 1, y) === WALL) g.fillRect(px + T - e * .6, py, e * .6, T); if (m.at(x, y + 1) === WALL) g.fillRect(px, py + T - e * .6, T, e * .6); }
  puddles(now);
  landing(now);
  if (old()) K.decals(g, run, now, T);
  for (const o of run.items) item(o, now);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (m.at(x, y) === PROP) prop(x, y);
  hoops(now);
  const seen = f => Math.hypot(f.x - run.x, f.y - run.y) < 12 && (f.boss || m.clear(run.x, run.y, f.x, f.y, false) || Math.hypot(f.x - run.x, f.y - run.y) < 1.4), vis = run.foes.filter(f => f.kind === 'ghost' || seen(f));
  for (const f of vis) if (f.kind !== 'ghost' && !f.air && !f.fly) foe(f, now);
  for (const p of run.shots) shot(p, now);
  hero(now, dt);
  for (const f of vis) if (f.air || f.fly) foe(f, now); if (run.has('shield') && run.state === 'play') { const [x, y] = at(run.x, run.y); g.strokeStyle = `rgba(90,180,255,${.35 + .5 * run.guard / GUARD})`; g.lineWidth = T * .05; g.beginPath(); g.arc(x, y, T * (.52 + .02 * Math.sin(now / 120)), 0, TAU); g.stroke(); }
  for (const f of vis) if (f.kind === 'ghost' && (f.awake || seen(f))) foe(f, now);
  for (const t of trails) { const k = (now - t.t) / 90; if (k > 1 || k < 0) continue; const [ax, ay] = at(t.x, t.y), [bx, by] = at(t.ex, t.ey), q = k * .7; g.strokeStyle = `rgba(${t.c || '255,232,170'},${.85 * (1 - k)})`; g.lineWidth = t.w * u * 1.3; g.beginPath(); g.moveTo(ax + (bx - ax) * q, ay + (by - ay) * q); g.lineTo(bx, by); g.stroke(); } trails = trails.filter(t => now - t.t < 90);
  bits = bits.filter(b => now - b.t < b.l); const f1 = Math.exp(-dt / 160); for (const b of bits) { b.x += b.vx * dt / 1000; b.y += b.vy * dt / 1000; b.vx *= f1; b.vy *= f1; const [x, y] = at(b.x, b.y), r = b.r * T; g.globalAlpha = Math.min(1, 2 * (1 - (now - b.t) / b.l)); g.fillStyle = b.c; g.save(); g.translate(x, y); g.rotate(b.s + (now - b.t) / 200); g.fillRect(-r, -r * .7, r * 2, r * 1.4); g.restore(); } g.globalAlpha = 1;
  walls(x0, x1, y0, y1); if (old()) K.over(g, run, now, T); if (old()) { K.gates(g, run, T); K.torches(g, run, now, T); } dusk(now); if (old()) K.gates(g, run, T, true); glow(now, vis);
  g.setTransform(D, 0, 0, D, 0, 0); for (const n of nums) { const t = (now - n.t) / 650; if (t > 1) continue; const [x, y] = at(n.x, n.y - t * .5); g.globalAlpha = 1 - t * t; txt(n.good ? n.n : '−' + Math.round(n.n), x, y, 14 + (n.n > 60 ? 5 : 0), n.good ? ACID : WHITE, { w: 900, face: HEAD, align: 'center' }); } g.globalAlpha = 1; nums = nums.filter(n => now - n.t < 650);
  hud(now);
}
function item(o, now) {
  const [x, y] = at(o.x, o.y), b = Math.sin(now / 300 + o.x) * .04;
  if (o.kind === 'reel' && old()) { const c = g.createRadialGradient(x, y, 0, x, y, T); c.addColorStop(0, 'rgba(255,190,60,.55)'); c.addColorStop(1, 'rgba(255,190,60,0)'); g.fillStyle = c; g.fillRect(x - T, y - T, T * 2, T * 2); K.key(g, x, y, T * (.46 + b), Math.sin(now / 500) * .25); return; }
  if (BUFFS.includes(o.kind) || (o.kind === 'kit' && old())) { const c = g.createRadialGradient(x, y, 0, x, y, T * .85), kc = { power: '255,200,60', kit: '255,70,60', rico: '255,140,50', pierce: '220,235,255', shield: '70,160,255', speed: '90,255,130' }[o.kind]; c.addColorStop(0, `rgba(${kc},.5)`); c.addColorStop(1, `rgba(${kc},0)`); g.fillStyle = c; g.fillRect(x - T, y - T, T * 2, T * 2); if (K.medal(g, o.kind, x, y, T * ((o.kind === 'kit' ? .32 : .4) + b))) return; }
  if (o.kind === 'reel') { const im = pic('t_props'), r = T * (.42 + b); const c = g.createRadialGradient(x, y, 0, x, y, T); c.addColorStop(0, 'rgba(214,255,46,.5)'); c.addColorStop(1, 'rgba(214,255,46,0)'); g.fillStyle = c; g.fillRect(x - T, y - T, T * 2, T * 2); if (ready(im)) { g.save(); g.translate(x, y); g.rotate(now / 900); g.drawImage(im, 1440, 0, 160, 160, -r, -r, r * 2, r * 2); g.restore(); } return; }
  if (o.kind === 'power') { const r = T * (.3 + b), q = g.createRadialGradient(x, y, 0, x, y, T * .8); q.addColorStop(0, 'rgba(255,190,60,.6)'); q.addColorStop(1, 'rgba(255,190,60,0)'); g.fillStyle = q; g.fillRect(x - T, y - T, T * 2, T * 2); dot(x, y, r, '#171518', '#ffc23a', T * .045); bolt(x, y, r * .72, '#ffc23a'); return; }
  const r = T * (.24 + b * .5); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - r + 3, y - r * .8 + 4, r * 2, r * 1.6); g.fillStyle = '#f0eee8'; g.fillRect(x - r, y - r * .8, r * 2, r * 1.6); g.fillStyle = '#c9c5bb'; g.fillRect(x - r, y + r * .6, r * 2, r * .2); g.fillStyle = '#2f9e4f'; g.fillRect(x - r * .17, y - r * .55, r * .34, r * 1.05); g.fillRect(x - r * .53, y - r * .2, r * 1.06, r * .34);
}
const bolt = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); for (const [a, b] of [[.2, -1], [-.62, .16], [-.06, .16], [-.22, 1], [.62, -.22], [.06, -.22]]) g.lineTo(x + a * r, y + b * r); g.closePath(); g.fill(); };
function prop(x, y) {
  if (old()) return K.prop(g, run, x, y, run.crates.get(y * run.map.w + x), T);
  const im = pic('t_props'); if (!ready(im)) return; const v = run.map.look[y * run.map.w + x], box = run.crates.get(y * run.map.w + x), i = box && run.level.place !== 1 ? 11 : PROPS[run.level.place][v % 3], hit = box ? Math.max(0, 1 - (run.t - box.hitAt) / 140) : 0, [cx, cy] = at(x + .5, y + .5), [tx, ty] = rise(x + .5, y + .5, 1.045), r = T * (.56 - hit * .035); if (box) { const q = g.createRadialGradient(cx, cy, T * .3, cx, cy, T * .95); q.addColorStop(0, `rgba(214,255,46,${.42 + .16 * Math.sin(run.t / 260 + x)})`); q.addColorStop(1, 'rgba(214,255,46,0)'); g.fillStyle = q; g.fillRect(cx - T, cy - T, T * 2, T * 2); } g.fillStyle = 'rgba(0,0,0,.42)'; g.beginPath(); g.ellipse(cx + T * .05, cy + T * .07, T * .5, T * .5, 0, 0, TAU); g.fill();
  const spin = box ? 0 : (v >> 3) % 4 * Math.PI / 2; for (const [k, d] of [[0, 1], [.5, 1], [1, 0]]) { g.save(); g.translate(cx + (tx - cx) * k, cy + (ty - cy) * k); g.rotate(spin); g.drawImage(im, i * 160, 0, 160, 160, -r, -r, r * 2, r * 2); g.restore(); }
  // Трещины: чем больше повреждён ящик, тем их больше.
  if (box && box.hp < 40) { g.strokeStyle = 'rgba(15,14,16,.8)'; g.lineWidth = T * .028; g.beginPath(); const n = 2 + Math.floor((1 - box.hp / 40) * 6); for (let j = 0; j < n; j++) { const a = v + j * 2.4; g.moveTo(tx, ty); g.lineTo(tx + Math.cos(a) * r * .4, ty + Math.sin(a) * r * .4); g.lineTo(tx + Math.cos(a + .4) * r * .74, ty + Math.sin(a + .4) * r * .74); } g.stroke(); }
}
function walls(x0, x1, y0, y1) {
  const m = run.map, solid = (x, y) => { const v = m.at(x, y); return v === WALL || v === DOOR; }, list = []; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (solid(x, y)) list.push([x, y, Math.max(Math.abs(x + .5 - cam.x), Math.abs(y + .5 - cam.y))]); list.sort((a, b) => b[2] - a[2]);
  const [lr, lg, lb] = look.lit, face = (ax, ay, bx, by, light, door) => { const a = at(ax, ay), b = at(bx, by), c = rise(bx, by), d = rise(ax, ay), q = g.createLinearGradient((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (c[0] + d[0]) / 2, (c[1] + d[1]) / 2), col = door ? [120, 34, 24] : [lr, lg, lb], f = k => `rgb(${col.map(v => v * light * k | 0)})`; q.addColorStop(0, f(.35)); q.addColorStop(.25, f(.62)); q.addColorStop(1, f(1)); g.fillStyle = q; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.lineTo(...d); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 1; g.beginPath(); for (const k of [.34, .67]) { g.moveTo(a[0] + (d[0] - a[0]) * k, a[1] + (d[1] - a[1]) * k); g.lineTo(b[0] + (c[0] - b[0]) * k, b[1] + (c[1] - b[1]) * k); } g.moveTo(...a); g.lineTo(...d); g.stroke(); };
  for (const [x, y] of list) {
    if (old() && m.at(x, y) === DOOR) continue;
    const door = m.at(x, y) === DOOR, open = (a, b) => !solid(x + a, y + b);
    if (open(0, 1) && y + 1 < cam.y) face(x, y + 1, x + 1, y + 1, 1, door); if (open(0, -1) && y > cam.y) face(x, y, x + 1, y, .5, door); if (open(1, 0) && x + 1 < cam.x) face(x + 1, y, x + 1, y + 1, .82, door); if (open(-1, 0) && x > cam.x) face(x, y, x, y + 1, .66, door);
    const [px, py] = rise(x, y), s = T * LIFT; g.fillStyle = door ? '#3a120d' : look.top; g.fillRect(px - .6, py - .6, s + 1.2, s + 1.2); if (old()) K.brick(g, x, y, T, LIFT);
    if (door) { g.save(); g.beginPath(); g.rect(px + s * .08, py + s * .08, s * .84, s * .84); g.clip(); g.fillStyle = ACID; for (let i = -1; i < 4; i++) { g.beginPath(); g.moveTo(px + i * s * .4, py); g.lineTo(px + i * s * .4 + s * .2, py); g.lineTo(px + i * s * .4 - s * .4, py + s); g.lineTo(px + i * s * .4 - s * .6, py + s); g.fill(); } g.restore(); }
    g.strokeStyle = look.edge; g.lineWidth = Math.max(1.5, T * .045); g.beginPath(); if (open(0, 1)) { g.moveTo(px, py + s); g.lineTo(px + s, py + s); } if (open(0, -1)) { g.moveTo(px, py); g.lineTo(px + s, py); } if (open(1, 0)) { g.moveTo(px + s, py); g.lineTo(px + s, py + s); } if (open(-1, 0)) { g.moveTo(px, py); g.lineTo(px, py + s); } g.stroke();
  }
}
/** Темнота: светло только там, куда падает взгляд, ярче всего в луче фонаря. */
function dusk(now) {
  const w = shade.width, h = shade.height, k = 1 / 3, S = (x, y) => { const p = at(x, y); return [p[0] * k, p[1] * k]; }, [cx, cy] = S(run.x, run.y), t = T * k; sg.globalCompositeOperation = 'source-over'; sg.clearRect(0, 0, w, h); sg.fillStyle = `rgba(${look.dark},${S3 ? run.dark ? .55 : .66 : run.dark ? .96 : old() ? .8 : .9})`; sg.fillRect(0, 0, w, h); sg.globalCompositeOperation = 'destination-out';
  if (S3) { sg.fillStyle = '#000'; const hs = [0, .7, 1.4, 2.1]; for (const h of hs) { sg.beginPath(); for (let i = 0; i < poly.length; i += 2) { const p = at(poly[i], poly[i + 1], h); i ? sg.lineTo(p[0] * k, p[1] * k) : sg.moveTo(p[0] * k, p[1] * k); } sg.closePath(); sg.fill(); } g.imageSmoothingEnabled = true; g.drawImage(shade, 0, 0, w * 3, h * 3); return; }
  sg.save(); sg.beginPath(); for (let i = 0; i < poly.length; i += 2) { const p = S(poly[i], poly[i + 1]); i ? sg.lineTo(...p) : sg.moveTo(...p); } sg.closePath(); sg.clip(); const shot = now - shotAt < 70 && !blade() ? .25 : 0;
  if (old()) for (const [x, y, r, a] of [...(run.dark ? [] : run.map.torches.map(o => [o.x, o.y + .4, 3.4, .5])), ...run.fires.map(o => [o.x, o.y, 1.5, .6]), ...run.map.lamps.flatMap(l => run.t < l.on ? [0, 2.6, 5.4, 8.2].map(d => [l.x + Math.cos(l.a) * d, l.y + Math.sin(l.a) * d, 1.6 + d * .26, .75]) : run.dark && run.t >= l.ready ? [[l.x, l.y, 1.7, .55]] : []), ...(run.dark ? [[run.bossFoe.x, run.bossFoe.y, run.bossFoe.kind === 'puppet' ? 2.6 : 4, run.bossFoe.kind === 'puppet' ? .6 : .8]] : [])]) { const [X, Y] = S(x, y), r1 = r * t; if (X < -r1 || Y < -r1 || X > w + r1 || Y > h + r1) continue; const z = sg.createRadialGradient(X, Y, 0, X, Y, r1); z.addColorStop(0, `rgba(0,0,0,${a})`); z.addColorStop(1, 'rgba(0,0,0,0)'); sg.fillStyle = z; sg.fillRect(X - r1, Y - r1, r1 * 2, r1 * 2); }
  const dim = run.dark ? .5 : 1; let q = sg.createRadialGradient(cx, cy, 0, cx, cy, t * 7 * dim); q.addColorStop(0, `rgba(0,0,0,${.86 + shot * .5})`); q.addColorStop(.35, `rgba(0,0,0,${.62 + shot})`); q.addColorStop(1, 'rgba(0,0,0,.12)'); sg.fillStyle = q; sg.fillRect(0, 0, w, h);
  q = sg.createRadialGradient(cx, cy, 0, cx, cy, t * 9); q.addColorStop(0, 'rgba(0,0,0,.9)'); q.addColorStop(.6, 'rgba(0,0,0,.7)'); q.addColorStop(1, 'rgba(0,0,0,0)'); sg.fillStyle = q; for (const a of [.62, .46, .3]) { sg.globalAlpha = .55; sg.beginPath(); sg.moveTo(cx, cy); sg.arc(cx, cy, t * 9, run.a - a, run.a + a); sg.closePath(); sg.fill(); } sg.globalAlpha = 1; sg.restore();
  g.drawImage(shade, 0, 0, w * 3, h * 3);
}
// ---------- объём ----------
function puddles(now) { 
  for (const p of run.puddles) { const [x, y] = at(p.x, p.y), k = Math.min(1, (run.t - p.t) / 220) * Math.min(1, (6000 - run.t + p.t) / 900), R0 = p.r * T; g.globalAlpha = .62 * k; g.fillStyle = GOO[p.c]; g.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU, q = R0 * (.9 + .1 * Math.sin(a * 5 + p.x * 9) + .03 * Math.sin(now / 200 + a * 3)); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); g.globalAlpha = .5 * k; g.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(x + Math.cos(i * 1.9 + p.y) * R0 * .5, y + Math.sin(i * 1.9 + p.y) * R0 * .5, R0 * .09, R0 * .05, .6, 0, TAU); g.fill(); } } g.globalAlpha = 1;
}
function landing(now) { 
  const J = run.bossFoe; if (J.mode === 'leap' && !J.dead) { const [x, y] = at(J.tx, J.ty), k = 1 - Math.max(0, J.until - run.t) / J.span, r = T * (J.r + (J.kind === 'jack' ? 1 : .6)); g.fillStyle = `rgba(224,48,30,${.16 + .22 * k})`; g.strokeStyle = `rgba(255,90,60,${.6 + .3 * Math.sin(now / 45)})`; g.lineWidth = 3 * u; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.arc(x, y, r * k, 0, TAU); g.stroke(); }
}
function hoops(now) { 
  for (const r of rings) { const t = (now - r.t) / 480; if (t > 1) continue; const [x, y] = at(r.x, r.y); g.globalAlpha = (1 - t) * .8; g.strokeStyle = r.c; g.lineWidth = 3 * u * (1 - t) + 1; g.beginPath(); g.arc(x, y, T * (r.big ? 2.6 : 1.1) * (1 - (1 - t) ** 3), 0, TAU); g.stroke(); } g.globalAlpha = 1; rings = rings.filter(r => now - r.t < 480);
}
function rays(now) { const spot = (x, y, r, c, a) => { const [px, py] = at(x, y), q = g.createRadialGradient(px, py, 0, px, py, r * T); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(px - r * T, py - r * T, r * 2 * T, r * 2 * T); };
  const V = run.bossFoe; if (V.mode === 'pull' && !V.dead) { const [ax, ay] = at(V.x, V.y), a = V.a, l = T * 7.2, q = g.createRadialGradient(ax, ay, T * .4, ax, ay, l); q.addColorStop(0, 'rgba(110,255,200,.5)'); q.addColorStop(1, 'rgba(110,255,200,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(ax, ay); g.arc(ax, ay, l, a - .3, a + .3); g.fill(); g.strokeStyle = 'rgba(190,255,230,.55)'; g.lineWidth = 2 * u; for (let i = 0; i < 5; i++) { const k = 1 - ((now / 900 + i / 5) % 1); g.globalAlpha = 1 - k * .8; g.beginPath(); g.arc(ax, ay, T * .7 + k * l * .8, a - .28, a + .28); g.stroke(); } g.globalAlpha = 1; }
  const b = run.bossFoe; if (b && !b.dead && b.kind === 'spider' && (b.mode === 'aim' || b.mode === 'beam')) { const on = b.mode === 'beam', len = on ? b.len || 8 : run.map.ray(b.x, b.y, b.a, 14), sx = b.x + Math.cos(b.a) * .95, sy = b.y + Math.sin(b.a) * .95, [ax, ay] = at(sx, sy), [bx, by] = at(b.x + Math.cos(b.a) * len, b.y + Math.sin(b.a) * len); g.lineCap = 'round'; for (const [lw, c] of on ? [[.62, 'rgba(255,60,30,.25)'], [.34, 'rgba(255,120,60,.6)'], [.13, '#fff3d8']] : [[.05, `rgba(255,60,40,${.4 + .4 * Math.sin(now / 40)})`]]) { g.strokeStyle = c; g.lineWidth = lw * T * (on ? .92 + .1 * Math.sin(now / 23) : 1); g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke(); } if (on) spot(b.x + Math.cos(b.a) * len, b.y + Math.sin(b.a) * len, 1.1, '255,120,50', .7); g.lineCap = 'butt'; }
}
/** Включает объёмную картину: пока она грузится, сцена ждёт. Не вышло: остаётся рисованная. */
async function deepen(r) {
  const id = ++ask3, o = api.$('mazeover'), old3 = document.getElementById('maze3'); old3?.remove(); const c = api.el('canvas', { id: 'maze3' }); cv.before(c); loading = true; box.classList.add('deep');
  o.replaceChildren(api.el('h2', { textContent: trf('Сцена {0}: {1}', r.no, tr(r.level.name)) }), api.el('p', { className: 'wait3', textContent: 'Загружаю комнату…' })); o.hidden = false; let s = null;
  try { const { makeStage } = await import('./tower/maze3.js'); s = await makeStage({ canvas: c, run: r, hero: star(), blade: arms()[0].cls === 'melee', art: pic, medal: (g, k, x, y, q) => K.medal(g, k, x, y, q) }); } catch (e) { console.warn('maze3', e); c.remove(); }
  if (id !== ask3 || run !== r) { s?.drop(); c.remove(); return; } S3 = s; if (!s) box.classList.remove('deep'); size(); if (s) { s.warm(); proj = null; } loading = false; o.hidden = true; last = performance.now(); says.forEach(q => { q.t = last; }); if (document.hidden) pause();
}
function flatten() { ask3++; loading = false; proj = null; if (S3) { S3.drop(); S3 = null; } document.getElementById('maze3')?.remove(); box?.classList.remove('deep'); }
/** Круги, дорожки, лужи и лучи: рисуются сверху вниз на холсте, который лежит на полу. */
function carpet(now) {
  const P = S3.pad, G0 = g, T0 = T, m = run.map; g = P.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, P.size, P.size); proj = P.at; T = P.T; const f1 = Math.floor(run.x), f2 = Math.floor(run.y);
  for (const k of marks) { const [x, y] = at(k.x, k.y); g.globalAlpha = .34; g.fillStyle = '#16080a'; for (let i = 0; i < 7; i++) { const a = k.s + i * 2.4, r = k.r * T * (.15 + i * .13); g.beginPath(); g.ellipse(x + Math.cos(a) * r, y + Math.sin(a) * r, T * k.r * (.2 - i * .012), T * k.r * (.15 - i * .009), a, 0, TAU); g.fill(); } } g.globalAlpha = 1;
  puddles(now); landing(now); if (old()) K.decals(g, run, now, T); hoops(now); g.globalCompositeOperation = 'lighter'; rays(now); g.globalCompositeOperation = 'source-over';
  if (run.has('shield') && run.state === 'play') { const [x, y] = at(run.x, run.y); g.strokeStyle = `rgba(90,180,255,${.35 + .5 * run.guard / GUARD})`; g.lineWidth = T * .06; g.beginPath(); g.arc(x, y, T * (.62 + .03 * Math.sin(now / 120)), 0, TAU); g.stroke(); }
  g = G0; T = T0;
}
function draw3(now, dt) {
  const m = run.map; sight(); zones = []; const seen = f => Math.hypot(f.x - run.x, f.y - run.y) < 13 && (f.boss || m.clear(run.x, run.y, f.x, f.y, false) || Math.hypot(f.x - run.x, f.y - run.y) < 1.8);
  S3.fx = Math.round(run.x * 4) / 4; S3.fy = Math.round(run.y * 4) / 4; carpet(now); for (const t of trails) if (!t.on && now >= t.t) { t.on = 1; S3.trail(t); } trails = trails.filter(t => !t.on);
  S3.draw(now, dt / 1000, { slot, reload: gun().reloading ? gun().progress(now) : 0, firing: !blade() && now - shotAt < 420, focus: [cam.x, cam.y], shake, seen });
  proj = S3.project; T = S3.unit(); g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); if (old()) K.over(g, run, now, T); dusk(now); bits = []; blasts = [];
  for (const f of run.foes) if (!f.dead && !f.boss && f.awake && !f.veil && f.hp < f.max && seen(f)) { const [x, y] = at(f.x, f.y, 2.35), w = 34 * u, h = 4 * u; g.fillStyle = 'rgba(0,0,0,.65)'; g.fillRect(x - w / 2, y, w, h); g.fillStyle = f.kind === 'double' ? '#a060ff' : RED; g.fillRect(x - w / 2, y, w * f.hp / f.max, h); }
  for (const n of nums) { const t = (now - n.t) / 700; if (t > 1) continue; const [x, y] = at(n.x, n.y, 1.7 + t * .9); g.globalAlpha = 1 - t * t; txt(n.good ? n.n : String(Math.round(n.n)), x, y, 15 + (n.n > 60 ? 6 : 0), n.good ? ACID : WHITE, { w: 900, face: HEAD, align: 'center' }); } g.globalAlpha = 1; nums = nums.filter(n => now - n.t < 700); hud(now);
}
/** То, что светится само: огонь, глаза призраков, луч, стрелки. */
function glow(now, vis) {
  g.globalCompositeOperation = 'lighter';
  const spot = (x, y, r, c, a) => { const [px, py] = at(x, y), q = g.createRadialGradient(px, py, 0, px, py, r * T); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(px - r * T, py - r * T, r * 2 * T, r * 2 * T); };
  if (old()) K.glow(run, vis, now, spot);
  if (gun().heat > .45 && !blade()) { const [x, y] = muzzle(); spot(x, y, .4, '255,70,30', (gun().heat - .45) * 1.1); }
  const t = now - shotAt; if (t < 60 && !blade()) { const [x, y] = muzzle(); spot(x, y, .9, '255,190,90', .9 * (1 - t / 60)); spot(run.x, run.y, 3.4, '255,170,80', .28 * (1 - t / 60)); const [px, py] = at(x, y); g.save(); g.translate(px, py); g.rotate(run.a); g.fillStyle = '#fff0c0'; const s = T * (.16 + held().cal.damage * held().pellets / 420); g.beginPath(); g.moveTo(-s * .3, 0); g.lineTo(s * .2, -s * .45); g.lineTo(s * 1.7, 0); g.lineTo(s * .2, s * .45); g.fill(); g.restore(); }
  for (const f of vis) if (f.kind === 'ghost' && !f.dead) spot(f.x, f.y, .8, '110,210,255', .28); for (const p of run.shots) { if (p.kind === 'toast') spot(p.x, p.y, .4, '255,140,50', .35); else if (p.kind === 'plasma') spot(p.x, p.y, .45, '255,110,235', .5); else if (p.kind === 'rocket') spot(p.x - Math.cos(p.a) * .25, p.y - Math.sin(p.a) * .25, .5, '255,160,60', .7); }
  for (const f of vis) if (f.kind === 'bomb' && !f.dead) spot(f.x - Math.cos(f.a) * .26, f.y - Math.sin(f.a) * .26, .45, '255,170,60', .55 + .3 * Math.sin(now / 40 + f.id));
  for (const q of blasts) { const k = (now - q.t) / 330; if (k < 1) { spot(q.x, q.y, 1.1 + k * 1.5, '255,170,70', 1 - k); spot(q.x, q.y, .7 + k * .5, '255,245,210', 1 - k); } } blasts = blasts.filter(q => now - q.t < 330);
  rays(now);
  g.globalCompositeOperation = 'source-over';
}
function shot(p, now) { const [x, y] = at(p.x, p.y); g.save(); g.translate(x, y); if (p.kind === 'dark') { g.rotate(p.a); g.fillStyle = '#0f0b1a'; g.strokeStyle = '#9a5cff'; g.lineWidth = T * .03; g.beginPath(); g.ellipse(0, 0, T * .17, T * .09, 0, 0, TAU); g.fill(); g.stroke(); return g.restore(); } if (p.kind === 'glint') { g.rotate(p.a); g.fillStyle = '#eaf6ff'; g.fillRect(-T * .16, -T * .035, T * .32, T * .07); return g.restore(); } if (p.kind === 'card') { g.rotate(now / 60 + p.a); g.fillStyle = '#f6f3ea'; g.strokeStyle = '#1c1820'; g.lineWidth = T * .02; g.beginPath(); g.rect(-T * .1, -T * .14, T * .2, T * .28); g.fill(); g.stroke(); g.fillStyle = '#c9302a'; g.beginPath(); g.moveTo(0, -T * .07); g.lineTo(T * .05, 0); g.lineTo(0, T * .07); g.lineTo(-T * .05, 0); g.fill(); return g.restore(); } if (p.kind === 'hat') { shadow(0, T * .16, T * .2); g.rotate(now / 70); K.hat(g, T * .3); return g.restore(); } if (p.kind === 'wax' || p.kind === 'spark') { g.rotate(p.a); const r = T * (p.kind === 'wax' ? .11 : .14); g.fillStyle = '#e2481a'; g.beginPath(); g.moveTo(r, 0); g.quadraticCurveTo(0, -r * 1.2, -r * 2.6, Math.sin(now / 40) * r * .5); g.quadraticCurveTo(0, r * 1.2, r, 0); g.fill(); dot(0, 0, r * .72, '#ff9a2e'); dot(r * .1, 0, r * .4, '#fff0b8'); return g.restore(); } if (p.kind === 'chip') { g.rotate(p.a + now / 80); const r = T * .11; g.fillStyle = '#6e6a60'; g.strokeStyle = '#2b2925'; g.lineWidth = T * .02; g.beginPath(); g.moveTo(-r, -r * .5); g.lineTo(r * .3, -r); g.lineTo(r, r * .2); g.lineTo(-r * .2, r); g.closePath(); g.fill(); g.stroke(); return g.restore(); } if (p.kind === 'toast') { g.rotate(now / 90); const r = T * p.r * 1.35, im = pic('t_props'); if (ready(im)) g.drawImage(im, 1600, 0, 160, 160, -r, -r, r * 2, r * 2); } else if (p.kind === 'ball') { shadow(0, T * .06, T * .2); dot(0, 0, T * .2, '#25262c'); dot(-T * .06, -T * .07, T * .06, 'rgba(255,255,255,.35)'); } else if (p.kind === 'juggle') { const c = ['#e03a2a', '#ffd23a', '#3a7bd5'][Math.floor(p.t / 175) % 3]; dot(0, 0, T * .15, c, 'rgba(255,255,255,.75)', T * .035); dot(-T * .04, -T * .05, T * .035, 'rgba(255,255,255,.7)'); } else if (p.kind === 'starlet') { g.rotate(now / 110); const r = T * .17; g.fillStyle = '#ffcf4a'; g.strokeStyle = '#a8481c'; g.lineWidth = T * .03; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, q = i % 2 ? r * .45 : r; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fill(); g.stroke(); }
  else if (p.kind === 'goo') { dot(0, 0, T * .15, GOO[Math.abs(Math.round(p.a * 3)) % 5]); dot(-T * .04, -T * .05, T * .04, 'rgba(255,255,255,.7)'); } else if (p.kind === 'plasma') { dot(0, 0, T * .15, '#ff6be8'); dot(0, 0, T * .08, '#eafff7'); }
  else if (p.kind === 'slug') { g.rotate(p.a); g.fillStyle = '#ffe2a0'; g.fillRect(-T * .15, -T * .03, T * .26, T * .06); } else if (p.kind === 'pill') { g.rotate(p.a + now / 130); const r = T * .085; dot(-T * .07, 0, r, '#f4f4f0'); g.fillStyle = '#f4f4f0'; g.fillRect(-T * .07, -r, T * .07, r * 2); dot(T * .07, 0, r, '#2fc46a'); g.fillStyle = '#2fc46a'; g.fillRect(0, -r, T * .07, r * 2); }
  else if (p.kind === 'rocket') { g.rotate(p.a); g.fillStyle = '#c9ccd2'; g.fillRect(-T * .16, -T * .06, T * .26, T * .12); g.fillStyle = RED; g.beginPath(); g.moveTo(T * .1, -T * .06); g.lineTo(T * .21, 0); g.lineTo(T * .1, T * .06); g.fill(); g.fillRect(-T * .18, -T * .11, T * .07, T * .22); g.fillStyle = '#ffd27a'; g.beginPath(); g.moveTo(-T * .17, -T * .05); g.lineTo(-T * (.3 + .08 * Math.sin(now / 20)), 0); g.lineTo(-T * .17, T * .05); g.fill(); }
  else if (p.kind === 'shard') { g.rotate(p.a + now / 70); g.fillStyle = '#4a4b52'; g.fillRect(-T * .08, -T * .05, T * .16, T * .1); g.fillStyle = '#ff9a3a'; g.fillRect(-T * .03, -T * .05, T * .06, T * .1); } else { g.rotate(p.a); g.strokeStyle = '#f2e3a8'; g.lineWidth = T * .045; g.beginPath(); g.moveTo(-T * .15, 0); g.lineTo(T * .13, 0); g.stroke(); } g.restore(); }
function shadow(x, y, r) { g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(x + r * .1, y + r * .16, r, r, 0, 0, TAU); g.fill(); }
function foe(f, now) {
  const [x, y] = at(f.x, f.y), die = f.dead ? Math.min(1, (run.t - f.dead) / (f.boss ? 700 : 260)) : 0, lit = !f.dead && !f.boss && run.t - f.hitAt < 70, sz = f.size; if (die >= 1) return;
  if (f.kind === 'double') return double(f, now, x, y, die);
  if (inCastle(run, f)) { K.foe(g, run, f, now, T, die, lit); if (!f.dead && !f.boss && !f.owner && f.awake && f.hp < f.max) { const w = T * .6, h = Math.max(3, T * .06); g.fillStyle = 'rgba(0,0,0,.65)'; g.fillRect(x - w / 2, y - T * .74 * sz, w, h); g.fillStyle = RED; g.fillRect(x - w / 2, y - T * .74 * sz, w * f.hp / f.max, h); } return; }
  if (f.kind !== 'ghost') { g.globalAlpha = (1 - die) * (f.air ? .5 : 1); shadow(x, y, T * (f.kind === 'spider' ? .42 : .34) * sz); }
  g.save(); g.translate(x, y - (f.air || 0) * T * .5); if (f.mode === 'spin') g.rotate(now / 48); else if (f.kind !== 'jack' && f.kind !== 'ufo') g.rotate(f.a + Math.PI / 2 + (f.kind === 'star' && f.mode === 'rest' ? Math.sin(now / 90) * .25 : 0)); else if (f.mode === 'open') g.rotate(Math.sin(now / 160) * .12); g.globalAlpha = (1 - die) * (f.kind === 'ghost' ? .82 : 1);
  const wind = f.mode === 'wind', jolt = f.boss && run.t - f.hitAt < 60 ? .97 : 1, fuse = f.mode === 'fuse', k = sz * jolt * (1 + (f.air || 0) * .55) * (fuse ? 1 + .16 * Math.abs(Math.sin(now / 50)) : 1) * (1 + die * .5) * (wind ? 1 + .05 * Math.sin(now / 22) : 1); g.scale(k * (wind ? 1.08 : 1), k * (wind ? .9 : f.mode === 'rush' ? 1.12 : 1));
  if (f.kind === 'zombie') body('zombie', T / 78, f.walk, 0, now + f.id * 400, lit);
  else if (f.kind in BOSS_ROW && (f.boss || f.kind === 'slime')) {
    const r = T * .56, slow = Math.floor(now / 110 + f.id) % 8, fr = f.kind === 'jack' ? (f.mode === 'open' ? 4 + Math.floor(now / 90) % 4 : Math.floor(now / 140) % 4) : f.kind === 'star' || f.kind === 'slime' || f.kind === 'ufo' ? slow : Math.floor((f.mode === 'gun' ? now / 60 : f.walk * 5)) % 8, im = pic('t_bosses'); if (f.kind === 'slime' && !f.air) { const q = Math.sin(now / 170 + f.id) * .05; g.scale(1 + q, 1 - q); } if (ready(im)) g.drawImage(im, fr * 300, BOSS_ROW[f.kind] * 300, 300, 300, -r, -r, r * 2, r * 2); }
  else if (f.kind === 'spider') { const im = lit ? flash('t_spider') : pic('t_spider'), r = T * .78; if (ready(pic('t_spider'))) g.drawImage(im, (Math.floor(f.walk * 5) % 8) * 300, 0, 300, 300, -r, -r, r * 2, r * 2); }
  else {
    const im = lit || (f.mode === 'fuse' && Math.floor(now / 70) % 2) ? flash('t_foes') : pic('t_foes'), r = T * (f.kind === 'crab' ? .53 : f.kind === 'bomb' ? .42 : .47), fr = Math.floor(f.kind === 'ghost' ? now / 110 + f.id : f.walk * 5) % 8; if (f.kind !== 'ghost') g.rotate(Math.sin(f.walk * 5 / 8 * TAU) * .07); if (ready(pic('t_foes'))) g.drawImage(im, fr * 200, ROWS[f.kind] * 200, 200, 200, -r, -r, r * 2, r * 2);
    if (f.kind === 'ghost') for (const q of [-1, 1]) { g.fillStyle = '#0a1a24'; g.beginPath(); g.ellipse(q * T * .062, -T * .12, T * .042, T * .066, q * .2, 0, TAU); g.fill(); g.fillStyle = '#7df0ff'; g.beginPath(); g.arc(q * T * .058, -T * .145, T * .021, 0, TAU); g.fill(); }
  }
  g.restore(); g.globalAlpha = 1;
  if (!f.dead && !f.boss && f.hp < f.max) { const w = T * .55, h = Math.max(3, T * .06); g.fillStyle = 'rgba(0,0,0,.65)'; g.fillRect(x - w / 2, y - T * .56 * sz, w, h); g.fillStyle = RED; g.fillRect(x - w / 2, y - T * .56 * sz, w * f.hp / f.max, h); }
}
/** Твоя тень: тот же персонаж и то же оружие, только чернильные. */
const inks = {};
function ink(n) { const im = pic(n); if (!ready(im)) return im; if (!inks[n]) { const c = inks[n] = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(20,12,44,.84)'; x.fillRect(0, 0, c.width, c.height); } return inks[n]; }
function double(f, now, x, y, die) {
  const k = T / 78, kind = who(), w = kit[0].w, i = WEAPONS.indexOf(w), bl = w.cls === 'melee', since = run.t - (f.shotAt || -1e6), rec = since < 110 ? (1 - since / 110) * 4 : 0; shadow(x, y, T * .34); g.save(); g.translate(x, y); g.rotate(f.a + Math.PI / 2); g.globalAlpha = (1 - die) * .95;
  const cut = run.t - (f.cutAt || -1e6), arms = bl ? { r: [[17, -1], [21, -12], [cut < 260 ? 20 - cut / 8 : 10, -34]], l: [[-17, -1], [-21, -13], [-12, -24]], gun: () => { const ic = kit[0].ic; if (!ready(ic)) return; g.save(); g.translate((cut < 260 ? 20 - cut / 8 : 10) * k, -34 * k); g.rotate(-Math.PI / 2 + 2.4 + (cut < 260 ? 1.4 - cut / 95 : 0)); const l = 62 * k, h = l * ic.naturalHeight / ic.naturalWidth; g.globalAlpha *= .9; g.drawImage(ink('icon_' + w.id), -l * .86, -h * .26, l, h); g.restore(); } } : { r: [[17, -1], [21, -13], [w.dual ? 14 : 6, -18 + rec]], l: [[-17, -1], [w.dual ? -22 : -20, w.dual ? -13 : -17], [w.dual ? -14 : 1, w.dual ? -18 + rec : -38 + rec]], gun: () => { const im = ink('t_guns'), [z0, z1] = AXIS[i], c = (z0 + z1) / 2, h = 120 * k * 1.06; if (!ready(pic('t_guns'))) return; for (const q of w.dual ? [-13.5, 13.5] : [4]) g.drawImage(im, i * 48, 0, 48, 300, q * k - h * .1, (-24 + rec) * k - (c + 2) * k * 1.06 - h / 2, h * .2, h); } };
  const a = 't_' + kind, b = 's_' + kind, pa = pics[a], pb = pics[b]; if (ready(pic(a)) && ready(pic(b))) { pics[a] = ink(a); pics[b] = ink(b); for (const n of [a, b]) Object.assign(pics[n], { complete: true, naturalWidth: pics[n].width, naturalHeight: pics[n].height }); body(kind, k, f.walk, 0, now, false, arms); pics[a] = pa; pics[b] = pb; }
  g.restore(); g.globalAlpha = 1; if (!f.dead) { const W0 = T * .8, h = Math.max(3, T * .07); g.fillStyle = 'rgba(0,0,0,.65)'; g.fillRect(x - W0 / 2, y - T * .72, W0, h); g.fillStyle = '#a060ff'; g.fillRect(x - W0 / 2, y - T * .72, W0 * f.hp / f.max, h); }
}
/** Человек сверху: ступни, руки, плечи, голова. Координаты в сантиметрах, вперёд это вверх. */
function body(kind, k, walk, step, now, lit, arms) {
  const im = lit ? flash('t_' + kind) : pic('t_' + kind), ls = lit ? flash('s_' + kind) : pic('s_' + kind); if (!ready(pic('t_' + kind))) return; const s = Math.sin(walk * 5.2), hold = arms || null;
  g.save(); g.rotate(step); for (const q of [-1, 1]) { const y = q * s * 13; g.save(); g.translate(q * 9 * k, y * k); if (q < 0) g.scale(-1, 1); g.drawImage(im, 340, 0, 120, 160, -18 * k, -32 * k, 36 * k, 48 * k); g.restore(); } g.restore();
  const L = ready(pic('s_' + kind)), arm = (n, a, b, w, f) => L && limb(g, ls, n, 1, { x: a[0] * k, y: a[1] * k }, { x: b[0] * k, y: b[1] * k }, k * w, f), sway = Math.sin(now / 380) * 4;
  const A = hold || { r: [[17, -1], [17, -20], [12 + sway * .6, -36 - s * 3]], l: [[-17, -1], [-17, -20], [-12 + sway * .6, -36 + s * 3]] };
  for (const [q, f] of [[A.l, 1], [A.r, 0]]) { arm(0, q[0], q[1], .92, f); arm(1, q[1], q[2], .92, f); } if (hold) hold.gun();
  g.save(); g.rotate(s * .05); g.drawImage(im, 160, 0, 180, 180, -34 * k, -34 * k, 68 * k, 68 * k); g.restore(); const h = 28 * k * 1.06; g.drawImage(im, 0, 0, 160, 160, -h, -h - 3 * k, h * 2, h * 2);
}
function hero(now, dt) {
  const [x, y] = at(run.x, run.y), k = T / 78, w = held(), i = WEAPONS.indexOf(w), pistol = w.cls === 'pistol', kind = who(), since = now - shotAt, rec = since < 110 && !blade() ? (1 - since / 110) * (3 + w.cal.damage * w.pellets / 12) : 0, step = Math.hypot(run.vx, run.vy) > .3 ? wrap(Math.atan2(run.vy, run.vx) - run.a) : 0; shadow(x, y, T * .33);
  g.save(); g.translate(x, y); g.rotate(run.a + Math.PI / 2); if (run.state === 'lost') g.globalAlpha = Math.max(.25, 1 - (run.t - run.hurtAt) / 900); const pr = gun().reloading ? Math.sin(gun().progress(now) * Math.PI) : 0, sw = now - swapAt < 280 ? 1 - (now - swapAt) / 280 : 0;
  let arms;
  if (blade()) { const t = Math.min(1, (now - swingAt) / (w.swing * .41)), a = t < 1 ? 1.5 - 3 * (1 - (1 - t) ** 3) : .75, hx = 8 + Math.sin(a) * 24, hy = -8 - Math.cos(a) * 24; arms = { r: [[17, -1], [21, -12], [hx, hy]], l: [[-17, -1], [-21, -13], [-12, -24]], gun: () => { const ic = kit[slot].ic; if (!ready(ic)) return; g.save(); g.translate(hx * k, hy * k); g.rotate(a + Math.PI / 2); const l = 62 * k, h = l * ic.naturalHeight / ic.naturalWidth; g.drawImage(ic, -l * .86, -h * (w.id === 'k2' ? .257 : .32), l, h); g.restore(); if (t < 1) { g.globalAlpha = .5 * (1 - t); g.strokeStyle = '#fff'; g.lineWidth = 9 * k; g.beginPath(); g.arc(8 * k, -8 * k, 66 * k, -Math.PI / 2 + a - .1, -Math.PI / 2 + 1.5); g.stroke(); g.globalAlpha = 1; } } }; }
  else { const [z0, z1] = AXIS[i], c = (z0 + z1) / 2, back = rec + sw * 14 + pr * 4, gy = (pistol ? -40 : -24) + back, sc = pistol ? 1.35 : 1.06, fore = pistol ? 3 : Math.min(26, z1 * .55); arms = w.dual ? { r: [[17, -1], [22, -13], [14, gy + (shots % 2 ? 0 : -rec) + 6]], l: [[-17, -1], [-22, -13], [-14, gy + (shots % 2 ? -rec : 0) + 6]], gun: () => { const im = pic('t_guns'); if (!ready(im)) return; const h = 120 * k * 1.2, yy = -(c + 2) * k * 1.2; for (const q of [-1, 1]) { g.save(); g.translate(q * 13.5 * k, (gy - (q > 0 === shots % 2 > 0 ? 0 : rec)) * k); g.rotate(q * (-pr * .5 - sw * .8)); g.drawImage(im, i * 48, ['', 'gold', 'tiger'].indexOf(api.skin()) * 300, 48, 300, -h * .1, yy - h / 2, h * .2, h); g.restore(); } } } : { r: [[17, -1], [21, -13], [pistol ? 5 : 6, gy + 6]], l: [[-17, -1], [-20, -17], [pistol ? 0 : 1 - pr * 8, gy - fore + 6 + pr * 16]], gun: () => { const im = pic('t_guns'); if (!ready(im)) return; g.save(); g.translate(4 * k, gy * k); g.rotate(-pr * .35 - sw * .8); const h = 120 * k * sc, yy = -(c + 2) * k * sc; g.drawImage(im, i * 48, ['', 'gold', 'tiger'].indexOf(api.skin()) * 300, 48, 300, -h * .08 * 1.25, yy - h / 2, h * .16 * 1.25, h); g.restore(); } }; }
  body(kind, k, run.walk, step, now, run.t - run.hurtAt < 70 && run.hurtAt > 0, arms); g.restore(); g.globalAlpha = 1;
}
function txt(s, x, y, px, color, { w = 600, face = SANS, align = 'left', shade: sh = true } = {}) { s = tr(s); g.font = `${w} ${px * u}px ${face}`; g.textAlign = align; if (sh) { g.fillStyle = 'rgba(0,0,0,.55)'; g.fillText(s, x + 1, y + 1.4 * u); } g.fillStyle = color; g.fillText(s, x, y); return g.measureText(s).width; }
const chip = (x, y, w, h, c) => { const q = Math.min(8 * u, h * .28); g.fillStyle = c; g.beginPath(); g.moveTo(x + q, y); g.lineTo(x + w, y); g.lineTo(x + w, y + h - q); g.lineTo(x + w - q, y + h); g.lineTo(x, y + h); g.lineTo(x, y + q); g.fill(); };
const dot = (x, y, r, fill, line, lw) => { g.beginPath(); g.arc(x, y, r, 0, TAU); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = lw; g.stroke(); } };
function hud(now) {
  const [sT, sR, sB, sL] = safe, L = sL + 12 * u, Rr = W - sR - 12 * u, Tp = sT + 12 * u, Bt = H - Math.max(sB, 10 * u), hurt = run.t - run.hurtAt; let q = g.createLinearGradient(0, 0, 0, sT + 84 * u); q.addColorStop(0, 'rgba(0,0,0,.6)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, W, sT + 84 * u);
  if ((run.hurtAt > 0 && hurt < 420) || run.hp <= 25) { const a = run.hurtAt > 0 && hurt < 420 ? .75 * (1 - hurt / 420) : 0, b = Math.max(a, run.hp <= 25 ? .28 + .12 * Math.sin(now / 220) : 0); q = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .32, W / 2, H / 2, Math.hypot(W, H) * .56); q.addColorStop(0, 'rgba(224,48,30,0)'); q.addColorStop(1, `rgba(224,48,30,${b})`); g.fillStyle = q; g.fillRect(0, 0, W, H); }
  // Здоровье и плёнки
  const bw = 112 * u, bh = 15 * u; chip(L, Tp, bw, bh, 'rgba(0,0,0,.6)'); g.save(); g.beginPath(); g.rect(L, Tp, bw * run.hp / run.full, bh); g.clip(); chip(L, Tp, bw, bh, run.hp <= 25 ? RED : ACID); g.restore(); txt(String(run.hp), L + bw + 7 * u, Tp + 13 * u, 15, WHITE, { w: 900, face: HEAD });
  const im = pic('t_props'); for (let i = 0; i < REELS; i++) { const x = L + 11 * u + i * 26 * u, y = Tp + 32 * u, r = 11 * u; g.globalAlpha = i < run.got ? 1 : .28; if (old() || S3) K.key(g, x, y, r * 1.15); else if (ready(im)) g.drawImage(im, 1440, 0, 160, 160, x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; }
  if (run.fury >= 1.01) txt(trf('Урон +{0}%', pct(run.fury)), L + bw + 38 * u, Tp + 13 * u, 11, RED, { w: 900, face: HEAD });
  { let x = L + 94 * u; const y = Tp + 32 * u; for (const b of BUFFS) if (run.has(b)) { const k = b === 'shield' ? Math.min(run.guard / GUARD, (run.buff[b] - run.t) / POWER_MS) : (run.buff[b] - run.t) / POWER_MS; K.medal(g, b, x, y, 11 * u); g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 3 * u; g.beginPath(); g.arc(x, y, 12.5 * u, 0, TAU); g.stroke(); g.strokeStyle = ACID; g.beginPath(); g.arc(x, y, 12.5 * u, -Math.PI / 2, -Math.PI / 2 + TAU * k); g.stroke(); x += 31 * u; } }
  map(Rr, Tp + 34 * u, now); const ex = Rr - 13 * u, ey = Tp + 9 * u; dot(ex, ey, 14 * u, 'rgba(0,0,0,.45)'); g.strokeStyle = WHITE; g.lineWidth = 2 * u; g.beginPath(); g.lineWidth = 3 * u; for (const d of [-1, 1]) { g.moveTo(ex + 3.2 * u * d, ey - 5.5 * u); g.lineTo(ex + 3.2 * u * d, ey + 5.5 * u); } g.stroke(); zones.push({ x: ex, y: ey, w: 24 * u, h: 22 * u, act: pause });
  const b = run.bossFoe; if (b.awake && !b.dead) { const land = W > H, w = land ? Math.min(W * .4, 300 * u) : Rr - L - 84 * u, x = land ? W / 2 - w / 2 : L, y = Tp + (land ? 22 : 70) * u; txt(run.bossName, x + w / 2, y - 5 * u, 13, WHITE, { w: 900, face: HEAD, align: 'center' }); chip(x, y, w, 9 * u, 'rgba(0,0,0,.65)'); g.save(); g.beginPath(); g.rect(x, y, w * Math.max(0, b.hp) / b.max, 9 * u); g.clip(); chip(x, y, w, 9 * u, RED); g.restore(); }
  if (run.state !== 'play') return says.length = 0; const go = run.goal();
  if (go && (go.gate || (go.boss ? run.room(run.x, run.y) !== run.map.boss : run.t - run.progressAt > (old() ? 25000 : 14000)))) { const a = Math.atan2(go.y - run.y, go.x - run.x), d = Math.hypot(go.x - run.x, go.y - run.y); if (d > 2.5) { const [x, y] = at(run.x, run.y), r = T * 1.25 + Math.sin(now / 200) * 3 * u; g.save(); g.translate(x + Math.cos(a) * r, y + Math.sin(a) * r); g.rotate(a); g.fillStyle = ACID; g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 2 * u; g.beginPath(); g.moveTo(11 * u, 0); g.lineTo(-7 * u, -9 * u); g.lineTo(-3 * u, 0); g.lineTo(-7 * u, 9 * u); g.closePath(); g.stroke(); g.fill(); g.restore(); } }
  for (const s of says) { const t = now - s.t; if (t > s.ms) { says = []; break; } const a = Math.min(1, t / 160, (s.ms - t) / 260), y = H * (W > H ? .27 : .25); g.globalAlpha = a; g.font = `900 ${20 * u}px ${HEAD}`; const w = Math.min(W - 24 * u, g.measureText(s.a).width + 34 * u); chip(W / 2 - w / 2, y - 23 * u, w, 33 * u, ACID); g.fillStyle = '#141315'; g.textAlign = 'center'; g.fillText(s.a, W / 2, y, W - 44 * u); if (s.b) txt(s.b, W / 2, y + 29 * u, 14, WHITE, { align: 'center' }); g.globalAlpha = 1; }
  sticks(now); slots(now, L, Rr, Bt);
}
function sticks(now) {
  const h = home(), r = R(), m = pad.move, a = pad.aim, touch = (FINGERS && !pad.mouse) || m || a; if (!touch) return; const knob = (s, x, y) => { if (!s) return [x, y]; const dx = s.x - s.x0, dy = s.y - s.y0, d = Math.hypot(dx, dy) || 1, q = Math.min(1, r / d); return [s.x0 + dx * q, s.y0 + dy * q]; };
  let [x, y] = m ? [m.x0, m.y0] : [h.mx, h.y]; dot(x, y, r, 'rgba(0,0,0,.28)', `rgba(246,244,238,${m ? .7 : .4})`, 2 * u); dot(...knob(m, x, y), r * .46, `rgba(246,244,238,${m ? .9 : .5})`);
  [x, y] = a ? [a.x0, a.y0] : [h.ax, h.y]; dot(x, y, r, 'rgba(0,0,0,.28)', `rgba(246,244,238,${a ? .8 : .5})`, 2.4 * u); dot(...knob(a, x, y), r * (a ? .44 : .54), a ? '#c3230f' : RED); if (!a && run.t < 9000 && run.no === 1) { txt('Бежать', h.mx, h.y - r - 9 * u, 12, WHITE, { align: 'center' }); txt('Стрелять', h.ax, h.y - r - 9 * u, 12, WHITE, { align: 'center' }); }
}
const ICON3 = { kon: 'wsho', lulu: 'wsmg', vik: 'waxe', zuza: 'wsni', vados: 'wvad', sancho: 'wrif' }; // значки сняты с моделей оружия
function slots(now, L, Rr, Bt) {
  const land = W > H, w = 58 * u, h = 34 * u, gap = 5 * u, n = kit.length, w0 = held(), gn = gun(), h0 = home(), y = land ? Bt - h : h0.y - R() - 24 * u - h, x = land ? W / 2 - (w * n + gap * (n - 1)) / 2 : Rr - w;
  kit.forEach((k, i) => { const px = land ? x + i * (w + gap) : x, py = land ? y : y - (n - 1 - i) * (h + gap), on = i === slot, ic = S3 ? pic('i3_' + (i ? star() === 'sancho' ? 'twin' : 'pist' : ICON3[star()] || 'wrif')) : k.ic; chip(px, py, w, h, on ? ACID : 'rgba(220,217,208,.72)'); if (ready(ic)) { const s = Math.min((w - 8 * u) / ic.naturalWidth, (h - 7 * u) / ic.naturalHeight); g.drawImage(ic, px + w / 2 - ic.naturalWidth * s / 2, py + h / 2 - ic.naturalHeight * s / 2, ic.naturalWidth * s, ic.naturalHeight * s); } zones.push({ x: px + w / 2, y: py + h / 2, w: w / 2 + 3 * u, h: h / 2 + gap / 2, act: () => take(i) }); });
  if (blade()) return; const ax = land ? x - 14 * u : L, ay = land ? Bt - 9 * u : y + h, low = gn.ammo <= gn.w.mag / 5, al = land ? 'right' : 'left'; // патроны: нажал и перезарядил
  if (gn.w.heat && gn.heat > .02 && !gn.reloading) { const bw = 74 * u, c = gn.over ? (Math.floor(now / 140) % 2 ? '#ff3b26' : '#ff8a5c') : gn.heat > .7 ? '#ff6a2e' : '#ffc53d'; chip(land ? ax - bw : ax, ay - 43 * u, bw, 6 * u, 'rgba(0,0,0,.6)'); g.save(); g.beginPath(); g.rect(land ? ax - bw : ax, ay - 43 * u, bw * gn.heat, 6 * u); g.clip(); chip(land ? ax - bw : ax, ay - 43 * u, bw, 6 * u, c); g.restore(); if (gn.over) txt('Перегрев', ax, ay - 48 * u, 12, '#ff8a5c', { align: al }); }
  if (gn.reloading) { const p = gn.progress(now), bw = 74 * u; chip(land ? ax - bw : ax, ay - 12 * u, bw, 9 * u, 'rgba(0,0,0,.6)'); g.save(); g.beginPath(); g.rect(land ? ax - bw : ax, ay - 12 * u, bw * p, 9 * u); g.clip(); chip(land ? ax - bw : ax, ay - 12 * u, bw, 9 * u, ACID); g.restore(); txt('Перезарядка', ax, ay - 18 * u, 12, WHITE, { align: al }); }
  else { const s = String(gn.ammo); g.font = `900 ${30 * u}px ${HEAD}`; const sw = g.measureText(s).width; if (land) { const mw = txt('/' + gn.w.mag, ax, ay, 14, DIM, { align: 'right' }); txt(s, ax - mw - 3 * u, ay, 30, low ? RED : WHITE, { w: 900, face: HEAD, align: 'right' }); } else { txt(s, ax, ay, 30, low ? RED : WHITE, { w: 900, face: HEAD }); txt('/' + gn.w.mag, ax + sw + 4 * u, ay, 14, DIM); } }
  zones.push({ x: land ? ax - 40 * u : ax + 40 * u, y: ay - 14 * u, w: 44 * u, h: 22 * u, act: reload });
}
function map(right, top, now) {
  const m = run.map, k = m.gates ? Math.min(60 * u / m.w, 104 * u / m.h) : Math.min(64 * u / m.w, 64 * u / m.h), w = m.w * k, h = m.h * k, x = right - w, y = top, p = PITCH * k; g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(x - 3 * u, y - 3 * u, w + 6 * u, h + 6 * u);
  for (const q of m.rooms) { const s = run.seen.has(q.i), boss = q === m.boss; if (!s && !(boss && run.got >= REELS)) continue; g.fillStyle = boss ? RED : q.i === run.room(run.x, run.y).i ? '#8b877e' : '#56534e'; g.fillRect(x + q.x * k, y + q.y * k, (q.w || 7) * k, (q.h || 7) * k); if (s) for (const j of q.links) { const o = m.rooms[j]; if (m.gates && (o === m.boss || boss)) continue; g.fillStyle = '#56534e'; const cx = x + (q.x + 3.5) * k, cy = y + (q.y + 3.5) * k; g.fillRect(cx + (o.c - q.c) * p * .5 - 1.4 * u, cy + (o.r - q.r) * p * .5 - 1.4 * u, 2.8 * u, 2.8 * u); } }
  if (m.gates) for (const q of m.gates) if (!q.open && run.seen.has(run.room(q.x, q.y - 1).i)) dot(x + q.x * k, y + q.y * k, 2.8 * u, q.boss ? RED : '#ffc23a');
  for (const o of run.items) if (o.kind === 'reel' && run.seen.has(run.room(o.x, o.y).i)) dot(x + o.x * k, y + o.y * k, 2.6 * u, ACID); const a = run.a, px = x + run.x * k, py = y + run.y * k; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(px + Math.cos(a) * 5 * u, py + Math.sin(a) * 5 * u); g.lineTo(px + Math.cos(a + 2.5) * 4 * u, py + Math.sin(a + 2.5) * 4 * u); g.lineTo(px + Math.cos(a - 2.5) * 4 * u, py + Math.sin(a - 2.5) * 4 * u); g.fill();
}
export const mazeInfo = () => run && { no: run.no, state: loading ? 'load' : run.state, paused, hp: run.hp, hero: who(), full: run.full, reload: Math.round(kit[0].gun.w.reload), mag: kit[0].gun.w.mag, got: run.got, kills: run.kills, x: run.x, y: run.y, foes: run.foes.length, held: held().id, shots, hits, boss: run.bossFoe.awake };
export const mazeRun = () => run;
