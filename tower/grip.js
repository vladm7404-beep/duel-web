// Кисти героев: запястье, пальцы, хват оружия. Кости добавлены в модели, оси лежат в hands.js.
import * as T from './three.module.min.js';
import { HAND } from './hands.js?7cc6ffff';
const V = a => new T.Vector3(...a), q0 = new T.Quaternion(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), v0 = new T.Vector3(), v1 = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3(), m4 = new T.Matrix4(), basis = (x, y, z) => new T.Quaternion().setFromRotationMatrix(m4.makeBasis(x, y, z));
/** Как держат: r половина толщины рукояти, slide сдвиг ладони вдоль рукояти, curl насколько сжаты пальцы. */
const HOLD = { gun: { r: .016, curl: .92, tilt: .3 }, shaft: { r: .022, curl: 1, tilt: 0 }, knife: { r: .014, curl: 1.04, tilt: 0 }, fore: { r: .026, curl: .74 } };
export function makeHands(by, BONES, who) { const at = k => V(BONES.find(b => b[0] === k)[2]), out = {};
  for (const S of ['R', 'L']) { const H = HAND[who][S], d = V(H.d), n = V(H.n), b = V(H.b), sh = at('arm' + S), el = at('fore' + S), wr = at('hand' + S), sd = b.clone().cross(d).dot(n) > 0 ? 1 : -1; // у правой ладонь смотрит на +x оружия, у левой на −x
    out[S] = { d, n, b, sd, S: sh, E: el.clone().sub(sh), W: wr.clone().sub(el), wr, axis: d.clone().cross(n).normalize(), H, cur: 0 }; }
  const F = { out,
    /** Сжать пальцы: k от 0 (раскрыта) до 1 (кулак). */
    curl(S, k) { const h = out[S]; if (Math.abs(h.cur - k) < .002) return; h.cur = k; by['fa' + S].quaternion.setFromAxisAngle(h.axis, 1.2 * k); by['fb' + S].quaternion.setFromAxisAngle(h.axis, 1.35 * k); by['fc' + S].quaternion.setFromAxisAngle(h.axis, .8 * k); by['ta' + S].quaternion.setFromAxisAngle(v0.copy(h.axis), .25 * k).multiply(q0.setFromAxisAngle(h.n, .5 * k * h.sd)); by['tb' + S].quaternion.setFromAxisAngle(h.axis, .75 * k); },
    /** Середина рукояти в осях кисти. */
    point(S, kind) { const h = out[S], K = HOLD[kind]; return h.d.clone().multiplyScalar(h.H.kn * (kind === 'fore' ? .8 : .93)).addScaledVector(h.n, h.H.face + K.r); },
    /** Поворот оружия в осях кисти. */
    turn(S, kind) { const h = out[S], y = h.b.clone(), side = h.b.clone().cross(h.d).normalize(); if (kind === 'gun') { const t = HOLD.gun.tilt, z = h.d.clone().multiplyScalar(Math.cos(t)).addScaledVector(h.b, -Math.sin(t)).normalize(); y.copy(z).cross(side).normalize(); if (y.dot(h.b) < 0) y.negate(); return basis(y.clone().cross(z), y, z); } if (kind === 'fore') { const a = .95, z = h.b.clone().multiplyScalar(Math.sin(a)).addScaledVector(h.d, Math.cos(a)).normalize(); y.copy(h.n); return basis(y.clone().cross(z).normalize(), y, z); } const x = h.d.clone().negate(); return basis(x, y, x.clone().cross(y).normalize()); },
    /** Повесить оружие в кисть. */
    fit(S, obj, kind) { by['hand' + S].add(obj); obj.quaternion.copy(F.turn(S, kind)); obj.position.copy(F.point(S, kind)); F.curl(S, HOLD[kind].curl); return obj; },
    squeeze: k => HOLD[k].curl,
    /** Рука тянется так, чтобы рукоять легла в ладонь. gp и gq: место хвата и поворот оружия от груди, в осях героя; Q повороты костей; w доля; pole куда локоть. */
    reach(S, kind, gp, gq, Q, w, pole) { const h = out[S], qh = q2.copy(gq).multiply(q1.copy(F.turn(S, kind)).invert()).clone(), wrist = v0.copy(F.point(S, kind)).applyQuaternion(qh).negate().add(gp), sh = v1.copy(h.rel).applyQuaternion(Q.chest), n = wrist.sub(sh), L1 = h.E.length(), L2 = h.W.length(), D = Math.max(.08, Math.min(n.length(), (L1 + L2) * .995)); n.normalize(); const k = (L1 * L1 - L2 * L2 + D * D) / (2 * D), r = Math.sqrt(Math.max(0, L1 * L1 - k * k)); v2.copy(pole).applyQuaternion(Q.chest); v2.addScaledVector(n, -v2.dot(n)).normalize(); const el = v2.multiplyScalar(r).addScaledVector(n, k), lo = v3.copy(n).multiplyScalar(D).sub(el), A = 'arm' + S, B = 'fore' + S, C = 'hand' + S;
      const qa = aim(h.E, el, Q[A]), qb = aim(h.W, lo, Q[B]); // предплечье берёт на себя половину разворота кисти
      const loc = q0.copy(qb).invert().multiply(qh), ax = v0.copy(h.W).normalize(), tw = 2 * Math.atan2(loc.x * ax.x + loc.y * ax.y + loc.z * ax.z, loc.w), t0 = Math.atan2(Math.sin(tw), Math.cos(tw)), t = t0; qb.multiply(q1.setFromAxisAngle(ax, t * .55)); Q[A].slerp(qa, w); Q[B].slerp(qb, w); Q[C].slerp(qh, w); },
    /** Поставить кости рук по поворотам Q (в осях героя). */
    apply(Q) { for (const S of ['R', 'L']) { by['arm' + S].quaternion.copy(q1.copy(Q.chest).invert().multiply(Q['arm' + S])); by['fore' + S].quaternion.copy(q1.copy(Q['arm' + S]).invert().multiply(Q['fore' + S])); const l = q1.copy(Q['fore' + S]).invert().multiply(Q['hand' + S]); const a = 2 * Math.acos(Math.min(1, Math.abs(l.w))); if (a > 1.2) l.slerp(q0.identity(), 1 - 1.2 / a); by['hand' + S].quaternion.copy(l); } } };
  const aim = (from, to, base) => { const f = from.clone().applyQuaternion(base).normalize(); return new T.Quaternion().setFromUnitVectors(f, to.clone().normalize()).multiply(base); };
  const c = at('chest'); for (const S of ['R', 'L']) out[S].rel = out[S].S.clone().sub(c); return F; }
