/* v98.1381 · node tools/e2e-area-explore.cjs — TODO §48.16a: the area maps of destinations / ruins / the deep mine are passed by playing, not by windows.
   Real game → world map → areaExplore: chest / spring / tablet / treasure room are told in a caption (no .wm-modal) · the chest also gives a thing of the land (materials / goods)
   · a lair: walking up stops one cell before it with a warning (the choice = walk in or ↩ out) · ↩ leaves ('left'). */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else fail++; console.log((c ? '✓ ' : '✗ ') + m) };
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
    ok(!!W && await W.evaluate(() => typeof WMArea === 'function'), 'world map up · WMArea');
    const walkTo = (kind) => W.evaluate(async kind => {
      const t = document.querySelector('.wm-area').__t, sp = Object.values(t.spots).find(x => x.kind === kind); if (!sp) return 'no ' + kind;
      const c = t.ctr(sp.c, sp.r), r = t.cv.getBoundingClientRect(); t.cv.dispatchEvent(new MouseEvent('click', { clientX: c.x + r.left, clientY: c.y + r.top, bubbles: true }));
      for (let i = 0; i < 200; i++) { await new Promise(r => setTimeout(r, 100)); if (!document.querySelector('.wm-area') || (!t.busy() && t.pos().c === sp.c && t.pos().r === sp.r)) break; if (!t.busy() && i > 3) { t.cv.dispatchEvent(new MouseEvent('click', { clientX: c.x + r.left, clientY: c.y + r.top, bubbles: true })) } }
      return { modal: !!document.querySelector('.wm-modal-bg'), say: document.querySelector('.wm-area .say.on')?.innerText || '', left: !document.querySelector('.wm-area') };
    }, kind);
    /* 1 · a ruin-type area: no foes, chest + spring + tablet, the treasure room at the end */
    const before = await W.evaluate(() => { const v = WorldState.game().village; return { gold: WorldMap.state().gold, things: Object.values(v.bag || {}).reduce((a, n) => a + n, 0) + Object.values(v.materials || {}).reduce((a, n) => a + n, 0) } });
    await W.evaluate(() => { window.__areaR = null; WMArea({ title: 'ซากทดสอบ', sub: '', biome: 'forest', seed: 4242, dang: .5, foes: ['wolf'], kinds: ['chest', 'spring', 'lore'], prize: { gold: 50, potion: 1 } }).then(r => window.__areaR = r) }); await p.waitForTimeout(800);
    for (const [k, re] of [['chest', /หีบเก่า/], ['spring', /ตาน้ำใส/], ['lore', /ศิลาจารึก/]]) { const r = await walkTo(k); ok(r && !r.modal && re.test(r.say), k + ': told in the caption, no window · ' + JSON.stringify(r)) }
    const after = await W.evaluate(() => { const v = WorldState.game().village; return { gold: WorldMap.state().gold, things: Object.values(v.bag || {}).reduce((a, n) => a + n, 0) + Object.values(v.materials || {}).reduce((a, n) => a + n, 0) } });
    ok(after.gold > before.gold && after.things > before.things, 'the chest gave gold and a thing of the land (materials / goods): ' + JSON.stringify([before, after]));
    const pr = await W.evaluate(async () => { const t = document.querySelector('.wm-area').__t, c = t.ctr(t.lair.c, t.lair.r), r = t.cv.getBoundingClientRect(); for (let n = 0; n < 6 && document.querySelector('.wm-area'); n++) { if (!t.busy()) t.cv.dispatchEvent(new MouseEvent('click', { clientX: c.x + r.left, clientY: c.y + r.top, bubbles: true })); await new Promise(r => setTimeout(r, 1800)) } for (let i = 0; i < 50 && !window.__areaR; i++) await new Promise(r => setTimeout(r, 100)); return { r: window.__areaR, modal: !!document.querySelector('.wm-modal-bg') } });
    ok(pr.r === 'done' && !pr.modal, 'the treasure room ends the area by itself (no "กลับออกไป" button): ' + JSON.stringify(pr));
    /* 2 · a lair: stops one cell before with a warning · ↩ = retreat */
    await W.evaluate(() => { window.__areaR = null; WMArea({ title: 'ถ้ำทดสอบ', sub: '', biome: 'forest', seed: 99, dang: .5, foes: ['wolf'], kinds: [], boss: { foe: 'wolf', name: 'หมาป่าทดสอบ' } }).then(r => window.__areaR = r) }); await p.waitForTimeout(800);
    const lw = await W.evaluate(async () => { const t = document.querySelector('.wm-area').__t, c = t.ctr(t.lair.c, t.lair.r), r = t.cv.getBoundingClientRect(); t.cv.dispatchEvent(new MouseEvent('click', { clientX: c.x + r.left, clientY: c.y + r.top, bubbles: true })); for (let i = 0; i < 200 && (t.busy() || i < 3); i++) await new Promise(r => setTimeout(r, 100)); const ps = t.pos(); return { at: [ps.c, ps.r], lair: [t.lair.c, t.lair.r], say: document.querySelector('.wm-area .say.on')?.innerText || '', modal: !!document.querySelector('.wm-modal-bg'), fight: !!document.querySelector('iframe.on, .wm-battle') } });
    ok(lw.at.join() !== lw.lair.join() && /ลมหายใจ/.test(lw.say) && !lw.modal && !lw.fight, 'walking to the lair stops one cell before it with a warning (no window, no fight yet): ' + JSON.stringify(lw));
    const lv = await W.evaluate(async () => { document.querySelector('.wm-area header button').click(); for (let i = 0; i < 20 && !window.__areaR; i++) await new Promise(r => setTimeout(r, 100)); return window.__areaR });
    ok(lv === 'left', '↩ leaves the area: ' + lv);
    ok(!er.length, 'no page errors' + (er.length ? ': ' + er.slice(0, 2).join(' | ') : ''));
  } catch (e) { ok(false, 'crashed: ' + e.message) } finally { await b.close(); server.close() }
  console.log(pass + ' ok · ' + fail + ' fail'); process.exit(fail ? 1 : 0);
})();
