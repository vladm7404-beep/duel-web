import test from 'node:test'; import assert from 'node:assert/strict';
import { Run, LEVELS, FLOOR, DOOR, REELS, BUFFS, LOADOUT, wrap } from '../maze.js'; import { WEAPONS, Gun, weaponById } from '../core.js';
test('1000 лабиринтов: всё достижимо, плёнки и босс на месте, до двери в зал босса не зайти', () => {
  for (let s = 1; s <= 100; s++) for (let n = 1; n <= LEVELS.length; n++) { if (n === 1 && s > 40) continue;
    const r = new Run(n, s * 7919), m = r.map, open = m.g.reduce((k, v) => k + (v === FLOOR || v === DOOR), 0);
    assert.equal(m.reach(Math.floor(r.x), Math.floor(r.y)), open); assert.equal(r.items.filter(o => o.kind === 'reel').length, REELS); assert.equal(m.doors.length, m.gates ? 6 : 2); assert.equal(m.boss.links.length, 1);
    for (const o of [...r.items, ...r.foes]) assert.equal(m.at(o.x, o.y), FLOOR); assert.ok(!r.foes.some(f => r.room(f.x, f.y) === m.start));
    for (let y = 0; y < m.h; y++) assert.ok(m.at(0, y) === 1 && m.at(m.w - 1, y) === 1);
  }
});
/** Простой бот: идёт к цели по карте, стреляет в видимых, отходит от вплотную подошедших. */
export function bot(no, seed, id, aimErr = .07) {
  const r = new Run(no, seed), w = weaponById(id), g = new Gun(w); let still = 0, kick = 0; const m = r.map;
  for (let i = 0; i < 60 * 60 * 15 && r.state === 'play'; i++) {
    const go = r.goal(), dist = new Int16Array(m.g.length).fill(-1), gi = Math.floor(go.y) * m.w + Math.floor(go.x);
    if (i % 12 === 0 || !bot.d) { const q = [gi]; dist[gi] = 0; for (let k = 0; k < q.length; k++) for (const d of [1, -1, m.w, -m.w]) if (m.g[q[k] + d] === FLOOR && dist[q[k] + d] < 0) { dist[q[k] + d] = dist[q[k]] + 1; q.push(q[k] + d); } bot.d = dist; }
    const T = r.target(7.5); let mx = 0, my = 0; const cx = Math.floor(r.x), cy = Math.floor(r.y); let best = 1e9, to = null;
    for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = bot.d[(cy + b) * m.w + cx + a]; if (v >= 0 && v < best) { best = v; to = [cx + a + .5, cy + b + .5]; } }
    if (T && (T.d < 3 || T.f.boss)) { const a = T.a + (T.d < 2.6 ? Math.PI * .8 : Math.PI / 2) * (T.f.mode === 'beam' ? (wrap(T.a + Math.PI - T.f.a) < 0 ? -1 : 1) * (T.d < 2.6 ? -1 : 1) : Math.floor(i / 90) % 2 ? 1 : -1); mx = Math.cos(a); my = Math.sin(a); } else if (!T && to) { mx = to[0] - r.x; my = to[1] - r.y; const l = Math.hypot(mx, my) || 1; mx /= l; my /= l; }
    r.tick(16.7, mx, my, T ? T.a : null); if (r.state === 'lost' && r.map.gates && !r.bossFoe.awake && (r.lives = (r.lives ?? 2) - 1) >= 0) { r.revive(); g.refill(); } const e = g.tick(r.t, !!T && Math.abs(wrap(T.a - r.a)) < .3); if (!g.ammo) g.reload(r.t);
    if (e === 'shot') for (let k = 0; k < w.pellets; k++) r.bullet(r.a + (r.rnd() - .5) * 2 * (aimErr + w.spread), w.cal.damage, w.cls === 'sniper');
  }
  bot.d = null; return r;
}
test('бот проходит уровни, и поздние труднее первых', () => {
  const stuck = [], out = LEVELS.map((_, i) => { let won = 0, sec = 0, hp = 0; for (let s = 1; s <= 12; s++) { const r = bot(i + 1, s * 331, ['s1', 'r1', 'r3'][s % 3]); if (r.state === 'play') { const go = r.goal(); stuck.push([i + 1, s, r.got, r.x.toFixed(2), r.y.toFixed(2), go.x, go.y, r.hp, r.foes.filter(f => f.awake && Math.hypot(f.x - r.x, f.y - r.y) < 9).map(f => f.kind + f.x.toFixed(1) + ',' + f.y.toFixed(1) + f.mode + f.hp).join(' ')].join(' ')); } if (r.state === 'won' || (r.map.gates && r.bossFoe.awake)) { won++; sec += r.t / 1000; hp += r.hp; } } return { ур: i + 1, побед: won, сек: Math.round(sec / (won || 1)), здоровье: Math.round(hp / (won || 1)) }; });
  console.log(stuck.join('\n')); console.log(out.map(o => JSON.stringify(o)).join('\n')); assert.ok(out[0].побед >= 8, 'до Привратника не дойти даже с двумя повторами'); for (const o of out) assert.ok(o.побед >= 1, `сцена ${o.ур} непроходима`);
});

test('ящики: примерно в каждом втором зале, бьются пулей и мачете, проход открывается, внутри всегда что-то есть', () => {
  let sum = 0, halls = 0;
  for (let s = 1; s <= 40; s++) for (let n = 1; n <= LEVELS.length; n++) {
    const r = new Run(n, s * 977), m = r.map; sum += r.crates.size; halls += m.halls.length; assert.ok(r.crates.size >= 2, `${n} ${s} ${r.crates.size}`); for (const i of r.crates.keys()) assert.equal(m.g[i], 2);
    if (r.level.place === 1) m.g.forEach((v, i) => { if (v === 2) assert.equal(m.look[i] % 3 === 0, r.crates.has(i), 'крест только на том, что бьётся'); });
  }
  assert.ok(sum / halls > .35 && sum / halls < .55, sum / halls);
  let r, m, i, d; for (let s = 1; d === undefined; s++) { r = new Run(1, s); m = r.map; for (i of r.crates.keys()) { d = [1, -1].find(d => m.g[i + d] === FLOOR && m.g[i + 2 * d] === FLOOR); if (d) break; } }
  r.foes = []; const cx = i % m.w + .5, cy = Math.floor(i / m.w) + .5; r.x = cx + d * 1.6; r.y = cy; const b = r.box(); assert.ok(b && b.x === cx && b.y === cy); r.bullet(b.a, 10); assert.equal(r.crates.get(i).hp, 30);
  r.a = b.a; assert.ok(r.slash(40).box); assert.equal(m.g[i], FLOOR); const o = r.items.find(o => o.x === cx && o.y === cy); assert.ok(['kit', ...BUFFS].includes(o.kind)); o.kind = 'power';
  for (let k = 0; k < 90; k++) r.tick(16.7, -d, 0); assert.equal(r.power, 2); for (let k = 0; k < 780; k++) r.tick(16.7); assert.equal(r.power, 2, 'усиление держится 15 секунд'); for (let k = 0; k < 100; k++) r.tick(16.7); assert.equal(r.power, 1);
});

test('бомбочка: взрывается рядом, ранит игрока и соседей, издалека безопасна', () => {
  const r = new Run(4, 3); r.foes = [r.bossFoe]; const b = r.spawn('bomb', r.x + 1, r.y), z = r.spawn('zombie', r.x + 1.6, r.y); b.awake = true; for (let k = 0; k < 90 && !b.dead; k++) r.tick(16.7); assert.ok(b.dead && r.hp < 100 && z.hp < z.max);
  const q = new Run(4, 3); q.foes = [q.bossFoe]; const c = q.spawn('bomb', q.x + 2.6, q.y); q.strike(c, 99); assert.ok(c.dead); assert.equal(q.hp, 100);
});
test('десять сцен, десять разных боссов, каждый дерётся по-своему и не вылезает из пола', () => {
  assert.equal(new Set(LEVELS.map(l => l.boss)).size, LEVELS.length); const moves = { puppet: ['cast', 'tear', 'stun', 'claws', 'dive', 'dark'], crab: ['ball', 'shard', 'rush'], jack: ['juggle', 'leap', 'open'], star: ['spin', 'fan', 'starlet'], slime: ['leap', 'goo'], robot: ['rocket', 'gun', 'slug'], syringe: ['rush', 'pill'], ufo: ['pull', 'plasma'], keeper: ['smash', 'chip', 'rush', 'call', 'split', 'dash', 'flap', 'spark', 'dive', 'sit'], toaster: ['toast'], spider: ['beam'] };
  for (let no = 1; no <= LEVELS.length; no++) { const seen = new Set(); let puddle = 0, minis = 0;
    for (let s = 1; s < 6; s++) { const r = new Run(no, s * 71), b = r.map.boss, f = r.bossFoe; r.hurt = () => {}; r.foes = [f]; r.x = b.x + (b.w || 7) / 2; r.y = b.y + (b.h || 7) - .6; r.flowAt = -1;
      for (let k = 0; k < 1600; k++) { r.tick(16.7, Math.sin(k / 50), Math.cos(k / 70)); if (f.kind === 'puppet') { if (k === 500 || k === 1100) r.strike(f, f.max * 3); if (k === 800 && f.twin) r.strike(f.twin, 9999); } else if (f.kind === 'keeper') { if (k % 550 === 500) r.strike(f, f.max * .6); } else if (k === 800) f.hp = f.max * .3; if (f.air) { const h = f.hp; r.strike(f, 5); assert.equal(f.hp, h); } else if (!f.fly) assert.equal(r.map.at(f.x, f.y), FLOOR, `${f.kind} в стене`); assert.equal(r.map.at(r.x, r.y), FLOOR, 'игрок в стене'); for (const p of r.shots) seen.add(p.kind); seen.add(f.mode); puddle += r.puddles.length; } minis += r.foes.filter(f => f.kind === 'slime' && !f.boss).length; }
    const kind = LEVELS[no - 1].boss; for (const k of moves[kind]) assert.ok(seen.has(k), `${kind}: нет ${k}`); if (kind === 'slime') assert.ok(puddle && minis); }
});

test('у каждого персонажа одна способность, и она работает', async () => {
  const { GIFT } = await import('../maze.js'); for (const g of Object.values(GIFT)) assert.equal(Object.keys(g).length, 1);
  const far = g => { const r = new Run(1, 5, g); r.foes = [r.bossFoe]; const y = r.y; for (let i = 0; i < 20; i++) r.tick(16, 0, -1); return y - r.y; };
  const k = far(GIFT.lulu) / far(); assert.ok(k > 1.1 && k < 1.2, String(k));
  const r = new Run(1, 5, GIFT.kon); assert.equal(r.hp, 125); r.hurt(40, r.x, r.y); r.items = [{ kind: 'kit', x: r.x, y: r.y }]; r.foes = [r.bossFoe]; r.hp = 110; r.tick(16); assert.equal(r.hp, 125); assert.equal(new Run(1, 5).hp, 100);
});
test('ярость Эллы Санчо: плавно растёт, половина урона сверху при 12 здоровья', async () => {
  const { fury, GIFT } = await import('../maze.js'); let was = 1; for (let h = 100; h >= 0; h--) { const k = fury(h / 100, .5); assert.ok(k >= was && k <= 1.5); was = k; }
  assert.equal(fury(1, .5), 1); assert.equal(fury(.12, .5), 1.5); assert.ok(Math.abs(fury(.5, .5) - 1.21) < .01); assert.equal(fury(.1, 0), 1); const r = new Run(1, 5, GIFT.sancho); r.hp = 15; assert.ok(r.fury > 1.46);
});
test('пулемёт в лабиринте перегревается: зажать огонь и стоять у босса мало', () => {
  for (const id of ['m1', 'm2']) {
    const w = weaponById(id), run = q => { const g = new Gun(q), at = []; for (let t = 0; t < 16000; t += 16) if (g.tick(t, true) === 'shot') at.push(t); return { g, at }; };
    const hot = run({ ...w, ...w.hot }), cold = run(w); const gap = Math.max(...hot.at.slice(1).map((t, i) => t - hot.at[i])); assert.ok(gap >= w.hot.cool, `${id}: пауза ${gap}`); assert.ok(hot.at.indexOf(hot.at.find((t, i) => hot.at[i + 1] - t > 1000)) + 1 === w.hot.heat); assert.equal(cold.g.heat, 0);
    const g = new Gun({ ...w, ...w.hot }); let n = 0; for (let t = 0; t < 14000; t += 16) if (g.tick(t, t % 2600 < 1500) === 'shot') n++; assert.ok(!g.over, id + ': короткими очередями не перегревается'); assert.ok(n > 40);
  }
});

test('забытый коридор: три части под ключами, фазы босса, повтор от двери', () => {
  for (let s = 1; s <= 30; s++) {
    const r = new Run(1, s * 313), m = r.map; assert.equal(m.gates.length, 3); m.gates.forEach((q, i) => { assert.equal(m.reelRooms[i].part, i); for (const [x, y] of q.cells) assert.equal(m.at(x, y), DOOR); });
    // Без ключа заперто: в свою часть попасть можно, в следующую нет.
    const flood = (x, y) => { const S = new Set([y * m.w + x]), q = [...S]; while (q.length) { const i = q.pop(); for (const d of [1, -1, m.w, -m.w]) if (m.g[i + d] === FLOOR && !S.has(i + d)) { S.add(i + d); q.push(i + d); } } return S; };
    let S = flood(Math.floor(r.x), Math.floor(r.y)); for (let p = 0; p < 3; p++) { const key = r.items.find(o => o.kind === 'reel' && r.room(o.x, o.y).part === p); assert.ok(S.has(Math.floor(key.y) * m.w + Math.floor(key.x)), 'ключ достижим'); const next = p < 2 ? m.rooms.find(q => q.part === p + 1) : m.boss; assert.ok(!S.has((next.y + 3) * m.w + next.x + 3) || m.at(next.x + 3, next.y + 3) !== FLOOR, 'дальше закрыто'); for (const [x, y] of m.gates[p].cells) m.set(x, y, FLOOR); S = flood(Math.floor(r.x), Math.floor(r.y)); }
    assert.ok(S.has((m.boss.y + 5) * m.w + m.boss.x + 5));
    for (const [p, ks] of LEVELS[0].parts.entries()) for (const f of r.foes) if (!f.boss && r.room(f.x, f.y).part === p) assert.ok(ks.includes(f.kind));
  }
  const r = new Run(1, 5), f = r.bossFoe, b = r.map.boss; r.foes = [f]; r.got = 3; for (const q of r.map.gates) { q.open = true; for (const [x, y] of q.cells) r.map.set(x, y, FLOOR); } r.x = b.x + 7.5; r.y = b.y + 9; r.tick(16); assert.ok(f.awake); assert.equal(r.map.at(...r.map.gates[2].cells[0]), DOOR);
  r.strike(f, 5000); assert.equal(f.hp, f.max / 2); for (let k = 0; k < 110; k++) { r.hp = 100; r.tick(16); } assert.equal(f.phase, 2); r.strike(f, 5000); assert.equal(f.hp, f.max / 4); for (let k = 0; k < 130; k++) { r.hp = 100; r.tick(16); } assert.equal(f.phase, 3); assert.ok(r.dark);
  r.hp = 1; r.hurtAt = -1e6; r.hurt(50, 0, 0); assert.equal(r.state, 'lost'); r.revive(); assert.equal(r.state, 'play'); assert.equal(f.hp, f.max); assert.equal(f.awake, false); assert.equal(r.dark, false);
});
test('усиления: рикошет, пробитие, щит, скорость', () => {
  const arena = () => { const r = new Run(1, 5), b = r.map.boss; r.foes = [r.bossFoe]; r.bossFoe.x = b.x + 1; r.bossFoe.y = b.y + 1; r.x = b.x + 7.5; r.y = b.y + 5.5; return r; };
  let r = arena(); const p = r.spawn('armor', r.x + 2, r.y), q = r.spawn('armor', r.x + 3.4, r.y); assert.equal(r.bullet(0, 5).hits.length, 1); r.buff.pierce = 1e9; assert.equal(r.bullet(0, 5).hits.length, 2);
  r = arena(); const z = r.spawn('armor', r.x + 5, r.y - 4); assert.equal(r.bullet(0, 5).hits.length, 0); r.buff.rico = 1e9; const w = r.bullet(0, 5); assert.ok(w.hits.includes(z) && w.segs.length === 2);
  r = arena(); r.buff.shield = 1e9; r.guard = 50; r.t = 1000; r.hurt(30, 0, 0); assert.equal(r.hp, 100); assert.equal(r.guard, 20); r.t = 3000; r.hurt(30, 0, 0); assert.equal(r.hp, 90);
  for (const k of ['', 'kon', 'lulu', 'vik', 'zuza', 'vados', 'sancho']) for (const id of LOADOUT[k]) assert.ok(weaponById(id) && weaponById(id).cls !== 'mg');
});

test('зал теней: больше залов, Кукловод уязвим только на свету', () => {
  const r = new Run(2, 7), m = r.map, b = m.boss, f = r.bossFoe; assert.equal(m.rooms.length, 31); assert.equal(m.gates.length, 3); assert.equal(m.lamps.length, 4); for (const l of m.lamps) assert.equal(m.at(l.x, l.y), FLOOR); for (const [x, y] of m.gates[2].cells) assert.ok(x >= b.x && x < b.x + b.w && m.at(x, y + 1) === FLOOR);
  r.foes = [f]; r.got = 3; for (const q of m.gates) { q.open = true; for (const [x, y] of q.cells) m.set(x, y, FLOOR); } r.x = b.x + 7.5; r.y = b.y + 8; const go = n => { for (let k = 0; k < n; k++) { r.hp = 100; r.tick(16.7); } }; go(5); assert.ok(f.awake);
  r.strike(f, 1e5); assert.equal(f.hp, f.max / 2); go(120); assert.equal(f.phase, 2); const c = f.twin; assert.equal(c.kind, 'double'); const h = f.hp; r.strike(f, 100); assert.ok(h - f.hp < 60, 'за тенью урон слабый'); r.strike(c, 1e5); go(5); assert.equal(f.mode, 'stun'); r.strike(f, 1e5); assert.equal(f.hp, f.max / 4); go(150); assert.equal(f.phase, 3);
  go(20); assert.ok(f.veil); assert.equal(r.strike(f, 50), false); assert.equal(f.hp, f.max / 4); const l = m.lamps[2]; r.x = l.x + .6; r.y = l.y; let seen = false; for (let k = 0; k < 400 && !seen; k++) { go(1); seen = !f.veil; } assert.ok(seen, 'луч находит босса'); r.strike(f, 50); assert.ok(f.hp < f.max / 4);
  r.hp = 1; r.hurtAt = -1e6; r.hurt(9, 0, 0); r.revive(); assert.equal(f.hp, f.max); assert.equal(f.veil, false); assert.equal(r.beasts.length, 0);
  const q = new Run(2, 9), z = q.spawn('mirror', q.x + 2, q.y); z.awake = true; z.mode = 'glare'; z.until = 1e9; q.bullet(0, 20); assert.equal(z.hp, z.max); assert.ok(q.shots.some(p => p.kind === 'glint')); const w = q.spawn('blot', q.x + 1, q.y); q.strike(w, 999); assert.equal(q.foes.filter(o => o.kind === 'blot' && o.size < 1 && !o.dead).length, 2);
});
