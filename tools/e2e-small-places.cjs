/* v98.1636 · node tools/e2e-small-places.cjs [map | walk <town> | tin | ask] — the small places of the living world (fort Talmir and two hamlets):
   map  = world-map.html: walk there from Fernvale by the guide, the town menu opens, the inn and the shop work, and one can walk home again
   walk = index.html: the town menu's walk button opens the 3D town, which has its inn, shop, hall and people. 
   tin  = the paint tin of 'รอยแดงที่หายทุกคืน' is handed over in the streets. SP=<dir> saves screenshots. */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), MODE = process.argv[2] || 'map', SPD = process.env.SP, PLACES = ['talmir', 'logham', 'raftham'];
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else fail++; console.log((c ? '✓ ' : '✗ ') + m) };
const buttons = W => W.evaluate(() => [...([...document.querySelectorAll('.wm-modal')].pop()?.querySelectorAll('button') || [])].map(x => x.innerText.trim()));
const press = (W, re) => W.evaluate(s => { const b = [...([...document.querySelectorAll('.wm-modal')].pop()?.querySelectorAll('button') || [])].find(x => !x.disabled && new RegExp(s).test(x.innerText)); b?.click(); return !!b }, re);
/* press through whatever comes first (a town event, a line) until the menu with this button is open */
const menu = async (W, re, n = 25) => { for (let i = 0; i < n; i++) { if ((await buttons(W)).some(t => new RegExp(re).test(t))) return true; await press(W, '.'); await W.waitForTimeout(700) } return false };
const ready = W => W.evaluate(() => { const g = WorldState.game(); g.village.story = { mode: 'done' }; MainStory.check(g); MainStory.advanceTo(g, 'signs', { silent: true }); WorldState.commit(); const S = WorldMap.state(); S.food = 40; S.gold = 200; S.maxHp = 60; S.hp = 60 });
async function map(b, B, er) {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', e => er.push(e.message.slice(0, 160))); p.on('response', r => { if (r.status() === 404) er.push('404 ' + r.url().replace(B, '')) });
  await p.goto(B + 'world-map.html'); await p.waitForFunction(() => window.WorldMap && window.Settlements, null, { timeout: 40000 }); await ready(p);
  for (const id of PLACES) {
    const t = await p.evaluate(i => { const w = WorldMap.world(), t = w.towns.find(x => x.id === i), way = t && WorldGen.path(w, w.home, t); return t && { n: t.name, way: way?.length, road: way?.every(x => w.tiles[x.c + ',' + x.r].road || x.c === t.c && x.r === t.r) } }, id);
    ok(t?.way > 0, id + ': on the map, ' + t?.way + ' hexes from Fernvale'); if (!t) continue;
    p.evaluate(a => { const t = WorldMap.world().towns.find(x => x.id === a[0]); WorldMap.state().pos = { c: t.c, r: t.r }; WorldMap.townVisit({ town: a[0], name: a[1] }) }, [id, t.n]).catch(() => { });
    ok(await menu(p, 'พักโรงเตี๊ยม'), id + ': the menu has an inn'); const S0 = await p.evaluate(() => ({ g: WorldMap.state().gold, f: WorldMap.state().food }));
    if (SPD) await p.screenshot({ path: SPD + '/small-' + id + '-menu.png' });
    await press(p, 'เสบียง 4 ห่อ'); await p.waitForTimeout(900); const S1 = await p.evaluate(() => ({ g: WorldMap.state().gold, f: WorldMap.state().food })); ok(S1.g < S0.g && S1.f > S0.f, id + ': food can be bought (' + (S0.g - S1.g) + ' coins)');
    await menu(p, 'พักโรงเตี๊ยม'); await press(p, 'พักโรงเตี๊ยม'); await p.waitForTimeout(1500); ok(await p.evaluate(g => WorldMap.state().gold < g, S1.g), id + ': the inn takes a guest');
    await menu(p, 'ออกเดินทาง'); await press(p, 'ออกเดินทาง'); await p.waitForTimeout(900); ok(await p.evaluate(() => !document.querySelector('.wm-modal')), id + ': one can leave');
  }
}
async function walk(b, B, er, id, tin) {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', e => er.push(e.message.slice(0, 160)));
  await p.addInitScript(() => Object.defineProperty(window, 'TrackWalks', { get: () => null, set() { } }));   /* the fallback list of js/side-quests.js stretch is asked in the talk scene */
  await p.addInitScript(() => { try { localStorage.setItem('fernvale-view-v1', '3d') } catch (e) { } });   /* the real 3D town, also for an automated browser */
  await p.goto(B + 'world-map.html'); await p.waitForFunction(() => window.WorldMap && window.Settlements, null, { timeout: 40000 }); await ready(p); await p.evaluate(() => WorldState.commit());   /* the prologue is over */
  await p.goto(B + 'index.html?skipTitle=1', { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => { try { return !!s.village } catch (e) { return false } }, null, { timeout: 40000 });   /* the game page's own save: no opening scenes over the test */
  await p.evaluate(() => { s.village.story = Object.assign(s.village.story || {}, { mode: 'done', closed: false }); save() });
  await p.goto(B + 'index.html?skipTitle=1'); await p.waitForFunction(() => window.VillageTown?.resumeWorld, null, { timeout: 40000 }); await p.waitForTimeout(3000); await p.evaluate(() => VillageTown.resumeWorld());
  let W; for (let i = 0; i < 40 && !W; i++) { const f = p.frames().find(f => /world-map\.html/.test(f.url())); if (f && await f.evaluate(() => !!window.WorldMap?.townVisit).catch(() => false)) W = f; else await p.waitForTimeout(500) }
  await ready(W); const name = await W.evaluate(i => WorldMap.world().towns.find(x => x.id === i)?.name, id);
  if (tin === 'ask') {   /* a side quest's choice is answered in the talk scene with portraits of the game page (js/world-map.js askScene) */
    await W.evaluate(() => { const g = WorldState.game(); MainStory.set(g, 'sq_winch', 1); WMSide(SideQuests.inTown(g, 'talmir').find(q => q.id === 'winch1'), 'talmir') });
    let seen = null; for (let i = 0; i < 60 && !seen; i++) { await p.waitForTimeout(500); seen = await p.evaluate(() => [...document.querySelectorAll('button')].find(x => x.offsetParent && /วันที่ไม่ตรงกัน/.test(x.textContent))?.textContent.trim()); if (!seen) await p.keyboard.press('Space') }
    ok(!!seen && !await W.evaluate(() => !!document.querySelector('.wm-modal')), 'the choice is inside the talk scene, no window: ' + seen); if (SPD) await p.screenshot({ path: SPD + '/small-ask.png', timeout: 90000 }); return }
  if (tin) await W.evaluate(() => { const g = WorldState.game(); MainStory.set(g, 'sq_red', 3.5); WorldState.commit() });
  W.evaluate(a => { WorldMap.townVisit({ town: a[0], name: a[1] }) }, [id, name]).catch(() => { });
  if (!tin) ok(await menu(W, 'เดินในเมือง'), id + ': the menu offers a walk'); if (!tin) await press(W, 'เดินในเมือง');
  let F; for (let i = 0; i < 120 && !F; i++) { F = p.frames().find(f => /village-3d\.html/.test(f.url()) && f.url().includes('town=' + id)); if (!F) await p.waitForTimeout(500) }
  ok(!!F, id + ': the town page opens (' + (F?.url().split('/').pop() || '') + ')'); if (!F) return;
  ok(await F.waitForFunction(() => window.__townDrawnAt, null, { timeout: 90000 }).then(() => 1, () => 0), id + ': the 3D town is drawn');
  const acts = await F.evaluate(() => Object.values(window.TownMaps?.get?.()?.acts || {}).flat()); ok(['at:inn', 'at:shop', 'at:hall', 'at:people'].every(k => acts.includes(k)), id + ': its places have work (' + acts.join(' ').slice(0, 140) + ')');
  if (tin) {   /* the paint tin (js/side-quests.js redOld / redNew): two people wait at two places, no menu asks */
    await F.evaluate(() => { for (const C of [WebGL2RenderingContext, WebGLRenderingContext]) for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) if (C.prototype[k]) C.prototype[k] = () => { } });   /* software drawing is too slow to walk about in */
    const seen = {}; for (const pl of ['hall', 'rest']) { await F.evaluate(i => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); const o = locations.find(x => x.id === i), d = door(o); hero.u = d.u; hero.v = d.v; TownUX.requestEntry(o) }, pl); await F.waitForFunction(() => document.querySelector('#confirm').open, null, { timeout: 25000, polling: 300 }).catch(async () => console.log('no window · ' + await F.evaluate(() => JSON.stringify([location.pathname, locations.map(l => l.id), [...document.querySelectorAll('dialog')].map(d => d.id + d.open), window.ShiftWalk?.locked?.()])))); await F.evaluate(() => document.querySelector('#entryYes').click()); await F.waitForFunction(() => document.querySelector('#arrival').open, null, { timeout: 20000, polling: 300 });
      seen[pl] = await F.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.offsetParent && /กระป๋อง/.test(b.textContent)).map(b => b.textContent.trim())); if (SPD) await p.screenshot({ path: SPD + '/small-tin-' + pl + '.png', timeout: 90000 }); if (pl === 'hall') await F.evaluate(() => document.querySelector('#arrival')?.close()) }
    ok(seen.hall.length === 1 && /หัวหน้า/.test(seen.hall[0]) && seen.rest.length === 1 && /ให้ยาย/.test(seen.rest[0]), 'one person, one answer: ' + JSON.stringify(seen));
    await F.evaluate(() => [...document.querySelectorAll('button')].find(b => b.offsetParent && /กระป๋อง/.test(b.textContent)).click());
    for (let i = 0; i < 40 && !await W.evaluate(() => SideQuests.flag(WorldState.game(), 'marks')); i++) await p.waitForTimeout(300); ok(await W.evaluate(() => SideQuests.flag(WorldState.game(), 'marks')) === 'old', 'the tin is with granny');
  }
  if (SPD) await p.screenshot({ path: SPD + '/small-' + id + '-walk.png', timeout: 90000 });
}
(async () => {
  await new Promise(r => server.listen(0, r)); const B = 'http://localhost:' + server.address().port + '/', b = await require('playwright').chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), er = [];
  try { if (MODE === 'walk') await walk(b, B, er, process.argv[3] || 'logham'); else if (MODE === 'ask') await walk(b, B, er, 'talmir', 'ask'); else if (MODE === 'tin') await walk(b, B, er, 'logham', true); else await map(b, B, er) } catch (e) { er.push('test: ' + e.message.slice(0, 300)) }
  ok(!er.length, 'no page errors / missing files' + (er.length ? ' — ' + [...new Set(er)].slice(0, 5).join(' | ') : '')); await b.close(); server.close(); console.log(pass + ' ok · ' + fail + ' fail'); process.exit(fail ? 1 : 0);
})();
