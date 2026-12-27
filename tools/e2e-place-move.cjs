/* node tools/e2e-place-move.cjs — a save from before v98.1593 (Fernvale, Deepcairn, Nirasa and the wolf den moved), or from before the second move of Deepcairn and Nirasa, opens at the new spots. SP=dir leaves a picture. */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), SPD = process.env.SP;
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.wasm': 'application/wasm' };
const server = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else fail++; console.log((c ? '✓ ' : '✗ ') + m) };
(async () => {
  await new Promise(r => server.listen(0, r)); const B = 'http://localhost:' + server.address().port + '/', b = await require('playwright').chromium.launch(), p = await b.newPage({ viewport: { width: 1600, height: 900 } }), er = [];
  p.on('pageerror', e => er.push(e.message.slice(0, 160)));
  const open = async first => { if (first) await p.goto(B + 'world-map.html'); else await p.reload(); await p.waitForFunction(() => window.WorldMap?.world?.(), null, { timeout: 40000 }) };
  const old = (pos, more = {}) => p.evaluate(([pos, more]) => { const g = WorldState.game(); g.village.story = { mode: 'done' }; const S = WorldMap.state(); delete S.placeRev; Object.assign(S, { pos: { c: pos[0], r: pos[1] }, prev: null, trail: [], known: { [pos.join()]: 1 }, ...more }); WorldState.writeWorld(S); WorldState.commit() }, [pos, more]);
  const at = () => p.evaluate(() => { const S = WorldMap.state(), t = WorldMap.world().tiles[S.pos.c + ',' + S.pos.r]; return { poi: t.poi?.id || null, pos: [S.pos.c, S.pos.r], rev: S.placeRev, open: WorldGen.reach(WorldMap.world()).has(S.pos.c + ',' + S.pos.r), dest: S.dest, gold: S.gold } });
  try {
    await open(true); ok((await at()).rev === 3 && (await at()).poi === 'home', 'a new game starts at Fernvale');
    for (const [pos, id] of [[[154, 90], 'home'], [[132, 46], 'town:deepcairn'], [[66, 154], 'town:nirasa'], [[135, 51], 'den']]) { await old(pos, { dest: 'mine', gold: 77 }); await open(); const a = await at(); ok(a.poi === id && a.rev === 3 && a.dest === 'mine' && a.gold === 77, 'old save in ' + id + ' → ' + JSON.stringify(a)) }
    for (const [pos, id] of [[[160, 54], 'town:deepcairn'], [[98, 136], 'town:nirasa']]) { await old(pos, { placeRev: 2 }); await open(); const a = await at(); ok(a.poi === id && a.rev === 3, 'save from revision 2 in ' + id + ' → ' + JSON.stringify(a)) }   /* the move of 27 Dec 2026 */
    await old([140, 70]); await open(); { const a = await at(); ok(a.pos.join() === '140,70' && a.open, 'an old save on the road stays where it was') }
    await open(); ok((await at()).pos.join() === '140,70', 'the move runs once');
    if (process.env.SP) { await old([154, 90]); await open(); await p.evaluate(() => WorldMap.revealAll()); await p.waitForTimeout(4000); await p.screenshot({ path: process.env.SP + '/fernvale-new.png' }) }
    ok(!er.length, 'no page errors' + (er.length ? ': ' + er.join(' | ') : ''));
  } catch (e) { ok(false, 'test: ' + e.message.split('\n')[0]) }
  await b.close(); server.close(); console.log(pass + ' ok · ' + fail + ' fail'); process.exit(fail ? 1 : 0);
})();
