/* v98.1718 · node tools/test-world-pass-town.cjs — a town on the world map does not stop a walk that only passes through it:
   the walk goes on with no window · the same for a caravan camp and an outpost · a walk TO the town opens it · after leaving its menu it is not
   offered again until the player clicks it · Fernvale the same. Fights and events of the road are switched off (Math.random = .999). */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else fail++; console.log((c ? 'ok   ' : 'FAIL ') + m) };

(async () => {
  let chromium; try { ({ chromium } = require('playwright')) } catch (e) { console.log('skip · no playwright'); return }
  await new Promise(r => server.listen(0, r));
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:' + server.address().port + '/world-map.html');
  await p.waitForFunction(() => window.WorldMap?.state?.()?.pos && window.Settlements, null, { timeout: 60000 }); await p.waitForTimeout(1500);
  for (let i = 0; i < 4; i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(150) }
  await p.evaluate(() => { const g = WorldState.game(); g.village.story = { mode: 'done' }; WorldState.commit(); Math.random = () => .999; WorldMap.revealAll(); Object.assign(WorldMap.state(), { food: 90, gold: 500, maxHp: 90, hp: 90 }) });
  /* the hex and two open hexes on either side of it, so that the cheapest way between them runs over it */
  const line = f => p.evaluate(f => { const W = WorldMap.world(), G = WorldGen, t = f === 'home' ? W.home : f[0] === ':' ? null : W.towns.find(x => x.id === f);
    const at = t ? [W.tiles[t.c + ',' + t.r]] : Object.values(W.tiles).filter(x => x.enc?.landmark && x.enc.type === f.slice(1));
    for (const m of at) { const n = G.neighbors(m.c, m.r).map(([c, r]) => W.tiles[c + ',' + r]).filter(x => x && G.stepCost(x) < Infinity && !x.poi && !x.enc);
      for (const a of n) for (const z of n) if (G.dist(a, z) === 2) { const w = G.path(W, a, z); if (w?.length === 3 && w[1].c === m.c && w[1].r === m.r) return { a: { c: a.c, r: a.r }, m: { c: m.c, r: m.r }, z: { c: z.c, r: z.r } } } } return null }, f);
  const put = h => p.evaluate(h => { const S = WorldMap.state(); S.pos = { ...h }; S.hour = 10; S.hp = S.maxHp; S.fatigue = 0 }, h);
  /* click a hex; the result: a window opened (its title), or the walk ended */
  const go = async h => { await p.evaluate(h => WorldMap.step(h), h); await p.waitForTimeout(120); await p.waitForFunction(() => WorldMap.modal() || !WorldMap.busy(), null, { timeout: 20000 });
    return p.evaluate(() => ({ pos: { c: WorldMap.state().pos.c, r: WorldMap.state().pos.r }, win: WorldMap.modal() ? [...document.querySelectorAll('.wm-modal h2')].pop()?.innerText || '?' : null })) };
  const shut = async () => { for (let i = 0; i < 12 && await p.evaluate(() => WorldMap.modal() || WorldMap.busy()); i++) { await p.evaluate(() => { const l = [...([...document.querySelectorAll('.wm-modal')].pop()?.querySelectorAll('button') || [])].filter(x => !x.disabled); (l.find(x => /ออกเดินทางต่อ|ไปต่อ/.test(x.innerText)) || l.at(-1))?.click() }); await p.waitForTimeout(400) } };
  const same = (a, b) => a.c === b.c && a.r === b.r;
  for (const [id, name] of [['willowshore', 'a town'], ['lakenhold', 'a big town'], ['home', 'Fernvale'], [':hamlet', 'a caravan camp'], [':outpost', 'an outpost']]) {
    const L = await line(id); ok(!!L, name + ': a way that runs over it'); if (!L) continue;
    await put(L.a); let r = await go(L.z); ok(!r.win && same(r.pos, L.z), name + ': the walk passes through, no window' + (r.win ? ' · got ' + r.win : '')); await shut();
    await put(L.a); r = await go(L.m); ok(!!r.win && same(r.pos, L.m), name + ': a walk to it opens it · ' + r.win); await shut();
    await p.waitForTimeout(700); ok(await p.evaluate(() => !WorldMap.modal() && !WorldMap.busy()), name + ': after leaving, not offered again');
    r = await go(L.m); ok(!!r.win && same(r.pos, L.m), name + ': a click on it while standing there opens it again'); await shut();
    r = await go(L.z); ok(!r.win && same(r.pos, L.z), name + ': and the walk goes on from it');
  }
  /* a gate that is shut turns away who wants in, not who walks by */
  { const id = await p.evaluate(() => Object.keys(Settlements.SETTLEMENTS).find(k => Settlements.SETTLEMENTS[k].enemyGate && WorldMap.world().towns.some(t => t.id === k))), L = id && await line(id);
    if (L) { await put(L.a); const r = await go(L.z); ok(!r.win && same(r.pos, L.z), id + ' (enemy capital): walking by its walls is not turned back') } }
  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs[0] : ''));
  await b.close(); server.close(); console.log(pass + ' ok · ' + fail + ' fail'); process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1) });
