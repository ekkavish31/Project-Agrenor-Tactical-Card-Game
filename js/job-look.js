/* v97.23 · J4: the job's look on the hero picture, shared by the battle (js/town-battle.js), the world map and the rooms (js/interior.js).
   pic(img, src, look) → the same picture with the outfit in the job's colour (cached per picture and job)
   aura(g, look, p, size, t, front) → code-drawn aura around the feet point p (draw once behind with front=false, once in front)
   mine() → the current job's look from the save (null for the adventurer) · see docs/TODO.md "อาชีพและอาวุธ"
   v98.1696 · a look with `lines` (Progression.battleHero: battle and job page) is WORN instead: the cape in the main line's colour and each line's own pieces, laid on the picture by js/job-wear-data.js.
   pic() then gives a 384 canvas; what rises above it (a hat, the Expert symbol) is drawn by over(). While the files are on their way pic() gives the plain picture and busy() says so. */
(function (root) {
  /* outfit: the cloth pixels (the old green cloak, or the dull dark brown between shoulders and boots of the current outfit) take the job's hue / saturation / lightness — skin and hair stay */
  const jobPics = new Map();
  function pic(img, src, L) {
    const fit = standing(src, L);
    if (fit && !failed(fit.image)) {
      if (!loaded(fit.image)) return img;
      return standingPic(fit, L);
    }
    if (L?.lines) return worn(img, src, L);
    if (!L || L.hue == null || !img || !img.complete || !img.naturalWidth) return img;
    const k = src + '|' + L.hue + ',' + L.sat + ',' + L.light; let c = jobPics.get(k); if (c) return c;
    c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0);
    let d; try { d = x.getImageData(0, 0, c.width, c.height) } catch (e) { jobPics.set(k, img); return img }
    const q = d.data, H2 = L.hue / 360, hue2rgb = (p, q2, t2) => { t2 = (t2 + 1) % 1; return t2 < 1 / 6 ? p + (q2 - p) * 6 * t2 : t2 < .5 ? q2 : t2 < 2 / 3 ? p + (q2 - p) * (2 / 3 - t2) * 6 : p };
    for (let n = 0; n < q.length; n += 4) { if (q[n + 3] < 10) continue; const r = q[n] / 255, gg = q[n + 1] / 255, b = q[n + 2] / 255, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), l = (mx + mn) / 2, dd = mx - mn; if (dd < .02) continue;
      const s = l > .5 ? dd / (2 - mx - mn) : dd / (mx + mn); let h = mx === r ? ((gg - b) / dd + (gg < b ? 6 : 0)) : mx === gg ? (b - r) / dd + 2 : (r - gg) / dd + 4; h *= 60;
      /* the current outfit is all dull brown: its cloth is the dark, low-saturation brown between the shoulders and the boots (skin is lighter, the head is above) */
      const yy = (n / 4 / c.width | 0) / c.height, cloth = (h >= 42 && h <= 100 && s <= .62 && l >= .05 && l <= .7) || (h <= 40 && s < .5 && l >= .07 && l <= .46 && yy > .37 && yy < .86);
      if (!cloth) continue;
      const s2 = Math.min(1, L.sat * (.75 + s)), l2 = Math.max(.03, Math.min(.92, l * (1.15 + L.light * 1.6) + L.light * .22)), q2 = l2 < .5 ? l2 * (1 + s2) : l2 + s2 - l2 * s2, p2 = 2 * l2 - q2;
      q[n] = hue2rgb(p2, q2, H2 + 1 / 3) * 255; q[n + 1] = hue2rgb(p2, q2, H2) * 255; q[n + 2] = hue2rgb(p2, q2, H2 - 1 / 3) * 255 }
    x.putImageData(d, 0, 0); jobPics.set(k, c); return c;
  }
  /* ---------- worn pieces (v98.1696) ---------- */
  const DIR = 'assets/ui/jobs/wear/', S = 384, HEAD = 60, ORDER = ['ranger', 'guardian', 'warrior', 'cleric', 'rogue', 'mage'];   /* pieces are laid in this order: the hat is last */
  /* cape colour: r, g, b, gamma, gain on the cloth's own light */
  const CAPE = { warrior: [168, 44, 30, 1, 1.05], ranger: [62, 112, 50, 1, 1.05], mage: [106, 66, 176, 1, 1.05], cleric: [226, 214, 188, .62, 1.1], rogue: [58, 62, 104, 1.05, .85], guardian: [58, 108, 168, 1, 1.05] };
  const GLOW = { warrior: ['#ff5a2a', '#ffd9a0'], ranger: ['#58c04a', '#eaffb8'], mage: ['#9a62ff', '#f0dcff'], cleric: ['#ffc846', '#fffbe0'], rogue: ['#5f6fd8', '#d8e2ff'], guardian: ['#4aa4f0', '#e4f6ff'] };
  const files = new Map(), wornPics = new Map(), TOP = new WeakMap(); let dataTag = null;
  const REV = 'v98.1814';   /* raise it when a picture under assets/ui/jobs/wear changes: an old cached sheet does not fit the new places in job-wear-data.js */
  const file = src => { let i = files.get(src); if (!i) { i = new Image(); i.src = src.startsWith(DIR) ? src + '?v=' + REV : src; files.set(src, i) } return i };
  const loaded = i => i.complete && i.naturalWidth > 0, failed = i => i.complete && !i.naturalWidth;
  const norm = src => String(src).split('?')[0];
  const pictureKey = src => { const a = norm(src), n = a.indexOf('assets/'); return n > 0 ? a.slice(n) : a };
  // Fit 07 replaces the entire ordinary idle. The renderer still applies the
  // studio flip, so match the source file's facing here, not the unit's facing.
  const standingViews = new Map([
    ['assets/tactics/imported/idle-sw-mwfkzn64-62zu/frame-01.webp', 'sw'],
    ['assets/tactics/imported/idle-se-mwfkzn64-62zu/frame-01.webp', 'se'],
    ['assets/tactics/imported/idle-ne-mwfkzbt2-dmar/frame-01.webp', 'ne'],
    ['assets/tactics/imported/idle-nw-mwfkzbt2-dmar/frame-01.webp', 'nw']
  ]);
  const costumes = new Set(['bram', 'kier', 'berg', 'ren', 'mil', 'sigrid', 'nadia', 'luna', 'orla', 'olwen']);
  const villageIdle = new Set(['ren', 'nadia', 'sigrid', 'orla', 'olwen']);
  const bodies = new Map([...standingViews.keys()].map(key => [key, 'hero-male']));
  for (const dir of ['sw', 'se', 'ne', 'nw']) {
    const key = 'assets/tactics/imported/idle-' + dir + (dir[0] === 's' ? '-mwflx0mt-37a0' : '-mwfm3ei2-6j5a') + '/frame-01.webp';
    standingViews.set(key, dir);
    bodies.set(key, 'hero-female');
    for (const who of costumes) {
      const path = villageIdle.has(who) ? 'assets/village-town/npc/' + who + '/' + dir + '-stand.webp' : 'assets/tactics/' + who + '_' + dir + '_idle.webp';
      standingViews.set(path, dir);
      bodies.set(path, who);
    }
  }
  const standingFile = (who, id, view) => file('assets/characters/' + who + '/class-equipment/fit-07/' + id + '-' + view + '.webp?v=fit07-v27');
  function standing(src, L, allyKey) {
    const id = L?.lines ? (L.lines.length === 1 && L.lines[0]) : L?.standingId;
    if (!id || !ORDER.includes(id)) return null;
    const key = pictureKey(src), dir = standingViews.get(key), who = bodies.get(key);
    if (!dir || (allyKey ? who !== allyKey : costumes.has(who))) return null;
    const view = dir[0] === 's' ? 'sw' : 'ne';
    return { who, id, dir, view, image: standingFile(who, id, view) };
  }
  function standingPic({ who, id, dir, view, image }, L) {
    const symbol = L.lines && expert(L);
    if (!symbol && dir === view) return image;
    const key = 'fit07|' + who + '|' + id + '|' + dir + '|' + !!symbol;
    if (wornPics.has(key)) return wornPics.get(key);
    const c = canvas(S, S), x = c.getContext('2d');
    if (dir !== view) { x.translate(S, 0); x.scale(-1, 1) }
    x.drawImage(image, 0, 0);
    if (symbol) {
      file(DIR + 'symbol-' + id + '.webp');
      const cx = view === 'sw' ? 183 : 203;
      TOP.set(c, { sym: { id, x: dir === view ? cx : S - cx, y: id === 'mage' ? -4 : 6 } });
    }
    wornPics.set(key, c);
    return c;
  }
  /* v98.1733 · a walking picture in between two painted ones (js/walk-between.js) wears what those two wear, halfway: the pieces' places and the cape's mask are taken from both */
  const mixed = new Map();
  function entry(key) {
    const D = data(); if (!D || D[key]) return D?.[key]; const p = root.WalkBetween?.pair(key); if (!p) return; if (mixed.has(key)) return mixed.get(key);
    const a = D[p[0]], b = D[p[1]]; let e = a; if (a && b && a !== b) { e = { ...a, c2: b.c };
      if (a.w && b.w) e.w = Object.fromEntries(Object.entries(a.w).map(([id, W]) => [id, W.map((row, r) => row.map((q, i) => { const o = b.w[id]?.[r]?.[i]; return o && o[0] === q[0] ? [...q.slice(0, 5), Math.round((q[5] + o[5]) / 2), Math.round((q[6] + o[6]) / 2)] : q }))]));
      if (a.s && b.s) e.s = [(a.s[0] + b.s[0]) / 2, (a.s[1] + b.s[1]) / 2] }
    mixed.set(key, e); return e;
  }
  function data() { if (root.JOB_WEAR) return root.JOB_WEAR;
    if (!dataTag && root.document) { dataTag = document.createElement('script'); dataTag.src = 'js/job-wear-data.js?v=v98.1814'; dataTag.onerror = () => { root.JOB_WEAR = {} }; document.head.append(dataTag) } return null }
  const linesOf = L => ORDER.filter(k => L.lines.includes(k)), expert = L => L.lines.length === 1 && L.tier >= 2;
  /* one line: the main piece, the second one from Advance · two lines: both pieces of each · three lines: the main piece of each */
  const rowsOf = L => L.lines.length === 2 || (L.lines.length === 1 && L.tier >= 1) ? [0, 1] : [0];
  const capeOf = e => file(DIR + (e.cf || (e.l ? 'female-' : 'male-') + 'cape') + '.webp');   /* cf (v98.1760): the picture's cape mask is in a sheet of its own */
  const sheets = (L, lead, e) => [e ? capeOf(e) : file(DIR + (lead ? 'female-' : 'male-') + 'cape.webp'), ...linesOf(L).map(k => file(DIR + (lead ? 'female-' : 'male-') + k + '.webp'))];
  function preload(L, look) {
    if (!L?.lines?.length) return;
    if (L.lines.length === 1 && ORDER.includes(L.lines[0])) {
      const who = look === 'female' ? 'hero-female' : 'hero-male';
      standingFile(who, L.lines[0], 'sw'); standingFile(who, L.lines[0], 'ne');
    }
    data(); sheets(L, look === 'female' ? 1 : 0); file(DIR + (look === 'female' ? 'female' : 'male') + (look === 'female' ? '-cape-slash.webp' : '-cape-reel.webp')); if (expert(L)) file(DIR + 'symbol-' + L.lines[0] + '.webp')
  }
  /* is a worn look still waiting for its files? (a file that cannot be loaded ends the wait) */
  function busy(src, L) {
    const fit = standing(src, L);
    if (fit && !failed(fit.image)) return !fit.image.complete || !!(L.lines && expert(L) && !file(DIR + 'symbol-' + fit.id + '.webp').complete);
    if (!L?.lines?.length) return false; const D = data(); if (!D) return true; const e = entry(norm(src)); if (!e) return false; if (e.a) return !file(e.a).complete || busy(e.a, L);
    return sheets(L, e.l, e).some(i => !i.complete) || (expert(L) && !file(DIR + 'symbol-' + L.lines[0] + '.webp').complete) }
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c };
  function worn(img, src, L) {
    if (!img || !img.complete || !img.naturalWidth || !L.lines.length) return img;
    const key = norm(src), k = key + '|' + L.lines.join() + '|' + L.tier; let c = wornPics.get(k); if (c) return c;
    const e = entry(key); if (!e) return img; if (e.a) { const o = file(e.a); return loaded(o) ? worn(o, e.a, L) : img }
    if (busy(src, L)) return img; if (sheets(L, e.l, e).some(failed)) return img;
    const full = canvas(S, S + HEAD), x = full.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, HEAD, S, S);
    try { if (e.c) dyeCape(x, e, capeOf(e), CAPE[L.lines[0]]) } catch (er) { wornPics.set(k, img); return img }
    const hat = L.lines.includes('mage') && e.e; if (hat && e.q) press(full, x, e.q); if (hat) cutHair(x, e.e);
    const lay = under => { for (const id of linesOf(L)) { const at = file(DIR + (e.l ? 'female-' : 'male-') + id + '.webp'), W = e.w?.[id]; if (!W) continue; for (const r of id === 'mage' ? [1, 0] : [0, 1]) if (rowsOf(L).includes(r)) for (const [un, sx, sy, w, h, dx, dy, k = 1] of W[r]) if (!!un === under) x.drawImage(at, sx, sy, w, h, dx, dy + HEAD, w * k, h * k) } };
    lay(false); x.globalCompositeOperation = 'destination-over'; lay(true);
    c = canvas(S, S); c.getContext('2d').drawImage(full, 0, -HEAD); const T = { sym: expert(L) && e.s ? { id: L.lines[0], x: e.s[0], y: e.s[1] - (hat ? e.l ? 8 : 17 : 0) } : null };
    if (hat) { T.head = canvas(S, HEAD); T.head.getContext('2d').drawImage(full, 0, 0) } TOP.set(c, T); wornPics.set(k, c); return c;
  }
  /* the cape keeps its folds and gold edge (the mask leaves the edge out); only the cloth takes the colour */
  function dyeCape(x, e, sheet, C) {
    const E = e.c2 ? [e.c, e.c2] : [e.c], dx = Math.min(...E.map(q => q[4])), dy = Math.min(...E.map(q => q[5])), w = Math.max(...E.map(q => q[4] + q[2])) - dx, h = Math.max(...E.map(q => q[5] + q[3])) - dy, m = canvas(w, h), mx = m.getContext('2d', { willReadFrequently: true });
    mx.globalCompositeOperation = 'lighter'; mx.globalAlpha = 1 / E.length; for (const [sx, sy, qw, qh, qx, qy] of E) mx.drawImage(sheet, sx, sy, qw, qh, qx - dx, qy - dy, qw, qh);
    const M = mx.getImageData(0, 0, w, h).data, d = x.getImageData(dx, dy + HEAD, w, h), q = d.data;
    for (let n = 0; n < q.length; n += 4) { const a = M[n] / 255; if (a < .03 || q[n + 3] < 10) continue; const l = Math.min(1, Math.pow((q[n] * .3 + q[n + 1] * .59 + q[n + 2] * .11) / 255, C[3]) * C[4]);
      for (let k = 0; k < 3; k++) { const v = l < .5 ? C[k] * l * 2 : C[k] + (255 - C[k]) * (l - .5) * 2; q[n + k] = q[n + k] * (1 - a) + v * a } }
    x.putImageData(d, dx, dy + HEAD);
  }
  /* a hat presses the ponytail down: from x0 to x1 the hair above y is squeezed more and more, beyond x1 to k of its height */
  function press(full, x, [x0, x1, y, k]) {
    const o = canvas(full.width, full.height); o.getContext('2d').drawImage(full, 0, 0); const dir = Math.sign(x1 - x0), Y = Math.round(y) + HEAD, a = Math.round(x0), b = Math.round(x1);
    const col = (X, w, kk) => { x.clearRect(X, 0, w, Y); x.drawImage(o, X, 0, w, Y, X, Y - Y * kk, w, Y * kk) };
    for (let X = a; X !== b; X += dir) col(X, 1, 1 - (1 - k) * Math.abs(X - x0) / Math.abs(x1 - x0)); if (dir > 0) col(b, S - b, k); else col(0, b + 1, k);
  }
  function cutHair(x, [line, ...keep]) {
    const path = q => { const p = new Path2D(); for (let i = 0; i < q.length; i += 2) p.lineTo(q[i], q[i + 1] + HEAD); p.closePath(); return p };
    x.save(); for (const q of keep) { const p = new Path2D(); p.rect(0, 0, S, S + HEAD); p.addPath(path(q)); x.clip(p, 'evenodd') } x.globalCompositeOperation = 'destination-out'; x.fill(path(line)); x.restore();
  }
  /* ---------- companions (v98.1734): their own job's pieces on their own pictures, places in js/companion-wear-data.js (tools/characters/companion-wear.py) ----------
     ally(img, src, tier) → the dressed picture, same size, or the plain one while files are on their way · tier 0 first piece, 1 (level 4) both, 2 (level 7) with the Expert symbol, like the leads */
  const INSIGNIA = DIR + 'insignia.webp', ATLAS = DIR + 'companions.webp', RISE = 100, allyPics = new Map(); let allyTag = null;
  const tierOf = level => level >= 7 ? 2 : level >= 4 ? 1 : 0;
  function allyData() { if (root.COMPANION_WEAR) return root.COMPANION_WEAR;
    if (!allyTag && root.document) { allyTag = document.createElement('script'); allyTag.src = 'js/companion-wear-data.js?v=v98.1764'; allyTag.onerror = () => { root.COMPANION_WEAR = { pics: {} } }; document.head.append(allyTag) } return null }
  function preloadAlly(key, tier = 0, lines) {
    if (costumes.has(key) && lines?.length === 1 && ORDER.includes(lines[0])) {
      standingFile(key, lines[0], 'sw'); standingFile(key, lines[0], 'ne');
      if (tier >= 2) file(DIR + 'symbol-' + lines[0] + '.webp');
    }
    allyData(); file(ATLAS); file(INSIGNIA); const L = { bram: 'guardian', luna: 'mage', kier: 'warrior', mil: 'rogue', berg: 'ranger', sigrid: 'warrior', ren: 'ranger', olwen: 'mage', nadia: 'rogue', orla: 'cleric' }[key]; if (L && tier >= 2) file(DIR + 'symbol-' + L + '.webp') }
  // Alternate detail sheet: source rectangles, followed by logical width and height in the 384 pose.
  const band = [22, 107, 211, 56, 67, 18], charm = [334, 25, 96, 211, 24, 51],
    sun = [582, 25, 116, 206, 31, 53], knives = [42, 279, 170, 207, 42, 51],
    quiver = [347, 275, 73, 216, 39, 112], jewel = [569, 284, 144, 196, 10, 14];
  const ornaments = { 1: sun, 8: jewel, 10: band, 12: band, 15: charm, 16: charm,
    17: knives, 18: knives, 81: quiver, 82: quiver };
  // Cosmetic samples in the job tree reuse the battle compositor without changing an ally's build.
  const samples = {
    mixWRS: ['kier', [[10,0,1,185.4,136.8,-12,.94],[81,0,0,222,177,37,1.19],[17,0,1,207,232,12,.95]]],
    mixMCS: ['luna', [[0,0,0,183.5,90.7,-8,1.04],[13,0,1,178.1,56.3,-8,1.04],[1,0,1,182,179,2,.55],[17,0,1,220,222,21,.93]]],
    mixWRG: ['berg', [[81,0,0,224.7,159.9,40,1.27],[31,0,1,230,138,7,.77],[15,0,1,201,218,5,.95]]]
  };
  function sample(id) {
    const def = samples[id]; if (!def) return null;
    const src = 'assets/tactics/' + def[0] + '_se_guard.webp', img = file(src);
    if (!allyData() || !loaded(img) || !loaded(file(ATLAS)) || !loaded(file(INSIGNIA))) return null;
    const p = ally(img, src, def[0], 0, id);
    return p === img ? null : p;
  }
  function ally(img, src, who, tier = 0, sampleId = '', lines) {
    if (!sampleId && lines?.length === 1 && costumes.has(who)) {
      const look = { lines, tier }, fit = standing(src, look, who);
      if (fit && loaded(fit.image)) return standingPic(fit, look);
    }
    if (!img || !img.complete || !img.naturalWidth) return img; const D = allyData(), at = file(ATLAS), extra = file(INSIGNIA); if (!D) return img;
    const key = pictureKey(src), k = key + '|' + tier + '|' + loaded(extra) + '|' + sampleId; let c = allyPics.get(k); if (c) return c;
    const e = D.pics[key]; if (!e || !at.complete) return img; if (failed(at)) return img;
    const N = img.naturalWidth, up = Math.round(RISE * N / S), full = canvas(N, N + up), x = full.getContext('2d'), [mir, sx, sy, regular] = e, list = samples[sampleId]?.[1] || regular, on = list.filter(q => q[1] <= tier);
    x.drawImage(img, 0, up); if (mir) { x.translate(N, 0); x.scale(-1, 1) }
    const lay = ([n, , , cx, cy, r, s]) => {
      const alt = loaded(extra) && ornaments[n], [ax, ay, w, h, dw = w, dh = h] = alt || D.at[n];
      // Keep the eyes visible and the belt attachments clear of the lead knee.
      if (alt === band) { cy -= 9 * s; cx -= 3 * s }
      if (alt === charm && /sigrid_s[ew]_guard/.test(key)) { cx = 141; cy = 211 }
      if (alt === charm && /kier_s[ew]_guard/.test(key)) cy -= 20;
      if (n === 4 && /luna_s[ew]_guard/.test(key)) { cx = 180; cy = 171; s = .52; r = -6 }
      if (alt === charm && /sigrid\/slash2-[34]\.webp/.test(key)) { cx = 249; cy = 316; r = 15; s = .78 }
      if (n === 2 && /bram_s[ew]_guard/.test(key)) { cy -= 7; s *= .76 }
      x.save(); x.translate(cx, cy + up); x.rotate(r * Math.PI / 180); x.scale(s, s);
      if (alt) x.imageSmoothingQuality = 'high';
      x.drawImage(alt ? extra : at, ax, ay, w, h, -dw / 2, -dh / 2, dw, dh); x.restore()
    };
    for (const q of on) if (q[2]) { x.save(); x.globalCompositeOperation = 'source-atop'; x.shadowColor = 'rgba(30,15,10,.48)'; x.shadowBlur = 3; x.shadowOffsetY = 1.5; lay(q); x.restore(); lay(q) }   /* its shadow falls on the body only */
    x.globalCompositeOperation = 'destination-over'; for (const q of on) if (!q[2]) lay(q);
    c = canvas(N, N);
    const frame = c.getContext('2d'), step = N === 384 && root.CompanionStance?.walk(key);
    if (step) {
      // Keep the upper body and boots at their native size. Compensate only for
      // the depth of the stride between the belt and the ankle.
      const hip = 201, ankle = 320, length = ankle - hip;
      frame.drawImage(full, 0, up, N, hip, 0, 0, N, hip);
      frame.drawImage(full, 0, up + hip, N, length + step, 0, hip, N, length);
      frame.drawImage(full, 0, up + ankle + step, N, N - ankle - step, 0, ankle, N, N - ankle - step);
    } else frame.drawImage(full, 0, -up);
    c.src = key; const line = D.line[who], hat = list.some(q => q[4] - D.at[q[0]][3] / 2 * q[6] < 0);
    const T = { S: N, rise: D.rise[who]?.[tier >= 2 ? 1 : 0] || 0, sym: tier >= 2 && line ? { id: line, x: mir ? N - sx : sx, y: sy } : null }; if (hat) { T.up = up; T.head = canvas(N, up); T.head.getContext('2d').drawImage(full, 0, 0) }
    // Prepare each outfit once. The feet determine the common origin for the body and the weapon.
    T.lift = root.CompanionStance?.fit(frame, key) || 0;
    TOP.set(c, T); allyPics.set(k, c); return c;
  }
  /* what rises above the picture: call it in the same transform as the picture, after it (pic = what pic() gave, x y size = where it was drawn) · flip = the picture was drawn mirrored about its middle: the symbol keeps its right way round */
  function over(g, pic, x, y, size, t = 0, flip = false) {
    const T = pic && TOP.get(pic); if (!T) return; const k = size / (T.S || S), up = (T.up || HEAD) * k;
    if (T.head) { g.save(); if (flip) { g.translate(2 * x + size, 0); g.scale(-1, 1) } g.drawImage(T.head, x, y - up, size, up + .5); g.restore() }
    const i = T.sym && file(DIR + 'symbol-' + T.sym.id + '.webp'); if (i && loaded(i)) { const w = (T.sym.id === 'mage' ? 73 : 69) * k, h = w * i.naturalHeight / i.naturalWidth;
      g.save(); g.shadowColor = GLOW[T.sym.id][0]; g.shadowBlur = 7 * k; g.drawImage(i, x + (flip ? (T.S || S) - T.sym.x : T.sym.x) * k - w / 2, y + (T.sym.y + Math.sin(t / 1000 * 1.8) * 2.3) * k - h, w, h); g.restore() }
  }
  /* how far the name bars move up for it, as a share of the drawn height */
  const rise = pic => { const T = pic && TOP.get(pic); return T?.rise != null ? T.rise : T?.head ? .27 : T?.sym ? .21 : 0 };
  /* ---------- the light of a job card: a thin ring with the line's small marks behind the shoulders and a seal on the ground ---------- */
  const TAU = Math.PI * 2, lights = {};
  const poly = (x, p) => { x.beginPath(); for (let i = 0; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.closePath() };
  const MARK = {   /* [how many, over what angle, one mark standing on 0,0] */
    warrior: [5, 1.9, x => poly(x, [0, -25, 3, -19, 2.4, 0, 6, 0, 6, 2.4, -6, 2.4, -6, 0, -2.4, 0, -3, -19])],
    ranger: [9, 2.9, x => { x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-6, -6, -5, -15, 0, -22); x.bezierCurveTo(5, -15, 6, -6, 0, 0); x.closePath() }],
    mage: [7, 2.7, x => poly(x, [...Array(8)].flatMap((_, i) => { const a = i / 8 * TAU - Math.PI / 2, q = i % 2 ? 2.2 : 7.5; return [Math.cos(a) * q, -9 + Math.sin(a) * q * 1.25] }))],
    cleric: [17, 3.6, (x, i) => poly(x, [-2, -1, 0, i % 2 ? -11 : -21, 2, -1])],
    guardian: [5, 2.1, x => { x.beginPath(); x.moveTo(0, -19); x.quadraticCurveTo(4, -16, 8, -16.5); x.quadraticCurveTo(8.5, -5, 0, 0); x.quadraticCurveTo(-8.5, -5, -8, -16.5); x.quadraticCurveTo(-4, -16, 0, -19); x.closePath() }] };
  const moon = (x, R, r, c) => { const X = (c * c + R * R - r * r) / (2 * c), Y = Math.sqrt(R * R - X * X); x.beginPath(); x.arc(0, 0, R, Math.atan2(Y, X), TAU - Math.atan2(Y, X)); x.arc(c, 0, r, Math.atan2(-Y, X - c), Math.atan2(Y, X - c), true); x.closePath() };
  const circle = (x, r, w) => { x.beginPath(); x.arc(0, 0, r, 0, TAU); x.lineWidth = w; x.stroke() };
  const light = (key, N, unit, id, f) => lights[key + id] ||= (() => { const c = canvas(N, N), x = c.getContext('2d'); x.translate(N / 2, N / 2); x.scale(N / unit, N / unit); x.lineJoin = 'round'; [x.shadowColor, x.strokeStyle] = GLOW[id]; x.fillStyle = x.strokeStyle; x.shadowBlur = 9; f(x, N); return c })();
  const crest = id => light('c', 512, 140, id, (x, N) => {
    const paint = (a, w) => { x.globalAlpha = a; x.fill(); x.globalAlpha = 1; x.lineWidth = w; x.stroke() };
    if (id === 'rogue') { x.save(); x.rotate(.62); moon(x, 44, 40.5, 7.5); paint(.6, .8); x.restore() }
    else { const [n, sp, f] = MARK[id]; circle(x, 40, 1.1); if (id === 'mage' || id === 'guardian') circle(x, 37.5, .45);
      for (let i = 0; i < n; i++) if (i !== (n - 1) / 2) { x.save(); x.rotate((i / (n - 1) - .5) * sp); x.translate(0, -42.5); x.scale(.62, .62); f(x, i); paint(.55, .9); x.restore() } }   /* the middle one is left out: the Expert symbol floats there */
    x.setTransform(1, 0, 0, 1, 0, 0); x.shadowBlur = 0; x.globalCompositeOperation = 'destination-out'; const g = x.createLinearGradient(0, N * .5, 0, N * .8); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, N, N) });
  const seal = id => light('s', 512, 220, id, x => { circle(x, 92, 2.4); circle(x, 72, 1.2);
    for (let i = 0; i < 6; i++) { x.save(); x.rotate(i / 6 * TAU); x.translate(0, id === 'rogue' ? -82 : -76); if (id === 'rogue') moon(x, 6.6, 5.4, 3); else { x.scale(.6, .6); MARK[id][2](x, 1) } x.fill(); x.restore() } });
  /* p = feet, size = drawn height of the 384 picture, a = 0..1 */
  function cast(g, id, p, size, t, a) {
    if (!GLOW[id] || a <= 0) return; const T = t / 1000, h = size * .78, R = size * .396, s = h * 1.14; g.save();
    g.globalAlpha *= a; const A = g.globalAlpha; g.save(); g.globalAlpha = A * .75; g.translate(p.x, p.y); g.scale(1, .5); g.rotate(T * .25); g.drawImage(seal(id), -R, -R, R * 2, R * 2); g.restore();
    g.globalAlpha = A * .8; g.drawImage(crest(id), p.x - s / 2, p.y - h * .66 - s / 2 + Math.sin(T * 1.6) * size * .006, s, s); g.restore();
  }
  function aura(g, L, p, size, t, front) {
    if (!L?.aura || L.lines) return; const T = t / 1000, cx = p.x, cy = p.y - size * .32;
    g.save(); g.globalCompositeOperation = L.aura === 'shadow' ? 'source-over' : 'lighter';
    const dot = (x, y, r, col, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill() };
    for (let k = 0; k < 6; k++) { const ph = (T * .5 + k / 6) % 1, ang = k / 6 * 6.283 + T * (L.aura === 'spark' ? 1.4 : .6), inFront = Math.sin(ang) > 0; if (inFront !== front) continue;
      const ox = Math.cos(ang) * size * .26, oy = Math.sin(ang) * size * .08;
      if (L.aura === 'ember') dot(cx + ox * .8, p.y - ph * size * .7, 4.5 * (1 - ph) + 1, '255,140,60', .75 * (1 - ph));
      else if (L.aura === 'leaf') { g.fillStyle = `rgba(120,200,90,${.65 * (1 - ph)})`; g.save(); g.translate(cx + ox, cy + oy - ph * size * .2); g.rotate(ang * 2); g.beginPath(); g.ellipse(0, 0, 4, 1.8, 0, 0, 7); g.fill(); g.restore() }
      else if (L.aura === 'spark') { dot(cx + ox, cy + oy - Math.sin(T * 2 + k) * 6, 5, '190,150,255', .8); }
      else if (L.aura === 'halo' && k === 0 && !front) { dot(cx, p.y - size * .78, size * .2, '255,230,150', .32 + .1 * Math.sin(T * 2)); g.strokeStyle = `rgba(255,236,170,${.55 + .2 * Math.sin(T * 3)})`; g.lineWidth = 2; g.beginPath(); g.ellipse(cx, p.y - size * .86, size * .12, size * .035, 0, 0, 7); g.stroke() }
      else if (L.aura === 'shadow') { g.fillStyle = `rgba(20,16,40,${.35 * (1 - ph)})`; g.beginPath(); g.ellipse(cx + ox, p.y - ph * size * .35, 6 + ph * 6, 3 + ph * 3, 0, 0, 7); g.fill() }
      else if (L.aura === 'shield' && k < 3 && front) { g.strokeStyle = `rgba(150,200,255,${.28 + .18 * Math.sin(T * 2.4 + k)})`; g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy, size * (.3 + k * .03), -2.4, -.7); g.stroke() } }
    g.restore();
  }
  function mine() {
    try { const P = root.Progression, g = root.WorldState?.game(); if (!P || !g) return null; const j = P.jobCombat(g);
      // Keep map auras and walking colours independent of the battle equipment layers.
      return j.look ? { ...j.look, icon: j.icon, col: j.col, standingId: j.lines?.length === 1 ? j.lines[0] : null } : null
    } catch (e) { return null } }
  /* v97.26 · J6: enemy variants from the same picture — every coloured pixel (not greys) turns by `hue` degrees, lightness × `light`
     (fierce night monsters: deep violet and darker · elites: a hot red-gold) · cached per image */
  const tints = new WeakMap();
  function tint(img, V) {
    if (!V || !img || !(img.naturalWidth || img.width)) return img;
    let per = tints.get(img); if (!per) tints.set(img, per = new Map()); const k = V.hue + ',' + V.light + ',' + (V.sat || 1); let c = per.get(k); if (c) return c;
    c = document.createElement('canvas'); c.width = img.naturalWidth || img.width; c.height = img.naturalHeight || img.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0);
    let d; try { d = x.getImageData(0, 0, c.width, c.height) } catch (e) { per.set(k, img); return img }
    const q = d.data, f = (p, q2, t2) => { t2 = (t2 + 1) % 1; return t2 < 1 / 6 ? p + (q2 - p) * 6 * t2 : t2 < .5 ? q2 : t2 < 2 / 3 ? p + (q2 - p) * (2 / 3 - t2) * 6 : p };
    for (let n = 0; n < q.length; n += 4) { if (q[n + 3] < 10) continue; const r = q[n] / 255, g = q[n + 1] / 255, b = q[n + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), dd = mx - mn; let l = (mx + mn) / 2;
      let s = dd < .001 ? 0 : l > .5 ? dd / (2 - mx - mn) : dd / (mx + mn), h = dd < .001 ? 0 : (mx === r ? ((g - b) / dd + (g < b ? 6 : 0)) : mx === g ? (b - r) / dd + 2 : (r - g) / dd + 4) / 6;
      if (s > .12) { h = (h + V.hue / 360 + 1) % 1; s = Math.min(1, s * (V.sat || 1)) } l = Math.max(0, Math.min(1, l * V.light));
      const q2 = l < .5 ? l * (1 + s) : l + s - l * s, p2 = 2 * l - q2; q[n] = f(p2, q2, h + 1 / 3) * 255; q[n + 1] = f(p2, q2, h) * 255; q[n + 2] = f(p2, q2, h - 1 / 3) * 255 }
    x.putImageData(d, 0, 0); per.set(k, c); return c;
  }
  const VARIANT = { fierce: { hue: 220, light: .78, sat: 1.15, name: 'ดุร้าย' }, elite: { hue: -25, light: 1.05, sat: 1.35, name: 'ยอดฝีมือ' } };
  root.JobLook = { pic, ally, sample, footOffset: p => TOP.get(p)?.lift || 0, allyReady: () => !!allyData() && file(ATLAS).complete && file(INSIGNIA).complete, tierOf, preloadAlly, over, rise, busy, preload, cast, aura, mine, tint, VARIANT };
})(typeof window !== 'undefined' ? window : globalThis);
