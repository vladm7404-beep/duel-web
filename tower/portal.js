// Портал на выходе с этажа: рогатая арка из общей галереи (CC0). Трещины и вихрь светятся цветом этажа.
import * as T from './three.module.min.js';
import { geometry } from './skin.js?7cc6ffff';
import { loadKit } from './kit.js?7cc6ffff';
const S = 3.3;
// другие порталы: высота, середина круга, его полуоси и глубина (в долях высоты), яркость, свой цвет вихря
const KIND = { pfir: { h: 6, y: .47, a: .19, b: .27, z: 0, k: 1.7, c: '#ff8a2c' }, paby: { h: 6.6, y: .42, a: .175, b: .28, z: -.17, k: 1.5, c: '#ff2a34' }, prif: { h: 5.4, y: .42, a: .17, b: .24, z: -.36, k: 1.8, c: '#ff2a48' } }, WHERE = { 6: 'pfir', 8: 'prif', 10: 'paby', 14: 'prif', 15: 'paby', 30: 'paby', 35: 'paby', 40: 'paby', 41: 'prif', 42: 'prif', 43: 'prif', 44: 'prif', 45: 'paby', 46: 'pfir', 47: 'prif', 48: 'prif', 49: 'prif', 50: 'paby' };
async function other(FL) { const n = WHERE[FL], D = KIND[n]; if (!D) return null; const M = {}, K = await loadKit(M, { [n]: [D.k, '#ffffff', 1] }); if (!K[n]) return null; const { g, m } = K[n];
  const dz = FL === 15 ? 1.6 : 0, f = p => { const q = new T.Mesh(g, m); q.scale.setScalar(D.h); q.position.set(0, -2.48, dz); q.castShadow = q.receiveShadow = true; p.add(q); p.arch = m; return q; };
  f.fit = p => { for (const s of [p.core, ...p.sp]) { s.geometry.scale(D.a * D.h / 1.5, D.b * D.h / 1.5, 1); s.position.y = D.y * D.h - 2.48; s.position.z += D.z * D.h + .06 + dz; if (s !== p.sp[1]) s.material.color.set(D.c); } }; return f; }
/** Отдаёт функцию, которая ставит арку в группу p (её начало в середине круга), или null, если модель не загрузилась. */
export async function loadPortal(fx, FL) { try { const o = await other(FL); if (o) return o; const L = new T.TextureLoader(), t = async (n, c) => { const x = await L.loadAsync(`./gport_${n}.jpg`); x.flipY = false; x.anisotropy = 8; if (c) x.colorSpace = T.SRGBColorSpace; return x; }, [B, c, n, m, e] = await Promise.all([import('./gport.js'), t('c', 1), t('n'), t('m'), t('e')]);
  const g = geometry(B); g.deleteAttribute('skinIndex'); g.deleteAttribute('skinWeight'); const mat = new T.MeshStandardMaterial({ map: c, normalMap: n, roughnessMap: m, metalness: 0, roughness: 1.15, normalScale: new T.Vector2(.75, .75), emissiveMap: e, emissive: new T.Color(fx), emissiveIntensity: 1.1 }); mat.color.setScalar(3.1);
  return p => { const q = new T.Mesh(g, mat); q.scale.setScalar(S); q.position.set(0, -.03 * S, .1); q.castShadow = q.receiveShadow = true; p.add(q); p.arch = mat; return q; }; } catch (e) { console.warn('портал', e); return null; } }
