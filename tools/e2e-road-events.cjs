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
  /* v98.1824 · a town on the map page alone (no story steps waiting at the gate): food and potions, then the trade goods */
  const town = (async () => {
    const q = await b.newPage({ viewport: { width: 1280, height: 720 } }); q.on('pageerror', e => er.push(e.message)); const up = s => q.waitForSelector(s, { timeout: 40000 });
    await q.goto(BASE + 'world-map.html', { waitUntil: 'domcontentloaded' }); await q.waitForFunction(() => window.WMRoad && window.WorldMap?.state()); await q.waitForTimeout(2500);
    q.evaluate(() => { WorldMap.state().gold = 300; return WMRoad.town('brookmere') }).catch(() => { }); await up('.wm-modal button'); await q.evaluate(() => [...document.querySelectorAll('.wm-modal button')].find(b => /เสบียงและยา/.test(b.innerText)).click()); await up('#tradeUI [data-a=pay]');
    const r = await q.evaluate(() => { const S = WorldMap.state(), a = [S.gold, S.food], f = +document.querySelector('#tradeUI .num').textContent, who = document.querySelector('#tradeUI .t-say').innerText; document.querySelector('#tradeUI [data-a=pay]').click(); return { ok: S.gold === a[0] - f && S.food === a[1] + 4, who } });
    ok(r.ok && /โอดริก/.test(r.who), 'a town: its own merchant sells four food for the price shown');
    await q.evaluate(() => document.querySelector('#tradeUI .t-cats [data-t="1"]').click()); await up('#tradeUI .t-note'); ok(true, 'a town: the other sign opens the trade goods'); await q.evaluate(() => document.querySelector('#tradeUI [data-a=close]').click()); await up('.wm-modal button'); ok(await q.evaluate(() => !document.querySelector('#tradeUI')), 'closing it goes back to the town'); await q.close();
  })(); town.catch(() => { });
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
    const mer = await W.evaluate(() => /พ่อค้าเร่/.test(document.querySelector('#tradeUI .t-say')?.innerText || ''));
    ok(mer, 'the merchant (buying = a real choice) stands at a stall with cards');
    await W.evaluate(() => document.querySelector('#tradeUI .t-x')?.click());
    /* v98.1824 · buying on the road and in town on the stall (js/shop-stall.js) */
    const press = q => W.evaluate(q => { const e = document.querySelector('#tradeUI ' + q); if (!e || e.disabled) throw Error('no button ' + q); e.click() }, q), have = () => W.evaluate(() => { const S = WorldMap.state(); return [S.gold, S.food, S.potions, S.day, !!document.querySelector('#tradeUI')] }), wait = () => p.waitForTimeout(500);
    await W.evaluate(() => { WorldMap.state().gold = 300; WMRoad.encounter('merchant') }); await wait(); let h = await have(); await press('[data-n="1"]'); await press('[data-a=pay]'); let j = await have(); ok(j[0] === h[0] - 36 && j[1] === h[1] + 4, 'the merchant: two lots of food for 36'); await press('.t-x'); await wait();
    W.evaluate(() => WMRoad.stop('hamlet')); await wait(); h = await have(); await press('[data-k=rest]'); await press('[data-a=pay]'); await wait(); j = await have(); ok(j[0] === h[0] - 8 && j[4], 'the caravan camp: a night costs 8 and the table is still there in the morning'); await press('.t-x'); await wait();
    await town;
    ok(!er.length, 'no page errors' + (er.length ? ': ' + er.slice(0, 2).join(' | ') : ''));
  } catch (e) { ok(false, 'crashed: ' + e.message) } finally { await b.close(); server.close() }
  console.log(pass + ' ok · ' + fail + ' fail'); process.exit(fail ? 1 : 0);
})();
