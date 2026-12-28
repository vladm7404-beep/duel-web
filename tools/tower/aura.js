// Кровавая аура Эллы: алый контур бьётся как сердце, край фигуры тлеет, за клинками тянется след. Чем она слабее, тем ярче горит.
import * as T from './three.module.min.js';
const V = () => new T.Vector3(), clamp = x => Math.max(0, Math.min(1, x));
const VS = `#include <common>
#include <skinning_pars_vertex>
uniform float w,t,fl;varying vec3 vn,vv;varying float vy,vq;
void main(){
#include <beginnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <begin_vertex>
#include <skinning_vertex>
vec3 q=transformed;float a=sin(q.x*13.+t*2.1)+sin(q.z*15.-t*1.7),b=.5+.5*sin(q.y*17.-t*7.+a*1.6);vq=b;vy=q.y;
vec3 nn=normalize(objectNormal);transformed+=nn*w*(.55+.6*b);transformed.y+=fl*w*b*b*max(0.,.35+nn.y+.5*abs(nn.x));
vec4 p=modelViewMatrix*vec4(transformed,1.);vn=normalize(normalMatrix*nn);vv=normalize(-p.xyz);gl_Position=projectionMatrix*p;vec4 bk=projectionMatrix*vec4(p.xy,p.z-.4,1.);gl_Position.z=bk.z/bk.w*gl_Position.w;}`;
const FS = `uniform vec3 c;uniform float k;varying vec3 vn,vv;varying float vy,vq;
void main(){float e=abs(dot(normalize(vn),normalize(vv)));float a=min(1.,pow(e,1.8)*k*(.35+.85*vq));gl_FragColor=vec4(mix(c*.62,c+vec3(.0,.09,.05),a*vq)*a,a*.7);}`;
/** Лёгкая копия тела для свечения: вершины сливаются по клеткам в 2,5 см, нормали усредняются, швов нет. */
function light(g, cell = .025) { const P = g.attributes.position, N = g.attributes.normal, J = g.attributes.skinIndex, W = g.attributes.skinWeight, ix = g.index.array, map = new Map(), to = new Uint32Array(P.count), p = [], n = [], j = [], w = []; for (let i = 0; i < P.count; i++) { const k = Math.round(P.getX(i) / cell) * 4e6 + Math.round(P.getY(i) / cell) * 2e3 + Math.round(P.getZ(i) / cell); let q = map.get(k); if (q === undefined) { q = p.length / 3; map.set(k, q); p.push(P.getX(i), P.getY(i), P.getZ(i)); n.push(0, 0, 0); for (let e = 0; e < 4; e++) { j.push(J.getComponent(i, e)); w.push(W.getComponent(i, e)); } } n[q * 3] += N.getX(i); n[q * 3 + 1] += N.getY(i); n[q * 3 + 2] += N.getZ(i); to[i] = q; }
  const out = [], seen = new Set(); for (let i = 0; i < ix.length; i += 3) { const a = to[ix[i]], b = to[ix[i + 1]], c = to[ix[i + 2]]; if (a === b || b === c || a === c) continue; const m = Math.min(a, b, c), k = m + '_' + (a === m ? b + '_' + c : b === m ? c + '_' + a : a + '_' + b); if (seen.has(k)) continue; seen.add(k); out.push(a, b, c); } const r = new T.BufferGeometry(); r.setAttribute('position', new T.Float32BufferAttribute(p, 3)); r.setAttribute('normal', new T.Float32BufferAttribute(n.map(x => x || 1e-4), 3)); r.setAttribute('skinIndex', new T.Uint16BufferAttribute(j, 4)); r.setAttribute('skinWeight', new T.Float32BufferAttribute(w, 4)); r.setIndex(out); return r; }
/** mesh тело, mat его материал, blades клинки, tip остриё в осях клинка, wide толщина свечения. */
export function makeAura({ mesh, mat, blades, tip, col = '#ff1626', wide = .07 }) {
  const body = light(mesh.geometry), C = new T.Color(col), rim = { value: new T.Color(0, 0, 0) }, shells = [[wide * .75, 2.1, .7], [wide * 1.9, 1, 1.5]].map(([w, o, fl]) => { const m = new T.SkinnedMesh(body, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.BackSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { w: { value: w }, t: { value: 0 }, fl: { value: fl }, k: { value: 0 }, c: { value: C } }, vertexShader: VS, fragmentShader: FS })); m.position.copy(mesh.position); m.scale.copy(mesh.scale); m.bind(mesh.skeleton, mesh.bindMatrix); m.frustumCulled = false; m.renderOrder = 3; m.userData.o = o; mesh.parent.add(m); return m; });
  const was = mat.onBeforeCompile; mat.onBeforeCompile = q => { was(q); q.uniforms.auR = rim; q.fragmentShader = q.fragmentShader.replace('void main() {', 'uniform vec3 auR;\nvoid main() {').replace('#include <opaque_fragment>', 'outgoingLight += auR * pow(1. - saturate(dot(nonPerturbedNormal, normalize(vViewPosition))), 2.8);\n#include <opaque_fragment>'); }; mat.customProgramCacheKey = () => 'crisp-aura'; mat.needsUpdate = true;
  // следы клинков: лента из последних положений лезвия
  const N = 22, LIFE = .22, trail = blades.map(b => { const g = new T.BufferGeometry(), p = new Float32Array(N * 6), c = new Float32Array(N * 8), ix = []; g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('color', new T.BufferAttribute(c, 4)); for (let i = 1; i < N; i++) { const k = i * 2; ix.push(k - 2, k - 1, k, k - 1, k + 1, k); } g.setIndex(ix); const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false, toneMapped: false })); m.frustumCulled = false; m.renderOrder = 4; return { b, m, p, c, h: [], last: null }; });
  const root = tip.clone().multiplyScalar(.5), blade = []; blades[0].traverse(o => { if (o.isMesh && o.material.emissiveIntensity !== undefined) blade.push([o.material, o.material.emissiveIntensity]); }); let ph = 0, t = 0, lvl = 0; const c0 = V(), c1 = V(), d1 = V();
  const A = { tris: body.index.count / 3, trails: trail.map(q => q.m), col: C, level: 0, beat: 0,
    /** wound 0 цела, 1 при смерти; on горит ли; off клинки, которых нет в руке. */
    step(dt, wound = 0, on = true, off = []) { t += dt; mesh.skeleton.bones[0].getWorldPosition(c1); d1.copy(c1).sub(c0); c0.copy(c1); ph = (ph + dt * (1.05 + 1.25 * wound)) % 1; const beat = A.beat = Math.exp(-(((ph - .1) / .075) ** 2)) + .65 * Math.exp(-(((ph - .34) / .085) ** 2)); lvl += ((on ? .2 + .8 * wound ** 1.2 : 0) - lvl) * (1 - Math.exp(-5 * dt)); const k = A.level = lvl * (.72 + .55 * beat);
      for (const m of shells) { m.visible = k > .01; m.material.uniforms.t.value = t; m.material.uniforms.k.value = k * m.userData.o; } rim.value.copy(C).multiplyScalar(k * .5); for (const [m, e] of blade) m.emissiveIntensity = e * (.8 + 1.1 * k);
      trail.forEach((q, i) => { for (const h of q.h) h.a += dt; while (q.h.length && q.h.at(-1).a > LIFE) q.h.pop(); if (off[i] || !on) q.last = null; else { q.b.updateWorldMatrix(true, false); const x = q.b.localToWorld(tip.clone()), y = q.b.localToWorld(root.clone()), v = q.last ? x.clone().sub(d1).distanceTo(q.last) / Math.max(dt, .004) : 0; q.last = x.clone(); q.h.unshift({ x, y, a: 0, k: clamp((v - 2.6) / 5) }); if (q.h.length > N) q.h.length = N; }
        const g = q.m.geometry; for (let j = 0; j < N; j++) { const h = q.h[Math.min(j, q.h.length - 1)]; if (!h) break; q.p.set([h.x.x, h.x.y, h.x.z, h.y.x, h.y.y, h.y.z], j * 6); const u = j < q.h.length ? h.k * (1 - h.a / LIFE) ** 1.4 * (.8 + .4 * k) : 0; q.c.set([1, .05, .09, u, .5, .01, .03, 0], j * 8); } q.m.visible = q.h.length > 1; g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true; }); return k; },
    /** Случайная точка на теле, в мире. */
    spot(v = V()) { const B = mesh.skeleton.bones; return B[Math.random() * Math.min(B.length, 15) | 0].getWorldPosition(v).add(new T.Vector3((Math.random() - .5) * .22, (Math.random() - .3) * .22, (Math.random() - .5) * .22)); },
    /** Обрыв следа: герой начал сценку заново. */
    cut() { for (const q of trail) { q.h.length = 0; q.last = null; } },
    drop() { body.dispose(); for (const m of shells) { m.parent?.remove(m); m.material.dispose(); } for (const q of trail) { q.m.parent?.remove(q.m); q.m.geometry.dispose(); q.m.material.dispose(); } } }; return A; }
