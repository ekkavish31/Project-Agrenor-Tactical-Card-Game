/* node tools/e2e-town-life.cjs [--only town|event|random|room|preset] [--shots <dir>]
   v98.1651 · the town life tool (town-life.html · js/town-life.js) in a browser, on the real 3D pages:
     town    Fernvale opens · guests come, walk and leave · the town's own people can be sent away · nobody is in two places · another walker · the clock stops and runs · the player's save is not touched
     event   a town of the world map: the event of the day is played to its end · a crossroad's person stands there
     random  "สุ่มฉาก" five times: every set-up opens (rooms are left to "room")
     preset  the ready-made events (js/town-presets.js): the festival stands with its people and things, another town plays it too, a hand-made change ends it · every event composes in its own town
     room    a villager's home and the inn: guests in the room, the way out leads to its door
   Software WebGL, 1-4 minutes a part. Not in tools/run-tests.sh. */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), { chromium } = require('playwright'), ROOT = path.join(__dirname, '..');
const arg = n => (i => i > 0 ? process.argv[i + 1] : null)(process.argv.indexOf(n)), ONLY = arg('--only'), SHOTS = arg('--shots');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
let fails = 0; const ok = (c, t) => { console.log((c ? '✓ ' : '✗ ') + t); if (!c) fails++; return c };
(async () => {
  await new Promise(r => server.listen(0, r)); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const open = async (q, size = { width: 1000, height: 640 }) => { const p = await (await b.newContext({ viewport: size })).newPage(); p.setDefaultTimeout(120000); p.er = []; p.on('pageerror', e => p.er.push(e.message)); await p.goto(`http://localhost:${server.address().port}/town-life.html?${q}`); return p };
  const until = (p, f, a, s = 60) => p.waitForFunction(f, a, { timeout: s * 1000, polling: 250 }).then(() => true, () => false);
  const ready = async (p, s = 180) => { const y = await until(p, () => TownLife.ready() && document.getElementById('busy').hidden, null, s); if (y) await p.evaluate(() => TownLife.win().V3D?.lite(true)); return y };   // lite: the models are hidden, people and rules are the same
  const shot = (p, n) => SHOTS && p.screenshot({ path: path.join(SHOTS, n + '.png'), timeout: 120000 });
  const guests = p => p.evaluate(() => TownLife.win().TownNPC.list().filter(n => n.guest)), errors = async (p, t) => { const e = [...p.er, ...await p.evaluate(() => TownLife.errors())]; ok(!e.length, t + ': no script errors' + (e.length ? ' · ' + e.slice(0, 3).join(' | ') : '')) };
  const part = { async town() {
    const p = await open('n=3&walker=may&mode=stay');
    if (!ok(await ready(p), 'town: Fernvale opens')) return; ok(await until(p, () => TownLife.win().TownNPC.list().filter(n => n.guest).length === 3), 'town: 3 guests from the link');
    ok(!(await p.evaluate(() => TownLife.win().TownNPC.list().some(n => n.id === 'may'))), 'town: May walks as the walker and is not there twice');
    await p.selectOption('#who', 'women'); await p.click('#spawn [data-n="5"]'); let g = await guests(p); ok(g.length === 8 && g.slice(3).every(n => /หญิง/.test(n.name)), 'town: 5 women more');
    await p.selectOption('#who', 'gus'); await p.click('#spawn [data-n="1"]'); ok(await p.evaluate(() => { const L = TownLife.win().TownNPC.list(); return !L.some(n => n.id === 'gus') && L.some(n => n.guest && n.name === 'กัส') }), 'town: Gus comes as a guest, his own self is away');
    g = await guests(p); ok(await until(p, was => TownLife.win().TownNPC.list().filter(n => n.guest).filter((n, i) => Math.hypot(n.u - was[i].u, n.v - was[i].v) > .5).length >= 3, g), 'town: the guests walk');
    await p.uncheck('#own'); ok(await p.evaluate(() => TownLife.win().TownNPC.list().every(n => n.guest)), 'town: its own people are away'); await p.check('#own'); ok(await p.evaluate(() => TownLife.win().TownNPC.list().length > 30), 'town: and back');
    await p.click('#guests button'); ok((await guests(p)).length === 8, 'town: one guest taken out'); await p.click('#clear'); ok(!(await guests(p)).length, 'town: all taken out');
    await p.selectOption('#speed', '0'); const min = () => p.evaluate(() => GameHost.game().minutes); let m = await min(); await p.waitForTimeout(3000); ok(await min() === m, 'town: the clock stands'); await p.selectOption('#speed', '60'); ok(await until(p, x => GameHost.game().minutes > x + 5, m), 'town: the clock runs fast');
    await p.selectOption('#walker', 'male'); await p.click('#mode [data-m="auto"]'); const at = await p.evaluate(() => ({ x: TownLife.win().V3D.H.x, z: TownLife.win().V3D.H.z })); ok(await until(p, a => Math.hypot(TownLife.win().V3D.H.x - a.x, TownLife.win().V3D.H.z - a.z) > 2, at), 'town: the walker walks by himself');
    const real = await p.context().newPage(); await real.goto(p.url().replace(/town-life.*/, 'css/town-life.css')); const kept = await real.evaluate(() => Object.keys(localStorage)); ok(!kept.length, 'town: nothing was written to the real storage' + (kept.length ? ' · ' + kept : '')); await errors(p, 'town');
  }, async event() {
    const p = await open('town=thornwatch&event=day:collect&mode=auto'); if (!ok(await ready(p), 'event: Thornwatch opens')) return;
    ok(await until(p, () => TownLife.win().TownQuest.objects().length === 1), 'event: the box stands in the town'); ok(await until(p, () => TownLife.event()?.done, null, 90), 'event: the walker goes there and it is done'); await p.click('#replay'); ok(await p.evaluate(() => !TownLife.event().done), 'event: again');
    for (const k of ['thief', 'patrol', 'games', 'caravan']) { await p.selectOption('#event', 'day:' + k); ok(await until(p, n => TownLife.win().TownQuest.objects().length === n, { patrol: 3 }[k] || 1, 20), 'event: ' + k) }
    const ids = await p.evaluate(() => [...document.querySelectorAll('#event option')].map(o => o.value).filter(v => /^story/.test(v))); let bad = []; for (const id of ids) { await p.selectOption('#event', id); if (!await p.evaluate(() => TownLife.win().TownNPC.list().filter(n => n.id === 'event').length === 1 && document.querySelector('#about p').textContent.length > 20)) bad.push(id) } ok(ids.length > 5 && !bad.length, `event: ${ids.length} crossroads, their person is there` + (bad.length ? ' · not: ' + bad : ''));
    await p.selectOption('#event', ''); ok(await p.evaluate(() => document.getElementById('about').hidden && !TownLife.win().TownNPC.list().some(n => n.id === 'event')), 'event: none'); await shot(p, 'event'); await errors(p, 'event');
  }, async random() {
    const p = await open('mode=stay'); if (!ok(await ready(p), 'random: opens')) return;
    for (let i = 0; i < 5; i++) { for (let k = 0; k < 20; k++) { await p.click('#random'); if (!await p.evaluate(() => TownLife.S.spot.startsWith('in:'))) break } const s = await p.evaluate(() => ({ ...TownLife.S, guests: TownLife.S.guests.length })); const up = await ready(p) && await until(p, n => TownLife.win().TownNPC.list()?.filter(x => x.guest && x.id !== 'event').length === n, s.guests, 30); ok(up, 'random: ' + JSON.stringify(s)) } await errors(p, 'random');
  }, async room() {
    const p = await open('spot=in:npc11&n=4&time=600', { width: 640, height: 420 }); if (!ok(await ready(p, 280), 'room: the home of Gus opens')) return;
    const list = () => p.evaluate(() => TownLife.win().PlacePeople.actors().map(a => ({ id: a.p.id, guest: !!a.guest, u: a.u, v: a.v }))); let L = await list(); ok(L.filter(a => a.guest).length === 4, 'room: 4 guests are in');
    await p.click('#spawn [data-n="1"]'); ok((await list()).filter(a => a.guest).length === 5, 'room: one more'); await p.uncheck('#own'); ok(await until(p, () => TownLife.win().PlacePeople.actors().every(a => a.guest), null, 40), 'room: only the guests'); await p.check('#own');
    const h = await p.evaluate(() => TownLife.win().Place25D.getHero()); ok(await until(p, a => { const n = TownLife.win().Place25D.getHero(); return Math.hypot(n.u - a.u, n.v - a.v) > .4 }, h, 60), 'room: the walker walks'); await shot(p, 'room'); await errors(p, 'room');
    await p.evaluate(() => TownLife.win().eval("send('leave')")); ok(await until(p, () => TownLife.S.spot === 'p:npc11') && await ready(p), 'room: out to its door');
  }, async preset() {
    const p = await open('preset=festival'); const up = async n => await until(p, n => TownLife.S.preset === n && TownLife.S.guests.length > 5 && new RegExp(TownPresets.LIST[n].name).test(document.getElementById('note').textContent) && !/กำลัง/.test(document.getElementById('note').textContent), n, 200), here = () => p.evaluate(() => ({ people: TownLife.win().TownNPC?.list().filter(n => n.guest).length, own: TownLife.win().TownNPC?.list().filter(n => !n.guest).length, things: TownLife.win().V3D?.staged(), town: TownLife.S.town }));
    if (!ok(await up('festival'), 'preset: the festival opens from its link')) return; await p.evaluate(() => TownLife.win().V3D.lite(true)); let h = await here(); ok(h.people >= 15 && h.things >= 6 && !h.own, 'preset: its people and things, nobody else ' + JSON.stringify(h));
    const a = await guests(p); ok(await until(p, a => TownLife.win().TownNPC.list().filter(n => n.guest).filter((n, i) => Math.hypot(n.u - a[i].u, n.v - a[i].v) > .05).length >= 5, a, 60), 'preset: the dancers go round');
    for (const id of await p.evaluate(() => Object.keys(TownPresets.LIST).filter(k => !['festival', 'tavern'].includes(k)))) { await p.click(`#presets [data-p="${id}"]`); const y = await up(id); await p.evaluate(() => TownLife.win().V3D?.lite(true)); h = await here(); ok(y && h.people >= 6, `preset: ${id} ` + JSON.stringify(h)) }
    await p.selectOption('#town', 'brookmere'); ok(await until(p, () => TownLife.S.town === 'brookmere' && TownLife.S.preset === 'patrol' && TownLife.S.guests.length === 6 && TownLife.ready() && document.getElementById('busy').hidden, null, 200), 'preset: the same event in another town');
    await p.click('#clear'); ok(await until(p, () => !TownLife.S.preset && !TownLife.win().V3D.staged() && !TownLife.win().TownNPC.list().some(n => n.guest), null, 30), 'preset: all taken away'); await errors(p, 'preset');
  } };
  for (const k of ONLY ? [ONLY] : Object.keys(part)) try { await part[k]() } catch (e) { ok(false, k + ': ' + e.message.split('\n')[0]) }
  await b.close(); server.close(); console.log(fails ? fails + ' failed' : 'PASS town life'); process.exit(fails ? 1 : 0);
})();
