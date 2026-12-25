// R20 foliage cells (25 Dec 2026, Arze: "many trees are not at the R20 level yet"): every leaf, needle, petal and lump of snow is a small solid shape,
// lit from the upper left by many lamps with real shadows, and photographed into one cell of the leaf atlas. Run: node tools/buildings/foliage-r20/bake.cjs
// Frame of a cell: x −1…1, y −1 (stem) … 1 (tip), z toward the eye.
export const CELL_ID = { autumn: 2, blossom: 3, 'pine-needles': 4, 'fir-needles': 5, willow: 6, 'snow-needles': 7, maple: 8, birch: 9, apple: 10, reeds: 12, grass: 15, cypress: 13, 'pine-paint': 26, 'fir-paint': 27 };

const TAU = Math.PI * 2, V = (x, y, z) => [x, y, z], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l] };
export function rng(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }

class Mesh {
  constructor(seed) { this.P = []; this.C = []; this.I = []; this.r = rng(seed) }
  u(a, b) { return a + (b - a) * this.r() }
  g() { return Math.sqrt(-2 * Math.log(1 - this.r())) * Math.cos(TAU * this.r()) }
  pick(a) { return a[Math.floor(this.r() * a.length)] }
  vert(p, c) { this.P.push(...p); this.C.push(c[0] / 255, c[1] / 255, c[2] / 255); return this.P.length / 3 - 1 }
  tone(c, k = .1) { const t = this.u(1 - k, 1 + k), w = this.u(-k, k) * .4; return [c[0] * t * (1 + w), c[1] * t, c[2] * t * (1 - w)] }
  /** one leaf: stem at p, growing along d, its face toward n · L long, W wide · shape(t) half width · cup lifts the edges, curl bends the tip down */
  leaf(p, d, n, L, W, c, { shape = t => Math.sin(Math.PI * Math.min(1, t * 1.02) ** .78) ** .9, cup = .25, curl = .35, rib = .78, rows = 7 } = {}) {
    d = norm(d); const s = norm(cross(d, n)); n = norm(cross(s, d)); const base = this.P.length / 3, dark = c.map(v => v * rib), edge = c.map(v => Math.min(255, v * 1.1 + 6));
    for (let i = 0; i <= rows; i++) {
      const t = i / rows, w = Math.max(.015, shape(t)) * W / 2, m = add(add(p, d, L * t), n, -curl * L * t * t);
      for (const [k, col] of [[-1, edge], [-.5, c], [0, dark], [.5, c], [1, edge]]) this.vert(add(add(m, s, k * w), n, cup * w * (Math.abs(k) - .28 * (1 - Math.abs(k)))), col);
    }
    for (let i = 0; i < rows; i++) for (let j = 0; j < 4; j++) { const a = base + i * 5 + j; this.I.push(a, a + 1, a + 6, a, a + 6, a + 5) }
  }
  /** thin round-ish stick from a to b */
  stick(a, b, r0, r1, c0, c1 = c0, sides = 3) {
    const d = norm(add(b, a, -1)), u = norm(cross(d, Math.abs(d[2]) < .9 ? [0, 0, 1] : [1, 0, 0])), v = cross(d, u), base = this.P.length / 3;
    for (const [q, r, c] of [[a, r0, c0], [b, r1, c1]]) for (let i = 0; i < sides; i++) { const t = i / sides * TAU + .5; this.vert(add(add(q, u, Math.cos(t) * r), v, Math.sin(t) * r), c) }
    for (let i = 0; i < sides; i++) { const j = (i + 1) % sides; this.I.push(base + i, base + j, base + sides + j, base + i, base + sides + j, base + sides + i) }
  }
  /** a needle: thick at the foot, round at the end, lighter toward its tip */
  needle(p, d, L, w, c) { const m = add(p, d, L * .55), tip = c.map(v => Math.min(255, v * 1.22 + 8)), foot = c.map(v => v * .72); this.stick(p, m, w * .8, w, foot, c, 4); this.stick(m, add(p, d, L), w, w * .25, c, tip, 4) }
  ball(p, r, c, sq = [1, 1, 1], nu = 12, nv = 8) {
    const base = this.P.length / 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = i / nu * TAU, b = j / nv * Math.PI; this.vert([p[0] + r * sq[0] * Math.sin(b) * Math.cos(a), p[1] + r * sq[1] * Math.cos(b), p[2] + r * sq[2] * Math.sin(b) * Math.sin(a)], c) }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = base + j * (nu + 1) + i; this.I.push(a, a + 1, a + nu + 2, a, a + nu + 2, a + nu + 1) }
  }
}

/** a round spray of leaves made of smaller bunches, as on the painted oak cells: call put(p, out) for every leaf */
function bunches(M, put, { n = 9, per = 46, R = .56, r = .36, cy = .02 } = {}) {
  const B = [[0, cy, .12]]; for (let i = 1; i < n; i++) { const a = i * 2.39996 + M.u(-.25, .25), k = R * M.u(.82, 1.05); B.push([Math.cos(a) * k, cy + Math.sin(a) * k * .96, M.u(-.2, .2)]) }
  for (const [i, b] of B.entries()) { const rr = r * (i ? M.u(.85, 1.12) : 1.25);
    for (let j = 0; j < per; j++) { const o = norm([M.g(), M.g() + .15, Math.abs(M.g()) * .9 + .1]), k = rr * M.u(.62, 1); put(add(b, o, k), o) } }
  for (let i = 0; i < per * 3; i++) { const a = M.u(0, TAU), k = R * 1.05 * Math.sqrt(M.r()); put([Math.cos(a) * k, cy + Math.sin(a) * k, -.32], norm([Math.cos(a) * .6, Math.sin(a) * .6, .7])) }   // a floor of leaves behind, so no holes show the sky through
}
const twigs = (M, c = [86, 62, 42]) => { for (let i = 0; i < 5; i++) M.stick([M.u(-.03, .03), -1, -.3], [M.u(-.5, .5), M.u(-.4, .1), -.35], .022, .012, c) };
function leafy(M, pal, { L = [.2, .28], W = .56, shape, droop = .35, cup, curl, n, per, R, r } = {}) {
  twigs(M);
  bunches(M, (p, o) => { const d = norm([o[0] * .9 + M.u(-.5, .5), o[1] * .7 - droop + M.u(-.45, .45), o[2] * .3 + M.u(-.2, .2)]), l = M.u(...L); M.leaf(add(p, d, -l * .45), d, norm([o[0] * .7 + M.u(-.3, .3), o[1] * .7 + .35 + M.u(-.3, .3), o[2] + .5]), l, l * W * M.u(.9, 1.1), M.tone(M.pick(pal)), { shape, cup, curl }) }, { n, per, R, r });
}
/** flat spray of a conifer seen from above: a middle twig, side twigs, smaller twigs on those, needles all round; every tip hangs a little */
function spray(M, pal, { nl = [.085, .12], w = .011, step = .017, spread = 1.0, side = 8, fan = .74, sub = 3, wide = .86, wood = [92, 64, 44] } = {}) {
  const T = [], arc = (a, d, L, z) => { const pts = []; for (let i = 0; i <= 6; i++) { const t = i / 6; pts.push([a[0] + d[0] * L * t, a[1] + d[1] * L * t, a[2] + z * t - .16 * L * t * t]) } T.push(pts) };
  arc([0, -.98, 0], [0, 1], 1.9, .1);
  for (let i = 0; i < side * 2; i++) { const s = i % 2 ? 1 : -1, t = .04 + (i / (side * 2)) * .9, y = -.98 + 1.9 * t, L = wide * Math.sin(Math.PI * Math.min(1, .2 + t * .8)) ** .75 * M.u(.86, 1.08) * (1 - .25 * t), a = fan * M.u(.85, 1.15), d = [s * Math.cos(a), Math.sin(a)], z = M.u(-.1, .12), o = [0, y, .1 * t];
    arc(o, d, L, z);
    for (let k = 1; k <= sub; k++) for (const q of [1, -1]) { const f = k / (sub + 1), b = Math.atan2(d[1], d[0]) + q * M.u(.55, .8), l = L * .3 * (1 - f * .5); arc([o[0] + d[0] * L * f, o[1] + d[1] * L * f, o[2] + z * f - .16 * L * f * f], [Math.cos(b), Math.sin(b)], l, M.u(-.06, .08)) } }
  for (const pts of T) { let tot = 0; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], d = norm(add(b, a, -1)), l = Math.hypot(...add(b, a, -1)), n = Math.max(1, Math.round(l / step)); M.stick(a, b, .012, .009, wood);
    for (let j = 0; j < n; j++) { const p = add(a, d, l * (j + M.r()) / n), end = i / pts.length;
      for (let q = 0; q < 4; q++) { const t = q / 4 * TAU + M.u(-.5, .5), u = norm(cross(d, [0, 0, 1])), v = cross(u, d), o = add(add([0, 0, 0], u, Math.cos(t) * spread), v, Math.sin(t) * spread * .8), dir = norm(add(o, d, .75 + end * .5)); if (dir[2] < -.45) continue; M.needle(p, dir, M.u(...nl) * (1 - .25 * end), w, M.tone(M.pick(pal), .13)) } } } }
  return T;
}
/** rounded cloud of needle brushes: the crown of a stone pine */
function brushes(M, pal, { n = 34, per = 105, nl = [.2, .34], w = .0105, R = .64 } = {}) {
  twigs(M, [96, 62, 44]);
  for (let i = 0; i < n + 26; i++) { const back = i >= n, k = Math.sqrt((i % n + .5) / n), a = i * 2.39996, o = norm([Math.cos(a) * k, Math.sin(a) * k + .12, back ? .1 : Math.sqrt(1 - k * k * .85) + .12]), c = [Math.cos(a) * k * R * M.u(.92, 1.06), Math.sin(a) * k * R * .95, back ? -.35 : Math.sqrt(1 - k * k * .9) * .42], ax = norm([o[0] * .8, o[1] * .55 + .55, o[2] * .8]);
    M.stick(add(c, ax, -.2), c, .02, .014, [104, 70, 48]);
    for (let j = 0; j < per; j++) { const d = norm(add([M.g(), M.g(), M.g()].map(v => v * .6), ax, .8)); M.needle(add(c, ax, M.u(-.1, .04)), d, M.u(...nl), w, M.tone(M.pick(pal), .13)) } }
}

export const CELLS = {
  autumn: M => leafy(M, [[226, 126, 38], [238, 158, 52], [206, 92, 34], [186, 66, 34], [240, 180, 72], [214, 112, 40]], { W: .6 }),
  birch: M => leafy(M, [[152, 178, 62], [170, 194, 76], [128, 160, 52], [184, 200, 88], [112, 146, 48]], { L: [.15, .21], W: .72, n: 11, per: 62, R: .62, r: .3, shape: t => t < .3 ? Math.sin(t / .3 * Math.PI / 2) : Math.cos((t - .3) / .7 * Math.PI / 2) ** .9 }),
  apple: M => leafy(M, [[92, 128, 48], [108, 144, 56], [78, 112, 46], [124, 156, 66], [68, 100, 44]], { L: [.2, .27], W: .62, cup: .35 }),
  maple: M => { twigs(M); const pal = [[206, 58, 34], [224, 82, 40], [180, 40, 32], [232, 108, 48], [156, 32, 32]];
    bunches(M, (p, o) => { const l = M.u(.17, .23), d0 = norm([o[0] * .8 + M.u(-.5, .5), o[1] * .6 - .4 + M.u(-.4, .4), .1]), n = norm([o[0] * .6 + M.u(-.3, .3), o[1] * .6 + .4 + M.u(-.3, .3), o[2] + .6]), s = norm(cross(d0, n)), c = M.tone(M.pick(pal)), q = add(p, d0, -l * .3);
      for (const [a, k] of [[0, 1], [.72, .88], [-.72, .88], [1.5, .6], [-1.5, .6]]) M.leaf(q, add(d0.map(v => v * Math.cos(a)), s, Math.sin(a)), n, l * k, l * .44 * k, c, { shape: t => t < .45 ? .55 + t : (1 - (t - .45) / .55) * 1.0, cup: .15, curl: .3, rows: 5 }) }, { n: 9, per: 34 }) },
  blossom: M => { twigs(M, [92, 64, 56]); const pal = [[252, 178, 202], [248, 150, 184], [254, 204, 220], [240, 126, 168], [252, 166, 196]];
    bunches(M, (p, o) => { if (M.r() < .1) { const d = norm([o[0] + M.u(-.4, .4), o[1] - .2, .2]); M.leaf(p, d, [0, .3, 1], .17, .08, M.tone([134, 158, 74])); return }
      const r = M.u(.062, .085), n = norm([o[0] * .8 + M.u(-.3, .3), o[1] * .8 + .25 + M.u(-.3, .3), o[2] + .45]), u = norm(cross(n, [.2, 1, .1])), v = cross(n, u), c = M.tone(M.pick(pal), .06), t0 = M.u(0, TAU);
      for (let k = 0; k < 5; k++) { const t = t0 + k * TAU / 5; M.leaf(p, add(u.map(x => x * Math.cos(t)), v, Math.sin(t)), n, r * 1.15, r * 1.2, c, { shape: t => Math.sin(Math.PI * Math.min(.94, t * .72 + .14)) , cup: .5, curl: -.25, rib: .93, rows: 4 }) }
      M.ball(add(p, n, r * .16), r * .24, [240, 190, 84], [1, 1, 1], 6, 4) }, { n: 10, per: 74, r: .34 }) },
  'pine-needles': M => brushes(M, [[92, 132, 62], [108, 150, 70], [78, 116, 58], [126, 164, 80], [66, 102, 54]]),
  'pine-paint': M => spray(M, [[98, 142, 66], [116, 160, 76], [82, 124, 60], [134, 172, 84], [70, 108, 56]], { nl: [.13, .18], w: .0115, step: .021, side: 7, sub: 2, spread: .85 }),
  'fir-paint': M => spray(M, [[70, 122, 78], [84, 138, 86], [56, 104, 72], [100, 152, 94], [48, 90, 64]], { nl: [.075, .1], w: .0125, step: .017 }),
  'fir-needles': M => spray(M, [[52, 92, 66], [62, 106, 72], [44, 80, 60], [72, 116, 78]], { nl: [.075, .1], w: .0125, step: .017 }),
  cypress: M => { for (let i = 0; i < 150; i++) { const back = i < 60, a = M.u(-1, 1), y0 = -1 + M.u(0, 1.15), x0 = a * .74 * (1 - (y0 + 1) * .25), L = M.u(.55, .8), z = back ? -.25 : (1 - a * a) * .3 + M.u(-.05, .1); let p = [x0, y0, z], d = norm([a * .45, 1, .12]); if (y0 + L > .97) continue;   // upright flames of scale leaves
      for (let k = 0; k < 13; k++) { const t = k / 13, c = M.tone(M.pick([[84, 124, 66], [100, 142, 74], [70, 108, 60], [118, 156, 84]]), .1); for (let q = 0; q < 6; q++) { const f = q * 1.05 + k, o = norm([d[0] + Math.cos(f) * .62, d[1], d[2] + Math.sin(f) * .62]); if (o[2] > -.4) M.leaf(p, o, norm([Math.cos(f), -.15, Math.sin(f) + .3]), .13 * (1 - t * .55), .062 * (1 - t * .5), c, { rows: 3, cup: -.4, curl: -.15, rib: .95 }) } p = add(p, d, L / 13); d = norm(add(d, [-a * .035, 0, 0])) } } },
  willow: M => { const N = 27; for (let i = 0; i < N; i++) { const f = (i % 2 ? 1 : -1) * Math.ceil(i / 2) / ((N - 1) / 2), x1 = f * .84 + M.u(-.05, .05), top = .95 - Math.abs(f) * .1, L = M.u(1.3, 1.9) * (1 - .25 * f * f), z0 = (i % 3 - 1) * .16 + .12, at = t => { const q = Math.min(1, t * 3.2), e = 1 - (1 - q) ** 2; return [f * .1 + (x1 - f * .1) * e + M.sway * f * t, top + .03 * q - Math.max(0, L * (t - .06 - .1 * Math.abs(f))), z0 + .1 * Math.sin(t * 3 + i)] }; M.sway = -.1;   // strands spring from one twig, arch outward and hang
      for (let k = 0; k < 16; k++) M.stick(at(k / 16), at((k + 1) / 16), .01, .008, [122, 116, 62]);
      const n = 54; for (let k = 0; k < n; k++) { const t = k / n, p = at(t); if (p[1] < -.93) break; const s = k % 2 ? 1 : -1, l = M.u(.15, .2) * (1 - t * .3); M.leaf(p, norm([s * M.u(.35, .7), -1, M.u(-.1, .4)]), norm([s * M.u(0, .5), .35, 1]), l, l * .28, M.tone(M.pick([[142, 162, 66], [160, 178, 80], [122, 146, 60], [176, 190, 96]])), { cup: .2, curl: .15, rows: 5 }) } } },
  grass: M => { for (let i = 0; i < 150; i++) { const x = M.u(-.92, .92), h = M.u(.7, 1.8) * (1 - .25 * x * x), b = M.u(-.42, .42), z = M.u(-.3, .3), c = M.tone(M.pick([[112, 142, 58], [134, 160, 68], [92, 122, 50], [150, 168, 78], [168, 164, 88]])), w = M.u(.018, .034), at = t => [x + b * t * t, -1 + h * (t - .16 * Math.abs(b) * t * t), z + .1 * t]; const base = M.P.length / 3;   // meadow grass: folded blades that lean and tip over
      for (let k = 0; k <= 8; k++) { const t = k / 8, q = at(t), ww = w * (1 - t ** 1.6 * .94); M.vert([q[0] - ww, q[1], q[2]], c.map(v => v * (.55 + .55 * t))); M.vert([q[0], q[1], q[2] + ww * .8], c.map(v => v * (.68 + .6 * t))); M.vert([q[0] + ww, q[1], q[2]], c.map(v => v * (.55 + .55 * t))) }
      for (let k = 0; k < 8; k++) for (let j = 0; j < 2; j++) { const a = base + k * 3 + j; M.I.push(a, a + 1, a + 4, a, a + 4, a + 3) } } },
  reeds: M => { for (let i = 0; i < 74; i++) { const x = M.u(-.72, .72), h = M.u(1.0, 1.85), b = M.u(-.22, .22), z = M.u(-.2, .2), c = M.tone(M.pick([[142, 148, 70], [164, 162, 86], [118, 134, 62], [182, 172, 104]])), w = M.u(.02, .032), at = t => [x + b * t * t * 1.4, -1 + h * t, z]; let p = at(0); const base = M.P.length / 3;
      for (let k = 0; k <= 9; k++) { const t = k / 9, q = at(t), ww = w * (1 - t * .85); M.vert([q[0] - ww, q[1], q[2]], c.map(v => v * (.7 + .4 * t))); M.vert([q[0], q[1], q[2] + ww * .7], c.map(v => v * (.8 + .45 * t))); M.vert([q[0] + ww, q[1], q[2]], c.map(v => v * (.7 + .4 * t))) }
      for (let k = 0; k < 9; k++) for (let j = 0; j < 2; j++) { const a = base + k * 3 + j; M.I.push(a, a + 1, a + 4, a, a + 4, a + 3) } }
    for (let i = 0; i < 9; i++) { const x = -.6 + i * .15 + M.u(-.05, .05), h = M.u(1.35, 1.8), t = [x + M.u(-.1, .1), -1 + h, .22]; M.stick([x, -1, .15], t, .011, .009, [138, 138, 76]); M.ball(add(t, [0, -.1, 0]), .04, M.tone([122, 78, 48]), [1, 3.1, 1], 10, 10) } },
};
/** heavy snow on a fir spray: soft pads that run into each other along the twigs, needles looking out below */
CELLS['snow-needles'] = M => {
  const T = spray(M, [[58, 98, 74], [68, 112, 80], [48, 84, 66]], { nl: [.08, .105], w: .0125, step: .018 });
  for (const pts of T) { const L = Math.hypot(...add(pts[6], pts[0], -1)); if (L < .2) continue; const n = Math.max(3, Math.round(L / .045));
    for (let k = 0; k < n; k++) { const t = (k + .5) / n * .86 + .04, i = Math.min(5, Math.floor(t * 6)), p = add(pts[i], add(pts[i + 1], pts[i], -1), t * 6 - i), r = Math.min(.088, .036 + L * .07) * M.u(.8, 1.2) * (1 - .45 * t); M.ball([p[0], p[1] + .012, p[2] + .07], r, M.tone([238, 244, 252], .015), [1.25, .95, .8], 10, 7) } }
};
export function build(name) { const M = new Mesh(CELL_ID[name] * 7919 + 25); CELLS[name](M); return M }
