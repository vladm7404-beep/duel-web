// Снаряжение из магазина: что продаётся, что даёт и как надето. Правила читают и меню, и сам этаж.
/** s: hand оружие, back щит; say: что даёт; cost: цена, win: не продаётся, а достаётся за этаж; m: поправки. */
export const WARES = [
  { k: 'night', s: 'hand', name: 'Ночной клинок', say: 'Крит чаще на 8%', cost: 200, m: { crit: .08 } },
  { k: 'plague', s: 'hand', name: 'Чумной клинок', say: 'Травит врагов', cost: 350, m: { psn: 1 } },
  { k: 'thorn', s: 'hand', name: 'Кровавый шип', say: 'Лечит за убийство', cost: 400, m: { leech: 2 } },
  { k: 'great', s: 'hand', name: 'Алый двуручник', say: 'Урон +12%', cost: 450, m: { dmg: 1.12 } },
  { k: 'necro', s: 'hand', name: 'Топор некроманта', say: 'Урон по боссам +20%', cost: 500, m: { boss: 1.2 } },
  { k: 'rift', s: 'hand', name: 'Меч разлома', say: 'Каждый шестой удар двойной', cost: 650, m: { six: 1 } },
  { k: 'doom', s: 'hand', name: 'Клинок рока', say: 'Урон +35%, когда вы ранены', cost: 700, m: { low: 1.35 } },
  { k: 'moon', s: 'hand', name: 'Кровавая луна', say: 'Урон +20%', cost: 900, m: { dmg: 1.2 } },
  { k: 'abys', s: 'back', name: 'Щит бездны', say: 'Урон по вам −10%', cost: 300, m: { armor: .1 } },
  { k: 'wrai', s: 'back', name: 'Костяной щит', say: 'Урон по вам −18%', win: 15, m: { armor: .18 } },
  { k: 'phoen', s: 'back', name: 'Щит феникса', say: 'Один раз поднимет после гибели', cost: 1000, m: { life: 1 } }];
export const ware = k => WARES.find(w => w.k === k);
/** Что надето: приходит из меню вместе с этажом. */
export const WORN = (() => { try { const g = JSON.parse(window.name).gear || {}, ok = s => ware(g[s])?.s === s ? g[s] : null; return { hand: ok('hand'), back: ok('back') }; } catch { return { hand: null, back: null }; } })();
export const EDGE = (() => {
  const m = { dmg: 1, crit: 0, boss: 1, low: 1, leech: 0, psn: 0, six: 0, armor: 0, life: 0 }; for (const k of [WORN.hand, WORN.back]) if (k) Object.assign(m, ware(k).m); let n = 0, t = 0, mute = false, bossT = 0;
  return { ...m,
    /** Множитель урона героя; w: враг или 'b', если это босс. */
    hit(p, w) { if (mute) return 1; if (m.psn) { if (w === 'b') bossT = 3; else w.psn = 3; } return m.dmg * (w === 'b' || w.D?.elite || w.D?.boss ? m.boss : 1) * (p.hp < 50 ? m.low : 1) * (m.six && ++n % 6 === 0 ? 2 : 1); },
    /** Яд: каждые полсекунды понемногу от здоровья цели. */
    step(dt, foes, boss, hurtFoe, hurtBoss) { if (!m.psn || (t += dt) < .5) return; t -= .5; mute = true; try { for (const f of foes) if (f.psn > 0) { f.psn -= .5; if (f.on && f.hp > 0) hurtFoe(f, Math.max(1, (f.max || 60) * (f.D?.elite || f.D?.boss ? .003 : .012))); } if (bossT > 0) { bossT -= .5; if (boss && !boss.dead) hurtBoss(Math.max(2, (boss.max || 2000) * .002)); } } finally { mute = false; } } };
})();
