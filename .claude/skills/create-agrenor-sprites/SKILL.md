---
name: create-agrenor-sprites
description: Create or audit Agrenor tactical RPG full-body character sprites, village idle poses, walk cycles and paired SW/NE sheets. Use for Arz sprite generation, semi-SD scale matching, pose previews and cross-sheet palette consistency.
---

# Agrenor character production

## Anchor each sheet

- Inspect the approved original for every generation. For Arz use the bundled assets/arz-master.png (1402 × 1122). The left figure is SW front three-quarter toward screen left. The right figure is NE rear three-quarter toward screen right. Keep the master immutable. A new trial does not supersede it without approval.
- For another character use their own approved face, outfit, height and build from Scale Lineup. Use Arz for rendering quality only. Avoid obsolete references. Preserve distinguishing features, silhouettes, sex and age.
- Attach the same master directly to every image call. Never use a preceding generated sheet as the sole reference. State the direction, pose order, camera, scale, materials and light explicitly. Preserve semi-SD anatomy at roughly 4.5 heads, 21–24% head height when standing, warm fine outlines, softly painted material texture and subdued upper-left lighting. Match the individual reference over generic style adjectives.
- For Arz keep chestnut hair, sharp dark brows and eyes, muted olive hood down, worn gold botanical trim, ochre scarf, brass brooch, crossing leather straps, single hip pouch, ivory sleeves, dark fingerless gloves, umber trousers and thick cuffed brown boots.

## Produce paired sheets

- Use one character and one direction per action sheet. Generate two poses side by side per sheet, one row, aiming for about 1100 px standing height per figure at native resolution. Split six poses into three separate sheets. Use extra padding for overhead hands and preserve natural crouch height.
- Limit each production round to at most FOUR sheets TOTAL across directions and characters (up to eight poses). Count retries toward this limit. Use fewer sheets for difficult poses. Stop for visual review before the next round. Never submit five sheets together.
- The approved Arz anchors are assets/arz-sw-look.png for color, crispness and fine costume detail and assets/arz-ne-stretch-yawn.png for rear head size, pose and cloak shape. Attach the relevant example alongside the master. Match the full rounded back of the head, hood folds, broad shoulder mantle, flared embroidered tails and boot-cuff hem level. Do not pinch the cloak at the waist in hands-on-hips poses. Check hair highlights, stitching, clasps and gold embroidery at equal display size before accepting a sheet. Avoid automatic desaturation or sharpening. Use transparent PNG with empty space between sprites, all feet registered, full silhouettes including raised hands and held items, no ground shadow, text or decorative effects.
- For village idle place look left, look right, stretch overhead, yawn, crouch, hands on hips in reading order. Keep the torso facing the requested direction during head turns. Keep hands empty. Preserve the reduced body height of a crouch. Let hands rise above the crown without reducing the character.
- Generate SW and NE independently from the master. Derive SE from SW and NW from NE by horizontal reflection in the viewer or engine. Mirror anchors and offsets exactly once. Inspect identity and asymmetrical props.
- For modular equipment when requested, use flat violet #8A2BE2 only on the held object. Preserve the hand and finger silhouette. Inspect the grip layers, book front covers and rear pages. Check the actual export color rather than assuming an exact key. Keep unused placeholder colors out of final gameplay.

## Verify before replacement

1. Inspect actual alpha and connected bounds, including inner gaps between arms, legs, straps and cloak. Review on dark and light backgrounds. Preserve eye whites, teeth, sleeve highlights and embroidery. Detect crossing cells and clipped tips before cutting.
2. Compare each facing to its corresponding master at matched camera scale using a neutral standing baseline. Measure the hair width excluding raised hands, crown to chin for SW and crown to nape separately for NE. Record shoulder landmarks only where visible. Never normalize to the bounding box of a pose with raised hands or bent legs. Report estimates and hidden landmarks separately.
3. Target ±3% head width and height, ±5% visible shoulder span and CIEDE2000 ≤5 per sampled material. Compare equivalent hair, cloak, trousers and boot samples in sRGB converted to Lab under the same lighting. Avoid sampling skin, metallic trim or transparent edges. Inspect the actual face and pose even if numerical tests pass.
4. Separate raw results from calibrated preview values. Show the master next to each pose on a shared foot line, include a head zoom and check all mirrors. For failures revise only affected poses or apply explicit registration corrections. Avoid cumulative warping. Reuse the original for retries.
5. Before replacing assets, inspect sharpness during movement, exposed eyelids only, stable feet, no doubled limbs and correct layering. Keep the existing game art until the replacement is accepted. Follow the current repository instructions for integration and user authorization for publishing.

## Guard against head shrinkage when arms touch the head

- For stretches, yawns, raised hands, crossed arms, overhead props and any silhouette touching or overlapping the hair, lock the apparent skull and face scale to the approved same-view Master and an unobstructed neutral pose first. In the generation brief reserve extra space above the crown and separate the elbows slightly where the pose permits. Expand cell padding if needed. Never shrink the head or body to fit the hands or the gap between forearms.
- Flag contact separately for SW and NE before automatic measurement. Mask out arms, gloves, sleeves and props. A connected contour can include an arm, while the visible strip between sleeves can omit hidden hair. Neither is the skull width. Use only visible anatomical landmarks. Record missing measurements as unknown. Never substitute the target width as measured data or derive a resize from an occluded span.
- Review head crops at equal pixel scale beside the neutral and Master, anchored at the neck. Check brow/eye spacing, cheek and ear positions on SW and crown, whorl, ears and nape on NE. Account for tilt and foreshortening. Use at least two independent visible cues for a scale decision. If uncertain, block automatic acceptance and request visual review. Do not silently bypass QC or mark a raw pose as corrected.
- When the head appears undersized, revise only that pose against the Master with extra arm clearance. Preserve hair overlap, sleeves, wrists, fingers, neck and foot line. For a preview, label any inferred uniform scale as an estimate and keep original pixels available. Do not distort the face to fill a target box. Inspect both mirrored views and the transition from standing to stretch before export.
- Historical regression case: Arz village stretch in cell 3 of the obsolete six-pose sheets. Current stretch is the left pose of the second pair. The initial visible heights of 93 px SW and 89 px NE versus standing targets near 108 and 104 px are warning signs. Both widths are occluded. Never reuse these ratios as constants for other poses. Compare a neutral unobstructed control and confirm that moving a fist alone cannot change head scale.

## Review hands and equipment in paired battle poses

- Compare SW and NE at the same scale. Label left and right by the character's anatomy. Trace each shoulder, elbow, wrist and thumb before approval. For Arz Battle 05 R2, the NE closed right fist shows the stitched glove back and knuckles. The fingertips curl out of sight. The left hand supporting the orb remains palm up. Check both hands in separate close-ups.
- For sword with orb or shield, keep the right hand near belt height and clear of the face in both views. For sword with tome, preserve the bent elbow and show the glove back. Inspect the cast hand independently. Check the book hinge, both outer corners, covers in SW and pages in NE. Preserve fingers in front of the lower edge.
- Compare against the corrected rear sheets in the Agrenor asset repository under `characters/hero-male/battle/source-hd/` (`battle05-r2-book-ne.webp` and `battle05-r2-orb-shield-ne.webp`). Use these for pose checks alongside the Master.
- Read each sheet's native dimensions before splitting. Keep the transparent HD source intact. For the Arz battle export, register feet at y=360 on a 384 × 384 canvas and apply the same transform to body and overlay. Inspect the composite in motion, including closed eyes, finger edges and any holes revealed by layer offsets. Keep offhand markers in preview only until equipment support is available.
