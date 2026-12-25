/* v98.1348 · node tools/e2e-fernvale-crossroad.cjs — TODO §48.13: a Fernvale crossroad whose person is a villager waits in the village.
   Real game: arrive home on the world map → no pop-up, s.village.crHome set → village: ◆ target = that villager → talk → the world map plays the crossroad → back in the village. */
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
    await p.evaluate(() => { s.village.story = Object.assign(s.village.story || {}, { mode: 'done', closed: false }); MainStory.check(s); s.village.character.level = 7; MainStory.advanceTo(s, 'signs', { silent: true }); MainStory.set(s, 'crDay', -1); save() });
    await p.reload(); await p.waitForTimeout(10000);
    await p.evaluate(() => VillageTown.resumeWorld()); await p.waitForTimeout(9000);
    let W = p.frames().find(f => /world-map\.html/.test(f.url()));
    const want = await W.evaluate(() => { const e = Crossroads.pick(WorldState.game(), WorldMap.state(), 'fernvale'); return e ? { id: e.id, who: e.who } : null });
    ok(want && ['oren', 'hugo', 'olwen'].includes(want.who), 'a Fernvale crossroad with a villager is due: ' + JSON.stringify(want));
    W.evaluate(() => WorldMap.arriveHome());
    for (let i = 0; i < 20; i++) { await p.waitForTimeout(500); await W.evaluate(() => { const bt = [...document.querySelectorAll('.wm-modal button')][0]; if (bt && /หมู่บ้านเฟิร์นเวล/.test(document.querySelector('.wm-modal')?.innerText || '')) bt.click() }) }
    const cs0 = await p.evaluate(() => !!Cutscene.isPlaying()), home = await p.evaluate(() => s.village.crHome || null);
    ok(!cs0 && home && home.id === want.id && home.who === want.who, 'arriving home does not pop it up · the person waits: ' + JSON.stringify(home));
    await W.evaluate(() => document.getElementById('wmVillage')?.click()); await p.waitForTimeout(9000);
    ok(!(await p.evaluate(() => VillageTown.onWorld())), 'back in the village');
    const T = await p.evaluate(() => Story.questTargets());
    ok(T && T.npc?.[0] === want.who, '◆ quest target = ' + want.who + ': ' + JSON.stringify(T));
    for (let i = 0; i < 6; i++) { await p.evaluate(() => [...document.querySelectorAll('button')].find(b => /เก็บเข้าสมุดผนึก/.test(b.innerText) && b.offsetParent)?.click()); await p.waitForTimeout(900) }
    if (process.env.SP) { await p.evaluate(w => { try { const f = VillageTown.frame.contentWindow, n = f.NPCS?.find?.(x => x.id === w) } catch (e) { } }, want.who); await p.waitForTimeout(1500); await p.screenshot({ path: process.env.SP + '/fernvale-cr-village.png' }) }
    const talked = await p.evaluate(w => Story.talked(w), want.who); ok(talked, 'talking to them is taken by the story');
    let cs = false; for (let i = 0; i < 40 && !cs; i++) { await p.waitForTimeout(500); cs = await p.evaluate(() => !!Cutscene.isPlaying()) }
    ok(cs, 'the crossroad is told in the cutscene player');
    if (process.env.SP) await p.screenshot({ path: process.env.SP + '/fernvale-cr-scene.png' });
    for (let i = 0; i < 30 && await p.evaluate(() => Cutscene.isPlaying() && !document.querySelector('.cs-ask')); i++) { await p.mouse.click(720, 700); await p.waitForTimeout(500) }
    W = p.frames().find(f => /world-map\.html/.test(f.url()));
    const chose = await p.evaluate(() => { const bt = [...document.querySelectorAll('.cs-ask button')].find(x => !x.disabled && !x.classList.contains('quiet')); if (bt) { bt.click(); return bt.innerText } return null });
    ok(!!chose, 'the talk scene itself offers the choices: ' + chose);
    for (let i = 0; i < 60; i++) { await p.waitForTimeout(500); if (await p.evaluate(() => Cutscene.isPlaying())) { await p.mouse.click(720, 600); continue } const Wn = p.frames().find(f => /world-map\.html/.test(f.url())); if (!Wn) break; await Wn.evaluate(() => { const bt = [...document.querySelectorAll('.wm-modal button')][0]; if (bt) bt.click() }).catch(() => { }) }
    await p.waitForTimeout(6000);
    const after = await p.evaluate(() => ({ world: VillageTown.onWorld(), home: s.village.crHome || null, run: s.village.crRun || null, T: Story.questTargets() }));
    ok(!after.world, 'came back to the village by itself');
    ok(!after.home && !after.run && !after.T, 'nothing left pending: ' + JSON.stringify(after));
    ok(!er.length, 'no page errors' + (er.length ? ': ' + er.slice(0, 2).join(' | ') : ''));
  } catch (e) { ok(false, 'crashed: ' + e.message) } finally { await b.close(); server.close() }
  console.log(pass + ' ok · ' + fail + ' fail'); process.exit(fail ? 1 : 0);
})();
