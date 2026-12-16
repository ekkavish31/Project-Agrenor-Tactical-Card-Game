/* node tools/test-prop-3d.cjs   (v98.1492 · 3D props in the village editor · js/prop-3d.js · exact 3D collision · js/building-3d.js)
     1 math (no browser): every prop of js/props-3d-data.js has 4 directions, a blue frame, a red frame exactly when the model has blocks;
       flipping swaps u/v; R turns 0 → 90 → 180 → 270 → 0; the exact blocker agrees with the Hotel V5 red frame cells
     2 in the game page (needs a server on :8810 and assets/ with the prop pictures):
       a exact collision is OFF by default; turned on, the inn walls walkers by its model: inside a wall blocked · in front of the main door free · a route from the
         square reaches the door · off again → back to the red frame cells
       b editor: a 3D prop is in the picker, is placed with its red frame from the model, R turns it (new picture, frame follows),
         its frame blocks walking; no page errors
   Add --no-browser to run part 1 only. Exit code 1 on any failure. */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'); let bad = 0; const fail = m => { bad++; console.log('✗ ' + m) }, pass = m => console.log('✓ ' + m);
global.window = globalThis;
const B3 = require('../js/building-3d.js'); require('../js/props-3d-data.js'); const P3 = require('../js/prop-3d.js');

/* 1 · math */
{
 const items = P3.items();
 items.length ? pass(items.length + ' props in js/props-3d-data.js') : fail('no props in js/props-3d-data.js');
 let dirs = 0, frames = 0, red = 0;
 for (const it of items) {
  if (['0', '90', '180', '270'].every(d => it.dirs[d]?.file && it.dirs[d]?.cam)) dirs++;
  const g = P3.geo(P3.kindOf(it.id, 0), {}), hasBlocks = (it.site.blocks || []).some(b => b.w || b.r);
  if (g.zo.length) frames++;
  if (g.block === hasBlocks && (!hasBlocks || g.zb.length)) red++;
 }
 dirs === items.length ? pass('every prop has 4 directions') : fail((items.length - dirs) + ' props miss a direction');
 frames === items.length ? pass('every prop has a blue frame') : fail((items.length - frames) + ' props without a blue frame');
 red === items.length ? pass('red frame exactly when the model has blocks') : fail((items.length - red) + ' props with a wrong red frame');
 const k = items.map(i => [i.id, P3.geo(P3.kindOf(i.id, 0), {}).zb.length]).sort((a, b) => b[1] - a[1])[0]?.[0];   /* the prop with the biggest red frame */
 if (k) {
  const a = P3.geo(P3.kindOf(k, 0), {}), b = P3.geo(P3.kindOf(k, 0), { f: true });
  JSON.stringify(a.zb.map(([i, j]) => [j, i] + '').sort()) === JSON.stringify(b.zb.map(String).sort()) ? pass('flip swaps u / v (' + k + ')') : fail('flip does not swap the frame of ' + k);
  const big = P3.geo(P3.kindOf(k, 0), { s: 2 });
  big.zb.length > a.zb.length * 1.8 ? pass('size 2 → a bigger red frame (' + a.zb.length + ' → ' + big.zb.length + ' cells)') : fail('size 2 gave ' + big.zb.length + ' vs ' + a.zb.length);
  const turn = [0, 1, 2, 3].reduce(c => P3.next(c), P3.kindOf(k, 0));
  turn === P3.kindOf(k, 0) && P3.next(P3.kindOf(k, 0)) === P3.kindOf(k, 90) && P3.next(P3.kindOf(k, 0), -90) === P3.kindOf(k, 270) ? pass('R turns 0 → 90 → 180 → 270 → 0 (Shift+R back)') : fail('turn order wrong');
 }
 /* the exact blocker vs the shipped Hotel V5 red frame (same mapping as tools/hotel-v5-collision.cjs) */
 const SITE = path.join(ROOT, 'assets/village-town/hotel-v5/site.json');
 if (fs.existsSync(SITE)) {
  const site = JSON.parse(fs.readFileSync(SITE, 'utf8')), H5 = require('./hotel-v5-collision.cjs'), A = B3.fromPoints((u, v) => { const c = H5.toCell(u, v); return [c.u, c.v] });
  const X = B3.blocker(site, A, { u: 0, v: 0 }, 0), cells = B3.cells(site, A, { margin: 0 });
  const agree = cells.filter(([i, j]) => X.blocked((i + .5) * .5, (j + .5) * .5)).length;
  agree === cells.length ? pass('exact blocker covers every cell whose middle is inside a box (' + cells.length + ')') : fail('exact blocker misses ' + (cells.length - agree) + ' of ' + cells.length + ' cells');
  const door = site.doors.find(d => d.role === 'main'), out = B3.apply(A, door.x, door.y - 1.2);
  !X.blocked(out[0], out[1]) ? pass('in front of the main door is free') : fail('in front of the main door is blocked');
  const step = (site.floors || []).find(f => f.role === 'step'), sp = step && B3.apply(A, step.x, step.y);
  step && X.floor(sp[0], sp[1]) > 0 ? pass('stairs report their height (' + X.floor(sp[0], sp[1]).toFixed(2) + ' m)') : fail('no floor height on the stairs');
 } else fail('assets/ missing — run node tools/fetch-assets.cjs');
}

/* 2 · browser */
if (process.argv.includes('--no-browser')) { console.log(bad ? bad + ' failed' : 'all passed'); process.exit(bad ? 1 : 0) }
(async () => {
 let chromium; try { ({ chromium } = require('playwright')) } catch (e) { console.log('✗ playwright missing'); process.exit(1) }
 const b = await chromium.launch();
 try {
  const p = await b.newPage({ viewport: { width: 1500, height: 950 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message));
  /* a · the game page: exact collision of the inn */
  await p.goto('http://localhost:8810/village-town.html', { waitUntil: 'load' });
  await p.waitForFunction(() => window.VillageAssetEdit?.model3d?.('inn')?.A, null, { timeout: 60000 }).catch(() => { });
  const off = await p.evaluate(() => !VillageAssetEdit.exactOf('inn'));
  off ? pass('exact collision is off unless turned on') : fail('exact collision on by default');
  const r = await p.evaluate(async () => {
   VillageAssetEdit.detail.edit('bld:inn', b => { b.c3d = true }); await VillageAssetEdit.refreshExact();
   const VA = VillageAssetEdit, X = VA.exactOf('inn'), M = VA.model3d('inn'); if (!X || !M) return { on: false };
   const site = await (await fetch(M.site)).json(), at = (x, y) => { const q = Building3D.apply(M.A, x, y); return { u: M.centre.u + q[0], v: M.centre.v + q[1] } };
   const door = site.doors.find(d => d.role === 'main'), front = at(door.x, door.y - 1.2), wall = at(-0.65, -1), sq = locations.find(o => o.id === 'square'), s = center(sq);
   const route = routeFree({ u: s.u, v: s.v + 6 }, front);
   const last = route[route.length - 1];
   const res = { on: true, wall: VA.blockedAt(wall.u, wall.v), front: VA.blockedAt(front.u, front.v), reach: !!last && Math.hypot(last.u - front.u, last.v - front.v) < 1.2, steps: route.length };
   VillageAssetEdit.detail.edit('bld:inn', b => { delete b.c3d }); await VillageAssetEdit.refreshExact(); res.offAgain = !VillageAssetEdit.exactOf('inn');
   return res;
  });
  if (!r.on) fail('the inn has no exact collision in the game page');
  else {
   r.wall ? pass('inn: inside the main wall is blocked') : fail('inn: wall not blocked');
   !r.front ? pass('inn: in front of the main door is free') : fail('inn: door front blocked');
   r.reach ? pass('inn: a walk from the square reaches the door (' + r.steps + ' points)') : fail('inn: no route from the square to the door');
   r.offAgain ? pass('turned off again → the red frame decides') : fail('could not turn exact collision off');
  }
  /* b · editor */
  await p.goto('http://localhost:8810/village-town.html?edit=1', { waitUntil: 'load' });
  await p.waitForFunction(() => window.VillageAssetEdit && window.Prop3D, null, { timeout: 60000 });
  await p.waitForTimeout(3000);
  await p.evaluate(async () => { VillageAssetEdit.enter('market'); await new Promise(r => setTimeout(r, 800)); VillageAssetEdit.select([]); await new Promise(r => setTimeout(r, 400)) });
  const id = P3.items().find(i => i.id === 'market-stall-cloth')?.id || P3.items().find(i => (i.site.blocks || []).length > 2)?.id || P3.items()[0].id, kind = P3.kindOf(id, 0);
  if (!(await p.$('#iAdd'))) fail('no ＋ add button in the market items tab');
  else {
   await p.click('#iAdd'); await p.waitForTimeout(500);
   const tile = await p.$('[data-id="' + kind + '"]');
   const hidden = await p.$('[data-id="' + P3.kindOf(id, 90) + '"]');
   tile ? pass('picker lists ' + kind) : fail('picker has no ' + kind);
   !hidden ? pass('other directions are not separate tiles') : fail('picker lists the 90° picture as its own tile');
   if (tile) {
    await tile.click(); await p.waitForTimeout(1200);
    const s1 = await p.evaluate(k => { const key = VillageAssetEdit.frameList().filter(e => e.art === 'v:' + k).pop()?.key; const ov = key && VillageAssetEdit.detail.ov(key); return { key, block: !!ov?.block, zb: ov?.zb?.length || 0 } }, kind);
    s1.key && s1.block && s1.zb ? pass('placed with its red frame from the model (' + s1.zb + ' cells)') : fail('placed prop has no model frame ' + JSON.stringify(s1));
    if (s1.key) {
     await p.evaluate(k => VillageAssetEdit.select([k]), s1.key); await p.waitForTimeout(300);
     await p.keyboard.press('r'); await p.waitForTimeout(800);
     const s2 = await p.evaluate(k => { const e = VillageAssetEdit.frameList().find(x => x.key === k); const ov = VillageAssetEdit.detail.ov(k); return { art: e?.art, zb: JSON.stringify(ov?.zb || []) } }, s1.key);
     s2.art === 'v:' + P3.kindOf(id, 90) ? pass('R turned it to 90°') : fail('R gave ' + s2.art);
     const g90 = JSON.stringify(P3.geo(P3.kindOf(id, 90), {}).zb), g0 = JSON.stringify(P3.geo(kind, {}).zb);
     s2.zb === g90 && g90 !== g0 ? pass('its red frame follows the turned model') : fail('frame after R does not match the 90° model');
     const blk = await p.evaluate(k => { const b = VillageAssetEdit.blocks(); return b.length }, s1.key);
     blk > 0 ? pass('walk blocks rebuilt (' + blk + ' boxes)') : fail('no walk blocks');
    }
   }
  }
  errs.length ? fail('page errors: ' + errs.slice(0, 3).join(' | ')) : pass('no page errors');
 } finally { await b.close() }
 console.log(bad ? bad + ' failed' : 'all passed'); process.exit(bad ? 1 : 0);
})();
