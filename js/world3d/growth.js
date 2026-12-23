// World map in the R20 look (test): trees, stones, grass and the two small towns.
import { thinFoliage } from '../town3d/scene.js';
import { clayMaterial } from '../town3d/clay-sculpt.js';
import { hash, noise, hexXZ, smooth } from './ground.js';

const TREES = { 'tree-oak': 11.3, 'tree-round': 9.2, 'tree-round-b': 9.6, 'tree-birch': 11.9, 'tree-pine': 11.1, 'tree-pine-b': 10.6 };
export const TOWN = {
  // model, x, z, turn, size · positions from the middle of the town, kept off the road
  home: [['building-fernvale-mill-granary', 5.4, -3.6, -.5, .30], ['building-villager-2', -3.4, -2.9, .7, .33], ['building-villager-3', 3.9, 1.5, -.9, .32], ['building-villager-7', -4.0, 1.4, 1.1, .33], ['building-log-hut', -6.6, -1.0, .8, .32], ['building-villager-2', 6.9, .4, -1.2, .30], ['building-villager-7', 2.9, -5.6, -.3, .30], ['street-well', 1.35, -.9, 0, .34], ['street-hay-bales', 5.3, 3.4, .5, .36], ['street-cart', -2.2, 3.1, 1.9, .36], ['street-woodpile', -5.6, 2.9, .3, .36], ['street-signpost', 1.2, 4.2, -.3, .5]],
  thornwatch: [['guild-v1', -.4, -4.2, .15, .27], ['building-log-hut', -4.6, -1.7, .9, .34], ['building-log-hut', 4.3, -1.9, -.9, .34], ['building-villager-7', 4.5, 2.1, -1.2, .31], ['building-log-hut', -4.7, 2.2, 1.3, .32], ['war-banner', -1.7, -.9, .2, .5], ['war-banner', 1.7, -.9, -.2, .5], ['war-archery-target', 2.6, 3.7, -.6, .45], ['war-training-dummy', 1.6, 4.1, -.2, .45], ['hero-weapon-rack', 2.4, -.4, -1, .45], ['street-woodpile', -3.1, 4.0, .4, .38], ['street-signpost', -1.3, 4.6, .3, .5]],
};
export const MODELS_USED = [...Object.keys(TREES), 'farm-boulder', 'farm-rocks', 'plant-bush', ...new Set(Object.values(TOWN).flat().map(p => p[0]))];

export function plant(THREE, S, { G, tiles, MODELS, towns }) {
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), V2 = new THREE.Vector3();
  const parts = n => { const o = []; MODELS[n]?.updateMatrixWorld(true); MODELS[n]?.traverse(m => { if (m.isMesh) o.push(m) }); return o };
  const free = (x, z, r) => towns.every(t => Math.hypot(x - t.x, z - t.z) > t.r + r) && G.roadAt(x, z) > .72 + r * .4 && G.mask.water(x, z) < .3;
  // ---- places
  const put = new Map(), add = (n, x, z, a, s) => (put.get(n) || put.set(n, []).get(n)).push({ x, y: G.heightAt(x, z) - .05, z, a, s });
  const { T } = tiles;
  for (let r = T.r0; r < T.r0 + T.h; r++) for (let c = T.c0; c < T.c0 + T.w; c++) {
    const t = tiles.at(c, r), [hx, hz] = hexXZ(c, r), wood = t.biome === 'forest', edge = wood && tiles.near(c, r).some(n => n.biome !== 'forest');
    const high = G.heightAt(hx, hz), cold = smooth(-8, -34, hz) + smooth(1.8, 4, high) + (noise(hx * .09, hz * .09, 7) - .5) * 1.1;
    const n = wood ? edge ? 3 : 4 : t.biome === 'grass' ? hash(c, r, 1) < .10 ? 1 : 0 : t.biome === 'hills' || t.biome === 'highland' ? hash(c, r, 1) < .5 ? 1 : 0 : t.biome === 'swamp' ? hash(c, r, 1) < .25 ? 1 : 0 : 0;
    for (let k = 0; k < n; k++) {
      const a = (k + hash(c, r, k + 10) * .7) / n * 6.283, d = .55 + hash(c, r, k + 20) * .45, x = hx + Math.cos(a) * d, z = hz + Math.sin(a) * d * .92; if (!free(x, z, .5) || G.slopeAt(x, z) > .85) continue;
      const q = hash(c, r, k + 30), kind = cold > .75 || t.biome === 'highland' ? q < .55 ? 'tree-pine' : 'tree-pine-b' : cold > .3 && q < .45 ? 'tree-pine-b' : q < .4 ? 'tree-oak' : q < .62 ? 'tree-round' : q < .84 ? 'tree-round-b' : 'tree-birch';
      add(kind, x, z, hash(c, r, k + 40) * 6.283, (1.95 + hash(c, r, k + 50) * .95) / TREES[kind]);
    }
    if (hash(c, r, 60) < (t.biome === 'hills' ? .5 : t.biome === 'highland' || t.biome === 'mountain' ? .7 : .07)) { const x = hx + hash(c, r, 61) * 1.4 - .7, z = hz + hash(c, r, 62) * 1.4 - .7; if (free(x, z, .2)) add(hash(c, r, 63) < .5 ? 'farm-boulder' : 'farm-rocks', x, z, hash(c, r, 64) * 6.28, .30 + hash(c, r, 65) * .35) }
    if (wood || hash(c, r, 70) < .08) for (let k = 0; k < (edge ? 2 : 1); k++) { const x = hx + hash(c, r, 71 + k) * 1.8 - .9, z = hz + hash(c, r, 75 + k) * 1.6 - .8; if (free(x, z, .1)) add('plant-bush', x, z, hash(c, r, 79 + k) * 6.28, .24 + hash(c, r, 83 + k) * .16) }
  }
  // ---- drawn from three copies of each tree: near, middle, far
  const LOD = [], KEEP = [.5, .28, .13];
  for (const [n, list] of put) {
    const tree = n in TREES, levels = tree ? KEEP : [1], dim = tree ? 1.8 : .8;
    LOD.push({ list, dim, tree, levels: levels.map(k => parts(n).map(p => {
      let g = p.geometry; if (k < 1) { g = g.clone(); g.userData = {}; if (p.material.name.includes('foliage')) { thinFoliage(g, k); const c = g.attributes.aCorner, f = 1 / Math.sqrt(k) * .86; if (c) for (let i = 0; i < c.array.length; i++) c.array[i] *= f } }
      const m = new THREE.InstancedMesh(g, p.material, list.length); m.count = 0; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.name = n; m.userData.base = p.matrixWorld.clone(); S.add(m); return m })) });
    for (const o of list) o.m = new THREE.Matrix4().compose(V.set(o.x, o.y, o.z), Q.setFromEuler(E.set(0, o.a, 0)), V2.set(o.s, o.s, o.s));
  }
  const FR = new THREE.Frustum(), PM = new THREE.Matrix4(), BS = new THREE.Sphere();
  /** choose what the camera sees; near = distance of the finest copy */
  function look(C, at, wide) {
    FR.setFromProjectionMatrix(PM.multiplyMatrices(C.projectionMatrix, C.matrixWorldInverse)); let shown = 0;
    for (const L of LOD) { const N = L.levels.map(() => 0);
      for (const o of L.list) { BS.center.set(o.x, o.y + 1, o.z); BS.radius = L.dim + 1.6; if (!FR.intersectsSphere(BS)) continue; const d = C.position.distanceTo(BS.center); if (!L.tree && d > 75) continue;
        const k = L.tree ? wide ? d < 40 ? 1 : 2 : d < 27 ? 0 : d < 42 ? 1 : 2 : 0, i = N[k]++; shown++; for (const m of L.levels[k]) m.setMatrixAt(i, M4.multiplyMatrices(o.m, m.userData.base)) }
      L.levels.forEach((ms, k) => { for (const m of ms) { m.count = N[k]; m.castShadow = k < 2 || wide; m.visible = N[k] > 0; m.instanceMatrix.needsUpdate = true } }) }
    return shown;
  }
  // ---- the towns
  for (const t of towns) { const by = new Map(); for (const [n, x, z, a, s] of TOWN[t.id]) (by.get(n) || by.set(n, []).get(n)).push([x + t.x, z + t.z, a, s]);
    for (const [n, l] of by) for (const p of parts(n)) { const m = new THREE.InstancedMesh(p.geometry, p.material, l.length); l.forEach(([x, z, a, s], i) => m.setMatrixAt(i, M4.compose(V.set(x, G.heightAt(x, z) - .02, z), Q.setFromEuler(E.set(0, a, 0)), V2.set(s, s, s)).multiply(p.matrixWorld))); m.castShadow = m.receiveShadow = true; m.name = n; m.computeBoundingSphere(); S.add(m) } }
  // ---- small clay pieces: blades, flowers, pebbles, in squares made when the hero comes near
  const clay = clayMaterial(THREE, { roughness: .72 }), CELL = 8, cells = new Map();
  const paint = (g, r, gg, b) => { const n = g.attributes.position.count, c = new Float32Array(n * 3), P = g.attributes.position; g.computeBoundingBox(); const y0 = g.boundingBox.min.y, y1 = g.boundingBox.max.y; for (let i = 0; i < n; i++) { const k = .55 + .6 * (P.getY(i) - y0) / (y1 - y0); c.set([r * k, gg * k, b * k], i * 3) } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g };
  const join = L => { const P = [], N = [], C = [], I = []; for (const g of L) { const o = P.length / 3; P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); C.push(...g.attributes.color.array); for (const i of g.index ? g.index.array : [...Array(g.attributes.position.count).keys()]) I.push(i + o) } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g };
  const blade = (a, l, h) => paint(new THREE.ConeGeometry(.032, h, 4, 1).translate(0, h / 2, 0).rotateX(l).rotateY(a).translate(Math.sin(a) * .035, 0, Math.cos(a) * .035), 1, 1, 1);
  const tuft = join([0, 1, 2, 3, 4].map(i => blade(i * 1.31, .22 + (i % 3) * .14, .17 + (i * 7 % 5) * .022)));
  const flower = join([paint(new THREE.CylinderGeometry(.009, .012, .17, 4).translate(0, .085, 0), .16, .26, .07), ...[0, 1, 2, 3, 4].map(i => paint(new THREE.SphereGeometry(.032, 5, 4).scale(1, .5, 1).translate(Math.sin(i * 1.257) * .04, .18, Math.cos(i * 1.257) * .04), 1, 1, 1)), paint(new THREE.SphereGeometry(.022, 5, 4).translate(0, .195, 0), .85, .55, .1)]);
  const pebble = paint(new THREE.IcosahedronGeometry(.09, 1).scale(1, .62, .85), 1, 1, 1), COL = new THREE.Color();
  function cell(i, j) {
    const L = [[tuft, []], [flower, []], [pebble, []]], g = new THREE.Group();
    for (let k = 0; k < 520; k++) { const x = (i + hash(i, j, k * 4 + 1)) * CELL, z = (j + hash(i, j, k * 4 + 2)) * CELL, q = hash(i, j, k * 4 + 3), rd = G.roadAt(x, z), w = G.mask.water(x, z); if (w > .4) continue;
      const patch = noise(x * .55, z * .55, 31), slope = G.slopeAt(x, z), a = q * 97 % 6.283, near = towns.some(t => Math.hypot(x - t.x, z - t.z) < t.r * .8);
      if ((rd > .42 && rd < .62 && q < .5) || (w > .18 && q < .3) || (rd < .42 && q < .025)) { L[2][1].push([x, z, a, .45 + q * 1.5, COL.setRGB(.36, .32, .26).multiplyScalar(.7 + hash(i, j, k + 900) * .7).getHex()]); continue }
      if (rd < .55 || slope > .7 || G.heightAt(x, z) > 7.5 || w > .26 || (near && q < .75)) continue;
      if (q > .955 && patch > .5 && G.mask.forest(x, z) < .4) L[1][1].push([x, z, a, 1 + hash(i, j, k + 901) * .5, [0xf4ead0, 0xe9b93c, 0xd97fa0, 0x8f7fd0][noise(x * .2, z * .2, 77) * 4 | 0]]);
      else if (patch > .28 + q * .3) L[0][1].push([x, z, a, .7 + patch * .7, COL.setRGB(.20, .27, .065).lerp(new THREE.Color(.36, .36, .10), noise(x * .16, z * .16, 12)).multiplyScalar(G.mask.forest(x, z) > .5 ? .62 : 1).getHex()]) }
    for (const [geo, l] of L) { if (!l.length) continue; const m = new THREE.InstancedMesh(geo, clay, l.length); l.forEach(([x, z, a, s, c], n) => { m.setMatrixAt(n, M4.compose(V.set(x, G.heightAt(x, z) - .01, z), Q.setFromEuler(E.set(0, a, 0)), V2.set(s, s, s))); m.setColorAt(n, COL.setHex(c)) }); m.receiveShadow = true; m.castShadow = geo === pebble; m.computeBoundingSphere(); g.add(m) }
    S.add(g); return g;
  }
  /** at most `most` new squares a call, so that walking never stops for them */
  function carpet(x, z, on, most = 2) {
    for (const [k, g] of cells) { const [i, j] = k.split(',').map(Number), d = Math.hypot((i + .5) * CELL - x, (j + .5) * CELL - z); g.visible = on && d < 34; if (d > 60) { S.remove(g); g.children.forEach(m => m.dispose()); cells.delete(k) } }
    if (!on) return; const ci = Math.floor(x / CELL), cj = Math.floor((z - 6) / CELL), want = [];
    for (let j = cj - 3; j <= cj + 3; j++) for (let i = ci - 3; i <= ci + 3; i++) if (!cells.has(i + ',' + j)) want.push([Math.hypot(i - ci, j - cj), i, j]);
    for (const [, i, j] of want.sort((a, b) => a[0] - b[0]).slice(0, most)) cells.set(i + ',' + j, cell(i, j));
    return want.length;
  }
  return { look, carpet, trees: [...put].reduce((n, [k, l]) => n + (k in TREES ? l.length : 0), 0) };
}
