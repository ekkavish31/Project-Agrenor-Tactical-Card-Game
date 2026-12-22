#!/usr/bin/env node
/* 22 Dec 2026 · Can the player walk from the town gate to every place of a 3D town? Opens village-3d.html?town=<id>[&district=<d>] and asks
   the page's own walk grid for a path from the gate to the spot in front of each door, notice board, camp and district gate.
   Needs assets/ and a static server on the repo root: node tools/check-town-doors-3d.cjs [port] [town[~district] …]   exit code 1 when a place cannot be reached */
const { chromium } = require('playwright');
(async () => {
  const args = process.argv.slice(2), port = /^\d+$/.test(args[0] || '') ? +args.shift() : 8810; let bad = 0;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  await Promise.all(args.map(async t => {
    const [id, d] = t.split('~'), p = await b.newPage({ viewport: { width: 320, height: 200 } });
    p.on('pageerror', e => { bad++; console.log(t, 'page error', e.message.slice(0, 200)) });
    await p.goto(`http://localhost:${port}/village-3d.html?town=${id}${d ? '&district=' + d : ''}&q=low`);
    await p.waitForFunction(() => window.V3D && window.V3D.PLACES, null, { timeout: 100000 });
    const r = await p.evaluate(() => { const { NAV, PLACES, L } = window.V3D, g = PLACES.find(P => P.gate), out = [];
      for (const P of PLACES) { if (P === g) continue; const w = NAV.findPath(g.stand[0], g.stand[1], P.stand[0], P.stand[1]), e = w[w.length - 1];
        const off = e ? Math.hypot(e[0] - P.stand[0], e[1] - P.stand[1]) : 1e9, reach = Math.hypot(P.stand[0] - P.door.x, P.stand[1] - P.door.z);
        if (off > 1 || reach > 4) out.push(`${P.key} (${e ? 'path stops ' + off.toFixed(1) + ' m short' : 'no path'}, door ${reach.toFixed(1)} m away)`) }
      return { n: PLACES.length, keys: PLACES.map(P => P.key).join(' '), gate: !!L.props.find(q => q.gate), out } });
    if (r.out.length) bad++;   // a town whose theme has no gate model keeps an open road end
    console.log(t.padEnd(18), r.n, 'places', r.gate ? '' : '(open road end)', r.out.length ? 'UNREACHABLE: ' + r.out.join(', ') : 'all reachable', '·', r.keys); await p.close();
  }));
  await b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1) });
