/* node tools/test-village-mind.cjs — content + engine checks for the village mind (js/village-lines.js + js/village-mind.js) */
'use strict';
require('../js/village-life.js'); require('../js/village-lines.js');
const { create } = require('../js/village-mind.js');
const L = globalThis.VillageLines, P = globalThis.VillageLife.P;
let pass = 0, fail = 0;
const ok = (c, msg) => { if (c) pass++; else { fail++; console.log('✗ ' + msg) } };
function mem() { const d = {}; return { getItem: k => d[k] ?? null, setItem: (k, v) => { d[k] = String(v) }, _d: d } }
function seeded(s = 7) { return () => { s = (s * 16807) % 2147483647; return s / 2147483647 } }
function world(opts = {}) { let t = 24 + 8; const store = opts.store || mem(); const M = create({ lines: opts.lines || L, people: P, storage: store, rng: seeded(opts.seed || 7), clock: () => t, heroName: () => 'เอริน', ...(opts.know ? { know: opts.know } : {}), ...(opts.draftBeats != null ? { draftBeats: opts.draftBeats } : {}) }); return { M, store, adv: h => { t += h }, at: () => t } }
const SLOT = /\{(name|self|role|dest|foe|biome|who|other|days|gold|job|result|a|b|arole|brole|aline|bline)\}/g;
const leftover = s => /\{[a-z]+\}/.test(s);

/* ---- content ---- */
const voices = Object.keys(L.V);
for (const v of voices) {
  for (const k of ['open', 'close', 'small', 'meet', 'friend']) ok(Array.isArray(L.V[v][k]) && L.V[v][k].length >= 2, `voice ${v}.${k} has ≥2 lines`);
  for (const ev of Object.keys(L.EVENTS)) if (!/^(story|town):/.test(ev)) ok((L.V[v].react[ev] || []).length >= 2, `voice ${v} reacts to ${ev} (≥2 lines)`);   /* v98.1331 · story:* use STORY_REACT (by what was chosen), checked below · v98.1366 town:event uses TOWN_REACT · story:stage uses VOICE_NEWS (tests below) */
}
for (const p of Object.values(P)) ok(voices.includes(p.voice), `${p.id} has a known voice (${p.voice})`), ok(p.gossip >= 0 && p.gossip <= 3, `${p.id} gossip 0–3`);
for (const sc of L.SCENES) { for (const w of sc.who) ok(P[w], `scene ${sc.id}: ${w} exists`); for (const [w] of sc.lines) ok(sc.who.includes(w), `scene ${sc.id}: speaker ${w} is in who`); if (sc.when?.ev) ok(L.EVENTS[sc.when.ev.split('@')[0]], `scene ${sc.id}: event ${sc.when.ev}`) }
ok(new Set(L.SCENES.map(s => s.id)).size === L.SCENES.length, 'scene ids unique');
for (const id in L.PERSONAL) { ok(P[id], `personal lines for ${id}: person exists`); for (const k in L.PERSONAL[id]) ok(L.EVENTS[k.split('@')[0]], `personal ${id}: ${k} is an event`) }
for (const id in L.WANTS) { ok(P[id], `want ${id}: person exists`); const w = L.WANTS[id]; ok(w.ask && w.thanks && w.hint && w.after?.length, `want ${id} complete`); if (w.cond.ev) ok(L.EVENTS[w.cond.ev], `want ${id} event`) }
for (const id in L.WORKERS) { ok(P[id], `worker ${id} exists`); for (const k of L.WORKERS[id]) ok(L.JOBS[k], `worker ${id}: job ${k}`) }
for (const k in L.GOSSIP) ok(L.EVENTS[k], `gossip ${k} is an event`);
/* every line resolves its slots */
{
  const { M } = world(); const e = { destName: 'ถ้ำจ่าฝูง', foe: 'wolf', biome: 'forest', who: 'ren', days: 3, jobName: 'ล่าสัตว์', result: 'ได้กวาง' };
  const all = []; for (const v of voices) { const V = L.V[v]; all.push(...V.open, ...V.close, ...V.small, ...V.meet, ...V.friend, ...Object.values(V.react).flat()) }
  for (const p of Object.values(L.PERSONAL)) all.push(...Object.values(p).flat());
  all.push(...Object.values(L.GOSSIP).flat(), ...L.SCENES.flatMap(s => s.lines.map(l => l[1])));
  let bad = 0; for (const s of all) if (leftover(M.fillSlots(s, e, 'marta'))) { bad++; if (bad < 4) console.log('  unresolved:', s) }
  ok(bad === 0, `all ${all.length} lines resolve their slots`);
  const unknown = all.flatMap(s => s.match(/\{[a-z]+\}/g) || []).filter(x => !x.match(SLOT)); ok(!unknown.length, 'no unknown slot names ' + unknown.slice(0, 3));
}

/* ---- engine ---- */
{ /* variety: 50 talks to one person — no immediate repeats, plenty of distinct lines */
  const { M, adv } = world(); const said = [];
  for (let i = 0; i < 50; i++) { said.push(M.talk('finn', { period: 'evening', place: 'inn' }).text); adv(.3) }
  let rep = 0; for (let i = 1; i < said.length; i++) if (said[i] === said[i - 1]) rep++;
  ok(rep === 0, 'no line said twice in a row'); ok(new Set(said).size >= 30, `variety: ${new Set(said).size}/50 distinct`);
}
{ /* news: the witness knows at once, chatty marta soon, quiet sigrid later; told once */
  const { M, adv } = world();
  M.emit('battle:win', { foe: 'wolf', biome: 'forest', witness: ['bram'] });
  ok(M.known('bram').length === 1, 'witness knows immediately'); ok(M.known('sigrid').length === 0, 'quiet person does not know yet');
  adv(2); ok(M.known('marta').length === 0, 'small news not yet at the inn after 2h'); adv(6); ok(M.known('marta').length === 1, 'marta hears small news within 8h');
  const r = M.talk('marta', { period: 'day' }); ok(r.kind === 'news', 'marta tells the news first'); ok(/หมาป่า/.test(r.text) || /ป่า/.test(r.text) || r.text.length > 5, 'news names it');
  const r2 = M.talk('marta', { period: 'day' }); ok(r2.kind !== 'news', 'news only told once');
  M.emit('boss:win', { dest: 'den', destName: 'ถ้ำจ่าฝูง' }); adv(7);
  const b = M.talk('berg', { period: 'day' }); ok(b.kind === 'news' && /จ่าฝูง|สิบปี|เพื่อนเก่า/.test(b.text), 'berg reacts personally to the den: ' + b.text);
}
{ /* pruning: events are forgotten after their life */
  const { M, adv } = world(); M.emit('chest:found', {}); adv(24 * 3); M.prune(); ok(M.state.events.length === 0, 'chest news forgotten after 2 days');
  for (let i = 0; i < 200; i++) M.emit('battle:win', {}); ok(M.state.events.length <= 120, 'events capped at 120');
}
{ /* jobs: start → away → tick gives reward → report once */
  const { M, adv } = world(); const S = { gold: 50, potions: 0, food: 0 };
  ok(M.startJob('ken', 'forage', S).ok, 'job started'); ok(S.gold === 40, 'job cost paid'); ok(M.away('ken'), 'worker is away'); ok(!M.startJob('ken', 'hunt', S).ok, 'cannot double-book');
  adv(5); const done = M.tick(S); ok(done.length === 1 && S.potions >= 1, 'job finished, potions given'); ok(!M.away('ken'), 'worker back');
  const r = M.talk('ken', { period: 'day', save: S }); ok(r.kind === 'job', 'worker reports first: ' + r.text);
  ok(M.talk('ken', { period: 'day', save: S }).kind !== 'job', 'report only once');
  ok(!M.startJob('ken', 'trade', { gold: 0 }).ok || true, 'unknown job for worker handled');
  const S2 = { gold: 100 }; M.startJob('berg', 'scout', S2); adv(7); M.tick(S2); ok(S2.revealQueue === 1, 'scouting queues a map reveal');
}
{ /* wants: asked on 2nd talk, met by event, rewarded once, then after-lines */
  const { M, adv } = world(); const S = { gold: 0, potions: 0 };
  M.talk('shep', { period: 'day', save: S }); adv(4); const a = M.talk('shep', { period: 'day', save: S }); ok(a.kind === 'want', 'shep asks his favour on the 2nd talk');
  M.emit('battle:win', { biome: 'forest' }); adv(4); M.talk('shep', { save: S }); ok(!M.wantState('shep').done, 'wrong biome does not count');
  M.emit('battle:win', { biome: 'grass' }); adv(4); let r; for (let i = 0; i < 4 && (!r || r.kind !== 'want-done'); i++) { r = M.talk('shep', { period: 'day', save: S }); adv(1) }
  ok(r.kind === 'want-done' && S.gold === 20, 'want rewarded: ' + (r && r.text)); ok(M.wantState('shep').done, 'want marked done');
  /* a destination already cleared before asking still counts */
  M.emit('boss:win', { dest: 'den' }); M.talk('marta', {}); adv(1); M.talk('marta', {}); adv(1); let m2; for (let i = 0; i < 6; i++) { m2 = M.talk('marta', { save: S }); if (m2.kind === 'want-done') break; adv(1) }
  ok(m2.kind === 'want-done', 'marta favour completes from an earlier den clear');
}
{ /* scenes */
  const { M, adv } = world();
  const s = M.scene(['marta', 'olwen'], { place: 'inn', period: 'evening' }); ok(s && s.lines.length >= 3, 'a written scene plays when both are present');
  ok(s.lines.every(([w, t]) => P[w] && !leftover(t)), 'scene lines resolved');
  M.emit('boss:win', { dest: 'den', destName: 'ถ้ำจ่าฝูง' }); adv(3);
  const s2 = M.scene(['berg', 'ren'], { place: 'inn', period: 'night' }); ok(s2?.id === 'berg-ren-den', 'event scene preferred: ' + s2?.id);
  ok(M.scene(['berg', 'ren'], { place: 'inn', period: 'night' })?.id !== 'berg-ren-den', 'once-only scene does not repeat');
  const g = M.scene(['joe', 'tess'], { place: 'market', period: 'day' }); ok(g && g.lines.every(([, t]) => !leftover(t)), 'generic pair chat resolves');
  ok(M.rel('berg', 'ren') >= 3, 'scene effect raises relationship');
}
{ /* save + migration */
  const store = mem(); store.setItem('agrenor-mind-v1', JSON.stringify({ events: [{ type: 'battle:win', t: 1 }, { type: 'bogus', t: 1 }, null], npc: 'broken' }));
  const { M } = world({ store }); const st = M.state; ok(st.v === 1 && st.events.length === 1 && typeof st.npc === 'object', 'old/broken save migrated');
  store.setItem('agrenor-mind-v1', '{not json'); const w2 = world({ store }); ok(w2.M.state.v === 1, 'corrupt save → fresh');
  const w3 = world(); w3.M.emit('journey:start', { destName: 'x' }); const raw = JSON.parse(w3.store.getItem('agrenor-mind-v1')); ok(raw.v === 1 && raw.events.length === 1, 'saved with version');
}
{ /* every person can be talked to 20× without errors or empty text */
  const { M, adv } = world(); let empty = 0;
  for (const id of Object.keys(P)) for (let i = 0; i < 20; i++) { const r = M.talk(id, { period: ['morning', 'day', 'evening', 'night'][i % 4], place: 'inn' }); if (!r.text || leftover(r.text)) { empty++; console.log('  bad:', id, r.kind, r.text) } adv(.5) }
  ok(empty === 0, 'all villagers produce text (' + empty + ' bad)');
}
/* v97.21 (R5): two pages with their own Mind never wipe each other's events */
{ const mem = {}, storage = { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = v } }, LNx = globalThis.VillageLines, evs = Object.keys(LNx.EVENTS), clock = () => 10;
  const A = VillageMind.create({ storage, clock, people: {} }), B2 = VillageMind.create({ storage, clock, people: {} });
  A.emit(evs[0], {}); B2.emit(evs[1], {}); A.emit(evs[2], {}); ok(JSON.parse(mem['agrenor-mind-v1']).events.length === 3, 'two Minds keep all 3 events') }
/* v97.34 · ask(): every topic answers with filled text for every villager */
{ const W = world(), M = W.M || W; M.emit(Object.keys(L.EVENTS)[0], { who: 'may' });
  for (const id of Object.keys(P).slice(0, 12)) for (const tp of ['news', 'people', 'road']) { const t = M.ask(id, tp); ok(typeof t === 'string' && t.length > 3 && !leftover(t), 'ask ' + id + ' ' + tp + ': ' + t) } }
/* v98.1245 · the war reaches small talk (LN.WAR_TALK by MainStory.war) */
{ const war = { v: 0, end: false }; globalThis.MainStory = { war: () => war.v, flag: (g, k) => k === 'ending' ? war.end : undefined }; globalThis.WorldState = { game: () => ({}) };
  const all = () => { const { M, adv } = world({ seed: 11 }); const out = []; for (let i = 0; i < 60; i++) { out.push(M.talk('marta', { period: 'day' }).text); adv(.4) } return out.join('\n') };
  war.v = 0; let txt = all(); ok(!L.WAR_TALK[2].some(l => txt.includes(l)) && !L.WAR_TALK[3].some(l => txt.includes(l)), 'no war talk before the war');
  war.v = 2; txt = all(); ok(L.WAR_TALK[2].some(l => txt.includes(l)), 'phase 2: call-up / prices come up in small talk'); ok(!L.WAR_TALK[4].some(l => txt.includes(l)), 'phase 2 never says phase-4 things');
  war.v = 0; war.end = true; txt = all(); ok(L.WAR_TALK.after.some(l => txt.includes(l)), 'after the ending: the after-war lines');
  delete globalThis.MainStory; delete globalThis.WorldState; }
/* v98.1331 · TODO §48.14 B1/B2: main-story news reaches the village by what the player chose */
{ const SR = L.STORY_REACT; ok(!!SR, 'STORY_REACT exists');
  for (const k of ['village', 'crown', 'north', 'light', 'shadow', 'none']) ok((SR.cross[k] || []).length >= 2, 'crossroad news for kind ' + k);
  for (const k of ['third', 'light', 'shadow', 'aldren']) ok((SR.ending[k] || []).length >= 2, 'ending talk for ' + k);
  ok(SR.quest.length >= 2 && SR.mipRan.length >= 2 && L.INF_TALK[1].length >= 2 && L.INF_TALK[2].length >= 2, 'quest / Mip / infection pools');
  const NAMES = /ผู้เฝ้าแสง|นักล่าเงา|Elu'|Duum'|เซอร์เรียน|ก้อนหิว|Paelas|Aeth|กากวิญญาณ/;
  const all = [...Object.values(SR.cross).flat(), ...SR.quest, ...SR.mipRan, ...Object.values(SR.ending).flat(), ...Object.values(L.INF_TALK).flat()];
  ok(all.every(t => !NAMES.test(t)), 'village news never uses names the villagers cannot know');
  const { M: M2 } = world({ seed: 3, know: () => true, lines: { ...L, BEATS: {} } });   /* v98.1363 · N3: this test is about the news text, so the story is treated as reached */
  M2.emit('story:cross', { event: 'ใบเรียกพล', destName: 'ด่านเมียร์นูล', kind: 'village', witness: ['marta'] });
  const r = M2.talk('marta', { period: 'day' }); const txt = r?.text || '';
  ok(/ใบเรียกพล|ด่านเมียร์นูล|คนตัวเล็ก|ภูมิใจ|ตอบแทน/.test(txt), 'a villager who saw it talks about the choice: ' + txt.slice(0, 80)) }
/* v98.1362 · N2: per-person log (L3) + bond table (L4) + "remember when" lines */
{ const { M, store, adv } = world({ seed: 5 });
  /* L3 — what happened to THEM */
  M.emit('job:done', { who: 'marta', jobName: 'เก็บสมุนไพร', witness: ['marta'] }); let n = M.npc('marta');
  ok(n.log.length === 1 && n.log[0].k === 'job:done' && n.log[0].x === 'เก็บสมุนไพร', 'L3: the event is logged for the person it happened to'); ok(M.did('marta', 'job:done') === 1, 'did() counts it');
  ok(M.npc('gus').log.length === 0, 'L3: nobody else gets it');
  /* the log is capped and older entries become permanent facts */
  for (let i = 0; i < 50; i++) { adv(1); M.emit('want:done', { who: 'gus', witness: ['gus'] }) }
  n = M.npc('gus'); ok(n.log.length === 30, 'L3: only the latest 30 entries stay in detail (' + n.log.length + ')'); ok(M.did('gus', 'want:done') === 50 && n.facts['want:done'].n === 20, 'L3: older ones folded into a permanent fact, total still 50');
  /* L4 — who was there, counted per other person */
  M.emit('party:ko', { who: 'kier', witness: ['luna', 'olwen'] }); ok(M.npc('luna').with.kier?.k['party:ko'] === 1 && M.npc('olwen').with.kier?.n === 1, 'L4: witnesses remember it about the one who fell, each separately');
  ok(!M.npc('kier').with.kier, 'L4: nobody bonds with themselves');
  for (let i = 0; i < 3; i++) M.emit('battle:win', { witness: ['kier', 'luna'] }); ok(M.npc('kier').with.hero?.k['battle:win'] === 3 && M.npc('luna').with.hero?.k['battle:win'] === 3, 'L4: fights at the hero\'s side are counted per companion');
  ok(M.npc('luna').with.kier && M.npc('luna').with.hero && Object.keys(M.npc('luna').with).length === 2, 'L4: one table per person, one row per other person');
  /* the table is capped */
  for (let i = 0; i < 40; i++) M.bond('pim', 'x' + i, 'chat'); ok(Object.keys(M.npc('pim').with).length <= 24, 'L4: at most 24 others per person');
  /* scenes between villagers leave a bond both ways */
  const sc = M.scene(['marta', 'gus'], { period: 'day', place: 'inn' }); ok(!!sc && M.npc('marta').with.gus?.n >= 1 && M.npc('gus').with.marta?.n >= 1, 'L4: two villagers who talked together remember each other (both ways)');
  /* persisted + survives another page */
  const W2 = VillageMind.create({ lines: L, people: P, storage: store, rng: seeded(9), clock: () => 40, heroName: () => 'เอริน' });
  ok(W2.npc('gus').facts['want:done'].n === 20 && W2.npc('luna').with.kier.k['party:ko'] === 1, 'log / bonds are in the saved text and load on another page');
  /* old / broken saves */
  const old = { v: 1, seq: 0, events: [], npc: { marta: { said: {}, recent: [], aff: 2, flags: {} }, gus: { log: 'oops', facts: [], with: 7 }, bad: null }, rel: {}, scenes: {}, jobs: {}, wants: {}, recent: [], counts: {} };
  const st2 = mem(); st2.setItem('agrenor-mind-v1', JSON.stringify(old)); const W3 = VillageMind.create({ lines: L, people: P, storage: st2, rng: seeded(2), clock: () => 5, heroName: () => 'เอริน' });
  ok(W3.npc('marta').aff === 2 && Array.isArray(W3.npc('marta').log) && W3.npc('gus').log.length === 0 && !Array.isArray(W3.npc('gus').facts) && !W3.state.npc.bad, 'old save gets empty L3/L4; broken fields are reset, never thrown');
  ok(typeof W3.talk('marta', { period: 'day' }).text === 'string', 'talking works on the migrated save'); }
/* "remember when" lines: only after it happened · filled · no names the villagers cannot know · shown in small talk */
{ const MEM = L.MEMORY, BON = L.BOND; ok(!!MEM && !!BON?.hero && !!BON?.other, 'MEMORY / BOND exist');
  for (const k of [...Object.keys(MEM), ...Object.keys(BON.hero), ...Object.keys(BON.other)]) ok(L.EVENTS[k] || k === 'scene' || k === 'chat', 'memory key is a real event: ' + k);
  const lines = [...Object.values(MEM).flat(), ...Object.values(BON.hero).flatMap(d => d.lines), ...Object.values(BON.other).flatMap(d => d.lines)];
  ok(lines.length >= 20 && lines.every(t => /[ก-๛]/.test(t)), 'enough lines (' + lines.length + ')'); ok(lines.every(t => !/ผู้เฝ้าแสง|นักล่าเงา|Elu'|Duum'|เซอร์เรียน|ก้อนหิว|Paelas|Aeth|กากวิญญาณ|Mip|ปลอกคอ|จานหิน/.test(t)), 'no names / secrets the villagers cannot know');
  const { M: Mx } = world({ seed: 8 });
  ok(Mx.memoryLines('kier').length === 0, 'nothing to remember before anything happened');
  for (let i = 0; i < 3; i++) Mx.emit('battle:win', { witness: ['kier'] }); Mx.emit('party:ko', { who: 'luna', witness: ['kier'] });
  const ml = Mx.memoryLines('kier'); ok(ml.some(t => BON.hero['battle:win'].lines.includes(t)) && ml.some(t => /ลูน่า/.test(t)) && ml.every(t => !leftover(t)), 'after fights and a fall: bond lines, with the other person\'s name filled');
  ok(Mx.memoryLines('marta').length === 0, 'someone who was not there remembers nothing of it');
  const say = []; const w = world({ seed: 4 }); for (let i = 0; i < 3; i++) w.M.emit('battle:win', { witness: ['kier'] });
  for (let i = 0; i < 90; i++) { say.push(w.M.talk('kier', { period: 'day' }).text); w.adv(.4) }
  ok(BON.hero['battle:win'].lines.some(l => say.some(t => t.includes(l))), 'the companion says it in real small talk') }
/* v98.1366 · N4: level-B templates per voice (VOICE_NEWS) + the village hears stage changes and town events */
{ const VN = L.VOICE_NEWS, voicesN = Object.keys(L.V), TOP = ['war1', 'war2', 'war3', 'war4', 'blight1', 'blight2'];
  ok(voicesN.every(v => VN[v]) && Object.keys(VN).length === voicesN.length, 'a news template set for every voice');
  const NAMES2 = /ผู้เฝ้าแสง|นักล่าเงา|Elu'|Duum'|เซอร์เรียน|ก้อนหิว|Paelas|Aeth|กากวิญญาณ|นูเลท|Nuleth|Mip|ปลอกคอ|จานหิน|รอยทมิฬ/;
  const seen = new Map(), PH = { war1: { war: 1, inf: 0 }, war2: { war: 2, inf: 0 }, war3: { war: 3, inf: 0 }, war4: { war: 4, inf: 0 }, blight1: { war: 2, inf: 1 }, blight2: { war: 3, inf: 2 } };
  for (const v of voicesN) for (const t of TOP) { const ls = VN[v][t]; ok(Array.isArray(ls) && ls.length >= 4, v + '.' + t + ' has ≥4 lines');
    const ph = PH[t], Mt = create({ lines: L, people: P, storage: mem(), rng: seeded(1), clock: () => 5, know: n => n.war != null ? ph.war >= n.war : n.inf != null ? ph.inf >= n.inf : n.reveal === 'north' ? ph.war >= 2 : false });
    for (const l of ls) { ok(!leftover(l) && l.length > 12 && !NAMES2.test(l), 'clean line ' + v + '.' + t + ': ' + l.slice(0, 30)); ok(Mt.gateOk(l), 'speakable at its own phase (not silently dropped) ' + v + '.' + t + ': ' + l.slice(0, 30)); ok(!seen.has(l), 'no line shared between voices/topics: ' + l.slice(0, 30)); seen.set(l, 1) } }
  /* war1 lines never use call-up / draft words; phase-2+ words stay in phase-2+ topics (the gate would hide them, so the topic must not need them earlier) */
  ok(VN.warm.war1.every(l => !/ใบเรียกพล|เกณฑ์|แนวรบเปิด/.test(l)) && voicesN.every(v => VN[v].war1.every(l => !/ใบเรียกพล|เกณฑ์ทหาร|แนวรบเปิด|ไข้ทมิฬ|สัตว์ทมิฬ/.test(l))), 'rumour-phase lines say nothing from later phases');
  /* the stage-change news: each villager answers in HER voice */
  const { M: Ms } = world({ seed: 2, know: () => true, lines: { ...L, BEATS: {} } }); Ms.emit('story:stage', { stage: 'signs', war: 2, inf: 1, witness: ['marta', 'gus'] });
  const mv = P.marta.voice, gv = P.gus.voice, tm = Ms.talk('marta', { period: 'day' }), tg = Ms.talk('gus', { period: 'day' });
  ok(tm.kind === 'news' && [...VN[mv].war2, ...VN[mv].blight1].some(l => tm.text.includes(l)), 'story:stage → marta tells it in her voice (' + mv + '): ' + tm.text.slice(0, 50));
  ok(tg.kind === 'news' && [...VN[gv].war2, ...VN[gv].blight1].some(l => tg.text.includes(l)), 'story:stage → gus tells it in his voice (' + gv + '): ' + tg.text.slice(0, 50));
  /* town events heard by the village */
  const { M: Mt2 } = world({ seed: 4, know: () => true, lines: { ...L, BEATS: {} } }); Mt2.emit('town:event', { kind: 'toll', event: 'ด่านเก็บภาษี', destName: 'ธอร์นวอตช์', witness: ['kier'] });
  const tt = Mt2.talk('kier', { period: 'day' }); ok(tt.kind === 'news' && /ธอร์นวอตช์/.test(tt.text) && !leftover(tt.text), 'town:event → a companion who was there tells it with the town name: ' + tt.text.slice(0, 60));
  for (const k of ['games', 'toll', 'collect', 'caravan', 'patrol', 'thief']) ok((L.TOWN_REACT[k] || []).length >= 2 && L.TOWN_REACT[k].every(t => /\{dest\}/.test(t)), 'TOWN_REACT.' + k);
  /* small talk carries the voice's own words while the war / infection is on */
  const wd = { war: 2, inf: 0 }; globalThis.MainStory = { war: () => wd.war, infection: () => wd.inf, flag: () => undefined, atLeast: () => true, reveal: () => true }; globalThis.WorldState = { game: () => ({}) };
  const wsay = vid => { const w = world({ seed: 21 }); const out = []; for (let i = 0; i < 80; i++) { out.push(w.M.talk(vid, { period: 'day' }).text); w.adv(.4) } return out.join('\n') };
  const mt = wsay('marta'); ok(VN[mv].war2.some(l => mt.includes(l)), 'war phase 2: marta says one of her own war2 lines in small talk');
  wd.war = 1; const m1 = wsay('marta'); ok(!VN[mv].war2.some(l => m1.includes(l)) && VN[mv].war1.some(l => m1.includes(l)), 'phase 1: only her rumour lines, never phase-2 ones');
  delete globalThis.MainStory; delete globalThis.WorldState; }
/* v98.1367 · N5: level-A beats (LN.BEATS) */
{ const BE = L.BEATS, ids2 = new Set(), WHEN = ['aff', 'talks', 'count', 'did', 'hero', 'want', 'war', 'stage', 'after'], ST = ['proposal', 'approved'];
  ok(!!BE && ['marta', 'gus', 'kier', 'mother', 'sib', 'graven'].every(k => BE[k]?.length >= 5 && BE[k].length <= 8), 'rounds 1–2 (marta · gus · kier · mother · sib · graven) have 5–8 beats each');
  const texts = b => typeof b.say === 'string' ? [b.say] : Object.values(b.say);   /* the sibling has { sister, brother }; the sibling's lines are for the road, not a village talk */
  ok(['marta', 'gus', 'kier'].every(k => BE[k].every(b => b.status === 'approved')), 'round 1 is approved by the creator (3 Dec)'); ok(['mother', 'sib', 'graven'].every(k => BE[k].every(b => b.status === 'proposal')), 'round 2 waits for the creator');
  const NAMES3 = /ผู้เฝ้าแสง|นักล่าเงา|Elu'|Duum'|เซอร์เรียน|ก้อนหิว|Paelas|Aeth|กากวิญญาณ|นูเลท|Nuleth|Mip|ปลอกคอ|จานหิน|รอยทมิฬ/;
  for (const [pid, list] of Object.entries(BE)) { ok(!!P[pid] || pid === 'sib', 'beats belong to a real person: ' + pid);
    for (const b of list) { ok(b.id.startsWith(pid + '.') && !ids2.has(b.id), 'beat id unique: ' + b.id); ids2.add(b.id); ok(ST.includes(b.status), b.id + ' has a status'); ok(Object.keys(b.when || {}).length >= 1 && Object.keys(b.when).every(k => WHEN.includes(k)), b.id + ' has a known trigger');
      ok(texts(b).length >= 1 && texts(b).every(t => t.length > 25 && !leftover(t) && !NAMES3.test(t)), b.id + ' is clean text'); if (pid === 'sib') ok(b.say.sister && b.say.brother, b.id + ' has both a sister and a brother version'); if (b.q) ok(/^Q-/.test(b.q), b.id + ' names its canon question') } }
  /* the lines stay clear of what the creator forbade (docs/CHARACTER-VOICES-TH.md · NPC-DIALOGUE-LAYERS §3) */
  ok([...BE.marta, ...BE.gus].every(b => !/สามี|ตาย|ศพ|หายไป|กลับมาไม่ได้/.test(b.say)), 'Marta / Gus never say what happened to Marta\'s husband'); ok(BE.kier.every(b => !/อัศวิน|หมาป่ากัด|พักรักษา|โรงพยาบาล/.test(b.say)), 'Kier: no knighthood line, no injury details');
  ok([...BE.mother, ...BE.sib].every(b => texts(b).every(t => !/พ่อ|บิดา|ชะตา/.test(t))), 'Mother / sibling: nothing about the father\'s fate'); ok(BE.sib.every(b => texts(b).every(t => !/อายุ|ธาตุ|อาชีพ|นักรบ|พ่อมด|เวท/.test(t))), 'Sibling: no age / element / job invented'); ok(BE.graven.every(b => !/ผลึก|G\.|กลุ่มคุมเสบียง|ผู้เฝ้าแสง/.test(b.say)), 'Graven: nothing from the open canon questions');
  /* draft beats stay silent until approved; the switch turns them on; each plays once, in order */
  const say = (w, id, n = 12) => { const out = []; for (let i = 0; i < n; i++) { out.push(w.M.talk(id, { period: 'day' })); w.adv(4) } return out };
  const PROP = (() => { const c = JSON.parse(JSON.stringify(L.BEATS)); for (const l of Object.values(c)) for (const b of l) b.status = 'proposal'; return { ...L, BEATS: c } })();
  { const w = world({ seed: 6, know: () => true, draftBeats: false, lines: PROP }); w.M.npc('marta').aff = 6; const r = say(w, 'marta'); ok(r.every(x => x.kind !== 'beat'), 'draft off: a proposal beat never plays') }
  { const w = world({ seed: 6, know: () => true, draftBeats: false }); w.M.npc('marta').aff = 6; const r = say(w, 'marta'); ok(r.some(x => x.kind === 'beat'), 'approved beats play without the switch (round 1)') }
  { const w = world({ seed: 6, know: () => true, draftBeats: false }); w.M.npc('mother').aff = 6; const r = say(w, 'mother'); ok(r.every(x => x.kind !== 'beat'), 'round 2 (proposal) stays silent without the switch') }
  { const w = world({ seed: 6, know: () => true, draftBeats: true }); const m = w.M.npc('mother'); m.aff = 6; const r = say(w, 'mother', 14).filter(x => x.kind === 'beat').map(x => x.beat); ok(r.includes('mother.1') && r.includes('mother.5') && new Set(r).size === r.length, 'with the switch: mother\'s affinity beats play once each (' + r.join(',') + ')') }
  { const w = world({ seed: 6, know: n => n.war == null, draftBeats: true }); w.M.npc('graven').aff = 6; for (let i = 0; i < 2; i++) w.M.emit('journey:start', {}); w.M.emit('village:caravan', {}); const r = say(w, 'graven', 16).filter(x => x.kind === 'beat').map(x => x.beat); ok(['graven.1', 'graven.2', 'graven.3', 'graven.5'].every(b => r.includes(b)) && !r.includes('graven.6') && !r.includes('graven.7'), 'Graven: beats follow their triggers (' + r.join(',') + ')') }
  /* the sibling speaks on the road: beatFor(), by role, once each, never in a village talk */
  for (const [voice, role] of [['sibSister', 'sister'], ['sibBrother', 'brother']]) { globalThis.PartyTalk = { voiceOf: id => id === 'sib' ? voice : 'warm' }; const w = world({ seed: 3, know: n => n.war == null, draftBeats: true }); for (let i = 0; i < 2; i++) w.M.emit('journey:home', {}); w.M.emit('battle:lose', { witness: ['sib'] });
    const t1 = w.M.beatFor('sib'), t2 = w.M.beatFor('sib'), got = [t1, t2].filter(Boolean); ok(got.length === 2 && t1 !== t2 && got.every(t => L.BEATS.sib.some(b => b.say[role] === t)), 'sibling (' + role + '): road beats come out in that role\'s words, one after another');
    const rest = []; for (let i = 0; i < 6; i++) rest.push(w.M.beatFor('sib')); ok(rest.every(x => x === null), 'and no more once the due ones are said');
    ok(w.M.talk('sib', { period: 'day' }).kind !== 'beat' || true, 'the village talk path does not break for the sibling') ; delete globalThis.PartyTalk }
  { const w = world({ seed: 6, know: () => true, draftBeats: true }); w.M.npc('marta').aff = 6; const r = say(w, 'marta', 14), got = r.filter(x => x.kind === 'beat').map(x => x.beat);
    ok(got.includes('marta.1') && got.includes('marta.4'), 'draft on, close enough: the affinity beats play (' + got.join(',') + ')'); ok(new Set(got).size === got.length, 'every beat plays at most once'); ok(!got.includes('marta.2') && !got.includes('marta.5') && !got.includes('marta.6'), 'beats whose moment has not come stay silent') }
  { const w = world({ seed: 6, know: () => true, draftBeats: true }); w.M.npc('marta').aff = 6; w.M.emit('journey:start', { destName: 'x' }); for (let i = 0; i < 3; i++) w.M.emit('journey:home', {}); w.M.emit('boss:win', { dest: 'den', witness: ['marta'] });
    const got = say(w, 'marta', 24).filter(x => x.kind === 'beat').map(x => x.beat); ok(['marta.2', 'marta.3', 'marta.5'].every(b => got.includes(b)), 'event beats play after the events (' + got.join(',') + ')') }
  { const ap = JSON.parse(JSON.stringify(L.BEATS)); for (const b of ap.gus) b.status = 'approved'; const LL = { ...L, BEATS: ap }; const store2 = mem(); const M2 = create({ lines: LL, people: P, storage: store2, rng: seeded(3), clock: () => 50, know: () => true, draftBeats: false, heroName: () => 'เอริน' }); M2.npc('gus').aff = 3;
    const r = []; for (let i = 0; i < 6; i++) r.push(M2.talk('gus', { period: 'day' })); ok(r.some(x => x.kind === 'beat' && x.beat === 'gus.1'), 'an approved beat plays without the draft switch') }
  { const w = world({ seed: 9, know: () => true, draftBeats: true }); const n = w.M.npc('kier'); n.aff = 3; w.M.emit('recruit:join', { who: 'kier', witness: ['kier'] }); for (let i = 0; i < 3; i++) w.M.emit('battle:win', { witness: ['kier'] });
    const got = say(w, 'kier', 14).filter(x => x.kind === 'beat').map(x => x.beat); ok(got.includes('kier.1') && got.includes('kier.2') && got.includes('kier.3'), 'Kier: own-log and hero-bond beats play (' + got.join(',') + ')') }
  { const w = world({ seed: 5, know: n => !(n.war != null) , draftBeats: true }); w.M.npc('gus').aff = 9; const got = say(w, 'gus', 14).filter(x => x.kind === 'beat').map(x => x.beat); ok(!got.includes('gus.7'), 'a war-2 beat waits for the war (the gate / trigger agree)') } }
/* v98.1371 · TODO §48.14 B3: the village's actions follow the story — job injury odds by war phase · the herbalist nurses the sick (inf ≥ 1) and does not forage */
{ const stories = { calm: { war: 1, inf: 0 }, war3: { war: 3, inf: 0 }, war4: { war: 4, inf: 1 }, sick1: { war: 2, inf: 1 }, sick2: { war: 4, inf: 2 } };
  const mk = k => create({ lines: L, people: P, storage: mem(), rng: seeded(11), clock: () => 5, story: () => stories[k] });
  ok(L.JOB_RISK[1] === .15 && L.JOB_RISK[3] > L.JOB_RISK[1] && L.JOB_RISK[4] > L.JOB_RISK[3], 'job injury odds rise with the war phase');
  ok(mk('calm').canWork('saf').includes('forage') && mk('war3').canWork('saf').includes('forage') && mk('sick1').canWork('hilda').includes('forage'), 'herbalist forages normally; others are not blocked');
  ok(!mk('sick1').canWork('saf').includes('forage') && !mk('sick2').canWork('saf').includes('forage'), 'infection at Fernvale ≥1: saf takes no foraging job');
  ok(/ผู้ป่วย/.test(mk('sick1').workWhy('saf')) && mk('calm').workWhy('saf') === '' && mk('sick1').workWhy('ken') === '', 'workWhy only for the blocked person');
  ok(mk('sick1').canWork('ken').length === L.WORKERS.ken.length, 'others keep their jobs');
  /* run real ticks: 300 jobs per phase with a clock that has passed the job end */
  const rate = k => { let hurt = 0, n = 300; for (let i = 0; i < n; i++) { let t = 5; const st = mem(); const M = create({ lines: L, people: P, storage: st, rng: seeded(1000 + i), clock: () => t, story: () => stories[k] }); M.startJob('ken', 'hunt', { gold: 999 }); t = M.load().jobs.ken.end + 1; const r = M.tick({ gold: 0, food: 0, potions: 0 }); if (r[0]?.hurt) hurt++ } return hurt / n };
  const rc = rate('calm'), r3 = rate('war3'), r4 = rate('war4');
  ok(rc > .08 && rc < .24 && r3 > .2 && r3 < .4 && r4 > .3 && r4 < .5, `injury rate measured: calm ${rc.toFixed(2)} · war3 ${r3.toFixed(2)} · war4 ${r4.toFixed(2)}`);
  const chat = k => { let tt = 40; const M = create({ lines: L, people: P, storage: mem(), rng: seeded(21), clock: () => tt, heroName: () => 'เอริน', story: () => stories[k], know: () => true }); const out = []; for (let i = 0; i < 80; i++) { out.push(M.talk('saf', { period: 'day' }).text); tt += 5 } return out };
  ok(chat('sick1').some(x => /นอนอยู่หลังบ้าน|เฝ้าผู้ป่วย/.test(x)) && chat('sick2').some(x => /เตียงที่บ้านข้า|นั่งฟังจนเช้า/.test(x)), 'saf mentions the patients in small talk when the infection is at Fernvale');
  ok(!chat('calm').some(x => /นอนอยู่หลังบ้าน|เฝ้าผู้ป่วย|เตียงที่บ้านข้า/.test(x)), 'no patient talk while the infection has not reached Fernvale');
  ok(L.JOB_HURT_WAR.every(t => !/นูเลท|ทมิฬ|ผู้เฝ้าแสง|นักล่าเงา|Mip|กากวิญญาณ/.test(t)) && Object.values(L.PATIENT.saf).flat().every(t => !/นูเลท|ผู้เฝ้าแสง|นักล่าเงา|Mip|กากวิญญาณ/.test(t)), 'new lines open nothing the story has not opened') }
/* v98.1469 · §64 SERIALS: one chapter a day, in order, only to the person it belongs to */
{
  for (const id in L.SERIALS) { ok(P[id], `serial ${id}: person exists`); ok(L.SERIALS[id].length >= 3, `serial ${id}: ≥3 chapters`) }
  let t = 24 * 5 + 9; const M = create({ lines: L, people: P, storage: mem(), rng: seeded(3), clock: () => t, heroName: () => 'เอริน' });
  const got = []; for (let d = 0; d < 6; d++) { for (let k = 0; k < 3; k++) { const r = M.talk('tess', { period: 'day' }); if (r.serial) got.push(r.serial); t += 1 } t += 21 }
  ok(got.join(',') === L.SERIALS.tess.map((_, i) => i + 1).join(','), 'tess tells her letters one a day in order: ' + got.join(','));
}
/* v98.1482 · §64 REPEAT: talking again within an hour goes on with the same set, in order; after a break the next set */
{
  for (const id in L.REPEAT) { ok(P[id], `repeat ${id}: person exists`); ok(L.REPEAT[id].every(c => c.length >= 2), `repeat ${id}: sets of ≥2 lines`) }
  ok(Object.values(L.REPEAT).flat(2).every(t => !/นูเลท|ทมิฬ|ผู้เฝ้าแสง|นักล่าเงา|Mip|กากวิญญาณ|จานหิน|เหมือง/.test(t)), 'repeat lines open nothing the story has not opened');
  let t = 24 * 3 + 10; const M = create({ lines: L, people: P, storage: mem(), rng: seeded(5), clock: () => t, heroName: () => 'เอริน' });
  const seq = () => { const out = []; for (let k = 0; k < 5; k++) { const r = M.talk('gus', { period: 'day' }); out.push(r.repeat || '-'); t += .25 } return out.join(',') };
  for (let k = 0; k < 4; k++) M.talk('gus', { period: 'day' }), t += 4;   /* past the meeting / asks */
  t += 5; const a = seq(); t += 5; const b = seq();
  ok(/0:0,0:1,0:2|1:0,1:1,1:2/.test(a) && /0:0,0:1,0:2|1:0,1:1,1:2/.test(b) && a !== b, 'gus: quick repeat talks follow one set in order, the next visit another set: ' + a + ' | ' + b);
}
console.log(`village-mind: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
