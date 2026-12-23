---
name: agrenor-building-kit
description: ประกอบอาคาร 3D ของ Agrenor จากชุดชิ้นส่วนบ้าน ทั้งบ้านและสถานที่สำคัญที่มีลักษณะร่วมกับบ้าน (บ้านชาวบ้าน ตลาด โรงตีเหล็ก ร้านค้า ร้านขนมปัง ร้านสมุนไพร สมาคมนักผจญภัย โรงแรม) ด้วย tools/buildings/kit.py · สูตร สไตล์ภูมิภาค ลานรอบอาคาร ของตกแต่งแยกชิ้น กฎกันรก และ texture กลาง ใช้เมื่อขอสร้างหรือปรับอาคารที่ประกอบจากส่วนของบ้าน ไม่ใช้กับสถานที่ไม่ซ้ำแบบอย่างวิหารหรือน้ำพุ
---

# Agrenor building kit

Houses, and every landmark that shares most of its build with a house (market, forge, shop, bakery, healer, guild,
inn, town hall and the like: walls, roofs, upper floor, entrances, chimneys), are assembled, not modelled one by one.
A landmark of this kind is a house body plus its type's marker, signs, extras and yard. A building is a **recipe**: a short dict of
choices. `tools/buildings/kit.py` turns it into a body with collision, steps and doors, plus an optional yard of separate
prop assets. Detail standard and low-level parts come from the `create-agrenor-building` skill. Read that skill first for
the work folder, AO, the atlas and collision rules.

**Not for unique landmarks.** The temple, the fountain and anything else that is not a box house with a roof are outside
this skill. Their builder (`tools/buildings/landmarks.py`) is still being worked out; they get their own skill once the
method works.

## Rules the user set

- A building model is the **body only**. Everything outside it (crates, stumps, sheds on their own, racks, benches, awnings
  that stand apart, signs on posts) is its own small decoration asset, placed by the yard template.
- Every landmark type must read at first glance: the gable emblem, a big hanging sign and a standing sign by the path,
  plus signature props in the yard (forge = anvil, quench barrel, coal, ore cart; shop = blue awning + display tables;
  bakery = bread oven, flour sacks, bread table; healer = herb racks and pots; market = stalls + money-bag sign).
- Assembled buildings must never look messy. The guardrails in `check()` enforce it; don't loosen them without asking.
- Each town should get different-looking landmarks of the same type: vary recipe, style set and seed, not the code.
- Shorthand: pmm = push, PR, merge; pmd = push, merge, deploy. Never put kit models into the live game until the user says.

## Work folder and running

```sh
ROOT=$PWD                                # game repo root; assets/ = separate repo ekkavish31/agrenor-assets
# prepare a work folder once (paint.png glow.png relief.png ao.so) as in create-agrenor-building
cd "$WORK"
python3 $ROOT/tools/buildings/kit.py <recipe>            # → Kit-<recipe>.glb + Kit-<recipe>.site.json (body only)
python3 $ROOT/tools/buildings/kit.py <recipe> scene      # → Kit-<recipe>-scene.glb (body + yard, preview only)
python3 $ROOT/tools/buildings/kit.py <prop>              # → kit-<prop>.glb (one KIT_PROPS decoration)
python3 $ROOT/tools/buildings/market.py <part>           # hero_house.py / mira_house.py work the same for their props
node $ROOT/tools/buildings/check-building.cjs Kit-<recipe>.glb   # doors reachable, walls block, steps rise
node $ROOT/tools/buildings/check-props.cjs kit                   # every prop blocks its footprint, walker free 3 m away
```

For release builds set `AGRENOR_ATLAS=agrenor-atlas-v1`: the GLB then points at the shared
`agrenor-atlas-v1/{paint,glow,relief}.png` instead of embedding 4 MB of textures, so a prop is tens of KB. Released files
go flat into `assets/village-town/3d/`: `building-<recipe>.glb.gz` + `.site.json`, props `<group>-<prop>.glb` + `.site.json`
(groups hero, mira, market, kit), with the atlas folder next to them. Update that folder's README.

Render for review with `tools/render-glb-iso` (render.html + shot.cjs, three@0.170, Playwright):
`node shot.cjs "m=Kit-x.glb&fit=1&exp=1.55&sun=3&hemi=1.7" out.png`. Compare with the current 3D model side by side at
the same size and show the user the before/after sheet. The old 2D paintings are no longer a reference (user, 23 Dec 2026).

## Frame

Z is up. The map camera sees the **−y side (lower left)** and the **+x side (lower right)**. Unturned, the front gable and
main door face −y and the shop side is +x (east). `turn=1` mirrors then turns the whole building 90° so the long side faces
the camera; site data (blocks, floors, doors) turns with it. Every helper that calls `axis()` must restore the frame with
`axis()` when done. The sun comes from the back left, so the two visible sides are in shade: check colours in the render,
not by number.

## Recipe keys (building())

| key | meaning |
|---|---|
| `seed`, `style` | randomness; style set `fernvale`, `fernvale-green`, `snow`, `harbor`, `healer` (tiles, ridge, stone) |
| `w`, `d`, `eave`, `slope`, `overhang` | footprint (x, y), eave height, roof slope, roof overhang |
| `storeys` | 1 or 2; with 1 the ground floor reaches the eave, no jetty, no upper |
| `base` | ground floor: `stone`, `timber`, `plaster` |
| `upper`, `jetty` | upper floor `half` / `plaster` / `stone`; jetty overhang toward front and east |
| `flare`, `posts` | bell-cast eaves (a, b); ridge posts at both gable ends |
| `entry`, `door_x` | front entrance `arch-hood` / `porch` / `plain` at x; door trigger `main` |
| `front_windows`, `ground_windows`, `east_windows`, `trailing` | window x positions per wall; hanging flowers |
| `shop`, `side_door` | east shop opening (y0, y1) with goods shelves; east side door y (`None` = none) |
| `cross`, `dormers`, `wing`, `updoor`, `shed` | major extras: cross gables `[(side, along, width)]`, dormers `[(side, along)]`, rear wing `dict(w,d,x)`, upper door on the east, open work shed `dict(w,d,y)` (forge hearth) |
| `chimney` | `(x, y, 'iron'|'pot'[, width])` |
| `marker`, `emblem`, `banner` | landmark type for emblem + signs: `market`, `shop`, `bakery`, `healer`, `forge` |
| `ivy`, `spires` | climbing green on the corners; corner pinnacles (healer) |
| `yard`, `back_stalls`, `front_stall` | yard template: `market` (default), `home`, `garden`, or a key of `YARDS` |

Forges in the game (Fernvale + one per town) are NOT kit recipes: they come from `tools/buildings/forge.py` with recipes in `forge_recipes.py` (Hotel V5 parts, open hearth shed, per-town plot/fence/yard; `forge.py <town> [scene]`, `forge.py prop <name> [town]`). Change forges there.

Existing recipes to start from: market-a/b/c, house-hero-a/b, house-mira-a/b, forge-a/b, shop-a, bakery-a, healer-a, deepcairn-inn/hall/miner, northgate-hall/depot (snowy styles `fernvale-snow`, `slate-snow`).
Copy the closest one, change a few keys, keep the seed unique.

## Guardrails (check())

- jetty ≤ 0.5 m · footprint d/w between 0.8 and 1.6 · roof slope 0.8–1.7
- at most **2 major extras** (cross gables, dormers, wing, upper door, shed)
- at most **3 materials** (base, upper, roof tiles)
- yard: no prop within 1.25 m of the door line in front of the door · at most 14 props

A recipe that fails the guardrails is a design problem; change the recipe, not the rule.

## Yards and props

`surround(r)` returns `(prop, x, y, quarter_turns)` slots in the unturned frame. Slot names from `LIB` (`stall`, `small`,
`green`, `sign`, `awning`, `yard`, `garden`, …) are filled by the seed without repeats; literal names (`sign-forge`,
`bread-oven`) are placed as is. `YARDS[type]` holds the signature layout per landmark type; the standing sign is always in
it. New props: write a function in kit.py, add it to `KIT_PROPS` (name → (fn, origin)), give it a blocker with `place()`,
then run check-props. Props from other builders are named `hero:<part>` / `mira:<part>`.

## Adding a piece or a type

1. Put new pieces in a separate file that imports kit (another thread already does this for villager houses in
   `tools/buildings/villager.py`); move them into kit.py only when more than one type uses them.
2. A piece draws on the wall plane y=0 of the current frame, outside −y, and emits its own `place()` blockers,
   `floor` steps and door `trigger()`s. Mark new semantic parts when they are made.
3. Add the recipe, run the body, `check-building`, the scene, and a render next to the model it replaces.
4. Report triangles, file size, what changed from the model it replaces, and what the user must choose.

## Street props, trees and the catalog (16 Dec 2026)

- `tools/buildings/street.py <part>` → `street-<part>.glb`: common street goods from `decor/*.webp` (well, notice-board,
  signpost, woodpile, cart, hay-bales, rain-barrel, wheelbarrow). Same work folder and atlas as the kit; `check-props.cjs street`.
  Helpers there: `beam(p0,p1,r,c,n)` (prism between two points), `hlog`, `spoked_wheel`, `stone_ring`, `sack_lying`, `lift`.
- `tools/buildings/trees.py <species>` → `tree-<species>.glb`: realistic trees from `nature/*.webp`. Needs `foliage.png` from
  `foliage_atlas.py` in the work folder; release with `AGRENOR_FOLIAGE=agrenor-foliage-v3` (v3, 18 Dec 2026: row 6 = painted cells oak-clump · round-clump · pine-paint · fir-paint; broadleaf species use them unless `paint=False`, conifers with `paint=True`). Leaf cards are alpha cut-outs on a
  single-sided material written in both windings (a double-sided material flips back-face normals and blackens the crown).
- Regional tree variants (v98.1537): species without a 2D picture reuse atlas v3 cells with their own shape and colour `ramp`
  (lime · dark · silver · copper · gold), `lean`, `snow_tips`. Which trees each region favours is `REGION_TREES` in `js/town3d/theme.js`
  (main-road tree order + wood weights + own orchard); add a species there too, then rebake plans (`tools/bake-town-plans.cjs`).
- Every model in `village-town/3d/` needs a row in `js/asset-catalog-3d.js` (where it fits: realm style, biome, town size,
  season, which building it dresses). `node tools/test-asset-catalog-3d.cjs` fails on a model without a row. Scheme:
  `docs/ASSET-CATALOG-3D-TH.md`.

## Batch 3 pieces (v98.1497)
- `storeys=3` (eave ~7 m, second window row + floor beam) · `base='log'` (log-cabin courses crossing the corners) · `awnings=[(side 0 front|1 east, x0, x1, colour)]` · `front_shop=(x0,x1)` · `oriel=(x,w)` bay window · `stepped=True` crow-stepped front gable (set `overhang=.15`) · `front_ground_windows` · `tents=(n,)` + `tents_side` · `windmill=(x,y,r,h,sail,face_angle)` · `waterwheel=(x,y,r,side)` · `sawshed=dict(w,d,y)` · style `slate-blue`.
- Plaster walls and gables are cut into ~0.55 m quads (`wallbox`, kit's own `gable`): with one quad per side the baked AO of the eave corners spread over the whole wall and plaster read brown. Never draw a big plaster wall as a single `box(..., wall)`.
- Remember `turn`/mirror map build (x,y) → final (−y,−x): something meant for the lower-left face goes on the build east side (+x).
- One-off landmarks of a town (round tower, museum, fort, pavilion) go in `tools/buildings/towns3.py` (`hip_roof`, `balcony`, `cone_roof`), not as kit recipes.
- Ship: build with `AGRENOR_ATLAS=agrenor-atlas-v1`, run `check-building.cjs`, `gzip -9 -n` into the asset repo as `building-<name>.glb.gz` + `.site.json`, add a catalog row.



## Batch 6 options (v98.1500)
- `hip=<rise>` hipped roof (towns3.hip_roof) instead of the gable roof; no gable walls or gable timbers.
- `stone_gable=True` coursed stone on both gables, no king-post timbers. `entry='barn'` big double plank doors in a stone arch on a 1 m timber loading dock with front steps; the door trigger stays 0.62 m from the wall (check-building walks in until the wall stops it, so a trigger out on the dock is never reached).
- Grey stone must be cool (`8c949b 98a0a6 a7adb1 838b93 b3b9bc`): the atlas stone texture is warm, neutral greys come out beige.

## Regional villager houses (v98.1529)
- `tools/buildings/regional_houses.py <name>`: homes per realm sheet (Urathal `ura-*`, Noluth `nol-*`, Nirtal `nir-*`, Palfren `pal-*`, Nuleth `nul-*`, Talchor `tal-*`), built on `villager.py` helpers. New pieces there: `thatch_hip`, `brickwall`, `flat_roof` + `roof_clutter`, `clapboard`, `piles`, `logs`, `shutters(cols)`, `awning`, `pennant`, `hoist`, `loading`, `wind_porch`.
- A new colour takes the plaster or wood-grain texture only when registered: `ap.PLASTERS` / `ap.GRAINS` (helpers `plaster()` / `grain()`); otherwise it falls on the plain white atlas cell.
- A raised door (deck, plinth) needs its own steps beyond any floor in front of it, or `check-building` fails "steps rise"; an enclosed porch must be one `wall` block so the walker stops at its outer door.
