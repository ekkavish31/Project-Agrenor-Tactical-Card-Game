/* v98.1391 · node tools/e2e-guild-contract.cjs — TODO §48.16e: the guild contract is played, not clicked.
   1 (node, no browser) walking to the officer's desk with a FINISHED contract pays it at once — no window, a floating message · an unfinished one is not paid
   4 roadside places (§48.16c): tower / shrine done by arriving, hamlet news printed in its card
   3 a SHUT gate (the great cities before the prologue ends · TODO §48.16f) is told in the caption and the token steps back — no window
   2 (real game → world map) an open contract puts a pale-blue ◆ over the nearest known hunting ground · a finished one over the home village · no page errors
   SHOT=/path.png saves the world-map picture of the finished-contract state. */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else fail++; console.log((c ? '✓ ' : '✗ ') + m) };
/* ---- 1 · the desk logic (no browser) ---- */
{
  const S = { gold: 0, kills: 0 }, toasts = [];
  globalThis.VillageLife = { save: () => S, writeSave: () => { } }; globalThis.toast = m => toasts.push(m); globalThis.document = undefined;
  const GD = require('../js/guild-desk.js'); GD.take(S, 0); const a = S.guild.active, n = a.n;
  S.kills = a.base + n - 1; const pr = GD.progress(S);
  ok(pr && !pr.done && pr.k === n - 1 && S.gold === 0, 'one kill short: progress ' + (n - 1) + '/' + n + ', not done, nothing paid (the window for looking / giving up needs a browser)');
  S.kills = a.base + n; GD.openContracts();
  ok(!S.guild.active && S.gold > 0, 'finished: handed in just by reaching the desk · gold ' + S.gold);
  ok(toasts.length === 1 && /ส่งงานกิลด์/.test(toasts[0]), 'a floating message, no window: ' + (toasts[0] || '').slice(0, 60));
  ok(GD.progress(S) === null, 'progress() is null again when there is no open contract');
}
/* ---- 2 · the world map ---- */
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
(async () => {
  await new Promise(r => server.listen(0, r)); const BASE = 'http://localhost:' + server.address().port + '/';
  const { chromium } = require('playwright'), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1440, height: 800 } }), er = [];
  p.on('pageerror', e => er.push(e.message));
  try {
    await p.goto(BASE + 'index.html?skipTitle=1'); await p.waitForTimeout(10000);
    await p.evaluate(() => { s.village.story = Object.assign(s.village.story || {}, { mode: 'done', closed: false }); save() });
    await p.reload(); await p.waitForTimeout(10000);
    await p.evaluate(() => VillageTown.resumeWorld()); await p.waitForTimeout(9000);
    const W = p.frames().find(f => /world-map\.html/.test(f.url()));
    ok(!!W && await W.evaluate(() => !!window.WorldMap?.state), 'world map up');
    for (let i = 0; i < 8; i++) { await p.evaluate(() => [...document.querySelectorAll('button')].find(b => /เก็บเข้าสมุดผนึก/.test(b.innerText) && b.offsetParent)?.click()); await p.waitForTimeout(700) }   /* the new-card reveal covers the map on a fresh save */
    for (const [name, kills] of [['open (hunting ◆)', 0], ['finished (home ◆)', 99]]) {
      await W.evaluate(k => { const S = WorldMap.state(); S.kills = 0; S.guild = { day: 1, taken: true, offers: [], active: { label: 'ทดสอบ', n: 3, reward: 30, base: 0 } }; S.kills = k }, kills);
      await p.waitForTimeout(1500);
      if (kills === 99 && process.env.SHOT) await p.screenshot({ path: process.env.SHOT });
      ok(!er.length, 'contract ' + name + ': drawn without a page error' + (er.length ? ' · ' + er[0] : ''));
    }
    /* 3 · a shut gate is only told in the caption (TODO §48.16f) and the token steps back — no window */
    const gate = await W.evaluate(async () => {
      const S = WorldMap.state(), v = WorldState.game().village, old = v.story?.mode;
      v.story = Object.assign(v.story || {}, { mode: 'active' });   /* the prologue is not over → the great cities are shut */
      const here = { c: S.pos.c, r: S.pos.r }, prev = { c: here.c + 1, r: here.r }; S.prev = { ...prev };
      await WMTown({ town: 'lakenhold', name: 'ทดสอบ', id: 'town:lakenhold' });
      await new Promise(r => setTimeout(r, 300)); v.story.mode = old || 'done'; const out = { modal: !!document.querySelector('.wm-modal-bg'), say: document.querySelector('.wm-say.on')?.innerText || '', back: S.pos.c === prev.c && S.pos.r === prev.r };
      S.pos = here; return out;
    });
    if (gate.skip) console.log('· skipped: ' + gate.skip); else { ok(!gate.modal && /นครหลวงปิดรับคนนอก/.test(gate.say), 'shut capital gate: told in the caption, no window'); ok(gate.back, 'the token stepped back to the hex it came from') }
    /* 4 · roadside places (TODO §48.16c): the tower is climbed and the shrine lit on arrival (caption, no window) · the hamlet card carries the news itself (no "ฟังข่าว" button) */
    for (const [type, re, label] of [['tower', /ปีนบันไดหิน/, 'tower'], ['shrine', /จุดเทียนอธิษฐาน/, 'shrine']]) {
      const x = await W.evaluate(async type => { WorldMap.state().lmk = {}; const r = await WMLandmark(type); await new Promise(r => setTimeout(r, 200)); return { r, modal: !!document.querySelector('.wm-modal-bg'), say: document.querySelector('.wm-say.on')?.innerText || '' } }, type);
      ok(!x.modal && re.test(x.say), label + ': done by arriving, told in the caption (no window) · ' + x.say.replace(/\n/g, ' ').slice(0, 60));
    }
    W.evaluate(() => { WorldMap.state().lmk = {}; WMLandmark('hamlet') }); await p.waitForTimeout(600);
    const ham = await W.evaluate(() => ({ text: document.querySelector('.wm-modal')?.innerText || '', btns: [...document.querySelectorAll('.wm-modal button')].map(b => b.innerText.trim()) }));
    ok(/ข่าวจากกองคาราวาน/.test(ham.text) && !ham.btns.some(b => /ฟังข่าว/.test(b)) && ham.btns.some(b => /พักค้างคืน/.test(b)), 'hamlet: the news is in the card, buttons left = sleep · buy · move on: ' + ham.btns.join(' | '));
    /* v98.1715 · the stop is a caravan camp now: buying and sleeping still work */
    const use = async (re, set) => { await W.evaluate(set => Object.assign(WorldMap.state(), set), set); await W.evaluate(re => [...document.querySelectorAll('.wm-modal button')].find(b => new RegExp(re).test(b.innerText))?.click(), re); await p.waitForTimeout(600); return W.evaluate(() => { const S = WorldMap.state(); return { gold: S.gold, food: S.food, hp: S.hp, maxHp: S.maxHp } }) };
    await W.evaluate(() => [...document.querySelectorAll('.wm-modal button')].pop()?.click()); await p.waitForTimeout(300); await W.evaluate(() => { WorldMap.state().gold = 100; WMLandmark('hamlet') }); await p.waitForTimeout(600);
    const bought = await use('ซื้อเสบียง', { gold: 100, food: 3 }), slept = await use('พักค้างคืน', { gold: 100, hp: 1 });
    ok(bought.gold === 86 && bought.food === 5, 'caravan camp: 2 food for 14 gold · ' + JSON.stringify(bought)); ok(slept.gold === 92 && slept.hp === slept.maxHp, 'caravan camp: a night for 8 gold, health full · ' + JSON.stringify(slept));
    await W.evaluate(() => [...document.querySelectorAll('.wm-modal button')].pop()?.click());
    ok(!er.length, 'no page errors' + (er.length ? ': ' + er[0] : ''));
  } catch (e) { ok(false, 'crashed: ' + e.message) } finally { await b.close(); server.close() }
  console.log(pass + ' ok · ' + fail + ' fail'); process.exit(fail ? 1 : 0);
})();
