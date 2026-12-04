/* node tools/test-audit-baselines.cjs — the audit tools must not get worse (TODO HANDOFF H5 · tools/lib/audit-baseline.cjs).
   Runs every audit tool with --check against its committed baseline (docs/audit/baselines/<tool>.json): a new ✗, or more ✗ in a section, fails.
   Fewer ✗ passes (the tool says to run --write-baseline to lock the gain in). ⚠ changes are printed, never fail. Part of tools/run-tests.sh (≈ 40 s).
   After a deliberate change that adds a ✗ the creator accepted: node tools/<tool>.cjs --write-baseline (and say why in docs/CHANGELOG-TH.md). */
'use strict';
const cp = require('child_process'), path = require('path'), ROOT = path.join(__dirname, '..');
const TOOLS = [['audit-npc-lines'], ['audit-npc-situations'], ['audit-town'], ['audit-crossroads', '--no-tests'], ['audit-quests', '--no-tests'], ['audit-player-text']];
let fail = 0;
for (const [tool, ...extra] of TOOLS) {
  const r = cp.spawnSync(process.execPath, [path.join(__dirname, tool + '.cjs'), '--check', ...extra], { cwd: ROOT, encoding: 'utf8', timeout: 240000 });
  const out = String(r.stdout || ''), lines = out.split('\n'), i = lines.findIndex(l => new RegExp('^[✓✗] ' + tool + ' --check').test(l));
  const report = i >= 0 ? lines.slice(i).filter(Boolean) : ['✗ ' + tool + ': ไม่มีบรรทัดผล --check' + (r.error ? ' (' + r.error.message + ')' : '') + ' · ' + String(r.stderr || '').trim().split('\n').slice(-2).join(' · ')];
  const ok = r.status === 0 && i >= 0 && report[0].startsWith('✓');
  if (!ok) fail++;
  console.log((ok ? 'ok   ' : 'FAIL ') + report.join('\n     '));
}
console.log(TOOLS.length - fail + ' ok · ' + fail + ' fail');
process.exit(fail ? 1 : 0);
