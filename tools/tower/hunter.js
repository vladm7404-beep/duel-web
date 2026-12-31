// Валькрис, палач администрации: своего этажа нет, приходит по приказу посреди любого. Молчит всегда.
import * as T from './three.module.min.js';
/** Приёмы: исчезновение, метка смерти, теневой рывок, последний приказ. g: вещи из боя. */
export function makeHunter(g) {
  const { V, R, scene, dust, sparks, S, H0, sees, act, hurtHero, msg, bars } = g, RED = [1, .16, .2];
  // знак метки над героем
  const c = document.createElement('canvas'); c.width = c.height = 128; { const q = c.getContext('2d'); q.strokeStyle = '#ff3040'; q.lineWidth = 7; q.shadowColor = '#ff1024'; q.shadowBlur = 16; q.beginPath(); q.arc(64, 64, 42, 0, 7); q.stroke(); q.beginPath(); for (const [x, y] of [[64, 8], [64, 38], [64, 90], [64, 120], [8, 64], [38, 64], [90, 64], [120, 64]]) (y === 8 || y === 90 || x === 8 || x === 90) ? q.moveTo(x, y) : q.lineTo(x, y); q.stroke(); q.fillStyle = '#ff3040'; q.beginPath(); q.moveTo(64, 46); q.lineTo(76, 64); q.lineTo(64, 84); q.lineTo(52, 64); q.fill(); }
  const sign = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), transparent: true, depthTest: false, depthWrite: false })); sign.visible = false; scene.add(sign);
  let mark = 0, came = 0;
  const smokeAt = (f, n = 14) => { dust(V(f.x, f.y + .7, f.z), n, .55, .75, .05); sparks(V(f.x, f.y + 1.1, f.z), 10, 3, RED); };
  /** Место за спиной героя, где можно стоять. */
  const behind = (p, r = 1.55) => { for (const a of [0, .5, -.5, 1, -1, 1.7, -1.7, 2.6]) { const q = p.f + Math.PI + a, x = p.x + Math.sin(q) * r, z = p.z + Math.cos(q) * r, y = H0(x, z); if (y !== null && Math.abs(y - p.y) < 1 && sees(p.x, p.y + 1, p.z, x, y + 1, z)) return { x, z, y }; } return null; };
  const show = (f, k, dt, v = 7) => { f.see = (f.see ?? 1) + (k - (f.see ?? 1)) * Math.min(1, dt * v); f.rig.mats.forEach(m => { m.opacity = f.see; m.transparent = f.see < .97; m.depthWrite = f.see > .5; }); f.rig.g.traverse(q => { if (q.isMesh) q.castShadow = f.see > .5; }); };
  /** Тень метнулась: след из дыма между двумя точками. */
  const streak = (a, b, y) => { for (let i = 0; i <= 9; i++) { const u = i / 9; dust(V(a.x + (b.x - a.x) * u, y + .8, a.z + (b.z - a.z) * u), 2, .22, .7, .04); } sparks(V(b.x, y + 1, b.z), 8, 3, RED); };
  const jump = (f, p) => { const to = behind(p); if (!to) return false; streak(f, to, p.y); Object.assign(f, to, { px: to.x, pz: to.z, air: 0 }); f.f = Math.atan2(p.x - f.x, p.z - f.z); S.swing(); return true; };
  return {
    get marked() { return mark > 0 ? 1.5 : 1; }, get here() { return came === 1; },
    reset() { mark = 0; came = 0; sign.visible = false; },
    /** Пора ли: в запертом зале, когда бой уже идёт; один раз за проход этажа. */
    due(k) { return g.plan && !came && k.lock && !k.boss && !k.calm && k.wt > 5; },
    enter(f) { came = 1; Object.assign(f, { see: 0, inv: 0, cool: 3.2, n2: 0, last: 0, gone: 0 }); show(f, 0, 1, 99); f.s = 'walk'; f.t = 1.4; f.up = 1; smokeAt(f, 22); msg('Приказ администрации: устранить', 2800); S.dread(); },
    /** Умереть он не может: уходит в тень и вернётся на другом этаже. */
    leave(f, won) { if (f.gone) return; came = 2; f.gone = .9; f.inv = 1; f.ring?.forEach(m => m.visible = false); mark = 0; smokeAt(f, 26); S.dread(); if (won) msg('Валькрис ушёл в тень. Он вернётся', 3000); },
    tick(dt, p) { if (mark > 0) { mark -= dt; sign.visible = !p.dead && (mark > 1 || Math.sin(mark * 24) > 0); sign.position.set(p.x, p.y + 2.55, p.z); sign.scale.setScalar(.75 + Math.sin(mark * 7) * .06); } else sign.visible = false; },
    /** Ход Валькриса. true: этот кадр он решил сам, обычный враг не нужен. */
    step(f, dt, d, ang, near) { const p = g.hero(); f.cool -= dt; f.sneak = f.s === 'fade' || f.s === 'walk' && f.last !== 1 && d > 3.2 && d < 9; f.creep = f.sneak ? .6 : 1; const turn = q => { let a = ang - f.f; a = Math.atan2(Math.sin(a), Math.cos(a)); f.f += Math.max(-q * dt, Math.min(q * dt, a)); };
      if (f.gone) { f.gone -= dt; show(f, 0, dt, 5); if (f.gone <= 0) { f.on = false; f.rig.g.visible = false; g.free(f); } pose(f, dt); return true; }
      if (p.dead) { this.leave(f); return true; }
      if (f.s === 'fade') { f.inv = 1; show(f, 0, dt, 8); const a = Math.atan2(f.x - p.x, f.z - p.z) + dt * 1.4 * f.side, r = Math.max(3.4, d - dt * 2), x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r, y = H0(x, z); if (y !== null && Math.abs(y - p.y) < 1) { f.x = x; f.z = z; f.y = y; } if (R() < dt * 9) dust(V(f.x, f.y + .1, f.z), 1, .2, .35, .05); // выдаёт только тёмный дымок у ног
        if (f.t <= 0) { f.inv = 0; jump(f, p); f.s = 'aim'; f.t = f.dur = .62; } pose(f, dt); return true; }
      if (f.s === 'aim') { show(f, 1, dt, 12); if (f.t > .22) turn(9); const x = f.x + Math.sin(f.f) * 1.25, z = f.z + Math.cos(f.f) * 1.25; ring(f, x, z, 1.15, 1 - f.t / f.dur); if (f.t <= 0) { ring(f); f.s = 'walk'; act(f, 'slice', d); f.fr = 8; } pose(f, dt); return true; }
      if (f.s === 'sign') { show(f, 1, dt); turn(8); if (R() < dt * 40) sparks(V(f.x + Math.sin(f.f) * .5, f.y + 1.5, f.z + Math.cos(f.f) * .5), 1, 2, RED); if (f.t <= 0) { f.s = 'rest'; f.t = .35; if (d < 15 && sees(f.x, f.y + 1.5, f.z, p.x, p.y + 1.1, p.z)) { mark = 6; msg('Метка смерти: урон по вам выше', 2200); S.dread(.7); streak({ x: f.x, z: f.z }, { x: p.x, z: p.z }, p.y + .4); sparks(V(p.x, p.y + 1.3, p.z), 26, 5, RED); } } pose(f, dt); return true; }
      f.inv = 0; show(f, 1, dt, 4);
      // Последний приказ: длинная серия двумя кинжалами; после неё он открыт
      if (f.last === 1 && f.s === 'rest') { f.n2++; if (f.n2 < 3) { if (d > 2.2) jump(f, p); f.s = 'walk'; act(f, f.n2 === 1 ? 'triple' : 'dance', d); } else { f.last = 2; f.t = 2.1; } }
      if (f.s !== 'walk' || f.cool > 0) return false;
      if (f.hp < f.max * .45 && !f.last && d < 9) { f.last = 1; f.n2 = 0; f.cool = 8; msg('Последний приказ', 1800); S.dread(1.2); smokeAt(f, 18); jump(f, p); act(f, 'combo', d); return false; }
      f.turnN = ((f.turnN ?? -1) + 1) % 4; f.cool = R(3.6, 5) * (f.hp < f.max / 2 ? .8 : 1);
      if (f.turnN === 0) { f.s = 'sign'; f.t = f.dur = .8; } else if (f.turnN === 1) { if (jump(f, p)) { f.s = 'aim'; f.t = f.dur = .62; } } else if (f.turnN === 2) { smokeAt(f, 20); S.poof?.(); f.side = R() < .5 ? 1 : -1; f.s = 'fade'; f.t = 2.6; } else act(f, ['triple', 'armada', 'martelo'], d);
      return false; } };
  function ring(f, x, z, r, q) { if (!f.ring) return; const on = x !== undefined; f.ring[0].visible = f.ring[1].visible = on; if (!on) return; const y = H0(x, z) ?? f.y; f.ring[0].position.set(x, y + .05, z); f.ring[1].position.set(x, y + .045, z); f.ring[0].scale.setScalar(r); f.ring[1].scale.setScalar(Math.max(.01, r * q)); }
  function pose(f, dt) { const k = f.rig; k.g.position.set(f.x, f.y, f.z); k.g.rotation.y = f.f; k.extra?.(f, dt, 0); const s = f.s; f.s = s === 'fade' ? 'walk' : s === 'aim' || s === 'sign' ? 'wind' : s; k.after?.(f, dt, s === 'fade' ? 3 : 0); f.s = s; }
}
