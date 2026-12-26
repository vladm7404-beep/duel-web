import test from 'node:test'; import assert from 'node:assert/strict';
import { Match, Gun, Body, WEAPONS, weaponById, WINS } from '../core.js';
function net(lag) {
  const n = { now: 0, q: [], overs: 0 };
  n.h = new Match(true, m => n.q.push([n.now + lag, 'g', m]), e => { if (e === 'over') n.overs++; });
  n.g = new Match(false, m => n.q.push([n.now + lag, 'h', m]), () => {});
  n.step = () => { n.now += 16; while (n.q.length && n.q[0][0] <= n.now) { const [, t, m] = n.q.shift(); n[t].receive(m, n.now); } n.h.tick(n.now); n.g.tick(n.now); };
  n.until = (c, max = 9e5) => { const e = n.now + max; while (!c()) { n.step(); assert.ok(n.now < e, 'не дождались'); } };
  return n;
}
test('по 4 ствола каждого вида, магазина хватает на победу', () => {
  for (const c of ['pistol', 'smg', 'rifle']) assert.equal(WEAPONS.filter(w => w.cls === c).length, 4);
  for (const w of WEAPONS) assert.ok(w.mag * w.cal.damage * w.pellets >= 100, w.name);
  for (const c of ['shotgun', 'sniper']) assert.equal(WEAPONS.filter(w => w.cls === c).length, 2);
});
test('урон только от калибра', () => {
  const n = net(30); n.h.ready(0); n.g.ready(0); n.until(() => n.h.state === 'fight' && n.g.state === 'fight');
  n.h.hitEnemy(weaponById('p1')); n.h.hitEnemy(weaponById('s1')); for (let i = 0; i < 20; i++) n.step();
  assert.equal(n.g.hp, 80); assert.equal(n.h.enemyHp, 80);
});
test('200 случайных матчей: счёт всегда сходится', () => {
  for (let s = 0; s < 200; s++) {
    const n = net(5 + Math.random() * 300);
    for (let game = 1; game <= 2; game++) {
      n.h.ready(n.now); n.step(); n.g.ready(n.now);
      const a = WEAPONS[Math.random() * 12 | 0], b = WEAPONS[Math.random() * 12 | 0];
      n.until(() => { if (Math.random() < .03) n.h.hitEnemy(a); if (Math.random() < .03) n.g.hitEnemy(b); return n.h.state === 'over' && n.g.state === 'over'; });
      assert.deepEqual([n.h.my, n.h.enemy], [n.g.enemy, n.g.my]); assert.equal(Math.max(n.h.my, n.g.my), WINS); assert.equal(n.overs, game);
    }
  }
});
test('мусор из сети не ломает матч', () => {
  const n = net(5); n.h.ready(0); n.g.ready(0); n.until(() => n.g.state === 'fight' && n.h.state === 'fight');
  for (const m of ['', '|', 'T', 'T|1|zz', 'P|x|y', 'P|1|', 'E|1|1|99|-4', 'S|-1', null, {}, 'Z|1']) { n.g.receive(m, n.now); n.h.receive(m, n.now); }
  assert.equal(n.g.hp, 100); assert.equal(n.g.state, 'fight'); assert.equal(n.h.state, 'fight');
});
test('темп огня и полуавтомат', () => {
  const fire = id => { const g = new Gun(weaponById(id)); g.tick(0, false); let k = 0; for (let t = 16; t < 2000; t += 16) if (g.tick(t, true) === 'shot') k++; return k; };
  assert.ok(fire('s4') >= 29 && fire('s4') <= 31); assert.equal(fire('p1'), 1);
});
test('зоны попадания', () => {
  const p = (cx, h, c = .9) => { const a = Array.from({ length: 33 }, () => ({ x: cx, y: -.42 * h, c })); const s = (i, x, y) => a[i] = { x: cx + x * h, y: y * h, c };
    s(7, -.04, -.42); s(8, .04, -.42); s(11, -.12, -.3); s(12, .12, -.3); s(13, -.17, -.14); s(14, .17, -.14); s(15, -.19, .01); s(16, .19, .01); s(23, -.08, 0); s(24, .08, 0); s(25, -.09, .24); s(26, .09, .24); s(27, -.09, .46); s(28, .09, .46); return a; };
  const b = Body.from(p(0, .8), 0);
  assert.ok(b.hit(0, -.336) && b.hit(0, -.12) && b.hit(-.07, .28)); assert.ok(!b.hit(0, .3) && !b.hit(0, -.48) && !b.hit(.25, -.12));
  assert.ok(!Body.from(p(.3, .8), 0).hit(0, 0)); assert.equal(Body.from(p(0, .8, .2), 0), null);
});
test('дробь: урон по числу попавших дробин, мачете в дуэли не действует', () => {
  const n = net(10); n.h.ready(0); n.g.ready(0); n.until(() => n.h.state === 'fight' && n.g.state === 'fight'); const run = () => { for (let i = 0; i < 6; i++) n.step(); };
  n.h.hitEnemy(weaponById('d1'), 3); run(); assert.equal(n.g.hp, 73); n.g.receive('T|1|d1|900', n.now); assert.equal(n.g.hp, 1); n.g.receive('T|1|k1|1', n.now); assert.equal(n.g.hp, 1); n.g.receive('T|1|p1|50', n.now); assert.equal(n.g.hp, 0);
});
test('смена ствола прерывает перезарядку и не дарит патроны', () => { const g = new Gun(weaponById('p1')); g.tick(0, false); g.tick(500, true); assert.equal(g.ammo, 16); g.reload(600); g.draw(700); assert.ok(!g.reloading); assert.equal(g.ammo, 16); g.tick(710, false); assert.equal(g.tick(800, true), ''); });
