# Agrenor Fit 07 Studio V27

Use the matching agrenor-assets checkout at `assets/`. From the game root with Node 24, install sharp locally if needed and build into a new file.

```sh
npm install --prefix tools/characters/fit07-studio --no-save --package-lock=false sharp@0.35.6
node tools/characters/fit07-studio/build.cjs
```

Open `Agrenor-Fit07-Studio-V27.html` in Chrome or Edge. The output embeds all images, fonts and selection maps. No network access is needed. The builder refuses to overwrite a file. Keep the generated HTML outside the game distribution.

Choose a character, class, direction, pose and frame. Click a piece or select it from the list, then drag or use the arrow keys. Shift moves by ten pixels. The two copy buttons target the next frame or all frames of the same pose and direction. Space toggles playback. The overview pairs SW and NE. Export JSON to back up changes before switching browsers. PNG sheets use 254 px square cells.

## Data and limitations

The source root is `characters/source-hd/class-equipment/fit-07/` in the art repository. The mapping in `v27/studio/metadata.json` resolves all 168 standing images including 24 base outfits. It reuses unchanged V24 images. The character packs contain selection maps and 646 pose frames in total. Clips vary in length. Some strikes have two keyframes. Sister's walk uses the in-between sequence.

Standing composites are the approved artwork. Some selections use only the visible pixels of a piece, so large edits may expose seams. Motion uses pose-specific base images with trial positioning of standing pieces. These previews and local edits never change game movement, attacks, or saved games. Use the JSON export for further fitting review.
