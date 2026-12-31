// Сложность подъёма. Приходит в адресе: #f6-torg-mage-d2. Без метки средняя.
/** dmg урон по герою, foe здоровье врагов, boss здоровье стражей и боссов, pack сколько врагов в отряде, live сколько живых сразу, pace быстрота врагов, champ доля вожаков, two сколько вожаков на весь этаж, послабее, heal сколько лечит фляга, xp опыт. */
export const DIFFS = [
  { dmg: .6, foe: 2.3, boss: .7, pack: 4, live: 8, pace: .88, champ: 0, heal: 80, xp: 0.8 },
  { dmg: 1, foe: 3.8, boss: 1, pack: 5, live: 9, pace: 1, champ: 0, two: 2, heal: 60, xp: 1 },
  { dmg: 1.3, foe: 4.2, boss: 1.25, pack: 5, live: 10, pace: 1.08, champ: .12, heal: 50, xp: 1.3 },
  { dmg: 1.7, foe: 4.7, boss: 1.55, pack: 6, live: 11, pace: 1.16, champ: .22, heal: 40, xp: 1.7 }];
export const LEVEL = +(location.hash.match(/-d([0-3])/) || [0, 1])[1], DIFF = DIFFS[LEVEL];
/** Врагов мало, но каждый успевает показать свои удары; чем выше, тем крепче и больнее. */
export const frail = n => .7 + .016 * (n - 1), sting = n => .8 + .025 * (n - 1);

/** Стрелки и те, кто и так крепкий, прибавляют меньше: за ними скучно бегать и долго бить. */
export const bulk = D => D.ai === 'shoot' ? .68 : D.hp > 125 ? .72 : 1;
