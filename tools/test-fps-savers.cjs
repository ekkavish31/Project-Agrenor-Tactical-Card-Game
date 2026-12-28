/* v98.1665 · what makes the 3D pages lighter without being seen:
   1) js/town3d/pace.js halves only fast screens, and rests at 30 when nobody touches the town   2) js/town3d/quality.js starts a new computer at the step its first pictures fit
   3) js/town3d/actors3d.js paints a person again only when he can look different, and never shows one person's picture at another's place */
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), { pathToFileURL } = require('node:url');
const ROOT = path.join(__dirname, '..'), load = f => import(pathToFileURL(path.join(ROOT, f)));
let now = 0; Object.defineProperty(globalThis, 'performance', { value: { now: () => now }, configurable: true });
const store = {}; globalThis.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v } }; globalThis.addEventListener = () => { };

(async () => {
  { const { makePace } = await load('js/town3d/pace.js'), ev = {}, P = makePace({ addEventListener: (e, f) => { ev[e] = f } });
    const fps = (hz, moving, secs = 2) => { let last = now, n = 0; for (let i = 0; i < hz * secs; i++) { now += 1000 / hz; if (P.skip(now, last, moving)) continue; last = now; n++ } return Math.round(n / secs) };
    for (const [hz, want] of [[60, 60], [75, 75], [90, 90], [120, 60], [144, 72]]) assert.equal(fps(hz, true), want, hz + ' Hz');
    fps(60, false, 4); assert.equal(P.idle, true); assert.equal(fps(60, false), 30, 'a town nobody touches'); assert.equal(fps(120, false), 30); ev.pointermove(); assert.equal(P.skip(now + 17, now, false), false, 'awake at the first touch') }

  { const { makeQuality, STEPS } = await load('js/town3d/quality.js'), start = ms => { delete store.t; const q = makeQuality(() => { }, { last: 't' }); assert.equal(q.fresh, true); q.begin(ms); return q };
    assert.equal(start(6).index, 0, 'a fast computer keeps the best picture'); assert.equal(start(18).index, 1); assert.equal(start(300).index, STEPS.length - 1);
    const q = start(18); assert.equal(q.fresh, false, 'asked once'); q.begin(900); assert.equal(q.index, 1); assert.equal(makeQuality(() => { }, { last: 't' }).index, 1, 'remembered');
    store['projectA.quality3d'] = 'high'; assert.equal(makeQuality(() => { }, { last: 't2' }).fresh, false, 'a quality chosen by the player is his'); delete store['projectA.quality3d'] }

  { const V = () => ({ set() { }, copy() { }, setX() { }, setY() { }, getX: () => 0, getY: () => 0 });
    class Obj { constructor(g, m) { this.geometry = g; this.material = m || g; this.position = V(); this.scale = V(); this.center = V(); this.rotation = {}; this.matrix = V(); this.layers = V() } }
    class Mat { constructor(o) { Object.assign(this, o); this.userData = {} } }
    const THREE = { PlaneGeometry: class { attributes = { uv: V(), position: V() } }, Mesh: Obj, Sprite: Obj, MeshBasicMaterial: Mat, SpriteMaterial: Mat, Color: Mat, Vector2: class { set() { } }, CanvasTexture: class { constructor(c) { this.image = c } dispose() { } } };
    globalThis.window = { MapScale: { get: () => 1 } }; globalThis.document = { createElement: () => { const c = { pic: '' }; c.getContext = () => ({ setTransform() { }, clearRect() { c.pic = '' }, put(s) { c.pic += s } }); return c } };
    const { makeActors } = await load('js/town3d/actors3d.js'), S = { userData: {}, all: [], add(o) { this.all.push(o) } }, A = makeActors(THREE, S), opt = { k: 1, ppu: 40, sharp: 1.5, feet: d => [d.x, 0, 0], toward: { x: 0, y: 1, z: 0 }, onScreen: ([x]) => x < 100 };
    const who = (key, more = {}) => ({ key, x: 1, y: 1, look: 'S', draw: g => g.put(key || 'thing'), ...more }), shown = () => S.all.filter(o => o.visible && o.material.map && !o.name).map(o => o.material.map.image.pic).sort();
    const frame = (ms, ...list) => { now += ms; const n = A.draw.painted; A.draw(list, opt); return A.draw.painted - n };
    assert.equal(frame(16, who('a'), who('b'), who('c')), 3); assert.equal(frame(16, who('c'), who('a'), who('b')), 0, 'another order: nobody is painted'); assert.deepEqual(shown(), ['a', 'b', 'c']);
    assert.equal(frame(16, who('a', { look: 'N' }), who('b'), who('c')), 1, 'he turned'); assert.equal(frame(16, who('b'), who('c')), 0); assert.deepEqual(shown(), ['b', 'c'], 'who left is hidden');
    assert.equal(frame(16, who('d'), who('b'), who('c')), 1); assert.deepEqual(shown(), ['b', 'c', 'd']); assert.equal(frame(16, who('d', { x: 500 }), who('b'), who('c')), 0, 'off the screen'); assert.deepEqual(shown(), ['b', 'c']);
    assert.equal(frame(16, who(), who('d'), who('b'), who('c')), 2, 'who comes back is painted; a thing without a key always is'); assert.deepEqual(shown(), ['b', 'c', 'd', 'thing']);
    let n = 0; for (let i = 0; i < 60; i++) n += frame(1000 / 60, who('b')); assert(n >= 8 && n <= 11, 'standing: about 10 a second, was 60: ' + n); n = 0; for (let i = 0; i < 60; i++) n += frame(1000 / 60, who('b', { moving: true })); assert(n >= 29 && n <= 31, 'walking: 30 a second: ' + n) }

  /* v98.1703 · a picture that comes back (d.still) is painted once for everybody who shows it, and the bob only moves the quad */
  { const V = () => ({ set() { }, copy() { }, setX() { }, setY() { }, getX: () => 0, getY: () => 0, y: 0 });
    class Obj { constructor(g, m) { this.geometry = g; this.material = m || g; this.position = V(); this.scale = V(); this.center = V(); this.rotation = {}; this.matrix = V(); this.layers = V() } }
    class Mat { constructor(o) { Object.assign(this, o); this.userData = {} } } let gone = 0;
    const THREE = { PlaneGeometry: class { attributes = { uv: V(), position: V() } }, Mesh: Obj, Sprite: Obj, MeshBasicMaterial: Mat, SpriteMaterial: Mat, Color: Mat, Vector2: class { set() { } }, CanvasTexture: class { constructor(c) { this.image = c } dispose() { gone++ } } };
    const { makeActors } = await load('js/town3d/actors3d.js'), S = { userData: {}, all: [], add(o) { this.all.push(o) } }, A = makeActors(THREE, S, { keep: 2e6 }), opt = { k: 1, ppu: 40, sharp: 1.5, feet: () => [0, 0, 0], toward: { x: 0, y: 1, z: 0 } };
    const folk = (key, pic, bob = 0) => ({ key, x: 1, y: 1, look: '', moving: true, still: () => pic && { key: pic, bob }, draw: (g, still) => g.put(still ? pic : key + ' himself') }), shown = () => S.all.filter(o => o.visible && !o.name).map(o => o.material.map.image.pic).sort();
    const frame = (...list) => { now += 40; const n = A.draw.painted; A.draw(list, opt); return A.draw.painted - n };
    assert.equal(frame(folk('a', 'step1'), folk('b', 'step1')), 1, 'two people, one picture'); assert.deepEqual(shown(), ['step1', 'step1']);
    assert.equal(frame(folk('a', 'step2'), folk('b', 'step1')), 1); assert.equal(frame(folk('a', 'step1', 1), folk('b', 'step2')), 0, 'the walk comes round: nothing is painted'); assert.deepEqual(shown(), ['step1', 'step2']);
    const y = S.all.filter(o => o.visible && !o.name).map(o => o.center.y); assert(y[0] < y[1], 'the bob lifts the quad'); assert(S.userData.sunCards.every(c => !c.visible || /^step/.test(c.material.map.image.pic)), 'his shadow has the same picture');
    assert.equal(frame(folk('a', null), folk('b', 'step2')), 1, 'who shines or fades is painted by himself'); assert.deepEqual(shown(), ['a himself', 'step2']);
    for (let i = 0; i < 40; i++) frame(folk('a', 'p' + i)); assert(A.kept().bytes <= 2.5e6 && gone > 10, 'old pictures leave the graphics card'); A.forget(); assert.equal(A.kept().n, 0) }

  /* v98.1719 · solid models: a flat wall loses its inner corners, a bar thinner than the error stays */
  { const { lists } = await load('js/town3d/lod-worker.js'), { ERR } = await load('js/town3d/far-models.js'), P = [], N = [], I = [];
    const face = (o, a, b, n, k) => { const f = P.length / 3; for (let j = 0; j <= k; j++) for (let i = 0; i <= k; i++) { P.push(...[0, 1, 2].map(c => o[c] + a[c] * i / k + b[c] * j / k)); N.push(...n) } for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) { const q = f + j * (k + 1) + i; I.push(q, q + 1, q + k + 2, q, q + k + 2, q + k + 1) } };
    const block = (x, y, z, w, h, d, k) => { face([x, y, z + d], [w, 0, 0], [0, h, 0], [0, 0, 1], k); face([x + w, y, z], [-w, 0, 0], [0, h, 0], [0, 0, -1], k); face([x, y, z], [0, 0, d], [0, h, 0], [-1, 0, 0], k); face([x + w, y, z + d], [0, 0, -d], [0, h, 0], [1, 0, 0], k); face([x, y + h, z + d], [w, 0, 0], [0, 0, -d], [0, 1, 0], k); face([x, y, z], [w, 0, 0], [0, 0, d], [0, -1, 0], k) };
    block(0, 0, 0, 4, 3, .3, 12); const bar = P.length / 3; block(6, 0, 0, .015, 1.2, .015, 4); const plain = a => ({ a: new Float32Array(a), w: 3, o: 0, q: 1 });
    const l = await lists({ ix: new Uint32Array(I), n: P.length / 3, s: [1, 1, 1], p: plain(P), nor: plain(N), err: ERR }); assert.equal(l.length, ERR.length); assert(l[1].length < I.length / 8, 'a wall gets light: ' + l[1].length + ' of ' + I.length);
    for (const x of l.slice(0, 3)) { const y = [...x].filter(v => v >= bar).map(v => P[v * 3 + 1]); assert(Math.max(...y) - Math.min(...y) > 1.15, 'the thin bar is still there, in full height') }
    // a leaf of two sheets back to back (cut along different diagonals or the same): simplified as a closed body it vanished
    for (const other of [0, 1]) { const Q = [0, 0, 0, .08, 0, 0, .08, .3, 0, 0, .3, 0], two = [...Q, ...Q], nn = [...Array(4).fill([0, 0, 1]), ...Array(4).fill([0, 0, -1])].flat(), ix = other ? [0, 1, 2, 0, 2, 3, 4, 7, 5, 5, 7, 6] : [0, 1, 2, 0, 2, 3, 4, 6, 5, 4, 7, 6];
      const r = await lists({ ix: new Uint32Array(ix), n: 8, s: [1, 1, 1], p: plain(two), nor: plain(nn), err: ERR }); for (const x of r.slice(0, 4)) assert(x && [...x].some(v => v < 4) && [...x].some(v => v > 3), 'both sides of the leaf stay') } }

  /* v98.1719 · a lighter step that brings no speed is taken back; one that helps stays · the canvas keeps the screen's dots */
  { const { makeQuality } = await load('js/town3d/quality.js'), play = f => { store.q = '1'; const q = makeQuality(() => { }, { last: 'q' }); for (let i = 0; i < 60; i++) q.tick(f(q.index)); return q.index };
    assert.equal(play(() => 20), 1, 'no gain: the better picture stays'); assert.equal(play(i => 20 + i * 6), 4); assert.equal(play(i => i < 2 ? 30 : 50), 2);
    const q = makeQuality(() => { }, { last: 'q' }); assert.equal(q.canvas(1920, 945, 1), 1); assert(q.canvas(3840, 2160, 2) < 1.01) }

  /* v98.1714 · plants store their corners as shares of the model's size (Int16, normalized): the cells of the far lists have to know */
  /* v98.1714 · a pane 1 cm behind its frame: both share cells, yet no triangle of the pane may borrow a corner of the frame */
  { const { merged } = await load('js/town3d/far-models.js'), P = [], I = []; for (const z of [0, .01]) { const f = P.length / 3; for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) P.push(i * .05, j * .05, z); for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const a = f + j * 9 + i; I.push(a, a + 1, a + 9, a + 1, a + 10, a + 9) } }
    const r = merged({}, { attributes: { position: { array: new Float32Array(P), itemSize: 3, count: P.length / 3 } }, index: { array: new Uint16Array(I) } }, [.1, .1, .1]); assert(r.length && r.length < I.length / 2);
    for (let k = 0; k < r.length; k += 3) assert(new Set([r[k], r[k + 1], r[k + 2]].map(v => v >= 81)).size === 1, 'pieces do not mix'); assert(r.some(v => v < 81) && r.some(v => v >= 81), 'both pieces stay') }
  { const { merged, lighter } = await load('js/town3d/far-models.js'), attr = (array, normalized) => ({ array, itemSize: 3, count: array.length / 3, normalized });
    class G { attributes = {}; setAttribute(k, v) { this.attributes[k] = v } setIndex(i) { this.index = i } } const THREE = { BufferGeometry: G, BufferAttribute: class { constructor(a) { this.array = a; this.count = a.length } } };
    const N = 20, P = [], I = []; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) P.push(i / N, 0, j / N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i; I.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1) }
    const make = whole => { const g = new G(); g.setAttribute('position', whole ? attr(new Int16Array(P.map(v => Math.round(v * 32767))), true) : attr(new Float32Array(P))); g.setIndex({ array: new Uint16Array(I), count: I.length }); return g };
    const L = { cell: .17, keep: .5 }, a = lighter(THREE, make(false), [1, 1, 1], L), b = lighter(THREE, make(true), [1, 1, 1], L); assert(a && b && a.index.count < I.length / 4, 'fewer triangles'); assert.equal(a.index.count, b.index.count, 'the same for both ways of storing');
    assert(merged && /, QT\.step\.far, \{ front:/.test(fs.readFileSync(path.join(ROOT, 'village-3d.html'), 'utf8'))) }

  const live = fs.readFileSync(path.join(ROOT, 'js/field-live-gl.js'), 'utf8'); assert(/kept\?\.same === same\) return kept/.test(live) && /QT\.mode !== 'high' && !IM\.on/.test(live), 'the fight: pieces kept, light only while the camera moves');
  /* v98.1696 · a spell cut by the ground draws on the canvas that keeps the pieces: without this the fighters stood behind white blocks until the camera moved */
  const hit = fs.readFileSync(path.join(ROOT, 'js/field-live-hit.js'), 'utf8'); assert(/drawn\+\+; show\(mask\)/.test(hit) && /get drawn\(\)/.test(hit) && /const same = laid \+ '\|' \+ IM\.drawn/.test(live), 'the fight: pieces are drawn again after a spell used their canvas');
  /* v98.1729 · the still shadow: a step of the hero moves the map on and draws only the new edges; every caster drawn there is one that reaches them */
  { const src = fs.readFileSync(path.join(ROOT, 'js/town3d/still-shadow.js'), 'utf8'), { thriftyShadow } = await load('js/town3d/still-shadow.js'), three = fs.readFileSync(path.join(ROOT, 'js/vendor/three-glb.js'), 'utf8');
    const between = (x, y) => { const i = three.indexOf(x); assert(i > 0, x); return three.slice(i, three.indexOf(y, i) + y.length) };   // the shader text of the three.js the game ships
    const C = { shadowmap_pars_fragment: between('float getShadow( sampler2D', 'vec2 cubeToUV'), lights_fragment_begin: between('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )', '#pragma unroll_loop_end') };
    assert.equal(thriftyShadow({ ShaderChunk: C }), true, 'the look-ups of this three.js are known'); const once = { ...C }; assert(/few < 0\.5 \|\| few > 4\.5/.test(C.shadowmap_pars_fragment) && /dot\( geometryNormal, directLight\.direction \) > 0\.0/.test(C.lights_fragment_begin));
    thriftyShadow({ ShaderChunk: C }); assert.deepEqual(C, once, 'only once'); const warn = console.warn; console.warn = () => { }; assert.equal(thriftyShadow({ ShaderChunk: { shadowmap_pars_fragment: '', lights_fragment_begin: '' } }), false, 'another three.js is left alone'); console.warn = warn;
    assert(/rects\.push\(dx > 0/.test(src) && /seen = null; begin\(x, z, d, mark\(\)\)/.test(src)) }
  /* v98.1729 · heavy models are drawn one by one (what stands outside the picture is not drawn), light ones share a cell */
  { const { cellAt } = await load('js/town3d/scene.js'), root = n => ({ traverse: f => f({ isMesh: true, geometry: { index: { count: n * 3 } } }) }), big = root(5000), mid = root(900), small = root(40);
    assert.notEqual(cellAt(big, 1, 1), cellAt(big, 1.5, 1)); assert.equal(cellAt(mid, 1, 1), cellAt(mid, 11, 11)); assert.notEqual(cellAt(mid, 1, 1), cellAt(mid, 13, 1)); assert.equal(cellAt(small, 1, 1), cellAt(small, 23, 23)) }
  /* v98.1729 · light steps read slanting pictures less often, and a better step brings it back */
  { const { keep, sharpness } = await load('js/town3d/sharp.js'), T = { LinearMipmapLinearFilter: 1008, LinearMipmapNearestFilter: 1007 }, R = { getContext: () => ({}), extensions: { get: () => null }, capabilities: { getMaxAnisotropy: () => 16 }, properties: { get: () => ({}) } }, tx = () => ({ anisotropy: 8, minFilter: 1008 });
    const a = keep(tx()), b = keep(tx(), 'form'); sharpness(T, R, 2); assert.deepEqual([a.anisotropy, a.minFilter, b.anisotropy, b.minFilter], [2, 1008, 1, 1007]); const late = keep(tx(), 'form'); assert.equal(late.anisotropy, 1, 'one that comes later too'); sharpness(T, R, 8); assert.deepEqual([a, b, late].map(t => [t.anisotropy, t.minFilter]), [[8, 1008], [8, 1008], [8, 1008]]) }

  console.log('✓ pace · first quality step · people painted when they change · shared pictures · far lists · still shadow · cells · sharpness');
})().catch(e => { console.error(e); process.exit(1) });
