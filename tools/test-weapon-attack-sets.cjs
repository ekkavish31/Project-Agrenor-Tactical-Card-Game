const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const context = vm.createContext({ localStorage: { getItem: () => null } });
for (const file of ['attack-profiles.js', 'hero-attacks.js', 'weapon-anchors.js']) {
  vm.runInContext(fs.readFileSync(path.join(root, 'js', file), 'utf8'), context);
}
const { HeroAttacks: attacks, WeaponAnchors: anchors, AttackProfiles: profiles } = context;
for (const [char, weapon, name] of [
  ['female', 'sword', 'slash'], ['female', 'spear', 'thrust2'],
  ['kier', 'sword', 'slash'], ['kier', 'spear', 'thrust2'],
  ['bram', 'hammer', 'slash2'], ['luna', 'staff', 'thrust2'], ['mil', 'knife', 'thrust'],
  ['male', 'bow', 'bowdraw'], ['male', 'tome', 'read'], ['male', 'log', 'slash2']
]) {
  const profile = profiles.get(profiles.kindOf(weapon));
  const owner = ['female', 'male'].includes(char) ? 'hero-' + char : char;
  assert.equal(attacks.setFor(char, weapon).name, name);
  for (const dir of ['SW', 'SE', 'NE', 'NW']) {
    const start = attacks.pick(char, weapon, 'windup', 0, profile, dir);
    const impact = attacks.pick(char, weapon, 'strike', 0, profile, dir);
    assert.ok(start && impact);
    assert.equal(start.n, 1);
    assert.equal(impact.n, ['bowdraw', 'read'].includes(name) ? 1 : 3);
    assert.ok(fs.existsSync(path.join(root, impact.src)), impact.src);
    assert.ok(anchors.get(owner, impact.anchorKey, dir), owner + ' ' + impact.anchorKey + ' ' + dir);
  }
}
// A studio override remains authoritative for rear views, including its own reflection flag.
const profile = profiles.get('slash');
const custom = { slashFrames: [1, 2, 3, 4].map(n => ({ src: 'custom-' + n, flipImage: false })) };
assert.equal(attacks.pick('female', 'sword', 'strike', 0, profile, 'NE', custom).src, 'custom-3');
assert.equal(attacks.pick('female', 'sword', 'strike', 0, profile, 'NE', custom).flip, false);
assert.equal(attacks.pick('female', 'sword', 'guard', 0, profile, 'SW'), null);
assert.equal(attacks.setFor('bram', 'bow'), null);
assert.equal(attacks.frameInfo('mil', 'slash2:1', 'SW'), null);
console.log('weapon attack sets PASS');
// Kier's current standing slot is the reference for replacement poses and public character art.
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'data/asset-manifest.json'), 'utf8'));
const kierIdle = manifest.assets.find(a => a.id === 'tactics-kier-sw-idle');
assert.equal(kierIdle.file, 'assets/tactics/kier_sw_idle.webp');
assert.deepEqual(fs.readFileSync(path.join(root, 'assets/allies/kier.webp')), fs.readFileSync(path.join(root, kierIdle.file)));
assert.equal(fs.existsSync(path.join(root, 'assets/village-town/npc/kier')), false);
assert.equal(fs.existsSync(path.join(root, 'assets/tactics/companion-attacks/kier.webp')), false);
const kierFrames = manifest.assets.filter(a => a.file?.startsWith('assets/tactics/companion-attacks/kier/'));
assert.equal(kierFrames.length, 16);
for (const frame of kierFrames) {
  assert.equal(frame.reference, kierIdle.file);
  assert.equal(frame.headReferenceSha256, require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(root,kierIdle.file))).digest('hex'));
  assert.equal(frame.artRevision, 'v98.1315');
}
for (const clip of Object.values(manifest.studioAllyWalks.kier)) for (const frame of clip.frames) {
  const src = manifest.assets.find(a => a.id === frame.assetId)?.file || frame.src;
  assert.ok(fs.existsSync(path.join(root, src)), src);
}
console.log('current Kier reference and obsolete-art cleanup PASS');

vm.runInContext(fs.readFileSync(path.join(root,'js/character-scale-adjust-data.js'),'utf8').replace(/window\./g,'globalThis.'),context);
vm.runInContext(fs.readFileSync(path.join(root,'js/character-scale-adjust.js'),'utf8'),context);
for(const pose of ['slash','thrust','slash2','thrust2'])for(const dir of ['SW','SE','NE','NW'])assert.equal(context.CharScaleAdjust.poseFactor('kier',pose,null,dir),context.CharScaleAdjust.poseFactor('kier','idle',null,dir));
console.log('Kier attack poses inherit approved standing scale PASS');
