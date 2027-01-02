// Монета и алмаз на этаже: лёгкие модели, общие для всех брызг. Подробные для меню лежат в hd.
import * as T from './three.module.min.js';
import { loadKit } from './kit.js?7cc6ffff';
const wait = loadKit({}, { prsm: [1.6, '#ffffff', 1.1, { metalness: .3, roughness: .25 }], mcoin: [2, '#fff0d0', 0, { metalness: .45, roughness: .4, emissive: '#3a2a08' }] }).catch(e => { console.warn('монеты', e); return {}; });
const made = (k, s) => { const g = new T.Group(); wait.then(K => { if (!K[k]) return; const m = new T.Mesh(K[k].g, K[k].m); m.scale.setScalar(s); m.position.y = -s / 2; m.castShadow = true; g.add(m); }); return g; };
export const gemDrop = () => made('prsm', .62), coinDrop = () => made('mcoin', .3);
