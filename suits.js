// Костюмы: детали брони, отрендеренные в 3D, надеваются на соперника по точкам тела.
// P(i) даёт точку в пикселях {x, y, c}, s = размер корпуса. Размеры деталей в сантиметрах.
const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const sheets = {}, waiting = [];
export function loadSuit(kind, then) {
  if (!kind) return; let s = sheets[kind];
  if (!s) { s = sheets[kind] = new Image(); s.src = `art/s_${kind}.webp`; }
  if (then) { if (s.complete && s.naturalWidth) then(); else s.addEventListener('load', then, { once: true }); }
}
// Лист: голова и корпус по 6 поворотов (0, 30, 60, 120, 150, 180), конечности спереди и сзади.
const HEAD = { x: 0, y: 0, w: 260, h: 260, half: 28, cy: 5 }, BODY = { x: 0, y: 260, w: 320, h: 320, half: 42, cy: -24 };
const LIMB = [{ half: 24, cy: -11, len: 28 }, { half: 25, cy: -20, len: 25 }, { half: 31, cy: -22, len: 42 }, { half: 34, cy: -25, len: 41 }];
/** Кадр по углу: 0 лицом к нам, 180 спиной. */
const frame = a => a < 15 ? 0 : a < 45 ? 1 : a < 90 ? 2 : a < 135 ? 3 : a < 165 ? 4 : 5;

function part(g, im, c, i, k) { const h = 2 * c.half * k, w = h * c.w / c.h; g.drawImage(im, c.x + i * c.w, c.y, c.w, c.h, -w / 2, -(c.cy + c.half) * k, w, h); }
/** Конечность от сустава a к суставу b. */
function limb(g, im, n, back, a, b, k, flip) {
  const c = LIMB[n], d = Math.max(dist(a, b), c.len * k * .5), sy = d / c.len, h = 2 * c.half * sy, w = 2 * c.half * 200 / 300 * k;
  g.save(); g.translate(a.x, a.y); g.rotate(Math.atan2(b.y - a.y, b.x - a.x) - Math.PI / 2); if (flip) g.scale(-1, 1);
  g.drawImage(im, (n * 2 + back) * 200, 580, 200, 300, -w / 2, -(c.cy + c.half) * sy, w, h); g.restore();
}

const mem = { turn: 0, head: 0, at: -1e9 };
export function drawSuit(g, kind, P, s, now, still = false) {
  loadSuit(kind); const im = sheets[kind]; if (!im?.complete || !im.naturalWidth) return;
  const ok = (...i) => i.every(k => P(k).c > .5); if (!ok(11, 12)) return;
  const ls = P(11), rs = P(12), hips = ok(23, 24), sm = mid(ls, rs), hm = hips ? mid(P(23), P(24)) : { x: sm.x, y: sm.y + s / .7 };
  const wide = dist(ls, rs), k = Math.max(dist(sm, hm) / 47, wide / 35), up = Math.atan2(sm.x - hm.x, hm.y - sm.y), ears = mid(P(7), P(8)), nose = P(0);
  // Поворот корпуса по видимой ширине плеч, сторона по носу; сглажен, чтобы детали не мигали.
  const away = ls.x < rs.x, side = nose.x >= ears.x ? 1 : -1, open = Math.acos(clamp(wide / (33 * k), .15, 1)) * 57.3;
  let turn = side * (away ? 180 - open : open), look = Math.asin(clamp((nose.x - ears.x) / (9.5 * k), -.95, .95)) * 57.3; if (P(7).x < P(8).x) look = side * (180 - Math.abs(look));
  if (!still) { const f = now - mem.at > 500 || Math.abs(turn - mem.turn) > 100 ? 1 : 1 - Math.exp(-(now - mem.at) / 110), h = now - mem.at > 500 || Math.abs(look - mem.head) > 100 ? 1 : f; turn = mem.turn += (turn - mem.turn) * f; look = mem.head += (look - mem.head) * h; mem.at = now; }
  const back = Math.abs(turn) > 90 ? 1 : 0;

  const legs = () => { for (const [a, b, c, f] of [[23, 25, 27, 1], [24, 26, 28, 0]]) { if (ok(b, c)) limb(g, im, 3, back, P(b), P(c), k, f); if (ok(a, b)) limb(g, im, 2, back, P(a), P(b), k, f); } };
  const arms = () => { for (const [a, b, c, f] of [[11, 13, 15, 1], [12, 14, 16, 0]]) { if (back && ok(b, c)) limb(g, im, 1, back, P(b), P(c), k, f); if (ok(a, b)) limb(g, im, 0, back, P(a), P(b), k, f); if (!back && ok(b, c)) limb(g, im, 1, back, P(b), P(c), k, f); } };
  const body = () => { g.save(); g.translate(sm.x, sm.y); g.rotate(up); g.translate(0, -3.5 * k); if (turn < 0) g.scale(-1, 1); part(g, im, BODY, frame(Math.abs(turn)), k * 1.04); g.restore(); };
  const head = () => {
    const c = mid(nose, ears), e = dist(P(7), P(8)), tilt = e > 8 * k ? clamp(Math.atan2((P(7).y - P(8).y) * (P(7).x > P(8).x ? 1 : -1), Math.abs(P(7).x - P(8).x)), -.6, .6) : up;
    g.save(); g.translate(c.x, c.y - 1.5 * k); g.rotate(tilt); if (look < 0) g.scale(-1, 1); part(g, im, HEAD, frame(Math.abs(look)), k * 1.04); g.restore();
  };
  // Шея: тёмная ткань под шлемом, чтобы между головой и бронёй не было просвета.
  const neck = () => { const c = mid(nose, ears), dx = sm.x - c.x, dy = sm.y - c.y; g.save(); g.lineCap = 'butt'; g.lineWidth = 11.5 * k; const q = g.createLinearGradient(sm.x - 6 * k, 0, sm.x + 6 * k, 0); q.addColorStop(0, '#0d0d0e'); q.addColorStop(.45, '#2b2a29'); q.addColorStop(1, '#0d0d0e'); g.strokeStyle = q; g.beginPath(); g.moveTo(c.x + dx * .4, c.y + dy * .4); g.lineTo(sm.x, sm.y + 2 * k); g.stroke(); g.restore(); };
  legs(); neck(); if (back) { arms(); body(); head(); } else { body(); head(); arms(); }
}

/** Манекен для предпросмотра костюма в меню. */
export function mannequin(w, h) {
  const k = h * .84, o = h * .10, X = { 11: .10, 12: -.10, 13: .165, 14: -.165, 15: .185, 16: -.185, 7: .035, 8: -.035, 23: .062, 24: -.062, 25: .085, 26: -.085, 27: .10, 28: -.10 };
  const Y = { 0: .085, 7: .08, 8: .08, 11: .20, 12: .20, 13: .345, 14: .345, 15: .475, 16: .475, 23: .485, 24: .485, 25: .72, 26: .72, 27: .945, 28: .945 };
  return { P: i => ({ x: w / 2 + (X[i] || 0) * k, y: o + (Y[i] || 0) * k, c: 1 }), s: k * .2 };
}
