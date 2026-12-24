// What the drawn town plans (talchor.js, realms.js) are written with: directions, streets, places, and pieces laid by the metre. Metres, x = east, z = south.
export const PI = Math.PI, FACE = { n: [0, -1], e: [1, 0], s: [0, 1], w: [-1, 0] }, TURN = { s: 0, e: PI / 2, n: PI, w: -PI / 2 };   // TURN: a model whose front is +z looks that way
export const vec = f => typeof f === 'number' ? [Math.cos(f), Math.sin(f)] : FACE[f];
export const MAIN = 4.6, WIDE = 7, LANE = 3;
export const road = (ctrl, w = MAIN, type = w === LANE ? 'dirt' : 'cobble') => ({ ctrl, w, type, sharp: true });
export const circle = (r, a0 = 0, a1 = 360, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * PI / 180; return [+(r * Math.cos(a)).toFixed(2), +(r * Math.sin(a)).toFixed(2)] });
// a place: id → [x, z, front width, depth, face, { model, kind, yard }]
export const round = (deg, r, w, d, o) => { const a = deg * PI / 180; return [(r + d / 2) * Math.cos(a), (r + d / 2) * Math.sin(a), w, d, Math.atan2(-Math.sin(a), -Math.cos(a)), o] };
// ---- pieces laid by the metre
export const P = (model, x, z, rot = 0, o = {}) => ({ model, x: +x.toFixed(2), z: +z.toFixed(2), rot: +(typeof rot === 'string' ? TURN[rot] : rot).toFixed(4), ...o });
/** segments of length L from a to b; gaps = [[from, to] …] metres along; turn = added to the line's own direction */
export function run(model, L, a, b, { gaps = [], turn = 0, off = 0, from = 0 } = {}) {
  const D = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / D, (b[1] - a[1]) / D], rot = Math.atan2(-u[1], u[0]) + turn, out = [], ends = [from, ...gaps.flat(), D];
  for (let k = 0; k < ends.length; k += 2) { const len = ends[k + 1] - ends[k], n = Math.floor(len / L + .35); if (n < 1) continue; const st = len / n;
    for (let i = 0; i < n; i++) { const t = ends[k] + (i + .5) * st; out.push(P(model, a[0] + u[0] * t - u[1] * off, a[1] + u[1] * t + u[0] * off, rot)) } }
  return out;
}
export const tiles = (model, L, a, b, o) => run(model, L, a, b, { turn: PI / 2, ...o });   // piers: their length runs along +z of the model
export const ring = (n, r, f, a0 = 0, c = [0, 0]) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * 2 * PI; return f(c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, Math.atan2(-Math.cos(a), -Math.sin(a)), i) });   // rot: looks at the middle
export const wall = (a, b, gaps) => run('wall-city-wall', 4, a, b, { gaps }), tower = (x, z) => P('wall-city-wall-tower-round', x, z);
export const lamps = list => list.map(([x, z]) => P('kit-street-lamp', x, z));
