/* Installed art must survive BOTH town render paths and obey the host's live NPC actions. */
'use strict';
const assert = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm');
const manifest = JSON.parse(fs.readFileSync('data/asset-manifest.json', 'utf8'));
const c = { ASSET_MANIFEST: manifest, console }; c.window = c;
for (const f of ['town-walk-maps', 'town-maps', 'town-cast-art']) vm.runInNewContext(fs.readFileSync('js/' + f + '.js', 'utf8'), c);
const replacements = {
  deepcairn: ['inn', 'shop', 'hall'],
  northgate: ['hall', 'depot', 'inn', 'camp'],
  lakenhold: ['inn', 'shop'],
  thornwatch: ['inn']
};
for (const [town, ids] of Object.entries(replacements)) {
  const sub = c.TownWalkMaps.mapOf(town), full = c.TownMaps.get(town);
  for (const id of ids) {
    const station = sub.stations.find(s => s.id === id);
    const sprite = 'assets/village-town/buildings/towns/' + town + '-' + id + '.webp';
    assert.equal(station.art, 'img:' + sprite);
    assert.equal(full.pictures[id].file, sprite);
    assert.ok(fs.existsSync(sprite), sprite);
    assert.deepEqual(Array.from(full.acts[id]), Array.from(station.actions));
  }
}
assert.match(fs.readFileSync('village-town.html', 'utf8'), /const NPC_HOUSE_ART=true/);
for (let i = 1; i <= 8; i++) assert.ok(fs.existsSync('assets/village-town/buildings/npc-house-' + i + '.webp'));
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
console.log('PASS: ten town station sprites on both render paths and eight villager house sprites; NPC presence/anchors/free spots; Ash 12 frames × four directions.');
