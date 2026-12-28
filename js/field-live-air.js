/* What moves on a battlefield (26 Dec 2026): trees, bushes and grass in the wind, running water, cloud shadows, mist, rain, snow, sand, ash, leaves, fireflies. The weather is js/weather.js, the shaders are the towns' (js/town3d/air3d.js).
   The place itself is drawn only when the camera moves (js/field-live-gl.js: millions of triangles). Drawing it anew for every breath of wind would cost far too much, so the finished picture is brought to life instead:
     after every full drawing the leaves and the grass alone are drawn once more, small, as a map of how far each spot gives way to the wind (mask);
     then, 30 times a second, one pass over the picture shifts the leaves by that map, lets the water run, lays clouds, puddles and mist over it (life) and draws what falls through the air (air) as a layer of its own.
   Rocks, houses, the grid and the people never shift.
     const NAT = nature({ … });   NAT.due(now) = time for the next picture?   NAT.mask() after a full drawing   NAT.life(show, still)   NAT.air() → canvas to lay over the fighters, or null */
import { AIR, SOFT, GUST, airState, fall, splashes, leaves } from './town3d/air3d.js';
import { motes } from './field-motes.js?v=v98.1738';
export function nature({ men, THREE, RR, S, root, L, T, u, quad, show, cam, sizes, things, extra, floorAt, inside, isWet, CELL, WET, R, EDGE, NIGHT }) {
  const W = window.Weather, under = T.light === 'mine'; if (!W?.on || under && !T.grand) return null; const ground = T.auto ? T.land : T.land === 'town' ? 'town' : T.land, sky = () => under ? { ...W.at('talchor', 1, 720, { hold: 'breeze' }), wind: .04, rain: 0, snow: 0, fog: 0, cloud: 0, dust: 0, ash: 0, leaf: 0 } : T.grand === 'lava' ? { ...W.at('talchor', 1, 720, { hold: 'breeze' }), cloud: .2, leaf: 0 } : T.calm ? W.at('talchor', 1, 720, { hold: 'breeze' }) : W.field(ground);   // under the ground no wind blows: only what floats there
  const A = airState(THREE), night = T.light === 'night' ? 1 : T.light === 'dusk' ? .5 : 0; Object.assign(u, A.U, { mask: { value: null }, sway: { value: 0 }, wetY: { value: WET }, over: { value: 0 } });
  /* ---- how far each spot of the picture gives way (m) */
  const mrt = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), MASK = { value: 0 }, LAYER = 5, done = new Set();
  const give = (m, grass) => { if (done.has(m)) return; done.add(m); const prior = m.onBeforeCompile.bind(m), key = m.customProgramCacheKey();
    m.onBeforeCompile = (sh, r) => { prior(sh, r); Object.assign(sh.uniforms, { giving: MASK, dep: u.dep, nf: u.nf, mpx: u.mpx }); const at = sh.vertexShader.includes('// agrenor:begin-done') ? '// agrenor:begin-done' : '#include <begin_vertex>';
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vGive;').replace(at, at + `
        {mat4 GM=modelMatrix;
        #ifdef USE_INSTANCING
         GM=modelMatrix*instanceMatrix;
        #endif
        float gh=${grass ? '.10' : 'max((GM*vec4(transformed,1.)).y-(GM*vec4(0.,0.,0.,1.)).y,0.)'};vGive=${grass ? '.075' : 'gh*gh/(1.+gh*.12)*.0062+smoothstep(.05,.9,gh)*.050'};}`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGive;uniform float giving;uniform sampler2D dep;uniform vec2 nf,mpx;').replace(/\}\s*$/, `if(giving>.5){float r=texture2D(dep,gl_FragCoord.xy*mpx).r,z=nf.x*nf.y/(nf.y-(nf.y-nf.x)*r);gl_FragColor=vec4(vec2(1.,${grass ? '1.' : '0.'})*vGive*step(vViewPosition.z-.5,z),0.,1.);}}`) };
    m.customProgramCacheKey = () => key + '|give' + (grass ? 1 : 0); m.needsUpdate = true };
  u.mpx = { value: new THREE.Vector2(1, 1) }; let green = 0;
  root.traverse(o => { if (!o.isMesh || Array.isArray(o.material)) return; const m = o.material, leaf = m.userData.leaf || /foliage atlas|\| flora$/.test(m.name); if (!leaf && !o.userData.growth) return; give(m, !leaf); o.layers.enable(LAYER); green++ }); S.traverse(o => { if (o.isLight) o.layers.enable(LAYER) });
  const mask = () => { if (!green) return; const [w, h] = sizes(), a = Math.max(8, w >> 1), b = Math.max(8, h >> 1); if (mrt.width !== a || mrt.height !== b) mrt.setSize(a, b); u.mpx.value.set(1 / a, 1 / b); MASK.value = 1; const keep = cam.layers.mask; cam.layers.set(LAYER); RR.setRenderTarget(mrt); RR.setScissorTest(false); RR.clear(); RR.render(S, cam); cam.layers.mask = keep; MASK.value = 0; u.mask.value = mrt.texture; fresh = true };
  /* ---- the picture alive. shift(v) is also what cover() and fronts() must look through, or a crown would show twice */
  let fresh = false;
  const live = new THREE.WebGLRenderTarget(16, 16, { depthBuffer: false, colorSpace: THREE.NoColorSpace });
  const pass = quad(`
  #define PUD .08   /* smaller puddles than in a town: a wet cell must not look like water one cannot cross */
  uniform float over,wetY;${AIR.replace('uniform float aT,aW,aRain', 'uniform float aRain').replace('uniform vec2 aWind,aDrift', 'uniform vec2 aDrift')}
    ${SOFT}
    void main(){vec2 q=shift(v);vec3 w=place(q);float z=d(q),far=dot(w-mid,fwd);vec2 cell=floor(w.xz/${CELL}+.5);vec4 lv=texture2D(lvl,(cell+${(R + 1).toFixed(1)}+.5)/${(2 * R + 3).toFixed(1)});float out1=max(abs(w.x),abs(w.z))-${EDGE.toFixed(2)};
      float wat=lv.g>1.5||lv.g>.2&&lv.g<.3?1.-smoothstep(.05,.13,abs(w.y-wetY)):0.;vec3 c;
      if(wat>.01){vec2 p=w.xz;float t=aT;vec2 g=vec2(ab(p*1.7+vec2(t*.34,t*.16))-ab(p*1.7+vec2(.13+t*.34,t*.16)),ab(p*1.9-vec2(t*.2,t*.31))-ab(p*1.9-vec2(t*.2,t*.31-.13)))*(.7+aW);
        c=texture2D(fin,q+g*px*ppm*fdist/z*.55*wat).rgb;float day=1.-aNight*.55,s=ab(vec2(dot(p,aWind)*.9-t*(.45+aW*.8),dot(p,vec2(-aWind.y,aWind.x))*2.7)+g*3.);
        c+=(vec3(.30,.36,.36)*smoothstep(.62,.80,s)*.55+vec3(.9,.95,.9)*pow(clamp(g.x*2.6+g.y*1.7+.34,0.,1.),7.)*.55*(1.-aRain*.7))*day*wat;c+=vec3(.42,.48,.50)*ringsOf(p,aRain)*wat*day;}
      else c=texture2D(fin,q).rgb;
      // under clouds: less sun, cooler, softer
      float l=dot(c,vec3(.2126,.7152,.0722));c=mix(c,mix(vec3(l),c,.72)*vec3(.80,.87,.97)*.93,over);
      vec3 a=place(q+vec2(px.x*2.,0.))-w,b=place(q+vec2(0.,px.y*2.))-w,n=cross(a,b);float gy=out1>0.?w.y*.3:abs(w.y-lv.r-dot(lv.ba,w.xz-cell*${CELL}));float up=smoothstep(.88,.98,abs(n.y)/max(length(n),1e-6))*(1.-smoothstep(.10,.22,abs(gy)))*(1.-wat)*(1.-smoothstep(8.,20.,z-fdist));
      float zs=softZ(q,z,fdist);w=eye+(w-eye)*(zs/z);w.y-=lv.g>.5?lv.r:0.;vec4 o=z>nf.y*.96?vec4(0.):air(w,zs-fdist-4.,up);   // a crack between two stones looks out to nowhere: no mist there
      gl_FragColor=vec4(clamp(c*(1.-o.a)+o.rgb,0.,1.),1.);}`);
  /* ---- in the air */
  const AS = new THREE.Scene(), view = { value: new THREE.Vector2() }, dep = { dep: u.dep, nf: u.nf, view }, box = 2 * EDGE + 16, FALL = fall(THREE, A, { dep, box: [box, 17, box] });
  const land = (x, z) => { const a = Math.round(x / CELL), b = Math.round(z / CELL), f = floorAt(a, b), wet = isWet(a, b); return { y: wet ? WET : inside(a, b) ? f[0] + f[1] * (x - a * CELL) + f[2] * (z - b * CELL) : Math.max(0, f[0]), wet } };
  const HITS = splashes(THREE, A, (x, z) => { const l = land(x, z); return l.wet ? null : l.y }, { dep, n: 260 });
  const leafMat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, depthTest: true, uniforms: { ...A.U, ...dep, over: u.over }, vertexShader: 'varying vec3 c;varying float Z;void main(){vec4 p=instanceMatrix*vec4(position,1.);vec3 n=normalize(mat3(instanceMatrix)*normal);c=instanceColor*(.62+.62*abs(dot(n,normalize(vec3(-.42,1.,.55)))));vec4 mv=modelViewMatrix*p;Z=-mv.z;gl_Position=projectionMatrix*mv;}',
    fragmentShader: `varying vec3 c;varying float Z;uniform sampler2D dep;uniform vec2 nf,view;uniform float aNight,over;void main(){float r=texture2D(dep,gl_FragCoord.xy/view).r;if(nf.x*nf.y/(nf.y-(nf.y-nf.x)*r)<Z-.16)discard;vec3 k=pow(c,vec3(1./2.2));k*=mix(vec3(.86,.82,.74),vec3(.42,.47,.66),aNight)*(1.-.18*over);gl_FragColor=vec4(k,1.);}` });
  const trees = [...things.filter(t => /^tree-/.test(t.model || '')).map(t => ({ x: t.x, z: t.z, y: t.o.position.y, s: t.o.children[0]?.scale.x || .5, model: t.model })), ...extra], LEAF = leaves(THREE, A, trees, land, { n: 130, mat: leafMat, size: .28, reach: EDGE + 9, rate: 1.4, blown: .6 });
  const MOTES = motes({ THREE, A, dep, EDGE, T, men }); AS.add(FALL.group, HITS.mesh, LEAF.mesh, MOTES.group); if (under) FALL.group.visible = false; const pic = document.createElement('canvas'); let has = false, at = 0, last = 0, now = null, asked = -9, calm = 0;
  return {
    A, LEAF, FALL, get weather() { return now }, get over() { return u.over.value }, target: live,
    MOTES, /** 30 pictures a second; 20 on a computer that already gives way everywhere else */
    due: (t, step = 0) => t - at >= (step >= 3 ? 48 : 31),
    mask, moved() { fresh = false; calm = 0 },
    /** draws the living picture from u.fin into live · still = the camera rests (the map fits the picture) */
    life(t, still, share = 1) {
      const [w, h] = sizes(), s = t / 1000, dt = Math.min(.1, Math.max(0, (t - last) / 1000)); at = last = t; if (!now || s - asked > 1) { asked = s; now = sky() } A.set(now, s, dt, night);
      calm = still && fresh ? Math.min(1, calm + dt * 2.5) : 0; u.sway.value = calm; u.over.value = Math.max(0, A.U.aCloud.value - .5) * 2 * (1 - night * .5); u.mid.value.set(0, 0, 0);
      if (live.width !== w || live.height !== h) live.setSize(w, h); show(pass, live); u.fin.value = live.texture;
      HITS.update(s, dt, 0, 0, EDGE + 3); LEAF.update(s, dt, 0, 0); FALL.at(0, 0, 0); FALL.update(1 / u.ppm.value / u.fdist.value, 1); MOTES.update(s, 1 / u.ppm.value / u.fdist.value, share);
      has = MOTES.any || FALL.any || HITS.mesh.visible || LEAF.mesh.visible; if (!has) return;
      view.value.set(w, h); RR.setRenderTarget(null); RR.setScissorTest(false); RR.setViewport(0, 0, w, h); RR.clear(); const sh = RR.shadowMap.needsUpdate; RR.render(AS, cam); RR.shadowMap.needsUpdate = sh;
      if (pic.width !== w || pic.height !== h) { pic.width = w; pic.height = h } const g = pic.getContext('2d'); g.clearRect(0, 0, w, h); g.drawImage(RR.domElement, 0, 0);
    },
    air: () => has ? pic : null,
  };
}
/** the lines cover() and fronts() share with the living picture · off when there is no weather */
export const shiftOf = on => on ? `uniform sampler2D mask;uniform float sway;${GUST}
    vec2 shift(vec2 q){if(sway<=0.)return q;vec2 k=textureLod(mask,q,1.).rg*.5+textureLod(mask,q,2.6).rg*.5;float g=k.r;if(g<.0015)return q;vec3 w=place(q);float t=aT,G=gustAt(w.xz,aWind,t,aW),ph=w.x*.07+w.z*.05;
      vec2 l=aWind*(G*.40*sin(t*.55+ph*.6)+(.08+.22*G)*sin(t*.78+ph))+vec2(-aWind.y,aWind.x)*(.04+.10*G)*sin(t*.51+ph*1.7);float f=.16+.55*G;
      vec3 m=vec3(l.x,0.,l.y)*g*1.5+vec3(sin(t*1.9+w.y*1.8+w.z*1.3),.6*sin(t*2.3+w.x*1.7+w.z),sin(t*2.1+w.x*1.5+w.y))*min(k.g,.09)*f*.42+vec3(sin(t*4.7+w.y*5.+w.x*4.),.7*sin(t*5.3+w.x*5.+w.z*4.),0.)*min(k.g,.05)*f*.30;   // only grass blades move each for itself
      vec4 a=pv*vec4(w-m,1.);vec2 o=a.xy/a.w*.5+.5;return q+clamp(o-q,vec2(-.02),vec2(.02))*sway;}` : 'vec2 shift(vec2 q){return q;}';
