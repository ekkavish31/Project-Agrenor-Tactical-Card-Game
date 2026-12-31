/* v98.1568 · every per-picture size (CHARACTER_SCALE_ADJUST.frame) belongs to a real picture, is found from the address the battle uses, and leaves the weapon's length alone. Run: node tools/test-hero-proportions.cjs */
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('node:assert/strict');
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8');
const w = {}; w.window = w.globalThis = w; vm.createContext(w);
for (const f of ['js/character-scale-adjust-data.js', 'js/character-scale-adjust.js']) vm.runInContext(read(f), w);
const F = w.CharScaleAdjust.frameFactor, frame = w.CHARACTER_SCALE_ADJUST.frame, keys = Object.keys(frame);
/* the sizes are drawn into the picture files themselves; only a picture that would be cut off by the 384 frame may keep a factor.
   v98.1720 · a wide pose may sit on a larger canvas instead: its factor is then canvas / 384 (the figure stays at its drawn size), corrected by at most 8% when the figure itself was drawn larger or smaller (v98.1733) */
const canvas = k => { const b = fs.readFileSync(path.join(root, 'assets', k + '.webp')), t = b.toString('latin1', 12, 16);
  return t === 'VP8X' ? 1 + b.readUIntLE(24, 3) : t === 'VP8L' ? 1 + (b.readUInt16LE(21) & 0x3fff) : b.readUInt16LE(26) & 0x3fff };
const wide = new Set(keys.filter(k => fs.existsSync(path.join(root, 'assets', k + '.webp')) && canvas(k) > 384));
for (const k of wide) assert.ok(Math.abs(frame[k] / (canvas(k) / 384) - 1) <= .08, k + ' must be canvas / 384, within 8%');
assert.ok(keys.length - wide.size <= 12, 'resize the picture file instead of adding a factor: ' + keys.filter(k => !wide.has(k)));
for (const k of keys) {
  assert.ok(fs.existsSync(path.join(root, 'assets', k + '.webp')), 'no picture for ' + k);
  assert.ok(wide.has(k) || frame[k] !== 1 && frame[k] > .85 && frame[k] < 1.25, k + ' ' + frame[k]);
  assert.equal(F('assets/' + k + '.webp?v=v98.1'), frame[k]);
}
for (const s of ['assets/characters/hero-male/stance/unarmed-sw.webp', 'assets/characters/hero-female/victory/victory-sw-1.webp', '', null]) assert.equal(F(s), 1);
/* the fist places follow the resized pictures: a place saved on the old picture (no v2) gives way, one saved now is kept */
{ const store = {}, W = { localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v }, removeItem: k => { delete store[k] } } }; W.window = W.globalThis = W; vm.createContext(W); vm.runInContext(read('js/weapon-anchors.js'), W);
  const WA = W.WeaponAnchors, first = WA.get('hero-male', 'slash:1', 'SE'); store['project-a-weapon-anchors-v1'] = JSON.stringify({ 'hero-male': { 'slash:1': { SE: { x: .1, y: .1, a: 0 } } } });
  assert.equal(WA.get('hero-male', 'slash:1', 'SE').x, first.x); assert.equal(WA.source('hero-male', 'slash:1', 'SE'), 'default');
  WA.set('hero-male', 'slash:1', 'SE', { x: .2, y: .2, a: 0 }); assert.equal(WA.get('hero-male', 'slash:1', 'SE').x, .2); }
/* the real weaponDef of the battle: the length on screen (scale × picture size) is the same with and without the factor */
const src = read('js/town-battle.js'), line = src.split('\n').find(l => l.includes('const weaponDef = ')); assert.ok(line);
const def = vm.runInNewContext(line.trim().replace('const weaponDef = ', 'f = ') + '\nf', { window: {}, WEXTRA: { spear: { size: [1, 4], scale: .84 } }, f: null });
const A = { equipment: {} }; for (const k of [1, 1.08, 1.18]) assert.ok(Math.abs(def(A, 'spear', { _artK: k }).scale * k - .84) < 1e-9);
assert.equal(def(A, 'spear', { _artK: 1.18 }, true).scale, .84);
/* companions: SE / NW files are mirror copies of SW / NE, so both sides carry the same size · the battle reads the picture's size on both companion paths */
for (const k of keys) { const m = /^(tactics\/\w+)_(sw|se|ne|nw)_(\w+)$/.exec(k); if (m) assert.equal(frame[`${m[1]}_${{ sw: 'se', se: 'sw', ne: 'nw', nw: 'ne' }[m[2]]}_${m[3]}`], frame[k], 'mirror of ' + k) }
assert.match(src, /frameFactor\?\.\(selected\.src\)/); assert.match(src, /frameFactor\?\.\(i\.src\)/);
/* the sibling fights at the size of their own look, whoever the player leads */
for (const lead of ['male', 'female']) { w.HeroVariant = { get: () => lead }; const D = w.CHARACTER_SCALE_ADJUST; assert.equal(w.CharScaleAdjust.factor('battle', 'hero', D), 1); assert.equal(w.CharScaleAdjust.factor('battle', 'hero-female', D), D.global['hero-female']) }
/* v98.1785 · feet on the ground line: every picture in the table is there, moves a little only, and the battle asks for it */
{ const T = w.CHARACTER_SCALE_ADJUST.shift, S = w.CharScaleAdjust.footShift; assert.ok(Object.keys(T).length > 30); for (const [k, v] of Object.entries(T)) { assert.ok(fs.existsSync(path.join(root, 'assets', k + '.webp')), 'no picture for ' + k); assert.ok(v && Math.abs(v) <= 17, k); assert.equal(S('assets/' + k + '.webp?r=v98.1'), v / 384) } assert.equal(S('assets/none.webp'), 0); assert.match(src, /footShift\?\.\(f\.src\)/) }
console.log('hero proportions PASS (' + keys.length + ' pictures)');
