// The blurred town behind an inside map (js/town3d/inside.js `backdrop`): photographs the R18 town round the building, with the building
// itself taken away, for the 4 camera quarters × morning / day / night, then softens it.
//   node tools/bake-inside-backdrop.cjs js/town3d/insides/market-fernvale.json      (dev server on :8123, R18 town models in assets/)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), os = require('os');
(async () => {
  const L = JSON.parse(fs.readFileSync(process.argv[2])), B = L.backdrop, [cx, cz] = B.town, half = [L.floor.w * L.cell + 0.6, L.floor.d * L.cell + 0.6];
  const W = 1600, H = Math.round(W * B.h / B.w), pp = W / B.w, R = 46, tmp = fs.mkdtempSync(os.tmpdir() + '/back-'), out = path.join('assets', B.dir); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: W, height: H } });
  p.on('pageerror', e => console.log('page error', e.message));
  await p.route('**/fernvale-r18d-layout.json', async r => {
    const j = JSON.parse(fs.readFileSync('art-production/fernvale-r18d-layout.json')), off = o => o.id === B.building || o.model === B.building || o.of === B.building || (Math.abs(o.x - cx) < half[0] && Math.abs(o.z - cz) < half[1]);
    for (const k of ['buildings', 'props', 'trees', 'lamps']) j[k] = j[k].filter(o => !off(o));
    await r.fulfill({ json: j });
  });
  await p.goto(`http://localhost:8123/fernvale-r18d-review.html?group=town&box=${cx - R},${cx + R},${cz - R},${cz + R}`);
  await p.waitForFunction('window.ready', null, { timeout: 240000 });
  for (let q = 0; q < 4; q++) for (const time of ['morning', 'day', 'night']) {
    const im = await p.evaluate(o => shot(o).image, { time, cx, cz, pp, turn: q, overview: true, blur: 0 });
    const f = `${tmp}/${B.name}-${q}-${time}.png`; fs.writeFileSync(f, Buffer.from(im.split(',')[1], 'base64'));
    execFileSync('python3', ['-c', `from PIL import Image,ImageFilter as F
im=Image.open('${f}').convert('RGB').filter(F.GaussianBlur(${B.blur || 7})).resize((1400,${Math.round(1400 * H / W)}),Image.LANCZOS);im.save('${path.join(out, `${B.name}-${q}-${time}.webp`)}',quality=82,method=6)`]);
  }
  console.log('baked', out); await b.close(); fs.rmSync(tmp, { recursive: true });
})();
