import test from 'node:test'; import assert from 'node:assert/strict';
import { Horde, plan, crowd, touches, axes, axesDrag, heading, project, wrap, ZOMBIES } from '../horde.js'; import { weaponById, WEAPONS, Gun } from '../core.js';
test('волны растут, но не толпой', () => {
  assert.equal(plan(1).length, 5); assert.equal(plan(2).length, 7); assert.ok(plan(5).includes('brute') && !plan(4).includes('brute')); assert.ok(!plan(2).includes('runner') && plan(4).includes('runner'));
  assert.equal(crowd(1), 2); assert.equal(crowd(3), 3); for (let w = 1; w < 60; w++) { assert.ok(plan(w).length <= 27); assert.ok(crowd(w) <= 5); }
});
// Бот поворачивается к ближайшему и стреляет с человеческой точностью.
export function bot(id, skill, seed) {
  let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, h = new Horde(rnd), g = new Gun(weaponById(id)); let look = 0, t = 0, press = false, max = 0, aim = null;
  while (h.state !== 'over' && t < 30 * 60e3 && h.wave < 40) {
    t += 16; h.tick(16, look); const al = h.list.filter(z => !z.dead); max = Math.max(max, al.length); assert.ok(al.length <= crowd(Math.max(1, h.wave)));
    if (!aim || aim.dead || !h.list.includes(aim) || (aim.d > 3 && al.some(q => q.d < 1.6))) aim = al.sort((a, b) => a.d - b.d)[0]; const z = aim; let on = false;
    if (z) { const d = wrap(z.az - look); look += Math.sign(d) * Math.min(Math.abs(d), 1.8 * .016); on = Math.abs(d) < .06; }
    press = g.w.auto ? on : on && !press; if ((!on || !g.ammo) && g.ammo < g.w.mag * (z ? .01 : .9)) g.reload(t);
    if (g.tick(t, press) === 'shot' && z && rnd() < skill) h.hit(z, g.w.cal.damage);
  }
  return h.wave;
}
test('баланс: каждым стволом проходится начало, бесконечно не проходится никаким', () => {
  for (const w of WEAPONS) { const r = [1, 2, 3, 4, 5, 6].map(i => bot(w.id, .55, i * 991)).sort((a, b) => a - b); console.log(w.name.padEnd(9), 'волны', r.join(' ')); assert.ok(r[2] >= 3, w.name + ' слишком слаб'); assert.ok(r[3] < 40, w.name + ' непобедим'); }
});
test('без стрельбы зомби доходят и побеждают, а пауза между волнами есть', () => {
  const h = new Horde(() => .5); let t = 0; while (h.state !== 'over') { h.tick(16, 0); t += 16; assert.ok(t < 2e5); } assert.ok(t > 15000);
  const k = new Horde(); while (k.wave < 1) k.tick(16, 0); while (k.state === 'wave') { k.tick(16, 0); for (const z of k.list) if (!z.dead) k.hit(z, 999); } assert.equal(k.state, 'break'); assert.equal(k.kills, 5); assert.ok(k.ends - k.t >= 11000);
});
test('поворот телефона двигает зомби правильно', () => {
  const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} ${b}`);
  const n = axes(0, 90, 0, 0); near(heading(n), 0); near(n.up[2], 1);
  assert.ok(project(n, .3, 5, 0).x > 0, 'зомби справа виден справа'); assert.ok(project(n, 0, 5, 1).y < 0, 'высокое сверху'); assert.equal(project(n, Math.PI, 5, 0), null);
  // Поворот влево увеличивает alpha: цель впереди уходит вправо.
  assert.ok(project(axes(20, 90, 0, 0), 0, 5, 0).x > 0); near(heading(axes(20, 90, 0, 0)), -20 * Math.PI / 180);
  // Горизонтально: верх телефона слева (угол экрана 90). Датчик: gamma -90.
  const l = axes(0, 0, -90, 90); near(l.up[2], 1); near(l.fwd[2], 0); assert.ok(project(l, heading(l) + .2, 5, 0).x > 0);
  const r = axes(0, 0, 90, 270); near(r.up[2], 1); assert.ok(project(r, heading(r) + .2, 5, 0).x > 0);
  const d = axesDrag(.4, .1); near(heading(d), .4); assert.ok(project(d, .6, 5, 0).x > 0); near(project(d, .4, 5, Math.tan(.1) * 5).y, 0);
});
test('зоны зомби', () => { for (const k in ZOMBIES) { assert.ok(touches(k, 0, .9) && touches(k, 0, .6) && touches(k, .05, .2)); assert.ok(!touches(k, .4, .6) && !touches(k, 0, 1.1) && !touches(k, .16, .93)); } });
