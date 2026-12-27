// Everything that stands on the 3D world map · 24 Dec 2026: trees, towns, camps, stones and grass.
// Each thing is one picture of the towns' own R20 model, taken from three heights of the camera by day and by night (tools/world-map-3d/minis/bake.cjs),
// turned to the camera: 2 triangles instead of tens of thousands (the first trial drew 3.6 million a frame: 12 fps on the user's computer).
// It keeps true depth, so the hero walks behind and in front of it, and it throws a shadow.
import { get3d, texture3d } from '../town3d/fetch3d.js';
import { hash, noise, hexXZ, smooth, MIST, ROW } from './land.js';

const DIR = 'assets/village-town/3d-world/', TREES = ['tree-oak', 'tree-round', 'tree-round-b', 'tree-birch', 'tree-pine', 'tree-pine-b'], CELL = 16;
const STAND = new Set(['hamlet', 'outpost', 'tower', 'ruins', 'shrine', 'camp', 'merchant']);
export const reachOf = p => p.city ? 6.2 : p.at ? 4.4 : p.town ? 5.2 : 1.5;

export async function loadMinis(THREE) {
  const [T, places, day, night] = await Promise.all([get3d('data/world-r20/minis.json', { as: 'json' }), get3d('data/world-r20/places.json', { as: 'json' }), texture3d(THREE, DIR + 'minis-day.webp'), texture3d(THREE, DIR + 'minis-night.webp')]);
  for (const t of [day, night]) { t.flipY = false; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.premultiplyAlpha = false }
  day.anisotropy = 2; const names = Object.keys(T.items), id = Object.fromEntries(names.map((n, i) => [n, i])), rows = names.length, d = new Float32Array(12 * rows * 4);   // a row for each thing: 6 pictures (2 turns × 3 heights) × 2 dots
  names.forEach((n, r) => { const P = T.items[n].p; for (let q = 0; q < 6; q++) { const p = P[q % P.length]; d.set([p[0] / T.w, p[1] / T.h, p[2] / T.w, p[2] / T.h, p[3], p[4], p[5], 0], (r * 12 + q * 2) * 4) } });
  const table = new THREE.DataTexture(d, 12, rows, THREE.RGBAFormat, THREE.FloatType); table.needsUpdate = true;
  return { T, id, places, day, night, table, wide: n => T.items[n].p[0][3], tall: n => T.items[n].h };
}

export function makeMinis(THREE, S, { land, data, places, gone, stands, small = true }) {
  const { u } = land, { id } = data, U = { ...u, day: { value: data.day }, night: { value: data.night }, table: { value: data.table }, dark: { value: 0 }, tint: { value: new THREE.Color(1, 1, 1) }, haze: u.haze ??= { value: new THREE.Color() }, reach: u.reach ??= { value: new THREE.Vector2(60, 300) }, sunTo: { value: new THREE.Vector3(0, 1, 0) }, hero: { value: new THREE.Vector3(0, -99, 0) }, cam: { value: new THREE.Vector3() } };
  const HEAD = `attribute vec4 spot;attribute vec4 kind;uniform sampler2D table;varying vec2 vT;varying vec2 vC;`;
  const CORNER = `int item=int(kind.x+.5),pose=int(kind.y+.5)*3+(rise<.60?0:rise<.89?1:2);vec4 r0=texelFetch(table,ivec2(pose*2,item),0),r1=texelFetch(table,ivec2(pose*2+1,item),0);
     vec2 q=position.xy;float m=r1.x*spot.w;vC=q;vT=r0.xy+vec2(kind.z<0.?1.-q.x:q.x,1.-q.y)*r0.zw;float ax=kind.z<0.?1.-r1.y:r1.y;vec3 right=normalize(cross(vec3(0.,1.,0.),to)),up=cross(to,right);
     vec3 p=spot.xyz+right*(q.x-ax)*m+up*(q.y-r1.z)*m;`;
  const mat = new THREE.ShaderMaterial({ uniforms: U, alphaToCoverage: true, shadowSide: THREE.DoubleSide, vertexShader: `${HEAD}varying vec3 vP;varying float vD,vCold;uniform vec3 hero;uniform sampler2D mFog;uniform vec4 fogBox;uniform float open;
    void main(){vec3 to=normalize(cameraPosition-spot.xyz);float rise=asin(to.y);${CORNER}vP=spot.xyz;vCold=kind.w;
     float seen=max(open,texture2D(mFog,(spot.xz-fogBox.xy)/fogBox.zw).r);
     vec4 e=viewMatrix*vec4(p,1.);vD=-e.z;gl_Position=projectionMatrix*e;
     // depth: the foot of the picture lies on the ground in front, the top stands over the middle, like the real thing
     vec4 f=viewMatrix*vec4(p+to*(q.y<.5?r1.z*m/max(.3,tan(rise))+.12:.12),1.);vec4 g=projectionMatrix*f;gl_Position.z=g.z/g.w*gl_Position.w;
     if(seen<.3)gl_Position=vec4(2.,2.,2.,1.);}`,
    fragmentShader: `varying vec2 vT,vC;varying vec3 vP;varying float vD,vCold;uniform sampler2D day,night,clayLumps;uniform float dark;uniform vec3 tint,haze;uniform vec2 reach;${MIST}
    void main(){vec4 a=texture2D(day,vT,-.4);float w=fwidth(a.a);a.a=clamp((a.a-.45)/max(w,.02)+.5,0.,1.);if(a.a<.05)discard;
     vec3 c=pow(a.rgb,vec3(2.2))*2.;if(dark>.01)c=mix(c,pow(texture2D(night,vT).rgb,vec3(2.2))*2.,dark);c*=tint;
     float l=dot(c,vec3(.3,.6,.1));if(vCold<0.)c=mix(c,l*vec3(1.05,1.05,.42),.5)*.72;   // the birch is too bright a green from afar
     c=mix(c,vec3(.80,.86,.95)*(l*1.5+.10),max(vCold,0.)*smoothstep(.05,.45,l+vC.y*.25));
     c*=mix(.62,1.,smoothstep(.0,.30,vC.y));c=mix(c,haze,smoothstep(reach.x,reach.y,vD)*.9);float s=seenAt(vP.xz);a.a*=smoothstep(.38,.62,s);if(a.a<.05)discard;gl_FragColor=vec4(c*mix(.72,1.,smoothstep(.7,.95,s)),a.a);}` });
  // in the shadow picture the same thing is turned to the sun
  const shade = new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: `${HEAD}uniform vec3 sunTo;void main(){vec3 to=sunTo;float rise=asin(to.y);${CORNER}gl_Position=projectionMatrix*viewMatrix*vec4(p-to*.3,1.);}`,
    fragmentShader: `#include <packing>\nvarying vec2 vT;uniform sampler2D day;void main(){if(texture2D(day,vT).a<.5)discard;gl_FragColor=packDepthToRGBA(gl_FragCoord.z);}` });
  const quad = new THREE.PlaneGeometry(1, 1).translate(.5, .5, 0);
  function mesh(list) {
    const g = new THREE.InstancedBufferGeometry(); g.index = quad.index; g.setAttribute('position', quad.attributes.position); const a = new Float32Array(list.length * 4), b = new Float32Array(a.length); let lo = 1e9, hi = -1e9, x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    list.forEach(({ n, x, y, z, s, turn = 0, flip, cold = 0 }, i) => { a.set([x, y, z, s], i * 4); b.set([id[n], turn, flip ? -1 : 1, cold], i * 4); lo = Math.min(lo, y); hi = Math.max(hi, y + 4); x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z) });
    g.setAttribute('spot', new THREE.InstancedBufferAttribute(a, 4)); g.setAttribute('kind', new THREE.InstancedBufferAttribute(b, 4)); g.instanceCount = list.length;
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3((x0 + x1) / 2, (lo + hi) / 2, (z0 + z1) / 2), Math.hypot(x1 - x0, hi - lo, z1 - z0) / 2 + 3);
    const m = new THREE.Mesh(g, mat); m.customDepthMaterial = shade; m.castShadow = true; m.name = 'minis'; return m;
  }

  // ---- places: big buildings at the back, homes round them, everything off the road and out of the water
  const near = (x, z, r) => places.some(p => Math.hypot(x - p.x, z - p.z) < p.r + r), fixed = [];
  const spotFor = (p, key, k, want, room, taken) => { let best = null, bs = 1e9; for (let i = 0; i < 90; i++) { const a = hash(k * 97 + i, key, 5) * 6.283, d = Math.sqrt(hash(k * 97 + i, key, 6)) * p.r * .92, x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d * .94; if (p.r > 3 && (land.roadAt(x, z) < .5 + room * .42 || land.mask.water(x, z) > .25)) continue; let c = want(x - p.x, z - p.z, d); if (p.r > 3) { const dx = Math.abs(x - p.x), dz = z - p.z; if (d < .9 + room * .5) c += 14; if (room > 1.2 && dz > 0 && dz < 4.4 && dx < .5 + room * .5) c += p.few ? 40 : 10 }   // the square where the hero stands, and the view into it, stay open
      for (const t of taken) { const g = Math.hypot(x - t.x, (z - t.z) * 1.25) - (room + t.room) * .5; if (g < 0) c += 6 - g * 9 } if (c < bs) { bs = c; best = { x, z, room } } } return best };
  for (const p of places) {
    const [big, homes, bits] = data.places[p.id] || [[], [], []], taken = [], key = Math.round(p.x * 31 + p.z * 17), cold = land.mask.snow(p.x, p.z) > .4 ? .55 : 0;
    const put = (n, k, room, want, flip) => { const q = spotFor(p, key, k, want, room, taken); if (!q) return; taken.push(q); const s = Math.min(room / data.wide(n) * 1.12, .42); fixed.push({ n, x: q.x, y: land.heightAt(q.x, q.z) - .03, z: q.z, s, flip, cold }) };
    if (p.r < 3) { big.forEach((n, i) => put(n, i, i ? 1.3 : 2.1, (x, z) => Math.hypot(x - i * 1.1, z + .7))); bits.forEach((n, i) => put(n, 20 + i, .8, (x, z) => Math.hypot(x, z - .7) * .4)); continue }
    big.forEach((n, i) => put(n, i, i ? 3 : p.city ? 4.2 : 3.6, (x, z, d) => Math.abs(d - (i ? p.r * .55 : p.r * .4)) + (i ? 0 : Math.max(0, z + 1) * .8)));
    const many = p.city ? 17 : p.few ? 3 : 10; for (let i = 0; i < many; i++) put(homes[i % homes.length], 40 + i, 2.35, (x, z, d) => Math.abs(d - p.r * (i % 3 ? .82 : .5)) * .5, hash(key, i, 8) < .5);
    bits.concat(bits.slice(0, 1)).forEach((n, i) => put(n, 80 + i, .95, (x, z, d) => d * .3));
  }
  const fixedMesh = fixed.length ? mesh(fixed) : null; if (fixedMesh) S.add(fixedMesh);
  const lamps = places.filter(p => p.r > 3);

  // ---- squares of wood, made when the camera comes near
  // what stands alone (a den, a hamlet, a shrine) keeps the wood in front of it open, or nobody would see it
  const glade = new Set(), clearing = (x, z, r) => { for (let q = -1; q <= 3; q++) for (let k = -2; k <= 2; k++) { const [c, j] = land.pick(x + k * 1.0, z + q * ROW * .9); const [hx, hz] = hexXZ(c, j); if (Math.abs(hx - x) <= r - Math.max(0, hz - z) * .2 && hz - z < r + 2.2) glade.add(c + ',' + j) } };
  for (const p of places) if (p.r < 3) clearing(p.x, p.z, 2.3); for (const k of stands.keys()) { const [c, r] = k.split(',').map(Number); clearing(...hexXZ(c, r), 1.7) }
  for (const t of land.all) if (t.enc && STAND.has(t.enc.type)) clearing(...hexXZ(t.c, t.r), 1.7);
  const cells = new Map(), free = (x, z, r) => !near(x, z, r) && land.roadAt(x, z) > .72 + r * .4 && land.mask.water(x, z) < .3;
  function fill(i, j) {
    const list = [], add = (n, x, z, s, o) => list.push({ n, x, y: land.heightAt(x, z) - .05, z, s, ...o });
    const r0 = Math.ceil(j * CELL / ROW), r1 = Math.ceil((j + 1) * CELL / ROW), c0 = i * CELL / 2 - 1, c1 = c0 + CELL / 2 + 1;
    for (let r = r0; r < r1; r++) for (let c = Math.floor(c0); c <= c1; c++) { const t = land.at(c, r); if (!t || t.biome === 'water') continue; const [hx, hz] = hexXZ(c, r); if (hx < i * CELL || hx >= (i + 1) * CELL) continue;
      const wood = t.biome === 'forest', edge = wood && land.around(t).some(n => n.biome !== 'forest'), high = land.heightAt(hx, hz), snow = land.mask.snow(hx, hz), chill = smooth(130, 50, hz) * .5 + smooth(1.8, 4, high) + snow + (noise(hx * .09, hz * .09, 7) - .5) * 1.1, q0 = hash(c, r, 1);
      const n = glade.has(c + ',' + r) || !t.poi && (t.enc && STAND.has(t.enc.type) || stands.has(c + ',' + r)) ? 0 : wood ? edge ? 3 : 4 : t.biome === 'grass' ? q0 < .10 ? 1 : 0 : /hills|highland/.test(t.biome) ? q0 < .5 ? 1 : 0 : /swamp|snow/.test(t.biome) ? q0 < .25 ? 1 : 0 : 0, cold = snow > .45 ? .75 : 0;
      for (let k = 0; k < n; k++) { const a = (k + hash(c, r, k + 10) * .7) / n * 6.283, d = .55 + hash(c, r, k + 20) * .45, x = hx + Math.cos(a) * d, z = hz + Math.sin(a) * d * .92; if (!free(x, z, .5) || land.slopeAt(x, z) > .95) continue;
        const q = hash(c, r, k + 30), kind = chill > .75 || t.biome === 'highland' ? q < .55 ? 'tree-pine' : 'tree-pine-b' : chill > .3 && q < .45 ? 'tree-pine-b' : q < .42 ? 'tree-oak' : q < .68 ? 'tree-round' : q < .95 ? 'tree-round-b' : 'tree-birch';
        add(kind, x, z, (1.95 + hash(c, r, k + 50) * .95) / data.tall(kind), { turn: hash(c, r, k + 40) < .5 ? 0 : 1, flip: hash(c, r, k + 45) < .5, cold: cold || (kind === 'tree-birch' ? -1 : 0) }) }
      if (!stands.has(c + ',' + r) && !(t.enc && STAND.has(t.enc.type)) && hash(c, r, 60) < ({ hills: .5, highland: .7, mountain: .7, stone: .8, ash: .3 }[t.biome] || .06)) { const x = hx + hash(c, r, 61) * 1.4 - .7, z = hz + hash(c, r, 62) * 1.4 - .7; if (free(x, z, .2)) add(hash(c, r, 63) < .5 ? 'farm-boulder' : 'farm-rocks', x, z, .30 + hash(c, r, 65) * .35, { flip: hash(c, r, 64) < .5, cold }) }
      if (!glade.has(c + ',' + r) && (wood || !cold && hash(c, r, 70) < .08)) for (let k = 0; k < (edge ? 2 : 1); k++) { const x = hx + hash(c, r, 71 + k) * 1.8 - .9, z = hz + hash(c, r, 75 + k) * 1.6 - .8; if (free(x, z, .1)) add('plant-bush', x, z, .24 + hash(c, r, 83 + k) * .16, { flip: hash(c, r, 79 + k) < .5, cold }) }
      const own = t.enc && STAND.has(t.enc.type) && !gone(t) ? t.enc.type === 'hamlet' ? 'caravan' : t.enc.type : stands.get(c + ',' + r); if (own && !t.poi) { const [A, B, C] = data.places[own]; let k = 0; for (const [L, w] of [[A, 1.7], [B, 1.6], [C, .8]]) for (const n of L) { const a = 3.6 + k * 1.9, d = k ? .85 : .35; add(n, hx + Math.cos(a) * d, hz + Math.sin(a) * d * .8, Math.min(.42, w / data.wide(n)), { cold: cold * .7 }); k++ } } }
    return list.length ? mesh(list) : null;
  }
  /** makes and drops squares round the point looked at · returns how many are still missing */
  function look(at, reach, most = 1) {
    const ci = Math.floor(at.x / CELL), cj = Math.floor(at.z / CELL), R = Math.ceil(reach / CELL), want = [];
    for (let j = cj - R; j <= cj + Math.ceil(R * .6); j++) for (let i = ci - R; i <= ci + R; i++) { if (i < 0 || j < 0 || i * CELL > land.bounds.x1 || j * CELL > land.bounds.z1 || Math.hypot(i - ci, j - cj) > R + .5) continue; const k = i + ',' + j; if (!cells.has(k)) want.push([Math.hypot(i - ci, j - cj), i, j, k]) }
    for (const [, i, j, k] of want.sort((a, b) => a[0] - b[0]).slice(0, most)) { const m = fill(i, j); if (m) S.add(m); cells.set(k, m) }
    if (cells.size > 900) for (const [k, m] of cells) { const [i, j] = k.split(',').map(Number); if (Math.hypot(i - ci, j - cj) > R + 8) { if (m) { S.remove(m); m.geometry.dispose() } cells.delete(k) } }
    return Math.max(0, want.length - most);
  }
  function redo(t) { const [x, z] = hexXZ(t.c, t.r), k = Math.floor(x / CELL) + ',' + Math.floor(z / CELL), m = cells.get(k); if (m) { S.remove(m); m.geometry.dispose() } cells.delete(k) }
  const showTrees = on => { for (const m of cells.values()) if (m) m.visible = on };

  // ---- grass round the hero: the same few thousand blades follow the camera, the graphics card finds their ground
  let grass = null;
  if (small) {
    const N = 5200, SIZE = 44, g = new THREE.InstancedBufferGeometry(), P = [], Y = []; for (let b = 0; b < 4; b++) { const a = b * 1.7, l = .05 + (b % 3) * .05, h = .16 + (b * 7 % 5) * .025, c = Math.cos(a), s = Math.sin(a), o = .035; P.push(s * o - c * .022, 0, c * o + s * .022, s * o + c * .022, 0, c * o - s * .022, s * (o + l), h, c * (o + l)); Y.push(0, 0, 1) }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('up', new THREE.Float32BufferAttribute(Y, 1)); const q = new Float32Array(N * 4); for (let i = 0; i < N; i++) q.set([hash(i, 1) * SIZE, hash(i, 2) * SIZE, hash(i, 3) * 6.28, hash(i, 4)], i * 4); g.setAttribute('spot', new THREE.InstancedBufferAttribute(q, 4)); g.instanceCount = N;
    grass = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...U, at: { value: new THREE.Vector2() }, sunC: { value: new THREE.Color(1, 1, 1) } }, side: THREE.DoubleSide, vertexShader: `attribute float up;attribute vec4 spot;uniform vec2 at;uniform sampler2D mA,mB,mE,mH;uniform vec4 box;varying vec3 vP,vC;varying float vD;
      void main(){vec2 p=mod(spot.xy-at,${SIZE}.)-${SIZE / 2}.+at,t=(p-box.xy)/box.zw;vec4 a=texture2D(mA,t),b=texture2D(mB,t),e=texture2D(mE,t);float h=texture2D(mH,t).r;vec2 d=vec2(.8,0.);float slope=abs(texture2D(mH,(p+d-box.xy)/box.zw).r-h)+abs(texture2D(mH,(p+d.yx-box.xy)/box.zw).r-h);
       float patch_=sin(p.x*.61+sin(p.y*.37)*2.)*sin(p.y*.53+1.3);float k=(.75+spot.w*.7)*step(.22,a.r)*step(a.g,.24)*step(b.g,.4)*step(b.b,.5-spot.w*.4)*step(max(e.r,e.g),.35)*step(slope,.55)*step(-.35+spot.w*.6,patch_)*(1.-smoothstep(${SIZE / 2 - 5}.,${SIZE / 2}.,length(p-at)));
       float c=cos(spot.z),s=sin(spot.z);vec3 q=position*k*1.15;q.xz=mat2(c,-s,s,c)*q.xz;vP=vec3(p.x,h,p.y);vC=mix(vec3(.095,.125,.03),mix(vec3(.27,.32,.08),vec3(.42,.38,.13),spot.w*.8),up)*mix(1.,.55,smoothstep(.4,.6,a.b));vec4 e4=viewMatrix*vec4(vP+q-vec3(0.,.02,0.),1.);vD=-e4.z;gl_Position=k<=0.?vec4(2.,2.,2.,1.):projectionMatrix*e4;}`,
      fragmentShader: `varying vec3 vP,vC;varying float vD;uniform vec3 sunC;uniform sampler2D clayLumps;${MIST}void main(){gl_FragColor=vec4(inMist(vC*sunC,vP),1.);}` })); grass.frustumCulled = false; grass.name = 'grass'; S.add(grass);
  }
  return { U, look, redo, showTrees, grass, lamps, cells, fixed };
}
