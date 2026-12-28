"""The Warriors' brow guard, and the brush that breastplate.py uses too. Used by companion-wear.py.
The metal is cut from the painted armours of the item cards (assets/cards/item, 900 px) and bent onto the standing picture (384 px),
because plates drawn by code looked flat next to the characters. On the head because it never bends:
shoulders, back, waist, horns and a red comb were tried and refused (28 Dec 2026)."""
import os
import cv2
import numpy as np
from PIL import Image
K = 6                                                                 # drawn 6 times larger
A = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')) + '/assets/cards/item/'
INK = np.array([30, 20, 20], np.float32)

def bend(src, dst, soft=400):
  """a smooth map that takes src to dst (thin plate, softened so that a mark read 1 px wrong makes no dent)"""
  s, t = np.array(src, float), np.array(dst, float); n = len(s); r = np.hypot(*(s[:, None] - s[None]).transpose(2, 0, 1)); U = np.where(r > 0, r * r * np.log(r + 1e-9), 0) + np.eye(n) * soft
  Q = np.c_[np.ones(n), s]; M = np.zeros((n + 3, n + 3)); M[:n, :n] = U; M[:n, n:] = Q; M[n:, :n] = Q.T; c = np.linalg.solve(M, np.r_[t, np.zeros((3, 2))])
  def f(X, Y):
    o = c[n] + X[..., None] * c[n + 1] + Y[..., None] * c[n + 2]
    for i in range(n):
      q = (X - s[i, 0]) ** 2 + (Y - s[i, 1]) ** 2; o = o + (.5 * q * np.log(q + 1e-9))[..., None] * c[i]
    return o
  return f

def metal(name, bright=1.1, lift=74, inlay=None, leather=()):
  """a painted armour with its big shapes stressed, because on a figure it is seven times smaller: warm grey steel, inlay = colour that
  replaces its light lines, leather = outlines of its straps, which stay brown (their buckles do not)"""
  a = np.array(Image.open(A + name + '.webp').convert('RGB').resize((900, 900), 3)).astype(np.float32); line = np.clip((a[..., 2] - a[..., 0] - 26) / 24, 0, 1)
  g = a.mean(-1, keepdims=True); d = cv2.GaussianBlur(g, (0, 0), 2.2)[..., None]; g = d + (d - cv2.GaussianBlur(d, (0, 0), 14)[..., None]) * .75; g = np.clip((g - 58) * bright + lift, 0, 400); g = np.where(g > 170, 170 + (g - 170) * .45, g)
  t = np.clip(g / 235, 0, 1); a = np.array([26, 21, 24]) * (1 - t) ** 2 + 2 * t * (1 - t) * np.array([112, 102, 102]) + t ** 2 * np.array([240, 232, 220])
  b = np.clip(g / 190, 0, 1.2); h = np.zeros((900, 900), np.uint8)
  for q in leather: cv2.fillPoly(h, [np.array(q, np.int32)], 1)
  h = cv2.GaussianBlur(h * (cv2.GaussianBlur(g, (0, 0), 2) < 165).astype(np.float32), (0, 0), 2)[..., None]; a = a * (1 - h) + np.array([176, 104, 62]) * b * h
  if inlay:
    w = cv2.dilate(cv2.morphologyEx(line, cv2.MORPH_OPEN, np.ones((3, 3))), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))); w = cv2.GaussianBlur(w, (0, 0), 1.5)[..., None]; e = np.clip(cv2.GaussianBlur(w, (0, 0), 4)[..., None] * 1.6, 0, 1)
    a = a * (1 - .5 * e * (1 - w)); a = a * (1 - w) + np.array(inlay, np.float32) * (.72 + .28 * np.clip(b, 0, 1)) * w
  return a.astype(np.float32)

class Art:
  def __init__(s, box):
    s.box = x0, y0, x1, y1 = box; s.o = np.zeros(((y1 - y0) * K, (x1 - x0) * K, 4), np.float32)              # premultiplied
    yy, xx = np.mgrid[:s.o.shape[0], :s.o.shape[1]].astype(np.float32); s.X, s.Y = (xx + .5) / K + x0, (yy + .5) / K + y0
  def put(s, c, m):
    m = np.clip(m, 0, 1)[..., None]; s.o[..., :3] = s.o[..., :3] * (1 - m) + c * m; s.o[..., 3:] = s.o[..., 3:] * (1 - m) + m
  def cut(s, art, outline, pairs, edge=1.1, rim=None, light=None):
    """a piece of the painted armour inside outline (art px), bent by pairs of points (art px -> picture px), with an ink edge"""
    f = bend([b for _, b in pairs], [a for a, _ in pairs], .5); p = f(s.X, s.Y).astype(np.float32); M = np.zeros(art.shape[:2], np.uint8); cv2.fillPoly(M, [np.round(np.array(outline)).astype(np.int32)], 255, cv2.LINE_AA)
    c = cv2.remap(art, p[..., 0], p[..., 1], cv2.INTER_LINEAR); s.lay(c, cv2.remap(M.astype(np.float32) / 255, p[..., 0], p[..., 1], cv2.INTER_LINEAR), edge, rim, light)
  def strip(s, art, quad, P, w, turns=1, edge=1.1, rim=None):
    """a band along the curve P, w = its width at even steps, filled with the four-cornered piece quad of the art, turns times"""
    from scipy.interpolate import PchipInterpolator; from scipy.spatial import cKDTree
    P = np.array(P, float); t = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; u = np.linspace(0, t[-1], 200); q = np.c_[PchipInterpolator(t, P[:, 0])(u), PchipInterpolator(t, P[:, 1])(u)]
    _, I = cKDTree(q).query(np.c_[s.X.ravel(), s.Y.ravel()]); I = I.reshape(s.X.shape); d = np.gradient(q, axis=0); d /= np.hypot(*d.T)[:, None]; dx, dy = s.X - q[I, 0], s.Y - q[I, 1]
    v = dy * d[I, 0] - dx * d[I, 1]; al = np.abs(dx * d[I, 0] + dy * d[I, 1]); h = np.interp(I / 199, np.linspace(0, 1, len(w)), w) / 2; m = np.clip(np.minimum(h - np.abs(v), np.where((I == 0) | (I == 199), .3 - al, 9)) * K / 1.5 + .5, 0, 1)
    f = I / 199 * turns; f = np.abs((f + 1) % 2 - 1)[..., None]; g = np.clip(v / h, -1, 1)[..., None] / 2 + .5; a, b, c, e = np.array(quad, np.float32); p = ((a * (1 - f) + b * f) * (1 - g) + (e * (1 - f) + c * f) * g).astype(np.float32)
    s.lay(cv2.remap(art, p[..., 0], p[..., 1], cv2.INTER_LINEAR) * (1.12 - .5 * (g - .4) ** 2 * 2), m, edge, rim)
  def lay(s, c, m, edge, rim=None, light=None):
    e = cv2.distanceTransform((m > .5).astype(np.uint8), cv2.DIST_L2, 5) / K
    if light is not None: c = np.clip(c * light[..., None], 0, 255)
    if rim is not None:                                               # a worn metal rim inside the ink: lit above, dark below
      r = np.clip(1 - np.abs(e - edge - .75) / .75, 0, 1)[..., None]; gy = cv2.Sobel(cv2.GaussianBlur(e, (0, 0), 4), cv2.CV_32F, 0, 1, ksize=5); lit = np.clip(.75 + .4 * np.sign(gy) * np.clip(np.abs(gy) * 3, 0, 1), .4, 1.2)[..., None]; c = c * (1 - r) + np.clip(np.array(rim) * lit, 0, 255) * r
    k = np.clip(edge + .25 - e, 0, 1)[..., None]; s.put(c * (1 - k) + INK * k, m)
  def dot(s, x, y, r, col=(226, 176, 98)):
    d = np.hypot(s.X - x, s.Y - y); l = np.clip(1.15 - np.hypot(s.X - x + r * .35, s.Y - y + r * .35) / r * .7, .35, 1.25)[..., None]; k = np.clip((d - r + .8) / .5, 0, 1)[..., None]; s.put(np.clip(np.array(col) * l, 0, 255) * (1 - k) + INK * k, np.clip((r - d) * K / 2 + .5, 0, 1))
  def done(s):
    """the picture, and where its corner lies"""
    x0, y0, x1, y1 = s.box; q = cv2.resize(s.o, (x1 - x0, y1 - y0), interpolation=cv2.INTER_AREA); a = q[..., 3:]
    im = Image.fromarray(np.concatenate([np.clip(q[..., :3] / np.maximum(a, 1e-4), 0, 255) * (a > 0), a * 255], -1).round().astype(np.uint8)); b = im.getbbox(); return im.crop(b), (x0 + b[0], y0 + b[1])

# on packPlate: the plate with the knotwork, and a plain plate
KNOT = [(330, 662), (400, 705), (470, 738), (540, 705), (610, 662), (632, 770), (552, 812), (470, 878), (390, 812), (308, 770)]
KNOT_AT = [(330, 662), (470, 738), (610, 662), (632, 770), (552, 812), (470, 878), (390, 812), (308, 770)]
HALF = [(488, 756), (592, 694), (612, 758), (488, 842)]
PLAIN = [(476, 622), (540, 592), (606, 560), (604, 652), (540, 692), (476, 736)]
PLAIN_AT = [(476, 622), (606, 560), (604, 652), (476, 736)]
BAND = [(350, 565), (590, 565), (590, 615), (350, 615)]
GUARD = {                                                             # brow = where KNOT_AT lies: the far temple, the middle, the near temple, then back along the lower edge
  'sigrid': dict(
    sw=dict(brow=[(149, 31), (165, 38), (212, 30), (207, 49), (185, 48.5), (165.5, 59), (157, 50), (150, 48)], cheek=[(190, 51), (207, 50), (204, 65), (189, 77)], band=[(200, 47), (208, 51), (215, 58)], hinge=(200, 53)),
    ne=dict(band=[(181, 74), (197, 73), (211, 66.5), (221, 57), (229, 45)], w=(7, 12, 14, 15, 13))),
  'kier': dict(
    sw=dict(brow=[(154, 82), (175, 89), (219, 81), (213, 99), (189, 99.5), (174.5, 110), (166, 102), (156, 100)], cheek=[(194, 100), (211, 99), (207, 114), (193, 125)], band=[(206, 96), (213, 100), (219, 107)], hinge=(205, 102)),
    ne=dict(band=[(170, 121), (187, 124), (200, 122), (212, 116), (221, 108), (227, 98)], w=(7, 12, 14, 15, 13)))}
def guards():
  """(who, 'sw' | 'ne') -> (picture, its corner on the standing picture)"""
  p, o = metal('packPlate', 1.4, 86), {}; rim = (206, 158, 92)
  for k, e in GUARD.items():
    q = e['sw']; a = Art((130, 10, 240, 145)); a.strip(p, BAND, q['band'], (9, 8, 5), rim=rim); a.cut(p, PLAIN, list(zip(PLAIN_AT, q['cheek'])), rim=rim); a.cut(p, KNOT, list(zip(KNOT_AT, q['brow'])), rim=rim); a.dot(*q['hinge'], 2.4); o[k, 'sw'] = a.done()
    q = e['ne']; a = Art((150, 10, 250, 145)); a.strip(p, HALF, q['band'], q['w'], turns=2, rim=rim); a.dot(*q['band'][-2], 2.2); o[k, 'ne'] = a.done()
  return o
