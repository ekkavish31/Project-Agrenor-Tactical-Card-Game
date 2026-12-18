/* node tools/fernvale-2d-spots.cjs [--port 8810]
   The land plot of every place of the game's 2D village, for the 3D Fernvale plan (js/town3d/layouts/fernvale.js P2D).
   Opens village-town.html (needs a dev server: node tools/dev-server.cjs --port 8810, and assets/) and asks the village itself:
   centre = Village25D.center(o) (the x, y of a place is its FRONT point, the centre is (w + d) · 14 px behind it) and the plot =
   VillageFootprint.worldRect(o, centre) (saved fp, or the one the picture gives, SE places swap the axes). Prints, per place,
   [facing, [u0, v0, w, h]] in grid cells. Paste them into P2D after moving or resizing a place in the 2D village. (18 Dec 2026) */
'use strict';
const { chromium } = require('playwright');
const port = +(process.argv[process.argv.indexOf('--port') + 1] || 8810) || 8810;
const ID = { 'custom-mvq8veu1': 'guild', 'custom-mvqaxpl5': 'lin', 'custom-mvqfrlx9': 'mira', 'custom-mvqg7qer': 'may', 'custom-mvqgnp43': 'home' };
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  await p.goto(`http://localhost:${port}/village-town.html`, { waitUntil: 'load' });
  await p.waitForFunction(() => typeof locations !== 'undefined' && locations.length && window.TownUX, null, { timeout: 120000 });
  await p.waitForTimeout(8000);   // pictures
  const rows = await p.evaluate(() => locations.filter(o => o.id !== 'square').map(o => {
    const R = window.VillageFootprint.worldRect(o, window.Village25D.center(o));
    return [o.id, o.facing, [R.iu / 4, R.iv / 4, R.w / 4, R.h / 4]];
  }));
  for (const [id, f, r] of rows) console.log((ID[id] || id).padEnd(8), JSON.stringify([f, r]));
  await b.close();
})();
