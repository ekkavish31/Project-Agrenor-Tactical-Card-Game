// Agrenor 3D town effects (17 Dec 2026): the motion and night light of the 3D assets in a three.js town scene.
// Reads each model's site.json "fx" markers (written by the builders, tools/buildings/fx_markers.py) and adds, for every
// placed building / prop of the layout:
//   smoke   puffs rising from chimneys and drifting with the wind          fire   flames + sparks (forge, oven, brazier)
//   glow    lamp halo + a warm pool of light on the ground at night         fall   light running down the fountain streams
//   ripple  rings where the water lands + sparkles on the water             cloth  banners wave / hanging signs swing
// plus night: the atlas glow map (windows, lamp glass) brightens. Everything moves in the GPU: smoke, fire, glow, water are
// one THREE.Points draw each (positions from time in the vertex shader), lamp pools one instanced draw, cloth one instanced
// draw per model that has cloth. Nothing is updated per particle on the CPU.
//
//   prepareCloth(THREE, MODELS)                 call BEFORE buildTown: cuts the cloth faces out of each model (they get their own mesh)
//   const fx = buildFX(THREE, S, L, MODELS)     after buildTown
//   fx.update(t, { ppu, night, wind })          every frame · ppu = screen px per metre (×pixel ratio) · night 0…1
//   fx.setNight(S-side lights)                  the page dims its own sun / sky; fx.night(k) returns the colours to use
// Site (x, y, z) → model local (x, z, −y) (GLB: z already in metres) → turned by the placement's rot, moved to (x, z).

const RAD = a => a;
function place(b, x, y, z) {   // site point → world, for placement b {x, z, rot, s}
  const X = x, Z = -y, c = Math.cos(b.rot || b.a || 0), s = Math.sin(b.rot || b.a || 0), k = b.s || 1;
  return [b.x + (X * c + Z * s) * k, z * k, b.z + (-X * s + Z * c) * k];
}
function dirOf(b, vx, vy) { const X = vx, Z = -vy, c = Math.cos(b.rot || 0), s = Math.sin(b.rot || 0); return [X * c + Z * s, -X * s + Z * c] }

// ---- cloth: faces [f0, f1) of a model's single mesh become their own geometry with "how far below the top" per vertex
export function prepareCloth(THREE, MODELS) {
  for (const n of Object.keys(MODELS)) {
    const sc = MODELS[n], site = sc.userData.site, cl = (site?.fx || []).filter(o => o.type === 'cloth' && o.faces);
    if (!cl.length || sc.userData.cloth) continue;
    let mesh = null; sc.traverse(o => { if (o.isMesh && !mesh) mesh = o });
    const g = mesh?.geometry; if (!g?.index) continue;
    const idx = g.index.array, triN = idx.length / 3; if (cl.some(o => o.faces[1] > triN)) continue;   // markers from another build: skip
    const cut = new Uint8Array(triN); const parts = [];
    for (const o of cl) { for (let f = o.faces[0]; f < o.faces[1]; f++) cut[f] = 1; parts.push(o) }
    // body keeps every other face
    const keep = []; for (let f = 0; f < triN; f++) if (!cut[f]) keep.push(idx[3 * f], idx[3 * f + 1], idx[3 * f + 2]);
    // cloth geometry: copy the used vertices, tag each with its hang (m below the top), the wave direction and swing flag
    const map = new Map(), att = g.attributes, names = Object.keys(att), out = Object.fromEntries(names.map(k => [k, []]));
    const hang = [], wdir = [], swing = [], cidx = [];
    for (const o of parts) {
      const top = o.z, vs = new Set();
      for (let f = o.faces[0]; f < o.faces[1]; f++) for (let j = 0; j < 3; j++) vs.add(idx[3 * f + j]);
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; const P = att.position;
      for (const v of vs) { x0 = Math.min(x0, P.getX(v)); x1 = Math.max(x1, P.getX(v)); z0 = Math.min(z0, P.getZ(v)); z1 = Math.max(z1, P.getZ(v)) }
      const thinX = (x1 - x0) < (z1 - z0), d = thinX ? [1, 0, 0] : [0, 0, 1];   // waves across its thin side
      const local = new Map();
      for (const v of vs) {
        const k = map.size; local.set(v, k); map.set(v + ':' + o.faces[0], k);
        for (const a of names) { const A = att[a]; for (let c = 0; c < A.itemSize; c++) out[a].push(A.array[v * A.itemSize + c]) }
        hang.push(Math.max(0, top - P.getY(v))); wdir.push(...d); swing.push(o.swing ? 1 : 0);
      }
      for (let f = o.faces[0]; f < o.faces[1]; f++) for (let j = 0; j < 3; j++) cidx.push(local.get(idx[3 * f + j]));
    }
    const cg = new THREE.BufferGeometry();
    for (const a of names) { const A = att[a]; cg.setAttribute(a, new THREE.BufferAttribute(new A.array.constructor(out[a]), A.itemSize, A.normalized)) }
    cg.setAttribute('aHang', new THREE.Float32BufferAttribute(hang, 1));
    cg.setAttribute('aDir', new THREE.Float32BufferAttribute(wdir, 3));
    cg.setAttribute('aSwing', new THREE.Float32BufferAttribute(swing, 1));
    cg.setIndex(cidx);
    const ng = g.clone(); ng.setIndex(keep); mesh.geometry = ng;
    sc.userData.cloth = { geo: cg, mat: mesh.material, matrix: mesh.matrixWorld.clone() };
  }
}

// ---- shared shader bits
const POINT_VS_HEAD = `uniform float uT; uniform float uPx; uniform float uNight; uniform vec2 uWind;
attribute vec4 aSeed; varying float vA; varying float vK; varying vec3 vC;
float h1(float n){return fract(sin(n)*43758.5453);}`;

function pointsMat(THREE, vs, fs, opt = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uPx: { value: 30 }, uNight: { value: 0 }, uWind: { value: new THREE.Vector2(0.55, -0.2) } },
    vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false,
    blending: opt.add ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
}
function cloud(THREE, list, n, fill) {   // list of origins → n particles each: position = origin, aSeed = (phase, rnd, size, extra)
  const pos = new Float32Array(list.length * n * 3), sd = new Float32Array(list.length * n * 4);
  let i = 0;
  for (const o of list) for (let k = 0; k < n; k++, i++) { pos.set(o.p, i * 3); sd.set(fill(o, k, n), i * 4) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aSeed', new THREE.BufferAttribute(sd, 4));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
  return g;
}

export function buildFX(THREE, S, L, MODELS, opt = {}) {
  const smoke = [], fire = [], glow = [], falls = [], ripples = [], cloth = new Map();
  const tops = {}, topOf = m => tops[m] ??= new THREE.Box3().setFromObject(MODELS[m]).max.y;
  const each = (b, model) => {
    const sc = MODELS[model]; if (!sc) return;
    let fx = sc.userData.site?.fx;
    if (!fx?.some(o => o.type === 'glow') && (b.lamp || /lamp|lantern/.test(model)) && !/line/.test(model))   // a lamp model built without markers: light at its top
      fx = [...(fx || []), { type: 'glow', x: 0, y: 0, z: topOf(model) - 0.35, r: 0.5 }];
    if (!fx) return;
    let first = true;
    for (const o of fx) {
      const p = place(b, o.x, o.y, o.z), r = (o.r || 0.4) * (b.s || 1);
      if (o.type === 'smoke') smoke.push({ p, r });
      else if (o.type === 'fire') { fire.push({ p, r, first }); first = false }
      else if (o.type === 'glow') glow.push({ p, r });
      else if (o.type === 'fall') { const [dx, dz] = dirOf(b, o.v[0], o.v[1]); falls.push({ p, v: [dx, o.v[2], dz], g: o.g, z1: o.z1, w: o.w }) }
      else if (o.type === 'ripple') { for (const [hx, hy] of o.hits || []) ripples.push({ p: place(b, hx, hy, o.z), ring: 0 }); ripples.push({ p, ring: 1, r0: o.r0, r1: o.r1 }) }
    }
    if (sc.userData.cloth) (cloth.get(model) || cloth.set(model, []).get(model)).push(b);
  };
  for (const b of L.buildings) each(b, b.model);
  for (const b of L.props) each(b, b.model);
  if (!glow.length && L.lamps?.length) for (const l of L.lamps) glow.push({ p: [l.x, 3.35, l.z], r: 0.5 });   // placeholder lamps of the scene
  const mats = [], add = o => { S.add(o); mats.push(o.material); return o };

  // smoke: 9 puffs per chimney, each 6.5 s from the top up 4.5 m, drifting with the wind, growing and fading
  if (smoke.length) add(new THREE.Points(cloud(THREE, smoke, 9, (o, k, n) => [k / n, Math.random(), o.r, 0]), pointsMat(THREE,
    POINT_VS_HEAD + `void main(){ float a=fract(uT/6.5+aSeed.x+aSeed.y*.07); float e=a*a;
     vec3 p=position+vec3(uWind.x*e*2.6+sin(a*5.+aSeed.y*20.)*.18, a*4.5, uWind.y*e*2.6+cos(a*4.+aSeed.y*9.)*.18);
     vA=.62*smoothstep(0.,.1,a)*pow(1.-a,1.5)*(1.-.35*uNight); vK=aSeed.y;
     vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; gl_PointSize=aSeed.z*(2.+5.*a)*uPx; }`,
    `varying float vA; varying float vK; uniform float uNight;
     float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
     float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
     void main(){ vec2 q=gl_PointCoord*2.-1.; float d=length(q)+(n(q*2.5+vK*17.)-.5)*.5; float a=smoothstep(1.,.25,d)*vA; if(a<.01)discard;
      vec3 c=mix(vec3(.86,.84,.81),vec3(.42,.42,.5),uNight)*(.86+.2*(-q.x-q.y)*.3); gl_FragColor=vec4(c,a); }`)));

  // fire: 14 flame particles per fire (short life, rising, hot → red) + 6 sparks
  if (fire.length) add(new THREE.Points(cloud(THREE, fire, 20, (o, k) => [Math.random(), Math.random(), o.r * (opt.oneFire && o.first ? 1.8 : 1), k < 14 ? 0 : 1]), pointsMat(THREE,
    POINT_VS_HEAD + `void main(){ float spark=aSeed.w; float life=spark>.5?1.6:.75; float a=fract(uT/life+aSeed.x);
     float ang=aSeed.y*6.283; vec3 p=position+vec3(cos(ang)*aSeed.z*.45*(1.-a*.6), a*(spark>.5?2.2:aSeed.z*2.), sin(ang)*aSeed.z*.45*(1.-a*.6));
     if(spark>.5)p.xz+=vec2(sin(uT*3.+aSeed.y*30.),cos(uT*2.+aSeed.y*20.))*.25*a;
     vA=spark>.5?(1.-a):smoothstep(0.,.15,a)*(1.-a); vK=a; vC=vec3(spark);
     vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; gl_PointSize=(spark>.5?.09:aSeed.z*(1.3-a*.9))*uPx; }`,
    `varying float vA; varying float vK; varying vec3 vC;
     void main(){ vec2 q=gl_PointCoord*2.-1.; float d=length(q); float a=(vC.x>.5?smoothstep(1.,.0,d):smoothstep(1.,.2,d))*vA; if(a<.01)discard;
      vec3 c=mix(vec3(1.,.93,.6),vec3(1.,.5,.12),smoothstep(.1,.5,vK)); c=mix(c,vec3(.8,.18,.05),smoothstep(.55,1.,vK)); if(vC.x>.5)c=vec3(1.,.75,.35);
      gl_FragColor=vec4(c*a,a); }`, { add: true })));

  // lamp + fire halo in the air (stronger at night) · opt.oneFire: a pile with several flames throws the light of one, or people beside it vanish in the glare; its first flame stands higher than the logs
  const lit = opt.oneFire ? fire.filter(o => o.first) : fire;
  const halos = [...glow.map(o => ({ ...o, k: 1 })), ...lit.map(o => ({ p: [o.p[0], o.p[1] + o.r * .6, o.p[2]], r: o.r * (opt.oneFire ? 1.1 : 1.6), k: opt.oneFire ? .6 : 1.3 }))];
  if (halos.length) add(new THREE.Points(cloud(THREE, halos, 1, o => [Math.random(), Math.random(), o.r, o.k]), pointsMat(THREE,
    POINT_VS_HEAD + `void main(){ float fl=1.+.07*sin(uT*1.7+aSeed.y*40.)+.04*sin(uT*7.3+aSeed.y*13.);
     vA=(.18+.7*uNight)*fl*aSeed.w; vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; gl_PointSize=aSeed.z*(3.+9.*uNight)*fl*uPx; }`,
    `varying float vA; void main(){ vec2 q=gl_PointCoord*2.-1.; float r=dot(q,q); float a=(exp(-r*5.)*.55+exp(-r*40.)*.6)*vA; if(a<.004)discard;
      vec3 c=mix(vec3(1.,.82,.5),vec3(1.,.52,.2),smoothstep(0.,.5,r)); gl_FragColor=vec4(c*a,a); }`, { add: true })));

  // lamp pools on the ground: soft gold → amber, only at night (one instanced quad per lamp / fire)
  const pools = [...glow, ...lit].map(o => ({ x: o.p[0], z: o.p[2], r: Math.max(4.5, Math.min(9, 2.5 + o.p[1] * 1.5)) * (o.r > .55 ? 1.3 : 1) }));
  let poolMat = null;
  if (pools.length) {
    poolMat = new THREE.ShaderMaterial({ uniforms: { uNight: { value: 0 }, uT: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `varying vec2 vU; varying float vS; uniform float uT; void main(){ vU=uv*2.-1.; vS=instanceMatrix[3].x*.37+instanceMatrix[3].z*.71; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }`,
      fragmentShader: `varying vec2 vU; varying float vS; uniform float uNight; uniform float uT; void main(){ float r=dot(vU,vU); if(r>1.)discard;
        float fl=.94+.06*sin(uT*1.9+vS*9.); float a=(exp(-r*2.2)*.85+exp(-r*12.)*.25)*(1.-r)*uNight*fl*${(opt.poolGain ?? 1).toFixed(2)};
        vec3 c=mix(vec3(1.,.7,.36),vec3(1.,.42,.12),smoothstep(0.,.7,r)); gl_FragColor=vec4(c*a,a); }` });
    const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), poolMat, pools.length), M4 = new THREE.Matrix4();
    pools.forEach((o, i) => m.setMatrixAt(i, M4.makeScale(o.r, 1, o.r).setPosition(o.x, opt.poolY ?? 0.06, o.z)));
    m.frustumCulled = false; m.renderOrder = 2; S.add(m); mats.push(poolMat);
  }

  // falling water: 12 beads of light sliding down each stream's parabola + splash drops where it lands
  if (falls.length) add(new THREE.Points(cloud(THREE, falls, 16, (o, k) => [k / 16, Math.random(), k < 12 ? 0 : 1, 0]), (() => {
    const m = pointsMat(THREE, POINT_VS_HEAD + `attribute vec3 aV; attribute vec3 aG;
     void main(){ float T=(aV.y+sqrt(aV.y*aV.y+4.*aG.x*max(position.y-aG.y,.01)))/(2.*aG.x); vec3 p;
      if(aSeed.z<.5){ float a=fract(uT*.9+aSeed.x); float f=a*a*.35+a*.65; float t=T*f; p=position+vec3(aV.x*t, aV.y*t-aG.x*t*t, aV.z*t); vA=.55*sin(3.1416*a)+.2; gl_PointSize=aG.z*.55*uPx; }
      else { float a=fract(uT/.7+aSeed.y); float ang=aSeed.y*40.; vec3 e=position+vec3(aV.x*T, aV.y*T-aG.x*T*T, aV.z*T);
       p=e+vec3(cos(ang)*a*.35, sin(3.1416*a)*.3, sin(ang)*a*.35); vA=.8*(1.-a); gl_PointSize=.08*uPx; }
      vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; }`,
      `varying float vA; void main(){ vec2 q=gl_PointCoord*2.-1.; float a=smoothstep(1.,.2,length(q))*vA; if(a<.01)discard; gl_FragColor=vec4(vec3(.92,.99,1.)*a,a); }`, { add: true });
    return m })()));
  if (falls.length) {   // per-stream data beside the shared particle attributes
    const g = S.children[S.children.length - 1].geometry, n = 16, V = new Float32Array(falls.length * n * 3), G = new Float32Array(falls.length * n * 3);
    falls.forEach((o, i) => { for (let k = 0; k < n; k++) { V.set(o.v, (i * n + k) * 3); G.set([o.g || 4.4, o.z1 ?? 0, o.w || .2], (i * n + k) * 3) } });
    g.setAttribute('aV', new THREE.BufferAttribute(V, 3)); g.setAttribute('aG', new THREE.BufferAttribute(G, 3));
  }

  // water surface: 3 rings out of every landing point + 24 sparkles twinkling over each pool ring
  if (ripples.length) add(new THREE.Points(cloud(THREE, ripples, 24, (o, k) => [k / 24, Math.random(), o.ring, o.ring ? (o.r0 || 0) + ((o.r1 || 1) - (o.r0 || 0)) * Math.sqrt(Math.random()) : 0]), pointsMat(THREE,
    POINT_VS_HEAD + `void main(){ vec3 p=position; float a;
     if(aSeed.z<.5){ if(aSeed.x>.12){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=0.;return;} a=fract(uT/1.8+aSeed.x*8.); vK=a; vA=.6*(1.-a); gl_PointSize=(.3+1.3*a)*uPx; }
     else { float ang=aSeed.y*6.283; p+=vec3(cos(ang)*aSeed.w,.02,sin(ang)*aSeed.w); float tw=pow(max(0.,sin(uT*(1.6+aSeed.y)+aSeed.y*40.)),12.); vK=-1.; vA=tw; gl_PointSize=.32*uPx*(.6+tw); }
     vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; }`,
    `varying float vA; varying float vK; void main(){ vec2 q=gl_PointCoord*2.-1.; float a;
     if(vK>=0.){ q.y*=2.; float r=length(q); a=exp(-pow((r-.8)/.08,2.))*vA; if(abs(q.y)>1.)a=0.; }
     else { a=(max(0.,1.-abs(q.x)*9.)*max(0.,1.-abs(q.y))+max(0.,1.-abs(q.y)*9.)*max(0.,1.-abs(q.x))+exp(-dot(q,q)*30.))*vA; }
     if(a<.01)discard; gl_FragColor=vec4(vec3(.95,1.,1.)*a,a); }`, { add: true })));

  // cloth: the cut-out faces, instanced per model, waved (or swung) in the vertex shader of a copy of the model material
  const clothU = { uT: { value: 0 }, uWindK: { value: 1 } };
  for (const [model, list] of cloth) {
    const C = MODELS[model].userData.cloth, mat = C.mat.clone();
    mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, clothU);
      sh.vertexShader = 'uniform float uT; uniform float uWindK; attribute float aHang; attribute vec3 aDir; attribute float aSwing;\n' + sh.vertexShader.replace('#include <begin_vertex>',
        `#include <begin_vertex>
         float ph=instanceMatrix[3].x*.9+instanceMatrix[3].z*1.3;
         float w=aSwing>.5? aHang*(.09*sin(uT*1.4+ph)+.03*sin(uT*3.1+ph*2.)) : aHang*.11*uWindK*sin(uT*2.3-aHang*2.6+ph)+aHang*aHang*.03*sin(uT*3.7+ph);
         transformed+=aDir*w;`);
    };
    const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), SC = new THREE.Vector3(), E = new THREE.Euler();
    const im = new THREE.InstancedMesh(C.geo, mat, list.length);
    list.forEach((b, i) => im.setMatrixAt(i, M4.compose(V.set(b.x, 0, b.z), Q.setFromEuler(E.set(0, b.rot || 0, 0)), SC.set(1, 1, 1)).multiply(C.matrix)));
    im.castShadow = im.receiveShadow = true; im.computeBoundingSphere(); S.add(im);
  }

  // night: the shared atlas materials' glow map (windows, lamp glass) brightens
  const glowMats = new Set(); S.traverse(o => { if (o.isMesh && o.material?.emissiveMap) glowMats.add(o.material) });
  for (const m of glowMats) m.userData.emi0 ??= m.emissiveIntensity;

  return {
    counts: { smoke: smoke.length, fire: fire.length, glow: glow.length, falls: falls.length, ripples: ripples.length, cloth: [...cloth.values()].reduce((a, l) => a + l.length, 0) },
    update(t, o = {}) {
      const night = o.night || 0;
      for (const m of mats) { const u = m.uniforms; if (!u) continue; u.uT.value = t; if (u.uNight) u.uNight.value = night; if (u.uPx) u.uPx.value = o.ppu || 30; if (u.uWind && o.wind) u.uWind.value.set(o.wind[0], o.wind[1]) }
      clothU.uT.value = t;
      for (const m of glowMats) m.emissiveIntensity = m.userData.emi0 * (1 + 1.2 * night);
    },
  };
}
