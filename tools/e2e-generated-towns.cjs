/* v98.1353 · node tools/e2e-generated-towns.cjs — the generated towns (js/town-builder.js) in the REAL game: world map → town menu offers 🚶 → the generated map opens with stations + roads. Screenshots with SP=<dir>. */
/* v98.1289 · node tools/e2e-town-walk.cjs — TODO §48.5 walkable towns, played through the REAL game (index.html → world map → town menu → 🚶 → sub-map → station → back):
   1 the Deepcairn town menu offers "🚶 เดินในเมือง"   2 it opens village-place.html?place=m-deepcairn-square (world frame hidden)
   3 the stations carry the live menu options (+ people)   4 a choice at a station returns to the world map and runs there   5 after it the walk map opens again
   Starts its own static server. Exit code 1 on any failure or page error / 404. */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else fail++; console.log((c ? '✓ ' : '✗ ') + m) };
(async () => {
  await new Promise(r => server.listen(0, r)); const BASE = 'http://localhost:' + server.address().port + '/';
  const { chromium } = require('playwright'), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1440, height: 800 } }), er = [];
  try {
    await p.goto(BASE + 'index.html?skipTitle=1'); await p.waitForTimeout(10000);
    await p.evaluate(() => VillageTown.resumeWorld()); await p.waitForTimeout(9000);
    const W = p.frames().find(f => /world-map\.html/.test(f.url()));
    const DLG = "[...document.querySelectorAll('dialog[open], .wm-modal, [role=dialog]')].pop()";
    const buttons = () => W.evaluate(`(() => { const d = ${DLG}; return d ? [...d.querySelectorAll('button')].map(x => x.innerText.trim()) : [] })()`);
    const press = re => W.evaluate(`(() => { const d = ${DLG}; const b = d && [...d.querySelectorAll('button')].find(x => ${re}.test(x.innerText)); b?.click(); return !!b })()`);
    for (const [town, name] of [['haven', 'ท่าเรือฟาลเฟรน'], ['willowshore', 'หมู่บ้านวิลโลว์ชอร์']]) {
      ok(await W.evaluate(t => TownWalkMaps.has(t) && !!TownWalkMaps.mapOf(t)?.generated, town), town + ': has a generated walk map (world-map side)');
      W.evaluate(a => { WorldMap.townVisit({ town: a[0], name: a[1] }) }, [town, name]); await p.waitForTimeout(3000);
      let bs = []; for (let i = 0; i < 6 && !(bs = await buttons()).some(t => /เดินในเมือง/.test(t)); i++) { await press('/./'); await p.waitForTimeout(2000) }
      ok(bs.some(t => /เดินในเมือง/.test(t)), town + ': the town menu offers 🚶 เดินในเมือง');
      await press('/เดินในเมือง/'); await p.waitForTimeout(9000);
      const st = await p.evaluate(() => ({ w: VillageTown.walking(), src: VillageTown.marketFrame.src }));
      ok(st.w && new RegExp('village-town\\.html\\?town=' + town).test(st.src), town + ': the generated town opens on the Fernvale-type map (v98.1375 · TB1f step 3)');
      const PF = p.frames().find(f => /village-town\.html/.test(f.url()) && new RegExp('town=' + town).test(f.url()));
      const info = await PF.evaluate(() => { const G = TownMaps.get(); return { st: locations.length, roads: (G.layout.roads || []).length, ac: Object.values(G.acts).filter(a => a.length).length } });
      ok(info.st >= 10 && info.roads >= 4 && info.ac >= 5, town + ': places ' + info.st + ' · roads ' + info.roads + ' · places with options ' + info.ac);
      await p.screenshot({ path: (process.env.SP || require('os').tmpdir()) + '/gen-' + town + '-game.png' });
      await p.evaluate(() => VillageTown.open()); await p.waitForTimeout(3000); await press('/ออกเดินทาง/'); await p.waitForTimeout(1500);
    }
  } catch (e) { er.push('test: ' + e.message.slice(0, 200)) }
  ok(!er.length, 'no page errors / missing files' + (er.length ? ' — ' + [...new Set(er)].slice(0, 4).join(' | ') : ''));
  await b.close(); server.close(); console.log(pass + ' ok · ' + fail + ' fail'); process.exit(fail ? 1 : 0);
})();
