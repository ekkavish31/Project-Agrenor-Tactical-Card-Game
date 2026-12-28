// v98.1720 · The mark of a click on the ground (user, 28 Dec 2026: boot prints and a quick ring of light that spreads, instead of the old footprint cursor).
// Two boot prints, one after the other, pointing the way the hero will arrive, inside a ring of honey light that runs outward. Gone in under a second.
// It lies where the hero will really stop. Behind a house it shows faintly through the wall.
//   const MARK = makeClickMark(THREE, S, { ground })     ground(x, z) = height of the steps / porch there
//   MARK.meshes → the page hands them to the lens as late light (js/town3d/clay.js), so they stay sharp
//   MARK.at(x, z, dx, dz)    a click: the spot, and the direction walked at its end
//   MARK.update(dt seconds)  every frame · MARK.live() = one is on the ground now
const HALF = 1.25, LIFE = .95, SLOTS = 3;   // half size (m) · seconds · clicks shown at once
export function makeClickMark(THREE, S, { ground = () => 0, size = 1 } = {}) {
  const still = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches } catch { return false } })();
  // compared as if it lay 1.3 m nearer to the camera, as the light at the doors: paving, grass and mats do not cut it, a house in front still hides it
  const vertexShader = `varying vec2 vP; void main(){ vP=vec2(uv.x*2.-1.,uv.y*2.-1.)*${HALF.toFixed(2)};
    vec4 v=modelViewMatrix*vec4(position,1.), c=projectionMatrix*v, n=projectionMatrix*(v+vec4(0.,0.,1.3,0.)); c.z=n.z/n.w*c.w; gl_Position=c; }`;
  // vP in metres, +y = the way walked
  const fragmentShader = `varying vec2 vP; uniform float uT, uGain, uStill;
    float oval(vec2 p, vec2 r){ float k=length(p/r); return (k-1.)*min(r.x,r.y); }
    float boot(vec2 p){ return min(oval(p-vec2(0.,.12),vec2(.115,.20)), oval(p-vec2(0.,-.20),vec2(.088,.10))); }   // sole and heel, a gap between them
    float ring(float r, float t, float w){ if(t<=0.||t>=1.) return 0.; float o=1.-(1.-t)*(1.-t)*(1.-t), d=(r-1.08*o)/(w*(1.25-t)); return (exp(-d*d)+.35*exp(-d*d*.12)*step(r,1.08*o))*(1.-t); }
    void main(){
      float r=length(vP), end=1.-smoothstep(.52,${LIFE.toFixed(2)},uT);
      float light=uStill>.5 ? exp(-pow((r-.75)/.05,2.))*end : ring(r,uT/.42,.075)+.6*ring(r,(uT-.12)/.42,.05);
      light+=.35*exp(-r*r*7.)*(1.-smoothstep(0.,.5,uT));
      float a=boot(vP-vec2(-.17,-.13)), b=boot(vP-vec2(.17,.17)), ia=smoothstep(0.,.07,uT), ib=smoothstep(.10,.17,uT);
      float sole=max((1.-smoothstep(-.012,.012,a))*ia,(1.-smoothstep(-.012,.012,b))*ib)*end;
      float rim=max((1.-smoothstep(.0,.075,a))*ia,(1.-smoothstep(.0,.075,b))*ib)*end*.62;   // a dark edge, to be read on sunny paving
      light*=1.-smoothstep(1.1,${HALF.toFixed(2)},r);
      vec3 c=vec3(1.,.80,.40)*light; float cover=min(.55,light*.5);
      c=mix(c,vec3(.20,.11,.04)*rim,rim); cover=max(cover,rim);
      c=mix(c,vec3(1.,.95,.76),sole); cover=max(cover,sole);
      if(max(cover,light)*uGain<.004) discard; gl_FragColor=vec4(c,cover)*uGain; }`;
  const geo = new THREE.PlaneGeometry(2 * HALF * size, 2 * HALF * size).rotateX(-Math.PI / 2).rotateY(Math.PI), meshes = [];   // the top of the picture looks toward +z
  const slots = Array.from({ length: SLOTS }, () => { const uT = { value: 9 };
    const parts = [[1, THREE.LessEqualDepth], [.5, THREE.GreaterDepth]].map(([gain, depthFunc]) => {
      const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms: { uT, uGain: { value: gain }, uStill: { value: still ? 1 : 0 } }, transparent: true, depthWrite: false, depthFunc, toneMapped: false,
        blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }));
      m.frustumCulled = false; m.renderOrder = 2; m.raycast = () => { }; m.name = 'click-mark'; S.add(m); meshes.push(m); return m });
    return { uT, parts } });
  let next = 0, warm = 4;   // the first frames draw it empty: the shader is ready before the first click
  return {
    meshes, live: () => slots.some(s => s.uT.value < LIFE),
    at(x, z, dx = 0, dz = 1) {
      const s = slots[next]; next = (next + 1) % SLOTS; s.uT.value = 0;
      for (const m of s.parts) { m.position.set(x, ground(x, z), z); m.rotation.y = Math.atan2(dx, dz); m.visible = true }
    },
    update(dt) { if (warm > 0) { warm--; return } for (const s of slots) { s.uT.value += dt; const on = s.uT.value < LIFE; for (const m of s.parts) m.visible = on } },
  };
}
