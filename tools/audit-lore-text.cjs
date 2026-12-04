/* v98.1245 · node tools/audit-lore-text.cjs [--md docs/lore/LORE-TEXT-AUDIT-TH.md]
   TODO §47 P7 7.1 — scan the game's text for words that the Nor'Chorthal rework / Main Story Canon / GAME-ERA restrict
   (spoiler level, C7 reveal, things NPCs must not claim). It only REPORTS: file:line + a snippet + why. Nothing is changed.
   A hit is not automatically wrong — many are allowed in late-story files; the report groups by file so a person can judge.
   Exit code is always 0 (an audit, not a test) — except --check (Master Audit "กันถอย", tools/lib/audit-baseline.cjs):
   a 'high' hit OUTSIDE the story files = ✗ (a new one fails the check) · every other hit = ⚠ (counted). Key = rule:file:the words around the hit (not the line number). */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
/* files that are not game text (editor / generated / big data blobs) */
const SKIP = /^(asset-manifest|card-design|game-settings|village-layout-v\d+|studio-|asset-|editor-|vfx-|code-monsters|ui-preload-list|tactics-sprites|weapon-|attack-profiles|hero-attacks|pose-|scale-|proportion-|character-scale)/;
/* story files where late-story names are expected (hits there are listed but marked "story file") */
const STORY = /^(main-story|crossroads|endings|story-cast|story-map-data|set-pieces|titles)\.js$/;
const RULES = [
  { id: 'core', sev: 'high', re: /แก่นพลัง[^ก-๛]*(ตื่น)|ตื่นแก่น|แก่นพลัง\.\.\.|มีแก่นพลัง/, why: 'NPC/บทบรรยายตีความการต่อสู้ว่าเป็นการตื่นแก่น (Handoff §03: ห้าม)' },
  { id: 'bloodline', sev: 'high', re: /สายเลือด/, why: 'สายเลือดตัวเอกเป็นปมเปิด ห้ามยืนยัน (Canon C · Handoff §01)' },
  { id: 'sigrid-race', sev: 'high', re: /ซิกริด[^\n]{0,80}(ยักษ์|เผ่า)|(ยักษ์|เผ่า)[^\n]{0,80}ซิกริด/, why: 'เผ่าของซิกริดเปิดได้หลัง C7 เท่านั้น' },
  { id: 'frost-allegiance', sev: 'high', re: /นูเลท[^\n]{0,60}(สังกัด|สัญชาติ)|(สังกัด|สัญชาติ)[^\n]{0,60}นูเลท/, why: 'ตรา/ถิ่นไม่พิสูจน์สัญชาติหรือสังกัด (Story Rework §09)' },
  { id: 'nulduum-frost', sev: 'high', re: /Nul.?Duum[^\n]{0,80}นูเลท|นูเลท[^\n]{0,80}Nul.?Duum/, why: 'นูเลทไม่ใช่ Nul\'Duum (Reference §01)' },
  { id: 'xyriel-crystal', sev: 'high', re: /Xyriel[^\n]{0,60}ผลึกม่วง|ผลึกม่วง[^\n]{0,60}Xyriel/, why: 'ผลึกม่วงบทนำยังไม่ยืนยันว่าเป็น Xyriel' },
  { id: 'card-drop', sev: 'high', re: /ดรอป.{0,12}การ์ด|การ์ด.{0,12}ดรอป|มอนสเตอร์.{0,20}ให้การ์ด/, why: 'มอนสเตอร์ไม่สร้าง/ดรอปการ์ด (Canon A §6)' },
  { id: 'inventor', sev: 'mid', re: /ผู้คิดค้น(การ์ด|แผ่นผนึก)?/, why: 'ถ้าพูดเป็นข้อเท็จจริง ต้องเป็น "ที่คนเชื่อ" — เซอร์เรียนเป็นผู้ถอดแบบ/วางราก ไม่ใช่ผู้ทำแผ่นแรก' },
  { id: 'serrien', sev: 'mid', re: /เซอร์เรียน|ผู้วางราก/, why: 'ชื่อเปิดได้ตั้งแต่ S2 (หลังคุยกับเสียงในปลอกคอ)' },
  { id: 'rangers', sev: 'mid', re: /เมียร์ริส|ลอร์ริก|Elu.?Mierwaa|Duum.?Lorien/, why: 'ชื่อ/โปรไฟล์เปิดตาม C7 พร้อมฉาก — ห้ามรั่วผ่านร้าน บันทึก บทย้อนหลัง' },
  { id: 'hunger', sev: 'mid', re: /ก้อนหิว|กากวิญญาณ|ก้อน VQ/, why: 'ก้อนหิว = S3 · กากวิญญาณ = S2' },
  { id: 'ancient', sev: 'mid', re: /Glaelanar|Paelasael|Veshra|Wyridean|Zern-Va|Grat\b/, why: 'ชื่อโบราณห้ามเอ่ยช่วงต้น (GAME-ERA)' },
  { id: 'vq-word', sev: 'low', re: /\bVQ\b/, why: '"VQ" เป็นศัพท์เอกสาร ในเกมใช้ "รอยทมิฬ"' },
  { id: 'bat-beetle', sev: 'low', re: /leafBeetle[^\n]{0,40}'bat'|F_\('bat'[^\n]{0,80}ด้วง/, why: 'ด้วงกินใบห้ามใช้ค้างคาวแทน (IMG2)' },
  { id: 'bandit-soldier', sev: 'low', re: /F_\('bandit'[^\n]{0,120}(ทหาร(ตาม|บุก|สกัด)|ผู้คุมขบวน)/, why: 'ห้ามติดป้ายโจรให้ทหาร (IMG3)' }
];
const files = fs.readdirSync(path.join(ROOT, 'js')).filter(f => f.endsWith('.js') && !SKIP.test(f)).map(f => 'js/' + f);
const hits = [];
for (const f of files) {
  const lines = fs.readFileSync(path.join(ROOT, f), 'utf8').split('\n');
  lines.forEach((line, i) => {
    for (const r of RULES) {
      const re = new RegExp(r.re.source, 'g'); let m;
      while ((m = re.exec(line))) {
        const a = Math.max(0, m.index - 50), b = Math.min(line.length, m.index + m[0].length + 60);
        hits.push({ rule: r.id, sev: r.sev, why: r.why, file: f, line: i + 1, story: STORY.test(path.basename(f)), snip: line.slice(a, b).replace(/\s+/g, ' ') });
        if (!m[0].length) re.lastIndex++;
      }
    }
  });
}
const by = {}; for (const h of hits) (by[h.rule] ||= []).push(h);
const out = [];
out.push('# รายงานสแกนข้อความเกม (lore / สปอยล์)', '', '> สร้างโดย `node tools/audit-lore-text.cjs --md` · ' + new Date().toISOString().slice(0, 10) + ' · สแกน ' + files.length + ' ไฟล์ใน `js/` (ไม่รวมไฟล์เอดิเตอร์/ข้อมูลภาพ) · **รายงานเท่านั้น ไม่แก้ไฟล์**', '> "ไฟล์เรื่อง" = ไฟล์ที่ข้อความถูกกั้นด้วยหมุดเรื่องอยู่แล้ว (main-story · crossroads · endings · story-cast · story-map-data · set-pieces · titles) — ยังต้องตรวจว่าหมุดถูก', '');
out.push('| กฎ | ระดับ | จำนวน | นอกไฟล์เรื่อง | เหตุผล |', '|---|---|---|---|---|');
for (const r of RULES) { const L = by[r.id] || []; out.push(`| ${r.id} | ${r.sev} | ${L.length} | ${L.filter(h => !h.story).length} | ${r.why} |`) }
for (const r of RULES) {
  const L = by[r.id] || []; if (!L.length) continue;
  out.push('', `## ${r.id} (${r.sev}) — ${r.why}`);
  for (const h of L.slice(0, 80)) out.push(`- \`${h.file}:${h.line}\`${h.story ? ' · ไฟล์เรื่อง' : ''} — …${h.snip.replace(/\|/g, '/').replace(/`/g, "'")}…`);
  if (L.length > 80) out.push(`- … อีก ${L.length - 80} จุด`);
}
const text = out.join('\n') + '\n';
const mi = process.argv.indexOf('--md');
if (mi > 0) { const p = path.join(ROOT, process.argv[mi + 1] || 'docs/lore/LORE-TEXT-AUDIT-TH.md'); fs.writeFileSync(p, text); console.log('wrote', path.relative(ROOT, p)) }
for (const r of RULES) { const L = by[r.id] || []; console.log(r.id.padEnd(17), String(L.length).padStart(4), ' outside story files:', L.filter(h => !h.story).length) }
/* v98.1412 · no-regression mode (Master Audit กันถอย) — --write-baseline / --check · docs/audit/baselines/audit-lore-text.json */
if (process.argv.includes('--check') || process.argv.includes('--write-baseline')) {
  const BL = require('./lib/audit-baseline.cjs'), seen = {};
  const F = hits.map(h => { const k = h.rule + ':' + h.file + ':' + h.snip.replace(/\s+/g, '').slice(0, 60); seen[k] = (seen[k] || 0) + 1; return { key: k + (seen[k] > 1 ? '#' + seen[k] : ''), sev: h.sev === 'high' && !h.story ? '✗' : '⚠' } });
  BL.run('audit-lore-text', F);
}
