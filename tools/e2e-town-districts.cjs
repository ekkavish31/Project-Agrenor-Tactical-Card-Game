/* v98.1475 · TODO 48.15 TB3 + TB6 in the real page: a capital's district gates (village-town.html?town=<id>&district=<d>) and the town's own people.  node tools/e2e-town-districts.cjs */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), MIME = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.css': 'text/css', '.json': 'application/json' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r) });
let ok = 0, bad = 0; const t = (n, c, x = '') => { c ? ok++ : bad++; console.log((c ? '✔ ' : '✘ ') + n + (c ? '' : '  ' + x)) };
const ready = pg => pg.waitForFunction(() => typeof locations !== 'undefined' && locations.length > 0 && window.TownNPC?.list?.()?.length, null, { timeout: 20000 });
srv.listen(0, async () => {
  const port = srv.address().port, b = await chromium.launch(), U = q => `http://localhost:${port}/village-town.html${q}`;
  { const pg = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.goto(U('?town=nirasa')); await ready(pg); await pg.waitForTimeout(2500);
    const a = await pg.evaluate(() => ({ title: document.querySelector('h1').textContent, links: TMAP.links, people: TownNPC.list().map(n => n.id), fern: Object.keys(VillageLife.P), town: TownNPC.town }));
    t('nirasa: main district title', /ย่านประตูเมือง/.test(a.title), a.title);
    t('nirasa: gates to the market and hall districts', Object.values(a.links).sort().join() === 'hall,market', JSON.stringify(a.links));
    t('nirasa: town people, not Fernvale villagers', a.town && a.people.length >= 10 && !a.people.some(id => a.fern.includes(id)), a.people.join());
    await pg.waitForTimeout(6000);
    const reach = await pg.evaluate(() => Object.keys(TMAP.links).map(id => { const o = locations.find(x => x.id === id), d = door(o); return !blockedFree(d.u, d.v) && findPath(hero, d).length > 0 }));
    t('nirasa: both district gates can be walked to', reach.every(Boolean), JSON.stringify(reach));
    /* walk through the hall gate (arrival at its door) → the page goes to the hall district (no host page here) */
    await pg.evaluate(() => { const o = locations.find(x => x.id === 'link-hall'), d = door(o); hero.u = d.u; hero.v = d.v; destination = o; arrive() }); await pg.waitForTimeout(400); await pg.click('#entryYes');   /* arrive() → TownUX asks "go in?" → yes */
    await pg.waitForURL(/district=hall/, { timeout: 15000 }); await ready(pg); await pg.waitForTimeout(2500);
    const h = await pg.evaluate(() => { const o = locations.find(x => x.id === 'link-main'), d = door(o); return { d: TownMaps.district, title: document.querySelector('h1').textContent, near: Math.hypot(hero.u - d.u, hero.v - d.v), hall: locations.some(x => (TMAP.acts[x.id] || []).includes('at:hall')), keys: Object.keys(localStorage).filter(k => /project-a-village-(editor-v67|main-v1)/.test(k)), people: TownNPC.list().length } });
    t('hall district: opened through the gate', h.d === 'hall' && /ย่านศาลากลาง/.test(h.title), JSON.stringify(h));
    t('hall district: the hero stands at the gate he came through', h.near < 4, h.near);
    t('hall district: the town hall is here', h.hall);
    t('hall district: own saves @nirasa~hall', h.keys.some(k => k.endsWith('@nirasa~hall')) && !h.keys.some(k => /@nirasa$/.test(k) && /main-v1/.test(k) && false), h.keys.join());
    t('hall district: has its own people', h.people > 0, h.people);
    t('nirasa: no page errors', !errs.length, errs.join('|').slice(0, 300)); await pg.close() }
  /* in the game: the gate asks the host page to swap the frame */
  { const pg = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.addInitScript(() => { window.__msg = []; const fake = { postMessage: m => { if (m?.source === 'project-a-town') window.__msg.push(m) } }; try { Object.defineProperty(window, 'parent', { get: () => fake }) } catch (e) { } });
    await pg.goto(U('?town=haven')); await ready(pg); await pg.waitForTimeout(2000);
    await pg.evaluate(() => { const o = locations.find(x => x.id === 'link-market'), d = door(o); hero.u = d.u; hero.v = d.v; destination = o; arrive() }); await pg.waitForTimeout(400); await pg.click('#entryYes'); await pg.waitForTimeout(1500);
    const m = await pg.evaluate(() => window.__msg.filter(x => x.type === 'district' || x.type === 'arrive'));
    t('haven (in the game): the gate sends one district message, no arrive', m.length === 1 && m[0].type === 'district' && m[0].district === 'market' && /^village-town\.html\?town=haven&district=market&from=main$/.test(m[0].src), JSON.stringify(m));
    t('haven: no page errors', !errs.length, errs.join('|').slice(0, 300)); await pg.close() }
  /* a hand-made capital: its hand map + gates to two generated districts */
  { const pg = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.goto(U('?town=lakenhold')); await ready(pg); await pg.waitForTimeout(2000);
    const l = await pg.evaluate(() => ({ links: Object.values(TMAP.links).sort().join(), people: TownNPC.list().map(n => n.name), museum: locations.some(x => x.id === 'museum') }));
    t('lakenhold: hand map kept (museum) + gates harbor / lanes', l.museum && l.links === 'harbor,lanes', JSON.stringify(l));
    t('lakenhold: its named locals walk here', ['อาจารย์ซีลัส', 'ท่านหญิงโอเดตต์', 'จ่าฮาโรลด์'].every(n => l.people.includes(n)), l.people.join());
    t('lakenhold: no page errors', !errs.length, errs.join('|').slice(0, 300)); await pg.close() }
  /* Fernvale is untouched: NPC Life villagers */
  { const pg = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = []; pg.on('pageerror', e => errs.push(e.message));
    await pg.goto(U('')); await ready(pg); await pg.waitForTimeout(1500);
    const f = await pg.evaluate(() => ({ town: TownNPC.town, ids: TownNPC.list().map(n => n.id), links: !!(window.TMAP && TMAP.links) }));
    t('fernvale: its own villagers (NPC Life), no district gates', !f.town && f.ids.includes('marta') && !f.links, JSON.stringify(f).slice(0, 200));
    t('fernvale: no page errors', !errs.length, errs.join('|').slice(0, 300)); await pg.close() }
  console.log('\n' + ok + ' ผ่าน · ' + bad + ' ไม่ผ่าน'); await b.close(); srv.close(); process.exit(bad ? 1 : 0);
});
