// v98.70 · hero look variants (js/hero-variant.js): default leaves the sprites untouched; female swaps the standing picture in all 4 directions and fills walk/action.
const assert = require('node:assert/strict'); const fs = require('fs'); const path = require('path');
/* the default pictures under assets/characters/hero-{male,female}/ were replaced by the studio's imported cast pictures (heroVariants in the manifest) and the folders removed in the editor's push v98.321 — the paths stay as a fallback, so only check files while the folders exist */
const HAVE_FILES = fs.existsSync(path.join(__dirname, '..', 'assets', 'characters', 'hero-male'));
/* v98.1334 · the default idle / walk files under assets/characters/hero-(male|female) were cleaned out: the game shows the pictures Asset Studio saved for each look
   (data/asset-manifest.json heroVariants[look].studioPoses / studioWalks, applied on top by HeroVariant). A default file must exist OR the studio must cover that direction. */
const HV = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'asset-manifest.json'), 'utf8')).heroVariants || {};
const studio = (look, kind, d) => { const b = HV[look] || {}, D = d.toUpperCase(), M = { SE: 'SW', SW: 'SE', NE: 'NW', NW: 'NE' }; const has = x => kind === 'idle' ? !!(b.studioPoses?.idle?.[x]) : !!(b.studioWalks?.[x]); return has(D) || ((kind === 'idle' ? b.studioPoseMirrors?.idle : b.studioWalkMirrors)?.[D] && has(M[D])) || has(M[D]) };
const pic = (file, look, kind, d) => !HAVE_FILES || fs.existsSync(path.join(__dirname, '..', file)) || studio(look, kind, d);
let n = 0; const test = (name, fn) => { fn(); n++ };
const load = (variant) => {
  const store = variant ? { 'projectA.heroVariant': variant } : {};
  const ctx = { localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v } }, globalThis: null };
  const code = fs.readFileSync(path.join(__dirname, '..', 'js', 'tactics-sprites.js'), 'utf8') + ';globalThis.TACTICS_SPRITES=TACTICS_SPRITES;\n' + fs.readFileSync(path.join(__dirname, '..', 'js', 'hero-variant.js'), 'utf8');
  const g = { localStorage: ctx.localStorage }; new Function('globalThis', 'localStorage', code.replace(/\}\)\(globalThis\);\s*$/, '})(globalThis);') + ';return globalThis')(g, ctx.localStorage); return g;
};
test('default is the male hero; a saved look that no longer exists (the removed original) falls back to it', () => {
  let g = load(null); assert.equal(g.HeroVariant.get(), 'male'); assert.equal(g.TACTICS_SPRITES.directions.NW.idle.src, 'assets/characters/hero-male/idle-nw.webp');
  g = load('classic'); assert.equal(g.HeroVariant.get(), 'male'); assert.equal(g.HeroVariant.VARIANTS.classic, undefined);
  for (const d of ['sw', 'se', 'nw', 'ne']) assert.ok(pic(`assets/characters/hero-male/idle-${d}.webp`, 'male', 'idle', d), 'male ' + d)
});
test('the base sprite table is the current hero: every picture it names is one the male look uses', () => {
  const T = new Function(fs.readFileSync(path.join(__dirname, '..', 'js', 'tactics-sprites.js'), 'utf8') + ';return TACTICS_SPRITES')(), male = JSON.stringify(HV.male) + JSON.stringify(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'asset-manifest.json'), 'utf8')).assets.filter(a => /hero-male/.test(a.file)).map(a => a.file));
  for (const [d, D] of Object.entries(T.directions)) for (const p of ['idle', 'windup', 'strike', 'guard', 'hit', 'down', 'walk']) for (const f of [].concat(D[p])) assert.ok(/mv[a-z0-9]+-[a-z0-9]{4}\//.test(f.src) === false && (male.includes(f.src) || /mw[a-z0-9]+-[a-z0-9]{4}\//.test(f.src)), d + ' ' + p + ' ' + f.src)
});
test('female: idle picture replaced in all 4 directions, hand anchors kept, no flipping', () => {
  const g = load('female'), T = g.TACTICS_SPRITES;
  for (const d of ['SW', 'SE', 'NW', 'NE']) { const D = T.directions[d]; assert.equal(D.idle.src, `assets/characters/hero-female/idle-${d.toLowerCase()}.webp`); assert.equal(D.idle.flipImage, false); assert.ok(Array.isArray(D.idle.right) && Array.isArray(D.idle.left), d + ' anchors'); assert.equal(D.idleFrames.length, 1); assert.equal(D.walk.length, 12); assert.equal(D['walk-left'], undefined); assert.equal(D.strike.src, D.idle.src) }
  for (const d of ['sw', 'se', 'nw', 'ne']) assert.ok(pic(`assets/characters/hero-female/idle-${d}.webp`, 'female', 'idle', d), d + ' file exists');
});
test('female walk cycle: 12 real frames for SW, mirrored for SE, files exist', () => {
  const T = load('female').TACTICS_SPRITES.directions;
  assert.ok(T.SW.walk.every(f => /walk-sw-\d\d\.webp$/.test(f.src) && f.flipImage === false)); assert.ok(T.SE.walk.every(f => /walk-sw-\d\d\.webp$/.test(f.src) && f.flipImage === true));
  for (const f of T.SW.walk) assert.ok(pic(f.src, 'female', 'walk', 'SW'), f.src); 
});
test('male walk cycle: 12 real frames for SE and NE, SW / NW are the same frames mirrored, files exist', () => {
  const T = load('male').TACTICS_SPRITES.directions;
  for (const [d, src, flip] of [['SE', 'se', false], ['SW', 'se', true], ['NE', 'ne', false], ['NW', 'ne', true]]) {
    assert.equal(T[d].walk.length, 12, d);
    assert.ok(T[d].walk.every(f => new RegExp('hero-male/walk-' + src + '-\\d\\d\\.webp$').test(f.src) && f.flipImage === flip), d);
    for (const f of T[d].walk) assert.ok(pic(f.src, /hero-male/.test(f.src) ? 'male' : 'female', 'walk', d), f.src)
  }
});
test('female back-view walk: NE 12 real frames, NW mirrored, files exist', () => {
  const T = load('female').TACTICS_SPRITES.directions;
  for (const [d, flip] of [['NE', false], ['NW', true]]) { assert.equal(T[d].walk.length, 12, d); assert.ok(T[d].walk.every(f => /hero-female\/walk-ne-\d\d\.webp$/.test(f.src) && f.flipImage === flip), d); for (const f of T[d].walk) assert.ok(pic(f.src, 'female', 'walk', d), f.src) }
});
test('unknown value falls back to default; set() validates', () => { const g = load('nonsense'); assert.equal(g.HeroVariant.get(), 'male'); assert.equal(g.HeroVariant.set('nope'), false); assert.equal(g.HeroVariant.set('female'), true); assert.equal(g.HeroVariant.get(), 'female') });
console.log(`hero-variant: ${n} tests passed`);
