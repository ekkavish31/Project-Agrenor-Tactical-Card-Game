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
 /* base = the folder the model's EXTERNAL files resolve from (v98.1492 · shared texture atlas: a .glb / .gltf whose images point to
    e.g. '../atlas/agrenor-atlas-0.png' instead of embedding ~4 MB of pictures in every prop). Embedded pictures need no base. */
 async function parse(buf, base = '') {
  const { GLTFLoader } = await three();
  if (typeof buf === 'string') buf = new TextEncoder().encode(buf).buffer;   /* a .gltf (JSON) text */
  return new Promise((ok, no) => new GLTFLoader().parse(buf, base, g => ok(g), e => no(new Error('อ่านไฟล์ .glb ไม่ได้: ' + (e?.message || e)))));
 }
 /* the folder of a model URL, for parse(buf, base) */
 const folderOf = url => { const s = String(url || ''); const i = s.lastIndexOf('/'); return i < 0 ? '' : s.slice(0, i + 1) };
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
 /* the model's whole ground box in site metres (unturned): the prop's blue order frame when it has no blocks of its own */
 function footOf(M, THREE, yaw = 0) {
  const r = M.rotation.y; M.rotation.y = 0; M.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(M); M.rotation.y = r; M.updateMatrixWorld(true);
  return { x: +((b.min.x + b.max.x) / 2).toFixed(3), y: +(-(b.min.z + b.max.z) / 2).toFixed(3), w: +(b.max.x - b.min.x).toFixed(3), d: +(b.max.z - b.min.z).toFixed(3), h: +(b.max.y - b.min.y).toFixed(3) };
 }
 /* main door in site metres: doors = [{ role: 'main', x, y, … }] (Hotel V5) */
 const mainOf = site => { const d = site?.doors, m = Array.isArray(d) ? d.find(x => x?.role === 'main') || d[0] : d?.main; return m && Number.isFinite(m.x) && Number.isFinite(m.y) ? [m.x, m.y] : null };
 /* render the model with the village camera, turned by yaw (radians). Returns { canvas, cam, site } with the picture cropped to the model. */
 /* opt: yaw (radians) · site · base (folder of external textures) · anchor [x, y] site metres placed on the anchor pixel (default the main door;
    props use their ground centre) · ppu · pr · exp / hemi / sun (light) · gltf (an already parsed model: rendering 4 directions parses once) */
 async function render(buf, opt = {}) {
  const T3 = await three(), THREE = T3.THREE, gltf = opt.gltf || await parse(buf, opt.base || ''), M = gltf.scene;
  const site = opt.site || gltf.parser?.json?.nodes?.[0]?.extras?.agrenor || measureSite(M, THREE);
  const yaw = opt.yaw || 0, ppu = opt.ppu || PPU, pr = opt.pr || 2;
  M.rotation.y = yaw; M.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(M);
  if (box.isEmpty()) throw new Error('โมเดลว่าง');
  M.position.y -= box.min.y; M.updateMatrixWorld(true); box.setFromObject(M);
  const door = (Array.isArray(opt.anchor) && opt.anchor.length === 2 ? opt.anchor : null) || mainOf(site) || [(box.min.x + box.max.x) / 2, -box.max.z], [fx, fz] = turn(yaw, door[0], -door[1]);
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
   return { canvas: out, cam, site, foot: footOf(M, THREE, yaw), width: Math.max(30, Math.min(900, Math.round(W / cam.ppu * VILLAGE_PX_PER_M / 2))) };
  } finally { R.dispose(); R.forceContextLoss?.() }
 }

 /* ---------- v98.1492 · 3D props (js/prop-3d.js) and the exact collision of 3D models ----------
    A prop picture is drawn with its anchor pixel (cam.ax·W, cam.ay·H) on the piece's ground point, k = VILLAGE_PX_PER_M / cam.ppu village px per
    picture px (× the piece's size s, mirrored when flipped). propMatrix → site metres to cells relative to that ground point. */
 function propMatrix(cam, s = 1, flip = false) {
  const k = VILLAGE_PX_PER_M / cam.ppu * s;
  return fromPoints((su, sv) => {
   const [ix, iy] = siteToImage(cam, su, sv); let dx = (ix - cam.ax * cam.W) * k; const dy = (iy - cam.ay * cam.H) * k;
   if (flip) dx = -dx;
   const a = dx / 28, b = dy / 14; return [(a + b) / 2, (b - a) / 2];
  });
 }
 /* the picture's size in village px for a prop render (scale 1) */
 const propPx = cam => ({ w: cam.W * VILLAGE_PX_PER_M / cam.ppu, h: cam.H * VILLAGE_PX_PER_M / cam.ppu });
 /* red (zb: the model's blocks, grown by MARGIN) and blue (zo: the model's whole ground box · its blocks when that is unknown) frames, as cells */
 function propFrames(site, foot, cam, s = 1, flip = false) {
  const A = propMatrix(cam, s, flip), blocks = (site?.blocks || []).filter(b => b && (b.w || b.r));
  let zb = blocks.length ? cells({ blocks }, A) : [];
  let zo = foot && foot.w > 0 && foot.d > 0 ? cells({ blocks: [{ x: foot.x, y: foot.y, w: foot.w, d: foot.d }] }, A, { margin: 0 }) : [];
  if (!zo.length && blocks.length) zo = cells({ blocks }, A, { margin: 0 });
  /* a model smaller than half a cell (a stack of books) still gets the one cell under its middle */
  const one = (x, y) => { const [u, v] = apply(A, x, y); return [[Math.floor(u / H), Math.floor(v / H)]] };
  if (!zo.length && foot) zo = one(foot.x, foot.y);
  if (!zb.length && blocks.length) zb = one(blocks[0].x, blocks[0].y);
  return { zb, zo };
 }
 /* EXACT collision (the skill's scripts/collision.js rule, for any 2D affine placement — flips included): A = site metres → place-local cells
    (siteToLocal for a building · propMatrix for a prop), centre = the place's ground point. Returns blocked(u, v) for village cells and the
    walkable floor height there. radius = the walker's radius in CELLS (grown into each box in cell space, so a mirrored / squashed picture stays right). */
 function blocker(site, A, centre, radius = 0.3) {
  const inv = invert(A); if (!inv || !site?.blocks?.length) return null;
  const boxes = site.blocks.filter(b => b && (b.w || b.r));
  /* each box → its 4 (or circle: 8) corners in cells → a convex polygon; the walker is a disc of radius r around (u, v) */
  const polys = boxes.map(b => {
   const pts = b.w ? [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [b.x + i * b.w / 2, b.y + j * b.d / 2])
    : Array.from({ length: 12 }, (_, i) => [b.x + Math.cos(i * Math.PI / 6) * (b.r || 0) / Math.cos(Math.PI / 12), b.y + Math.sin(i * Math.PI / 6) * (b.r || 0) / Math.cos(Math.PI / 12)]);
   const c = pts.map(([x, y]) => apply(A, x, y));
   let area = 0; for (let i = 0; i < c.length; i++) { const p = c[i], q = c[(i + 1) % c.length]; area += p[0] * q[1] - q[0] * p[1] }
   const xs = c.map(p => p[0]), ys = c.map(p => p[1]);
   return { c, s: area < 0 ? -1 : 1, role: b.role || '', u0: Math.min(...xs) - radius, u1: Math.max(...xs) + radius, v0: Math.min(...ys) - radius, v1: Math.max(...ys) + radius };
  });
  const segD = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy) };
  function hit(u, v) {
   const p = [u - centre.u, v - centre.v];
   for (const P of polys) {
    if (p[0] < P.u0 || p[0] > P.u1 || p[1] < P.v0 || p[1] > P.v1) continue;
    let inside = true, near = Infinity;
    for (let i = 0; i < P.c.length; i++) { const a = P.c[i], b = P.c[(i + 1) % P.c.length]; if (((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) * P.s < 0) inside = false; near = Math.min(near, segD(p, a, b)) }
    if (inside || near < radius) return P.role || 'block';
   }
   return '';
  }
  const floors = (site.floors || []).filter(f => f && f.w && f.d);
  function floor(u, v) { const [x, y] = apply(inv, u - centre.u, v - centre.v); let z = 0; for (const f of floors) if (Math.abs(x - f.x) <= f.w / 2 && Math.abs(y - f.y) <= f.d / 2) z = Math.max(z, f.z || 0); return z }
  const bounds = polys.length ? { u0: centre.u + Math.min(...polys.map(p => p.u0)), u1: centre.u + Math.max(...polys.map(p => p.u1)), v0: centre.v + Math.min(...polys.map(p => p.v0)), v1: centre.v + Math.max(...polys.map(p => p.v1)) } : null;
  return { blocked: (u, v) => !!hit(u, v), hit, floor, bounds, n: polys.length };
 }

 root.Building3D = { propMatrix, propPx, propFrames, blocker, folderOf, footOf, BUILTIN, H, MARGIN, PPU, VILLAGE_PX_PER_M, turn, siteToImage, fromPoints, invert, apply, cells, siteToLocal, unproject, loadSite, bytes, unzip, gzip, parse, render, measureSite, mainOf, three };
 if (typeof module !== 'undefined') module.exports = root.Building3D;
})(typeof window !== 'undefined' ? window : globalThis);
