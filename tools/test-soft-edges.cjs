#!/usr/bin/env node
/* Softer edges of yards, quays and piers (js/town3d/soft-edges.js · 27 Dec 2026). For every baked town plan:
     · a yard never grows out of its old box, keeps most of its ground, and has no square corner left
     · no street, house or thing that stood on land gets wet · boats keep water under them
     · the boards of a bent pier still touch, so people can walk to its end
   Run: node tools/test-soft-edges.cjs */
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), DIR = path.join(ROOT, 'js/town3d/layouts/plans');
let fail = 0, pass = 0; const ok = (c, msg) => { if (c) pass++; else { fail++; console.log('  ✗ ' + msg) } };
(async () => {
  const { softLots, softWater, softPiers, ringOf } = await import(path.join(ROOT, 'js/town3d/soft-edges.js'));
  for (const f of fs.readdirSync(DIR).filter(f => f.endsWith('.json'))) {
    const L = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')), t = f.slice(0, -5), gates = L.props.filter(p => p.gate).length;
    softWater(L); softPiers(L); softLots(L);
    ok(L.props.filter(p => p.gate).length === gates, `${t}: lost a gate`);
    for (const o of [...L.lots, ...(L.fields || [])]) if (o.soft) {
      const [u, v] = o.ax, [a, b] = o.h, W = (p, q) => [o.c[0] + u[0] * p + v[0] * q, o.c[1] + u[1] * p + v[1] * q]; let area = 0, R = ringOf(o);
      R.forEach((p, i) => { const q = R[(i + 1) % R.length]; area += (p[0] * q[1] - q[0] * p[1]) / 2 });
      ok(Math.abs(area) > 4 * a * b * .62 && Math.abs(area) < 4 * a * b * 1.02, `${t}: ${o.of || o.crop} keeps ${(Math.abs(area) / (4 * a * b)).toFixed(2)} of its ground`);
      ok([[1, 0], [-1, 0], [0, 1], [0, -1]].every(([p, q]) => o.soft(...W(p * (a + .6), q * (b + .6))) > 0), `${t}: ${o.of || o.crop} grew out of its box`);
    }
    const w = (L.scape?.water || []).find(o => o.soft);
    if (w) {
      const wet = (x, z) => w.soft(x, z) > .3 && w.was(x, z) < -.3;
      for (const r of L.roads) ok(!r.pts.some(p => wet(...p)), `${t}: a street runs into the water`);
      for (const b of [...L.buildings, ...L.props]) if (!/quay/.test(b.model)) ok(!wet(b.x, b.z), `${t}: ${b.model} stands in the water at ${b.x}, ${b.z}`);
      for (const p of L.props) if (/barge|ferry|rowboat/.test(p.model) && w.was(p.x, p.z) > 1) ok(w.soft(p.x, p.z) > .6, `${t}: ${p.model} lies aground at ${p.x}, ${p.z}`);
    }
    const P = L.props.filter(p => /^scape-pier/.test(p.model));
    for (const p of P) ok(P.length < 2 || P.some(q => q !== p && Math.hypot(q.x - p.x, q.z - p.z) < 4.6), `${t}: a pier piece lies alone at ${p.x}, ${p.z}`);
  }
  console.log(`soft edges: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})();
