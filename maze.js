// Режим «Лабиринт»: залы, обитатели, боссы. Здесь только правила, без экрана. Единица длины: клетка.
export const PLACES = ['Склад реквизита', 'Больница ужасов', 'Космическая станция', 'Пиратский корабль', 'Безумный цирк', 'Забытый коридор', 'Зал теней'].map(name => ({ name }));
// У каждой сцены свой босс, без повторов.
export const BOSSES = { keeper: 'Привратник', puppet: 'Кукловод теней', duck: 'Мама-утка', toaster: 'Шеф-тостер', spider: 'Мать пауков', star: 'Страж порога', slime: 'Пожиратель', robot: 'Владыка призраков', syringe: 'Часовой колосс', ufo: 'Вечный страж', crab: 'Повелитель иллюзий', jack: 'Сердце расселины' };
export const LEVELS = [
  // parts: замок из трёх частей. В каждой к старым монстрам добавляются новые, между частями двери под ключ.
  { name: 'Забытый коридор', boss: 'keeper', place: 5, cols: 4, rows: 6, crowd: 2.6, tough: 1.65, parts: [['candle', 'toaster'], ['candle', 'toaster', 'carpet', 'moth', 'carpet', 'moth'], ['candle', 'toaster', 'carpet', 'moth', 'armor', 'armor', 'rack', 'rack']] },
  { name: 'Зал теней', boss: 'puppet', place: 6, cols: 5, rows: 6, crowd: 2, tough: 1.35, parts: [['blot', 'blot', 'bat'], ['blot', 'bat', 'hand', 'hand', 'magic', 'magic'], ['blot', 'bat', 'hand', 'magic', 'mirror', 'mirror', 'lamp', 'lamp']] },
  { name: 'Кровавая камера', boss: 'spider', place: 2, cols: 3, rows: 4, crowd: 3, kinds: ['ghost', 'cactus', 'toaster', 'zombie'] },
  { name: 'Комната без выхода', boss: 'star', place: 3, cols: 3, rows: 4, crowd: 3.2, kinds: ['crab', 'crab', 'bomb', 'zombie'] },
  { name: 'Затерянная библиотека', boss: 'slime', place: 4, cols: 4, rows: 3, crowd: 3.3, kinds: ['bomb', 'duck', 'toaster', 'zombie'] },
  { name: 'Логово призраков', boss: 'robot', place: 0, cols: 4, rows: 3, crowd: 3.7, kinds: ['duck', 'zombie', 'cactus', 'toaster'] },
  { name: 'Зал древних механизмов', boss: 'syringe', place: 1, cols: 4, rows: 4, crowd: 3.5, kinds: ['ghost', 'zombie', 'toaster', 'duck', 'cactus'] },
  { name: 'Проклятая часовня', boss: 'ufo', place: 2, cols: 4, rows: 4, crowd: 3.2, kinds: ['ghost', 'cactus', 'toaster', 'duck', 'zombie'] },
  { name: 'Комната иллюзий', boss: 'crab', place: 3, cols: 4, rows: 4, crowd: 3.7, kinds: ['crab', 'bomb', 'ghost', 'crab', 'cactus'] },
  { name: 'Последнее убежище', boss: 'jack', place: 4, cols: 4, rows: 4, crowd: 3.8, kinds: ['bomb', 'crab', 'toaster', 'duck', 'ghost', 'cactus'] },
];
export const FOES = {
  blot: { hp: 62, speed: 1.65, r: .32, bite: 8 }, hand: { hp: 95, speed: 2.5, r: .34, bite: 0 }, bat: { hp: 48, speed: 2.3, r: .3, bite: 8 }, mirror: { hp: 130, speed: .95, r: .36, bite: 11 }, magic: { hp: 78, speed: 1.3, r: .3, bite: 6 }, lamp: { hp: 100, speed: 1.05, r: .34, bite: 7 }, puppet: { hp: 900, speed: 2.2, r: .5, bite: 8 }, double: { hp: 420, speed: 2.4, r: .32, bite: 0 },
  candle: { hp: 60, speed: 1.15, r: .3, bite: 7 }, carpet: { hp: 85, speed: 1.5, r: .36, bite: 12 }, moth: { hp: 38, speed: 2.7, r: .27, bite: 6 }, armor: { hp: 140, speed: 1.25, r: .34, bite: 6 }, rack: { hp: 105, speed: 1.05, r: .34, bite: 8 }, keeper: { hp: 900, speed: 1.35, r: .55, bite: 12 }, swarm: { hp: 9999, speed: 3, r: .6, bite: 9 },
  zombie: { hp: 70, speed: 1.75, r: .3, bite: 9 }, ghost: { hp: 55, speed: 1.3, r: .32, bite: 7 }, toaster: { hp: 65, speed: 1.4, r: .32, bite: 6 },
  duck: { hp: 95, speed: 1.3, r: .32, bite: 14 }, cactus: { hp: 100, speed: 1, r: .32, bite: 10 }, spider: { hp: 150, speed: 1.6, r: .4, bite: 12 },
  crab: { hp: 80, speed: 2.1, r: .33, bite: 9 }, bomb: { hp: 40, speed: 2.35, r: .28, bite: 0 }, jack: { hp: 200, speed: 0, r: .4, bite: 10 },
  star: { hp: 200, speed: 1, r: .4, bite: 12 }, slime: { hp: 130, speed: 1.55, r: .42, bite: 8 }, robot: { hp: 200, speed: 1, r: .4, bite: 12 }, syringe: { hp: 200, speed: 1, r: .4, bite: 13 }, ufo: { hp: 200, speed: 1, r: .4, bite: 9 },
};
const BOSS = { puppet: { hp: 3700, r: .6, speed: 2.2, size: 1 }, keeper: { hp: 3600, r: .78, speed: 1.75, size: 1 }, duck: { hp: 800, r: .85, speed: 1.5, size: 2.6 }, toaster: { hp: 1000, r: .85, speed: 1, size: 2.6 }, spider: { hp: 1050, r: .8, speed: 1.15, size: 1.55 }, crab: { hp: 1100, r: .85, speed: 1.5, size: 1.55 }, jack: { hp: 1150, r: .8, speed: 0, size: 1.5 },
  star: { hp: 1050, r: .8, speed: 1.2, size: 1.55 }, slime: { hp: 950, r: .85, speed: 0, size: 1.65 }, robot: { hp: 1200, r: .8, speed: .95, size: 1.6 }, syringe: { hp: 1100, r: .7, speed: 1.6, size: 1.6 }, ufo: { hp: 1150, r: .85, speed: 1.9, size: 1.65 } };
export const BLAST = 1.5; // радиус взрыва бомбочки
export const FLOOR = 0, WALL = 1, PROP = 2, DOOR = 3, PITCH = 8, REELS = 3, HERO_R = .29, SPEED = 3.3, FULL = 100, CRATE_HP = 40, POWER_MS = 15000, GUARD = 50;
/** Усиления из ящиков: каждое действует сразу, 15 секунд. */
export const BUFFS = ['power', 'rico', 'pierce', 'shield', 'speed'];
/** Оружие персонажей в лабиринте: основное и запасное, у ВАдоса только своя пара. Выбирать нельзя, каждый заточен под своё. */
export const LOADOUT = { '': ['r1', 'p1'], kon: ['d2', 'p1'], lulu: ['s1', 'p1'], vik: ['k2', 'p4'], zuza: ['n1', 'p1'], vados: ['s5'], sancho: ['r4', 'k1'] };
/** Как стреляет тень игрока: то же оружие, но слабее. */
export const mineOf = w => w.cls === 'melee' ? { melee: true, every: 1250, dmg: 8 } : w.cls === 'shotgun' ? { n: 5, every: 1050, v: 6.2, dmg: 5, wide: .2, mag: 3, rest: 1800 } : w.cls === 'sniper' ? { n: 1, every: 1700, v: 10, dmg: 13, wide: .02, mag: 4, rest: 1900 } : { n: 1, every: Math.max(190, 130000 / w.rpm), v: 7.6, dmg: w.dual ? 4 : Math.max(4, Math.round(w.cal.damage * .4)), wide: w.dual ? .13 : .07, mag: w.dual ? 12 : 8, rest: 1500 };
/** Снайперка редкая, поэтому по боссу бьёт сильнее. */
export const onBoss = w => w.hot?.boss || (w.cls === 'sniper' ? 1.55 : 1);
export const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
/** Повторяемая случайность: тот же номер даёт тот же лабиринт. */
export function dice(seed) { let s = seed >>> 0 || 1; return () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

export class Map2 {
  constructor(level, rnd) {
    this.gates = null; this.lamps = []; if (level.parts) return void this.#castle(level, rnd);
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
  /** Замок: три части по два ряда залов, внизу большой зал босса. Между частями двери, каждая под свой ключ. */
  #castle(level, rnd) {
    const { cols, rows } = level, P = level.parts.length, per = rows / P, n = cols * rows, pick = a => a[rnd() * a.length | 0]; this.cols = cols; this.rows = rows; this.w = cols * PITCH + 1; this.h = rows * PITCH + 13;
    this.g = new Uint8Array(this.w * this.h).fill(WALL); this.look = new Uint8Array(this.w * this.h); this.gates = []; this.doors = []; this.carpets = []; this.torches = [];
    this.rooms = Array.from({ length: n }, (_, i) => ({ i, c: i % cols, r: i / cols | 0, x: i % cols * PITCH + 1, y: (i / cols | 0) * PITCH + 1, w: 7, h: 7, part: (i / cols | 0) / per | 0, links: [] }));
    for (const q of this.rooms) for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) this.set(q.x + x, q.y + y, FLOOR);
    const link = (a, b) => { this.rooms[a].links.push(b); this.rooms[b].links.push(a); }; let entry = pick([0, cols - 1]); this.start = this.rooms[entry]; this.reelRooms = [];
    for (let p = 0; p < P; p++) {
      const inside = this.rooms.filter(q => q.part === p).map(q => q.i), near = i => { const q = this.rooms[i]; return [q.c > 0 && i - 1, q.c < cols - 1 && i + 1, q.r > p * per && i - cols, q.r < (p + 1) * per - 1 && i + cols].filter(v => v !== false); };
      const seen = new Set([entry]), path = [entry], tree = []; while (path.length) { const i = path[path.length - 1], o = near(i).filter(j => !seen.has(j)); if (!o.length) { path.pop(); continue; } const j = pick(o); seen.add(j); tree.push([i, j]); path.push(j); }
      for (const i of inside) for (const j of near(i)) if (j > i && !tree.some(e => e.includes(i) && e.includes(j)) && rnd() < .22) tree.push([i, j]);
      const far = this.#hops(entry, tree); // Широкие проёмы сливают залы в длинный коридор с ковром.
      for (const [a, b] of tree) { const p1 = this.rooms[Math.min(a, b)], q1 = this.rooms[Math.max(a, b)], side = p1.r === q1.r, wide = rnd() < .42, o = wide ? 1 : 1 + (rnd() * 4 | 0); link(a, b); for (let k = 0; k < (wide ? 5 : 2); k++) side ? this.set(q1.x - 1, p1.y + o + k, FLOOR) : this.set(p1.x + o + k, q1.y - 1, FLOOR); if (wide) this.carpets.push(side ? { x: p1.x, y: p1.y + 2, w: 15, h: 4 } : { x: p1.x + 2, y: p1.y, w: 4, h: 15 }); }
      const last = p === P - 1, low = inside.filter(i => this.rooms[i].r === (p + 1) * per - 1 && (!last || (this.rooms[i].c > 0 && this.rooms[i].c < cols - 1))), exit = pick(low.filter(i => i !== entry).length ? low.filter(i => i !== entry) : low);
      this.reelRooms.push(this.rooms[inside.filter(i => i !== exit && i !== entry).sort((a, b) => far.get(b) - far.get(a))[0]]);
      const e = this.rooms[exit], ax = Math.max(1, Math.min(this.w - 16, e.x - 4)), o = 2 + (rnd() * 2 | 0), cells = [0, 1].map(k => [e.x + o + k, e.y + 7]); for (const [x, y] of cells) { this.set(x, y, DOOR); this.doors.push([x, y]); }
      this.gates.push({ n: p, boss: last, cells, x: e.x + o + 1, y: e.y + 7.5, open: false });
      if (last) { this.boss = { i: n, c: cols / 2 - .5, r: rows, x: ax, y: rows * PITCH + 1, w: 15, h: 11, part: p, links: [exit] }; e.links.push(n); } else { link(exit, exit + cols); entry = exit + cols; }
    }
    const B = this.boss; for (let y = 0; y < B.h; y++) for (let x = 0; x < B.w; x++) this.set(B.x + x, B.y + y, FLOOR); this.rooms.push(B); for (const [x, y] of [[3, 3], [11, 3], [3, 7], [11, 7]]) this.set(B.x + x, B.y + y, WALL);
    this.lamps = level.boss === 'puppet' ? [[1.6, 1.5], [13.4, 1.5], [1.6, 9.5], [13.4, 9.5]].map(([x, y]) => ({ x: B.x + x, y: B.y + y, a: Math.atan2(5.5 - y, 7.5 - x), on: 0, ready: 0 })) : []; this.halls = this.rooms.filter(q => q !== this.start && q !== B); for (const q of this.rooms) if (q !== B) { q.wood = (this.reelRooms.includes(q) || rnd() < .2) && !this.carpets.some(k => k.x < q.x + 7 && k.x + k.w > q.x && k.y < q.y + 7 && k.y + k.h > q.y); this.#furnish(q, rnd); }
    // Факелы на стене, которая смотрит на игрока.
    for (const q of this.rooms) for (const x of q === B ? [1, 5, 9, 13] : [1 + (rnd() * 2 | 0), 4 + (rnd() * 2 | 0)]) if (this.at(q.x + x, q.y - 1) === WALL && this.at(q.x + x, q.y) === FLOOR) this.torches.push({ x: q.x + x + .5, y: q.y, boss: q === B, s: rnd() * 9 });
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
    this.t = 0; this.state = 'play'; this.hp = this.full; this.kills = 0; this.got = 0; this.buff = {}; this.guard = 0; this.fires = []; this.dark = false; this.beasts = []; this.foes = []; this.shots = []; this.items = []; this.ev = []; this.id = 0; this.flow = new Int16Array(this.map.g.length); this.flowAt = -1; this.hurtAt = -1e6; this.progressAt = 0;
    const s = this.map.start; this.x = s.x + 3.5; this.y = s.y + 3.5; this.a = -Math.PI / 2; this.vx = this.vy = 0; this.walk = 0; this.seen = new Set([s.i]);
    for (const q of this.map.reelRooms) { const [x, y] = this.#spot(q, true); this.items.push({ kind: 'reel', x, y }); }
    const hall = this.map.halls; hall.forEach((q, i) => { const kinds = this.level.parts?.[q.part] || this.level.kinds, n = Math.max(1, Math.round((this.level.crowd + (q.part || 0) * .5) * (.75 + rnd() * .5))); for (let k = 0; k < n; k++) { const [x, y] = this.#spot(q); this.spawn(kinds[rnd() * kinds.length | 0], x, y); } if (this.map.gates ? rnd() < .45 : i % 2 === 0 || rnd() < .5) { const [x, y] = this.#spot(q); this.items.push({ kind: 'kit', x, y }); } });
    this.#stash(rnd); const b = this.map.boss, mx = (b.w || 7) / 2, my = (b.h || 7) / 2; for (const x of [.5, mx * 2 - .5]) this.items.push({ kind: 'kit', x: b.x + x, y: b.y + my });
    this.bossFoe = this.spawn(this.level.boss, b.x + mx, b.y + my, true); this.cp = [this.x, this.y];
  }
  /** Ящики, которые можно разбить: по одному примерно в каждом втором зале. В больнице это шкафчики с крестом, и других таких там нет. */
  #stash(rnd) {
    const m = this.map, sick = this.level.place === 1; this.crates = new Map(); let kits = rnd() < .5; const bag = []; const loot = () => { if (!bag.length) bag.push(...BUFFS); return bag.splice(rnd() * bag.length | 0, 1)[0]; };
    m.halls.forEach((q, n) => {
      const all = []; for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) if (m.at(q.x + x, q.y + y) === PROP) all.push((q.y + y) * m.w + q.x + x);
      const i = n % 2 === 1 && all.length ? all[rnd() * all.length | 0] : -1; if (i >= 0) { this.crates.set(i, { hp: CRATE_HP, hitAt: -1e6, loot: kits ? 'kit' : loot() }); kits = !kits; }
    });
    if (this.map.gates) for (const i of this.crates.keys()) m.look[i] = 0;
    if (sick) for (let i = 0; i < m.g.length; i++) { const v = m.look[i] - m.look[i] % 3; m.look[i] = this.crates.has(i) ? v : v + 1 + (v >> 2) % 2; if (m.look[i] > 255) m.look[i] -= 3; }
  }
  /** Во сколько раз сильнее сейчас оружие. */
  get fury() { return fury(this.hp / this.full, this.gift.rage); }
  get power() { return this.has('power') ? 2 : 1; }
  has(k) { return this.t < (this.buff[k] || 0); }
  /** Сейчас не попасть: умер, в прыжке или ушёл в тень. */
  gone(f) { return f.dead || f.air || f.veil; }
  /** Ещё дубль: в замке начинаем от последней открытой двери, босс снова целый. */
  revive() {
    const b = this.map.boss, f = this.bossFoe; this.state = 'play'; this.hp = this.full; [this.x, this.y] = this.cp; this.vx = this.vy = 0; this.hurtAt = -1e6; this.shots = []; this.fires = []; this.beasts = []; for (const l of this.map.lamps) l.on = l.ready = 0; this.buff = {}; this.guard = 0; this.dark = false; this.flowAt = -1; this.progressAt = this.t;
    if (f.awake) { this.foes = this.foes.filter(o => o === f || !o.called); Object.assign(f, { hp: f.max, phase: 1, mode: '', awake: false, n: 0, x: b.x + b.w / 2, y: b.y + b.h / 2, twin: null, fly: false, veil: false, lit: 0, r: BOSS[f.kind].r }); this.pile = null; const q = this.map.gates.at(-1); for (const [x, y] of q.cells) this.map.set(x, y, DOOR); q.open = false; }
  }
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
    const k = FOES[kind], b = boss ? BOSS[kind] : null, hp = Math.round((b ? b.hp : k.hp * (small ? .4 : 1)) * (b ? 1 + .03 * (this.no - 1) : this.hard * (this.level.tough || 1)));
    const f = { id: ++this.id, kind, x, y, a: this.rnd() * 6.28, air: 0, hp, max: hp, r: b ? b.r : k.r * (small ? .7 : 1), size: b ? b.size : small ? .65 : 1, speed: (b ? b.speed : k.speed) * (.9 + this.rnd() * .2), bite: Math.round(k.bite * (boss ? 1.3 : small ? .5 : 1)), boss, awake: false, walk: this.rnd() * 6, cd: 800 + this.rnd() * 1200, mode: '', until: 0, hitAt: -1e6, biteAt: 0, dead: 0, n: 0 };
    this.foes.push(f); return f;
  }
  room(x, y) { if (this.map.gates && y >= this.map.boss.y - .5) return this.map.boss; const c = (x - 1) / PITCH | 0, r = (y - 1) / PITCH | 0; return this.map.rooms[Math.min(this.map.rows - 1, r) * this.map.cols + Math.min(this.map.cols - 1, c)]; }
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
  hurt(n, x, y) { if (this.state !== 'play' || n <= 0 || this.t - this.hurtAt < 420) return; const B = this.bossFoe; if (B?.kind === 'keeper' && B.awake && !B.dead) n = Math.max(1, Math.round(n * .9)); // Привратник бьёт на десятую часть слабее
    if (this.has('shield') && this.guard > 0) { const q = Math.min(this.guard, n); this.guard -= q; n -= q; if (this.guard <= 0) this.buff.shield = 0; this.ev.push({ e: 'block', x: this.x, y: this.y }); if (n <= 0) { this.hurtAt = this.t - 200; return; } } this.hp = Math.max(0, this.hp - n); this.hurtAt = this.t; this.ev.push({ e: 'hurt', x, y }); if (!this.hp) { this.state = 'lost'; this.ev.push({ e: 'lost' }); } }
  tick(dt, mx = 0, my = 0, aim = null) {
    dt = Math.min(dt, 60); const ev = this.ev = []; if (this.state !== 'play') { this.t += dt; return ev; } this.t += dt; const s = dt / 1000, m = this.map, t = this.t;
    const l = Math.hypot(mx, my); if (l > 1) { mx /= l; my /= l; } const k = 1 - Math.exp(-dt / 55); this.puddles = this.puddles.filter(p => t - p.t < 6000); const wet = this.puddles.some(p => t - p.t > 200 && Math.hypot(p.x - this.x, p.y - this.y) < p.r), run = SPEED * this.gift.speed * (this.load || 1) * (this.has('speed') ? 1.35 : 1) * (wet ? .55 : 1); if (wet && t >= (this.stingAt || 0)) { this.stingAt = t + 700; this.hurt(4, this.x, this.y); } this.vx += (mx * run - this.vx) * k; this.vy += (my * run - this.vy) * k; m.slide(this, this.vx * s, this.vy * s, HERO_R); this.walk += Math.hypot(this.vx, this.vy) * s;
    const want = aim ?? (l > .15 ? Math.atan2(my, mx) : this.a); this.a = wrap(this.a + wrap(want - this.a) * (1 - Math.exp(-dt / (aim === null ? 90 : 35))));
    const cell = Math.floor(this.y) * m.w + Math.floor(this.x); if (cell !== this.flowAt) { this.flowAt = cell; this.#flood(); this.seen.add(this.room(this.x, this.y).i); }
    for (const o of [...this.items]) if (Math.hypot(o.x - this.x, o.y - this.y) < .7) {
      if (o.born && t - o.born < 260) continue;
      if (BUFFS.includes(o.kind)) { this.buff[o.kind] = t + POWER_MS; if (o.kind === 'shield') this.guard = GUARD; ev.push({ e: 'power', x: o.x, y: o.y, kind: o.kind }); }
      else if (o.kind === 'kit') { if (this.hp >= this.full) continue; this.hp = Math.min(this.full, this.hp + 35); ev.push({ e: 'kit', x: o.x, y: o.y }); }
      else { this.got++; this.hp = Math.min(this.full, this.hp + 30); this.progressAt = t; ev.push({ e: 'reel', x: o.x, y: o.y, n: this.got }); if (m.gates) ev.push({ e: 'key' }); else if (this.got >= REELS) { for (const [x, y] of m.doors) m.set(x, y, FLOOR); this.flowAt = -1; ev.push({ e: 'door' }); } }
      this.items.splice(this.items.indexOf(o), 1);
    }
    if (m.gates) for (const q of m.gates) if (!q.open && this.got > q.n && !(q.boss && this.bossFoe.awake) && Math.hypot(this.x - q.x, this.y - q.y) < 1.7) { q.open = true; for (const [x, y] of q.cells) m.set(x, y, FLOOR); this.flowAt = -1; this.progressAt = t; if (!q.boss) this.cp = [q.x, q.y + 1.4]; else this.cp = [q.x, q.y - 2]; ev.push({ e: 'gate', q }); }
    if (m.gates) this.#beasts(dt, s, t);
    this.fires = this.fires.filter(q => t - q.t < q.ms); if (t >= (this.burnAt || 0)) for (const q of this.fires) if (t - q.t > 160 && Math.hypot(q.x - this.x, q.y - this.y) < q.r + .12) { this.burnAt = t + 520; this.hurt(q.dmg, q.x, q.y); break; }
    for (const f of [...this.foes]) if (!f.dead) this.#think(f, dt, s, t); this.foes = this.foes.filter(f => !f.dead || t - f.dead < 700);
    for (let i = 0; i < this.foes.length; i++) for (let j = i + 1; j < this.foes.length; j++) { const a = this.foes[i], b = this.foes[j]; if (a.dead || b.dead || a.air || b.air || a.fly || b.fly) continue; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01, o = a.r + b.r - d; if (o > 0) { const wa = b.boss ? 1 : a.boss ? 0 : .5; m.slide(a, -dx / d * o * wa, -dy / d * o * wa, a.r, a.kind === 'ghost'); m.slide(b, dx / d * o * (1 - wa), dy / d * o * (1 - wa), b.r, b.kind === 'ghost'); } }
    // Сквозь врагов не пройти: босс отодвигает игрока, мелкие отлетают сами.
    for (const f of this.foes) { if (f.dead || f.air || f.fly || f.veil || f.kind === 'ghost' || f.kind === 'moth' || f.kind === 'bat') continue; const dx = this.x - f.x, dy = this.y - f.y, d = Math.hypot(dx, dy) || .01, o = f.r * .95 + HERO_R * .9 - d; if (o > 0) f.boss ? m.slide(this, dx / d * o, dy / d * o, HERO_R) : m.slide(f, -dx / d * o, -dy / d * o, f.r); }
    const more = []; this.shots = this.shots.filter(p => { if (p.kind === 'rocket') { // Ракета доворачивает за игроком, но медленно: её можно увести в стену.
        p.a = wrap(p.a + Math.max(-1.7 * s, Math.min(1.7 * s, wrap(Math.atan2(this.y - p.y, this.x - p.x) - p.a)))); p.vx = Math.cos(p.a) * 3.2; p.vy = Math.sin(p.a) * 3.2; if (t - p.t > 3300 || m.at(p.x + p.vx * s, p.y + p.vy * s) !== FLOOR || Math.hypot(p.x - this.x, p.y - this.y) < .42) { more.push({ boom: true, x: p.x, y: p.y }); return false; } }
      if (p.kind === 'hat' && t - p.t > 850 && !p.back) { p.back = true; p.vx = -p.vx; p.vy = -p.vy; } if (p.back && t - p.t > 1700) return false;
      p.x += p.vx * s; p.y += p.vy * s; if (Math.hypot(p.x - this.x, p.y - this.y) < p.r + HERO_R * .85) { this.hurt(p.dmg, p.x, p.y); ev.push({ e: 'splat', x: p.x, y: p.y, kind: p.kind }); return false; } if (m.at(p.x, p.y) !== FLOOR) { ev.push({ e: 'splat', x: p.x, y: p.y, kind: p.kind }); if (p.kind === 'ball') { const back = Math.atan2(-p.vy, -p.vx); for (let i = -1; i < 2; i++) more.push({ x: p.x - p.vx * s * 1.5, y: p.y - p.vy * s * 1.5, r: 0, a: back + i * .7 }); } return false; } return t - p.t < 6000; }); for (const q of more) if (q.boom) this.blast(q.x, q.y, 17, 1.05); else this.shoot(q, q.a, 3.6, 5, 'shard', .09);
    return ev;
  }
  #think(f, dt, s, t) {
    const m = this.map, dx = this.x - f.x, dy = this.y - f.y, d = Math.hypot(dx, dy), sees = d < 9 && m.clear(f.x, f.y, this.x, this.y, false), open = sees && m.clear(f.x, f.y, this.x, this.y), a = Math.atan2(dy, dx), ev = this.ev;
    if (!f.awake) { if (f.boss ? this.room(this.x, this.y) === m.boss && (m.gates ? this.y > m.boss.y + 1.2 : d < 6.5) : (sees && d < (f.kind === 'carpet' ? 2.7 : 7.5)) || d < 1.6) { f.awake = true; f.cd = 500 + this.rnd() * 900; ev.push({ e: f.boss ? 'boss' : 'wake', f }); if (f.boss && m.gates) { const q = m.gates.at(-1); for (const [x, y] of q.cells) m.set(x, y, DOOR); this.flowAt = -1; ev.push({ e: 'shut', q }); } } else return; }
    if (f.kind === 'keeper' || f.kind === 'swarm') return this.#keeper(f, dt, s, t, dx, dy, d, a); if (f.kind === 'puppet' || f.kind === 'double') return this.#puppet(f, dt, s, t, dx, dy, d, a);
    const turn = (to, ms) => f.a = wrap(f.a + wrap(to - f.a) * (1 - Math.exp(-dt / ms))), go = (to, v) => { const was = [f.x, f.y], hit = m.slide(f, Math.cos(to) * v * s, Math.sin(to) * v * s, f.boss ? Math.min(f.r, .65) : f.r, f.kind === 'ghost'); f.walk += Math.hypot(f.x - was[0], f.y - was[1]) / f.size; return hit; };
    f.cd -= dt;
    if (f.mode === 'fuse') { turn(a, 160); go(a, 1.1); if (t >= f.until) this.strike(f, 9999); return; }
    if (f.mode === 'leap') { // Коробка прыгает туда, где стоял игрок: круг на полу показывает место.
      const k = 1 - Math.max(0, f.until - t) / f.span; f.x = f.fx + (f.tx - f.fx) * k; f.y = f.fy + (f.ty - f.fy) * k; f.air = Math.sin(Math.min(1, k) * Math.PI);
      if (t >= f.until) { f.x = f.tx; f.y = f.ty; f.air = 0; ev.push({ e: 'slam', f }); if (Math.hypot(this.x - f.x, this.y - f.y) < f.r + (f.kind === 'jack' ? 1 : .6)) this.hurt(f.kind === 'jack' ? 18 : 12, f.x, f.y);
        if (f.kind === 'slime') { f.n++; f.mode = ''; f.cd = 800; this.puddles.push({ x: f.x, y: f.y, r: 1.05, t, c: f.n % 5 }); ev.push({ e: 'splash', f }); if (f.n % 3 === 0) for (let i = 0; i < 9; i++) this.shoot(f, a + i * 2 * Math.PI / 9, 3.2, 7, 'goo', .15); return; }
        f.mode = 'open'; f.until = t + 2700; f.tickAt = t + 480; f.n++; f.spin = a; ev.push({ e: 'honk', f }); if (f.n % 3 === 0 && this.foes.filter(o => !o.dead).length < 12) for (const q of [-1, 1]) { const c = this.spawn('bomb', f.x + q * 1.2, f.y); if (m.at(c.x, c.y) !== FLOOR) { c.x = f.x; c.y = f.y; } c.awake = true; } } return; }
    const reach = f.r + HERO_R + .12;
    if (f.kind === 'hand') { // Ползёт под полом лужей, вырастает под ногами и хватает. Стрелять можно, пока торчит.
      if (f.mode === 'rise') { if (t >= f.until) { f.mode = 'out'; f.until = t + 1700; f.veil = false; ev.push({ e: 'grab', f }); if (d < .98) this.hurt(10, f.x, f.y); } return; }
      if (f.mode === 'out') { turn(a, 200); if (t >= f.until) { f.mode = ''; f.cd = 900; ev.push({ e: 'sink', f }); } return; }
      f.veil = true; if (d > .5) go(this.#toward(f), f.speed); if (d < .75 && f.cd <= 0) { f.mode = 'rise'; f.until = t + 520; ev.push({ e: 'aim2', f }); } return; }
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
    if (f.mode === 'raise') { turn(a, 260); if (t >= f.until) { f.mode = 'rest'; f.until = t + 620; f.cutAt = t; ev.push({ e: 'cut', f }); if (d < 1.75 && Math.abs(wrap(a - f.a)) < 1) this.hurt(15, f.x, f.y); } return; }
    if (f.kind === 'bat') { // Зонт кружит, складывается и пикирует.
      if (f.mode === 'wind') { turn(a, 80); if (t >= f.until) { f.mode = 'rush'; f.to = f.a; f.until = t + 520; ev.push({ e: 'rush', f }); } return; }
      if (f.mode === 'rush') { if (go(f.to, 7.4) || t >= f.until) { f.mode = ''; f.cd = 1300 + this.rnd() * 700; } return; }
      turn(a, 120); if (open && d < 3.4) go(a + Math.PI / 2 * (f.id % 2 ? 1 : -1) + (d < 2.2 ? .7 : -.2) * (f.id % 2 ? 1 : -1), f.speed); else go(this.#toward(f), f.speed); if (f.cd <= 0 && open && d < 4.5) { f.mode = 'wind'; f.until = t + 430; ev.push({ e: 'snarl', f }); } return; }
    if (f.mode === 'glare') { turn(a, 160); if (t >= f.until) { f.mode = ''; f.cd = 2100 + this.rnd() * 600; } return; }
    if (f.mode === 'aimray') { if (f.until - t > 260) turn(a, 90); if (t >= f.until) { f.mode = 'ray'; f.until = t + 380; f.len = m.ray(f.x, f.y, f.a, 9); ev.push({ e: 'ray', f }); } return; }
    if (f.mode === 'ray') { const l = dx * Math.cos(f.a) + dy * Math.sin(f.a), off = Math.abs(dx * Math.sin(f.a) - dy * Math.cos(f.a)); if (l > 0 && l < f.len + .3 && off < .38) this.hurt(9, f.x, f.y); if (t >= f.until) { f.mode = ''; f.cd = 2000 + this.rnd() * 700; } return; }
    if (f.kind === 'moth') { // Порхает зигзагом, кусает и отлетает.
      if (t < (f.away || 0)) go(a + Math.PI + Math.sin(t / 130 + f.id), f.speed); else { go(this.#toward(f) + Math.sin(t / 190 + f.id * 2) * .9, f.speed); if (d < reach) f.away = t + 800; } turn(t < (f.away || 0) ? a + Math.PI : a, 110); return; }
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
    const shy = ((f.kind === 'toaster' || f.kind === 'magic' || f.kind === 'lamp') && !f.boss) || f.kind === 'ufo', to = this.#toward(f); let v = f.speed;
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
    else if (f.kind === 'mirror' && open && d < 6.5) { f.mode = 'glare'; f.until = t + 1500; ev.push({ e: 'glare', f }); }
    else if (f.kind === 'lamp' && open && d < 7) { f.mode = 'aimray'; f.until = t + 820; ev.push({ e: 'aim2', f }); }
    else if (f.kind === 'magic' && open && d < 6.5) { if (++f.n % 3 === 0) { const q = this.room(f.x, f.y); for (let i = 0; i < 14; i++) { const x = q.x + (this.rnd() * (q.w || 7) | 0) + .5, y = q.y + (this.rnd() * (q.h || 7) | 0) + .5, l = Math.hypot(x - this.x, y - this.y); if (m.at(x, y) === FLOOR && l > 2 && l < 6) { ev.push({ e: 'blink', f, x: f.x, y: f.y }); f.x = x; f.y = y; ev.push({ e: 'blink', f, x, y }); break; } } f.cd = 700; } else { for (let i = -1; i < 2; i++) this.shoot(f, a + i * .2, 4.4, 5, 'card', .12); f.popAt = t; f.cd = 1700 + this.rnd() * 500; ev.push({ e: 'throw', f }); } }
    else if (f.kind === 'candle' && open && d < 6.5) { this.shoot(f, a + (this.rnd() - .5) * .2, 3.9, 7, 'wax', .12); f.cd = 1700 + this.rnd() * 900; f.popAt = t; ev.push({ e: 'puff', f }); }
    else if (f.kind === 'carpet' && open && d < 4.5) { f.mode = 'wind'; f.until = t + 420; ev.push({ e: 'snarl', f }); }
    else if (f.kind === 'armor' && open && d < 1.9) { f.mode = 'raise'; f.until = t + 560; ev.push({ e: 'aim2', f }); }
    else if (f.kind === 'rack' && open && d < 6) { this.shoot(f, a, 5, 9, 'hat', .2); f.cd = 2600 + this.rnd() * 700; f.hatAt = t; ev.push({ e: 'throw', f }); }
    else if (f.kind === 'cactus' && open && d < 6) { for (let i = -1; i < 2; i++) this.shoot(f, a + i * .22, 5, 6, 'needle', .08); f.cd = 2100 + this.rnd() * 800; ev.push({ e: 'spike', f }); }
    else if (f.kind === 'spider' && open) { f.n++; if (f.n % 3 === 0 && this.foes.filter(o => !o.dead).length < 13) { ev.push({ e: 'flash', f }); for (const q of [-1, 1]) { const c = this.spawn('ghost', f.x + q * 1.2, f.y); c.awake = true; } f.cd = 1500; } else { f.mode = 'aim'; f.until = t + 850; ev.push({ e: 'aim', f }); } }
  }
  /** Тени из театра: волк бежит насквозь, ворон падает в круг, нить режет по линии. */
  #beasts(dt, s, t) {
    const B = this.map.boss; for (const l of this.map.lamps) { if (this.dark && t >= l.ready && Math.hypot(l.x - this.x, l.y - this.y) < 1.15) { l.on = t + 7000; l.ready = t + 10000; this.ev.push({ e: 'light', x: l.x, y: l.y }); } if (t < l.on && !this.bossFoe.dead) { const f = this.bossFoe, to = Math.atan2(f.y - l.y, f.x - l.x), k = wrap(to - l.a); l.a = wrap(l.a + Math.sign(k) * Math.min(Math.abs(k), 3.4 * s)); if (Math.abs(wrap(to - l.a)) < .3) f.lit = t; } }
    this.beasts = this.beasts.filter(q => {
      if (t < q.at) return true; const hit = (n, r) => { if (!q.hit && Math.hypot(q.x - this.x, q.y - this.y) < r) { q.hit = true; this.hurt(n, q.x, q.y); this.ev.push({ e: 'bite', f: q }); } };
      if (q.kind === 'wolf') { q.x += Math.cos(q.a) * 9.2 * s; q.y += Math.sin(q.a) * 9.2 * s; hit(13, .74); return t - q.at < 2600 && q.x > B.x - 1.5 && q.x < B.x + B.w + 1.5 && q.y > B.y - 1.5 && q.y < B.y + B.h + 1.5; }
      if (q.kind === 'raven' || q.kind === 'claw') { if (!q.done) { q.done = true; this.ev.push({ e: 'slam', f: q, x: q.x, y: q.y }); hit(q.kind === 'claw' ? 18 : 11, q.r + .1); } return t - q.at < 260; }
      const dx = this.x - q.x, dy = this.y - q.y; if (!q.hit && Math.abs(dx * Math.sin(q.a) - dy * Math.cos(q.a)) < .34) { q.hit = true; this.hurt(8, this.x, this.y); } if (!q.done) { q.done = true; this.ev.push({ e: 'twang' }); } return t - q.at < 220; });
  }
  #wolf(t, wait, side) { const B = this.map.boss, q = (side ?? this.rnd() * 4) | 0, v = q % 2, x = v ? (q === 1 ? B.x + B.w + .6 : B.x - .6) : this.x + (this.rnd() - .5) * 1.2, y = v ? this.y + (this.rnd() - .5) * 1.2 : q ? B.y + B.h + .6 : B.y - .6; this.beasts.push({ kind: 'wolf', x, y, a: v ? (q === 1 ? Math.PI : 0) : q ? -Math.PI / 2 : Math.PI / 2, t, at: t + wait }); }
  #raven(t, wait, r, kind = 'raven', lead = .35) { const B = this.map.boss, k = this.rnd() * 6.28, z = this.rnd() * (kind === 'claw' ? .3 : 1.3); this.beasts.push({ kind, r, t, at: t + wait, x: Math.max(B.x + .4, Math.min(B.x + B.w - .4, this.x + this.vx * lead + Math.cos(k) * z)), y: Math.max(B.y + .4, Math.min(B.y + B.h - .4, this.y + this.vy * lead + Math.sin(k) * z)), s: this.rnd() * 9 }); }
  /** Кукловод: тени зверей, твоя собственная тень, огромная тень в темноте. */
  #puppet(f, dt, s, t, dx, dy, d, a) {
    const m = this.map, B = m.boss, ev = this.ev, turn = (to, ms) => f.a = wrap(f.a + wrap(to - f.a) * (1 - Math.exp(-dt / ms))), bite = (n, r = .85) => { if (d < r && t >= f.biteAt) { f.biteAt = t + 700; this.hurt(n, f.x, f.y); ev.push({ e: 'bite', f }); } };
    const fly = (to, v) => { f.x = Math.max(B.x + .7, Math.min(B.x + B.w - .7, f.x + Math.cos(to) * v * s)); f.y = Math.max(B.y + .7, Math.min(B.y + B.h - .7, f.y + Math.sin(to) * v * s)); f.walk += v * s; }, seek = (x, y, v) => { const l = Math.hypot(x - f.x, y - f.y); if (l > .05) fly(Math.atan2(y - f.y, x - f.x), Math.min(v, l / s)); };
    const orbit = (r, v, w = .9) => { f.ang = (f.ang ?? a + Math.PI) + w * s * (f.turnBack ? -1 : 1); seek(this.x + Math.cos(f.ang) * r, this.y + Math.sin(f.ang) * r, v); };
    if (f.kind === 'double') { // Твоя тень: кружит и бьёт твоим же оружием.
      const G = this.mine || { n: 1, every: 240, v: 7.5, dmg: 5, wide: .06, mag: 14, rest: 1100 }; if (f.owner2.dead || f.owner2.phase !== 2) { f.dead = t || 1; return; } turn(a, 110); f.tack ??= t + 900; if (t > f.tack) { f.tack = t + 700 + this.rnd() * 1200; f.way = -(f.way || 1); }
      const r = G.melee ? .9 : 3.3, side = a + Math.PI / 2 * (f.way || 1), x = f.x, y = f.y, to = d > r + .5 ? a + (f.way || 1) * .4 : d < r - .5 ? a + Math.PI - (f.way || 1) * .5 : side; m.slide(f, Math.cos(to) * f.speed * s, Math.sin(to) * f.speed * s, .3); f.walk += Math.hypot(f.x - x, f.y - y); f.vx = Math.cos(to); f.vy = Math.sin(to);
      if (t < (f.next || 0) || !m.clear(f.x, f.y, this.x, this.y)) return; if (G.melee) { if (d < 1.6) { f.next = t + G.every; f.cutAt = t; ev.push({ e: 'cut', f }); this.hurt(G.dmg, f.x, f.y); } return; }
      f.shot = (f.shot || 0) + 1; f.next = t + (f.shot % G.mag ? G.every : G.rest); f.shotAt = t; for (let i = 0; i < G.n; i++) this.shoot(f, a + (G.n > 1 ? (i - (G.n - 1) / 2) * G.wide : (this.rnd() - .5) * 2 * G.wide), G.v, G.dmg, 'dark', .1); ev.push({ e: 'mine', f }); return; }
    f.phase ||= 1; f.fly = true; const cast = (sign, ms = 560) => { f.mode = 'cast'; f.sign = sign; f.until = t + ms; ev.push({ e: 'sign', f, kind: sign }); };
    if (f.mode === 'tear') { turn(a, 100); if (t >= f.until) { if (f.phase === 1) { f.phase = 2; this.#aid(B); ev.push({ e: 'phase', f, n: 2 }); } const c = this.spawn('double', this.x - Math.cos(a) * .01, this.y); Object.assign(c, { owner2: f, awake: true, called: true, a: a + Math.PI, next: t + 700 }); if (this.mine?.melee) c.hp = c.max = Math.round(c.max * .55); f.twin = c; f.mode = 'hide'; f.cd = 2400; ev.push({ e: 'tear', f, x: this.x, y: this.y }); } return; }
    if (f.mode === 'fade') { seek(B.x + B.w / 2, B.y + B.h / 2, 3); this.dark = f.until - t < 1100; if (t >= f.until) { f.phase = 3; f.n = 0; f.mode = ''; f.cd = 900; f.r = .85; this.#aid(B); ev.push({ e: 'phase', f, n: 3 }); } return; }
    if (f.phase === 1) {
      turn(a, 160); bite(f.bite); orbit(3.7, f.mode === 'cast' ? .5 : f.speed); if (this.rnd() < s * .25) f.turnBack = !f.turnBack;
      if (f.mode === 'cast') { if (t >= f.until) { f.mode = ''; f.cd = 1050; const low = f.hp < f.max * .75; if (f.sign === 'wolf') { const q = this.rnd() * 4 | 0; for (let i = 0; i < (low ? 4 : 3); i++) this.#wolf(t, 620 + i * 430, (q + i * (low ? 1 : 2) + (i > 1 ? 1 : 0)) % 4); f.cd = 1700; } else if (f.sign === 'bird') { for (let i = 0; i < (low ? 8 : 6); i++) this.#raven(t, 720 + i * 210, .85); f.cd = 1500; } else for (let k = 0; k < (low ? 3 : 2); k++) { const q = this.rnd() * 3.14; for (let i = 0; i < 3; i++) this.beasts.push({ kind: 'string', x: this.x, y: this.y, a: q + i * Math.PI / 3, t, at: t + 700 + k * 620 }); } } return; }
      f.cd -= dt; if (f.cd > 0) return; const k = f.n++ % 4; cast(['wolf', 'bird', 'string', 'bird'][k]); return;
    }
    if (f.phase === 2) {
      turn(a, 160); bite(f.bite); const c = f.twin; if (f.mode === 'stun') { if (t >= f.until) { f.mode = 'tear'; f.until = t + 900; ev.push({ e: 'sign', f, kind: 'tear' }); } return; }
      if (!c || c.dead) { f.mode = 'stun'; f.until = t + 3200; this.beasts = []; ev.push({ e: 'stun', f }); return; } const q = Math.atan2(c.y - this.y, c.x - this.x); seek(this.x + Math.cos(q) * 5.2, this.y + Math.sin(q) * 5.2, 3.4);
      f.cd -= dt; if (f.cd <= 0) { f.n++; f.cd = 4200; ev.push({ e: 'sign', f, kind: f.n % 2 ? 'bird' : 'wolf' }); if (f.n % 2) for (let i = 0; i < 4; i++) this.#raven(t, 760 + i * 240, .85); else for (let i = 0; i < 2; i++) this.#wolf(t, 720 + i * 560); } return;
    }
    // Третья: бить можно только в луче прожектора.
    const lit = t - (f.lit || -1e6) < 160; f.veil = !lit; if (lit && !f.wasLit) ev.push({ e: 'burn', f }); f.wasLit = lit; turn(a, 200); const v = lit ? .45 : 1;
    if (f.mode === 'dive') { seek(f.tx, f.ty, 7.5); if (t >= f.until) { f.mode = ''; f.cd = 900; ev.push({ e: 'slam', f, x: f.x, y: f.y }); if (d < 1.55) this.hurt(18, f.x, f.y); for (let i = 0; i < 12; i++) this.shoot(f, a + i * Math.PI / 6, 3.7, 6, 'dark', .12); } return; }
    if (f.mode === 'claws') { orbit(3, 1.4 * v); if (t >= f.tickAt && f.k > 0) { f.k--; f.tickAt = t + 430; this.#raven(t, 640, 1.25, 'claw'); ev.push({ e: 'throw', f }); } if (f.k <= 0 && t >= f.tickAt + 500) { f.mode = ''; f.cd = 750; } return; }
    orbit(3.1, 3.1 * v); bite(10, 1); f.cd -= dt * (lit ? .6 : 1); if (f.cd > 0) return; const n = f.n++ % 3; if (n === 0) { f.mode = 'claws'; f.k = f.hp < f.max * .12 ? 6 : 4; f.tickAt = t; } else if (n === 1) { f.mode = 'dive'; f.tx = Math.max(B.x + .8, Math.min(B.x + B.w - .8, this.x + this.vx * .3)); f.ty = Math.max(B.y + .8, Math.min(B.y + B.h - .8, this.y + this.vy * .3)); f.until = t + 820; ev.push({ e: 'aim', f }); } else { for (let i = 0; i < 3; i++) this.#wolf(t, 640 + i * 380); for (let i = 0; i < 3; i++) this.#raven(t, 900 + i * 300, .85); f.cd = 2100; }
  }
  /** Передышка между фазами: две аптечки по краям зала. */
  #aid(B) { for (const q of [1, B.w - 1]) this.items.push({ kind: 'kit', x: B.x + q, y: B.y + B.h / 2 + 2, born: this.t }); }
  /** Привратник: доспехи, рой, огненный мотылёк. */
  #keeper(f, dt, s, t, dx, dy, d, a) {
    const m = this.map, B = m.boss, ev = this.ev, turn = (to, ms) => f.a = wrap(f.a + wrap(to - f.a) * (1 - Math.exp(-dt / ms)));
    const walk = (to, v) => { const x = f.x, y = f.y, hit = m.slide(f, Math.cos(to) * v * s, Math.sin(to) * v * s, .55); f.walk += Math.hypot(f.x - x, f.y - y); return hit; };
    const fly = (to, v) => { f.x = Math.max(B.x + .7, Math.min(B.x + B.w - .7, f.x + Math.cos(to) * v * s)); f.y = Math.max(B.y + .7, Math.min(B.y + B.h - .7, f.y + Math.sin(to) * v * s)); f.walk += v * s; };
    const bite = (n, r = .85) => { if (d < r && t >= f.biteAt) { f.biteAt = t + 700; this.hurt(n, f.x, f.y); ev.push({ e: 'bite', f }); } }, seek = (x, y, v) => { const l = Math.hypot(x - f.x, y - f.y); if (l > .05) fly(Math.atan2(y - f.y, x - f.x), Math.min(v, l / s)); };
    if (f.kind === 'swarm') { const o = f.owner; if (o.dead || o.phase !== 2) { f.dead = t || 1; return; } if (f.mode === 'dash') { fly(f.to, 8.5); bite(9, .75); } else if (f.mode === 'split') { const u = f.side; seek(this.x + Math.cos(u) * 3.6, this.y + Math.sin(u) * 3.6, 9); turn(a, 90); } else { seek(o.x, o.y, 6); if (Math.hypot(o.x - f.x, o.y - f.y) < .4) f.dead = t || 1; } return; }
    f.phase ||= 1;
    if (f.mode === 'break') { if (t >= f.until) { f.mode = 'orbit'; f.until = t + 900; f.phase = 2; f.n = 0; f.fly = true; f.r = .62; this.pile = { x: f.x, y: f.y }; this.#aid(B); ev.push({ e: 'phase', f, n: 2 }); } return; }
    if (f.mode === 'ignite') { seek(B.x + B.w / 2, B.y + B.h / 2, 3); this.dark = f.until - t < 1000; if (t >= f.until) { f.mode = 'orbit'; f.until = t + 800; f.phase = 3; f.n = 0; f.r = .7; this.#aid(B); ev.push({ e: 'phase', f, n: 3 }); } return; }
    if (f.phase === 1) {
      if (f.mode === 'raise') { if (f.until - t > 230) turn(a, 110); f.px = f.x + Math.cos(f.a) * 1.35; f.py = f.y + Math.sin(f.a) * 1.35; if (t >= f.until) { f.hitsLeft--; f.mode = 'smash'; f.until = t + (f.hitsLeft > 0 ? 260 : 620); ev.push({ e: 'slam', f, x: f.px, y: f.py }); if (Math.hypot(this.x - f.px, this.y - f.py) < 1.6) this.hurt(19, f.x, f.y);
        const ring = f.hitsLeft <= 0, n = ring ? 14 : 7; for (let i = 0; i < n; i++) { const q = ring ? f.a + i * 2 * Math.PI / n : f.a + (i - 3) * .27; this.shots.push({ x: f.px, y: f.py, vx: Math.cos(q) * (ring ? 4 : 5.4), vy: Math.sin(q) * (ring ? 4 : 5.4), r: .1, dmg: 6, kind: 'chip', t, a: q }); } } return; }
      if (f.mode === 'smash') { if (t >= f.until) { if (f.hitsLeft > 0) { f.mode = 'raise'; f.span = 480; f.until = t + 480; ev.push({ e: 'aim', f }); } else { f.mode = ''; f.cd = 380; } } return; }
      if (f.mode === 'call') { if (t >= f.until) { f.mode = ''; f.cd = 300; for (const q of [-1, 1, this.rnd() < .5 ? -1 : 1]) { const c = this.spawn('armor', B.x + B.w / 2 + q * (B.w / 2 - .7), B.y + 1.5 + this.rnd() * (B.h - 3), false, true); c.speed *= 1.5; c.hp = c.max = 90; c.awake = c.called = true; ev.push({ e: 'born', f: c }); } } return; }
      if (f.mode === 'wind') { turn(a, 90); if (t >= f.until) { f.mode = 'rush'; f.to = f.a; f.until = t + 900; ev.push({ e: 'rush', f }); } return; }
      if (f.mode === 'rush') { bite(17, 1); if (walk(f.to, 7.9) || t >= f.until) { f.rushes--; if (f.rushes > 0) { f.mode = 'wind'; f.until = t + 380; } else { f.mode = 'rest'; f.until = t + 750; } ev.push({ e: 'slam', f, x: f.x, y: f.y }); } return; }
      if (f.mode === 'rest') { if (t >= f.until) { f.mode = ''; f.cd = 200; } return; }
      turn(a, 220); bite(f.bite, 1); if (d > 1.2) walk(this.#toward(f), f.speed); f.cd -= dt; if (f.cd > 0) return;
      const k = f.n % 4, few = this.foes.filter(o => !o.dead && o.called).length < 3; if (k === 2 && few) { f.n++; f.mode = 'call'; f.until = t + 700; ev.push({ e: 'call', f }); } else if (k === 3 || (d > 4.5 && k !== 2)) { f.n++; f.rushes = f.hp < f.max * .75 ? 3 : 2; f.mode = 'wind'; f.until = t + 520; ev.push({ e: 'aim', f }); } else if (d < 4.6) { f.n++; f.hitsLeft = f.hp < f.max * .75 ? 3 : 2; f.mode = 'raise'; f.span = 680; f.until = t + 680; ev.push({ e: 'aim', f }); } else if (k === 2) f.n++; return;
    }
    const orbit = (r, v) => { f.ang = (f.ang ?? a + Math.PI) + 1.5 * s; seek(this.x + Math.cos(f.ang) * r, this.y + Math.sin(f.ang) * r, v); };
    if (f.phase === 2) {
      const part = () => { f.mode = 'split'; f.until = t + (f.k ? 470 : 640); f.side = f.k ? f.side + 1.2 + this.rnd() * .8 : this.rnd() * 6.28; if (!f.twin || f.twin.dead) { const c = this.spawn('swarm', f.x, f.y); Object.assign(c, { owner: f, awake: true, called: true, fly: true, a: f.a }); f.twin = c; } f.twin.mode = 'split'; f.twin.side = f.side + Math.PI; ev.push({ e: 'split', f }); };
      if (f.mode === 'orbit') { orbit(2.6, 5.4); turn(a, 120); bite(6, .8); if (t >= f.until) { f.k = 0; part(); } return; }
      if (f.mode === 'split') { seek(this.x + Math.cos(f.side) * 3.4, this.y + Math.sin(f.side) * 3.4, 11); turn(a, 70); if (t >= f.until) { f.mode = 'dash'; f.until = t + 640; for (const q of [f, f.twin]) if (q) { q.to = Math.atan2(this.y + this.vy * .18 - q.y, this.x + this.vx * .18 - q.x); q.a = q.to; q.mode = 'dash'; } ev.push({ e: 'rush', f }); } return; }
      if (f.mode === 'dash') { fly(f.to, 8.5); bite(9, .75); if (t >= f.until) { if (++f.k < 3) part(); else { f.mode = 'rest'; f.until = t + 1300; f.n++; if (f.twin) f.twin.mode = 'back'; if (this.foes.filter(o => !o.dead && o.kind === 'moth').length < 5) for (let i = 0; i < 3; i++) { const c = this.spawn('moth', f.x, f.y); c.awake = c.called = true; } } } return; }
      orbit(2.4, 1.6); turn(a, 200); bite(6, .8); if (t >= f.until) { f.mode = 'orbit'; f.until = t + 800; } return;
    }
    const dive = ms => { f.mode = 'aimdive'; f.until = t + ms; ev.push({ e: 'aim', f }); };
    if (f.mode === 'orbit') { orbit(3.2, 5.4); turn(a, 100); bite(8, .8); if (t >= f.until) { f.n++; if (f.n % 2) { f.mode = 'flap'; f.k = 0; f.tickAt = t + 260; f.until = t + 1750; ev.push({ e: 'aim', f }); } else { f.k = 0; dive(560); } } return; }
    if (f.mode === 'flap') { turn(a, 130); orbit(3.4, 1.8); if (t >= f.tickAt && f.k < 4) { f.tickAt = t + 370; f.k++; const ring = f.k === 4, n = ring ? 16 : f.k % 2 ? 7 : 6; for (let i = 0; i < n; i++) this.shoot(f, ring ? a + i * 2 * Math.PI / n : a + (i - (n - 1) / 2) * .21, ring ? 3.8 : 5, 7, 'spark', .13); ev.push({ e: 'flap', f }); } if (t >= f.until) { f.mode = 'orbit'; f.until = t + 600; } return; }
    if (f.mode === 'aimdive') { if (f.until - t > 190) turn(Math.atan2(dy + this.vy * .22, dx + this.vx * .22), 55); if (t >= f.until) { f.mode = 'dive'; f.to = f.a; f.until = t + 640; f.dropAt = 0; ev.push({ e: 'rush', f }); } return; }
    if (f.mode === 'dive') { const x = f.x, y = f.y; fly(f.to, 10.6); bite(17, .9); if (t >= f.dropAt) { f.dropAt = t + 55; this.fires.push({ x, y, t, ms: 5200, r: .42, dmg: 5, s: this.rnd() * 9 }); } if (t >= f.until || Math.hypot(f.x - x, f.y - y) < 10.6 * s * .3) { ev.push({ e: 'slam', f, x: f.x, y: f.y }); if (++f.k < 3) dive(430); else { f.mode = 'sit'; f.until = t + 1300; } } return; }
    if (t >= f.until) { f.mode = 'orbit'; f.until = t + 700; } // сидит на полу: самое время стрелять
  }
  strike(f, n) {
    if (this.gone(f)) return false; if (f.kind === 'mirror' && f.mode === 'glare') { if (this.t >= (f.backAt || 0)) { f.backAt = this.t + 130; this.shoot(f, Math.atan2(this.y - f.y, this.x - f.x) + (this.rnd() - .5) * .16, 6.4, 6, 'glint', .1); this.ev.push({ e: 'ting', f }); } return false; } if (f.owner) { f.hitAt = this.t; return this.strike(f.owner, n); }
    if (f.kind === 'double' && n >= 60) f.next = Math.max(f.next || 0, this.t + 1000); // тяжёлый удар сбивает тень
    if (f.kind === 'puppet') { if (f.mode === 'fade' || (f.mode === 'tear' && f.phase !== 2)) return false; const p = f.phase || 1, floor = p === 1 ? f.max * .5 : p === 2 ? f.max * .25 : 0; n *= p === 2 ? f.mode === 'stun' ? 1.6 : .4 : p === 3 ? 1.7 : 1; if (p < 3 && f.hp - n <= floor) { f.hp = floor; f.hitAt = this.t; f.mode = p === 1 ? 'tear' : 'fade'; f.until = this.t + (p === 1 ? 1500 : 2000); this.beasts = []; this.ev.push({ e: p === 1 ? 'sign' : 'fade', f, kind: 'tear' }); return false; } }
    if (f.kind === 'keeper') { if (f.mode === 'break' || f.mode === 'ignite') return false; const p = f.phase || 1, floor = p === 1 ? f.max * .5 : p === 2 ? f.max * .25 : 0; if (f.mode === 'sit') n *= 1.3; if (p < 3 && f.hp - n <= floor) { f.hp = floor; f.hitAt = this.t; f.mode = p === 1 ? 'break' : 'ignite'; f.until = this.t + (p === 1 ? 1500 : 1900); this.ev.push({ e: f.mode, f }); return false; } } f.hp -= n; f.hitAt = this.t; if (!f.awake) { f.awake = true; this.ev.push({ e: 'wake', f }); } if (f.hp > 0) return false;
    f.dead = this.t || 1; this.kills++; this.progressAt = this.t; this.ev.push({ e: 'die', f });
    if (f.kind === 'cactus') for (let i = 0; i < 8; i++) this.shoot(f, i * Math.PI / 4 + f.a, 3.8, 6, 'needle', .08);
    if (f.kind === 'blot' && f.size === 1) for (const q of [-1, 1]) { const c = this.spawn('blot', f.x + q * .25, f.y, false, true); if (this.map.at(c.x, c.y) !== FLOOR) c.x = f.x; c.awake = true; c.called = f.called; }
    if (f.kind === 'candle') this.fires.push({ x: f.x, y: f.y, t: this.t, ms: 2600, r: .4, dmg: 5, s: this.rnd() * 9 });
    if (f.kind === 'bomb') this.blast(f.x, f.y, 20);
    if (f.boss) { this.state = 'won'; this.shots = []; this.fires = []; this.beasts = []; for (const o of this.foes) if (!o.dead) { o.dead = this.t; this.ev.push({ e: 'die', f: o }); } this.ev.push({ e: 'won' }); }
    else if (this.rnd() < .12) this.items.push({ kind: 'kit', x: f.x, y: f.y });
    return true;
  }
  /** Одна пуля или дробина: летит до стены, снайперская прошивает всех. Возвращает конец следа и раненых. */
  bullet(a, damage, pierce = false, boss = 1) {
    pierce ||= this.has('pierce'); const segs = [], hits = []; let x = this.x, y = this.y, box = false, len = 0;
    for (let left = this.has('rico') ? 2 : 0; ; left--) {
      const wall = this.map.ray(x, y, a, 16), c = Math.cos(a), n = Math.sin(a), on = [];
      for (const f of this.foes) { if (this.gone(f) || hits.includes(f)) continue; const X = f.x - x, Y = f.y - y, l = X * c + Y * n, off = Math.abs(X * n - Y * c), r = f.r + .08; if (l > 0 && off < r && l - Math.sqrt(r * r - off * off) < wall) on.push([l, f]); }
      on.sort((p, q) => p[0] - q[0]); const list = pierce ? on : on.slice(0, 1); for (const [, f] of list) { this.strike(f, f.boss || f.owner ? damage * boss : damage); hits.push(f); }
      const through = pierce || !list.length, crack = through && this.crack(x + c * (wall + .02), y + n * (wall + .02), damage), l = through ? wall : Math.max(0, list[0][0] - list[0][1].r * .5); box ||= crack; if (!segs.length) len = l; segs.push([x, y, x + c * l, y + n * l]);
      if (!through || crack || left <= 0 || wall >= 16) break;
      // Рикошет: от стены пуля летит в ближайшего видимого врага, а если никого нет, просто отскакивает.
      x += c * (wall - .04); y += n * (wall - .04); const side = this.map.at(x + Math.sign(c) * .08, y) !== FLOOR; let best = 8, to = side ? Math.PI - a : -a;
      for (const f of this.foes) { if (this.gone(f) || hits.includes(f)) continue; const d = Math.hypot(f.x - x, f.y - y); if (d < best && this.map.clear(x, y, f.x, f.y)) { best = d; to = Math.atan2(f.y - y, f.x - x); } } a = to;
    }
    return { len, hits, box, segs };
  }
  /** Мачете бьёт одного, ближайшего, топор (all) рубит всех, кто попал под взмах. */
  slash(damage, reach = 1.25, all = false) {
    const L = this.foes.filter(f => !this.gone(f) && Math.hypot(f.x - this.x, f.y - this.y) - f.r < reach && Math.abs(wrap(Math.atan2(f.y - this.y, f.x - this.x) - this.a)) < 1.1 && (f.kind === 'ghost' || this.map.clear(this.x, this.y, f.x, f.y))).sort((a, b) => Math.hypot(a.x - this.x, a.y - this.y) - Math.hypot(b.x - this.x, b.y - this.y)), f = L[0];
    if (f) { const kill = this.strike(f, damage), more = all ? L.slice(1).filter(o => !o.dead) : []; let kills = +kill; for (const o of more) kills += +this.strike(o, damage); return { f, kill: kills > 0, more }; }
    const b = this.box(reach + .75); if (b && Math.abs(wrap(b.a - this.a)) < 1.1) { this.crack(b.x, b.y, damage); return { box: true }; } return null;
  }
  /** Кого видно и можно подстрелить: ближе к направлению взгляда и к игроку. */
  target(max = 9, dir = null, cone = Math.PI) { let best = null, score = 1e9; for (const f of this.foes) { if (this.gone(f) || (f.kind === 'carpet' && !f.awake)) continue; const d = Math.hypot(f.x - this.x, f.y - this.y), a = Math.atan2(f.y - this.y, f.x - this.x), o = dir === null ? 0 : Math.abs(wrap(a - dir)); if (d > max || o > cone || !this.map.clear(this.x, this.y, f.x, f.y)) continue; const q = d + o * 6; if (q < score) { score = q; best = { f, a, d }; } } return best; }
  /** Подсказка: дверь босса, когда плёнки собраны, иначе ближайшая плёнка. */
  goal() { const G = this.map.gates, q = G?.find(q => !q.open && this.got > q.n); if (q && !this.bossFoe.awake) return { x: q.x, y: q.y, gate: true }; if (this.dark && this.map.lamps.length && !this.map.lamps.some(l => this.t < l.on)) { const l = this.map.lamps.filter(l => this.t >= l.ready).sort((a, b) => Math.hypot(a.x - this.x, a.y - this.y) - Math.hypot(b.x - this.x, b.y - this.y))[0]; if (l) return { x: l.x, y: l.y, gate: true }; } if (this.got >= REELS) return { x: this.map.boss.x + (this.map.boss.w || 7) / 2, y: this.map.boss.y + (this.map.boss.h || 7) / 2, boss: true }; return this.items.filter(o => o.kind === 'reel' && (!G || this.room(o.x, o.y).part === this.got)).sort((a, b) => Math.hypot(a.x - this.x, a.y - this.y) - Math.hypot(b.x - this.x, b.y - this.y))[0]; }
}
