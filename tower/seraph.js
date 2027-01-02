// Крылатая стража десятого этажа: прежний Азраэль в малом росте. Мечник бьёт сериями, глашатай держится сзади и бросает сгустки.
import * as T from './three.module.min.js';
import { geometry, skinned, plain, textures } from './skin.js?7cc6ffff';
export const SERAPH = ['seraph', 'herald'];
/** Модель без плечевых костей, а снятым движениям они нужны: добавляем их между грудью и руками. */
const withShoulders = B => { const L = B.map(b => [...b]), n = L.length, at = k => L.findIndex(b => b[0] === k); for (const [i, S] of ['R', 'L'].entries()) { const a = L[at('arm' + S)]; L.push(['sh' + S, at('chest'), [...a[2]]]); a[1] = n + i; } return L; };
export async function loadSeraph() { const [M, W, mat, steel] = await Promise.all([import('./shade.js'), import('./sword.js'), textures('azrael', .3, 2.6), textures('sword', .4, 1.5)]); mat.emissive.set('#2a1450'); mat.emissiveIntensity = .5; steel.emissive.set('#8a3cff'); steel.emissiveMap = steel.map; steel.emissiveIntensity = 1.2; return { geo: geometry(M), B: withShoulders(M.BONES), mat, W, steel }; }
export function seraphModels({ mods, scene, puff }) { const m = mods.seraph; if (!m) return {}; const S = 1.02, FOOT = .93; let blade = null, dim = null;
  const make = caster => () => { const mt = caster ? (dim ??= (() => { const q = m.mat.clone(); q.color.set('#b9a4ff').multiplyScalar(2.2); q.emissive.set('#5a2ad0'); q.emissiveIntensity = .13; return q; })()) : m.mat, g = new T.Group(), q = skinned(m.geo, m.B, mt), by = q.by; g.visible = false; q.m.scale.setScalar(S); q.m.position.y = FOOT * S; g.add(q.m); scene.add(g); g.userData.rig = { by, B: m.B, s: S };
    const at0 = k => m.B.find(b => b[0] === k)[2], h = new T.Group(), a = at0('handR'), f = at0('foreR'); h.position.set(a[0] - f[0] - .012, a[1] - f[1] - .05, a[2] - f[2] + .02);
    if (!caster) { const w = blade ? blade.clone() : blade = plain(m.W, m.steel); w.scale.setScalar(.6); w.rotation.set(.25, 0, 0); h.add(w); by.foreR.add(h); }
    const orb = caster ? new T.Sprite(new T.SpriteMaterial({ map: puff, color: '#a06aff', opacity: .8, blending: T.AdditiveBlending, depthWrite: false })) : null; if (orb) { orb.position.copy(h.position); by.foreR.add(orb); }
    return { g, sc: 1, b: by.chest, legs: [by.legR, by.legL], R: by.armR, L: by.armL, extra(f, dt) { const act = f.s === 'wind' || f.s === 'act' || f.s === 'coil' ? 1 : 0; f.wg = (f.wg || 0) + (act - (f.wg || 0)) * Math.min(1, dt * 7); const o = .12 + f.wg * .8, A = .95 - o * 1.2, B = .4 - o * .5, C = .55 - o * .75, D = .75 - o * .85, t = f.age || 0; // крылья: в покое сложены, перед ударом раскрываются
      for (const [K, z] of [['L', 1], ['R', -1]]) for (const w of [1, 2, 3]) { const u = Math.sin(t * 1.7 - w * .5) * .05; by['w' + w + K].rotation.set(0, z * (A + u), -z * (B + w * .02 - f.wg * .12 * Math.sin(t * 9))); by['w' + w + K + 'o'].rotation.set(0, z * C, -z * (D + u)); } if (orb) orb.scale.setScalar(.35 + f.wg * .55 + Math.sin((f.age || 0) * 6) * .04); } }; };
  return { seraph: make(false), herald: make(true) }; }
export const seraphHow = { seraph: () => ({}), herald: () => ({ legs: true }) };
