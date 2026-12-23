---
name: agrenor-inside-map
description: สร้างหรือปรับภายในสถานที่ (แมพย่อยที่เดินได้หลังเข้าอาคาร) ของ Agrenor เป็น 3D แบบ R20 เช่น ตลาด โรงตีเหล็ก สมาคม โรงแรม บ้าน วิหาร โดยถอดของจากแมพ 2D เดิมเป็นโมเดล วางตามผังเดิม ผนังสองด้านไกลเต็มความสูง สองด้านใกล้ตัดเตี้ย นอกห้องเป็นเมือง R20 จริง ใช้เมื่อขอ "ภายในสถานที่", "แมพย่อย 3D", "ข้างในร้าน", "interior R20" ไม่ใช้กับตัวอาคารภายนอก (ใช้ create-agrenor-building หรือ agrenor-building-kit)
---

# Agrenor inside map

An inside map is a sub-map of `village-place.html?place=<id>`: the hero walks in it, uses services and leaves by the door.
This skill replaces what is **drawn** with an R20 3D room. The page keeps every rule: walking, services, vendors, villagers, saves.
The finished example is the Fernvale market: `village-place.html?place=market`. Read its files before starting another.

## Rules the user set (22-23 Dec 2026)

- All insides become 3D at **R20** (23 Dec). The bar is the R20 town and the R20 item shop. The 2D pictures are not a reference for the look.
- **Every** piece of the 2D sub-map gets a 3D model, set down where the **original layout** has it.
- When a place is 3D, take its old 2D out of the game: the 3D page must not download it, and a picture nobody else uses is deleted. Keep what the 2D fallback, the editor or another map still needs, and tell the user which.
- The two far walls (NW, NE) stand full height. The two near ones (SW, SE) are cut low. They change over when the view turns.
- Outside the room is the **real** town, blurred by distance as in the R20 town view.
- Characters stay 2D and the whole HUD stays 2D. Do not redraw or restyle either.
- Tidy small faults on the way: pieces past the floor edge or into each other, service spots that are not in front of their stall.
- Shapes are rounded and detailed from the start. The user rejects decorations that look like blocks.

## Files

| File | Holds |
|---|---|
| `js/town3d/insides/<place>-<town>.json` | layout: floor, walls, exit, stations, props, blocked sizes, `town` (plan + position of the building) |
| `js/town3d/inside.js` | draws the room and the town round it: walls, light by the town's clock, camera, blur, marks on the floor |
| `js/place-3d.js` | joins the room to the page; `LAYOUT` maps a place id to its layout file |
| `village-place.html` | `PLACES_3D` lists the places that open in 3D |
| `tools/buildings/fernvale-r18d/builders/inside_kit.py` | rounded helpers: slab, awning, counter, lantern, sack, barrel, basket, flowers, cloth, sword … |
| `…/builders/inside_market.py`, `inside_hall.py` | the market's furniture; floor, walls and corners |
| `tools/buildings/fernvale-r18d/inside-build.py` | builds the R18 models (source, `.site.json`, stand-in) into `assets/village-town/inside-r18/` |
| `tools/buildings/clay/claypieces.py` | sculpts them into R20 clay models for `assets/village-town/inside-r20/` |
| `tools/check-inside-map.cjs` | measures, walks and photographs the result |

## Steps

1. **Read the 2D map.** Open `village-place.html?place=<id>` and take a screenshot. List its stations and props with positions
   (`js/game-settings.js` holds the saved layouts) and open the picture of every piece. The list is the work order: nothing is left out.
2. **Model each piece** from its picture with `inside_kit.py`. Put a new place's furniture in its own `builders/inside_<place>.py` with a
   `PARTS` table and add that file to `inside-build.py`, which today lists only the market and the hall and always runs `inside_market.py`.
   Reuse pieces that exist (lamp post, bench, crates, plants, well).
   A model's front looks to −y in the builder, which is SW in the map at `rot` 0. Units are metres; one map cell is 0.787 m.
   Build with `python3 tools/buildings/fernvale-r18d/inside-build.py [part …]` (about 11 s for all 43).
   Then sculpt: `CLAY_SRC=assets/village-town/inside-r18 python3 tools/buildings/clay/claypieces.py <out> <models>` (25 s for the market's 41;
   needs numpy, scipy, scikit-image, fast_simplification, pillow) and copy the `.clay.gz` files to `inside-r20/`.
3. **Room.** The hall models are cut for a 24 × 23 cell floor. Another floor size needs its own floor and walls: change `LX`, `LZ` and
   `floor()` in a copy of `inside_hall.py`, and make the room draw them (`HALL` in `inside.js` names the hall parts).
   Give it wall details that fit the place (forge: soot and tools; guild: banners and notice boards).
4. **Layout json.** Copy the market's. `u,v` is the true centre of a piece on the floor, not the 2D picture's anchor. `size` is
   `[along the front, depth]` in cells. Each station needs `door` (where the hero stands, free floor in front) and, with a keeper, `vendor` + `face`.
   Station ids must equal the 2D map's ids, or their actions are lost.
5. **Town outside.** Set `town.plan` to the town's plan and `town.at` to the building's x, z in it. `inside.js` crops the plan round the room and
   leaves out the building itself and whatever stands between the camera and the room, for each of the four turns.
6. **Switch on.** Add the place to `LAYOUT` in `js/place-3d.js` and to `PLACES_3D` in `village-place.html`. It is then the default.
   The other insides (inn, temple, shops, healer, villagers' houses) run on `place-interior.html`, which has no 3D switch yet.
7. **Check.** `node tools/check-inside-map.cjs <id> /tmp/inside`, then look at all five pictures yourself.
   Also run `test-place-camera`, `test-town-walk` and `test-station-actions`. `?view=2d` must be unchanged.
8. **Show the user** a day picture, a turned view and a night picture, with the 2D map beside them if the change is large.

## The view

- Real perspective camera, the R20 town's angle and lens. The page keeps its flat 2:1 map for panning (`PLACE_VIEW.flat`); what is on screen goes through the camera (`project` / `inv`).
- `PLACE_VIEW.back()` stands a step further back than the 2D map, so the hero keeps the size he has in the town.
- Blur `.6` (`layout.blur`): at the town's full strength the stalls at the edge of the room go soft.
- Earlier versions used photographs of the town as a backdrop. The user sent them back twice (the room floated, the slant did not match). Do not go back to that.

## Traps

- Game pages rewrite every `<img>` address, so the atlas is fetched by hand in `inside.js`. Textures are the shared `village-town/3d-r18/r18-atlas/*.webp`.
- Test browsers (`navigator.webdriver`) get 2D unless they ask with `?view=3d` or `fernvale-view-v1` = '3d'.
- `assets/village-town/r18d-review/` is left out of the published site. Never point the game at it; ship from `inside-r20/`.
- Cloth uses front faces only; two-sided cloth flickers. Keep beams below the awning.
- Models live in the second repo, `agrenor-assets`. Merge its PR before the game's.
- Any failure (no WebGL, a missing model) puts the 2D map back without a message on screen. If the 3D room does not show, read the console.
- The cloud machine has no GPU, so its frame rate says nothing. The market with its town has not been measured on a computer with a graphics card; `keepUp()` in `place-3d.js` drops shadows, then the blur, under 24 fps. Do not measure or tune for phones (AGENTS.md: no mobile work for now).

## Finish

Record it in `docs/TODO.md` and at the end of `docs/CHANGELOG-TH.md`, raise the version, and update this skill when the user sets a new rule.
