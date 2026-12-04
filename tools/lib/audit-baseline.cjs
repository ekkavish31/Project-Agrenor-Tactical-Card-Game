/* tools/lib/audit-baseline.cjs — the no-regression mode of the audit tools (TODO HANDOFF H5 · Master Audit "วิธีเรียก").
   Used by tools/audit-npc-lines.cjs · audit-npc-situations.cjs · audit-town.cjs · audit-crossroads.cjs · audit-quests.cjs:
     BL.run(tool, findings, argv) — findings = [{ key, sev: '✗' | '⚠', text }] · key = '<section>:<stable id>' (section = the text before the first ':', e.g. 'g7' or 'U1')
   --write-baseline → docs/audit/baselines/<tool>.json  { tool, date, total {x, warn}, sections {<section>: {x, warn}}, x: [✗ keys] }
   --check          → compare with that file:
                        a ✗ key that is not in the baseline, or more ✗ in a section than the baseline → print each and set exit code 1
                        fewer ✗ than the baseline → say so (run --write-baseline to lock the gain in) · ⚠ counts are reported, they never fail
   neither flag     → does nothing (the tool prints its own summary). REPORT ONLY like the tools: never edits game data. */
'use strict';
const fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, '..', '..', 'docs', 'audit', 'baselines');
const fileOf = tool => path.join(DIR, tool + '.json');
const sectionOf = key => String(key).split(':')[0] || '?';
function shape(tool, findings) {
  const sections = {}, xKeys = new Set();
  for (const f of findings) { const s = sections[sectionOf(f.key)] ||= { x: 0, warn: 0 }; if (f.sev === '✗') { s.x++; xKeys.add(f.key) } else s.warn++ }
  const total = { x: findings.filter(f => f.sev === '✗').length, warn: findings.filter(f => f.sev !== '✗').length };
  return { tool, date: new Date().toISOString().slice(0, 10), total, sections: Object.fromEntries(Object.entries(sections).sort(([a], [b]) => a.localeCompare(b))), x: [...xKeys].sort() };
}
function check(tool, now) {
  const f = fileOf(tool); if (!fs.existsSync(f)) return { ok: false, lines: [`✗ ${tool}: ไม่มีค่าฐาน ${path.relative(process.cwd(), f)} — รัน node tools/${tool}.cjs --write-baseline ก่อน`] };
  const base = JSON.parse(fs.readFileSync(f, 'utf8')), had = new Set(base.x || []), lines = []; let ok = true;
  for (const k of now.x) if (!had.has(k)) { ok = false; lines.push(`  ✗ ใหม่ [${sectionOf(k)}] ${k}`) }
  for (const [s, v] of Object.entries(now.sections)) { const b = base.sections?.[s] || { x: 0, warn: 0 }; if (v.x > b.x) { ok = false; lines.push(`  ✗ หมวด ${s}: ✗ ${b.x} → ${v.x}`) } else if (v.x < b.x) lines.push(`  ✓ หมวด ${s}: ✗ ลด ${b.x} → ${v.x}`); if (v.warn !== b.warn) lines.push(`  · หมวด ${s}: ⚠ ${b.warn} → ${v.warn}`) }
  for (const [s, b] of Object.entries(base.sections || {})) if (!now.sections[s] && (b.x || b.warn)) lines.push(`  ✓ หมวด ${s}: หายหมด (✗ ${b.x} · ⚠ ${b.warn} → 0)`);
  const fewer = now.total.x < base.total.x;
  lines.unshift(`${ok ? '✓' : '✗'} ${tool} --check: ✗ ${now.total.x} (ค่าฐาน ${base.total.x} · ${base.date}) · ⚠ ${now.total.warn} (ค่าฐาน ${base.total.warn})${ok && fewer ? ' — ✗ ลดลง: รัน --write-baseline เพื่อล็อกค่าใหม่' : ''}`);
  return { ok, lines };
}
function run(tool, findings, argv = process.argv) {
  const now = shape(tool, findings || []);
  if (argv.includes('--write-baseline')) { fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(fileOf(tool), JSON.stringify(now, null, 1) + '\n'); console.log(`written docs/audit/baselines/${tool}.json (✗ ${now.total.x} · ⚠ ${now.total.warn})`) }
  if (argv.includes('--check')) { const r = check(tool, now); console.log(r.lines.join('\n')); if (!r.ok) process.exitCode = 1; return r }
  return { ok: true, now };
}
module.exports = { run, shape, check, sectionOf, DIR };
