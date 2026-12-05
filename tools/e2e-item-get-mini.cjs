// v98.1431 · USER-TODO ⑫ Juiciness (ข): js/item-get.js — small things (rarity 'common', no card) use the compact corner card; rarer things and cards keep the full scene.
// Needs the game served on :8765 (bash tools/run-tests.sh starts it) and Playwright.   Usage: node tools/e2e-item-get-mini.cjs
const { chromium } = require('playwright'), BASE = process.env.BASE || 'http://localhost:8765/';
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else fail++; console.log((c ? '✓ ' : '✗ ') + m) };
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 760 } }), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(BASE + 'index.html?nc=' + Date.now()); await p.waitForFunction(() => window.ItemGet && window.CardStudio, null, { timeout: 60000 });
  const state = () => p.evaluate(() => ({ mini: !!document.getElementById('itemGetMini'), full: !!document.getElementById('itemGet'), text: document.getElementById('itemGetMini')?.textContent || '' }));
  /* 1 a common item → corner card, no full scene, gone by itself, the promise resolves */
  const done1 = p.evaluate(() => window.ItemGet.show([{ key: 'potion', n: 2 }], { kicker: 'รางวัล' }).then(() => 'resolved'));
  await p.waitForTimeout(400); let s = await state();
  ok(s.mini && !s.full, 'common item (potion ×2) → corner card, not the full scene');
  ok(/ยาฟื้นฟู/.test(s.text) && /×2/.test(s.text) && /รางวัล/.test(s.text), 'corner card shows kicker · name · count: ' + s.text);
  ok(await p.evaluate(() => document.activeElement === document.body || !document.activeElement?.closest('#itemGetMini')), 'corner card takes no focus');
  ok(await done1 === 'resolved', 'the promise resolves by itself (no key / click needed)');
  s = await state(); ok(!s.mini, 'corner card removed after it flew');
  /* 2 a 'good' item → full scene (closed with Enter) */
  const done2 = p.evaluate(() => window.ItemGet.show([{ key: 'glowCrystal', n: 3 }]).then(() => 'resolved'));
  await p.waitForFunction(() => !!document.getElementById('itemGet'), null, { timeout: 15000 }).catch(() => { });
  s = await state(); ok(s.full && !s.mini, "rarity 'good' (glowCrystal) → full scene");
  await p.waitForTimeout(1200); await p.keyboard.press('Enter'); ok(await done2 === 'resolved', 'full scene closes with Enter');
  /* 3 a card with a common item → full scene (any card keeps it) · 4 opt.compact / opt.full override */
  const done3 = p.evaluate(() => window.ItemGet.show([{ id: 'a-thunder', key: 'thunder', n: 1 }, { key: 'potion', n: 1 }]).then(() => 'resolved'));
  await p.waitForFunction(() => !!document.getElementById('itemGet'), null, { timeout: 15000 }).catch(() => { });
  ok((await state()).full, 'a battle card in the list → full scene');
  for (let i = 0; i < 4 && (await state()).full; i++) { await p.waitForTimeout(1200); await p.keyboard.press('Enter') } await done3;
  const done4 = p.evaluate(() => window.ItemGet.show([{ key: 'potion', n: 1 }], { full: true }).then(() => 'resolved'));
  await p.waitForFunction(() => !!document.getElementById('itemGet'), null, { timeout: 15000 }).catch(() => { });
  ok((await state()).full, 'opt.full forces the full scene for a common item');
  await p.waitForTimeout(1200); await p.keyboard.press('Enter'); await done4;
  ok(!errs.length, 'no page errors' + (errs.length ? ' — ' + errs.slice(0, 2).join(' | ') : ''));
  await b.close(); console.log(pass + ' ok · ' + fail + ' fail'); process.exit(fail ? 1 : 0);
})().catch(e => { console.log('✗', e.message); process.exit(1) });
