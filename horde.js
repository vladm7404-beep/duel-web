// Режим «Зомби»: волны с передышками. Урон, как и везде, только от калибра.
export const ZOMBIES = {
  walker: { hp: 100, speed: .5, bite: 9, tall: 1.75, wide: 1, art: [218, 555, 1.0107, .4139, 1.0537], growl: 'z1' },
  runner: { hp: 50, speed: .95, bite: 6, tall: 1.66, wide: .9, art: [192, 537, .9651, .3645, 1.0196], growl: 'z2' },
  brute: { hp: 260, speed: .36, bite: 20, tall: 2.1, wide: 1.4, art: [312, 570, 1.0277, .5924, 1.0822], growl: 'z3' },
};
export const BREAK_MS = 12000, FIRST_MS = 6000, REACH = 1.35, MAXHP = 100;
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

/** Состав волны: первая из 5 зомби, дальше на 2 больше, но не выше 21. */
export function plan(wave) {
  const n = Math.min(21, 3 + 2 * wave), fast = wave < 3 ? 0 : Math.min(.4, .1 * (wave - 1)), q = [];
  for (let i = 0; i < n; i++) q.push((i + 1) * fast % 1 < fast && i ? 'runner' : 'walker');
  if (wave % 5 === 0) for (let i = 0; i < Math.ceil(wave / 10); i++) q.splice(Math.floor(n * (i + 1) / 2), 0, 'brute');
  return q;
}
/** Сколько зомби одновременно идут на игрока и как часто появляется следующий. */
export const crowd = wave => Math.min(5, 2 + Math.floor(wave / 3));
export const gap = wave => Math.max(1500, 3400 - 170 * wave);
export const haste = wave => Math.min(1.5, 1 + .035 * (wave - 1));

export class Horde {
  constructor(rnd = Math.random) { this.rnd = rnd; this.t = 0; this.wave = 0; this.state = 'break'; this.ends = FIRST_MS; this.hp = MAXHP; this.kills = 0; this.list = []; this.kits = []; this.queue = []; this.next = 0; this.id = 0; }
  get left() { return this.queue.length + this.list.filter(z => !z.dead).length; }
  skip() { if (this.state === 'break') this.ends = Math.min(this.ends, this.t + 300); }
  /** heading: куда смотрит игрок, радианы. Возвращает события для звука и экрана. */
  tick(dt, heading) {
    const ev = []; if (this.state === 'over') return ev;
    dt = Math.min(dt, 100); this.t += dt; const t = this.t;
    this.list = this.list.filter(z => !z.dead || t - z.dead < 900); this.kits = this.kits.filter(k => t < k.until);
    if (this.state === 'break') {
      if (t >= this.ends) { this.wave++; this.queue = plan(this.wave); this.next = t; this.state = 'wave'; ev.push({ e: 'wave' }); }
      return ev;
    }
    const alive = this.list.filter(z => !z.dead);
    if (this.queue.length && t >= this.next && alive.length < crowd(this.wave)) {
      const kind = this.queue.shift(), z = { id: ++this.id, kind, hp: ZOMBIES[kind].hp, az: this.#place(heading, alive), d: 9 + this.rnd() * 2, born: t, slow: 0, hurt: -1e6, bite: 0, step: this.rnd() * 8, dead: 0 };
      this.list.push(z); this.next = t + gap(this.wave); ev.push({ e: 'spawn', z });
    }
    for (const z of alive) {
      const k = ZOMBIES[z.kind];
      if (z.d > REACH) { const v = k.speed * haste(this.wave) * (t < z.slow ? .25 : 1) * dt / 1000; z.d = Math.max(REACH, z.d - v); z.step += v * 5.2; z.bite = t + 900; }
      else if (t >= z.bite) {
        z.bite = t + 1800; z.lunge = t; this.hp = Math.max(0, this.hp - k.bite); ev.push({ e: 'bite', z });
        if (!this.hp) { this.state = 'over'; ev.push({ e: 'over' }); return ev; }
      }
    }
    if (!this.queue.length && !alive.length) { this.state = 'break'; this.ends = t + BREAK_MS; this.hp = Math.min(MAXHP, this.hp + 25); ev.push({ e: 'clear' }); }
    return ev;
  }
  hit(z, damage) {
    if (z.dead) return '';
    z.hp -= damage; z.hurt = this.t; z.slow = this.t + 350; z.d = Math.min(11, z.d + (z.kind === 'brute' ? .12 : .42));
    if (z.hp > 0) return 'hit';
    z.dead = this.t; this.kills++;
    if (this.hp < 85 && this.rnd() < .2) this.kits.push({ az: z.az, d: Math.max(2.5, z.d), until: this.t + 9000 });
    return 'kill';
  }
  take(kit) { this.kits = this.kits.filter(k => k !== kit); this.hp = Math.min(MAXHP, this.hp + 25); }
  /** В первой волне зомби спереди, дальше сектор шире, с четвёртой вокруг игрока. */
  #place(heading, alive) {
    const half = Math.min(Math.PI, [0, .55, 1.2, 2][this.wave] ?? Math.PI); let az = heading;
    for (let i = 0; i < 12; i++) { az = wrap(heading + (this.rnd() * 2 - 1) * half); if (alive.every(z => Math.abs(wrap(z.az - az)) > .3)) break; }
    return az;
  }
}

/** Попадание: точка в системе зомби, x от оси, y от ступней до макушки (0..1), в долях роста. */
export function touches(kind, x, y) {
  const w = ZOMBIES[kind].wide, a = Math.abs(x);
  return Math.hypot(x, (y - .9) * 1.05) < .095 || (y > .4 && y < .84 && a < .15 * w) || (y > .5 && y < .76 && a < .2 * w) || (y >= -.02 && y <= .42 && a < .13 * w);
}

/** Куда смотрит телефон: оси экрана в мире (x восток, y север, z вверх). */
export function axes(alpha, beta, gamma, turn) {
  const r = Math.PI / 180, cA = Math.cos(alpha * r), sA = Math.sin(alpha * r), cB = Math.cos(beta * r), sB = Math.sin(beta * r), cG = Math.cos(gamma * r), sG = Math.sin(gamma * r), c = Math.cos(turn * r), s = Math.sin(turn * r);
  const x = [cA * cG - sA * sB * sG, cG * sA + cA * sB * sG, -cB * sG], y = [-cB * sA, cA * cB, sB], z = [cG * sA * sB + cA * sG, sA * sG - cA * cG * sB, cB * cG];
  return { right: x.map((v, i) => v * c - y[i] * s), up: x.map((v, i) => v * s + y[i] * c), fwd: z.map(v => -v) };
}
/** То же для управления пальцем, если датчика поворота нет. */
export function axesDrag(yaw, pitch) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  return { right: [cy, -sy, 0], up: [-sy * sp, -cy * sp, cp], fwd: [sy * cp, cy * cp, sp] };
}
export const heading = a => Math.atan2(a.fwd[0], a.fwd[1]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** Точка мира (направление, дистанция, высота относительно глаз) на экране в долях фокуса. */
export function project(a, az, d, h) {
  const p = [Math.sin(az) * d, Math.cos(az) * d, h], z = dot(p, a.fwd); if (z < .2) return null;
  return { x: dot(p, a.right) / z, y: -dot(p, a.up) / z, z, roll: Math.atan2(a.right[2], a.up[2]) };
}
export { wrap };
