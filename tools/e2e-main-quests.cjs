/* v98.1328 · node tools/e2e-main-quests.cjs — TODO §48.13 the main story's walked quest steps, played through the REAL game:
   1 after the prologue the tracker shows the main quest (+ 📍 นำทาง)   2 the world map's gold ◆ town = the step's town
   3 visiting that town opens its walk map at once (no menu)   4 the station carries the ◆ action   5 walking onto it plays the cutscene
   6 the step's flags are written (same as the old three visits)   7 back in the walk map · the tracker moves on. Screenshots only with SP=<dir>. */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else fail++; console.log((c ? '✓ ' : '✗ ') + m) };
(async () => {
  await new Promise(r => server.listen(0, r)); const BASE = 'http://localhost:' + server.address().port + '/';
  const { chromium } = require('playwright'), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1440, height: 800 } }), er = [];
  await p.addInitScript(() => { try { localStorage.setItem('town-walk-legacy', '1') } catch (e) { } });   /* v98.1375 · this test drives the station list of the old sub-map (village-place.html); the Fernvale-type map (TB1f step 3) is covered by e2e-town-walk */
  try {
    await p.goto(BASE + 'index.html?skipTitle=1'); await p.waitForTimeout(10000);
    await p.evaluate(() => { s.village.story = Object.assign(s.village.story || {}, { mode: 'done', closed: false }); MainStory.check(s); s.village.character.level = 5; MainStory.check(s); MainStory.set(s, 'ms_signs', true); save() });
    await p.reload(); await p.waitForTimeout(10000);
    const tr = await p.evaluate(() => { const t = document.getElementById('storyTracker'); return t && !t.hidden ? t.innerText.replace(/\s+/g, ' ') : '(hidden)' });
    ok(/เรื่องหลัก/.test(tr) && /คำของผู้แสวงบุญ/.test(tr) && /นำทาง/.test(tr), 'tracker shows the main quest: ' + tr.slice(0, 140));
    await p.screenshot({ path: (process.env.SP || require('os').tmpdir()) + '/mq-tracker.png' });
    await p.evaluate(() => VillageTown.resumeWorld()); await p.waitForTimeout(9000);
    const W = p.frames().find(f => /world-map\.html/.test(f.url()));
    ok(await W.evaluate(() => MilestoneScenes.goal(WorldState.game()) === 'northgate'), 'world-map ◆ town = Mirnul');
    W.evaluate(() => { WorldMap.townVisit({ town: 'northgate', name: 'ด่านเมียร์นูล' }) }); await p.waitForTimeout(4000);
    // crossroads may come first: click through modals until walking
    const seen = []; for (let i = 0; i < 90 && !(await p.evaluate(() => VillageTown.walking())); i++) { if (await p.evaluate(() => Cutscene.isPlaying())) { seen.push('cs'); await p.mouse.click(720, 560) } else { const t = await W.evaluate(() => { const d = [...document.querySelectorAll('dialog[open], .wm-modal')].pop(); const b = d && [...d.querySelectorAll('button')].pop(); b?.click(); return d ? d.innerText.slice(0, 60) : '' }); if (t) seen.push('dlg:' + t) } await p.waitForTimeout(700) }
    ok(await p.evaluate(() => VillageTown.walking()), 'the town with a quest station opens its walk map straight away');
    await p.waitForTimeout(6000);
    const PF = p.frames().find(f => /village-place\.html/.test(f.url()));
    const sc = await PF.evaluate(() => [...document.querySelectorAll('#shortcuts button')].map(b => b.innerText.replace(/\n/g, ' ')));
    ok(sc.some(t => /◆ คำของผู้แสวงบุญ/.test(t)), 'the station carries the ◆ quest action');
    for (let i = 0; i < 4; i++) { await p.evaluate(() => [...document.querySelectorAll('button')].find(b => /เก็บเข้าสมุดผนึก/.test(b.innerText) && b.offsetParent)?.click()); await p.waitForTimeout(1200) }
    await p.screenshot({ path: (process.env.SP || require('os').tmpdir()) + '/mq-walk.png' });
    await PF.evaluate(() => [...document.querySelectorAll('#shortcuts button')].find(x => /ที่พักผู้แสวงบุญ/.test(x.innerText)).click()); await p.waitForTimeout(9000);
    const cs = await p.evaluate(() => !!Cutscene.isPlaying());
    ok(cs, 'walking onto the station plays the scene (no menu)');
    await p.screenshot({ path: (process.env.SP || require('os').tmpdir()) + '/mq-scene.png' });
    for (let i = 0; i < 40 && await p.evaluate(() => Cutscene.isPlaying()); i++) { await p.mouse.click(720, 600); await p.waitForTimeout(600) }
    await p.waitForTimeout(3000);
    const f = await p.evaluate(() => ({ v: MainStory.flag(s, 'faithVisits'), w: VillageTown.walking() }));
    ok(f.v === 3, 'faith flags written: ' + JSON.stringify(f));
    ok(f.w, 'back in the walk map after the step');
    const tr2 = await p.evaluate(() => document.getElementById('storyTracker')?.innerText.replace(/\s+/g, ' ') || '');
    ok(/ค่ายผู้อพยพ/.test(tr2), 'tracker moved to the next step: ' + tr2.slice(0, 100));
    /* v98.1331 · TODO §48.14 C: the crossroad of this town waits at the person (◆ + face), not at the gate */
    const PF2 = p.frames().find(f => /village-place\.html/.test(f.url())); await p.waitForTimeout(2000);
    const sc2 = await PF2.evaluate(() => [...document.querySelectorAll('#shortcuts button')].map(b => b.innerText.replace(/\n/g, ' ')));
    const crBtn = sc2.find(t => /⑂/.test(t)); ok(!!crBtn, 'a crossroad waits at a station: ' + (crBtn || sc2.join(' | ')).slice(0, 120));
    const crId = await W.evaluate(() => Crossroads.pick(WorldState.game(), WorldMap.state(), 'northgate')?.id || null);
    const crState = crId ? [await PF2.evaluate(id => { const a = actionInfo('cr:' + id); return a ? { id: a.id, face: !!a.face, with: a.with } : null }, crId)].filter(Boolean) : [];
    ok(crState.length === 1 && crState[0].face, 'the crossroad action carries the person\'s face: ' + JSON.stringify(crState));
    await p.screenshot({ path: (process.env.SP || require('os').tmpdir()) + '/mq-cross-walk.png' });
    if (crBtn) { await PF2.evaluate(() => [...document.querySelectorAll('#shortcuts button')].find(x => /⑂/.test(x.innerText)).click()); await p.waitForTimeout(8000);
      await p.screenshot({ path: (process.env.SP || require('os').tmpdir()) + '/mq-cross.png' });
      let chose = false; for (let k = 0; k < 60 && !chose; k++) { if (await p.evaluate(() => { const b = [...document.querySelectorAll('.cs-ask button')].find(x => !x.disabled); b?.click(); return !!b })) chose = true; else if (await p.evaluate(() => Cutscene.isPlaying())) { await p.mouse.click(720, 560) } else { chose = await W.evaluate(() => { const d = [...document.querySelectorAll('dialog[open], .wm-modal')].pop(); const b = d && [...d.querySelectorAll('button')].find(x => !x.disabled); b?.click(); return !!b }) } await p.waitForTimeout(700) }
      for (let k = 0; k < 40; k++) { if (await p.evaluate(() => Cutscene.isPlaying())) await p.mouse.click(720, 560); else await W.evaluate(() => { const d = [...document.querySelectorAll('dialog[open], .wm-modal')].pop(); d && [...d.querySelectorAll('button')].pop()?.click() }); await p.waitForTimeout(600); if (await p.evaluate(() => VillageTown.walking())) break }
      const id0 = crState[0]?.id.slice(3); ok(await p.evaluate(id => MainStory.flag(s, 'cr_' + id) != null, id0), 'walking up to the person played the crossroad and the choice was recorded (' + id0 + ')') }
  } catch (e) { er.push('test: ' + e.message.slice(0, 200)) }
  ok(!er.length, 'no page errors / missing files' + (er.length ? ' — ' + [...new Set(er)].slice(0, 4).join(' | ') : ''));
  await b.close(); server.close(); console.log(pass + ' ok · ' + fail + ' fail'); process.exit(fail ? 1 : 0);
})();
