// Башня: герои, этажи, вход в бой и возвращение. Сама башня живёт в папке tower, открывается поверх меню; герой, оружие, тело и сложность уходят в адресе.
import { passed } from './menuview.js';
import { RANKS, rankNow, side } from './tower/rank.js';
import { strip, tree, earn, pass, readBook, hero as level3 } from './growview.js?7cc6ffff';
import { gear, owned, worn, ware } from './shopview.js?7cc6ffff';
import { tr, trf } from './lang.js?7cc6ffff';
let api; export const wire = a => { api = a; };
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
const HALL = ['Порог забвения', 'Зал увядших корней', 'Тюрьма безмолвия', 'Библиотека пепла', 'Зал забытых', 'Пылающая расселина', 'Собор вечного льда', 'Багровое болото', 'Механизм вечности', 'Трон предела', ...SOON.flatMap(z => z[2]).slice(0, LAST - 10)];
/** Письмо от вложенного экрана. Safari на письмах из таймера ставит отправителем само окно, поэтому годится и оно, если адрес наш. */
const sent = (e, frame) => e.source === frame.contentWindow || e.source === window && e.origin === location.origin;
/** Сложность подъёма: название и чем отличается. Числа живут в tower/diff.js. */
const HARD = [['Лёгкая', 'Врагов много, но они слабые. Чтобы спокойно пройти и всё рассмотреть.'], ['Средняя', 'Так башня задумана: бодро, но честно. На каждом этаже ждут два вожака.'], ['Сложная', 'Враги быстрее и крепче, появляются вожаки в багровом круге.'], ['Предел', 'Башня против вас, и чекпоинтов нет: пали, начинайте этаж сначала.']];
const json = (k, d) => { try { return JSON.parse(api.store.get(k)) || d; } catch { return d; } };
// ---------- герои ----------
// Шесть героев истории. Номер в хранилище старый, в башне у каждого своё имя модели.
const CLIMB = { kon: 'kon', lulu: 'lulu', vik: 'torg', zuza: 'zuza', vados: 'vados', sancho: 'ella' }, OLD = Object.fromEntries(Object.entries(CLIMB).map(([a, b]) => [b, a]));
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
/** Призванные: вне сюжета. floor: этаж, где герой ждёт; без него открыт сразу. Чьими способностями бьёт, решает стихия el, чьим оружием: arm. */
const GUESTS = [ // имена рабочие: придумаем вместе с автором
  { race: 0, name: 'Рыцарь', body: 'voin', arm: 'ella', el: 'kon' }, { race: 0, name: 'Травница', body: 'cele', arm: 'ella', el: 'zuza', floor: 4 }, { race: 0, name: 'Странник', body: 'star', arm: 'torg', el: 'torg', floor: 11 }, { race: 0, name: 'Наёмник', body: 'naem', arm: 'ella', el: 'vados', floor: 12 }, { race: 0, name: 'Бродяга', body: 'nae2', arm: 'lulu', el: 'kon', floor: 18 }, { race: 0, name: 'Незнакомец', body: 'luch', arm: 'vados', el: 'ella', floor: 21 },
  { race: 1, name: 'Эльфийка', body: 'elfw', arm: 'vados', el: 'lulu' }, { race: 1, name: 'Лесной эльф', body: 'elfm', arm: 'vados', el: 'vados', floor: 16 }, { race: 1, name: 'Северный эльф', body: 'nelf', arm: 'torg', el: 'torg', floor: 26 },
  { race: 2, name: 'Орк', body: 'orkk', arm: 'torg', el: 'ella', floor: 7 },
  { race: 3, name: 'Дворф', body: 'gnom', arm: 'torg', el: 'zuza', floor: 3 }, { race: 3, name: 'Рыжебород', body: 'dwar', arm: 'torg', el: 'kon', floor: 9 },
  { race: 4, name: 'Рыжая рысь', body: 'cat2', arm: 'ella', el: 'lulu', floor: 8 }, { race: 4, name: 'Серебряная рысь', body: 'cat1', arm: 'ella', el: 'vados', floor: 17 }, { race: 4, name: 'Степной волк', body: 'wol1', arm: 'torg', el: 'kon', floor: 22 } ].map(g => ({ id: 'g' + g.body, ...g })), RACES = ['Люди', 'Эльфы', 'Орки', 'Дворфы', 'Зверолюды'];
const ARMS = [['ella', 'Парные клинки'], ['torg', 'Топор'], ['vados', 'Пистолеты'], ['lulu', 'Автомат']], ELEMS = ['torg', 'lulu', 'zuza', 'kon', 'ella', 'vados'];
/** Народы для своего героя: у каждого несколько обликов. */
const FOLK = [['Человек', ['voin', 'nae2', 'naem', 'star', 'cele']], ['Эльф', ['elfm', 'elfw', 'nelf']], ['Орк', ['orkk']], ['Дворф', ['gnom', 'dwar']], ['Зверолюд', ['cat2', 'cat1', 'wol1']]], LIMIT = 3;
const STORY = [['vik', 'Торгрим'], ['sancho', 'Элла Санчо'], ['vados', 'ВАдос'], ['kon', 'Константиныч'], ['lulu', 'Люлю'], ['zuza', 'Зуза']].map(([id, name]) => ({ id, name, body: CLIMB[id], arm: CLIMB[id], el: CLIMB[id], story: 1 }));
const mine = () => { const l = json('own', []); return Array.isArray(l) ? l.filter(h => h && h.id && CLIMB[OLD[h.el]] && CLIMB[OLD[h.arm]]).map(h => ({ ...h, own: 1 })) : []; };
const met = () => json('met', []), open = h => !h.floor || api.store.get('vse') === '1' || met().includes(h.body);
const roster = () => [...STORY, ...GUESTS, ...mine()];
/** Кто выбран сейчас. */
export const me = () => roster().find(h => h.id === api.store.get('hero') && open(h)) || STORY[0];
export const elem = h => HERO[OLD[h.el]], face = h => `tower/art/p_${h.body}.webp`, rank = h => level3(api, h.id);
const label = h => h.own ? h.name : tr(h.name), skills = h => SKILLS[OLD[h.el]], look = h => h.story ? h.body : ['torg', h.body, h.el].join('+');
export const tag3 = h => h.el + (h.arm === h.el ? '' : '-w' + h.arm) + (h.body === h.el ? '' : '-b' + h.body);
export { label };
// ---------- вход в башню ----------
let tower = null, after = 0, level = 1, first = 0; 
/** Башня у каждого героя своя: {герой: {t: время этажей, h: сложность}}. Общий список `tower` остаётся для наград за этажи. */
const climbs = () => { const by = json('tower.by', null); if (by) return by; const t = json('tower', {}), q = Object.keys(t).length ? { [me().id]: { t, h: json('tower.hard', {}) } } : {}; api.store.set('tower.by', JSON.stringify(q)); return q; }, count = id => Object.keys(climbs()[id]?.t || {}).length;
const times = () => climbs()[me().id]?.t || {}, beaten = () => climbs()[me().id]?.h || {}, paths = () => json('paths', {}), mmss = t => Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
const PATH = { fight: 'Боец', kill: 'Убийца', mage: 'Маг', shot: 'Стрелок', ward: 'Страж' }, hard = () => { const v = api.store.get('hard'); return /^[0-3]$/.test(v) ? +v : 1; };
export const next = () => { const t = times(); for (let n = 1; n <= LAST; n++) if (!t[n]) return n; return LAST; }, floorName = n => tr(HALL[n - 1]), beat = n => !!json('tower', {})[n];
export const inTower = () => !!tower;
/** Кто герой и какой у него класс: от этого зависит, что он может поднять. */
export const heroTag = () => tag3(me()) + (paths()[me().id] ? '-' + paths()[me().id] : '');
function frame(title, name, src) { const old = tower; tower = api.el('iframe', { className: 'tower3d', title, allow: 'autoplay', name: JSON.stringify(name), src }); tower.onload = () => { try { tower?.contentWindow.focus(); } catch { /* окно уже закрыто */ } }; if (old) { old.src = 'about:blank'; old.remove(); } document.body.append(tower); api.$('menu').inert = true; api.awake(true); }
/** Зал призвания: сам открывается перед шестым этажом, пока у героя нет класса. */
function calling(n = 0) { after = n; const h = me(); frame(tr('Зал призвания'), { why: n ? trf('Перед этажом {0} герой выбирает класс', n) : '', hero: h.story ? '' : label(h) }, 'tower/zal.html?7cc6ffff#' + tag3(h)); }
/** Ранг героя (буква): что назначил алтарь, но не ниже того, чего он достиг уровнем. */
export const grade = h => RANKS[rankNow(tag3(h), rank(h).lv, saw(h) >= 2)];
export function climb(n) {
  const h = me(), way = paths()[h.id]; if (n === 1 && saw(h) < 2) { first = n; if (saw(h)) middle(); else saga('wake'); return; } if (n >= 6 && !way) { calling(n); return; } level = hard();
  frame(trf('Этаж {0}', n), { title: trf('Этаж {0}. {1}', n, floorName(n)), wait: tr('Загружаю этаж…'), hard: trf('Сложность: {0}', tr(HARD[level][0])), grow: pass(api, h.id), rank: grade(h), side: side(tag3(h))?.g || '', gear: gear(api), own: owned(api), know: api.store.get('vse') === '1' ? [] : met() }, `tower/play.html?7cc6ffff#f${n}-${tag3(h)}${way ? '-' + way : ''}-d${level}`);
}
/** Зал новичков (черновик): герой гуляет до первого этажа и сам подходит к алтарю. */
export function newcomers(n = 0, from = '') { const h = me(); first = n; frame(tr('Зал новичков'), { gear: gear(api), hero: label(h), lv: rank(h).lv, elem: tr(elem(h)[0]), skills: skills(h).map(q => tr(q)), chosen: saw(h) >= 2 ? 1 : 0, next: next(), from }, 'tower/novik.html?7cc6ffff#' + tag3(h)); }
/** Завязка у каждого героя своя, играет один раз, до его первого этажа: дорога и пробуждение, потом зал новичков (пока черновик, только с ?vse), потом алтарь. saga.by: 1 очнулся, 2 был у алтаря. */
let part = ''; const saw = h => count(h.id) ? 2 : json('saga.by', {})[h.id] | 0, middle = () => api.store.get('vse') === '1' ? newcomers(first) : saga('altar');
function saga(p) { const h = me(); part = p; api.store.set('saga.by', JSON.stringify({ ...json('saga.by', {}), [h.id]: p === 'wake' ? 1 : 2 })); frame(tr('Башня предела'), {}, `tower/altar.html#${p}-${tag3(h)}`); }
function descend() { if (!tower) return; const was = part; part = ''; if (was === 'wake') { middle(); return; } if (was === 'altar' && api.store.get('vse') === '1') { newcomers(0, 'altar'); return; } if (/novik/.test(tower.src)) first = 0; tower.src = 'about:blank'; tower.remove(); tower = null; api.$('menu').inert = false; api.awake(false); if (first) { const n = first; first = 0; climb(n); return; } api.home(); }
addEventListener('message', e => {
  if (!tower || !sent(e, tower)) return; const d = e.data || {};
  if (d.wear && typeof d.wear === 'object') worn(api, d.wear);
  if (d.altar) { first ||= 1; saga('altar'); return; }
  if (typeof d.book === 'string') { const w = ware(d.book), k = w?.gem ? 'gem' : 'gold', ok = w?.s === 'book' && (api.store.get(k) | 0) >= w.cost && readBook.use(api, me().id, w.k, w.xp); tower.contentWindow.postMessage({ booked: 1, ok: !!ok, gem: !!w?.gem, cost: w?.cost | 0 }, '*'); return; }
  if (d.xp > 0 || d.win >= 1) passed(d);
  if (d.xp > 0) earn(api, me().id, +d.xp);
  if (GUESTS.some(g => g.body === d.met) && !met().includes(d.met)) api.store.set('met', JSON.stringify([...met(), d.met]));
  if (d.win >= 1 && d.win <= LAST) { const by = climbs(), q = by[me().id] ||= { t: {}, h: {} }, any = json('tower', {}), s = Math.round(d.time) || 0; q.t[d.win] = Math.min(q.t[d.win] || 1e9, s); q.h[d.win] = Math.max(q.h[d.win] ?? 0, level); any[d.win] = Math.min(any[d.win] || 1e9, s); api.store.set('tower.by', JSON.stringify(by)); api.store.set('tower', JSON.stringify(any)); }
  if (PATH[d.cls]) { const q = paths(); q[me().id] = d.cls + (d.gift ? '-gift' : ''); api.store.set('paths', JSON.stringify(q)); if (after) climb(after); else descend(); return; }
  if (d.menu || d.go > LAST) descend(); else if (d.go >= 1) climb(d.go | 0);
});
// ---------- экран героев ----------
const POSE_SND = new Set(['bolt', 'smash', 'swing', 'mag_in', 'shot_50', 'boom', 'hit', 'pump', 'shot_12', 'swap', 'chop', 'spin', 'shot_57', 'shot_556', 'shot_762']);
/** Живая модель во вложенном окне. mid: во весь рост посередине. */
function doll(mid) { const pic = api.el('iframe', { className: 'pose', title: tr('Герой'), tabIndex: -1 }); let live = false, want = ''; const hear = e => { if (!pic.isConnected && live) { removeEventListener('message', hear); return; } if (sent(e, pic) && typeof e.data?.hero === 'string' && e.data.hero !== want) pic.contentWindow.postMessage({ show: want }, '*'); if (sent(e, pic) && typeof e.data?.snd === 'string' && POSE_SND.has(e.data.snd)) api.play(e.data.snd, .55); }; addEventListener('message', hear);
  /* moved: окно вынули из страницы, после возврата оно грузится заново, поэтому герой идёт сразу в адрес */
  return { pic, show(k, moved) { want = k; if (live && !moved) pic.contentWindow.postMessage({ show: k }, '*'); else { live = true; pic.src = 'tower/pose.html?7cc6ffff#' + k + (mid ? '/mid' : ''); } } }; }
export function heroes() {
  const { el, btn, sheet } = api; let now = me(), seen = null; const grids = [], foot = el('div', { className: 'row stick pair' }), curtain = el('div', { className: 'curtain' }), inner = el('div', { className: 'duo' }), view = doll(), facts = el('div', { className: 'facts' }), story = el('div', { className: 'story' }); inner.append(el('div', { className: 'scene3' }, view.pic, facts), story); curtain.append(inner);
  const pick = btn('Выбрать', () => { api.store.set('hero', now.id); api.play('mag_in', .6); api.home(); }, 'main');
  const mark = () => { for (const g of grids) for (const b of g.children) if (b.dataset.id) b.setAttribute('aria-pressed', b.dataset.id === now.id); pick.disabled = !open(now); foot.replaceChildren(btn('Назад', () => api.home()), pick); };
  function show(h, grid) {
    if (seen === h.id) { seen = null; curtain.classList.remove('open'); return; } seen = h.id; now = h; mark(); if (curtain.previousElementSibling !== grid) { curtain.classList.remove('open'); curtain.remove(); view.show(look(h), true); grid.after(curtain); } else view.show(look(h));
    const [name, c, bg, st, skill, does, tale] = elem(h); inner.style.setProperty('--c', c); inner.style.setProperty('--bg', bg);
    const line = (k, v) => el('p', { className: 'fact' }, el('small', { textContent: k }), el('b', { textContent: v }));
    facts.replaceChildren(el('strong', {}, label(h)), el('em', { textContent: name }), ...(h.story ? STATS.map((n, i) => { const d = el('div', { className: 'pip' }, el('span', { textContent: n }), el('i', {}), el('b', { textContent: String(st[i]) })); d.children[1].style.setProperty('--v', st[i] / 10); return d; }) : [line('Оружие', ARMS.find(a => a[0] === h.arm)[1]), line('Способности', skills(h).map(q => tr(q)).join(', '))]));
    const wait = !open(h); let sure = 0;
    story.replaceChildren(...(h.story ? [el('h4', {}, el('b', { textContent: skill })), el('p', { textContent: does }), ...relic(h.id), el('p', { className: 'tale', textContent: tale }), el('p', { className: 'note' }, tr('Способности') + ': ' + skills(h).map(q => tr(q)).join(' · '))] : wait ? [el('p', { className: 'note', textContent: trf('Ждёт вас в башне, на этаже {0}. Найдите его и подойдите.', h.floor) })] : []),
      ...(wait ? [] : [strip(api, h.id, h.el, () => tree(api, h.id, h.el, label(h), skills(h), heroes, face(h)))]), ...(h.own ? [btn('Удалить героя', e => { if (!sure++) { e.target.textContent = tr('Точно удалить?'); return; } api.store.set('own', JSON.stringify(json('own', []).filter(q => q.id !== h.id))); { const by = climbs(); delete by[h.id]; api.store.set('tower.by', JSON.stringify(by)); } heroes(); }, 'gone')] : []));
    requestAnimationFrame(() => { curtain.classList.add('open'); setTimeout(() => curtain.isConnected && curtain.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 340); });
  }
  const grid = (list, more = []) => { const g = el('div', { className: 'climbers' }); for (const h of list) { const b = el('button', { type: 'button', className: open(h) ? '' : 'shut', onclick: () => { api.play('mag_in', .5); show(h, g); } }, el('img', { src: face(h), alt: '', loading: 'lazy' }), el('b', {}, label(h))); b.dataset.id = h.id; const up = count(h.id); if (up && open(h)) b.append(el('small', { className: 'climbed', textContent: trf('Этажей: {0}', up) })); if (!open(h)) b.append(el('small', { textContent: trf('Этаж {0}', h.floor) })); g.append(b); } g.append(...more); grids.push(g); return g; };
  let race = Math.max(0, GUESTS.find(g => g.id === now.id)?.race ?? 0); const hold = el('div', { className: 'guests' }), tabs = el('div', { className: 'segs races' }, ...RACES.map((t, i) => el('button', { type: 'button', textContent: t, onclick: () => { race = i; api.play('mag_in', .5); people(); } })));
  /** Призванные одной расы: остальные ждут под своими кнопками. */
  const people = () => { [...tabs.children].forEach((b, i) => b.setAttribute('aria-pressed', i === race)); const old = hold.firstElementChild; if (old) { grids.splice(grids.indexOf(old), 1); if (hold.contains(curtain)) { curtain.remove(); curtain.classList.remove('open'); seen = null; } } hold.replaceChildren(grid(GUESTS.filter(g => g.race === race))); mark(); }; people();
  const own = mine(), plus = own.length < LIMIT ? [el('button', { type: 'button', className: 'plus', onclick: create }, el('i', { textContent: '+' }), el('b', { textContent: 'Создать своего' }))] : [];
  sheet(el('i', { className: 'back framed' }), el('h2', { textContent: 'Герои' }), el('h3', { className: 'who', textContent: 'Герои истории' }), grid(STORY), el('h3', { className: 'who', textContent: 'Призванные' }), tabs, hold, el('h3', { className: 'who', textContent: 'Ваши герои' }), grid(own, plus), foot); mark();
}
/** Свой герой: народ, облик, оружие, стихия и имя. Стихию потом не сменить: от неё зависит древо навыков. */
function create() {
  const { el, btn, sheet } = api, h = { folk: 0, i: 0, arm: 'ella', el: 'torg' }, view = doll(true), name = el('input', { type: 'text', maxLength: 14, autocomplete: 'off', spellcheck: false, placeholder: tr('Имя героя') }); name.setAttribute('aria-label', tr('Имя героя'));
  let drawn = ''; const rows = el('div', { className: 'maker' }), stand = el('div', { className: 'stand' }, view.pic), body = () => FOLK[h.folk][1][h.i], turn = d => { const n = FOLK[h.folk][1].length; h.i = (h.i + d + n) % n; draw(); };
  const arrows = [el('button', { type: 'button', className: 'arrow l', onclick: () => turn(-1) }, '‹'), el('button', { type: 'button', className: 'arrow r', onclick: () => turn(1) }, '›')]; arrows[0].setAttribute('aria-label', tr('Прошлый облик')); arrows[1].setAttribute('aria-label', tr('Следующий облик')); stand.append(...arrows);
  const seg = (title, list, on, put) => el('div', { className: 'pickrow' }, el('b', { textContent: title }), el('div', { className: 'segs' }, ...list.map(([k, t]) => { const b = el('button', { type: 'button', textContent: t, onclick: () => { put(k); api.play('mag_in', .5); draw(); } }); b.setAttribute('aria-pressed', k === on); return b; })));
  function draw() { const E = elem(h); stand.style.setProperty('--bg', E[2]); for (const a of arrows) a.hidden = FOLK[h.folk][1].length < 2; const k = look({ body: body(), el: h.el }); if (k !== drawn) view.show(drawn = k);
    const dots = el('div', { className: 'segs dots' }, ...ELEMS.map(k => { const e = elem({ el: k }), b = el('button', { type: 'button', style: `--c:${e[1]}`, onclick: () => { h.el = k; api.play('mag_in', .5); draw(); } }); b.setAttribute('aria-label', tr(e[0])); b.setAttribute('aria-pressed', k === h.el); return b; }));
    rows.replaceChildren(seg('Народ', FOLK.map((f, i) => [i, f[0]]), h.folk, k => { h.folk = k; h.i = 0; }), seg('Оружие', ARMS, h.arm, k => { h.arm = k; }), el('div', { className: 'pickrow' }, el('b', { textContent: 'Стихия' }), dots, el('p', {}, tr(E[0]) + ': ' + SKILLS[OLD[h.el]].map(q => tr(q)).join(', ')))); }
  sheet(el('h2', { textContent: 'Новый герой' }), stand, name, rows, el('div', { className: 'row stick pair' }, btn('Назад', heroes), btn('Создать', () => { const id = 'own' + Date.now().toString(36); api.store.set('own', JSON.stringify([...json('own', []), { id, name: name.value.trim().slice(0, 14) || tr(FOLK[h.folk][0]), body: body(), arm: h.arm, el: h.el }])); api.store.set('hero', id); api.play('win', .5); api.home(); }, 'main'))); draw();
}
// ---------- экран этажей ----------
export function floors() {
  const { el, btn } = api, done = times(), best = beaten(), n0 = next(), img = n => el('img', { src: `art/t_${n}.webp`, alt: '', loading: 'lazy' });
  const floor = ([n, name, about, tag]) => el('button', { type: 'button', className: tag ? 'floor boss' + (n % 10 ? '' : ' warden') : 'floor', onclick: () => climb(n) }, img(n), el('div', {}, el('i', { textContent: n }), ...(tag ? [el('em', { textContent: tag })] : []), el('strong', { textContent: tag ? HALL[n - 1] : name }), ...(tag ? [el('b', { className: 'lord', textContent: name })] : []), el('span', { textContent: about }), ...(done[n] ? [el('small', { textContent: trf('Пройден за {0}', mmss(done[n])) + (n in best ? ' · ' + tr(HARD[best[n]][0]) : '') })] : [])));
  const way = paths()[me().id]?.split('-')[0], hallCard = () => el('button', { type: 'button', className: 'floor boss calling', disabled: !done[5] && !way, onclick: () => calling() }, el('img', { src: 'art/t_zal.webp', alt: '', loading: 'lazy' }), el('div', {}, el('em', { textContent: way ? trf('Ваш класс: {0}', tr(PATH[way])) : done[5] ? 'Коснуться статуи' : 'Откроется после пятого этажа' }), el('strong', { textContent: 'Зал призвания' }), el('span', { textContent: 'Пять статуй и пять путей. Герой касается одной и получает класс.' })));
  const told = el('p', { className: 'hardly', textContent: HARD[hard()][1] }), hards = el('div', { className: 'seg hard' }, ...HARD.map(([name], i) => { const b = el('button', { type: 'button', className: i === 3 ? 'limit' : '', textContent: name, onclick: () => { api.store.set('hard', String(i)); [...hards.children].forEach((q, k) => q.setAttribute('aria-pressed', k === i)); told.textContent = tr(HARD[i][1]); api.play('mag_in', .6); } }); b.setAttribute('aria-pressed', i === hard()); return b; }));
  api.sheet(el('i', { className: 'back' }), el('h2', { className: 'big', textContent: 'Башня предела' }), el('p', { className: 'motto', textContent: 'Место, где проверяются возможности каждого' }), el('p', { className: 'whose' }, trf('Башню проходит: {0}', label(me())), ' · ', el('b', {}, trf('пройдено этажей: {0}', count(me().id)))), btn('Как всё началось', saga, 'tale3'), el('h3', { className: 'who', textContent: 'Сложность' }), hards, told,
    el('p', { className: 'part', textContent: 'Первая часть' }), ...TOWER.map(([zone, about, list]) => el('section', { className: 'zone' }, el('h3', { textContent: zone }), ...(about ? [el('p', { textContent: about })] : []), ...list.flatMap(f => f[0] === 5 ? [floor(f), hallCard()] : [floor(f)]))),
    ...SOON.flatMap(([zone, look, names], z) => [...(PARTS[z] ? [el('p', { className: 'part', textContent: PARTS[z] })] : []), el('details', { className: 'zone soon ' + look, open: !z || z === 1 }, el('summary', {}, el('h3', { textContent: zone })), ...names.map((name, i) => { const n = 11 + z * 10 + i, lord = LORDS[n]; if (OPEN[n]) return floor([n, OPEN[n][2] || name, OPEN[n][0], OPEN[n][1]]); return el('div', { className: 'later' + (DRAWN.has(n) ? ' drawn' : '') + (lord ? n % 10 ? ' boss' : ' warden' : '') }, el('div', { className: 'plate' }, ...(DRAWN.has(n) ? [img(n)] : []), el('b', { textContent: n }), el('small', { textContent: 'Скоро' })), el('div', {}, el('strong', { textContent: name }), ...(lord ? [el('em', { textContent: trf(n % 10 ? 'Босс: {0}' : 'Хранитель: {0}', tr(lord)) })] : []))); }))]),
    el('div', { className: 'row stick pair' }, btn('Назад', () => api.home()), btn(trf('Играть этаж {0}', n0), () => climb(n0), 'main')));
}
