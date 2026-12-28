/* v98.1702 · the battle camera glides to whoever acts next (companion, monster, hero), stays with them, and closes in on a change of form.
   node tools/test-battle-camera.cjs   (NODE_PATH=$(npm root -g) · needs assets/ · the page's clock is stepped by hand, so a slow machine gives the same result) */
'use strict';
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(b) }) });
let bad = 0; const ok = (c, name, more = '') => { if (!c) bad++; console.log(c ? '✓' : '✗', name, more) };
const W = 1000, H = 620, STEP = 60;
(async () => {
  await new Promise(r => server.listen(0, r));
  const b = await chromium.launch(); await Promise.all((process.env.PART || 'round,form,boss').split(',').map(part => play(b, part)));
  await b.close(); server.close(); console.log(bad ? bad + ' failed' : 'PASS'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1) });
/* three fights at the same time, each on its own page */
async function play(b, part) {
  const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: .4 }); p.on('pageerror', e => ok(false, 'page error', e.message));
  await p.clock.install();
  await p.goto(`http://localhost:${server.address().port}/battle-field.html?battle=1&embed=1&sandbox=1&dbg=1&r=9&night=0&noflee=1&biome=grass&seed=5&ms=dummy&evo=0`, { waitUntil: 'load' });
  await p.waitForFunction(() => window.__SANDBOX?.ready(), null, { timeout: 60000 });
  const idle = async () => { for (let i = 0; i < 400; i++) { await p.clock.runFor(100); if (await p.evaluate(() => { document.querySelector('#fbSceneGo')?.click(); return TownBattle.calm() })) return true } return false };
  ok(await idle(), 'the fight opens and waits for the player');
  /* runs `go` in the page and samples every STEP ms until it is over: where the camera looks, and where that unit is on the screen */
  const film = async (go, arg, max = 700, step = STEP) => {
    await p.evaluate(([f, a]) => { window.__over = null; Promise.resolve((0, eval)('(' + f + ')')(a)).then(v => window.__over = v || 'ok', e => window.__over = 'ERR ' + e.message) }, [go.toString(), arg]);
    const out = []; for (let i = 0; i < max; i++) { await p.clock.runFor(step); const s = await p.evaluate(() => { const c = TownBattle.camera(), q = c.on && __SANDBOX.screen(c.on.id); return { over: window.__over, id: c.on?.id, close: c.close, zoom: c.zoom, user: c.user, x: q?.x, y: q?.y, at: Object.fromEntries(TownBattle.units().filter(u => u.hp > 0).map(u => { const z = __SANDBOX.screen(u.id); return [u.id, [z.x, z.y]] })) } }); out.push(s); if (s.over && i > 2) break }
    return out;
  };
  const mid = s => Math.abs(s.x - W / 2 - 60) < W * .2 && Math.abs(s.y - H / 2) < H * .3;
  const [far, wolf, ally, pump] = await p.evaluate(() => { const S = __SANDBOX; S.clear(); const h = S.units()[0], st = S.state(), b = st.bounds; S.god(true); FlatBattle.hero(st).hp = 60;
    const a = S.spawnMon('wolf', b.u1 - 1, b.v0 + 1, 9), w = S.spawnMon('wolf', b.u0 + 1, b.v0 + 1, 9), k = S.spawnAlly('bram', b.u0 + 2, b.v1 - 1), q = S.spawnMon('pumpkin', b.u1 - 1, b.v1 - 1, 9); st.units.find(u => u.id === k.id).control = false; return [a.id, w.id, k.id, q.id] });
  await idle();
  if (part === 'round') {
  /* ---- one whole round, through the real "end turn" ---- */
  await p.evaluate(() => { TownBattle.userCam(true) });   // the player had moved the view away
  const r2 = await film(() => new Promise(res => { const st = __SANDBOX.state(), t0 = st.turns; for (const u of st.units) u.ct = u.id === 'hero' ? 100 : 60; TownBattle.dev.auto(true);
    const iv = setInterval(() => { if (st.turn !== 'hero' || st.turns > t0) TownBattle.dev.auto(false);   /* the rules run a whole round ahead: Auto is off before the next turn */ if (st.turns > t0 && TownBattle.calm()) { clearInterval(iv); TownBattle.dev.auto(false); res('round') } }, 30) }), null, 700);
  ok(r2.at(-1).over === 'round', 'a round is played', r2.length * STEP + ' ms');
  for (const [id, name] of [[far, 'the wolf in the far corner'], [wolf, 'the other wolf'], [ally, 'the companion']]) { const mine = r2.filter(s => s.id === id); ok(mine.some(mid), name + ' is in the middle in its turn', mine.length + ' pictures' + (mine.length ? ', last ' + Math.round(mine.at(-1).x) + ',' + Math.round(mine.at(-1).y) : '')) }
  if (process.env.LOG) for (const s of r2) console.log(s.id, s.close ? 'close' : '', s.zoom.toFixed(2), Math.round(s.x), Math.round(s.y), s.at[pump]?.map(Math.round).join());
  { let jump = 0, punch = 0; for (let i = 1; i < r2.length; i++) { const near = r2[i].close || r2[i - 1].close || Math.abs(r2[i].zoom - 1) > .02; for (const id in r2[i].at) if (id === pump && r2[i - 1].at[id]) { const d = Math.hypot(r2[i].at[id][0] - r2[i - 1].at[id][0], r2[i].at[id][1] - r2[i - 1].at[id][1]); if (near) punch = Math.max(punch, d); else jump = Math.max(jump, d) } } ok(jump > 4 && jump < 260, 'the view glides, it never jumps', 'fastest step ' + Math.round(jump) + ' px in ' + STEP + ' ms (while pushing in on a strong blow: ' + Math.round(punch) + ')') }
  ok(!r2.at(-1).user, 'a view moved by hand is given back when the next one acts');
  await idle(); await p.clock.runFor(1500);
  { const s = (await film(() => 'x', null, 4)).at(-1); ok(s.id === 'hero' && mid(s), 'back to the hero when it is the player\'s turn', Math.round(s.x) + ',' + Math.round(s.y)) }
  /* ---- the wheel's zoom is kept ---- */
  { await p.mouse.move(W / 2, H / 3); await p.evaluate(() => { zoom *= .7; TownBattle.userCam(true) }); const z = (await film(id => __SANDBOX.strike(id, 'hero', 3), wolf)).at(-1); ok(Math.abs(z.zoom - .7) < .08, 'the zoom chosen with the wheel stays', z.zoom.toFixed(2)); await p.evaluate(() => TownBattle.refocus()); await p.clock.runFor(300) }
  }
  if (part === 'form') {
  /* ---- change of form ---- */
  const ev = await film(id => __SANDBOX.evolve(id), pump, 200, 120), close = ev.filter(s => s.close); ok(ev.at(-1).over === 'ok', 'the pumpkin changes form', ev.length * 120 + ' ms');
  ok(close.length > 15 && close.slice(6).every(s => s.id === pump && mid(s)), 'the change of form is seen in the middle from start to end'); ok(Math.max(...close.map(s => s.zoom)) > 1.02, 'and from closer', 'zoom ×' + Math.max(...close.map(s => s.zoom)).toFixed(2));
  await p.clock.runFor(2500); { const s = (await film(() => 'x', null, 4)).at(-1); ok(!s.close && Math.abs(s.zoom - 1) < .03 && s.id === 'hero', 'then the camera goes back', 'zoom ×' + s.zoom.toFixed(2)) }
  }
  /* ---- a boss enraged ---- */
  if (part === 'boss') { const boss = await p.evaluate(() => { const S = __SANDBOX, h = S.units()[0], q = S.spawnMon('wolf', h.u + 1, h.v, 9), u = TownBattle.units().find(x => x.id === q.id); u.boss = true; u.hp = u.shown = Math.floor(u.maxHp * .4); return q.id });
    const f = await film(id => __SANDBOX.boss(id), boss, 120, 120), n = f.filter(s => s.close && s.id === boss); ok(/phase/.test(f.at(-1).over) && n.length > 6 && n.slice(5).every(mid), 'a boss enraged is seen close, in the middle', f.at(-1).over) }
}
