# TalChor Hotel reference

Use `assets/village-town/hotel-v5/Hotel-v5.glb.gz` from the asset repository. Unpack it with the adjacent `unpack.cjs`. See `assets/village-town/hotel-v5/README.md` for the checksum and the tested collision data. The V5 model itself is the reference (the old 2D picture inn.webp no longer is, user, 23 Dec 2026). Preserve the three offset wings, red tile ridges, three chimneys, central stone arch, projecting tankard sign, striped awning, terrace seating, and rear single service door. The reference silhouette is about 0.63 high per unit projected width in its reference pose.

For map placement, use the orthographic 2:1 projection in `tools/render-glb-iso/README.md`. Check that both ground axes match `project()` in `village-town.html` at the same scale. Use x = 28(u − v), y = 14(u + v) relative to the origin. Align the main entrance at GLB X = −0.65 and Z = 7.62 with the existing inn entrance. For connecting fences, check `js/iron-fence.js` and run `node tools/test-iron-fence.cjs` from the game root.

For the standalone V5 preview only, use an orthographic camera at 0.785 radians azimuth and 0.445 elevation. In the builder's Z-up coordinates the V5 focus is (-0.34, -0.56, 4.32). For glTF map (u,v,h) to (u,h,-v). The GLB's first three embedded PNGs are albedo, emission and tangent normal. Preserve COLOR_0, TEXCOORD_0 and the complete material. Light and ground effects in the viewer are separate. The AO kernel samples 64 directions. Keep 30 pixels per unit for the original and reduce for larger scenes to avoid overflowing the 1024-square bake target.

When adapting the original standalone HTML viewer if available, replace the geometry through its [vertexCount,indexCount,lamps] and gzipped geometry buffer. Buffer order is XYZ float32, RGBA bytes, uint32 triangle indices, then UV float32. Keep shadow geometry, camera bounds and lamps synchronized. Original V5 uses a 4 by 2 atlas. First row holds neutral, clay, stone and plaster. Second holds timber, window glow, foliage and spare.

The node's extras.agrenor payload contains blocks (axis-aligned local rectangles or circles), floors (rectangles with top z), and doors (x,y, outward nx,ny and radius). Height values already include the Hotel's vertical factor. Read the node data before any importer strips extras. A host game must call buildingPhysics and handle door events. Use a uniform positive scale. For multiple buildings solve nearby instances in world-space substeps. Test each doorway from both sides of its activation radius. The bundled test exercises the single-building exterior. Never infer door intent from a bare merged mesh.

## Approved Hotel V5 details

Render at the map angle and compare with the model before the change. Inspect the entry and the facade close up. Check the collision metadata against `assets/village-town/hotel-v5/site.json`.

- Use rectangular four-pane dormers, a double arched casement with wood shutters above the entrance, and exactly two leaded diamond panes with paired olive shutters over the striped awning. Use segmented stone arches, projecting sills, separate planks, iron straps and small brass studs.
- Set two smaller timber windows along the upper gallery. Center the right gable casement above the broad flower balcony and terminate the ground post below it. Keep rafters, diagonal braces and lanterns clear of the glass.
- Include hanging flowers, curved sign ironwork, stocked bottle shelves and warm pools of light. Transfer the level of detail to other buildings while following their own current 3D model.
- Check the master against 338632 triangles, 32 blockers, 7 floor sections and 2 triggers. Treat these as Hotel regression values only. Benchmark before using full geometry in a village. Keep the master intact when making lighter variants.
