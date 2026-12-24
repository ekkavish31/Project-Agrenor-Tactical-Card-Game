/* v98.1546 · the R18 look on a battle field (TRIAL · layouts and the on/off rule: js/field-r18-layouts.js).
   The battle engine stays a 2D canvas: people, monsters, HUD, spells and the painter's order do not change. What changes is what the field is made of. A real 3D scene (three.js,
   the Fernvale R18 materials, light and shadow) is built once and photographed from the battle's own camera (45° round, 30° down, same px per metre) into
     · one ground picture per camera turn: soil, grass, stones, low plants, every shadow
     · one cut-out picture per standing thing and turn (plants, scarecrow, hay, fence posts, trees), so fighters still walk in front of and behind each of them
   After the photographs the 3D scene costs nothing per frame. If WebGL or a file fails, FieldR18.ready stays false and js/field-host.js draws the 2D field as before (same cells, same rules).
   js/field-host.js asks: ground(rot) · sprite(cell, rot) · scenery(rot). */
import { loadModels } from './town3d/scene.js';
import { texture3d } from './town3d/fetch3d.js';
import { makeProps } from './field-r18-props.js';

const L = window.FieldR18Layout, HW = 28 * window.FIELD_K, HH = HW / 2, CELL = 1.592, P = HW * Math.SQRT2 / CELL;   /* CELL = metres per battle cell, so that people and houses keep the size they have to each other in the 3D town · P = field px per metre */
const DIR = 'assets/village-town/battle-r18/', TAU = Math.PI * 2, EDGE = (L.R + .5) * CELL, GX = 1500, GY = 900;   /* GX, GY: half the size of the ground picture, field px */
const { THREE, GLTFLoader } = window.THREE3;
const API = window.FieldR18; 

/* ---------- the photo camera ---------- */
const K = matchMedia('(pointer: coarse)').matches ? 1 : (window.devicePixelRatio || 1) > 1.2 ? 1.5 : 1.25   /* picture pixels per field px: four ground pictures are kept, about 34 MB each at 1.25 */, TILE = 1000, GUT = 24;
let bad = null;
const R = new THREE.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
R.setPixelRatio(1); R.setClearColor(0, 0); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.debug.onShaderError = (gl, prog, vs, fs) => { bad = gl.getShaderInfoLog(fs) || gl.getShaderInfoLog(vs) || 'link'; console.warn('field-r18 shader', bad.slice(0, 600)) }; R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.NoToneMapping;
const S = new THREE.Scene(), root = new THREE.Group(), ground = new THREE.Group(); S.add(root); root.add(ground);
const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 400), DV = new THREE.Vector3(1, Math.tan(Math.PI / 6) * Math.SQRT2, 1).normalize();
cam.position.copy(DV).multiplyScalar(200); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
/* late-summer sun, from the upper left of the picture whichever way the field is turned (the 2D people are painted with that light) */
const sun = new THREE.DirectionalLight(0xffe2b8, 3.35), hemi = new THREE.HemisphereLight(0xc3d5f0, 0xb99a68, 1.95), fill = new THREE.DirectionalLight(0xbfd2ff, .45);
sun.position.set(-26, 62, 34); fill.position.set(40, 30, -10); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = 4; Object.assign(sun.shadow.camera, { left: -27, right: 27, top: 27, bottom: -27, near: 1, far: 170 });
S.add(sun, sun.target, hemi, fill);

/* colour + depth → contact shading, tone curve and the R18 day grade, alpha kept */
const post = (() => {
  const rt = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, depthBuffer: true, samples: 4 }); rt.depthTexture = new THREE.DepthTexture(16, 16, THREE.UnsignedIntType);
  const m = new THREE.ShaderMaterial({ uniforms: { src: { value: rt.texture }, dep: { value: rt.depthTexture }, res: { value: new THREE.Vector2() }, rng: { value: 399 }, k: { value: K } }, depthTest: false, depthWrite: false, transparent: true, blending: THREE.NoBlending,
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 v;uniform sampler2D src,dep;uniform vec2 res;uniform float rng,k;
    float d(vec2 q){return texture2D(dep,q).r;}
    vec3 aces(vec3 c){c*=1.18/.6;mat3 A=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);c=A*c;vec3 a=c*(c+.0245786)-.000090537,b=c*(.983729*c+.4329510)+.238081;return clamp(B*(a/b),0.,1.);}
    void main(){vec4 s=texture2D(src,v);if(s.a<.004){gl_FragColor=vec4(0.);return;}
      vec3 c=s.rgb/s.a;float z=d(v);vec2 px=k/res;
      float dx=clamp((d(v+vec2(px.x,0.))-d(v-vec2(px.x,0.)))*.5,-.0004,.0004),dy=clamp((d(v+vec2(0.,px.y))-d(v-vec2(0.,px.y)))*.5,-.0004,.0004),occ=0.;
      for(int j=0;j<20;j++){float a=float(j)*2.39996,r=2.+15.*sqrt((float(j)+.5)/20.);vec2 o=vec2(cos(a),sin(a))*r;float sep=(z+dx*o.x+dy*o.y-d(v+o*px))*rng;occ+=smoothstep(.03,.16,sep)*(1.-smoothstep(.55,1.5,sep));}
      c*=1.-.40*clamp(occ/9.,0.,1.);
      c=aces(c);c=mix(c*12.92,1.055*pow(max(c,vec3(.0031308)),vec3(1./2.4))-.055,step(.0031308,c));
      float l=dot(c,vec3(.2126,.7152,.0722)),sh=1.-smoothstep(.06,.51,l),li=smoothstep(.27,.90,l);
      c=mix(vec3(l),c,1.05)*max(0.,(l+.065*sin(3.14159*l)*(l-.34))/max(.002,l));
      c*=1.+vec3(-.05,-.012,.10)*sh+vec3(.11,.055,-.045)*li;
      gl_FragColor=vec4(clamp(c,0.,1.)*s.a,s.a);}` });
  const sc = new THREE.Scene(), c = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); sc.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m));
  return { rt, run() { m.uniforms.res.value.set(rt.width, rt.height); R.setRenderTarget(null); R.render(sc, c) } };
})();
/* photograph the rectangle x0…x0+w, y0…y0+h (field px round the middle of the field, y down) onto a 2D context at (dx, dy) */
function snap(x0, y0, w, h, ctx, dx, dy) {
  const W = Math.ceil((w + 2 * GUT) * K), H = Math.ceil((h + 2 * GUT) * K), gw = W / K, gh = H / K;
  if (post.rt.width !== W || post.rt.height !== H) { post.rt.setSize(W, H); R.setSize(W, H, false) }
  cam.left = (x0 - GUT) / P; cam.right = (x0 - GUT + gw) / P; cam.top = -(y0 - GUT) / P; cam.bottom = -(y0 - GUT + gh) / P; cam.updateProjectionMatrix();
  R.setRenderTarget(post.rt); R.clear(); R.render(S, cam); post.run();
  const g = Math.round(GUT * K), cw = Math.round(w * K), ch = Math.round(h * K); ctx.drawImage(R.domElement, g, g, cw, ch, dx, dy, cw, ch);
}

/* ---------- materials ---------- */
const tex = async (u, srgb, rep) => { const t = await texture3d(THREE, u); if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; else t.flipY = false; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t };
const F = n => '(' + Number(n).toFixed(3) + ')', cx = u => u * CELL;   /* middle of cell u, metres */
const BED = L.beds.map(u => [cx(u) - CELL / 2, cx(u) + CELL / 2]).reduce((o, b) => { const p = o[o.length - 1]; if (p && Math.abs(p[1] - b[0]) < .01) p[1] = b[1]; else o.push([...b]); return o }, []);   /* neighbouring soil columns become one bed */
const LANE = { x: -(EDGE + 4.1), w: 1.45 };   /* the cart lane beyond the west fence */
const SW = CELL * .55, ZB = EDGE + .15;   /* beds run the length of the field */
const beyond = { south: [EDGE + 3.0, EDGE + 17], north: [-EDGE - 17, -EDGE - 3.2] };   /* more pumpkins one way, ripe wheat the other */
const inBed = (x, z, g = 0) => Math.abs(z) < ZB + g && BED.some(b => x > b[0] + .10 - g && x < b[1] - .10 + g);
const ridge = (x, z) => { let m = 0; if (Math.abs(z) < ZB + .2) for (const b of BED) { const e = Math.min(x - b[0] - .08, b[1] - .08 - x, ZB - Math.abs(z)); if (e > 0) { const n = 6, t = (x - b[0]) / (b[1] - b[0]) * n; m = Math.min(1, e / .22) * (.035 + .085 * Math.pow(Math.abs(Math.sin(t * Math.PI)), .8)) } } return m };

async function groundMat() {
  const G = 'assets/terrain/ground/', [grass, clover, moss, worn, dirt, soil] = await Promise.all(['grass-lush', 'grass-clover', 'moss', 'grass-worn', 'dirt', 'soil-dark'].map(n => tex(G + n + '.webp', true, true)));
  const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, vertexColors: false });
  const beds = BED.map(b => `bd=max(bd,min(min(p.x-${F(b[0])},${F(b[1])}-p.x),${F(ZB)}-abs(p.y)));`).join('');
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { g1: { value: grass }, g2: { value: clover }, g3: { value: moss }, g4: { value: worn }, g5: { value: dirt }, g6: { value: soil }, spots: { value: SPOTS } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 gp;').replace('#include <begin_vertex>', '#include <begin_vertex>\ngp=position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 gp;uniform sampler2D g1,g2,g3,g4,g5,g6;uniform vec3 spots[${SPOTS.length}];
      float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}`)
    .replace('#include <map_fragment>', `vec2 p=gp.xz,q=mat2(.8,-.6,.6,.8)*p;float broad=nn(p*.23+7.),med=nn(p*.75),fine=nn(p*4.),grit=nn(p*17.);
      vec3 gr=mix(texture2D(g1,p/2.9).rgb,texture2D(g2,q/3.6).rgb,smoothstep(.28,.79,med));
      gr=mix(gr,texture2D(g3,q/3.).rgb,smoothstep(.40,.77,broad)*.55);gr=mix(gr,texture2D(g4,p/3.1).rgb,smoothstep(.49,.82,med)*.40);
      gr=mix(gr,vec3(dot(gr,vec3(.2126,.7152,.0722))),.08);gr*=mix(vec3(.74,.80,.55),vec3(1.10,1.03,.76),broad)*mix(.90,1.10,fine);
      vec3 dt=texture2D(g5,q/1.75).rgb,so=mix(texture2D(g6,p/1.9).rgb*1.25,dt*vec3(.62,.47,.33),.62)*mix(.78,1.20,grit*.5+fine*.5)*mix(.90,1.10,broad);
      float nz=(med-.5)*.26+(fine-.5)*.20,bd=-9.;${beds}
      float path=smoothstep(.45,.80,nn(p*vec2(1.5,.5)+3.)+.12*fine)*(1.-smoothstep(-.1,.4,bd))*step(abs(p.x),${F(EDGE)})*step(abs(p.y),${F(EDGE)});
      vec3 c=mix(gr,mix(gr*.8,texture2D(g4,p/2.2).rgb*vec3(1.0,.90,.70),.6),path*.55);
      c=mix(c,c*.70,smoothstep(-.42,-.05,bd+nz)*(1.-smoothstep(-.05,.12,bd+nz)));
      c=mix(c,so*mix(.60,1.20,smoothstep(.0,.115,gp.y)),smoothstep(-.03,.13,bd+nz));
      float ln=${F(LANE.w)}-abs(p.x-(${F(LANE.x)})-.35*sin(p.y*.22))+nz*1.8,tr=smoothstep(.30,.05,abs(abs(p.x-(${F(LANE.x)})-.35*sin(p.y*.22))-.72));
      vec3 ea=mix(dt,texture2D(g4,q/2.4).rgb,.18)*vec3(1.02,.88,.70)*mix(.84,1.12,broad)*mix(.88,1.10,fine);ea=mix(ea,ea*vec3(.76,.72,.67),tr*.6);ea=mix(ea,gr,smoothstep(.55,.8,nn(p*1.7+3.))*smoothstep(.5,.0,abs(p.x-(${F(LANE.x)})-.35*sin(p.y*.22)))*.7);
      c=mix(c,ea,smoothstep(-.15,.35,ln));
      float fs=min(p.y-${F(beyond.south[0])},${F(beyond.south[1])}-p.y)+nz,fn=min(p.y-(${F(beyond.north[0])}),${F(beyond.north[1])}-p.y)+nz;fs=min(fs,p.x-(${F(LANE.x + 2.2)}));fn=min(fn,p.x-(${F(LANE.x + 2.2)}));
      float fr=.5+.5*sin(p.x*3.94784);c=mix(c,so*mix(.66,1.18,fr),smoothstep(-.1,.25,fs));c=mix(c,so*vec3(1.35,1.22,.90)*mix(.72,1.12,fr),smoothstep(-.1,.25,fn));
      float con=1.;for(int i=0;i<${SPOTS.length};i++){float r=length(p-spots[i].xy)/spots[i].z;con*=1.-.26*(1.-smoothstep(.35,1.15,r));}
      diffuseColor.rgb=c*con;`);
  };
  return m;
}
const SPOTS = [];   /* soft contact darkening under every standing thing: x, z, radius */

/* ---------- the farm ---------- */
const things = [];   /* everything that stands: { o, u, v, cell?, big?, sway?, far? } u, v in field cells */
const uvOf = (x, z) => ({ u: x / CELL + .5, v: z / CELL + .5 });
function stand(o, x, z, opt = {}) { o.position.set(x, opt.y || 0, z); root.add(o); const t = { o, ...uvOf(x, z), ...opt }; things.push(t); SPOTS.push(new THREE.Vector3(x, z, opt.spot || .8)); return t }

async function build() {
  const NAMES = ['wall-fence-picket', 'wall-fence-picket-post', 'wall-fence-picket-gate', 'street-hay-bales', 'street-wheelbarrow', 'hero-barrel', 'shop-basket', 'building-farmhouse-long', 'tree-round', 'tree-broadleaf', 'plant-bush', 'plant-bush-flowers'];
  THREE.DefaultLoadingManager.setURLModifier(u => /battle-r18\/.*r18-atlas\/\w+\.png$/.test(u) ? u.replace(/\.png$/, '.webp') : u);
  const { MODELS, info } = await loadModels(THREE, GLTFLoader, NAMES, n => ({ glb: DIR + 'models/' + n + '.glb.gz', site: null }), (d, n) => { API.progress = d / n });
  const miss = NAMES.filter(n => !MODELS[n]); if (miss.length) throw Error('missing ' + miss.join(', '));
  const [paint, relief, rough, glow, leafs] = await Promise.all([['paint', 1], ['relief'], ['roughness'], ['glow', 1], ['foliage', 1]].map(([n, s]) => tex(DIR + 'r18-atlas/' + n + '.webp', !!s)));
  const seen = new Set(); for (const m of Object.values(MODELS)) m.traverse(o => { const q = o.isMesh && o.material; if (!q || seen.has(q)) return; seen.add(q); if (/foliage/.test(q.name)) { q.map = leafs; q.roughness = 1; q.color.setRGB(1.72, 1.62, 1.22); } else { q.map = paint; q.normalMap = relief; q.roughnessMap = rough; q.emissiveMap = glow; q.emissiveIntensity = .35; q.roughness = Math.max(.9, q.roughness); q.metalness = 0 } q.alphaToCoverage = false; q.needsUpdate = true });
  MODELS['street-hay-bales'].traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.color.setRGB(1.0, .74, .44); o.material.emissiveIntensity = 0 } });   /* sun-dried straw, warmer than the town's */
  const PR = makeProps(THREE, 4102), { cover, reseed, rr, rnd, pick, Geo } = PR, use = (n, s = 1, r = 0) => { const g = new THREE.Group(), m = MODELS[n].clone(); m.scale.setScalar(s); m.rotation.y = r; g.add(m); return g };

  /* what the layout puts on the cells */
  for (const c of FIELD.cells.values()) {
    if (!c.prop) continue; const x = cx(c.u), z = cx(c.v), s = c.seed; let o, spot = .85;
    if (c.prop === 'pumpkinPlant') { o = PR.plant(s, true, .94 + .16 * s); o.rotation.y = s * 6 } else if (c.prop === 'pumpkinGreen') { o = PR.plant(s, false); o.rotation.y = s * 6 }
    else if (c.prop === 'scarecrow') { o = new THREE.Group(); const m = PR.scarecrow(); m.rotation.y = .70; m.scale.setScalar(1.12); o.add(m); spot = .6 }
    else if (c.prop === 'hay') o = use('street-hay-bales', .94, s * 3); else if (c.prop === 'barrel') { o = use('hero-barrel', .88, s * 6); const b = use('shop-basket', .9, 1); b.position.set(.52, 0, .30); o.add(b); const g = new Geo(); reseed(5); PR.pumpkin(g, .50, .28, .15, PR.ORANGE[2], { y: .42, lod: 1 }); PR.pumpkin(g, -.44, .50, .24, PR.ORANGE[0], { y: 0 }); PR.pumpkin(g, .0, .0, .27, PR.ORANGE[1], { y: 1.0 }); o.add(g.build(PR.mat)) }
    else if (c.prop === 'cart') { o = use('street-wheelbarrow', .82, -.5); const g = new Geo(); reseed(9); const M = new THREE.Group(); PR.pumpkin(g, -.32, .0, .25, PR.ORANGE[0], { y: .78 }); PR.pumpkin(g, .14, .13, .21, PR.ORANGE[2], { y: .78 }); PR.pumpkin(g, .12, -.20, .17, PR.GREEN[0], { y: .78, ribs: 9 }); M.add(g.build(PR.mat)); M.rotation.y = -.5; M.scale.setScalar(.92); o.add(M) }
    else continue;
    stand(o, x, z, { cell: c, spot, sway: c.prop === 'scarecrow' ? .5 : 0 });
  }
  /* picket fence round the field, one gate to the lane */
  const FD = EDGE + CELL * .62, seg = (2 * FD) / 5, fs = seg / 4.0;
  for (let side = 0; side < 4; side++) for (let i = 0; i < 5; i++) {
    const t = -FD + seg * (i + .5), r = side * Math.PI / 2, gate = side === 3 && i === 2, o = new THREE.Group(), m = use(gate ? 'wall-fence-picket-gate' : 'wall-fence-picket'); m.scale.set(fs, .78, .9); m.rotation.y = (i + side) % 2 && !gate ? Math.PI : 0; o.add(m);
    const e = use('wall-fence-picket-post', .85); e.position.x = -seg / 2; o.add(e); o.rotation.y = -r;
    const x = side === 0 ? t : side === 1 ? FD : side === 2 ? -t : -FD, z = side === 0 ? -FD : side === 1 ? t : side === 2 ? FD : -t; stand(o, x, z, { spot: .3, fence: true, sideN: side });
  }
  /* beyond it: the farmhouse at the end of the lane, trees, bushes, stacked bales. far = only shown while it is behind the field, so nothing tall ever stands between the player and the fight */
  const far = (n, x, z, s, r = 0, spot = 1) => stand(use(n, s, r), x, z, { far: true, spot, sway: /tree/.test(n) ? .35 : 0 });
  far('building-farmhouse-long', -EDGE - 11.5, -EDGE - 1.5, .92, Math.PI / 2, 5);
  for (const [n, x, z, s, r] of [['tree-round', -EDGE - 8.5, -EDGE - 10.5, .72, 1], ['tree-broadleaf', -EDGE - 9, EDGE - 1.5, .70, 2], ['tree-round', EDGE + 6.6, -EDGE + 1.0, .74, 3], ['tree-broadleaf', EDGE + 7.6, 1.8, .80, 4], ['tree-round', EDGE + 6.2, EDGE + 1.8, .68, 5], ['tree-broadleaf', -EDGE - 9.5, EDGE + 8, .78, .4], ['tree-round', EDGE + 8, -EDGE - 9, .8, 2.2], ['tree-broadleaf', EDGE + 7.5, EDGE + 10, .8, 1.4], ['tree-round', 2, -EDGE - 20, .85, 1.1], ['tree-broadleaf', -5, EDGE + 20.5, .85, 1.1]]) far(n, x, z, s, r, 2.2);
  for (const [x, z, s, f] of [[EDGE + 2.6, -EDGE + 3.6, .55, 1], [EDGE + 3.2, 7.0, .62, 0], [EDGE + 2.8, -.6, .48, 1], [-EDGE - 7.0, -1.8, .60, 1], [-EDGE - 6.8, 3.0, .50, 0], [EDGE + 4.4, -EDGE - 1.6, .6, 0], [-EDGE - 7.2, EDGE + 3.6, .6, 1]]) far(f ? 'plant-bush-flowers' : 'plant-bush', x, z, s, x, .9);
  far('street-hay-bales', EDGE + 3.4, 2.6, 1, .4, 1.1); far('street-hay-bales', EDGE + 3.9, 4.75, 1, 1.3, 1.1); far('street-hay-bales', -EDGE - 7.4, -5.0, 1, .3, 1.1); far('hero-barrel', -EDGE - 7.0, -6.6, .9, 0, .5);

  /* the land itself, with real furrows */
  const N = 300, W = 2 * (EDGE + .6), pg = new THREE.PlaneGeometry(W, W, N, N).rotateX(-Math.PI / 2), pp = pg.attributes.position; reseed(31);
  for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), z = pp.getZ(i), h = ridge(x, z); pp.setY(i, h ? h + (rnd() - .5) * .018 * Math.min(1, h * 20) : 0) } pg.computeVertexNormals();
  const gm = await groundMat(), a = new THREE.Mesh(pg, gm), H = W / 2, big = new THREE.Shape([[-60, -60], [60, -60], [60, 60], [-60, 60]].map(q => new THREE.Vector2(...q))); big.holes.push(new THREE.Path([[-H, -H], [-H, H], [H, H], [H, -H]].map(q => new THREE.Vector2(...q))));
  const b = new THREE.Mesh(new THREE.ShapeGeometry(big).rotateX(-Math.PI / 2), gm); a.receiveShadow = b.receiveShadow = true; ground.add(a, b);

  /* small growth: grass, clover and flowers on the walkways, clods, straw and creeping vines on the beds */
  const g = new Geo(), taken = (x, z, r) => things.some(t => !t.fence && Math.hypot(t.o.position.x - x, t.o.position.z - z) < r); reseed(77);
  for (let i = 0; i < 1500; i++) { const x = rr(-EDGE - 1, EDGE + 1), z = rr(-EDGE - 1, EDGE + 1); if (inBed(x, z, .02)) { if (i % 3 === 0) cover.clod(g, x, ridge(x, z), z, rr(.03, .075)); else if (i % 17 === 0) cover.stone(g, x, ridge(x, z), z, rr(.03, .06)); continue }
    const k = rnd(); if (k < .52) cover.tuft(g, x, 0, z, rr(.55, .95)); else if (k < .80) cover.clover(g, x, 0, z, rr(.7, 1.1)); else if (k < .92) cover.bloom(g, x, 0, z, rr(.7, 1.0)); else cover.stone(g, x, 0, z, rr(.04, .09)) }
  for (const q of BED) for (const x of q) for (let z = -ZB; z < ZB; z += rr(.10, .24)) { const X = x + rr(-.10, .10); if (Math.abs(X) > EDGE + .2) continue; cover.tuft(g, X, 0, z, rr(.6, 1.15)); if (rnd() < .10) cover.bloom(g, X, 0, z, rr(.9, 1.2)); if (rnd() < .16) cover.stone(g, X, 0, z, rr(.05, .10)) }
  for (const t of things) if (t.cell?.prop === 'hay' || t.cell?.prop === 'cart') for (let i = 0; i < 34; i++) { const w = rr(0, TAU), r = rr(.5, 1.25), x = t.o.position.x + Math.cos(w) * r, z = t.o.position.z + Math.sin(w) * r; cover.straw(g, x, ridge(x, z), z, 1) }
  for (const t of things) if (t.fence) for (let i = 0; i < 26; i++) { const along = rr(-seg / 2, seg / 2), off = rr(-.34, .34), h = t.sideN % 2, x = t.o.position.x + (h ? off : along), z = t.o.position.z + (h ? along : off); if (Math.abs(z) < 1.4 && t.sideN === 3) continue; cover.tuft(g, x, 0, z, rr(.8, 1.5)); if (i % 5 === 0) cover.bloom(g, x, 0, z, rr(1, 1.5)) }
  for (const c of FIELD.cells.values()) if (!c.prop && L.beds.includes(c.u) && (c.seed * 991 % 1) < .44) { const v = PR.vine(c.seed); v.position.set(cx(c.u) + (c.seed * 37 % 1 - .5) * .5, .05, cx(c.v) + (c.seed * 71 % 1 - .5) * .5); v.rotation.y = c.seed * 6; ground.add(v) }
  reseed(303);
  for (let i = 0; i < 2600; i++) { const x = rr(-26, 26), z = rr(-26, 26); if (Math.abs(x) < EDGE + 1.3 && Math.abs(z) < EDGE + 1.3 || Math.abs(x - LANE.x) < LANE.w + .1) continue; const crop = x > LANE.x + 2.2 && ((z > beyond.south[0] && z < beyond.south[1]) || (z > beyond.north[0] && z < beyond.north[1])); if (crop) continue; const k = rnd(); if (k < .66) cover.tuft(g, x, 0, z, rr(.8, 1.4)); else if (k < .82) cover.clover(g, x, 0, z, 1.2); else if (k < .95) cover.bloom(g, x, 0, z, rr(.9, 1.4)); else cover.stone(g, x, 0, z, rr(.05, .14)) }
  for (let i = 0; i < 260; i++) { const z = rr(-26, 26); cover.stone(g, LANE.x + .35 * Math.sin(z * .22) + rr(-1.6, 1.6), 0, z, rr(.025, .08)) }
  for (let z = beyond.north[0] + .4; z < beyond.north[1]; z += .40) for (let x = LANE.x + 2.6; x < 30; x += .36) if (rnd() < .93) cover.wheat(g, x + rr(-.1, .1), 0, z + rr(-.1, .1), rr(.85, 1.1));
  ground.add(g.build(PR.mat));
  /* the rest of Hilda's pumpkins: five plants, planted over and over */
  const spots = []; for (let z = beyond.south[0] + .9; z < beyond.south[1]; z += 1.62) for (let x = LANE.x + 3.4; x < 33; x += 1.592) if (rnd() < .86) spots.push([x + rr(-.16, .16), z + rr(-.2, .2)]);
  for (let k = 0; k < 5; k++) { const src = PR.farPlant(k / 5 + .07), own = spots.filter((_, i) => i % 5 === k), im = new THREE.InstancedMesh(src.geometry, src.material, own.length), d = new THREE.Object3D(); own.forEach(([x, z], i) => { d.position.set(x, 0, z); d.rotation.y = rr(0, TAU); d.scale.setScalar(rr(.85, 1.12)); d.updateMatrix(); im.setMatrixAt(i, d.matrix) }); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; ground.add(im) }
}

/* ---------- photographs ---------- */
const SHOTS = [], idle = () => new Promise(r => (window.requestIdleCallback ? requestIdleCallback(() => r(), { timeout: 400 }) : setTimeout(r, 30)));
const turned = (t, rot) => { const x = t.o.position.x, z = t.o.position.z; return [[x, z], [-z, x], [-x, -z], [z, -x]][rot] };   /* a thing's place in the turned view, metres */
async function shoot(rot, calm) {
  root.rotation.y = -rot * Math.PI / 2; root.updateMatrixWorld(true);
  const shown = t => !t.far || (([x, z]) => Math.min(x, z) < -EDGE && Math.max(x, z) < EDGE + 6)(turned(t, rot)), S0 = { sprites: new Map(), scenery: [] };
  const alone = t => { for (const q of things) q.o.visible = q === t };
  const light = () => { root.rotation.y = -rot * Math.PI / 2; root.updateMatrixWorld(true); for (const q of things) q.o.visible = shown(q); ground.visible = true; R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = true; R.setRenderTarget(null); cam.left = -.01; cam.right = .01; cam.top = .01; cam.bottom = -.01; cam.updateProjectionMatrix(); R.render(S, cam) };
  light();
  /* ground */
  const cv = document.createElement('canvas'); cv.width = Math.round(2 * GX * K); cv.height = Math.round(2 * GY * K); const c = cv.getContext('2d');
  alone(null); for (let y = -GY; y < GY; y += TILE) for (let x = -GX; x < GX; x += TILE) { const w = Math.min(TILE, GX - x), h = Math.min(TILE, GY - y); snap(x, y, w, h, c, Math.round((x + GX) * K), Math.round((y + GY) * K)); if (calm) await idle() }
  cv.k = K; S0.ground = cv;
  /* standing things, each on its own transparent picture */
  ground.visible = false; const box = new THREE.Box3(), v = new THREE.Vector3(), rx = new THREE.Vector3(1, 0, -1).normalize(), up = new THREE.Vector3().crossVectors(DV, rx);
  for (const t of things) {
    if (!shown(t)) continue; alone(t); box.setFromObject(t.o); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (let i = 0; i < 8; i++) { v.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z); const X = v.dot(rx) * P, Y = -v.dot(up) * P; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y) }
    x0 = Math.floor(x0 - 6); y0 = Math.floor(y0 - 6); x1 = Math.ceil(x1 + 6); y1 = Math.ceil(y1 + 6); if (x0 > GX || x1 < -GX || y0 > GY || y1 < -GY) continue;
    const w = x1 - x0, h = y1 - y0, pic = document.createElement('canvas'); pic.width = Math.round(w * K); pic.height = Math.round(h * K); snap(x0, y0, w, h, pic.getContext('2d'), 0, 0);
    const [tx, tz] = turned(t, rot), ax = (tx - tz) / Math.SQRT2 * P, ay = (tx + tz) / Math.SQRT2 / 2 * P, sp = trim(pic, { dx: x0 - ax, dy: y0 - ay, w, h }); if (!sp) continue; sp.sway = t.sway || 0;   /* dx, dy: the picture's corner from the thing's foot point */
    if (t.cell) S0.sprites.set(FIELD.key(t.cell.u, t.cell.v), sp); else S0.scenery.push({ u: t.u, v: t.v, sp, fence: !!t.fence, front: Math.max(tx, tz) > EDGE });
    if (calm) await idle()
  }
  SHOTS[rot] = S0;
}
/* cut the empty margin off a picture */
function trim(cv, r) {
  const W = cv.width, H = cv.height, q = Math.max(1, Math.round(W / 160)), sw = Math.ceil(W / q), sh = Math.ceil(H / q), s = document.createElement('canvas'); s.width = sw; s.height = sh; const c = s.getContext('2d', { willReadFrequently: true }); c.drawImage(cv, 0, 0, sw, sh);
  const d = c.getImageData(0, 0, sw, sh).data; let x0 = sw, x1 = -1, y0 = sh, y1 = -1; for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) if (d[(y * sw + x) * 4 + 3] > 3) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y }
  if (x1 < 0) return null; x0 = Math.max(0, (x0 - 1) * q); y0 = Math.max(0, (y0 - 1) * q); x1 = Math.min(W, (x1 + 2) * q); y1 = Math.min(H, (y1 + 2) * q);
  const o = document.createElement('canvas'); o.width = x1 - x0; o.height = y1 - y0; o.getContext('2d').drawImage(cv, -x0, -y0); return { pic: o, dx: r.dx + x0 / K, dy: r.dy + y0 / K, w: o.width / K, h: o.height / K };
}

Object.assign(API, {
  GX, GY, K,
  ground: rot => SHOTS[rot]?.ground || null,
  sprite: (c, rot) => (SHOTS[rot] || SHOTS.find(Boolean))?.sprites.get(FIELD.key(c.u, c.v)) || null,
  scenery: rot => (SHOTS[rot] || SHOTS.find(Boolean))?.scenery || [],
  has: rot => !!SHOTS[rot]
});
/* a turn asked for before its picture is ready is taken at once */
let queue = Promise.resolve(); API.want = rot => { if (!SHOTS[rot] && !API.busy?.[rot]) { (API.busy ||= {})[rot] = 1; queue = queue.then(() => SHOTS[rot] || shoot(rot, false)).then(() => window.FieldRepaint?.()) } };
try {
  const t0 = performance.now(); await build(); const t1 = performance.now(), first = window.FieldR18Rot?.() || 0; await shoot(first, false); if (bad || R.getContext().isContextLost()) throw Error('drawing failed');
  API.ready = true; window.FieldRepaint?.(); API.stats = { load: Math.round(t1 - t0), shoot: Math.round(performance.now() - t1), things: things.length };
  API.settle(true);
  (async () => { for (const d of [1, 3, 2]) { const r = (first + d) & 3; await idle(); if (!SHOTS[r] && !API.busy?.[r]) { (API.busy ||= {})[r] = 1; await (queue = queue.then(() => shoot(r, true))) } }
    API.stats.all = Math.round(performance.now() - t0); await queue; post.rt.dispose(); S.traverse(o => { o.geometry?.dispose?.() }); R.dispose(); R.forceContextLoss?.(); API.done4 = true })().catch(e => console.warn('field-r18', e));
} catch (e) { console.warn('field-r18: 2D field instead', e); API.settle(false) }
