import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { rows, setLang, tr, trf, guess, LANGS } from '../lang.js';
const CYR = /[А-Яа-яЁё]/, slots = s => (s.match(/\{\d\}/g) || []).sort().join();
test('каждая надпись переведена на все языки, подстановки совпадают', () => {
  assert.equal(new Set(rows.map(r => r[0])).size, rows.length, 'повтор ключа');
  for (const r of rows) { assert.equal(r.length, LANGS.length, r[0]); for (const s of r) { assert.ok(s.trim(), r[0]); assert.equal(slots(s), slots(r[0]), r[0]); } for (const i of [1, 3, 4, 5, 6]) assert.ok(!CYR.test(r[i]), r[i]); assert.ok(!/[ыэъёЫЭЪЁ]/.test(r[2]), r[2]); assert.ok(/[\u4e00-\u9fff]/.test(r[4]), r[4]); }
});
test('в коде нет надписей мимо словаря', () => {
  const have = new Set(rows.map(r => r[0]));
  for (const f of ['core.js', 'game.js', 'ghosts.js', 'suits.js', 'maze.js', 'mazeview.js', 'phone.js', 'team.js', 'teamnet.js', 'teamview.js']) for (const line of fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8').split('\n')) {
    const code = line.replace(/(^|\s)\/\/ .*$/, '').replace(/^\s*(\/\*\*|\*).*$/, '').replace(/\/\*.*?\*\//g, '');
    for (const m of code.match(/'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`/g) || []) if (CYR.test(m.replace(/\$\{.*?\}/g, ''))) assert.ok(have.has(m.slice(1, -1)), `${f}: ${m}`);
  }
});
test('язык телефона', () => { assert.equal(guess(['uk-UA', 'en']), 'uk'); assert.equal(guess(['zh-Hans-CN']), 'zh'); assert.equal(guess(['de-DE', 'fr-FR']), 'fr'); assert.equal(guess(['ja']), 'en'); assert.equal(guess(['pt-BR']), 'pt'); assert.equal(guess(['es-MX']), 'es'); setLang('en'); assert.equal(tr('Готов'), 'Ready'); assert.equal(trf('Волна {0}', 3), 'Wave 3'); assert.equal(tr('9×19'), '9×19'); setLang('ru'); assert.equal(tr('Готов'), 'Готов'); });
test('надписи башни тоже в словаре', () => {
  const have = new Set(rows.map(r => r[0])), dir = new URL('../tower/', import.meta.url);
  for (const f of ['play.js', 'tron.js', 'levels.js', 'altar.js', 'talk.js', 'zal.js', 'cls.js', 'skills.js', 'shop.js']) for (const m of fs.readFileSync(new URL(f, dir), 'utf8').matchAll(/(?:tr|trf|name:|hint:|eliteName:|text:|who:|about:|throws:)\(?\s?'([^']*[А-Яа-яЁё][^']*)'/g)) assert.ok(have.has(m[1]), `${f}: ${m[1]}`);
  for (const f of ['play.html', 'tron.html', 'altar.html', 'zal.html']) for (const m of fs.readFileSync(new URL(f, dir), 'utf8').matchAll(/(?:<(?:h1|p|button|span)[^>]*>|aria-label=")([^<"]*[А-Яа-яЁё][^<"]*)/g)) assert.ok(have.has(m[1]), `${f}: ${m[1]}`);
});
