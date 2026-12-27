/* node tools/test-local-faces.cjs — v98.1697 · every town person, side-quest speaker and guild counter has painted faces (js/local-faces.js), the files exist, and each set has a height row (js/portrait-scale.js) */
const assert = require('assert'), fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
globalThis.window = globalThis;
for (const f of ['settlements', 'side-quests', 'local-faces', 'portrait-scale', 'portrait-facing', 'story-actors', 'story-cast', 'guild-desk']) require(path.join(ROOT, 'js', f + '.js'));
const LF = globalThis.LocalFaces, ST = globalThis.Settlements, file = src => assert(fs.existsSync(path.join(ROOT, src)), 'missing ' + src);
let n = 0;
for (const [town, row] of Object.entries(ST.LOCAL_ID)) for (const [name, id] of Object.entries(row)) { assert(LF.has(id), 'no face: ' + id); assert.equal(LF.idOf(town, name), id); n++ }
for (const id of Object.keys(globalThis.SideQuests.SPEAKERS)) { assert(LF.has(id), 'no face: ' + id); n++ }
assert.equal(LF.idOf('lakenhold', 'ผู้ตรวจการฝ่ายเสบียง'), null); assert.equal(LF.idOf('deepcairn', 'โบดิล หัวหน้าคนงานเหมือง'), 'deepcairn.bodil');
for (const [id, [set]] of Object.entries(LF.SETS)) {
  for (const mood of ['neutral', 'happy', 'angry', 'worry', 'sad', 'surprised', 'think']) { const s = globalThis.StoryActors.facePic(id, {}, mood); file(s); assert.equal(globalThis.StoryCast.face(id, mood).src, s) }
  const src = `assets/portraits/${set}-neutral.webp`; assert(globalThis.PortraitScale.fit(src), 'no height row: ' + set); assert.equal(globalThis.PortraitFacing.face(src), 'L');
}
assert.match(LF.face('sqIvy', 'angry').src, /ivy-angry/); assert.match(LF.face('haven.valen', 'angry').src, /valen-neutral/);
for (const post of Object.keys(globalThis.GuildDesk.STAFF)) { const m = globalThis.GuildDesk.greet(post).match(/url\('([^']+)'/); assert(m, 'no face at the desk: ' + post); file(m[1]) }
console.log('local faces: ' + n + ' people ok');
