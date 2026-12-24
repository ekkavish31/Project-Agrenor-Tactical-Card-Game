// Quick pictures of inside maps (skill agrenor-inside-map) while modelling: the rooms alone, without the town round them, several in one sheet.
//   node tools/preview-inside.cjs <out.jpg> <layout[@turn][:n]> …     e.g. /tmp/houses.jpg house-tom house-tom@2 bakery-fernvale:n        (:n = night; needs assets/)
// A layout is js/town3d/insides/<layout>.json. For the finished picture with the town, and for walking, use tools/check-inside-map.cjs.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const [, , out, ...rooms] = process.argv, root = path.join(__dirname, '..'), opt = k => +(process.env[k] || 0);
const W = opt('W') || 960, H = opt('H') || 640, COLS = opt('COLS') || Math.min(3, rooms.length), ZOOM = +(process.env.ZOOM || 1);
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp' }, NONE = { half: 60, plaza: null, roads: [], paths: [], lots: [], buildings: [], props: [], lamps: [], trees: [], plots: [], fields: [], beds: [] };
const server = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  if (u === '/preview') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end('<body style="margin:0;background:#4f6a35"><script src="js/vendor/three-glb.js"></script><canvas id=c></canvas>') }
  if (/^\/js\/town3d\/layouts\/.*\.json$/.test(u)) { const p = JSON.parse(fs.readFileSync(path.join(root, u))); r.writeHead(200, { 'content-type': 'application/json' }); return r.end(JSON.stringify({ ...p, ...NONE, half: p.half, plaza: p.plaza, square: p.square })) }
  fs.readFile(path.join(root, u), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPE[path.extname(u)] || 'application/octet-stream' }); r.end(b) });
});
(async () => {
  await new Promise(r => server.listen(0, r)); const base = `http://localhost:${server.address().port}/`, b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const shots = {}, todo = [...new Set(rooms.map(r => r.split(/[@:]/)[0]))];
  await Promise.all([0, 1, 2].map(async () => { for (let id; id = todo.shift();) {
    const p = await b.newPage({ viewport: { width: W, height: H } }); p.on('pageerror', e => console.log(id, e.message)); p.on('console', m => m.type() === 'error' && !/404/.test(m.text()) && console.log(id, m.text().slice(0, 300)));
    await p.goto(base + 'preview');
    for (const r of rooms.filter(r => r.split(/[@:]/)[0] === id)) {
      const turn = +(r.match(/@(\d)/)?.[1] || 0), night = /:n/.test(r) ? 1 : 0;
      const err = await p.evaluate(async ([id, turn, night, W, H, Z]) => { try {
        const L = window.L ||= await fetch(`js/town3d/insides/${id}.json`).then(r => r.json()), { openInside } = await import('/js/town3d/inside.js');
        const room = window.room ||= await openInside(document.getElementById('c'), L, { night, keep: true }); room.size(W, H, 1); room.setNight(night);
        const span = (L.floor.w + L.floor.d) * L.cell * 1.5; room.view({ u: L.center[0], v: L.center[1] + .3, ppu: W / span * Z, angle: turn }); room.focus(0, .5); for (let i = 1; i < 3; i++) room.frame(i * 16, [], 1, 1);
      } catch (e) { return e.message } }, [id, turn, night, W, H, ZOOM]);
      if (err) console.log(id, err); shots[r] = (await p.screenshot({ type: 'jpeg', quality: 90 })).toString('base64');
    }
    await p.close();
  } }));
  const p = await b.newPage({ viewport: { width: W * COLS, height: H * Math.ceil(rooms.length / COLS) } });
  await p.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(${COLS},${W}px)">` + rooms.map(r => `<div style="position:relative;height:${H}px"><img src="data:image/jpeg;base64,${shots[r]}"><b style="position:absolute;left:8px;top:6px;font:bold 18px sans-serif;color:#fff;text-shadow:0 0 4px #000">${r}</b></div>`).join(''));
  await p.screenshot({ path: out, type: 'jpeg', quality: 88 }); await b.close(); server.close(); console.log(out);
})().catch(e => { console.log(e); process.exit(1) });
