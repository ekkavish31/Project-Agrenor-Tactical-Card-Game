/* v98.1485 · BuildSnap (js/build-snap.js): edge snap, no overlap, draw order by ground boxes */
const assert = require('assert'), S = require('../js/build-snap.js');
let n = 0; const t = (name, fn) => { fn(); n++; console.log('✓', name) };
const B = (u0, u1, v0, v1) => ({ u0, u1, v0, v1 });
const wall = { id: 'wall', parts: [B(0, 4, 0, 1)] };
t('free spot: snaps to grid', () => { const r = S.place({ parts: [B(-.5, .5, -.5, .5)], want: { u: 10.1, v: 10.2 }, grid: { u: 10, v: 10 }, others: [wall] }); assert.deepStrictEqual([r.u, r.v, r.free], [10, 10, true]) });
t('near a wall: becomes flush (edge snap)', () => { const r = S.place({ parts: [B(-.5, .5, -.5, .5)], want: { u: 2, v: 1.75 }, grid: { u: 2, v: 2 }, others: [wall] }); assert.strictEqual(r.v, 1.5); assert.ok(r.free); assert.ok(r.guides.some(g => g.axis === 'v' && g.kind === 'flush')) });
t('dropped into a wall: pushed out flush, not overlapping', () => { const r = S.place({ parts: [B(-.5, .5, -.5, .5)], want: { u: 2, v: .6 }, grid: { u: 2, v: .5 }, others: [wall], tol: 0 }); assert.ok(r.free); assert.deepStrictEqual(r.wanted, ['wall']); assert.ok(!S.hitsAt([B(-.5, .5, -.5, .5)], r.u, r.v, [wall]).length); assert.ok(Math.abs(r.v - 1.5) < 1e-9 || Math.abs(r.v + .5) < 1e-9) });
t('stack mode: may overlap', () => { const r = S.place({ parts: [B(-.5, .5, -.5, .5)], want: { u: 2, v: .5 }, grid: { u: 2, v: .5 }, others: [wall], collide: false, tol: 0 }); assert.strictEqual(r.free, false); assert.deepStrictEqual([r.u, r.v], [2, .5]) });
t('row: lines up with a neighbour beside it', () => { const r = S.place({ parts: [B(0, 1, 0, 1)], want: { u: .2, v: 1.3 }, grid: { u: 0, v: 1.5 }, others: [{ id: 'b', parts: [B(0, 1, 0, 1)] }] }); assert.strictEqual(r.u, 0); assert.strictEqual(r.v, 1) });
t('squeezed between two: finds a free spot', () => { const o = [{ id: 'a', parts: [B(0, 2, 0, 2)] }, { id: 'b', parts: [B(2, 4, 0, 2)] }]; const r = S.place({ parts: [B(-.5, .5, -.5, .5)], want: { u: 2, v: 1 }, grid: { u: 2, v: 1 }, others: o, tol: 0 }); assert.ok(r.free); assert.ok(!S.hitsAt([B(-.5, .5, -.5, .5)], r.u, r.v, o).length) });
t('order: a long fence behind a barrel draws first even with a larger y', () => {
  const fence = { id: 'fence', fp: B(0, 10, 0, .2), y: 500 }, barrel = { id: 'barrel', fp: B(1, 1.5, 1, 1.5), y: 400 };
  assert.deepStrictEqual(S.order([fence, barrel]).map(x => x.id), ['fence', 'barrel']) });
t('order: no boxes → old y order', () => { const a = { id: 'a', y: 2 }, b = { id: 'b', y: 1 }; assert.deepStrictEqual(S.order([a, b]).map(x => x.id), ['b', 'a']) });
t('order: overlapping boxes keep y order', () => { const a = { id: 'a', fp: B(0, 2, 0, 2), y: 5 }, b = { id: 'b', fp: B(1, 3, 1, 3), y: 4 }; assert.deepStrictEqual(S.order([a, b]).map(x => x.id), ['b', 'a']) });
t('order: L-shaped composite votes by its parts', () => { const L = { id: 'L', fp: { ...B(0, 4, 0, 4), parts: [B(0, 4, 0, 1), B(0, 1, 0, 4)] }, y: 900 }, x = { id: 'x', fp: B(2, 3, 2, 3), y: 100 }; assert.deepStrictEqual(S.order([L, x]).map(q => q.id), ['L', 'x']) });
console.log(n + ' tests passed');
