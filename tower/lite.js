// Облегчение для телефона: рисуем только то, что в кадре, и берём уменьшенные картинки.
import * as T from './three.module.min.js';
/** Телефон или планшет; #lite в адресе включает это на компьютере. */
export const LITE = !window.hold && matchMedia('(pointer:coarse)').matches || /lite/.test(location.hash);
if (LITE) { const load = T.TextureLoader.prototype.load; T.TextureLoader.prototype.load = function (url, ok, prog, bad) { const m = /^\.\/(.+)\.jpg$/.exec(url); return m ? load.call(this, `./s/${m[1]}.jpg`, ok, prog, () => load.call(this, url, ok, prog, bad)) : load.call(this, url, ok, prog, bad); }; }
/** Перед каждым кадром оставляет у размноженных моделей только видимые копии, после кадра всё возвращает. Тех, кто бросает тень, берём с запасом. */
export function cull(scene, { min = 2500, pad = 4 } = {}) {
  const L = [], K = [], hp = new T.Vector3(), fr = new T.Frustum(), pv = new T.Matrix4(), W = new T.Matrix4(), s = new T.Sphere();
  const add = m => { const g = m.geometry, n = m.count, tri = (g.index ? g.index.count : g.attributes.position.count) / 3 * n; if (n < 3 || tri < min || m.material.userData.byId) return; if (!g.boundingSphere) g.computeBoundingSphere(); m.frustumCulled = false;
    const dyn = (a, k) => { const b = new T.InstancedBufferAttribute(new Float32Array(a.array.length), k); b.setUsage(T.DynamicDrawUsage); return b; }; L.push({ m, n, M: m.instanceMatrix, C: m.instanceColor, M2: dyn(m.instanceMatrix, 16), C2: m.instanceColor && dyn(m.instanceColor, 3), ids: new Int32Array(n).fill(-1), k: -1, v: -1, on: false }); };
  scene.traverse(m => { if (m.isInstancedMesh) add(m); }); const far = () => { K.length = 0; for (const g of scene.children) { if (!g.visible || !g.isGroup) continue; const m = g.children.find(q => q.isSkinnedMesh); if (!m || !m.visible) continue; hp.setFromMatrixPosition(g.matrixWorld); hp.y += 1; for (let j = 0; j < 4; j++) if (fr.planes[j].distanceToPoint(hp) < -(2.2 + pad * .6)) { m.visible = false; K.push(m); break; } } };
  scene.onBeforeRender = (r, sc, cam) => { fr.setFromProjectionMatrix(pv.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const P = fr.planes; far();
    for (const q of L) { const { m, n, M, M2, C, C2, ids } = q; if (!m.visible || m.count !== n) continue; const a = M.array, b = M2.array, c = m.geometry.boundingSphere, e = m.matrixWorld; let k = 0, same = q.v === M.version;
      for (let i = 0; i < n; i++) { W.fromArray(a, i * 16); if (!W.elements[0] && !W.elements[2] && !W.elements[1]) continue; s.copy(c).applyMatrix4(W).applyMatrix4(e); const R = s.radius + (m.castShadow ? pad : 0); let ok = true; for (let j = 0; j < 6; j++) if (P[j].distanceToPoint(s.center) < -R) { ok = false; break; } if (!ok) continue; if (ids[k] !== i) { ids[k] = i; same = false; } k++; }
      if (!same || k !== q.k) { for (let j = 0; j < k; j++) { const i = ids[j] * 16; for (let z = 0; z < 16; z++) b[j * 16 + z] = a[i + z]; if (C2) for (let z = 0; z < 3; z++) C2.array[j * 3 + z] = C.array[ids[j] * 3 + z]; } if (k) { M2.clearUpdateRanges(); M2.addUpdateRange(0, k * 16); M2.needsUpdate = true; if (C2) { C2.clearUpdateRanges(); C2.addUpdateRange(0, k * 3); C2.needsUpdate = true; } } q.k = k; q.v = M.version; }
      m.instanceMatrix = M2; if (C2) m.instanceColor = C2; m.count = k; q.on = true; } };
  scene.onAfterRender = () => { for (const m of K) m.visible = true; K.length = 0; for (const q of L) if (q.on) { q.m.instanceMatrix = q.M; q.m.instanceColor = q.C; q.m.count = q.n; q.on = false; } };
}
