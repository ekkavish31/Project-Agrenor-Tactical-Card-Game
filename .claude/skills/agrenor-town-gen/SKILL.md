---
name: agrenor-town-gen
description: สร้างผังหมู่บ้าน/เมือง 3D ของ Agrenor อัตโนมัติจาก seed ด้วย tools/town (ถนนคดเคี้ยวก่อน · ย่าน · วางอาคารหันประตูเข้าถนนที่ใกล้สุดได้ทุกทิศ · ทางเดินจากประตู · ของตกแต่งลานตาม seed · ของริมทาง · ต้นไม้) แล้วเรนเดอร์ตรวจ 4 มุมกล้อง ใช้เมื่อขอเจนหมู่บ้าน/เมือง 3D ตัวอย่าง วางอาคาร kit ลงแผนที่ หรือปรับกฎผังเมือง ไม่ใช่สำหรับปั้นตัวอาคาร (ใช้ agrenor-building-kit)
---

# Agrenor town generator (3D village layout)

A town is **generated, then adjusted**: a seed gives roads, building spots, door facings, footpaths, yard props, roadside
props and trees. The output is plain JSON (a layout) that the editor can load and move things in later. Buildings and
props are the kit models made with the `agrenor-building-kit` skill (and `tools/buildings/villager.py`, `landmarks.py`).
Read that skill for how a model, its `site.json` and the shared atlas work.

Status (16 Dec 2026): **prototype**. It renders preview images only. Nothing in the game reads a layout yet, and
`js/world-*.js` must not be touched while the new 3D world map is pending.

## Rules the user set

- **Roads first, and few of them.** A village has a few winding roads, **not a grid**. Roads never enclose each house on
  all sides. Roads divide areas and decide which way buildings face.
- Buildings sit along a road or set back from it. Each has **one short footpath from its door to the road**, on one side
  only. Sides and backs are grass, gardens, fences, trees or neighbours.
- **Zones only say what kind of place an area is** (landmark core by the fountain and market, housing further out). They
  are not blocks cut by roads.
- **Face the nearest road, in any direction.** The old 2.5D art only allowed two facings. The models are 3D now, so a
  building turns freely to look at its road (small jitter for houses so rows don't look stamped).
- **The village camera will rotate** (full 3D). So every side of every building and prop must look finished, the ground
  must be a flat texture that works from any angle, and lighting must not assume one camera side. Always check 4 angles.
- Anti-clutter guardrails from the kit apply to yards: at most 14 props per building, door path kept clear.
- Shorthand: pmm = push, PR, merge; pmd = push, merge, deploy. Don't put generated towns into the game until the user says.

## Files

| file | what it does |
|---|---|
| `tools/town/towngen.js` | pure layout generator, no three.js: `generate(seed, info, {half, plazaR})` → layout. Also `TOWN` (which buildings a town has) and `YARDS` (prop pools per building kind) |
| `tools/town/render.html` | loads the GLBs, runs the generator, paints the ground, places everything, `window.shot({yaw, cx, cz, ppu})` renders with the game's 2:1 map camera turned by `yaw` |
| `tools/town/shot.cjs` | headless Chromium (swiftshader): writes `layout-<seed>.json` and one PNG per view |
| `examples/` (this folder) | two sample villages, seed 1 (A) and seed 3 (B): overview, 4 camera angles, close-ups, layout JSON |

## Running

```sh
ROOT=$PWD; W=/tmp/town; mkdir -p $W/www/glb && cd $W && npm i three@0.170
cp -r node_modules/three www/three
cp $ROOT/tools/town/render.html www/r.html && cp $ROOT/tools/town/towngen.js www/ && cp $ROOT/tools/town/shot.cjs .
# models: <name>.glb + <name>.site.json in www/glb (names below); gunzip the .glb.gz files
node shot.cjs $W/www 1 $W/out                       # default views: overview ×4 yaw, plaza ×2, houses ×2
node shot.cjs $W/www 7 $W/out '[{"name":"top","yaw":0},{"name":"forge","yaw":90,"ppu":40,"focus":"forge"}]'
```

A view is `{name, yaw (0/90/180/270), ppu (pixels per metre, 0 = fit whole town), cx, cz or focus: <building kind>}`.
Rendering is ~3 s per view at 3072×2048. Page params: `seed`, `half` (map half size, default 64 m), `exp`, `sun`, `hemi`,
`sundir` (world direction of the sun, default `-0.45,1,0.55`).

Model names the generator asks for (the sample used the review GLBs in project files `buildings-3d/`):
`Kit-<recipe>` (market-a/b/c, temple-a, shop-a, bakery-a, healer-a, forge-a/b, fountain-a, house-hero-a/b,
house-mira-a/b, villager-1..8) and props `hero-*`, `mira-*`, `market-*`. In the assets repo the released names are
`village-town/3d/building-<recipe>.glb.gz` and `<group>-<prop>.glb`; copy or rename them into `www/glb`. All of them use
one material on the shared atlas, so the page reuses the first material for every mesh (one texture set in memory).

## How a town is generated (order matters)

1. **Roads.** A cobble main road through the fountain plaza from edge to edge (control points jittered by angle, so it
   bends). A dirt branch leaves the plaza sideways. Two lanes leave the main road part-way, to the side the branch does
   not use, and a third lane may leave the branch. Each road is a Catmull-Rom curve sampled every 0.5 m with a width
   (main 5.2 m, branch 3.8, lanes 3 / 2.6).
2. **Landmarks, by zone.** `TOWN.landmarks`: market and temple on the plaza rim facing the fountain (if a big one does not
   fit the rim it falls back to a road near the plaza); shop, bakery, healer in the core (12–38 m from the plaza); forge at
   the edge (26–50 m). One of each; the recipe variant is picked by seed.
3. **Homes.** Hero and Mira houses once each, then 16 villager houses (never the same model twice in a row). Housing
   clusters toward the middle (acceptance falls off with distance), and about 30 % stand back 7–13 m from the road.
4. **Placing one building.** Pick a road sample and a side, put the door spot at the road edge plus a setback, turn the
   model so its `site.json` main door normal points back at the road, then test the footprint (GLB bounds as a turned
   box): inside the map, not on any road or the plaza, not on a footpath, and a margin from other buildings (1.9 m homes,
   2.3 m landmarks). Then draw the footpath door → nearest road edge (≤ 14 m) and reject it if it crosses a building.
   Site coordinates map to the GLB as x → x, y → −z; the turn uses three.js `rotation.y`.
5. **Yards.** Per building kind, `YARDS` gives a weighted prop pool and `COUNT` a range. Props go on the back and sides,
   sometimes beside the door (market stalls mostly in front), never on the door path, roads, plaza or each other. About
   half the houses get a fence run behind them.
6. **Roadside and plaza.** Lamp posts every ~17 m along the main road and branch, alternating sides; a sign post at each
   lane mouth; benches and planters around the plaza rim, kept off the road mouths.
7. **Trees.** A jittered grid: sparse between houses, thicker in open ground, a wood at the map edge; kept off roads,
   paths, props and buildings.
8. **Ground.** One flat painted texture: grass, trodden road edges, cobbles / ruts, footpaths, the plaza in rings, faded
   to the outer grass at the map edge.

## Checking a result

- Look at all **4 yaws** and at least one close view of the plaza and of a housing area. Backs and sides must look
  finished; doors must reach their path; nothing may stand on a road or a path.
- Count `stats.placed` vs `stats.wanted` (printed by shot.cjs). A seed that drops several houses means the map is too
  tight; raise `half` or lower margins rather than forcing overlaps.
- Compare two seeds side by side: they must read as different villages built from the same parts.

## Known gaps (16 Dec 2026)

- **Trees and lamp posts are placeholders** (simple shapes in render.html). No 3D tree or lamp asset exists yet.
- **Plain back walls.** Many house backs and sides are bare plaster without windows (see `examples/town-A-closeups.jpg`
  bottom right). With a rotating camera the kit needs details on every side.
- **Lighting.** One high sun fixed in the world (not camera-relative). The game's lighting direction is still open; the
  kit's own render.html lights from the back left, which darkens the faces the camera sees.
- The ground is painted on a 2D canvas for the preview only. In the game it must be drawn with WebGL (AGENTS.md rule).
- `YARDS` here is a copy of yard pools; kit.py v98.1493 now has per-type signature props and standing signs (`sign-<type>`).
  Switch the generator to those when the yards are wired up.
- Not done yet: editor loading/moving a layout, regional style per town, roads editable by control points, water, walls,
  NPC spots, collision export to the game.
