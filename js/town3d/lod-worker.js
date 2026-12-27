// v98.1718 · lighter lists of triangles for the solid 3D models, made away from the page (js/town3d/far-models.js). One message = one model; the answer has one list per error (metres), each made from the one before.
import { MeshoptSimplifier as Simplify } from '../vendor/meshopt_simplifier.js';
import { pieces } from './far-models.js?v=v98.1718';
// A bar of an iron fence or the lead of a window is thinner than the error a house beside it can take: simplified alike it would vanish. So every separate piece of a model is measured
// (closed: 4 × volume / surface = the thickness of a bar; open: from its surface, how far a stone stands out of its wall, how wide a leaf is; two sheets that touch: left as they are) and is never moved by more than a share of its own thickness; farther off, where it is under a dot wide, by more.
const SHARE = .33, CAPS = [0, .002, .004, .008, .016, .032, 1e9], FARTHER = [1, 1.2, 1.4, 1.6, 2.5, 4];
function sorted(P, n, ix, id, flora) {
  const of = pieces(P, 3, 0, n, ix), a = new Float64Array(n), v = new Float64Array(n), nx = new Float64Array(n), ny = new Float64Array(n), nz = new Float64Array(n);
  for (let k = 0; k < ix.length; k += 3) {
    const [i, j, l] = [ix[k] * 3, ix[k + 1] * 3, ix[k + 2] * 3], q = of[ix[k]], o = q * 3, ax = P[i] - P[o], ay = P[i + 1] - P[o + 1], az = P[i + 2] - P[o + 2], bx = P[j] - P[i], by = P[j + 1] - P[i + 1], bz = P[j + 2] - P[i + 2], cx = P[l] - P[i], cy = P[l + 1] - P[i + 1], cz = P[l + 2] - P[i + 2];
    const x = by * cz - bz * cy, y = bz * cx - bx * cz, z = bx * cy - by * cx; a[q] += Math.hypot(x, y, z) / 2; v[q] += (x * ax + y * ay + z * az) / 6; nx[q] += x / 2; ny[q] += y / 2; nz[q] += z / 2;
  }
  const lo = new Float64Array(n * 3).fill(1e9), hi = new Float64Array(n * 3).fill(-1e9); for (const i of ix) { const q = of[i] * 3; for (let c = 0; c < 3; c++) { const x = P[i * 3 + c]; if (x < lo[q + c]) lo[q + c] = x; if (x > hi[q + c]) hi[q + c] = x } }
  const deep = q => { const d = Math.min(hi[q * 3] - lo[q * 3], hi[q * 3 + 1] - lo[q * 3 + 1], hi[q * 3 + 2] - lo[q * 3 + 2]); return d > .004 ? d : 1e9 };
  // the free edge of every piece: 2 x surface / its length = how wide a leaf or a ribbon is
  const size1 = 1 << Math.ceil(Math.log2(ix.length * 1.5)), E = new Int32Array(size1).fill(-1), twice = new Uint8Array(size1), rim = new Float64Array(n), end = k => k % 3 === 2 ? k - 2 : k + 1;
  for (let k = 0; k < ix.length; k++) { const a = id[ix[k]], b = id[ix[end(k)]], lo = Math.min(a, b), hi = Math.max(a, b); for (let h = (Math.imul(lo, 73856093) ^ Math.imul(hi, 19349663)) >>> 7 & size1 - 1; ; h = h + 1 & size1 - 1) { const q = E[h]; if (q < 0) { E[h] = k; break } const c = id[ix[q]], d = id[ix[end(q)]]; if (Math.min(c, d) === lo && Math.max(c, d) === hi) { twice[h] = 1; break } } }
  for (let h = 0; h < size1; h++) if (E[h] >= 0 && !twice[h]) { const i = ix[E[h]] * 3, j = ix[end(E[h])] * 3; rim[of[ix[E[h]]]] += Math.hypot(P[i] - P[j], P[i + 1] - P[j + 1], P[i + 2] - P[j + 2]) }
  const kind = new Uint8Array(n), size = CAPS.map(() => 0);
  for (let k = 0; k < ix.length; k += 3) { const q = of[ix[k]]; if (!kind[q]) { const open = Math.hypot(nx[q], ny[q], nz[q]) > a[q] * .2, body = 4 * Math.abs(v[q]) / (a[q] || 1), thick = Math.min(open ? Math.min(Math.sqrt(a[q]) * .65, deep(q)) : body, rim[q] && !flora ? 2 * a[q] / rim[q] : 1e9); if (!open && !rim[q] && !flora && body < .0015) kind[q] = 1; else kind[q] = 1 + CAPS.findIndex(c => c && thick * SHARE <= c * 1.42) } size[kind[q] - 1] += 3 }
  const out = size.map(m => new Uint32Array(m)), at = CAPS.map(() => 0); for (let k = 0; k < ix.length; k += 3) { const c = kind[of[ix[k]]] - 1; for (let i = 0; i < 3; i++) out[c][at[c]++] = ix[k + i] } return out;
}
// A leaf or the edge of an awning is often two sheets back to back. Seen as one closed body it has no thickness and no edge, and it is simplified to nothing. So the back sheet is taken out first
// and laid behind the lighter front one again: twin[corner of the front] = the corner at the same place on the back (-1: none).
function fronts(P, n, ix) {
  let size = 1 << Math.ceil(Math.log2(n * 2)); const T = new Int32Array(size).fill(-1), id = new Int32Array(n), F = new Float32Array(3), I = new Int32Array(F.buffer), mix = (a, b, c) => { const h = Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(c, 83492791); return (h ^ h >>> 15) >>> 0 };
  for (let i = 0; i < n; i++) { const k = i * 3; F[0] = P[k]; F[1] = P[k + 1]; F[2] = P[k + 2]; for (let h = mix(I[0], I[1], I[2]) & size - 1; ; h = h + 1 & size - 1) { const j = T[h]; if (j < 0) { T[h] = id[i] = i; break } if (P[j * 3] === P[k] && P[j * 3 + 1] === P[k + 1] && P[j * 3 + 2] === P[k + 2]) { id[i] = j; break } } }
  size = 1 << Math.ceil(Math.log2(ix.length)); const Q = new Int32Array(size).fill(-1), gone = new Uint8Array(ix.length / 3), twin = new Int32Array(n).fill(-1); let out = 0;
  for (let k = 0; k < ix.length; k += 3) {
    const a = id[ix[k]], b = id[ix[k + 1]], c = id[ix[k + 2]], lo = Math.min(a, b, c), hi = Math.max(a, b, c); if (a === b || b === c || a === c) continue;
    for (let h = mix(lo, a + b + c - lo - hi, hi) & size - 1; ; h = h + 1 & size - 1) {
      const q = Q[h]; if (q < 0) { Q[h] = k; break } if (gone[q / 3]) continue; const at = [0, 1, 2].findIndex(i => id[ix[q + i]] === a); if (at < 0 || id[ix[q + (at + 1) % 3]] !== c || id[ix[q + (at + 2) % 3]] !== b) continue;   // the same three places, turned the other way
      twin[ix[q + at]] = ix[k]; twin[ix[q + (at + 1) % 3]] = ix[k + 2]; twin[ix[q + (at + 2) % 3]] = ix[k + 1]; gone[k / 3] = 1; out++; break;
    }
  }
  if (!out) return { ix, id, back: l => l };
  const front = new Uint32Array(ix.length - out * 3); let at = 0; for (let k = 0; k < ix.length; k += 3) if (!gone[k / 3]) { front[at++] = ix[k]; front[at++] = ix[k + 1]; front[at++] = ix[k + 2] }
  return { ix: front, id, back: l => { const more = []; for (let k = 0; k < l.length; k += 3) { const a = twin[l[k]], b = twin[l[k + 1]], c = twin[l[k + 2]]; if (a >= 0 && b >= 0 && c >= 0) more.push(a, c, b) } return join([l, more]) } };
}
const join = parts => { const all = new Uint32Array(parts.reduce((m, p) => m + p.length, 0)); let at = 0; for (const p of parts) { all.set(p, at); at += p.length } return all };
export async function lists({ ix, n, s, p, nor, uv, col, err, flora }) {
  await Simplify.ready; const P = new Float32Array(n * 3), A = new Float32Array(n * 8);
  for (let i = 0; i < n; i++) {
    for (let c = 0; c < 3; c++) { P[i * 3 + c] = p.a[i * p.w + p.o + c] / p.q * s[c]; if (nor) A[i * 8 + c] = nor.a[i * nor.w + nor.o + c] / nor.q; if (col) A[i * 8 + 5 + c] = col.a[i * col.w + col.o + c] / col.q }
    if (uv) for (let c = 0; c < 2; c++) A[i * 8 + 3 + c] = uv.a[i * uv.w + uv.o + c] / uv.q;
  }
  // what a full turn of the light, a step over the painted atlas or another colour is worth, in metres. The light weighs much: with .012 the flat stones of a city wall were lit as if they were round
  const sheet = fronts(P, n, ix), W = [.09, .09, .09, 2, 2, .35, .35, .35], out = [], parts = sorted(P, n, sheet.ix, sheet.id, flora), used = CAPS.map(() => 0);
  const flags = ['ErrorAbsolute', 'Permissive']; if (!flora) flags.push('Prune');
  err.forEach((e, l) => {
    if (flora && l === err.length - 1) { const all = join(parts), far = all.length ? Simplify.simplifySloppy(all, P, 3, null, Math.floor(all.length * .28 / 3) * 3, e * .5)[0] : all; out.push(far.length ? sheet.back(far) : null); return }   // petals under a dot wide: a flower bed 60 m away keeps its colours, not its leaves
    parts.forEach((p, c) => { const may = Math.min(e, CAPS[c] * FARTHER[l]); if (!p.length || may <= used[c]) return; used[c] = may; parts[c] = Simplify.simplifyWithAttributes(p, P, 3, A, 8, W, null, 0, may, flags)[0] });
    const all = join(parts); out.push(all.length ? sheet.back(all) : null);
  });
  return out;
}
if (typeof WorkerGlobalScope !== 'undefined') onmessage = async e => { try { const l = await lists(e.data); postMessage({ lists: l }, l.filter(Boolean).map(a => a.buffer)) } catch (err) { postMessage({ error: String(err?.message || err) }) } };
