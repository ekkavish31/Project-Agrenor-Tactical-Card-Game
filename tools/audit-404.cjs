/* node tools/audit-404.cjs — v98.1394 · TODO §33: loads the main game pages in a real browser (1280×800) and lists every URL that answers 404 / 4xx. Needs the game on :8765 (python3 -m http.server 8765) and Playwright. Report only; v98.1394 result = 0 failing URLs on 7 pages. */
const { chromium } = require('playwright');
const PAGES = ['index.html?skipTitle=1', 'village-town.html', 'village-place.html?place=market', 'place-interior.html?place=inn', 'world-map.html', 'battle-field.html?battle=1&embed=1&sandbox=1&dbg=1&warm=1&cine=0&r=7&night=0&noflee=1&biome=grass&seed=5&ms=dummy*3', 'village-town.html?town=lakenhold'];
(async () => { const b = await chromium.launch(); const all = new Map();
  for (const u of PAGES) { const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
    p.on('response', r => { if (r.status() >= 400) { const k = r.url().replace('http://localhost:8765/', '').split('?')[0]; const o = all.get(k) || { s: r.status(), pages: new Set() }; o.pages.add(u.split('?')[0]); all.set(k, o) } });
    await p.goto('http://localhost:8765/' + u, { waitUntil: 'load' }).catch(() => { }); await p.waitForTimeout(9000); await p.close() }
  await b.close();
  const rows = [...all.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  console.log('unique failing URLs:', rows.length); for (const [k, o] of rows.slice(0, 80)) console.log(o.s, k, '←', [...o.pages].join(','));
})();
