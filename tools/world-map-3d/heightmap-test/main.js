const MEANS = ASSETS.means;
const KM = 1.15387, PW = 1596, PH = 1124, W_KM = PW * KM, H_KM = PH * 1.146;
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.outputEncoding = THREE.sRGBEncoding;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const SKY = new THREE.Color(0x9fb6cf);
scene.background = SKY; scene.fog = new THREE.Fog(SKY, 900, 3200);
const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.02, 8000);
const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; controls.minDistance = 0.3; controls.maxDistance = 3200; controls.maxPolarAngle = Math.PI * 0.49;

const loadImg = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = src; });
function tex(img, { repeat = false, srgb = true } = {}) {
  const t = new THREE.Texture(img); t.needsUpdate = true;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  t.encoding = srgb ? THREE.sRGBEncoding : THREE.LinearEncoding;
  t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}
// value noise and ridged noise (sharp crests on the fine ground near the camera)
const hash = (x, y) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1); return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 2 - 1; };
const ridged = (x, z) => { let s = 0, amp = 1, f = 1 / 2.2, w = 1; for (let o = 0; o < 4; o++) { let n = 1 - Math.abs(vn(x * f + o * 17.3, z * f * 0.7 - o * 9.1)); n *= n; s += n * amp * w; w = Math.min(1, n * 1.6); amp *= 0.5; f *= 2.1; } return s; };

let uni, HGT, hAt;
(async () => {
  const im = {}; for (const k of ['paint', 'height', 'rock', 'snow', 'normal']) im[k] = await loadImg(ASSETS[k]);
  const c = document.createElement('canvas'); c.width = PW; c.height = PH; const g = c.getContext('2d'); g.drawImage(im.height, 0, 0);
  const d = g.getImageData(0, 0, PW, PH).data; HGT = new Float32Array(PW * PH);
  for (let i = 0; i < HGT.length; i++) HGT[i] = (d[i * 4] * 256 + d[i * 4 + 1]) / 65535 * 76 - 6;
  // smooth (cubic) read of the height picture, in page km
  const at = (i, j) => HGT[Math.min(PH - 1, Math.max(0, j)) * PW + Math.min(PW - 1, Math.max(0, i))];
  const cub = (p0, p1, p2, p3, t) => p1 + 0.5 * t * (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0)));
  hAt = (x, z) => {
    const u = (x / W_KM + 0.5) * PW - 0.5, v = (z / H_KM + 0.5) * PH - 0.5, i = Math.floor(u), j = Math.floor(v), fx = u - i, fy = v - j;
    const r = k => cub(at(i - 1, j + k), at(i, j + k), at(i + 1, j + k), at(i + 2, j + k), fx);
    return cub(r(-1), r(0), r(1), r(2), fy);
  };
  const fine = (x, z, h) => { const m = Math.min(1, Math.max(0, (h - 8) / 14)); return m > 0 ? m * 2.2 * (ridged(x, z) - 0.6) : 0; };
  window.HEIGHT_AT = (x, z) => hAt(x, z);

  // the whole region: one mesh, about 1.5 km between points
  const SX = 1200, SZ = Math.round(SX * H_KM / W_KM);
  const geo = new THREE.PlaneGeometry(W_KM, H_KM, SX, SZ); geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setY(i, hAt(pos.getX(i), pos.getZ(i)));
  geo.computeVertexNormals();

  const L = new THREE.Vector3(-0.55, 0.62, -0.55).normalize();
  uni = {
    uPaint: { value: tex(im.paint) }, uNorm: { value: tex(im.normal, { srgb: false }) }, tRock: { value: tex(im.rock, { repeat: true }) }, tSnow: { value: tex(im.snow, { repeat: true }) },
    uMR: { value: new THREE.Vector3(...MEANS.rock.map(c => Math.pow(c, 2.2))) }, uMS: { value: new THREE.Vector3(...MEANS.snow.map(c => Math.pow(c, 2.2))) },
    uSize: { value: new THREE.Vector2(W_KM, H_KM) }, uSun: { value: L }, uTime: { value: 0 }, uDetail: { value: 1 },
    uPatch: { value: new THREE.Vector4(0, 0, 1, 0) }, uIsP: { value: 0 },
    fogColor: { value: scene.fog.color }, fogNear: { value: scene.fog.near }, fogFar: { value: scene.fog.far }
  };
  const mk = isP => new THREE.ShaderMaterial({ uniforms: Object.assign({}, uni, { uIsP: { value: isP } }), fog: true, vertexShader: VS, fragmentShader: FS, extensions: { derivatives: true },
    polygonOffset: !!isP, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  scene.add(new THREE.Mesh(geo, mk(0)));

  // fine ground that follows the camera: 60 km, ~0.2 km between points, sharp crests on the mountains; built a few rows per frame so moving never stalls
  const PN = 300, PS = 30;
  const idx = []; for (let j = 0; j < PN; j++) for (let i = 0; i < PN; i++) { const a = j * (PN + 1) + i, b = a + 1, cc = a + PN + 1, dd = cc + 1; idx.push(a, cc, b, b, cc, dd); }
  const mkG = () => { const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.BufferAttribute(new Float32Array((PN + 1) ** 2 * 3), 3)); g2.setAttribute('uv', new THREE.BufferAttribute(new Float32Array((PN + 1) ** 2 * 2), 2)); g2.setAttribute('normal', new THREE.BufferAttribute(new Float32Array((PN + 1) ** 2 * 3), 3)); g2.setIndex(idx); return g2; };
  const pg = [mkG(), mkG()]; let cur = 0, job = null;
  const patch = new THREE.Mesh(pg[0], mk(1)); patch.visible = false; patch.frustumCulled = false; scene.add(patch);
  window.patchTick = () => {
    const t = controls.target, dist = camera.position.distanceTo(t);
    if (true || dist > 90 || uni.uDetail.value < 0.5) { patch.visible = false; uni.uPatch.value.w = 0; job = null; return; }
    if (!job && (!patch.visible || Math.max(Math.abs(t.x - uni.uPatch.value.x), Math.abs(t.z - uni.uPatch.value.y)) > PS * 0.35)) job = { g: pg[1 - cur], cx: Math.round(t.x), cz: Math.round(t.z), row: 0 };
    if (!job) return;
    const P = job.g.attributes.position.array, U = job.g.attributes.uv.array, t0 = performance.now();
    while (job.row <= PN && performance.now() - t0 < 6) {
      const z = job.cz - PS + 2 * PS * job.row / PN;
      for (let i = 0; i <= PN; i++) {
        const x = job.cx - PS + 2 * PS * i / PN, k = job.row * (PN + 1) + i, h = hAt(x, z), e = Math.min(i, PN - i, job.row, PN - job.row) / PN * 2 * PS;
        P[k * 3] = x; P[k * 3 + 1] = h + fine(x, z, h) * Math.min(1, e / 6); P[k * 3 + 2] = z; U[k * 2] = x / W_KM + 0.5; U[k * 2 + 1] = 0.5 - z / H_KM;
      }
      job.row++;
    }
    if (job.row > PN) { job.g.attributes.position.needsUpdate = job.g.attributes.uv.needsUpdate = true; job.g.computeVertexNormals(); patch.geometry = job.g; cur = pg.indexOf(job.g); uni.uPatch.value.set(job.cx, job.cz, PS, 1); patch.visible = true; job = null; }
  };
  window.PATCH_DONE = () => !job;
  document.getElementById('loading').remove();
  setView(VIEWS[0]); animate(); window.READY = true;
})();

const VS = `
varying vec2 vUv; varying vec3 vW; varying vec3 vN;
#include <fog_pars_vertex>
void main(){ vUv = uv; vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vN = normalize(normal); vec4 mvPosition = viewMatrix*w; gl_Position = projectionMatrix*mvPosition;
  #include <fog_vertex>
}`;
const FS = `
uniform sampler2D uPaint, tRock, tSnow, uNorm; uniform vec3 uMR, uMS, uSun; uniform vec2 uSize; uniform float uTime, uDetail, uIsP; uniform vec4 uPatch;
varying vec2 vUv; varying vec3 vW; varying vec3 vN;
#include <fog_pars_fragment>
vec4 two(sampler2D t, vec2 p, float s){ vec4 a = texture2D(t, p*s); vec4 b = texture2D(t, mat2(.8,-.6,.6,.8)*p*s*0.23 + vec2(.37,.11)); return mix(a, b, 0.35); }
vec4 tri(sampler2D t, vec3 p, vec3 n, float s){ vec3 bw = pow(abs(n), vec3(4.)); bw /= dot(bw, vec3(1.)); return two(t, p.zy, s)*bw.x + two(t, p.xz, s)*bw.y + two(t, p.xy, s)*bw.z; }
void main(){
  vec2 dd = abs(vW.xz - uPatch.xy) - uPatch.zz; float ins = max(dd.x, dd.y);
  if(uIsP > 0.5){ if(uPatch.w < 0.5 || ins > 0.) discard; } else if(uPatch.w > 0.5 && ins < -0.6) discard;
  vec3 paint = texture2D(uPaint, vUv).rgb;
  vec3 N = normalize(vN);
  vec3 Nt = texture2D(uNorm, vUv).xyz*2. - 1.;   /* the finer eroded relief (gullies and spurs at ~0.6 km) as a normal map */
  N = normalize(mix(N, normalize(Nt), 0.9*step(0.3, vW.y)));
  float slope = 1. - N.y, y = vW.y;
  float water = smoothstep(.04, .14, paint.b - max(paint.r, paint.g)*1.1) * step(y, 0.6);
  float dist = length(cameraPosition - vW);
  float k = uDetail*(1. - smoothstep(40., 160., dist));
  // plains: the painting is the skin, gently lit by the land's own slope
  float base = max(dot(N, uSun), 0.);
  vec3 col = paint*(0.80 + 0.32*(base - 0.55));
  // mountains: the painting's colour without its painted shading, x rock / snow texture, lit by the 3D sun on every side
  float mw = max(smoothstep(.34, .62, slope), smoothstep(12., 24., y))*(1. - water);
  if(mw > 0.01){
    vec3 cb = texture2D(uPaint, vUv, 4.5).rgb; float lb = dot(cb, vec3(.3,.59,.11));
    vec3 rockC = mix(vec3(.21,.15,.10), cb*(0.17/max(lb,.02)), .4);
    vec4 rk = tri(tRock, vW, N, 1./.15);
    vec3 ratio = mix(vec3(1.), min(rk.rgb/uMR, vec3(3.)), max(k, .35));
    // snow: the north is white to the foot of the ranges, going south only the high tops keep it; steep faces shed it
    float snl = mix(6., 40., 1. - vUv.y);
    float sw = smoothstep(snl, snl + 6., y + (rk.a - .5)*6.)*smoothstep(.55, .3, slope + (rk.a - .5)*.15);
    vec4 sn = two(tSnow, vW.xz, 1./.2);
    float h = mix(rk.a*1.4, sn.a*.15, sw);
    vec3 n = N;
    if(k > .001){
      vec3 dpx = dFdx(vW), dpy = dFdy(vW); float dhx = dFdx(h), dhy = dFdy(h);
      vec3 r1 = cross(dpy, N), r2 = cross(N, dpx); float det = dot(dpx, r1);
      float tpp = length(fwidth(vW))/0.12*1024.;
      n = normalize(abs(det)*N - 0.42*k*sign(det)*(dhx*r1 + dhy*r2)/(1. + tpp*tpp*0.08));
    }
    float lit = max(dot(n, uSun), 0.), sky = .5 + .5*n.y;
    vec3 Lc = vec3(.17,.16,.16)*sky + vec3(1.,.9,.75)*lit;
    vec3 rc = rockC*ratio*Lc*1.6;
    vec3 sc = vec3(.78,.80,.86)*mix(vec3(1.), sn.rgb/uMS, .5*max(k,.3))*(vec3(.24,.25,.30)*sky + vec3(.95,.92,.85)*lit)*1.25;
    col = mix(col, mix(rc, sc, sw), mw);
  }
  if(water > .3){ vec3 v = normalize(cameraPosition - vW); vec3 hv = normalize(v + uSun);
    float rip = (sin(vW.x*40. + uTime*1.3)*sin(vW.z*37. - uTime)*.5 + .5)*(1. - smoothstep(3., 20., dist)) + .3;
    col += water*pow(max(hv.y, 0.), 180.)*rip*.25; }
  gl_FragColor = vec4(col, 1.);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
  #include <fog_fragment>
}`;

// views (page km: x east, z south; 0,0 = middle of the painting)
const px2 = (u, v) => [(u / PW - 0.5) * W_KM, 0, (v / PH - 0.5) * H_KM];
const VIEWS = [
  { name: 'ทั้งภาค', t: px2(800, 560), d: 1900, pol: 0.62, az: 0 },
  { name: "Nor'Qrad (~150 กม.)", t: px2(1280, 330), d: 260, pol: 0.95, az: 0.5 },
  { name: 'สันเขา (~30 กม.)', t: px2(1250, 300), d: 45, pol: 1.08, az: 0.8 },
  { name: 'ใกล้ภูเขา (~12 กม.)', t: px2(1300, 360), d: 16, pol: 1.05, az: 0.3 },
  { name: 'ที่ราบกลาง', t: px2(820, 520), d: 160, pol: 1.05, az: -0.3 },
  { name: 'แดนเหนือ', t: px2(380, 200), d: 300, pol: 0.95, az: 0.2 },
  { name: "ลาวา Chel'Koranor", t: px2(880, 1040), d: 160, pol: 0.95, az: 0.1 },
];
function setView(v) {
  const ty = window.HEIGHT_AT ? window.HEIGHT_AT(v.t[0], v.t[2]) : 0;
  controls.target.set(v.t[0], ty, v.t[2]);
  const s = v.d * Math.sin(v.pol);
  camera.position.set(v.t[0] + s * Math.sin(v.az), ty + v.d * Math.cos(v.pol), v.t[2] + s * Math.cos(v.az));
  controls.update();
}
window.setView = setView; window.VIEWS = VIEWS;
const vbox = document.getElementById('views');
VIEWS.forEach(v => { const b = document.createElement('button'); b.textContent = v.name; b.onclick = () => setView(v); vbox.appendChild(b); });
const bD = document.getElementById('bDetail');
bD.onclick = () => { uni.uDetail.value = 1 - uni.uDetail.value; bD.classList.toggle('on', uni.uDetail.value > 0.5); bD.textContent = 'texture ภูเขา: ' + (uni.uDetail.value ? 'เปิด' : 'ปิด'); };
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });
let frames = 0, last = performance.now(), fps = 0;
function drawOnce(t) {
  uni.uTime.value = t / 1000; controls.update(); window.patchTick();
  const ty = window.HEIGHT_AT(camera.position.x, camera.position.z); if (camera.position.y < ty + 0.1) camera.position.y = ty + 0.1;
  renderer.render(scene, camera);
}
window.drawOnce = drawOnce;
function animate(t = 0) {
  if (window.PAUSE) return;
  requestAnimationFrame(animate); drawOnce(t);
  frames++; const now = performance.now();
  if (now - last > 500) { fps = frames * 1000 / (now - last); frames = 0; last = now;
    const alt = camera.position.y - window.HEIGHT_AT(camera.position.x, camera.position.z);
    document.getElementById('stats').textContent = `FPS ${fps.toFixed(0)} · ความสูงกล้อง ${alt.toFixed(1)} กม.`; }
}
