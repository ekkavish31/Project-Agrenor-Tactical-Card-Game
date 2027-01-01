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
context.Image = class { set src(v) { this.onload?.() } };
for (let i = 0; i < 20; i++) for (const set of Object.values(attacks.SETS.male)) attacks.hasBack(set);   // the pictures arrive one by one
for (const [char, weapon, name] of [
  ['female','bow','bowdraw'], ['female','tome','read'], ['female','hammer','slash2'],
  ['female', 'sword', 'slash'], ['female', 'spear', 'thrust2'],
  ['kier', 'sword', 'slash'], ['kier', 'spear', 'thrust2'],
  ['bram', 'hammer', 'slash2'], ['luna', 'staff', 'thrust2'], ['mil', 'knife', 'thrust'],
  ['sigrid', 'axe', 'slash2'], ['nadia', 'knife', 'thrust'], ['olwen', 'staff', 'thrust2'], ['orla', 'staff', 'thrust2'],
  ['male', 'bow', 'bowdraw'], ['male', 'tome', 'read'], ['male', 'log', 'slash2']
]) {
  const profile = profiles.get(profiles.kindOf(weapon));
  const owner = ['female', 'male'].includes(char) ? 'hero-' + char : char;
  assert.equal(attacks.setFor(char, weapon).name, name);
  for (const dir of ['SW', 'SE', 'NE', 'NW']) {
    const start = attacks.pick(char, weapon, 'windup', 0, profile, dir);
    const impact = attacks.pick(char, weapon, 'strike', 0, profile, dir);
    /* v98.1540 · facing away needs REAR pictures: a set without them gives null (the page draws the character's own rear pose) — never the front picture */
    if ((dir === 'NE' || dir === 'NW') && !(attacks.setFor(char, weapon).backSrcs && attacks.hasBack(attacks.setFor(char, weapon)))) { assert.equal(start, null); assert.equal(impact, null); continue }
    assert.ok(start && impact);
    assert.equal(start.n, 1);
    /* v98.1700 · the wind-up is held on the picture with the weapon farthest back; held on picture 1, picture 2 opens the strike */
    const one = ['bowdraw', 'read'].includes(name), hold = attacks.holdOf(char, name, dir), held = attacks.pick(char, weapon, 'windup', 5000, profile, dir), blow = attacks.pick(char, weapon, 'strike', profile.strikeMs * .5, profile, dir);
    assert.equal(held.n, one ? 1 : hold); assert.equal(blow.n, one ? 1 : start.reel ? start.reel.part && attacks.REELS[start.keyBase].wind + 1 + Math.floor(attacks.REELS[start.keyBase].strike / 2) : 3);
    assert.equal(impact.n, one ? 1 : start.reel ? hold + 1 : hold === 1 ? 2 : 3);
    assert.ok(fs.existsSync(path.join(root, impact.src)), impact.src);
    assert.ok(anchors.get(owner, impact.anchorKey, dir), owner + ' ' + impact.anchorKey + ' ' + dir);
  }
}
// A studio override remains authoritative for rear views, including its own reflection flag.
const profile = profiles.get('slash');
const custom = { slashFrames: [1, 2, 3, 4].map(n => ({ src: 'custom-' + n, flipImage: false })) };
assert.equal(attacks.pick('female', 'sword', 'strike', 60, profile, 'NE', custom).src, 'custom-3');
assert.equal(attacks.pick('female', 'sword', 'strike', 0, profile, 'NE', custom).flip, false);
assert.equal(attacks.pick('female', 'sword', 'guard', 0, profile, 'SW'), null);
assert.equal(attacks.setFor('bram', 'bow'), null);
assert.match(attacks.frameInfo('mil', 'slash2:1', 'SW').src, /mil\/slash2-r1\.webp$/);
assert.match(attacks.frameInfo('mil', 'slash2:1', 'NE').src, /mil\/slash-study\/slash2-ne-3\.webp$/);
assert.equal(attacks.frameInfo('mil', 'thrust:5', 'NW'), null);
// v98.1809 · the male lead's rear thrusts and two-hand blow are DRAWN back to the stance: the held picture is the last one of the blow, the way back plays only after the hold
for (const [weapon, last, all] of [['knife', 8, 12], ['hammer', 10, 15], ['spear', 8, 13]]) {
  const p = profiles.get(profiles.kindOf(weapon)), ms = attacks.backMs('male', weapon, undefined, 'NE'), at = ret => attacks.pick('male', weapon, 'strike', 9000, p, 'NE', undefined, undefined, ret);
  for (const s of attacks.setFor('male', weapon).backSrcs) for (const f of [s, s.replace('.webp', '-grip.webp')]) assert.ok(fs.existsSync(path.join(root, f)), f);
  assert.ok(ms > 200 && ms < 400); assert.equal(at(-1).n, last); assert.equal(at(0).n, last + 1); assert.equal(at(ms).n, all); assert.ok(anchors.get('hero-male', at(ms).anchorKey, 'NW'));
  assert.equal(attacks.backMs('male', weapon, undefined, 'SW') > 0, weapon === 'spear');
}
// v98.1814 · the front two-hand thrust: 10 pictures with their own grip layer, lowered first (2), straight out, the last 4 are the way back
for (const [weapon, dir] of [['spear', 'SW'], ['staff', 'SE']]) {
  const p = profiles.get(profiles.kindOf(weapon)), set = attacks.setFor('male', weapon, 'thrust'), ms = attacks.backMs('male', weapon, 'thrust', dir), at = (pose, e, ret) => attacks.pick('male', weapon, pose, e, p, dir, undefined, 'thrust', ret);
  assert.equal(set.srcs.length, 10); for (const s of set.srcs) for (const f of [s, s.replace('.webp', '-grip.webp')]) assert.ok(fs.existsSync(path.join(root, f)), f);
  assert.deepEqual([at('windup', 0), at('windup', 9000), at('strike', 0), at('strike', 9000, -1), at('strike', 9000, 0), at('strike', 9000, ms)].map(f => f.n), [1, 2, 3, 6, 7, 10]);
  for (let n = 1; n <= 10; n++) { const a = anchors.get('hero-male', 'thrust2:' + n, dir); assert.equal(a.layer, 'under'); assert.equal(a.f.length, 1) }
  assert.match(at('strike', 9000, -1).grip, /thrust2-r6-grip\.webp$/);
  assert.match(attacks.pick('male', weapon, 'strike', 0, p, dir, { thrust2Frames: set.srcs.map(src => ({ src })) }).grip, /thrust2-r3-grip\.webp$/, 'the battle hands over its own list of pictures');
  const A = [3, 4, 5, 6].map(n => anchors.get('hero-male', 'thrust2:' + n, 'SW').a); assert.ok(Math.max(...A) - Math.min(...A) <= 3, 'the spear does not swing in the blow');
}
// v98.1720 · seen from behind these play their own rear pictures, and Orla's healing has both of hers in both views
for (const [char, weapon] of [['bram', 'hammer'], ['kier', 'sword'], ['luna', 'staff'], ['mil', 'knife'], ['sigrid', 'axe'], ['nadia', 'knife'], ['olwen', 'staff'], ['orla', 'staff']])
  assert.match(attacks.pick(char, weapon, 'strike', 5000, profiles.get(profiles.kindOf(weapon)), 'NW').src, ['bram','sigrid'].includes(char) ? /-ne-6\.webp$/ : /-ne-4\.webp$/);
for (const n of [1, 2]) for (const d of ['sw', 'ne']) { assert.ok(fs.existsSync(path.join(root, `assets/tactics/companion-attacks/orla/heal-${d}-${n}.webp`))); assert.ok(anchors.get('orla', 'heal:' + n, d.toUpperCase())) }
console.log('weapon attack sets PASS');
// Kier's current standing slot is the reference for replacement poses and public character art.
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'data/asset-manifest.json'), 'utf8'));
// Orla uses Arz's full front thrust, including the release. Rear views keep their four original frames.
for (const weapon of ['staff', 'spear']) for (const dir of ['SW', 'SE', 'NE', 'NW']) {
  const p = profiles.get(profiles.kindOf(weapon)), rear = dir[0] === 'N';
  const duration = attacks.backMs('orla', weapon, 'thrust', dir);
  const pick = (who, pose, e, ret) => attacks.pick(who, weapon, pose, e, p, dir, null, 'thrust', ret);
  assert.equal(attacks.drawnBody('orla', weapon, 'thrust', dir), !rear);
  if (rear) {
    assert.equal(duration, 0);
    const last = pick('orla', 'strike', 900, -1);
    assert.ok(last.back && !last.grip && !last.reel);
    assert.match(last.src, /orla\/thrust2-ne-4\.webp$/);
    continue;
  }
  assert.equal(duration, 255);
  const seen = new Set();
  function check(pose, e, ret = -1) {
    const f = pick('orla', pose, e, ret);
    assert.deepEqual(f.reel, pick('male', pose, e, ret).reel);
    if (seen.has(f.n)) return;
    seen.add(f.n);
    const a = anchors.get('orla', f.anchorKey, dir);
    assert.equal(f.anchorKey, 'thrust2-r:' + f.n);
    assert.equal(a.layer, 'under');
    assert.equal(a.f.length, 1);
    assert.equal(f.flip, dir === 'SE');
    assert.equal(f.src, 'assets/tactics/companion-attacks/orla/thrust2-r' + f.n + '.webp');
    assert.equal(f.grip, f.src.replace('.webp', '-grip.webp'));
    for (const file of [f.src, f.grip]) {
      assert.ok(attacks.backFiles().includes(file));
      assert.ok(fs.existsSync(path.join(root, file)), file);
      assert.ok(manifest.assets.some(slot => slot.file === file && slot.frame === f.n));
    }
  }
  for (let e = 0; e < p.windMs; e += 5) check('windup', e);
  for (let e = 0; e < 900; e += 5) check('strike', e);
  assert.equal(pick('orla', 'strike', 900, -1).n, 6);
  for (let e = 0; e < duration; e += 5) check('strike', 900 + e, e);
  assert.deepEqual([...seen], [1,2,3,4,5,6,7,8,9,10]);
}
console.log('Orla thrust and return PASS');

const kierIdle = manifest.assets.find(a => a.id === 'tactics-kier-sw-idle');
assert.equal(kierIdle.file, 'assets/tactics/kier_sw_idle.webp');
assert.deepEqual(fs.readFileSync(path.join(root, 'assets/allies/kier.webp')), fs.readFileSync(path.join(root, kierIdle.file)));
/* v98.1420 · v98.1314 removed Kier's OLD village sprites (stand + 12-frame walks). v98.1408 (cb4950bc) added NEW village standing poses on purpose
   (same as Mil / Berg) — the creator said to keep them (4 Dec 2026). So the folder may exist, but only with the 4 new stand pictures the manifest lists,
   and none of the removed old pictures may come back (checked by content). */
{ const dir = path.join(root, 'assets/village-town/npc/kier'), OLD = new Set(['128a5524c5bb6e02', '4c3ea021bd89e646', '3ccede43242a03cf', 'd180c9441a42ce2a', '79f01eb50f1d15b5', 'cef7c74c3d063e0b', 'fc04c2155274560d', '69239ca468daec77', '23624f32b08c8bf4', '79cde7bec3b44f75', 'faaf6c322004c0e1', '43f6f30956696642', 'cbc7f371cefad3ae', 'e4fec6676c5d2a99', '9624a21880b2eb23', '78bb53de503aff11', '52591da142dead48', '37a830d566a20b36', '9424d4077e4c596b', '9eda37ae683fb1f7', '016358cb702de93b', '109edcc7df0e9c82', '24e6490b8441ef03', 'b54730dfbce7511a', '5ee242c167c4bbb0', '4464245e025b6464', '0fc9b6e7bb75d1c6', '744a737100b80a2d']);
  if (fs.existsSync(dir)) {
    const listed = new Set(manifest.assets.filter(a => a.file?.startsWith('assets/village-town/npc/kier/')).map(a => path.basename(a.file)));
    for (const f of fs.readdirSync(dir)) {
      assert.ok(listed.has(f), 'assets/village-town/npc/kier/' + f + ' is not in the manifest');
      assert.equal(/walk/.test(f), false, 'old Kier village walk frame came back: ' + f);
      assert.equal(OLD.has(require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(dir, f))).digest('hex').slice(0, 16)), false, 'old Kier village picture came back: ' + f);
    }
  } }
assert.equal(fs.existsSync(path.join(root, 'assets/tactics/companion-attacks/kier.webp')), false);
const kierFrames = manifest.assets.filter(a => a.file?.startsWith('assets/tactics/companion-attacks/kier/'));
const reels = kierFrames.filter(a => a.poseTag);
const rearSlash = kierFrames.filter(a => a.file.includes('/slash-study/'));
assert.equal(rearSlash.length, 4);
assert.equal(kierFrames.length - reels.length - rearSlash.length, 16);
assert.equal(reels.length, 20);
for (const who of ['kier', 'mil']) for (const [weapon, action] of [['rapier', 'thrust'], ['hammer', 'slash2']]) {
  const profile = profiles.get(profiles.kindOf(weapon));
  const seen = new Set();
  for (const dir of ['NE', 'NW']) {
    if (who === 'mil' && action === 'thrust') {
      const seenRear = new Set();
      for (const pose of ['windup','strike']) for (let e = 0; e < 900; e += 3) {
        const p = attacks.pick(who, weapon, pose, e, profile, dir);
        assert.ok(p.back && !p.reel && p.flip === (dir === 'NW'));
        assert.equal(p.src, 'assets/tactics/companion-attacks/mil/thrust-ne-' + p.n + '.webp');
        assert.ok(anchors.get(who, p.anchorKey, dir));
        seenRear.add(p.n);
      }
      assert.deepEqual([...seenRear], [1, 2, 3, 4]);
    } else if (action === 'slash2') {
      const p = attacks.pick(who, weapon, 'strike', 0, profile, dir);
      assert.equal(p.anchorKey, 'slash2-ne-r:6');
      assert.ok(p.back && p.flip === (dir === 'NW'));
    } else assert.equal(attacks.pick(who, weapon, 'strike', 0, profile, dir), null);
  }
  for (const pose of ['windup','strike']) for (let e = 0; e < (pose === 'windup' ? profile.windMs : 1000); e += 3) {
    const [master, front, mirror] = [['male','SW'], [who,'SW'], [who,'SE']].map(([actor,dir]) => attacks.pick(actor, weapon, pose, e, profile, dir));
    assert.deepEqual(front.reel, master.reel);
    assert.ok(!front.flip && mirror.flip && mirror.src === front.src);
    assert.equal(front.anchorKey, action + '-r:' + master.n);
    if (seen.has(front.src)) continue;
    seen.add(front.src);
    assert.ok(fs.existsSync(path.join(root, front.src)));
    assert.equal(attacks.frameInfo(who, action + ':' + front.n, 'SW').anchorKey, front.anchorKey);
    assert.equal(manifest.assets.find(r => r.file === front.src)?.poseTag, who + '/' + action + '/sw');
    const a = anchors.get(who, front.anchorKey, 'SW'), b = anchors.get(who, mirror.anchorKey, 'SE');
    assert.equal(b.x, 1 - a.x); assert.equal(a.y, b.y); assert.equal(b.a, -a.a);
    if (action === 'slash2') assert.equal(b.f[0][0], 1 - a.f[0][0]);
  }
  assert.equal(seen.size, 10);
}
for (const frame of kierFrames) {
  assert.equal(frame.reference, kierIdle.file);
  assert.equal(frame.headReferenceSha256, require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(root,kierIdle.file))).digest('hex'));
  assert.ok(rearSlash.includes(frame) ? frame.artRevision === 'v98.1826' : frame.poseTag ? frame.artRevision === 'v98.1790' : ['v98.1632', 'v98.1721'].includes(frame.artRevision), frame.file);   // v98.1721: the heads look straight ahead (tools/characters/head-up.py)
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

/* The same body can be held across two weapon angles. Check the order of distinct painted poses separately. */
{
  const ctx = vm.createContext({ localStorage: { getItem: () => null }, Image: class { set src(v) { this.onload?.() } } });
  for (const file of ['attack-profiles.js', 'hero-attacks.js', 'weapon-anchors.js', 'offhand.js', 'job-wear-data.js']) vm.runInContext(fs.readFileSync(path.join(root, 'js', file), 'utf8').replace(/window\.JOB_WEAR/, 'globalThis.JOB_WEAR'), ctx);
  const H = ctx.HeroAttacks, P = ctx.AttackProfiles.get('slash');
  for (const look of ['female']) for (const dir of ['SW', 'SE', 'NE', 'NW']) {
    for (let i = 0; i < 40; i++) H.pick(look, 'sword', 'strike', 5000, P, dir);   // pictures "load"
    for (let e = 0; e < P.strikeMs + H.GROUPS.slash.after - 60; e += 5) H.pick(look, 'sword', 'strike', e, P, dir);
    H.pick(look, 'sword', 'strike', P.strikeMs + H.GROUPS.slash.after, P, dir); H.pick(look, 'sword', 'strike', P.strikeMs + H.GROUPS.slash.after, P, dir);
    const seen = []; for (let e = 0; e < 700; e += 5) { const p = H.pick(look, 'sword', 'strike', e, P, dir); if (seen.at(-1)?.src !== p.src) seen.push({ ...p, e, body: Number(p.bodyKey.split(':')[1]) }) }
    assert.deepEqual(seen.map(p => p.body).slice(-5), [3, 5, 6, 7, 4], look + ' ' + dir);
    for (const p of seen.slice(-4, -1)) {
      assert.ok(p.e >= P.strikeMs * (dir[0] === 'N' ? .5 : 1), 'the blade passes the body on the last rear strike or later');
      assert.ok(fs.existsSync(path.join(root, p.src)), p.src); assert.ok(ctx.JOB_WEAR[p.src]?.w, 'outfit ' + p.src); assert.ok(fs.existsSync(path.join(root, 'assets/ui/jobs/wear/' + ctx.JOB_WEAR[p.src].cf + '.webp')));
      const a = ctx.WeaponAnchors.get('hero-' + look, p.anchorKey, dir); assert.ok(Number.isFinite(a?.x), look + ' ' + p.anchorKey + ' ' + dir); assert.ok(ctx.OffHand.HAND[look][p.bodyKey]);
    }
  }
  /* v98.1809 · a drawn attack is never leaned by the game, the four-picture ones still are */
  for (const d of ['SW', 'SE', 'NE', 'NW']) { for (const w of ['sword', 'knife', 'hammer']) assert.equal(H.drawnBody('male', w, null, d), true, w + d); assert.equal(H.drawnBody('male', 'spear', null, d), true, 'spear ' + d); assert.equal(H.drawnBody('female', 'sword', null, d), true); assert.equal(H.drawnBody('kier', 'knife', null, d), d[0] === 'S') }
  /* Kier and Bram: the same, their first outfit piece is painted in the pictures */
  vm.runInContext('var window = globalThis;' + fs.readFileSync(path.join(root, 'js/companion-wear-data.js'), 'utf8'), ctx);
  for (const [who, weapon] of [['kier', 'sword'], ['bram', 'hammer'], ['sigrid', 'axe']]) for (const dir of ['SW', 'SE', 'NE', 'NW']) {
    const Q = ctx.AttackProfiles.get(ctx.AttackProfiles.kindOf(weapon)), at = e => H.pick(who, weapon, 'strike', e, Q, dir, null, null, e - 700); for (let i = 0; i < 3; i++) at(Q.strikeMs + H.groupOf(who === 'kier' ? 'slash' : 'slash2').after);
    const seen = []; for (let e = 0; e < 900; e += 5) { const p = at(e); if (seen.at(-1)?.src !== p.src) seen.push({ ...p, e, body: Number(p.bodyKey.split(':')[1]) }) }
    assert.deepEqual(seen.map(p => p.body).slice(-5), [3, 5, 6, 7, 4], who + ' ' + dir);
    for (const p of seen.slice(-4, -1)) { assert.ok(p.e >= Q.strikeMs * (who === 'kier' && dir[0] === 'N' ? .5 : 1)); assert.ok(fs.existsSync(path.join(root, p.src)), p.src); assert.ok(ctx.COMPANION_WEAR.pics[p.src], 'outfit ' + p.src);
      const a = ctx.WeaponAnchors.get(who, p.anchorKey, dir), b = ctx.WeaponAnchors.get(who, (who === 'bram' ? 'slash2' : p.keyBase) + ':4', dir); assert.ok(Math.hypot(a?.x - b?.x, a?.y - b?.y) < .03, who + ' ' + p.anchorKey + ' ' + dir); assert.ok(Math.abs(a.a - b.a) < 65) }   // v98.1761 · the fist may swing on a little, the blade goes past picture 4 and comes back
    const g = n => ctx.WeaponAnchors.get(who, seen.find(p => p.body === n).anchorKey, dir).a; assert.notEqual(g(5), g(4), who + ' ' + dir + ': the weapon follows through')
  }
  /* v98.1763 · Bram, Sigrid and Luna with a one-hand blade: their own pictures 5–7, dressed, in the slash group */
  for (const who of ['bram', 'sigrid', 'luna']) for (const dir of who === 'luna' ? ['SW', 'SE'] : ['SW', 'SE', 'NE', 'NW']) {
    const at = e => H.pick(who, 'sword', 'strike', e, P, dir); for (let i = 0; i < 3; i++) at(P.strikeMs + H.GROUPS.slash.after);
    const seen = []; for (let e = 0; e < 900; e += 5) { const p = at(e); if (seen.at(-1)?.src !== p.src) seen.push({ ...p, e, body: Number(p.bodyKey.split(':')[1]) }) }
    assert.deepEqual(seen.map(p => p.body).slice(-5), [3, 5, 6, 7, 4], who + ' one hand ' + dir);
    for (const p of seen) { assert.ok(fs.existsSync(path.join(root, p.src)), p.src); assert.ok(ctx.COMPANION_WEAR.pics[p.src], 'outfit ' + p.src); assert.ok(Number.isFinite(ctx.WeaponAnchors.get(who, p.anchorKey, dir)?.a), who + ' ' + p.anchorKey) }
    const g = n => Math.abs(ctx.WeaponAnchors.get(who, seen.find(p => p.body === n).anchorKey, dir).a); assert.ok(g(5) > g(6) && g(6) > g(7), who + ' ' + dir + ': lowest at picture 5, then the tip comes up')
  }
  for (const dir of ['NE', 'NW']) assert.match(H.pick('luna', 'sword', 'strike', 100, P, dir).src, /luna\/slash-study\/slash-ne-/);
  assert.equal(attacks.pick('female', 'sword', 'strike', 200, profiles.get('slash'), 'SW').n, 5);
  /* v98.1761 · one hand and two hands are separate groups: a fighter holding the other kind of weapon gets none of this one's pictures or timing */
  assert.deepEqual([H.GROUPS.slash.hands, H.GROUPS.slash2.hands], [1, 2]);
  for (const [who, one, two] of [['male', false, false], ['female', true, false], ['kier', true, false], ['bram', true, true], ['sigrid', true, true], ['luna', true, false]]) { assert.equal(!!H.setFor(who, 'sword', 'slash')?.mid && H.setFor(who, 'sword', 'slash').name === 'slash', one, who + ' one hand'); assert.equal(!!H.setFor(who, 'axe', 'slash')?.mid, two, who + ' two hands') }
  assert.equal(H.followOf('male', 'sword', null, 'SW'), null); assert.equal(H.followOf('male', 'sword', null, 'NE'), null); assert.equal(H.followOf('female', 'sword', null, 'NE'), null); assert.equal(H.followOf('bram', 'hammer', null, 'SW'), null); assert.equal(H.followOf('male', 'axe', null, 'NE'), null);
  console.log('in-between slash pictures PASS');
  /* v98.1785 · the male lead's reels: every picture once and in order, the blow lands on the last strike picture, each has its file, its grip, its left hand and its outfit; the blade turns one way through the blow */
  for (const [weapon, dirs, key] of [['sword', ['SW', 'SE'], 'slash'], ['sword', ['NE', 'NW'], 'slash-ne'], ['rapier', ['SW', 'SE'], 'thrust'], ['axe', ['SW', 'SE'], 'slash2'], ['knife', ['SW'], 'thrust']]) for (const dir of dirs) {
    const Q = ctx.AttackProfiles.get(ctx.AttackProfiles.kindOf(weapon)), R = H.REELS[key], all = R.wind + R.strike + R.follow.length, seen = [], add = (pose, e) => { const p = H.pick('male', weapon, pose, e, Q, dir); if (seen.at(-1)?.n !== p.n) seen.push({ ...p, pose, e }); assert.ok(p.reel.e >= 0 && p.reel.T > 0) };
    for (let i = 0; i < 40; i++) H.pick('male', weapon, 'strike', 0, Q, dir);
    for (let e = 0; e < Q.windMs; e += 2) add('windup', e); for (let e = 0; e < 1500; e += 2) add('strike', e);
    assert.deepEqual(seen.map(p => p.n), Array.from({ length: all }, (_, i) => i + 1), key + ' ' + dir); assert.equal(H.pick('male', weapon, 'windup', 9000, Q, dir).n, R.wind); assert.equal(H.pick('male', weapon, 'strike', 9000, Q, dir).n, all);
    assert.ok(seen[R.wind + R.strike].e >= Q.strikeMs, 'nothing follows before the blow has landed');
    for (const p of seen) { assert.equal(p.anchorKey, key + ':' + p.n); assert.equal(p.flip, dir === 'SE' || dir === 'NW'); assert.ok(fs.existsSync(path.join(root, p.src)), p.src); const W = ctx.JOB_WEAR[p.src]; assert.ok(W?.w && W.c && W.s, 'outfit ' + p.src); assert.ok(Number.isFinite(ctx.WeaponAnchors.get('hero-male', p.anchorKey, dir)?.a), p.anchorKey); if (key !== 'slash2') assert.ok(ctx.OffHand.HAND.male[p.anchorKey], 'left hand ' + p.anchorKey) }
    if (key !== 'thrust') { const a = seen.slice(R.wind - 1, R.wind + R.strike).map(p => ctx.WeaponAnchors.get('hero-male', p.anchorKey, dir).a), s = Math.sign(a[1] - a[0]); for (let i = 1; i < a.length; i++) assert.equal(Math.sign(a[i] - a[i - 1]), s, key + ' ' + dir + ': the blade turns back') }
  }
  console.log('male reels PASS');
}

// Every timing slot, including the five rear return slots and both mirrors.
{
  let checked = 0;
  const files = new Set(), listed = new Set(manifest.assets.map(x => x.file));
  for (const who of ['female','kier','bram','mil','luna','sigrid','nadia','orla','olwen','ren','berg']) {
    for (const weapon of ['sword','hammer']) for (const dir of ['SW','SE','NE','NW']) {
      const actor = who === 'female' ? 'hero-female' : who, P = profiles.get(profiles.kindOf(weapon));
      const name = weapon === 'sword' ? 'slash' : 'slash2', rear = dir[0] === 'N', key = name + (rear ? '-ne' : '');
      const R = attacks.REELS[key], seen = new Set(), backMs = attacks.backMs(who, weapon, 'slash', dir);
      assert.equal(backMs, attacks.backMs('male', weapon, 'slash', dir));
      assert.equal(attacks.holdOf(actor, name, dir), R.wind);
      assert.ok(attacks.drawnBody(actor, weapon, 'slash', dir));
      function check(pose, elapsed, ret) {
        const at = w => attacks.pick(w, weapon, pose, elapsed, P, dir, null, 'slash', ret);
        const f = at(actor), master = at('male');
        assert.deepEqual(f.reel, master.reel);
        if (seen.has(f.n)) return;
        seen.add(f.n); files.add(f.src); checked++;
        assert.equal(f.flip, dir === 'SE' || dir === 'NW');
        assert.equal(!!f.back, rear);
        assert.equal(f.anchorKey, key + '-r:' + f.n);
        const info = attacks.frameInfo(actor, name + ':' + f.n, dir);
        assert.equal(info.src, f.src); assert.equal(info.anchorKey, f.anchorKey);
        assert.ok(fs.existsSync(path.join(root, f.src)), f.src);
        if (f.src.includes('/slash-study/')) assert.ok(listed.has(f.src), f.src);
        const a = anchors.get(actor, f.anchorKey, dir), m = anchors.get(actor, f.anchorKey, {SW:'SE', SE:'SW', NE:'NW', NW:'NE'}[dir]);
        assert.ok(a.x > 0 && a.x < 1 && a.y > 0 && a.y < 1 && Number.isFinite(a.a));
        assert.ok(Math.abs(a.x + m.x - 1) < 1e-6 && a.y === m.y && a.a === -m.a);
        if (name === 'slash2' && f.src.includes('/slash-study/')) assert.equal(a.f.length, 1);
      }
      for (let e = 0; e < P.windMs; e += 10) check('windup', e, -1);
      for (let e = 0; e < 950; e += 10) check('strike', e, -1);
      for (let e = 0; e < backMs; e += 10) check('strike', 950 + e, e);
      assert.equal(seen.size, R.wind + R.strike + R.follow.length + (R.back?.length || 0));
    }
  }
  assert.equal(checked, 924); assert.equal(files.size, 227);
  assert.equal([...files].filter(f => f.includes('/slash-study/')).length, 104);
  console.log('Slash timing, grips and mirrors PASS', checked);
}
