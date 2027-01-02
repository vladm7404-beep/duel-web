// Вещи из галереи по этажам: какие наборы грузить и что ставить на место простых украшений. Чего нет, то рисуется по-старому.
import { loadKit } from './kit.js?7cc6ffff';
const PI = Math.PI, D2 = { side: 2 };
// набор: [яркость, оттенок, свечение, прочее]
const ST = { isle: [2.2, '#a8b8dc'], wals: [1.7, '#b4c4e4'], crag: [1.5, '#a4b4d8'] }, NT = { grav: [1.6, '#bcb0e0', 1.2], cryp: [1.9, '#c4b8e8'], shak: [2, '#c4b8e8', 0, D2], irgt: [1.9, '#ccc0ec', 0, D2], skst: [1.6, '#c0b4e4'] }, RF = { isle: [2.2, '#b0a4e4'], neon: [1.1, '#c0b8f4', .8, D2], alie: [1.1, '#b8b0f0', .6, D2] }, BD = { grav: [1.6, '#e8c0b8', 0], shak: [2, '#ecc4b8', 0, D2], skst: [1.6, '#e4bcb4'] };
const DK = { deco: [1.7, '#f0e4d4'] };
const KITS = {
  1: DK, 4: DK, 5: DK,
  26: ST, 27: ST, 28: ST, 29: { ...ST, fort: [1.7, '#a8bcf0', .8] }, 30: ST, 31: { ...NT, afen: [1.8, '#c4b8e8', 0, D2], garg: [1.45, '#c8bcec', 0, D2] }, 32: { ...NT, ggat: [2, '#c4b8e8', 0, D2] }, 33: { ...NT, afen: [1.8, '#c4b8e8', 0, D2], agrv: [1.8, '#c4b8e8', 0, D2] }, 34: { ...NT, ...DK, fort: [1.7, '#b4a4e8', 1] }, 35: { ...NT, garg: [1.45, '#c8bcec', 0, D2] }, 36: RF, 37: RF, 38: { ...RF, cita: [2, '#c8b8ff', 1] }, 39: { ...RF, cita: [2, '#d0b0ff', 1.1] }, 40: { ...RF, cita: [1.9, '#b8b8ff', 1] },
  41: { ...BD, irgt: [1.9, '#f0c8bc', 0, D2], esha: [1.9, '#f0c8bc', 0, D2] }, 42: { ...BD, ggat: [2, '#f0c8bc', 0, D2], esha: [1.9, '#f0c8bc', 0, D2] }, 43: { ...BD, garg: [1.45, '#f4d0c8', 0, D2], afen: [1.8, '#f0c8bc', 0, D2], cryp: [1.9, '#ecb8b4'], irgt: [1.9, '#f0c0b8', 0, D2] }, 44: { ...BD, ggat: [2, '#f0c8bc', 0, D2], esha: [1.9, '#f0c8bc', 0, D2], cryp: [1.9, '#ecb8b4'] }, 45: { ...BD, garg: [1.45, '#f4d0c8', 0, D2], esha: [1.9, '#f0c8bc', 0, D2] }, 46: { ...BD, embt: [1.9, '#ffffff', 1.2, D2], hole: [2.4, '#e0a8a0'] }, 47: { ...BD, ...DK, crag: [1.5, '#dca8a4'] }, 48: { ...BD, fort: [1.7, '#f4b8ac', 1], isle: [2, '#d8a49c'] }, 49: { ...BD, cita: [1.9, '#ffb0b0', 1], embt: [1.9, '#ffffff', 1.2, D2] }, 50: { ...BD, garg: [1.45, '#f4d0c8', 0, D2], cryp: [1.9, '#ecb0ac'], embt: [1.9, '#ffffff', 1.2, D2], isle: [2, '#d8a49c'] },
  3: { ...DK, shak: [2.1, '#c8d4f0', 0, D2] },
  6: { lava: [1.9, '#ffffff', 1.5], pool: [1.5, '#ffffff', 1.6] },
  7: { icew: [1.15, '#d8ecff'], icla: [1.35, '#e4f0ff'], iclb: [1.25, '#e0f2ff'] },
  11: { ggat: [2, '#c8e0cc', 0, D2], afen: [1.9, '#c8e0cc', 0, D2], agrv: [1.9, '#c8e0cc', 0, D2], grav: [1.75, '#c2dccb', 1.1], shak: [2, '#cfe6d4', 0, D2] },
  12: { garg: [1.45, '#d0dcf0', 0, D2], afen: [1.9, '#ccd6ec', 0, D2], agrv: [1.9, '#ccd6ec', 0, D2], grav: [1.75, '#c2cee6', 1.3], irgt: [1.9, '#e4e4f0', 0, D2], skst: [1.7, '#ccd8ee'], cryp: [2, '#ccd8ee'] },
  13: { ...DK, ggat: [2, '#e8d0c0', 0, D2], shak: [2, '#f0d8c4', 0, D2], grav: [1.6, '#e0c8b8', 1] },
  14: { shak: [2, '#f0ccc4', 0, D2], grav: [1.6, '#dcc0b8', 1] },
  15: { ...DK, cryp: [1.9, '#ecc8c4'], shak: [2, '#f0ccc4', 0, D2] },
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
const PINES = ['p1', 'p3', 'p4', 'p1', 'p3'], SEA = ['weed', 'tube', 'anem', 'kelp', 'moss', 'fan', 'anem2', 'kelp'], NEO = ['n1', 'n2', 'n5'], NEON0 = ['n1', 'n2', 'n4', 'n5'], ALIEN = ['spik', 'trum', 'lotu', 'slim', 'spir'], GRAVES = ['g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7', 'g8'];
// высота вещи в метрах
const HT = { crag: 1.2, weed: 1.1, tube: .95, anem: .75, kelp: 3, moss: 1.1, fan: 1.5, anem2: 1.1, n1: 1, n2: .85, n4: 1.1, n5: .8, spik: 1.5, trum: 1.6, lotu: 1.9, slim: 2.6, spir: 2.5, g1: 1.25, g2: 1.2, g3: 1.3, g4: 1.3, g5: 1, g6: 1.8, g7: 1.3, g8: 1.3 };
export async function loadGal(M, FL) { const want = KITS[FL]; if (!want) return null; const K = await loadKit(M, want); if (K.isle) { const m = K.isle.m; m.emissiveMap = m.map; m.emissive.copy(m.color); m.emissiveIntensity = .45; } return Object.keys(K).length ? { K, mats: Object.keys(want).map(k => 'k_' + k) } : null; }
export function makeGal({ K }, FL, { mesh, T, M, R, solids, LV, puff }) {
  const pick = l => l[R(l.length) | 0], has = l => l.every(k => K[k]);
  const put = (q, k, x = 0, z = 0, h = HT[k] || 1, ry = R(6.28), y = 0) => K[k] && mesh(K[k].g, K[k].m, q, x, y, z, h, 0, ry, 0, !(h < 1.7 && HT[k] && k[0] !== 'g')); // мелочь без тени: дешевле, и не видно
  const halo = (q, x, y, z, s, c, o) => { const h = new T.Sprite(new T.SpriteMaterial({ map: puff, color: c, opacity: o, blending: T.AdditiveBlending, depthWrite: false })); h.position.set(x, y, z); h.scale.setScalar(s); q.add(h); };
  const spot = (x, z, r, y, h) => solids.push({ x, z, r, y, h }), doors = [];
  /** Кучка из набора: одна вещь покрупнее и мелочь вокруг. */
  const patch = (q, l, n = 3, s = 1, z = 0) => { for (let i = 0; i < n; i++) { const k = pick(l); put(q, k, i ? R(-.8, .8) * s : R(-.2, .2), z + (i ? R(-.3, .35) : 0), HT[k] * s * (i ? R(.45, .75) : R(.9, 1.15))); } };
  const grave = (q, x, z, s = 1, turn = R(-.1, .1)) => { const k = K.stone && R() < .22 ? 'stone' : pick(GRAVES), side = k === 'g7' || k === 'g8' ? -PI / 2 : 0; put(q, k, x, z, (HT[k] || 1.35) * s, turn + side, -.05); };
  const bone = FL > 10 && FL < 16 || FL > 30 && FL < 36 || FL > 40, wood = FL > 15 && FL < 21, sea = FL > 20 && FL < 26, storm = FL > 25 && FL < 31, rift = FL > 35 && FL < 41, night = FL > 30 && FL < 36, blood = FL > 40;
  const NEON = rift ? NEO : NEON0; const plants = FL === 23 || FL === 25 || rift ? NEON : SEA, green = FL === 18 ? ALIEN : null;
  /** Большая вещь в середине зала. Препятствия ставит сама, возвращает true, если поставила. */
  function monument(q, x, y, z, n) { const wide = (r, h, w) => { for (const a of [-w, 0, w]) spot(x + a, z, r, y, h); return true; };
    if ((FL === 38 || FL === 39 || FL === 49) && n % 2 === 0 && put(q, 'citadel', 0, 0, 5.2, 0, -.1)) { halo(q, 0, 2, 1, 5, LV.fx, .25); spot(x, z, 2.1, y, 4.5); return true; }
    if (blood && K.scaffold && n % 2 === 0) { put(q, 'scaffold', 0, 0, 5.8, .1, -1.35); halo(q, 0, 2.6, 0, 5, LV.fx, .18); spot(x, z, 1.9, y, 4); return true; }
    if ((FL === 46 || FL > 48) && put(q, 'ember', 0, 0, 6.6, .4, -.1)) { halo(q, 0, 3, 0, 6, LV.fx, .25); spot(x, z, 1.35, y, 5); return true; }
    if (night || blood) { if (K.yard && n % 2) { put(q, 'yard', 0, 0, 3.3, .15, -.08); spot(x, z, 2.05, y, 2.6); return true; } if (K.queen && n % 2) { put(q, 'queen', 0, 0, 5.4, .2); halo(q, 0, 2, 1, 5, LV.fx, .3); spot(x, z, 2.1, y, 4.5); return true; } if (put(q, n % 3 === 2 ? 'crypt' : 'angel', 0, 0, n % 3 === 2 ? 4.4 : 5.4, .12)) { spot(x, z, n % 3 === 2 ? 2.1 : 1.35, y, 4.5); return true; } }
    if (storm || rift) { const a = storm && K.crag ? 'crag' : null; if (rift && K.spir) { put(q, n % 2 ? 'spir' : 'eye', 0, 0, 4.4); for (let i = 0; i < 6; i++) { const b = i * 1.05; put(q, pick(NEON), Math.sin(b) * 1.7, Math.cos(b) * 1.7); } halo(q, 0, 2.4, 0, 6, LV.fx, .3); spot(x, z, 1.9, y, 4); return true; } if (a) { put(q, a, 0, 0, 3.6); halo(q, 0, 3, 0, 6, LV.fx, .32); spot(x, z, 2, y, 3.2); return true; } }
    if (FL === 6 && put(q, 'tree', 0, 0, 5.4, .5)) { halo(q, 0, 2.4, 0, 6, '#ff6a1c', .3); spot(x, z, 1.5, y, 5); return true; }
    if (FL === 7 && K.icla && n % 2 === 0) { put(q, 'icla', 0, 0, 5, .3, -.1); halo(q, 0, 2.4, 0, 6, '#8fd8ff', .28); spot(x, z, 1.75, y, 4.5); return true; }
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
  /** Хозяйство у стены: горшки, мешки, корыто с сеном, свечи, ниша с огарками. */
  const clutter = q => { const k = R(), s = R() < .5 ? -1 : 1, warm = (x, y, z, w) => halo(q, x, y, z, w, '#ffb45a', .5);
    if (k < .2) { put(q, 'nich', 0, .55, 2.1, R(-.05, .05), -.04); warm(0, .75, .95, 1.5); if (R() < .5) put(q, 'skub', s * 1.2, .8, .34); }
    else if (k < .42) { put(q, 'crat', -.55 * s, .6, .78, R(-.3, .3)); put(q, 'saka', .45 * s, .65, .74); put(q, 'sakb', .05 * s, 1.2, .66); if (R() < .5) { put(q, 'cant', -.55 * s, .6, .5, R(6), .76); warm(-.55 * s, 1.15, .6, .9); } }
    else if (k < .62) { put(q, 'poto', -.8 * s, .6, .6); put(q, 'vasa', -.1 * s, .5, .85); put(q, 'vasb', .55 * s, .65, .72); put(q, 'jugg', .2 * s, 1.15, .62); if (R() < .4) put(q, 'caul', 1.1 * s, .9, .55); }
    else if (k < .8) { put(q, 'trou', -.3 * s, .7, .5, R(-.15, .15)); put(q, 'hayy', .4 * s, 1.2, .16); put(q, 'bask', 1 * s, .6, .6); put(q, 'lock', -.1 * s, 1.4, .4); }
    else if (k < .92) { put(q, 'cand', 0, .7, 1.35, R(-.3, .3)); warm(0, 1.3, .75, 1.8); put(q, 'cans', .75 * s, .55, .8); warm(.75 * s, .7, .6, 1.1); put(q, 'plan', -.8 * s, .8, .1); }
    else { put(q, 'ston', 0, .7, .75, R(-.4, .4)); put(q, 'coal', s, .9, .32); put(q, 'skub', -s * .9, 1, .32); } };
  /** У стены; +z в зал. */
  function wall(q) { const r = R();
    if (K.chained && r < (FL === 3 ? .3 : .16)) { put(q, 'chained', 0, .32, 2.7, R(-.08, .08), .85); return true; }
    if (K.cand && R() < (FL < 6 ? .3 : .2)) { clutter(q); return true; }
    if (FL === 6 && r < .4 && K.pool) { r < .22 ? put(q, 'pool', 0, 1.05, .42) : put(q, 'tree', 0, .7, R(2.4, 3.6)); return true; }
    if (FL === 7 && r < .42 && K.wall) { put(q, 'wall', R(-.2, .2), .34, R(2.4, 3.3), R(-.12, .12), -.1); return true; }
    if (FL === 7 && K.icla) { r < .68 ? put(q, 'icla', R(-.15, .15), .55, R(1.5, 2.5), R(6.28), -.05) : put(q, 'iclb', R(-.2, .2), .5, R(1.1, 2.1), R(6.28), -.05); if (R() < .5) put(q, 'iclb', R(.55, .8) * (R() < .5 ? -1 : 1), .45, R(.5, .9), R(6.28), -.04); return true; }
    if ((storm || blood) && K.w1 && r < .3) { put(q, pick(['w1', 'w2', 'w4', 'w5', 'w7']), 0, .4, R(2.2, 3), R(-.06, .06), -.05); return true; }
    if (rift && r < .5) { patch(q, r < .3 || !K.slim ? NEON : ALIEN, 3, 1, .65); return true; }
    if (FL === 46 && r < .45 && put(q, 'ember', 0, .8, R(3, 4.4))) return true;
    if ((FL === 11 || FL === 12 || night || blood) && K.g1 && r < .75) { if (K.rail && r < .3) { put(q, 'rail', 0, .62, R(2, 2.2), R(-.03, .03), -.05); if (r < .12) grave(q, R(-.5, .5), .1, .8); } else if (r < .34) { K.longf ? put(q, 'longf', 0, .78, 1.72, R(-.03, .03), -.05) : put(q, 'fence', 0, .75, 1.35, R(-.05, .05)); grave(q, R(-.5, .5), .25, .8); } else if (r < .6) { grave(q, -.6, .6); grave(q, .55, .55); } else if (r < .68) put(q, 'dead', 0, .6, R(3.6, 4.6)); else put(q, 'tomb', 0, .85, 1.35, R(-.1, .1)); return true; }
    if (wood && K.p1 && r < .62) { if (r < .5) { put(q, pick(PINES), R(-.3, .3), .35, R(4.2, 6.4)); if (R() < .4) put(q, 'p3', R(-1, 1), .7, R(1.6, 2.6)); } else put(q, 'p5', 0, .6, R(3, 4.2)); return true; }
    if (wood && K.w1 && r < .85) { put(q, pick(['w1', 'w2', 'w4', 'w5', 'w7']), 0, .4, R(2.2, 3), R(-.06, .06), -.05); return true; }
    if (green && K.slim && r < .6) { patch(q, green, 3, 1, .7); return true; }
    if (sea && r < .68) { if (K.crag && r < .16) put(q, 'crag', 0, .5, R(1.8, 3)); else patch(q, plants, 4, 1.15, .65); return true; } return false; }
  /** Клетка карты с украшением: g могила, t дерево, S саркофаг, n груда, r кристалл, N великан. */
  function cell(ch, g, x, y, z, W) { const q = new T.Group(); q.position.set(x, y, z); const ok = (r, h) => { g.add(q); spot(x, z, r, y, h); return true; };
    if (bone && K.g1) { if (ch === 'g') { q.rotation.y = W ? PI / 2 : 0; grave(q, 0, -.2, 1.15); if (R() < .35) put(q, 'slabs', 0, .85, .17, R(6)); const e = R(); if (e < .4) grave(q, R() < .5 ? -1.05 : 1.05, R(-.3, .1), R(.7, .95)); else if (e < .55) put(q, 'fence', 0, -1, 1.3, R(-.04, .04)); return ok(.6, 1.3); } if (ch === 't' && put(q, 'dead', 0, 0, R(4.2, 5.2))) return ok(.6, 3); if (ch === 'S' && R() < .5) { q.rotation.y = W ? PI / 2 : 0; put(q, 'tomb', 0, 0, 1.55, 0); return ok(.95, 1.4); } if (ch === 'N' && put(q, 'angel', 0, 0, 5, W ? 0 : PI / 2)) return ok(1.15, 5); }
    if (rift || storm) { if (ch === 't' || ch === 'g') { rift ? patch(q, NEON, 4, 1.4) : put(q, 'crag', 0, 0, R(1.9, 2.8)); return ok(.8, 2); } if (ch === 'n') { patch(q, rift ? NEON : ['crag'], 3, 1); return ok(.6, .8); } }
    if (FL === 46 && ch === 't' && put(q, 'ember', 0, 0, R(4.6, 6))) return ok(.75, 4);
    if (wood && K.p1) { if (ch === 't') { put(q, pick(PINES), 0, 0, R(5.4, 7)); return ok(.75, 6); } if (ch === 'N' && K.altar) { put(q, 'altar', 0, 0, 3.2, 0); return ok(1.8, 3); } }
    if (green && K.slim) { if (ch === 't') { put(q, 'slim', 0, 0, R(3.4, 4.4)); return ok(.8, 3); } if (ch === 'n') { put(q, 'hole', 0, 0, .28); patch(q, green, 2, .8, .3); return ok(.7, 1); } if (ch === 'r') { put(q, 'spik', 0, 0, 1.9); return ok(.7, 1.4); } }
    if (sea) { if (ch === 't') { K.crag && R() < .5 ? put(q, 'crag', 0, 0, R(1.9, 2.6)) : patch(q, plants, 4, 1.35); return ok(.8, 2); } if (ch === 'n') { patch(q, plants, 5, 1.15); return ok(.6, .8); } } return false; }
  /** Арка поперёк прохода. На кладбище ворота, створки раскрываются, когда подходит герой. */
  let arcs = 0;
  function arch(g, x, y, z, side) { const q = new T.Group(); q.position.set(x, y, z); if (side) q.rotation.y = PI / 2; const lay = (a, r) => spot(x + (side ? 0 : a), z + (side ? -a : 0), r, y, 4);
    if (K.garg && arcs++ % 3 === 0) { const h = 7.8, w = 1.34; g.add(q); put(q, 'garg', 0, 0, h, 0, -.03).scale.x *= w; for (const s of [-1, 1]) { lay(s * 2.15, .74); lay(s * 3.5, .8); lay(s * 4.7, .6); halo(q, s * 2.1, 2.6, 1.2, 2.2, LV.fx, .3); } return true; }
    if (K.archy && !K.gate) { const h = 5.4; g.add(q); put(q, 'archy', 0, 0, h, 0, -.04); for (const s of [-1, 1]) { const p = new T.Group(); p.position.set(s * 1.66, .05, 0); p.rotation.y = s * (1.25 + R(.2)); q.add(p); put(p, 'leafy', -s * .76, 0, 3, 0); lay(s * 2.14, .6); } return true; }
    if (K.gate) { const h = 6.4; g.add(q); put(q, 'gate', 0, 0, h, 0, -.04); for (const s of [-1, 1]) { const m = K[s < 0 ? 'leafL' : 'leafR']; if (!m) continue; const p = new T.Group(); p.position.set(s * .197 * h, -.04, -.006 * h); p.userData.piv = 1; q.add(p); mesh(m.g, m.m, p, -s * .197 * h, 0, .006 * h, h); doors.push({ p, s, x, y, z, a: 0 }); p.rotation.y = -s * 1.0; } for (const s of [-1, 1]) lay(s * 2.02, .72); return true; }
    if ((wood || storm) && K.w3) { const h = 5; g.add(q); put(q, 'w3', -.015 * h, 0, h, 0, -.05); for (const s of [-1, 1]) lay(s * 1.75, .62); return true; } return false; }
  /** Мелочь на полу. */
  function litter(g, x, y, z) { if (storm) return true; if (K.cand && R() < .5) { const q = new T.Group(); q.position.set(x, y, z); g.add(q); const k = pick(['skub', 'coal', 'hayy', 'plan', 'vasb', 'bask', 'skub']); put(q, k, 0, 0, { skub: .32, coal: .3, hayy: .15, plan: .09, vasb: .6, bask: .5 }[k]); return true; } if (rift) { const q0 = new T.Group(); q0.position.set(x, y, z); g.add(q0); const k = pick(NEON); put(q0, k, 0, 0, HT[k] * .55); return true; } const q = new T.Group(); q.position.set(x, y, z); if (sea) { g.add(q); const k = pick(plants.filter(k => k !== 'kelp')); put(q, k, 0, 0, HT[k] * .55); return true; } if (green && K.spik) { g.add(q); const k = pick(['spik', 'trum']); put(q, k, 0, 0, .6); return true; } return false; }
  /** Ограда у края зала: смотрит вдоль него, за неё не пройти. */
  const railing = (g, x, y, z, a, b) => { const q = new T.Group(); q.position.set(x + a * .6, y, z + b * .6); q.rotation.y = Math.atan2(-a, -b); put(q, K.rail && (!K.longf || R() < .6) ? 'rail' : 'longf', 0, 0, K.rail ? 2 : 1.8, 0, -.04); g.add(q); for (const o of [-1.05, 0, 1.05]) spot(q.position.x + b * o, q.position.z - a * o, o ? .34 : .4, y, 1.9); return true; };
  /** Свободная клетка у края зала: деревья, скалы, могилы. a, b смотрит наружу. */
  function edge(g, x, y, z, a, b) { const r = R(), q = new T.Group(); q.position.set(x + a * .55, y, z + b * .55); const ok = (r, h) => { g.add(q); spot(q.position.x, q.position.z, r, y, h); return true; };
    if (wood && K.p1 && r < .3) { r < .22 ? put(q, pick(PINES), 0, 0, R(4.6, 7.2)) : put(q, 'p5', 0, 0, R(3.4, 4.6)); return ok(.55, 5); }
    if ((FL === 12 || night || blood) && r < (FL === 12 ? .16 : .09)) { q.rotation.y = Math.atan2(-a, -b); grave(q, 0, 0, 1.05); return ok(.5, 1.2); }
    if ((K.rail || K.longf) && r > .9) return railing(g, x, y, z, a, b);
    if (green && K.slim && r < .1) { put(q, pick(['slim', 'spir', 'lotu']), 0, 0, R(2, 3.6)); return ok(.55, 3); }
    if (rift && r < .08) { patch(q, NEON, 3, 1.1); return ok(.6, 1); }
    if (sea && r < .1) { K.crag && r < .035 ? put(q, 'crag', 0, 0, R(1.5, 2.3)) : patch(q, plants, 3, 1.1); return ok(.65, 1.5); } return false; }
  /** Летающие скалы вокруг дороги: только там, где под ними пустота. far: замок на горизонте за последним залом. */
  function sky(q, g, at, last) { const y0 = Math.min(...q.cells.filter(c => c.walk).map(c => c.y)); if (K.isle) for (let i = 0, n = 0; i < 90 && n < 8; i++) { const x = R(q.x0 - 9, q.x1 + 9), z = R(q.z0, q.z1); let free = true; for (const [a, b] of [[0, 0], [3.4, 0], [-3.4, 0], [0, 3.4], [0, -3.4], [2.6, 2.6], [-2.6, 2.6], [2.6, -2.6], [-2.6, -2.6]]) if (at(x + a, z + b)?.walk) { free = false; break; } if (!free) continue; n++; const m = put(g, 'isle', x, z, R(2.4, 5.5), R(6.28), y0 - R(2.5, 6.5)); if (m) m.userData.keep = 1; } if (last && K.fort) { const m = put(g, 'fort', (q.x0 + q.x1) / 2, q.z0 - 24, 17, 0, y0 - 9); if (m) { m.userData.keep = 1; m.castShadow = false; } } }
  /** Каждый кадр: створки ворот. Возвращает ворота, которые только что тронулись, чтобы скрипнуть. */
  function step(p, dt) { let moved = null; for (const d of doors) { const near = Math.hypot(p.x - d.x, p.z - d.z) < 7 && Math.abs(p.y - d.y) < 3; if (near && !d.on) { d.on = 1; moved = d; } if (d.on && d.a < 1) { d.a = Math.min(1, d.a + dt * .7); const e = d.a * d.a * (3 - 2 * d.a); d.p.rotation.y = d.s * (-1.0 + 1.42 * e); } } return moved; }
  return { monument, wall, cell, arch, litter, edge, sky, step, doors }; }
