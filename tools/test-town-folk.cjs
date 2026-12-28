/* v98.1600 · the unnamed townspeople (js/town-folk.js): looks, pictures, crowd sizes, and which towns get them. Run: node tools/test-town-folk.cjs */
'use strict';
const path = require('path'), fs = require('fs'), assert = require('node:assert/strict'), R = f => path.join(__dirname, '..', f);
globalThis.window = globalThis;
require(R('js/settlements.js')); require(R('js/town-services.js')); require(R('js/placeable-art.js')); const TW = require(R('js/town-walk-maps.js')), TB = require(R('js/town-builder.js')); TB.install(TW);
const F = require(R('js/town-folk.js')), TM = require(R('js/town-maps.js')), TP = require(R('js/town-people.js'));
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++ };
const K = require(R('js/town-folk-kit-data.js')), Kit = require(R('js/town-folk-kit.js'));
/* Arze, 26 Dec 2026: townspeople never wear the face of a named person — these heads were made for the crowd (tools/characters/townsfolk/atlas.py) */
const CROWD_HEADS = new Set(['braids', 'silver', 'curls', 'buns', 'plait', 'bow', 'turban', 'fringe', 'bonnet', 'blond', 'beanie', 'fedora', 'bucket', 'beard', 'moustache', 'topknot', 'flatcap', 'goatee',
  'hairpin', 'cloche', 'puffs', 'rose', 'updo', 'ribbon', 'ringlets', 'wrap', 'silvercrop', 'snood', 'undercut', 'boater', 'bandana', 'longbraid', 'boatcap', 'twists', 'scallop', 'wisps', 'baker', 'mane', 'aviator', 'redbeard', 'knitcap', 'youth']);
ok(F.PAIRS.length === CROWD_HEADS.size && new Set(F.PAIRS.map(p => p.head)).size === F.PAIRS.length, 'every face is in one pair, so no town shows a face twice');
/* a big or round face on a slim body: the game scales the head to the body, and a pair that is still too much is refused */
for (const [id, h] of Object.entries(K.heads)) ok(h.face > 0, id + ': no face size, run tools/characters/townsfolk/fit.py');
for (const [id, b] of Object.entries(K.bodies)) ok(b.build > 0, id + ': no build, run tools/characters/townsfolk/fit.py');
for (const p of F.PAIRS) { const f = Kit.fit(p.body, p.head, K); ok(f.size >= .8 && f.size <= 1.04 && f.over <= Kit.OVER_MAX, `${p.head} is too big for ${p.body} (${f.over.toFixed(2)}): give it a sturdier body`) }
ok(Kit.fit('tailor', 'updo', K).size < Kit.fit('potter', 'updo', K).size && Kit.fit('tailor', 'updo', K).wide > Kit.fit('potter', 'updo', K).wide && Kit.fit('tailor', 'beanie', K).over > Kit.OVER_MAX, 'a big head gets smaller and its slim body a little wider, and a pair that is still top-heavy is refused');
for (const [id, h] of Object.entries(K.heads)) ok(h.mass > 0, id + ': the whole head with hair and hat is not measured, run tools/characters/townsfolk/fit.py');
/* the parts: every recipe uses a body, a head and colours that exist, and the sheets are there */
for (const [k, list] of [['body', K.bodies], ['head', K.heads]]) for (const id of Object.keys(list)) for (const m of ['', '-mask']) ok(fs.existsSync(R(`assets/village-town/folk-kit/${k}-${id}${m}.webp`)), `${k}-${id}${m} is missing`);
for (const L of F.LOOKS) { const r = L.recipe; ok(K.bodies[r.body] && K.heads[r.head], L.id + ': parts'); ok(K.cloth[r.dress] && (!r.hair || K.hair[r.hair]) && (!r.scarf || K.cloth[r.scarf]) && (!r.tone || K.tone[r.tone]) && (!r.stripe || K.cloth[r.stripe]), L.id + ': colours'); ok(CROWD_HEADS.has(r.head), L.id + ': never the face of a named person'); ok([0, 1, 12].includes(Kit.walks(r.body, 'sw')) && Kit.walks(r.body, 'ne') >= 1, L.id + ': walk') }
ok(new Set(F.LOOKS.map(L => JSON.stringify(L.recipe))).size === F.LOOKS.length, 'no two looks are the same');
{ const gcd = (a, b) => b ? gcd(b, a % b) : a; ok(gcd(F.STEP, F.PAIRS.length) === 1 && F.STEP % 2 && F.PAIRS.every(Boolean), 'the steps reach every pair') }
ok(Object.values(F.COUNT).every(c => c <= F.PAIRS.length), 'a map never has more people than pairs');
/* colouring: full weight = the ramp, no weight = the part's own colour, clear pixels stay clear */
{ const T = Kit.table(K.cloth.blue), px = Kit.mix(new Uint8ClampedArray([9, 9, 9, 255, 9, 9, 9, 255, 9, 9, 9, 0]), [255, 0, 255], [0, 0, 0], [255, 255, 255], T, T); ok('#' + [...px.slice(0, 3)].map(v => v.toString(16).padStart(2, '0')).join('') === '#' + K.cloth.blue[6] && px[4] === 9 && px[8] === 9, 'colouring') }
{ const px = Kit.retone(new Uint8ClampedArray([100, 100, 100, 255, 100, 100, 100, 255]), [255, 0], [200, 200], Kit.table(K.tone.fair), Kit.table(K.tone.deep)); ok(px[0] < 100 && px[4] === 100, 'another skin colour only on skin') }
const pairOf = p => p.look.sprite.split('-')[1], fv = F.roster();
ok(fv.length === F.COUNT.fernvale && new Set(fv.map(pairOf)).size === fv.length, 'Fernvale: nobody shares a look');
{ const men = l => l.filter(p => F.LOOKS.find(L => L.id === p.look.sprite).recipe.tone).length; ok(men(fv) >= 8 && fv.length - men(fv) >= 8, 'Fernvale: men and women') }
ok(fv.every(p => p.mute && p.crowd && p.folk), 'townspeople have no talk window');
for (const [per, l] of Object.entries(F.LINES)) ok(l.length && l.every(t => t && t.length <= 30), per + ': short lines');
for (const per of ['morning', 'day', 'evening', 'night']) for (let r = 0; r < 1; r += .1) ok(F.line(per, r), per + ' always has a line');
/* stripes: whole bands of the second colour, only on the cloth */
{ const w = 3, h = 40, px = new Uint8ClampedArray(w * h * 4).fill(9), m = new Uint8ClampedArray(w * h).fill(255); m[0] = 0; for (let i = 3; i < px.length; i += 4) px[i] = 255; Kit.stripes(px, m, m, w, Kit.table(K.cloth.navy)); const on = Array.from({ length: h }, (_, y) => px[(y * w + 1) * 4] !== 9); ok(px[0] === 9 && on.includes(true) && on.includes(false), 'stripes') }
/* another realm's clothes: the same pairs, a trade for everyone */
for (const [id, r] of Object.entries(F.REALMS)) { ok(r.women.length + r.men.length === F.PAIRS.length, id + ': every pair is dressed'); ok([...r.women, ...r.men].every(p => TP.CROWD[id].some(t => t[0] === p.role)), id + ': trades of the realm'); ok(F.LINES.day.length && ['morning', 'day', 'evening'].every(k => r.lines[k].includes(F.line(k, .1, id))), id + ': its own small talk') }
let tal = 0, other = 0;
for (const id of Object.keys(TM.TOWNS || Settlements.SETTLEMENTS)) { const m = TM.get(id); if (!m) continue; const c = TP.roster(m, id).filter(p => p.crowd), S = Settlements.SETTLEMENTS[id]; if (!S) continue; if (!c.length) continue;
  if (S.realm === 'aldren') { tal++; ok(c.length === F.COUNT[S.size], id + ' crowd size ' + c.length); ok(c.every(p => p.folk && F.LOOKS.some(L => L.id === p.look.sprite)), id + ': painted crowd'); ok(new Set(c.map(pairOf)).size === c.length, id + ': nobody shares a body and head') }
  else if (F.REALMS[S.realm]) { tal++; ok(c.length === F.COUNT[S.size] && c.every(p => F.LOOKS.find(L => L.id === p.look.sprite)?.id.startsWith('kit-' + S.realm) && F.LOOKS.find(L => L.id === p.look.sprite).role === p.role), id + ': painted crowd in the clothes of its realm'); ok(new Set(c.map(p => p.look.sprite)).size === c.length, id + ': nobody twice') }
  else { other++; ok(c.every(p => !p.folk && !p.look.sprite), id + ': keeps its realm clothes') } }
ok(tal >= 16 && other === 0, 'towns checked: ' + tal + ' + ' + other);
console.log(`town folk: ${n} checks passed (${tal} painted towns, ${other} others)`);
