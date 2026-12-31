// Портал на выходе с этажа: рогатая арка из общей галереи (CC0). Трещины и вихрь светятся цветом этажа.
import * as T from './three.module.min.js';
import { geometry } from './skin.js';
const S = 3.3;
/** Отдаёт функцию, которая ставит арку в группу p (её начало в середине круга), или null, если модель не загрузилась. */
export async function loadPortal(fx) { try { const L = new T.TextureLoader(), t = async (n, c) => { const x = await L.loadAsync(`./gport_${n}.jpg`); x.flipY = false; x.anisotropy = 8; if (c) x.colorSpace = T.SRGBColorSpace; return x; }, [B, c, n, m, e] = await Promise.all([import('./gport.js'), t('c', 1), t('n'), t('m'), t('e')]);
  const g = geometry(B); g.deleteAttribute('skinIndex'); g.deleteAttribute('skinWeight'); const mat = new T.MeshStandardMaterial({ map: c, normalMap: n, roughnessMap: m, metalness: 0, roughness: 1.15, normalScale: new T.Vector2(.75, .75), emissiveMap: e, emissive: new T.Color(fx), emissiveIntensity: 1.1 }); mat.color.setScalar(3.1);
  return p => { const q = new T.Mesh(g, mat); q.scale.setScalar(S); q.position.set(0, -.03 * S, .1); q.castShadow = q.receiveShadow = true; p.add(q); p.arch = mat; return q; }; } catch (e) { console.warn('портал', e); return null; } }
