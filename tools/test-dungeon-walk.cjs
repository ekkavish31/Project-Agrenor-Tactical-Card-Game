/* v98.1724 · node tools/test-dungeon-walk.cjs — เดินในห้องดันเจียนแล้วสู้ในห้องเดิม (js/dungeon-walk.js · dungeon-trial.html) บนเบราว์เซอร์จริง พื้นเปล่าไม่มีภาพ 3D
   NODE_PATH=$(npm root -g) · ต้องมี assets/ · การเดินถูกเร่งด้วย DungeonWalk.step จึงไม่ขึ้นกับความเร็วเครื่อง · แต่ละห้องเปิดพร้อมกัน */
'use strict';
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(b) }) });
let bad = 0; const ok = (c, name, more = '') => { if (!c) bad++; console.log(c ? '✓' : '✗', name, more) };
(async () => {
  await new Promise(r => server.listen(0, r)); const b = await chromium.launch();
  await Promise.all([mouth(b), hall(b), lair(b)]); await b.close(); server.close(); console.log(bad ? bad + ' failed' : 'PASS'); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1) });
async function open(b, room, more = '') {
  const p = await b.newPage({ viewport: { width: 1000, height: 600 }, deviceScaleFactor: .5 }); p.on('pageerror', e => ok(false, 'page error', e.message));
  await p.goto(`http://localhost:${server.address().port}/dungeon-trial.html?go=1&dbg=1&room=${room}${more}`);
  await p.waitForFunction(() => document.getElementById('cover').classList.contains('off'), null, { timeout: 60000 }); return p;
}
const frame = p => p.frames().find(f => /battle-field/.test(f.url())), ev = (p, fn, a) => frame(p).evaluate(fn, a);
/* walks to a cell (or as far as the walk lets it) and tells where everybody is */
const walk = (p, u, v) => ev(p, ([u, v]) => { const W = DungeonWalk; W.click({ u, v }, { u: u + .5, v: v + .5 }); let off = 0; const open = q => (TownBattle.cells().get(Math.floor(q.vu) + ',' + Math.floor(q.vv)) || 'blocked') !== 'blocked';
  for (let i = 0; i < 1500 && W.walking && !W.debug().left && (W.debug().way.length || i < 2); i++) { W.step(.05); if (!TownBattle.units().filter(q => q.side === 'hero').every(open)) off++ } W.step(.05); const h = TownBattle.hero(); return { u: h.u, v: h.v, off, ...W.debug(), units: TownBattle.units().map(q => ({ u: q.u, v: q.v, side: q.side })) } }, [u, v]);
const fighting = s => { const k = s.units.map(q => q.u + ',' + q.v); return !s.walking && s.units.some(q => q.side === 'monster') && new Set(k).size === k.length };
const win = p => ev(p, () => { for (const u of TownBattle.units()) if (u.side === 'monster') u.hp = 0; TownBattle.units().find(u => u.key === 'bram').hp = 0; TownBattle.state().outcome = 'win'; DungeonWalk.fought('win'); return { ...DungeonWalk.debug(), run: DungeonWalk.run, bram: TownBattle.units().find(u => u.key === 'bram').hp, foes: TownBattle.units().filter(u => u.side === 'monster').length } });
async function mouth(b) {
  const p = await open(b, 0, '&sure=1'); ok(await ev(p, () => DungeonWalk.walking && !TownBattle.units().some(u => u.side === 'monster')), 'mouth: opens walking, no foe in sight');
  ok(await ev(p, () => getComputedStyle(document.querySelector('#fbHand')).display === 'none'), 'mouth: no cards while walking');
  const at = (await ev(p, () => DungeonWalk.debug())).at; let s, told = [], hit = null;
  for (const [u, v] of [[-3, 3], [-6, 1], [-3, -3], [0, -5], [-3, -3], [2, 2]]) { s = await walk(p, u, v); told.push(s.told); ok(!s.off, 'mouth: nobody walks through rock ' + u + ',' + v); if (!s.walking) { hit = s; break } }
  ok(hit && fighting(hit), 'mouth: the pack comes, everybody on an own cell', JSON.stringify(hit?.units)); ok(hit?.told === 2, 'mouth: both warnings came first'); ok(hit && hit.steps >= at && hit.steps < at + .5, 'mouth: at the planned step');
  const w = await win(p); ok(w.walking && !w.foes && w.run.fights === 1 && w.run.done.includes(0), 'mouth: after the win the walk goes on in the same room'); ok(w.bram === 14, 'mouth: a fallen friend stands up with a quarter', w.bram);
  s = await walk(p, 5, -3); ok((await ev(p, () => DungeonWalk.run.gold)) === 24, 'mouth: the chest gives its gold once'); s = await walk(p, 0, -6); ok(s.left, 'mouth: the cave door opens');
  await p.waitForFunction(() => __TRIAL.state().room === 1); const t = await p.evaluate(() => __TRIAL.state()); ok(t.run.gold === 24 && t.run.fights === 1 && t.party.find(x => x.key === 'bram').hp === 14, 'the next room keeps gold, fights and wounds'); await p.close();
}
async function hall(b) {
  const p = await open(b, 1); await ev(p, () => { TownBattle.hero().hp = 30 });
  await ev(p, () => { DungeonWalk.quiet() }); let s = await walk(p, -4, 6); ok((await ev(p, () => TownBattle.hero().hp)) === 54, 'hall: the camp fire heals 30%', JSON.stringify(s.units[0])); await walk(p, -2, 5); await walk(p, -4, 6); ok((await ev(p, () => TownBattle.hero().hp)) === 54, 'hall: only once');
  s = await walk(p, 1, -3); ok(s.u === 1 && s.v === -3 && !s.off, 'hall: the west passage joins the east cave'); s = await walk(p, 0, 7); ok(s.left, 'hall: the way back works');
  await p.waitForFunction(() => __TRIAL.state().room === 0 && document.getElementById('cover').classList.contains('off'), null, { timeout: 60000 }); const h = await ev(p, () => [TownBattle.hero().u, TownBattle.hero().v]); ok(h[1] < -3, 'hall → mouth: comes out at the cave door', h.join()); await p.close();
}
async function lair(b) {
  const p = await open(b, 2); ok(await ev(p, () => TownBattle.units().some(u => u.boss)), 'lair: the leader is seen from the door'); let s = await walk(p, 0, 5); ok(s.walking && s.told === 1, 'lair: warned before it wakes');
  s = await walk(p, 0, 0); ok(fighting(s), 'lair: walking on wakes the pack'); ok(await ev(p, () => !TownBattle.state().flee), 'lair: no way to flee'); const w = await win(p); ok(w.walking && w.run.fights === 0, 'lair: the boss does not count as a wayside fight');
  s = await walk(p, -4, -5); ok((await ev(p, () => DungeonWalk.run.gold)) === 60, 'lair: the chest opens after the fight', s.u + ',' + s.v); s = await walk(p, 0, 7); await p.waitForFunction(() => /ล้มจ่าฝูง/.test(document.getElementById('page').innerText)); ok(s.left, 'lair: straight out of the cave, with the summary'); await p.close();
  const q = await open(b, 2); await walk(q, 0, 0); await ev(q, () => DungeonWalk.fought('lose')); await q.waitForFunction(() => /ทีมล้ม/.test(document.getElementById('page').innerText)); ok(await q.evaluate(() => !localStorage.getItem('projectA.battleSnap')), 'a lost fight ends the visit and leaves no saved fight behind'); await q.close();
}
