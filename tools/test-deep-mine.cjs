/* v98.1669 · node tools/test-deep-mine.cjs — the missing miners in the finale's mine (js/deep-mine.js): map, names, what is remembered, what the last fight and the endings read. */
'use strict';
const path = require('path'), J = f => path.join(__dirname, '..', 'js', f); global.window = global;
const M = global.MainStory = require(J('main-story.js')); global.Factions = { add() { } }; const C = global.Crossroads = require(J('crossroads.js')), E = global.Endings = require(J('endings.js')), DM = require(J('deep-mine.js')), SP = require(J('set-pieces.js'));
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m) } };
const game = (f = {}) => { const g = { day: 1, village: { bag: {}, coins: 0, character: { level: 12 }, story: { mode: 'done' }, party: [] } }; M.advanceTo(g, 'climax', { silent: true }); for (const k in f) M.set(g, k, f[k]); return g };
const ctxOf = answers => { const c = { told: [], asked: [], fights: [], hours: 0, scene: async (t, p) => { for (const x of p) { if (!x.text) throw Error('empty page'); c.told.push(x.text) } }, ask: async (t, o) => { c.asked.push(o); return answers.shift() }, battle: async (f, d, o) => { c.fights.push([f, o.n]); return 'win' }, passTime: h => { c.hours += h }, toast() { }, log() { } }; return c };
(async () => {
  /* the map: everybody can be reached without walking over another person, the last room only past a fight */
  const NB = [[[1, 0], [-1, 0], [0, -1], [-1, -1], [0, 1], [-1, 1]], [[1, 0], [-1, 0], [1, -1], [0, -1], [1, 1], [0, 1]]], K = (c, r) => c + ',' + r;
  ok(DM.MAP.length === 9 && DM.MAP.every(r => r.length === 13), 'map 13 × 9');
  const S = DM.spots(game({ listKept: true }), ctxOf([])), at = Object.fromEntries(S.map(s => [K(s.c, s.r), s])); ok(Object.keys(at).length === S.length, 'no two spots on one cell'); ok(S.every(s => DM.MAP[s.r][s.c] === '.'), 'every spot on open ground');
  const reach = stop => { const seen = new Set([K(0, 4)]), q = [[0, 4]], hit = new Set(); while (q.length) { const [c, r] = q.pop(); for (const [a, b] of NB[r & 1]) { const x = c + a, y = r + b, k = K(x, y); if (DM.MAP[y]?.[x] !== '.' || seen.has(k)) continue; seen.add(k); if (at[k]) hit.add(k); if (at[k] && stop(at[k])) continue; q.push([x, y]) } } return hit };
  const noFight = reach(() => true), past = reach(s => s.kind !== 'foe'); ok(DM.PEOPLE.every(p => past.has(K(p.c, p.r))), 'every person is reached without stepping over anything but a fight'); ok(!noFight.has(K(12, 4)) && past.has(K(12, 4)), 'the last room lies behind a fight');
  ok(DM.PEOPLE.filter(p => noFight.has(K(p.c, p.r))).every(p => p.near) && DM.PEOPLE.filter(p => p.near).length === 2, 'the two near the light are the ones before the first fight');
  /* with the paper */
  { const g = game({ listKept: true }), by = Object.fromEntries(DM.PEOPLE.map(p => [p.id, p]));
    let c = ctxOf(['venna']); ok(await DM.meet(g, by.holt, c) === 'back' && c.fights.length === 1 && M.flag(g, 'dm_holt') === undefined, 'the wrong name: a fight, and the person stays'); ok(c.asked[0].options.length === 6 && c.asked[0].options.slice(0, 5).every(o => o.desc), 'all open names with their notes');
    c = ctxOf(['holt']); ok(await DM.meet(g, by.holt, c) === 'gone' && M.flag(g, 'dm_holt') === 'with' && c.hours === 1 && !c.fights.length, 'the right name: they follow'); ok(!DM.named(g).length && DM.sceneId(g) === 'hungerPit', 'following is not yet safe');
    c = ctxOf([null, 'venna']); ok(await DM.meet(g, by.venna, c) === 'back', 'you may look round first'); ok(c.asked[0].options.length === 5, 'a called name leaves the paper'); await DM.meet(g, by.venna, c); await DM.meet(g, by.pip, ctxOf(['pip']));
    ok(!await DM.beforeLair(g, ctxOf(['back'])) && await DM.beforeLair(g, ctxOf(['go'])), 'before the last room you may take them back');
    ok(await DM.deliver(g, ctxOf([])) && DM.out(g).length === 3 && DM.freed(g) && DM.sceneId(g) === 'hungerPitFreed', 'three brought out → the middle root is not fed'); ok(!await DM.deliver(g, ctxOf([])), 'nobody left to bring up');
    ok(await DM.meet(g, by.alda, ctxOf(['alda', 'lamp'])) === 'gone' && M.flag(g, 'dm_alda') === 'stay' && M.flag(g, 'dmLamp') && DM.out(g).length === 3, 'the last one is found, not woken');
    for (const side of ['third', 'light', 'shadow', 'aldren']) { const t = E.epilogue(g, side).map(p => p.text).join('\n'); ok(/ฮอลต์ เวนนา พิป/.test(t) && !/มาเรก/.test(t) && /ตะเกียง/.test(t), side + ': only the names that came up') }
    ok(/3 ชื่อ/.test(E.clashPages(g).map(p => p.text).join()), 'the clash counts the names'); }
  /* without it */
  { const g = game(), [holt, venna, pip] = DM.PEOPLE; let c = ctxOf([]); ok(await DM.meet(g, pip, c) === 'back' && !c.asked.length && !c.fights.length, 'no name to call: the far ones do not move'); await DM.meet(g, holt, ctxOf(['go'])); await DM.meet(g, venna, ctxOf(['go'])); c = ctxOf([]); await DM.deliver(g, c);
    const all = [...c.told, ...E.epilogue(g, 'third').map(p => p.text)].join('\n'); ok(DM.out(g).length === 2 && !DM.named(g).length && !/ฮอลต์|เวนนา/.test(all) && /คนงาน 2 คน/.test(all), 'led out, but the story never names them'); }
  /* run: win brings the followers up, ↩ too · an untouched game */
  for (const r of ['win', 'left']) { const g = game({ listKept: true, dm_holt: 'with' }), c = ctxOf([]); let o; c.area = async x => { o = x; return r }; ok(await DM.run(g, E.DUNGEON, c, 7) === r && M.flag(g, 'dm_holt') === 'out' && o.boss.scene() === 'hungerPit' && typeof o.boss.before === 'function' && o.spots.length === 12, r + ': the followers are up') }
  ok(!/โบดิลขีด|คนงาน \d คน|อัลดา/.test(E.epilogue(game({ listKept: true }), 'third').map(p => p.text).join()), 'an old save that never met them gets the old line');
  /* the last fight */
  for (const n of [0, 3]) for (const rel of ['free', 'trade', 'wait']) { const g = game({ listKept: true, finaleRelease: rel }); DM.PEOPLE.slice(0, n).forEach(p => M.set(g, 'dm_' + p.id, 'out')); const id = DM.sceneId(g), sc = SP.get(id); ok(!!sc && sc.id === id, id + ' exists'); if (!sc) continue;
    ok(sc.enemies.some(e => e.id === 'rootC') === !n, id + ': middle root'); ok((sc.enemies.find(e => e.id === 'mipDark').hp < .75) === (rel === 'free'), id + ': he helps only when he was let go for nothing'); ok(JSON.stringify([sc.intro, sc.talk]).includes('"mage"') === (rel !== 'trade'), id + ': no voice after the seal'); ok(!n || !/กลางห้อง \(|มี 3 จุด/.test(JSON.stringify(sc.hints)), id + ': the hints count the roots') }
  ok(!E.clashPages(game({ finaleRelease: 'trade' })).some(p => p.who === 'mage') && E.clashPages(game({ finaleRelease: 'free' })).some(p => p.who === 'mage'), 'the clash too');
  console.log(pass + ' ok · ' + fail + ' fail'); process.exit(fail ? 1 : 0);
})();
