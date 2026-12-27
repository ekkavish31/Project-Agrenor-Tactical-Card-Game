/* v98.1708 · node tools/e2e-hand-hover.cjs — pointing at the battle hand is steady and every click lands.
   Real battle page (sandbox) at 1600×900: a still pointer opens the full card once · a sweep over the row opens each card once, in order, both ways · leaving the row closes it · a click anywhere on a card reaches it, and a played card really leaves the hand. */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else fail++; console.log((c ? '✓ ' : '✗ ') + m) };
(async () => {
  await new Promise(r => server.listen(0, r)); const { chromium } = require('playwright'), b = await chromium.launch(), er = [];
  try {
    const p = await b.newPage({ viewport: { width: 1600, height: 900 } }); p.on('pageerror', e => er.push(e.message));
    await p.goto('http://localhost:' + server.address().port + '/battle-field.html?battle=1&embed=1&sandbox=1&dbg=1&warm=1&cine=0&r=7&night=0&noflee=1&biome=grass&seed=5&ms=dummy*3', { waitUntil: 'load' });
    await p.waitForFunction(() => window.__SANDBOX, null, { timeout: 90000 }); await p.waitForTimeout(2500);
    await p.evaluate(() => { for (const id of ['walk', 'run', 'attack', 'guard', 'rest']) window.__SANDBOX.giveCard(id, 'hand') }); await p.waitForTimeout(1200);
    const cards = await p.evaluate(() => {
      window.__opened = []; new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(e => { if (e.classList?.contains('fb-show')) __opened.push(document.querySelector('#fbHand .bl-on')?.dataset.uid) }))).observe(document.body, { childList: true });
      return [...document.querySelectorAll('#fbHand .fb-card:not(.bl-dup)')].map(c => { const r = c.getBoundingClientRect(); return { uid: c.dataset.uid, id: c.dataset.id, x: r.left, w: r.width, y: r.top, h: r.height } }) });
    const opened = () => p.evaluate(() => __opened.splice(0)), away = async () => { await p.mouse.move(800, 150); await p.waitForTimeout(60) }, uids = cards.map(c => c.uid), y = cards[0].y + 60, end = cards.at(-1);
    await p.mouse.move(cards[2].x + 40, y); await p.waitForTimeout(1200); let o = await opened(); ok(o.length === 1, 'a still pointer opens the card once (' + o.length + ')');
    const over = []; for (const c of cards) { await away(); await p.mouse.move(c.x + 40, y); await p.waitForTimeout(250); if (await p.evaluate(() => { const f = document.querySelector('.fb-show .face').getBoundingClientRect(), on = document.querySelector('#fbHand .bl-on'); const all = [...document.querySelectorAll('#fbHand .fb-card:not(.bl-dup)')]; return all.slice(all.indexOf(on) + 1).some(e => e.getBoundingClientRect().left < f.right - 2) })) over.push(c.id) }
    ok(!over.length, 'the cards after the full card move aside, walk cards too' + (over.length ? ': ' + over.join() : ''));
    await away(); ok(await p.evaluate(() => !document.querySelector('.fb-show,#fbHand .bl-on')), 'leaving the row closes the full card'); await opened();
    for (let x = cards[0].x - 8; x < end.x + 215; x += 8) { await p.mouse.move(x, y); await p.waitForTimeout(25) }
    o = await opened(); ok(o.join() === uids.join(), 'a sweep to the right opens each card once, in order (' + o.length + ' of ' + uids.length + ')');
    await away(); for (let x = end.x + end.w - 12; x > cards[0].x; x -= 8) { await p.mouse.move(x, y); await p.waitForTimeout(25) }
    o = await opened(); ok(o.join() === [...uids].reverse().join(), 'a sweep to the left opens each card once, in order (' + o.length + ' of ' + uids.length + ')');
    await p.evaluate(() => { window.__clicks = []; window.__hold = e => { const c = e.target.closest('.fb-card'); if (c) { __clicks.push(c.dataset.uid); e.stopImmediatePropagation() } }; document.querySelector('#fbHand').addEventListener('click', __hold, true) });
    const want = [], seen = (c, i) => Math.min(c.w, (cards[i + 1]?.x ?? 1e9) - c.x);   /* in a full hand the next card lies over the edge of this one */
    for (const [i, c] of cards.entries()) for (const f of [.15, .5, .85]) { await away(); await p.mouse.move(c.x + seen(c, i) * f, y); await p.mouse.down(); await p.waitForTimeout(40); await p.mouse.up(); want.push(c.uid) }
    const got = await p.evaluate(() => { document.querySelector('#fbHand').removeEventListener('click', __hold, true); return __clicks }); ok(got.join() === want.join(), 'every click reaches the card under it (' + got.length + ' of ' + want.length + ')');
    const g = cards.find(c => c.id === 'guard'); await away(); await p.mouse.move(g.x + 40, y); await p.waitForTimeout(80); await p.mouse.down(); await p.mouse.up();
    ok(await p.waitForFunction(u => !document.querySelector(`#fbHand .fb-card[data-uid="${CSS.escape(u)}"]`), g.uid, { timeout: 15000 }).then(() => true, () => false), 'a clicked card is played and leaves the hand');
    ok(!er.length, 'no page errors' + (er.length ? ': ' + er.slice(0, 2).join(' | ') : ''));
  } catch (e) { ok(false, 'crashed: ' + e.message) } finally { await b.close(); server.close() }
  console.log(pass + ' ok · ' + fail + ' fail'); process.exit(fail ? 1 : 0);
})();
