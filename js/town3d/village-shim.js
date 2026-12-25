/* v98.1523 · Fernvale 3D runs the 2D village's OWN people and quest code (phase 2 of the 3D swap, 18 Dec 2026).
   village-3d.html loads the same scripts as village-town.html for the villagers (js/town-npcs.js + js/village-life.js + js/village-mind.js),
   the quests you walk through (js/town-quest.js: ◆ markers, goats, planks, pumpkins …), the one "what can I use" list (js/interactables.js),
   the joystick / big button (js/touch-controls.js) and the party behind the hero (js/hero-follower.js · js/mip-follower.js).
   Those scripts were written against the 2D page's globals (hero, path, destination, findPath, blocked, project, locations, door, exitDoors …)
   and window.Village25D. This file provides exactly those names, answered by the 3D town:
     • (u, v) are the 2D village's own grid cells. The 3D ground is the same grid scaled: x = (u + 6) · 1.19 m, z = (v + 6) · 1.19 m
       (js/town3d/layouts/fernvale.js: the square's middle is the origin), so schedules, saves and quest spots keep their meaning.
     • project(u, v) gives "map pixels" that the page draws with ONE uniform scale (scale · zoom) — computed from the 3D camera every frame,
       so a 2D drawing lands on the right spot of the 3D picture at any of the 4 map turns.
     • walking, blocking and paths are the 3D town's (collision blocks of the models · A* on its walk grid).
   Nothing here changes rules or saves. Must load BEFORE the scripts above (they read these names when they run). */
var TOWN3D = true, WORLD_W = 4480, WORLD_H = 2520, MX = 44.8, MY = 25.2, W = innerWidth, H = innerHeight, scale = 1, zoom = 1, pan = { x: 0, y: 0 },
  editing = false, drag = null, path = [], destination = null, gameState = null, locations = [], hero = { u: 0, v: 0, dir: 'SW', dir8: 'SW' };
var V3DShim = (function () {
  'use strict';
  let CELL = 1.19, OU = -6, OV = -6;   // Fernvale; another town sets its own frame (setFrame, js/town3d/layouts/town.js: 2.6 m per cell, its square's middle)
  let A = null;   // the 3D page: { H, toScreen, groundAt, hit, nav, lim, sendGame, enter(id), status(t) }
  const toX = u => (u - OU) * CELL, toZ = v => (v - OV) * CELL, toU = x => x / CELL + OU, toV = z => z / CELL + OV;
  const k = () => scale * zoom;
  function bind(api) {
    A = api;
    Object.defineProperty(hero, 'u', { get: () => toU(A.H.x), set: u => { A.H.x = toX(u) }, enumerable: true, configurable: true });
    Object.defineProperty(hero, 'v', { get: () => toV(A.H.z), set: v => { A.H.z = toZ(v) }, enumerable: true, configurable: true });
  }
  const setFrame = f => { CELL = f.cell; OU = f.ou; OV = f.ov };
  return { bind, setFrame, toX, toZ, toU, toV, get CELL() { return CELL }, CELL0: 1.19, api: () => A, k };
})();

function project(u, v, z = 0) {
  const A = V3DShim.api(); if (!A) return { x: 2240 + (u - v) * 28, y: 1232 + (u + v) * 14 - z };
  const x3 = V3DShim.toX(u), z3 = V3DShim.toZ(v), s = A.toScreen(x3, A.ground ? A.ground(x3, z3) : 0, z3), k = V3DShim.k();
  return { x: WORLD_W / 2 + (s[0] - W / 2) / k, y: WORLD_H / 2 + (s[1] - H / 2) / k - z };
}
/* map pixels → screen → the ground under it → (u, v) */
function inv(x, y) {
  const A = V3DShim.api(), k = V3DShim.k(); if (!A) return { u: ((x - 2240) / 28 + (y - 1232) / 14) / 2, v: ((y - 1232) / 14 - (x - 2240) / 28) / 2 };
  const g = A.groundAt((x - WORLD_W / 2) * k + W / 2, (y - WORLD_H / 2) * k + H / 2); return g ? { u: V3DShim.toU(g.x), v: V3DShim.toV(g.z) } : { u: hero.u, v: hero.v };
}
function world(e) { const k = V3DShim.k(); return { x: WORLD_W / 2 + (e.clientX - W / 2) / k, y: WORLD_H / 2 + (e.clientY - H / 2) / k } }
function blocked(u, v) { const A = V3DShim.api(); if (!A) return true; const x = V3DShim.toX(u), z = V3DShim.toZ(v); return Math.abs(x) >= A.lim || Math.abs(z) >= A.lim || A.hit(x, z, 0.35) }
var blockedFree = blocked, blockedBase = blocked;
function nearest(p) { const A = V3DShim.api(), c = A && A.nav.nearestFree(V3DShim.toX(p.u), V3DShim.toZ(p.v), 9); if (!c) return null; const q = A.nav.centre(...c); return { u: V3DShim.toU(q[0]), v: V3DShim.toV(q[1]) } }
function clearSegment(a, b, test) { const n = Math.max(1, Math.ceil(Math.hypot(b.u - a.u, b.v - a.v) * 4)); for (let i = 0; i <= n; i++) { const f = i / n; if (test(a.u + (b.u - a.u) * f, a.v + (b.v - a.v) * f)) return false } return true }
/* paths in (u, v): the 3D walk grid's A* (the first point is the next step, like the 2D page's) */
const NPC_PATHS = new Map();
function findPath(a, b, who) {
  const A = V3DShim.api(); if (!A) return [];
  const key = who === 'npc' ? [a.u, a.v, b.u, b.v].map(x => Math.round(x * 2)).join(',') : '';
  if (key && NPC_PATHS.has(key)) return NPC_PATHS.get(key).map(p => ({ ...p }));
  const p = A.nav.findPath(V3DShim.toX(a.u), V3DShim.toZ(a.v), V3DShim.toX(b.u), V3DShim.toZ(b.v)).map(([x, z]) => ({ u: V3DShim.toU(x), v: V3DShim.toV(z) }));
  if (key) { if (NPC_PATHS.size > 400) NPC_PATHS.clear(); NPC_PATHS.set(key, p.map(q => ({ ...q }))) }
  return p;
}
function door(o) { return o && o._door ? { ...o._door } : { u: hero.u, v: hero.v } }
/* the 2D village has six exit slots; Fernvale opens two (1 = north-east gate, 4 = south-west gate). The closed slots point at the nearer open gate,
   so a villager whose day says "west" still walks out of a real gate. */
var EXITS3D = [];
function exitDoors() { return [0, 1, 2, 3, 4, 5].map(i => { const on = i === 1 || i === 4, g = EXITS3D[i <= 2 ? 1 : 4] || EXITS3D[1] || EXITS3D[4] || { u: hero.u, v: hero.v, name: 'ประตูหมู่บ้าน' }; return { name: g.name, i, off: !on, u: g.u, v: g.v } }) }
function travel(o) {
  if (!o) return; destination = o; path = findPath(hero, door(o));
  const A = V3DShim.api(); A?.status(path.length ? 'กำลังเดินไป ' + (o.name || '') : 'ไปตรงนั้นไม่ได้');
  if (!path.length && Math.hypot(hero.u - door(o).u, hero.v - door(o).v) < 1.2) A?.arrived();
}
function sendGame(type, data) { V3DShim.api()?.sendGame(type, data) }
function facing8(du, dv) { const a = Math.atan2(du + dv, du - dv); return ['E', 'SE', 'S', 'SW', 'W', 'NW', 'N', 'NE'][((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8] }

/* the 2D page's TownUX parts the quest / people code asks for */
window.TownUX = {
  entryPoint: o => door(o),
  labelPoint: o => { const d = door(o), p = project(d.u, d.v); return { x: p.x, y: p.y - 40 } },
  requestEntry: o => { path = []; V3DShim.api()?.enter(o.id) },
  heroOnTop: () => false, onTopAt: () => false, isHovered: () => false, art: () => null
};
window.Village25D = {
  isEditing: () => false, getLocations: () => locations.map(o => ({ ...o })), getHero: () => ({ u: hero.u, v: hero.v, dir: hero.dir, dir8: hero.dir8 }),
  /* villagers' walking speed (only js/town-npcs.js asks). Their own speed is in cells of the old 2D village (1 cell ≈ 0.57 m, usual person 1.9 cells/s), but a cell here is 1.19 m (Fernvale)
     or 2.6 m (other towns): unscaled they ran at 2.3–7.4 m/s. v98.1644: the usual person walks NPC_WALK metres a second in every town, a little faster on roads (not ×1.5 like the hero, who jogs). */
  NPC_WALK: 1.25,
  speedAt: (u, v) => { const A = V3DShim.api(), g = A ? A.nav.speedOf(V3DShim.toX(u), V3DShim.toZ(v)) : 1; return window.Village25D.NPC_WALK / (1.9 * V3DShim.CELL) * (1 + (g - 1) * .3) },
  findPath: (a, b) => findPath(a, b, 'npc'), door, blocked, blockedBase: blocked, travel, project, facing8,
  getPath: () => path.map(p => ({ ...p })), getRoads: () => [], getRoadCells: () => [], getExits: exitDoors, isOnRoad: () => true,
  getCamera: () => ({ W, H, scale, zoom, pan }), worldSize: () => ({ width: WORLD_W, height: WORLD_H }),
  canonical: (o, u, v) => ({ u, v }), center: o => o._center ? { ...o._center } : door(o), gate: door, estate: () => null, connections: () => ({}),
  nudgeHero: (u, v) => { if (blocked(u, v) && !blocked(hero.u, hero.v)) return false; hero.u = u; hero.v = v; return true }, focusHero: () => { }
};

// Same cast multiplier and per-character lineup as village-asset-edit.js without the editor UI.
window.VillageAssetEdit = {
  charScale(id) {
    const base = MapScale.get('village');
    return id === 'hero' || id.startsWith('npc:') ? base * CharScaleAdjust.factor('village', id) : base;
  }
};
