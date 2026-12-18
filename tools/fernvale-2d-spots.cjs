/* node tools/fernvale-2d-spots.cjs [--port 8810]
   Where each place of the game's 2D village really stands, for the 3D Fernvale plan (js/town3d/layouts/fernvale.js P2D).
   A 2D place is not drawn centred on its x, y, so this reads the picture itself: it opens village-town.html (needs a dev server:
   node tools/dev-server.cjs --port 8810, and assets/), takes every place's picture as the village draws it (TownUX.art, mirrored
   when facing SE ≠ flipArt) and prints, per place, [X, Y, width] in map px: X = middle of the visible pixels, Y = lowest visible
   pixel − width / 4 (the centre of the ground diamond under the picture, same rule as js/village-footprint.js autoFromArt).
   Paste the numbers into P2D after moving a place in the 2D village. (18 Dec 2026) */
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
    const a = TownUX.art(o); if (!a?.im?.naturalWidth) return [o.id, null];
    const c = document.createElement('canvas'), w = c.width = a.im.naturalWidth, h = c.height = a.im.naturalHeight, g = c.getContext('2d');
    g.drawImage(a.im, 0, 0); const d = g.getImageData(0, 0, w, h).data; let x0 = w, x1 = -1, yb = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y > yb) yb = y }
    let X0 = x0 / w, X1 = (x1 + 1) / w; if ((o.facing === 'SE') !== !!o.flipArt) [X0, X1] = [1 - X1, 1 - X0];
    const L = a.x + X0 * a.w, R = a.x + X1 * a.w, B = a.y + (yb + 1) / h * a.h;
    return [o.id, [Math.round((L + R) / 2), Math.round(B - (R - L) / 4), Math.round(R - L)]];
  }));
  for (const [id, v] of rows) console.log((ID[id] || id).padEnd(8), v ? JSON.stringify(v) : 'picture not loaded');
  await b.close();
})();
