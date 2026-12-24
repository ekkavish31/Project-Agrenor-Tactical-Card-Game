/* v98.1587 · node tools/test-side-quests.cjs — Thornwatch's side quests (js/side-quests.js) with a fake world: both branches from the first talk to the school,
   a lost fight keeps the step, choices can wait, the spots exist on the real map and can be walked to, the scenes exist, the ending and people read the result. */
'use strict';
const path = require('path'); global.window = global; const J = f => path.join(__dirname, '..', 'js', f);
global.Titles = require(J('titles.js')); const M = global.MainStory = require(J('main-story.js')); global.Factions = { add() { }, priceMult: () => 1 };
const ST = require(J('settlements.js')) || global.Settlements; const E = global.Endings = require(J('endings.js')); const Q = require(J('side-quests.js')), SP = require(J('set-pieces.js'));
for (const f of ['world-norchorthal', 'world-norchorthal-k2', 'world-scale']) require(J(f + '.js')); const G = require(J('world-gen.js'));
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m) } };
const game = () => { const g = { day: 3, hp: 60, village: { coins: 0, bag: {}, materials: {}, character: { level: 1, xp: 0 }, story: { mode: 'done' } } }; M.check(g); return g };
function ctx(g, picks, o = {}) {
  const rec = { S: { gold: 0, food: 10, potions: 0 }, scenes: [], fights: [], hours: 0, asked: [] };
  return Object.assign(rec, { toast() { }, log() { }, say() { }, rest() { rec.rested = 1 }, goods: (k, n) => { rec[k] = (rec[k] || 0) + n }, wood: n => { rec.woodGot = n }, passTime: h => { rec.hours += h },
    scene: async (t, p) => { rec.scenes.push(...p) }, choose: async (t, x, L) => { const v = (picks[t] || []).length > 1 ? picks[t].shift() : (picks[t] || [])[0]; rec.asked.push(t); ok(v == null || L.some(a => a.value === v && !a.disabled), t + ' offers ' + v); return v ?? null },
    battle: async (foe, d, op) => { rec.fights.push(op.scene || foe); return o.lose ? 'lose' : 'win' }, last: () => ({ wonBy: o.wonBy, buried: o.buried }),
    /* walks the tunnel like a player: the nearest event in reach, 'back' = that way is shut */
    area: async a => { const at = new Map(a.spots.map(s => [s.c + ',' + s.r, s])), shut = new Set(), nb = (c, r) => [[[1, 0], [-1, 0], [0, -1], [-1, -1], [0, 1], [-1, 1]], [[1, 0], [-1, 0], [1, -1], [0, -1], [1, 1], [0, 1]]][r & 1].map(([x, y]) => [c + x, r + y]);
      let p = a.start ? [a.start.c, a.start.r] : [0, 4]; rec.met = [];
      for (let n = 0; n < 20; n++) { const seen = new Set([p + '']), q = [p]; let hit = null; while (q.length && !hit) { const [c, r] = q.shift(); for (const [x, y] of nb(c, r)) { const k = x + ',' + y; if (seen.has(k) || a.map[y]?.[x] !== '.' || shut.has(k)) continue; seen.add(k); if (at.has(k)) { if (o.skip === at.get(k).name) { shut.add(k); continue } hit = [x, y, at.get(k)]; break } q.push([x, y]) } }
        if (!hit) return 'left'; const v = await hit[2].run(); rec.met.push(hit[2].name + ':' + v); if (v.startsWith('finish:')) return v.slice(7); if (v === 'gone') { at.delete(hit[0] + ',' + hit[1]); p = [hit[0], hit[1]] } else shut.add(hit[0] + ',' + hit[1]) } return 'left' } });
}
(async () => {
  { const g = game(); g.village.story.mode = 'active'; ok(!Q.steps(g).length, 'nothing during the prologue'); g.village.story.mode = 'done'; ok(!Q.steps(g).length, 'nothing before the war is heard (stage signs)') }
  const run = async (picks, o, name) => {
    const g = game(); g.village.character.level = 5; M.check(g); ok(M.is(g, 'signs'), 'signs'); ok(Q.inTown(g, 'thornwatch').length === 2 && !Q.inTown(g, 'northgate').length, 'Renald and Ivy offer, only in Thornwatch'); ok(!Q.trackers(g).length, 'an offer is not in the tracker yet');
    const c = ctx(g, picks, o), order = []; const step = async id => { const s = Q.steps(g).find(x => x.id === id); ok(!!s, name + ': step ' + id + ' is open'); if (!s) return; const r = await Q.play(g, s, c); order.push(id + ':' + r); return r };
    await step('names0'); ok(Q.trackers(g).length === 1 && Q.places(g)[0].key === 'camp1', 'tracker + spot after the talk'); await step('names1'); await step('names2');
    { const bad = ctx(g, picks, { lose: true }); ok(await Q.play(g, Q.steps(g).find(s => s.id === 'names3'), bad) === 'lost' && Q.steps(g).some(s => s.id === 'names3'), 'a lost fight keeps the step') }
    await step('names3'); { const w = ctx(g, {}); ok(await Q.play(g, Q.steps(g).find(s => s.id === 'names4'), w) === 'skip' && Q.steps(g).some(s => s.id === 'names4') && w.S.gold === 0, 'the map can wait') } await step('names4');
    if (o.tracks !== false) for (const id of ['tracks0', 'tracks1', 'tracks2', 'tracks3', 'tracks4']) await step(id);
    ok(!Q.steps(g).some(s => s.id === 'timber0'), 'the surveyor waits for the hut (main step ruin)'); M.set(g, 'ruinStudy', 3);
    await step('timber0'); await step('timber1'); await step('timber2'); await step('tunnel'); await step('school');
    return { g, c, order } };
  const RIGHT = { 'รอยเท้าแรก': ['deer', 'bark'], 'ลานหินกระเทาะ': ['small'], 'ห้องพักคนงาน': ['rest'] };
  const A = await run({ ...RIGHT, 'แผนที่ปากอุโมงค์': ['guild'], 'ฝูงลิงหน้าช่องลม': ['fought'], 'ดงไม้ข้างกระท่อมเก่า': ['living'] }, { wonBy: 'fell' }, 'hard hand');
  ok(A.order.every(x => /:done$/.test(x)), 'hard hand: ' + A.order.join(' ')); ok(A.c.fights.join() === 'shedSiege,rockApe,mouthPropHard,railHallLeak,rootHall', 'its fights: ' + A.c.fights); ok(Q.flag(A.g, 'boss') === 'fell' && A.c.woodGot === 8 && Q.flag(A.g, 'greet') === 'closed', 'felled + cut = read in the yard'); ok(A.c.met.includes('ช่องลม:back'), 'the shaft stays shut'); ok(A.c.hours >= 3 + 12, 'the wrong sign and the wood cost time');
  const B = await run({ ...RIGHT, 'แผนที่ปากอุโมงค์': ['quiet'], 'ฝูงลิงหน้าช่องลม': ['cleared'], 'ดงไม้ข้างกระท่อมเก่า': ['fallen'] }, { wonBy: 'shore', skip: 'โถงรางเก่า' }, 'soft hand');
  ok(B.order.every(x => /:done$/.test(x)), 'soft hand: ' + B.order.join(' ')); ok(B.c.fights.join() === 'shedSiege,mouthProp,rootHallSoft', 'the air shaft goes round the rail hall: ' + B.c.fights); ok(Q.flag(B.g, 'boss') === 'shore' && Q.flag(B.g, 'greet') === 'open' && B.c.S.potions >= 6, 'propped + fallen wood = invited in');
  const C = await run({ ...RIGHT, 'แผนที่ปากอุโมงค์': ['quiet'], 'ดงไม้ข้างกระท่อมเก่า': ['living'] }, { wonBy: 'shore', tracks: false, buried: true }, 'without Ivy'); ok(C.order.every(x => /:done$/.test(x)) && Q.flag(C.g, 'greet') === 'asked' && Q.flag(C.g, 'rail') === 'buried', 'Ivy is optional · one of the two = asked why');
  for (const X of [A, B, C]) { ok(M.flag(X.g, 'ruinStudy') === 4, 'the fourth page counts as knowledge'); ok(!Q.trackers(X.g).length || X === C, 'tracker empty at the end'); ok(E.epilogue(X.g, 'third').some(l => /ใต้เขาตะวันออก/.test(l.text)), 'the epilogue tells it') }
  ok(Q.lines(A.g, 'เรนัลด์').length >= 3 && Q.lines(B.g, 'ไอวี').length >= 1 && !Q.lines(game(), 'เรนัลด์').length, 'people speak of it afterwards');
  for (const seed of [1, 42, 777]) { const w = G.generate(seed), R = G.reach(w), tw = w.towns.find(t => t.id === 'thornwatch'), L = Object.keys(Q.PLACES).map(k => [k, Q.locate(w, G, k)]);
    ok(L.every(([, h]) => h && R.has(h.c + ',' + h.r)), seed + ': every spot can be walked to'); ok(new Set(L.map(([, h]) => h.c + ',' + h.r)).size === L.length, seed + ': spots do not share a hex'); const m = L.find(x => x[0] === 'mouth')[1], d = G.path(w, tw, m).length - 1; ok(d >= 11 && d <= 18, seed + ': the mouth is ' + d + ' hexes away') }
  for (const id of ['shedSiege', 'mouthProp', 'mouthPropHard', 'railHall', 'railHallLeak', 'rootHallSoft']) ok(SP.get(id) && !SP.validate(SP.get(id)).length, id + ' is a valid scene');
  ok(Q.TUNNEL.length === 9 && Q.TUNNEL.every(r => r.length === 13), 'the tunnel fits the area walker');
  const txt = require('fs').readFileSync(J('side-quests.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''); ok(!/Vaelari|ก้อนหิว|เซอร์เรียน/.test(txt), 'no name is told early'); ok(!/น้องสาว|พี่ชาย|พี่สาว|น้องชาย/.test(txt), 'reads right for both leads');
  console.log(pass + ' ok · ' + fail + ' fail'); process.exit(fail ? 1 : 0);
})();
