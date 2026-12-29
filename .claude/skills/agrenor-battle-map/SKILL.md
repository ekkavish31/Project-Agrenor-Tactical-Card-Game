---
name: agrenor-battle-map
description: สร้างหรือปรับฉากต่อสู้ตายตัว (set-piece) ของ Agrenor ให้เน้น tactic และเป็นภาพ 3D แบบ R20 ดินปั้นมินิเอเจอร์ ตั้งแต่ออกแบบผัง ให้บอทเทียบแผนการเล่น จัดวางของให้ต่อกัน จนตรวจภาพ 4 มุมกล้อง ใช้เมื่อขอ "ฉากต่อสู้ใหม่", "แมพต่อสู้", "สนามต่อสู้ R19", "ผังเน้น tactic", "แก้สนามบอส", "set-piece" ไม่ใช้กับแมพเมือง (agrenor-town-gen) ภายในสถานที่ (agrenor-inside-map) · สนามสุ่มใช้หน้าตา R20 เดียวกันจากตาราง WILD
---

# Agrenor battle map

A fixed battle scene is one entry in `js/set-pieces.js`: cells, heights, cover, everybody's start, and the scene's own rule.
The R19 look is built **from that map**, so the layout comes first and the picture follows it.
Ten scenes are done. Before starting, read the one nearest to yours: `convoyPass` (three routes, posts, horns), `hungerPit` (feeders and a shielded boss),
`campDefense` (defend), `ruinHut` (small rout), `festivalRaid` (town at night).

## Rules the user set (22 Dec 2026)

- Important scenes are fixed maps with **as much tactics as possible**. Layout first, 3D after it: a changed layout means dressing the place again.
- Fields are small: 11×11 to 17×17 cells (`R` 5–8). The old 21×21 and 25×25 were too large.
- Characters, monsters and HUD stay 2D. Each boot has its contact shadow and the body throws a shadow along the scene's sun (`js/unit-ground.js`).
- 2D pictures that a 3D model has replaced leave the game, after checking that nothing else uses them (`js/village-painted-art.js` builds file names, so a plain search can miss one). Delete them in `agrenor-assets` and rebuild the picture lists.
- Things **join**: cliffs, walls, fences, stairs and paving meet their neighbours. No lone stubs, no gaps at corners.
- Shapes are rounded and in proportion to the people. The user rejects decorations that look like blocks.
- `goatStreet` is the user's own Editor map (`set-piece-edits-v1` in the game settings). Do not redraw it.

## Files

| File | Holds |
|---|---|
| `js/set-pieces.js` | the map, the units, the rules; `validate(scene)`; `SCENES` lists every scene |
| `js/field-r19-scenes.js` | how each scene is dressed: `LANDS` (ground, rock, growth) and `S[id]` (light, paths, far view, decor); the on/off rule |
| `js/field-r19-kit.js` | sculpted pieces: rock, wall, palisade, boards, column, tent, canopy, crystals, bones, brazier … |
| `js/field-r19-lands.js` | random fields: the cliff face and the own things of each land (`face`, `things`, `big`, `yonder` in `WILD`) |
| `js/field-r19.js` | builds the place; `js/field-live-gl.js` draws it live for the free camera of `js/field-live.js` |
| `js/town3d/clay.js` | the clay surface, shared with the 3D town. Do not change it for one battle |
| `js/field-host.js`, `js/town-battle.js` | draw the fight on top; the plain code-drawn field is the fallback |
| `docs/SET-PIECES-TH.md` | every field of a scene and the table of scenes |
| `tools/simulate-tactics.cjs` | bot fights, one row per plan |
| `tools/check-battle-scene.cjs` | builds the R19 place, opens the real fight, saves pictures |

## 1. Layout

Write the problem in one sentence first ("the short road is watched from the ledge"). Then draw the letters (table `TILE` in `set-pieces.js`; the map is `2R+1` rows, v negative = north).

- At least **two ways to win**, each with a price: short but watched, long but safe, slow but high.
- Give the ground a job: high ground worth fighting for, a one-cell gap to hold, an edge to push people off, cover on the way in, mud on the greedy path.
- Each step up or down is one level. `M` is a cliff top people cannot stand on, `m` rocks on a low rise, `n` the bare outer rim.
- Enemies keep posts instead of all running in: `hold: N` (waits until you are within N cells or hurt it), `post: 'name'` (the group wakes together),
  `stay: true` (never leaves its ledge), `range: N`. A boss in a scene needs its own `range`, or it reaches one cell.
- Tie reinforcements to something that can be broken: `waves.mouths[].horn` = the id whose death closes that mouth.
- The rule is told before the fight (`intro`) and hinted in the first rounds (`hints`). A loss must explain itself.

Register the scene in `SCENES`, have the quest or event pass `scene: '<id>'`, and add its row to `docs/SET-PIECES-TH.md`.

## 2. Prove the tactics before any 3D

1. Add the scene's plans to `PLANS` in `tools/simulate-tactics.cjs`. Always include `'ตีตัวใกล้สุด': ['*']` (hit the nearest).
2. Run one process per level, side by side: `node tools/simulate-tactics.cjs <id> 60 8 & node tools/simulate-tactics.cjs <id> 60 12 & wait`. For a redraw, `MAPS=<old set-pieces.js>` gives the old numbers.
3. Read the rows **against each other**; the bot plays worse than a careful person.
   Hitting the nearest should be clearly the worst or near it, and at least one thought-out plan clearly better. In the scenes made so far, 0–67% against 58–100%.
   If mindless play wins as often as the plan, the map has no problem to solve yet: change the map, not the health numbers.
4. `node tools/test-set-pieces.cjs`. Add checks for a new rule there.

Show the user a plan picture with the routes and this table. In December they passed the first scene as a sample before the rest were drawn.

## 3. Dress it in R19

Add `S[id]` in `js/field-r19-scenes.js`. The comment at the top of that file explains every key.

- `land` picks ground and rock: `hills forest grass town mine crater`. Add a new land only for a new kind of ground (snow, sand and swamp do not exist yet).
- `path(u,v)` and `paved(u,v,level)` say where people have walked. Follow the routes of the layout, so the ground shows the way.
- Square edges are softened by js/field-r19.js on its own (v98.1688): paving ends in a worn line, outer corners of natural ground are round, rims and banks wander. Laid walls (`cliff: 'ashlar'`) keep their corners. Cells and heights never change. Compare with `?soft=0`.
- Bridges bow (user 27 Dec 2026: never flat): `FieldHeight.arch` in js/field-host.js gives the rise, people, highlights and `bridge()` all read it; `level()` stays flat for the rules. A deck that ends in water stands on posts.
- Stone platforms of random fields are never boxes: `landforms` / `unbox` in js/field-diorama.js take corner cells away and step one or two ends down (these are real heights; `walkOK` guards the paths). `?soft=0` does not bring the old outline back.
- No flat floors and no straight lines, in fixed and random fields alike (user 27 Dec 2026): `FieldHeight.swell` lifts open ground up to .34 m (zero beside steps, water, boards; put things at `level * LV + swell(x, z)`), `wearOf`/`wornIn` bend rims and walls, `nook` rounds inner corners, `topF` rounds pools, `stage` lays boards, `wander` bends paths, `KIT.sway` bends fences. Doors (`doors:`) keep their wall straight. New faces must read the same value from both cells (`meets`); `terrain()` closes what is left.
- `light`: `day night mine ember`. Dark scenes need `fires` or `lights` where the fight happens, or people and cells cannot be read.
- `far`: `pines forest houses cave`. Far things show only while they are behind the field.
- `decor` stands on blocked cells or the rim, **never on a cell people can enter**.
- `pillar` decides what `p` is: `shrine` column, `hut` broken wall with posts, `mine` timber.
- A new letter in `TILE` needs a line in `build()` of `field-r19.js` (and in `want(...)` if it is a model), otherwise the cell looks empty but blocks.

Use models that are already published in `assets/village-town/3d-r18/`, and sculpt small pieces in the kit. The site is about 11 MB below the 1 GB limit (22 Dec),
so all ten scenes were made without one new asset file.

### Grand places (v98.1738)

The walls round the field sink to a 20 cm kerb while they stand between the camera and the fight (`js/field-live-low.js`, user 28 Dec 2026: nothing at the front edge may cover the fight). It works by itself for every blocked cell that rises above the floor beside it, and for the land behind it; closed cells in the middle stay tall as cover. Check a new place with the camera turned to all 4 sides.

Every place but `goatStreet` has a `grand` kind, chosen from its `far` / `land` / `light` at the end of `js/field-r19-scenes.js` (write `grand:` in `S[id]` to choose another). It puts giants, a sky and far mountains round the field (`js/field-grand.js`), gives the low view 18° with a wider lens, and opens the fight with a flight over the place (`FieldLive.sweep`).
A new kind needs a row in `LOOKS` and in `SETS` of `js/field-motes.js` (what floats in the air), `outer` and `keep` if the land differs, and its part of `raise()`. Build cliffs with `crag()` / `wall()` (stones like the field's own), never one big stretched shape; ask `free()` before placing and `clear()` the trees there. Everything stands outside the field and thins out on the camera's side; only what lies away from the sun throws a shadow, so none falls on the fight.
Flat sheets (falls, beams) must use `LIT`, which hides them on the camera's side: a sheet beside the camera fills the whole picture.

## 4. Check

`VIEWS=0 FIGHT=0 node tools/check-battle-scene.cjs <id> /tmp/battle` while working; then everything, with a minute of Auto:
`node tools/check-battle-scene.cjs <id> /tmp/battle 60`. Look at every picture yourself:

- Can you tell at a glance what blocks, what is high and where the stairs are?
- Do walls and cliffs join in all four turns? Does anything tall stand in front of the fight?
- Does the edge fade into the colour of the place, with no black or square patches?
- In the fight picture: do people stand on the ground, and pass behind things that are in front of them?

Then run `test-set-pieces`, `test-flat-ai`, `test-flat-heights` and `test-field-tiles`.

## Switches

The live 3D look is on for every battle, fixed scenes (`S[id]`) and random fields (`WILD` by biome and `?poi=`). There is no 2D field any more (v98.1662, user 26 Dec 2026); never draw one again. A test browser (Playwright) must add `&look=r19`, otherwise it gets a blank dark ground.
Random fields are checked with `node tools/check-battle-scene.cjs wild:<biome>[:<poi>][:<seed>]`.
Higher ground stops spells and answers them (`js/field-live-hit.js`, skill `spell-vfx-levels`): stone colours come from the scene's `rock`.
The fight waits behind its cover until the place is ready. A failure shows the message of `js/only-3d.js`.

## Traps

- Paving that renders black has its triangles wound the wrong way. Mud or paths with square corners have lost the soft mask.
- A lone barricade must lean on a cliff or wall; `linked()` finds the neighbour.
- Night, mine and ember light were all too dark at first. Judge them in the fight picture, not in the view alone.
- Blocked cells get no red tint in R19; the shape has to say it.
- Build time on a real graphics card has not been measured. The cloud machine needs 10–18 seconds per view and says nothing about it.

## Free camera (every battle since v98.1567)

Three views (24° default, 36°, bird's eye with portraits), turned by hand, no turn buttons. `js/field-live.js` (camera, input), `js/field-live-gl.js` (drawing), `css/field-live.css` (HUD).
A field seen this way can be looked at from every side: model the backs of things too. At 24° more ground hides behind walls than at 36°, so keep tall blocks off the cells a plan depends on.

## Finish

Raise the version when the game changes, record it in `docs/TODO.md` and at the end of `docs/CHANGELOG-TH.md`, send the user the four views and a fight picture,
and update this skill when the user sets a new rule.
