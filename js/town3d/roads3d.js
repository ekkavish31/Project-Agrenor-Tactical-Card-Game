// Agrenor 3D town roads (18 Dec 2026, "roads at the Hotel V5 level"): the ground texture alone paints roads flat and
// blurs them up close. This layer lays real surfaces over it:
//   cobble roads  a ribbon of rounded field cobbles with a normal map (stones stand proud, joints sink, moss in the joints),
//                 world-space UVs so crossing roads meet without a seam, and a row of kerb stones along both edges
//   dirt lanes    a ribbon of packed earth along the lane: two wheel ruts, pebbles, a grass strip down the middle,
//                 edges that fade into the grass
//   paved square  flagstones with bevelled edges and worn joints (square plazas)
// Every texture is drawn here on a canvas (no files), so the layer works for any generated town.
// buildRoads(THREE, S, L, { size }) → { draws, meshes }. Called by fernvale-3d.html and tools/town/render.html after buildTown.

import { keep } from './sharp.js';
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
  a.fillStyle = '#463e32'; a.fillRect(0, 0, N, N); h.fillStyle = '#000'; h.fillRect(0, 0, N, N);   // 19 Dec 2026: darker joints, as the 2D streets
  // joint dirt and moss
  for (let i = 0; i < 1600; i++) { a.fillStyle = ['#4f5a36', '#5d5240', '#55603a', '#3f4a2c', '#62683e'][i % 5]; a.globalAlpha = 0.6; a.beginPath(); a.arc(r() * N, r() * N, 3 + r() * 7, 0, 7); a.fill() }
  a.globalAlpha = 1;
  const G = 12, cell = N / G, cols = ['#b2a184', '#a08f72', '#bcac8e', '#93826a', '#a99a80', '#c2b498', '#9a8873', '#857766', '#8f8a7c', '#a79a86', '#7d725f'];
  for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) {
    const cx = (i + 0.5 + (r() - 0.5) * 0.45) * cell, cy = (j + 0.5 + (r() - 0.5) * 0.45) * cell, R = cell * (0.5 + r() * 0.1), rot = r() * 6.28;
    const pts = []; for (let k = 0; k < 9; k++) { const t = rot + k / 9 * 6.283, rr = R * (0.82 + r() * 0.2); pts.push([Math.cos(t) * rr * (1 + 0.12 * Math.cos(2 * t)), Math.sin(t) * rr]) }
    if (r() < 0.035) continue;   // a lost stone: the joint dirt and moss show through
    const sunk = r() < 0.12, dirty = r() < 0.3, col = new THREE.Color(cols[Math.floor(r() * cols.length)]).offsetHSL(0, 0, dirty ? -0.07 - r() * 0.06 : 0).getStyle(), lit = r() * 0.25;
    wrap9(N, (ox, oy) => {
      const X = cx + ox, Y = cy + oy; if (X < -cell || Y < -cell || X > N + cell || Y > N + cell) return;
      const path = g => { g.beginPath(); pts.forEach(([u, v], k) => k ? g.lineTo(X + u, Y + v) : g.moveTo(X + u, Y + v)); g.closePath() };
      // albedo: stone colour, lit toward the upper left, a darker worn rim
      const gr = a.createRadialGradient(X - R * 0.3, Y - R * 0.35, R * 0.1, X, Y, R * 1.05);
      gr.addColorStop(0, new THREE.Color(col).offsetHSL(0, 0, 0.08 + lit * 0.2).getStyle()); gr.addColorStop(0.7, col); gr.addColorStop(1, new THREE.Color(col).offsetHSL(0, 0, -0.2).getStyle());
      a.fillStyle = gr; path(a); a.fill();
      // height: dome
      const hg = h.createRadialGradient(X, Y, R * 0.05, X, Y, R);
      hg.addColorStop(0, sunk ? '#a0a0a0' : '#fff'); hg.addColorStop(0.55, sunk ? '#888' : '#d8d8d8'); hg.addColorStop(1, '#303030'); h.fillStyle = hg; path(h); h.fill();
    });
  }
  // moss creeping out of the joints onto stone edges, then fine grit over everything
  for (let i = 0; i < 700; i++) { const x = r() * N, y = r() * N, s = 2 + r() * 5; a.globalAlpha = 0.35 + r() * 0.3; a.fillStyle = ['#5a6a34', '#4c5c2e', '#6c7440'][i % 3]; a.beginPath(); a.ellipse(x, y, s, s * 0.7, r() * 3, 0, 7); a.fill() }
  a.globalAlpha = 1;
  const id = a.getImageData(0, 0, N, N), d = id.data;
  for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * 22; d[i] += n; d[i + 1] += n; d[i + 2] += n }
  a.putImageData(id, 0, 0);
  const hd = h.getImageData(0, 0, N, N).data, nm = new ImageData(normalMap(hd, N, 4.6), N, N);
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

// the paved square as ONE picture (19 Dec 2026, user: "the square looks flat, plain and new next to the 2D"): no repeating tile.
// Flagstones in courses of random depth, each of random length, corners a little off square and sometimes chipped, some
// sunk or tilted (height map → normal map), tones from warm beige to grey, stains, cracks, moss and dirt in the joints
// (thicker toward the square's edges and wherever the world noise says damp), and a wide grime layer over all of it.
// Canvas (X, Y) = world (x0 + X / ppm, z0 + Y / ppm).
// v98.1530 · the square's paving per town (L.plaza.pave from js/town3d/fountains.js): stone size (min, + random), colours, moss
const SQUARE_LOOK = {
  slab: { w: [0.9, 0.7], d: [0.8, 0.5], cols: ['#b4afa2', '#a9a598', '#9b968a', '#bdb8aa', '#8f8a7e', '#c4bfb2'], base: '#4a463e' },
  granite: { w: [1.0, 0.6], d: [0.9, 0.4], cols: ['#8b9096', '#7e838a', '#9aa0a6', '#747980', '#a3a8ad', '#6e737a'], base: '#35383c', moss: 0.4 },
  brick: { w: [0.42, 0.06], d: [0.2, 0.02], cols: ['#c8955a', '#b9824a', '#d4a46a', '#a8763f', '#c48a52'], base: '#6e4a2e', moss: 0.3 },
  tile: { w: [0.55, 0.04], d: [0.55, 0.02], cols: ['#b4623e', '#a9553a', '#c0724a', '#9e4c34', '#b86a44'], base: '#5a3828', moss: 0.3 },
  sand: { w: [0.28, 0.25], d: [0.26, 0.2], cols: ['#d8cba8', '#c9bb96', '#e2d6b6', '#b8aa86', '#cfc29e'], base: '#8a7e62', moss: 0.2 },
  radial: { w: [0.3, 0.22], d: [0.28, 0.16], cols: ['#bba98a', '#a2906f', '#c6b697', '#958264', '#b09c7c'], base: '#5a4e3c' },
  mosaic: { w: [0.42, 0.06], d: [0.2, 0.02], cols: ['#d4a46a', '#c8955a', '#e6cfa0', '#b9824a'], base: '#6e4a2e', moss: 0.2, star: ['#2f6f9a', '#d9822b'], starR: 7.5 },
};
function squareTextures(THREE, W, D, seed, maxPx, look = {}) {
  const r = rng(seed), n = vnoise(seed + 3), ppm = Math.min(80, maxPx / Math.max(W, D)), NW = Math.ceil(W * ppm), ND = Math.ceil(D * ppm);
  const cv = () => { const c = document.createElement('canvas'); c.width = NW; c.height = ND; return [c, c.getContext('2d')] };
  const [ca, a] = cv(), [ch, h] = cv(), M = v => v * ppm, col = new THREE.Color();
  a.fillStyle = look.base || '#4b4435'; a.fillRect(0, 0, NW, ND); h.fillStyle = '#202020'; h.fillRect(0, 0, NW, ND);
  const cols = look.cols || ['#bba57f', '#a8916c', '#c6b28c', '#9d8a6d', '#8f8372', '#b6a78a', '#a39a86', '#c0ab84', '#94866c'], SW = look.w || [0.6, 0.75], SD = look.d || [0.55, 0.5];
  const J = 0.045, stones = [];
  for (let z = 0; z < D;) {
    const dd = SD[0] + r() * SD[1];
    for (let x = -r() * SW[0]; x < W;) { const ww = SW[0] + r() * SW[1]; stones.push([x, z, ww, dd]); x += ww }
    z += dd;
  }
  for (const [sx, sz, ww, dd] of stones) {
    const j = () => (r() - 0.5) * 0.06, P = [[sx + J + j(), sz + J + j()], [sx + ww - J + j(), sz + J + j()], [sx + ww - J + j(), sz + dd - J + j()], [sx + J + j(), sz + dd - J + j()]];
    const chip = r() < 0.3 ? Math.floor(r() * 4) : -1, path = (g, k = 0) => { g.beginPath(); P.forEach(([px, pz], i) => {
      const cx = sx + ww / 2, cz = sz + dd / 2, X = M(px + (cx - px) * k), Y = M(pz + (cz - pz) * k);
      if (i === chip) { const [qx, qz] = P[(i + 1) % 4], [ox, oz] = P[(i + 3) % 4], c = 0.12 + r() * 0.1, Lq = Math.hypot(qx - px, qz - pz), Lo = Math.hypot(ox - px, oz - pz);
        const p1 = [px + (ox - px) / Lo * c, pz + (oz - pz) / Lo * c], p2 = [px + (qx - px) / Lq * c, pz + (qz - pz) / Lq * c];
        i ? g.lineTo(M(p1[0]), M(p1[1])) : g.moveTo(M(p1[0]), M(p1[1])); g.lineTo(M(p2[0]), M(p2[1])) }
      else i ? g.lineTo(X, Y) : g.moveTo(X, Y) }); g.closePath() };
    const wx = sx + ww / 2, wz = sz + dd / 2, dirt = n(wx, wz, 4) - 0.5, edge = Math.min(wx, wz, W - wx, D - wz);
    col.set(cols[Math.floor(r() * cols.length)]).offsetHSL((r() - 0.5) * 0.02, (r() - 0.5) * 0.06, -dirt * 0.18 - (edge < 1.5 ? 0.05 : 0) + (r() - 0.5) * 0.06);
    // albedo: lit edge toward the sun (upper left), worn darker rim, then stains and a crack now and then
    const g = a.createLinearGradient(M(sx), M(sz), M(sx + ww), M(sz + dd));
    g.addColorStop(0, col.clone().offsetHSL(0, 0, 0.06).getStyle()); g.addColorStop(0.5, col.getStyle()); g.addColorStop(1, col.clone().offsetHSL(0, 0, -0.08).getStyle());
    a.fillStyle = g; path(a); a.fill();
    a.save(); path(a); a.clip(); a.strokeStyle = 'rgba(40,32,20,0.35)'; a.lineWidth = M(0.07); path(a); a.stroke();
    for (let k = 0; k < 4 + ww * dd * 6; k++) { a.fillStyle = r() < 0.5 ? 'rgba(30,24,14,0.10)' : 'rgba(255,250,235,0.07)'; a.beginPath(); a.ellipse(M(sx + r() * ww), M(sz + r() * dd), M(0.05 + r() * 0.28), M(0.03 + r() * 0.15), r() * 3, 0, 7); a.fill() }
    for (let k = 0; k < ww * dd * 120; k++) { a.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.08)'; a.fillRect(M(sx + r() * ww), M(sz + r() * dd), 1.5, 1.5) }   // grain
    if (r() < 0.22) { a.strokeStyle = 'rgba(30,24,16,0.55)'; a.lineWidth = Math.max(1, M(0.015)); a.beginPath(); let cx = sx + r() * ww, cz = sz; a.moveTo(M(cx), M(cz)); for (let k = 0; k < 5; k++) { cx += (r() - 0.5) * ww * 0.3; cz += dd / 5; a.lineTo(M(cx), M(cz)) } a.stroke() }
    a.restore();
    // height: each stone its own level and tilt (a few sunk), bevelled rim
    const lv = 150 + (r() - 0.5) * 50 - (r() < 0.12 ? 40 : 0), tl = (r() - 0.5) * 40;
    const hg = h.createLinearGradient(M(sx), M(sz), M(sx + ww), M(sz + dd)); hg.addColorStop(0, `rgb(${lv + tl | 0},${lv + tl | 0},${lv + tl | 0})`); hg.addColorStop(1, `rgb(${lv - tl | 0},${lv - tl | 0},${lv - tl | 0})`);
    for (let b = 0; b < 4; b++) { h.globalAlpha = 0.35 + b * 0.22; h.fillStyle = hg; path(h, 0.0 + b * 0.012); h.fill() } h.globalAlpha = 1;
  }
  // moss and dirt in the joints: along every stone's edges, thicker near the square's edges and in damp spots
  for (const [sx, sz, ww, dd] of stones) for (const [x0, z0, x1, z1] of [[sx, sz, sx + ww, sz], [sx, sz, sx, sz + dd]]) {
    const L = Math.hypot(x1 - x0, z1 - z0);
    for (let t = 0; t < L; t += 0.07) { const x = x0 + (x1 - x0) * t / L, z = z0 + (z1 - z0) * t / L, edge = Math.min(x, z, W - x, D - z), p = 0.12 + Math.max(0, n(x + 30, z, 2.2) - 0.45) * 1.6 + (edge < 2 ? 0.35 : 0);
      if (r() > p * (look.moss ?? 1)) continue; a.globalAlpha = 0.45 + r() * 0.4; a.fillStyle = ['#56652f', '#4a5a2a', '#68713b', '#3f4a26', '#5a4e38'][Math.floor(r() * 5)];
      a.beginPath(); a.ellipse(M(x + (r() - 0.5) * 0.05), M(z + (r() - 0.5) * 0.05), M(0.035 + r() * 0.06 * (edge < 2 ? 1.6 : 1)), M(0.03 + r() * 0.04), r() * 3, 0, 7); a.fill() }
  }
  a.globalAlpha = 1;
  // v98.1530 · a glazed eight-point star round the fountain (Noluth plazas · js/town3d/fountains.js pave 'mosaic')
  if (look.star) { const [cx, cz] = look.at || [W / 2, D / 2];
    for (const [c, k] of [[look.star[0], 1], [look.star[1], 0.66], [look.star[0], 0.4]]) { a.globalAlpha = 0.85; a.fillStyle = c; a.beginPath();
      for (let i = 0; i < 16; i++) { const t = i / 16 * Math.PI * 2, rr = (i % 2 ? 0.5 : 1) * (look.starR || 7.5) * k; a.lineTo(M(cx + Math.cos(t) * rr), M(cz + Math.sin(t) * rr)) } a.closePath(); a.fill() }
    a.globalAlpha = 1 }
  // wide grime and sun-faded patches: low-res noise multiplied over the whole square
  { const k = 4, gw = Math.ceil(W * k), gd = Math.ceil(D * k), c = document.createElement('canvas'); c.width = gw; c.height = gd; const q = c.getContext('2d'), id = q.createImageData(gw, gd);
    for (let y = 0; y < gd; y++) for (let x = 0; x < gw; x++) { const v = n(x / k - 11, y / k + 5, 3.5), e = Math.min(x, y, gw - x, gd - y) / k, d = 255 * Math.min(1, 0.78 + v * 0.3 + Math.min(e, 2) * 0.03), i = (y * gw + x) * 4;
      id.data[i] = d; id.data[i + 1] = d * 0.99; id.data[i + 2] = d * 0.96; id.data[i + 3] = 255 }
    q.putImageData(id, 0, 0); a.save(); a.globalCompositeOperation = 'multiply'; a.imageSmoothingEnabled = true; a.drawImage(c, 0, 0, NW, ND); a.restore() }
  // height → normals (no wrap needed: the edges sit under the cobbles)
  const hd = h.getImageData(0, 0, NW, ND).data, out = new ImageData(NW, ND), H = (x, y) => hd[(Math.min(ND - 1, Math.max(0, y)) * NW + Math.min(NW - 1, Math.max(0, x))) * 4], kk = 3.2;
  for (let y = 0; y < ND; y++) for (let x = 0; x < NW; x++) { const dx = (H(x + 1, y) - H(x - 1, y)) * kk / 255, dy = (H(x, y + 1) - H(x, y - 1)) * kk / 255, l = Math.hypot(dx, dy, 1), i = (y * NW + x) * 4;
    out.data[i] = (-dx / l * 0.5 + 0.5) * 255; out.data[i + 1] = (dy / l * 0.5 + 0.5) * 255; out.data[i + 2] = (1 / l * 0.5 + 0.5) * 255; out.data[i + 3] = 255 }
  const [cn, nn] = cv(); nn.putImageData(out, 0, 0);
  return [ca, cn];
}

const tex = (THREE, c, srgb, aniso = 8) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return keep(t, srgb ? 'paint' : 'form') };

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

// smooth value noise in world metres (0..1), for grime that never repeats with the texture tile
function vnoise(seed) {
  const h = (i, j) => { let n = (i * 374761393 + j * 668265263 + seed * 982451653) | 0; n = (n ^ (n >>> 13)) * 1274126177 | 0; return ((n ^ (n >>> 16)) >>> 0) / 4294967295 };
  const at = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v);
    return (h(i, j) * (1 - su) + h(i + 1, j) * su) * (1 - sv) + (h(i, j + 1) * (1 - su) + h(i + 1, j + 1) * su) * sv };
  return (x, z, s) => at(x / s, z / s) * 0.6 + at(x / s * 2.3 + 17, z / s * 2.3 - 9) * 0.4;
}
// a polyline with no step longer than `d` metres
function densify(pts, d) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / d)); for (let k = 1; k <= n; k++) out.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]) }
  return out;
}
let grime = () => [1, 1, 1];
// e: 0 = road middle, 1 = edge. Returns a colour that multiplies the stone texture.
function grimeOf(seed) {
  const n = vnoise(seed);
  return (x, z, e) => {
    const damp = Math.max(0, n(x, z, 3.2) - 0.55) * 1.6, moss = Math.max(0, n(x + 40, z - 20, 2.4) - 0.5) * 1.4 + Math.max(0, e - 0.6) * 0.9, wear = (1 - e) * 0.08;
    const k = 0.88 + wear - damp * 0.55 - (e > 0.7 ? 0.1 : 0) + (n(x - 7, z + 3, 0.9) - 0.5) * 0.2;
    return [k * (1 - moss * 0.3), k * (1 - moss * 0.08), k * (1 - moss * 0.4)];
  };
}

export function buildRoads(THREE, S, L, opt = {}) {
  const N = opt.size || 1024, seed = (L.seed || 1) * 31 + 5, meshes = [];
  const roads = L.roads || [], cobble = roads.filter(r => r.type === 'cobble'), dirt = roads.filter(r => r.type !== 'cobble');
  grime = grimeOf(seed);
  // ---- cobble ribbons: one geometry for every cobbled street, world UVs (tile 2.4 m)
  if (cobble.length) {
    const [ca, cn] = cobbleTextures(THREE, N, seed), T = 2.4, P = [], U = [], I = [];
    // 19 Dec 2026 (user: "roads look flat, plain, too new next to the 2D, which has light and shade, moss, age, depth"):
    // the ribbon is 5 vertices across and ≤ 1 m along, each with a grime colour from world noise: darker, greener edges
    // where feet never go, a worn lighter middle, damp dark patches and moss here and there, so one tile never repeats plainly
    const C = [], A = 5;
    for (const r of cobble) {
      const pts = densify(r.pts, 1), o = offsets(pts), hw = r.w / 2 + 0.05, b = P.length / 3;
      pts.forEach((p, i) => { for (let k = 0; k < A; k++) { const t = k / (A - 1) * 2 - 1, x = p[0] + o[i][0] * hw * t, z = p[1] + o[i][1] * hw * t; P.push(x, 0.03, z); U.push(x / T, -z / T); C.push(...grime(x, z, Math.abs(t))) } });
      for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < A - 1; k++) { const q = b + i * A + k; I.push(q, q + 1, q + A, q + 1, q + A + 1, q + A) }   // facing up (k runs from the right edge to the left)
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex(THREE, ca, true), normalMap: tex(THREE, cn, false), normalScale: new THREE.Vector2(1.5, 1.5), roughness: 0.92, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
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
    const look = { ...(SQUARE_LOOK[L.plaza.pave] || {}), at: [(L.plaza.x || 0) - x0, (L.plaza.z || 0) - z0] };
    const [ca, cn] = opt.oldSquare ? flagTextures(THREE, N, seed + 2) : squareTextures(THREE, x1 - x0, z1 - z0, seed + 2, N * 2, look);
    const uv = g.attributes.uv; if (opt.oldSquare) for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (x1 - x0) / T, uv.getY(i) * (z1 - z0) / T);
    g.translate((x0 + x1) / 2, -(z0 + z1) / 2, 0);   // plane XY → ground XZ after the −90° turn (y → −z)
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex(THREE, ca, true), normalMap: tex(THREE, cn, false), normalScale: new THREE.Vector2(1.3, 1.3), roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
    m.rotation.x = -Math.PI / 2; m.position.y = 0.025; m.receiveShadow = true; m.name = 'roads-square'; S.add(m); meshes.push(m);
  }
  return { draws: meshes.length, meshes };
}
