// The R20 plants (25 Dec 2026, user: "raise the plants to R20 and add models for variety"): tools/buildings/flora-r20 models every leaf and petal and
// colours it by hand, so these models carry no picture. Their one material is named 'Agrenor | flora'.
//   isFlora(material)              is it the plants' material?
//   floraMaterial(THREE, m)        matte clay, lit from both sides as the leaf's own direction says (a leaf seen from behind is not black)
//   floraPlan(L, look)             BEFORE the models load: the flowering bushes of a plan become the shrubs of its land, a different one here and there

export const FLORA = 'Agrenor | flora';
export const isFlora = m => m?.name === FLORA;

export function floraMaterial(THREE, m) {
  if (m.userData.flora) return m; m.userData.flora = true;
  m.vertexColors = true; m.side = THREE.DoubleSide; m.roughness = .74; m.metalness = 0;
  m.onBeforeCompile = sh => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace(/float faceDirection = [^;]+;/, 'float faceDirection = 1.0;').replace(/normal \*= faceDirection;/g, ''));
  };
  m.customProgramCacheKey = () => 'flora-1'; m.needsUpdate = true; return m;
}

// what grows where. bush: in the place of a plan's 'hero-bush' · rose: of 'mira-flower-bush' · tall: of 'mira-lupins' · wild: shrubs of the drifts (realm-ground.js)
const F = s => s.split(' ').map(n => n.includes('-bush') && !n.startsWith('smoke') || n.startsWith('mira') || n.startsWith('plant') ? n : 'flora-' + n);
export const SHRUBS = {
  fernvale: { bush: F('hero-bush hero-bush hydrangea-blue rose-red azalea berry box'), rose: F('mira-flower-bush rose-white hydrangea-pink rose-yellow'), tall: F('mira-lupins mira-lupins delphinium'), wild: F('blackberry berry plant-bush plant-bush-flowers') },
  talchor: { bush: F('hero-bush hydrangea-blue rose-red azalea berry box rose-yellow'), rose: F('mira-flower-bush rose-white hydrangea-pink azalea-white'), tall: F('mira-lupins mira-lupins delphinium'), wild: F('blackberry berry plant-bush plant-bush-flowers') },
  forest: { bush: F('blackberry berry azalea-white hero-bush spruce-dwarf hydrangea-blue'), rose: F('azalea azalea-white rose-white hydrangea-pink'), tall: F('delphinium mira-lupins'), wild: F('blackberry berry spruce-dwarf plant-bush') },
  mine: { bush: F('spruce-dwarf barberry berry broom box sagebrush'), rose: F('rose-white barberry azalea mira-flower-bush'), tall: F('mira-lupins delphinium'), wild: F('broom barberry spruce-dwarf plant-bush') },
  coast: { bush: F('oleander hydrangea-blue broom rosemary hydrangea-pink box'), rose: F('oleander rose-white mira-flower-bush hydrangea-pink'), tall: F('delphinium mira-lupins'), wild: F('broom rosemary oleander plant-bush') },
  lake: { bush: F('hydrangea-blue hydrangea-pink azalea hero-bush box berry'), rose: F('rose-white hydrangea-pink azalea-white mira-flower-bush'), tall: F('delphinium mira-lupins'), wild: F('hydrangea-blue berry plant-bush plant-bush-flowers') },
  steppe: { bush: F('broom sagebrush barberry rosemary oleander smokebush'), rose: F('rose-yellow rose-red barberry oleander'), tall: F('delphinium mira-lupins'), wild: F('sagebrush broom barberry') },
  river: { bush: F('smokebush azalea rose-red barberry hydrangea-pink rosemary'), rose: F('rose-yellow rose-red azalea mira-flower-bush'), tall: F('mira-lupins delphinium'), wild: F('smokebush barberry berry plant-bush') },
  snow: { bush: F('holly-snow spruce-snow dogwood-snow hero-bush'), rose: F('holly-snow dogwood-snow'), tall: F('dogwood-snow holly-snow'), wild: F('dogwood-snow spruce-snow holly-snow') },
};
const SLOT = { 'hero-bush': 'bush', 'mira-flower-bush': 'rose', 'mira-lupins': 'tall' };
const hash = (x, z) => { const v = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return v - Math.floor(v) };
export function floraPlan(L, look) {
  const K = SHRUBS[look?.id || 'fernvale'];
  // neighbours (one garden, 9 m) mostly share a kind, so a hedge of bushes stays a hedge
  for (const o of L.props || []) { const s = SLOT[o.model]; if (!s) continue; const one = hash(o.x, o.z) < .7 ? hash(Math.floor(o.x / 9), Math.floor(o.z / 9) + .5) : hash(o.z, o.x); const to = K[s][Math.floor(one * K[s].length)]; o.model = look?.land === 'snow' && to === 'hero-bush' ? 'hero-bush-snow' : to }
}

// ---- wild flowers, grasses and water plants. KIND: a plant of realm-ground.js' lists → the models that stand for it (one is taken per drift)
const list = s => s.split(' ').map(n => 'flora-' + n);
const KIND = Object.fromEntries(Object.entries({ daisy: 'daisy daisy oxeye', cornflower: 'cornflower', poppy: 'poppy poppy poppy-orange', marigold: 'marigold', foxglove: 'foxglove', bluebell: 'bluebell', lavender: 'lavender', iris: 'iris iris iris-gold', thrift: 'thrift', heather: 'heather',
  clover: 'clover clover clover-pink', fern: 'fern fern fern-tall', mushroom: 'mushroom mushroom mushroom-red', agave: 'agave agave aloe', berrytwig: 'berrytwig', snowdrop: 'snowdrop snowdrop crocus', seedgrass: 'grass', goldgrass: 'grass-gold', drygrass: 'grass-dry', beachgrass: 'grass-beach',
  aster: 'aster', yarrow: 'yarrow', tulip: 'tulip-red tulip-yellow tulip-pink', allium: 'allium', hosta: 'hosta hosta-pale', bluegrass: 'grass-blue', pampas: 'pampas', seaholly: 'sea-holly', poker: 'poker', sunflower: 'sunflower' }).map(([k, v]) => [k, list(v)]));
// kinds a land has besides its old ones [kind, share] (only where the models are loaded)
const MORE = { fernvale: [['daisy', 5], ['cornflower', 3], ['foxglove', 3], ['clover', 4], ['poppy', 2], ['seedgrass', 4], ['fern', 2], ['yarrow', 2], ['aster', 2], ['tulip', 1]],
  talchor: [['yarrow', 2], ['aster', 3], ['tulip', 3], ['allium', 1]], forest: [['hosta', 3], ['aster', 2]], mine: [['yarrow', 3], ['bluegrass', 4], ['seaholly', 2]], snow: [['bluegrass', 3]],
  coast: [['seaholly', 4], ['pampas', 1], ['bluegrass', 3], ['yarrow', 2]], lake: [['hosta', 2], ['allium', 2], ['tulip', 2], ['aster', 2]], steppe: [['pampas', 1], ['poker', 3], ['bluegrass', 2], ['sunflower', 1], ['yarrow', 2]], river: [['sunflower', 2], ['pampas', 1], ['poker', 2], ['aster', 3], ['tulip', 2]] };
// planted beds, three rows: tall at the back, bushy in the middle, low in front
const BEDS = { fernvale: ['foxglove iris tulip-red allium', 'cornflower daisy marigold poppy', 'thrift clover hosta lavender'], talchor: ['foxglove iris tulip-yellow allium', 'cornflower daisy marigold aster', 'thrift lavender hosta daisy'],
  forest: ['foxglove fern-tall iris', 'hosta aster daisy', 'bluebell fern hosta-pale'], mine: ['foxglove allium yarrow', 'aster marigold heather', 'thrift heather grass-blue'], snow: ['berrytwig', 'berrytwig grass-blue', 'snowdrop crocus'],
  coast: ['sea-holly tulip-pink allium', 'lavender daisy aster', 'thrift grass-blue lavender'], lake: ['iris iris-gold allium foxglove', 'hosta aster cornflower', 'thrift hosta-pale bluebell'], steppe: ['poker sunflower aloe', 'lavender poppy yarrow', 'marigold grass-blue thrift'], river: ['sunflower poker iris-gold', 'marigold tulip-red aster', 'marigold thrift clover-pink'] };
const WATER = { talchor: ['waterlily', 'waterlily-white'], forest: ['waterlily-white'], lake: ['lotus', 'waterlily', 'waterlily-white'], river: ['lotus', 'waterlily'] };
/** a battle field's shrubs and flowers, by what stands round it (js/field-r19.js) */
export const FIELD_PLANTS = { meadow: { bush: F('blackberry rose-white berry'), bloom: list('daisy poppy cornflower tulip-yellow') }, forest: { bush: F('blackberry berry spruce-dwarf'), bloom: list('fern foxglove bluebell mushroom') }, pines: { bush: F('spruce-dwarf broom barberry'), bloom: list('heather yarrow fern') },
  swamp: { bush: F('smokebush blackberry'), bloom: list('fern-tall iris mushroom') }, snow: { bush: F('holly-snow spruce-snow dogwood-snow'), bloom: list('snowdrop crocus berrytwig') }, desert: { bush: F('sagebrush aloe'), bloom: list('aloe poker grass-gold') }, houses: { bush: F('hydrangea-blue rose-red azalea'), bloom: list('daisy tulip-red marigold') } };
/** names of every plant the ground of this land may use, for loadModels */
export function floraModels(look) {
  const id = look?.id || 'fernvale', kinds = [...(look?.wild || []), ...MORE[id]].flatMap(([k]) => KIND[k] || []);
  return [...new Set([...kinds, ...BEDS[id].flatMap(list), ...SHRUBS[id].wild, ...(WATER[id] || []).map(n => 'flora-' + n), ...(id === 'snow' ? [] : ['flora-cattail'])])];
}
/** the ground's gardener: what to plant, and the list of what was planted (r18.js draws it, one instanced mesh per model and 24 m) */
export function gardener(MODELS, look, rnd) {
  const id = look?.id || 'fernvale', on = !!MODELS['flora-grass-blue'] || !!MODELS['flora-daisy'], put = [], choose = a => a[Math.floor(rnd() * a.length)], have = a => a.filter(n => MODELS[n]);
  const rows = BEDS[id].map(r => have(list(r))), water = have((WATER[id] || []).map(n => 'flora-' + n)), wild = have(SHRUBS[id].wild);
  const small = n => /^flora-/.test(n) && !SHRUBS[id].wild.includes(n) && !/pampas|sunflower|cattail|fern-tall/.test(n);
  return { on, put, water, more: on ? MORE[id] : [], shrub: () => choose(wild), of: kind => { const l = on && KIND[kind] ? have(KIND[kind]) : []; return l.length ? choose(l) : null }, row: k => rows[k].length ? choose(rows[k]) : null,
    add(name, x, z, s = 1, y = -.015) { put.push([x, z, s, rnd() * 6.283, name, y, !small(name)]) } };
}
