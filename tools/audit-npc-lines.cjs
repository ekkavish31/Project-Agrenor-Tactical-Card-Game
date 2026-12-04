/* v98.1406 · node tools/audit-npc-lines.cjs [--write] — Master Audit ข้อ 1ข: บทพูด NPC รายตัว "unique + เพียงพอ" (docs/NPC-DIALOGUE-LAYERS-TH.md · .claude/skills/master-audit).
   REPORT ONLY — never edits a line. Gathers every line a person can say from the real data (VillageLife.P · VillageLines · Settlements.LOCALS · StoryCast.CAST/locals at every story stage),
   grades by layer and checks:
     U1 exact repeat · U2 near repeat (character 3-gram Jaccard > 0.70) · U3 generic = lines that come from a pool shared with others (voice template) · U4 own voice (first-person pronoun kept)
     U5 enough lines for the talks the player will have (raw numbers, no pass/fail until the creator sets the target) · S1 not silent · S2 story-bound people have story lines
     S3 time of day does not clash with the line (morning/night words) · S6 beginning needs an end (WANTS ask → thanks/after · BEATS chain)
   NOT checked here (needs a person / a play-through): S4 contradiction with identity beyond pronouns · S5 two-way relationship wording · the full NPC × story-stage simulation through Mind.
   --write → docs/audit/NPC-LINES-AUDIT-TH.md (generated). Without it the summary prints only. */
'use strict';
global.window = global; const fs = require('fs'), path = require('path'), J = f => require('../js/' + f);
J('village-life.js'); J('village-lines.js'); const PT = (J('party-talk.js'), globalThis.PartyTalk); const ST = J('settlements.js'), M = global.MainStory = J('main-story.js');
global.Factions = { add() { }, priceMult: () => 1, rep: () => 0, tier: () => null }; global.StoryWorld = J('story-world.js'); const SC = J('story-cast.js');
const L = globalThis.VillageLines, P = globalThis.VillageLife.P;
const norm = s => String(s).replace(/\{[a-z]+\}/gi, '▢').replace(/[\s…\.\,\!\?\"“”'‘’\-—·]+/g, '').trim();
const grams = s => { const n = norm(s), g = new Set(); for (let i = 0; i + 3 <= n.length; i++) g.add(n.slice(i, i + 3)); return g };
const jac = (a, b) => { if (!a.size || !b.size) return 0; let i = 0; for (const x of a) if (b.has(x)) i++; return i / (a.size + b.size - i) };

/* ---------- 1 · gather: record.lines = [{ t, layer, src, shared }] ---------- */
const rec = new Map();
const R = (id, name, kind, extra = {}) => { if (!rec.has(id)) rec.set(id, { id, name, kind, voice: null, town: null, lines: [], ...extra }); return rec.get(id) };
const add = (r, t, layer, src, shared = false) => { if (typeof t === 'string' && t.trim()) r.lines.push({ t: t.trim(), layer, src, shared }) };
const arr = x => Array.isArray(x) ? x : x ? [x] : [];

for (const [id, p] of Object.entries(P)) {
  if (!p.name) continue; const r = R(id, p.name, p.visit ? 'ผู้มาเยือน' : 'หมู่บ้าน', { voice: p.voice, age: p.age, story: p.story, trait: p.trait, sched: p.sched });
  for (const [per, ls] of Object.entries(p.lines || {})) for (const t of arr(ls)) add(r, t, 'L0', 'lines.' + per);
  for (const t of arr(p.about)) add(r, t, 'L0', 'about'); for (const t of arr(p.origin)) add(r, t, 'L0', 'origin');
  for (const [ev, ls] of Object.entries(L.PERSONAL?.[id] || {})) for (const t of arr(ls)) add(r, t, 'L1', 'PERSONAL.' + ev);
  for (const b of arr(L.BEATS?.[id])) add(r, b.say, 'L1', 'BEATS.' + b.id + (b.status === 'approved' ? '' : ' [รอตรวจ]'));
  const w = L.WANTS?.[id]; if (w) { add(r, w.ask, 'L1', 'WANTS.ask'); add(r, w.thanks, 'L1', 'WANTS.thanks'); for (const t of arr(w.after)) add(r, t, 'L1', 'WANTS.after') }
  for (const s of L.SCENES || []) if (s.who.includes(id)) for (const ln of s.lines) if (ln[0] === id) add(r, ln[1], 'L4', 'SCENES.' + s.id);
  const v = p.voice && L.V?.[p.voice]; if (v) for (const k of ['small', 'open', 'close', 'meet', 'friend']) for (const t of arr(v[k])) add(r, t, 'L0', 'V.' + p.voice + '.' + k, true);
  if (p.recruit || id === 'sib') {   /* companions also talk on the road (js/party-talk.js): SAY by voice = shared template · sibSister / sibBrother = the sibling's own · STORY = one pool for the whole party */
    const own = id === 'sib' ? ['sibSister', 'sibBrother'] : [], pools = [...own, p.voice].filter(Boolean);
    for (const k of pools) for (const [ev, ls] of Object.entries(PT.SAY?.[k] || {})) for (const t of arr(ls)) add(r, t, 'L0', 'PartyTalk.SAY.' + k + '.' + ev, !own.includes(k));
    for (const [step, ls] of Object.entries(PT.STORY || {})) for (const t of arr(ls)) add(r, t, 'L1', 'PartyTalk.STORY.' + step, true) }
  for (const [topic, ls] of Object.entries(L.VOICE_NEWS?.[p.voice] || {})) for (const t of arr(ls)) add(r, t, 'L2', 'VOICE_NEWS.' + topic, true);
}
/* town people on the world map: lines at every story stage (so a stage-gated line is counted) */
const STAGES = ['intro', 'free', 'signs', 'wake', 'release', 'chase', 'mine', 'climax', 'end'], stageGrid = {};
for (const [town, list] of Object.entries(ST.LOCALS)) for (const [name, role, ls] of list) { const id = ST.localId?.(town, name) || town + '.' + name; const r = R(id, name, 'เมืองอื่น', { town, role, voice: L.LOCAL_L0?.[id]?.voice || null }); for (const t of arr(ls)) add(r, t, 'L0', 'LOCALS'); }
for (const stage of STAGES) {
  const g = { day: 3, village: { coins: 0, bag: {}, character: { level: 1, xp: 0 }, story: { mode: 'done' } } }; try { M.advanceTo(g, stage, { silent: true }) } catch (e) { }
  for (const town of Object.keys(ST.LOCALS).concat(SC.CAST.map(c => c.town))) {
    let got = []; try { got = SC.locals(g, town, ST.LOCALS[town] || []) } catch (e) { }
    for (const [name, role, ls, pid] of got) { const id = pid || ST.localId?.(town, name) || town + '.' + name; const r = R(id, name, SC.CAST.some(c => c.id === pid) ? 'เนื้อเรื่อง' : 'เมืองอื่น', { town, role }); const seen = new Set(r.lines.map(x => x.t)); for (const t of arr(ls)) { if (!seen.has(t)) { add(r, t, 'L1', 'STAGE.' + stage); seen.add(t) } (stageGrid[id] ||= {})[stage] = new Set([...(stageGrid[id]?.[stage] || []), t]) } }
  }
}
/* town people with a voice (LOCAL_L0) talk through Mind with the same voice pools (N6) — count those as shared lines too */
for (const r of rec.values()) if (r.kind !== 'หมู่บ้าน' && r.kind !== 'ผู้มาเยือน' && r.voice && !r.lines.some(l => l.shared)) { const v = L.V?.[r.voice]; if (v) for (const k of ['small', 'open', 'close', 'meet', 'friend']) for (const t of arr(v[k])) add(r, t, 'L0', 'V.' + r.voice + '.' + k, true); for (const [topic, ls] of Object.entries(L.VOICE_NEWS?.[r.voice] || {})) for (const t of arr(ls)) add(r, t, 'L2', 'VOICE_NEWS.' + topic, true) }
for (const c of SC.CAST) { const r = rec.get(c.id); if (r) { r.from = c.from; r.kind = 'เนื้อเรื่อง' } }

/* ---------- 2 · checks ---------- */
const ALL = []; for (const r of rec.values()) for (const l of r.lines) ALL.push({ r, ...l, g: grams(l.t), n: norm(l.t) });
const own = ALL.filter(x => !x.shared);
const findings = { U1: [], U2: [], U4: [], S1: [], S2: [], S3: [], S6: [] };
/* U1 exact: same text said by DIFFERENT people (own lines) · or twice by the same person */
{ const by = new Map(); for (const x of own) (by.get(x.n) || by.set(x.n, []).get(x.n)).push(x);
  for (const [n, xs] of by) { const who = new Set(xs.map(x => x.r.id)); if (who.size > 1) findings.U1.push({ kind: 'ข้ามคน', who: [...who], text: xs[0].t, src: xs.map(x => x.r.id + ':' + x.src) }); else if (xs.length > 1 && n.length > 6) findings.U1.push({ kind: 'ซ้ำในตัวเอง', who: [...who], text: xs[0].t, src: xs.map(x => x.src) }) } }
/* U2 near: different persons, own lines, similarity > .7 and not already exact */
{ const seen = new Set(findings.U1.map(f => norm(f.text))); const idx = own.filter(x => x.n.length >= 12);
  for (let i = 0; i < idx.length; i++) for (let j = i + 1; j < idx.length; j++) { const a = idx[i], b = idx[j]; if (a.n === b.n || seen.has(a.n) || seen.has(b.n)) continue; if (Math.abs(a.n.length - b.n.length) > .5 * Math.max(a.n.length, b.n.length)) continue; const s = jac(a.g, b.g); if (s > .7) findings.U2.push({ sim: +s.toFixed(2), a: a.r.name + ' (' + a.src + ')', b: b.r.name + ' (' + b.src + ')', ta: a.t, tb: b.t }) } }
/* U3 generic: share of what a person can say that comes from pools shared with others */
for (const r of rec.values()) { const ls = r.lines, sh = ls.filter(l => l.shared).length; r.shareOwn = ls.length - sh; r.shareAll = sh; r.generic = ls.length ? +(sh / ls.length).toFixed(2) : 1 }
/* U4 own voice: first-person pronouns in their OWN lines (more than one kind = the voice wanders) */
const PRON = [['ข้า', /(^|[^ก-๙])ข้า(?!ว|ง|ย|ม|ก|น|ศ)/], ['ฉัน', /ฉัน/], ['ผม', /(^|[^ก-๙])ผม(?!ที่|เ)/], ['ดิฉัน', /ดิฉัน/], ['หนู', /(^|[^ก-๙])หนู/], ['เรา', /(^|[^ก-๙])เรา(?!ะ)/]];
for (const r of rec.values()) { const c = {}; for (const l of r.lines) if (!l.shared && !/^SCENES/.test(l.src)) for (const [k, re] of PRON) if (re.test(l.t)) c[k] = (c[k] || 0) + 1; r.pron = c; const main = Object.entries(c).filter(([k]) => k !== 'เรา'); if (main.length > 1) findings.U4.push({ who: r.name, id: r.id, pron: c }) }
/* S1 silent: nothing of its own */
for (const r of rec.values()) if (!r.lines.some(l => !l.shared)) findings.S1.push({ who: r.name, id: r.id, kind: r.kind, shared: r.shareAll });
/* S2 story-bound people (p.story present, or story-cast) must have L1 lines of their own */
for (const r of rec.values()) { const bound = !!(r.story) || r.kind === 'เนื้อเรื่อง'; const l1 = r.lines.filter(l => l.layer === 'L1' && !l.shared).length; r.l1 = l1; if (bound && !l1) findings.S2.push({ who: r.name, id: r.id, why: r.story ? 'มี story แต่ไม่มีบทตามเรื่องของตัวเอง (PERSONAL/BEATS/WANTS) — ได้แค่บทเดินทางของทีมที่ใช้ร่วมกัน (PartyTalk.STORY)' : 'ตัวละครเนื้อเรื่องแต่ไม่มีบทตาม stage' }) }
/* S3 time of day: a "morning" line that says night words / a "night" line that says morning words */
{ const NIGHT = /(คืนนี้|กลางคืน|ดึก|ค่ำนี้|ดาวเต็มฟ้า)/, MORN = /(เช้านี้|ตอนเช้า|พระอาทิตย์ขึ้น|แสงเช้า|ไก่ขัน|เมื่อเช้า)/;
  for (const r of rec.values()) for (const l of r.lines) { const m = /^lines\.(\w+)/.exec(l.src); if (!m) continue; if (m[1] === 'morning' && NIGHT.test(l.t)) findings.S3.push({ who: r.name, id: r.id, src: l.src, text: l.t, why: 'ช่วงเช้าแต่พูดถึงกลางคืน' }); if (m[1] === 'night' && MORN.test(l.t)) findings.S3.push({ who: r.name, id: r.id, src: l.src, text: l.t, why: 'ช่วงกลางคืนแต่พูดถึงเช้า' }); if (m[1] === 'day' && (NIGHT.test(l.t) || MORN.test(l.t))) findings.S3.push({ who: r.name, id: r.id, src: l.src, text: l.t, why: 'ช่วงกลางวันแต่พูดถึงเช้า/กลางคืน' }) } }
/* S6 beginning needs an end */
for (const [id, w] of Object.entries(L.WANTS || {})) { const miss = ['ask', 'thanks'].filter(k => !w[k]).concat(arr(w.after).length ? [] : ['after']); if (miss.length) findings.S6.push({ who: P[id]?.name || id, id, why: 'WANTS ขาด ' + miss.join(',') }) }
for (const [id, bs] of Object.entries(L.BEATS || {})) { const nums = bs.map(b => +String(b.id).split('.').pop()).sort((a, b) => a - b); if (nums.some((n, i) => n !== i + 1)) findings.S6.push({ who: P[id]?.name || id, id, why: 'BEATS เลขไม่ต่อเนื่อง ' + nums.join(',') }) }
for (const [id, ev] of Object.entries(L.PERSONAL || {})) { const k = Object.keys(ev); if (k.some(x => /^journey:start/.test(x)) && !k.some(x => /^journey:home/.test(x))) findings.S6.push({ who: P[id]?.name || id, id, why: 'PERSONAL มี journey:start แต่ไม่มี journey:home (เตือนเบา: บทตอนกลับบ้านเป็นของเสริม อาจไม่ใช่ปัญหา)' }) }

/* U5 capacity: own distinct lines / what the player can reach (raw numbers) */
for (const r of rec.values()) { const o = r.lines.filter(l => !l.shared); r.ownDistinct = new Set(o.map(l => norm(l.t))).size; r.byLayer = {}; for (const l of r.lines) { const k = l.layer + (l.shared ? '*' : ''); r.byLayer[k] = (r.byLayer[k] || 0) + 1 } }

/* ---------- 3 · report ---------- */
const rows = [...rec.values()].sort((a, b) => a.ownDistinct - b.ownDistinct);
const stat = a => { const s = a.slice().sort((x, y) => x - y); return { min: s[0], med: s[Math.floor(s.length / 2)], max: s[s.length - 1] } };
const sum = { people: rec.size, byKind: Object.fromEntries([...new Set(rows.map(r => r.kind))].map(k => [k, rows.filter(r => r.kind === k).length])), lines: ALL.length, own: own.length, U1: findings.U1.length, U2: findings.U2.length, U4: findings.U4.length, S1: findings.S1.length, S2: findings.S2.length, S3: findings.S3.length, S6: findings.S6.length, ownStat: stat(rows.map(r => r.ownDistinct)) };
const md = (s, n = 90) => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ').slice(0, n);
let o = `# รายงานตรวจบทพูด NPC รายตัว (Master Audit ข้อ 1ข)\n\nสร้างอัตโนมัติ \`node tools/audit-npc-lines.cjs --write\` · **รายงานอย่างเดียว ไม่แก้บทพูดใดเลย** · ตรวจกับ commit ปัจจุบัน · ตัวเลขเป้า §7.4 ยังไม่ได้ตัดสิน → รายงานตัวเลขดิบ ไม่ตัดผ่าน/ตก\n\n`;
o += `## สรุป\n- คนทั้งหมด **${sum.people}** (${Object.entries(sum.byKind).map(([k, v]) => k + ' ' + v).join(' · ')}) · ประโยคที่เข้าถึงได้ ${sum.lines} (ประจำตัวจริง ${sum.own} · ที่เหลือมาจากแม่แบบ voice ที่หลายคนใช้ร่วมกัน)\n- บทประจำตัวไม่ซ้ำต่อคน: ต่ำสุด ${sum.ownStat.min} · กลาง ${sum.ownStat.med} · สูงสุด ${sum.ownStat.max}\n`;
o += `\n| ตรวจ | เจอ | ความหมาย |\n|---|---|---|\n| U1 ซ้ำตรงตัว | ${sum.U1} | ประโยคเดียวกันถูกพูดโดยคนต่างกัน/พูดซ้ำในตัวเอง |\n| U2 เกือบซ้ำ | ${sum.U2} | 3-gram > 70% ระหว่างคนต่างกัน |\n| U3 บททั่วไป | ดูตาราง | สัดส่วนบทที่มาจากแม่แบบ voice ร่วม (ยิ่งสูงยิ่ง "สลับปากแล้วใช้ได้") |\n| U4 เสียงตัวเอง | ${sum.U4} | ใช้สรรพนามบุรุษที่หนึ่งมากกว่าหนึ่งแบบ |\n| U5 บทหมด | ดูตาราง | ตัวเลขดิบ: บทประจำตัวไม่ซ้ำต่อคน (ยังไม่มีเป้า) |\n| S1 เงียบ | ${sum.S1} | ไม่มีบทประจำตัวเลย พึ่งแม่แบบอย่างเดียว |\n| S2 เรื่องที่ผูกกับตัว | ${sum.S2} | มีเส้นเรื่องแต่ไม่มีบทตามเรื่องของตัวเอง |\n| S3 ผิดเวลา | ${sum.S3} | ช่วงเวลากับคำในประโยคขัดกัน |\n| S6 ต้นปลาย | ${sum.S6} | ขอร้อง/บทต่อเนื่องที่ขาดปลาย |\n| S4 · S5 | ⏸ | ต้องให้คนอ่าน/เล่น (ดูท้ายรายงาน) |\n`;
const sec = (title, arr0, f) => { o += `\n## ${title} (${arr0.length})\n`; if (!arr0.length) o += '✅ ไม่พบ\n'; else for (const x of arr0.slice(0, 60)) o += f(x) + '\n'; if (arr0.length > 60) o += `… และอีก ${arr0.length - 60} รายการ\n` };
sec('U1 ซ้ำตรงตัว', findings.U1, f => `- **${f.kind}** ${f.who.join(', ')} · “${md(f.text)}” · ${f.src.join(' | ')}`);
sec('U2 เกือบซ้ำ', findings.U2.sort((a, b) => b.sim - a.sim), f => `- ${f.sim} · ${f.a} ↔ ${f.b}\n  - “${md(f.ta, 70)}”\n  - “${md(f.tb, 70)}”`);
sec('U4 เสียงตัวเอง — สรรพนามหลายแบบ', findings.U4, f => `- ${f.who} (\`${f.id}\`) · ${JSON.stringify(f.pron)}`);
sec('S1 เงียบ (ไม่มีบทประจำตัว)', findings.S1, f => `- ${f.who} (\`${f.id}\`) · ${f.kind} · แม่แบบร่วม ${f.shared}`);
sec('S2 มีเรื่องแต่ไม่มีบทตามเรื่อง', findings.S2, f => `- ${f.who} (\`${f.id}\`) · ${f.why}`);
sec('S3 เวลากับประโยคขัดกัน (ต้องให้คนตัดสินว่าผิดจริงไหม)', findings.S3, f => `- ${f.who} · ${f.src} · “${md(f.text)}” · ${f.why}`);
sec('S6 ต้นต้องมีปลาย', findings.S6, f => `- ${f.who} (\`${f.id}\`) · ${f.why}`);
o += `\n## ตารางรายคน — เรียงจากบทประจำตัวน้อยที่สุด (U3 · U5 · S2)\nL0 ตัวตน · L1 เรื่อง · L2 เมือง/ข่าว · L4 ฉากคุยกัน · \\* = แม่แบบ voice ที่ใช้ร่วมกัน · generic = สัดส่วนบทจากแม่แบบร่วม\n\n| คน (id) | ชนิด | voice | บทประจำตัวไม่ซ้ำ | L0 | L1 | L2* | L4 | generic | สรรพนาม |\n|---|---|---|---|---|---|---|---|---|---|\n`;
for (const r of rows) o += `| ${r.name} (\`${r.id}\`) | ${r.kind} | ${r.voice || '—'} | ${r.ownDistinct} | ${(r.byLayer.L0 || 0)}+${r.byLayer['L0*'] || 0}* | ${r.byLayer.L1 || 0} | ${r.byLayer['L2*'] || 0}* | ${r.byLayer.L4 || 0} | ${r.generic} | ${Object.entries(r.pron).map(([k, v]) => k + v).join(' ') || '—'} |\n`;
const gridIds = Object.keys(stageGrid); o += `\n## ตาราง NPC × ช่วงเรื่อง (เฉพาะคนที่บทเปลี่ยนตาม stage: ${gridIds.length} คน · ตัวเลข = ประโยคที่พูดได้ ณ stage นั้น)\n| คน | ${STAGES.join(' | ')} |\n|---|${STAGES.map(() => '---').join('|')}|\n`;
for (const id of gridIds) o += `| ${rec.get(id).name} | ${STAGES.map(s => stageGrid[id][s]?.size ?? '—').join(' | ')} |\n`;
o += `\n## ⏸ ยังไม่ได้ตรวจ / ต้องให้คนตัดสิน\n- **S4 ขัดตัวตน** นอกจากสรรพนาม และ **S5 ความสัมพันธ์สองทาง** (A พูดถึง B ต้องเข้ากับที่ B พูดถึง A): ต้องอ่านเทียบ \`docs/CHARACTER-VOICES-TH.md\` ทีละคู่\n- **ตาราง NPC × ช่วงเรื่อง ของชาวเฟิร์นเวล**: บทชั้น L1/L3/L4 ของเขาเกิดจากเหตุการณ์ (Mind) ไม่ใช่ stage — ต้องจำลองการเล่นเรียก \`Mind.talk\` หลายรอบ (ยังไม่ได้ทำ)\n- **U3 "สลับปากแล้วยังใช้ได้"** ตรวจแบบประมาณด้วยสัดส่วนแม่แบบร่วมเท่านั้น ประโยคเฉพาะของคนอาจยังเป็นบททั่วไปได้ — ต้องคนอ่าน\n- **U4** ตรวจสรรพนามอย่างเดียว ไม่ตรวจคำลงท้าย/สำนวน\n- **เกรด A · B · B− · C · ✗ รายช่อง** ยังไม่ให้ — รอตัวเลขเป้าจากผู้สร้าง (§7.4)\n- บทที่ผู้สร้างยังไม่อนุมัติ (BEATS สถานะ proposal) นับในตาราง และมีป้าย [รอตรวจ] ที่ \`src\`\n`;
console.log(JSON.stringify(sum, null, 1));
if (process.argv.includes('--write')) { fs.mkdirSync(path.join(__dirname, '..', 'docs', 'audit'), { recursive: true }); fs.writeFileSync(path.join(__dirname, '..', 'docs', 'audit', 'NPC-LINES-AUDIT-TH.md'), o); console.log('written docs/audit/NPC-LINES-AUDIT-TH.md') }
