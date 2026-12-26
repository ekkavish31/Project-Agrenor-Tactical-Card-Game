/* v98.1662 · the 2D battle field left the game for good (user, 26 Dec 2026): nothing may draw a ground, a prop or a backdrop in its place again, and no address may bring it back.   node tools/test-no-2d-field.cjs
   Static. The 3D field itself, opened as a player opens it: tools/e2e-only-3d.cjs --only fight */
'use strict';
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), ROOT = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), code = f => read(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1');

for (const f of ['js/field-r18.js', 'js/field-r18-layouts.js', 'js/terrain-height-art.js']) assert(!fs.existsSync(path.join(ROOT, f)), f + ' is back');
const page = read('battle-field.html'); for (const s of ['field-r18', 'terrain-height-art', 'tilt-shift']) assert(!page.includes('js/' + s), 'battle-field.html loads ' + s);

/* the host makes the map and the camera, no scenery: no pictures, patterns or drawn curves */
const host = code('js/field-host.js'), land = code('js/field-diorama.js');
for (const [n, s] of [['field-host', host], ['field-diorama', land]]) for (const w of ['createPattern', 'new Image', '.ellipse(', '.arc(', 'terrain/ground', 'scenes/']) assert(!s.includes(w), `js/${n}.js draws scenery again: ${w}`);
for (const w of ['paintGround', 'groundCanvas', 'propCode', 'FieldDiorama.sky', 'FieldDiorama.paint', 'FieldDiorama.tile']) assert(!host.includes(w), 'js/field-host.js: ' + w);
const w = {}; vm.runInNewContext(read('js/field-diorama.js'), { globalThis: w }); assert.deepEqual(Object.keys(w.FieldDiorama).sort(), ['WATER', 'areas', 'grade', 'landforms', 'rotate', 'structures', 'walkOK']);

/* every address gives a player the 3D field: only an automated browser that did not ask for it goes without */
const open = (search, webdriver) => {
  const root = { addEventListener() { }, SetPieces: null }, ctx = { window: root, location: { search }, navigator: { webdriver }, document: {}, URLSearchParams, addEventListener() { }, performance, Error, Promise, Object };
  root.Only3D = { test2d: asked => !!webdriver && !asked, webgl: () => true, watch() { }, fail() { } }; vm.runInNewContext(read('js/field-r19-scenes.js'), ctx); return !!root.FieldR19 };
for (const q of ['', '?look=2d', '?look=r18', '?edit=1', '?look=2d&edit=1&biome=snow', '?bg=pumpkin-patch&look=r18']) assert(open(q, false), 'a player got no 3D field with "' + q + '"');
assert(open('?look=r19', true)); assert(!open('', true), 'test browsers stay on the blank ground');
assert(/test2d: asked => !!navigator\.webdriver && !asked/.test(read('js/only-3d.js')), 'the rule of js/only-3d.js changed: check that it is never true for a player');
console.log('✓ no 2D battle field: painter gone, no address brings it back');
