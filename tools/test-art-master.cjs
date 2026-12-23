/* The art master (docs/ART-MASTER-TH.md, data/art-master.json) still describes the two leads the game shows: same pictures, same size, same proportions. Run: node tools/test-art-master.cjs */
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto'), assert = require('node:assert/strict');
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f));
const M = JSON.parse(read('data/art-master.json')), ref = M.masters[M.reference];
const w = {}; w.window = w.globalThis = w; vm.createContext(w);
vm.runInContext(read('js/character-scale-adjust-data.js').toString(), w);
const size = w.CHARACTER_SCALE_ADJUST.global || {};
const manifest = read('js/asset-manifest.js').toString();
for (const [id, m] of Object.entries(M.masters)) {
  for (const view of ['sw', 'ne']) {
    const p = m[view];
    assert.equal(crypto.createHash('sha1').update(read(p.src)).digest('hex'), p.sha1, `${id} ${view}: the master picture changed; ask the owner, measure again, update the doc and the data`);
    assert.ok(manifest.includes(p.src), `${id} ${view}: the game no longer uses ${p.src}`);
  }
  assert.equal(size[id === 'hero-male' ? 'hero' : id] ?? 1, m.factor, id + ': in-game size changed');
  const k = m.marks, ratio = m.heightM / ref.heightM;
  assert.ok(Math.abs(k.crown / ref.marks.crown - ratio) < .01, id + ': height');
  const head = k.crown - k.chin, want = (ref.marks.crown - ref.marks.chin) * (1 + (ratio - 1) * M.headShareOfHeightGap);
  assert.ok(Math.abs(head / want - 1) <= M.headTolerance.ok, `${id}: head ${head}, expected ${want}`);
}
console.log('art master PASS');
