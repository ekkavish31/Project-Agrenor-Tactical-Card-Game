/* node tools/make-save-fixture.cjs --rev <git rev> --name <name> [--scenario early|camp|s1|s2|late]
   Master Audit ข้อ 6 (เซฟเก่า · v98.1414): makes a REAL save of an older version of the game, for tools/test-save-fixtures.cjs.
     1 checks out <rev> into a temporary git worktree (outside the repo) and serves it
     2 boots that version's index.html?skipTitle=1 in Chromium (new game)
     3 plays a scenario through that version's own APIs (Story · MainStory · VillageMind when it has them):
         early = hero name · coins · bag · two extra cards · prologue at step 14 · one village memory
         late  = the same + prologue skipped to the end + main story moved to 'mine' (when MainStory exists) + day 40
         v98.1434 · MA3: camp = prologue at the step right after the bandit nest ('expedition') · day 10
                       s1 = prologue done + main story 'signs' (Canon S1) · day 20      s2 = prologue done + main story 'release' (Canon S2) · day 30
     4 calls save() and stores every progress key (js/run-slots.js AUTO_KEYS + the run registry) in tools/fixtures/saves/<name>.json
   The worktree is removed afterwards. A fixture is written once and committed: it is the old save, never regenerate it with a newer rev. */
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), http = require('http'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'tools/fixtures/saves');
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null };
const REV = arg('--rev'), NAME = arg('--name'), SC = arg('--scenario') || 'early';
if (!REV || !NAME || !/^[a-z0-9.-]+$/.test(NAME)) { console.error('usage: --rev <git rev> --name <a-z0-9.-> [--scenario early|camp|s1|s2|late]'); process.exit(2) }
const KEYS = ['three-card-forge-v4', 'project-a-started-v1', 'agrenor-world-v1', 'agrenor-mind-v1', 'agrenor-clock-v1', 'agrenor-standalone-v1', 'projectA.resume', 'projectA.runs'];
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };

(async () => {
  const sha = execFileSync('git', ['rev-parse', REV], { cwd: ROOT }).toString().trim();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'save-fixture-'));
  execFileSync('git', ['worktree', 'add', '--detach', dir, sha], { cwd: ROOT, stdio: 'ignore' });
  const server = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(dir, p); if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
  let b;
  try {
    await new Promise(r => server.listen(0, r));
    const { chromium } = require('playwright'); b = await chromium.launch();
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } }), er = [];
    p.on('pageerror', e => er.push(e.message.slice(0, 160)));
    await p.goto('http://localhost:' + server.address().port + '/index.html?skipTitle=1'); await p.waitForTimeout(10000);
    const res = await p.evaluate(sc => {
      const did = [], v = s.village; if (!v) return { err: 'no s.village' };
      v.heroName = 'ผู้ทดสอบเซฟ'; v.coins = (v.coins || 0) + 321; s.day = Math.max(s.day || 1, { late: 40, s2: 30, s1: 20, camp: 10 }[sc] || 6); did.push('hero/coins/day');
      const bag = (v.bag ||= {}); bag.potion = (bag.potion || 0) + 3; bag.bread = (bag.bread || 0) + 2; did.push('bag');
      if (v.cardPool?.combat) { for (const id of ['attack', 'ghostStep']) v.cardPool.combat[id] = (v.cardPool.combat[id] || 0) + 1; did.push('cardPool') }
      try { const st = Story.state(); if (st) { if (sc !== 'early' && sc !== 'camp') { Story.skip(); did.push('prologue:done') } else { const ex = Story.steps.findIndex(x => x.id === 'expedition'); st.i = sc === 'camp' && ex >= 0 ? Math.min(ex + 1, Story.steps.length - 1) : Math.min(14, Story.steps.length - 1); st.mode = 'active'; did.push('prologue:' + Story.steps[st.i].id) } } } catch (e) { did.push('story:' + e.message) }
      try { const to = { late: 'mine', s1: 'signs', s2: 'release' }[sc]; if (to && window.MainStory?.advanceTo) { MainStory.advanceTo(s, to, { silent: true }); did.push('main:' + s.village.main?.stage) } } catch (e) { did.push('main:' + e.message) }
      try { if (window.VillageMind?.create) { const M = VillageMind.create(); M.emit('battle:win', { where: 'ทดสอบ' }); M.emit('chest:found', {}); did.push('mind') } } catch (e) { did.push('mind:' + e.message) }
      save();
      return { did, version: window.GAME_VERSION?.v || null, schema: s.schema ?? null };
    }, SC);
    if (res.err) throw new Error(res.err);
    await p.waitForTimeout(1500);
    const keys = await p.evaluate(K => { const o = {}; for (const k of K) { const x = localStorage.getItem(k); if (x != null) o[k] = x } return o }, KEYS);
    fs.mkdirSync(OUT, { recursive: true });
    const file = path.join(OUT, NAME + '.json');
    fs.writeFileSync(file, JSON.stringify({ name: NAME, made: new Date().toISOString().slice(0, 10), from: { rev: sha.slice(0, 8), version: res.version, schema: res.schema }, scenario: SC, did: res.did, pageErrors: er.slice(0, 5), keys }, null, 1) + '\n');
    console.log('wrote', path.relative(ROOT, file), '·', res.version, '·', res.did.join(' · '), er.length ? '· page errors ' + er.length : '');
  } finally {
    if (b) await b.close(); server.close();
    try { execFileSync('git', ['worktree', 'remove', '--force', dir], { cwd: ROOT, stdio: 'ignore' }) } catch (e) { fs.rmSync(dir, { recursive: true, force: true }) }
  }
})().catch(e => { console.error(e.message); process.exit(1) });
