/* TODO 48.15 TB1f · village-town.html?town=<id> — a town on the Fernvale-type engine: own places / gates / saves, Fernvale untouched.  node tools/e2e-town-maps.cjs */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), MIME = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.css': 'text/css', '.json': 'application/json' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
let ok = 0, bad = 0; const t = (n, c, x = '') => { c ? ok++ : bad++; console.log((c ? '✔ ' : '✘ ') + n + (c ? '' : '  ' + x)) };
srv.listen(0, async () => {
  const port = srv.address().port, b = await chromium.launch();
  const open = async (q) => { const pg = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; pg.on('pageerror', e => errs.push(e.message)); await pg.goto(`http://localhost:${port}/village-town.html${q}`); await pg.waitForFunction(() => typeof locations !== 'undefined' && locations.length > 0, null, { timeout: 15000 }); await pg.waitForTimeout(2500); return { pg, errs } };
  const probe = pg => pg.evaluate(() => ({ ids: locations.map(o => o.id), hero: [hero.u, hero.v], free: !blockedFree(hero.u, hero.v), keys: Object.keys(localStorage).filter(k => /^(es-base:)?project-a-village-(editor-v67|main-v1|custom-places-v1|hidden-places-v1)/.test(k)), exitOn: EXIT_ON.filter(Boolean).length, title: document.querySelector('h1').textContent, custom: locations.filter(o => o.custom).length }));
  for (const id of ['haven', 'brookmere']) {
    const { pg, errs } = await open('?town=' + id), p = await probe(pg);
    t(id + ': own places (square + stations + houses)', p.ids.includes('square') && p.ids.length > 8 && !p.ids.includes('home') && !p.ids.includes('market'), p.ids.join());
    t(id + ': hero stands on walkable ground at the gate', p.free && p.hero[1] > 10, JSON.stringify(p.hero));
    t(id + ': saves use the @' + id + ' suffix only', p.keys.length > 0 && p.keys.every(k => k.endsWith('@' + id)), p.keys.join());
    t(id + ': one gate on', p.exitOn === 1, p.exitOn);
    t(id + ': no Fernvale custom places leaked in', p.custom === 0, p.custom);
    await pg.waitForTimeout(6500);
    const bad = await pg.evaluate(() => locations.filter(o => { if (o.id === 'square') return false; const d = door(o); return blockedFree(d.u, d.v) || !findPath(hero, d).length }).map(o => o.id));
    t(id + ': door fixer — at most 1 place unreachable', bad.length <= 1, bad.join());
    t(id + ': no page errors', !errs.length, errs.join('|').slice(0, 200)); await pg.close();
  }
  { const { pg, errs } = await open('?edit=1&town=haven&towns=1'); const n = await pg.evaluate(() => ({ sel: document.querySelectorAll('#townPick option').length, cur: document.querySelector('#townPick')?.value }));
    t('editor: town picker lists fernvale + towns', n.sel > 8 && n.cur === 'haven', JSON.stringify(n)); await pg.selectOption('#townPick', 'brookmere'); await pg.waitForTimeout(3500);
    t('editor: picker switches town', (await pg.evaluate(() => TownMaps.id)) === 'brookmere'); t('editor: no page errors', !errs.length, errs.join('|').slice(0, 200)); await pg.close() }
  /* v98.1375 · step 3: a HAND-MADE town (deepcairn) on the Fernvale engine · arriving at a place reports the place's anchors to the parent (the world map's options are tied to them) */
  for (const id of ['deepcairn', 'lakenhold']) {
    const pg = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.addInitScript(() => { window.__arr = []; window.__chk = null; const fake = { postMessage: m => { if (m?.source !== 'project-a-town') return; if (m.type === 'arrive') window.__arr.push(m); if (m.type === 'townCheck') window.__chk = m } }; try { Object.defineProperty(window, 'parent', { get: () => fake }) } catch (e) { } });   /* stands in for the host page (the page is not in an iframe here) */
    await pg.goto(`http://localhost:${port}/village-town.html?town=${id}`); await pg.waitForFunction(() => typeof locations !== 'undefined' && locations.length > 0);
    const info = await pg.evaluate(() => { const A = TownMaps.get().acts; return { n: locations.length, withActs: Object.keys(A).filter(k => A[k].length), nA: Object.values(A).flat().length } });
    t(id + ': hand-made plan converted (places + anchors)', info.n > 4 && info.withActs.length > 2 && info.nA > 3, JSON.stringify(info));
    await pg.waitForTimeout(8500);
    const chk = await pg.evaluate(() => window.__chk);
    t(id + ': host is told which places cannot be reached (townCheck → sub-map fallback)', !!chk && Array.isArray(chk.bad), JSON.stringify(chk));
    const target = await pg.evaluate(w => w.find(k => { const o = locations.find(x => x.id === k), d = door(o); return !blockedFree(d.u, d.v) && findPath(hero, d).length }), info.withActs);
    await pg.evaluate(id2 => { const o = locations.find(x => x.id === id2); travel(o) }, target);
    let got = null; for (let i = 0; i < 40 && !got; i++) { await pg.waitForTimeout(500); await pg.evaluate(() => { const c = document.getElementById('entryConfirm'), y = document.getElementById('entryYes'); if (c?.open && y && !y.disabled) y.click() }); got = await pg.evaluate(() => window.__arr[0] || null) }   /* the page asks 'enter?' first (town-ux) */
    t(id + ': arrive message carries the anchors', !!got && got.id === target && Array.isArray(got.anchors) && got.anchors.length > 0, JSON.stringify(got));
    t(id + ': no page errors', !errs.length, errs.join('|').slice(0, 200)); await pg.close();
  }
  const f = await open(''), pf = await probe(f.pg);
  t('fernvale: unchanged places (inn, shop, market, square)', ['market', 'square', 'inn', 'shop'].every(i => pf.ids.includes(i)), pf.ids.join());
  t('fernvale: keys have no @suffix', pf.keys.length > 0 && pf.keys.every(k => !k.includes('@')), pf.keys.join());
  t('fernvale: two gates', pf.exitOn === 2, pf.exitOn); t('fernvale: no page errors', !f.errs.length, f.errs.join('|').slice(0, 200));
  await b.close(); srv.close(); console.log(`\n${ok} ผ่าน · ${bad} ไม่ผ่าน`); process.exit(bad ? 1 : 0);
});
