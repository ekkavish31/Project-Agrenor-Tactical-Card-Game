# Fernvale R18 district standard

The user has designated the R18 sample cottage as the Master Art of TalChor. It supersedes Hotel V5 as the visual quality ceiling for all TalChor buildings and scene dressing; retain Hotel V5 technical contracts. R18 is all-or-nothing: no partial checklist, no one-house showcase masquerading as an upgraded zone. Building architecture/model and texture are the highest priorities. Preserve the regional hand-painted miniature fantasy RPG appearance, not generic photorealistic or untextured low-poly art. Higher detail is not merely more triangles.

## Reference and source of truth

- R18 reference renders: `Fernvale-R18-day.png`, `Fernvale-R18-morning.png`, `Fernvale-R18-night.png`, `Fernvale-R18-street.png`.
- Whole-district example: `Fernvale-District-R18-overview.png`, day/night/plaza counterparts.
- Home district full-scope review candidate: `Fernvale-Home-R18C-assets.zip`, R18C day/morning/night/overview PNGs in saved files. It has all 48 model IDs, six remodeled buildings, dedicated roof/dome builders, foliage models, road/lot/field dressing, atlas, exact layout snapshot, coverage audit and review harness. Reuse the package for concrete work rather than recreating or relabeling old flat assets. R18B is a historical partial iteration, not the current target. R18C is a review candidate, not a live merged or automatically art-approved game update.
- Read actual current game checkout and asset catalog; for Fernvale at the example snapshot inspect `js/town3d/layouts/fernvale-plan.json`, `fernvale.js`, `js/town3d/scene.js` and `assets/village-town/3d/`. Re-resolve these paths against current source. Do not hardcode pilot coordinates for unrelated districts.

## Mandatory building master-art comparison

Use the sample cottage in `Fernvale-R18-day.png` and matching views as the approved design language: elegant swept/eased roof silhouettes and eaves, articulated ridge and fascia, individually curved and varied overlapping small tiles, recessed and shaped window bays, legible framing with sculpted timber braces, varied hand-hewn masonry, layered plaster and wood, and restrained organic growth. Translate these features to the function and unique form of each building (cottage, inn, mill, bakery, temple); do not copy the cottage silhouette to every building. Audit existing old models even if they already use the Hotel atlas. Do not simply recolor old geometry or reuse texture-only shaders and call it R18. Compare detail at identical gameplay zoom and a closer elevation for each building; geometry and texture must BOTH pass.

### Locked approved roof standard (21 Dec 2026)

The user approved the latest hero-house pilot `Fernvale-Hero-MasterRoof-day.png` / `Fernvale-Hero-MasterRoof-pilot.zip` as the direction for TalChor, after rejecting R18C's mostly straight roof and separate box dormer. Keep the original R18 sample cottage as the overarching Master Art; use this approved adaptation as the execution standard on the hero footprint. The actual source-cottage roof functions and hero transform are bundled in `scripts/master_roof.py`. Use them with the compatible `agrenor_parts.py` from the pilot/full building package (shared vertex/face/UV/part primitives). For other buildings use `scripts/talchor_roof.py`: `surface(backend,w,d,z,s,tile,brows,wallhalf)` returns the profile; `gable_fill(backend,L,z,profile,y)` closes matching curved gables. Preserve the original door/footprint, maintain distinctive roof architecture/number of wings, cross-gables and sacred domes, and keep separate structures separate. Do not paste the cottage onto every building.

- Preserve the master concave slope (power 1.51), increasingly shallow section near the eave, lifted gable ends, continuous eyebrow dormer (not a separate cuboid), artfully swept fascia, rounded ridge caps, and irregular arc-length-spaced overlapping moulded tiles. Rebuild intersecting gable infill and old straight timbers to match. Use smaller/gentler profiles on secondary canopies and shallow monumental roofs. For a dome, retain its distinct radial silhouette and articulate separate scalloped roof tiles.
- Match roof colors to the architecture: hero master green `3c5541 4d6247 52694a 394e40 45624c 607151 465744`, aged terracotta `874b39 9c5940 a96647 82513f 986149 7d4938 9f6b4b 91583e` and matching ridge/wood/stone palette. Preserve pigment variation, physical tile overlap, continuous UV island, age/moss detail, relief and roughness. Retain the approved hero silhouette; use restrained surface refinements only. Do not oversaturate or cover the whole roof with moss.
- Re-render identical camera and close-up per model after changes. Do not claim the rest of the district is approved just because the hero pilot is.
 
## Art recipe

1. Keep the original silhouette, roof color, usable door location, local footprint and camera. For close review use the actual game's orthographic azimuth 45°, elevation 30°, and calibrated actor size. In the R18B harness gameplay zoom was 65.466 px/world unit on 1600×1280; overview 24. Treat these as test presets, not universal game-size constants. Never hide quality problems by changing zoom or actor scale.
2. Shared hand-painted material atlas: painted albedo (sRGB), relief/normal and roughness (linear data), emission and foliage. Maintain UV region conventions when swapping atlases; tile grain and wood grain follow geometry. Add multiple scales of patina: tile-by-tile pigment variation, warm/cool variation, damp stone near ground, worn timber and small lichen/moss. Preserve green roofs vs terracotta and masonry identity. Avoid generic noise or uniformly bright moss. Use bevels, individually overlapping curved shingles, recessed windows, sill/trim depth and convincing contact shadows. Retain geometry already at target quality only after inspecting it at matching scale; document the evidence per asset. If architecture is below master, improve its roof form, structural detailing, material relief and distinct architectural identity before proceeding.
3. Layer real low-relief organic details: small irregular moss patches sampled on upward-facing roof triangles in the correct material region, clustered grass blades and rosettes, sparse wildflowers, small pebbles and varied vegetation with soft silhouettes. Do not cover all surfaces, block doors, new paths, crop plots or existing interactive props. Seed placement and retain consistent coverage across chunks. Select meaningful household props, e.g. wood pile, workbench, chopped logs, planter and vegetable beds around the hero house. Keep the middle of a playable yard clear. Keep existing tall trees or shrubs that satisfy quality.
4. Preserve the actual road centerline, width and crossings. Use smaller irregular interlocking beveled flagstones, subdued joints and a controlled kerb. Clip paving to the baked corridor and avoid blockers. Do not replace the route geometry with decorative strips. Blend worn dirt, grass/clover/moss and contact shading using world coordinates and masks rather than hard rectangular ground patches. Use real low soil furrows within source field footprints. Do not swap crop types or field gameplay.
5. Use physically coherent morning/day/night lighting presets. Warm directional sun or cool blue-violet moon, hemisphere ambient and subtle bounce, soft contact shadows, restrained warmth from windows and lanterns. Limit active point lights to nearby sources; lower daytime emission so windows do not read as overexposed. Avoid flattened contrast, excessive bloom and overly dark unplayable nights. Day/night changes must not alter geometry or route visibility.

## Runtime recipe

- Maintain local `blocks`, `floors`, `doors` and custom GLB node extras. Preserve original values for pure visual passes. Regenerate visual-only FX/cloth metadata when mesh indices change. Keep navigation separate from decorative ground cover and ensure large solid new objects have correct collision.
- Batch instanced repeated elements by geometry/material; use shared atlases and deterministic seeds. Keep one full world color + depth render to an HDR target, then perform depth-aware miniature focus, light contact AO, grade/tone mapping in a screen-space pass. R18 example reduced focus blur samples 24→12 and AO taps 16→8 after visual comparison. Preserve depth (e.g. copy sampled scene depth with fragment depth) for separately composited alpha-cutout character sprites; keep the focus area, UI and active sprites sharp. Do not rerender the entire 3D world to composite actors. Test alpha cutout, occlusion behind roofs/walls, camera movement and resize. Supply graceful lower quality/disabled post-processing fallback for unsupported hardware.
- Chunk/cull paving, grass and props; use distance LOD and a limited nearby light pool. Do not scale the high-detail preview's entire mesh budget blindly to the complete city. Cache/reuse resources. Do not promise gameplay FPS from software-rendered stills.

## Mandatory complete scope gate

Inventory all model IDs actually visible or loaded in the requested zone (including neighboring buildings, fences, gates, props, trees and gardens), all reused assets, and non-model scene layers. For each ID record architecture/shape, material/texture, detail, collision/occlusion, gameplay-scale comparison and disposition (upgraded / already matches with evidence / not yet passing). For each scene layer record roads/kerbs, ground, field, plants, lighting by time, shadows/AO, character read and performance. Any failed or unreviewed item blocks a claim of complete R18. Present an incomplete result as a prototype and list the precise gaps. An unchanged old asset can pass only with positive visual evidence, not because it is absent from the change list. Do not selectively perform only a few criteria, regardless of how good the focal building looks.

## Completion gate

- Compare same-camera before/after, full block overview, morning/day/night, plus hero-sized close view. Check building identities, roof patterns, material coherence, nonblockage of entrance and road, shadows, maps and textures. Include original game sprites and unchanged scale.
- Validate all new GLB imports, material/atlas paths, site/embedded metadata, triangle totals and missing assets. Check collisions by equality for visual-only assets and by live diagonal walking, entrance triggers, stairs and sprite occlusion at integration time. Separate preview static checks from actual gameplay tests.
- Include an explicit benchmark at identical resolution/camera and scene contents: visible buildings/props, triangles, draw calls, world passes, GPU/frame timing where available. Example R18B home district: 34 packaged refined GLBs (33 applied overrides plus hero house), 6 buildings, 85 placed props, 16 trees, no missing model IDs in the prototype; 2,123 stones, 818 grass clumps, 123 flowers, 314 roof moss patches; gameplay view ~1.147M triangles/59 reported world draw calls, overview ~1.692M/94, one world color+depth pass. These are observed pilot counts rather than production budgets. R18 independent software-render test showed the one-world-pass approach improved median times over the two-pass setup; do not equate these timings with live FPS.
- For handoff, include separate GLB/site pairs keyed by canonical asset ID, common atlases, deterministic builders/scene code, layout snapshot and test report. Document remaining dependencies and what must be ported into the shared game renderer. No claim of integration until the actual game is changed, tested and its revision verified.

## R18D handoff (22 December 2026)

The user approved the latest district art except the temple, which must be redesigned to belong to TalChor. The old monumental dome design is not an approved template. Source and audit: `tools/buildings/fernvale-r18d/`; all 48 review models and shared atlas in `agrenor-assets/village-town/r18d-review/`. The review page is separate from the live village, pending runtime tests and whole-city expansion.

## Whole town and home farm (22 December 2026, approved by the user)
Live in the game's 3D town since v98.1546 (`village-3d.html`; `?r18=0` or localStorage `fernvale-art-v1` = `classic` shows the old town, `?farm=repaired` the repaired farm).
- After any change to the review models or layouts, run `python3 tools/buildings/fernvale-r18d/publish.py`: it packs the models into agrenor-assets `village-town/3d-r18/` and writes `js/town3d/layouts/fernvale-r18-wild.json` / `-repaired.json`. The ground dressing and shaders of the live page are in `js/town3d/r18.js`, separate from the review page's copy.
- A site.json with an empty `blocks` list means walk-through (weeds, crops, soft shrubs).
- `fernvale-r18d-review.html?group=town` shows the whole town; `&box=x0,x1,z0,z1` limits it, `&farm=wild` / `&farm=repaired` shows the heroes' home farm in its two states.
- Models: agrenor-assets `village-town/r18d-review/models/`. Rebuild with `tools/buildings/fernvale-r18d/rebuild-town.py <ids>`, then `proportions.py bake` for the buildings in its table.
- Layouts: `art-production/fernvale-r18d-layout.json` (town) and `-farm-wild.json` / `-farm-repaired.json` (the same town with the farm, written by `farm.py`, which runs last).
- Layout order: `proportions.py layout` → `turn-buildings.py` → `fill-lots.py` → `fix-overlaps.py --keep-fences` → `farm.py` → `check-overlaps.py`. The first step starts from the layout at commit d23b3fde.
- Farm data for the game: `farm` in each farm layout holds the state, fence corners, gate and the 10 × 7 crop field (centre, columns, rows, tile size). Everything to clear carries `clutter: true` in `props` and `trees`; pieces on crop tiles also carry `onfield: true` in `props`. Ruins are `farm-barn-ruin` and `farm-coop-ruin`, at the same place and angle as `farm-barn` and `farm-coop`.
- The user's rules: houses face the square or the street to it; plots reach the street; plaza seats are separate two-seat benches, never one long curve; sizes are judged by doors and windows against a character (2.5 m read, 2.75 m door opening).

## R19: clay miniature look (22 December 2026, named and approved by the user)

R19 is the R18 models drawn with `js/town3d/clay.js`; no model changes.

- `clayWalls` (atlas materials and set stones), `clayLeaves` (leaf cards), `clayGround` (the r18.js ground shader): calmer paint, hand-pressed lumps, walls slightly out of true.
- `makeLens`: smooth edges, corner shade, warm tones, blur at the top and bottom of the screen. Characters (layer 1) and lamp glow (`lens.late`) are drawn after it and stay sharp.
- Paving stone tops stay under y 0.1, the height of the lamp light on the ground (`poolY`), or their centres turn dark at night.
- Set stones share one winding in `pavingStone`, or their rounded normals flip and they turn dark.
- The town camera is 0.68 of the standard zoom, never under 30 px a metre: closer loses the miniature feeling.

## R20: macro photograph (23 December 2026, named and approved by the user)

R20 is R19 plus a low camera, blur by true distance, readable leaves, and models sculpted piece by piece. The goal is the Elden Ring tilt-shift look: the camera and the depth make the miniature, more than the textures do. The whole town has the camera, blur and leaves. Sculpted models exist for every building of Fernvale and for its props (trees, bushes, crops, `war-banner` and `hero-shield` are not sculpted). The reference for a building is its present 3D model, with the item shop and the forge as the bar, never the old 2D pictures.

Camera and blur (`village-3d.html`, `makeLens` in `js/town3d/clay.js`):

- The camera looks down 24° with a 30° perspective lens (`TILT`, `MACRO`). The R19 camera was about 39° and flat. 18° shows more depth, but trees hide the hero.
- Blur follows the distance from the hero, not the height on the screen. Behind: sharp for 3 m, then slowly softer, at most 0.30 m. In front: only what stands nearer than the ground at the bottom edge of the screen (a roof or crown that gets in the way). All ground one can walk on stays sharp, or the game is hard to play.
- Characters stay 2D and sharp. Leaves in front of the hero open a hole (`seeThrough`). Lamp glow is drawn inside the photograph.

Leaves (`clayLeaves`): never blur the leaf cards into each other. The leaf's shape is what tells the trees apart. The picture's own light and dark becomes relief, with a dark seam between leaves. Do not sculpt crowns: melted lumps and leaf-by-leaf models were both tried, looked worse than the cards and cost far more.

Sculpted models (`tools/buildings/clay/claypieces.py`, loaded by `js/town3d/clay-sculpt.js`):

- Round every tile, beam, brick and frame by itself, so the joints stay. Never melt a building into one lump: lattice windows, wood grain and brick edges disappear.
- Keep the painted atlas as a dark wash in the grooves and calm the colour inside each piece.
- Rebuild the shop: `mkdir -p /tmp/src && AGRENOR_CLAY=2 python3 tools/buildings/fernvale-r18d/rebuild-shop.py /tmp/src shop`, then `CLAY_SRC=/tmp/src python3 tools/buildings/clay/claypieces.py <out> building-shop-fv ...`. Put the `.clay.gz` files in the asset repo at `village-town/3d-clay2/` and add the names to `PIECES`.
- Rebuild the forge: `python3 tools/buildings/fernvale-r18d/rebuild-forge.py`, then `CLAY_SRC=/tmp/forge-r20 python3 tools/buildings/clay/claypieces.py <out> building-forge-fv forge-anvil …`. Its builder `builders/forge_r20.py` is the pattern for the next building: run the old recipe, replace only the weak parts (hearth, chimney, floor, posts, sign, tools), keep doors, steps and collision, and make each yard piece its own asset. `forge-yard.py` places the pieces in the three layouts; then run `publish.py <pieces>`, `check-overlaps.py` and copy the clay files.
- Check a new building by day, by night and with the camera turned once. A `glow` marker on top of a `fire` marker burns the picture out at night: keep one of them. Dark iron needs a pale board behind it to be seen from 24°, and tools must hang below 1.9 m or the eave hides them.
- `PIECES` is by model, not by place: crates, barrels, sacks and fences sculpted for one yard change everywhere in Fernvale.
- Rebuild any other building: `AGRENOR_CLAY=2 python3 tools/buildings/fernvale-r18d/rebuild-town.py -o /tmp/r20 <models>`, then `CLAY_SRC=/tmp/r20 python3 tools/buildings/clay/claypieces.py <out> <models>`. `builders/r20.py` adds what R20 asks of a house: large tiles, a rubble chimney, one craft on a free wall that tells who lives there (`CRAFTS`), and no window cut by a roof. The run prints whether the collision is still the same. Props need only `claypieces.py` on their R18 model.
- The other Talchor towns' own buildings (inn, shop, forge, healer, guild, market, temple, landmarks) go through the same command; `builders/talchor_towns.py` holds what they need on top. The swept slope is lower than the straight one it replaces, so a wall top, gable core, cornice or porch of the old builder can poke through: cut it to `Profile.height`, or patch the old line in `FIXES`. Name the owner's wall things in its `CRAFTS`. Look at the back too, because the map turns.
- Run the temple, hotel, guild and healer at most two at a time: four together run out of 15 GB of memory.
- Files are `.clay.gz` (`tools/buildings/clay/pack.py`, read by `js/town3d/clay-pack.js`), about 43% smaller than the same model as `.glb.gz`. Cloth that waves (`site_fx`) stays unsculpted at the end of the file.
- Thin sheets break: flat cloth hanging against a pole and nested thin discs come out torn. Look at every prop beside its R18 model, and leave such a model out of `PIECES`.
- The website ships every other town model packed (`tools/glb-pack.cjs`), so a new R18 or plain `.glb` costs the site about half its size on disk.
- The 131 files take 96 MB (houses 1.3 to 3.2 MB, temple 7.9, hotel 7.1) and a view of the town draws about 20% more triangles than with R18 houses. Check `node tools/build-site.cjs --check` before adding more: the site must stay under 1 GB (Pages counts 1,000,000,000 bytes, about 953 MiB).

Switches for comparing: `?dof=0` old camera and blur, `?blur=.6` lighter blur, `?leaves=0` R19 leaves, `?sculpt=0` R18 models, `?el=` camera angle. The low setting (`?q=low`) keeps the R18 models.
