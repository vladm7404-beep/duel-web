// Командный бой: двор с видом под углом, две команды, боты. Здесь только правила, без экрана и связи.
import { Gun, WEAPONS, weaponById } from './core.js';
import { Map2, GIFT, fury, wrap, dice, FLOOR, WALL, PROP, FULL } from './maze.js';

export const HEROES = ['kon', 'lulu', 'vik', 'zuza', 'vados', 'sancho'], NAMES = { kon: 'Константиныч', lulu: 'Люлю', vik: 'Вальхалыч', zuza: 'Зуза', vados: 'ВАдос', sancho: 'Эль Санчо' };
export const R = .34, SPEED = 4, RANGE = 14, PVP = .8, RESPAWN = 3500, SHIELD = 1500, DASH_MS = 170, DASH_V = 13, DASH_CD = 3500, NADES = 2, NADE_MS = 1150, NADE_R = 2.7, KIT_MS = 14000, KIT_HP = 45;
export const MODES = { 2: { goal: 15, ms: 240000, map: 0 }, 5: { goal: 40, ms: 420000, map: 1 } };
/** Сколько клеток занимает предмет. */
export const SIZE = { cont: [6, 2], contv: [2, 6], crate: [1, 1], crate2: [1, 1], pile: [2, 2], barR: [1, 1], barS: [1, 1], car: [4, 2], carv: [2, 4], lift: [3, 2], block: [2, 1], blockv: [1, 2], pal: [1, 1], bags: [2, 1], bagsv: [1, 2], tyre: [1, 1], dump: [2, 1], bush: [1, 1], truck: [6, 2], truckv: [2, 6], pipes: [3, 1], pipesv: [1, 3], spool: [1, 1], tank: [3, 2], booth: [2, 2], shelf: [2, 1] };
const sizeOf = k => SIZE[k] || SIZE[k.endsWith('v') ? 'contv' : 'cont'], MIRROR = { contB: 'contR', contR: 'contB', contBv: 'contRv', contRv: 'contBv' };
// Половина двора: вторая получается поворотом на 180°, поэтому стороны равны.
// Цеха: прямоугольник стен с проёмами [x, y]. Пол внутри другой.
const YARDS = [
  { w: 36, h: 24, mid: [['pile', 17, 11]], halls: [{ x: 7, y: 3, w: 9, h: 8, gaps: [[10, 10], [11, 10], [15, 6], [15, 7], [7, 6], [7, 7]] }],
    half: [['shelf', 9, 5], ['crate', 13, 8], ['pal', 9, 9], ['crate2', 12, 4], ['truckv', 2, 15], ['block', 6, 13], ['car', 9, 14], ['barR', 14, 13], ['barS', 13, 13], ['bagsv', 4, 10], ['tyre', 8, 19], ['contB', 9, 20], ['bush', 1, 1], ['spool', 3, 4], ['blockv', 18, 6], ['crate2', 17, 2], ['dump', 3, 7], ['bags', 14, 17], ['crate', 6, 21], ['pipes', 19, 9]], kits: [[11.5, 6.5], [6.5, 17.5], [18.5, 4.5]], slab: [[1, 12, 5, 11]] },
  { w: 64, h: 44, mid: [['pile', 31, 21]], halls: [{ x: 8, y: 4, w: 13, h: 10, gaps: [[13, 13], [14, 13], [20, 8], [20, 9], [8, 8], [8, 9], [14, 4], [15, 4]] }, { x: 7, y: 29, w: 11, h: 10, gaps: [[17, 33], [17, 34], [11, 29], [12, 29], [11, 38], [12, 38]] }],
    half: [['shelf', 10, 6], ['shelf', 10, 11], ['shelf', 17, 6], ['crate2', 18, 11], ['pal', 12, 8], ['crate', 16, 10], ['barS', 19, 5], ['shelf', 9, 32], ['lift', 13, 35], ['crate2', 9, 36], ['pal', 15, 31], ['tyre', 8, 30], ['crate', 9, 35],
      ['contB', 23, 4], ['contGv', 29, 9], ['contRv', 23, 13], ['contB', 24, 30], ['contGv', 21, 34], ['truck', 14, 23], ['car', 3, 18], ['carv', 4, 24], ['tank', 24, 24], ['pipes', 18, 18], ['booth', 3, 11], ['block', 9, 17], ['block', 12, 17], ['bagsv', 21, 27], ['bags', 27, 19], ['barR', 27, 14], ['barS', 27, 15], ['dump', 23, 8], ['spool', 26, 9], ['bush', 1, 1], ['bush', 1, 42], ['bush', 6, 27], ['crate2', 5, 36], ['crate', 5, 37], ['tyre', 20, 41], ['pal', 28, 36], ['blockv', 27, 25], ['crate', 12, 21], ['barR', 9, 22], ['barS', 10, 26], ['crate2', 30, 3], ['pipesv', 31, 14], ['spool', 19, 30], ['bags', 24, 40], ['crate', 30, 33], ['car', 26, 34], ['dump', 14, 41], ['pal', 4, 5], ['spool', 5, 6], ['blockv', 5, 31], ['crate2', 24, 20], ['crate', 31, 26], ['tyre', 31, 38], ['shelf', 27, 11]], kits: [[15.5, 8.5], [12.5, 33.5], [21.5, 21.5], [3.5, 40.5], [29.5, 17.5]], slab: [[1, 15, 11, 13], [22, 10, 9, 14]] },
];
export class Yard {
  constructor(n) {
    const y = YARDS[n], m = this.map = Object.create(Map2.prototype); m.w = y.w; m.h = y.h; m.g = new Uint8Array(y.w * y.h).fill(FLOOR); this.w = y.w; this.h = y.h;
    for (let x = 0; x < y.w; x++) m.set(x, 0, WALL), m.set(x, y.h - 1, WALL); for (let k = 0; k < y.h; k++) m.set(0, k, WALL), m.set(y.w - 1, k, WALL);
    const back = ([x, v]) => [y.w - 1 - x, y.h - 1 - v]; this.walls = []; this.rooms = []; this.slabs = [...y.slab, ...y.slab.map(([a, c, w, h]) => [y.w - a - w, y.h - c - h, w, h])];
    for (const q of y.halls) for (const flip of [false, true]) { const at = c => flip ? back(c) : c, gap = new Set(q.gaps.map(c => at(c).join())), [x, v] = flip ? [y.w - q.x - q.w, y.h - q.y - q.h] : [q.x, q.y]; this.rooms.push([x, v, q.w, q.h]); for (let i = 0; i < q.w; i++) for (let j = 0; j < q.h; j++) if ((!i || !j || i === q.w - 1 || j === q.h - 1) && !gap.has([x + i, v + j].join())) { m.set(x + i, v + j, WALL); this.walls.push([x + i, v + j]); } }
    const turn = ([k, x, v]) => { const [a, b] = sizeOf(k); return [MIRROR[k] || k, y.w - x - a, y.h - v - b]; };
    this.things = [...y.mid, ...y.half, ...y.half.map(turn)].map(([k, x, v]) => { const [w, h] = sizeOf(k); for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) m.set(x + i, v + j, PROP); return { k, x, y: v, w, h }; });
    this.kits = [...y.kits, ...y.kits.map(([a, b]) => [y.w - a, y.h - b])];
  }
  /** Точки возрождения: своя треть двора. deep: сколько клеток от своей кромки. */
  spots(team, deep = Math.round(this.w * .22)) { const o = [], d = this.open ||= flood(this.map, 1.5, this.h / 2, null); for (let y = 1; y < this.h - 1; y++) for (let x = 1; x < deep; x++) { const X = team ? this.w - 1 - x : x; if (this.map.at(X, y) === FLOOR && d[y * this.w + X] >= 0) o.push([X + .5, y + .5]); } return o; }
}
/** Расстояния по клеткам до цели: по ним боты находят дорогу. */
export function flood(m, x, y, out) { const d = out || new Int16Array(m.w * m.h); d.fill(-1); const s = Math.floor(y) * m.w + Math.floor(x), q = [s]; d[s] = 0; for (let i = 0; i < q.length; i++) { const c = q[i]; for (const o of [1, -1, m.w, -m.w]) if (d[c + o] === -1 && m.g[c + o] === FLOOR) { d[c + o] = d[c] + 1; q.push(c + o); } } return d; }

export const rest = () => ({ mx: 0, my: 0, a: null, fire: false, swap: 0, nade: 0, dash: 0, load: 0 });
export class Battle {
  /** seats: { team, hero, bot, main, side } по порядку мест. */
  constructor(size, seats, seed = Math.random() * 1e9) {
    this.size = size; this.mode = MODES[size]; this.yard = new Yard(this.mode.map); this.map = this.yard.map; this.rnd = dice(seed); this.t = 0; this.state = 'play'; this.score = [0, 0]; this.nades = []; this.ev = []; this.nid = 0;
    this.kits = this.yard.kits.map(([x, y]) => ({ x, y, at: 0 }));
    this.units = seats.map((s, id) => {
      const gift = { hp: 1, speed: 1, blade: 1, reload: 1, mag: 1, rage: 0, ...GIFT[s.hero] }, arm = w => new Gun({ ...w, auto: true, reload: w.reload * gift.reload, mag: Math.round(w.mag * gift.mag) });
      const guns = [weaponById(s.main) || weaponById('r3'), weaponById(s.side) || WEAPONS[0], weaponById(s.blade)?.cls === 'melee' ? weaponById(s.blade) : weaponById('k1')].map(arm);
      return { id, team: s.team, hero: s.hero, bot: !!s.bot, gift, guns, slot: 0, full: Math.round(FULL * gift.hp), hp: 0, x: 0, y: 0, a: s.team ? Math.PI : 0, vx: 0, vy: 0, walk: 0, dead: true, back: 0, safe: 0, nades: NADES, kills: 0, deaths: 0, shotAt: -1e6, hurtAt: -1e6, dashAt: -1e6, dx: 0, dy: 0, did: rest(), mind: null };
    });
    for (const u of this.units) this.#spawn(u);
  }
  get left() { return Math.max(0, this.mode.ms - this.t); }
  gun(u) { return u.guns[u.slot]; }
  #spawn(u) {
    const foes = this.units.filter(o => o.team !== u.team && !o.dead), mates = this.units.filter(o => o !== u && o.team === u.team && !o.dead); let best = null, top = -1e9;
    for (const [x, y] of this.yard.spots(u.team)) { const far = Math.min(16, ...foes.map(f => Math.hypot(f.x - x, f.y - y))), pal = Math.min(12, ...mates.map(f => Math.hypot(f.x - x, f.y - y))), q = (this.t ? 0 : -Math.abs(y - this.yard.h / 2) * .7 - (u.team ? this.yard.w - x : x) * .5) + far - (far < 9 && foes.some(f => this.map.clear(f.x, f.y, x, y)) ? 12 : 0) + (pal < 1.4 ? -4 : -pal * .3) + this.rnd() * 3; if (q > top) { top = q; best = [x, y]; } }
    [u.x, u.y] = best; u.vx = u.vy = 0; u.hp = u.full; u.dead = false; u.safe = this.t + SHIELD; u.nades = NADES; u.a = u.team ? Math.PI : 0; u.mind = null; for (const g of u.guns) g.refill(); this.ev.push({ e: 'spawn', id: u.id });
  }
  /** Видит ли команда этого бойца. */
  seen(u, team) { return u.team === team || this.units.some(o => o.team === team && !o.dead && Math.hypot(o.x - u.x, o.y - u.y) < RANGE && this.map.clear(o.x, o.y, u.x, u.y)); }
  target(u, max = RANGE, dir = null, cone = Math.PI) { let best = null, top = 1e9; for (const f of this.units) { if (f.dead || f.team === u.team) continue; const d = Math.hypot(f.x - u.x, f.y - u.y), a = Math.atan2(f.y - u.y, f.x - u.x), o = dir === null ? 0 : Math.abs(wrap(a - dir)); if (d > max || o > cone || !this.map.clear(u.x, u.y, f.x, f.y)) continue; const q = d + o * 7; if (q < top) { top = q; best = { f, a, d }; } } return best; }
  hurt(u, n, by) {
    if (u.dead || this.t < u.safe || this.state !== 'play') return false; u.hp -= n; u.hurtAt = this.t; this.ev.push({ e: 'hit', id: u.id, by: by.id, n: Math.round(n) }); if (u.hp > 0) return false;
    u.hp = 0; u.dead = true; u.deaths++; u.back = this.t + RESPAWN; if (by !== u) { by.kills++; this.score[by.team]++; } else this.score[1 - u.team]++;
    this.ev.push({ e: 'kill', id: u.id, by: by.id }); if (Math.max(...this.score) >= this.mode.goal) this.#over(); return true;
  }
  #over() { if (this.state !== 'play') return; this.state = 'over'; this.ev.push({ e: 'over' }); }
  /** Движение одного бойца: отдельно, чтобы свой телефон считал его сразу, не дожидаясь хозяина. */
  move(u, i, dt) {
    const s = dt / 1000, l = Math.hypot(i.mx, i.my), k = l > 1 ? 1 / l : 1, v = SPEED * u.gift.speed * (this.gun(u).w.slow || 1), mx = i.mx * k * v, my = i.my * k * v, dash = this.t - u.dashAt < DASH_MS;
    if (dash) { u.vx = u.dx * DASH_V; u.vy = u.dy * DASH_V; } else { const e = 1 - Math.exp(-dt / 60); u.vx += (mx - u.vx) * e; u.vy += (my - u.vy) * e; }
    this.map.slide(u, u.vx * s, u.vy * s, R); u.walk += Math.min(9, Math.hypot(u.vx, u.vy)) * s;
    const want = i.a ?? (l > .15 ? Math.atan2(i.my, i.mx) : u.a); u.a = wrap(u.a + wrap(want - u.a) * (1 - Math.exp(-dt / (i.a === null ? 95 : 32))));
  }
  startDash(u, i) { if (this.t - u.dashAt < DASH_CD) return false; const l = Math.hypot(i.mx, i.my); u.dashAt = this.t; u.dx = l > .15 ? i.mx / l : Math.cos(u.a); u.dy = l > .15 ? i.my / l : Math.sin(u.a); return true; }
  tick(dt, inputs) {
    dt = Math.min(dt, 60); this.t += dt; if (this.state !== 'play') return; if (this.t >= this.mode.ms) return this.#over();
    for (const u of this.units) {
      const i = (u.bot ? think(this, u, dt) : inputs?.get(u.id)) || rest(); if (u.dead) { u.did = { ...i }; if (this.t >= u.back) this.#spawn(u); continue; }
      if (i.dash !== u.did.dash && this.startDash(u, i)) this.ev.push({ e: 'dash', id: u.id });
      if (i.swap !== u.did.swap) { u.slot = (u.slot + 1) % 3; this.gun(u).draw(this.t); this.ev.push({ e: 'swap', id: u.id }); }
      if (i.load !== u.did.load) this.#reload(u);
      if (i.nade !== u.did.nade && u.nades > 0) this.#throw(u, i);
      u.did = { swap: i.swap, nade: i.nade, dash: i.dash, load: i.load }; this.move(u, i, dt);
      const g = this.gun(u), ok = i.fire && (i.a === null || Math.abs(wrap(i.a - u.a)) < .4), e = g.tick(this.t, ok); if (e === 'shot') this.#fire(u, g.w); else if (e === 'loaded') this.ev.push({ e: 'loaded', id: u.id }); else if (e === 'spin') this.ev.push({ e: 'spin', id: u.id });
      if (!g.ammo && !g.reloading && this.t - u.shotAt > 250) this.#reload(u);
      for (const k of this.kits) if (this.t >= k.at && u.hp < u.full && Math.hypot(k.x - u.x, k.y - u.y) < .8) { k.at = this.t + KIT_MS; u.hp = Math.min(u.full, u.hp + KIT_HP); this.ev.push({ e: 'kit', id: u.id }); }
    }
    // Бойцы не стоят друг в друге.
    for (const a of this.units) for (const b of this.units) { if (b.id <= a.id || a.dead || b.dead) continue; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d < R * 2 && d > 1e-4) { const q = (R * 2 - d) / 2 / d; this.map.slide(a, -dx * q, -dy * q, R); this.map.slide(b, dx * q, dy * q, R); } }
    this.nades = this.nades.filter(n => {
      const s = dt / 1000, k = (this.t - n.t) / NADE_MS; if (k >= 1) { this.#boom(n); return false; }
      const w = Math.exp(-dt / 420); for (const c of ['x', 'y']) { const v = c === 'x' ? 'vx' : 'vy', was = n[c]; n[c] += n[v] * s; const m = this.map.at(n.x, n.y); if (m === WALL || (m === PROP && k > .5)) { n[c] = was; n[v] *= -.4; } } n.vx *= w; n.vy *= w; return true;
    });
  }
  #reload(u) { if (this.gun(u).reload(this.t)) this.ev.push({ e: 'load', id: u.id }); }
  #throw(u, i) { u.nades--; const a = i.a ?? u.a, v = 12.5; this.nades.push({ id: ++this.nid, by: u.id, x: u.x, y: u.y, vx: Math.cos(a) * v + u.vx * .3, vy: Math.sin(a) * v + u.vy * .3, t: this.t }); this.ev.push({ e: 'throw', id: u.id }); }
  #boom(n) { this.ev.push({ e: 'boom', x: n.x, y: n.y }); const by = this.units[n.by]; for (const u of this.units) { const d = Math.hypot(u.x - n.x, u.y - n.y); if (d > NADE_R || (u.team === by.team && u !== by) || !this.map.clear(n.x, n.y, u.x, u.y)) continue; this.hurt(u, 95 * (1 - .65 * d / NADE_R) * (u === by ? .5 : 1), by); } }
  /** Луч пули: ближайший соперник или преграда. */
  ray(u, a) { const wall = this.map.ray(u.x, u.y, a, RANGE), dx = Math.cos(a), dy = Math.sin(a); let len = wall, hit = null; for (const f of this.units) { if (f.dead || f.team === u.team) continue; const x = f.x - u.x, y = f.y - u.y, d = x * dx + y * dy; if (d < 0 || d > len || Math.abs(x * dy - y * dx) > R * 1.15) continue; len = Math.max(0, d - R * .6); hit = f; } return { len, hit }; }
  #fire(u, w) {
    u.shotAt = this.t; u.safe = 0; if (w.cls === 'melee') { const q = this.target(u, w.arm, u.a, 1.1); this.ev.push({ e: 'slash', id: u.id, h: !!q }); if (q) this.hurt(q.f, w.pvp * u.gift.blade * fury(u.hp / u.full, u.gift.rage), u); return; }
    const lens = [], sum = new Map(), k = PVP * fury(u.hp / u.full, u.gift.rage);
    for (let i = 0; i < w.pellets; i++) { const a = u.a + (this.rnd() - .5) * 2 * (w.pellets > 1 ? .16 : this.gun(u).spread * 1.4 + .012), r = this.ray(u, a); lens.push([a, r.len]); if (r.hit) sum.set(r.hit, (sum.get(r.hit) || 0) + w.cal.damage * k * (w.cls === 'sniper' ? 1.1 : 1 - .4 * Math.min(1, r.len / RANGE))); }
    this.ev.push({ e: 'shot', id: u.id, w: WEAPONS.findIndex(q => q.id === w.id), r: lens }); for (const [f, n] of sum) this.hurt(f, n, u);
  }

  // ---------- связь: снимок хозяина и его применение у гостя ----------
  snap() {
    const q = v => Math.round(v * 100), t = Math.round(this.t); return { t, st: this.state === 'play' ? 0 : 1, sc: this.score, k: this.kits.map(k => Math.max(0, Math.round(k.at - this.t))), n: this.nades.map(n => [n.id, q(n.x), q(n.y), Math.round(this.t - n.t)]),
      u: this.units.map(u => { const g = this.gun(u); return [q(u.x), q(u.y), q(u.a), Math.ceil(u.hp), u.dead ? Math.max(1, Math.round(u.back - this.t)) : 0, u.slot, Number.isFinite(g.ammo) ? g.ammo : -1, g.reloading ? Math.max(1, q(g.progress(this.t))) : 0, u.nades, u.kills, u.deaths, Math.round(Math.min(DASH_CD, this.t - u.dashAt)), Math.max(0, Math.round(u.safe - this.t)), q(u.vx), q(u.vy)]; }) };
  }
  /** Гость принимает снимок. me: своё место, его положение считает сам телефон и только подправляет. */
  apply(s, me) {
    const lag = s.t - this.t, T = this.t = Math.abs(lag) > 300 ? s.t : this.t + lag * .1; this.state = s.st ? 'over' : 'play'; this.score = s.sc; s.k.forEach((v, i) => { if (this.kits[i]) this.kits[i].at = v ? T + v : 0; }); this.nades = s.n.map(([id, x, y, a]) => ({ id, x: x / 100, y: y / 100, t: T - a, vx: 0, vy: 0, by: 0 }));
    s.u.forEach((d, i) => {
      const u = this.units[i]; if (!u) return; const was = u.dead, x = d[0] / 100, y = d[1] / 100; u.hp = d[3]; u.dead = d[4] > 0; u.back = T + d[4]; u.slot = d[5]; const g = this.gun(u); g.ammo = d[6] < 0 ? Infinity : d[6]; if (d[7]) g.reloadAt = T - d[7] / 100 * g.w.reload; else g.reloadAt = -1; u.nades = d[8]; u.kills = d[9]; u.deaths = d[10]; u.safe = T + d[12];
      const far = Math.hypot(u.x - x, u.y - y); if (i === me && !was && !u.dead && far < 1.6) { u.x += (x - u.x) * .12; u.y += (y - u.y) * .12; } else { u.tx = x; u.ty = y; u.ta = d[2] / 100; u.vx = d[13] / 100; u.vy = d[14] / 100; if (i === me || was !== u.dead || far > 3) { u.x = x; u.y = y; u.a = u.ta; } u.dashAt = T - d[11]; }
    });
  }
  /** Плавность чужих бойцов между снимками. */
  glide(dt, me) { const k = 1 - Math.exp(-dt / 70); for (const u of this.units) { if (u.id === me || u.dead || u.tx === undefined) continue; u.tx += u.vx * dt / 1000 * .8; u.ty += u.vy * dt / 1000 * .8; const x = u.x, y = u.y; u.x += (u.tx - u.x) * k; u.y += (u.ty - u.y) * k; u.a = wrap(u.a + wrap(u.ta - u.a) * k); u.walk += Math.min(.2, Math.hypot(u.x - x, u.y - y)); } }
}

/** Бот: ищет врага, держит дистанцию, прячется с малым здоровьем. Реакция и точность человеческие. */
export function think(b, u, dt) {
  const m = u.mind ||= { next: 0, goal: null, d: null, foe: null, since: 0, side: b.rnd() < .5 ? 1 : -1, err: 0, errAt: 0, i: rest(), burst: 0, skill: .75 + b.rnd() * .5 }, i = m.i, t = b.t; if (u.dead) return i;
  const g = b.gun(u), best = b.target(u, RANGE - 2), foe = best?.f || null; if (foe !== m.foe) { m.foe = foe; m.since = t; }
  if (t > m.next) {
    m.next = t + 350 + b.rnd() * 250; if (b.rnd() < .25) m.side = -m.side; let goal = null; const kits = b.kits.filter(k => t >= k.at - 1500);
    if (u.hp < u.full * .45 && kits.length) goal = kits.reduce((a, k) => Math.hypot(k.x - u.x, k.y - u.y) < Math.hypot(a.x - u.x, a.y - u.y) ? k : a);
    if (!goal) { const all = b.units.filter(f => f.team !== u.team && !f.dead); if (all.length) goal = all.reduce((a, f) => Math.hypot(f.x - u.x, f.y - u.y) + (f.id * 7 + u.id * 3) % 5 < Math.hypot(a.x - u.x, a.y - u.y) + (a.id * 7 + u.id * 3) % 5 ? f : a); else goal = { x: b.yard.w / 2 + .5, y: b.yard.h / 2 - 2 }; }
    if (b.map.at(goal.x, goal.y) === FLOOR) m.d = flood(b.map, goal.x, goal.y, m.d); m.heal = goal.at !== undefined;
    // Граната в скопление или за укрытие.
    if (u.nades && b.rnd() < .10 * m.skill) { const near = b.units.find(f => f.team !== u.team && !f.dead && Math.abs(Math.hypot(f.x - u.x, f.y - u.y) - 4.6) < 1.6); if (near) { m.toss = Math.atan2(near.y - u.y, near.x - u.x); i.nade++; } }
    if (best && u.hp < u.full * .4 && b.rnd() < .3) i.dash++;
  }
  // Дорога: на соседнюю клетку ближе к цели.
  let mx = 0, my = 0; if (m.d) { const w = b.map.w, cx = Math.floor(u.x), cy = Math.floor(u.y), here = m.d[cy * w + cx]; let top = here < 0 ? 1e9 : here, to = null; for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const v = m.d[(cy + c) * w + cx + a]; if (v < 0 || v >= top || (a && c && (m.d[cy * w + cx + a] < 0 || m.d[(cy + c) * w + cx] < 0))) continue; top = v; to = [cx + a + .5, cy + c + .5]; } if (to) { const l = Math.hypot(to[0] - u.x, to[1] - u.y) || 1; mx = (to[0] - u.x) / l; my = (to[1] - u.y) / l; } }
  i.a = null; i.fire = false;
  if (best) {
    const want = g.w.cls === 'shotgun' ? 2.6 : g.w.cls === 'sniper' ? 8.5 : 5.2, c = Math.cos(best.a), s = Math.sin(best.a), push = best.d > want + 1 ? 1 : best.d < want - 1 ? -1 : 0;
    if (!m.heal) { mx = c * push - s * m.side * .8; my = s * push + c * m.side * .8; if (b.map.at(u.x + mx * .8, u.y + my * .8) !== FLOOR) { m.side = -m.side; mx = -mx; my = -my; } }
    if (t > m.errAt) { m.errAt = t + 240; m.err = (b.rnd() + b.rnd() - 1) * (.20 / m.skill) * Math.min(1, .45 + 900 / (t - m.since + 900)); } i.a = wrap(best.a + m.err); m.burst -= dt; if (m.burst < -260 - 260 / m.skill) m.burst = 420 + b.rnd() * 500; i.fire = t - m.since > 430 / m.skill && m.burst > 0;
  } else if (m.toss !== undefined) { i.a = m.toss; m.toss = undefined; }
  i.mx = mx; i.my = my; return i;
}
const pick = (a, r) => a[r() * a.length | 0];
/** Свободные места занимают боты: герои в команде по возможности разные. */
export function fill(size, people, rnd = Math.random) {
  const seats = people.map(p => ({ ...p, bot: false })), arms = WEAPONS.filter(w => ['smg', 'rifle', 'shotgun'].includes(w.cls)); for (const team of [0, 1]) while (seats.filter(s => s.team === team).length < size) { const free = HEROES.filter(h => !seats.some(s => s.team === team && s.hero === h)); seats.push({ team, hero: pick(free.length ? free : HEROES, rnd), bot: true, main: pick(arms, rnd).id, side: 'p1' }); } return seats;
}
