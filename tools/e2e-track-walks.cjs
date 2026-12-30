/* v98.1778 · node tools/e2e-track-walks.cjs [step …] — the nine sign steps (js/track-walks.js) walked in the REAL world map through the real quest steps. Run steps in parallel processes to save time. SP=<dir> keeps pictures. */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), SP = process.env.SP, W = require('../js/track-walks.js');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
const T = W.TRAILS, pts = (t, ...v) => v.flatMap(v => T[t].ways[v].slice(2).map(q => [q[0], q[1]])), isle = i => [W.ISLES[i].c, W.ISLES[i].r], F = v => [W.FUEL[v].c, W.FUEL[v].r];
const CASES = {
  tracks1: { f: 'tracks', n: 1, way: pts('รอยเท้าแรก', 'deer', 'bark') }, tracks2: { f: 'tracks', n: 2, way: pts('ลานหินกระเทาะ', 'big', 'small') }, rice1: { f: 'rice', n: 1, way: pts('ทางแยกรอยล้อ', 'road', 'deep') },
  nets1: { f: 'nets', n: 1, way: pts('อวนผืนที่ห้า', 'edge', 'slime') }, red1: { f: 'red', n: 1, way: pts('รอยเท้าในดงไม้', 'drag', 'cane') },
  light1: { f: 'light', n: 1, way: [isle(0), isle(1), [W.LIGHT.c, W.LIGHT.r]] }, run1: { f: 'run', n: 1, way: [F('snow'), [6, 4], F('stair'), [6, 4]] }, winch1: { f: 'winch', n: 1, town: 'talmir', way: [[3, 2], [9, 2], [6, 4]] },
  raft1: { f: 'raft', n: 1, flag: 'raftSeen', way: [[1, 4], [2, 4], [3, 4], [3, 5], [4, 6], [5, 6], [6, 6], [7, 6], [8, 6], [9, 6], [9, 5], [10, 4], [11, 4], [12, 4]] },
  leave: { id: 'tracks1', f: 'tracks', n: 1, way: [[4, 3]], leave: true } };
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else fail++; console.log((c ? '✓ ' : '✗ ') + m) };
(async () => {
  await new Promise(r => server.listen(0, r)); const B = 'http://localhost:' + server.address().port + '/', { chromium } = require('playwright'), b = await chromium.launch(), only = process.argv.slice(2);
  for (const [name, K] of Object.entries(CASES)) { if (only.length && !only.includes(name)) continue; const fights = [], er = [], cx = await b.newContext({ viewport: { width: 1280, height: 720 } });
    try {
      const p = await cx.newPage(); p.on('pageerror', e => er.push(e.message.slice(0, 160)));
      await p.route(/battle-field\.html/, r => { const u = r.request().url(); if (/warm=1/.test(u)) return r.fulfill({ contentType: 'text/html', body: '' }); fights.push(u); r.fulfill({ contentType: 'text/html', body: `<script>parent.postMessage({type:'agrenor-battle-ready'},'*');setTimeout(()=>parent.postMessage({type:'agrenor-battle',outcome:'win',hp:90,kills:3,party:[],used:{},turns:4,goal:''},'*'),400)</script>` }) });
      await p.goto(B + 'world-map.html'); await p.waitForFunction(() => window.WorldMap && window.TrackWalks && window.WMSide, null, { timeout: 40000 });
      const id = await p.evaluate(([K, id]) => { const g = WorldState.game(); g.village.story = { mode: 'done' }; MainStory.check(g); MainStory.advanceTo(g, 'mine', { silent: true }); MainStory.set(g, 'sq_' + K.f, K.n);
        const S = WorldMap.state(); S.food = 99; S.maxHp = S.hp = 120; WorldState.commit(); const s = SideQuests.steps(g).find(x => x.id === id); if (s) WMSide(s, K.town).then(r => window.__done = r); return s?.id }, [K, K.id || name]);
      ok(id === (K.id || name), name + ': the step starts (' + id + ')');
      const quiet = "!document.querySelector('.wm-modal') && !document.getElementById('wmBattle') && !WorldMap.modal()", free = quiet + " && document.querySelector('.wm-area') && !document.querySelector('.wm-area').__t.busy()";
      const pump = async (until, ms = 25000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await p.evaluate(until)) return true; await p.evaluate(() => { const v = document.querySelector('#vsv'); if (v) { [...v.querySelectorAll('button')].filter(x => x.offsetParent).pop()?.click(); return } const m = [...document.querySelectorAll('.wm-modal')].pop(); if (m) [...m.querySelectorAll('.acts button')].find(x => !x.disabled)?.click() }); await p.waitForTimeout(120) } return false };
      ok(await pump(free), name + ': the place opens'); await p.waitForTimeout(500); if (SP) await p.screenshot({ path: SP + '/c-' + name + '.png' });
      for (const [i, [c, r]] of K.way.entries()) { for (let t = 0; t < 4; t++) { if (!await p.$('.wm-area')) break; const q = await p.evaluate(([c, r]) => document.querySelector('.wm-area').__t.ctr(c, r), [c, r]); await p.mouse.click(q.x, q.y); await p.waitForTimeout(260); await pump(free + " || !document.querySelector('.wm-area')"); if (await p.evaluate(([c, r]) => { const a = document.querySelector('.wm-area'); if (!a) return true; const q = a.__t.pos(); return q.c === c && q.r === r }, [c, r])) break } if (SP && i === Math.floor(K.way.length / 2) && await p.$('.wm-area')) await p.screenshot({ path: SP + '/c-' + name + '-mid.png' }) }
      if (K.leave) await p.evaluate(() => document.querySelector('.wm-area header button').click());
      ok(await pump(K.flag ? `!!MainStory.flag(WorldState.game(),'sq_${K.flag}')` : "window.__done !== undefined"), name + ': ended'); const f = await p.evaluate(k => ({ r: window.__done, n: MainStory.flag(WorldState.game(), 'sq_' + k) }), K.f);
      ok(K.flag || (K.leave ? f.r === 'skip' && f.n === K.n : f.r === 'done' && f.n === K.n + 1), name + ': ' + JSON.stringify(f)); ok(!er.length, name + ': no page errors ' + er.slice(0, 2));
    } catch (e) { ok(false, name + ' crashed: ' + e.message.slice(0, 300)) } finally { await cx.close() } }
  await b.close(); server.close(); console.log(pass + ' ok · ' + fail + ' fail'); process.exit(fail ? 1 : 0);
})();
