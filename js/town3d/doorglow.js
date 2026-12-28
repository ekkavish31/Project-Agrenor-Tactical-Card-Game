// v98.1564 · Light at the ways in of a 3D town (user, 23 Dec 2026: no building highlight / place card under the mouse, light at the entrance instead).
// For every place: a triangle of honey light with round corners on the ground, pointing into its door, and a few motes rising from it.
// Soft all the time; `lit(P)` = pointed at, walked to or stood at → brighter. The pool's picture is js/door-glow.js (shared with the 2D village).
//   const DG = makeDoorGlow(THREE, S, PLACES, { y, macro, ground })   after the ground is dressed · y = height above the ground · ground(x, z) = height of the steps / porch there
//   DG.meshes → the page hands them to the lens as late light (js/town3d/clay.js), so the photograph does not blur or tone them
//   DG.pick(ray) → the place whose light is pointed at · DG.under(x, z, metres) → the place whose light somebody there stands on
//   DG.update(t seconds, dt, lit, ppu, night, focus)          every frame · ppu = device px per metre · night 0…1 (a little stronger on the dark ground) · focus = the hero under the macro lens
export function makeDoorGlow(THREE, S, PLACES, { y = 0.1, macro = false, ground = () => 0 } = {}) {
  const DG = window.DoorGlow, list = PLACES.filter(P => !P.walkOnly), n = list.length; if (!DG || !n) return null;
  const R = macro ? 0.875 : 0.725,   // half of the first size (user, 23 Dec 2026)
     GAIN = macro ? 1.45 : 1,   // the macro view looks from lower down and darkens the ground: a little larger and stronger there, to look the same on the screen
     MOTES = 7, uT = { value: 0 }, uPx = { value: 60 }, uNear = { value: new THREE.Vector3(0, 0, 0) }, uNight = { value: 0 }, M4 = new THREE.Matrix4(), meshes = [];
  // added light with a little cover of its own, so that it still tints a sunny pavement instead of only washing it out
  const mat = o => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, ...o, uniforms: { uT, uPx, uNight, uNear } });
  const add = (o, order) => { o.frustumCulled = false; o.renderOrder = order; o.raycast = () => { }; o.name = 'door-glow'; S.add(o); meshes.push(o); return o };
  // the light lies in front of the door, its tip at the sill; an open place (notice board …) is pointed at from where the hero stands, a gate outward from the town
  const away = P => { const v = P.face[0] || P.face[1] ? P.face : P.gate ? [-P.door.x, -P.door.z] : [P.stand[0] - P.door.x, P.stand[1] - P.door.z], l = Math.hypot(...v); return l > .05 ? [v[0] / l, v[1] / l] : [.7071, .7071] };
  const at = P => { const f = away(P), k = P.gate ? 0 : R * .52; return [P.door.x + f[0] * k, P.door.z + f[1] * k] };
  const on = new Float32Array(n), aOn = new THREE.InstancedBufferAttribute(on, 1); aOn.setUsage(THREE.DynamicDrawUsage);

  const poolGeo = new THREE.PlaneGeometry(2 * R, 2 * R).rotateX(-Math.PI / 2); poolGeo.setAttribute('aOn', aOn);
  // doorsteps and door mats stand up to half a metre over the ground: the light is compared as if it lay 1.3 m nearer to the camera, so it falls
  // over them, while a house or a tree in front still hides it (worked out in view space: right for the flat camera and for the macro lens' perspective)
  const LIFT = `vec4 lifted(vec4 v){ vec4 c=projectionMatrix*v, n=projectionMatrix*(v+vec4(0.,0.,1.3,0.)); c.z=n.z/n.w*c.w; return c; }
    uniform vec3 uNear; float fade(vec2 p){ return uNear.z<.5?1.:1.-.75*smoothstep(11.,24.,distance(p,uNear.xy)); }`;   // under the macro lens the far doors are out of focus: their light is faint there, not a sharp mark on a soft picture
  const VS = `${LIFT} attribute float aOn; varying float vOn, vF; varying vec2 vQ; varying float vS; void main(){ vOn=aOn; vQ=uv*2.-1.; vS=instanceMatrix[3].x*.7+instanceMatrix[3].z*.3; vF=max(fade(instanceMatrix[3].xz),aOn); gl_Position=lifted(modelViewMatrix*instanceMatrix*vec4(position,1.)); }`;
  const FS = k => `varying float vOn, vF; varying vec2 vQ; varying float vS; uniform float uT,uNight; ${DG.GLSL}
    void main(){ vec4 g=doorGlow(vQ,uT+vS); float a=g.a*${k}*(1.+.45*uNight)*vF*${GAIN.toFixed(2)}; if(a<.004)discard; gl_FragColor=vec4(g.rgb*a,min(1.,a*.45)); }`;
  // on door steps the light lies along the flight: level at the middle of its two ends, tipped by their difference
  const lie = P => { const [x, z] = at(P), f = away(P), d = R * .45, tip = ground(x - f[0] * d, z - f[1] * d), tail = ground(x + f[0] * d, z + f[1] * d); return { x, z, f, y: y + (tip + tail) / 2, pitch: Math.atan2(tip - tail, 2 * d) } };
  const TIP = new THREE.Matrix4(), place = m => list.forEach((P, i) => { const l = lie(P); m.setMatrixAt(i, M4.makeRotationY(Math.atan2(l.f[0], l.f[1])).multiply(TIP.makeRotationX(l.pitch)).setPosition(l.x, l.y, l.z)) });
  place(add(new THREE.InstancedMesh(poolGeo, mat({ vertexShader: VS, fragmentShader: FS(`(${DG.IDLE.toFixed(2)}+${(1 - DG.IDLE).toFixed(2)}*vOn)`) }), n), 1));
  // the pointed-at door behind a house: its light shows faintly through the wall, so the player sees which side to walk to
  place(add(new THREE.InstancedMesh(poolGeo, mat({ vertexShader: VS, fragmentShader: FS('.6*vOn'), depthFunc: THREE.GreaterDepth }), n), 1));

  // motes: small specks of light rising off the pool
  const pos = [], seed = [], pOn = new THREE.BufferAttribute(new Float32Array(n * MOTES), 1); pOn.setUsage(THREE.DynamicDrawUsage);
  list.forEach((P, i) => { const { x, z, y } = lie(P); for (let k = 0; k < MOTES; k++) { const h = Math.abs(Math.sin((i * 7 + k) * 12.9898) * 43758.5453) % 1, w = k * 2.399, r = R * (.25 + .45 * h); pos.push(x + Math.cos(w) * r, y, z + Math.sin(w) * r); seed.push(h, k) } });
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); pg.setAttribute('aSeed', new THREE.Float32BufferAttribute(seed, 2)); pg.setAttribute('aOn', pOn);
  add(new THREE.Points(pg, mat({ vertexShader: `${LIFT} attribute vec2 aSeed; attribute float aOn; uniform float uT,uPx; varying float vA;
    void main(){ float a=fract(uT/(3.4+aSeed.x*1.6)+aSeed.x*7.); vec3 p=position+vec3(sin(uT*.9+aSeed.y*2.)*.07,a*1.5,cos(uT*.7+aSeed.y*3.)*.07);
     vA=smoothstep(0.,.15,a)*pow(1.-a,1.3)*(.7+.3*aOn)*max(fade(position.xz),aOn); gl_Position=lifted(modelViewMatrix*vec4(p,1.)); gl_PointSize=(.12+.06*aSeed.x)*uPx; }`,
    fragmentShader: `varying float vA; void main(){ vec2 q=gl_PointCoord*2.-1.; float r=dot(q,q),a=(exp(-r*9.)+exp(-r*2.5)*.35)*(1.-smoothstep(.6,1.,r))*vA; if(a<.01)discard; gl_FragColor=vec4(vec3(1.,.90,.60)*a,a*.5); }` })), 3);

  // v98.1720 · the light is what is clicked to go in (user, 28 Dec 2026). q as in js/door-glow.js: −1…1 across, +y toward the door; the same triangle, a finger wider
  const inTri = (qx, qy, wide) => { const kx = .42, ky = .67, x = Math.abs(qx), y = .42 - qy, a = Math.max(0, Math.min(1, (x * kx + y * ky) / (kx * kx + ky * ky))), b = Math.max(0, Math.min(1, x / kx));
    const d = Math.sqrt(Math.min((x - kx * a) ** 2 + (y - ky * a) ** 2, (x - kx * b) ** 2 + (y - ky) ** 2)), inside = y * kx - x * ky > 0 && ky - y > 0; return (inside ? -d : d) - .17 < wide };
  const lies = list.map(lie), back = lies.map(l => new THREE.Matrix4().makeRotationY(Math.atan2(l.f[0], l.f[1])).multiply(TIP.makeRotationX(l.pitch)).setPosition(l.x, l.y, l.z).invert()), o = new THREE.Vector3(), d = new THREE.Vector3();
  /** the place whose light is under a ray, and `ok(P, x, z)` = it can be seen there */
  function pick(ray, ok = () => true) { for (let i = 0; i < n; i++) { o.copy(ray.origin).applyMatrix4(back[i]); d.copy(ray.direction).transformDirection(back[i]); if (Math.abs(d.y) < 1e-4) continue; const k = -o.y / d.y; if (inTri((o.x + d.x * k) / R, -(o.z + d.z * k) / R, .12) && ok(list[i], lies[i].x, lies[i].z)) return list[i] } return null }
  /** the place whose light a walker standing at (x, z) is on */
  const on_ = (x, z, wide) => { for (let i = 0; i < n; i++) { o.set(x, lies[i].y, z).applyMatrix4(back[i]); if (inTri(o.x / R, -o.z / R, wide / R)) return list[i] } return null };
  const still = DG.reduced();
  function update(t, dt, lit, ppu, night = 0, focus = null) {
    if (focus) uNear.value.set(focus.x, focus.z, 1);
    uNight.value = night; uT.value = still ? 1 : t % 3600; uPx.value = ppu; let moved = false;
    for (let i = 0; i < n; i++) { const to = lit(list[i]) ? 1 : 0; if (on[i] === to) continue; const d = to - on[i], s = dt * 6; on[i] = Math.abs(d) <= s ? to : on[i] + Math.sign(d) * s; moved = true; for (let k = 0; k < MOTES; k++) pOn.array[i * MOTES + k] = on[i] }
    if (moved) aOn.needsUpdate = pOn.needsUpdate = true;
  }
  return { meshes, update, pick, under: on_, at: P => { const l = lies[list.indexOf(P)]; return l && [l.x, l.y, l.z] }, level: P => on[list.indexOf(P)] };
}
