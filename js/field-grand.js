/* v98.1736 · GRAND PLACES (user, 28 Dec 2026: the battlegrounds should look more magnificent). What towers round a field and lies behind it: cliffs, ruins, a fallen giant's bones, lava, water, far mountains and a sky.
   A scene asks for it with grand: '<kind>' in js/field-r19-scenes.js. Cells, heights, rules and people never change: everything here stands outside the field,
   thins out while it is on the camera's side (far: true, js/field-live-gl.js) and is drawn once like the rest of the place, so a still camera costs nothing.
     LOOKS[kind]    sky (low, high, sun: [direction, colour, size], clouds, stars), haze = [starts at m beyond the field, length m, most] , fov and el of the low camera
     outer(kind)    how the land goes on beyond the field: (x, z, h, o) → height, o = metres outside
     keep(kind)     where trees and bushes may stand
     raise(kind, X) builds the giants */
export const LOOKS = {
  lava: { haze: [6, 60, .80], low: '#48160c', glow: ['.62,.15,.03', 5.5], high: '#120709', sun: [[-.62, .10, -.62], '#ff6a2a', .55], clouds: .8, cloud: '#7a2a16', moss: 0 },
  gorge: { haze: [10, 74, .90], low: '#d9cfae', high: '#6f9cc4', sun: [[-.86, .30, -.30], '#ffe3a6', .42], clouds: .6, cloud: '#fff4dc', moss: .42 },
  moon: { haze: [8, 62, .88], low: '#574a86', high: '#120f30', sun: [[-.70, .105, -.70], '#d8b4ff', .62], disc: .062, clouds: .55, cloud: '#8f78bd', stars: 1, moss: .4 },
  crags: { haze: [10, 72, .90], low: '#cfd2b8', high: '#6795c0', sun: [[-.80, .32, -.40], '#ffe6b0', .42], clouds: .6, cloud: '#fff8e6', moss: .5 },
  canyon: { haze: [10, 74, .88], low: '#e2c39a', high: '#6d9cc0', sun: [[-.80, .26, -.46], '#ffd592', .5], clouds: .45, cloud: '#fff0d8', moss: .06 },
  vale: { haze: [12, 80, .90], low: '#cbd8c0', high: '#5f97c9', sun: [[-.78, .34, -.42], '#fff0c0', .4], clouds: .75, cloud: '#ffffff', moss: .8 },
  wood: { haze: [5, 40, .92], low: '#a9b88c', high: '#e2e6b8', sun: [[-.74, .42, -.50], '#fff2b4', .6], clouds: .2, cloud: '#e6edc4', moss: .9 },
  ice: { haze: [9, 66, .90], low: '#cfdcea', high: '#6f9ccd', sun: [[-.78, .26, -.46], '#fff1da', .4], clouds: .6, cloud: '#ffffff' },
  coast: { haze: [14, 90, .90], low: '#dbe3d8', high: '#5a9ccc', sun: [[-.90, .20, -.30], '#ffe9b8', .5], clouds: .7, cloud: '#fffaf0', moss: .2 },
  ash: { haze: [7, 58, .90], low: '#8d7168', high: '#4c4450', sun: [[-.70, .12, -.70], '#ff8a4a', .40], clouds: .9, cloud: '#75625f', moss: .1 },
  house: { haze: [.1, 1.5, 1], low: '#120d0a', high: '#0b0806', sun: [[-.7, .5, -.5], '#6a5a80', 0], clouds: 0, cloud: '#120d0a', moss: 0 },   /* v98.1822 · inside a building: nothing but dark beyond the walls */
  cave: { haze: [6, 44, .94], low: '#1d1620', high: '#08060b', sun: [[-.7, .5, -.5], '#6a5a80', .12], clouds: 0, cloud: '#1a141c', moss: .25 },
  town: { haze: [12, 80, .90], low: '#d5d8c0', high: '#6398c6', sun: [[-.78, .32, -.44], '#ffeab8', .42], clouds: .7, cloud: '#fff9ea', moss: .8 }
};
/* the same places by night, and in a mine */
const DARK = { low: '#2c3a5c', high: '#080d20', sun: [[-.62, .20, -.76], '#c4d2ff', .36], disc: .036, clouds: .45, cloud: '#46557c', stars: 1 };
export const lookOf = T => T.grand ? { ...LOOKS[T.grand], ...(T.light === 'night' && T.grand !== 'moon' ? DARK : {}) } : null;
/* which side the camera is on: the same vector as js/field-live-gl.js uses, set there */
export const SIDE = { value: null };
const ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x) };
export const outer = {
  lava: (x, z, h, o) => { const w = 1.1 * Math.sin(x * .55 + 1) + 1.1 * Math.sin(z * .6 + 2), k = ss(2.2, 5.2, o + w * .6); return h + (-5.5 - h) * k },
  /* the pass is cut into a slope: it climbs on the cliff side and falls away into the gorge on the other */
  gorge: (x, z, h, o) => z > 0 && z > Math.abs(x) * .7 ? h - 9 * ss(4, 15, o + Math.sin(x * .4) * 1.4) : h,
  coast: (x, z, h, o) => x < 0 && -x > Math.abs(z) * .62 ? h + (-4.5 - h) * ss(2.6, 9, o + Math.sin(z * .4) * 1.1) : h,
  moon: (x, z, h, o) => h - 5.2 * ss(9, 22, o + Math.sin(x * .21) * 2 + Math.cos(z * .19) * 2)
};
export const keep = { lava: () => false, gorge: (x, z, o) => !(z < 0 && o > 3.4) && !(x < 0 && o > 4.5 && z < 9) && !(z > 0 && o > 9), moon: (x, z, o) => o > 2 && o < 11 && !(x < 0 && z < 0), coast: (x, z, o) => !(x < 0 && o > 1.5) && o < 14 };

export function raise(kind, X) {
  if (kind === 'house') return;
  const { THREE, PR, KIT, place, EDGE, tone, glow, NIGHT, model, T, things } = X, L0 = lookOf(T), { rr, rnd, reseed, pick, mul } = PR, { sin, cos, abs, max, min, pow, hypot, PI, floor, sqrt } = Math, TAU = PI * 2, C = h => new THREE.Color(h).toArray();
  const hs = (x, y, z) => { const s = sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - floor(s) }, f3 = t => t * t * (3 - 2 * t);
  const no = (x, y, z) => { const i = floor(x), j = floor(y), k = floor(z), a = f3(x - i), b = f3(y - j), c = f3(z - k), l = (p, q, t) => p + (q - p) * t; return l(l(l(hs(i, j, k), hs(i + 1, j, k), a), l(hs(i, j + 1, k), hs(i + 1, j + 1, k), a), b), l(l(hs(i, j, k + 1), hs(i + 1, j, k + 1), a), l(hs(i, j + 1, k + 1), hs(i + 1, j + 1, k + 1), a), b), c) };

  /* ---------- rock that towers: a unit shape (radius 1, height 1), laid down as often as wanted ---------- */
  function tower(seed, prof, { beds = 0, crack = .5, nu = 64, nv = 44 } = {}) {
    const p = [], ix = [], co = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = (i % nu) / nu * TAU, t = j / nv, ca = cos(a), sa = sin(a), q = beds ? (floor(t * beds + no(ca * 1.6 + seed, t * 2, sa * 1.6) * .9) + pow((t * beds + no(ca * 1.6 + seed, t * 2, sa * 1.6) * .9) % 1, 5)) / beds : t;
      let r = prof(min(1, q)) * (.72 + .50 * no(ca * 1.5 + seed, t * 1.2, sa * 1.5 + seed)); const rib = abs(no(ca * 4.2 + seed * 2, t * 1.1, sa * 4.2) - .5) * 2; r *= 1 - crack * .34 * pow(1 - rib, 3) - .08 + .16 * no(ca * 7 + seed, t * 9, sa * 7); { const e = (j - nv + 5) / 5; if (e > 0) r *= sqrt(max(0, 1 - e * e)) }
      { const y = t * (beds || 4) + no(ca * 2 + seed, t * 3, sa * 2) * 1.3, lay = .86 + .20 * sin(y * 5.1) + .13 * sin(y * 12.7 + 2), k = lay * (.52 + .62 * pow(min(1, rib * 1.5), .7)) * (.74 + .36 * min(1, t * 2.4)) * (.88 + .24 * no(ca * 9, t * 22, sa * 9)), w = .5 + .5 * sin(y * 2.3 + seed); co.push(k * (1 + .06 * w), k, k * (1.03 - .12 * w)) }
      p.push(ca * r, (j > nv - 5 ? (1 - 5 / nv) + sin((j - nv + 5) / 5 * PI / 2) * .035 : t) * (1 - .13 * no(ca * 1.4 + seed, 1, sa * 1.4) * t * min(1, (nv - j) / 5)), sa * r) }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; ix.push(a, c, b, b, c, d) }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals();
    { const n = g.attributes.normal; for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), b = a + nu, v = [0, 1, 2].map(k => n.array[a * 3 + k] + n.array[b * 3 + k]), l = hypot(...v) || 1; for (const q of [a, b]) n.setXYZ(q, v[0] / l, v[1] / l, v[2] / l) } }
    g.setAttribute('color', new THREE.Float32BufferAttribute(co, 3)); return g }
  /* the stone of the kit, with beds, cracks and shade painted into the shape */
  const cliff = KIT.rockMat.clone(); cliff.vertexColors = true; cliff.onBeforeCompile = (sh, r) => { KIT.rockMat.onBeforeCompile(sh, r); if (L0.moss !== undefined) sh.uniforms.mossK = { value: L0.moss } }; cliff.customProgramCacheKey = KIT.rockMat.customProgramCacheKey; cliff.userData = KIT.rockMat.userData;
  /* a far mountain: ridges run down from a broken crest */
  function ridge(seed) { const n = 40, p = [], ix = [], co = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = i / n * 2 - 1, z = j / n * 2 - 1, d = hypot(x, z) + (no(x * 1.7 + seed, 1, z * 1.7) - .5) * .3; let f = 0, a = .5, q = 1.9; for (let k = 0; k < 5; k++) { f += a * pow(1 - abs(no(x * q + seed, k * 3, z * q) * 2 - 1), 1.7); a *= .52; q *= 2.15 } const b = max(0, 1 - d), h = (1 - Math.exp(-b * 2.1)) * pow(b, .55) * (.30 + .78 * f); p.push(x * 1.6, h - .02, z * 1.6); const c = .50 + .75 * f + .12 * (no(x * 12, 0, z * 12) - .5); co.push(c, c, c * 1.03) }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; ix.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2) } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(co, 3)); g.setIndex(ix); g.computeVertexNormals(); return g }
  /* one weathered block of a cliff: the field's own stones, larger and lighter to draw */
  function block(seed, nu = 14, nv = 9) { const p = [], ix = [], co = [], cut = [0, 1, 2, 3, 4].map(k => { const a = hs(seed, k, 1) * TAU, y = hs(seed, k, 2) * 1.3 - .4, q = sqrt(max(.05, 1 - y * y)); return [cos(a) * q, y, sin(a) * q, .72 + .22 * hs(seed, k, 3)] });
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = i % nu / nu * TAU, t = j / nv * PI, d = [cos(a) * sin(t), -cos(t), sin(a) * sin(t)], e = 5; let r = 1 / pow(pow(abs(d[0]), e) + pow(abs(d[1]), e) + pow(abs(d[2]), e), 1 / e); r *= 1 + .16 * (no(d[0] * 1.6 + seed, d[1] * 1.6, d[2] * 1.6) - .5); for (const [x, y, z, k] of cut) { const q = (d[0] * x + d[1] * y + d[2] * z) * r; if (q > k) r *= 1 + (k / q - 1) * .94 } p.push(d[0] * r, d[1] * r, d[2] * r); const c = .74 + .30 * min(1, (d[1] * r + 1) / 1.5); co.push(c, c, c) }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1; ix.push(a, c, b, b, c, c + 1) } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(co, 3)); g.setIndex(ix); g.computeVertexNormals(); return g }
  const far = (o, x, z, opt) => place(o, x, z, { far: true, y: 0, ...opt }), away = (x, z) => x * 26 - z * 34 > 0;   // the sun stands at (−26, 34): only what lies on its far side throws a shadow, and that away from the fight
  /* list = [x, y, z, sx, sy, sz, turn, colour, tilt] */
  function many(geo, list, mat = cliff) { for (const on of [true, false]) { const l = list.filter(q => away(q[0], q[2]) === on); if (!l.length) continue; const im = new THREE.InstancedMesh(geo, mat, l.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(); l.forEach((q, i) => { E.set(q[8] || 0, q[6] || 0, q[9] || 0, 'YXZ'); im.setMatrixAt(i, M.compose(new THREE.Vector3(q[0], q[1], q[2]), Q.setFromEuler(E), new THREE.Vector3(q[3], q[4], q[5]))); im.setColorAt(i, new THREE.Color(...(q[7] || tone()))) });
      im.castShadow = on; im.receiveShadow = true; im.computeBoundingSphere(); const g = new THREE.Group(); g.add(im); far(g, 0, 0, {}); im.castShadow = on } }
  const MESA = [3, 11, 23].map(s => tower(s, t => 1.18 - .30 * t, { beds: 7, crack: .8 })), LOW = { nu: 30, nv: 20 }, PEAK = [5, 17, 29, 41].map(s => ridge(s)), SPIRE = [7, 19, 31].map(s => tower(s, t => pow(1 - t, .62) * (1 - .18 * sin(t * 9 + s)) + .05, { beds: 9, crack: .6 })), MESA0 = [4, 13].map(s => tower(s, t => 1.18 - .30 * t, { beds: 5, crack: .8, ...LOW })), SPIRE0 = [8, 21].map(s => tower(s, t => pow(1 - t, .62) + .05, { beds: 6, crack: .6, ...LOW }));
  const MOUND = [6, 15].map(s => tower(s, t => sqrt(max(0, 1 - t * t)) * 1.1 + .02, { beds: 0, crack: .12, ...LOW })), TRUNK = [9, 27].map(s => tower(s, t => .62 + .85 * Math.exp(-t * 13), { beds: 0, crack: 1.1, nu: 40, nv: 22 })), PILLAR = [2, 14].map(s => tower(s, t => .42 + .95 * pow(abs(2 * t - 1), 2.3), { beds: 6, crack: .7, nu: 40, nv: 28 }));
  const spread = (shapes, list, mat) => shapes.forEach((g, k) => many(g, list.filter((q, i) => i % shapes.length === k), mat));
  const bank = (x0, z0, x1, z1, n, h, r, w = 1) => Array.from({ length: n }, (_, i) => { const t = (i + rr(.2, .8)) / n, R1 = rr(...r); return [x0 + (x1 - x0) * t + rr(-w, w), -1.2, z0 + (z1 - z0) * t + rr(-w, w), R1, rr(...h), R1 * rr(.75, 1.1), rr(0, 6)] });
  /* a cliff built of blocks, the way the field's own cliffs are: rows that step back, only on the side the fight can see · at = the crags of bank() */
  const BLOCK = [1, 2, 3, 4, 5].map(k => block(k * 7.3)), PLAIN = [1, 2, 3].map(k => block(k * 7.3, 9, 6)), near = [], yon = []; let heap = near;   // stones far behind the field are drawn with fewer faces
  function crag([x, y, z, rx, h, rz], { k = 1, size = 1, tint, core = true } = {}) { heap = max(abs(x), abs(z)) > EDGE + 17 ? yon : near; const face = Math.atan2(-z, -x), paint = q => tint ? mul(C(pick(tint)), rr(.86, 1.12) * q) : tone(q * k); let Y = y - .6; const top = y + h;
    while (Y < top) { const t = max(0, (Y - y) / h), H = min(rr(1.0, 3.6) * size, max(1.0, top - Y + .5)), ph = rr(-.5, .5), sh = 1 - .24 * t - .05 * floor(t * 3.2), w0 = rr(.95, 1.6) * size, n = max(5, Math.round(PI * 1.35 * (rx + rz) / 2 * sh / (w0 * 1.45)));
      for (let i = 0; i <= n; i++) { const a = face + ((i + ph) / n - .5) * PI * 1.35 + rr(-.07, .07), out = sh * (.80 + .42 * no(cos(a) * 1.9 + x, t * 2.6, sin(a) * 1.9 + z)), w = w0 * rr(.70, 1.45); heap.push([x + cos(a) * rx * out, Y + H / 2 + rr(-.45, .45), z + sin(a) * rz * out, w, H * .60, w * rr(.75, 1), -a + PI / 2 + rr(-.3, .3), paint(rr(.90, 1.04)), rr(-.08, .08), rr(-.07, .07)]) } Y += H * .92 }
    for (let i = 0; i < 7; i++) { const a = rr(0, TAU), q = sqrt(rnd()) * .62, w = rr(1.3, 2.3) * size; heap.push([x + cos(a) * rx * q, top + rr(-.5, .2), z + sin(a) * rz * q, w * 1.25, w * .62, w, rr(0, 6), paint(1.05), rr(-.12, .12), rr(-.12, .12)]) }
    for (let i = 0; i < 6; i++) { const a = face + rr(-1.3, 1.3), w = rr(.35, 1.0) * size, q = 1.12 + rr(.02, .24); heap.push([x + cos(a) * rx * q, y + 1.1 + w * .35, z + sin(a) * rz * q, w * 1.2, w, w, rr(0, 6), paint(.95), rr(-.3, .3), rr(-.3, .3)]) }
    if (core) hearts.push([x, y - .5, z, rx * .80, h + .4, rz * .80, rr(0, 6), paint(.55)]); heap = near }
  const hearts = [];
  /* free ground: no road, no river, nothing of the field itself */
  const free = (x, z, r = 0) => { for (const [a, b] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) if (max(abs(x + a), abs(z + b)) < EDGE + 1 || X.taken(x + a, z + b)) return false; return true };
  /* trees that would grow through a giant go */
  const clear = (x, z, r) => { for (const t of things) if (/^(tree|plant|farm)-/.test(t.model || '') && hypot(t.x - x, t.z - z) < r) { t.o.removeFromParent(); t.gone = 1 } };
  const round = (n, d0, d1, fn, jit = .5) => { for (let i = 0; i < n; i++) { const a = (i + rr(-jit, jit)) / n * TAU, m = 1 / max(abs(cos(a)), abs(sin(a))), d = EDGE * (1 + (m - 1) * .55) + rr(d0, d1); fn(cos(a) * d, sin(a) * d, a, i) } };
  const range = (n, d, r, h, k = .95, col) => { const F = []; for (let i = 0; i < n; i++) { const a = i / n * TAU + rr(-.08, .08), D = rr(...d), R1 = rr(...r); F.push([cos(a) * D, -5, sin(a) * D, R1, rr(...h), R1 * rr(.8, 1.1), rr(0, 6), col ? mul(C(col), rr(.9, 1.1)) : mul(tone(), k)]) } spread(PEAK, F) };
  /* a plane of light or water · a sheet that falls */
  const LIT = (frag, extra = {}) => new THREE.ShaderMaterial({ uniforms: { side: SIDE }, transparent: true, depthWrite: false, side: THREE.DoubleSide, ...extra, vertexShader: `uniform vec2 side;varying float gone;varying vec3 w;varying vec2 v;void main(){v=uv;gone=${extra.depthWrite ? '0.' : `smoothstep(${(EDGE * .3).toFixed(1)},${(EDGE * .8).toFixed(1)},dot(modelMatrix[3].xz,side))`};vec4 p=modelMatrix*vec4(position,1.);${extra.blending ? 'gone=max(gone,1.-smoothstep(.25,.65,abs(dot(normalize(mat3(modelMatrix)*vec3(0.,0.,1.)),normalize(cameraPosition-p.xyz)))));' : ''}w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader: `varying float gone;varying vec3 w;varying vec2 v;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return n(p)*.5+n(p*2.1+3.)*.27+n(p*4.3+7.)*.15+n(p*9.1)*.08;}${frag.replace(/\}$/, 'gl_FragColor*=1.-gone;if(gone>.99)discard;}')}` });
  const raw = (geo, mat, x, y, z, turn = 0) => { const m = new THREE.Mesh(geo, mat), g = new THREE.Group(); m.castShadow = m.receiveShadow = false; m.renderOrder = mat.transparent ? 3 : 0; g.add(m); g.position.set(x, y, z); g.rotation.y = turn; X.root.add(g); return g };
  const sheet = (y, mat, size = 260) => { const g = new THREE.PlaneGeometry(size, size); g.rotateX(-PI / 2); return raw(g, mat, 0, y, 0) };
  const fall = (x, y0, z, h, wd, turn, mat, out = .9) => { const g = new THREE.PlaneGeometry(wd, 1, 10, 24), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = .5 - p.getY(i), s = p.getX(i) / wd; p.setXYZ(i, p.getX(i) * (.72 + .5 * t), h * (1 - t), out * (1 - pow(1 - t, 2.4)) + .18 * cos(s * 7)) } g.computeVertexNormals(); return raw(g, mat, x, y0, z, turn) };
  /* a wide, soft beam of light, always leaning the way the light comes from */
  const beam = (x, z, h, w0, w1, turn, col, k, lean = .35) => { const g = new THREE.PlaneGeometry(1, 1, 1, 1), p = g.attributes.position; for (let i = 0; i < 4; i++) { const t = p.getY(i) + .5, s = p.getX(i); p.setXYZ(i, s * (w1 + (w0 - w1) * t) - lean * h * t, h * t, 0) } raw(g, LIT(`void main(){float a=smoothstep(0.,.35,v.x)*smoothstep(1.,.65,v.x)*smoothstep(0.,.25,v.y)*smoothstep(1.,.55,v.y);a*=.55+.6*n(vec2(v.x*7.,1.));gl_FragColor=vec4(vec3(${new THREE.Color(col).toArray().map(q => q.toFixed(3)).join()})*${k.toFixed(3)}*a,0.);}`, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor }), x, 0, z, turn) };
  /* squared blocks of a ruin · one list for the whole ruin */
  const blocks = []; const stone = (x, y, z, a, b, c, turn, k = 1, tilt = 0) => blocks.push([x, y, z, a, b, c, turn, tone(k), tilt]);
  reseed(4100);

  if (kind === 'lava') {
    /* the field is an island of black rock in a lake of fire */
    sheet(-1.5, LIT(`void main(){vec2 p=w.xz*.17;p+=vec2(fb(p*1.3),fb(p*1.3+5.))*1.3;vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(float(x),float(y)),s=o+vec2(h(i+o),h(i+o+31.))*.85-f;float d=dot(s,s);if(d<a){b=a;a=d;}else if(d<b)b=d;}
      float c=1.-smoothstep(.02,.30,sqrt(b)-sqrt(a)),q=fb(w.xz*.09+3.),r=max(max(abs(w.x),abs(w.z))-${EDGE.toFixed(1)},0.);float hot=clamp(c*(.45+q)+smoothstep(.52,.70,q)*.9+(1.-smoothstep(3.,9.,r))*.35,0.,1.);
      vec3 k=mix(vec3(.030,.012,.012),vec3(.95,.10,.012),smoothstep(.05,.55,hot));k=mix(k,vec3(2.3,.66,.09),smoothstep(.55,1.,hot));gl_FragColor=vec4(k,1.);}`, { transparent: false, depthWrite: true }));
    for (const [a, r] of [[0, 6], [1.57, 6], [3.14, 6], [4.71, 6]]) glow(cos(a) * (EDGE + r), .2, sin(a) * (EDGE + r), 'ember', 1.3);
    const L = []; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + rr(-.08, .08), d = EDGE + rr(13, 24) + 5 * abs(sin(a * 2)), r = rr(3.2, 6.5); L.push([cos(a) * d, -4, sin(a) * d, r, rr(15, 34), r * rr(.8, 1.2), rr(0, 6), mul(tone(), .55)]) } spread(SPIRE, L);
    const N = []; for (let i = 0; i < 22; i++) { const a = rr(0, TAU), d = EDGE * 1.18 + rr(6.5, 13), r = rr(.5, 1.5); N.push([cos(a) * d, -3.4, sin(a) * d, r, rr(3, 7.5), r, rr(0, 6), mul(tone(), .7)]) } spread(SPIRE0, N);
    const W = []; for (let i = 0; i < 30; i++) { const a = i / 30 * TAU, d = 78 + rr(-6, 10), r = rr(11, 17); W.push([cos(a) * d, -5, sin(a) * d, r, rr(38, 66), r, rr(0, 6), mul(tone(), .42)]) } spread(MESA0, W);
    const mt = LIT(`void main(){float s=fb(vec2(v.x*9.,v.y*1.6+3.)),e=smoothstep(0.,.18,v.x)*smoothstep(1.,.82,v.x);float hot=clamp(s*1.5-.12+(1.-abs(v.x-.5)*2.)*.35,0.,1.);gl_FragColor=vec4(mix(vec3(.42,.018,.003),vec3(1.5,.30,.022),smoothstep(.15,1.,hot)*(.55+.6*n(vec2(v.x*22.,v.y*5.)))),smoothstep(.12,.62,e*(.75+.5*n(vec2(v.y*6.,v.x*3.)))+s*.3-.1)*smoothstep(1.,.90,v.y+.10*n(vec2(v.x*9.,2.))));}`);
    for (const [x, z, h, w] of [[-31, -17, 19, 4.6], [-15, -33, 24, 6], [30, -20, 18, 4], [-26, 26, 18, 4], [24, 30, 20, 5]]) { const t = Math.atan2(-x, -z); crag([x - sin(t) * 6.2, -4, z - cos(t) * 6.2, 6.2, h + 5.0, 6.2], { k: .62, size: 1.3 }); fall(x + sin(t) * 1.5, -2.4, z + cos(t) * 1.5, h - 1.5, w, t, mt, 1.4) }
    /* what lies on the shore: the ribs of a dragon far larger than the one that lives here */
    const g = new PR.Geo(), K = C('#cbb99a'); for (const [sx, sz, turn, S] of [[-EDGE - 7.6, -2, .12, 1], [2, -EDGE - 7.4, 1.45, .92]]) { const T = (x, y, z) => { const c = cos(turn), s = sin(turn); return [sx + (x * c + z * s) * S, y * S - .6, sz + (-x * s + z * c) * S] };
      for (let i = 0; i < 9; i++) { const z = -9 + i * 2.25, H = 8.6 * (1 - pow(abs(i - 3.6) / 7.2, 1.7)), B = 3.5 * (1 - pow(abs(i - 3.8) / 8, 1.6)), cut = i === 2 ? .62 : i === 6 ? .8 : 1; for (const e of [-1, 1]) { const pts = []; for (let k = 0; k <= 14; k++) { const t = k / 14 * cut * (e > 0 && i === 5 ? .6 : 1), a = t * 2.45; pts.push(T(e * B * sin(a) * 1.08 + e * .15, H * (1 - t) * (.55 + .45 * cos(a * .35)) + .2, z + .9 * sin(t * 2.2))) } g.tube(pts, t => .34 * (1 - .62 * t) + .04 * sin(t * 30), K, 0, 10) } g.lathe(...T(0, H + .1, z), [[0, -.62], [.42, -.52], [.58, -.18], [.56, .18], [.40, .46], [.20, .62], [0, .68]], mul(K, .92), 12, w => 1 + .12 * sin(w * 3)) } }
    { const o = new THREE.Group(), m = g.build(PR.mat); o.add(m); far(o, 0, 0, {}); m.castShadow = false }
  }

  if (kind === 'gorge') {
    const R0 = EDGE; const L = [...bank(-R0 - 26, -R0 - 9, R0 + 24, -R0 - 9.5, 11, [11, 19], [4.4, 6.6], 1.6), ...bank(-R0 - 34, -R0 - 20, R0 + 34, -R0 - 21, 9, [22, 34], [8, 11], 3), ...bank(-R0 - 12, -R0 - 6, -R0 - 11, -R0 + 1.5, 3, [12, 17], [4, 5.4], 1), ...bank(-R0 - 24, R0 + 14, -R0 - 40, -4 + R0, 4, [12, 22], [6, 9], 2), ...bank(R0 + 13, -R0 - 8, R0 + 17, R0 + 16, 6, [8, 15], [4, 6.4], 2), ...bank(-30, R0 + 34, 40, R0 + 36, 8, [14, 26], [7, 10], 3)]; L.forEach((q, i) => { const deep = max(abs(q[0]), abs(q[2])) - R0; if (deep < 17) crag(q, { size: 1.15 }); else spread(MESA, [q]) });
    const S1 = []; for (let i = 0; i < 40; i++) { const [x, , z, r] = L[floor(rnd() * 20)], a = rr(0, TAU), q = rr(.7, 2.1); if (max(abs(x + cos(a) * r), abs(z + sin(a) * r)) < R0 + 3) continue; S1.push([x + cos(a) * r * 1.15, -.5, z + sin(a) * r * 1.15, q, q * rr(1, 2.6), q, rr(0, 6)]) } S1.length = 0;
    const F = []; for (let i = 0; i < 30; i++) { const a = i / 30 * TAU + rr(-.06, .06), d = rr(92, 118), r = rr(17, 30); F.push([cos(a) * d, -6, sin(a) * d, r, rr(24, 52), r, rr(0, 6), mul(tone(), .95)]) } spread(PEAK, F); clear(-R0 - 13.5, -1, 9);
    /* an old road bridge crosses high over the pass, its middle long fallen */
    const span = (px, pz, turn, n, top, w, gone) => { const c = cos(turn), s = sin(turn), put = (x, y, z, a, b, d, t = 0, k = 1) => stone(px + x * c + z * s, y, pz - x * s + z * c, a, b, d, turn, k, 0); const W2 = 7.4;
      for (let i = 0; i <= n; i++) { const x = (i - n / 2) * W2; for (let y = -3; y < top - 1; y += .92) for (const z of [-.78, .78]) for (const q of [-.72, .72]) put(x + q + rr(-.05, .05), y, z + rr(-.05, .05), .76, .49, .82, 0, rr(.88, 1.08));
        if (i === n) continue; const lost = gone.includes(i), M = x + W2 / 2, r = W2 / 2 - 1.1, y0 = top - r - 1.4; for (let k = 0; k <= 12; k++) { if (lost && k > 2 && k < 11) continue; const a = k / 12 * PI; for (const z of [-.8, .8]) { blocks.push([px + (M - cos(a) * (r + .35)) * c + z * s, y0 + sin(a) * (r + .35), pz - (M - cos(a) * (r + .35)) * s + z * c, .42, .50, .82, turn, tone(1.05), 0, a - PI / 2]) } }
        for (let x2 = -W2 / 2 + .5; x2 < W2 / 2; x2 += 1.0) { if (lost && abs(x2) < rr(1.4, 2.4)) continue; const arch = y0 + sqrt(max(0, (r + .8) ** 2 - x2 * x2)); for (let y = max(arch, y0) + .3; y < top; y += .84) for (const z of [-.8, .8]) if (!(lost && abs(x2) < 2.6 && y > top - 1.4)) put(M + x2, y, z, .52, .44, .8, 0, rr(.9, 1.06)); if (!lost) { put(M + x2, top + .12, 0, .54, .18, 1.78, 0, 1.1); for (const z of [-1.6, 1.6]) if (rnd() < .78) put(M + x2, top + .62, z, .50, .38, .2, 0, 1.04) } } } };
    span(-R0 - 13.5, -1, PI / 2 + .10, 4, 10.6, 0, [2]);
    const wt = LIT(`void main(){float s=fb(vec2(v.x*16.,v.y*1.3+2.)),e=smoothstep(0.,.25,v.x)*smoothstep(1.,.75,v.x);float a=clamp(e*1.25*(.45+s*.9)-.10,0.,1.)*smoothstep(1.02,.94,v.y);gl_FragColor=vec4(mix(vec3(.42,.58,.66),vec3(1.25,1.28,1.24),smoothstep(.32,.62,s+(1.-v.y)*.12)),a);}`), mist = LIT(`void main(){vec2 q=v*2.-1.;float a=smoothstep(1.,.0,length(q))*(.45+.7*fb(v*4.));gl_FragColor=vec4(vec3(1.05,1.04,.98),a*.55);}`);
    const cas = (x, z, h, w, t) => { fall(x, -1, z, h, w, t, wt, 1.6); for (let i = 0; i < 3; i++) raw(new THREE.PlaneGeometry(w * 2.3, w * 1.5), mist, x + sin(t) * (1.8 + i * .5) + (i - 1) * .8, .7, z + cos(t) * (1.8 + i * .5), t) };
    cas(-R0 + 2.5, -R0 - 3.7, 13.5, 2.6, .16); cas(R0 + 7.6, -R0 + 1, 9, 2, -PI / 2);
    for (const [x, z, k] of [[-R0 - 6, -4, .09], [-R0 + 3, -R0 - 2.4, .08], [R0 - 2, -R0 - 3, .07]]) beam(x, z, 15, 3.2, 5.4, .45, '#ffe2a8', k, -.42);
  }

  if (kind === 'moon') {
    /* a ring of columns as tall as towers; the gate still stands where the moon rises */
    const R0 = EDGE + 4.6, tint = ['#b9bccb', '#a9adbf', '#c4c5cf'], base = (x, z, s) => { clear(x, z, s * 1.05); for (const [y, r, h] of [[-.2, 1.28, .34], [.42, 1.06, .30]]) for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; stone(x + cos(a) * r * s * .5, y * s * .5, z + sin(a) * r * s * .5, s * .30, h * s * .5, s * .26, -a + PI / 2, 1.05) } };
    const col = (x, z, s, broken, seed) => { base(x, z, s); far(KIT.column(seed, broken, pick(tint)), x, z, { y: s * .28, size: s, turn: rr(0, 6) }) };
    let k = 0; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + .12, d = R0 * (1 + .30 * pow(abs(sin(a * 2)), 2)), x = cos(a) * d, z = sin(a) * d; if (hypot(x + R0 * .92, z + R0 * .92) < 6) continue; const broken = [1, 0, 1, 1, 0, 0, 1][k++ % 7]; col(x, z, broken ? rr(3.2, 4.1) : 3.9, !!broken, .11 + i * .037) }
    /* the gate */
    { const gx = -R0 * .98, gz = -R0 * .98, t = PI / 4, c = cos(t), s = sin(t), at = q => [gx + q * c, gz - q * s]; for (const q of [-4.4, 4.4]) { const [x, z] = at(q); base(x, z, 5.4); far(KIT.column(.71 + q * .01, false, tint[0]), x, z, { y: 1.5, size: 4.6 }) }
      for (let i = 0; i <= 22; i++) { const a = i / 22 * PI, r = 4.5, q = -cos(a) * r, y = 14.6 + sin(a) * r * .94, [x, z] = at(q); blocks.push([x, y, z, .74, .46, .95, t, mul(C(tint[2]), rr(1.0, 1.12)), 0, a - PI / 2]); if (i < 23) blocks.push([gx - cos(a) * (r + 1) * c, 14.6 + sin(a) * (r + 1) * .94, gz + cos(a) * (r + 1) * s, .80, .34, 1.05, t, mul(C(tint[1]), rr(.95, 1.08)), 0, a - PI / 2]) } }
    /* fallen drums */
    for (let i = 0; i < 16; i++) { const a = rr(0, TAU), d = (EDGE + rr(1.8, 6.5)) * (1 + .3 * pow(abs(sin(a * 2)), 2)), s = rr(.7, 1.25); stone(cos(a) * d, s * .42, sin(a) * d, s * .95, s * .62, s * .85, rr(0, 6), 1.04, rr(-.25, .25)) }
    /* the lake the hill looks down on, and the way the moon draws across it */
    const m = LOOKS.moon.sun[0], l = hypot(m[0], m[2]);
    sheet(-3.6, LIT(`void main(){vec2 d=vec2(${(m[0] / l).toFixed(4)},${(m[2] / l).toFixed(4)});float a=dot(w.xz,d),b=abs(w.x*d.y-w.z*d.x),r=n(vec2(b*.8,a*2.2))*.6+n(w.xz*vec2(1.3,3.1))*.4;float path=smoothstep(4.+a*.16,0.,b)*step(0.,a);gl_FragColor=vec4(mix(vec3(.020,.032,.075),vec3(.09,.12,.23),r*.6)+vec3(.85,.88,1.05)*path*smoothstep(.40,.74,r)*1.5,1.);}`, { transparent: false, depthWrite: true }));
    const F = []; for (let i = 0; i < 30; i++) { const a = i / 30 * TAU + rr(-.06, .06), d = rr(88, 112), r = rr(16, 27), mid = cos(a - Math.atan2(m[2], m[0])); F.push([cos(a) * d, -6, sin(a) * d, r, rr(18, 36) * (mid > .93 ? .5 : 1), r, rr(0, 6), mul(tone(), .8)]) } spread(PEAK, F);
    for (const [x, z, k2] of [[-EDGE - 1, -5, .22], [-4, -EDGE - 1, .20], [-1, -1, .12], [-EDGE * .8, -EDGE * .8, .26]]) beam(x, z, 17, 2.4, 4.6, .78, '#b9c6ff', k2, .38);
  }

  const water = (deep, light, k) => LIT(`void main(){vec2 q=w.xz;float r=n(q*vec2(.5,1.5)+n(q*.3)*2.)*.55+n(q*vec2(1.7,4.1))*.45,far=smoothstep(10.,90.,length(q));vec3 c=mix(vec3(${deep}),vec3(${light}),smoothstep(.35,.85,r)*.55+far*.35);gl_FragColor=vec4(c+vec3(1.,.95,.8)*smoothstep(.74,.86,r)*${k},1.);}`, { transparent: false, depthWrite: true });
  const white = (a, b) => LIT(`void main(){float s=fb(vec2(v.x*16.,v.y*1.3+2.)),e=smoothstep(0.,.30,v.x)*smoothstep(1.,.70,v.x);float a=clamp(e*1.25*(.5+s*.9)-.10,0.,1.)*smoothstep(1.,.93,v.y+.06*n(vec2(v.x*8.,1.)));gl_FragColor=vec4(mix(vec3(${a}),vec3(${b}),smoothstep(.32,.62,s+(1.-v.y)*.12)),a);}`);
  const puff = (col, k) => LIT(`void main(){vec2 q=v*2.-1.;float a=smoothstep(1.,.0,length(q))*(.35+.8*fb(v*4.));gl_FragColor=vec4(vec3(${C(col).map(q => q.toFixed(3)).join()}),a*${k});}`);
  const halo = (x, y, z, size, col, k) => { const g = new THREE.PlaneGeometry(size, size); raw(g, LIT(`void main(){float a=pow(max(0.,1.-length(v*2.-1.)),2.2);gl_FragColor=vec4(vec3(${C(col).map(q => q.toFixed(3)).join()})*a*${k},0.);}`, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor }), x, y, z, Math.atan2(-x, -z)) };
  const dim = NIGHT ? .30 : 1, spill = (x, z, h, w) => { const t = Math.atan2(-x, -z), S = sin(t), K = cos(t); crag([x - S * 5.2, -1.2, z - K * 5.2, 5, h + 1.4, 5], { size: 1.1, tint: kind === 'ice' ? ICE : null }); fall(x, -.6, z, h, w, t, kind === 'ice' ? white('.45,.66,.86', '.95,1.05,1.12') : white(NIGHT ? '.10,.15,.24' : '.42,.58,.66', NIGHT ? '.42,.50,.66' : '1.15,1.18,1.14'), 2.6); clear(x, z, 4); for (let i = 0; i < 3; i++) raw(new THREE.PlaneGeometry(w * 2.6, w * 1.7), puff(kind === 'ice' ? '#e6f0fa' : NIGHT ? '#5a6a8c' : '#fbf6e8', .5), x + S * (1.6 + i * .5) + (i - 1) * .8, .7, z + K * (1.6 + i * .5), t) }, ICE = ['#a9c1d8', '#bccfe2', '#94aec8'];
  const wall = (n, d0, d1, h, r, o) => round(n, d0, d1, (x, z) => { const R1 = rr(...r); if (!free(x, z, R1)) return; clear(x, z, R1 * 1.25); const Hh = rr(...h); crag([x, -1.2, z, R1, Hh, R1 * rr(.75, 1.05)], o); const l = hypot(x, z), tx = -z / l, tz = x / l; for (const e of [-1, 1]) { const q = R1 * rr(.55, .8), D = (R1 + q) * rr(.62, .8) * e, X1 = x + tx * D + x / l * q * .4, Z1 = z + tz * D + z / l * q * .4; if (!free(X1, Z1, q)) continue; clear(X1, Z1, q * 1.2); crag([X1, -1.2, Z1, q, Hh * rr(.38, .74), q], { ...o, size: (o?.size || 1) * .85, core: false }); hearts.push([X1, -1.7, Z1, q * .8, Hh * .36, q * .8, rr(0, 6), tone(.5)]) } });
  const big = (name, x, z, size, y = -.2) => { if (!free(x, z, 2.2)) return false; clear(x, z, 3); far(model(name), x, z, { y: y + min(0, X.H(x, z)), size, turn: rr(0, 6), shade: NIGHT ? 0x9aa8c4 : undefined }); return true };
  /* only the crown of a tree: what lies below a third of its height is cut away, so that it can sit round a trunk of our own */
  const crowns = {}, crown = name => { const o = model(name); o.updateMatrixWorld(true); const inv = o.matrixWorld.clone().invert(), v = new THREE.Vector3(), M = new THREE.Matrix4(); let top = 0; o.traverse(q => { if (q.isMesh) { const p = q.geometry.attributes.position; M.multiplyMatrices(inv, q.matrixWorld); for (let i = 0; i < p.count; i += 7) top = max(top, v.fromBufferAttribute(p, i).applyMatrix4(M).y) } });
    let n = 0; o.traverse(q => { if (!q.isMesh) return; const key = name + n++; if (!crowns[key]) { const g = q.geometry.clone(), p = g.attributes.position, I = g.index ? g.index.array : Array.from({ length: p.count }, (_, i) => i), keep = []; M.multiplyMatrices(inv, q.matrixWorld); for (let i = 0; i < I.length; i += 3) if (v.fromBufferAttribute(p, I[i]).applyMatrix4(M).y > top * .36) keep.push(I[i], I[i + 1], I[i + 2]); g.setIndex(keep); g.clearGroups(); crowns[key] = g } q.geometry = crowns[key] }); return o };
  const shafts = (n, col, k) => { for (let i = 0; i < n; i++) { const a = rr(0, TAU), d = EDGE * rr(.5, 1.25); beam(cos(a) * d, sin(a) * d, 17, rr(1.6, 3), rr(3, 5.4), rr(.3, .9), col, k * rr(.7, 1.2), -.40) } };

  if (kind === 'crags' || kind === 'canyon') {
    const red = kind === 'canyon'; wall(9, 7, 13, red ? [9, 17] : [8, 16], [3.6, 5.8], { size: 1.1 }); wall(12, 22, 32, [16, 30], [6, 9], { size: 1.8 }); range(26, [90, 116], [18, 30], red ? [16, 34] : [30, 62], NIGHT ? .7 : .95);
    { let done = 0; round(9, 6, 8, (x, z) => { if (done > (red ? -1 : 1) || !free(x, z, 3) || red) return; done++; spill(x, z, rr(8, 12), rr(1.7, 2.5)) }, .3) }
    if (red) round(5, 9, 13, (x, z, a) => { if (!free(x, z, 5)) return; clear(x, z, 7); const t = -a + PI / 2, R1 = rr(4.2, 5.6), c = cos(t), s = sin(t); for (let i = 0; i <= 15; i++) { const b = i / 15 * PI, w = 1.15 + .9 * pow(abs(cos(b)), 2); for (const e of [-.55, .55]) heap.push([x + cos(b) * R1 * c + e * s, -.6 + sin(b) * R1 * 1.35, z - cos(b) * R1 * s + e * c, w, w * 1.05, w * .95, t + rr(-.2, .2), tone(rr(.95, 1.08)), rr(-.1, .1), b + rr(-.15, .15)]) } }, .35);
    shafts(4, NIGHT ? '#a9bbff' : '#ffe6b0', NIGHT ? .10 : .07);
  }
  if (kind === 'vale' || kind === 'town') {
    /* green hills that roll away to blue mountains, and a few trees older than the villages */
    const H = []; round(20, 26, 52, (x, z) => { const q = rr(11, 20); H.push([x, -2.5, z, q, rr(4, 9), q * rr(.8, 1.2), rr(0, 6), mul(C(NIGHT ? '#3a4a44' : '#7f9450'), rr(.9, 1.15))]) }); spread(MOUND, H); range(28, [94, 118], [20, 32], [28, 58], NIGHT ? .7 : 1);
    const oak = (X.trees || []).filter(t => /oak|round|broad/.test(t)); if (oak.length) { let n = 0; round(kind === 'town' ? 5 : 6, kind === 'town' ? 12 : 5.5, kind === 'town' ? 17 : 9, (x, z) => { if (n < 4 && big(oak[n % oak.length], x, z, rr(1.7, 2.3))) n++ }) }
    if (kind === 'vale') { wall(4, 8, 14, [5, 9], [3, 4.4], { size: .95 }) }
  }
  if (kind === 'wood') {
    /* the old wood: trees that need ten people to put their arms round them, light coming down between */
    const oak = ['tree-oak', 'tree-round'], leafy = oak, at = []; round(13, 3.6, 8, (x, z) => { if (at.length < 11 && free(x, z, 2.4) && !at.some(q => hypot(q[0] - x, q[1] - z) < 6)) at.push([x, z]) }, .4);
    const B = [], g = new PR.Geo(), bark = C(NIGHT ? '#4d4a4c' : '#7a624a'); for (const [x, z] of at) { clear(x, z, 4.2); const q = rr(1.5, 2.3), y = min(0, X.H(x, z)) - .4; const tall = rr(50, 60); B.push([x, y, z, q, tall, q, rr(0, 6), mul(bark, rr(.85, 1.15))]); const m = floor(rr(6, 9)); for (let i = 0; i < m; i++) { const a = i / m * TAU + rr(-.25, .25), l = q * rr(1.7, 2.7), b = rr(-.5, .5); g.tube([[0, 1.9], [.35, .95], [.7, .36], [1, -.12]].map(([t, h]) => [x + cos(a + b * t) * (q * .62 + (l - q * .62) * t), y + .4 + h * q * .62, z + sin(a + b * t) * (q * .62 + (l - q * .62) * t)]), t => q * .34 * (1 - .72 * t), mul(bark, rr(.7, .95)), 0, 9) }
      if (oak.length) { const S0 = rr(3.0, 3.8); far(crown(pick(leafy)), x, z, { y: y + rr(9, 12), size: S0, turn: rr(0, 6), shade: NIGHT ? 0x8a9ab8 : undefined }) } }
    spread(TRUNK, B); { const o = new THREE.Group(), m = g.build(PR.mat); o.add(m); if (at.length) { far(o, 0, 0, {}); m.castShadow = false } }
    const W = []; round(46, 15, 48, (x, z) => { const q = rr(.8, 1.7); W.push([x, -1, z, q, rr(56, 70), q, rr(0, 6), mul(bark, .8)]) }, .5); spread(TRUNK, W); shafts(8, NIGHT ? '#a9bbff' : '#fff0b0', NIGHT ? .10 : .13);
  }
  if (kind === 'ice') {
    wall(9, 7, 12, [8, 17], [3.4, 5.6], { size: 1.15, tint: ICE }); range(28, [88, 114], [20, 32], [36, 70], 1, NIGHT ? '#7f92b4' : '#e4edf6'); wall(11, 22, 31, [15, 28], [6, 9], { size: 1.8, tint: ICE });
    let n = 0; round(9, 6, 8, (x, z) => { if (n > 2 || !free(x, z, 3)) return; n++; spill(x, z, rr(8, 12), rr(2, 3)) }, .3);
    /* splinters of ice as tall as houses */
    round(9, 3.4, 6, (x, z, a, i) => { if (i % 2 || !free(x, z, 2)) return; clear(x, z, 3); far(KIT.ice(.13 + i * .07), x, z, { size: rr(2.6, 4.2), y: -.2, turn: rr(0, 6) }) }, .4);
  }
  if (kind === 'coast') {
    const s0 = LOOKS.coast.sun[0]; sheet(-1.55, water(NIGHT ? '.012,.03,.07' : '.035,.17,.23', NIGHT ? '.06,.10,.19' : '.20,.42,.46', NIGHT ? '.12' : '.32'));
    /* stacks of rock standing in the surf, one of them a gate */
    for (let i = 0; i < 9; i++) { const z = -34 + i * 8.4 + rr(-2, 2), x = -EDGE - rr(12, 30), q = rr(1.9, 4); crag([x, -2.4, z, q, rr(6, 15), q * rr(.8, 1.1)], { size: 1 }); for (let k = 0; k < 2; k++) raw(new THREE.PlaneGeometry(q * 4, 1.3), puff(NIGHT ? '#8fa2c8' : '#ffffff', .5), x + q * 1.0, -1.0, z + rr(-1, 1), PI / 2) }
    { const x = -EDGE - 12, z = -7, R1 = 5; for (let i = 0; i <= 17; i++) { const b = i / 17 * PI, w = 1.2 + 1.0 * pow(abs(cos(b)), 2); for (const e of [-.7, .7]) heap.push([x + e, -2.2 + sin(b) * R1 * 1.75, z + cos(b) * R1, w, w * 1.05, w, PI / 2 + rr(-.2, .2), tone(rr(.95, 1.06)), rr(-.1, .1), b + rr(-.15, .15)]) } }
    round(8, 8, 14, (x, z) => { if (x < EDGE * .2 && z > -EDGE) return; const q = rr(3.4, 5.4); if (!free(x, z, q)) return; clear(x, z, q * 1.2); crag([x, -1.2, z, q, rr(8, 15), q * .9], { size: 1.1 }) }); const F = []; for (let i = 0; i < 12; i++) { const a = -PI * .42 + i / 11 * PI * .84, D = rr(90, 112), q = rr(18, 28); F.push([cos(a) * D, -5, sin(a) * D, q, rr(22, 44), q, rr(0, 6), mul(tone(), .95)]) } spread(PEAK, F);
  }
  if (kind === 'ash') {
    wall(9, 7, 13, [8, 17], [2.6, 4.6], { size: 1, k: .8 }); const S2 = []; round(22, 15, 34, (x, z) => { const q = rr(2.2, 4.6); S2.push([x, -2, z, q, rr(11, 25), q, rr(0, 6), mul(tone(), .7)]) }); spread(SPIRE, S2); range(22, [96, 118], [16, 26], [18, 36], .7);
    /* the mountain that made this land still burns */
    many(PEAK[0], [[-62, -5, -62, 40, 44, 40, .4, mul(tone(), .62)]]); halo(-58, 31, -58, 46, '#ff5a1e', '1.1'); for (let i = 0; i < 6; i++) raw(new THREE.PlaneGeometry(20 + i * 6, 17 + i * 4), puff(i < 2 ? '#8a4a34' : '#6a5a58', .62), -62 + i * 5, 38 + i * 8, -62 - i * 3, PI / 4);
  }
  if (kind === 'cave') {
    /* a hall under the mountain: pillars as thick as houses where floor and roof have grown together, crystals that give their own light */
    const cry = T.crystals || '#e0a04a', P2 = [], D2 = [], W = [], ROOF = 21; { const g = new THREE.PlaneGeometry(130, 130, 90, 90); g.rotateX(PI / 2); const p = g.attributes.position, co = []; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), f = no(x * .16, 1, z * .16) * .6 + no(x * .5, 2, z * .5) * .28 + no(x * 1.3, 3, z * 1.3) * .12; p.setY(i, 2.6 - f * 5 - pow(hypot(x, z) / 60, 3) * 8); const c = .30 + .35 * f; co.push(c, c * .95, c) } g.computeVertexNormals(); g.setAttribute('color', new THREE.Float32BufferAttribute(co, 3)); const m = cliff.clone(); m.onBeforeCompile = cliff.onBeforeCompile; m.customProgramCacheKey = cliff.customProgramCacheKey; m.userData = cliff.userData; m.side = THREE.FrontSide; raw(g, m, 0, ROOF, 0) } round(12, 5.5, 11, (x, z) => { const q = rr(1.8, 3.2); if (!free(x, z, q)) return; clear(x, z, q + 1); P2.push([x, -1.5, z, q, ROOF + 3.5, q, rr(0, 6), mul(tone(), .85)]) }, .5); spread(PILLAR, P2);
    round(26, 4, 26, (x, z) => { const q = rr(.7, 1.9); D2.push([x, ROOF + 1.4, z, q, -rr(6, 13), q, rr(0, 6), mul(tone(), .6)]) }); const N2 = []; round(24, 4, 22, (x, z) => { const q = rr(.5, 1.5); if (free(x, z, q)) N2.push([x, -.8, z, q, rr(2, 6.5), q, rr(0, 6), mul(tone(), .8)]) }); spread(SPIRE0, N2); for (const q of D2) { q[4] = -q[4]; q[8] = PI } spread(SPIRE0, D2);
    for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, d = 46 + rr(-4, 6), q = rr(8, 12); W.push([cos(a) * d, -4, sin(a) * d, q, rr(30, 44), q, rr(0, 6), mul(tone(), .55)]) } spread(MESA0, W);
    round(8, 3.6, 8, (x, z, a, i) => { if (!free(x, z, 1.8)) return; const s = rr(2.8, 5); far(KIT.crystals(.21 + i * .053, cry, 6), x, z, { size: s, y: -.3, turn: rr(0, 6) }); halo(x, s * .55, z, s * 4.4, cry, '.42') }, .4); shafts(3, T.crystals ? '#cfd8ff' : '#ffe0a8', .10);
  }

  if (hearts.length) spread(MESA0, hearts); if (near.length) spread(BLOCK, near); if (yon.length) spread(PLAIN, yon); if (things.some(t => t.gone)) things.splice(0, things.length, ...things.filter(t => !t.gone));
  if (blocks.length) spread([0, 1, 2, 3].map(i => KIT.SHAPES['brick' + i][0]), blocks, KIT.rockMat);
}

/* where the opening flight starts (js/field-live.js): turned so far from the first direction */
export const FLY = { lava: -.62, gorge: .34, moon: 0 };
/* the sky and the haze of a grand place, for the picture shader of js/field-live-gl.js */
export function skyOf(THREE, T) {
  const L = lookOf(T), V = (h) => new THREE.Vector3(...new THREE.Color(h).convertLinearToSRGB().toArray()), d = new THREE.Vector3(...L.sun[0]).normalize();
  return { uniforms: { sLow: { value: V(L.low) }, sHigh: { value: V(L.high) }, sSun: { value: new THREE.Vector4(d.x, d.y, d.z, L.sun[2]) }, sCol: { value: V(L.sun[1]) }, sCloud: { value: V(L.cloud) } },
    glsl: `uniform vec3 sLow,sHigh,sCol,sCloud;uniform vec4 sSun;float kh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float kn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(kh(i),kh(i+vec2(1,0)),f.x),mix(kh(i+vec2(0,1)),kh(i+vec2(1,1)),f.x),f.y);}
    vec3 sky(vec3 r){float y=max(r.y,0.),s=max(dot(r,sSun.xyz),0.);vec3 c=mix(sLow,sHigh,1.-exp(-y*3.4));c+=sCol*(pow(s,6.)*.30+pow(s,48.)*.45)*sSun.w;
      vec2 q=r.xz/(y+.14)*1.1;float f=kn(q)*.5+kn(q*2.1+3.)*.28+kn(q*4.4+9.)*.15+kn(q*9.)*.07;c=mix(c,mix(sCloud*.72,sCloud,smoothstep(.45,.8,f))+sCol*pow(s,8.)*.25,smoothstep(.50,.78,f)*smoothstep(.015,.16,y)*${L.clouds.toFixed(2)});
      ${L.stars ? 'vec2 g=vec2(atan(r.z,r.x)*70.,r.y*110.),k=floor(g);float e=kh(k);c+=vec3(.9,.93,1.)*step(.965,e)*smoothstep(.32,.0,length(fract(g)-.5))*smoothstep(.05,.25,y)*(1.-smoothstep(.5,.7,f))*(.4+.6*kh(k+7.));' : ''}
      ${L.disc ? `float a=acos(min(1.,dot(r,sSun.xyz)));c=mix(c,vec3(.97,.96,1.)*(.86+.14*kn(r.xy*60.)),smoothstep(${L.disc.toFixed(3)},${(L.disc * .94).toFixed(4)},a));` : ''}return c;}
    vec3 air(vec3 c,vec3 w,vec3 e,float o,float z){vec3 r=normalize(w-e);float k=${L.haze[2].toFixed(2)}*(1.-exp(-max(o-${L.haze[0].toFixed(1)},0.)/${L.haze[1].toFixed(1)}));vec3 h=sLow+sCol*pow(max(dot(normalize(vec3(r.x,0.,r.z)),normalize(vec3(sSun.x,0.,sSun.z))),0.),5.)*.22*sSun.w;${L.glow ? `c+=(c*2.2+.10)*vec3(${L.glow[0]})*exp(-max(w.y+1.,0.)/${L.glow[1].toFixed(1)})*smoothstep(2.,9.,o);` : ''}return z>nf.y*.96?sky(r):mix(c,h,k*exp(-max(w.y,0.)*.012));}` };
}
