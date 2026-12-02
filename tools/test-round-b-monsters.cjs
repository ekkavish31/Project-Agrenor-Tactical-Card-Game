/* node tools/test-round-b-monsters.cjs — v98.1323 · มอนสเตอร์รอบ B: หมีป่า forestBear · หมูป่าพุ่งชน charger (ผลัก 1) · กวางหิมะ iceStag (ผลัก 2) · จระเข้บึง swampCroc (ลากเข้า 1) */
const assert = require('node:assert/strict'); global.window = global;
const B = require('../js/flat-battle.js'), fs = require('fs'), read = f => fs.readFileSync(__dirname + '/../' + f, 'utf8');
let n = 0; const test = (name, fn) => { try { fn(); n++ } catch (e) { console.log('FAIL', name, e.message); process.exitCode = 1 } };
const fight = (kind, o = {}) => { const st = B.create({ bounds: { u0: 0, v0: 0, u1: 9, v1: 9 }, kindAt: o.kindAt || (() => 'normal'), cards: true, rng: () => .9, hero: { u: 4, v: 4, hp: 80, maxHp: 80 }, monster: { kind, u: o.mu ?? 3, v: 4, hp: 60, maxHp: 60, atk: 10, move: 2, range: o.range || 1, iq: 1 } }); const m = B.monster(st), steps = B.aiAct(st, m), at = steps.find(s => s.type === 'attack'); return { st, h: B.hero(st), at } };
test('forestBear knocks the hero back 1', () => { const { h, at } = fight('forestBear'); assert.ok(at && at.knock && h.u === 5) });
test('iceStag knocks back 2', () => { const { h, at } = fight('iceStag'); assert.ok(at.knock && h.u === 6) });
test('charger into a wall → bump + stun', () => { const { h, at } = fight('charger', { kindAt: u => u === 5 ? 'blocked' : 'normal' }); assert.ok(at.knock?.bump > 0 && h.u === 4 && h.stun === 1) });
test('swampCroc drags the target in from range 2', () => { const { h, at } = fight('swampCroc', { mu: 2, range: 2 }); assert.ok(at.knock?.pull && h.u === 3) });
test('an ordinary wolf does not knock back', () => { const { h, at } = fight('wolf'); assert.ok(at && !at.knock && h.u === 4) });
const tb = read('js/town-battle.js'), AD = (() => { global.ADVENTURE_DATA = undefined; require('../js/adventure-data.js'); return global.ADVENTURE_DATA || window.ADVENTURE_DATA })();
for (const k of ['forestBear', 'charger', 'iceStag', 'swampCroc']) test(k + ' is wired everywhere', () => {
  const m = tb.match(new RegExp('\\n\\s+' + k + ": \\{[^\\n]*img: '([^']+)'")); assert.ok(m, 'MON entry'); assert.ok(fs.existsSync(__dirname + '/../assets/enemies/' + m[1] + '.webp'), 'sprite ' + m[1]);
  assert.ok(new RegExp("'" + k + "'").test(read('js/world-gen.js')), 'FOES'); const d = read('js/world-map.js').match(new RegExp(k + ": \\['(\\w+)'\\]")); assert.ok(d && AD.GOODS[d[1]], 'drop goods');
  assert.ok(new RegExp(k + ': \\d+').test(read('js/world-map.js')), 'MON_HP'); const maya = AD.MAYA_OF[k]; assert.ok(maya && AD.GOODS[maya]?.maya, 'maya goods ' + maya) });
console.log(n + ' ok');
