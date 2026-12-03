/* v98.1389 · node tools/e2e-town-event-walk.cjs — TODO §48.16d: today's town event is done by playing in the walkable town map, not by a button.
   Real game → world map → a town whose event today is 🗝 the thief → the town card's event button opens the town map (Fernvale-type) → a running thief with ◆ (js/town-quest.js)
   → touching him ends the walk with 'event' → TownEvents.act(walked) = caught for sure (+10 💰) → told as toasts, no window. */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else fail++; console.log((c ? '✓ ' : '✗ ') + m) };
const TOWN = 'deepcairn';
(async () => {
  await new Promise(r => server.listen(0, r)); const BASE = 'http://localhost:' + server.address().port + '/';
  const { chromium } = require('playwright'), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1440, height: 800 } }), er = [];
  p.on('pageerror', e => er.push(e.message));
  try {
    await p.goto(BASE + 'index.html?skipTitle=1'); await p.waitForTimeout(10000);
    await p.evaluate(() => VillageTown.resumeWorld()); await p.waitForTimeout(9000);
    const W = p.frames().find(f => /world-map\.html/.test(f.url()));
    const day = await W.evaluate(t => { for (let d = 1; d < 400; d++) if (TownEvents.today(t, d)?.id === 'thief') return d; return 0 }, TOWN);
    ok(day > 0, 'a day with the thief in ' + TOWN + ': ' + day);
    await W.evaluate(d => { WorldState.game().day = d; const S = WorldMap.state(); S.townEv = {}; S.gold = 100 }, day);
    const spec = await W.evaluate(t => TownEvents.walkSpec(WorldMap.state(), t), TOWN);
    ok(spec && spec.kind === 'thief' && spec.flee, 'walkSpec = a fleeing thief: ' + JSON.stringify(spec));
    const DLG = "[...document.querySelectorAll('.wm-modal')].pop()";
    const press = re => W.evaluate(`(() => { const d = ${DLG}; const b = d && [...d.querySelectorAll('button')].find(x => ${re}.test(x.innerText)); b?.click(); return !!b })()`);
    W.evaluate(t => { WorldMap.townVisit({ town: t, name: t }) }, TOWN); await p.waitForTimeout(3000);
    let hit = false; for (let i = 0; i < 8 && !(hit = await press('/วิ่งไล่จับ/')); i++) { await press('/./'); await p.waitForTimeout(2000) }
    ok(hit, 'the town card offers 🏃 วิ่งไล่จับ and it opens the town map');
    await p.waitForTimeout(25000);
    const st = await p.evaluate(() => ({ w: VillageTown.walking(), src: VillageTown.marketFrame.src, ev: VillageTown.walkEvent && VillageTown.walkEvent.kind }));
    ok(st.w && st.ev === 'thief' && /village-town\.html\?town=/.test(st.src), 'walking the town with the event on: ' + JSON.stringify(st));
    const PF = p.frames().find(f => /village-town\.html/.test(f.url()) && f.url().includes('town=' + TOWN));
    for (let k = 0; k < 80 && await p.evaluate(() => document.body.classList.contains('cs-open')); k++) { await p.keyboard.press('Space'); await p.mouse.click(720, 600); await p.waitForTimeout(400) }   /* a story scene may be playing over the town (the town map is frozen under it) */
    const csLeft = await p.evaluate(() => document.body.classList.contains('cs-open') ? (window.Cutscene?.current?.()?.id || 'open') : '');
    ok(!csLeft, 'no cutscene left over the town' + (csLeft ? ': ' + csLeft : ''));
    let th = null; for (let i = 0; i < 20 && !th; i++) { await p.waitForTimeout(500); th = await PF.evaluate(() => (TownQuest.objects() || []).find(o => o.kind === 'thief') || null) }
    ok(th && th.flee, 'a running thief stands in the town map: ' + JSON.stringify(th && { u: +th.u.toFixed(1), v: +th.v.toFixed(1), label: th.label }));
    const m0 = await PF.evaluate(() => (TownQuest.targets() || []).some(m => /ขโมย/.test(m.label || '')));
    ok(m0, 'the thief has the ◆ marker');
    if (process.env.SP) { await PF.evaluate(() => { const o = (TownQuest.objects() || []).find(o => o.kind === 'thief'); if (o) { hero.u = o.u - 3; hero.v = o.v - 1 } }); await p.waitForTimeout(1500); const url = await PF.evaluate(() => g.canvas.toDataURL('image/png')); fs.writeFileSync(process.env.SP + '/town-thief.png', Buffer.from(url.split(',')[1], 'base64')) }
    const g0 = await W.evaluate(() => WorldMap.state().gold);
    for (let i = 0; i < 40 && await p.evaluate(() => VillageTown.walking()); i++) { await PF.evaluate(() => { const o = (TownQuest.objects() || []).find(o => o.kind === 'thief'); if (o) { hero.u = o.u + .4; hero.v = o.v } }); await p.waitForTimeout(250) }
    await p.waitForTimeout(3000);
    const after = await W.evaluate(() => ({ gold: WorldMap.state().gold, modal: !!document.querySelector('.wm-modal-bg') && /จับขโมย|ขโมยหาย/.test(document.querySelector('.wm-modal')?.innerText || ''), done: (WorldMap.state().townEv || {}) }));
    ok(after.gold === g0 + 10 && !after.modal, 'caught him: +10 💰 (sure, no dice) · no result window · ' + JSON.stringify({ g0, ...after }));
    ok(!(await W.evaluate(t => TownEvents.walkSpec(WorldMap.state(), t), TOWN)), 'once a day: no event left today');
    ok(!er.length, 'no page errors' + (er.length ? ': ' + er.slice(0, 2).join(' | ') : ''));
  } catch (e) { ok(false, 'crashed: ' + e.message) } finally { await b.close(); server.close() }
  console.log(pass + ' ok · ' + fail + ' fail'); process.exit(fail ? 1 : 0);
})();
