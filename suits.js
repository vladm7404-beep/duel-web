// Костюмы: детали брони, отрендеренные в 3D, надеваются на соперника по точкам тела.
// P(i) даёт точку в пикселях {x, y, c}, s = размер корпуса. Размеры деталей в сантиметрах.
const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const sheets = {};
// Персонажи: своя шея и своя ширина плеч. sit: на сколько сантиметров голова ниже, чем в шлеме.
const HEROES = { kon: { wide: 1, sit: 2.5 }, lulu: { wide: .86, sit: 5 }, vik: { wide: 1, sit: 2.5 }, zuza: { wide: .86, sit: 5 }, vados: { wide: 1, sit: 2.5 }, sancho: { wide: .86, sit: 5 } };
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
export function limb(g, im, n, back, a, b, k, flip) {
  const c = LIMB[n], d = Math.max(dist(a, b), c.len * k * .5), sy = d / c.len, h = 2 * c.half * sy, w = 2 * c.half * 200 / 300 * k;
  g.save(); g.translate(a.x, a.y); g.rotate(Math.atan2(b.y - a.y, b.x - a.x) - Math.PI / 2); if (flip) g.scale(-1, 1);
  g.drawImage(im, (n * 2 + back) * 200, 580, 200, 300, -w / 2, -(c.cy + c.half) * sy, w, h); g.restore();
}

const mem = { turn: 0, head: 0, at: -1e9 };
export function drawSuit(g, kind, P, s, now, still = false, hold = null) {
  loadSuit(kind); const im = sheets[kind]; if (!im?.complete || !im.naturalWidth) return;
  const ok = (...i) => i.every(k => P(k).c > .5); if (!ok(11, 12)) return;
  const ls = P(11), rs = P(12), hips = ok(23, 24), sm = mid(ls, rs), hm = hips ? mid(P(23), P(24)) : { x: sm.x, y: sm.y + s / .7 };
  const wide = dist(ls, rs), k = Math.max(dist(sm, hm) / 47, wide / 35), up = Math.atan2(sm.x - hm.x, hm.y - sm.y), ears = mid(P(7), P(8)), nose = P(0);
  // Поворот корпуса по видимой ширине плеч, сторона по носу; сглажен, чтобы детали не мигали.
  const away = ls.x < rs.x, side = nose.x >= ears.x ? 1 : -1, open = Math.acos(clamp(wide / (33 * k * (HEROES[kind]?.wide || 1)), .15, 1)) * 57.3;
  let turn = side * (away ? 180 - open : open), look = Math.asin(clamp((nose.x - ears.x) / (9.5 * k), -.95, .95)) * 57.3; if (P(7).x < P(8).x) look = side * (180 - Math.abs(look));
  if (!still) { const f = now - mem.at > 500 || Math.abs(turn - mem.turn) > 100 ? 1 : 1 - Math.exp(-(now - mem.at) / 110), h = now - mem.at > 500 || Math.abs(look - mem.head) > 100 ? 1 : f; turn = mem.turn += (turn - mem.turn) * f; look = mem.head += (look - mem.head) * h; mem.at = now; }
  const back = Math.abs(turn) > 90 ? 1 : 0;

  const legs = () => { for (const [a, b, c, f] of [[23, 25, 27, 1], [24, 26, 28, 0]]) { if (ok(b, c)) limb(g, im, 3, back, P(b), P(c), k, f); if (ok(a, b)) limb(g, im, 2, back, P(a), P(b), k, f); } };
  const arms = () => { for (const [a, b, c, f] of [[11, 13, 15, 1], [12, 14, 16, 0]]) { if (back && ok(b, c)) limb(g, im, 1, back, P(b), P(c), k, f); if (ok(a, b)) limb(g, im, 0, back, P(a), P(b), k, f); if (!back && ok(b, c)) limb(g, im, 1, back, P(b), P(c), k, f); } };
  // В руках оружие: оно ложится между плечами и кистями.
  const armed = () => { limb(g, im, 0, 0, P(11), P(13), k, 1); limb(g, im, 0, 0, P(12), P(14), k, 0); hold(); limb(g, im, 1, 0, P(13), P(15), k, 1); limb(g, im, 1, 0, P(14), P(16), k, 0); };
  const body = () => { g.save(); g.translate(sm.x, sm.y); g.rotate(up); g.translate(0, -3.5 * k); if (turn < 0) g.scale(-1, 1); part(g, im, BODY, frame(Math.abs(turn)), k * 1.04); g.restore(); };
  const head = () => {
    const c = mid(nose, ears), e = dist(P(7), P(8)), tilt = e > 8 * k ? clamp(Math.atan2((P(7).y - P(8).y) * (P(7).x > P(8).x ? 1 : -1), Math.abs(P(7).x - P(8).x)), -.6, .6) : up;
    g.save(); g.translate(c.x, c.y - 1.5 * k); g.rotate(tilt); if (look < 0) g.scale(-1, 1); part(g, im, HEAD, frame(Math.abs(look)), k * 1.04); g.restore();
  };
  // Шея: тёмная ткань под шлемом, чтобы между головой и бронёй не было просвета.
  const neck = () => { const c = mid(nose, ears), dx = sm.x - c.x, dy = sm.y - c.y; g.save(); g.lineCap = 'butt'; g.lineWidth = 11.5 * k; const q = g.createLinearGradient(sm.x - 6 * k, 0, sm.x + 6 * k, 0); q.addColorStop(0, '#0d0d0e'); q.addColorStop(.45, '#2b2a29'); q.addColorStop(1, '#0d0d0e'); g.strokeStyle = q; g.beginPath(); g.moveTo(c.x + dx * .4, c.y + dy * .4); g.lineTo(sm.x, sm.y + 2 * k); g.stroke(); g.restore(); };
  legs(); if (!HEROES[kind]) neck(); if (back) { arms(); body(); head(); } else { body(); head(); hold ? armed() : arms(); }
}

/** Манекен для предпросмотра костюма в меню. */
export function mannequin(w, h) {
  const k = h * .84, o = h * .10, X = { 11: .10, 12: -.10, 13: .165, 14: -.165, 15: .185, 16: -.185, 7: .035, 8: -.035, 23: .062, 24: -.062, 25: .085, 26: -.085, 27: .10, 28: -.10 };
  const Y = { 0: .085, 7: .08, 8: .08, 11: .20, 12: .20, 13: .345, 14: .345, 15: .475, 16: .475, 23: .485, 24: .485, 25: .72, 26: .72, 27: .945, 28: .945 };
  return { P: i => ({ x: w / 2 + (X[i] || 0) * k, y: o + (Y[i] || 0) * k, c: 1 }), s: k * .2 };
}

// Боец с оружием на главном экране. Для каждого ствола: длина в см, точка рукояти и точка цевья в долях картинки.
const HOLD = {
  d1: [92, .71, .72, .34, .32], d2: [88, .70, .72, .42, .46], n1: [108, .745, .8, .5, .58], n2: [108, .79, .8, .53, .5],
  r1: [84, .73, .47, .36, .24], r2: [82, .69, .5, .34, .24], r3: [84, .76, .46, .31, .24], r4: [92, .72, .75, .46, .38],
  s1: [70, .64, .67, .24, .24], s2: [52, .55, .5, .22, .42], s3: [66, .605, .58, .26, .28], s4: [58, .64, .85, .33, .85],
  s5: [40, .70, .45],
  p1: [24, .8, .7], p2: [27, .76, .7], p3: [28, .83, .7], p4: [29, .82, .7], k1: [58, .83, .32], k2: [60, .84, .257],
  m1: [98, .77, .775, .48, .55], m2: [86, .962, .82, .573, .645],
};
/** Рисует бойца: (x, y) середина плеч, k пикселей в сантиметре, img картинка оружия id. */
export function drawFighter(g, kind, id, img, x, y, k) {
  const [len, gx, gy, fx, fy] = HOLD[id], blade = id[0] === 'k', dual = id === 's5', pistol = fx === undefined && !blade;
  const at = blade ? [-13, 27] : pistol ? [-1, 33] : [-9, 25], turn = blade ? -.42 : pistol ? .5 : .42, w = len * k, h = w * img.naturalHeight / img.naturalWidth;
  // Картинка смотрит стволом влево, боец держит её стволом вправо, поэтому зеркалим.
  const spot = (u, v) => { const X = (gx - u) * len, Y = (v - gy) * h / k, c = Math.cos(turn), s = Math.sin(turn); return [at[0] + X * c - Y * s, at[1] + X * s + Y * c]; };
  // Запястье не доходит до рукояти на длину ладони.
  const wrist = (e, p) => { const d = Math.hypot(p[0] - e[0], p[1] - e[1]) || 1, q = Math.max(.25, 1 - 7 / d); return [e[0] + (p[0] - e[0]) * q, e[1] + (p[1] - e[1]) * q]; };
  const er = dual ? [-31, 24] : [-29, 25], el = dual ? [31, 24] : blade ? [27, 27] : pistol ? [27, 27] : [31, 23], wr = dual ? [-20, 25] : wrist(er, at), wl = dual ? [20, 25] : blade ? [30, 51] : wrist(el, pistol ? [at[0] + 3, at[1] + 2] : spot(fx, fy));
  const M = { 0: [0, -27], 7: [9, -28], 8: [-9, -28], 11: [18, 0], 12: [-18, 0], 13: el, 14: er, 15: wl, 16: wr, 23: [9.5, 49], 24: [-9.5, 49], 25: [14, 91], 26: [-14, 91], 27: [17, 132], 28: [-18, 132] };
  const who = HEROES[kind]; if (who) { for (const i of [0, 7, 8]) M[i][1] += who.sit; for (const i of [11, 12, 23, 24, 25, 26, 27, 28]) M[i][0] *= who.wide; }
  if (dual) return void drawSuit(g, kind || 'none', i => ({ x: x + (M[i]?.[0] || 0) * k, y: y + (M[i]?.[1] || 0) * k, c: 1 }), 35 * k, 0, true, () => { for (const q of [-1, 1]) { g.save(); g.translate(x + q * 17 * k, y + 21 * k); g.scale(-q, 1); g.rotate(.75); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 5 * k; g.shadowOffsetY = 2.5 * k; g.drawImage(img, -gx * w, -gy * h, w, h); g.restore(); } });
  drawSuit(g, kind || 'none', i => ({ x: x + (M[i]?.[0] || 0) * k, y: y + (M[i]?.[1] || 0) * k, c: 1 }), 35 * k, 0, true, () => {
    g.save(); g.translate(x + at[0] * k, y + at[1] * k); g.rotate(turn); g.scale(-1, 1);
    g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 5 * k; g.shadowOffsetY = 2.5 * k; g.drawImage(img, -gx * w, -gy * h, w, h); g.restore();
  });
}
