// R19 (named by the user, 22 Dec 2026) · the hand-made miniature look of a 3D town, on top of the R18 models (user, 22 Dec 2026, with eight photographs of clay and resin model villages: "it still looks like a
// program's picture, not a clay miniature; up close the surfaces and edges look sharp, rough and broken"). Two parts, used by village-3d.html:
//   clayWalls(THREE, m) / clayGround(sh)   the surface: painted detail calmed down, soft hand-pressed lumps, walls and roofs a little out of true
//   const lens = makeLens(THREE, R, { low })   the photograph: smooth edges, shade in the corners, warm soft tones, soft focus at the top and bottom
//     lens.size(w, h, pr) · lens.render(S, C, ppu, night) draws the town (camera layer 0), then the 2D characters (layer 1) sharp on top
// Phones get the same surface and a lighter lens (fewer samples).

import { keep } from './sharp.js';
let lumps = null;
/** a small tiling picture of smooth random directions: one look-up gives the push of a thumb in clay */
export function lumpTexture(THREE) {
  if (lumps) return lumps;
  const N = 128, d = new Uint8Array(N * N * 4), grid = (n, s) => { const a = []; for (let i = 0; i < n * n * 3; i++) { s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0; a.push((s >>> 0) / 4294967296 * 2 - 1) } return a };
  const L = [[8, .62, grid(8, 11)], [21, .38, grid(21, 47)]], ease = t => t * t * (3 - 2 * t);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) for (let c = 0; c < 3; c++) {
    let v = 0; for (const [n, k, g] of L) { const fx = x / N * n, fy = y / N * n, i = fx | 0, j = fy | 0, u = ease(fx - i), w = ease(fy - j), q = (a, b) => g[((b % n) * n + a % n) * 3 + c]; v += k * ((q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - w) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * w) }
    d[(y * N + x) * 4 + c] = 128 + v * 127;
  }
  for (let i = 3; i < d.length; i += 4) d[i] = 255;
  lumps = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); lumps.wrapS = lumps.wrapT = THREE.RepeatWrapping; lumps.magFilter = THREE.LinearFilter; lumps.minFilter = THREE.LinearMipmapLinearFilter; lumps.generateMipmaps = true; lumps.needsUpdate = true;
  return keep(lumps, 'form');
}

const LUMP = (k, where = 'vClay') => `{vec3 L=texture2D(clayLumps,${where}.xz*.42+${where}.y*vec2(.31,.53)).rgb+texture2D(clayLumps,${where}.zx*1.27+${where}.y*vec2(1.13,.71)).rgb*.6-.8;normal=normalize(normal+mat3(viewMatrix)*L*${k});}`;

/** buildings, props and set stones: every opaque material that shares the painted atlas */
export function clayWalls(THREE, m, { lean = .035, calm = .62, lump = .38, sheen = .8, mip = 3 } = {}) {
  const prior = m.onBeforeCompile.bind(m), key = m.customProgramCacheKey();
  m.onBeforeCompile = (sh, r) => {
    prior(sh, r); sh.uniforms.clayLumps = { value: lumpTexture(THREE) };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vClay;').replace('#include <project_vertex>', `
      vec4 clayW=vec4(transformed,1.);
      #ifdef USE_INSTANCING
       clayW=instanceMatrix*clayW;
      #endif
      clayW=modelMatrix*clayW;vClay=clayW.xyz;
      clayW.xyz+=vec3(sin(clayW.y*1.7+clayW.z*.9)+.5*sin(clayW.y*3.9-clayW.x*1.3),sin(clayW.x*1.5+clayW.z*1.1),sin(clayW.y*1.9+clayW.x*1.1)+.5*sin(clayW.y*3.3+clayW.z*1.7))*${lean.toFixed(3)}*smoothstep(.4,2.,clayW.y);
      vec4 mvPosition=viewMatrix*clayW;gl_Position=projectionMatrix*mvPosition;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vClay;uniform sampler2D clayLumps;')
      .replace('#include <map_fragment>', `#ifdef USE_MAP
       {vec4 fineP=texture2D(map,vMapUv);fineP.rgb=mix(fineP.rgb,texture2D(map,vMapUv,${mip.toFixed(1)}).rgb,${calm.toFixed(2)});diffuseColor*=fineP;}
      #endif`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + LUMP(lump.toFixed(2)))
      .replace('#include <lights_physical_fragment>', `roughnessFactor=min(roughnessFactor,${sheen.toFixed(2)});\n#include <lights_physical_fragment>`)
      .replace('#include <opaque_fragment>', 'if(!(dot(outgoingLight,vec3(1.))>=0.&&dot(outgoingLight,vec3(1.))<200.))outgoingLight=diffuseColor.rgb*.35;\noutgoingLight=clamp(outgoingLight,vec3(.004),clamp(diffuseColor.rgb,0.,1.)*3.+totalEmissiveRadiance+.04);\n#include <opaque_fragment>');   // at the rim of a thin triangle a value can be broken, below zero or far too bright: one black or white dot, spread by the blur
  };
  m.customProgramCacheKey = () => key + '|clay' + [lean, calm, lump, sheen, mip]; m.needsUpdate = true;
}

/** leaf cards: the painted leaves become pressed clay leaves. The picture's own light and dark is read as height: every leaf gets a lit and a shaded
    side, a dark seam where it lies over the next one, and one calm colour inside. The outline stays crisp: the leaf's shape is what tells the trees
    apart (user, 23 Dec 2026). `?leaves=0` = the softer first R19 version, which blurred the leaves into each other. */
const LEAF_OLD = typeof location !== 'undefined' && new URLSearchParams(location.search).get('leaves') === '0';
export function clayLeaves(THREE, m) {
  const prior = m.onBeforeCompile.bind(m), key = m.customProgramCacheKey();
  m.onBeforeCompile = (sh, r) => {
    prior(sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', LEAF_OLD ? `#ifdef USE_MAP
      {vec4 leafP=texture2D(map,vMapUv),soft=texture2D(map,vMapUv,2.5);leafP.rgb=mix(leafP.rgb,soft.rgb/max(soft.a,.35)*min(1.,soft.a+.35),.6);diffuseColor*=leafP;}
    #endif` : `#ifdef USE_MAP
      {vec4 leafP=texture2D(map,vMapUv,-.8),near=texture2D(map,vMapUv,.6),soft=texture2D(map,vMapUv,3.);
       leafP.a=max(leafP.a,texture2D(map,vMapUv).a);   // thin needles keep their width
       vec3 body=near.rgb/max(near.a,.3),wide=soft.rgb/max(soft.a,.3);float own=leafLum(leafP.rgb),mean=max(leafLum(wide),.02),k=clamp(own/mean,.25,2.2);
       vec3 hue=mix(body/max(leafLum(body),.02),wide/mean,.35);
       leafP.rgb=hue*mean*pow(k,1.2)*1.3;
       if(vCard>.5){vec2 e=max(fwidth(vMapUv)*.9,vec2(.0006));
         leafSlope=vec2(leafLum(texture2D(map,vMapUv+vec2(e.x,0.)).rgb)-leafLum(texture2D(map,vMapUv-vec2(e.x,0.)).rgb),leafLum(texture2D(map,vMapUv+vec2(0.,e.y)).rgb)-leafLum(texture2D(map,vMapUv-vec2(0.,e.y)).rgb))/mean;
         vec2 su=vec2(dFdx(vMapUv.x),dFdy(vMapUv.y));leafSlope=clamp(leafSlope*sign(su),-1.6,1.6);}
       diffuseColor*=leafP;}
    #endif`);
    if (!LEAF_OLD) sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvec2 leafSlope=vec2(0.);float leafLum(vec3 c){return dot(c,vec3(.3,.6,.1));}')
      .replace('#include <lights_physical_fragment>', 'normal=normalize(normal-vec3(leafSlope*.55,0.));\n#include <lights_physical_fragment>');
  };
  m.customProgramCacheKey = () => key + '|clay-leaf' + (LEAF_OLD ? 0 : 2); m.alphaToCoverage = true; if (!LEAF_OLD) m.roughness = .82; m.needsUpdate = true;
}

/** the ground shader of js/town3d/r18.js (it has `wp`, metres): softer pictures of grass and soil, and the same lumps */
export function clayGround(THREE, sh, { calm = 1.7, lump = .42 } = {}) {
  sh.uniforms.clayLumps = { value: lumpTexture(THREE) };
  sh.fragmentShader = sh.fragmentShader.replace(/texture2D\((g[1-6]),([^;]*?)\)\.rgb/g, 'texture2D($1,$2,' + calm.toFixed(1) + ').rgb').replace('#include <common>', '#include <common>\nuniform sampler2D clayLumps;')
    .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{vec3 gp=vec3(wp.x,0.,wp.y);' + LUMP(lump.toFixed(2), 'gp') + '}');
}

/** trees between the camera and the hero thin out round the hero, so that a low camera never loses the hero behind a crown · at: { value: Vector3 } the hero in view space */
export function seeThrough(m, at) {
  const prior = m.onBeforeCompile.bind(m), key = m.customProgramCacheKey();
  m.onBeforeCompile = (sh, r) => {
    prior(sh, r); sh.uniforms.heroView = at;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 heroView;').replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
      if(vViewPosition.z<-heroView.z-1.2){vec2 o=(-vViewPosition.xy/vViewPosition.z*heroView.z-heroView.xy)*vec2(1.,.8);
       if(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>mix(-.02,1.,smoothstep(1.3,2.5,length(o))))discard;}`);
  };
  m.customProgramCacheKey = () => key + '|see-through'; m.needsUpdate = true;
}

/** deep: blur by true distance from the hero, as a real macro lens does (trial, 23 Dec 2026, user's model: Elden Ring as a miniature); without it the blur follows the height on the screen */
export function makeLens(THREE, R, { low = false, deep = false } = {}) {
  const u = { src: { value: null }, depth: { value: null }, px: { value: new THREE.Vector2() }, range: { value: 2000 }, ppm: { value: 60 }, night: { value: 0 }, focus: { value: 1 }, shade: { value: 1 }, near: { value: 0 }, focusAt: { value: 0 }, front: { value: 9 }, back: { value: new THREE.Vector3(.30, 3, .075) /* behind the focus: widest circle in metres (at most .30), metres that stay sharp, how fast it grows */ }, tiles: { value: null }, taps: { value: low ? 28 : 80 }, shades: { value: low ? 7 : 14 } /* looks for the soft shade in the corners */ };
  const N = low ? 7 : 14, B = low ? 14 : 36;
  // each neighbour spreads over its own circle: what lies in front spills over sharp things, what lies behind never does
  // 25 Dec 2026 · the same blur for a fraction of the work: `tiles` knows the widest circle in reach of each 16-dot square. Where everything is sharp nothing is looked up;
  // elsewhere only the circle that is really needed, at the same density of samples (was 80 look-ups for every dot of the screen, sharp or not)
  const DEEP = `{float R0=.30*ppm*focus,wide=min(R0,texture2D(tiles,v).r);if(wide>.5){float me=coc(z),R1=min(R0,wide+1.5),want=taps*R1*R1/(R0*R0),count=clamp(ceil(want),14.,taps),dens=min(1.,want/count),turn=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));float n=1./max(1.,me*me*.02);vec3 sum=c*n;
       for(int i=0;i<80;i++){if(float(i)>=count)break;float a=float(i)*2.39996323+turn,t=sqrt((float(i)+.5)/count)*R1;vec2 q=v+vec2(cos(a),sin(a))*t*px;float zq=d(q),k=coc(zq);if(zq>z)k=min(k,me*1.5);
        float w=smoothstep(t-1.5,t+.5,k)*dens;if(w<=0.)continue;vec3 s=clamp(textureLod(src,q,log2(max(1.,k*.24))).rgb,0.,4.);w*=(1.+2.2*smoothstep(.7,2.,max(s.r,max(s.g,s.b))))/max(1.,k*k*.02);sum+=s*w;n+=w;}
       c=sum/n;}}`;
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: u, depthFunc: THREE.AlwaysDepth, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 v;uniform sampler2D src,depth,tiles;uniform vec2 px;uniform vec3 back;uniform float range,ppm,night,focus,shade,near,focusAt,front,taps,shades;
     float d(vec2 q){float z=textureLod(depth,q,0.).r;return near>0.?near*z/(near+range*(1.-z)):z;}   // 0 to 1 in metres, also for a perspective camera
     float coc(float z){float m=(z-focusAt)*range;return (m<0.?.30*smoothstep(front,front+5.,-m):back.x*(1.-exp(-max(m-back.y,0.)*back.z)))*ppm*focus;}   // behind the hero (back): sharp for some metres, then slowly softer; in front: only what stands nearer than the ground at the bottom of the screen (a roof, a crown that gets in the way), so all ground one can walk on stays sharp (user, 23 Dec 2026: "else it is too blurred to play"); never more than about 1 % of the picture's width (user, 23 Dec 2026: the first trial was too heavy next to the model)
     float blurOf(float y){float e=smoothstep(.22,.56,abs(y-.47));return e*e*ppm*.20*focus;}
     vec3 pick(vec2 q){vec3 s=textureLod(src,q,0.).rgb;return vec3(s.r>=0.?min(s.r,4.):0.,s.g>=0.?min(s.g,4.):0.,s.b>=0.?min(s.b,4.):0.);}
     void main(){float raw=texture2D(depth,v).r,z=d(v),r=${deep ? '0.' : 'blurOf(v.y)'};vec3 c=pick(v);
      {vec3 a=pick(v+vec2(px.x,0.)),b=pick(v-vec2(px.x,0.)),e=pick(v+vec2(0.,px.y)),f=pick(v-vec2(0.,px.y));c=clamp(c,min(min(a,b),min(e,f))*.6,max(max(a,b),max(e,f))*1.25+.01);}   // a lone dot is an error, not a detail
      if(r>.7){vec3 sum=c;float n=1.;for(int i=0;i<${B};i++){float a=float(i)*2.39996323,t=sqrt((float(i)+.5)/${B}.);vec2 q=v+vec2(cos(a),sin(a))*t*r*px;vec3 s=pick(q);float w=1.+.6*smoothstep(.8,2.,max(s.r,s.g));sum+=s*w;n+=w;}c=sum/n;}
      ${deep ? DEEP : ''}
      if(shade>0.${deep ? '&&coc(z)<5.' : ''}){float dx=clamp((d(v+vec2(px.x,0.))-d(v-vec2(px.x,0.)))*.5,-.0002,.0002),dy=clamp((d(v+vec2(0.,px.y))-d(v-vec2(0.,px.y)))*.5,-.0002,.0002),near=0.,wide=0.;
       float turn=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832;
       for(int i=0;i<${N};i++){if(float(i)>=shades)break;float a=float(i)*2.39996323+turn,t=sqrt((float(i)+.5)/shades);vec2 o=vec2(cos(a),sin(a)),p=o*(1.5+ppm*.22*t),q=o*(3.+ppm*1.1*t);
        float s=(z+dx*p.x+dy*p.y-d(v+p*px))*range,w=(z+dx*q.x+dy*q.y-d(v+q*px))*range;
        near+=smoothstep(.02,.25,s)*(1.-smoothstep(.7,1.6,s));wide+=smoothstep(.12,1.2,w)*(1.-smoothstep(3.,6.,w));}
       float k=shade/shades${deep ? '*(1.-smoothstep(.8,5.,coc(z)))' : ''};c*=mix(vec3(1.),vec3(.52,.40,.34),clamp(near*k*1.3,0.,1.)*.42);c*=mix(vec3(1.),vec3(.55,.47,.47),clamp(wide*k*1.4,0.,1.)*.42);}
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      vec3 q=gl_FragColor.rgb;float l=dot(q,vec3(.2126,.7152,.0722));q=mix(vec3(l),q,mix(.97,.95,night));
      q*=mix(mix(vec3(.97,.98,1.05),vec3(1.05,1.005,.92),smoothstep(.02,.5,l)),vec3(1.),night);
      q=mix(q,sqrt(max(q,0.)),.13*(1.-night));q=q*.965+vec3(.022,.018,.015);q*=1.-.14*smoothstep(.42,.86,length((v-.5)*vec2(1.,.92)));${deep ? 'q=mix(q,q*q*(3.-2.*q),.45);q*=vec3(.93,.92,.88);q*=1.-.42*smoothstep(.34,.80,length((v-.5)*vec2(1.,.9)));' : ''}gl_FragColor.rgb=q;
      #include <colorspace_fragment>
      gl_FragDepth=raw;}` }));
  quad.frustumCulled = false; const PS = new THREE.Scene(); PS.add(quad); const PC = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  // the widest circle of blur in every 16-dot square, then the widest one within reach of it
  /* v98.1719 · the town is photographed with fewer dots (lens.scale), but the canvas keeps the screen's own: this lays the photograph on it, a smooth curve through the dots (Catmull-Rom),
     sharpened no further than the dots beside it allow (no bright rims), with its depth. The people, drawn after it, are as sharp as the screen at every quality step. */
  const up = { src: { value: null }, depth: { value: null }, size: { value: new THREE.Vector2() } };
  const fine = new THREE.Mesh(quad.geometry, new THREE.ShaderMaterial({ uniforms: up, depthFunc: THREE.AlwaysDepth, toneMapped: false, blending: THREE.NoBlending, vertexShader: quad.material.vertexShader, fragmentShader: `varying vec2 v;uniform sampler2D src,depth;uniform vec2 size;
     vec3 t(vec2 q){return textureLod(src,q,0.).rgb;}
     void main(){vec2 p=v*size,c=floor(p-.5)+.5,f=p-c,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,a=(c-1.)/size,b=(c+w2/w)/size,e=(c+2.)/size;
      vec3 s=(t(vec2(b.x,a.y))*w.x*w0.y+t(vec2(a.x,b.y))*w0.x*w.y+t(b)*w.x*w.y+t(vec2(e.x,b.y))*w3.x*w.y+t(vec2(b.x,e.y))*w.x*w3.y)/(w.x*w0.y+w0.x*w.y+w.x*w.y+w3.x*w.y+w.x*w3.y);
      vec3 n1=t(c/size),n2=t((c+vec2(1.,0.))/size),n3=t((c+vec2(0.,1.))/size),n4=t((c+1.)/size),lo=min(min(n1,n2),min(n3,n4)),hi=max(max(n1,n2),max(n3,n4)),k=1.2/size.xyx;
      vec3 round=(t(v+vec2(k.x,0.))+t(v-vec2(k.x,0.))+t(v+vec2(0.,k.y))+t(v-vec2(0.,k.y)))*.25;s+=(s-round)*.55;
      vec3 room=(hi-lo)*.12;gl_FragColor=vec4(clamp(s,max(lo-room,0.),min(hi+room,1.)),1.);gl_FragDepth=textureLod(depth,v,0.).r;}` }));
  fine.frustumCulled = false; const US = new THREE.Scene(); US.add(fine);
  // drawn into a picture of its own the photograph has to do the last steps itself (three.js does them only for the canvas): the same curve (ACES as in three.js) and sRGB
  const paper = quad.material.clone(); paper.uniforms = { ...u, exposure: { value: 1 } }; paper.depthTest = paper.depthWrite = false;
  paper.fragmentShader = quad.material.fragmentShader.replace('varying vec2 v;', `varying vec2 v;uniform float exposure;
     vec3 film(vec3 c){const mat3 A=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);c=A*(c*exposure/.6);c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);return clamp(B*c,0.,1.);}`)
    .replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb=film(gl_FragColor.rgb);').replace('#include <colorspace_fragment>', '{vec3 k=max(gl_FragColor.rgb,0.);gl_FragColor.rgb=mix(k*12.92,1.055*pow(k,vec3(1./2.4))-.055,step(.0031308,k));}').replace('gl_FragDepth=raw;', '');
  const onPaper = new THREE.Mesh(quad.geometry, paper); onPaper.frustumCulled = false; const PP = new THREE.Scene(); PP.add(onPaper);
  const TILE = 16, tileQuad = (reach) => new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { ...u, from: { value: null }, grid: { value: new THREE.Vector2() } }, depthTest: false, depthWrite: false, blending: THREE.NoBlending, toneMapped: false,
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: reach
      ? `varying vec2 v;uniform sampler2D from;uniform vec2 grid;uniform float ppm,focus;void main(){float m=0.,n=ceil(.30*ppm*focus/${TILE}.);for(int y=-4;y<=4;y++)for(int x=-4;x<=4;x++){vec2 o=vec2(float(x),float(y));if(max(abs(o.x),abs(o.y))>n)continue;m=max(m,textureLod(from,v+o*grid,0.).r);}gl_FragColor=vec4(m,0.,0.,1.);}`
      : `varying vec2 v;uniform sampler2D depth;uniform vec2 px,grid;uniform vec3 back;uniform float range,ppm,focus,near,focusAt,front;
       float d(vec2 q){float z=textureLod(depth,q,0.).r;return near>0.?near*z/(near+range*(1.-z)):z;}
       float coc(float z){float m=(z-focusAt)*range;return (m<0.?.30*smoothstep(front,front+5.,-m):back.x*(1.-exp(-max(m-back.y,0.)*back.z)))*ppm*focus;}
       void main(){float m=0.;for(int y=0;y<8;y++)for(int x=0;x<8;x++)m=max(m,coc(d(v+((vec2(float(x),float(y))+.5)/8.-.5)*grid)));gl_FragColor=vec4(m,0.,0.,1.);}` }));
  const TA = deep && new THREE.Scene().add(tileQuad(false)), TB = deep && new THREE.Scene().add(tileQuad(true)); let ta = null, tb = null; if (deep) for (const s of [TA, TB]) s.children[0].frustumCulled = false;
  let rt = null, mid = null, W = 0, H = 0, samples = 4, scale = 1, OW = 0, OH = 0;   // OW × OH = the canvas · W × H = the photograph
  const lens = {
    on: true, u, /** share of the canvas' dots along each side the town is drawn with (1 = all) */ get scale() { return scale }, set scale(k) { k = Math.max(.3, Math.min(1, k)); if (k > .97) k = 1; if (k !== scale) { scale = k; W = H = 0; if (OW) lens.size(OW, OH, 1) } }, get dots() { return [W, H] }, clock: null /* js/town3d/gpu-clock.js */, get depth() { return rt?.depthTexture || null }, set samples(n) { if (n !== samples) { samples = n; W = H = 0 } }, get samples() { return samples }, focus: null /* deep: the point that is sharp */, late: [],   // late: lamp glow and other added light, drawn after the photograph so that it keeps its own colour
    size(w, h, pr) {
      OW = Math.round(w * pr); OH = Math.round(h * pr); const a = Math.max(1, Math.round(OW * scale)), b = Math.max(1, Math.round(OH * scale)); if (a === W && b === H) return; W = a; H = b; rt?.depthTexture.dispose(); rt?.dispose();
      rt = new THREE.WebGLRenderTarget(a, b, { type: THREE.HalfFloatType, samples }); if (deep) { rt.texture.generateMipmaps = true; rt.texture.minFilter = THREE.LinearMipmapLinearFilter }   // wide circles read a coarser picture: smooth blur from few samples
      rt.depthTexture = new THREE.DepthTexture(a, b, THREE.UnsignedIntType);
      if (deep) { ta?.dispose(); tb?.dispose(); const w2 = Math.max(1, Math.ceil(a / TILE)), h2 = Math.max(1, Math.ceil(b / TILE)), o = { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false };
        ta = new THREE.WebGLRenderTarget(w2, h2, o); tb = new THREE.WebGLRenderTarget(w2, h2, o); for (const s of [TA, TB]) s.children[0].material.uniforms.grid.value.set(1 / w2, 1 / h2); TB.children[0].material.uniforms.from.value = ta.texture; u.tiles.value = tb.texture }
      mid?.dispose(); mid = scale < 1 ? new THREE.WebGLRenderTarget(a, b, { depthBuffer: false }) : null; if (mid) { up.src.value = mid.texture; up.depth.value = rt.depthTexture; up.size.value.set(a, b) }
      u.src.value = rt.texture; u.depth.value = rt.depthTexture; u.px.value.set(1 / a, 1 / b);
    },
    /** v98.1656 · before the first picture: the graphics card builds the shaders while the page stays awake (they used to be built inside the first frame) */
    async warm(S, C) {
      if (!rt) return; const mask = C.layers.mask, to = R.getRenderTarget(); C.layers.set(0); R.setRenderTarget(rt); let done;
      try { done = R.compileAsync(S, C) } finally { C.layers.mask = mask; R.setRenderTarget(to) }
      await Promise.race([done, new Promise(r => setTimeout(r, 8000))]);
    },
    /** ppm = device px per metre */
    render(S, C, ppm, night, reuse = false) {
      if (!lens.on || !rt) { R.setRenderTarget(null); R.render(S, C); return }
      if (R.domElement.width !== OW || R.domElement.height !== OH) { lens.size(R.domElement.width, R.domElement.height, 1); reuse = false }   // always the canvas' own size
      u.ppm.value = ppm * scale; u.night.value = night; u.range.value = C.far - C.near; u.near.value = C.isPerspectiveCamera ? C.near : 0; if (lens.focus) u.focusAt.value = (lens.focus.clone().applyMatrix4(C.matrixWorldInverse).z * -1 - C.near) / (C.far - C.near); const mask = C.layers.mask, back = S.background, auto = R.autoClear, sh = R.shadowMap.autoUpdate;
      for (const o of lens.late) o.layers.set(1); const K = lens.clock;
      C.layers.set(0); R.autoClear = true; K?.go('scene');
      if (!reuse) {
        R.setRenderTarget(rt); R.render(S, C);
        lens.stats = { calls: R.info.render.calls, tris: R.info.render.triangles };
      }
      K?.go('lens');
      if (!reuse && deep) { R.setRenderTarget(ta); R.render(TA, PC); R.setRenderTarget(tb); R.render(TB, PC) }
      if (mid) {
        if (!reuse) { paper.uniforms.exposure.value = R.toneMappingExposure; R.setRenderTarget(mid); R.render(PP, PC) }
        K?.go('people'); R.setRenderTarget(null); R.render(US, PC);
      } else { R.setRenderTarget(null); R.render(PS, PC); K?.go('people') }
      C.layers.set(1); S.background = null; R.autoClear = false; R.shadowMap.autoUpdate = false; R.render(S, C); K?.go(null);
      for (const o of lens.late) o.layers.set(0);
      C.layers.mask = mask; S.background = back; R.autoClear = auto; R.shadowMap.autoUpdate = sh;
    },
  };
  return lens;
}
