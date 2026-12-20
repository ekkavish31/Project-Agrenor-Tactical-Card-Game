#!/usr/bin/env node
/* v98.1476 · Fernvale Hotel V5 (place `inn`) · walk-block frame (red, zb) from the 3D model's own collision data.

   The picture assets/village-town/inn.webp is a render of assets/village-town/hotel-v5/Hotel-v5.glb (tools/render-glb-iso),
   but the place still walled the hero with a hand-painted red frame for the OLD hotel picture. This tool turns the model's
   collision boxes (hotel-v5/site.json `blocks`: 3 wall bodies · stair rails · porch posts · tables · benches · counter · pots · barrels)
   into the place's red cells, so the hero walks around the real walls, onto both porch decks and up the front stairs.

     node tools/hotel-v5-collision.cjs           → rewrite places-edit `inn` zb / blockU / blockV in js/village-layout-v67.js
     node tools/hotel-v5-collision.cjs --check   → exit 1 if the layout's frame is not the one this tool makes (used by tools/test-hotel-v5-collision.cjs)

   Mapping site (u,v metres) → village (u,v cells), measured from the render settings (README of render-glb-iso) and the
   place's picture transform in the village (artSpecs.inn 390 · data.buildings.inn s 0.85 · sx 1.4 · artX/artY · dx/dy):
     one metre = K cells · GLB X = +u · site v (= GLB −Z) = −v · the main door (site −0.65, −7.62) sits at DOOR cells from the place centre.
   If the hotel picture, its size or its offsets change, measure again (hook drawImage of inn.webp in village-town.html: its transform ÷ the
   view transform gives the picture's scale and offset in village pixels; x = (u−v)·28, y = (u+v)·14) and update K / DOOR. */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const LAYOUT = path.join(ROOT, 'js/village-layout-v67.js');
const SITE = path.join(ROOT, 'assets/village-town/hotel-v5/site.json');

const K = 0.83932;                       // cells per metre = 55 px/m · (780/1536) · (0.85 · 1.4) / (28 · √2)
// The reference door was measured at dx=1, dy=-13. Keep the shipped red
// frame attached to the art when the editor moves it (inverse 2:1 projection).
const inn = frameOf(readLayout());
const x = (inn.dx - 1) / 56, y = (inn.dy + 13) / 28;
const DOOR = { u: -2.4671 + x + y, v: 4.4277 - x + y };
const MAIN = { u: -0.65, v: -7.62 };
const MARGIN = 0.15;                     // cells added around every model box (the hero is tested as a point)
const H = 0.5;                           // red cells are H × H (PieceGeometry.H)

/* site metres → cells from the place centre */
const toCell = (su, sv) => ({ u: DOOR.u + K * (su - MAIN.u), v: DOOR.v - K * (sv - MAIN.v) });

function cells(site) {
  const boxes = site.blocks.map(b => {
    if (b.w) {
      const a = toCell(b.x - b.w / 2, b.y + b.d / 2), c = toCell(b.x + b.w / 2, b.y - b.d / 2);
      return { role: b.role, u0: a.u - MARGIN, u1: c.u + MARGIN, v0: a.v - MARGIN, v1: c.v + MARGIN };
    }
    const c = toCell(b.x, b.y);
    return { role: b.role, cu: c.u, cv: c.v, r: b.r * K + MARGIN };
  });
  let lo = [Infinity, Infinity], hi = [-Infinity, -Infinity];
  for (const b of boxes) {
    const u0 = b.r ? b.cu - b.r : b.u0, u1 = b.r ? b.cu + b.r : b.u1, v0 = b.r ? b.cv - b.r : b.v0, v1 = b.r ? b.cv + b.r : b.v1;
    lo = [Math.min(lo[0], u0), Math.min(lo[1], v0)]; hi = [Math.max(hi[0], u1), Math.max(hi[1], v1)];
  }
  const out = [];
  for (let j = Math.floor(lo[1] / H) - 1; j <= Math.ceil(hi[1] / H) + 1; j++)
    for (let i = Math.floor(lo[0] / H) - 1; i <= Math.ceil(hi[0] / H) + 1; i++) {
      const u = (i + .5) * H, v = (j + .5) * H;   // the cell's middle
      if (boxes.some(b => b.r ? Math.hypot(u - b.cu, v - b.cv) < b.r : u > b.u0 && u < b.u1 && v > b.v0 && v < b.v1)) out.push([i, j]);
    }
  return out;
}

function readLayout() {
  const src = fs.readFileSync(LAYOUT, 'utf8'), at = src.indexOf('window.VillageDefaultLayout=');
  const head = src.slice(0, at), body = src.slice(at + 'window.VillageDefaultLayout='.length).replace(/;\s*$/, '');
  return { head, data: JSON.parse(body), src };
}

function frameOf(layout) {
  const t = layout.data.assets?.buildings?.inn;
  return t;
}

if (require.main === module) {
  const site = JSON.parse(fs.readFileSync(SITE, 'utf8'));
  const zb = cells(site), L = readLayout(), t = frameOf(L);
  if (!t) { console.error('inn building record not found in', LAYOUT); process.exit(1) }
  const same = t.blockU === 0 && t.blockV === 0 && t.block === true && JSON.stringify(t.zb) === JSON.stringify(zb);
  if (process.argv.includes('--check')) { console.log(same ? 'ok · inn red frame = Hotel V5 model (' + zb.length + ' cells)' : 'inn red frame differs from Hotel V5 model'); process.exit(same ? 0 : 1) }
  Object.assign(t, { block: true, blockU: 0, blockV: 0, zb });
  fs.writeFileSync(LAYOUT, L.head + 'window.VillageDefaultLayout=' + JSON.stringify(L.data, null, 2) + ';\n');
  console.log('inn red frame ←', zb.length, 'cells from', site.blocks.length, 'model boxes');
}
module.exports = { cells, toCell, K, DOOR };
