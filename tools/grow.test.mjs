import test from 'node:test'; import assert from 'node:assert/strict';
import { hero, earn, pass } from '../growview.js';
test('опыт идёт только тому герою, которым играли', () => { const m = new Map([['tower', JSON.stringify({ 1: 50, 2: 60, 3: 70, 9: 80 })]]), a = { store: { get: k => m.get(k) ?? null, set: (k, v) => m.set(k, v) } };
  assert.equal(hero(a, 'vik').lv, 1); assert.equal(hero(a, 'vik').xp, 0); earn(a, 'vik', 700); assert.ok(hero(a, 'vik').lv > 1); for (const id of ['ella', 'zuza']) { assert.equal(hero(a, id).lv, 1); assert.equal(hero(a, id).xp, 0); assert.deepEqual(pass(a, id), { lv: 1, got: [] }); }
  const was = m.get('grow'); earn(a, 'ella', 100); assert.equal(hero(a, 'ella').xp, 100); assert.deepEqual(JSON.parse(m.get('grow')).vik, JSON.parse(was).vik); });
