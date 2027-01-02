// Run after fetching the matching agrenor-assets branch.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const { createCanvas, loadImage } = require('@napi-rs/canvas');
const root = path.join(__dirname, '..');
const people = ['hero-male', 'hero-female', 'bram', 'kier', 'berg', 'ren', 'mil', 'sigrid', 'nadia', 'luna', 'orla', 'olwen'];
const jobs = ['warrior', 'guardian', 'ranger', 'cleric', 'rogue', 'mage'];
const lock = require('../data/fit07-standing-lock.json');
assert.equal(lock.status, 'COMPLETE');
assert.equal(Object.keys(lock.gitBlobs).length, people.length * jobs.length * 2);
function checkStandingLock(url) {
  const bytes = fs.readFileSync(path.join(root, url));
  const blob = require('node:crypto').createHash('sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex');
  assert.equal(blob, lock.gitBlobs[url.slice('assets/'.length)], 'Locked Fit 07 standing art changed: ' + url);
}
let request;
const world = {
  localStorage: { getItem: () => null }, document: { createElement: () => createCanvas(1, 1) },
  Image: class {
    constructor() {
      if (!request) return { complete: true, naturalWidth: 0 };
      const [url, image] = request;
      request = null;
      return Object.defineProperty(image, 'src', { configurable: true, set(src) { assert.equal(src, url + '?v=fit07-v27') } });
    }
  }
};
world.window = world;
vm.createContext(world);
for (const name of ['asset-manifest-play', 'tactics-sprites', 'hero-variant', 'hero-motion', 'job-look']) {
  vm.runInContext(fs.readFileSync(path.join(root, 'js', name + '.js'), 'utf8'), world);
}
const J = world.JobLook, size = 384;
function render(im, flip) {
  const c = createCanvas(size, size), g = c.getContext('2d');
  if (flip) { g.translate(size, 0); g.scale(-1, 1) }
  g.drawImage(im, 0, 0);
  return Buffer.from(g.getImageData(0, 0, size, size).data);
}
(async () => {
  let tests = 0;
  for (const who of people) for (const id of jobs) for (const view of ['sw', 'ne']) {
    const url = 'assets/characters/' + who + '/class-equipment/fit-07/' + id + '-' + view + '.webp';
    checkStandingLock(url);
    const image = await loadImage(path.join(root, url));
    assert.equal(image.width, size);
    assert.equal(image.height, size);
    request = [url, image];
    for (const dir of [view, view === 'sw' ? 'se' : 'nw']) {
      const lead = who.startsWith('hero-');
      const frame = lead && world.HeroMotion.frame(world.HeroVariant.tableFor(who.slice(5)), dir.toUpperCase(), 0, false);
      const source = lead ? frame.src : ['ren','sigrid','nadia','olwen','orla'].includes(who) ? 'assets/village-town/npc/' + who + '/' + dir + '-stand.webp' : 'assets/tactics/' + who + '_' + dir + '_idle.webp';
      const src = 'https://example.org/' + source + '?cache=1';
      const expected = render(image, dir !== view);
      for (const tier of [0, 1, 2]) {
        const pic = lead ? J.pic(null, src, { lines: [id], tier }) : J.ally(null, src, who, tier, '', [id]);
        assert(pic && render(pic, !!frame.flipImage).equals(expected), [who, id, dir, tier].join(' '));
        assert.equal(J.rise(pic) > 0, tier === 2);
        tests++;
      }
      assert.equal(request, null);
      if (!lead) {
        assert.equal(J.ally(null, src, who, 0, '', [id, 'mage']), null);
        assert.equal(J.ally(null, src, who, 0, '', undefined), null);
        assert.equal(J.ally(null, src.replace('idle', 'strike').replace('stand', 'walk'), who, 0, '', [id]), null);
      }
    }
  }
  console.log('PASS Fit 07 V27 —', tests, 'renders, 144 assets, 4 directions, 3 tiers');
})().catch(e => { console.error(e); process.exitCode = 1 });
