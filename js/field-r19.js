/* v98.1558 · R19 (clay miniature) for the fixed battle scenes · how each scene is dressed: js/field-r19-scenes.js · sculpted pieces: js/field-r19-kit.js · surface: js/town3d/clay.js (the same as the 3D town).
   The battle stays a 2D canvas with 2D people. The place is modelled from the scene's own map, then photographed from the battle's camera, once per camera turn, as
     · one picture of everything (ground, cliffs, stones, buildings, every shadow)
     · one map of the same size that says which field cell each pixel belongs to. With it the picture is cut: what stands on a cell, or a cliff in front of someone, is drawn again over the people behind it.
   So two drawings per turn are enough, however many stones there are. If WebGL or a file fails, ready stays false and the 2D field stays (same cells, same rules).
   js/field-host.js asks: ground(rot) · things(rot) · tile(u, v, rot). */
import { loadModels } from './town3d/scene.js';
import { clayWalls, clayLeaves } from './town3d/clay.js';
import { makeProps } from './field-r18-props.js';
import { makeKit } from './field-r19-kit.js';

const T = window.FieldR19, API = window.FieldR18, { THREE, GLTFLoader } = window.THREE3;
const HW = 28 * window.FIELD_K, CELL = 1.592, P = HW * Math.SQRT2 / CELL, R = T.map.R, EDGE = (R + .5) * CELL, OUT = 10, GX = Math.ceil((2 * R + 1) * HW + 330), GY = Math.ceil((2 * R + 1) * HW / 2 + (T.far === 'houses' ? 500 : 390));
const LV = 2 * window.TerrainHeight.LEVEL_PX / (P * Math.cos(Math.PI / 6));   /* metres per rule level */
const K = matchMedia('(pointer: coarse)').matches ? 1 : (window.devicePixelRatio || 1) > 1.2 ? 1.5 : 1.25, TILE = 1000, GUT = 24, DIR = 'assets/village-town/3d-r18/', TAU = Math.PI * 2;
const { abs, min, max, hypot, floor, round, sin, cos, pow } = Math, cx = u => u * CELL, cl = (v, a = 0, b = 1) => max(a, min(b, v)), col = h => new THREE.Color(h);

/* ---------- the map ---------- */
const CELLS = new Map(), kk = (u, v) => u + ',' + v;
for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) { const c = window.SetPieces.cell(T.map, u, v); CELLS.set(kk(u, v), { u, v, k: c.k, prop: c.prop || null, big: c.big || null, level: c.level || 0, ch: T.map.map[v + R]?.[u + R], seed: ((u * 73856093 ^ v * 19349663) >>> 0) % 9973 / 9973 }) }
const at = (u, v) => CELLS.get(kk(u, v)), cl2 = q => max(-R, min(R, q)), near = (u, v) => at(cl2(u), cl2(v)), lv = (u, v) => near(u, v).level, inside = (u, v) => abs(u) <= R && abs(v) <= R, walk = c => c && c.k !== 'blocked', N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const hs = (x, y) => { const s = sin(x * 127.1 + y * 311.7) * 43758.5453; return s - floor(s) }, nz = (x, y) => { const i = floor(x), j = floor(y), f = x - i, g = y - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g); return (hs(i, j) * (1 - a) + hs(i + 1, j) * a) * (1 - b) + (hs(i, j + 1) * (1 - a) + hs(i + 1, j + 1) * a) * b };
const isPlank = c => !!T.plank && c.level >= T.plank && walk(c), isPaved = c => !!T.paved?.(c.u, c.v, c.level) && c.ch !== 'x' && c.ch !== '~' && !isPlank(c);
/* height of the land: each cell flat at its level, its rim rounded down to a lower neighbour inside the higher cell (so nobody ever stands on a slope that the rules call flat) */
function hIn(u, v, x, z) {
  const L = lv(u, v); let h = L * LV; if (L) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { if (!a && !b) continue; const n = lv(u + a, v + b); if (n >= L) continue; const d = hypot(max(0, abs(x - cx(u + a)) - CELL / 2), max(0, abs(z - cx(v + b)) - CELL / 2)), w = (L - n >= 2 ? T.cliff === 'ashlar' ? .16 : .30 : .15) * (.7 + .6 * nz(x * 1.9 + 7, z * 1.9)); if (d < w) h = min(h, (n + (L - n) * (1 - pow(1 - d / w, 2.6))) * LV) }
  return h + (isPlank(near(u, v)) ? -.05 : (nz(x * 1.1, z * 1.1) - .5) * .05 * (abs(x) > EDGE + 1 || abs(z) > EDGE + 1 ? 5 : 1));
}
const H = (x, z) => hIn(round(x / CELL), round(z / CELL), x, z);

/* ---------- camera, light, picture finish ---------- */
let bad = null;
const RR = new THREE.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
RR.setPixelRatio(1); RR.setClearColor(0, 0); RR.shadowMap.enabled = true; RR.shadowMap.type = THREE.PCFShadowMap; RR.outputColorSpace = THREE.SRGBColorSpace; RR.toneMapping = THREE.NoToneMapping;
RR.debug.onShaderError = (gl, prog, vs, fs) => { bad = gl.getShaderInfoLog(fs) || gl.getShaderInfoLog(vs) || 'link'; console.warn('field-r19 shader', bad.slice(0, 700)) };
const S = new THREE.Scene(), root = new THREE.Group(), land = new THREE.Group(); S.add(root); root.add(land);
const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 400), DV = new THREE.Vector3(1, Math.tan(Math.PI / 6) * Math.SQRT2, 1).normalize(); cam.position.copy(DV).multiplyScalar(200); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
/* the sun keeps its place in the picture whichever way the field turns: js/unit-ground.js throws the fighters' shadows the same way */
const LIGHT = { day: { key: 0xffdfb0, power: 3.9, sky: 0xcfd9ee, ground: 0xb99266, amb: 1.75, fill: .4, warm: 1, gain: 1 }, night: { key: 0xbccbff, power: 2.0, sky: 0x9db0e4, ground: 0x766a78, amb: 2.05, fill: .3, warm: .25, gain: 1.12 },
  mine: { key: 0xf6d2a8, power: 2.2, sky: 0xa99cc2, ground: 0x8a6656, amb: 2.0, fill: .35, warm: .6, gain: 1.15 }, ember: { key: 0xffc09a, power: 2.3, sky: 0xb8a6a4, ground: 0xc0603a, amb: 2.3, fill: .4, warm: .6, gain: 1.3 } }[T.light];
const NIGHT = T.light !== 'day', sun = new THREE.DirectionalLight(LIGHT.key, LIGHT.power), hemi = new THREE.HemisphereLight(LIGHT.sky, LIGHT.ground, LIGHT.amb), fill = new THREE.DirectionalLight(0xbfd2ff, LIGHT.fill);
sun.position.set(-26, 62, 34); fill.position.set(40, 30, -10); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = NIGHT ? 7 : 4; { const s = EDGE * 1.42 + 6; Object.assign(sun.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 190 }) } S.add(sun, sun.target, hemi, fill);
const GLOWC = { warm: [0xffa850, 26, 7], fire: [0xff7a2e, 34, 8], ember: [0xff5a22, 15, 7], violet: [0xa060ff, 24, 7], moon: [0xbfd4ff, 22, 9] };
function glow(x, y, z, kind, k = 1) { const [c, p, d] = GLOWC[kind], l = new THREE.PointLight(c, p * k, d, 1.7); l.position.set(x, y, z); root.add(l) }

const rtOf = (o = {}) => new THREE.WebGLRenderTarget(16, 16, { depthBuffer: true, ...o });
const post = (() => {
  const rt = rtOf({ type: THREE.HalfFloatType, samples: 4 }); rt.depthTexture = new THREE.DepthTexture(16, 16, THREE.UnsignedIntType);
  const m = new THREE.ShaderMaterial({ uniforms: { src: { value: rt.texture }, dep: { value: rt.depthTexture }, res: { value: new THREE.Vector2() }, rng: { value: 399 }, k: { value: K }, warm: { value: LIGHT.warm }, gain: { value: LIGHT.gain } }, depthTest: false, depthWrite: false, blending: THREE.NoBlending,
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 v;uniform sampler2D src,dep;uniform vec2 res;uniform float rng,k,warm,gain;
    float d(vec2 q){return texture2D(dep,q).r;}
    vec3 aces(vec3 c){c*=1.18/.6;mat3 A=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);c=A*c;vec3 a=c*(c+.0245786)-.000090537,b=c*(.983729*c+.4329510)+.238081;return clamp(B*(a/b),0.,1.);}
    void main(){vec4 s=texture2D(src,v);if(s.a<.004){gl_FragColor=vec4(0.);return;}
      vec3 c=min(s.rgb/s.a,vec3(6.));float z=d(v);vec2 px=k/res;
      float dx=clamp((d(v+vec2(px.x,0.))-d(v-vec2(px.x,0.)))*.5,-.0004,.0004),dy=clamp((d(v+vec2(0.,px.y))-d(v-vec2(0.,px.y)))*.5,-.0004,.0004),occ=0.,wide=0.;
      for(int j=0;j<22;j++){float a=float(j)*2.39996,t=sqrt((float(j)+.5)/22.);vec2 dir=vec2(cos(a),sin(a)),o=dir*(1.5+11.*t),w=dir*(4.+19.*t);
        float sep=(z+dx*o.x+dy*o.y-d(v+o*px))*rng,sw=(z+dx*w.x+dy*w.y-d(v+w*px))*rng;occ+=smoothstep(.02,.16,sep)*(1.-smoothstep(.6,1.5,sep));wide+=smoothstep(.1,.8,sw)*(1.-smoothstep(2.2,4.5,sw));}
      c*=mix(vec3(1.),vec3(.50,.39,.34),clamp(occ/10.,0.,1.)*.62);c*=mix(vec3(1.),vec3(.55,.47,.48),clamp(wide/12.,0.,1.)*.5);
      c=aces(c*gain);c=mix(c*12.92,1.055*pow(max(c,vec3(.0031308)),vec3(1./2.4))-.055,step(.0031308,c));
      float l=dot(c,vec3(.2126,.7152,.0722));c*=mix(vec3(1.),mix(vec3(.97,.98,1.05),vec3(1.06,1.01,.92),smoothstep(.12,.72,l)),warm);
      c=mix(vec3(l),c,1.03);c=mix(c,sqrt(max(c,0.)),.05)*.97+vec3(.016,.013,.011);
      gl_FragColor=vec4(clamp(c,0.,1.)*s.a,s.a);}` });
  const sc = new THREE.Scene(), c = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); sc.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m));
  return { rt, run() { m.uniforms.res.value.set(rt.width, rt.height); RR.setRenderTarget(null); RR.render(sc, c) } };
})();
const idRT = rtOf({ type: THREE.UnsignedByteType, colorSpace: THREE.NoColorSpace, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
function frameCam(x0, y0, gw, gh) { cam.left = x0 / P; cam.right = (x0 + gw) / P; cam.top = -y0 / P; cam.bottom = -(y0 + gh) / P; cam.updateProjectionMatrix() }
function snap(x0, y0, w, h, ctx, dx, dy) {
  const W = Math.ceil((w + 2 * GUT) * K), Hh = Math.ceil((h + 2 * GUT) * K); if (post.rt.width !== W || post.rt.height !== Hh) { post.rt.setSize(W, Hh); RR.setSize(W, Hh, false) }
  frameCam(x0 - GUT, y0 - GUT, W / K, Hh / K); RR.setRenderTarget(post.rt); RR.clear(); RR.render(S, cam); post.run(); const g = round(GUT * K), cw = round(w * K), ch = round(h * K); ctx.drawImage(RR.domElement, g, g, cw, ch, dx, dy, cw, ch);
}

/* ---------- which cell is this pixel ---------- */
const idOf = (u, v, thing) => [(u + 64) / 255, (v + 64) / 255, thing ? 2 / 255 : 1 / 255], NOID = [0, 0, 0];
const idAttr = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: `attribute vec3 aId;varying vec3 c;void main(){c=aId;vec4 p=vec4(position,1.);
  #ifdef USE_INSTANCING
   p=instanceMatrix*p;
  #endif
  gl_Position=projectionMatrix*modelViewMatrix*p;}`, fragmentShader: 'varying vec3 c;void main(){gl_FragColor=vec4(floor(c*255.+.5)/255.,1.);}' });
const idFlat = (id, map) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { c: { value: new THREE.Vector3(...id) }, map: { value: map || null } }, vertexShader: `varying vec2 q;void main(){q=uv;vec4 p=vec4(position,1.);
  #ifdef USE_INSTANCING
   p=instanceMatrix*p;
  #endif
  gl_Position=projectionMatrix*modelViewMatrix*p;}`, fragmentShader: `varying vec2 q;uniform vec3 c;uniform sampler2D map;void main(){${map ? 'if(texture2D(map,q).a<.45)discard;' : ''}gl_FragColor=vec4(c,1.);}` });
const swaps = [];
function idMode(on) { for (const s of swaps) { if (on) { s.o.material = s.id; if (!s.id) s.vis = s.o.visible, s.o.visible = false } else { s.o.material = s.m; if (!s.id) s.o.visible = s.vis } } }

/* ---------- materials ---------- */
const TL = new THREE.TextureLoader(), tex = async (u, srgb, rep) => { const t = await TL.loadAsync(u); if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; else t.flipY = false; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t }, GT = n => tex('assets/terrain/ground/' + n + '.webp', true, true);
/* where things are: distance (cells) to the edge of slow ground · trodden path · paving, as one small picture · values −1 … 1, inside < 0 */
function maskTex() {
  const q = 8, n = (2 * (R + OUT) + 1) * q, d = new Uint8Array(n * n * 4).fill(255), kinds = [c => c.k === 'slow', c => !!T.path?.(c.u, c.v), c => isPaved(c) || isPlank(c)];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const u = (i + .5) / q - (R + OUT) - .5, v = (j + .5) / q - (R + OUT) - .5, cu = round(u), cv = round(v); kinds.forEach((is, k) => { const get = (a, b) => k === 1 && !inside(a, b) ? is({ u: a, v: b }) : inside(a, b) && is(at(a, b)), own = get(cu, cv); let m = 1; if (k === 2) { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (get(cu + a, cv + b) !== own) m = min(m, hypot(max(0, abs(u - cu - a) - .5), max(0, abs(v - cv - b) - .5))); m = own ? -m : m } else { let w = 0, o = 0; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const g = Math.exp(-((u - cu - a) ** 2 + (v - cv - b) ** 2) / .42); w += g; if (get(cu + a, cv + b)) o += g } m = cl((.46 - o / w) * 2.1, -1, 1) } d[(j * n + i) * 4 + k] = 127.5 + m * 127 }) }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return { t, span: n / q * CELL };
}
const F = n => '(' + Number(n).toFixed(3) + ')';
async function groundMat() {
  const [a, b, c, dirt, rockT, wet] = await Promise.all([...T.ground, 'dirt', 'mountain-rock', T.slow === 'ember' ? 'ash' : 'mud-wet'].map(GT)), mk = maskTex(), rc = col(T.rock[0]).toArray(), lit = T.light === 'mine' || T.light === 'ember';
  const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { g1: { value: a }, g2: { value: b }, g3: { value: c }, g4: { value: dirt }, g5: { value: rockT }, g6: { value: wet }, mk: { value: mk.t } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 gp,gn;').replace('#include <begin_vertex>', '#include <begin_vertex>\ngp=position;gn=normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 gp,gn;uniform sampler2D g1,g2,g3,g4,g5,g6,mk;float wetK=0.,emb=0.;
      float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}`)
      .replace('#include <map_fragment>', `vec2 p=gp.xz,q=mat2(.8,-.6,.6,.8)*p;float broad=nn(p*.23+7.),med=nn(p*.75),fine=nn(p*4.),grit=nn(p*17.);vec4 D=texture2D(mk,p/${F(mk.span)}+.5)*2.-1.;float wob=(med-.5)*.34+(fine-.5)*.16;
      vec3 c=mix(texture2D(g1,p/2.9,1.6).rgb,texture2D(g2,q/3.3,1.6).rgb,smoothstep(.34,.76,med*.6+broad*.4));c=mix(c,texture2D(g3,q/2.6,1.6).rgb,smoothstep(.56,.84,broad*.55+med*.45)*.6);
      c=mix(c,vec3(dot(c,vec3(.2126,.7152,.0722))),.10);c*=vec3${'(' + (T.tint).map(v => v.toFixed(3)).join(',') + ')'}*mix(.80,1.16,broad)*mix(.93,1.07,fine);
      vec3 dt=texture2D(g4,q/1.9,1.6).rgb;${T.path ? `float pa=1.-smoothstep(-.30,.22,D.g+wob);vec3 ea=${lit ? 'c*vec3(1.16,1.10,1.0)' : 'mix(dt,texture2D(g4,p/3.1,2.).rgb,.5)*vec3(1.16,1.0,.80)'}*mix(.86,1.12,broad)*mix(.93,1.06,fine);c=mix(c,ea,pa*.88);` : ''}
      ${T.paved || T.plank ? `float pv=1.-smoothstep(-.08,.12,D.b+wob*.3);c=mix(c,dt*vec3(.62,.54,.44)*mix(.85,1.1,fine),pv);` : ''}
      float sl=1.-smoothstep(-.20,.10,D.r+wob*.75);${T.slow === 'ember' ? `vec2 w=p*1.5+vec2(nn(p*1.7),nn(p*1.7+9.))*1.1;vec2 wi=floor(w),wf=fract(w);float d1=9.,d2=9.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(float(i),float(j)),s=o+vec2(hh(wi+o),hh(wi+o+31.))*.8+.1-wf;float dd=dot(s,s);if(dd<d1){d2=d1;d1=dd;}else if(dd<d2)d2=dd;}float cr=1.-smoothstep(.02,.17,sqrt(d2)-sqrt(d1));emb=cr*sl*mix(.5,1.2,fine);c=mix(c,texture2D(g6,p/2.).rgb*vec3(.42,.34,.34),sl*.9);`
      : `vec3 mud=texture2D(g6,p/2.3,1.).rgb*vec3(.98,.80,.62)*mix(.72,1.05,med);c=mix(c,c*.72,(1.-smoothstep(.0,.26,abs(D.r+wob*.75-.04)))*.8);c=mix(c,mud,sl*.93);wetK=sl*smoothstep(.30,.62,med*.5+fine*.5);`}
      float st=smoothstep(.90,.66,normalize(gn).y);vec3 rk=mix(texture2D(g5,vec2(p.x+p.y,gp.y*1.3)/2.4,1.5).rgb,vec3(.36),.35)*vec3${'(' + rc.map(v => (v * 3.6).toFixed(3)).join(',') + ')'};c=mix(c,rk*mix(.75,1.1,fine),st);
      diffuseColor.rgb=c;`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.34,wetK*.8);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(2.6,.62,.09)*emb;');
  };
  clayWalls(THREE, m, { lean: 0, lump: .34, sheen: 1 }); return m;
}

/* ---------- building ---------- */
const things = [];   /* town models and single sculptures: { o, far } */
let PR, KIT, MODELS;
function place(o, x, z, { id = NOID, y, turn = 0, size = 1, far = false, shade } = {}) { const g = new THREE.Group(); o.scale.multiplyScalar(size); o.rotation.y += turn; g.add(o); g.position.set(x, y ?? H(x, z), z); g.traverse(q => { if (q.isMesh) { q.userData.id = id; if (shade) { q.material = q.material.clone(); q.material.color.multiply(col(shade)) } } }); root.add(g); things.push({ o: g, far, x, z }); return g }
const model = n => { if (!MODELS[n]) throw Error('missing ' + n); return MODELS[n].clone() };

function terrain(mat) {
  const ts = [0, .035, .075, .115, .155, .2, .27, .38, .5, .62, .73, .8, .845, .885, .925, .965, 1], n = ts.length, tc = [0, .25, .5, .75, 1], p = [], nn = [], ids = [], ix = [], E = .02;
  for (let v = -R - OUT; v <= R + OUT; v++) for (let u = -R - OUT; u <= R + OUT; u++) {
    const L = lv(u, v); let step = false; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (lv(u + a, v + b) < L) step = true; const t = step ? ts : tc, m = t.length, b0 = p.length / 3, id = inside(u, v) ? idOf(u, v) : NOID;
    for (const b of t) for (const a of t) { const x = cx(u) + (a - .5) * CELL, z = cx(v) + (b - .5) * CELL, h = hIn(u, v, x, z), q = [x, h, z], gx = (hIn(u, v, x + E, z) - hIn(u, v, x - E, z)) / (2 * E), gz = (hIn(u, v, x, z + E) - hIn(u, v, x, z - E)) / (2 * E), l = hypot(gx, 1, gz); p.push(...q); nn.push(-gx / l, 1 / l, -gz / l); ids.push(...id) }
    for (let j = 0; j < m - 1; j++) for (let i = 0; i < m - 1; i++) { const k = b0 + j * m + i; ix.push(k, k + m, k + 1, k + 1, k + m, k + m + 1) }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); g.setAttribute('aId', new THREE.Float32BufferAttribute(ids, 3)); g.setIndex(ix); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; m.userData.ids = true; land.add(m);
}
const ROCK = T.rock.map(h => col(h).toArray()), tone = (k = 1) => PR.mul(PR.pick(ROCK), PR.rr(.88, 1.12) * k);
/* stones along every drop of the land: rough courses on a cliff, laid ashlar on the city wall, kerb and treads where people step up */
function edges() {
  const { rr, rnd } = PR, { put } = KIT;
  for (let v = -R - 3; v <= R + 3; v++) for (let u = -R - 3; u <= R + 3; u++) { const L = lv(u, v), c = near(u, v), id = inside(u, v) ? idOf(u, v) : NOID; if (!L) continue;
    for (const [a, b] of N4) { const n = lv(u + a, v + b), D = L - n; if (D <= 0) continue; const o = near(u + a, v + b), ex = cx(u) + a * CELL / 2, ez = cx(v) + b * CELL / 2, tx = -b, tz = a, yaw = Math.atan2(-tz, tx), y0 = n * LV;
      if (D >= 2 && T.cliff !== 'ashlar') { const top = D * LV; let s = -CELL / 2 + rr(-.1, .05); while (s < CELL / 2 - .12) { const w = rr(.26, .46), m = min(CELL / 2, s + w), hh = top * rr(.80, 1.03), two = hh > 1 && rnd() < .55, cut = two ? hh * rr(.45, .62) : hh, base = (q, r0) => [ex - a * q + tx * m, y0 + r0, ez - b * q + tz * m];
          put(rnd() < .5 ? 'block' : 'rock', base(.13, cut / 2 - .06), [w * 1.16, cut / 2 * 1.08, rr(.26, .34)], [rr(-.08, .08), yaw + rr(-.28, .28), rr(-.09, .09)], tone(.92), id); if (two) put('rock', base(.26, (cut + hh) / 2), [w * rr(.95, 1.15), (hh - cut) / 2 * 1.2, rr(.24, .32)], [rr(-.1, .1), yaw + rr(-.35, .35), rr(-.1, .1)], tone(1.03), id); s += w * 1.72 }
        for (let i = 0; i < 3; i++) { const m = rr(-.75, .75), q = rr(.09, .24); put('rock', [ex + a * rr(.02, .2) + tx * m, y0 + q * .4, ez + b * rr(.02, .2) + tz * m], [q * 1.2, q, q], [0, rr(0, 3), 0], tone(.9), NOID) }
      } else if (D >= 2) { const lay = T.cliff === 'ashlar', ch = lay ? .30 : .44, rows = round(D * LV / ch), hh = D * LV / rows; for (let r = 0; r < rows; r++) { let s = -CELL / 2 + (r % 2 ? -.12 : .04); while (s < CELL / 2 - .06) { const w = lay ? rr(.22, .30) : rr(.24, .44), m = min(CELL / 2 - .02, s + w), yr = (r + .5) / rows, inset = (lay ? .07 : .30 * (1 - pow(1 - yr, .385)) + .05) + (lay ? 0 : rr(-.05, .06)), x = ex - a * inset + tx * m, z = ez - b * inset + tz * m;
        put('brick', [x, y0 + (r + .5) * hh - (r === rows - 1 ? .05 : 0), z], lay ? [abs(tx) * w * 1.02 + abs(tz) * .17, hh * .55, abs(tz) * w * 1.02 + abs(tx) * .17] : [w * 1.12, hh * rr(.58, .72), rr(.22, .32)], lay ? [0, rr(-.02, .02), 0] : [rr(-.12, .12), yaw + rr(-.22, .22), rr(-.10, .10)], tone(r ? 1 : .86), id); s += w * 2 } }
        if (lay) for (let i = 0; i < 2; i++) { const m = (i - .25) * CELL * .5; put('brick', [ex - a * .13 + tx * m, y0 + D * LV + .17, ez - b * .13 + tz * m], [abs(tx) * .24 + abs(tz) * .17, .20, abs(tz) * .24 + abs(tx) * .17], [0, 0, 0], tone(1.1), id) }
        if (!lay) for (let i = 0; i < 2; i++) { const m = rr(-.7, .7), q = rr(.08, .2); put('rock', [ex + a * rr(.02, .22) + tx * m, y0 + q * .4, ez + b * rr(.02, .22) + tz * m], [q * 1.2, q, q], [0, rr(0, 3), 0], tone(.9), NOID) }
      } else if (walk(c) && walk(o)) { const wood = isPlank(c); let s = -CELL / 2 + .03; while (s < CELL / 2 - .08) { let w = wood ? CELL / 4 : rr(.20, .31); if (s + 2 * w > CELL / 2 - .12) w = (CELL / 2 - .02 - s) / 2; const m = s + w, x = ex + tx * m, z = ez + tz * m;
        if (wood) { put('plank', [x + a * .02, y0 + LV * .5, z + b * .02], [abs(tx) * w * .97 + abs(tz) * .045, LV * .49, abs(tz) * w * .97 + abs(tx) * .045], [0, 0, 0], PR.mul(PR.pick(KIT.WOOD), .95), id); }
        else { put('block', [x - a * .10, y0 + LV * .52, z - b * .10], [w * 1.0, LV * .50, .20], [rr(-.03, .03), yaw + rr(-.05, .05), rr(-.03, .03)], tone(1.02), id); put('block', [x + a * .19, y0 + LV * .22, z + b * .19], [w * .99, LV * .27, .19], [rr(-.02, .02), yaw + rr(-.05, .05), rr(-.02, .02)], tone(.98), id) } s += 2 * w } }
      else { let s = -CELL / 2; while (s < CELL / 2 - .1) { const w = rr(.16, .32), m = s + w; if (rnd() < .82) put('rock', [ex - a * .02 + tx * m, y0 + LV * .40, ez - b * .02 + tz * m], [w * 1.1, LV * rr(.42, .62), rr(.17, .26)], [rr(-.1, .1), yaw + rr(-.3, .3), rr(-.1, .1)], tone(.95), id); s += 2 * w } } } }
}
/* set stones: a jittered pattern cut along its middle lines, each stone a pressed pillow */
function paving() {
  const { Geo, rr } = PR, g = new Geo(), ids = [], st = .46, seeds = new Map(), pal = ['#b9ab93', '#a99c88', '#c6b99e', '#9d9384', '#b3a28a', '#a7a08f'].map(h => PR.mul(col(h).toArray(), .92)), L = EDGE + 5 * CELL;
  const cellAt = (x, z) => [round(x / CELL), round(z / CELL)], ok = (u, v) => inside(u, v) ? isPaved(at(u, v)) : T.cliff === 'ashlar' && isPaved({ ...near(u, v), u, v });
  const clip = (pol, nx, nzz, c) => { const o = []; for (let i = 0; i < pol.length; i++) { const a = pol[i], b = pol[(i + 1) % pol.length], da = a[0] * nx + a[1] * nzz - c, db = b[0] * nx + b[1] * nzz - c; if (da <= 0) o.push(a); if ((da <= 0) !== (db <= 0)) { const t = da / (da - db); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]) } } return o };
  for (let j = floor(-L / st); j <= L / st; j++) for (let i = floor(-L / st); i <= L / st; i++) seeds.set(kk(i, j), [i * st + rr(-.16, .16), j * st + rr(-.16, .16)]);
  for (const [k, [x, z]] of seeds) { const [u, v] = cellAt(x, z); if (!ok(u, v)) continue; const lvl = lv(u, v), [i, j] = k.split(',').map(Number); let pol = [[x - .7, z - .7], [x + .7, z - .7], [x + .7, z + .7], [x - .7, z + .7]];
    for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const q = (a || b) && seeds.get(kk(i + a, j + b)); if (q) pol = clip(pol, q[0] - x, q[1] - z, (q[0] * q[0] + q[1] * q[1] - x * x - z * z) / 2) }
    for (const [a, b] of N4) { const same = ok(u + a, v + b) && lv(u + a, v + b) === lvl, lower = lv(u + a, v + b) < lvl; if (!same) pol = clip(pol, a, b, (a ? cx(u) * a : cx(v) * b) + CELL / 2 - (lower ? .30 : .01)) }
    if (pol.length < 3) continue; let ar = 0; pol.forEach((q, n) => { const w = pol[(n + 1) % pol.length]; ar += q[0] * w[1] - w[0] * q[1] }); if (abs(ar) < .09) continue; const mx = pol.reduce((s, q) => s + q[0], 0) / pol.length, mz = pol.reduce((s, q) => s + q[1], 0) / pol.length;
    const ring = []; for (let n = 0; n < pol.length; n++) { const q = pol[n], a = pol[(n + pol.length - 1) % pol.length], b = pol[(n + 1) % pol.length], f = .16; for (const t of [[a, f], [null, 0], [b, f]]) ring.push(t[0] ? [q[0] + (t[0][0] - q[0]) * f, q[1] + (t[0][1] - q[1]) * f] : [q[0] + (mx - q[0]) * .06, q[1] + (mz - q[1]) * .06]) }
    const y = lvl * LV, h = rr(.042, .062), C = PR.mul(PR.pick(pal), rr(.80, 1.10)), m = ring.length, id = inside(u, v) ? idOf(u, v) : NOID, n0 = g.p.length / 3; g.grid(m, 4, (s, t) => { const q = ring[round(s * m) % m], k2 = [.95, .95, .87, .60, 0][round(t * 4)], yy = [-.03, h * .45, h * .86, h * 1.04, h * 1.10][round(t * 4)]; return { p: [mx + (q[0] - mx) * k2, y + yy, mz + (q[1] - mz) * k2], c: PR.mul(C, [.6, .74, .94, 1, 1.02][round(t * 4)]) } }, 0, true); for (let n = g.p.length / 3 - n0; n--;) ids.push(...id) }
  if (!g.p.length) return; for (let i = 0; i < g.i.length; i += 3) { const t = g.i[i]; g.i[i] = g.i[i + 1]; g.i[i + 1] = t } const m = g.build(PR.mat); m.geometry.setAttribute('aId', new THREE.Float32BufferAttribute(ids, 3)); m.castShadow = false; m.userData.ids = true; land.add(m);
}
const TREES = { pines: [['tree-pine', .62], ['tree-pine-b', .6], ['tree-birch', .5]], forest: [['tree-oak', .72], ['tree-pine', .62], ['tree-birch', .58], ['tree-round', .62]], houses: [['tree-round', .55], ['tree-birch', .5]] };
const HOUSES = ['building-house-tall-half', 'building-cottage-timber', 'building-bakery-a'];

async function build() {
  const used = new Set([...CELLS.values()].map(c => c.prop).filter(Boolean)), need = new Set(), want = (...a) => a.forEach(n => need.add(n));
  const COVER = T.cover; if (COVER === 'grass' || COVER === 'fern') want('plant-tall-grass', 'plant-bush');
  if (used.has('crates')) want('hero-crate-stack', 'hero-crate'); if (used.has('barrel')) want('hero-barrel'); if (used.has('sacks')) want('kit-flour-sacks'); if (used.has('cart')) want('street-wheelbarrow'); if (used.has('hay')) want('street-hay-bales'); if (used.has('lamp')) want('kit-street-lamp'); if (used.has('well')) want('street-well'); if (used.has('bench')) want('street-bench'); if (used.has('flowerbox')) want('garden-flower-box'); if (used.has('vegstand')) want('market-stall-produce'); if (used.has('stallR') || used.has('stallB')) want('shop-display-table', 'shop-basket', 'hero-crate');
  if (TREES[T.far]) TREES[T.far].forEach(t => want(t[0])), want('plant-bush', 'plant-bush-flowers'); if (T.far === 'houses') want(...HOUSES); if (T.yard) want('war-archery-target', 'hero-weapon-rack', 'war-training-dummy'); for (const d of T.decor || []) want(d[0]); if (T.pillar === 'hut') want('farm-log', 'farm-stump'); if (T.far === 'pines' || T.far === 'forest') want('farm-log', 'farm-stump'); if (T.id === 'campDefense') want('hero-crate', 'hero-barrel', 'street-woodpile');
  THREE.DefaultLoadingManager.setURLModifier(u => /r18-atlas\/\w+\.png$/.test(u) ? u.replace(/\.png$/, '.webp') : u);
  const got = await loadModels(THREE, GLTFLoader, [...need], n => ({ glb: DIR + n + '.glb.gz', site: null }), (d, n) => { API.progress = d / n }); MODELS = got.MODELS; const miss = [...need].filter(n => !MODELS[n]); if (miss.length) throw Error('missing ' + miss.join(', '));
  const [paint, relief, rough, glowT, leafs, rockT] = await Promise.all([...[['paint', 1], ['relief'], ['roughness'], ['glow', 1], ['foliage', 1]].map(([n, s]) => tex(DIR + 'r18-atlas/' + n + '.webp', !!s)), GT('mountain-rock')]);
  const seen = new Set(); for (const [nm, m] of Object.entries(MODELS)) m.traverse(o => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = true; const q = o.material; if (seen.has(q)) return; seen.add(q); if (/foliage/.test(q.name)) { q.map = leafs; q.roughness = 1; q.color.setRGB(1.5, 1.42, 1.08); clayLeaves(THREE, q); q.alphaToCoverage = false; q.userData.leaf = true } else { q.map = paint; q.normalMap = relief; q.normalScale?.set(.68, .68); q.roughnessMap = rough; q.emissiveMap = glowT; q.emissiveIntensity = T.light === 'night' ? 1.5 : .2; q.roughness = max(.9, q.roughness); q.metalness = 0; clayWalls(THREE, q, { lean: 0 }) } q.needsUpdate = true });
  PR = makeProps(THREE, 4102); KIT = makeKit(THREE, PR, { rock: rockT }); KIT.rock.moss.value.set(T.moss[0]); KIT.rock.mossK.value = T.moss[1];
  const { rr, rnd, reseed, cover } = PR, { put } = KIT; reseed(R * 7 + T.id.length);
  terrain(await groundMat()); if (T.paved) paving(); edges();
  const linked = (c, same) => N4.filter(([a, b]) => { const n = at(c.u + a, c.v + b); return n && same(n) });

  /* what stands on the cells */
  for (const c of CELLS.values()) { const x = cx(c.u), z = cx(c.v), y = c.level * LV, id = idOf(c.u, c.v, 1), s = c.seed, sp = { id, y, turn: 0, size: 1 };
    if (isPlank(c)) KIT.boards(x, z, CELL / 2, y - .01, true, idOf(c.u, c.v), T.yard ? .92 : 1);
    if (c.prop === 'boulder') { reseed(1 + s * 1e5); const big = rr(.52, .66); put('rock', [x + rr(-.1, .1), y + big * .42, z + rr(-.1, .1)], [big * rr(.98, 1.14), big * rr(.74, 1.0), big * rr(.92, 1.08)], [rr(-.12, .12), rr(0, TAU), rr(-.12, .12)], tone(), id);
      for (let i = 0; i < 3; i++) { const a = rr(0, TAU), q = rr(.16, .30); put('rock', [x + cos(a) * .58, y + q * .42, z + sin(a) * .58], [q * 1.15, q * .9, q], [0, rr(0, TAU), 0], tone(), id) } for (const [a, b] of [[1, 0], [0, 1]]) { const n = at(c.u + a, c.v + b); if (n && (n.prop === 'boulder' || n.level > c.level + 1)) { const q = rr(.36, .48); put('rock', [x + a * CELL * .5, y + q * .5, z + b * CELL * .5], [q * 1.1, q * rr(.8, 1.05), q * 1.05], [0, rr(0, TAU), 0], tone(), id) } } }
    else if (c.prop === 'barricade') { const run = linked(c, n => n.prop === 'barricade'), hold = linked(c, n => !walk(n) && n.prop !== 'barricade' && n.prop !== 'tent'); KIT.palisade(x, z, CELL / 2, run.length ? run : hold.length ? [hold[0], hold[0].map(q => -q)] : [], H, id, { h: T.yard ? .92 : 1.12 }) }
    else if (c.prop === 'pillar') pillar(c, x, y, z, id, s, linked);
    else if (c.prop === 'tent') place(KIT.tent(s, T.tent), x, z, { ...sp, turn: c.u < 0 ? -.2 : Math.PI + .25, size: .98 });
    else if (c.prop === 'bones') place(KIT.bones(s), x, z, sp);
    else if (c.prop === 'crates') { place(model('hero-crate-stack'), x - .08, z - .06, { ...sp, turn: s * .5 - .25, size: 1.12 }); place(model('hero-crate'), x + .46, z + .48, { ...sp, turn: s * 2, size: .52 }) }
    else if (c.prop === 'barrel') { place(model('hero-barrel'), x - .16, z - .12, { ...sp, turn: s * 6, size: 1.02 }); place(model('hero-barrel'), x + .44, z + .36, { ...sp, turn: s * 3, size: .7 }) }
    else if (c.prop === 'sacks') place(model('kit-flour-sacks'), x - .15, z, { ...sp, turn: s * 2, size: .95 }); else if (c.prop === 'cart') place(model('street-wheelbarrow'), x, z, { ...sp, turn: -.5, size: .84 }); else if (c.prop === 'hay') place(model('street-hay-bales'), x, z, { ...sp, turn: s > .5 ? 0 : 1.57, size: .94 });
    else if (c.prop === 'lamp') { place(model('kit-street-lamp'), x, z, { ...sp, size: .92 }); if (NIGHT) glow(x + .25, y + 2.4, z + .25, 'warm', 3) } else if (c.prop === 'well') place(model('street-well'), x, z, { ...sp, turn: .78, size: .66 }); else if (c.prop === 'bench') place(model('street-bench'), x, z, { ...sp, turn: s > .5 ? 0 : 1.57, size: .82 }); else if (c.prop === 'flowerbox') { place(model('garden-flower-box'), x, z, { ...sp, turn: s > .5 ? 0 : 1.57, size: 1.02 }) }
    else if (c.k === 'cover' && !c.prop) growth(c, x, y, z, id, s);
    if (c.big?.anchor) { const X = x + CELL / 2, Z = z + CELL / 2, kind = c.big.kind, turn = abs(c.u) > abs(c.v) ? (c.u < 0 ? Math.PI / 2 : -Math.PI / 2) : c.v < 0 ? 0 : Math.PI; if (kind === 'vegstand') place(model('market-stall-produce'), X, Z, { id, y, turn, size: .86 }); else { const G = new THREE.Group(), t = model('shop-display-table'), b = model('shop-basket'), k = model('hero-crate'); G.add(KIT.canopy(kind === 'stallR')); t.scale.multiplyScalar(1.18); t.position.z = .35; G.add(t); b.position.set(-1.0, 0, 1.05); G.add(b); k.scale.multiplyScalar(.62); k.position.set(.95, 0, -.5); G.add(k); place(G, X, Z, { id, y, turn, size: .98 }) } } }
  function pillar(c, x, y, z, id, s, link) {
    if (T.pillar === 'mine') return KIT.mineProp(x, z, y, id); reseed(40 + s * 1e5);
    if (T.pillar !== 'hut') return void place(KIT.column(s, s < .45, T.light === 'night' ? '#d3d3cf' : '#cfc6b2'), x, z, { id, y, size: 1 });
    const wallH = (X, Z) => .62 + 1.15 * nz(X * .55 + 3, Z * .55 + 8), top = (X, Z) => max(.34, wallH(X, Z)), dirs = link(c, n => n.prop === 'pillar'), straight = dirs.length === 2 && dirs[0][0] === -dirs[1][0] && dirs[0][1] === -dirs[1][1];
    for (const [a, b] of dirs) KIT.wall([x, z], [x + a * CELL / 2, z + b * CELL / 2], H, t => top(x + a * t * CELL / 2, z + b * t * CELL / 2), .20, ROCK, id);
    if (!straight) { const h = dirs.length < 2 ? 1.75 : 2.25; for (let i = 0; i < 3; i++) put('block', [x, y + .13 + i * .24, z], [.30, .14, .30], [0, rr(-.1, .1), 0], tone(), id); KIT.bar('log', [x, y + .5, z], [x, y + h, z], .115, PR.mul(KIT.WOOD[2], .95), id); KIT.bar('stake', [x + .1, y + .5, z + .06], [x + .14, y + h * .82, z + .1], .075, KIT.WOOD[4], id); if (dirs.length > 1) { const [a, b] = dirs[0]; KIT.bar('log', [x - a * .2, y + h - .12, z - b * .2], [x + a * CELL * .92, y + h - .5, z + b * CELL * .92], .085, KIT.WOOD[1], id) } }
    for (let i = 0; i < 2; i++) { const a = rr(0, TAU), q = rr(.09, .17); put('block', [x + cos(a) * .55, y + q * .5, z + sin(a) * .55], [q * 1.3, q * .8, q], [rr(-.3, .3), rr(0, 3), rr(-.3, .3)], tone(), id) }
  }
  function growth(c, x, y, z, id, s) {
    if (COVER === 'mushrooms') { place(KIT.mushrooms(s), x, z, { id, y, size: 1.05 }); put('rock', [x - .35, y + .14, z - .3], [.34, .26, .28], [0, s * 6, 0], tone(), id) } else if (COVER === 'shards') { for (let i = 0; i < 5; i++) { const a = i * 1.3 + s * 6, q = rr(.17, .36); put('rock', [x + cos(a) * .36, y + q * .7, z + sin(a) * .36], [q * .72, q * 1.35, q * .7], [rr(-.3, .3), rr(0, 3), rr(-.3, .3)], tone(1.05), id) } }
    else { for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + s * 6; place(model('plant-tall-grass'), x + cos(a) * .34, z + sin(a) * .34, { id, y, turn: a, size: rr(.80, 1.02), shade: T.leaf || 0xd0cc98 }) } place(model('plant-bush'), x + .1, z - .1, { id, y, turn: s * 6, size: .27, shade: T.leaf }) }
  }
  rim(); outskirts(); if (T.garlands) garlands();
  for (const [u, v] of T.fires || []) { const c = at(u, v), y = (c?.level || 0) * LV, x = cx(u) + .52, z = cx(v) + .52; place(KIT.brazier(), x, z, { id: idOf(u, v, 1), y, size: .92 }); glow(x, y + 1.3, z, 'fire', 1.1) } for (const [u, v, y, k] of T.lights || []) glow(cx(u), lv(u, v) * LV + y, cx(v), k);
  for (const [n, u, v, t, s] of T.decor || []) place(model(n), cx(u), cx(v), { id: idOf(u, v, 1), y: lv(u, v) * LV, turn: t, size: s });
  if (T.crystals) for (const c of CELLS.values()) { const free = !c.prop && c.k === 'blocked', by = N4.some(([a, b]) => walk(at(c.u + a, c.v + b))); if (free && by && c.seed < .34 || c.ch === '#' && c.seed < .3) { const [a, b] = N4.find(([p, q]) => walk(at(c.u + p, c.v + q))) || [0, 0]; const o = KIT.crystals(c.seed, T.crystals), low = free && c.level > 1; o.traverse(q => { if (q.isMesh) { q.material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .25, emissive: T.crystals, emissiveIntensity: .55, side: THREE.DoubleSide, flatShading: true }) } }); place(o, cx(c.u) + a * (low ? .2 : .55), cx(c.v) + b * (low ? .2 : .55), { id: idOf(c.u, c.v, 1), y: c.level * LV, turn: c.seed * 6, size: low ? .8 : .7 }) } }
  if (T.bones) { let n = 0; for (const c of CELLS.values()) if (!c.prop && c.ch === 'n' && c.seed < .12 && n++ < 3) place(KIT.bones(c.seed), cx(c.u), cx(c.v), { id: idOf(c.u, c.v, 1), y: c.level * LV, turn: c.seed * 9 }) }
  littles(); KIT.flush(land);
  for (const o of [land, ...things.map(t => t.o)]) o.traverse(q => { if (!q.isMesh) return; if (q.userData.ids) swaps.push({ o: q, m: q.material, id: idAttr }); else if (q.userData.noid) swaps.push({ o: q, m: q.material, id: null }); else { const id = q.userData.id || NOID, k = id.join() + (q.material.userData.leaf ? 'L' : ''); swaps.push({ o: q, m: q.material, id: IDM.get(k) || IDM.set(k, idFlat(id, q.material.userData.leaf ? leafs : null)).get(k) }) } });
}
const IDM = new Map();
/* a town field ends at a low wall: it follows the edge between open and closed cells, with a post at every corner and end */
function rim() {
  const X = [...CELLS.values()].filter(c => c.ch === 'x'); if (!X.length) return; const open = (u, v) => { const c = at(u, v); return c && c.ch !== 'x' }, posts = new Map(), I = .24;
  for (const c of X) for (const [a, b] of N4) { if (!open(c.u + a, c.v + b)) continue; const tx = abs(b), tz = abs(a), ox = cx(c.u) + a * (CELL / 2 - I), oz = cx(c.v) + b * (CELL / 2 - I), id = idOf(c.u, c.v, 1);
    const end = e => { const q = at(c.u + tx * e, c.v + tz * e), go = q && q.ch === 'x' && open(c.u + tx * e + a, c.v + tz * e + b); if (go) return CELL / 2; const inner = !(q && q.ch === 'x'), l = inner ? CELL / 2 - I : CELL / 2 + I, px = ox + tx * e * l, pz = oz + tz * e * l; posts.set(px.toFixed(1) + ',' + pz.toFixed(1), [px, pz, id]); return l };
    const e0 = end(-1), e1 = end(1); KIT.wall([ox - tx * e0, oz - tz * e0], [ox + tx * e1, oz + tz * e1], () => c.level * LV, () => .5, .155, ROCK, id, { cap: true, course: .24 }) }
  for (const c of X) if (N4.filter(([a, b]) => open(c.u + a, c.v + b)).length > 1 && max(abs(c.u), abs(c.v)) >= R - 1) place(model('plant-bush-flowers'), cx(c.u), cx(c.v), { id: idOf(c.u, c.v, 1), y: c.level * LV, turn: c.seed * 6, size: .5 });
  for (const [x, z, id] of posts.values()) KIT.post(x, z, 0, .68, .23, ROCK, id);
}
/* beyond the field · far things show only while they are behind it, so nothing tall ever stands between the player and the fight */
function outskirts() {
  const { rr, rnd, reseed, pick } = PR, far = (o, x, z, opt) => place(o, x, z, { far: true, ...opt }); reseed(91);
  if (T.far === 'houses') { let i = 0; const D = EDGE + 3.9; for (let side = 0; side < 4; side++) for (const t of R > 5 ? [-.62, .06, .72] : [-.55, .5]) { const a = side * Math.PI / 2, lx = t * EDGE, x = side === 0 ? lx : side === 1 ? D : side === 2 ? -lx : -D, z = side === 0 ? -D : side === 1 ? lx : side === 2 ? D : -lx, n = HOUSES[i++ % HOUSES.length], door = n === 'building-house-tall-half' ? -Math.PI / 2 : 0; far(model(n), x, z, { y: 0, turn: -a + door, size: .86 }); if (NIGHT) { const g = side === 0 ? [x, z + 3.6] : side === 1 ? [x - 3.6, z] : side === 2 ? [x, z - 3.6] : [x + 3.6, z]; if (i % 2) glow(g[0], 2, g[1], 'warm', .7) } } }
  const set = TREES[T.far]; if (set) { let n = 0; for (let k = 0; k < 400 && n < (T.far === 'forest' ? 54 : T.far === 'houses' ? 12 : 36); k++) { const x = rr(-EDGE - 8, EDGE + 8), z = rr(-EDGE - 8, EDGE + 8), o = max(abs(x), abs(z)) - EDGE; if (o < (T.far === 'houses' ? 7.6 : 1.1) || o > 7 || things.some(t => t.far && hypot(t.x - x, t.z - z) < (T.far === 'forest' ? 2.3 : 2.9))) continue; const [m, s] = pick(set); far(model(m), x, z, { turn: rr(0, TAU), size: s * rr(.8, 1.12), shade: NIGHT ? 0xb8c4d8 : undefined }); n++ }
    for (let k = 0; k < 46; k++) { const x = rr(-EDGE - 7, EDGE + 7), z = rr(-EDGE - 7, EDGE + 7), o = max(abs(x), abs(z)) - EDGE; if (o < .9 || o > 7 || T.cliff === 'ashlar' && near(round(x / CELL), round(z / CELL)).level > 1) continue; place(MODELS[rnd() < .35 ? 'plant-bush-flowers' : 'plant-bush'].clone(), x, z, { turn: rr(0, 6), size: rr(.36, .62), far: o < 2.2 }) } }
  if (T.far !== 'houses') for (let k = 0; k < 90; k++) { const x = rr(-EDGE - 8, EDGE + 8), z = rr(-EDGE - 8, EDGE + 8), o = max(abs(x), abs(z)) - EDGE, q = rr(.18, T.far === 'cave' ? 1.0 : .62); if (o < q + .5) continue; KIT.put('rock', [x, H(x, z) + q * .35, z], [q * 1.2, q * rr(.7, 1.1), q], [rr(-.1, .1), rr(0, 6), rr(-.1, .1)], tone(), NOID) }
  if (T.yard) { const y = R - .1; far(model('war-archery-target'), cx(-2), -EDGE + .8, { turn: 0, size: 1, y: 0 }); far(model('war-archery-target'), cx(2), -EDGE + .8, { turn: 0, size: 1, y: 0 }); far(model('hero-weapon-rack'), -EDGE + .8, cx(-1), { turn: 1.57, size: .9, y: 0 }); far(model('war-training-dummy'), -EDGE + .8, cx(2), { turn: 1.57, size: .9, y: 0 }) }
}
/* festival: ropes of small paper lanterns between tall poles on the two rims behind the field */
function garlands() { const { Geo } = PR, HUES = ['#e8693a', '#f0b43c', '#d84a5a', '#5a9a8a'].map(h => col(h).toArray()); for (let side = 0; side < 4; side++) { const g = new Geo(), f = new Geo(), n = 4, D = EDGE - .5, Pp = t => side === 0 ? [t, -D] : side === 1 ? [D, t] : side === 2 ? [-t, D] : [-D, -t]; for (let i = 0; i <= n; i++) { const [x, z] = Pp(-D + 2 * D * i / n); g.tube([[x, 0, z], [x, 1.6, z], [x, 3.3, z]], t => .065 - .015 * t, col('#7a5636').toArray(), 5, 8); if (i === n) continue; const [X, Z] = Pp(-D + 2 * D * (i + 1) / n), pts = []; for (let k = 0; k <= 12; k++) { const t = k / 12, y = 3.22 - .75 * sin(t * Math.PI); pts.push([x + (X - x) * t, y, z + (Z - z) * t]) } g.tube(pts, .016, col('#4a3a2c').toArray(), 0, 5); for (let k = 1; k < 12; k += 2) { const q = pts[k], c = HUES[(k + i) % 4]; f.lathe(q[0], q[1] - .36, q[2], [[.05, 0], [.12, .06], [.145, .15], [.12, .24], [.05, .30], [0, .31]], (w, v) => PR.mul(c, .8 + .6 * sin(v * 3.1)), 12) } } const o = new THREE.Group(), a = g.build(PR.mat), b = f.build(new THREE.MeshBasicMaterial({ vertexColors: true })); b.material.color.setScalar(1.05); b.castShadow = false; o.add(a, b); place(o, 0, 0, { far: true, y: 0 }).userData.side = side; things[things.length - 1].x = Pp(0)[0]; things[things.length - 1].z = Pp(0)[1]; const [gx, gz] = Pp(0); glow(gx * .92, 2.6, gz * .92, 'warm', 1.1) } }
/* small growth and pebbles, thick on open ground and against every stone, none on roads, paving or mud */
function littles() {
  const { Geo, rr, rnd, reseed, cover, pick } = PR, g = new Geo(); reseed(303); const A = EDGE + 5.5, n = round(4 * A * A * 3.4);
  for (let i = 0; i < n; i++) { const x = rr(-A, A), z = rr(-A, A), u = round(x / CELL), v = round(z / CELL), c = near(u, v), out = !inside(u, v), L = c.level; if (!out && (c.k === 'slow' || isPaved(c) || isPlank(c))) continue; const y = H(x, z); if (abs(y - L * LV) > .12) continue; const path = T.path?.(u, v), k = rnd(), edge = c.k === 'blocked' || out;
    if (!T.grass) { if (k < .4) cover.stone(g, x, y, z, rr(.02, .07)); continue } if (path) { if (k < .22) cover.stone(g, x, y, z, rr(.02, .06)); else if (k < .27) cover.tuft(g, x, y, z, rr(.4, .7)); continue }
    if (k > T.grass * (edge ? .95 : .62)) continue; const s = edge ? 1.25 : .82; if (k < .5) cover.tuft(g, x, y, z, rr(.6, 1.05) * s); else if (k < .66) cover.clover(g, x, y, z, rr(.7, 1.1) * s); else if (k < .75) cover.bloom(g, x, y, z, rr(.7, 1) * s); else cover.stone(g, x, y, z, rr(.03, .08)) }
  if (!g.p.length) return; const m = g.build(PR.mat); m.userData.noid = true; m.castShadow = !NIGHT; land.add(m);
}

/* ---------- photographs ---------- */
const SHOTS = [], idle = () => new Promise(r => (window.requestIdleCallback ? requestIdleCallback(() => r(), { timeout: 400 }) : setTimeout(r, 30)));
const turn = (x, z, rot) => [[x, z], [-z, x], [-x, -z], [z, -x]][rot];
async function shoot(rot, calm) {
  root.rotation.y = -rot * Math.PI / 2; root.updateMatrixWorld(true); for (const t of things) { const [x, z] = turn(t.x, t.z, rot); t.o.visible = !t.far || min(x, z) < -EDGE * .92 && max(x, z) < EDGE * .98 }
  RR.shadowMap.autoUpdate = false; RR.shadowMap.needsUpdate = true; const W = round(2 * GX * K), Hh = round(2 * GY * K), cv = document.createElement('canvas'), ids = new Uint8Array(W * Hh * 4); cv.width = W; cv.height = Hh; const c = cv.getContext('2d');
  for (let y = -GY; y < GY; y += TILE) for (let x = -GX; x < GX; x += TILE) {
    const w = min(TILE, GX - x), h = min(TILE, GY - y), dx = round((x + GX) * K), dy = round((y + GY) * K), pw = round(w * K), ph = round(h * K); snap(x, y, w, h, c, dx, dy);
    idMode(true); idRT.setSize(pw, ph); frameCam(x, y, pw / K, ph / K); RR.setRenderTarget(idRT); RR.clear(); const sh = RR.shadowMap.enabled; RR.render(S, cam); RR.shadowMap.enabled = sh; idMode(false); const buf = new Uint8Array(pw * ph * 4); RR.readRenderTargetPixels(idRT, 0, 0, pw, ph, buf); for (let r = 0; r < ph; r++) { const o = ((dy + r) * W + dx) * 4; if (dy + r < Hh) ids.set(buf.subarray((ph - 1 - r) * pw * 4, (ph - 1 - r) * pw * 4 + min(pw, W - dx) * 4), o) } if (calm) await idle() }
  /* cut: one box per cell and kind, then a mask from the cell map */
  const box = new Map(); for (let y = 0, i = 0; y < Hh; y++) for (let x = 0; x < W; x++, i += 4) { const k = ids[i + 2]; if (!k || k > 2) continue; const key = ids[i] << 16 | ids[i + 1] << 8 | k, b = box.get(key); if (!b) box.set(key, [x, y, x, y]); else { if (x < b[0]) b[0] = x; else if (x > b[2]) b[2] = x; b[3] = y } }
  const T0 = { ground: null, things: [], tiles: new Map() }, cut = (key, [x0, y0, x1, y1]) => { const w = x1 - x0 + 1, h = y1 - y0 + 1, o = document.createElement('canvas'); o.width = w; o.height = h; const q = o.getContext('2d'), im = q.createImageData(w, h), A = key >> 16, B = key >> 8 & 255, Cc = key & 255; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = ((y0 + y) * W + x0 + x) * 4; if (ids[i] === A && ids[i + 1] === B && ids[i + 2] === Cc) im.data[(y * w + x) * 4 + 3] = 255 } q.putImageData(im, 0, 0); q.globalCompositeOperation = 'source-in'; q.drawImage(cv, x0, y0, w, h, 0, 0, w, h); return { pic: o, x: x0 / K - GX, y: y0 / K - GY, w: w / K, h: h / K } };
  let n = 0; for (const [key, b] of box) { const u = (key >> 16) - 64, v = (key >> 8 & 255) - 64, thing = (key & 255) === 2; if (b[2] - b[0] < 3 || b[3] - b[1] < 3) continue; if (!thing) { const L = lv(u, v); if (!L) continue; const [tu, tv] = turn(u, v, rot), low = [[-1, 0], [0, -1], [-1, -1], [-2, -1], [-1, -2], [-2, -2]].some(([a, d]) => { const q = turn(tu + a, tv + d, (4 - rot) & 3); return lv(q[0], q[1]) < L }); if (!low) continue; T0.tiles.set(kk(u, v), cut(key, b)) } else { const s = cut(key, b), [tx, tz] = turn(cx(u), cx(v), rot), c2 = at(u, v); s.dx = s.x - (tx - tz) / Math.SQRT2 * P; s.dy = s.y - (tx + tz) / Math.SQRT2 / 2 * P + c2.level * 2 * window.TerrainHeight.LEVEL_PX; s.u = u; s.v = v; s.big = !!c2.big?.anchor; T0.things.push(s) } if (calm && !(++n % 12)) await idle() }
  T0.ground = finish(cv); SHOTS[rot] = T0;
}
/* the miniature's soft edge: past the field the picture loses focus and sinks into the colour of the place */
function finish(cv) {
  const W = cv.width, Hh = cv.height, q = 6, w = Math.ceil(W / q), h = Math.ceil(Hh / q), mk = (a, b) => { const o = document.createElement('canvas'); o.width = a; o.height = b; return o }, small = mk(w, h), s = small.getContext('2d'); s.imageSmoothingQuality = 'high'; const half = mk(w * 2, h * 2); { const g = half.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(cv, 0, 0, w * 2, h * 2) } s.drawImage(half, 0, 0, w, h); const soft = mk(w, h), f = soft.getContext('2d'); f.globalAlpha = .2; for (const [a, b] of [[0, 0], [1.2, .6], [-1.2, -.6], [.6, -1.1], [-.6, 1.1]]) { f.globalAlpha = 1 / (++f.n || (f.n = 1)); f.drawImage(small, a, b) }
  const back = T.far === 'houses' ? .42 : T.far === 'cave' ? 1 : .62, mask = (near, farr) => { const o = mk(w, h), g = o.getContext('2d'), im = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = x * q / K - GX, Y = y * q / K - GY, a = (X / HW + Y / (HW / 2)) / 2, b = (Y / (HW / 2) - X / HW) / 2, d = hypot(max(0, abs(a) - R - .5) * (a < 0 ? back : 1), max(0, abs(b) - R - .5) * (b < 0 ? back : 1)), e = min(X + GX, GX - X, (Y + GY) * 1.4, (GY - Y) * 1.4) / 120; im.data[(y * w + x) * 4 + 3] = 255 * max(cl((d - near) / (farr - near)), farr > 3.4 ? cl(1.05 - e) : 0) } g.putImageData(im, 0, 0); return o };
  const c = cv.getContext('2d'); c.imageSmoothingQuality = 'high'; const m1 = mask(1.5, 4.2), sm = soft.getContext('2d'); sm.globalAlpha = 1; sm.globalCompositeOperation = 'destination-in'; sm.drawImage(m1, 0, 0); c.drawImage(soft, 0, 0, w, h, 0, 0, w * q, h * q);
  const m2 = mask(2.3, 5.4), g2 = m2.getContext('2d'); g2.globalCompositeOperation = 'source-in'; g2.fillStyle = T.beyond; g2.fillRect(0, 0, w, h); c.drawImage(m2, 0, 0, w, h, 0, 0, w * q, h * q); c.globalCompositeOperation = 'destination-over'; c.fillStyle = T.beyond; c.fillRect(0, 0, W, Hh); return cv;
}

Object.assign(API, { GX, GY, K, fill: T.beyond, ground: rot => SHOTS[rot]?.ground || null, things: rot => SHOTS[rot]?.things || [], tile: (u, v, rot) => SHOTS[rot]?.tiles.get(kk(u, v)) || null, sprite: () => null, scenery: () => [], has: rot => !!SHOTS[rot] });
let queue = Promise.resolve(); API.want = rot => { if (!SHOTS[rot] && !API.busy?.[rot]) { (API.busy ||= {})[rot] = 1; queue = queue.then(() => SHOTS[rot] || shoot(rot, false)).then(() => window.FieldRepaint?.()) } };
try {
  const t0 = performance.now(); await build(); if (bad) throw Error('drawing failed');
  if (window.FieldLive) {   /* ?cam=3d · the place is drawn live instead of photographed */
    const { live } = await import('./field-live-gl.js?v=v98.1564'); const gl = live({ THREE, S, root, land, things, RR, LIGHT, T, CELL, LV, P, R, EDGE, OUT, H, lv, inside, MODELS, PR, TREES, NIGHT });
    API.stats = { load: round(performance.now() - t0), live: gl.stats }; FieldLive.start(gl); FieldLive.gl.scene(); if (bad || RR.getContext().isContextLost()) { FieldLive.on = false; throw Error('live drawing failed') }
    API.ready = true; API.settle(true);
  } else {
  const t1 = performance.now(), first = window.FieldR18Rot?.() || 0; await shoot(first, false); if (bad || RR.getContext().isContextLost()) throw Error('drawing failed');
  API.ready = true; window.FieldRepaint?.(); API.stats = { load: round(t1 - t0), shoot: round(performance.now() - t1), things: things.length, calls: RR.info.render.calls }; API.settle(true);
  (async () => { if (!/[?&]one=1/.test(location.search)) for (const d of [1, 3, 2]) { const r = (first + d) & 3; await idle(); if (!SHOTS[r] && !API.busy?.[r]) { (API.busy ||= {})[r] = 1; await (queue = queue.then(() => shoot(r, true))) } }
    else return; API.stats.all = round(performance.now() - t0); await queue; post.rt.dispose(); idRT.dispose(); S.traverse(o => { o.geometry?.dispose?.() }); RR.dispose(); RR.forceContextLoss?.(); API.done4 = true })().catch(e => console.warn('field-r19', e));
  }
} catch (e) { console.warn('field-r19: 2D field instead', e); API.failed = String(e); API.settle(false) }
