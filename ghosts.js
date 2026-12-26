// Режим «Призраки»: волны с передышками, тренировка прицела. Урон, как и везде, только от калибра.
// art: ширина и высота кадра, верх над центром, ширина и высота в ростах.
export const GHOSTS = {
  wraith: { hp: 100, speed: .605, bite: 9, tall: 1.35, sway: .143, art: [274, 483, .5269, .6302, 1.1109], cry: 'g1', glow: '120,220,255' },
  imp: { hp: 50, speed: .935, bite: 6, tall: .9, sway: .088, art: [274, 497, .5591, .6302, 1.1431], cry: 'g2', glow: '150,255,90' },
  lord: { hp: 260, speed: .418, bite: 20, tall: 2, sway: .099, art: [274, 555, .6925, .6302, 1.2765], cry: 'g3', glow: '255,120,50' },
};
export const BREAK_MS = 12000, FIRST_MS = 6000, REACH = 1.5, MAXHP = 100;
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

/** Состав волны: первая из 5 призраков, дальше на 2 больше, но не выше 21. */
export function plan(wave) {
  const n = Math.min(21, 3 + 2 * wave), fast = wave < 3 ? 0 : Math.min(.4, .1 * (wave - 1)), q = [];
  for (let i = 0; i < n; i++) q.push((i + 1) * fast % 1 < fast && i ? 'imp' : 'wraith');
  if (wave % 5 === 0) for (let i = 0; i < Math.ceil(wave / 10); i++) q.splice(Math.floor(n * (i + 1) / 2), 0, 'lord');
  return q;
}
/** Сколько призраков одновременно идут на игрока и как часто появляется следующий. */
export const crowd = wave => Math.min(5, 2 + Math.floor(wave / 3));
export const gap = wave => Math.max(1500, 3400 - 170 * wave);
export const haste = wave => Math.min(1.5, 1 + .035 * (wave - 1));

const CORNERS = [.5, -.34, .3, -.2];
export class Haunt {
  constructor(rnd = Math.random) { this.rnd = rnd; this.t = 0; this.wave = 0; this.state = 'break'; this.ends = FIRST_MS; this.hp = MAXHP; this.kills = 0; this.list = []; this.kits = []; this.queue = []; this.next = 0; this.id = 0; }
  get left() { return this.queue.length + this.list.filter(z => !z.dead).length; }
  skip() { if (this.state === 'break') this.ends = Math.min(this.ends, this.t + 300); }
  /** view: куда смотрит игрок, радианы. Возвращает события для звука и экрана. */
  tick(dt, view) {
    const ev = []; if (this.state === 'over') return ev;
    dt = Math.min(dt, 100); this.t += dt; const t = this.t;
    this.list = this.list.filter(z => !z.dead || t - z.dead < 900); this.kits = this.kits.filter(k => t < k.until);
    if (this.state === 'break') {
      if (t >= this.ends) { this.wave++; this.queue = plan(this.wave); this.next = t; this.state = 'wave'; ev.push({ e: 'wave' }); }
      return ev;
    }
    const alive = this.list.filter(z => !z.dead);
    if (this.queue.length && t >= this.next && alive.length < crowd(this.wave)) {
      const kind = this.queue.shift(), z = { id: ++this.id, kind, hp: GHOSTS[kind].hp, d: 6 + this.rnd() * 1.5, slow: 0, hurt: -1e6, bite: 0, phase: this.rnd() * 6.28, dead: 0 };
      this.#corner(z, view, alive); this.list.push(z); this.next = t + gap(this.wave); ev.push({ e: 'spawn', z });
    }
    for (const z of alive) {
      const k = GHOSTS[z.kind], near = Math.max(0, Math.min(1, (z.d - REACH) / 4)), w = t / 1000 * (z.kind === 'imp' ? 2.31 : 1.375) + z.phase;
      if (z.kind === 'imp' && t >= z.dash) { z.dash = t + 1720 + this.rnd() * 820; z.az0 += (this.rnd() < .5 ? -1 : 1) * (.24 + this.rnd() * .22); } // рывок в сторону
      // Летит змейкой; чем ближе, тем ровнее и тем ближе к высоте глаз.
      const az = z.az0 + k.sway * near * Math.sin(w), el = z.el0 * near + .035 * Math.sin(w * 1.7), f = 1 - Math.exp(-dt / 130);
      z.az = wrap(z.az + wrap(az - z.az) * f); z.el += (el - z.el) * f;
      if (z.d > REACH) { z.d = Math.max(REACH, z.d - k.speed * haste(this.wave) * (t < z.slow ? .25 : 1) * dt / 1000); z.bite = t + 900; }
      else if (t >= z.bite) {
        this.hp = Math.max(0, this.hp - k.bite); ev.push({ e: 'bite', z, side: z.az });
        // Ударил, пролетел насквозь и вынырнул из другого угла.
        z.d = 5; this.#corner(z, view, alive);
        if (!this.hp) { this.state = 'over'; ev.push({ e: 'over' }); return ev; }
      }
    }
    if (!this.left) { this.state = 'break'; this.ends = t + BREAK_MS; this.hp = Math.min(MAXHP, this.hp + 25); ev.push({ e: 'clear' }); }
    return ev;
  }
  hit(z, damage) {
    if (z.dead) return '';
    z.hp -= damage; z.hurt = this.t; z.slow = this.t + 350; z.d = Math.min(8, z.d + (z.kind === 'lord' ? .1 : .32));
    if (z.hp > 0) return 'hit';
    z.dead = this.t; this.kills++;
    if (this.hp < 85 && this.rnd() < .2) this.kits.push({ az: z.az, el: z.el * .4 - .08, d: Math.max(2.5, z.d), until: this.t + 9000 });
    return 'kill';
  }
  take(kit) { this.kits = this.kits.filter(k => k !== kit); this.hp = Math.min(MAXHP, this.hp + 25); }
  /** Угол, из которого появляется призрак. Сначала перед игроком, с четвёртой волны вокруг него. */
  #corner(z, view, alive) {
    const half = Math.min(Math.PI, [0, .6, 1.2, 2][this.wave] ?? Math.PI); let az = view;
    for (let i = 0; i < 12; i++) { az = wrap(view + (this.rnd() * 2 - 1) * half); if (alive.every(o => o === z || Math.abs(wrap(o.az - az)) > .3)) break; }
    z.az = z.az0 = az; z.el = z.el0 = CORNERS[Math.floor(this.rnd() * CORNERS.length)] * (this.wave === 1 ? .6 : 1) + (this.rnd() - .5) * .08; z.born = this.t; z.dash = this.t + 1500;
  }
}

/** Попадание: точка относительно центра призрака в долях его роста, y вверх. 'head', 'body' или ''. */
export function touches(x, y) {
  if (Math.hypot(x, (y - .33) * .9) < .17) return 'head';
  const a = Math.abs(x); return (y > -.4 && y <= .26 && a < (y > .12 ? .2 : .25)) || (y > 0 && y < .2 && a < .3) ? 'body' : '';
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
/** Точка мира (направление, подъём, дистанция) в осях экрана. */
export function local(a, az, el, d) {
  const c = Math.cos(el) * d, p = [Math.sin(az) * c, Math.cos(az) * c, Math.sin(el) * d];
  return { x: dot(p, a.right), y: -dot(p, a.up), z: dot(p, a.fwd) };
}
/** Она же на экране в долях фокуса; null, если за спиной. */
export function project(a, az, el, d) {
  const p = local(a, az, el, d); if (p.z < .2) return null;
  return { x: p.x / p.z, y: p.y / p.z, z: p.z, roll: Math.atan2(a.right[2], a.up[2]) };
}
export { wrap };
