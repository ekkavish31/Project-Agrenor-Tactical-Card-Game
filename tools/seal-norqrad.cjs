#!/usr/bin/env node
/* node tools/seal-norqrad.cjs [--check] — closes every walkable way over Nor'Qrad in js/world-norchorthal-k2.js, except the one in Duum'Rynbae.
   Lore (creator, 23 Dec 2026): the great eastern forest has a single way out that is not a cave — Nir'Qrad, where Duum'Rynbae crosses the range.
   The wall is the cheapest chain of hexes from the north sea to the south sea: it follows the painted peaks, and only its gaps become mountain.
   tools/build-world-norchorthal-k2.py runs this at the end. Running it again changes nothing. --check only reports (exit 1 when there is a gap). */
'use strict';
const fs = require('fs'), path = require('path'), FILE = path.join(__dirname, '../js/world-norchorthal-k2.js');
const src = fs.readFileSync(FILE, 'utf8'), at = src.indexOf('window.NORCHORTAL_K2='), head = src.slice(0, at);
const W = JSON.parse(src.slice(at + 'window.NORCHORTAL_K2='.length).replace(/;\s*$/, '')), { cols, rows } = W;
const grid = W.grid.map(r => [...r]), river = W.river.map(r => [...r]), key = (c, r) => r * cols + c;
/* Nir'Qrad: shadow wood over the crest, from Nul'Duum's snow (c 160) to the forest side (c 165) */
const PASS = [[161, 12], [162, 12], [161, 13], [162, 13], [160, 14], [161, 14], [162, 14], [163, 14], [164, 14]];
/* the snow valley that joins that crest to the rest of Nul'Duum (it was shut in by peaks) */
const VALLEY = [[123, 4], [124, 4], [127, 4], [128, 4]];
const inPass = new Set(PASS.map(([c, r]) => key(c, r)));
const near = (c, r) => { const o = r & 1; return [[c - 1, r], [c + 1, r], [c - 1 + o, r - 1], [c + o, r - 1], [c - 1 + o, r + 1], [c + o, r + 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < cols && b < rows) };
/* cost of putting the wall on a hex: peaks are free, high slopes are cheap, open land is dear */
const COST = { M: .03, m: .04, w: .5, H: 1, n: 1, h: 1.6, r: 3, f: 5 }, cost = (c, r) => inPass.has(key(c, r)) ? .04 : (COST[grid[r][c]] ?? 6);
const isStart = (c, r) => r < 16 && c >= 176 && grid[r][c] === 'w', isEnd = (c, r) => r > 176 && c > 185 && grid[r][c] === 'w';
const dist = new Map(), prev = new Map(), open = new Set();
for (let r = 0; r < 16; r++) for (let c = 176; c < cols; c++) if (isStart(c, r)) { dist.set(key(c, r), 0); open.add(key(c, r)) }
let end = -1;
while (open.size) {
  let k = -1, d = Infinity; for (const x of open) if (dist.get(x) < d) { d = dist.get(x); k = x }
  open.delete(k); const c = k % cols, r = (k - c) / cols; if (isEnd(c, r)) { end = k; break }
  for (const [a, b] of near(c, r)) { const n = key(a, b), nd = d + cost(a, b); if (nd < (dist.get(n) ?? Infinity) - 1e-9) { dist.set(n, nd); prev.set(n, k); open.add(n) } }
}
if (end < 0) throw Error('no wall found');
const filled = [];
for (let k = end; k !== undefined; k = prev.get(k)) { const c = k % cols, r = (k - c) / cols; if (!inPass.has(k) && !'mMwv'.includes(grid[r][c])) filled.push([c, r, grid[r][c]]) }
const cut = [...PASS.map(p => [...p, 'f']), ...VALLEY.map(p => [...p, 'n'])].filter(([c, r, l]) => grid[r][c] !== l);
console.log(`gaps in the range: ${filled.length} ${JSON.stringify(filled)} · pass hexes to open: ${cut.length}`);
if (process.argv.includes('--check')) process.exit(filled.length || cut.length ? 1 : 0);
for (const [c, r] of filled) { grid[r][c] = 'm'; river[r][c] = '0' }
for (const [c, r, l] of cut) { grid[r][c] = l; river[r][c] = '0' }
W.grid = grid.map(r => r.join('')); W.river = river.map(r => r.join(''));
fs.writeFileSync(FILE, head + 'window.NORCHORTAL_K2=' + JSON.stringify(W) + ';\n');
