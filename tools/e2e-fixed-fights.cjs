/* TODO §42 B5 · the festival raid and the scarecrow yard run on battle-field.html with FIXED fields (set-pieces festivalRaid / trainingYard).  node tools/e2e-fixed-fights.cjs */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), MIME = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.css': 'text/css', '.json': 'application/json' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
let ok = 0, bad = 0; const t = (n, c, x = '') => { c ? ok++ : bad++; console.log((c ? '✔ ' : '✘ ') + n + (c ? '' : '  ' + x)) };
srv.listen(0, async () => {
  const port = srv.address().port, b = await chromium.launch();
  
  for (const [name, scene] of [['raid', 'festivalRaid'], ['training', 'trainingYard']]) {
    const pg = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = [], msgs = []; pg.on('pageerror', e => errs.push(e.message)); /* (missing effect pictures — 404 — are an older, separate matter; only script errors count here) */
    await pg.addInitScript(() => { window.__ready = false; addEventListener('message', e => { if (e.data && e.data.type === 'agrenor-battle-ready') window.__ready = true }) });
    const url = await (async () => { const p = await b.newPage(); await p.goto(`http://localhost:${port}/index.html`); const u = await p.evaluate(n => window.BattleLauncher ? BattleLauncher.url(n, { party: '' }) : null, name); await p.close(); return u })();
    t(name + ': launcher points to battle-field.html with scene=' + scene, !!url && url.startsWith('battle-field.html?') && url.includes('scene=' + scene), url);
    await pg.goto(`http://localhost:${port}/` + url); await pg.waitForTimeout(6000);
    const info = await pg.evaluate(() => { try { const st = window.TownBattle?.state?.() || window.__st || null; return { has: !!document.querySelector('canvas'), units: st ? (st.units || []).length : null } } catch (e) { return { err: String(e) } } });
    t(name + ': battle page draws a canvas', info.has, JSON.stringify(info));
    t(name + ': no page errors', !errs.length, errs.slice(0, 3).join(' | ').slice(0, 300));
    await pg.screenshot({ path: `/tmp/fight-${name}.png` }); await pg.close();
  }
  await b.close(); srv.close(); console.log(`\n${ok} ผ่าน · ${bad} ไม่ผ่าน`); process.exit(bad ? 1 : 0);
});
