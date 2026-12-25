/* v98.1352 · ROOF TINT — the same building, a different roof colour per town (creator 3 Dec 2026 · TODO 48.15 TB1e).
   • DRAWN, NOT STORED: the picture file is never changed and no copy is made. A building piece draws the ORIGINAL picture through a tint (cached canvas per picture × palette), so editing the
     main picture / its frames / its 3 ticks is picked up at once. The tint changes colour only (no shape) → the blue / red frames and the size ticks of the picture stay valid for every colour.
   • ONLY READY BUILDINGS: a picture is tinted only when ArtReady says it is a `building` that passed all 3 ticks (🟦 🟥 📐) — the same list the town builder uses — AND it has a roof zone.
   • ROOF ZONE (per picture, saved with art-meta-v1 → ⬆ Push): meta[key].roof = { poly:[[x,y],…] in picture pixels, w, h, hmax } — a polygon laid over the roof (colour alone cannot tell roof tiles
     from door / beams: both are orange-brown) + hmax = the highest hue (degrees) that still counts as roof tile (default 24; 30 where the polygon is only roof). The zone remembers the picture's size (w × h):
     when the picture file changes size the zone is IGNORED (no tint) until the creator draws it again — never a tint in the wrong place.
   • PALETTES by town (deterministic, no per-piece saving): terra (the original — no tint) · slate · moss · umber · stone. paletteFor(town, seed) picks one by the town's realm + the piece's seed.
   API: RoofTint.{PALETTES, valid(zone, im), canTint(key, im), get(im, key, paletteId), paletteFor(town, seed), pieceTint(town, artKey, piece, im)}  ·  editor: asset-ready.html (🏠 โซนหลังคา) */
(function (root) {
  'use strict';
  const PALETTES = { terra: null, slate: { h: 215, s: .42, v: .9, n: 'หินชนวนน้ำเงิน' }, moss: { h: 105, s: .55, v: .85, n: 'มอสเขียว' }, umber: { h: 22, s: .5, v: .6, n: 'น้ำตาลเข้ม' }, stone: { h: 40, s: .1, v: .95, n: 'เทาหิน' } };
  /* realm → palettes it likes (the first is the most common) · towns of the same realm look related, neighbours look different */
  const BY_TOWN = { fernvale: ['terra'], brookmere: ['terra', 'umber'], lakenhold: ['terra', 'stone'], willowshore: ['terra', 'slate'], haven: ['slate', 'stone', 'terra'], deepcairn: ['stone', 'umber'], northgate: ['stone', 'slate'], thornwatch: ['umber', 'moss'],
    vinehollow: ['terra', 'moss'], nirasa: ['slate', 'terra'], nolasa: ['umber', 'terra', 'stone'], palasa: ['moss', 'terra'], nulasa: ['stone', 'slate'], talmir: ['stone', 'terra'], logham: ['umber', 'moss'], raftham: ['terra', 'slate'] };
  const hash = s => { let h = 7; for (const c of String(s)) h = (Math.imul(h, 31) + c.charCodeAt(0)) | 0; return (h >>> 0) / 4294967296 };
  const paletteFor = (town, seed) => { const l = BY_TOWN[town] || ['terra']; return l[Math.floor(hash(town + '|' + seed) * l.length) % l.length] };
  const valid = (zone, im) => !!(zone && Array.isArray(zone.poly) && zone.poly.length >= 3 && im && im.naturalWidth && zone.w === im.naturalWidth && zone.h === im.naturalHeight);
  const metaOf = key => { try { return JSON.parse(root.localStorage.getItem('art-meta-v1') || '{}')[key] || null } catch (e) { return null } };
  const isReadyBuilding = key => { try { const r = root.ArtReady?.rows?.().find(x => x.key === key); return !!(r && r.ready && r.meta.role === 'building') } catch (e) { return false } };
  /* memo (the ready list is not cheap): cleared when frames / ticks / meta change */
  const okMemo = new Map();
  const canTint = (key, im) => { const mk = key + '|' + (im && im.naturalWidth) + 'x' + (im && im.naturalHeight); if (okMemo.has(mk)) return okMemo.get(mk); const m = metaOf(key), ok = !!(m && m.roof && valid(m.roof, im) && isReadyBuilding(key)); okMemo.set(mk, ok); return ok };
  /* RGB ↔ HSV on ImageData */
  function tintData(src, mask, pal, hmax) {
    const d = src.data, m = mask.data, n = d.length;
    for (let i = 0; i < n; i += 4) {
      const wm = m[i + 3]; if (!wm || d[i + 3] < 20) continue; const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), df = mx - mn; if (df < 1e-6) continue;
      let h = mx === r ? ((g - b) / df) % 6 : mx === g ? (b - r) / df + 2 : (r - g) / df + 4; h *= 60; if (h < 0) h += 360; const s = df / mx; if (h > 340) h = 0;
      const w = Math.max(0, Math.min(1, (hmax + 4 - h) / 4)) * (s > .45 ? 1 : 0) * (wm / 255); if (!w) continue;
      const S = Math.min(1, s * pal.s), V = Math.min(1, mx * pal.v), H = (pal.h % 360) / 60, c = V * S, x = c * (1 - Math.abs(H % 2 - 1)), mm = V - c;
      const [R, G, B] = H < 1 ? [c, x, 0] : H < 2 ? [x, c, 0] : H < 3 ? [0, c, x] : H < 4 ? [0, x, c] : H < 5 ? [x, 0, c] : [c, 0, x];
      d[i] = d[i] * (1 - w) + (R + mm) * 255 * w; d[i + 1] = d[i + 1] * (1 - w) + (G + mm) * 255 * w; d[i + 2] = d[i + 2] * (1 - w) + (B + mm) * 255 * w;
    }
    return src;
  }
  const cache = new Map();
  /* paint the tinted copy of a picture (no readiness check — the editor previews with this too) */
  function build(im, zone, pal) {
    const W = im.naturalWidth, H = im.naturalHeight, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0);
    const mc = document.createElement('canvas'); mc.width = W; mc.height = H; const mx = mc.getContext('2d', { willReadFrequently: true }); mx.filter = 'blur(1.2px)'; mx.fillStyle = '#fff'; mx.beginPath(); zone.poly.forEach(([px, py], i) => i ? mx.lineTo(px, py) : mx.moveTo(px, py)); mx.closePath(); mx.fill();
    x.putImageData(tintData(x.getImageData(0, 0, W, H), mx.getImageData(0, 0, W, H), pal, zone.hmax || 24), 0, 0);
    c.naturalWidth = W; c.naturalHeight = H; c.complete = true; c.src = im.src;   /* the canvas stands in for the picture (TownArt does the same for its own copies) */
    return c;
  }

  /* the tinted canvas for (picture, palette) — null when it cannot be (no zone / not ready / terra) → the caller draws the original */
  function get(im, key, paletteId) {
    const pal = PALETTES[paletteId]; if (!pal || !im) return null;
    const ck = key + '|' + paletteId + '|' + im.naturalWidth; if (cache.has(ck)) return cache.get(ck);
    if (!canTint(key, im)) return null;
    try { const c = build(im, metaOf(key).roof, pal); cache.set(ck, c); return c;
    } catch (e) { cache.set(ck, null); return null }
  }
  /* which palette a piece gets: its own (piece.tint) · else by the town and the piece's seed (auto, only for ready buildings) */
  const pieceTint = (town, key, piece, im) => piece?.tint === 'terra' ? 'terra' : piece?.tint && PALETTES[piece.tint] ? piece.tint : (town && canTint(key, im) ? paletteFor(town, key + '|' + (piece?.id || piece?.u + ',' + piece?.v)) : 'terra');
  const clear = () => { cache.clear(); okMemo.clear() };
  try { for (const ev of ['art-frames', 'art-meta']) root.addEventListener?.(ev, clear); root.addEventListener?.('storage', clear) } catch (e) { }
  root.RoofTint = { build, preview: (im, zone, id) => PALETTES[id] ? build(im, zone, PALETTES[id]) : null, PALETTES, BY_TOWN, valid, canTint, get, paletteFor, pieceTint, clear, tintData };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.RoofTint;
})(typeof window !== 'undefined' ? window : globalThis);
