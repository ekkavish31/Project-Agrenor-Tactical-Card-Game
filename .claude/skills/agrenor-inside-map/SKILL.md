---
name: agrenor-inside-map
description: สร้างหรือปรับภายในสถานที่ (แมพย่อยที่เดินได้หลังเข้าอาคาร) ของ Agrenor เป็น 3D แบบ R20 เช่น ตลาด โรงตีเหล็ก สมาคม โรงแรม บ้าน วิหาร โดยถอดของจากแมพ 2D เดิมเป็นโมเดล วางตามผังเดิม ผนังสองด้านไกลเต็มความสูง สองด้านใกล้ตัดเตี้ย นอกห้องเป็นเมือง R20 จริง ใช้เมื่อขอ "ภายในสถานที่", "แมพย่อย 3D", "ข้างในร้าน", "interior R20" ไม่ใช้กับตัวอาคารภายนอก (ใช้ create-agrenor-building หรือ agrenor-building-kit)
---

# Agrenor inside map

An inside map is a sub-map of `village-place.html?place=<id>`: the hero walks in it, uses services and leaves by the door.
This skill replaces what is **drawn** with an R20 3D room. The page keeps every rule: walking, services, vendors, villagers, saves.
The finished examples are the Fernvale market, forge, hero's home, guild, inn, temple, item shop and infirmary: `village-place.html?place=market|forge|home|guild|inn|temple|shop|healer`. Read their files before starting another.

## Rules the user set (22-23 Dec 2026)

- All insides become 3D at **R20** (23 Dec). The bar is the R20 town and the R20 item shop. The 2D pictures are not a reference for the look.
- **Every** piece of the 2D sub-map gets a 3D model, set down where the **original layout** has it.
- When a place is 3D, take its old 2D out of the game: the 3D page must not download it, and a picture nobody else uses is deleted. Keep what the editor, the test suite or another map still needs (there is no 2D fallback for players since v98.1595), and tell the user which.
- The two far walls (NW, NE) stand full height. The two near ones (SW, SE) are cut low. They change over when the view turns.
- **Every place has its own walls**, in keeping with the building it is in (23 Dec). Do not reuse another room's walls with new decorations.
- **The same kind of place differs from town to town**, following that town's master art (24 Dec): `references/town-differences.md`.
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
| `…/builders/inside_market.py`, `inside_forge.py`, `inside_home.py`, `inside_guild.py`, `inside_inn.py`, `inside_temple.py`, `inside_shop.py`, `inside_hall.py`, `inside_walls.py` | furniture and floor of each place; flagstone floor and wall ornaments; walls (arcade = market, stone = forge, cottage = home, hall = guild, one manner each for the inn and the temple) |
| `tools/buildings/fernvale-r18d/inside-build.py` | builds the R18 models (source, `.site.json`, stand-in) into `assets/village-town/inside-r18/` |
| `tools/buildings/clay/claypieces.py` | sculpts them into R20 clay models for `assets/village-town/inside-r20/` |
| `tools/check-inside-map.cjs` | measures, walks and photographs the result |

## Steps

1. **Read the 2D map.** Open `village-place.html?place=<id>` and take a screenshot. List its stations and props with positions
   (`js/game-settings.js` holds the saved layouts) and open the picture of every piece. The list is the work order: nothing is left out.
2. **Model each piece** from its picture with `inside_kit.py`. Put a new place's furniture in its own `builders/inside_<place>.py` with a
   `PARTS` table and add that file to the part → builder map in `inside-build.py`.
   Reuse pieces that exist (lamp post, bench, crates, plants, well).
   A model's front looks to −y in the builder, which is SW in the map at `rot` 0. Units are metres; one map cell is 0.787 m.
   Build with `python3 tools/buildings/fernvale-r18d/inside-build.py [part …]` (about 11 s for all 43).
   Then sculpt: `CLAY_SRC=assets/village-town/inside-r18 python3 tools/buildings/clay/claypieces.py <out> <models>` (25 s for the market's 41;
   needs numpy, scipy, scikit-image, fast_simplification, pillow) and copy the `.clay.gz` files to `inside-r20/`.
3. **Room.** The hall models are cut for a 24 × 23 cell floor. Another floor size needs its own floor and walls: see `inside_forge.py`
   and `inside_home.py`. Look at the building's outside first, then add a new manner to `inside_walls.py` (`*_low`, `*_high`, `*_corner`, with `deco` / `hang`
   callbacks for what hangs on the walls; `HALL.H` = wall height).
   Name the parts `<place>-hall-floor`, `<place>-hall-{ne,nw,sw,se}-{low,high}`, `<place>-hall-corner-{low,high}` and set `"hall": "<place>-hall"` in the layout.
   Something built into a wall (a chimney breast) belongs to the high wall, so it goes when the wall is cut. Close backs and tops: turned views show them.
   Give it wall details that fit the place (forge: soot and tools; guild: banners and notice boards).
4. **Layout json.** Copy the market's. `u,v` is the true centre of a piece on the floor, not the 2D picture's anchor. `size` is
   `[along the front, depth]` in cells. Each station needs `door` (where the hero stands, free floor in front) and, with a keeper, `vendor` + `face`.
   Station ids must equal the 2D map's ids, or their actions are lost.
   `"town": true` on an item reuses a model of the town by its own name; `fires` lists warm flickering lights.
5. **Town outside.** Set `town.plan` to the town's plan and `town.at` to the building's x, z in it. `inside.js` crops the plan round the room and
   leaves out the building itself and whatever stands between the camera and the room, for each of the four turns.
6. **Switch on.** Add the place to `LAYOUT` in `js/place-3d.js` and to `PLACES_3D` in `village-place.html`. It is then the default.
   The last other inside (the bakery) runs on `place-interior.html`, which has no 3D switch yet.
   Villagers' homes are one kind: `?place=<house id>&kind=house&owner=<villager>`, layout `insides/house-<owner>.json` (with its own `spots`), models `home-<owner>-*` from `inside_house.py`.
   `homeRoom()` in `js/village-town-bridge.js` opens the room only while the owner is in; else the door page answers. Check: `node tools/check-inside-map.cjs "npc1&kind=house&owner=tom"`, `e2e-inside-3d.cjs --only 8|9`.
7. **Check.** `node tools/check-inside-map.cjs <id> /tmp/inside`, then look at all five pictures yourself.
   `node tools/e2e-inside-3d.cjs --only 1 --place <id>` walks in from the real game (2 to 5 minutes without a graphics card, run one or two at a time).
   Also run `test-place-camera`, `test-town-walk` and `test-station-actions`. Players never get a 2D map or an older model in place of a 3D room (v98.1595): a file that is missing stops the room with the message of `js/only-3d.js`, so run `node tools/test-fetch3d.cjs` after changing a layout or models.
8. **Take the 2D out.** List the pictures the 2D map loads that no other room, town, battle field or editor list uses, and delete them in the asset PR. Point the saved layout,
   the default map and `GONE_ART` in `village-place.html` at pictures that stay, so the emergency map (no WebGL) still works and asks for nothing missing.
9. **Show the user** a day picture, a turned view and a night picture, with the 2D map beside them if the change is large.

## The view

- Real perspective camera, the R20 town's angle and lens. The page keeps its flat 2:1 map for panning (`PLACE_VIEW.flat`); what is on screen goes through the camera (`project` / `inv`).
- `PLACE_VIEW.back()` stands a step further back than the 2D map, so the hero keeps the size he has in the town.
- Blur `.6` (`layout.blur`): at the town's full strength the stalls at the edge of the room go soft.
- Earlier versions used photographs of the town as a backdrop. The user sent them back twice (the room floated, the slant did not match). Do not go back to that.

## The same kind of place in another town (user, 24 Dec 2026)

An inn in Fernvale and an inn in Shorasa must not look alike inside, and the difference comes from the **town's master art**.
Before designing a room of a kind that already exists, or any room outside Fernvale, read [references/town-differences.md](references/town-differences.md): sources, what each realm locks indoors, the towns' dials, an example, the check.

- The **kind** gives the furniture a player must recognise and the services. The **realm** gives walls, windows, hearth, wood and palette (locked, `docs/ART-MASTER-REALMS-TH.md`). The **town** gives the seven dials: roof tone, accent, signature, wear, height and base, floor, night light.
- Another realm: walls, windows, hearth and furniture all change. Same realm: the locks stay, at least 5 of the 7 dials differ. The floor plan always differs. Colour alone is not a difference.
- Walls, counter, hearth and signature piece are never shared. Plain pieces (stools, crates, barrels) may be.
- Before the pull request, put the rooms of the same kind side by side in one picture and look.

## People and services of a room that used to be `place-interior.html`

- `spots` in the page's default map: where people stand, by the tag of their schedule (`js/village-life.js`): work, bar, table, stage … (`js/place-people.js`).
- A service the page runs itself (rent a room, party panel): `LOCAL` in `js/place-talk.js`; the station's action id is its key.
- `solid` in the layout json blocks ground that has no model of its own (stairs that belong to a wall).

## Traps

- **Check that the town's door leads to the room** (`e2e-inside-3d.cjs --only 1 --place <id>`). Doors of editor places and of every place outside `CORE` in `js/village-town-bridge.js` open `place-interior.html`. That page has the conversation window (gifts, recruiting, hired work): add the place to `PLACES` in `js/place-talk.js`, or these are lost.
- Wall tops: everything above 4.7 m is cut off by the clipping plane of `inside.js`. Heights in the builder are stretched by 1.109, so keep `HALL.H` + roof tiles at 4.2 m or less (the inn: H 3.88) or the coping is cut to shreds.
- A thin cloth or paper with a back throws its shadow on itself (dark squares). Use one skin (`sheet` in `inside_guild.py`) or `hangcloth(…, thick=.02)`. Rugs lie at .05 m or more, or floor stones come through.
- Smooth stone (marble, clean plaster) looks dirty with the usual rough skin: build it with `SKIN = 'N'` (`inside_hall.py`) and draw the block joints.
  White frames and pale floors burn out in daylight: choose them a tone darker than they should look.
- Panels, reliefs and floor inlays that lie in the same plane as what is behind them flicker or break up: raise them. Look at a close picture, not only the whole room.
- `js/place-talk.js` is loaded only for the places listed in `village-place.html`: add the new one, or its services do nothing (`e2e-inside-3d.cjs --only 6` shows the pattern for the temple).
- Do not run `tools/scan-asset-usage.cjs` with a short time limit: when it is stopped midway it writes poor data to `data/asset-usage.js`.
- Game pages rewrite every `<img>` address, so the atlas is fetched by hand in `inside.js`. Textures are the shared `village-town/3d-r18/r18-atlas/*.webp`.
- A room larger than its building can run into the neighbour's house (the shop and the inn). Look at all four turns; move `town.at` a few metres off the house, toward open ground.
- The floor is `2w` by `2d + 1` cells (v from `-d` to `d + 1`): cut `LX`, `LZ` in the builder to that.
- A station with one action runs it at once. Give one that costs the player something (theft, an offering) a second choice, so that a menu opens first.
- The wood skin is warm: blue paint turns green on it. Take a stronger blue than you want to see (`BLU` in `inside_walls.py`).
- Test browsers (`navigator.webdriver`) get 2D unless they ask with `?view=3d` or `fernvale-view-v1` = '3d'.
- `assets/village-town/r18d-review/` is left out of the published site. Never point the game at it; ship from `inside-r20/`.
- A hidden frame of the game may keep getting animation frames. `village-3d.html` stops drawing while a place is open; keep that, or the room starves.
- Cloth uses front faces only; two-sided cloth flickers. Keep beams below the awning.
- Models live in the second repo, `agrenor-assets`. Merge its PR before the game's.
- Any failure (no WebGL, a missing model) puts the 2D map back without a message on screen. If the 3D room does not show, read the console.
- The cloud machine has no GPU, so its frame rate says nothing. The market with its town has not been measured on a computer with a graphics card; `keepUp()` in `place-3d.js` drops shadows, then the blur, under 24 fps. Do not measure or tune for phones (AGENTS.md: no mobile work for now).

## Finish

Record it in `docs/TODO.md` and at the end of `docs/CHANGELOG-TH.md`, raise the version, and update this skill when the user sets a new rule.
