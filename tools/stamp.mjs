// Метка версии для файлов башни: node tools/stamp.mjs папка метка. Каждый файл кода должен грузиться по одному адресу, иначе у него появится вторая копия со своими данными.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const BIG = 100e3, ALWAYS = new Set(['clips.js', 'mix.js', 'play.js', 'tron.js', 'altar.js', 'zal.js', 'pose.js']), REF = /(['"])(\.\/)?([a-z0-9_]+\.js)(\?[a-z0-9]+)?\1/g;
/** Код, а не модели: модели большие, их адрес не меняем, чтобы телефон не качал их заново. */
export const code = dir => new Set(readdirSync(dir).filter(f => f.endsWith('.js') && f !== 'three.module.min.js' && (ALWAYS.has(f) || statSync(`${dir}/${f}`).size < BIG)));
const texts = dir => readdirSync(dir).filter(f => /\.(js|html)$/.test(f) && f !== 'three.module.min.js' && (f.endsWith('.html') || code(dir).has(f) || /^import /m.test(readFileSync(`${dir}/${f}`, 'utf8').slice(0, 3000))));
export function stamp(dir, v) { const C = code(dir); for (const f of texts(dir)) { const s = readFileSync(`${dir}/${f}`, 'utf8'), t = s.replace(REF, (m, q, d, n) => C.has(n) ? `${q}${d || ''}${n}?${v}${q}` : m); if (t !== s) writeFileSync(`${dir}/${f}`, t); } }
/** Файлы кода, которые грузятся под двумя разными адресами. */
export function twice(dir) { const C = code(dir), seen = new Map(); for (const f of texts(dir)) for (const [, , , n, v = ''] of readFileSync(`${dir}/${f}`, 'utf8').matchAll(REF)) if (C.has(n)) (seen.get(n) || seen.set(n, new Set()).get(n)).add(v); return [...seen].filter(([, s]) => s.size > 1).map(([n, s]) => `${n}: ${[...s].map(v => v || 'без метки').join(', ')}`); }
if (process.argv[1] === fileURLToPath(import.meta.url)) { const [, , dir, v] = process.argv; stamp(dir, v); const bad = twice(dir); if (bad.length) { console.error('Файл грузится дважды:\n' + bad.join('\n')); process.exit(1); } console.log('метка', v, 'файлов кода', code(dir).size); }
