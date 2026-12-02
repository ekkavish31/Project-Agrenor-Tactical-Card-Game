/* node tools/test-more-monsters.cjs — v98.1324 · มอนสเตอร์ใหม่: เม่นหนามเหล็ก thornHog (หนามสะท้อน 4) · ปลิงยักษ์ leech (ดูดเลือด 4) · ปูก้ามยักษ์ sandCrab (เกราะ 3 · ตรึง) · ตะขาบทราย sandCentipede (พิษ) */
const assert = require('node:assert/strict'); global.window = global;
const B = require('../js/flat-battle.js'), fs = require('fs'), read = f => fs.readFileSync(__dirname + '/../' + f, 'utf8');
let n = 0; const test = (name, fn) => { try { fn(); n++ } catch (e) { console.log('FAIL', name, e.message); process.exitCode = 1 } };
const mk = (kind, o = {}) => B.create({ bounds: { u0: 0, v0: 0, u1: 9, v1: 9 }, kindAt: () => 'normal', cards: true, rng: o.rng || (() => .9), hero: { u: 4, v: 4, hp: 80, maxHp: 80, weapon: 'axe' }, allies: o.allies || [], monster: { kind, u: 3, v: 4, hp: 60, maxHp: 60, atk: 10, move: 2, iq: 1 } });
const play = (st, id) => { st.turn = 'hero'; st.acted = false; st.spent = 0; B.hero(st).stamina = 100; st.deck.combat.hand[0] = { id, uid: id + Math.random(), used: false }; return B.playCombat(st, 0) };
test('thornHog: a melee card hurts the hero 4', () => { const st = mk('thornHog'); const r = play(st, 'attack'); assert.equal(r.thorns, 4); assert.equal(B.hero(st).hp, 76) });
test('thornHog: a ranged card does not', () => { const st = mk('thornHog'); B.monster(st).u = 1; const r = play(st, 'spell'); assert.ok(!r.thorns && B.hero(st).hp === 80) });
test('thornHog: an ally hitting it in melee is hurt too', () => { const st = mk('thornHog', { allies: [{ u: 3, v: 5, hp: 40, maxHp: 40, atk: 8 }] }); const al = st.units.find(u => u.id === 'ally0'), m = B.monster(st); m.u = 3; m.v = 4; const steps = B.aiAct(st, al); const at = steps.find(s => s.type === 'attack' && s.target === m); assert.ok(at && al.hp === 36) });
test('leech heals 4 when it hits', () => { const st = mk('leech'); const m = B.monster(st); m.hp = 40; B.aiAct(st, m); assert.equal(m.hp, 44) });
test('sandCrab: 3 armour from the start', () => { const st = mk('sandCrab'); const r = play(st, 'attack'); assert.ok(r.hits[0].notes.some(x => /เกราะ −3/.test(x))) });
test('sandCrab can bind · sandCentipede can poison (MON_STATUS)', () => { let st = mk('sandCrab', { rng: () => .1 }); B.aiAct(st, B.monster(st)); assert.ok(B.hero(st).sts?.bind); st = mk('sandCentipede', { rng: () => .1 }); B.aiAct(st, B.monster(st)); assert.ok(B.hero(st).sts?.poison) });
const tb = read('js/town-battle.js'), AD = (() => { global.ADVENTURE_DATA = undefined; require('../js/adventure-data.js'); return global.ADVENTURE_DATA || window.ADVENTURE_DATA })();
for (const k of ['thornHog', 'leech', 'sandCrab', 'sandCentipede', 'iceStag']) test(k + ' is wired everywhere', () => {
  const m = tb.match(new RegExp('\\n\\s+' + k + ": \\{[^\\n]*img: '([^']+)'")); assert.ok(m, 'MON entry'); assert.ok(fs.existsSync(__dirname + '/../assets/enemies/' + m[1] + '.webp'), 'sprite ' + m[1]);
  const G = (() => { global.window = global; delete require.cache[require.resolve('../js/world-gen.js')]; require('../js/world-gen.js'); return global.WorldGen || window.WorldGen })(); assert.ok(Object.values(G.FOES).some(l => l.includes(k)), 'reachable in FOES (not hidden by a duplicate key)');
  const d = read('js/world-map.js').match(new RegExp(k + ": \\['(\\w+)'\\]")); assert.ok(d && AD.GOODS[d[1]], 'drop goods'); assert.ok(AD.GOODS[AD.MAYA_OF[k]]?.maya, 'maya goods') });
/* v98.1325 · minibosses */
test('gladeStag is rooted: push / swap / throw do not move it and do not bump', () => { for (const id of ['knockback', 'hookSwap', 'throwOver']) { const st = mk('gladeStag'); const m = B.monster(st); m.u = 3; const r = play(st, id); assert.ok(m.u === 3 && !r.bump && r.rooted, id) } });
test('bogMother drains 8 on a hit', () => { const st = mk('bogMother'); const m = B.monster(st); m.hp = 40; B.aiAct(st, m); assert.equal(m.hp, 48) });
test('minibosses: world-map table · HP · drops · their own card in BOSS_CARD', () => { const wm = read('js/world-map.js'); assert.match(wm, /MINIBOSS = \{ forest: 'gladeStag', swamp: 'bogMother' \}/); assert.match(wm, /gladeStag: 100/); assert.ok(AD.GOODS.gladeCore && AD.GOODS[AD.MAYA_OF.gladeStag]?.maya && AD.GOODS[AD.MAYA_OF.bogMother]?.maya); const cs = read('js/card-sources.js'); assert.match(cs, /'เจ้าป่ากวางงาม': 'c:thornBind'/) });
console.log(n + ' ok');
