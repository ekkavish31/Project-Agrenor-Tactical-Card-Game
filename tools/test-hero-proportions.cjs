/* v98.1568 · every per-picture size (CHARACTER_SCALE_ADJUST.frame) belongs to a real picture, is found from the address the battle uses, and leaves the weapon's length alone. Run: node tools/test-hero-proportions.cjs */
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('node:assert/strict');
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
const w = {}; w.window = w.globalThis = w; vm.createContext(w);
for (const f of ['js/character-scale-adjust-data.js', 'js/character-scale-adjust.js']) vm.runInContext(read(f), w);
const F = w.CharScaleAdjust.frameFactor, frame = w.CHARACTER_SCALE_ADJUST.frame, keys = Object.keys(frame);
assert.ok(keys.length > 30);
for (const k of keys) {
  assert.ok(fs.existsSync(path.join(root, 'assets', k + '.webp')), 'no picture for ' + k);
  assert.ok(frame[k] !== 1 && frame[k] > .85 && frame[k] < 1.25, k + ' ' + frame[k]);
  assert.equal(F('assets/' + k + '.webp?v=v98.1'), frame[k]);
}
for (const s of ['assets/characters/hero-male/stance/unarmed-sw.webp', 'assets/characters/hero-female/victory/victory-sw-1.webp', '', null]) assert.equal(F(s), 1);
/* the four pictures of one swing stay within 5% of each other, so the figure does not pump */
for (const set of ['slash', 'thrust', 'slash2', 'thrust2', 'slash-ne', 'thrust-ne', 'slash2-ne']) { const v = [1, 2, 3, 4].map(n => frame[`characters/hero-male/attack/${set}-${n}`]); assert.ok(Math.max(...v) - Math.min(...v) <= .051, set + ' ' + v) }
/* the real weaponDef of the battle: the length on screen (scale × picture size) is the same with and without the factor */
const src = read('js/town-battle.js'), line = src.split('\n').find(l => l.includes('const weaponDef = ')); assert.ok(line);
const def = vm.runInNewContext(line.trim().replace('const weaponDef = ', 'f = ') + '\nf', { window: {}, WEXTRA: { spear: { size: [1, 4], scale: .84 } }, f: null });
const A = { equipment: {} }; for (const k of [1, 1.08, 1.18]) assert.ok(Math.abs(def(A, 'spear', { _artK: k }).scale * k - .84) < 1e-9);
assert.equal(def(A, 'spear', { _artK: 1.18 }, true).scale, .84);
/* companions: SE / NW files are mirror copies of SW / NE, so both sides carry the same size · the battle reads the picture's size on both companion paths */
for (const k of keys) { const m = /^(tactics\/\w+)_(sw|se|ne|nw)_(\w+)$/.exec(k); if (m) assert.equal(frame[`${m[1]}_${{ sw: 'se', se: 'sw', ne: 'nw', nw: 'ne' }[m[2]]}_${m[3]}`], frame[k], 'mirror of ' + k) }
for (const c of ['bram', 'luna', 'mil', 'kier']) assert.ok(keys.some(k => k.startsWith('tactics/' + c + '_')), c);
assert.match(src, /frameFactor\?\.\(selected\.src\)/); assert.match(src, /frameFactor\?\.\(i\.src\)/);
/* the sibling fights at the size of their own look, whoever the player leads */
for (const lead of ['male', 'female']) { w.HeroVariant = { get: () => lead }; const D = w.CHARACTER_SCALE_ADJUST; assert.equal(w.CharScaleAdjust.factor('battle', 'hero', D), 1); assert.equal(w.CharScaleAdjust.factor('battle', 'hero-female', D), D.global['hero-female']) }
console.log('hero proportions PASS (' + keys.length + ' pictures)');
