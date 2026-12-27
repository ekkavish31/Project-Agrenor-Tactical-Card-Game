// The 3D world map (js/world-map.js draws the signs and names over it, and keeps every rule) · 24 Dec 2026.
// It speaks the map's own language: places are given in the pixels of the 2D map (`center()` in js/world-map.js), zoom is cam.z.
// One unit = half a hex. The camera always looks north; the closer it is, the lower it stands.
import { makeSky } from '../town3d/sky.js';
import { auraMaterial } from '../town3d/actors3d.js';
import { loadHeights, makeLand, hexXZ, clamp, mix, smooth, ROW, MIST } from './land.js';
import { loadMinis, makeMinis, reachOf } from './minis.js';
import { makeLens } from './lens.js';

const D2 = Math.PI / 180, FOV = 30, R0 = 36, HW = Math.sqrt(3) * R0, BODY = 1.8;
export const toUnit = (px, py) => [(px - 4 - HW / 2) / HW * 2, (py - 4 - R0) / (1.5 * R0) * ROW], toPx = (x, z) => [4 + HW / 2 + x * HW / 2, 4 + R0 + z / ROW * 1.5 * R0];
// from the finest picture to the lightest: dots of the screen, edge smoothing, blur
const STEPS = [{ pr: 1.5, samples: 4, blur: 1 }, { pr: 1, samples: 4, blur: 1 }, { pr: 1, samples: 2, blur: 0 }, { pr: .8, samples: 2, blur: 0 }, { pr: .66, samples: 0, blur: 0 }];

/** world, G = js/world-gen.js · canvas = where to draw · gone(tile) = this camp or shrine is used up · stands = 'c,r' → what else stands there (a hamlet, a fort) · step(text, 0…1) */
export async function makeView({ world, G, canvas, gone = () => false, stands = new Map(), lands = null, step = () => { } }) {
  const { THREE } = window.THREE3, breath = () => new Promise(r => setTimeout(r));
  const places = [{ ...world.home, id: 'home', town: true }, ...world.towns.map(t => ({ ...t, town: true, city: t.icon === 'city' })), ...world.dests].map(p => { const [x, z] = hexXZ(p.c, p.r); return { id: p.id, icon: p.icon, name: p.name, town: p.town, city: p.city, few: !!p.at, x, z, r: reachOf(p) } });
  for (const p of places) for (const q of places) if (p !== q && p.r > 3 && q.r > 3) { const d = Math.hypot(p.x - q.x, p.z - q.z); if (p.r + q.r > d - 1) { const k = (d - 1) / (p.r + q.r); p.r *= k; q.r *= k } }   // two towns side by side share the room
  step('กำลังโหลดแผนที่', .05); const [heights, data] = await Promise.all([loadHeights(), loadMinis(THREE)]), sky = makeSky(THREE);
  for (const p of places) if (!data.places[p.id]) p.id = data.places[p.icon] ? p.icon : p.town ? 'home' : 'ruin';
  step('กำลังปั้นแผ่นดิน', .4); await breath(); const land = await makeLand(THREE, { world, neighbors: G.neighbors, places, heights, lands, breath });
  step('กำลังวางเมืองและป่า', .7); await breath();

  const R = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.shadowMap.autoUpdate = false; R.info.autoReset = true;
  const S = new THREE.Scene(); S.background = new THREE.Color(); S.fog = new THREE.Fog(0, 50, 200); const C = new THREE.PerspectiveCamera(FOV, 1, 1, 400), LENS = makeLens(THREE, R);
  const hemi = new THREE.HemisphereLight(), sun = new THREE.DirectionalLight(), sunDir = new THREE.Vector3(); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .05; S.add(hemi, sun, sun.target, land.group);
  const minis = makeMinis(THREE, S, { land, data, places, gone, stands }), lights = [0, 1, 2].map(() => { const l = new THREE.PointLight(0xffa552, 0, 14, 1.6); S.add(l); return l });
  const V = { W: 1, H: 1, at: new THREE.Vector3(), dist: 30, el: 24, ppu: 40, night: 0, dusk: 0, step: devicePixelRatio > 1 ? 0 : 1, auto: true, blur: true, first: true, busy: 0, F: 1000 }, dir = new THREE.Vector3(), v3 = new THREE.Vector3(), HAZE = [new THREE.Color(0xb9c3b4), new THREE.Color(0xd9a878), new THREE.Color(0x232a45)], WARM = new THREE.Color(0xff9a52), snap = { x: 1e9, z: 0, half: 0, k: -1 };

  function resize(W, H) { V.W = W; V.H = H; const q = STEPS[V.step], pr = V.step === 0 ? Math.min(devicePixelRatio, q.pr) : q.pr; R.setPixelRatio(pr); R.setSize(W, H, false); canvas.style.width = W + 'px'; canvas.style.height = H + 'px'; C.aspect = W / H; V.F = H / 2 / Math.tan(FOV / 2 * D2) }
  /** cam = { x, y, z } of the 2D map · hero = its place there: hills in front of it make the camera rise */
  function aim(cam, dt, hero) {
    const [x, z] = toUnit(cam.x, cam.y), k = V.first ? 1 : 1 - Math.exp(-dt * 5); V.ppu = HW * cam.z / 2; V.dist = V.F / V.ppu;
    const zl = Math.log(cam.z), wide = 45 + 17 * smooth(Math.log(.8), Math.log(.3), zl); let need = mix(wide, 24, smooth(Math.log(.8), Math.log(1.7), zl));
    const y = Math.max(land.heightAt(x, z), land.levelAt(x, z) - .2) + .9; V.at.set(x, V.first ? y : V.at.y + (y - V.at.y) * k, z);
    if (V.dist < 90) { const far = Math.min(V.dist, 60); for (let s = 3; s < far; s += 1.5) { const h = land.heightAt(x, z + s); need = Math.max(need, Math.atan2(h + 1 - V.at.y, s) / D2 + 2) } }
    V.el += (Math.min(70, need) - V.el) * (V.first ? 1 : 1 - Math.exp(-dt * 2.6)); dir.set(0, Math.sin(V.el * D2), Math.cos(V.el * D2)); C.position.copy(V.at).addScaledVector(dir, V.dist); C.lookAt(V.at); C.near = Math.max(1, V.dist * .12); C.far = 160 + V.dist * 4; C.updateProjectionMatrix(); C.updateMatrixWorld(); C.matrixWorldInverse.copy(C.matrixWorld).invert();
  }
  /** a point of the 2D map → { x, y } on the screen, k = the zoom there, on = in the picture */
  function spot(px, py, up = 0) { const [x, z] = toUnit(px, py); v3.set(x, Math.max(land.heightAt(x, z), land.mask.water(x, z) > .4 ? land.levelAt(x, z) : -9) + up, z).applyMatrix4(C.matrixWorldInverse); const d = -v3.z; if (d < C.near) return { x: -9999, y: -9999, k: 0, on: false }; const f = V.F / d; const sx = V.W / 2 + v3.x * f, sy = V.H / 2 - v3.y * f; return { x: sx, y: sy, k: f * 2 / HW, on: sx > -80 && sx < V.W + 80 && sy > -80 && sy < V.H + 80 } }
  /** the hex under a point of the screen, or null */
  const o = new THREE.Vector3(), d = new THREE.Vector3(), ground = (x, z) => Math.max(land.heightAt(x, z), land.mask.water(x, z) > .4 ? land.levelAt(x, z) : -9);
  function ray(sx, sy) { d.set((sx - V.W / 2) / V.F, (V.H / 2 - sy) / V.F, -1).normalize().transformDirection(C.matrixWorld); o.copy(C.position); if (d.y > -.02) return null; const end = (o.y + 1) / -d.y, st = Math.max(.35, V.dist * .012); let a = Math.max(0, (o.y - 16) / -d.y); for (let s = a; s < end + st; s += st) { if (o.y + d.y * s <= ground(o.x + d.x * s, o.z + d.z * s)) { let b = s; for (let k = 0; k < 7; k++) { const m = (a + b) / 2; if (o.y + d.y * m <= ground(o.x + d.x * m, o.z + d.z * m)) b = m; else a = m } return [o.x + d.x * b, o.z + d.z * b] } a = s } return null }
  function under(sx, sy) { const q = ray(sx, sy); if (!q) return null; const [c, r] = land.pick(...q); return c >= 0 && r >= 0 && c < world.cols && r < world.rows ? { c, r } : null }
  const hover = (t, color = 0xffdb80) => { if (!t) { land.u.hov.value.z = 0; return } const [x, z] = hexXZ(t.c, t.r); land.u.hov.value.set(x, z, 1); land.u.hovC.value.setHex(color) };

  // ---- the hero and those who walk along: the map's own drawing on a small sheet, standing in the 3D land
  const SIZE = 320, FOOT = [.5, .84], cast = new Map();
  function actorOf(key) { let a = cast.get(key); if (a) return a; const cv = document.createElement('canvas'); cv.width = cv.height = SIZE; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
    const body = new THREE.SpriteMaterial({ map: tex, transparent: true, toneMapped: false, fog: false, alphaTest: .03, depthWrite: false }), hid = auraMaterial(THREE, tex); hid.userData.aura.auraStep.value.set(1 / SIZE, 1 / SIZE);
    const sp = [hid, body].map((m, i) => { const s = new THREE.Sprite(m); s.center.set(FOOT[0], 1 - FOOT[1]); s.layers.set(1); s.renderOrder = i ? 12 : 10; S.add(s); return s });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), 2)); g.setIndex([0, 1, 2, 2, 1, 3]);
    const shade = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, color: 0, transparent: true, opacity: .42, toneMapped: false, fog: false, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -40 })); shade.frustumCulled = false; shade.layers.set(1); shade.renderOrder = 5; S.add(shade);
    cast.set(key, a = { cv, g: cv.getContext('2d'), tex, body, sp, shade, seen: true }); return a }
  /** list = [{ key, x, y (map px), size (the px the map draws it at), paint(ctx) }] : paint draws as if the map's own ground were under it */
  function actors(list) { for (const a of cast.values()) a.seen = false;
    for (const { key, x, y, size, paint } of list) { const a = actorOf(key), c = SIZE * .72 / size, [ux, uz] = toUnit(x, y), wet = land.mask.water(ux, uz) > .45, uy = Math.max(land.heightAt(ux, uz), wet ? land.levelAt(ux, uz) - .16 : -9); a.seen = true;
      a.g.setTransform(1, 0, 0, 1, 0, 0); a.g.clearRect(0, 0, SIZE, SIZE); a.g.setTransform(c, 0, 0, c, SIZE * FOOT[0] - x * c, SIZE * FOOT[1] - y * c); paint(a.g); a.tex.needsUpdate = true;
      const more = Math.max(1, 44 / (BODY * V.ppu)), m = BODY / .893 / .72 * more; for (const s of a.sp) { s.scale.set(m, m, 1); s.position.set(ux, uy, uz).addScaledVector(dir, .3 * more) } const n = V.night, w = V.dusk; a.body.color.setRGB(1 - .42 * n, 1 - .44 * n - .10 * w, 1 - .26 * n - .2 * w);
      const P = a.shade.geometry.attributes.position, L = Math.min(2.2, Math.hypot(sunDir.x, sunDir.z) / Math.max(.3, sunDir.y)) * m, sx = -sunDir.x / (Math.hypot(sunDir.x, sunDir.z) || 1), sz = -sunDir.z / (Math.hypot(sunDir.x, sunDir.z) || 1), foot = 1 - FOOT[1];
      [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([i, j], q) => { const px = ux + (i - .5) * m + sx * (j - foot) * L, pz = uz + sz * (j - foot) * L; P.setXYZ(q, px, Math.max(ground(px, pz), uy - .3) + .06, pz) }); P.needsUpdate = true; a.shade.material.opacity = .42 - .2 * n; a.shade.visible = more < 1.6 }
    for (const a of cast.values()) { a.sp.forEach(s => s.visible = a.seen); if (!a.seen) a.shade.visible = false } }

  // ---- borders between realms: ribbons on the ground, as wide on the screen at every height of the camera
  let ribbon = null;
  /** segs = [x0, y0, x1, y1, colour] in map px · tint = the picture of the realms, w × h map px */
  function borders(segs, tint, w, h) {
    if (ribbon) { S.remove(ribbon); ribbon.geometry.dispose() } const P = [], N = [], K = [], I = [], col = new THREE.Color();
    for (const [a, b, c, e, colour] of segs) { const [x0, z0] = toUnit(a, b), [x1, z1] = toUnit(c, e), l = Math.hypot(x1 - x0, z1 - z0) || 1, nx = -(z1 - z0) / l, nz = (x1 - x0) / l; col.set(colour); for (let q = 0; q < 2; q++) { const i = P.length / 3, xa = mix(x0, x1, q / 2), za = mix(z0, z1, q / 2), xb = mix(x0, x1, (q + 1) / 2), zb = mix(z0, z1, (q + 1) / 2); for (const [x, z, s] of [[xa, za, 1], [xa, za, -1], [xb, zb, 1], [xb, zb, -1]]) { P.push(x, ground(x, z), z); N.push(nx * s, nz * s); K.push(col.r, col.g, col.b) } I.push(i, i + 1, i + 2, i + 2, i + 1, i + 3) } }
    if (I.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('side', new THREE.Float32BufferAttribute(N, 2)); g.setAttribute('tone', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I);
      ribbon = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...land.u, wide: { value: .1 }, light: { value: 1 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -20, vertexShader: 'attribute vec2 side;attribute vec3 tone;uniform float wide;varying vec3 vP,vK;varying float vS;void main(){vP=position;vK=tone;vS=side.x+side.y;vec3 p=position+vec3(side.x*wide,.07+wide*.15,side.y*wide);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
        fragmentShader: `varying vec3 vP,vK;uniform float light;uniform sampler2D clayLumps;${MIST}void main(){float s=smoothstep(.35,.7,seenAt(vP.xz));if(s<.02)discard;gl_FragColor=vec4(vK*.75*light,s*.85);}` })); ribbon.renderOrder = 3; ribbon.name = 'borders'; S.add(ribbon) }
    if (tint) { const t = new THREE.CanvasTexture(tint); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; land.u.mRealm.value = t; const [a, b] = toUnit(0, 0), [c, e] = toUnit(w, h); land.u.realmBox.value.set(a, b, c - a, e - b) }
  }

  let slow = 0, calm = 0, frames = 0, gapAll = 0;
  /** too slow for this computer → a lighter picture, one step at a time */
  function pace(gap) { if (!V.auto || gap > 400) return; frames++; gapAll += gap; if (frames < 50) return; const avg = gapAll / frames; frames = gapAll = 0; if (avg > 23) { if (++slow >= 2 && V.step < STEPS.length - 1) { V.step++; slow = 0; resize(V.W, V.H) } } else slow = 0 }
  function light() {
    sky(V.night, { S, R, hemi, sun, sunDir }); sun.color.lerp(WARM, V.dusk * .75); sun.intensity *= 1 - .12 * V.dusk; hemi.intensity *= 1 - .2 * V.dusk; sunDir.y *= 1 - .42 * V.dusk; sunDir.normalize();
    const hz = land.u.haze.value.copy(HAZE[0]).lerp(HAZE[1], V.dusk).lerp(HAZE[2], V.night); S.background.copy(hz); S.fog.color.copy(hz); S.fog.near = 45 + V.dist; S.fog.far = 230 + V.dist * 2.2; land.u.reach.value.set(S.fog.near, S.fog.far);
    minis.U.dark.value = V.night; minis.U.tint.value.setRGB(1 + .06 * V.dusk, 1 - .14 * V.dusk, 1 - .34 * V.dusk); minis.grass.material.uniforms.sunC.value.setRGB(mix(1.9, .42, V.night), mix(1.75, .44, V.night) * (1 - .16 * V.dusk), mix(1.45, .66, V.night) * (1 - .35 * V.dusk)); land.u.mist.value.setRGB(mix(.10, .022, V.night), mix(.112, .026, V.night), mix(.135, .045, V.night));
    const near = minis.lamps.slice().sort((a, b) => Math.hypot(a.x - V.at.x, a.z - V.at.z) - Math.hypot(b.x - V.at.x, b.z - V.at.z)); lights.forEach((l, i) => { const p = i ? near[i - 1] : { x: V.at.x, z: V.at.z + .3 }, glow = V.night + V.dusk * .25; l.position.set(p.x, land.heightAt(p.x, p.z) + (i ? 2.6 : 1.5), p.z); l.intensity = glow * (i ? 26 : 7) }); if (ribbon) ribbon.material.uniforms.light.value = 1 - .5 * V.night;
  }
  /** what the camera sees is made ready, a little each frame · most = how many pieces now */
  function grow(most = 1) { const made = land.look({ x: V.at.x, y: C.position.y, z: V.at.z, sharp: V.F / 58 }, V.ppu, most), woods = V.ppu > 5; minis.showTrees(woods); const left = woods ? minis.look(V.at, Math.min(34 + V.dist * .95, 150), most * 2) : 0; if (made || left) V.busy++; return made + left }
  function render(now, { cam, dt, night = 0, dusk = 0, gap = 0 }) {
    V.night = night; V.dusk = dusk * (1 - night); if (gap) pace(gap); aim(cam, dt); light(); land.u.time.value = now / 1000; land.drift(dt); const more = grow(1);
    const half = Math.min(120, 15 + V.dist * .62), q = half * .16, k = V.night * 7 + V.dusk * 3; if (Math.abs(V.at.x - snap.x) > q || Math.abs(V.at.z - snap.z) > q || Math.abs(half / snap.half - 1) > .12 || Math.abs(k - snap.k) > .12 || more && now - snap.t > 400 || V.first || snap.more && !more) {
      Object.assign(snap, { x: V.at.x, z: V.at.z, half, k, t: now, more }); const h = half * 1.18; Object.assign(sun.shadow.camera, { left: -h, right: h, top: h, bottom: -h, near: 1, far: 320 }); sun.shadow.camera.updateProjectionMatrix(); sun.target.position.set(V.at.x, 0, V.at.z - half * .3); sun.position.copy(sun.target.position).addScaledVector(sunDir, 160); minis.U.sunTo.value.copy(sunDir); R.shadowMap.needsUpdate = true }
    minis.grass.visible = V.ppu > 26; minis.grass.material.uniforms.at.value.set(V.at.x, V.at.z - 5); land.u.realmK.value = .75 * (1 - smooth(8, 20, V.ppu)); if (ribbon) ribbon.material.uniforms.wide.value = Math.max(.07, 1.6 / V.ppu);
    const u = LENS.u, B = V.blur && STEPS[V.step].blur ? 1 - smooth(30, 60, V.dist) : 0; u.at.value = V.dist; u.front.value = 99; u.soft.value = 7 * B * R.getPixelRatio() * V.H / 900; u.night.value = V.night; LENS.render(S, C, { samples: STEPS[V.step].samples }); V.first = false;
  }
  /** all that is in sight, before the curtain rises */
  async function settle(cam, tell = () => { }) { V.first = true; aim(cam, 0); for (let i = 0; i < 400; i++) { const l = grow(4); tell(i, l); if (!l) break; if (i % 3 === 2) await breath() } }
  const gpu = (() => { try { const gl = R.getContext(), e = gl.getExtension('WEBGL_debug_renderer_info'); return String(gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER)) } catch (e) { return '' } })();
  return { V, STEPS, THREE, S, C, R, land, minis, places, lens: LENS, gpu, resize, render, settle, spot, under, ray, hover, actors, borders, known: land.setKnown, used: t => minis.redo(t), get tris() { return LENS.stats.tris }, get calls() { return LENS.stats.calls }, setStep(n) { V.step = n; V.auto = false; resize(V.W, V.H) }, jump() { V.first = true } };
}
