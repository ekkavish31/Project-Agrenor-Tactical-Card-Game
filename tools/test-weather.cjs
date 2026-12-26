/* node tools/test-weather.cjs · the sky of the towns and battlefields (js/weather.js) without a browser */
const assert = require('assert'), W = require('../js/weather.js'), G = require('../js/garden.js');
const lands = Object.keys(W.LAND);
for (let d = 1; d <= 400; d++) {
  assert.strictEqual(W.wetDay(d), G.rain(d), 'day ' + d + ': the farm and the sky disagree about rain');
  let rain = 0; for (let m = 360; m < 1080; m += 10) rain = Math.max(rain, W.at('talchor', d, m).rain);
  if (G.rain(d)) assert(rain > .3, 'day ' + d + ' waters the plots but no rain is seen by day'); else for (let m = 0; m < 1440 - 180; m += 30) assert.strictEqual(W.at('talchor', d, m).rain, 0, 'rain on the dry day ' + d);
  for (let m = 0; m < 1440; m += 60) assert(W.at('talchor', d, m, { dry: true }).rain === 0, 'rain in the prologue');
}
for (const l of lands) {
  let last = null, seen = new Set();
  for (let t = 0; t < 1440 * 30; t += 5) { const o = W.at(l, 1 + Math.floor(t / 1440), t % 1440); seen.add(o.kind);
    for (const k of ['wind', 'rain', 'snow', 'fog', 'cloud', 'dust', 'ash']) { assert(o[k] >= 0 && o[k] <= 1, l + ' ' + k + ' ' + o[k]); if (last) assert(Math.abs(o[k] - last[k]) < .25, `${l} ${k} jumps at ${t}`) }
    assert(Math.abs(Math.hypot(...o.dir) - 1) < 1e-9); if (last) assert(Math.hypot(o.dir[0] - last.dir[0], o.dir[1] - last.dir[1]) < .05, l + ': the wind jumps round'); last = o }
  if (l !== 'indoor') assert(seen.size >= 3, l + ' has only ' + [...seen]);
  if (l === 'snow') assert(!seen.has('rain')); else assert(!seen.has('snow'), l + ' has snow');
}
assert.deepStrictEqual(W.at('lake', 9, 500), W.at('lake', 9, 500));
assert.strictEqual(W.landOf('nulasa~low'), 'snow'); assert.strictEqual(W.landOf(null), 'talchor'); assert.strictEqual(W.groundOf('mine'), 'indoor');
console.log('weather: ok ·', lands.length, 'lands, 400 days');
