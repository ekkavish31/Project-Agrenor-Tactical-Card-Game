/* v98.1730 · smooth walks in town: the rig that makes a whole step cycle from one standing picture (js/walk-rig.js) and the pictures in between of the longer walks (js/walk-between.js). Run: node tools/test-walk-rig.cjs */
const fs = require('fs'), path = require('path'), assert = require('node:assert/strict'), ROOT = path.join(__dirname, '..'), at = f => path.join(ROOT, f);
global.window = global;
for (const f of ['walk-rig-data', 'walk-between-data', 'tactics-sprites']) (0, eval)(fs.readFileSync(at(`js/${f}.js`), 'utf8').replace(/^const TACTICS_SPRITES/m, 'globalThis.TACTICS_SPRITES'));
const Rig = require(at('js/walk-rig.js')), Between = require(at('js/walk-between.js')), Kit = require(at('js/town-folk-kit.js')), Folk = (require(at('js/town-folk-kit-data.js')), require(at('js/town-folk.js')));
let n = 0; const ok = (v, m) => { assert.ok(v, m); n++ };
/* 1 · everybody with one walking picture has a rig for both views */
for (const id of new Set(Folk.LOOKS.map(L => L.recipe.body))) for (const d of ['sw', 'ne']) if (Kit.walks(id, d) < 4) ok(WALK_RIGS.KIT[id]?.[d], id + ' ' + d + ': a body with one walking picture and no rig (js/walk-rig-data.js)');
for (const [set, all] of Object.entries(WALK_RIGS)) for (const [id, v] of Object.entries(all)) for (const d of ['sw', 'ne']) { const r = v[d]; ok(r && r.hem.length >= 4 && r.hem.length % 2 === 0 && r.split[0] > r.hem[0] && r.split[0] < r.hem[r.hem.length - 2], `${set} ${id} ${d}: the legs are not both under the hem`) }
/* 2 · a doll of a body and two legs: both feet take their turn in front, the one on the ground slides evenly, and nothing jumps from picture to picture */
{ const S = 384, px = new Uint8ClampedArray(S * S * 4), box = (x0, y0, x1, y1, c) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) px.set([...c, 255], (y * S + x) * 4) };
  box(150, 100, 234, 250, [90, 90, 90]); box(160, 250, 186, 360, [220, 0, 0]); box(198, 250, 224, 360, [0, 0, 220]);
  const R = { hem: [150, 250, 234, 250], split: [192] }, foot = { r: [], b: [] };
  for (let i = 0; i < Rig.N; i++) { const o = Rig.warp(px, R, 'sw', i / Rig.N), s = { r: [0, 0], b: [0, 0] }; let low = 0;
    for (let y = 325 - o.y; y < o.h; y++) for (let x = 0; x < o.w; x++) { const k = (y * o.w + x) * 4; if (o.px[k + 3] < 128) continue; const c = o.px[k] > 150 ? 'r' : o.px[k + 2] > 150 ? 'b' : null; if (c) { s[c][0]++; s[c][1] += x + o.x; low = Math.max(low, y + o.y) } }
    ok(s.r[0] + s.b[0] > 400 && low > 340 && low < 375, 'picture ' + i + ': feet on the ground, ' + low); for (const c of ['r', 'b']) foot[c].push(s[c][0] > 120 ? s[c][1] / s[c][0] : null) }
  const lead = foot.r.map((v, i) => v != null && foot.b[i] != null ? Math.sign(v - foot.b[i]) : 0); ok(lead.includes(1) && lead.includes(-1), 'left and right foot take turns in front');
  for (const c of ['r', 'b']) for (let i = 0; i < Rig.N; i++) { const a = foot[c][i], b = foot[c][(i + 1) % Rig.N]; if (a != null && b != null) ok(Math.abs(a - b) < 16, `the foot jumps ${(b - a).toFixed(1)} px between picture ${i} and the next`) } }
/* 2b · he stands with his toes turned out and walks with both feet pointing the way he goes */
for (const d of ['sw', 'ne']) { const S = 384, px = new Uint8ClampedArray(S * S * 4), box = (x0, y0, x1, y1) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) px.set([90, 60, 30, 255], (y * S + x) * 4) };
  box(150, 100, 234, 250); box(162, 250, 180, 360); box(204, 250, 222, 360); box(140, 344, 162, 360); box(222, 344, 244, 360);
  const P = Rig.parts(px, { hem: [150, 250, 234, 250], split: [192] }, d), bad = d === 'sw' ? 1 : 0, reach = (l, r) => { let m = 0; for (let x = l; x < r; x++) if (P.own.px[(352 * S + x) * 4 + 3] > 120) m++; return m };
  ok(P.own?.leg === bad + 1, d + ': the foot that points the wrong way gets the shape of the other one'); ok(bad ? reach(180, 203) > 18 && reach(224, 250) === 0 : reach(182, 206) > 18 && reach(130, 160) === 0, d + ': both toes point the same way') }
/* 3 · the pictures in between are all there, and the lead's walk keeps its length in time */
for (const [first, [name, count, even]] of Object.entries(WALK_BETWEEN)) for (let i = 1; i <= count; i++) for (const s of even ? 'ab' : 'b') { const f = `assets/tactics/walk-between/${name}/${String(i).padStart(2, '0')}${s}.webp`; ok(!fs.existsSync(at('assets/tactics')) || fs.existsSync(at(f)), f + ' is missing (' + first + ')') }
{ const row = Object.entries(WALK_BETWEEN).find(([, v]) => v[0] === 'lead-male-sw'), dir = row[0].replace(/01\.webp$/, ''), walk = Array.from({ length: 12 }, (_, i) => ({ src: dir + String(i + 1).padStart(2, '0') + '.webp', ms: 100, right: [i / 12, .5], left: [.5, .5], rotation: i, flipImage: true })), r = Between.frames(walk);
  ok(r.length === 24 && r.reduce((s, f) => s + f.ms, 0) === 1200 && r.every(f => f.flipImage) && Between.frames(walk) === r, 'twice the pictures in the same time'); ok(Math.abs(r[1].right[0] - .5 / 12) < 1e-9 && Between.pair(r[1].src)[1] === walk[1].src, 'the hand is halfway too'); ok(Between.frames([{ src: 'new/frame-01.webp', ms: 100 }]).length === 1, 'an unknown walk plays as it is') }
/* 4 · the pages that draw these people load both, before the files that use them */
for (const f of fs.readdirSync(ROOT).filter(f => f.endsWith('.html'))) { const t = fs.readFileSync(at(f), 'utf8'), i = k => t.indexOf(`src="js/${k}.js`); if (i('villager-draw') > 0) ok(i('walk-rig-data') > 0 && i('walk-rig') > 0 && i('walk-rig') < i('villager-draw') && i('walk-between-data') > 0 && i('walk-between') > 0, f + ' does not load the walk files') }
console.log('walk rig: ' + n + ' checks passed');
