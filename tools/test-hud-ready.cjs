/* v98.1220 · HUD READY audit — at the moment each page lets the player play (its cover is gone), EVERY visible interface picture must already be loaded:
   <img> complete with a size · CSS background / border-image / mask pictures of visible elements (and ::before / ::after) finished downloading before that moment.
   Also fails on any picture js/ui-preload.js recorded as "late". Runs with a slowed network so a race shows up.
   Run:  python3 -m http.server 8810 &   then   node tools/test-hud-ready.cjs        (PASS / FAIL per page) */
const { chromium } = require('playwright');
const BASE = 'http://localhost:' + (process.env.PORT || 8810) + '/';
const PAGES = [
  ['village-town', 'village-town.html', () => !!window.__townDrawnAt && !document.getElementById('townLoading')],
  ['village-place', 'village-place.html?place=market', () => window.__imgGateOpen === false],
  ['place-interior', 'place-interior.html?place=inn', () => window.__imgGateOpen === false],
  ['world-map', 'world-map.html', () => window.UIPreload?.done && !document.getElementById('uiPreloadCover')],
  ['battle', 'battle-field.html?battle=1&embed=1&imm=1&noflee=1&r=6&biome=grass&seed=4101&ms=goat*1&hhp=60&hmax=60&hero=1', () => window.UIPreload?.done && !!window.TownBattle?.units?.()?.length],
  ['index', 'index.html', () => window.UIPreload?.done]
];
const AUDIT = () => {
  const vis = el => { const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.right < 0 || r.top > innerHeight || r.left > innerWidth) return false; const cs = getComputedStyle(el); return cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0.05 };
  const ui = u => /\/assets\/(ui\/|icons\/|v03\/(hud|ivory)|cards\/frame|cursor)/.test(u);
  const done = new Map(performance.getEntriesByType('resource').map(e => [new URL(e.name).pathname, e.responseEnd]));
  const now = performance.now(), bad = [], urls = v => [...String(v || '').matchAll(/url\(\s*["']?([^"')]+)/g)].map(m => new URL(m[1], location.href).pathname);
  let n = 0;
  for (const el of document.querySelectorAll('body *')) {
    if (!vis(el)) continue;
    if (el.tagName === 'IMG' && el.src && ui(new URL(el.src).pathname)) { n++; if (!(el.complete && el.naturalWidth)) bad.push('<img> ' + new URL(el.src).pathname) }
    for (const pseudo of [null, '::before', '::after']) { const cs = getComputedStyle(el, pseudo); for (const p of ['background-image', 'border-image-source', 'mask-image', '-webkit-mask-image', 'cursor']) for (const u of urls(cs.getPropertyValue(p))) { if (!ui(u)) continue; n++; const t = done.get(u); if (t == null || t > now) bad.push(p + ' ' + u) } }
  }
  /* v98.1233 · every game-cursor picture (OS stills 1×/2× + atlases) must be in before play — the cursor changes the moment the pointer moves */
  for (const im of window.UIPreload?.keep || []) if (/\/assets\/cursor/.test(im.src)) { n++; if (!(im.complete && im.naturalWidth)) bad.push('cursor ' + new URL(im.src).pathname) }
  return { checked: n, bad: [...new Set(bad)], late: window.UIPreload?.late || [] };
};
(async () => {
  const b = await chromium.launch(); let fail = 0;
  for (const [name, url, ready] of PAGES) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 810 } }), p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(() => performance.setResourceTimingBufferSize(4000));   /* v98.1598 · the browser lists only the first 250 files by default: pages that load more had finished pictures counted as not ready */
    const cdp = await ctx.newCDPSession(p); await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 40, downloadThroughput: 6 * 1024 * 1024, uploadThroughput: 1024 * 1024 });
    await p.goto(BASE + url, { waitUntil: 'commit' });
    try { await p.waitForFunction(ready, null, { timeout: 120000, polling: 30 }) } catch (e) { console.log('FAIL', name, 'never became ready'); fail++; await ctx.close(); continue }
    const r = await p.evaluate(AUDIT); await p.waitForTimeout(4000); const late = await p.evaluate(() => window.UIPreload?.late || []);
    const ok = !r.bad.length && !late.length; if (!ok) fail++;
    console.log((ok ? 'PASS' : 'FAIL') + ' ' + name.padEnd(15) + ' checked ' + r.checked + ' picture uses' + (r.bad.length ? ' · NOT READY: ' + r.bad.join(' | ') : '') + (late.length ? ' · LATE: ' + late.join(' | ') : '') + (errs.length ? ' · page errors: ' + errs.slice(0, 2).join(' | ') : ''));
    await ctx.close();
  }
  await b.close(); console.log(fail ? 'FAIL' : 'PASS'); process.exit(fail ? 1 : 0);
})();
