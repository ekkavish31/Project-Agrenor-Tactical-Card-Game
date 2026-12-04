/* v98.1331 · node tools/audit-story-progress.cjs [lives=24] — creator 2 Dec 2026: "does what NPCs / dialogue windows / quests say match the path the player took?"
   Plays many lives through the real story code (MainStory · Crossroads · MainQuests · StoryCast · Endings) with different choices, and at every milestone
   (and after each ending) collects EVERYTHING a player could read at that moment:
     town people (StoryCast.locals · every town) · news board · milestone scene · the open crossroads (text + choices) · main-quest scenes ·
     Fernvale small talk about the war (VillageLines.WAR_TALK) · Fernvale's reactions to crossroads / quests / endings (STORY_REACT) · companions on the road (PartyTalk.story) · Mip's collar voice.
   Then checks each line against the save's progress (rules below). REPORT ONLY — prints each finding once with where it showed and why. */
'use strict';
const path = require('path'); global.window = global; const J = f => path.join(__dirname, '..', 'js', f);
const N = +(process.argv.slice(2).find(a => /^\d+$/.test(a)) || 24);   /* v98.1412 · flags (--check) are not the number of lives */
let seed = 1; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 }; Math.random = rnd;
const T = global.Titles = require(J('titles.js')), M = global.MainStory = require(J('main-story.js'));
global.Factions = { add: () => { }, priceMult: () => 1, rep: () => 0, tier: () => null };
try { global.ADVENTURE_DATA = require(J('adventure-data.js')) } catch (e) { }
const ST = require(J('settlements.js')); const C = global.Crossroads = require(J('crossroads.js')); global.StoryWorld = require(J('story-world.js'));
const E = global.Endings = require(J('endings.js')); const SC = global.StoryCast = require(J('story-cast.js')); const MQ = require(J('main-quests.js'));
const MSN = require(J('milestone-scenes.js')); global.MainQuests = MQ; require(J('party-talk.js')); const PT = global.PartyTalk; let VL = null; try { VL = require(J('village-lines.js')) } catch (e) { VL = global.VillageLines || null }
const TOWNS = Object.keys(ST.LOCALS);
/* ---------- rules: a line is wrong when it says something the save has not reached / has left behind ---------- */
const fl = (g, k) => M.flag(g, k), war = g => M.war(g), atL = (g, s) => M.atLeast(g, s), ended = g => !!fl(g, 'ending');
const RULES = [
  { id: 'name:serrien', re: /เซอร์เรียน|Serrien/, bad: g => !atL(g, 'release'), why: 'ชื่อจอมเวทในปลอกคอโผล่ก่อนหมุด release (Canon S2)' },
  { id: 'name:hunger', re: /ก้อนหิว/, bad: g => !atL(g, 'mine'), why: '"ก้อนหิว" โผล่ก่อนหมุด mine (S3)' },
  { id: 'name:ancient', re: /Paelas|Aeth|กากวิญญาณ|Glae|Wyridean|Veshra/, bad: g => !atL(g, 'mine'), why: 'ชื่อโบราณ/ความลับปลายเกมโผล่ก่อน S3 (Xyriel = S1 อนุญาต)' },
  { id: 'name:supply', re: /กลุ่มคุมเสบียง/, bad: g => !fl(g, 'supplyExposed') && !ended(g), why: 'ชื่อกลุ่มคุมเสบียงโผล่ก่อนถูกเปิดโปง (reveal supply)' },
  { id: 'name:rangers', re: /ผู้เฝ้าแสง|นักล่าเงา|Elu'Mierwaa|Duum'Lorien/, bad: g => !M.reveal(g, 'light'), why: 'ชื่อกลุ่มเรนเจอร์โผล่ก่อนเปิดเผย (wake / rangersSeen)' },
  { id: 'name:nuleth', re: /นูเลท|Nuleth/, bad: g => !M.reveal(g, 'north') && !ended(g), why: 'ชื่ออาณาจักรเหนือโผล่ก่อนแนวรบเปิด (war 2)' },
  { id: 'war:early', re: /ใบเรียกพล|เกณฑ์ทหาร|แนวรบเปิด|ป้ายเรียกพล/, bad: g => war(g) < 2 && !ended(g), why: 'พูดถึงการเกณฑ์/แนวรบ ทั้งที่สงครามยังอยู่ระยะข่าวลือ' },
  { id: 'blight:early', re: /ไข้ทมิฬ|ตาควัน|สัตว์ทมิฬ|ไข้ควัน/, bad: (g, town) => (town ? M.infection(g, town) < 1 : war(g) < 3) && !ended(g), why: 'สัตว์/ไข้ทมิฬโผล่ในที่ที่การระบาดยังไปไม่ถึง (Canon A5: ระดับ = หมุด − ระยะจากเหมือง)' },
  { id: 'war:after', re: /สงครามยังไม่จบ|ยังรบกันอยู่|แนวรบยังเปิด|ทัพยังต้องการ/, bad: g => ended(g), why: 'หลังจบเรื่อง ยังพูดว่าสงครามดำเนินอยู่' },
  { id: 'mip:present', re: /Mip (นอน|ตาม|กิน|กระดิก|ขด)|ปลอกคอของ Mip|ปลอกเล็ก ๆ ที่คอ/, bad: g => !!fl(g, 'mipRan') || ended(g), why: 'พูดถึง Mip/ปลอกคอเหมือนยังอยู่กับทีม ทั้งที่ Mip หนีไปแล้ว/เรื่องจบแล้ว' },
  { id: 'collar:after', re: /ฟังปลอกคอ|เสียงในปลอกคอ(อยาก|พูด)/, bad: g => !!fl(g, 'finaleRelease'), why: 'ชวนไปฟังปลอกคอ ทั้งที่ปลดปลอกคอไปแล้ว' }
];
/* v98.1333 · TODO 48.14 D: a companion who is NOT with the team (party or bench) must not speak / act in a line the player reads now.
   (No other character leaves the story in the current code: only Mip runs away → rule mip:present.) Town people may still NAME a companion. */
const MATES = { 'เคียร์': 'kier', 'ลูน่า': 'luna', 'โอลเวน': 'olwen', 'บรัม': 'bram', 'ซิกริด': 'sigrid' };
const withTeam = (S, k) => !!S && [...(S.party || []), ...(S.bench || [])].some(p => p.key === k);
function absentMate(t, S) { for (const [n, k] of Object.entries(MATES)) if (!withTeam(S, k) && new RegExp(n + '(\\S{0,12}\\s?["“]|(ยิ้ม|หัวเราะ|พยักหน้า|ถอนหายใจ|เงียบ|มองคุณ|ยื่น|นั่ง|เดิน))').test(t)) return n; return null }
/* lines that LOOK early but are canon (creator 2 Dec 2026 "ทำไปเลย" after reading MAIN-STORY-CANON A5: "ตัวเบาบางไปไกลได้" — thinly infected animals travel far) */
const EXEMPT = [
  [/สัตว์ทมิฬดมกลิ่น Mip|สัตว์ทมิฬตัวสุดท้ายล้มลงข้างเทียน/, 'moonRite: ตัวเบาบางถูกกลิ่น Mip ดึงมา (A5 · A8)'],
  [/ชาวบ้านเรียกมันว่าไข้ควันหรือไข้ทมิฬ/, 'หมอไอรีน: ผู้ป่วยเดินทางมาหา (A5 · A7)'],
  [/คาราวานสองขบวนเห็นสัตว์ตาควัน/, 'nolasaVote: ขบวนที่ผ่านชายเขาตะวันออกเห็นตัวเบาบาง แล้วเล่าต่อ (A5 · เล่าว่าเห็นระหว่างทาง ไม่ใช่ที่โนลาซา)'],
  [/รวงผึ้งด้านตะวันออกมีคราบดำ/, 'brookBees: ผึ้งบินไปทางตะวันออก ตัวเบาบางไปไกลได้ (A5)']
];
/* a line that names a place happens THERE (e.g. a crossroad in one town that travels to Deepcairn) */
const PLACE = { 'ดีปแคร์น': 'deepcairn', 'ธอร์นวอตช์': 'thornwatch', 'เมียร์นูล': 'northgate', 'ชอราซา': 'lakenhold' };
const where = new Map();   // finding key → {rule, text, where:Set, sample}
function check(g, src, text, ctx, town, S) {
  if (!text) return; const t = String(text); if (EXEMPT.some(([re]) => re.test(t))) return;
  if (S && !/^คนเมือง /.test(src)) { const n = absentMate(t, S); if (n) { const r = { id: 'party:absent', why: 'เพื่อนร่วมทีมที่ไม่ได้อยู่ในทีม (' + n + ') ถูกเล่าว่าพูด/อยู่ด้วย' }, k = r.id + '|' + t.slice(0, 140), o = where.get(k) || { r, t, src: new Set(), at: new Set() }; o.src.add(src); o.at.add(ctx); where.set(k, o) } }
  for (const [n, id] of Object.entries(PLACE)) if (t.includes(n)) { town = id; break }
  for (const r of RULES) if (r.re.test(t) && r.bad(g, town)) {
    const k = r.id + '|' + t.slice(0, 140); const o = where.get(k) || { r, t, src: new Set(), at: new Set() };
    o.src.add(src); o.at.add(ctx); where.set(k, o);
  }
}
/* everything readable right now */
function sweep(g, S, label) {
  const ctx = label + ' · war ' + war(g) + (fl(g, 'mipRan') ? ' · Mip หนีแล้ว' : '') + (ended(g) ? ' · จบ ' + fl(g, 'ending') : '');
  for (const town of TOWNS) {
    for (const [n, role, ls] of SC.locals(g, town, ST.LOCALS[town] || [])) for (const l of ls) check(g, 'คนเมือง ' + town + ' · ' + n, l, ctx, town);
    const e = C.pick(g, S, town); if (e) { check(g, 'ทางแยก ' + e.id + ' @' + town, e.text, ctx, town, S); for (const c of e.choices) check(g, 'ทางเลือก ' + e.id + ' @' + town, c.label, ctx, town, S) }
  }
  const news = SC.run(g, 'lakenhold', 'st:news', S, {}); for (const l of news.lines || []) check(g, 'กระดานข่าว', l, ctx); M.set(g, 'newsSeen', '');
  for (const s of M.signs(g)) check(g, 'ข่าว (signs)', s.text, ctx);
  const sc = M.stage(g).id === 'release' && fl(g, 'finaleRelease') ? MSN.RELEASED : MSN.SCENES[M.stage(g).id]; if (sc && !ended(g)) for (const l of sc.lines) check(g, 'ฉากหมุด ' + M.stage(g).id, l.text, ctx);
  if (VL?.WAR_TALK) { const pool = ended(g) ? [...VL.WAR_TALK.after, ...(VL.STORY_REACT?.ending?.[fl(g, 'ending')] || [])] : [...(VL.WAR_TALK[war(g)] || []), ...(VL.INF_TALK?.[Math.min(2, M.infection(g, 'fernvale'))] || [])]; for (const l of pool || []) check(g, 'ชาวบ้านเฟิร์นเวล (WAR_TALK/INF_TALK/ตอนจบ)', l, ctx, 'fernvale') }
  if (VL?.STORY_REACT && fl(g, 'mipRan')) for (const l of VL.STORY_REACT.mipRan) check(g, 'ชาวบ้านเฟิร์นเวล (Mip หาย)', l, ctx, 'fernvale');
  const q = MQ.tracker(g); if (q) for (const l of [q.goal, q.hint, q.nudge]) check(g, 'แถบเควสหลัก', l, ctx);
  { const st = MQ.current(g); for (const l of PT.STORY[st ? (st.wait ? 'wait' : st.id) : ''] || []) check(g, 'เพื่อนร่วมทีมระหว่างทาง (PartyTalk.story)', l, ctx, null, S) }   /* v98.1333 · B5 */
}
async function life(n) {
  seed = 1000 + n * 7919; for (let i = 0; i < 5; i++) rnd();
  const g = { day: 1, hp: 60, inventory: [], village: { coins: 0, bag: {}, character: { level: 1, xp: 0 }, story: { mode: 'done' } } };
  const S = { gold: 200, food: 10, potions: 3, party: [{ key: 'kier' }, { key: 'luna' }, { key: 'olwen' }].filter(() => rnd() < .6), bench: [], cargo: {}, hp: 60, maxHp: 60 };
  const earlyRelease = n % 4 === 1 ? 'free' : n % 4 === 2 ? 'trade' : null;
  const run = (town) => key => SC.run(g, town, key, S, { passTime() { }, healParty() { } });
  const visit = async town => {
    g.day++; SC.arrive(g, town); M.check(g);
    const s = MQ.stepAt(g, town); if (s && s.id !== 'finale') { const rec = []; await MQ.play(g, s, { S, run: run(town), toast() { }, collar: () => run(town)('st:collar'), collarTalk: async () => { if (earlyRelease) E.releaseCollar(g, earlyRelease) }, finale: async () => { },
      scene: async (t, pages) => { for (const p of pages || []) rec.push(p.text) }, battle: async () => rnd() < .8 ? 'win' : 'lose' }); for (const l of rec) check(g, 'ฉากเควส ' + s.id + ' @' + town, l, M.stage(g).id, town, S); if (VL?.STORY_REACT?.quest) for (const l of VL.STORY_REACT.quest) check(g, 'ชาวบ้านเฟิร์นเวล (ข่าวเควสหลัก)', l, M.stage(g).id, 'fernvale') }   /* v98.1334 · D: what Fernvale says when the news arrives */
    const e = C.pick(g, S, town); if (e) { const ok = e.choices.map((c, i) => i).filter(i => !C.why(g, S, e, i)); if (ok.length) { const i = ok[Math.floor(rnd() * ok.length)]; const r = C.resolve(g, S, e, i, { passTime() { }, rng: rnd, battle: () => rnd() < .7 ? 'win' : 'lose' }); for (const l of r?.lines || []) check(g, 'ผลทางแยก ' + e.id + ' @' + town, l, M.stage(g).id + ' · ติดเชื้อที่นี่ ' + M.infection(g, town), town, S); if (VL?.STORY_REACT?.cross) for (const L2 of Object.values(VL.STORY_REACT.cross)) for (const l of L2) check(g, 'ชาวบ้านเฟิร์นเวล (ข่าวทางแยก)', String(l).replace(/\{event\}/g, e.title), M.stage(g).id, 'fernvale') } }
    g.day++;
  };
  M.check(g);
  for (const [lv, label] of [[1, 'free'], [5, 'signs'], [7, 'wake'], [9, 'release'], [10, 'chase'], [11, 'mine'], [12, 'climax']]) {
    g.village.character.level = lv; M.check(g);
    for (let k = 0; k < 10; k++) { const goal = MQ.goal(g); await visit(goal && rnd() < .6 ? goal : TOWNS[Math.floor(rnd() * TOWNS.length)]); M.check(g) }
    if (n % 3 === 0 && atL(g, 'release') && E.collarHeld(g) && rnd() < .5) E.releaseCollar(g, 'free');
    sweep(g, S, M.stage(g).id);
  }
  if (E.ready(g)) {
    const ro = E.releaseOptions(g).filter(o => o.ok); if (!fl(g, 'finaleRelease') && ro.length) M.set(g, 'finaleRelease', ro[n % ro.length].id);
    const so = E.sideOptions(g).filter(o => o.ok); const side = so[n % so.length]?.id || 'third';
    const res = E.run(g, S, { release: fl(g, 'finaleRelease'), side }); for (const p of res?.pages || []) check(g, 'ฉากจบ ' + side, p.text, 'end', null, S);
    M.advanceTo?.(g, 'end', { silent: true }); sweep(g, S, 'หลังจบ');
    for (const town of ['deepcairn', 'thornwatch', 'northgate']) for (const l of E.afterLines?.(g, town) || []) check(g, 'หลังจบ ' + town, l, 'end');
  }
  return { ending: fl(g, 'ending'), mipRan: !!fl(g, 'mipRan'), rel: fl(g, 'finaleRelease') };
}
(async () => {
  const ends = {}; for (let n = 0; n < N; n++) { const r = await life(n); const k = (r.ending || 'ไม่จบ') + '/' + (r.rel || '-'); ends[k] = (ends[k] || 0) + 1 }
  console.log('# ตรวจคำพูดเทียบความคืบหน้า · ' + N + ' ชีวิต · เส้นทาง: ' + Object.entries(ends).map(([k, v]) => k + ' ×' + v).join(' · '));
  const by = {}; for (const o of where.values()) (by[o.r.id] ||= []).push(o);
  if (!where.size) console.log('✓ ไม่พบคำพูดที่ขัดกับความคืบหน้า');
  for (const [id, list] of Object.entries(by)) {
    console.log('\n## ' + id + ' — ' + list[0].r.why + ' (' + list.length + ' บรรทัด)');
    for (const o of list.slice(0, 12)) console.log('- [' + [...o.src].slice(0, 3).join(' / ') + '] @ ' + [...o.at].slice(0, 2).join(' | ') + '\n  “' + o.t.slice(0, 160) + '”');
  }
  console.log('\nรวม ' + where.size + ' บรรทัดที่ต้องดู');
  /* v98.1412 · no-regression mode (Master Audit ข้อ 1 กันถอย · tools/lib/audit-baseline.cjs): every line that contradicts the player's progress = ✗ (none today, so any new one fails) */
  if (process.argv.includes('--check') || process.argv.includes('--write-baseline')) require('./lib/audit-baseline.cjs').run('audit-story-progress', [...where.keys()].map(k => ({ key: k.replace('|', ':').replace(/\s+/g, ''), sev: '✗' })));
})();
