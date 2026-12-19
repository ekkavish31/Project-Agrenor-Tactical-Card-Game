// Agrenor 3D town ground detail (18 Dec 2026, user: "one flat light-green grass over the whole village makes it look floaty").
// Three things tie the town to its ground, all painted once into buildTown's ground canvas (no cost per frame) plus one
// instanced mesh of grass tufts (one draw):
//   1 · grass that is not one colour: wide soft patches of darker / drier / lusher grass (a blurred low-res noise
//       canvas laid over the base), bare earth patches, clover and wild-flower specks, and a darker base tone
//   2 · contact shadows: a soft dark footprint under every building, prop, fence and tree (ambient occlusion in the
//       texture), so a wall meets the ground instead of hovering over it
//   3 · worn earth around building bases and along road sides (feet and cart wheels), and grass tufts in 3D along
//       walls, fences, road edges and in clumps over open grass, so the flat plane gets a little height
// Footprints come from each model's site.json blocks (the walls, not the eaves); a model without blocks uses its
// bounding box. Used by scene.js buildTown; opt.groundDetail === false turns it all off (fernvale-3d.html ?flatground).

// palette per town ground: [patch colours (dark, dry, lush)], bare earth, tuft colours, flowers (none on snow / rock)
export const DETAIL = {
  grass: { patches: ['#46632a', '#8a8a46', '#55822f', '#62702f'], earth: ['#7d6646', '#6e5a3c', '#8c7552'], tuft: ['#4c6e2a', '#5a7d30', '#6a8a36', '#7a8f3c'], flowers: ['#f4f0e0', '#f1d24a', '#c48ad8', '#e8889a', '#fbfbf4'] },
  dry: { patches: ['#7d7c40', '#a89a5c', '#6f7a38', '#b0a060'], earth: ['#9a8358', '#8a7448', '#a88f62'], tuft: ['#7d7a3c', '#8f8a48', '#a09650', '#6d7436'], flowers: ['#f1d24a', '#e0a040'] },
  rock: { patches: ['#646a52', '#7f8470', '#5a6448', '#8a8a78'], earth: ['#6e6a58', '#7a7462', '#5f5b4b'], tuft: ['#5a6644', '#687450', '#4f5a3c'], flowers: [] },
  snow: { patches: ['#c9d2da', '#f4f6f8', '#bcc6cf', '#dfe5ea'], earth: ['#a7aeb4', '#9aa2a8', '#b5bcc1'], tuft: ['#8a9a8c', '#9aa89a', '#7d8c80'], flowers: [] },
};

// footprints: world polygons for every placed model, [[x, z] × 4] each, from site blocks (walls) or the bounding box
export function footprints(THREE, L, MODELS) {
  const cache = {};
  const local = m => {
    if (cache[m]) return cache[m];
    const sc = MODELS[m]; if (!sc) return (cache[m] = []);
    const bl = (sc.userData.site?.blocks || []).filter(b => b.role !== 'deck' && b.role !== 'floor' && b.w && b.d);
    if (bl.length) return (cache[m] = bl.map(b => ({ x: b.x || 0, z: -(b.y || 0), w: b.w, d: b.d })));
    const B = new THREE.Box3().setFromObject(sc);
    return (cache[m] = [{ x: (B.min.x + B.max.x) / 2, z: (B.min.z + B.max.z) / 2, w: (B.max.x - B.min.x) * 0.9, d: (B.max.z - B.min.z) * 0.9, box: true, h: B.max.y }]);
  };
  const out = [];
  const place = (kind, m, x, z, a = 0, s = 1) => {
    const c = Math.cos(a), sn = Math.sin(a), tr = (bx, bz) => [x + (bx * c + bz * sn) * s, z + (-bx * sn + bz * c) * s];
    for (const k of local(m)) out.push({ kind, m, poly: [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => tr(k.x + u * k.w / 2, k.z + v * k.d / 2)), w: k.w * s, d: k.d * s });
  };
  for (const b of L.buildings) place('building', b.model, b.x, b.z, b.rot, b.s || 1);
  for (const p of L.props) if (p.model) place(p.fence || p.gate ? 'fence' : 'prop', p.model, p.x, p.z, p.rot);
  for (const t of L.trees) out.push({ kind: 'tree', x: t.x, z: t.z, s: t.s || 1, m: t.model });
  return out;
}

const grow = (poly, k) => {   // push each corner k metres out from the middle
  const cx = poly.reduce((a, p) => a + p[0], 0) / poly.length, cz = poly.reduce((a, p) => a + p[1], 0) / poly.length;
  return poly.map(([x, z]) => { const dx = x - cx, dz = z - cz, l = Math.hypot(dx, dz) || 1; return [x + dx / l * k * 1.414, z + dz / l * k * 1.414] });
};

// 1 · the grass itself, painted right after the flat base fill (before fields, lots, paths and roads cover it)
export function paintGrass(g, N, px, PM, rnd, D) {
  // wide soft patches: random values on a small canvas, blurred there (cheap) and stretched over the ground
  const layers = [];
  for (const [n, a, blur] of [[40, 0.7, 2], [140, 0.45, 1.5]]) {
    const c = document.createElement('canvas'); c.width = c.height = n; const s = c.getContext('2d');
    for (let i = 0; i < n * n * 0.35; i++) { s.globalAlpha = 0.5 + rnd() * 0.5; s.fillStyle = D.patches[Math.floor(rnd() * D.patches.length)]; s.fillRect(Math.floor(rnd() * n), Math.floor(rnd() * n), 1 + Math.floor(rnd() * 2), 1 + Math.floor(rnd() * 2)) }
    const b = document.createElement('canvas'); b.width = b.height = n; const bg = b.getContext('2d'); bg.filter = `blur(${blur}px)`; bg.drawImage(c, 0, 0);
    layers.push([b, a]);
  }
  // the same patches again over a lawn / meadow lot (lotPainter calls this inside the lot's clip), so lots don't go flat
  const overlay = (k = 1) => { for (const [b, a] of layers) { g.save(); g.globalAlpha = a * k; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(b, 0, 0, N, N); g.restore() } };
  overlay();
  // bare earth: a few worn patches, each a blob of overlapping specks so the edge breaks up into the grass
  const sc = N / 4096;
  for (let i = 0; i < 70 * sc * sc * 4; i++) {
    const x = rnd() * N, y = rnd() * N, R = (1 + rnd() * 2.5) * PM;
    for (let k = 0; k < 40; k++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * R; g.globalAlpha = 0.25 + rnd() * 0.35; g.fillStyle = D.earth[k % D.earth.length];
      g.beginPath(); g.ellipse(x + Math.cos(a) * r, y + Math.sin(a) * r, (0.15 + rnd() * 0.35) * PM, (0.1 + rnd() * 0.25) * PM, rnd() * 3, 0, 7); g.fill() }
  }
  // clover / dark grass clumps and wild flowers in drifts (a flower never stands alone)
  for (let i = 0; i < 9000 * sc * sc; i++) { g.globalAlpha = 0.35; g.fillStyle = D.patches[i % 2 ? 0 : 2]; g.beginPath(); g.ellipse(rnd() * N, rnd() * N, (0.12 + rnd() * 0.3) * PM, (0.08 + rnd() * 0.2) * PM, rnd() * 3, 0, 7); g.fill() }
  if (D.flowers.length) for (let i = 0; i < 260 * sc * sc * 4; i++) {
    const x = rnd() * N, y = rnd() * N, col = D.flowers[Math.floor(rnd() * D.flowers.length)], n = 6 + Math.floor(rnd() * 18), R = (0.4 + rnd() * 1.2) * PM;
    for (let k = 0; k < n; k++) { g.globalAlpha = 0.9; g.fillStyle = col; g.beginPath(); g.arc(x + (rnd() - 0.5) * 2 * R, y + (rnd() - 0.5) * 2 * R, (0.04 + rnd() * 0.03) * PM, 0, 7); g.fill() }
  }
  g.globalAlpha = 1;
  return overlay;
}

// 3 · worn earth: around building bases (painted before lots and paths, so a paved yard keeps its paving) and along roads
export function paintWear(g, px, PM, rnd, D, F, L) {
  const blob = (x, z, R, alpha) => { for (let k = 0; k < 3; k++) { g.globalAlpha = alpha * (0.5 + rnd() * 0.5); g.fillStyle = D.earth[Math.floor(rnd() * D.earth.length)];
    g.beginPath(); g.ellipse(px(x + (rnd() - 0.5) * R), px(z + (rnd() - 0.5) * R), R * (0.5 + rnd() * 0.6) * PM, R * (0.35 + rnd() * 0.45) * PM, rnd() * 3, 0, 7); g.fill() } };
  for (const f of F) {
    if (f.kind !== 'building') continue;
    const P = grow(f.poly, 0.35);
    for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4], Ln = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let t = 0; t < Ln; t += 0.45) { const u = t / Ln; blob(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, 0.45 + rnd() * 0.5, 0.32) } }
  }
  for (const r of L.roads) for (const sd of [-1, 1]) {   // wheel-scuffed verges: earth blobs just outside both edges, more near bends
    for (let i = 1; i < r.pts.length; i++) { const a = r.pts[i - 1], b = r.pts[i], Ln = Math.hypot(b[0] - a[0], b[1] - a[1]); if (!Ln) continue; const n = [-(b[1] - a[1]) / Ln, (b[0] - a[0]) / Ln];
      for (let t = 0; t < Ln; t += 0.6) { if (rnd() < 0.35) continue; const u = t / Ln, o = sd * (r.w / 2 + 0.2 + rnd() * 0.6); blob(a[0] + (b[0] - a[0]) * u + n[0] * o, a[1] + (b[1] - a[1]) * u + n[1] * o, 0.3 + rnd() * 0.45, 0.28) } }
  }
  g.globalAlpha = 1;
}

// 2 · contact shadows, painted last over every surface: a dark soft footprint, stacked a few times growing outward
export function paintContact(g, px, PM, F) {
  g.save(); g.fillStyle = '#1d1a10';
  const fillPoly = P => { g.beginPath(); P.forEach(([x, z], i) => i ? g.lineTo(px(x), px(z)) : g.moveTo(px(x), px(z))); g.closePath(); g.fill() };
  for (const f of F) {
    if (f.kind === 'tree') {   // trunk ring and a faint canopy shade
      const x = px(f.x), y = px(f.z);
      for (const [r, a] of [[0.7 * f.s * 2, 0.22], [2.4 * f.s * 2, 0.12]]) { const gr = g.createRadialGradient(x, y, 0, x, y, r * PM); gr.addColorStop(0, `rgba(29,26,16,${a})`); gr.addColorStop(1, 'rgba(29,26,16,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * PM, 0, 7); g.fill() }
      g.fillStyle = '#1d1a10'; continue;
    }
    const steps = f.kind === 'building' ? [[1.3, 0.06], [0.8, 0.08], [0.45, 0.11], [0.2, 0.14], [0.06, 0.18]] : f.kind === 'fence' ? [[0.22, 0.1], [0.08, 0.16]] : [[0.3, 0.08], [0.12, 0.14], [0.03, 0.14]];
    for (const [k, a] of steps) { g.globalAlpha = a; fillPoly(grow(f.poly, k)) }
  }
  g.restore();
}

// 3b · grass tufts in 3D: crossed blade cards (8 triangles, both windings), one instanced mesh. Spots: along walls and fences, along
// road verges, around tree trunks, and in clumps over open grass. `mask(x, z)` says whether that ground is grass.
export function buildTufts(THREE, S, L, F, D, mask, rnd, opt = {}) {
  const T = document.createElement('canvas'); T.width = 64; T.height = 64; const t = T.getContext('2d');
  for (let i = 0; i < 26; i++) {   // blades from the bottom middle, fanning out
    const x0 = 32 + (rnd() - 0.5) * 22, lean = (x0 - 32) * 0.9 + (rnd() - 0.5) * 16, h = 30 + rnd() * 32, w = 2 + rnd() * 2.5;
    t.fillStyle = ['#b9cf8a', '#cfe0a0', '#a7c078', '#dfe9b6'][i % 4];
    t.beginPath(); t.moveTo(x0 - w, 64); t.quadraticCurveTo(x0 + lean * 0.4, 64 - h * 0.6, x0 + lean, 64 - h); t.quadraticCurveTo(x0 + lean * 0.4 + w * 0.6, 64 - h * 0.55, x0 + w, 64); t.closePath(); t.fill();
  }
  const g = t.getImageData(0, 0, 64, 64); for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const i = (y * 64 + x) * 4, k = 0.55 + 0.45 * (1 - y / 64); g.data[i] *= k; g.data[i + 1] *= k; g.data[i + 2] *= k } t.putImageData(g, 0, 0);   // darker at the root
  const tex = new THREE.CanvasTexture(T); tex.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.BufferGeometry(), pos = [], uv = [], idx = [];
  for (let q = 0; q < 2; q++) { const a = q * Math.PI / 2 + 0.4, c = Math.cos(a) * 0.5, s = Math.sin(a) * 0.5, b = pos.length / 3;
    pos.push(-c, 0, -s, c, 0, s, c, 1, s, -c, 1, -s); uv.push(0, 0, 1, 0, 1, 1, 0, 1); idx.push(b, b + 1, b + 2, b, b + 2, b + 3, b, b + 2, b + 1, b, b + 3, b + 2) }   // both windings: a DoubleSide back face would flip the up normal and go black
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(new Array(pos.length / 3).fill([0, 1, 0]).flat(), 3)); geo.setIndex(idx);   // lit like the ground under it
  const mat = new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.5, roughness: 1 });
  const spots = [], max = opt.max || 9000;
  const put = (x, z, k = 1) => { if (spots.length < max && mask(x, z)) spots.push([x, z, (0.34 + rnd() * 0.36) * k]) };
  for (const f of F) {
    if (f.kind === 'tree') { if (f.m) for (let i = 0; i < 5; i++) { const a = rnd() * 6.283, r = (0.35 + rnd() * 0.5) * f.s * 2; put(f.x + Math.cos(a) * r, f.z + Math.sin(a) * r) } continue }
    if (f.kind === 'prop' && f.w * f.d < 0.6) continue;
    const P = grow(f.poly, f.kind === 'building' ? 0.15 : 0.08), every = f.kind === 'building' ? 0.55 : 0.8;
    for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4], Ln = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let s = rnd() * every; s < Ln; s += every * (0.6 + rnd() * 0.8)) { const u = s / Ln, o = rnd() * 0.25; put(a[0] + (b[0] - a[0]) * u + (rnd() - 0.5) * o, a[1] + (b[1] - a[1]) * u + (rnd() - 0.5) * o, f.kind === 'building' ? 1.1 : 0.9) } }
  }
  for (const r of L.roads) for (const sd of [-1, 1]) for (let i = 1; i < r.pts.length; i++) {
    const a = r.pts[i - 1], b = r.pts[i], Ln = Math.hypot(b[0] - a[0], b[1] - a[1]); if (!Ln) continue; const n = [-(b[1] - a[1]) / Ln, (b[0] - a[0]) / Ln];
    for (let s = rnd(); s < Ln; s += 0.5 + rnd() * 1.1) { const u = s / Ln, o = sd * (r.w / 2 + 0.45 + rnd() * 0.9); put(a[0] + (b[0] - a[0]) * u + n[0] * o, a[1] + (b[1] - a[1]) * u + n[1] * o) }
  }
  const H = L.half + 12;
  for (let c = 0; c < (opt.clumps || 700); c++) {   // clumps over open grass
    const cx = (rnd() * 2 - 1) * H, cz = (rnd() * 2 - 1) * H, n = 3 + Math.floor(rnd() * 9);
    for (let k = 0; k < n; k++) put(cx + (rnd() - 0.5) * 1.6, cz + (rnd() - 0.5) * 1.6, 0.9 + rnd() * 0.5);
  }
  if (!spots.length) return { draws: 0 };
  const m = new THREE.InstancedMesh(geo, mat, spots.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), SC = new THREE.Vector3(), E = new THREE.Euler(), C = new THREE.Color();
  spots.forEach(([x, z, s], i) => { m.setMatrixAt(i, M.compose(V.set(x, -0.02, z), Q.setFromEuler(E.set(0, rnd() * 6.283, 0)), SC.set(s * 1.3, s, s * 1.3))); m.setColorAt(i, C.set(D.tuft[Math.floor(rnd() * D.tuft.length)])) });
  m.receiveShadow = true; m.castShadow = false; m.name = 'grass-tufts'; m.computeBoundingSphere(); S.add(m);
  return { draws: 1, count: spots.length };
}

// grass mask: the finished ground canvas shrunk to 1 px ≈ 0.5 m, with every footprint blacked out; green-ish = grass
export function grassMask(cv, HALF, F) {
  const n = Math.min(512, Math.ceil(HALF * 4)), c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(cv, 0, 0, n, n); const px = v => (v + HALF) / (2 * HALF) * n;
  g.fillStyle = '#000'; for (const f of F) if (f.poly) { g.beginPath(); grow(f.poly, 0.05).forEach(([x, z], i) => i ? g.lineTo(px(x), px(z)) : g.moveTo(px(x), px(z))); g.closePath(); g.fill() }
  const d = g.getImageData(0, 0, n, n).data;
  return (x, z) => { const i = Math.floor(px(x)), j = Math.floor(px(z)); if (i < 0 || j < 0 || i >= n || j >= n) return false; const k = (j * n + i) * 4, r = d[k], gg = d[k + 1], b = d[k + 2];
    return gg > 40 && gg > r * 1.02 && gg > b * 1.25 };
}
