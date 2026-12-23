---
name: create-agrenor-building
description: สร้างและปรับอาคาร 3D หรือพร็อพแผนที่ Agrenor ตามมาตรฐาน R18 ถึง R20 และ Hotel V5 ของ TalChor โดยยึดโมเดล 3D ที่อยู่ในเมืองปัจจุบัน รวมวัสดุสไตล์ภาพวาด GLB พรีวิว WebGL การชน บันได ทางเข้า และการบังสไปรต์ ใช้เมื่อขอทำโรงแรม บ้าน ร้านค้า หรืออาคารแบบ Hotel ในเกม
---

# Agrenor buildings

Start from the building's current 3D model as it stands in the town (`village-3d.html`) and its entry in the layout. The old 2D pictures (`assets/village-town/*.webp`) are no longer a reference: the 3D town has moved far from them (user, 23 Dec 2026). Do not model from them, compare with them or show them to the user; compare before and after in the 3D town with the same camera, and take quality from the buildings already approved there. A picture counts only when the user supplies it for that job. Use the TalChor Hotel workflow for fidelity and technical conventions. Preserve the target's architecture and regional identity. Keep any unseen rear service entrance simple, rectangular, and off center unless the reference specifies otherwise.

For a building outside Talchor, read `docs/ART-MASTER-REALMS-TH.md` first (data: `data/art-master-realms.json`): it lists what is locked per realm and what may differ per town. Approved by the user on 24 Dec 2026. Sample houses, one per realm: `tools/buildings/fernvale-r18d/builders/realms_r20.py` (shared roofs, walls and paints; look with `village-3d.html?town=<id>&r20=preview`). Painted or limed parts use atlas cell 0 and go in `ap.CLEAN`, or the Talchor moss and ochre tint them brown.

## Reproduce or adapt the hotel

Read references/hotel.md before adapting the model. Start at the game repository root with Python 3, NumPy, g++ and Node.js available. Use the separate ekkavish31/agrenor-assets checkout at assets/. If it is missing, run `node tools/fetch-assets.cjs` first. Keep generated output in a separate directory.

```sh
ROOT="$PWD"
S="$ROOT/.claude/skills/create-agrenor-building/scripts"
node assets/village-town/hotel-v5/unpack.cjs
WORK="$(mktemp -d)"
cd "$WORK" || exit 1
python3 "$S/prepare.py" "$ROOT/assets/village-town/hotel-v5/Hotel-v5.glb"
python3 "$S/hotel.py"
node "$S/check.cjs" Hotel-v5.glb
```

The builder emits the model, site.json, compressed WebGL geometry data and meta. For another building, adapt a working copy of the builder, mark all new semantic parts at creation time, replace the Hotel-specific checks and use new output names. Keep the local axis contract consistent. Scale the AO projection for larger objects and respect its extent check. Reuse the painted atlas for shared materials. For other materials produce new seamless swatches and rebuild UVs and normal maps.

## Inns for other towns (recipes)

Fernvale's Hotel V5 is the original of the inn family. For another town's inn add a recipe at the end of `scripts/hotel.py` and run `python3 "$S/hotel.py" <recipe>`. Read `references/variety.md` first: a town must differ in colour by region, structure, size, land plot and small decor (colour alone does not count), plus age, one signature piece, terrain, weather layer and sign/flags. The default recipe `fernvale` must stay byte-identical to the shipped GLB.

## R18 environment quality (default for new TalChor districts)

R18D is the approved home-district direction except the temple: redesign the temple from TalChor architectural vocabulary before promoting it. The R18D handoff is at `tools/buildings/fernvale-r18d/`; review models and atlases are in the separate asset repository at `village-town/r18d-review/`. The R18 sample cottage is the user-confirmed TalChor Master Art, with priority on architectural design AND texture quality. R18 means a complete quality gate over every visible element, never a selectable menu of improvements. For a scene, district, or village upgrade, inventory every asset ID and all scene layers; do not label a partial upgrade R18. Read [references/fernvale-r18.md](references/fernvale-r18.md) before editing. The current approved look of Fernvale is **R20** (macro-photograph camera, blur by distance, readable leaves, clay models piece by piece): read its section in the same file before you change the camera, blur, trees or clay models, and use it for a town that is to match Fernvale. Keep Hotel V5 as the architectural/collision baseline; R18 adds coherent materials, vegetation, roads, terrain relief, lighting and efficient depth-aware rendering at neighborhood scale.

- Start from the current baked town layout and current canonical model IDs. Preserve placements, road/path widths, door/trigger locations, collision, camera and character scale unless explicitly asked to redesign.
- Assess and upgrade every visible building against the master in both architecture/geometry and material/texture (not a material-only recolor). For applicable roofs use the user-approved hero roof from `scripts/master_roof.py` and its dimension-adaptable `scripts/talchor_roof.py` profile, not the generic linear-gable helper. Apply the complete R18 checklist to every prop, tree, road and other scene component. Retain existing geometry only when explicitly demonstrated to already meet the applicable master criteria, with evidence in the audit. Build exterior furniture, foliage and paving as independently reusable assets or deterministic scene dressing, not as one baked house or flat background.
- Review a gameplay-scale daylight, morning and night shot at the same camera plus an overview. Protect sprite sharpness and depth occlusion; do not use a second full-world render just to apply the miniature effect.
- Deliver GLBs, compatible site metadata, shared atlas, reproducible scene code, before/after measurements, and an integration status. A preview is not a merged game feature; verify live navigation, sprites, lighting and hardware frame time when integrating.


## Art and runtime

Use the approved Hotel V5 detailing standard. Map each visible bay of the current 3D model before repeating any module. Keep window counts, pane patterns, frame depths, shutter hardware and sill profiles by location. Review the entrance, roof and side elevations at close range and at gameplay scale. Keep the footprint and door metadata unchanged for detail passes. See references/hotel.md for the approved examples.

1. Match the footprint, doors, visible roof ridges, eaves, heights and wall axes before adding small parts. Compare silhouettes at equal width and identical orthographic angle. Keep the base flat. Leave removable grounds, terrain and road decoration outside the asset.
2. Build beams, masonry and individually overlapping curved tiles. Align wood grain with each beam. Use beveled silhouettes, deliberate roughness and patina, restrained edge highlights and AO. Layer vines, flowers, lantern cages, warm light, signage and useful props with clear walking gaps. Test at map size and near the entry.
3. Emit reusable local wall boxes, post bases, barrel circles, furniture, walkable floors, stair levels and door triggers alongside geometry. Exclude decorative foliage, light, overhangs above head clearance and upper stories from ground collision. Size passages against actor diameter. Handle low obstructions explicitly. Apply scripts/collision.js to local metadata with the placement transform and a world-space actor radius.
4. Render the alpha-cutout sprite at its foot position on a vertical camera-facing plane. Compare each visible pixel with the actual scene depth using the same camera and elevation. Keep any player marker or x-ray optional. Collision alone never enables occlusion. For an existing Canvas map, implement a shared depth pass or equivalent before dropping its blue sorting frame.
5. Validate front/back and rotated views, diagonal sliding, narrow aisles, high movement speed, four stair levels, door exit/reentry and actual occlusion behind an opaque wall. Check one daylight and night image. Verify GLB import and preserve custom extras. Distinguish prototype from live integration. Report triangle count, performance limits and remaining manual choices.
