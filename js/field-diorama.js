/* v95.18 · landforms of the battle fields (battle-field.html): what js/field-host.js stamps into its height map, plus the colour grade over the picture.
   landforms() = plateaus with a stair (some are stone forts) · structures() = rivers with bridges, broken walls, pools · rotate() = the same map turned by quarter turns · grade(ctx, w, h, biome, night).
   Per cell: m.mat 0 natural · 1 cobble · 2 wood · 3 brick · 4 stone slab; m.water = sits below its bank.
   v98.1662 · the painter that drew this map as a 2D block of land is gone (user, 26 Dec 2026): the place is built in 3D by js/field-r19.js. */
(function (root) {
  'use strict';
  /* ---------- tiny seeded random ---------- */
  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
  /* ---------- geometry ---------- */
  const T = () => root.TerrainHeight, STEP = () => (T() ? T().STEP : 1), WATER = .8;   // water sits 0.8 sub-level below its bank
  const inside = (m, u, v) => u >= 0 && v >= 0 && u < m.w && v < m.h;
  /* screen-space colour grade over the whole battle: warm sun from the upper left, cool shade toward the lower right, per biome */
  const GRADE = { grass: ['255,214,150', '40,60,110'], forest: ['220,240,170', '20,50,40'], hills: ['255,200,140', '70,60,90'], swamp: ['200,230,170', '20,40,40'], snow: ['230,240,255', '60,80,130'], sand: ['255,200,120', '110,70,60'] };
  function grade(g, w, h, biome, night) {
    /* v98.1169 · plain source-over tints instead of a full-screen 'soft-light' blend: that blend forces the browser to read back and re-blend every pixel of the battle each frame
       (switching it off alone gave +7 fps in the pumpkin fight). Same warm-upper-left / cool-lower-right feel, applied as two light alpha gradients. */
    const [sun, shade] = GRADE[biome] || GRADE.grass; g.save(); g.globalCompositeOperation = 'source-over';
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, `rgba(${night ? '120,130,220' : sun},${night ? .2 : .17})`); gr.addColorStop(.55, `rgba(${night ? '120,130,220' : sun},0)`); gr.addColorStop(.56, `rgba(${shade},0)`); gr.addColorStop(1, `rgba(${shade},${night ? .3 : .24})`);
    g.fillStyle = gr; g.fillRect(0, 0, w, h); g.restore();
  }

  /* ---------- landforms stamped into a height map: plateaus with cliffs and a stair, so fights have real high ground ---------- */
  /* number of separate walkable areas (a pocket sealed off by trees already counts as one); a stamp may never add an area */
  function areas(m) {
    const n = m.w * m.h, W = T() ? T().STEP : 1, seen = new Uint8Array(n); let count = 0;
    for (let s = 0; s < n; s++) { if (seen[s] || m.blocked[s]) continue; count++; const q = [s]; seen[s] = 1;
      while (q.length) { const i = q.pop(), u = i % m.w, v = (i - u) / m.w; for (const [du, dv] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = u + du, b = v + dv; if (a < 0 || b < 0 || a >= m.w || b >= m.h) continue; const j = b * m.w + a; if (seen[j] || m.blocked[j] || Math.abs(m.levels[i] - m.levels[j]) > W) continue; seen[j] = 1; q.push(j) } } }
    return count;
  }
  const walkOK = (m, before = 1) => areas(m) <= before;
  function ensure(m) { const n = m.w * m.h; for (const k of ['ramp', 'stair', 'mat', 'water']) if (!m[k]) m[k] = new Uint8Array(n) }
  const rampTo = (du, dv) => du > 0 ? 1 : du < 0 ? 2 : dv > 0 ? 3 : 4;
  /* o: seed · keep(u,v) cells to leave alone · count · fort (0..1 share of plateaus built as stone forts with slab stairs) */
  function landforms(m, o) {
    ensure(m);
    const r = rng(o.seed || 99), keep = o.keep || (() => false), tries = o.count || 2, ST = STEP(), A0 = Math.max(1, areas(m)), snap = () => ['levels', 'blocked', 'ramp', 'stair', 'mat'].map(k => Uint8Array.from(m[k]));
    let made = 0;
    for (let k = 0; k < 40 && made < tries; k++) {
      const w = 3 + ((r() * 3) | 0), h = 3 + ((r() * 2) | 0), u0 = 1 + ((r() * (m.w - w - 2)) | 0), v0 = 1 + ((r() * (m.h - h - 2)) | 0);
      let bad = false, hi = 0; for (let v = v0; v < v0 + h && !bad; v++) for (let u = u0; u < u0 + w; u++) { const i = v * m.w + u; if (m.flat[i] || keep(u, v) || m.water[i]) { bad = true; break } hi = Math.max(hi, m.levels[i]) }
      if (bad) continue;
      /* 27 Dec 2026 (user: the stone platforms must not be boxes): one to three corners are missing, so the outline turns; the stair leaves from the middle of a side, which always stays */
      const cut = new Set(), r2 = rng(u0 * 73 + v0 * 179 + w * 31 + h * 7 + (o.seed || 99) % 9973), CUT = [[u0, v0], [u0 + w - 1, v0], [u0 + w - 1, v0 + h - 1], [u0, v0 + h - 1]], c0 = (r2() * 4) | 0, many = w * h > 9 ? 2 + (r2() < .5) : 1 + (r2() < .5); for (let q = 0; q < many; q++) { const [a, b] = CUT[(c0 + q * (many === 2 ? 2 : 1)) % 4]; cut.add(b * m.w + a) }
      const fort = r() < (o.fort || 0), top = Math.min(m.maxLevel, Math.max(2 * ST, hi + 2 * ST + (fort ? ST : 0))), save = snap();
      for (let v = v0; v < v0 + h; v++) for (let u = u0; u < u0 + w; u++) { const i = v * m.w + u; if (cut.has(i)) continue; m.levels[i] = top; m.ramp[i] = 0; if (fort) m.mat[i] = 3 }
      /* a stair: walk out from the middle of one side; each step cell is a ramp one rule level lower than the last */
      const sides = [[0, 1], [1, 0], [0, -1], [-1, 0]], [su, sv] = sides[(r() * 4) | 0];
      let u = su > 0 ? u0 + w : su < 0 ? u0 - 1 : u0 + (w >> 1), v = sv > 0 ? v0 + h : sv < 0 ? v0 - 1 : v0 + (h >> 1), lvl = top - 1, stairs = [];
      while (u >= 0 && v >= 0 && u < m.w && v < m.h && lvl >= 1) { const i = v * m.w + u; if (m.flat[i] || m.water[i]) break; if (m.levels[i] >= lvl) break; m.levels[i] = lvl; m.blocked[i] = 0; m.ramp[i] = rampTo(-su, -sv); m.stair[i] = 1; m.mat[i] = fort ? 4 : 0; stairs.push(i); lvl -= ST; u += su; v += sv }
      if (!walkOK(m, A0)) { ['levels', 'blocked', 'ramp', 'stair', 'mat'].forEach((k, j) => m[k].set(save[j])); continue }
      m.stairs = (m.stairs || []).concat(stairs); made++;
    }
    return made;
  }
  /* rivers with bridges, and broken walls. Returns { clear: [i] (walkable now: drop any prop), block: [i] (water / wall: blocked, no prop) }.
     o: seed · keep(u,v) · biome · poi · pools(i) (pool cells become real water) */
  function structures(m, o) {
    ensure(m);
    const r = rng((o.seed || 7) ^ 0x7f4a7c15), keep = o.keep || (() => false), ST = STEP(), n = m.w * m.h, clear = new Set(), block = new Set(), A0 = Math.max(1, areas(m));
    const snap = () => ['levels', 'blocked', 'ramp', 'stair', 'mat', 'water'].map(k => Uint8Array.from(m[k])), undo = s => ['levels', 'blocked', 'ramp', 'stair', 'mat', 'water'].forEach((k, j) => m[k].set(s[j]));
    if (o.pools) for (let i = 0; i < n; i++) if (o.pools(i)) { m.water[i] = 1; m.blocked[i] = 1; m.ramp[i] = 0; block.add(i) }
    /* river across the field (along u or v), level 0, a bridge where the road crosses (or at the middle) */
    const riverP = o.poi ? 0 : { swamp: .8, grass: .45, forest: .4, hills: .2 }[o.biome] || 0;
    if (r() < riverP) for (let attempt = 0; attempt < 6; attempt++) {
      const s = snap(), along = r() < .5, mid = (along ? m.h : m.w) >> 1, row = mid + ((r() * 5) | 0) - 2, wide = r() < .5 ? 2 : 1, cells = [], L = along ? m.w : m.h;
      for (let k = 0; k < L; k++) for (let d = 0; d < wide; d++) { const u = along ? k : row + d, v = along ? row + d : k; if (inside(m, u, v) && !keep(u, v)) cells.push(v * m.w + u) }
      const pos = i => along ? i % m.w : (i / m.w) | 0, at = k => cells.filter(i => pos(i) === k);
      let bridges = cells.filter(i => m.flat[i]);
      /* where the river runs along the road the whole road would become one long flat deck: keep a crossing every five cells */
      { const on = new Set(bridges.map(pos)), drop = new Set(); for (let k = 0; k < L; k++) { if (!on.has(k) || on.has(k - 1)) continue; let e = k; while (on.has(e + 1)) e++; if (e - k > 3) for (let q = k; q <= e; q++) if ((q - k) % 5 !== 2) drop.add(q) } if (drop.size) bridges = bridges.filter(i => !drop.has(pos(i))) }
      if (!bridges.length || attempt >= 2) bridges = bridges.concat(at(L >> 1));          // later tries: more crossings
      if (attempt >= 3) bridges = bridges.concat(at(2 + ((r() * (L - 4)) | 0)), at(attempt % 2 ? 2 : L - 3));
      for (const i of cells) { m.ramp[i] = 0; m.stair[i] = 0; if (bridges.includes(i)) { m.levels[i] = Math.max(1, Math.min(ST, m.levels[i])); m.mat[i] = 2; m.blocked[i] = 0; m.water[i] = 0 } else { m.levels[i] = 0; m.water[i] = 1; m.blocked[i] = 1; m.mat[i] = 0 } }
      /* banks beside a bridge end come down to the deck so it can be walked on; stairs cut by the river lose their slope */
      for (const i of bridges) { const u = i % m.w, v = (i - u) / m.w; for (const [du, dv] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (!inside(m, u + du, v + dv)) continue; const j = (v + dv) * m.w + u + du; if (!m.water[j] && !bridges.includes(j) && Math.abs(m.levels[j] - m.levels[i]) > ST) { m.levels[j] = m.levels[i] + ST; m.ramp[j] = 0; m.stair[j] = 0; m.blocked[j] = 0 } } }
      if (walkOK(m, A0)) { cells.forEach(i => (m.water[i] ? block : clear).add(i)); for (const i of bridges) { const u = i % m.w, v = (i - u) / m.w; for (const [du, dv] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (inside(m, u + du, v + dv) && !m.water[(v + dv) * m.w + u + du]) clear.add((v + dv) * m.w + u + du) } break }
      undo(s);
    }
    /* broken walls: short brick runs, two to three rule levels tall, with gaps */
    const walls = Math.round((o.poi === 'ruin' ? 3 : { hills: 2, sand: 2, snow: 1 }[o.biome] ?? (r() < .3 ? 1 : 0)) * (o.scale || 1));
    for (let k = 0, made = 0; k < 30 && made < walls; k++) {
      const s = snap(), along = r() < .5, len = 3 + ((r() * 3) | 0), u0 = 1 + ((r() * (m.w - 2)) | 0), v0 = 1 + ((r() * (m.h - 2)) | 0), add = (2 + ((r() * 2) | 0)) * ST, run = [];
      for (let t = 0; t < len; t++) { const u = along ? u0 + t : u0, v = along ? v0 : v0 + t; if (!inside(m, u, v)) break; const i = v * m.w + u; if (keep(u, v) || m.flat[i] || m.water[i] || m.stair[i] || (m.mat[i] && m.mat[i] !== 3)) break; if (t && r() < .2) continue; run.push(i) }
      if (run.length < 2) continue;
      const base = Math.max(...run.map(i => m.levels[i])); for (const i of run) { m.levels[i] = Math.min(m.maxLevel, base + add); m.blocked[i] = 1; m.mat[i] = 3; m.ramp[i] = 0 }
      if (walkOK(m, A0)) { run.forEach(i => block.add(i)); made++ } else undo(s);
    }
    unbox(m, A0);
    return { clear: [...clear], block: [...block] };
  }
  /* a stone platform that a river cut back to a plain box loses its outer corners as well (one cell each, down to the ground beside it) */
  function unbox(m, A0) {
    const seen = new Uint8Array(m.w * m.h), N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], top = (u, v) => { if (!inside(m, u, v)) return false; const i = v * m.w + u; return m.mat[i] === 3 && !m.blocked[i] };
    for (let s = 0; s < seen.length; s++) { if (seen[s] || !top(s % m.w, (s / m.w) | 0)) continue; const run = [s]; seen[s] = 1; for (const i of run) { const u = i % m.w, v = (i / m.w) | 0; for (const [a, b] of N4) { const j = (v + b) * m.w + u + a; if (top(u + a, v + b) && !seen[j]) { seen[j] = 1; run.push(j) } } }
      const U = run.map(i => i % m.w), V = run.map(i => (i / m.w) | 0), u0 = Math.min(...U), u1 = Math.max(...U), v0 = Math.min(...V), v1 = Math.max(...V); if (run.length < 6) continue; let gone = (u1 - u0 + 1) * (v1 - v0 + 1) - run.length;
      for (const [u, v, du, dv] of [[u1, v1, 1, 1], [u0, v0, -1, -1], [u1, v0, 1, -1], [u0, v1, -1, 1]]) { const i = v * m.w + u; if (gone > 1 || !top(u, v)) continue; const by = [[u + du, v], [u, v + dv]].filter(p => inside(m, ...p)).map(p => p[1] * m.w + p[0]); if (by.length < 2 || by.some(j => m.stair[j] || m.mat[j] === 2)) continue; const dry = by.filter(j => !m.water[j]); if (!dry.length) continue;
        const save = [m.levels[i], m.mat[i]]; m.levels[i] = Math.min(...dry.map(j => m.levels[j])); m.mat[i] = 0; if (walkOK(m, A0)) gone++; else [m.levels[i], m.mat[i]] = save }
      /* and one or two ends have come down to a lower terrace: a ruin that steps down, never one flat block */
      let low = run.length > 7 ? 2 : 1; const open = i => N4.map(([a, b]) => [i % m.w + a, ((i / m.w) | 0) + b]).filter(p => inside(m, ...p)).map(p => p[1] * m.w + p[0]).filter(j => m.levels[j] < m.levels[i] - 1), ends = run.filter(i => m.mat[i] === 3).map(i => [i, open(i)]).filter(([i, by]) => by.length > 1 && !by.some(j => m.mat[j] === 2) && !N4.some(([a, b]) => m.stair[i + b * m.w + a])).sort((a, b) => b[1].length - a[1].length || a[0] - b[0]);
      for (const [i] of ends) { if (!low) break; const by = open(i).filter(j => !m.water[j]); if (!by.length) continue; const g = Math.min(...by.map(j => m.levels[j])), was = m.levels[i], to = g + STEP(); if (was - to < STEP()) continue; m.levels[i] = to; if (walkOK(m, A0)) low--; else m.levels[i] = was } }
  }
  /* the same map turned by quarter turns (view space): cell (u,v) → (−v, u) per turn around the field centre; ramps turn with it */
  function rotate(m, turns) {
    turns = ((turns % 4) + 4) % 4; if (!turns) return m;
    const n = m.w * m.h, out = { ...m, levels: new Uint8Array(n), flat: new Uint8Array(n), blocked: new Uint8Array(n), ramp: new Uint8Array(n), stair: new Uint8Array(n), mat: new Uint8Array(n), water: new Uint8Array(n), ground: m.ground ? new Array(n).fill(null) : null };
    const R = { 1: 3, 3: 2, 2: 4, 4: 1 };   // +u → +v → −u → −v
    for (let v = 0; v < m.h; v++) for (let u = 0; u < m.w; u++) {
      let a = u, b = v; for (let t = 0; t < turns; t++) { const na = m.w - 1 - b; b = a; a = na }
      const i = v * m.w + u, j = b * m.w + a; for (const k of ['levels', 'flat', 'blocked', 'stair', 'mat', 'water', 'ground']) if (m[k]) out[k][j] = m[k][i];
      let d = m.ramp ? m.ramp[i] : 0; for (let t = 0; t < turns && d; t++) d = R[d]; out.ramp[j] = d;
    }
    return out;
  }

  root.FieldDiorama = { grade, landforms, structures, rotate, walkOK, areas, WATER };
})(typeof globalThis !== 'undefined' ? globalThis : this);
