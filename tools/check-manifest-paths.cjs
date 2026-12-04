/* node tools/check-manifest-paths.cjs [--fix]
   Every "assets/….png|webp" written in js/asset-manifest.js and data/asset-manifest.json must exist on disk.
   Pictures are converted to .webp when pushed (js/github-push.js), so a manifest that still says .png for a file that is now .webp is the usual drift.
   --fix rewrites those names to the file that exists. Files missing under both names are only reported. Exit 1 when something is wrong (and not fixed). */
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), FIX = process.argv.includes('--fix');
let drift = 0, missing = 0;
for (const f of ['js/asset-manifest.js', 'data/asset-manifest.json']) {
  let t = fs.readFileSync(path.join(ROOT, f), 'utf8'), n = 0; const gone = new Set();
  t = t.replace(/"(assets\/[^"?]+\.(png|webp))"/g, (m, s, ext) => {
    if (fs.existsSync(path.join(ROOT, s))) return m;
    const other = s.replace(/\.(png|webp)$/, ext === 'png' ? '.webp' : '.png');
    if (fs.existsSync(path.join(ROOT, other))) { n++; return FIX ? '"' + other + '"' : m }
    gone.add(s); return m;
  });
  drift += n; missing += gone.size;
  if (FIX && n) fs.writeFileSync(path.join(ROOT, f), t);
  console.log(f + ': ' + n + ' wrong extension' + (FIX && n ? ' (fixed)' : '') + ' · ' + gone.size + ' file(s) missing under both names');
}
/* v98.437 · a RETIRED picture (manifest.retired) must not be listed again — an old staged Cart can bring it back */
let back = 0; { const o = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/asset-manifest.json'), 'utf8')), R = new Set(o.retired || []); for (const a of o.assets || []) if (R.has(a.file)) { back++; console.log('✗ retired but listed again: ' + a.file) } }
/* v98.1412 · no-regression mode (Master Audit ข้อ 13 กันถอย · tools/lib/audit-baseline.cjs): --write-baseline / --check · docs/audit/baselines/check-manifest-paths.json
   ✗ = a picture the manifest calls final / in use whose file is not on disk (the game asks for it → 404) · extension drift · a retired picture listed again
   ⚠ = missing files the manifest already marks unused / planned / missing, and old versions under assets/_versions (history, not loaded by the game) */
if (process.argv.includes('--check') || process.argv.includes('--write-baseline')) {
  const BL = require('./lib/audit-baseline.cjs'), F = [], o = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/asset-manifest.json'), 'utf8')), R = new Set(o.retired || []);
  const gone = f => !fs.existsSync(path.join(ROOT, f)) && !fs.existsSync(path.join(ROOT, f.replace(/\.(png|webp)$/, f.endsWith('.png') ? '.webp' : '.png')));
  const other = f => fs.existsSync(path.join(ROOT, f.replace(/\.(png|webp)$/, f.endsWith('.png') ? '.webp' : '.png'))) && !fs.existsSync(path.join(ROOT, f));
  const SOFT = new Set(['unused', 'planned', 'missing']), seen = new Set();
  for (const a of o.assets || []) { const f = a.file; if (!f || !/^assets\/.+\.(png|webp)$/.test(f)) continue; seen.add(f);
    if (R.has(f)) F.push({ key: 'retired:' + f, sev: '✗' });
    if (other(f)) F.push({ key: 'ext:' + f, sev: '✗' });
    else if (gone(f)) F.push(f.startsWith('assets/_versions/') ? { key: 'versions:' + f, sev: '⚠' } : SOFT.has(a.status) ? { key: 'marked:' + f, sev: '⚠' } : { key: 'missing:' + f, sev: '✗' }) }
  /* other paths written in the manifests (version lists, js/asset-manifest.js) */
  for (const mf of ['js/asset-manifest.js', 'data/asset-manifest.json']) for (const m of fs.readFileSync(path.join(ROOT, mf), 'utf8').matchAll(/"(assets\/[^"?]+\.(?:png|webp))"/g)) { const f = m[1]; if (seen.has(f)) continue; seen.add(f);
    if (other(f)) F.push({ key: 'ext:' + f, sev: '✗' }); else if (gone(f)) F.push(f.startsWith('assets/_versions/') ? { key: 'versions:' + f, sev: '⚠' } : { key: 'ref:' + f, sev: '⚠' }) }
  BL.run('check-manifest-paths', F);
}
const bad = (FIX ? 0 : drift) + back; console.log(bad ? (back ? '✗ retired pictures are listed again' : '✗ run with --fix') : '✓ no extension drift · no retired picture listed'); process.exit(bad ? 1 : (process.exitCode || 0));   /* v98.1412 · keep a failed --check */
