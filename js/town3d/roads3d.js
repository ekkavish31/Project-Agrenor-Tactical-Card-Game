// Agrenor 3D town roads (18 Dec 2026, "roads at the Hotel V5 level"): the ground texture alone paints roads flat and
// blurs them up close. This layer lays real surfaces over it:
//   cobble roads  a ribbon of rounded field cobbles with a normal map (stones stand proud, joints sink, moss in the joints),
//                 world-space UVs so crossing roads meet without a seam, and a row of kerb stones along both edges
//   dirt lanes    a ribbon of packed earth along the lane: two wheel ruts, pebbles, a grass strip down the middle,
//                 edges that fade into the grass
//   paved square  flagstones with bevelled edges and worn joints (square plazas)
// Every texture is drawn here on a canvas (no files), so the layer works for any generated town.
// buildRoads(THREE, S, L, { size }) → { draws, meshes }. Called by fernvale-3d.html and tools/town/render.html after buildTown.

function rng(seed) { let s = seed * 9301 + 49297; return () => ((s = (s * 16807) % 2147483647) / 2147483647) }

// height (0..255 grey) → tangent-space normal map; wrap = the texture tiles
function normalMap(h, N, k) {
  const out = new Uint8ClampedArray(N * N * 4), H = (x, y) => h[(((y + N) % N) * N + ((x + N) % N)) * 4];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const dx = (H(x + 1, y) - H(x - 1, y)) * k / 255, dy = (H(x, y + 1) - H(x, y - 1)) * k / 255, l = Math.hypot(dx, dy, 1), i = (y * N + x) * 4;
    out[i] = (-dx / l * 0.5 + 0.5) * 255; out[i + 1] = (dy / l * 0.5 + 0.5) * 255; out[i + 2] = (1 / l * 0.5 + 0.5) * 255; out[i + 3] = 255;
  }
  return out;
}
const canvas = N => { const c = document.createElement('canvas'); c.width = c.height = N; return [c, c.getContext('2d')] };
// draw fn at the 9 wrapped copies so stones crossing the tile edge continue on the other side
const wrap9 = (N, fn) => { for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) fn(ox, oy) };

function cobbleTextures(THREE, N, seed) {
  const r = rng(seed), [ca, a] = canvas(N), [ch, h] = canvas(N);
  a.fillStyle = '#5e5446'; a.fillRect(0, 0, N, N); h.fillStyle = '#000'; h.fillRect(0, 0, N, N);
  // joint dirt and moss
  for (let i = 0; i < 900; i++) { a.fillStyle = ['#4f5a36', '#665a44', '#55603a', '#6d6250'][i % 4]; a.globalAlpha = 0.5; a.beginPath(); a.arc(r() * N, r() * N, 3 + r() * 7, 0, 7); a.fill() }
  a.globalAlpha = 1;
  const G = 12, cell = N / G, cols = ['#b9a888', '#a8977a', '#c4b496', '#9c8a6c', '#b3a386', '#c9bca0', '#a39079', '#8f8068'];
  for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) {
    const cx = (i + 0.5 + (r() - 0.5) * 0.45) * cell, cy = (j + 0.5 + (r() - 0.5) * 0.45) * cell, R = cell * (0.5 + r() * 0.1), rot = r() * 6.28;
    const pts = []; for (let k = 0; k < 9; k++) { const t = rot + k / 9 * 6.283, rr = R * (0.82 + r() * 0.2); pts.push([Math.cos(t) * rr * (1 + 0.12 * Math.cos(2 * t)), Math.sin(t) * rr]) }
    const col = cols[Math.floor(r() * cols.length)], lit = r() * 0.25;
    wrap9(N, (ox, oy) => {
      const X = cx + ox, Y = cy + oy; if (X < -cell || Y < -cell || X > N + cell || Y > N + cell) return;
      const path = g => { g.beginPath(); pts.forEach(([u, v], k) => k ? g.lineTo(X + u, Y + v) : g.moveTo(X + u, Y + v)); g.closePath() };
      // albedo: stone colour, lit toward the upper left, a darker worn rim
      const gr = a.createRadialGradient(X - R * 0.3, Y - R * 0.35, R * 0.1, X, Y, R * 1.05);
      gr.addColorStop(0, new THREE.Color(col).offsetHSL(0, 0, 0.08 + lit * 0.2).getStyle()); gr.addColorStop(0.7, col); gr.addColorStop(1, new THREE.Color(col).offsetHSL(0, 0, -0.14).getStyle());
      a.fillStyle = gr; path(a); a.fill();
      // height: dome
      const hg = h.createRadialGradient(X, Y, R * 0.05, X, Y, R);
      hg.addColorStop(0, '#fff'); hg.addColorStop(0.55, '#d8d8d8'); hg.addColorStop(1, '#303030'); h.fillStyle = hg; path(h); h.fill();
    });
  }
  // fine grit and wear over everything
  const id = a.getImageData(0, 0, N, N), d = id.data;
  for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * 22; d[i] += n; d[i + 1] += n; d[i + 2] += n }
  a.putImageData(id, 0, 0);
  const hd = h.getImageData(0, 0, N, N).data, nm = new ImageData(normalMap(hd, N, 3.2), N, N);
  const [cn, nn] = canvas(N); nn.putImageData(nm, 0, 0);
  return [ca, cn];
}

function dirtTextures(THREE, N, seed) {
  // u across the lane (0 = left edge, 1 = right edge), v along it; alpha fades both edges into the grass
  const r = rng(seed), [ca, a] = canvas(N), [ch, h] = canvas(N);
  a.fillStyle = '#b0926a'; a.fillRect(0, 0, N, N); h.fillStyle = '#808080'; h.fillRect(0, 0, N, N);
  for (let i = 0; i < 1400; i++) { const x = r() * N, y = r() * N, s = 4 + r() * 26; a.globalAlpha = 0.22; a.fillStyle = ['#9a7d55', '#b89c72', '#8d7350', '#c0a47a'][i % 4]; a.beginPath(); a.ellipse(x, y, s, s * 0.6, r() * 3, 0, 7); a.fill() }
  a.globalAlpha = 1;
  // wheel ruts: darker, sunk, packed
  for (const u of [0.3, 0.7]) {
    const g = a.createLinearGradient((u - 0.09) * N, 0, (u + 0.09) * N, 0); g.addColorStop(0, '#a88b6200'); g.addColorStop(0.5, '#6a5034ee'); g.addColorStop(1, '#a88b6200');
    a.fillStyle = g; a.fillRect((u - 0.09) * N, 0, 0.18 * N, N);
    const hg = h.createLinearGradient((u - 0.08) * N, 0, (u + 0.08) * N, 0); hg.addColorStop(0, '#808080'); hg.addColorStop(0.5, '#383838'); hg.addColorStop(1, '#808080');
    h.fillStyle = hg; h.fillRect((u - 0.08) * N, 0, 0.16 * N, N);
  }
  // grass strip down the middle and tufts at the edges
  for (let i = 0; i < 1500; i++) {
    const side = r(), u = side < 0.45 ? 0.5 + (r() - 0.5) * 0.12 : side < 0.72 ? r() * 0.12 : 1 - r() * 0.12, x = u * N, y = r() * N;
    a.strokeStyle = ['#6f8e3f', '#7d9b48', '#5f7d36', '#93a95a'][i % 4]; a.lineWidth = 2 + r() * 2; a.globalAlpha = 0.9;
    a.beginPath(); a.moveTo(x, y); a.lineTo(x + (r() - 0.5) * 8, y - 6 - r() * 10); a.stroke();
  }
  a.globalAlpha = 1;
  // pebbles
  for (let i = 0; i < 520; i++) {
    const x = r() * N, y = r() * N, s = 3 + r() * 7; if (Math.abs(x / N - 0.3) < 0.05 || Math.abs(x / N - 0.7) < 0.05) continue;
    a.fillStyle = ['#c4b496', '#9c8a6c', '#b3a386', '#857560'][i % 4]; a.beginPath(); a.ellipse(x, y, s, s * 0.75, r() * 3, 0, 7); a.fill();
    a.fillStyle = '#ffffff40'; a.beginPath(); a.ellipse(x - s * 0.3, y - s * 0.3, s * 0.4, s * 0.3, 0, 0, 7); a.fill();
    const hg = h.createRadialGradient(x, y, 0, x, y, s); hg.addColorStop(0, '#e0e0e0'); hg.addColorStop(1, '#80808000'); h.fillStyle = hg; h.beginPath(); h.arc(x, y, s, 0, 7); h.fill();
  }
  // edge fade (alpha)
  const id = a.getImageData(0, 0, N, N), d = id.data;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = x / (N - 1), e = Math.min(u, 1 - u), al = Math.min(1, Math.max(0, (e - 0.02 - 0.05 * Math.sin(y / N * 6.283 * 3 + x * 0.01)) / 0.12)), i = (y * N + x) * 4, n = (r() - 0.5) * 16;
    d[i] += n; d[i + 1] += n; d[i + 2] += n; d[i + 3] = al * 255;
  }
  a.putImageData(id, 0, 0);
  const hd = h.getImageData(0, 0, N, N).data, [cn, nn] = canvas(N); nn.putImageData(new ImageData(normalMap(hd, N, 2.0), N, N), 0, 0);
  return [ca, cn];
}

function flagTextures(THREE, N, seed, n = 4) {
  // n × n flagstones per tile, bevelled, each a little different in tone, joints worn and dark
  const r = rng(seed), [ca, a] = canvas(N), [ch, h] = canvas(N), f = N / n, j = f * 0.05;
  a.fillStyle = '#6f6552'; a.fillRect(0, 0, N, N); h.fillStyle = '#000'; h.fillRect(0, 0, N, N);
  const cols = ['#c9b994', '#b8a783', '#d2c39f', '#ae9d7a', '#c2b28e'];
  for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) {
    const x = i * f + j, y = k * f + j, w = f - 2 * j, col = cols[Math.floor(r() * cols.length)];
    const g = a.createLinearGradient(x, y, x + w, y + w); g.addColorStop(0, new THREE.Color(col).offsetHSL(0, 0, 0.05).getStyle()); g.addColorStop(1, new THREE.Color(col).offsetHSL(0, 0, -0.06).getStyle());
    a.fillStyle = g; a.beginPath(); a.roundRect(x, y, w, w, j * 1.5); a.fill();
    for (let s = 0; s < 6; s++) { a.fillStyle = '#00000014'; a.beginPath(); a.ellipse(x + r() * w, y + r() * w, 6 + r() * 30, 4 + r() * 16, r() * 3, 0, 7); a.fill() }   // stains
    if (r() < 0.25) { a.strokeStyle = '#00000040'; a.lineWidth = 2; a.beginPath(); a.moveTo(x + r() * w, y); a.lineTo(x + r() * w, y + w * (0.4 + r() * 0.6)); a.stroke() }   // a crack
    for (let b = 0; b < 6; b++) { const e = j * 1.6 * (1 - b / 6), v = 90 + b * 27; h.fillStyle = `rgb(${v},${v},${v})`; h.beginPath(); h.roundRect(x + e, y + e, w - 2 * e, w - 2 * e, j); h.fill() }
  }
  for (let i = 0; i < 500; i++) { a.fillStyle = ['#4f5a36', '#5e6a3c'][i % 2]; a.globalAlpha = 0.45; const ax = Math.floor(r() * n) * f + (r() < 0.5 ? 0 : r() * f), ay = ax % f < 1 ? r() * N : Math.floor(r() * n) * f; a.beginPath(); a.arc(ax, ay, 2 + r() * 4, 0, 7); a.fill() }   // moss in the joints
  a.globalAlpha = 1;
  const hd = h.getImageData(0, 0, N, N).data, [cn, nn] = canvas(N); nn.putImageData(new ImageData(normalMap(hd, N, 2.6), N, N), 0, 0);
  return [ca, cn];
}

const tex = (THREE, c, srgb, aniso = 8) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t };

// smooth side offsets of a polyline (x, z) at distance k (left +)
function offsets(pts) {
  return pts.map((p, i, a) => { const q = a[Math.min(i + 1, a.length - 1)], o = a[Math.max(i - 1, 0)], l = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1; return [-(q[1] - o[1]) / l, (q[0] - o[0]) / l] });
}

// the square fills the space inside the four streets round it (user, 18 Dec 2026: paving right up to the road edge, no grass):
// for each side, the nearest straight cobble segment parallel to that side and crossing the square sets the edge
export function plazaRect(L) {
  const P = L.plaza; if (!P || P.shape !== 'square' || !P.r) return null;
  const r = P.r, cx = P.x || 0, cz = P.z || 0, R = { x0: cx - r, x1: cx + r, z0: cz - r, z1: cz + r };
  for (const rd of (L.roads || []).filter(q => q.type === 'cobble')) for (let i = 0; i < rd.pts.length - 1; i++) {
    const [a, b] = [rd.pts[i], rd.pts[i + 1]], hw = rd.w / 2;
    if (Math.abs(a[0] - b[0]) < 0.05) {   // runs along z
      const z0 = Math.min(a[1], b[1]), z1 = Math.max(a[1], b[1]); if (z1 < cz - r * 0.5 || z0 > cz + r * 0.5) continue;
      const x = a[0]; if (x > cx && x - hw < cx + r * 1.6) R.x1 = Math.min(R.x1 === cx + r ? 1e9 : R.x1, x - hw); else if (x < cx && x + hw > cx - r * 1.6) R.x0 = Math.max(R.x0 === cx - r ? -1e9 : R.x0, x + hw);
    } else if (Math.abs(a[1] - b[1]) < 0.05) {   // runs along x
      const x0 = Math.min(a[0], b[0]), x1 = Math.max(a[0], b[0]); if (x1 < cx - r * 0.5 || x0 > cx + r * 0.5) continue;
      const z = a[1]; if (z > cz && z - hw < cz + r * 1.6) R.z1 = Math.min(R.z1 === cz + r ? 1e9 : R.z1, z - hw); else if (z < cz && z + hw > cz - r * 1.6) R.z0 = Math.max(R.z0 === cz - r ? -1e9 : R.z0, z + hw);
    }
  }
  return R;
}

export function buildRoads(THREE, S, L, opt = {}) {
  const N = opt.size || 1024, seed = (L.seed || 1) * 31 + 5, meshes = [];
  const roads = L.roads || [], cobble = roads.filter(r => r.type === 'cobble'), dirt = roads.filter(r => r.type !== 'cobble');
  // ---- cobble ribbons: one geometry for every cobbled street, world UVs (tile 2.4 m)
  if (cobble.length) {
    const [ca, cn] = cobbleTextures(THREE, N, seed), T = 2.4, P = [], U = [], I = [];
    for (const r of cobble) {
      const o = offsets(r.pts), hw = r.w / 2 + 0.05, b = P.length / 3;
      r.pts.forEach((p, i) => { for (const s of [1, -1]) { const x = p[0] + o[i][0] * hw * s, z = p[1] + o[i][1] * hw * s; P.push(x, 0.03, z); U.push(x / T, -z / T) } });
      for (let i = 0; i < r.pts.length - 1; i++) { const k = b + i * 2; I.push(k, k + 2, k + 1, k + 1, k + 2, k + 3) }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex(THREE, ca, true), normalMap: tex(THREE, cn, false), normalScale: new THREE.Vector2(1.1, 1.1), roughness: 0.92, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    m.receiveShadow = true; m.name = 'roads-cobble'; S.add(m); meshes.push(m);
    // ---- kerb stones along both edges (left out where the edge runs inside another cobbled street or the square)
    const segs = []; for (const r of cobble) for (let i = 0; i < r.pts.length - 1; i++) segs.push([r.pts[i], r.pts[i + 1], r.w / 2]);
    const inside = (x, z) => { for (const [p, q, hw] of segs) { const dx = q[0] - p[0], dz = q[1] - p[1], l2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - p[0]) * dx + (z - p[1]) * dz) / l2)); if (Math.hypot(x - p[0] - dx * t, z - p[1] - dz * t) < hw - 0.15) return true } return false };
    const pr = L.plaza?.r || 0, PR = plazaRect(L), inPlaza = (x, z) => PR ? x > PR.x0 - 0.5 && x < PR.x1 + 0.5 && z > PR.z0 - 0.5 && z < PR.z1 + 0.5 : Math.hypot(x, z) < pr + 1.2;
    const K = [], rnd = rng(seed + 7), STEP = 0.56;
    for (const r of cobble) {
      const o = offsets(r.pts);
      for (const s of [1, -1]) {
        let carry = 0;
        for (let i = 0; i < r.pts.length - 1; i++) {
          const p = r.pts[i], q = r.pts[i + 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (!l) continue;
          const ang = Math.atan2(q[0] - p[0], q[1] - p[1]);
          for (let d = carry; d < l; d += STEP) {
            const t = d / l, nx = o[i][0] + (o[i + 1][0] - o[i][0]) * t, nz = o[i][1] + (o[i + 1][1] - o[i][1]) * t, e = r.w / 2 + 0.08;
            const x = p[0] + (q[0] - p[0]) * t + nx * e * s, z = p[1] + (q[1] - p[1]) * t + nz * e * s;
            if (!inside(x, z) && !inPlaza(x, z)) K.push([x, z, ang + (rnd() - 0.5) * 0.06, 0.48 + rnd() * 0.05, 0.85 + rnd() * 0.25]);
          }
          carry = (carry - l) % STEP; if (carry < 0) carry += STEP;
        }
      }
    }
    if (K.length) {
      const geo = new THREE.BoxGeometry(1, 0.14, 0.24, 1, 1, 1); geo.translate(0, 0.05, 0);
      // round the top edges a little: pull the top vertices in
      const pa = geo.attributes.position; for (let i = 0; i < pa.count; i++) if (pa.getY(i) > 0.1) { pa.setZ(i, pa.getZ(i) * 0.75); pa.setX(i, pa.getX(i) * 0.94) } geo.computeVertexNormals();
      const km = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 }), K.length), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), SC = new THREE.Vector3(), E = new THREE.Euler(), C = new THREE.Color();
      K.forEach(([x, z, a, len, tone], i) => { Q.setFromEuler(E.set(0, a + Math.PI / 2, 0)); km.setMatrixAt(i, M4.compose(V.set(x, 0, z), Q, SC.set(len, 1, 1))); km.setColorAt(i, C.setRGB(0.62 * tone, 0.58 * tone, 0.52 * tone)) });
      km.castShadow = km.receiveShadow = true; km.name = 'roads-kerb'; S.add(km); meshes.push(km);
    }
  }
  // ---- dirt lanes: ribbons with UVs along the lane (tile 3 m), edges fade into the grass
  if (dirt.length) {
    const [ca, cn] = dirtTextures(THREE, N / 2, seed + 1), T = 3.0, P = [], U = [], I = [];
    for (const r of dirt) {
      const o = offsets(r.pts), hw = r.w / 2 + 0.45, b = P.length / 3; let v = 0;
      r.pts.forEach((p, i) => { if (i) v += Math.hypot(p[0] - r.pts[i - 1][0], p[1] - r.pts[i - 1][1]) / T; for (const s of [1, -1]) { P.push(p[0] + o[i][0] * hw * s, 0.02, p[1] + o[i][1] * hw * s); U.push(s > 0 ? 0 : 1, v) } });
      for (let i = 0; i < r.pts.length - 1; i++) { const k = b + i * 2; I.push(k, k + 2, k + 1, k + 1, k + 2, k + 3) }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
    const mt = new THREE.MeshStandardMaterial({ map: tex(THREE, ca, true), normalMap: tex(THREE, cn, false), normalScale: new THREE.Vector2(0.9, 0.9), roughness: 1, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    const m = new THREE.Mesh(g, mt); m.receiveShadow = true; m.renderOrder = 1; m.name = 'roads-dirt'; S.add(m); meshes.push(m);
  }
  // ---- the paved square
  const PR = plazaRect(L);
  if (PR) {
    // flagstones out to the inner road edges (+ 0.15 m under the cobbles, so no seam shows)
    const x0 = PR.x0 - 0.15, x1 = PR.x1 + 0.15, z0 = PR.z0 - 0.15, z1 = PR.z1 + 0.15, T = 3.6, g = new THREE.PlaneGeometry(x1 - x0, z1 - z0);
    const [ca, cn] = flagTextures(THREE, N, seed + 2);
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (x1 - x0) / T, uv.getY(i) * (z1 - z0) / T);
    g.translate((x0 + x1) / 2, -(z0 + z1) / 2, 0);   // plane XY → ground XZ after the −90° turn (y → −z)
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex(THREE, ca, true), normalMap: tex(THREE, cn, false), roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
    m.rotation.x = -Math.PI / 2; m.position.y = 0.025; m.receiveShadow = true; m.name = 'roads-square'; S.add(m); meshes.push(m);
  }
  return { draws: meshes.length, meshes };
}
