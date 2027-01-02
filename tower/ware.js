// Вещь на шторке магазина: крутится сама, пальцем её можно повернуть в любую сторону.
import * as T from './three.module.min.js';
import { model, fine } from './waremodel.js?7cc6ffff';
import { studio, fineOK } from './hdlight.js?7cc6ffff';
import { ware } from './wares.js?7cc6ffff';
const cv = document.getElementById('c'), wait = document.getElementById('wait'), gl = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: !!window.keepPic }), scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .1, 20), spin = new T.Group(), slow = matchMedia('(prefers-reduced-motion: reduce)').matches;
gl.outputColorSpace = T.SRGBColorSpace; gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = 1.15; gl.setClearColor(0, 0); scene.add(spin, new T.HemisphereLight('#cfd8ff', '#40302a', .7)); cam.position.z = 3;
for (const [x, y, z, c, i] of [[2, 3, 4, '#fff0dd', 2.6], [-3, 1, 2, '#8fb0ff', 1.2], [0, 2, -3, '#ff9a70', 2.4]]) { const l = new T.DirectionalLight(c, i); l.position.set(x, y, z); scene.add(l); }
studio(gl, scene, 1.15, '#a8b8ff');
const kept = new Map(); let high = 1, wide = 1, now = null, ask = 0, vy = .6, hold = null, last = 0;
function size() { const w = innerWidth, h = innerHeight; if (!w || !h) return; gl.setPixelRatio(Math.min(devicePixelRatio || 1, 3)); gl.setSize(w, h, false); cam.aspect = w / h; const k = Math.tan(13 * Math.PI / 180) * 2; cam.position.z = .18 + Math.max(high / k, wide / k / cam.aspect) * 1.1; cam.updateProjectionMatrix(); } addEventListener('resize', size); size();
const HD = new Map();
/** Ставит вещь на место: клинок с наклоном, кадр ровно по размеру. */
function stand(m, k, keep) { spin.clear(); spin.add(m); m.rotation.z = ware(k)?.s === 'hand' ? -.5 : 0; const a = spin.rotation.clone(); spin.rotation.set(0, 0, 0); const s = new T.Box3().setFromObject(m, true).getSize(new T.Vector3()); spin.rotation.copy(a); high = s.y; wide = Math.hypot(s.x, s.z) * .94; size(); if (!keep) { spin.rotation.set(.1, -.45, 0); vy = slow ? 0 : .6; } }
/** Сразу лёгкая модель, за ней подробная: она тяжелее и приезжает через секунду-другую. */
async function show(k) { const id = ++ask; cv.classList.remove('on'); wait.classList.remove('off'); let m = HD.get(k) || kept.get(k); const ready = !!HD.get(k); if (!m) { m = await model(k); kept.set(k, m); } if (id !== ask) return; if (kept.size > 6) { const [o] = kept.keys(); if (o !== k) kept.delete(o); } stand(m, k); now = k; cv.classList.add('on'); wait.classList.add('off'); window.shown = k; if (parent !== window) parent.postMessage({ seen: k }, '*'); if (ready || !fineOK()) { window.fine = k; return; }
  let f = null; try { f = await fine(k); } catch (e) { console.warn('подробная модель', k, e); } if (f) { HD.set(k, f); if (HD.size > 3) { const [o] = HD.keys(); if (o !== k) { HD.get(o).userData.drop(); HD.delete(o); } } if (id === ask) { gl.compile(f, cam, scene); stand(f, k, true); } } if (id === ask) window.fine = k; }
addEventListener('message', e => { if (e.source === parent && typeof e.data?.ware === 'string') show(e.data.ware).catch(x => console.error(x)); });
cv.onpointerdown = e => { hold = { x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); }; cv.onpointermove = e => { if (!hold) return; const dx = e.clientX - hold.x, dy = e.clientY - hold.y; spin.rotation.y += dx * .011; spin.rotation.x = Math.max(-1.3, Math.min(1.3, spin.rotation.x + dy * .009)); vy = Math.max(-5, Math.min(5, dx * .5)); hold.x = e.clientX; hold.y = e.clientY; }; cv.onpointerup = cv.onpointercancel = () => hold = null;
function frame(t) { requestAnimationFrame(frame); const dt = Math.min(.05, (t - last) / 1000); last = t; if (!now || document.hidden) return; if (!hold) { const base = slow ? 0 : .6; vy += (base - vy) * (1 - Math.exp(-dt * 2)); spin.rotation.y += vy * dt; spin.rotation.x += (.1 - spin.rotation.x) * (1 - Math.exp(-dt * 1.2)); } gl.render(scene, cam); }
requestAnimationFrame(frame); window.viewer = { hd: true, show, gl, scene, cam, spin }; if (location.hash) show(location.hash.slice(1));
