// Walking speed by ground in the 3D towns (creator, 19 Dec 2026):
//   main road (cobble) ×1.5 · side road / lane (dirt) ×1.25 · everywhere else ×1.
// Path finding (js/town3d/nav.js) counts TIME, not metres, so walkers keep to the roads by themselves and cut across the grass
// only where the shortcut really saves time (a grass shortcut must be under 2/3 of the main-road way to pay).
// The paved town square counts as main road (it is the main road's own paving; walking round its edge would look silly).
import { plazaRect } from './roads3d.js';

export const ROAD_SPEED = { main: 1.5, lane: 1.25, other: 1 };
export const roadKind = r => r.type === 'cobble' ? 'main' : 'lane';

// distance from (x, z) to the segment a–b
function segDist(x, z, a, b) {
  const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz;
  const t = l2 ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / l2)) : 0;
  return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t);
}

// speedAt(x, z) → multiplier for the ground under (x, z); fast enough to sample a few thousand points
export function roadSpeed(L, sp = ROAD_SPEED) {
  const segs = [];
  for (const r of L.roads || []) {
    const k = sp[roadKind(r)] || 1, hw = r.w / 2;
    for (let i = 1; i < r.pts.length; i++) {
      const a = r.pts[i - 1], b = r.pts[i];
      segs.push({ a, b, hw, k, x0: Math.min(a[0], b[0]) - hw, x1: Math.max(a[0], b[0]) + hw, z0: Math.min(a[1], b[1]) - hw, z1: Math.max(a[1], b[1]) + hw });
    }
  }
  segs.sort((p, q) => q.k - p.k);   // the fastest road wins where two meet
  const P = L.plaza, R = P ? plazaRect(L) : null;
  const inPlaza = (x, z) => !P || !P.r ? false : R ? x >= R.x0 && x <= R.x1 && z >= R.z0 && z <= R.z1
    : P.shape === 'square' ? Math.abs(x - (P.x || 0)) <= P.r && Math.abs(z - (P.z || 0)) <= P.r : Math.hypot(x - (P.x || 0), z - (P.z || 0)) <= P.r;
  return function speedAt(x, z) {
    if (inPlaza(x, z)) return sp.main;
    for (const s of segs) if (x >= s.x0 && x <= s.x1 && z >= s.z0 && z <= s.z1 && segDist(x, z, s.a, s.b) <= s.hw) return s.k;
    return sp.other;
  };
}
