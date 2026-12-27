// Замок: рисованные залы, монстры и Привратник. Вызывается из mazeview.js, холст и камера приходят оттуда.
const TAU = Math.PI * 2, KIND = { candle: 0, toaster: 1, carpet: 2, moth: 3, armor: 4, rack: 5 }, BUFF = { power: 0, kit: 1, rico: 2, pierce: 3, shield: 4, speed: 5 };
export const CASTLE_ART = ['c_tiles', 'c_foes', 'c_keeper', 'c_swarm', 'c_fire', 'c_props', 'c_buffs', 'c_doors', 'c_plank'];
export const inCastle = (run, f) => !!run.map.gates && (f.kind in KIND || f.kind === 'keeper' || f.kind === 'swarm');
export function castle(v) {
  const { pic, ready, flash, at, rise } = v, tiles = {};
  const tile = (g, n) => { if (tiles[n]) return tiles[n]; const im = pic('c_tiles'); if (!ready(im)) return null; const c = document.createElement('canvas'), side = n === 'side'; c.width = side ? 256 : 512; c.height = side ? 512 : 256; const x = c.getContext('2d'), [sx, sy] = { stone: [0, 0], carpet: [512, 0], side: [512, 0], wood: [0, 256], brick: [512, 256] }[n]; if (side) { x.translate(256, 0); x.rotate(Math.PI / 2); x.drawImage(im, sx, sy, 512, 256, 0, 0, 512, 256); } else x.drawImage(im, sx, sy, 512, 256, 0, 0, 512, 256); return tiles[n] = g.createPattern(c, 'repeat'); };
  const lay = (g, n, x, y, w, h, ox, oy, T) => { const p = tile(g, n); if (!p) return; const [px, py] = at(ox, oy), k = T / 128; g.save(); g.translate(px, py); g.scale(k, k); g.fillStyle = p; g.fillRect((x - ox) * 128, (y - oy) * 128, w * 128, h * 128); g.restore(); };
  const pose = (g, name, i, w, h, x, y, k, white) => { const im = pic(name); if (!ready(im)) return; g.drawImage(white ? flash(name) : im, i * w, 0, w, h, x, y, w * k, h * k); };
  return {
    floor(g, run, T, [x0, x1, y0, y1]) {
      const m = run.map; lay(g, 'stone', x0 - 1, y0 - 1, x1 - x0 + 3, y1 - y0 + 3, 0, 0, T); const on = q => q.x < x1 + 1 && q.x + q.w > x0 && q.y < y1 + 1 && q.y + q.h > y0;
      for (const q of m.rooms) if (q.wood && on(q)) lay(g, 'wood', q.x, q.y, q.w, q.h, q.x, q.y, T);
      for (const c of m.carpets) if (on(c)) lay(g, c.w > c.h ? 'side' : 'carpet', c.x, c.y, c.w, c.h, c.x, c.y, T);
    },
    decals(g, run, now, T) {
      for (const q of run.map.gates) if (q.open && !q.boss) for (const s of [-1, 1]) { const im = pic('c_plank'); if (!ready(im)) continue; const [x, y] = at(q.x + s * 1.02, q.y); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x - T * .1, y - T * .98, T * .26, T * 2); g.save(); g.translate(x, y); g.scale(s, 1); g.drawImage(im, -T * .14, -T, T * .28, T * 2); g.restore(); }
      if (run.pile) { const [x, y] = at(run.pile.x, run.pile.y); pose(g, 'c_swarm', 3, 400, 330, x - T * 1.1, y - T * .9, T * 2.2 / 400); }
      if (run.bossFoe.dead) { const [x, y] = at(run.bossFoe.x, run.bossFoe.y), a = Math.min(1, (run.t - run.bossFoe.dead) / 700); g.globalAlpha = a; pose(g, 'c_fire', 5, 430, 345, x - T * 1.3, y - T * 1.04, T * 2.6 / 430); g.globalAlpha = 1; }
      for (const q of run.fires) { const [x, y] = at(q.x, q.y), k = Math.min(1, (run.t - q.t) / 180) * Math.min(1, (q.ms - run.t + q.t) / 500), r = q.r * T; g.globalAlpha = .75 * k; g.fillStyle = '#1a0d08'; g.beginPath(); g.ellipse(x, y, r * 1.1, r * .9, 0, 0, TAU); g.fill(); const im = pic('c_props'); if (ready(im)) for (let i = 0; i < 4; i++) { const a = q.s + i * 1.6, X = x + Math.cos(a) * r * .55, Y = y + (i - 1.5) * r * .3, h = r * (1.5 + .3 * Math.sin(now / 80 + i * 2 + q.s)), z = r * .8; g.save(); g.translate(X, Y + r * .25); if ((Math.floor(now / 110) + i) % 2) g.scale(-1, 1); g.drawImage(im, 1272, 4, 92, 108, -z / 2, -h, z, h); g.restore(); } g.globalAlpha = 1; }
      // Куда придётся удар: круг у ключа, дорожка пике, дуга меча.
      const B = run.bossFoe, warn = k => `rgba(255,70,40,${k})`; if (!B.dead && B.awake) {
        if (B.phase === 1 && B.mode === 'raise' && B.px) { const [x, y] = at(B.px, B.py), k = 1 - Math.max(0, B.until - run.t) / (B.span || 680); g.fillStyle = warn(.14 + .22 * k); g.strokeStyle = warn(.8); g.lineWidth = T * .04; g.beginPath(); g.arc(x, y, T * 1.45, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.arc(x, y, T * 1.45 * k, 0, TAU); g.stroke(); }
        const lane = (f, a, l, w) => { const [x, y] = at(f.x, f.y); g.save(); g.translate(x, y); g.rotate(a); const q = g.createLinearGradient(0, 0, l * T, 0); q.addColorStop(0, warn(.42)); q.addColorStop(1, warn(0)); g.fillStyle = q; g.fillRect(0, -w * T, l * T, w * 2 * T); g.restore(); };
        if (B.mode === 'wind') lane(B, B.a, 5.5, .6); if (B.mode === 'aimdive') lane(B, B.a, 7, .55); if (B.phase === 2 && B.mode === 'split' && B.until - run.t < 380) for (const f of [B, B.twin]) if (f) lane(f, Math.atan2(run.y - f.y, run.x - f.x), 5.5, .4);
      }
      for (const f of run.foes) if (f.kind === 'armor' && f.mode === 'raise' && !f.dead) { const [x, y] = at(f.x, f.y), k = 1 - Math.max(0, f.until - run.t) / 560; g.fillStyle = warn(.12 + .25 * k); g.beginPath(); g.moveTo(x, y); g.arc(x, y, T * 1.75, f.a - 1, f.a + 1); g.fill(); }
    },
    gates(g, run, T, seen) { for (const q of run.map.gates) { if (run.map.at(...q.cells[0]) !== 3 || (seen && ![-.7, .7].some(d => Math.hypot(q.x - run.x, q.y - run.y) < 9 && run.map.clear(run.x, run.y, q.x + .2, q.y + d, false)))) continue; const im = pic('c_doors'); if (!ready(im)) continue; const [cx, cy] = at(q.x, q.y); g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(cx - T, cy - T * .5, T * 2, T); const [x, y] = rise(q.x, q.y, 1.08); g.drawImage(im, q.boss ? 256 : 0, 0, 256, 128, x - T * 1.09, y - T * .6, T * 2.18, T * 1.1); } },
    brick(g, x, y, T, LIFT) { const p = tile(g, 'brick'); if (!p) return false; const [px, py] = rise(0, 0), k = T * LIFT / 128; g.save(); g.translate(px, py); g.scale(k, k); g.fillStyle = p; g.fillRect(x * 128 - 1, y * 128 - 1, 130, 130); g.fillStyle = 'rgba(9,8,8,.3)'; g.fillRect(x * 128 - 1, y * 128 - 1, 130, 130); g.restore(); return true; },
    torches(g, run, now, T) { const im = pic('c_props'); if (!ready(im)) return; for (const q of run.map.torches) { const [x, y] = at(q.x, q.y - .12), h = T * .95, off = run.dark; if (x < -T || y < -T * 2 || x > v.W() + T || y > v.H() + T) continue; if (off) g.drawImage(im, 1200, 118, 240, 122, x - h / 2, y - h * .5, h, h * .51); else { const w = 1 + .05 * Math.sin(now / 70 + q.s); g.drawImage(im, 1200, 0, 240, 240, x - h / 2, y - h * w, h, h * w); } } },
    prop(g, run, x, y, box, T) {
      const im = pic('c_props'); if (!ready(im)) return true; const lk = run.map.look[y * run.map.w + x], i = box ? 0 : 1 + lk % 3, hit = box ? Math.max(0, 1 - (run.t - box.hitAt) / 140) : 0, [cx, cy] = at(x + .5, y + .5), [tx, ty] = rise(x + .5, y + .5, 1.04), r = T * ((i ? .62 : .52) - hit * .035);
      if (box) { const q = g.createRadialGradient(cx, cy, T * .3, cx, cy, T * .95); q.addColorStop(0, `rgba(255,190,90,${.3 + .12 * Math.sin(run.t / 260 + x)})`); q.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = q; g.fillRect(cx - T, cy - T, T * 2, T * 2); }
      g.fillStyle = 'rgba(0,0,0,.42)'; g.beginPath(); g.ellipse(cx + T * .05, cy + T * .1, T * .5, T * .42, 0, 0, TAU); g.fill(); for (const k of i ? [1] : [0, .5, 1]) { g.save(); g.translate(cx + (tx - cx) * k, cy + (ty - cy) * k); if (i && lk & 8) g.scale(-1, 1); g.drawImage(im, i * 240, 0, 240, 240, -r, -r, r * 2, r * 2); g.restore(); }
      if (box && box.hp < 40) { g.strokeStyle = 'rgba(15,10,8,.85)'; g.lineWidth = T * .03; g.beginPath(); const n = 2 + Math.floor((1 - box.hp / 40) * 6); for (let j = 0; j < n; j++) { const a = j * 2.4; g.moveTo(tx, ty); g.lineTo(tx + Math.cos(a) * r * .4, ty + Math.sin(a) * r * .4); g.lineTo(tx + Math.cos(a + .4) * r * .8, ty + Math.sin(a + .4) * r * .8); } g.stroke(); } return true;
    },
    medal(g, kind, x, y, r) { const im = pic('c_buffs'), i = BUFF[kind]; if (i === undefined || !ready(im)) return false; g.drawImage(im, i * 200, 0, 200, 200, x - r, y - r, r * 2, r * 2); return true; },
    key(g, x, y, r, a = 0) { const im = pic('c_props'); if (!ready(im)) return; g.save(); g.translate(x, y); g.rotate(a); g.drawImage(im, 960, 0, 240, 240, -r, -r, r * 2, r * 2); g.restore(); },
    hat(g, r) { const im = pic('c_foes'); if (ready(im)) g.drawImage(im, 1500 + 88, 0, 118, 92, -r, -r * .78, r * 2, r * 1.56); },
    foe(g, run, f, now, T, die, lit) {
      const [x, y] = at(f.x, f.y), left = Math.cos(f.a) < 0, sz = f.size, t = run.t, shade = (w, dy = .4) => { g.fillStyle = `rgba(0,0,0,${.4 * (1 - die)})`; g.beginPath(); g.ellipse(x, y + T * dy * sz, T * w * sz, T * w * .42 * sz, 0, 0, TAU); g.fill(); };
      if (f.kind === 'keeper' || f.kind === 'swarm') {
        const hot = t - f.hitAt < 60, ph = f.phase || 1; g.save();
        if (f.kind === 'keeper' && ph === 1) {
          shade(1.05, 1.02); const step = Math.floor(f.walk * 1.5) % 2, moving = f.awake && f.mode === '' && f.walk > .1, fr = f.mode === 'raise' || f.mode === 'call' ? 3 : f.mode === 'smash' ? 4 : f.mode === 'break' ? 5 : f.mode === 'rush' || f.mode === 'wind' ? 1 + (Math.floor(now / 90) % 2) : moving ? 1 + step : 0, k = T * 2.75 / 376, br = f.mode === 'break' ? T * .05 * Math.sin(now / 16) : 0;
          g.translate(x + br, y - T * .12); if (!left) g.scale(-1, 1); g.rotate(f.mode === 'rush' ? -.16 : f.mode === 'wind' ? .1 : moving ? Math.sin(f.walk * 4.7) * .03 : 0); if (f.mode === 'raise') g.scale(1, 1 + .03 * Math.sin(now / 40)); pose(g, 'c_keeper', fr, 460, 376, -230 * k, -196 * k, k, hot);
        } else if (f.kind === 'swarm' || ph === 2) {
          shade(.7, .75); const dash = f.mode === 'dash', small = f.kind === 'swarm' || f.mode === 'split', fr = dash ? 1 : small ? 2 : 0, k = T * (fr === 0 ? 2.05 : dash ? 1.9 : 2) / 330 * (1 + .035 * Math.sin(now / 55 + f.id)), sh = f.mode === 'ignite' ? T * .06 : T * .02;
          g.translate(x + Math.sin(now / 31 + f.id) * sh, y + Math.cos(now / 37) * sh); if (dash) { g.rotate(f.a); if (left) g.scale(1, -1); } else if (fr === 0 && left) g.scale(-1, 1); pose(g, 'c_swarm', fr, 400, 330, -200 * k, -165 * k, k, hot);
        } else {
          shade(.95, .7); const fr = f.dead ? 4 : f.mode === 'dive' ? 2 : f.mode === 'sit' ? 3 : f.mode === 'aimdive' ? 1 : [0, 1, 2, 1][Math.floor(now / (f.mode === 'flap' ? 48 : 85)) % 4], k = T * 2.35 / 345 * (1 + die * .8), jig = f.mode === 'aimdive' ? T * .04 * Math.sin(now / 18) : 0;
          g.globalAlpha = f.dead ? Math.max(0, 1 - die) : 1; g.translate(x + jig, y); g.rotate(f.dead ? 0 : f.a + Math.PI / 2); pose(g, 'c_fire', fr, 430, 345, -215 * k, -165 * k, k, hot && !f.dead);
        } g.restore(); g.globalAlpha = 1; return;
      }
      const i = KIND[f.kind], s = Math.sin(f.walk * 6), lurk = f.kind === 'carpet' && !f.awake && !f.dead, r = T * .62 * sz * (f.kind === 'carpet' ? 1.05 : f.kind === 'armor' ? 1.12 : f.kind === 'moth' ? .82 : 1);
      if (!lurk) shade(f.kind === 'moth' ? .22 : .42, f.kind === 'moth' ? .62 : .5); g.save(); g.globalAlpha = 1 - die; g.translate(x, y - (f.kind === 'moth' ? T * .08 : 0)); g.scale(1 + die * .4, 1 + die * .4);
      if (lurk) { pose(g, 'c_foes', 6, 300, 300, -r, -r, r * 2 / 300); g.restore(); g.globalAlpha = 1; return; }
      if (f.kind === 'moth') { g.rotate(f.a + Math.PI / 2); g.scale(.5 + .5 * Math.abs(Math.sin(now / 48 + f.id)), 1); }
      else {
        if (f.kind === 'armor' ? !left : left) g.scale(-1, 1); const pop = Math.max(0, 1 - (t - (f.popAt || -1e6)) / 220), wind = f.mode === 'wind', cut = Math.max(0, 1 - (t - (f.cutAt || -1e6)) / 220), thr = Math.max(0, 1 - (t - (f.hatAt || -1e6)) / 260);
        g.rotate(s * .07 + (f.mode === 'raise' ? .22 : 0) - cut * .5 + (f.kind === 'rack' ? thr * .35 : 0)); g.translate(0, -Math.abs(s) * T * .05 - pop * T * .08); const q = f.kind === 'candle' ? .03 * Math.sin(now / 130 + f.id) : 0; g.scale(1 + pop * .12 + q + (wind ? .08 : 0), 1 - pop * .12 - q - (wind ? .16 : 0) + (f.mode === 'rush' ? .14 * Math.sin(now / 40) : 0));
      }
      pose(g, 'c_foes', i, 300, 300, -r, -r, r * 2 / 300, lit || (f.mode === 'wind' && Math.floor(now / 70) % 2)); g.restore(); g.globalAlpha = 1;
    },
    /** Что светится само. */
    glow(run, vis, now, spot) {
      const m = run.map; if (!run.dark) for (const q of m.torches) if (Math.abs(q.x - run.x) < 11 && Math.abs(q.y - run.y) < 9 && m.clear(run.x, run.y, q.x, q.y + .3, false)) { const k = 1 + .12 * Math.sin(now / 80 + q.s) + .06 * Math.sin(now / 31 + q.s); spot(q.x, q.y - .5, .8 * k, '255,170,70', .5); spot(q.x, q.y + .9, 2.7, '255,140,60', .17 * k); }
      for (const f of vis) if (!f.dead) { if (f.kind === 'candle') spot(f.x, f.y - .4, .8, '255,160,70', .35); if (f.kind === 'keeper' && f.phase === 3) spot(f.x, f.y, 2.3 + .15 * Math.sin(now / 60), '255,110,30', f.mode === 'sit' ? .3 : .55); if (f.mode === 'ignite') spot(f.x, f.y, 1.2 + 1.6 * (1 - (f.until - run.t) / 1900), '255,130,40', .8); if (f.mode === 'break') spot(f.x, f.y - .2, 1.5, '255,230,150', .4 + .25 * Math.sin(now / 40)); }
      for (const q of run.fires) spot(q.x, q.y - .15, .9, '255,120,40', .4); for (const p of run.shots) if (p.kind === 'wax' || p.kind === 'spark') spot(p.x, p.y, .5, '255,140,50', .55);
    },
  };
}
