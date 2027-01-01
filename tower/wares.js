// Снаряжение из магазина: что продаётся, что даёт и как надето. Правила читают и меню, и сам этаж.
/** s: hand оружие, back щит; say: что даёт; cost: цена, win: не продаётся, а достаётся за этаж; m: поправки. */
export const WARES = [
  { k: 'night', s: 'hand', name: 'Ночной клинок', say: 'Крит чаще на 8%', tale: 'Выкован в безлунную ночь. Лезвие не блестит, и враг замечает его слишком поздно.', cost: 200, m: { crit: .08 } },
  { k: 'plague', s: 'hand', name: 'Чумной клинок', say: 'Травит врагов', tale: 'Глаз на клинке живой. Он следит за раной и не даёт ей закрыться.', cost: 350, m: { psn: 1 } },
  { k: 'thorn', s: 'hand', name: 'Кровавый шип', say: 'Лечит за убийство', tale: 'Шип пьёт кровь врага и отдаёт часть хозяину.', cost: 400, m: { leech: 2 } },
  { k: 'great', s: 'hand', name: 'Алый двуручник', say: 'Урон +12%', tale: 'Тяжёлый меч для тех, кто не любит бить дважды.', cost: 450, m: { dmg: 1.12 } },
  { k: 'necro', s: 'hand', name: 'Топор некроманта', say: 'Урон по боссам +20%', tale: 'Чем крупнее добыча, тем охотнее он кусает. Особенно любит хранителей этажей.', cost: 500, m: { boss: 1.2 } },
  { k: 'rift', s: 'hand', name: 'Меч разлома', say: 'Каждый шестой удар двойной', tale: 'В клинке застряла трещина между мирами. Иногда удар приходит сразу с двух сторон.', cost: 650, m: { six: 1 } },
  { k: 'doom', s: 'hand', name: 'Клинок рока', say: 'Урон +35%, когда вы ранены', tale: 'Просыпается, когда хозяин ранен, и бьёт так, будто это последний бой.', cost: 700, m: { low: 1.35 } },
  { k: 'moon', s: 'hand', name: 'Кровавая луна', say: 'Урон +20%', tale: 'Полумесяц на древке наливается красным перед каждым большим боем.', cost: 900, m: { dmg: 1.2 } },
  { k: 'abys', s: 'back', name: 'Щит бездны', say: 'Урон по вам −10%', tale: 'Пасть на щите глотает часть удара. Руку в неё лучше не совать.', cost: 300, m: { armor: .1 } },
  { k: 'wrai', s: 'back', name: 'Костяной щит', say: 'Урон по вам −18%', tale: 'Щит Ксарис. Его не купить, его можно только забрать.', win: 15, m: { armor: .18 } },
  { k: 'phoen', s: 'back', name: 'Щит феникса', say: 'Один раз поднимет после гибели', tale: 'Птица на щите сгорает вместо хозяина. Один раз за подъём.', cost: 1000, m: { life: 1 } },
  { k: 'brac', s: 'arms', name: 'Костяные наручи', say: 'Атака чаще на 12%', tale: 'Лёгкие, как кость птицы. Рука в них опережает мысль.', cost: 450, m: { haste: 1.12 } },
  { k: 'cind', s: 'body', name: 'Пепельный панцирь', say: 'Жжёт врагов рядом', tale: 'Под пластинами до сих пор течёт лава. Хозяина она греет, остальных сжигает.', cost: 600, m: { armor: .08, burn: 1 } },
  { k: 'void', s: 'body', name: 'Доспех пустоты', say: 'Урон по вам −15%', tale: 'Закрывает с шеи до пят. Говорят, внутри него всегда немного темнее, чем снаружи.', cost: 800, m: { armor: .15 } },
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
  { k: 'bookpt', s: 'book', name: 'Книга навыков', say: '+1 очко навыков, до трёх на героя', tale: 'Книга читает вас так же внимательно, как вы её.', cost: 400, max: 3 },
  { k: 'bookfork', s: 'book', name: 'Книга двух путей', say: 'Открывает обе стороны развилки', tale: 'Для тех, кто не хочет выбирать между двумя дорогами.', cost: 900, max: 1 }];
/** Сколько склянок одного вида можно нести. */
export const BAG = 5;
export const ware = k => WARES.find(w => w.k === k);
export const SLOTS = ['hand', 'back', 'body', 'arms', 'charm'];
/** Что надето: приходит из меню вместе с этажом. */
export const WORN = (() => { try { const g = JSON.parse(window.name).gear || {}, ok = s => ware(g[s])?.s === s ? g[s] : null; return Object.fromEntries(SLOTS.map(k => [k, ok(k)])); } catch { return Object.fromEntries(SLOTS.map(k => [k, null])); } })();
export const EDGE = (() => {
  const m = { dmg: 1, crit: 0, critx: 1, boss: 1, low: 1, leech: 0, psn: 0, six: 0, armor: 0, life: 0, haste: 1, burn: 0, flow: 1, gold: 1, xp: 1 }; for (const k of Object.values(WORN)) for (const [q, v] of Object.entries(k ? ware(k).m : {})) m[q] = q === 'armor' ? 1 - (1 - m.armor) * (1 - v) : v; let n = 0, t = 0, mute = false, bossT = 0; const buff = { power: 0, speed: 0 };
  return { ...m, buff,
    /** Множитель урона героя; w: враг или 'b', если это босс. */
    hit(p, w) { if (mute) return 1; if (m.psn) { if (w === 'b') bossT = 3; else w.psn = 3; } return m.dmg * (w === 'b' || w.D?.elite || w.D?.boss ? m.boss : 1) * (buff.power > 0 ? 1.8 : 1) * (p.hp < 50 ? m.low : 1) * (m.six && ++n % 6 === 0 ? 2 : 1); },
    /** Яд: каждые полсекунды понемногу от здоровья цели. */
    step(dt, foes, boss, hurtFoe, hurtBoss, p) { buff.power = Math.max(0, buff.power - dt); buff.speed = Math.max(0, buff.speed - dt); if (!(m.psn || m.burn) || (t += dt) < .5) return; t -= .5; mute = true; try { if (m.burn && p && !p.dead) { for (const f of foes) if (f.on && f.hp > 0 && f.s !== 'rise' && Math.hypot(f.x - p.x, f.z - p.z) < 2.6 && Math.abs((f.y || 0) - (p.y || 0)) < 2) hurtFoe(f, Math.max(1, (f.max || 60) * (f.D?.elite || f.D?.boss ? .003 : .014)), 1); if (boss && !boss.dead && Math.hypot(boss.x - p.x, boss.z - p.z) < 3.4) hurtBoss(5, 1); } for (const f of foes) if (f.psn > 0) { f.psn -= .5; if (f.on && f.hp > 0) hurtFoe(f, Math.max(1, (f.max || 60) * (f.D?.elite || f.D?.boss ? .003 : .012))); } if (bossT > 0) { bossT -= .5; if (boss && !boss.dead) hurtBoss(Math.max(2, (boss.max || 2000) * .002)); } } finally { mute = false; } } };
})();
