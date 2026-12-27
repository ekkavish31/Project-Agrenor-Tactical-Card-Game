/* node tools/e2e-story-stale-fight.cjs — v98.1434 · the game was closed (or reloaded) DURING a story fight (goats · pumpkins …) and the temporary save did NOT re-open it
   (no 'story' resume record — e.g. "เริ่มที่บ้าน", or the record was overwritten). The step's `fighting` lock used to stay ON in the save → questBattle() answered 'busy' forever
   and the goats / pumpkins could never be fought again (a softlock). js/story-quests.js tick() now clears a stale lock: no #storyBattle on screen and no story resume pending.
   Case C: a 'story' resume record IS waiting → the lock is left to Resume / Story.resumeFight (which re-opens the fight). Serves the repo itself; needs Playwright. */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..'), FIX = path.join(__dirname, 'fixtures/saves/v98.1300-early.json');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else fail++; console.log((c ? '✓ ' : '✗ ') + m) };
(async () => {
  const fx = JSON.parse(fs.readFileSync(FIX, 'utf8'));
  await new Promise(r => server.listen(0, r)); const BASE = 'http://localhost:' + server.address().port + '/';
  const { chromium } = require('playwright'), b = await chromium.launch();
  let ids; { const c = await b.newContext(), p = await c.newPage(); await p.goto(BASE + 'index.html?skipTitle=1'); await p.waitForFunction(() => window.Story?.steps?.length, null, { timeout: 30000 }); ids = await p.evaluate(() => Story.steps.map(s => s.id)); await c.close() }
  async function run(stepId, resumeRec) {
    const k = ids.indexOf(stepId); if (k < 0) { ok(false, 'step ' + stepId + ' not found'); return null }
    const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } }), p = await ctx.newPage(), er = []; p.on('pageerror', e => er.push(e.message.slice(0, 140)));
    const g = JSON.parse(fx.keys['three-card-forge-v4']); g.minutes = 9 * 60;
    g.village.story = { ...g.village.story, v: 6, mode: 'active', i: k, closed: false, data: { [stepId]: { begun: true, introSeen: true, briefingPending: false, lessonSeen: true, fighting: true } } };
    const keys = { ...fx.keys, 'three-card-forge-v4': JSON.stringify(g) }; delete keys['projectA.resume']; delete keys['projectA.battleSnap'];
    if (resumeRec) keys['projectA.resume'] = JSON.stringify(resumeRec);
    await p.goto(BASE + 'tools/fixtures/saves/x'); await p.evaluate(kv => { localStorage.clear(); for (const [a, v] of Object.entries(kv)) localStorage.setItem(a, v) }, keys);
    await p.goto(BASE + 'index.html?skipTitle=1');
    await p.waitForFunction(() => window.Story?.state?.(), null, { timeout: 30000 }).catch(() => { });
    await p.waitForTimeout(9000);
    const r = await p.evaluate(id => { const st = Story.state(); return { id: Story.steps[st.i]?.id, fighting: !!st.data?.[id]?.fighting, frame: !!document.getElementById('storyBattle'), resume: (() => { try { return JSON.parse(localStorage.getItem('projectA.resume') || 'null')?.kind || null } catch (e) { return null } })() } }, stepId).catch(e => ({ err: e.message }));
    await ctx.close(); return { ...r, er };
  }
  for (const id of ['goats', 'pumpkin']) {
    const r = await run(id, null); if (!r) continue;
    ok(r.id === id, id + ': the save stays on the step (' + r.id + ')');
    /* the pumpkin step opens its fight by itself (v98.1703): the lock is cleared and a real fight stands there again */
    ok(id === 'pumpkin' ? r.frame : !r.fighting && !r.frame, id + ': stale "fighting" lock cleared after reload (fighting=' + r.fighting + ' frame=' + r.frame + ')');
    ok(!r.er.length, id + ': no page errors' + (r.er.length ? ' — ' + r.er.slice(0, 2).join(' | ') : ''));
  }
  /* C · a story resume record waits: tick() must not clear the lock before Resume has had its turn (the fight is re-opened by Story.resumeFight) */
  const c = await run('goats', { kind: 'story', at: Date.now() });
  if (c) ok(c.frame || !c.fighting, 'goats + story resume record: the fight is re-opened (frame=' + c.frame + ') or the lock is released by resumeFight (fighting=' + c.fighting + ')');
  await b.close(); server.close(); console.log(pass + ' ok · ' + fail + ' fail'); process.exit(fail ? 1 : 0);
})().catch(e => { console.log('✗', e.message); process.exit(1) });
