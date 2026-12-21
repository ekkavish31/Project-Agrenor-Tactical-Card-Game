"""Agrenor sculpt · smooth carved shapes (statues, animals, scrolls) for the landmark builders, made from signed distance
fields and meshed with surface nets, so a statue reads as one carved stone body instead of a doll of capsules.

  S = Sculpt()                                    # a field: add parts, each with a material name
  S.add(cap(a, b, r0, r1), 'marble', k=.04)       # smooth-union with blend radius k (0 = hard)
  S.add(ell(c, radii), 'gold')
  S.cut(ell(...))                                 # carve away
  S.mesh(cell=.014, at=(x, y, z), scale=1.5, turn=deg, paint={'marble': fn, 'gold': fn})
                                                  # emits faces into agrenor_parts (V, C, F, UV) with per-vertex colour

Every primitive is a function P (N×3 numpy) → distance (N). Helpers bend space (frame, twist) for drapery.
Pure numpy: no scipy / scikit-image needed."""
import numpy as np
import agrenor_parts as ap
from math import cos, sin, radians

# ---------------------------------------------------------------- primitives (local metres, z up)
def _v(a): return np.asarray(a, 'f8')
def sph(c, r):
  c = _v(c); return lambda P: np.linalg.norm(P - c, axis=1) - r
def ell(c, rad):
  """ellipsoid (good-enough bound: Inigo Quilez's k0*(k0-1)/k1)"""
  c, rad = _v(c), _v(rad)
  def f(P):
    q = (P - c); k0 = np.linalg.norm(q / rad, axis=1); k1 = np.linalg.norm(q / rad ** 2, axis=1) + 1e-9
    return k0 * (k0 - 1) / k1
  return f
def cap(a, b, r0, r1=None):
  """round cone / capsule from a (radius r0) to b (radius r1)"""
  a, b = _v(a), _v(b); r1 = r0 if r1 is None else r1; ba = b - a; L2 = ba @ ba + 1e-12
  def f(P):
    t = np.clip(((P - a) @ ba) / L2, 0, 1)
    return np.linalg.norm(P - (a + t[:, None] * ba), axis=1) - (r0 + (r1 - r0) * t)
  return f
def chain(pts, radii):
  """smooth tube through many points (each segment a round cone), hard union of the segments"""
  segs = [cap(pts[i], pts[i + 1], radii[i], radii[i + 1]) for i in range(len(pts) - 1)]
  return lambda P: np.min([s(P) for s in segs], axis=0)
def torus(c, R, r, sy=1.0, axis='z'):
  c = _v(c)
  def f(P):
    q = P - c
    if axis == 'x': q = q[:, [1, 2, 0]]
    elif axis == 'y': q = q[:, [0, 2, 1]]
    d = np.hypot(q[:, 0], q[:, 1] / sy) - R
    return np.hypot(d, q[:, 2]) - r
  return f
def cyl(c, r, h, sy=1.0):
  """upright cylinder from c (bottom centre) up h"""
  c = _v(c)
  def f(P):
    q = P - c; d = np.hypot(q[:, 0], q[:, 1] / sy) - r; e = np.abs(q[:, 2] - h / 2) - h / 2
    return np.minimum(np.maximum(d, e), 0) + np.hypot(np.maximum(d, 0), np.maximum(e, 0))
  return f
def rbox(c, half, rr=0.0):
  c, half = _v(c), _v(half)
  def f(P):
    q = np.abs(P - c) - (half - rr)
    return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(1), 0) - rr
  return f
def revolve(c, prof, sy=1.0, folds=None):
  """surface of revolution round an upright axis at c: prof = [(z, r), …] bottom to top (radius per height, linear).
  folds = (n, amp_fn(z), phase_fn(z)) ripples the radius like cloth or fluting."""
  c = _v(c); zs = _v([p[0] for p in prof]); rs = _v([p[1] for p in prof])
  def f(P):
    q = P - c; z = q[:, 2]; r = np.interp(z, zs, rs)
    if folds:
      n, amp, ph = folds; a = np.arctan2(q[:, 1], q[:, 0]); r = r + amp(z) * np.sin(n * a + ph(z))
    d = np.hypot(q[:, 0], q[:, 1] / sy) - r
    e = np.maximum(zs[0] - z, z - zs[-1])
    return np.minimum(np.maximum(d * .8, e), 0) + np.hypot(np.maximum(d * .8, 0), np.maximum(e, 0))
  return f
def frame(f, o, d, up=(0, 0, 1)):
  """run f in a local frame whose +z is direction d from origin o (lay a shape along any axis)"""
  o = _v(o); d = _v(d) / np.linalg.norm(d); u = np.cross(up, d)
  if np.linalg.norm(u) < 1e-6: u = np.cross((1, 0, 0), d)
  u /= np.linalg.norm(u); v = np.cross(d, u); M = np.stack([u, v, d])
  return lambda P: f((P - o) @ M.T)
def twist(f, rate, c=(0, 0)):
  """turn the xy plane by rate radians per metre of height (swirling cloth)"""
  def g(P):
    a = P[:, 2] * rate; x, y = P[:, 0] - c[0], P[:, 1] - c[1]
    Q = P.copy(); Q[:, 0] = c[0] + x * np.cos(a) - y * np.sin(a); Q[:, 1] = c[1] + x * np.sin(a) + y * np.cos(a)
    return f(Q)
  return g
def mirror_x(f): return lambda P: f(np.c_[np.abs(P[:, 0]), P[:, 1:]])
def smin(a, b, k):
  if k <= 0: return np.minimum(a, b)
  h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)

# ---------------------------------------------------------------- the field
class Sculpt:
  def __init__(s): s.parts = []
  def add(s, f, mat='marble', k=.03): s.parts.append(('+', f, mat, k)); return s
  def cut(s, f, k=.0): s.parts.append(('-', f, None, k)); return s
  def field(s, P):
    d = np.full(len(P), 1e3); raw = np.full(len(P), 1e3); m = np.zeros(len(P), 'i4'); mats = []
    for op, f, mat, k in s.parts:
      e = f(P)
      if op == '+':
        if mat not in mats: mats.append(mat)
        m = np.where(e < raw, mats.index(mat), m); raw = np.minimum(raw, e); d = smin(d, e, k)
      else:
        d = np.maximum(d, -e) if k <= 0 else -smin(-d, e, k)
    s.mats = mats; return d, m
  def mesh(s, cell=.014, at=(0, 0, 0), scale=1.0, turn=0.0, paint=None, lo=None, hi=None, smooth=1):
    """surface-net mesh of the field inside lo..hi (local), placed at `at`, scaled and turned (degrees, about z)"""
    lo = _v(lo); hi = _v(hi); n = np.ceil((hi - lo) / cell).astype(int) + 1
    gx, gy, gz = [lo[i] + np.arange(n[i]) * cell for i in range(3)]
    G = np.stack(np.meshgrid(gx, gy, gz, indexing='ij'), -1).reshape(-1, 3)
    D = np.empty(len(G)); M = np.empty(len(G), 'i4')
    for i in range(0, len(G), 400000):
      D[i:i + 400000], M[i:i + 400000] = s.field(G[i:i + 400000])
    D = D.reshape(n); M = M.reshape(n); inside = D < 0
    # cells with a sign change
    c = np.zeros(n - 1, 'i1')
    corners = [(i, j, k) for i in (0, 1) for j in (0, 1) for k in (0, 1)]
    for i, j, k in corners: c += inside[i:n[0] - 1 + i, j:n[1] - 1 + j, k:n[2] - 1 + k]
    act = (c > 0) & (c < 8); idx = -np.ones(n - 1, 'i8'); ids = np.argwhere(act); idx[act] = np.arange(len(ids))
    # vertex = mean of edge crossings inside the cell
    acc = np.zeros((len(ids), 3)); cnt = np.zeros(len(ids))
    E = [((0, 0, 0), (1, 0, 0)), ((0, 1, 0), (1, 1, 0)), ((0, 0, 1), (1, 0, 1)), ((0, 1, 1), (1, 1, 1)),
         ((0, 0, 0), (0, 1, 0)), ((1, 0, 0), (1, 1, 0)), ((0, 0, 1), (0, 1, 1)), ((1, 0, 1), (1, 1, 1)),
         ((0, 0, 0), (0, 0, 1)), ((1, 0, 0), (1, 0, 1)), ((0, 1, 0), (0, 1, 1)), ((1, 1, 0), (1, 1, 1))]
    I, J, K = ids.T
    for a, b in E:
      da = D[I + a[0], J + a[1], K + a[2]]; db = D[I + b[0], J + b[1], K + b[2]]; x = (da < 0) != (db < 0)
      t = np.where(x, da / (da - db + 1e-12), 0)
      p = (ids + _v(a) + (_v(b) - _v(a)) * t[:, None]) * cell + lo
      acc[x] += p[x]; cnt[x] += 1
    VP = acc / np.maximum(cnt, 1)[:, None]
    # material of the vertex: the grid corner nearest the surface
    Ms = np.stack([M[I + a, J + b, K + c_] for a, b, c_ in corners]); Ds = np.stack([np.abs(D[I + a, J + b, K + c_]) for a, b, c_ in corners])
    VM = Ms[np.argmin(Ds, 0), np.arange(len(ids))]
    # quads across every grid edge with a sign change
    Q = []
    for ax in range(3):
      o1, o2 = [(1, 2), (0, 2), (0, 1)][ax]
      sl = [slice(0, n[0]), slice(0, n[1]), slice(0, n[2])]; sl2 = list(sl)
      sl[ax] = slice(0, n[ax] - 1); sl2[ax] = slice(1, n[ax])
      a = inside[tuple(sl)]; b = inside[tuple(sl2)]; x = a != b
      e = np.argwhere(x); flip = a[x]
      ok = (e[:, o1] > 0) & (e[:, o2] > 0) & (e[:, o1] < n[o1] - 1) & (e[:, o2] < n[o2] - 1)
      e, flip = e[ok], flip[ok]
      def cell_at(d1, d2):
        g = e.copy(); g[:, o1] -= d1; g[:, o2] -= d2; return idx[g[:, 0], g[:, 1], g[:, 2]]
      q = np.stack([cell_at(1, 1), cell_at(0, 1), cell_at(0, 0), cell_at(1, 0)], 1)
      if ax == 1: flip = ~flip
      q[flip] = q[flip][:, ::-1]
      Q.append(q)
    Q = np.concatenate(Q); Q = Q[(Q >= 0).all(1)]
    # light Laplacian smoothing keeps folds but removes the grid stair
    for _ in range(smooth):
      nb = np.zeros_like(VP); nc = np.zeros(len(VP))
      for k in range(4):
        a, b = Q[:, k], Q[:, (k + 1) % 4]
        np.add.at(nb, a, VP[b]); np.add.at(nb, b, VP[a]); np.add.at(nc, a, 1); np.add.at(nc, b, 1)
      VP = VP * .5 + .5 * nb / np.maximum(nc, 1)[:, None]
    # place: scale, turn about z, move
    t = radians(turn); R = np.array([[cos(t), -sin(t), 0], [sin(t), cos(t), 0], [0, 0, 1]])
    W = (VP * scale) @ R.T + _v(at)
    cols = np.empty(len(VP), object)
    for mi, mat in enumerate(s.mats):
      sel = VM == mi
      if not sel.any(): continue
      fn = (paint or {}).get(mat) or PAINT.get(mat) or (lambda P, m=mat: np.array([m] * len(P), object))
      cols[sel] = fn(VP[sel])
    base = len(ap.V)
    ap.V.extend(ap.pt(*p) for p in W.tolist()); ap.C.extend(cols.tolist()); ap.UV.extend([(.125, .25)] * len(W))
    for a, b, c_, d in (Q + base).tolist(): ap.F.append((a, c_, b)); ap.F.append((a, d, c_))
    return len(W), 2 * len(Q)

# ---------------------------------------------------------------- paints (per-vertex colour from local position)
def _hexs(rgb): return np.array(['%02x%02x%02x' % tuple(int(v) for v in c) for c in np.clip(rgb, 0, 255)], object)
def _noise(P, f=1.0):
  x, y, z = (P * f).T
  return (np.sin(x * 7.1 + np.sin(y * 5.3 + z * 2.1)) + np.sin(y * 8.7 - z * 3.1 + np.sin(x * 4.2)) + np.sin(z * 6.3 + x * 2.9)) / 3
def stone_paint(base, vein=None, amt=.06, vamt=.18):
  """carved stone: soft mottling plus thin darker veins (marble) when vein is given"""
  b = _v(list(bytes.fromhex(base)))
  def f(P):
    m = _noise(P, 1.3); c = b[None] * (1 + amt * m[:, None])
    if vein is not None:
      v = np.abs(np.sin(P[:, 0] * 9 + P[:, 2] * 5 + 3 * _noise(P, 2.1)))
      w = np.clip(1 - v / .08, 0, 1)[:, None] * vamt
      c = c * (1 - w) + _v(list(bytes.fromhex(vein)))[None] * w
    return _hexs(c)
  return f
def metal_paint(base, hi='fff0b0', lo='8a5a1c'):
  b, h, l = (_v(list(bytes.fromhex(x))) for x in (base, hi, lo))
  def f(P):
    m = _noise(P, 3.0)[:, None]
    return _hexs(np.where(m > 0, b + (h - b) * m * .45, b + (l - b) * (-m) * .35))
  return f
PAINT = {
  'marble': stone_paint('fffcf2', 'e0d0b2', .05, .14), 'gold': metal_paint('d9a63a'), 'bronze': metal_paint('6e5a3c', 'b89a62', '2e3a30'),
  'verdigris': stone_paint('5fa892', None, .12), 'granite': stone_paint('8b9096', None, .1), 'sandstone': stone_paint('d8b98a', None, .08),
  'terracotta': stone_paint('b4623e', None, .08), 'whitestone': stone_paint('f2eee4', 'd6d0c2', .04, .12), 'slate': stone_paint('5e6670', None, .1),
  'limestone': stone_paint('e6dcc4', None, .06), 'redstone': stone_paint('a86a4f', None, .09), 'brass': metal_paint('c9a243'),
  'iron': stone_paint('3c3a3e', None, .08), 'snow': stone_paint('f2f6f8', None, .02), 'ice': stone_paint('cfeef4', None, .04),
}
