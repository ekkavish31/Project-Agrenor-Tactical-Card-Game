// The blurred town behind an inside map (js/town3d/inside.js `backdrop`): photographs the R18 town round the building, with the building
// itself taken away, for the 4 camera quarters × morning / day / night, then ties it to the room (soften-backdrop.py): sharp at the walls,
// softer and dimmer further out.   TURN=0 bakes one quarter; four at once is quickest.
//   node tools/bake-inside-backdrop.cjs js/town3d/insides/market-fernvale.json      (dev server on :8123, R18 town models in assets/)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), os = require('os');
(async () => {
  const L = JSON.parse(fs.readFileSync(process.argv[2])), B = L.backdrop, [cx, cz] = B.town, half = [L.floor.w * L.cell + 0.6, L.floor.d * L.cell + 0.6];
  const W = B.px || 3300, H = Math.round(W * B.h / B.w), pp = W / B.w, R = 46, tmp = fs.mkdtempSync(os.tmpdir() + '/back-'), out = path.join('assets', B.dir); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: W, height: H } });
  p.on('pageerror', e => console.log('page error', e.message));
  let q = 0;
  // a roof or tree top between the camera and the room would be cut off by the low front wall: leave those out of this quarter's picture
  const cuts = (o, tall, wide) => {
    const az = Math.PI / 4 + q * Math.PI / 2, dx = o.x - cx, dz = o.z - cz, sn = Math.sin(az), cs = Math.cos(az);
    if (dx * sn + dz * cs < 0) return false;
    for (let up = 0; up <= tall; up += 0.5) for (const side of [-wide, 0, wide]) { const k = up * Math.sqrt(3), x = dx - sn * k + cs * side, z = dz - cs * k - sn * side; if (Math.abs(x) < half[0] && Math.abs(z) < half[1]) return true }
    return false;
  };
  await p.route('**/fernvale-r18d-layout.json', async r => {
    const j = JSON.parse(fs.readFileSync('art-production/fernvale-r18d-layout.json')), off = o => o.id === B.building || o.model === B.building || o.of === B.building || (Math.abs(o.x - cx) < half[0] + 1 && Math.abs(o.z - cz) < half[1] + 1);
    for (const [k, tall, wide] of [['buildings', 10, 5], ['props', 4.5, 0.5], ['trees', 7, 2], ['lamps', 4.5, 0.4]]) j[k] = j[k].filter(o => !off(o) && !cuts(o, tall, wide));
    await r.fulfill({ json: j });
  });
  for (; q < 4; q++) {
   if (process.env.TURN && +process.env.TURN !== q) continue;
   await p.goto(`http://localhost:8123/fernvale-r18d-review.html?group=town&box=${cx - R},${cx + R},${cz - R},${cz + R}`);
   await p.waitForFunction('window.ready', null, { timeout: 240000 });
   // rise: the sub-maps look down at 30°, the 3D town at 39°; with the town's own angle its streets do not run along the walls
   for (const time of ['morning', 'day', 'night']) {
    const im = await p.evaluate(o => shot(o).image, { time, cx, cz, pp, turn: q, overview: true, blur: 0, rise: Math.tan(Math.PI / 6) });
    const f = `${tmp}/${B.name}-${q}-${time}.png`; fs.writeFileSync(f, Buffer.from(im.split(',')[1], 'base64'));
    execFileSync('python3', [path.join(__dirname, 'buildings/fernvale-r18d/soften-backdrop.py'), f, path.join(out, `${B.name}-${q}-${time}.webp`),
      JSON.stringify({ pp, turn: q, half: [(L.floor.w * L.cell) + 0.36, (L.floor.d + 0.5) * L.cell + 0.36], far: B.blur, dim: time === 'night' ? 0.35 : 0.42 })]);
   }
  }
  console.log('baked', out); await b.close(); fs.rmSync(tmp, { recursive: true });
})();
