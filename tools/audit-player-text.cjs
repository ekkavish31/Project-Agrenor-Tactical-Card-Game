/* node tools/audit-player-text.cjs [--write] [--check] [--write-baseline] — Master Audit ข้อ 3 "ข้อความที่ผู้เล่นเห็น" + สัญญาเหตุการณ์ (TODO HANDOFF H5).
   REPORT ONLY — never edits a line or game code.
   T · text in the game DATA: every string with Thai in it, in every data table the game ships (VillageLife.P · VillageLines · Settlements · StoryCast · Crossroads ·
       MainQuests · Story.steps · STORY_DATA · PartyTalk · ADVENTURE_DATA · WorldGen · TownServices · Endings · MainStory · StoryWorld · Titles), checked with
       tools/lib/bad-text.cjs (the rule of tools/audit-npc-situations.cjs + the allow list with reasons): a {slot} the game never fills · a raw latin id · undefined/null/NaN.
       The text the tools SIMULATE (lines after the fill) is checked by those tools with the same rule: audit-npc-situations (cells) · audit-crossroads · audit-quests.
   V · event contract: every Mind.emit / ev( call (js/world-map.js · place-services · player-shop · village-journal …) — which names it sends with an id (who → whoName ·
       dest → destName · town → townName) — and the real VillageMind.fillSlots run with an id that is NOT a villager (the sibling 'sib' · the hero): does the player
       read the name or the raw id? (the "sib" bug: js/world-map.js party:ko sends whoName, js/village-mind.js fillSlots prefers the id)
   --write → docs/audit/PLAYER-TEXT-AUDIT-TH.md · --check / --write-baseline → tools/lib/audit-baseline.cjs (docs/audit/baselines/audit-player-text.json) */
'use strict';
global.window = global; global.self = global;
global.document = { readyState: 'loading', body: { classList: { contains: () => false } }, addEventListener() { }, querySelector: () => null, getElementById: () => null };
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), J = f => require('../js/' + f), argv = process.argv;
J('village-life.js'); J('village-lines.js'); global.Titles = J('titles.js'); const M = global.MainStory = J('main-story.js');
global.Factions = { add() { }, priceMult: () => 1, rep: () => 0, tier: () => null }; global.Settlements = J('settlements.js'); global.StoryWorld = J('story-world.js');
global.Endings = J('endings.js'); global.StoryCast = J('story-cast.js'); J('main-quests.js'); J('adventure-data.js'); J('crossroads.js'); J('party-talk.js'); J('town-services.js');
J('world-norchorthal.js'); J('world-scale.js'); J('world-gen.js'); J('dialogue-backdrops.js'); J('story-data.js'); J('story-quests.js');
const { create: mindCreate } = J('village-mind.js');
const BT = require('./lib/bad-text.cjs'), SLOTS = BT.filledSlots(ROOT), GG = globalThis, P = GG.VillageLife.P;
const md = (s, n = 110) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ').slice(0, n);
const JS = fs.readdirSync(path.join(ROOT, 'js')).filter(f => f.endsWith('.js')), SRC = {}; const srcOf = f => SRC[f] ||= fs.readFileSync(path.join(ROOT, 'js', f), 'utf8').split('\n');
const cite = t => { const k = String(t).split(/[{\n]/)[0].slice(0, 18); if (k.length < 5) return ''; for (const f of JS) { const ls = srcOf(f); for (let i = 0; i < ls.length; i++) if (ls[i].includes(k)) return 'js/' + f + ':' + (i + 1) } return '' };
const F = [];
const find = (sec, sev, key, text, at) => F.push({ sec, sev, key: sec + ':' + key, text, at });

/* ---------- T · the data ---------- */
const MODS = { VillageLife: ['P'], VillageLines: null, Settlements: null, StoryCast: null, Crossroads: ['EVENTS', 'STAT_NAME'], MainQuests: ['STEPS', 'TOWN'], Story: ['steps'], STORY_DATA: null, PartyTalk: null, ADVENTURE_DATA: null, WorldGen: ['TOWNS', 'DESTS', 'FOES', 'BIOME'], TownServices: null, Endings: null, MainStory: null, StoryWorld: null, Titles: null };
const THAI = /[฀-๿]/;
/* fields that are NOT shown to the player (checked: no game code reads them as text) */
const NOT_SHOWN = { q: 'คำถามค้างของผู้เขียนบนบท (BEATS) — ไม่มีโค้ดเกมอ่าน `.q`' };
let strings = 0; const hits = [], skipped = {};
function walk(v, p, seen, depth) {
  if (depth > 12 || v == null) return;
  { const k = p.split('.').pop(); if (NOT_SHOWN[k] && typeof v === 'string') { skipped[k] = (skipped[k] || 0) + 1; return } }
  if (typeof v === 'string') { if (!THAI.test(v)) return; strings++; const w = BT.why(v, { raw: true, slots: SLOTS }); if (w) hits.push({ p, t: v, w }); return }
  if (typeof v !== 'object' || v instanceof RegExp) return; if (seen.has(v)) return; seen.add(v);
  if (Array.isArray(v)) v.forEach((x, i) => walk(x, p + '[' + i + ']', seen, depth + 1)); else for (const [k, x] of Object.entries(v)) walk(x, p + '.' + k, seen, depth + 1);
}
for (const [mod, keys] of Object.entries(MODS)) { const o = GG[mod]; if (!o) { find('T', '✗', 'nomod:' + mod, `โหลดโมดูล ${mod} ไม่ได้ — สแกนไม่ได้`, ''); continue } const seen = new Set(); for (const k of keys || Object.keys(o)) if (typeof o[k] !== 'function') walk(o[k], mod + '.' + k, seen, 0) }
/* one finding per distinct text (the same template stands in many places) */
const byText = new Map(); for (const h of hits) { const x = byText.get(h.t) || { ...h, n: 0, ps: [] }; x.n++; x.ps.push(h.p); byText.set(h.t, x) }
for (const h of byText.values()) find('T', '✗', h.p.replace(/\[\d+\]/g, '[]') + ':' + h.t.replace(/\s+/g, '').slice(0, 24), `${h.w} · "${md(h.t, 90)}" · ${h.n} ที่ (${md(h.ps.slice(0, 3).join(', '), 120)})`, cite(h.t));

/* ---------- V · the event contract ---------- */
/* every call that hands an event to the village memory: world-map's ev() wrapper (js/world-map.js:39) · Mind / MIND / M .emit · village-mind's own emit() */
const SITES = [], RECV = /(?<![\w.])(ev|emit)\(|\b(Mind|MIND|M|mind)\??\.emit(?:\?\.)?\(/g;
const argsAt = (s, i) => { const out = []; let d = 0, q = null, a = i; for (let j = i; j < s.length; j++) { const c = s[j];
  if (q) { if (c === '\\') j++; else if (c === q) q = null; continue } if (c === "'" || c === '"' || c === '`') { q = c; continue }
  if ('([{'.includes(c)) d++; else if (')]}'.includes(c)) { if (!d) { out.push(s.slice(a, j)); return out } d-- } else if (c === ',' && !d) { out.push(s.slice(a, j)); a = j + 1 } } return out };
for (const f of JS) srcOf(f).forEach((ln, n) => {
  for (const m of ln.matchAll(RECV)) {
    if (m[1] === 'ev' && f !== 'world-map.js') continue;          /* ev() is the Mind wrapper only in world-map.js */
    if (m[1] === 'emit' && f !== 'village-mind.js') continue;     /* a bare emit() elsewhere is not the village memory (e.g. the asset studio) */
    if (/function\s+(ev|emit)\s*\($/.test(ln.slice(0, m.index + m[0].length)) || /^\s*(\*|\/\/|\/\*)/.test(ln)) continue;   /* a definition or a comment */
    const [type0 = '', obj0 = ''] = argsAt(ln, m.index + m[0].length), type = type0.trim().replace(/\s+/g, ' '), obj = obj0.trim();
    if (type === 'type') continue;                                 /* a wrapper passing its own argument on (world-map.js ev → Mind.emit) */
    const has = k => new RegExp('(^|[{,\\s])' + k + '\\s*[:,}]').test(obj), whoV = (obj.match(/(?:^|[{,\s])who\s*:\s*([^,}]+)/) || [])[1]?.trim() || (has('who') ? 'who' : '');
    SITES.push({ at: 'js/' + f + ':' + (n + 1), f, type, obj, whoV, who: has('who'), whoName: has('whoName'), dest: has('dest'), destName: has('destName'), town: has('town'), townName: has('townName'), party: /\bp\.key\b|\bm\.key\b|party/.test(obj) });
  }
});
/* where the ids sent as `who` really come from — each must be a villager of VillageLife.P, or the sender must add whoName and the filler must use it */
try { J('card-sources.js') } catch (e) { } try { J('village-journal.js') } catch (e) { }
const SRC_IDS = [
  ['ทีม (party:ko · js/world-map.js:1378 · VillageLife.ALLY_STATS)', Object.keys(GG.VillageLife.ALLY_STATS || {})],
  ['รับเข้าทีม/ดวล (js/place-services.js:189 · :240 · VillageLife.RECRUIT)', Object.keys(GG.VillageLife.RECRUIT || {})],
  ['ครูสอนท่า (train:learn · js/card-sources.js:90 · CardSources.TRAINERS)', Object.keys(GG.CardSources?.TRAINERS || {})],
  ['สมุดบันทึกหมู่บ้าน (js/village-journal.js:54 · VillageJournal.EV)', Object.values(GG.VillageJournal?.EV || {}).map(e => e.who).filter(Boolean)],
  ['id เขียนตรงในจุดส่ง', SITES.map(s => (s.whoV.match(/^'(\w+)'$/) || [])[1]).filter(Boolean)]
];
const mind = mindCreate({ lines: GG.VillageLines, people: P, storage: { getItem: () => null, setItem() { } }, rng: () => .5, clock: () => 100, heroName: () => 'เอรา', draftBeats: false, know: () => true });
const FILL = [], IDROWS = [];
for (const [src, ids] of SRC_IDS) { const u = [...new Set(ids)], out = u.filter(id => !P[id]); IDROWS.push({ src, n: u.length, out });
  for (const id of out) { const r = mind.fillSlots('{who}|{other}', { who: id, whoName: 'ชื่อที่ส่งมา' }, null), leak = r.split('|').some(x => x === id || !THAI.test(x)); if (FILL.some(x => x.id === id)) continue; FILL.push({ id, src, out: r, leak });
    if (leak) find('V', '✗', 'fill:' + id, `id "${id}" (${src}) ไม่ใช่ชาวบ้านใน VillageLife.P — VillageMind.fillSlots เติม {who}/{other} เป็น "${r}" ไม่ใช้ whoName ที่ส่งมา → ผู้เล่นอ่าน "${id}" ในบทชาวบ้าน (ต้นเหตุ: ใช้ \`e.who ? nm(e.who)\` ก่อน whoName · nm คืน id เมื่อไม่อยู่ใน P)`, 'js/village-mind.js:148') } }
{ const out = mind.fillSlots('{dest}|{who}|{other}', {}, null); FILL.push({ id: '(ไม่ส่ง id)', src: 'คำกลาง', out, leak: false }) }
for (const s of SITES) {
  if (s.who && !s.whoName && s.party) find('V', '⚠', 'who:' + s.f + ':' + s.type, `${s.type} ส่ง who จากสมาชิกทีม (อาจเป็น 'sib') โดยไม่มี whoName · ${md(s.obj, 90)}`, s.at);
  if (s.dest && !s.destName) find('V', '⚠', 'dest:' + s.f + ':' + s.type, `${s.type} ส่ง dest ไม่มี destName → บทใช้คำกลาง "ที่นั่น" · ${md(s.obj, 90)}`, s.at);
  if (s.town && !s.townName) find('V', '⚠', 'town:' + s.f + ':' + s.type, `${s.type} ส่ง town ไม่มี townName · ${md(s.obj, 90)}`, s.at);
}

/* ---------- report ---------- */
const xs = F.filter(f => f.sev === '✗'), ws = F.filter(f => f.sev === '⚠');
const sum = { strings, distinctBad: byText.size, sites: SITES.length, x: xs.length, warn: ws.length, slots: SLOTS.size };
let o = `# รายงานข้อความที่ผู้เล่นเห็น + สัญญาเหตุการณ์ (Master Audit ข้อ 3 · HANDOFF H5)\n\n> สร้างโดย \`node tools/audit-player-text.cjs --write\` · ${new Date().toISOString().slice(0, 10)} · รายงานอย่างเดียว ไม่แก้บท/โค้ดเกม · กฎ+รายการยกเว้นกลาง \`tools/lib/bad-text.cjs\`\n\n`;
o += `## สรุป\n- T ข้อความไทยในข้อมูลเกม ${strings} ข้อความ (${Object.keys(MODS).length} โมดูล) · ข้อความที่ผิดกฎ ${byText.size} แบบ · ช่อง {slot} ที่เกมเติมได้ ${SLOTS.size} ชื่อ\n- V จุดส่งเหตุการณ์ ${SITES.length} จุด · **✗ ${xs.length}** · ⚠ ${ws.length}\n`;
o += `- ข้อความที่ตัวจำลองพูดจริง (หลังเติมช่อง) ตรวจในเครื่องมือของมันด้วยกฎเดียวกัน: \`tools/audit-npc-situations.cjs\` (ช่อง ✗ "ช่องว่างไม่ถูกเติม/ค่าแปลก") · \`tools/audit-crossroads.cjs\` · \`tools/audit-quests.cjs\`\n`;
o += `\n## รายการยกเว้น (ตั้งใจเขียนละติน)\n${BT.ALLOW.map(a => '- `' + String(a.re).slice(1, -2).slice(0, 120) + '` — ' + a.why).join('\n')}\n`;
o += `\n## T · ข้อความในข้อมูล — ${byText.size ? '✗ ' + byText.size : 'ไม่พบ'}\n${[...F.filter(f => f.sec === 'T')].map(f => `- ${f.sev} ${f.text}${f.at ? ' · `' + f.at + '`' : ''}`).join('\n')}\n`;
o += `\nไม่สแกน (ไม่แสดงต่อผู้เล่น): ${Object.entries(NOT_SHOWN).map(([k, w]) => '`' + k + '` ' + (skipped[k] || 0) + ' ข้อความ — ' + w).join(' · ')}\n`;
o += `\n## V · สัญญาเหตุการณ์\n### id ที่ส่งเป็น who มาจากไหน (ต้องอยู่ใน VillageLife.P)\n| แหล่ง | id | ไม่อยู่ใน P |\n|---|---|---|\n${IDROWS.map(r => `| ${r.src} | ${r.n} | ${r.out.join(' ') || '—'} |`).join('\n')}\n`;
o += `\n### เติมชื่อด้วย VillageMind.fillSlots จริง (ส่ง whoName คู่ไปด้วย)\n| id ที่ส่ง | ผล "{who}\\|{other}" | id ดิบหลุด |\n|---|---|---|\n${FILL.map(x => `| ${x.id} | ${md(x.out, 60)} | ${x.leak ? '✗' : '—'} |`).join('\n')}\n`;
o += `\n### จุดส่งเหตุการณ์ (${SITES.length})\nwho/dest/town = ส่ง id · ชื่อ = ส่งชื่อที่แสดงได้คู่กัน (✓ มี · P = ไม่มีชื่อคู่ ต้องเป็น id ใน VillageLife.P (ดูตารางแหล่ง id) · ✗ ไม่มี · — ไม่ได้ส่ง id)\n\n| ที่ | เหตุการณ์ | who→whoName | dest→destName | town→townName |\n|---|---|---|---|---|\n`;
for (const s of SITES) o += `| \`${s.at}\` | ${md(s.type, 40)} | ${s.who ? (s.whoName ? '✓ ' : (s.party ? '✗ ทีม ' : 'P ')) + md(s.whoV, 24) : '—'} | ${s.dest ? (s.destName ? '✓' : '✗') : '—'} | ${s.town ? (s.townName ? '✓' : '✗') : '—'} |\n`;
o += `\n### ข้อพบ\n${F.filter(f => f.sec === 'V').map(f => `- ${f.sev} ${f.text} · \`${f.at}\``).join('\n') || 'ไม่พบ'}\n`;
o += `\n## ⏸ ยังไม่ได้ตรวจ\n- ข้อความที่สร้างในฟังก์ชัน (ผลทางแยก · บทจาก \`run()\` · toast ในโค้ด UI) ไม่อยู่ในตารางข้อมูล — ส่วนที่ตัวจำลองเล่นได้ตรวจในเครื่องมือของมัน ส่วน UI ต้อง e2e\n- who ของผู้ซื้อร้านผู้เล่น (js/player-shop.js:176 ส่ง whoName "ชาวบ้าน" เมื่อไม่มี who) อ่านจากโค้ด ไม่ได้จำลอง · ข้อความในโมดูลที่ไม่ได้อยู่ในรายการ (UI/toast) ยังไม่ได้สแกน\n- สะกด/คำผิดภาษาไทย ชื่อเรียกไม่ตรงกันทั้งเกม ข้อความล้นกรอบ — ต้องคนอ่าน (Master Audit ข้อ 3 ส่วนที่เหลือ)\n`;
console.log(JSON.stringify(sum, null, 1));
const BL = (() => { try { return require('./lib/audit-baseline.cjs') } catch (e) { return null } })();
if (BL) BL.run('audit-player-text', F.map(f => ({ key: f.key, sev: f.sev, text: f.text })), argv);
if (argv.includes('--write')) { fs.mkdirSync(path.join(ROOT, 'docs', 'audit'), { recursive: true }); fs.writeFileSync(path.join(ROOT, 'docs', 'audit', 'PLAYER-TEXT-AUDIT-TH.md'), o); console.log('written docs/audit/PLAYER-TEXT-AUDIT-TH.md') }
