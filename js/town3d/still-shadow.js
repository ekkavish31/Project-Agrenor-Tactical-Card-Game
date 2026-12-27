// The sun's shadow without drawing the whole town again in every frame (25 Dec 2026).
// Before: every frame drew ~8 million triangles of houses and trees into the shadow map, though none of them moves. Now the still town is drawn into its own map, once, and only
// again when the hero has walked a few metres, the sun has moved or something in the scene has changed; that redraw is spread over SLICES frames. Every frame copies that map and
// adds the people's own shadow cards (js/town3d/actors3d.js sunCard), which do move.
//   const SS = stillShadow(THREE, R, S, sun, { half: 45, size: 2304 });   SS.update(x, z, sunDir)   before the frame is drawn; it also places the light
const SLICES = 8;
export function stillShadow(THREE, R, S, sun, { half = 45, size = 2304, follow = 5, extra = () => 0, thin = () => null } = {}) {
  const make = () => new THREE.WebGLRenderTarget(size, size, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, format: THREE.RGBAFormat });
  const box = { left: -half, right: half, top: half, bottom: -half }, cam = sun.shadow.camera; Object.assign(cam, box); cam.updateProjectionMatrix();
  sun.shadow.mapSize.set(size, size); R.shadowMap.autoUpdate = false;
  let still = make(), next = make(); const out = make(), live = new THREE.Matrix4(), liveCam = new THREE.OrthographicCamera();   // still = what is shown now · next = being drawn
  // copying the still map (colour = packed depth) with its depth, so that the cards are hidden by a house in front of them
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { src: { value: null } }, depthFunc: THREE.AlwaysDepth, blending: THREE.NoBlending, toneMapped: false,
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: '#include <packing>\nvarying vec2 v;uniform sampler2D src;void main(){vec4 c=texture2D(src,v);gl_FragColor=c;gl_FragDepth=unpackRGBAToDepth(c);}' }));
  quad.frustumCulled = false; const QS = new THREE.Scene(), QC = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), CS = new THREE.Scene(), twins = new Map(); QS.add(quad);
  const tiny = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType }), nowhere = new THREE.OrthographicCamera(-.01, .01, .01, -.01, .01, .02); nowhere.position.set(0, -9000, 0); nowhere.rotation.x = -Math.PI / 2; nowhere.layers.enableAll();
  const at = new THREE.Vector3(1e9, 0, 0), dir = new THREE.Vector3(), goal = new THREE.Vector3(), goalDir = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const box3 = new THREE.Frustum(), PV = new THREE.Matrix4(); let job = null, seen = null, clock = 0, was = R.shadowMap.enabled;
  const stats = { full: 0, slices: 0, tris: 0, copied: 0 };
  // v98.1718 · only where a card stood in the last picture is the still map copied back (was all 5.3 million dots of it, in every frame, for a few people)
  const CARDS = 64, rects = new Float32Array(CARDS * 4), patch = new THREE.InstancedBufferGeometry(), corner = new THREE.Vector4(); let whole = true, stood = 0;
  { const g = new THREE.PlaneGeometry(1, 1); patch.setAttribute('position', g.attributes.position); patch.setIndex(g.index); patch.setAttribute('box', new THREE.InstancedBufferAttribute(rects, 4).setUsage(THREE.DynamicDrawUsage)) }
  const back = new THREE.Mesh(patch, new THREE.ShaderMaterial({ uniforms: quad.material.uniforms, depthFunc: THREE.AlwaysDepth, blending: THREE.NoBlending, toneMapped: false,
    vertexShader: 'attribute vec4 box;varying vec2 v;void main(){vec2 p=mix(box.xy,box.zw,position.xy+.5);v=p*.5+.5;gl_Position=vec4(p,0.,1.);}', fragmentShader: quad.material.fragmentShader })); back.frustumCulled = false; const BS = new THREE.Scene(); BS.add(back);
  const casters = f => S.traverseVisible(o => { if (o.isMesh && o.castShadow && o.name !== 'sun-card') f(o) });
  // did anything that throws a shadow appear, vanish or move?
  const mark = () => { let n = extra(); casters(o => { n = (n * 31 + o.id * 7 + (o.isInstancedMesh ? o.instanceMatrix.version * 131 + o.count : o.matrixWorld.elements[12] * 100 + o.matrixWorld.elements[14] * 1000 | 0)) % 9007199254 }); return n };
  function stand(p, d) { sun.target.position.copy(p); sun.position.copy(p).addScaledVector(d, 120); sun.target.updateMatrixWorld(); sun.updateMatrixWorld() }
  function begin(x, z, d) {
    goalDir.copy(d).normalize(); X.crossVectors(up, goalDir).normalize(); Y.crossVectors(goalDir, X);   // whole dots of the map only: the edges of the shadows do not crawl when the map moves on
    goal.set(x, 0, z); const t = 2 * half / size, a = goal.dot(X), b = goal.dot(Y); goal.addScaledVector(X, Math.round(a / t) * t - a).addScaledVector(Y, Math.round(b / t) * t - b);
    stand(goal, goalDir); sun.shadow.updateMatrices(sun); box3.setFromProjectionMatrix(PV.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const list = []; let sum = 0; casters(o => { if (o.frustumCulled && !box3.intersectsObject(o)) return; const g = o.geometry, n = (g.index ? g.index.count : g.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); list.push([o, n]); sum += n });
    const parts = Array.from({ length: SLICES }, () => []); let acc = 0; for (const [o, n] of list) { parts[Math.min(SLICES - 1, Math.floor(acc / sum * SLICES))].push(o); acc += n }
    job = { parts, i: 0, mark: mark() }; stats.tris = sum;
  }
  function slice(n) {
    const off = [], target = R.getRenderTarget(), clear = R.clear; casters(o => { o.castShadow = false; off.push(o) });
    const cards = S.userData.sunCards || []; for (const c of cards) c.castShadow = false;
    stand(goal, goalDir); sun.shadow.map = next; const info = R.info.autoReset;
    for (; n > 0 && job.i < SLICES; n--, job.i++) {
      const swap = []; for (const o of job.parts[job.i]) { o.castShadow = true; const g = thin(o); if (g && g !== o.geometry) { swap.push([o, o.geometry]); o.geometry = g } }   // thin(o): a lighter model for the shadow map (js/town3d/far-models.js shade)
      if (job.i) R.clear = () => { };   // the parts are laid over each other in one map (three.js wipes it before every shadow pass)
      R.shadowMap.needsUpdate = true; R.setRenderTarget(tiny); try { R.render(S, nowhere) } finally { R.clear = clear; for (const [o, g] of swap) o.geometry = g }
      for (const o of job.parts[job.i]) o.castShadow = false; stats.slices++;
    }
    for (const o of off) o.castShadow = true; for (const c of cards) c.castShadow = true; R.info.autoReset = info; R.setRenderTarget(target);
    if (job.i >= SLICES) { [still, next] = [next, still]; live.copy(sun.shadow.matrix); liveCam.copy(cam); at.copy(goal); dir.copy(goalDir); seen = job.mark; job = null; stats.full++; whole = true }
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
        const turn = dir.lengthSq() ? dir.angleTo(d) : 9; let changed = seen === null;
        if (!changed && now - clock > 500) { clock = now; changed = mark() !== seen }
        if (first || gone > follow || turn > .006 || changed) begin(x, z, d);
      } else if (Math.hypot(x - goal.x, z - goal.z) > follow * 3) begin(x, z, d);
      if (job) slice(first || gone > half * .4 ? SLICES : 1);
      stand(at, dir); sun.shadow.map = out; sun.shadow.matrix.copy(live);
      const target = R.getRenderTarget(), auto = R.autoClear; R.autoClear = false; R.setRenderTarget(out); quad.material.uniforms.src.value = still.texture;
      if (whole || stood > CARDS) { R.render(QS, QC); stats.copied++ } else if (stood) { patch.instanceCount = stood; patch.attributes.box.needsUpdate = true; R.render(BS, QC) }
      people(); whole = false; stood = 0; PV.multiplyMatrices(liveCam.projectionMatrix, liveCam.matrixWorldInverse);
      for (const w of twins.values()) if (w.visible) { if (stood < CARDS) { let x0 = 9, y0 = 9, x1 = -9, y1 = -9; const P = w.geometry.attributes.position; for (let i = 0; i < 4; i++) { corner.set(P.getX(i), P.getY(i), 0, 1).applyMatrix4(w.matrix).applyMatrix4(PV); x0 = Math.min(x0, corner.x); x1 = Math.max(x1, corner.x); y0 = Math.min(y0, corner.y); y1 = Math.max(y1, corner.y) } const e = 4 / size; rects.set([x0 - e, y0 - e, x1 + e, y1 + e], stood * 4) } stood++ }
      R.render(CS, liveCam); R.setRenderTarget(target); R.autoClear = auto;
    },
  };
}
