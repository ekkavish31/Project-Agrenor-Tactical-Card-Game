/* v98.1560 · every spell has a level (1–5) and every element can draw all five (js/vfx-great-gl.js · js/vfx-gl.js · js/flat-battle.js SPELL_LEVEL) */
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
/* v98.1654 · the weight of a hit grows with the level, whatever the element: light, sparks, bend, sound, shaking (js/vfx-blast-gl.js · js/town-battle.js strikeWeight) */
require('../js/vfx-blast-gl.js'); const B = globalThis.BlastGL, up = a => a.every((x, i) => !i || x >= a[i - 1]) && a[4] > a[1] && a[1] > a[0];
for (const k of ['size', 'light', 'flash', 'bend', 'n', 'speed', 'life', 'glow']) ok(up([1, 2, 3, 4, 5].map(l => B.LEVEL[l][k])), 'the hit of a higher level is never weaker: ' + k);
for (const k of looks) { ok(B.KIND[k], 'the element has its own sparks: ' + k); ok([1, 2, 3, 4, 5].every(l => B.level({ kind: k, level: l }) === l), 'and all five levels: ' + k) }
ok(['light', 'heavy', 'critical', 'finisher'].every((tier, i) => B.level({ kind: 'impactCore', of: 'sword', tier }) === i + 1), 'a weapon hit is as heavy as it landed'); ok(!B.level({ kind: 'impactCore', of: 'fire', tier: 'heavy' }), 'a spell is not given two hits');
ok(tb.includes("'js/vfx-blast-gl.js'"), 'the battle loads vfx-blast-gl.js');
const nums = n => tb.match(new RegExp(n + ' = \\[([^\\]]+)\\]'))[1].split(',').map(Number).slice(1); for (const n of ['HIT_GAIN', 'HIT_HOLD', 'HIT_EDGE']) { const a = nums(n); ok(a.length === 5 && a.every((x, i) => !i || x >= a[i - 1]) && a[4] > a[2], 'grows with the level: ' + n) }
const snd = path.join(root, 'assets/audio/sfx/vfx'); if (fs.existsSync(snd)) { for (const l of [1, 2, 3, 4, 5]) ok(fs.existsSync(path.join(snd, `lv${l}.mp3`)), `sound of the level: lv${l}`); for (const k of [...looks, 'steel']) ok(fs.existsSync(path.join(snd, `imp-${k}.mp3`)), 'sound of the blow: ' + k) }
console.log(bad ? bad + ' failed' : 'all passed'); process.exit(bad ? 1 : 0);
