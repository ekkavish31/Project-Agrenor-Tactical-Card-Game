/* v98.1736 · GRAND PLACES (user, 28 Dec 2026: the battlegrounds should look more magnificent). What towers round a field and lies behind it: cliffs, ruins, a fallen giant's bones, lava, water, far mountains and a sky.
   A scene asks for it with grand: '<kind>' in js/field-r19-scenes.js. Cells, heights, rules and people never change: everything here stands outside the field,
   thins out while it is on the camera's side (far: true, js/field-live-gl.js) and is drawn once like the rest of the place, so a still camera costs nothing.
     LOOKS[kind]    sky (low, high, sun: [direction, colour, size], clouds, stars), haze = [starts at m beyond the field, length m, most] , fov and el of the low camera
     outer(kind)    how the land goes on beyond the field: (x, z, h, o) → height, o = metres outside
     keep(kind)     where trees and bushes may stand
     raise(kind, X) builds the giants */
export const LOOKS = {
  lava: { haze: [6, 60, .80], low: '#48160c', glow: ['.62,.15,.03', 5.5], high: '#120709', sun: [[-.62, .10, -.62], '#ff6a2a', .55], clouds: .8, cloud: '#7a2a16', fov: 38 },
  gorge: { haze: [10, 74, .90], low: '#d9cfae', high: '#6f9cc4', sun: [[-.86, .30, -.30], '#ffe3a6', .5], clouds: .75, cloud: '#fff4dc', fov: 38 },
  moon: { haze: [8, 62, .88], low: '#574a86', high: '#120f30', sun: [[-.70, .105, -.70], '#d8b4ff', .62], disc: .062, clouds: .55, cloud: '#8f78bd', stars: 1, fov: 38 }
};
/* which side the camera is on: the same vector as js/field-live-gl.js uses, set there */
export const SIDE = { value: null };
const ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x) };
export const outer = {
  lava: (x, z, h, o) => { const w = 1.1 * Math.sin(x * .55 + 1) + 1.1 * Math.sin(z * .6 + 2), k = ss(2.2, 5.2, o + w * .6); return h + (-5.5 - h) * k },
  /* the pass is cut into a slope: it climbs on the cliff side and falls away into the gorge on the other */
  gorge: (x, z, h, o) => z > 0 && z > Math.abs(x) * .7 ? h - 9 * ss(4, 15, o + Math.sin(x * .4) * 1.4) : h,
  moon: (x, z, h, o) => h - 5.2 * ss(9, 22, o + Math.sin(x * .21) * 2 + Math.cos(z * .19) * 2)
};
export const keep = { lava: () => false, gorge: (x, z, o) => !(z < 0 && o > 3.4) && !(x < 0 && o > 4.5 && z < 9) && !(z > 0 && o > 9), moon: (x, z, o) => o > 2 && o < 11 && !(x < 0 && z < 0) };

export function raise(kind, X) {
  const { THREE, PR, KIT, place, EDGE, tone, glow, NIGHT, model } = X, { rr, rnd, reseed, pick, mul } = PR, { sin, cos, abs, max, min, pow, hypot, PI, floor, sqrt } = Math, TAU = PI * 2, C = h => new THREE.Color(h).toArray();
  const hs = (x, y, z) => { const s = sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - floor(s) }, f3 = t => t * t * (3 - 2 * t);
  const no = (x, y, z) => { const i = floor(x), j = floor(y), k = floor(z), a = f3(x - i), b = f3(y - j), c = f3(z - k), l = (p, q, t) => p + (q - p) * t; return l(l(l(hs(i, j, k), hs(i + 1, j, k), a), l(hs(i, j + 1, k), hs(i + 1, j + 1, k), a), b), l(l(hs(i, j, k + 1), hs(i + 1, j, k + 1), a), l(hs(i, j + 1, k + 1), hs(i + 1, j + 1, k + 1), a), b), c) };

  /* ---------- rock that towers: a unit shape (radius 1, height 1), laid down as often as wanted ---------- */
  function tower(seed, prof, { beds = 0, crack = .5, nu = 64, nv = 44 } = {}) {
    const p = [], ix = [], co = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = (i % nu) / nu * TAU, t = j / nv, ca = cos(a), sa = sin(a), q = beds ? (floor(t * beds + no(ca * 1.6 + seed, t * 2, sa * 1.6) * .9) + pow((t * beds + no(ca * 1.6 + seed, t * 2, sa * 1.6) * .9) % 1, 5)) / beds : t;
      let r = prof(min(1, q)) * (.72 + .50 * no(ca * 1.5 + seed, t * 1.2, sa * 1.5 + seed)); const rib = abs(no(ca * 4.2 + seed * 2, t * 1.1, sa * 4.2) - .5) * 2; r *= 1 - crack * .34 * pow(1 - rib, 3) - .08 + .16 * no(ca * 7 + seed, t * 9, sa * 7); if (j === nv) r = 0;
      { const y = t * (beds || 4) + no(ca * 2 + seed, t * 3, sa * 2) * 1.3, lay = .86 + .20 * sin(y * 5.1) + .13 * sin(y * 12.7 + 2), k = lay * (.52 + .62 * pow(min(1, rib * 1.5), .7)) * (.74 + .36 * min(1, t * 2.4)) * (.88 + .24 * no(ca * 9, t * 22, sa * 9)), w = .5 + .5 * sin(y * 2.3 + seed); co.push(k * (1 + .06 * w), k, k * (1.03 - .12 * w)) }
      p.push(ca * r, t * (j === nv ? 1 : 1 - .10 * no(ca * 3 + seed, 1, sa * 3) * t) , sa * r) }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; ix.push(a, c, b, b, c, d) }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals();
    { const n = g.attributes.normal; for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), b = a + nu, v = [0, 1, 2].map(k => n.array[a * 3 + k] + n.array[b * 3 + k]), l = hypot(...v) || 1; for (const q of [a, b]) n.setXYZ(q, v[0] / l, v[1] / l, v[2] / l) } }
    g.setAttribute('color', new THREE.Float32BufferAttribute(co, 3)); return g }
  /* the stone of the kit, with beds, cracks and shade painted into the shape */
  const cliff = KIT.rockMat.clone(); cliff.vertexColors = true; cliff.onBeforeCompile = KIT.rockMat.onBeforeCompile; cliff.customProgramCacheKey = KIT.rockMat.customProgramCacheKey; cliff.userData = KIT.rockMat.userData;
  /* a far mountain: ridges run down from a broken crest */
  function ridge(seed) { const n = 26, p = [], ix = [], co = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = i / n * 2 - 1, z = j / n * 2 - 1, d = hypot(x, z); let h = max(0, 1 - pow(d, .82)), f = 0, a = .5, q = 2.1; for (let k = 0; k < 4; k++) { f += a * (1 - abs(no(x * q + seed, k * 3, z * q) * 2 - 1)); a *= .5; q *= 2.1 } h = h * (.38 + .80 * f) * 1.12; p.push(x * 1.25, h, z * 1.25); const c = .6 + .55 * f * h + .15 * no(x * 9, 0, z * 9); co.push(c, c, c * 1.04) }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; ix.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2) } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(co, 3)); g.setIndex(ix); g.computeVertexNormals(); return g }
  const far = (o, x, z, opt) => place(o, x, z, { far: true, y: 0, ...opt }), away = (x, z) => x * 26 - z * 34 > 0;   // the sun stands at (−26, 34): only what lies on its far side throws a shadow, and that away from the fight
  /* list = [x, y, z, sx, sy, sz, turn, colour, tilt] */
  function many(geo, list, mat = cliff) { for (const on of [true, false]) { const l = list.filter(q => away(q[0], q[2]) === on); if (!l.length) continue; const im = new THREE.InstancedMesh(geo, mat, l.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(); l.forEach((q, i) => { E.set(q[8] || 0, q[6] || 0, q[9] || 0, 'YXZ'); im.setMatrixAt(i, M.compose(new THREE.Vector3(q[0], q[1], q[2]), Q.setFromEuler(E), new THREE.Vector3(q[3], q[4], q[5]))); im.setColorAt(i, new THREE.Color(...(q[7] || tone()))) });
      im.castShadow = on; im.receiveShadow = true; im.computeBoundingSphere(); const g = new THREE.Group(); g.add(im); far(g, 0, 0, {}); im.castShadow = on } }
  const MESA = [3, 11, 23].map(s => tower(s, t => t > .93 ? 1 - .5 * (t - .93) / .07 : 1.18 - .30 * t, { beds: 7, crack: .8 })), LOW = { nu: 30, nv: 20 }, PEAK = [5, 17, 29, 41].map(s => ridge(s)), SPIRE = [7, 19, 31].map(s => tower(s, t => pow(1 - t, .62) * (1 - .18 * sin(t * 9 + s)) + .05, { beds: 9, crack: .6 })), MESA0 = [4, 13].map(s => tower(s, t => 1.18 - .30 * t, { beds: 5, crack: .8, ...LOW })), SPIRE0 = [8, 21].map(s => tower(s, t => pow(1 - t, .62) + .05, { beds: 6, crack: .6, ...LOW }));
  const spread = (shapes, list, mat) => shapes.forEach((g, k) => many(g, list.filter((q, i) => i % shapes.length === k), mat));
  const bank = (x0, z0, x1, z1, n, h, r, w = 1) => Array.from({ length: n }, (_, i) => { const t = (i + rr(.2, .8)) / n, R1 = rr(...r); return [x0 + (x1 - x0) * t + rr(-w, w), -1.2, z0 + (z1 - z0) * t + rr(-w, w), R1, rr(...h), R1 * rr(.75, 1.1), rr(0, 6)] });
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
    for (const [a, r] of [[0, 5], [1.57, 5], [3.14, 5], [4.71, 5], [.78, 8], [2.35, 8], [3.93, 8], [5.5, 8]]) glow(cos(a) * (EDGE + r), .2, sin(a) * (EDGE + r), 'ember', 2.6);
    const L = []; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + rr(-.08, .08), d = EDGE + rr(13, 24) + 5 * abs(sin(a * 2)), r = rr(3.2, 6.5); L.push([cos(a) * d, -4, sin(a) * d, r, rr(15, 34), r * rr(.8, 1.2), rr(0, 6), mul(tone(), .55)]) } spread(SPIRE, L);
    const N = []; for (let i = 0; i < 22; i++) { const a = rr(0, TAU), d = EDGE * 1.18 + rr(6.5, 13), r = rr(.5, 1.5); N.push([cos(a) * d, -3.4, sin(a) * d, r, rr(3, 7.5), r, rr(0, 6), mul(tone(), .7)]) } spread(SPIRE0, N);
    const W = []; for (let i = 0; i < 30; i++) { const a = i / 30 * TAU, d = 78 + rr(-6, 10), r = rr(11, 17); W.push([cos(a) * d, -5, sin(a) * d, r, rr(38, 66), r, rr(0, 6), mul(tone(), .42)]) } spread(MESA0, W);
    const mt = LIT(`void main(){float s=fb(vec2(v.x*9.,v.y*1.6+3.)),e=smoothstep(0.,.18,v.x)*smoothstep(1.,.82,v.x);float hot=clamp(s*1.5-.12+(1.-abs(v.x-.5)*2.)*.35,0.,1.);gl_FragColor=vec4(mix(vec3(.42,.018,.003),vec3(1.5,.30,.022),smoothstep(.15,1.,hot)*(.55+.6*n(vec2(v.x*22.,v.y*5.)))),smoothstep(.10,.55,e+s*.3-.1));}`);
    for (const [x, z, h, w] of [[-31, -17, 19, 4.6], [-15, -33, 24, 6], [30, -20, 18, 4], [-26, 26, 18, 4], [24, 30, 20, 5]]) { const t = Math.atan2(-x, -z); many(MESA[0], [[x - sin(t) * 3.2, -5, z - cos(t) * 3.2, 7.5, h + 7.4, 5.5, t, mul(tone(), .5)]]); fall(x + sin(t) * 1.5, -2.4, z + cos(t) * 1.5, h - 1.5, w, t, mt, 1.4); glow(x + sin(t) * 5, 2, z + cos(t) * 5, 'ember', 6) }
    /* what lies on the shore: the ribs of a dragon far larger than the one that lives here */
    const g = new PR.Geo(), K = C('#cbb99a'); for (const [sx, sz, turn, S] of [[-EDGE - 7.6, -2, .12, 1], [2, -EDGE - 7.4, 1.45, .92]]) { const T = (x, y, z) => { const c = cos(turn), s = sin(turn); return [sx + (x * c + z * s) * S, y * S - .6, sz + (-x * s + z * c) * S] };
      for (let i = 0; i < 9; i++) { const z = -9 + i * 2.25, H = 8.6 * (1 - pow(abs(i - 3.6) / 7.2, 1.7)), B = 3.5 * (1 - pow(abs(i - 3.8) / 8, 1.6)), cut = i === 2 ? .62 : i === 6 ? .8 : 1; for (const e of [-1, 1]) { const pts = []; for (let k = 0; k <= 14; k++) { const t = k / 14 * cut * (e > 0 && i === 5 ? .6 : 1), a = t * 2.45; pts.push(T(e * B * sin(a) * 1.08 + e * .15, H * (1 - t) * (.55 + .45 * cos(a * .35)) + .2, z + .9 * sin(t * 2.2))) } g.tube(pts, t => .34 * (1 - .62 * t) + .04 * sin(t * 30), K, 0, 10) } g.lathe(...T(0, H + .1, z), [[0, -.55], [.46, -.42], [.62, 0], [.44, .42], [.22, .9], [0, 1.25]], mul(K, .92), 12, w => 1 + .12 * sin(w * 3)) } }
    { const o = new THREE.Group(), m = g.build(PR.mat); o.add(m); far(o, 0, 0, {}); m.castShadow = false }
  }

  if (kind === 'gorge') {
    const R0 = EDGE; const L = [...bank(-R0 - 26, -R0 - 9, R0 + 24, -R0 - 9.5, 11, [11, 19], [4.4, 6.6], 1.6), ...bank(-R0 - 34, -R0 - 20, R0 + 34, -R0 - 21, 9, [22, 34], [8, 11], 3), ...bank(-R0 - 12, -R0 - 6, -R0 - 11, -R0 + 1.5, 3, [12, 17], [4, 5.4], 1), ...bank(-R0 - 24, R0 + 14, -R0 - 40, -4 + R0, 4, [12, 22], [6, 9], 2), ...bank(R0 + 13, -R0 - 8, R0 + 17, R0 + 16, 6, [8, 15], [4, 6.4], 2), ...bank(-30, R0 + 34, 40, R0 + 36, 8, [14, 26], [7, 10], 3)]; spread(MESA, L);
    const S1 = []; for (let i = 0; i < 40; i++) { const [x, , z, r] = L[floor(rnd() * 20)], a = rr(0, TAU), q = rr(.7, 2.1); if (max(abs(x + cos(a) * r), abs(z + sin(a) * r)) < R0 + 3) continue; S1.push([x + cos(a) * r * 1.15, -.5, z + sin(a) * r * 1.15, q, q * rr(1, 2.6), q, rr(0, 6)]) } spread(SPIRE0, S1);
    const F = []; for (let i = 0; i < 30; i++) { const a = i / 30 * TAU + rr(-.06, .06), d = rr(92, 118), r = rr(17, 30); F.push([cos(a) * d, -6, sin(a) * d, r, rr(24, 52), r, rr(0, 6), mul(tone(), .95)]) } spread(PEAK, F);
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
    const R0 = EDGE + 4.6, tint = ['#b9bccb', '#a9adbf', '#c4c5cf'], base = (x, z, s) => { for (const [y, r, h] of [[-.2, 1.28, .34], [.42, 1.06, .30]]) for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; stone(x + cos(a) * r * s * .5, y * s * .5, z + sin(a) * r * s * .5, s * .30, h * s * .5, s * .26, -a + PI / 2, 1.05) } };
    const col = (x, z, s, broken, seed) => { base(x, z, s); far(KIT.column(seed, broken, pick(tint)), x, z, { y: s * .28, size: s, turn: rr(0, 6) }) };
    let k = 0; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + .12, d = R0 * (1 + .30 * pow(abs(sin(a * 2)), 2)), x = cos(a) * d, z = sin(a) * d; if (hypot(x + R0 * .92, z + R0 * .92) < 6) continue; const broken = [1, 0, 1, 1, 0, 0, 1][k++ % 7]; col(x, z, broken ? rr(3.2, 4.1) : 3.9, !!broken, .11 + i * .037) }
    /* the gate */
    { const gx = -R0 * .98, gz = -R0 * .98, t = PI / 4, c = cos(t), s = sin(t), at = q => [gx + q * c, gz - q * s]; for (const q of [-4.4, 4.4]) { const [x, z] = at(q); base(x, z, 5.4); far(KIT.column(.71 + q * .01, false, tint[0]), x, z, { y: 1.5, size: 4.6 }) }
      for (let i = 0; i <= 22; i++) { const a = i / 22 * PI, r = 4.5, q = -cos(a) * r, y = 14.6 + sin(a) * r * .94, [x, z] = at(q); if (i > 14 && i < 18) continue; blocks.push([x, y, z, .74, .40, .95, t, tone(1.12), 0, a - PI / 2]); if (i % 2) blocks.push([gx - cos(a) * (r + 1) * c, 14.6 + sin(a) * (r + 1) * .94, gz + cos(a) * (r + 1) * s, .36, .46, .72, t, tone(1.0), 0, a - PI / 2]) } }
    /* fallen drums */
    for (let i = 0; i < 16; i++) { const a = rr(0, TAU), d = (EDGE + rr(1.8, 6.5)) * (1 + .3 * pow(abs(sin(a * 2)), 2)), s = rr(.7, 1.25); stone(cos(a) * d, s * .42, sin(a) * d, s * .95, s * .62, s * .85, rr(0, 6), 1.04, rr(-.25, .25)) }
    /* the lake the hill looks down on, and the way the moon draws across it */
    const m = LOOKS.moon.sun[0], l = hypot(m[0], m[2]);
    sheet(-3.6, LIT(`void main(){vec2 d=vec2(${(m[0] / l).toFixed(4)},${(m[2] / l).toFixed(4)});float a=dot(w.xz,d),b=abs(w.x*d.y-w.z*d.x),r=n(vec2(b*.8,a*2.2))*.6+n(w.xz*vec2(1.3,3.1))*.4;float path=smoothstep(4.+a*.16,0.,b)*step(0.,a);gl_FragColor=vec4(mix(vec3(.020,.032,.075),vec3(.09,.12,.23),r*.6)+vec3(.85,.88,1.05)*path*smoothstep(.40,.74,r)*1.5,1.);}`, { transparent: false, depthWrite: true }));
    const F = []; for (let i = 0; i < 30; i++) { const a = i / 30 * TAU + rr(-.06, .06), d = rr(88, 112), r = rr(16, 27), mid = cos(a - Math.atan2(m[2], m[0])); F.push([cos(a) * d, -6, sin(a) * d, r, rr(18, 36) * (mid > .93 ? .5 : 1), r, rr(0, 6), mul(tone(), .8)]) } spread(PEAK, F);
    for (const [x, z, k2] of [[-EDGE - 1, -5, .22], [-4, -EDGE - 1, .20], [-1, -1, .12], [-EDGE * .8, -EDGE * .8, .26]]) beam(x, z, 17, 2.4, 4.6, .78, '#b9c6ff', k2, .38);
  }
  if (blocks.length) spread([0, 1, 2, 3].map(i => KIT.SHAPES['brick' + i][0]), blocks, KIT.rockMat);
}

/* where the opening flight starts (js/field-live.js): turned so far from the first direction */
export const FLY = { lava: -.62, gorge: .34, moon: 0 };
/* the sky and the haze of a grand place, for the picture shader of js/field-live-gl.js */
export function skyOf(THREE, kind) {
  const L = LOOKS[kind], V = (h) => new THREE.Vector3(...new THREE.Color(h).convertLinearToSRGB().toArray()), d = new THREE.Vector3(...L.sun[0]).normalize();
  return { uniforms: { sLow: { value: V(L.low) }, sHigh: { value: V(L.high) }, sSun: { value: new THREE.Vector4(d.x, d.y, d.z, L.sun[2]) }, sCol: { value: V(L.sun[1]) }, sCloud: { value: V(L.cloud) } },
    glsl: `uniform vec3 sLow,sHigh,sCol,sCloud;uniform vec4 sSun;float kh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float kn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(kh(i),kh(i+vec2(1,0)),f.x),mix(kh(i+vec2(0,1)),kh(i+vec2(1,1)),f.x),f.y);}
    vec3 sky(vec3 r){float y=max(r.y,0.),s=max(dot(r,sSun.xyz),0.);vec3 c=mix(sLow,sHigh,1.-exp(-y*3.4));c+=sCol*(pow(s,6.)*.30+pow(s,48.)*.45)*sSun.w;
      vec2 q=r.xz/(y+.14)*1.1;float f=kn(q)*.5+kn(q*2.1+3.)*.28+kn(q*4.4+9.)*.15+kn(q*9.)*.07;c=mix(c,mix(sCloud*.72,sCloud,smoothstep(.45,.8,f))+sCol*pow(s,8.)*.25,smoothstep(.50,.78,f)*smoothstep(.015,.16,y)*${L.clouds.toFixed(2)});
      ${L.stars ? 'vec2 g=vec2(atan(r.z,r.x)*70.,r.y*110.),k=floor(g);float e=kh(k);c+=vec3(.9,.93,1.)*step(.965,e)*smoothstep(.32,.0,length(fract(g)-.5))*smoothstep(.05,.25,y)*(1.-smoothstep(.5,.7,f))*(.4+.6*kh(k+7.));' : ''}
      ${L.disc ? `float a=acos(min(1.,dot(r,sSun.xyz)));c=mix(c,vec3(.97,.96,1.)*(.86+.14*kn(r.xy*60.)),smoothstep(${L.disc.toFixed(3)},${(L.disc * .94).toFixed(4)},a));` : ''}return c;}
    vec3 air(vec3 c,vec3 w,vec3 e,float o,float z){vec3 r=normalize(w-e);float k=${L.haze[2].toFixed(2)}*(1.-exp(-max(o-${L.haze[0].toFixed(1)},0.)/${L.haze[1].toFixed(1)}));vec3 h=sLow+sCol*pow(max(dot(normalize(vec3(r.x,0.,r.z)),normalize(vec3(sSun.x,0.,sSun.z))),0.),5.)*.22*sSun.w;${L.glow ? `c+=(c*2.2+.10)*vec3(${L.glow[0]})*exp(-max(w.y+1.,0.)/${L.glow[1].toFixed(1)})*smoothstep(2.,9.,o);` : ''}return z>nf.y*.96?sky(r):mix(c,h,k*exp(-max(w.y,0.)*.012));}` };
}
