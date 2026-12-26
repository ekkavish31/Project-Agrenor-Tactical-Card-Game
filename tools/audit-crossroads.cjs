/* node tools/audit-crossroads.cjs [--write] [--id <id>] [--check] [--write-baseline] — Master Audit ข้อ 1ฉ "ทางแยก/เหตุการณ์" (skill .claude/skills/crossroads-authoring · TODO HANDOFF H3).
   REPORT ONLY — never edits a crossroad, a line or a flag. Every crossroad of js/crossroads.js EVENTS is played through EVERY outcome (choice × fight win/lose · check pass/fail ·
   the window closing = fallback via the real Crossroads.expire) on a stub save with the real modules (tools/lib/crossroads-sim.cjs, shared with tools/audit-npc-situations.cjs).
   The 10 gates (TODO HANDOFF H3):
     1 every choice and fb has a result text + the cr_<id> flag (+ crDay + Titles.log 'cr.<id>' for a choice) + a price (rep− · gold− · things used · time · Mip darker · hurt) —
       a lose / failed roll must have a price that shows (js/crossroads.js MECH rule) · a class choice is always the LAST choice
     2 every outcome is read in the game (StoryCast REACT/NEWS cr('<id>', n) · a flag it writes read by a line / system / another crossroad) — not only by the epilogue (js/endings.js)
     3 the speaker (`who`) has a follow-up line for the outcome where the player meets them next (StoryCast.locals diff · A / B = Fernvale villager: STORY_REACT.cross only / C / —)
     4 the speaker is really there: the person exists and has a face · their story starts before the window (CAST.from) · their own town or the scene names them · `who` is the person of the scene
     5 the town can be entered through the whole window (js/world-map.js:901–902 gates) and is on the world map
     6 both leads: the follower's voice (Crossroads.voices) for the brother lead and the sister lead · no hard-coded sibling words
     7 no speaking ahead: text, labels and results pass the knowledge gate (VillageMind.gateOk) at the stage the window opens · fallback news at the stage it fires
     8 nobody dies / leaves the team for good (word search — read it · party before/after) · one crossroad a day (pick after a choice = none)
     9 tier of the `cast:` line (tools/lib/npc-tier.cjs): a named person used as cast only (no `who`) · a new name that is in no registry
    10 World Event → TODO ข้อ 10 / U6 (not implemented — reported, never guessed)
   --id <id> → one crossroad on the console · --write → docs/audit/CROSSROADS-AUDIT-TH.md · --check / --write-baseline → tools/lib/audit-baseline.cjs (docs/audit/baselines/audit-crossroads.json) */
'use strict';
global.window = global; global.self = global;
const fs = require('fs'), path = require('path'), cp = require('child_process'), ROOT = path.join(__dirname, '..'), J = f => require('../js/' + f);
const argv = process.argv, ONLY = argv.includes('--id') ? argv[argv.indexOf('--id') + 1] : null;
J('village-life.js'); J('village-lines.js'); const ST = J('settlements.js'); global.Settlements = ST; const M = global.MainStory = J('main-story.js');
global.Factions = { add() { }, priceMult: () => 1, rep: () => 0, tier: () => null }; global.StoryWorld = J('story-world.js'); const SC = J('story-cast.js');
J('adventure-data.js'); J('crossroads.js'); J('town-services.js'); J('world-norchorthal.js'); J('world-scale.js'); J('world-gen.js');
const { create: mindCreate } = J('village-mind.js');
const GG = globalThis, CR = GG.Crossroads, TS = GG.TownServices, WG = GG.WorldGen, AD = GG.ADVENTURE_DATA, L = GG.VillageLines, P = GG.VillageLife.P;
const TIER = require('./lib/npc-tier.cjs')(), XS = require('./lib/crossroads-sim.cjs');
/* recorders (set after npc-tier, which only fills what is missing) */
let REPS = [], LOGS = [];
global.Factions = { add: (id, n, why) => REPS.push([id, n, why]), priceMult: () => 1, rep: () => 0, tier: () => null };
global.Titles = { log: (g, k, t) => LOGS.push([k, t]) };
let LEAD = 'male'; global.HeroVariant = { get: () => LEAD };
const arr = x => Array.isArray(x) ? x : x ? [x] : [];
const md = (s, n = 110) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ').slice(0, n);
const SRC = {}; const srcOf = f => SRC[f] ||= fs.readFileSync(path.join(ROOT, 'js', f), 'utf8').split('\n');
const atLine = (f, s) => { const ls = srcOf(f); for (let i = 0; i < ls.length; i++) if (ls[i].includes(s)) return 'js/' + f + ':' + (i + 1); return 'js/' + f };
const evAt = e => atLine('crossroads.js', "id: '" + e.id + "'");
const BAD_TEXT = /\{[a-z]+\}|undefined|null|NaN|\[object|(^|[^A-Za-z'’])[a-z]{3,}/;   /* + a lowercase latin word = a raw id shown to the player */
const OK_LATIN = /Duum'Lorien|Elu'Mierwaa|Xyriel|Mip/g;   /* names written in latin on purpose */
const badText = t => BAD_TEXT.test(String(t).replace(OK_LATIN, ''));

/* ---------- world state (as tools/audit-npc-situations.cjs · tools/audit-town.cjs) ---------- */
const STAGES = M.STAGES.map(s => s.id), idx = s => STAGES.indexOf(s), stageErr = [];
const gAt = (stage, flags = {}) => { const g = { day: 5, hp: 60, village: { coins: 0, bag: {}, materials: {}, character: { level: 1, xp: 0 }, story: { mode: 'done' }, heroName: 'เอรา' } }; try { M.advanceTo(g, stage, { silent: true }) } catch (e) { stageErr.push(stage + ': ' + e.message) } if (stage === 'end' && !flags.ending) flags.ending = 'third'; for (const [k, v] of Object.entries(flags)) M.set(g, k, v); return g };
let G = gAt('free'), T = 100;
global.WorldState = { game: () => G, heroName: () => 'เอรา', period: () => 'day', now: () => ({ day: G.day || 5, hour: 10 }) };
const mem = () => { const d = {}; return { getItem: k => d[k] ?? null, setItem: (k, v) => { d[k] = String(v) } } };
const seeded = (s = 7) => () => (s = (s * 16807) % 2147483647) / 2147483647;
/* the knowledge gate as VillageMind has it (js/village-mind.js:99 know) — except the infection gate reads the crossroad's OWN towns: the scene is there, not in Fernvale */
let GTOWNS = ['fernvale'];
const knowX = need => { const g = G; if (!need) return false; try { const told = !!M.flag(g, 'ending'); if (need.stage) return !!M.atLeast(g, need.stage); if (need.reveal) return told || !!M.reveal(g, need.reveal); if (need.flag) return !!M.flag(g, need.flag); if (need.war != null) return told || (M.war(g) || 0) >= need.war; if (need.inf != null) return told || Math.max(...GTOWNS.map(t => M.infection(g, t) || 0)) >= need.inf } catch (e) { } return false };
const MIND = mindCreate({ lines: L, people: P, storage: mem(), rng: seeded(3), clock: () => T, heroName: () => 'เอรา', draftBeats: false, know: knowX });
const gateOkAt = (g, t, towns = ['fernvale']) => { const keep = G, kt = GTOWNS; G = g; GTOWNS = towns; try { return MIND.gateOk(t) } catch (e) { return true } finally { G = keep; GTOWNS = kt } };
const TOWN_WORDS = () => [...WORLD_TOWNS].map(t => [t, [nameOfTown(t), nameOfTown(t).replace(/^(นคร|เมือง|หมู่บ้าน|ค่าย|ด่าน|ท่าเรือ)/, '')].filter(x => x.length >= 3)]);
const townsIn = s => TOWN_WORDS().filter(([, ws]) => ws.some(w => String(s).includes(w))).map(([t]) => t);
const gateWhy = t => (L.GATES || []).filter(gt => gt.re.test(String(t))).map(gt => gt.id).join(',');
const MAYA = Object.values(AD?.MAYA_OF || {});
/* a save that can pay every price (materials · herbs · ❖) so a choice is not blocked by the stub */
const stock = g => { g.village.materials = { iron: 9, coal: 9, wood: 9, food: 9 }; g.village.bag = { herb: 3, swampHerb: 3, ...Object.fromEntries(MAYA.map(id => [id, 1])) }; return g };
const stubS = e => ({ gold: 500, potions: 9, food: 9, hp: 30, maxHp: 30, day: 5, bag: {}, bench: [], party: [{ key: 'sib', name: 'น้อง' }, ...(e.companion ? [{ key: e.companion, name: P[e.companion]?.name || e.companion }] : []), ...(e.who && P[e.who] && e.who !== e.companion ? [{ key: e.who, name: P[e.who].name }] : [])] });
const JOBS = ['warrior', 'guardian', 'ranger', 'rogue', 'mage', 'cleric'];
const classOf = (e, i) => { const ch = e.choices[i]; if (!ch?.ok) return null; let w = ''; try { w = ch.ok(gAt('free'), { gold: 500, party: [], bench: [] }) || '' } catch (x) { } if (!/^เฉพาะ/.test(w)) return null; return JOBS.filter(j => { const g = gAt('free'); g.village.character.job = j; try { return !ch.ok(g, { gold: 500, party: [], bench: [] }) } catch (x) { return false } }) };
const warOf = g => { try { return M.war(g) || 0 } catch (e) { return 0 } };
const gateOf = (id, g) => { const s = ST.SETTLEMENTS[id]; if (!s) return ''; const keep = G; G = g; try { if (s.enemyGate && warOf(g) >= 1) return 'ปิด (เมืองศัตรูระหว่างสงคราม · js/world-map.js:901)'; if (s.capital && !TS.capitalOpen()) return 'ปิด (นครหลวงจนจบบทนำ · js/world-map.js:902)'; return '' } finally { G = keep } };
function localsAt(g) { const out = []; for (const town of [...new Set(Object.keys(ST.LOCALS).concat(SC.CAST.map(c => c.town)))]) { let got = []; try { got = SC.locals(g, town, ST.LOCALS[town] || []) } catch (e) { stageErr.push('locals ' + town + ': ' + e.message) } for (const [name, , ls, pid] of got) out.push({ id: pid || ST.localId?.(town, name) || town + '.' + name, name, ls: arr(ls), town }) } return out }
const linesByPerson = g => { const m = {}; for (const x of localsAt(g)) { const o = m[x.id] ||= { name: x.name, ls: new Set() }; for (const t of x.ls) o.ls.add(t) } return m };

/* ---------- who reads a flag (static, all js/ · a write is setf/bump/set(g, 'k') before the key) ---------- */
const JS = fs.readdirSync(path.join(ROOT, 'js')).filter(f => f.endsWith('.js'));
const CAT = f => f === 'endings.js' ? 'จบ' : /^(story-cast|village-lines|party-talk|village-mind|village-life|settlements|milestone-scenes)\.js$/.test(f) ? 'บท' : f === 'crossroads.js' ? 'ทางแยก' : 'ระบบ';
const WRITE_BEFORE = /(setf|bump|\bset|\.set)\(\s*[\w.]+\s*,\s*$/;
const RD = {};
function readersOf(k) {
  if (RD[k]) return RD[k]; const out = [], pre = /^([a-z]+_)/i.exec(k)?.[1];
  for (const f of JS) { const ls = srcOf(f); for (let i = 0; i < ls.length; i++) { const ln = ls[i]; let hit = false, p = -1;
    while ((p = ln.indexOf("'" + k + "'", p + 1)) >= 0) if (!WRITE_BEFORE.test(ln.slice(Math.max(0, p - 40), p))) { hit = true; break }
    if (!hit && f !== 'crossroads.js' && new RegExp('\\.' + k + '\\b(?!\\s*=[^=])').test(ln)) hit = true;
    if (!hit && pre && pre !== 'cr_' && ln.includes("'" + pre + "' +")) hit = true;
    if (hit) out.push({ at: 'js/' + f + ':' + (i + 1), cat: CAT(f), f, n: i + 1 }) } }
  return RD[k] = out;
}
/* StoryCast REACT / NEWS (and any other file) that reads ONE outcome: cr('<id>', n | 'fb') */
const CRREAD = {}; for (const f of JS) { if (f === 'crossroads.js') continue; srcOf(f).forEach((ln, n) => { for (const m of ln.matchAll(/\bcr\('(\w+)', *(\d+|'fb')\)/g)) ((CRREAD[m[1]] ||= {})[m[2] === "'fb'" ? 'fb' : +m[2]] ||= []).push({ at: 'js/' + f + ':' + (n + 1), cat: CAT(f), f, n: n + 1 }) }) }
/* the lines of js/crossroads.js that belong to one event (its EVENTS entry) — a read there is the event reading itself */
const EV_START = CR.EVENTS.map(e => [e.id, +evAtN(e)]).sort((a, b) => a[1] - b[1]);
function evAtN(e) { const ls = srcOf('crossroads.js'); for (let i = 0; i < ls.length; i++) if (ls[i].includes("id: '" + e.id + "'")) return i + 1; return 0 }
const ownLine = (e, x) => { if (x.f !== 'crossroads.js') return false; const k = EV_START.findIndex(([id]) => id === e.id), a = EV_START[k][1], b = EV_START[k + 1]?.[1] || a + 40; return x.n >= a && x.n < b };

/* ---------- findings (also the --check baseline) ---------- */
const F = [];
const find = (e, sev, gate, key, text, at) => F.push({ id: e.id, sev, gate, key: 'g' + gate + ':' + e.id + ':' + key, text, at: at || evAt(e) });

/* ---------- play every crossroad ---------- */
const DEATH = /(ตาย|เสียชีวิต|สิ้นใจ|ฆ่า|ศพ|จากไปตลอดกาล|ไม่กลับมาอีก|ออกจากทีม)/;
/* read and found fine (4 ธ.ค. 2026): not a person of the story dying */
const DEATH_OK = ['เมื่อคนตายแล้วยังยึดติด' /* dragonName: lore of the dead in general */, 'รังด้านตะวันออกตายหมด' /* brookBees fb: the bees */];
/* words the knowledge gate (VillageLines.GATES) does not catch but canon ties to a later reveal — the scene may hint, the creator decides */
const EXTRA_GATE = [{ re: /ตะกอนความทุกข์/, id: 'ancient (คำนิยามของกากวิญญาณโบราณ)', stage: 'mine', src: 'docs/lore/MAIN-STORY-CANON.md:17 (A4) · GATES ancient js/village-lines.js:497' }];
const SIB_WORD = /(น้องสาว|พี่ชาย|น้องชาย|พี่สาว)/;
const WORLD_TOWNS = new Set(['fernvale', ...WG.TOWNS.map(t => t.id)]);
const realW = []; for (const seed of [1, 12345]) { try { realW.push(WG.generate(seed)) } catch (e) { stageErr.push('WorldGen.generate ' + seed + ': ' + e.message) } }
const placed = t => t === 'fernvale' || realW.every(w => w.towns.some(x => x.id === t));
const nameOfTown = t => ST.SETTLEMENTS[t]?.name || WG.TOWNS.find(x => x.id === t)?.name || t;
const castOf = id => SC.CAST.find(c => c.id === id);
const whoName = id => castOf(id)?.n || P[id]?.name || id;
const tokens = id => { const n = whoName(id), core = TIER.strip(n); return [...new Set([n, core, ...n.split(/\s+/).map(TIER.strip)].filter(x => x && x.length >= 2))] };
const mentions = (id, s) => tokens(id).some(t => String(s).includes(t));
const rows = [], evRows = [], voiceRows = [], errs = [];
const EVENTS = CR.EVENTS.filter(e => !ONLY || e.id === ONLY);
if (ONLY && !EVENTS.length) { console.log('ไม่มีทางแยก id ' + ONLY); process.exit(1) }

for (const e of EVENTS) {
  const stage = e.from || 'free', win = STAGES.slice(idx(stage), e.until ? idx(e.until) + 1 : STAGES.length), towns = e.towns ? e.towns : [...WORLD_TOWNS];
  const er = { e, stage, win, towns, outs: [], cls: [], gates: {} };
  const scene = [e.text, e.cast, ...e.choices.map(c => c.label)].join(' ');

  /* class choice must be the last one */
  e.choices.forEach((ch, i) => { const jobs = classOf(e, i); if (jobs) { er.cls.push(i); if (i !== e.choices.length - 1) find(e, '✗', 1, 'class-last:' + i, `ทางเลือกตามอาชีพ "${ch.label}" อยู่ลำดับ ${i + 1}/${e.choices.length} — ต้องเป็นทางเลือกสุดท้าย (กันดัชนีเลื่อน · js/crossroads.js:16)`, atLine('crossroads.js', ch.label)) } });

  const before = linesByPerson(gAt(stage));
  for (const [i, how] of XS.outcomesOf(CR, e)) {
    const label = XS.labelOf(e, i, how), r = { i, how, label };
    REPS = []; LOGS = []; let hours = 0;
    let g, S = stubS(e), lines = [], res;
    if (i === 'fb') {
      /* the real path: the window closes (one stage past `until`) → Crossroads.expire. Other crossroads are marked done so only this one fires. */
      if (!e.until) { r.dead = true; r.lines = []; er.outs.push(r); rows.push({ e, ...r }); continue }
      const next = STAGES[idx(e.until) + 1] || 'end'; g = stock(gAt(next)); for (const x of CR.EVENTS) if (x !== e) M.set(g, 'cr_' + x.id, 'skip');
      if (!XS.reach(CR, M, e, g)) errs.push(e.id + '#fb: XS.reach does not meet Crossroads.NEEDS');
      const f0 = XS.flagsOf(g), L0 = CR.leans(g), orig = e.fallback; let fbLines = null; if (orig) e.fallback = c => (fbLines = orig(c));
      let news = []; try { news = CR.expire(g, S) } catch (x) { errs.push(e.id + '#fb: ' + x.message) } finally { e.fallback = orig }
      r.news = news; lines = fbLines || []; r.stageAt = next; r.flags = XS.diff(f0, XS.flagsOf(g)); r.kind = XS.leanKind(L0, CR.leans(g)); r.crv = M.flag(g, 'cr_' + e.id);
      r.g = g;
    } else {
      g = stock(gAt(stage)); const jobs = classOf(e, i); if (jobs?.length) g.village.character.job = jobs[0];
      /* a choice that needs a story flag first (ok: ruinStudy ≥ 1 …) — give the flags its ok() names, so the real path runs (begin → record) */
      const okNow = () => { try { return e.choices[i].ok?.(g, S) || '' } catch (x) { return '' } };
      if (okNow()) { const keep = XS.flagsOf(g); for (const m of String(e.choices[i].ok || '').matchAll(/flag\(g, *'(\w+)'\)/g)) if (M.flag(g, m[1]) == null) M.set(g, m[1], 9); if (okNow()) for (const k of Object.keys(XS.diff(keep, XS.flagsOf(g)))) delete g.village.main.flags[k] }
      const f0 = XS.flagsOf(g), L0 = CR.leans(g), gold0 = S.gold, bag0 = JSON.stringify(g.village.bag), mat0 = JSON.stringify(g.village.materials), dark0 = M.mip(g).dark || 0, party0 = S.party.map(p => p.key).join(',');
      res = XS.play({ CR, M, e, i, how, g, S, ctx: { passTime: h => { hours += h || 0 } } });
      if (res.err) { errs.push(e.id + '#' + i + ': ' + res.err); r.err = res.err }
      lines = res.lines || []; r.intro = res.intro || []; r.blocked = res.blocked ? arr(res.why).join(' ') : ''; r.stageAt = stage;
      r.flags = XS.diff(f0, XS.flagsOf(g)); r.kind = XS.leanKind(L0, CR.leans(g)); r.crv = M.flag(g, 'cr_' + e.id); r.crDay = M.flag(g, 'crDay') === g.day; r.logged = LOGS.some(([k]) => k === 'cr.' + e.id);
      r.gold = S.gold - gold0; r.used = JSON.stringify(g.village.bag) !== bag0 || JSON.stringify(g.village.materials) !== mat0; r.dark = (M.mip(g).dark || 0) - dark0; r.hours = hours; r.partyGone = party0 !== S.party.map(p => p.key).join(',');
      r.sameDay = (() => { try { return !CR.pick(g, S, towns[0]) } catch (x) { return true } })();
      r.g = g;
    }
    r.lines = lines; r.reps = REPS.slice(); r.hours ||= 0;
    const repDown = r.reps.filter(([, n]) => n < 0), repUp = r.reps.filter(([, n]) => n > 0), flagKeys = Object.keys(r.flags || {}).filter(k => !/^(lean_|cr_|crDay$)/.test(k));
    r.cost = [...repDown.map(([id, n]) => id + n), ...(r.gold < 0 ? ['เงิน' + r.gold] : []), ...(r.used ? ['ใช้ของ'] : []), ...(r.hours ? ['เวลา ' + r.hours + ' ชม.'] : []), ...(r.dark > 0 ? ['Mip ดำ +' + r.dark] : []), ...flagKeys.filter(k => /Hurt|Gone|Suspect|caught|spread/i.test(k) || /caught|spread|late|grow/.test(String(r.flags[k]))).map(k => k + '=' + r.flags[k])];
    r.gain = [...repUp.map(([id, n]) => id + '+' + n), ...(r.gold > 0 ? ['เงิน+' + r.gold] : [])];
    r.flagKeys = flagKeys;
    /* gate 1 · text · flag · record · price */
    const want = i === 'fb' ? 'fb' : i + 1;
    if (r.err) find(e, '✗', 1, 'err:' + i + how, `${label}: error ${r.err}`);
    else if (r.blocked) find(e, '⚠', 1, 'blocked:' + i + how, `${label}: ตัวจำลองกดไม่ได้ (${r.blocked}) — ตรวจผลจาก run() ตรง ๆ`);
    if (!lines.length || lines.every(t => !String(t).trim())) find(e, i === 'fb' ? '⚠' : '✗', 1, 'notext:' + i + how, `${label}: ไม่มีข้อความผล` + (i === 'fb' ? ' → ข่าวตอนหน้าต่างปิดเป็น "' + md(arr(r.news)[0] || '', 60) + '"' : ''));
    for (const t of lines) if (badText(t)) find(e, '✗', 1, 'badtext:' + i + how + ':' + String(t).slice(0, 20), `${label}: ข้อความมีช่องว่าง/คำดิบ "${md(t, 80)}"`);
    if (r.crv !== want) find(e, '✗', 1, 'crflag:' + i + how, `${label}: ธง cr_${e.id} = ${JSON.stringify(r.crv)} (ต้องเป็น ${JSON.stringify(want)})`);
    if (i !== 'fb' && !r.err && !r.blocked && (!r.crDay || !r.logged)) find(e, '✗', 1, 'record:' + i + how, `${label}: ไม่ได้บันทึก${r.crDay ? '' : ' crDay'}${r.logged ? '' : " Titles.log 'cr." + e.id + "'"}`);
    if (!r.cost.length && (how === 'lose' || how === 'fail')) find(e, '⚠', 1, 'nocost-lose:' + i + how, `${label}: แพ้/พลาดแต่ไม่มีราคาที่เห็นได้ (ชื่อเสียง/เงิน/ของ/เวลา/Mip — กติกา MECH js/crossroads.js:483)`, atLine('crossroads.js', '    ' + e.id + ': {'));
    else if (!r.cost.length && r.gain.length && i !== 'fb') (er.free ||= []).push(label + ' (' + r.gain.join(' ') + (r.flagKeys.length ? ' · ธง ' + r.flagKeys.join(' ') : '') + ')');
    /* gate 2 · who reads this outcome in the game */
    const rd = [...arr(CRREAD[e.id]?.[want]), ...readersOf('cr_' + e.id).filter(x => !ownLine(e, x))];
    for (const k of flagKeys) for (const x of readersOf(k)) if (!ownLine(e, x)) rd.push({ ...x, k });
    r.readers = rd; const inGame = rd.filter(x => x.cat !== 'จบ');
    r.read = inGame.length ? '✓' : rd.length ? 'จบ' : '—';
    if (!r.dead && r.read === 'จบ') (er.readEnd ||= []).push(label + ' → ' + [...new Set(rd.map(x => x.at))].join(','));
    else if (!r.dead && r.read === '—') (er.readNone ||= []).push(label);
    /* gate 3 · the speaker's follow-up */
    if (e.who) {
      const after = linesByPerson(r.g), add = [...(after[e.who]?.ls || [])].filter(t => !before[e.who]?.ls.has(t));
      r.who = add.length ? 'A' : P[e.who] ? 'B' : 'C'; r.whoAdd = add;
    } else r.who = '—';
    /* gate 7 · knowledge gate (the window's first stage · fallback news at the stage it fires) */
    const gK = i === 'fb' ? r.g : gAt(stage);
    r.gateBad = [...(r.intro || []), ...lines].filter(t => !gateOkAt(gK, t, [...towns, ...townsIn(t), ...townsIn(e.text)]));
    const shows = i !== 'fb' && /^(murk|shadowWolf|blightBeetle)$/.test(e.choices[i].mech?.fight?.foe || e.choices[i].mech?.check?.failFight?.foe || '');
    for (const t of r.gateBad) { const why = gateWhy(t), seen = shows && why === 'blight'; find(e, seen ? '⚠' : '✗', 7, 'gate:' + i + how + ':' + String(t).slice(0, 16), `${label}: ผ่านตัวกรองความรู้ไม่ได้ที่ช่วง ${r.stageAt} (ประตู ${why}${why === 'blight' ? ' = ติดเชื้อ ≥1 · เมืองของฉาก ' + [...new Set([...towns, ...townsIn(t)])].map(x => x + ' ' + (M.infection(gK, x) || 0)).join(' ') : ''}) "${md(t, 70)}"${seen ? ' — ฉากนี้สู้กับสัตว์พวกนี้เอง: ผู้สร้างตัดสินว่าฉากเป็นที่แนะนำคำ หรือฉากมาเร็วไป' : ''}`) }
    /* gate 8 · death / leaving · one a day */
    for (const t of [...(r.intro || []), ...lines]) for (const x of EXTRA_GATE) if (x.re.test(t) && idx(r.stageAt) < idx(x.stage)) find(e, '⚠', 7, 'xgate:' + i + how + ':' + x.stage, `${label}: คำ "${x.re.exec(t)[0]}" = ${x.id} (เปิดที่ช่วง ${x.stage}) แต่ฉากเกิดได้ตั้งแต่ ${r.stageAt} — ตัวกรองความรู้ไม่จับคำนี้ · ${x.src}`);
    for (const t of [...(r.intro || []), ...lines]) if (DEATH.test(t) && !DEATH_OK.some(k => t.includes(k))) find(e, '⚠', 8, 'death:' + i + how + ':' + String(t).slice(0, 16), `${label}: คำเรื่องตาย/จากไป "${md(t, 80)}" — อ่านว่าไม่ขัดกติกา "ไม่มีใครตาย ไม่ทิ้งทีมถาวร"`);
    if (r.partyGone) find(e, '✗', 8, 'party:' + i + how, `${label}: สมาชิกทีมหายหลังเลือก`);
    if (i !== 'fb' && r.sameDay === false) find(e, '✗', 8, 'oneaday:' + i + how, `${label}: วันเดียวกันยังมีทางแยกอื่นขึ้นได้ (crDay)`);
    delete r.g; er.outs.push(r); rows.push({ e, ...r });
  }
  if (er.free) find(e, '⚠', 1, 'free', `ทางเลือกที่ได้อย่างเดียว ไม่เสียอะไรที่วัดได้ ${er.free.length}/${er.outs.length} ผล: ${er.free.join(' · ')} — ราคาอาจอยู่ในธงเรื่อง อ่านแล้วตัดสิน`);
  if (er.readEnd) find(e, '⚠', 2, 'read-end', `ผลที่มีคนอ่านแค่บทส่งท้าย (js/endings.js) ระหว่างเล่นไม่มีใครพูดถึง ${er.readEnd.length}/${er.outs.length}: ${er.readEnd.join(' · ')}`);
  if (er.readNone) find(e, '⚠', 2, 'read-none', `ผลที่ไม่มีใครอ่านเฉพาะ (มีแค่ lean → STORY_REACT.cross กลาง เหมือนทุกคน) ${er.readNone.length}/${er.outs.length}: ${er.readNone.join(' · ')}`);
  if (e.who) {   /* gate 3 · the speaker's follow-up (A = a new line of their own · B = Fernvale villager: STORY_REACT.cross only · C = none) */
    const t = TIER.tierOf(e.who), noA = er.outs.filter(x => !x.dead && x.who !== 'A');
    if (noA.length) find(e, '⚠', 3, 'who-follow', `${whoName(e.who)} (${t.label}) ไม่มีบทตามผลของตัวเอง ${noA.length}/${er.outs.filter(x => !x.dead).length} ผล: ${noA.map(x => x.label + ' [' + x.who + ']').join(' · ')}${P[e.who] ? ' — ชาวเฟิร์นเวล/ผู้มาเยือน: VillageMind ไม่อ่านธง cr_ (js/village-mind.js:188) ได้ยินแค่ STORY_REACT.cross กลาง' : ' — StoryCast.REACT (js/story-cast.js:80) ไม่มีบรรทัด cr(\'' + e.id + '\', n) ของผลนี้'}`, atLine('story-cast.js', 'const REACT = ['));
  }
  if (e.fallback && !e.until) find(e, '⚠', 1, 'fb-dead', 'มี fallback แต่ไม่มี until → หน้าต่างไม่เคยปิด fallback ไม่มีวันเกิด');
  if (!e.fallback && e.until) {   /* the real path with no fallback: the window closes while `when` is still true → Crossroads.expire */
    const next = STAGES[idx(e.until) + 1] || 'end', g = stock(gAt(next)), S = stubS(e); for (const x of CR.EVENTS) if (x !== e) M.set(g, 'cr_' + x.id, 'skip');
    for (const m of String(e.when || '').matchAll(/flag\(g, *'(\w+)'\)/g)) if (M.flag(g, m[1]) == null) M.set(g, m[1], 9);   /* when names a flag (luna: ruinStudy) — the case where it is true */
    let news = []; try { news = CR.expire(g, S) } catch (x) { errs.push(e.id + '#expire: ' + x.message) }
    er.nofbNews = news; const empty = news.find(t => /:\s*$/.test(t));
    if (empty) find(e, '⚠', 1, 'nofb', `ไม่มี fallback — หน้าต่างปิดตอนที่${e.companion ? 'ยังมี' + whoName(e.companion) + 'ในทีม' : 'เงื่อนไข when ยังจริง'} Crossroads.expire ขึ้นข่าวว่าง "${empty}" (เล่นจริงในตัวจำลอง ช่วง ${next})`, atLine('crossroads.js', 'const lines = e.fallback ? (e.fallback'));
  }

  /* gate 4 · the speaker is there */
  const g4 = [];
  if (e.who) {
    const c = castOf(e.who), p = P[e.who];
    if (!c && !p && e.who !== 'sib') find(e, '✗', 4, 'who-missing', `who '${e.who}' ไม่มีใน StoryCast.CAST / VillageLife.P`);
    let face = null; try { face = SC.face(e.who) } catch (x) { } if (!face?.src || (fs.existsSync(path.join(ROOT, 'assets')) && !fs.existsSync(path.join(ROOT, face.src)))) find(e, '⚠', 4, 'face', `who '${e.who}' ไม่มีภาพหน้า (${face?.src || 'StoryCast.face ไม่คืนภาพ'})`);
    if (c && c.from && idx(c.from) > idx(stage)) find(e, '✗', 4, 'cast-from', `${c.n} เข้าเรื่องที่ช่วง ${c.from} แต่หน้าต่างเปิดตั้งแต่ ${stage}`);
    const home = c?.town || (p ? (e.companion === e.who ? null : p.from || 'fernvale') : null);
    for (const t of towns) if (home && t !== home && !mentions(e.who, scene)) g4.push(t);
    if (g4.length) find(e, '⚠', 4, 'away', `หน้า ${whoName(e.who)} (บ้าน ${nameOfTown(home)}) ขึ้นที่ ${g4.map(nameOfTown).join(', ')} แต่ฉาก/cast ไม่ได้เอ่ยชื่อ — อยู่ที่นั่นจริงไหม`);
    if (e.cast && !mentions(e.who, e.cast)) { const other = TIER.namesIn(e.cast).filter(x => x !== e.who); if (other.length || !mentions(e.who, e.text)) find(e, '⚠', 4, 'who-scene', `who = ${whoName(e.who)} แต่ cast = "${e.cast}"${other.length ? ' (คนอื่นในทะเบียน: ' + other.join(', ') + ')' : ''}${mentions(e.who, e.text) ? '' : ' และข้อความไม่เอ่ยชื่อ'} — หน้าที่ขึ้นไม่ใช่คนในฉาก (แบบ fugitive v98.1253)`) }
  }
  er.away = g4;
  /* gate 5 · town reachable through the window */
  er.town = {};
  for (const t of towns) {
    if (!e.towns) { er.town[t] = win.some(s => !gateOf(t, gAt(s))) ? 'เปิด' : 'ปิดตลอด'; continue }   /* any town: one shut town is not a block */
    if (!WORLD_TOWNS.has(t)) { find(e, '✗', 5, 'town:' + t, `เมือง '${t}' ไม่มีใน WorldGen.TOWNS`); continue }
    if (!placed(t)) find(e, '✗', 5, 'placed:' + t, `เมือง ${nameOfTown(t)} ไม่ถูกวางบนแผนที่จริง (seed 1/12345)`);
    const shut = win.filter(s => gateOf(t, gAt(s)));
    er.town[t] = shut.length === win.length ? 'ปิดตลอด' : shut.length ? 'ปิด ' + shut.join(',') : 'เปิด';
    if (shut.length === win.length) find(e, '✗', 5, 'shut:' + t, `${nameOfTown(t)} ประตูปิดตลอดหน้าต่าง ${win.join('→')} (${gateOf(t, gAt(shut[0]))})`);
    else if (shut.length) find(e, '⚠', 5, 'shut-part:' + t, `${nameOfTown(t)} ประตูปิดช่วง ${shut.join(',')} ของหน้าต่าง`);
  }
  if (!e.towns && !towns.some(t => er.town[t] === 'เปิด')) find(e, '✗', 5, 'anytown-shut', 'ไม่มีเมืองไหนเข้าได้ตลอดหน้าต่าง');
  if (!e.towns) find(e, '⚠', 5, 'anytown', 'ไม่มี towns → ขึ้นได้ทุกเมือง (Crossroads.eligible: !e.towns) — ตั้งใจหรือไม่ · ฉากผูกกับ who ' + (e.who ? whoName(e.who) : '—'));
  /* gate 6 · both leads */
  for (const lead of ['male', 'female']) {
    LEAD = lead; const g = gAt(stage), S = stubS(e); let vs = []; try { vs = CR.voices(g, S, e) } catch (x) { errs.push(e.id + ' voices: ' + x.message) }
    const sib = vs.find(v => v.who === 'sib'); voiceRows.push({ e, lead, vs });
    if (!sib) find(e, '✗', 6, 'voice:' + lead, `ตัวเอก${lead === 'male' ? 'ชาย' : 'หญิง'}: พี่/น้องไม่พูดอะไรเลย (Crossroads.voices)`);
    for (const v of vs) if (badText(v.text) || /\{/.test(v.text)) find(e, '✗', 6, 'voicetext:' + lead + ':' + v.who, `ตัวเอก${lead === 'male' ? 'ชาย' : 'หญิง'}: ${v.name} พูด "${md(v.text, 80)}"`);
  }
  LEAD = 'male';
  for (const [k, t] of [['text', e.text], ...e.choices.map((c, i) => ['label' + i, c.label]), ...er.outs.flatMap(o => o.lines.map((t, j) => ['res' + o.i + o.how + j, t]))]) if (SIB_WORD.test(t)) find(e, '⚠', 6, 'sibword:' + k, `คำ "${SIB_WORD.exec(t)[1]}" ในข้อความ — ถ้าหมายถึงพี่/น้องของตัวเอกจะผิดฝั่งตัวเอกอีกคน: "${md(t, 70)}"`);
  /* gate 7 · the scene itself at the stage the window opens */
  for (const [k, t] of [['text', e.text], ['cast', e.cast || ''], ...e.choices.map((c, i) => ['label' + i, c.label])]) if (t && !gateOkAt(gAt(stage), t)) find(e, '✗', 7, 'gate-scene:' + k, `ตัวฉาก (${k}) ผ่านตัวกรองความรู้ไม่ได้ที่ช่วง ${stage} "${md(t, 70)}"`);
  /* gate 9 · tier of the cast line */
  if (e.cast && !e.who) { const hit = TIER.namesIn(e.cast); if (hit.length) find(e, '⚠', 9, 'cast-named', `คนมีชื่อ ${hit.map(id => whoName(id) + ' (' + TIER.tierOf(id).label + ')').join(', ')} เป็นแค่ cast ไม่มี who → ไม่มีหน้า ไม่มีบทตามผลของตัวเอง`); else if (/^(ท่านหญิง|นายเรือ|นายกอง|ผู้แทน|ผู้ใหญ่บ้าน|ลุง|ป้า|ผู้กอง|เซอร์|อาจารย์)(?!คาราวาน|หมู่บ้าน|เมือง|ทหาร|ค่าย|เรือ|ฝ่าย|ชาว)\S/.test(e.cast)) find(e, '⚠', 9, 'cast-newname', `cast "${e.cast}" มีชื่อเฉพาะแต่ไม่อยู่ในทะเบียนคนใด (VillageLife.P · Settlements.LOCALS · StoryCast.CAST)`) }
  er.tier = e.who ? TIER.tierOf(e.who).tier : (TIER.namesIn(e.cast).length ? TIER.tierOf(TIER.namesIn(e.cast)[0]).tier + '·cast' : 3);
  evRows.push(er);
}

/* v98.1461 · gate 5b (TODO §10 WE3 · "when เป็นจริงได้จริงไหม"): (a) `when` is true somewhere in the window when the flags it names are set (and false with none set is fine)
   (b) every flag a `when` names is WRITTEN somewhere in js/ (setf / bump / M.set / set(g,'x')) — by something other than this crossroad itself. A flag nobody writes = the crossroad never opens. */
const ALLJS = fs.readdirSync(path.join(ROOT, 'js')).filter(f => f.endsWith('.js')).map(f => [f, fs.readFileSync(path.join(ROOT, 'js', f), 'utf8')]);
const writersOf = name => { const re = new RegExp("(?:setf|bump|setFlag|\\.set|\\bset)\\(\\s*[^,()]+,\\s*'" + name + "'"); return ALLJS.filter(([, t]) => re.test(t)).map(([f]) => f) };
const NOT_FLAG = new Set(['ending', 'crDay']), CR_IDS = new Set(CR.EVENTS.map(x => x.id));   /* written by the endings / by every crossroad · cr_<id> = Crossroads writes it for every event · lean_<side> = lean() */
for (const e of EVENTS) {
  if (typeof e.when !== 'function') continue;
  const src = String(e.when), names = [...new Set([...src.matchAll(/(?:flag|fl)\(g, *'(\w+)'\)/g)].map(m => m[1]))];
  const stage = e.from || 'free', win = STAGES.slice(idx(stage), e.until ? idx(e.until) + 1 : STAGES.length);
  let ever = false;
  for (const st of win) { for (let mask = 0; mask < (1 << Math.min(names.length, 6)) * 3; mask++) { const v = [9, 'yes', true][mask % 3], bits = Math.floor(mask / 3); for (const job of /jobIs/.test(src) ? ['warrior', 'guardian', 'ranger', 'rogue', 'mage', 'cleric'] : [null]) { const g = stock(gAt(st)); if (job) g.village.character.job = job; names.forEach((n, i) => { if (bits >> i & 1) M.set(g, n, v) }); try { if (e.when(g, stubS(e))) { ever = true; break } } catch (x) { } } if (ever) break } if (ever) break }   /* v98.1465 · a class event (jobIs) is tried with every job */
  if (!ever && !/mayaHeld|collar|E\(\)|inf\(|at\(/.test(src)) find(e, '✗', 5, 'when-never', `เงื่อนไข when ไม่เคยเป็นจริงในหน้าต่าง ${win[0]}–${win[win.length - 1]} แม้ตั้งธงที่อ้าง (${names.join(', ') || '—'}) แล้ว → ทางแยกนี้ไม่มีวันเกิด`);
  for (const n of names) if (!NOT_FLAG.has(n) && !(n.startsWith('cr_') && CR_IDS.has(n.slice(3))) && !/^lean_(light|shadow|crown|north|village)$/.test(n)) { const w = writersOf(n);
    if (!w.length) find(e, '✗', 5, 'when-flag:' + n, `when อ่านธง \`${n}\` แต่ไม่มีโค้ดไหนใน js/ เขียนธงนี้ → ทางแยกนี้ไม่มีวันเกิด`) }
}
/* REACT / NEWS that point at an outcome that cannot happen */
for (const [id, o] of Object.entries(CRREAD)) for (const [v, at] of Object.entries(o)) { const ev = CR.byId[id], fake = { id }; if (ONLY && id !== ONLY) continue; if (!ev) find(fake, '✗', 2, 'react-noevent:' + v, `อ้างทางแยก ${id} ที่ไม่มี`, at[0].at); else if (v !== 'fb' && (+v < 1 || +v > ev.choices.length)) find(ev, '✗', 2, 'react-badchoice:' + v, `${id} มี ${ev.choices.length} ทาง แต่อ้างทางที่ ${v}`, at[0].at); else if (v === 'fb' && !ev.fallback) find(ev, '✗', 2, 'react-nofb', `${id} ไม่มี fallback แต่อ้าง 'fb'`, at[0].at) }
/* flags written by a crossroad that nobody reads anywhere */
const deadFlags = {}; for (const r of rows) for (const k of r.flagKeys || []) if (!readersOf(k).filter(x => !(x.cat === 'ทางแยก')).length && !readersOf(k).length) (deadFlags[k] ||= new Set()).add(r.e.id);
for (const [k, s] of Object.entries(deadFlags)) for (const id of s) find(CR.byId[id], '⚠', 2, 'deadflag:' + k, `ธง ${k} ถูกเขียนแต่ไม่มีไฟล์ไหนอ่านเลย`, atLine('crossroads.js', "'" + k + "'"));

/* ---------- gate 10 · World Event (TODO ข้อ 10 / U6) ---------- */
const WE = { data: fs.existsSync(path.join(ROOT, 'js', 'world-events-data.js')), cands: EVENTS.filter(e => /^(dragon|nirasa|nolasa|palasa|nulasa|noluth|urathal|mirnul|nirtal)/i.test(e.id) || arr(e.towns).some(t => ['nirasa', 'nolasa', 'palasa', 'nulasa'].includes(t))).map(e => e.id) };

/* ---------- tests that must still pass (TODO HANDOFF H3) ---------- */
const runTool = f => { try { const out = cp.execFileSync(process.execPath, [path.join(__dirname, f)], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 180000 }); return { ok: true, tail: out.trim().split('\n').slice(-1).join(' ') } } catch (e) { return { ok: false, tail: String(e.stdout || e.message).trim().split('\n').slice(-2).join(' · ') } } };
const tests = ONLY || argv.includes('--no-tests') ? [] : ['test-crossroads.cjs', 'audit-story-progress.cjs'].map(f => [f, runTool(f)]);

/* ---------- summary ---------- */
const xs = F.filter(f => f.sev === '✗'), ws = F.filter(f => f.sev === '⚠');
const GATE_NAME = { 1: 'ข้อความ·ธง·ราคา', 2: 'มีคนอ่านผล', 3: 'ผู้พูดมีบทตาม', 4: 'ผู้พูดอยู่จริง', 5: 'เมืองเข้าได้', 6: 'พี่ชาย/พี่สาว', 7: 'ไม่พูดล่วงหน้า', 8: 'ไม่ตาย·วันละ 1', 9: 'ระดับ cast', 10: 'World Event' };
const whoRows = rows.filter(r => r.e.who), cnt = a => a.reduce((o, x) => (o[x] = (o[x] || 0) + 1, o), {});
const sum = { events: EVENTS.length, outcomes: rows.length, x: xs.length, warn: ws.length, byGate: Object.fromEntries(Object.keys(GATE_NAME).map(k => [k, { x: xs.filter(f => f.gate === +k).length, w: ws.filter(f => f.gate === +k).length }])), who: cnt(whoRows.map(r => r.who)), read: cnt(rows.filter(r => !r.dead).map(r => r.read)), noCost: rows.filter(r => !r.dead && !r.cost.length).length, err: errs.length, stageErr: stageErr.length, tests: tests.map(([f, r]) => f + ' ' + (r.ok ? 'ผ่าน' : 'ไม่ผ่าน')) };

/* ---------- report ---------- */
const nm = id => id ? whoName(id) : '—';
let o = `# รายงานตรวจทางแยก/เหตุการณ์ (Master Audit ข้อ 1ฉ)\n\n> สร้างโดย \`node tools/audit-crossroads.cjs --write\` · ${new Date().toISOString().slice(0, 10)} · รายงานอย่างเดียว ไม่แก้บท/ธง/โค้ดเกม · skill \`.claude/skills/crossroads-authoring/SKILL.md\` · TODO HANDOFF H3\n> เล่นทุกทางแยก × ทุกผล (ทางเลือก × ชนะ/แพ้ · ทอยผ่าน/พลาด · หน้าต่างปิด \`fb\` ผ่าน \`Crossroads.expire\` จริง) บนเซฟจำลอง ด้วยโมดูลจริง (\`tools/lib/crossroads-sim.cjs\`) · ✗ = ต้องแก้ · ⚠ = ผู้สร้าง/คนอ่านตัดสิน · ตัวเลข \`file:line\` ชี้ที่มา\n\n`;
o += `## สรุป\n- ทางแยก ${sum.events} · ผลที่เล่น ${sum.outcomes} · **✗ ${sum.x}** · ⚠ ${sum.warn}${errs.length ? ' · error ' + errs.length : ''}${stageErr.length ? ' · stage error ' + stageErr.length : ''}\n`;
o += `- ตามประตู: ${Object.entries(sum.byGate).map(([k, v]) => k + ' ' + GATE_NAME[k] + ' ✗' + v.x + '/⚠' + v.w).join(' · ')}\n`;
o += `- ผู้พูด (\`who\`) มีบทตามผล: A ${sum.who.A || 0} · B ${sum.who.B || 0} (ชาวเฟิร์นเวล: ได้ยินแค่ STORY_REACT.cross กลาง — VillageMind ไม่อ่านธง \`cr_\` js/village-mind.js:188) · C ${sum.who.C || 0} (ตัวละครเนื้อเรื่องไม่มีบทตามผลนี้) · จาก ${whoRows.length} ผลที่มี who\n`;
o += `- ผลที่มีคนอ่านในเกม ✓ ${sum.read['✓'] || 0} · อ่านแค่บทส่งท้าย ${sum.read['จบ'] || 0} · ไม่มีใครอ่านเฉพาะ ${sum.read['—'] || 0} · ผลที่ไม่มีราคาที่วัดได้เลย ${sum.noCost}\n`;
o += `- เทสต์เดิม: ${tests.length ? tests.map(([f, r]) => '`tools/' + f + '` ' + (r.ok ? 'ผ่าน' : '**ไม่ผ่าน**') + ' (' + md(r.tail, 90) + ')').join(' · ') : 'ไม่ได้รัน (--id / --no-tests)'} · e2e \`tools/e2e-fernvale-crossroad*.cjs\` รันแยก (Playwright \`--trace off\`)\n`;
o += `- World Event (ข้อ 10): \`js/world-events-data.js\` ${WE.data ? 'มี' : '**ยังไม่มี**'} — WE1–WE6 ยังรอ (TODO ข้อ 10 · U6) · ทางแยกที่แตะเรื่องระดับโลก/แคว้นอื่น ${WE.cands.length} อันอยู่ในหมวด ⏸ "unknown / blocked-by-lore" ด้านล่าง — ไม่เดาความเชื่อมโยง\n`;
if (errs.length) o += `- ⚠ error ระหว่างจำลอง: ${md(errs.join(' | '), 400)}\n`;

o += `\n## ตารางทางแยก (หนึ่งแถวต่อทางแยก)\nระดับ = ระดับของ who (หรือคนใน cast) · หน้าต่าง = from→until · ทางเลือก = กลไก (– ข้อความ · ⚔ สู้ · 🎲 ทอย · 🎒 ใช้ของ · $ ราคาเงิน · ★ ตามอาชีพ) · เมือง: เปิด/ปิด ตลอดหน้าต่าง · who A/B/C = นับผล\n\n| ทางแยก | who (ระดับ) | cast | เมือง | หน้าต่าง | ทางเลือก | fb | who ตามผล | ✗ | ⚠ |\n|---|---|---|---|---|---|---|---|---|---|\n`;
for (const er of evRows) { const e = er.e, f = F.filter(x => x.id === e.id), wc = cnt(er.outs.filter(x => e.who).map(x => x.who)); o += `| \`${e.id}\` ${e.icon} ${md(e.title, 30)} | ${nm(e.who)} (${er.tier}) | ${md(e.cast, 36)} | ${e.towns ? e.towns.map(t => nameOfTown(t) + (er.town[t] && er.town[t] !== 'เปิด' ? ' [' + er.town[t] + ']' : '')).join(', ') : '**ทุกเมือง**'} | ${e.from}→${e.until || '∞'} | ${e.choices.map((c, i) => ({ fight: '⚔', check: '🎲', need: '🎒' })[CR.modeOf(c.mech)] || '–').map((m, i) => m + (e.choices[i].cost ? '$' + e.choices[i].cost : '') + (er.cls.includes(i) ? '★' : '')).join(' ')} | ${e.fallback ? (e.until ? '✓' : 'ไม่เกิด') : '—'} | ${e.who ? Object.entries(wc).map(([k, v]) => k + v).join(' ') : '—'} | ${f.filter(x => x.sev === '✗').length || ''} | ${f.filter(x => x.sev === '⚠').length || ''} |\n` }

o += `\n## ทางแยก × ผล\nธง = ที่ผลนี้เขียน (ไม่นับ \`crDay\`) · แนวโน้ม = lean ที่ขึ้นมากสุด (= ที่หมู่บ้านได้ยิน js/world-map.js:842) · ราคา/ได้ = ชื่อเสียง (Factions.add) เงิน ของ เวลา Mip · ผู้อ่าน = ใครอ่านผลนี้ในเกม (บท = บทคน · ระบบ · ทางแยก = when/ทางเลือกของอันอื่น · จบ = บทส่งท้ายเท่านั้น) · who = บทตามผลของผู้พูด (A มีบทใหม่ · B ชาวเฟิร์นเวลได้แค่ STORY_REACT.cross · C ไม่มี · — ไม่มี who)\n\n| ทางแยก | ผล | ธง | แนวโน้ม | ราคา | ได้ | ข้อความแรก | ผู้อ่าน | who |\n|---|---|---|---|---|---|---|---|---|\n`;
for (const r of rows) o += `| \`${r.e.id}\` | ${md(r.label, 44)}${r.dead ? ' (ไม่เกิด)' : ''} | ${md(Object.entries(r.flags || {}).filter(([k]) => k !== 'crDay').map(([k, v]) => k + '=' + JSON.stringify(v)).join(' '), 70)} | ${r.kind || ''} | ${md(r.cost?.join(' ') || '—', 50)} | ${md(r.gain?.join(' ') || '', 40)} | ${md(r.lines[0] || (r.news && r.news[0]) || '', 60)} | ${r.dead ? '' : r.read === '✓' ? md([...new Set(r.readers.filter(x => x.cat !== 'จบ').map(x => x.cat + ' ' + x.at))].slice(0, 3).join(' · '), 110) : r.read === 'จบ' ? 'จบเท่านั้น' : '—'} | ${r.who}${r.who === 'A' ? ' +' + r.whoAdd.length : ''} |\n`;

o += `\n## ข้อพบตามประตู\n`;
for (const k of Object.keys(GATE_NAME)) { const fs_ = F.filter(f => f.gate === +k); if (!fs_.length) { if (+k !== 10) o += `\n### ${k} · ${GATE_NAME[k]} — ไม่พบ\n`; continue } o += `\n### ${k} · ${GATE_NAME[k]} — ✗ ${fs_.filter(f => f.sev === '✗').length} · ⚠ ${fs_.filter(f => f.sev === '⚠').length}\n`; for (const f of [...fs_.filter(f => f.sev === '✗'), ...fs_.filter(f => f.sev === '⚠')]) o += `- ${f.sev} \`${f.id}\` ${md(f.text, 260)} · \`${f.at}\`\n` }

o += `\n## เสียงทีม (Crossroads.voices) · ตัวเอกชาย / ตัวเอกหญิง\nพี่/น้องเลือกตามนิสัย (sibSister = น้องสาวของตัวเอกชาย · sibBrother = พี่ชายของตัวเอกหญิง) · ข้อความตัวอย่างวันที่ 5\n\n| ทางแยก | ตัวเอกชาย (น้องสาวพูด) | ตัวเอกหญิง (พี่ชายพูด) |\n|---|---|---|\n`;
for (const er of evRows) { const v = lead => voiceRows.find(x => x.e === er.e && x.lead === lead)?.vs.map(x => x.name + ' → ' + (x.pick + 1) + ': ' + x.text).join(' / ') || '✗ ไม่มี'; o += `| \`${er.e.id}\` | ${md(v('male'), 120)} | ${md(v('female'), 120)} |\n` }

o += `\n## ⏸ ยังไม่ได้ตรวจ / ตรวจไม่ได้ด้วยเครื่องมือนี้\n- (v98.1461 ตรวจแล้วบางส่วน: ด่าน 5 when-never / when-flag — ธงที่ when อ่านมีคนเขียน · ยังไม่ได้ไล่ลำดับว่าธงนั้นเขียนก่อนหน้าต่างปิด) **เงื่อนไข \`when\` เป็นจริงได้จริงไหมระหว่างเล่น** (ธงที่ต้องมาก่อน เช่น \`ruinStudy\` \`dragonLore\` \`mipJoined\` \`faithView\`) — ดู \`tools/audit-story-progress.cjs\` และ \`tools/audit-town.cjs\` ภาค E (หน้าต่าง × ประตู × when)\n- **การวางคนในแผนที่เดินได้** (\`js/world-map.js:883\` TW.person / anchor) — ต้องดูในเกม/e2e \`tools/e2e-fernvale-crossroad*.cjs\`\n- **ความหมายของราคา** — เครื่องมือวัดได้แค่ชื่อเสียง/เงิน/ของ/เวลา/Mip · ราคาที่เป็นธงเรื่อง (เช่น ขบวนช้า ข้าวถูกยึด) ต้องคนอ่าน\n- **คำเรื่องตาย** — ค้นด้วยคำ ต้องอ่านบริบท\n- **World Event (ข้อ 10 · U6)** — ระบบยังไม่มี (\`js/world-events-data.js\` ${WE.data ? 'มี' : 'ไม่มี'}) · ทางแยกที่แตะเรื่องระดับโลก/แคว้นเพื่อนบ้าน: ${WE.cands.map(x => '`' + x + '`').join(' ')} → หมวด **unknown / blocked-by-lore** (WE1–WE6 รอ \`docs/lore/GAME-ERA.md\` · \`WORLD-GEOGRAPHY.md\` · U6) — ห้ามเดาว่าอันไหนจะกลายเป็น World Event\n`;

/* ---------- console · baseline · write ---------- */
if (ONLY) {
  const er = evRows[0], e = er.e; console.log(`${e.icon} ${e.id} · ${e.title} · who ${nm(e.who)} (ระดับ ${er.tier}) · cast ${e.cast || '—'} · ${e.from}→${e.until || '∞'} · เมือง ${(e.towns || ['ทุกเมือง']).join(',')}`);
  for (const r of er.outs) console.log(` ▸ ${r.label}${r.dead ? ' (ไม่เกิด)' : ''} · ธง ${JSON.stringify(r.flags || {})} · lean ${r.kind || ''} · ราคา ${r.cost?.join(' ') || '—'} · ได้ ${r.gain?.join(' ') || '—'} · อ่าน ${r.read || ''} · who ${r.who}\n   ${md(r.lines.join(' / '), 300)}`);
  for (const f of F) console.log(` ${f.sev} [${f.gate}] ${f.text} · ${f.at}`);
} else console.log(JSON.stringify(sum, null, 1));
const BL = (() => { try { return require('./lib/audit-baseline.cjs') } catch (e) { return null } })();
if (BL && !ONLY) BL.run('audit-crossroads', F.map(f => ({ key: f.key, sev: f.sev, text: f.text })), argv);
if (argv.includes('--write') && !ONLY) { fs.mkdirSync(path.join(ROOT, 'docs', 'audit'), { recursive: true }); fs.writeFileSync(path.join(ROOT, 'docs', 'audit', 'CROSSROADS-AUDIT-TH.md'), o); console.log('written docs/audit/CROSSROADS-AUDIT-TH.md') }
