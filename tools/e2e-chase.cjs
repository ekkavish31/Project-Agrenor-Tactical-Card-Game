/* v98.1777 · node tools/e2e-chase.cjs [case …] — the main story's chase (js/chase-walks.js) walked in the REAL world map: clicks on the ground, flags after. Fights are stubbed (won). SP=<dir> keeps pictures. */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), SP = process.env.SP, W = require('../js/chase-walks.js');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
const xy = L => L.map(q => [q.c, q.r]), east = Array.from({ length: 12 }, (_, i) => [i + 1, 4]);
const CASES = {
  prints: { n: 1, town: 'thornwatch', way: xy(W.PRINTS) },
  wolves: { n: 2, town: 'willowshore', way: [[1, 4], [0, 3], [1, 3], [2, 3], [3, 3], [4, 2], [5, 2], [6, 2], [7, 2], [8, 2], [9, 2], [9, 3], [10, 3], [11, 4], [12, 4]], fights: 0 },
  wolvesSeen: { n: 2, town: 'willowshore', way: east, fights: 1 },
  snow: { n: 3, town: 'northgate', way: [[1, 4], [1, 3], [2, 2], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [7, 2], [7, 3], [8, 4], [9, 4], [10, 4], [11, 4], [12, 4]] },
  snowLate: { n: 3, town: 'northgate', way: W.WAY.slice(1), trade: true },
  leave: { n: 1, town: 'thornwatch', way: [[2, 4]], leave: true } };
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else fail++; console.log((c ? '✓ ' : '✗ ') + m) };
(async () => {
  await new Promise(r => server.listen(0, r)); const B = 'http://localhost:' + server.address().port + '/', { chromium } = require('playwright'), b = await chromium.launch(), only = process.argv.slice(2);
  for (const [name, K] of Object.entries(CASES)) { if (only.length && !only.includes(name)) continue; const fights = [], er = [], cx = await b.newContext({ viewport: { width: 1280, height: 720 } });
    try {
      const p = await cx.newPage(); p.on('pageerror', e => er.push(e.message.slice(0, 160)));
      await p.route(/battle-field\.html/, r => { const u = r.request().url(); if (/warm=1/.test(u)) return r.fulfill({ contentType: 'text/html', body: '' }); fights.push(u); r.fulfill({ contentType: 'text/html', body: `<script>parent.postMessage({type:'agrenor-battle-ready'},'*');setTimeout(()=>parent.postMessage({type:'agrenor-battle',outcome:'win',hp:90,kills:3,party:[],used:{},turns:4,goal:''},'*'),400)</script>` }) });
      await p.goto(B + 'world-map.html'); await p.waitForFunction(() => window.WorldMap && window.ChaseWalks && window.WMQuest, null, { timeout: 40000 });
      const id = await p.evaluate(K => { const g = WorldState.game(); g.village.story = { mode: 'done' }; MainStory.check(g); MainStory.advanceTo(g, 'chase', { silent: true });
        for (const [k, v] of Object.entries({ faithVisits: 3, campHelped: 1, serrienHeard: 2, ruinStudy: 3, vaelari: 3, pitListen: 2, pitSeen: true, mq_ruinWon: true, mq_collarTalk: true, mipRan: true, finaleRelease: K.trade ? 'trade' : 'free', trailStep: K.n - 1 })) MainStory.set(g, k, v);
        const S = WorldMap.state(); S.food = 99; S.maxHp = S.hp = 120; WorldState.commit(); const s = MainQuests.stepAt(g, K.town); if (s) window.__r = WMQuest(s, K.town).then(r => window.__done = r); return s?.id }, K);
      ok(id === 'trail' + K.n, name + ': the step starts in ' + K.town + ' (' + id + ')');
      const quiet = "!document.querySelector('.wm-modal') && !document.getElementById('wmBattle') && !WorldMap.modal()", free = quiet + " && document.querySelector('.wm-area') && !document.querySelector('.wm-area').__t.busy()";
      const pump = async (until, ms = 25000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await p.evaluate(until)) return true; await p.evaluate(() => { const v = document.querySelector('#vsv'); if (v) { [...v.querySelectorAll('button')].filter(x => x.offsetParent).pop()?.click(); return } const m = [...document.querySelectorAll('.wm-modal')].pop(); if (m) [...m.querySelectorAll('.acts button')].find(x => !x.disabled)?.click() }); await p.waitForTimeout(120) } return false };
      ok(await pump(free), name + ': the place opens'); await p.waitForTimeout(500); if (SP) await p.screenshot({ path: SP + '/c-' + name + '.png' });
      for (const [i, [c, r]] of K.way.entries()) { for (let t = 0; t < 4; t++) { if (!await p.$('.wm-area')) break; const q = await p.evaluate(([c, r]) => document.querySelector('.wm-area').__t.ctr(c, r), [c, r]); await p.mouse.click(q.x, q.y); await p.waitForTimeout(260); await pump(free + " || !document.querySelector('.wm-area')"); if (await p.evaluate(([c, r]) => { const a = document.querySelector('.wm-area'); if (!a) return true; const q = a.__t.pos(); return q.c === c && q.r === r }, [c, r])) break } if (SP && i === Math.floor(K.way.length / 2) && await p.$('.wm-area')) await p.screenshot({ path: SP + '/c-' + name + '-mid.png' }) }
      if (K.leave) await p.evaluate(() => document.querySelector('.wm-area header button').click());
      ok(await pump("window.__done !== undefined"), name + ': ended'); const f = await p.evaluate(() => ({ r: window.__done, n: MainStory.flag(WorldState.game(), 'trailStep') || 0 }));
      ok(K.leave ? f.r === 'left' && f.n === K.n - 1 : f.r === 'done' && f.n === K.n, name + ': ' + JSON.stringify(f)); ok(fights.length === (K.fights || 0), name + ': fights ' + fights.length); ok(!er.length, name + ': no page errors ' + er.slice(0, 2));
    } catch (e) { ok(false, name + ' crashed: ' + e.message.slice(0, 300)) } finally { await cx.close() } }
  await b.close(); server.close(); console.log(pass + ' ok · ' + fail + ' fail'); process.exit(fail ? 1 : 0);
})();
