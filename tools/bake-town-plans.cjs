#!/usr/bin/env node
/* v98.1526 · Bake the 3D plan of every town and district except Fernvale (js/town3d/layouts/plans/<town>[~<district>].json).
   village-3d.html?town=<id> draws a town from its baked plan when there is one (else it generates it live from the town's 2D plan,
   js/town3d/layouts/town.js): the same town on every load (saved spots, NPC routes and quest spots never move when a model is added
   to the 3D catalog), and only the models the plan places are downloaded. Run it after changing a town's 2D plan (js/town-builder.js,
   js/town-walk-maps.js), js/town3d/layouts/town.js, js/town3d/towngen.js or the catalog ON PURPOSE, then look at the towns.
   Needs assets/ (node tools/fetch-assets.cjs) and a static server on the repo root: node tools/dev-server.cjs --port 8810
   node tools/bake-town-plans.cjs [port] [town[~district] …] */
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'js', 'town3d', 'layouts', 'plans');
function towns() {   // every town map of the game: the towns of js/settlements.js and the districts of the capitals (TownMaps)
  global.window = global; global.location = { search: '' };
  for (const f of ['settlements', 'town-services', 'town-walk-maps', 'town-builder', 'town-maps']) require(path.join(ROOT, 'js', f + '.js'));
  const out = [];
  for (const id of Object.keys(window.Settlements.SETTLEMENTS)) { if (id === 'fernvale') continue;
    const D = window.TownMaps.districts(id); if (!D) { out.push(id); continue }
    for (const d of D) out.push(d.main ? id : id + '~' + d.id) }
  return out;
}
(async () => {
  const args = process.argv.slice(2), port = /^\d+$/.test(args[0] || '') ? +args.shift() : 8810, list = args.length ? args : towns();
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const round = v => typeof v === 'number' ? +v.toFixed(3) : Array.isArray(v) ? v.map(round) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, round(x)])) : v;
  for (const t of list) {
    const [id, d] = t.split('~'), p = await b.newPage({ viewport: { width: 640, height: 400 } });
    await p.goto(`http://localhost:${port}/village-3d.html?town=${id}${d ? '&district=' + d : ''}&replan=1&q=low`);
    await p.waitForFunction(() => window.V3D && window.__townDrawnAt, null, { timeout: 300000 });
    const L = await p.evaluate(() => JSON.parse(JSON.stringify(window.V3D.L)));
    await p.close();
    const file = path.join(OUT, t + '.json'); fs.writeFileSync(file, JSON.stringify({ baked: new Date().toISOString().slice(0, 10), town: t, ...round(L) }));
    console.log(t.padEnd(20), (fs.statSync(file).size / 1024).toFixed(0) + ' KB ·', L.buildings.length, 'buildings', L.props.length, 'props', L.trees.length, 'trees', L.stats?.missed?.length ? 'missed ' + L.stats.missed : '');
  }
  await b.close();
})().catch(e => { console.error(e); process.exit(1) });
