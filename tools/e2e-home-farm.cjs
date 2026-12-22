/* node tools/e2e-home-farm.cjs [--shots <dir>] [--view 2d|3d]
   Plays the home-farm steps in the real game from the end of the prologue: the gate by the house → clear → till → plant → water → free play,
   by clicking the tiles of the farm page. Then: a save that finished the prologue earlier gets the farm; the coop and the barn are repaired;
   the sister as leader sees no unfilled words. Exit 1 on any failure. */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..'), FIX = path.join(__dirname, 'fixtures/saves/v98.1300-early.json');
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null }, SHOTS = arg('--shots'), VIEW = arg('--view') || '2d';
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.wasm': 'application/wasm' };
const server = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
let bad = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) bad++ };

(async () => {
  const fx = JSON.parse(fs.readFileSync(FIX, 'utf8')); await new Promise(r => server.listen(0, r)); const BASE = 'http://localhost:' + server.address().port + '/';
  const b = await require('playwright').chromium.launch(VIEW === '3d' ? { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } : {});
  async function game(story, extra = {}, keys = {}) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: SHOTS ? 2 : 1 }), p = await ctx.newPage(); p.errs = [];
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
  const farm = p => p.frames().find(f => /place=farm/.test(f.url()));
  const shot = async (p, n) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await p.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 88 }) } };
  async function clickTile(p) {   /* a real click on the tile the gem marks */
    const f = farm(p), q = await f.evaluate(() => { const t = FarmScene.taskTile(); return t && { ...FarmScene.screenOf(t.idx), idx: t.idx } }); if (!q) return false;
    const box = await (await f.frameElement()).boundingBox(); await p.mouse.click(box.x + q.x, box.y + q.y); await p.waitForTimeout(1500); return true;
  }

  const p = await game({ v: 7, mode: 'active', i: 34 });
  ok(await settle(p, async () => await st(p) === 'farmGift' && await p.evaluate(() => !!Story.state().data.farmGift?.lessonSeen || Story.state().data.farmGift?.briefingPending === false)), 'ฉากแม่ให้ไร่จบแล้วอยู่ที่ขั้น farmGift');
  await p.waitForTimeout(2500); await shot(p, '1-gate');
  const marks = await p.evaluate(() => VillageTown.frame.contentWindow.TownQuest.objects().map(o => o.label)); ok(marks.includes('ประตูไร่หลังบ้าน'), 'มีป้ายประตูไร่ในหมู่บ้าน: ' + marks);
  await p.evaluate(() => Story.guide());
  const t0 = Date.now(); while (!farm(p) && Date.now() - t0 < 90000) await p.waitForTimeout(500); ok(!!farm(p), 'กดเดินอัตโนมัติแล้วเข้าไร่');
  await farm(p).waitForFunction(() => window.FarmScene, null, { timeout: 60000 });
  ok(await settle(p, async () => await st(p) === 'farmClear'), 'ถึงขั้นถาง'); await p.waitForTimeout(1500); await shot(p, '2-clear');
  for (const [now, next] of [['farmClear', 'farmTill'], ['farmTill', 'farmPlant'], ['farmPlant', 'farmWater'], ['farmWater', 'done']]) {
    if (now === 'farmPlant') { const coins = await p.evaluate(() => WorldState.coins()); p.coins0 = coins }
    let n = 0; while (await st(p) === now && n < 14) { await settle(p, async () => true, 20000); if (await st(p) !== now) break; if (!await clickTile(p)) break; n++; if (n === 2) await shot(p, '3-' + now); await p.waitForTimeout(300) }
    ok(await settle(p, async () => await st(p) === next), now + ' → ' + next + ' ด้วยการคลิก ' + n + ' ครั้ง');
    if (now === 'farmPlant') ok(await p.evaluate(() => WorldState.coins()) >= p.coins0, 'ปลูกด้วยเมล็ดฟรี ไม่เสียเงิน');
  }
  await shot(p, '4-done'); ok(await p.evaluate(() => Story.lock() === ''), 'จบแล้วออกเดินทางได้');
  /* repairs */
  await farm(p).evaluate(() => FarmScene.go(15, 3)); await p.waitForTimeout(9000); await shot(p, '4b-ruins');
  await p.evaluate(() => { const v = WorldState.game().village; v.materials.wood = 30; v.materials.stone = 4; v.coins = 400; WorldState.commit() });
  await farm(p).evaluate(() => FarmScene.ruin('coop')); await p.waitForTimeout(500); await shot(p, '5-coop'); await farm(p).click('[data-a=fix]'); await p.waitForTimeout(800);
  await farm(p).evaluate(() => FarmScene.ruin('barn')); await p.waitForTimeout(300); await farm(p).click('[data-a=fix]'); await p.waitForTimeout(6000);
  const h = await p.evaluate(() => { const x = HomeFarm.read(); return { have: x.garden.have, goals: HomeFarm.goals(x).filter(g => g.done).map(g => g.id), m: WorldState.game().village.materials, c: WorldState.coins() } });
  await farm(p).evaluate(() => FarmScene.go(15, 3)); await p.waitForTimeout(9000); ok(h.have.coop && h.have.barn, 'ซ่อมโรงไก่และโรงนา ' + JSON.stringify(h)); await shot(p, '6-repaired');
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
