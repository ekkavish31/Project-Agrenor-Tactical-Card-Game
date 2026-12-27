---
name: agrenor-town-gen
description: สร้างผังหมู่บ้าน/เมือง 3D ของ Agrenor อัตโนมัติจาก seed ด้วย tools/town (ถนนคดเคี้ยวก่อน · ย่าน · วางอาคารหันประตูเข้าถนนที่ใกล้สุดได้ทุกทิศ · ทางเดินจากประตู · ของตกแต่งลานตาม seed · ของริมทาง · ต้นไม้) แล้วเรนเดอร์ตรวจ 4 มุมกล้อง ใช้เมื่อขอเจนหมู่บ้าน/เมือง 3D ตัวอย่าง วางอาคาร kit ลงแผนที่ หรือปรับกฎผังเมือง ไม่ใช่สำหรับปั้นตัวอาคาร (ใช้ agrenor-building-kit)
---

# Agrenor town generator (3D village layout)

A town is **generated, then adjusted**: a seed gives roads, building spots, door facings, footpaths, yard props, roadside
props and trees. The output is plain JSON (a layout) that the editor can load and move things in later. Buildings and
props are the kit models made with the `agrenor-building-kit` skill (and `tools/buildings/villager.py`, `landmarks.py`).
Read that skill for how a model, its `site.json` and the shared atlas work.

Status (16 Dec 2026): **prototype**, street-row layout (dense and orderly) since the user's review on 16 Dec. It renders preview images only. Nothing in the game reads a layout yet, and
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
- **Dense and orderly (user, 16 Dec 2026):** the first sample read as empty and messy. Houses now stand **shoulder to
  shoulder along each street**, every box front on **one building line** per street side, door square to the road (no
  jitter), with a small even gap. Behind each house a **fenced back garden** the house's width (beds in rows, flower beds,
  a small orchard or a work yard), so neighbouring plots line up into strips. Lamps and street trees keep an even beat.
  Open ground between and beyond the houses becomes **crop fields** square to the nearest road. Don't go back to
  scattered houses with random turns and loose trees inside the village.
- Anti-clutter guardrails from the kit apply to yards: at most 14 props per building, door path kept clear.
- Shorthand: pmm = push, PR, merge; pmd = push, merge, deploy. Don't put generated towns into the game until the user says.

## Town themes from the 3D asset catalog (16 Dec 2026)

The user asked to wire the catalog (`js/asset-catalog-3d.js`) into the generator so each town varies but keeps its
realm look, and to make new 3D assets wherever towns still look repetitive.

- `tools/town/theme.js` → `themeFor(AssetCatalog3D, town, seed, {season})` builds a theme `K` from the catalog:
  landmark roles by size (`ROLES`: hamlet, village, town, capital, camp), one variant per role, homes = every house
  model that fits the town's style/biome/tier, yard pools per role from the props whose `with` names that role and
  whose `place` suits the yard (signature props first), plaza features (civic, signs, well, statue), the gate for
  the town's biome and size with wall or fence stubs, roadside pieces, field props (scarecrow, hay, cart), crop rows
  in vegetable plots (`garden-crop-*`), street trees and wood by biome and season, and the ground (`grass`, `snow`,
  `rock`, `dry`). `DEFAULT_THEME` keeps the old hand-made Fernvale prototype (Kit-* names).
- `generate(seed, info, { theme: K })`. Models a theme names but the page could not load are skipped.
- Render page: `r.html?town=<id>&seed=N` (copy `js/asset-catalog-3d.js` and `theme.js` next to `towngen.js`). Model
  names are catalog ids: gunzip `building-*.glb.gz` to `glb/building-*.glb`, copy every other `.glb` and
  `.site.json`, and `agrenor-atlas-v1/`, `agrenor-foliage-v3/`.
- `node shot.cjs www <seed> out '<views JSON or ->' town=<id>` (fifth argument = extra page query).
- Use a different seed per town; the same seed gives every town the same road shape.
- What looked repetitive in the first themed renders and was fixed by new models (batch 13): the big domed temple in
  every town (villages now get `building-chapel` / `building-chapel-north`; temple-a is town/capital only) and red
  Fernvale houses in snow towns (now `north-*` homes; warm-biome houses carry a biome list).

## Files

| file | what it does |
|---|---|
| `js/town3d/towngen.js` (moved 17 Dec 2026; `tools/town/towngen.js` re-exports it) | pure layout generator, no three.js: `generate(seed, info, {half, plazaR, theme, layout})` → layout; `loadLayout(name)`. Also `TOWN` and `YARDS` |
| `js/town3d/theme.js` | `themeFor(catalog, town, seed)` → theme from the 3D asset catalog |
| `js/town3d/layouts/<town>.js` | a fixed plan (only `fernvale.js` so far): roads, landmarks `fixed` (kind, model, at, face 'plaza' + r), `props` (stalls, trees) — the generator fills the rest |
| `js/town3d/scene.js` (`tools/town/scene.js` re-exports) | `loadModels` (GLB/.gz + site.json → MODELS, info) · `buildTown` (ground texture, instanced models per model × 24 m cell) · `townBlocks` (walk collision from site.json blocks) |
| `fernvale-3d.html` | walk test page on the site (not the game): hero sprite, 2:1 camera ×4 yaw, collision, fps/draws/tris |
| `tools/town/render.html` | loads the GLBs, runs the generator, paints the ground, places everything, `window.shot({yaw, cx, cz, ppu})` renders with the game's 2:1 map camera turned by `yaw` |
| `tools/town/shot.cjs` | headless Chromium (swiftshader): writes `layout-<seed>.json`, `info.json` (model bounds + doors, so `generate()` can be re-run in plain node to tune rules fast) and one PNG per view |
| `examples/` (this folder) | two sample villages, seed 1 (A) and seed 3 (B): overview, 4 camera angles, close-ups, layout JSON |

## Running

```sh
ROOT=$PWD; W=/tmp/town; mkdir -p $W/www/glb && cd $W && npm i three@0.170
cp -r node_modules/three www/three
cp $ROOT/tools/town/render.html www/r.html && cp $ROOT/js/town3d/{towngen,theme,scene}.js www/ && cp -r $ROOT/js/town3d/layouts www/ && cp $ROOT/js/asset-catalog-3d.js www/ && cp $ROOT/tools/town/shot.cjs .
# glb/ files are named by catalog id (building-*.glb gunzipped, props/trees as they are)
# models: <name>.glb + <name>.site.json in www/glb (names below); gunzip the .glb.gz files. From the assets repo:
A=$ROOT/../agrenor-assets/village-town/3d   # or $ROOT/assets/village-town/3d
for f in $A/building-*.glb.gz; do n=$(basename $f .glb.gz); gunzip -c $f > www/glb/Kit-${n#building-}.glb; cp $A/$n.site.json www/glb/Kit-${n#building-}.site.json; done
cp $A/*.glb $A/*.site.json www/glb/; cp -r $A/agrenor-atlas-v1 $A/agrenor-foliage-v1 www/glb/
# fast loop without the browser, once info.json exists: node -e "import('./www/towngen.js').then(m => console.log(m.generate(1, require('./out/info.json')).stats))"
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
   bends). A dirt branch leaves the plaza sideways, and a third lane may leave the branch. Each road is a Catmull-Rom curve sampled every 0.5 m with a width
   (main 5.2 m, branch 3.8 / 3.4, lanes 3 / 2.6). Two lanes leave the main road square to it (one to each side, so both halves get streets) and only bend after their
   first stretch; a shorter second branch leaves the plaza opposite the first (75 %).
2. **Plaza landmarks**: market and temple on the plaza rim facing the fountain (a big one that does not fit falls back to a
   road near the plaza).
3. **Street rows.** Every road side is walked in metres from its start. At each step the next building is chosen: shop,
   bakery, healer join the row while it is within 32 m of the plaza, the forge past 26 m, the hero and Mira houses
   anywhere past the plaza ring, otherwise a villager house (never the same model twice in a row). The building turns
   square to the road; its door spot is set so the **front of its box** (porches and side wings included,
   `geom().front`) sits on the street's building line (main road 1.4–1.9 m back from the road edge, lanes 1.1–1.6 m).
   Row neighbours may stand 0.4 m apart (landmarks 0.9); any other building (another street, a back) keeps 1.6 m.
   The walk stops at the village radius `villageR` (default 0.74 × half) or `TOWN.villagers`. A failed spot moves on
   0.8 m. Whatever landmark found no place in a row is placed the old random way (`tryPlace`).
4. **Placing one building** (`fit`): turn the model so its `site.json` main door normal points back at the road, test the
   footprint (GLB bounds as a turned box): inside the map, not on any road or the plaza, not on a footpath or plot, and
   clear of other buildings. Then the footpath door → nearest road edge (≤ 14 m), rejected if it crosses a building.
   Site coordinates map to the GLB as x → x, y → −z; the turn uses three.js `rotation.y`.
5. **Back gardens.** Behind each house a plot as wide as the house (depth 6–8.5 m, else 4.5 or 3.2 m if tight), not on
   roads, paths, buildings or another plot. Fences are no longer put round every plot: since v98.1514 `fencePlan()` decides which yards get one (see 'Fences' below).
   neighbour already has. Kinds: `veg` (`kit-garden-bed` grid, dug soil), `flower` (`kit-flower-bed` / lupins in a row and
   a bench), `orchard` (small round / blossom trees in a row), `yard` (woodpile, woodshed, barrels, wheelbarrow … along the
   back fence). Ground under the plot is painted (soil, mown lawn or packed earth).
6. **Yards.** Landmarks keep their themed `YARDS` pools and `COUNT`. Houses get only 1–3 small props by the door or the
   side walls (the plot holds the rest).
7. **Street furniture.** `street-lamp-post` every 14 m on alternating sides of the main road and branch; street trees on
   an even beat (9–10 m) at 1.4 m off the road edge, one species per street, only where the frontage is open; a signpost at
   each lane mouth; the plaza ring alternates planter, bench, lamp.
8. **Fields.** Up to 11 rectangles (12–20 × 9–14 m) square to the nearest road, in open ground from 16 m out; crops
   `wheat`, `green` or `soil`, painted as rows.
9. **Trees.** Real tree GLBs (oak, broadleaf, round, pine, fir, conifer, a few old oaks and autumn trees) on a jittered
   grid: none loose in the village, a few in big open gaps (> 12 m from a building), a wood beyond the village edge.
10. **Ground.** One flat painted texture: grass, fields and plots, footpaths (under the roads so their ends tuck in),
   trodden road edges, cobbles / ruts, a thin kerb line on both road edges, the plaza in rings, faded at the map edge.

## Checking a result

- Look at all **4 yaws** and at least one close view of the plaza and of a housing area. Backs and sides must look
  finished; doors must reach their path; nothing may stand on a road or a path.
- Count `stats.placed` vs `stats.wanted` (printed by shot.cjs). A seed that drops several houses means the map is too
  tight; raise `half` or lower margins rather than forcing overlaps.
- Compare two seeds side by side: they must read as different villages built from the same parts.

## Known gaps (16 Dec 2026)

- Houses are one row deep. Long stretches of road with landmarks on them (market, healer) keep a bare frontage; a
  second row behind the gardens (back lanes) would add density if a town must look like a city.
- Village houses are ~21–23 per seed at half 64. Roads near lanes and the plaza fail many row spots; see `info.json` loop.
- **Plain back walls.** Many house backs and sides are bare plaster without windows (see `examples/town-A-closeups.jpg`
  bottom right). With a rotating camera the kit needs details on every side.
- **Lighting.** One high sun fixed in the world (not camera-relative). The game's lighting direction is still open; the
  kit's own render.html lights from the back left, which darkens the faces the camera sees.
- The ground is painted on a 2D canvas for the preview only. In the game it must be drawn with WebGL (AGENTS.md rule).
- `YARDS` here is a copy of yard pools; kit.py v98.1493 now has per-type signature props and standing signs (`sign-<type>`).
  Switch the generator to those when the yards are wired up.
- Not done yet: editor loading/moving a layout, regional style per town, roads editable by control points, water, walls,
  NPC spots, collision export to the game.

## Fixed plans and the walk page (17 Dec 2026)

- User rule (17 Dec 2026, replaces an earlier one): Fernvale 3D puts every place where the game's 2D village has it
  (`js/village-layout-v67.js` places x/y %, facing SW/SE, roads) and looks like the prologue pictures
  (`assets/new-game-prologue/images/fernvale-square.webp`). The old illustration `v03/village-map.webp` was deleted at the
  user's request: never use it again. Decor, density and a few extra outer houses may differ.
- Frame: `js/village-grid.js` project(u, v) = (2240 + (u − v)·28, 1232 + (u + v)·14) on the 4480 × 2520 map; ground
  x = u·1.19 m, z = v·1.19 m (same 2:1 camera). SW facing = door to +z, SE = +x. Hotel V5 / Guild V1 load from their
  own folders through the plan's `files`.
- Render: `node shot.cjs www 17 out '[{"name":"ov","yaw":0}]' "town=fernvale&layout=fernvale"`; stats report `fixed` and
  `missed` (a landmark that found no room — nudge `at`, or for `face: 'plaza'` raise `r`).
- Plan options: `tidy: <m>` runs hanging road ends (not gate ends) on along their own line to the next road within that
  distance (the 2D roads stop short); `reserve: [{ at, h: [hx, hz], wood }]` keeps land free of homes, plots, fields and
  props (Fernvale: a light wood west of the heroes' home, kept for a farm later — user, 17 Dec).
- Fernvale uses its own -fv shop, market, forge and healer (kit recipes `*-fv`, sized to the 2D footprints in cells:
  shop 16×13, market 15×16.5, forge 16×16.5, healer 23.5×13.5; 1 cell = 1.19 m). Kit `attach` fixes props to a building.
- Landmarks unique to Fernvale carry `only: ['fernvale']` in the catalog, so themes never pick them for other towns.
- The walk page `fernvale-3d.html` is a test page (user chose "separate page first", 17 Dec). Do not wire 3D towns into
  the game map until the user says.

## Fences (v98.1514 · 17 Dec 2026)

`fencePlan()` in `js/town3d/towngen.js` runs after the back gardens. Order: `fence: {type, shape}` on a plan entry > the
building's role (`FENCE_ROLES`: inn/hall iron court, temple iron ring, guild stone court, smith wood court, farm rail paddock …)
> the owner's `job` (`FENCE_JOBS`) > an ordinary house by tier (`FENCE_TIER` 20/30/40/50 %). Cap 45 % of houses, ≤3 house
fence kinds (`K.fences.house`, from the catalog in `themeFor`, or a plan's `fences`), one kind per street. Shapes: front, back,
ring, court, side (a walled yard beside the building), paddock; a shape that does not fit falls back to a smaller one. Pieces:
4/2/1 m, `-post` on every corner and open end (a little stouter than a piece's own post), `-gate` where the footpath crosses.
Kinds: picket wood rail iron stone (walls.py) and hedge (trees.py, no posts). Check: `node tools/test-fence-plan.cjs`.

## Land plots (v98.1517 · 18 Dec 2026)

User ask: every plot gets a defined, decorated lot that suits the place (random fence, surface by region, decor, dense detail).
Since v98.1521 the order is `lotBoxes()` → `fencePlan()` → `lotPlan()` (see 'Tidy plots' below). `lotPlan()` in `js/town3d/towngen.js`: one rectangle per building, square to it, from the front strip
(to 0.3 m off the road) over the house and its back garden, never overlapping another lot, building or garden. Each lot has
`surf`, optional `apron` (front strip), `edge` (fence · kerb · brick · stones · flowers · hedge · logs · none) and `mood`;
its footpath gets `mat`. Looks per region: `LOT_LOOKS` in `theme.js` (key = biome snow/mine/forest, else style, else
lake/coast, else talchor); decor by mood and spot (front row under the windows, door pair, front corners, side, back):
`LOT_DECOR`, filtered by the town's catalog (snow towns drop flowers). Painted by `lotPainter` in `scene.js`. Layout output:
`lots`, `paths[].mat`, props with `lot: true`. Check: `node tools/test-town-lots.cjs`.

## Tidy plots (v98.1521 · 18 Dec 2026)

User ask: buildings, small props, ground and fences of every plot in the right, fitting place, tidy.
- `lotBoxes()` makes every lot first: as wide as the house (and back garden), then all lots widen together 0.1 m a step each
  side until they meet a neighbour lot, building, road (0.25 m) or the square. Row neighbours share one boundary, no sliver.
- `fencePlan()` tries the shape on the lot edge first (`lotLines`, 0.12 m inside): front/court = front edge + returns to the
  house front, back = sides + back edge behind the house, ring = whole rim. A plain house fence (`why` house/job) that does not
  fit its lot is left out. A plan/role fence that needs the old free shape keeps it and the lot is reshaped to the fence.
- Yard props (step 5) stay inside their lot, off fence lines, square to the building (no jitter). Lot decor avoids fence lines.
- Houses in a row ≥ 1.1 m apart; buildings of other streets keep `BACK` = 2.2 m of grass; street/wood trees never in a lot.
- Check: `node tools/test-town-tidy.cjs --report` (per town: tight houses, slivers, props outside lot, fences off the lot
  edge, skewed props, trees in lots — all must be 0).

## Drawn towns in R20 (v98.1581 · 23 Dec 2026)

The eight Talchor maps are not generated: `js/town3d/layouts/talchor.js` holds each plan (streets, places with size and facing, houses,
`scape`, `courts`, `fields`, `pieces`, `trees`). User's rules: Fernvale's standard, but every town its own centre (no fountain square everywhere)
and areas from its lore; show a new plan as a diagram first.
- `scape` (js/town3d/scape.js) shapes the ground: `water` (line / ell / poly, `hard` = quay edge), `far` sides, `terr` (terraces with ramps),
  `cliffs`, `mouth` (tunnel). It re-meshes the ground, lifts what stands on it, and closes water and rock to walkers; a deck (bridge, pier) opens it.
- Pieces for it: `scape-*` models (builders/scape_r20.py): bridges, piers, quays, retaining wall, stairs, rails, crane, boats, bonfire, beacon, wash-house.
- `free: true` on a piece = it stands in water or overlaps on purpose. A place id of the 2D plan needs an entry in `places` or `spots`, else it is lost (quests use `at:`).
- After a change: `bash tools/town/finish-town.sh <town[~district]>` (bake, dress-town.py, fix-overlaps, check-trees, clear-rest; 5 to 12 min a town, two at a time),
  then `node tools/check-town-doors-3d.cjs <town>` and pictures with `node tools/town/shot-town.cjs`. A plain rebake loses the dressing.
- Buildings in clay: rebuild-town.py for kit houses, else claypieces.py straight on the `3d/` model; put the name in `PIECES` (clay-sculpt.js).

## Ground and wild plants per region (v98.1617 · 24 Dec 2026)

Every town except Fernvale gets its ground from `js/town3d/realm-ground.js`, at load time (no rebake, no new assets).

- `realmLook(L)` picks one of 8 looks by town id: talchor, forest, mine, snow, coast, lake, steppe, river. A look holds the stone, kerb and leaf colours, the ground textures and the plants. It is null for Fernvale (no `scape` in its plan) and with `?ground=0`. Fernvale's ground is approved by the user: keep it null there.
- A new town: add its id to a look. A new region: add a look.
- Laid yards (slate, sandstone, terracotta, tile) are set stone by stone by `layYards`, never a flat print. The central square's own stones win: nothing grows inside it.
- `plantWild` puts plants in drifts, not evenly. Snow heaps go only on snow or wild ground, never on paving.
- Plants (v98.1639): modelled leaf by leaf in `tools/buildings/flora-r20/species.py` (vertex colours, material `Agrenor | flora`, no picture). Add one: a function there, a name in `SPECIES`, `python3 tools/buildings/flora-r20/build.py <model>`, `node tools/town/list-r18-models.cjs`, then its place in `js/town3d/flora3d.js` (`SHRUBS` bushes, `KIND`/`MORE` drifts, `BEDS` planted rows, `WATER`, `FIELD_PLANTS` battle). Wild clumps stay under about 700 triangles, shrubs under about 6,000. Tree leaves and bark: `tools/buildings/foliage-r20/` (bake.cjs, then atlas.py). `?flora=0` compares.
- Pots, boxes, beds and hedges (v98.1647): the container is a clay model without plants (`bare_…` in `fernvale-r18d/builders/props_r20.py`, then `clay/claypieces.py`, needs scipy, scikit-image and fast-simplification), what grows in it is `flora-in-<look>` (`tools/buildings/flora-r20/pots.py`). `POTS` in `flora3d.js` says which looks a container has and in which land; a plan's prop becomes `mira-planter+planter-tulip` and `loadModels` puts the two together. A plain `mira-planter` gets the first look. `HEDGES` picks the hedge of a land (box, bloom, copper, olive, yew; snow has its own). Keep a fill under about 12,000 triangles, hedges near 1,300 per metre.
- Check one map per look beside Fernvale at the same zoom, by day, and compare against `?ground=0`. Watch for blown-out snow and for green rims beside snowy roads.
- Snow towns: `winterPlan(L)` swaps the green garden models for their `…-snow` twins (map `WINTER`). A new garden prop used in a snow town needs a twin there.
- Streets per town (v98.1686): table `STREET` in `realm-ground.js` (ashlar, setts, boards, pebbles, brickearth), laid by `layStreets` instead of the common cobbles; a town not in the table keeps the cobbles. Compare with `?streets=0`.
- Garden walls and fences per realm (v98.1686): `js/town3d/realm-fences.js` swaps the plan's low stone wall and clipped hedge, lot by lot, for `scape-fence-<realm>-<a|b>` (builder `fences_r20.py`, five pieces each: 4, 2, 1 m, post, gate). A new design keeps the footprint of the stone wall. Compare with `?fences=0`.
- Homes that differ from the town camera (v98.1686): colours per house in `HOUSE` (clay-sculpt.js; `wallLight` lifts walls that the baked shade left dark); big roof pieces, doors and chimneys per home in `builders/nuance.py` (Haven) and `builders/nuance_realms.py` (Nulasa, Nirasa, Nolasa, Palasa). After a rebuild copy the new `fx` into both site.json files. Check with same-angle before and after pictures, not only the model sheet.
- No exact rectangles (user, 27 Dec 2026, v98.1686): yards, plazas, fields, quays and piers must not end in ruler-straight square edges, yet the plan stays readable. `js/town3d/soft-edges.js` does it when the page opens, so a drawn plan may keep plain boxes: `softLots` (own radius per corner, stays inside its box, joined to streets), `softWater` (round corners, bowed shore, quay stones re-laid; the old line holds at piers, bridges, streets), `softPiers` (a single pier of 4 pieces or more bends). Anything that asks 'is this point on the yard' must use `courtDist`. Compare with `?soft=0`; test: `tools/test-soft-edges.cjs`.

## Small props in R20 (v98.1620)

- Small props, walls and gates are sculpted in `tools/buildings/fernvale-r18d/builders/props_r20.py`: `SOLO` holds the hand-made ones, `WINTER` the snow twins, the rest run the old builder with its shapes patched.
- Build with `rebuild-town.py` (list `PROPS` / `SNOWY`), make the clay GLB, publish to the assets repo, run `node tools/town/list-r18-models.cjs`, and add the name to `PIECES` in `js/town3d/clay-sculpt.js`.
- Look at them side by side: `COLS=6 TILE=320 node tools/town/sheet-models.cjs out.jpg <model>…` (`OLD=1` shows the older model).
