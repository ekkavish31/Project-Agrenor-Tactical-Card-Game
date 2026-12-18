#!/usr/bin/env node
/* v98.1523 · Bake Fernvale's 3D town plan (js/town3d/layouts/fernvale-plan.json).
   village-3d.html draws Fernvale from this file instead of generating it on every load, so the town (and every spot a save,
   an NPC route or a quest spot stands on) stays the same when a model is added to the 3D catalog, and only the models the
   plan places are downloaded. Run it after changing js/town3d/layouts/fernvale.js, js/town3d/towngen.js or the catalog
   ON PURPOSE, then look at the town (village-3d.html) before committing the new plan.
   Needs a static server on the repo root:  python3 -m http.server 8810   ·   node tools/bake-fernvale-plan.cjs [port] */
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
(async () => {
  const port = +(process.argv[2] || 8810), out = path.join(__dirname, '..', 'js', 'town3d', 'layouts', 'fernvale-plan.json');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 800, height: 600 } });
  await p.goto(`http://localhost:${port}/village-3d.html?replan=1`);
  await p.waitForFunction(() => window.V3D && window.__townDrawnAt, null, { timeout: 300000 });
  const L = await p.evaluate(() => JSON.parse(JSON.stringify(window.V3D.L)));
  await b.close();
  const round = v => typeof v === 'number' ? +v.toFixed(3) : Array.isArray(v) ? v.map(round) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, round(x)])) : v;
  const plan = { baked: new Date().toISOString().slice(0, 10), ...round(L) };
  fs.writeFileSync(out, JSON.stringify(plan));
  console.log('wrote', path.relative(process.cwd(), out), (fs.statSync(out).size / 1024).toFixed(0) + ' KB', '·', L.buildings.length, 'buildings', L.props.length, 'props', L.trees.length, 'trees');
})().catch(e => { console.error(e); process.exit(1) });
