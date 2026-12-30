/* v98.1777 · node tools/test-chase-walks.cjs — the main story's chase as play (js/chase-walks.js + main-quests.js trail1–3): each place can be done, going wrong goes on another way, leaving / losing keeps the step. */
'use strict';
const path = require('path'); global.window = global; const J = f => path.join(__dirname, '..', 'js', f);
global.Titles = require(J('titles.js')); const M = global.MainStory = require(J('main-story.js')); global.Factions = { add() { }, priceMult: () => 1 };
require(J('settlements.js')); global.Endings = require(J('endings.js')); const SC = global.StoryCast = require(J('story-cast.js')), W = require(J('chase-walks.js')), Q = require(J('main-quests.js')), SW = require(J('story-walks.js'));
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m) } };
const game = n => { const g = { day: 3, hp: 60, village: { coins: 0, bag: {}, character: { level: 10, xp: 0 }, story: { mode: 'done' } } }; M.check(g); M.advanceTo(g, 'chase', { silent: true }); for (const [k, v] of Object.entries({ faithVisits: 3, campHelped: 1, serrienHeard: 2, ruinStudy: 3, vaelari: 3, pitListen: 2, pitSeen: true, mq_ruinWon: true, mq_collarTalk: true, mq_n_trail1: true })) M.set(g, k, v); M.set(g, 'mipRan', true); M.set(g, 'finaleRelease', 'free'); M.set(g, 'trailStep', n); return g };
const nb = (map, c, r) => SW.NB[r & 1].map(([a, b]) => [c + a, r + b]).filter(([a, b]) => map[b]?.[a] && map[b][a] !== '#');
/* walk the area by a list of goals (shortest way, fresh spots each step) */
function walker(goals) { return async o => { const spots = {}; for (const s of o.spots) { ok(o.map[s.r][s.c] !== '#', o.title + ': spot on free ground ' + s.c + ',' + s.r); spots[s.c + ',' + s.r] = { ...s, kind: s.kind || 'event' } }
  const live = { drop(id) { for (const k in spots) if (spots[k].id === id) delete spots[k] }, put(id, c, r, x) { this.drop(id); if (!spots[c + ',' + r]) spots[c + ',' + r] = { ...x, id, kind: 'mark', c, r } }, add(s) { ok(o.map[s.r][s.c] !== '#', 'added on free ground'); spots[s.c + ',' + s.r] = { ...s, kind: 'event' } } };
  let pos = { c: 0, r: 4 }; for (const g of goals) { const k0 = pos.c + ',' + pos.r, from = new Map([[k0, null]]), q = [[pos.c, pos.r]], G = g.join(); while (q.length) { const [c, r] = q.shift(); for (const [a, b] of nb(o.map, c, r)) { const k = a + ',' + b; if (from.has(k) || k !== G && spots[k]?.kind === 'event') continue; from.set(k, c + ',' + r); q.push([a, b]) } }
    const way = []; for (let k = G; k && k !== k0; k = from.get(k)) way.unshift(k); for (const k of way) { const [c, r] = k.split(',').map(Number); pos = { c, r }; const v = o.onStep(pos, live); o.status?.(); if (/^finish:/.test(v)) return v.slice(7); if (spots[k]?.kind === 'event') { const u = await spots[k].run(); if (/^finish:/.test(u)) return u.slice(7); if (u === 'gone') delete spots[k] } } }
  return 'left' } }
async function run(n, goals, o = {}) { const g = game(n - 1), town = ['thornwatch', 'willowshore', 'northgate'][n - 1], rec = { scenes: [], said: [], hours: 0, fights: 0, toasts: [] }, s = Q.stepAt(g, town); ok(s?.id === 'trail' + n, 'step trail' + n);
  const ctx = { S: {}, area: walker(goals), say: t => rec.said.push(t), passTime: h => rec.hours += h, toast: t => rec.toasts.push(t), scene: async (t, p) => rec.scenes.push(...p.map(x => x.text)), battle: async () => { rec.fights++; return o.lose ? 'lose' : 'win' }, run: k => SC.run(g, town, k, {}, { passTime() { } }) };
  return { ...rec, r: await Q.play(g, s, ctx), step: M.flag(g, 'trailStep'), rec } }
(async () => {
  const P = W.PRINTS.map(q => [q.c, q.r]);
  { const x = await run(1, P); ok(x.r === 'done' && x.step === 1 && x.rec.hours === 0 && x.scenes.length > 0, 'prints read = done in time ' + x.r + x.rec.hours); ok(x.said.length === 4, 'each print says its direction') }
  for (let i = 1; i < P.length; i++) ok(W.dir(W.PRINTS[i - 1], W.PRINTS[i]) !== W.dir(W.PRINTS[i - 1], W.SHEEP[i]), 'print ' + i + ': the sheep went another way: ' + W.dir(W.PRINTS[i - 1], W.PRINTS[i]) + ' / ' + W.dir(W.PRINTS[i - 1], W.SHEEP[i]));
  { const L = [P[0]]; for (let i = 1; i < P.length; i++) L.push([W.SHEEP[i].c, W.SHEEP[i].r], P[i]); const x = await run(1, L); ok(x.r === 'done' && x.step === 1 && x.rec.hours === 3, 'every sheep print = too late, the shepherd helps') }
  { const x = await run(1, [P[0], P[1], [W.SHEEP[2].c, W.SHEEP[2].r], P[2], P[3], P[4]]); ok(x.r === 'done', 'one mistake'); console.log('one mistake: +' + x.rec.hours + ' h') }
  for (const n of [1, 2, 3]) { const x = await run(n, []); ok(x.r === 'left' && !((x.step || 0) > n - 1) && !x.scenes.length && x.toasts.length === 1, 'leaving keeps trail' + n) }
  /* the wolves: a way unseen (the wolves move after your step) */
  { const at = (i, n) => { const q = W.PACK[i][n % W.PACK[i].length]; return { c: q[0], r: q[1] } }, bad = (h, n) => W.PACK.some((_, i) => W.dist(h, at(i, n)) <= 1); let q = [{ a: [0, 4], p: [] }], found = null; const seen = new Set();
    for (let n = 0; n < 60 && !found; n++) { const nx = []; for (const x of q) for (const [c, r] of nb(W.TREE, ...x.a)) { const h = { c, r }; if (bad(h, n) || bad(h, n + 1)) continue; const p = [...x.p, [c, r]]; if (c === 12 && r === 4) { found = p; break } const k = c + ',' + r + ',' + (n + 1) % 8; if (!seen.has(k)) { seen.add(k); nx.push({ a: [c, r], p }) } } q = nx }
    ok(found, 'a way past the wolves'); console.log('unseen way:', found?.length, JSON.stringify(found)); if (found) { const x = await run(2, found); ok(x.r === 'done' && !x.rec.fights && x.step === 2, 'unseen = no fight') }
    const s = Array.from({ length: 12 }, (_, i) => [i + 1, 4]); let x = await run(2, s); ok(x.r === 'done' && x.rec.fights === 1 && x.step === 2, 'straight on = seen, fight, on'); x = await run(2, s, { lose: true }); ok(x.r === 'lost' && x.step === 1, 'lost = the step stays') }
  /* the snow: the road is too long, one shortcut is enough or both, straight on is not the best */
  { const D = { '0,4': [0, []] }; let ch = true; while (ch) { ch = false; for (const k in D) { const [c, r] = k.split(',').map(Number); for (const [a, b] of nb(W.PASS, c, r)) { const d = D[k][0] + W.cost({ c: a, r: b }), z = a + ',' + b; if (!D[z] || D[z][0] > d) { D[z] = [d, [...D[k][1], [a, b]]]; ch = true } } } }
    const best = D['12,4'], road = W.WAY.length - 1; console.log('road', road, 'best', best[0], 'limit', W.SNOW, JSON.stringify(best[1])); ok(road > W.SNOW && best[0] <= W.SNOW - 2, 'road too long, shortcuts with 2 to spare');
    for (let i = 1; i < W.WAY.length; i++) ok(nb(W.PASS, ...W.WAY[i - 1]).some(q => q.join() === W.WAY[i].join()), 'the road is joined at ' + W.WAY[i]);
    let x = await run(3, best[1]); ok(x.r === 'done' && !x.rec.hours && x.step === 3, 'in time'); x = await run(3, W.WAY.slice(1)); ok(x.r === 'done' && x.rec.hours === 4 && x.step === 3, 'too late = four hours, the same end') }
  console.log(pass + ' ok · ' + fail + ' fail'); process.exit(fail ? 1 : 0);
})();
