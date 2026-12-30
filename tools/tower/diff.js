// Сложность подъёма. Приходит в адресе: #f6-torg-mage-d2. Без метки средняя.
/** dmg урон по герою, foe здоровье врагов, boss здоровье стражей и боссов, pack сколько врагов против карты, pace быстрота врагов, champ доля вожаков, heal сколько лечит фляга. */
export const DIFFS = [
  { dmg: .6, foe: .7, boss: .7, pack: 1.35, pace: .88, champ: 0, heal: 80 },
  { dmg: 1, foe: 1, boss: 1, pack: 1.5, pace: 1, champ: 0, heal: 60 },
  { dmg: 1.3, foe: 1.15, boss: 1.25, pack: 1.65, pace: 1.08, champ: .12, heal: 50 },
  { dmg: 1.7, foe: 1.3, boss: 1.55, pack: 1.8, pace: 1.16, champ: .22, heal: 40 }];
export const LEVEL = +(location.hash.match(/-d([0-3])/) || [0, 1])[1], DIFF = DIFFS[LEVEL];
/** Внизу башни врагов много, но они хрупкие; чем выше, тем крепче и больнее. */
export const frail = n => .65 + .06 * (n - 1), sting = n => .8 + .025 * (n - 1);
