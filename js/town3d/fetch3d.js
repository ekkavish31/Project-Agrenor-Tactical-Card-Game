// v98.1595 · how every 3D scene gets its files (user, 24 Dec 2026: "3D of the latest version only, never the 2D page or an older model").
//   get3d(url, { as, optional }) → what the file holds: 'bytes' (default) | 'json' | 'blob'
//   texture3d(THREE, url)        → a texture, fetched the same way
//   file3d(url)                  → the address with the file's own version on it
// Latest: tools/build-site.cjs writes the fingerprint of every 3D file into VERSIONS below, so a changed file has a new address and no cache can answer with
// the old one. Without the list (this repo, a local server) the browser is told to ask the server each time.
// Wait: a slow line is waited for as long as bytes keep coming. A broken one is tried again with growing pauses, about a minute in all; offline time does not count.
// What still fails throws a Load3DError (.url, .status): the page then shows js/only-3d.js, never another picture of the place.
const VERSIONS = null;   // ← filled in by tools/build-site.cjs, keep this line as it is
const PAUSES = [500, 1000, 2000, 4000, 8000, 15000, 15000], STALL = 30000, LOST = 2;   // LOST: tries for a file the server says it does not have

export class Load3DError extends Error { constructor(url, status, why) { super(url + ' · ' + (status || why || 'network')); this.name = 'Load3DError'; this.url = url; this.status = status || 0 } }
const wait = ms => new Promise(r => setTimeout(r, ms));
const online = () => globalThis.navigator?.onLine !== false || !globalThis.addEventListener ? null : new Promise(r => addEventListener('online', r, { once: true }));
let told = 0;
const say = (type, detail) => { try { globalThis.dispatchEvent?.(new CustomEvent('load3d', { detail: { type, ...detail } })) } catch { } };

export const file3d = url => { const v = VERSIONS?.[url]; return v ? url + '?v=' + v : url };

async function once(url, how) {
  const stop = new AbortController(); let timer; const alive = () => { clearTimeout(timer); timer = setTimeout(() => stop.abort(), STALL) };
  try {
    alive(); const r = await fetch(url, { cache: how, signal: stop.signal }); if (!r.ok) throw new Load3DError(url, r.status);
    if (!r.body?.getReader) return await r.arrayBuffer();
    const parts = [], reader = r.body.getReader(); let size = 0;
    for (;;) { alive(); const { done, value } = await reader.read(); if (done) break; if (Date.now() - told > 1000) { told = Date.now(); say('data', { url }) } parts.push(value); size += value.length }
    const all = new Uint8Array(size); let at = 0; for (const p of parts) { all.set(p, at); at += p.length } return all.buffer;
  } finally { clearTimeout(timer) }
}

export async function get3d(url, { as = 'bytes', optional = false, fresh = false } = {}) {
  const address = file3d(url), first = fresh ? 'reload' : address === url ? 'no-cache' : 'default';
  for (let n = 0; ; n++) {
    try {
      const buf = await once(address, n ? 'reload' : first);
      if (n) say('ok', { url });
      return as === 'json' ? JSON.parse(new TextDecoder().decode(buf)) : as === 'blob' ? new Blob([buf]) : buf;
    } catch (e) {
      const gone = e.status >= 400 && e.status < 500 && e.status !== 408 && e.status !== 429;
      if (gone && optional) return null;
      if (n >= (gone ? LOST - 1 : PAUSES.length)) throw e instanceof Load3DError ? e : new Load3DError(url, 0, e.name === 'AbortError' ? 'no answer' : e.message);
      say('retry', { url, n: n + 1 }); await online(); await wait(PAUSES[n]);
    }
  }
}

/** a picture as a texture · through <img>, as THREE.TextureLoader does, so flipY and colours stay the same */
export async function texture3d(THREE, url) {
  const src = URL.createObjectURL(await get3d(url, { as: 'blob' })), img = document.createElement('img');
  try { await new Promise((ok, no) => { img.onload = ok; img.onerror = () => no(new Load3DError(url, 0, 'not a picture')); img.src = src }) } finally { URL.revokeObjectURL(src) }
  const t = new THREE.Texture(img); t.needsUpdate = true; return t;
}
