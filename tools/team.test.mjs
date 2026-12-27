import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { Battle, Yard, fill, rest, flood, HEROES, MODES, NADES, SIZE } from '../team.js'; import { FLOOR, dice } from '../maze.js';
import { weaponById } from '../core.js';
const bots = (n, seed) => new Battle(n, fill(n, [], dice(seed)), seed), run = (b, s, inp) => { for (let i = 0; i < s * 30 && b.state === 'play'; i++) { b.tick(33.3, inp); b.ev.length = 0; } return b; };
test('дворы честные и проходимые', () => {
  for (const n of [0, 1]) { const y = new Yard(n), m = y.map, d = flood(m, ...y.spots(0)[0]); let free = 0, open = 0; const used = new Set();
    for (const t of y.things) for (let i = 0; i < t.w; i++) for (let j = 0; j < t.h; j++) { const c = `${t.x + i},${t.y + j}`; assert.ok(!used.has(c), 'наложение ' + t.k + ' ' + c); used.add(c); }
    for (let i = 0; i < m.g.length; i++) { if (m.g[i] === FLOOR) { open++; if (d[i] >= 0) free++; } assert.equal(m.g[i], m.g[m.g.length - 1 - i]); } assert.equal(free, open, 'двор ' + n); for (const [x, y2] of y.kits) assert.equal(m.at(x, y2), FLOOR, `аптечка ${n} ${x},${y2}`); assert.ok(y.spots(0).length > 40); }
});
test('картинки есть для всего, что стоит во дворе', () => { const w = JSON.parse(fs.readFileSync(new URL('../art/world.json', import.meta.url))); for (const n of [0, 1]) for (const t of new Yard(n).things) assert.ok(w.w_yard[t.k], t.k); for (const h of HEROES) assert.equal(Object.keys(w["w_" + h]).length, 81); });
test('боты доигрывают бой, стороны равны', () => {
  for (const n of [2, 5]) { let blue = 0, kills = 0, time = 0; const N = 14; for (let s = 1; s <= N; s++) { const b = run(bots(n, s * 71), 400); assert.equal(b.state, 'over'); if (b.score[0] > b.score[1]) blue++; kills += b.score[0] + b.score[1]; time += b.t; for (const u of b.units) assert.ok(Number.isFinite(u.x) && b.map.at(u.x, u.y) === FLOOR); } console.log(`${n} на ${n}: синие ${blue} из ${N}, убийств за бой ${(kills / N).toFixed(1)}, длится ${(time / N / 1000).toFixed(0)} с`); assert.ok(blue > 1 && blue < N - 1); assert.ok(kills / N > MODES[n].goal * .5); }
});
test('граната, рывок, возрождение, аптечка', () => {
  const b = new Battle(2, [{ team: 0, hero: 'lulu', main: 's1', side: 'p1' }, { team: 1, hero: 'kon', main: 's1', side: 'p1' }], 3), [a, z] = b.units; a.x = 5.5; a.y = 12.5; z.x = 10.4; z.y = 12.5; a.safe = z.safe = 0; const i = { ...rest(), a: 0 }, inp = new Map([[0, i]]); b.tick(16, inp); i.nade++; for (let k = 0; k < 90; k++) b.tick(16, inp); assert.equal(a.nades, NADES - 1); assert.ok(z.hp < z.full, 'осколки ' + z.hp);
  const x = a.x; i.a = null; i.mx = 1; i.dash++; for (let k = 0; k < 12; k++) b.tick(16, inp); assert.ok(a.x - x > 1.6, String(a.x - x)); i.mx = 0; a.safe = 0; b.hurt(a, 500, z); assert.ok(a.dead); assert.equal(b.score[1], 1); for (let k = 0; k < 260; k++) b.tick(16, inp); assert.ok(!a.dead); a.hp = 20; [a.x, a.y] = [b.kits[0].x, b.kits[0].y]; b.tick(16, inp); assert.equal(a.hp, 65);
});
test('свои не ранят своих, ящик закрывает от пуль', () => {
  const b = new Battle(2, [{ team: 0, hero: 'vados', main: 'r3', side: 'p1' }, { team: 0, hero: 'zuza', main: 's1', side: 'p1' }, { team: 1, hero: 'kon', main: 's1', side: 'p1' }], 3), [a, m, z] = b.units; a.x = 4.5; a.y = 13.5; m.x = 11.5; m.y = 6.5; z.x = 9.5; z.y = 13.5; for (const u of b.units) u.safe = 0; const inp = new Map([[0, { ...rest(), a: 0, fire: true }]]); for (let k = 0; k < 60; k++) b.tick(16, inp); assert.equal(z.hp, z.full); z.x = 4.5; z.y = 16.4; m.x = 4.5; m.y = 14.8; inp.get(0).a = Math.PI / 2; for (let k = 0; k < 50; k++) b.tick(16, inp); assert.equal(m.hp, m.full); assert.ok(z.hp < z.full);
});
test('снимок переносит бой на другой телефон', () => { const h = bots(5, 9), g = bots(5, 9); run(h, 20); g.apply(JSON.parse(JSON.stringify(h.snap())), 0); h.units.forEach((u, i) => { assert.ok(Math.abs(u.x - (g.units[i].tx ?? g.units[i].x)) < .02); assert.equal(u.dead, g.units[i].dead); assert.equal(u.kills, g.units[i].kills); }); assert.deepEqual(h.score, g.score); console.log('снимок, байт:', JSON.stringify(h.snap()).length); run(g, 5); assert.ok(g.t > h.t); });
test('топор бьёт сильнее мачете и достаёт дальше, но реже', () => {
  const k1 = weaponById('k1'), k2 = weaponById('k2'); assert.ok(k2.pvp > k1.pvp && k2.arm > k1.arm && k2.slash > k1.slash && k2.reach > k1.reach && k2.rpm < k1.rpm); assert.ok(k2.pvp < 100, 'обычного бойца с полным здоровьем одним ударом не убивает');
  const b = new Battle(2, fill(2, [{ team: 0, hero: 'vik', main: 'r3', side: 'p1', blade: 'k2' }], () => .5), 7); assert.equal(b.units[0].guns[2].w.id, 'k2'); assert.equal(b.units[1].guns[2].w.id, 'k1');
});
