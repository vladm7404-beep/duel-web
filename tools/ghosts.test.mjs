import test from 'node:test'; import assert from 'node:assert/strict';
import { Haunt, plan, crowd, touches, axes, axesDrag, heading, project, wrap } from '../ghosts.js'; import { weaponById, WEAPONS, Gun } from '../core.js';
test('волны растут, но не толпой', () => {
  assert.equal(plan(1).length, 5); assert.equal(plan(2).length, 7); assert.ok(plan(5).includes('lord') && !plan(4).includes('lord')); assert.ok(!plan(2).includes('imp') && plan(4).includes('imp'));
  assert.equal(crowd(1), 2); assert.equal(crowd(3), 3); for (let w = 1; w < 60; w++) { assert.ok(plan(w).length <= 27); assert.ok(crowd(w) <= 5); }
});
// Бот поворачивается к цели по обеим осям со скоростью человека, рука дрожит.
export function bot(id, shake, seed) {
  let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, h = new Haunt(rnd), g = new Gun(weaponById(id)); let az = 0, el = 0, t = 0, press = false, aim = null, shots = 0, hits = 0;
  while (h.state !== 'over' && t < 40 * 60e3 && h.wave < 40) {
    t += 16; h.tick(16, az); const al = h.list.filter(z => !z.dead); assert.ok(al.length <= crowd(Math.max(1, h.wave)));
    if (!aim || aim.dead || !h.list.includes(aim) || (aim.d > 3 && al.some(q => q.d < 1.8))) aim = al.sort((a, b) => a.d - b.d)[0];
    const z = aim; let on = false;
    if (z) { const dx = wrap(z.az - az), dy = z.el - el, d = Math.hypot(dx, dy), v = Math.min(d, 1.7 * .016) * Math.min(1, .25 + d * 4); if (d > 1e-6) { az += dx / d * v; el += dy / d * v; } on = d < .09; }
    press = g.w.auto ? on : on && !press; if (!g.ammo || (!z && g.ammo < g.w.mag * .9)) g.reload(t);
    if (g.tick(t, press) === 'shot' && z) {
      const w = g.w, k = ({ wraith: 1.35, imp: .9, lord: 2 })[z.kind], n01 = () => rnd() + rnd() + rnd() - 1.5, ex = n01() * shake * (w.zoom > 2 ? .55 : 1), ey = n01() * shake * (w.zoom > 2 ? .55 : 1); let n = 0;
      if (w.cls === 'melee') { if (z.d <= w.reach && h.hit(z, w.cal.damage) === 'kill') h.hp = Math.min(100, h.hp + w.heal); continue; }
      // Разброс в долях кадра переводим в угол: фокус около 1.48 короткой стороны.
      for (let i = 0; i < w.pellets; i++) { const a = rnd() * 6.28, r = Math.sqrt(rnd()) * (w.pellets > 1 ? w.spread : 0) / 1.48; if (touches((wrap(z.az - az) + ex + Math.cos(a) * r) * z.d / k, (el - z.el + ey + Math.sin(a) * r) * z.d / k)) n++; }
      if (n) h.hit(z, w.cal.damage * n);
    }
  }
  return h.wave;
}
test('баланс: каждым стволом проходится начало, бесконечно не проходится никаким', () => {
  for (const w of WEAPONS) { const r = [1, 2, 3, 4, 5, 6].map(i => bot(w.id, .11, i * 991)).sort((a, b) => a - b); console.log(w.name.padEnd(9), 'волны', r.join(' ')); assert.ok(r[2] >= 3, w.name + ' слишком слаб'); assert.ok(r[3] < 40, w.name + ' непобедим'); }
});
test('без стрельбы призраки долетают и побеждают, а пауза между волнами есть', () => {
  const h = new Haunt(() => .5); let t = 0; while (h.state !== 'over') { h.tick(16, 0); t += 16; assert.ok(t < 2e5); } assert.ok(t > 15000);
  const k = new Haunt(); while (k.wave < 1) k.tick(16, 0); while (k.state === 'wave') { k.tick(16, 0); for (const z of k.list) if (!z.dead) k.hit(z, 999); } assert.equal(k.state, 'break'); assert.equal(k.kills, 5); assert.ok(k.ends - k.t >= 11000);
});
test('поворот телефона двигает призраков правильно', () => {
  const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} ${b}`);
  const n = axes(0, 90, 0, 0); near(heading(n), 0); near(n.up[2], 1);
  assert.ok(project(n, .3, 0, 5).x > 0, 'призрак справа виден справа'); assert.ok(project(n, 0, .2, 5).y < 0, 'высокое сверху'); assert.equal(project(n, Math.PI, 0, 5), null);
  // Поворот влево увеличивает alpha: цель впереди уходит вправо.
  assert.ok(project(axes(20, 90, 0, 0), 0, 0, 5).x > 0); near(heading(axes(20, 90, 0, 0)), -20 * Math.PI / 180);
  // Горизонтально: верх телефона слева (угол экрана 90). Датчик: gamma -90.
  const l = axes(0, 0, -90, 90); near(l.up[2], 1); near(l.fwd[2], 0); assert.ok(project(l, heading(l) + .2, 0, 5).x > 0);
  const r = axes(0, 0, 90, 270); near(r.up[2], 1); assert.ok(project(r, heading(r) + .2, 0, 5).x > 0);
  const d = axesDrag(.4, .1); near(heading(d), .4); assert.ok(project(d, .6, 0, 5).x > 0); near(project(d, .4, .1, 5).y, 0);
});
test('зоны призрака', () => { assert.equal(touches(0, .33), 'head'); assert.equal(touches(0, 0), 'body'); assert.equal(touches(.28, .1), 'body'); for (const [x, y] of [[.4, 0], [0, -.48], [0, .6], [.22, .35]]) assert.equal(touches(x, y), ''); });
test('призраки прилетают с разной высоты, а после удара меняют угол', () => {
  const h = new Haunt(); const up = [], down = []; let moved = 0; while (h.state !== 'over') { const was = h.list.map(z => [z, z.az0]); for (const { e, z } of h.tick(16, 0)) { if (e === 'spawn') (z.el0 > 0 ? up : down).push(z); if (e === 'bite') { assert.equal(z.d, 5); if (was.find(q => q[0] === z)?.[1] !== z.az0) moved++; } } }
  assert.ok(moved > 3); const m = new Haunt(); let hi = 0, lo = 0; for (let t = 0; t < 4e5 && m.wave < 6; t += 16) for (const { e, z } of m.tick(16, 0)) if (e === 'spawn') { z.el0 > 0 ? hi++ : lo++; m.hit(z, 999); } assert.ok(hi > 5 && lo > 5, `${hi} ${lo}`);
});
test('волна не кончается раньше последнего призрака', () => {
  const h = new Haunt(); for (let t = 0; t < 6e5 && h.wave < 9; t += 16) { for (const { e } of h.tick(16, 0)) if (e === 'clear') assert.equal(h.kills, Array.from({ length: h.wave }, (_, i) => plan(i + 1).length).reduce((a, b) => a + b)); for (const z of h.list) if (!z.dead) h.hit(z, 999); }
  assert.equal(h.wave, 9);
});
test('мачете не удерживает двоих вплотную', () => {
  const k = weaponById('k1'), h = new Haunt(() => .5), g = new Gun(k); h.skip(); while (h.wave < 1) h.tick(16, 0); h.queue = []; h.next = 1e9;
  const two = [0, 1].map(i => ({ id: 90 + i, kind: 'wraith', hp: 1e6, d: 1.5, slow: 0, hurt: -1e6, bite: h.t + 900, phase: i, dead: 0, az: i, az0: i, el: 0, el0: 0, born: h.t, dash: 1e9 })); h.list = two; g.tick(0, false);
  for (let t = 16, i = 0; t < 12000; t += 16) { h.tick(16, 0); if (g.tick(t, true) === 'shot') h.hit(two[i++ % 2], k.cal.damage); if (h.hp < 100) return; } assert.fail('двое не достали игрока за 12 секунд');
});
