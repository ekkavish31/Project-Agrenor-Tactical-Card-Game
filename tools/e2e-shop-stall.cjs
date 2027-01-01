/* v98.1819 · the counters that share the merchant's stall (js/shop-stall.js): materials, cards, selling gear (index.html) and the item store (place-interior.html).
   node tools/dev-server.cjs --port 8765 &   then   node tools/e2e-shop-stall.cjs   (about 25 s) */
const { chromium } = require('playwright'); const BASE = process.env.BASE || 'http://localhost:8765/'; let n = 0, bad = 0;
const ok = (c, m) => { n++; if (!c) bad++; console.log((c ? '✓ ' : '✗ ') + m) };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const page = async () => { const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); p.er = []; p.on('pageerror', e => p.er.push(e.message)); return p };
  const press = (p, q) => p.evaluate(q => { const e = document.querySelector('#tradeUI ' + q); if (!e || e.disabled) throw Error('no button ' + q); e.click() }, q), up = p => p.evaluate(() => !!document.querySelector('#tradeUI'));
  const main = async () => {
    const p = await page(); await p.goto(BASE + 'index.html?skipTitle=1', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(6000);
    await p.evaluate(() => { const v = s.village; v.story = Object.assign(v.story || {}, { mode: 'done', closed: false }); v.sigLevel = 2; v.location = 'market'; v.coins = 640; s.inventory = ['sword', 'bow', 'axe'].map((k, i) => ({ id: 900 + i, recipe: k, kind: k, quality: 60 })); s.equipped = 900; openPanel('market') });
    const st = () => p.evaluate(() => ({ c: s.village.coins, coal: s.village.materials.coal, inv: s.inventory.map(x => x.id), sold: s.village.cardShop?.sold || [] })), price = () => p.evaluate(() => +document.querySelector('#tradeUI .num').textContent);
    let a = await st(); await press(p, '[data-k=coal]'); await press(p, '[data-n="1"]'); let f = await price(); await press(p, '[data-a=pay]'); let c = await st(); ok(c.coal === a.coal + 2 && c.c === a.c - f, 'materials: two sacks of coal for the price shown');
    await press(p, '.t-cats [data-t="2"]'); a = await st(); ok(await p.evaluate(() => document.querySelector('#tradeUI .s-off')?.dataset.k === '900'), 'gear: the worn sword cannot be sold'); await press(p, '[data-k="901"]'); f = await price(); await press(p, '[data-a=pay]'); c = await st(); ok(!c.inv.includes(901) && c.inv.includes(900) && c.c === a.c + f, 'gear: the bow is sold for the price shown');
    await p.evaluate(() => GuildDesk.run('cards')); a = await st(); f = await price(); ok(await p.evaluate(() => /ออสวิน/.test(document.querySelector('#tradeUI .t-say').textContent)), 'the guild: Oswin stands at the card case'); await press(p, '[data-a=pay]'); c = await st(); ok(c.c === a.c - f, 'a card is paid once at the price shown'); ok(await p.evaluate(() => !!document.querySelector('#tradeUI .s-off')), 'the bought card is marked');
    ok(!p.er.length, 'index.html: no page errors ' + p.er) };
  const room = async () => {
    const p = await page(); await p.goto(BASE + 'place-interior.html?place=market&name=market', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(8000); await p.evaluate(() => { const S = VillageLife.save(); S.gold = 200; VillageLife.writeSave(S) }); await p.waitForTimeout(1500);
    const open = () => p.evaluate(() => document.querySelector('[data-svc=store]').click()), gold = () => p.evaluate(() => [VillageLife.save().gold, VillageLife.save().potions || 0]); await open(); const a = await gold(); await press(p, '[data-a=pay]'); const c = await gold(); ok(c[1] === a[1] + 1 && c[0] < a[0], 'the item store: a potion is bought');
    await p.keyboard.press('Escape'); ok(!await up(p), 'Esc closes the stall'); await open(); await press(p, '.t-cats [data-t="1"]'); ok(await p.evaluate(() => document.querySelectorAll('#tradeUI').length === 1 && !!document.querySelector('#tradeUI .t-note')), 'the other sign opens the trade goods'); ok(!p.er.length, 'place-interior.html: no page errors ' + p.er) };
  await Promise.all([main(), room()]); await b.close(); console.log(`shop stall: ${n - bad} of ${n} checks passed`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1) });
