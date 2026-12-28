// R20 (23 Dec 2026, named and approved by the user): the item shop and the forge of Fernvale and what stands round them, sculpted as clay piece by piece.
//   clayUrl(name, url)                             for loadModels: the clay version of a model, if it has one
//   sculptPieces(THREE, MODELS)                    after r18.materials(): gives the clay models their material
//   makeBlobs(THREE)                               grass, leaves and flowers on the ground as small pressed pieces (used by r18.js)
import { lumpTexture } from './clay.js';
import { isFlora } from './flora3d.js';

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
       float dot1=length(fwidth(vClay));if(dot1<.035){   // smaller than a dot of the picture: nothing to work out
       vec3 c=floor(vClay/.62),h=hash3(c),o=(c+.3+.4*h)*.62-vClay;float d=length(o),on=step(.62,h.x)*(1.-smoothstep(.12,.26,d));
       L+=o/max(d,.01)*sin(d*150.+h.y*6.)*on*.42*(1.-smoothstep(.012,.035,dot1));}
       normal=normalize(normal+mat3(viewMatrix)*L*.55);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      {float v=lumpAt(vClay.zx*.31+vClay.y*vec2(.21,.43)).x;diffuseColor.rgb*=1.+v*.30;}`);   // clay kneaded from two batches
  };
  m.customProgramCacheKey = () => 'clay-sculpt'; return m;
}

/** made by tools/buildings/clay/claypieces.py, every tile and beam rounded by itself, the painted atlas kept as scraped, washed detail */
// Trees stay as in R19: the user finds them prettier than both clay versions (23 Dec 2026).
export const PIECES_DIR = 'assets/village-town/3d-clay2/';
export const PIECES = ['building-shop-fv', 'plaza-tree-ring', 'street-well', 'street-bench', 'garden-flower-box', 'kit-street-lamp', 'gov-proclamation-board', 'hero-flower-pot', 'mira-planter',
  'shop-barrels', 'shop-basket', 'shop-display-table', 'shop-flower-barrel', 'shop-goods-crate', 'wall-fence-iron', 'wall-fence-iron-1', 'wall-fence-iron-2', 'wall-fence-iron-post',
  // 23 Dec 2026 · the forge and its yard
  'building-forge-fv', 'forge-anvil', 'forge-bench', 'forge-quench', 'forge-grindstone', 'forge-coal', 'forge-weapons', 'kit-anvil-stand', 'kit-quench-barrel', 'kit-sign-forge', 'street-woodpile', 'street-wheelbarrow', 'trade-trade-chest',
  'hero-barrel', 'hero-crate', 'hero-crate-stack', 'hero-sack', 'wall-fence-wood', 'wall-fence-wood-1', 'wall-fence-wood-post',
  // 23 Dec 2026 · the rest of Fernvale
  'building-villager-1', 'building-villager-2', 'building-villager-3', 'building-villager-4', 'building-villager-5', 'building-villager-6', 'building-villager-7', 'building-villager-8', 'building-cottage-green', 'building-cottage-timber',
  'building-house-tall-half', 'building-house-plaster-green', 'building-farmhouse-long', 'building-log-hut', 'building-brookmere-watermill', 'building-fernvale-mill-granary', 'building-bakery-a', 'building-house-hero-a', 'building-house-hero-b', 'building-house-mira-a', 'building-house-mira-b', 'building-fountain-a', 'building-temple-a', 'building-market-fv', 'building-healer-fv', 'hotel-v5', 'guild-v1', 'street-town-gate-timber',
  'decor-chopping-block', 'farm-barn', 'farm-barn-ruin', 'farm-bin', 'farm-boulder', 'farm-bramble', 'farm-branches', 'farm-compost', 'farm-coop', 'farm-coop-ruin', 'farm-fence-broken-a', 'farm-fence-broken-b',
  'farm-gate', 'farm-log', 'farm-pond', 'farm-rocks', 'farm-snag', 'farm-stump', 'farm-trough', 'farm-weeds', 'garden-chicken-coop', 'garden-raised-vegetable-bed', 'garden-scarecrow',
  'hero-awning', 'hero-chopping-stumps', 'hero-lean-to', 'hero-weapon-rack', 'hero-woodshed', 'hero-workbench', 'kit-display-table', 'kit-flour-sacks', 'kit-garden-bed', 'kit-herb-pots',
  'kit-herb-rack', 'kit-sign-healer', 'kit-sign-market', 'market-chalkboard', 'market-stall-produce', 'mira-garden-bench', 'mira-sign-post', 'street-cart', 'street-hay-bales', 'street-rain-barrel', 'street-signpost', 'wall-fence-picket',
  'wall-fence-picket-1', 'wall-fence-picket-2', 'wall-fence-picket-post', 'wall-fence-rail', 'wall-fence-rail-1', 'wall-fence-rail-2', 'wall-fence-rail-gate', 'wall-fence-rail-post', 'wall-stone-wall-low', 'wall-stone-wall-low-1', 'wall-stone-wall-low-2', 'wall-stone-wall-low-gate',
  'wall-stone-wall-low-post', 'war-archery-target', 'war-training-dummy',
  // 23 Dec 2026 · bridges, piers, quays, terraces and the centres of the Talchor towns (scape_r20.py)
  'scape-barge', 'scape-beacon', 'scape-bollard', 'scape-bonfire', 'scape-bridge-foot', 'scape-bridge-stone', 'scape-bridge-timber', 'scape-crane', 'scape-crystals', 'scape-ferry', 'scape-lilies', 'scape-log-seat', 'scape-ore-scale', 'scape-pier', 'scape-pier-wide', 'scape-quay', 'scape-rail', 'scape-rail-buffer', 'scape-retaining', 'scape-slipway', 'scape-stairs', 'scape-washhouse',
  // 23 Dec 2026 · the Talchor towns' own buildings
  'building-cottage-blue', 'building-deepcairn-hall', 'building-deepcairn-miner', 'building-forge-b', 'building-forge-deepcairn', 'building-forge-lakenhold', 'building-forge-northgate', 'building-guild-lakenhold', 'building-guild-thornwatch', 'building-healer-northgate', 'building-house-blue-half', 'building-house-shopfront', 'building-inn-brookmere', 'building-inn-deepcairn', 'building-inn-lakenhold', 'building-inn-northgate', 'building-inn-thornwatch', 'building-inn-willowshore', 'building-lakenhold-arcane-tower', 'building-lakenhold-inn', 'building-lakenhold-museum', 'building-lakenhold-rowhouse-a', 'building-lakenhold-rowhouse-b', 'building-lakenhold-rowhouse-c', 'building-log-cabin', 'building-log-house', 'building-log-lodge', 'building-log-longhouse', 'building-market-c', 'building-market-lakenhold', 'building-north-cottage', 'building-north-house', 'building-north-longhouse', 'building-north-tall', 'building-northgate-depot', 'building-shop-brookmere', 'building-shop-deepcairn', 'building-shop-lakenhold', 'building-shop-thornwatch', 'building-shop-willowshore', 'building-tal-bay', 'building-tal-semi', 'building-temple-lakenhold', 'building-temple-northgate', 'building-talmir-customs', 'building-thornwatch-log-home', 'building-willowshore-ferry-shelter', 'building-willowshore-infirmary'];

// 24 Dec 2026 · the towns outside Talchor in their realm's master art (docs/ART-MASTER-REALMS-TH.md · tools/buildings/fernvale-r18d/builders/realm_*.py)
const REALM = ['building-council-palasa', 'building-forge-haven', 'building-forge-nirasa', 'building-forge-nolasa', 'building-forge-nulasa', 'building-forge-palasa', 'building-forge-vinehollow', 'building-hall-haven', 'building-hall-nirasa', 'building-hall-nolasa', 'building-hall-nulasa', 'building-hall-palasa', 'building-hall-vinehollow', 'building-inn-haven', 'building-inn-nirasa', 'building-inn-nolasa', 'building-inn-nulasa', 'building-inn-palasa', 'building-inn-vinehollow', 'building-market-haven', 'building-market-nirasa', 'building-market-nolasa', 'building-market-nulasa', 'building-market-palasa', 'building-nir-balcony', 'building-nol-watch', 'building-nol-weaver', 'building-nol-stable', 'building-nol-potter', 'building-nol-terrace', 'building-nol-gatehome', 'building-ura-corner', 'building-ura-perch', 'building-ura-vintner', 'building-ura-twin', 'building-ura-cook', 'building-nul-watch', 'building-nul-trapper', 'building-nul-elbow', 'building-nul-twin', 'building-pal-row', 'building-pal-fisher', 'building-pal-ropemaker', 'building-pal-lookout', 'building-nir-boathouse', 'building-nir-captain', 'building-nir-corner', 'building-nir-cottage', 'building-nir-lookout', 'building-nir-netloft', 'building-nir-twin', 'building-nir-clapboard', 'building-nir-pilehouse', 'building-nol-courtyard', 'building-nol-flat', 'building-nol-tilehouse', 'building-nul-granite', 'building-nul-house', 'building-nul-loghouse', 'building-nul-porch', 'building-nul-tall', 'building-pal-captain', 'building-pal-corner', 'building-pal-merchant', 'building-pal-narrow', 'building-pal-step', 'building-pal-warehouse-home', 'building-shop-haven', 'building-shop-nirasa', 'building-shop-nolasa', 'building-shop-nulasa', 'building-shop-palasa', 'building-shop-vinehollow', 'building-ura-granary-home', 'building-ura-longhouse', 'building-ura-twostorey', 'building-ura-veranda',
  // 26 Dec 2026 · more trades per realm
  'building-pal-chandler', 'building-pal-apothecary', 'building-pal-broker', 'building-pal-smokehouse', 'building-nul-gallery', 'building-nul-storehouse', 'building-nul-ringer', 'building-nir-row', 'building-nir-sailloft', 'building-nir-chandlery', 'building-nol-arcade', 'building-nol-dovecote', 'building-nol-waterhouse', 'building-ura-stilts', 'building-ura-loom', 'building-ura-tiered'];
PIECES.push(...REALM,
  // the pieces of their centres
  'scape-nir-chain-brass', 'scape-nir-chain-inner', 'scape-nir-tolltower', 'scape-nol-gate', 'scape-nol-scales', 'scape-nol-wagonshed', 'scape-nul-barracks', 'scape-nul-belltower', 'scape-nul-granary', 'scape-nul-palacewing', 'scape-pal-seasteps', 'scape-pal-signal', 'scape-ura-floodmark', 'scape-ura-hotspring', 'scape-ura-raft', 'scape-ura-ricebarn', 'scape-ura-shrine');
// 26 Dec 2026 · Haven's own street goods (tools/buildings/fernvale-r18d/builders/goods_pal.py)
PIECES.push('scape-pal-anchor-monument', 'scape-pal-hoist-frame', 'scape-pal-marked-cases', 'scape-pal-salt-bay', 'scape-pal-brine-row', 'scape-pal-auction-table', 'scape-pal-harbour-desk', 'scape-pal-physic-stall', 'scape-pal-foreign-goods', 'scape-pal-crest-stand', 'scape-pal-dock-lamp',
  'scape-nul-fire-bowl', 'scape-nul-broth-stall', 'scape-nul-fur-stand', 'scape-nul-loaded-sledge', 'scape-nul-granite-lamp', 'scape-nul-hand-bell', 'scape-nir-toll-desk', 'scape-nir-boat-rack', 'scape-nir-buoy-tree', 'scape-nir-chain-heap', 'scape-nir-net-bench', 'scape-nir-lake-lamp', 'scape-nol-spice-table', 'scape-nol-rug-stand', 'scape-nol-water-jars', 'scape-nol-contract-post', 'scape-nol-wheel-stack', 'scape-nol-brick-lamp', 'scape-ura-wine-press', 'scape-ura-jar-row', 'scape-ura-rice-mats', 'scape-ura-fruit-stall', 'scape-ura-flood-drum', 'scape-ura-paper-lamp');
// 26 Dec 2026 · garden walls and fences per realm (builders/fences_r20.py, placed by realm-fences.js)
for (const r of ['nul', 'nir', 'nol', 'ura', 'pal']) for (const k of ['a', 'b']) for (const p of ['', '-2', '-1', '-post', '-gate']) PIECES.push(`scape-fence-${r}-${k}${p}`);
// 24 Dec 2026 · the small props, fences and city walls of the other towns (props_r20.py) · -snow = as it stands in the snow towns
PIECES.push(
  'forge-anchor', 'forge-buoy', 'wall-city-wall', 'garden-stone-planter', 'market-haven-net-rack', 'decor-laundry-line', 'market-haven-lobster-pots', 'market-haven-rope-coil', 'market-palasa-pumpkins', 'wall-palisade', 'war-supply-crates', 'shop-palasa-vine-arbour',
  'trade-fish-rack', 'decor-rowboat', 'market-nolasa-hay-bales', 'forge-orepile', 'mira-book-stack', 'market-nolasa-caravan', 'forge-wheels', 'wall-city-wall-tower-round', 'shop-haven-salt-barrels', 'decor-canal-hand-pump', 'forge-flag-nolasa',
  'war-brazier', 'trade-goods-pallet', 'decor-banner-pole', 'mira-scroll-barrel', 'kit-brazier', 'decor-trail-bedroll-pack', 'trade-crates-barrel', 'war-army-tent', 'wall-city-wall-tower', 'trade-merchant-tent', 'kit-statue', 'forge-screen',
  'market-stall-cloth', 'market-nolasa-trough', 'shop-nolasa-spice-sacks', 'trade-scales-table', 'war-spear-stack', 'market-haven-fish-crates', 'wall-fence-wood-2', 'market-nulasa-sledge', 'healer-willowshore-laundry-line', 'street-town-gate-stone',
  'street-market-stall-red', 'trade-sack-pile', 'kit-ore-cart', 'decor-festival-ribbon-pole', 'market-palasa-sack-stack', 'war-weapon-rack', 'market-palasa-wine-barrels', 'market-stall-goods', 'wall-village-gate', 'gov-sentry-box',
  'decor-trail-tent', 'shop-nirasa-buoy-post', 'wall-watchtower', 'shop-vinehollow-barrel-cradle', 'war-barricade', 'war-ballista', 'garden-pond-lilies', 'market-nirasa-bales', 'temple-lake-obelisk', 'shop-nulasa-fur-sled', 'decor-festival-pennant-line',
  'decor-trail-milestone', 'shop-haven-rope-crates', 'decor-trail-map-shelter', 'market-palasa-veg-cart', 'shop-palasa-amphora-rack', 'market-barrel', 'wall-fence-wood-gate', 'mira-fence', 'market-nirasa-cargo-net', 'market-nulasa-firewood',
  'market-nulasa-fur-frame', 'market-nolasa-spice-sacks', 'trade-caravan-wagon', 'market-orange-crate', 'decor-trail-cairn', 'trade-veg-stand', 'decor-canal-waterwheel', 'trade-stall-equipment', 'trade-ore-trough', 'healer-willowshore-wash-tub',
  'gov-boundary-stone', 'decor-stepping-stones', 'market-fruit-crate', 'market-palasa-balance', 'forge-trellis', 'temple-frost-brazier', 'temple-prayer-cairn', 'gov-flagpole', 'market-haven-rowboat', 'decor-outdoor-stairs-ruin', 'market-nirasa-hand-cart',
  'shop-willowshore-net-post', 'shop-deepcairn-tool-rack', 'trade-orders-board', 'market-grain-sacks', 'street-notice-board', 'street-lamp-post', 'market-nulasa-ingot-crates', 'shop-nulasa-wind-screen', 'kit-bread-oven', 'kit-sign-bakery',
  'decor-canal-sluice-gate', 'shop-brookmere-cloth-rack', 'wall-fence-iron-gate', 'wall-gatehouse', 'healer-northgate-supply-sled', 'healer-northgate-sign', 'decor-canal-mooring-posts', 'healer-willowshore-sign', 'wall-gate-mine', 'shop-deepcairn-oil-barrels',
  'forge-ingots', 'gov-law-stele', 'street-market-stall-blue', 'trade-money-changer', 'market-lakenhold-flower-stand', 'market-lakenhold-crate-cart', 'market-lakenhold-crest-board', 'shop-lakenhold-display-cart', 'temple-lake-pool',
  'market-nirasa-jar-rack', 'healer-nirasa-water-jars', 'wall-gate-forest', 'shop-thornwatch-pelt-rack', 'garden-stone-planter-snow',
  'garden-raised-vegetable-bed-snow', 'kit-garden-bed-snow', 'mira-planter-snow', 'garden-flower-box-snow', 'hero-flower-pot-snow', 'garden-flower-bed-snow', 'kit-flower-bed-snow', 'healer-fernvale-herb-planter');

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

/** 24 Dec 2026 · user: "เฉดสีหลังคาและอาคาร ให้มีอาณาจักรละ 2-3 สี และแต่ละสีหลากเฉด เพื่อให้ดูหลากหลายแต่ไม่หลุดธีม". Every home of a realm outside
    Talchor takes one of the realm's four roof colours (the first one most often), its walls one of three to five where the wall is one material (brick, logs,
    lime-wash; painted boards and clay are coloured in the model), and then its own shade: lighter or darker, warmer or cooler. Two homes of one model
    differ too. The choice comes from where the house stands, so it is the same on every visit. Public buildings keep the realm's first colour. */
const HOUSE = {   // atlas parts: 0 paint and lime, 1 slate and tile, 2 stone and brick, 4 wood and straw
  nul: { roof: ['52688a', '4a4849', '65786a', '7a4f46'], on: 'float(part==1.)*up', wall: ['6b4c38', '9a7148', '85807a', '8a3b2e', '3d3532'], wallOn: 'float(part==4.)*smoothstep(.035,.06,l)*(1.-up)' },
  nir: { roof: ['5f918b', '4f7690', '8a9478', '9fb0b4'], on: 'float(part==1.)*high',   // boards: the shade under the eaves leaves them dark in the model, so they are lifted; white trim, red cloth and brass stay
    wall: ['ecd09a', '86b6dc', 'f0efe6', 'a9d8c8', 'e0a48c'], wallLight: '(.17+1.25*l)', wallOn: 'float(part==0.)*(1.-smoothstep(.35,.65,abs(vPatinaN.y)))*smoothstep(.012,.025,l)*(1.-smoothstep(.26,.36,l))*(1.-smoothstep(1.5,2.,vColor.r/max(vColor.b,.01)))' },
  nol: { wall: ['c6a274', 'd6c5a4', 'b88a70', 'efe3cd', '94664a'], wallOn: 'float(part==2.)' },
  ura: { roof: ['e4c070', 'e8d8ac', 'ab9b7c', 'a87c54'], on: 'float(part==4.)*high*smoothstep(.17,.24,l)',
    wall: ['c9694a', 'e0a04c', 'f0e0c4', 'd98a8a'], wallLight: '(.09+1.1*l)', wallOn: 'float(part==0.)*(1.-smoothstep(.35,.65,abs(vPatinaN.y)))*step(2.4*vColor.b,vColor.r)*step(1.5*vColor.g,vColor.r)*step(vColor.r,14.*vColor.b)' },
  pal: { roof: ['4a6d94', '4b5058', '76a094', '806250'], on: 'float(part==1.)*up', wall: ['f1eee6', 'e8bd70', '9cc0cc', 'de9f88', 'bac79a'], wallOn: 'float(part==0.)*smoothstep(.45,.6,l)*(1.-up)' },
};
const CUT = { 3: [-.1, .45], 4: [-.3, .2, .6], 5: [-.4, -.02, .32, .66] };   // where pick (−1 … 1) passes on to the next colour: the first one is the commonest
const LIGHT = { roof: [.18, .08], wall: [.10, .05] };   // ± light, ± warmth
function shadeHouses(THREE, m, realm) {
  const prior = m.onBeforeCompile, key = m.customProgramCacheKey(), H = HOUSE[realm] || {}, lum = c => c.r * .3 + c.g * .6 + c.b * .1;
  // the colour of the part becomes the chosen one; light and dark inside it (each tile, the soft shade under the eaves) stays
  const paint = (list, on, pick, light = 'l') => { if (!list) return ''; const C = list.map(h => new THREE.Color('#' + h)), mean = C.reduce((n, c) => n + lum(c), 0) / C.length;
    const v = c => { const k = (1 + (lum(c) / mean - 1) * .75) / lum(c); return `vec3(${[c.r * k, c.g * k, c.b * k].map(x => x.toFixed(4))})` };
    return `{vec3 T=${C.slice(0, -1).map((c, i) => `${pick}<${(CUT[C.length][i]).toFixed(2)}?${v(c)}:`).join('')}${v(C[C.length - 1])};diffuseColor.rgb*=mix(vec3(1.),T*${light}/max(vColor.rgb,vec3(.01)),.88*${on});}` };
  m.onBeforeCompile = (sh, r) => {
    prior.call(m, sh, r);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec4 vShade;varying vec2 vPick;').replace('#include <begin_vertex>', `#include <begin_vertex>
      {vec2 at=modelMatrix[3].xz;
      #ifdef USE_INSTANCING
       at+=instanceMatrix[3].xz;
      #endif
      vec2 k=mod(floor(at*2.+.5),289.);vShade=fract(sin(vec4(dot(k,vec2(12.99,78.23)),dot(k,vec2(39.35,11.13)),dot(k,vec2(73.16,52.24)),dot(k,vec2(27.17,61.83))))*4375.85)*2.-1.;
      vPick=fract(sin(vec2(dot(k,vec2(17.31,43.77)),dot(k,vec2(58.09,23.41))))*3571.37)*2.-1.;}`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vShade;varying vec2 vPick;')
      .replace('vec3 base=diffuseColor.rgb,aged=base;', `{float l=dot(vColor.rgb,vec3(.3,.6,.1)),high=smoothstep(2.2,2.6,vPatina.y),up=high*smoothstep(-.05,.2,vPatinaN.y);
        ${paint(H.roof, H.on, 'vPick.x')}${paint(H.wall, H.wallOn, 'vPick.y', H.wallLight)}}
      vec3 base=diffuseColor.rgb,aged=base;`)
      .replace('#include <lights_physical_fragment>', `{
      float roof=smoothstep(.12,.42,vPatinaN.y)*smoothstep(2.4,3.,vPatina.y),pale=smoothstep(.42,.72,dot(diffuseColor.rgb,vec3(.3,.6,.1)));
      vec2 a=mix(vShade.zw*vec2(${LIGHT.wall}),vShade.xy*vec2(${LIGHT.roof}),roof)*(1.-.6*pale);
      diffuseColor.rgb*=(1.+a.x)*vec3(1.+a.y,1.,1.-a.y);}
      #include <lights_physical_fragment>`);
  };
  m.customProgramCacheKey = () => key + '|shade-' + realm; return m;
}

/** where loadModels (scene.js) finds a model: the clay version if there is one */
export const clayUrl = (n, url) => PIECES.includes(n) ? { ...url, glb: PIECES_DIR + n + '.clay.gz', ...(REALM.includes(n) && { site: PIECES_DIR + n + '.site.json' }) } : url;   // a realm building has its chimneys, lanterns and banners in other places than its low-setting model; same walls and doors

/** after r18.materials(): the clay models get the town's wall material in its clay form */
export function sculptPieces(THREE, MODELS) {
  let wall = null, clay = null; const home = {}, realmOf = n => n.match(/^building-(nul|nir|nol|ura|pal)-/)?.[1] || 'town'; const all = Object.values(MODELS);
  for (const m of all) m.traverse(o => { if (o.isMesh && /^TalChor/.test(o.material.name)) wall ??= o.material });
  if (!wall) for (const m of all) if (m.userData.clayPieces) m.traverse(o => { if (o.isMesh && !isFlora(o.material)) wall ??= o.material });   // a battle field can have clay models only
  if (wall) for (const [n, m] of Object.entries(MODELS)) if (m.userData.clayPieces) m.traverse(o => { if (o.isMesh && !isFlora(o.material)) o.material = REALM.includes(n) ? home[realmOf(n)] ??= shadeHouses(THREE, piecesMaterial(wall), realmOf(n)) : clay ??= piecesMaterial(wall) });
}

/** small pressed pieces: add(x, y, z, [rx, ry, rz], lean, turn, colour) … mesh(S) */
export function makeBlobs(THREE, Z = ZONE) {
  const list = [], d = new THREE.Object3D(), c = new THREE.Color();
  return {
    in: (x, z) => Math.hypot(x - Z.x, z - Z.z) < Z.r,
    add(x, y, z, r, lean, turn, col) { list.push([x, y, z, r, lean, turn, col]) },
    mesh(S) {
      // 27 Dec 2026 · a bit is 3 to 13 cm, a few dots of the screen: 20 triangles with a ball's own light do for a small one, 80 for a big one (was 180 for each), and
      // one mesh per 24 m of ground, so that what the camera does not see costs nothing
      const ball = k => { const g = new THREE.IcosahedronGeometry(1, k); g.setAttribute('normal', g.attributes.position.clone()); g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3)); return g };
      const balls = [ball(0), ball(1)], mat = clayMaterial(THREE), cells = new Map(); d.rotation.order = 'YXZ';
      for (const b of list) { const k = (Math.max(...b[3]) > .07 ? 1 : 0) + '|' + Math.floor(b[0] / 24) + ',' + Math.floor(b[2] / 24); (cells.get(k) || cells.set(k, []).get(k)).push(b) }
      for (const [k, list] of cells) {
      const m = new THREE.InstancedMesh(balls[+k[0]], mat, list.length); m.name = 'r18-clay-bits';
      list.forEach(([x, y, z, r, lean, turn, col], i) => { d.position.set(x, y, z); d.scale.set(...r); d.rotation.set(lean, turn, 0); d.updateMatrix(); m.setMatrixAt(i, d.matrix); m.setColorAt(i, c.setRGB(...col)) });
      m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); S.add(m) }
      return list.length;
    },
  };
}
