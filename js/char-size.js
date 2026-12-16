/* v98.264 · ONE place for the numbers that turn "size in the ⚖ Scale Lineup" into pixels. Every scene and the lineup page read these; nothing else may hard-code them.
   size on screen = lineup metres (picture height measured by eye in ⚖, × the character's ⚖ factor)  →  × the scene's hero pixels ÷ 1.70  →  × the scene's size multiplier (js/map-scale.js).
   HERO_M            the hero is 1.70 m in the lineup (the yardstick)
   DRAW.hero / .ally how big the 384-px canvas of a hero / team-mate picture is drawn in a battle, in grid units (UNIT); the ratio ally/hero is the base height difference
   MON.base × .k     battle size of a monster = base × its table scale × k, per picture height (town-battle.js MON table)
   VILLAGE_HERO_PX   canvas px of the hero on the village map at multiplier 1 (sub-maps and interiors follow it)
   WORLD_HERO_PX     canvas px of the party token on the world map at multiplier 1
   INTERIOR_*        the same two numbers for the inside of a building */
(function (root) {
  'use strict';
  root.CharSize = Object.freeze({
    HERO_M: 1.70,
    DRAW: Object.freeze({ hero: 1.6, ally: 1.45 }),
    MON: Object.freeze({ base: 1.6, k: .8 }),
    VILLAGE_HERO_PX: 93.6,
    WORLD_HERO_PX: 76,
    INTERIOR_HERO_PX: 104,          /* hero canvas px inside a room (place-interior.html) at multiplier 1 */
    INTERIOR_NPC_SCALE: 104 / 93.6, /* VillagerDraw scale of a person inside a room at multiplier 1 = INTERIOR_HERO_PX / VILLAGE_HERO_PX (v98.379: was .95 → people in rooms were ~15 % smaller than the lineup says next to the hero) */
    FEET_Y: 360,                    /* every character picture is 384×384 with its feet (lowest opaque row) at y=360 — Asset Studio > Animation keeps it so */
    NPC_CANVAS_K: 384 * 84 / 330,  /* canvas px of a VillagerDraw picture at scale 1 */
    /* v98.570 · THE PLAY CAMERA: the village map starts at TOWN_ZOOM × its fit-to-screen scale (was 1×: +100 %). Sub-maps (village-place.html) and rooms (interior.js) pick the zoom
       that draws the hero at the SAME size on screen as the village map does — heroScreenPx() is that size: 93.6 px × the village hero scale × the village fit scale × TOWN_ZOOM.
       v98.1449 · the battle camera (js/town-battle.js baseZoom) also draws the hero at heroScreenPx, so a fight shows people as big as the village.
       The player can still zoom with the wheel; the map editors keep their free zoom. */
    TOWN_ZOOM: 1.785,  /* v98.1487 · creator 16 Dec: zoom out, characters 30 % smaller on screen (2.55 × 0.7) · v98.1449 was 2.55 · was 1.7 · v98.572 was 2 — sub-maps, rooms and the battle camera follow automatically */
    townFit: (W, H) => Math.min(W / 1800, H / 950) * 1.55,
    heroScreenPx: (W, H) => { const MS = root.MapScale, adj = root.CharScaleAdjust; return root.CharSize.VILLAGE_HERO_PX * ((MS ? MS.get('village') : 1) * ((adj && adj.factor('village', 'hero')) || 1)) * root.CharSize.townFit(W, H) * root.CharSize.TOWN_ZOOM }
  });
})(globalThis);
