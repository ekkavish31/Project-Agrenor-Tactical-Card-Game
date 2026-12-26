/* v98.1582 · the words over a fighter (js/battle-text.js): what a raw battle text becomes, how hits add up. Run: node tools/test-battle-text.cjs */
'use strict';
const fs = require('fs'), path = require('path'), assert = require('node:assert/strict'), ROOT = path.join(__dirname, '..');
globalThis.document = { createElement: () => ({ getContext: () => ({ measureText: s => ({ width: s.replace(/[\u0e31\u0e34-\u0e3a\u0e47-\u0e4e]/g, '').length * 12 }), scale() { }, fillText() { } }) }) };
new Function(fs.readFileSync(path.join(ROOT, 'js/battle-text.js'), 'utf8')).call(globalThis);
const B = globalThis.BattleText, foe = { side: 'monster', vu: 0, vv: 0 }, us = { side: 'hero', vu: 0, vv: 0 };
assert.deepEqual([B.read(foe, '−16', {}).kind, B.read(foe, '−16', { crit: true }).kind, B.read(us, '−16', {}).kind, B.read(us, '+8', {}).kind, B.read(foe, '🔥 −4', { dot: 'burn' }).kind, B.read(foe, '☠ −3', { dot: 'poison' }).kind], ['hit', 'crit', 'hurt', 'heal', 'burn', 'poison']);
assert.deepEqual([B.read(foe, 'FALL −10', {}).n, B.read(foe, 'FALL −10', {}).word], [10, 'ตกจากที่สูง']);
/* v98.1678 · multipliers and bonuses are a symbol and a number */
globalThis.ElementWheel = { info: id => ({ ice: { k: 'Nytha' }, chaos: { k: 'Grat' } })[id] };
const sg = s => { const x = B.read(foe, s, {}).sym; return x && [x.pic.startsWith('data:') ? 'drawn' : x.pic.split('/').pop(), x.txt, x.down] };
assert.deepEqual(sg('Nytha ชนะ Fren ×1.3'), ['ice.webp', '×1.3', false]); assert.deepEqual(sg('Grat แพ้ Fren ×0.7'), ['chaos.webp', '×0.7', true]);
assert.deepEqual(sg('ด้านข้าง ×1.1'), ['drawn', '×1.1', false]); assert.deepEqual(sg('ด้านหลัง ×1.2'), ['behind.webp', '×1.2', false]); assert.deepEqual(sg('ต่ำกว่า −10%'), ['drawn', '−10%', true]); assert.deepEqual(sg('ป้องกัน −8'), ['guard.webp', '−8', true]);
assert.equal(B.read(foe, '🔥 ไหม้', {}).sym, undefined); { const l = []; for (const s of ['−19', 'ด้านข้าง ×1.1', 'Nytha ชนะ Fren ×1.3']) B.push(l, foe, s, { t: 0 }); assert.equal(l.length, 1); assert.deepEqual(l[0].syms.map(x => x.txt), ['×1.1', '×1.3']); assert.deepEqual(l[0].words, []) }
for (const f of [...fs.readFileSync(path.join(ROOT, 'js/battle-text.js'), 'utf8').matchAll(/PACK\('([\w-]+)'\)/g)].map(m => 'assets/icons/pack/' + m[1] + '.webp')) if (fs.existsSync(path.join(ROOT, 'assets'))) assert.ok(fs.existsSync(path.join(ROOT, f)), f);
 assert.equal(B.read(us, '✦', {}), null);
let list = []; for (const [t, s] of [[0, '−9'], [260, '−9'], [520, '−12'], [530, '🔥 ไหม้']]) B.push(list, foe, s, { t });
assert.equal(list.length, 1); assert.equal(list[0].str, '30'); assert.deepEqual(list[0].words, ['ไหม้']); assert.equal(list[0].pic, 'burn');
B.push(list, foe, '−5', { t: 9000 }); assert.equal(list.length, 2, 'a later blow is a new number'); B.push(list, us, '+5', { t: 9000 }); assert.equal(list.length, 3);
/* every fixed English text the battle still sends has a Thai form */
const src = fs.readFileSync(path.join(ROOT, 'js/town-battle.js'), 'utf8'), left = []; for (const m of src.matchAll(/floatText\([^;]*?'([A-Z][A-Z !—]{2,}[^']*)'/g)) { const w = B.thai(m[1] + '5'), v = B.thai(m[1]); if (/[A-Z]{3}/.test(v) && /[A-Z]{3}/.test(w) && !/^(FALL|BOUNCE|THORNS) −/.test(m[1])) left.push(m[1]) } assert.deepEqual(left, []);
for (const l of [B.wrap('ติดเถาวัลย์ เดินไม่ได้ 1 เทิร์น', '', 225)]) assert.deepEqual(l, ['ติดเถาวัลย์', 'เดินไม่ได้ 1 เทิร์น']);
for (const k of ['battle-num.woff2', 'kanit-thai-600.woff2', 'kanit-latin-600.woff2']) if (fs.existsSync(path.join(ROOT, 'assets'))) assert.ok(fs.existsSync(path.join(ROOT, 'assets/fonts', k)), k);
console.log('battle text OK');
