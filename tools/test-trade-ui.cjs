/* v98.1813 · the market window (js/trade-ui.js): every good has its card picture, and the pages that open the market load it after the rules */
const assert = require('node:assert/strict'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const S = require('../js/settlements.js'), at = k => path.join(root, 'assets/ui/trade', k + '.webp'); let n = 0;
for (const k of [...Object.keys(S.TRADE), 'guard', 'cart0', ...S.WAGON.map((w, i) => 'wagon' + (i + 1))]) for (const z of ['', '-s']) { assert.ok(fs.existsSync(at(k + z)), 'no card picture for ' + k + z); n++ }
for (const k of [...['food', 'cloth', 'ore', 'wild', 'guard', 'cart'].map(x => 'sign-' + x), 'gems1', 'gems2', 'gems3', 'tag-lo', 'tag-hi', ...'back front note sign sign-on btn btn-hot key candle-on candle-off map coin glint bag100 bag500 bag1000 bag5000 chest'.split(' ').map(x => 'st-' + x), ...Array.from({ length: 10 }, (_, i) => 'st-c' + (i + 1))]) { assert.ok(fs.existsSync(at(k)), 'no picture ' + k); n++ }
for (const f of ['place-interior.html', 'village-place.html', 'world-map.html']) { const t = fs.readFileSync(path.join(root, f), 'utf8'), a = t.indexOf('js/settlements.js'), b = t.indexOf('js/trade-ui.js'); assert.ok(a > 0 && b > a, f + ' must load js/trade-ui.js after js/settlements.js'); for (const x of ['trade-roads', 'trade-book', 'local-faces']) assert.ok(t.includes('js/' + x + '.js'), f + ' lacks js/' + x + '.js'); n++ }
for (const d of fs.readdirSync(path.join(root, 'js')).filter(f => f.endsWith('.js') && f !== 'settlements.js')) { if (!/Settlements\.tradePanel|ST\.tradePanel/.test(fs.readFileSync(path.join(root, 'js', d), 'utf8'))) continue;
  for (const f of fs.readdirSync(root).filter(f => f.endsWith('.html'))) { const t = fs.readFileSync(path.join(root, f), 'utf8'); if (t.includes('js/' + d)) { assert.ok(t.includes('js/trade-ui.js'), f + ' opens the market (' + d + ') without its window'); n++ } } }
/* every good stands in a column of its kind and has a level; the painter's table says the same as the window's */
{ const ui = fs.readFileSync(path.join(root, 'js/trade-ui.js'), 'utf8'), py = fs.readFileSync(path.join(root, 'tools/trade-cards/paint.py'), 'utf8');
  const obj = (src, re) => Object.fromEntries([...src.match(re)[1].matchAll(/(\w+)\s*[:=]\s*'?(\w+)'?/g)].map(m => [m[1], m[2]]));
  const L = obj(ui, /LEVEL = \{(.*?)\}/), P = obj(py, /LEVEL=dict\((.*?)\)/), K = obj(ui, /KIND_OF = \{(.*?)\}/), stall = ui.match(/ORDER = (\[.*?\]);/)[1]; delete P.guard;
  assert.deepEqual(L, P, 'levels differ between js/trade-ui.js and tools/trade-cards/paint.py'); n++;
  for (const k of Object.keys(S.TRADE)) { assert.ok(L[k] && K[k] && stall.includes("'" + k + "'"), k + ' has no kind, level or place in the stall'); n++ } }
/* every town with a market has a person of that town (with a picture) behind the stall, and every way of speaking has all its moments; nobody says ข้า / ผม in the shared lines */
{ globalThis.window = { matchMedia: () => ({ matches: true }) }; const fs2 = fs; eval(fs2.readFileSync(path.join(root, 'js/trade-ui.js'), 'utf8')); const { WHO, SAY } = window.TradeUI; globalThis.Settlements = S; const F = require('../js/local-faces.js'), keys = Object.keys(SAY.sly).sort();
  for (const t of Object.keys(S.SETTLEMENTS)) { const w = WHO[t]; assert.ok(w && SAY[w[1]] && w[2], t + ' has nobody behind its stall'); if (w[0] !== 'vera') { assert.ok(Object.values(S.LOCAL_ID[t]).includes(w[0]), w[0] + ' does not live in ' + t); assert.ok(fs.existsSync(path.join(root, F.face(w[0], 'angry').src)), w[0] + ' has no picture') } n++ }
  for (const [k, v] of Object.entries(SAY)) { assert.deepEqual(Object.keys(v).sort(), keys, k); assert.ok(!/(?<!เ)ข้า(?!ง|ว)|ผม/.test(Object.values(v).join(' ')), k); n++ } }
/* money on the table adds up: loose coins + bags + chests = the sum (the loose coins may be left out from 1,000 on, when there is no room) */
{ const { pile } = window.TradeUI.kit; for (const v of [1, 99, 100, 289, 500, 540, 999, 1000, 4321, 5000, 9999, 10000, 12847, 250000]) for (const w of [244, 344]) { const h = pile(v, w); let sum = 0;
    for (const m of h.matchAll(/<b>([\d,]+)<small>G<\/small><\/b>(?:<em>×(\d+)<\/em>)?/g)) sum += +m[1].replace(/,/g, '') * +(m[2] || 1); const coins = [...h.matchAll(/st-c(\d+)\.webp/g)].reduce((a, m) => a + +m[1], 0);
    assert.ok(sum + coins === v || v >= 1000 && !coins && v - sum < 100, v + ' shows ' + (sum + coins)); n++ } }
console.log('trade ui: ' + n + ' checks passed');
