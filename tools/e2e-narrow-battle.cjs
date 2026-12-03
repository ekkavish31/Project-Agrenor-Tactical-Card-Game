/* v98.1393 · node tools/e2e-narrow-battle.cjs — TODO §33 "สนามรบจอแคบ": on phone landscape sizes the battle HUD leaves the field visible.
   Real battle page (sandbox, full hand) at 844×390 · 667×375 · 932×430: the action bar is a single icon row ≤ 80 px tall and sits above the hand · the status panel ≤ 140 px · the compass does not touch the hand · the covered share of the field stays under 35 % (was 54–56 %)
   — and at 1280×800 nothing changed (labels still shown, status panel still full). */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; const f = path.join(ROOT, p); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else fail++; console.log((c ? '✓ ' : '✗ ') + m) };
(async () => {
  await new Promise(r => server.listen(0, r)); const BASE = 'http://localhost:' + server.address().port + '/';
  const { chromium } = require('playwright'), b = await chromium.launch(), er = [];
  try {
    for (const [w, h] of [[844, 390], [667, 375], [932, 430], [1280, 800]]) {
      const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => er.push(e.message));
      await p.goto(BASE + 'battle-field.html?battle=1&embed=1&sandbox=1&dbg=1&warm=1&cine=0&r=7&night=0&noflee=1&biome=grass&seed=5&ms=dummy*3', { waitUntil: 'load' }); await p.waitForFunction(() => window.__SANDBOX, null, { timeout: 90000 }); await p.waitForTimeout(3000);
      await p.evaluate(() => { const S = window.__SANDBOX; for (const id of ['walk', 'run', 'step', 'dash']) S.giveCard(id, 'hand'); for (const id of ['attack', 'guard', 'skill', 'spell', 'push', 'rest']) S.giveCard(id, 'hand') }); await p.waitForTimeout(1500);
      const r = await p.evaluate(() => { const q = s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, b: r.bottom, r: r.right } }, lab = [...document.querySelectorAll('#fbActions .fb-control-label')].filter(l => l.offsetParent && l.getBoundingClientRect().width > 0).length;
        const cover = ['#fbActions', '#fbHud', '#fbDuel', '#fieldCompass'].map(q).filter(Boolean).reduce((a, r) => a + r.w * r.h, 0) / (innerWidth * (innerHeight - 100)); return { hud: q('#fbHud'), act: q('#fbActions'), cmp: q('#fieldCompass'), hand: q('#fbHand'), labels: lab, cover, cards: document.querySelectorAll('#fbHand .fb-card').length } });
      if (h <= 480) {
        ok(r.cards >= 8, w + '×' + h + ' · the hand is full (' + r.cards + ' cards)'); ok(r.act.h <= 80, w + '×' + h + ' · action bar is one icon row (' + Math.round(r.act.h) + ' px)'); ok(r.act.b <= r.hand.y + 4, w + '×' + h + ' · action bar sits above the hand'); ok(r.labels <= 1, w + '×' + h + ' · only the end-turn word is shown (' + r.labels + ')');
        ok(r.hud.h <= 140, w + '×' + h + ' · status panel is compact (' + Math.round(r.hud.h) + ' px)'); ok(r.cmp.b <= r.hand.y + 4, w + '×' + h + ' · compass does not cover the hand'); ok(r.cover < .35, w + '×' + h + ' · panels cover ' + Math.round(r.cover * 100) + ' % of the field (< 35 % · before this change: 54–56 %)');
      } else { ok(r.labels >= 4, w + '×' + h + ' · desktop keeps every button label (' + r.labels + ')'); ok(r.hud.h >= 150, w + '×' + h + ' · desktop status panel unchanged (' + Math.round(r.hud.h) + ' px)'); ok(r.act.h > 90, w + '×' + h + ' · desktop action bar unchanged (' + Math.round(r.act.h) + ' px)') }
      await p.close() }
    ok(!er.length, 'no page errors' + (er.length ? ': ' + er.slice(0, 2).join(' | ') : ''));
  } catch (e) { ok(false, 'crashed: ' + e.message) } finally { await b.close(); server.close() }
  console.log(pass + ' ok · ' + fail + ' fail'); process.exit(fail ? 1 : 0);
})();
