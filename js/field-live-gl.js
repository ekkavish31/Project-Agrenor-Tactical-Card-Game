/* The battle place drawn live for the camera of js/field-live.js (built by js/field-r19.js: same ground, stones, models and light as the photographs).
     scene()     draws the place when the camera moved → picture() for the bottom of the 2D canvas
     cover()     only what stands above its own cell's floor (stones, cliffs, trees): laid over the grid and the coloured cells
     fronts(list) for each fighter only what stands between the camera and that fighter, thinned out round the body
   The place never moves, so a still camera costs nothing but copying pictures.
   Look: R20 (user, 23 Dec 2026) — soft focus by true distance, but the whole field stays sharp because the player has to read it. */
import { impact } from './field-live-hit.js?v=v98.1738';
import { makeQuality } from './town3d/quality.js';
import { farModels } from './town3d/far-models.js?v=v98.1729';
import { gpuClock } from './town3d/gpu-clock.js';
import { nature, shiftOf } from './field-live-air.js?v=v98.1738';
import { lowSide } from './field-live-low.js?v=v98.1748';
import { skyOf, SIDE } from './field-grand.js?v=v98.1822';
export function live(X) {
  const { THREE, S, root, land, things, RR, LIGHT, T, CELL, LV, R, EDGE, OUT, H, floorAt, inside, isWet, MODELS, PR, TREES, NIGHT, OUTER, KEEP } = X, SKY = T.grand ? skyOf(THREE, T) : null, HOUSE = T.grand === 'house', L = window.FieldLive;
  const cam = new THREE.PerspectiveCamera(30, 1, .5, 260), M = new THREE.Matrix4(); cam.matrixAutoUpdate = false;
  root.rotation.y = 0; const ALIVE = !!window.Weather?.on && (T.light !== 'mine' || !!T.grand), wood = []; const CD = { value: SIDE.value = new THREE.Vector2(.7, .7) }, FAR = { value: 0 };
  RR.shadowMap.autoUpdate = false; RR.shadowMap.needsUpdate = true; RR.autoClear = false;

  /* the land goes on to where the haze closes it */
  { const mat = land.children.find(o => o.userData.ids && o.isMesh).material, A = (R + OUT + .5) * CELL, far = 120, st = [A - .6, A + 1.5, A + 4, A + 8, A + 14, A + 24, A + 42, far], p = [], n = [], ix = [], seg = 96;
    const sq = a => { const x = Math.cos(a), z = Math.sin(a), m = Math.max(Math.abs(x), Math.abs(z)); return [x / m, z / m] };
    st.forEach((d, j) => { for (let i = 0; i <= seg; i++) { const [x, z] = sq((i + .5) / seg * Math.PI * 2), y = j === 0 ? -.12 : j < 2 ? 0 : Math.sin(x * d * .11 + 1) * Math.cos(z * d * .09) * Math.min(1.6, (d - A) * .06); const X1 = x * d, Z1 = z * d; p.push(X1, OUTER ? OUTER(X1, Z1, y, Math.max(Math.abs(X1), Math.abs(Z1)) - EDGE) : y, Z1); n.push(0, 1, 0) } });
    for (let j = 0; j < st.length - 1; j++) for (let i = 0; i < seg; i++) { const a = j * (seg + 1) + i, b = a + seg + 1; ix.push(a, a + 1, b, b, a + 1, b + 1) }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setIndex(ix); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.frustumCulled = false; root.add(m) }

  /* what stands outside the field thins out while it is on the camera's side: nothing tall ever comes between the player and the fight */
  const faded = new Map();
  function fade(m) {
    if (faded.has(m)) return faded.get(m); const q = m.clone(); q.onBeforeCompile = m.onBeforeCompile; q.customProgramCacheKey = m.customProgramCacheKey; const prior = q.onBeforeCompile.bind(q), key = q.customProgramCacheKey();
    q.onBeforeCompile = (sh, r) => { prior(sh, r); sh.uniforms.camSide = CD;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vFoot;').replace('#include <begin_vertex>', `#include <begin_vertex>
        {vec4 o=vec4(0.,0.,0.,1.);
        #ifdef USE_INSTANCING
         o=instanceMatrix*o;
        #endif
        vFoot=(modelMatrix*o).xz;}`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vFoot;uniform vec2 camSide;').replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        if(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))<smoothstep(${(EDGE * (SKY ? .620 : .25)).toFixed(2)},${(EDGE * (SKY ? .627 : .72)).toFixed(2)},dot(vFoot,camSide)))discard;`) };
    q.customProgramCacheKey = () => key + '|camside'; q.userData = m.userData; faded.set(m, q); return q }
  for (const t of things) { t.o.visible = true; if (t.far) t.o.traverse(o => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map(fade) : fade(o.material) }) }

  const LOW = lowSide(X);   // v98.1741 · the walls on the camera's side are kerbs

  /* a wood round the field, so that the low view does not look out on an empty plain */
  const set = TREES[T.far]; if (set?.length) { const { rr, reseed, pick } = PR; reseed(707); const at = new Map(), all = [];
    for (let k = 0; k < 900 && all.length < 120; k++) { const a = rr(0, Math.PI * 2), d = EDGE + 8 + Math.pow(rr(0, 1), 1.5) * 46, x = Math.cos(a) * d * 1.15, z = Math.sin(a) * d * 1.15; if (Math.max(Math.abs(x), Math.abs(z)) < EDGE + 7.5 || all.some(q => Math.hypot(q[0] - x, q[1] - z) < 3.4)) continue; const cu = Math.round(x / CELL), cv = Math.round(z / CELL); if (T.path?.(cu, cv) || KEEP && !KEEP(x, z, Math.max(Math.abs(x), Math.abs(z)) - EDGE)) continue; all.push([x, z]); const [m, s] = pick(set); wood.push({ x, z, y: 0, s, model: m }); (at.get(m) || at.set(m, []).get(m)).push([x, z, s * rr(.8, 1.2), rr(0, 6.3)]) }
    // v98.1719 · in eighths of the ring, near and far apart: what lies behind the camera is not drawn, and what is far gets the lighter model (was all 120 trees in full, 1.4 million triangles, wherever one looked)
    const parts = []; for (const [name, list] of at) { const by = new Map(); for (const q of list) { const k = Math.floor((Math.atan2(q[1], q[0]) / Math.PI + 1) * 4) % 8 + (Math.hypot(q[0], q[1]) > EDGE + 22 ? 8 : 0); (by.get(k) || by.set(k, []).get(k)).push(q) } for (const l of by.values()) parts.push([name, l]) }
    for (const [name, list] of parts) MODELS[name].traverse(o => { if (!o.isMesh) return; o.updateWorldMatrix(true, false); const inv = new THREE.Matrix4().copy(MODELS[name].matrixWorld).invert().multiply(o.matrixWorld), I = new THREE.InstancedMesh(o.geometry, fade(o.material), list.length); list.forEach(([x, z, s, r], i) => I.setMatrixAt(i, M.makeRotationY(r).scale(new THREE.Vector3(s, s, s)).setPosition(x, OUTER ? OUTER(x, z, 0, Math.max(Math.abs(x), Math.abs(z)) - EDGE) - .05 : -.05, z).clone().multiply(inv))); I.castShadow = false; I.receiveShadow = false; I.computeBoundingSphere(); I.boundingSphere.radius += 2; root.add(I) }) }

  /* ---------- pictures ---------- */
  const rt = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, samples: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); rt.depthTexture = new THREE.DepthTexture(16, 16, THREE.UnsignedIntType);
  const [fin, lit] = [0, 1].map(() => new THREE.WebGLRenderTarget(16, 16, { depthBuffer: false, colorSpace: THREE.NoColorSpace }));   // the finished picture · the same with the light of a spell on it
  const lvl = (() => { const n = 2 * R + 3, d = new Float32Array(n * n * 4); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const u = i - R - 1, v = j - R - 1; d.set([floorAt(u, v)[0], (inside(u, v) ? 1 : 0) + (isWet(X.at(u, v)) ? inside(u, v) ? 1 : .25 : 0), floorAt(u, v)[1], floorAt(u, v)[2]], (j * n + i) * 4) } const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return { t, n } })();
  const haze = new THREE.Color(NIGHT ? T.beyond : T.haze || '#9b9a72').convertLinearToSRGB(), u = { src: { value: rt.texture }, dep: { value: rt.depthTexture }, fin: { value: fin.texture }, px: { value: new THREE.Vector2() }, nf: { value: new THREE.Vector2(cam.near, cam.far) }, ppm: { value: 60 }, foc: { value: 0 }, field: { value: 14 }, fdist: { value: 20 }, soft: { value: 1 }, warm: { value: LIGHT.warm }, gain: { value: LIGHT.gain }, haze: { value: haze }, taps: { value: 44 }, inv: { value: new THREE.Matrix4() }, eye: { value: new THREE.Vector3() }, fwd: { value: new THREE.Vector3() }, lvl: { value: lvl.t }, at: { value: new THREE.Vector4() }, box: { value: new THREE.Vector4() }, side: CD, mid: { value: new THREE.Vector3() }, pv: { value: new THREE.Matrix4() }, aT: { value: 0 }, aW: { value: 0 }, aWind: { value: new THREE.Vector2(1, 0) }, mask: { value: null }, sway: { value: 0 }, ...SKY?.uniforms };
  const HEAD = `varying vec2 v;uniform sampler2D src,dep,fin,lvl;uniform vec2 px,nf,side;uniform int taps;uniform float ppm,foc,field,fdist,soft,warm,gain;uniform vec3 haze,eye,fwd,mid;uniform mat4 inv;uniform vec4 at,box;
    float d(vec2 q){float r=texture2D(dep,q).r;return nf.x*nf.y/(nf.y-(nf.y-nf.x)*r);}
    vec3 place(vec2 q){vec4 a=inv*vec4(q*2.-1.,1.,1.);vec3 r=a.xyz/a.w-eye;return eye+r*(d(q)/dot(r,fwd));}`, WAVE = 'uniform mat4 pv;uniform float aT,aW;uniform vec2 aWind;' + shiftOf(ALIVE);
  const quad = (frag, blend) => { const s = new THREE.Scene(), m = new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, transparent: !!blend, blending: THREE.NoBlending, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: HEAD + frag }); const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; s.add(q); return s }, PC = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  if (SKY) S.background = new THREE.Color(T.light === 'day' ? '#9fb0b4' : '#201c30');   // the rims of what stands before the sky are mixed with this, never with black
  const photo = quad((SKY?.glsl || '') + `
    vec3 aces(vec3 c){c*=1.18/.6;mat3 A=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);c=A*c;vec3 a=c*(c+.0245786)-.000090537,b=c*(.983729*c+.4329510)+.238081;return clamp(B*(a/b),0.,1.);}
    float coc(float z){return (.42*(1.-exp(-max(z-foc-field,0.)*.07))+.34*smoothstep(field*.72,field*1.5,foc-z))*ppm*soft;}
    vec3 pick(vec2 q,float l){vec3 s=textureLod(src,q,l).rgb;return vec3(s.r>=0.?min(s.r,5.):0.,s.g>=0.?min(s.g,5.):0.,s.b>=0.?min(s.b,5.):0.);}
    void main(){float z=d(v);vec2 v0=v;${SKY ? 'if(z>nf.y*.9&&place(v).y<eye.y-1.){float m=0.,k0=0.;vec2 q0=v;for(int i=0;i<12;i++){float a=float(i)*2.4,t=1.+float(i)*.35;vec2 q=v+vec2(cos(a),sin(a))*t*px;float k=d(q);if(k<nf.y*.8){if(m<.5){q0=q;k0=k;}m+=1.;}}if(m>7.5){v0=q0;z=k0;}}' : ''}float me=coc(z),turn=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),top=.42*ppm*soft;vec3 c=pick(v0,0.);
      if(top>1.){float n=1./max(1.,me*me*.02);vec3 sum=c*n;for(int i=0;i<taps;i++){float a=float(i)*2.39996+turn,t=sqrt((float(i)+.5)/float(taps))*top;vec2 q=v+vec2(cos(a),sin(a))*t*px;float zq=d(q),k=coc(zq);if(zq>z)k=min(k,me*1.4);float w=smoothstep(t-1.5,t+.5,k);if(w<=0.)continue;w*=44./float(taps)/max(1.,k*k*.02);sum+=pick(q,log2(max(1.,k*.3)))*w;n+=w;}c=sum/n;}
      float dx=clamp((d(v+vec2(px.x,0.))-d(v-vec2(px.x,0.)))*.5,-.12,.12),dy=clamp((d(v+vec2(0.,px.y))-d(v-vec2(0.,px.y)))*.5,-.12,.12),occ=0.,wide=0.,pm=ppm*fdist/z;
      for(int j=0;j<20;j++){float a=float(j)*2.39996,t=sqrt((float(j)+.5)/20.);vec2 o=vec2(cos(a),sin(a)),p=o*(1.5+pm*.16*t),w=o*(4.+pm*.36*t);float s=z+dx*p.x+dy*p.y-d(v+p*px),q=z+dx*w.x+dy*w.y-d(v+w*px);occ+=smoothstep(.02,.16,s)*(1.-smoothstep(.6,1.5,s));wide+=smoothstep(.1,.8,q)*(1.-smoothstep(2.2,4.5,q));}
      float far=1.-smoothstep(1.,6.,me);c*=mix(vec3(1.),vec3(.50,.39,.34),clamp(occ/9.,0.,1.)*.62*far);c*=mix(vec3(1.),vec3(.55,.47,.48),clamp(wide/11.,0.,1.)*.5*far);
      c=aces(c*gain);c=mix(c*12.92,1.055*pow(max(c,vec3(.0031308)),vec3(1./2.4))-.055,step(.0031308,c));float l=dot(c,vec3(.2126,.7152,.0722));c*=mix(vec3(1.),mix(vec3(.97,.98,1.05),vec3(1.06,1.01,.92),smoothstep(.12,.72,l)),warm);
      c=mix(vec3(l),c,1.03);c=mix(c,sqrt(max(c,0.)),.05)*.97+vec3(.016,.013,.011);
      vec3 w=place(v0);float out1=${HOUSE ? 'max(abs(w.x)-9.3,abs(w.z)-6.1)' : `max(abs(w.x),abs(w.z))-${EDGE.toFixed(2)}`};${SKY ? 'c=air(c,w,eye,out1,z);if(z<nf.y*.9){float open=0.;for(int i=0;i<8;i++){float a=float(i)*.7854;open+=step(nf.y*.96,d(v+vec2(cos(a),sin(a))*1.1*px));}if(open>.5)c=mix(c,sky(normalize(w-eye)),smoothstep(0.,6.,open)*.8);}' : 'c=mix(c,haze,smoothstep(9.,62.,out1)*.94);'}gl_FragColor=vec4(clamp(c,0.,1.),1.);}`);
  /* above the floor of its own cell (or outside the field) */
  const cover = quad(WAVE + `void main(){vec3 w=place(shift(v));vec2 c=floor(w.xz/${CELL}+.5);vec4 q=texture2D(lvl,(c+${(R + 1).toFixed(1)}+.5)/${lvl.n.toFixed(1)});float a=q.g>.5?smoothstep(.10,.19,abs(w.y-q.r-dot(q.ba,w.xz-c*${CELL}))):0.;if(a<.01)discard;gl_FragColor=vec4(texture2D(fin,v).rgb*a,a);}`, 1);
  /* at = foot of the fighter (xyz) + height of the body · box = its rectangle in the big picture */
  const front = quad(WAVE + `void main(){vec2 q=box.xy+v*box.zw;vec3 w=place(shift(q));float a=step(.34,dot(w.xz-at.xz,side))*smoothstep(.10,.20,w.y-at.y);if(a<.01)discard;vec2 body=(v-vec2(.5,1.))*at.w+vec2(.5,1.);
      vec2 e=(body-vec2(.5,.52))*vec2(2.3,2.05),fc=floor(w.xz/${CELL}+.5);vec4 fl=texture2D(lvl,(fc+${(R + 1).toFixed(1)}+.5)/${lvl.n.toFixed(1)});a*=1.-(1.-smoothstep(.10,.19,abs(w.y-fl.r-dot(fl.ba,w.xz-fc*${CELL}))))*smoothstep(.55,.95,length(e));   // bare ground only right over the body, or the patch shows its edge\n      float fade=mix(.30,1.,smoothstep(.45,1.05,length(e)));
      a*=at.w>1.?mix(1.,fade,smoothstep(.14,.40,body.y)):fade;gl_FragColor=vec4(texture2D(fin,q).rgb*a,a);}`, 1);

  const mk = () => document.createElement('canvas'), pic = mk(), cov = mk(); let w = 0, h = 0, ver = -1, pr = 1;
  const show = (s, target = null) => { RR.setRenderTarget(target); RR.setScissorTest(false); if (!target) RR.setViewport(0, 0, w, h); RR.clear(); RR.render(s, PC) };
  const copy = to => { if (to.width !== w || to.height !== h) { to.width = w; to.height = h } const g = to.getContext('2d'); g.clearRect(0, 0, w, h); g.drawImage(RR.domElement, 0, 0) };
  const IM = window.FieldImpact = impact({ THREE, RR, L, u, quad, show, cam, floorAt, CELL, LV, R, size: () => [w, h], rock: T.rock });
  /* v98.1665 · while the camera moves the whole place is drawn anew in every frame (4.7 million triangles, blur over the whole screen). The eye cannot see fine detail in a picture that slides, so
     a moving place is drawn into its own smaller targets (half the dots, fewer blur samples) and laid on the same canvas; as soon as the camera rests it is drawn once in full.
     Not at the fixed "high" quality, and not while a spell burns on the stones (js/field-live-hit.js counts in the dots of the full picture). */
  const LIGHT_DOTS = .5, REST = 90; let small = null, light = false, movedAt = -1e9, spots = null, laid = 0;
  const smaller = () => small ||= { rt: Object.assign(rt.clone(), { samples: 2, depthTexture: new THREE.DepthTexture(16, 16, THREE.UnsignedIntType) }), fin: fin.clone() };
  const slide = () => { const now = [[.5, .5], [.5 - R, .5], [.5, .5 + R]].map(([a, b]) => L.px(a, b)), d = spots ? Math.max(...now.map((p, i) => Math.hypot(p.x - spots[i].x, p.y - spots[i].y))) : 0; spots = now; return d };   // CSS px the picture went since the last drawing
  let shown = fin;   // the finished picture in use
  /* v98.1679 · the wind, the water and the weather over the finished picture (js/field-live-air.js) */
  const NAT = ALIVE ? nature({ men: () => IM.crowd(), THREE, RR, S, root, L, T, u, show, cam, sizes: () => [w, h], things, extra: wood, floorAt, inside, isWet: (a, b) => isWet(X.at(a, b)), CELL, WET: X.WET * LV, R, EDGE, NIGHT,
    quad: frag => quad(WAVE + frag) }) : null;
  function pieces() { laid++; u.fin.value = shown.texture; if (IM.on) { show(IM.surf, lit); u.fin.value = lit.texture } NAT?.life(performance.now(), !light, QT.index >= 3 ? .5 : 1); show(blit); copy(pic); show(cover); copy(cov) }
  /* v98.1656 · a computer that cannot keep up gets fewer dots of the place, then fewer blur samples (js/town3d/quality.js); fighters, cards and words stay as sharp as before.
     pace(t) is called in every animation frame, also those that draw nothing. Test browsers draw in software and are never judged */
  const QT = makeQuality(() => { ver = -1 }, { last: 'projectA.quality3dFight2' }), easy = { n: 0, at: 0, from: 0 }; let smooth = 4;
  let kept = null;
  /* v98.1719 · a fight drew 3.7 million triangles for 0.7 million dots, everything in full: now the lighter models of the town (js/town3d/far-models.js), each by its own distance from the camera.
     The blur outside the field counts (photo: .42 m wide at most, from the far corner of the field on); the shadows were drawn once from the full models and stay */
  const LOD = new URLSearchParams(location.search).get('far') === '0' ? null : farModels(THREE, S, { meshes: true }), K = gpuClock(RR.getContext());
  LOD?.start(new THREE.Vector3().fromArray(L.basis?.pos || [0, 14, 20]));
  const api = {
    stats: {}, quality: QT, LOD, clock: K,
    pace(t) { easy.n++; if (t - easy.at < 500) return; const fps = easy.n * 1000 / (t - easy.at), gap = t - easy.at > 1500; easy.n = 0; easy.at = t; api.stats.fps = fps;
      if (gap || document.hidden) easy.from = t; if (navigator.webdriver || gap || t - easy.from < 6000) QT.rest(); else QT.tick(fps) },
    scene() {
      const B = L.basis, dpr = window.devicePixelRatio || 1; pr = Math.min(dpr, Math.sqrt(Math.min(3.4e6, QT.step.px) / (B.W * B.H))); const nw = Math.round(B.W * pr), nh = Math.round(B.H * pr); const now = performance.now();
      if (ver === L.ver && nw === w && nh === h) { if (!light) { if (!IM.tick() && !NAT?.due(now, QT.index)) return false; pieces(); return true } if (now - movedAt < REST && !IM.on) { if (NAT?.due(now, QT.index)) { pieces(); return true } return false } }
      const q = QT.step; u.taps.value = Math.round(q.taps * .55); if (smooth !== q.samples) { rt.samples = smooth = q.samples; rt.dispose() }
      const ver0 = ver; ver = L.ver; if (nw !== w || nh !== h) { w = nw; h = nh; spots = null; rt.setSize(w, h); fin.setSize(w, h); lit.setSize(w, h); RR.setSize(w, h, false); u.px.value.set(1 / w, 1 / h) }
      cam.fov = B.fov * 180 / Math.PI; cam.aspect = B.W / B.H; cam.setViewOffset(B.W, B.H, -B.ox, -B.oy, B.W, B.H);
      cam.matrix.set(B.right[0], B.up[0], -B.fwd[0], B.pos[0], 0, B.up[1], -B.fwd[1], B.pos[1], B.right[2], B.up[2], -B.fwd[2], B.pos[2], 0, 0, 0, 1); cam.matrix.decompose(cam.position, cam.quaternion, cam.scale); cam.updateMatrixWorld(true);
      CD.value.set(B.near[0], B.near[1]).multiplyScalar(Math.min(1, Math.max(0, (80 - B.el * 57.3) / 12))); if (B.el > 1.35) CD.value.multiplyScalar(.0);
      LOW.turn(B.near, B.el * 57.3);
      u.inv.value.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse); u.pv.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); u.eye.value.fromArray(B.pos); u.fwd.value.fromArray(B.fwd); u.ppm.value = B.f / B.D * pr; u.fdist.value = B.D;
      /* the field's middle is the focus: from there to its far corner everything is sharp */
      u.foc.value = -(B.pos[0] * B.fwd[0] + B.pos[1] * B.fwd[1] + B.pos[2] * B.fwd[2]); u.field.value = EDGE * 1.05 * Math.cos(B.el) + 1; u.soft.value = Math.min(1, Math.max(0, (60 - B.el * 57.3) / 20)) * (SKY ? .42 : 1);
      const went = ver0 === L.ver ? 0 : slide(); if (went > .6) movedAt = now;
      light = went > (light ? .6 : 2) && QT.mode !== 'high' && !IM.on; let to = rt; shown = fin;
      if (light) { const k = Math.sqrt(LIGHT_DOTS), a = Math.max(1, Math.round(w * k)), b = Math.max(1, Math.round(h * k)); to = smaller().rt; shown = small.fin; if (to.width !== a || to.height !== b) { to.setSize(a, b); shown.setSize(a, b) } u.px.value.set(1 / a, 1 / b); u.ppm.value *= k; u.taps.value = Math.round(u.taps.value * .6) }
      u.src.value = to.texture; u.dep.value = to.depthTexture; api.stats.light = light;
      LOD?.update(cam, u.foc.value, q.far, { tol: q.tol, ppm: u.ppm.value * u.fdist.value / Math.max(1, u.foc.value), blur: [.42 * u.soft.value, u.field.value, .07], least: 0 });
      if (LOW.fresh && !light) { LOW.fresh = false; RR.shadowMap.needsUpdate = true }
      const t0 = performance.now(); K.go('scene'); RR.setRenderTarget(to); RR.setScissorTest(false); RR.clear(); RR.render(S, cam); api.stats.calls = RR.info.render.calls; api.stats.tris = RR.info.render.triangles;
      K.go('lens'); show(photo, shown); u.px.value.set(1 / w, 1 / h); if (light) NAT?.moved(); else NAT?.mask(); IM.tick(); K.go('people'); pieces(); K.go(null); CD.value.set(B.near[0], B.near[1]); api.stats.ms = performance.now() - t0; return true;
    },
    NAT, air: () => NAT?.air() || null, overcast: () => NAT?.over || 0,
    picture: () => pic, cover: () => cov, pr: () => pr,
    /* list: { x, y, w, h (css px on the screen), foot: [x, y, z] } → where each piece lies in RR.domElement */
    fronts(list) {
      // v98.1665 · nobody moved, the camera rests, no spell on the stones and none cut by the ground (IM.drawn): the pieces are still on the canvas from the last frame
      const same = laid + '|' + IM.drawn + '|' + L.ver + '|' + list.map(q => [q.x, q.y, q.w, q.h, q.halo || 1, ...q.foot].map(n => n.toFixed(2)).join()).join(';'); if (kept?.same === same) return kept; api.stats.fronts = (api.stats.fronts || 0) + 1;
      RR.setRenderTarget(null); RR.setScissorTest(false); RR.setViewport(0, 0, w, h); RR.clear(); RR.setScissorTest(true); let X0 = 0, Y0 = 0, row = 0; const out = [];
      for (const q of list) {
        // Keep the packed atlas footprint unchanged even when the aura is wider.
        const halo = q.halo || 1, sw = Math.round(q.w * pr), sh = Math.round(q.h * pr);
        const a = Math.max(8, Math.round(sw / halo)), b = Math.max(8, Math.round(sh / halo)); if (X0 + a > w) { X0 = 0; Y0 += row + 2; row = 0 } if (Y0 + b > h || a > w) { out.push(null); continue }
        u.box.value.set(q.x * pr / w, 1 - (q.y * pr + sh) / h, sw / w, sh / h); u.at.value.set(q.foot[0], q.foot[1], q.foot[2], halo); RR.setViewport(X0, h - Y0 - b, a, b); RR.setScissor(X0, h - Y0 - b, a, b); RR.render(front, PC); out.push({ x: X0, y: Y0, w: a, h: b }); X0 += a + 2; row = Math.max(row, b) }
      RR.setScissorTest(false); return kept = { pic: RR.domElement, out, same };
    },
    /* v98.1665 · the first fight on this computer: two pictures of the place are timed, and the quality starts where they say (js/town3d/quality.js) */
    trial() { if (navigator.webdriver || !QT.fresh) return; const gl = RR.getContext(), dot = new Uint8Array(4), wait = () => { RR.setRenderTarget(null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, dot) }; let ms = 1e9; wait(); for (let i = 0; i < 2; i++) { const t = performance.now(); ver = -1; api.scene(); wait(); ms = Math.min(ms, performance.now() - t) } QT.begin(ms) }
  };
  const blit = quad('void main(){gl_FragColor=vec4(texture2D(fin,v).rgb,1.);}');
  return api;
}
