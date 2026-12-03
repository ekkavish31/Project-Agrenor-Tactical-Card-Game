/* v98.1336 · PlaceSurround — dresses the ground AROUND a sub-map's floor (creator 2 Dec 2026: the market's surroundings were one flat grass colour · "โล่งโจ้ง ไม่ rich").
   The floor of a sub-map is only ~24×22 cells of a 2200×1400 canvas; the rest used to be a repeated grass tile. Now that rest gets:
     • GROUND  tone variation (big soft blotches · lighter / darker grass · a few dirt patches) · tufts and little flowers · a soft dark fade toward the canvas edge
     • DRESSING  a deterministic ring of sprites (no randomness per frame): a tall tree wall at the far edge, bushes + rocks + hay/wood near the floor, flowers/grass tufts between
     biome by town: temperate (default) · snow (Mirnul · Deepcairn · Nulasa) · forest (Thornwatch · Brookmere) · lake edge reeds for Willowshore/Chorasa/Haven side later
   Pure layout (no DOM) so tools/test-place-surround.cjs can check it: nothing on the floor, nothing in the exit corridor, deterministic, inside the canvas, biome-correct pictures.
   Art = existing pictures only (assets/village-town/nature · edge · decor). API: layout({F, project, biome, seed, exit}) → [{art,u,v,width,s,flip}] · biomeOf(town) · ground(ctx, F, project, biome) */
(function (root) {
  'use strict';
  const N = 'img:assets/village-town/nature/', E = 'img:assets/village-town/edge/', D = 'img:assets/village-town/decor/';
  /* width = drawn width in canvas px (a house station is ~420–520) */
  const BIOME = {
    temperate: {
      tall: [[N + 'tree-round.webp', 300], [N + 'tree-round-2.webp', 260], [N + 'broadleaf.webp', 380], [N + 'old-oak.webp', 400], [N + 'w1-oak-tree.webp', 270], [N + 'tree-blossom.webp', 300], [N + 'w1-oak-grove.webp', 330]],
      mid: [[N + 'bush-small.webp', 120], [N + 'w1-bush-flowers.webp', 150], [D + 'hedge-row.webp', 200], [N + 'rock-cluster.webp', 120]],
      low: [[N + 'tall-grass.webp', 110], [D + 'flower-bed.webp', 120], [D + 'hay.webp', 110], [D + 'woodpile.webp', 120]],
      grass: [.0, .0, 0], tint: null
    },
    forest: {
      tall: [[N + 'w1-fir-tree.webp', 250], [N + 'pine.webp', 300], [N + 'w1-oak-tree.webp', 280], [N + 'tree-conifer.webp', 280], [N + 'old-oak.webp', 380], [N + 'w1-oak-grove.webp', 340]],
      mid: [[N + 'bush-small.webp', 120], [N + 'w1-bush-flowers.webp', 140], [N + 'rock-cluster.webp', 130], [N + 'tall-grass.webp', 120]],
      low: [[N + 'tall-grass.webp', 110], [D + 'woodpile.webp', 120], [N + 'bush-small.webp', 90]],
      tint: 'rgba(20,60,30,.18)'
    },
    snow: {
      tall: [[E + 'snow-pine-l.webp', 250], [E + 'snow-pine-m.webp', 210], [E + 'snow-pine-s.webp', 170], [N + 'w1-snow-pine.webp', 250]],
      mid: [[E + 'snow-rock-l.webp', 170], [E + 'snow-rock-m.webp', 130], [E + 'frozen-bush.webp', 120], [E + 'snow-log.webp', 150]],
      low: [[E + 'snowdrift.webp', 150], [E + 'snow-rock-s.webp', 80], [E + 'frozen-puddle.webp', 110]],
      tint: 'rgba(238,244,252,.62)'
    }
  };
  const SNOW = new Set(['northgate', 'deepcairn', 'nulasa']), FOREST = new Set(['thornwatch', 'brookmere']);
  const biomeOf = (town, hint) => hint && BIOME[hint] ? hint : SNOW.has(town) ? 'snow' : FOREST.has(town) ? 'forest' : 'temperate';
  const hash = (a, b, s) => { let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(s | 0, 2147483647)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296 };
  const CANVAS = [2200, 1400];
  /* every candidate cell of the grid around the floor; kept when it is on the canvas, off the floor (+ collar) and out of the exit corridor */
  function layout(o) {
    const F = o.F, project = o.project, seed = o.seed | 0, B = BIOME[o.biome] || BIOME.temperate, out = [];
    const collar = 1.3, step = 1.45, ex = o.exit || { u: 0, v: F.d - .6 };
    const U = F.w + 40, V = F.d + 40;
    for (let u0 = -U; u0 <= U; u0 += step) for (let v0 = -V; v0 <= V; v0 += step) {
      const ju = hash(u0 * 10, v0 * 10, seed + 1), jv = hash(u0 * 10, v0 * 10, seed + 2), u = u0 + (ju - .5) * step * .9, v = v0 + (jv - .5) * step * .9;
      const du = Math.max(Math.abs(u) - F.w, 0), dv = v < -F.d ? -F.d - v : v > F.d + 1 ? v - F.d - 1 : 0, dist = Math.hypot(du, dv);   /* distance outside the floor rectangle */
      if (dist < collar) continue;
      if (Math.abs(u - ex.u) < 3.2 && v > F.d - 2 && v < F.d + 12) continue;   /* the way out stays open */
      const p = project(u, v); if (p.x < 30 || p.x > CANVAS[0] - 30 || p.y < 60 || p.y > CANVAS[1] - 10) continue;
      const r = hash(u0 * 7, v0 * 7, seed + 3), k = Math.min(1, (dist - collar) / 9);   /* 0 at the floor → 1 far away */
      /* tall trees: sparse near, a wall far away · mid: bushes / rocks near · low: tufts everywhere */
      let layer = null;
      const front = v > F.d + 1, minTall = front ? 6.5 : 3.4;   /* a tall tree in FRONT of the floor would hide the plaza (sprites grow upward) */
      if (dist >= minTall && r < .04 + .5 * k * k) layer = 'tall'; else if (r < .2 + .4 * k * k + (1 - k) * .1 && dist < 16 && (!front || dist >= 2.2 || hash(u0, v0, seed + 9) < .3)) layer = 'mid'; else if (r < .42 && dist < 12) layer = 'low';
      if (!layer) continue;
      const pool = B[layer], pick = pool[Math.floor(hash(u0 * 3, v0 * 3, seed + 4) * pool.length)];
      const sc = (layer === 'tall' ? .85 + hash(u0, v0, seed + 5) * .4 : .8 + hash(u0, v0, seed + 6) * .45) * (layer === 'tall' ? .62 : .8);   /* sprites are drawn at about the size of a market stall, not a house */
      out.push({ art: pick[0], u: Math.round(u * 100) / 100, v: Math.round(v * 100) / 100, width: Math.round(pick[1] * sc), s: 1, flip: hash(u0, v0, seed + 7) > .5, layer });
    }
    /* keep it bounded: trees are the heavy ones · far low items go first */
    if (out.length > 260) out.sort((a, b) => (a.layer === 'tall' ? 0 : 1) - (b.layer === 'tall' ? 0 : 1)).length = 260;
    return out;
  }
  /* ground under it: soft blotches + tufts + an edge fade (drawn once into the terrain canvas by village-place.html drawFloor, BEFORE the floor shape) */
  function ground(t, F, project, biome, seed) {
    const B = BIOME[biome] || BIOME.temperate; seed = seed | 0;
    t.save();
    for (let i = 0; i < 70; i++) {
      const x = hash(i, 1, seed) * CANVAS[0], y = 80 + hash(i, 2, seed) * (CANVAS[1] - 100), r = 90 + hash(i, 3, seed) * 220, light = hash(i, 4, seed) > .5, dirt = !light && hash(i, 5, seed) > .8;
      const gr = t.createRadialGradient(x, y, 0, x, y, r);
      const c = dirt ? '112,86,52' : light ? '190,214,120' : '40,78,36', a = dirt ? .16 : light ? .13 : .17;
      gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},0)`); t.fillStyle = gr; t.fillRect(x - r, y - r, r * 2, r * 2);
    }
    if (B.tint) { t.fillStyle = B.tint; t.fillRect(0, 0, CANVAS[0], CANVAS[1]) }
    /* grass tufts + tiny flowers (code-drawn · not sprites: ~1400 of them are free) */
    const snow = biome === 'snow';
    for (let i = 0; i < 1300; i++) {
      const x = hash(i, 11, seed) * CANVAS[0], y = 60 + hash(i, 12, seed) * (CANVAS[1] - 80), q = hash(i, 13, seed);
      if (snow) { t.fillStyle = q > .6 ? 'rgba(255,255,255,.55)' : 'rgba(150,170,200,.35)'; t.beginPath(); t.ellipse(x, y, 5 + q * 8, 2 + q * 3, 0, 0, 7); t.fill(); continue }
      if (q < .16) { t.fillStyle = ['#f6e27a', '#f4f0e8', '#e98fb0', '#9ec8f0'][Math.floor(hash(i, 14, seed) * 4)]; t.beginPath(); t.arc(x, y, 2.2, 0, 7); t.fill() }
      else { t.strokeStyle = q > .6 ? 'rgba(70,120,50,.55)' : 'rgba(40,86,38,.5)'; t.lineWidth = 1.6; t.beginPath(); t.moveTo(x - 4, y); t.quadraticCurveTo(x - 2, y - 9, x - 5, y - 13); t.moveTo(x, y); t.quadraticCurveTo(x + 1, y - 11, x + 3, y - 14); t.moveTo(x + 4, y); t.quadraticCurveTo(x + 5, y - 7, x + 8, y - 10); t.stroke() }
    }
    /* soft dark fade toward the canvas edge: the dressing disappears into the same dark the page uses beyond the canvas */
    const e = t.createRadialGradient(CANVAS[0] / 2, CANVAS[1] / 2, 480, CANVAS[0] / 2, CANVAS[1] / 2, 1250); e.addColorStop(0, 'rgba(20,32,22,0)'); e.addColorStop(1, 'rgba(20,32,22,.55)'); t.fillStyle = e; t.fillRect(0, 0, CANVAS[0], CANVAS[1]);
    t.restore();
  }
  /* v98.1337 · creator 2 Dec 2026 ("เอาเป็นภาพฉากแล้วใส่ฟิลเตอร์เบลอแบบฉากต่อสู้ · ต้นไม้เยอะมันรก"): the sprite dressing above was too busy.
     The default is now a PAINTED SCENE of the place, stretched over the whole canvas and blurred + darkened a little — the same look as the battle arena and the village's own blurred edge.
     (layout()/ground() stay for tests and for ?surround=trees; the maps no longer call them) */
  const SCENE = 'assets/scenes/dialogue/', AREA = 'assets/scenes/';
  const SCENES = new Set(['brookmere', 'deepcairn', 'haven', 'lakenhold', 'northgate', 'thornwatch', 'vinehollow', 'willowshore', 'village-gate', 'wheat-field', 'forest-camp', 'granary']);
  /* creator 2 Dec 2026: towns with no scene of their own stay a plain GREEN ground for now (the scene is generated later) — '' = green */
  const BY_TOWN = { nirasa: '', nolasa: '', palasa: '', nulasa: '', fernvale: '' };
  const BY_KIND = { market: '', forge: '', guild: '', home: '' };   /* the Fernvale sub-maps had borrowed the village gate / a wheat field → green until their own scene exists (creator 2 Dec) */
  function backdropSrc(town, kind) {
    const pick = town in BY_TOWN ? BY_TOWN[town] : (SCENES.has(town) ? town : (BY_KIND[kind] ?? ''));
    return !pick ? '' : /\//.test(pick) ? pick : SCENE + pick + '.webp';
  }
  /* paint the scene over the terrain canvas (cover-fit, blurred, darker, slight vignette) — returns false while the picture is still loading */
  /* the plain green stand-in: flat grass tone with the same soft dark edge as the scenes */
  function paintGreen(t) {
    const W = CANVAS[0], H = CANVAS[1]; t.save(); t.fillStyle = '#4f7a3c'; t.fillRect(0, 0, W, H);
    const e = t.createRadialGradient(W / 2, H / 2, 420, W / 2, H / 2, 1300); e.addColorStop(0, 'rgba(14,22,16,0)'); e.addColorStop(1, 'rgba(14,22,16,.5)'); t.fillStyle = e; t.fillRect(0, 0, W, H); t.restore(); return true;
  }
  function paintBackdrop(t, im) {
    if (!im || !im.complete || !im.naturalWidth) return false;
    const W = CANVAS[0], H = CANVAS[1], k = Math.max(W / im.naturalWidth, H / im.naturalHeight) * 1.08, w = im.naturalWidth * k, h = im.naturalHeight * k;
    t.save(); t.filter = 'blur(9px) brightness(.8) saturate(.88)'; t.drawImage(im, (W - w) / 2, (H - h) / 2, w, h); t.filter = 'none';
    const e = t.createRadialGradient(W / 2, H / 2, 420, W / 2, H / 2, 1300); e.addColorStop(0, 'rgba(14,22,16,0)'); e.addColorStop(1, 'rgba(14,22,16,.5)'); t.fillStyle = e; t.fillRect(0, 0, W, H);
    t.restore(); return true;
  }
  root.PlaceSurround = { layout, ground, biomeOf, backdropSrc, paintBackdrop, paintGreen, BIOME, hash };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.PlaceSurround;
})(typeof window !== 'undefined' ? window : globalThis);
