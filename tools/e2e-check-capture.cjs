/* node tools/e2e-check-capture.cjs [--only town|room|battle] [--shots <dir>]
   v98.1653 · "ถ่ายภาพนิ่ง" and "ถ่ายวิดีโอ" of the owner's test room (js/check-capture.js) in town-life.html (street, room) and battle-check.html (a move, the table of poses):
   a file is really saved, it can be opened again, it is not one flat colour and the video moves. Software WebGL, 1-5 minutes a part. Not in tools/run-tests.sh. */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), { chromium } = require('playwright'), ROOT = path.join(__dirname, '..');
const arg = n => (i => i > 0 ? process.argv[i + 1] : null)(process.argv.indexOf(n)), ONLY = arg('--only'), SHOTS = arg('--shots');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
let fails = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) fails++; return c };
/* the saved file opened again in the page → size, how much the picture varies, how much the video changes */
const look = () => (async () => {
  const L = CheckCapture.last, url = URL.createObjectURL(L.blob), c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); c.width = 160; c.height = 100;
  const read = s => { g.drawImage(s, 0, 0, 160, 100); return g.getImageData(0, 0, 160, 100).data }, vary = d => { let n = 0, a = 0, b = 0; for (let i = 0; i < d.length; i += 4) { n++; a += d[i]; b += d[i] * d[i] } return Math.sqrt(b / n - (a / n) ** 2) };
  if (/image/.test(L.type)) { const im = new Image(); im.src = url; await im.decode(); return { name: L.name, w: im.naturalWidth, h: im.naturalHeight, vary: vary(read(im)) } }
  const v = document.createElement('video'); v.muted = true; v.src = url; await new Promise((y, n) => { v.onloadeddata = y; v.onerror = () => n(Error('cannot be played')) }); let a = null, diff = 0; const end = new Promise(y => { v.onended = y; setTimeout(y, 60000) }); let over = false; end.then(() => { over = true }); await v.play();
  while (!over) { await new Promise(r => setTimeout(r, 200)); const d = read(v); if (!a) { a = d.slice(); continue } let s = 0; for (let i = 0; i < d.length; i += 4) s += Math.abs(d[i] - a[i]); diff = Math.max(diff, s / (d.length / 4)) } return { name: L.name, w: v.videoWidth, h: v.videoHeight, secs: v.currentTime, vary: vary(a), diff };
})();
(async () => {
  await new Promise(r => server.listen(0, r)); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const open = async (url, size) => { const p = await (await b.newContext({ viewport: size, acceptDownloads: true })).newPage(); p.setDefaultTimeout(280000); p.er = []; p.on('pageerror', e => p.er.push(e.message)); await p.goto(`http://localhost:${server.address().port}/${url}`); return p };
  const file = async (p, act, n) => { const [d] = await Promise.all([p.waitForEvent('download'), act()]); if (SHOTS) await d.saveAs(path.join(SHOTS, n + path.extname(d.suggestedFilename()))); return p.evaluate(look) };
  const still = async (p, n) => { const r = await file(p, () => p.click('#still'), n + '-still'); ok(/\.png$/.test(r.name) && r.w > 300 && r.vary > 8, n + ': still picture ' + JSON.stringify(r)); return r };
  const live = async (p, n, secs) => { const r = await file(p, async () => { await p.click('#film'); ok(await p.evaluate(() => /หยุดถ่าย/.test(document.getElementById('film').textContent)), n + ': the button counts'); await p.waitForTimeout(secs * 1000); if (SHOTS) await p.screenshot({ path: path.join(SHOTS, n + '-page.png'), timeout: 120000 }); await p.click('#film') }, n + '-film'); ok(/\.(webm|mp4)$/.test(r.name) && r.w > 300 && r.vary > 8 && r.diff > .3, n + ': video ' + JSON.stringify(r)); ok(await p.evaluate(() => document.getElementById('film').textContent === 'ถ่ายวิดีโอ' && !CheckCapture.on()), n + ': the button is itself again') };
  const part = { async town() {
    const p = await open('town-life.html?n=6&walker=male&mode=auto', { width: 900, height: 560 }); await p.click('#still'); ok(await p.evaluate(() => /รอฉาก/.test(document.getElementById('note').textContent)), 'town: too early is told, nothing is saved');
    await p.waitForFunction(() => TownLife.ready() && document.getElementById('busy').hidden); await p.waitForTimeout(8000); const r = await still(p, 'town'), size = await p.evaluate(() => { const c = TownLife.win().document.getElementById('world'); return [c.width, c.height] }); ok(r.w === size[0] && r.h === size[1], 'town: as sharp as the screen'); await live(p, 'town', 12); ok(!p.er.length, 'town: no errors ' + p.er.slice(0, 2));
  }, async room() {
    const p = await open('town-life.html?spot=in:npc11&n=4&time=600', { width: 760, height: 460 }); await p.waitForFunction(() => TownLife.ready() && document.getElementById('busy').hidden); await p.waitForTimeout(5000); await still(p, 'room'); await live(p, 'room', 12); ok(!p.er.length, 'room: no errors ' + p.er.slice(0, 2));
  }, async battle() {
    const p = await open('battle-check.html?plain=1&tab=skill', { width: 1300, height: 800 }); const idle = () => p.waitForFunction(() => window.BattleCheck?.ready && !document.getElementById('busy').classList.contains('on') && BattleCheck.state.item); await idle(); await still(p, 'battle');
    const r = await file(p, () => p.click('#film'), 'battle-film'), want = await p.evaluate(() => BattleCheck.state.frames.length * .04); ok(r.w === 960 && r.diff > .3 && Math.abs(r.secs - want) < 1.5, `battle: video of the whole move, ${want.toFixed(1)} s ` + JSON.stringify(r));
    await p.evaluate(() => { BattleCheck.tab('pose'); BattleCheck.pick('lead:hero') }); await p.waitForTimeout(500); await idle(); const t = await still(p, 'battle-table'); ok(t.w > 2000 && t.h > 1000, 'battle: the whole table'); await p.click('#film'); ok(await p.evaluate(() => !CheckCapture.on()), 'battle: no video of a table'); if (SHOTS) await p.screenshot({ path: path.join(SHOTS, 'battle-page.png') }); ok(!p.er.length, 'battle: no errors ' + p.er.slice(0, 2));
  } };
  for (const k of ONLY ? [ONLY] : Object.keys(part)) try { await part[k]() } catch (e) { ok(false, k + ': ' + e.message.split('\n')[0]) }
  await b.close(); server.close(); console.log(fails ? fails + ' failed' : 'PASS check capture'); process.exit(fails ? 1 : 0);
})();
