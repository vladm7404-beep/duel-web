// Бережливая отрисовка: в игре фигуры мелкие, поэтому рисуются с меньшим числом треугольников, тени с ещё меньшим, а то, что за краем экрана, не рисуется совсем.
import * as T from './three.module.min.js';
/** Дописывает к списку треугольников два запасных: вид в игре и тень. Не загрузится: останется подробная модель. */
export async function thin(name, geo) { try { const { N, IX } = await import(`./lo_${name}.js`), s = atob(IX), b = new Uint8Array(s.length); for (let i = 0; i < b.length; i++) b[i] = s.charCodeAt(i);
  const a = geo.index.array, lo = new a.constructor(b.buffer), all = new a.constructor(a.length + lo.length); if (lo.length !== (N[0] + N[1]) * 3) return geo; all.set(a); all.set(lo, a.length); geo.setIndex(new T.BufferAttribute(all, 1)); geo.userData.lod = [a.length, N[0] * 3, N[1] * 3]; geo.setDrawRange(0, a.length); } catch (e) { console.warn('облегчённая модель', name, e); } return geo; }
const box = new T.Box3(), ball = new T.Sphere(), size = g => { let sk = false; g.traverse(m => { sk ||= m.isSkinnedMesh; }); if (sk) return 5.5; g.updateWorldMatrix(true, true); box.setFromObject(g).getBoundingSphere(ball); return Math.min(30, (ball.radius > 0 ? ball.radius : 1) + ball.center.distanceTo(own.setFromMatrixPosition(g.matrixWorld)) + 2.5); };
const eye = new T.Vector3(), own = new T.Vector3();
let NEAR = 11; export const nearer = v => { NEAR = v; };
/** Перед каждым рисованием выбирает нужный список: вблизи подробный, в игре средний, для тени самый простой. */
export function slim(m) { const g = m.geometry, L = g.userData.lod; if (!L) return m; const [full, mid, low] = L;
  m.onBeforeRender = (r, s, cam) => { eye.setFromMatrixPosition(cam.matrixWorld); own.setFromMatrixPosition(m.matrixWorld); eye.distanceTo(own) < NEAR ? g.setDrawRange(0, full) : g.setDrawRange(full, mid); };
  m.onBeforeShadow = () => g.setDrawRange(full + mid, low); m.onAfterRender = m.onAfterShadow = () => g.setDrawRange(0, full); return m; }
/** Прячет на время кадра всё далёкое: врагов и вещи за краем экрана (с запасом на тень). skip: группы залов, ими ведает сам этаж. */
export function thrift({ scene, cam, skip, moon, sun = null, far = 0 }) { const fr = new T.Frustum(), pv = new T.Matrix4(), hid = [], hp = new T.Vector3(); let n = 0, sunT = 0; moon.shadow.autoUpdate = false; if (sun) sun.shadow.autoUpdate = false;
  return { before() { fr.setFromProjectionMatrix(pv.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); hid.length = 0; if (moon.castShadow && (n++ % 2 === 0 || !moon.shadow.map)) moon.shadow.needsUpdate = true; if (sun?.castShadow && (sunT++ % 2 === 0 || !sun.shadow.map)) sun.shadow.needsUpdate = true;
      for (const g of scene.children) { if (!g.visible || g.isLight || g.isPoints || g.isInstancedMesh || !(g.isGroup || g.isMesh) || skip.has(g)) continue; const p = g.position; if (!p.x && !p.z) continue; hp.set(p.x, p.y + 1, p.z); const pad = g.userData.pad ??= size(g); if (far && pad < 9 && Math.hypot(p.x - cam.position.x, p.z - cam.position.z) > (pad < 3.6 ? 24 : far)) { g.visible = false; hid.push(g); continue; } for (let j = 0; j < 4; j++) if (fr.planes[j].distanceToPoint(hp) < -pad) { g.visible = false; hid.push(g); break; } } return hid.length; },
    after() { for (const g of hid) g.visible = true; } }; }
