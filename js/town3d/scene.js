// Agrenor 3D town scene (17 Dec 2026): loads the catalog GLBs a generated layout needs, paints the ground
// (grass, roads, plaza, paths, gardens, fields) on one texture and puts every building, prop and tree in the scene.
// Shared by tools/town/render.html (preview renders) and fernvale-3d.html (the walk test page).
// THREE is passed in, so each page brings its own copy (render.html: three@0.170 module · walk page: js/vendor/three-glb.js r160).
// Each model is drawn as instanced meshes (one draw per model part and 24 m cell however many times it is placed), so a
// town of ~500 props and ~500 trees costs a few hundred draws, and the camera culls the cells it does not see.

import { isWorn, courtDist } from './realm-ground.js';
import { ringOf } from './soft-edges.js';
import { buildRoads } from './roads3d.js';
import { isClay, clayAway } from './clay-pack.js';
import { run, ease } from './ease.js';
import { keep } from './sharp.js';
import { openGlb } from '../glb-pack.js';
import { get3d } from './fetch3d.js';
import { DETAIL, footprints, paintGrass, paintWear, paintContact, buildTufts, grassMask } from './ground3d.js';
import { potOf } from './flora3d.js';
// v98.1530 · plaza paving looks (L.plaza.pave, from js/town3d/fountains.js) · kinds: grid slab brick tile sand radial mosaic
const PAVE = {
  flag: { kind: 'grid', f: 0.9, base: '#9a8a6c', cols: ['#c9b994', '#b8a783', '#d2c39f', '#ae9d7a'], edge: '#7d7062' },
  slab: { kind: 'slab', f: 1.4, base: '#7f7a70', cols: ['#a9a598', '#9b968a', '#b4afa2', '#8f8a7e'], edge: '#6a665e' },
  granite: { kind: 'slab', f: 1.2, base: '#5e6268', cols: ['#8b9096', '#7e838a', '#9aa0a6', '#747980'], edge: '#4a4f56' },
  brick: { kind: 'brick', base: '#8a5a3a', cols: ['#c8955a', '#b9824a', '#d4a46a', '#a8763f'], edge: '#7a5a44' },
  tile: { kind: 'tile', f: 0.7, base: '#7a4a32', cols: ['#b4623e', '#a9553a', '#c0724a', '#9e4c34'], edge: '#8e4a32' },
  sand: { kind: 'sand', base: '#d8cba8', cols: ['#c9bb96', '#e2d6b6', '#b8aa86', '#efe6cf'], edge: '#5c7c99' },
  radial: { kind: 'radial', base: '#a8977a', cols: ['#bba98a', '#a2906f', '#c6b697', '#958264'], edge: '#7d7062' },
  mosaic: { kind: 'mosaic', base: '#b9884e', cols: ['#d4a46a', '#c8955a', '#ede3cf', '#b9824a'], star: ['#2f6f9a', '#d9822b'], edge: '#a8763f' },
};
export { buildRoads };

// ---- models: urlOf(name) → { glb, site } URLs. A .gz file is unpacked in the browser.
// Every model must come, in its latest version (js/town3d/fetch3d.js waits and tries again); one that cannot be had stops the scene with an error, so the page
// never shows a town with holes or older models. loose: tools and review pages that try out layouts, where a missing model is left out.
export async function loadModels(THREE, GLTFLoader, names, urlOf, onProgress, { loose = false } = {}) {
  const loader = new GLTFLoader(), MODELS = {}, info = {}, MAT = {};
  let done = 0; const list = [...new Set(names)].filter(Boolean);
  const bytes = async (url, fresh) => openGlb(await get3d(url, { fresh }));   // .glb, .glb.gz or the packed form of the website (js/glb-pack.js)
  // Every GLB can decode its own copy of the same atlas. Share materials before
  // fetching the next batch, preserving the original alphabetical first choice.
  list.sort();
  const load = async n => {
    const { pot, fill } = potOf(n), { glb, site } = urlOf(pot);   // a planter: clay container + the plants in it
    const once = async fresh => {
      const [buf, s] = await Promise.all([bytes(glb, fresh), site ? get3d(site, { as: 'json', optional: true, fresh }) : null]);   // a model may have no site file
      if (isClay(buf)) {   // packed clay (js/town3d/clay-pack.js); its cloth faces have numbers of their own
        const waves = (s?.fx || []).filter(o => o.type === 'cloth' && o.faces), { mesh, cloth } = await clayAway(THREE, buf, waves.length > 0);
        waves.forEach((o, i) => { if (cloth[i]) o.faces = cloth[i]; else delete o.faces }); MODELS[n] = new THREE.Group().add(mesh); MODELS[n].userData.clayPieces = true;
      } else MODELS[n] = (await loader.parseAsync(buf, glb.slice(0, glb.lastIndexOf('/') + 1))).scene;
      if (s) MODELS[n].userData.site = s;
      if (fill && MODELS[n].userData.clayPieces) MODELS[n].add((await loader.parseAsync(await bytes(urlOf(fill).glb, fresh), '')).scene);   // the R18 containers of the low setting have their plants in them
    };
    try { await once().catch(e => { if (e.name === 'Load3DError') throw e; return once(true) }) }   // a file that arrived broken is fetched anew, once
    catch (e) { delete MODELS[n]; if (!loose) throw e }
    onProgress?.(++done, list.length);
  };
  const batchSize = 6;
  for (let i = 0; i < list.length; i += batchSize) {
    const batch = list.slice(i, i + batchSize);
    await Promise.all(batch.map(load));
    for (const n of batch) MODELS[n]?.traverse(o => {
      if (!o.isMesh) return;
      const k = o.material.name || o.material.uuid;
      MAT[k] ??= o.material;
      o.material = MAT[k];
      o.castShadow = o.receiveShadow = true;
    });
  }
  for (const n of Object.keys(MODELS).sort()) {
    const sc = MODELS[n];
    sc.traverse(o => { if (o.isMesh && o.material.name === FOLIAGE) cardFade(THREE, o, LAYERED.test(n)) });
    const b = new THREE.Box3().setFromObject(sc); info[n] = { min: [b.min.x, b.min.z], max: [b.max.x, b.max.z], hgt: b.max.y };
    const site = sc.userData.site, d = site?.doors?.find(d => d.role === 'main') || site?.doors?.[0];
    if (d) info[n].door = { x: d.x, z: -d.y, nx: d.nx, nz: -d.ny };   // site (x, y) → GLB (x, −z)
    if (site?.blocks) info[n].blocks = site.blocks.map(B => ({ role: B.role, x: B.x, z: -B.y, w: B.w, d: B.d, r: B.r }));
    if (site?.floors?.length) info[n].floors = site.floors.map(F => ({ x: F.x, z: -F.y, w: F.w, d: F.d, h: F.z }));   // what a foot can stand on: door steps, porches, decks
  }
  return { MODELS, info };
}

// ---- leaf cards (19 Dec 2026, user: "trees are many flat sheets of leaves and twigs, flat sheets stick out, it looks odd";
// then "more bushy still, it still looks like sheets, do every tree that is made of sheets").
// trees.py builds crowns (and bushes, hedges, reeds) from flat alpha cards, 4 vertices each, all with one lighting normal
// (round bark limbs have smooth normals that differ). At load every card standing above the ground becomes a billboard:
// its corners turn to face the camera round the card's centre (aCenter + aCorner, a small random twist per card), so a
// crown is a ball of painted clumps seen face-on from every side, the way the 2D trees are painted, and never a sheet
// seen edge-on. The crown-shaped lighting normals stay, so the mass still lights as one round shape. Cards lying on the
// ground (fallen leaves) stay flat and only fade out when edge-on. Shadows keep the cards as built (one shadow pass).
// alphaToCoverage smooths the cut-out edges where the canvas has MSAA. Other shader hooks (wind3d.js) chain onto this one.
export const FOLIAGE = 'Agrenor | foliage atlas';
// conifers are built in layers: needle sprigs lie along each branch, tipped a little up (user, 19 Dec 2026: "why do the
// pine's leaf sheets stand up, it looks odd" once they were billboards). Their cards keep the shape they were built with
// and only fade out when edge-on, like the fallen leaves.
// (25 Dec 2026: larch too; the cypress is a column of upright sprays that turn to the camera, and umbrella and windswept pines have round crowns)
const LAYERED = /^tree-(snow-)?(pine|fir|conifer|spruce|larch)/;
function cardFade(THREE, mesh, layered = false) {
  const g = mesh.geometry;
  if (!g.attributes.aCard) {
    const P = g.attributes.position, N = g.attributes.normal, n = N.count, card = new Float32Array(n), ctr = new Float32Array(n * 3), cor = new Float32Array(n * 2);
    const same = (a, b) => Math.abs(N.getX(a) - N.getX(b)) + Math.abs(N.getY(a) - N.getY(b)) + Math.abs(N.getZ(a) - N.getZ(b)) < 1e-3;
    const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), D = new THREE.Vector3(), M = new THREE.Vector3();
    const CORNER = [[-1, -1], [1, -1], [1, 1], [-1, 1]];   // trees.py card(): corner order
    for (let i = 0; i + 3 < n;) {
      if (!(same(i, i + 1) && same(i, i + 2) && same(i, i + 3))) { i++; continue }
      A.fromBufferAttribute(P, i); B.fromBufferAttribute(P, i + 1); C.fromBufferAttribute(P, i + 2); D.fromBufferAttribute(P, i + 3);
      M.copy(A).add(B).add(C).add(D).multiplyScalar(0.25);
      const w = A.distanceTo(B), h = B.distanceTo(C), flat = layered || (Math.abs(N.getY(i)) > 0.97 && M.y < 0.3);   // fallen leaves on the ground
      const upright = (D.y - A.y) > h * 0.995;   // hanging willow boughs, cypress sprays and reeds are built straight up: they stay plumb
      const tw = upright ? 0 : (Math.sin(M.x * 12.9898 + M.y * 78.233 + M.z * 37.719) * 43758.5453 % 1) * 0.5, c = Math.cos(tw), sn = Math.sin(tw);
      for (let k = 0; k < 4; k++) {
        const v = i + k, [cx, cy] = CORNER[k], x = cx * w / 2, y = cy * h / 2;
        card[v] = flat ? 1 : 2; ctr.set([M.x, M.y, M.z], v * 3); cor.set([x * c - y * sn, x * sn + y * c], v * 2);
      }
      i += 4;
    }
    g.setAttribute('aCard', new THREE.BufferAttribute(card, 1));
    g.setAttribute('aCenter', new THREE.BufferAttribute(ctr, 3));
    g.setAttribute('aCorner', new THREE.BufferAttribute(cor, 2));
  }
  const m = mesh.material; if (m.userData.cardFade) return; m.userData.cardFade = true;
  m.alphaToCoverage = true;
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aCard; attribute vec3 aCenter; attribute vec2 aCorner; varying float vCard;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCard = aCard;\nif (aCard > 1.5) transformed = aCenter;\n// agrenor:begin-done')
      .replace('#include <project_vertex>', `#include <project_vertex>
if (aCard > 1.5) {   // billboard: the card's corner laid out in view space, at the model's (and instance's) scale
  float scl = length(modelMatrix[0].xyz);
  #ifdef USE_INSTANCING
    scl *= length(instanceMatrix[0].xyz);
  #endif
  mvPosition.xy += aCorner * scl;
  gl_Position = projectionMatrix * mvPosition;
}`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vCard;').replace('#include <alphatest_fragment>', `
if (vCard > 0.5 && vCard < 1.5) {   // a card that keeps its shape (fallen leaf, conifer sprig): fade out only when nearly edge-on
  vec3 fn = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition)));
  diffuseColor.a *= smoothstep(0.08, 0.26, abs(fn.z));
}
#include <alphatest_fragment>`);
  };
  m.customProgramCacheKey = () => 'agrenor-card-3';
  m.needsUpdate = true;
}

// ---- ground texture + every placed model. opt: { N (texture size), seed }
// buildTown: all at once · buildTownEased: the same town, but the page stays awake while it is made (js/town3d/ease.js)
export const buildTown = (...a) => run(townSteps(...a)), buildTownEased = (...a) => ease(townSteps(...a));
function* townSteps(THREE, S, L, MODELS, opt = {}) {
  const HALF = L.half + 16, N = opt.N || 4096, seed = opt.seed || 1;
  const cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d');
  const px = v => (v + HALF) / (2 * HALF) * N, PM = N / (2 * HALF);
  let rs = seed * 7 + 3; const rnd = () => ((rs = (rs * 16807) % 2147483647) / 2147483647);
  const GD = opt.groundDetail !== false, D = DETAIL[L.ground] || DETAIL.grass, F = GD ? footprints(THREE, L, MODELS) : [];
  // grass base (18 Dec 2026, ground3d.js): a deeper green than the old #6f8e3f, which read as one flat light green under the page's bright exposure
  const GP = { grass: [GD ? '#5f7f36' : '#6f8e3f', ['#7d9b48', '#66853a', '#88a552', '#5f7d36', '#93a95a'], ['#5a7832', '#97b35e'], GD ? 0x56742f : 0x5f7d36],
    snow: ['#e4e8ec', ['#d4dbe2', '#f2f4f6', '#c9d2da', '#e9edf0', '#bfc9d1'], ['#cfd7de', '#ffffff'], 0xdfe4e8],
    rock: ['#7d8468', ['#8a8f7a', '#6f765c', '#9a9a8c', '#74776a', '#868c74'], ['#666b58', '#a2a596'], 0x737a62],
    dry: ['#9a9a52', ['#a8a25e', '#8c8c48', '#b4aa6a', '#8a9a4a', '#c0b274'], ['#83863f', '#c4b878'], 0x929452] }[L.ground] || null;
  const GPv = GP || [], sc = N / 4096;
  g.fillStyle = GPv[0] || '#6f8e3f'; g.fillRect(0, 0, N, N);
  for (let i = 0; i < 2600; i++) { g.fillStyle = (GPv[1] || ['#7d9b48', '#66853a', '#88a552', '#5f7d36', '#93a95a'])[i % 5]; g.globalAlpha = 0.18; g.beginPath(); g.ellipse(rnd() * N, rnd() * N, (20 + rnd() * 120) * sc, (14 + rnd() * 70) * sc, rnd() * 3, 0, 7); g.fill() }
  g.globalAlpha = 0.5; for (let i = 0; i < 60000 * sc * sc; i++) { g.fillStyle = rnd() < 0.5 ? (GPv[2] || ['#5a7832'])[0] : (GPv[2] || [0, '#97b35e'])[1]; g.fillRect(rnd() * N, rnd() * N, 2 * sc, (3 + rnd() * 3) * sc) }
  g.globalAlpha = 1;
  const patchOver = GD ? paintGrass(g, N, px, PM, rnd, D) : null;   // patches of darker / drier / lusher grass, bare earth, clover, flower drifts
  const stroke = (pts, w, col, a = 1, blur = 0) => { g.save(); g.globalAlpha = a; g.filter = blur ? `blur(${blur * sc}px)` : 'none'; g.strokeStyle = col; g.lineWidth = w * PM; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(px(p[0]), px(p[1])) : g.moveTo(px(p[0]), px(p[1]))); g.stroke(); g.restore() };
  yield;
  const stones = function* (pts, w, cols, size, dens) {
    for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], Ln = Math.hypot(b[0] - a[0], b[1] - a[1]); if (!Ln) continue; const n = [-(b[1] - a[1]) / Ln, (b[0] - a[0]) / Ln];
      for (let k = 0; k < Ln * dens * w; k++) { if (k % 300 === 299) yield; const t = rnd(), u = (rnd() - 0.5) * w * 0.92, x = a[0] + (b[0] - a[0]) * t + n[0] * u, z = a[1] + (b[1] - a[1]) * t + n[1] * u;
        g.fillStyle = cols[Math.floor(rnd() * cols.length)]; g.beginPath(); g.ellipse(px(x), px(z), size * PM * (0.7 + rnd() * 0.5), size * PM * (0.55 + rnd() * 0.4), rnd() * 3, 0, 7); g.fill() } yield }
  };
  const box = (o, fill) => { const [c, h, [u, v]] = [o.c, o.h, o.ax]; g.beginPath(); if (o.soft) ringOf(o).forEach(([x, z], i) => i ? g.lineTo(px(x), px(z)) : g.moveTo(px(x), px(z))); else [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b], i) => { const x = c[0] + u[0] * h[0] * a + v[0] * h[1] * b, z = c[1] + u[1] * h[0] * a + v[1] * h[1] * b; i ? g.lineTo(px(x), px(z)) : g.moveTo(px(x), px(z)) }); g.closePath(); g.fillStyle = fill; g.fill() };
  const rows = (o, step, w, col, a) => { const [c, h, [u, v]] = [o.c, o.h, o.ax]; g.save(); if (o.soft) { g.beginPath(); ringOf(o, .3).forEach(([x, z], i) => i ? g.lineTo(px(x), px(z)) : g.moveTo(px(x), px(z))); g.closePath(); g.clip() } g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = w * PM; for (let t = -h[1] + step / 2; t < h[1]; t += step) { g.beginPath(); for (const e of [-1, 1]) { const x = c[0] + u[0] * h[0] * e * 0.96 + v[0] * t, z = c[1] + u[1] * h[0] * e * 0.96 + v[1] * t; e < 0 ? g.moveTo(px(x), px(z)) : g.lineTo(px(x), px(z)) } g.stroke() } g.restore() };
  for (const F of L.fields || []) { if (F.tiles) continue;   // tiles: the home farm draws its own (farm3d.js)
   // crop strips: soil base, rows along the long side
    box(F, { wheat: '#b8a052', green: '#6e9a3a', soil: '#7a5a3a', vine: '#8d8350' }[F.crop]);
    rows(F, 0.9, 0.38, { wheat: '#d6bf68', green: '#86b048', soil: '#5f4329', vine: '#75603f' }[F.crop], 0.8);
  }
  if (GD) paintWear(g, px, PM, rnd, D, F, L);   // worn earth round building bases and along road verges (paved lots and paths cover it)
  yield;
  const LP = lotPainter(g, px, PM, rnd, patchOver);
  for (const T of L.lots || []) { yield* LP.surf(T, T.surf); if (T.apron) yield* LP.surf({ ...T.apron, ax: T.ax }, T.apron.surf) }   // land plots: yard surface, front strip
  for (const P of L.plots || []) {   // back gardens: mown lawn, or dug soil under the beds
    box(P, P.kind === 'veg' ? '#6d5236' : P.kind === 'yard' ? '#8f8058' : '#7fa04a');
    if (P.kind === 'orchard' || P.kind === 'flower') rows(P, 0.7, 0.25, '#8aac52', 0.5);
  }
  for (const T of L.lots || []) LP.edge(T);   // lot edges over the gardens, under the footpaths
  for (const p of L.paths) {   // footpaths under the roads, so their ends tuck under the road edge (a lot's path has its own material)
    yield; if (p.mat && (yield* LP.path(p))) continue;
    stroke(p.pts, p.w + 0.7, '#6d7a3c', 0.5, 5); stroke(p.pts, p.w, '#b39a70', 0.95, 2); yield* stones(p.pts, p.w * 0.8, ['#c2ab84', '#a18660'], 0.14, 3) }
  for (const r of L.roads) stroke(r.pts, r.w + 1.8, '#5d6b33', 0.45, 10);   // trodden grass edge
  for (const r of L.roads) stroke(r.pts, r.w + 0.6, r.type === 'cobble' ? '#9c8a6a' : '#9a7e55', 0.9, 6);
  const side = (r, k) => r.pts.map((p, i, a) => { const q = a[Math.min(i + 1, a.length - 1)], o = a[Math.max(i - 1, 0)], l = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1; return [p[0] - (q[1] - o[1]) / l * k, p[1] + (q[0] - o[0]) / l * k] });
  for (const r of L.roads) {
    if (r.type === 'cobble') { stroke(r.pts, r.w, '#a8977a'); yield* stones(r.pts, r.w, ['#b9a888', '#a08d6e', '#c4b496', '#8f7d61', '#b0a084'], 0.17, 9) }
    else { stroke(r.pts, r.w, '#ad9067'); yield* stones(r.pts, r.w, ['#9b7f57', '#bca27a', '#8d7350'], 0.09, 5); for (const s of [-1, 1]) stroke(side(r, s * r.w * 0.24), 0.35, '#8a6f4a', 0.55, 2) }
  }
  for (const r of L.roads) for (const sd of [-1, 1]) stroke(side(r, sd * r.w / 2), 0.28, r.type === 'cobble' ? '#7d7062' : '#8a7553', 0.85);   // kerb keeps the street line crisp
  // v98.1530 · each town's plaza has its own paving round its fountain (js/town3d/fountains.js: pave, edge)
  const PV = PAVE[L.plaza.pave] || PAVE[L.plaza.shape === 'square' ? 'flag' : 'radial'], c0 = px(0), pr = L.plaza.r * PM, sq = L.plaza.shape === 'square';
  const clip = () => { g.beginPath(); if (sq) g.rect(c0 - pr, c0 - pr, 2 * pr, 2 * pr); else g.arc(c0, c0, pr, 0, 7) };
  g.save(); g.filter = `blur(${8 * sc}px)`; g.fillStyle = '#8d7c5f'; g.beginPath(); if (sq) g.rect(c0 - pr - 0.8 * PM, c0 - pr - 0.8 * PM, 2 * pr + 1.6 * PM, 2 * pr + 1.6 * PM); else g.arc(c0, c0, pr + 0.9 * PM, 0, 7); g.fill(); g.restore();
  g.save(); clip(); g.clip(); g.fillStyle = PV.base; g.fillRect(c0 - pr, c0 - pr, 2 * pr, 2 * pr);
  const C = () => PV.cols[Math.floor(rnd() * PV.cols.length)], R0 = L.plaza.r;
  if (PV.kind === 'grid' || PV.kind === 'slab') { const f = PV.f, gap = 0.05 * PM;
    for (let z = -R0, row = 0; z < R0; z += f, row++) for (let x = -R0 - (PV.kind === 'slab' && row % 2 ? f / 2 : 0); x < R0; x += f) { g.fillStyle = C(); g.fillRect(px(x) + gap, px(z) + gap, f * PM - 2 * gap, f * PM - 2 * gap) } }
  else if (PV.kind === 'brick') { const u = 0.25, v = 0.5;   // herringbone
    for (let z = -R0 - 1; z < R0 + 1; z += u) for (let x = -R0 - 1; x < R0 + 1; x += 2 * u) { const k = Math.round((x + z) / u) & 1; g.fillStyle = C();
      if (k) g.fillRect(px(x) + 0.03 * PM, px(z) + 0.03 * PM, v * PM - 0.06 * PM, u * PM - 0.06 * PM); else g.fillRect(px(x) + 0.03 * PM, px(z) + 0.03 * PM, u * PM - 0.06 * PM, v * PM - 0.06 * PM) } }
  else if (PV.kind === 'tile') { const f = PV.f; g.save(); g.translate(c0, c0); g.rotate(Math.PI / 4);
    for (let z = -R0 * 1.5; z < R0 * 1.5; z += f) for (let x = -R0 * 1.5; x < R0 * 1.5; x += f) { g.fillStyle = C(); g.fillRect(x * PM + 0.04 * PM, z * PM + 0.04 * PM, f * PM - 0.08 * PM, f * PM - 0.08 * PM) } g.restore() }
  else if (PV.kind === 'sand') { for (let k = 0; k < R0 * R0 * 6; k++) { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * R0, s = 0.1 + rnd() * 0.25; g.fillStyle = C(); g.beginPath(); g.ellipse(c0 + Math.cos(a) * r * PM, c0 + Math.sin(a) * r * PM, s * PM, s * 0.8 * PM, a, 0, 7); g.fill() } }
  if (PV.kind === 'radial' || PV.kind === 'mosaic') {
    for (let rr = PV.kind === 'mosaic' ? 1 : 4; rr < R0 * 1.42; rr += 0.42) { const n = Math.floor(2 * Math.PI * rr / 0.42); for (let k = 0; k < n; k++) { const a = k / n * 6.283 + rr; g.fillStyle = C(); g.beginPath(); g.ellipse(c0 + Math.cos(a) * rr * PM, c0 + Math.sin(a) * rr * PM, 0.18 * PM, 0.15 * PM, a, 0, 7); g.fill() } } }
  if (PV.kind === 'mosaic') { const s = Math.min(R0 - 0.5, 8) * PM;   // a glazed eight-point star round the fountain (Noluth)
    for (const [col, k] of [[PV.star[0], 1], [PV.star[1], 0.62]]) { g.fillStyle = col; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, r = (i % 2 ? 0.55 : 1) * s * k; g.lineTo(c0 + Math.cos(a) * r, c0 + Math.sin(a) * r) } g.closePath(); g.fill() } }
  if (PV.ring) { g.strokeStyle = PV.ring; g.lineWidth = 0.35 * PM; g.beginPath(); g.arc(c0, c0, 6.4 * PM, 0, 7); g.stroke() }
  g.restore();
  g.strokeStyle = L.plaza.edge || PV.edge; g.lineWidth = 0.32 * PM; g.beginPath(); if (sq) g.rect(c0 - pr, c0 - pr, 2 * pr, 2 * pr); else g.arc(c0, c0, pr, 0, 7); g.stroke();
  yield; opt.paint?.(g, px, PM);   // river beds and rock floors (scape.js)
  yield; if (GD) paintContact(g, px, PM, F);   // soft dark footprint under every building, prop, fence and tree
  { const gr = g.createRadialGradient(N / 2, N / 2, N * 0.36, N / 2, N / 2, N * 0.5); const cc = '#' + new THREE.Color(GPv[3] ?? 0x5f7d36).getHexString(); gr.addColorStop(0, cc + '00'); gr.addColorStop(1, cc + 'ff'); g.fillStyle = gr; g.fillRect(0, 0, N, N) }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; keep(tex);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(2 * HALF, 2 * HALF), new THREE.MeshStandardMaterial({ map: tex, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ground.name = 'ground'; S.add(ground);
  { const far = new THREE.Mesh(new THREE.PlaneGeometry(2000, 2000), new THREE.MeshStandardMaterial({ color: GPv[3] ?? 0x5f7d36, roughness: 1 })); far.rotation.x = -Math.PI / 2; far.position.y = -0.02; far.receiveShadow = true; far.name = 'far'; S.add(far) }

  // 3D road surfaces over the painted ground (js/town3d/roads3d.js, 18 Dec 2026): relief cobbles + kerbs, dirt lanes, flagstones
  let draws = 0; yield;
  if (opt.roads3d !== false) draws += buildRoads(THREE, S, L, { size: N >= 4096 ? 1024 : 512 }).draws;

  yield; if (GD) draws += buildTufts(THREE, S, L, F, D, offTiles(L, grassMask(cv, HALF, F)), rnd, { max: opt.tufts ?? (N >= 4096 ? 9000 : 4500), clumps: N >= 4096 ? 700 : 350 }).draws;   // 3D grass tufts, one draw

  // ---- every placement, grouped by model → instanced meshes
  // grouped by model and by a 24 m ground cell, so the camera skips the cells it cannot see (a walk view shows a few)
  const CELL = opt.cell || 24, byModel = new Map(), add = (m, x, z, a, s = 1, y = 0, len = 1) => {
    if (!MODELS[m]) return false; const k = m + '|' + cellAt(MODELS[m], x, z, CELL);
    (byModel.get(k) || byModel.set(k, []).get(k)).push([x, z, a, s, y, len]); return true };
  const SINK = GD ? -0.04 : 0;   // buildings sit 4 cm into the ground, so the plinth line meets the grass with no gap
  for (const b of L.buildings) add(b.model, b.x, b.z, b.rot, b.s || 1, SINK);   // s: a fixed plan's building shrunk into its 2D land plot
  for (const p of L.props) add(p.model, p.x, p.z, p.rot, p.s || 1, p.y || 0, p.len);   // len: a quay stone cut shorter on a bend (soft-edges.js)
  const loose = [];
  for (const t of L.trees) if (!(t.model && add(t.model, t.x, t.z, t.a, t.s))) loose.push(t);
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), SC = new THREE.Vector3(), E = new THREE.Euler(), COL = new THREE.Color();
  // v98.1523 · phones (opt.foliage < 1): trees keep that share of their leaf cards, each a little bigger, so a crown stays full with far fewer triangles
  if (opt.foliage < 1) for (const n of new Set([...byModel.keys()].map(k => k.split('|')[0]))) if (/^tree-/.test(n)) MODELS[n].traverse(o => { if (o.isMesh) thinFoliage(o.geometry, opt.foliage) });
  for (const [k, list] of byModel) { yield;
    const root = MODELS[k.split('|')[0]]; root.updateMatrixWorld(true);
    const P = list.map(([x, z, a, s, y, len]) => new THREE.Matrix4().compose(V.set(x, y || 0, z), Q.setFromEuler(E.set(0, a, 0)), SC.set(s * len, s, s)));
    root.traverse(o => {
      if (!o.isMesh) return;
      const im = new THREE.InstancedMesh(o.geometry, o.material, P.length);
      P.forEach((pm, i) => im.setMatrixAt(i, M4.multiplyMatrices(pm, o.matrixWorld)));
      im.name = k.split('|')[0]; im.castShadow = im.receiveShadow = true; im.computeBoundingSphere(); S.add(im); draws++;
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

// 28 Dec 2026 · which pieces are drawn together. One draw for a whole 24 m cell also draws what stands outside the picture (a quarter of all triangles), and all of it as finely as its nearest
// piece. So a heavy model (WEIGHT[0] triangles and more) is always drawn by itself, one of middling weight in cells of 12 m; only light things share a big cell.
const WEIGHT = [1500, 700], weights = new WeakMap();
export function cellAt(root, x, z, cell = 24) {
  let n = weights.get(root); if (n === undefined) { n = 0; root.traverse(o => { if (o.isMesh) n += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3 }); weights.set(root, n) }
  if (n >= WEIGHT[0]) return x.toFixed(2) + ',' + z.toFixed(2); const c = n >= WEIGHT[1] ? Math.min(12, cell) : cell; return Math.floor(x / c) + ',' + Math.floor(z / c);
}
// v98.1523 · tree level of detail for phones. A tree GLB is a trunk + branches (a few big connected pieces) and hundreds of leaf
// cards (small separate pieces of ≤ 32 vertices). Keep `keep` of the cards (chosen by a fixed hash, so the same tree always looks the
// same) and grow each kept card about its centre by 1/sqrt(keep), so the crown covers about the same area with fewer triangles.
export function thinFoliage(geo, keep) {
  if (!geo.index || geo.userData.thinned) return; geo.userData.thinned = keep;
  const ix = geo.index.array, pos = geo.attributes.position, n = pos.count, P = new Int32Array(n).map((_, i) => i);
  const f = i => { while (P[i] !== i) i = P[i] = P[P[i]]; return i };
  for (let k = 0; k < ix.length; k += 3) { const a = f(ix[k]); P[f(ix[k + 1])] = a; P[f(ix[k + 2])] = a }
  const size = new Map(); for (let i = 0; i < n; i++) { const r = f(i); size.set(r, (size.get(r) || 0) + 1) }
  const drop = new Set(), grow = new Map();
  for (const [r, c] of size) if (c <= 32) { const h = Math.imul(r ^ 0x9e3779b9, 2654435761) >>> 0; if (h / 4294967296 >= keep) drop.add(r); else grow.set(r, [0, 0, 0, 0]) }
  for (let i = 0; i < n; i++) { const g = grow.get(f(i)); if (g) { g[0] += pos.getX(i); g[1] += pos.getY(i); g[2] += pos.getZ(i); g[3]++ } }
  const s = 1 / Math.sqrt(keep);
  for (let i = 0; i < n; i++) { const g = grow.get(f(i)); if (!g) continue; const cx = g[0] / g[3], cy = g[1] / g[3], cz = g[2] / g[3];
    pos.setXYZ(i, cx + (pos.getX(i) - cx) * s, cy + (pos.getY(i) - cy) * s, cz + (pos.getZ(i) - cz) * s) }
  const out = []; for (let k = 0; k < ix.length; k += 3) if (!drop.has(f(ix[k]))) out.push(ix[k], ix[k + 1], ix[k + 2]);
  geo.setIndex(out); pos.needsUpdate = true; geo.computeBoundingSphere();
}

// ---- walk blocks: every placed model's site.json blocks (boxes and circles) in world metres, for collision.
// Returns { hit(x, z, r) → true when a circle of radius r at (x, z) overlaps a block }.
// v98.1564 · and the floors of the same files (door steps, porches, decks), so people walk up them instead of sinking in (user, 23 Dec 2026):
//   floor(x, z)            height of what is stood on there (0 = the ground)
//   ground(x, z)           the same with each edge drawn out into a short slope: the height a walker's feet are drawn at
//   climb(ax, az, bx, bz)  false when the straight way between two points goes up or down more than a foot can (CLIMB)
//   raised(x, z, d)        is any floor within d metres?
const CLIMB = 0.42, EDGE = 0.16, SUNK = -0.04;   // SUNK: buildings stand 4 cm in the ground (buildTown)
// no grass tufts on the home farm's crop tiles
function offTiles(L, mask) {
  const T = (L.fields || []).filter(f => f.tiles); if (!T.length) return mask;
  return (x, z) => mask(x, z) && !T.some(({ c, h, ax: [u, v] }) => Math.abs((x - c[0]) * u[0] + (z - c[1]) * u[1]) < h[0] && Math.abs((x - c[0]) * v[0] + (z - c[1]) * v[1]) < h[1]);
}
export function townBlocks(L, info) {
  const F = [], fgrid = new Map(), B = [], cell = 8, grid = new Map(), key = (i, j) => i * 4096 + j;
  const put = (b, x0, z0, x1, z1) => { for (let i = Math.floor(x0 / cell); i <= Math.floor(x1 / cell); i++) for (let j = Math.floor(z0 / cell); j <= Math.floor(z1 / cell); j++) { const k = key(i, j); (grid.get(k) || grid.set(k, []).get(k)).push(b) } };
  const place = (m, x, z, a, s = 1, trunkOnly = false) => {
    const I = info[m], from = B.length; if (!I) return [];
    const c = Math.cos(a), sn = Math.sin(a), tr = (bx, bz) => [x + (bx * c + bz * sn) * s, z + (-bx * sn + bz * c) * s];   // three.js rotation.y
    for (const f of I.floors || []) {
      const [cx, cz] = tr(f.x, f.z), hx = f.w / 2 * s, hz = f.d / 2 * s, h = f.h * s + SUNK, e = Math.abs(hx * c) + Math.abs(hz * sn) + 1, g = Math.abs(hx * sn) + Math.abs(hz * c) + 1; if (h < 0.05) continue;
      const o = { cx, cz, hx, hz, c, s: sn, h }; F.push(o);
      for (let i = Math.floor((cx - e) / cell); i <= Math.floor((cx + e) / cell); i++) for (let j = Math.floor((cz - g) / cell); j <= Math.floor((cz + g) / cell); j++) { const k = key(i, j); (fgrid.get(k) || fgrid.set(k, []).get(k)).push(o) }
    }
    const list = I.blocks?.length ? I.blocks : [{ x: (I.min[0] + I.max[0]) / 2, z: (I.min[1] + I.max[1]) / 2, w: (I.max[0] - I.min[0]) * 0.8, d: (I.max[1] - I.min[1]) * 0.8 }];
    for (const k of list) {
      if (k.role === 'deck' || k.role === 'floor') continue;
      const [cx, cz] = tr(k.x || 0, k.z || 0);
      if (k.r != null || trunkOnly) { const r = (k.r ?? 0.4) * s * (trunkOnly ? 0.6 : 1); const b = { cx, cz, r, m }; B.push(b); put(b, cx - r, cz - r, cx + r, cz + r); continue }
      const hx = k.w / 2 * s, hz = k.d / 2 * s, e = Math.abs(hx * c) + Math.abs(hz * sn), f = Math.abs(hx * sn) + Math.abs(hz * c);
      const b = { cx, cz, hx, hz, c, s: sn, m }; B.push(b); put(b, cx - e, cz - f, cx + e, cz + f);
    }
    return B.slice(from);
  };
  for (const b of L.buildings) place(b.model, b.x, b.z, b.rot, b.s || 1);
  for (const p of L.props) place(p.model, p.x, p.z, p.rot, p.s || 1);
  for (const t of L.trees) if (t.model) place(t.model, t.x, t.z, t.a, t.s, true);
  const hit = (x, z, r) => {
    const seen = new Set();
    for (let i = Math.floor((x - r) / cell); i <= Math.floor((x + r) / cell); i++) for (let j = Math.floor((z - r) / cell); j <= Math.floor((z + r) / cell); j++) for (const b of grid.get(key(i, j)) || []) {
      if (b.off || seen.has(b)) continue; seen.add(b);
      const dx = x - b.cx, dz = z - b.cz;
      if (b.r != null) { if (dx * dx + dz * dz < (b.r + r) ** 2) return true; continue }
      const lx = dx * b.c - dz * b.s, lz = dx * b.s + dz * b.c;   // into the block's own frame (inverse of the turn above)
      const qx = Math.max(Math.abs(lx) - b.hx, 0), qz = Math.max(Math.abs(lz) - b.hz, 0);
      if (qx * qx + qz * qz < r * r) return true;
    }
    return false;
  };
  const NONE = [], floorsAt = (x, z) => F.length ? fgrid.get(key(Math.floor(x / cell), Math.floor(z / cell))) || NONE : NONE;
  const off = (f, x, z) => { const dx = x - f.cx, dz = z - f.cz; return Math.hypot(Math.max(Math.abs(dx * f.c - dz * f.s) - f.hx, 0), Math.max(Math.abs(dx * f.s + dz * f.c) - f.hz, 0)) };   // metres outside the floor
  const floor = (x, z, m = 0.02) => { let h = 0; for (const f of floorsAt(x, z)) if (f.h > h && off(f, x, z) < m) h = f.h; return h };
  const ground = (x, z) => { const l = floorsAt(x, z); if (!l.length) return 0; const at = floor(x, z); let h = at;
    for (const f of l) if (f.h > h && f.h - at <= CLIMB) { const d = off(f, x, z); if (d < EDGE) h = Math.max(h, at + (f.h - at) * (1 - d / EDGE)) } return h };
  const raised = (x, z, d = 0) => floorsAt(x, z).some(f => off(f, x, z) <= d);   // d up to 1 m (the margin the floors are filed with)
  const climb = (ax, az, bx, bz) => { const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 0.1)); let h = floor(ax, az, 0.06);   // 6 cm: a slit between a step and its porch is not a hole
   
    for (let k = 1; k <= n; k++) { const q = floor(ax + (bx - ax) * k / n, az + (bz - az) * k / n, 0.06); if (Math.abs(q - h) > CLIMB) return false; h = q } return true };
  // add / drop: a thing that comes or goes while playing (the home farm, farm3d.js) · call NAV.refresh for the ground under it
  return { hit, floor, ground, climb, raised, count: B.length, add: place, drop: list => { for (const b of list) b.off = true }, near: (x, z, d) => B.filter(b => !b.off && Math.hypot(b.cx - x, b.cz - z) < d) };
}

// ---- land plot painter (18 Dec 2026 · towngen lotPlan): yard surfaces, edges and footpath materials on the ground canvas.
// Surfaces: lawn meadow dry earth mulch gravel shingle sand snow (loose) · flag slate sandstone cobble brick terracotta
// whitetile glaze (laid in courses square to the lot). Edges: kerb brick stones flowers hedge logs fence none.
// Sizes are in metres; at the game's 4096 px ground (~25 px/m) a 0.5 m tile is ~12 px, so patterns stay readable.
const LOOSE = { lawn: ['#6a9440', ['#78a048', '#5f873a'], 'stripe'], meadow: ['#7a9a44', ['#8eab52', '#6b8a3a'], 'flowers'], dry: ['#a8a062', ['#b8ae70', '#968f52'], 'tuft'],
  earth: ['#8a7150', ['#9a8060', '#76603f'], 'speck'], mulch: ['#6a4c33', ['#7c5a3c', '#553b27'], 'speck'], gravel: ['#b2a78f', ['#c4baa2', '#978c74', '#a89c82'], 'pebble'],
  shingle: ['#b8b5ab', ['#cfccc2', '#9d9a90', '#aeb2b4'], 'pebble'], sand: ['#d6c597', ['#e2d4aa', '#c4b283'], 'speck'], snow: ['#eaeef2', ['#f8fafc', '#d3dbe3'], 'drift'] };
const LAID = { flag: { size: [0.9, 0.6], cols: ['#c7b691', '#b9a882', '#d2c29d', '#ad9c78'], joint: '#7e6f55', rand: true },
  slate: { size: [0.8, 0.55], cols: ['#8d949a', '#7d858c', '#9aa1a6', '#727a80'], joint: '#4e5459', rand: true },
  sandstone: { size: [1.0, 0.7], cols: ['#d6b783', '#caa871', '#e0c495', '#bf9c66'], joint: '#8f7247', rand: true },
  cobble: { size: [0.36, 0.36], cols: ['#a59a86', '#938874', '#b4a994', '#877c69'], joint: '#5f5546', round: true },
  brick: { size: [0.44, 0.22], cols: ['#a8583d', '#9a4e35', '#b5654a', '#8e4630'], joint: '#c8b49a', bond: true },
  terracotta: { size: [0.5, 0.5], cols: ['#c46b42', '#b85f39', '#cf7a4f', '#ad5733'], joint: '#e2cfb4' },
  whitetile: { size: [0.5, 0.5], cols: ['#ece6da', '#e2dbcd', '#f3eee4', '#d9d1c1'], joint: '#a9a092', accent: '#5f86b0' },
  glaze: { size: [0.45, 0.45], cols: ['#e9eef2', '#3f6f9e'], joint: '#c7d0d6', check: true } };
function lotPainter(g, px, PM, rnd, patchOver) {
  const frame = o => { const [c, h, [u, v]] = [o.c, o.h, o.ax]; return { o, c, h, u, v, at: (a, b) => [px(c[0] + u[0] * a + v[0] * b), px(c[1] + u[1] * a + v[1] * b)] } };
  const clip = F => { g.beginPath(); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b], i) => { const [x, y] = F.at(a * F.h[0], b * F.h[1]); i ? g.lineTo(x, y) : g.moveTo(x, y) }); g.closePath() };
  const quad = (F, a0, b0, a1, b1) => { g.beginPath(); [[a0, b0], [a1, b0], [a1, b1], [a0, b1]].forEach(([a, b], i) => { const [x, y] = F.at(a, b); i ? g.lineTo(x, y) : g.moveTo(x, y) }); g.closePath() };
  // an open yard of gravel or earth: the clip is rows of 25 cm where realm-ground.js says the yard is
  const wander = o => { const [u, v] = o.ax, ex = Math.abs(u[0]) * o.h[0] + Math.abs(v[0]) * o.h[1] + 2.4, ez = Math.abs(u[1]) * o.h[0] + Math.abs(v[1]) * o.h[1] + 2.4, st = .25; g.beginPath();
    for (let z = o.c[1] - ez; z < o.c[1] + ez; z += st) { let from = null; for (let x = o.c[0] - ex; x <= o.c[0] + ex + st; x += st) { const on = x <= o.c[0] + ex && courtDist(o, x + st / 2, z + st / 2) < 0; if (on) from ??= x; else if (from != null) { g.rect(px(from), px(z), px(x) - px(from), px(z + st) - px(z)); from = null } } } };
  const pickc = l => l[Math.floor(rnd() * l.length)];
  function* surf(o, name) {
    const F = frame(o), [hu, hv] = F.h; if (hu < 0.05 || hv < 0.05) return;
    const worn = isWorn(o);
    g.save(); worn ? wander(o) : clip(F); g.clip();
    if (LOOSE[name]) {
      const [base, tints, pat] = LOOSE[name]; g.fillStyle = base; g.fill();
      const area = 4 * hu * hv;
      if (pat === 'stripe') { for (let b = -hv, k = 0; b < hv; b += 0.8, k++) { g.globalAlpha = 0.6; g.fillStyle = tints[k % 2]; quad(F, -hu, b, hu, b + 0.8); g.fill() } g.globalAlpha = 1 }
      const dots = pat === 'pebble' ? 70 : pat === 'flowers' ? 26 : 30;
      for (let i = 0; i < area * dots; i++) { if (i % 300 === 299) yield; const [x, y] = F.at((rnd() * 2 - 1) * hu, (rnd() * 2 - 1) * hv); g.fillStyle = pickc(tints); g.globalAlpha = pat === 'drift' ? 0.35 : 0.8;
        const r = (pat === 'pebble' ? 0.05 + rnd() * 0.05 : pat === 'drift' ? 0.2 + rnd() * 0.4 : 0.04 + rnd() * 0.04) * PM; g.beginPath(); g.ellipse(x, y, r, r * 0.75, rnd() * 3, 0, 7); g.fill() }
      if (patchOver && (name === 'lawn' || name === 'meadow' || name === 'dry')) patchOver(name === 'lawn' ? 0.5 : 0.8);   // ground3d.js: the town's grass patches run on through the lot
      if (pat === 'flowers') for (let i = 0; i < area * 5; i++) { const [x, y] = F.at((rnd() * 2 - 1) * hu, (rnd() * 2 - 1) * hv); g.globalAlpha = 0.95; g.fillStyle = pickc(['#f4f0e0', '#f1d24a', '#c48ad8', '#e8889a']); g.beginPath(); g.arc(x, y, 0.06 * PM, 0, 7); g.fill() }
      g.globalAlpha = 1;
    } else if (LAID[name]) {
      const T = LAID[name], [sw, sd] = T.size; g.fillStyle = T.joint; g.fill();
      const gap = Math.max(0.03, 1.2 / PM);   // joints at least ~1 px
      for (let b = -hv, row = 0; b < hv; row++) { yield;
        const d = T.rand ? sd * (0.8 + rnd() * 0.45) : sd;
        let a = -hu - (T.bond || T.rand ? (row % 2) * sw * 0.5 + (T.rand ? rnd() * sw * 0.3 : 0) : 0), col = 0;
        while (a < hu) {
          const w = T.rand ? sw * (0.7 + rnd() * 0.6) : sw;
          g.fillStyle = T.check ? T.cols[(row + col) % 2] : T.accent && rnd() < 0.06 ? T.accent : pickc(T.cols);
          if (T.round) { const [x, y] = F.at(a + w / 2, b + d / 2); g.beginPath(); g.ellipse(x, y, (w / 2 - gap) * PM, (d / 2 - gap) * PM * 0.9, rnd() * 3, 0, 7); g.fill() }
          else { quad(F, a + gap / 2, b + gap / 2, a + w - gap / 2, b + d - gap / 2); g.fill() }
          a += w; col++;
        }
        b += d;
      }
      g.globalAlpha = 0.12; g.fillStyle = '#000'; for (let i = 0; i < 4 * hu * hv * 4; i++) { const [x, y] = F.at((rnd() * 2 - 1) * hu, (rnd() * 2 - 1) * hv); g.fillRect(x, y, 1.5, 1.5) } g.globalAlpha = 1;   // wear
    } else { g.fillStyle = '#7fa04a'; g.fill() }
    g.restore();
    if (o.soft && worn) { g.save(); g.globalAlpha = .22; g.strokeStyle = '#3e4a26'; g.lineWidth = .16 * PM; g.beginPath(); ringOf(o).forEach(([x, z], i) => i ? g.lineTo(px(x), px(z)) : g.moveTo(px(x), px(z))); g.closePath(); g.stroke(); g.restore() }
    if (worn) return;
    // a soft rim so the lot sits in the grass instead of floating on it
    g.save(); g.globalAlpha = 0.25; g.strokeStyle = '#3e4a26'; g.lineWidth = 0.12 * PM; clip(F); g.stroke(); g.restore();
  }
  // a line inset `k` m inside the lot rim: each side as [a, b] in pixels
  const sides = (F, k) => { if (F.o?.soft) { const R = ringOf(F.o, k, .5).map(p => [px(p[0]), px(p[1])]); return R.map((p, i) => [p, R[(i + 1) % R.length]]) } const [hu, hv] = [F.h[0] - k, F.h[1] - k], P = [[-hu, -hv], [hu, -hv], [hu, hv], [-hu, hv]].map(([a, b]) => F.at(a, b)); return [0, 1, 2, 3].map(i => [P[i], P[(i + 1) % 4]]) };
  const dash = ([a, b], step, fn) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / (step * PM))); for (let i = 0; i < n; i++) fn(a[0] + (b[0] - a[0]) * (i + 0.5) / n, a[1] + (b[1] - a[1]) * (i + 0.5) / n, Math.atan2(b[1] - a[1], b[0] - a[0]), L / n) };
  function edge(T) {
    const F = frame(T), e = T.edge; if (!e || F.h[0] < 0.4 || F.h[1] < 0.4) return;
    g.save();
    if (e === 'none') { for (const s of sides(F, 0.05)) { g.globalAlpha = 0.55; g.strokeStyle = '#5a4a30'; g.lineWidth = 0.1 * PM; g.beginPath(); g.moveTo(...s[0]); g.lineTo(...s[1]); g.stroke() } }
    if (e === 'fence') { for (const s of sides(F, 0.15)) { g.globalAlpha = 0.3; g.strokeStyle = '#4f4a2e'; g.lineWidth = 0.35 * PM; g.beginPath(); g.moveTo(...s[0]); g.lineTo(...s[1]); g.stroke() } }
    else if (e === 'kerb' || e === 'brick' || e === 'logs') {
      const cfg = { kerb: [0.18, 0.5, ['#cfc3a8', '#bfb397', '#d8cdb3']], brick: [0.2, 0.24, ['#a8583d', '#b5654a', '#93492f']], logs: [0.22, 0.9, ['#7a5636', '#6a4a2e', '#86603c']] }[e];
      for (const s of sides(F, 0.12)) { g.globalAlpha = 0.5; g.strokeStyle = '#2f2a1e'; g.lineWidth = (cfg[0] + 0.08) * PM; g.beginPath(); g.moveTo(...s[0]); g.lineTo(...s[1]); g.stroke(); g.globalAlpha = 1;
        dash(s, cfg[1], (x, y, a, l) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = pickc(cfg[2]); g.fillRect(-l / 2 + 1, -cfg[0] * PM / 2, l - 2, cfg[0] * PM); g.restore() }) }
    } else if (e === 'stones') { for (const s of sides(F, 0.18)) dash(s, 0.42, (x, y) => { const r = (0.1 + rnd() * 0.08) * PM; g.fillStyle = '#3a3628'; g.globalAlpha = 0.45; g.beginPath(); g.ellipse(x + 1, y + 1, r, r * 0.8, 0, 0, 7); g.fill(); g.globalAlpha = 1; g.fillStyle = pickc(['#b4ad9c', '#9f9886', '#c3bca9']); g.beginPath(); g.ellipse(x, y, r, r * 0.8, rnd() * 3, 0, 7); g.fill() }) }
    else if (e === 'flowers' || e === 'hedge') {
      for (const s of sides(F, 0.28)) { g.globalAlpha = 0.95; g.strokeStyle = e === 'hedge' ? '#3f5f2a' : '#5e4630'; g.lineWidth = 0.42 * PM; g.beginPath(); g.moveTo(...s[0]); g.lineTo(...s[1]); g.stroke(); g.globalAlpha = 1;
        dash(s, 0.16, (x, y) => { g.fillStyle = e === 'hedge' ? pickc(['#4f7a34', '#5d8a3c', '#456c2e']) : pickc(['#6f9a3e', '#e8889a', '#f1d24a', '#c48ad8', '#f4f0e0', '#e0603f', '#6f9a3e']); g.beginPath(); g.arc(x + (rnd() - 0.5) * 0.25 * PM, y + (rnd() - 0.5) * 0.25 * PM, (0.07 + rnd() * 0.05) * PM, 0, 7); g.fill() }) }
    }
    g.restore();
  }
  // footpath in its lot's material: a border, then slabs / bricks / tiles / stepping stones across its width
  function* path(p) {
    const m = p.mat, w = p.w; if (!m) return false;
    for (let i = 1; i < p.pts.length; i++) {
      const a = p.pts[i - 1], b = p.pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.1) continue;
      const t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], o = { c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], h: [L / 2 + 0.1, w / 2], ax: [t, [-t[1], t[0]]] };
      if (m === 'stepping') { const n = Math.max(1, Math.round(L / 0.65)); for (let k = 0; k < n; k++) { const s = (k + 0.5) / n * L - L / 2, [x, y] = frame(o).at(s, (rnd() - 0.5) * 0.15);
          g.fillStyle = '#3a3628'; g.globalAlpha = 0.35; g.beginPath(); g.ellipse(x + 1, y + 1.5, 0.3 * PM, 0.24 * PM, 0, 0, 7); g.fill(); g.globalAlpha = 1;
          g.fillStyle = pickc(['#c3b9a2', '#b0a68f', '#cfc6b0']); g.beginPath(); g.ellipse(x, y, 0.3 * PM, 0.24 * PM, rnd() * 3, 0, 7); g.fill() } continue }
      g.save(); g.globalAlpha = 0.45; g.strokeStyle = '#3e4426'; g.lineWidth = (w + 0.3) * PM; g.lineCap = 'round'; g.beginPath(); g.moveTo(px(a[0]), px(a[1])); g.lineTo(px(b[0]), px(b[1])); g.stroke(); g.restore();
      yield* surf(o, LAID[m] || LOOSE[m] ? m : 'gravel');
    }
    return true;
  }
  return { surf, edge, path };
}
