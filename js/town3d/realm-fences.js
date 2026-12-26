// The garden walls and fences of the towns outside Talchor (26 Dec 2026): every realm its own masonry (a) and light fence (b),
// models scape-fence-<realm>-<a|b> from tools/buildings/fernvale-r18d/builders/fences_r20.py. The baked plans keep their places and name the
// common low stone wall and clipped hedge; this puts the realm's own pieces there, one kind per lot. ?fences=0 = as before, for comparing only
const REALM = { nulasa: 'nul', nirasa: 'nir', nolasa: 'nol', palasa: 'ura', vinehollow: 'ura', haven: 'pal' };
// share of the lots: stone walls that become the light fence instead of masonry · hedges that give way to the light fence (none grows on the steppe)
const SHARE = { nul: [.45, 1], nir: [.40, .55], nol: [.35, 1], ura: [.30, .60], pal: [.30, .55] };
const PIECE = /^(wall-stone-wall-low|plant-hedge)(-1|-2|-post|-gate)?$/;
const pick = (n, k) => { const v = Math.sin(n * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v) };
/** changes the models of a baked plan in place; call it before the models are loaded and before the shrubs are chosen */
export function realmFences(L) {
  const realm = L?.town && REALM[L.town.split('~')[0]]; if (!realm || !L.scape || new URLSearchParams(location.search).get('fences') === '0') return;
  const [light, hedge] = SHARE[realm];
  for (const o of L.props) {
    const m = o.fence && PIECE.exec(o.model || ''); if (!m) continue;
    const lot = pick((o.bi ?? 0) + 1, L.seed % 97 || 3), kind = m[1] === 'plant-hedge' ? lot < hedge && 'b' : lot < light ? 'b' : 'a';
    if (kind) o.model = `scape-fence-${realm}-${kind}${m[2] || ''}`;
  }
}
