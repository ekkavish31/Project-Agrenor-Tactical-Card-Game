#!/usr/bin/env node
/* v98.1625 · writes the pictures of the full-art card face into assets/cards/full/: one frame per element (transparent where the art shows) and the card pictures with a character.
   Run: python3 -m http.server 8765 (repo root) · node tools/cards/build-full-face.cjs   (needs Playwright, Python with Pillow) */
'use strict';
const { chromium } = require('playwright'), { execFileSync } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const BASE = process.env.BASE || 'http://localhost:8765/', OUT = path.join(__dirname, '..', '..', 'assets', 'cards', 'full'), URL = BASE + 'tools/cards/full-face.html';
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'full-face-')), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 800, height: 1120 } });
  await p.goto(URL); const list = await p.evaluate(() => window.LIST);
  for (const [kind, names] of Object.entries(list)) for (const n of names) {
    await p.goto(`${URL}?${kind}=${n}`, { waitUntil: 'networkidle' });
    const png = path.join(tmp, n + '.png'), out = path.join(OUT, (kind === 'art' ? 'art-' : '') + n + '.webp');
    await p.locator('#c').screenshot({ path: png, omitBackground: true });
    execFileSync('python3', ['-c', 'import sys;from PIL import Image;Image.open(sys.argv[1]).save(sys.argv[2],quality=88,method=6)', png, out]); console.log(path.relative(process.cwd(), out), fs.statSync(out).size);
  }
  await b.close();
})();
