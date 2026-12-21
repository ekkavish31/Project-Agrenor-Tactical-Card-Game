"""Agrenor square fountains · one builder, a recipe per town (20 Dec 2026, user: "ปรับน้ำพุกลางลานให้ดีเท่า 2D ระดับ Hotel V5
และทำหลายแบบ แต่ละเมืองไม่ซ้ำกัน ทั้งตัวน้ำพุ เขตที่ดิน ของตกแต่ง").

  python3 fountains.py <recipe>          → Fountain-<recipe>.glb + .site.json (run in a create-agrenor-building work folder)
  python3 fountains.py list              → recipe names

A recipe chooses, all from the same parts:
  basin    outline (round, octagon, hex, square, quatrefoil, scallop, rect), radius, wall height, stone set, frieze
           (arches = Fernvale's blue mosaic niches and gold shells · fluted · waves · bricks · blocks · plain), rim cap, trims
  posts    pedestals on the rim crowned with an urn of flowers + ivy, a finial, a lantern, a brazier, a buoy or a pennant
  steps    curved steps at the front with scroll cheeks (Fernvale), or none
  tiers    bowls on a column with spouts (lion masks, fish, shells, plain lips) and falling water
  centre   a carved statue (statues.py: maiden, knight, heron, dolphins, bear, vine_maiden, lion, ship) or an architectural
           piece (obelisk, sphere, pinecone, spire, armillary, rotunda, kiosk, jars, jets)
  water    colour set, lily pads, ice at the rim
The ground round the fountain (plaza paving, kerb and ring decor) is chosen per town in js/town3d/fountains.js, which
also says which recipe each town's map uses. Water motion comes from the site.fx markers (fall, ripple) like fountain-a."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from agrenor_parts import *
import agrenor_parts as ap
import landmarks as lm
from landmarks import P, lathe, ring_panel, stream, vface, _hex, _mix, _rgb, _caust, capsule, sphere, urn
from fx_markers import fx as fxm
import numpy as np
import sculpt as sc, statues as st

# ---------------------------------------------------------------- stone sets (base, light, dark, trim, accent tile, metal)
SETS = {
  'marble':    dict(base='ece0c8', light='f6eee0', dark='e2d4b8', trim='d9a63a', tile='3f8fa6', metal='d9a63a', statue='marble'),
  'warmstone': dict(base='c9b294', light='ddc8a8', dark='a8937a', trim='8f7a62', tile='6f8f5a', metal='6a6a6e', statue='limestone'),
  'granite':   dict(base='8d9298', light='a9aeb3', dark='6e737a', trim='5c6068', tile='7a2430', metal='3c3a3e', statue='granite'),
  'slate':     dict(base='b9b4a8', light='d2cdc0', dark='8f8a80', trim='3e5a7a', tile='3d5a86', metal='c9a243', statue='limestone'),
  'white':     dict(base='ece8de', light='f6f3ec', dark='cfc9bb', trim='5c7c99', tile='4e7fa6', metal='c9a243', statue='whitestone'),
  'sandgreen': dict(base='a6a68c', light='c4c4a8', dark='86866e', trim='6e9a8e', tile='4f7f7a', metal='c9a243', statue='sandstone'),
  'brick':     dict(base='c8955a', light='ede3cf', dark='a8763f', trim='edE3cf'.lower(), tile='2f6f9a', metal='c9a243', statue='sandstone'),
  'terracotta':dict(base='a9553a', light='d8b98a', dark='8e8a80', trim='c9a55a', tile='5a2a3e', metal='c9a243', statue='marble'),
  'river':     dict(base='9e9a8e', light='bdb8aa', dark='7e7a70', trim='a9553a', tile='5e7a3a', metal='b08a3a', statue='limestone'),
}
WATER = {
  'clear': ('0f86a2', '1fb0c0', '9af2ea', 'f0fffc'), 'lake': ('1d6f74', '3d9a92', 'a6e3d2', 'effffa'),
  'sea': ('15608e', '2c8fb8', 'a4e2f0', 'f4ffff'), 'cold': ('2a6f8a', '4f9ab0', 'cde9f0', 'ffffff'), 'warm': ('1a7f8a', '3aa6a0', 'b4ecd8', 'fbfff4'),
}
# ---------------------------------------------------------------- outlines: radius as a function of angle
def outline(kind, R, n=None, rot=0.0, hx=None, hy=None):
  if kind == 'round': return lambda a: R
  if kind in ('octagon', 'hex', 'square'):
    n = n or {'octagon': 8, 'hex': 6, 'square': 4}[kind]; k = tau / n
    return lambda a: R * cos(pi / n) / cos(((a - rot) % k) - k / 2)
  if kind == 'quatrefoil': return lambda a: R * (.8 + .2 * abs(cos(2 * (a - rot))) ** .6)
  if kind == 'scallop': n = n or 12; return lambda a: R * (.93 + .07 * abs(cos(n / 2 * (a - rot))) ** .5)
  if kind == 'rect': return lambda a: min(hx / max(abs(cos(a)), 1e-6), hy / max(abs(sin(a)), 1e-6))
  raise ValueError(kind)
def corners(kind, n, rot): return [] if kind not in ('octagon', 'hex', 'square', 'rect') else [rot + i * tau / n for i in range(n)]
def samples(kind, N, n=None, rot=0.0):
  """angles to sample an outline at: polygon corners always included so straight sides stay straight"""
  if kind in ('octagon', 'hex', 'square'):
    n = n or {'octagon': 8, 'hex': 6, 'square': 4}[kind]; per = max(1, N // n)
    return [rot + tau * (i + j / per) / n for i in range(n) for j in range(per)]
  if kind == 'rect': return None
  return [tau * i / N for i in range(N)]
def ring_o(rad, A, o0, o1, z0, z1, c, top=True, inner=True, outer=True):
  """wall between outline offsets o0 < o1, heights z0..z1 (A = sample angles, closed)"""
  Q = lambda o, a, z: P(rad(a) + o, a, z)
  for a, b in zip(A, A[1:] + A[:1]):
    if b < a: b += tau
    if outer: face(c, Q(o1, a, z0), Q(o1, b, z0), Q(o1, b, z1), Q(o1, a, z1))
    if inner: face(c, Q(o0, b, z0), Q(o0, a, z0), Q(o0, a, z1), Q(o0, b, z1))
    if top: face(c, Q(o0, a, z1), Q(o1, a, z1), Q(o1, b, z1), Q(o0, b, z1))
def rect_ring(hx, hy, o0, o1, z0, z1, c, top=True, inner=True):
  for o, sgn in ((o1, 1), (o0, -1)):
    if sgn < 0 and not inner: continue
    pts = [(-hx - o, -hy - o), (hx + o, -hy - o), (hx + o, hy + o), (-hx - o, hy + o)]
    for i in range(4):
      a, b = pts[i - 1], pts[i]
      q = [(a[0], a[1], z0), (b[0], b[1], z0), (b[0], b[1], z1), (a[0], a[1], z1)]
      face(c, *(q if sgn > 0 else q[::-1]))
  if top:
    po = [(-hx - o1, -hy - o1), (hx + o1, -hy - o1), (hx + o1, hy + o1), (-hx - o1, hy + o1)]
    pi_ = [(-hx - o0, -hy - o0), (hx + o0, -hy - o0), (hx + o0, hy + o0), (-hx - o0, hy + o0)]
    for i in range(4): face(c, (*pi_[i - 1], z1), (*po[i - 1], z1), (*po[i], z1), (*pi_[i], z1))
def tangent(rad, a):
  p, q = P(rad(a - .002), a - .002, 0), P(rad(a + .002), a + .002, 0); dx, dy = q[0] - p[0], q[1] - p[1]; l = hypot(dx, dy) or 1
  return dx / l, dy / l
def wall_panel(rad, a, z0, w, h, c, arch=True, lift=.012, rect=None):
  """flat panel on the outer face of the wall at angle a, following the outline's tangent"""
  if rect: x0, y0, tx, ty = rect
  else: x0, y0, _ = P(rad(a), a, 0); tx, ty = tangent(rad, a)
  nx, ny = ty, -tx
  pts = [(-w / 2, z0), (w / 2, z0)]
  if arch:
    hr = w / 2; pts += [(w / 2, z0 + h - hr)] + [(hr * cos(t * pi / 10), z0 + h - hr + hr * sin(t * pi / 10)) for t in range(1, 10)] + [(-w / 2, z0 + h - hr)]
  else: pts += [(w / 2, z0 + h), (-w / 2, z0 + h)]
  face(c, *[(x0 + nx * lift + tx * u, y0 + ny * lift + ty * u, z) for u, z in pts])
  return x0, y0, tx, ty, nx, ny
def obox(x, y, z, w, d, h, ang, c, cut=.03):
  """chamfered box turned by ang (radians) about its centre"""
  ca, sa = cos(ang), sin(ang); T = lambda u, v, zz: (x + u * ca - v * sa, y + u * sa + v * ca, zz)
  a, g = w / 2, d / 2; r = min(cut, w * .2, d * .2)
  ring = lambda dz, b: [T(i, j, z + dz) for i, j in [(-a + r + b, -g + b), (a - r - b, -g + b), (a - b, -g + r + b), (a - b, g - r - b), (a - r - b, g - b), (-a + r + b, g - b), (-a + b, g - r - b), (-a + b, -g + r + b)]]
  rows = [ring(-h / 2, r * .7), ring(-h / 2 + r, 0), ring(h / 2 - r, 0), ring(h / 2, r * .7)]
  for A, B in zip(rows, rows[1:]):
    for i in range(8): face(c, A[i - 1], A[i], B[i], B[i - 1])
  for row in (rows[0][::-1], rows[3]):
    face(c, row[0], row[1], row[4], row[5]); face(c, row[1], row[2], row[3], row[4]); face(c, row[5], row[6], row[7], row[0])
def leaf(x, y, z, ang, L, W, c, tilt=.6, curl=.25):
  """pointed leaf (acanthus / ivy) from (x,y,z) outward along ang, tipped up by tilt, curling back at the tip"""
  ca, sa = cos(ang), sin(ang)
  Q = lambda u, v, h: (x + u * ca - v * sa, y + u * sa + v * ca, z + h)
  pts = [(0, 0, 0), (.35 * L, -.5 * W, .35 * L * tilt), (.75 * L, -.3 * W, .75 * L * tilt - curl * .2 * L), (L, 0, L * tilt - curl * .5 * L), (.75 * L, .3 * W, .75 * L * tilt - curl * .2 * L), (.35 * L, .5 * W, .35 * L * tilt)]
  q = [Q(*p) for p in pts]
  face(c, q[0], q[1], q[2], q[3]); face(c, q[0], q[3], q[4], q[5]); face(c, q[3], q[2], q[1], q[0]); face(c, q[5], q[4], q[3], q[0])
def acanthus(x, y, z, r, n, h, c):
  for i in range(n):
    a = i * tau / n; leaf(x + r * cos(a), y + r * sin(a), z, a, h, h * .55, c, 2.2, .5)
def bloom(x, y, z, w, cols=('fffdf4', 'fffaf0', 'f6f0ff'), heart='f1c428', leafc=None, n=None):
  """mound of leaves with small five-petal flowers (2D: white blossoms with gold hearts)"""
  n = n or int(30 * w)
  for i in range(n):
    u = x + R.uniform(-.5, .5) * w; v = y + R.uniform(-.5, .5) * w; k = z + R.uniform(-.1, .12) * w
    for j in range(3):
      a = i * 2.4 + j * 2.08; r = rr(.07, .14) * (w / .9 + .2); vx, vy = cos(a) * r, sin(a) * r; dz = rr(-1.0, .7) * r
      col = pick(leafc or leaves)
      face(col, (u, v, k), (u + .5 * vx - vy * .4, v + .5 * vy + vx * .4, k + dz * .3), (u + vx * 1.4, v + vy * 1.4, k + dz), (u + .5 * vx + vy * .4, v + .5 * vy - vx * .4, k + dz * .3))
    if i % 3 == 0:
      col = pick(cols); a0 = R.uniform(0, tau); fz = k + .09
      for j in range(5):
        a = a0 + j * tau / 5
        face(col, (u, v, fz), (u + .045 * cos(a - .5), v + .045 * sin(a - .5), fz + .01), (u + .07 * cos(a), v + .07 * sin(a), fz + .02), (u + .045 * cos(a + .5), v + .045 * sin(a + .5), fz + .01))
      gem(u, v, fz + .02, .018, heart)
def ivy(x, y, z, ang, L, spread=.25):
  """trailing ivy hanging down from (x,y,z) on the outward side ang: a few strands of small leaves"""
  for s in range(3):
    off = (s - 1) * spread; px, py = x + cos(ang) * .05 - sin(ang) * off, y + sin(ang) * .05 + cos(ang) * off
    n = int(L / .07)
    for i in range(n):
      t = i / n; zz = z - L * t; wob = .04 * sin(i * 1.3 + s)
      qx, qy = px + cos(ang) * (.04 + .05 * sin(t * 3)) - sin(ang) * wob, py + sin(ang) * (.04 + .05 * sin(t * 3)) + cos(ang) * wob
      leaf(qx, qy, zz, ang + (i % 2 - .5) * 1.6, .09, .07, pick(leaves), -.6, .1)
def blossom_urn(x, y, z, s, S, flowers=True):
  """urn on a pedestal top: Fernvale's planters (white flowers, ivy over the rim, gold finial)"""
  lathe([(0, z), (.18 * s, z), (.22 * s, z + .08 * s), (.12 * s, z + .18 * s), (.16 * s, z + .26 * s), (.36 * s, z + .4 * s), (.42 * s, z + .52 * s), (.36 * s, z + .56 * s), (0, z + .56 * s)], S['light'], x, y, 20)
  cyl(x, y, z + .27 * s, .17 * s, .04, S['trim'], 12); ring_o(outline('round', .42 * s), samples('round', 24), -.04, .01, z + .52 * s, z + .57 * s, S['trim'])
  cyl(x, y, z + .53 * s, .38 * s, .04, '4a3424', 16)
  for i in range(10): a = i * tau / 10; leaf(x + .3 * s * cos(a), y + .3 * s * sin(a), z + .34 * s, a, .12 * s, .07 * s, S['trim'], 1.5, .3)
  if flowers:
    bloom(x, y, z + .66 * s, .85 * s, n=40); bloom(x, y, z + .78 * s, .5 * s, n=16)
    for i in range(4):
      a = i * tau / 4 + .4; ivy(x + .4 * s * cos(a), y + .4 * s * sin(a), z + .5 * s, a, .55 + .2 * (i % 2), .07)
def finial(x, y, z, kind, S, s=1.0):
  m = S['metal']
  if kind == 'flame':
    cyl(x, y, z + .05 * s, .1 * s, .1 * s, m, 10); sphere(x, y, z + .2 * s, .09 * s, m, 10)
    for i in range(5): a = i * tau / 5; leaf(x, y, z + .22 * s, a, .16 * s, .1 * s, m, 2.6, .2)
    cyl(x, y, z + .42 * s, .03 * s, .16 * s, m, 6, .2)
  elif kind == 'ball': cyl(x, y, z + .06 * s, .14 * s, .12 * s, S['light'], 14); sphere(x, y, z + .3 * s, .17 * s, S['light'], 14)
  elif kind == 'pine':
    cyl(x, y, z + .05 * s, .12 * s, .1 * s, S['light'], 12)
    for i in range(7):
      zz = z + .14 * s + i * .06 * s; rr_ = .14 * s * sin(pi * (i + 1) / 8.5)
      for j in range(8): a = j * tau / 8 + i * .4; leaf(x, y, zz, a, rr_ + .02, .06 * s, S['light'], -.4, 0)
    sphere(x, y, z + .56 * s, .04 * s, S['light'], 8)
  elif kind == 'lantern': lamp(x, y, z + .55 * s); cyl(x, y, z + .1 * s, .05 * s, .2 * s, ap.iron, 8)
  elif kind == 'brazier':
    lathe([(0, z), (.1 * s, z), (.06 * s, z + .2 * s), (.22 * s, z + .4 * s), (.26 * s, z + .46 * s), (0, z + .46 * s)], ap.iron, x, y, 12)
    for i in range(6): a = i * tau / 6; gem(x + .14 * s * cos(a), y + .14 * s * sin(a), z + .5 * s, .07 * s, 'f08a2a')
    fxm('fire', x, y, z + .55 * s, r=.35 * s); ap.lamps.append(ap.pt(x, y, z + .6 * s))
  elif kind == 'buoy':
    sphere(x, y, z + .2 * s, .2 * s, 'c9473a', 14); cyl(x, y, z + .2 * s, .205 * s, .08 * s, 'f2eee4', 14); torus_ring(x, y, z + .42 * s, .08 * s, S['metal'])
  elif kind == 'pennant':
    cyl(x, y, z + .9 * s, .025 * s, 1.8 * s, ap.wood, 6); sphere(x, y, z + 1.82 * s, .045 * s, S['metal'], 8)
    col = pick(['b23a2a', 'd9822b', '7fa6c2']); face(col, (x, y, z + 1.75 * s), (x + .55 * s, y, z + 1.62 * s), (x, y, z + 1.48 * s)); face(col, (x, y, z + 1.48 * s), (x + .55 * s, y, z + 1.62 * s), (x, y, z + 1.75 * s))
  elif kind == 'snowcap': sphere(x, y, z + .05 * s, .3 * s, 'f2f6f8', 10, .35)
def torus_ring(x, y, z, r, c, t=.02, n=12):
  for i in range(n):
    a, b = i * tau / n, (i + 1) * tau / n
    for j in range(6):
      u, v = j * tau / 6, (j + 1) * tau / 6
      Q = lambda A, U: (x + (r + t * cos(U)) * cos(A), y + (r + t * cos(U)) * sin(A), z + t * sin(U))
      face(c, Q(a, u), Q(b, u), Q(b, v), Q(a, v))
def water_o(rad, inset, r0, z, hits=(), W='clear', cell=.07, lilies=0):
  """water surface inside an outline (rad(a) − inset), from r0 (a pedestal) out; colours as landmarks.water_surface"""
  D, M, L, F = (_rgb(c) for c in WATER[W]); na = max(48, round(tau * rad(0) / cell)); nr = max(3, round((rad(0) - inset - r0) / cell))
  A_ = [tau * k / na for k in range(na + 1)]
  def col(r, a, e):
    x, y = r * cos(a), r * sin(a); c = _mix(M, D, max(0, e - .55) / .45)
    if r0 > 0: c = _mix(c, D, max(0, .2 - e) / .2 * .6)
    t = _caust(x, y) * .62 + max(0, sin(1.3 * x - .9 * y)) ** 2 * .1
    for hx, hy in hits:
      d = hypot(x - hx, y - hy)
      if d < 1.6: t = max(t, (.5 + .5 * cos(d * 9.0)) * (1 - d / 1.6) ** 1.5 * .75)
      if d < .32: t = max(t, 1 - d / .32)
    return _hex(_mix(c, L if t < .7 else F, min(1, t)))
  G = []
  for k in range(nr + 1):
    e = k / nr; row = []
    for a in A_: r = r0 + (rad(a) - inset - r0) * e; row.append(((r * cos(a), r * sin(a), z), col(r, a, e)))
    G.append(row)
  for k in range(nr):
    for m in range(na):
      q = [G[k][m], G[k][m + 1], G[k + 1][m + 1], G[k + 1][m]]
      if r0 < 1e-4 and k == 0: vface([q[0][0], q[3][0], q[2][0]], [q[0][1], q[3][1], q[2][1]])
      else: vface([p[0] for p in q[::-1]], [p[1] for p in q[::-1]])
  for i in range(lilies):
    a = R.uniform(0, tau); r = R.uniform(r0 + .4, rad(a) - inset - .3); x, y = r * cos(a), r * sin(a); s = R.uniform(.16, .26); g = R.uniform(0, tau)
    pts = [(x + s * cos(g + j * tau / 10), y + s * sin(g + j * tau / 10), z + .012) for j in range(10) if j]
    face(pick(['4f7a2a', '5f8a30', '6b9a3a']), (x, y, z + .012), *pts)
    if i % 3 == 0: bloom(x, y, z + .02, .14, ('f6c6d8', 'fffaf4'), 'f1c428', n=3)
def sculpt_piece(fn, x, y, z, scale, turn, S, cell=.014):
  Sx, lo, hi, ex = fn()
  paint = {'marble': sc.PAINT[S['statue']]} if S['statue'] != 'marble' else None
  Sx.mesh(cell=cell, at=(x, y, z), scale=scale, turn=turn, paint=paint, lo=lo, hi=hi)
  out = {}
  if 'lip' in ex:
    t = radians(turn); ca, sa = cos(t), sin(t); lx, ly, lz = ex['lip']; dx, dy, dz = ex['dir']
    out['lip'] = (x + (lx * ca - ly * sa) * scale, y + (lx * sa + ly * ca) * scale, z + lz * scale); out['dir'] = (dx * ca - dy * sa, dx * sa + dy * ca, dz)
  return out
# ---------------------------------------------------------------- centre pieces (stand on the top of the inner pedestal at height z)
def tier(z, Rb, S, lobes=0, spout='lion', ns=4, depth=.55, rim=.12, W='clear', low=None, stem=.5, deco=True):
  """one bowl: foot, bowl body (lobed if lobes), rim, water inside, spouts round the rim; returns (top z, hits list)"""
  rad = outline('scallop', Rb, lobes) if lobes else outline('round', Rb)
  A = samples('round', 72)
  lathe([(stem, z), (stem * 1.7, z + .08), (Rb * .62, z + depth * .45), (Rb * .9, z + depth * .85)], S['light'], 0, 0, 48)
  if deco:
    for i in range(16): a = i * tau / 16; capsule(P(Rb * .45, a, z + .12), P(Rb * .86, a, z + depth * .78), .04, .06, S['base'])
  ring_o(rad, A, -rim, 0, z + depth * .78, z + depth, S['base'])
  ring_o(rad, A, -.01, .03, z + depth * .78, z + depth * .84, S['trim'], top=True, inner=False)
  wz = z + depth - .1; hits = []
  for i in range(ns):
    a = i * tau / ns + tau / (2 * ns); x, y, _ = P(rad(a) + .02, a, 0); lip = (x + .12 * cos(a), y + .12 * sin(a), z + depth - .12)
    if spout == 'lion': sculpt_piece(st.lion_head, x, y, z + depth - .06, .9, degrees(a) + 90, S, .009)
    elif spout == 'fish': sculpt_piece(st.fish_head, x, y, z + depth - .06, 1.0, degrees(a) + 90, S, .009)
    elif spout == 'shell':
      for j in range(7):
        t0, t1 = pi * (j + .1) / 7, pi * (j + .9) / 7; rf = .2
        tx, ty = -sin(a), cos(a)
        face(S['trim'], (x + .02 * cos(a), y + .02 * sin(a), z + depth - .2), (x + tx * rf * cos(t1) + .03 * cos(a), y + ty * rf * cos(t1) + .03 * sin(a), z + depth - .2 + rf * sin(t1)), (x + tx * rf * cos(t0) + .03 * cos(a), y + ty * rf * cos(t0) + .03 * sin(a), z + depth - .2 + rf * sin(t0)))
    else: cyl(x, y, z + depth - .1, .05, .1, S['trim'], 8)
    hits.append(stream(lip[0], lip[1], lip[2], .5 * cos(a), .5 * sin(a), low if low is not None else z - .5, .26, strands=6))
  water_o(rad, rim, 0, wz, (), W, .06)
  fxm('ripple', 0, 0, wz, r0=.05, r1=Rb - rim)
  return z + depth, hits, wz
def column_body(z0, h, r, S, flutes=12, base=True):
  if base: cyl(0, 0, z0 + .08, r * 1.6, .16, S['dark'], 20); cyl(0, 0, z0 + .22, r * 1.3, .12, S['light'], 20)
  cyl(0, 0, z0 + h / 2, r, h, S['light'], 20, .9)
  for i in range(flutes): a = i * tau / flutes; obox(r * .96 * cos(a), r * .96 * sin(a), z0 + h / 2, .035, .035, h - .4, a, S['base'], .01)
  cyl(0, 0, z0 + h - .05, r * 1.35, .12, S['light'], 20)
def centre(kind, z, S, rc, W):
  """the centre piece on the pedestal top at height z. rc = recipe. Returns list of water landing points for the ripple."""
  hits = []
  if kind in ('maiden', 'knight', 'heron', 'dolphins', 'bear', 'vine_maiden', 'lion', 'ship'):
    pr = rc.get('plinth', .6)
    cyl(0, 0, z + .14, pr, .28, S['light'], 28); cyl(0, 0, z + .3, pr + .03, .05, S['trim'], 28)
    out = sculpt_piece(getattr(st, kind), 0, 0, z + .32, rc.get('scale', 1.5), rc.get('turn', 45), S)
    if 'lip' in out:
      (lx, ly, lz), d = out['lip'], out['dir']
      if kind == 'dolphins': hits += jets(lx, ly, lz, 4, rc.get('wz', .6), up=1.2)
      else: hits.append(stream(lx, ly, lz, d[0] * .9, d[1] * .9, rc.get('wz_up', rc.get('wz', .6)), .22, vz=d[2] * .9, strands=6))
  elif kind == 'obelisk':
    h = rc.get('h', 3.4); obox(0, 0, z + .3, 1.1, 1.1, .6, 0, S['light'])
    for k in range(4):
      a = k * pi / 2; obox(.56 * cos(a), .56 * sin(a), z + .3, .02 if k % 2 == 0 else .7, .7 if k % 2 == 0 else .02, .4, 0, S['tile'], .005)
    lathe([(.42, z + .6), (.3, z + .6 + h), (0, z + .9 + h)], S['base'], 0, 0, 4)
    for k in range(4): a = k * pi / 2 + pi / 4; sculpt_piece(st.fish_head, .6 * cos(a), .6 * sin(a), z + .35, 1.0, degrees(a) + 90, S, .009); hits.append(stream(.75 * cos(a), .75 * sin(a), z + .3, .6 * cos(a), .6 * sin(a), rc.get('wz', .6), .2, strands=5))
    if rc.get('anchor'):
      for k in (0, 2): a = k * pi / 2; x, y = .37 * cos(a), .37 * sin(a); obox(x, y, z + 1.8, .08, .08, .9, a, S['metal']); obox(x, y, z + 2.2, .06, .4, .06, a, S['metal'])
  elif kind == 'sphere':
    column_body(z, 1.0, .28, S); sphere(0, 0, z + 1.4, .4, rc.get('ball', S['dark']), 20)
    for i in range(10): a = i * tau / 10; hits.append(stream(.42 * cos(a), .42 * sin(a), z + 1.38, .25 * cos(a), .25 * sin(a), rc.get('wz', .6), .14, strands=3))
  elif kind == 'pinecone':
    finial(0, 0, z, 'pine', S, 2.2)
  elif kind == 'spire':
    h = rc.get('h', 3.0); obox(0, 0, z + .4, 1.2, 1.2, .8, pi / 4, S['light'])
    for k in range(4): a = k * pi / 2; sculpt_piece(st.lion_head, .62 * cos(a), .62 * sin(a), z + .45, .95, degrees(a) + 90, S, .009); hits.append(stream(.78 * cos(a), .78 * sin(a), z + .35, .6 * cos(a), .6 * sin(a), rc.get('wz', .6), .2, strands=5))
    lathe([(.5, z + .8), (.42, z + .8 + h * .55), (.55, z + .8 + h * .6), (0, z + .8 + h)], S['base'], 0, 0, 8)
    for k in range(4): a = k * pi / 2 + pi / 8; obox(.38 * cos(a), .38 * sin(a), z + .8 + h * .35, .12, .03, .7, a + pi / 2, S['tile'], .01)
    if rc.get('bell'):
      for k in range(4): a = k * pi / 2; obox(.45 * cos(a), .45 * sin(a), z + .8 + h * .7, .1, .1, .6, a, S['light'])
      lathe([(0, z + .8 + h * .62), (.2, z + .8 + h * .62), (.15, z + .8 + h * .72), (.06, z + .8 + h * .8)], S['metal'], 0, 0, 14)
    gem(0, 0, z + .82 + h, .16, S['metal'])
  elif kind == 'armillary':
    column_body(z, 1.2, .26, S)
    A = sc.Sculpt(); c = (0, 0, 0)
    A.add(sc.torus(c, .6, .03), 'brass', 0); A.add(sc.torus(c, .6, .03, axis='x'), 'brass', 0); A.add(sc.torus(c, .6, .03, axis='y'), 'brass', 0)
    A.add(sc.frame(sc.torus((0, 0, 0), .62, .025), (0, 0, 0), (.3, 0, 1)), 'brass', 0); A.add(sc.sph(c, .14), 'brass', .02)
    A.add(sc.cap((0, 0, -.72), (0, 0, .72), .02), 'iron', 0)
    A.mesh(cell=.012, at=(0, 0, z + 1.95), scale=1.0, turn=20, lo=(-.68, -.68, -.76), hi=(.68, .68, .76))
    for i in range(8): a = i * tau / 8; hits.append(stream(.36 * cos(a), .36 * sin(a), z + 1.2, .35 * cos(a), .35 * sin(a), rc.get('wz', .6), .14, strands=3))
  elif kind in ('rotunda', 'kiosk'):
    n = rc.get('cols', 6); Rr = rc.get('rr', 1.5); hh = rc.get('ch', 2.4)
    for i in range(n):
      a = i * tau / n + tau / (2 * n); x, y = Rr * cos(a), Rr * sin(a)
      if kind == 'rotunda': cyl(x, y, z + .1, .2, .2, S['dark'], 12); cyl(x, y, z + .2 + hh / 2, .13, hh, S['light'], 14, .9); cyl(x, y, z + .25 + hh, .2, .12, S['trim'], 12)
      else: obox(x, y, z + hh / 2 + .1, .34, .34, hh, a, S['base']); obox(x, y, z + hh + .15, .44, .44, .14, a, S['light'])
    zt = z + .3 + hh
    ring_o(outline('round', Rr + .3), samples('round', 64), -.6, 0, zt, zt + .25, S['light'])
    ring_o(outline('round', Rr + .3), samples('round', 64), 0, .03, zt + .02, zt + .08, S['trim'], inner=False)
    dome_c = rc.get('dome', S['tile'])
    lathe([(Rr + .32, zt + .25)] + [((Rr + .25) * cos(t * pi / 16), zt + .25 + (Rr * .75) * sin(t * pi / 16)) for t in range(1, 9)], dome_c, 0, 0, 32)
    gem(0, 0, zt + .3 + Rr * .75, .2, S['metal']); cyl(0, 0, zt + .5 + Rr * .75, .04, .5, S['metal'], 6)
    # basin of the centre: a small bowl with a low jet
    tz, h2, wz2 = tier(z, .9, S, 8, 'plain', 4, .5, .1, W, rc.get('wz', .6), .3, False); hits += h2
  elif kind == 'jars':
    obox(0, 0, z + .3, 1.6, 1.6, .6, pi / 4, S['light'])
    for i in range(6):
      a = i * tau / 6; x, y = .55 * cos(a), .55 * sin(a); d = (cos(a) * .7, sin(a) * .7, -.4)
      Sx = sc.Sculpt(); Sx.add(sc.ell((0, 0, .32), (.24, .24, .3)), 'terracotta', .04); Sx.add(sc.cyl((0, 0, .55), .1, .16), 'terracotta', .03); Sx.add(sc.torus((0, 0, .71), .12, .03), 'terracotta', 0)
      for k in (-1, 1): Sx.add(sc.torus((k * .2, 0, .5), .07, .022, axis='y'), 'terracotta', .01)
      Sx.mesh(cell=.016, at=(x, y, z + .6), scale=1.0, lo=(-.32, -.3, -.02), hi=(.32, .3, .76))
      lip = (x + .12 * cos(a), y + .12 * sin(a), z + 1.32)
      hits.append(stream(lip[0], lip[1], lip[2], .9 * cos(a), .9 * sin(a), rc.get('wz', .6), .18, strands=4))
    cyl(0, 0, z + 1.1, .2, 1.0, S['light'], 16); sphere(0, 0, z + 1.75, .28, rc.get('ball', 'c9a243'), 16)
  elif kind == 'jets':
    pr = rc.get('plinth', .9); cyl(0, 0, z + .1, pr, .2, S['light'], 32)
    hits += jets(0, 0, z + .2, rc.get('n', 8), rc.get('wz', .6), r=pr * .7, up=rc.get('up', 1.6))
    star_c = rc.get('star')
    if star_c:
      for i in range(8): a = i * tau / 8; L = pr * (.9 if i % 2 else .55); face(star_c, (0, 0, z + .21), (L * cos(a - .2), L * sin(a - .2), z + .21), (L * 1.05 * cos(a), L * 1.05 * sin(a), z + .21)); face(star_c, (0, 0, z + .21), (L * 1.05 * cos(a), L * 1.05 * sin(a), z + .21), (L * cos(a + .2), L * sin(a + .2), z + .21))
  return hits
def jets(x, y, z, n, wz, r=.0, up=1.4):
  """upward jets: water thrown up then falling outward (used round a plinth or from a statue top)"""
  hits = []
  for i in range(n):
    a = i * tau / n + .2
    hits.append(stream(x + r * cos(a), y + r * sin(a), z, .55 * cos(a), .55 * sin(a), wz, .12, vz=up * 2.2, g=4.0, strands=3))
  return hits
# ---------------------------------------------------------------- the fountain
def build(rc):
  R.seed(rc.get('seed', 1)); ap.rand.seed(rc.get('seed', 1)); axis()
  S = SETS[rc.get('set', 'marble')]; W = rc.get('water', 'clear')
  shape = rc.get('shape', 'round'); RO = rc.get('r', 4.2); rot = rc.get('rot', 0.0)
  rad = outline(shape, RO, rc.get('n'), rot, rc.get('hx'), rc.get('hy'))
  A = samples(shape, rc.get('N', 96), rc.get('n'), rot) if shape != 'rect' else None
  HR = rc.get('wall', .95); WL = rc.get('wl', .62); T = rc.get('thick', .5); frieze = rc.get('frieze', 'arches')
  rect = shape == 'rect'; hx, hy = rc.get('hx', 3), rc.get('hy', 2)
  # basin: plinth, wall, cap, trims
  if rect:
    rect_ring(hx, hy, -T, .25, 0, .18, S['dark']); face(S['dark'], (-hx, -hy, .18), (hx, -hy, .18), (hx, hy, .18), (-hx, hy, .18))
    rect_ring(hx - T, hy - T, 0, T, .18, HR, S['base'], top=False); rect_ring(hx - T - .08, hy - T - .08, 0, T + .18, HR, HR + .14, S['light'])
  else:
    ring_o(rad, A, -RO + .01, .25, 0, .18, S['dark'])
    ring_o(rad, A, -T, 0, .18, HR, S['base'], top=False)
    ring_o(rad, A, -T - .08, .1, HR, HR + .14, S['light'])
    ring_o(rad, A, .08, .11, HR - .05, HR + .02, S['trim'], top=True, inner=False)
    ring_o(rad, A, .02, .05, .3, .36, S['trim'])
  if rc.get('snow'):
    for a in (A or []):
      if R.random() < .55: sphere(*P(rad(a) - T / 2 + .1, a, HR + .16)[:2], HR + .12, rr(.18, .32), 'f2f6f8', 8, .3)
  # frieze on the outer wall
  steps_a = -pi / 2; gap = .58 if rc.get('steps') else -1
  fa = [tau * i / rc.get('panels', 28) + rot for i in range(rc.get('panels', 28))]
  if rect: fa = []
  for a in fa:
    if abs(((a - steps_a + pi) % tau) - pi) < gap + .1: continue
    if frieze == 'arches':
      wall_panel(rad, a, .4, .56, .48, S['trim']); wall_panel(rad, a, .43, .48, .42, S['tile'], lift=.02)
      x0, y0, tx, ty, nx, ny = wall_panel(rad, a, .44, .24, .03, S['trim'], False, .03)
      for j in range(7):
        t0, t1 = pi * (j + .12) / 7, pi * (j + .88) / 7; rf = .2; z0 = .47; L = .035
        face(S['trim'], (x0 + nx * L, y0 + ny * L, z0), (x0 + nx * L + tx * rf * cos(t1), y0 + ny * L + ty * rf * cos(t1), z0 + rf * sin(t1)), (x0 + nx * L + tx * rf * cos(t0), y0 + ny * L + ty * rf * cos(t0), z0 + rf * sin(t0)))
    elif frieze == 'fluted': wall_panel(rad, a, .3, .12, HR - .45, S['dark'], False)
    elif frieze == 'waves':
      x0, y0, tx, ty, nx, ny = wall_panel(rad, a, .38, .7, .04, S['trim'], False)
      for j in range(6): u = -.3 + j * .12; face(S['tile'], *[(x0 + nx * .02 + tx * (u + .05 * cos(t * pi / 6)), y0 + ny * .02 + ty * (u + .05 * cos(t * pi / 6)), .48 + .05 * sin(t * pi / 6)) for t in range(7)])
    elif frieze == 'bricks':
      for row in range(int((HR - .3) / .14)):
        wall_panel(rad, a + (row % 2) * pi / len(fa), .25 + row * .14, .3, .1, pick([S['base'], S['dark'], S['light']]), False)
    elif frieze == 'blocks':
      for row in range(2): wall_panel(rad, a + row * pi / len(fa), .26 + row * .34, .62, .3, pick([S['base'], S['dark'], S['light']]), False, .02)
    elif frieze == 'tiles': wall_panel(rad, a, .36, .34, .34, pick([S['tile'], S['trim'], 'd9822b']), False); wall_panel(rad, a, .44, .16, .16, S['light'], False, .02)
  if rect and frieze == 'arches':
    for sx in range(-int(hx), int(hx) + 1):
      for sy, ny in ((-hy - .01, -1), (hy + .01, 1)):
        face(S['tile'], *[(sx + .25 * cos(t * pi / 8), sy, .4 + .3 + .25 * sin(t * pi / 8)) for t in range(9)][:: (1 if ny > 0 else -1)])
  # posts on the rim
  for k, deg in enumerate(rc.get('posts', [])):
    if rect: x, y = deg; a = atan2(y, x)
    else: a = radians(deg) + rot; x, y, _ = P(rad(a) + .05, a, 0)
    pw = rc.get('post_w', .85); ph = rc.get('post_h', 1.4); ang = a
    obox(x, y, .12, pw + .15, pw + .15, .24, ang, S['dark']); obox(x, y, .7, pw, pw, ph, ang, S['base']); obox(x, y, ph + .03, pw + .15, pw + .15, .1, ang, S['light'])
    for f in (1, -1):
      nx, ny = cos(ang + (0 if f > 0 else pi / 2)), sin(ang + (0 if f > 0 else pi / 2))
      tx, ty = -ny, nx; cx_, cy_ = x + nx * (pw / 2 + .012), y + ny * (pw / 2 + .012); w2 = pw * .3; h0, h1 = .45, ph - .15
      face(S['trim'], (cx_ - tx * w2, cy_ - ty * w2, h0), (cx_ + tx * w2, cy_ + ty * w2, h0), (cx_ + tx * w2, cy_ + ty * w2, h1), (cx_ - tx * w2, cy_ - ty * w2, h1))
      face(S['tile'], (cx_ + nx * .01 - tx * w2 * .8, cy_ + ny * .01 - ty * w2 * .8, h0 + .05), (cx_ + nx * .01 + tx * w2 * .8, cy_ + ny * .01 + ty * w2 * .8, h0 + .05), (cx_ + nx * .01 + tx * w2 * .8, cy_ + ny * .01 + ty * w2 * .8, h1 - .05), (cx_ - tx * w2 * .8 + nx * .01, cy_ - ty * w2 * .8 + ny * .01, h1 - .05))
      if rc.get('post_leaf', True): gem(cx_ + nx * .03, cy_ + ny * .03, (h0 + h1) / 2, .1, S['metal'])
    top = rc.get('post_top', 'urn')
    if top == 'urn':
      blossom_urn(x, y, ph + .08, 1.15, S); finial(x, y, ph + .08 + .56 * 1.15 + .18, 'flame', S, .8)
    else: finial(x, y, ph + .08, top, S, rc.get('top_s', 1.0))
    place('post', x, y, pw + .15, pw + .15)
  # steps at the front with scroll cheeks
  if rc.get('steps'):
    sa, sw = steps_a, .42
    for i in range(3):
      hh = HR + .14 - (i + 1) * .3; r0 = rad(sa) + .12 + i * .42
      lm.ringwall(r0 - .3, r0 + .42, 0, hh, S['light'] if i % 2 else S['base'], a0=sa - sw - .04 * i, a1=sa + sw + .04 * i, n=96)
      lm.ringwall(r0 + .4, r0 + .43, hh - .06, hh - .02, S['trim'], a0=sa - sw - .04 * i, a1=sa + sw + .04 * i, n=96, top=False, inner=False)
      place('step', 0, -(r0 + .2), 2 * (r0 + .2) * sin(sw), .42, hh)
    for k in (-1, 1):
      a = sa + k * (sw + .12); x, y, _ = P(rad(sa) + .75, a, 0)
      obox(x, y, .5, .34, 1.1, 1.0, 0, S['base']); lm.disc_x(x + k * .18, y - .28, .72, .24, S['trim']); lm.disc_x(x + k * .19, y - .28, .72, .14, S['light']); gem(x + k * .2, y - .28, .72, .07, S['trim'])
      lm.disc_x(x + k * .18, y + .2, .38, .16, S['trim'])
      for j in range(5): leaf(x + k * .17, y - .28 + .06 * j, .95, (0 if k > 0 else pi), .16, .1, S['trim'], .8, .3)
  # the centre: pedestal in the water, then tiers / statue
  ped = rc.get('ped', 1.35); low = []
  z = WL - .1
  if ped:
    lathe([(ped, z), (ped, z + .25), (ped * .85, z + .35), (ped * .46, z + .45)], S['base'], 0, 0, 48); ring_o(outline('round', ped), samples('round', 48), -.01, .025, z + .2, z + .26, S['trim'], top=False, inner=False)
    lathe([(ped * .46, z + .4), (ped * .38, z + .55), (ped * .34, z + .85), (ped * .38, z + 1.0), (ped * .52, z + 1.08)], S['light'], 0, 0, 32)
    if rc.get('acanthus', True): acanthus(0, 0, z + .48, ped * .36, 10, .4, S['trim'])
    z += 1.08
  water_hits = []
  for t in rc.get('tiers', []):
    zt, hits, wz = tier(z, t['r'], S, t.get('lobes', 0), t.get('spout', 'lion'), t.get('ns', 4), t.get('depth', .7), .14, W, WL + .01 if not water_hits else water_hits[-1][1], t.get('stem', .55))
    low += hits if not water_hits else []; water_hits.append((hits, wz))
    cyl(0, 0, zt + .08, .5, .18, S['light'], 24); cyl(0, 0, zt + .19, .52, .05, S['trim'], 24)
    z = zt + .16
  rc2 = dict(rc); rc2['wz'] = WL + .01 if not water_hits else water_hits[-1][1]
  up = centre(rc.get('centre', 'maiden'), z, S, rc2, W)
  if not water_hits: low += up
  inner = rad(0) - T
  if rect: water_o(outline('rect', 0, hx=hx - T, hy=hy - T), 0, ped * .9 if ped else 0, WL, low, W, .07, rc.get('lilies', 0))
  else: water_o(rad, T, ped * .95 if ped else 0, WL, low, W, .07, rc.get('lilies', 0))
  fxm('ripple', 0, 0, WL, r0=(ped or .2) + .05, r1=(min(hx, hy) if rect else RO) - T - .05, hits=low)
  if rc.get('ice'):
    for a in (A or []):
      if R.random() < .5: face('dcefF4'.lower(), P(rad(a) - T, a, WL + .015), P(rad(a) - T - rr(.3, .7), a + .03, WL + .015), P(rad(a) - T, a + .06, WL + .015))
  place('basin', 0, 0, (max(hx, hy) if rect else RO) + .35)
  return S

# ---------------------------------------------------------------- recipes (one per town map; js/town3d/fountains.js says which)
_STEP = dict(steps=True)
RECIPES = {
  # Fernvale: the 2D painting — round marble basin, blue mosaic arches with gold shells, six urn pedestals, curved steps,
  # lobed upper bowl with lion masks, gold acanthus, the water-bearer pouring from her urn
  'fernvale': dict(seed=131, set='marble', shape='round', r=4.2, frieze='arches', steps=True, posts=[-128, -52, 0, 60, 120, 180],
    tiers=[dict(r=1.6, lobes=8, spout='lion', ns=4, depth=.86)], centre='maiden', scale=1.75, turn=45, plinth=.58),
  # Brookmere: octagon of warm field stone, ball posts, a two-bowl fountain with fish spouts and a pine-cone finial
  'brookmere': dict(seed=211, set='warmstone', shape='octagon', r=3.8, rot=pi / 8, frieze='blocks', posts=[22.5, 112.5, 202.5, 292.5], post_top='ball', post_w=.7, post_h=1.1,
    tiers=[dict(r=1.4, spout='fish', ns=4, depth=.6), dict(r=.8, spout='plain', ns=4, depth=.45, stem=.3)], centre='pinecone', acanthus=False, panels=16),
  # Willowshore: low round lake pool, a verdigris heron among reeds, water lilies, lantern posts
  'willowshore': dict(seed=223, set='slate', shape='round', r=4.0, wall=.7, wl=.48, frieze='waves', posts=[0, 90, 180, 270], post_top='lantern', post_w=.6, post_h=.95,
    water='lake', lilies=14, ped=1.0, centre='heron', scale=2.4, turn=60, plinth=.5, acanthus=False, panels=20),
  # Deepcairn: hex of rough granite blocks, iron braziers, a cairn column with miner's lanterns
  'deepcairn': dict(seed=233, set='granite', shape='hex', r=3.6, frieze='blocks', posts=[0, 120, 240], post_top='brazier', post_w=.8, post_h=1.0, post_leaf=False,
    ped=1.1, centre='spire', h=2.4, acanthus=False, water='cold', panels=12),
  # Northgate: square granite basin under snow, braziers on the corners, a bronze knight on a sword
  'northgate': dict(seed=241, set='granite', shape='square', r=4.0, rot=pi / 4, frieze='blocks', posts=[45, 135, 225, 315], post_top='brazier', post_w=.9, post_h=1.2, post_leaf=False,
    snow=True, ice=True, water='cold', ped=1.2, centre='knight', scale=1.6, turn=45, plinth=.6, acanthus=False, panels=16),
  # Lakenhold (capital): quatrefoil with blue-slate trims, three tiers, a lion on the top
  'lakenhold': dict(seed=251, set='slate', shape='quatrefoil', r=5.0, frieze='arches', steps=True, posts=[0, 90, 180], post_top='urn',
    tiers=[dict(r=1.9, lobes=8, spout='lion', ns=4, depth=.8), dict(r=1.1, lobes=6, spout='shell', ns=4, depth=.55, stem=.35)], centre='lion', scale=1.25, turn=45, plinth=.5, water='lake'),
  'lakenhold~harbor': dict(seed=252, set='slate', shape='round', r=4.0, frieze='waves', posts=[45, 135, 225, 315], post_top='buoy', post_w=.6, post_h=.9,
    water='lake', ped=1.3, centre='ship', scale=1.5, turn=30, plinth=.7, acanthus=False, panels=24),
  'lakenhold~lanes': dict(seed=253, set='slate', shape='scallop', n=12, r=3.2, wall=.75, wl=.5, frieze='fluted', posts=[], ped=.9,
    centre='sphere', ball='3d5a86', acanthus=False, panels=24, lilies=6, water='lake'),
  # Haven (Palfren sea port): white lime-stone, blue-grey trims, three dolphins, buoys on the rim
  'haven': dict(seed=261, set='white', shape='round', r=4.6, frieze='waves', posts=[30, 150, 270], post_top='buoy', post_w=.7, post_h=1.0,
    water='sea', ped=1.3, centre='dolphins', scale=1.7, turn=0, plinth=.75, acanthus=False, panels=30),
  'haven~market': dict(seed=262, set='white', shape='octagon', r=3.8, rot=pi / 8, frieze='tiles', posts=[22.5, 202.5], post_top='lantern', post_w=.7, post_h=1.1,
    water='sea', ped=1.2, centre='obelisk', anchor=True, h=2.8, acanthus=False, panels=16),
  'haven~hall': dict(seed=263, set='white', shape='round', r=5.0, wall=.8, wl=.55, frieze='fluted', posts=[], water='sea', ped=0, centre='rotunda', cols=6, rr=1.7, ch=2.3, panels=40),
  # Vinehollow (Urathal): terracotta basin on river stone, a woman with a grape basket pouring from a jug, vine posts
  'vinehollow': dict(seed=271, set='terracotta', shape='round', r=3.8, frieze='tiles', posts=[60, 180, 300], post_top='urn', post_w=.75, post_h=1.1,
    water='warm', ped=1.1, centre='vine_maiden', scale=1.5, turn=45, plinth=.55, acanthus=False, panels=22),
  # Palasa (Urathal capital): river-stone round, tiered bowls with gold, wine-purple tiles
  'palasa': dict(seed=281, set='river', shape='round', r=4.6, frieze='arches', steps=True, posts=[-120, -60, 60, 120, 180], post_top='urn',
    tiers=[dict(r=1.8, spout='shell', ns=6, depth=.7), dict(r=1.0, spout='plain', ns=4, depth=.5, stem=.3)], centre='pinecone', water='warm'),
  'palasa~market': dict(seed=282, set='terracotta', shape='hex', r=3.8, frieze='bricks', posts=[0, 120, 240], post_top='ball', post_w=.7, post_h=1.0,
    water='warm', ped=1.2, centre='jars', acanthus=False, panels=18),
  'palasa~hall': dict(seed=283, set='river', shape='round', r=5.2, wall=.6, wl=.42, frieze='blocks', posts=[], ped=1.0, centre='jets', n=10, up=1.5, plinth=1.0, water='warm', panels=36),
  # Nirasa (Nirtal lake state): grey-green sandstone octagon, brass armillary, painted buoys
  'nirasa': dict(seed=291, set='sandgreen', shape='octagon', r=4.4, rot=pi / 8, frieze='waves', steps=True, posts=[22.5 + 45 * k for k in range(8) if k not in (5, 6)], post_top='buoy', post_w=.6, post_h=1.0,
    water='lake', ped=1.3, centre='armillary', acanthus=False, panels=24),
  'nirasa~market': dict(seed=292, set='sandgreen', shape='square', r=3.6, rot=pi / 4, frieze='tiles', posts=[45, 135, 225, 315], post_top='lantern', post_w=.7, post_h=1.0,
    water='lake', ped=1.0, centre='sphere', ball='c9a243', acanthus=False, panels=16),
  'nirasa~hall': dict(seed=293, set='sandgreen', shape='scallop', n=10, r=4.2, frieze='fluted', posts=[], water='lake',
    tiers=[dict(r=1.6, lobes=10, spout='fish', ns=5, depth=.7)], centre='spire', h=2.2, acanthus=False, panels=30),
  # Nolasa (Noluth caravan state): honey brick octagon with glazed tiles, star jets, pennant poles
  'nolasa': dict(seed=301, set='brick', shape='octagon', r=4.6, rot=pi / 8, frieze='tiles', posts=[22.5 + 45 * k for k in range(8)], post_top='pennant', post_w=.55, post_h=1.0, post_leaf=False,
    ped=1.3, centre='jets', n=8, up=1.8, plinth=1.1, star='2f6f9a', acanthus=False, panels=24),
  'nolasa~market': dict(seed=302, set='brick', shape='rect', hx=4.2, hy=1.9, wall=.85, frieze='arches', posts=[(-4.4, -2.1), (4.4, -2.1), (-4.4, 2.1), (4.4, 2.1)], post_top='pennant', post_w=.6, post_h=1.0, post_leaf=False,
    ped=.8, centre='sphere', ball='2f6f9a', acanthus=False),
  'nolasa~hall': dict(seed=303, set='brick', shape='round', r=4.8, frieze='bricks', posts=[], ped=0, centre='kiosk', cols=6, rr=1.6, ch=2.2, dome='2f6f9a', panels=30),
  # Nulasa (Nuleth snow capital): granite, crimson, a bear holding the dawn bell, snow and ice
  'nulasa': dict(seed=311, set='granite', shape='round', r=4.6, frieze='blocks', steps=True, posts=[-120, -60, 60, 120, 180], post_top='brazier', post_w=.85, post_h=1.2, post_leaf=False,
    snow=True, ice=True, water='cold', ped=1.3, centre='bear', scale=1.5, turn=45, plinth=.7, acanthus=False, panels=26),
  'nulasa~market': dict(seed=312, set='granite', shape='hex', r=3.8, frieze='blocks', posts=[30, 150, 270], post_top='lantern', post_w=.8, post_h=1.0, post_leaf=False,
    snow=True, water='cold', ped=1.1, centre='spire', h=3.0, bell=True, acanthus=False, panels=18),
  'nulasa~hall': dict(seed=313, set='granite', shape='square', r=4.2, frieze='blocks', posts=[0, 90, 180, 270], post_top='snowcap', post_w=.9, post_h=1.1, post_leaf=False,
    snow=True, ice=True, water='cold', ped=1.2, centre='obelisk', h=3.6, acanthus=False, panels=16),
}
if __name__ == '__main__':
  name = sys.argv[1]
  if name == 'list': print(' '.join(RECIPES)); sys.exit()
  build(RECIPES[name])
  emit('Fountain-' + name.replace('~', '-'), 'Fountain · ' + name)
