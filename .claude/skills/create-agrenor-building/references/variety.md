# Variety standard for buildings from one family (user rule, 18 Dec 2026)

Fernvale Hotel V5 is the approved original for the inn family. Another town's version must differ from
Fernvale and from every other town in **all** of the first five points. A colour-only change does not count.

1. **Colour by region:** stone, timber, plaster, tiles, shutters, cloth and chimney follow the town's realm and climate (`palette`).
2. **Structure:** a different plan (L, U, T, long hall, set-back wing), roof form per wing (hip or gable) and pitch.
3. **Size:** number of wings, wing length, storeys (`h>8.5` gives three storeys), plinth height (`plinth`).
4. **Land plot:** plot size, boundary (fence/wall type from the 3D catalog), yard surface and gate side (`plot`, written to site.json for the town generator; grounds stay outside the GLB).
5. **Small decor:** its own barrels, pots, crates, porch and stall set; vines thinner in cold towns.
6. **Age and wealth:** patina and soot (`wear`: 0.5 well kept · 1 Fernvale · 1.6 sooty mining town).
7. **One signature piece per town** that no other town has (ore cart, supply cart, royal banners ...).
8. **Terrain under the base:** slope, waterside posts or a town wall behind (plan it in the plot; not built yet).
9. **Weather and season:** snow and autumn are separate overlay layers, never baked into the building colours (vertex tinting was tested and reads as pale tiles, not snow).
10. **Sign and flags by owner:** sign shape and flag colour follow the realm or faction that rules the town.

Locks:
- No two towns share the same plan **and** palette.
- The main door always faces the road; the sign must be readable at game scale.
- `python3 scripts/hotel.py` (recipe `fernvale`) must stay byte-identical to the shipped Hotel V5 (SHA in `assets/village-town/hotel-v5/unpack.cjs`). Keep the piece call order inside `fernvale()`: it fixes the random draws.
- Storage: keep the recipe and 4-direction webp renders; a town's GLB can be rebuilt from the recipe at any time, so it does not need to live in the asset repo.

## Recipes in scripts/hotel.py

`python3 scripts/hotel.py <recipe>` writes `inn-<recipe>.glb`, `inn-<recipe>.site.json`, `.data`, `.meta`.
A recipe is `dict(palette=..., wear=..., plinth=..., plot=..., build=...)`; `build` calls the pieces:
`house(x,y,w,d,h,slope,a,n,hip=)`, `veranda(...)`, `at(dx,dy)` (shift a whole group), `chimneys`, `pots`, `barrels`,
`crates`, `porch_vines`, `door_vines`, `sign`, `pilasters`, `stall_*`, `rwing_*`, `gallery`, and the signature props
`ore_cart`, `cart`, `banners`, `woodpile`.
Roof material: `roof='tile'` (default) · `'plank'` (shakes) · `'slate'` (flat slates, stone texture) · `'thatch'` (thick bumpy straw rows);
`palette` maps the tile/slate/plank colours and the ridge colours (`RIDGE_SLATE`, `RIDGE_THATCH`, `RIDGE_BROWN`).
The main wing may change length D and storeys: keep its front at y=-7 (`house(-.65, -7+D/2, 5.95, D, …)`) so the entrance group fits;
use n≠5 bays when D≠12. Signs by realm: `sign()` (Talchor hanging iron) · `plaque()` (Nuleth, flat on the wall) · `cloth_sign()` (Urathal, Noluth) ·
`buoys()` (Nirtal) · `marks()` (Palfren warehouse marks). Signature props of the later towns: `millstones` `rowboat` `hoist` `trellis` `amphorae`
`granary` `chainpost` `pennants` `spare_wheels` `belfry` `windbreak` `piles`.

## The 12 towns in the game (20 Dec 2026)

Every town except Fernvale has a recipe: deepcairn lakenhold thornwatch northgate brookmere willowshore haven vinehollow palasa nirasa nolasa nulasa.
Build for the game with the shared atlas (no embedded PNGs, ~2.5–4.6 MB gz each):
`AGRENOR_ATLAS=agrenor-atlas-v1 python3 scripts/hotel.py <town>` → gzip → `assets/village-town/3d/building-inn-<town>.glb.gz` + `.site.json`.
The catalog row `building-inn-<town>` (`js/asset-catalog-3d.js` INN_TOWNS, `only: [town]`) makes `js/town3d/layouts/town.js` give the town's
2D inn place its own inn; then rebake the town (`node tools/bake-town-plans.cjs 8810 <town>`). The snow overlay (`<recipe> snow`) is not loaded by the game yet.

Limits today: the main wing keeps the Fernvale width and the entrance group (door, sign, pilasters, pots) stays tied to it;
right-wing pieces (`rwing_*`, `gallery`) assume the Fernvale right wing size. Thornwatch (log walls, plank roof) needs new wall/roof modules.
Check a recipe with `node scripts/check-inn.cjs inn-<recipe>`.

## Guild recipes in scripts/guild.py (19 Dec 2026)

User rule: every town that has a guild gets its own guild: building, land plot and yard decor all different.
`python3 scripts/guild.py <recipe>`; default `fernvale` writes Guild V1 byte-identical (keep the call order inside `fernvale()`).
Other recipes write `building-guild-<recipe>.glb` + `.site.json` (with `plot`); release with `AGRENOR_ATLAS=agrenor-atlas-v1`,
gzip into `assets/village-town/3d/` and add a catalog row with `only: ['<town>']`.
- `lakenhold` (Chorasa HQ): pale ashlar + plaster (`civic`), blue slate hip roofs (`hiproof`, `hblock`), symmetric keep + two gabled wings, bell tower, crown-blue banners, carved crest.
- `thornwatch` (guild lodge): round logs (`log_elev`, `tblock`), shingle roof (`TILES=PLANK`), porch, antlers, plank doors, square shuttered windows, log store, braced watchtower.
Recipe globals: `TILES` (tile colours), `RIDGE`, `MOSS`, `TH` (tile thickness); `palette` remaps colours at output (stone, plaster, shutters), `wear` scales the patina.
Land plot and yard per town live in the game: `js/town3d/layouts/town.js` `PLACE[town][place]` (model, fence, lot look, yard props in the GLB frame); Fernvale's in `fernvale.js` `GUILD_YARD` (patched into fernvale-plan.json).
