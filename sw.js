/* v98.866 · a stored picture is re-checked BEFORE it is shown the first time under a new version (see fetch) · v98.575 · asset cache that SURVIVES version bumps.
   Before (v91.94): the cache was named after the game version, so every push threw ALL pictures away and the next visit downloaded hundreds of MB again
   (and every picture was then a cold first draw = stutter). Now one permanent cache + stale-while-revalidate:
   • a picture already stored is served at once (no network wait);
   • the first time it is asked for under a NEW game version it is also re-checked in the background (conditional request, usually a tiny 304) and replaced if it changed,
     so edited pictures appear on the next load; a picture is re-checked at most once per version (the version is stamped on the stored copy: header x-sw-v);
   • Ctrl+F5 (cache:'reload') still fetches fresh.  Code (html/js) is never cached here.
   Message {type:'precache', urls:[…]} (from the page, while idle) downloads pictures ahead of time into the same cache. */
const V = new URL(self.location).searchParams.get('v') || '0', CACHE = 'agrenor-assets-perm';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('agrenor-assets-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim()
})()));
const IMG = /\/(assets|data)\/.+\.(png|webp|jpe?g|gif)$/i;
const stamp = res => { const h = new Headers(res.headers); h.set('x-sw-v', V); return res.blob().then(b => new Response(b, { status: 200, statusText: 'OK', headers: h })) };
/* v98.1595 · a picture of a 3D scene carries the fingerprint of its content (?v=<10 hex>, js/town3d/fetch3d.js): what is stored under that address is always right, a changed picture has
   another address, and the copy of the older one is thrown away. A request that wants to ask the server (cache 'reload' or 'no-cache') is never answered from here. */
const OWN = /[?&]v=[0-9a-f]{10}(&|$)/;
/* v98.1611 · only what matches its fingerprint is kept: while a new version is being put up, a server may still answer the new address with the old picture */
const own = async (s, v) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', await s.arrayBuffer()))].slice(0, 5).map(b => b.toString(16).padStart(2, '0')).join('') === v;
async function refresh(c, r) {
  try {
    const res = await fetch(r.url, { cache: 'no-cache' });
    if (res.ok && res.status === 200) { const s = await stamp(res.clone()); await c.put(r.url, s.clone()); return res }
    if (res.status === 304) return null
  } catch (e) { }
  return null
}
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || r.headers.has('range')) return;
  const u = new URL(r.url);
  if (u.origin !== self.location.origin || !IMG.test(u.pathname)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), ask = r.cache === 'reload' || r.cache === 'no-cache', hit = ask ? null : await c.match(r.url);   // keyed by the whole address
    /* v98.866 · first ask under a NEW version: wait a moment for the re-check (usually a tiny 304) so a picture edited on another computer shows
       on THIS load, not the next one · slow network → the stored copy after 1.2 s (the re-check still finishes in the background) */
    if (hit && OWN.test(u.search)) return hit;
    if (hit) { if (hit.headers.get('x-sw-v') === V) return hit; const p = refresh(c, r); e.waitUntil(p); const fresh = await Promise.race([p, new Promise(ok => setTimeout(() => ok(null), 1200))]); return fresh || hit }
    const res = await fetch(r);
    if (res.ok && res.status === 200) e.waitUntil(stamp(res.clone()).then(async s => { if (OWN.test(u.search) && !await own(s.clone(), u.searchParams.get('v'))) return; if (OWN.test(u.search)) for (const k of await c.keys(u.origin + u.pathname, { ignoreSearch: true })) if (k.url !== r.url && OWN.test(new URL(k.url).search)) await c.delete(k); await c.put(r.url, s) }).catch(() => {}));
    return res
  })())
});
self.addEventListener('message', e => {
  const d = e.data; if (!d || d.type !== 'precache' || !Array.isArray(d.urls)) return;
  e.waitUntil((async () => {
    const c = await caches.open(CACHE); let n = 0;
    for (const url of d.urls.slice(0, 600)) {
      try { const u = new URL(url, self.location); if (u.origin !== self.location.origin || !IMG.test(u.pathname) || await c.match(u.href)) continue; const res = await fetch(u.href); if (res.ok && res.status === 200) { await c.put(u.href, (await stamp(res.clone()))); n++ } } catch (x) { }
    }
  })())
});
