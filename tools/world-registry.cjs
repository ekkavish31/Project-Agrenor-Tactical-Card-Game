#!/usr/bin/env node
/* node tools/world-registry.cjs [--write] [--check | --write-baseline]
   v98.1460 · TODO §10 World Event WE2 + WE3 — ONE registry of the world built from the game's own data (adapters, never a hand-edited copy)
   and a validator that checks references ACROSS kinds (an event that names a town / person / stage / monster that does not exist).
   Sources (survey: docs/WORLD-EVENT-SURVEY-TH.md): js/settlements.js · js/place-catalog.js · js/set-pieces.js · js/village-life.js · js/story-cast.js
   · js/factions.js · js/adventure-data.js · js/crossroads.js · js/town-events.js · js/village-lines.js · js/main-story.js · js/main-quests.js · js/town-battle.js (MON)
   Every entry: { id, type, name, sourceRefs:[{path, symbol}], loreStatus, readiness:{data, integrated, tested}, deps:[{type, id, role}] }
     loreStatus = 'unknown' unless the source says so (the registry never promotes anything to canon) · readiness.tested = 'unknown' (no per-entry test map yet)
   --write → data/world-registry.json (schemaVersion 1 · source commit) + docs/audit/WORLD-REGISTRY-AUDIT-TH.md
   --check / --write-baseline → tools/lib/audit-baseline.cjs (key = '<rule>:<entry>')
   REPORT ONLY: never edits game data. */
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), ROOT = path.join(__dirname, '..');
global.window = global;
for (const f of ['village-life.js', 'village-lines.js', 'main-story.js', 'titles.js', 'settlements.js', 'story-cast.js', 'factions.js', 'adventure-data.js', 'crossroads.js', 'town-events.js', 'main-quests.js', 'set-pieces.js', 'place-catalog.js']) require(path.join(ROOT, 'js', f));
const G = global, argv = process.argv;
const MON = (() => { const t = fs.readFileSync(path.join(ROOT, 'js/town-battle.js'), 'utf8'), i = t.indexOf('const MON = {'), j = t.indexOf('\n  };', i); return [...t.slice(i, j).matchAll(/^    ([a-zA-Z0-9_]+): \{\s*name:\s*'([^']*)'/gm)].map(m => [m[1], m[2]]) })();
const E = [], add = (type, id, name, ref, deps = [], extra = {}) => E.push({ id: String(id), type, name: name || String(id), sourceRefs: [ref], loreStatus: extra.loreStatus || 'unknown', readiness: { data: true, integrated: extra.integrated !== false, tested: 'unknown' }, deps });
const R = (p, s) => ({ path: p, symbol: s });
const SET = G.Settlements, STAGES = G.MainStory.STAGES.map(s => s.id);
/* ---------- adapters ---------- */
for (const [id, r] of Object.entries(SET.REALMS || {})) add('realm', id, typeof r === 'string' ? r : r.name || r.th, R('js/settlements.js', 'Settlements.REALMS.' + id));
for (const [id, t] of Object.entries(SET.SETTLEMENTS)) add('place', id, t.name, R('js/settlements.js', 'Settlements.SETTLEMENTS.' + id), t.realm ? [{ type: 'realm', id: t.realm, role: 'realm' }] : []);
for (const [id, s] of Object.entries(G.SetPieces.SCENES)) add('scene', id, s.name, R('js/set-pieces.js', 'SetPieces.SCENES.' + id), (s.enemies || []).map(e => ({ type: 'monster', id: e.kind, role: e.boss ? 'boss' : 'enemy' })));
for (const [id, name] of MON) add('monster', id, name, R('js/town-battle.js', 'MON.' + id));
for (const [id, p] of Object.entries(G.VillageLife.P)) if (p?.name) add('character', id, p.name, R('js/village-life.js', 'VillageLife.P.' + id), [{ type: 'place', id: 'fernvale', role: 'home' }]);
for (const c of G.StoryCast.CAST) add('character', c.id, c.n, R('js/story-cast.js', 'StoryCast.CAST'), [c.town && { type: 'place', id: c.town, role: 'town' }, c.from && { type: 'stage', id: c.from, role: 'from' }].filter(Boolean));
for (const [town, list] of Object.entries(SET.LOCALS)) for (const [name] of list) { const id = SET.localId(town, name) || town + '.?' + name; add('character', id, name, R('js/settlements.js', 'Settlements.LOCALS.' + town), [{ type: 'place', id: town, role: 'town' }], { tier: 3 }) }
for (const [id, f] of Object.entries(G.Factions.FACTIONS)) add('faction', id, f.name, R('js/factions.js', 'Factions.FACTIONS.' + id));
const A = G.ADVENTURE_DATA; for (const k of ['CONSUMABLES', 'GOODS', 'EVENT_CARDS']) for (const [id, it] of Object.entries(A[k] || {})) add('item', id, it?.name, R('js/adventure-data.js', 'ADVENTURE_DATA.' + k + '.' + id));
for (const id of STAGES) add('stage', id, G.MainStory.STAGES.find(s => s.id === id).name, R('js/main-story.js', 'MainStory.STAGES'));
for (const e of G.Crossroads.EVENTS) add('event', 'cr:' + e.id, e.title, R('js/crossroads.js', 'Crossroads.EVENTS ' + e.id), [...(e.towns || []).map(t => ({ type: 'place', id: t, role: 'town' })), e.who && { type: 'character', id: e.who, role: 'who' }, typeof e.from === 'string' && { type: 'stage', id: e.from, role: 'from' }, typeof e.until === 'string' && { type: 'stage', id: e.until, role: 'until' }].filter(Boolean));
for (const [id, e] of Object.entries(G.TownEvents.EVENTS)) add('event', 'town:' + id, e.name, R('js/town-events.js', 'TownEvents.EVENTS.' + id));
for (const s of G.MainQuests.STEPS) add('event', 'mq:' + s.id, s.title, R('js/main-quests.js', 'MainQuests.STEPS ' + s.id), [s.town && s.town !== 'any' && { type: 'place', id: s.town, role: 'town' }, s.who && { type: 'character', id: s.who, role: 'who' }, s.stage && { type: 'stage', id: s.stage, role: 'stage' }].filter(Boolean));
for (const sc of Object.values(G.VillageLines.SCENES)) add('event', 'scene:' + sc.id, sc.id, R('js/village-lines.js', 'VillageLines.SCENES ' + sc.id), (sc.who || []).filter(w => !['hero', 'sib'].includes(w)).map(w => ({ type: 'character', id: w, role: 'speaker' })));
/* ---------- validator (WE3) ---------- */
const F = [], bad = (sev, key, text) => F.push({ sev, key, text });
const byKey = new Map(); for (const e of E) { const k = e.type + ':' + e.id; if (byKey.has(k)) bad('✗', 'dup:' + k, `id ซ้ำ ${e.type} \`${e.id}\` (${e.sourceRefs[0].symbol} · ${byKey.get(k).sourceRefs[0].symbol})`); else byKey.set(k, e) }
for (const e of E) for (const d of e.deps) if (!byKey.has(d.type + ':' + d.id)) bad('✗', `ref:${e.type}:${e.id}:${d.role}`, `${e.type} \`${e.id}\` (${e.sourceRefs[0].path}) อ้าง ${d.type} \`${d.id}\` (${d.role}) ที่ไม่มีในทะเบียน`);
for (const e of E.filter(x => x.type === 'character' && x.id.includes('.?'))) bad('⚠', `localid:${e.id}`, `คนเมือง "${e.name}" ไม่มี id ใน \`Settlements.LOCAL_ID\``);
/* names reused by two different people (a player cannot tell them apart) */
const nm = new Map(); for (const e of E.filter(x => x.type === 'character')) { const n = e.name.replace(/^(ป้า|ลุง|ยาย|นาย|ท่านหญิง|ขุนนาง|ช่างตีเหล็ก|เด็กหญิง|ผู้ใหญ่บ้าน|ผู้กอง|นายกอง|นายเรือ|เจ้าท่า|ผู้แทน|นักบวช|อาจารย์|จ่า|ซิสเตอร์|นายพราน|ครู|หมอยา)/, ''); if (nm.has(n) && nm.get(n) !== e.id) bad('⚠', `name:${n}`, `ชื่อ "${n}" ใช้กับสองคน: \`${nm.get(n)}\` · \`${e.id}\``); else nm.set(n, e.id) }
/* WE3 "unknown": what this tool cannot check yet */
const UNKNOWN = ['เงื่อนไข `when` (ฟังก์ชัน) เป็นจริงได้ระหว่างเล่นไหม · วนลูปของธง', 'ทางแยกที่ `who` เป็นคนเมืองระดับ 3 (ชื่อใน `cast` เป็นข้อความ ไม่ใช่ id)', 'readiness.tested รายรายการ (ยังไม่มีตารางเทสต์ต่อ id)', 'loreStatus รายรายการ (แหล่งข้อมูลไม่ได้ติดป้าย canon/proposal)'];
const count = t => E.filter(e => e.type === t).length, x = F.filter(f => f.sev === '✗').length, w = F.length - x;
if (argv.includes('--write')) {
  let commit = ''; try { commit = cp.execSync('git rev-parse --short HEAD', { cwd: ROOT }).toString().trim() } catch (e) { }
  const types = [...new Set(E.map(e => e.type))];
  fs.writeFileSync(path.join(ROOT, 'data/world-registry.json'), JSON.stringify({ schemaVersion: 1, built: new Date().toISOString().slice(0, 10), sourceCommit: commit, note: 'generated by tools/world-registry.cjs — do not edit by hand', counts: Object.fromEntries(types.map(t => [t, count(t)])), entries: E }, null, 1) + '\n');
  let o = `# ทะเบียนโลกและตัวตรวจอ้างอิงข้ามชนิด (World Event WE2–WE3) · ${new Date().toISOString().slice(0, 10)}\n\nสร้างโดย \`node tools/world-registry.cjs --write\` จาก commit \`${commit}\` · ทะเบียน \`data/world-registry.json\` (${E.length} รายการ) · ✗ ${x} · ⚠ ${w}\n\n| ชนิด | จำนวน |\n|---|---|\n` + types.map(t => `| ${t} | ${count(t)} |`).join('\n') + '\n';
  o += `\n## ✗ อ้างอิงหาย / id ซ้ำ (${x})\n` + (x ? F.filter(f => f.sev === '✗').map(f => '- ' + f.text).join('\n') : '✅ ไม่พบ') + '\n';
  o += `\n## ⚠ (${w})\n` + (w ? F.filter(f => f.sev !== '✗').map(f => '- ' + f.text).join('\n') : '✅ ไม่พบ') + '\n';
  o += `\n## unknown — ยังตรวจไม่ได้\n` + UNKNOWN.map(u => '- ' + u).join('\n') + '\n';
  fs.writeFileSync(path.join(ROOT, 'docs/audit/WORLD-REGISTRY-AUDIT-TH.md'), o); console.log('written data/world-registry.json · docs/audit/WORLD-REGISTRY-AUDIT-TH.md');
}
const BL = (() => { try { return require('./lib/audit-baseline.cjs') } catch (e) { return null } })();
if (BL && (argv.includes('--check') || argv.includes('--write-baseline'))) BL.run('world-registry', F, argv);
else console.log(`world-registry: ${E.length} รายการ · ✗ ${x} · ⚠ ${w}` + (F.length ? '\n' + F.map(f => '  ' + f.sev + ' ' + f.text).join('\n') : ''));
