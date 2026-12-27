// v98.1656 · long building work cut into slices, so the page keeps answering while a town loads (speed report of 25 Dec 2026: 18.9 s held up while loading, a click waited 2.2 s).
// The work is a generator that says `yield` wherever it may be put down for a moment; what it makes is the same either way.
//   run(gen)        all of it now
//   ease(gen, ms)   in slices of about ms; the browser may draw and answer between them
export function run(gen) { let r; while (!(r = gen.next()).done); return r.value }
let port = null; const next = [];
export function breath() {
  if (globalThis.scheduler?.yield) return scheduler.yield();
  if (!port) { const c = new MessageChannel(); c.port1.onmessage = () => next.shift()?.(); port = c.port2 }
  return new Promise(r => { next.push(r); port.postMessage(0) });
}
export async function ease(gen, ms = 12) {
  for (let end = performance.now() + ms; ;) { const r = gen.next(); if (r.done) return r.value; if (performance.now() >= end) { await breath(); end = performance.now() + ms } }
}
