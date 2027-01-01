import test from 'node:test'; import assert from 'node:assert/strict'; import { existsSync } from 'node:fs';
globalThis.window = { name: JSON.stringify({ gear: { hand: 'rift', back: 'phoen' } }) };
const { WARES, WORN, EDGE } = await import('../tower/wares.js'); const { gear } = await import('../shopview.js');
test('магазин: у каждой вещи есть модель, картинка и цена', () => { for (const w of WARES) { assert.ok(w.cost > 0 || w.win > 0); for (const f of ['', '_c', '_n', '_m', '_e']) assert.ok(existsSync(new URL(`../tower/x_${w.k}${f}.${f ? 'jpg' : 'js'}`, import.meta.url)), w.k + f); assert.ok(existsSync(new URL(`../tower/art/x_${w.k}.webp`, import.meta.url))); } });
test('магазин: надетое приходит на этаж и действует', () => { assert.deepEqual(WORN, { hand: 'rift', back: 'phoen' }); assert.equal(EDGE.life, 1); const p = { hp: 100 }; assert.deepEqual([1, 2, 3, 4, 5, 6].map(() => EDGE.hit(p, {})), [1, 1, 1, 1, 1, 2]); });
test('магазин: некупленное надеть нельзя', () => { const s = { gear: '{"own":["moon"],"hand":"moon","back":"phoen"}' }; assert.deepEqual(gear({ store: { get: k => s[k] } }), { hand: 'moon', back: null }); });
