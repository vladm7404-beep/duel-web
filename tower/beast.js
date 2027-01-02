// Зверь с движениями из Meshy (файлы делает tools/tower/kit.py): котёнок kit, конь loshad.
import * as T from './three.module.min.js';
const FPS = 20;
/** Загружает зверя; make(mat) даёт новую фигуру: mesh, play(движение, плавность), pose(секунд, быстрота). */
export async function loadBeast(name) {
  const tex = async (n, c) => { const t = await new T.TextureLoader().loadAsync(`./${name}_${n}.jpg`); t.flipY = false; if (c) t.colorSpace = T.SRGBColorSpace; return t; };
  const [B, map, normalMap] = await Promise.all([import(`./${name}.js`), tex('c', 1), tex('n')]), raw = Uint8Array.from(atob(B.DATA), c => c.charCodeAt(0)).buffer; let o = 0; const cut = (K, n) => { const a = new K(raw, o, n); o += a.byteLength; return a; };
  const P = cut(Uint16Array, B.V * 3), U = cut(Uint16Array, B.V * 2), I = cut(Uint16Array, B.F * 3), Q = cut(Int16Array, B.FR * B.N * 4), M = cut(Int16Array, B.FR * B.N * 3), N = cut(Int8Array, B.V * 3), J = cut(Uint8Array, B.V * 4), W = cut(Uint8Array, B.V * 4), pos = new Float32Array(B.V * 3); for (let i = 0; i < pos.length; i++) pos[i] = B.LO[i % 3] + P[i] / 65535 * (B.HI[i % 3] - B.LO[i % 3]);
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.BufferAttribute(U, 2, true)); geo.setAttribute('normal', new T.BufferAttribute(N, 3, true)); geo.setAttribute('skinIndex', new T.BufferAttribute(J, 4)); geo.setAttribute('skinWeight', new T.BufferAttribute(W, 4, true)); geo.setIndex(new T.BufferAttribute(I, 1));
  const make = (mat, first = 'stand') => { const mesh = new T.SkinnedMesh(geo, mat), bones = Array.from({ length: B.N }, () => new T.Bone()), old = bones.map(() => [new T.Quaternion(), new T.Vector3()]), q0 = new T.Quaternion(), v0 = new T.Vector3(), K = B.TM / 32767; bones.forEach(b => mesh.add(b)); mesh.bind(new T.Skeleton(bones, bones.map(() => new T.Matrix4())), new T.Matrix4()); mesh.frustumCulled = false; mesh.castShadow = true;
    const b = { mesh, bones, clip: first, fr: 0, mix: 1, md: .18,
      play(k, d = .18) { if (b.clip === k) return; bones.forEach((n, i) => { old[i][0].copy(n.quaternion); old[i][1].copy(n.position); }); Object.assign(b, { clip: k, fr: 0, mix: 0, md: d }); },
      /** once: сыграть один раз; true, когда закончилось. */
      pose(dt, sp = 1, once) { const [a, n] = B.CLIPS[b.clip]; b.fr += dt * FPS * sp; const end = once && b.fr >= n - 1, f = end ? n - 1 : b.fr % n, i = Math.floor(f), u = f - i, A = (a + i) * B.N, C = (a + (once ? Math.min(n - 1, i + 1) : (i + 1) % n)) * B.N; b.mix = Math.min(1, b.mix + dt / b.md);
        bones.forEach((e, j) => { const x = (A + j) * 4, y = (C + j) * 4, m = (A + j) * 3, w = (C + j) * 3; e.quaternion.set(Q[x], Q[x + 1], Q[x + 2], Q[x + 3]).normalize(); q0.set(Q[y], Q[y + 1], Q[y + 2], Q[y + 3]).normalize(); e.quaternion.slerp(q0, u); e.position.set((M[m] + (M[w] - M[m]) * u) * K, (M[m + 1] + (M[w + 1] - M[m + 1]) * u) * K, (M[m + 2] + (M[w + 2] - M[m + 2]) * u) * K); if (b.mix < 1) { q0.copy(e.quaternion); e.quaternion.copy(old[j][0]).slerp(q0, b.mix); v0.copy(e.position); e.position.copy(old[j][1]).lerp(v0, b.mix); } }); return !!end; } }; return b; };
  return { map, normalMap, make };
}
