/* v98.1558 · sculpted pieces of the R19 battle scenes (js/field-r19.js): pressed-clay rocks, cliff courses, laid walls, palisades, pillars, tents, stalls, planks, crystals.
   Pieces that repeat (stones, stakes, planks) are instanced: put(kind, …) collects them, flush() builds the meshes. Every piece carries the id of the field cell it belongs to,
   so the photograph can later be cut into "what stands on this cell". 1 unit = 1 town metre. */
import { clayWalls } from './town3d/clay.js';

export function makeKit(THREE, PR, tex) {
  const { Geo, rnd, rr, pick, reseed, C, mul } = PR, TAU = Math.PI * 2, { sin, cos, abs, max, min, pow, hypot, PI } = Math;
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ---------- materials ---------- */
  /* rock: painted stone picture laid from three sides, colour per piece, moss (or ash, snow …) settling on what faces the sky */
  const rock = { moss: { value: new THREE.Color(0x6f7f3a) }, mossK: { value: .55 }, tone: { value: 1 } };
  const rockMat = new THREE.MeshStandardMaterial({ roughness: .92, metalness: 0 });
  rockMat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { rk: { value: tex.rock }, mossC: rock.moss, mossK: rock.mossK, toneK: rock.tone });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 rp,rn;').replace('#include <begin_vertex>', `#include <begin_vertex>
      {mat4 M=modelMatrix;
      #ifdef USE_INSTANCING
       rp=(instanceMatrix*vec4(position,1.)).xyz;rn=mat3(instanceMatrix)*normal;
      #else
       rp=position;rn=normal;
      #endif
      }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 rp,rn;uniform sampler2D rk;uniform vec3 mossC;uniform float mossK,toneK;
      float rh(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
      float rno(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(rh(i),rh(i+vec3(1,0,0)),f.x),mix(rh(i+vec3(0,1,0)),rh(i+vec3(1,1,0)),f.x),f.y),mix(mix(rh(i+vec3(0,0,1)),rh(i+vec3(1,0,1)),f.x),mix(rh(i+vec3(0,1,1)),rh(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      {vec3 n=normalize(rn),w=n*n;vec3 t=texture2D(rk,rp.zy*.34,1.5).rgb*w.x+texture2D(rk,rp.xz*.34,1.5).rgb*w.y+texture2D(rk,rp.xy*.34,1.5).rgb*w.z;float l=dot(t,vec3(.3,.55,.15));
       float a=rno(rp*1.3),b=rno(rp*4.7),g=rno(rp*15.);vec3 k=diffuseColor.rgb*mix(.62,1.42,smoothstep(.05,.42,l))*mix(.84,1.14,a)*mix(.93,1.07,g)*toneK;
       k=mix(k,k*vec3(1.12,1.03,.86),smoothstep(.5,.8,b)*.5);
       float up=smoothstep(.35,.92,n.y+(b-.5)*.55+(g-.5)*.2)*smoothstep(.36,.62,a*.6+b*.4+.12)*mossK;k=mix(k,mossC*mix(.72,1.25,g*.5+b*.5),up);diffuseColor.rgb=k;}`);
  };
  rockMat.customProgramCacheKey = () => 'field-r19-rock'; clayWalls(THREE, rockMat, { lean: 0, lump: .5, sheen: .82 });
  clayWalls(THREE, PR.mat, { lean: 0, lump: .3, sheen: .84 });

  /* ---------- shapes that repeat ---------- */
  /* a lump: blunt box (p high) or pebble (p low), a few flats pressed into it */
  function lump(p, cuts, nu = 18, nv = 12, wob = .05) {
    const g = new Geo(), pl = Array.from({ length: cuts }, () => { const a = rr(0, TAU), y = rr(-.2, .8), q = Math.sqrt(1 - y * y); return [cos(a) * q, y, sin(a) * q, rr(.70, .92)] }), f = [rr(0, 9), rr(0, 9), rr(0, 9)];
    g.grid(nu, nv, (u, v) => { const a = u * TAU, t = v * PI, d = [cos(-a) * sin(t), -cos(t), sin(-a) * sin(t)]; let r = 1 / pow(pow(abs(d[0]), p) + pow(abs(d[1]), p) + pow(abs(d[2]), p), 1 / p);
      r *= 1 + wob * (sin(d[0] * 3.1 + f[0]) + sin(d[1] * 3.7 + f[1]) + sin(d[2] * 3.3 + f[2])) * .6; for (const [x, y, z, k] of pl) { const q = (d[0] * x + d[1] * y + d[2] * z) * r; if (q > k) r *= lerp(1, k / q, .85) }
      return { p: d.map(q => q * r), c: [1, 1, 1] } }, 0, true);
    return geoOf(g);
  }
  function geoOf(g) { const m = g.build(PR.mat); return m.geometry }
  reseed(19);
  const SHAPES = {};
  for (let i = 0; i < 6; i++) SHAPES['block' + i] = [lump(4.2, 3, 20, 12, .035), 'rock'];          /* laid stone: courses, walls, steps */
  for (let i = 0; i < 6; i++) SHAPES['rock' + i] = [lump(2.5, 7, 22, 14, .06), 'rock'];             /* boulders */
  for (let i = 0; i < 4; i++) SHAPES['brick' + i] = [lump(9, 1, 28, 12, .018), 'rock'];             /* squared stone of the city wall */
  { const g = new Geo(); g.grid(10, 6, (u, v) => { const a = u * TAU, t = v; const y = t < .5 ? t / .5 * .72 : .72 + (t - .5) / .5 * .28, r = t < .5 ? 1 : pow(max(0, 1 - (t - .5) / .5), .85), k = 1 + .06 * sin(a * 3 + t * 4); return { p: [cos(-a) * r * k, y, sin(-a) * r * k], c: mul([1, 1, 1], t > .5 ? 1.35 : lerp(.72, 1.02, t * 2)) } }, 5, true); SHAPES.stake = [geoOf(g), 'wood'] }   /* unit height, unit radius, cut to a point */
  { const g = new Geo(); g.grid(11, 5, (u, v) => { const a = u * TAU, e = v < .1 ? 0 : v > .9 ? 1 : (v - .1) / .8, r = (v === 0 || v === 1) ? .0 : 1 + .05 * sin(a * 3 + v * 7); return { p: [cos(-a) * r, e - .5, sin(-a) * r], c: v === 0 || v === 1 || v < .15 || v > .85 ? [1.25, 1.12, .92] : [1, 1, 1] } }, 5, true); SHAPES.log = [geoOf(g), 'wood'] }   /* unit length along y */
  { const g = new Geo(), p = 7; g.grid(24, 10, (u, v) => { const a = u * TAU, t = v * PI, d = [cos(-a) * sin(t), -cos(t), sin(-a) * sin(t)], r = 1 / pow(pow(abs(d[0]), p) + pow(abs(d[1]), p) + pow(abs(d[2]), p), 1 / p); return { p: d.map(q => q * r), c: [1, 1, 1] } }, 5, true); SHAPES.plank = [geoOf(g), 'wood'] }   /* half extents 1 */

  const bins = new Map(), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P3 = new THREE.Vector3(), S3 = new THREE.Vector3();
  /* one piece · pos [x, y, z] · half sizes [sx, sy, sz] · rot [x, y, z] (order YXZ) */
  function put(kind, pos, size, rot, col, id) { if (!SHAPES[kind]) kind += Math.floor(rnd() * (kind === 'brick' ? 4 : 6)); let b = bins.get(kind); if (!b) bins.set(kind, b = { m: [], c: [], id: [] }); E.set(rot[0], rot[1], rot[2], 'YXZ'); M4.compose(P3.set(...pos), Q.setFromEuler(E), S3.set(...size)); b.m.push(...M4.elements); b.c.push(...col); b.id.push(...id) }
  /* a bar from a to b */
  const UP = new THREE.Vector3(0, 1, 0), DV = new THREE.Vector3();
  function bar(kind, a, b, r, col, id) { let k = bins.get(kind); if (!k) bins.set(kind, k = { m: [], c: [], id: [] }); DV.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = DV.length(); Q.setFromUnitVectors(UP, DV.normalize()); const mid = kind === 'log' ? .5 : 0; M4.compose(P3.set(lerp(a[0], b[0], mid), lerp(a[1], b[1], mid), lerp(a[2], b[2], mid)), Q, S3.set(r, L, r)); k.m.push(...M4.elements); k.c.push(...col); k.id.push(...id) }
  function flush(parent) {
    for (const [kind, b] of bins) { const n = b.m.length / 16, [geo, mt] = SHAPES[kind], g = geo.clone(), im = new THREE.InstancedMesh(g, mt === 'rock' ? rockMat : PR.mat, n); im.instanceMatrix = new THREE.InstancedBufferAttribute(new Float32Array(b.m), 16); im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(b.c), 3); g.setAttribute('aId', new THREE.InstancedBufferAttribute(new Float32Array(b.id), 3)); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; im.userData.ids = true; parent.add(im) } bins.clear();
  }

  /* fences and garden walls do not run along a ruler: a slow bend, the same for everything that stands in one line */
  const sway = (x, z) => [x + .20 * sin(z * .62 + 1.3) + .07 * sin(z * 1.7), z + .20 * sin(x * .58 + 4.1) + .07 * sin(x * 1.6 + 2)];

  /* ---------- laid stone ---------- */
  /* a wall of stones from a to b (x, z), foot y(x, z), height top(t 0…1) · thick = half depth · cap = flat stones on top · rag: broken top */
  function wall(a, b, yAt, top, thick, cols, id, { cap = false, course = .25, len = [.22, .36], sway: bend = false } = {}) {
    const L = hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, yaw = Math.atan2(-uz, ux), hi = max(top(0), top(.5), top(1)), rows = max(1, Math.ceil(hi / course));
    for (let r = 0; r < rows; r++) { let s = -(r % 2) * .16; while (s < L) { const w = rr(...len), m = s + w, t = min(1, max(0, m / L)), H = top(t), y = (r + .5) * course; if (y < H + .02) { const [x, z] = bend ? sway(a[0] + ux * m, a[1] + uz * m) : [a[0] + ux * m, a[1] + uz * m], last = y + course > H; put('block', [x + rr(-.012, .012), yAt(x, z) + y - .02, z + rr(-.012, .012)], [w * 1.03, course * .56 * rr(.95, 1.1), thick * rr(.93, 1.08)], [rr(-.03, .03), yaw + rr(-.05, .05), rr(-.03, .03)], mul(pick(cols), rr(.86, 1.12) * (r ? 1 : .88)), id); if (last && cap) put('block', [x, yAt(x, z) + y + course * .62, z], [w * 1.06, .062, thick * 1.24], [0, yaw + rr(-.04, .04), rr(-.03, .03)], mul(pick(cols), rr(1.02, 1.2)), id) } s += w * 2 } }
  }
  function post(x, z, y, h, r, cols, id) { const n = max(1, Math.round(h / .27)); for (let i = 0; i < n; i++) put('block', [x, y + (i + .5) * h / n, z], [r * rr(.95, 1.05), h / n * .56, r * rr(.95, 1.05)], [0, rr(-.08, .08), 0], mul(pick(cols), rr(.9, 1.12)), id); put('block', [x, y + h + .05, z], [r * 1.28, .085, r * 1.28], [0, rr(-.05, .05), 0], mul(pick(cols), 1.12), id); put('rock', [x, y + h + .16, z], [r * .55, .11, r * .55], [0, rr(0, 3), 0], mul(pick(cols), 1.16), id) }

  /* ---------- timber ---------- */
  const place1 = put, bar1 = bar;
  const WOOD = ['#7a5636', '#8a6440', '#6b4a2e', '#94704a', '#5f4229'].map(C), ROPE = C('#b8935a');
  /* palisade on one cell: stakes from the middle to every side where it goes on, so runs, corners and ends join by themselves */
  function palisade(x, z, half, dirs, yAt, id, { h = 1.12, dark = 1, bend = false } = {}) {
    const put = (k, p, ...o) => place1(k, bend ? mv(p) : p, ...o), bar = (k, a, b, ...o) => bend ? bar1(k, mv(a), mv(b), ...o) : bar1(k, a, b, ...o), mv = p => { const [X, Z] = sway(p[0], p[2]); return [X, p[1], Z] };
    const ends = dirs.length ? dirs : [[1, 0], [-1, 0]], W = () => mul(pick(WOOD), rr(.85, 1.15) * dark);
    for (const [dx, dz] of ends) { const L = dirs.length ? half : half * .82, px = -dz, pz = dx;
      for (const [y, off] of [[.34, .085], [.76, -.085]]) bar('log', [x - dx * .06 + px * off, yAt(x, z) + y, z - dz * .06 + pz * off], [x + dx * (L + .04) + px * off, yAt(x + dx * L * .98, z + dz * L * .98) + y + rr(-.03, .03), z + dz * (L + .04) + pz * off], .052, W(), id);
      const n = Math.round(L / .185); for (let i = 0; i < n; i++) { const s = (i + .5) * L / n, X = x + dx * s, Z = z + dz * s, lean = (i % 2 ? 1 : -1) * rr(.03, .13), H = h * rr(.86, 1.12), side = rr(-.05, .05); bar('stake', [X, yAt(X, Z) - .08, Z], [X + px * lean + dx * side, yAt(X, Z) + H, Z + pz * lean + dz * side], rr(.066, .084), W(), id); if (i % 2) put('plank', [X, yAt(X, Z) + .76, Z], [.1, .035, .1], [0, rr(0, 1), 0], mul(ROPE, rr(.8, 1)), id) } }
    const straight = dirs.length === 2 && dirs[0][0] === -dirs[1][0] && dirs[0][1] === -dirs[1][1];
    if (!straight) { bar('stake', [x, yAt(x, z) - .08, z], [x, yAt(x, z) + h * 1.32, z], .125, mul(W(), .95), id); for (const y of [.36, .42, .80, .86]) put('plank', [x, yAt(x, z) + y, z], [.135, .028, .135], [0, .6, 0], mul(ROPE, rr(.85, 1.05)), id) }
    put('rock', [x + rr(-.3, .3), yAt(x, z) + .05, z + rr(-.25, .25)], [.17, .12, .15], [0, rr(0, 3), 0], [.52, .47, .39], id);
  }
  /* boards laid on the ground of a stage or a hut floor */
  function boards(x, z, half, y, along, id, dark = 1) { const n = 6, w = half * 2 / n; for (let i = 0; i < n; i++) { const o = -half + (i + .5) * w, k = mul(pick(WOOD), rr(1.02, 1.36) * dark); put('plank', along ? [x, y + rr(0, .012), z + o] : [x + o, y + rr(0, .012), z], along ? [half * .995, .035, w * .47] : [w * .47, .035, half * .995], [0, rr(-.01, .01), 0], k, id) } }
  function mineProp(x, z, y, id) { bar('log', [x, y - .1, z], [x, y + 2.35, z], .17, mul(WOOD[2], .95), id); for (const [a, b] of [[1, 0], [-1, 0]]) bar('log', [x + a * .1, y + 1.5, z + b * .1], [x + a * .8, y + 2.3, z + b * .8], .085, WOOD[0], id); bar('log', [x - 1.15, y + 2.38, z], [x + 1.15, y + 2.4, z], .14, WOOD[1], id); bar('log', [x, y + 2.62, z - .5], [x, y + 2.62, z + .5], .1, WOOD[4], id); for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + rr(-.2, .2); put('rock', [x + cos(a) * .33, y + .1, z + sin(a) * .33], [rr(.17, .25), rr(.14, .22), rr(.16, .22)], [0, rr(0, 3), 0], mul([.42, .38, .36], rr(.8, 1.15)), id) } }

  /* ---------- single sculptures (one mesh each, returned as a group) ---------- */
  const wrap = g => { const o = new THREE.Group(); o.add(g.build(PR.mat)); return o };
  function column(s, broken, tone = '#cfc6b2') { reseed(300 + Math.floor(s * 1e5)); const g = new Geo(), K = C(tone), H = broken ? rr(1.25, 2.1) : 2.75, ph = rr(0, 6), fl = (w, h) => 1 - .055 * pow(abs(sin(w * 6 + ph)), 3);
    g.lathe(0, 0, 0, [[.56, -.05], [.58, .05], [.57, .15], [.50, .19], [.44, .22], [.45, .29], [.38, .33]], (w, v) => mul(K, lerp(.70, .95, v)), 28, w => 1 + .012 * sin(w * 3 + ph)); const n = 12, prof = []; for (let i = 0; i <= n; i++) { const t = i / n; prof.push([.335 - .045 * t + (abs((t * 3) % 1 - .02) < .05 ? -.012 : 0), .33 + (H - .33) * t]) } if (broken) prof.push([.24, H + .05], [.0, H - .02]);
    g.lathe(0, 0, 0, prof, (w, v, h) => mul(K, (.86 + .16 * pow(abs(cos(w * 6 + ph)), .5)) * lerp(.86, 1.06, h / 2.7)), 72, (w, h) => fl(w, h) * (broken && h > H - .25 ? 1 - .35 * max(0, sin(w * 2 + ph)) * (h - H + .25) / .25 : 1));
    if (!broken) g.lathe(0, H, 0, [[.30, 0], [.35, .04], [.33, .08], [.42, .19], [.50, .23], [.50, .33], [.46, .36], [0, .37]], (w, v) => mul(K, .9 + .14 * v), 28, w => 1 + .02 * sin(w * 4)); return wrap(g) }
  const CLOTH = { sand: ['#c9b083', '#b59a6c'], moss: ['#7f8a58', '#6d7849'], grey: ['#9a948a', '#837d74'] };
  function tent(s, col = 'sand') { reseed(500 + Math.floor(s * 1e5)); const g = new Geo(), [A, B] = CLOTH[col].map(C), L = .74, W = .70, H = 1.42, ph = rr(0, 6);
    for (const e of [-1, 1]) g.grid(14, 12, (u, v) => { const x = (u - .5) * 2 * L, t = v, sag = .13 * sin(t * PI) * (1 + .35 * sin(u * PI * 3 + ph)), pull = .05 * sin(u * PI) * (1 - t), fold = .018 * sin(u * 26 + ph) * t; const z = e * (t * W - sag * .55 + fold), y = H * (1 - t) - pull - sag * .45 + .015; return { p: [x * (1 + .05 * t), max(.02, y), z], c: mul(mixc(A, B, (sin(u * 14 + v * 3 + ph) + 1) / 2 * .6), lerp(1.12, .80, t)) } }, 3);
    g.grid(10, 8, (u, v) => { const w = (u - .5) * 2 * W * (1 - v) * .98; return { p: [-L * .97 - .03 * sin(u * 9), .02 + v * (H - .06), w], c: mul(B, .74) } }, 3); for (const e of [-1, 1]) g.grid(5, 9, (u, v) => { const open = .16 + .84 * u; return { p: [L * (1 + .08 * (1 - u) + .02 * sin(v * 9)), .02 + v * (H - .05), e * W * (1 - v) * lerp(.52, .99, u)], c: mul(A, .86 + .1 * sin(u * 7)) } }, 3);
    g.tube([[-L - .16, H - .01, 0], [0, H - .055, 0], [L + .18, H, 0]], .032, C('#7a5636'), 5, 7); for (const x of [-L - .05, L + .06]) for (const e of [-1, 1]) g.tube([[x, .0, e * (W * .92)], [x, H + .16, -e * .06]], .032, C('#6b4a2e'), 5, 7);
    for (const x of [-.6, .1, .7]) for (const e of [-1, 1]) { g.tube([[x, .12, e * W * .95], [x * 1.1, .02, e * (W + .26)]], .010, C('#c7aa72'), 0, 5); g.tube([[x * 1.1, -.03, e * (W + .25)], [x * 1.1, .11, e * (W + .29)]], .022, C('#6b4a2e'), 5, 6) } g.lathe(L * .55, .02, .05, [[.0, .16], [.20, .14], [.25, .06], [.22, 0]], C('#8c5a45'), 14, w => 1 + .06 * sin(w * 3), 3); return wrap(g) }
  const mixc = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
  /* market canopy: four turned posts, striped cloth with a scalloped edge · the counter is a town model placed under it */
  function canopy(red) { const g = new Geo(), A = C(red ? '#b43c2c' : '#3c628f'), B = C('#eadfc4'), X = 1.32, Z = 1.12; for (const a of [-1, 1]) for (const b of [-1, 1]) g.lathe(a * (X - .1), 0, b * (Z - .1), [[.07, 0], [.075, .1], [.055, .16], [.05, 1.0], [.062, 1.04], [.05, 1.08], [.045, b > 0 ? 1.82 : 2.2]], C('#7a5636'), 10, null, 5);
    g.grid(56, 12, (u, v) => { const x = (u - .5) * 2 * X, st = Math.floor(u * 9.999) % 2, drop = v > .82; const t = min(1, v / .82), z = lerp(-Z, Z + .22, t), y = 2.26 - .46 * t + .05 * sin(t * PI) - .045 * pow(abs(sin(u * PI * 5)), .8) * sin(t * PI); const sc = drop ? (v - .82) / .18 : 0; return { p: [x, y - sc * (.13 + .10 * abs(sin(u * PI * 10))), z + sc * .03], c: mul(st ? A : B, drop ? .92 : lerp(1.08, .92, t)) } }, 3);
    g.grid(56, 3, (u, v) => { const st = Math.floor(u * 9.999) % 2; return { p: [(u - .5) * 2 * X, 2.26 - v * (.16 + .08 * abs(sin(u * PI * 10))), -Z - .02 * v], c: mul(st ? A : B, .84) } }, 3); return wrap(g) }
  function crystals(s, col, n = 5) { reseed(700 + Math.floor(s * 1e5)); const g = new Geo(), K = C(col); for (let i = 0; i < n; i++) { const a = i / n * TAU + rr(-.4, .4), r = i ? rr(.18, .36) : 0, H = (i ? rr(.32, .72) : rr(.85, 1.15)), w = H * .17, lx = cos(a) * (i ? .38 : .08) * H, lz = sin(a) * (i ? .38 : .08) * H, x = cos(a) * r, z = sin(a) * r; g.grid(6, 5, (u, v) => { const q = [0, .02, .72, .74, .99, 1][Math.round(v * 5)], R = q < .73 ? w * lerp(.86, 1, q) : w * (1 - q) / .27, b = u * TAU + i; return { p: [x + lx * q + cos(b) * R, -.05 + q * H, z + lz * q + sin(b) * R], c: mul(K, lerp(.55, 1.5, q) * (1 + .22 * sin(b * 2))) } }, 0, true) } const o = wrap(g); return o }
  function mushrooms(s) { reseed(800 + Math.floor(s * 1e5)); const g = new Geo(); for (let i = 0; i < 9; i++) { const a = rr(0, TAU), r = rr(.02, .5), H = rr(.16, .52), R = H * rr(.42, .62), x = cos(a) * r, z = sin(a) * r, cap = C(pick(['#a4623c', '#b98555', '#8a4c58', '#c79a63'])); g.lathe(x, 0, z, [[R * .30, 0], [R * .22, H * .5], [R * .26, H * .86]], C('#d8c8a2'), 9); g.lathe(x, H * .80, z, [[R * .2, .0], [R * .96, -.01], [R, R * .16], [R * .78, R * .5], [R * .36, R * .72], [0, R * .76]], (w, v) => mul(cap, lerp(.72, 1.15, v)), 16, w => 1 + .04 * sin(w * 3 + i)) } return wrap(g) }
  function bones(s) { reseed(900 + Math.floor(s * 1e5)); const g = new Geo(), K = C('#d9ceb2'), a0 = rr(0, TAU), ca = cos(a0), sa = sin(a0), T = (x, y, z) => [x * ca - z * sa, y, x * sa + z * ca]; g.tube([-.9, -.5, 0, .5, .9].map((x, i) => T(x, .12 + .07 * sin(i), .05 * sin(i * 2))), t => .065 + .02 * sin(t * 25), K, 0, 8); for (let i = 0; i < 6; i++) { const x = -.72 + i * .27, h = .72 - abs(i - 2.2) * .10; for (const e of [-1, 1]) { const pts = []; for (let k = 0; k <= 8; k++) { const t = k / 8; pts.push(T(x + .10 * t, .14 + h * sin(t * 2.3), e * (.06 + .46 * sin(t * 1.9)))) } g.tube(pts, t => .038 * (1 - .55 * t), mul(K, rr(.86, 1.06)), 0, 6) } } return wrap(g) }
  function brazier(lit = '#ffb04a') { const g = new Geo(), I = C('#4a4038'); for (let i = 0; i < 3; i++) { const a = i * TAU / 3; g.tube([[cos(a) * .30, 0, sin(a) * .30], [cos(a) * .13, .42, sin(a) * .13], [cos(a) * .27, .84, sin(a) * .27]], .026, I, 0, 6) } g.lathe(0, .56, 0, [[.05, 0], [.20, .04], [.30, .18], [.33, .30], [.29, .30], [.22, .18], [0, .14]], I, 18); for (let i = 0; i < 10; i++) { const a = rr(0, TAU), r = rr(0, .2); g.lathe(cos(a) * r, .74, sin(a) * r, [[.07, 0], [.06, .07], [0, .10]], C('#3a2a22'), 7) } const o = wrap(g), f = new Geo(), F1 = C(lit); for (let i = 0; i < 6; i++) { const a = i * 1.1, r = i ? .11 : 0, H = i ? rr(.22, .38) : .52; f.lathe(cos(a) * r, .80, sin(a) * r, [[.05, 0], [.095, H * .22], [.07, H * .55], [.025, H * .85], [0, H]], (w, v) => mixc([1, .86, .40], [.95, .30, .06], v), 9) } const fm = f.build(new THREE.MeshBasicMaterial({ vertexColors: true })); fm.material.color.setScalar(1.1); fm.castShadow = false; o.add(fm); return o }
  /* blocks of blue ice, split and sharp-edged */
  function ice(s) { reseed(1100 + Math.floor(s * 1e5)); const o = crystals(s, '#a9d4e6', 6); o.traverse(q => { if (q.isMesh) q.material = iceMat }); o.scale.set(1.35, .95, 1.35); return o }
  const iceMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .16, emissive: 0x4f8fb0, emissiveIntensity: .22, side: THREE.DoubleSide, flatShading: true });
  /* a ribbed cactus with one or two bent arms and a few flowers */
  function cactus(s) { reseed(1200 + Math.floor(s * 1e5)); const g = new Geo(), K = [C('#5f8148'), C('#7d9c58')], H = rr(1.35, 1.9), col = (w, v) => mul(mixc(K[0], K[1], .5 + .5 * cos(w * 9)), lerp(.75, 1.1, v)), rib = w => 1 + .10 * cos(w * 9);
    g.lathe(0, -.04, 0, [[.17, 0], [.21, .15], [.22, H * .5], [.21, H * .82], [.16, H * .94], [.07, H], [0, H + .01]], col, 54, rib);
    for (const e of rnd() < .6 ? [-1, 1] : [1]) { const y = H * rr(.36, .55), h = rr(.35, .6), pts = [[0, y, 0], [e * .22, y + .02, 0], [e * .36, y + .10, 0], [e * .41, y + .26, 0], [e * .41, y + .26 + h, 0]]; g.tube(pts, t => .125 * (t > .93 ? .55 : 1), mul(K[1], .9), 5, 12, .10); if (rnd() < .7) g.lathe(e * .41, y + .25 + h, 0, [[.03, 0], [.09, .06], [.05, .10], [0, .08]], C('#d8587a'), 9) }
    g.lathe(0, H - .02, 0, [[.03, 0], [.10, .07], [.06, .12], [0, .09]], C('#e07a90'), 9); return wrap(g) }
  return { ice, cactus, put, bar, flush, sway, wall, post, palisade, boards, mineProp, column, tent, canopy, crystals, mushrooms, bones, brazier, rock, rockMat, WOOD, mixc, SHAPES };
}
