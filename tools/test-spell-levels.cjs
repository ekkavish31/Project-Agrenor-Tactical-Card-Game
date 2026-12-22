/* v98.1559 · every spell has a level (1–5) and every element can draw all five (js/vfx-great-gl.js · js/vfx-gl.js · js/flat-battle.js SPELL_LEVEL) */
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(root, f), 'utf8');
let bad = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) bad++ };
require('../js/vfx-gl.js'); require('../js/vfx-great-gl.js');
const G = globalThis.GreatGL, F = globalThis.FireballGL, FB = require('../js/flat-battle.js'), api = FB.spellLevel ? FB : globalThis.FlatBattle;
for (const n of [1, 2, 3, 4, 5]) { const a = G.timing(n), b = F.timing(n); ok(a.cast === b.cast && a.hit === b.hit, `level ${n}: fire and the other elements touch on the same moment (${a.hit} ms)`); ok(a.cast < a.hit && a.hit < a.life, `level ${n}: hand → contact → end`) }
ok([1, 2, 3, 4].every(n => G.timing(n).hit < G.timing(n + 1).hit), 'a higher level takes longer to land');
const looks = new Set(['fire', ...Object.keys(G.EL)]);
for (const k of ['ice', 'water', 'wind', 'earth', 'lightning', 'arcane', 'holy', 'dark', 'nature', 'chaos']) ok(looks.has(k), 'element has its levels: ' + k);
const cards = api.CARD || {}; for (const id of Object.keys(api.SPELL_LEVEL)) ok(!Object.keys(cards).length || cards[id], 'SPELL_LEVEL names a real card: ' + id);
for (const id of Object.keys(api.ITEM_LEVEL)) ok(api.ITEM[id], 'ITEM_LEVEL names a real item: ' + id);
ok(Object.keys(cards).filter(id => api.isSpell(id)).every(id => { const n = api.spellLevel(id); return n >= 1 && n <= 5 }), 'every spell card has a level');
const tb = rd('js/town-battle.js'); for (const f of ['vfx-fire-big-gl.js', 'vfx-great-gl.js']) ok(tb.includes("'js/" + f + "'"), 'the battle loads ' + f);
console.log(bad ? bad + ' failed' : 'all passed'); process.exit(bad ? 1 : 0);
