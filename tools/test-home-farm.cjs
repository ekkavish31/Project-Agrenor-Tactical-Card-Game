/* node tools/test-home-farm.cjs · the hero's home farm (js/home-farm.js · js/garden.js · js/estates.js) without a browser */
'use strict';
const assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
let world = { estates: [{ id: 'e1', at: 'town:fernvale', name: 'เฟิร์นเวล', kind: 'farm', hp: 100, fence: 0, paidTo: 1, last: 1, gold: 0, food: 0 }] };
const g = { day: 5, village: { coins: 10, materials: {} } };
globalThis.WorldState = { game: () => g, world: () => structuredClone(world), writeWorld: w => { world = structuredClone(w) }, commit() { } };
globalThis.Settlements = { SETTLEMENTS: { fernvale: { land: 15, farmland: true, size: 'village', name: 'เฟิร์นเวล' } } };
const Gd = (require('../js/garden.js'), require('../js/farm-animals.js'), globalThis.Garden), E = require('../js/estates.js'), H = require('../js/home-farm.js');
const plot = () => H.read(), ground = () => plot().garden.ground;

assert.equal(H.grant(), true); assert.equal(H.grant(), false); assert.equal(world.estates.length, 2); assert.equal(world.estates[0].id, 'home');
assert.ok(!ground().includes('soil'), 'nothing is tilled yet'); assert.ok(ground().filter(k => k !== 'grass').length >= 40, 'overgrown');
const wood = ground().reduce((n, k) => n + (k === 'stump' ? 3 : k === 'branch' ? 1 : 0), 0), stone = ground().filter(k => k === 'rock').length;
assert.ok(wood >= Gd.REPAIR.coop.wood + Gd.REPAIR.barn.wood && stone >= Gd.REPAIR.coop.stone + Gd.REPAIR.barn.stone, `the field alone gives enough for both repairs (${wood}, ${stone})`);

/* the four lessons, with free seeds */
ground().map((k, i) => [k, i]).filter(([k]) => Gd.DEBRIS[k]).slice(0, 6).forEach(([, i]) => assert.equal(H.act(G => Gd.clearTile(G, i)), ''));
const beds = ground().map((k, i) => [k, i]).filter(([k]) => k === 'grass').slice(0, 3).map(x => x[1]);
for (const i of beds) { assert.equal(H.act(G => Gd.till(G, i)), ''); assert.equal(H.act(G => Gd.plant(G, i, 'lettuce')), ''); assert.equal(H.act(G => Gd.water(G, i)), true) }
for (const k of Object.keys(H.NEED)) assert.equal(H.left(plot(), k), 0, k); assert.equal(g.village.coins, 10, 'the first seeds are free'); assert.equal(plot().garden.seeds.lettuce, 3);

/* never out of seeds in the tutorial, whatever the season */
{ const G = { seeds: { lettuce: 3 }, stats: { plant: 1 }, plots: [] }; g.day = 90; assert.equal(H.assist(G, 'plant'), 2); assert.equal(G.seeds.herb, 2); assert.equal(H.assist(G, 'plant'), 0); g.day = 5 }

/* every clutter model of the 3D layout can be cleared, once */
const layout = JSON.parse(fs.readFileSync(path.join(__dirname, '../art-production/fernvale-r18d-layout-farm-wild.json'), 'utf8')), loose = [...layout.props, ...layout.trees].filter(o => o.clutter && !o.onfield);
assert.ok(loose.length > 100); assert.equal(new Set(loose.map(o => o.x + ',' + o.z)).size, loose.length, 'a place is a unique id');
const m0 = g.village.materials.wood || 0; for (const o of loose) { assert.equal(H.cleared(plot(), o), false); const r = H.clearPiece(o); assert.ok(r.ok, o.model + ' ' + r.text); assert.ok(H.cleared(plot(), o)) }
assert.equal(H.clearPiece(loose[0]).ok, false); assert.ok(g.village.materials.wood > m0);

/* ruins */
g.village.materials = { wood: 8, stone: 1 }; g.village.coins = 300;
assert.equal(H.act(G => Gd.buyAnimal(G, 'chicken')), 'ต้องซ่อมโรงไก่ก่อน'); assert.equal(Gd.repairCost('coop').coins, 60, 'two missing stones are bought');
assert.equal(H.act(G => Gd.repair(G, 'coop')), ''); assert.equal(g.village.coins, 240); assert.equal(H.act(G => Gd.buyAnimal(G, 'chicken')), ''); assert.equal(H.act(G => Gd.buyAnimal(G, 'cow')), 'ต้องซ่อมโรงนาก่อน');

/* the land is ours: no rent, never taken back, not counted, no free food before the barn */
const S = { ...structuredClone(world), day: 60, gold: 100 }; E.tickAll(S);
assert.deepEqual(S.estates.map(p => p.id), ['home'], 'the unpaid branch farm is gone, the home farm stays'); assert.equal(S.estates[0].food, 0);
E.abandon(S, 'home'); assert.equal(S.estates.length, 1); for (let i = 0; i < 4; i++) assert.ok(E.claim(S, 'tile:' + i + ',0').ok); assert.equal(E.claim(S, 'tile:9,0').ok, false);
console.log('PASS home farm');
