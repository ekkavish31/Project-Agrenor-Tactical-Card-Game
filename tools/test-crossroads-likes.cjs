/* v98.1643 · node tools/test-crossroads-likes.cjs — js/crossroads-likes.js: every choice has its likes and dislikes, closeness moves, the cap for talk and gifts, the two open 4th choices */
'use strict';
global.window = global; const mem = {}; global.localStorage = { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v) }, removeItem: k => { delete mem[k] } };
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('✗ ' + m) } };
require('../js/adventure-data.js'); require('../js/main-story.js'); require('../js/village-life.js'); require('../js/village-lines.js'); require('../js/village-mind.js');
const LK = require('../js/crossroads-likes.js'), C = require('../js/crossroads.js'), M = global.MainStory, Mind = global.Mind;
const RECRUIT = Object.keys(global.VillageLife.RECRUIT).sort().join(); ok(RECRUIT === [...LK.WHO].sort().join(), 'the ten = every recruitable companion');
const count = Object.fromEntries(LK.WHO.map(k => [k, { up: 0, down: 0 }]));
for (const e of C.EVENTS) {
  const L = LK.LIKES[e.id]; ok(L && L.length === e.choices.length, e.id + ': one line per choice');
  e.choices.forEach((c, i) => { const words = String(L?.[i] || '').split(' ').filter(Boolean), r = LK.row(e.id, i), v = Object.values(r);
    ok(words.length === v.length && Object.keys(r).every(k => LK.WHO.includes(k)), `${e.id}.${i}: names and marks are readable`);
    ok(v.some(d => d < 0) && v.some(d => d > 0), `${e.id}.${i}: somebody likes it and somebody does not`);
    for (const [k, d] of Object.entries(r)) { count[k][d > 0 ? 'up' : 'down']++; if (Math.abs(d) === 2) ok(LK.WHY[`${e.id}.${i}.${k}`], `${e.id}.${i}.${k}: a strong mark has a reason`) } });
}
for (const id of Object.keys(LK.LIKES)) ok(C.byId[id], id + ' exists');
for (const k of Object.keys(LK.WHY)) { const [e, i, w] = k.split('.'); ok(LK.LIKES[e] && Math.abs(LK.row(e, i)[w]) === 2, k + ': reason belongs to a strong mark') }
for (const k of LK.WHO) ok(count[k].up >= 20 && count[k].down >= 12, k + ' reacts often enough: ' + JSON.stringify(count[k]));
/* who hears · how closeness moves */
const S = { gold: 200, party: [{ key: 'sib', name: 'น้อง' }, { key: 'bram', name: 'บรัม' }, { key: 'nadia', name: 'นาเดีย' }], bench: [{ key: 'mil', name: 'มิล' }] };
const small = C.byId.fugitive, bigE = C.byId.supplyLedger;
ok(LK.of(S, small, 0).map(x => x.key).join() === 'bram,nadia', 'only those on the road react'); ok(LK.of(S, bigE, 1).some(x => x.key === 'mil'), 'a big event is heard at home');
LK.apply(S, small, 0); ok(Mind.npc('bram').aff === 2 && Mind.npc('nadia').aff === 1, 'liked: closeness up'); LK.apply(S, small, 1); ok(Mind.npc('bram').aff === 0, 'disliked: closeness down');
ok(!LK.of(S, small, 0)[0].why, 'no reason shown to a stranger'); Mind.affect('bram', 20); ok(Mind.npc('bram').aff === 8, 'talk and gifts stop at friend (8)'); ok(!!LK.of(S, small, 0)[0].why, 'a friend tells the reason');
LK.apply(S, small, 0); ok(Mind.npc('bram').aff === 10, 'a decision goes past 8'); Mind.affect('bram', 1); ok(Mind.npc('bram').aff === 10, 'a high value already there stays'); Mind.affect('may', 20); ok(Mind.npc('may').aff === 10, 'villagers have no such cap');
for (let i = 0; i < 9; i++) LK.apply(S, small, 1); ok(Mind.npc('bram').aff === -5, 'floor −5');
{ const g = { day: 5, village: { coins: 0, bag: {}, materials: {}, character: { level: 1, job: 'adventurer' } } }; M.advanceTo(g, 'mine', { silent: true });
  /* the two new 4th choices */
  let t = 0; const r1 = C.resolve(g, S, C.byId.refugeeShelter, 3, { passTime: h => t += h }); ok(r1.lines.length === 2 && t === 8 && M.flag(g, 'shelter') === 'asked' && M.flag(g, 'northGuide'), 'ask them first'); const r2 = C.resolve(g, S, C.byId.sigrid, 0, {}); ok(/เศษหนัง/.test(r2.lines[0]) && M.flag(g, 'sigridChoice') === 'leave', 'the old guide helps Sigrid later');
  const g2 = JSON.parse(JSON.stringify(g)); C.resolve(g2, S, bigE, 3, {}); ok(M.flag(g2, 'r6Supply') === 'posted' && M.reveal(g2, 'supply'), 'the ledger on the board exposes the supply group'); }
console.log(JSON.stringify(count)); console.log(pass + ' ok · ' + fail + ' fail'); process.exit(fail ? 1 : 0);
