// Вещи из галереи по этажам: какие наборы грузить и что ставить на место простых украшений. Чего нет, то рисуется по-старому.
import { loadKit } from './kit.js';
const PI = Math.PI, D2 = { side: 2 };
// набор: [яркость, оттенок, свечение, прочее]
const KITS = {
  3: { shak: [2.1, '#c8d4f0', 0, D2] },
  6: { lava: [1.9, '#ffffff', 1.5], pool: [1.5, '#ffffff', 1.6] },
  7: { icew: [1.15, '#d8ecff'] },
  11: { agrv: [1.9, '#c8e0cc', 0, D2], grav: [1.75, '#c2dccb', 1.1], shak: [2, '#cfe6d4', 0, D2] },
  12: { agrv: [1.9, '#ccd6ec', 0, D2], grav: [1.75, '#c2cee6', 1.3], irgt: [1.9, '#e4e4f0', 0, D2], skst: [1.7, '#ccd8ee'], cryp: [2, '#ccd8ee'] },
  13: { shak: [2, '#f0d8c4', 0, D2], grav: [1.6, '#e0c8b8', 1] },
  14: { shak: [2, '#f0ccc4', 0, D2], grav: [1.6, '#dcc0b8', 1] },
  15: { cryp: [1.9, '#ecc8c4'], shak: [2, '#f0ccc4', 0, D2] },
  16: { coni: [1.9, '#c8e0c4', 0, D2], crui: [1.7, '#d4ecd4', 1.5], wals: [1.7, '#ccdcc4'] },
  17: { coni: [1.9, '#dce4b8', 0, D2], skul: [1.9, '#dce8c4'], wals: [1.7, '#dce0c0'] },
  18: { alie: [1.25, '#c0b4d8', .55, D2], hole: [2.6, '#c4b8d4'] },
  19: { coni: [2, '#dce8b8', 0, D2], mrsh: [1.9, '#ffffff', 0, D2], falt: [1.7, '#f0f0d4', 0, D2] },
  20: { coni: [2, '#e4e4b4', 0, D2], vrui: [1.8, '#f4f0d4', 0, D2], wals: [1.8, '#e4e0c0'] },
  21: { cora: [1.6, '#b4dcec', 0, D2], crag: [1.7, '#b8d8e8'], ster: [1.7, '#a8d0dc', 0, D2] },
  22: { cora: [1.6, '#b4e4e4', 0, D2], crag: [1.7, '#b8dce0'], ster: [1.7, '#a8d4d8', 0, D2] },
  23: { neon: [1.1, '#b4c8f0', .75, D2], crag: [1.5, '#a4b8dc'], wrek: [3, '#a4c0e4', 0, D2] },
  24: { cora: [1.7, '#c4e4f0', 0, D2], alie: [1.15, '#a8c8e4', .6, D2] },
  25: { neon: [1.1, '#b4d8f0', .7, D2], cora: [1.6, '#b0d8ec', 0, D2], crag: [1.6, '#accce0'], wrek: [2.8, '#a4c8dc', 0, D2] } };
const PINES = ['p1', 'p3', 'p4', 'p1', 'p3'], SEA = ['weed', 'tube', 'anem', 'kelp', 'moss', 'fan', 'anem2', 'kelp'], NEON = ['n1', 'n2', 'n4', 'n5'], ALIEN = ['spik', 'trum', 'lotu', 'slim', 'spir'], GRAVES = ['g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7', 'g8'];
// высота вещи в метрах
const HT = { weed: 1.1, tube: .95, anem: .75, kelp: 3, moss: 1.1, fan: 1.5, anem2: 1.1, n1: 1, n2: .85, n4: 1.1, n5: .8, spik: 1.5, trum: 1.6, lotu: 1.9, slim: 2.6, spir: 2.5, g1: 1.25, g2: 1.2, g3: 1.3, g4: 1.3, g5: 1, g6: 1.8, g7: 1.3, g8: 1.3 };
export async function loadGal(M, FL) { const want = KITS[FL]; if (!want) return null; const K = await loadKit(M, want); return Object.keys(K).length ? { K, mats: Object.keys(want).map(k => 'k_' + k) } : null; }
export function makeGal({ K }, FL, { mesh, T, M, R, solids, LV, puff }) {
  const pick = l => l[R(l.length) | 0], has = l => l.every(k => K[k]);
  const put = (q, k, x = 0, z = 0, h = HT[k] || 1, ry = R(6.28), y = 0) => K[k] && mesh(K[k].g, K[k].m, q, x, y, z, h, 0, ry, 0, !(h < 1.7 && HT[k] && k[0] !== 'g')); // мелочь без тени: дешевле, и не видно
  const halo = (q, x, y, z, s, c, o) => { const h = new T.Sprite(new T.SpriteMaterial({ map: puff, color: c, opacity: o, blending: T.AdditiveBlending, depthWrite: false })); h.position.set(x, y, z); h.scale.setScalar(s); q.add(h); };
  const spot = (x, z, r, y, h) => solids.push({ x, z, r, y, h }), doors = [];
  /** Кучка из набора: одна вещь покрупнее и мелочь вокруг. */
  const patch = (q, l, n = 3, s = 1, z = 0) => { for (let i = 0; i < n; i++) { const k = pick(l); put(q, k, i ? R(-.8, .8) * s : R(-.2, .2), z + (i ? R(-.3, .35) : 0), HT[k] * s * (i ? R(.45, .75) : R(.9, 1.15))); } };
  const grave = (q, x, z, s = 1, turn = R(-.1, .1)) => { const k = K.stone && R() < .22 ? 'stone' : pick(GRAVES), side = k === 'g7' || k === 'g8' ? -PI / 2 : 0; put(q, k, x, z, (HT[k] || 1.35) * s, turn + side, -.05); };
  const bone = FL > 10 && FL < 16, wood = FL > 15 && FL < 21, sea = FL > 20;
  const plants = FL === 23 || FL === 25 ? NEON : SEA, green = FL === 18 ? ALIEN : null;
  /** Большая вещь в середине зала. Препятствия ставит сама, возвращает true, если поставила. */
  function monument(q, x, y, z, n) { const wide = (r, h, w) => { for (const a of [-w, 0, w]) spot(x + a, z, r, y, h); return true; };
    if (FL === 6 && put(q, 'tree', 0, 0, 5.4, .5)) { halo(q, 0, 2.4, 0, 6, '#ff6a1c', .3); spot(x, z, 1.5, y, 5); return true; }
    if (FL === 7 && K.wall) { for (let i = 0; i < 4; i++) { const a = i * PI / 2 + .5; put(q, 'wall', Math.sin(a) * 1.05, Math.cos(a) * 1.05, i % 2 ? 2.6 : 3.4, a); } halo(q, 0, 1.6, 0, 5, '#8fd8ff', .3); spot(x, z, 1.8, y, 4); return true; }
    if (K.yard && (FL === 11 ? n % 2 : n % 3 === 1)) { put(q, 'yard', 0, 0, 3.3, .15, -.08); spot(x, z, 2.05, y, 2.6); return true; }
    if (FL === 11 && put(q, 'angel', 0, 0, 5.4, PI * .1)) { spot(x, z, 1.35, y, 5); return true; }
    if (FL === 12) { const k = n % 3 && K.queen ? 'queen' : 'crypt'; if (put(q, k, 0, 0, k === 'queen' ? 5.4 : 4.6, .12)) { halo(q, 0, 1.3, k === 'queen' ? 1 : 2.2, 3.4, LV.fx, .38); spot(x, z, 2.1, y, 4.5); return true; } }
    if ((FL === 13 || FL === 14) && K.crypt && n % 2) { put(q, 'crypt', 0, 0, 4.4, .12); halo(q, 0, 1.2, 2.1, 3, LV.fx, .35); spot(x, z, 2.1, y, 4); return true; }
    if (FL === 15 && put(q, 'queen', 0, 0, 5.4, .2)) { halo(q, 0, 2, 1, 5, LV.fx, .3); spot(x, z, 2.1, y, 4.5); return true; }
    if (FL === 16 && K.arch) { const h = 5.6; put(q, 'arch', -.21 * h, 0, h, 0); for (const s of [-1, 1]) halo(q, s * 1.9, 1.7, .5, 2.6, '#8fe8ff', .4); spot(x - 1.9, z, .85, y, 4); spot(x + 1.95, z, .85, y, 4); spot(x - 3.6, z, .8, y, 2); return true; }
    if (FL === 17 && put(q, 'skull', 0, 0, 7, .3)) { halo(q, 0, 5, .9, 1.6, LV.fx, .6); spot(x, z, 1.25, y, 6); return true; }
    if (FL === 18 && K.eye) { put(q, 'eye', 0, 0, 4.4, .4); halo(q, 0, 2.3, .8, 5, '#4fe8ff', .3); for (let i = 0; i < 6; i++) { const a = i * 1.05; put(q, pick(ALIEN), Math.sin(a) * 1.7, Math.cos(a) * 1.7, R(.9, 1.5)); } spot(x, z, 1.9, y, 4); return true; }
    if (FL === 19 && (n % 2 && K.altar ? put(q, 'altar', 0, 0, 3.8, 0) : put(q, 'marsh', 0, 0, 6.6, .4))) { halo(q, 0, 2.4, 0, 6, LV.fx, .25); return wide(1.5, 4, n % 2 ? 1.6 : 1); }
    if (FL === 20 && put(q, 'temple', 0, 0, 4.6, 0)) { halo(q, 0, 1.6, 1.4, 4, LV.lamp, .35); return wide(1.9, 4, 2.4); }
    if ((FL === 21 || FL === 22) && K.stern && n % 2 === 0) { const m = put(q, 'stern', 0, 0, 5.4, -.12, -.35); m.rotation.z = .07; patch(q, plants, 4, 1, 1.9); halo(q, -2, 2, 1, 4, '#5fffd0', .3); return wide(1.7, 3.5, 2.2); }
    if ((FL === 23 || FL === 25) && K.wreck && n % 2 === 0) { put(q, 'wreck', 0, 0, 7.4, -.15, -.1); halo(q, 1, 2, 1, 6, LV.fx, .28); return wide(1.8, 4, 2.6); }
    if (sea && K.crag) { put(q, 'crag', 0, 0, 3.4); patch(q, plants, 5, 1.5, 1.4); spot(x, z, 2, y, 3.2); return true; }
    if (FL === 24 && K.spir) { put(q, 'spir', 0, 0, 4.6); for (let i = 0; i < 7; i++) { const a = i * .9; patch2(q, Math.sin(a) * 1.7, Math.cos(a) * 1.7); } halo(q, 0, 2.6, 0, 6, LV.fx, .28); spot(x, z, 2, y, 4); return true; } return false; }
  const patch2 = (q, x, z) => { const k = pick(sea ? plants : ALIEN); put(q, k, x, z, HT[k] * R(.6, 1)); };
  /** У стены; +z в зал. */
  function wall(q) { const r = R();
    if (K.chained && r < (FL === 3 ? .3 : .16)) { put(q, 'chained', 0, .32, 2.7, R(-.08, .08), .85); return true; }
    if (FL === 6 && r < .4 && K.pool) { r < .22 ? put(q, 'pool', 0, 1.05, .42) : put(q, 'tree', 0, .7, R(2.4, 3.6)); return true; }
    if (FL === 7 && r < .42 && K.wall) { put(q, 'wall', R(-.2, .2), .34, R(2.4, 3.3), R(-.12, .12), -.1); return true; }
    if ((FL === 11 || FL === 12) && K.fence && r < .75) { if (r < .34) { put(q, 'fence', 0, .75, 1.35, R(-.05, .05)); grave(q, R(-.5, .5), .25, .8); } else if (r < .6) { grave(q, -.6, .6); grave(q, .55, .55); } else if (r < .68) put(q, 'dead', 0, .6, R(3.6, 4.6)); else put(q, 'tomb', 0, .85, 1.35, R(-.1, .1)); return true; }
    if (wood && K.p1 && r < .62) { if (r < .5) { put(q, pick(PINES), R(-.3, .3), .35, R(4.2, 6.4)); if (R() < .4) put(q, 'p3', R(-1, 1), .7, R(1.6, 2.6)); } else put(q, 'p5', 0, .6, R(3, 4.2)); return true; }
    if (wood && K.w1 && r < .85) { put(q, pick(['w1', 'w2', 'w4', 'w5', 'w7']), 0, .4, R(2.2, 3), R(-.06, .06), -.05); return true; }
    if (green && K.slim && r < .6) { patch(q, green, 3, 1, .7); return true; }
    if (sea && r < .68) { if (K.crag && r < .16) put(q, 'crag', 0, .5, R(1.8, 3)); else patch(q, plants, 4, 1.15, .65); return true; } return false; }
  /** Клетка карты с украшением: g могила, t дерево, S саркофаг, n груда, r кристалл, N великан. */
  function cell(ch, g, x, y, z, W) { const q = new T.Group(); q.position.set(x, y, z); const ok = (r, h) => { g.add(q); spot(x, z, r, y, h); return true; };
    if (bone && K.g1) { if (ch === 'g') { q.rotation.y = W ? PI / 2 : 0; grave(q, 0, -.2, 1.15); if (R() < .35) put(q, 'slabs', 0, .85, .17, R(6)); const e = R(); if (e < .4) grave(q, R() < .5 ? -1.05 : 1.05, R(-.3, .1), R(.7, .95)); else if (e < .55) put(q, 'fence', 0, -1, 1.3, R(-.04, .04)); return ok(.6, 1.3); } if (ch === 't' && put(q, 'dead', 0, 0, R(4.2, 5.2))) return ok(.6, 3); if (ch === 'S' && R() < .5) { q.rotation.y = W ? PI / 2 : 0; put(q, 'tomb', 0, 0, 1.55, 0); return ok(.95, 1.4); } if (ch === 'N' && put(q, 'angel', 0, 0, 5, W ? 0 : PI / 2)) return ok(1.15, 5); }
    if (wood && K.p1) { if (ch === 't') { put(q, pick(PINES), 0, 0, R(5.4, 7)); return ok(.75, 6); } if (ch === 'N' && K.altar) { put(q, 'altar', 0, 0, 3.2, 0); return ok(1.8, 3); } }
    if (green && K.slim) { if (ch === 't') { put(q, 'slim', 0, 0, R(3.4, 4.4)); return ok(.8, 3); } if (ch === 'n') { put(q, 'hole', 0, 0, .28); patch(q, green, 2, .8, .3); return ok(.7, 1); } if (ch === 'r') { put(q, 'spik', 0, 0, 1.9); return ok(.7, 1.4); } }
    if (sea) { if (ch === 't') { K.crag && R() < .5 ? put(q, 'crag', 0, 0, R(1.9, 2.6)) : patch(q, plants, 4, 1.35); return ok(.8, 2); } if (ch === 'n') { patch(q, plants, 5, 1.15); return ok(.6, .8); } } return false; }
  /** Арка поперёк прохода. На кладбище ворота, створки раскрываются, когда подходит герой. */
  function arch(g, x, y, z, side) { const q = new T.Group(); q.position.set(x, y, z); if (side) q.rotation.y = PI / 2; const lay = (a, r) => spot(x + (side ? 0 : a), z + (side ? -a : 0), r, y, 4);
    if (K.gate) { const h = 6.4; g.add(q); put(q, 'gate', 0, 0, h, 0, -.04); for (const s of [-1, 1]) { const m = K[s < 0 ? 'leafL' : 'leafR']; if (!m) continue; const p = new T.Group(); p.position.set(s * .197 * h, -.04, -.006 * h); p.userData.piv = 1; q.add(p); mesh(m.g, m.m, p, -s * .197 * h, 0, .006 * h, h); doors.push({ p, s, x, y, z, a: 0 }); p.rotation.y = -s * 1.0; } for (const s of [-1, 1]) lay(s * 2.02, .72); return true; }
    if (wood && K.w3) { const h = 5; g.add(q); put(q, 'w3', -.015 * h, 0, h, 0, -.05); for (const s of [-1, 1]) lay(s * 1.75, .62); return true; } return false; }
  /** Мелочь на полу. */
  function litter(g, x, y, z) { const q = new T.Group(); q.position.set(x, y, z); if (sea) { g.add(q); const k = pick(plants.filter(k => k !== 'kelp')); put(q, k, 0, 0, HT[k] * .55); return true; } if (green && K.spik) { g.add(q); const k = pick(['spik', 'trum']); put(q, k, 0, 0, .6); return true; } return false; }
  /** Свободная клетка у края зала: деревья, скалы, могилы. a, b смотрит наружу. */
  function edge(g, x, y, z, a, b) { const r = R(), q = new T.Group(); q.position.set(x + a * .55, y, z + b * .55); const ok = (r, h) => { g.add(q); spot(q.position.x, q.position.z, r, y, h); return true; };
    if (wood && K.p1 && r < .3) { r < .22 ? put(q, pick(PINES), 0, 0, R(4.6, 7.2)) : put(q, 'p5', 0, 0, R(3.4, 4.6)); return ok(.55, 5); }
    if (FL === 12 && r < .16) { q.rotation.y = Math.atan2(-a, -b); grave(q, 0, 0, 1.05); return ok(.5, 1.2); }
    if (green && K.slim && r < .1) { put(q, pick(['slim', 'spir', 'lotu']), 0, 0, R(2, 3.6)); return ok(.55, 3); }
    if (sea && r < .1) { K.crag && r < .035 ? put(q, 'crag', 0, 0, R(1.5, 2.3)) : patch(q, plants, 3, 1.1); return ok(.65, 1.5); } return false; }
  /** Каждый кадр: створки ворот. Возвращает ворота, которые только что тронулись, чтобы скрипнуть. */
  function step(p, dt) { let moved = null; for (const d of doors) { const near = Math.hypot(p.x - d.x, p.z - d.z) < 7 && Math.abs(p.y - d.y) < 3; if (near && !d.on) { d.on = 1; moved = d; } if (d.on && d.a < 1) { d.a = Math.min(1, d.a + dt * .7); const e = d.a * d.a * (3 - 2 * d.a); d.p.rotation.y = d.s * (-1.0 + 1.42 * e); } } return moved; }
  return { monument, wall, cell, arch, litter, edge, step, doors }; }
