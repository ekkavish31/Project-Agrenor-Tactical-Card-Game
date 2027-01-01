/* the roads between the market towns, worked out from the real world map (js/world-gen.js) → js/trade-roads.js, read by js/trade-book.js and the trade map of js/trade-ui.js
   node tools/trade-cards/roads.cjs            writes js/trade-roads.js
   node tools/trade-cards/roads.cjs <file>     also writes the land of the map as JSON, for paint.py map */
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '../..');
global.window = global; for (const f of ['world-scale', 'world-norchorthal-k2', 'world-norchorthal']) require(ROOT + '/js/' + f + '.js');
const G = require(ROOT + '/js/world-gen.js'), w = G.generate(1), tile = p => w.tiles[p.c + ',' + p.r], K = G.SCALE;
/* the part of the world on the page, in hexes: left, top, width, height (a row is .866 of a column) */
const BOX = [10 * K, 18 * K, 80 * K, 81.2 * K], at = p => [(p.c + .5 * (p.r & 1) - BOX[0]) / BOX[2], (p.r - BOX[1]) / BOX[3]].map(v => Math.round(v * 1000) / 1000);
function build() {
  const T = [{ id: 'fernvale', ...w.home }, ...w.towns], town = {}, road = {}; for (const t of T) town[t.id] = at(t);
  for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) { const p = G.path(w, T[i], T[j]); if (!p) continue; let h = 0, e = 0;
    for (const q of p.slice(1)) { const t = tile(q); h += G.stepCost(t); e += (.05 + G.danger(w, t) * .24) / K * (t.road ? .45 : 1) }
    const line = p.filter((_, n) => n % (3 * K) === 0 || n === p.length - 1).map(at); road[T[i].id + '|' + T[j].id] = [Math.round(h), Math.round(e * 10) / 10, line.flat()] }
  return { town, road } }
if (require.main === module) { const d = build();
  fs.writeFileSync(ROOT + '/js/trade-roads.js', '/* made by tools/trade-cards/roads.cjs from the world map, do not edit · town = its place on the trade map (0–1) · road a|b = [hours on foot, fights to expect, the line on the map] */\n(r => { r.TradeRoads = ' + JSON.stringify(d) + '; if (typeof module !== \'undefined\') module.exports = r.TradeRoads })(typeof window !== \'undefined\' ? window : globalThis);\n');
  if (process.argv[2]) { const rows = []; for (let r = 0; r < G.ROWS; r++) rows.push(Array.from({ length: G.COLS }, (_, c) => { const t = w.tiles[c + ',' + r]; return t ? t.biome + (t.road ? '+' : '') + (t.river ? '~' : '') : 'water' })); fs.writeFileSync(process.argv[2], JSON.stringify({ BOX, rows, ...d })) }
  for (const [k, v] of Object.entries(d.road)) if (k.startsWith('fernvale')) console.log(k, v[0] + 'h', v[1], v[2].length / 2) }
module.exports = { build };
