// What ground a hex of the game gets from the lands of the main map v6.9 (for bake-lands.mjs). Water, towns, roads and what stands on a hex never move.
// places whose story needs the wood round them: hexes of the game's own wood that stay, on top of the main map's
const GROVE = { home: 7, logham: 6, thornwatch: 7, brookmere: 8 };
const ROW = Math.sqrt(3), PLACE = t => t.poi && !t.poi.town && t.poi.id !== 'home';
/** gives every hex the ground the main map has there · box = the grid of the heights { x0, z0, s } → the list of what changed */
export function repaint(world, G, L, box) {
  const changed = [], S = G.SCALE || 1, mean = (v, t) => { const x = Math.round(((t.c + (t.r & 1) * .5) * 2 - box.x0) / box.s), z = Math.round((t.r * ROW - box.z0) / box.s); let a = 0; for (let j = -2; j <= 2; j++) for (let i = -1; i <= 1; i++) a += v[(z + j) * L.w + x + i]; return a / 15 };
  const groves = [{ ...world.home, id: 'home' }, ...world.towns].filter(p => GROVE[p.id]);
  const gate = world.towns.find(p => p.id === 'northgate');
  const kind = t => {
    const old = t.biome; if (old === 'water' || old === 'volcano' || old === 'sand' || PLACE(t)) return old;
    if (old === 'forest' && groves.some(p => G.dist(p, t) <= GROVE[p.id])) return old;
    if (old === 'hills' && G.dist(world.home, t) <= 3) return old;   // the hill of the prologue's old mine
    if (old === 'mountain' && gate && G.dist(gate, t) <= 9) return old;   // Mirnul is a pass: its peaks stay
    const wood = mean(L.forest, t), snow = mean(L.snow, t), rock = mean(L.rock, t), high = mean(L.range, t);
    // Nor'Qrad stays one wall with one way through, Nir'Qrad (tools/seal-norqrad.cjs) : east of hex 150 only the wood that leads up to that pass opens
    if (old === 'mountain' && (high > .3 || t.c >= 150 && !(wood > .45 && t.c <= 160))) return old;
    if (mean(L.ash, t) > .3 || old === 'ash' && t.r > 176) return 'ash';
    if (wood > .45) return 'forest'; if (snow > .5) return 'snow'; if (rock > .55 || high > .5) return 'highland'; if (rock > .25 || snow > .25) return 'hills'; return old === 'swamp' || old === 'hills' ? old : 'grass';   // low hills on the main map's plain stay: the kobolds, rock apes and scorpions of the forge's recipes live there
  };
  for (const t of Object.values(world.tiles)) {
    let b = kind(t); if ((b === 'snow' || b === 'ash') && G.dist(t, world.home) <= 9 * S) b = 'highland';   // the country round Fernvale stays mild (js/world-gen.js)
    if (t.biome !== 'water' && t.biome !== 'mountain') t.river = mean(L.water, t) > .22 && !t.poi;
    if (b !== t.biome) { changed.push({ t, from: t.biome, to: b }); t.biome = b }
  }
  // a foe that does not live on the new ground gives way to one that does; the same one every time
  let foes = 0; for (const { t } of changed) { const l = G.FOES[t.biome]; if (l && t.enc?.foe && !l.includes(t.enc.foe)) { t.enc.foe = l[(t.c * 31 + t.r * 17) % l.length]; foes++ } }
  return Object.assign(changed, { foes });
}
