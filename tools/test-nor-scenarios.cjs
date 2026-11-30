/* v98.1256 · node tools/test-nor-scenarios.cjs — the 5 acceptance scenarios of docs/TODO.md §47 (Narrative Handoff §09 · Story Rework §11)
   Runs the REAL story modules (main-story · crossroads · story-cast · endings · village-life) on fake saves. It does not render anything: it is the logic-level playthrough;
   a browser playthrough is still a separate check. */
const path = require('path'), fs = require('fs'), vm = require('vm'); global.window = global; const J = f => path.join(__dirname, '..', 'js', f);
const T = require(J('titles.js')), M = require(J('main-story.js')); global.Titles = T; global.MainStory = M;
{ const w = {}; w.window = w; vm.createContext(w); vm.runInContext(fs.readFileSync(J('adventure-data.js'), 'utf8'), w); global.ADVENTURE_DATA = w.ADVENTURE_DATA }
const reps = []; global.Factions = { add: (id, n, why) => reps.push([id, n, why]) };
const C = global.Crossroads = require(J('crossroads.js')), E = require(J('endings.js')), SC = require(J('story-cast.js')); require(J('village-life.js'));
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m) } };
const game = (lv = 1) => ({ day: 40, hp: 60, village: { coins: 0, bag: {}, character: { level: lv, xp: 0 }, story: { mode: 'done' } } });
const S0 = (o = {}) => ({ gold: 200, party: [], bench: [], cargo: {}, ...o });
const at = (st, flags = {}, lv = 12) => { const g = game(lv); M.advanceTo(g, st, { silent: true }); for (const [k, v] of Object.entries(flags)) M.set(g, k, v); return g };
const ALL_OPEN = { lean_village: 2, lean_crown: 1, lean_light: 1, lean_shadow: 1, ruinStudy: 3, infectedHelped: 2, campHelped: 4, listKept: true, knightWatch: 'reported', laborEvidence: true, sealFound: true };
const txt = pages => pages.map(p => p.text).join('\n');

/* ---- 1 · skip every crossroad, never feed Mip → still reaches the mine and has an ending to choose ---- */
{ const g = game(3); M.check(g); for (const lv of [5, 7, 9, 11, 12, 13, 14]) { g.village.character.level = lv; M.check(g) }
  ok(M.is(g, 'climax'), 'S1: levels alone walk the story to the climax (nothing blocks on skipped optional places)');
  ok(!M.flag(g, 'mipJoined') || !M.flag(g, 'finaleRelease'), 'S1: nobody forced a collar release');
  const so = E.sideOptions(g), open = so.filter(o => o.ok); ok(open.length >= 1 && open.some(o => o.id === 'aldren'), 'S1: with nothing done, at least the Aldren end is open'); ok(so.filter(o => !o.ok).every(o => o.why), 'S1: every closed end says why');
  const r = E.run(g, S0(), { release: 'wait', side: 'aldren' }); ok(r && r.ending === 'aldren' && M.is(g, 'end'), 'S1: the ending runs and the story reaches the end'); }

/* ---- 2 · release: fast / trade / wait / over-feed → exactly ONE release, clash before the ending ---- */
for (const how of ['free', 'trade', 'wait']) {
  const g = at('release', { mipJoined: true, serrienHeard: 2 }, 9); ok(E.collarDecisionReady(g), `S2(${how}): the decision is offered at release`);
  ok(E.releaseCollar(g, how), `S2(${how}): released`); ok(!E.releaseCollar(g, 'free') && !E.releaseCollar(g, 'trade') && !E.releaseCollar(g, 'wait'), `S2(${how}): a second release is refused`);
  ok(!SC.services(g, 'fernvale').some(s => /^st:collar/.test(s.key)), `S2(${how}): no collar buttons after`);
  M.advanceTo(g, 'climax', { silent: true }); const cl = E.clashPages(g); ok(cl.length >= 5 && /การขุดหยุดแล้ว/.test(txt(cl)), `S2(${how}): the climax clash is shown before any ending`);
  for (const k of Object.keys(ALL_OPEN)) M.set(g, k, ALL_OPEN[k]); const r = E.run(g, S0(), { release: how, side: 'third' }); ok(r && ['purified', 'sealed'].includes(r.fate), `S2(${how}): the ending decides Mip's fate`);
  ok(!/ฆ่า Mip|Mip ตาย/.test(txt(r.pages)), `S2(${how}): Mip is never killed`); }
{ const g = at('release', { mipJoined: true }, 10), id = ADVENTURE_DATA.MAYA_OF.wolf; g.village.bag[id] = 40; M.mip(g).dark = 95;
  SC.run(g, 'fernvale', 'st:feed', {}, {}); ok(!M.flag(g, 'finaleRelease'), 'S2(over-feed): the first push only warns'); SC.run(g, 'fernvale', 'st:feed', {}, {}); ok(M.flag(g, 'finaleRelease') === 'wait' && M.mip(g).state === 'mad', 'S2(over-feed): the second push breaks the collar once');
  ok(!E.releaseCollar(g, 'free'), 'S2(over-feed): and it cannot be released again'); }

/* ---- 3 · all four endings: forced labour stops, the feeding source drops, but the worlds differ ---- */
{ const worlds = new Set(), fates = {};
  for (const side of ['third', 'light', 'shadow', 'aldren']) {
    const g = at('climax', ALL_OPEN, 14); M.set(g, 'mipJoined', true); const cl = txt(E.clashPages(g));
    ok(/หยุดขุด|การขุดหยุดแล้ว/.test(cl) && /คนที่ถูกบังคับได้ออกมา/.test(cl) && /พักรบ/.test(cl), `S3(${side}): the three minimum results are stated before the sides`);
    const so = E.sideOptions(g).find(o => o.id === side); ok(so.ok, `S3(${side}): reachable when its conditions are met`);
    const r = E.run(g, S0(), { release: 'trade', side }); ok(r && r.ending === side, `S3(${side}): runs`); worlds.add(E.ENDINGS[side].world); fates[side] = r.fate;
    ok(M.is(g, 'end') && M.war(g) === 0 && M.infection(g, 'deepcairn') === 0, `S3(${side}): war and infection fall to 0 after the end (the dig stopped)`);
    ok(!E.run(g, S0(), { release: 'trade', side }), `S3(${side}): the ending cannot run twice (no double rewards / chronicle)`); }
  ok(worlds.size === 4, 'S3: four different worlds after the end'); ok(fates.aldren === 'sealed' && fates.shadow === 'sealed', 'S3: shadow / aldren seal Mip (Canon A11)'); }

/* ---- 4 · Sigrid (creator 30 Nov: giantfolk, known from the start) is the same everywhere ---- */
{ const P = globalThis.VillageLife.P; const s = P.sigrid; ok(/เผ่าคนยักษ์/.test(s.story) && /เผ่าคนยักษ์/.test(s.origin), 'S4: her profile says giantfolk from the north');
  const letter = C.byId.sigrid; ok(!/สัญชาติ|เรียกข้ากลับเข้าสังกัด/.test(letter.text) && /ไม่ใช่ของคนเขียน|ตราบนซอง/.test(letter.text), 'S4: the Frostmere seal proves neither nationality nor allegiance');
  const all = fs.readFileSync(J('village-life.js'), 'utf8') + fs.readFileSync(J('crossroads.js'), 'utf8') + fs.readFileSync(J('endings.js'), 'utf8'); ok(!/ซิกริด[^\n]{0,60}(เป็นมนุษย์|คนแคระ)/.test(all), 'S4: no text calls her human or a dwarf');
  ok(P.olwen && /คนแคระ/.test(P.olwen.story), 'S4: Olwen is a dwarf'); }

/* ---- 5 · skip the dragon line: the main story plays the same ---- */
{ const g = at('climax', { ...ALL_OPEN, mipJoined: true }, 14); ok(!M.flag(g, 'dragonNamed') && !M.flag(g, 'dragonFate'), 'S5: no dragon flags'); ok(E.sideOptions(g).every(o => o.ok), 'S5: every end still opens without the dragon'); const r = E.run(g, S0(), { release: 'free', side: 'light' }); ok(r && M.is(g, 'end'), 'S5: the ending runs');
  const src = fs.readFileSync(J('endings.js'), 'utf8'); const cond = src.slice(src.indexOf('function sideOptions'), src.indexOf('function mipFate')); ok(!/dragon/.test(cond), 'S5: ending conditions never read dragon flags'); }

console.log(`${pass} ok · ${fail} fail`); process.exit(fail ? 1 : 0);
