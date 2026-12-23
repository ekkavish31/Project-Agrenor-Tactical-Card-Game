/* node tools/test-prologue-calendar.cjs · v98.1580 · the prologue keeps the days its story tells (master audit 23 Dec 2026):
   the old mine is a hill two hexes north of the village (there and back in one day) · the festival raid starts at 19:00 · a lost raid starts again with full HP ·
   the lines about Kier are left out when somebody else was hired. */
'use strict';
const fs = require('fs'), path = require('path'), src = f => fs.readFileSync(path.join(__dirname, '../js', f), 'utf8');
global.window = global; for (const f of ['world-norchorthal.js', 'world-scale.js', 'world-gen.js']) require('../js/' + f);
let bad = 0; const ok = (c, t, x = '') => { console.log((c ? '✓ ' : '✗ ') + t + (c ? '' : '  ' + x)); if (!c) bad++ };
const G = global.WorldGen, map = src('world-map.js'), body = map.match(/function storyMine\(\) \{[\s\S]*?\n  \}/)?.[0] || '';
for (const seed of [1, 12345, 987654321]) {   // the game's own function on a real map
  const w = G.generate(seed), tile = (c, r) => w.tiles[G.key(c, r)], at = id => body ? new Function('window', 'world', 'G', 'tile', body + ';return storyMine()')({ Story: { worldGuide: () => ({ id }) } }, w, G, tile) : null;
  const m = at('mine'), hours = (a, b) => G.path(w, a, b).slice(1).reduce((n, x) => n + G.stepCost(tile(x.c, x.r)), 0);
  ok(m && m.biome === 'hills' && m.r < w.home.r && !m.poi, `seed ${seed}: the mine is a hill north of the village`, JSON.stringify(m)); if (!m) continue;
  const h = hours(w.home, m) + hours(m, w.home); ok(h <= 9, `seed ${seed}: there and back in ${h.toFixed(1)} h (at most 9)`); ok(at('home') === null, `seed ${seed}: only while the quest asks for it`);
}
ok(/mine\.c === to\.c && mine\.r === to\.r\) \{ await mineFight\(\); return true \}/.test(map) && /if \(mine\) return false;/.test(map), 'the fight waits at the mine, no ambush on the way');
const q = src('story-quests.js'); ok(/id:'raid'[^\n]*begin:[^\n]*1140[^\n]*intro:'raid'/.test(q), 'the festival raid starts at 19:00'); ok(/g\.hp=g\.maxHp\|\|g\.hp;for\(const p of v\.party/.test(q), 'a lost raid starts again with full HP');
const fx = src('story-fx.js'), goes = fx.match(/const kierGoes=[^\n]*/)?.[0] || '', kier = party => new Function('s', goes + ';return kierGoes()')({ village: { party: party.map(key => ({ key })) } });
ok(goes && kier(['sib']) && kier(['sib', 'kier']) && !kier(['sib', 'bram']) && /!l\.kier\|\|kierGoes\(\)/.test(fx), 'lines about Kier: hidden when Bram came instead');
console.log(bad ? `FAIL ${bad}` : 'PASS'); process.exit(bad ? 1 : 0);
