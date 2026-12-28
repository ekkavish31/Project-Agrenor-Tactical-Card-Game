/* node tools/e2e-ground-click.cjs [--shots <dir>] [--only town|room]
   v98.1720 · clicks on the ground of the 3D town and of a 3D room, with real mouse input (user, 28 Dec 2026):
   a click on a house (wall, roof) never walks to its entrance: the hero goes to the ground under the pointer, or to the foot of the wall · only the triangle of light at a door leads in, and shows the opening-door cursor ·
   walking over a light asks "enter?" and the walk goes on; past it the window is gone ·
   a free spot is reached to a few centimetres · boot prints and a ring of light show there and are gone in a second · no footprint cursor, also with Shift.
   Software WebGL: the models are hidden (V3D.lite) except for the pictures. Not in tools/run-tests.sh. */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..'), arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null }, SHOTS = arg('--shots'), ONLY = arg('--only');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
let bad = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) bad++ };
(async () => {
  await new Promise(r => server.listen(0, r)); const BASE = 'http://localhost:' + server.address().port + '/';
  const b = await require('playwright').chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
  const page = async url => { const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message.slice(0, 200))); p.on('console', m => { if (/\[only-3d\]/.test(m.text())) { console.error(m.text()); process.exit(1) } }); await p.addInitScript(() => localStorage.setItem('fernvale-view-v1', '3d'));   // a test browser gets the 2D page unless asked
    await p.goto(BASE + url); return p };
  if (ONLY !== 'room') {
    const p = await page('village-3d.html?q=low'); await p.waitForFunction(() => window.__townDrawnAt && window.V3D, null, { timeout: 150000 });
    await p.evaluate(() => { V3D.lite(true); V3D.R.setPixelRatio(.25); window.__marks = []; const at = V3D.MARK.at; V3D.MARK.at = (...a) => { __marks.push(a); at(...a) } });
    const stand = async (x, z) => { await p.evaluate(([x, z]) => { path = []; destination = null; const c = V3D.NAV.centre(...V3D.NAV.nearestFree(x, z, 12)); V3D.H.x = c[0]; V3D.H.z = c[1]; __marks.length = 0 }, [x, z]); await p.waitForTimeout(700) };
    const after = () => p.evaluate(() => { const e = path[path.length - 1]; return { end: e ? [V3DShim.toX(e.u), V3DShim.toZ(e.v)] : null, to: destination?.id || null, mark: __marks[0]?.slice(0, 2) || null } });
    // every house: points over its wall and roof
    const houses = await p.evaluate(() => V3D.PLACES.filter(P => P.b && !P.walkOnly).map(P => ({ key: P.key, x: P.b.x, z: P.b.z, door: P.door, stand: P.stand })));
    let clicks = 0, entered = [], unmarked = [], far = [], doorOk = 0, doorSeen = 0, doorBad = [];
    for (const h of houses) {
      await stand(h.x + 5, h.z + 5);
      for (const y of [1.5, 4]) {
        const q = await p.evaluate(([x, y, z]) => { const [sx, sy] = V3D.toScreen(x, y, z); if (sx < 5 || sy < 5 || sx > innerWidth - 5 || sy > innerHeight - 5 || document.elementFromPoint(sx, sy)?.id !== 'world') return null; if (V3D.placeAt(sx, sy) || TownNPC.hoverAt({ clientX: sx, clientY: sy })) return null; return { sx, sy, g: V3DShim.api().groundAt(sx, sy) } }, [h.x, y, h.z]);
        if (!q) continue; await p.mouse.click(q.sx, q.sy); const r = await after(); clicks++;
        if (r.to) entered.push(h.key); if (r.end && !r.mark) unmarked.push(h.key); if (r.end && r.mark && Math.hypot(r.end[0] - r.mark[0], r.end[1] - r.mark[1]) > .01) far.push(h.key);
        await p.evaluate(() => { path = []; destination = null; __marks.length = 0 }) }
      await stand(h.stand[0] + 3, h.stand[1] + 3);
      const d = await p.evaluate(k => { const P = V3D.PLACES.find(P => P.key === k), l = V3D.DOORS.at(P), [sx, sy] = V3D.toScreen(...l), front = P.face[0] * V3D.TOWARD.x + P.face[1] * V3D.TOWARD.z > -.05 && !V3D.covered(l[0], l[2], P.b, .3, 1.2, .5); return { sx, sy, front, at: V3D.placeAt(sx, sy)?.key || null } }, h.key);
      if (d.front) { doorSeen++; if (d.at === h.key) doorOk++; else doorBad.push(h.key + '→' + d.at) } else if (d.at === h.key) doorBad.push(h.key + ' (hidden)');
    }
    ok(clicks > 15 && !entered.length, `คลิกตัวอาคาร ${clicks} ครั้ง ไม่เดินไปทางเข้าเอง ${entered}`); ok(!unmarked.length && !far.length, 'รอยเท้าอยู่ตรงจุดที่ตัวละครจะหยุด ' + unmarked + far);
    ok(doorSeen > 3 && !doorBad.length, `สามเหลี่ยมแสงที่มองเห็นคลิกเข้าได้ ${doorOk}/${doorSeen} ${doorBad}`);
    // a door in sight: its light clicked walks there and asks; the door leaf and the wall do not · the cursor over the light
    { const k = 'market'; const s = houses.find(h => h.key === k); await stand(s.stand[0] + 4, s.stand[1] + 4);
      const q = await p.evaluate(k => { const P = V3D.PLACES.find(P => P.key === k), l = V3D.DOORS.at(P); return { l: V3D.toScreen(...l), d: V3D.toScreen(P.door.x, l[1] + 1.4, P.door.z) } }, k);
      ok(await p.evaluate(d => !V3D.placeAt(...d), q.d), 'บานประตูเองไม่พาเข้า');
      await p.mouse.move(...q.l); await p.mouse.move(q.l[0] + 1, q.l[1]); await p.waitForTimeout(400); const c0 = await p.evaluate(() => GameCursor.kind()); await p.mouse.move(q.d[0], q.d[1]); await p.waitForTimeout(400); const c1 = await p.evaluate(() => GameCursor.kind()); ok(c0 === 'door' && c1 !== 'door', 'ชี้สามเหลี่ยมแสง = เคอร์เซอร์ประตู · ชี้บานประตู = ' + c1);
      await p.mouse.click(...q.l); ok((await after()).to === k, 'คลิกสามเหลี่ยมแสงแล้วเดินไปที่ทางเข้า');
      ok(await p.evaluate(() => { V3D.sim(10); const d = document.getElementById('confirm'); return d.open && d.matches(':modal') && !V3D.passing() }), 'ถึงแล้วถามเข้า'); await p.click('#entryNo');
      // across the light, from one side to the other
      const w = await p.evaluate(k => { const P = V3D.PLACES.find(P => P.key === k), l = V3D.DOORS.at(P), side = [P.face[1], -P.face[0]], N = V3D.NAV, H = V3D.H, end = n => N.centre(...N.nearestFree(l[0] + side[0] * n + P.face[0] * .45, l[2] + side[1] * n + P.face[1] * .45, 3)), a = end(-4), b = end(4); H.x = a[0]; H.z = a[1]; V3D.sim(.1);
        path = [...N.findPath(a[0], a[1], P.stand[0], P.stand[1]), ...N.findPath(P.stand[0], P.stand[1], b[0], b[1])].map(([x, z]) => ({ u: V3DShim.toU(x), v: V3DShim.toV(z) })); destination = null;
        const d = document.getElementById('confirm'); let opened = 0, still = 0, modal = 0, px = H.x, pz = H.z; for (let i = 0; i < 300 && path.length; i++) { V3D.sim(1 / 30); if (d.open) { opened++; if (d.matches(':modal')) modal++; if (Math.hypot(H.x - px, H.z - pz) < 1e-4 && path.length) still++ } px = H.x; pz = H.z } return { opened, still, modal, left: path.length, open: d.open, off: Math.hypot(H.x - b[0], H.z - b[1]) } }, k);
      ok(w.opened > 5 && !w.still && !w.modal && !w.left && !w.open && w.off < .6, 'เดินผ่านแสง: หน้าต่างขึ้น ไม่หยุดเดิน ผ่านไปแล้วปิดเอง ' + JSON.stringify(w));
      const e = await p.evaluate(k => { const P = V3D.PLACES.find(P => P.key === k); V3D.H.x = P.stand[0] + 5; V3D.H.z = P.stand[1] + 5; V3D.sim(.1); V3D.H.x = P.stand[0]; V3D.H.z = P.stand[1]; path = [{ u: V3DShim.toU(P.stand[0] + .3), v: V3DShim.toV(P.stand[1]) }]; V3D.sim(1 / 30); const was = !!V3D.passing(); return was }, k); await p.keyboard.press('Space'); await p.waitForTimeout(300);
      ok(e && await p.evaluate(() => !document.getElementById('confirm').open && !path.length), 'ระหว่างเดินผ่าน กด Space = เข้า'); }
    // free ground: how near the hero stops
    let worst = 0, n = 0; await stand(8, 9);
    for (let i = 0; i < 24; i++) { const q = await p.evaluate(i => { const a = i * 2.4, r = 70 + i * 8, sx = innerWidth / 2 + Math.cos(a) * r, sy = innerHeight / 2 + Math.sin(a) * r * .6, g = V3DShim.api().groundAt(sx, sy); return document.elementFromPoint(sx, sy)?.id === 'world' && V3D.NAV.ok(...V3D.NAV.cellOf(g.x, g.z)) && !V3D.placeAt(sx, sy) && !TownNPC.hoverAt({ clientX: sx, clientY: sy }) ? { sx, sy, g } : null }, i);
      if (!q) continue; await p.mouse.click(q.sx, q.sy); const r = await after(); if (!r.end) continue; n++; worst = Math.max(worst, Math.hypot(r.end[0] - q.g.x, r.end[1] - q.g.z)); await p.evaluate(() => { path = []; __marks.length = 0 }) }
    ok(n > 6 && worst < .05, `พื้นว่าง ${n} จุด หยุดห่างจากจุดที่คลิกไม่เกิน ${(worst * 100).toFixed(1)} ซม.`);
    // the walk really ends there
    const w = await p.evaluate(() => { const g = V3DShim.api().groundAt(innerWidth / 2 + 120, innerHeight / 2 + 40), c = V3D.NAV.centre(...V3D.NAV.nearestFree(g.x, g.z, 3)), t = { x: c[0] + .17, z: c[1] - .13 }; V3D.walkClick(t); V3D.sim(8); return { d: Math.hypot(V3D.H.x - t.x, V3D.H.z - t.z), left: path.length } });
    ok(!w.left && w.d < .15, `เดินถึงจริง ห่าง ${(w.d * 100).toFixed(0)} ซม.`);
    await p.waitForTimeout(2500); ok(await p.evaluate(() => !V3D.MARK.live() && V3D.MARK.meshes.every(m => !m.visible)), 'รอยเท้าและวงแสงหายไปเอง');
    await p.keyboard.down('Shift'); await p.mouse.move(700, 420); await p.mouse.move(705, 424); await p.waitForTimeout(300); const k = await p.evaluate(() => [GameCursor.kind(), V3D.R.domElement.dataset.agc]); await p.keyboard.up('Shift'); const k2 = await p.evaluate(() => 'agc' in V3D.R.domElement.dataset);
    ok(k[0] !== 'walk' && k[1] === '' && !k2, 'กด Shift ไม่มีเคอร์เซอร์รองเท้า ' + k);
    ok(!p.errs.length, 'เมือง: ไม่มี error ' + p.errs.join(' | '));
  }
  if (ONLY !== 'town') {
    const p = await page('village-place.html?place=market&q=low'); await p.waitForFunction(() => window.Place3D?.room && window.Place3D.fps !== undefined, null, { timeout: 150000 });
    const r = await p.evaluate(() => { let got = null; const m = Place3D.room.mark; Place3D.room.mark = (...a) => { got = a; m(...a) }; for (let a = 0; a < 30; a++) { const t = { u: hero.u + Math.cos(a) * 2.13, v: hero.v + Math.sin(a) * 2.13 }; if (blocked(t.u, t.v)) continue; walkClick(t); const e = path[path.length - 1]; if (e && got) return { d: Math.hypot(e.u - t.u, e.v - t.v), m: Math.hypot(e.u - got[0], e.v - got[1]) } } return null });
    ok(r && r.d < .05 && r.m < .01, 'ในอาคาร: หยุดตรงจุดที่คลิกและมีรอยเท้า ' + JSON.stringify(r)); ok(!p.errs.length, 'ในอาคาร: ไม่มี error ' + p.errs.join(' | '));
    if (SHOTS) { await p.evaluate(() => { const t = { u: hero.u, v: hero.v - 2 }; walkClick(t); }); await p.waitForTimeout(100); await p.screenshot({ path: path.join(SHOTS, 'room.jpg'), type: 'jpeg', quality: 88, timeout: 90000 }) }
  }
  await b.close(); server.close(); console.log(bad ? bad + ' failed' : 'all passed'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1) });
