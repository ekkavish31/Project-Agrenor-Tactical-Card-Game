/* v98.1328 · node tools/test-main-quests.cjs — TODO §48.13 the main story after the prologue as walked quest steps (js/main-quests.js)
   Plays a save from the end of the prologue to the last step with a fake world (scenes / fights are recorded, not drawn) and checks:
   the steps come in story order · each writes the SAME flags as the old town buttons (3 visits → 1 step) · a lost fight keeps the step ·
   old saves that already pressed the buttons skip the step · the replaced buttons are hidden · tracker / goal / town match. */
'use strict';
const path = require('path'); global.window = global; const J = f => path.join(__dirname, '..', 'js', f);
global.Titles = require(J('titles.js')); const M = global.MainStory = require(J('main-story.js'));
global.Factions = { add: () => { }, priceMult: () => 1 };
require(J('settlements.js')); const E = global.Endings = require(J('endings.js')); const SC = global.StoryCast = require(J('story-cast.js')); const Q = require(J('main-quests.js'));
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m) } };
const game = () => ({ day: 3, hp: 60, village: { coins: 0, bag: {}, character: { level: 1, xp: 0 }, story: { mode: 'done' } } });
const S = { gold: 100, food: 5, party: [], bench: [], cargo: {} };
function ctx(g, town, o = {}) {
  const rec = { scenes: [], fights: [], toasts: [] };
  return Object.assign(rec, { S, toast: m => rec.toasts.push(m), run: key => SC.run(g, town, key, S, { passTime: () => { }, healParty: () => { } }),
    scene: async (t, p) => { rec.scenes.push({ t, p }) }, battle: async (foe, d, op) => { rec.fights.push(foe); return o.lose ? 'lose' : 'win' },
    collar: () => E.collarListen(g), collarTalk: async () => { rec.talk = true }, finale: async () => { M.set(g, 'ending', 'third') } });
}
(async () => {
  // nothing during the prologue · the waiting card in free play
  { const g = game(); g.village.story.mode = 'active'; M.state(g); ok(Q.current(g) === null, 'no main quest while the prologue runs');
    g.village.story.mode = 'done'; M.check(g); const c = Q.current(g); ok(c && c.wait && c.level === 5, 'free play: wait for level 5 (no clock)'); ok(Q.tracker(g).progress === .2, 'progress = level / gate') }
  // the whole chain in order
  const g = game(); M.check(g); g.village.character.level = 5; M.check(g); ok(M.is(g, 'signs'), 'signs');
  const order = []; const playAt = async (town, o) => { const s = Q.stepAt(g, town); if (!s) return null; const c = ctx(g, town, o); const r = await Q.play(g, s, c); order.push(s.id + ':' + r); return { s, r, c } };
  ok(Q.goal(g) === 'northgate' && Q.tracker(g).title === 'คำของผู้แสวงบุญ', 'first step points at Mirnul');
  ok(Q.stepAt(g, 'thornwatch') === null, 'a step does not start in another town');
  { const x = await playAt('northgate'); ok(x.r === 'done' && M.flag(g, 'faithVisits') === 3 && M.flag(g, 'faithHeard') === 3, 'faith: one walk = the three old visits');
    ok(x.c.scenes.some(s => s.p.some(p => p.who === 'helga')) && x.c.scenes.some(s => s.p.some(p => p.who === 'S')), 'Helga speaks her quotes · the sibling nudges first') }
  { const x = await playAt('northgate'); ok(x.s.id === 'camp' && M.flag(g, 'campHelped') === 1, 'camp: shared food once') }
  ok(Q.current(g).wait && Q.current(g).level === 7, 'signs done → wait for level 7');
  g.village.character.level = 7; M.check(g); ok(M.is(g, 'wake'), 'wake');
  { const s = Q.stepAt(g, 'brookmere'); ok(s && s.id === 'voice1', 'the voice in the collar starts in ANY town'); ok(Q.goal(g) === null, 'no ◆ town for an anywhere step'); await playAt('brookmere'); ok(M.flag(g, 'serrienHeard') === 1, 'heard once') }
  { const x = await playAt('thornwatch', { lose: true }); ok(x.r === 'lost' && M.flag(g, 'ruinStudy') === 1 && !M.flag(g, 'mq_ruinWon'), 'ruin: lost the fight → first page kept, step stays');
    ok(Q.current(g).id === 'ruin', 'still the current step');
    const y = await playAt('thornwatch'); ok(y.r === 'done' && M.flag(g, 'ruinStudy') === 3 && y.c.fights.length === 1, 'ruin: won → the rest of the notes (3) · one fight');
    ok(y.c.toasts.some(t => /^✦/.test(t)), 'the ✦ note becomes a toast, not a page') }
  { await playAt('willowshore'); ok(M.flag(g, 'serrienHeard') === 2, 'voice 2') }
  { const x = await playAt('lakenhold'); ok(x.s.id === 'circuit' && M.flag(g, 'vaelari') === 3 && M.flag(g, 'sealFound') === true, 'circuit: three lessons in one visit') }
  g.village.character.level = 9; M.check(g); ok(M.is(g, 'release'), 'release (ruin study opened the gate)');
  { const x = await playAt('deepcairn'); ok(x.s.id === 'pit' && M.flag(g, 'pitListen') === 2 && M.flag(g, 'pitSeen'), 'pit: listened twice') }
  { const s = Q.stepAt(g, 'haven'); ok(s && s.id === 'collarTalk', 'the collar asks to talk (anywhere)'); const x = await playAt('haven'); ok(x.c.talk && M.flag(g, 'mq_collarTalk'), 'collar decision opened once (it can wait)') }
  E.releaseCollar(g, 'free'); g.village.character.level = 10; M.check(g); ok(M.is(g, 'chase'), 'chase');
  ok(Q.goal(g) === 'thornwatch', 'trail starts at Thornwatch');
  await playAt('thornwatch'); ok(Q.goal(g) === 'willowshore', 'then Willowshore'); await playAt('willowshore'); ok(Q.goal(g) === 'northgate', 'then Mirnul'); await playAt('northgate');
  ok(M.flag(g, 'trailStep') === 3, 'trail: three towns');
  g.village.character.level = 11; M.check(g); ok(M.is(g, 'mine'), 'mine');
  { const x = await playAt('northgate'); ok(x.s.id === 'front' && M.flag(g, 'frontStep') === 3 && x.c.fights[0] === 'blightWolf', 'front: fight at the wall, three views') }
  g.village.character.level = 12; M.check(g); ok(M.is(g, 'climax'), 'climax');
  { const x = await playAt('deepcairn'); ok(x.s.id === 'finale' && M.flag(g, 'ending'), 'finale at the mine'); ok(Q.current(g) === null, 'nothing after the ending') }
  ok(order.join(' ') === 'faith:done camp:done voice1:done ruin:lost ruin:done voice2:done circuit:done pit:done collarTalk:done trail1:done trail2:done trail3:done front:done finale:done', 'order: ' + order.join(' '));
  // old saves that pressed the buttons skip
  { const o = game(); M.check(o); M.advanceTo(o, 'wake', { silent: true }); for (const [k, v] of Object.entries({ faithVisits: 3, campHelped: 2, serrienHeard: 2, ruinStudy: 3, vaelari: 3 })) M.set(o, k, v);
    const c = Q.current(o); ok(c && c.wait && c.level === 9, 'an old save past these steps just waits for the next gate') }
  // the buttons a step replaces are hidden, the others stay
  { const o = game(); M.check(o); M.advanceTo(o, 'mine', { silent: true }); M.set(o, 'campHelped', 1); const keys = SC.services(o, 'northgate').map(s => s.key);
    ok(!keys.includes('st:front') && !keys.includes('st:faith') && keys.includes('st:camp') && keys.includes('st:news'), 'front/faith hidden · camp/news stay: ' + keys.join(',')) }
  // v98.1456 · the camp button stays hidden until the camp step is done (walked), then it is a repeatable service
  { const o = game(); M.check(o); M.advanceTo(o, 'signs', { silent: true }); M.set(o, 'campHelped', 0); ok(!SC.services(o, 'northgate').some(s => s.key === 'st:camp'), 'camp button hidden before the camp step is done')
    M.set(o, 'campHelped', 1); ok(SC.services(o, 'northgate').some(s => s.key === 'st:camp'), 'camp button back after the step') }
  // every step's anchor exists in its walk map
  { const TW = require(J('town-walk-maps.js')); for (const s of Q.STEPS) if (s.at) { const m = TW.MAPS[TW.key(s.town)]; ok(m && m.stations.some(st => st.actions.includes(s.at)), s.id + ' → ' + s.town + ' has station ' + s.at) } }
  // pages(): quotes go to the speaker
  { const p = Q.pages('🕯 เธอพูดเบา ๆ "ข้าเห็นแล้ว" แล้วเดินไป', 'helga'); ok(p.length === 3 && p[1].who === 'helga' && p[0].who === null && p[2].who === null, 'split quote: ' + JSON.stringify(p)) }
  console.log(pass + ' ok · ' + fail + ' fail'); process.exit(fail ? 1 : 0);
})();
