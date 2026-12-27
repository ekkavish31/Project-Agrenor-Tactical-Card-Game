/* v98.1656 · what must not cost anything during a fight or hold up the page while loading:
   1) fightOver() (js/fight-cover.js) knows a full-screen fight frame, in this page or a page above it, and nothing else   2) every 3D page under a fight asks it
   3) a town made in slices (js/town3d/ease.js) is the same as one made at once   4) the fight remembers its own quality step */
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), { pathToFileURL } = require('node:url');
const ROOT = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), code = read('js/fight-cover.js');

const frame = (src, w, h, css = {}) => ({ getAttribute: () => src, getBoundingClientRect: () => ({ width: w, height: h }), css: { display: 'block', visibility: 'visible', opacity: '1', ...css } });
function game(topFrames, ownFrames = []) {   // a town page (this window) inside the game page (its parent)
  let now = 1000; const win = list => { const w = { innerWidth: 1280, innerHeight: 720, getComputedStyle: f => f.css }; for (const f of list) f.ownerDocument = { defaultView: w }; w.document = { querySelectorAll: () => list }; return w };
  const top = win(topFrames); top.parent = top; const own = win(ownFrames); own.parent = top; own.window = own; own.performance = { now: () => now };
  vm.runInNewContext(code, own); return { ask: () => own.fightOver(), later: ms => { now += ms }, topFrames };
}
const FIGHT = 'battle-field.html?scene=goatStreet&ms=goat*1';
assert.equal(game([]).ask(), false, 'no frame');
assert.equal(game([frame(FIGHT, 1280, 720)]).ask(), true, 'a fight over the whole game');
assert.equal(game([], [frame(FIGHT, 1280, 720)]).ask(), true, 'a duel opened by the place itself');
assert.equal(game([frame('village-place.html', 1280, 720)]).ask(), false, 'another page');
assert.equal(game([frame(FIGHT, 400, 300)]).ask(), false, 'a small fight picture');
for (const css of [{ display: 'none' }, { visibility: 'hidden' }, { opacity: '0.4' }]) assert.equal(game([frame(FIGHT, 1280, 720, css)]).ask(), false, 'not (fully) shown yet: ' + JSON.stringify(css));
{ const G = game([frame(FIGHT, 1280, 720)]); assert.equal(G.ask(), true); G.topFrames.length = 0; G.later(300); assert.equal(G.ask(), false, 'the town wakes up when the fight has gone') }

for (const f of ['village-3d.html', 'village-place.html', 'place-interior.html']) assert(read(f).includes('js/fight-cover.js?v='), f + ' loads js/fight-cover.js');
for (const f of ['village-3d.html', 'village-place.html', 'js/interior.js']) assert(/fightOver/.test(read(f)), f + ' asks fightOver()');
for (const f of fs.readdirSync(ROOT).filter(f => f.endsWith('.html'))) { const t = read(f); if (/js\/(texel|town-art)\.js\?v=/.test(t)) { const a = t.indexOf('js/sharp-pic.js'), b = t.search(/js\/(texel|town-art)\.js\?v=/); assert(a > 0 && a < b, f + ' loads js/sharp-pic.js before the code that uses it') } }

(async () => {
  const { run, ease } = await import(pathToFileURL(path.join(ROOT, 'js/town3d/ease.js')));
  const work = function* () { let x = 1; for (let i = 0; i < 200; i++) { x = (x * 16807) % 2147483647; const t = performance.now(); while (performance.now() - t < .2); yield } return x };
  globalThis.scheduler = { yield: () => new Promise(setImmediate) }; let ticks = 0, on = true; const tick = () => { ticks++; if (on) setImmediate(tick) }; setImmediate(tick); const eased = await ease(work(), 4); on = false;
  assert.equal(eased, run(work())); assert(ticks > 1, 'other work ran between the slices');

  const store = { 'projectA.quality3dStep2': '3' }; globalThis.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v } }; globalThis.addEventListener ??= () => { };
  const { makeQuality } = await import(pathToFileURL(path.join(ROOT, 'js/town3d/quality.js')));
  const fight = makeQuality(() => { }, { last: 'projectA.quality3dFight' }); assert.equal(fight.index, 0, 'a slow town says nothing about the fight');
  for (let i = 0; i < 6; i++) fight.tick(20); assert.equal(fight.index, 1); assert.deepEqual([store['projectA.quality3dFight'], store['projectA.quality3dStep2']], ['1', '3']);
  console.log('✓ fight cover · slices · quality of the fight');
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1) });
