/* node tools/test-building-3d.cjs   (v98.1477 · camera and red-frame math of 3D buildings · js/building-3d.js)
     1 camera math: the main door sits on the anchor pixel · ground is 2:1 · cells() = tools/hotel-v5-collision.cjs for the same mapping
   Exit code 1 on any failure. */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'); let bad = 0; const fail = m => { bad++; console.log('✗ ' + m) }, pass = m => console.log('✓ ' + m);
const B3 = require('../js/building-3d.js');
const SITE = path.join(ROOT, 'assets/village-town/hotel-v5/site.json');
if (!fs.existsSync(SITE)) { console.log('✗ assets/ missing — run node tools/fetch-assets.cjs'); process.exit(1) }
const site = JSON.parse(fs.readFileSync(SITE, 'utf8'));

/* 1 · math */
{
 const cam = B3.BUILTIN.inn.cam, [x, y] = B3.siteToImage(cam, -0.65, -7.62);
 Math.abs(x - cam.ax * cam.W) < 1e-6 && Math.abs(y - cam.ay * cam.H) < 1e-6 ? pass('main door on the anchor pixel') : fail('door at ' + x + ',' + y);
 const a = B3.siteToImage(cam, 0, 0), b = B3.siteToImage(cam, 1, 0);
 Math.abs(Math.abs((b[0] - a[0]) / (b[1] - a[1])) - 2) < 1e-9 ? pass('ground drawn 2:1') : fail('ground slope ' + (b[0] - a[0]) / (b[1] - a[1]));
 const turned = { ...cam, yaw: Math.PI / 2 }, d = B3.turn(Math.PI / 2, -0.65, 7.62); turned.fx = d[0]; turned.fz = d[1];
 const t = B3.siteToImage(turned, -0.65, -7.62);
 Math.abs(t[0] - cam.ax * cam.W) < 1e-6 && Math.abs(t[1] - cam.ay * cam.H) < 1e-6 ? pass('turned door still on the anchor') : fail('turned door ' + t);
 const H5 = require('./hotel-v5-collision.cjs'), A = B3.fromPoints((u, v) => { const c = H5.toCell(u, v); return [c.u, c.v] });
 const mine = B3.cells(site, A), theirs = H5.cells(site);
 JSON.stringify(mine.map(String).sort()) === JSON.stringify(theirs.map(String).sort()) ? pass('cells() = hotel-v5-collision.cjs (' + mine.length + ')') : fail('cells() differs: ' + mine.length + ' vs ' + theirs.length);
 const inv = B3.invert(A), back = B3.apply(inv, ...B3.apply(A, 3, -2));
 Math.hypot(back[0] - 3, back[1] + 2) < 1e-9 ? pass('affine inverse') : fail('inverse ' + back);
}

/* the browser part of this test drove the 2D map editor, which is gone with the 2D town pictures (24 Dec 2026) */
console.log(bad ? bad + ' failed' : 'all passed'); process.exit(bad ? 1 : 0);
