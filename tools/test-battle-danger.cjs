/* v98.1734 · js/battle-danger.js tells the truth: node tools/test-battle-danger.cjs
   Random fights with heights, walls and slow ground. Before every enemy's turn the map is asked, then the enemy really plays: whoever it strikes must have stood on a marked cell, marked with that enemy's name;
   a boss's announced great skill must take exactly the people the forecast named, with that name; a card must strike only cells the preview showed. */
const assert = require('node:assert/strict'), path = require('path'), J = f => require(path.join(__dirname, '../js', f));
globalThis.ElementWheel = J('elements.js'); const TD = J('tactics-decks.js'); globalThis.TacticsDecks ||= TD; const FB = J('flat-battle.js'), D = J('battle-danger.js');
const rngOf = s => () => (s = s * 16807 % 2147483647) / 2147483647, KINDS = ['wolf', 'bandit', 'goblin', 'spider'], BOSS = ['hunger', 'byrexael', 'frostQueen', 'golem'];
const seen = { blow: 0, great: 0, cards: 0, cells: 0, field: 0, empty: 0 };
function make(i) {
  const r = rngOf(i * 48271 % 2147483646 + 1), high = new Map(), wall = new Map(); for (let u = -5; u <= 5; u++) for (let v = -5; v <= 5; v++) { const k = u + ',' + v, x = r(); high.set(k, x < .2 ? 1 : x < .28 ? 2 : 0); wall.set(k, r() < .1 ? 'blocked' : r() < .1 ? 'slow' : 'normal') }
  const st = FB.create({ bounds: { u0: -5, v0: -5, u1: 5, v1: 5 }, levelAt: (u, v) => high.get(u + ',' + v) || 0, kindAt: (u, v) => wall.get(u + ',' + v) || 'normal', hero: { hp: 200, atk: 10 }, foe: { kind: 'wolf' } }), base = st.units[0], used = new Set(); st.rng = r;
  const spot = () => { for (;;) { const u = Math.floor(r() * 11) - 5, v = Math.floor(r() * 11) - 5, k = u + ',' + v; if (used.has(k) || wall.get(k) === 'blocked') continue; used.add(k); return { u, v } } };
  Object.assign(base, spot(), { hp: 200, maxHp: 200 }); st.units = [base];
  for (let k = 0; k < 3; k++) st.units.push({ id: 'ally' + k, name: 'ally' + k, side: 'hero', ai: true, hp: 60 + Math.floor(r() * 80), maxHp: 140, atk: 8, def: 0, move: 3, range: 1, sts: {}, ...spot() });
  for (let k = 0; k < 4; k++) { const boss = k === 0; st.units.push({ id: 'm' + k, name: 'm' + k, side: 'monster', kind: boss ? BOSS[i % 4] : KINDS[k], boss, bossT: boss ? i % 9 : 0, iq: Math.floor(r() * 4), hp: 90, maxHp: 100, atk: 9, def: 0, move: 2 + Math.floor(r() * 3), range: k === 2 ? 4 : 1, fly: k === 3 && i % 5 === 0, slowed: r() < .15 ? 1 : 0, sts: r() < .1 ? { bind: 2 } : {}, ...(k === 1 && i % 6 === 0 ? { hold: 3 } : {}), ...spot() }) }
  return st;
}
const T0 = Date.now(); for (let i = 1; i <= 700; i++) {
  const st = make(i); st.turn = 'monster'; st.cur = null;
  for (let round = 0; round < 5 && !st.outcome; round++) for (const m of st.units.filter(u => u.side === 'monster')) {
    if (!(m.hp > 0) || st.outcome) continue; const map = D.threat(FB, st), big = D.boss(FB, st, m), stood = new Map(st.units.map(u => [u, u.u + ',' + u.v])); seen.cells += map.size; seen.field++;
    const steps = FB.aiAct(st, m); let struck = false;
    for (const s of steps) {
      if (s.type === 'attack' && s.target.side === 'hero') { seen.blow++; struck = true; assert.ok(map.get(stood.get(s.target))?.includes(m), `fight ${i}: ${m.name} struck a cell that was not marked`) }
      if (s.type === 'bossSkill') { assert.ok(big, 'a great skill nobody announced'); seen.great++; assert.equal(s.name, big.name); assert.deepEqual(s.hits.map(h => h.target.id).sort(), big.hits.map(u => u.id).sort()); for (const h of s.hits) assert.ok(big.cells.has(stood.get(h.target)), 'taken outside the marked ground') }
    }
    if (big && !steps.some(s => s.type === 'bossSkill')) { assert.equal(big.hits.length, 0, 'the forecast named somebody but nothing came'); seen.empty++ }
  }
}
assert.ok(seen.blow > 1000 && seen.great > 200, JSON.stringify(seen));
assert.ok(seen.cells / seen.field < 105, 'the map must not simply mark everything');
/* cards: everybody a card hurts stands on a shown cell (a jumping spark and a bounce are chance, they are not shown) */
const ids = Object.keys(TD.COMBAT || {}).filter(id => { const r = FB.cardRule(id); return r && !r.self && (r.aoe || r.pierce || r.tile) }); assert.ok(ids.length > 20);
for (const id of ids) for (let i = 1; i <= 25; i++) {
  const st = make(i * 31 + 7), h = FB.hero(st), r = FB.cardRule(id); st.cards = true; st.turn = 'hero'; st.crystalMax = 9; h.stamina = 100; h.weapon = Array.isArray(r.weapon) ? r.weapon[0] : 'sword';
  st.deck = { combat: { hand: [{ id, uid: 'x' }], draw: [], discard: [] }, movement: { hand: [], draw: [], discard: [] } }; const all = st.units.filter(u => u.side === 'monster'); const d = h.u > 2 ? -1 : 1; for (const k of [1, 2]) if (FB.free(st, h.u + d * k, h.v)) { all[k].u = h.u + d * k; all[k].v = h.v }
  if (FB.combatBlock(st, 0)) continue; const shown = D.card(FB, st, 0), before = new Map(st.units.map(u => [u, u.u + ',' + u.v])), out = FB.playCombat(st, 0); if (!out.ok) continue; seen.cards++;
  for (const x of out.hits) if (x.target !== out.target && !/เด้งต่อ|กระดอน/.test(x.notes.join())) assert.ok(shown?.cells.has(before.get(x.target)), id + ' hurt somebody outside the shown cells');
}
assert.ok(seen.cards > 200, 'cards tried: ' + seen.cards);
console.log('battle-danger: PASS', JSON.stringify(seen), 'marked cells per map', (seen.cells / seen.field).toFixed(0), 'of ~109 ·', Date.now() - T0, 'ms');
