// R20 (23 Dec 2026, named and approved by the user): the item shop and the forge of Fernvale and what stands round them, sculpted as clay piece by piece.
//   clayUrl(name, url)                             for loadModels: the clay version of a model, if it has one
//   sculptPieces(THREE, MODELS)                    after r18.materials(): gives the clay models their material
//   makeBlobs(THREE)                               grass, leaves and flowers on the ground as small pressed pieces (used by r18.js)
import { lumpTexture } from './clay.js';

export const ZONE = { x: -13, z: 1, r: 25 };   // the sample's ground, metres

/** matte clay: colour from the vertices, thumb dents, and fingerprints here and there */
export function clayMaterial(THREE, o = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .66, metalness: 0, ...o });
  m.onBeforeCompile = sh => {
    sh.uniforms.clayLumps = { value: lumpTexture(THREE) };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vClay;').replace('#include <project_vertex>', `#include <project_vertex>
      {vec4 w=vec4(transformed,1.);
      #ifdef USE_INSTANCING
       w=instanceMatrix*w;
      #endif
      vClay=(modelMatrix*w).xyz;}`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vClay;uniform sampler2D clayLumps;
      vec3 lumpAt(vec2 q){return texture2D(clayLumps,q).rgb-.5;}
      vec3 hash3(vec3 p){return fract(sin(vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6))))*43758.5453);}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      {vec3 L=lumpAt(vClay.xz*.55+vClay.y*vec2(.37,.61))+.75*lumpAt(vClay.zx*1.9+vClay.y*vec2(1.7,1.1));
       // a fingerprint: rings round a point, in some cells only
       vec3 c=floor(vClay/.62),h=hash3(c),o=(c+.3+.4*h)*.62-vClay;float d=length(o),on=step(.62,h.x)*(1.-smoothstep(.12,.26,d));
       L+=o/max(d,.01)*sin(d*150.+h.y*6.)*on*.42*(1.-smoothstep(.012,.035,length(fwidth(vClay))));
       normal=normalize(normal+mat3(viewMatrix)*L*.55);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      {float v=lumpAt(vClay.zx*.31+vClay.y*vec2(.21,.43)).x;diffuseColor.rgb*=1.+v*.30;}`);   // clay kneaded from two batches
  };
  m.customProgramCacheKey = () => 'clay-sculpt'; return m;
}

/** made by tools/buildings/clay/claypieces.py, every tile and beam rounded by itself, the painted atlas kept as scraped, washed detail */
// Trees stay as in R19: the user finds them prettier than both clay versions (23 Dec 2026).
export const PIECES_DIR = 'assets/village-town/3d-clay2/';
export const PIECES = ['building-shop-fv', 'plaza-tree-ring', 'street-well', 'street-bench', 'garden-flower-box', 'kit-street-lamp', 'gov-proclamation-board', 'hero-flower-pot', 'mira-lupins', 'mira-planter',
  'shop-barrels', 'shop-basket', 'shop-display-table', 'shop-flower-barrel', 'shop-goods-crate', 'wall-fence-iron', 'wall-fence-iron-1', 'wall-fence-iron-2', 'wall-fence-iron-post',
  // 23 Dec 2026 · the forge and its yard
  'building-forge-fv', 'forge-anvil', 'forge-bench', 'forge-quench', 'forge-grindstone', 'forge-coal', 'forge-weapons', 'kit-anvil-stand', 'kit-quench-barrel', 'kit-sign-forge', 'street-woodpile', 'street-wheelbarrow', 'trade-trade-chest',
  'hero-barrel', 'hero-crate', 'hero-crate-stack', 'hero-sack', 'hero-bush', 'mira-flower-bush', 'wall-fence-wood', 'wall-fence-wood-1', 'wall-fence-wood-post',
  // 23 Dec 2026 · the rest of Fernvale
  'building-villager-1', 'building-villager-2', 'building-villager-3', 'building-villager-4', 'building-villager-5', 'building-villager-6', 'building-villager-7', 'building-villager-8', 'building-cottage-green', 'building-cottage-timber',
  'building-house-tall-half', 'building-house-plaster-green', 'building-farmhouse-long', 'building-log-hut', 'building-brookmere-watermill', 'building-fernvale-mill-granary', 'building-bakery-a', 'building-house-hero-a', 'building-house-hero-b', 'building-house-mira-a', 'building-house-mira-b', 'building-fountain-a', 'building-temple-a', 'building-market-fv', 'building-healer-fv', 'hotel-v5', 'guild-v1', 'street-town-gate-timber',
  'decor-chopping-block', 'farm-barn', 'farm-barn-ruin', 'farm-bin', 'farm-boulder', 'farm-bramble', 'farm-branches', 'farm-compost', 'farm-coop', 'farm-coop-ruin', 'farm-fence-broken-a', 'farm-fence-broken-b',
  'farm-gate', 'farm-log', 'farm-pond', 'farm-rocks', 'farm-snag', 'farm-stump', 'farm-trough', 'farm-weeds', 'garden-chicken-coop', 'garden-flower-bed', 'garden-raised-vegetable-bed', 'garden-scarecrow',
  'hero-awning', 'hero-chopping-stumps', 'hero-lean-to', 'hero-weapon-rack', 'hero-woodshed', 'hero-workbench', 'kit-display-table', 'kit-flour-sacks', 'kit-flower-bed', 'kit-garden-bed', 'kit-herb-pots',
  'kit-herb-rack', 'kit-sign-healer', 'kit-sign-market', 'market-chalkboard', 'market-stall-produce', 'mira-garden-bench', 'mira-sign-post', 'street-cart', 'street-hay-bales', 'street-rain-barrel', 'street-signpost', 'wall-fence-picket',
  'wall-fence-picket-1', 'wall-fence-picket-2', 'wall-fence-picket-post', 'wall-fence-rail', 'wall-fence-rail-1', 'wall-fence-rail-2', 'wall-fence-rail-gate', 'wall-fence-rail-post', 'wall-stone-wall-low', 'wall-stone-wall-low-1', 'wall-stone-wall-low-2', 'wall-stone-wall-low-gate',
  'wall-stone-wall-low-post', 'war-archery-target', 'war-training-dummy',
  // 23 Dec 2026 · bridges, piers, quays, terraces and the centres of the Talchor towns (scape_r20.py)
  'scape-barge', 'scape-beacon', 'scape-bollard', 'scape-bonfire', 'scape-bridge-foot', 'scape-bridge-stone', 'scape-bridge-timber', 'scape-crane', 'scape-crystals', 'scape-ferry', 'scape-lilies', 'scape-log-seat', 'scape-ore-scale', 'scape-pier', 'scape-pier-wide', 'scape-quay', 'scape-rail', 'scape-rail-buffer', 'scape-retaining', 'scape-slipway', 'scape-stairs', 'scape-washhouse',
  // 23 Dec 2026 · the Talchor towns' own buildings
  'building-cottage-blue', 'building-deepcairn-hall', 'building-deepcairn-miner', 'building-forge-b', 'building-forge-deepcairn', 'building-forge-lakenhold', 'building-forge-northgate', 'building-guild-lakenhold', 'building-guild-thornwatch', 'building-healer-northgate', 'building-house-blue-half', 'building-house-shopfront', 'building-inn-brookmere', 'building-inn-deepcairn', 'building-inn-lakenhold', 'building-inn-northgate', 'building-inn-thornwatch', 'building-inn-willowshore', 'building-lakenhold-arcane-tower', 'building-lakenhold-inn', 'building-lakenhold-museum', 'building-lakenhold-rowhouse-a', 'building-lakenhold-rowhouse-b', 'building-lakenhold-rowhouse-c', 'building-log-cabin', 'building-log-house', 'building-log-lodge', 'building-log-longhouse', 'building-market-c', 'building-market-lakenhold', 'building-north-cottage', 'building-north-house', 'building-north-longhouse', 'building-north-tall', 'building-northgate-depot', 'building-shop-brookmere', 'building-shop-deepcairn', 'building-shop-lakenhold', 'building-shop-thornwatch', 'building-shop-willowshore', 'building-tal-bay', 'building-tal-semi', 'building-temple-lakenhold', 'building-temple-northgate', 'building-talmir-customs', 'building-thornwatch-log-home', 'building-willowshore-ferry-shelter', 'building-willowshore-infirmary'];

// 24 Dec 2026 · the towns outside Talchor in their realm's master art (docs/ART-MASTER-REALMS-TH.md · tools/buildings/fernvale-r18d/builders/realm_*.py)
const REALM = ['building-council-palasa', 'building-forge-haven', 'building-forge-nirasa', 'building-forge-nolasa', 'building-forge-nulasa', 'building-forge-palasa', 'building-forge-vinehollow', 'building-hall-haven', 'building-hall-nirasa', 'building-hall-nolasa', 'building-hall-nulasa', 'building-hall-palasa', 'building-hall-vinehollow', 'building-inn-haven', 'building-inn-nirasa', 'building-inn-nolasa', 'building-inn-nulasa', 'building-inn-palasa', 'building-inn-vinehollow', 'building-market-haven', 'building-market-nirasa', 'building-market-nolasa', 'building-market-nulasa', 'building-market-palasa', 'building-nir-balcony', 'building-nol-watch', 'building-nol-weaver', 'building-nol-stable', 'building-nol-potter', 'building-nol-terrace', 'building-nol-gatehome', 'building-ura-corner', 'building-ura-perch', 'building-ura-vintner', 'building-ura-twin', 'building-ura-cook', 'building-nul-watch', 'building-nul-trapper', 'building-nul-elbow', 'building-nul-twin', 'building-pal-row', 'building-pal-fisher', 'building-pal-ropemaker', 'building-pal-lookout', 'building-nir-boathouse', 'building-nir-captain', 'building-nir-corner', 'building-nir-cottage', 'building-nir-lookout', 'building-nir-netloft', 'building-nir-twin', 'building-nir-clapboard', 'building-nir-pilehouse', 'building-nol-courtyard', 'building-nol-flat', 'building-nol-tilehouse', 'building-nul-granite', 'building-nul-house', 'building-nul-loghouse', 'building-nul-porch', 'building-nul-tall', 'building-pal-captain', 'building-pal-corner', 'building-pal-merchant', 'building-pal-narrow', 'building-pal-step', 'building-pal-warehouse-home', 'building-shop-haven', 'building-shop-nirasa', 'building-shop-nolasa', 'building-shop-nulasa', 'building-shop-palasa', 'building-shop-vinehollow', 'building-ura-granary-home', 'building-ura-longhouse', 'building-ura-twostorey', 'building-ura-veranda'];
PIECES.push(...REALM,
  // the pieces of their centres
  'scape-nir-chain-brass', 'scape-nir-chain-inner', 'scape-nir-tolltower', 'scape-nol-gate', 'scape-nol-scales', 'scape-nol-wagonshed', 'scape-nul-barracks', 'scape-nul-belltower', 'scape-nul-granary', 'scape-nul-palacewing', 'scape-pal-seasteps', 'scape-pal-signal', 'scape-ura-floodmark', 'scape-ura-hotspring', 'scape-ura-raft', 'scape-ura-ricebarn', 'scape-ura-shrine');

/** from the town's wall material (its atlas pictures and weathering stay): colour calm like kneaded clay, the painted lines as a dark wash in the grooves, deeper relief */
function piecesMaterial(old) {
  const m = old.clone(), prior = old.onBeforeCompile; m.vertexColors = true; m.normalScale.set(1.05, 1.05); m.name = 'clay-pieces';
  m.onBeforeCompile = (sh, r) => {
    prior.call(m, sh, r);
    sh.fragmentShader = sh.fragmentShader.replace(/fineP\.rgb=mix\(.*?;(?=diffuseColor)/, `vec3 kn=texture2D(map,vMapUv,4.5).rgb;float wash=dot(fineP.rgb,vec3(.34))/max(dot(kn,vec3(.34)),.02);
        fineP.rgb=mix(kn,fineP.rgb,.30)*mix(1.,clamp(wash,.45,1.25),.62);`)
      .replace('roughnessFactor=min(roughnessFactor,0.80)', 'roughnessFactor=min(roughnessFactor,.68)')
      .replace('#include <lights_physical_fragment>', `{vec3 L=texture2D(clayLumps,vClay.zx*3.1+vClay.y*vec2(2.3,1.9)).rgb-.5;normal=normalize(normal+mat3(viewMatrix)*L*.34);}\n#include <lights_physical_fragment>`);   // small dents of a modelling tool
  };
  m.customProgramCacheKey = () => old.customProgramCacheKey() + '|pieces'; return m;
}

/** where loadModels (scene.js) finds a model: the clay version if there is one */
export const clayUrl = (n, url) => PIECES.includes(n) ? { ...url, glb: PIECES_DIR + n + '.clay.gz', ...(REALM.includes(n) && { site: PIECES_DIR + n + '.site.json' }) } : url;   // a realm building has its chimneys, lanterns and banners in other places than its low-setting model; same walls and doors

/** after r18.materials(): the clay models get the town's wall material in its clay form */
export function sculptPieces(THREE, MODELS) {
  let wall = null, clay = null; const all = Object.values(MODELS);
  for (const m of all) m.traverse(o => { if (o.isMesh && /^TalChor/.test(o.material.name)) wall ??= o.material });
  if (!wall) for (const m of all) if (m.userData.clayPieces) m.traverse(o => { if (o.isMesh) wall ??= o.material });   // a battle field can have clay models only
  if (wall) for (const m of all) if (m.userData.clayPieces) m.traverse(o => { if (o.isMesh) o.material = clay ??= piecesMaterial(wall) });
}

/** small pressed pieces: add(x, y, z, [rx, ry, rz], lean, turn, colour) … mesh(S) */
export function makeBlobs(THREE, Z = ZONE) {
  const list = [], d = new THREE.Object3D(), c = new THREE.Color();
  return {
    in: (x, z) => Math.hypot(x - Z.x, z - Z.z) < Z.r,
    add(x, y, z, r, lean, turn, col) { list.push([x, y, z, r, lean, turn, col]) },
    mesh(S) {
      const g = new THREE.IcosahedronGeometry(1, 2); g.computeVertexNormals(); g.setAttribute('normal', g.attributes.position.clone());
      const n = g.attributes.position.count; g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(1), 3));
      const m = new THREE.InstancedMesh(g, clayMaterial(THREE), list.length); m.name = 'r18-clay-bits'; d.rotation.order = 'YXZ';
      list.forEach(([x, y, z, r, lean, turn, col], i) => { d.position.set(x, y, z); d.scale.set(...r); d.rotation.set(lean, turn, 0); d.updateMatrix(); m.setMatrixAt(i, d.matrix); m.setColorAt(i, c.setRGB(...col)) });
      m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); S.add(m); return list.length;
    },
  };
}
