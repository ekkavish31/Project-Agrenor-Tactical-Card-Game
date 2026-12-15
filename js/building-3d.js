/* v98.1477 · 3D buildings in the map editor (Fernvale Hotel V5 and any .glb the creator imports).

   A 3D building is still drawn as a picture: the model is rendered once with the village's own 2:1 camera
   (the same camera as tools/render-glb-iso/render.html) and that picture is placed like any building picture.
   What this file adds is the link between the picture and the model, so the editor can:
     · build the red walk-block frame (zb) and the blue order frame (zo) from the model's own boxes, through whatever
       size / flip / facing / offset the building has in the editor (they follow the picture exactly, not a hand-measured K),
     · render a model in the browser (WebGL · js/vendor/three-glb.js, loaded only when needed) in any of 4 directions,
       with the boxes taken from site.json (the Hotel V5 format) or measured from the meshes when there is none.

   Model record (cam = how the picture was rendered; site = boxes, same format as assets/village-town/hotel-v5/site.json):
     { name, glb, site, cam: { W, H, ppu, fx, fz, ax, ay, yaw } }
   Ground point of the model, site (u, v) metres → GLB local (X = u, Z = −v) → turned by yaw → picture pixel:
     px = ax·W + ((X − Z) − (fx − fz)) / √2 · ppu        py = ay·H + ((X + Z) − (fx + fz)) · ppu / (2√2)
   (fx, fz) = the anchor (main door) in GLB world X, Z after the turn; it sits at picture pixel (ax·W, ay·H). */
(function (root) {
 'use strict';
 const R2 = Math.SQRT2, H = 0.5, MARGIN = 0.15, PPU = 55;
 /* village px per model metre at the size the hotel shows (1536 px picture at 55 ppu drawn 928 px wide) */
 const VILLAGE_PX_PER_M = 780 * 0.85 * 1.4 / 1536 * 55;

 const BUILTIN = {
  inn: { name: 'Fernvale Hotel V5', glb: 'assets/village-town/hotel-v5/Hotel-v5.glb.gz', site: 'assets/village-town/hotel-v5/site.json',
   cam: { W: 1536, H: 1024, ppu: 55, fx: -0.65, fz: 7.62, ax: 0.3015, ay: 0.786, yaw: 0 } }
 };

 /* ---------- camera math (pure: also used by node tests) ---------- */
 function turn(yaw, X, Z) { const c = Math.cos(yaw || 0), s = Math.sin(yaw || 0); return [X * c + Z * s, -X * s + Z * c] }
 function siteToImage(cam, su, sv) {
  const [X, Z] = turn(cam.yaw, su, -sv);
  return [cam.ax * cam.W + ((X - Z) - (cam.fx - cam.fz)) / R2 * cam.ppu, cam.ay * cam.H + ((X + Z) - (cam.fx + cam.fz)) * cam.ppu / (2 * R2)];
 }
 /* 2×3 affine [a, b, c, d, e, f]: (x, y) → (a·x + c·y + e, b·x + d·y + f) — the same order as DOMMatrix */
 const apply = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
 function fromPoints(fn) { const o = fn(0, 0), a = fn(1, 0), b = fn(0, 1); return [a[0] - o[0], a[1] - o[1], b[0] - o[0], b[1] - o[1], o[0], o[1]] }
 function invert(m) {
  const det = m[0] * m[3] - m[1] * m[2]; if (!det || !Number.isFinite(det)) return null;
  const a = m[3] / det, b = -m[1] / det, c = -m[2] / det, d = m[0] / det;
  return [a, b, c, d, -(a * m[4] + c * m[5]), -(b * m[4] + d * m[5])];
 }

 /* site boxes → half-cells [i, j] local to the place. A = site metres → local cells (affine). Same rule as tools/hotel-v5-collision.cjs:
    a cell is blocked when its middle is inside a box grown by MARGIN cells. */
 function cells(site, A, opt = {}) {
  const inv = invert(A); if (!inv || !site?.blocks?.length) return [];
  const k = Math.sqrt(Math.abs(A[0] * A[3] - A[1] * A[2])), m = (opt.margin ?? MARGIN) / k, roles = opt.roles;
  const boxes = site.blocks.filter(b => !roles || roles.includes(b.role)).map(b => b.w ? { x0: b.x - b.w / 2 - m, x1: b.x + b.w / 2 + m, y0: b.y - b.d / 2 - m, y1: b.y + b.d / 2 + m } : { cx: b.x, cy: b.y, r: (b.r || 0) + m });
  if (!boxes.length) return [];
  let lo = [Infinity, Infinity], hi = [-Infinity, -Infinity];
  for (const b of boxes) for (const [x, y] of b.r ? [[b.cx - b.r, b.cy - b.r], [b.cx + b.r, b.cy - b.r], [b.cx - b.r, b.cy + b.r], [b.cx + b.r, b.cy + b.r]] : [[b.x0, b.y0], [b.x1, b.y0], [b.x0, b.y1], [b.x1, b.y1]]) {
   const [u, v] = apply(A, x, y); lo = [Math.min(lo[0], u), Math.min(lo[1], v)]; hi = [Math.max(hi[0], u), Math.max(hi[1], v)];
  }
  const out = [];
  for (let j = Math.floor(lo[1] / H) - 1; j <= Math.ceil(hi[1] / H) + 1; j++)
   for (let i = Math.floor(lo[0] / H) - 1; i <= Math.ceil(hi[0] / H) + 1; i++) {
    const [x, y] = apply(inv, (i + .5) * H, (j + .5) * H);
    if (boxes.some(b => b.r ? Math.hypot(x - b.cx, y - b.cy) < b.r : x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1)) out.push([i, j]);
   }
  return out;
 }
 /* village project() (x = 2240 + (u − v)·28, y = 1232 + (u + v)·14) back to cells */
 const unproject = (x, y, P) => { const a = (x - P.x0) / 28, b = (y - P.y0) / 14; return [(a + b) / 2, (b - a) / 2] };
 /* A for a building: picture → village px matrix (DOMMatrix-like {a..f}) + the rect the picture was drawn in + the place centre */
 function siteToLocal(cam, draw, centre, P = { x0: 2240, y0: 1232 }) {
  const { m, x, y, w, h } = draw;
  return fromPoints((su, sv) => {
   const [ix, iy] = siteToImage(cam, su, sv), lx = x + ix / cam.W * w, ly = y + iy / cam.H * h;
   const [u, v] = unproject(m.a * lx + m.c * ly + m.e, m.b * lx + m.d * ly + m.f, P);
   return [u - centre.u, v - centre.v];
  });
 }

 /* ---------- model data ---------- */
 const siteCache = new Map();
 async function loadSite(url) {
  if (!url) return null;
  if (!siteCache.has(url)) siteCache.set(url, fetch(url).then(r => r.ok ? r.json() : null).catch(() => null));
  return siteCache.get(url);
 }
 async function bytes(url) { const r = await fetch(url); if (!r.ok) throw new Error('โหลดโมเดลไม่ได้ (' + r.status + ')'); return unzip(await r.arrayBuffer()) }
 async function unzip(buf) {
  const u = new Uint8Array(buf);
  if (u[0] === 0x1f && u[1] === 0x8b) return new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  return buf;
 }
 async function gzip(buf) { return new Response(new Blob([buf]).stream().pipeThrough(new CompressionStream('gzip'))).blob() }

 /* ---------- WebGL render (browser only) ---------- */
 let threeP = null;
 function three() {
  if (root.THREE3) return Promise.resolve(root.THREE3);
  if (!threeP) threeP = new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'js/vendor/three-glb.js'; s.onload = () => root.THREE3 ? ok(root.THREE3) : no(new Error('three-glb ไม่พร้อม')); s.onerror = () => { threeP = null; no(new Error('โหลด three-glb.js ไม่ได้')) }; document.head.appendChild(s) });
  return threeP;
 }
 async function parse(buf) {
  const { GLTFLoader } = await three();
  return new Promise((ok, no) => new GLTFLoader().parse(buf, '', g => ok(g), e => no(new Error('อ่านไฟล์ .glb ไม่ได้: ' + (e?.message || e)))));
 }
 /* boxes measured from the meshes when the model has no site.json: every mesh part that stands on the ground (starts below 0.6 m)
    and is taller than 0.4 m blocks its footprint · the anchor is the middle of the front (+Z) side */
 function measureSite(scene, THREE) {
  scene.updateMatrixWorld(true);
  const all = new THREE.Box3().setFromObject(scene), y0 = all.min.y, blocks = [];
  scene.traverse(o => {
   if (!o.isMesh) return;
   const b = new THREE.Box3().setFromObject(o);
   if (b.isEmpty() || b.min.y - y0 > 0.6 || b.max.y - b.min.y < 0.4) return;
   const w = b.max.x - b.min.x, d = b.max.z - b.min.z;
   if (w < 0.05 || d < 0.05) return;
   blocks.push({ role: 'mesh', x: +((b.min.x + b.max.x) / 2).toFixed(3), y: +(-(b.min.z + b.max.z) / 2).toFixed(3), w: +w.toFixed(3), d: +d.toFixed(3) });
  });
  return { version: 1, axes: 'GLB XZ ground, Y up. Gameplay local (u,v,h) maps to GLB (u,h,-v).', auto: true, blocks,
   doors: [{ role: 'main', x: +((all.min.x + all.max.x) / 2).toFixed(3), y: +(-all.max.z).toFixed(3), nx: 0, ny: -1, r: 0.86 }], ground: +y0.toFixed(3) };
 }
 /* main door in site metres: doors = [{ role: 'main', x, y, … }] (Hotel V5) */
 const mainOf = site => { const d = site?.doors, m = Array.isArray(d) ? d.find(x => x?.role === 'main') || d[0] : d?.main; return m && Number.isFinite(m.x) && Number.isFinite(m.y) ? [m.x, m.y] : null };
 /* render the model with the village camera, turned by yaw (radians). Returns { canvas, cam, site } with the picture cropped to the model. */
 async function render(buf, opt = {}) {
  const T3 = await three(), THREE = T3.THREE, gltf = await parse(buf), M = gltf.scene;
  const site = opt.site || gltf.parser?.json?.nodes?.[0]?.extras?.agrenor || measureSite(M, THREE);
  const yaw = opt.yaw || 0, ppu = opt.ppu || PPU, pr = opt.pr || 2;
  M.rotation.y = yaw; M.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(M);
  if (box.isEmpty()) throw new Error('โมเดลว่าง');
  M.position.y -= box.min.y; M.updateMatrixWorld(true); box.setFromObject(M);
  const door = mainOf(site) || [(box.min.x + box.max.x) / 2, -box.max.z], [fx, fz] = turn(yaw, door[0], -door[1]);
  const camOf = (W, H, ax, ay) => ({ W, H, ppu, fx: +fx.toFixed(4), fz: +fz.toFixed(4), ax, ay, yaw });
  /* picture size: every corner of the turned model, measured from the anchor */
  const px = [], py = [];
  for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) {
   px.push(((x - z) - (fx - fz)) / R2 * ppu); py.push(((x + z) - (fx + fz)) * ppu / (2 * R2) - y * ppu * Math.sqrt(3) / 2);
  }
  const pad = 8, x0 = Math.min(...px) - pad, x1 = Math.max(...px) + pad, y0 = Math.min(...py) - pad, y1 = Math.max(...py) + pad;
  let W = Math.ceil(x1 - x0), Hh = Math.ceil(y1 - y0), k = 1;
  if (Math.max(W, Hh) * pr > 8192) k = 8192 / pr / Math.max(W, Hh);
  W = Math.ceil(W * k); Hh = Math.ceil(Hh * k);
  const cam = camOf(W, Hh, +(-x0 * k / W).toFixed(5), +(-y0 * k / Hh).toFixed(5)); cam.ppu = +(ppu * k).toFixed(4);
  const R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  try {
   R.setPixelRatio(pr); R.setSize(W, Hh, false); R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = opt.exp ?? 1.55; R.setClearColor(0, 0);
   R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
   const S = new THREE.Scene(), span = Math.max(box.max.x - box.min.x, box.max.z - box.min.z, box.max.y) + 4;
   S.add(new THREE.HemisphereLight(0xffe7c4, 0x3a2a1a, opt.hemi ?? 1.7));
   const sun = new THREE.DirectionalLight(0xffd6a0, opt.sun ?? 3); sun.position.set(-12, 30, -22); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
   Object.assign(sun.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 1, far: 200 }); sun.shadow.bias = -0.0004; S.add(sun);
   M.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true } }); S.add(M);
   const dir = new THREE.Vector3(1, Math.tan(Math.PI / 6) * R2, 1).normalize(), C = new THREE.OrthographicCamera(-1, 1, 1, -1, -1000, 1000);
   C.position.copy(dir.multiplyScalar(200)); C.lookAt(0, 0, 0); C.updateMatrixWorld();
   const F = new THREE.Vector3(fx, 0, fz).applyMatrix4(C.matrixWorldInverse), s = cam.ppu;
   const cx = F.x - (cam.ax * W - W / 2) / s, cy = F.y + (cam.ay * Hh - Hh / 2) / s;
   Object.assign(C, { left: cx - W / 2 / s, right: cx + W / 2 / s, top: cy + Hh / 2 / s, bottom: cy - Hh / 2 / s }); C.updateProjectionMatrix();
   R.render(S, C);
   const out = document.createElement('canvas'); out.width = W; out.height = Hh;
   const c = out.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(R.domElement, 0, 0, W, Hh);
   return { canvas: out, cam, site, width: Math.max(30, Math.min(900, Math.round(W / cam.ppu * VILLAGE_PX_PER_M / 2))) };
  } finally { R.dispose(); R.forceContextLoss?.() }
 }

 root.Building3D = { BUILTIN, H, MARGIN, PPU, VILLAGE_PX_PER_M, turn, siteToImage, fromPoints, invert, apply, cells, siteToLocal, unproject, loadSite, bytes, unzip, gzip, render, measureSite, mainOf, three };
 if (typeof module !== 'undefined') module.exports = root.Building3D;
})(typeof window !== 'undefined' ? window : globalThis);
