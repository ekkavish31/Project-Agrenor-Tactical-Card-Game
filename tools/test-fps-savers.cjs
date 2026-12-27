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

  const live = fs.readFileSync(path.join(ROOT, 'js/field-live-gl.js'), 'utf8'); assert(/kept\?\.same === same\) return kept/.test(live) && /QT\.mode !== 'high' && !IM\.on/.test(live), 'the fight: pieces kept, light only while the camera moves');
  /* v98.1696 · a spell cut by the ground draws on the canvas that keeps the pieces: without this the fighters stood behind white blocks until the camera moved */
  const hit = fs.readFileSync(path.join(ROOT, 'js/field-live-hit.js'), 'utf8'); assert(/drawn\+\+; show\(mask\)/.test(hit) && /get drawn\(\)/.test(hit) && /const same = laid \+ '\|' \+ IM\.drawn/.test(live), 'the fight: pieces are drawn again after a spell used their canvas');
  console.log('✓ pace · first quality step · people painted when they change');
})().catch(e => { console.error(e); process.exit(1) });
