/* v98.1348 · node tools/test-art-aliases.cjs — one picture = one key (ArtFrames.norm) + templates saved under an older id move to it */
'use strict'; global.window = global; let mem = {}; global.localStorage = { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = v } };
require('../js/placeable-art.js'); let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m) } };
mem['place-art-frames-v1'] = JSON.stringify({ 'v:pic:assets/village-town/decor/woodpile.webp': { ref: 100, sw: 2, sh: 1, chk: { b: 1 } }, 'decor:well': { ref: 50, sw: 1 }, 'v:repoasset:assets/tactics/tree.webp': { ref: 80, sw: 1 }, 'v:crate': { ref: 10 }, 'v:prop:4': { ref: 11 } });
require('../js/art-frames.js'); const A = ArtFrames, n = A.same;
ok(n('v:pic:assets/village-town/decor/woodpile.webp') === 'decor:woodpile' && n('decor:woodpile') === 'decor:woodpile' && n('img:assets/village-town/decor/woodpile.webp') === 'decor:woodpile', 'woodpile: three ids → one picture key decor:woodpile');
ok(n('v:pic:assets/interior/anvil.webp') === n('int:anvil'), 'interior: village + sub-map id are one picture key (' + n('int:anvil') + ')');
ok(n('v:decor:well') === 'decor:well' && n('v:lamp') === 'decor:lamp-post', 'old aliases still hold');
ok(n('v:repoasset:assets/tactics/tree.webp') === n('img:assets/tactics/tree.webp'), 'repoasset = img key');
ok(n('v:crate') === 'v:crate' && n('v:prop:4') === 'v:prop:4' && n('code:anything') === 'code:anything', 'sheet sprites / code art keep their own key');
/* FRAMES stay per map family (a template is scaled by px width, the village and the sub-maps draw a cell at different sizes) — only the TICKS follow the picture */
ok(A.norm('v:pic:assets/village-town/decor/woodpile.webp') === 'v:pic:assets/village-town/decor/woodpile.webp' && A.norm('v:decor:well') === 'decor:well', 'frames: the village id keeps its own template key');
ok(!A.has('decor:woodpile') && A.has('v:pic:assets/village-town/decor/woodpile.webp'), 'the village template is NOT applied to the sub-map picture');
ok(A.tickOf('decor:woodpile').b === 1 && A.tickOf('img:assets/village-town/decor/woodpile.webp').b === 1, 'the ticks saved on the village piece are found from the sub-map id');
ok(A.chkOf({ art: 'decor:woodpile' }, false).b === 1, 'chkOf follows the picture across maps');
ok(JSON.parse(mem['place-art-frames-v1'])['v:pic:assets/village-town/decor/woodpile.webp'], 'nothing was moved or rewritten');
ok(A.has('decor:well') && A.has('v:crate'), 'other templates survive');
console.log(pass + ' ok · ' + fail + ' fail'); process.exit(fail ? 1 : 0);
