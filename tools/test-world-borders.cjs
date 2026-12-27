/* v98.1295 · node tools/test-world-borders.cjs — Canon §M borders on the IN-GAME world map (js/world-map.js drawBorders · js/story-map-world.js realmAtCell):
   every town the world generator places lands in the realm js/settlements.js gives it — on the normal map and on the half-size-hex map (js/world-scale.js k = 2). */
const path = require('path'), J = f => path.join(__dirname, '..', 'js', f); global.window = global;
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m) } };
require(J('world-norchorthal.js')); const BASE = global.NORCHORTAL; const ST = require(J('settlements.js'));
for (const k of [1, 2]) {
  for (const f of ['world-gen.js', 'world-scale.js', 'story-map-world.js']) delete require.cache[J(f)];
  global.NORCHORTAL = BASE; global.NORCHORTAL_BASE = BASE;
  if (k === 2) { require(J('world-scale.js')); global.NORCHORTAL = global.WorldScale.up(BASE, 2) }
  const G = require(J('world-gen.js')), SW = require(J('story-map-world.js')), w = G.generate(12345);
  for (const t of w.towns) { const want = ST.SETTLEMENTS[t.id]?.realm, got = SW.realmAtCell(t.c, t.r, k); ok(want && got === want, `k=${k} ${t.id} at (${t.c},${t.r}) → ${got} (want ${want})`) }
  const home = SW.realmAtCell(w.home.c, w.home.r, k); ok(home === 'aldren', `k=${k} Fernvale (home) in Talchor`);
  const counts = {}; for (const h of Object.values(w.tiles)) if (h.biome !== 'water') { const z = SW.realmAtCell(h.c, h.r, k); counts[z] = (counts[z] || 0) + 1 }
  ok(SW.POLITICAL.every(z => counts[z] > 0), `k=${k} every polity has land on the world map (${SW.POLITICAL.map(z => z + ':' + (counts[z] || 0)).join(' ')})`);
}
/* v98.1301 · the DEFAULT world: cropped half-size hexes re-read from the painting (js/world-norchorthal-k2.js) + borders that follow the land (js/realm-map.js) */
{ for (const f of ['world-gen.js', 'world-scale.js', 'story-map-world.js', 'realm-map.js', 'world-norchorthal-k2.js']) delete require.cache[J(f)];
  global.NORCHORTAL = BASE; delete global.NORCHORTAL_BASE; require(J('world-norchorthal-k2.js')); const WSc = require(J('world-scale.js'));
  ok(WSc.want === 2 && WSc.geo.k === 2 && WSc.geo.o[1] === 8 && global.NORCHORTAL === global.NORCHORTAL_K2, 'the cropped k=2 world is the default');
  const G = require(J('world-gen.js')), SW = require(J('story-map-world.js')), RM = require(J('realm-map.js')), w = G.generate(777), R = RM.realms(w, WSc.geo);
  ok(G.COLS === 242 && G.ROWS === 208 && G.COLS * G.ROWS < 300 * 260 * .7, 'cropped: fewer hexes than the full ×2 map (less east forest, far north, south)');
  for (const t of w.towns) ok(R.get(t.c + ',' + t.r) === ST.SETTLEMENTS[t.id]?.realm, 'k2 ' + t.id + ' in its realm (' + R.get(t.c + ',' + t.r) + ')');
  ok(R.get(w.home.c + ',' + w.home.r) === 'aldren', 'k2 Fernvale in Talchor');
  const by = {}; for (const z of R.values()) by[z] = (by[z] || 0) + 1; ok(SW.POLITICAL.every(z => by[z] > 0), 'k2 every polity has land (' + SW.POLITICAL.map(z => z + ':' + (by[z] || 0)).join(' ') + ')');
  /* step 1: borders sit on rivers / ridges more often than the straight zone lines did */
  const edgeStats = M => { let n = 0, good = 0; for (const t of Object.values(w.tiles)) { if (t.biome === 'water') continue; const z = M(t); for (const [c, r] of G.neighbors(t.c, t.r)) { const u = w.tiles[c + ',' + r]; if (!u || u.biome === 'water' || c + ',' + r < t.c + ',' + t.r) continue; if (M(u) !== z) { n++; if (!!t.river !== !!u.river || /mountain|highland/.test(t.biome + u.biome)) good++ } } } return good / Math.max(1, n) };
  const before = edgeStats(t => SW.realmAtCell(t.c, t.r, 2, WSc.geo.o)), after = edgeStats(t => R.get(t.c + ',' + t.r) ?? null);
  ok(after > before + .05, 'borders follow rivers/ridges more: ' + Math.round(before * 100) + '% → ' + Math.round(after * 100) + '% of border edges');
  /* step 2: hamlets */
  const H = RM.hamlets(w, WSc.geo, R); ok(H.length > 300 && H.every(h => !w.tiles[h.c + ',' + h.r].poi && w.tiles[h.c + ',' + h.r].biome !== 'water'), 'hamlets: ' + H.length + ', never on water or a place');
  const near = H.filter(h => Math.hypot(h.c - w.home.c, h.r - w.home.r) < 30).length / (Math.PI * 30 * 30), far = H.filter(h => R.get(h.c + ',' + h.r) == null).length / Math.max(1, [...R.values()].filter(z => z == null).length);
  ok(near > far * 2, 'denser near the towns than in the unclaimed land');
  /* grids: base ↔ cropped k2 round trip · travel time per hex halves */
  const [a, b] = WSc.convertCell(76, 53, 1, WSc.geo), [c1, r1] = WSc.convertCell(a, b, WSc.geo, 1); ok(c1 === 76 && r1 === 53, 'base → k2 → base round trip');
  ok(G.KM === 8.7 && Math.abs(G.stepCost({ biome: 'grass' }) - 1.45) < 1e-9, 'a hex is 8.7 km and grass takes 1.45 h (the lore scale, the walking speed stays 6 km an hour)') }
const WM = require('fs').readFileSync(J('world-map.js'), 'utf8'), HT = require('fs').readFileSync(path.join(__dirname, '..', 'world-map.html'), 'utf8');
ok(/function drawBorders\(\)/.test(WM) && /drawTiles\(\); drawBorders\(\)/.test(WM) && /story-map-world\.js/.test(HT), 'world map draws the borders over the tiles and loads the zones');
console.log(pass + ' ok · ' + fail + ' fail'); process.exit(fail ? 1 : 0);
