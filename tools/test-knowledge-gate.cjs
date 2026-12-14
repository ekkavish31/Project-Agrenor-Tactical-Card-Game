/* node tools/test-knowledge-gate.cjs — v98.1363 · TODO §41 N3 · the villagers' KNOWLEDGE GATE (VillageLines.GATES · VillageMind gateOk)
   Plays the real MainStory at EVERY stage and checks that nothing a villager can say (small talk · news · asks · bubbles · scenes) touches a topic the story has not opened yet,
   and that the gate really opens later (it does not just mute everything). Oracle = the stage table (MainStory.STAGES war / inf + canon spoiler levels), not the engine. */
'use strict'; global.window = global;
const J = f => require('../js/' + f);
J('village-life.js'); J('village-lines.js'); global.Titles = J('titles.js'); const MS = global.MainStory = J('main-story.js');
const { create } = J('village-mind.js'), L = globalThis.VillageLines, P = globalThis.VillageLife.P;
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('✗ ' + m) } };
function seeded(s) { return () => { s = (s * 16807) % 2147483647; return s / 2147483647 } }
const mem = () => { const d = {}; return { getItem: k => d[k] ?? null, setItem: (k, v) => { d[k] = String(v) } } };
/* ---- the rows ---- */
const ids = new Set(), STATUS = ['confirmed', 'awaiting-lore', 'proposal'], NEED = ['stage', 'reveal', 'flag', 'war', 'inf'];
for (const g of L.GATES) { ok(g.re instanceof RegExp && g.id && !ids.has(g.id), 'gate row valid + unique: ' + g.id); ids.add(g.id); ok(STATUS.includes(g.status), g.id + ' has a loreStatus'); ok(Object.keys(g.need).length === 1 && NEED.includes(Object.keys(g.need)[0]), g.id + ' has one known need'); ok(typeof g.src === 'string' && g.src.length > 8, g.id + ' names its source');
  if (g.need.stage) ok(MS.STAGES.some(s => s.id === g.need.stage), g.id + ' stage exists: ' + g.need.stage) }
/* ---- the oracle: when may each topic be spoken? (idx = stage index · war / inf from the stage table) ---- */
const ST = MS.STAGES, idxOf = id => ST.findIndex(s => s.id === id);
const OPEN = {
  ancient: (i) => i >= idxOf('mine'), vaelari: (i, o) => !!o.vaelari, hunger: (i) => i >= idxOf('mine'), serrien: (i) => i >= idxOf('release'),
  supply: (i, o) => !!o.supplyExposed, rangers: (i, o) => i >= idxOf('wake') || !!o.rangersSeen,
  north: (i, o) => o.ended || ST[i].war >= 2, plate: (i) => i >= idxOf('free'),
  draft: (i, o) => o.ended || ST[i].war >= 2, blight: (i, o) => o.ended || Math.max(0, Math.min(3, ST[i].inf - 1)) >= 1
};
ok(L.GATES.every(g => OPEN[g.id]), 'every gate row has an oracle in this test (add one when you add a row)');
const talkAll = (M, g, o) => {
  const out = [];
  for (const k of Object.keys(L.EVENTS)) { try { M.emit(k, { who: k.startsWith('story') ? undefined : 'marta', witness: ['marta', 'kier'], destName: 'ด่านเมียร์นูล', event: 'ใบเรียกพล', kind: 'village', t: 100 }) } catch (e) { } }
  let t = 100; for (const id of Object.keys(P).filter(k => P[k].name && !P[k].visit)) { for (let i = 0; i < 24; i++) { t += .5; out.push(M.talk(id, { period: ['day', 'evening', 'night'][i % 3] }).text); if (i % 6 === 0) out.push(M.bubble(id, { period: 'day' })); if (i % 8 === 0) for (const tp of ['news', 'people', 'road']) out.push(M.ask(id, tp)) } }
  const ppl = Object.keys(P).filter(k => P[k].name && !P[k].visit); for (let i = 0; i < 40; i++) { const s = M.scene([ppl[i % ppl.length], ppl[(i * 7 + 3) % ppl.length], ppl[(i * 5 + 1) % ppl.length]], { period: 'day', place: 'inn' }); if (s) for (const [, x] of s.lines) out.push(x) }
  return out.filter(x => typeof x === 'string');
};
let seenGated = 0;
for (const [variant, setup] of [['plain', () => ({})], ['supply exposed + rangers seen', g => { MS.set(g, 'supplyExposed', true); MS.set(g, 'rangersSeen', true); MS.set(g, 'vaelari', 1); return { supplyExposed: true, rangersSeen: true, vaelari: true } }], ['ending reached', g => { MS.set(g, 'ending', 'third'); return { ended: true } }]]) {
  for (const sid of ST.map(s => s.id)) {
    const g = { day: 1, village: { coins: 0, bag: {}, character: { level: 1, xp: 0 }, story: { mode: 'done' } } }; MS.advanceTo(g, sid, { silent: true }); const o = setup(g), i = idxOf(sid);
    global.WorldState = { game: () => g };
    const M = create({ lines: L, people: P, storage: mem(), rng: seeded(11 + i), clock: () => 100, heroName: () => 'เอริน', draftBeats: true });   /* v98.1367 · N5: the draft beats are spoken too, so they are checked at every stage as well */
    const texts = talkAll(M, g, o); let leak = 0;
    for (const t of texts) { ok(t.length > 0, 'never empty'); for (const gt of L.GATES) if (gt.re.test(t)) { if (OPEN[gt.id](i, o)) seenGated++; else { leak++; console.log('✗ leak [' + variant + ' · ' + sid + '] gate ' + gt.id + ' · ' + t.slice(0, 90)) } } }
    ok(leak === 0, variant + ' · stage ' + sid + ': nothing gated leaked from ' + texts.length + ' lines'); if (leak) fail++;
  }
}
ok(seenGated > 20, 'the gate opens: gated topics DO appear once the story reached them (' + seenGated + ' lines)');
/* ---- every hand-written beat (all statuses, both sibling versions): speakable exactly when every gate it touches is open ---- */
{ const beatTexts = Object.values(L.BEATS).flat().flatMap(b => typeof b.say === 'string' ? [[b.id, b.say]] : Object.entries(b.say).map(([r, t]) => [b.id + '/' + r, t]));
  for (const sid of ST.map(x => x.id)) { const g = { day: 1, village: { coins: 0, bag: {}, character: { level: 1, xp: 0 }, story: { mode: 'done' } } }; MS.advanceTo(g, sid, { silent: true }); global.WorldState = { game: () => g };
    const M = create({ lines: L, people: P, storage: mem(), rng: seeded(2), clock: () => 5, heroName: () => 'เอริน' }), i = idxOf(sid);
    for (const [id, t] of beatTexts) { const want = L.GATES.filter(gt => gt.re.test(t)).every(gt => OPEN[gt.id](i, {})); ok(M.gateOk(t) === want, 'beat ' + id + ' @' + sid + ': gate agrees with the oracle') } } }
/* ---- no story at all → nothing gated is said ---- */
{ delete global.WorldState; delete global.MainStory; const M = create({ lines: L, people: P, storage: mem(), rng: seeded(3), clock: () => 5, heroName: () => 'เอริน' });
  ok(!M.gateOk('ก้อนหิวกำลังตื่น') && !M.gateOk('มีใบเรียกพลมาถึงแล้ว') && M.gateOk('วันนี้อากาศดี'), 'without a story the gated topics are closed and ordinary talk is open'); }
/* ---- an injected know() answers for tests / other pages ---- */
{ const M = create({ lines: L, people: P, storage: mem(), rng: seeded(3), clock: () => 5, know: n => n.stage === 'mine', heroName: () => 'เอริน' });
  ok(M.gateOk('ก้อนหิวกำลังตื่น') && !M.gateOk('เซอร์เรียนเคยพูดไว้'), 'know() decides per need'); }
console.log(`knowledge-gate: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
