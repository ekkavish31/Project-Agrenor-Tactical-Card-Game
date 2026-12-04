/* node tools/audit-quests.cjs [--write] [--step <id>] [--check] [--write-baseline] [--no-tests] [--e2e] — Master Audit ข้อ 1ช "เควส" (ผูกข้อ 4 เล่นจริง · ข้อ 5 ทางตัน)
   skill .claude/skills/quest-authoring · TODO HANDOFF H4. REPORT ONLY — never edits a step, a line, a flag or game code.
   Two quest systems:
     P · the prologue  js/story-quests.js STEPS (Story.steps) — read as data (it needs the full page to run; the run itself is e2e: tools/e2e-quest-recursion.cjs)
     M · the main story js/main-quests.js STEPS — PLAYED step by step on a stub save with the real modules (as tools/test-main-quests.cjs): lose first, then win,
         for both leads (brother / sister), recording flags, lines, scenes, fights and rewards.
   The 12 gates (TODO HANDOFF H4):
     1 passed by play (walk · talk · explore · fight · craft), not by a button alone — and no old town button still passes it (OWNED · js/story-cast.js services)
     2 no dead end: the person to talk to is really there — prologue `talk:` × VillageLife.P[..].sched (every claim of the hint "X อยู่ที่ Y ช่วง Z" against the schedule) ·
       main `who` lives in the step's town from that stage (StoryCast.CAST town / from)
     3 the place exists: prologue places in the village layout (js/village-layout-v67.js) · main station `at:` in the town's walk map (js/town-walk-maps.js)
     4 the town can be entered at the step's stage (js/world-map.js:901–902 gates) and is on the world map
     5 a lost fight keeps the step (prologue: the flag is written only in the win branch · main: played lose → 'lost' and the same step is current)
     6 reload / old saves: prologue save positions of every older version map to a real step (migrate) · main: a save whose flags are already written skips the step
     7 title / goal / hint are Thai, no raw id, and the hint tells the truth (place · hour · town name · station name) · intro / outro scenes exist
     8 the flags a main step writes are read by the endings / milestones / lines (not only by the quest itself)
     9 rewards (what the step gives — reported, not judged)
    10 both leads: no hard-coded sibling word in the step text, the nudge or the lines that are the same for both leads
    11 no speaking ahead: step text and scene lines pass the knowledge gate (VillageMind.gateOk) at the step's stage
    12 the person the step names (`talk` / `who` / a name in the text) is tier 1–2 (tools/lib/npc-tier.cjs · skill npc-authoring)
   --step <id> → one step on the console · --write → docs/audit/QUESTS-AUDIT-TH.md · --check / --write-baseline → tools/lib/audit-baseline.cjs */
'use strict';
global.window = global; global.self = global;
global.document = { readyState: 'loading', body: { classList: { contains: () => false } }, addEventListener() { }, querySelector: () => null, getElementById: () => null };
const fs = require('fs'), path = require('path'), cp = require('child_process'), ROOT = path.join(__dirname, '..'), J = f => require('../js/' + f);
const argv = process.argv, ONLY = argv.includes('--step') ? argv[argv.indexOf('--step') + 1] : null;
let LEAD = 'male'; global.HeroVariant = { get: () => LEAD };
J('village-life.js'); J('village-lines.js'); global.Titles = J('titles.js'); const M = global.MainStory = J('main-story.js');
let REPS = []; global.Factions = { add: (id, n, why) => REPS.push([id, n, why]), priceMult: () => 1, rep: () => 0, tier: () => null };
const ST = global.Settlements = J('settlements.js'); global.StoryWorld = J('story-world.js'); const E = global.Endings = J('endings.js'); const SC = global.StoryCast = J('story-cast.js');
const Q = J('main-quests.js'); J('adventure-data.js'); J('town-services.js'); J('world-norchorthal.js'); J('world-scale.js'); J('world-gen.js');
const TW = J('town-walk-maps.js'); J('dialogue-backdrops.js'); J('story-data.js'); J('story-quests.js');
const { create: mindCreate } = J('village-mind.js');
const GG = globalThis, TS = GG.TownServices, WG = GG.WorldGen, L = GG.VillageLines, LIFE = GG.VillageLife, P = LIFE.P, STORY = GG.Story, SD = GG.STORY_DATA;
const TIER = require('./lib/npc-tier.cjs')(), XS = require('./lib/crossroads-sim.cjs');
global.Factions = { add: (id, n, why) => REPS.push([id, n, why]), priceMult: () => 1, rep: () => 0, tier: () => null };
const arr = x => Array.isArray(x) ? x : x ? [x] : [];
const md = (s, n = 110) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ').slice(0, n);
const SRC = {}; const srcOf = f => SRC[f] ||= fs.readFileSync(path.join(ROOT, f.includes('/') ? f : 'js/' + f), 'utf8').split('\n');
const atLine = (f, s) => { const ls = srcOf(f); for (let i = 0; i < ls.length; i++) if (ls[i].includes(s)) return (f.includes('/') ? f : 'js/' + f) + ':' + (i + 1); return f.includes('/') ? f : 'js/' + f };
function srcOfJs(f) { return fs.readFileSync(path.join(ROOT, 'js', f), 'utf8').split('\n') }
const BAD_TEXT = /\{[a-z]+\}|undefined|null|NaN|\[object|(^|[^A-Za-z'’])[a-z]{3,}/;
const OK_LATIN = /Duum'Lorien|Elu'Mierwaa|Xyriel|Mip|HP|EXP|ATK|CT|Lv\.|Esc/g;   /* names / UI words written in latin on purpose */
/* the scene placeholders the cutscene player fills (js/story-fx.js fill0 / fill1 — read from the source, so a new one is known at once) + {name} of the village lines */
const FILLED = new Set(['name', ...srcOfJs('story-fx.js').filter(l => /^const fill[01]=/.test(l)).flatMap(l => [...l.matchAll(/\\\{(\w+)\\\}/g)].map(m => m[1]))]);
const badText = t => BAD_TEXT.test(String(t ?? '').replace(/\{(\w+)\}/g, (m, k) => FILLED.has(k) ? '' : m).replace(OK_LATIN, ''));
const SIB_WORD = /(น้องสาว|พี่ชาย|น้องชาย|พี่สาว)/;

/* ---------- world state + the knowledge gate (as tools/audit-crossroads.cjs) ---------- */
const STAGES = M.STAGES.map(s => s.id), idx = s => STAGES.indexOf(s), stageErr = [];
const fresh = () => ({ day: 3, hp: 60, village: { coins: 0, bag: {}, materials: {}, character: { level: 1, xp: 0 }, story: { mode: 'done' }, heroName: 'เอรา' } });
const gAt = (stage, flags = {}) => { const g = fresh(); if (stage === 'intro') g.village.story.mode = 'active'; try { M.check(g); if (stage !== 'intro') M.advanceTo(g, stage, { silent: true }) } catch (e) { stageErr.push(stage + ': ' + e.message) } for (const [k, v] of Object.entries(flags)) M.set(g, k, v); return g };
let G = gAt('free'), GTOWNS = ['fernvale'];
global.WorldState = { game: () => G, heroName: () => 'เอรา', period: () => 'day', now: () => ({ day: G.day || 3, hour: 10 }) };
const mem = () => { const d = {}; return { getItem: k => d[k] ?? null, setItem: (k, v) => { d[k] = String(v) } } };
const knowX = need => { const g = G; if (!need) return false; try { const told = !!M.flag(g, 'ending'); if (need.stage) return !!M.atLeast(g, need.stage); if (need.reveal) return told || !!M.reveal(g, need.reveal); if (need.flag) return !!M.flag(g, need.flag); if (need.war != null) return told || (M.war(g) || 0) >= need.war; if (need.inf != null) return told || Math.max(...GTOWNS.map(t => M.infection(g, t) || 0)) >= need.inf } catch (e) { } return false };
const MIND = mindCreate({ lines: L, people: P, storage: mem(), rng: () => .5, clock: () => 100, heroName: () => 'เอรา', draftBeats: false, know: knowX });
const gateOkAt = (g, t, towns = ['fernvale']) => { const keep = G, kt = GTOWNS; G = g; GTOWNS = towns; try { return MIND.gateOk(t) } catch (e) { return true } finally { G = keep; GTOWNS = kt } };
const gateWhy = t => (L.GATES || []).filter(gt => gt.re.test(String(t))).map(gt => gt.id).join(',');
const warOf = g => { try { return M.war(g) || 0 } catch (e) { return 0 } };
const gateOf = (id, g) => { const s = ST.SETTLEMENTS[id]; if (!s) return ''; const keep = G; G = g; try { if (s.enemyGate && warOf(g) >= 1) return 'ปิด (เมืองศัตรูระหว่างสงคราม · js/world-map.js:901)'; if (s.capital && !TS.capitalOpen()) return 'ปิด (นครหลวงจนจบบทนำ · js/world-map.js:902)'; return '' } finally { G = keep } };
const realW = []; for (const seed of [1, 12345]) { try { realW.push(WG.generate(seed)) } catch (e) { stageErr.push('WorldGen.generate ' + seed + ': ' + e.message) } }
const placed = t => t === 'fernvale' || realW.every(w => w.towns.some(x => x.id === t));
const nameOfTown = t => ST.SETTLEMENTS[t]?.name || WG.TOWNS.find(x => x.id === t)?.name || t;
const castOf = id => SC.CAST.find(c => c.id === id);
const nameOfId = id => castOf(id)?.n || P[id]?.name || (() => { const [t] = String(id).split('.'); const e = (ST.LOCALS?.[t] || []).find(x => ST.localId?.(t, x[0]) === id); return e ? e[0] + ' (' + nameOfTown(t) + ')' : id })();

/* ---------- who reads a flag (static, all js/ — as tools/audit-crossroads.cjs) ---------- */
const JS = fs.readdirSync(path.join(ROOT, 'js')).filter(f => f.endsWith('.js'));
const CAT = f => f === 'endings.js' ? 'จบ' : f === 'milestone-scenes.js' || f === 'main-story.js' ? 'หมุด' : /^(story-cast|village-lines|party-talk|village-mind|village-life|settlements)\.js$/.test(f) ? 'บท' : f === 'main-quests.js' ? 'เควส' : 'ระบบ';
const WRITE_BEFORE = /(setf|bump|\bset|\.set)\(\s*[\w.]+\s*,\s*$/;
const RD = {};
function readersOf(k) {
  if (RD[k]) return RD[k]; const out = [];
  for (const f of JS) { const ls = srcOf(f); for (let i = 0; i < ls.length; i++) { const ln = ls[i]; let hit = false, p = -1;
    while ((p = ln.indexOf("'" + k + "'", p + 1)) >= 0) if (!WRITE_BEFORE.test(ln.slice(Math.max(0, p - 40), p))) { hit = true; break }
    if (hit) out.push({ at: 'js/' + f + ':' + (i + 1), cat: CAT(f), f }) } }
  return RD[k] = out;
}

/* ---------- findings (also the --check baseline) ---------- */
const F = [];
const find = (sys, id, sev, gate, key, text, at) => F.push({ sys, id, sev, gate, key: 'g' + gate + ':' + sys + ':' + id + ':' + key, text, at });

/* ================= P · the prologue (static) ================= */
const PSTEPS = STORY.steps, LAYOUT = srcOf('village-layout-v67.js').join('\n');
/* the village's own places (js/village-core.js PLACES: home · forge · market · guild — always in the village scene) + the layout's places and houses (js/village-layout-v67.js) */
const CORE_PLACES = new Set([...(srcOf('village-core.js').find(l => /^const PLACES=\{/.test(l)) || '').matchAll(/(\w+):\{name:'/g)].map(m => m[1]));
const placeIn = id => CORE_PLACES.has(id) || LAYOUT.includes('"' + id + '": {') || LAYOUT.includes('"id": "' + id + '"');
const placeAt = (id, h) => { for (const [a, b, pl] of P[id]?.sched || []) if (h >= a && h < b) return pl; return null };
const HOURS = id => { const o = []; for (const [a, b, pl] of P[id]?.sched || []) o.push(PLACE_TH[pl] || pl) ; return o };
const PLACE_TH = { home: 'บ้าน', market: 'ตลาด', square: 'ลานกลาง', inn: 'โรงแรม', forge: 'โรงตีเหล็ก', healer: 'ร้านยา', shop: 'ร้านค้า', guild: 'กิลด์', temple: 'วัด' };
const schedTxt = id => (P[id]?.sched || []).map(([a, b, pl]) => (PLACE_TH[pl] || pl) + ' ' + a + '–' + b).join(' · ');
/* how a step is passed: what its check() waits for (js/story-quests.js) */
const HOW = [[/d\.talked/, 'คุย'], [/d\.got/, 'เดินไปแตะของในหมู่บ้าน'], [/d\.built/, 'ซ่อม (แตะแผง)'], [/d\.judged/, 'แบกไปแท่นประกวด'], [/d\.ate/, 'ใช้ของจากสมุดผนึก'], [/d\.welcomed/, 'เดินเข้าบ้าน (ฉากกับแม่)'],
  [/chestCount/, 'ฝากของในหีบ'], [/deckHas/, 'จัดสำรับ'], [/G\(\)\.day>d\.day/, 'นอนที่เตียง'], [/battles/, 'ออกนอกหมู่บ้าน + ชนะศึก'], [/onWorld/, 'เดินทางกลับหมู่บ้าน'], [/d\.n\|\|0\)>=3/, 'ทำของที่ทั่ง'],
  [/kind==='sword'/, 'ตีดาบ (เตา · ทั่ง · ถัง)'], [/inventory/, 'ตีอาวุธ (เตา · ทั่ง · ถัง)'], [/partySize/, 'ชวนเพื่อนเข้าทีม'], [/d\.sales/, 'ขายของ'], [/d\.won/, 'สู้ (ปุ่มเริ่มศึก)'], [/potionCount/, 'ซื้อยา'],
  [/mats\(\)\.food/, 'ซื้อเสบียง'], [/kills/, 'ล้มศัตรูบนแผนที่โลก 3 ตัว'], [/Injury/, 'รับเข้าห้องผู้ป่วย']];
const howOf = s => { const c = String(s.check || ''); const h = HOW.find(([re]) => re.test(c)); return h ? h[1] : null };
/* ---- the hint's claims "X อยู่ที่ Y ช่วง Z" → checked against the schedule ---- */
const TH_NUM = { 'สิบเอ็ด': 11, 'หนึ่ง': 1, 'สอง': 2, 'สาม': 3, 'สี่': 4, 'ห้า': 5, 'หก': 6, 'เจ็ด': 7, 'แปด': 8, 'เก้า': 9, 'สิบ': 10 }, NUMW = '(\\d+|สิบเอ็ด|หนึ่ง|สอง|สาม|สี่|ห้า|หก|เจ็ด|แปด|เก้า|สิบ)';
const num = s => /^\d+$/.test(s) ? +s : TH_NUM[s];
const POINT = [[new RegExp(NUMW + '\\s*โมงเช้า'), m => num(m[1])], [new RegExp(NUMW + '\\s*โมงเย็น'), m => num(m[1]) + 12], [new RegExp('บ่าย\\s*' + NUMW + '(\\s*โมง)?'), m => num(m[1]) + 12],
  [new RegExp(NUMW + '\\s*ทุ่ม'), m => num(m[1]) + 18], [/เที่ยงคืน/, () => 24], [/เที่ยง/, () => 12]];
/* a period word = the hours the game means by it (เช้า from 8: the day starts at 8:00 · js/core.js fresh minutes 480) */
const PERIOD = [[/ทั้งวัน/, [8, 18]], [/หัวค่ำ/, [17, 20]], [/กลางคืน/, [20, 24]], [/(ช่วง|ตอน)?เช้า/, [8, 12]], [/(ช่วง|ตอน)?บ่าย/, [12, 17]], [/(ช่วง|ตอน)?เย็น/, [17, 19]]];
function timesIn(s) {
  const toks = []; let rest = s, off = 0;
  for (;;) { let best = null; for (const [re, f] of POINT) { const m = re.exec(rest); if (m && (!best || m.index < best.i || (m.index === best.i && m[0].length > best.len))) best = { i: m.index, len: m[0].length, pt: f(m) } }
    for (const [re, r] of PERIOD) { const m = re.exec(rest); if (m && (!best || m.index < best.i || (m.index === best.i && m[0].length > best.len))) best = { i: m.index, len: m[0].length, rg: r } }
    if (!best) break; toks.push({ ...best, at: off + best.i, between: rest.slice(0, best.i) }); off += best.i + best.len; rest = rest.slice(best.i + best.len) }
  const out = []; for (let i = 0; i < toks.length; i++) { const t = toks[i]; if (t.rg) { out.push(t.rg); continue } const n = toks[i + 1]; if (n && n.pt != null && /^\s*ถึง\s*$/.test(n.between)) { out.push([t.pt, n.pt]); i++ } else out.push([t.pt, t.pt + 1]) }
  return out;
}
const PLACE_W = [['ลานกลางหมู่บ้าน', 'square'], ['บ้านหมอยา', 'healer'], ['ร้านยา', 'healer'], ['ร้านค้า', 'shop'], ['โรงตีเหล็ก', 'forge'], ['โรงแรม', 'inn'], ['ตลาด', 'market'], ['กิลด์', 'guild'], ['ไร่', 'home'], ['บ้าน', 'home']];
const OWNER = { shop: 'vera', healer: 'saf', forge: 'gus' };   /* "ร้านค้าเปิด 7 โมงเช้า…" = the owner is behind the counter */
const PERSON_W = () => [['ผู้ใหญ่บ้าน', 'oren'], ...Object.entries(P).flatMap(([id, p]) => { const n = String(p.name || ''); return [...new Set([n, TIER.strip(n)])].filter(x => x && x.length >= 2).map(x => [x, id]) })].sort((a, b) => b[0].length - a[0].length);
const PW = PERSON_W();
function claimsOf(hint, talk) {
  const out = [];
  for (const clause of String(hint || '').split('·')) {
    let subj = null; const groups = []; let cur = null;
    for (const chunk of clause.trim().split(/\s+/)) {
      let c = chunk; const who = PW.find(([w]) => c.includes(w)); if (who) { subj = who[1]; c = c.split(who[0]).join(' ') }
      c = c.replace(/หมู่บ้าน(?!.*ลานกลาง)/g, m => c.includes('ลานกลางหมู่บ้าน') ? m : ' ');
      const pl = PLACE_W.find(([w]) => c.includes(w));
      if (!cur || (pl && cur.place)) { cur = { text: '', place: null, subj }; groups.push(cur) }
      if (pl && !cur.place) cur.place = pl[1]; if (who && !cur.subj) cur.subj = who[1]; cur.text += ' ' + c;
    }
    for (const gr of groups) { const s = gr.subj || subj || (gr.place && OWNER[gr.place] && /เปิด/.test(gr.text) ? OWNER[gr.place] : null) || talk; if (!s || !gr.place) continue;
      for (const [a, b] of timesIn(gr.text)) out.push({ who: s, place: gr.place, a, b, text: clause.trim() }) }
  }
  return out;
}
function judge(c) {
  const bad = [], runs = []; for (let h = c.a; h < c.b; h++) { const at = placeAt(c.who, h); if (at !== c.place) { bad.push(h); const w = PLACE_TH[at] || at || 'ไม่อยู่', last = runs[runs.length - 1]; if (last && last.w === w && last.b === h) last.b = h + 1; else runs.push({ w, a: h, b: h + 1 }) } }
  const seen = runs.map(x => x.w + ' ' + x.a + '–' + x.b);
  let more = ''; const after = placeAt(c.who, c.b), before = placeAt(c.who, c.a - 1); if (!bad.length && (after === c.place || before === c.place)) more = 'อยู่นานกว่าที่บอก (' + schedTxt(c.who) + ')';
  return { ok: !bad.length, bad, why: seen.join(', '), more };
}
const sceneIds = x => typeof x === 'function' ? [...String(x).matchAll(/'(\w+)'/g)].map(m => m[1]).filter(id => SD.SCENES[id] || /^[a-z]\w+$/i.test(id)) : x ? [x] : [];
const linesOf = id => (SD.SCENES[id]?.lines || []).map(l => typeof l.text === 'function' ? (() => { try { return l.text() } catch (e) { return '' } })() : l.text);
const PRO_ROWS = [], PGATE = {};
const pAt = s => atLine('story-quests.js', "id:'" + s.id + "'");
for (const s of PSTEPS) {
  if (ONLY && s.id !== ONLY) continue;
  const at = pAt(s), how = howOf(s), r = { s, at, how, talk: s.talk || null, who: [], claims: [], scenes: [], places: [] };
  /* gate 1 */
  const fight = /questBattle|startRaid/.test(String(s.onSpot || '') + (s.acts || []).map(a => String(a.run || '')).join(''));
  r.howTxt = (how || '?') + (fight && !/สู้/.test(how || '') ? ' + สู้' : '') + (s.spot ? ' (' + (s.spot.label || s.spot.kind) + ' ×' + (s.spot.n || 1) + ')' : '');
  if (!how) find('P', s.id, '⚠', 1, 'how', `อ่าน check() ไม่ออกว่าผ่านด้วยอะไร "${md(String(s.check), 80)}" — ตรวจเองว่าไม่ใช่ปุ่มล้วน`, at);
  const btn = (s.acts || []).filter(a => a.label !== 'เดินอัตโนมัติ'); for (const a of btn) if (!/startRaid|questBattle/.test(String(a.run))) find('P', s.id, '⚠', 1, 'btn:' + a.label, `มีปุ่ม "${a.label}" ในการ์ดเควส — ตรวจว่ากดแล้วไม่ผ่านขั้นเองโดยไม่ได้เล่น`, at);
  /* gate 2 / 12 · the people of the step */
  const tg = (() => { try { return typeof s.targets === 'function' ? s.targets({}) || {} : {} } catch (e) { return {} } })();
  const people = [...new Set([s.talk, ...(tg.npc || [])].filter(Boolean))];
  for (const id of people) {
    const p = P[id], t = TIER.tierOf(id); r.who.push({ id, name: p?.name || id, tier: t.tier, sched: schedTxt(id) });
    if (!p) { find('P', s.id, '✗', 2, 'npc:' + id, `คนที่ต้องคุย "${id}" ไม่มีใน VillageLife.P → ไม่มีตัวให้คลิก (ทางตัน)`, at); continue }
    if (!(p.sched || []).length) find('P', s.id, '✗', 2, 'sched:' + id, `${p.name} ไม่มีตารางเวลา (sched) → ◆ หาไม่เจอ`, at);
    for (const [, , pl] of p.sched || []) { const real = pl === 'home' ? LIFE.homeOf?.(p) || p.home : pl; if (real && !placeIn(real)) find('P', s.id, '✗', 3, 'schedplace:' + id + ':' + real, `${p.name} ไปที่ "${real}" ซึ่งไม่มีในผังหมู่บ้าน (js/village-layout-v67.js)`, at) }
    if (t.tier > 2) find('P', s.id, '⚠', 12, 'tier:' + id, `คนที่ขั้นให้ไปคุย ${p.name} เป็น${t.label} — ขั้นเควสต้องใช้คนระดับ 1–2 (skill npc-authoring §2ง)`, at);
  }
  for (const pl of arr(s.place)) { r.places.push(pl); if (!placeIn(pl)) find('P', s.id, '✗', 3, 'place:' + pl, `สถานที่ "${pl}" ไม่มีในผังหมู่บ้าน`, at) }
  /* gate 7 · text + the hint's claims */
  for (const [k, t] of [['title', s.title], ['goal', s.goal], ['hint', s.hint], ['chapter', s.chapter]]) if (t && badText(t)) find('P', s.id, '✗', 7, 'text:' + k, `${k} มีคำดิบ/อังกฤษ "${md(t, 90)}"`, at);
  for (const c of claimsOf(s.hint, s.talk)) { const j = judge(c); r.claims.push({ ...c, ...j });
    if (!j.ok) find('P', s.id, '⚠', 7, 'claim:' + c.who + ':' + c.place + ':' + c.a, `คำใบ้ "${md(c.text, 70)}" → บอกว่า${P[c.who]?.name || c.who}อยู่${PLACE_TH[c.place] || c.place} ${c.a}–${c.b} น. แต่ตารางจริง: ${j.why} (${schedTxt(c.who)}) · ◆ ยังพาไปถูกที่ (js/town-quest.js:30 อ่านตารางจริง) จึงไม่ใช่ทางตัน`, at) }
  for (const k of ['intro', 'outro']) for (const id of sceneIds(s[k])) { r.scenes.push(k + ':' + id); if (!SD.SCENES[id]) find('P', s.id, '✗', 7, 'scene:' + id, `${k} ชี้ฉาก "${id}" ที่ไม่มีใน STORY_DATA.SCENES`, at);
    else linesOf(id).forEach((t, n) => { if (badText(t)) find('P', s.id, '✗', 7, 'scenetext:' + id + ':' + n, `ฉาก ${id} บรรทัด ${n + 1} มีคำดิบ "${md(t, 80)}"`, atLine('story-data.js', id + ':')); if (SIB_WORD.test(t)) find('P', s.id, '⚠', 10, 'sibword:' + id + ':' + n, `ฉาก ${id} บรรทัด ${n + 1} มีคำ "${SIB_WORD.exec(t)[1]}" ตายตัว — ผิดฝั่งเมื่อสลับผู้นำ`, atLine('story-data.js', id + ':')) }) }
  /* gate 10 · the step text */
  for (const [k, t] of [['goal', s.goal], ['hint', s.hint], ['title', s.title]]) if (SIB_WORD.test(t || '')) find('P', s.id, '⚠', 10, 'sibword:' + k, `${k} มีคำ "${SIB_WORD.exec(t)[1]}" ตายตัว`, at);
  /* gate 11 · knowledge gate at the prologue stage */
  const g0 = gAt('intro');
  for (const [k, t] of [['title', s.title], ['goal', s.goal], ['hint', s.hint], ...r.scenes.flatMap(x => linesOf(x.split(':')[1]).map((t, n) => [x + '#' + (n + 1), t]))]) if (t && !gateOkAt(g0, t)) {
    const why = gateWhy(t) || '?'; (PGATE[why] ||= []).push({ id: s.id, k, t, at }) }
  r.reward = s.reward ? md(String(s.reward).replace(/\s+/g, ' ').match(/addCoins\(\d+\)|potion|giveSibSword|kierInjured|leaveTemp|markTemp|toast\('[^']{0,40}/g)?.filter((x, i, a) => a.indexOf(x) === i).join(' ') || 'มี', 90) : '';
  PRO_ROWS.push(r);
}
/* gate 11 · one finding per knowledge gate (the prologue IS where the plate comes from — js/village-lines.js GATES plate keeps villagers quiet until free play) */
for (const [why, hits] of Object.entries(PGATE)) { const plate = /plate/.test(why);
  find('P', 'gate-' + why, '⚠', 11, 'gate:' + why, `${hits.length} ข้อความในบทนำไม่ผ่านตัวกรองความรู้ช่วงบทนำ (GATES ${why}) — ${[...new Set(hits.map(h => h.id + ':' + h.k))].slice(0, 12).join(', ')} · ตัวอย่าง "${md(hits[0].t, 60)}"${plate ? ' — บทนำเป็นที่มาของจานหินเอง ตัวกรอง plate มีไว้ให้ชาวบ้านไม่พูดก่อนเล่นอิสระ (ตัวกรอง plate รอ lore · retcon วัตถุหินค้างใน docs/lore/GAME-LORE-REVISION-BRIEF.md) → ผู้สร้างตัดสิน ไม่แก้เอง' : ''}`, hits[0].at) }
/* gate 5 · a lost fight keeps the step — the flag the check() reads is written only when the fight is won */
const LOSE = [['goats', /if\(r==='win'\)\{d\.got=2/], ['pumpkin', /if\(r==='win'\)\{d\.got=3/], ['raid', /if\(r\.outcome==='win'\)\{v\.battles=\(v\.battles\|\|0\)\+1;v\.kills=\(v\.kills\|\|0\)\+\(r\.kills\|\|0\);d\.won=true/]];
const LOSE_ROWS = [];
for (const [id, re] of LOSE) { if (ONLY && id !== ONLY) continue; const f = 'story-quests.js', i = srcOf(f).findIndex(l => re.test(l)); LOSE_ROWS.push([id, i >= 0 ? 'js/' + f + ':' + (i + 1) : null]); if (i < 0) find('P', id, '✗', 5, 'lose', 'หาเงื่อนไข "ชนะเท่านั้นจึงนับ" ไม่เจอ — แพ้แล้วขั้นอาจผ่าน', 'js/' + f) }
{ const i = srcOf('world-map.js').findIndex(l => /if \(res\.outcome === 'win'\) \{/.test(l)), j = srcOf('world-map.js').findIndex((l, n) => n > i && /S\.battles\+\+; S\.kills \+=/.test(l));
  LOSE_ROWS.push(['cave · expedition', j >= 0 ? 'js/world-map.js:' + (j + 1) + ' (battles/kills นับเฉพาะชนะ)' : null]); if (j < 0 && (!ONLY || ['cave', 'expedition'].includes(ONLY))) find('P', 'cave', '✗', 5, 'lose-world', 'หา S.battles++ ในทางชนะของ world-map ไม่เจอ', 'js/world-map.js') }
/* gate 6 · every older save position maps to a real step (js/story-quests.js migrate) + the fight lock after a reload */
const MIG = []; { const src = srcOf('story-quests.js').join('\n'), ids = new Set(PSTEPS.map(s => s.id)), OLD_TO = { pumpkin: 'seeds', stall: 'tom', cave: 'guard', lanterns: 'gus', prep: 'saf' };
  for (const m of src.matchAll(/const (OLD_IDS|V\d_IDS)=\[([^\]]+)\]/g)) { const list = [...m[2].matchAll(/'(\w+)'/g)].map(x => x[1]); const miss = list.filter(id => !ids.has(m[1] === 'OLD_IDS' ? OLD_TO[id] || id : m[1] === 'V2_IDS' && id === 'prep' ? 'sibSword' : id));
    MIG.push([m[1], list.length, miss]); if (miss.length && !ONLY) find('P', m[1], '✗', 6, 'migrate', `เซฟรุ่น ${m[1]} ชี้ขั้น ${miss.join(', ')} ที่ไม่มีแล้ว → ตำแหน่งเซฟหาย`, atLine('story-quests.js', 'const ' + m[1] + '=')) } }
if (!ONLY || ONLY === 'goats' || ONLY === 'pumpkin') find('P', 'goats', '⚠', 6, 'fightlock', 'รีโหลดกลางศึกแพะ/ฟักทอง: d.fighting ถูกล้างอัตโนมัติเฉพาะขั้น raid (js/story-quests.js:400) — ศึกอื่น (questBattle :293 ตอบ "busy" ถ้ายังติด) พึ่งบันทึกชั่วคราว kind story (js/resume.js:19 เขียนทุก 1.5 วิ · :60 resumeFight) · ทางที่บันทึกถูกลบ (เริ่มที่บ้าน js/resume.js:55) ยังไม่ได้ยืนยัน → e2e', 'js/story-quests.js:293');

/* ================= M · the main story (played) ================= */
const MSTEPS = Q.STEPS, OWNED = new Set(Q.OWNED);
function ctx(g, town, rec, o = {}) {
  const S = { gold: 100, food: 5, party: [], bench: [], cargo: {} }; rec.S = S;
  return { S, toast: m => rec.toasts.push(m), run: key => { rec.keys.add(key); return SC.run(g, town, key, S, { passTime: () => { }, healParty: () => { } }) },
    scene: async (t, p) => { rec.scenes.push({ t, p }) }, battle: async foe => { rec.fights.push(foe); return o.lose ? 'lose' : 'win' },
    collar: () => E.collarListen(g), collarTalk: async () => { rec.talk = true }, finale: async () => { M.set(g, 'ending', 'third') } };
}
async function chain(lead) {
  LEAD = lead; const g = fresh(); M.check(g); const out = []; let guard = 0;
  while (guard++ < 60) {
    const c = Q.current(g); if (!c) break;
    if (c.wait) { if (M.is(g, 'release') && E.collarHeld?.(g)) E.releaseCollar(g, 'free'); g.village.character.level = c.level; M.check(g); continue }
    const town = c.town === 'any' ? 'willowshore' : c.town, stage = M.stage(g).id, fights = /ctx\.battle/.test(String(c.play));
    const r = { s: c, town, stage, lose: null, keys: new Set(), toasts: [], scenes: [], fights: [], lines: [] };
    if (fights) { const f0 = XS.flagsOf(g), rec = { keys: r.keys, toasts: [], scenes: [], fights: [] }; const res = await Q.play(g, c, ctx(g, town, rec, { lose: true })); r.lose = { res, still: Q.current(g)?.id === c.id, kept: XS.diff(f0, XS.flagsOf(g)), toasts: rec.toasts } }
    const f0 = XS.flagsOf(g), gold0 = 100; REPS = [];
    const rec = { keys: r.keys, toasts: r.toasts, scenes: r.scenes, fights: r.fights }; const res = await Q.play(g, c, ctx(g, town, rec));
    r.res = res; r.flags = XS.diff(f0, XS.flagsOf(g)); r.reps = REPS.slice(); r.gold = (rec.S?.gold ?? gold0) - gold0; r.after = Q.current(g)?.id || null;
    r.lines = r.scenes.flatMap(x => x.p.map(p => p.text)); r.speakers = [...new Set(r.scenes.flatMap(x => x.p.map(p => p.who)).filter(Boolean))];
    out.push(r); if (res !== 'done') break;
  }
  return { g, rows: out };
}
const MAIN = {};
const mAt = s => atLine('main-quests.js', "id: '" + s.id + "'");
(async () => {
  const runs = { male: await chain('male'), female: await chain('female') }; LEAD = 'male';
  const rows = runs.male.rows, byId = Object.fromEntries(rows.map(r => [r.s.id, r])), femById = Object.fromEntries(runs.female.rows.map(r => [r.s.id, r]));
  const order = rows.map(r => r.s.id + ':' + r.res).join(' ');
  if (!ONLY && rows.length !== MSTEPS.length) find('M', 'chain', '✗', 2, 'chain', `เล่นต่อเนื่องได้ ${rows.length}/${MSTEPS.length} ขั้น (${order}) — ขั้นที่เหลือเข้าไม่ถึง`, 'js/main-quests.js:40');
  const cum = {};
  for (const s of MSTEPS) {
    const r = byId[s.id], at = mAt(s); if (r) Object.assign(cum, r.flags);
    if (ONLY && s.id !== ONLY) continue;
    const row = MAIN[s.id] = { s, r, at, gate: '', station: '', how: '', readers: {}, old: null };
    if (!r) { find('M', s.id, '✗', 2, 'unreached', 'เล่นต่อเนื่องจากต้นเรื่องแล้วไม่ถึงขั้นนี้', at); continue }
    /* gate 1 · how it is passed + the old button that also passes it */
    const st = s.at ? TW.MAPS[TW.key(s.town)]?.stations.find(x => x.actions.includes(s.at)) : null;
    row.how = (s.town === 'any' ? 'เข้าเมืองใดก็ได้ (ฉากเริ่มเอง)' : s.at ? 'เดินไปที่ ◆ ' + (st?.name || s.at) : 'ถึงเมือง (ฉากเริ่มเอง)') + (r.fights.length ? ' + สู้ ' + r.fights.join(',') : '') + (r.s.id === 'collarTalk' ? ' + เลือกในหน้าคุย' : '');
    for (const key of r.keys) { const base = key.replace(/^st:/, ''); if (!OWNED.has(base)) { const keys = (() => { try { return SC.services(gAt(s.stage), s.town).map(x => x.key) } catch (e) { return [] } })(); if (keys.includes(key)) find('M', s.id, '⚠', 1, 'button:' + key, `ปุ่มเมืองเดิม "${key}" ยังอยู่ในเมนู${nameOfTown(s.town)} และเขียนธงเดียวกัน → ผ่านขั้นนี้ด้วยปุ่มล้วนได้ (Q.OWNED ไม่มี "${base}" · tools/test-main-quests.cjs ตั้งใจให้ camp/news อยู่ — ผู้สร้างตัดสิน)`, atLine('main-quests.js', 'const OWNED')) } }
    /* gate 2 · the person of the step is there */
    if (s.who) { const c = castOf(s.who); if (!c) find('M', s.id, '✗', 2, 'who-none', `who "${s.who}" ไม่มีใน StoryCast.CAST`, at);
      else { if (c.town !== s.town) find('M', s.id, '⚠', 2, 'who-town', `${c.n} อยู่เมือง ${nameOfTown(c.town)} แต่ขั้นอยู่ที่ ${nameOfTown(s.town)}`, at); if (c.from && idx(c.from) > idx(s.stage)) find('M', s.id, '✗', 2, 'who-from', `${c.n} เริ่มปรากฏช่วง ${c.from} หลังช่วงของขั้น (${s.stage})`, at);
        if (s.whoName && TIER.strip(s.whoName) !== TIER.strip(c.n)) find('M', s.id, '⚠', 7, 'whoName', `whoName "${s.whoName}" ≠ ชื่อใน CAST "${c.n}"`, at) } }
    /* gate 3 · station */
    if (s.at) { row.station = st ? st.name + ' (' + st.id + ')' : '✗'; if (!st) find('M', s.id, '✗', 3, 'station', `${nameOfTown(s.town)} ไม่มีสถานี ${s.at} ในแผนที่เดิน (js/town-walk-maps.js)`, at) }
    /* gate 4 · the town opens at the stage, and is on the world map */
    if (s.town !== 'any') { row.gate = gateOf(s.town, gAt(s.stage)); if (row.gate) find('M', s.id, '✗', 4, 'gate', `${nameOfTown(s.town)} ${row.gate} ที่ช่วง ${s.stage}`, at); if (!placed(s.town)) find('M', s.id, '✗', 4, 'placed', `${nameOfTown(s.town)} ไม่อยู่บนแผนที่โลก (WorldGen seed 1/12345)`, at) }
    /* gate 5 · lose keeps the step */
    if (r.lose) { if (r.lose.res !== 'lost' || !r.lose.still) find('M', s.id, '✗', 5, 'lose', `แพ้แล้วได้ "${r.lose.res}" · ขั้นยังเป็นขั้นปัจจุบัน: ${r.lose.still}`, at) }
    /* gate 6 · an old save whose flags are already set skips the step */
    { const g2 = gAt(s.stage, cum); const c2 = Q.current(g2); row.old = c2?.id !== s.id; if (!row.old) find('M', s.id, '✗', 6, 'oldsave', `เซฟที่มีธงของขั้นนี้แล้ว (${Object.keys(r.flags).join(',')}) ยังได้ขั้นนี้ซ้ำ`, at) }
    /* gate 7 · text, town name, station name in the directions */
    for (const [k, t] of [['title', s.title], ['goal', s.goal], ['hint', s.hint], ['nudge', s.nudge], ['chapter', s.chapter]]) if (t && badText(t)) find('M', s.id, '✗', 7, 'text:' + k, `${k} มีคำดิบ/อังกฤษ "${md(t, 90)}"`, at);
    if (s.town !== 'any') { const tn = Q.TOWN[s.town], sn = ST.SETTLEMENTS[s.town]?.name || nameOfTown(s.town), core = x => String(x || '').replace(/^(นครหลวง|นคร|เมือง|หมู่บ้าน|ค่าย|ด่าน|ท่าเรือ)/, '');
      if (!String(s.goal).includes(core(tn)) && !String(s.goal).includes(core(sn))) find('M', s.id, '⚠', 7, 'goal-town', `goal ไม่บอกชื่อเมือง (${tn || sn}) "${md(s.goal, 60)}"`, at);
      if (tn && core(tn) !== core(sn)) find('M', s.id, '⚠', 7, 'town-name', `ชื่อเมืองในตัวบอกทาง "${tn}" ≠ ชื่อบนแผนที่โลก "${sn}"`, atLine('main-quests.js', 'const TOWN')) }
    if (st && !(s.goal + ' ' + s.hint).includes(st.name)) find('M', s.id, '⚠', 7, 'station-name', `ตัวบอกทางไม่เอ่ยชื่อสถานี "${st.name}" (goal/hint: "${md(s.goal + ' · ' + s.hint, 80)}")`, at);
    r.lines.forEach((t, n) => { if (badText(t)) find('M', s.id, '✗', 7, 'line:' + n, `บรรทัดที่ผู้เล่นเห็น มีคำดิบ "${md(t, 80)}"`, at) });
    for (const t of r.toasts) if (badText(t)) find('M', s.id, '✗', 7, 'toast:' + md(t, 20), `toast มีคำดิบ "${md(t, 80)}"`, at);
    /* gate 8 · the flags it writes are read elsewhere */
    for (const k of Object.keys(r.flags)) { if (/^mq_n_/.test(k)) continue; const rd = readersOf(k).filter(x => x.f !== 'main-quests.js'); row.readers[k] = rd;
      if (!rd.length && !/^mq_/.test(k)) find('M', s.id, '⚠', 8, 'unread:' + k, `ธง ${k} ที่ขั้นเขียน ไม่มีไฟล์อื่นอ่าน (มีแค่ main-quests.js)`, at) }   /* mq_* = the quest's own memory (fight won · nudge said) */
    /* gate 10 · both leads */
    const fem = femById[s.id]; if (!fem) find('M', s.id, '✗', 10, 'female', 'ผู้นำพี่สาว: เล่นไม่ถึงขั้นนี้', at);
    else { if (JSON.stringify(fem.flags) !== JSON.stringify(r.flags)) find('M', s.id, '⚠', 10, 'female-flags', `ผู้นำพี่สาวได้ธงต่างจากพี่ชาย ${JSON.stringify(fem.flags)} ≠ ${JSON.stringify(r.flags)}`, at);
      const same = new Set(fem.lines); r.lines.forEach((t, n) => { if (same.has(t) && SIB_WORD.test(t)) find('M', s.id, '⚠', 10, 'sibword:' + n, `บรรทัดเหมือนกันทั้งสองผู้นำแต่มีคำ "${SIB_WORD.exec(t)[1]}" "${md(t, 70)}"`, at) }) }
    if (SIB_WORD.test(s.nudge || '') || SIB_WORD.test(s.goal + s.hint)) find('M', s.id, '⚠', 10, 'sibword-text', 'ข้อความขั้นมีคำพี่/น้องตายตัว', at);
    /* gate 11 · knowledge gate at the step's stage (infection of the step's town) */
    const towns = s.town === 'any' ? ['fernvale', 'northgate', 'thornwatch', 'lakenhold', 'deepcairn', 'willowshore'] : [s.town], gS = gAt(s.stage, cum);
    for (const [k, t] of [['goal', s.goal], ['hint', s.hint], ['nudge', s.nudge], ['title', s.title], ...r.lines.map((t, n) => ['line' + n, t])]) if (t && !gateOkAt(gS, t, towns)) find('M', s.id, '⚠', 11, 'gate:' + k, `${k} "${md(t, 70)}" ไม่ผ่านตัวกรองความรู้ที่ช่วง ${s.stage} (GATES ${gateWhy(t) || '?'}) — บทเดิมจากปุ่มเมือง (js/story-cast.js run): ถ้าขั้นนี้เป็นที่มาของคำนั้นเอง ผู้เล่นรู้แล้วแต่ชาวบ้านยังถูกปิดปากจนถึงช่วงของตัวกรอง → ผู้สร้างตัดสินว่าจะเปิดตัวกรองตามธงของขั้นไหม`, at);
    /* gate 12 · tier of who + names in the text */
    if (s.who) { const t = TIER.tierOf(s.who); row.tier = t.tier; if (t.tier > 2) find('M', s.id, '⚠', 12, 'tier', `who ${s.whoName || s.who} เป็น${t.label}`, at) }
    const own = [s.whoName, castOf(s.who)?.n].filter(Boolean), txt = own.reduce((t, n) => t.split(n).join(' '), s.goal + ' ' + s.hint);   /* "เซอร์ดาร์เรน" holds "เรน" */
    const named = TIER.namesIn(txt).filter(id => id !== s.who); for (const id of named) find('M', s.id, '⚠', 12, 'named:' + id, `ขั้นเอ่ยชื่อ ${nameOfId(id)} (${TIER.tierOf(id).label}) แต่ who ${s.who ? 'เป็นคนอื่น' : 'ว่าง'} → ไม่มีหน้า ไม่เช็กว่าอยู่จริง`, at);
    if (!s.who && /ท่าน(หญิง|ชาย)?\s?[ก-๛]{3,}|เซอร์[ก-๛]{3,}/.test(s.goal + s.hint) && !named.length) { const m = /(ท่าน(?:หญิง|ชาย)?\s?[ก-๛]{3,}|เซอร์[ก-๛]{3,})/.exec(s.goal + s.hint); find('M', s.id, '⚠', 12, 'named-unknown', `ขั้นเอ่ยชื่อ "${m[1]}" ที่ไม่มีในทะเบียนตัวละคร (npc-tier) และไม่มี who`, at) }
  }

  /* ---------- tests that must still pass (TODO HANDOFF H4) ---------- */
  /* as tools/run-tests.sh: @napi-rs/canvas from NAPI_DIR (default /tmp/napi) for the raster test · a static server on 8767 for the Playwright ribbon test */
  const NAPI = process.env.NAPI_DIR || '/tmp/napi', env = { ...process.env, NODE_PATH: [path.join(NAPI, 'node_modules'), process.env.NODE_PATH].filter(Boolean).join(path.delimiter) };
  const has = m => { try { cp.execFileSync(process.execPath, ['-e', `require('${m}')`], { env, stdio: 'ignore' }); return true } catch (e) { return false } };
  const runTool = (f, need) => { if (need === 'canvas' && !has('@napi-rs/canvas')) return { skip: 'ไม่มี @napi-rs/canvas (ตั้ง NAPI_DIR หรือใช้ bash tools/run-tests.sh)' }; if ((need === 'web' || need === 'e2e') && !has('playwright')) return { skip: 'ไม่มี playwright' };
    let srv = null; if (need === 'web') { try { srv = cp.spawn('python3', ['-m', 'http.server', '8767'], { cwd: ROOT, stdio: 'ignore' }); cp.execFileSync('sleep', ['1.2']) } catch (e) { srv = null } }
    try { const out = cp.execFileSync(process.execPath, [path.join(__dirname, f)], { cwd: ROOT, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 240000 }); return { ok: true, tail: out.trim().split('\n').slice(-1).join(' ') } } catch (e) { return { ok: false, tail: (String(e.stdout || '') + '\n' + String(e.stderr || e.message)).trim().split('\n').filter(l => !/^\s+at |^Node\.js|^\s*$/.test(l)).slice(-2).join(' · ') } } finally { try { srv?.kill() } catch (e) { } } };
  const tests = ONLY || argv.includes('--no-tests') ? [] : [['test-main-quests.cjs'], ['test-quest-announcement.cjs', 'canvas'], ['test-quest-ribbon.cjs', 'web'], ['audit-story-progress.cjs'], ...(argv.includes('--e2e') ? [['e2e-main-quests.cjs', 'e2e'], ['e2e-quest-recursion.cjs', 'e2e']] : [])].map(([f, need]) => [f, runTool(f, need)]);

  /* ---------- summary ---------- */
  const xs = F.filter(f => f.sev === '✗'), ws = F.filter(f => f.sev === '⚠');
  const GATE_NAME = { 1: 'ผ่านด้วยการเล่น', 2: 'ไม่มีทางตัน', 3: 'สถานที่/สถานีมีจริง', 4: 'เมืองเข้าได้', 5: 'แพ้แล้วขั้นยังอยู่', 6: 'รีโหลด/เซฟเก่า', 7: 'ข้อความ·คำใบ้ตรงจริง', 8: 'ธงมีคนอ่าน', 9: 'รางวัล', 10: 'พี่ชาย/พี่สาว', 11: 'ไม่พูดล่วงหน้า', 12: 'ระดับคน' };
  const sum = { prologue: PRO_ROWS.length, main: Object.keys(MAIN).length, chain: order, x: xs.length, warn: ws.length, byGate: Object.fromEntries(Object.keys(GATE_NAME).map(k => [k, { x: xs.filter(f => f.gate === +k).length, w: ws.filter(f => f.gate === +k).length }])), stageErr: stageErr.length, tests: tests.map(([f, r]) => f + ':' + (r.skip ? 'skip' : r.ok ? 'ok' : 'FAIL')) };

  /* ---------- report ---------- */
  const nmP = id => P[id]?.name || id;
  let o = `# รายงานตรวจเควส (Master Audit ข้อ 1ช · ผูกข้อ 4–5)\n\n> สร้างโดย \`node tools/audit-quests.cjs --write\` · ${new Date().toISOString().slice(0, 10)} · รายงานอย่างเดียว ไม่แก้บท/ธง/โค้ดเกม · skill \`.claude/skills/quest-authoring/SKILL.md\` · TODO HANDOFF H4\n> บทนำ (\`js/story-quests.js\` STEPS) อ่านเป็นข้อมูล — การเล่นจริงต้องใช้หน้าเกมเต็ม (e2e) · เรื่องหลัก (\`js/main-quests.js\` STEPS) เล่นจำลองทุกขั้นด้วยโมดูลจริง แพ้ก่อนแล้วชนะ ทั้งผู้นำพี่ชายและพี่สาว\n\n`;
  o += `## สรุป\n- บทนำ ${sum.prologue} ขั้น · เรื่องหลัก ${sum.main} ขั้น · **✗ ${sum.x}** · ⚠ ${sum.warn}${stageErr.length ? ' · stage error ' + stageErr.length : ''}\n`;
  o += `- ตามประตู: ${Object.entries(sum.byGate).map(([k, v]) => k + ' ' + GATE_NAME[k] + ' ✗' + v.x + '/⚠' + v.w).join(' · ')}\n`;
  o += `- ลำดับที่เล่นได้ (ผู้นำพี่ชาย): ${order}\n`;
  o += `- เทสต์เดิม: ${tests.length ? tests.map(([f, r]) => '`tools/' + f + '` ' + (r.skip ? 'ข้าม — ' + r.skip : (r.ok ? 'ผ่าน' : '**ไม่ผ่าน**') + ' (' + md(r.tail, 80) + ')')).join(' · ') : 'ไม่ได้รัน (--step / --no-tests)'} ${argv.includes('--e2e') ? '' : ' · e2e `tools/e2e-main-quests.cjs` `tools/e2e-quest-recursion.cjs` ไม่ได้รันรอบนี้ (ใส่ `--e2e`)'}\n`;
  if (stageErr.length) o += `- stage error: ${md(stageErr.join(' | '), 300)}\n`;

  o += `\n## P · บทนำ (${PRO_ROWS.length} ขั้น · อ่านจาก \`Story.steps\`)\nคนอยู่ไหม = ตารางจริง (\`VillageLife.P[..].sched\`) · คำใบ้ = คำอ้าง "X อยู่ที่ Y ช่วง Z" ใน hint เทียบตาราง (✓ ตรง · ⚠ ไม่ตรง · ℹ อยู่นานกว่าที่บอก) · ◆ นำทางอ่านตารางจริงเสมอ (js/town-quest.js:30) จึงไม่ใช่ทางตัน\n\n| ขั้น | ผ่านด้วย | ใคร (ระดับ) | ที่ไหน | คนอยู่ไหม (ตารางจริง) | คำใบ้ | ฉาก | รางวัล |\n|---|---|---|---|---|---|---|---|\n`;
  for (const r of PRO_ROWS) o += `| \`${r.s.id}\` ${md(r.s.title, 26)} | ${md(r.howTxt, 64)} | ${r.who.map(w => w.name + ' (' + w.tier + ')').join(', ') || '—'} | ${r.places.map(p => PLACE_TH[p] || p).join('/') || (r.s.exit ? 'ออกนอกหมู่บ้าน' : r.s.spot ? 'ในถนน' : '—')} | ${md(r.who.map(w => w.sched).join(' / '), 90) || '—'} | ${r.claims.map(c => (c.ok ? (c.more ? 'ℹ' : '✓') : '⚠') + ' ' + nmP(c.who) + '@' + (PLACE_TH[c.place] || c.place) + ' ' + c.a + '–' + c.b).join(' · ') || '—'} | ${md(r.scenes.join(' '), 50) || '—'} | ${r.reward || '—'} |\n`;
  o += `\n**แพ้แล้วขั้นยังอยู่ (อ่านโค้ด):** ${LOSE_ROWS.map(([id, at]) => id + ' → ' + (at || '**ไม่เจอ**')).join(' · ')}\n`;
  o += `\n**เซฟรุ่นเก่า → ขั้นปัจจุบัน (migrate):** ${MIG.map(([k, n, miss]) => k + ' ' + n + ' ขั้น ' + (miss.length ? '✗ ' + miss.join(',') : '✓')).join(' · ')}\n`;

  o += `\n## M · เรื่องหลัก (${Object.keys(MAIN).length} ขั้น · เล่นจำลอง)\nแพ้ = เล่นด้วยศึกแพ้ก่อน (ผล · ขั้นยังอยู่ไหม · ธงที่เก็บไว้) · เซฟเก่า = เซฟที่ตั้งธงของขั้นแล้ว ข้ามขั้นนี้ไหม · ธง → ผู้อ่าน (จบ = js/endings.js · หมุด = main-story/milestone · บท · ระบบ)\n\n| ขั้น | ช่วง | เมือง · สถานี | ใคร (ระดับ) | ผ่านด้วย | แพ้ | ธงที่เขียน → ผู้อ่าน | เซฟเก่า | ประตูเมือง |\n|---|---|---|---|---|---|---|---|---|\n`;
  for (const row of Object.values(MAIN)) { const s = row.s, r = row.r; if (!r) { o += `| \`${s.id}\` | ${s.stage} | ${nameOfTown(s.town)} | | **เล่นไม่ถึง** | | | | |\n`; continue }
    const fl = Object.entries(r.flags).filter(([k]) => !/^mq_n_/.test(k)).map(([k, v]) => k + '=' + JSON.stringify(v) + ' → ' + ((row.readers[k] || []).length ? [...new Set(row.readers[k].map(x => x.cat))].join('/') + ' ' + row.readers[k].length : '—')).join(' · ');
    o += `| \`${s.id}\` ${md(s.title, 24)} | ${s.stage} | ${s.town === 'any' ? 'ทุกเมือง' : nameOfTown(s.town)}${row.station ? ' · ' + row.station : ''} | ${s.who ? (s.whoName || s.who) + ' (' + (row.tier ?? '?') + ')' : '—'} | ${md(row.how, 50)} | ${r.lose ? r.lose.res + (r.lose.still ? ' · ขั้นยังอยู่' : ' · **ขั้นหาย**') + (Object.keys(r.lose.kept).length ? ' · เก็บ ' + Object.keys(r.lose.kept).join(',') : '') : '—'} | ${md(fl, 120)} | ${row.old ? '✓ ข้าม' : '✗'} | ${row.gate || (s.town === 'any' ? '—' : 'เปิด')} |\n` }
  o += `\n**รางวัล (ข้อ 9):** เรื่องหลักให้ "เรื่อง" ไม่ให้ของ — ${Object.values(MAIN).filter(x => x.r).map(x => '`' + x.s.id + '` ' + ((x.r.reps.length ? x.r.reps.map(([id, n]) => id + (n > 0 ? '+' : '') + n).join(',') : '') + (x.r.gold ? ' เงิน' + (x.r.gold > 0 ? '+' : '') + x.r.gold : '') || '—')).join(' · ')} · บทนำ: ดูคอลัมน์รางวัล\n`;

  o += `\n## ข้อพบตามประตู\n`;
  for (const k of Object.keys(GATE_NAME)) { const fs_ = F.filter(f => f.gate === +k); if (!fs_.length) { o += `\n### ${k} · ${GATE_NAME[k]} — ไม่พบ\n`; continue } o += `\n### ${k} · ${GATE_NAME[k]} — ✗ ${fs_.filter(f => f.sev === '✗').length} · ⚠ ${fs_.filter(f => f.sev === '⚠').length}\n`; for (const f of [...fs_.filter(f => f.sev === '✗'), ...fs_.filter(f => f.sev === '⚠')]) o += `- ${f.sev} **${f.sys} \`${f.id}\`** ${f.text} · \`${f.at || ''}\`\n` }

  const rec = tests.find(([f]) => f === 'e2e-quest-recursion.cjs')?.[1];
  if (rec && !rec.ok && !rec.skip && /quest step must be active/.test(rec.tail)) o += `\n## หมายเหตุเทสต์\n- ⚠ \`tools/e2e-quest-recursion.cjs\` ล้มที่ตัวเทสต์ ไม่ใช่เกม: เทสต์ (v98.111) เปิด index.html รอ 20 วิแล้วยัดขั้นเควสเอง — ตอนนี้เกมค้างที่หน้าจอเริ่ม (ตรวจ 4 ธ.ค. 2026: \`TitleScreen.active\` = true · \`Story.state()\` = null หลัง 20 วิ) จึงไม่มี ◆ ให้นับ → ต้องให้เทสต์กดเริ่มเกมใหม่ก่อน (งาน AI ใน TODO)\n`;
  o += `\n## ⏸ ยังไม่ได้ตรวจ / ตรวจไม่ได้ด้วยเครื่องมือนี้\n- **บทนำเล่นจริงทั้งสาย** (◆ ลูกศร · placeLock · ฉากเปิดจริง · โจรบุก) ต้องใช้หน้าเกมเต็ม → \`tools/e2e-quest-recursion.cjs\` · \`tools/e2e-main-quests.cjs\` (Playwright \`--trace off\`) — เครื่องมือนี้อ่านโครงสร้างเท่านั้น\n- **รีโหลดกลางศึกแพะ/ฟักทอง** เมื่อบันทึกชั่วคราวถูกลบ — ดูข้อ 6 · ยังไม่ได้ยืนยันด้วย e2e\n- **เวลาเดินจริงของแต่ละวัน** (บทนำวันที่ 1 เริ่ม 8:00 · ช่วงเย็นวันแรกเวลาเดินช้าลง) — คำใบ้ตรวจกับตารางทั้งวัน ไม่ได้จำลองว่าผู้เล่นมาถึงตอนกี่โมง\n- **ข้อความของปุ่มเมืองเดิมที่ขั้นแทน** (\`js/story-cast.js\` run) ตรวจแค่คำดิบ/ตัวกรองความรู้ — เนื้อหาบทเป็นของเดิม (canon/ข้อเสนอเดิม) ไม่ได้รีวิวใหม่\n- **World Event (TODO ข้อ 10 / U6)** ยังไม่มีเควสผูก — ไม่ได้ตรวจ\n`;

  /* ---------- console · baseline · write ---------- */
  if (ONLY) {
    const pr = PRO_ROWS[0], mr = MAIN[ONLY];
    if (pr) { console.log(`P ${pr.s.id} · ${pr.s.title} · ผ่านด้วย ${pr.howTxt} · คน ${pr.who.map(w => w.name + '(' + w.tier + ') ' + w.sched).join(' / ') || '—'} · ฉาก ${pr.scenes.join(' ')}`); for (const c of pr.claims) console.log(`  คำใบ้ ${c.ok ? (c.more ? 'ℹ' : '✓') : '⚠'} ${nmP(c.who)}@${c.place} ${c.a}–${c.b} ${c.why || c.more || ''}`) }
    if (mr) { const r = mr.r; console.log(`M ${mr.s.id} · ${mr.s.title} · ${mr.s.stage} · ${nameOfTown(mr.s.town)} ${mr.station} · ${mr.how}`); if (r) { console.log('  ธง ' + JSON.stringify(r.flags) + (r.lose ? ' · แพ้ ' + r.lose.res + ' ขั้นยังอยู่ ' + r.lose.still : '') + ' · เซฟเก่าข้าม ' + mr.old); console.log('  ' + md(r.lines.join(' / '), 400)) } }
    if (!pr && !mr) { console.log('ไม่มีขั้น id ' + ONLY); process.exit(1) }
    for (const f of F.filter(f => f.id === ONLY)) console.log(` ${f.sev} [${f.gate}] ${f.text} · ${f.at}`);
  } else console.log(JSON.stringify(sum, null, 1));
  const BL = (() => { try { return require('./lib/audit-baseline.cjs') } catch (e) { return null } })();
  if (BL && !ONLY) BL.run('audit-quests', F.map(f => ({ key: f.key, sev: f.sev, text: f.text })), argv);
  if (argv.includes('--write') && !ONLY) { fs.mkdirSync(path.join(ROOT, 'docs', 'audit'), { recursive: true }); fs.writeFileSync(path.join(ROOT, 'docs', 'audit', 'QUESTS-AUDIT-TH.md'), o); console.log('written docs/audit/QUESTS-AUDIT-TH.md') }
})().catch(e => { console.error(e); process.exit(2) });
