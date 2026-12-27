// Lighter models for what stands far from the hero (25 Dec 2026). A house 34 m away is behind the lens' blur and one of its small clay edges is thinner than a dot of the screen,
// yet it cost as many triangles as the house beside the hero. A second, lighter list of triangles is made for every big model, in the browser's spare time after the town is shown
// (no files, no change to the models): corners within `cell` metres of each other (under 2 dots of the screen at that distance) become one, and triangles
// that vanish by it are left out. Leaf cards: fewer of them, grown. Four such lists,
// the lighter the farther.
// 27 Dec 2026 (user: 10 frames a second in Fernvale on a small Radeon): the lists start much nearer. Behind the hero the lens softens everything by true distance (js/town3d/clay.js coc:
// from 14 m on; a circle of 5 cm at 20 m, 11 cm at 30 m, 15 cm at 40 m since v98.1714), and a dot of the screen covers 3 to 5 cm there. Compared with the full models at 1912 x 914: no difference seen.
// Left in full (skip): shop signs, whose painted face lies so close to the board that a coarse list mixes the two.
// The plants never got a lighter list: their corners are stored as shares of the model's size, and the cells were not. What stands between the camera and the hero is in full
// where it is sharp; a roof or a crown so near the camera that the lens blurs it (more than `front` metres before the hero) is drawn lighter too.
//   const FAR = farModels(THREE, S, { skip: name => … });   FAR.update(camera, metres from the camera to the hero, from, { front, least })   FAR.near() = everything in full (pictures of the town map)
const LEVELS = [{ cell: .06, keep: .7, plus: -4 }, { cell: .10, keep: .5, plus: 3 }, { cell: .17, keep: .32, plus: 14 }, { cell: .28, keep: .2, plus: 34 }], MIN = 260, PLANT = .5;   // plus: metres from the line given to update()
const unit = a => a.normalized ? { Int16Array: 32767, Uint16Array: 65535, Int8Array: 127, Uint8Array: 255 }[(a.isInterleavedBufferAttribute ? a.data.array : a.array).constructor.name] || 1 : 1;   // what the stored number 1.0 is
const reader = a => a.isInterleavedBufferAttribute ? [a.data.array, a.data.stride, a.offset] : [a.array, a.itemSize, 0];

// which separate piece (a pane, a bar, a tile) every corner belongs to: corners at the same place or in one triangle are one piece
const PIECES = new WeakMap();
function pieces(P, ps, po, n, ix) {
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
  const keep = v => { const h = Math.sin(C[v * 3] * 91.7 + C[v * 3 + 1] * 47.3 + C[v * 3 + 2] * 13.1) * 43758.5453; return h - Math.floor(h) < KEEP };
  for (let k = 0; k < ix.length; k += 3) { const to = !card[ix[k]] ? wood : card[ix[k]] < 1.5 || keep(ix[k]) ? out : null; to?.push(ix[k], ix[k + 1], ix[k + 2]) }
  for (const i of merged(THREE, geo, cell, new ix.constructor(wood))) out.push(i);   // trunk and branches
  for (let i = 0; i < cor.length; i++) cor[i] *= grow;
  return { index: new ix.constructor(out), aCorner: new THREE.BufferAttribute(cor, 2) };
}
export function lighter(THREE, geo, scale, L, material = '') {
  const n = geo.index?.count / 3 || 0; if (n < MIN) return null; let index, more = {};
  const thin = /flora/.test(material) ? PLANT : 1, q = unit(geo.attributes.position), cell = scale.map(s => L.cell * thin * q / (s || 1));   // petals and blades are thin: finer cells
  if (geo.attributes.aCard) { const r = fewerCards(THREE, geo, L.keep, cell); index = r.index; more.aCorner = r.aCorner } else index = merged(THREE, geo, cell);
  if (!index || index.length / 3 > n * .8) return null;
  const g = new THREE.BufferGeometry(); for (const k in geo.attributes) g.setAttribute(k, more[k] || geo.attributes[k]); g.setIndex(new THREE.BufferAttribute(index, 1)); g.boundingBox = geo.boundingBox; g.boundingSphere = geo.boundingSphere; g.name = geo.name; g.userData = geo.userData; return g;
}

export function farModels(THREE, S, { skip = () => false } = {}) {
  const list = [], light = new Map(), M = new THREE.Matrix4(), V = new THREE.Vector3(), stats = { made: 0, todo: 0, saved: 0 };
  S.traverse(o => { if (o.isInstancedMesh && o.geometry.index && o.count && !skip(o.name) && !Array.isArray(o.material)) { if (!o.boundingSphere) o.computeBoundingSphere(); const b = o.boundingSphere; if (b.radius < 40) list.push({ o, full: o.geometry, b, at: 0 }) } });
  const todo = [...new Set(list.map(e => e.full))].map(g => { const e = list.find(q => q.full === g); e.o.getMatrixAt(0, M); const s = [0, 1, 2].map(c => V.setFromMatrixColumn(M, c).length()); return [g, s, null, e.o.material.name] }); stats.todo = todo.length;
  const idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 1500 }) : f => setTimeout(() => f({ timeRemaining: () => 8 }), 60);
  // v98.1656 · one list at a time (a big house's three together held the page up)
  const work = d => { do { const j = todo[0]; if (!j) return; let l = j[2] ||= []; try { l.push(lighter(THREE, j[0], j[1], LEVELS[l.length], j[3])); if (l.length < LEVELS.length) continue; todo.shift(); if (l.some(Boolean)) { let last = j[0]; for (let i = 0; i < l.length; i++) last = l[i] ||= last; light.set(j[0], l); stats.saved += (j[0].index.count - l[1].index.count) / 3 } } catch (e) { if (todo[0] === j) todo.shift(); console.warn('[far models]', e) } stats.made++ } while (d.timeRemaining() > 6); if (todo.length) idle(work) };
  let next = 0; const put = (e, at) => { e.at = at; e.o.geometry = at ? light.get(e.full)[at - 1] : e.full };   // at: 0 = in full
  return {
    list, stats, start() { idle(work) }, finish() { while (todo.length) work({ timeRemaining: () => 0 }) },
    /** least: the lightest quality step draws nothing heavier than this list (0 = in full) */
    update(C, base, from, { front = 1e9, least = 0 } = {}) { const t = performance.now(); if (t < next) return; next = t + 250; for (const e of list) { if (!light.has(e.full)) continue; const p = C.position, c = e.b.center, d = Math.hypot(c.x - p.x, c.y - p.y, c.z - p.z) - e.b.radius - base; let at = 0; for (const [i, L] of LEVELS.entries()) if (d > from + L.plus - (e.at > i ? 3 : 0)) at = i + 1; if (!at) { const m = -(d + e.b.radius * 1.7) - front + (e.at ? 1 : 0); at = m > 4 ? 2 : m > 2 ? 1 : 0 } if (at < least) at = least; if (at !== e.at) put(e, at) } },
    near() { next = 0; for (const e of list) if (e.at) put(e, 0) },
  };
}
