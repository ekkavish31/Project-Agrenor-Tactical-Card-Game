# Fit 07 V24 standing production

Run from a checkout of the game with the corresponding **agrenor-assets** branch at `assets/`. The tools read the approved standing art and write to a new or empty directory only. They never update live game files.

Tested on Node 24 with sharp 0.35.6 (libwebp 1.6.0) and @napi-rs/canvas 0.1.100. Use Liberation Serif and DejaVu Sans for matching sheet labels. Install the two dependencies locally if needed.

```sh
npm install --prefix tools/characters/fit07-standing --no-save --package-lock=false sharp@0.35.6 @napi-rs/canvas@0.1.100
node tools/characters/fit07-standing/assemble.cjs ../fit07-proof
```

The build verifies 96 HD images against decoded RGBA, creates 96 lossless WebPs at 384 × 384, checks their foot lines and compares their bytes with the game files or the original V24 checksums for the 24 SW outfits replaced in V27. It writes the two 4200 × 9916 comparison sheets and small previews. A different renderer or encoder may fail exact checks. Read the output before replacing anything.

## Source layout

The root is `assets/characters/source-hd/class-equipment/fit-07/v24/`.

- `SW/` and `NE/` hold the approved 1152 × 1344 composites. Unchanged body regions, rear views and seams come from these masters. This is a final fitting workflow. It does not reconstruct hidden body parts or separate every piece of armour.
- `Hood/fit.json` gives the per-character placements and locked shoulder rows. The fitted `Heads/` already include the shading. For custom SW faces put the fitted `Layers/Wrap/` over the face and `Layers/Rim/` above it. Both share the head origin. Avoid duplicating them on a finished head. `Hood/` also contains the untailored source art.
- `Parts/` holds transparent accessories. The first letter identifies the circlet (c), lion band (w), winged helmet (g), fur (f) or scarf (s). The second letter gives the SW (s) or NE (n) view.
- `Inputs/<name>.png` contains six stacked 435 × 213 SW crops. The first is the uncostumed neck, followed by Guardian, Warrior, Mage, Ranger and Cleric before the depth fix. Each starts at x=345 and y=chin−105 on the full canvas. The two other input files, `Own-Clothes.png` and `Warrior.png`, are Kier's original NE layers.
- `layers.cjs` contains anchor tables, part tinting and head placement. `collars.cjs` places the throat in front of the lining and behind the near fold. `grade.cjs` restores the intended metal and fabric colours for Kier. `runtime.cjs` exports game files. `sheets.cjs` reads the assembled HD outputs and `boxes.json` to place each row on the review sheets.

All coordinates are specific to these eight standing poses. For a new pose, use its own face, shoulder and sole anchors and validate the result independently. Keep drafts separate from the approved masters.
