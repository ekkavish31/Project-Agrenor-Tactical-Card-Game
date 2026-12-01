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
  p.on('pageerror', e => er.push(e.message.slice(0, 150))); p.on('response', r => { if (r.status() === 404) er.push('404 ' + r.url().replace(BASE, '')) });
  try {
    await p.goto(BASE + 'index.html?skipTitle=1'); await p.waitForTimeout(10000);
    await p.evaluate(() => VillageTown.resumeWorld()); await p.waitForTimeout(9000);
    const W = p.frames().find(f => /world-map\.html/.test(f.url())); ok(!!W && await W.evaluate(() => !!window.WorldMap?.townVisit), 'world map loaded in the village frame');
    const DLG = "[...document.querySelectorAll('dialog[open], .wm-modal, [role=dialog]')].pop()";
    const buttons = () => W.evaluate(`(() => { const d = ${DLG}; return d ? [...d.querySelectorAll('button')].map(x => x.innerText.trim()) : [] })()`);
    const press = re => W.evaluate(`(() => { const d = ${DLG}; const b = d && [...d.querySelectorAll('button')].find(x => ${re}.test(x.innerText)); b?.click(); return !!b })()`);
    W.evaluate(() => { WorldMap.townVisit({ town: 'deepcairn', name: 'หมู่บ้านดีปแคร์น' }) }); await p.waitForTimeout(3000);
    let bs = []; for (let i = 0; i < 6 && !(bs = await buttons()).some(t => /เดินในเมือง/.test(t)); i++) { await press('/./'); await p.waitForTimeout(2000) }
    ok(bs.some(t => /เดินในเมือง/.test(t)), '1 town menu offers 🚶 เดินในเมือง');
    await press('/เดินในเมือง/'); await p.waitForTimeout(9000);
    const st = await p.evaluate(() => ({ w: VillageTown.walking(), src: VillageTown.marketFrame.src, mh: VillageTown.marketFrame.hidden, wh: VillageTown.frame.hidden }));
    ok(st.w && /place=m-deepcairn-square/.test(st.src) && !st.mh && st.wh, '2 walk map opens over the world map');
    const PF = p.frames().find(f => /village-place\.html/.test(f.url()));
    const sc = await PF.evaluate(() => [...document.querySelectorAll('#shortcuts button')].map(b => b.innerText.replace(/\n/g, ' ')));
    ok(sc.some(t => /ปากเหมือง.*ทำงานในเหมือง/.test(t)) && sc.some(t => /กระดานข่าว.*ข่าวลือ/.test(t)) && sc.some(t => /💬/.test(t)), '3 stations carry the live options + people');
    await PF.evaluate(() => [...document.querySelectorAll('#shortcuts button')].find(x => /กระดานข่าว/.test(x.innerText)).click()); await p.waitForTimeout(8000);
    await PF.evaluate(() => [...document.querySelectorAll('#pick button')].find(x => /ข่าวลือ/.test(x.innerText))?.click()); await p.waitForTimeout(4000);
    const back = await p.evaluate(() => ({ w: VillageTown.walking(), mh: VillageTown.marketFrame.hidden, wh: VillageTown.frame.hidden }));
    ok(!back.w && back.mh && !back.wh && (await buttons()).length > 0, '4 a station choice returns to the world map and runs there');
    await press('/./'); await p.waitForTimeout(6000);
    ok(await p.evaluate(() => VillageTown.walking() && !VillageTown.marketFrame.hidden), '5 the walk map opens again after the choice');
  } catch (e) { er.push('test: ' + e.message.slice(0, 200)) }
  ok(!er.length, 'no page errors / missing files' + (er.length ? ' — ' + [...new Set(er)].slice(0, 4).join(' | ') : ''));
  await b.close(); server.close(); console.log(pass + ' ok · ' + fail + ' fail'); process.exit(fail ? 1 : 0);
})();
