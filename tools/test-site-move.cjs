/* v98.1576 · js/site-move.js: the old address hands its save to the new one (both origins served from this folder by Playwright). Run: node tools/test-site-move.cjs */
'use strict';
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), assert = require('node:assert/strict');
const ROOT = path.join(__dirname, '..'), OLD = 'https://ekkavish31.github.io', NEW = 'https://agrenor.ekkavish31.workers.dev', BASE = '/Project-Agrenor-Tactical-Card-Game/';
const PAGE = '<!doctype html><meta charset="utf-8"><body><script src="js/save-backup.js"></script><script src="js/site-move.js"></script>';   /* only the two scripts: the whole game is not needed */
(async () => {
  const b = await chromium.launch(), cx = await b.newContext();
  await cx.route(/^https:/, r => {
    const p = new URL(r.request().url()).pathname.replace(BASE, '/').slice(1);
    if (!p || p === 'index.html') return r.fulfill({ contentType: 'text/html', body: PAGE });
    const f = path.join(ROOT, p); return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' })
  });
  const old = await cx.newPage(); await old.goto(OLD + BASE);
  await old.evaluate(() => { localStorage.setItem('save-a', 'บทนำ 7'); localStorage.setItem('set-b', '1'); localStorage.setItem('projectA.github', '{"token":"secret-old"}') });
  const fresh = await cx.newPage(); await fresh.goto(NEW + '/index.html'); assert.equal(await fresh.locator('#siteMove').count(), 0, 'no card on the new site');
  await fresh.evaluate(() => { localStorage.setItem('only-new', 'x'); localStorage.setItem('projectA.github', '{"token":"mine"}') });
  const open = async () => { const [w] = await Promise.all([cx.waitForEvent('page'), old.getByRole('button', { name: 'ย้ายเซฟไปเว็บใหม่' }).click()]); return w };
  const keys = p => p.evaluate(() => Object.fromEntries(Object.entries(localStorage)));

  let w = await open(); await w.getByRole('button', { name: 'ไม่ใช้' }).click(); await w.waitForURL(NEW + '/index.html');
  assert.equal((await keys(w))['only-new'], 'x', 'declining keeps the new site as it is'); assert.equal((await keys(w))['save-a'], undefined); await w.close();

  w = await open(); await w.getByRole('button', { name: 'ใช้เซฟนี้', exact: true }).click(); await w.waitForURL(NEW + '/index.html');
  assert.deepEqual(await keys(w), { 'save-a': 'บทนำ 7', 'set-b': '1', 'projectA.github': '{"token":"mine"}' }, 'save moved, token not sent, own token kept');
  await old.getByText('ย้ายเซฟเรียบร้อย').waitFor(); assert.equal((await keys(old))['save-a'], 'บทนำ 7', 'the old save stays');

  await fresh.goto(NEW + '/index.html?movesave=1'); await fresh.waitForURL(NEW + '/index.html');   /* opened by hand: nothing to receive */
  await b.close(); console.log('site move: all ok')
})().catch(e => { console.error(e); process.exit(1) });
