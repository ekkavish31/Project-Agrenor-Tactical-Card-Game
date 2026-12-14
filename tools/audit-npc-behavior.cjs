#!/usr/bin/env node
/* node tools/audit-npc-behavior.cjs [--id <npc>] [--write] [--check | --write-baseline]
   v98.1459 · Master Audit ข้อ 1ค · TODO §41 "1ค พฤติกรรม NPC" — checks every Fernvale person (VillageLife.P) against the behaviour table
   B1–B11 of docs/NPC-DIALOGUE-LAYERS-TH.md §8, using the real data (js/village-life.js · js/village-lines.js · js/companions.js).
   ✗ = broken data the game reads (a schedule row that cannot work, an id that names nobody, a recruit with no battle stats)
   ⚠ = a gap the table lists as "ช่องว่าง" (no want, no pair scene, no likes …) — counted, never decided here (new systems need the creator).
   --id <npc> → one person on the console · --write → docs/audit/NPC-BEHAVIOR-AUDIT-TH.md · --check / --write-baseline → tools/lib/audit-baseline.cjs
   REPORT ONLY: never edits game data. */
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
global.window = global;
require(path.join(ROOT, 'js/village-life.js')); require(path.join(ROOT, 'js/village-lines.js'));
const L = global.VillageLife, P = L.P, VL = global.VillageLines;
const companions = fs.readFileSync(path.join(ROOT, 'js/companions.js'), 'utf8');
const argv = process.argv, ONE = argv.includes('--id') ? argv[argv.indexOf('--id') + 1] : null;
const PLACES = new Set(['inn', 'square', 'guild', 'home', 'forge', 'temple', 'market', 'shop', 'healer', 'farm', 'field', 'gate', 'well', 'house']);
const F = []; const add = (sev, key, text) => F.push({ sev, key, text });
const ids = Object.keys(P).filter(id => P[id] && P[id].name);
const inScenes = id => Object.values(VL.SCENES || {}).filter(sc => (sc.who || []).includes(id)).length;
const rows = [];
for (const id of ids) {
  const p = P[id], r = { id, name: p.name, b: {} };
  /* B1 กิจวัตร: rows [start, end, place, spot?] · hours not covered fall back to home → home must exist */
  const sched = p.sched || [], hours = new Array(24).fill(0);
  if (!sched.length && !p.visit) add('⚠', 'B1:' + id + ':none', `${p.name} (\`${id}\`) ไม่มีตาราง \`sched\``);
  for (const [i, row] of sched.entries()) {
    const [a, b, place] = row;
    if (!(Number.isFinite(a) && Number.isFinite(b)) || a < 0 || b > 24 || a >= b) add('✗', `B1:${id}:row${i}`, `${p.name} \`sched[${i}]\` ช่วงเวลาใช้ไม่ได้: ${JSON.stringify(row)}`);
    else for (let h = a; h < b; h++) hours[h]++;
    if (!PLACES.has(place) && !L.HOUSE_OF?.[place]) add('⚠', `B1:${id}:place${i}`, `${p.name} \`sched[${i}]\` ที่ "${place}" ไม่อยู่ในรายชื่อที่รู้จัก — ต้องเปิดดูว่ามีจริงในแผนที่`);
  }
  const overlap = hours.map((n, h) => n > 1 ? h : -1).filter(h => h >= 0);
  if (overlap.length) add('⚠', `B1:${id}:overlap`, `${p.name} ตารางซ้อนกันชั่วโมง ${overlap.join(',')} (แถวหลังชนะ)`);
  const gaps = hours.map((n, h) => n ? -1 : h).filter(h => h >= 0);
  if (sched.length && gaps.length && !p.home && !p.visit) add('✗', `B1:${id}:nohome`, `${p.name} มีชั่วโมงว่าง ${gaps.length} ชม. แต่ไม่มี \`home\` ให้กลับ`);
  r.b.B1 = sched.length ? `${sched.length} แถว` + (gaps.length ? ` · ว่าง ${gaps.length} ชม.→บ้าน` : '') : (p.visit ? 'ผู้มาเยือน' : '—');
  /* B2 การเดินทาง/การมีอยู่ */
  if (p.visit) { const v = p.visit, d = v.daily;   /* {daily:[from,to]} = comes every day from a nearby village · else {every, stay, arrive, leave} (js/village-life.js:162 present()) */
    const bad = d ? !(Array.isArray(d) && d[0] >= 0 && d[1] <= 24 && d[0] < d[1]) : (!(v.every >= 1) || !(v.stay >= 1) || v.stay > v.every || !(v.arrive < v.leave));
    if (bad) add('✗', `B2:${id}:visit`, `${p.name} \`visit\` ใช้ไม่ได้: ${JSON.stringify(v)}`); r.b.B2 = d ? `มาทุกวัน ${d[0]}–${d[1]}` : `มาทุก ${v.every} วัน อยู่ ${v.stay}` } else r.b.B2 = 'อยู่ประจำ';
  /* B3 นิสัยใจคอ */
  if (!p.trait) add('⚠', `B3:${id}:trait`, `${p.name} ไม่มี \`trait\``);
  if (!p.likes) add('⚠', `B3:${id}:likes`, `${p.name} ไม่มี \`likes\` (ของขวัญตรงใจให้ความสนิท +2 ไม่ได้)`);
  if (!p.voice) add('⚠', `B3:${id}:voice`, `${p.name} ไม่มี \`voice\``);
  r.b.B3 = [p.trait ? 'นิสัย' : '', p.likes ? 'ชอบ' : '', p.voice || ''].filter(Boolean).join(' · ') || '—';
  /* B4 กับ NPC อื่น: ฉากคุยกันที่มีชื่อเขา (PAIR เป็นแม่แบบร่วม นับไม่ได้รายคน) */
  const sc = inScenes(id); if (!sc) add('⚠', `B4:${id}:scene`, `${p.name} ไม่อยู่ในฉากคุยกันเอง \`SCENES\` เลย (มีแค่แม่แบบ \`PAIR\` ร่วม)`); r.b.B4 = sc + ' ฉาก';
  /* B7 งาน · B8 คำขอ · B9 ปฏิกิริยาต่อโลก */
  r.b.B7 = (VL.WORKERS?.[id] || []).join(',') || '—';
  if (!VL.WANTS?.[id]) add('⚠', `B8:${id}:want`, `${p.name} ไม่มีคำขอ \`WANTS\``); r.b.B8 = VL.WANTS?.[id] ? 'มี' : '—';
  r.b.B9 = (VL.WORK_BLOCK || []).some(w => w.who === id) || VL.PATIENT?.[id] ? 'มี' : '—';
  /* B10 ชุดเพื่อนร่วมทาง */
  if (p.recruit) {
    const miss = []; if (!L.RECRUIT?.[id]) miss.push('RECRUIT'); if (!L.ALLY_STATS?.[id]) miss.push('ALLY_STATS'); if (!new RegExp('\\b' + id + '\\s*:\\s*\\{').test(companions)) miss.push('js/companions.js');
    if (miss.length) add('✗', `B10:${id}:kit`, `${p.name} รับเข้าทีมได้ (\`recruit\`) แต่ขาด ${miss.join(' · ')}`); r.b.B10 = miss.length ? 'ขาด ' + miss.join(',') : 'ครบ';
  } else r.b.B10 = '—';
  rows.push(r);
}
/* ids that name nobody */
for (const [k, list] of [['B7', Object.keys(VL.WORKERS || {})], ['B8', Object.keys(VL.WANTS || {})], ['B9', (VL.WORK_BLOCK || []).map(w => w.who).concat(Object.keys(VL.PATIENT || {}))], ['B10', Object.keys(L.RECRUIT || {})]])
  for (const id of list) if (!P[id]) add('✗', `${k}:${id}:ghost`, `\`${id}\` ใน ${k} ไม่มีใน \`VillageLife.P\``);
for (const sc of Object.values(VL.SCENES || {})) for (const w of sc.who || []) if (!P[w] && !['hero', 'sib'].includes(w)) add('✗', `B4:${sc.id}:${w}`, `ฉาก \`${sc.id}\` อ้าง \`${w}\` ที่ไม่มีใน \`VillageLife.P\``);
/* the table's system gaps (one line each · decided by the creator, USER-TODO ⑧ "ช่องว่างของระบบพฤติกรรม NPC") */
const SYSTEM = { B1: 'ตารางไม่เปลี่ยนตามสงคราม/การระบาด/ตอนจบ', B5: 'ไม่มีทางทำให้ความสนิทลดลง · ทางแยก/ตอนจบไม่กระทบความสนิทรายคน', B6: 'ธงเรื่องหลักไม่เข้าความจำ L3 ของตัวละคร', B11: 'สถานะเดียวกันเก็บหลายระบบ (hurtUntil · Injury · story.kierHurt · inParty)' };
for (const [b, t] of Object.entries(SYSTEM)) add('⚠', `${b}:system`, `[ระบบ] ${t}`);

if (ONE) { const r = rows.find(x => x.id === ONE); if (!r) { console.log('ไม่พบ ' + ONE); process.exit(1) } console.log(r.name + ' (' + r.id + ')'); for (const [k, v] of Object.entries(r.b)) console.log('  ' + k + ' ' + v); for (const f of F.filter(f => f.key.split(':')[1] === ONE)) console.log(' ' + f.sev + ' ' + f.text); process.exit(0) }
const x = F.filter(f => f.sev === '✗').length, w = F.length - x;
if (argv.includes('--write')) {
  const by = s => F.filter(f => f.key.startsWith(s + ':'));
  let o = `# ตรวจพฤติกรรม NPC (Master Audit ข้อ 1ค) · ${new Date().toISOString().slice(0, 10)}\n\nสร้างโดย \`node tools/audit-npc-behavior.cjs --write\` · ตาราง B1–B11 ตาม \`docs/NPC-DIALOGUE-LAYERS-TH.md\` §8 · ${ids.length} คน · ✗ ${x} · ⚠ ${w}\n\n`;
  o += `| คน | B1 กิจวัตร | B2 การมีอยู่ | B3 นิสัย | B4 ฉากกับคนอื่น | B7 งาน | B8 คำขอ | B9 ต่อโลก | B10 เพื่อนร่วมทาง |\n|---|---|---|---|---|---|---|---|---|\n`;
  for (const r of rows) o += `| ${r.name} \`${r.id}\` | ${r.b.B1} | ${r.b.B2} | ${r.b.B3} | ${r.b.B4} | ${r.b.B7} | ${r.b.B8} | ${r.b.B9} | ${r.b.B10} |\n`;
  for (const s of ['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8', 'B9', 'B10', 'B11']) { const l = by(s); o += `\n## ${s} (${l.length})\n` + (l.length ? l.map(f => `- ${f.sev} ${f.text}`).join('\n') : '✅ ไม่พบ') + '\n' }
  fs.writeFileSync(path.join(ROOT, 'docs/audit/NPC-BEHAVIOR-AUDIT-TH.md'), o); console.log('written docs/audit/NPC-BEHAVIOR-AUDIT-TH.md');
}
const BL = (() => { try { return require('./lib/audit-baseline.cjs') } catch (e) { return null } })();
if (BL && (argv.includes('--check') || argv.includes('--write-baseline'))) BL.run('audit-npc-behavior', F, argv);
else console.log(`audit-npc-behavior: ${ids.length} คน · ✗ ${x} · ⚠ ${w}` + (x ? '\n' + F.filter(f => f.sev === '✗').map(f => '  ✗ ' + f.text).join('\n') : ''));
