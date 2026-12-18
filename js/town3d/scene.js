// Agrenor 3D town scene (17 Dec 2026): loads the catalog GLBs a generated layout needs, paints the ground
// (grass, roads, plaza, paths, gardens, fields) on one texture and puts every building, prop and tree in the scene.
// Shared by tools/town/render.html (preview renders) and fernvale-3d.html (the walk test page).
// THREE is passed in, so each page brings its own copy (render.html: three@0.170 module · walk page: js/vendor/three-glb.js r160).
// Each model is drawn as instanced meshes (one draw per model part and 24 m cell however many times it is placed), so a
// town of ~500 props and ~500 trees costs a few hundred draws, and the camera culls the cells it does not see.

import { buildRoads } from './roads3d.js';
export { buildRoads };

// ---- models: urlOf(name) → { glb, site } URLs. A .gz file is unpacked in the browser.
export async function loadModels(THREE, GLTFLoader, names, urlOf, onProgress) {
  const loader = new GLTFLoader(), MODELS = {}, info = {}, MAT = {};
  let done = 0; const list = [...new Set(names)].filter(Boolean);
  const bytes = async url => {
    const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status);
    const buf = await r.arrayBuffer(), u = new Uint8Array(buf, 0, 2);
    return u[0] === 0x1f && u[1] === 0x8b ? new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : buf;
  };
  await Promise.all(list.map(async n => {
    const { glb, site } = urlOf(n);
    try {
      const buf = await bytes(glb), g = await loader.parseAsync(buf, glb.slice(0, glb.lastIndexOf('/') + 1));
      MODELS[n] = g.scene;
      const s = site ? await fetch(site).then(r => r.ok ? r.json() : null).catch(() => null) : null;
      if (s) MODELS[n].userData.site = s;
    } catch (e) { /* a missing model is left out; the generator skips it */ }
    onProgress?.(++done, list.length);
  }));
  for (const n of Object.keys(MODELS).sort()) {   // one material per atlas: buildings/props share one, trees the foliage atlas
    const sc = MODELS[n];
    sc.traverse(o => { if (o.isMesh) { const k = o.material.name || o.material.uuid; MAT[k] ??= o.material; o.material = MAT[k]; o.castShadow = true; o.receiveShadow = true } });
    const b = new THREE.Box3().setFromObject(sc); info[n] = { min: [b.min.x, b.min.z], max: [b.max.x, b.max.z], hgt: b.max.y };
    const site = sc.userData.site, d = site?.doors?.find(d => d.role === 'main') || site?.doors?.[0];
    if (d) info[n].door = { x: d.x, z: -d.y, nx: d.nx, nz: -d.ny };   // site (x, y) → GLB (x, −z)
    if (site?.blocks) info[n].blocks = site.blocks.map(B => ({ role: B.role, x: B.x, z: -B.y, w: B.w, d: B.d, r: B.r }));
  }
  return { MODELS, info };
}

// ---- ground texture + every placed model. opt: { N (texture size), seed }
export function buildTown(THREE, S, L, MODELS, opt = {}) {
  const HALF = L.half + 16, N = opt.N || 4096, seed = opt.seed || 1;
  const cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d');
  const px = v => (v + HALF) / (2 * HALF) * N, PM = N / (2 * HALF);
  let rs = seed * 7 + 3; const rnd = () => ((rs = (rs * 16807) % 2147483647) / 2147483647);
  const GP = { grass: ['#6f8e3f', ['#7d9b48', '#66853a', '#88a552', '#5f7d36', '#93a95a'], ['#5a7832', '#97b35e'], 0x5f7d36],
    snow: ['#e4e8ec', ['#d4dbe2', '#f2f4f6', '#c9d2da', '#e9edf0', '#bfc9d1'], ['#cfd7de', '#ffffff'], 0xdfe4e8],
    rock: ['#7d8468', ['#8a8f7a', '#6f765c', '#9a9a8c', '#74776a', '#868c74'], ['#666b58', '#a2a596'], 0x737a62],
    dry: ['#9a9a52', ['#a8a25e', '#8c8c48', '#b4aa6a', '#8a9a4a', '#c0b274'], ['#83863f', '#c4b878'], 0x929452] }[L.ground] || null;
  const GPv = GP || [], sc = N / 4096;
  g.fillStyle = GPv[0] || '#6f8e3f'; g.fillRect(0, 0, N, N);
  for (let i = 0; i < 2600; i++) { g.fillStyle = (GPv[1] || ['#7d9b48', '#66853a', '#88a552', '#5f7d36', '#93a95a'])[i % 5]; g.globalAlpha = 0.18; g.beginPath(); g.ellipse(rnd() * N, rnd() * N, (20 + rnd() * 120) * sc, (14 + rnd() * 70) * sc, rnd() * 3, 0, 7); g.fill() }
  g.globalAlpha = 0.5; for (let i = 0; i < 60000 * sc * sc; i++) { g.fillStyle = rnd() < 0.5 ? (GPv[2] || ['#5a7832'])[0] : (GPv[2] || [0, '#97b35e'])[1]; g.fillRect(rnd() * N, rnd() * N, 2 * sc, (3 + rnd() * 3) * sc) }
  g.globalAlpha = 1;
  const stroke = (pts, w, col, a = 1, blur = 0) => { g.save(); g.globalAlpha = a; g.filter = blur ? `blur(${blur * sc}px)` : 'none'; g.strokeStyle = col; g.lineWidth = w * PM; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(px(p[0]), px(p[1])) : g.moveTo(px(p[0]), px(p[1]))); g.stroke(); g.restore() };
  const stones = (pts, w, cols, size, dens) => {
    for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], Ln = Math.hypot(b[0] - a[0], b[1] - a[1]); if (!Ln) continue; const n = [-(b[1] - a[1]) / Ln, (b[0] - a[0]) / Ln];
      for (let k = 0; k < Ln * dens * w; k++) { const t = rnd(), u = (rnd() - 0.5) * w * 0.92, x = a[0] + (b[0] - a[0]) * t + n[0] * u, z = a[1] + (b[1] - a[1]) * t + n[1] * u;
        g.fillStyle = cols[Math.floor(rnd() * cols.length)]; g.beginPath(); g.ellipse(px(x), px(z), size * PM * (0.7 + rnd() * 0.5), size * PM * (0.55 + rnd() * 0.4), rnd() * 3, 0, 7); g.fill() } }
  };
  const box = (o, fill) => { const [c, h, [u, v]] = [o.c, o.h, o.ax]; g.beginPath(); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b], i) => { const x = c[0] + u[0] * h[0] * a + v[0] * h[1] * b, z = c[1] + u[1] * h[0] * a + v[1] * h[1] * b; i ? g.lineTo(px(x), px(z)) : g.moveTo(px(x), px(z)) }); g.closePath(); g.fillStyle = fill; g.fill() };
  const rows = (o, step, w, col, a) => { const [c, h, [u, v]] = [o.c, o.h, o.ax]; g.save(); g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = w * PM; for (let t = -h[1] + step / 2; t < h[1]; t += step) { g.beginPath(); for (const e of [-1, 1]) { const x = c[0] + u[0] * h[0] * e * 0.96 + v[0] * t, z = c[1] + u[1] * h[0] * e * 0.96 + v[1] * t; e < 0 ? g.moveTo(px(x), px(z)) : g.lineTo(px(x), px(z)) } g.stroke() } g.restore() };
  for (const F of L.fields || []) {   // crop strips: soil base, rows along the long side
    box(F, { wheat: '#b8a052', green: '#6e9a3a', soil: '#7a5a3a' }[F.crop]);
    rows(F, 0.9, 0.38, { wheat: '#d6bf68', green: '#86b048', soil: '#5f4329' }[F.crop], 0.8);
  }
  for (const P of L.plots || []) {   // back gardens: mown lawn, or dug soil under the beds
    box(P, P.kind === 'veg' ? '#6d5236' : P.kind === 'yard' ? '#8f8058' : '#7fa04a');
    if (P.kind === 'orchard' || P.kind === 'flower') rows(P, 0.7, 0.25, '#8aac52', 0.5);
  }
  for (const p of L.paths) {   // footpaths under the roads, so their ends tuck under the road edge
    stroke(p.pts, p.w + 0.7, '#6d7a3c', 0.5, 5); stroke(p.pts, p.w, '#b39a70', 0.95, 2); stones(p.pts, p.w * 0.8, ['#c2ab84', '#a18660'], 0.14, 3) }
  for (const r of L.roads) stroke(r.pts, r.w + 1.8, '#5d6b33', 0.45, 10);   // trodden grass edge
  for (const r of L.roads) stroke(r.pts, r.w + 0.6, r.type === 'cobble' ? '#9c8a6a' : '#9a7e55', 0.9, 6);
  const side = (r, k) => r.pts.map((p, i, a) => { const q = a[Math.min(i + 1, a.length - 1)], o = a[Math.max(i - 1, 0)], l = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1; return [p[0] - (q[1] - o[1]) / l * k, p[1] + (q[0] - o[0]) / l * k] });
  for (const r of L.roads) {
    if (r.type === 'cobble') { stroke(r.pts, r.w, '#a8977a'); stones(r.pts, r.w, ['#b9a888', '#a08d6e', '#c4b496', '#8f7d61', '#b0a084'], 0.17, 9) }
    else { stroke(r.pts, r.w, '#ad9067'); stones(r.pts, r.w, ['#9b7f57', '#bca27a', '#8d7350'], 0.09, 5); for (const s of [-1, 1]) stroke(side(r, s * r.w * 0.24), 0.35, '#8a6f4a', 0.55, 2) }
  }
  for (const r of L.roads) for (const sd of [-1, 1]) stroke(side(r, sd * r.w / 2), 0.28, r.type === 'cobble' ? '#7d7062' : '#8a7553', 0.85);   // kerb keeps the street line crisp
  if (L.plaza.shape === 'square') {   // a paved square of flagstones, edges along the ground axes (the 2D village's square)
    const c = px(0), r = L.plaza.r * PM, f = 0.9;
    g.save(); g.filter = `blur(${8 * sc}px)`; g.fillStyle = '#8d7c5f'; g.fillRect(c - r - 0.8 * PM, c - r - 0.8 * PM, 2 * r + 1.6 * PM, 2 * r + 1.6 * PM); g.restore();
    g.fillStyle = '#9a8a6c'; g.fillRect(c - r, c - r, 2 * r, 2 * r);
    for (let x = -L.plaza.r; x < L.plaza.r - 0.01; x += f) for (let z = -L.plaza.r; z < L.plaza.r - 0.01; z += f) {
      g.fillStyle = ['#c9b994', '#b8a783', '#d2c39f', '#ae9d7a'][Math.floor(rnd() * 4)]; g.fillRect(px(x) + 0.05 * PM, px(z) + 0.05 * PM, f * PM - 0.1 * PM, f * PM - 0.1 * PM) }
  } else { const c = px(0), r = L.plaza.r * PM; g.save(); g.filter = `blur(${8 * sc}px)`; g.fillStyle = '#8d7c5f'; g.beginPath(); g.arc(c, c, r + 0.9 * PM, 0, 7); g.fill(); g.restore();
    g.fillStyle = '#a8977a'; g.beginPath(); g.arc(c, c, r, 0, 7); g.fill();
    for (let rr = 4; rr < L.plaza.r; rr += 0.42) { const n = Math.floor(2 * Math.PI * rr / 0.42); for (let k = 0; k < n; k++) { const a = k / n * 6.283 + rr; g.fillStyle = ['#bba98a', '#a2906f', '#c6b697', '#958264'][Math.floor(rnd() * 4)]; g.beginPath(); g.ellipse(c + Math.cos(a) * rr * PM, c + Math.sin(a) * rr * PM, 0.18 * PM, 0.15 * PM, a, 0, 7); g.fill() } }
  }
  { const gr = g.createRadialGradient(N / 2, N / 2, N * 0.36, N / 2, N / 2, N * 0.5); const cc = '#' + new THREE.Color(GPv[3] ?? 0x5f7d36).getHexString(); gr.addColorStop(0, cc + '00'); gr.addColorStop(1, cc + 'ff'); g.fillStyle = gr; g.fillRect(0, 0, N, N) }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(2 * HALF, 2 * HALF), new THREE.MeshStandardMaterial({ map: tex, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ground.name = 'ground'; S.add(ground);
  { const far = new THREE.Mesh(new THREE.PlaneGeometry(2000, 2000), new THREE.MeshStandardMaterial({ color: GPv[3] ?? 0x5f7d36, roughness: 1 })); far.rotation.x = -Math.PI / 2; far.position.y = -0.02; far.receiveShadow = true; S.add(far) }

  // 3D road surfaces over the painted ground (js/town3d/roads3d.js, 18 Dec 2026): relief cobbles + kerbs, dirt lanes, flagstones
  let draws = 0;
  if (opt.roads3d !== false) draws += buildRoads(THREE, S, L, { size: N >= 4096 ? 1024 : 512 }).draws;

  // ---- every placement, grouped by model → instanced meshes
  // grouped by model and by a 24 m ground cell, so the camera skips the cells it cannot see (a walk view shows a few)
  const CELL = opt.cell || 24, byModel = new Map(), add = (m, x, z, a, s = 1) => {
    if (!MODELS[m]) return false; const k = m + '|' + Math.floor(x / CELL) + ',' + Math.floor(z / CELL);
    (byModel.get(k) || byModel.set(k, []).get(k)).push([x, z, a, s]); return true };
  for (const b of L.buildings) add(b.model, b.x, b.z, b.rot);
  for (const p of L.props) add(p.model, p.x, p.z, p.rot);
  const loose = [];
  for (const t of L.trees) if (!(t.model && add(t.model, t.x, t.z, t.a, t.s))) loose.push(t);
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), SC = new THREE.Vector3(), E = new THREE.Euler(), COL = new THREE.Color();
  for (const [k, list] of byModel) {
    const root = MODELS[k.split('|')[0]]; root.updateMatrixWorld(true);
    const P = list.map(([x, z, a, s]) => new THREE.Matrix4().compose(V.set(x, 0, z), Q.setFromEuler(E.set(0, a, 0)), SC.set(s, s, s)));
    root.traverse(o => {
      if (!o.isMesh) return;
      const im = new THREE.InstancedMesh(o.geometry, o.material, P.length);
      P.forEach((pm, i) => im.setMatrixAt(i, M4.multiplyMatrices(pm, o.matrixWorld)));
      im.castShadow = im.receiveShadow = true; im.computeBoundingSphere(); S.add(im); draws++;
    });
  }
  // trees without a model (old Fernvale prototype theme): simple instanced shapes
  const inst = (geo, mat, list) => { if (!list.length) return; const m = new THREE.InstancedMesh(geo, mat, list.length); list.forEach(([p, s, c, r], i) => { Q.setFromEuler(E.set(0, r || 0, 0)); m.setMatrixAt(i, M4.compose(V.set(...p), Q, SC.set(...s))); if (c) m.setColorAt(i, COL.set(c)) }); m.castShadow = m.receiveShadow = true; S.add(m); draws++ };
  const trunks = [], crowns = [], cones = [];
  for (const t of loose) {
    trunks.push([[t.x, 1.1 * t.s, t.z], [0.28 * t.s, 2.2 * t.s, 0.28 * t.s]]);
    if (t.k === 2) cones.push([[t.x, 3.6 * t.s, t.z], [1.7 * t.s, 4.2 * t.s, 1.7 * t.s], ['#2f5a2c', '#36652f', '#2a5028'][Math.floor(t.a) % 3], t.a]);
    else for (let k = 0; k < 3; k++) { const a = t.a + k * 2.1, r = 0.7 * t.s; crowns.push([[t.x + Math.cos(a) * r, (2.9 + k * 0.45) * t.s, t.z + Math.sin(a) * r], [1.35 * t.s, 1.15 * t.s, 1.35 * t.s], ['#4f7a2e', '#5d8a34', '#46702a', '#6a9438'][(k + t.k + Math.floor(t.a)) % 4], a]) }
  }
  inst(new THREE.CylinderGeometry(0.5, 0.7, 1, 7), new THREE.MeshStandardMaterial({ color: 0x6b4a2e, roughness: 1 }), trunks);
  inst(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true }), crowns);
  inst(new THREE.ConeGeometry(1, 1, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true }), cones);
  if (!MODELS['street-lamp-post'] && L.lamps?.length) {
    inst(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0x3b2a1c, roughness: 0.9 }), L.lamps.map(l => [[l.x, 1.6, l.z], [0.16, 3.2, 0.16]]));
    inst(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0xffd27a, emissive: 0xffb84a, emissiveIntensity: 0.8 }), L.lamps.map(l => [[l.x, 3.35, l.z], [0.42, 0.5, 0.42]]));
  }
  return { HALF, ground, draws };
}

// ---- walk blocks: every placed model's site.json blocks (boxes and circles) in world metres, for collision.
// Returns { hit(x, z, r) → true when a circle of radius r at (x, z) overlaps a block }.
export function townBlocks(L, info) {
  const B = [], cell = 8, grid = new Map(), key = (i, j) => i * 4096 + j;
  const put = (b, x0, z0, x1, z1) => { for (let i = Math.floor(x0 / cell); i <= Math.floor(x1 / cell); i++) for (let j = Math.floor(z0 / cell); j <= Math.floor(z1 / cell); j++) { const k = key(i, j); (grid.get(k) || grid.set(k, []).get(k)).push(b) } };
  const place = (m, x, z, a, s = 1, trunkOnly = false) => {
    const I = info[m]; if (!I) return;
    const c = Math.cos(a), sn = Math.sin(a), tr = (bx, bz) => [x + (bx * c + bz * sn) * s, z + (-bx * sn + bz * c) * s];   // three.js rotation.y
    const list = I.blocks?.length ? I.blocks : [{ x: (I.min[0] + I.max[0]) / 2, z: (I.min[1] + I.max[1]) / 2, w: (I.max[0] - I.min[0]) * 0.8, d: (I.max[1] - I.min[1]) * 0.8 }];
    for (const k of list) {
      if (k.role === 'deck' || k.role === 'floor') continue;
      const [cx, cz] = tr(k.x || 0, k.z || 0);
      if (k.r != null || trunkOnly) { const r = (k.r ?? 0.4) * s * (trunkOnly ? 0.6 : 1); const b = { cx, cz, r, m }; B.push(b); put(b, cx - r, cz - r, cx + r, cz + r); continue }
      const hx = k.w / 2 * s, hz = k.d / 2 * s, e = Math.abs(hx * c) + Math.abs(hz * sn), f = Math.abs(hx * sn) + Math.abs(hz * c);
      const b = { cx, cz, hx, hz, c, s: sn, m }; B.push(b); put(b, cx - e, cz - f, cx + e, cz + f);
    }
  };
  for (const b of L.buildings) place(b.model, b.x, b.z, b.rot);
  for (const p of L.props) place(p.model, p.x, p.z, p.rot);
  for (const t of L.trees) if (t.model) place(t.model, t.x, t.z, t.a, t.s, true);
  const hit = (x, z, r) => {
    const seen = new Set();
    for (let i = Math.floor((x - r) / cell); i <= Math.floor((x + r) / cell); i++) for (let j = Math.floor((z - r) / cell); j <= Math.floor((z + r) / cell); j++) for (const b of grid.get(key(i, j)) || []) {
      if (seen.has(b)) continue; seen.add(b);
      const dx = x - b.cx, dz = z - b.cz;
      if (b.r != null) { if (dx * dx + dz * dz < (b.r + r) ** 2) return true; continue }
      const lx = dx * b.c - dz * b.s, lz = dx * b.s + dz * b.c;   // into the block's own frame (inverse of the turn above)
      const qx = Math.max(Math.abs(lx) - b.hx, 0), qz = Math.max(Math.abs(lz) - b.hz, 0);
      if (qx * qx + qz * qz < r * r) return true;
    }
    return false;
  };
  return { hit, count: B.length, near: (x, z, d) => B.filter(b => Math.hypot(b.cx - x, b.cz - z) < d) };
}
