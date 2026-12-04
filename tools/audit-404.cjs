/* node tools/audit-404.cjs — v98.1394 · TODO §33: loads the main game pages in a real browser (1280×800) and lists every URL that answers 404 / 4xx. Needs the game on :8765 (python3 -m http.server 8765) and Playwright. Report only; v98.1394 result = 0 failing URLs on 7 pages. */
const { chromium } = require('playwright');
const BASE = 'http://localhost:' + (process.env.PORT || 8765) + '/';   /* v98.1412 · PORT= to use another server */
const PAGES = ['index.html?skipTitle=1', 'village-town.html', 'village-place.html?place=market', 'place-interior.html?place=inn', 'world-map.html', 'battle-field.html?battle=1&embed=1&sandbox=1&dbg=1&warm=1&cine=0&r=7&night=0&noflee=1&biome=grass&seed=5&ms=dummy*3', 'village-town.html?town=lakenhold'];
(async () => { const b = await chromium.launch(); const all = new Map();
  /* HERO=female → the female look (localStorage projectA.heroVariant) — the hero's pictures differ per look (js/hero-variant.js) · LIST=1 prints every URL asked for under assets/characters + assets/tactics/imported */
  const HERO = process.env.HERO || '', asked = new Set();
  for (const u of PAGES) { const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
    if (HERO) await p.addInitScript(h => { try { localStorage.setItem('projectA.heroVariant', h) } catch (e) { } }, HERO);
    p.on('request', r => { const k = r.url().replace(BASE, '').split('?')[0]; if (/^assets\/(characters|tactics\/imported)\//.test(k)) asked.add(k) });
    p.on('response', r => { if (r.status() >= 400) { const k = r.url().replace(BASE, '').split('?')[0]; const o = all.get(k) || { s: r.status(), pages: new Set() }; o.pages.add(u.split('?')[0]); all.set(k, o) } });
    await p.goto(BASE + u, { waitUntil: 'load' }).catch(() => { }); await p.waitForTimeout(9000); await p.close() }
  await b.close();
  if (process.env.LIST) { console.log('asked (characters · tactics/imported):', asked.size); for (const k of [...asked].sort()) console.log('  ' + k) }
  const rows = [...all.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  console.log('unique failing URLs:', rows.length); for (const [k, o] of rows.slice(0, 80)) console.log(o.s, k, '←', [...o.pages].join(','));
  /* v98.1412 · no-regression mode (Master Audit ข้อ 13 กันถอย · tools/lib/audit-baseline.cjs): every failing URL = ✗ · --write-baseline / --check · docs/audit/baselines/audit-404.json
     slow (a browser, ~9 s per page) and needs the server — run by tools/test-audit-baselines.cjs only with --browser */
  if (process.argv.includes('--check') || process.argv.includes('--write-baseline')) require('./lib/audit-baseline.cjs').run('audit-404', rows.map(([k, o]) => ({ key: 'http' + o.s + ':' + k, sev: '✗' })));
})();
