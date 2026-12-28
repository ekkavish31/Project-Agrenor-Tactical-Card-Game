/* node tools/test-town-routine.cjs
   v98.1711 · the townspeople's day (js/town-routine.js): every walk of every trade ends at a door or at a thing, nobody shares a spot, people meet facing each other, and the town sleeps at night.
   Pure (no browser): the spots are made up here; js/town3d/spots.js finds the real ones from the plan of the 3D town. */
'use strict';
const assert = require('assert'), path = require('path'), R = f => path.join(__dirname, '..', f); globalThis.window = globalThis;
require(R('js/settlements.js')); const F = require(R('js/town-folk.js')), T = require(R('js/town-routine.js')), TP = require(R('js/town-people.js'));
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++ };
let seed = 7; const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
/* every body and every trade of the realms has work */
for (const p of F.PAIRS) ok(T.JOBS[T.BODY[p.body]], p.body + ' has a trade');
for (const [realm, list] of Object.entries(TP.CROWD)) if (realm !== 'aldren') for (const [role] of list) ok(T.JOBS[T.ROLE[role]], role + ' has a trade');
for (const l of [...Object.values(T.LINES).flat(), ...T.CHAT.flat()]) ok(l && l.length <= 30, 'short line: ' + l);
/* a town of made-up spots */
const KINDS = 'water wash stall sell garden wood forge animal quay cart goods board seat lamp guard gate road square'.split(' '), DOORS = 'inn shop market temple hall farm forge guild'.split(' ');
const town = (kinds = KINDS, homes = 12) => [...kinds.flatMap((kind, k) => Array.from({ length: 8 }, (_, i) => ({ kind, u: (i - 4) * 9 + k, v: (k - 9) * 5, fu: (i - 4) * 9 + k, fv: (k - 9) * 5 - 1 }))), ...DOORS.map((of, i) => ({ kind: 'door', of, id: of, u: i * 8 - 30, v: 52 })), ...Array.from({ length: homes }, (_, i) => ({ kind: 'door', of: 'house', id: 'house-' + i, free: true, u: i * 9 - 50, v: -56 }))];
const roster = realm => Array.from({ length: 40 }, (_, i) => { const l = F.look(i, 3, realm); return { id: 'crowd-' + i, role: l.role || '', look: { sprite: l.sprite }, u: 0, v: 0 } });
for (const realm of ['aldren', ...Object.keys(F.REALMS)]) {
  const spots = town(), A = T.create({ spots, cell: 1, hero: () => ({ u: 0, v: 0 }), random }), P = roster(realm), log = {};
  for (const p of P) { const D = T.day({ id: p.id, job: A.add(p).job }); ok(D[0][0] === 0 && D[D.length - 1][1] === 24 && D.every((b, i) => b[1] > b[0] && (!i || b[0] === D[i - 1][1])), realm + ': the day has no gap'); p.wait = 0 }
  for (let m = 0; m < 1440; m++) { const h = m / 60; for (const p of P) { if (p.wait-- > 0 && !A.due(p, h)) continue; const g = A.next(p, h); ok(g && isFinite(g.u) && isFinite(g.v) && g.stay > 0, `${realm} ${p.id} ${h.toFixed(1)}: a goal`); ok(g.room || g.fu != null, 'something to look at'); p.u = g.u; p.v = g.v; p.g = g; p.wait = g.stay + 12; A.arrive(p) }
    if (m % 60 === 30) { const out = P.filter(p => !p.g.room), at = out.map(p => p.u.toFixed(2) + ',' + p.v.toFixed(2)); ok(new Set(at).size === at.length, `${realm} ${h}: nobody stands on another`); log[h | 0] = out.length; for (const p of out) { const M = A.mates(p); if (M.length) ok(P.filter(x => M.includes(x.id)).every(x => Math.hypot(x.u - p.u, x.v - p.v) < 1.6), 'people who meet stand together') } } }
  ok(log[2] <= 12 && log[10] >= 13 && log[18] >= 20 && log[23] <= 16, realm + ': the streets by the hour ' + JSON.stringify(log));
}
/* a poor map: only doors and a square · an empty one: nobody breaks */
for (const spots of [T.fromPlaces([{ id: 'inn' }, { id: 'npc1' }], o => ({ u: o.id === 'inn' ? 5 : -5, v: 3 }), { u: 0, v: 0 }, () => false), town(['road'], 0), []]) { const A = T.create({ spots, random }); for (const p of roster('aldren')) for (let h = 0; h < 24; h += .5) { const g = A.next(p, h); ok(!g || isFinite(g.u), 'poor map'); if (g) { p.u = g.u; p.v = g.v; A.arrive(p) } } }
/* a person of the story at the square stands somewhere and is freed again */
{ const heart = { u: 8, v: 40 }, A = T.create({ spots: town(), random, heart }), a = { id: 'finn', ...heart }, g = A.square(a); ok(g && g.stay >= 14 && Math.hypot(g.u - 8, g.v - 40) < 17, 'a place at the square'); A.arrive(a); A.leave(a); ok(!A.groups.size, 'and it is free again') }
// The evening shift used to send all 40 walkers to the same central fountain.
// Keep the story cast's square free while several other districts have seats.
{
  const heart = { u: 0, v: 0 }, people = F.roster(), spots = [];
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8;
    spots.push({ kind: 'square', u: 8 * Math.cos(a), v: 8 * Math.sin(a), fu: 0, fv: 0 });
    for (const r of [30, 52]) {
      const u = r * Math.cos(a), v = r * Math.sin(a);
      spots.push({ kind: 'seat', u, v, fu: u, fv: v + 1 });
      spots.push({ kind: 'door', of: 'house', free: true, id: 'house-' + r + '-' + i, u: u + 3, v });
    }
  }
  const A = T.create({ spots, random, hero: () => heart, heart });
  const plans = people.map(n => A.next({ ...n, ...heart }, 18));
  ok(plans.every(g => g && isFinite(g.u)), 'everyone has a destination');
  ok(plans.filter(g => Math.hypot(g.u, g.v) < 14).length <= 8, 'evening groups spread beyond the fountain');
  ok(A.square({ id: 'story', ...heart }), 'room remains for a named villager');
}
console.log(`town routine: ${n} checks passed`);
