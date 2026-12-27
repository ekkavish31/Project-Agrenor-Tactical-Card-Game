/* v98.1574 · the 3D performance check without a browser: the verdict (js/perf-advice.js) and the pages and buttons it needs */
const assert = require('assert'), fs = require('fs'), path = require('path'), A = require('../js/perf-advice.js'), read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const S = o => ({ frames: 500, secs: 9, slow: 0, worst: 40, hidden: false, cpu: 5, gpu: 6, tris: 4e6, calls: 200, ...o });
const scene = (name, o, more) => ({ id: name, name, kind: 'town', ok: true, is3d: true, load: 5, mb: 40, netMb: 0, files: 200, still: S(o), move: S(o), mem: { tex: 3e8, buf: 1e8, rt: 5e7 }, heap: 2e8, ...more });
const report = (scenes, gpu = 'ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 (0x00002503) Direct3D11 vs_5_0 ps_5_0, D3D11)') => ({ v: 'v0', at: 0, mode: 'quick', gpu: A.gpu(gpu), screen: { w: 1920, h: 1080, dpr: 1, hz: 60 }, cores: 8, ram: 16, browser: 'Chrome', scenes });
assert.deepEqual(A.gpu('ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 (0x00002503) Direct3D11 vs_5_0 ps_5_0, D3D11)'), { name: 'NVIDIA GeForce RTX 3060', soft: false, weak: false });
assert.equal(A.gpu('ANGLE (Intel, Intel(R) UHD Graphics 620 (0x00003EA0) Direct3D11 vs_5_0 ps_5_0, D3D11)').weak, true); assert.equal(A.gpu('ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)').soft, true); assert.equal(A.gpu('').soft, true);
assert.equal(A.level(S({ fps: 60, low1: 45 })), 'good'); assert.equal(A.level(S({ fps: 60, low1: 12 })), 'ok'); assert.equal(A.level(S({ fps: 22, low1: 12 })), 'bad');
assert.equal(A.limit(S({ gpu: 30, cpu: 8 })), 'gpu'); assert.equal(A.limit(S({ gpu: 5, cpu: 28 })), 'cpu'); assert.equal(A.limit(S({ gpu: null, cpu: 5 })), null);
assert.equal(A.judge(report([scene('ก', { fps: 60, low1: 50 })])).level, 'good'); assert.equal(A.judge(report([scene('ก', { fps: 60, low1: 50 }), scene('ข', { fps: 18, low1: 9, gpu: 50 })])).level, 'bad');
assert.equal(A.judge(report([scene('ก', { fps: 60, low1: 50 })], 'llvmpipe (LLVM 15)')).level, 'none', 'a browser without a graphics card gets no verdict'); assert.match(A.judge(report([scene('ก', { fps: 60, low1: 50 }), { id: 'x', name: 'ข', ok: false, err: 'พัง' }])).text, /เปิดไม่ได้: ข/);
assert.match(A.text(report([scene('ก', { fps: 60, low1: 50 })])), /เฉลี่ย 60 fps/);
/* the counters must wrap WebGL before a page makes its first canvas, so the probe is the first script of every page the check opens */
for (const f of ['index.html', 'village-town.html', 'village-3d.html', 'village-place.html', 'place-interior.html', 'battle-field.html', 'world-map.html', 'perf-check.html']) { const t = read(f), first = t.match(/<script[^>]*src="(js\/(?!perf-check)[^"?]+)/)?.[1]; assert.equal(first, 'js/bench-probe.js', f + ' loads ' + first + ' first') }
/* v98.1701 · F2 is heard only where js/dev-window.js is loaded: every page the game shows in a frame needs it (the 3D town and the world map had none) */
for (const f of ['index.html', 'village-3d.html', 'village-town.html', 'village-place.html', 'place-interior.html', 'battle-field.html', 'world-map.html']) assert.ok(read(f).includes('js/dev-window.js?v='), f + ' loads the developer window key');
const settings = read('js/settings.js'); for (const t of ['PerfTools.dev()', 'PerfTools.perf()', 'PerfTools.play(', 'PerfTools.loop()']) assert.ok(settings.includes(t), 'Settings has ' + t);
/* every town of the game is in the full check, with the name the game shows */
const names = [...read('js/perf-check.js').matchAll(/\['([a-z]+)', '([^']+)'\]/g)].map(m => [m[1], m[2]]), S0 = read('js/settlements.js');
for (const id of ['thornwatch', 'willowshore', 'brookmere', 'vinehollow', 'lakenhold', 'northgate', 'deepcairn', 'haven', 'nirasa', 'nolasa', 'palasa', 'nulasa']) { const mine = names.find(n => n[0] === id)?.[1], game = S0.match(new RegExp('\\b' + id + ": \\{ name: '([^']+)'"))?.[1]; assert.ok(mine && game && game.includes(mine), id + ': ' + mine + ' / ' + game) }
console.log('PASS perf-check');
