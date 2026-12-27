// Правила боя. Перенесены из Android-версии без изменений: урон зависит от калибра и места попадания.
export const CALIBERS = {
  c46: { label: '4,6×30', damage: 8, sound: 'shot_57' },
  c57: { label: '5,7×28', damage: 9, sound: 'shot_57' },
  c9: { label: '9×19', damage: 10, sound: 'shot_9' },
  c545: { label: '5,45×39', damage: 12, sound: 'shot_545' },
  c556: { label: '5,56×45', damage: 13, sound: 'shot_556' },
  c45: { label: '.45 ACP', damage: 14, sound: 'shot_45' },
  c762: { label: '7,62×39', damage: 16, sound: 'shot_762' },
  c762n: { label: '7,62×51', damage: 20, sound: 'shot_762n' },
  c20: { label: '20 калибр', damage: 7, sound: 'shot_20' },
  c12: { label: '12 калибр', damage: 9, sound: 'shot_12' },
  c86: { label: '8,6×70', damage: 70, sound: 'shot_338' },
  c127: { label: '12,7×99', damage: 85, sound: 'shot_127' },
  c50: { label: '.50 AE', damage: 40, sound: 'shot_50' },
};
// Урон калибра указан для груди. Остальные места одинаково меняют его у всех стволов.
export const ZONES = { head: 2, body: 1, arm: .55, leg: .65 };
export const damageTo = (w, zone) => Math.round(w.cal.damage * (ZONES[zone] ?? 1));
/** Урон выстрела: parts = сколько пуль или дробин попало в каждое место. */
export const damageOf = (w, parts) => Object.keys(ZONES).reduce((sum, z) => sum + damageTo(w, z) * (parts[z] || 0), 0);
export const CLASSES = [['pistol', 'Пистолеты'], ['smg', 'Пистолеты-пулемёты'], ['rifle', 'Штурмовые винтовки'], ['mg', 'Пулемёты'], ['shotgun', 'Дробовики'], ['sniper', 'Снайперские'], ['melee', 'Ближний бой']];

// Спрайт: x, y, ширина, высота, дуло x, дуло y. Доли высоты кадра от центра.
// pellets: дробин за выстрел (урон калибра у каждой), zoom: кратность прицела, hip: разброс снайперской без прицела.
const W = (id, name, cls, cal, mag, rpm, auto, reload, spread, bloom, sprite, more = {}) =>
  ({ id, name, cls, cal: CALIBERS[cal], mag, rpm, auto, reload, spread, bloom, sprite, pellets: 1, zoom: 2, ...more });
export const WEAPONS = [
  W('p1', 'Вальд-9', 'pistol', 'c9', 17, 420, false, 1500, .004, .010, [0.0324, 0.044, 0.4873, 0.456, 0.1925, 0.0789]),
  W('p2', 'Командор', 'pistol', 'c45', 8, 330, false, 1400, .004, .013, [0.0324, 0.0428, 0.4873, 0.4572, 0.1847, 0.0745]),
  W('p3', 'Игла', 'pistol', 'c57', 20, 460, false, 1600, .003, .008, [0.0324, 0.0255, 0.4838, 0.4745, 0.1741, 0.0623]),
  W('p4', 'Титан', 'pistol', 'c50', 7, 160, false, 2000, .004, .026, [0.0208, -0.0046, 0.5069, 0.5046, 0.1694, 0.0423]),
  W('s1', 'Оса', 'smg', 'c9', 30, 800, true, 2100, .008, .0045, [-0.103, -0.0116, 0.8044, 0.5116, 0.1294, 0.0331]),
  W('s2', 'Кирпич', 'smg', 'c9', 32, 650, true, 1900, .009, .0040, [-0.0556, -0.0081, 0.6678, 0.5081, 0.1557, 0.0617]),
  W('s3', 'Молот', 'smg', 'c45', 25, 600, true, 2200, .009, .0055, [-0.0602, -0.0208, 0.787, 0.5208, 0.1366, 0.0433]),
  W('s4', 'Рой', 'smg', 'c57', 50, 900, true, 2900, .010, .0040, [-0.0174, -0.0127, 0.6227, 0.5127, 0.1467, 0.0566]),
  W('r1', 'Север', 'rifle', 'c545', 30, 650, true, 2300, .005, .0060, [-0.11, -0.0312, 0.7593, 0.5312, 0.0984, 0.0222]),
  W('r2', 'Рейнджер', 'rifle', 'c556', 30, 750, true, 2400, .005, .0065, [-0.1262, -0.0278, 0.9259, 0.5278, 0.1025, 0.0146]),
  W('r3', 'Степь', 'rifle', 'c762', 30, 600, true, 2500, .006, .0080, [-0.11, -0.0312, 0.6759, 0.5312, 0.0984, 0.0222]),
  W('r4', 'Таран', 'rifle', 'c762n', 20, 500, true, 2800, .004, .0110, [-0.0995, -0.0694, 0.8438, 0.5694, 0.0974, 0.0108]),
  W('d1', 'Гром', 'shotgun', 'c12', 6, 75, false, 2900, .125, .012, [-0.1238, -0.022, 0.6817, 0.522, 0.0959, -0.0022], { pellets: 8, rack: 'pump' }),
  W('d2', 'Шмель', 'shotgun', 'c20', 8, 190, false, 2500, .15, .02, [-0.0868, -0.0069, 0.8125, 0.5069, 0.1043, 0.0123], { pellets: 7 }),
  W('n1', 'Шёпот', 'sniper', 'c86', 5, 48, false, 2800, .001, 0, [-0.0961, -0.0694, 0.8194, 0.5694, 0.0787, -0.0144], { zoom: 4, hip: .07, rack: 'bolt' }),
  W('n2', 'Гора', 'sniper', 'c127', 5, 42, false, 3300, .001, 0, [-0.1042, -0.1042, 0.8657, 0.6042, 0.0732, -0.0176], { zoom: 5, hip: .09, rack: 'bolt' }),
  // Ближний бой. Патронов нет, поэтому урон свой, не по калибру. pvp – урон в командном бою, arm и slash – на сколько клеток достаёт там и в лабиринте, swing – длительность взмаха, grip – где кулак на картинке.
  { id: 'k1', name: 'Дубль', cls: 'melee', cal: { label: 'мачете-хлопушка', damage: 40, sound: 'swing' }, mag: Infinity, rpm: 52, auto: true, reload: 0, spread: 0, bloom: 0, sprite: [0.0822, -0.4039, 0.4005, 0.9039, 0.1465, -0.2482], pellets: 1, zoom: 2, reach: 2.3, heal: 5, pvp: 60, arm: 1.6, slash: 1.25, swing: 640, grip: [.42, .97] },
  { id: 'k2', name: 'Рагнар', cls: 'melee', cal: { label: 'боевой топор', damage: 65, sound: 'swing' }, mag: Infinity, rpm: 36, auto: true, reload: 0, spread: 0, bloom: 0, sprite: [-0.125, -0.3715, 0.6076, 0.8715, 0.1465, -0.2482], pellets: 1, zoom: 2, reach: 2.9, heal: 8, pvp: 95, arm: 2, slash: 1.65, swing: 860, grip: [.618, .969] },
  // hot действует только в лабиринте: через heat выстрелов подряд ствол перегревается и остывает cool мс, dmg – доля урона, boss – ещё одна доля, по боссу.
  // Пулемёты. slow – во сколько раз медленнее бежит боец, spin – сколько раскручиваются стволы.
  W('m1', 'Бучер', 'mg', 'c556', 100, 800, true, 5000, .009, .0042, [-0.1111, -0.0475, 0.8634, 0.5475, 0.0817, -0.0083], { slow: .7, hot: { heat: 75, cool: 2400, dmg: .9, boss: .7 } }),
  W('m2', 'Циркулярка', 'mg', 'c556', 200, 1200, true, 7000, .012, .0022, [-0.0023, -0.0428, 0.4606, 0.5428, 0.086, -0.0123], { slow: .4, spin: 700, hot: { heat: 110, cool: 3000, dmg: .85, boss: .7 } }),
  // dual: по стволу в каждой руке, стреляют по очереди. Магазин общий, 30 и 30.
  W('s5', 'Близнецы', 'smg', 'c46', 60, 1000, true, 3300, .015, .0042, [-0.5903, 0.015, 1.1806, 0.485, 0.1771, 0.0667], { dual: true }),
];
export const weaponById = id => WEAPONS.find(w => w.id === id);

// Скины меняют только вид.
export const SKINS = [['', 'Обычный'], ['gold', 'Золото'], ['tiger', 'Тигр']];
export const SUITS = [['', 'Без'], ['trooper', 'Спецназ'], ['robot', 'Киборг'], ['knight', 'Рыцарь'], ['demon', 'Демон']];

/** Ствол в руках: патроны, темп, перезарядка, разброс. */
export class Gun {
  constructor(w) { this.w = w; this.refill(); this.next = 0; this.last = -1; this.turn = 0; this.heat = 0; this.over = false; }
  refill() { this.ammo = this.w.mag; this.reloadAt = -1; this.bloom = 0; this.was = true; }
  get reloading() { return this.reloadAt >= 0; }
  get spread() { return this.w.spread + this.bloom; }
  /** Убрали в кобуру: перезарядка прерывается, достать новый ствол стоит времени. */
  draw(now) { this.reloadAt = -1; this.was = true; this.turn = 0; this.next = Math.max(this.next, now + 300); }
  progress(now) { return this.reloading ? Math.min(1, (now - this.reloadAt) / this.w.reload) : 0; }
  reload(now) {
    if (this.reloading || this.ammo === this.w.mag) return false;
    this.reloadAt = now; return true;
  }
  tick(now, pressed) {
    const dt = this.last < 0 ? 0 : now - this.last; this.last = now;
    this.bloom = Math.max(0, this.bloom - .06 * dt / 1000);
    if (this.w.heat && (this.over || now > this.next + 40)) { this.heat = Math.max(0, this.heat - dt / this.w.cool); if (!this.heat) this.over = false; }
    if (this.over) pressed = false;
    const fresh = pressed && !this.was; this.was = pressed; const spin = this.w.spin, still = this.turn === 0;
    if (spin) this.turn = Math.min(1, Math.max(0, this.turn + (pressed && this.ammo && !this.reloading ? dt / spin : -dt / spin / 2.5)));
    if (this.reloading) {
      if (now - this.reloadAt < this.w.reload) return '';
      this.reloadAt = -1; this.ammo = this.w.mag; return 'loaded';
    }
    if (!(this.w.auto ? pressed : fresh) || now < this.next) return '';
    if (!this.ammo) return fresh ? 'dry' : '';
    if (spin && this.turn < 1) return still && this.turn > 0 ? 'spin' : '';
    this.ammo--; if (this.w.heat && (this.heat = Math.min(1, this.heat + 1 / this.w.heat)) > .999) { this.heat = 1; this.over = true; }
    this.bloom = Math.min(.055, this.bloom + this.w.bloom);
    const step = 60000 / this.w.rpm;
    this.next = (now - this.next < step ? this.next : now) + step;
    return 'shot';
  }
}

const NOSE = 0, LE = 7, RE = 8, LS = 11, RS = 12, LH = 23, RH = 24;
const ARMS = [[11, 13], [13, 15], [12, 14], [14, 16]], LEGS = [[23, 25], [25, 27], [24, 26], [26, 28]];
const MIN = .5;
/** Силуэт из 33 точек {x,y,c}: доли высоты кадра от его центра. Прицел в точке (0,0). */
export class Body {
  static STALE = 350;
  static from(j, at) {
    if (!j || j.length < 33 || j[LS].c < MIN || j[RS].c < MIN) return null;
    const b = new Body(j, at); return b.scale < .015 ? null : b;
  }
  constructor(j, at) {
    this.j = j; this.at = at;
    const sh = Math.hypot(j[LS].x - j[RS].x, j[LS].y - j[RS].y);
    const torso = Math.hypot(j[LS].x + j[RS].x - j[LH].x - j[RH].x, j[LS].y + j[RS].y - j[LH].y - j[RH].y) / 2;
    this.scale = Math.max(sh, torso * .7);
    this.head = { x: (j[NOSE].x + j[LE].x + j[RE].x) / 3, y: (j[NOSE].y + j[LE].y + j[RE].y) / 3, r: this.scale * .36 };
  }
  near(px, py, a, b, r) {
    const p = this.j[a], q = this.j[b];
    if (p.c < MIN || q.c < MIN) return false;
    const dx = q.x - p.x, dy = q.y - p.y, l = dx * dx + dy * dy;
    const t = l ? Math.min(1, Math.max(0, ((px - p.x) * dx + (py - p.y) * dy) / l)) : 0;
    return Math.hypot(px - p.x - dx * t, py - p.y - dy * t) <= r;
  }
  /** Куда смотрит точка: 'head', 'body', 'arm' (плечо и рука), 'leg' или '' мимо. */
  hit(px, py) {
    const { head, j, scale } = this, t = scale * .22, limb = scale * .16, on = r => ([a, b]) => this.near(px, py, a, b, r);
    if (Math.hypot(px - head.x, py - head.y) <= head.r) return 'head';
    const q = [LS, RS, RH, LH]; let inside = false;
    for (let i = 0, k = 3; i < 4; k = i++) {
      const a = j[q[i]], b = j[q[k]];
      if ((a.y > py) !== (b.y > py) && px < (b.x - a.x) * (py - a.y) / (b.y - a.y) + a.x) inside = !inside;
    }
    if (inside) return 'body';
    if (ARMS.some(on(limb))) return 'arm';
    if ([[LS, RS], [LH, RH]].some(on(t))) return 'body';
    if (LEGS.some(on(limb))) return 'leg';
    return [[LS, LH], [RS, RH]].some(on(t)) ? 'body' : '';
  }
}

export const HP = 100, WINS = 3, ROUND_MS = 120000;
/**
 * Матч 1 на 1. Стрелок решает, попал ли он; здоровье каждый считает себе сам по калибру и месту;
 * раундами командует тот, кто создал бой, поэтому счёт не расходится.
 */
export class Match {
  constructor(host, send, on) {
    this.host = host; this.send = send; this.on = on; this.state = 'pick';
    this.round = 0; this.hp = this.enemyHp = HP; this.my = this.enemy = 0;
    this.meReady = this.enemyReady = false; this.ends = 0; this.result = 'draw';
  }
  left(now) { return Math.max(0, this.ends - now); }
  again() { if (this.state === 'over') { this.state = 'pick'; this.round = 0; this.hp = this.enemyHp = HP; } }
  ready(now) {
    this.again();
    if (this.state !== 'pick' || this.meReady) return;
    this.meReady = true; this.send('R'); this.#maybe(now);
  }
  hitEnemy(w, parts = { body: 1 }) { if (this.state === 'fight' && this.hp > 0) this.send(['T', this.round, w.id, ...Object.keys(ZONES).map(z => parts[z] || 0)].join('|')); }
  tick(now) {
    if (this.state === 'count' && now >= this.ends) { this.state = 'fight'; this.ends = now + ROUND_MS; this.on('fight'); }
    else if (this.host && this.state === 'fight' && now >= this.ends) this.#finish(this.hp > this.enemyHp ? 1 : this.hp < this.enemyHp ? 2 : 0, now);
    else if (this.host && this.state === 'pause' && now >= this.ends) this.#start(now);
  }
  receive(msg, now) {
    const p = String(msg).slice(0, 64).split('|'), n = i => /^\d{1,4}$/.test(p[i] ?? '') ? +p[i] : -1;
    if (p[0] === 'R') { this.enemyReady = true; this.#maybe(now); }
    else if (p[0] === 'S') { if (!this.host && n(1) > 0) this.#count(n(1), now); }
    else if (p[0] === 'T') {
      const w = weaponById(p[2]);
      if (!w || w.cls === 'melee' || this.state !== 'fight' || n(1) !== this.round || this.hp <= 0) return;
      // Попаданий за выстрел не больше, чем пуль в нём.
      const parts = {}; let room = w.pellets; Object.keys(ZONES).forEach((z, i) => { parts[z] = Math.min(room, Math.max(0, n(3 + i))); room -= parts[z]; });
      if (room === w.pellets) return;
      this.hp = Math.max(0, this.hp - damageOf(w, parts));
      this.send(`P|${this.round}|${this.hp}`); this.on('hurt');
      if (!this.hp && this.host) this.#finish(2, now);
    } else if (p[0] === 'P') {
      if (n(1) !== this.round || this.state !== 'fight' || n(2) < 0) return;
      this.enemyHp = Math.min(HP, n(2)); this.on('hit');
      if (this.host && !this.enemyHp) this.#finish(1, now);
    } else if (p[0] === 'E') {
      if (!this.host && n(1) === this.round && (this.state === 'fight' || this.state === 'count')) this.#end(n(2), n(3), n(4), now);
    }
  }
  #maybe(now) { if (this.host && this.state === 'pick' && this.meReady && this.enemyReady) { this.round = 0; this.my = this.enemy = 0; this.#start(now); } }
  #start(now) { this.send(`S|${this.round + 1}`); this.#count(this.round + 1, now); }
  #count(n, now) {
    if (n === 1) this.my = this.enemy = 0;
    this.round = n; this.hp = this.enemyHp = HP; this.state = 'count';
    this.ends = now + (n === 1 ? 10000 : 7000); this.on('count');
  }
  #finish(win, now) {
    const h = this.my + (win === 1), g = this.enemy + (win === 2);
    this.send(`E|${this.round}|${win}|${h}|${g}`); this.#end(win, h, g, now);
  }
  #end(win, h, g, now) {
    if (h < 0 || g < 0 || h > WINS || g > WINS) return;
    [this.my, this.enemy] = this.host ? [h, g] : [g, h];
    this.result = win === 0 ? 'draw' : (win === 1) === this.host ? 'won' : 'lost';
    if (this.my >= WINS || this.enemy >= WINS) {
      this.state = 'over'; this.meReady = this.enemyReady = false; this.on('over');
    } else { this.state = 'pause'; this.ends = now + 4000; this.on('pause'); }
  }
}
