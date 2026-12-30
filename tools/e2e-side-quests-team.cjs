/* v98.1772 · node tools/e2e-side-quests-team.cjs [give|keep|seal] — part 1 of the team paths (js/side-quests.js) on the real pages.
   give / keep = Bram's "last watch" in Chorasa on the world map page, with either ending. seal = the Guardian seal from Frida's counter in the game page: the yard lost first (nothing is lost, the step stays), then won.
   Fights: a light page reports the result (the field itself: tools/test-set-pieces.cjs). SP=<dir> saves screenshots. */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), MODE = process.argv[2] || 'give', SPD = process.env.SP;
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.wasm': 'application/wasm' };
const server = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else fail++; console.log((c ? '✓ ' : '✗ ') + m) };
async function bram(p, B) {
  await p.goto(B + 'world-map.html'); await p.waitForFunction(() => window.WorldMap && window.SideQuests, null, { timeout: 40000 });
  await p.evaluate(() => { const g = WorldState.game(); g.village.story = { mode: 'done' }; g.village.party = [{ key: 'sib', hp: 50, max: 50, level: 1 }, { key: 'bram', name: 'บรัม', hp: 54, max: 54, level: 1 }]; MainStory.check(g); MainStory.advanceTo(g, 'free', { silent: true }); WorldState.commit() });
  const F = k => `SideQuests.flag(WorldState.game(),'${k}')`, seen = [];
  const spot = async (c, r, done) => { await p.waitForFunction(() => document.querySelector('.wm-area') && !document.querySelector('.wm-area').__t.busy(), null, { timeout: 30000 }); await p.waitForTimeout(400); if (SPD) await p.screenshot({ path: `${SPD}/tm-room-${c}.png` }); const q = await p.evaluate(([c, r]) => document.querySelector('.wm-area').__t.ctr(c, r), [c, r]); await p.mouse.click(q.x, q.y); await talk('', done) };
  const talk = async (id, done) => { if (id) ok(await p.evaluate(i => { const g = WorldState.game(), q = SideQuests.inTown(g, 'lakenhold').find(q => q.id === i); if (q) WMSide(q, 'lakenhold'); return !!q }, id), id + ' is offered in Chorasa'); const t0 = Date.now(); let shot = 0;
    while (Date.now() - t0 < 40000) { if (await p.evaluate(done + (id && id !== 'bramRoom' ? ' && !WorldMap.busy() && !WorldMap.modal()' : " && !document.querySelector('#vsv.on, .wm-modal')"))) return; const t = await p.evaluate(() => { const v = document.querySelector('#vsv'); return v ? v.innerText : '' }); if (t) seen.push(t); if (SPD && t && !shot++) await p.screenshot({ path: `${SPD}/tm-${id || 'found'}.png` });
      await p.evaluate(() => { const m = [...document.querySelectorAll('.wm-modal')].pop(); if (m) { [...m.querySelectorAll('.acts button')].find(x => !x.disabled)?.click(); return } const v = document.querySelector('#vsv .b1'); if (v) { v.disabled = false; v.click() } }); await p.waitForTimeout(90) }
    ok(false, 'timed out: ' + id) };
  await talk('bram0', F('bram1') + '===1'); ok(await p.evaluate(() => SideQuests.trackers(WorldState.game()).some(t => /เส้นทางของทีม/.test(JSON.stringify(t)))), 'the tracker files it under the team paths');
  await talk('bramTea', '!!' + F('bramTea')); await talk('bramRoom', "!!document.querySelector('.wm-area')"); await spot(6, 2, '!!' + F('bramCoat')); await spot(8, 6, '!!' + F('bramPage')); await p.waitForFunction(() => !document.querySelector('.wm-area') && !WorldMap.busy() && !WorldMap.modal(), null, { timeout: 20000 }); await talk('bramEve', F('bram1') + '===2');
  await talk(MODE === 'keep' ? 'bramKeep' : 'bramGive', F('bram1') + '===3'); ok(await p.evaluate(F('bramPage')) === (MODE === 'keep' ? 'kept' : 'given'), 'the page: ' + MODE);
  ok(!seen.some(t => /undefined|\{\w+\}|sqGate|sqTea/.test(t)), 'no raw names in the scenes');
  await p.reload(); await p.waitForFunction(() => window.WorldMap && window.SideQuests, null, { timeout: 40000 }); ok(await p.evaluate(F('bram1')) === 3, 'saved')
}
async function seal(p, B) {
  let n = 0; const fights = []; await p.route(/battle-field\.html/, r => { const u = r.request().url(); if (!/scene=/.test(u)) return r.fulfill({ contentType: 'text/html', body: '' }); fights.push(/scene=(\w+)/.exec(u)?.[1]); const win = n++ > 0;
    r.fulfill({ contentType: 'text/html', body: `<script>parent.postMessage({type:'agrenor-battle-ready'},'*');setTimeout(()=>parent.postMessage({type:'agrenor-battle',outcome:'${win ? 'win' : 'lose'}',hp:${win ? 9 : 0},kills:1,party:[],used:{potion:1},turns:4,goal:'',wonBy:${win ? "'passed'" : 'null'},buried:false},'*'),500)</script>` }) });
  await p.goto(B + 'index.html?skipTitle=1'); await p.waitForFunction(() => window.GuildDesk && window.SideQuests && window.WorldState && typeof s !== 'undefined', null, { timeout: 40000 }); await p.waitForTimeout(3000);
  await p.evaluate(() => { s.village.story = Object.assign(s.village.story || {}, { mode: 'done', closed: false }); s.village.bag = { potion: 3 }; save() }); await p.reload(); await p.waitForFunction(() => window.GuildDesk && typeof s !== 'undefined' && s.village?.story?.mode === 'done', null, { timeout: 40000 }); await p.waitForTimeout(4000);
  const before = await p.evaluate(() => ({ hp: s.hp, coins: s.village.coins, potion: s.village.bag.potion, open: Progression.jobOpen(s, 'guardian') })); ok(!before.open, 'Guardian is shut at first');
  ok(await p.evaluate(() => GuildDesk.actions().some(a => a.id === 'seal')), 'Frida offers the trial'); await p.evaluate(() => GuildDesk.run('seal'));
  const step = async (until, label, ms = 45000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await until()) return true; for (const f of p.frames()) await f.evaluate(() => { const v = document.querySelector('#vsv .b1'); if (v) { v.disabled = false; v.click() } [...document.querySelectorAll('.wm-modal .acts button, button')].find(b => b.offsetParent && /เก็บเข้าสมุดผนึก|^ต่อไป/.test(b.innerText))?.click(); }).catch(() => 0); await p.keyboard.press('Enter'); await p.waitForTimeout(150) } ok(false, 'timed out: ' + label); return false };
  await step(async () => fights.length > 1, 'loss, then the yard again'); ok(!(await p.evaluate(() => Progression.jobOpen(s, 'guardian'))), 'a loss gives no seal');
  await step(() => p.evaluate(() => Progression.jobOpen(s, 'guardian')), 'the seal'); await p.waitForTimeout(1500);
  const after = await p.evaluate(() => ({ hp: s.hp, coins: s.village.coins, potion: s.village.bag.potion, open: Progression.jobOpen(s, 'guardian'), offer: GuildDesk.actions().some(a => a.id === 'seal') }));
  ok(after.open, 'Guardian is open'); ok(!after.offer, 'the trial is off the counter'); ok(after.hp === before.hp && after.potion === before.potion && after.coins >= before.coins, 'practice costs nothing ' + JSON.stringify([before, after])); ok(fights.every(f => f === 'guardYard'), 'fights: ' + fights)
}
(async () => {
  await new Promise(r => server.listen(0, r)); const B = 'http://localhost:' + server.address().port + '/', b = await require('playwright').chromium.launch(), er = [];
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', e => er.push(e.message.slice(0, 160)));
  try { await (MODE === 'seal' ? seal : bram)(p, B) } catch (e) { er.push('test: ' + e.message.slice(0, 300)) }
  if (SPD) await p.screenshot({ path: `${SPD}/tm-end-${MODE}.png` });
  ok(!er.length, 'no page errors' + (er.length ? ' — ' + [...new Set(er)].slice(0, 5).join(' | ') : '')); await b.close(); server.close(); console.log(pass + ' ok · ' + fail + ' fail'); process.exit(fail ? 1 : 0);
})();
