// The ground of every town but Fernvale, to Fernvale's standard (24 Dec 2026, user: "every town should reach the same standard": rich dressing, real and
// varied surfaces, grass, flowers, leaves and trees). Before this, each town had Fernvale's own cobbles and flowers, while yards of slate, sandstone or tile
// were a flat print, and snow, dry steppe and mine ground one flat colour. A drawn town (its plan has `scape`) now has, by its land:
//   realmLook(L)                    the look: colour of its stones, what its bare ground is made of, its flowers and wild plants (null = Fernvale)
//   groundShader(look)              the shader lines for snow, dry steppe, rock, sand, shingle and fallen leaves (used by r18.js in the ground's shader)
//   lotMasks(look, L, box, lay)     where the sand, shingle, mulch and laid yards are
//   layYards({ … })                 yards and footpaths of slate, sandstone, terracotta, limestone tile and glaze, stone by stone
//   layStreets({ … })              the main streets in the realm's own way: slabs, boards, setts, brick-edged earth, river stones (26 Dec 2026)
//   plantWild({ … })                drifts of the land's own plants, reeds by the water, heaps of snow, fallen leaves, stones
// Nothing here blocks a walker, and everything comes from r18.js' fixed seed. Pictures: assets/terrain/ground (they were there already).

const hex = c => [1, 3, 5].map(i => { const v = parseInt(c.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 });
const pal = (...l) => l.map(hex);

// cobble: colour of the set stones (times the painted stone, 1 = as painted) · warm: over all of them · road / kerb: under and beside them
// tex: [two pictures of the bare ground] · leaf, petal: plant colours · wild: [plant, share] · drifts: how many per map · litter: share of ground under fallen leaves
const LOOKS = {
  talchor: { cobble: [[.95, .97, .98], [.82, .92, .98], [1, .97, .90], [.90, .95, .92]], warm: [.80, .75, .67], road: [.44, .42, .36], kerb: [.50, .46, .39], tex: ['sand-ripple', 'gravel'],
    leaf: pal('#667742', '#87924c', '#4c633b', '#56743a', '#9c9d50', '#6c783e'), petal: pal('#e8c14e', '#f1ece0', '#b59ad0', '#e39ab4', '#7f9bd8', '#e8a65a'),
    wild: [['daisy', 5], ['cornflower', 3], ['foxglove', 3], ['seedgrass', 4], ['fern', 2], ['clover', 4], ['poppy', 2]], drifts: 941, litter: 0 },
  forest: { cobble: [[.86, .90, .88], [.94, .92, .86], [.78, .86, .82], [.98, .93, .84]], warm: [.74, .70, .60], road: [.38, .34, .27], kerb: [.42, .39, .31], tex: ['forest-floor', 'forest-floor'],
    leaf: pal('#4f6a38', '#3f5a30', '#6d7f3c', '#5a7434', '#7f8a42'), petal: pal('#f1ece0', '#b59ad0', '#e8c14e', '#8fa6dc'),
    wild: [['fern', 9], ['mushroom', 3], ['foxglove', 3], ['bluebell', 5], ['seedgrass', 5], ['clover', 3]], drifts: 1277, litter: .62, fallen: pal('#a5642c', '#8a4a24', '#c08a3a', '#7a5a30') },
  mine: { cobble: [[.80, .86, .92], [.90, .92, .94], [.74, .80, .86], [.98, .93, .86]], warm: [.70, .69, .66], road: [.33, .32, .30], kerb: [.40, .39, .37], tex: ['scree', 'mine-floor'],
    leaf: pal('#5d6a44', '#6f7a4a', '#4d5a3c', '#7f8456'), petal: pal('#b07fb0', '#c79ac4', '#e8c14e', '#ece6da'),
    wild: [['heather', 7], ['seedgrass', 6], ['fern', 2], ['rocks', 6], ['daisy', 2]], drifts: 992, litter: 0 },
  snow: { cobble: [[.80, .88, .98], [.90, .95, 1], [.72, .80, .90], [.96, .96, .96]], warm: [.70, .73, .78], road: [.36, .38, .41], kerb: [.46, .48, .51], tex: ['snow-deep', 'snow-trampled'],
    leaf: pal('#7d8a5a', '#93955f', '#6a7a58', '#a39a6a'), petal: pal('#f4f4f6', '#a9b9e0', '#d9c7e6', '#e6d36a'),
    wild: [['snowheap', 9], ['drygrass', 6], ['berrytwig', 5], ['snowdrop', 4], ['rocks', 3]], drifts: 992, litter: 0 },
  coast: { cobble: [[1, 1, .98], [.94, .97, 1], [1, .97, .90], [.88, .92, .96]], warm: [.90, .87, .80], road: [.52, .50, .44], kerb: [.62, .60, .54], tex: ['sand-ripple', 'gravel'],
    leaf: pal('#7a8a4a', '#94a060', '#5d7444', '#a8ac70', '#6b8058'), petal: pal('#e58ab0', '#f4ede0', '#8d7fd0', '#f0c850', '#e8785a'),
    wild: [['thrift', 6], ['lavender', 4], ['beachgrass', 6], ['daisy', 3], ['agave', 2], ['poppy', 2]], drifts: 1008, litter: 0 },
  lake: { cobble: [[.84, .94, .98], [.92, .98, .98], [.76, .88, .92], [.98, .97, .92]], warm: [.74, .77, .74], road: [.38, .41, .38], kerb: [.47, .50, .47], tex: ['sand-ripple', 'gravel'],
    leaf: pal('#5a7a44', '#74904e', '#44643e', '#6a8a5a', '#8c9c58'), petal: pal('#7f8fe0', '#f1ece8', '#c08ad0', '#f0d060', '#e8a0b8'),
    wild: [['iris', 6], ['daisy', 4], ['fern', 3], ['seedgrass', 4], ['cornflower', 3], ['clover', 3]], drifts: 992, litter: 0 },
  steppe: { cobble: [[1, .92, .76], [.96, .86, .68], [1, .96, .84], [.90, .82, .70]], warm: [.92, .82, .66], road: [.50, .42, .29], kerb: [.60, .51, .36], tex: ['grass-dry', 'sand-coarse'],
    leaf: pal('#a39a4c', '#8d9048', '#b8a458', '#7a8242', '#c2b068'), petal: pal('#d9462e', '#f0b838', '#e8e0c8', '#8a72c4', '#e0803a'),
    wild: [['goldgrass', 9], ['poppy', 5], ['lavender', 4], ['agave', 3], ['rocks', 2], ['daisy', 2]], drifts: 1142, litter: 0 },
  river: { cobble: [[.98, .88, .76], [.90, .82, .72], [1, .93, .80], [.84, .80, .74]], warm: [.82, .72, .58], road: [.42, .33, .23], kerb: [.52, .42, .30], tex: ['grass-dry', 'sand-coarse'],
    leaf: pal('#7c8a3c', '#94983e', '#5f7a38', '#a8a24a', '#6c8a44'), petal: pal('#e2583a', '#f0b040', '#f4e6c8', '#d0609a', '#e88848'),
    wild: [['goldgrass', 5], ['fern', 4], ['marigold', 5], ['iris', 3], ['poppy', 3], ['seedgrass', 3]], drifts: 1109, litter: .3, fallen: pal('#c05a2c', '#d08a3a', '#a04028', '#8a6a34') },
};
const OF = { brookmere: 'talchor', willowshore: 'talchor', lakenhold: 'talchor', thornwatch: 'forest', deepcairn: 'mine', northgate: 'snow', nulasa: 'snow', haven: 'coast', nirasa: 'lake', nolasa: 'steppe', palasa: 'river', vinehollow: 'river', talmir: 'talchor', logham: 'forest', raftham: 'talchor' };

// how a realm lays its main streets (docs/ART-MASTER-REALMS-TH.md, column "พื้น"). Towns left out keep set field cobbles, Talchor's own way.
// lay: ashlar = big sawn slabs in courses · boards = a boardwalk, planks across · setts = small squared stones in rows across, a gutter line each side ·
//      brickearth = packed earth between brick edges, a brick band now and then · pebbles = round river stones, a flat stone track for wheels
// rgb / tone: colours of the pieces · look: what changes in the town's look (road = under the pieces, kerb)
const WOOD = [[.62, .43, .27], [.70, .50, .32], [.55, .39, .26], [.66, .49, .34], [.58, .45, .34]], BRICK = [[.86, .50, .30], [.94, .60, .38], [.78, .43, .27], [.98, .68, .44]];
const STREET = {
  nulasa: { lay: 'ashlar', rgb: [[.70, .84, 1], [.80, .90, 1.04], [.60, .72, .90], [.76, .82, .92]], tone: [.52, .74] },
  haven: { lay: 'setts', rgb: [[1, .97, .90], [.94, .95, .96], [.86, .90, .95], [1, .93, .80]], tone: [.54, .80], line: [[.50, .56, .64], [.44, .50, .58]] },
  nirasa: { lay: 'boards', rgb: WOOD, tone: [.72, 1.02], look: { road: [.13, .10, .08], kerb: [.42, .30, .20] } },
  nolasa: { lay: 'brickearth', rgb: BRICK, tone: [.62, .88], look: { kerb: [.62, .36, .22] } },
  palasa: { lay: 'pebbles', rgb: [[.92, .86, .78], [.74, .72, .70], [1, .92, .78], [.80, .66, .56], [.62, .62, .62]], tone: [.56, .86], flat: [[.80, .72, .62], [.88, .80, .70]] },
  vinehollow: { lay: 'pebbles', rgb: [[.80, .70, .60], [.66, .62, .56], [.88, .78, .64], [.72, .56, .46]], tone: [.50, .78], flat: [[.70, .60, .50], [.78, .68, .56]] },
};

/** the look of a drawn town, or null for Fernvale (it keeps exactly the ground the user approved) · ?ground=0 = as before, for comparing only */
export function realmLook(L) {
  if (!L?.scape || !L.town || typeof location !== 'undefined' && new URLSearchParams(location.search).get('ground') === '0') return null;
  const town = L.town.split('~')[0], id = OF[town], k = LOOKS[id], way = STREET[town]; return k ? { id, land: L.ground, ...k, ...(way && new URLSearchParams(typeof location === 'undefined' ? '' : location.search).get('streets') !== '0' && { street: way, ...way.look }) } : null;
}

// ---- a snow town's gardens in winter: the plan keeps its places, the green pieces change to the same piece under snow (tools/buildings/fernvale-r18d/builders/props_r20.py, WINTER)
const WINTER = { 'garden-crop-cabbage': 'garden-crop-cabbage-4', 'garden-crop-herb': 'garden-crop-herb-4', 'mira-flower-bush': 'hero-bush', 'mira-lupins': 'hero-bush', 'garden-crop': 'garden-crop-potato-4',
  ...Object.fromEntries(['garden-stone-planter', 'garden-raised-vegetable-bed', 'kit-garden-bed', 'hero-bush', 'mira-planter', 'garden-flower-box', 'hero-flower-pot', 'garden-flower-bed', 'kit-flower-bed'].map(n => [n, n])) };
/** changes the models of a baked plan in place; call it before the models are loaded */
export function winterPlan(L) {
  if (realmLook(L)?.land !== 'snow') return;
  for (const o of L.props) { const m = o.model || ''; if (m.startsWith('plant-hedge')) { if (!m.includes('snow')) o.model = m.replace('hedge', 'hedge-snow'); continue }
    const to = WINTER[m] || WINTER[m.replace(/-\d$/, '')] || (m.startsWith('garden-crop-') && WINTER['garden-crop']); if (to) o.model = to + '-snow' }
}

// ---- the ground's shader: `gA` and `gB` are the look's two pictures, `lots2` tells sand (r), shingle (g), mulch (b) and laid yards (a) as distances in metres
export const groundShader = look => ({
  head: 'uniform sampler2D gA,gB,lots2;',
  // yards of gravel and earth: finer and coarser stuff in patches, darker where it stays damp
  yard: c => `{float y1=nn(wp*.29+21.)*.72+nn(wp*1.1+6.)*.28,y2=nn(wp*.43+63.)*.7+nn(wp*1.6)*.3;
   ${c}=mix(${c},texture2D(gB,wp/2.7).rgb*${look.land === 'snow' ? 'vec3(.80,.78,.74)' : 'vec3(.92,.88,.80)'},smoothstep(.44,.62,y1)*.80);
   ${look.land === 'snow' ? '' : `${c}=mix(${c},texture2D(${look.land === 'rock' ? 'gA,q/2.9' : 'g4,wp/2.6'}).rgb*vec3(.98,.93,.82),smoothstep(.54,.70,y2)*.75);`}
   ${c}*=mix(.74,1.08,smoothstep(.22,.52,nn(wp*.37+88.)));}`,
  body: `
  {vec4 E=texture2D(lots2,wp/maskSpan+.5)*2.55-1.6;float wob=(med-.5)*.42+(fine-.5)*.16,hue=orig.g/max(orig.r,.004);
   vec3 tA=texture2D(gA,q/${{ snow: '4.6', dry: '2.3', rock: '2.9' }[look.land] || '3.2'}).rgb,tB=texture2D(gB,wp/2.7).rgb;
   ${look.land === 'snow' ? `// snow: deep and bluish in the hollows, trodden where people walk, thin with old grass showing in places
   float sn=smoothstep(.40,.60,orig.g)*smoothstep(-.02,.02,orig.b-orig.r+.03);sn=max(max(sn,isGrass),1.-smoothstep(.50,.93,E.b+wob*.4));float drift=nn(wp*.31+4.)*.65+nn(wp*.93)*.35,used=smoothstep(.95,.1,E.b+wob);
   vec3 deep=tA*mix(vec3(.40,.49,.68),vec3(.80,.81,.83),smoothstep(.20,.68,drift)),trod=tB*vec3(.98,.95,.90)*mix(.80,1.08,grit);
   vec3 field=mix(deep,trod,max(used*.8,smoothstep(.60,.78,nn(wp*.47+11.))*.7));
   float bare=smoothstep(.64,.80,nn(wp*.39+19.)+(fine-.5)*.24);vec3 old=mix(texture2D(g4,wp/2.5).rgb,dt,.4)*vec3(.95,.88,.74);
   field=mix(field,old,bare*.72);
   result=mix(result,field*clamp(baseLum/.72,.55,1.),sn);` : ''}
   ${look.land === 'dry' ? `// steppe and river land: gold and green grass in broad drifts, sandy soil where it is worn through
   float dry=smoothstep(.76,.86,hue)*smoothstep(.06,.14,orig.g-orig.b)*(1.-isGrass);
   vec3 gold=mix(tA*vec3(1.22,1.16,.98),gr*vec3(1.16,1.04,.80),smoothstep(${look.id === 'river' ? '.24,.62' : '.44,.80'},broad*.7+med*.3));
   gold=mix(gold,tB*vec3(.86,.80,.70),smoothstep(.62,.82,nn(wp*.52+31.)+(fine-.5)*.3)*.75);
   result=mix(result,gold*mix(.80,1.12,broad)*clamp(baseLum/.27,.55,1.12),dry);
   result=mix(result,result*vec3(1.10,1.02,.82),isGrass*.7);` : ''}
   ${look.land === 'rock' ? `// mine ground: broken rock and grit, moss and thin grass between
   float stony=smoothstep(.95,1.05,hue)*(1.-smoothstep(1.40,1.75,hue));
   vec3 rocky=mix(tB*vec3(1.05,1.02,.95),tA*1.15,smoothstep(.42,.66,nn(wp*.36+3.)+(fine-.5)*.2));
   rocky=mix(rocky,gr*vec3(.94,.96,.80),smoothstep(.50,.74,broad*.55+med*.45)*.85);
   result=mix(result,rocky*mix(.84,1.12,med)*clamp(baseLum/.20,.55,1.15),stony);` : ''}
   ${look.litter && look.land !== 'dry' ? `// a forest floor: leaves and needles gather in drifts on the grass
   result=mix(result,tA*vec3(.86,.80,.66)*mix(.72,1.12,broad),isGrass*smoothstep(${(.86 - look.litter * .55).toFixed(2)},${(1.02 - look.litter * .45).toFixed(2)},nn(wp*.44+8.)*.7+fine*.3));` : ''}
   ${look.land === 'grass' ? `// a lawn is never one green: sunny, dry and lush spots, clover, worn soil here and there
   {float a1=nn(wp*.35+40.),b1=nn(wp*1.35+13.),w1=smoothstep(.72,.88,nn(wp*.62+61.)*.8+fine*.2);vec3 lawn=result*mix(vec3(.74,.84,.72),vec3(1.34,1.20,.80),smoothstep(.25,.75,a1*.65+b1*.35))*mix(.86,1.14,fine);
    lawn=mix(lawn,mix(dt,texture2D(g4,wp/1.9).rgb,.5)*vec3(.98,.90,.68),w1*.62);result=mix(result,lawn,isGrass);}` : ''}
   ${look.land === 'grass' && look.id !== 'forest' ? `
   {vec3 sand=tA*vec3(.86,.84,.80)*mix(.80,1.08,broad)*mix(.92,1.08,grit);sand=mix(sand,texture2D(g4,q/2.6).rgb,smoothstep(.66,.84,nn(wp*.6+5.))*.6);
    result=mix(result,sand*clamp(baseLum/.55,.5,1.05),1.-smoothstep(-.22,.24,E.r+wob));
    vec3 beach=tB*mix(vec3(.94,.98,1.04),vec3(1.28,1.20,1.05),med)*mix(.8,1.2,grit);
    result=mix(result,beach*clamp(baseLum/.45,.5,1.05),1.-smoothstep(-.20,.16,E.g+wob*.7));}` : ''}
   ${look.id === 'forest' ? 'result=mix(result,tA*vec3(.80,.72,.60)*mix(.7,1.1,med),1.-smoothstep(-.24,.22,E.b+wob));' : ''}
   // under the set stones of a yard: earth and moss in the joints
   vec3 joint=mix(dt*vec3(${look.road.map(v => (v * 1.7).toFixed(2))}),gr*.62,smoothstep(.52,.78,med)*${look.land === 'snow' ? '.15' : '.6'});
   result=mix(result,joint,1.-smoothstep(-.06,.05,E.a));}
  ` });

const LOOSE2 = { sand: 0, shingle: 1, mulch: 2 };
// yards laid with real stones: [length, depth, how much a stone's size may differ, colours, light]
const YARD = { slate: [.86, .58, .42, [[.78, .88, 1], [.88, .94, 1], [.70, .80, .92], [.92, .94, .94]], [.54, .78]],
  sandstone: [1.02, .72, .38, [[1, .84, .58], [1, .90, .68], [.94, .76, .50], [.98, .88, .72]], [.74, .98]],
  terracotta: [.56, .56, 0, [[.98, .50, .30], [.88, .43, .26], [1, .58, .36], [.80, .40, .27]], [.66, .94]],
  whitetile: [.66, .66, 0, [[1, .98, .92], [.96, .95, .92], [1, .95, .85], [.90, .92, .94]], [.88, 1]],
  glaze: [.52, .52, 0, [[.62, .80, .98], [.95, .98, 1], [.52, .72, .88]], [.72, .95]],
  brick: [.50, .27, 0, [[.92, .52, .34], [.80, .43, .29], [.98, .62, .42], [.72, .40, .30]], [.60, .86]] };

// ---- a town's open yards of gravel and earth: nobody lays those along a string. The edge wanders in and out, the corners are worn round, and islands of
// the land's own ground show through. courtDist: metres to the edge (< 0 = on the yard); the picture (scene.js), the shader's mask, the pebbles (r18.js) and the plants all ask it
export const isWorn = f => !!f.soft || f.mood === 'court' && (f.surf === 'gravel' || f.surf === 'earth');   // soft: any other yard or field, with the outline soft-edges.js gave it
export function courtDist(f, x, z) {
  if (f.soft) return f.soft(x, z);
  const dx = x - f.c[0], dz = z - f.c[1], r = Math.min(3.2, Math.min(...f.h) * .55), a = Math.abs(dx * f.ax[0][0] + dz * f.ax[0][1]) - f.h[0] + r, b = Math.abs(dx * f.ax[1][0] + dz * f.ax[1][1]) - f.h[1] + r;
  const box = Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r; if (box > 2.4) return box;
  const edge = box - .35 - (nnoise(x * .17 + 31, z * .17) - .5) * 3.4 - (nnoise(x * .62, z * .62 + 17) - .5) * 1.3;
  return Math.max(edge, (nnoise(x * .24 + 57, z * .24 + 9) * .78 + nnoise(x * .8, z * .8 + 41) * .22 - .70) * 7);
}

const strips = L => L.paths.filter(p => YARD[p.mat] || LOOSE2[p.mat] !== undefined).flatMap(p => p.pts.slice(1).map((b, i) => { const a = p.pts[i], n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = [(b[0] - a[0]) / n, (b[1] - a[1]) / n];
  return { c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], h: [n / 2 + .08, p.w / 2], ax: [t, [-t[1], t[0]]], surf: p.mat, path: true } })).filter(o => o.h[0] > .15);
const yards = L => [...L.lots.flatMap(f => [f, ...(f.apron ? [{ ...f.apron, ax: f.ax, apron: null, over: true }] : [])]), ...strips(L)];

/** box(ch, f) writes a rectangle's distance into the second mask */
export function lotMasks(L, box) {
  for (const f of yards(L)) { if (LOOSE2[f.surf] !== undefined) box(LOOSE2[f.surf], f); if (YARD[f.surf] && (f.surf !== 'brick' || f.over || f.path)) box(3, f) }
}

const inSquare = (L, x, z, g) => !!L.square && Math.hypot(x - L.square.c[0], z - L.square.c[1]) < L.square.r + g;
const inBox = (f, x, z, g = 0) => { const dx = x - f.c[0], dz = z - f.c[1]; return Math.abs(dx * f.ax[0][0] + dz * f.ax[0][1]) < f.h[0] + g && Math.abs(dx * f.ax[1][0] + dz * f.ax[1][1]) < f.h[1] + g };
/** a quick "which of these rectangles is this spot in" */
function finder(list, g = 0) {
  const cells = new Map(), K = (i, j) => i * 1000 + j;
  for (const f of list) { const ex = Math.abs(f.ax[0][0]) * f.h[0] + Math.abs(f.ax[1][0]) * f.h[1] + g + (isWorn(f) ? 2.4 : 0), ez = Math.abs(f.ax[0][1]) * f.h[0] + Math.abs(f.ax[1][1]) * f.h[1] + g + (isWorn(f) ? 2.4 : 0);
    for (let i = Math.floor((f.c[0] - ex) / 4); i <= Math.floor((f.c[0] + ex) / 4); i++) for (let j = Math.floor((f.c[1] - ez) / 4); j <= Math.floor((f.c[1] + ez) / 4); j++) (cells.get(K(i, j)) || cells.set(K(i, j), []).get(K(i, j))).push(f) }
  return (x, z) => { const l = cells.get(K(Math.floor(x / 4), Math.floor(z / 4))); let hit = null; if (l) for (const f of l) if (isWorn(f) ? courtDist(f, x, z) < g : inBox(f, x, z, g)) hit = f; return hit };
}

/** lays the main streets piece by piece, following their bends; gives back which spots are laid, so that r18.js sets no cobbles there */
export function layStreets({ L, look, blockers, pavingStone, rnd }) {
  const way = look?.street; if (!way) return null;
  const rand = (a, b) => a + (b - a) * rnd(), SQ = L.square, streets = L.roads.filter(r => r.type === 'cobble').sort((a, b) => b.w - a.w), cells = new Map(), K = (i, j) => i * 1000 + j;
  streets.forEach((r, n) => { for (let i = 1; i < r.pts.length; i++) { const a = r.pts[i - 1], b = r.pts[i], w = r.w / 2, s = [a, b, w, n];
    for (let x = Math.floor((Math.min(a[0], b[0]) - w) / 4); x <= Math.floor((Math.max(a[0], b[0]) + w) / 4); x++) for (let z = Math.floor((Math.min(a[1], b[1]) - w) / 4); z <= Math.floor((Math.max(a[1], b[1]) + w) / 4); z++) (cells.get(K(x, z)) || cells.set(K(x, z), []).get(K(x, z))).push(s) } });
  // the first street that has this spot, at least g inside its edge (−1: none); the wider street runs through, the other one ends at it
  const owner = (x, z, g = 0) => { let o = -1; for (const [a, b, w, n] of cells.get(K(Math.floor(x / 4), Math.floor(z / 4))) || []) { if (o >= 0 && n >= o) continue;
    const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); if (Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) < w - g) o = n } return o };
  const square = (x, z) => !!SQ && (Math.hypot(x - SQ.c[0], z - SQ.c[1]) < SQ.r + .1 || SQ.h && Math.abs(x - SQ.c[0]) < SQ.h[0] && Math.abs(z - SQ.c[1]) < SQ.h[1]);
  streets.forEach((r, n) => {
    const at = [0]; for (let i = 1; i < r.pts.length; i++) at.push(at[i - 1] + Math.hypot(r.pts[i][0] - r.pts[i - 1][0], r.pts[i][1] - r.pts[i - 1][1]));
    const len = at[at.length - 1], W = r.w / 2, dir = i => { const a = r.pts[Math.max(0, i - 1)], b = r.pts[Math.min(r.pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l] }, D = r.pts.map((_, i) => dir(i));
    let k = 0; const P = (s, q) => { while (k < at.length - 2 && at[k + 1] < s) k++; while (k > 0 && at[k] > s) k--; const t = (s - at[k]) / (at[k + 1] - at[k] || 1), a = r.pts[k], b = r.pts[k + 1], u = D[k], v = D[k + 1], dx = u[0] + (v[0] - u[0]) * t, dz = u[1] + (v[1] - u[1]) * t, l = Math.hypot(dx, dz) || 1; return [a[0] + (b[0] - a[0]) * t - dz / l * q, a[1] + (b[1] - a[1]) * t + dx / l * q, dx / l, dz / l] };
    /** one piece from s0 to s1 along the street and q0 to q1 across it */
    const put = (s0, s1, q0, q1, rgb, o = {}) => {
      const c = P((s0 + s1) / 2, (q0 + q1) / 2); if (square(c[0], c[1]) || blockers.hit(c[0], c[1], .03)) return;
      const g = o.gap ?? .014, j = o.jit ?? .012, e = () => rand(-j, j), pol = [[s0 + g, q0 + g], [s1 - g, q0 + g], [s1 - g, q1 - g], [s0 + g, q1 - g]].map(([s, q]) => P(s + e(), q + e()));
      if (pol.some(p => { const w = owner(p[0], p[1], .06); return w >= 0 && w < n })) return;
      pavingStone(c[0], c[1], pol, { rgb, tone: o.tone || way.tone, warm: o.warm || [1, 1, 1], ...o.set });
    };
    const across = (size, vary, fn) => { const m = Math.max(1, Math.round(2 * W / size)), cut = [-W]; for (let i = 1; i < m; i++) cut.push(-W + (i + rand(-vary, vary)) * 2 * W / m); cut.push(W); for (let i = 0; i < m; i++) fn(cut[i], cut[i + 1], i, m) };
    if (way.lay === 'ashlar') across(.86, .10, (a, b, i) => { let s = -rand(0, .9); while (s < len) { const l = rand(.85, 1.65); put(Math.max(0, s), Math.min(len, s + l), a, b, way.rgb, { gap: .02 }); s += l } });
    if (way.lay === 'setts') {
      const G = .30; for (const e of [-1, 1]) for (let s = 0; s < len; s += .46) put(s, Math.min(len, s + .46), e > 0 ? W - G : -W, e > 0 ? W : -W + G, way.line);
      for (let s = 0, row = 0; s < len; row++) { const d = rand(.30, .36); let q = -W + G - (row % 2 ? .22 : 0); while (q < W - G - .08) { const w = rand(.40, .52), a = Math.max(-W + G, q), b = Math.min(W - G, q + w); if (b - a > .14) put(s, Math.min(len, s + d), a, b, way.rgb); q += w } s += d }
    }
    if (way.lay === 'boards') for (let s = 0, row = 0; s < len; row++) {   // planks over the whole width, two lengths to a row, their joint in turn left and right of the middle
      const d = rand(.27, .35), m = (row % 4 < 2 ? -1 : 1) * W * .24 + rand(-.02, .02), c = P(s, 0), set = { cell: 'wood', along: [-c[3], c[2]], trim: .035 }; for (const [a, b] of [[-W - rand(0, .07), m], [m, W + rand(0, .07)]]) put(s, Math.min(len, s + d), a, b, way.rgb, { gap: .016, jit: .006, set }); s += d }
    if (way.lay === 'brickearth') {
      for (const e of [-1, 1]) { for (let s = 0; s < len; s += .19) put(s, Math.min(len, s + .19), e > 0 ? W - .40 : -W, e > 0 ? W : -W + .40, way.rgb, { gap: .010, jit: .006 }); for (let s = 0; s < len; s += .40) put(s, Math.min(len, s + .40), e > 0 ? W - .60 : -W + .41, e > 0 ? W - .41 : -W + .60, way.rgb, { gap: .010, jit: .006 }) }
      for (let s = 3; s < len - 1; s += 5.2) for (let row = 0; row < 3; row++) for (let q = -W + .62 - (row % 2 ? .20 : 0); q < W - .62; q += .40) { const a = Math.max(q, -W + .62), b = Math.min(q + .40, W - .62); if (b - a > .13 && rnd() > .06) put(s + row * .20, s + row * .20 + .20, a, b, way.rgb, { gap: .010, jit: .008 }) }
    }
    if (way.lay === 'pebbles') {
      const T = Math.min(W * .5, .86), F = .27, free = q => Math.abs(Math.abs(q) - T) > F;   // two lines of flat stones where the wheels run
      for (const e of [-1, 1]) for (let s = -rand(0, .5); s < len;) { const l = rand(.55, .95); put(Math.max(0, s), Math.min(len, s + l), e * T - F, e * T + F, way.flat, { gap: .02 }); s += l }
      for (const [a, b] of [[-W, -T - F], [-T + F, T - F], [T + F, W]]) { const m = Math.max(1, Math.round((b - a) / .33)), w = (b - a) / m; for (let i = 0; i < m; i++) for (let s = (i % 2) * .16; s < len;) { const l = rand(.28, .42); put(s, Math.min(len, s + l), a + i * w, a + (i + 1) * w, way.rgb, { gap: .012, jit: .03, set: { trim: .29, dome: .022 } }); s += l } }
    }
  });
  return (x, z) => owner(x, z, 0) >= 0 && !square(x, z);
}

export function layYards({ L, look, blockers, roadDist, pavingStone, rnd, choose }) {
  const rand = (a, b) => a + (b - a) * rnd(), all = yards(L), at = finder(all), dug = finder([...(L.plots || []), ...(L.beds || []), ...(L.fields || [])], .02);
  let n = 0;
  for (const f of all) {
    const Y = YARD[f.surf]; if (!Y || f.surf === 'brick' && !f.over && !f.path) continue;   // brick yards were laid already (r18.js)
    const [sw, sd, vary, rgb, tone] = Y, [a, b] = f.h, [u, v] = f.ax, W = (p, q) => [f.c[0] + u[0] * p + v[0] * q, f.c[1] + u[1] * p + v[1] * q];
    const rows = Math.max(1, Math.round(2 * b / sd)), d = 2 * b / rows, one = { rgb, tone, warm: [1, 1, 1] };
    for (let r = 0; r < rows; r++) {
      const q = -b + (r + .5) * d; let p = -a - (vary || f.surf === 'brick' ? (r % 2) * sw * .5 : 0);
      while (p < a) {
        const w = sw * (1 + (rnd() - .5) * 2 * vary), p0 = Math.max(p, -a), p1 = Math.min(p + w, a); p += w;
        if (p1 - p0 < .16) continue;
        const [x, z] = W((p0 + p1) / 2, q), own = at(x, z); if (own !== f) continue;   // an apron or a path lies over the yard
        if (roadDist(x, z) < .12 || inSquare(L, x, z, .2) || blockers.hit(x, z, .02) || dug(x, z)) continue;
        if (rnd() < .012) continue;   // here and there one is missing
        const g = .012, k = vary ? .02 : .008, P = (i, j) => W(i + rand(-k, k), j + rand(-k, k));
        const pol = [P(p0 + g, q - d / 2 + g), P(p1 - g, q - d / 2 + g), P(p1 - g, q + d / 2 - g), P(p0 + g, q + d / 2 - g)];
        pavingStone(x, z, pol, f.surf === 'whitetile' && rnd() < .05 ? { rgb: [[.42, .60, .82]], tone: [.8, .95], warm: [1, 1, 1] } : one); n++;
      }
    }
  }
  return n;
}

/** what grows and lies about, in drifts of one or two kinds: thick in the middle, thin at the rim, most of them along houses, fences, trees and water */
export function plantWild({ THREE, S, L, look, garden, only, blockers, roadDist, inField, rnd, choose, leaf, tuft, rosette, bloom, mossClump, tri, flower, pebbles, bushes, low, zone }) {
  const rand = (a, b) => a + (b - a) * rnd(), H = L.half - 1, kinds = [...look.wild, ...(garden?.more || [])].flatMap(([k, n]) => Array(n).fill(k)), snow = [];   // garden: the modelled plants (flora3d.js) · only: nothing but the drifts (Fernvale)
  const all = yards(L), at = finder(all), beds = finder(L.beds || [], .1), plots = finder(L.plots || [], .1), wet = blockers.wet || (() => -9);
  const GREEN = new Set(['lawn', 'meadow', 'dry', 'snow']), paths = L.paths.flatMap(p => p.pts.slice(1).map((b, i) => [p.pts[i], b, p.w / 2 + .22]));
  const onPath = (x, z) => paths.some(([a, b, w]) => { if (Math.min(a[0], b[0]) - w > x || Math.max(a[0], b[0]) + w < x || Math.min(a[1], b[1]) - w > z || Math.max(a[1], b[1]) + w < z) return false; const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) < w });
  const lanes = L.roads.flatMap(r => r.type === 'cobble' ? [] : r.pts.slice(1).filter((_, i) => i % 4 === 0).map(p => [p[0], p[1], r.w / 2 + .35]));
  // may something stand here, and on what
  const soil = (x, z, room = .1) => { if (Math.abs(x) > H || Math.abs(z) > H || roadDist(x, z) < .22 || inSquare(L, x, z, .3) || blockers.hit(x, z, room) || inField(x, z, .3) || beds(x, z) || plots(x, z) || wet(x, z) > -.7 || lanes.some(l => Math.abs(l[0] - x) < l[2] && Math.hypot(l[0] - x, l[1] - z) < l[2])) return null;
    const f = at(x, z), s = f ? f.surf : 'wild'; return onPath(x, z) ? null : s };
  const L1 = look.leaf, dim = (c, k) => c.map(v => Math.min(1, v * k));

  // ---- the plants: each a few dozen triangles, drawn with r18.js' leaf and flower
  const stalk = (x, z, h, bend, a, col, w = .02) => { leaf(x, .01, z, a, h, w, bend, undefined, col); return [x + Math.cos(a) * bend, h, z + Math.sin(a) * bend] };
  const spike = (x, z, h, cols, r = .036, green = L1[2]) => { const a = rand(0, 6.28), b = rand(.02, .07), [tx, , tz] = stalk(x, z, h, b, a, green); for (let k = 0; k < 7; k++) { const t = .42 + k * .092, y = h * t, q = r * (1.25 - t * .75), px = x + (tx - x) * t * t, pz = z + (tz - z) * t * t, c = dim(choose(cols), .85 + k * .05), g = k * 2.1;
    for (let s = 0; s < 3; s++) { const m = g + s * 2.094, n = m + 1.5; flower([px, y + q * 1.1, pz], [px + Math.cos(m) * q, y - q * .3, pz + Math.sin(m) * q], [px + Math.cos(n) * q, y - q * .3, pz + Math.sin(n) * q], c) } } };
  const grass = (x, z, h, cols, n = 9, seed = null) => { for (let k = 0; k < n; k++) { const a = rand(0, 6.28), l = h * rand(.6, 1.1), b = l * rand(.2, .55), X = x + rand(-.09, .09), Z = z + rand(-.09, .09), c = choose(cols); leaf(X, .01, Z, a, l, rand(.018, .034), b, undefined, c);
    if (seed && k % 3 === 0) { const px = X + Math.cos(a) * b, pz = Z + Math.sin(a) * b; leaf(px, l * .93, pz, a, l * .2, .032, l * .1, undefined, choose(seed)) } } };
  const daisies = (x, z, col, s = 1) => { tuft(x, z, rand(.8, 1.3)); for (let k = 0; k < 3; k++) bloom(x + rand(-.13, .13), z + rand(-.13, .13), rand(1, 1.5) * s, col) };
  const heap = (x, z, r, h) => roadDist(x, z) > .1 && /^(snow|wild)$/.test(at(x, z)?.surf || 'wild') && snow.push([x, z, r, h, rand(0, 6.28)]);
  const straw = pal('#c9b26a', '#b59a54', '#d8c684'), P = look.petal;
  const PLANT = {
    daisy: (x, z, c) => daisies(x, z, c), clover: (x, z, c) => { rosette(x, z, rand(.8, 1.3)); if (rnd() < .5) mossClump(x, z, rand(.8, 1.3)); if (rnd() < .4) bloom(x, z, .9, c) },
    cornflower: (x, z) => daisies(x, z, hex(rnd() < .8 ? '#6d86d8' : '#9a86d8'), 1.05), poppy: (x, z) => { grass(x, z, .24, L1, 4); for (let k = 0; k < 2; k++) bloom(x + rand(-.14, .14), z + rand(-.14, .14), rand(1.5, 2.1), hex(rnd() < .8 ? '#d63c26' : '#ea6a34')) },
    marigold: (x, z) => { rosette(x, z, 1.3); for (let k = 0; k < 3; k++) bloom(x + rand(-.13, .13), z + rand(-.13, .13), rand(1.3, 1.8), hex(rnd() < .6 ? '#ee9a26' : '#e2682a')) },
    foxglove: (x, z, c) => { rosette(x, z, 1.4); spike(x, z, rand(.5, .85), [c, dim(c, .8)], .055) }, bluebell: (x, z) => { grass(x, z, .16, L1, 4); for (let k = 0; k < 2; k++) spike(x + rand(-.1, .1), z + rand(-.1, .1), rand(.22, .36), pal('#6a72c8', '#8a86dc'), .03) },
    lavender: (x, z) => { for (let k = 0; k < 7; k++) spike(x + rand(-.17, .17), z + rand(-.17, .17), rand(.3, .48), pal('#8a72c4', '#a088d8', '#7460b0'), .026, hex('#8a9a70')) },
    iris: (x, z, c) => { grass(x, z, .42, L1, 6); const h = rand(.4, .58), a = rand(0, 6.28), [px, , pz] = stalk(x, z, h, .05, a, L1[2]); for (let k = 0; k < 6; k++) { const g = a + k * 1.047, up = k % 2 ? .10 : -.05, r = .085, col = dim(k % 2 ? c : hex('#6f78d6'), k % 2 ? 1 : .9); flower([px, h, pz], [px + Math.cos(g - .5) * r, h + up, pz + Math.sin(g - .5) * r], [px + Math.cos(g + .5) * r, h + up, pz + Math.sin(g + .5) * r], col) } },
    thrift: (x, z) => { mossClump(x, z, 1.5); rosette(x, z, .9); for (let k = 0; k < 5; k++) bloom(x + rand(-.15, .15), z + rand(-.15, .15), rand(.8, 1.1), hex(rnd() < .75 ? '#e07fae' : '#f0b4cc')) },
    heather: (x, z) => { for (let k = 0; k < 11; k++) { const a = rand(0, 6.28), r = rand(0, .2), X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r; if (k < 5) leaf(X, .01, Z, a, rand(.12, .2), .05, .05, undefined, choose(L1)); spike(X, Z, rand(.16, .28), pal('#a86aa6', '#c48ac0', '#8e5a92'), .028, L1[2]) } },
    seedgrass: (x, z) => grass(x, z, rand(.3, .5), L1, 9, straw), goldgrass: (x, z) => grass(x, z, rand(.32, .62), [...straw, L1[0], L1[2]], 11, straw), drygrass: (x, z) => grass(x, z, rand(.22, .42), [...straw, ...L1], 8, straw),
    beachgrass: (x, z) => grass(x, z, rand(.34, .6), pal('#a8ac70', '#8f9c60', '#c4bd84'), 11, straw),
    agave: (x, z) => { const s = rand(.7, 1.15); for (let k = 0; k < 13; k++) { const a = k * 2.4, up = .12 + k * .021; leaf(x, .015, z, a, up * s, .1 * s, (.36 - k * .016) * s, undefined, dim(hex('#7f9a80'), .8 + k * .03)) } },
    fern: (x, z) => { const n = 6, t = rand(0, 6.28), s = rand(.9, 1.6), c = dim(choose(L1), 1.15); for (let k = 0; k < n; k++) { const a = t + k * 6.283 / n + rand(-.2, .2), l = .42 * s, h = .24 * s, cx = Math.cos(a), sz = Math.sin(a);
      for (let i = 1; i < 6; i++) { const f = i / 6, X = x + cx * l * f, Z = z + sz * l * f, Y = .02 + h * Math.sin(f * 2.5), w = .13 * s * (1.12 - f); for (const e of [-1, 1]) { const A = a + e * 1.15; tri([X - cx * .028 * s, Y, Z - sz * .028 * s], [X + cx * .034 * s, Y, Z + sz * .034 * s], [X + Math.cos(A) * w, Y - .02, Z + Math.sin(A) * w], [dim(c, .85), c, dim(c, 1.2)]) } } } },
    mushroom: (x, z) => { const red = rnd() < .35, cap = hex(red ? '#b83a26' : choose(['#b08a58', '#9a6e44', '#c8a878'])); mossClump(x, z, 1.2); for (let m = 0; m < 4; m++) { const X = x + rand(-.15, .15), Z = z + rand(-.15, .15), h = rand(.05, .13), r = h * rand(.55, .85), n = 6; for (let k = 0; k < n; k++) { const a = k * 6.283 / n, b = a + 6.283 / n, p = (g, q, y) => [X + Math.cos(g) * q, y, Z + Math.sin(g) * q]; tri(p(b, .014, 0), p(a, .014, 0), p(a, .012, h), hex('#e6dcc6')); tri(p(b, r, h * .92), p(a, r, h * .92), [X, h + r * .62, Z], [dim(cap, .85), dim(cap, .85), dim(cap, 1.15)]); tri(p(a, r, h * .92), p(b, r, h * .92), [X, h * .8, Z], hex('#c9b898')) } } },
    rocks: (x, z) => { const big = rand(.13, .32); pebbles.push([x, z, big, rand(.7, 1.2), 1]); for (let k = 0; k < 4; k++) pebbles.push([x + rand(-.4, .4), z + rand(-.4, .4), big * rand(.2, .55), rand(.7, 1.2), 1]); if (look.land !== 'snow') { mossClump(x + big, z, 1.2); tuft(x - big, z + .1, 1.4) } else heap(x, z + big * .6, big * 1.5, big * .5) },
    berrytwig: (x, z) => { const wood = hex('#5a4030'); for (let k = 0; k < 6; k++) { const a = rand(0, 6.28), h = rand(.3, .55), b = rand(.08, .24), [px, , pz] = stalk(x, z, h, b, a, wood, .022); for (let i = 0; i < 4; i++) { const t = rand(.45, 1), r = .022, X = x + (px - x) * t * t + rand(-.03, .03), Z = z + (pz - z) * t * t + rand(-.03, .03), Y = h * t; for (let s = 0; s < 3; s++) { const g = s * 2.094; flower([X, Y + r * 1.4, Z], [X + Math.cos(g) * r, Y, Z + Math.sin(g) * r], [X + Math.cos(g + 2.1) * r, Y, Z + Math.sin(g + 2.1) * r], hex('#c42a22')) } } } heap(x, z, rand(.2, .32), .07) },
    snowdrop: (x, z) => { grass(x, z, .13, L1, 5); for (let k = 0; k < 3; k++) bloom(x + rand(-.1, .1), z + rand(-.1, .1), rand(.8, 1.15), choose(P)) },
    snowheap: (x, z) => heap(x, z, rand(.35, .95), rand(.08, .22)),
  };
  const count = {}, plant = (kind, x, z, c, s, as) => { const soft = s === 'wild' || GREEN.has(s); if (!soft && !(s === 'sand' && /beachgrass|agave|thrift|rocks/.test(kind)) && !((s === 'earth' || s === 'mulch') && rnd() < .3)) return false; if (as) { garden.add(as, x, z, rand(.95, 1.5)); if (/berrytwig/.test(as)) heap(x, z, rand(.2, .32), .07) } else if (PLANT[kind]) PLANT[kind](x, z, c); else return false; count[kind] = (count[kind] || 0) + 1; return true };

  // where drifts begin: beside houses, fences, trees and props more often than out in the open
  const by = [...L.buildings.map(b => [b.x, b.z, 7]), ...L.props.filter((_, i) => i % 3 === 0).map(p => [p.x, p.z, 1.6]), ...L.trees.map(t => [t.x, t.z, 2.2])], K = low ? .35 : 1;
  for (let k = 0, done = 0; done < look.drifts * K && k < look.drifts * 9; k++) {
    let x, z; if (rnd() < .6) { const [X, Z, r] = choose(by), a = rand(0, 6.28), d = r * rand(.35, 1.1); x = X + Math.cos(a) * d; z = Z + Math.sin(a) * d } else { x = rand(-H, H); z = rand(-H, H) }
    if (!soil(x, z)) continue;
    const one = choose(kinds), two = choose(kinds), m1 = garden?.of(one), m2 = garden?.of(two), c = choose(P), n = Math.round(rand(8, 20) * (m1 ? .55 : 1)), R = rand(.6, 1.7); let put = 0;
    for (let i = 0; i < n; i++) { const a = rand(0, 6.28), d = R * Math.sqrt(rnd()) * rand(.4, 1), X = x + Math.cos(a) * d * 1.3, Z = z + Math.sin(a) * d, big = /rocks|agave|snowheap|fern/.test(one), s = soil(X, Z, .12); if (s && (!big || i < 5)) { const main = rnd() < .8; put += plant(main ? one : two, X, Z, c, s, main ? m1 : m2) } }
    if (put) { done++; if (rnd() < .22 && look.land !== 'snow' && !zone?.(x, z) && soil(x, z, .3)) { const as = garden?.on ? garden.shrub() : null; if (as?.startsWith('flora')) garden.add(as, x, z, rand(.75, 1.15)); else bushes.push([x, z, rand(.2, .34), rand(0, 6.28), as || (rnd() < .5 ? 'plant-bush-flowers' : 'plant-bush')]) } }
  }
  if (only) return count;
  // short grass over every lawn and the open land, thick in some places and thin in others, so no lawn is a bare sheet: one triangle a blade
  if (look.land !== 'snow') for (let k = 0; k < H * H * (look.land === 'rock' ? 8 : 16) * K; k++) {
    const x = rand(-H, H), z = rand(-H, H), m = nnoise(x * .28 + 9, z * .28) * .65 + nnoise(x * .9, z * .9 + 5) * .35; if (rnd() > (m - .26) * 2.1) continue;
    const s = soil(x, z, .12); if (!s || s !== 'wild' && !GREEN.has(s)) continue;
    const tall = (s === 'lawn' ? .75 : 1.15) * (.6 + m), old = look.land === 'dry' ? .55 : .12, turn = rand(0, 6.28);
    for (let b = 0; b < 6; b++) { const a = turn + b * 1.05, h = rand(.15, .36) * tall, e = h * rand(.25, .7), w = rand(.018, .034), X = x + Math.cos(a) * .05, Z = z + Math.sin(a) * .05, c = dim(rnd() < old ? choose(straw) : choose(L1), rand(1.05, 1.6)), p = Math.cos(a) * w, q = Math.sin(a) * w;
      tri([X - q, .005, Z + p], [X + q, .005, Z - p], [X + Math.cos(a) * e, h, Z + Math.sin(a) * e], [dim(c, .6), dim(c, .6), dim(c, 1.25)]) }
    if (rnd() < .02) bloom(x + .1, z, rand(.9, 1.3), choose(P)) }
  // out in the open: meadows of flowers among tall grass, a few metres across, each in two colours
  const small = (x, z, h, w, c) => { const a = rand(0, 6.28), p = k => [x + Math.cos(a + k * 1.257) * w, h + (k % 2 ? .012 : -.004), z + Math.sin(a + k * 1.257) * w]; tri([x - .008, 0, z], [x + .008, 0, z], [x, h, z], dim(L1[2], .9)); for (const [i, j, k] of [[2, 1, 0], [3, 2, 0], [4, 3, 0]]) flower(p(i), p(j), p(k), dim(c, .92 + i * .05)) };
  for (let k = 0, done = 0; done < ({ snow: 0, rock: 34, dry: 70 }[look.land] ?? 80) * K && k < 900; k++) { const x = rand(-H, H), z = rand(-H, H), s = soil(x, z, 1.4); if (s !== 'wild' && s !== 'meadow') continue; done++;
    const R = rand(1.6, 4.2), A = choose(P), B = choose(P), n = Math.round(R * R * 17);
    for (let i = 0; i < n; i++) { const a = rand(0, 6.28), d = R * Math.sqrt(rnd()) * (.72 + .28 * Math.sin(a * 3 + k)), X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d; if (!GREEN.has(at(X, Z)?.surf || 'lawn') || !soil(X, Z, .1)) continue;
      const h = rand(.1, .26); if (rnd() < .5) small(X, Z, h, rand(.035, .06), rnd() < .72 ? A : B); else for (let b = 0; b < 4; b++) { const t = rand(0, 6.28), l = h * rand(1, 1.7), e = l * .4, c = dim(rnd() < .25 ? choose(straw) : choose(L1), rand(1, 1.4)), p = Math.cos(t) * .03, q = Math.sin(t) * .03; tri([X - q, 0, Z + p], [X + q, 0, Z - p], [X + Math.cos(t) * e, l, Z + Math.sin(t) * e], [dim(c, .6), dim(c, .6), dim(c, 1.25)]) } } }
  // the water's edge: reeds and stones (not along a quay)
  let reeds = 0; if (blockers.wet) for (let k = 0; k < H * H * 2.6; k++) { const x = rand(-H, H), z = rand(-H, H), d = wet(x, z); if (d < -.75 || d > .12 || blockers.stony?.(x, z) || roadDist(x, z) < .5 || inField(x, z, .3)) continue; if (nnoise(x * .22, z * .22) < .52) { if (rnd() < .2) pebbles.push([x, z, rand(.08, .24), rand(.7, 1.3), 1]); continue }
    reeds++; if (garden?.on && look.land !== 'snow' && d > -.6 && rnd() < .16) { garden.add('flora-cattail', x, z, rand(.7, 1.1), -.12); continue }
    const n = 4 + Math.floor(rnd() * 4); for (let i = 0; i < n; i++) { const X = x + rand(-.18, .18), Z = z + rand(-.18, .18), h = rand(.5, 1.05), a = rand(0, 6.28); leaf(X, -.1, Z, a, h, .034, h * rand(.08, .3), undefined, choose(L1)); if (i === 0 && rnd() < .55) { stalk(X, Z, h * 1.05, .02, a, L1[2], .018); for (let s = 0; s < 4; s++) { const g = s * 1.571, r = .027, p = (m, y) => [X + .015 + Math.cos(m) * r, y, Z + Math.sin(m) * r]; tri(p(g + 1.571, h * .78), p(g, h * .78), p(g, h), hex('#6a4426')); tri(p(g + 1.571, h * .78), p(g, h), p(g + 1.571, h), hex('#7a5230')) } } } }
  // water lilies and lotus in the still corners, clear of piers and boats
  if (garden?.water.length && blockers.wet) { const at2 = []; for (let k = 0; k < H * H * .8 && at2.length < 60; k++) { const x = rand(-H, H), z = rand(-H, H), d = wet(x, z); if (d < .8 || d > 3.2 || nnoise(x * .16 + 40, z * .16) < .55 || blockers.floor?.(x, z) > .05 || at2.some(q => Math.hypot(q[0] - x, q[1] - z) < 1.7) || L.props.some(p => Math.hypot(p.x - x, p.z - z) < 2.4)) continue;
    at2.push([x, z]); garden.add(garden.water[Math.floor(nnoise(x * .07, z * .07 + 9) * garden.water.length) % garden.water.length], x, z, rand(.8, 1.25), -.35) } count.lilies = at2.length }
  // fallen leaves under the trees
  if (look.fallen) for (const t of L.trees) for (let i = 0; i < (low ? 8 : 34); i++) { const a = rand(0, 6.28), d = rand(.2, 2.6), x = t.x + Math.cos(a) * d, z = t.z + Math.sin(a) * d; if (wet(x, z) > -.8 || blockers.hit(x, z, .02)) continue; const y = roadDist(x, z) < 0 ? .085 : .025, g = rand(0, 6.28), r = rand(.045, .09), e = rand(.004, .03), c = choose(look.fallen), p = (m, q, u) => [x + Math.cos(m) * q, y + u, z + Math.sin(m) * q]; tri(p(g + 2, r * .55, e), p(g, r, 0), p(g + 3.14, r, e), c); tri(p(g + 4.28, r * .55, 0), p(g + 3.14, r, e), p(g, r, 0), dim(c, .86)) }
  // snow lies against walls, fences and road edges
  if (look.land === 'snow') {
    for (const p of L.props) if (rnd() < .5) { const x = p.x + rand(-.6, .6), z = p.z + rand(-.6, .6); if (soil(x, z, .02)) heap(x, z, rand(.3, .65), rand(.06, .17)) }
    for (const b of L.buildings) for (let k = 0; k < 40; k++) { const a = rand(0, 6.28), d = rand(3, 9), x = b.x + Math.cos(a) * d, z = b.z + Math.sin(a) * d; if (blockers.hit(x, z, .55) && soil(x, z, .05) && !(b.door && Math.hypot(x - b.door[0], z - b.door[1]) < 1.8)) heap(x, z, rand(.45, .95), rand(.12, .3)) }
    for (const r of L.roads) for (let i = 2; i < r.pts.length - 1; i += 2) { const a = r.pts[i - 1], b = r.pts[i + 1], n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; for (const e of [-1, 1]) if (rnd() < .5) { const o = e * (r.w / 2 + rand(.3, .55)), x = r.pts[i][0] - (b[1] - a[1]) / n * o, z = r.pts[i][1] + (b[0] - a[0]) / n * o; if (soil(x, z, .05)) heap(x, z, rand(.32, .7), rand(.07, .2)) } }
  }
  if (snow.length) S.add(...snowHeaps(THREE, snow));
  return { ...count, reeds, heaps: snow.length };
}

const nnoise = (x, y) => { const h = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s) }, i = Math.floor(x), j = Math.floor(y), e = t => t * t * (3 - 2 * t), u = e(x - i), v = e(y - j); return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v };

/** soft domes of snow, one instanced mesh per 24 m cell */
function snowHeaps(THREE, list) {
  const g = new THREE.SphereGeometry(1, 14, 5, 0, Math.PI * 2, 0, Math.PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = Math.hypot(x, z), a = Math.atan2(z, x), k = 1 + (.13 * Math.sin(a * 3 + 1) + .08 * Math.sin(a * 5)) * r; p.setXYZ(i, x * k, y * y * (3 - 2 * y) * (1 + .1 * Math.sin(x * 4 + z * 3)) - .03, z * k) }
  g.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ color: 0xc6cfdf, roughness: .9 }), cells = new Map(), d = new THREE.Object3D(), out = [];
  for (const h of list) { const k = Math.floor(h[0] / 24) * 1000 + Math.floor(h[1] / 24); (cells.get(k) || cells.set(k, []).get(k)).push(h) }
  for (const l of cells.values()) { const I = new THREE.InstancedMesh(g, m, l.length); l.forEach(([x, z, r, h, a], i) => { d.position.set(x, -.012, z); d.scale.set(r, h, r * .74); d.rotation.set(0, a, 0); d.updateMatrix(); I.setMatrixAt(i, d.matrix) }); I.name = 'r18-snow'; I.receiveShadow = true; I.computeBoundingSphere(); out.push(I) }
  return out;
}
