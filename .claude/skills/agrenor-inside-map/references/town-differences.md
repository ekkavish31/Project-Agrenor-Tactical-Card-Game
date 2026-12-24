# The same kind of place in another town: rooms from the town's master art

User, 24 Dec 2026: the same kind of place in different towns must look different inside, and the difference must come from **that town's master art**.
The master art describes outsides. The tables below carry it indoors; they are Claude's working draft, not yet judged by the user on a finished room.
Correct them here when the user decides otherwise. They are a standard for pictures, **not lore**.

## Sources, in this order

1. `docs/ART-MASTER-REALMS-TH.md`, data in `data/art-master-realms.json` (approved 24 Dec 2026): Nuleth, Nirtal, Noluth, Urathal, Palfren, Texia. `locks`, `palette`, `ban`, and per town `look`, `signature`, `accent`, `roof`, `base`, `night`.
2. Talchor has no entry there. Its master is Fernvale at R20 plus `docs/ART-DIRECTION-SETTLEMENTS-TH.md` (R1). What sets each Talchor town apart: `docs/ART-SETTLEMENTS-GAZETTEER-TH.md`.
3. The building the room is in, as it stands in the town plan (`js/town3d/layouts/`). The room must be believable inside it: same wall material, same shape of window.
   Outside Talchor many buildings are still old Talchor-like models (list in section 9 of the master). There the **master wins** over the old model.
4. The finished rooms of the same kind. Never start from a copy of their walls.

## Three layers

| Layer | Decides | May it change? |
|---|---|---|
| **Kind** (inn, shop, forge …) | what the room must have so that a player knows it at once, and its services | same everywhere |
| **Realm** (master art) | wall build, window shape, hearth and chimney, how the wood is worked, palette, what is banned | locked for all towns of the realm |
| **Town** (nuance) | the seven dials below | at least 5 of 7 differ from every other town of the realm |

Kind, what must be there: inn = counter, hearth, tables, way to the rooms · item shop = counter, shelves of goods · forge = hearth, anvil, tools · healer = beds or a bench, herbs, medicine shelf ·
temple = altar, seats, offering chest · guild = register desk, notice board, card case · market = stalls · bakery = oven, bread racks. The form of each piece follows the realm.

Between realms the walls, windows, hearth, furniture and palette all change. Between towns of one realm the locks stay and the dials do the work. A change of colour alone does not count as a new room.

## Realm → room

| Realm | Walls | Windows and doors | Hearth | Furniture, metal, cloth | Never inside |
|---|---|---|---|---|---|
| **Talchor** | warm grey stone foot, cream plaster in dark oak frame | arched, lattice panes | broad stone breast | round-edged oak, wrought iron, blue `#3D5A86` cloth | royal arms, purple crystal machines |
| **Nuleth** | whole dark logs above, big granite below, notched corners | small and deep, two lintel stones leaning as a gable; a wind porch inside the door | thick granite, flat cap on four feet | heavy square timber with sawtooth carving, furs, wine red `#7A2430` | plaster frame, arched windows, orange tile, a sinister look, images of gods, purple crystal |
| **Nirtal** | painted lapped boards, white corner boards and mouldings, green-grey sandstone foot | long low windows with a top light, one round window, door with a porthole | slim iron pipe stove with brass hoops | ship joinery, brass fittings, ribs of the boat-shaped roof on the wall tops | plaster frame, creepers, salt-sea things (Talfren may) |
| **Noluth** | honey brick below and above, white plaster band between, diamond frieze in the accent colour | pierced brick screens without shutters, wide flat arch in two bricks with brass studs | square brick, pierced head | low wide seats, rugs, striped cloth, round beam ends | raw mud, desert things, gabled timber |
| **Urathal** | polished red clay between posts carved with vines, round river stone foot | openings to a veranda with crossed rails | clay stove with a jar-shaped flue and lid | carved wood, woven mats and baskets, thatch edge cut smooth on the wall tops | messy straw, poverty, named gods or rites, a seat that marks one ruler |
| **Palfren** | smooth white plaster, dark stone corners, no frame | tall narrow, small white panes, blue-grey shutters; a loading door in the wall | pair of white flues under leaning slates | old ship timber, hoist and rope, chests, goods from many places | plaster frame, arched windows, orange tile, an open black market |
| **Texia** | close-fitted stones of mixed sizes, hardly a joint | one thick lintel stone with carved diamonds | stacked stone, one slab as cap | NE slate and logs · E mossy stone, leaf carving · SE red stone with black edges | one emblem for all three strips, any word on ties to Talchor |

## The seven dials, indoors

| Master's dial | In the room |
|---|---|
| 1. Roof tone | coping on the wall tops, rafters, tiles that show at the cut edge (`roof`) |
| 2. Accent | one colour on cloth, cushions, door leaves, sign (`accent`); another realm's colour only on goods |
| 3. Signature | the town's own thing (`signature`) as the big piece of the room, joined to the kind |
| 4. Wear | clean, faded, dusty, sooty |
| 5. Height and base | gallery or none, steps, raised floor, one room or two bays (`look`) |
| 6. Ground | floor material and pattern, plants (`base`) |
| 7. Night light | colour, number and place of the lamps (`night`); set `fires` in the layout |

On top of the dials, always: another **floor plan** (counter, hearth and stairs in other places; the keeper seen at once from the door) and other **small goods**, taken from what the gazetteer says is cheap there.

## Dials of the towns in the game

| Town (id) | Wear and base | Signature, indoors | Floor | Goods | Night |
|---|---|---|---|---|---|
| Fernvale `fernvale` | tidy, mended with new wood | forest: antlers, pine, flowers | boards and flagstones | timber, herbs, pumpkins | amber hearth |
| Brookmere `brookmere` | fresh, bright, low rooms | mill wheel and gears, dyed cloth on lines (yellow, sky blue) | pale boards, river pebbles | bread, grain, cloth | few candles by the window |
| Willowshore `willowshore` | limewashed, damp-worn feet | boat ribs, nets, willow wicker | sanded pier planks | fish, nets, rope | storm lanterns |
| Deepcairn `deepcairn` | stone dust, high stone foot | mine props, ore cart and rails, scales | split stone | ore, iron, plain food | miners' lamps on hooks |
| Mirnul pass `northgate` | cold, strict, thick stone | blue banners, racks, big common fire | stone slabs, straw | iron, furs, army crates | one great fire, small windows |
| Thornwatch `thornwatch` | camp: logs and canvas | pelts, map table, old mine timbers | packed earth, planks | furs, herbs, ropes | open fire, few lamps |
| Shorasa `lakenhold` | clean dressed stone, tall | dyed silks, blue and gold, columns | polished slabs, inlay | dyes, cloth, medicine | many lamps in rows |
| Nulasa `nulasa` | swept, exact | small bronze bells | large flagstones | furs, iron | row of orange windows |
| Nirasa `nirasa` | bright even paint | brass chains and floats, wrought iron rail | lake deck boards | fish, salt | gold lamps, light off the water |
| Nolasa `nolasa` | sharp patterns, strong colour | many contract banners on poles | packed earth with brick edge | cloth, salt | caravan fire bowls |
| Palasa `palasa` | high base, full carving | water-level post | river stone | food, wine | lamps along the veranda |
| Vinehollow `vinehollow` | low, mossy, steamy | grape trellis indoors, half-sunk cellar door | bare red earth, mats | wine, grapes | steam in lamplight |
| Palfren `haven` | by district: harbour narrow and busy · market warm · merchants' hall wide and white | working hoist · coloured awnings · broad steps and house banners | quay stone · flags with straw · polished flags | fish, salt, medicine, goods from every realm | all-night quay lamps · mixed shop lights · iron lamps in order |

Look the town up in the sources before building; this table is a short cut, not a replacement. The gazetteer marks with 🔒 what must not be seen or explained there. Do not invent names, gods, emblems or history to fill a wall.

## Example: one inn, four towns

- **Fernvale** (built): stone foot, ochre plaster in dark frame, arched lattice windows, golden stag over the hearth, gallery with room doors.
- **Deepcairn**: same realm, so plaster, oak and arches stay. High split-stone foot, props and a cap beam like a mine gallery, long shared tables, ore cart as the drinks counter, lamps on hooks, dust. No gallery: a low bunk room behind an arch.
- **Nulasa**: another realm, nothing of the Talchor wall stays. Logs on granite, wind porch, small deep windows, granite hearth in the middle of the long wall, box beds along the wall, bronze bells over the counter.
- **Palasa**: red clay and carved posts, one side open to the veranda, jar-flue stove, low tables on mats, the water-level post by the door.

## Work order

1. Fill this card and put it in the PR text; fill it before modelling:
   `kind · town · realm locks used · dial 1–7 (this town / nearest room of the same kind) · floor plan in one line · signature · banned here`.
2. Count the dials that differ. Fewer than 5: change the design, not the paint.
3. Build own walls in `inside_walls.py` (`<realm>_<kind>_low / _high / _corner`; a second town of the realm may share the realm's window or hearth helper, not the finished wall) and
   `js/town3d/insides/<kind>-<town>.json`. Plain pieces (stools, crates, barrels) may be shared within a realm; counter, hearth, walls and signature piece may not.
4. The town needs a door that opens the room: today only Fernvale's places can be entered, the other towns show a menu. `LAYOUT` in `js/place-3d.js` is by place id alone, so the first room outside Fernvale must add the town to that key and to the saved spots.
5. Before the pull request make one picture with the rooms of the same kind side by side, same angle and hour, and one of the room beside its building.

## Check

- Cover the signs: can one tell the **realm** from the walls and windows, the **town** from signature, colour and floor, and the **kind** from the furniture?
- At least 5 dials differ, and the floor plan too.
- No lock broken, nothing from the `ban` line or 🔒 in the picture.
- The room fits its building: windows and wall material match the master, night light has the town's colour.
