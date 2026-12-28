// The sun's shadow without drawing the whole town again in every frame (25 Dec 2026).
// Before: every frame drew ~8 million triangles of houses and trees into the shadow map, though none of them moves. Now the still town is drawn into its own map, once, and only
// again when the hero has walked a few metres, the sun has moved or something in the scene has changed; that redraw is spread over SLICES frames. Every frame copies that map and
// adds the people's own shadow cards (js/town3d/actors3d.js sunCard), which do move.
//   const SS = stillShadow(THREE, R, S, sun, { half: 45, size: 2304 });   SS.update(x, z, sunDir)   before the frame is drawn; it also places the light
// 28 Dec 2026 (30 pictures a second on a small Radeon): a step of the hero, or one thing that moved, no longer draws the town again. The map is laid over itself a whole number of dots
// further on, and only what came in at its edges (or where the thing stood and stands) is wiped and drawn. All of it is drawn only when the sun has turned, in small parts.
const SLICES = 24, PART = 300000, TURN = .012;   // PART = triangles in one frame · TURN = how far (radians) the sun goes before its shadows follow: about a dot and a half for a house
/** what every sunlit dot of the picture pays for its shadow: 17 look-ups in the map. Most dots lie all in the sun or all in the shade: five look-ups (the corners and the middle) tell, and
    only the rim of a shadow needs the rest. A surface turned away from the sun gets none of its light anyway and is not looked up at all. The picture stays the same. */
export function thriftyShadow(THREE) {
  const C = THREE.ShaderChunk, a = 'shadow = (\n\t\t\t\ttexture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z )', b = ') * ( 1.0 / 17.0 );', c = '( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]';
  const p = C.shadowmap_pars_fragment, l = C.lights_fragment_begin; if (p.includes('float few')) return true; if (!p.includes(a) || !p.includes(b) || !l.includes(c)) { console.warn('[shadow] another three.js: the full look-up stays'); return false }
  const at = (x, y) => `texture2DCompare( shadowMap, shadowCoord.xy + vec2( ${x}, ${y} ), shadowCoord.z )`;
  C.shadowmap_pars_fragment = p.replace(a, `float few = ${at('dx0', 'dy0')} + ${at('dx1', 'dy0')} + ${at('dx0', 'dy1')} + ${at('dx1', 'dy1')} + ${at('0.0', '0.0')};\n\t\t\tif ( few < 0.5 || few > 4.5 ) return few * 0.2;\n\t\t\t` + a);
  C.lights_fragment_begin = l.replace(c, '( directLight.visible && receiveShadow && dot( geometryNormal, directLight.direction ) > 0.0 ) ? getShadow( directionalShadowMap[ i ]'); return true;
}
export function stillShadow(THREE, R, S, sun, { half = 45, size = 2304, follow = 5, extra = () => 0, thin = () => null } = {}) {
  thriftyShadow(THREE);
  const make = () => new THREE.WebGLRenderTarget(size, size, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, format: THREE.RGBAFormat });
  const box = { left: -half, right: half, top: half, bottom: -half }, cam = sun.shadow.camera; Object.assign(cam, box); cam.updateProjectionMatrix();
  sun.shadow.mapSize.set(size, size); R.shadowMap.autoUpdate = false;
  let still = make(), next = make(); const out = make(), live = new THREE.Matrix4(), liveCam = new THREE.OrthographicCamera();   // still = what is shown now · next = being drawn
  // copying the still map (colour = packed depth) with its depth, so that the cards are hidden by a house in front of them
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { src: { value: null } }, depthFunc: THREE.AlwaysDepth, blending: THREE.NoBlending, toneMapped: false,
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: '#include <packing>\nvarying vec2 v;uniform sampler2D src;void main(){vec4 c=texture2D(src,v);gl_FragColor=c;gl_FragDepth=unpackRGBAToDepth(c);}' }));
  const same = quad.material, slide = new THREE.ShaderMaterial({ uniforms: { src: { value: null }, by: { value: new THREE.Vector3() } }, depthFunc: THREE.AlwaysDepth, blending: THREE.NoBlending, toneMapped: false, vertexShader: same.vertexShader,   // the map laid over itself, `by` further on (z = nearer to or farther from the light)
    fragmentShader: '#include <packing>\nvarying vec2 v;uniform sampler2D src;uniform vec3 by;void main(){vec2 q=v+by.xy;float d=1.;if(all(greaterThan(q,vec2(0.)))&&all(lessThan(q,vec2(1.)))){d=unpackRGBAToDepth(texture2D(src,q));if(d<.9999)d+=by.z;}gl_FragColor=d<.9999?packDepthToRGBA(d):vec4(1.);gl_FragDepth=d;}' });
  quad.frustumCulled = false; const QS = new THREE.Scene(), QC = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), CS = new THREE.Scene(), twins = new Map(); QS.add(quad);
  const tiny = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType }), nowhere = new THREE.OrthographicCamera(-.01, .01, .01, -.01, .01, .02); nowhere.position.set(0, -9000, 0); nowhere.rotation.x = -Math.PI / 2; nowhere.layers.enableAll();
  const at = new THREE.Vector3(1e9, 0, 0), dir = new THREE.Vector3(), goal = new THREE.Vector3(), goalDir = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const PV = new THREE.Matrix4(); let job = null, seen = null, clock = 0, was = R.shadowMap.enabled;
  const stats = { full: 0, moved: 0, slices: 0, tris: 0, drawn: 0, copied: 0, why: { walk: 0, sun: 0, change: 0 } };
  // v98.1719 · only where a card stood in the last picture is the still map copied back (was all 5.3 million dots of it, in every frame, for a few people)
  const CARDS = 64, rects = new Float32Array(CARDS * 4), patch = new THREE.InstancedBufferGeometry(), corner = new THREE.Vector4(); let whole = true, stood = 0;
  { const g = new THREE.PlaneGeometry(1, 1); patch.setAttribute('position', g.attributes.position); patch.setIndex(g.index); patch.setAttribute('box', new THREE.InstancedBufferAttribute(rects, 4).setUsage(THREE.DynamicDrawUsage)) }
  const back = new THREE.Mesh(patch, new THREE.ShaderMaterial({ uniforms: same.uniforms, depthFunc: THREE.AlwaysDepth, blending: THREE.NoBlending, toneMapped: false,
    vertexShader: 'attribute vec4 box;varying vec2 v;void main(){vec2 p=mix(box.xy,box.zw,position.xy+.5);v=p*.5+.5;gl_Position=vec4(p,0.,1.);}', fragmentShader: same.fragmentShader })); back.frustumCulled = false; const BS = new THREE.Scene(); BS.add(back);
  const casters = f => S.traverseVisible(o => { if (o.isMesh && o.castShadow && o.name !== 'sun-card') f(o) });
  // did anything that throws a shadow appear, vanish or move? Every caster with a number for its place
  const mark = () => { const m = new Map(); m.extra = extra(); casters(o => { const e = o.matrixWorld.elements; m.set(o, o.isInstancedMesh ? o.instanceMatrix.version * 131 + o.count : e[12] * 100 + e[14] * 1000 | 0) }); return m };
  const changes = (a, b) => { if (a.extra !== b.extra) return null; const l = []; for (const [o, k] of b) if (a.get(o) !== k) l.push(o); for (const o of a.keys()) if (!b.has(o)) l.push(o); return l };
  // the round each piece of a caster fills, in the world: [x, y, z, radius] one after another
  const rounds = new WeakMap(), ball = new THREE.Sphere(), M4 = new THREE.Matrix4();
  function roundsOf(o, key) {
    const had = rounds.get(o); if (had && had.key === key) return had.a; if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); const n = o.isInstancedMesh ? o.count : 1, a = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { if (o.isInstancedMesh) { o.getMatrixAt(i, M4); M4.premultiply(o.matrixWorld) } else M4.copy(o.matrixWorld); ball.copy(o.geometry.boundingSphere).applyMatrix4(M4); a.set([ball.center.x, ball.center.y, ball.center.z, ball.radius + .6], i * 4) }   // .6: leaf cards reach past their middle
    rounds.set(o, { key, a }); return a;
  }
  // rectangles are [left, bottom, right, top] in dots of the map
  const dots = (a, i, out) => { const t = size / 2 / half, u = ((a[i] - goal.x) * X.x + (a[i + 1] - goal.y) * X.y + (a[i + 2] - goal.z) * X.z + half) * t, v = ((a[i] - goal.x) * Y.x + (a[i + 1] - goal.y) * Y.y + (a[i + 2] - goal.z) * Y.z + half) * t, r = a[i + 3] * t; out[0] = u - r; out[1] = v - r; out[2] = u + r; out[3] = v + r; return out };
  const touch = [0, 0, 0, 0], meets = (o, key, R4) => { if (!o.frustumCulled) return true; const a = roundsOf(o, key); for (let i = 0; i < a.length; i += 4) { dots(a, i, touch); if (touch[2] > R4[0] && touch[0] < R4[2] && touch[3] > R4[1] && touch[1] < R4[3]) return true } return false };
  const within = q => { const c = [Math.max(0, Math.floor(q[0])), Math.max(0, Math.floor(q[1])), Math.min(size, Math.ceil(q[2])), Math.min(size, Math.ceil(q[3]))]; return c[2] > c[0] && c[3] > c[1] ? c : null };
  function stand(p, d) { sun.target.position.copy(p); sun.position.copy(p).addScaledVector(d, 120); sun.target.updateMatrixWorld(); sun.updateMatrixWorld() }
  function begin(x, z, d, now) {
    const old = seen && stats.full && dir.lengthSq() && dir.angleTo(d) <= TURN ? seen : null;   // the same sun: what is drawn can stay
    goalDir.copy(old ? dir : d).normalize(); X.crossVectors(up, goalDir).normalize(); Y.crossVectors(goalDir, X);   // whole dots of the map only: the edges of the shadows do not crawl when the map moves on
    goal.set(x, 0, z); const t = 2 * half / size, a = goal.dot(X), b = goal.dot(Y); goal.addScaledVector(X, Math.round(a / t) * t - a).addScaledVector(Y, Math.round(b / t) * t - b);
    let rects = null, shift = null; const other = old && changes(old, now), gone = V.copy(goal).sub(at);
    if (other && other.length <= 12) {
      const dx = Math.round(gone.dot(X) / t), dy = Math.round(gone.dot(Y) / t); shift = [dx, dy, gone.dot(goalDir) / (cam.far - cam.near)]; rects = [];
      if (dx) rects.push(dx > 0 ? [size - dx, 0, size, size] : [0, 0, -dx, size]); if (dy) rects.push(dy > 0 ? [0, size - dy, size, size] : [0, 0, size, -dy]);
      for (const o of other) { const both = [rounds.get(o)?.a, now.has(o) ? roundsOf(o, now.get(o)) : null]; if (!both[0] && old.has(o)) { rects = null; break } for (const q of both) if (q) for (let i = 0; i < q.length; i += 4) rects.push(dots(q, i, []).slice()) }
      rects = rects?.map(within).filter(Boolean); if (rects && (rects.length > 12 || rects.reduce((n, q) => n + (q[2] - q[0]) * (q[3] - q[1]), 0) > size * size * .4)) rects = null;
    }
    const all = !rects; if (all) { rects = [[0, 0, size, size]]; shift = null }
    const todo = []; let sum = 0;
    for (const q of rects) for (const [o, key] of now) if (meets(o, key, q)) { const g = thin(o) || o.geometry, n = (g.index ? g.index.count : g.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); todo.push([o, q, n]); sum += n }
    const N = Math.min(SLICES, Math.max(1, Math.ceil(sum / PART))), parts = Array.from({ length: N }, () => []); let acc = 0; for (const e of todo) { parts[Math.min(N - 1, Math.floor(acc / sum * N))].push(e); acc += e[2] }
    job = { parts, rects, shift, all, i: 0, mark: now }; stats.tris = sum; stats.drawn += sum;
  }
  const V = new THREE.Vector3();
  function slice(n) {
    const lights = []; S.traverse(o => { if (o.isLight) lights.push(o) });
    const off = [], target = R.getRenderTarget(), clear = R.clear; casters(o => { o.castShadow = false; off.push(o) });
    const cards = S.userData.sunCards || []; for (const c of cards) c.castShadow = false;
    stand(goal, goalDir); sun.shadow.map = next; const info = R.info.autoReset;
    if (!job.i) {   // the ground for the drawing: the old map moved on, or nothing; then the places to draw are wiped
      if (job.shift) { const auto = R.autoClear; R.autoClear = false; R.setRenderTarget(next); quad.material = slide; slide.uniforms.src.value = still.texture; slide.uniforms.by.value.set(job.shift[0] / size, job.shift[1] / size, job.shift[2]); R.render(QS, QC); quad.material = same; R.autoClear = auto }
      const c = R.getClearColor(new THREE.Color()), k = R.getClearAlpha(); R.setClearColor(0xffffff, 1); next.scissorTest = true; for (const q of job.rects) { next.scissor.set(q[0], q[1], q[2] - q[0], q[3] - q[1]); R.setRenderTarget(next); R.clear() } R.setClearColor(c, k);
    }
    for (; n > 0 && job.i < job.parts.length; n--, job.i++) {
      const byRect = new Map(); for (const [o, q] of job.parts[job.i]) { if (!byRect.has(q)) byRect.set(q, []); byRect.get(q).push(o) }
      for (const [q, list] of byRect) {
        const swap = []; for (const o of list) { o.castShadow = true; const g = thin(o); if (g && g !== o.geometry) { swap.push([o, o.geometry]); o.geometry = g } }   // thin(o): a lighter model for the shadow map (js/town3d/far-models.js shade)
        next.scissorTest = true; next.scissor.set(q[0], q[1], q[2] - q[0], q[3] - q[1]); R.clear = () => { };   // the parts are laid over each other in one map (three.js wipes it before every shadow pass)
        const all = S.children; S.children = [...lights, ...list];   // only these: three.js would walk through all few thousand things of the town for every part
        R.shadowMap.needsUpdate = true; R.setRenderTarget(tiny); try { R.render(S, nowhere) } finally { S.children = all; R.clear = clear; for (const [o, g] of swap) o.geometry = g }
        for (const o of list) o.castShadow = false;
      }
      stats.slices++;
    }
    next.scissorTest = false; for (const o of off) o.castShadow = true; for (const c of cards) c.castShadow = true; R.info.autoReset = info; R.setRenderTarget(target);
    if (job.i >= job.parts.length) { [still, next] = [next, still]; live.copy(sun.shadow.matrix); liveCam.copy(cam); at.copy(goal); dir.copy(goalDir); seen = job.mark; stats[job.all ? 'full' : 'moved']++; job = null; whole = true }
  }
  function people() {
    for (const m of S.userData.sunCards || []) {
      let w = twins.get(m); if (!w) { w = new THREE.Mesh(m.geometry, new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: m.material.map, alphaTest: .5, side: THREE.DoubleSide, blending: THREE.NoBlending })); w.matrixAutoUpdate = false; w.frustumCulled = false; twins.set(m, w); CS.add(w) }
      w.visible = m.visible; if (m.visible) { w.material.map = m.material.map; m.updateMatrix(); w.matrix.copy(m.matrix); w.matrixWorldNeedsUpdate = true }
    }
  }
  return {
    stats, again() { seen = null },
    /** x, z = the hero · d = towards the sun */
    update(x, z, d) {
      if (!R.shadowMap.enabled || !sun.castShadow) { was = false; whole = true; stand(goal.set(x, 0, z), d); return }
      const now = performance.now(), gone = Math.hypot(x - at.x, z - at.z), first = stats.full === 0 || !was; was = true;
      if (!job) {
        const turn = dir.lengthSq() ? dir.angleTo(d) : 9; let fresh = null, why = first || gone > follow ? 'walk' : turn > TURN ? 'sun' : seen === null ? 'change' : '';
        if (!why && now - clock > 500) { clock = now; fresh = mark(); if (changes(seen, fresh)?.length !== 0) why = 'change' }
        if (why) { stats.why[why]++; begin(x, z, d, fresh || mark()) }
      } else if (Math.hypot(x - goal.x, z - goal.z) > follow * 3) { seen = null; begin(x, z, d, mark()) }
      if (job) slice(first || gone > half * .4 ? SLICES : 1);
      stand(at, dir); sun.shadow.map = out; sun.shadow.matrix.copy(live);
      const target = R.getRenderTarget(), auto = R.autoClear; R.autoClear = false; R.setRenderTarget(out); same.uniforms.src.value = still.texture;
      if (whole || stood > CARDS) { R.render(QS, QC); stats.copied++ } else if (stood) { patch.instanceCount = stood; patch.attributes.box.needsUpdate = true; R.render(BS, QC) }
      people(); whole = false; stood = 0; PV.multiplyMatrices(liveCam.projectionMatrix, liveCam.matrixWorldInverse);
      for (const w of twins.values()) if (w.visible) { if (stood < CARDS) { let x0 = 9, y0 = 9, x1 = -9, y1 = -9; const P = w.geometry.attributes.position; for (let i = 0; i < 4; i++) { corner.set(P.getX(i), P.getY(i), 0, 1).applyMatrix4(w.matrix).applyMatrix4(PV); x0 = Math.min(x0, corner.x); x1 = Math.max(x1, corner.x); y0 = Math.min(y0, corner.y); y1 = Math.max(y1, corner.y) } const e = 4 / size; rects.set([x0 - e, y0 - e, x1 + e, y1 + e], stood * 4) } stood++ }
      R.render(CS, liveCam); R.setRenderTarget(target); R.autoClear = auto;
    },
  };
}
