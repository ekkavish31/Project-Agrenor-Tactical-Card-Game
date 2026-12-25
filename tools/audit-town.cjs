/* node tools/audit-town.cjs [--write] [--town <id>] [--check] [--write-baseline] — Master Audit ข้อ 1จ "เมือง" (skill .claude/skills/town-authoring · TODO HANDOFF H2).
   REPORT ONLY — never edits a town, a line or a map. Reads js/ the way the game does (node, no DOM) and the 48.15 TB1 files only through their public API (read-only).
   Town list is DYNAMIC: Settlements.SETTLEMENTS ∪ WorldGen.TOWNS ∪ TownWalkMaps.TOWNS ∪ DialogueBackdrops.TOWNS ∪ TownEnclosure.table ∪ towns named by
   crossroads / main quests / story cast → a new town (48.15) is checked without editing this tool.
     A · registries: every place a town must be written (identity · map placement on the real map, 3 seeds · people · services · events · crossroads · quests · art ·
         backdrop · enclosure · walk map · Fernvale-type map · other systems) → ✓ / ✗ missing / ⚠ borrowed or proposal, each with file:line.
     B · layer card TL0–TL4 per town (identity · story · state · what the player does · relations).
     C · situation matrix: town × story stage (intro + 7) × ending (4) through the real modules (MainStory.advanceTo · StoryCast.locals · TownServices.list ·
         Crossroads.eligible · MainQuests.stepAt · StoryWorld.describe · MainStory.infection · the two shut gates of js/world-map.js:901–902).
         ✗ = something the player needs (crossroad · quest step) is open while the gate is shut · a line gate-blocked by the knowledge gate (VillageMind.gateOk) that the
         town MENU still shows (js/world-map.js:929 picks lines straight from StoryCast.locals — only the walk map goes through Mind.talkLocal) · ⚠ = after the ending a town
         person still talks as if the war goes on (word search — read it).
     D · policy axis: town × 5 policies (Settlements.POLICIES) → prices · events that can come (js/town-events.js) · walk version of the event.
     E · G1 town: every crossroad / main-quest step of the town: its stage window × gate · quest station exists in the walk map.
     F · density (tools/report-town-density.cjs --json, merged) · tier names TownBuilder vs density standard.
   --town <id> → one card on the console · --write → docs/audit/TOWN-AUDIT-TH.md · --check / --write-baseline → tools/lib/audit-baseline.cjs (docs/audit/baselines/audit-town.json). */
'use strict';
global.window = global; global.self = global;
const fs = require('fs'), path = require('path'), cp = require('child_process'), ROOT = path.join(__dirname, '..'), J = f => require('../js/' + f);
const argv = process.argv, ONLY = argv.includes('--town') ? argv[argv.indexOf('--town') + 1] : null;
J('village-life.js'); J('village-lines.js'); const ST = J('settlements.js'); global.Settlements = ST; const M = global.MainStory = J('main-story.js');
global.Factions = J('factions.js'); global.StoryWorld = J('story-world.js'); const SC = J('story-cast.js');
J('adventure-data.js'); J('crossroads.js'); J('main-quests.js'); J('town-services.js'); J('town-events.js');
J('world-norchorthal.js'); J('world-scale.js'); J('world-gen.js');
J('town-walk-maps.js'); J('town-builder.js'); J('town-maps.js'); J('place-catalog.js'); J('dialogue-backdrops.js'); J('town-enclosure.js');
J('estates.js'); J('law.js'); J('offices.js'); J('bounties.js');
const { create: mindCreate } = J('village-mind.js');
const GG = globalThis, CR = GG.Crossroads, MQ = GG.MainQuests, TS = GG.TownServices, TE = GG.TownEvents, WG = GG.WorldGen, TW = GG.TownWalkMaps, TB = GG.TownBuilder, TM = GG.TownMaps, PC = GG.PlaceCatalog, DB = GG.DialogueBackdrops, TEnc = GG.TownEnclosure, SW = GG.StoryWorld;
const L = GG.VillageLines, P = GG.VillageLife.P, TIER = require('./lib/npc-tier.cjs')();
const arr = x => Array.isArray(x) ? x : x ? [x] : [];
const md = (s, n = 110) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ').slice(0, n);
const SRC = {}; const srcOf = f => SRC[f] ||= fs.readFileSync(path.join(ROOT, f), 'utf8').split('\n');
/* file:line of the first line matching re (string → includes) */
const at = (f, re) => { const ls = srcOf(f); for (let i = 0; i < ls.length; i++) if (typeof re === 'string' ? ls[i].includes(re) : re.test(ls[i])) return f + ':' + (i + 1); return f };

/* ---------- world state (as tools/audit-npc-situations.cjs) ---------- */
const STAGES = M.STAGES.map(s => s.id).filter(s => s !== 'end'), ENDINGS = ['third', 'light', 'shadow', 'aldren'], stageErr = [];
const gAt = (stage, flags = {}) => { const g = { day: 3, village: { coins: 0, bag: {}, character: { level: 1, xp: 0 }, story: { mode: stage === 'intro' ? 'active' : 'done' }, heroName: 'เอรา' } }; try { M.advanceTo(g, stage, { silent: true }) } catch (e) { stageErr.push(stage + ': ' + e.message) } if (stage === 'intro') g.village.story.mode = 'active'; for (const [k, v] of Object.entries(flags)) M.set(g, k, v); return g };
const gEnd = en => gAt('end', { ending: en });
let G = gAt('free'), T = 100;
global.WorldState = { game: () => G, heroName: () => 'เอรา', period: () => 'day', now: () => ({ day: G.day || 3, hour: 10 }) };
const mem = () => { const d = {}; return { getItem: k => d[k] ?? null, setItem: (k, v) => { d[k] = String(v) } } };
const seeded = (s = 7) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const newMind = () => mindCreate({ lines: L, people: P, storage: mem(), rng: seeded(3), clock: () => T, heroName: () => 'เอรา', draftBeats: false });
const stubS = () => ({ gold: 9999, potions: 9, food: 9, hp: 30, maxHp: 30, party: [{ key: 'sib', name: 'น้อง' }], bench: [], day: G.day || 3, hour: 10, bag: {}, cargo: {}, done: {}, law: {}, svcUsed: {} });
const warOf = g => { try { return M.war(g) || 0 } catch (e) { return 0 } };
/* the two shut gates of js/world-map.js townVisit */
const gateOf = (id, g) => { const s = ST.SETTLEMENTS[id]; if (!s) return ''; const keep = G; G = g; try { if (s.enemyGate && warOf(g) >= 1) return 'ปิด (เมืองศัตรูระหว่างสงคราม · js/world-map.js:901)'; if (s.capital && !TS.capitalOpen()) return 'ปิด (นครหลวงจนจบบทนำ · js/world-map.js:902)'; return '' } finally { G = keep } };

/* ---------- the town list (dynamic) ---------- */
const realW = []; for (const seed of [1, 12345, 987654321]) { try { realW.push(WG.generate(seed)) } catch (e) { stageErr.push('WorldGen.generate ' + seed + ': ' + e.message) } }
const crossTowns = {}; for (const e of CR.EVENTS) for (const t of arr(e.towns)) (crossTowns[t] ||= []).push(e);
const questTowns = {}; for (const s of MQ.STEPS) if (s.town && s.town !== 'any') (questTowns[s.town] ||= []).push(s);
const castTowns = {}; for (const c of SC.CAST) (castTowns[c.town] ||= []).push(c);
const encTable = TEnc.table || {};
const ids = [...new Set([...Object.keys(ST.SETTLEMENTS), ...WG.TOWNS.map(t => t.id), ...(TW.TOWNS || []), ...Object.keys(DB.TOWNS || {}).filter(k => k !== 'home'), ...Object.keys(encTable), ...Object.keys(crossTowns), ...Object.keys(questTowns), ...Object.keys(castTowns), ...Object.keys(ST.LOCALS || {})])].filter(id => !ONLY || id === ONLY);
const HOME = 'fernvale';   /* the home village: its own map (village-town.html) and people (VillageLife.P) — not a world-map town */
const nameOf = id => ST.SETTLEMENTS[id]?.name || WG.TOWNS.find(t => t.id === id)?.name || MQ.TOWN?.[id] || id;

/* ---------- findings (also the --check baseline) ---------- */
const F = [];   /* { town, sev: '✗' | '⚠', sec, key, text, at } */
const find = (town, sev, sec, key, text, where = '') => F.push({ town, sev, sec, key: sec + ':' + town + ':' + key, text, at: where });

/* ---------- A · registries ---------- */
const CITY_ART = (srcOf('js/world-map.js').join('\n').match(/const CITY_ART = new Set\(\[([^\]]*)\]/)?.[1] || '').match(/[a-z]+/g) || [];
const TOWN_PIC = Object.fromEntries([...(srcOf('js/world-map.js').join('\n').match(/const TOWN_PIC = \{([^}]*)\}/)?.[1] || '').matchAll(/(\w+): '(\w+)'/g)].map(m => [m[1], m[2]]));
const OFFICE_TOWN = {}; for (const [k, o] of Object.entries(GG.Offices.OFFICES || {})) { const t = o.town || o.at || o.place; if (t) (OFFICE_TOWN[t] ||= []).push(k) }
const reg = {};
for (const id of ids) {
  const s = ST.SETTLEMENTS[id], wg = WG.TOWNS.find(t => t.id === id), r = reg[id] = { id, name: nameOf(id), home: id === HOME };
  const row = (k, ok, val, where, sev = '✗', need = true) => { r[k] = { ok, val, at: where }; if (!ok && need) find(id, sev, 'A', k, val, where) };
  row('settlement', !!s, s ? `${s.size} · ${s.realm} · ผู้ปกครอง ${s.ruler} · ${s.leader || '—'}` : 'ไม่มีใน SETTLEMENTS', s ? at('js/settlements.js', new RegExp('^\\s+' + id + ': \\{')) : 'js/settlements.js:17');
  row('realm', !!ST.realmOf?.(id), ST.realmOf?.(id) || 'ไม่มีดินแดน', 'js/settlements.js REALMS', '⚠');
  if (!r.home) {
    row('worldgen', !!wg, wg ? wg.at ? `hex ${wg.at.join(",")}` : `side ${wg.side} · ${wg.biomes.join('/')}${wg.mark ? ' · mark ' + wg.mark.join(',') : ''}${wg.icon ? ' · ' + wg.icon : ''}` : 'ไม่มีใน WorldGen.TOWNS → ไม่อยู่บนแผนที่โลก', wg ? at('js/world-gen.js', "id: '" + id + "'") : 'js/world-gen.js:213');
    const placed = realW.map(w => w.towns.some(t => t.id === id)), np = placed.filter(Boolean).length;
    row('placed', !wg || np === realW.length, `วางบนแผนที่จริง ${np}/${realW.length} seed`, 'js/world-gen.js:164-166 (แผนที่จริง: ช่องที่ snap ไม่ได้/มี poi แล้ว = หายเงียบ)');
  }
  const loc = ST.LOCALS?.[id] || [], ids2 = ST.localIds?.(id) || [];
  row('locals', r.home || loc.length > 0, r.home ? 'ชาวเฟิร์นเวล ' + Object.keys(P).length + ' คน (VillageLife.P)' : loc.length + ' คน (LOCAL_ID ' + ids2.length + ')', r.home ? 'js/village-life.js' : at('js/settlements.js', new RegExp('^\\s+' + id + ': \\[\\[')), '✗');
  if (loc.length && ids2.length !== loc.length) find(id, '✗', 'A', 'localid', `LOCALS ${loc.length} คน แต่ LOCAL_ID ${ids2.length}`, at('js/settlements.js', 'const LOCAL_ID'));
  r.cast = (castTowns[id] || []).map(c => c.id); r.extra = Object.keys(SC.EXTRA?.[id] || {}).length; r.folk = Object.values(P).filter(p => p.from === id).map(p => p.id);
  r.svc = (TS.SVC[id] || []).map(o => o.key);
  r.cross = (crossTowns[id] || []).map(e => e.id); r.quests = (questTowns[id] || []).map(s => s.id);
  const db = DB.TOWNS?.[id];
  row('art', r.home || CITY_ART.includes(id) || !!TOWN_PIC[id], CITY_ART.includes(id) ? 'ภาพเมือง assets/world/settlements/' + id + '.webp' : TOWN_PIC[id] ? 'ยืมภาพประตูหมู่บ้าน gate-' + TOWN_PIC[id] : 'ไม่มีภาพในการ์ดเมือง', 'js/world-map.js:477 CITY_ART · :703 TOWN_PIC', '⚠');
  if (CITY_ART.includes(id) && !fs.existsSync(path.join(ROOT, 'assets/world/settlements/' + id + '.webp'))) find(id, '✗', 'A', 'artfile', 'CITY_ART มีชื่อแต่ไม่มีไฟล์ภาพ', 'assets/world/settlements/');
  row('backdrop', !!db, db ? (db === id || (id === HOME && db === 'square') ? 'ฉากของตัวเอง' : 'ยืมฉาก “' + db + '”') : 'ไม่มีฉากหลังบทสนทนา', at('js/dialogue-backdrops.js', 'const TOWNS'), '⚠');
  r.backdropBorrowed = db && db !== id && !(id === HOME);
  const en = encTable[id];
  row('enclosure', r.home || !!en, en ? en.type + ' · ' + (en.basis === 'canon' ? 'canon' : '[ข้อเสนอ]') : 'ไม่มีรั้ว/กำแพง', at('js/town-enclosure.js', 'const ENCLOSURE'), '⚠');
  r.walk = !!TW.has?.(id); r.fernMap = (() => { if (r.home) return 'แผนที่เฟิร์นเวล'; try { return TM.get(id) ? 'สร้างได้' : 'สร้างไม่ได้' } catch (e) { return 'error ' + e.message } })();
  if (!r.home && r.fernMap !== 'สร้างได้') find(id, '✗', 'A', 'fernmap', 'แผนที่แบบเฟิร์นเวล (TownMaps.get) ' + r.fernMap, 'js/town-maps.js:63');
  r.tbTier = (() => { try { return TB.specFor(id, {})?.tier || '—' } catch (e) { return 'error' } })();
  r.place = (PC.TOWNS || []).some(t => t.id === id);
  r.office = OFFICE_TOWN[id] || []; r.bounty = !!GG.Bounties.BOARD?.[id]; r.farmland = !!s?.farmland; r.priceLocal = Object.keys(SW.LOCAL?.[id] || {});
  r.events = !!s;   /* TownEvents.today needs a settlement */
}

/* ---------- C · situation matrix ---------- */
const WAR_ON = /(แนวหน้า|เกณฑ์|ใบเรียกพล|สงครามยัง|ศึกยัง|ทัพ.{0,6}(ยัง|กำลัง)|ระหว่างสงคราม)/;
const POINTS = [...STAGES, ...ENDINGS.map(e => 'end:' + e)];
const grid = {};   /* town → point → cell */
for (const pt of POINTS) {
  const g = pt.startsWith('end:') ? gEnd(pt.slice(4)) : gAt(pt); G = g; T += 10; const Mind = newMind();
  for (const id of ids) {
    if (id === HOME) continue;
    const c = { gate: gateOf(id, g) }, S = stubS();
    let lc = []; try { lc = SC.locals(g, id, ST.LOCALS?.[id] || []) } catch (e) { stageErr.push('locals ' + id + ' ' + pt + ': ' + e.message) }
    c.people = lc.length; c.lines = lc.reduce((a, x) => a + arr(x[2]).length, 0);
    c.blocked = lc.flatMap(([n, , ls, pid]) => arr(ls).filter(t => !Mind.gateOk(t)).map(t => ({ n, pid, t })));
    c.warAfter = pt.startsWith('end:') ? lc.flatMap(([n, , ls, pid]) => arr(ls).filter(t => WAR_ON.test(t) && Mind.gateOk(t)).map(t => ({ n, pid, t }))) : [];
    /* only the crossroads of THIS town (towns:[…]) — a crossroad with no towns (gouge) can come anywhere */
    const mine = CR.EVENTS.filter(e => arr(e.towns).includes(id)), el = (e, w) => { try { return CR.eligible(g, S, id, w ? e : { ...e, when: undefined }) } catch (x) { return false } };
    c.cross = mine.filter(e => el(e, true)).map(e => e.id); c.crossWin = mine.filter(e => el(e, false)).map(e => e.id);
    c.quest = (() => { try { return MQ.stepAt(g, id)?.id || '' } catch (e) { return '' } })();
    c.svc = (() => { try { return TS.list(S, id).length } catch (e) { return 0 } })();
    c.inf = (() => { try { return M.infection(g, id) || 0 } catch (e) { return 0 } })();
    c.news = (() => { try { return arr(SW.describe(g, id)).length } catch (e) { return 0 } })();
    (grid[id] ||= {})[pt] = c;
    if (c.gate && c.cross.length) find(id, '✗', 'C', pt + ':cross', `ประตู${c.gate} แต่ทางแยกเปิด: ${c.cross.join(', ')} → ผู้เล่นเข้าไม่ได้`, 'js/world-map.js:901-911');
    if (c.gate && c.quest) find(id, '✗', 'C', pt + ':quest', `ประตู${c.gate} แต่ขั้นเควส ${c.quest} อยู่ที่เมืองนี้ → ทางตัน`, 'js/world-map.js:901-917');
  }
}
/* read-verified candidates (a person read them — not a problem): text prefix → why */
const READ_OK = {
  'คนรับจ้างที่ถูกเกณฑ์ไปเริ่มกลับมา': 'อ่านแล้ว 4 ธ.ค.: พูดถึงคนที่ถูกเกณฑ์กลับบ้านหลังสงคราม = ถูกบริบทตอนจบ',
  'ได้ยินว่าสงครามเริ่มสงบ': 'อ่านแล้ว 4 ธ.ค.: สงครามสงบแล้ว แค่กลัวถูกเกณฑ์อีก = ถูกบริบท',
  'ประกาศหยุดขุดมาถึงประตูเมืองแล้ว': 'อ่านแล้ว 4 ธ.ค.: ป้ายเกณฑ์ถูกแกะออก = ถูกบริบทตอนจบ'
};
const readOk = t => Object.entries(READ_OK).find(([k]) => String(t).startsWith(k))?.[1] || '';
/* the town MENU shows a random line of StoryCast.locals with no knowledge gate (js/world-map.js:929 · 'people' :944) — only the walk map asks Mind.talkLocal (:940) */
const menuBlocked = {};
for (const id of Object.keys(grid)) for (const [pt, c] of Object.entries(grid[id])) for (const b of c.blocked) { const k = b.t; (menuBlocked[id] ||= new Map()); if (!menuBlocked[id].has(k)) menuBlocked[id].set(k, { ...b, pts: [] }); menuBlocked[id].get(k).pts.push(pt) }
for (const [id, mp] of Object.entries(menuBlocked)) for (const b of mp.values()) if (!grid[id][b.pts[0]].gate) find(id, '✗', 'C', 'menu:' + b.t.slice(0, 30), `เมนูเมืองแสดงบทที่ตัวกรองความรู้บล็อก (${b.pts.join('/')}) · ${b.n}: “${md(b.t, 70)}”`, 'js/world-map.js:929');
const warAfter = {}; for (const id of Object.keys(grid)) for (const en of ENDINGS) for (const w of grid[id]['end:' + en].warAfter) { const k = id + '|' + w.t; (warAfter[k] ||= { id, ...w, ens: new Set() }).ens.add(en) }
const whereLine = t => { const k = String(t).slice(0, 22); for (const f of ['js/story-cast.js', 'js/settlements.js']) { const a = at(f, k); if (a !== f) return a } return '?' };
for (const w of Object.values(warAfter)) { w.ok = readOk(w.t); if (!w.ok) find(w.id, '⚠', 'C', 'end:' + w.t.slice(0, 30), `หลังจบ (${[...w.ens].join('/')}) ${w.n} ยังพูดเหมือนสงครามยังอยู่: “${md(w.t, 70)}” (คำค้น — ต้องอ่าน)`, whereLine(w.t)) }

/* ---------- D · policy axis ---------- */
const POL = Object.keys(ST.POLICIES), polRows = {};
{ G = gAt('free'); const month = Math.floor((G.day || 1) / 28);
  for (const id of ids) { if (!ST.SETTLEMENTS[id] || id === HOME) continue;
    for (const pol of POL) { (G.village.policy ||= {})[id] = { id: pol, month };
      const pr = k => { try { return ST.price(id, k, { inn: 12, food: 10, potion: 18 }[k]) } catch (e) { return NaN } }, evs = Object.entries(TE.EVENTS).filter(([, E]) => !E.policy || E.policy === pol).map(([k]) => k);
      const seen = new Set(); for (let d = 1; d <= 60; d++) { const e = TE.today(id, d); if (e) seen.add(e.id) }
      (polRows[id] ||= {})[pol] = { inn: pr('inn'), food: pr('food'), potion: pr('potion'), can: evs, seen: [...seen], walk: evs.filter(k => TE.WALK?.[k]) };
      for (const k of ['inn', 'food', 'potion']) { const v = polRows[id][pol][k]; if (!(v > 0)) find(id, '✗', 'D', pol + ':' + k, `ราคา ${k} = ${v} ภายใต้นโยบาย ${pol}`, 'js/settlements.js price') } }
    delete G.village.policy[id] } }

/* ---------- E · G1 town: crossroads / quest steps × gate × station ---------- */
const g1 = [];
for (const e of CR.EVENTS) for (const id of arr(e.towns)) { if (!ids.includes(id) || id === HOME) continue;
  const win = POINTS.filter(pt => grid[id]?.[pt]?.crossWin.includes(e.id)), open = POINTS.filter(pt => grid[id]?.[pt]?.cross.includes(e.id));
  const shut = win.filter(pt => grid[id][pt].gate), where = at('js/crossroads.js', "id: '" + e.id + "'");
  g1.push({ id, kind: 'ทางแยก', key: e.id, win, open, shut, when: !!e.when, who: e.who || '', cast: e.cast || '', walk: TW.has?.(id) });
  if (!win.length) find(id, '⚠', 'E', 'cross:' + e.id, `ทางแยก ${e.id} ไม่เปิดในช่วงใดเลยแม้ไม่ดูเงื่อนไข when (from ${e.from || '—'} · until ${e.until || '—'})`, where);
  else if (shut.length === win.length) find(id, '✗', 'E', 'shut:' + e.id, `ทางแยก ${e.id} เปิดช่วง ${win.join(' ')} แต่ประตูเมืองปิดทุกช่วง → ผู้เล่นไม่มีทางเจอ`, where);
  else if (shut.length) find(id, '⚠', 'E', 'shut:' + e.id, `ทางแยก ${e.id} ประตูเมืองปิดบางช่วงของหน้าต่าง (${shut.join(' ')} จาก ${win.join(' ')})`, where) }
for (const s of MQ.STEPS) { if (!s.town || s.town === 'any' || !ids.includes(s.town)) continue; const id = s.town;
  const gs = gAt(s.stage || 'free'), gate = gateOf(id, gs), map = TW.has?.(id) ? TW.mapOf(id) : null, station = map ? (map.stations || []).some(st => (st.actions || []).includes(s.at)) : null;
  g1.push({ id, kind: 'เควสหลัก', key: s.id, open: [s.stage], shut: gate ? [s.stage] : [], who: s.who || '', at: s.at || '', walk: !!map, station });
  if (gate) find(id, '✗', 'E', 'quest:' + s.id, `ขั้นเควส ${s.id} (ช่วง ${s.stage}) แต่ประตู${gate}`, at('js/main-quests.js', "id: '" + s.id + "'"));
  if (map && s.at && !station) find(id, '⚠', 'E', 'station:' + s.id, `เมืองเดินได้แต่ไม่มีจุด ${s.at} ในแผนที่ → เล่นเมื่อเข้าเมืองแทน (js/world-map.js:917)`, at('js/main-quests.js', "id: '" + s.id + "'")) }

/* ---------- F · density + tier names ---------- */
let density = []; try { density = JSON.parse(cp.execFileSync(process.execPath, [path.join(__dirname, 'report-town-density.cjs'), '--json'], { cwd: ROOT, encoding: 'utf8' })) } catch (e) { stageErr.push('report-town-density: ' + e.message) }
const dens = Object.fromEntries(density.map(d => [d.id, d]));
for (const id of ids) { const d = dens[id], r = reg[id]; if (!d || r.home) continue; if (d.tier !== r.tbTier && r.tbTier !== '—') find(id, '⚠', 'F', 'tier', `ชั้นขนาด TownBuilder “${r.tbTier}” ≠ มาตรฐานความหนาแน่น “${d.tier}”`, 'js/town-builder.js:38 · tools/report-town-density.cjs:16') }

/* ---------- report ---------- */
const xs = F.filter(f => f.sev === '✗'), ws = F.filter(f => f.sev === '⚠');
const sum = { towns: ids.length, worldTowns: ids.filter(id => id !== HOME).length, x: xs.length, warn: ws.length, bySec: Object.fromEntries(['A', 'C', 'D', 'E', 'F'].map(s => [s, F.filter(f => f.sec === s).length])), placedAll: ids.filter(id => reg[id].placed?.ok !== false).length, walk: ids.filter(id => reg[id].walk).length, ownArt: ids.filter(id => CITY_ART.includes(id)).length, borrowedBackdrop: ids.filter(id => reg[id].backdropBorrowed).length, menuBlocked: Object.values(menuBlocked).reduce((a, m) => a + m.size, 0), warAfter: Object.values(warAfter).filter(w => !w.ok).length, warAfterReadOk: Object.values(warAfter).filter(w => w.ok).length, densityGaps: density.filter(d => d.gaps?.length).length, stageErr: stageErr.length };
const yes = b => b ? '✓' : '✗';
let o = `# รายงานตรวจเมือง (Master Audit ข้อ 1จ · skill town-authoring)\n\nสร้างอัตโนมัติ \`node tools/audit-town.cjs --write\` · **รายงานอย่างเดียว ไม่แก้เมือง/บท/แผนที่ใด** · ไฟล์ของ 48.15 TB1 อ่านผ่าน API อย่างเดียว · ผลเครื่องมือ = ผู้สมัคร ต้องอ่านยืนยันก่อนรายงาน · รายชื่อเมืองอ่านแบบไดนามิก (เมืองใหม่ถูกตรวจเอง)\n\n`;
o += `## สรุป\n- เมือง ${sum.towns} (บนแผนที่โลก ${sum.worldTowns} + บ้านเฟิร์นเวล) · วางบนแผนที่จริงครบ 3 seed ${sum.placedAll}/${sum.towns} · เดินได้ (TownWalkMaps) ${sum.walk} · ภาพเมืองของตัวเอง ${sum.ownArt} · ฉากหลังบทสนทนายืมเมืองอื่น ${sum.borrowedBackdrop}\n- **✗ ${sum.x}** · ⚠ ${sum.warn} (ทะเบียน ${sum.bySec.A} · สถานการณ์ ${sum.bySec.C} · นโยบาย ${sum.bySec.D} · G1 ${sum.bySec.E} · ความหนาแน่น/ชั้นขนาด ${sum.bySec.F})\n- เมนูเมืองแสดงบทที่ตัวกรองความรู้บล็อก ${sum.menuBlocked} บรรทัด · หลังจบยังพูดเรื่องสงคราม (คำค้น) ${sum.warAfter} · ไม่ถึงมาตรฐานความหนาแน่น ${sum.densityGaps}/${density.length}${stageErr.length ? ' · ⚠ error ' + stageErr.length + ': ' + md(stageErr.join(' | '), 300) : ''}\n`;
o += `\n# A · ทะเบียน — เมืองหนึ่งต้องลงกี่ที่\n✓ มี · ✗ ไม่มี · ยืม = ใช้ของเมืองอื่น · ช่องว่าง = ไม่ใช้กับเมืองนี้\n\n| เมือง | SETTLEMENTS | ดินแดน | WorldGen | วางจริง | คน (LOCALS) | CAST | EXTRA | บริการ | ทางแยก | เควส | ภาพการ์ด | ฉากหลัง | รั้ว | เดินได้ | แผนที่แบบเฟิร์นเวล | ชั้น TB |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|\n`;
for (const id of ids) { const r = reg[id]; o += `| ${r.name} (\`${id}\`) | ${yes(r.settlement.ok)} | ${r.realm.ok ? md(r.realm.val, 24) : '✗'} | ${r.home ? '' : yes(r.worldgen.ok)} | ${r.home ? '' : r.placed.val.replace('วางบนแผนที่จริง ', '').replace(' seed', '')} | ${r.locals.val.split(' ')[0]} | ${r.cast.length || ''} | ${r.extra || ''} | ${r.svc.length || ''} | ${r.cross.length || ''} | ${r.quests.length || ''} | ${CITY_ART.includes(id) ? '✓' : TOWN_PIC[id] ? 'ยืม' : r.home ? '' : '✗'} | ${r.backdrop.ok ? (r.backdropBorrowed ? 'ยืม ' + DB.TOWNS[id] : '✓') : '✗'} | ${encTable[id] ? (encTable[id].basis === 'canon' ? '✓' : 'ข้อเสนอ') : r.home ? '' : '✗'} | ${r.walk ? '✓' : ''} | ${r.fernMap === 'สร้างได้' || r.home ? '✓' : '✗'} | ${r.tbTier} |\n` }
o += `\nที่อยู่ทะเบียน: SETTLEMENTS \`${at('js/settlements.js', 'const SETTLEMENTS')}\` · LOCALS/LOCAL_ID \`${at('js/settlements.js', 'const LOCAL_ID')}\` · WorldGen.TOWNS \`${at('js/world-gen.js', 'const TOWNS')}\` · CAST/EXTRA \`js/story-cast.js\` · บริการ \`${at('js/town-services.js', 'const SVC')}\` · ทางแยก \`js/crossroads.js\` \`towns:\` · เควส \`${at('js/main-quests.js', 'const STEPS')}\` · ภาพ \`js/world-map.js:477\` CITY_ART / \`:703\` TOWN_PIC · ฉากหลัง \`${at('js/dialogue-backdrops.js', 'const TOWNS')}\` · รั้ว \`${at('js/town-enclosure.js', 'const ENCLOSURE')}\` · เดินได้ \`js/town-walk-maps.js:12\` · แผนที่แบบเฟิร์นเวล \`js/town-maps.js:63\` (48.15 อ่านอย่างเดียว)\n`;
const secF = (title, a, f) => { o += `\n## ${title} (${a.length})\n`; if (!a.length) o += '✅ ไม่พบ\n'; else for (const x of a) o += f(x) + '\n' };
secF('A ✗/⚠ ทะเบียน', F.filter(f => f.sec === 'A'), f => `- ${f.sev} ${nameOf(f.town)} (\`${f.town}\`) · ${f.key.split(':')[2]} · ${f.text} · \`${f.at}\``);
o += `\n# B · การ์ดชั้นเมือง TL0–TL4\n| เมือง | TL0 ตัวตน | TL1 เส้นเรื่อง | TL2 สถานะ | TL3 สิ่งที่ผู้เล่นทำ | TL4 ความสัมพันธ์ |\n|---|---|---|---|---|---|\n`;
for (const id of ids) { const r = reg[id], s = ST.SETTLEMENTS[id] || {}, gd = grid[id] || {};
  const shutPts = POINTS.filter(pt => gd[pt]?.gate), infPts = POINTS.filter(pt => gd[pt]?.inf > 0);
  const TL0 = `${r.settlement.ok ? r.settlement.val : '✗ SETTLEMENTS'} · ${s.capital ? 'นครหลวง · ' : ''}${s.neighbour ? 'นครเพื่อนบ้าน · ' : ''}${s.enemyGate ? 'ประตูศัตรู · ' : ''}รั้ว ${encTable[id] ? encTable[id].type + (encTable[id].basis === 'canon' ? '' : ' [ข้อเสนอ]') : '—'}`;
  const TL1 = r.home ? 'บ้านของตัวเอก (เส้นเรื่องบทนำ js/story-quests.js)' : `ประตูปิด: ${shutPts.length ? shutPts.join(', ') : 'ไม่มี'} · การระบาด: ${infPts.length ? infPts.map(pt => pt + '=' + gd[pt].inf).join(' ') : 'ไม่มี'} · คน CAST ${r.cast.join(', ') || '—'}`;
  const TL2 = r.home ? 'นโยบาย/ราคาของหมู่บ้าน (js/settlements.js · สภา)' : `นโยบาย 5 แบบ (D) · ราคาพิเศษ ${r.priceLocal.join('/') || '—'} · ข่าวราคา ${gd.free?.news || 0} บรรทัด · เหตุการณ์ในเมือง ${r.events ? 'มี' : 'ไม่มี'}`;
  const TL3 = `ทางแยก ${r.cross.length} · เควส ${r.quests.join(', ') || '—'} · บริการ ${r.svc.join(', ') || '—'}${r.farmland ? ' · ที่ดินทำไร่' : ''}${r.office.length ? ' · ตำแหน่ง ' + r.office.join('/') : ''}${r.bounty ? ' · กระดานประกาศจับ' : ''}`;
  const TL4 = `${r.realm.val} · ผู้ปกครอง ${s.ruler || '—'} · ถูก ${arr(s.cheap).join('/') || '—'} · แพง ${arr(s.dear).join('/') || '—'} · ชาวเฟิร์นเวลที่มาจากที่นี่ ${r.folk.join(', ') || '—'}`;
  o += `| ${r.name} (\`${id}\`) | ${md(TL0, 160)} | ${md(TL1, 180)} | ${md(TL2, 140)} | ${md(TL3, 180)} | ${md(TL4, 180)} |\n` }
o += `\n# C · ตารางสถานการณ์ เมือง × ช่วงเรื่อง/ตอนจบ\nแต่ละช่อง: ประตู (🔒 ปิด) · คน/บท · ⛔ บทที่ตัวกรองความรู้บล็อก (เมนูยังแสดง) · ⑂ ทางแยกที่เปิด · ◆ ขั้นเควส · 🦠 การระบาด\n\n| เมือง | ${POINTS.join(' | ')} |\n|---|${POINTS.map(() => '---').join('|')}|\n`;
for (const id of Object.keys(grid)) o += `| ${nameOf(id)} | ${POINTS.map(pt => { const c = grid[id][pt]; return `${c.gate ? '🔒' : ''}${c.people}/${c.lines}${c.blocked.length ? ' ⛔' + c.blocked.length : ''}${c.cross.length ? ' ⑂' + c.cross.length : ''}${c.quest ? ' ◆' + c.quest : ''}${c.inf ? ' 🦠' + c.inf : ''}` }).join(' | ')} |\n`;
secF('C ✗/⚠ สถานการณ์', F.filter(f => f.sec === 'C'), f => `- ${f.sev} ${nameOf(f.town)} (\`${f.town}\`) · ${f.text} · \`${f.at}\``);
{ const ok = Object.values(warAfter).filter(w => w.ok); if (ok.length) o += `\nคำค้น "หลังจบยังพูดเรื่องสงคราม" ที่อ่านแล้ว ไม่ใช่ปัญหา (${ok.length}): ${ok.map(w => w.n + ' “' + md(w.t, 40) + '…” — ' + w.ok).join(' · ')}\n` }
o += `\n**เมนูเมืองกับแผนที่เดิน:** เมนู (\`js/world-map.js:929\` และปุ่ม "คนในเมือง" \`:944\`) สุ่มบทจาก \`StoryCast.locals\` ตรง ๆ ไม่ผ่านตัวกรองความรู้/ความจำ — แผนที่เดินผ่าน \`Mind.talkLocal\` (\`:940\`) · ตอนนี้บทที่ตัวกรองจะบล็อกแต่เมนูยังแสดง = **${sum.menuBlocked}** บรรทัด (เป็นความเสี่ยงเชิงโครงสร้าง: บทเมืองใหม่ที่พูดล่วงหน้าจะหลุดทางเมนู)\n`;
o += `\n# D · นโยบายเมือง (5 แบบ) — ราคา โรงเตี๊ยม/เสบียง/ยา · เหตุการณ์ที่มาได้ (เห็นจริงใน 60 วัน)\n| เมือง | ${POL.map(p => ST.POLICIES[p].name).join(' | ')} |\n|---|${POL.map(() => '---').join('|')}|\n`;
for (const [id, rows] of Object.entries(polRows)) o += `| ${nameOf(id)} | ${POL.map(p => { const x = rows[p]; return `${x.inn}/${x.food}/${x.potion} · ${x.seen.join(',') || '—'}` }).join(' | ')} |\n`;
secF('D ✗ นโยบาย', F.filter(f => f.sec === 'D'), f => `- ${f.sev} ${nameOf(f.town)} · ${f.text}`);
o += `\n# E · G1 เมือง — ทางแยก/เควสของเมือง เข้าถึงได้ตอนเปิดไหม\nช่วงที่เปิด = ตามช่วงเรื่อง (from/until · ไม่ดู \`when\`) · ★ = เปิดจริงบนเซฟจำลองที่ไม่มีธงเพิ่ม (ที่ไม่มี ★ ต้องมีเงื่อนไข \`when\` เช่น ผลของทางแยกก่อนหน้า)\n\n| เมือง | ชนิด | id | ผู้พูด | ช่วงที่เปิด | ช่วงที่ประตูปิด | จุดในแผนที่เดิน |\n|---|---|---|---|---|---|---|\n`;
for (const x of g1) o += `| ${nameOf(x.id)} | ${x.kind} | ${x.key} | ${x.who ? x.who + ' (ระดับ ' + TIER.tierOf(x.who).tier + ')' : md(x.cast, 30) + (x.cast ? ' (ระดับ 3)' : '')} | ${(x.win || x.open).map(pt => pt + (x.kind === 'ทางแยก' && x.open.includes(pt) ? '★' : '')).join(' ') || '—'} | ${x.shut.join(' ') || '—'} | ${x.kind === 'เควสหลัก' ? (x.walk ? (x.station ? '✓ ' + x.at : '✗ ' + x.at) : 'เล่นเมื่อเข้าเมือง') : x.walk ? '◆ ที่ตัวผู้พูด' : 'เด้งที่ประตู'} |\n`;
secF('E ✗/⚠ G1', F.filter(f => f.sec === 'E'), f => `- ${f.sev} ${nameOf(f.town)} (\`${f.town}\`) · ${f.text} · \`${f.at}\``);
o += `\n# F · ความหนาแน่น (\`tools/report-town-density.cjs\` · มาตรฐาน \`docs/TOWN-BUILDER-STANDARD-TH.md\` §4–5)\n| เมือง | ชั้น | ย่าน | จุด | คน | บท | ทางแยก | เควส | ขาดจากมาตรฐาน |\n|---|---|---|---|---|---|---|---|---|\n`;
for (const d of density) o += `| ${d.name} (\`${d.id}\`) | ${d.tier} | ${d.districts} | ${d.stations} | ${d.people} | ${d.lines} | ${d.cross} | ${d.mainSteps} | ${d.gaps?.join(' · ') || '✓'} |\n`;
secF('F ⚠ ชั้นขนาด', F.filter(f => f.sec === 'F'), f => `- ${f.sev} ${nameOf(f.town)} · ${f.text} · \`${f.at}\``);
/* G · the candidates the HANDOFF asked to confirm (computed, not assumed) */
{ const capFree = CR.EVENTS.filter(e => e.from === 'free' && arr(e.towns).some(t => ST.SETTLEMENTS[t]?.capital)).map(e => ({ e, t: arr(e.towns).filter(t => ST.SETTLEMENTS[t]?.capital) }));
  const tierMis = ids.filter(id => !reg[id].home && dens[id] && reg[id].tbTier !== dens[id].tier);
  const dropped = ids.filter(id => reg[id].placed && !reg[id].placed.ok);
  o += `\n# G · ผู้สมัครจาก HANDOFF (คำนวณจากข้อมูลจริง)\n`;
  o += `- **ทางแยกช่วง free ในนครหลวงกับ \`capitalOpen\`:** ${capFree.map(x => x.e.id + ' @ ' + x.t.join(',') + ' → ช่วง free ประตู ' + (x.t.every(t => !grid[t]?.free?.gate) ? 'เปิด ✓' : 'ปิด ✗')).join(' · ') || 'ไม่มี'} — ช่วง free เริ่มเมื่อบทนำจบเท่านั้น (\`${at('js/main-story.js', "if (is(g, 'intro') && intro)")}\`) และ \`capitalOpen\` เปิดเมื่อบทนำจบ (\`${at('js/town-services.js', 'function capitalOpen')}\`) → ไม่ชนกัน\n`;
  o += `- **ชื่อชั้นขนาด TownBuilder (hamlet/village/town/capital) กับ \`Settlements.SIZE\` (village/town/city):** แปลงที่ \`${at('js/town-builder.js', "S.size === 'city' ? 'capital'")}\` (city→capital · town→town · อื่น→village · \`hamlet\` ไม่มีเมืองไหนได้) · เทียบชั้นของมาตรฐานความหนาแน่น (\`tools/report-town-density.cjs:16\`) ไม่ตรง ${tierMis.length} เมือง${tierMis.length ? ': ' + tierMis.join(', ') : ' ✓'}\n`;
  o += `- **เมืองที่หาที่ไม่ได้หายเงียบ:** แผนที่สุ่มเก่า \`${at('js/world-gen.js', 'if (!spot) continue')}\` และแผนที่จริง \`${at('js/world-gen.js', 'if (!t || t.poi) continue')}\` ข้ามเมืองโดยไม่เตือน · สร้างแผนที่จริง 3 seed (1 · 12345 · 987654321): หาย ${dropped.length ? dropped.join(', ') + ' ✗' : '0 เมือง ✓'} — เครื่องมือนี้ตรวจทุกครั้ง (คอลัมน์ "วางจริง") จึงจับเมืองใหม่ที่หายได้\n`;
  o += `- **ปุ่ม "คนในเมือง" ไม่ผ่าน \`Mind.talkLocal\`:** ยืนยันแล้ว (\`js/world-map.js:929\` · \`:944\` เทียบ \`:940\`) — ผลต่าง: ไม่มีตัวกรองความรู้ · ไม่มีความจำว่าคุยแล้ว · ไม่มีคำเปิด/ปิดตามเสียง (LOCAL_L0) · บทที่หลุดตอนนี้ ${sum.menuBlocked} บรรทัด\n` }
o += `\n## ⏸ ยังไม่ได้ตรวจ / ข้อจำกัดของเครื่องมือ\n- ภาพ/ฉาก: ตรวจแค่ว่ามีไฟล์/ชื่อในทะเบียน ไม่ได้ดูภาพ · ภาพที่ขาด = งานเจนภาพของผู้ใช้ (USER-TODO)\n- แผนที่เดินได้/แบบเฟิร์นเวล: เรียก \`TownMaps.get\` / \`TownBuilder.specFor\` แค่ว่าสร้างได้ (ไม่ได้ตรวจตามมาตรฐาน TOWN-BUILDER-STANDARD · ไม่ได้วัด fps) — \`tools/check-town-maps.cjs\` · \`tools/test-town-builder.cjs\` · e2e \`tools/e2e-town-maps.cjs\`\n- ช่วงเรื่องใช้ \`MainStory.advanceTo\` บนเซฟจำลอง (ธงความคืบหน้าเควสไม่ถูกตั้ง → คอลัมน์ ◆ แสดงขั้นแรกที่ยังไม่เสร็จค้างไปทุกช่วง ไม่ใช่บั๊ก) · ทางแยกตรวจด้วย \`Crossroads.eligible\` (ไม่ได้ทอย/เล่นผล — ดู \`tools/audit-crossroads.cjs\`) · ธงเฉพาะที่ \`when\` ต้องการไม่ได้ตั้ง\n- บริการ/เหตุการณ์: นับจำนวนปุ่ม ไม่ได้กดทุกปุ่ม · ราคาใช้ \`Settlements.price\` ตามนโยบาย ไม่ได้ผสมชื่อเสียงฝ่าย\n- "หลังจบยังพูดเรื่องสงคราม" = คำค้น ต้องอ่าน · คนเมืองตรวจละเอียดรายคนที่ \`tools/audit-npc-situations.cjs\` (D5)\n- ระบบอื่นที่อ้างเมือง (Estates · Law · Offices · Bounties · Factions) แสดงในการ์ดชั้น TL3/TL4 เท่านั้น ไม่ได้จำลอง\n`;

if (ONLY) {
  const r = reg[ONLY]; if (!r) { console.log('ไม่พบเมือง: ' + ONLY); process.exit(1) }
  console.log(`== ${r.name} (${ONLY}) ==`);
  for (const k of ['settlement', 'realm', 'worldgen', 'placed', 'locals', 'art', 'backdrop', 'enclosure']) if (r[k]) console.log(` A ${r[k].ok ? '✓' : '✗'} ${k} · ${r[k].val} · ${r[k].at}`);
  console.log(` A คน CAST ${r.cast.join(',') || '—'} · EXTRA ${r.extra} · บริการ ${r.svc.join(',') || '—'} · ทางแยก ${r.cross.length} · เควส ${r.quests.join(',') || '—'} · เดินได้ ${r.walk} · แผนที่แบบเฟิร์นเวล ${r.fernMap} · ชั้น TB ${r.tbTier}`);
  if (grid[ONLY]) for (const pt of POINTS) { const c = grid[ONLY][pt]; console.log(` C ${pt}: ${c.gate || 'เปิด'} · คน ${c.people} บท ${c.lines}${c.blocked.length ? ' · ⛔' + c.blocked.length : ''} · ทางแยก ${c.cross.join(',') || '—'} · เควส ${c.quest || '—'} · บริการ ${c.svc} · การระบาด ${c.inf}`) }
  for (const f of F) console.log(` ${f.sev} ${f.sec} · ${f.text} · ${f.at}`);
} else console.log(JSON.stringify(sum, null, 1));
const BL = (() => { try { return require('./lib/audit-baseline.cjs') } catch (e) { return null } })();
if (BL && !ONLY) BL.run('audit-town', F.map(f => ({ key: f.key, sev: f.sev, text: f.text })), argv);
if (argv.includes('--write') && !ONLY) { fs.mkdirSync(path.join(ROOT, 'docs', 'audit'), { recursive: true }); fs.writeFileSync(path.join(ROOT, 'docs', 'audit', 'TOWN-AUDIT-TH.md'), o); console.log('written docs/audit/TOWN-AUDIT-TH.md') }
