/* v98.1488 · node tools/test-world-lore.cjs — the lore-scale world map PREVIEW (world-lore-preview.html → world-map.html?world=lore):
   js/world-lore.js (tools/build-world-lore.py) is well formed, the preview swaps it in only with ?world=lore, a hex takes ×1.45 the hours there,
   every town and destination is reachable from Fernvale, the canon places stand on open land, the ranges are fewer, longer pieces than on the game
   map (Nor'Qrad is one range, creator 15 Dec 2026), the preview plays on its own saves — and the normal game is unchanged. */
'use strict';
const path = require('path'), cp = require('child_process'), J = f => path.join(__dirname, '..', 'js', f);

/* one mode per child process: the world scripts read window.NORCHORTAL / location once, when they load */
if (process.argv[2] === '--mode') {
  const lore = process.argv[3] === 'lore', store = new Map();
  global.window = global; global.location = { search: lore ? '?world=lore' : '' };
  global.localStorage = { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) };
  store.set('three-card-forge-v4', JSON.stringify({ day: 3, minutes: 500, hp: 40, village: { coins: 77, materials: { food: 4 }, bag: { potion: 1 } } }));
  require(J('world-norchorthal.js')); require(J('world-norchorthal-k2.js')); if (lore) require(J('world-lore.js'));
  const WSc = require(J('world-scale.js')), G = require(J('world-gen.js'));
  try { require(J('realm-proposals.js')) } catch (e) { }
  let WS = null; try { require(J('world-state.js')); WS = global.WorldState } catch (e) { }
  const w = G.generate(1), T = w.tiles, out = { lore: WSc.lore, KM: G.KM, SCALE: G.SCALE, cols: G.COLS, rows: G.ROWS, reach: {}, places: [] };
  const plain = Object.values(T).find(t => t.biome === 'grass' && !t.road && !t.river); out.grassHours = G.stepCost(plain);
  for (const d of [...w.dests, ...w.towns]) { const p = G.path(w, w.home, d); out.reach[d.id] = p ? p.length : 0 }
  for (const o of global.REALM_PROPOSALS?.places || global.REALM_PROPOSALS || []) {
    const c = o.cell || (o.c != null ? [o.c, o.r] : null); if (!c) continue; const t = T[c[0] + ',' + c[1]];
    out.places.push([o.id, !!t && Number.isFinite(G.stepCost(t))]);
  }
  if (WS) { const g = WS.game(); out.ws = { lore: WS.lore, KEY: WS.KEY, WORLD: WS.WORLD, coins: g?.village?.coins }; WS.commit(); out.keys = [...store.keys()].sort(); out.realCoins = JSON.parse(store.get('three-card-forge-v4')).village.coins }
  process.stdout.write(JSON.stringify(out)); process.exit(0);
}

let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('✓ ' + m) } else { fail++; console.log('✗ ' + m) } };
global.window = global; global.location = undefined;
require(J('world-norchorthal.js')); require(J('world-norchorthal-k2.js')); require(J('world-lore.js'));
const B = global.NORCHORTAL_LORE, L = global.NORCHORTAL_LORE_K2, OLD = global.NORCHORTAL_K2, OLDB = global.NORCHORTAL;

/* 1 · the data */
const LETTERS = 'wgfrhHnmMsdav', shape = N => N.grid.length === N.rows && N.river.length === N.rows && N.grid.every(r => r.length === N.cols && [...r].every(ch => LETTERS.includes(ch))) && N.river.every(r => r.length === N.cols && /^[01]+$/.test(r));
ok(B && B.cols === OLDB.cols && B.rows === OLDB.rows && B.km === 17.4 && B.time === 1.45 && !B.scale, 'base map ' + B?.cols + '×' + B?.rows + ' · 17.4 km a hex · time ×1.45 (same hex count as js/world-norchorthal.js)');
ok(L && L.cols === OLD.cols && L.rows === OLD.rows && L.km === 8.7 && L.time === 1.45 && L.scale === 2 && L.origin + '' === OLD.origin + '', 'k2 map ' + L?.cols + '×' + L?.rows + ' · 8.7 km · scale 2 · same crop as js/world-norchorthal-k2.js');
ok(shape(B) && shape(L), 'grid / river rows are full and use only the terrain letters');
ok(Object.keys(L.marks).sort() + '' === Object.keys(OLD.marks).sort() + '' && Object.keys(B.marks).sort() + '' === Object.keys(OLDB.marks).sort() + '', 'the same marks as the game map');
const OPEN = 'gfrhHnsd';
ok(Object.entries(L.marks).every(([, [c, r]]) => OPEN.includes(L.grid[r][c])), 'every mark (Fernvale, the lairs, the towns) stands on walkable land');
const shift = Math.max(...Object.entries(L.marks).map(([id, [c, r]]) => Math.hypot(c - OLD.marks[id][0], r - OLD.marks[id][1])));
ok(shift <= 4, 'marks stay where the game has them (largest move ' + shift.toFixed(1) + ' hexes)');

/* 2 · the ranges: impassable mountain in fewer, longer pieces (Nor'Qrad is one range — the game map broke it into grass and lakes) */
const nb = (c, r) => { const o = r & 1; return [[c - 1, r], [c + 1, r], [c - 1 + o, r - 1], [c + o, r - 1], [c - 1 + o, r + 1], [c + o, r + 1]] };
function pieces(N, set) {
  const seen = new Uint8Array(N.cols * N.rows), out = [];
  for (let r = 0; r < N.rows; r++) for (let c = 0; c < N.cols; c++) {
    if (seen[r * N.cols + c] || !set.includes(N.grid[r][c])) continue; let n = 0; const st = [[c, r]]; seen[r * N.cols + c] = 1;
    while (st.length) { const [a, b] = st.pop(); n++; for (const [x, y] of nb(a, b)) if (x >= 0 && y >= 0 && x < N.cols && y < N.rows && !seen[y * N.cols + x] && set.includes(N.grid[y][x])) { seen[y * N.cols + x] = 1; st.push([x, y]) } }
    out.push(n);
  }
  return out.sort((a, b) => b - a);
}
const pO = pieces(OLD, 'mM'), pL = pieces(L, 'mM'), land = N => N.grid.join('').replace(/w/g, '').length, wall = N => (N.grid.join('').match(/[mM]/g) || []).length;
ok(pL.length * 1.5 <= pO.length, 'mountains in fewer pieces: ' + pL.length + ' (game map ' + pO.length + ')');
ok(pL[0] >= 1000 && pL.slice(0, 3).reduce((a, b) => a + b, 0) >= 3000 /* v98.1584 · a fixed size: the game map's range is now joined on purpose (tools/seal-norqrad.cjs) */, 'the three largest ranges stay large (' + pL.slice(0, 3).join(' · ') + ')');
const share = wall(L) / land(L);
ok(share > .1 && share < .22, 'impassable mountain is ' + (share * 100).toFixed(1) + '% of the land (game map ' + (wall(OLD) / land(OLD) * 100).toFixed(1) + '%) — the land stays walkable');

/* 3 · the game with and without ?world=lore */
const run = m => { const r = cp.spawnSync(process.execPath, [__filename, '--mode', m], { encoding: 'utf8', maxBuffer: 1 << 24 }); if (r.status) { console.log(r.stderr); return null } return JSON.parse(r.stdout) };
const N0 = run('normal'), N1 = run('lore');
ok(N0 && !N0.lore && N0.KM === 8.7 && N0.SCALE === 2 && Math.abs(N0.grassHours - 1.45) < 1e-9, 'without ?world=lore the game has its own map on the same scale (' + N0?.KM + ' km a hex · grass ' + N0?.grassHours + ' h a hex)');
ok(N0?.ws && !N0.ws.lore && N0.ws.KEY === 'three-card-forge-v4' && N0.ws.WORLD === 'agrenor-world-v1', 'without ?world=lore the game uses the real saves');
ok(N1 && N1.lore === true && N1.KM === 8.7 && N1.SCALE === 2 && N1.cols === L.cols, 'with ?world=lore the world is the lore map (' + N1?.KM + ' km a hex)');
ok(N1 && Math.abs(N1.grassHours - 1.45) < 1e-9, 'a grass hex takes ×1.45 the hours (' + N1?.grassHours + ' h · creator: walking speed stays)');
const unreached = N1 ? Object.entries(N1.reach).filter(([, n]) => !n).map(([id]) => id) : ['?'];
ok(unreached.length === 0 && Object.keys(N1.reach).length >= 12, 'from Fernvale every town and destination can be reached (' + Object.keys(N1?.reach || {}).length + ')' + (unreached.length ? ' — not: ' + unreached.join(', ') : ''));
ok(N1 && N1.places.length > 0 && N1.places.every(p => p[1]), 'the approved capitals, ports and forts stand on walkable land (' + (N1?.places.length || 0) + ')' + (N1 ? ' ' + N1.places.filter(p => !p[1]).map(p => p[0]).join(', ') : ''));
ok(N1?.ws && N1.ws.lore && N1.ws.KEY === 'agrenor-lore-preview-game-v1' && N1.ws.WORLD === 'agrenor-world-lore-preview-v1', 'the preview plays on its own saves');
ok(N1?.ws?.coins === 77 && N1.realCoins === 77 && N1.keys.includes('agrenor-lore-preview-game-v1'), 'the preview starts from a copy of the real game save and writes only the copy');

console.log(`world-lore: ${pass} ok · ${fail} fail`); process.exit(fail ? 1 : 0);
