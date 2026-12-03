/* v98.1346 · node tools/test-art-aliases.cjs — one picture = one key (ArtFrames.norm) + templates saved under an older id move to it */
'use strict'; global.window = global; let mem = {}; global.localStorage = { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = v } };
require('../js/placeable-art.js'); let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m) } };
mem['place-art-frames-v1'] = JSON.stringify({ 'v:pic:assets/village-town/decor/bench.webp': { ref: 100, sw: 2, sh: 1, chk: { b: 1 } }, 'v:decor:well': { ref: 50, sw: 1 }, 'v:repoasset:assets/tactics/tree.webp': { ref: 80, sw: 1 }, 'v:crate': { ref: 10 }, 'v:prop:4': { ref: 11 } });
require('../js/art-frames.js'); const A = ArtFrames, n = A.norm;
ok(n('v:pic:assets/village-town/decor/bench.webp') === 'decor:bench' && n('decor:bench') === 'decor:bench' && n('img:assets/village-town/decor/bench.webp') === 'decor:bench', 'bench: three ids → decor:bench');
ok(n('v:pic:assets/interior/anvil.webp') === n('int:anvil'), 'interior: village + sub-map id are one key (' + n('int:anvil') + ')');
ok(n('v:decor:well') === 'decor:well' && n('v:lamp') === 'decor:lamp-post', 'old aliases still hold');
ok(n('v:repoasset:assets/tactics/tree.webp') === n('img:assets/tactics/tree.webp'), 'repoasset = img key');
ok(n('v:crate') === 'v:crate' && n('v:prop:4') === 'v:prop:4' && n('code:anything') === 'code:anything', 'sheet sprites / code art keep their own key');
ok(A.has('decor:bench') && A.get('decor:bench').chk.b === 1 && A.has('v:pic:assets/village-town/decor/bench.webp'), 'a template saved under the village id is found by the sub-map id (ticks too)');
ok(!JSON.parse(mem['place-art-frames-v1'])['v:pic:assets/village-town/decor/bench.webp'], 'the old key was moved, not copied');
ok(A.has('decor:well') && A.has('v:crate'), 'other templates survive');
console.log(pass + ' ok · ' + fail + ' fail'); process.exit(fail ? 1 : 0);
