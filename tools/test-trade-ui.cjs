/* v98.1810 · the market window (js/trade-ui.js): every good has its card picture, and the pages that open the market load it after the rules */
const assert = require('node:assert/strict'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const S = require('../js/settlements.js'), at = k => path.join(root, 'assets/ui/trade', k + '.webp'); let n = 0;
for (const k of [...Object.keys(S.TRADE), 'guard', 'cart0', ...S.WAGON.map((w, i) => 'wagon' + (i + 1))]) { assert.ok(fs.existsSync(at(k)), 'no card picture for ' + k); n++ }
for (const f of ['place-interior.html', 'village-place.html', 'world-map.html']) { const t = fs.readFileSync(path.join(root, f), 'utf8'), a = t.indexOf('js/settlements.js'), b = t.indexOf('js/trade-ui.js'); assert.ok(a > 0 && b > a, f + ' must load js/trade-ui.js after js/settlements.js'); n++ }
for (const d of fs.readdirSync(path.join(root, 'js')).filter(f => f.endsWith('.js') && f !== 'settlements.js')) { if (!/Settlements\.tradePanel|ST\.tradePanel/.test(fs.readFileSync(path.join(root, 'js', d), 'utf8'))) continue;
  for (const f of fs.readdirSync(root).filter(f => f.endsWith('.html'))) { const t = fs.readFileSync(path.join(root, f), 'utf8'); if (t.includes('js/' + d)) { assert.ok(t.includes('js/trade-ui.js'), f + ' opens the market (' + d + ') without its window'); n++ } } }
console.log('trade ui: ' + n + ' checks passed');
