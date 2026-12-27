// The land of the 3D world map (js/world3d/view.js) · 24 Dec 2026.
// What one can walk on comes from the game's own hexes (js/world-gen.js world.tiles); the shape of the mountains comes from the 3D world map v6.9
// (data/world-r20/heights.bin.gz, made by tools/world-map-3d/game-heights.py). So water, wood and roads are always where the rules have them.
// Units: a hex is 2 wide, rows are 1.732 apart, hex 0,0 stands at 0,0. One unit is 4.36 km; the hero is 1.8 tall.
import { get3d, texture3d } from '../town3d/fetch3d.js';
import { lumpTexture } from '../town3d/clay.js';

export const ROW = Math.sqrt(3), hexXZ = (c, r) => [(c + (r & 1) * .5) * 2, r * ROW];
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, k) => a + (b - a) * k;
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) };
export const hash = (x, y, s = 0) => { let h = Math.imul(x * 374761393 + y * 668265263 + s * 1274126177 | 0, 1103515245); h = Math.imul(h ^ h >>> 15, 0x2c1b3c6d); return ((h ^ h >>> 13) >>> 0) / 4294967296 };
export function noise(x, y, s = 0) { const i = Math.floor(x), j = Math.floor(y), u = smooth(0, 1, x - i), v = smooth(0, 1, y - j); return mix(mix(hash(i, j, s), hash(i + 1, j, s), u), mix(hash(i, j + 1, s), hash(i + 1, j + 1, s), u), v) }
const TALL = .5, UP = TALL / 4.3575, RANGE = 1;   // mountains stand at half their height: they hide less of the road

/** the packed heights → { near, far }, v in 0.01 of a map height */
export async function loadHeights() {
  let b = await get3d('data/world-r20/heights.bin.gz'); if (new Uint8Array(b, 0, 2)[0] === 0x1f) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const n = new DataView(b).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); let o = 4 + n;
  for (const k of ['near', 'far']) { const g = H[k], c = g.w * g.h, lo = new Uint8Array(b, o, c), hi = new Uint8Array(b, o + c, c), v = g.v = new Float32Array(c); o += 2 * c; for (let j = 0, i = 0; j < g.h; j++) for (let x = 0, s = 0; x < g.w; x++, i++) { s = (s + (lo[i] | hi[i] << 8)) << 16 >> 16; v[i] = s * .01 } }
  return H;
}
const sampler = ({ x0, z0, s, w, h }, v) => (x, z) => { const a = clamp((x - x0) / s, 0, w - 1.001), b = clamp((z - z0) / s, 0, h - 1.001), i = a | 0, j = b | 0, u = a - i, k = b - j, o = j * w + i; return mix(mix(v[o], v[o + 1], u), mix(v[o + w], v[o + w + 1], u), k) };
/** three box passes, close to a gaussian; r in cells */
function blur(src, w, h, r) {
  let a = Float32Array.from(src), b = new Float32Array(a.length); const n = 1 / (2 * r + 1), sum = new Float32Array(w);
  for (let p = 0; p < 3; p++) {
    for (let j = 0; j < h; j++) { let t = 0; const o = j * w; for (let i = -r; i <= r; i++) t += a[o + clamp(i, 0, w - 1)]; for (let i = 0; i < w; i++) { b[o + i] = t * n; t += a[o + Math.min(w - 1, i + r + 1)] - a[o + Math.max(0, i - r)] } }
    sum.fill(0); for (let j = -r; j <= r; j++) { const o = clamp(j, 0, h - 1) * w; for (let i = 0; i < w; i++) sum[i] += b[o + i] }
    for (let j = 0; j < h; j++) { const o = j * w, p1 = Math.min(h - 1, j + r + 1) * w, p0 = Math.max(0, j - r) * w; for (let i = 0; i < w; i++) { a[o + i] = sum[i] * n; sum[i] += b[p1 + i] - b[p0 + i] } }
  }
  return a;
}
/** corners cut: hex centres become a soft line */
function softLine(P, n = 3) { for (let k = 0; k < n; k++) { const o = [P[0]]; for (let i = 0; i + 1 < P.length; i++) { const [a, b] = P[i], [c, d] = P[i + 1]; o.push([a * .75 + c * .25, b * .75 + d * .25], [a * .25 + c * .75, b * .25 + d * .75]) } o.push(P[P.length - 1]); P = o } return P }

/** hexes that belong to a line (road, river) → soft lines through them. Where three meet in a triangle one side is left out. */
function linesOf(list, near, extra = []) {
  const id = t => t.r * 1000 + t.c, has = new Map(list.map(t => [id(t), t])), G = new Map(); const link = (a, b) => { (G.get(id(a)) || G.set(id(a), []).get(id(a))).push(b); (G.get(id(b)) || G.set(id(b), []).get(id(b))).push(a) };
  for (const a of list) for (const b of near(a)) { if (!has.has(id(b)) || id(b) < id(a)) continue; const m = Math.min(id(a), id(b)); if (near(a).some(n => has.has(id(n)) && id(n) < m && near(n).some(q => id(q) === id(b)))) continue; link(a, b) }
  for (const [a, b] of extra) link(a, b);
  const out = [], used = new Set(), ek = (a, b) => id(a) < id(b) ? id(a) + '|' + id(b) : id(b) + '|' + id(a), all = new Map(); for (const [k, l] of G) for (const b of l) all.set(id(b), b);
  const run = (a, b) => { const P = [a, b]; used.add(ek(a, b)); for (;;) { const e = P[P.length - 1], l = G.get(id(e)); if (l.length !== 2) break; const n = l.find(x => !used.has(ek(e, x))); if (!n) break; used.add(ek(e, n)); P.push(n) } out.push(softLine(P.map(t => hexXZ(t.c, t.r)))) };
  for (const pass of [0, 1]) for (const [k, l] of G) if (pass || l.length !== 2) for (const b of l) if (!used.has(ek(all.get(k), b))) run(all.get(k), b);
  return out;
}

export async function makeLand(THREE, { world, neighbors, places, heights, lands = null, breath = () => new Promise(r => setTimeout(r)) }) {
  const { near, far } = heights, { w, h, s, x0, z0 } = near, n = w * h, X = i => x0 + i * s, Z = j => z0 + j * s, { cols, rows, tiles } = world;
  const at = (c, r) => tiles[c + ',' + r], around = t => neighbors(t.c, t.r).map(([c, r]) => at(c, r)).filter(Boolean), all = Object.values(tiles);
  const grid = new Array(cols * rows); for (const t of all) grid[t.r * cols + t.c] = t;
  /** the hex under a point */
  const pick = (x, z) => { const r0 = Math.round(z / ROW); let best = null, bd = 1e9; for (let r = r0 - 1; r <= r0 + 1; r++) { const c = Math.round(x / 2 - (r & 1) * .5), a = (c + (r & 1) * .5) * 2 - x, b = r * ROW - z, d = a * a + b * b; if (d < bd) { bd = d; best = [c, r] } } return best };
  const tileAt = (x, z) => { const [c, r] = pick(x, z); return grid[clamp(r, 0, rows - 1) * cols + clamp(c, 0, cols - 1)] };
  // ---- masks from the hexes, softened
  const NAMES = ['lake', 'forest', 'rock', 'swamp', 'snow', 'hill', 'sand', 'ash'], M = Object.fromEntries(NAMES.map(q => [q, new Float32Array(n)]));
  const PUT = { water: [['lake', 1]], forest: [['forest', 1]], mountain: [['rock', 1]], highland: [['rock', .55]], stone: [['rock', .4], ['sand', .3]], swamp: [['swamp', 1]], snow: [['snow', 1]], hills: [['hill', 1]], sand: [['sand', 1]], ash: [['ash', 1]], volcano: [['ash', 1], ['rock', .6]] };
  for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k++) { const t = tileAt(X(i), Z(j)); for (const [q, v] of PUT[t.biome] || []) M[q][k] = v }
  for (const q of NAMES) { M[q] = blur(M[q], w, h, 1); await breath() }
  // the main map's own lands (js/world3d/lands.js) have finer edges than the hexes
  if (lands) for (let k = 0; k < n; k++) { M.forest[k] = Math.max(lands.forest[k], M.forest[k]); M.snow[k] = lands.snow[k]; M.rock[k] = Math.max(lands.rock[k], M.rock[k] * .5); M.ash[k] = Math.max(lands.ash[k], M.ash[k]) }
  if (lands) M.swamp = blur(M.swamp, w, h, 2);
  // ---- roads and rivers as soft lines, and how far every point is from them
  const roadsOf = k => all.filter(t => t.road && (!k || t.road === k)), rivers = all.filter(t => t.river), mouths = [], seen = new Set();
  for (const t of rivers) { if (seen.has(t)) continue; const q = [t]; seen.add(t); let m = null; for (let i = 0; i < q.length; i++) for (const b of around(q[i])) { if (b.river && !seen.has(b)) { seen.add(b); q.push(b) } if (!m && b.biome === 'water') m = [q[i], b] } if (m) mouths.push(m) }
  const near6 = t => around(t), roads = linesOf(roadsOf(), near6), streams = lands ? [] : linesOf(rivers, near6, mouths), RD = new Float32Array(n).fill(2.5), RH = new Float32Array(n), WD = new Float32Array(n).fill(3);
  const trace = (lines, reach, fn) => { for (const L of lines) for (let q = 0; q + 1 < L.length; q++) { const [ax, az] = L[q], [bx, bz] = L[q + 1], dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1, c = (v, o, m) => clamp(Math.round((v - o) / s), 0, m);
    const i0 = c(Math.min(ax, bx) - reach, x0, w - 1), i1 = c(Math.max(ax, bx) + reach, x0, w - 1), j0 = c(Math.min(az, bz) - reach, z0, h - 1), j1 = c(Math.max(az, bz) + reach, z0, h - 1);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = X(i), z = Z(j), u = clamp(((x - ax) * dx + (z - az) * dz) / l2, 0, 1), px = ax + dx * u, pz = az + dz * u; fn(j * w + i, Math.hypot(x - px, z - pz), px, pz) } } };
  trace(streams, 3, (k, d) => { if (d < WD[k]) WD[k] = d }); await breath();
  // ---- heights
  const H = new Float32Array(n), W = M.water = new Float32Array(n), snowy = new Float32Array(n); for (let k = 0; k < n; k++) H[k] = Math.max(near.v[k] * UP * (lands ? 1 + RANGE * lands.range[k] : 1), .3);   // with the main map's lands the great range has its full height of v6.9, everything else half
  const calm = blur(H, w, h, 4), L = new Float32Array(n); for (let k = 0; k < n; k++) L[k] = calm[k] - .22; await breath();
  for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k++) { const x = X(i), z = Z(j), lake = M.lake[k];
    W[k] = Math.max(lake + (noise(x * .8, z * .8, 3) - .5) * .34 * smooth(.1, .5, lake) * smooth(1, .7, lake), 1 - smooth(.2, 1.15, WD[k] + (noise(x * .7, z * .7, 13) - .5) * .5));
    if (lands) { const own = lands.water[k], hex = lake, ford = t => smooth(.2, .75, t), t = tileAt(x, z), [tx, tz] = hexXZ(t.c, t.r), runs = t.river || t.poi && Math.hypot(x - tx, z - tz) > .55; W[k] = Math.max(clamp(own, smooth(.62, 1, hex), Math.max(smooth(0, .42, hex), runs ? 1 : 0)), 0); if (hex < .2 && own > .1) W[k] = Math.max(W[k], ford(own) * (runs ? .8 : .3)) }
    snowy[k] = Math.max(M.snow[k], smooth(60, 84, near.v[k] + (noise(x * .3, z * .3, 5) - .5) * 14) * smooth(.1, .5, M.rock[k] + M.snow[k]));
    H[k] += (noise(x * .35, z * .35, 9) - .5) * .35 + M.hill[k] * smooth(.25, .8, noise(x * .42, z * .42, 21)) * .9;
    if (lands) H[k] += lands.rock[k] * (1 - lands.range[k]) * smooth(.2, .85, noise(x * .16, z * .16, 23)) * 2.6 }
  await breath();
  for (const p of places) { const i0 = Math.max(0, Math.floor((p.x - p.r - 3 - x0) / s)), i1 = Math.min(w - 1, Math.ceil((p.x + p.r + 3 - x0) / s)), j0 = Math.max(0, Math.floor((p.z - p.r - 3 - z0) / s)), j1 = Math.min(h - 1, Math.ceil((p.z + p.r + 3 - z0) / s)), y = calm[Math.round((p.z - z0) / s) * w + Math.round((p.x - x0) / s)] + .12;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const q = 1 - smooth(p.r, p.r + 3, Math.hypot(X(i) - p.x, Z(j) - p.z)); if (q > 0) H[j * w + i] = mix(H[j * w + i], y, q) } }
  const lv = sampler(near, calm); trace(roads, 2.6, (k, d, px, pz) => { if (d < RD[k]) { RD[k] = d; RH[k] = lv(px, pz) + .1 } });
  if (lands) for (let k = 0; k < n; k++) if (RD[k] < .75 && M.lake[k] < .3) W[k] = Math.min(W[k], .3 * (1 - smooth(.35, .5, RD[k])) + smooth(.35, .75, RD[k]));   // a road goes over a river on dry ground
  const far0 = sampler(far, far.v), farAt = (x, z) => Math.max(far0(x, z) * UP, -.4);
  for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k++) { const m = W[k], inW = smooth(.38, .6, m), bank = smooth(.08, .34, m); let y = H[k];
    y = mix(y, Math.max(L[k] + .1, mix(y, L[k] + .12, bank * .8)), bank); y = mix(y, L[k] - .2 - .5 * smooth(.6, 1, M.lake[k]), inW);
    const g = (1 - smooth(.55, 1.5, RD[k])) * (1 - .8 * inW); if (g > 0) y = mix(y, RH[k] - .05 * (1 - smooth(.1, .5, RD[k])), g);
    const e = Math.min(i, w - 1 - i, j, h - 1 - j) * s; if (e < 12) y = mix(farAt(X(i), Z(j)), y, smooth(1, 12, e)); H[k] = y }
  await breath();
  const heightAt = sampler(near, H), levelAt = sampler(near, L), roadAt = sampler(near, RD), mask = Object.fromEntries(Object.entries(M).map(([q, v]) => [q, sampler(near, v)]));
  const slopeAt = (x, z) => Math.hypot(heightAt(x + .4, z) - heightAt(x - .4, z), heightAt(x, z + .4) - heightAt(x, z - .4)) / .8;

  // ---- three pictures the shader reads
  const pic = f => { const d = new Uint8Array(n * 4); for (let k = 0; k < n; k++) for (let c = 0; c < 4; c++) d[k * 4 + c] = clamp(f[c](k), 0, 1) * 255; const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t };
  const town = new Float32Array(n); for (const p of places) { if (p.r < 3) continue; const R = p.r * 1.1; for (let j = Math.max(0, Math.floor((p.z - R - z0) / s)); j <= Math.min(h - 1, (p.z + R - z0) / s); j++) for (let i = Math.max(0, Math.floor((p.x - R - x0) / s)); i <= Math.min(w - 1, (p.x + R - x0) / s); i++) town[j * w + i] = Math.max(town[j * w + i], 1 - smooth(p.r * .5, R, Math.hypot(X(i) - p.x, Z(j) - p.z))) }
  const A = pic([k => RD[k] / 2.5, k => W[k], k => M.forest[k], k => M.rock[k]]); await breath(); const B = pic([k => M.swamp[k], k => snowy[k], k => town[k], k => M.hill[k]]); await breath();
  const E = pic([k => M.sand[k], k => M.ash[k], k => lands ? lands.warm[k] : .5, k => lands ? lands.ash[k] : 0]);
  const hd = new Uint16Array(n); for (let k = 0; k < n; k++) hd[k] = THREE.DataUtils.toHalfFloat(H[k]); const HT = new THREE.DataTexture(hd, w, h, THREE.RedFormat, THREE.HalfFloatType); HT.magFilter = HT.minFilter = THREE.LinearFilter; HT.needsUpdate = true;
  // the mist: 0 = never seen … 1 = in sight. One dot per unit across, one per row.
  const fw = cols * 2 + 1, fog = new Uint8Array(fw * rows), FT = new THREE.DataTexture(fog, fw, rows, THREE.RedFormat); FT.magFilter = FT.minFilter = THREE.LinearFilter; FT.unpackAlignment = 1; FT.needsUpdate = true;
  const aim = new Uint8Array(fog.length), moving = new Set();
  /** level(c, r) → 0 never seen … 1 in sight · at once, or eased in by drift() */
  function setKnown(level, now = false) { for (let r = 0; r < rows; r++) for (let c = 0, v = level(0, r) * 255 | 0; c < cols; c++) { const n = c + 1 < cols ? level(c + 1, r) * 255 | 0 : v, i = r * fw + c * 2 + (r & 1), m = Math.max(v, n); if (aim[i] !== v) { aim[i] = v; moving.add(i) } if (aim[i + 1] !== m) { aim[i + 1] = m; moving.add(i + 1) } v = n } if (now) drift(9) }
  function drift(dt) { if (!moving.size) return; const d = Math.max(1, dt * 420 | 0); for (const i of moving) { const q = aim[i] - fog[i]; if (Math.abs(q) <= d) { fog[i] = aim[i]; moving.delete(i) } else fog[i] += q > 0 ? d : -d } FT.needsUpdate = true }
  const tex = async f => { const t = await texture3d(THREE, 'assets/terrain/ground/' + f + '.webp'); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t };
  const [grass, dirt, moss] = await Promise.all(['grass-lush', 'dirt', 'moss'].map(tex));
  const u = { mA: { value: A }, mB: { value: B }, mE: { value: E }, mH: { value: HT }, mFog: { value: FT }, fogBox: { value: new THREE.Vector4(-.5, -ROW / 2, fw, rows * ROW) }, open: { value: 0 }, mist: { value: new THREE.Color(.05, .06, .08) }, time: { value: 0 },
    tGrass: { value: grass }, tDirt: { value: dirt }, tMoss: { value: moss }, clayLumps: { value: lumpTexture(THREE) }, box: { value: new THREE.Vector4(x0 - s / 2, z0 - s / 2, w * s, h * s) }, hov: { value: new THREE.Vector3() }, hovC: { value: new THREE.Color(1, .86, .5) },
    mRealm: { value: null }, realmBox: { value: new THREE.Vector4(0, 0, 1, 1) }, realmK: { value: 0 }, fromMain: { value: lands ? 1 : 0 } };
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .8 });
  mat.onBeforeCompile = sh => { Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 wP;varying vec3 wN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nwP=position;wN=normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 wP;varying vec3 wN;uniform sampler2D mA,mB,mE,tGrass,tDirt,tMoss,clayLumps;uniform vec4 box;uniform vec3 hov,hovC;uniform sampler2D mRealm;uniform vec4 realmBox;uniform float realmK,fromMain;${MIST}
      float gRough=.8;float gRoad=0.;
      // a picture of soil seen twice, turned and at another size, mixed by slow noise: no pattern repeats
      vec3 two(sampler2D t,vec2 p,float k){vec2 q=mat2(.83,.56,-.56,.83)*p;return mix(texture2D(t,p*.23,1.2).rgb,texture2D(t,q*.151+.37,1.2).rgb,k);}
      float lumi(vec3 c){return dot(c,vec3(.3,.59,.11));}`)
      .replace('#include <map_fragment>', `{
      vec2 uvm=(wP.xz-box.xy)/box.zw;vec4 a=texture2D(mA,uvm),b=texture2D(mB,uvm),e2=texture2D(mE,uvm);
      vec3 n1=lum3(wP.xz*.021),n2=lum3(wP.zx*.083+.3),n3=lum3(wP.xz*.31),n4=lum3(wP.zx*1.13);
      float k=smoothstep(-.18,.18,n2.x+n3.y*.4),edge=n3.x*.5+n4.y*.36;
      vec3 g=two(tGrass,wP.xz,k),d=two(tDirt,wP.zx,k);float ml=clamp(lumi(texture2D(tMoss,wP.xz*.23,1.2).rgb)/.12,.5,1.6);
      float gl=clamp(lumi(g)/.16,.45,1.7),dl=clamp(lumi(d)/.24,.5,1.6);
      vec3 meadow=mix(vec3(.150,.205,.050),vec3(.265,.285,.075),smoothstep(-.35,.4,n1.x*mix(1.4,.7,fromMain)+n2.y*mix(1.,.7,fromMain)+(e2.b-.5)*1.1*fromMain));   // warm and cool grass in wide patches
      meadow=mix(meadow,vec3(.33,.275,.105),smoothstep(.12,.42,n2.z+n1.z*.8)*.55);
      vec3 c=meadow*mix(1.,gl,.55);
      vec3 wood=mix(vec3(.085,.115,.035),vec3(.145,.125,.05),smoothstep(-.2,.3,n3.z+n2.x))*mix(1.,ml,.6);
      wood=mix(wood,mix(vec3(.050,.082,.024),vec3(.088,.120,.036),smoothstep(-.2,.3,n3.z+n2.x))*mix(1.,ml,.6),fromMain);   // from high up a wood is one dark green
      c=mix(c,wood,smoothstep(.30,.62,a.b+edge*.45));
      c=mix(c,mix(vec3(.12,.135,.06),vec3(.20,.17,.085),.5+n3.x)*mix(1.,ml,.5),smoothstep(.35,.65,b.r+edge*.5)*.85);
      c=mix(c,mix(vec3(.52,.42,.25),vec3(.42,.33,.19),.5+n3.x)*mix(1.,dl,.4),smoothstep(.3,.6,e2.r+edge*.4)*.9);
      c=mix(c,mix(vec3(.085,.07,.062),vec3(.17,.125,.10),.5+n3.x+n2.y*.5)*mix(1.,dl,.5),smoothstep(.3,.6,e2.g+edge*.4));
      c=mix(c,mix(vec3(.225,.205,.105),vec3(.30,.255,.15),.5+n3.x+n2.z*.6)*mix(1.,gl,.45),fromMain*smoothstep(.02,.32,b.g+n2.y*.25+edge*.15)*.85);   // dry heath before the snow
      float up=normalize(wN).y;
      vec3 stone=mix(vec3(.255,.225,.185),vec3(.40,.355,.29),smoothstep(-.3,.35,lum3(vec2(wP.y*.35+n2.x*.5,wP.x*.05+wP.z*.05)).x+n3.x*.5))*mix(1.,dl,.35);
      float steep=smoothstep(.90,.72,up+n3.y*.14)+smoothstep(.55,.95,a.a+edge*.5)*smoothstep(1.,.93,up)*.8;c=mix(c,stone,clamp(steep,0.,1.));
      float sn=smoothstep(.35,.6,b.g+edge*mix(.35,.55,fromMain)+n2.y*.5*fromMain)*smoothstep(.48,.74,up+n3.x*.12);c=mix(c,vec3(.74,.78,.85),sn);
      float lava=fromMain*smoothstep(.35,.8,e2.a+edge*.3);vec3 v1=lum3(wP.xz*.052+n2.xy*.06);float vein=(1.-smoothstep(.0,.035,abs(v1.x+n3.x*.12)))*smoothstep(-.12,.1,v1.z+n2.y*.6);c=mix(c,mix(vec3(.10,.05,.035),vec3(1.5,.36,.05),vein),lava);
      float shore=smoothstep(.20,.42,a.g+edge*.16);vec3 sand=mix(vec3(.40,.32,.19),vec3(.30,.235,.14),.5+n3.y)*mix(1.,dl,.5);c=mix(c,mix(sand,vec3(.5,.53,.56),sn*.6),shore);
      float rd=a.r*2.5;gRoad=1.-smoothstep(.40,.56,rd+edge*.30);float verge=1.-smoothstep(.5,.95,rd+edge*.6);
      vec3 soil=mix(vec3(.36,.255,.145),vec3(.47,.35,.21),smoothstep(-.3,.3,n3.x+n2.y))*mix(1.,dl,.65);
      c=mix(c,mix(c,vec3(.27,.215,.10),.6),verge*(1.-sn));c=mix(c,soil,gRoad*(1.-.8*smoothstep(.36,.42,a.g)));
      float sq=smoothstep(.35,.65,b.b+edge*.4);c=mix(c,soil*vec3(1.05,1.03,1.),sq*.85);
      c*=1.+n3.z*.22;
      // from high up the ground itself is painted as water: a coarse mesh would break the narrow rivers into beads
      if(fromMain>.5&&a.g>.3){vec3 sea=mix(mix(vec3(.10,.26,.27),vec3(.028,.12,.17),smoothstep(.40,.95,a.g+n3.x*.2)),vec3(.13,.30,.32),.10+.35*smoothstep(.05,.3,n3.y+n4.x*.5));float soft_=max(fwidth(a.g),.02);sea=mix(sea,vec3(.62,.70,.66),.6*(1.-smoothstep(0.,.10+soft_,abs(a.g-.44))));c=mix(c,sea,smoothstep(.40-soft_,.40+soft_,a.g));}
      if(realmK>0.){vec4 q=texture2D(mRealm,(wP.xz-realmBox.xy)/realmBox.zw);c=mix(c,q.rgb*(.35+lumi(c)*2.2),q.a*realmK);}
      float aw=fwidth(wP.x)*1.2;vec2 o=wP.xz-hov.xy;float hh=1.-max(abs(o.x),dot(abs(o),vec2(.5,.8660254)));
      if(hov.z>0.&&hh>0.){float ring=1.-smoothstep(.05,.09+aw,abs(hh-.10));c=mix(c,hovC,(ring*.85+.13)*hov.z);}
      diffuseColor.rgb=c;gRough=mix(.82,.7,shore);}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      {vec3 q=lum3(wP.xz*.42+wP.y*vec2(.31,.53))+.7*lum3(wP.zx*1.27+wP.y*vec2(1.1,.7));normal=normalize(normal+mat3(viewMatrix)*q*mix(.62,.40,gRoad));}`)
      .replace('#include <lights_physical_fragment>', 'roughnessFactor=gRough;\n#include <lights_physical_fragment>')
      .replace('#include <fog_fragment>', '#include <fog_fragment>\ngl_FragColor.rgb=inMist(gl_FragColor.rgb,wP);') };

  // ---- the mesh: squares of 32, coarser with distance; the rim hangs down so that no gap shows between two sizes
  const Q = 64, group = new THREE.Group(), squares = [], wet = waterMat(THREE, u);
  for (let cj = 0; cj < h - 1; cj += Q) for (let ci = 0; ci < w - 1; ci += Q) { let hi = -9, lo = 99, water = false; const a = Math.min(Q, w - 1 - ci), b = Math.min(Q, h - 1 - cj); for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) { const k = (cj + j) * w + ci + i; hi = Math.max(hi, H[k]); lo = Math.min(lo, H[k]); if (W[k] > .3) water = true }
    squares.push({ ci, cj, a, b, hi, lo, water, x: X(ci + a / 2), z: Z(cj + b / 2), lod: [], now: null }) }
  function build(q, st) {
    const nx = Math.ceil(q.a / st), nz = Math.ceil(q.b / st), P = [], N = [], I = [], id = (i, j) => (j + 1) * (nx + 3) + i + 1;
    for (let j = -1; j <= nz + 1; j++) for (let i = -1; i <= nx + 1; i++) { const rim = i < 0 || j < 0 || i > nx || j > nz, gi = q.ci + clamp(i * st, 0, q.a), gj = q.cj + clamp(j * st, 0, q.b), k = gj * w + gi, dx = (H[gj * w + Math.max(0, gi - st)] - H[gj * w + Math.min(w - 1, gi + st)]) / (2 * s * st), dz = (H[Math.max(0, gj - st) * w + gi] - H[Math.min(h - 1, gj + st) * w + gi]) / (2 * s * st), l = Math.hypot(dx, 1, dz); P.push(X(gi), H[k] - (rim ? .35 * st : 0), Z(gj)); N.push(dx / l, 1 / l, dz / l); if (i <= nx && j <= nz) { const o = id(i, j), e = o + nx + 3; I.push(o, e, o + 1, o + 1, e, e + 1) } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); g.computeBoundingSphere(); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.castShadow = q.hi - q.lo > 1.2; m.name = 'ground'; m.visible = false; group.add(m);
    if (q.water && !(lands && st > 2)) { const P = [], K = [], I = [], id = new Map(), st2 = Math.max(st, 1), v = (i, j) => { i = Math.min(i, q.ci + q.a); j = Math.min(j, q.cj + q.b); const k = j * w + i; if (!id.has(k)) { id.set(k, P.length / 3); P.push(X(i), L[k], Z(j)); K.push(W[k]) } return id.get(k) };
      for (let j = q.cj; j < q.cj + q.b; j += st2) for (let i = q.ci; i < q.ci + q.a; i += st2) { let m = 0; for (const [a, b] of [[0, 0], [st2, 0], [0, st2], [st2, st2]]) m = Math.max(m, W[Math.min(h - 1, j + b) * w + Math.min(w - 1, i + a)]); if (m < .22) continue; const a = v(i, j), b = v(i + st2, j), c = v(i, j + st2), d = v(i + st2, j + st2); I.push(a, c, b, b, c, d) }
      if (I.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => +(i % 3 === 1)), 3)); g.setAttribute('wet', new THREE.Float32BufferAttribute(K, 1)); g.setIndex(I); const o = new THREE.Mesh(g, wet); o.receiveShadow = true; o.name = 'water'; m.add(o) } }
    return m;
  }
  /** shows each square at the fineness its distance asks for · most: new meshes a call */
  function look(cam, ppu, most = 1) { let made = 0;
    const want = squares.map(q => { const d = Math.hypot(Math.max(0, Math.abs(q.x - cam.x) - 16), Math.max(0, Math.abs(q.z - cam.z) - 16), cam.y), k = d / Math.max(cam.sharp, 12); return [k, k < 2.4 ? 0 : k < 5 ? 1 : k < 11 ? 2 : 3, q] }).sort((a, b) => a[0] - b[0]);
    for (const [, l, q] of want) { if (!q.lod[l]) { if (made < most || !q.now) { q.lod[l] = build(q, 1 << l); made++ } else continue } if (q.now !== q.lod[l]) { if (q.now) q.now.visible = false; q.now = q.lod[l]; q.now.visible = true } }
    return made }
  group.add(outside(THREE, far, near, farAt, u));
  return { group, u, look, setKnown, drift, heightAt, levelAt, roadAt, slopeAt, mask, pick, tileAt, at, all, around, roads, bounds: { x0: -1, x1: cols * 2 + 1, z0: -1, z1: rows * ROW } };
}

/** what was never seen lies under slow dark cloud (GLSL) */
export const MIST = `
  uniform sampler2D mFog;uniform vec4 fogBox;uniform float open,time;uniform vec3 mist;
  vec3 lum3(vec2 q){return texture2D(clayLumps,q).rgb-.5;}
  // past the edge of the map nothing is ever seen
  float seenAt(vec2 p){vec2 q=(p-fogBox.xy)/fogBox.zw,e=smoothstep(vec2(0.),vec2(.006),q)*smoothstep(vec2(0.),vec2(.006),1.-q);return max(open,texture2D(mFog,q).r)*e.x*e.y;}
  vec3 cloudAt(vec2 p){vec3 a=texture2D(clayLumps,p*.011+vec2(time*.0016,time*.0008),3.).rgb-.5,b=texture2D(clayLumps,p.yx*.034-vec2(time*.002,0.),2.5).rgb-.5;return mist*(1.+1.5*a.y+.8*b.x);}
  vec3 inMist(vec3 c,vec3 p){float s=seenAt(p.xz);if(s>=1.)return c;vec3 a=lum3(p.xz*.035+vec2(time*.004,time*.002));float k=smoothstep(.22,.62,s+a.x*.45*step(.004,s));
   return mix(cloudAt(p.xz),c*mix(.72,1.,smoothstep(.7,.95,s)),k);}`;

function waterMat(THREE, u) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .28 });
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float wet;varying float vWet;varying vec3 wP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWet=wet;wP=position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vWet;varying vec3 wP;uniform sampler2D clayLumps;' + MIST)
      .replace('#include <map_fragment>', `{if(vWet<.37)discard;vec3 a=lum3(wP.xz*.16+vec2(time*.010,time*.016)),b=lum3(wP.zx*.47-vec2(time*.020,time*.012));float d=smoothstep(.40,.95,vWet+a.x*.2);
       vec3 c=mix(vec3(.10,.26,.27),vec3(.028,.12,.17),d);float calm=1.-smoothstep(.10,.45,fwidth(wP.x));float line=smoothstep(.02,.30,a.y+b.x*.7);c=mix(c,vec3(.13,.30,.32),line*.45*calm+.10*(1.-calm));
       float foam=smoothstep(.055,.0,abs(vWet-.47+b.y*.07+.012*sin(time*1.1+wP.x*2.)));c=mix(c,vec3(.72,.78,.72),foam*mix(.25,.7,calm));diffuseColor.rgb=c;}`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{vec3 L=lum3(wP.xz*.55+vec2(time*.03,time*.02))+lum3(wP.zx*1.3-vec2(time*.03,0.))*.6;normal=normalize(normal+mat3(viewMatrix)*L*.38);}')
      .replace('#include <fog_fragment>', '#include <fog_fragment>\ngl_FragColor.rgb=inMist(gl_FragColor.rgb,wP);') };
  return m;
}

/** the land past the edge of the map: always under the cloud, only its shape shows */
function outside(THREE, F, N, farAt, u) {
  const { w, h, s, x0, z0 } = F, P = [], I = [], nx0 = N.x0 + 3, nx1 = N.x0 + (N.w - 1) * N.s - 3, nz0 = N.z0 + 3, nz1 = N.z0 + (N.h - 1) * N.s - 3, inside = (i, j) => { const x = x0 + i * s, z = z0 + j * s; return x > nx0 && x < nx1 && z > nz0 && z < nz1 };
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P.push(x0 + i * s, farAt(x0 + i * s, z0 + j * s) - (inside(i, j) ? 3 : .05), z0 + j * s);
  for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) { if (inside(i, j) && inside(i + 1, j) && inside(i, j + 1) && inside(i + 1, j + 1)) continue; const a = j * w + i; I.push(a, a + w, a + 1, a + 1, a + w, a + w + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...u, haze: u.haze ??= { value: new THREE.Color() }, reach: u.reach ??= { value: new THREE.Vector2(60, 300) } }, vertexShader: 'varying vec3 wP;varying float vD;void main(){wP=position;vec4 q=modelViewMatrix*vec4(position,1.);vD=-q.z;gl_Position=projectionMatrix*q;}',
    fragmentShader: `varying vec3 wP;varying float vD;uniform sampler2D clayLumps;uniform vec3 haze;uniform vec2 reach;${MIST}void main(){gl_FragColor=vec4(mix(cloudAt(wP.xz),haze,smoothstep(reach.x,reach.y,vD)),1.);}` })); m.name = 'outside'; m.frustumCulled = false; return m;
}
