import test from 'node:test'; import assert from 'node:assert/strict';
const sent = []; globalThis.window = { Capacitor: { isNativePlatform: () => true, Plugins: { Haptics: { impact: o => { sent.push(o.style); return Promise.resolve(); }, notification: o => { sent.push(o.type); return Promise.reject(new Error('нет мотора')); } } } } };
const { feel, setFeel, canFeel } = await import('../phone.js');
test('толчки: сильный проходит сразу, слабый его не перебивает, выключатель работает', () => {
  assert.ok(canFeel()); assert.ok(feel('light', 1000)); assert.ok(!feel('light', 1030)); assert.ok(feel('win', 1035)); assert.ok(!feel('heavy', 1080)); assert.ok(feel('heavy', 1400)); assert.deepEqual(sent, ['LIGHT', 'SUCCESS', 'HEAVY']);
  setFeel(false); assert.ok(!feel('heavy', 5000)); setFeel(true); assert.ok(!feel('такого нет', 9000)); assert.ok(feel('lose', 9000));
});
