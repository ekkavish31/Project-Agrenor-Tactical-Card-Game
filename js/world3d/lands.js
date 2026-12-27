// The lands of the 3D world map v6.9 (snow, woods, rock, rivers) as the map in the game draws them. The picture data/world-r20/lands.webp comes from tools/world-map-3d/game-lands.py;
// the hexes got the same ground from tools/world-map-3d/bake-lands.mjs (NORCHORTAL_K2.lands), so what you see is what you walk on.
import { get3d } from '../town3d/fetch3d.js';

/** → { w, h, forest, snow, rock, ash, water, warm, range } : numbers 0…1 on the grid of the heights */
export async function loadLands() {
  const [L, bytes] = await Promise.all([get3d('data/world-r20/lands.json', { as: 'json' }), get3d('data/world-r20/lands.webp')]);
  const pic = await createImageBitmap(new Blob([bytes], { type: 'image/webp' }), { colorSpaceConversion: 'none' }), cv = document.createElement('canvas'); cv.width = L.w; cv.height = L.h;
  const g = cv.getContext('2d', { willReadFrequently: true }), out = { w: L.w, h: L.h };
  L.tiles.forEach((name, i) => { g.drawImage(pic, -(i % L.across) * L.w, -Math.floor(i / L.across) * L.h); const d = g.getImageData(0, 0, L.w, L.h).data, v = out[name] = new Float32Array(L.w * L.h); for (let k = 0; k < v.length; k++) v[k] = d[k * 4] / 255 });
  return out;
}
