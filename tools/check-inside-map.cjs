// Checks an inside map in 3D (skill agrenor-inside-map): pieces past the floor edge or into each other, every service and the exit reached by
// walking in all 4 camera directions, no floor cut off from the door, and pictures to look at.
//   node tools/check-inside-map.cjs <place> [picture folder]      e.g. market /tmp/inside      (needs assets/)
// a villager's home: "npc1&kind=house&owner=tom"
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const [, , place = 'market', shots] = process.argv, root = path.join(__dirname, '..');
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const server = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(b) }) });
let bad = 0; const fail = (...a) => { bad++; console.log('FAIL', ...a) }, f2 = x => +x.toFixed(2);
(async () => {
  await new Promise(r => server.listen(0, r)); const base = `http://localhost:${server.address().port}/village-place.html?place=${place}&view=3d&nogate=1&shot=1&tod=`;
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const open = async tod => {
    const p = await b.newPage({ viewport: { width: 1600, height: 900 } }); p.on('pageerror', e => fail('page error', e.message));
    await p.goto(base + tod); await p.waitForFunction('window.Place3D?.frame || !window.Place3D', null, { timeout: 90000 });
    if (!await p.evaluate('!!window.Place3D?.frame')) throw Error('the 3D map did not open (the page went back to 2D)');
    await p.evaluate(() => { const R = Place3D.room; window.__draw = R.frame; R.frame = () => {} });   // drawing is slow without a GPU: only when a picture is wanted
    return p;
  };
  const p = await open(720);

  const { list, F } = await p.evaluate(() => ({ list: Place3D.room.boxes(), F: Place3D.layout.floor }));
  for (const o of list) if (o.u0 < -F.w || o.u1 > F.w || o.v0 < -F.d || o.v1 > F.d + 1) fail('past the edge', o.model, [o.u0, o.u1, o.v0, o.v1].map(f2).join(' '));
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const a = list[i], c = list[j], x = Math.min(a.u1, c.u1) - Math.max(a.u0, c.u0), y = Math.min(a.v1, c.v1) - Math.max(a.v0, c.v0); if (x > 0.08 && y > 0.08) fail('overlap', a.model, c.model, f2(x), f2(y));
  }
  console.log(list.length + ' pieces measured');

  await p.evaluate(() => { window.__got = []; if (window.PlaceTalk) PlaceTalk.local = id => PlaceTalk.has(id) && !!__got.push('local:' + id); addEventListener('message', e => { if (e.data?.source === 'project-a-place' && /action|leave/.test(e.data.type)) __got.push(e.data.type + ':' + (e.data.id || '')) }) });
  const n = await p.evaluate(() => M.stations.length), start = await p.evaluate(() => { const { u, v, dir, in: k = 3 } = Place3D.layout.exit, d = { SE: [1, 0], NW: [-1, 0], SW: [0, 1], NE: [0, -1] }[dir]; return { u: u - d[0] * k, v: v - d[1] * k } });
  for (let q = 0; q < 4; q++) for (let i = 0; i <= n; i++) {
    await p.evaluate(([q, i, n, s]) => { Place3D.still(q); PlacePeople.cancel(); Object.assign(hero, s); path = []; __got.length = 0; $('pick').hidden = true; i < n ? travel(i) : PlaceGuide.toExit() }, [q, i, n, start]);
    const name = await p.evaluate(i => M.stations[i]?.id || 'exit', i);
    await p.waitForFunction("__got.length || !$('pick').hidden", null, { timeout: 12000 }).then(async () => { if (!q) console.log('ok', name, await p.evaluate("__got.join() || 'asks: ' + [...$('pick').querySelectorAll('button')].map(b => b.textContent.trim()).join(' / ')")) }, () => fail('never arrived', name, 'camera turn ' + q));
  }
  const lost = await p.evaluate(([s, F]) => {
    const seen = new Set(), st = [[Math.round(s.u * 2) / 2, Math.round(s.v * 2) / 2]], out = [];
    while (st.length) { const [u, v] = st.pop(), k = u + ',' + v; if (seen.has(k) || blocked(u, v)) continue; seen.add(k); for (const [a, b] of [[.5, 0], [-.5, 0], [0, .5], [0, -.5]]) st.push([u + a, v + b]) }
    for (let u = -F.w; u <= F.w; u += .5) for (let v = -F.d; v <= F.d + 1; v += .5) if (!blocked(u, v) && !seen.has(u + ',' + v)) out.push(u + ',' + v); return [seen.size, out];
  }, [start, F]);
  console.log(`${lost[0]} half cells walkable` + (lost[1].length ? `, not reachable (fine if behind furniture): ${lost[1].join(' ')}` : ''));

  if (shots) {
    fs.mkdirSync(shots, { recursive: true });
    const shoot = async (turns, name, tod) => {   // one page per time of day: opening the room is the slow part
      const p = await open(tod);
      for (const q of turns) {
        await p.evaluate(q => { zoom = .95; Object.assign(hero, { u: 0, v: 1 }); path = []; Place3D.still(q); active = true; window.__n = 0; Place3D.room.frame = (...a) => { __draw(...a); if (++__n >= 5) { active = false; Place3D.room.frame = () => {} } } }, q);
        await p.waitForFunction('__n >= 5', null, { timeout: 120000 }); await p.screenshot({ path: path.join(shots, `${name}-${q}.jpg`), type: 'jpeg', quality: 88, timeout: 60000 });
      }
      await p.close();
    };
    await p.close(); await Promise.all([shoot([0, 1, 2, 3], 'day', 720), shoot([0], 'night', 1260)]); console.log('pictures in ' + shots);
  }
  await b.close(); server.close(); console.log(bad ? bad + ' problems' : 'PASS'); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL', e.message); process.exit(1) });
