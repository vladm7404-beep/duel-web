// Призванные: на трёх этажах башни стоит герой вне сюжета. Подошёл к нему, и он открыт в меню. Кого уже встретили, приходит от меню списком know.
import { WHO, tex } from './heroes.js';
import { geometry, skinned, crisp } from './skin.js';
import { mocap } from './mocap.js';
import { weapon } from './arms.js';
import { makeHands } from './grip.js';
import { tr } from './words.js';
/** Этаж: тело, имя, оружие в руках. */
export const MEET = { 3: ['gnom', 'Дворф', 'waxe'], 4: ['cele', 'Травница', 'wdag'], 7: ['orkk', 'Орк', 'waxe'], 8: ['cat2', 'Рыжая рысь', 'wdag'], 9: ['dwar', 'Рыжебород', 'waxe'], 11: ['star', 'Странник', 'waxe'], 12: ['naem', 'Наёмник', 'wdag'], 16: ['elfm', 'Лесной эльф', 'wdag'], 17: ['cat1', 'Серебряная рысь', 'wdag'], 18: ['nae2', 'Бродяга', 'wdag'], 21: ['luch', 'Незнакомец', 'wdag'], 22: ['wol1', 'Степной волк', 'waxe'], 26: ['nelf', 'Северный эльф', 'waxe'] };
const known = () => { try { return JSON.parse(window.name).know || []; } catch { return []; } };
export async function makeMeet({ T, FL, scene, chunks, nbr, solids, foes, hero, sparks, flash, tone, msg, tell, puff, V }) {
  const M = MEET[FL]; if (!M || known().includes(M[0])) return null; const [id, name, arm] = M, W = WHO[id], file = W.js || id;
  // место: зал в середине пути, у стены, но не в углу и не на дороге у дверей
  const rough = 'sbckxz~RkjXYyKCFEPOTL$^', dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]], mid = chunks.length * .45; let seat = null, spare = null;
  for (const k of [...chunks].sort((a, b) => Math.abs(chunks.indexOf(a) - mid) - Math.abs(chunks.indexOf(b) - mid))) { if (k.boss || k.cells.length < 24 || chunks.indexOf(k) < 1 || k === chunks.at(-1)) continue; const ok = k.cells.filter(c => c.walk && !c.ramp && !(c.drop > .3) && !c.tree && !c.en && !c.ex && !c.hid && !rough.includes(c.c) && !(k.entry || []).some(e => Math.hypot(e.x - c.x, e.z - c.z) < 4) && !(k.exit || []).some(e => Math.hypot(e.x - c.x, e.z - c.z) < 4) && !solids.some(s => Math.abs(s.y - c.y) < 2 && Math.hypot(s.x - c.x, s.z - c.z) < s.r + .8) && dirs.every(([a, b]) => { const o = nbr(c, a, b); return !o?.walk || Math.abs(o.y - c.y) < .2; })), wall = ok.filter(c => [[-1, 0], [0, -1]].filter(([a, b]) => !nbr(c, a, b)?.walk).length === 1 && [1, 2, 3].every(i => { let o = c; for (let j = 0; j < i; j++) o = o && nbr(o, 1, 0); let e = c; for (let j = 0; j < i; j++) e = e && nbr(e, 0, 1); return o?.walk && e?.walk; })); seat = wall[(wall.length * .5) | 0]; spare ||= ok[ok.length >> 1]; if (seat) break; }
  seat ||= spare;
  if (!seat) return null;
  const [B, c, m, n, tool] = await Promise.all([import(`./${file}.js`), tex(file + '_c', 1), tex(file + '_m'), tex(file + '_n'), weapon(arm)]), mat = crisp(new T.MeshStandardMaterial({ map: c, metalnessMap: m, roughnessMap: m, normalMap: n, metalness: W.metal, roughness: 1 })); mat.color.setScalar(W.bright);
  const g = new T.Group(), q = skinned(geometry(B), B.BONES, mat), by = q.by; q.m.scale.setScalar(W.s); q.m.position.y = W.foot * W.s; q.m.castShadow = true; g.add(q.m); g.position.set(seat.x, seat.y, seat.z); scene.add(g);
  const pose = mocap(by, B.BONES, { scale: W.s, real: 1 }), HN = makeHands(by, B.BONES, id), kind = arm === 'waxe' ? 'shaft' : 'knife'; HN.fit('R', tool, kind); HN.curl('R', HN.squeeze(kind)); HN.curl('L', .35);
  const face = Math.atan2(...(d => d ? [-d[0], -d[1]] : [0, 1])(dirs.find(([a, b]) => !nbr(seat, a, b)?.walk))), f = { s: 'calm', calm: 1, age: 0, f: face, t: 0 }, body = { x: seat.x, z: seat.z, y: seat.y, r: .45, h: 1.8 }; solids.push(body); g.rotation.y = face;
  // имя над головой и золотой круг у ног: видно, что это не враг
  const cv = document.createElement('canvas'); cv.width = 384; cv.height = 72; const x = cv.getContext('2d'); x.font = '900 46px Montserrat,system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 10; x.strokeStyle = '#0b0708'; x.strokeText(tr(name), 192, 38); x.fillStyle = '#ffd45e'; x.fillText(tr(name), 192, 38); const ct = new T.CanvasTexture(cv); ct.colorSpace = T.SRGBColorSpace;
  const tag = new T.Sprite(new T.SpriteMaterial({ map: ct, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false })); tag.scale.set(2.2, .41, 1); tag.position.y = 2.2 * W.s + .15; tag.renderOrder = 20; const ring = new T.Mesh(new T.RingGeometry(.58, .68, 40), new T.MeshBasicMaterial({ color: '#ffd45e', transparent: true, opacity: .8, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = .05;
  const halo = new T.Sprite(new T.SpriteMaterial({ map: puff, color: '#ffc65a', transparent: true, opacity: .16, blending: T.AdditiveBlending, depthWrite: false })); halo.scale.setScalar(3.2); halo.position.y = 1; g.add(tag, ring, halo); g.userData.pad = 4; let on = 0, done = false;
  return { id, seat, get done() { return done; }, step(dt) { if (done) return; const p = hero(), d = Math.hypot(p.x - seat.x, p.z - seat.z), near = Math.abs(p.y - seat.y) < 1.6 && d < 3; f.age += dt; if (d > 30) return;
    if (!on && near && !p.dead && !foes.some(e => e.on && Math.hypot(e.x - p.x, e.z - p.z) < 9)) { on = .001; f.talk = 1; msg(tr('Теперь с вами') + ': ' + tr(name), 4200); tell({ met: id }); [523, 659, 784, 1046].forEach((h, i) => setTimeout(() => tone(h, h, .5, .16, 'triangle'), i * 110)); flash.color.set('#ffd45e'); flash.position.set(seat.x, seat.y + 1.5, seat.z); flash.intensity = 50; sparks(V(seat.x, seat.y + 1.1, seat.z), 26, 5, [1.6, 1.15, .4]); }
    if (d < 7) f.f += Math.atan2(Math.sin(Math.atan2(p.x - seat.x, p.z - seat.z) - f.f), Math.cos(Math.atan2(p.x - seat.x, p.z - seat.z) - f.f)) * (1 - Math.exp(-5 * dt)); g.rotation.y = f.f; pose(f, dt, 0); ring.material.opacity = .55 + .3 * Math.sin(f.age * 3);
    if (on) { on += dt; if (on > 4.4) { done = true; g.visible = false; body.r = -9; sparks(V(seat.x, seat.y + 1, seat.z), 34, 6, [1.6, 1.15, .4]); flash.color.set('#ffd45e'); flash.position.set(seat.x, seat.y + 1.5, seat.z); flash.intensity = 60; } } } };
}
