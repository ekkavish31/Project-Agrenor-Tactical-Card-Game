/* node tools/e2e-hilda-fight.cjs [picture.jpg] — v98.1707 · Hilda's job goes straight from her talk into the pumpkin-patch fight: no pumpkins to find in the village, no quest window in between.
   A · talk → scene → the fight opens by itself → win → the step is done, today's care of the contest pumpkin is counted, the next step is "go home"
   B · a fight that ends without a win does not re-open by itself; the quest card's button opens it again
   C · an old save that had won the fight but not tended the contest pumpkin is not stuck. Serves the repo itself; needs Playwright. */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..'), FIX = path.join(__dirname, 'fixtures/saves/v98.1300-early.json'), PIC = process.argv[2];
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else fail++; console.log((c ? '✓ ' : '✗ ') + m) };
(async () => {
  const fx = JSON.parse(fs.readFileSync(FIX, 'utf8')); await new Promise(r => server.listen(0, r)); const BASE = 'http://localhost:' + server.address().port + '/';
  const { chromium } = require('playwright'), b = await chromium.launch();
  async function open(stepId, data) {
    const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(), er = []; p.on('pageerror', e => er.push(e.message.slice(0, 140)));
    await p.route(/\.(mp3|ogg|wav|m4a|mp4)(\?|$)/, r => r.abort());
    await p.goto(BASE + 'tools/fixtures/saves/x');
    await p.evaluate(([kv, stepId, data]) => { localStorage.clear(); for (const [a, v] of Object.entries(kv)) localStorage.setItem(a, v); for (const k of ['projectA.resume', 'projectA.battleSnap']) localStorage.removeItem(k); sessionStorage.setItem('t', JSON.stringify([stepId, data])) }, [fx.keys, stepId, data]);
    await p.addInitScript(() => { if (top !== window || !/index\.html/.test(location.pathname)) return;
      /* scenes are answered at once; each one played is written down with what was on screen */
      const t = setInterval(() => { if (!window.Cutscene?.play || !window.Story?.steps) return; clearInterval(t); window.__log = []; Cutscene.play = async sc => { __log.push('scene'); await new Promise(r => setTimeout(r, 200)) }; if (window.ItemGet) ItemGet.show = async () => { }; if (window.VictoryScreen) VictoryScreen.show = async () => { }; QuestAnnouncement.show = async o => { __log.push('window:' + o.title) } }, 5) });
    await p.goto(BASE + 'index.html?skipTitle=1').catch(() => { }); await p.waitForFunction(() => window.Story?.steps?.length && window.__log, null, { timeout: 30000 });
    await p.evaluate(([stepId, data]) => { s.minutes = 540; s.village.story = { v: 6, mode: 'active', i: Story.steps.findIndex(x => x.id === stepId), data: { [stepId]: { begun: true, introSeen: true, briefingPending: false, lessonSeen: true, ...data } }, water: {} }; save() }, [stepId, data]);
    return { p, er } }
  const state = p => p.evaluate(() => { const st = Story.state(); return { id: Story.steps[st.i]?.id, water: Object.keys(st.water || {}).length, frame: document.getElementById('storyBattle')?.src || '', log: __log, spots: Story.questTargets()?.spots?.map(x => x.key) || [], min: s.minutes } });
  const fight = p => p.waitForSelector('#storyBattle', { state: 'attached', timeout: 15000 }).then(() => true, () => false);
  const end = (p, outcome) => p.frames().find(f => /battle-field/.test(f.url())).evaluate(o => parent.postMessage({ type: 'agrenor-battle', outcome: o, hp: 40, kills: 3, turns: 5, party: [] }, '*'), outcome);
  await Promise.all([(async () => {
    const { p, er } = await open('seeds', {}); await p.waitForTimeout(3000); await p.evaluate(() => Story.talked('hilda'));
    ok(await fight(p), 'A: the fight opens by itself after the talk'); let r = await state(p);
    ok(r.id === 'pumpkin' && /pumpkin-patch/.test(r.frame), 'A: it is the pumpkin patch'); ok(!r.log.slice(r.log.lastIndexOf('scene')).some(x => x.startsWith('window:')), 'A: no quest window in between (' + r.log.join(' · ') + ')'); ok(!r.spots.length, 'A: nothing to find in the village');
    if (PIC) { await p.waitForTimeout(25000); await p.screenshot({ path: PIC, type: 'jpeg', quality: 85, timeout: 60000 }) }
    await end(p, 'win'); await p.waitForFunction(() => Story.steps[Story.state().i].id === 'homeWelcome', null, { timeout: 20000 }).catch(() => { }); r = await state(p);
    ok(r.id === 'homeWelcome' && r.min >= 1080, 'A: won → go home at dusk (' + r.id + ')'); ok(r.water === 1, "A: today's care of the contest pumpkin is counted"); ok(!er.length, 'A: no page errors ' + er.slice(0, 2).join(' | '));
  })(), (async () => {
    const { p } = await open('pumpkin', {}); ok(await fight(p), 'B: a save on this step goes into the fight'); await p.waitForTimeout(2500); await end(p, 'out'); await p.waitForTimeout(5000); let r = await state(p);
    ok(!r.frame && r.id === 'pumpkin' && !r.water, 'B: no win → the step stays and the fight does not force itself again');
    await p.evaluate(() => { Story.openTracker(); [...document.querySelectorAll('#storyTracker button')].find(b => /เข้าไร่ฮิลดา/.test(b.innerText))?.click() }); ok(await fight(p), 'B: the quest card button opens it again');
  })(), (async () => {
    const { p } = await open('pumpkin', { got: 3 }); await p.waitForFunction(() => Story.steps[Story.state().i].id === 'homeWelcome', null, { timeout: 20000 }).catch(() => { }); const r = await state(p);
    ok(r.id === 'homeWelcome' && r.water === 1, 'C: an old save with the fight won moves on (' + r.id + ')');
  })()]);
  await b.close(); server.close(); console.log(pass + ' ok · ' + fail + ' fail'); process.exit(fail ? 1 : 0);
})().catch(e => { console.log('✗', e.message); process.exit(1) });
