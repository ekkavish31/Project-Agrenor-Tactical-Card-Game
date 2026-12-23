/* node tools/e2e-free-camera.cjs [--shots <dir>] [--only mouse|touch]
   v98.1563 · the free camera of the 3D town (js/town-orbit.js · village-3d.html), with real mouse and finger input:
   a drag turns and tilts within the limits and never walks · a click / tap still walks to the spot under it, at any angle · keys walk along the screen ·
   the hero keeps facing the same way on the ground while the view turns · Q / R and the turn buttons are gone · one finger turns while the other holds the
   joystick · two fingers zoom and do not turn. Software WebGL: the models are hidden (V3D.lite) except for the pictures. Not in tools/run-tests.sh. */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..'), arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null }, SHOTS = arg('--shots'), ONLY = arg('--only');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
let bad = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) bad++ }, near = (a, b, e) => Math.abs(a - b) <= e;

(async () => {
  await new Promise(r => server.listen(0, r)); const BASE = 'http://localhost:' + server.address().port + '/';
  const b = await require('playwright').chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  async function open(opt, q = '') {
    const c = await b.newContext(opt), p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message.slice(0, 200)));
    await p.goto(BASE + 'village-3d.html?q=low' + q); await p.waitForFunction(() => window.__townDrawnAt && window.V3D, null, { timeout: 150000 }); await fast(p, true);
    await p.evaluate(() => { const c = NPCFREE(); V3D.H.x = c[0]; V3D.H.z = c[1]; function NPCFREE() { return V3D.NAV.centre(...V3D.NAV.nearestFree(8, 9, 8)) } }); await p.waitForTimeout(800); return p;
  }
  const fast = (p, on) => p.evaluate(on => { V3D.lite(on); V3D.R.setPixelRatio(on ? .25 : devicePixelRatio) }, on);
  const st = p => p.evaluate(() => ({ ...V3D.view(), x: V3D.H.x, z: V3D.H.z, dir: V3D.H.dir, fx: V3D.H.fx, fz: V3D.H.fz, path: path.length, ppu: V3D.C.right }));
  const settled = async p => { for (let i = 0; i < 60; i++) { const s = await st(p); if (near(s.yaw, s.yawShow, .002) && near(s.tilt, s.tiltShow, .002)) return s; await p.waitForTimeout(100) } return st(p) };
  const shot = async (p, n) => { if (!SHOTS) return; fs.mkdirSync(SHOTS, { recursive: true }); await fast(p, false); await p.evaluate(() => new Promise(r => { let n = 0; const f = () => ++n > 3 ? r() : requestAnimationFrame(f); f() })); await p.screenshot({ path: path.join(SHOTS, n + '.jpg'), type: 'jpeg', quality: 88, timeout: 90000 }); await fast(p, true) };
  /* a free spot of ground on the screen with nothing on it to click but the ground */
  const spot = p => p.evaluate(() => { for (let r = 90; r < 260; r += 20) for (let a = 0; a < 12; a++) { const x = innerWidth / 2 + Math.cos(a / 6 * Math.PI) * r, y = innerHeight / 2 + Math.sin(a / 6 * Math.PI) * r * .6; if (document.elementFromPoint(x, y)?.id !== 'world') continue; const g = V3DShim.api().groundAt(x, y); if (!V3D.W.hit(g.x, g.z, .7) && !TownNPC.list().some(n => Math.hypot(V3DShim.toX(n.u) - g.x, V3DShim.toZ(n.v) - g.z) < 3) && !V3D.PLACES.some(P => P.b && Math.hypot(P.b.x - g.x, P.b.z - g.z) < 9)) return { x, y, gx: g.x, gz: g.z } } return null });
  const goesTo = async (p, q) => { let best = 1e9; for (let i = 0; i < 80; i++) { const s = await st(p); best = Math.min(best, Math.hypot(s.x - q.gx, s.z - q.gz)); if (best < .8) break; await p.waitForTimeout(250) } return best };

  if (ONLY !== 'touch') {
    const p = await open({ viewport: { width: 1280, height: 720 } });
    ok(await p.evaluate(() => !document.querySelector('#townCompass button') && !!document.querySelector('#townCompass .cmp')), 'ปุ่มหมุนหายไป เข็มทิศยังอยู่');
    await p.keyboard.press('q'); await p.keyboard.press('r'); let s = await settled(p); ok(s.yaw === 0, 'Q / R ไม่หมุนแล้ว'); await shot(p, 'pc-0-start');
    const drag = async (x0, y0, dx, dy, button) => { await p.mouse.move(x0, y0); await p.mouse.down({ button }); for (let i = 1; i <= 10; i++) await p.mouse.move(x0 + dx * i / 10, y0 + dy * i / 10); await p.mouse.up({ button }); return settled(p) };
    const a = await st(p); s = await drag(500, 420, 200, 0); ok(s.yaw < -.7 && s.yaw > -1.1 && near(s.tilt, a.tilt, .001), 'ลากเมาส์ขวา 200 px หมุน ' + (s.yaw * 57.3).toFixed(0) + '°'); ok(s.path === 0 && near(s.x, a.x, .001), 'ลากแล้วไม่เดิน');
    ok(near(s.fx, a.fx, 1e-6) && near(s.fz, a.fz, 1e-6), 'ตัวเอกยังหันทางเดิมบนพื้น · ภาพ ' + a.dir + ' → ' + s.dir); await shot(p, 'pc-1-turned');
    const q = await spot(p); ok(q, 'มีพื้นว่างให้คลิก'); if (q) { await p.mouse.click(q.x, q.y); const d = await goesTo(p, q); ok(d < .8, 'คลิกพื้นหลังหมุนแล้วเดินถึงจุดนั้น (' + d.toFixed(2) + ' ม.)') }
    await p.evaluate(() => { path = []; destination = null });
    /* the way a key walks, on the screen */
    const push = async (key, want) => { const u = await st(p), h = await p.evaluate(() => { const H = V3D.H; return [H.x, H.z] }); await p.keyboard.down(key); await p.waitForTimeout(900); await p.keyboard.up(key); const v = await p.evaluate(h => { const a = V3D.toScreen(h[0], 0, h[1]), b = V3D.toScreen(V3D.H.x, 0, V3D.H.z); return [b[0] - a[0], b[1] - a[1]] }, h), l = Math.hypot(...v); ok(l > 5 && (v[0] * want[0] + v[1] * want[1]) / l > .9, 'กด ' + key + ' เดินตามทิศบนจอ (' + v.map(n => n.toFixed(0)) + ')') };
    await push('d', [1, 0]); await push('s', [0, 1]);
    s = await drag(500, 300, 0, 400); const top = s.tilt; ok(near(top * 57.3, 55, .2), 'ก้มได้ไม่เกิน 55°'); await shot(p, 'pc-2-high');
    s = await drag(500, 600, 0, -560); await drag(500, 600, 0, -560); s = await settled(p); ok(near(s.tilt * 57.3, 24, .2), 'เงยได้ไม่ต่ำกว่า 24°'); await shot(p, 'pc-3-low');
    const y1 = s.yaw; s = await drag(500, 420, -900 + 500, 0, 'right'); ok(s.yaw > y1 + 1.5 && s.path === 0, 'ลากเมาส์ขวาหมุนได้ด้วย');
    for (let i = 0; i < 3; i++) s = await drag(1000, 420, -900, 0); ok(s.yaw > 2 * Math.PI, 'หมุนเกินรอบได้ ไม่มีจุดติด (' + (s.yaw * 57.3).toFixed(0) + '°)');
    await p.click('#townCompass .cmp'); s = await settled(p); ok(near(Math.cos(s.yaw), 1, 1e-6) && near(s.tilt * 57.3, 39.2, .1), 'คลิกเข็มทิศกลับมุมเดิม');
    const keep = await p.evaluate(() => { V3D.look(1.234, .8, true); const d = ResumeHook.get(); V3D.look(0, .7, true); ResumeHook.set(d); const v = V3D.view(); ResumeHook.set({ x3: d.x3, z3: d.z3, turns: 1 }); return [v.yaw, v.tilt, V3D.view().yaw] }); ok(near(keep[0], 1.234, .001) && near(keep[1], .8, .001) && near(keep[2], -Math.PI / 2, .001), 'มุมกล้องอยู่ในเซฟชั่วคราว และเซฟแบบเก่ายังอ่านได้');
    ok(!p.errs.length, 'ไม่มี error ' + p.errs.join(' | ')); await p.context().close();
  }
  if (ONLY !== 'mouse') {
    const p = await open({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }, '&touch=1');
    const cdp = await p.context().newCDPSession(p), touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id]) => ({ x, y, id })) });
    let a = await st(p); await touch('touchStart', [[420, 120, 1]]); for (let i = 1; i <= 10; i++) await touch('touchMove', [[420 + 15 * i, 120, 1]]); await touch('touchEnd', []); let s = await settled(p);
    ok(s.yaw < -.9 && s.path === 0 && near(s.x, a.x, .001), 'ปัดนิ้วเดียว 150 px หมุน ' + (s.yaw * 57.3).toFixed(0) + '° และไม่เดิน'); await shot(p, 'phone-1-turned');
    const q = await spot(p); if (q) { await p.touchscreen.tap(q.x, q.y); const d = await goesTo(p, q); ok(d < .8, 'แตะพื้นแล้วเดินถึงจุดนั้น (' + d.toFixed(2) + ' ม.)') } else ok(false, 'มีพื้นว่างให้แตะ');
    await p.evaluate(() => { path = []; destination = null });
    const J = await p.evaluate(() => { const r = document.querySelector('#tc .stick').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] });
    a = await st(p); await touch('touchStart', [[J[0], J[1], 1]]); await touch('touchMove', [[J[0], J[1] + 40, 1]]); await touch('touchStart', [[J[0], J[1] + 40, 1], [500, 120, 2]]);
    for (let i = 1; i <= 10; i++) { await touch('touchMove', [[J[0], J[1] + 40, 1], [500 - 10 * i, 120, 2]]); await p.waitForTimeout(60) } await touch('touchEnd', []); s = await settled(p);
    ok(s.yaw > a.yaw + .5 && Math.hypot(s.x - a.x, s.z - a.z) > .3 && near(s.ppu, a.ppu, 1e-6), 'นิ้วหนึ่งโยกจอย อีกนิ้วหมุนกล้อง พร้อมกัน ไม่ซูม');
    a = await st(p); await touch('touchStart', [[380, 120, 1], [460, 120, 2]]); for (let i = 1; i <= 8; i++) await touch('touchMove', [[380 - 8 * i, 120, 1], [460 + 8 * i, 120, 2]]); await touch('touchEnd', []); s = await settled(p);
    ok(s.ppu < a.ppu && near(s.yaw, a.yaw, .001) && s.path === 0, 'สองนิ้วถ่างซูมเข้า ไม่หมุน ไม่เดิน');
    ok(!p.errs.length, 'ไม่มี error ' + p.errs.join(' | '));
  }
  await b.close(); server.close(); console.log(bad ? bad + ' failed' : 'all passed'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1) });
