// Lighter models for what stands far from the hero (25 Dec 2026). A house 34 m away is behind the lens' blur and one of its small clay edges is thinner than a dot of the screen,
// yet it cost as many triangles as the house beside the hero. A second, lighter list of triangles is made for every big model, in the browser's spare time after the town is shown
// (no files, no change to the models): corners within `cell` metres of each other (under 2 dots of the screen at that distance) become one, and triangles
// that vanish by it are left out. Leaf cards: fewer of them, grown. Five such lists,
// the lighter the farther.
// 27 Dec 2026 (user: 10 frames a second in Fernvale on a small Radeon): the lists start much nearer. Behind the hero the lens softens everything by true distance (js/town3d/clay.js coc:
// from 14 m on; a circle of 5 cm at 20 m, 11 cm at 30 m, 15 cm at 40 m since v98.1714), and a dot of the screen covers 3 to 5 cm there. Compared with the full models at 1912 x 914: no difference seen.
// Left in full (skip): shop signs, whose painted face lies so close to the board that a coarse list mixes the two.
// The plants never got a lighter list: their corners are stored as shares of the model's size, and the cells were not. What stands between the camera and the hero is in full
// where it is sharp; a roof or a crown so near the camera that the lens blurs it (more than `front` metres before the hero) is drawn lighter too.
//   const FAR = farModels(THREE, S, { skip: name => … });   FAR.update(camera, metres from the camera to the hero, from, { front, least })   FAR.near() = everything in full (pictures of the town map)
const LEVELS = [{ cell: .06, keep: .7, plus: -4 }, { cell: .10, keep: .5, plus: 3 }, { cell: .17, keep: .32, plus: 14 }, { cell: .28, keep: .2, plus: 34 }, { cell: .42, keep: .12, plus: 62 }], MIN = 260, PLANT = .5;   // plus: metres from the line given to update()
const unit = a => a.normalized ? { Int16Array: 32767, Uint16Array: 65535, Int8Array: 127, Uint8Array: 255 }[(a.isInterleavedBufferAttribute ? a.data.array : a.array).constructor.name] || 1 : 1;   // what the stored number 1.0 is
const reader = a => a.isInterleavedBufferAttribute ? [a.data.array, a.data.stride, a.offset] : [a.array, a.itemSize, 0];

// which separate piece (a pane, a bar, a tile) every corner belongs to: corners at the same place or in one triangle are one piece
const PIECES = new WeakMap();
export function pieces(P, ps, po, n, ix) {
  let up = PIECES.get(ix); if (up) return up;
  up = new Int32Array(n); for (let i = 0; i < n; i++) up[i] = i;
  const top = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i }, join = (a, b) => { a = top(a); b = top(b); if (a !== b) up[a > b ? a : b] = a > b ? b : a };
  const size = 1 << Math.ceil(Math.log2(n * 2)), T = new Int32Array(size).fill(-1), F = new Float32Array(3), I = new Int32Array(F.buffer);
  for (let i = 0; i < n; i++) {
    const k = i * ps + po; F[0] = P[k]; F[1] = P[k + 1]; F[2] = P[k + 2]; let h = Math.imul(I[0], 73856093) ^ Math.imul(I[1], 19349663) ^ Math.imul(I[2], 83492791); h = (h ^ h >>> 15) >>> 0 & size - 1;
    for (; ; h = h + 1 & size - 1) { const j = T[h]; if (j < 0) { T[h] = i; break } const q = j * ps + po; if (P[q] === P[k] && P[q + 1] === P[k + 1] && P[q + 2] === P[k + 2]) { join(i, j); break } }
  }
  for (let k = 0; k < ix.length; k += 3) { join(ix[k], ix[k + 1]); join(ix[k], ix[k + 2]) }
  for (let i = 0; i < n; i++) up[i] = top(i);
  PIECES.set(ix, up); return up;
}

export function merged(THREE, geo, cell, ix = geo.index?.array) {
  const [P, ps, po] = reader(geo.attributes.position), n = geo.attributes.position.count; if (!ix) return null;
  const nor = geo.attributes.normal, [N, ns, no] = nor ? reader(nor) : [], size = 1 << Math.ceil(Math.log2(n * 2)), T = new Int32Array(size).fill(-1), box = new Int32Array(n), rep = new Int32Array(n), K = new Int32Array(n * 3);
  const of = pieces(P, ps, po, n, ix);
  const T2 = new Int32Array(size).fill(-1), side = new Uint8Array(n); let boxes = 0;
  const facing = i => { if (!N) return 0; const a = N[i * ns + no], b = N[i * ns + no + 1], c = N[i * ns + no + 2], A = Math.abs(a), B = Math.abs(b), C = Math.abs(c); return A > B && A > C ? (a > 0 ? 1 : 2) : B > C ? (b > 0 ? 3 : 4) : c > 0 ? 5 : 6 };
  for (let i = 0; i < n; i++) {
    const x = Math.round(P[i * ps + po] / cell[0]), y = Math.round(P[i * ps + po + 1] / cell[1]), z = Math.round(P[i * ps + po + 2] / cell[2]); K[i * 3] = x; K[i * 3 + 1] = y; K[i * 3 + 2] = z;
    let h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) >>> 0 & size - 1;
    for (; ; h = h + 1 & size - 1) { const j = T[h]; if (j < 0) { T[h] = i; box[i] = boxes++; break } if (K[j * 3] === x && K[j * 3 + 1] === y && K[j * 3 + 2] === z) { box[i] = box[j]; break } }
    const s = side[i] = facing(i), k = box[i] * 7 + s; h = (Math.imul(k, 2654435761) ^ Math.imul(of[i], 40503)) >>> 0 & size - 1;   // a corner keeps one point per side it faces: its light stays right · and per piece (v98.1714): a window pane that borrowed a corner of its frame broke into splinters
    for (; ; h = h + 1 & size - 1) { const j = T2[h]; if (j < 0) { T2[h] = rep[i] = i; break } if (box[j] === box[i] && side[j] === s && of[j] === of[i]) { rep[i] = j; break } }
  }
  const out = new ix.constructor(ix.length); let m = 0;
  for (let k = 0; k < ix.length; k += 3) { const a = ix[k], b = ix[k + 1], c = ix[k + 2]; if (box[a] === box[b] || box[b] === box[c] || box[a] === box[c]) continue; out[m++] = rep[a]; out[m++] = rep[b]; out[m++] = rep[c] }
  return out.slice(0, m);
}
/** leaf cards (scene.js cardFade): four corners each, laid out in the shader from aCenter + aCorner */
function fewerCards(THREE, geo, KEEP, cell) {
  const A = geo.attributes, C = A.aCenter.array, card = A.aCard.array, ix = geo.index.array, cor = A.aCorner.array.slice(), grow = 1 / Math.sqrt(KEEP), out = [], wood = [];
  // sprigs of a conifer and fallen leaves keep the shape they were built with (scene.js): fewer of them too since v98.1719 (a pine 100 m away had all its 7,000 triangles), grown about their middles
  const FIXED = Math.pow(KEEP, .7), wide = 1 / Math.sqrt(FIXED), at = A.position, P = new Float32Array(at.count * 3); let fixed = false;
  for (let i = 0; i < at.count; i++) { const k = card[i] === 1 ? wide : 1, x = C[i * 3], y = C[i * 3 + 1], z = C[i * 3 + 2]; if (k > 1) fixed = true; P[i * 3] = k > 1 ? x + (at.getX(i) - x) * k : at.getX(i); P[i * 3 + 1] = k > 1 ? y + (at.getY(i) - y) * k : at.getY(i); P[i * 3 + 2] = k > 1 ? z + (at.getZ(i) - z) * k : at.getZ(i) }
  const keep = v => { const h = Math.sin(C[v * 3] * 91.7 + C[v * 3 + 1] * 47.3 + C[v * 3 + 2] * 13.1) * 43758.5453; return h - Math.floor(h) < (card[v] < 1.5 ? FIXED : KEEP) };
  for (let k = 0; k < ix.length; k += 3) { const to = !card[ix[k]] ? wood : keep(ix[k]) ? out : null; to?.push(ix[k], ix[k + 1], ix[k + 2]) }
  for (const i of merged(THREE, geo, cell, new ix.constructor(wood))) out.push(i);   // trunk and branches
  for (let i = 0; i < cor.length; i++) cor[i] *= grow;
  return { index: new ix.constructor(out), aCorner: new THREE.BufferAttribute(cor, 2), position: fixed ? new THREE.BufferAttribute(P, 3) : null };
}
export function lighter(THREE, geo, scale, L, material = '') {
  const n = geo.index?.count / 3 || 0; if (n < MIN) return null; let index, more = {};
  const thin = /flora/.test(material) ? PLANT : 1, q = unit(geo.attributes.position), cell = scale.map(s => L.cell * thin * q / (s || 1));   // petals and blades are thin: finer cells
  if (geo.attributes.aCard) { const r = fewerCards(THREE, geo, L.keep, cell); index = r.index; more.aCorner = r.aCorner; if (r.position) more.position = r.position } else index = merged(THREE, geo, cell);
  if (!index || index.length / 3 > n * .8) return null;
  const g = new THREE.BufferGeometry(); for (const k in geo.attributes) g.setAttribute(k, more[k] || geo.attributes[k]); g.setIndex(new THREE.BufferAttribute(index, 1)); g.boundingBox = geo.boundingBox; g.boundingSphere = geo.boundingSphere; g.name = geo.name; g.userData = geo.userData; return g;
}

// 27 Dec 2026 (v98.1719 · user: 17 pictures a second on a small Radeon, and the lowest quality step looked coarse). That card's time follows the number of triangles, not the number of dots:
// a frame had about 4 million triangles for 0.7 million dots. Solid models (houses, fences, props) now get lists made by meshoptimizer (js/vendor/meshopt_simplifier.js, MIT), which takes away
// corners where the surface hardly changes: ERR = how far (metres) the lighter surface may lie from the full one. Every model uses the lightest list whose error stays under `tol` dots of
// the picture where it stands (more behind the lens' blur), so also the houses beside the hero. Made in workers; without workers the old lists above are used.
export const ERR = [.012, .024, .034, .048, .09, .18];
const SHADE = .048;   // the shadow map has a dot every 4 cm: its models may be this far off

export function farModels(THREE, S, { skip = () => false, meshes = false, flat = null, few = null } = {}) {   // flat: names of merged meshes without a list of triangles (paving) that take part too · few: names of scattered small things (pebbles), fewer of them where the lens blurs
  const small = [], list = [], light = new Map(), fine = new Set(), M = new THREE.Matrix4(), V = new THREE.Vector3(), stats = { made: 0, todo: 0, saved: 0 }; S.updateMatrixWorld(true);
  S.traverse(o => {
    if (few?.test(o.name) && o.isInstancedMesh) { if (!o.boundingSphere) o.computeBoundingSphere(); small.push({ o, n: o.count, b: o.boundingSphere.clone().applyMatrix4(o.matrixWorld) }); return }
    const lone = !!flat?.test(o.name) && o.isMesh && !o.isInstancedMesh; if (lone && !o.geometry.index && !skip(o.name)) { const n = o.geometry.attributes.position.count, ix = new (n > 65535 ? Uint32Array : Uint16Array)(n); for (let i = 0; i < n; i++) ix[i] = i; o.geometry.setIndex(new THREE.BufferAttribute(ix, 1)) }
    if (!(o.isInstancedMesh ? o.count : (meshes || lone) && o.isMesh) || !o.geometry.index || skip(o.name) || Array.isArray(o.material)) return;
    if (o.isInstancedMesh && !o.boundingSphere) o.computeBoundingSphere(); if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
    const b = (o.isInstancedMesh ? o.boundingSphere : o.geometry.boundingSphere).clone().applyMatrix4(o.matrixWorld); if (b.radius >= 40) return;
    const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); const box = new THREE.Box3(), one = new THREE.Box3();
    for (let i = 0; i < (o.isInstancedMesh ? o.count : 1); i++) { if (o.isInstancedMesh) { o.getMatrixAt(i, M); M.premultiply(o.matrixWorld) } else M.copy(o.matrixWorld); box.union(one.copy(g.boundingBox).applyMatrix4(M)) }
    list.push({ o, full: g, b, box, at: 0, solid: !g.attributes.aCard, sort: o.renderOrder === 0 && !o.material.transparent });
  });
  const scaleOf = e => { if (e.o.isInstancedMesh) { e.o.getMatrixAt(0, M); M.premultiply(e.o.matrixWorld) } else M.copy(e.o.matrixWorld); return [0, 1, 2].map(c => V.setFromMatrixColumn(M, c).length()) };
  const all = [...new Set(list.map(e => e.full))].map(g => { const e = list.find(q => q.full === g); return { g, s: scaleOf(e), l: null, name: e.o.material.name, solid: e.solid, n: g.index.count / 3 } }).filter(j => j.n >= MIN);
  const away = all.filter(j => j.solid), todo = all.filter(j => !j.solid); stats.todo = all.length;
  const keep = (g, l) => { if (!l.some(Boolean)) return; let last = g; for (let i = 0; i < l.length; i++) last = l[i] ||= last; light.set(g, l); stats.saved += (g.index.count - l[1].index.count) / 3 };
  const idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 1500 }) : f => setTimeout(() => f({ timeRemaining: () => 8 }), 60);
  // v98.1656 · one list at a time (a big house's three together held the page up)
  const work = d => { do { const j = todo[0]; if (!j) return; const l = j.l ||= []; try { l.push(lighter(THREE, j.g, j.s, LEVELS[l.length], j.name)); if (l.length < LEVELS.length) continue; todo.shift(); keep(j.g, l) } catch (e) { if (todo[0] === j) todo.shift(); console.warn('[far models]', e) } stats.made++ } while (d.timeRemaining() > 6); if (todo.length) idle(work) };
  /* the solid models, away from the page */
  const crew = []; let out = 0, rest = null; const settled = new Promise(r => rest = r);
  const none = why => { if (why) console.warn('[far models] without workers:', why); for (const w of crew) w.terminate(); crew.length = 0; const left = all.filter(j => j.solid && !j.done); if (left.length) { for (const j of left) { j.done = true } todo.push(...left); idle(work) } rest() };
  const plain = a => { const src = a.isInterleavedBufferAttribute ? a.data.array : a.array; return { a: src, w: a.isInterleavedBufferAttribute ? a.data.stride : a.itemSize, o: a.offset || 0, q: unit(a) } };
  function feed(w) {
    const j = away.shift(); if (!j) { w.terminate(); crew.splice(crew.indexOf(w), 1); if (!crew.length) rest(); return }
    const A = j.g.attributes; w.job = j; out++; w.postMessage({ ix: j.g.index.array, n: A.position.count, s: j.s, p: plain(A.position), nor: A.normal && plain(A.normal), uv: A.uv && plain(A.uv), col: A.color && plain(A.color), err: ERR, flora: /flora/.test(j.name) });
  }
  function got(w, { lists, error }) {
    const j = w.job; w.job = null; out--; if (error) { none(error); return } j.done = true; stats.made++;
    const wide = j.g.index.array.constructor, l = []; let n = j.g.index.count;
    for (const ix of lists) { if (!ix || ix.length > n * .9) { l.push(null); continue } n = ix.length; const g = new THREE.BufferGeometry(); for (const k in j.g.attributes) g.setAttribute(k, j.g.attributes[k]); g.setIndex(new THREE.BufferAttribute(wide === Uint32Array ? ix : new wide(ix), 1)); g.boundingBox = j.g.boundingBox; g.boundingSphere = j.g.boundingSphere; g.name = j.g.name; g.userData = j.g.userData; l.push(g) }
    fine.add(j.g); keep(j.g, l); feed(w);
  }
  function hire() {
    if (!away.length) { rest(); return }
    try { for (let i = Math.max(1, Math.min(2, (navigator.hardwareConcurrency || 2) >> 1)); i--;) { const w = new Worker(new URL('./lod-worker.js', import.meta.url), { type: 'module' }); w.onerror = e => none(e.message || 'worker'); w.onmessage = e => got(w, e.data); crew.push(w) } for (const w of [...crew]) feed(w) } catch (e) { none(e.message) }
  }
  let next = 0; const put = (e, at) => { e.at = at; e.o.geometry = at ? light.get(e.full)[at - 1] : e.full };   // at: 0 = in full
  const shade = Math.max(1, ERR.findIndex(x => x >= SHADE) + 1), by = new Map(list.map(e => [e.o, e]));
  return {
    list, stats, /** p = where the camera stands: what weighs most near it is made first */ start(p) { idle(work); if (p) for (const j of away) j.w = list.reduce((n, e) => e.full === j.g ? Math.max(n, j.n * (e.o.count || 1) / (20 + e.box.distanceToPoint(p)) ** 2) : n, 0); away.sort((a, b) => (b.w || 0) - (a.w || 0)); hire() }, /** everything ready now (tests, pictures) */ async finish() { if (!crew.length && away.length) hire(); while (todo.length) work({ timeRemaining: () => 0 }); await settled; while (todo.length) work({ timeRemaining: () => 0 }) },
    /** the geometry that throws o's shadow (js/town3d/still-shadow.js), or null: its own */
    shade(o) { const e = by.get(o), l = e?.solid && light.get(e.full); if (!l || !fine.has(e.full)) return null; const s = l[shade - 1]; return s.index.count < e.o.geometry.index.count ? s : null },
    /** base = metres from the camera to the hero · least: the lightest quality step draws no plant heavier than this list (0 = in full)
        tol = dots a solid model may be off · ppm = dots of the picture per metre at the hero · blur = [widest circle (m), metres that stay sharp, growth] behind the hero */
    update(C, base, from, { front = 1e9, least = 0, tol = .7, ppm = 60, blur = null } = {}) {
      const t = performance.now(); if (t < next) return; next = t + 250; const p = C.position;
      for (const f of small) { const d = f.b.distanceToPoint(p) - base; f.o.count = Math.ceil(f.n * (d > from + 30 ? .25 : d > from + 8 ? .5 : 1)) }
      for (const e of list) {
        const c = e.b.center, d = Math.hypot(c.x - p.x, c.y - p.y, c.z - p.z) - e.b.radius - base; if (e.sort) e.o.renderOrder = -2000 + d;   // the nearest first: what a house hides is not painted under it
        const l = light.get(e.full); if (!l) continue; let at = 0;
        if (fine.has(e.full)) {
          const near = e.box.distanceToPoint(p), far = near - base, close = Math.min(1, Math.max(0, (-far - e.b.radius * 1.4 - front) / 5));   // close: all of it stands before the ground at the bottom of the screen, where the lens blurs it
          const soft = far > 0 ? blur ? blur[0] * (1 - Math.exp(-Math.max(far - blur[1], 0) * blur[2])) : 0 : .3 * close * close * (3 - 2 * close), may = (tol + soft * ppm * .35) * Math.max(2, near + e.b.radius * .3) / (ppm * base);   // metres
          for (const [i, x] of ERR.entries()) if (x <= may * (e.at > i ? 1.12 : 1)) at = i + 1;
        } else {
          for (const [i, L] of LEVELS.entries()) if (d > from + L.plus - (e.at > i ? 3 : 0)) at = i + 1;
          if (!at) { const m = -(d + e.b.radius * 1.7) - front + (e.at ? 1 : 0); at = m > 4 ? 2 : m > 2 ? 1 : 0 } if (at < least) at = least;
        }
        if (at !== e.at) put(e, at);
      }
    },
    near() { next = 0; for (const f of small) f.o.count = f.n; for (const e of list) if (e.at) put(e, 0) },
  };
}
