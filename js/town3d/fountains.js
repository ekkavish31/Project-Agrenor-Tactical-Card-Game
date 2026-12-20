// Agrenor town fountains · which fountain each town map has, and the ground round it (v98.1528 · 20 Dec 2026).
// User: "น้ำพุกลางลานควรมีหลายๆแบบ สำหรับแต่ละเมือง ไม่ให้ซ้ำกัน ทั้งตัวอาคาร เขตที่ดิน ของตกแต่งในพื้นที่ดิน".
// The models are built by tools/buildings/fountains.py (one recipe per map, same names) into
// assets/village-town/3d/building-fountain-<map>.glb.gz (+ .site.json); a capital's districts each have their own.
//   fountainFor(mapId)            → { model, pave, edge, ring } or null   (mapId = 'haven', 'haven~hall', 'fernvale' …)
//   applyFountain(plan, mapId)    → the plan with its fountain model, plaza paving (js/town3d/scene.js PAVE) and the
//                                   12 ring slots round the fountain re-dressed with the town's own props. Runs on a baked
//                                   plan before its models are loaded, so a rebake never has to change for a new fountain.
// pave: flag slab brick radial mosaic sand tile granite · edge: kerb colour of the plaza rim
// ring: models for the ring slots in turn (the slots the plan already found free of roads and paths)
export const FOUNTAINS = {
  fernvale: { pave: 'flag', ring: null },   // Fernvale keeps its plaza and ring (benches, lamps, flower beds) as baked
  brookmere: { pave: 'radial', edge: '#8f7a62', ring: ['street-lamp-post', 'mira-garden-bench', 'kit-flower-bed', 'street-lamp-post', 'hero-flower-pot', 'mira-planter'] },
  willowshore: { pave: 'slab', edge: '#6d7a6a', ring: ['kit-street-lamp', 'mira-garden-bench', 'plant-reeds', 'kit-street-lamp', 'plant-bush-flowers', 'plant-reeds'] },
  deepcairn: { pave: 'granite', edge: '#5c6068', ring: ['kit-brazier', 'street-bench', 'decor-trail-cairn', 'kit-brazier', 'hero-barrel', 'decor-trail-cairn'] },
  northgate: { pave: 'granite', edge: '#4a4f56', ring: ['kit-brazier', 'garden-stone-planter', 'gov-flagpole', 'kit-brazier', 'street-bench', 'garden-stone-planter'] },
  lakenhold: { pave: 'radial', edge: '#3e5a7a', ring: ['kit-street-lamp', 'street-bench', 'kit-flower-bed', 'kit-street-lamp', 'garden-stone-planter', 'kit-flower-bed'] },
  'lakenhold~harbor': { pave: 'slab', edge: '#3e5a7a', ring: ['decor-canal-mooring-posts', 'street-lamp-post', 'street-rain-barrel', 'decor-canal-mooring-posts', 'street-bench', 'market-barrel'] },
  'lakenhold~lanes': { pave: 'brick', edge: '#7a5a44', ring: ['plant-hedge-1', 'mira-garden-bench', 'hero-flower-pot', 'street-lamp-post', 'plant-hedge-2', 'mira-planter'] },
  haven: { pave: 'sand', edge: '#5c7c99', ring: ['decor-canal-mooring-posts', 'street-lamp-post', 'garden-flower-box', 'decor-canal-mooring-posts', 'street-bench', 'garden-flower-box'] },
  'haven~market': { pave: 'tile', edge: '#5c7c99', ring: ['kit-street-lamp', 'market-barrel', 'garden-stone-planter', 'kit-street-lamp', 'street-rain-barrel', 'hero-barrel'] },
  'haven~hall': { pave: 'flag', edge: '#4e5f70', ring: ['gov-flagpole', 'street-bench', 'plant-bush-flowers', 'street-lamp-post', 'street-bench', 'plant-bush-flowers'] },
  vinehollow: { pave: 'tile', edge: '#8e4a32', ring: ['garden-flower-bed', 'mira-garden-bench', 'kit-herb-pots', 'street-lamp-post', 'garden-flower-bed', 'kit-herb-pots'] },
  palasa: { pave: 'radial', edge: '#6b4a2e', ring: ['kit-street-lamp', 'garden-stone-planter', 'street-bench', 'kit-street-lamp', 'kit-flower-bed', 'street-bench'] },
  'palasa~market': { pave: 'tile', edge: '#8e4a32', ring: ['market-barrel', 'kit-herb-pots', 'street-lamp-post', 'hero-barrel', 'kit-herb-pots', 'street-lamp-post'] },
  'palasa~hall': { pave: 'slab', edge: '#7e7a70', ring: ['plant-hedge-2', 'garden-stone-planter', 'mira-garden-bench', 'plant-hedge-1', 'garden-stone-planter', 'street-lamp-post'] },
  nirasa: { pave: 'slab', edge: '#6e9a8e', ring: ['decor-canal-mooring-posts', 'kit-street-lamp', 'plant-reeds', 'decor-canal-mooring-posts', 'street-bench', 'plant-reeds'] },
  'nirasa~market': { pave: 'brick', edge: '#6e9a8e', ring: ['street-lamp-post', 'garden-flower-box', 'market-barrel', 'street-lamp-post', 'street-rain-barrel', 'garden-flower-box'] },
  'nirasa~hall': { pave: 'flag', edge: '#4f7f7a', ring: ['kit-street-lamp', 'plant-hedge', 'street-bench', 'kit-street-lamp', 'plant-hedge', 'garden-stone-planter'] },
  nolasa: { pave: 'mosaic', edge: '#a8763f', ring: ['decor-banner-pole', 'kit-brazier', 'garden-stone-planter', 'decor-banner-pole', 'street-bench', 'garden-stone-planter'] },
  'nolasa~market': { pave: 'brick', edge: '#a8763f', ring: ['decor-banner-pole', 'street-rain-barrel', 'market-barrel', 'decor-banner-pole', 'hero-barrel', 'street-lamp-post'] },
  'nolasa~hall': { pave: 'tile', edge: '#a8763f', ring: ['decor-banner-pole', 'plant-bush', 'street-bench', 'kit-brazier', 'plant-bush', 'street-bench'] },
  nulasa: { pave: 'granite', edge: '#3e444c', ring: ['kit-brazier', 'garden-stone-planter', 'gov-flagpole', 'kit-brazier', 'street-bench', 'garden-stone-planter'] },
  'nulasa~market': { pave: 'slab', edge: '#3e444c', ring: ['kit-street-lamp', 'kit-brazier', 'street-bench', 'kit-street-lamp', 'hero-barrel', 'kit-brazier'] },
  'nulasa~hall': { pave: 'granite', edge: '#7a2430', ring: ['gov-flagpole', 'kit-brazier', 'garden-stone-planter', 'gov-flagpole', 'kit-brazier', 'street-bench'] },
};
const LIGHT = /lamp|brazier/;
export function fountainFor(id) {
  const k = FOUNTAINS[id] ? id : String(id || '').split('~')[0], F = FOUNTAINS[k];
  return F ? { model: 'building-fountain-' + k.replace('~', '-'), ...F } : null;
}
export function applyFountain(plan, id) {
  const F = plan && fountainFor(id); if (!F) return plan;
  for (const b of plan.buildings || []) if (b.kind === 'fountain') b.model = F.model;
  plan.plaza = { ...(plan.plaza || { x: 0, z: 0, r: 9 }), pave: F.pave, edge: F.edge };
  if (!F.ring) return plan;
  const P = plan.plaza, ring = (plan.props || []).filter(p => p.plaza && Math.hypot(p.x - P.x, p.z - P.z) < P.r)
    .sort((a, b) => Math.atan2(a.z - P.z, a.x - P.x) - Math.atan2(b.z - P.z, b.x - P.x));
  const lamps = plan.lamps || (plan.lamps = []), at = p => lamps.findIndex(l => Math.abs(l.x - p.x) < 0.05 && Math.abs(l.z - p.z) < 0.05);
  ring.forEach((p, i) => {
    const m = F.ring[i % F.ring.length], li = at(p);
    if (LIGHT.test(m) && li < 0) lamps.push({ x: p.x, z: p.z }); else if (!LIGHT.test(m) && li >= 0) lamps.splice(li, 1);
    p.model = m;
  });
  return plan;
}
