/* tools/lib/npc-tier.cjs — ระดับตัวละคร (TODO · HANDOFF H1 · skill npc-authoring §2ง) — shared by tools/audit-npc-lines.cjs · audit-npc-situations.cjs · audit-crossroads.cjs · audit-quests.cjs.
   [ข้อเสนอ] the three tiers and their gates wait for the creator (docs/USER-TODO.md ⑧). REPORT ONLY — reads the game data, changes nothing.
     ระดับ 1 ตัวหลัก  = group A1 (docs/NPC-DIALOGUE-LAYERS-TH.md §3) + story cast (js/story-cast.js CAST) that has a crossroad (js/crossroads.js who) or a main-quest step
                        (js/main-quests.js who) of their own
     ระดับ 2 คนมีชื่อ = everybody else with a name and a person id: VillageLife.P · Settlements.LOCALS/LOCAL_ID · StoryCast.CAST · scene-only speakers with a name
                        (js/story-data.js SPEAKERS) · the named guild staff of VENDOR_KINDS (g1–g4: a name but vendor data — flagged)
     ระดับ 3 ตัวประกอบ = no name / no person id: crossroads `cast:` strings that name nobody known · unnamed sellers (VENDOR_KINDS m1–m3 · f1–f3) · crowds
   "เสนอเลื่อน" = a tier-2 person who already carries tier-1 weight (a crossroad or a quest step of their own) → the creator decides (USER-TODO ⑧).
   Usage: const T = require('./lib/npc-tier.cjs')(); T.tierOf(id) → { tier, label, why } · T.people · T.promote · T.extras · T.unnamedCast · T.TIER_LABEL */
'use strict';
const path = require('path');
const A1 = ['mother', 'sib', 'kier', 'marta', 'gus', 'graven', 'corvin', 'irene'];   /* docs/NPC-DIALOGUE-LAYERS-TH.md §3 */
const TIER_LABEL = { 1: 'ระดับ 1 ตัวหลัก', 2: 'ระดับ 2 คนมีชื่อ', 3: 'ระดับ 3 ตัวประกอบ' };
/* the gates each tier must pass — [ข้อเสนอ] (TODO HANDOFF H1 · skill npc-authoring §2ง) */
const GATES = {
  1: 'ทุกประตู: 1–7 · B1–B11 · V1–V4 · G1–G5 · T1–T4 · C1 · จังหวะสำคัญต้องได้ A',
  2: 'ตัวตน/สรรพนาม (1) · ไม่ซ้ำ (2) · L0–L2 (3) · ไม่พูดล่วงหน้า (6) · หลังจบไม่ขัด (5 บางส่วน) · G1 · V1–V3 · T1–T2',
  3: 'ไม่ซ้ำกับคนมีชื่อ · ไม่พูดล่วงหน้า · ไม่มี id ดิบ/คำอังกฤษ · ภาพไม่ตกเป็นตัวโค้ด'
};
let cached = null;
module.exports = function npcTier() {
  if (cached) return cached;
  global.window = global; const J = f => require(path.join(__dirname, '..', '..', 'js', f));
  if (!globalThis.VillageLife) J('village-life.js'); if (!globalThis.VillageLines) J('village-lines.js');
  const ST = globalThis.Settlements || J('settlements.js'); global.Settlements = ST;
  if (!global.MainStory) global.MainStory = J('main-story.js');
  if (!global.Factions) global.Factions = { add() { }, priceMult: () => 1, rep: () => 0, tier: () => null };
  if (!global.StoryWorld) global.StoryWorld = J('story-world.js');
  const SC = globalThis.StoryCast || J('story-cast.js');
  if (!globalThis.Crossroads) { J('adventure-data.js'); J('crossroads.js') } const CR = globalThis.Crossroads;
  if (!globalThis.MainQuests) J('main-quests.js'); const MQ = globalThis.MainQuests;
  if (!globalThis.VENDOR_KINDS) J('vendor-kinds.js'); const VK = globalThis.VENDOR_KINDS || {};
  const P = globalThis.VillageLife.P;
  const strip = s => String(s).replace(/^(ผู้ใหญ่บ้าน|ท่านหญิง|อาจารย์|นายพล|นายกอง|นายเรือ|ผู้แทน|ผู้กอง|เจ้าท่า|นักบวช|เด็กหญิง|ป้า|ลุง|ยาย|จ่า|นาย|เซอร์|พี่น้อง)/, '').split(/[\s(·]/)[0].trim();

  /* ---- every named person with an id ---- */
  const people = new Map();   /* id → { id, name, src, tier, why } */
  const put = (id, name, src) => { if (!people.has(id)) people.set(id, { id, name, src }) };
  for (const [id, p] of Object.entries(P)) put(id, p.name, 'js/village-life.js VillageLife.P');
  put('sib', 'น้อง/พี่ (sib)', 'ตัวเอกคนที่สอง (js/party-talk.js sibSister/sibBrother)');
  for (const [town, list] of Object.entries(ST.LOCALS || {})) for (const [name] of list) put(ST.localId?.(town, name) || town + '.' + name, name, 'js/settlements.js LOCALS.' + town);
  for (const c of SC.CAST || []) put(c.id, c.n || c.name || c.id, 'js/story-cast.js CAST');
  put('clerk', 'ฟรีดา (เจ้าหน้าที่ทะเบียน)', 'js/story-data.js SPEAKERS (มีแต่ในฉาก)'); put('mip', 'มิป', 'js/story-data.js SPEAKERS (มีแต่ในฉาก)');

  /* ---- who owns a crossroad / a main-quest step ---- */
  const crossOf = {}, questOf = {};
  for (const e of CR?.EVENTS || []) if (e.who) (crossOf[e.who] ||= []).push(e.id);
  for (const s of MQ?.STEPS || []) if (s.who) (questOf[s.who] ||= []).push(s.id);
  const castIds = new Set((SC.CAST || []).map(c => c.id));

  /* ---- tiers ---- */
  const promote = [];
  for (const r of people.values()) {
    const own = [...(crossOf[r.id] || []).map(x => 'ทางแยก ' + x), ...(questOf[r.id] || []).map(x => 'เควส ' + x)];
    if (A1.includes(r.id)) { r.tier = 1; r.why = 'A1 (docs/NPC-DIALOGUE-LAYERS-TH.md §3)' }
    else if (castIds.has(r.id) && own.length) { r.tier = 1; r.why = 'ตัวละครเนื้อเรื่องที่มี ' + own.join(' · ') }
    else { r.tier = 2; r.why = r.src; if (own.length) promote.push({ id: r.id, name: r.name, own, why: 'มี' + own.join(' · ') + ' ของตัวเองแต่ไม่อยู่ใน A1/CAST' }) }
  }
  /* named guild staff in VENDOR_KINDS (g1–g4): a name, but vendor data (no lines / memory / id of a person) */
  const extras = [];
  for (const [k, v] of Object.entries(VK)) { const nm = String(v.name || ''); const named = /·/.test(nm); extras.push({ id: 'vendor:' + k, name: nm, tier: named ? 2 : 3, why: named ? 'มีชื่อแต่เก็บเป็นชนิดคนขาย (js/vendor-kinds.js) — ไม่มีบท/ความจำของตัวเอง' : 'คนขายไม่มีชื่อ (js/vendor-kinds.js)' }) }

  /* crossroads `cast:` strings → a known person, or an unnamed extra (tier 3) */
  const names = [...people.values()].map(r => ({ r, k: strip(r.name) })).filter(x => x.k.length >= 2);
  const unnamedCast = [];
  for (const e of CR?.EVENTS || []) if (e.cast) {
    const hit = names.filter(x => e.cast.includes(x.k)).map(x => x.r.id);
    if (!hit.length) unnamedCast.push({ cast: e.cast, event: e.id, tier: 3, with: e.who && people.has(e.who) ? e.who : null });
  }
  const tierOf = id => { const r = people.get(id); if (r) return { tier: r.tier, label: TIER_LABEL[r.tier], why: r.why }; const x = extras.find(e => e.id === id); if (x) return { tier: x.tier, label: TIER_LABEL[x.tier], why: x.why }; return { tier: 3, label: TIER_LABEL[3], why: 'ไม่มี id บุคคล' } };
  const count = () => { const c = { 1: 0, 2: 0, 3: 0 }; for (const r of people.values()) c[r.tier]++; for (const x of extras) c[x.tier]++; c[3] += new Set(unnamedCast.map(u => u.cast)).size; return c };
  const namesIn = s => names.filter(x => String(s || '').includes(x.k)).map(x => x.r.id);   /* known people a text names (title stripped) */
  cached = { A1, TIER_LABEL, GATES, people, promote, extras, unnamedCast, crossOf, questOf, tierOf, count, strip, namesIn };
  return cached;
};
