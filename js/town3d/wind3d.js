// Agrenor 3D town wind (18 Dec 2026, user: "trees and bushes sway with the wind, a leaf falls now and then, low bushes
// shake when you walk through"). Everything moves on the GPU except a small pool of falling leaves.
//   sway     the shared foliage material (trees.py GLBs, 'Agrenor | foliage atlas') bends with height: whole crowns lean
//            and recover in gusts, leaf cards flutter fast and small; each tree has its own phase (from its position)
//   brush    vertices lower than 1.8 m within 1.3 m of the hero are pushed aside, and shiver while the hero keeps moving
//   leaves   now and then a leaf (green, autumn orange, blossom pink by species) drops from a crown near the hero,
//            tumbles and drifts down, lies on the ground a few seconds and fades. Pool of 40, one draw.
// buildWind(THREE, S, L, opt) → { update(t, dt, hero:{x, z, moving}), uniforms }. opt.wind = [x, z] direction, opt.leafEvery (s).

const FOLIAGE = 'Agrenor | foliage atlas';
// the sway goes after scene.js has moved billboard cards to their centre (its marker), else right after begin_vertex
const BEGIN = sh => sh.vertexShader.includes('// agrenor:begin-done') ? '// agrenor:begin-done' : '#include <begin_vertex>';
const BARE = /pine|fir|conifer|cypress|dead|sapling-bare/;

export function buildWind(THREE, S, L, opt = {}) {
  const wd = new THREE.Vector2(...(opt.wind || [0.8, 0.45])).normalize();
  const U = { uTime: { value: 0 }, uWind: { value: wd }, uHero: { value: new THREE.Vector3(1e5, 0, 1e5) }, uHeroMove: { value: 0 } };
  const mats = new Set();
  S.traverse(o => { if (o.isMesh && (o.material?.name === FOLIAGE || o.material?.name === 'Agrenor | flora')) mats.add(o.material) });
  for (const m of mats) {
    const prev = m.onBeforeCompile, prevKey = m.customProgramCacheKey?.call(m) || '';   // scene.js leaf-card fade runs first
    m.onBeforeCompile = (sh, r) => {
      prev?.call(m, sh, r);
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
uniform float uTime; uniform vec2 uWind; uniform vec3 uHero; uniform float uHeroMove;`).replace(BEGIN(sh), `${BEGIN(sh)}
{
  float h = max(transformed.y, 0.0);
  #ifdef USE_INSTANCING
    vec3 base = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
    vec3 wp = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
  #else
    vec3 base = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
    vec3 wp = (modelMatrix * vec4(transformed, 1.0)).xyz;
  #endif
  float ph = base.x * 0.37 + base.z * 0.23;
  float gust = 0.55 + 0.45 * sin(uTime * 0.45 + dot(base.xz, uWind) * 0.04) * sin(uTime * 0.17 + ph * 0.3);
  // crown lean: grows with the square of height (a 9 m tree moves ~0.2 m at the top), slow sway around a mean lean
  float k = h * h * 0.0026;
  vec2 lean = uWind * k * gust * (0.65 + 0.35 * sin(uTime * 1.25 + ph)) + vec2(-uWind.y, uWind.x) * k * 0.25 * sin(uTime * 0.9 + ph * 1.7);
  // leaf flutter: fast and small, every card on its own phase, nothing at the trunk foot
  float fl = smoothstep(0.25, 2.5, h) * (0.025 + 0.03 * gust);
  vec3 flut = vec3(sin(uTime * 5.1 + dot(wp, vec3(1.7, 2.3, 1.1))), sin(uTime * 4.3 + dot(wp, vec3(2.1, 1.3, 1.9))) * 0.6, sin(uTime * 4.7 + dot(wp, vec3(1.1, 2.9, 1.5)))) * fl;
  // brush: low leaves near the hero bend away from him and shiver while he walks
  vec2 d = wp.xz - uHero.xz; float r = length(d), near = (1.0 - smoothstep(0.2, 1.3, r)) * (1.0 - smoothstep(1.2, 1.9, h));
  vec2 push = (r > 0.001 ? d / r : vec2(0.0)) * near * 0.28 * clamp(h / 1.1, 0.2, 1.0);
  push += vec2(sin(uTime * 19.0 + wp.x * 9.0), cos(uTime * 17.0 + wp.z * 7.0)) * near * 0.07 * uHeroMove;
  vec2 off = lean + flut.xz + push;
  // the offset is in world space; bring it back to the model's local frame (instance turn and scale)
  #ifdef USE_INSTANCING
    mat3 R = mat3(modelMatrix * instanceMatrix);
  #else
    mat3 R = mat3(modelMatrix);
  #endif
  transformed += inverse(R) * vec3(off.x, flut.y - (abs(lean.x) + abs(lean.y)) * 0.15 - near * 0.06, off.y);
}`);
    };
    m.customProgramCacheKey = () => 'agrenor-wind-1|' + prevKey;
    m.needsUpdate = true;
  }

  // ---- falling leaves
  const N = 40, every = opt.leafEvery ?? 2.2;
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d');
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(4, 32); g.quadraticCurveTo(30, 2, 60, 32); g.quadraticCurveTo(30, 62, 4, 32); g.fill();
  g.strokeStyle = '#bbb'; g.lineWidth = 2; g.beginPath(); g.moveTo(6, 32); g.lineTo(56, 32); g.stroke();
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.PlaneGeometry(0.2, 0.2);
  const leaves = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ map: tx, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1 }), N);
  leaves.instanceMatrix.setUsage(THREE.DynamicDrawUsage); leaves.frustumCulled = false; leaves.castShadow = false; leaves.name = 'wind-leaves';
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), SC = new THREE.Vector3(), C = new THREE.Color();
  const P = Array.from({ length: N }, () => ({ live: 0 }));
  for (let i = 0; i < N; i++) { leaves.setMatrixAt(i, M4.makeScale(0, 0, 0)); leaves.setColorAt(i, C.set(0x88aa44)) }
  S.add(leaves);
  const trees = (L.trees || []).filter(t => t.model && !BARE.test(t.model));
  const colours = m => /autumn|maple/.test(m) ? ['#d9772a', '#e8a33a', '#b8452a', '#c9602c'] : /blossom/.test(m) ? ['#f2a7c4', '#f7c4d8', '#e98bb0'] : ['#8fae3e', '#a9bf4e', '#6f8f34', '#c4b24a'];
  let next = 1 + Math.random() * every, rs = 12345;
  const rnd = () => ((rs = (rs * 16807) % 2147483647) / 2147483647);
  function spawn(hero) {
    const near = trees.filter(t => Math.abs(t.x - hero.x) < 26 && Math.abs(t.z - hero.z) < 26); if (!near.length) return;
    const t = near[Math.floor(rnd() * near.length)], s = t.s || 1, slot = P.find(p => !p.live); if (!slot) return;
    const a = rnd() * 6.283, rr = rnd() * 2.6 * s;
    Object.assign(slot, { live: 1, x: t.x + Math.cos(a) * rr, y: (4.2 + rnd() * 2.5) * s, z: t.z + Math.sin(a) * rr, vy: -(0.55 + rnd() * 0.35), ph: rnd() * 6.283, spin: 1.5 + rnd() * 2.5, rest: 0, age: 0 });
    leaves.setColorAt(P.indexOf(slot), C.set(colours(t.model)[Math.floor(rnd() * 4) % colours(t.model).length])); leaves.instanceColor.needsUpdate = true;
  }

  let moveK = 0;
  function update(t, dt, hero) {
    U.uTime.value = t;
    if (hero) { U.uHero.value.set(hero.x, 0, hero.z); moveK += ((hero.moving ? 1 : 0) - moveK) * Math.min(1, dt * 6); U.uHeroMove.value = moveK }
    if (hero && (next -= dt) <= 0) { spawn(hero); next = every * (0.5 + rnd()) }
    let dirty = false;
    P.forEach((p, i) => {
      if (!p.live) return; dirty = true; p.age += dt;
      if (p.y > 0.03) {
        // falling: drift with the wind, swing side to side, tumble
        p.y = Math.max(0.03, p.y + p.vy * dt);
        p.x += (wd.x * 0.5 + Math.cos(p.age * 2.2 + p.ph) * 0.6) * dt; p.z += (wd.y * 0.5 + Math.sin(p.age * 1.7 + p.ph) * 0.6) * dt;
        Q.setFromEuler(E.set(Math.sin(p.age * p.spin) * 1.2, p.age * p.spin * 0.7 + p.ph, Math.cos(p.age * p.spin * 0.8) * 0.9)); SC.setScalar(1);
      } else {
        // on the ground: lie flat, fade (shrink) after 5 s
        p.rest += dt; Q.setFromEuler(E.set(-Math.PI / 2, 0, p.ph)); SC.setScalar(Math.max(0, 1 - Math.max(0, p.rest - 5) / 1.5));
        if (p.rest > 6.5) { p.live = 0; leaves.setMatrixAt(i, M4.makeScale(0, 0, 0)); return }
      }
      leaves.setMatrixAt(i, M4.compose(V.set(p.x, p.y, p.z), Q, SC));
    });
    if (dirty) leaves.instanceMatrix.needsUpdate = true;
  }
  return { update, uniforms: U, leaves, materials: mats.size };
}
