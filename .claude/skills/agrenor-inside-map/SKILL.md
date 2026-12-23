---
name: agrenor-inside-map
description: สร้างหรือปรับภายในสถานที่ (แมพย่อยที่เดินได้หลังเข้าอาคาร) ของ Agrenor เป็น 3D แบบ R18 เช่น ตลาด โรงตีเหล็ก สมาคม โรงแรม บ้าน วิหาร โดยถอดของจากแมพ 2D เดิมเป็นโมเดล วางตามผังเดิม ผนังสองด้านไกลเต็มความสูง สองด้านใกล้ตัดเตี้ย ฉากหลังเป็นเมืองเบลอที่เข้ากับมุมกล้อง ใช้เมื่อขอ "ภายในสถานที่", "แมพย่อย 3D", "ข้างในร้าน", "interior R18" ไม่ใช้กับตัวอาคารภายนอก (ใช้ create-agrenor-building หรือ agrenor-building-kit)
---

# Agrenor inside map

An inside map is a sub-map of `village-place.html?place=<id>`: the hero walks in it, uses services and leaves by the door.
This skill replaces what is **drawn** with an R18 3D room. The page keeps every rule: walking, services, vendors, villagers, saves.
The finished example is the Fernvale market: `village-place.html?place=market&view=3d`. Read its files before starting another.

## Rules the user set (22 Dec 2026)

- Copy **every** piece of the 2D sub-map into an R18 3D model and set it down where the **original layout** has it.
- The two far walls (NW, NE) stand full height. The two near ones (SW, SE) are cut low. They change over when the view turns.
- Outside the room is a **blurred** picture of the real town.
- Characters stay 2D and the whole HUD stays 2D. Do not redraw or restyle either.
- Tidy small faults on the way: pieces past the floor edge or into each other, service spots that are not in front of their stall.
- Shapes are rounded and detailed from the start. The user rejects decorations that look like blocks.

## Files

| File | Holds |
|---|---|
| `js/town3d/insides/<place>-<town>.json` | layout: floor, walls, exit, stations, props, blocked sizes, backdrop |
| `js/town3d/inside.js` | draws the room: walls, light for morning / day / night, backdrop, marks on the floor |
| `js/place-3d.js` | joins the room to the page; `LAYOUT` maps a place id to its layout file |
| `village-place.html` | `window.Place3D = …` decides which places may open in 3D |
| `tools/buildings/fernvale-r18d/builders/inside_kit.py` | rounded helpers: slab, awning, counter, lantern, sack, barrel, basket, flowers, cloth, sword … |
| `…/builders/inside_market.py`, `inside_hall.py` | the market's furniture; floor, walls and corners |
| `tools/buildings/fernvale-r18d/inside-build.py` | builds the models into `assets/village-town/inside-r18/` |
| `tools/bake-inside-backdrop.cjs`, `…/soften-backdrop.py` | photographs the town and ties it to the room |
| `tools/check-inside-map.cjs` | measures, walks and photographs the result |

## Steps

1. **Read the 2D map.** Open `village-place.html?place=<id>` and take a screenshot. List its stations and props with positions
   (`js/game-settings.js` holds the saved layouts) and open the picture of every piece. The list is the work order: nothing is left out.
2. **Model each piece** from its picture with `inside_kit.py`. Put a new place's furniture in its own `builders/inside_<place>.py` with a
   `PARTS` table and add that file to `inside-build.py`, which today lists only the market and the hall and always runs `inside_market.py`.
   Reuse pieces that exist (lamp post, bench, crates, plants, well).
   A model's front looks to −y in the builder, which is SW in the map at `rot` 0. Units are metres; one map cell is 0.787 m.
   Build with `python3 tools/buildings/fernvale-r18d/inside-build.py [part …]` (about 11 s for all 43).
3. **Room.** The hall models are cut for a 24 × 23 cell floor. Another floor size needs its own floor and walls: change `LX`, `LZ` and
   `floor()` in a copy of `inside_hall.py`, and make the room draw them (`HALL` in `inside.js` names the hall parts).
   Give it wall details that fit the place (forge: soot and tools; guild: banners and notice boards).
4. **Layout json.** Copy the market's. `u,v` is the true centre of a piece on the floor, not the 2D picture's anchor. `size` is
   `[along the front, depth]` in cells. Each station needs `door` (where the hero stands, free floor in front) and, with a keeper, `vendor` + `face`.
   Station ids must equal the 2D map's ids, or their actions are lost.
5. **Backdrop.** Set `backdrop.town` to the building's x, z in the town plan and `backdrop.building` to its model. With a server on :8123, run
   `for t in 0 1 2 3; do TURN=$t node tools/bake-inside-backdrop.cjs <layout.json> & done; wait` (about 1 minute, 12 pictures).
   The tool photographs Fernvale through `fernvale-r18d-review.html`; another town needs its own source page first.
6. **Switch on.** Add the place to `LAYOUT` in `js/place-3d.js` and to the `window.Place3D` line in `village-place.html`.
   Keep it behind `?view=3d` until the user has approved the look.
7. **Check.** `node tools/check-inside-map.cjs <id> /tmp/inside`, then look at all five pictures yourself.
   Also run `test-place-camera`, `test-town-walk` and `test-station-actions`. The 2D map without `?view=3d` must be unchanged.
8. **Show the user** a day picture, a turned view and a night picture, with the 2D map beside them if the change is large.

## Backdrop: what made the room look wrong

The user sent the first two versions back. All of these are now in the tools; keep them.

- **The room floated.** The town was blurred evenly right up to the wall. The ground has to be sharp at the foot of the walls and get softer,
  greyer and darker with distance, with a contact shade under the walls.
- **The town slid** at its own speed when the view moved. `drift` stays 1.
- **The slant did not match.** Sub-maps look down at 30°, the 3D town at about 39°. The town must be photographed at the sub-map's angle
  (`rise: Math.tan(Math.PI / 6)`), or streets do not run along the walls.
- **Roofs were cut off** by the low front walls in turned views. The bake leaves out whatever would stand between the camera and the room.

## Traps

- Game pages rewrite every `<img>` address, so the atlas is fetched by hand in `inside.js`. Textures are the shared `village-town/3d-r18/r18-atlas/*.webp`.
- `assets/village-town/r18d-review/` is left out of the published site. Never point the game at it; ship from `inside-r18/`.
- Cloth uses front faces only; two-sided cloth flickers. Keep beams below the awning.
- Models live in the second repo, `agrenor-assets`. Merge its PR before the game's.
- Any failure (no WebGL, a missing model) puts the 2D map back without a message on screen. If the 3D room does not show, read the console.
- The cloud machine has no GPU, so its frame rate says nothing. The market is about 700,000 triangles and has not been measured on a computer with a graphics card. Do not measure or tune for phones (AGENTS.md: no mobile work for now).

## Finish

Record it in `docs/TODO.md` and at the end of `docs/CHANGELOG-TH.md`, raise the version, and update this skill when the user sets a new rule.
