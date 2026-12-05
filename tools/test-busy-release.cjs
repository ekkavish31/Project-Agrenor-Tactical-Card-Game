/* v98.1426 · node tools/test-busy-release.cjs — Master Audit ข้อ 16 R2 "ธงยุ่งค้าง" with a REAL error:
   the world map's walk sets busy = true, then a step throws (simulated: WorldGen.stepCost throws inside the step).
   Before v98.1426 the flag stayed true and the whole map ignored every click until a reload; now it is released in a finally.
   + the battle scene: a combat card whose animation throws must not leave TownBattle.busy() true (v98.1429).
   Checks: (1) the thrown step leaves WorldMap.busy() === false · (2) after the fault is removed, a click on a neighbour moves the hero again. */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
let pass = 0, fail = 0; const ok = (c, m) => { if (c) { pass++; console.log('ok  ', m) } else { fail++; console.log('FAIL', m) } };

(async () => {
  await new Promise(r => server.listen(0, r)); const BASE = 'http://localhost:' + server.address().port + '/';
  let chromium; try { ({ chromium } = require('playwright')) } catch (e) { console.log('skip · no playwright'); server.close(); return }
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(BASE + 'world-map.html');
  const ready = await p.waitForFunction(() => window.WorldMap?.state?.()?.pos && window.WorldGen, null, { timeout: 60000 }).then(() => true).catch(() => false);
  ok(ready, 'world map booted (WorldMap API)');
  if (ready) {
    await p.waitForTimeout(1500);
    /* close any window the map opened at start (welcome / journal) */
    for (let i = 0; i < 4; i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(150) }
    const pick = () => p.evaluate(() => { const S = WorldMap.state(), W = WorldMap.world(), G = WorldGen;
      const n = G.neighbors(S.pos.c, S.pos.r).map(([c, r]) => W.tiles[c + ',' + r] || W.tiles[c + '_' + r] || Object.values(W.tiles).find(t => t.c === c && t.r === r)).find(t => t && G.stepCost(t) < Infinity);
      return n ? { c: n.c, r: n.r, from: { ...S.pos } } : null });
    const n1 = await pick(); ok(!!n1, 'a walkable neighbour of the hero');
    if (n1) {
      /* the fault: the 1st stepCost call (the click check) passes, every later one (inside the step) throws */
      await p.evaluate(() => { const G = WorldGen, o = G.stepCost; let k = 0; window.__restoreStep = () => { G.stepCost = o }; G.stepCost = t => { if (k++ >= 1) throw new Error('simulated step fault'); return o(t) } });
      await p.evaluate(h => WorldMap.step({ c: h.c, r: h.r }), n1);
      await p.waitForTimeout(1200);
      const busy = await p.evaluate(() => WorldMap.busy());
      ok(busy === false, 'after a step that threw, the map is not "busy" (was stuck before v98.1426) · busy=' + busy);
      ok(errs.some(e => /simulated step fault/.test(e)), 'the simulated error really happened inside the walk');
      await p.evaluate(() => window.__restoreStep());
      const n2 = await pick();
      await p.evaluate(h => WorldMap.step({ c: h.c, r: h.r }), n2);
      const moved = await p.waitForFunction(from => { const s = WorldMap.state().pos; return s.c !== from.c || s.r !== from.r }, n2.from, { timeout: 15000 }).then(() => true).catch(() => false);
      ok(moved, 'the next click walks again (the map answers)');
    }
  }
  /* v98.1429 · the same in the BATTLE scene (js/town-battle.js 12 busy flags): a combat card whose animation throws (simulated: TacticsDecks.STYLE
     throws inside heroAction) must not leave the battle "busy" — before v98.1426 every card / move / end turn answered "รอสักครู่" for good */
  { const q = await b.newPage({ viewport: { width: 1280, height: 720 } }), qe = []; q.on('pageerror', e => qe.push(e.message));
    await q.goto(BASE + 'battle-field.html?battle=1&dbg=1');
    const up = await q.waitForFunction(() => window.TownBattle?.state?.()?.turn === 'hero' && document.querySelector('#fbCombat .fb-card') && window.TownBattle.calm?.(), null, { timeout: 60000 }).then(() => true).catch(() => false);
    ok(up, 'battle scene booted (hero turn, a combat card in hand, calm)');
    if (up) {
      await q.evaluate(() => { const FB = window.FlatBattle, TD = window.TacticsDecks, o = FB.playCombat, ob = FB.combatBlock, d = Object.getOwnPropertyDescriptor(TD, 'STYLE');
        window.__restoreBattle = () => { FB.playCombat = o; FB.combatBlock = ob; if (d) Object.defineProperty(TD, 'STYLE', d); else delete TD.STYLE };
        FB.combatBlock = () => '';   /* the card is always playable (no range / stamina refusal) */
        FB.playCombat = () => ({ ok: true, self: true, card: 'guard' });   /* a harmless "self" card result, no state spent */
        Object.defineProperty(TD, 'STYLE', { configurable: true, get() { window.__faults = (window.__faults || 0) + 1; throw new Error('simulated battle fault') } }) });
      for (let t = 0; t < 8 && !await q.evaluate(() => window.__faults > 0); t++) {   /* a coach tip / a closing window can eat a press: try until the card really plays */
        for (const x of await q.$$('button')) if (/เข้าใจแล้ว/.test(await x.textContent().catch(() => ''))) await x.click().catch(() => { });   /* the battle coach tip */
        await q.keyboard.press('1'); await q.waitForTimeout(600) }   /* the 1st combat card (the keyboard path of cardClick: a mouse click on a touch-looking page only previews) */
      await q.waitForTimeout(2500);
      const busy = await q.evaluate(() => window.TownBattle.busy());
      ok(busy === false, 'after a card animation that threw, the battle is not "busy" · busy=' + busy);
      ok(await q.evaluate(() => window.__faults > 0), 'the simulated error really happened inside the card play');
      await q.evaluate(() => window.__restoreBattle());
      const answers = await q.waitForFunction(() => window.TownBattle.calm(), null, { timeout: 8000 }).then(() => true).catch(() => false);
      ok(answers, 'the battle answers again (calm: not busy, hero turn, no animation left)');
    }
    await q.close() }
  await b.close(); server.close();
  console.log(pass + ' ok · ' + fail + ' fail'); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); server.close(); process.exit(1) });
