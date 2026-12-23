# Fernvale home zone – R18D approved-roof expansion

TalChor's source-of-truth visual target is the R18 sample cottage. The user approved the hero pilot roof direction on 21 Dec 2026. This package applies that direction throughout the requested home district; it is a review asset package, not a live game merge, nor a claim that the user has approved every building.

## Changed in R18D
- Hero: preserve the approved main sculpted roof; add matching smaller roof over the entrance and separate curved-roof woodshed.
- Mira house and bakery: master bell-cast roof, articulated scalloped tiles, swept timber fascia, integral eyebrow windows instead of box dormers, fitted plaster/wood gables. Preserve original eyebrow count and warm roof identity.
- Inn: three distinct wings with adapted concave roof geometry, continuous eyebrow dormers, fitted wood gables and original commercial façade.
- Mill: original windmill tower and sails, curved timber gables, tiled separate cross-roof and individually laid radial shingles on the bell-shaped tower cap.
- Temple: retain sacred monumental silhouette, cupolas and towers, gentler shallow main roof profile and coherent scalloped dome tiles.
- Chicken coop and woodshed remodeled to the same applicable roof language.
- All existing refined R18C assets retained (40 model meshes unchanged from R18C), with common scene material refinements and unchanged placements. Eight model meshes changed in R18D. Updated small roof moss clusters, timber/stone/tile patina, physical brick courses in Mira's lot, ground material in mill yard, and beveled paving edge variation. Retain field layouts, crop kinds, species, furnishings and actor scale.

## Technical checks
- 48 canonical GLB/site pairs. All imported, no missing textures/files in the preview, local collision blocks/floors/doors exactly equal to source game data in both GLB extras and site JSON. Static check, not a proof of live movement/height/door/occlusion tests. Original map layout preserved.
- coverage.json lists per-model technical checks and review evidence; existing R18C props/vegetation shown in the new scene but not independently user-certified.
- scope-audit.json, stats.json and renders record same-camera comparisons. Preview uses game orthographic angle and character calibration. Wide shot shows all six buildings; original exterior terrain/lots outside the selected zone are not part of the upgrade.
- One world color/depth pass; measured software render stats are not live gameplay FPS. Real GPU benchmarking, LOD/chunking and live walking/FX verification remain before integration.

## Reproduce and integrate
- Shared textures in r18-atlas/; model URLs relative to models/.
- layout.json: baked plan snapshot from game source revision 7d5b28d.
- builders/master_roof.py: actual approved master-derived hero roof. builders/talchor_roof.py: scalable roof profile preserving concave roof and eyebrow. builders/kit.py, hotel-r18.py, hero_house.py, garden.py: building-specific adaptations.
- Rebuild with python rebuild-r18d.py in package root with compatible game checkout adjacent at ../fixfern. If ao.so is absent compile provided builders/ao.cpp (g++ -O3 -shared -fPIC builders/ao.cpp -o ao.so). Python NumPy required. Source collision metadata required.
- Preview with bash run.sh day wide overview qa-mira qa-bakery qa-mill qa-inn qa-temple morning night; requires Node Playwright and Sparticuz Chromium, and game checkout for renderer, sprites and textures. The package includes model files, shared materials and scene harness. It does not include a game executable or merge into main.
- Port rendering paths and material/dressing logic into production scene with LOD/culling; validate actual gameplay, stairs and occlusion, real hardware performance and live FX before merge.

## Repository handoff
User accepted current direction except temple; temple must be redesigned. Review models are isolated at `assets/village-town/r18d-review` (asset repo), gzip-compressed, with external atlas. For the original package scripts, unpack those models and copy atlas into a working directory matching the README dependencies. `fernvale-r18d-review.html` is a relocatable browser review at game root, not the live scene. Production integration and full-city expansion remain open.

## Inside maps (sub-maps)
`python3 tools/buildings/fernvale-r18d/inside-build.py [part …]` builds the rooms' models (`builders/inside_kit.py` helpers, `inside_market.py`, `inside_forge.py`, `inside_home.py`, `inside_guild.py`, `inside_inn.py` furniture, `inside_hall.py` floor and wall pieces, `inside_walls.py` the walls, one manner for each place) into `assets/village-town/inside-r18/`.
Layout: `js/town3d/insides/<place>.json`. R20: sculpt them with `tools/buildings/clay/claypieces.py` into `inside-r20/`; the real town stands outside. View: `village-place.html?place=market`.
