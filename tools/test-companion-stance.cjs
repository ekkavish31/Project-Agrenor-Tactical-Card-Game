// node tools/test-companion-stance.cjs — measure the actual battle sprites before and after fitting.
const assert = require('node:assert/strict');
const { createCanvas, loadImage } = require('@napi-rs/canvas');
const path = require('node:path');
const root = path.join(__dirname, '..');
global.window = global;
global.document = { createElement: () => createCanvas(1, 1) };
global.localStorage = { getItem: () => null };
for (const f of ['hero-attacks', 'weapon-anchors', 'character-scale-adjust-data', 'character-scale-adjust',
  'asset-manifest-play', 'companion-wear-data', 'companion-stance', 'job-look']) require(path.join(root, 'js', f));
const read = src => loadImage(path.join(root, src));
function measure(pic, lift = 0) {
  const w = pic.width, c = createCanvas(w, w), ctx = c.getContext('2d');
  ctx.drawImage(pic, 0, 0);
  const data = ctx.getImageData(0, 0, w, w).data;
  let lo = w, hi = -1, left = w, right = -1;
  for (let y = 0; y < w; y++) {
    let n = 0;
    for (let x = 0; x < w; x++) if (data[4 * (y*w + x) + 3] >= 100) {
      n++;
      if (y >= w * (.84 + lift)) { left = Math.min(left, x); right = Math.max(right, x) }
    }
    if (n >= 5) { lo = Math.min(lo, y); hi = Math.max(hi, y) }
  }
  return { data, top: lo, foot: hi - w * lift, span: right - left, height: (hi - lo + 1) / w };
}
(async () => {
  const sheets = await Promise.all(['companions', 'insignia'].map(n => read('assets/ui/jobs/wear/' + n + '.webp')));
  // JobLook assigns src on creation. The two atlas images are decoded already.
  global.Image = class { constructor() { return Object.defineProperty(sheets.shift(), 'src', { writable: true, value: '' }) } };
  const rig = global.CompanionStance;
  let checked = 0;
  for (const [id, weapon, ready, target, stand] of [
    ['bram', 'hammer', 1, .915, 'assets/tactics/bram_sw_idle.webp'],
    ['sigrid', 'axe', 4, .891, 'assets/village-town/npc/sigrid/sw-stand.webp']
  ]) {
    const height = measure(await read(stand)).height;
    for (const dir of ['SW', 'SE', 'NE', 'NW']) for (let n = 1; n <= 4; n++) {
      // Check each original body once, even when a timeline holds or repeats the picture.
      const view = dir[0] === 'S' ? 'SW' : 'NE';
      const key = (view === 'SW' ? 'slash2:' : 'slash2-ne:') + n;
      const index = HeroAttacks.SETS[id].slash2.tracks[view].findIndex(frame => frame.bodyKey === key);
      assert.ok(index >= 0, id + ' missing ' + key);
      const f = HeroAttacks.frameInfo(id, 'slash2:' + (index + 1), dir), img = await read(f.src);
      assert.equal(f.bodyKey, key);
      const src = f.src + '?r=1', pic = JobLook.ally(img, src, id, 1);
      assert.equal(JobLook.ally(img, src, id, 1), pic);
      const offset = JobLook.footOffset(pic);
      assert.ok(offset > 0 && offset < .05);
      const before = measure(img), after = measure(pic, offset);
      assert.equal(after.foot, before.foot);
      assert.ok(after.span < before.span && after.span > before.span * .85);
      const a = WeaponAnchors.get(id, f.anchorKey || 'slash2:' + n, dir, weapon);
      const fists = [[a.x, a.y], ...(a.f || [])];
      const scratch = createCanvas(img.width, img.height), ctx = scratch.getContext('2d');
      ctx.drawImage(img, 0, 0);
      assert.equal(rig.fit(ctx, src), offset);
      const pixels = ctx.getImageData(0, 0, img.width, img.height).data;
      const limit = Math.ceil(Math.max(...fists.map(p => p[1])) * img.width) + 10;
      assert.ok(Buffer.from(pixels.buffer).subarray(0, limit * img.width * 4)
        .equals(Buffer.from(before.data.buffer).subarray(0, limit * img.width * 4)), 'rig must not touch hands or head ' + f.src);
      if (n === ready && dir === 'SW') {
        const ratio = after.height * CharScaleAdjust.frameFactor(src) / height;
        assert.ok(Math.abs(ratio - target) < .005, id + ' ' + ratio);
      }
      checked++;
    }
  }
  let steps = 0;
  for (const cycle of Object.values(ASSET_MANIFEST.studioAllyWalks.sigrid)) {
    for (const { src } of cycle.frames) {
      const img = await read(src), body = JobLook.ally(img, src, 'sigrid', 1);
      const m = measure(body);
      assert.ok(Math.abs(m.foot - 360) <= 2, src + ' sole row ' + m.foot);
      assert.equal(JobLook.footOffset(body), 0);
      steps++;
    }
  }
  assert.equal(steps, 48);
  assert.equal(rig.walk('assets/tactics/imported/ally-other-walk-sw-mw4fgmyj/frame-05.webp'), 0);
  assert.equal(rig.fit(createCanvas(480,480).getContext('2d'), 'assets/tactics/companion-attacks/kier/slash2-1.webp'), 0);
  console.log('PASS', checked, 'attack frames and directions,', steps, 'walk frames');
})().catch(e => { console.error(e); process.exitCode = 1 });
