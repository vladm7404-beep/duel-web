// Костюмы рисуются поверх соперника по точкам тела. P(i) даёт точку в пикселях, s = размер корпуса, c = уверенность.
const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const lerp = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

const LOOK = {
  trooper: { limb: ['#4b5043', '#23261f'], plate: ['#6b7160', '#2b2f26'], line: '#14160f', glow: '#ff3b22' },
  robot: { limb: ['#aeb6bb', '#4d565c'], plate: ['#d5dadd', '#5d686f'], line: '#23292d', glow: '#ffb52e' },
  demon: { limb: ['#4a0f10', '#160506'], plate: ['#8c1a16', '#2a0708'], line: '#0d0203', glow: '#ffd23c' },
};

function grad(g, x0, y0, x1, y1, [a, b]) { const k = g.createLinearGradient(x0, y0, x1, y1); k.addColorStop(0, a); k.addColorStop(1, b); return k; }
function shape(g, pts, fill, line, w) {
  g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath();
  g.lineJoin = 'round'; g.fillStyle = fill; g.fill(); if (line) { g.strokeStyle = line; g.lineWidth = w; g.stroke(); }
}
/** Сегмент брони вдоль конечности. */
function plate(g, a, b, w0, w1, L, s) {
  const d = Math.hypot(b.x - a.x, b.y - a.y); if (d < 2) return;
  g.save(); g.translate(a.x, a.y); g.rotate(Math.atan2(b.y - a.y, b.x - a.x));
  shape(g, [[0, -w0 * .8], [d * .15, -w0], [d * .85, -w1], [d, -w1 * .7], [d, w1 * .7], [d * .85, w1], [d * .15, w0], [0, w0 * .8]], grad(g, 0, -w0, 0, w0, L.limb), L.line, s * .025);
  g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(d * .18, -w0 * .62, d * .6, w0 * .22); g.restore();
}

export function drawSuit(g, kind, P, s, now) {
  const L = LOOK[kind]; if (!L) return;
  const ok = (...i) => i.every(k => P(k).c > .5);
  const ls = P(11), rs = P(12), lh = P(23), rh = P(24);
  if (!ok(11, 12)) return;
  const front = ls.x > rs.x;
  const sm = mid(ls, rs), hm = ok(23, 24) ? mid(lh, rh) : { x: sm.x, y: sm.y + s * 1.4 };
  const up = Math.atan2(sm.x - hm.x, hm.y - sm.y);
  g.save(); g.lineCap = 'round';

  for (const [a, b, c, w] of [[23, 25, 27, .2], [24, 26, 28, .2], [11, 13, 15, .14], [12, 14, 16, .14]]) {
    if (ok(a, b)) plate(g, lerp(P(a), P(b), .12), lerp(P(a), P(b), .92), s * w, s * w * .8, L, s);
    if (ok(b, c)) plate(g, lerp(P(b), P(c), .1), lerp(P(b), P(c), .95), s * w * .82, s * w * .62, L, s);
  }

  // Корпус в своей системе: начало между плечами, y вниз к бёдрам.
  const T = Math.hypot(hm.x - sm.x, hm.y - sm.y), hw = Math.max(Math.hypot(ls.x - rs.x, ls.y - rs.y) / 2, T * .22);
  g.save(); g.translate(sm.x, sm.y); g.rotate(up);
  const a = hw * 1.22, b = hw * .92;
  shape(g, [[-a * .55, -T * .14], [a * .55, -T * .14], [a, -T * .04], [a * .98, T * .5], [b, T * 1.02], [-b, T * 1.02], [-a * .98, T * .5], [-a, -T * .04]], grad(g, -a, 0, a, T, L.plate), L.line, s * .03);
  g.fillStyle = 'rgba(0,0,0,.28)';
  if (kind === 'trooper') {
    g.fillRect(-a * .62, T * .1, a * 1.24, T * .3);
    for (let i = -1; i < 2; i++) shape(g, [[i * a * .5 - a * .2, T * .6], [i * a * .5 + a * .2, T * .6], [i * a * .5 + a * .18, T * .86], [i * a * .5 - a * .18, T * .86]], grad(g, 0, T * .6, 0, T * .9, L.limb), L.line, s * .02);
    g.fillStyle = L.glow; g.fillRect(a * .3, T * .16, a * .2, T * .05);
  } else if (kind === 'robot') {
    g.beginPath(); g.arc(0, T * .32, a * .4, 0, 7); g.fill();
    const p = .75 + .25 * Math.sin(now / 180); g.globalAlpha = p; g.fillStyle = L.glow; g.shadowColor = L.glow; g.shadowBlur = s * .3;
    g.beginPath(); g.arc(0, T * .32, a * .25, 0, 7); g.fill(); g.globalAlpha = 1; g.shadowBlur = 0;
    g.fillStyle = 'rgba(0,0,0,.35)'; for (let i = 0; i < 3; i++) g.fillRect(-a * .5, T * (.66 + i * .1), a, T * .04);
  } else {
    g.strokeStyle = L.glow; g.lineWidth = s * .035; g.shadowColor = '#ff5a1c'; g.shadowBlur = s * .2;
    g.beginPath(); g.moveTo(-a * .55, T * .12); g.lineTo(0, T * .42); g.lineTo(a * .55, T * .12); g.moveTo(-a * .4, T * .4); g.lineTo(0, T * .68); g.lineTo(a * .4, T * .4); g.stroke(); g.shadowBlur = 0;
  }
  // Наплечники.
  for (const d of [-1, 1]) {
    if (kind === 'demon') shape(g, [[d * a * .5, -T * .16], [d * a * 1.55, -T * .34], [d * a * 1.28, T * .08], [d * a * .8, T * .14]], grad(g, 0, -T * .3, 0, T * .2, L.plate), L.line, s * .03);
    else { g.beginPath(); g.ellipse(d * a * .98, T * .02, a * .34, T * .15, 0, 0, 7); g.fillStyle = grad(g, 0, -T * .15, 0, T * .2, L.plate); g.fill(); g.strokeStyle = L.line; g.lineWidth = s * .03; g.stroke(); }
  }
  g.restore();

  // Голова. Радиус 1 = голова с запасом.
  const hd = { x: (P(0).x + P(7).x + P(8).x) / 3, y: (P(0).y + P(7).y + P(8).y) / 3 };
  g.translate(hd.x, hd.y); g.rotate(up); const r = s * .43; g.scale(r, r);
  if (kind === 'trooper') {
    g.beginPath(); g.moveTo(-.98, .35); g.bezierCurveTo(-1.15, -1.5, 1.15, -1.5, .98, .35); g.lineTo(.7, .95); g.lineTo(-.7, .95); g.closePath();
    g.fillStyle = grad(g, -1, -1, 1, 1, L.plate); g.fill(); g.strokeStyle = L.line; g.lineWidth = .07; g.stroke();
    if (front) {
      shape(g, [[-.86, -.25], [.86, -.25], [.72, .22], [.2, .3], [0, .16], [-.2, .3], [-.72, .22]], '#0b0c0a', L.line, .05);
      g.shadowColor = L.glow; g.shadowBlur = r * .4; g.fillStyle = L.glow; g.fillRect(-.66, -.1, 1.32, .13); g.shadowBlur = 0;
      shape(g, [[-.36, .42], [.36, .42], [.26, .86], [-.26, .86]], '#1c1f18', L.line, .04);
    }
  } else if (kind === 'robot') {
    g.strokeStyle = L.line; g.lineWidth = .09; g.beginPath(); g.moveTo(.45, -.95); g.lineTo(.6, -1.6); g.stroke();
    g.fillStyle = L.glow; g.beginPath(); g.arc(.6, -1.62, .13, 0, 7); g.fill();
    shape(g, [[-.86, -.98], [.86, -.98], [1, -.7], [1, .72], [.7, 1], [-.7, 1], [-1, .72], [-1, -.7]], grad(g, -1, -1, 1, 1, L.plate), L.line, .07);
    if (front) {
      shape(g, [[-.78, -.45], [.78, -.45], [.78, .15], [-.78, .15]], '#0f1316', L.line, .05);
      g.fillStyle = L.glow; g.shadowColor = L.glow; g.shadowBlur = r * .4;
      const blink = now % 3200 < 120 ? .02 : .17; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * .38, -.15, .17, blink, 0, 0, 7); g.fill(); } g.shadowBlur = 0;
      g.fillStyle = L.line; for (let i = -2; i < 3; i++) g.fillRect(i * .2 - .05, .42, .1, .32);
    }
  } else {
    for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * .4, -.8); g.bezierCurveTo(d * .9, -1.1, d * 1.5, -1.3, d * 1.25, -2.05); g.bezierCurveTo(d * 1.9, -1.35, d * 1.6, -.6, d * .88, -.35); g.closePath(); g.fillStyle = grad(g, 0, -2, 0, -.4, ['#e8d9b8', '#4a3423']); g.fill(); g.strokeStyle = L.line; g.lineWidth = .06; g.stroke(); }
    shape(g, [[-.95, -.5], [-.5, -1.02], [.5, -1.02], [.95, -.5], [.9, .3], [.42, .95], [0, 1.22], [-.42, .95], [-.9, .3]], grad(g, -1, -1, .8, 1.2, L.plate), L.line, .07);
    if (front) {
      g.fillStyle = L.glow; g.shadowColor = '#ff5a1c'; g.shadowBlur = r * .5;
      for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * .14, .02); g.lineTo(d * .72, -.34); g.lineTo(d * .62, .1); g.closePath(); g.fill(); } g.shadowBlur = 0;
      shape(g, [[-.55, .42], [.55, .42], [.3, .8], [-.3, .8]], '#120304', L.line, .04);
      for (let i = -2; i < 3; i++) shape(g, [[i * .2 - .09, .42], [i * .2 + .09, .42], [i * .2, .64]], '#efe4cc');
    }
  }
  g.restore();
}

/** Манекен для предпросмотра костюма в меню. */
export function mannequin(w, h) {
  const k = h * .92, X = [0, 0, 0, 0, 0, 0, 0, .04, -.04, 0, 0, .115, -.115, .17, -.17, .19, -.19, 0, 0, 0, 0, 0, 0, .07, -.07, .08, -.08, .085, -.085];
  const Y = [.17, 0, 0, 0, 0, 0, 0, .16, .16, 0, 0, .29, .29, .43, .43, .56, .56, 0, 0, 0, 0, 0, 0, .57, .57, .78, .78, .99, .99];
  return { P: i => ({ x: w / 2 + (X[i] || 0) * k, y: (Y[i] || 0) * k, c: 1 }), s: k * .23 };
}
