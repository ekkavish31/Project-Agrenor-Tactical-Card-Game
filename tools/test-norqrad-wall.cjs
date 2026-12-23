/* node tools/test-norqrad-wall.cjs — the great eastern forest has one way out on foot: Nir'Qrad in Duum'Rynbae (v98.1584) */
'use strict';
const path = require('path'), { spawnSync } = require('child_process'), J = f => path.join(__dirname, '../js', f);
global.window = global; require(J('world-norchorthal.js')); require(J('world-norchorthal-k2.js')); require(J('world-scale.js'));
const G = require(J('world-gen.js')); let bad = 0; const ok = (v, t) => { console.log((v ? 'ok   ' : 'FAIL ') + t); if (!v) bad++ };
ok(spawnSync('node', [path.join(__dirname, 'seal-norqrad.cjs'), '--check']).status === 0, 'no gap in the range, pass open (tools/seal-norqrad.cjs --check)');
for (const seed of [1, 777, 12345]) {
  const w = G.generate(seed), east = '230,60', all = G.reach(w);
  ok([...w.towns, ...w.dests].every(t => all.has(t.c + ',' + t.r)), seed + ': every town and quest place can be reached');
  ok(all.has(east), seed + ': the eastern forest can be reached');
  const p = G.path(w, w.home, w.tiles[east]); ok(p && p.some(t => t.r >= 12 && t.r <= 14 && t.c >= 160 && t.c <= 164), seed + ": the way goes through Nir'Qrad");
  for (const t of Object.values(w.tiles)) if (t.r >= 12 && t.r <= 14 && t.c >= 160 && t.c <= 164) t.biome = 'mountain';
  const shut = G.reach({ ...w }); ok(!shut.has(east), seed + ': with the pass shut there is no other way');
  ok([...w.towns, ...w.dests].every(t => shut.has(t.c + ',' + t.r)), seed + ': no quest needs the pass');
}
process.exit(bad ? 1 : 0);
