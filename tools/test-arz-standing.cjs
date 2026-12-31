// Run with node tools/test-arz-standing.cjs after fetching agrenor-assets.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const { createCanvas, loadImage } = require('@napi-rs/canvas');
const root = path.join(__dirname, '..'), size = 384;
const dir = 'assets/characters/hero-male/class-equipment/fit-07/';
const jobs = ['warrior', 'guardian', 'ranger', 'cleric', 'rogue', 'mage'];
const sprites = new Map(), requests = [];
const g = { hp: 50, inventory: [], village: { character: { level: 1, xp: 0, points: 0, stats: {} } } };
const P = require('../js/progression.js');
P.sync(g);
const world = {
  Progression: P, WorldState: { game: () => g }, localStorage: { getItem: () => null },
  document: { createElement: () => createCanvas(1, 1) },
  Image: class {
    constructor() {
      const src = requests.shift();
      if (!src) return { complete: true, naturalWidth: 0 };
      const img = sprites.get(src);
      // Match the game's request to the decoded local WebP.
      return Object.defineProperty(img, 'src', { configurable: true, set(value) { assert.equal(value.split('?')[0], src) } });
    }
  }
};
world.window = world;
vm.createContext(world);
for (const name of ['asset-manifest-play', 'tactics-sprites', 'hero-variant', 'hero-motion', 'job-wear-data', 'job-look']) {
  vm.runInContext(fs.readFileSync(path.join(root, 'js', name + '.js'), 'utf8'), world);
}
const J = world.JobLook;
const idle = d => world.HeroMotion.frame(world.HeroVariant.tableFor('male'), d, 0, false);
const read = src => loadImage(path.join(root, src));
function render(img, flip) {
  const c = createCanvas(size, size), ctx = c.getContext('2d');
  if (flip) { ctx.translate(size, 0); ctx.scale(-1, 1) }
  ctx.drawImage(img, 0, 0);
  return Buffer.from(ctx.getImageData(0, 0, size, size).data);
}
(async () => {
  const base = await read(idle('SW').src);
  assert.equal(J.pic(base, idle('SW').src, J.mine()), base);
  let cases = 0;
  for (const id of jobs) {
    const front = dir + id + '-sw.webp', back = dir + id + '-ne.webp';
    const symbol = 'assets/ui/jobs/wear/symbol-' + id + '.webp';
    for (const src of [front, back, symbol]) sprites.set(src, await read(src));
    for (const src of [front, back]) {
      const img = sprites.get(src);
      assert.deepEqual([img.width, img.height], [size, size]);
      const data = render(img, false);
      const rows = [];
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) if (data[(y * size + x) * 4 + 3] >= 100) { rows.push(y); break }
      }
      assert(rows[0] > 0 && Math.abs(rows.at(-1) - 371) <= 2, src + ' head or foot line');
    }
    requests.push(front, back, symbol);
    for (const rank of [1, 2, 3]) {
      P.wearCards(g, Array(rank).fill(id), 1);
      const L = P.battleHero(g).look;
      assert.equal(L.tier, rank - 1);
      for (const facing of ['SW', 'NE', 'SE', 'NW']) {
        const f = idle(facing), src = f.src + '?v=test';
        const wanted = render(sprites.get(facing[0] === 'S' ? front : back), facing === 'SE' || facing === 'NW');
        for (const look of [L, J.mine()]) {
          const pic = J.pic(base, src, look);
          assert.equal(J.busy(src, look), false);
          assert(render(pic, f.flipImage).equals(wanted), [id, rank, facing].join(' '));
          assert.equal(J.rise(pic) > 0, look === L && rank === 3);
          cases++;
        }
      }
    }
    assert.equal(requests.length, 0);
  }
  const L = P.battleHero(g).look;
  for (const src of ['assets/characters/hero-male/idle/weight-shift-sw.webp',
    world.HeroVariant.tableFor('female').directions.SW.idle.src, 'assets/characters/hero-male/attack/slash-sw-1.webp']) {
    assert.equal(J.pic(base, src, L), base);
  }
  P.wearCards(g, ['warrior', 'ranger'], 1);
  assert.equal(J.mine().standingId, null);
  assert.equal(J.pic(base, idle('SW').src, P.battleHero(g).look), base);
  console.log('PASS Arz standing, ' + cases + ' battle and map renders, base and exclusions');
})().catch(e => { console.error(e); process.exitCode = 1 });
