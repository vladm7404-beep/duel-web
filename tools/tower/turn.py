# Повороты этажа: применяется к play.js и к мастер-кускам
import re
NEW=r"""// ---- сборка кусков: выход одного стыкуется со входом следующего. Этаж идёт то прямо (-z), то влево (-x): L и R в пути это углы, число за ними: ярусов вверх или вниз.
// Зал, который идёт влево, это тот же зал, отражённый по диагонали: камера смотрит ровно по ней, поэтому высокие стены остаются позади.
{ const flip = r => [...r].reverse().map(c => c === '<' ? '>' : c === '>' ? '<' : c).join(''), DG = { '^': '<', '<': '^', v: '>', '>': 'v' }, num = c => c === '.' ? 0 : /\d/.test(c) ? +c : null;
  const leg = (L, from, d, up, dn) => { const o = Array(L).fill(0), n = Math.abs(d); for (let k = 1; k <= n; k++) o[Math.floor(k * L / (n + 1))] = 1; let v = from; return o.map(r => { if (!r) return '' + v; v += Math.sign(d); return d > 0 ? up : dn; }); };
  const corner = (r, A, B) => { const r1 = Math.sign(r) * Math.ceil(Math.abs(r) / 2), s = Math.max(0, -r), v = leg(A, s, r1, '^', 'v'), h = leg(B, s + r1, r - r1, '<', '>'), rows = []; for (let j = 0; j < 4; j++) rows.push((j === 1 || j === 2 ? 'D' : ' ') + [...h].reverse().join('') + String(s + r1).repeat(4)); for (let j = A - 1; j >= 0; j--) rows.push(' '.repeat(B + 1) + v[j].repeat(4)); rows.push(' '.repeat(B + 2) + 'DD '); if (A > 4) rows[4 + (A >> 1)] = rows[4 + (A >> 1)].replace(/(\d)(?=\d*$)/, 'e'); if (/\d/.test(rows[0][B + 1])) rows[0] = rows[0].slice(0, B + 1) + 'L' + rows[0].slice(B + 2); return rows; };
  const list = LV.path.map(n => { const t = /^[LR]([+-]\d)?$/.exec(n); if (t) return { id: 'turn', turn: 1, r: +(t[1] || 0) }; const rev = n[0] === '-', id = n.replace('-', ''), m = MAPS[id]; return { id, lock: m.lock, rows: rev ? m.rows.map(flip) : m.rows }; });
  /** Ставит кусок n от точки s и возвращает точку для следующего. */
  const lay = (n, s) => { const q = list[n], R0 = q.rows, h = R0.length, w = R0[0].length, bot = n ? R0[h - 1].indexOf('D') : 0, T1 = s.W; q.h = h; q.cells = []; const i0 = T1 ? s.i - (h - 1) : s.i - bot, j0 = T1 ? s.j - bot : s.j - (h - 1), lv = R0.map(r => [...r].map(num));
    for (let it = 0; it < 6; it++) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = R0[j][i]; if (lv[j][i] !== null || c === ' ' || '^v<>x'.includes(c)) continue; for (const [a, b] of [[i - 1, j], [i + 1, j], [i, j + 1], [i, j - 1]]) if (lv[b]?.[a] !== null && lv[b]?.[a] !== undefined) { lv[j][i] = lv[b][a]; break; } }
    for (let it = 0; it < 30; it++) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (R0[j][i] === '~') for (const [a, b] of [[i - 1, j], [i + 1, j], [i, j + 1], [i, j - 1]]) if (R0[b]?.[a] === '~' && lv[b][a] < lv[j][i]) lv[j][i] = lv[b][a]; // жидкость держится одного уровня
    const inL = n ? lv[h - 1][bot] ?? lv[h - 2][bot] : 0, base = s.base - inL, t = q.turn ? 1 : R0[0].search(/[DG]/), W2 = q.turn ? !T1 : T1;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = R0[j][i]; if (c === ' ') continue; const o = { c, i: i0 + (T1 ? j : i), j: j0 + (T1 ? i : j), q, l: (lv[j][i] ?? 0) + base, walk: !'xPWM'.includes(c), n }; if ('^v<>'.includes(c)) { const [a, b] = { '^': [0, 1], v: [0, -1], '<': [1, 0], '>': [-1, 0] }[c], lo = lv[j + b]?.[i + a], hi = lv[j - b]?.[i - a]; o.ramp = T1 ? DG[c] : c; o.c = o.ramp; o.lo = (lo ?? hi - 1) + base; o.hi = (hi ?? lo + 1) + base; o.l = o.lo; } if (c === 'x') { let v = null; for (let k = 1; k < 12 && v === null; k++) v = lv[j]?.[i - k] ?? lv[j]?.[i + k] ?? lv[j - k]?.[i] ?? lv[j + k]?.[i] ?? null; o.l = (v ?? 0) + base; }
      if (j === h - 1 && (c === 'D' || !n)) { o.en = 1; o.ax = +T1; } else if ('DG'.includes(c) && (q.turn ? !i : !j)) { o.ex = 1; o.ax = +W2; } q.cells.push(o); }
    q.W = T1; q.W2 = W2; q.i0 = i0; q.j0 = j0; q.w0 = w; if (t < 0) return { ...s, base: 0 }; const l = (q.turn ? lv[1][0] ?? lv[1][1] : lv[0][t] ?? lv[1][t]) + base; q.outL = l; return q.turn ? T1 ? { W: false, i: i0 + 1, j: j0 - 1, base: l } : { W: true, i: i0 - 1, j: j0 + 1, base: l } : T1 ? { W: true, i: i0 - 1, j: j0 + t, base: l } : { W: false, i: i0 + t, j: j0 - 1, base: l }; };
  const occ = new Map(), K = (i, j) => i * 4096 + j, near = o => { for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) { const p = occ.get(K(o.i + a, o.j + b)); if (p && p.n !== o.n && (o.n - p.n > 1 || Math.abs(a) < 2 && Math.abs(b) < 2 && !(o.c === 'D' && 'DG'.includes(p.c)))) return true; } return false; }, put = q => q.cells.forEach(o => occ.set(K(o.i, o.j), o));
  let s = { W: false, i: 0, j: 0, base: 0 }; for (let n = 0; n < list.length; n++) { const q = list[n]; if (q.turn) { const m = Math.max(3, Math.ceil(Math.abs(q.r) / 2) * 3), opt = []; for (let A = m; A < 24; A++) for (let B = m; B < 24; B++) opt.push([A, B]); opt.sort((a, b) => a[0] + a[1] - b[0] - b[1] || Math.abs(a[0] - a[1]) - Math.abs(b[0] - b[1])); // углу хватает длины, чтобы залы не задели друг друга
      for (const [A, B] of opt) { q.rows = corner(q.r, A, B); let e = lay(n, s), bad = q.cells.some(near); for (let k = n + 1; !bad && k < list.length && !list[k].turn; k++) { e = lay(k, e); bad = list[k].cells.some(near); } if (!bad) break; } } s = lay(n, s); put(q); }
  // сдвиг в мировые клетки: последний выход у арены Гравена или просто у нуля
  const last = list.at(-1), di = HALL ? -1 - s.i : -Math.round(last.i0 + last.w0 / 2), dj = HALL ? 9 - last.j0 : -last.j0, dl = HALL ? last.outL : 0; for (const q of list) { for (const c of q.cells) { c.i += di; c.j += dj; c.l -= dl; if (c.ramp) { c.lo = (c.lo - dl) * STEP; c.hi = (c.hi - dl) * STEP; } c.y = c.l * STEP; if (c.c === '~') c.dip = LV.liquid === 'ice' ? 0 : .3; c.x = (c.i + .5) * CELL; c.z = (c.j + .5) * CELL; grid.set(keyOf(c.i + 500, c.j + 500), c); } const I = q.cells.map(c => c.i), J = q.cells.map(c => c.j); q.x0 = Math.min(...I) * CELL; q.x1 = Math.max(...I) * CELL + CELL; q.z0 = Math.min(...J) * CELL; q.z1 = Math.max(...J) * CELL + CELL; q.y = q.cells.reduce((a, c) => a + c.y, 0) / q.cells.length; chunks.push(q); } }
"""
def patch(p,parts):
    s=open(p).read()
    if 'const corner =' in s:print(p,'уже');return
    def r(a,b,must=True):
        nonlocal s
        n=s.count(a)
        if n!=1:
            if must:raise SystemExit(f'{p}: {n} раз {a[:90]}')
            return
        s=s.replace(a,b)
    if 'level' in parts:
        i=s.index('// ---- сборка кусков');j=s.index('const nbr = (c, a, b)');s=s[:i]+NEW+s[j:]
        r("const xs = cs.map(c => c.x), x0 = Math.min(...xs) - 1, x1 = Math.max(...xs) + 1, z = cs[0].z, y = cs[0].y, g = new T.Group(), n = Math.round((x1 - x0) / .42); g.position.set((x0 + x1) / 2, y, z);","const ax = cs[0].ax, xs = cs.map(c => ax ? c.z : c.x), x0 = Math.min(...xs) - 1, x1 = Math.max(...xs) + 1, z = ax ? (x0 + x1) / 2 : cs[0].z, y = cs[0].y, g = new T.Group(), n = Math.round((x1 - x0) / .42); g.position.set(ax ? cs[0].x : (x0 + x1) / 2, y, z); if (ax) g.rotation.y = PI / 2;")
        r("const d = { g, y0: y, z, x0, x1, shut","const d = { g, y0: y, z, x0: ax ? cs[0].x : x0, x1: ax ? cs[0].x : x1, shut")
        r("if ((ch === 'D' || ch === 'G') && b) continue;","if ((c.en || c.ex) && (c.ax ? a : b)) continue;")
        r("const west = !nbr(c, -1, 0), dx = ch === 'V' ? 0 : west ? 1 : -1, dz = ch === 'V' ? 1 : 0,","const side = nbr(c, q.W ? 0 : -1, q.W ? -1 : 0) ? -1 : 1, V1 = ch === 'V', dx = V1 === !!q.W ? V1 ? 1 : side : 0, dz = dx ? 0 : V1 ? 1 : side,")
        s=re.sub(r"\{ const j0 = Math\.min\(\.\.\.q\.cells\.map\(c => c\.j\)\); q\.exit = .*?; q\.entry = .*?; if \(q\.lock\)","{ q.exit = q.cells.filter(c => c.ex); q.entry = q.cells.filter(c => c.en); if (q.lock)",s,1)
        assert 'c => c.en)' in s
    if 'game' in parts:
        r("x = (e[0].x + e.at(-1).x) / 2, z = e[0].z - (cp ? 1.4 : 0)","x = (e[0].x + e.at(-1).x) / 2 - (cp && q.W ? 1.4 : 0), z = (e[0].z + e.at(-1).z) / 2 - (cp && !q.W ? 1.4 : 0)")
        r("(k.z0 < p.z + 26 && k.z1 > p.z - 44)","(k.z0 < p.z + 26 && k.z1 > p.z - 44 && k.x0 < p.x + 26 && k.x1 > p.x - 44)")
        r("&& p.z < q.z1 - 5 && c?.q === q","&& (q.W ? p.x < q.x1 - 5 : p.z < q.z1 - 5) && c?.q === q")
    open(p,'w').write(s);print(p,'ок')
if __name__=='__main__':
    patch('/home/claude/bashnya/play.js','level game');patch('/tmp/level_block.js','level');patch('/tmp/game_block.js','game')
