/* Installed art must survive BOTH town render paths and obey the host's live NPC actions. */
'use strict';
const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm');
const manifest = JSON.parse(fs.readFileSync('data/asset-manifest.json', 'utf8'));
const c = { ASSET_MANIFEST: manifest, console }; c.window = c;
for (const f of ['town-walk-maps', 'town-maps', 'town-cast-art']) vm.runInNewContext(fs.readFileSync('js/' + f + '.js', 'utf8'), c);
/* v98.1430 · creator 5 Dec 2026: the six town pictures were removed on purpose (Cart v98.1428) and will be generated anew → until then each station is a
   code-drawn stand-in (temp) on BOTH render paths: the sub-map keeps code:bld, the village renderer gets no picture for it (and still the station's anchors).
   When the new pictures land: point the stations back to img:assets/village-town/buildings/towns/<town>-<id>.webp and restore the picture check here. */
let n = 0;
for (const [town, ids] of [['deepcairn', ['inn', 'hall']], ['northgate', ['hall', 'depot', 'inn', 'camp']]]) {
  const sub = c.TownWalkMaps.mapOf(town), full = c.TownMaps.get(town);
  for (const id of ids) {
    const station = sub.stations.find(s => s.id === id), gone = 'assets/village-town/buildings/towns/' + town + '-' + id + '.webp';
    assert.ok(station.temp && /^code:bld:/.test(station.art), town + ' ' + id + ' is a temp code stand-in'); assert.ok(!full.pictures[id]);
    if (fs.existsSync(gone)) console.log('note: ' + gone + ' is back — point the station to it'); assert.deepEqual(Array.from(full.acts[id]), Array.from(station.actions)); n++;
  }
}
const full = c.TownMaps.get('deepcairn'), places = full.base.map(a => ({ id: a[0] }));
const action = { who: 'darren', name: 'คุยกับดาร์เรน', with: ['at:mine'] };
const spots = (...actions) => c.TownCastArt.spots(full, actions, places, () => ({ u: 0, v: 0 }), (u, v) => u > 0);
assert.equal(spots(action).length, 1); assert.equal(spots(action)[0].place.id, 'mine');
assert.equal(spots(action, action).length, 1); assert.equal(spots().length, 0);
assert.equal(spots({ ...action, with: ['at:unknown'] }).length, 0);
assert.equal(c.TownCastArt.spots(full, [action], places, () => ({ u: 0, v: 0 }), () => true).length, 0);
assert.equal(spots({ ...action, who: 'missing-cast' }).length, 0);
for (const dir of ['SW', 'SE', 'NE', 'NW']) {
  const walk = manifest.studioAllyWalks.ash[dir]; assert.equal(walk.frames.length, 12);
  for (const frame of walk.frames) {
    const slot = manifest.assets.find(a => a.id === frame.assetId); assert.equal(slot.file, frame.src); assert.equal(slot.status, 'final'); assert.ok(fs.existsSync(slot.file));
  }
}
console.log('PASS: six town stations are temp code stand-ins on both render paths (art to come); NPC presence/anchors/free spots; Ash 12 frames × four directions.');
