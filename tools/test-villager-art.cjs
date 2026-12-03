// The real village renderer must use the new NPC files in all four views,
// both when standing and when moving, without missing walk files/code figures.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), assert = require('node:assert/strict');
const root = path.join(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'data/asset-manifest.json')));
const loaded = [];
class Image {
  set src(value) { this.srcValue = value; const file = value.split('?')[0]; assert(fs.existsSync(path.join(root, file)), 'Missing image requested: ' + file); this.complete = true; this.naturalWidth = this.naturalHeight = 384; loaded.push(file); }
}
const context = { console, Image, ASSET_MANIFEST: manifest };
context.globalThis = context; vm.createContext(context);
for (const file of ['js/char-size.js', 'js/village-life.js', 'js/villager-draw.js']) vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file });
/* v98.1334 · only the villagers whose village stand pictures are still 'final' in the manifest: Berg's were retired (status 'missing') and he now
   uses his restyled tactics idle — that path is the drawer's documented fallback, not part of this file set. */
const names = ['finn', 'berg', 'ken', 'shep', 'vera', 'graven', 'tess', 'ash', 'pell', 'hugo', 'pim', 'pip'].filter(k => ['sw', 'se', 'ne', 'nw'].every(d => manifest.assets.find(a => a.id === `npc-${k}-${d}-stand`)?.status === 'final'));
assert(names.length >= 10, 'most villagers keep their village pictures');
const walkers = new Set(names);
let count = 0;
for (const key of names) {
  const person = context.VillageLife.P[key]; assert.equal(person.look.sprite, key);
  for (const direction of ['SW', 'SE', 'NE', 'NW']) for (const walking of [false, true]) {
    const draws = [], g = new Proxy({}, { get: (_, method) => method === 'drawImage' ? (...args) => draws.push(args) : () => {} });
    context.VillagerDraw(g, person.look, 100, 100, 1000, { face: direction, walking, scale: 1 });
    assert.equal(draws.length, 1, key + ' must draw a picture, not code geometry');
    const poseFile = walking && walkers.has(key) ? 'walk1' : 'stand';
    assert(new RegExp('[/_-]' + key + '[/_-]').test(draws[0][0].srcValue) && (walking ? !/-stand\./.test(draws[0][0].srcValue) : !/walk/.test(draws[0][0].srcValue)), key + ' ' + direction + ' ' + walking + ' → ' + draws[0][0].srcValue);   /* v98.1334: the villager's own picture (village stand/step, or the walk cycle Asset Studio saved for them) */
    const entry = manifest.assets.find(a => a.id === `npc-${key}-${direction.toLowerCase()}-stand`);
    assert.equal(entry.status, 'final'); assert.equal(entry.studioOwner.id, 'npc:' + key);
    if (key === 'pim' || key === 'pip') {
      assert.equal(person.look.small, true, 'retain the age flag for the code fallback');
      assert.equal(entry.ageScaleBaked, true, 'the real image already contains a smaller child');
    }
    const scale = draws[0][3] / 384;
    assert(Math.abs(draws[0][2] + context.CharSize.FEET_Y * scale) < .001, 'same foot anchor as other villagers');
    assert(Math.abs(draws[0][3] - context.CharSize.VILLAGE_HERO_PX * context.CharSize.DRAW.ally / context.CharSize.DRAW.hero) < .001, 'same lineup sizing rule');
    count++;
  }
}
assert(loaded.length >= names.length * 4 + walkers.size * 4, 'stand + step files for every face');   /* v98.1334: every requested file must exist (checked in Image.src) — a longer walk cycle loads more frames */
let alternating = 0;
for (const key of walkers) for (const face of ['SW', 'SE', 'NE', 'NW']) {
  const sequence = [], sizes = [];
  for (const time of [0, 130, 260, 390]) {
    const draws = [], g = new Proxy({}, { get: (_, method) => method === 'drawImage' ? (...args) => draws.push(args) : () => {} });
    context.VillagerDraw(g, context.VillageLife.P[key].look, 100, 100, time, { face, walking: true });
    assert.equal(draws.length, 1); sequence.push(draws[0][0].srcValue.split('?')[0].split('/').pop()); sizes.push(draws[0].slice(3));
  }
  const d = face.toLowerCase();
  assert(new Set(sequence).size >= 2, key + ' ' + face + ' walk animates: ' + sequence.join(' '));   /* v98.1334: the old two-picture step (walk1 ↔ stand) or a full walk cycle (walk1…n) */
  assert(sizes.every(size => size[0] === sizes[0][0] && size[1] === sizes[0][1]), 'changing the step must not resize the figure');
  const walk = manifest.assets.find(a => a.id === `npc-${key}-${d}-walk1`), stand = manifest.assets.find(a => a.id === `npc-${key}-${d}-stand`);
  if (walk?.normalization && stand?.normalization) assert.equal(walk.normalization.standingScale, stand.normalization.commonScale, 'same pixel scale as standing'); alternating++;
}
const standFiles = names.length * 4;
assert.equal(context.VillageLife.P.mil.look.sprite, 'mil');
for (const face of ['SW', 'SE', 'NE', 'NW']) {
  const draws = [], g = new Proxy({}, { get: (_, method) => method === 'drawImage' ? (...args) => draws.push(args) : () => {} });
  context.VillagerDraw(g, context.VillageLife.P.mil.look, 100, 100, 0, { face });
  assert.equal(draws.length, 1, 'Mil uses the existing picture rather than a code person');
  assert(draws[0][0].srcValue.includes('mil'));
}
console.log('PASS: ' + count + ' village render cases, ' + standFiles + ' real stand files, ' + alternating + ' four-phase stand/step sequences, shared feet and scale; children are not shrunk twice; existing Mil linked in 4 views');
