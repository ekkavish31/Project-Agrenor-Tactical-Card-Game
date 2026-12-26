// The wind in everything that grows (18 Dec 2026, user: "trees and bushes sway with the wind, a leaf falls now and then, low bushes shake when you walk through";
// 26 Dec 2026: also in the game's own towns, in grass and flowers, with gusts that walk over the land, stronger or weaker with the weather of js/weather.js).
//   sway     leaves (trees.py GLBs 'Agrenor | foliage atlas') and plants ('Agrenor | flora') bend with height: whole crowns lean and come back as a gust passes,
//            leaf cards only shimmer; each tree has its own beat (from its place)
//   grass    'grass-tufts', 'r18-green', 'r18-flowers': the tips bow in the same gusts. The merged ones need markGrass(S) BEFORE the land takes its shape (scape.js build)
//   brush    what is lower than 1.8 m within 1.3 m of the hero is pushed aside, and shivers while the hero keeps moving
//   leaves   js/town3d/air3d.js: off the crowns, more in a gust, over the ground, floating on water
// buildWind(THREE, S, L, { air, land, share, leafEvery }) → { update(t, dt, hero: { x, z, moving }), uniforms }. air = airState() (one of its own without it: a mild day).
import { GUST, airState, leaves as fallingLeaves } from './air3d.js';

const FOLIAGE = 'Agrenor | foliage atlas', FLORA = 'Agrenor | flora', GRASS = /^(grass-tufts|r18-green|r18-flowers)$/;
// the sway goes after scene.js has moved billboard cards to their centre (its marker), else right after begin_vertex
const BEGIN = sh => sh.vertexShader.includes('// agrenor:begin-done') ? '// agrenor:begin-done' : '#include <begin_vertex>';

/** remembers how high every blade of the merged grass stands above its own ground */
export function markGrass(THREE, S) {
  S.traverse(o => { if (!GRASS.test(o.name) || o.isInstancedMesh || o.geometry.attributes.aUp) return; const P = o.geometry.attributes.position, a = new Uint8Array(P.count); for (let i = 0; i < P.count; i++) a[i] = Math.max(0, Math.min(255, P.getY(i) * 255)); o.geometry.setAttribute('aUp', new THREE.BufferAttribute(a, 1, true)) });
}

export function buildWind(THREE, S, L, opt = {}) {
  const A = opt.air || airState(THREE), own = !opt.air, mild = { wind: .45, rain: 0, snow: 0, fog: 0, cloud: 0, dust: 0, ash: 0, leaf: opt.leafEvery ? 2.2 / opt.leafEvery : 1, dir: opt.wind || [.87, .49] };
  const U = { uTime: A.U.aT, uWind: A.U.aWind, uW: A.U.aW, uHero: { value: new THREE.Vector3(1e5, 0, 1e5) }, uHeroMove: { value: 0 } };
  const mats = new Map();   // material → grass?
  S.traverse(o => { if (!o.isMesh || Array.isArray(o.material)) return; const m = o.material; if (m.name === FOLIAGE || m.name === FLORA) { if (!mats.has(m)) mats.set(m, 0) } else if (GRASS.test(o.name)) { if (o.isInstancedMesh) mats.set(m, 1); else if (o.geometry.attributes.aUp) { if (!m.userData.windGrass) { const q = m.clone(); q.onBeforeCompile = m.onBeforeCompile; q.customProgramCacheKey = m.customProgramCacheKey; q.userData.windGrass = true; m.userData.windCopy ??= q } o.material = m.userData.windCopy || m; mats.set(o.material, 2) } } });
  for (const [m, grass] of mats) {
    const prev = m.onBeforeCompile, prevKey = m.customProgramCacheKey?.call(m) || '';   // scene.js leaf-card fade runs first
    m.onBeforeCompile = (sh, r) => {
      prev?.call(m, sh, r); Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
uniform float uTime,uW,uHeroMove;uniform vec2 uWind;uniform vec3 uHero;${grass === 2 ? 'attribute float aUp;' : ''}${GUST}`).replace(BEGIN(sh), `${BEGIN(sh)}
{
  #ifdef USE_INSTANCING
    mat4 MW = modelMatrix * instanceMatrix;
  #else
    mat4 MW = modelMatrix;
  #endif
  vec3 wp = (MW * vec4(transformed, 1.0)).xyz, base = ${grass === 2 ? 'wp' : '(MW * vec4(0.0, 0.0, 0.0, 1.0)).xyz'}; mat3 R = mat3(MW); float s2 = max(dot(R[0], R[0]), 1e-6); vec3 off = vec3(0.0);
  float h = ${grass === 2 ? 'aUp' : 'max(transformed.y, 0.0) * sqrt(s2)'}, gust = gustAt(base.xz, uWind, uTime, uW);   // h: metres above its own root
  ${grass ? `// a blade bows and springs back; neighbours a hand apart are a little out of step
  float k = ${grass === 2 ? 'h * h * 3.4 / (0.16 + h)' : 'h * h * 2.2 / (0.25 + h)'}, b = sin(uTime * 2.6 + wp.x * 1.9 + wp.z * 1.3), c = sin(uTime * 4.4 + wp.x * 3.7 - wp.z * 2.9);
  off.xz = (uWind * (0.30 * gust + 0.10 * b * (0.35 + gust)) + vec2(-uWind.y, uWind.x) * 0.07 * c * (0.3 + gust)) * k; off.y = -dot(off.xz, off.xz) * 0.9;` : `float ph = base.x * 0.37 + base.z * 0.23;
  // the crown leans with the square of its height (a 9 m tree about 0.3 m at the top in a good wind) and swings back through
  float k = h * h / (1.0 + h * 0.12) * 0.0062;
  vec2 lean = uWind * k * (gust * 0.70 + (0.07 + 0.20 * gust) * sin(uTime * 0.72 + ph)) + vec2(-uWind.y, uWind.x) * k * (0.04 + 0.10 * gust) * sin(uTime * 0.51 + ph * 1.7);
  // the crown moves as one: boughs only lag a little behind each other, along the wind, and leaves shimmer by a finger's breadth.
  // (Boughs that pull against each other made the tree look alive in a frightening way: user, 26 Dec 2026.)
  float fl = smoothstep(0.25, 2.5, h) * (0.003 + 0.007 * gust), bo = smoothstep(1.0, 4.0, h) * (0.006 + 0.020 * gust);
  off.xz = uWind * bo * sin(uTime * 0.95 + ph - dot(wp.xz - base.xz, uWind) * 0.35 - wp.y * 0.12);
  off += vec3(sin(uTime * 2.7 + dot(wp, vec3(1.7, 2.3, 1.1))), 0.5 * sin(uTime * 2.3 + dot(wp, vec3(2.1, 1.3, 1.9))), sin(uTime * 2.5 + dot(wp, vec3(1.1, 2.9, 1.5)))) * fl;
  off.xz += lean; off.y -= (abs(lean.x) + abs(lean.y)) * 0.15;
  // low plants: a bush of one metre trembles more than the square of its height says
  off.xz += uWind * smoothstep(0.05, 0.9, h) * (1.0 - smoothstep(1.6, 3.0, h)) * gust * (0.024 + 0.016 * sin(uTime * 1.5 + ph + wp.x * 0.5 + wp.z * 0.4));`}
  // brush: near the hero low growth bends away and shivers while the hero walks
  vec2 d = wp.xz - uHero.xz; float r = length(d), near = (1.0 - smoothstep(0.2, ${grass ? '0.8' : '1.3'}, r)) * (1.0 - smoothstep(1.2, 1.9, h));
  if (near > 0.0) { off.xz += (r > 0.001 ? d / r : vec2(0.0)) * near * 0.28 * clamp(h / 1.1, ${grass ? '0.0' : '0.2'}, 1.0) + vec2(sin(uTime * 19.0 + wp.x * 9.0), cos(uTime * 17.0 + wp.z * 7.0)) * near * ${grass ? '0.05 * min(1.0, h * 4.0)' : '0.07'} * uHeroMove; off.y -= near * ${grass ? 'h * 0.25' : '0.06'}; }
  transformed += (off * R) / s2;   // from the world back to the model's own turn and size (its axes are square and of one length)
}`);
    };
    m.customProgramCacheKey = () => 'agrenor-wind-3' + grass + '|' + prevKey; m.needsUpdate = true;
  }

  const land = opt.land || (() => ({ y: 0, wet: false })), LEAF = fallingLeaves(THREE, A, (L.trees || []).map(t => ({ x: t.x, z: t.z, y: land(t.x, t.z).y, s: t.s, model: t.model })), land, { n: opt.share < 1 ? 60 : 130, rate: opt.share, blown: .35 }); S.add(LEAF.mesh);
  let moveK = 0;
  function update(t, dt, hero) {
    if (own) A.set(mild, t, dt);
    if (!hero) return; U.uHero.value.set(hero.x, 0, hero.z); moveK += ((hero.moving ? 1 : 0) - moveK) * Math.min(1, dt * 6); U.uHeroMove.value = moveK; LEAF.update(t, dt, hero.x, hero.z);
  }
  return { update, uniforms: U, leaves: LEAF.mesh, LEAF, air: A, materials: mats.size };
}
