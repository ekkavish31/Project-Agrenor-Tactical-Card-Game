// the signs of the six kinds (glyphs.json) as white-on-black masks for the wax seals of paint.py · node tools/trade-cards/glyphs.cjs <out>
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), out = process.argv[2];
const K = JSON.parse(fs.readFileSync(path.join(__dirname, 'glyphs.json'), 'utf8'));
(async () => { fs.mkdirSync(out, { recursive: true }); const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 240, height: 240 } });
  for (const [k, d] of Object.entries(K)) { await p.setContent(`<body style="margin:0;background:#000"><svg width="240" height="240" viewBox="-4 -4 32 32"><path fill="#fff" fill-rule="evenodd" d="${d}"/></svg>`); await p.screenshot({ path: `${out}/glyph-${k}.png` }) }
  await b.close() })();
