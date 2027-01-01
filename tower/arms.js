// Оружие героев из Meshy: у стволов дуло вдоль +z, у клинков остриё вдоль +y, начало координат в хвате.
import * as T from './three.module.min.js';
import { plain, crisp } from './skin.js';
export const OWN = { torg: 'waxe', ella: 'wdag', vados: 'wvad', kon: 'wsho', zuza: 'wrif', lulu: 'wsmg' };
const LOOK = { waxe: [1.5, .35, 2.4], wdag: [1.5, .35, 2.2], wvad: [1.5, .35, 1.8], wsho: [1.9, .25, 2.4], wrif: [1.7, .25, 2.2], wsmg: [1, .15, 1.8], pist: [1.6, .3, 1.2], wsni: [1.8, .25, 1], wswd: [1.7, .35, 2.4], wgrn: [1.8, .25, 2.6],
  x_night: [2.2, .35, 1], x_plague: [1.6, .2, 1], x_thorn: [1.6, .35, 1.6], x_great: [1.7, .35, 1.7], x_rift: [1.7, .3, 2], x_doom: [1.9, .35, 1.8], x_necro: [1.7, .25, 1.8], x_moon: [1.6, .35, 1.6], x_abys: [1.9, .2, 1.8], x_wrai: [1.7, .2, 1.8], x_phoen: [1.7, .25, 1.8], x_cind: [1.7, .2, 1.9], x_void: [1.9, .25, 1.6], x_brac: [1.25, .3, 1], x_eyeb: [1.7, .2, 2] };
const pic = async (f, c) => { const x = await new T.TextureLoader().loadAsync('./' + f + '.jpg'); x.flipY = false; x.anisotropy = 8; if (c) x.colorSpace = T.SRGBColorSpace; return x; };
export async function weapon(n) { const [B, c, m, b, e] = await Promise.all([import(`./${n}.js`), pic(n + '_c', 1), pic(n + '_m'), pic(n + '_n'), pic(n + '_e', 1)]), [bright, metal, lit] = LOOK[n], g = new T.Group(), q = plain(B, new T.MeshStandardMaterial({ map: c, metalnessMap: m, roughnessMap: m, normalMap: b, emissiveMap: e, emissive: '#ffffff', emissiveIntensity: lit, metalness: metal, roughness: .9, side: T.DoubleSide })); q.material.color.setScalar(bright); crisp(q.material); g.add(q);
  const v = a => a && new T.Vector3(...a); g.userData = { tip: v(B.TIP), fore: v(B.FORE), tex: [c, m, b, e], q }; return g; }
