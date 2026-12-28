/* What floats in the air of a battlefield (user, 28 Dec 2026): embers over the lava, gold dust in the sun, seeds, glints of ice, violet sparks under the moon, crystal lights in a cave, low mist round the field.
   Each place has its own set (SETS, by the `grand` of js/field-r19-scenes.js). Rain, snow, leaves and fireflies are js/town3d/air3d.js; these lie in the same layer (js/field-live-air.js) and obey the same switch.
     const M = motes({ THREE, A, dep, EDGE, T, men })      men() → [{ x, y, z }] feet of everybody standing      M.update(seconds, metres per dot, share)
     FieldMotes.hit(x, y, z, 'r,g,b', strength)            a blow landed: what floats there is blown apart and takes its colour, then settles again; sparks fly from the blow
   All of it is counted on the graphics card; a piece that is behind a person is not drawn over them. */
const MEN = 12, HITS = 3;
/* [shape, how many, size m, wind it takes, up m/s, sway m, ceiling m, colour, colour, strength, beat, where]   where: 0 = everywhere, 1 = only outside the field
   shapes: glow = a point of light with a halo · seed = a dandelion's · glint = flashes for a moment · streak = thrown along its way · flake = dull, falls · mist = wide and soft */
const SHAPE = { glow: 0, seed: 1, glint: 2, streak: 3, flake: 4, mist: 5 };
const SETS = {
  lava: [['glow', 410, 0.128, .35, .95, .55, 11, '#ff6a18', '#ffc860', 1.49, 2.6, 0], ['streak', 82, 0.048, .6, 3.4, .5, 9, '#ff8a2a', '#ffe08a', 1.56, 0, 1], ['flake', 220, 0.048, .4, -.35, .6, 14, '#2a2022', '#6a5450', 1.01, 0, 0], ['mist', 33, 3.68, .5, .10, .4, 3, '#7a2410', '#401410', 0.36, 0, 1]],
  gorge: [['glow', 290, 0.076, .5, .05, .9, 9, '#ffe2a0', '#fff6da', 0.81, 1.1, 0], ['seed', 60, 0.105, .9, .04, .9, 7, '#fffaf0', '#fff1d0', 1.15, 0, 0], ['mist', 30, 3.91, .5, 0, .5, 2, '#f6ead0', '#e8dcc0', 0.36, 0, 1]],
  crags: [['glow', 260, 0.076, .5, .05, .9, 9, '#fff0b8', '#ffffff', 0.74, 1.1, 0], ['seed', 60, 0.105, .9, .04, .9, 7, '#ffffff', '#fff6da', 1.15, 0, 0], ['mist', 30, 3.91, .6, 0, .5, 2, '#eef2ec', '#dfe6dc', 0.4, 0, 1]],
  canyon: [['streak', 216, 0.022, 5.5, .05, .3, 3.5, '#f0c88a', '#fff0cc', 0.65, 0, 0], ['glow', 220, 0.071, .9, .06, .8, 9, '#ffd694', '#fff2d0', 0.74, 1.0, 0], ['mist', 30, 4.14, 1.4, 0, .5, 2, '#e8c79a', '#d9ae80', 0.36, 0, 1]],
  vale: [['seed', 110, 0.112, .9, .05, 1.0, 7, '#ffffff', '#fff8e0', 1.22, 0, 0], ['glow', 290, 0.071, .5, .05, .9, 8, '#fff2a8', '#fffbe0', 0.74, 1.1, 0], ['mist', 21, 3.91, .5, 0, .5, 1.6, '#eef4e4', '#e0ead4', 0.29, 0, 1]],
  town: [['glow', 260, 0.071, .5, .05, .9, 8, '#ffe9a8', '#fffbe0', 0.74, 1.1, 0], ['seed', 40, 0.105, .9, .05, 1.0, 7, '#ffffff', '#fff8e0', 1.15, 0, 0]],
  wood: [['glow', 360, 0.085, .3, .04, .9, 10, '#f4f0a0', '#fffce0', 0.88, 1.0, 0], ['glow', 80, 0.196, .15, .10, 1.2, 4, '#a8f070', '#e4ff9a', 0.94, 1.6, 0], ['mist', 39, 3.91, .35, 0, .5, 2, '#d8e4b8', '#c4d4a4', 0.4, 0, 1]],
  ice: [['glint', 500, 0.145, .5, -.10, .6, 9, '#d8f0ff', '#ffffff', 1.49, 2.2, 0], ['flake', 220, 0.036, 1.1, -.45, .7, 12, '#ffffff', '#eaf4ff', 1.15, 0, 0], ['mist', 36, 4.14, 1.6, 0, .5, 1.6, '#f4f9ff', '#dce8f6', 0.43, 0, 1]],
  coast: [['streak', 120, 0.019, 4.2, .04, .2, 1.6, '#ffe8bc', '#fff8e4', 0.59, 0, 0], ['glow', 220, 0.075, .9, .05, .9, 8, '#fff2cc', '#ffffff', 0.74, 1.1, 0], ['mist', 30, 3.91, 1.2, .04, .5, 1.6, '#ffffff', '#e6f2f4', 0.36, 0, 1]],
  ash: [['flake', 410, 0.048, .8, -.32, .8, 13, '#5a5052', '#a89c98', 1.01, 0, 0], ['glow', 150, 0.116, .6, .55, .7, 9, '#ff6a22', '#ffb866', 1.35, 2.6, 0], ['mist', 36, 4.14, .8, 0, .5, 2.4, '#9a8078', '#7c6a68', 0.43, 0, 1]],
  cave: [['glow', 260, 0.071, .10, .03, .7, 9, '#e8c890', '#fff0cc', 0.68, .9, 0], ['glow', 110, 0.187, .05, .16, .9, 7, 'crystal', 'crystal', 1.15, 1.4, 0], ['mist', 30, 3.91, .15, 0, .5, 1.8, 'crystal', '#5a4a5c', 0.18, 0, 1]],
  moon: [['glow', 310, 0.119, .15, .22, .9, 9, '#a878ff', '#e8d0ff', 1.22, 1.5, 0], ['glint', 170, 0.145, .15, .10, .6, 8, '#cfc0ff', '#ffffff', 1.35, 1.7, 0], ['mist', 36, 4.14, .4, 0, .5, 1.8, '#8a78c8', '#5c4c96', 0.43, 0, 1]]
};
export function motes({ THREE, A, dep, EDGE, T, men }) {
  const G = new THREE.Group(), set = SETS[T.grand] || [], night = T.light === 'night'; G.name = 'motes'; if (!set.length) return { group: G, any: false, update() {} };
  const B = [2 * EDGE + 13, 0, 2 * EDGE + 13], M = { value: Array.from({ length: MEN }, () => new THREE.Vector4(0, -99, 0, 0)) }, HP = { value: Array.from({ length: HITS }, () => new THREE.Vector4(0, -99, 0, 99)) }, HC = { value: Array.from({ length: HITS }, () => new THREE.Vector4()) }, one = { value: .01 }, born = Array(HITS).fill(-99); let turn = 0, now = 0;
  const col = c => new THREE.Color(c === 'crystal' ? T.crystals || '#ffb45a' : c).convertLinearToSRGB();
  const VS = `attribute vec4 aR;uniform float aT,aW,one,size,sway,top,beat,outer,rise,drift;uniform vec2 aWind;uniform vec4 men[${MEN}],hp[${HITS}],hc[${HITS}];uniform vec3 B;varying vec2 q;varying float A,Z,mixk;varying vec3 lit;
    void main(){vec3 v=vec3(aWind.x*(.10+aW)*drift,rise*(.55+.9*aR.w),aWind.y*(.10+aW)*drift),box=vec3(B.x,top,B.z);float s1=sin(aT*(.35+aR.w*.6)+aR.x*50.),s2=cos(aT*(.31+aR.z*.5)+aR.y*50.);
      vec3 p=mod(aR.xyz*box+v*aT+vec3(s1,s2*.35,s2)*sway,box);p.xz-=B.xz*.5;p.y-=.25;float e=max(abs(p.x),abs(p.z));
      A=(1.-smoothstep(.80,1.,e/(B.x*.5)))*smoothstep(-.25,.35,p.y)*(1.-smoothstep(top*.55,top-.3,p.y));if(outer>.5)A*=smoothstep(${(EDGE * .92).toFixed(2)},${(EDGE + 2.5).toFixed(2)},e);
      /* a blow blows it apart and lends it its light */
      lit=vec3(0.);for(int i=0;i<${HITS};i++){vec3 d=p-hp[i].xyz;float g=hp[i].w,r=length(d);if(g<4.){float f=exp(-r*r/(5.*hc[i].w));p+=d/max(r,.25)*f*1.5*hc[i].w*(1.-exp(-g*11.))*exp(-g*1.5);lit+=hc[i].rgb*f*exp(-g*2.2)*1.6;}}
      vec4 mv=viewMatrix*vec4(p,1.);Z=-mv.z;float sz=size*(.55+.9*aR.z*aR.z),px=Z*one;A*=smoothstep(2.5,6.,Z);
      if(outer<.5)for(int i=0;i<${MEN};i++){vec4 m=viewMatrix*vec4(men[i].xyz+vec3(0.,.85,0.),1.);vec2 o=(mv.xy/Z-m.xy/-m.z)*-m.z/vec2(.62,1.05);if(Z>-m.z+.15)A*=smoothstep(.75,1.15,length(o));}
      if(beat>0.)A*=.45+.55*sin(aT*beat*(.6+.8*aR.x)+aR.y*60.);mixk=aR.x;A*=min(1.,sz/px+.2);sz=max(sz,px*.9);
      #if KIND == 3
      vec4 b=viewMatrix*vec4(p-v*(.05+.05*aR.z),1.);vec2 d=normalize(mv.xy/-mv.z-b.xy/-b.z+vec2(0.,1e-5));if(position.y<0.)mv=b;mv.xy+=vec2(-d.y,d.x)*position.x*sz*.5;
      #elif KIND == 5
      mv.xy+=position.xy*sz*vec2(1.7,.62);
      #else
      float r=aT*(aR.w-.5)*1.4+aR.x*6.;mv.xy+=mat2(cos(r),-sin(r),sin(r),cos(r))*position.xy*sz;
      #endif
      q=position.xy;gl_Position=projectionMatrix*mv;}`;
  const FS = `varying vec2 q;varying float A,Z,mixk;varying vec3 lit;uniform float aT,power;uniform vec3 c1,c2;uniform sampler2D dep;uniform vec2 nf,view;
    float far(){float r=texture2D(dep,gl_FragCoord.xy/view).r;return nf.x*nf.y/(nf.y-(nf.y-nf.x)*r)-Z;}
    void main(){float r=length(q),a=0.,add=0.;vec3 c=mix(c1,c2,mixk);if(r>1.)discard;float s=far();
      #if KIND == 0
      a=(exp(-r*r*15.)*1.2+exp(-r*r*4.)*.55)*(1.-smoothstep(.7,1.,r));c=mix(c,vec3(1.),exp(-r*r*32.)*.65);add=1.;
      #elif KIND == 1
      float n=atan(q.y,q.x)*5.5;a=exp(-r*r*30.)*.8+(.45+.55*pow(abs(cos(n)),3.))*pow(1.-r,1.5)*.55;add=.35;
      #elif KIND == 2
      a=(exp(-r*r*50.)*1.4+(exp(-abs(q.x)*17.)*exp(-abs(q.y)*3.)+exp(-abs(q.y)*17.)*exp(-abs(q.x)*3.)))*(1.-smoothstep(.6,1.,r))*step(0.,A);add=1.;
      #elif KIND == 3
      a=(1.-q.x*q.x)*smoothstep(-1.,.8,q.y)*(1.-smoothstep(.85,1.,q.y));add=.7;
      #elif KIND == 4
      a=1.-smoothstep(.45,.95,length(q*vec2(1.,1.6)));
      #else
      a=pow(max(0.,1.-r*r),2.);
      #endif
      #if KIND == 5
      a*=smoothstep(0.,1.6,s);
      #else
      a*=smoothstep(-.02,.22,s);
      #endif
      #if KIND == 2
      a*=pow(max(0.,A),5.)*power;
      #else
      a*=max(0.,A)*power;
      #endif
      float l=dot(lit,vec3(.333));c=mix(c,lit*1.4,min(.85,l*1.6));a*=1.+l*2.2;a=min(a,1.);if(a<.004)discard;c=min(c,vec3(1.));gl_FragColor=vec4(c*a,a*mix(1.,max(c.r,max(c.g,c.b)),add));   // never less alpha than colour: the layer goes through a 2D canvas, which would cut such light down to grey
    }`;
  let seed = 977; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, all = [];
  for (const [shape, n0, size, drift, rise, sway, top, c1, c2, power, beat, outer] of set) { const n = shape === 'mist' ? n0 : Math.round(n0 * 2);
    const g = new THREE.InstancedBufferGeometry(), R = new Float32Array(n * 4); for (let i = 0; i < R.length; i++) R[i] = rnd(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('aR', new THREE.InstancedBufferAttribute(R, 4));
    const num = Object.fromEntries(Object.entries({ size: shape === 'mist' || shape === 'streak' ? size : size * 1.25, drift, rise, sway, top: shape === 'mist' ? top : top * .62, beat, outer }).map(([k, v]) => [k, { value: v }])), dim = night && T.grand !== 'moon' && T.grand !== 'lava' ? shape === 'glow' && T.grand !== 'ash' ? .55 : .45 : 1;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ defines: { KIND: SHAPE[shape] }, uniforms: { ...A.U, ...dep, ...num, men: M, hp: HP, hc: HC, one, B: { value: new THREE.Vector3(...B) }, c1: { value: col(c1) }, c2: { value: col(c2) }, power: { value: power * dim * 1.3 } }, vertexShader: VS, fragmentShader: FS,
      transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, toneMapped: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor })); m.frustumCulled = false; m.renderOrder = shape === 'mist' ? 4 : 6; G.add(m); all.push([m, n]);
  }
  /* what a blow throws up: sparks in its colour mixed with the colour of the place, slowed by the air, drifting off and dying within two seconds */
  { const [, , , , , , , c1] = set[0], n = HITS * 46, g = new THREE.InstancedBufferGeometry(), R = new Float32Array(n * 4); for (let i = 0; i < R.length; i++) R[i] = rnd(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('aR', new THREE.InstancedBufferAttribute(R, 4)); g.instanceCount = n;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ defines: { KIND: 0 }, uniforms: { ...A.U, ...dep, hp: HP, hc: HC, one, c1: { value: col(c1) }, c2: { value: col(c1) }, power: { value: 1.5 } }, fragmentShader: FS.replace('vec3 c=mix(c1,c2,mixk);', 'vec3 c=mix(lit,c1,mixk*.55);').replace('float l=dot(lit,vec3(.333));', 'float l=0.;'), vertexShader: `attribute vec4 aR;uniform float aT,aW,one;uniform vec2 aWind;uniform vec4 hp[${HITS}],hc[${HITS}];varying vec2 q;varying float A,Z,mixk;varying vec3 lit;
      void main(){int i=int(mod(float(gl_InstanceID),${HITS}.));vec4 h=hp[i],k=hc[i];float g=h.w,life=.7+1.3*aR.w;q=position.xy;mixk=aR.z;lit=k.rgb;A=g<life?(1.-g/life)*(.6+.4*sin(aT*19.+aR.x*60.)):0.;if(A<=0.){Z=1.;gl_Position=vec4(2.,2.,2.,1.);return;}
        float a=aR.x*6.2832,e=aR.y*1.5-.25,far=(.7+2.1*aR.z)*k.a*(1.-exp(-g*3.2));vec3 p=h.xyz+vec3(cos(a)*cos(e),sin(e)*.9,sin(a)*cos(e))*far+vec3(aWind.x*aW*g,.35*g-.55*g*g,aWind.y*aW*g)+vec3(sin(g*5.+aR.x*40.),0.,cos(g*4.+aR.y*40.))*.10*g;
        vec4 mv=viewMatrix*vec4(p,1.);Z=-mv.z;float sz=(.055+.10*aR.y*aR.y)*(.6+.4*k.a)*(1.-.5*g/life);mv.xy+=position.xy*max(sz,Z*one*1.2);gl_Position=projectionMatrix*mv;}`,
      transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, toneMapped: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor })); m.frustumCulled = false; m.renderOrder = 7; G.add(m) }
  window.FieldMotes = { hit(x, y, z, rgb, k = 1) { const i = turn = (turn + 1) % HITS, c = String(rgb).split(',').map(v => v / 255); born[i] = now; HP.value[i].set(x, y, z, 0); HC.value[i].set(c[0], c[1], c[2], k) } };
  return { group: G, any: true, update(s, px, share = 1) {
    now = s; one.value = px; const list = men?.() || []; for (let i = 0; i < MEN; i++) { const q = list[i]; if (q) M.value[i].set(q.x, q.y, q.z, 0); else M.value[i].set(0, -99, 0, 0) }
    for (let i = 0; i < HITS; i++) HP.value[i].w = Math.min(99, s - born[i]); for (const [m, n] of all) m.geometry.instanceCount = Math.ceil(n * share) } };
}
