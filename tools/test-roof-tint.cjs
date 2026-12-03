/* v98.1352 · node tools/test-roof-tint.cjs — roof tint (js/roof-tint.js): only the roof zone + roof-tile hues change · stale zones are ignored · palette per town is deterministic */
'use strict'; global.window = global; const RT = require('../js/roof-tint.js'); let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m) } };
const px = (r, g, b, a = 255) => [r, g, b, a], img = arr => ({ data: new Uint8ClampedArray(arr.flat()) });
const hsvH = (r, g, b) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; return h < 0 ? h + 360 : h };
const tile = px(222, 117, 62), wood = px(178, 118, 47) /* beam / door wood: hue 32 */, wall = px(236, 208, 160) /* cream */, rooftile2 = px(189, 90, 40);
const src = img([tile, wood, wall, rooftile2]), inZone = img([px(0, 0, 0, 255), px(0, 0, 0, 255), px(0, 0, 0, 255), px(0, 0, 0, 255)]);
RT.tintData(src, inZone, RT.PALETTES.slate, 24); const o = [...src.data];
ok(o[2] > o[0] + 30, 'roof tile → blue (' + o.slice(0, 3) + ')'); ok(o[4] === 178 && o[5] === 118 && o[6] === 47, 'wood-orange (hue 32) stays with hmax 24 (' + o.slice(4, 7) + ')'); ok(o[8] === 236 && o[9] === 208, 'cream wall stays'); ok(o[14] > o[12], 'a darker roof tile also turns');
const wood2 = img([px(190, 111, 50)]) /* hue 26 */; RT.tintData(wood2, img([px(0, 0, 0, 255)]), RT.PALETTES.moss, 30); ok(wood2.data[2] > wood2.data[0] - 40 && wood2.data[1] > 111, 'with hmax 30 inside a roof-only polygon the wood-orange is tinted too (the zone decides)');
const outside = img([tile]); RT.tintData(outside, img([px(0, 0, 0, 0)]), RT.PALETTES.moss, 24); ok(outside.data[0] === 222 && outside.data[1] === 117, 'outside the zone nothing changes');
const fake = { naturalWidth: 1177, naturalHeight: 857 }; ok(RT.valid({ poly: [[0, 0], [1, 0], [1, 1]], w: 1177, h: 857 }, fake), 'zone matching the picture size is valid');
ok(!RT.valid({ poly: [[0, 0], [1, 0], [1, 1]], w: 1000, h: 857 }, fake) && !RT.valid({ poly: [[0, 0], [1, 0]], w: 1177, h: 857 }, fake) && !RT.valid(null, fake), 'changed picture size / too few points / no zone → not valid (no tint)');
const seen = new Set(); for (let i = 0; i < 40; i++) seen.add(RT.paletteFor('haven', 'b' + i)); ok([...seen].every(p => RT.BY_TOWN.haven.includes(p)) && seen.size > 1, 'haven uses its own palettes, more than one');
ok(RT.paletteFor('fernvale', 'x') === 'terra' && RT.paletteFor('nowhere', 'x') === 'terra', 'Fernvale / unknown towns keep the original');
ok(RT.paletteFor('haven', 'same') === RT.paletteFor('haven', 'same'), 'deterministic');
ok(RT.pieceTint('haven', 'k', { tint: 'terra' }, fake) === 'terra' && RT.pieceTint('haven', 'k', { tint: 'moss' }, fake) === 'moss' && RT.pieceTint('haven', 'k', null, fake) === 'terra', 'a piece’s own tint wins · without a ready building + zone the default is the original');
console.log(pass + ' ok · ' + fail + ' fail'); process.exit(fail ? 1 : 0);
