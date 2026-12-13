/* node tools/test-audit-baselines.cjs — the audit tools must not get worse (TODO HANDOFF H5 · tools/lib/audit-baseline.cjs).
   Runs every audit tool with --check against its committed baseline (docs/audit/baselines/<tool>.json): a new ✗, or more ✗ in a section, fails.
   Fewer ✗ passes (the tool says to run --write-baseline to lock the gain in). ⚠ changes are printed, never fail. Part of tools/run-tests.sh (≈ 50 s). = "Master Audit ด่วน" (skill master-audit) · --browser also runs audit-404.
   After a deliberate change that adds a ✗ the creator accepted: node tools/<tool>.cjs --write-baseline (and say why in docs/CHANGELOG-TH.md). */
'use strict';
const cp = require('child_process'), path = require('path'), ROOT = path.join(__dirname, '..');
/* v98.1412 · + audit-lore-text (ข้อ 2) · check-manifest-paths (ข้อ 13) · audit-story-progress (ข้อ 1) · --browser adds audit-404 (ข้อ 13 · Playwright + a server on PORT or :8765 · ~1 min) */
const TOOLS = [['audit-npc-lines'], ['audit-npc-behavior'], ['world-registry'], ['audit-npc-situations'], ['audit-town'], ['audit-crossroads', '--no-tests'], ['audit-quests', '--no-tests'], ['audit-player-text'], ['audit-lore-text'], ['check-manifest-paths'], ['audit-story-progress'], ['audit-cards'], ['audit-robustness']];   /* v98.1418 · + audit-robustness (ข้อ 16 · สแกนโค้ด · บอทป่วน tools/e2e-chaos.cjs ช้าเกินไปสำหรับชุดด่วน รันแยก) */   /* v98.1413 · + audit-cards (ข้อ 1ซ การ์ด · มอนสเตอร์ · ไอเทม) */
/* v98.1414 · --browser also loads every old save of tools/fixtures/saves into today's game (audit-saves · ข้อ 6 · ~5 min) */
if (process.argv.includes('--browser')) TOOLS.push(['audit-404'], ['audit-saves']);
/* v98.1448 · Master Audit 12 ธ.ค. P1: audit-saves takes ~10 min on a slow machine (12 saves × 2 loads) — 4 min cut it off (ETIMEDOUT) every time. Own limit per tool. */
const LIMIT = { 'audit-saves': 1500000, 'audit-404': 600000 };
let fail = 0;
for (const [tool, ...extra] of TOOLS) {
  const r = cp.spawnSync(process.execPath, [path.join(__dirname, tool + '.cjs'), '--check', ...extra], { cwd: ROOT, encoding: 'utf8', timeout: LIMIT[tool] || 240000 });
  const out = String(r.stdout || ''), lines = out.split('\n'), i = lines.findIndex(l => new RegExp('^[✓✗] ' + tool + ' --check').test(l));
  const report = i >= 0 ? lines.slice(i).filter(Boolean) : ['✗ ' + tool + ': ไม่มีบรรทัดผล --check' + (r.error ? ' (' + r.error.message + ')' : '') + ' · ' + String(r.stderr || '').trim().split('\n').slice(-2).join(' · ')];
  const ok = r.status === 0 && i >= 0 && report[0].startsWith('✓');
  if (!ok) fail++;
  console.log((ok ? 'ok   ' : 'FAIL ') + report.join('\n     '));
}
console.log(TOOLS.length - fail + ' ok · ' + fail + ' fail');
process.exit(fail ? 1 : 0);
