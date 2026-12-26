// The air over a town or a battlefield (26 Dec 2026, user: rain, snow, mist, leaves on the wind, "the way nature does"). What is in the air comes from js/weather.js.
//   AIR            shader lines: cloud shadows that drift over the land, mist that lies low and moves, puddles with rings while it rains (used by atmosphere() here and js/field-live-air.js)
//   fall(THREE)    rain, snow, ash, sand, pollen and fireflies as one group: a box of air round a point; every drop is placed by the graphics card from the time alone
//   splashes(THREE, ground)   the rings where drops hit the ground near the hero
//   leaves(THREE, …)          single leaves: off a crown, down through the air, over the ground when a gust takes them, floating where they land on water
//   gustAt(t, x, z, wind)     the same gusts the trees bend with (GUST), so leaves come loose when a gust passes
// dep = no depth buffer to test against (the battle's picture is laid over a 2D canvas): the depth picture of the place is read instead.

/** gusts walk over the land in the wind's direction; 0 … 1.6 */
export const GUST = `float gustAt(vec2 p,vec2 wd,float t,float w){float a=dot(p,wd),c=dot(p,vec2(-wd.y,wd.x));
  float g=.5+.5*sin(a*.16-t*1.05+sin(c*.09+t*.21)*1.7);g*=.55+.45*sin(a*.043-t*.37+c*.05);return w*(.35+1.25*g*g);}`;
export function gustAt(t, x, z, wd, w) { const a = x * wd[0] + z * wd[1], c = -x * wd[1] + z * wd[0]; let g = .5 + .5 * Math.sin(a * .16 - t * 1.05 + Math.sin(c * .09 + t * .21) * 1.7); g *= .55 + .45 * Math.sin(a * .043 - t * .37 + c * .05); return w * (.35 + 1.25 * g * g) }

/** the uniforms every part shares; set() slides them to a weather so nothing ever jumps */
export function airState(THREE) {
  const U = { aT: { value: 0 }, aDrift: { value: new THREE.Vector2() }, aWind: { value: new THREE.Vector2(.87, .49) }, aW: { value: .3 }, aRain: { value: 0 }, aSnow: { value: 0 }, aFog: { value: 0 }, aCloud: { value: .3 }, aDust: { value: 0 }, aAsh: { value: 0 }, aWet: { value: 0 }, aNight: { value: 0 }, aFogC: { value: new THREE.Color() } };
  const KEYS = { aW: 'wind', aRain: 'rain', aSnow: 'snow', aFog: 'fog', aCloud: 'cloud', aDust: 'dust', aAsh: 'ash' }, day = new THREE.Color(.80, .83, .84), dark = new THREE.Color(.27, .31, .44), sand = new THREE.Color(.80, .66, .45); let first = true;
  return { U, leaf: 1,
    set(W, t, dt, night = 0) {
      const k = first ? 1 : 1 - Math.exp(-dt / 5); first = false; for (const n in KEYS) U[n].value += (W[KEYS[n]] - U[n].value) * k; this.leaf += (W.leaf - this.leaf) * k;
      U.aWind.value.lerp({ x: W.dir[0], y: W.dir[1] }, k).normalize(); U.aT.value = t; U.aNight.value = night;
      U.aDrift.value.addScaledVector(U.aWind.value, dt * (.5 + 1.6 * U.aW.value)); if (U.aDrift.value.length() > 4096) U.aDrift.value.set(0, 0);   // how far the clouds have come (m): the wind may turn without the clouds leaping
      U.aWet.value += (Math.min(1, U.aRain.value * 1.6) - U.aWet.value) * (k === 1 ? 1 : 1 - Math.exp(-dt / (U.aRain.value > .1 ? 8 : 45)));   // the ground is wet a little after the rain begins and dries slowly
      U.aFogC.value.copy(day).lerp(dark, night).lerp(sand, U.aDust.value * .8 * (1 - night * .6));
    } };
}

/** needs: vec3 w = the place seen (m) · float far = metres behind the point the camera looks at · float up = 1 where it is level ground */
export const AIR = `
  #ifndef PUD
  #define PUD 0.
  #endif
  uniform float aT,aW,aRain,aSnow,aFog,aCloud,aDust,aAsh,aWet,aNight;uniform vec2 aWind,aDrift;uniform vec3 aFogC;
  float ah(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
  float an(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ah(i),ah(i+vec2(1,0)),f.x),mix(ah(i+vec2(0,1)),ah(i+vec2(1,1)),f.x),f.y);}
  float ab(vec2 p){return an(p)*.56+an(p*2.1+17.)*.29+an(p*4.3+5.)*.15;}
  // one drop's ring in each square of the water, each with its own beat
  float ringsOf(vec2 p,float k){float s=0.;for(int j=0;j<2;j++){vec2 q=p*(1.7+float(j)*.9)+float(j)*7.3,c=floor(q),f=fract(q)-.5;float n=ah(c+3.7*float(j)),b=aT*(1.1+n*.5)+n*9.,a=fract(b);vec2 o=(vec2(ah(c+floor(b)),ah(c+floor(b)+41.))-.5)*.5;
    float d=length(f-o);s+=step(ah(c+floor(b)*1.7+9.),k)*exp(-pow((d-a*.42)/.035,2.))*(1.-a)*(1.-a);}return s;}
  // laid over the picture: rgb already times alpha
  vec4 air(vec3 w,float far,float up){
    vec4 o=vec4(0.);float day=1.-aNight;
    // sun between clouds: patches of shade that travel with the wind; under a closed sky there are none
    float part=4.*aCloud*(1.-aCloud)*smoothstep(0.,.12,aCloud),sh=smoothstep(.46,.66,ab((w.xz-aDrift+vec2(311.,97.))*.030))*part*mix(.36,.12,aNight);
    o=vec4(vec3(.035,.05,.10)*sh,sh);
    // wet ground: darker, with puddles in the hollows that hold the sky
    float wet=aWet*mix(up,.7*smoothstep(1.2,.3,w.y),smoothstep(4.,16.,far));if(wet>.01){float a=wet*.20;o=vec4(vec3(.02,.03,.05)*a+o.rgb*(1.-a),a+o.a*(1.-a));
      float pn=ab(w.xz*.42+31.)-PUD,pd=smoothstep(.60,.66,pn+aWet*.10-.06)*wet*(1.-smoothstep(5.,17.,far)),rg=ringsOf(w.xz,aRain*.9)*pd;
      vec3 sk=mix(vec3(.60,.66,.70),vec3(.20,.24,.36),aNight);sk*=.92+.12*an(w.xz*1.6+vec2(aT*.35,aT*.2));float e=smoothstep(.60,.63,pn+aWet*.10-.06)*(1.-smoothstep(.63,.67,pn+aWet*.10-.06))*wet*.16*(1.-smoothstep(5.,14.,far));
      a=pd*.46;o=vec4(sk*a+o.rgb*(1.-a),a+o.a*(1.-a));o.rgb*=1.-e;o.a+=e*(1.-o.a);o.rgb+=vec3(.75,.82,.88)*rg*.34*(1.-.5*aNight);}
    // mist: thick near the ground, torn into banks that crawl along; more of it the farther one looks
    float low=exp(-max(w.y,0.)*.30),bank=smoothstep(.22,.78,ab(w.xz*.055-aDrift*.075+vec2(0.,aT*.012)));
    float m=aFog*(1.-exp(-(max(far+7.,0.)*.022+low*(.10+1.05*bank))));
    // sand, or loose snow, blown over the ground in long streaks
    vec2 s=vec2(dot(w.xz,aWind),dot(w.xz,vec2(-aWind.y,aWind.x)));float st=ab(vec2(s.x*.10-aT*1.5,s.y*.55+an(s*.2)*1.4));m=max(m,(aDust+aSnow*aW*aW*.75)*(.10+.55*smoothstep(.42,.80,st)*exp(-max(w.y,0.)*.9)+(1.-exp(-max(far,0.)*.03))*.6));
    // rain and snow close off the distance
    m=max(m,(aRain*.55+aSnow*.62+aAsh*.35)*(1.-exp(-max(far,0.)*.028)));m=min(m,.86);
    return vec4(aFogC*m+o.rgb*(1.-m),m+o.a*(1.-m));}`;

const DEPTH = `uniform sampler2D dep;uniform vec2 nf,view;
  float seen(float z){float r=texture2D(dep,gl_FragCoord.xy/view).r,d=nf.x*nf.y/(nf.y-(nf.y-nf.x)*r);return smoothstep(-.02,.25,d-z);}`;

/** the falling and floating things. at(point) moves the box of air; o.dep = { dep, nf, view } uniforms, see above */
export function fall(THREE, A, o = {}) {
  const G = new THREE.Group(), U = { ...A.U, mid: { value: new THREE.Vector3() }, px: { value: 1 }, ...(o.dep || {}) }, box = o.box || [46, 17, 46]; G.name = 'air-fall';
  const quad = n => { const g = new THREE.InstancedBufferGeometry(), r = new Float32Array(n * 4); let s = 71; for (let i = 0; i < r.length; i++) r[i] = (s = s * 16807 % 2147483647) / 2147483647; g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('aR', new THREE.InstancedBufferAttribute(r, 4)); g.instanceCount = 0; return g };
  const HEAD = `attribute vec4 aR;uniform float aT,aW,aNight,px;uniform vec2 aWind;uniform vec3 mid;varying vec2 q;varying float A,Z;
    const vec3 B=vec3(${box.map(v => v.toFixed(1)).join(',')});vec3 inBox(vec3 p){vec3 o=mid-vec3(B.x*.5,1.,B.z*.5);return mod(p-o,B)+o;}
    float rim(vec3 p){vec2 e=abs(p.xz-mid.xz)/(B.xz*.5);return 1.-smoothstep(.72,1.,max(e.x,e.y));}`;
  const mesh = (n, vs, fs, add, order) => {
    const m = new THREE.Mesh(quad(n), new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, depthTest: !o.dep, side: THREE.DoubleSide, toneMapped: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: add ? THREE.OneFactor : THREE.OneMinusSrcAlphaFactor, vertexShader: HEAD + vs,
      fragmentShader: `varying vec2 q;varying float A,Z;uniform float aT,aNight;${o.dep ? DEPTH : 'float seen(float z){return 1.;}'}${fs}` }));
    m.frustumCulled = false; m.renderOrder = order; m.visible = false; G.add(m); return { m, n, on(k) { const c = Math.round(n * Math.max(0, Math.min(1, k)) * (o.share ?? 1)); m.geometry.instanceCount = c; m.visible = c > 0 } };
  };
  const END = 'gl_Position=projectionMatrix*mv;';
  // a drop is a streak along its own way down, never thinner than a dot of the screen (then paler instead)
  const rain = mesh(3800, `void main(){vec3 v=vec3(aWind.x*aW*6.5,-13.-aR.w*4.,aWind.y*aW*6.5),p=inBox(aR.xyz*B+v*aT);float L=.026+.026*aR.w;vec4 a=modelViewMatrix*vec4(p,1.),b=modelViewMatrix*vec4(p-v*L,1.);
     vec2 d=normalize((b.xy/-b.z-a.xy/-a.z)+vec2(0.,1e-5));float one=-a.z*px,wd=max(.0085,one*.62);vec4 mv=position.y>0.?b:a;mv.xy+=vec2(-d.y,d.x)*position.x*wd;q=position.xy;A=rim(p)*min(1.,.0085/wd+.35)*(.55+.45*aR.w)*smoothstep(3.,8.,-a.z);Z=-mv.z;${END}}`,
    `void main(){float a=(1.-q.x*q.x)*smoothstep(-1.,.4,q.y)*(1.-smoothstep(.7,1.,q.y)*.6)*A*.55*seen(Z);if(a<.004)discard;gl_FragColor=vec4(mix(vec3(.86,.91,.95),vec3(.50,.58,.76),aNight)*a,a);}`, false, 6);
  const FLAKE = (v, size, sway) => `void main(){vec3 v=${v};float s1=sin(aT*(.7+aR.w*.9)+aR.x*50.),s2=cos(aT*(.6+aR.z*.8)+aR.y*50.);vec3 p=inBox(aR.xyz*B+v*aT+vec3(s1,0.,s2)*${sway});vec4 mv=modelViewMatrix*vec4(p,1.);float sz=${size},one=-mv.z*px;A=rim(p)*min(1.,sz/one+.25)*smoothstep(3.,8.,-mv.z);sz=max(sz,one*.75);
     float r=aT*(aR.w-.5)*2.+aR.x*6.;mv.xy+=mat2(cos(r),-sin(r),sin(r),cos(r))*position.xy*sz;q=position.xy;Z=-mv.z;${END}}`;
  const snow = mesh(14000, FLAKE('vec3(aWind.x*(.25+aW*5.5),-(1.0+aR.w*.8+aW*.9),aWind.y*(.25+aW*5.5))', '.026+.050*aR.z*aR.z', '(.45+.3*aR.w)'),
    `void main(){float d=length(q*vec2(1.,1.15)),a=smoothstep(1.,.25,d)*A*.92*seen(Z);if(a<.01)discard;gl_FragColor=vec4(mix(vec3(.97,.98,1.),vec3(.62,.68,.86),aNight)*a,a);}`, false, 6);
  const ash = mesh(1000, FLAKE('vec3(aWind.x*(.2+aW*2.),-(.45+aR.w*.35),aWind.y*(.2+aW*2.))', '.020+.032*aR.z', '.6'),
    `void main(){float a=smoothstep(1.,.5,length(q*vec2(1.,1.7)))*A*.8*seen(Z);if(a<.01)discard;gl_FragColor=vec4(mix(vec3(.30,.27,.27),vec3(.55,.52,.52),A)*a*mix(1.,.6,aNight),a);}`, false, 6);
  const dust = mesh(1300, FLAKE('vec3(aWind.x*(1.5+aW*9.),-.25+.2*aR.w,aWind.y*(1.5+aW*9.))', '.010+.014*aR.z', '.35'),
    `void main(){float a=smoothstep(1.,.2,length(q))*A*.6*seen(Z);if(a<.01)discard;gl_FragColor=vec4(vec3(.86,.72,.50)*mix(1.,.5,aNight)*a,a);}`, false, 6);
  // by day: seeds and pollen that catch the sun, going up and down with the warm air
  const motes = mesh(110, FLAKE('vec3(aWind.x*(.12+aW*1.1),.05*sin(aR.w*40.),aWind.y*(.12+aW*1.1))', '.012+.016*aR.z', '1.1'),
    `void main(){float a=exp(-dot(q,q)*3.5)*A*.5*(1.-aNight)*(.55+.45*sin(aT*1.3+Z*3.))*seen(Z);if(a<.01)discard;gl_FragColor=vec4(vec3(1.,.95,.76)*a,a*.6);}`, false, 5);
  // by night: fireflies low over the grass, each with its own slow light
  const flies = mesh(46, `void main(){vec3 h=vec3(sin(aT*.33+aR.x*40.)+sin(aT*.71+aR.y*30.)*.5,0.,cos(aT*.29+aR.z*40.)+cos(aT*.63+aR.w*30.)*.5)*1.5;vec3 b=vec3(aR.x*B.x,0.,aR.z*B.z)+h,o=mid-vec3(B.x*.5,0.,B.z*.5);vec3 p=vec3(mod(b.x-o.x,B.x)+o.x,mid.y+.45+aR.y*1.5+.3*sin(aT*.8+aR.w*20.),mod(b.z-o.z,B.z)+o.z);
     vec4 mv=modelViewMatrix*vec4(p,1.);mv.xy+=position.xy*.26;q=position.xy;float bl=sin(aT*(.8+aR.w*.7)+aR.x*60.);A=rim(p)*smoothstep(.1,.9,bl)*aNight;Z=-mv.z;${END}}`,
    `void main(){float r=dot(q,q),a=(exp(-r*7.)*.35+exp(-r*90.)*1.3)*A*(1.-smoothstep(.8,1.,r))*seen(Z);if(a<.004)discard;gl_FragColor=vec4(vec3(.86,1.,.40)*a,0.);}`, true, 6);
  return { group: G, U, at(x, y, z) { U.mid.value.set(x, y, z) },
    /** px: metres one dot of the screen covers, one metre from the eye */
    update(px, live = 1) { U.px.value = px; const v = k => A.U[k].value, dry = 1 - Math.min(1, v('aRain') * 3 + v('aSnow') * 2 + v('aAsh') + v('aFog') * .8); rain.on(v('aRain') < .03 ? 0 : .12 + v('aRain') * .88); snow.on(v('aSnow') < .03 ? 0 : v('aSnow')); ash.on(v('aAsh') < .03 ? 0 : v('aAsh')); dust.on(v('aDust') < .03 ? 0 : v('aDust')); motes.on(dry * live * (1 - v('aNight'))); flies.on(dry * live * v('aNight') * (1 - v('aW') * .7)) },
    get any() { return G.children.some(m => m.visible) } };
}

/** rings on the ground · ground(x, z) → height, or null where no drop lands */
export function splashes(THREE, A, ground, o = {}) {
  const N = o.n || 220, g = new THREE.InstancedBufferGeometry(), P = new Float32Array(N * 4).fill(-99), at = new THREE.InstancedBufferAttribute(P, 4); at.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1], 3)); g.setIndex([0, 2, 1, 0, 3, 2]); g.setAttribute('aP', at); g.instanceCount = N;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...A.U, ...(o.dep || {}) }, transparent: true, depthWrite: false, depthTest: !o.dep, toneMapped: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: `attribute vec4 aP;uniform float aT;varying vec2 q;varying float a,Z;void main(){a=(aT-aP.w)/.42;q=position.xz;vec4 mv=modelViewMatrix*vec4(aP.xyz+position*(a<1.?.17:0.)+vec3(0.,.035,0.),1.);Z=-mv.z;gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `varying vec2 q;varying float a,Z;uniform float aNight;${o.dep ? DEPTH : 'float seen(float z){return 1.;}'}void main(){if(a<0.||a>1.)discard;float r=length(q),k=(exp(-pow((r-a*.86)/.13,2.))*.55+exp(-r*r*60.)*step(a,.3)*.9)*(1.-a)*${o.dep ? 'seen(Z-.12)' : '1.'};if(k<.02)discard;gl_FragColor=vec4(mix(vec3(.88,.93,.96),vec3(.46,.54,.74),aNight)*k,k);}` }));
  m.frustumCulled = false; m.renderOrder = 4; m.visible = false; let next = 0, owed = 0;
  return { mesh: m, update(t, dt, x, z, r = 15) { const k = A.U.aRain.value; m.visible = k > .03 || t - (m.userData.till || -9) < 1; if (k <= .03) return; m.userData.till = t; owed = Math.min(N / 4, owed + dt * k * N / .46); while (owed >= 1) { owed--; const a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * r, X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d, y = ground(X, Z); if (y == null) continue; P.set([X, y, Z, t - Math.random() * .03], next * 4); next = (next + 1) % N } at.needsUpdate = true } };
}

/** a leaf bent along its rib */
export function leafShape(THREE) {
  const p = [], ix = [], L = [[-.5, .015], [-.36, .13], [-.14, .21], [.10, .19], [.32, .10], [.5, .01]]; for (const [x, w] of L) { const y = .10 * (1 - 4 * x * x); p.push(x, y, 0, x, y + w * .28, w, x, y + w * .28, -w) }
  for (let i = 0; i < L.length - 1; i++) { const a = i * 3, b = a + 3; ix.push(a, a + 1, b + 1, a, b + 1, b, a, b, b + 2, a, b + 2, a + 2) } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
const BARE = /pine|fir|conifer|spruce|larch|cypress|juniper|dead|snag|sapling-bare|snow|winter/;
const COLOURS = m => /autumn|maple/.test(m) ? ['#d9772a', '#e8a33a', '#b8452a', '#c9602c'] : /blossom|cherry/.test(m) ? ['#f2a7c4', '#f7c4d8', '#e98bb0', '#f4d0de'] : /birch|poplar/.test(m) ? ['#c9b84a', '#a9bf4e', '#d8c860', '#8fae3e'] : ['#8fae3e', '#a9bf4e', '#7c9438', '#c4a84a', '#b8853a'];
/** trees: [{ x, z, y, s, model }] · land(x, z) → { y, wet } the ground there · wet = water that carries it · blown = share of leaves that arrive on the wind instead of from a tree in sight · mat = the leaf's material (default: lit clay) */
export function leaves(THREE, A, trees, land, o = {}) {
  const N = o.n || 130, E0 = new THREE.Euler(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), SC = new THREE.Vector3(), M = new THREE.Matrix4(), C = new THREE.Color(), up = new THREE.Vector3(0, 1, 0), Q2 = new THREE.Quaternion();
  const mesh = new THREE.InstancedMesh(leafShape(THREE), o.mat || new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .8 }), N); mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.frustumCulled = false; mesh.castShadow = false; mesh.receiveShadow = !o.mat; mesh.name = 'wind-leaves';
  const list = trees.filter(t => t.model && !BARE.test(t.model)), P = Array.from({ length: N }, () => ({ live: 0 })); for (let i = 0; i < N; i++) { mesh.setMatrixAt(i, M.makeScale(0, 0, 0)); mesh.setColorAt(i, C.set('#8fae3e')) }
  const rnd = Math.random, size = o.size || .25, reach = o.reach || 24; let owed = 0, near = [], nearAt = -9, nx = 1e9, nz = 1e9;
  function drop(t, x, z) {
    const free = P.findIndex(p => !p.live); if (free < 0 || !near.length) return; const T = near[Math.floor(rnd() * near.length)], far = rnd() < (o.blown || 0), s = T.s || 1, a = rnd() * 6.283, r = (.5 + rnd() * 1.9) * s, c = COLOURS(T.model);
    Object.assign(P[free], { live: 1, x: T.x + Math.cos(a) * r, y: (T.y || 0) + (2.6 + rnd() * 3.6) * s, z: T.z + Math.sin(a) * r, vx: 0, vy: 0, vz: 0, a: rnd() * 6.283, b: rnd() * 6.283, spin: (rnd() < .5 ? -1 : 1) * (1 + rnd() * 2.4), rock: 2 + rnd() * 1.6, glide: .6 + rnd() * .7, ph: rnd() * 6.283, down: 0, till: 6 + rnd() * 9, size: size * (.7 + rnd() * .6), age: 0 });
    if (far) { const wx = A.U.aWind.value, u = rnd() * 6.283, d = Math.sqrt(rnd()) * reach * .6; Object.assign(P[free], { x: x + Math.cos(u) * d - wx.x * 3, z: z + Math.sin(u) * d - wx.y * 3 }); P[free].y = land(P[free].x, P[free].z).y + 1.5 + rnd() * 3.5 }   // carried here from a tree further off
   
    mesh.setColorAt(free, C.set(c[Math.floor(rnd() * c.length)]).multiplyScalar(.85 + rnd() * .3)); mesh.instanceColor.needsUpdate = true }
  return { mesh, trees: list.length, drop, get live() { return P.filter(p => p.live).length },
    update(t, dt, x, z) {
      const w = A.U.aW.value, wd = [A.U.aWind.value.x, A.U.aWind.value.y], gust = gustAt(t, x, z, wd, w); dt = Math.min(dt, .1);
      if (t - nearAt > 1 || Math.hypot(x - nx, z - nz) > 4) { nearAt = t; nx = x; nz = z; near = list.filter(q => Math.abs(q.x - x) < reach && Math.abs(q.z - z) < reach) }
      // calm air: one every few seconds · in a strong gust a handful at once
      owed += dt * A.leaf * (o.rate || 1) * (.25 + 5.5 * gust * gust) * Math.min(1, near.length / 5); while (owed >= 1) { owed--; drop(t, x, z) }
      let any = false;
      P.forEach((p, i) => {
        if (!p.live) return; any = true; p.age += dt; const g = gustAt(t, p.x, p.z, wd, w), L = land(p.x, p.z), flo = L.wet;
        if (!p.down) {
          // it slides to one side, stalls, turns and slides back, as a flat thing in air does; a gust carries it off and can lift it
          const s = Math.sin(p.age * p.rock + p.ph), k = Math.min(1, dt * 2.4), side = s * p.glide * (1.1 - Math.min(.7, g * .4));
          p.vx += (wd[0] * g * 3.2 + Math.cos(p.a) * side * 1.5 - p.vx) * k; p.vz += (wd[1] * g * 3.2 + Math.sin(p.a) * side * 1.5 - p.vz) * k; p.vy += (-(.45 + .75 * (1 - s * s)) + Math.max(0, g - .7) * .9 * Math.sin(p.age * 1.7 + p.ph) - p.vy) * k; p.a += p.spin * .35 * dt * (1 + g);
          p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y <= L.y + .035) { p.y = L.y + .035; p.down = 1; p.rest = 0 }
          Q.setFromEuler(E0.set(s * .85 * (1 + g * .5), p.a + p.age * p.spin * .4, Math.cos(p.age * p.rock * .7 + p.b) * .6 + g * Math.sin(p.age * 5 + p.b) * .7));
        } else {
          p.rest += dt; const go = flo ? .10 + g * .16 : Math.max(0, g - .62) * 3.4 * (.6 + .4 * Math.sin(t * 3 + p.ph)) * (p.till > 0 ? 1 : 0); p.x += wd[0] * go * dt; p.z += wd[1] * go * dt; p.y = L.y + .035 + (flo ? .012 * Math.sin(t * 1.6 + p.ph) : Math.min(.22, Math.max(0, go - .4) * .16) * Math.abs(Math.sin(t * 6 + p.ph)));
          if (!flo && go > .9 && rnd() < dt * .5) { p.down = 0; p.vy = 1.2 + rnd(); p.vx = wd[0] * go; p.vz = wd[1] * go }   // taken up again
          p.b += go * dt * (flo ? .4 : 3); Q.setFromEuler(E0.set(flo ? .06 * Math.sin(t + p.ph) : go * .5 * Math.sin(p.b * 2), 0, flo ? .05 * Math.cos(t * 1.2 + p.ph) : go * .5 * Math.cos(p.b * 2.3))).multiply(Q2.setFromAxisAngle(up, p.a + p.b));
        }
        const old = p.down ? Math.max(0, p.rest - p.till) / 1.5 : 0, far = Math.hypot(p.x - x, p.z - z) > reach + 10 || p.age > 40, k = p.size * Math.max(0, 1 - old) * Math.min(1, p.age * 4); if (old >= 1 || far) { p.live = 0; mesh.setMatrixAt(i, M.makeScale(0, 0, 0)); return }
        mesh.setMatrixAt(i, M.compose(V.set(p.x, p.y, p.z), Q, SC.setScalar(k))) });
      if (any) mesh.instanceMatrix.needsUpdate = true; mesh.visible = any } };
}

/** depth as the lens sees it: away from the sharp plane the picture is blurred, so the mist must have soft edges there too, or every crown and roof gets a jagged rim. Needs d(q), px */
export const SOFT = `float softZ(vec2 q,float z,float at){float k=smoothstep(3.,16.,abs(z-at));if(k<=0.)return z;float s=min(z,at+45.),R=1.+11.*k;for(int i=0;i<10;i++){float a=float(i)*2.4,l=sqrt((float(i)+.6)/10.)*R;s+=min(d(q+vec2(cos(a),sin(a))*l*px),at+45.);}return s/11.;}`;
/** the town: mist, cloud shadows and puddles over the finished photograph (js/town3d/clay.js makeLens), behind the people. Put the mesh in LENS.late */
export function atmosphere(THREE, A) {
  const U = { ...A.U, dep: { value: null }, inv: { value: new THREE.Matrix4() }, eye: { value: new THREE.Vector3() }, fwd: { value: new THREE.Vector3() }, nf: { value: new THREE.Vector2() }, dist: { value: 30 }, px: { value: new THREE.Vector2() }, base: { value: 0 }, tint: { value: new THREE.Vector4() } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 v;uniform sampler2D dep;uniform mat4 inv;uniform vec3 eye,fwd;uniform vec2 nf,px;uniform float dist,base;${AIR}
     float d(vec2 q){float r=texture2D(dep,q).r;return nf.x*nf.y/(nf.y-(nf.y-nf.x)*r);}
     vec3 place(vec2 q){vec4 a=inv*vec4(q*2.-1.,1.,1.);vec3 r=a.xyz/a.w-eye;return eye+r*(d(q)/dot(r,fwd));}
     ${SOFT}
     void main(){vec3 w=place(v),a=place(v+vec2(px.x*2.,0.))-w,b=place(v+vec2(0.,px.y*2.))-w;vec3 n=cross(a,b);float up=smoothstep(.90,.985,abs(n.y)/max(length(n),1e-6))*(1.-smoothstep(.16,.30,abs(w.y-base)));float z=d(v),zs=softZ(v,z,dist);w=eye+(w-eye)*(zs/z);w.y-=base;gl_FragColor=air(w,zs-dist,up);}` }));
  m.frustumCulled = false; m.renderOrder = 1; m.name = 'air-mist';
  return { mesh: m, update(C, depth, base) { const u = U; u.dep.value = depth; if (!depth) { m.visible = false; return } u.inv.value.multiplyMatrices(C.matrixWorld, C.projectionMatrixInverse); C.getWorldPosition(u.eye.value); C.getWorldDirection(u.fwd.value); u.nf.value.set(C.near, C.far); u.px.value.set(1 / depth.image.width, 1 / depth.image.height); u.base.value = base; const v = k => A.U[k].value; m.visible = v('aFog') + v('aRain') + v('aSnow') + v('aWet') + v('aDust') + v('aAsh') > .02 || v('aCloud') > .02 && v('aCloud') < .99 },
    dist(d) { U.dist.value = d } };
}
