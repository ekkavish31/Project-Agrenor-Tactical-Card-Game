// The inside of a place (sub-map) in 3D, R18 models · 22 Dec 2026 (user: "ภายในสถานที่ต่างๆ ... อยากให้ทำใหม่ ด้วย R18 model", first sample = Fernvale market).
// This module only draws the ROOM: floor, walls, furniture, light and the blurred town behind it. The page that owns the map
// (village-place.html?view=3d) keeps its rules, its 2D characters (js/town3d/actors3d.js puts them on depth-tested quads) and its 2D HUD.
//
//   const room = await openInside(canvas, layout, { base: 'assets/', time: 'day' })
//   room.view({ u, v, ppu, angle })   camera on map cell (u, v); ppu = CSS px per metre; angle in quarter turns (fractions while turning)
//   room.ring({u,v}|null) · room.path([{u,v}…]) · room.setTime('morning'|'day'|'night') · room.frame(t, drawActors)
//
// Walls: a wall is a low stone dado (always there) + a high part. The two walls on the far side of the camera are full height, the two near
// ones are cut down to the dado; turning the view raises and lowers them.
import { loadModels } from './scene.js';
import { makeActors } from './actors3d.js';

const LIGHT = {
  morning: { exposure: 1.24, key: 0xffd2a0, power: 3.7, dir: [0.75, 1.55, 1.0], sky: 0xc4cee2, ground: 0xaa916d, ambient: 1.3, fill: 0.4, glow: 0.35, lamp: 2, s: [-0.03, -0.015, 0.15], h: [0.18, 0.07, -0.065], sat: 1 },
  day: { exposure: 1.16, key: 0xffe8c8, power: 3.3, dir: [0.55, 1.75, 0.95], sky: 0xc5d7ed, ground: 0xb9a078, ambient: 1.55, fill: 0.4, glow: 0.2, lamp: 0, s: [-0.055, -0.012, 0.13], h: [0.13, 0.055, -0.047], sat: 0.98 },
  night: { exposure: 1.3, key: 0xaeb4ff, power: 0.75, dir: [0.7, 1.4, 0.9], sky: 0x9d9be0, ground: 0x7d6a92, ambient: 1.15, fill: 0.2, glow: 1.25, lamp: 13, s: [0.05, -0.025, 0.11], h: [0.1, 0.03, -0.03], sat: 1 },
};
const FAR = { 0: ['NE', 'NW'], 1: ['NW', 'SW'], 2: ['SW', 'SE'], 3: ['SE', 'NE'] };   // full-height walls for each quarter turn of the camera

/** Aged, hand-painted surfaces: the R18 patina of fernvale-r18d-review.html (weatherHouse), tuned down for indoors. */
function patina(m) {
  const prior = m.onBeforeCompile.bind(m), key = m.customProgramCacheKey();
  m.onBeforeCompile = sh => {
    prior(sh);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPat;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPat=(modelMatrix*vec4(position,1.)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vPat;
      float pH(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
      float pN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
       return mix(mix(mix(pH(i),pH(i+vec3(1,0,0)),f.x),mix(pH(i+vec3(0,1,0)),pH(i+vec3(1,1,0)),f.x),f.y),
        mix(mix(pH(i+vec3(0,0,1)),pH(i+vec3(1,0,1)),f.x),mix(pH(i+vec3(0,1,1)),pH(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
       {float part=floor(vMapUv.x*4.)+4.*floor(vMapUv.y*2.);
       float macro=pN(vPat*.72+vec3(3.7,6.1,21.3)),mid=pN(vPat*2.6+5.1),grain=pN(vPat*14.);
       vec3 b=diffuseColor.rgb;float l=dot(b,vec3(.2126,.7152,.0722));
       if(part==1.)b*=mix(vec3(.86,.92,1.04),vec3(1.12,1.03,.86),mid)*mix(.92,1.06,grain);
       else if(part==2.)b*=mix(vec3(.84,.91,1.0),vec3(1.12,1.04,.90),macro)*mix(.88,1.13,mid);
       else if(part==3.)b*=mix(vec3(.88,.83,.74),vec3(1.03,1.02,.98),smoothstep(.2,.62,mid*.6+macro*.4));
       else if(part==4.){b*=mix(vec3(.82,.85,.82),vec3(1.16,1.07,.92),macro)*mix(.90,1.09,mid*.64+grain*.36);}
       diffuseColor.rgb=b;}`);
  };
  m.customProgramCacheKey = () => key + '|inside-patina';
}

export async function openInside(canvas, layout, opt = {}) {
  const { THREE, GLTFLoader } = window.THREE3, base = opt.base || 'assets/', CELL = layout.cell, [CU, CV] = layout.center;
  const X = u => (u - CU) * CELL, Z = v => (v - CV) * CELL;
  const R = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: !!opt.keep, powerPreference: 'high-performance' });
  R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.localClippingEnabled = true;
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.shadowMap.autoUpdate = false;
  const S = new THREE.Scene(), SP = new THREE.Scene(), C = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 400);

  // ---- models ----
  const HALL = ['hall-floor', 'hall-corner-low', 'hall-corner-high', ...['ne', 'nw', 'sw', 'se'].flatMap(s => [`hall-${s}-low`, `hall-${s}-high`])];
  const items = [...layout.stations, ...layout.props], names = [...new Set([...items.map(o => o.model), ...(opt.noHall ? [] : HALL)])];
  const url = n => base + layout.dir + 'inside-' + n;
  // fetched by hand: the game pages send every <img> .png to a .webp twin, and the shared atlas has none
  const picture = async f => { const r = await fetch(f); if (!r.ok) throw Error(f + ' ' + r.status); const t = new THREE.Texture(await createImageBitmap(await r.blob(), { colorSpaceConversion: 'none' })); t.needsUpdate = true; return t };
  const [{ MODELS }, paint, relief, rough] = await Promise.all([
    loadModels(THREE, GLTFLoader, names, n => ({ glb: url(n) + '.glb.gz', site: url(n) + '.site.json' }), opt.onProgress),
    ...['paint', 'relief', 'roughness'].map(n => picture(base + layout.atlas + n + '.png'))]);
  const missing = names.filter(n => !MODELS[n]); if (missing.length) throw Error('missing inside models: ' + missing.join(', '));
  for (const t of [paint, relief, rough]) { t.flipY = false; t.anisotropy = 8; } paint.colorSpace = THREE.SRGBColorSpace;
  const mats = new Set();
  for (const m of Object.values(MODELS)) m.traverse(o => { if (o.isMesh) mats.add(o.material) });
  for (const m of mats) if (m.map) { m.side = THREE.FrontSide; m.map = paint; m.normalMap = relief; m.normalScale.set(0.6, 0.6); m.roughnessMap = rough; m.roughness = Math.max(0.88, m.roughness); patina(m); }
  const put = (n, x, z, rot = 0, own) => {
    const o = MODELS[n].clone(true); o.position.set(x, 0, z); o.rotation.y = rot * Math.PI / 180;
    if (own) o.traverse(q => { if (q.isMesh) { const src = q.material; q.material = src.clone(); q.material.onBeforeCompile = src.onBeforeCompile; q.material.customProgramCacheKey = src.customProgramCacheKey; q.material.clippingPlanes = own; q.material.clipShadows = true; mats.add(q.material) } });
    S.add(o); return o;
  };
  for (const o of items) put(o.model, X(o.u), Z(o.v), o.rot || 0);

  // ---- room ----
  const H = 4.7, walls = {}, corners = [];
  if (!opt.noHall) {
    put('hall-floor', 0, 0);
    for (const w of layout.walls) {
      const s = w.side.toLowerCase(), x = X(w.at[0]), z = Z(w.at[1]), plane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
      put(`hall-${s}-low`, x, z, w.rot); walls[w.side] = { plane, k: -1, high: put(`hall-${s}-high`, x, z, w.rot, [plane]) };
    }
    const w = X(layout.floor.w) + 0.18, d = Z(CV + layout.floor.d + 0.5) + 0.18;
    for (const [a, b, sx, sz] of [['NE', 'NW', -1, -1], ['NW', 'SW', -1, 1], ['SW', 'SE', 1, 1], ['SE', 'NE', 1, -1]]) {
      const plane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
      put('hall-corner-low', sx * w, sz * d);
      corners.push({ a, b, plane, high: put('hall-corner-high', sx * w, sz * d, 0, [plane]) });
    }
  }

  // ---- light ----
  const hemi = new THREE.HemisphereLight(), sun = new THREE.DirectionalLight(), fill = new THREE.DirectionalLight(); S.add(hemi, sun, sun.target, fill, fill.target);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.025; sun.shadow.radius = 5;
  Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 80 });
  // lights: the lamp posts, plus the lanterns the models say they carry (site.fx glow)
  const glows = [];
  for (const o of items) for (const f of (MODELS[o.model].userData.site?.fx || []).filter(f => f.type === 'glow')) {
    const a = (o.rot || 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), fx = f.x, fz = -f.y; glows.push([X(o.u) + c * fx + s * fz, f.z, Z(o.v) - s * fx + c * fz]);
  }
  const lampAt = [...layout.props.filter(o => o.model === 'lamp-post').map(o => [X(o.u), 2.55, Z(o.v)]), ...(layout.lights || []).map(([u, y, v]) => [X(u), y, Z(v)])];
  const lamps = lampAt.slice(0, 8).map(p => { const l = new THREE.PointLight(0xffb45c, 0, 9, 1.7); l.position.set(...p); S.add(l); return l });
  const soft = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [t, a] of [[0, 1], [0.25, 0.6], [0.5, 0.25], [0.75, 0.07], [1, 0]]) q.addColorStop(t, `rgba(255,255,255,${a})`); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c) })();
  const halo = [...lampAt, ...glows].map(p => { const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color: 0xffa94a, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 })); h.position.set(...p); h.scale.setScalar(1.5); S.add(h); return h });

  // ---- marks on the floor (exit light + arrow, the way being walked, the ring of the chosen service): flat pieces, so furniture hides them ----
  const flat = (geo, color, opacity, y) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, toneMapped: false })); m.position.y = y; m.renderOrder = 1; S.add(m); return m };
  const E = layout.exit, DIR = { SE: [1, 0], NW: [-1, 0], SW: [0, 1], NE: [0, -1] }[E.dir];
  const door = flat(new THREE.PlaneGeometry(5.2, 4.2).rotateX(-Math.PI / 2), 0xffe2a0, 0.5, 0.05); door.material.map = soft; door.material.blending = THREE.AdditiveBlending; door.position.set(X(E.u - DIR[0] * 0.6), 0.05, Z(E.v - DIR[1] * 0.6));
  const sh = new THREE.Shape(); [[-0.13, 0.45], [0.13, 0.45], [0.13, -0.05], [0.32, -0.05], [0, -0.45], [-0.32, -0.05], [-0.13, -0.05]].forEach(([a, b], i) => sh[i ? 'lineTo' : 'moveTo'](a, b));
  const arrow = flat(new THREE.ShapeGeometry(sh).rotateX(-Math.PI / 2), 0xff9d1c, 1, 0.08); arrow.renderOrder = 3; arrow.scale.set(1.25, 1, 1.25); arrow.rotation.y = Math.atan2(DIR[0], DIR[1]); arrow.material.side = THREE.DoubleSide;
  const ring = flat(new THREE.RingGeometry(1.5 * CELL - 0.05, 1.5 * CELL, 56).rotateX(-Math.PI / 2), 0xfff0be, 0.95, 0.075), disc = flat(new THREE.CircleGeometry(1.5 * CELL, 40).rotateX(-Math.PI / 2), 0xffe496, 0.2, 0.07);
  const dots = new THREE.InstancedMesh(new THREE.CircleGeometry(0.055, 10).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffe9ae, transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false }), 160); dots.count = 0; dots.frustumCulled = false; dots.renderOrder = 1; S.add(dots);
  ring.visible = disc.visible = false;
  if (opt.noHall) door.visible = arrow.visible = false;

  // ---- the town outside: a blurred photograph of the real 3D town for each camera quarter and light ----
  const back = layout.backdrop, plates = [];
  if (back && !opt.noHall) for (let i = 0; i < 2; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(back.w, back.h), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, depthTest: false, toneMapped: false, opacity: i ? 0 : 1 })); m.renderOrder = -10 + i; m.frustumCulled = false; m.visible = false; plates.push(m) }
  const BG = new THREE.Scene(); BG.background = new THREE.Color(0x2b3a2c); plates.forEach(m => BG.add(m));
  const tex = {}, plate = (q, time) => tex[q + time] ??= (() => { const t = new THREE.TextureLoader().load(base + back.dir + `${back.name}-${q}-${time}.webp`, () => room.dirty = true); t.colorSpace = THREE.SRGBColorSpace; return t })();

  // ---- picture: HDR scene → contact shade + colour grade → 2D characters on top, hidden by the depth of the room ----
  const post = { src: { value: null }, depth: { value: null }, px: { value: new THREE.Vector2() }, range: { value: 399 }, gs: { value: new THREE.Vector3() }, gh: { value: new THREE.Vector3() }, sat: { value: 1 } };
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: post, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, depthFunc: THREE.AlwaysDepth,
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 v;uniform sampler2D src,depth;uniform vec2 px;uniform float range,sat;uniform vec3 gs,gh;
     float d(vec2 q){return texture2D(depth,q).r;}
     void main(){vec4 s=texture2D(src,v);float z=d(v);vec3 c=s.rgb;
      if(z<1.){float dx=clamp((d(v+vec2(px.x,0.))-d(v-vec2(px.x,0.)))*.5,-.0007,.0007),dy=clamp((d(v+vec2(0.,px.y))-d(v-vec2(0.,px.y)))*.5,-.0007,.0007),o=0.;
       for(int j=0;j<12;j++){float a=float(j)*2.39996323,r=3.+13.*sqrt((float(j)+.5)/12.);vec2 f=vec2(cos(a),sin(a))*r;float e=(z+dx*f.x+dy*f.y-d(v+f*px))*range;o+=smoothstep(.03,.16,e)*(1.-smoothstep(.5,1.3,e));}
       c*=1.-.30*clamp(o/5.,0.,1.);}
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      vec3 q=gl_FragColor.rgb;float l=dot(q,vec3(.2126,.7152,.0722)),a=1.-smoothstep(.06,.51,l),b=smoothstep(.27,.9,l),l2=l+.0035*a+.065*sin(3.14159*l)*(l-.34);
      vec3 k=mix(vec3(l),q,sat)*max(0.,l2/max(.002,l));k*=1.+gs*a+gh*b;gl_FragColor.rgb=mix(q,clamp(k,0.,1.),.48);
      #include <colorspace_fragment>
      gl_FragColor=vec4(gl_FragColor.rgb*s.a,s.a);gl_FragDepth=z;}` }));
  quad.frustumCulled = false; const PS = new THREE.Scene(); PS.add(quad); const PC = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  let rt = null;
  const actors = makeActors(THREE, SP, { aura: true });

  let W = 1, Hh = 1, dpr = 1, time = '', view = { u: 0, v: 0, ppu: 60, angle: 0 }, quarter = -9, plateQ = null, last = 0;
  const toward = new THREE.Vector3();
  const room = {
    R, S, C, MODELS, dirty: true, toward, info: () => R.info.render,
    size(w, h, ratio = 1) {
      W = w; Hh = h; dpr = ratio; R.setPixelRatio(ratio); R.setSize(w, h, false); const a = Math.round(w * ratio), b = Math.round(h * ratio); rt?.dispose(); rt?.depthTexture.dispose();
      rt = new THREE.WebGLRenderTarget(a, b, { type: THREE.HalfFloatType, samples: 4 }); rt.depthTexture = new THREE.DepthTexture(a, b, THREE.UnsignedIntType);
      post.src.value = rt.texture; post.depth.value = rt.depthTexture; post.px.value.set(1 / a, 1 / b);
    },
    setTime(t) {
      if (time === t || !LIGHT[t]) return; time = t; const p = LIGHT[t]; quarter = -9; plateQ = null;
      R.toneMappingExposure = p.exposure; hemi.color.setHex(p.sky); hemi.groundColor.setHex(p.ground); hemi.intensity = p.ambient; sun.color.setHex(p.key); sun.intensity = p.power;
      fill.color.setHex(t === 'night' ? 0xb8b0ff : 0xc5d5ec); fill.intensity = p.fill; post.gs.value.set(...p.s); post.gh.value.set(...p.h); post.sat.value = p.sat;
      for (const m of mats) m.emissiveIntensity = p.glow; lamps.forEach(l => l.intensity = p.lamp); halo.forEach((h, i) => { h.material.opacity = t === 'night' ? 0.6 : t === 'morning' ? 0.2 : 0.1 });
    },
    get time() { return time },
    view(v) { view = v },
    ring(p) { ring.visible = disc.visible = !!p; if (p) for (const m of [ring, disc]) { m.position.x = X(p.u); m.position.z = Z(p.v) } },
    path(list) {
      let n = 0; const m = new THREE.Matrix4();
      for (let i = 1; i < list.length; i++) { const a = list[i - 1], b = list[i], L = Math.hypot(b.u - a.u, b.v - a.v), k = Math.max(1, Math.round(L / 0.42)); for (let j = 1; j <= k && n < 160; j++) dots.setMatrixAt(n++, m.makeTranslation(X(a.u + (b.u - a.u) * j / k), 0.065, Z(a.v + (b.v - a.v) * j / k))) }
      dots.count = n; dots.instanceMatrix.needsUpdate = true;
    },
    /** actors: list for makeActors ({ x, y, u, v, draw, follower }), k = CSS px per map px */
    frame(t, list = [], k = 1, size = 0) {
      const dt = Math.min(0.1, (t - last) / 1000 || 0); last = t;
      const az = Math.PI / 4 + view.angle * Math.PI / 2, q = ((Math.round(view.angle) % 4) + 4) % 4;
      toward.set(Math.sin(az) * Math.sqrt(3) / 2, 0.5, Math.cos(az) * Math.sqrt(3) / 2);
      const cx = X(view.u), cz = Z(view.v), w = W / 2 / view.ppu, h = Hh / 2 / view.ppu;
      C.position.set(cx, 0, cz).addScaledVector(toward, 200); C.up.set(0, 1, 0); C.lookAt(cx, 0, cz); Object.assign(C, { left: -w, right: w, top: h, bottom: -h }); C.updateProjectionMatrix(); C.updateMatrixWorld();
      // walls rise / sink toward what this quarter wants
      let moving = false; const up = FAR[q];
      const slide = (o, on) => { const to = on ? 1 : 0; if (o.k < 0 || opt.still) o.k = to; else if (o.k !== to) { o.k += Math.sign(to - o.k) * Math.min(Math.abs(to - o.k), dt * 2.6); moving = true } o.plane.constant = 0.94 + (H - 0.94) * o.k * o.k * (3 - 2 * o.k); o.high.visible = o.k > 0.001 };
      for (const s in walls) slide(walls[s], up.includes(s));
      for (const c of corners) { c.k ??= -1; slide(c, up.includes(c.a) || up.includes(c.b)) }
      if (quarter !== q) {   // light comes over the player's shoulder in every view, so a full wall never shades the room
        quarter = q; const a = q * Math.PI / 2, [x, y, z] = LIGHT[time].dir, c = Math.cos(a), s = Math.sin(a), v = new THREE.Vector3(x * c + z * s, y, -x * s + z * c).normalize();
        sun.position.copy(v).multiplyScalar(40); fill.position.set(-v.x * 20, 14, -v.z * 20); R.shadowMap.needsUpdate = true;
      }
      if (moving) R.shadowMap.needsUpdate = true;
      if (plates.length) {
        if (plateQ !== q) { const [a, b] = plates; if (plateQ !== null && !opt.still) { a.material.map = b.material.map; a.material.opacity = 1; a.visible = !!a.material.map; b.material.opacity = 0 } else b.material.opacity = 1; b.material.map = plate(q, time); b.visible = true; a.material.needsUpdate = b.material.needsUpdate = true; plateQ = q }
        plates[1].material.opacity = Math.min(1, plates[1].material.opacity + dt * 3);
        const drift = back.drift ?? 1;   // under 1 = the town slides a little slower than the room: distance
        for (const m of plates) { m.quaternion.copy(C.quaternion); m.position.set(cx * (1 - drift), 0, cz * (1 - drift)).addScaledVector(toward, -90) }
      }
      const slideA = 0.5 + 0.5 * Math.sin(t * 0.0042); arrow.position.set(X(E.u - DIR[0] * (1.35 - 0.25 * slideA)), 0.08, Z(E.v - DIR[1] * (1.35 - 0.25 * slideA))); door.material.opacity = (time === 'night' ? 0.3 : 0.32) + 0.05 * Math.sin(t * 0.0021);
      R.setRenderTarget(rt); R.setClearColor(0, 0); R.autoClear = true; R.render(S, C); room.stats = { calls: R.info.render.calls, tris: R.info.render.triangles };
      R.setRenderTarget(null); R.autoClear = false; R.clear(); R.render(BG, C); R.clearDepth(); R.render(PS, PC);
      actors.draw(list, { k, ppu: view.ppu, feet: d => [X(d.u), Z(d.v)], toward, size, sharp: Math.max(1.5, dpr), native: 4 });
      R.render(SP, C); R.autoClear = true;
    },
    actorCtx: () => actors.ctx(),
    /** boxes of every placed piece in map cells, for the tidy check (tools/check-inside-map.cjs) */
    boxes() { const b = new THREE.Box3(), out = []; S.updateMatrixWorld(true); let i = 0; for (const o of S.children) { const it = items[i]; if (!it) break; b.setFromObject(o, true); out.push({ model: it.model, id: it.id, u0: b.min.x / CELL + CU, u1: b.max.x / CELL + CU, v0: b.min.z / CELL + CV, v1: b.max.z / CELL + CV, h: b.max.y }); i++ } return out },
  };
  room.setTime(opt.time || 'day');
  return room;
}
