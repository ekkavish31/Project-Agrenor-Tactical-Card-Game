// The heroes' home farm inside the 3D Fernvale (22 Dec 2026, user: the farm and its tutorial are played in the 3D town, never on the old flat farm page).
// The rules and the save are js/garden.js + js/home-farm.js. This file shows the plot and lets the player work on it:
//   splitFarm(PLAN)    BEFORE the models load: takes what the player can change out of the baked plan (everything to clear, the crop field)
//   makeFarm(ctx)      AFTER buildTown: draws it from the save, and every piece can be cleared, tilled, planted, watered, harvested, repaired
// A click (or the big button / E) walks the hero to the piece and does the next job there. Tiles of the field come from garden.ground / garden.plots;
// a loose piece is known by its place in the plan (HomeFarm.cleared), so pieces of the plan must not move once a save has cleared some.
import { loadModels } from './scene.js';

const DEBRIS_MODEL = { weed: 'farm-weeds', branch: 'farm-branches', rock: 'farm-rocks', stump: 'farm-stump' };
const RUINS = { coop: 'farm-coop', barn: 'farm-barn' };
const BIN = { model: 'farm-bin', x: -57.6, z: 17.4, rot: Math.PI / 2 }, COMPOST = { model: 'farm-compost', x: -57.6, z: 20.4, rot: Math.PI / 2 };
const SOUND = { weed: 'cloth', branch: 'hit-wood', rock: 'hit-mining', stump: 'chop', till: 'hit-thud', plant: 'step-grass', water: 'ui-drop', harvest: 'item-get' };
const CHIP = { wood: 0x8a6238, stone: 0x9a978c, leaf: 0x6f8a3a, soil: 0x6b4c30, water: 0x7fc4e8, gold: 0xf0c860 };

export function splitFarm(PLAN) {
  const F = PLAN?.farm; if (!F || F.state !== 'wild') return null;   // ?farm=repaired is a still preview
  const loose = [];
  for (const k of ['props', 'trees']) {
    for (const p of PLAN[k]) if (p.clutter && !p.onfield) loose.push({ model: p.model, x: p.x, z: p.z, a: p.rot ?? p.a ?? 0, s: p.s || 1, tree: k === 'trees' });
    PLAN[k] = PLAN[k].filter(p => !p.clutter);
  }
  for (const f of PLAN.fields) if (f.fallow) f.tiles = true;   // no painted rows: the tiles are drawn here
  PLAN.props.push({ ...BIN, of: 'farm' });
  const models = new Set([...loose.map(p => p.model), ...Object.values(DEBRIS_MODEL), ...Object.values(RUINS), BIN.model, COMPOST.model, 'garden-scarecrow']);
  return { ...F, loose, models };
}

export function makeFarm({ THREE, GLTFLoader, S, L, MODELS, info, W, NAV, soil, F, H, urlOf, walkTo, stop, isWalking, goal, groundAt, rayAt, project, uvOf, face, toast, paused }) {
  const Gd = window.Garden, HF = window.HomeFarm, FT = window.FarmTools, FK = window.FarmWork, FW = Gd.FW, FN = Gd.FN;
  const [cx, cz, cols, rows, T] = F.field, [[X0, Z0], [X1, Z1]] = F.fence, GATE = { x: F.gate[0], z: F.gate[1] };
  const tileAt = i => ({ x: cx - rows * T / 2 + T * (Math.floor(i / FW) + .5), z: cz - cols * T / 2 + T * (i % FW + .5) });
  const tileOf = (x, z) => { const r = Math.floor((x - cx + rows * T / 2) / T), c = Math.floor((z - cz + cols * T / 2) / T); return r >= 0 && c >= 0 && r < rows && c < cols ? r * FW + c : -1 };
  // the farm is an L round the house: the whole west side, and everything south of the gate line
  const inside = (x, z) => x > X0 && x < X1 && z > Z0 && z < Z1 && (x < -70.8 || z > GATE.z + .5);
  const today = () => window.WorldState?.game?.()?.day || 1;
  const rnd = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s) };

  // ---- the plot: the save's, or how it will look before mother gives it (same seed, so nothing jumps when it is given)
  const PREVIEW = { id: HF.ID, own: true }; Gd.of(PREVIEW);
  let plot = null, G = PREVIEW.garden, stamp = '';
  function read() { plot = HF.read(); G = plot ? Gd.of(plot) : PREVIEW.garden; return plot }
  const loose = F.loose.map(p => ({ ...p, id: p.x + ',' + p.z, D: Gd.LOOSE[p.model], hgt: (info[p.model]?.hgt || 1) * p.s, r: Math.max(.35, Math.min(1.3, ((info[p.model]?.max[0] - info[p.model]?.min[0]) || 1) / 2 * p.s * .8)) }));
  const isLeft = p => !(G.cleared && G.cleared[p.id]);

  // ---- drawing: one instanced mesh per model part, refilled when the plot changes
  const M4 = new THREE.Matrix4(), QT = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), V = new THREE.Vector3(), SC = new THREE.Vector3();
  const mat4 = (x, y, z, a, s) => new THREE.Matrix4().compose(V.set(x, y, z), QT.setFromAxisAngle(UP, a), SC.set(s, s, s));
  const pools = new Map();
  function pool(model, cap, root = MODELS[model]) {
    if (pools.has(model)) return pools.get(model); if (!root) return null;
    root.updateMatrixWorld(true); const parts = [];
    root.traverse(o => { if (!o.isMesh) return; const im = new THREE.InstancedMesh(o.geometry, o.material, cap); im.name = model; im.castShadow = im.receiveShadow = true; im.count = 0; S.add(im); parts.push({ im, local: o.matrixWorld.clone() }) });
    pools.set(model, parts); return parts;
  }
  function fill(model, list, cap = Math.max(list.length, 1)) {   // list: [Matrix4, colour?]
    const parts = pool(model, cap); if (!parts) return;
    for (const { im, local } of parts) {
      list.forEach(([m, c], i) => { im.setMatrixAt(i, M4.multiplyMatrices(m, local)); if (c) im.setColorAt(i, c) });
      im.count = list.length; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; if (list.length) im.computeBoundingSphere();
    }
  }
  // a tilled tile: three soft furrows, lower at the rim
  const bed = (() => {
    const nx = 18, nz = 6, w = T * .94, P = [], C = [], U = [], I = [];
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const u = i / nx, v = j / nz, x = (u - .5) * w, z = (v - .5) * w, rim = Math.min(1, Math.min(u, 1 - u) * 9, Math.min(v, 1 - v) * 6), n = rnd(i * 7 + j * 31);
      P.push(x + (n - .5) * .03, .012 + rim * (.035 + .085 * (.5 - .5 * Math.cos(u * 3 * 2 * Math.PI)) * (.8 + n * .4)), z + (rnd(i + j * 53) - .5) * .05); const k = .62 + .3 * (.5 - .5 * Math.cos(u * 6 * Math.PI)) + n * .1; C.push(k, k * .8, k * .6); U.push(x / 1.2, z / 1.2) }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; I.push(a, c, b, b, c, d) }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
    const m = new THREE.InstancedMesh(g, soil, FN); m.name = 'farm-soil'; m.receiveShadow = true; m.count = 0; S.add(m); return m;
  })();
  // a cleared tile that waits for the hoe: a soft worn patch
  const softDisc = (() => { const n = 32, d = new Uint8Array(n * n * 4); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const e = Math.max(Math.abs(i - 15.5), Math.abs(j - 15.5)) / 16, k = Math.max(0, Math.min(1, (1 - e) * 3.2)); d.set([255, 255, 255, 255 * k], (j * n + i) * 4) } const t = new THREE.DataTexture(d, n, n); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t })();
  const flat = new THREE.PlaneGeometry(T * .96, T * .96).rotateX(-Math.PI / 2);
  const worn = new THREE.InstancedMesh(flat, new THREE.MeshStandardMaterial({ color: 0x7d6a42, map: softDisc, transparent: true, opacity: .42, roughness: 1, depthWrite: false }), FN); worn.name = 'farm-worn'; worn.receiveShadow = true; worn.count = 0; S.add(worn);
  // the frame round the tile / piece under the pointer, and round the next one of the tutorial
  const ringGeo = (() => { const s = new THREE.Shape(), a = T * .47, b = a - .09; s.moveTo(-a, -a); s.lineTo(a, -a); s.lineTo(a, a); s.lineTo(-a, a); s.closePath(); const h = new THREE.Path(); h.moveTo(-b, -b); h.lineTo(-b, b); h.lineTo(b, b); h.lineTo(b, -b); h.closePath(); s.holes.push(h); return new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2) })();
  const ring = (color, opacity) => { const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, toneMapped: false })); m.renderOrder = 1; m.visible = false; m.layers.set(1); S.add(m); return m };
  const hoverRing = ring(0xfff2c0, .75), reachRings = Array.from({ length: 8 }, () => ring(0xfff2c0, .4)), taskRing = ring(0xffc83c, .85);

  // a line of the water channel: a low plank trough with water in it, on short legs, between two rows of tiles (Garden.layLine)
  const lines = [], wood = new THREE.MeshStandardMaterial({ color: 0x8a5f38, roughness: .95 }), water = new THREE.MeshStandardMaterial({ color: 0x4f8ea6, roughness: .18, metalness: .1 });
  function makeLine(k) {
    const o = new THREE.Group(), len = cols * T + .5, x = Math.min(cx + rows * T / 2 + .1, cx - rows * T / 2 + T * (k * 2 + 1)), box = (w, h, d, px, py, pz, m = wood, r = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(px, py, pz); b.rotation.z = r; b.castShadow = b.receiveShadow = true; o.add(b) };
    box(.3, .035, len, 0, .15, 0); box(.035, .15, len, -.16, .21, 0, wood, .14); box(.035, .15, len, .16, .21, 0, wood, -.14); box(.28, .02, len - .1, 0, .225, 0, water);
    for (let i = 0; i <= cols; i += 2) { const z = -cols * T / 2 + i * T, j = (rnd(i + k * 13) - .5) * .06; box(.44, .05, .09, j, .11, z, wood, j); box(.07, .2, .08, -.15 + j, .05, z); box(.07, .2, .08, .15 + j, .05, z); box(.38, .03, .05, 0, .3, z + .02) }
    o.position.set(x, 0, cz); o.name = 'farm-water-line'; S.add(o); return o;
  }

  const stageOf = p => { const C = Gd.CROPS[p.crop]; return p.ripe ? 4 : p.dead ? 2 : p.g < 1 ? 1 : p.g < C.days * .6 ? 2 : 3 };
  const wantCrops = new Set();   // crop models that are on their way
  function cropModel(n) {
    if (MODELS[n] || wantCrops.has(n)) return; wantCrops.add(n);
    loadModels(THREE, GLTFLoader, [n], urlOf).then(r => {   // the packed file has no picture of its own: it takes the town's shared R18 material
      const got = r.MODELS[n]; if (!got) return; let shared = null;
      for (const m of Object.values(MODELS)) { if (shared) break; m.traverse(o => { if (o.isMesh && /^TalChor/.test(o.material.name)) shared ||= o.material }) }   // not the clay one (js/town3d/clay-sculpt.js)
      got.traverse(o => { if (o.isMesh) o.material = shared }); MODELS[n] = got; draw();
    });
  }
  const DRY = new THREE.Color(1, 1, 1), WET = new THREE.Color(.5, .46, .46), DEAD = new THREE.Color(.62, .47, .3), LIVE = new THREE.Color(1, 1, 1), used = new Set();
  function draw() {
    const by = new Map(), put = (m, x, z, a, s, c) => (by.get(m) || by.set(m, []).get(m)).push([mat4(x, 0, z, a, s), c]);
    for (const p of loose) if (isLeft(p)) put(p.model, p.x, p.z, p.a, p.s);
    let soilN = 0, wornN = 0;
    for (let i = 0; i < FN; i++) {
      const { x, z } = tileAt(i), k = G.ground[i], p = G.plots[i];
      if (DEBRIS_MODEL[k]) put(DEBRIS_MODEL[k], x + (rnd(i) - .5) * .3, z + (rnd(i + 99) - .5) * .3, rnd(i + 7) * 6.28, .92);
      else if (k === 'grass') worn.setMatrixAt(wornN++, mat4(x, .022, z, 0, 1));
      else { bed.setMatrixAt(soilN, mat4(x, 0, z, i % 2 ? Math.PI : 0, 1)); bed.setColorAt(soilN++, (p && p.w === today() || Gd.wet(G, i, today())) ? WET : DRY) }
      if (p) { const n = 'garden-crop-' + p.crop + '-' + stageOf(p); cropModel(n); if (MODELS[n]) for (const [a, b] of p.crop === 'pumpkin' ? [[0, 0]] : [[-.45, -.45], [.45, -.45], [-.45, .45], [.45, .45]]) put(n, x + a, z + b, rnd(i * 5 + a * 3 + b) * 6.28, 1, p.dead ? DEAD : LIVE) }
    }
    for (let k = 0; k < Gd.LINES; k++) { const on = !!G.rows?.[k]; if (on && !lines[k]) lines[k] = makeLine(k); if (lines[k]) lines[k].visible = on }
    bed.count = soilN; worn.count = wornN; for (const m of [bed, worn]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; if (m.count) m.computeBoundingSphere() }
    if (G.have.scarecrow) put('garden-scarecrow', cx, cz - .95, Math.PI / 4, 1); if (G.have.compost) put(COMPOST.model, COMPOST.x, COMPOST.z, COMPOST.rot, 1);
    // the ruins are part of the town's own meshes (same footprint as the rebuilt ones): emptied once repaired
    for (const [k, m] of Object.entries(RUINS)) { const R = L.props.find(p => p.model === m + '-ruin'); if (G.have[k] && R) put(m, R.x, R.z, R.rot, 1); for (const o of S.children) if (o.isInstancedMesh && o.name === m + '-ruin') o.count = G.have[k] ? 0 : 1 }
    for (const [m, list] of by) { used.add(m); fill(m, list, /garden-crop/.test(m) ? FN * 4 : list.length + FN) }
    for (const m of used) if (!by.has(m)) fill(m, []);
  }

  // ---- where one can stand: collision of what is left, and the ground that can be reached from the gate
  const walls = new Map();   // key → blocks in W
  function collide() {
    const want = new Map(); for (const p of loose) if (isLeft(p)) want.set(p.id, p);
    for (let i = 0; i < FN; i++) { const m = DEBRIS_MODEL[G.ground[i]]; if (m) want.set('t' + i + m, { model: m, ...tileAt(i), a: rnd(i + 7) * 6.28, s: .92 }) }
    let changed = false; for (const [k, b] of walls) if (!want.has(k)) { W.drop(b); walls.delete(k); changed = true }
    for (const [k, p] of want) if (!walls.has(k)) { walls.set(k, W.add(p.model, p.x, p.z, p.a, p.s, p.tree)); changed = true }
    return changed;
  }
  let reach = null;
  function flood() {
    NAV.refresh(X0 - 1, Z0 - 1, X1 + 1, Z1 + 1); const N = NAV.N, [i0, j0] = NAV.cellOf(X0 - 2, Z0 - 2), [i1, j1] = NAV.cellOf(X1 + 2, Z1 + 2), s = NAV.nearestFree(GATE.x, GATE.z + 1, 5);
    reach = new Uint8Array(N * N); if (!s) return; const q = [s]; reach[s[1] * N + s[0]] = 1;
    while (q.length) { const [i, j] = q.pop(); for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) if (a >= i0 && b >= j0 && a <= i1 && b <= j1 && NAV.ok(a, b) && !reach[b * N + a]) { reach[b * N + a] = 1; q.push([a, b]) } }
  }
  // the spot to work from: near the thing, a little toward the hero · null = something is in the way
  function standAt(t) {
    const R = t.r + 1.3, [ci, cj] = NAV.cellOf(t.x, t.z), k = Math.ceil(R / NAV.step); let best = null, bd = 1e9;
    for (let j = cj - k; j <= cj + k; j++) for (let i = ci - k; i <= ci + k; i++) { if (!reach[j * NAV.N + i]) continue; const [x, z] = NAV.centre(i, j), d = Math.hypot(x - t.x, z - t.z); if (d > R) continue; const c = Math.abs(d - t.r - .35) + Math.hypot(x - H.x, z - H.z) * .25; if (c < bd) { bd = c; best = [x, z] } }
    return best;
  }

  // ---- what can be worked on, and what the next job there is
  const tileT = i => ({ kind: 'tile', i, ...tileAt(i), r: .7 }), looseT = p => ({ kind: 'loose', p, x: p.x, z: p.z, r: p.r });
  const spots = [
    ...Object.keys(RUINS).map(k => { const R = L.props.find(p => p.model === RUINS[k] + '-ruin'), I = info[R.model], w = (I.max[0] - I.min[0]) / 2, d = (I.max[1] - I.min[1]) / 2, side = Math.abs(Math.sin(R.rot)) > .5; return { kind: k, x: R.x, z: R.z, r: Math.max(w, d) + .3, box: side ? [d, w] : [w, d], hgt: I.hgt } }),
    { kind: 'pond', x: -81.6, z: 25.4, r: 5, box: [3.4, 4.5], hgt: .4 }, { kind: 'bin', x: BIN.x, z: BIN.z, r: 1.1, box: [.7, 1], hgt: 1.2 }
  ].filter(s => s.kind !== 'pond' || L.props.some(p => p.model === 'farm-pond'));
  function label(t) {
    if (t.kind === 'loose') return t.p.D.verb + t.p.D.name; if (t.kind === 'pond') return 'ตกปลา'; if (t.kind === 'bin') return 'ส่งขายผลผลิต';
    if (RUINS[t.kind]) return G.have[t.kind] ? Gd.REPAIR[t.kind].name : 'ซ่อม' + Gd.REPAIR[t.kind].name;
    const n = strokeOf(t), p = G.plots[t.i], C = p && Gd.CROPS[p.crop]; if (!n.k) return C ? C.name : ''; const c = n.tiles.length, wide = c > 1 ? ' ' + c + ' ช่อง' : '', D = Gd.DEBRIS[G.ground[t.i]];
    return n.k === 'hoe' ? 'ไถดิน' + wide : n.k === 'seed' ? 'ปลูก' + (seed ? Gd.CROPS[seed].name : '') + wide : n.k === 'can' ? 'รดน้ำ' + (wide || C.name) : n.k === 'manure' ? 'ใส่ปุ๋ย' + (wide || C.name) : D ? (c > 1 ? 'ถาง' + wide : D.verb + D.name) : p.dead ? 'ถอนต้นที่ตาย' : 'เก็บ' + C.name + wide;
  }
  let task = null, seed = '', hand = 'hoe';   // what is held (js/farm-tools.js HAND)
  // away from the hero, along the row or across it: the way a wide tool reaches
  const dirOf = t => { const dx = t.x - H.x, dz = t.z - H.z; return Math.abs(dx) > Math.abs(dz) ? [Math.sign(dx) || 1, 0] : [0, Math.sign(dz) || 1] };
  // the tutorial's watering step: the can works there on a rainy day too
  const must = i => { const p = G.plots[i]; return story()?.farm === 'water' && p && !p.ripe && !p.dead && p.w !== today() ? 'can' : '' };
  function strokeOf(t) { const m = must(t.i), k = m || FT.pickFor(G, t.i, hand); return { k, tiles: m ? [t.i] : FT.reach(G, t.i, k, t.dir || dirOf(t)) } }
  function go(t) {
    if (!plot || paused()) return false; task = null; if (t.kind === 'tile') t.dir ||= dirOf(t); const near = Math.hypot(H.x - t.x, H.z - t.z) <= t.r + 1.35;
    if (near) { stop(); work(t); return true }
    const s = standAt(t); if (!s) { toast('มีของขวางทางอยู่ ถางชิ้นที่ใกล้กว่าก่อน'); return true }
    if (walkTo(s[0], s[1])) task = { t, goal: s }; return true;
  }
  function work(t) {
    face(t.x - H.x, t.z - H.z);
    if (t.kind === 'loose') { if (!isLeft(t.p)) return; const r = HF.clearPiece(t.p); if (r?.ok) { take(FT.looseTool(t.p.D)); FK?.play(hand); FT.spend(FT.looseMinutes(t.p.D)); fell(t.p.model, t.p); sound(t.p.D.give?.[0] === 'stone' ? 'rock' : t.p.D.give?.[1] > 1 ? 'stump' : t.p.D.give ? 'branch' : 'weed'); burst(t, t.p.D.give?.[0] || 'leaf') } if (r) toast(r.text); changed(); return }
    if (t.kind === 'tile') return tile(t);
    if (t.kind === 'pond') { const r = HF.act(g => Gd.fish(g)); if (r) { sound('water'); burst(t, 'water'); toast(r.why || (r.k === 'koi' ? 'ได้ปลาคาร์ปทอง หายากมาก' : r.k ? 'ได้ปลาบ่อ 1 ตัว เข้าตะกร้าแล้ว' : 'ปลาไม่กินเหยื่อ ลองใหม่อีกที')) } changed(); return }
    if (t.kind === 'bin') { const c = HF.act(g => Gd.sell(g)); toast(c ? 'ส่งขายผลผลิตในตะกร้า ได้ ' + c + ' เหรียญ' : 'ตะกร้ายังว่าง เก็บผักก่อน'); changed(); return }
    if (G.have[t.kind]) return manage('pen'); ruin(t.kind);
  }
  const take = k => { if (k && k !== hand) { hand = k; barHtml = '' } };
  function tile(t) {
    const i = t.i, was = Object.fromEntries(FT.cells(i, 4, t.dir || dirOf(t)).map(j => [j, G.ground[j]])), p = G.plots[i], k = must(i) || FT.pickFor(G, i, hand);
    if (!k) { toast(p ? Gd.CROPS[p.crop].name + ' โตแล้ว ' + Math.floor(p.g) + '/' + Gd.CROPS[p.crop].days + ' วัน · วันนี้ได้น้ำแล้ว' : 'ตรงนี้ไม่มีงานวันนี้'); return }
    take(k); if (k === 'seed') { if (!seed || !Gd.canPlant(seed)) seed = freeSeed(); if (!seed) { hud(); return seeds(true) } }
    const r = HF.act(g => FT.use(g, i, { tool: k, dir: t.dir || dirOf(t), seed, only: !!must(i) })); if (!r || r.why !== undefined) { if (r?.why) toast(r.why); changed(); return }
    FK?.play(k); const w = r.what, stone = w === 'rock'; sound({ weed: 'weed', till: 'till', plant: 'plant', water: 'water', manure: 'plant', harvest: 'harvest' }[w] || w);
    for (const j of r.tiles) { const at = { ...tileAt(j) }, m = DEBRIS_MODEL[was[j]]; if (m && Gd.DEBRIS[was[j]]) fell(m, { ...at, a: rnd(j + 7) * 6.28, s: .92 }); burst(at, { weed: 'leaf', till: 'soil', plant: 'soil', water: 'water', manure: 'soil', harvest: 'gold' }[w] || (stone ? 'stone' : 'wood'), r.tiles.length > 3 ? 7 : 12) }
    if (k === 'seed' && !G.seeds[seed]) barHtml = ''; FT.spend(r.minutes); toast(r.say); changed();
  }
  const freeSeed = () => Object.keys(G.seeds || {}).find(k => G.seeds[k] > 0 && Gd.canPlant(k)) || '';
  function changed() { read(); stamp = ''; if (collide()) flood(); draw(); taskT = undefined; hud() }

  // ---- small effects: the piece falls over and sinks, chips fly
  const falling = [], CHIPS = 120, chipGeo = new THREE.TetrahedronGeometry(.09), chips = new THREE.InstancedMesh(chipGeo, new THREE.MeshStandardMaterial({ roughness: .9 }), CHIPS), bits = [];
  chips.name = 'farm-chips'; chips.count = 0; chips.frustumCulled = false; S.add(chips);
  const sound = k => { try { window.Sfx?.play(SOUND[k]) } catch { } };
  function burst(t, k, n = 14) { for (let i = 0; i < n && bits.length < CHIPS; i++) { const a = Math.random() * 6.28, v = 1 + Math.random() * 1.8; bits.push({ x: t.x, y: .25, z: t.z, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: 2 + Math.random() * 2.4, r: a, t: .8, c: new THREE.Color(CHIP[k]).multiplyScalar(.8 + Math.random() * .4) }) } }
  function fell(model, p) {
    const root = MODELS[model], o = new THREE.Group(), meshes = []; root.updateMatrixWorld(true);
    root.traverse(m => { if (m.isMesh) { const im = new THREE.InstancedMesh(m.geometry, m.material, 1); im.name = 'farm-falling'; im.castShadow = true; im.frustumCulled = false; meshes.push({ im, local: m.matrixWorld.clone() }); S.add(im) } });
    const a = Math.atan2(p.x - H.x, p.z - H.z); falling.push({ meshes, p, t: 0, axis: new THREE.Vector3(Math.cos(a), 0, -Math.sin(a)), tall: (info[model]?.hgt || 1) > 1.6 });
  }
  const Q2 = new THREE.Quaternion();
  function effects(dt) {
    for (let k = falling.length - 1; k >= 0; k--) { const f = falling[k]; f.t += dt; const L1 = f.tall ? 1 : .4, e = Math.min(1, f.t / L1), s = f.p.s * (f.tall ? 1 - Math.max(0, e - .75) * 3.6 : 1 - e);
      const m = new THREE.Matrix4().compose(V.set(f.p.x, f.tall ? 0 : -.1 * e, f.p.z), Q2.setFromAxisAngle(f.axis, f.tall ? e * e * 1.5 : Math.sin(f.t * 50) * .12).multiply(QT.setFromAxisAngle(UP, f.p.a)), SC.setScalar(Math.max(.01, s)));
      for (const { im, local } of f.meshes) { im.setMatrixAt(0, M4.multiplyMatrices(m, local)); im.instanceMatrix.needsUpdate = true } if (e >= 1) { for (const { im } of f.meshes) { S.remove(im); im.dispose() } falling.splice(k, 1) } }
    if (!bits.length && !chips.count) return;
    for (let k = bits.length - 1; k >= 0; k--) { const b = bits[k]; b.t -= dt; b.vy -= 9 * dt; b.x += b.vx * dt; b.z += b.vz * dt; b.y = Math.max(.04, b.y + b.vy * dt); b.r += dt * 8; if (b.t <= 0) bits.splice(k, 1) }
    bits.forEach((b, i) => { chips.setMatrixAt(i, new THREE.Matrix4().compose(V.set(b.x, b.y, b.z), QT.setFromAxisAngle(SC.set(.6, .5, .6).normalize(), b.r), SC.setScalar(Math.min(1, b.t * 3)))); chips.setColorAt(i, b.c) });
    chips.count = bits.length; chips.instanceMatrix.needsUpdate = true; if (chips.instanceColor) chips.instanceColor.needsUpdate = true;
  }

  // ---- the tutorial (js/story-quests.js steps farmGift … farmWater): the nearest thing this step can be done on
  const story = () => { try { const St = parent.Story, s = St?.state?.(); return s?.mode === 'active' ? St.steps[s.i] : null } catch { return null } };
  let taskT, taskAt = 0;
  function nextTask() {
    if (taskT !== undefined && performance.now() < taskAt) return taskT; taskAt = performance.now() + 600; taskT = null;
    const st = story(); if (!st?.farm || !plot) return null;
    if (!plot.visited || st.id === 'farmGift') return taskT = { kind: 'gate', x: GATE.x, z: GATE.z + 1.2, r: .5 };
    const k = st.farm, near = list => list.map(t => [Math.hypot(t.x - H.x, t.z - H.z), t]).sort((a, b) => a[0] - b[0]).find(([, t]) => standAt(t))?.[1] || null;
    const tiles = test => { const out = []; for (let i = 0; i < FN; i++) if (test(G.ground[i], G.plots[i])) out.push(tileT(i)); return out };
    const debris = () => near(tiles(g => Gd.DEBRIS[g])), grass = () => near(tiles(g => g === 'grass')) || debris(), bare = () => near(tiles((g, p) => g === 'soil' && !p)) || grass();
    return taskT = k === 'clear' ? near([...tiles(g => Gd.DEBRIS[g]), ...loose.filter(isLeft).map(looseT)]) : k === 'till' ? grass() : k === 'plant' ? bare() : near(tiles((g, p) => p && !p.dead && !p.ripe && p.w !== today())) || bare();
  }
  function guide() { const t = nextTask() || { kind: 'gate', x: GATE.x, z: GATE.z + 1.2 }; if (t.kind === 'gate') walkTo(t.x, t.z); else go(t) }

  // ---- windows: the ruin's repair, the farm's book
  const dlg = document.createElement('dialog'); dlg.id = 'farmDlg'; document.body.append(dlg);
  function ruin(k) {
    const R = Gd.REPAIR[k], c = Gd.repairCost(k);
    dlg.innerHTML = `<h2>ซาก${R.name}</h2><p>${k === 'coop' ? 'หลังคาทะลุ รังไก่ผุไปครึ่งหนึ่ง แต่เสายังแข็งแรงดี' : 'หลังคายุบลงมาทั้งแถบ เถาวัลย์ขึ้นคลุมผนัง แต่โครงไม้ยังตั้งอยู่ได้'}</p>
      <p>ใช้ ไม้ ${R.wood} · หิน ${R.stone} · ${R.coins} เหรียญ<br>มี ไม้ ${c.wood}/${R.wood} · หิน ${c.stone}/${R.stone}${c.extra ? `<br>ซื้อวัสดุที่ขาดเพิ่ม ${c.extra} เหรียญ รวมจ่าย ${c.coins} เหรียญ` : ''}<br>ซ่อมแล้ว${R.opens}</p>
      <div class="row"><button data-a="x">ไว้ทีหลัง</button><button class="yes" data-a="fix" ${c.ok ? '' : 'disabled'}>${c.ok ? 'ซ่อม' + R.name : 'เงินไม่พอ'}</button></div>`;
    dlg.onclick = e => { const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return; dlg.close(); if (a !== 'fix') return; const why = HF.act(g => Gd.repair(g, k)), s = spots.find(s => s.kind === k); if (!why) { sound('stump'); for (const d of [-1.5, 0, 1.5]) burst({ x: s.x + d, z: s.z + d }, 'wood') } toast(why || 'ซ่อม' + R.name + 'เสร็จแล้ว · ' + R.opens); changed() };
    dlg.showModal();
  }
  function manage(page) {
    const w = window.WorldState.world(), p = HF.find(w); if (!p) return;
    const keep = () => { window.WorldState.writeWorld(w); changed() };
    Gd.open(Gd.of(p), { title: p.name, page, onChange: keep, onClose: keep });
  }

  // ---- the panel while the hero is on the farm
  const css = document.createElement('style'); css.textContent = `#farmHud{position:fixed;left:14px;bottom:98px;z-index:22;width:236px;border:16px solid transparent;border-image:url(assets/ui/ivory-panel.webp) 12% fill / 16px / 0 stretch;color:#3e2a18;font:600 13px/1.5 VillageThai,system-ui,sans-serif;filter:drop-shadow(0 5px 8px #22150960)}
  #farmHud[hidden]{display:none}#farmHud h3{margin:0 0 4px;font-size:16px;color:#6a3410}#farmHud ul{list-style:none;margin:0 0 6px;padding:0}#farmHud li::before{content:'';display:inline-block;width:6px;height:6px;margin-right:7px;border:1px solid #9b722f;transform:rotate(45deg) translateY(-1px)}
  #farmHud button{width:100%;min-height:32px;margin-top:4px;font:inherit;color:#493019;background:linear-gradient(#fff3d6dd,#ead5aaa6);border:1px solid #ad874d;border-radius:5px;cursor:pointer}#farmHud button:hover,#farmHud button:focus-visible{background:#fff0c9;outline:2px solid #8d652a}
  #farmHud .fold{display:none}
  @media(max-width:820px),(max-height:560px){#farmHud{left:auto;right:8px;bottom:auto;top:108px;width:200px;max-height:calc(100dvh - 116px);box-sizing:border-box;overflow:auto;z-index:40;font-size:12px;border-width:12px;border-image-width:12px}#farmHud .fold{display:block;margin:0 0 4px}#farmHud h3{display:none}#farmHud.shut{width:104px}#farmHud.shut :is(ul,p,[data-a=book]){display:none}#farmHud button{min-height:38px}}
  #farmBar{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:22;text-align:center;font:600 13px/1.3 VillageThai,system-ui,sans-serif;color:#fff3d2;pointer-events:none}#farmBar[hidden],#farmSeeds[hidden]{display:none}
  #farmBar p{margin:0 auto 2px;width:max-content;max-width:90vw;padding:3px 26px 5px;border:10px solid transparent;border-image:url(assets/ui/va-btn.webp) 40 60 fill/6px 14px stretch;text-shadow:0 1px 2px #2a0806}
  #farmBar div{display:flex;gap:2px;pointer-events:auto}#farmBar button{all:unset;position:relative;width:70px;cursor:pointer;transition:transform .12s;filter:drop-shadow(0 3px 4px #1a0f0680) saturate(.8) brightness(.9)}#farmBar button img{display:block;width:70px;height:70px}#farmBar button .crop{position:absolute;right:5px;top:33px;width:30px;height:30px;object-fit:contain}
  #farmBar button.on{transform:translateY(-9px);filter:drop-shadow(0 0 7px #ffd978) drop-shadow(0 4px 4px #1a0f0680)}#farmBar button:hover{filter:drop-shadow(0 3px 4px #1a0f0680) brightness(1.08)}#farmBar button:focus-visible{outline:2px solid #ffe9a8;border-radius:12px}
  #farmBar kbd{position:absolute;left:10px;top:8px;font:700 12px/1 VillageThai,system-ui;color:#6a3410}#farmBar button b{position:absolute;right:11px;top:8px;font:800 13px/1 VillageThai,system-ui;color:#6a3410}#farmBar small{display:block;font-size:12px;text-shadow:0 1px 2px #000,0 0 4px #000}
  #farmSeeds{position:fixed;left:50%;bottom:150px;transform:translateX(-50%);z-index:23;width:min(640px,94vw);border:26px solid transparent;border-image:url(assets/ui/va-frame.webp) 90 fill/28px stretch;color:#3e2a18;font:600 14px/1.4 VillageThai,system-ui,sans-serif;filter:drop-shadow(0 8px 14px #1a0f0690)}#farmSeeds h3{margin:0 0 6px;text-align:center;font-size:17px;color:#6a1a12}#farmSeeds div{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:4px 12px}
  #farmSeeds button{all:unset;display:flex;gap:8px;align-items:center;cursor:pointer;padding:5px 4px;border-bottom:1px solid #b58e5088}#farmSeeds button:hover,#farmSeeds button.on{background:#fff6d8aa}#farmSeeds button:focus-visible{outline:2px solid #8d652a}#farmSeeds button:disabled{opacity:.45;cursor:default}#farmSeeds img{width:54px;height:54px;object-fit:contain}#farmSeeds small{display:block;font-weight:400;font-size:12.5px}
  #farmDlg .row{display:flex;gap:8px;justify-content:flex-end}#farmDlg button{font:inherit;font-size:14px;min-height:38px;padding:7px 14px;border-radius:8px;border:1px solid #cbd2ac70;background:#213b2de8;color:#fff0c7;cursor:pointer}#farmDlg button.yes{background:#c79a3a;color:#2d1a08}#farmDlg button:disabled{opacity:.5}`; document.head.append(css);
  const box = document.createElement('div'); box.id = 'farmHud'; box.hidden = true; box.className = matchMedia('(max-width:820px),(max-height:560px)').matches ? 'shut' : ''; document.body.append(box); let hudHtml = '';
  function hud() {
    const show = !!plot && inside(H.x, H.z) && !document.getElementById('storyBattle'); box.hidden = bar.hidden = !show; if (!show) { seeds(false); return } FK?.preload(); drawBar();
    if (!seed || !Gd.canPlant(seed)) seed = freeSeed(); const goals = HF.goals(plot), open = goals.filter(g => !g.done), c = Gd.fieldCount(G), m = window.WorldState.game().village.materials || {};
    const html = `<button class="fold" data-a="fold">งานในไร่</button><h3>${HF.NAME}</h3><ul>${open.slice(0, 3).map(g => `<li>${g.text}</li>`).join('') || '<li>ทำครบทุกอย่างแล้ว</li>'}</ul><p style="margin:0">ไม้ ${m.wood || 0} · หิน ${m.stone || 0} · ไถแล้ว ${c.soil} · ปลูก ${c.planted}</p>
      <button data-a="book">เปิดสมุดไร่</button>`;
    if (html !== hudHtml) { hudHtml = html; box.innerHTML = html }
  }
  box.addEventListener('click', e => { const a = e.target.closest('button')?.dataset.a; if (!a) return; e.target.blur(); if (a === 'fold') box.classList.toggle('shut'); else if (a === 'book') manage() });

  // ---- the tools in reach at the foot of the screen: click or 1–7 · the hand changes by itself when the tile needs another one
  const bar = document.createElement('div'); bar.id = 'farmBar'; bar.hidden = true; document.body.append(bar); const sack = document.createElement('div'); sack.id = 'farmSeeds'; sack.hidden = true; document.body.append(sack); let barHtml = '', hint = '';
  function drawBar() {
    const html = `<p>${hint || FT.thing(hand).name + ' · ' + FT.thing(hand).does}</p><div>${FT.HAND.map((k, n) => { const X = FT.thing(k), lv = FT.TOOLS[k] && FT.level(k), left = k === 'seed' ? seed ? G.seeds?.[seed] || 0 : '' : k === 'manure' ? G.fert || 0 : '';
      return `<button data-k="${k}" class="${k === hand ? 'on' : ''}" aria-label="${X.name}${lv ? ' ระดับ ' + lv : ''}"><img src="${X.img}" alt="">${k === 'seed' && seed ? `<img class="crop" src="assets/crops/${seed}-4.webp" alt="">` : ''}<kbd>${n + 1}</kbd>${left !== '' ? `<b>${left}</b>` : ''}<small>${lv ? 'ระดับ ' + lv : k === 'seed' ? seed ? Gd.CROPS[seed].name : 'เมล็ด' : X.name}</small></button>` }).join('')}</div>`;
    if (html !== barHtml) { barHtml = html; bar.innerHTML = html }
  }
  function seeds(on) {
    if (sack.hidden === !on) return; sack.hidden = !on; if (!on) return; const coins = window.WorldState.game().village.coins || 0;
    sack.innerHTML = `<h3>เมล็ดที่ปลูกได้ใน${Gd.season(today())[1]}</h3><div>${Object.entries(Gd.CROPS).filter(([k]) => Gd.canPlant(k)).map(([k, C]) => { const own = G.seeds?.[k] || 0; return `<button data-s="${k}" ${own || coins >= C.seed ? '' : 'disabled'} class="${k === seed ? 'on' : ''}"><img src="assets/crops/${k}-4.webp" alt=""><span><b>${C.name}</b><small>${own ? 'มี ' + own + ' เมล็ด' : 'เมล็ดละ ' + C.seed + ' เหรียญ'}<br>โต ${C.days} วัน · ได้ ${C.yield} · ขาย ${C.sell}${C.regrow ? '<br>เก็บซ้ำได้ทุก ' + C.regrow + ' วัน' : ''}</small></span></button>` }).join('')}</div>`;
  }
  function hold(k) { if (!FT.thing(k) || paused()) return; take(k); seeds(k === 'seed' && sack.hidden); window.Sfx?.play('ui-click'); hint = ''; drawBar() }
  bar.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { b.blur(); hold(b.dataset.k) } });
  sack.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; seed = b.dataset.s; hand = 'seed'; seeds(false); drawBar() });
  addEventListener('keydown', e => { if (bar.hidden || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input,textarea,select,dialog')) return; if (e.key === 'Escape' && !sack.hidden) { seeds(false); e.preventDefault(); e.stopImmediatePropagation(); return } const k = FT.HAND[+(/^Digit([1-7])$/.exec(e.code)?.[1] || 0) - 1]; if (k) { e.preventDefault(); hold(k) } }, true);

  // ---- pointing
  const hitBox = new THREE.Box3(), hp = new THREE.Vector3();
  function pick(px, py) {
    if (!plot) return null; const ray = rayAt(px, py), g = groundAt(px, py); if (!g || g.x < X0 - 6 || g.x > X1 + 6 || g.z < Z0 - 6 || g.z > Z1 + 6) return null; let best = null, bd = 1e9;
    const test = (t, hx, hz, h) => { hitBox.min.set(t.x - hx, 0, t.z - hz); hitBox.max.set(t.x + hx, h, t.z + hz); const q = ray.intersectBox(hitBox, hp); if (!q) return; const d = q.distanceTo(ray.origin); if (d < bd) { bd = d; best = t } };
    for (const s of spots) test(s, s.box[0], s.box[1], s.hgt * .85);
    for (const p of loose) if (isLeft(p)) test(looseT(p), p.r * .85, p.r * .85, p.hgt * .85);
    const i = tileOf(g.x, g.z); if (i >= 0) { hp.set(g.x, 0, g.z); if (hp.distanceTo(ray.origin) < bd) best = tileT(i) } return best;
  }
  // the tiles a stroke would reach from here, round the one under the pointer
  function preview(t) {
    const n = t?.kind === 'tile' ? strokeOf({ ...t, dir: dirOf(t) }) : null, rest = (n?.tiles || []).filter(j => j !== t.i); reachRings.forEach((m, k) => mark(m, rest[k] === undefined ? null : tileT(rest[k]), .1));
    const s = t ? label(t) : '', mins = t?.kind === 'loose' ? FT.looseMinutes(t.p.D) : n?.k ? (n.tiles.some(j => G.ground[j] === 'stump') ? FT.HEAVY[FT.level('axe')] : FT.STROKE) : 0; hint = s && s + (mins ? ' · ' + mins + ' นาที' : ''); if (!bar.hidden) drawBar();
  }
  const mark = (m, t, y = .1) => { m.visible = !!t; if (t) { m.position.set(t.x, y, t.z); m.scale.setScalar(t.kind === 'tile' ? 1 : Math.max(.5, t.r / (T * .47) * 1.15)) } };

  // ---- the animals of the pen (2D pictures, as every character of the town): chickens in the coop's run, the others in the paddock
  const herd = [], areaOf = k => k === 'chicken' ? [-71.4, 16.6, -67.4, 18.6] : [-48.8, 17, -41.8, 32];
  function animals(dt, t) {
    const want = plot ? G.animals || [] : []; herd.length = Math.min(herd.length, want.length);
    return want.map((a, i) => {
      const [x0, z0, x1, z1] = areaOf(a.kind), sp = () => [x0 + Math.random() * (x1 - x0), z0 + Math.random() * (z1 - z0)], h = herd[i] ||= { p: sp(), to: sp(), wait: Math.random() * 3 }; h.a = a;
      const dx = h.to[0] - h.p[0], dz = h.to[1] - h.p[1], d = Math.hypot(dx, dz); if ((h.wait -= dt) <= 0) { if (d < .1) { h.to = sp(); h.wait = 1 + Math.random() * 4 } else { const s = Math.min(d, dt * .7); h.p[0] += dx / d * s; h.p[1] += dz / d * s } }
      const uv = uvOf(h.p), p = project(uv.u, uv.v), q = project(...Object.values(uvOf(h.to))), right = q.x >= p.x, size = { chicken: 22, sheep: 38 }[a.kind] || 48;
      return { x: p.x, y: p.y, wu: uv.u, wv: uv.v, npc: uv, key: 'animal:' + i, look: a.kind + right, calm: 250, draw: g => window.VillagePaintedArt?.draw(g, a.kind, p.x, p.y, size, { flip: right }) };
    });
  }

  // ---- every frame
  let slow = 0, day = 0, hover = null;
  function update(dt) {
    effects(dt);
    if (task) { const end = goal(); if (isWalking()) { if (end && Math.hypot(end[0] - task.goal[0], end[1] - task.goal[1]) > .8) task = null } else { const t = task.t; task = null; if (Math.hypot(H.x - t.x, H.z - t.z) <= t.r + 1.6) work(t) } }
    if ((slow -= dt) > 0) return; slow = .5;
    const p = read(), now = JSON.stringify([!!p, today(), G.ground, G.plots, G.cleared, G.have, G.rows]);
    if (p && inside(H.x, H.z) && !p.visited) { HF.act((g, q) => { q.visited = true }); taskT = undefined }
    if (p && day !== today()) { day = today(); for (const m of (HF.act(g => Gd.tick(g)) || []).slice(0, 3)) toast(m); return }
    const k = story()?.farm; if (p && (k === 'plant' || k === 'water') && !paused()) { const n = HF.assist(structuredClone(G), k); if (n) { HF.act(g => HF.assist(g, k)); toast('ฮิลดาให้เมล็ดสมุนไพรเพิ่ม ' + n + ' เมล็ด') } }
    if (now !== stamp) { stamp = now; if (collide() || !reach) flood(); draw(); taskT = undefined }
    const t = nextTask(); mark(taskRing, t && t.kind !== 'gate' ? t : null, .09); hud();
  }

  // what the big button / E can do here, and the ◆ of the tutorial (js/interactables.js)
  function interact() {
    const out = []; if (!plot) return out; const t0 = nextTask(), same = (a, b) => a && b && a.kind === b.kind && a.x === b.x && a.z === b.z;
    const add = (t, quest) => { const u = uvOf([t.x, t.z]), p = project(u.u, u.v), gate = t.kind === 'gate'; out.push({ id: 'farm:' + t.kind + ':' + t.x + ',' + t.z, kind: 'farm', u: u.u, v: u.v, r: gate ? .1 : (t.r + 1.35) / 1.19, quest, label: gate ? 'ไร่หลังบ้าน' : label(t), icon: 'v2-farm', x: p.x, y: p.y, run: () => gate ? guide() : go(t) }) };
    if (t0) add(t0, true); if (!inside(H.x, H.z)) return out;
    const near = t => Math.hypot(t.x - H.x, t.z - H.z) <= t.r + 1.35 && !same(t, t0);
    for (const p of loose) if (isLeft(p)) { const t = looseT(p); if (near(t)) add(t) } for (const s of spots) if (near(s)) add(s);
    const i = tileOf(H.x, H.z); for (const j of [i, i - 1, i + 1, i - FW, i + FW]) if (i >= 0 && j >= 0 && j < FN) { const t = tileT(j); if (near(t)) add(t) }
    return out;
  }
  read(); collide(); flood(); draw();
  const api = { home: true, GATE, inside, update, interact, animals, guide, nextTask, pick, go, manage, ruin, plot: () => plot, hold, hand: () => hand, seed: k => { if (k !== undefined) { seed = k; barHtml = '' } return seed }, modal: () => dlg.open || !!document.getElementById('gdUI') || !!document.getElementById('farmBook'),
    click: (x, y) => { const t = pick(x, y); return t ? go(t) : false }, hover: (x, y) => { hover = x == null ? null : pick(x, y); mark(hoverRing, hover, .11); preview(hover); return hover ? label(hover) : '' },
    enter: () => walkTo(GATE.x, GATE.z + 1.2), tileT, looseLeft: () => loose.filter(isLeft).length,
    nearestLoose: () => { for (const p of loose.filter(isLeft).sort((a, b) => Math.hypot(a.x - H.x, a.z - H.z) - Math.hypot(b.x - H.x, b.z - H.z))) { const t = looseT(p), at = standAt(t); if (at) return { t, at } } return null } };
  return window.FarmScene = api;   // the quest code (js/story-quests.js), the menus and the tests reach the farm here
}
