/* v98.1637 · what each land of the random battle fields has of its own (js/field-r19.js): the face of its cliffs and the things that stand in the way.
   cliff(style, …) lays one cell edge of a drop: strata (layered rock) · slab (sea-worn sandstone) · basalt (hexagonal columns) · bank (earth held by stones and roots).
   thing(kind, …) stands on one blocked cell. Which land uses what is in js/field-r19-scenes.js WILD (`face`, `things`, `big`, `yonder`). 1 unit = 1 town metre. */
export const OWN_MODELS = { rowboat: ['decor-rowboat'], barricade: ['war-barricade'], supplies: ['war-supply-crates'] };
export function makeLands(THREE, PR, KIT, { tone, model, place, land }) {
  const { Geo, rnd, rr, pick, reseed, C, mul } = PR, { put, bar, mixc } = KIT, TAU = Math.PI * 2, { sin, cos, abs, min, max, round } = Math, lerp = (a, b, t) => a + (b - a) * t;
  const wrap = g => { const o = new THREE.Group(); o.add(g.build(PR.mat)); return o };

  /* a six-sided column, one unit high and wide, flat faces with a worn top */
  { const g = new THREE.LatheGeometry([[1, 0], [1, .94], [.84, 1], [0, 1]].map(p => new THREE.Vector2(...p)), 6).toNonIndexed(); g.computeVertexNormals(); KIT.SHAPES.hex = [g, 'rock'] }
  const hex = (x, y, z, r, h, k, id, lean = .03) => put('hex', [x, y, z], [r, h, r], [rr(-lean, lean), rr(-.12, .12), rr(-lean, lean)], tone(k), id);

  /* ---------- the face of a drop ---------- */
  /* e: middle of the edge (ex, ez) · (a, b) points down the drop · (tx, tz) along it · y0 foot · h height · half = half a cell */
  function cliff(style, { warp, ex, ez, a, b, tx, tz, yaw, y0, h, half, id, none }) {
    const at = (m, inset) => { const p = [ex - a * inset + tx * m, ez - b * inset + tz * m]; return warp ? warp(...p) : p };
    if (style === 'basalt') {
      for (const [row, r0, k] of [[.20, .21, 1.02], [.0, .17, .9]]) for (let s = -half + r0 * .6 - row * .5; s < half; s += r0 * 1.78) { const [x, z] = at(s, row), short = row ? rr(.97, 1.06) : rnd() < .3 ? rr(.35, .6) : rr(.80, .97); hex(x, y0 - .12, z, r0 * rr(.95, 1.12), h * short + .12, k, id, .02) }
    } else if (style === 'bank') {
      const EARTH = C('#6d5238'), rows = max(2, round(h / .34)), rh = h / rows;
      for (let r = 0; r < rows; r++) for (let s = -half - rr(0, .12); s < half - .06;) { const w = rr(.20, .40), [x, z] = at(s + w, .16 - .05 * (rows - r) / rows + rr(-.03, .03)), top = r === rows - 1; put(top || rnd() < .55 ? 'block' : 'rock', [x, y0 + (r + .5) * rh - .03, z], [w * 1.12, rh * rr(.56, .66), rr(.22, .28)], [rr(-.06, .06), yaw + rr(-.14, .14), rr(-.07, .07)], !top && rnd() < .45 ? mul(EARTH, rr(.8, 1.15)) : tone(r ? 1 : .86), id); s += w * 1.9 }
      if (h > 1) for (let i = 0; i < 3; i++) { const m = rr(-half * .9, half * .9), d = rr(-.3, .3), [x, z] = at(m, .02), [x1, z1] = at(m + d, -.10), [x2, z2] = at(m + d * 1.6, -.17); bar('log', [x, y0 + h + .01, z], [x1, y0 + h * .55, z1], .04, mul(KIT.WOOD[4], .9), id); bar('log', [x1, y0 + h * .56, z1], [x2, y0 + .02, z2], .03, mul(KIT.WOOD[4], .8), id) }
    } else {   /* strata · slab: flat courses, some drawn back, a broad one on top that marks the edge */
      const slab = style === 'slab', rows = max(2, round(h / (slab ? .32 : .23))), rh = h / rows;
      for (let r = 0; r < rows; r++) { const top = r === rows - 1, back = top ? .11 : (r % 2 ? .20 : .13) + rr(-.02, .03), band = top ? 1.14 : r % 2 ? .84 : 1;
        for (let s = -half - rr(.02, .2); s < half - .04;) { const w = min(slab ? rr(.34, .58) : rr(.26, .52), (half + .16 - s) / 2), [x, z] = at(s + w, back + rr(-.025, .025)); if (w > .06) put(slab ? 'block' : 'brick', [x, y0 + (r + .5) * rh - .015, z], [w * 1.03, rh * rr(.53, .60), rr(.25, .30)], [rr(-.025, .025), yaw + rr(-.05, .05), rr(-.02, .02)], tone(band * (r ? 1 : .88)), id); s += max(.12, w * 2) } }
    }
    for (let i = 0; i < (h > 1 ? 3 : 2); i++) { if (rnd() < .3) continue; const q = rr(.07, .19), [x, z] = at(rr(-half * .9, half * .9), -rr(.05, .24)); style === 'basalt' ? hex(x, y0 - .05, z, q * .8, q * rr(1, 2.2), .9, none, .25) : put('rock', [x, y0 + q * .35, z], [q * 1.25, q * .85, q], [0, rr(0, 3), 0], tone(.9), none) }
  }

  /* ---------- one blocked cell ---------- */
  const rubble = (x, y, z, id, n = 4, r = .55) => { for (let i = 0; i < n; i++) { const a = rr(0, TAU), q = rr(.10, .22); put('rock', [x + cos(a) * r, y + q * .4, z + sin(a) * r], [q * 1.2, q * .85, q], [0, rr(0, TAU), 0], tone(.95), id) } };
  const trunk = (pts, r0, r1, col, n = 9) => [pts, t => lerp(r0, r1, t), col, 5, n, .06];
  const THINGS = {
    /* ash */
    basalt(x, y, z, id) { for (let i = 0; i < 9; i++) { const a = i * 2.4, q = i ? .16 + .045 * i : 0, d = q / .56; hex(x + cos(a) * q, y - .08, z + sin(a) * q, rr(.17, .22), lerp(1.75, .5, d) * rr(.82, 1.12), rr(.88, 1.1), id) } rubble(x, y, z, id, 2, .66) },
    charred(x, y, z, id, s, sp) { const g = new Geo(), K = C('#2e2724'), ash = C('#8d827c'), H = rr(1.25, 1.75), lean = rr(-.22, .22), bark = v => mixc(K, ash, max(0, sin(v * 17) * .22) + (v < .08 ? .3 : 0));
      g.tube(...trunk([[0, -.05, 0], [lean * .15, H * .3, 0], [lean * .5, H * .65, .04], [lean, H, .02]], .25, .13, bark)); for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + rr(-.3, .3); g.tube([[cos(a) * .12, .22, sin(a) * .12], [cos(a) * .32, .08, sin(a) * .32], [cos(a) * .52, -.04, sin(a) * .52]], t => .085 - .05 * t, K, 5, 7) }
      for (let i = 0; i < 3; i++) { const a = rr(0, TAU), h = H * rr(.5, .85), l = rr(.35, .6); g.tube([[lean * h / H, h, 0], [cos(a) * l * .6, h + .16, sin(a) * l * .6], [cos(a) * l, h + rr(.3, .5), sin(a) * l]], t => .065 - .045 * t, K, 5, 7) } for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + .3; g.lathe(lean + cos(a) * .07, H - .05, sin(a) * .07, [[.05, 0], [.04, rr(.10, .2)], [0, rr(.22, .34)]], K, 5) }
      place(wrap(g), x, z, { ...sp, turn: s * TAU }); rubble(x, y, z, id, 2) },
    fissure(x, y, z, id, s, sp) { const turn = s * TAU, g = new Geo(), n = 10, W = t => .34 * sin(min(1, max(0, t)) * Math.PI) + .015, zig = t => .13 * sin(t * 9 + s * 20) + .05 * sin(t * 23);
      g.grid(6, n, (u, v) => { const e = (u - .5) * 2, q = 1 - abs(e); return { p: [(v - .5) * 1.5, .10 + .03 * q, zig(v) + e * W(v)], c: mixc([.80, .10, .01], [1.5, .85, .22], q * q) } }); const m = g.build(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.castShadow = false; const o = new THREE.Group(); o.add(m); place(o, x, z, { ...sp, turn });
      const c = cos(turn), k = sin(turn), P = (p, q) => [x + p * c + q * k, z - p * k + q * c]; for (let i = 0; i < 8; i++) for (const e of [-1, 1]) { const t = (i + .5) / 8, q = rr(.09, .15) + (i % 4 ? 0 : .07), [X, Z] = P((t - .5) * 1.5, zig(t) + e * (W(t) + q * .9)); put('rock', [X, y + q * .5, Z], [q * 1.15, q * rr(.7, 1.1), q], [rr(-.15, .15), rr(0, 3), rr(-.15, .15)], tone(.72), id) } },
    /* stone */
    spire(x, y, z, id) { const H = rr(1.55, 2.05), n = 8, prof = [.50, .43, .36, .31, .29, .30, .40, .36], dx = rr(-.12, .12), dz = rr(-.12, .12), turn = rr(0, 3); for (let i = 0; i < n; i++) { const t = i / (n - 1), r = prof[i] * rr(.95, 1.05); put('block', [x + dx * t, y + (i + .5) * H / n - .04, z + dz * t], [r, H / n * .86, r * rr(.88, 1)], [rr(-.03, .03), turn + rr(-.25, .25), rr(-.03, .03)], tone(i > 5 ? 1.1 : i % 3 === 1 ? .80 : 1), id) } rubble(x, y, z, id, 4, .62) },
    ruin(x, y, z, id, s, sp, link) { const run = link('ruin'); if (s < .4 && !run.length) { place(KIT.column(s, true, '#c9b9a0'), x, z, { ...sp, size: .9 }); for (let i = 0; i < 4; i++) { const a = rr(0, TAU), q = rr(.13, .22); put('block', [x + cos(a) * .62, y + q * .5, z + sin(a) * .62], [q * 1.3, q * .8, q], [rr(-.3, .3), rr(0, 3), rr(-.3, .3)], tone(1.05), id) } return }
      const al = run.length ? !!run[0][0] : s > .7, L = .74, top = [rr(.45, .8), rr(1.1, 1.5), rr(.5, 1)], q = t => t < .5 ? lerp(top[0], top[1], t * 2) : lerp(top[1], top[2], t * 2 - 1), cols = [tone(1.05), tone(1.12), tone(.95)]; KIT.wall(al ? [x - L, z] : [x, z - L], al ? [x + L, z] : [x, z + L], () => y, t => q(t) + .1 * sin(t * 19), .22, cols, id); for (let i = 0; i < 4; i++) { const g = rr(.09, .17), e = rr(-.6, .6), f = (i % 2 ? 1 : -1) * rr(.36, .6); put('block', [x + (al ? e : f), y + g * .5, z + (al ? f : e)], [g * 1.4, g * .8, g], [rr(-.3, .3), rr(0, 3), rr(-.3, .3)], tone(), id) } },
    /* beach */
    searock(x, y, z, id) { const wet = [.30, .275, .245]; for (let i = 0; i < 4; i++) { const a = i * 2.2 + rr(-.3, .3), d = i ? .34 : 0, q = i ? rr(.24, .34) : rr(.42, .5), h = i ? rr(.4, .7) : rr(1.0, 1.35), X = x + cos(a) * d, Z = z + sin(a) * d; put('rock', [X, y + h * .42, Z], [q, h * .58, q * rr(.85, 1.05)], [rr(-.16, .16), rr(0, 3), rr(-.16, .16)], mul(wet, rr(.85, 1.2)), id); put('rock', [X, y + .10, Z], [q * 1.12, .16, q * 1.1], [0, rr(0, 3), 0], mul([.30, .36, .24], rr(.8, 1.1)), id) } },
    drift(x, y, z, id, s, sp) { const g = new Geo(), K = C('#cbbda4'), D = C('#94836a'), grain = (v, u) => mixc(K, D, .5 + .5 * sin(u * 25 + v * 4)); g.tube([[-.86, .16, .10], [-.4, .24, -.02], [.1, .27, .05], [.55, .36, -.04], [.88, .58, .06]], t => .20 - .10 * t, grain, 5, 11, .08);
      for (const [p, q, r, e] of [[-.3, .3, .9, 1], [.2, .36, .7, -1], [.5, .42, .75, 1]]) g.tube([[p, q, 0], [p + .16, q + .20, e * .22], [p + .20, q + r * .55, e * .42]], t => .075 - .05 * t, grain, 5, 8); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; g.tube([[-.78, .17, .08], [-.94, .17 + .18 * sin(a), .08 + .2 * cos(a)], [-1.0, .17 + .36 * sin(a), .08 + .38 * cos(a)]], t => .06 - .04 * t, D, 5, 6) } place(wrap(g), x, z, { ...sp, turn: s * TAU, size: .86 }); rubble(x, y, z, id, 2) },
    wreck(x, y, z, id, s, sp) { const g = new Geo(), K = C('#7d6a55'), D = C('#5a4a3b'), L = .92, keel = t => .10 + .55 * Math.pow(abs(t), 3); g.tube([-1, -.7, -.35, 0, .35, .7, 1].map(t => [t * L, keel(t), 0]), .065, D, 5, 7); g.tube([[L, .6, 0], [L * 1.08, 1.0, 0], [L * 1.06, 1.4, 0]], t => .07 - .02 * t, D, 5, 7);
      for (let i = 0; i < 6; i++) { const t = -.75 + i * .3, w = .50 * (1 - t * t * .75), h = i === 2 ? .45 : rr(.75, 1.05); for (const e of [-1, 1]) if (!(i === 3 && e > 0)) g.tube([[t * L, keel(t), 0], [t * L, keel(t) + .10, e * w * .65], [t * L, keel(t) + .42, e * w], [t * L, keel(t) + h, e * w * 1.02]], u => .045 - .012 * u, mul(K, rr(.8, 1.1)), 5, 6) }
      for (const [e, h, p, q] of [[-1, .34, -.8, .55], [-1, .54, -.8, .1], [1, .32, -.75, .0], [1, .33, .35, .8]]) g.grid(8, 2, (u, v) => { const t = lerp(p, q, u), w = .53 * (1 - t * t * .75); return { p: [t * L, keel(t) + h + v * .15, e * w], c: mul(K, .8 + .3 * v) } }, 5); place(wrap(g), x, z, { ...sp, turn: s * TAU, y: y - .08, size: .92 }).rotation.z = .10; rubble(x, y, z, id, 2, .7) },
    rowboat(x, y, z, id, s, sp) { place(model('decor-rowboat'), x, z, { ...sp, turn: s * TAU, size: .60 }); rubble(x, y, z, id, 2, .66) },
    /* marsh */
    roots(x, y, z, id, s, sp) { const g = new Geo(), K = C('#5d5040'), M = C('#66743c'), H = rr(.95, 1.35), bark = (v, u) => mixc(K, M, v > .3 && v < .8 ? .35 + .35 * sin(u * 6.28) : .1); g.tube([[0, H * .55, 0], [.04, H, .02], [.0, H * 1.35, .06]], t => .22 - .07 * t, bark, 5, 10, .08); g.lathe(0, H * 1.33, .06, [[.15, 0], [.10, .10], [.05, .22], [0, .26]], mul(K, .8), 7);
      for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + rr(-.2, .2), r = rr(.58, .76), b = a + rr(-.35, .35); g.tube([[cos(a) * .08, H * .72, sin(a) * .08], [cos(a) * .26, H * rr(.62, .74), sin(a) * .26], [cos(b) * r * .8, H * .32, sin(b) * r * .8], [cos(b) * r, -.06, sin(b) * r]], t => .10 - .045 * t, bark, 5, 8) } place(wrap(g), x, z, { ...sp, turn: s * TAU }) },
    /* things people left */
    barricade(x, y, z, id, s, sp) { place(model('war-barricade'), x, z, { ...sp, turn: s > .5 ? .3 : 1.87, size: .56 }); rubble(x, y, z, id, 2) },
    supplies(x, y, z, id, s, sp) { place(model('war-supply-crates'), x, z, { ...sp, turn: s * TAU, size: .88 }) },
    crystals(x, y, z, id, s, sp) { const o = KIT.crystals(s, land.crystal || '#8fc4d8'); o.traverse(q => { if (q.isMesh) q.material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .25, emissive: land.crystal || '#5f9fb8', emissiveIntensity: .25, side: THREE.DoubleSide, flatShading: true }) }); place(o, x, z, { ...sp, size: 1.05 }); rubble(x, y, z, id, 4, .5) }
  };
  function thing(kind, x, y, z, id, s, sp, link) { reseed(1 + s * 1e5); THINGS[kind](x, y, z, id, s, sp, link) }

  /* cover in the marsh: reeds with brown heads */
  function reeds(x, y, z, id, s) { reseed(5 + s * 1e5); const g = new Geo(), K = [C('#6f7f3c'), C('#9a9a55')], B = C('#6a4527'); for (let i = 0; i < 46; i++) { const a = rr(0, TAU), r = Math.sqrt(rnd()) * .70, H = rr(.6, 1.15), lx = rr(-.16, .16), lz = rr(-.16, .16), X = cos(a) * r, Z = sin(a) * r; g.tube([[X, -.03, Z], [X + lx * .3, H * .5, Z + lz * .3], [X + lx, H, Z + lz]], t => .034 * (1 - .75 * t), t => mul(mixc(K[0], K[1], t), .7 + .5 * t), 0, 4); if (i % 5 === 0) g.lathe(X + lx, H - .06, Z + lz, [[.012, 0], [.042, .03], [.045, .18], [.012, .22], [.008, .32], [0, .33]], B, 7) } place(wrap(g), x, z, { id, y }) }
  return { cliff, thing, reeds };
}
