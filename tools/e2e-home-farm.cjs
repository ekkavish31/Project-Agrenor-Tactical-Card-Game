/* node tools/e2e-home-farm.cjs [--shots <dir>]
   Plays the home-farm steps in the real game from the end of the prologue, in the 3D town: the farm gate → clear → till → plant → water → free play,
   by clicking the things the ◆ marks. Then: all the clutter is cleared, the ruins are repaired, a save that finished the prologue earlier gets the farm; 
   the sister as leader sees no unfilled words. Exit 1 on any failure. */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..'), FIX = path.join(__dirname, 'fixtures/saves/v98.1300-early.json');
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null }, SHOTS = arg('--shots'), VIEW = '3d';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.wasm': 'application/wasm' };
const server = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
let bad = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) bad++ };

(async () => {
  const fx = JSON.parse(fs.readFileSync(FIX, 'utf8')); await new Promise(r => server.listen(0, r)); const BASE = 'http://localhost:' + server.address().port + '/';
  const b = await require('playwright').chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  async function game(story, extra = {}, keys = {}) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: +arg('--scale') || 1 }), p = await ctx.newPage(); p.errs = [];
    p.on('pageerror', e => p.errs.push(e.message.slice(0, 200)));
    const g = JSON.parse(fx.keys['three-card-forge-v4']); g.minutes = 9 * 60; Object.assign(g.village, extra); g.village.story = { ...g.village.story, data: {}, closed: false, ...story };
    await p.goto(BASE + 'tools/fixtures/saves/x'); await p.evaluate(kv => { localStorage.clear(); for (const [a, v] of Object.entries(kv)) localStorage.setItem(a, v) }, { ...fx.keys, 'three-card-forge-v4': JSON.stringify(g), 'fernvale-view-v1': VIEW, ...keys });
    await p.goto(BASE + 'index.html?skipTitle=1'); await p.waitForFunction(() => window.VillageTown?.isTownReady?.(), null, { timeout: 90000 }); return p;
  }
  const st = p => p.evaluate(() => { const s = Story.state(); return s.mode === 'done' ? 'done' : Story.steps[s.i]?.id });
  const said = new Set();
  /* go on like a player: read the scene lines, press the card buttons that are on top */
  async function settle(p, until, ms = 90000) {
    const t0 = Date.now(); let calm = 0;
    while (Date.now() - t0 < ms) {
      const r = await p.evaluate(() => {
        for (const x of document.querySelectorAll('button')) { if (!/เข้าใจแล้ว|เก็บเข้าสมุดผนึก|รับทราบ|ต่อไป ›/.test(x.textContent)) continue; const r = x.getBoundingClientRect(); if (r.width && x.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))) return { x: r.x + r.width / 2, y: r.y + r.height / 2 } }
        return Cutscene.isPlaying() ? { scene: document.body.innerText } : null }).catch(() => null);
      if (r?.x) { await p.mouse.click(r.x, r.y); calm = 0 } else if (r?.scene) { for (const l of r.scene.split('\n')) said.add(l); await p.evaluate(() => { const c = document.querySelector('#cutscene') || document.elementFromPoint(640, 640); if (Cutscene.isPlaying()) c.click() }); calm = 0 }   /* clicks the scene only: a mouse click that lands just after it ends would walk the hero into the gate */ else if (await until() && ++calm > 3) return true;
      await p.waitForTimeout(350);
    } return false;
  }
  const town = p => p.frames().find(f => /village-3d\.html/.test(f.url()));
  /* software WebGL is slow: play with the models hidden and few pixels, show them for a picture */
  const fast = async (p, on) => town(p)?.evaluate(on => { V3D.lite(on); V3D.R.setPixelRatio(on ? .25 : devicePixelRatio) }, on).catch(() => { });
  const shot = async (p, n) => {
    if (!SHOTS) return; fs.mkdirSync(SHOTS, { recursive: true }); await fast(p, false);
    await town(p).evaluate(() => new Promise(done => { const R = V3D.R, draw = window.__draw = R.render; let n = 0; R.render = (...a) => { if (n++ < 3) draw.apply(R, a); if (n === 3) done() } }));   /* two full frames, then hold the picture while it is taken */
    await p.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 88, timeout: 90000 }).catch(e => console.log('  (no picture ' + n + ')'));
    await town(p).evaluate(() => { V3D.R.render = window.__draw }); await fast(p, true); await p.waitForTimeout(500);
  };
  const ready = async p => { await p.waitForFunction(() => { try { return !!VillageTown.frame.contentWindow.__townDrawnAt && !!VillageTown.frame.contentWindow.FarmScene } catch (e) { return false } }, null, { timeout: 150000 }); await fast(p, true) };
  const still = async (p, ms = 40000) => { const t0 = Date.now(); let n = 0; while (Date.now() - t0 < ms && n < 3) { n = await town(p).evaluate(() => path.length === 0) ? n + 1 : 0; await p.waitForTimeout(250) } };
  /* a real mouse click on the thing the ◆ marks; when it is off the screen or under a window, the quest's own guide button walks there */
  async function clickNext(p) {
    const f = town(p), q = await f.evaluate(() => { const t = FarmScene.nextTask(); if (!t) return null; const [x, y] = V3D.toScreen(t.x, .1, t.z); return { x, y, kind: t.kind, top: document.elementFromPoint(x, y)?.id === 'world' && FarmScene.pick(x, y)?.kind === t.kind } }); if (!q) return false;
    const over = q.top && await p.evaluate(({ x, y }) => document.elementFromPoint(x, y) === VillageTown.frame, q);
    if (over) { await p.mouse.click(q.x, q.y); p.clicks = (p.clicks || 0) + 1 } else await p.evaluate(() => { const s = Story.state(); Story.steps[s.i].acts[0].run() });
    await p.waitForTimeout(400); await still(p); await p.waitForTimeout(500); return true;
  }

  const p = await game({ v: 7, mode: 'active', i: 34 }); await ready(p);
  ok(await settle(p, async () => await st(p) === 'farmGift' && await p.evaluate(() => !!Story.state().data.farmGift?.lessonSeen || Story.state().data.farmGift?.briefingPending === false)), 'ฉากแม่ให้ไร่จบแล้วอยู่ที่ขั้น farmGift');
  await p.waitForTimeout(1500); ok(await town(p).evaluate(() => TownQuest.targets().some(t => t.label === 'ไร่หลังบ้าน')), 'มี ◆ ที่ประตูไร่ในเมือง 3D'); await shot(p, '1-gate');
  await p.evaluate(() => { const s = Story.state(); Story.steps[s.i].acts[0].run() }); await p.waitForTimeout(500); await still(p);
  ok(await settle(p, async () => await st(p) === 'farmClear'), 'เดินเข้าประตูไร่แล้วถึงขั้นถาง'); await shot(p, '2-clear');
  const left0 = await town(p).evaluate(() => FarmScene.looseLeft());
  for (const [now, next] of [['farmClear', 'farmTill'], ['farmTill', 'farmPlant'], ['farmPlant', 'farmWater'], ['farmWater', 'done']]) {
    if (now === 'farmPlant') p.coins0 = await p.evaluate(() => WorldState.coins());
    let n = 0; while (await st(p) === now && n < 24) { await settle(p, async () => true, 20000); if (await st(p) !== now) break; if (!await clickNext(p)) break; n++; if (n === 2) await shot(p, '3-' + now) }
    ok(await settle(p, async () => await st(p) === next), now + ' → ' + next + ' ใน ' + n + ' รอบ');
    if (now === 'farmPlant') ok(await p.evaluate(() => WorldState.coins()) >= p.coins0, 'ปลูกด้วยเมล็ดฟรี ไม่เสียเงิน');
  }
  ok(p.clicks > 4, 'ใช้เมาส์คลิกในฉากจริง ' + p.clicks + ' ครั้ง'); ok(/village-3d/.test(town(p)?.url() || '') && !p.frames().some(f => /place-interior/.test(f.url())), 'อยู่ในเมือง 3D ตลอด ไม่มีฉากไร่ 2D');
  await shot(p, '4-done'); ok(await p.evaluate(() => Story.lock() === ''), 'จบแล้วออกเดินทางได้');
  /* every kind of loose clutter can be cleared, and what is cleared no longer blocks the way */
  const all = await town(p).evaluate(() => { const V = V3D, F = FarmScene, kinds = {}, H0 = [V.H.x, V.H.z]; let stuck = 0, n = 0, m0 = JSON.stringify(WorldState.game().village.materials);
    for (let i = 0; i < 260 && F.looseLeft(); i++) { let best = null; best = F.nearestLoose(); if (!best) { stuck++; break } V.H.x = best.at[0]; V.H.z = best.at[1]; F.go(best.t); kinds[best.t.p.model] = 1; n++ }
    V.H.x = H0[0]; V.H.z = H0[1]; return { n, left: F.looseLeft(), kinds: Object.keys(kinds).length, stuck, m0, m1: JSON.stringify(WorldState.game().village.materials) } });
  ok(all.left === 0 && all.kinds >= 10, 'เก็บของรกนอกแปลงได้หมด ' + JSON.stringify(all));
  /* repairs */
  await p.evaluate(() => { const v = WorldState.game().village; v.materials.wood = 30; v.materials.stone = 4; v.coins = 400; WorldState.commit() });
  await town(p).evaluate(() => { V3D.H.x = -62; V3D.H.z = 20.5 }); await p.waitForTimeout(800); await shot(p, '5-ruins');
  await town(p).evaluate(() => FarmScene.ruin('coop')); await p.waitForTimeout(400); await shot(p, '6-coop'); await town(p).click('#farmDlg [data-a=fix]'); await p.waitForTimeout(600);
  await town(p).evaluate(() => FarmScene.ruin('barn')); await p.waitForTimeout(300); await town(p).click('#farmDlg [data-a=fix]'); await p.waitForTimeout(800);
  const h = await p.evaluate(() => { const x = HomeFarm.read(); return { have: x.garden.have, m: WorldState.game().village.materials, c: WorldState.coins() } }); ok(h.have.coop && h.have.barn, 'ซ่อมโรงไก่และโรงนา ' + JSON.stringify(h)); await shot(p, '7-repaired');
  ok(await p.evaluate(() => WorldState.world().estates.length === 1), 'มีไร่บ้านแปลงเดียว ไม่ซ้ำ'); ok(!p.errs.length, 'ไม่มี error ' + p.errs); await p.context().close();

  /* a save that finished the prologue under the old version */
  const q = await game({ v: 6, mode: 'done', i: 34 }); await q.waitForFunction(() => /ไร่หลังบ้าน/.test(document.body.innerText), null, { timeout: 30000 }).catch(() => { });
  const old = await q.evaluate(() => ({ mode: Story.state().mode, i: Story.state().i, n: Story.steps.length, home: !!HomeFarm.read(), tip: /ไร่หลังบ้าน/.test(document.body.innerText) }));
  ok(old.mode === 'done' && old.i === old.n && old.home && old.tip, 'เซฟที่จบบทนำแล้วได้ไร่และยังจบอยู่ ' + JSON.stringify(old)); ok(!q.errs.length, 'ไม่มี error ' + q.errs); await q.context().close();

  /* both leads: every word of the scenes is filled in */
  const r = await game({ v: 7, mode: 'active', i: 34 }, { heroVariant: 'female' }, { 'hero-variant-v1': 'female' }); await settle(r, async () => await st(r) === 'farmGift' && await r.evaluate(() => Story.state().data.farmGift?.briefingPending === false)); await r.context().close();
  ok(![...said].some(l => /\{\w+\}|undefined/.test(l)), 'บทไม่มีคำที่ไม่ได้เติม');
  await b.close(); server.close(); console.log(bad ? bad + ' failed' : 'PASS'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1) });
