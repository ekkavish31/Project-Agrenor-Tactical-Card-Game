/* v98.1294 · node tools/test-world-borders.cjs — Canon §M borders on the IN-GAME world map (js/world-map.js drawBorders · js/story-map-world.js realmAtCell):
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
  const home = SW.realmAtCell(w.home.c, w.home.r, k); ok(home === 'aldren', `k=${k} Fernvale (home) in Aldren`);
  const counts = {}; for (const h of Object.values(w.tiles)) if (h.biome !== 'water') { const z = SW.realmAtCell(h.c, h.r, k); counts[z] = (counts[z] || 0) + 1 }
  ok(SW.POLITICAL.every(z => counts[z] > 0), `k=${k} every polity has land on the world map (${SW.POLITICAL.map(z => z + ':' + (counts[z] || 0)).join(' ')})`);
}
const WM = require('fs').readFileSync(J('world-map.js'), 'utf8'), HT = require('fs').readFileSync(path.join(__dirname, '..', 'world-map.html'), 'utf8');
ok(/function drawBorders\(\)/.test(WM) && /drawTiles\(\); drawBorders\(\)/.test(WM) && /story-map-world\.js/.test(HT), 'world map draws the borders over the tiles and loads the zones');
console.log(pass + ' ok · ' + fail + ' fail'); process.exit(fail ? 1 : 0);
