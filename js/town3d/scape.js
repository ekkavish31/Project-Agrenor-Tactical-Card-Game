// The land under a town (23 Dec 2026, the Talchor towns in R20): water, banks and quays, terraces, cliffs. A baked plan with a `scape` block gets it:
//   scape = { water: [{ line: [[x, z] …], w } | { ell: [cx, cz, rx, rz] } | { poly: [[x, z] …] }],   hard: true = a walled edge (quay), else a sloping bank
//             far: ['w'],                      sides where the water runs on past the map
//             terr: [{ z, h, x0, x1, ramps: [[x, half width, length]] }],   a retaining wall along x at z: the ground north of it stands h higher
//             mouth: [x, z, width, height]     a mine tunnel dug into the cliff, looking +z: rock walls, pit props, rails, lamps, a bend into the dark
//             cliffs: [[[x, z] …] …], snow }   rock the town leans on: no way through
//   const LAND = makeScape(L)                  null without a scape block
//   LAND.height(x, z)                          the ground: terraces and river beds (0 = the town's level)
//   LAND.walk(W)                               the town's walk blocks (scene.js townBlocks) with water, cliffs and heights added
//   LAND.paint(g, px, PM)                      beds and rock floors on the ground picture (scene.js buildTown opt.paint)
//   LAND.build(THREE, S, { ground, low, air })      after everything is placed: the ground takes its shape, all that stands on it follows, water and rocks are laid
import { clayMaterial } from './clay-sculpt.js';
import { AIR } from './air3d.js';

const DIG = 15, BEND = .034, RAIL = .42, bend = d => d > 4 ? (d - 4) ** 2 * BEND : 0;   // the mine tunnel: its depth, half its rails' gauge, how far it has turned aside at a depth
export const LEVEL = -0.35;   // the water's surface
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t) };
const inPoly = (x, z, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [e, f] = P[j]; if (b > z !== f > z && x < (e - a) * (z - b) / (f - b) + a) c = !c } return c };
const segD = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) };
const h2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s) };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = ease(x - i), v = ease(y - j); return (h2(i, j) * (1 - u) + h2(i + 1, j) * u) * (1 - v) + (h2(i, j + 1) * (1 - u) + h2(i + 1, j + 1) * u) * v };

/** a river line drawn as a smooth curve */
function curve(pts) {
  const out = [], P = [pts[0], ...pts, pts[pts.length - 1]];
  for (let i = 1; i < P.length - 2; i++) for (let k = 0; k < 8; k++) { const t = k / 8, [a, b, c, d] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
    out.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))) }
  out.push(pts[pts.length - 1]); return out;
}
/** metres into a shape (> 0 inside) */
function depthOf(o) {
  if (o.soft) return o.soft;   // walled water with its own shore line (soft-edges.js)
  if (o.line) { const q = curve(o.line); o.pts = q; return (x, z) => { let d = 1e9; for (let i = 1; i < q.length; i++) d = Math.min(d, segD(x, z, q[i - 1], q[i])); return o.w / 2 - d + (noise(x * .35, z * .35) - .5) * .9 } }
  if (o.ell) { const [cx, cz, rx, rz] = o.ell, m = Math.min(rx, rz); return (x, z) => (1 - Math.hypot((x - cx) / rx, (z - cz) / rz)) * m + (noise(x * .3 + 5, z * .3) - .5) * 1.1 }
  const P = o.poly; return (x, z) => { let d = 1e9; for (let i = 0; i < P.length; i++) d = Math.min(d, segD(x, z, P[i], P[(i + 1) % P.length])); return (inPoly(x, z, P) ? d : -d) + (o.hard ? 0 : (noise(x * .22 + 3, z * .22) - .5) * 1.4) };
}

export function makeScape(L) {
  const D = L.scape; if (!D) return null;
  const HALF = L.half + 16, water = (D.water || []).map(o => ({ o, f: depthOf(o) })), cliffs = (D.cliffs || []).map(P => ({ poly: P, f: depthOf({ poly: P, hard: true }) }));
  // depths looked up on a 2 m board first, so the many calls far from any shore cost nothing
  const B = 2, BN = Math.ceil(HALF * 2 / B) + 2, board = list => { const near = new Uint8Array(BN * BN); if (list.length) for (let j = 0; j < BN; j++) for (let i = 0; i < BN; i++) if (list.some(w => w.f(-HALF + (i + .5) * B, -HALF + (j + .5) * B) > -5)) near[j * BN + i] = 1;
    return (x, z) => { const i = Math.floor((x + HALF) / B), j = Math.floor((z + HALF) / B); return i < 0 || j < 0 || i >= BN || j >= BN || near[j * BN + i] === 1 } };
  const nearW = board(water), nearC = board(cliffs);
  const wet = (x, z) => { if (!nearW(x, z)) return -9; let d = -9; for (const w of water) d = Math.max(d, w.f(x, z)); return d };
  const rock = (x, z) => { if (!nearC(x, z)) return -9; let d = -9; for (const c of cliffs) d = Math.max(d, c.f(x, z)); return d };
  // terraces: a step at the wall, a slope where a road or stair climbs, a long bank past the wall's ends
  const base = (x, z) => { let y = 0;
    for (const t of D.terr || []) { const up = t.z - z; let k = up > 0 ? 1 : 0;
      const past = Math.max(t.x0 - x, x - t.x1); if (past > 0) { const s = ease(up / 14 + .5); k += (s - k) * ease(past / 4) }
      for (const [rx, hw, len] of t.ramps || []) { const off = Math.abs(x - rx) - hw; if (off < 2.6) k += (clamp(up / len + (t.foot ?? .5), 0, 1) - k) * (1 - ease(off / 2.6)) }
      y += t.h * k } return y };
  const bed = (x, z) => { if (!nearW(x, z)) return 0; let y = 0; for (const w of water) { const d = w.f(x, z); if (d > -.8) y = Math.min(y, w.o.hard ? (d > 0 ? -1.45 : 0) : -1.05 * ease((d + .45) / 2.3)) } return y };
  const height = (x, z) => base(x, z) + bed(x, z);

  function walk(W) {
    const RING = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const deck = (x, z) => W.floor(x, z) > .05, closed = (x, z) => wet(x, z) > .3 && !deck(x, z) || rock(x, z) > .2;
    const hit = (x, z, r) => { if (W.hit(x, z, r)) return true; if (!nearW(x, z) && !nearC(x, z)) return false;
      return closed(x, z) || RING.some(([a, b]) => closed(x + a * r, z + b * r)) };
    const stony = (x, z) => water.some(w => w.o.hard && w.f(x, z) > -1);   // a quay, not a bank
    return { ...W, hit, wet, stony, ground: (x, z) => { const f = W.ground(x, z); return f > .02 && wet(x, z) > -1.5 ? Math.max(base(x, z) + f, height(x, z)) : height(x, z) + f } };
  }

  function paint(g, px, PM) {
    const shape = (o, grow, col) => { g.fillStyle = g.strokeStyle = col; g.lineJoin = g.lineCap = 'round'; g.beginPath();
      if (o.line) { o.pts.forEach((p, i) => i ? g.lineTo(px(p[0]), px(p[1])) : g.moveTo(px(p[0]), px(p[1]))); g.lineWidth = (o.w + 2 * grow) * PM; g.stroke(); return }
      if (o.lines) { for (let j = -HALF * 4; j < HALF * 4; j++) { let from = null; for (let i = -HALF * 4; i <= HALF * 4; i++) { const w = i < HALF * 4 && o.soft((i + .5) / 4, (j + .5) / 4) > 0; if (w) from ??= i; else if (from != null) { g.rect(px(from / 4), px(j / 4), (i - from) / 4 * PM + 1, PM / 4 + 1); from = null } } } g.fill(); return }
      if (o.ell) { const [x, z, a, b] = o.ell; g.ellipse(px(x), px(z), (a + grow) * PM, (b + grow) * PM, 0, 0, 7); g.fill(); return }
      o.poly.forEach((p, i) => i ? g.lineTo(px(p[0]), px(p[1])) : g.moveTo(px(p[0]), px(p[1]))); g.closePath(); g.fill(); if (grow > 0) { g.lineWidth = 2 * grow * PM; g.stroke() } };
    g.save();
    for (const P of D.cliffs || []) { g.filter = `blur(${.5 * PM}px)`; shape({ poly: P }, 1.1, D.snow ? '#c3c9d0' : '#7a705e'); g.filter = 'none'; shape({ poly: P }, 0, D.snow ? '#8d9097' : '#6d675c') }
    for (const { o } of water) if (!o.hard) { g.filter = `blur(${.45 * PM}px)`; shape(o, .55, '#8b7a5c') }
    for (const { o } of water) { g.filter = o.hard ? 'none' : `blur(${.5 * PM}px)`; shape(o, o.hard ? 0 : -.5, '#4e4a3a') }
    g.restore();
  }

  function build(THREE, S, { ground, low = false, air = null } = {}) {
    // ---- the ground itself: 4 m squares, cut fine only where the land is not level
    const T = 4, n = Math.ceil(HALF * 2 / T), F = low ? 5 : 8, pos = [], uv = [], nor = [], idx = [];
    const vert = (x, z) => { const y = height(x, z), e = .3, a = height(x + e, z) - height(x - e, z), b = height(x, z + e) - height(x, z - e), l = Math.hypot(a, 2 * e, b); pos.push(x, -z, y); nor.push(-a / l, b / l, 2 * e / l); uv.push((x + HALF) / (2 * HALF), 1 - (z + HALF) / (2 * HALF)); return pos.length / 3 - 1 };
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x0 = -HALF + i * T, z0 = -HALF + j * T, w = Math.min(T, HALF - x0), d = Math.min(T, HALF - z0);
      const y0 = height(x0, z0); let flat = true; for (let b = 0; b <= 8 && flat; b++) for (let a = 0; a <= 8; a++) if (Math.abs(height(x0 + w * a / 8, z0 + d * b / 8) - y0) > .004) { flat = false; break }
      const k = flat ? 1 : F, at = []; for (let b = 0; b <= k; b++) for (let a = 0; a <= k; a++) at.push(vert(x0 + w * a / k, z0 + d * b / k));
      for (let b = 0; b < k; b++) for (let a = 0; a < k; a++) { const q = b * (k + 1) + a; idx.push(at[q], at[q + k + 1], at[q + 1], at[q + 1], at[q + k + 1], at[q + k + 2]) } }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); G.setIndex(idx);
    ground.geometry.dispose(); ground.geometry = G;
    // ---- everything placed so far stands on it
    const m4 = new THREE.Matrix4(), done = new Set(), deck = /^(scape-(pier|bridge|quay|barge|ferry|lilies|bollard|nir-|pal-seasteps|ura-raft|ura-hotspring)|building-nir-pilehouse|decor-rowboat|decor-canal|market-haven-rowboat|flora-(waterlily|lotus))/;   // these keep their own level at the water
    S.updateMatrixWorld(true);
    S.traverse(o => {
      if (o === ground || !o.geometry || o.isSprite) return;
      if (o.isInstancedMesh) { const y = deck.test(o.name) ? base : height; let any = false; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m4); const k = y(m4.elements[12], m4.elements[14]); if (k) { m4.elements[13] += k; o.setMatrixAt(i, m4); any = true } } if (any) { o.instanceMatrix.needsUpdate = true; o.computeBoundingSphere() } return }
      if (done.has(o.geometry)) return; done.add(o.geometry); const e = o.matrixWorld.elements, P = o.geometry.attributes.position; if (!P || e[0] !== 1 || e[5] !== 1 || o.name === 'far') return;
      let any = false; for (let i = 0; i < P.count; i++) { const k = height(P.getX(i) + e[12], P.getZ(i) + e[14]); if (k) { P.setY(i, P.getY(i) + k); any = true } } if (any) { P.needsUpdate = true; if (o.geometry.boundingSphere && o.geometry.boundingSphere.radius < 9e4) o.geometry.computeBoundingSphere() }
    });
    const far = S.getObjectByName('far'); if (far) {   // the land past the map: a frame, so it does not lie over the water
      const E = 1000, H = HALF, sh = new THREE.Shape([[-E, -E], [E, -E], [E, E], [-E, E]].map(p => new THREE.Vector2(...p))); sh.holes.push(new THREE.Path([[-H, -H], [-H, H], [H, H], [H, -H]].map(p => new THREE.Vector2(...p)))); far.geometry.dispose(); far.geometry = new THREE.ShapeGeometry(sh) }
    if (water.length) layWater(THREE, S, air);
    if (cliffs.length) layRocks(THREE, S, low);
    if (D.mouth) digMine(THREE, S, low);
  }

  // ---- water as in a built miniature: clear, deep-coloured, glossy, with a pale edge; it moves a little
  function layWater(THREE, S, air) {
    const st = .7, pos = [], dep = [], idx = [], ids = new Map(), N = Math.ceil(HALF * 2 / st), id = (i, j) => { const k = j * (N + 1) + i; let v = ids.get(k); if (v == null) { const x = -HALF + i * st, z = -HALF + j * st; v = pos.length / 3; ids.set(k, v); pos.push(x, LEVEL + base(x, z), z); dep.push(LEVEL - bed(x, z)) } return v };
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { if (wet(-HALF + (i + .5) * st, -HALF + (j + .5) * st) < -.5) continue; const a = id(i, j), b = id(i + 1, j), c = id(i, j + 1), d = id(i + 1, j + 1); idx.push(a, c, b, b, c, d) }
    // past the map the water lies a little higher (over the far land): a slope of 6 m leads up to it, so no dark line shows at the edge
    const E = 420, H = HALF, I = H - 6, low = LEVEL + .004, sheet = q => { const o = pos.length / 3; for (const [x, y, z] of q) { pos.push(x, y, z); dep.push(1.1) } idx.push(o, o + 2, o + 1, o + 1, o + 2, o + 3) };
    const far = (x0, z0, x1, z1) => sheet([[x0, -.012, z0], [x1, -.012, z0], [x0, -.012, z1], [x1, -.012, z1]]), slope = (at, y0, y1) => { let from = null;   // only where the map's edge is water
      for (let t = -H; t <= H; t += 2) { const w = t < H && wet(...at(H - 3, t + 1)) > 1; if (w) from ??= t; else if (from != null) { const [a, b, c, d] = [at(I, from), at(H, from), at(I, t), at(H, t)]; sheet([[a[0], y0, a[1]], [b[0], y1, b[1]], [c[0], y0, c[1]], [d[0], y1, d[1]]]); from = null } } };
    for (const s of D.far || []) { slope(s === 'w' ? (r, t) => [-r, -t] : s === 'e' ? (r, t) => [r, t] : s === 'n' ? (r, t) => [t, -r] : (r, t) => [-t, r], low, -.012);
      s === 'w' ? far(-E, -E, -H, E) : s === 'e' ? far(H, -E, E, E) : s === 'n' ? far(-E, -E, E, -H) : far(-E, H, E, E) }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aDeep', new THREE.Float32BufferAttribute(dep, 1)); g.setIndex(idx); g.computeVertexNormals();
    const uT = { value: 0 }, m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .16, metalness: 0 });
    m.onBeforeCompile = sh => { sh.uniforms.uT = uT; if (air) Object.assign(sh.uniforms, air.U);   // the weather: wind on the water, rings where the rain falls (js/town3d/air3d.js)
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aDeep;varying float vDeep;varying vec2 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvDeep=aDeep;vW=position.xz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        varying float vDeep;varying vec2 vW;uniform float uT;
        float wh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
        float wn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wh(i),wh(i+vec2(1,0)),f.x),mix(wh(i+vec2(0,1)),wh(i+vec2(1,1)),f.x),f.y);}
        float wave(vec2 p){return wn(p*1.3+vec2(uT*.22,uT*.13))*.6+wn(p*3.1-vec2(uT*.31,uT*.17))*.28+wn(p*7.3+vec2(uT*.2,-uT*.4))*.12;}
        ${air ? AIR : ''}`)
      .replace('#include <color_fragment>', `float dp=min(vDeep,.74)+(wn(vW*2.1)-.5)*.10;
        vec3 wc=mix(vec3(.19,.28,.20),vec3(.050,.165,.165),smoothstep(.02,.42,dp));wc=mix(wc,vec3(.016,.080,.100),smoothstep(.34,.80,dp));
        float net=abs(wn(vW*1.9+vec2(uT*.16,-uT*.1))-.5)+abs(wn(vW*2.3-vec2(uT*.12,uT*.15)+7.)-.5);wc+=vec3(.10,.17,.14)*smoothstep(.13,.0,net)*(1.-smoothstep(.2,1.,dp)*.75);
        float edge=smoothstep(.085,.015,dp-.03*sin(uT*.8+wn(vW*.8)*9.));wc=mix(wc,vec3(.72,.80,.74),edge*.62*smoothstep(.25,.6,wn(vW*5.+uT*.2)+.2));
        ${air ? `{float cat=smoothstep(.45,.85,ab(vec2(dot(vW,aWind)*.16-aT*(.25+aW*.7),dot(vW,vec2(-aWind.y,aWind.x))*.42)));wc=mix(wc,wc*1.5+vec3(.020,.034,.036),cat*aW*.8);   // a gust darkens and roughens the water in streaks that run with the wind
         wc+=vec3(.30,.36,.38)*ringsOf(vW,aRain);wc=mix(wc,vec3(.16,.20,.21),aRain*.35);}` : ''}
        diffuseColor.rgb=wc;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {float e=.09,h0=wave(vW),hx=wave(vW+vec2(e,0.)),hz=wave(vW+vec2(0.,e));vec3 wnr=normalize(vec3((h0-hx)/e*${air ? '(.05+.09*aW)' : '.085'},1.,(h0-hz)/e*${air ? '(.05+.09*aW)' : '.085'}));normal=normalize(mat3(viewMatrix)*wnr);}`)
      .replace('#include <opaque_fragment>', `{float fr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);outgoingLight+=(ambientLightColor*.16+vec3(.02,.03,.04))*fr;}
        #include <opaque_fragment>`) };
    m.customProgramCacheKey = () => 'scape-water' + (air ? '-air' : ''); const mesh = new THREE.Mesh(g, m); mesh.name = 'scape-water'; mesh.receiveShadow = true; mesh.onBeforeRender = () => { uT.value = performance.now() / 1000 % 3600 }; S.add(mesh);
  }

  // ---- cliffs: crags cut by flat planes with worn edges, big ones at the foot, stacked back and up; a rough hill fills in behind
  function layRocks(THREE, S, low) {
    let s = 90210; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647), rr = (a, b) => a + (b - a) * rnd();
    const stone = D.snow ? [[.41, .43, .47], [.33, .35, .39], [.48, .49, .51]] : [[.29, .25, .205], [.24, .21, .175], [.34, .29, .23]], cap = D.snow ? [.86, .90, .95] : [.30, .36, .16];
    const crag = () => { const planes = []; for (let i = 0; i < 17; i++) { const a = rr(0, 6.283), y = i < 11 ? rr(-.22, .30) : rr(.35, 1), c = Math.sqrt(1 - Math.min(.98, y * y)); planes.push([Math.cos(a) * c, y, Math.sin(a) * c, rr(.70, 1)]) } planes.push([.05, 1, .04, .86]);
      const g = new THREE.IcosahedronGeometry(1, low ? 5 : 11), P = g.attributes.position, V = new THREE.Vector3(), C = [];
      const at = v => { let t = 0; for (const p of planes) { const k = (v.x * p[0] + v.y * p[1] + v.z * p[2]) / p[3]; if (k > 0) t += k ** 26 } return 1 / t ** (1 / 26) };
      for (let i = 0; i < P.count; i++) { V.fromBufferAttribute(P, i).normalize(); const r = at(V) * (1 + (noise(V.x * 5 + 9, V.y * 5 + V.z * 4) - .5) * .05); P.setXYZ(i, V.x * r, V.y * r, V.z * r) }
      g.computeVertexNormals();   // icosahedron: no shared corners, so smooth the normals by place
      const key = new Map(), Nn = g.attributes.normal; for (let i = 0; i < P.count; i++) { const k = [P.getX(i), P.getY(i), P.getZ(i)].map(v => Math.round(v * 500)).join(); const q = key.get(k) || [0, 0, 0]; q[0] += Nn.getX(i); q[1] += Nn.getY(i); q[2] += Nn.getZ(i); key.set(k, q) }
      for (let i = 0; i < P.count; i++) { const q = key.get([P.getX(i), P.getY(i), P.getZ(i)].map(v => Math.round(v * 500)).join()), l = Math.hypot(...q) || 1; Nn.setXYZ(i, q[0] / l, q[1] / l, q[2] / l);
        const y = P.getY(i), up = clamp((q[1] / l - .62) / .2, 0, 1) * clamp((y + .1) / .4, 0, 1), band = .86 + .22 * noise(y * 5.5 + 3, 1.5) + .12 * noise(P.getX(i) * 6, P.getZ(i) * 6 + y * 6), a = stone[0]; C.push(...a.map((c, k) => c * band * (1 - up) + cap[k] * up)) }
      g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return g };
    const kinds = Array.from({ length: 5 }, crag), put = kinds.map(() => []), d = new THREE.Object3D(), inside = HALF + 4;
    const M = D.mouth, lay = (x, z, r, y, sy) => put[Math.floor(rnd() * 5)].push([x, y, z, r, r * sy, r * rr(.8, 1.2), rr(0, 6.283), rr(.82, 1.14)]);
    // the tunnel is cut out of crags and hill: what of them lies inside it is not drawn (digMine lays the rock walls there)
    const dug = m => { if (!M) return m; const before = m.onBeforeCompile, f = v => v.toFixed(3); m.onBeforeCompile = (sh, r) => { before(sh, r);
      sh.fragmentShader = sh.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        {float d=${f(M[1])}-vClay.z,t=clamp(d/${f(DIG)},0.,1.),k=max(d-4.,0.);vec2 q=vec2(abs(vClay.x-${f(M[0])}-k*k*${BEND})/(${f(M[2] / 2)}*(1.-.16*t)),max(vClay.y-${f(base(M[0], M[1]))},0.)/(${f(M[3])}*(1.-.14*t)));
         if(d<${f(DIG)}&&d>-6.&&pow(q.x,2.78)+pow(q.y,3.22)<1.)discard;}`) };
      const key = m.customProgramCacheKey?.bind(m); m.customProgramCacheKey = () => (key ? key() : '') + 'mine'; return m };
    // boulders set round the mouth like a frame, so the rock closes on the tunnel
    const frame = () => { for (let i = 0; i <= 10; i++) { const a = Math.PI * i / 10, c = -Math.cos(a), r = i < 2 || i > 8 ? rr(.95, 1.2) : rr(1.1, 1.5), x = M[0] + Math.sign(c) * Math.abs(c) ** .72 * (M[2] / 2 + r * .85), y = Math.sin(a) ** .62 * (M[3] + r * .62); put[Math.floor(rnd() * 5)].push([x, base(M[0], M[1]) + y, M[1] - rr(-.1, .5), r, r * (Math.abs(c) > .8 ? rr(1.1, 1.4) : rr(.72, .85)), r * rr(.9, 1.2), rr(0, 6.283), rr(.82, 1.05)]) } };
    const top = d0 => d0 <= 0 ? 0 : (D.peak || 11) * (1 - Math.exp(-d0 / 5));
    for (const { poly, f } of cliffs) {
      for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], L0 = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L0, nz = (b[0] - a[0]) / L0, sg = f((a[0] + b[0]) / 2 + nx, (a[1] + b[1]) / 2 + nz) > 0 ? 1 : -1;
        for (const [back, r0, r1, tall] of [[1.7, 1.5, 2.3, 1.5], [3.9, 2.4, 3.5, 1.6], [7.4, 3.2, 4.8, 1.5], [12, 4, 6, 1.3]]) for (let t = rr(0, r0); t < L0; t += rr(r0, r1) * 1.25) {
          const x = a[0] + (b[0] - a[0]) * t / L0 + nx * sg * (back + rr(-.4, .5)), z = a[1] + (b[1] - a[1]) * t / L0 + nz * sg * (back + rr(-.4, .5)); if (Math.max(Math.abs(x), Math.abs(z)) > inside || f(x, z) < back * .55) continue;
          const r = rr(r0, r1); lay(x, z, r, base(x, z) + top(back) - r * tall * .62, tall) }
        for (let t = rr(0, 3); t < L0; t += rr(2, 5)) { const x = a[0] + (b[0] - a[0]) * t / L0 + nx * sg * .35, z = a[1] + (b[1] - a[1]) * t / L0 + nz * sg * .35; if (Math.max(Math.abs(x), Math.abs(z)) < inside && f(x, z) > .1 && !(M && Math.abs(x - M[0]) < M[2] / 2 + .6 && Math.abs(z - M[1]) < 3)) lay(x, z, rr(.35, .8), base(x, z) + .1, .8) } }
      // the hill behind
      const xs = poly.map(p => p[0]), zs = poly.map(p => p[1]), st = 2, x0 = Math.max(-HALF - 40, Math.min(...xs)), x1 = Math.min(HALF + 40, Math.max(...xs)), z0 = Math.max(-HALF - 40, Math.min(...zs)), z1 = Math.min(HALF + 40, Math.max(...zs)), W = Math.ceil((x1 - x0) / st), Z = Math.ceil((z1 - z0) / st), pos = [], col = [], idx = [];
      for (let j = 0; j <= Z; j++) for (let i = 0; i <= W; i++) { const x = x0 + i * st, z = z0 + j * st, q = depthOf({ poly, hard: true })(x, z) - 3.5, y = q <= 0 ? -1.5 : base(x, z) + top(q + 2) + (noise(x * .13, z * .13) - .4) * Math.min(q, 12) * .7 - .8; pos.push(x, y, z); const k = noise(x * .4, z * .4), c = cap.map((v, a) => v * (.82 + .3 * k) * (D.snow || a < 3 ? 1 : 1)); col.push(...c) }
      for (let j = 0; j < Z; j++) for (let i = 0; i < W; i++) { const q = j * (W + 1) + i; idx.push(q, q + W + 1, q + 1, q + 1, q + W + 1, q + W + 2) }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, dug(clayMaterial(THREE, { roughness: .9 }))); m.name = 'scape-hill'; m.receiveShadow = true; S.add(m);
    }
    if (M) frame();
    const mat = dug(clayMaterial(THREE, { roughness: .82 })), tint = new THREE.Color();
    put.forEach((all, k) => { const cells = new Map(); for (const p of all) { const c = Math.floor(p[0] / 48) + ',' + Math.floor(p[2] / 48); (cells.get(c) || cells.set(c, []).get(c)).push(p) }
      for (const list of cells.values()) { const m = new THREE.InstancedMesh(kinds[k], mat, list.length); m.name = 'scape-rock';
        list.forEach(([x, y, z, a, b, c, t, v], i) => { d.position.set(x, y, z); d.scale.set(a, b, c); d.rotation.set(0, t, 0); d.updateMatrix(); m.setMatrixAt(i, d.matrix); m.setColorAt(i, tint.setRGB(v, v * .99, v * .97)) }); m.castShadow = !low; m.receiveShadow = true; m.computeBoundingSphere(); S.add(m) } });
  }

  // ---- the mine: a tunnel of rough rock that bends away into the dark. Its light is in the colours of the rock (daylight fades from the mouth, each lamp warms what is near), so it costs no lamp of the scene
  function digMine(THREE, S, low) {
    const [mx, mz, w, h] = D.mouth, Y = base(mx, mz), N = low ? 14 : 30, K = low ? 16 : 44, G = new THREE.Group(); G.name = 'scape-mine';
    const at = d => [mx + bend(d), mz - d], lamps = [3.4, 7.2, 11].map((d, i) => { const s = i % 2 ? 1 : -1, [x, z] = at(d); return [x + s * (w * .5 - 1.05), Y + h * .60, z + .34] });
    const light = (x, y, z, d) => { const day = .016 + .42 * Math.exp(-Math.max(0, d) / 1.3); let l = 0; for (const [a, b, c] of lamps) l += .95 * Math.exp(-((x - a) ** 2 + (y - b) ** 2 + (z - c) ** 2) / 2.2); return [day * .92 + l * 1.5, day * .92 + l * .80, day * .98 + l * .30] };
    const mesh = (pos, col, idx, name) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, clayMaterial(THREE, { roughness: .9, side: THREE.DoubleSide })); m.name = name; m.receiveShadow = true; G.add(m); return m };
    // walls and roof: rings from the left foot over the arch to the right foot, wider at the mouth where they meet the crags
    let pos = [], col = [], idx = [];
    for (let k = 0; k <= K; k++) { const d = DIG * (k / K) ** 1.2 - .25, [cx, z] = at(d), t0 = Math.max(0, d) / DIG, hw = w / 2 * (1.015 - .16 * t0), hh = h * (1.015 - .14 * t0), rough = ease((d + .1) / 1.6);
      for (let i = 0; i <= N; i++) { const a = Math.PI * i / N, c = -Math.cos(a), s = Math.sin(a), n = -(noise(i * .42 + 3, d * .75) * .85 + noise(i * 1.1 + 40, d * 1.9) * .38) * rough, r = 1 + n / hw;
        const x = cx + Math.sign(c) * Math.abs(c) ** .72 * hw * r, y = Y - .15 + s ** .62 * hh * (1 + n / hh * .6), q = light(x, y, z, d), t = .78 + .5 * noise(i * .8, d * 1.3 + 9); pos.push(x, y, z); [.34, .29, .235].forEach((v, j) => col.push(v * t * q[j])) } }
    for (let k = 0; k < K; k++) for (let i = 0; i < N; i++) { const q = k * (N + 1) + i; idx.push(q, q + 1, q + N + 1, q + 1, q + N + 2, q + N + 1) }
    mesh(pos, col, idx, 'scape-mine-rock').castShadow = !low;
    // the floor: trodden grit with ore dust
    pos = []; col = []; idx = []; const F = 14;
    for (let k = 0; k <= K; k++) { const d = -.6 + (DIG + .6) * k / K, [cx, z] = at(d); for (let i = 0; i <= F; i++) { const x = cx + (i / F * 2 - 1) * (w / 2 + .5), y = Y + .02 + Math.max(0, d) / DIG * .05 + (noise(x * 1.7, z * 1.7) - .4) * .10 * Math.min(1, Math.max(0, d)), q = light(x, y, z, d), t = .72 + .6 * noise(x * 2.3, z * 2.3 + 4); pos.push(x, y, z); [.30, .255, .20].forEach((v, j) => col.push(v * t * q[j])) } }
    for (let k = 0; k < K; k++) for (let i = 0; i < F; i++) { const q = k * (F + 1) + i; idx.push(q, q + 1, q + F + 1, q + 1, q + F + 2, q + F + 1) }
    mesh(pos, col, idx, 'scape-mine-floor');
    // pit props, rails and sleepers, boxes with the same light
    pos = []; col = []; idx = [];
    const beam = (a, b, t, u, rgb) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), dir = B.clone().sub(A).normalize(), side = new THREE.Vector3().crossVectors(dir, Math.abs(dir.y) > .8 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0)).normalize().multiplyScalar(t / 2), up = new THREE.Vector3().crossVectors(side, dir).normalize().multiplyScalar(u / 2);
      const c = [A, B].flatMap(p => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([m, n]) => p.clone().addScaledVector(side, m).addScaledVector(up, n)));
      for (const f of [[0, 1, 2, 3], [5, 4, 7, 6], [0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0]]) { const o = pos.length / 3; for (const i of f) { const p = c[i], q = light(p.x, p.y, p.z, mz - p.z), v = .85 + .3 * noise(p.x * 3 + i, p.z * 3); pos.push(p.x, p.y, p.z); rgb.forEach((k, j) => col.push(k * v * q[j])) } idx.push(o, o + 1, o + 2, o, o + 2, o + 3) } };
    const wood = [.36, .20, .105], iron = [.21, .20, .20];
    for (const d of [3, 6.8, 10.6]) { const [x, z] = at(d), a = w / 2 - .62, H = h * .74; beam([x - a, Y - .1, z], [x - a + .22, Y + H, z], .42, .42, wood); beam([x + a, Y - .1, z], [x + a - .22, Y + H, z], .42, .42, wood); beam([x - a - .25, Y + H + .16, z], [x + a + .25, Y + H + .2, z], .46, .44, wood);
      for (const s of [-1, 1]) beam([x + s * (a - .2), Y + H - 1.1, z], [x + s * (a - 1.2), Y + H, z], .22, .22, wood) }
    for (let d = .4; d < DIG; d += .67) { const [x, z] = at(d); beam([x - .68, Y + .05, z], [x + .68, Y + .05, z], .20, .10, wood) }
    for (const s of [-1, 1]) for (let d = -.2; d < DIG - .5; d += 1) { const [x, z] = at(d), [x1, z1] = at(d + 1.02); beam([x + s * RAIL, Y + .13, z], [x1 + s * RAIL, Y + .13, z1], .08, .10, iron) }
    mesh(pos, col, idx, 'scape-mine-props').castShadow = !low;
    // lamps on the props, ore that shines a little, and the dark at the end
    const glow = new THREE.MeshBasicMaterial({ color: 0xffc56a }), blue = new THREE.MeshBasicMaterial({ color: 0x3f8fc4 }), box = new THREE.BoxGeometry(.24, .34, .24), gem = new THREE.OctahedronGeometry(1);
    for (const p of lamps) { const m = new THREE.Mesh(box, glow); m.position.set(...p); G.add(m) }
    for (const [d, s, y, r] of [[5, -1, .5, .2], [5.3, -1, .25, .3], [5.7, -1, .45, .16], [8.6, 1, .4, .3], [9, 1, .2, .2], [9.3, 1, .6, .15]]) { const [x, z] = at(d), m = new THREE.Mesh(gem, blue); m.position.set(x + s * (w / 2 - .75), Y + y, z); m.scale.set(r * .5, r * 1.5, r * .5); m.rotation.set(s * .3, d, s * .35); G.add(m) }
    const [ex, ez] = at(DIG - .1), end = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.6, h * 1.6), new THREE.MeshBasicMaterial({ color: 0x050403 })); end.position.set(ex, Y + h / 2, ez); G.add(end);
    S.add(G);
  }
  return { height, base, wet, rock, walk, paint, build };
}
