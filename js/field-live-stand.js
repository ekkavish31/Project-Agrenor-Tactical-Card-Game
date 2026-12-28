/* v98.1732 · WHAT A SPELL SETS UP IN THE PLACE ITSELF: ice crystals and lightning are real things of the 3D field (js/field-live-gl.js), not pictures laid over it.
   The user's rule (28 Dec 2026): ice and lightning must not float. They stand on the ground they hit, follow its slopes, are hidden by stones, logs and people that stand before them,
   and the ground answers (shadow and frost round the crystals, light and running currents where a bolt lands: the flat-ground part of the surface pass in js/field-live-hit.js).
     stand({…}) → plant(c)            once for each spell: where its crystals or bolts stand
                  roots(c, u)         the feet of those things for the surface pass
                  draw(list, behind)  behind = the pieces that stand behind a fighter (js/field-host.js draws them before the people), else the rest (js/field-live-hit.js, over the effect)
                  shards(c)           splinters of the breaking crystals for the chips of js/field-live-hit.js
   Levels: ICE and BOLT below. While these are drawn, e.own is true and the 2D shaders leave their own crystals, bolts and floor cracks out (u_own). */
export const ROOTS = 24;
export function stand({ THREE, u, HEADV, L, flat, one }) {
  /* n = clusters · near, far = how far from the target (m) · tall = height of a cluster (m) · stay = seconds until they break · wave = seconds the growth takes to run outwards */
  const ICE = { 1: { n: 4, near: .55, far: .8, tall: [.22, .40], stay: .5, wave: .05 }, 2: { n: 8, near: .60, far: 1.15, tall: [.45, .95], stay: 1.15, wave: .09 }, 3: { n: 12, near: .65, far: 1.8, tall: [.6, 1.3], stay: 1.2, wave: .16 }, 4: { n: 16, near: .75, far: 2.5, tall: [.75, 1.75], stay: 1.3, wave: .24 }, 5: { n: 22, near: .8, far: 3.3, tall: [.85, 2.35], stay: 1.75, wave: .34 } };
  /* n = side bolts · far = how far they land · w = width of the main bolt (m) · gap = seconds between two */
  const BOLT = { 1: { n: 0, far: 0, w: .035, gap: 0 }, 2: { n: 0, far: 0, w: .055, gap: 0 }, 3: { n: 2, far: 1.7, w: .065, gap: .13 }, 4: { n: 5, far: 2.4, w: .075, gap: .15 }, 5: { n: 9, far: 3.3, w: .09, gap: .145 } };
  const MAX = 96, SUN = [26 / 62, -34 / 62], KIND = { ice: 1, lightning: 1 };
  const rnd = seed => { let s = 77 + Math.abs(Math.round(seed * 9973)) % 2147480000; return () => { s = (s * 16807) % 2147483647; return s / 2147483647 } };
  const foes = () => (window.TownBattle?.units?.() || []).filter(q => q.hp > 0), metre = v => (v - .5) * L.CELL;

  /* may something stand here? not on ground the spell cannot reach (higher ground between, or a drop) */
  function reaches(c, x, z) { const y0 = c.y; for (let k = 1; k <= 8; k++) { const h = flat(c.x + (x - c.x) * k / 8, c.z + (z - c.z) * k / 8) - y0; if (h > .32) return false } return flat(x, z) - y0 > -.7 }
  function plant(c) {
    const e = c.e, o = e._place; if (e._stand) return e._stand; const kind = KIND[e.kind] ? e.kind : null; if (!kind) return e._stand = { kind: null };
    const lv = e.level || 2, r = rnd((e.seed || .5) + o.x * 3.1 + o.z), busy = foes().map(q => [metre(q.vu), metre(q.vv)]);
    if (kind === 'ice') {
      const I = ICE[lv] || ICE[2], S = [], feet = [];
      for (let i = 0; i < I.n; i++) {
        const an = i * 2.39996 + r() * .5, f = Math.sqrt((i + .4) / I.n), d = I.near + (I.far - I.near) * f, x = o.x + Math.cos(an) * d, z = o.z + Math.sin(an) * d;
        if (!reaches(o, x, z) || busy.some(b => Math.hypot(b[0] - x, b[1] - z) < .42)) continue;
        const big = i % 3 === 0, tall = I.tall[0] + (I.tall[1] - I.tall[0]) * (big ? .72 + .28 * r() : .08 + .34 * r()), t0 = f * I.wave + r() * .04, end = I.stay + r() * .35, m = lv < 2 ? 1 : 2 + Math.floor(r() * 2.6);
        feet.push({ x, y: flat(x, z), z, tall, t0, end });
        for (let j = 0; j <= m; j++) { const a2 = an + (j ? (r() - .5) * 4.4 : 0), off = j ? tall * (.10 + .12 * r()) : 0, h = j ? tall * (.26 + .46 * r()) : tall, X = x + Math.cos(a2) * off, Z = z + Math.sin(a2) * off, lean = j ? .40 + .55 * r() : .16 + .34 * r();
          if (S.length < MAX) S.push({ x: X, z: Z, y: flat(X, Z) - .10 - h * .05, h, w: h * (.085 + .055 * r()) + .022, ax: Math.sin(a2) * lean, az: -Math.cos(a2) * lean, turn: r() * 6.3, t0: t0 + (j ? .03 + .05 * r() : 0), end: end + r() * .12, seed: r() }) }
      }
      return e._stand = { kind, S, feet };
    }
    const B = BOLT[lv] || BOLT[2], S = [{ x: o.x, y: o.y, z: o.z, t0: 0, w: B.w, main: 1, seed: r() * 90 }, { x: o.x, y: o.y, z: o.z, t0: .09, w: B.w * .7, main: 1, seed: r() * 90 }, { x: o.x, y: o.y, z: o.z, t0: .20, w: B.w * .55, main: 1, seed: r() * 90 }];
    for (let i = 0; i < B.n; i++) { for (let k = 0; k < 6; k++) { const an = i * 2.39996 + 1 + r() * .7, d = 1 + (B.far - 1) * Math.sqrt((i + 1) / B.n) * (1 - k * .12), x = o.x + Math.cos(an) * d, z = o.z + Math.sin(an) * d; if (!reaches(o, x, z) || busy.some(b => Math.hypot(b[0] - x, b[1] - z) < .6)) continue; S.push({ x, y: flat(x, z), z, t0: .16 + i * B.gap, w: B.w * (.5 + .2 * r()), seed: r() * 90 }); break } }
    return e._stand = { kind, S, feet: S.filter((b, i) => !i || !b.main) };
  }
  const grow = (g, a) => { const t = a - g.t0; return t <= 0 ? 0 : (1 - Math.exp(-t * 15) * Math.cos(t * 19)) * (1 - Math.max(0, Math.min(1, (a - g.end) / .42)) * .25) };
  /* rt = foot + strength · for ice the strength is the height that throws the shadow, for a bolt how fresh the strike is; ra = its age */
  function roots(c) {
    const s = c.e._stand; let n = 0; if (s?.kind && c.a >= 0) for (const f of s.feet) { if (n >= ROOTS) break; const k = s.kind === 'ice' ? f.tall * grow(f, c.a) * (1 - Math.max(0, Math.min(1, (c.a - f.end) / .4))) : c.a > f.t0 ? Math.exp(-(c.a - f.t0) * 2.1) * (f.main ? 1 : .62) : 0; if (k > .01) u.rt.value[n++].set(f.x, f.y, f.z, k) }
    u.rn.value = n; u.own.value = s?.kind ? 1 : 0;
  }

  /* ---------- crystals ---------- six sides, a slanted point off the middle; side = across the facet −1 … 1, up = 0 root … 1 tip */
  const prism = new THREE.InstancedBufferGeometry(); {
    const p = [], n = [], q = [], tip = [.16, 1, -.10], ring = (y, k) => [...Array(6)].map((_, i) => { const a = i / 6 * Math.PI * 2, m = k * (i % 2 ? 1 : .86); return [Math.cos(a) * m, y + (y > .5 ? .07 * Math.sin(a * 1 + 1) : 0), Math.sin(a) * m] }), A = ring(0, .62), B = ring(.52, 1);
    const tri = (a, b, c, sa, sb, sc) => { const x = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)), y = new THREE.Vector3(...c).sub(new THREE.Vector3(...a)), m = y.cross(x).normalize(); if (m.x * (a[0] + b[0] + c[0]) + m.z * (a[2] + b[2] + c[2]) < 0) m.negate(); for (const [v, s] of [[a, sa], [b, sb], [c, sc]]) { p.push(...v); n.push(m.x, m.y, m.z); q.push(s, v[1]) } };
    for (let i = 0; i < 6; i++) { const j = (i + 1) % 6; tri(A[i], B[i], A[j], -1, -1, 1); tri(A[j], B[i], B[j], 1, -1, 1); tri(B[i], tip, B[j], -1, 0, 1) }
    prism.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); prism.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); prism.setAttribute('fc', new THREE.Float32BufferAttribute(q, 2)) }
  const arr = n => { const a = new THREE.InstancedBufferAttribute(new Float32Array(MAX * n), n); return a }, A0 = arr(4), A1 = arr(4), A2 = arr(4); prism.setAttribute('a0', A0); prism.setAttribute('a1', A1); prism.setAttribute('a2', A2);
  /* a0 = foot + height · a1 = lean x, lean z, turn, half width · a2 = seed, age since it broke the ground, how far gone, — */
  const VERT = `attribute vec2 fc;attribute vec4 a0,a1,a2;varying vec3 n,w;varying vec2 f;varying float z;varying vec3 k;
    void main(){float c=cos(a1.z),s=sin(a1.z);vec3 p=position,m=normal;float hi=step(.4,p.y)*step(p.y,.9);p.y+=hi*(fract(a2.x*7.3)-.5)*.42;p.xz*=1.+hi*(fract(a2.x*13.7)-.5)*.3;p.xz=mat2(c,s,-s,c)*p.xz;m.xz=mat2(c,s,-s,c)*m.xz;p*=vec3(a1.w,a0.w,a1.w);m=normalize(m/vec3(a1.w,a0.w,a1.w));
      vec3 up=normalize(vec3(-a1.y,1.,a1.x)),rx=normalize(cross(up,vec3(0.,0.,1.))),rz=cross(rx,up);p=rx*p.x+up*p.y+rz*p.z;m=rx*m.x+up*m.y+rz*m.z;
      n=m;f=fc;k=a2.xyz;w=p+a0.xyz;vec4 q=viewMatrix*vec4(w,1.);z=-q.z;gl_Position=projectionMatrix*q;}`;
  const FRAG = HEADV + `uniform sampler2D fin;uniform vec3 eye;uniform vec4 col,hit;varying vec3 n,w;varying vec2 f;varying float z;varying vec3 k;
    void main(){float g=dz()-z;if(g<-.03)discard;vec3 m=normalize(n),v=normalize(eye-w);if(dot(m,v)<0.)m=-m;float grain=fbm(w*7.+k.x*9.),fine=n3(w*23.+k.x*31.);
      if(grain*.8+.14<k.z)discard;
      vec3 sun=normalize(vec3(-26.,62.,34.));float d=max(0.,dot(m,sun)),fr=pow(1.-max(0.,dot(m,v)),3.),sp=pow(max(0.,dot(reflect(-sun,m),v)),26.);
      vec2 q=gl_FragCoord.xy*px;vec3 thr=texture2D(fin,clamp(q+m.xy*.022+(grain-.5)*.012,0.,1.)).rgb;
      float edge=smoothstep(.84,.985,abs(f.x))*(.5+.5*smoothstep(0.,.3,f.y)),crack=smoothstep(.055,.0,abs(fbm(w*5.+k.x*40.)-.5)),milk=smoothstep(.42,0.,f.y+(grain-.5)*.3);
      vec3 body=mix(vec3(.13,.42,.72),vec3(.80,.95,1.),clamp(.12+.95*d+.30*(grain-.5)+.25*f.y,0.,1.));
      vec3 c=mix(thr*vec3(.46,.78,1.02)+vec3(.02,.09,.17),body,clamp(.40+.28*fr+.34*milk,0.,1.));
      c=mix(c,vec3(.86,.94,.99)*(.62+.45*d),milk*.60);c+=vec3(.55,.74,.86)*(edge*.52+crack*.10*(1.-milk))+vec3(.75,.85,.92)*sp*.8+vec3(.20,.42,.60)*fr*.45;
      c+=vec3(.30,.75,1.1)*exp(-k.y*5.)*(.35+.65*f.y)*.75+vec3(.05,.17,.27)*smoothstep(.15,1.,f.y);                                     // still bright from the spell
      c*=mix(.62,1.,smoothstep(0.,.22,f.y));c=mix(c,vec3(.90,.96,1.),(1.-smoothstep(.0,.10+.10*fine,g))*.55);   // dark where it leaves the ground, rime where it touches earth, stone or wood
      c*=1.-col.y*.18;gl_FragColor=vec4(clamp(c,0.,1.),1.)*mix(.84,1.,max(milk,fr));}`;
  const NOISE = `float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
    float fbm(vec3 p){return n3(p)*.55+n3(p*2.03+5.3)*.29+n3(p*4.1+17.)*.16;}`;
  const ice = new THREE.Mesh(prism, new THREE.ShaderMaterial({ ...one, depthTest: true, depthWrite: true, side: THREE.DoubleSide, uniforms: u, vertexShader: VERT, fragmentShader: FRAG.replace('void main()', NOISE + 'void main()') })); ice.frustumCulled = false;
  /* the same crystals, only their depth: a crystal already drawn behind a fighter still hides what stands farther back */
  const hush = new THREE.Mesh(prism, ice.material.clone()); hush.material.uniforms = u; hush.material.colorWrite = false; hush.frustumCulled = false; hush.renderOrder = -1;

  /* ---------- bolts ---------- a crooked line from the sky to its foot, drawn as a band that always faces the camera; branches leave it and die away */
  const QM = 14 * 40, bg = new THREE.BufferGeometry(), bp = new THREE.BufferAttribute(new Float32Array(QM * 12), 3), bq = new THREE.BufferAttribute(new Float32Array(QM * 16), 4); { const ix = []; for (let i = 0; i < QM; i++) ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3); bg.setIndex(ix) } bg.setAttribute('position', bp); bg.setAttribute('bq', bq);
  const light = new THREE.Mesh(bg, new THREE.ShaderMaterial({ ...one, side: THREE.DoubleSide, uniforms: u, vertexShader: 'attribute vec4 bq;varying vec4 q;varying float z;void main(){q=bq;vec4 p=viewMatrix*vec4(position,1.);z=-p.z;gl_Position=projectionMatrix*p;}',
    fragmentShader: HEADV + 'varying vec4 q;varying float z;void main(){float g=dz()-z,x=abs(q.x);if(g<-.25)discard;float core=exp(-x*x*150.),mid=exp(-x*7.5),far=max(0.,exp(-x*3.)-.05);vec3 c=(vec3(1.,1.,1.)*core*1.25+vec3(.50,.62,1.)*mid*.75+vec3(.22,.28,.85)*far*.42)*q.y*smoothstep(-.25,.02,g);gl_FragColor=vec4(c,clamp(core*q.y,0.,1.)*.6);}' })); light.frustumCulled = false; light.renderOrder = 3;
  const h1 = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }, kink = (x, s) => { const i = Math.floor(x), f = x - i; return h1(i * 1.37 + s) * (1 - f) + h1(i * 1.37 + 1.37 + s) * f - .5 }, wander = (f, s) => kink(f * 5, s) + kink(f * 13, s + 5.1) * .46 + kink(f * 31, s + 9.7) * .2;
  const V = () => new THREE.Vector3(), P0 = V(), P1 = V(), D = V(), E = V(), X = V();
  function band(pts, w, k, n) {   // pts: [x, y, z, share of the width]
    for (let i = 0; i + 1 < pts.length && n < QM; i++, n++) {
      const [a, b] = [pts[i], pts[i + 1]]; [[a, 0, pts[Math.max(0, i - 1)], b], [b, 2, a, pts[Math.min(pts.length - 1, i + 2)]]].forEach(([p, o, s, t]) => {
        P0.set(s[0], s[1], s[2]); P1.set(t[0], t[1], t[2]); D.subVectors(P1, P0); E.set(p[0], p[1], p[2]).sub(u.eye.value); X.crossVectors(D, E).normalize().multiplyScalar(w * p[3] * 9);
        bp.setXYZ(n * 4 + o, p[0] - X.x, p[1] - X.y, p[2] - X.z); bp.setXYZ(n * 4 + o + 1, p[0] + X.x, p[1] + X.y, p[2] + X.z); bq.setXYZW(n * 4 + o, -1, k * Math.min(1, p[3] * 1.6), 0, 0); bq.setXYZW(n * 4 + o + 1, 1, k * Math.min(1, p[3] * 1.6), 0, 0) }) } return n }
  function strike(b, a, n) {
    const t = a - b.t0; if (t < 0 || t > .30) return n; const k = Math.exp(-t * (b.main ? 9 : 12)) * (t > .05 && t < .075 ? .45 : 1), seed = b.seed + Math.floor(t * 20) * 3.7, top = 13, sx = (h1(b.seed) - .5) * 7, sz = (h1(b.seed + 4) - .5) * 7;
    const at = f => { const q = Math.min(1, Math.min(f, 1 - f) * 7); return [b.x + sx * f + wander(f, seed) * 1.5 * q, b.y - .03 + top * f, b.z + sz * f + wander(f, seed + 40) * 1.5 * q] }, pts = []; for (let i = 0; i <= 34; i++) { const f = (i / 34) ** 1.5; pts.push([...at(f), 1]) } n = band(pts, b.w, k * 1.15, n);
    for (let j = 0; j < (b.main ? 4 : 2); j++) { const f0 = .07 + .11 * j + .05 * h1(seed + j), [x, y, z] = at(f0), an = h1(seed + j * 7) * 6.3, len = .8 + 1.5 * h1(seed + j * 3), q = []; for (let i = 0; i <= 9; i++) { const f = i / 9, m = wander(f, seed + j * 11) * .5 * Math.min(1, f * 5); q.push([x + Math.cos(an) * len * f + m, y - len * .75 * f, z + Math.sin(an) * len * f + m, .55 * (1 - f) + .04]) } n = band(q, b.w, k * .8, n) }
    return n;
  }

  /* ---------- who hides what ---------- a piece is "behind" when a fighter who stands nearer to the camera covers it on the screen, or when it stands well behind the target (then the effect itself lies over it) */
  function sorted(c) {
    const B = L.basis, near = (x, z) => x * B.near[0] + z * B.near[1], s = c.e._stand, T = near(c.e._place.x, c.e._place.z), F = foes().map(q => { const x = metre(q.vu), z = metre(q.vv), y = flat(x, z), a = L.px(q.vu, q.vv, y), b = L.px(q.vu, q.vv, y + 1.9); return { n: near(x, z), x: a.x, t: b.y, b: a.y, w: (a.y - b.y) * .42 } });
    for (const g of s.S) { const u0 = g.x / L.CELL + .5, v0 = g.z / L.CELL + .5, a = L.px(u0, v0, g.y), b = L.px(u0, v0, g.y + (g.h || 2)), n = near(g.x, g.z), w = g.h ? (a.y - b.y) * .3 : 6; g.back = !g.main && (n < T - .35 || F.some(f => f.n > n + .05 && Math.abs(f.x - a.x) < f.w + w && f.b > b.y && f.t < a.y)) }
  }
  const group = new THREE.Group(); group.add(hush, ice, light);
  /* → how many pieces there are to draw (0 = nothing) */
  function draw(list, behind) {
    const put = (g, a, i) => { const k = grow(g, a); A0.setXYZW(i, g.x, g.y, g.z, g.h * k); A1.setXYZW(i, g.ax, g.az, g.turn, g.w * Math.min(1, k * 1.3)); A2.setXYZW(i, g.seed, a - g.t0, Math.max(0, a - g.end) / .42, 0) };
    let i = 0, n = 0; const crystals = [], bolts = [];
    for (const c of list) { const s = c.e._stand; if (!s?.kind || c.a < 0) continue; if (behind) sorted(c); for (const g of s.S) if (g.back === undefined) g.back = false; if (s.kind === 'ice') for (const g of s.S) { if (c.a > g.t0 && c.a < g.end + .42) crystals.push([g, c.a]) } else for (const b of s.S) if (!!b.back === behind) bolts.push([b, c.a]) }
    crystals.sort((p, q) => !!p[0].back - !!q[0].back); const back = crystals.filter(p => p[0].back).length;
    const all = crystals.slice(0, MAX), N = all.length, bk = Math.min(back, N); all.forEach(([g, a], j) => put(g, a, j)); for (const b of bolts) n = strike(...b, n);
    /* the back pieces come first in the list: behind → only those, in colour; else → those only as depth, the rest in colour */
    hush.visible = false; if (behind) i = bk; else { i = N - bk; if (bk && i) { hush.geometry = depthOf(bk); hush.visible = true; all.slice(bk).forEach(([g, a], j) => put(g, a, j)) } }
    prism.instanceCount = i; ice.visible = i > 0; light.visible = n > 0; bg.setDrawRange(0, n * 6); A0.needsUpdate = A1.needsUpdate = A2.needsUpdate = true; if (n) bp.needsUpdate = bq.needsUpdate = true;
    return i + n;
  }
  let twin = null, T0, T1, T2;
  function depthOf(count) {
    if (!twin) { twin = new THREE.InstancedBufferGeometry(); for (const k of ['position', 'normal', 'fc']) twin.setAttribute(k, prism.attributes[k]); [T0, T1, T2] = [arr(4), arr(4), arr(4)]; twin.setAttribute('a0', T0); twin.setAttribute('a1', T1); twin.setAttribute('a2', T2) }
    const n = count * 4; T0.array.set(A0.array.subarray(0, n)); T1.array.set(A1.array.subarray(0, n)); T2.array.set(A2.array.subarray(0, n)); T0.needsUpdate = T1.needsUpdate = T2.needsUpdate = true; twin.instanceCount = count; return twin;
  }
  /* what flies off when the crystals break */
  function shards(c) {
    const s = c.e._stand, out = []; if (s?.kind !== 'ice') return out; const r = rnd((c.e.seed || .5) + 3);
    for (const g of s.S) for (let i = 0; i < 2; i++) { const a = r() * 6.3, v = .5 + 1.5 * r(); out.push({ t0: g.end + r() * .18, p: [g.x, g.y + g.h * (.2 + .6 * r()), g.z], v: [Math.cos(a) * v, .6 + 1.8 * r(), Math.sin(a) * v], s: .018 + .04 * r() * r() + g.w * .10, w: 6 + r() * 14, ax: [r() - .5, r() - .5, r() - .5], c: [.70 + .2 * r(), .90, 1], life: .55 + .5 * r(), hot: .12, g: flat(g.x, g.z) }) }
    return out;
  }
  return { KIND, plant, roots, draw, shards, group };
}
