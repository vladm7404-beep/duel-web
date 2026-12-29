// Большой зал башни: восемь колонн под куполом, вокруг ярусы галерей с огнями, свет падает из круглого окна.
import * as T from './three.module.min.js';
export const WALL = 17, COL = 13, TOPY = 30;
const PI = Math.PI, V = (x, y, z) => new T.Vector3(x, y, z), m4 = new T.Matrix4(), q4 = new T.Quaternion(), UP = V(0, 1, 0);
const load = async (n, c) => { const t = await new T.TextureLoader().loadAsync('./tx/' + n + '.jpg'); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 16; if (c) t.colorSpace = T.SRGBColorSpace; return t; };
/** Стена с арочным проёмом: ширина, высота, проём, высота до изгиба, толщина. */
function arch(w, h, o, sp, d, b = .05) { const s = new T.Shape([new T.Vector2(-w / 2, 0), new T.Vector2(-o / 2, 0), new T.Vector2(-o / 2, sp)]); s.absarc(0, sp, o / 2, PI, 0, true); s.lineTo(o / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: 1, curveSegments: 14 }); g.translate(0, 0, -d); return g; }
/** Обод арки: клинчатые камни по дуге. */
function hood(o, sp, t, d) { const s = new T.Shape(); s.absarc(0, sp, o / 2 + t, PI, 0, true); s.absarc(0, sp, o / 2 - .02, 0, PI, false); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .025, bevelThickness: .03, bevelSegments: 1, curveSegments: 14 }); return g; }
const lathe = (pts, n = 24) => new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), n);
/** Развёртка в метрах, чтобы камень везде был одного размера. */
function meters(g, u, v) { const a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * u, a.getY(i) * v); return g; }
function lathed(pts, n, r) { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return meters(lathe(pts, n), Math.max(1, Math.round(2 * PI * r / 4)), L / 4); }
export async function makeDome(scene) {
  const [wc, wn, fc, fn] = await Promise.all([load('hw', 1), load('hwn'), load('hf', 1), load('hfn')]);
  const stone = (c, k = 1, o = {}) => { const m = new T.MeshStandardMaterial({ map: wc, normalMap: wn, roughness: .92, color: c, ...o }); m.normalScale.setScalar(k); return m; };
  const wm = stone('#c3c4ca'), trim = stone('#d6d4d4', .7), dark = stone('#5b534e'), cm = stone('#dcd9d8', 1.1), dm = stone('#a9a7ad', .8, { side: T.DoubleSide });
  const metric = g => { const a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) / 4, a.getY(i) / 4); return g; };
  const add = (g, m, y = 0) => { const q = new T.Mesh(g, m); q.position.y = y; q.receiveShadow = true; scene.add(q); return q; };
  /** Ставит одну геометрию по кругу разом. */
  const ring = (g, m, n, r, y, { off = 0, skip, turn = PI, s = 1 } = {}) => { const l = []; for (let i = 0; i < n; i++) { const a = (i + off) / n * 2 * PI; if (skip && skip(a, i)) continue; l.push(a); } const q = new T.InstancedMesh(g, m, l.length); l.forEach((a, i) => q.setMatrixAt(i, m4.compose(V(Math.sin(a) * r, y, Math.cos(a) * r), q4.setFromAxisAngle(UP, a + turn), V(s, s, s)))); q.receiveShadow = true; q.computeBoundingSphere(); scene.add(q); return q; };
  const gate = a => Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < .1;
  // пол
  const floor = new T.CircleGeometry(WALL + 3, 96), fu = floor.attributes.uv, fp = floor.attributes.position; for (let i = 0; i < fu.count; i++) fu.setXY(i, fp.getX(i) / 5, fp.getY(i) / 5);
  const fm = new T.MeshStandardMaterial({ map: fc, normalMap: fn, roughness: .72, color: '#bdbbbd' }); fm.normalScale.setScalar(1.1); add(floor, fm).rotation.x = -PI / 2;
  for (const [r, w] of [[4.6, .22], [9.2, .3], [11.2, .16]]) { const g = new T.RingGeometry(r - w / 2, r + w / 2, 96), u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, Math.atan2(p.getY(i), p.getX(i)) * r / 3, Math.hypot(p.getX(i), p.getY(i)) / 3); const q = add(g, stone('#8d8078'), .006); q.rotation.x = -PI / 2; }
  // стена: нижний ярус с большими арками и три галереи
  const W = n => 2 * WALL * Math.tan(PI / n) + .02, G = 24, n2 = 48;
  ring(metric(arch(W(G), 5.2, 2.5, 2.7, 1)), wm, G, WALL, 0, { skip: gate }); ring(metric(hood(2.5, 2.7, .3, .12)), trim, G, WALL - .04, 0, { skip: gate });
  const base = metric(new T.BoxGeometry((W(G) - 2.5) + .1, .5, .3)); { const a = base.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * 8, a.getY(i) * 2); } ring(base, trim, G, WALL - .1, .25, { off: .5 });
  const tiers = [5.6, 9, 12.4]; for (const y of tiers) { ring(metric(arch(W(n2), 3, 1.25, 1.55, .8, .035)), wm, n2, WALL, y); ring(metric(hood(1.25, 1.55, .16, .08)), trim, n2, WALL - .03, y); }
  const corn = (r, y, h, o) => add(lathed([[r + .3, 0], [r - o * .3, 0], [r - o * .3, h * .2], [r - o * .62, h * .42], [r - o * .7, h * .62], [r - o, h * .74], [r - o, h], [r + .3, h]].reverse(), 96, r), trim, y);
  for (const y of [5.2, 8.6, 12, 15.4]) corn(WALL, y, .42, .55);
  // балюстрады
  const bal = lathe([[.075, 0], [.075, .05], [.045, .09], [.085, .24], [.05, .42], [.045, .5], [.075, .56], [.075, .62]], 8); for (const y of tiers) { ring(bal, trim, 192, WALL - .42, y + .02); add(lathed([[WALL - .34, 0], [WALL - .52, 0], [WALL - .54, .05], [WALL - .52, .1], [WALL - .34, .1]].reverse(), 96, WALL), trim, y + .64); }
  // глубина галерей: тёмная стена и тёплые огни
  add(lathed([[WALL + 2.6, 0], [WALL + 2.6, 16]], 72, WALL), Object.assign(dark, { side: T.BackSide }));
  for (const y of tiers) { const g = new T.RingGeometry(WALL - .5, WALL + 2.6, 96), q = add(g, dark.clone(), y - .02); q.material.side = T.DoubleSide; q.rotation.x = -PI / 2; }
  const glowT = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), d = g.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, 'rgba(255,236,190,1)'); d.addColorStop(.1, 'rgba(255,190,100,.85)'); d.addColorStop(.3, 'rgba(255,130,45,.26)'); d.addColorStop(1, 'rgba(255,90,20,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();
  const pts = [], h = i => { const s = Math.sin(i * 91.7) * 4375.5; return s - Math.floor(s); }; tiers.forEach((y, j) => { for (let i = 0; i < n2; i++) if (h(i + j * 50) > .42) { const a = (i + .3 + h(i) * .4) / n2 * 2 * PI, r = WALL + .9; pts.push(Math.sin(a) * r, y + 1.1 + h(i + 7) * .3, Math.cos(a) * r); } }); for (let i = 1; i < G; i++) if (i % 2) { const a = i / G * 2 * PI, r = WALL + 1.6; pts.push(Math.sin(a) * r, 2.5, Math.cos(a) * r); }
  const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); const pm = new T.PointsMaterial({ map: glowT, size: 1.9, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }); scene.add(new T.Points(pg, pm));
  // колонны
  const ch = 13, shaft = [[.98, 0]]; const N = 9; for (let i = 0; i < N; i++) { const a = i / N * ch, b = (i + 1) / N * ch, r = y => .98 - y / ch * .14; shaft.push([r(a) - .04, a + .001], [r(a), a + .05], [r(b), b - .05], [r(b) - .04, b]); }
  const colO = { off: .5 }; ring(lathed(shaft, 32, .95), cm, 8, COL, 1.5, colO).castShadow = true;
  ring(lathed([[0, 1.5], [1.02, 1.5], [1.14, 1.4], [1.18, 1.28], [1.1, 1.18], [1.12, 1.1], [1.3, 1], [1.34, .86], [1.3, .72], [0, .72]].reverse(), 32, 1.2), trim, 8, COL, 0, colO);
  const oct = new T.CylinderGeometry(1.42, 1.52, .74, 8); meters(oct, 3, .3); oct.rotateY(PI / 8); ring(oct, trim, 8, COL, .37, colO);
  ring(lathed([[.84, 0], [.95, .06], [.95, .16], [.86, .22], [.9, .5], [1.08, .85], [1.34, 1.1], [1.4, 1.15], [1.4, 1.3]], 32, 1), trim, 8, COL, 14.4, colO);
  { const s = new T.Shape(); s.moveTo(-.16, 0); s.quadraticCurveTo(-.26, .5, 0, .95); s.quadraticCurveTo(.26, .5, .16, 0); const g = new T.ExtrudeGeometry(s, { depth: .07, bevelEnabled: true, bevelSize: .03, bevelThickness: .04, bevelSegments: 2, curveSegments: 6 }), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setZ(i, p.getZ(i) + .92 + y * y * .5); } g.computeVertexNormals(); metric(g); const l = []; for (let c = 0; c < 8; c++) { const a = (c + .5) / 8 * 2 * PI; for (let j = 0; j < 20; j++) l.push([a, j / 20 * 2 * PI, j % 2]); } const q = new T.InstancedMesh(g, trim, l.length); l.forEach(([a, b, k], i) => q.setMatrixAt(i, m4.compose(V(Math.sin(a) * COL, 14.6 + k * .12, Math.cos(a) * COL), q4.setFromAxisAngle(UP, b), V(1, k ? 1 : .75, 1)))); scene.add(q); }
  const ab = new T.BoxGeometry(2.9, .4, 2.9); meters(ab, .7, .1); ring(ab, trim, 8, COL, 15.9, colO);
  // большие арки, пояс, окна, купол
  const cw = 2 * COL * Math.tan(PI / 8), cut = arch(cw + .02, 5.6, 7.6, .5, 1.5, .08); ring(metric(cut), wm, 8, COL + .75, 16.1); ring(metric(hood(7.6, .5, .5, .16)), trim, 8, COL + .7, 16.1);
  add(meters(new T.RingGeometry(COL, WALL + 2.8, 64), 6, 6), dark, 21.3).rotation.x = PI / 2; add(meters(new T.RingGeometry(COL - .4, WALL + 2.8, 64), 6, 6), dark.clone(), 16.05).rotation.x = PI / 2;
  add(lathed([[WALL + 2.4, 16], [WALL + 2.4, 21.4]], 72, WALL), stone('#8d93a4', 1, { side: T.BackSide, emissive: '#1b2130', emissiveIntensity: .8 }));
  corn(COL + .2, 21.4, .6, .35); const D = 32, dw = 2 * COL * Math.tan(PI / D) + .02; ring(metric(arch(dw, 3.2, 1.2, 2, .7, .035)), wm, D, COL + .1, 22); ring(metric(hood(1.2, 2, .16, .08)), trim, D, COL + .07, 22); corn(COL + .2, 25.1, .5, .5); add(lathed([[COL + 1.6, 22], [COL + 1.6, 25.3]], 48, COL), stone('#4a5a78', 1, { side: T.BackSide, emissive: '#6f8cc4', emissiveIntensity: .32 }));
  const R0 = COL + .1, O = 2.3, cu = [], H = 8.2; for (let i = 0; i <= 28; i++) { const a = i / 28 * Math.acos(O / R0); cu.push([Math.cos(a) * R0, 25.5 + Math.sin(a) * H]); } add(lathed(cu, 96, R0 * .7), dm); { const p = cu.map(([x, y]) => [x, y]), l = [], up = []; for (let k = 0; k < 16; k++) { const a = (k + .5) / 16 * 2 * PI, sx = Math.sin(a), cx = Math.cos(a); const pos = [], idx = [], uv = []; p.forEach(([x, y], i) => { const w = .16 + .1 * x / R0; for (const [s, d] of [[-1, 0], [-.7, .28], [.7, .28], [1, 0]]) { const r = x - d * .75, yy = y - d * .5; pos.push(sx * r + cx * w * s, yy, cx * r - sx * w * s); uv.push(s * .15 + .5, i * .16); } if (i) for (let j = 0; j < 3; j++) { const b = i * 4 + j, c = b - 4; idx.push(c, b, c + 1, b, b + 1, c + 1); } }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); add(g, Object.assign(trim.clone(), { side: T.DoubleSide })); } }
  const ty = cu[cu.length - 1][1]; add(lathed([[O + .5, -.25], [O - .05, -.3], [O - .12, 0], [O - .05, .8], [O + .3, .8]], 64, O), Object.assign(trim.clone(), { side: T.DoubleSide }), ty);
  const sky = new T.MeshBasicMaterial({ color: '#f3f0ff', fog: false }); add(new T.CircleGeometry(O + .1, 48), sky, ty + .75).rotation.x = PI / 2;
  // столб света
  const shaftM = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { k: { value: 1 }, t: { value: 0 } }, vertexShader: 'varying vec3 n,v;varying vec2 u;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}', fragmentShader: 'uniform float k,t;varying vec3 n,v;varying vec2 u;void main(){float f=pow(abs(dot(normalize(n),normalize(v))),1.6),s=.75+.25*sin(u.x*37.+t*.13)*sin(u.x*61.-t*.09);gl_FragColor=vec4(vec3(.80,.86,1.)*f*s*k*mix(.035,.24,pow(u.y,1.4))*smoothstep(0.,.12,u.y),1.);}' });
  for (const [a, b] of [[O - .1, 3.3], [O * .6, 2.1], [O * .3, 1.1]]) { const g = new T.CylinderGeometry(a, b, ty + .5, 64, 1, true); add(g, shaftM, (ty + .5) / 2).receiveShadow = false; }
  const up = new T.PointLight('#aeb8dc', 0, 60, 1.1); up.position.set(0, 19, 0); const warm = new T.PointLight('#ff9a50', 0, 40, 1.2); warm.position.set(0, 9, 0); scene.add(up, warm);
  /** Ступени и алтарь; верх плиты на высоте .98, как у прежнего. */
  const dais = () => {
    const c = (q, sh = true) => { q.castShadow = sh; return q; }; for (const [r, y] of [[3.5, -.02], [3.1, .06], [2.6, .14]]) { c(add(lathed([[r + .02, 0], [r + .02, .03], [r, .05], [r, .0]], 72, r), trim, y)); c(add(lathed([[0, .06], [r - .03, .06], [r, .045], [r + .015, .02], [r, 0], [r, -.1]].reverse(), 72, r), trim, y)); const g = new T.CircleGeometry(r - .02, 72), u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i) / 3.2, p.getY(i) / 3.2); add(g, fm, y + .0615).rotation.x = -PI / 2; }
    const slab = (w, h, d, b) => { const s = new T.Shape([new T.Vector2(-w / 2 + b, -d / 2 + b), new T.Vector2(w / 2 - b, -d / 2 + b), new T.Vector2(w / 2 - b, d / 2 - b), new T.Vector2(-w / 2 + b, d / 2 - b)]), g = new T.ExtrudeGeometry(s, { depth: h - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2 }); g.rotateX(-PI / 2); g.translate(0, b, 0); const a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) / 2.6 + .13, a.getY(i) / 2.6 + .37); return g; };
    const am = stone('#d4d1cf', 1.2), at = stone('#8d8b8c', 1.1, { map: fc, normalMap: fn }), pa = stone('#6d625a', 1);
    c(add(slab(1.86, .1, 1.2, .02), am, .2)); c(add(slab(1.7, .09, 1.06, .025), am, .3)); c(add(slab(1.3, .44, .76, .01), pa, .38)); c(add(slab(1.66, .07, 1.02, .02), am, .775)); c(add(slab(1.76, .14, 1.12, .03), at, .84));
    const put = (g, x, z, a) => { const q = c(add(g, am, .385)); q.position.x = x; q.position.z = z; q.rotation.y = a; }; const pn = (w, o) => metric(arch(w, .4, o, .4 - o / 2 - .06, .09, .012)); for (let i = 0; i < 4; i++) for (const s of [1, -1]) put(pn(.34, .24), (i - 1.5) * .345, s * .45, s > 0 ? 0 : PI); for (let i = 0; i < 2; i++) for (const s of [1, -1]) put(pn(.38, .27), s * .72, (i - .5) * .385, s * PI / 2);
    const post = lathe([[.085, 0], [.085, .05], [.06, .08], [.066, .2], [.06, .32], [.085, .35], [.085, .4]], 16); for (const x of [-.71, .71]) for (const z of [-.44, .44]) put(post, x, z, 0);
  };
  return { wm, dais, step(t, b) { shaftM.uniforms.t.value = t; shaftM.uniforms.k.value = .25 + .75 * b; pm.color.setScalar(b * (.92 + .08 * Math.sin(t * 9))); up.intensity = 130 * (.03 + .97 * b); warm.intensity = 42 * b * b; sky.color.setRGB(.95 * (.3 + .7 * b), .94 * (.3 + .7 * b), 1 * (.35 + .65 * b)); }, stone };
}
