/* node tools/audit-small-text.cjs — v98.1392 · TODO §33: lists every visible text on the battle / village / world-map pages whose EFFECTIVE size (CSS size × transform scale) is under 12 px, at 1280×800 and 844×390.
   Needs the game served on :8765 (python3 -m http.server 8765) and Playwright. Report only. Known blind spot: CSS `zoom` is not applied by getComputedStyle (the village HUD name shows 11 but renders ≥12). */
const { chromium } = require('playwright');
const PAGES = [
  ['battle', 'battle-field.html?battle=1&embed=1&sandbox=1&dbg=1&warm=1&cine=0&r=7&night=0&noflee=1&biome=grass&seed=5&ms=dummy*3', 9000],
  ['village', 'village-town.html', 9000],
  ['world', 'world-map.html', 7000],
];
(async () => {
  const b = await chromium.launch();
  for (const [vw, vh] of [[1280, 800], [844, 390]]) {
    for (const [name, url, wait] of PAGES) {
      const p = await b.newPage({ viewport: { width: vw, height: vh } });
      await p.goto('http://localhost:8765/' + url, { waitUntil: 'load' }).catch(() => { });
      await p.waitForTimeout(wait);
      const res = await p.evaluate(() => {
        const out = new Map();
        const vis = e => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth };
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        let n; while ((n = walker.nextNode())) {
          const t = n.textContent.trim(); if (t.length < 1 || !/[฀-๿a-zA-Z0-9]/.test(t)) continue;
          const e = n.parentElement; if (!e || ['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(e.tagName) || !vis(e)) continue;
          const cs = getComputedStyle(e); let fs = parseFloat(cs.fontSize);
          // effective size = font-size × cumulative scale of transforms (cards are scaled down)
          let sc = 1; for (let x = e; x && x !== document.documentElement; x = x.parentElement) { const tr = getComputedStyle(x).transform; if (tr && tr !== 'none') { const m = tr.match(/matrix\(([^)]+)\)/); if (m) { const a = m[1].split(',').map(Number); sc *= Math.hypot(a[0], a[1]) } } }
          const eff = fs * sc; if (eff >= 12) continue;
          const path = (() => { let s = e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : ''); const pe = e.parentElement; if (pe) s = (pe.id ? '#' + pe.id : pe.className && typeof pe.className === 'string' ? '.' + pe.className.trim().split(/\s+/)[0] : pe.tagName.toLowerCase()) + ' > ' + s; return s })();
          const k = path + ' @' + eff.toFixed(1) + (sc !== 1 ? ' (css ' + fs + ' × ' + sc.toFixed(2) + ')' : '');
          const o = out.get(k) || { n: 0, sample: t.slice(0, 24) }; o.n++; out.set(k, o);
        }
        return [...out.entries()].sort((a, b) => b[1].n - a[1].n).slice(0, 25).map(([k, v]) => v.n + '× ' + k + ' · "' + v.sample + '"');
      });
      console.log('\n## ' + name + ' ' + vw + '×' + vh + ' — text under 12 px effective: ' + res.length + ' groups');
      for (const l of res) console.log('  ' + l);
      await p.close();
    }
  }
  await b.close();
})();
