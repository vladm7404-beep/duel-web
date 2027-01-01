// Студийный свет для просмотра героев и вещей крупно: отражения мягких ламп и окон, чтобы металл, кожа и стекло выглядели живыми.
import * as T from './three.module.min.js';
/** tint: цвет стихии, он ложится на задние лампы. */
export function studio(gl, scene, power = 1, tint = '#8fb0ff') { const e = new T.Scene(), add = (x, y, z, w, h, c, k) => { const q = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); q.position.set(x, y, z); q.lookAt(0, 0, 0); e.add(q); };
  e.add(new T.Mesh(new T.SphereGeometry(12, 32, 16), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){float y=normalize(p).y;gl_FragColor=vec4(mix(vec3(.05,.045,.05),mix(vec3(.16,.17,.22),vec3(.42,.46,.58),smoothstep(0.,.9,y)),smoothstep(-.7,.15,y)),1.);}' })));
  add(3.5, 5, 6, 4, 4, '#fff1de', 11); add(-7, 2.5, 3, 2.2, 7, '#cfe0ff', 6); add(7, 1.5, -2, 1.6, 7, tint, 7); add(-5, 3, -6, 3, 5, tint, 7); add(0, 8, 0, 5, 5, '#ffffff', 5); add(1, -2, 8, 7, .8, '#ffe2c4', 2);
  const g = new T.PMREMGenerator(gl), t = g.fromScene(e, .02); scene.environment = t.texture; scene.environmentIntensity = power; g.dispose(); return t; }
/** Слабым телефонам подробные модели не отдаём. */
export const fineOK = () => { try { return localStorage.getItem('duel.gfx') !== '0'; } catch { return true; } };
