// Every other town in 3D (19 Dec 2026 · user: "เอา map 3d เมือง เข้าแทน 2d ให้หมด").
// Fernvale has its own hand-fitted plan (fernvale.js). Every other town (village-town.html?town=<id>[&district=<d>]) already
// has ONE plan in the 2D village format, made by js/town-maps.js (TownMaps.get: the auto town builder or the 4 hand-made
// towns, converted by fromSub): places (x, y % = the FRONT point, w / d = half size in grid cells, facing SW / SE),
// roads (map pixel polylines, main / lane), the open gate (exits[4]) and the district gates ('link-<d>' places).
// townLayout() turns that plan into a towngen fixed plan, so the 3D town has the same places, the same doors (by facing),
// the same gate and the same district gates as the 2D one; houses, yards, fences, trees and decor are filled by the
// generator from the town's own 3D theme (theme.js: realm, biome, size, season).
//
// Scale: the town builder draws small 2D plots (a house is ~4 grid cells across), so a full-size 3D model would not fit
// at Fernvale's 1.19 m per cell. Towns use CELL = 2.6 m per cell (the plan spread 2.2×) instead, and the page's
// (u, v) ⇄ (x, z) frame (js/town3d/village-shim.js setFrame) uses the same number, so the people / quest code that walks
// in grid cells lands on the right 3D spots. The square's middle is the origin.

import { marketPlace, extraMarket } from './markets.js';   // 20 Dec 2026 · each town's own market hall, lot and yard
import { streetPlan } from './talchor.js';   // 22 Dec 2026 · Talchor's towns stand on streets like Fernvale

export const CELL = 2.6;
const MW = 4480, MH = 2520;
const uvOf = (X, Y) => [((X - 2240) / 28 + (Y - 1232) / 14) / 2, ((Y - 1232) / 14 - (X - 2240) / 28) / 2];
const SW = [0, 1], SE = [1, 0];   // a 2D place facing SW opens toward +z (screen lower left), SE toward +x

// what a 2D place is in 3D. A building kind (theme / catalog role) or a prop standing on the spot (no door: the spot is the door)
export const KIND = {
  inn: 'inn', hall: 'hall', shop: 'shop', temple: 'temple', faith: 'temple', guild: 'guild', museum: 'hall', tower: 'guild',
  depot: 'warehouse', mine: 'work', lodge: 'house', market: 'market', smith: 'smith', forge: 'smith', healer: 'healer', bakery: 'bakery',
  gate: 'gate', farm: 'farm', mill: 'work',
};
const ALSO = { guild: ['hall'], hall: ['guild', 'warehouse'], temple: ['hall'], warehouse: ['work'], work: ['warehouse', 'farm'] };   // a kind whose models are all taken borrows from these
export const PROP = {   // places that are a thing in the open, not a building
  board: ['street-notice-board', 'gov-proclamation-board', 'trade-orders-board'],
  rest: ['street-bench', 'mira-garden-bench'],
  fire: ['street-woodpile', 'hero-chopping-stumps'],
  camp: ['war-army-tent', 'decor-trail-tent', 'trade-merchant-tent'],
  wall: ['wall-city-wall-tower', 'wall-watchtower', 'wall-city-wall-tower-round'],
  people: [],   // the town crowd's spot: open ground
};
const kindOf = id => /^npc-|^house/.test(id) ? 'house' : KIND[id.replace(/\d+$/, '')] || null;
// one of a kind places of a town (19 Dec 2026, user: "Guild ควรมีหลายๆแบบ … แต่ละเมืองที่มี ไม่ให้ซ้ำกัน ทั้งตัวอาคาร, เขตที่ดิน, ของตกแต่ง"):
// each town that has an adventurers' guild gets its own guild building (create-agrenor-building scripts/guild.py recipe),
// its own land plot look (lot: surface, apron, edge, footpath, mood), fence and yard props. yard = [model, x, z, rot] in the
// building's GLB frame (x right, +z out of the main door), turned with the building (towngen placeFixed). Fernvale's guild
// (Guild V1) is dressed in fernvale-plan.json. Lakenhold's "tower" station is the mages' tower, not a second guild.
export const PLACE = {
  lakenhold: {
    guild: { model: 'building-guild-lakenhold', fence: { type: 'iron', shape: 'court' },
      lot: { surf: 'slate', apron: 'cobble', edge: 'fence', mood: 'grand', walk: 'slate' },
      yard: [['street-lamp-post', -3.4, 7.6], ['street-lamp-post', 3.4, 7.6], ['kit-brazier', -1.9, 8.6], ['kit-brazier', 1.9, 8.6],
        ['war-banner', -4.6, 6.4], ['war-banner', 4.6, 6.4], ['garden-flower-bed', -7.35, 4.4], ['garden-flower-bed', 7.35, 4.4],
        ['street-bench', -7.6, 8.2, Math.PI], ['street-bench', 7.6, 8.2, Math.PI], ['kit-statue', -6.0, 10.6], ['trade-orders-board', 6.4, 8.2],
        ['garden-stone-planter', -10.6, 6.6], ['gov-flagpole', 10.6, 6.6]] },
    tower: { model: 'building-lakenhold-arcane-tower' },
  },
  thornwatch: {
    hall: { model: 'building-guild-thornwatch', kind: 'guild', fence: { type: 'wood', shape: 'court' },
      lot: { surf: 'earth', apron: 'gravel', edge: 'logs', mood: 'rustic', walk: 'gravel' },
      yard: [['war-archery-target', -7.4, 8.6], ['war-archery-target', -5.0, 9.4], ['war-spear-stack', 3.6, 7.4], ['war-brazier', 1.9, 9.2],
        ['decor-trail-tent', -10.6, 4.4, Math.PI / 2], ['decor-trail-bedroll-pack', 5.2, 6.6], ['war-supply-crates', 9.6, 2.6],
        ['street-woodpile', -1.4, -5.4], ['hero-chopping-stumps', 1.8, -5.6], ['decor-trail-milestone', -2.8, 8.4]] },
  },
};

// cat = window.AssetCatalog3D, ctx = cat.contextFor(town): a model for a building kind that this town's catalog allows,
// else any of that role, else a house (a place is never left without a building)
// Two places of one town never share a landmark model (a museum and a hall, a guild and a tower each look their own).
function modelFor(cat, ctx, kind, i, K, used, homes) {
  if (kind === 'house') return homes[i % homes.length];
  const free = ids => ids.find(m => !used.has(m));
  const of = role => [...cat.list({ kind: 'building', role }, ctx), ...cat.list({ kind: 'building', role }, {})].filter(e => !e.only || e.only.includes(ctx.town)).map(e => e.id);
  // a model made for this town (catalog `only`, e.g. its own temple) comes before the theme's pick
  const mine = of(kind).filter(id => (cat.byId(id)?.only || []).includes(ctx.town));
  const pick = free([...mine, ...(K.landmarks.find(L => L.kind === kind)?.models || []), ...of(kind), ...(ALSO[kind] || []).flatMap(of)]);
  if (pick) { used.add(pick); return pick }
  return homes[i % homes.length];
}
// the town's house models: the theme's (realm, biome) when it has a few, else every common house of the catalog
const homesOf = (cat, K) => { const v = (K.villager || []).filter(m => m !== 'building-villager-1' || K.villager.length > 1);
  return v.length >= 3 ? v : cat.list({ kind: 'building', role: 'house' }, {}).filter(e => !e.only && e.group !== 'house-hero').map(e => e.id) };
function propFor(cat, ctx, list) {
  for (const id of list) if (cat.list({ id }, ctx).length) return id;
  for (const id of list) if (cat.byId(id)) return id;
  return null;
}

// TMAP = TownMaps.get(): { id, name, base, exits, EXIT_ON, layout: { places, roads, kinds }, links, acts, spawn }
export function townLayout(TMAP, cat, K) {
  const ctx = cat.contextFor(TMAP.id, {});
  const places = TMAP.layout?.places || {};
  // a place's centre in grid cells: its front point x, y % lies (w + d) · 14 px in front of the centre (village-town.html center())
  const centre = b => { const w = b[4] * 2, d = b[5] * 2; return uvOf(b[2] / 100 * MW, b[3] / 100 * MH - (w + d) * 14) };
  const sq = TMAP.base.find(b => b[0] === 'square'), O = sq ? centre(sq) : [0, 0];
  const at = (u, v) => [+((u - O[0]) * CELL).toFixed(2), +((v - O[1]) * CELL).toFixed(2)];
  const fromPx = (X, Y) => at(...uvOf(X, Y));

  // roads: the 2D town's polylines (main 4.6 m, lane 3 m)
  let roads = (TMAP.layout?.roads || []).map((r, i) => ({ ctrl: r.map(p => fromPx(p.x, p.y)), w: (TMAP.layout.kinds?.[i] || 'main') === 'main' ? 4.6 : 3.0,
    type: (TMAP.layout.kinds?.[i] || 'main') === 'main' ? 'cobble' : 'dirt', sharp: false })).filter(r => r.ctrl.length > 1);

  // the open gate (exits[4] of the village format) and its spot
  const gi = (TMAP.EXIT_ON || []).findIndex(Boolean), ex = TMAP.exits?.[gi >= 0 ? gi : 4];
  const gate = ex ? fromPx(ex[1] / 100 * MW, ex[2] / 100 * MH) : at(O[0], O[1] + 14);

  const fixed = [], props = [], spots = [], used = new Set(), homes = homesOf(cat, K);
  let hi = 0, far = 0;
  TMAP.base.forEach(b => {
    const id = b[0]; if (id === 'square') return;
    const [u, v] = centre(b), p = at(u, v), facing = places[id]?.facing || 'SW', face = facing === 'SE' ? SE : SW;
    far = Math.max(far, Math.hypot(...p));
    if (/^link-/.test(id)) { spots.push({ id, name: b[1], at: p, link: TMAP.links?.[id] || id.slice(5) }); return }
    const pk = PROP[id.replace(/\d+$/, '')];
    if (pk) { const m = propFor(cat, ctx, pk); if (m) props.push({ model: m, at: p, rot: facing === 'SE' ? Math.PI / 2 : 0 }); spots.push({ id, name: b[1], at: p, prop: m || null, face }); return }
    const own = PLACE[TMAP.id]?.[id] || marketPlace(TMAP, id), kind = own?.kind || kindOf(id) || 'house';
    const model = own?.model && cat.byId(own.model) ? (used.add(own.model), own.model) : modelFor(cat, ctx, kind, kind === 'house' ? hi++ : 0, K, used, homes);
    // land plot = the 2D footprint (half size w, d cells; an SE place swaps the axes, VillageFootprint.worldRect)
    const w = b[4] * 2, d = b[5] * 2, plot = facing === 'SE' ? [2 * d * CELL, 2 * w * CELL] : [2 * w * CELL, 2 * d * CELL];
    // a place's own dress: the town's PLACE entry (guilds), else the model's catalog entry (temples: fence and yard)
    const dress = own && model === own.model ? own : cat.byId(model) || {};
    fixed.push({ id, kind, model, at: p, plot, face, name: b[1], ...(dress.fence ? { fence: dress.fence } : {}), ...(dress.lot ? { lot: dress.lot } : {}), ...(dress.yard ? { yard: dress.yard } : {}) });
  });

  { const M = extraMarket(TMAP, cat); if (M) { fixed.push(M); used.add(M.model) } }

  // a town with a plan of its own (talchor.js): same places, new ground
  const SP = streetPlan(TMAP.id + (TMAP.district && TMAP.district !== 'main' ? '~' + TMAP.district : ''), TMAP.base.map(b => b[0]));
  if (SP) {
    for (const s of spots) { const q = SP.spots[s.id]; if (!q) continue;   // [x, z, turn]; 'none' = a spot only, the plan's own pieces stand there
      const p = props.findIndex(P => P.at === s.at); s.at = [q[0], q[1]]; if (SP.names[s.id]) s.name = SP.names[s.id];
      if (p < 0) continue; if (q[2] == null || q[2] === 'none') props.splice(p, 1); else { props[p].at = s.at; props[p].rot = q[2] } }
    const dressOf = m => { const e = cat.byId(m) || {}; return { ...(e.fence ? { fence: e.fence } : {}), ...(e.lot ? { lot: e.lot } : {}), ...(e.yard ? { yard: e.yard } : {}) } };
    const all = [];
    for (const F of fixed) { const q = SP.put[F.id], o = SP.spots[F.id]; if (!q) { if (o) spots.push({ id: F.id, name: F.name, at: [o[0], o[1]], prop: null, face: F.face }); else console.warn('no spot for', F.id); continue }   // a place that is not a house here (a mine mouth, a gate in the palisade): its spot
      const { plot, front, ...rest } = F, swap = q.model && q.model !== F.model;
      if (swap) for (const k of ['fence', 'lot', 'yard']) delete rest[k];
      all.push({ ...rest, ...(swap ? dressOf(q.model) : {}), ...q }) }
    for (const F of SP.extra) all.push({ ...dressOf(F.model), ...F });
    return { frame: { cell: CELL, ou: O[0], ov: O[1] }, spawn: SP.spawn, gate: SP.gate, heart: SP.heart, spots, homes,
      layout: { half: SP.half, plazaR: SP.square ? SP.square.r : 2, villageR: SP.half - 6, extraHomes: 0, gateEnds: [], roads: SP.roads, fixed: all, props, fences: K.fences, ground: SP.ground,
        reserve: SP.reserve, pieces: SP.pieces, courts: SP.courts, fields: SP.fields, trees: SP.trees, scape: SP.scape, square: SP.square, keep: SP.keep } };
  }

  // towns without drawn roads (the hand-made ones): a main road from the gate to the square, and a lane from the square
  // to the front of every building (their doors face the road the 2D picture walks up to)
  if (!roads.length) {
    roads.push({ ctrl: [gate, [gate[0] * 0.5, gate[1] * 0.5], [0, 0]], w: 4.6, type: 'cobble' });
    // nearest first; each lane runs to the nearest point of the roads already drawn, so they branch instead of all meeting at the square
    const nearOn = (x, z) => { let best = [0, 0], bd = 1e9; for (const r of roads) for (let i = 1; i < r.ctrl.length; i++) { const a = r.ctrl[i - 1], b = r.ctrl[i], dx = b[0] - a[0], dz = b[1] - a[1], l = dx * dx + dz * dz || 1,
      t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / l)), q = [a[0] + dx * t, a[1] + dz * t], d = Math.hypot(x - q[0], z - q[1]); if (d < bd) { bd = d; best = q } } return [best, bd] };
    const fronts = fixed.map(F => [F.at[0] + F.face[0] * (F.plot[0] / 2 + 3), F.at[1] + F.face[1] * (F.plot[1] / 2 + 3)]).sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
    for (const front of fronts) { const [q, d] = nearOn(...front); if (d < 2.5) continue;
      // an L: out from the door along its facing, then square onto the road (the 2D towns' streets run along the grid)
      const mid = Math.abs(front[0] - q[0]) > Math.abs(front[1] - q[1]) ? [q[0], front[1]] : [front[0], q[1]];
      roads.push({ ctrl: [front, mid, q].filter((p, i, a) => !i || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 1), w: 3.0, type: 'dirt', sharp: true }) }
  }
  // the road that ends nearest the gate goes first, its gate end first (towngen puts the gate at road 0's start)
  let best = 0, bend = 0, bd = 1e9;
  roads.forEach((r, i) => [0, r.ctrl.length - 1].forEach((k, e) => { const d = Math.hypot(r.ctrl[k][0] - gate[0], r.ctrl[k][1] - gate[1]); if (d < bd) { bd = d; best = i; bend = e } }));
  if (roads.length) { const r = roads.splice(best, 1)[0]; if (bend) r.ctrl.reverse(); if (bd > 1) r.ctrl.unshift(gate); roads.unshift(r) }

  const S = Math.ceil(Math.max(far + 28, ...roads.flatMap(r => r.ctrl.map(([x, z]) => Math.max(Math.abs(x), Math.abs(z)) + 6)), 60));
  const extra = { hamlet: 4, village: 8, town: 12, capital: 16, camp: 3 }[ctx.tier] ?? 8;
  return {
    frame: { cell: CELL, ou: O[0], ov: O[1] },
    spawn: TMAP.spawn ? fromPx(TMAP.spawn.x, TMAP.spawn.y) : gate,
    gate, spots, homes,
    layout: {
      half: S, plazaR: 9, plazaShape: 'square', villageR: Math.max(far + 24, 48),
      extraHomes: extra, homesFrom: 18, tidy: 24, gateEnds: [[0, 0]],
      roads, fixed, props, fences: K.fences,
    },
  };
}
