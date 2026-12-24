// World map in the R20 look (test, 23 Dec 2026): the ground of the walkable part.
// Heights come from the 3D world map v6.6 (data/world-r20/heights-*.json); land, water, forest and roads come from the game's own hexes
// (data/world-r20/tiles.json), so what one sees is what one can walk on.
// The heights-*.json files are not in the repo (cut from the v6.6 data, which waits for the user): copy them from project files world-map-3d/r20-test/data/.
// Units: a hex is 2 wide (rows 1.732 apart), Fernvale is at 0,0, the hero is 1.8 tall.
import { texture3d } from '../town3d/fetch3d.js';
import { lumpTexture } from '../town3d/clay.js';

export const ROW = Math.sqrt(3), HOME = [154, 90], KM = 4.3575;   // one unit in kilometres of the 3D map
export const hexXZ = (c, r) => [(c - HOME[0] + (r & 1) * .5) * 2, (r - HOME[1]) * ROW];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, k) => a + (b - a) * k;
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) };
export const hash = (x, y, s = 0) => { let h = Math.imul(x * 374761393 + y * 668265263 + s * 1274126177 | 0, 1103515245); h = Math.imul(h ^ h >>> 15, 0x2c1b3c6d); return ((h ^ h >>> 13) >>> 0) / 4294967296 };
export function noise(x, y, s = 0) { const i = Math.floor(x), j = Math.floor(y), u = smooth(0, 1, x - i), v = smooth(0, 1, y - j); return mix(mix(hash(i, j, s), hash(i + 1, j, s), u), mix(hash(i, j + 1, s), hash(i + 1, j + 1, s), u), v) }

const unpack = h => { const s = atob(h.b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return { ...h, v: new Int16Array(u.buffer) } };
function sampler({ x0, z0, s, w, h }, v) { return (x, z) => { const a = clamp((x - x0) / s, 0, w - 1.001), b = clamp((z - z0) / s, 0, h - 1.001), i = a | 0, j = b | 0, u = a - i, k = b - j, o = j * w + i; return mix(mix(v[o], v[o + 1], u), mix(v[o + w], v[o + w + 1], u), k) } }
/** three box passes, close to a gaussian; r in cells */
function blur(src, w, h, r) {
  let a = Float32Array.from(src), b = new Float32Array(a.length); const n = 2 * r + 1;
  for (let p = 0; p < 3; p++) {
    for (let j = 0; j < h; j++) { let t = 0; const o = j * w; for (let i = -r; i <= r; i++) t += a[o + clamp(i, 0, w - 1)]; for (let i = 0; i < w; i++) { b[o + i] = t / n; t += a[o + Math.min(w - 1, i + r + 1)] - a[o + Math.max(0, i - r)] } }
    for (let i = 0; i < w; i++) { let t = 0; for (let j = -r; j <= r; j++) t += b[clamp(j, 0, h - 1) * w + i]; for (let j = 0; j < h; j++) { a[j * w + i] = t / n; t += b[Math.min(h - 1, j + r + 1) * w + i] - b[Math.max(0, j - r) * w + i] } }
  }
  return a;
}

/** the game's hexes: biome, road, river, walking hours and the cheapest way (same rules as js/world-gen.js) */
export function makeTiles(T) {
  const COST = { grass: 2, forest: 3, hills: 4, highland: 5, swamp: 4, snow: 3, mountain: Infinity, water: Infinity }, SPEED = [1, 1.5, 1.25];
  const at = (c, r) => { const i = c - T.c0, j = r - T.r0; if (i < 0 || j < 0 || i >= T.w || j >= T.h) return null; const k = j * T.w + i; return { c, r, biome: T.biomes[+T.biome[k]], road: +T.road[k], river: +T.river[k] } };
  const near = (c, r) => (r & 1 ? [[1, 0], [-1, 0], [0, -1], [1, -1], [0, 1], [1, 1]] : [[1, 0], [-1, 0], [-1, -1], [0, -1], [-1, 1], [0, 1]]).map(([a, b]) => at(c + a, r + b)).filter(Boolean);
  const hours = t => !t ? Infinity : (t.road ? COST[t.biome] / SPEED[t.road] : COST[t.biome] + (t.river ? 2 : 0)) / 2;   // half-size hexes take half the time
  function path(a, b, cost = hours) {
    const key = t => t.r * 1000 + t.c, D = new Map([[key(a), 0]]), P = new Map(), open = [[0, a]];
    while (open.length) {
      let m = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[m][0]) m = i;
      const [d, t] = open[m]; open[m] = open[open.length - 1]; open.pop(); if (d > D.get(key(t))) continue;
      if (t.c === b.c && t.r === b.r) { const out = [t]; let k = key(t); while (P.has(k)) { const q = P.get(k); out.unshift(q); k = key(q) } return { list: out, hours: d } }
      for (const n of near(t.c, t.r)) { const e = d + cost(n); if (e < (D.get(key(n)) ?? Infinity)) { D.set(key(n), e); P.set(key(n), t); open.push([e, n]) } }
    }
    return null;
  }
  const pick = (x, z) => { const r0 = Math.round(z / ROW) + HOME[1]; let best = null, bd = 9; for (let r = r0 - 1; r <= r0 + 1; r++) { const c0 = Math.round(x / 2 - (r & 1) * .5) + HOME[0]; for (let c = c0 - 1; c <= c0 + 1; c++) { const [a, b] = hexXZ(c, r), d = Math.hypot(a - x, b - z); if (d < bd) { bd = d; best = [c, r] } } } return at(...best) };
  return { T, at, near, hours, path, pick, pts: Object.fromEntries(T.pts.map(p => [p.id, p])) };
}

/** corners cut twice: hex centres become a soft line */
export function softLine(P, n = 2) { for (let k = 0; k < n; k++) { const o = [P[0]]; for (let i = 0; i + 1 < P.length; i++) { const [a, b] = P[i], [c, d] = P[i + 1]; o.push([a * .75 + c * .25, b * .75 + d * .25], [a * .25 + c * .75, b * .25 + d * .75]) } o.push(P[P.length - 1]); P = o } return P }

export async function makeGround(THREE, { near, far, tiles, tall = .5, towns = [] }) {
  near = unpack(near); far = unpack(far);
  const { w, h, s, x0, z0 } = near, n = w * h, UP = .01 / KM * tall, raw = blur(near.v, w, h, 1), farAt = sampler(far, far.v);
  const X = i => x0 + i * s, Z = j => z0 + j * s, each = f => { for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k++) f(k, X(i), Z(j), i, j) };
  // ---- masks from the hexes, softened
  const M = { water: new Float32Array(n), lake: new Float32Array(n), forest: new Float32Array(n), rock: new Float32Array(n), swamp: new Float32Array(n), snow: new Float32Array(n), hill: new Float32Array(n) };
  each((k, x, z) => { const t = tiles.pick(x, z); if (!t) return; if (t.river || t.biome === 'water') M.water[k] = 1; if (t.biome === 'water') M.lake[k] = 1; if (t.biome === 'forest') M.forest[k] = 1; if (t.biome === 'mountain') M.rock[k] = 1; if (t.biome === 'highland') M.rock[k] = .55; if (t.biome === 'swamp') M.swamp[k] = 1; if (t.biome === 'snow') M.snow[k] = 1; if (t.biome === 'hills') M.hill[k] = 1 });
  for (const q in M) M[q] = blur(M[q], w, h, q === 'water' || q === 'lake' ? 2 : 3);
  each((k, x, z) => { M.water[k] += (noise(x * .8, z * .8, 3) - .5) * .34 * smooth(.1, .5, M.water[k]) * (1 - M.lake[k]) });
  // ---- roads: the road hexes joined from Fernvale outward
  const home = tiles.at(...HOME), onRoad = t => t.road ? 1 : t.c === home.c && t.r === home.r ? 1 : 400, ends = [];
  for (const r of [tiles.T.r0 + 1, tiles.T.r0 + tiles.T.h - 2]) for (let c = tiles.T.c0; c < tiles.T.c0 + tiles.T.w; c++) { const t = tiles.at(c, r); if (t?.road === 1) { ends.push(t); break } }
  ends.push(tiles.at(tiles.pts.thornwatch.c, tiles.pts.thornwatch.r));
  const roads = ends.map((e, i) => { const p = tiles.path(home, e, onRoad); return { kind: i === 2 ? 'lane' : 'main', line: softLine(p.list.map(t => hexXZ(t.c, t.r)), 3) } });
  const RD = new Float32Array(n).fill(2.5), RH = new Float32Array(n);
  // ---- heights
  const H = new Float32Array(n), L = new Float32Array(n); each((k, x, z) => { H[k] = Math.max(raw[k] * UP, .3) });
  const calm = blur(H, w, h, 9); for (let k = 0; k < n; k++) L[k] = calm[k] - .22;
  each((k, x, z) => {   // hills roll a little, plains breathe
    H[k] += (noise(x * .35, z * .35, 9) - .5) * .35 + M.hill[k] * smooth(.25, .8, noise(x * .42, z * .42, 21)) * .9;
  });
  for (const t of towns) each((k, x, z) => { const d = Math.hypot(x - t.x, z - t.z), q = 1 - smooth(t.r, t.r + 3.5, d); if (q > 0) { t.y ??= calm[Math.round((t.z - z0) / s) * w + Math.round((t.x - x0) / s)] + .12; H[k] = mix(H[k], t.y, q) } });
  const lv = sampler(near, calm);
  for (const R of roads) for (let q = 0; q + 1 < R.line.length; q++) {
    const [ax, az] = R.line[q], [bx, bz] = R.line[q + 1], dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1, wide = R.kind === 'lane' ? .12 : 0;
    const i0 = Math.max(0, ((Math.min(ax, bx) - 2.6 - x0) / s) | 0), i1 = Math.min(w - 1, ((Math.max(ax, bx) + 2.6 - x0) / s) | 0), j0 = Math.max(0, ((Math.min(az, bz) - 2.6 - z0) / s) | 0), j1 = Math.min(h - 1, ((Math.max(az, bz) + 2.6 - z0) / s) | 0);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = X(i), z = Z(j), u = clamp(((x - ax) * dx + (z - az) * dz) / l2, 0, 1), px = ax + dx * u, pz = az + dz * u, d = Math.hypot(x - px, z - pz) + wide, k = j * w + i; if (d < RD[k]) { RD[k] = d; RH[k] = lv(px, pz) + .1 } }
  }
  each((k, x, z) => {
    const m = M.water[k], inW = smooth(.38, .6, m), bank = smooth(.08, .34, m);
    H[k] = mix(H[k], Math.max(L[k] + .1, mix(H[k], L[k] + .12, bank * .8)), bank);
    H[k] = mix(H[k], L[k] - .2 - .5 * smooth(.6, 1, M.lake[k]), inW);
    const g = 1 - smooth(.55, 1.5, RD[k]); if (g > 0) H[k] = mix(H[k], RH[k] - .05 * (1 - smooth(.1, .5, RD[k])), g);
    const e = Math.min(x - x0, x0 + (w - 1) * s - x, z - z0, z0 + (h - 1) * s - z); if (e < 6) H[k] = mix(farAt(x, z) * UP, H[k], smooth(.5, 6, e));
  });
  const heightAt = sampler(near, H), levelAt = sampler(near, L), roadAt = sampler(near, RD), mask = Object.fromEntries(Object.entries(M).map(([q, v]) => [q, sampler(near, v)]));
  const slopeAt = (x, z) => Math.hypot(heightAt(x + .3, z) - heightAt(x - .3, z), heightAt(x, z + .3) - heightAt(x, z - .3)) / .6;
  // ---- two pictures the shader reads: distance to the road, water, forest, rock · swamp, snow, town, hill
  const pic = f => { const d = new Uint8Array(n * 4); each((k, x, z) => { const v = f(k, x, z); for (let c = 0; c < 4; c++) d[k * 4 + c] = clamp(v[c], 0, 1) * 255 }); const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t };
  const A = pic(k => [RD[k] / 2.5, M.water[k], M.forest[k], M.rock[k]]), B = pic((k, x, z) => [M.swamp[k], Math.max(M.snow[k], smooth(66, 88, raw[k] * .01 + (noise(x * .3, z * .3, 5) - .5) * 14)), Math.max(0, ...towns.map(t => 1 - smooth(t.r * .55, t.r * 1.1, Math.hypot(x - t.x, z - t.z)))), M.hill[k]]);
  const tex = async (f) => { const t = await texture3d(THREE, 'assets/terrain/ground/' + f + '.webp'); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t };
  const [grass, dirt, moss] = await Promise.all(['grass-lush', 'dirt', 'moss'].map(tex));
  const u = { mA: { value: A }, mB: { value: B }, tGrass: { value: grass }, tDirt: { value: dirt }, tMoss: { value: moss }, clayLumps: { value: lumpTexture(THREE) }, box: { value: new THREE.Vector4(x0, z0, w * s, h * s) }, grid: { value: 0 }, hov: { value: new THREE.Vector3(0, 0, 0) }, hovC: { value: new THREE.Color(1, .86, .5) } };
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .8 });
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 wP;varying vec3 wN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nwP=position;wN=normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 wP;varying vec3 wN;uniform sampler2D mA,mB,tGrass,tDirt,tMoss,clayLumps;uniform vec4 box;uniform float grid;uniform vec3 hov,hovC;
      vec3 lum3(vec2 q){return texture2D(clayLumps,q).rgb-.5;}
      float gRough=.8;float gRoad=0.;
      // a picture of soil seen twice, turned and at another size, mixed by slow noise: no pattern repeats
      vec3 two(sampler2D t,vec2 p,float k){vec2 q=mat2(.83,.56,-.56,.83)*p;return mix(texture2D(t,p*.23,1.2).rgb,texture2D(t,q*.151+.37,1.2).rgb,k);}
      float lumi(vec3 c){return dot(c,vec3(.3,.59,.11));}
      vec2 hexOf(vec2 p){vec2 r=vec2(2.,3.4641016);vec2 a=mod(p+r*.5,r)-r*.5,b=mod(p,r)-r*.5;return dot(a,a)<dot(b,b)?a:b;}`)
      .replace('#include <map_fragment>', `{
      vec2 uvm=(wP.xz-box.xy+.125)/box.zw;vec4 a=texture2D(mA,uvm),b=texture2D(mB,uvm);
      vec3 n1=lum3(wP.xz*.021),n2=lum3(wP.zx*.083+.3),n3=lum3(wP.xz*.31),n4=lum3(wP.zx*1.13);
      float k=smoothstep(-.18,.18,n2.x+n3.y*.4),edge=n3.x*.5+n4.y*.36;
      vec3 g=two(tGrass,wP.xz,k),d=two(tDirt,wP.zx,k),m=two(tMoss,wP.xz+7.,k);
      float gl=clamp(lumi(g)/.16,.45,1.7),dl=clamp(lumi(d)/.24,.5,1.6),ml=clamp(lumi(m)/.12,.5,1.6);
      vec3 meadow=mix(vec3(.150,.205,.050),vec3(.265,.285,.075),smoothstep(-.35,.4,n1.x*1.4+n2.y));   // warm and cool grass in wide patches
      meadow=mix(meadow,vec3(.33,.275,.105),smoothstep(.12,.42,n2.z+n1.z*.8)*.55);
      vec3 c=meadow*mix(1.,gl,.55);
      vec3 wood=mix(vec3(.085,.115,.035),vec3(.145,.125,.05),smoothstep(-.2,.3,n3.z+n2.x))*mix(1.,ml,.6);
      c=mix(c,wood,smoothstep(.30,.62,a.b+edge*.45));
      c=mix(c,mix(vec3(.12,.135,.06),vec3(.20,.17,.085),.5+n3.x)*mix(1.,ml,.5),smoothstep(.35,.65,b.r+edge*.5)*.85);
      float up=normalize(wN).y;
      vec3 stone=mix(vec3(.255,.225,.185),vec3(.40,.355,.29),smoothstep(-.3,.35,lum3(vec2(wP.y*.35+n2.x*.5,wP.x*.05+wP.z*.05)).x+n3.x*.5))*mix(1.,dl,.35);
      float steep=smoothstep(.90,.72,up+n3.y*.14)+smoothstep(.55,.95,a.a+edge*.5)*smoothstep(.985,.90,up)*.8;c=mix(c,stone,clamp(steep,0.,1.));
      float sn=smoothstep(.35,.6,b.g+edge*.35)*smoothstep(.48,.74,up+n3.x*.12);c=mix(c,vec3(.80,.83,.88),sn);
      float shore=smoothstep(.20,.42,a.g+edge*.16);vec3 sand=mix(vec3(.40,.32,.19),vec3(.30,.235,.14),.5+n3.y)*mix(1.,dl,.5);c=mix(c,sand,shore);
      float rd=a.r*2.5;gRoad=1.-smoothstep(.40,.56,rd+edge*.34);float verge=1.-smoothstep(.5,.95,rd+edge*.6);
      vec3 soil=mix(vec3(.36,.255,.145),vec3(.47,.35,.21),smoothstep(-.3,.3,n3.x+n2.y))*mix(1.,dl,.65);
      float rut=smoothstep(.10,.0,abs(rd-.21+n3.z*.05));soil*=1.-.22*rut;
      c=mix(c,mix(c,vec3(.27,.215,.10),.6),verge);c=mix(c,soil,gRoad);
      float sq=smoothstep(.35,.65,b.b+edge*.4);c=mix(c,soil*vec3(1.05,1.03,1.),sq*.85);
      c*=1.+n3.z*.22;
      vec2 hp=hexOf(wP.xz);float he=1.-max(abs(hp.x),dot(abs(hp),vec2(.5,.8660254))),aw=fwidth(he)*1.2;
      c=mix(c,c*.45,(1.-smoothstep(.012,.03+aw,he))*grid*.7);
      vec2 o=wP.xz-hov.xy;float hh=1.-max(abs(o.x),dot(abs(o),vec2(.5,.8660254)));
      if(hov.z>0.&&hh>0.){float ring=1.-smoothstep(.05,.09+aw,abs(hh-.10));c=mix(c,hovC,(ring*.85+.13)*hov.z);}
      diffuseColor.rgb=c;gRough=mix(.82,.7,shore);}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      {vec3 q=lum3(wP.xz*.42+wP.y*vec2(.31,.53))+.7*lum3(wP.zx*1.27+wP.y*vec2(1.1,.7))+.5*lum3(wP.xz*3.3);normal=normalize(normal+mat3(viewMatrix)*q*mix(.62,.40,gRoad));}`)
      .replace('#include <lights_physical_fragment>', 'roughnessFactor=gRough;\n#include <lights_physical_fragment>');
  };
  // ---- the mesh, in squares the camera can skip
  const group = new THREE.Group(), Q = 32, nx = (i, j) => [(H[j * w + Math.max(0, i - 1)] - H[j * w + Math.min(w - 1, i + 1)]) / (2 * s), (H[Math.max(0, j - 1) * w + i] - H[Math.min(h - 1, j + 1) * w + i]) / (2 * s)];
  for (let cj = 0; cj < h - 1; cj += Q) for (let ci = 0; ci < w - 1; ci += Q) {
    const a = Math.min(Q, w - 1 - ci), b = Math.min(Q, h - 1 - cj), P = new Float32Array((a + 1) * (b + 1) * 3), N = new Float32Array(P.length), I = []; let lo = 1e9, hi = -1e9;
    for (let j = 0, p = 0; j <= b; j++) for (let i = 0; i <= a; i++, p += 3) { const y = H[(cj + j) * w + ci + i], [gx, gz] = nx(ci + i, cj + j), l = Math.hypot(gx, 1, gz); P[p] = X(ci + i); P[p + 1] = y; P[p + 2] = Z(cj + j); N[p] = gx / l; N[p + 1] = 1 / l; N[p + 2] = gz / l; lo = Math.min(lo, y); hi = Math.max(hi, y); if (i < a && j < b) { const o = j * (a + 1) + i; I.push(o, o + a + 1, o + 1, o + 1, o + a + 1, o + a + 2) } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setIndex(I); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.castShadow = hi - lo > 1.2; m.name = 'ground'; group.add(m);
  }
  group.add(water(THREE, { w, h, s, X, Z, M, L, u }), farLand(THREE, far, near, farAt, UP, tiles));
  return { group, u, heightAt, levelAt, roadAt, slopeAt, mask, roads, bounds: { x0: x0 + 2, x1: X(w - 1) - 2, z0: z0 + 2, z1: Z(h - 1) - 2 } };
}

function water(THREE, { w, h, s, X, Z, M, L, u }) {
  const id = new Map(), P = [], K = [], I = [], st = 2, v = (i, j) => { const k = j * w + i; if (id.has(k)) return id.get(k); id.set(k, P.length / 3); P.push(X(i), L[k], Z(j)); K.push(M.water[k]); return P.length / 3 - 1 };
  for (let j = 0; j + st < h; j += st) for (let i = 0; i + st < w; i += st) { if (Math.max(M.water[j * w + i], M.water[j * w + i + st], M.water[(j + st) * w + i], M.water[(j + st) * w + i + st]) < .22) continue; const a = v(i, j), b = v(i + st, j), c = v(i, j + st), d = v(i + st, j + st); I.push(a, c, b, b, c, d) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('wet', new THREE.Float32BufferAttribute(K, 1)); g.setIndex(I); g.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .28 }); m.userData.t = { value: 0 };
  m.onBeforeCompile = sh => { sh.uniforms.clayLumps = u.clayLumps; sh.uniforms.time = m.userData.t;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float wet;varying float vWet;varying vec3 wP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWet=wet;wP=position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vWet;varying vec3 wP;uniform sampler2D clayLumps;uniform float time;vec3 lum3(vec2 q){return texture2D(clayLumps,q).rgb-.5;}')
      .replace('#include <map_fragment>', `{if(vWet<.37)discard;vec3 a=lum3(wP.xz*.16+vec2(time*.010,time*.016)),b=lum3(wP.zx*.47-vec2(time*.020,time*.012));float d=smoothstep(.40,.95,vWet+a.x*.2);
       vec3 c=mix(vec3(.10,.26,.27),vec3(.028,.12,.17),d);float line=smoothstep(.02,.30,a.y+b.x*.7);c=mix(c,vec3(.13,.30,.32),line*.45);
       float foam=smoothstep(.055,.0,abs(vWet-.47+b.y*.07+.012*sin(time*1.1+wP.x*2.)));c=mix(c,vec3(.72,.78,.72),foam*.7);diffuseColor.rgb=c;}`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{vec3 L=lum3(wP.xz*.55+vec2(time*.03,time*.02))+lum3(wP.zx*1.3-vec2(time*.03,0.))*.6;normal=normalize(normal+mat3(viewMatrix)*L*.38);}') };
  const o = new THREE.Mesh(g, m); o.name = 'water'; o.receiveShadow = true; return o;
}

/** the land beyond the walkable part: only scenery */
function farLand(THREE, F, N, farAt, UP) {
  const { w, h, s, x0, z0, v } = F, P = new Float32Array(w * h * 3), C = new Float32Array(w * h * 3), I = [], nx0 = N.x0 + 1.6, nx1 = N.x0 + (N.w - 1) * N.s - 1.6, nz0 = N.z0 + 1.6, nz1 = N.z0 + (N.h - 1) * N.s - 1.6, c = new THREE.Color(), q = new THREE.Color();
  for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k++) { const x = x0 + i * s, z = z0 + j * s, r = v[k] * .01, y = v[k] * UP, sl = Math.hypot(v[k] - v[k + (i < w - 1 ? 1 : -1)], v[k] - v[k + (j < h - 1 ? w : -w)]) * UP / s; P.set([x, y - (x > nx0 && x < nx1 && z > nz0 && z < nz1 ? 1.5 : .02), z], k * 3);
    c.setRGB(.17, .215, .06).lerp(q.setRGB(.085, .12, .04), smooth(.45, .6, noise(x * .07, z * .07, 2))).lerp(q.setRGB(.33, .29, .24), Math.max(smooth(.16, .4, sl), smooth(34, 60, r))).lerp(q.setRGB(.8, .83, .88), smooth(56, 92, r + noise(x * .2, z * .2, 4) * 14) * (1 - .75 * smooth(.32, .62, sl))); if (r < 1.2) c.lerp(q.setRGB(.38, .31, .19), .7); C.set([c.r, c.g, c.b], k * 3) }
  const inside = k => { const x = P[k * 3], z = P[k * 3 + 2]; return x > nx0 && x < nx1 && z > nz0 && z < nz1 };
  for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) { const a = j * w + i; if (inside(a) && inside(a + 1) && inside(a + w) && inside(a + w + 1)) continue; I.push(a, a + w, a + 1, a + 1, a + w, a + w + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
  const G = new THREE.Group(), m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 })); m.name = 'far'; G.add(m);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x17505c, roughness: .4 })); sea.position.y = 0; G.add(sea); return G;
}
