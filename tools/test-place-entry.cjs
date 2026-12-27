/* node tools/test-place-entry.cjs [house-hilda …]
   v98.1702 · "เข้าบ้านฮิลดาแล้วติดโต๊ะ": in every 3D inside (js/town3d/insides/*.json) the hero must come in on free floor and be able to walk on.
   The real page and js/place-3d.js run; only the drawing (js/town3d/inside.js) is a stand-in, so no WebGL and no models are needed. */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), DIR = path.join(ROOT, 'js/town3d/insides'), only = process.argv.slice(2);
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
const STUB = `export async function openInside(c, L) { let q = { u: 0, v: 0, ppu: 60 }; return { view(p) { q = p }, screen: (u, v) => [((u - q.u) - (v - q.v)) * q.ppu * .55, ((u - q.u) + (v - q.v)) * q.ppu * .28],
  ray: (x, y) => { const a = x / (q.ppu * .55), b = y / (q.ppu * .28); return { u: q.u + (a + b) / 2, v: q.v + (b - a) / 2 } }, frame() {}, size() {}, quality() {}, setNight() {}, focus() {}, ring() {}, path() {}, boxes: () => [] } }`;
const server = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('town3d/inside.js')) { r.writeHead(200, { 'content-type': TYPE['.js'] }); return r.end(STUB) }
  fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(b) });
});
(async () => {
  await new Promise(r => server.listen(0, r)); const b = await chromium.launch(), rooms = fs.readdirSync(DIR).map(f => f.replace('.json', '')).filter(n => !only.length || only.includes(n)); let fails = 0;
  const check = async name => {
    const house = name.match(/^house-(.+)/), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), bad = []; await p.route(/\.(webp|png|jpg|mp3|ogg|woff2?)(\?|$)/, r => r.abort()); p.on('pageerror', e => bad.push('page error ' + e.message));
    await p.goto(`http://localhost:${server.address().port}/village-place.html?${house ? 'place=npc1&kind=house&owner=' + house[1] : 'place=' + name.replace('-fernvale', '')}&view=3d&nogate=1`, { waitUntil: 'domcontentloaded' });
    await p.waitForFunction('window.Place3D?.frame', null, { timeout: 60000 });
    bad.push(...await p.evaluate(async () => {
      const bad = [], at = p => p.u.toFixed(2) + ',' + p.v.toFixed(2), wait = ms => new Promise(r => setTimeout(r, ms)), way = (a, b) => route(a, b).length > 0 || Math.hypot(a.u - b.u, a.v - b.v) < .5;
      const start = { u: hero.u, v: hero.v }, F = M.floor;
      if (blocked(hero.u, hero.v)) bad.push('comes in inside furniture at ' + at(hero));
      const goals = [['the exit', exitSpot()], ...M.stations.map(s => [s.id, door(s)])];
      for (const [n, g] of goals) if (!way(start, g)) bad.push('no way from the entrance to ' + n);
      /* close to a table, off the half-cell grid the route is planned on: a click must still walk */
      let stuck = 0, first = ''; for (let u = -F.w + .4; u < F.w; u += .23) for (let v = -F.d + .4; v < F.d + .6; v += .23) {
        const q = { u, v }; if ([[0, 0], [.06, 0], [-.06, 0], [0, .06], [0, -.06]].some(([a, b]) => blocked(u + a, v + b))) continue;   /* a crack between two pieces is not a place to stand */
        if (!way(q, exitSpot()) && way({ u: Math.floor(u * 2) / 2, v: Math.floor(v * 2) / 2 }, exitSpot())) { stuck++; first ||= at(q) } }
      if (stuck) bad.push(stuck + ' free spots beside furniture from which a click does not walk, e.g. ' + first);
      /* put back inside a table (an old temporary save): the hero steps out by himself */
      const t = M.stations[0]; ResumeHook.set({ u: t.u, v: t.v }); await wait(400); if (blocked(hero.u, hero.v)) bad.push('stays inside ' + t.id + ' after a load'); else if (!way(hero, exitSpot())) bad.push('is put where there is no way out');
      return bad;
    }));
    await p.close(); if (bad.length) fails++; console.log((bad.length ? '✗ ' : '✓ ') + name + (bad.length ? ' · ' + bad.join(' · ') : ''));
  };
  const q = rooms.slice(); await Promise.all([0, 1, 2, 3].map(async () => { while (q.length) { const n = q.shift(); await check(n).catch(e => { fails++; console.log('✗ ' + n + ' · ' + e.message.split('\n')[0]) }) } }));
  await b.close(); server.close(); console.log(fails ? fails + ' rooms fail' : 'PASS · ' + rooms.length + ' rooms'); process.exit(fails ? 1 : 0);
})();
