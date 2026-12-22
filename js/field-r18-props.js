/* v98.1546 · sculpted 3D props of the R18 battle fields (js/field-r18.js): pumpkin plants, vines, scarecrow, grass, flowers, wheat, clods.
   Everything is built from lathes, tubes and bent sheets, never boxes, with smooth normals and painted vertex colours. 1 unit = 1 town metre; a grown-up is about 1.9 units tall. */
export function makeProps(THREE, seed0 = 1) {
  let a = seed0 >>> 0;
  const rnd = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
  const reseed = s => { a = (s * 2654435761) >>> 0 }, rr = (p, q) => p + (q - p) * rnd(), pick = l => l[Math.floor(rnd() * l.length)];
  const TAU = Math.PI * 2, { sin, cos, abs, max, min, pow, sqrt, hypot } = Math, lerp = (p, q, t) => p + (q - p) * t, cl = (v, p = 0, q = 1) => max(p, min(q, v));
  const C = h => new THREE.Color(h).toArray(), mixC = (p, q, t) => [0, 1, 2].map(i => lerp(p[i], q[i], t)), mul = (c, k) => c.map(v => v * k);
  const V = (x, y, z) => [x, y, z], sub = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]], cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], norm = p => { const l = hypot(...p) || 1; return p.map(v => v / l) };

  /* a triangle soup with shared vertices per grid, so every surface shades smoothly · part (0 plain · 1 leaf · 2 pumpkin skin · 3 cloth · 4 straw · 5 wood) picks the brushwork in the shader */
  class Geo {
    constructor() { this.p = []; this.c = []; this.uv = []; this.k = []; this.i = [] }
    vert(p, c, uv = [0, 0], part = 0) { this.p.push(...p); this.c.push(...c); this.uv.push(...uv); this.k.push(part); return this.p.length / 3 - 1 }
    /* f(u, v) → { p, c, uv } on an (nu × nv) grid; loop = the u direction closes on itself */
    grid(nu, nv, f, part = 0, loop = false) {
      const id = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { if (loop && i === nu) { id.push(id[j * (nu + 1)]); continue } const o = f(i / nu, j / nv); id.push(this.vert(o.p, o.c, o.uv || [i / nu, j / nv], part)) }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = j * (nu + 1) + i, A = id[q], B = id[q + 1], D = id[q + nu + 1], E2 = id[q + nu + 2]; this.i.push(A, B, E2, A, E2, D) }
    }
    /* round bar along points, radius r(t), ridged when ridge > 0 */
    tube(pts, r, col, part = 0, n = 7, ridge = 0) {
      const T = pts.map((p, i) => norm(sub(pts[min(i + 1, pts.length - 1)], pts[max(i - 1, 0)]))); let U = norm(cross(T[0], abs(T[0][1]) > .9 ? [1, 0, 0] : [0, 1, 0]));
      const F = T.map(t => { const d = U[0] * t[0] + U[1] * t[1] + U[2] * t[2]; U = norm([U[0] - t[0] * d, U[1] - t[1] * d, U[2] - t[2] * d]); return [U, cross(t, U)] }), m = pts.length - 1;
      this.grid(n, m, (u, v) => { const i = Math.round(v * m), w = u * TAU, R = (typeof r === 'function' ? r(v) : r) * (1 + ridge * cos(w * 5)), [X, Y] = F[i]; const p = pts[i].map((q, k) => q + (X[k] * cos(w) + Y[k] * sin(w)) * R); return { p, c: typeof col === 'function' ? col(v, u) : col, uv: [u, v * m * .3] } }, part, true);
    }
    /* turned shape: [radius, height] pairs about the axis at (x, z) */
    lathe(x, y, z, prof, col, n = 18, wob = null, part = 0) {
      const m = prof.length - 1; this.grid(n, m, (u, v) => { const [r, h] = prof[Math.round(v * m)], w = u * TAU, k = wob ? wob(w, h) : 1; return { p: [x + r * k * cos(-w), y + h, z + r * k * sin(-w)], c: typeof col === 'function' ? col(w, v, h) : col, uv: [u * 3, h] } }, part, true);
    }
    build(mat) {
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2)); g.setAttribute('aPart', new THREE.Float32BufferAttribute(this.k, 1)); g.setIndex(this.i); g.computeVertexNormals();
      const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m;
    }
  }

  /* one material for all of it: vertex colour × brushwork by part, both sides, leaves glow a little where the sun is behind them */
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .86, metalness: 0, side: THREE.DoubleSide });
  mat.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aPart;varying float vPart;varying vec2 vU;varying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPart=aPart;vU=uv;vP=position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying float vPart;varying vec2 vU;varying vec3 vP;
      float hs(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
      float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
    .replace('#include <color_fragment>', `#include <color_fragment>
      float part=floor(vPart+.5);float n1=ns(vP*3.1),n2=ns(vP*11.),n3=ns(vP*34.);
      vec3 k=diffuseColor.rgb;
      if(part==1.){   // leaf: uv = (side −1…1, along 0…1) → midrib, five main veins, fine side veins, sun-bleached rim, a few specks
        float s=abs(vU.x),t=vU.y;float an=atan(s,max(.001,t-.10));float rad=length(vec2(s,t-.10));
        float vein=min(abs(an),min(abs(an-.62),abs(an-1.30)));float lw=.030/(.25+rad);
        float main=(1.-smoothstep(lw*.2,lw*1.5,vein))*(1.-smoothstep(.75,1.,rad)*.7);
        float side=1.-smoothstep(.0,.16,abs(fract(rad*6.5+vein*1.6)-.5)*(.5+vein*2.));
        k*=mix(.80,1.16,n1*.55+n2*.45);k=mix(k,k*vec3(1.30,1.22,.86),smoothstep(.62,1.02,rad)*.6);
        k*=1.-.18*smoothstep(.0,.30,vein)*(1.-smoothstep(.30,.55,vein));
        k*=1.+.10*side;k=mix(k,k*1.45+vec3(.02,.03,.008),main*.55);
        k=mix(k,vec3(.42,.36,.14),smoothstep(.80,.90,n2)*.35);
      }else if(part==2.){k*=mix(.90,1.09,n1*.5+n2*.5);k=mix(k,k*vec3(1.10,1.16,1.10)+.02,smoothstep(.72,.86,n3)*.35);k*=1.-.13*smoothstep(.70,.86,ns(vP*vec3(19.,3.,19.)));
      }else if(part==3.){float wv=sin(vP.y*150.)*sin((vP.x+vP.z)*150.);k*=.95+.08*wv;k*=mix(.80,1.12,n1*.6+n2*.4);
      }else if(part==4.){float st=ns(vec3(vP.x*46.,vP.y*7.,vP.z*46.));k*=mix(.66,1.22,st);
      }else if(part==5.){float gr=ns(vec3(vP.x*30.,vP.y*4.,vP.z*30.));k*=mix(.70,1.15,gr*.7+n1*.3);
      }else k*=mix(.86,1.10,n2);
      diffuseColor.rgb=k;`)
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nif(part==2.)roughnessFactor=.46+.22*n2;')
    .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nif(part==1.)reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.20,.24,.06);');
  };
  mat.customProgramCacheKey = () => 'field-r18-props-1';

  /* ---------- pumpkin plant ---------- */
  const LEAF = ['#4a6f2b', '#557a32', '#416528', '#628238', '#4e742f'].map(C), STEM = C('#7d9440'), STEMD = C('#5f7a30');
  /* a broad five-lobed leaf: heart-shaped at the stalk, toothed rim, cupped along the ribs, tip drooping. at = where the stalk meets it · yaw = where it points · tilt = nose down */
  function leaf(g, at, yaw, size, tilt, col, detail = 1) {
    const nu = detail > .6 ? 44 : 22, nv = detail > .6 ? 6 : 3, ph = rr(0, 9), cup = rr(.10, .20), cy = cos(yaw), sy = sin(yaw), ct = cos(tilt), st = sin(tilt), roll = rr(-.28, .28);
    const rim = w => { const t = abs(w) / Math.PI;   /* w: angle from the tip */
      const lobes = .74 + .26 * pow(abs(cos(w * 2.5)), .8), base = t > .80 ? lerp(1, .38, (t - .80) / .20) : 1; return lobes * base * (1 - .20 * t) * (1 + .035 * sin(w * 23 + ph) + .02 * sin(w * 41)) };
    const put = (x, z, y) => { /* leaf space: x across, z toward the tip */ const Y0 = y * ct - z * st + x * roll, Z0 = z * ct + y * st; return [at[0] + (Z0 * cy - x * sy) * size, at[1] + Y0 * size, at[2] + (Z0 * sy + x * cy) * size] };
    g.grid(nu, nv, (u, v) => { const w = (u - .5) * TAU, R = rim(w) * v, x = sin(w) * R, z = cos(w) * R + .16;
      const y = cup * R * abs(sin(w * 2.5)) * 1.1 + .16 * R * (1 - R) - .20 * R * R + .035 * v * sin(w * 9 + ph);
      return { p: put(x, z, y), c: mul(col, lerp(.78, 1.10, v)), uv: [x, z / 1.05] } }, 1);
  }
  function tendril(g, x, y, z, yaw, s) { const n = 26, pts = []; for (let i = 0; i <= n; i++) { const t = i / n, k = max(0, t - .35) / .65, w = k * TAU * 1.9, R = .10 * s * (1 - k * .72); pts.push([x + cos(yaw) * (t * .42 * s) + cos(yaw) * sin(w) * R, y + .22 * s * sin(t * 2.0) + (1 - cos(w)) * R, z + sin(yaw) * (t * .42 * s) + sin(yaw) * sin(w) * R + sin(w * .5) * .02]) } g.tube(pts, t => .017 * s * (1 - .6 * t), mul(STEM, 1.12), 0, 5) }
  function flower(g, x, y, z, s) {
    const Y = C('#f0a81e'), D = C('#d97f10'); g.grid(30, 5, (u, v) => { const w = u * TAU, pet = pow(abs(cos(w * 2.5)), .7), R = s * lerp(.05, .30 + .17 * pet, pow(v, 1.5)), h = s * (.02 + .34 * pow(v, .72) - .17 * pow(v, 4) * (1 + pet)); return { p: [x + cos(w) * R, y + h, z + sin(w) * R], c: mixC(D, mul(Y, 1.08), v) } }, 0, true);
    g.lathe(x, y, z, [[.0, .10 * s], [.03 * s, .12 * s], [.035 * s, .26 * s], [0, .30 * s]], C('#f6cf58'), 8)
  }
  /* the fruit: eleven ribs, a flat seat, a dimple under a flared, twisted stalk */
  function pumpkin(g, x, z, R, col, o = {}) {
    const n = o.ribs || 11, ph = rr(0, 6), sq = o.squash || rr(.70, .78), lean = rr(-.09, .09), lean2 = rr(-.09, .09), nu = o.lod ? 60 : 110, nv = o.lod ? 10 : 22, deep = mul(C(col.deep), 1), mid = C(col.mid), hi = C(col.hi), y0 = o.y ?? .0;
    g.grid(nu, nv, (u, v) => {
      const w = u * TAU, th = v * Math.PI, rib = pow(abs(sin(w * n / 2 + ph)), .62), eq = sin(th), groove = lerp(1, o.lod ? .90 + .10 * rib : .80 + .20 * rib, min(1, eq * 1.4 + .25)), b = 1 + .035 * sin(w * 2 + ph) + .02 * sin(w * 3 + ph * 2);
      let r = R * pow(eq, .78) * groove * b, h = R * sq * (-cos(th)); if (v > .84) h -= R * .22 * pow((v - .84) / .16, 1.6); if (v < .12) h = max(h, -R * sq * .93);
      const t = cl(rib * .95 - .02), c = mixC(mixC(deep, mid, cl(t * 1.35)), hi, cl((t - .55) * 1.5) * cl((v - .25) * 1.5));
      return { p: [x + r * cos(-w) + lean * h, y0 + R * sq * .93 + h, z + r * sin(-w) + lean2 * h], c: v > .93 ? mixC(c, C(col.stem || '#8a8a3a'), (v - .93) / .07 * .6) : mul(c, lerp(.80, 1, cl(v * 2.6))) } }, 2, true);
    const top = y0 + R * sq * 1.71, k = R / .5, d = rr(0, TAU), pts = []; for (let i = 0; i <= 9; i++) { const t = i / 9; pts.push([x + lean * R * .7 + cos(d) * .20 * k * t * t, top + (-.02 + .30 * t - .07 * t * t) * k, z + lean2 * R * .7 + sin(d) * .20 * k * t * t]) }
    g.tube(pts, t => (.050 + .075 * pow(1 - t, 3.4) + (t > .9 ? .012 : 0)) * k, t => mixC(C('#6f7d33'), C('#a3965a'), t), 5, 15, .16);
    return { top, x, z };
  }
  const ORANGE = [{ deep: '#a8440c', mid: '#dd6f14', hi: '#f39a2c' }, { deep: '#a03c0a', mid: '#d5650f', hi: '#ec8c22' }, { deep: '#b2510f', mid: '#e47f1c', hi: '#f6a63c' }], GREEN = [{ deep: '#28441c', mid: '#3f6526', hi: '#7f9a45', stem: '#6f8a3a' }, { deep: '#304a1c', mid: '#4d712a', hi: '#9aa84c', stem: '#6f8a3a' }];
  function clods(g, R, n, col = ['#5a3a24', '#6b472c', '#4c301d', '#7a5436']) { for (let i = 0; i < n; i++) { const w = i / n * TAU + rr(-.2, .2), r = R * rr(.80, 1.08), s = rr(.06, .125), x = cos(w) * r, z = sin(w) * r, p1 = rr(0, 9); g.lathe(x, -.03, z, [[s * .8, 0], [s * 1.08, s * .35], [s * .86, s * .85], [s * .4, s * 1.10], [0, s * 1.15]], mul(C(pick(col)), rr(.85, 1.15)), 8, w2 => 1 + .16 * sin(w2 * 2 + p1) + .10 * sin(w2 * 3 + p1 * 2)) } }
  /* a whole plant, about one battle cell wide · ripe = one fat orange pumpkin · else a small green one and an open flower */
  function plant(s, ripe = true, big = 1) {
    reseed(1 + Math.floor(s * 1e6)); const g = new Geo();
    g.lathe(0, -.04, 0, [[.86, 0], [.80, .05], [.64, .11], [.40, .14], [0, .15]], w => mul(C('#54361f'), .92 + .14 * sin(w * 5)), 30, w => 1 + .07 * sin(w * 3 + s * 9) + .04 * sin(w * 7));
    clods(g, .80, 21); clods(g, .58, 9);
    const dir = rr(0, TAU), F = ripe ? { x: .06 * cos(dir), z: .06 * sin(dir), R: rr(.46, .52) * big } : { x: .26, z: .22, R: .25 };
    const P = pumpkin(g, F.x, F.z, F.R, pick(ripe ? ORANGE : GREEN), { y: .07, ribs: ripe ? pick([10, 11, 12]) : 9 });
    if (ripe && rnd() < .5) { const w = dir + rr(1.6, 2.4); pumpkin(g, cos(w) * .66, sin(w) * .66, rr(.17, .22), pick(rnd() < .5 ? GREEN : ORANGE), { y: .05, ribs: 9 }) }
    const n = ripe ? 9 : 10; for (let i = 0; i < n; i++) {
      const w = i * TAU / n + rr(-.20, .20) + dir, outer = i % 3 !== 0, r1 = ripe ? rr(.62, .82) : rr(.40, .70), h = ripe ? (outer ? rr(.26, .46) : rr(.50, .72)) : rr(.26, .60), b = [cos(w) * (ripe ? .40 : .08), .12, sin(w) * (ripe ? .40 : .08)], e = [cos(w) * r1, h, sin(w) * r1], sz = rr(.33, .45) * (ripe ? 1 : 1.04), pts = [];
      for (let k = 0; k <= 7; k++) { const t = k / 7; pts.push([lerp(b[0], e[0], t), lerp(b[1], e[1], sin(t * 1.5708)), lerp(b[2], e[2], t)]) }
      g.tube(pts, t => .030 - .010 * t, t => mixC(STEMD, STEM, t), 0, 6); leaf(g, e, w + rr(-.45, .45), sz, rr(.16, .62), mul(pick(LEAF), rr(.86, 1.14)));
    }
    const vines = 3; for (let i = 0; i < vines; i++) { const w = dir + 1 + i * 2.2 + rr(-.3, .3), pts = []; for (let k = 0; k <= 14; k++) { const t = k / 14, q = w + sin(t * 4 + i) * .35, r = .30 + t * .66; pts.push([cos(q) * r, .13 + .05 * sin(t * 9) - .06 * t, sin(q) * r]) } g.tube(pts, t => .026 - .010 * t, mul(STEM, .92), 0, 6); const e = pts[12]; tendril(g, e[0], e[1], e[2], w + rr(-.6, .6), rr(.8, 1.15)); leaf(g, [pts[9][0], .16, pts[9][2]], w + 1.2, rr(.18, .24), rr(.0, .3), pick(LEAF), .5) }
    if (!ripe) flower(g, -.20, .46, .20, .62); else if (rnd() < .45) flower(g, cos(dir + 3.6) * .62, .30, sin(dir + 3.6) * .62, .42);
    return g.build(mat);
  }
  /* low creeping vine for cells people walk on: nothing taller than an ankle */
  function vine(s) {
    reseed(77 + Math.floor(s * 1e6)); const g = new Geo(), w0 = rr(0, TAU);
    for (let i = 0; i < 2; i++) { const w = w0 + i * 3.0 + rr(-.4, .4), pts = []; for (let k = 0; k <= 16; k++) { const t = k / 16, q = w + sin(t * 5 + i * 2) * .5, r = t * .78; pts.push([cos(q) * r, .045 + .02 * sin(t * 12), sin(q) * r]) } g.tube(pts, t => .022 - .009 * t, STEM, 0, 5);
      for (const k of [4, 8, 12, 15]) leaf(g, [pts[k][0], rr(.07, .13), pts[k][2]], w + (k % 8 ? 1.1 : -1.1) + rr(-.4, .4), rr(.13, .22), rr(-.05, .25), mul(pick(LEAF), rr(.9, 1.15)), .5); if (rnd() < .6) tendril(g, pts[16][0], pts[16][1], pts[16][2], w, .55) }
    if (rnd() < .4) pumpkin(g, cos(w0 + 1.4) * .22, sin(w0 + 1.4) * .22, rr(.09, .13), pick(GREEN), { y: .0, ribs: 9, lod: 1 }); return g.build(mat);
  }
  /* light version for the rows beyond the fence, drawn many times */
  function farPlant(s) {
    reseed(901 + Math.floor(s * 1e6)); const g = new Geo(); g.lathe(0, -.04, 0, [[.74, 0], [.6, .08], [.3, .12], [0, .13]], C('#54361f'), 16, w => 1 + .08 * sin(w * 3)); if (s < .72) pumpkin(g, rr(-.1, .1), rr(-.1, .1), rr(.34, .46), pick(ORANGE), { y: .05, lod: 1 }); else flower(g, 0, .36, 0, .5);
    for (let i = 0; i < 8; i++) { const w = i * TAU / 8 + rr(-.3, .3), r = rr(.44, .74), h = rr(.22, .55); g.tube([[cos(w) * .25, .1, sin(w) * .25], [cos(w) * r, h, sin(w) * r]], .022, STEM, 0, 4); leaf(g, [cos(w) * r, h, sin(w) * r], w + rr(-.4, .4), rr(.30, .42), rr(.15, .5), mul(pick(LEAF), rr(.85, 1.12)), .5) } return g.build(mat);
  }

  /* ---------- straw, cloth, scarecrow (after the game's own scarecrow picture) ---------- */
  const STRAW = ['#d9b04e', '#e4c064', '#c59a3c', '#b98a30', '#ecd07c'].map(C);
  function wisps(g, at, dir, n, len, spread, r = .012) { for (let i = 0; i < n; i++) { const d = norm([dir[0] + rr(-spread, spread), dir[1] + rr(-spread, spread), dir[2] + rr(-spread, spread)]), L = len * rr(.65, 1.15), pts = []; for (let k = 0; k <= 3; k++) { const t = k / 3; pts.push([at[0] + d[0] * L * t, at[1] + d[1] * L * t - .10 * L * t * t, at[2] + d[2] * L * t]) } g.tube(pts, t => r * (1 - .7 * t), mul(pick(STRAW), rr(.85, 1.1)), 0, 4) } }
  /* a hanging ragged skirt round an axis: folds, torn hem */
  function skirt(g, y0, y1, r0, r1, cols, tear, n = 72, zs = .78) { const ph = rr(0, 9), hem = Array.from({ length: n }, (_, i) => (i % 4 < 2 ? 1 : 1 - tear * rr(.3, 1)) * rr(.93, 1.03)); g.grid(n, 7, (u, v) => { const w = u * TAU, i = Math.round(u * n) % n, vv = v * hem[i], f = 1 + (.03 + .10 * v) * sin(w * 9 + ph) + .03 * sin(w * 17), R = lerp(r0, r1, pow(vv, .8)) * f; return { p: [cos(w) * R, lerp(y0, y1, vv), sin(w) * R * zs], c: mul(cols[Math.floor(u * cols.length * 2) % cols.length], lerp(1.05, .78, v) * (1 + .10 * sin(w * 9 + ph))) } }, 3, true) }
  function scarecrow() {
    reseed(4102); const g = new Geo(), W1 = C('#7b5533'), W2 = C('#8d6540'), TEAL = C('#2f6b6e'), TEAL2 = C('#255559'), LINEN = C('#cdb182'), LINEN2 = C('#b8996a'), LEATHER = C('#7a4526'), ROPE = C('#a5814e');
    for (let k = 0; k < 4; k++) { const w = k * TAU / 4 + .78, pts = []; for (let i = 0; i <= 6; i++) { const t = i / 6; pts.push([cos(w) * t * .52, .15 - .085 * t, sin(w) * t * .52]) } g.tube(pts, t => .075 + .004 * sin(t * 20), W1, 5, 9, .04) }
    clods(g, .50, 12); g.tube([[0, 0, 0], [.01, .5, 0], [-.01, 1.0, .01], [0, 1.72, 0]], t => .072 - .012 * t, W2, 5, 10, .05); for (const y of [.26, .30, .34, .86, .90]) g.lathe(0, y, 0, [[.078, 0], [.098, .02], [.078, .04]], ROPE, 14);
    const armP = []; for (let i = 0; i <= 12; i++) { const t = i / 6 - 1; armP.push([t * .74, 1.50 - .07 * t * t + .03 * t, .02 * sin(t * 3)]) } g.tube(armP, .047, W2, 5, 8, .05);
    skirt(g, 1.12, .60, .22, .40, [TEAL, LINEN, TEAL2, TEAL, LINEN2], .55); skirt(g, 1.12, .70, .20, .31, [LINEN, LINEN2, TEAL2], .5);
    g.lathe(0, 0, 0, [[.10, 1.02], [.225, 1.05], [.215, 1.12], [.235, 1.24], [.265, 1.38], [.245, 1.50], [.15, 1.58], [.09, 1.61]], (w, v) => mul(abs(sin(w)) > .55 ? TEAL : LINEN, .86 + .24 * v), 34, (w, h) => (1 - .20 * abs(sin(w))) * (1 + .025 * sin(w * 8 + h * 9)), 3);
    for (const e of [-1, 1]) {   /* sleeves with torn cuffs, straw hands, teal ribbons */
      const ph = rr(0, 6), hem = Array.from({ length: 24 }, () => rr(.86, 1.08)); g.grid(24, 6, (u, v) => { const w = u * TAU, vv = v * (v > .9 ? hem[Math.round(u * 24) % 24] : 1), x = e * (.17 + .36 * vv), R = lerp(.135, .115, vv) * (1 + .07 * sin(w * 4 + vv * 9 + ph)), y = 1.47 - .06 * vv * vv; return { p: [x, y + cos(w) * R - .02 * vv, sin(w) * R], c: mul(v > .55 ? LINEN2 : LINEN, .85 + .2 * cos(w)) } }, 3, true);
      g.tube([[e * .52, 1.445, 0], [e * .57, 1.44, 0]], .062, ROPE, 0, 10); wisps(g, [e * .55, 1.44, 0], [e, -.10, 0], 34, .30, .42, .013); wisps(g, [e * .50, 1.42, 0], [e * .35, -1, 0], 9, .20, .3);
      for (let i = 0; i < 3; i++) { const x = e * (.42 + i * .05), z = rr(-.07, .07), L = rr(.20, .34); g.grid(3, 6, (u, v) => ({ p: [x + (u - .5) * .055 * (1 - v * .6) + .03 * sin(v * 5 + i), 1.40 - L * v, z + .03 * sin(v * 6 + i * 2)], c: mul(TEAL, 1.05 - .25 * v) }), 3) }
    }
    g.tube([[-.20, 1.53, .13], [-.06, 1.36, .245], [.08, 1.20, .235], [.20, 1.08, .12]], .022, LEATHER, 0, 6);
    { /* round leather target on the chest */ const cx = .02, cy = 1.28, cz = .235, ring = [[0, 'c9a878'], [.045, 'c9a878'], [.055, '7a4526'], [.09, '7a4526'], [.10, 'd2b286'], [.125, 'd2b286'], [.135, '84492a'], [.175, '84492a'], [.185, '54301a'], [.20, '54301a']]; g.grid(30, ring.length - 1, (u, v) => { const [r, c] = ring[Math.round(v * (ring.length - 1))], w = u * TAU; return { p: [cx + cos(w) * r, cy + sin(w) * r, cz + .055 * (1 - pow(r / .20, 2)) - (r > .19 ? .03 : 0)], c: C('#' + c) } }, 0, true) }
    g.lathe(0, 0, 0, [[.11, 1.58], [.135, 1.60], [.11, 1.63]], ROPE, 16); wisps(g, [0, 1.62, 0], [0, -.35, .1], 34, .20, .95, .011);
    g.lathe(0, 1.60, .01, [[.07, 0], [.155, .05], [.205, .15], [.215, .24], [.195, .34], [.13, .42], [0, .45]], (w, v) => mul(C('#d9bd8a'), .84 + .22 * v), 28, w => 1 + .02 * sin(w * 5), 3);
    const face = (x, y) => [x, y, .01 + sqrt(max(0, .046 - x * x - pow((y - 1.82) * .86, 2))) + .008], INK = C('#33200f');   /* cross stitched eyes under slanting brows, a sewn grin */
    for (const e of [-1, 1]) { const x = e * .082, y = 1.865; g.lathe(...face(x, y), [[0, -.024], [.022, -.012], [.025, .004], [.014, .022], [0, .026]], INK, 9); g.tube([face(x - e * .058, y + .034), face(x, y + .050), face(x + e * .045, y + .080)], .010, INK, 0, 5) }
    { const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 5 - 1; pts.push(face(t * .115, 1.752 + .030 * t * t)) } g.tube(pts, .008, INK, 0, 5); for (let i = -2; i <= 2; i++) { const x = i * .045, y = 1.752 + .030 * pow(x / .115, 2); g.tube([face(x, y - .024), face(x, y + .024)], .007, INK, 0, 4) } }
    wisps(g, [0, 1.99, 0], [0, -.42, .15], 46, .27, 1.0, .011);
    { /* floppy straw hat with a teal band */ const ph = 1.3; g.grid(46, 12, (u, v) => { const w = u * TAU, br = v < .45, t = br ? v / .45 : (v - .45) / .55; let r, h; if (br) { r = lerp(.36, .185, t); h = 1.965 + .025 * t - .055 * pow(1 - t, 1.6) + .040 * (1 - t) * sin(w * 2 + ph) + .015 * (1 - t) * sin(w * 5) } else { r = lerp(.185, .035, pow(t, 1.35)); h = 1.99 + .36 * t } const lean = br ? 0 : .13 * t * t; return { p: [cos(w) * r * (br ? 1 + .035 * sin(w * 11) : 1) - lean, h - (br ? 0 : .05 * t * t), sin(w) * r], c: !br && t > .06 && t < .36 ? mul(TEAL, 1.05) : mul(C('#c99a45'), .82 + .30 * (br ? t : 1 - t * .5)) } }, 4, true); wisps(g, [-.13, 2.29, 0], [-.6, .5, 0], 6, .10, .6, .01); for (let i = 0; i < 40; i++) { const w = i / 40 * TAU; wisps(g, [cos(w) * .35, 1.925 + .035 * sin(w * 2 + ph), sin(w) * .35], [cos(w), -.35, sin(w)], 1, .08, .4, .009) } }
    /* the head looks up a little, so the face is not lost under the brim from the battle's high camera */
    for (let i = 0; i < g.p.length; i += 3) { const y = g.p[i + 1], k = cl((y - 1.60) / .08); if (!k || abs(g.p[i]) > .5) continue; const w = -.42 * k, Y = y - 1.62, Z = g.p[i + 2], f = 1 + .16 * k; g.p[i] *= f; g.p[i + 1] = 1.62 + (Y * cos(w) - Z * sin(w)) * f; g.p[i + 2] = (Y * sin(w) + Z * cos(w)) * f }
    return g.build(mat);
  }

  /* ---------- ground cover (many into one mesh) ---------- */
  const GRASS = ['#7b8f3e', '#93a24a', '#5f7a34', '#4a6a2c', '#a7ab56', '#6c8638'].map(C), PETAL = ['#f0cf62', '#f3eee0', '#d9a0bc', '#b7a0d0', '#ee9a4a'].map(C);
  function blade(g, x, y, z, w, h, wd, bend, col) { const sx = cos(w), sz = sin(w), n = 3, base = g.p.length / 3; for (let i = 0; i <= n; i++) { const t = i / n, q = wd * .5 * (1 - pow(t, 1.6)), px = x + sx * bend * t * t, pz = z + sz * bend * t * t, c = mul(col, .66 + .50 * t); for (const e of [-1, 1]) g.vert([px - sz * q * e, y + h * t, pz + sx * q * e], c) } for (let i = 0; i < n; i++) { const b = base + i * 2; g.i.push(b, b + 1, b + 3, b, b + 3, b + 2) } }
  const cover = {
    tuft(g, x, y, z, s) { const n = 7 + Math.floor(rnd() * 7), c = pick(GRASS); for (let i = 0; i < n; i++) blade(g, x + rr(-.09, .09) * s, y, z + rr(-.09, .09) * s, rr(0, TAU), rr(.10, .27) * s, rr(.022, .045) * s, rr(.03, .13) * s, rnd() < .6 ? c : pick(GRASS)) },
    clover(g, x, y, z, s) { const c = pick(GRASS.slice(2, 4)); for (let i = 0; i < 9; i++) { const px = x + rr(-.16, .16) * s, pz = z + rr(-.16, .16) * s, h = rr(.035, .075) * s, r = rr(.028, .045) * s; g.lathe(px, y + h, pz, [[r, 0], [r * .5, .012], [0, .008]], mul(c, rr(.95, 1.3)), 6, w => .72 + .28 * abs(cos(w * 1.5))) } },
    bloom(g, x, y, z, s, col = pick(PETAL)) { const h = rr(.13, .27) * s, dx = rr(-.05, .05), dz = rr(-.05, .05), r = rr(.040, .062) * s; blade(g, x, y, z, Math.atan2(dz, dx), h, .020 * s, hypot(dx, dz), GRASS[3]); g.grid(20, 2, (u, v) => { const w = u * TAU, R = r * v * (.62 + .46 * abs(cos(w * 2.5))); return { p: [x + dx + cos(w) * R, y + h + .014 * v, z + dz + sin(w) * R], c: mul(col, .85 + .2 * v) } }, 0, true); g.lathe(x + dx, y + h, z + dz, [[.016 * s, .0], [.014 * s, .018], [0, .024]], C('#b9791e'), 6) },
    wheat(g, x, y, z, s) { const c = pick(['#caa24a', '#d8b45c', '#b98f3a', '#e0c06c'].map(C)); for (let i = 0; i < 6; i++) { const w = rr(0, TAU), px = x + rr(-.10, .10), pz = z + rr(-.10, .10), h = rr(.62, .88) * s, b = rr(.05, .16); blade(g, px, y, pz, w, h, .020, b, c); const ex = px + cos(w) * b, ez = pz + sin(w) * b; g.tube([[ex, y + h * .97, ez], [ex + cos(w) * .03, y + h + .06, ez + sin(w) * .03], [ex + cos(w) * .07, y + h + .11, ez + sin(w) * .07]], t => .026 * sin((t * .85 + .12) * Math.PI), mul(c, 1.12), 0, 5) } },
    straw(g, x, y, z, s) { for (let i = 0; i < 5; i++) { const w = rr(0, TAU), L = rr(.07, .15) * s, px = x + rr(-.16, .16), pz = z + rr(-.16, .16); g.tube([[px - cos(w) * L, y + .012, pz - sin(w) * L], [px, y + .030, pz], [px + cos(w) * L, y + .012, pz + sin(w) * L]], .008, pick(STRAW), 0, 4) } },
    stone(g, x, y, z, s) { const p1 = rr(0, 9), k = rr(.75, 1.2); g.lathe(x, y - .01, z, [[s * .92, 0], [s, s * .20], [s * .80, s * .50 * k], [s * .38, s * .66 * k], [0, s * .70 * k]], mul(C(pick(['#9a8c72', '#aa9d84', '#84806e', '#b3a68a'])), rr(.9, 1.1)), 9, w => 1 + .15 * sin(w * 2 + p1) + .08 * sin(w * 3 + p1)) },
    clod(g, x, y, z, s) { const p1 = rr(0, 9); g.lathe(x, y - s * .3, z, [[s, 0], [s * .9, s * .5], [s * .4, s * .85], [0, s * .9]], mul(C(pick(['#5d3d26', '#6e4a2f', '#4d311e'])), rr(.9, 1.15)), 7, w => 1 + .2 * sin(w * 2 + p1)) }
  };
  return { Geo, mat, rnd, rr, pick, reseed, plant, vine, farPlant, scarecrow, pumpkin, cover, ORANGE, GREEN, C, mul };
}
