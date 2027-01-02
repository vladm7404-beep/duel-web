// Снаряжение из магазина: что продаётся, что даёт и как надето. Правила читают и меню, и сам этаж.
import { SIDES } from './rank.js?7cc6ffff';
/** s: hand оружие, back щит; say: что даёт; cost: цена, win: не продаётся, а достаётся за этаж; m: поправки. */
export const WARES = [
  { k: 'night', s: 'hand', name: 'Ночной клинок', say: 'Крит чаще на 8%', tale: 'Выкован в безлунную ночь. Лезвие не блестит, и враг замечает его слишком поздно.', cost: 200, m: { crit: .08 } },
  { k: 'plague', s: 'hand', name: 'Чумной клинок', say: 'Травит врагов', tale: 'Глаз на клинке живой. Он следит за раной и не даёт ей закрыться.', cost: 350, m: { psn: 1 } },
  { k: 'thorn', s: 'hand', name: 'Кровавый шип', say: 'Лечит за убийство', tale: 'Шип пьёт кровь врага и отдаёт часть хозяину.', cost: 400, m: { leech: 2 } },
  { k: 'great', s: 'hand', heavy: 1, name: 'Алый двуручник', say: 'Урон +12%', tale: 'Тяжёлый меч для тех, кто не любит бить дважды.', cost: 450, m: { dmg: 1.12 } },
  { k: 'necro', s: 'hand', heavy: 1, name: 'Топор некроманта', say: 'Урон по боссам +20%', tale: 'Чем крупнее добыча, тем охотнее он кусает. Особенно любит хранителей этажей.', cost: 500, m: { boss: 1.2 } },
  { k: 'rift', s: 'hand', name: 'Меч разлома', say: 'Каждый шестой удар двойной', tale: 'В клинке застряла трещина между мирами. Иногда удар приходит сразу с двух сторон.', cost: 650, m: { six: 1 } },
  { k: 'doom', s: 'hand', name: 'Клинок рока', say: 'Урон +35%, когда вы ранены', tale: 'Просыпается, когда хозяин ранен, и бьёт так, будто это последний бой.', cost: 700, m: { low: 1.35 } },
  { k: 'moon', s: 'hand', name: 'Кровавая луна', say: 'Урон +20%', tale: 'Полумесяц на древке наливается красным перед каждым большим боем.', cost: 900, m: { dmg: 1.2 } },
  { k: 'lava', s: 'hand', name: 'Лавовый меч', say: 'Поджигает врагов, урон +10%', tale: 'Вынут из расселины ещё жидким. Остывать он так и не захотел.', cost: 950, m: { psn: 1, dmg: 1.1 } },
  { k: 'jade', s: 'hand', name: 'Изумрудный ятаган', say: 'Травит врагов, крит чаще на 6%', tale: 'Камни в рукояти впитывают чужой страх и светятся ярче с каждым боем.', cost: 800, m: { psn: 1, crit: .06 } },
  { k: 'wyrm', s: 'hand', name: 'Лунный змей', say: 'Урон +10%, каждый шестой удар двойной', tale: 'Узор на лезвии движется, если долго смотреть. Лучше долго не смотреть.', cost: 1100, m: { dmg: 1.1, six: 1 } },
  { k: 'sick', s: 'hand', name: 'Терновый серп', say: 'Лечит за убийство, урон +10%', tale: 'Лоза ещё живая. После боя её приходится уговаривать отпустить руку.', cost: 900, m: { leech: 2, dmg: 1.1 } },
  { k: 'kat', s: 'hand', name: 'Катана тени', say: 'Атака чаще на 15%', tale: 'Чёрная сталь без единого блика. Её слышно раньше, чем видно.', cost: 600, m: { haste: 1.15 } },
  { k: 'thread', s: 'hand', name: 'Багровая нить', say: 'Крит чаще на 10%', tale: 'Тонкий клинок режет темноту, как нитка режет воск.', cost: 750, m: { crit: .1 } },
  { k: 'emer', s: 'hand', name: 'Коготь изумруда', say: 'Крит сильнее на 50%', tale: 'Рукоять сама обхватывает ладонь. Говорят, это был чей-то коготь.', cost: 850, m: { critx: 1.5 } },
  { k: 'horn', s: 'hand', heavy: 1, name: 'Кровавый рог', say: 'Урон +15%, по боссам ещё +20%', tale: 'Рога на топоре настоящие. Прежний владелец очень просил их вернуть.', cost: 1200, m: { dmg: 1.15, boss: 1.2 } },
  { k: 'ldag', s: 'hand', name: 'Кинжал магмы', say: 'Поджигает врагов, крит чаще на 6%', tale: 'Короткий, злой и никогда не остывает. Ножны к нему сгорели ещё в первый день.', cost: 700, m: { psn: 1, crit: .06 } },
  { k: 'hash', s: 'hand', heavy: 1, name: 'Пепельная алебарда', say: 'Урон +22%', tale: 'Лезвие треснуло от собственного жара и с тех пор светится изнутри.', cost: 1100, m: { dmg: 1.22 } },
  { k: 'hroot', s: 'hand', heavy: 1, name: 'Кровавый корень', say: 'Лечит за убийство, урон +15%', tale: 'Древко пустило корни прямо в ладонь прежнего хозяина. Отпускать он не захотел.', cost: 1250, m: { leech: 2, dmg: 1.15 } },
  { k: 'hcha', s: 'hand', heavy: 1, name: 'Цепной клинок', say: 'Урон +15%, каждый шестой удар двойной', tale: 'Руны складываются в имя. Произносить его вслух кузнец не советовал.', cost: 1400, m: { dmg: 1.15, six: 1 } },
  { k: 'hvoid', s: 'hand', heavy: 1, name: 'Клык бездны', say: 'Урон +28%, по боссам ещё +15%', tale: 'В лезвии видно чужое небо. Если долго смотреть, звёзды начинают двигаться.', cost: 28, gem: 1, m: { dmg: 1.28, boss: 1.15 } },
  { k: 'viol', s: 'hand', name: 'Пламя пустоты', say: 'Урон +25%', tale: 'Горит, но не греет. Тень от него падает не в ту сторону.', cost: 30, gem: 1, m: { dmg: 1.25 } },
  { k: 'infer', s: 'hand', gun: 1, name: 'Адская резьба', say: 'Урон по боссам +25%', tale: 'Пара револьверов. Фигурки на рукояти иногда меняют позу.', cost: 650, m: { boss: 1.25 } },
  { k: 'onyx', s: 'hand', gun: 1, name: 'Ониксовая пара', say: 'Урон +12%, мана копится быстрее на 20%', tale: 'Два револьвера из чёрного камня. Внутри ствола светится небо.', cost: 700, m: { dmg: 1.12, flow: 1.2 } },
  { k: 'skulr', s: 'hand', gun: 1, name: 'Багровые черепа', say: 'Лечит за убийство, крит чаще на 5%', tale: 'Пара револьверов. Черепа на рукоятях считают попадания.', cost: 900, m: { leech: 2, crit: .05 } },
  { k: 'wing', s: 'hand', gun: 1, name: 'Крылатый автомат', say: 'Атака чаще на 15%, урон +8%', tale: 'Крыло не украшение: с ним отдачи почти не чувствуешь.', cost: 15, gem: 1, m: { haste: 1.15, dmg: 1.08 } },
  { k: 'rose', s: 'hand', gun: 1, name: 'Синяя роза', say: 'Урон +18%, крит чаще на 5%', tale: 'Снайперская винтовка в железных лепестках. Пахнет грозой, а не порохом.', cost: 25, gem: 1, m: { dmg: 1.18, crit: .05 } },
  { k: 'abys', s: 'back', name: 'Щит бездны', say: 'Урон по вам −10%', tale: 'Пасть на щите глотает часть удара. Руку в неё лучше не совать.', cost: 300, m: { armor: .1 } },
  { k: 'wrai', s: 'back', name: 'Костяной щит', say: 'Урон по вам −18%', tale: 'Щит Ксарис. Его не купить, его можно только забрать.', win: 15, m: { armor: .18 } },
  { k: 'demo', s: 'back', name: 'Щит демона', say: 'Урон по вам −20%', tale: 'Руны на нём разгораются, когда рядом кто-то боится. Чаще всего это враг.', cost: 800, m: { armor: .2 } },
  { k: 'sent', s: 'back', name: 'Щит стража', say: 'Урон по вам −22%', tale: 'Красный глаз в середине не закрывается никогда. Даже ночью.', cost: 25, gem: 1, m: { armor: .22 } },
  { k: 'phoen', s: 'back', name: 'Щит феникса', say: 'Один раз поднимет после гибели', tale: 'Птица на щите сгорает вместо хозяина. Один раз за подъём.', cost: 1000, m: { life: 1 } },
  { k: 'brac', s: 'arms', name: 'Костяные наручи', say: 'Атака чаще на 12%', tale: 'Лёгкие, как кость птицы. Рука в них опережает мысль.', cost: 450, m: { haste: 1.12 } },
  { k: 'cind', s: 'body', heavy: 1, name: 'Пепельный панцирь', say: 'Жжёт врагов рядом', tale: 'Под пластинами до сих пор течёт лава. Хозяина она греет, остальных сжигает.', cost: 600, m: { armor: .08, burn: 1 } },
  { k: 'void', s: 'body', heavy: 1, name: 'Доспех пустоты', say: 'Урон по вам −15%', tale: 'Закрывает с шеи до пят. Говорят, внутри него всегда немного темнее, чем снаружи.', cost: 800, m: { armor: .15 } },
  { k: 'rfury', s: 'ring', name: 'Кольцо ярости', say: 'Урон +6%', tale: '', cost: 280, m: { dmg: 1.06 } },
  { k: 'rhunt', s: 'ring', name: 'Кольцо охотника', say: 'Крит чаще на 4%', tale: '', cost: 320, m: { crit: .04 } },
  { k: 'rrock', s: 'ring', name: 'Кольцо камня', say: 'Урон по вам −6%', tale: '', cost: 320, m: { armor: .06 } },
  { k: 'rtide', s: 'ring', name: 'Кольцо прилива', say: 'Мана копится быстрее на 15%', tale: '', cost: 460, m: { flow: 1.15 } },
  { k: 'rwind', s: 'ring', name: 'Кольцо ветра', say: 'Атака чаще на 6%', tale: '', cost: 480, m: { haste: 1.06 } },
  { k: 'aguard', s: 'neck', name: 'Амулет стража', say: 'Урон по вам −8%', tale: '', cost: 500, m: { armor: .08 } },
  { k: 'aeye', s: 'neck', name: 'Амулет ока', say: 'Крит сильнее на 25%', tale: '', cost: 620, m: { critx: 1.25 } },
  { k: 'aluck', s: 'neck', name: 'Амулет удачи', say: 'Монет больше на 20%', tale: '', cost: 720, m: { gold: 1.2 } },
  { k: 'heal', s: 'bag', name: 'Лечебное зелье', say: 'Полное здоровье', tale: 'Горькое, зато раны закрываются сразу. Пьётся прямо в бою.', cost: 40 },
  { k: 'mana', s: 'bag', name: 'Зелье маны', say: 'Полная мана', tale: 'Холодное, как зимняя река. Силы стихии возвращаются целиком.', cost: 45 },
  { k: 'power', s: 'bag', name: 'Настой силы', say: 'Урон почти вдвое на 40 секунд', tale: 'Пахнет дымом и железом. Берегите для босса.', cost: 50 },
  { k: 'speed', s: 'bag', name: 'Настой скорости', say: 'Бег быстрее на 40 секунд', tale: 'Ноги сами несут вперёд. Главное, вовремя свернуть.', cost: 30 },
  { k: 'eyeb', s: 'charm', name: 'Око бездны', say: 'Крит сильнее на 40%', tale: 'Парит за плечом и видит, где у врага слабое место.', cost: 550, m: { critx: 1.4 } },
  { k: 'shard', s: 'charm', name: 'Осколок разлома', say: 'Мана копится быстрее на 35%', tale: 'Кусочек Белого разлома. Тихо гудит, когда рядом творят чары.', cost: 500, m: { flow: 1.35 } },
  { k: 'key', s: 'charm', name: 'Золотой ключ', say: 'Монет больше на 30%', tale: 'Подходит к любому сундуку и всегда находит в нём второе дно.', cost: 350, m: { gold: 1.3 } },
  { k: 'skull', s: 'charm', name: 'Жезл мудреца', say: 'Опыта больше на 25%', tale: 'Мудрец учился до последнего вздоха и, кажется, немного дольше.', cost: 400, m: { xp: 1.25 } },
  { k: 'bookxp', s: 'book', name: 'Книга опыта', say: '+300 опыта герою', tale: 'Чужие битвы, записанные до мелочей. Прочитал и будто сам там был.', cost: 150, xp: 300 },
  { k: 'bookwyrm', s: 'book', name: 'Книга змея', say: '+1200 опыта герою', tale: 'Глаз на обложке видел тысячу боёв. Посмотрите в него, и он покажет каждый.', cost: 500, xp: 1200 },
  { k: 'bookeye', s: 'book', name: 'Гримуар Смотрящего', say: '+4000 опыта герою', tale: 'Замок на ней не от воров. Он для того, что смотрит изнутри.', cost: 12, gem: 1, xp: 4000 },
  { k: 'bookpt', s: 'book', name: 'Книга навыков', say: '+1 очко навыков, до трёх на героя', tale: 'Книга читает вас так же внимательно, как вы её.', cost: 400, max: 3 },
  { k: 'bookfork', s: 'book', name: 'Книга двух путей', say: 'Открывает обе стороны развилки', tale: 'Для тех, кто не хочет выбирать между двумя дорогами.', cost: 900, max: 1 },
  // seal: книга стоит на полке, но купить её пока нельзя: навык ещё не открыт
  { k: 'bookhand', s: 'book', name: 'Книга Создателя', say: 'Навык «Длань Создателя». Что он делает, скрыто', tale: 'В этой книге хранится навык, который не смог освоить ни один из ныне живущих магов, покоряющих башню. Говорят, он принадлежал самому создателю башни.', cost: 2000, gem: 1, seal: 1 }];
/** Сколько склянок одного вида можно нести. */
export const BAG = 5;
export const ware = k => WARES.find(w => w.k === k);
/** Места на герое. Колец два, поэтому у места есть номер: ring1 и ring2 берут вещи с s: ring. */
export const SLOTS = ['hand', 'back', 'head', 'body', 'arms', 'feet', 'neck', 'ring1', 'ring2', 'charm'], base = s => s.replace(/\d$/, '');
/** Куда надеть вещь: свободное место её вида, иначе первое. */
export const place = (w, g) => { const l = SLOTS.filter(s => base(s) === w.s); return l.find(s => g[s] === w.k) || l.find(s => !g[s]) || l[0]; };
/** Ранг вещи и героя: F, E, D, C, B, A, S. Выше будут SSS и SSS+ для особых героев. */
export const RANKS = ['F', 'E', 'D', 'C', 'B', 'A', 'S'], rankOf = w => w.gem ? 'S' : w.win || w.cost >= 1000 ? 'A' : w.cost >= 800 ? 'B' : w.cost >= 600 ? 'C' : w.cost >= 450 ? 'D' : w.cost >= 320 ? 'E' : 'F', rise = lv => RANKS[lv >= 10 ? 6 : lv >= 9 ? 5 : lv >= 8 ? 4 : lv >= 6 ? 3 : lv >= 4 ? 2 : lv >= 2 ? 1 : 0];
/** Тяжёлое под силу крепким героям и тем, кто выбрал класс бойца или стража. tag: герой и класс, как в адресе этажа. */
export const strong = tag => /torg|kon|orkk|gnom|dwar|voin/.test(tag) || /-(fight|ward)/.test(tag), may = (w, tag) => !w.heavy || strong(tag);
const WHOM = (() => { try { return location.hash; } catch { return ''; } })(); export const mine = w => may(w, WHOM);
/** Что надето: приходит из меню вместе с этажом. */
export const WORN = (() => { try { const g = JSON.parse(window.name).gear || {}, ok = s => { const w = ware(g[s]); return w?.s === base(s) && mine(w) ? g[s] : null; }; return Object.fromEntries(SLOTS.map(k => [k, ok(k)])); } catch { return Object.fromEntries(SLOTS.map(k => [k, null])); } })();
/** Выспался в таверне: на этом этаже опыта на четверть больше. */
export const REST = { on: (() => { try { if (!/(play|tron)\.html/.test(location.pathname)) return false; const f = 'f' + (location.hash.match(/\d+/) || [1])[0], v = localStorage.getItem('duel.rest'); if (v === '1') localStorage.setItem('duel.rest', f); else if (v && v !== f) localStorage.removeItem('duel.rest'); return v === '1' || v === f; } catch { return false; } })(), done() { if (REST.on) try { localStorage.removeItem('duel.rest'); } catch { /* приватный режим */ } } };
/** Гильдия героя помогает ему в башне: приходит из меню вместе с этажом. */
const SIDE = (() => { try { return JSON.parse(window.name).side || ''; } catch { return ''; } })();
export const SUM = () => { const m = { dmg: 1, crit: 0, critx: 1, boss: 1, low: 1, leech: 0, psn: 0, six: 0, armor: 0, life: 0, haste: 1, burn: 0, flow: 1, gold: 1, xp: 1, hush: 1 }; if (REST.on) m.xp *= 1.25; for (const [q, v] of Object.entries(SIDES[SIDE]?.m || {})) m[q] = q === 'armor' ? 1 - (1 - m.armor) * (1 - v) : (m[q] ?? 1) * v; for (const k of Object.values(WORN)) for (const [q, v] of Object.entries(k ? ware(k).m : {})) m[q] = q === 'armor' ? 1 - (1 - m.armor) * (1 - v) : q === 'crit' ? m.crit + v : ['dmg', 'critx', 'boss', 'low', 'haste', 'flow', 'gold', 'xp'].includes(q) ? m[q] * v : Math.max(m[q], v); return m; }, FIT = [];
export const EDGE = (() => {
  const m = SUM(); FIT.push(() => { Object.assign(m, SUM()); Object.assign(EDGE, m); }); let n = 0, t = 0, mute = false, bossT = 0; const buff = { power: 0, speed: 0 };
  return { ...m, buff,
    /** Множитель урона героя; w: враг или 'b', если это босс. */
    hit(p, w) { if (mute) return 1; if (m.psn) { if (w === 'b') bossT = 3; else w.psn = 3; } return m.dmg * (w === 'b' || w.D?.elite || w.D?.boss ? m.boss : 1) * (buff.power > 0 ? 1.8 : 1) * (p.hp < 50 ? m.low : 1) * (m.six && ++n % 6 === 0 ? 2 : 1); },
    /** Яд: каждые полсекунды понемногу от здоровья цели. */
    step(dt, foes, boss, hurtFoe, hurtBoss, p) { buff.power = Math.max(0, buff.power - dt); buff.speed = Math.max(0, buff.speed - dt); if (!(m.psn || m.burn) || (t += dt) < .5) return; t -= .5; mute = true; try { if (m.burn && p && !p.dead) { for (const f of foes) if (f.on && f.hp > 0 && f.s !== 'rise' && Math.hypot(f.x - p.x, f.z - p.z) < 2.6 && Math.abs((f.y || 0) - (p.y || 0)) < 2) hurtFoe(f, Math.max(1, (f.max || 60) * (f.D?.elite || f.D?.boss ? .003 : .014)), 1); if (boss && !boss.dead && Math.hypot(boss.x - p.x, boss.z - p.z) < 3.4) hurtBoss(5, 1); } for (const f of foes) if (f.psn > 0) { f.psn -= .5; if (f.on && f.hp > 0) hurtFoe(f, Math.max(1, (f.max || 60) * (f.D?.elite || f.D?.boss ? .003 : .012))); } if (bossT > 0) { bossT -= .5; if (boss && !boss.dead) hurtBoss(Math.max(2, (boss.max || 2000) * .002)); } } finally { mute = false; } } };
})();
/** Переодеться на этаже: поправки считаются заново, выбор помнят и окно этажа, и меню. */
export const refit = f => FIT.push(f);
export function wear(slot, k) { WORN[slot] = k; for (const f of FIT) f(); try { const o = JSON.parse(window.name); o.gear = { ...WORN }; window.name = JSON.stringify(o); } catch { /* этаж открыт сам по себе */ } try { if (parent !== window) parent.postMessage({ wear: { ...WORN } }, '*'); } catch { /* нет родителя */ } }
