// Режим «Лабиринт»: залы, обитатели, боссы. Здесь только правила, без экрана. Единица длины: клетка.
export const PLACES = ['Склад реквизита', 'Больница ужасов', 'Космическая станция', 'Пиратский корабль', 'Безумный цирк'].map(name => ({ name }));
// У каждой сцены свой босс, без повторов.
export const BOSSES = { duck: 'Мама-утка', toaster: 'Шеф-тостер', spider: 'Камера-паук', star: 'Морская звезда', slime: 'Радужный слизень', robot: 'Робот-громила', syringe: 'Доктор Шприц', ufo: 'Летающая тарелка', crab: 'Капитан Краб', jack: 'Клоун из коробки' };
export const LEVELS = [
  { boss: 'duck', place: 0, cols: 3, rows: 3, crowd: 3, kinds: ['zombie', 'zombie', 'duck'] },
  { boss: 'toaster', place: 1, cols: 3, rows: 3, crowd: 3.2, kinds: ['zombie', 'ghost', 'toaster'] },
  { boss: 'spider', place: 2, cols: 3, rows: 4, crowd: 3, kinds: ['ghost', 'cactus', 'toaster', 'zombie'] },
  { boss: 'star', place: 3, cols: 3, rows: 4, crowd: 3.2, kinds: ['crab', 'crab', 'bomb', 'zombie'] },
  { boss: 'slime', place: 4, cols: 4, rows: 3, crowd: 3.3, kinds: ['bomb', 'duck', 'toaster', 'zombie'] },
  { boss: 'robot', place: 0, cols: 4, rows: 3, crowd: 3.7, kinds: ['duck', 'zombie', 'cactus', 'toaster'] },
  { boss: 'syringe', place: 1, cols: 4, rows: 4, crowd: 3.5, kinds: ['ghost', 'zombie', 'toaster', 'duck', 'cactus'] },
  { boss: 'ufo', place: 2, cols: 4, rows: 4, crowd: 3.2, kinds: ['ghost', 'cactus', 'toaster', 'duck', 'zombie'] },
  { boss: 'crab', place: 3, cols: 4, rows: 4, crowd: 3.7, kinds: ['crab', 'bomb', 'ghost', 'crab', 'cactus'] },
  { boss: 'jack', place: 4, cols: 4, rows: 4, crowd: 3.8, kinds: ['bomb', 'crab', 'toaster', 'duck', 'ghost', 'cactus'] },
];
export const FOES = {
  zombie: { hp: 70, speed: 1.75, r: .3, bite: 9 }, ghost: { hp: 55, speed: 1.3, r: .32, bite: 7 }, toaster: { hp: 65, speed: 1.4, r: .32, bite: 6 },
  duck: { hp: 95, speed: 1.3, r: .32, bite: 14 }, cactus: { hp: 100, speed: 1, r: .32, bite: 10 }, spider: { hp: 150, speed: 1.6, r: .4, bite: 12 },
  crab: { hp: 80, speed: 2.1, r: .33, bite: 9 }, bomb: { hp: 40, speed: 2.35, r: .28, bite: 0 }, jack: { hp: 200, speed: 0, r: .4, bite: 10 },
  star: { hp: 200, speed: 1, r: .4, bite: 12 }, slime: { hp: 130, speed: 1.55, r: .42, bite: 8 }, robot: { hp: 200, speed: 1, r: .4, bite: 12 }, syringe: { hp: 200, speed: 1, r: .4, bite: 13 }, ufo: { hp: 200, speed: 1, r: .4, bite: 9 },
};
const BOSS = { duck: { hp: 800, r: .85, speed: 1.5, size: 2.6 }, toaster: { hp: 1000, r: .85, speed: 1, size: 2.6 }, spider: { hp: 1050, r: .8, speed: 1.15, size: 1.55 }, crab: { hp: 1100, r: .85, speed: 1.5, size: 1.55 }, jack: { hp: 1150, r: .8, speed: 0, size: 1.5 },
  star: { hp: 1050, r: .8, speed: 1.2, size: 1.55 }, slime: { hp: 950, r: .85, speed: 0, size: 1.65 }, robot: { hp: 1200, r: .8, speed: .95, size: 1.6 }, syringe: { hp: 1100, r: .7, speed: 1.6, size: 1.6 }, ufo: { hp: 1150, r: .85, speed: 1.9, size: 1.65 } };
export const BLAST = 1.5; // радиус взрыва бомбочки
export const FLOOR = 0, WALL = 1, PROP = 2, DOOR = 3, PITCH = 8, REELS = 3, HERO_R = .29, SPEED = 3.3, FULL = 100, CRATE_HP = 40, POWER_MS = 7000;
export const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
/** Повторяемая случайность: тот же номер даёт тот же лабиринт. */
export function dice(seed) { let s = seed >>> 0 || 1; return () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

export class Map2 {
  constructor(level, rnd) {
    const { cols, rows } = level; this.cols = cols; this.rows = rows; this.w = cols * PITCH + 1; this.h = rows * PITCH + 1; this.g = new Uint8Array(this.w * this.h).fill(WALL); this.look = new Uint8Array(this.w * this.h);
    const pick = a => a[rnd() * a.length | 0], n = cols * rows; this.rooms = Array.from({ length: n }, (_, i) => ({ i, c: i % cols, r: i / cols | 0, x: i % cols * PITCH + 1, y: (i / cols | 0) * PITCH + 1, links: [] }));
    for (const q of this.rooms) for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) this.set(q.x + x, q.y + y, FLOOR);
    // Старт в случайном углу, дальше обход вглубь: дерево проходов.
    const start = pick([0, cols - 1, n - cols, n - 1]), near = i => { const q = this.rooms[i]; return [q.c > 0 && i - 1, q.c < cols - 1 && i + 1, q.r > 0 && i - cols, q.r < rows - 1 && i + cols].filter(v => v !== false); };
    const seen = new Set([start]), path = [start], tree = [];
    while (path.length) { const i = path[path.length - 1], o = near(i).filter(j => !seen.has(j)); if (!o.length) { path.pop(); continue; } const j = pick(o); seen.add(j); tree.push([i, j]); path.push(j); }
    const deg = i => tree.filter(e => e.includes(i)).length, far = this.#hops(start, tree);
    // Босс в самом дальнем тупике.
    const boss = [...far.keys()].filter(i => i !== start && deg(i) === 1).sort((a, b) => far.get(b) - far.get(a))[0];
    for (let i = 0; i < n; i++) for (const j of near(i)) if (j > i && i !== boss && j !== boss && !tree.some(e => e.includes(i) && e.includes(j)) && rnd() < .4) tree.push([i, j]);
    this.doors = [];
    for (const [a, b] of tree) {
      const p = this.rooms[Math.min(a, b)], q = this.rooms[Math.max(a, b)], o = 1 + (rnd() * 4 | 0), t = a === boss || b === boss ? DOOR : FLOOR; p.links.push(q.i); q.links.push(p.i);
      for (let k = 0; k < 2; k++) { const [x, y] = p.r === q.r ? [q.x - 1, p.y + o + k] : [p.x + o + k, q.y - 1]; this.set(x, y, t); if (t === DOOR) this.doors.push([x, y]); }
    }
    this.start = this.rooms[start]; this.boss = this.rooms[boss];
    for (const q of this.rooms) this.#furnish(q, rnd);
    const others = this.rooms.filter(q => q !== this.start && q !== this.boss).sort((a, b) => far.get(b.i) - far.get(a.i) + (rnd() - .5) * 1.5); this.reelRooms = others.slice(0, REELS); this.halls = others;
  }
  #hops(from, edges) { const d = new Map([[from, 0]]), q = [from]; while (q.length) { const i = q.shift(); for (const e of edges) if (e.includes(i)) { const j = e[0] === i ? e[1] : e[0]; if (!d.has(j)) { d.set(j, d.get(i) + 1); q.push(j); } } } return d; }
  at(x, y) { x = Math.floor(x); y = Math.floor(y); return x < 0 || y < 0 || x >= this.w || y >= this.h ? WALL : this.g[y * this.w + x]; }
  set(x, y, v) { this.g[y * this.w + x] = v; }
  /** Сколько клеток достижимо, если двери открыты. */
  reach(x, y) { const s = new Uint8Array(this.g.length), q = [y * this.w + x]; s[q[0]] = 1; let n = 0; while (q.length) { const i = q.pop(); n++; for (const d of [1, -1, this.w, -this.w]) if (!s[i + d] && (this.g[i + d] === FLOOR || this.g[i + d] === DOOR)) { s[i + d] = 1; q.push(i + d); } } return n; }
  #furnish(q, rnd) {
    const boss = q === this.boss, free = () => this.g.reduce((n, v) => n + (v === FLOOR || v === DOOR), 0), mid = [q.x + 3, q.y + 3];
    const door = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const X = x + a, Y = y + b; return (X < q.x || Y < q.y || X > q.x + 6 || Y > q.y + 6) && this.at(X, Y) !== WALL; });
    const put = (x, y, v) => { x += q.x; y += q.y; if (x < q.x || y < q.y || x > q.x + 6 || y > q.y + 6 || this.at(x, y) !== FLOOR || door(x, y) || (Math.abs(x - mid[0]) < 1 && Math.abs(y - mid[1]) < 1)) return; this.set(x, y, v); const [a, b] = this.at(...mid) === FLOOR ? mid : [q.x, q.y]; if (this.reach(a, b) !== free()) this.set(x, y, FLOOR); else this.look[y * this.w + x] = rnd() * 256 | 0; };
    if (boss) { for (const [x, y] of [[1, 1], [5, 1], [1, 5], [5, 5]]) put(x, y, PROP); return; }
    if (q !== this.start) {
      const k = rnd() * 5 | 0;
      if (k === 0) for (const [x, y] of [[1, 1], [5, 1], [1, 5], [5, 5]]) put(x, y, WALL);
      else if (k === 1) { const c = rnd() < .5 ? 2 : 4, gap = rnd() * 7 | 0; for (let i = 0; i < 7; i++) if (Math.abs(i - gap) > 0) rnd() < .85 && put(c, i, WALL); }
      else if (k === 2) { for (const [x, y] of [[1, 1], [2, 1], [1, 2], [5, 5], [4, 5], [5, 4], [5, 1], [1, 5]]) put(x, y, WALL); }
      else if (k === 3) { for (let i = 1; i < 6; i += 2) for (let j = 1; j < 6; j += 2) { put(i, j, WALL); const [a, b] = [[1, 0], [-1, 0], [0, 1], [0, -1]][rnd() * 4 | 0]; put(i + a, j + b, WALL); } }
      else { const r = rnd() < .5 ? 2 : 4; for (let i = 0; i < 7; i++) if (i !== 3) put(i, r, WALL); }
    }
    for (let i = 0; i < 5; i++) { const side = rnd() < .7; put(side ? (rnd() < .5 ? 0 : 6) : rnd() * 7 | 0, rnd() * 7 | 0, PROP); }
  }
  /** Свободна ли прямая. props: мешают ли ящики (пулям да, взгляду нет). */
  clear(x0, y0, x1, y1, props = true) { return this.ray(x0, y0, Math.atan2(y1 - y0, x1 - x0), Math.hypot(x1 - x0, y1 - y0), props) >= Math.hypot(x1 - x0, y1 - y0) - 1e-6; }
  /** Расстояние до преграды по лучу. */
  ray(x, y, a, max, props = true) {
    const dx = Math.cos(a), dy = Math.sin(a), sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1, ix = Math.abs(1 / dx), iy = Math.abs(1 / dy); let cx = Math.floor(x), cy = Math.floor(y), tx = (dx > 0 ? cx + 1 - x : x - cx) * ix, ty = (dy > 0 ? cy + 1 - y : y - cy) * iy, t = 0;
    while (t < max) { if (tx < ty) { t = tx; tx += ix; cx += sx; } else { t = ty; ty += iy; cy += sy; } const v = this.at(cx, cy); if (v === WALL || v === DOOR || (props && v === PROP)) return Math.min(t, max); }
    return max;
  }
  /** Сдвиг круга со скольжением вдоль стен. */
  slide(o, dx, dy, r, through = false) {
    if (through) { o.x = Math.max(1, Math.min(this.w - 1, o.x + dx)); o.y = Math.max(1, Math.min(this.h - 1, o.y + dy)); return false; }
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / .2)); let hit = false;
    for (let s = 0; s < n; s++) { o.x += dx / n; o.y += dy / n;
      for (let pass = 0; pass < 2; pass++) for (let y = Math.floor(o.y - r); y <= Math.floor(o.y + r); y++) for (let x = Math.floor(o.x - r); x <= Math.floor(o.x + r); x++) {
        if (this.at(x, y) === FLOOR) continue; const px = Math.max(x, Math.min(x + 1, o.x)), py = Math.max(y, Math.min(y + 1, o.y)), ex = o.x - px, ey = o.y - py, d = Math.hypot(ex, ey);
        if (d >= r) continue; hit = true; if (d > 1e-6) { o.x = px + ex / d * r; o.y = py + ey / d * r; } else { const l = o.x - x, t = o.y - y, m = Math.min(l, 1 - l, t, 1 - t); if (m === l) o.x = x - r; else if (m === 1 - l) o.x = x + 1 + r; else if (m === t) o.y = y - r; else o.y = y + 1 + r; }
      } }
    return hit;
  }
}

/** Способности персонажей: одна на каждого, множители к обычному бойцу. */
export const GIFT = { kon: { hp: 1.25 }, lulu: { speed: 1.15 }, vik: { blade: 1.5 }, zuza: { reload: .7 }, vados: { mag: 1.3 }, sancho: { rage: .5 } };
/** Ярость: чем меньше здоровья, тем больнее бьёт. Сначала растёт медленно, полная сила при 12% и ниже. */
export const fury = (share, max) => 1 + max * Math.min(1, Math.max(0, 1 - share) / .88) ** 1.5;
export class Run {
  constructor(no, seed = Math.random() * 1e9, gift = {}) {
    this.gift = { hp: 1, speed: 1, blade: 1, reload: 1, mag: 1, rage: 0, ...gift }; this.full = Math.round(FULL * this.gift.hp);
    this.no = no; this.level = LEVELS[no - 1]; this.place = PLACES[this.level.place]; this.bossName = BOSSES[this.level.boss]; this.puddles = []; const rnd = this.rnd = dice(seed); this.map = new Map2(this.level, rnd);
    this.t = 0; this.state = 'play'; this.hp = this.full; this.kills = 0; this.got = 0; this.foes = []; this.shots = []; this.items = []; this.ev = []; this.id = 0; this.flow = new Int16Array(this.map.g.length); this.flowAt = -1; this.hurtAt = -1e6; this.progressAt = 0;
    const s = this.map.start; this.x = s.x + 3.5; this.y = s.y + 3.5; this.a = -Math.PI / 2; this.vx = this.vy = 0; this.walk = 0; this.seen = new Set([s.i]);
    for (const q of this.map.reelRooms) { const [x, y] = this.#spot(q, true); this.items.push({ kind: 'reel', x, y }); }
    const hall = this.map.halls; hall.forEach((q, i) => { const n = Math.max(1, Math.round(this.level.crowd * (.75 + rnd() * .5))); for (let k = 0; k < n; k++) { const [x, y] = this.#spot(q); this.spawn(this.level.kinds[rnd() * this.level.kinds.length | 0], x, y); } if (i % 2 === 0 || rnd() < .5) { const [x, y] = this.#spot(q); this.items.push({ kind: 'kit', x, y }); } });
    this.#stash(rnd); const b = this.map.boss; for (const x of [.5, 6.5]) this.items.push({ kind: 'kit', x: b.x + x, y: b.y + 3.5 });
    this.bossFoe = this.spawn(this.level.boss, b.x + 3.5, b.y + 3.5, true);
  }
  /** Ящики, которые можно разбить: по одному примерно в каждом втором зале. В больнице это шкафчики с крестом, и других таких там нет. */
  #stash(rnd) {
    const m = this.map, sick = this.level.place === 1; this.crates = new Map(); this.boost = 0; let kits = rnd() < .5;
    m.halls.forEach((q, n) => {
      const all = []; for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) if (m.at(q.x + x, q.y + y) === PROP) all.push((q.y + y) * m.w + q.x + x);
      const i = n % 2 === 1 && all.length ? all[rnd() * all.length | 0] : -1; if (i >= 0) { this.crates.set(i, { hp: CRATE_HP, hitAt: -1e6, loot: kits ? 'kit' : 'power' }); kits = !kits; }
    });
    if (sick) for (let i = 0; i < m.g.length; i++) { const v = m.look[i] - m.look[i] % 3; m.look[i] = this.crates.has(i) ? v : v + 1 + (v >> 2) % 2; if (m.look[i] > 255) m.look[i] -= 3; }
  }
  /** Во сколько раз сильнее сейчас оружие. */
  get fury() { return fury(this.hp / this.full, this.gift.rage); }
  get power() { return this.t < this.boost ? 2 : 1; }
  /** Удар по ящику в этой точке. Возвращает true, если там был ящик. */
  crack(x, y, n) {
    const m = this.map, i = Math.floor(y) * m.w + Math.floor(x), c = this.crates.get(i); if (!c) return false; const cx = i % m.w + .5, cy = Math.floor(i / m.w) + .5; c.hp -= n; c.hitAt = this.t;
    if (c.hp > 0) { this.ev.push({ e: 'crack', x: cx, y: cy }); return true; }
    this.crates.delete(i); m.g[i] = FLOOR; this.flowAt = -1; this.progressAt = this.t; this.items.push({ kind: c.loot, x: cx, y: cy, born: this.t }); this.ev.push({ e: 'smash', x: cx, y: cy }); return true;
  }
  /** Ближайший ящик на линии огня: в него целимся, когда рядом нет врагов. */
  box(max = 3.6) { const m = this.map; let best = null; for (const i of this.crates.keys()) { const x = i % m.w + .5, y = Math.floor(i / m.w) + .5, d = Math.hypot(x - this.x, y - this.y), a = Math.atan2(y - this.y, x - this.x); if (d > max || (best && d >= best.d)) continue; const l = m.ray(this.x, this.y, a, max + 1) + .02; if (Math.floor(this.y + Math.sin(a) * l) * m.w + Math.floor(this.x + Math.cos(a) * l) === i) best = { a, d, x, y }; } return best; }
  get hard() { return 1 + .055 * (this.no - 1); }
  #spot(q, mid = false) { if (mid && this.map.at(q.x + 3, q.y + 3) === FLOOR) return [q.x + 3.5, q.y + 3.5]; for (let i = 0; i < 200; i++) { const x = q.x + (this.rnd() * 7 | 0), y = q.y + (this.rnd() * 7 | 0); if (this.map.at(x, y) === FLOOR && !this.items.some(o => Math.hypot(o.x - x - .5, o.y - y - .5) < 1)) return [x + .5, y + .5]; } return [q.x + 3.5, q.y + 3.5]; }
  spawn(kind, x, y, boss = false, small = false) {
    const k = FOES[kind], b = boss ? BOSS[kind] : null, hp = Math.round((b ? b.hp : k.hp * (small ? .4 : 1)) * (b ? 1 + .03 * (this.no - 1) : this.hard));
    const f = { id: ++this.id, kind, x, y, a: this.rnd() * 6.28, air: 0, hp, max: hp, r: b ? b.r : k.r * (small ? .7 : 1), size: b ? b.size : small ? .65 : 1, speed: (b ? b.speed : k.speed) * (.9 + this.rnd() * .2), bite: Math.round(k.bite * (boss ? 1.3 : small ? .5 : 1)), boss, awake: false, walk: this.rnd() * 6, cd: 800 + this.rnd() * 1200, mode: '', until: 0, hitAt: -1e6, biteAt: 0, dead: 0, n: 0 };
    this.foes.push(f); return f;
  }
  room(x, y) { const c = (x - 1) / PITCH | 0, r = (y - 1) / PITCH | 0; return this.map.rooms[Math.min(this.map.rows - 1, r) * this.map.cols + Math.min(this.map.cols - 1, c)]; }
  #flood() {
    const m = this.map, f = this.flow; f.fill(-1); const q = [Math.floor(this.y) * m.w + Math.floor(this.x)]; f[q[0]] = 0;
    for (let i = 0; i < q.length; i++) for (const d of [1, -1, m.w, -m.w]) { const j = q[i] + d; if (m.g[j] === FLOOR && f[j] < 0) { f[j] = f[q[i]] + 1; q.push(j); } }
  }
  /** Куда идти к игроку: напрямую, если путь свободен, иначе по карте расстояний. */
  #toward(f) {
    const m = this.map, dx = this.x - f.x, dy = this.y - f.y, a = Math.atan2(dy, dx), side = f.r * .9, ox = -Math.sin(a) * side, oy = Math.cos(a) * side;
    if (f.kind === 'ghost' || (m.clear(f.x + ox, f.y + oy, this.x + ox, this.y + oy) && m.clear(f.x - ox, f.y - oy, this.x - ox, this.y - oy))) return a;
    const cx = Math.floor(f.x), cy = Math.floor(f.y); let best = this.flow[cy * m.w + cx], t = null; if (best < 0) best = 1e9;
    for (const [ex, ey] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = this.flow[(cy + ey) * m.w + cx + ex]; if (v >= 0 && v < best) { best = v; t = [cx + ex + .5, cy + ey + .5]; } }
    return t ? Math.atan2(t[1] - f.y, t[0] - f.x) : a;
  }
  shoot(f, a, v, dmg, kind, r = .14) { this.shots.push({ x: f.x + Math.cos(a) * f.r, y: f.y + Math.sin(a) * f.r, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r, dmg: Math.round(dmg * (1 + .035 * (this.no - 1))), kind, t: this.t, a }); }
  /** Взрыв ранит всех вокруг: и игрока, и реквизит. */
  blast(x, y, dmg, r = BLAST) {
    this.ev.push({ e: 'boom', x, y, r }); const d = Math.hypot(this.x - x, this.y - y); if (d < r + HERO_R && this.map.clear(x, y, this.x, this.y)) this.hurt(Math.round(dmg * (1 - .45 * d / (r + HERO_R))), x, y);
    for (const f of [...this.foes]) if (!f.dead && !f.boss && !f.air && Math.hypot(f.x - x, f.y - y) < r + f.r * .5 && this.map.clear(x, y, f.x, f.y)) this.strike(f, 70);
    for (const i of [...this.crates.keys()]) { const bx = i % this.map.w + .5, by = Math.floor(i / this.map.w) + .5; if (Math.hypot(bx - x, by - y) < r + .4) this.crack(bx, by, CRATE_HP); }
  }
  hurt(n, x, y) { if (this.state !== 'play' || n <= 0 || this.t - this.hurtAt < 420) return; this.hp = Math.max(0, this.hp - n); this.hurtAt = this.t; this.ev.push({ e: 'hurt', x, y }); if (!this.hp) { this.state = 'lost'; this.ev.push({ e: 'lost' }); } }
  tick(dt, mx = 0, my = 0, aim = null) {
    dt = Math.min(dt, 60); const ev = this.ev = []; if (this.state !== 'play') { this.t += dt; return ev; } this.t += dt; const s = dt / 1000, m = this.map, t = this.t;
    const l = Math.hypot(mx, my); if (l > 1) { mx /= l; my /= l; } const k = 1 - Math.exp(-dt / 55); this.puddles = this.puddles.filter(p => t - p.t < 6000); const wet = this.puddles.some(p => t - p.t > 200 && Math.hypot(p.x - this.x, p.y - this.y) < p.r), run = SPEED * this.gift.speed * (this.load || 1) * (wet ? .55 : 1); if (wet && t >= (this.stingAt || 0)) { this.stingAt = t + 700; this.hurt(4, this.x, this.y); } this.vx += (mx * run - this.vx) * k; this.vy += (my * run - this.vy) * k; m.slide(this, this.vx * s, this.vy * s, HERO_R); this.walk += Math.hypot(this.vx, this.vy) * s;
    const want = aim ?? (l > .15 ? Math.atan2(my, mx) : this.a); this.a = wrap(this.a + wrap(want - this.a) * (1 - Math.exp(-dt / (aim === null ? 90 : 35))));
    const cell = Math.floor(this.y) * m.w + Math.floor(this.x); if (cell !== this.flowAt) { this.flowAt = cell; this.#flood(); this.seen.add(this.room(this.x, this.y).i); }
    for (const o of [...this.items]) if (Math.hypot(o.x - this.x, o.y - this.y) < .7) {
      if (o.born && t - o.born < 260) continue;
      if (o.kind === 'power') { this.boost = t + POWER_MS; ev.push({ e: 'power', x: o.x, y: o.y }); }
      else if (o.kind === 'kit') { if (this.hp >= this.full) continue; this.hp = Math.min(this.full, this.hp + 35); ev.push({ e: 'kit', x: o.x, y: o.y }); }
      else { this.got++; this.hp = Math.min(this.full, this.hp + 30); this.progressAt = t; ev.push({ e: 'reel', x: o.x, y: o.y, n: this.got }); if (this.got >= REELS) { for (const [x, y] of m.doors) m.set(x, y, FLOOR); this.flowAt = -1; ev.push({ e: 'door' }); } }
      this.items.splice(this.items.indexOf(o), 1);
    }
    for (const f of [...this.foes]) if (!f.dead) this.#think(f, dt, s, t); this.foes = this.foes.filter(f => !f.dead || t - f.dead < 700);
    for (let i = 0; i < this.foes.length; i++) for (let j = i + 1; j < this.foes.length; j++) { const a = this.foes[i], b = this.foes[j]; if (a.dead || b.dead || a.air || b.air) continue; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01, o = a.r + b.r - d; if (o > 0) { const wa = b.boss ? 1 : a.boss ? 0 : .5; m.slide(a, -dx / d * o * wa, -dy / d * o * wa, a.r, a.kind === 'ghost'); m.slide(b, dx / d * o * (1 - wa), dy / d * o * (1 - wa), b.r, b.kind === 'ghost'); } }
    // Сквозь врагов не пройти: босс отодвигает игрока, мелкие отлетают сами.
    for (const f of this.foes) { if (f.dead || f.air || f.kind === 'ghost') continue; const dx = this.x - f.x, dy = this.y - f.y, d = Math.hypot(dx, dy) || .01, o = f.r * .95 + HERO_R * .9 - d; if (o > 0) f.boss ? m.slide(this, dx / d * o, dy / d * o, HERO_R) : m.slide(f, -dx / d * o, -dy / d * o, f.r); }
    const more = []; this.shots = this.shots.filter(p => { if (p.kind === 'rocket') { // Ракета доворачивает за игроком, но медленно: её можно увести в стену.
        p.a = wrap(p.a + Math.max(-1.7 * s, Math.min(1.7 * s, wrap(Math.atan2(this.y - p.y, this.x - p.x) - p.a)))); p.vx = Math.cos(p.a) * 3.2; p.vy = Math.sin(p.a) * 3.2; if (t - p.t > 3300 || m.at(p.x + p.vx * s, p.y + p.vy * s) !== FLOOR || Math.hypot(p.x - this.x, p.y - this.y) < .42) { more.push({ boom: true, x: p.x, y: p.y }); return false; } }
      p.x += p.vx * s; p.y += p.vy * s; if (Math.hypot(p.x - this.x, p.y - this.y) < p.r + HERO_R * .85) { this.hurt(p.dmg, p.x, p.y); ev.push({ e: 'splat', x: p.x, y: p.y, kind: p.kind }); return false; } if (m.at(p.x, p.y) !== FLOOR) { ev.push({ e: 'splat', x: p.x, y: p.y, kind: p.kind }); if (p.kind === 'ball') { const back = Math.atan2(-p.vy, -p.vx); for (let i = -1; i < 2; i++) more.push({ x: p.x - p.vx * s * 1.5, y: p.y - p.vy * s * 1.5, r: 0, a: back + i * .7 }); } return false; } return t - p.t < 6000; }); for (const q of more) if (q.boom) this.blast(q.x, q.y, 17, 1.05); else this.shoot(q, q.a, 3.6, 5, 'shard', .09);
    return ev;
  }
  #think(f, dt, s, t) {
    const m = this.map, dx = this.x - f.x, dy = this.y - f.y, d = Math.hypot(dx, dy), sees = d < 9 && m.clear(f.x, f.y, this.x, this.y, false), open = sees && m.clear(f.x, f.y, this.x, this.y), a = Math.atan2(dy, dx), ev = this.ev;
    if (!f.awake) { if (f.boss ? this.room(this.x, this.y) === m.boss && d < 6.5 : (sees && d < 7.5) || d < 1.6) { f.awake = true; f.cd = 500 + this.rnd() * 900; ev.push({ e: f.boss ? 'boss' : 'wake', f }); } else return; }
    const turn = (to, ms) => f.a = wrap(f.a + wrap(to - f.a) * (1 - Math.exp(-dt / ms))), go = (to, v) => { const was = [f.x, f.y], hit = m.slide(f, Math.cos(to) * v * s, Math.sin(to) * v * s, f.boss ? Math.min(f.r, .65) : f.r, f.kind === 'ghost'); f.walk += Math.hypot(f.x - was[0], f.y - was[1]) / f.size; return hit; };
    f.cd -= dt;
    if (f.mode === 'fuse') { turn(a, 160); go(a, 1.1); if (t >= f.until) this.strike(f, 9999); return; }
    if (f.mode === 'leap') { // Коробка прыгает туда, где стоял игрок: круг на полу показывает место.
      const k = 1 - Math.max(0, f.until - t) / f.span; f.x = f.fx + (f.tx - f.fx) * k; f.y = f.fy + (f.ty - f.fy) * k; f.air = Math.sin(Math.min(1, k) * Math.PI);
      if (t >= f.until) { f.x = f.tx; f.y = f.ty; f.air = 0; ev.push({ e: 'slam', f }); if (Math.hypot(this.x - f.x, this.y - f.y) < f.r + (f.kind === 'jack' ? 1 : .6)) this.hurt(f.kind === 'jack' ? 18 : 12, f.x, f.y);
        if (f.kind === 'slime') { f.n++; f.mode = ''; f.cd = 800; this.puddles.push({ x: f.x, y: f.y, r: 1.05, t, c: f.n % 5 }); ev.push({ e: 'splash', f }); if (f.n % 3 === 0) for (let i = 0; i < 9; i++) this.shoot(f, a + i * 2 * Math.PI / 9, 3.2, 7, 'goo', .15); return; }
        f.mode = 'open'; f.until = t + 2700; f.tickAt = t + 480; f.n++; f.spin = a; ev.push({ e: 'honk', f }); if (f.n % 3 === 0 && this.foes.filter(o => !o.dead).length < 12) for (const q of [-1, 1]) { const c = this.spawn('bomb', f.x + q * 1.2, f.y); if (m.at(c.x, c.y) !== FLOOR) { c.x = f.x; c.y = f.y; } c.awake = true; } } return; }
    const reach = f.r + HERO_R + .12;
    if (d < reach && t >= f.biteAt) { f.biteAt = t + 750; this.hurt(f.bite, f.x, f.y); ev.push({ e: 'bite', f }); }
    if (f.mode === 'open') { // Клоун жонглирует: мячи летят спиралью.
      turn(a, 200); if (t >= f.tickAt) { f.tickAt = t + 175; f.spin += .5; for (const q of [0, Math.PI]) this.shoot(f, f.spin + q, 3.3, 8, 'juggle', .15); } if (t >= f.until) { f.mode = ''; f.cd = 750; } return; }
    if (f.mode === 'spin') { // Звезда крутится сюрикеном и отскакивает от стен.
      const x = f.x, y = f.y, vx = Math.cos(f.to), vy = Math.sin(f.to); go(f.to, 5.4); const ex = vx * 5.4 * s, ey = vy * 5.4 * s, bx = Math.abs(f.x - x) < Math.abs(ex) * .5, by = Math.abs(f.y - y) < Math.abs(ey) * .5;
      if (bx || by) { f.to = Math.atan2(by ? -vy : vy, bx ? -vx : vx) + (this.rnd() - .5) * .5; f.x = x; f.y = y; ev.push({ e: 'clang', f }); } if (t >= f.until) { f.mode = 'rest'; f.until = t + 1500; } return; }
    if (f.mode === 'fan') { turn(a, 300); if (t >= f.tickAt) { f.tickAt = t + 380; f.spin += .31; for (let i = 0; i < 10; i++) this.shoot(f, f.spin + i * Math.PI / 5, 3.5, 8, 'starlet', .13); ev.push({ e: 'pew', f }); } if (t >= f.until) { f.mode = ''; f.cd = 900; } return; }
    if (f.mode === 'gun') { turn(a, 430); if (t >= f.tickAt) { f.tickAt = t + 105; this.shoot(f, f.a + (this.rnd() - .5) * .16, 6.4, 5, 'slug', .08); ev.push({ e: 'gun', f }); } if (t >= f.until) { f.mode = ''; f.cd = 1000; } return; }
    if (f.mode === 'pull') { // Луч тарелки тянет к себе: бегите прочь.
      turn(a, 200); f.on = d < 7.5 && open; if (f.on) { m.slide(this, -Math.cos(a) * 2.35 * s, -Math.sin(a) * 2.35 * s, HERO_R); } if (t >= f.until) { f.mode = ''; f.cd = 900; for (let i = 0; i < 12; i++) this.shoot(f, a + i * Math.PI / 6, 3.3, 8, 'plasma', .15); ev.push({ e: 'pew', f }); } return; }
    if (f.mode === 'wind') { turn(a, f.boss ? 160 : 120); if (t >= f.until && f.kind === 'star') { f.mode = 'spin'; f.to = f.a; f.until = t + 3000; ev.push({ e: 'rush', f }); return; } if (t >= f.until) { f.mode = 'rush'; f.until = t + (f.boss ? 900 : 620); f.to = f.a; ev.push({ e: 'rush', f }); } return; }
    if (f.mode === 'rush') { if (go(f.to, f.boss ? 7.6 : 6.6) || t >= f.until) { f.mode = 'rest'; f.until = t + (f.kind === 'syringe' ? 260 : f.boss ? 650 : 750); f.n++; if (f.boss) { ev.push({ e: 'slam', f }); if (f.kind === 'duck' && f.n % 3 === 0 && this.foes.filter(o => !o.dead).length < 14) for (let i = 0; i < 2 + (this.no > 3); i++) { const c = this.spawn('duck', f.x, f.y, false, true); c.awake = true; } } } return; }
    if (f.mode === 'rest') { if (t >= f.until && f.kind === 'syringe' && f.n % 4 !== 3) { f.mode = 'wind'; f.until = t + 400; ev.push({ e: 'aim', f }); return; } if (t >= f.until) { f.mode = ''; f.cd = f.boss ? 500 : 1100 + this.rnd() * 900; } return; }
    if (f.mode === 'aim') { turn(a, 240); if (t >= f.until) { f.mode = 'beam'; f.until = t + 1500; f.tickAt = 0; ev.push({ e: 'beam', f }); } return; }
    if (f.mode === 'beam') { // Луч медленно догоняет игрока: от него можно убежать.
      const v = Math.sign(wrap(a - f.a)) * Math.min(Math.abs(wrap(a - f.a)), .5 * s); f.a = wrap(f.a + v); f.len = m.ray(f.x, f.y, f.a, 14); const along = dx * Math.cos(f.a) + dy * Math.sin(f.a), off = Math.abs(dx * Math.sin(f.a) - dy * Math.cos(f.a));
      if (along > 0 && along < f.len + .3 && off < .42 && t >= f.tickAt) { f.tickAt = t + 260; this.hurt(8, f.x, f.y); } if (t >= f.until) { f.mode = ''; f.cd = 1700; } return; }
    if (f.kind === 'slime' && f.boss && f.hp < f.max * (f.split ? .33 : .66) && (f.split || 0) < 2) { f.split = (f.split || 0) + 1; for (const q of [-1, 1]) { const c = this.spawn('slime', f.x + q * .9, f.y, false, true); if (m.at(c.x, c.y) !== FLOOR) c.x = f.x; c.awake = true; } ev.push({ e: 'splash', f }); }
    if (f.boss && (f.kind === 'jack' || f.kind === 'slime')) { // Ждёт, потом прыгает. Из своего зала не уходит.
      turn(a, 260); if (f.cd > 0) return; const b = m.boss, home = this.room(this.x, this.y) === b && m.at(this.x, this.y) === FLOOR; f.fx = f.x; f.fy = f.y; f.tx = home ? Math.floor(this.x) + .5 : b.x + 3.5; f.ty = home ? Math.floor(this.y) + .5 : b.y + 3.5; if (f.kind === 'slime') { const l = Math.hypot(f.tx - f.x, f.ty - f.y), q = Math.min(1, 2.4 / (l || 1)), x = f.x + (f.tx - f.x) * q, y = f.y + (f.ty - f.y) * q; if (m.at(x, y) === FLOOR) { f.tx = x; f.ty = y; } } f.mode = 'leap'; f.span = f.kind === 'slime' ? 820 : 950; f.until = t + f.span; ev.push({ e: 'leap', f }); return; }
    if (f.kind === 'bomb' && open && d < 1.15) { f.mode = 'fuse'; f.until = t + 620; ev.push({ e: 'fuse', f }); return; }
    const shy = (f.kind === 'toaster' && !f.boss) || f.kind === 'ufo', to = this.#toward(f); let v = f.speed;
    if (shy && open) { turn(a, 110); if (d < 3.2) go(a + Math.PI, v); else if (d > 5) go(to, v); else go(a + Math.PI / 2 * (f.id % 2 ? 1 : -1), v * .6); }
    else if (d > reach * .85) { turn(open ? a : to, 130); if (f.kind === 'zombie') v *= 1 + .25 * Math.sin(t / 300 + f.id); const side = f.kind === 'crab' && open && d > 1.5 ? (Math.sin(t / 520 + f.id * 2) > 0 ? 1 : -1) * (f.boss ? .9 : 1.05) : 0; go(to + side, v); } else turn(a, 100); // краб подбирается боком
    if (f.cd > 0) return;
    if (f.boss && open && f.kind === 'star') { if (f.n++ % 2) { f.mode = 'fan'; f.until = t + 1250; f.tickAt = t + 250; f.spin = a; } else { f.mode = 'wind'; f.until = t + 560; ev.push({ e: 'aim', f }); } return; }
    if (f.boss && open && f.kind === 'robot') { if (f.n++ % 2) { f.mode = 'gun'; f.until = t + 1700; f.tickAt = t + 420; ev.push({ e: 'aim', f }); } else { for (const q of [-1, 1]) this.shoot(f, a + q * .55, 3.2, 0, 'rocket', .12); f.cd = 2300; ev.push({ e: 'rocket', f }); } return; }
    if (f.boss && open && f.kind === 'syringe') { if (f.n++ % 4 === 3) { for (let i = -3; i < 4; i++) this.shoot(f, a + i * .19, 4.2, 8, 'pill', .14); f.cd = 1500; ev.push({ e: 'pop', f }); } else { f.mode = 'wind'; f.until = t + 520; ev.push({ e: 'aim', f }); } return; }
    if (f.boss && open && f.kind === 'ufo') { if (++f.n % 3 === 0) { f.mode = 'pull'; f.until = t + 1900; ev.push({ e: 'beam', f }); } else { const lead = d / 5; for (let i = -1; i < 2; i++) this.shoot(f, Math.atan2(dy + this.vy * lead * .7, dx + this.vx * lead * .7) + i * .2, 4.8, 9, 'plasma', .15); f.cd = 1250; ev.push({ e: 'pew', f }); } return; }
    if (f.kind === 'toaster' && open && d < 8) {
      if (f.boss) { f.n++; const ring = f.n % 3 === 0, n = ring ? 14 : 5; for (let i = 0; i < n; i++) this.shoot(f, ring ? i * 2 * Math.PI / n + f.n : a + (i - 2) * .2, ring ? 3.4 : 4.4, 9, 'toast', .17); f.cd = ring ? 1900 : 1350; }
      else { this.shoot(f, a + (this.rnd() - .5) * .14, 4.2, 7, 'toast'); f.cd = 1700 + this.rnd() * 800; } f.popAt = t; ev.push({ e: 'pop', f });
    } else if (f.kind === 'crab' && f.boss && open) { // Капитан: залп ядрами, потом бомбочки, потом таран.
      f.n++; const k = f.n % 4; if (k === 3) { f.mode = 'wind'; f.until = t + 600; ev.push({ e: 'aim', f }); } else if (k === 0 && this.foes.filter(o => !o.dead).length < 12) { for (const q of [-1, 1]) { const c = this.spawn('bomb', f.x + Math.cos(a + q * 1.3) * .9, f.y + Math.sin(a + q * 1.3) * .9); if (m.at(c.x, c.y) !== FLOOR) { c.x = f.x; c.y = f.y; } c.awake = true; } f.cd = 1500; ev.push({ e: 'snap', f }); }
      else { for (let i = -1; i < 2; i++) this.shoot(f, a + i * .27, 4.3, 11, 'ball', .2); f.cd = 1500; ev.push({ e: 'cannon', f }); }
    } else if (f.kind === 'duck' && open && d < (f.boss ? 9 : 5.5)) { f.mode = 'wind'; f.until = t + (f.boss ? 620 : 520); ev.push({ e: 'quack', f }); }
    else if (f.kind === 'cactus' && open && d < 6) { for (let i = -1; i < 2; i++) this.shoot(f, a + i * .22, 5, 6, 'needle', .08); f.cd = 2100 + this.rnd() * 800; ev.push({ e: 'spike', f }); }
    else if (f.kind === 'spider' && open) { f.n++; if (f.n % 3 === 0 && this.foes.filter(o => !o.dead).length < 13) { ev.push({ e: 'flash', f }); for (const q of [-1, 1]) { const c = this.spawn('ghost', f.x + q * 1.2, f.y); c.awake = true; } f.cd = 1500; } else { f.mode = 'aim'; f.until = t + 850; ev.push({ e: 'aim', f }); } }
  }
  strike(f, n) {
    if (f.dead || f.air) return false; f.hp -= n; f.hitAt = this.t; if (!f.awake) { f.awake = true; this.ev.push({ e: 'wake', f }); } if (f.hp > 0) return false;
    f.dead = this.t || 1; this.kills++; this.progressAt = this.t; this.ev.push({ e: 'die', f });
    if (f.kind === 'cactus') for (let i = 0; i < 8; i++) this.shoot(f, i * Math.PI / 4 + f.a, 3.8, 6, 'needle', .08);
    if (f.kind === 'bomb') this.blast(f.x, f.y, 20);
    if (f.boss) { this.state = 'won'; this.shots = []; for (const o of this.foes) if (!o.dead) { o.dead = this.t; this.ev.push({ e: 'die', f: o }); } this.ev.push({ e: 'won' }); }
    else if (this.rnd() < .12) this.items.push({ kind: 'kit', x: f.x, y: f.y });
    return true;
  }
  /** Одна пуля или дробина: летит до стены, снайперская прошивает всех. Возвращает конец следа и раненых. */
  bullet(a, damage, pierce = false, boss = 1) {
    const wall = this.map.ray(this.x, this.y, a, 16), c = Math.cos(a), n = Math.sin(a), on = [];
    for (const f of this.foes) { if (f.dead || f.air) continue; const x = f.x - this.x, y = f.y - this.y, l = x * c + y * n, off = Math.abs(x * n - y * c), r = f.r + .08; if (l > 0 && off < r && l - Math.sqrt(r * r - off * off) < wall) on.push([l, f]); }
    on.sort((p, q) => p[0] - q[0]); const list = pierce ? on : on.slice(0, 1); for (const [, f] of list) this.strike(f, f.boss ? damage * boss : damage); const box = (pierce || !list.length) && this.crack(this.x + c * (wall + .02), this.y + n * (wall + .02), damage);
    return { len: pierce || !list.length ? wall : Math.max(0, list[0][0] - list[0][1].r * .5), hits: list.map(([, f]) => f), box };
  }
  /** Мачете: только один, ближайший, в пределах вытянутой руки. */
  slash(damage, reach = 1.25) { const f = this.foes.filter(f => !f.dead && !f.air && Math.hypot(f.x - this.x, f.y - this.y) - f.r < reach && Math.abs(wrap(Math.atan2(f.y - this.y, f.x - this.x) - this.a)) < 1.1 && (f.kind === 'ghost' || this.map.clear(this.x, this.y, f.x, f.y))).sort((a, b) => Math.hypot(a.x - this.x, a.y - this.y) - Math.hypot(b.x - this.x, b.y - this.y))[0]; if (f) return { f, kill: this.strike(f, damage) }; const b = this.box(reach + .75); if (b && Math.abs(wrap(b.a - this.a)) < 1.1) { this.crack(b.x, b.y, damage); return { box: true }; } return null; }
  /** Кого видно и можно подстрелить: ближе к направлению взгляда и к игроку. */
  target(max = 9, dir = null, cone = Math.PI) { let best = null, score = 1e9; for (const f of this.foes) { if (f.dead || f.air) continue; const d = Math.hypot(f.x - this.x, f.y - this.y), a = Math.atan2(f.y - this.y, f.x - this.x), o = dir === null ? 0 : Math.abs(wrap(a - dir)); if (d > max || o > cone || !this.map.clear(this.x, this.y, f.x, f.y)) continue; const q = d + o * 6; if (q < score) { score = q; best = { f, a, d }; } } return best; }
  /** Подсказка: дверь босса, когда плёнки собраны, иначе ближайшая плёнка. */
  goal() { if (this.got >= REELS) return { x: this.map.boss.x + 3.5, y: this.map.boss.y + 3.5, boss: true }; return this.items.filter(o => o.kind === 'reel').sort((a, b) => Math.hypot(a.x - this.x, a.y - this.y) - Math.hypot(b.x - this.x, b.y - this.y))[0]; }
}
