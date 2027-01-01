/* v98.1813 · the market window (js/trade-ui.js): every good has its card picture, and the pages that open the market load it after the rules */
const assert = require('node:assert/strict'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const S = require('../js/settlements.js'), at = k => path.join(root, 'assets/ui/trade', k + '.webp'); let n = 0;
for (const k of [...Object.keys(S.TRADE), 'guard', 'cart0', ...S.WAGON.map((w, i) => 'wagon' + (i + 1))]) for (const z of ['', '-s']) { assert.ok(fs.existsSync(at(k + z)), 'no card picture for ' + k + z); n++ }
for (const k of [...['food', 'cloth', 'ore', 'wild', 'guard', 'cart'].map(x => 'sign-' + x), 'gems1', 'gems2', 'gems3', 'tag-lo', 'tag-hi', 'tray']) { assert.ok(fs.existsSync(at(k)), 'no picture ' + k); n++ }
for (const f of ['place-interior.html', 'village-place.html', 'world-map.html']) { const t = fs.readFileSync(path.join(root, f), 'utf8'), a = t.indexOf('js/settlements.js'), b = t.indexOf('js/trade-ui.js'); assert.ok(a > 0 && b > a, f + ' must load js/trade-ui.js after js/settlements.js'); n++ }
for (const d of fs.readdirSync(path.join(root, 'js')).filter(f => f.endsWith('.js') && f !== 'settlements.js')) { if (!/Settlements\.tradePanel|ST\.tradePanel/.test(fs.readFileSync(path.join(root, 'js', d), 'utf8'))) continue;
  for (const f of fs.readdirSync(root).filter(f => f.endsWith('.html'))) { const t = fs.readFileSync(path.join(root, f), 'utf8'); if (t.includes('js/' + d)) { assert.ok(t.includes('js/trade-ui.js'), f + ' opens the market (' + d + ') without its window'); n++ } } }
/* every good stands in a column of its kind and has a level; the painter's table says the same as the window's */
{ const ui = fs.readFileSync(path.join(root, 'js/trade-ui.js'), 'utf8'), py = fs.readFileSync(path.join(root, 'tools/trade-cards/paint.py'), 'utf8');
  const obj = (src, re) => Object.fromEntries([...src.match(re)[1].matchAll(/(\w+)\s*[:=]\s*'?(\w+)'?/g)].map(m => [m[1], m[2]]));
  const L = obj(ui, /LEVEL = \{(.*?)\}/), P = obj(py, /LEVEL=dict\((.*?)\)/), K = obj(ui, /KIND_OF = \{(.*?)\}/), stall = ui.match(/STALL = (\[\[.*?\]\]);/)[1]; delete P.guard;
  assert.deepEqual(L, P, 'levels differ between js/trade-ui.js and tools/trade-cards/paint.py'); n++;
  for (const k of Object.keys(S.TRADE)) { assert.ok(L[k] && K[k] && stall.includes("'" + k + "'"), k + ' has no kind, level or place in the stall'); n++ } }
console.log('trade ui: ' + n + ' checks passed');
