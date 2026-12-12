#!/usr/bin/env node
/* v98.1448 · node tools/build-play-manifest.cjs [--check]
   Writes js/asset-manifest-play.js (the lean copy the game pages load) from js/asset-manifest.js · rules in js/play-manifest.js.
   Run it after any tool that rewrites js/asset-manifest.js (Python importers etc.) · pushes from the editors write both files by themselves.
   --check: exit 1 when the committed copy is stale (tools/test-play-manifest.cjs). */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), FULL = path.join(ROOT, 'js/asset-manifest.js'), PLAY = path.join(ROOT, 'js/asset-manifest-play.js');
const PM = require('../js/play-manifest.js');
function build(fullText) { const c = { window: {} }; vm.runInNewContext(fullText, c); return PM.text(c.window.ASSET_MANIFEST) }
if (require.main === module) {
  const want = build(fs.readFileSync(FULL, 'utf8'));
  if (process.argv.includes('--check')) {
    const have = fs.existsSync(PLAY) ? fs.readFileSync(PLAY, 'utf8') : '';
    if (have !== want) { console.error('✗ js/asset-manifest-play.js is stale — run: node tools/build-play-manifest.cjs'); process.exit(1) }
    console.log('✓ js/asset-manifest-play.js matches js/asset-manifest.js'); process.exit(0)
  }
  fs.writeFileSync(PLAY, want);
  console.log(`wrote js/asset-manifest-play.js · ${(want.length / 1048576).toFixed(2)} MB (full ${(fs.statSync(FULL).size / 1048576).toFixed(2)} MB)`)
}
module.exports = { build };
