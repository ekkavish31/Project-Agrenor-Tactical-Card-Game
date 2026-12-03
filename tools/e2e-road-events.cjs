/* v98.1390 · node tools/e2e-road-events.cjs — TODO §48.16b: what happens on the road is told in a caption, the walk goes on (no window to click away).
   Real game → world map → encounter chest / shrine / old map / trap / night event: no .wm-modal · .wm-say shows it · returns false (does not stop the walk)
   · the chest also gives a thing of the land · the travelling merchant (a real choice: buying) keeps its window. */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else fail++; console.log((c ? '✓ ' : '✗ ') + m) };
(async () => {
  await new Promise(r => server.listen(0, r)); const BASE = 'http://localhost:' + server.address().port + '/';
  const { chromium } = require('playwright'), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1440, height: 800 } }), er = [];
  p.on('pageerror', e => er.push(e.message));
  try {
    await p.goto(BASE + 'index.html?skipTitle=1'); await p.waitForTimeout(10000);
    await p.evaluate(() => { s.village.story = Object.assign(s.village.story || {}, { mode: 'done', closed: false }); save() });
    await p.reload(); await p.waitForTimeout(10000);
    await p.evaluate(() => VillageTown.resumeWorld()); await p.waitForTimeout(9000);
    const W = p.frames().find(f => /world-map\.html/.test(f.url()));
    ok(!!W && await W.evaluate(() => !!window.WMRoad), 'world map up · WMRoad');
    const things = () => W.evaluate(() => { const v = WorldState.game().village; return Object.values(v.bag || {}).reduce((a, n) => a + n, 0) + Object.values(v.materials || {}).reduce((a, n) => a + n, 0) });
    const run = (fn) => W.evaluate(async fn => { const r = await eval(fn); await new Promise(r => setTimeout(r, 200)); return { r, modal: !!document.querySelector('.wm-modal-bg'), say: document.querySelector('.wm-say.on')?.innerText || '' } }, fn);
    const t0 = await things(), g0 = await W.evaluate(() => WorldMap.state().gold);
    for (const [k, re] of [['chest', /หีบสมบัติ/], ['shrine', /ศาลเจ้า/], ['oldmap', /แผนที่เก่า/], ['trap', /กับดัก/]]) {
      const x = await run(`WMRoad.encounter('${k}', { biome: 'forest' })`);
      ok(x.r === false && !x.modal && re.test(x.say), k + ': told in the caption, the walk goes on · ' + JSON.stringify(x).slice(0, 220));
    }
    if (process.env.SP) { for (let i = 0; i < 8; i++) { await p.evaluate(() => [...document.querySelectorAll('button')].find(b => /เก็บเข้าสมุดผนึก/.test(b.innerText) && b.offsetParent)?.click()); await p.waitForTimeout(700) } await W.evaluate(() => WMRoad.encounter('chest', { biome: 'forest' })); await p.waitForTimeout(500); await p.screenshot({ path: process.env.SP + '/road-chest.png' }) }
    ok(await W.evaluate(() => WorldMap.state().gold) > g0 && await things() > t0, 'the chest gave gold and a thing of the land');
    let nights = 0; for (let i = 0; i < 6; i++) { const x = await run('WMRoad.night()'); if (x.r === false && !x.modal && x.say) nights++ }
    ok(nights === 6, 'night events (wisp / howl / moonlight) are told, no window: ' + nights + '/6');
    const camp = await run(`WMRoad.encounter('camp')`);
    ok(camp.r === true && !camp.modal && /พักแรมปลอดภัย/.test(camp.say), 'a safe camp stops the walk and tells how to camp there (no window): ' + JSON.stringify(camp).slice(0, 200));
    W.evaluate(() => WMRoad.encounter('merchant')); await p.waitForTimeout(600);
    const mer = await W.evaluate(() => /พ่อค้าเร่/.test(document.querySelector('.wm-modal')?.innerText || ''));
    ok(mer, 'the merchant (buying = a real choice) keeps its window');
    await W.evaluate(() => [...document.querySelectorAll('.wm-modal button')].pop()?.click());
    ok(!er.length, 'no page errors' + (er.length ? ': ' + er.slice(0, 2).join(' | ') : ''));
  } catch (e) { ok(false, 'crashed: ' + e.message) } finally { await b.close(); server.close() }
  console.log(pass + ' ok · ' + fail + ' fail'); process.exit(fail ? 1 : 0);
})();
