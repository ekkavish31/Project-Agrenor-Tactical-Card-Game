#!/usr/bin/env python3
"""The lands of the 3D world map (v6.9) cut for the map in the game → data/world-r20/lands.webp + lands.json (read by js/world3d/lands.js)
   python3 tools/world-map-3d/game-lands.py <folder with paint.json north.json skin.json>   (project files world-map-3d/sources-v6.9)
   Same frame as heights.bin.gz "near" (tools/world-map-3d/game-heights.py). The picture holds seven grey tiles, four across:
   forest · snow · rock · ash / water · warm (how dry the meadow is, .5 = plain) · range (high mountains)."""
import base64, gzip, io, json, os, struct, sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
Image.MAX_IMAGE_PIXELS = None; D = sys.argv[1]; ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'); J = {n: json.load(open(f'{D}/{n}.json')) for n in ('paint', 'north', 'skin')}
b = gzip.open(ROOT + '/data/world-r20/heights.bin.gz').read(); n = struct.unpack('<I', b[:4])[0]; F = json.loads(b[4:4 + n])['near']; W, H, s = F['w'], F['h'], F['s']; c = W * H
lo, hi = (np.frombuffer(b, np.uint8, c, 4 + n + k * c).astype(int) for k in (0, 1)); v = np.cumsum((lo | hi << 8).reshape(H, W), 1) & 65535; high = np.where(v > 32767, v - 65536, v) * .01
km = lambda x, z: ((x / 2 + .5) / 2 * 17.43 - 1043.3, ((z / 3 ** .5 + .5) / 2 + 8) * 15.095 - 1074.1)
X0, Z0 = km(F['x0'], F['z0']); X1, Z1 = km(F['x0'] + s, F['z0'] + s); dx, dz = X1 - X0, Z1 - Z0; X, Z = np.meshgrid(X0 + np.arange(W) * dx, Z0 + np.arange(H) * dz)
def cut(src, x0, z0, kx, kz):
    im = Image.open(io.BytesIO(base64.b64decode(src.split(',')[1]))); w, h = im.size; q = [(X0 - dx / 2 - x0) / kx, (Z0 - dz / 2 - z0) / kz, (X0 + (W - .5) * dx - x0) / kx, (Z0 + (H - .5) * dz - z0) / kz]; ox, oz = int(q[0]) - 4, int(q[1]) - 4
    big = Image.new(im.mode, (int(q[2]) - ox + 6, int(q[3]) - oz + 6)); r = (max(0, ox), max(0, oz), min(w, int(q[2]) + 5), min(h, int(q[3]) + 5)); big.paste(im.crop(r), (r[0] - ox, r[1] - oz))
    return np.asarray(big.resize((W, H), Image.BOX, box=(q[0] - ox, q[1] - oz, q[2] - ox, q[3] - oz))).astype(float)
def sm(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
mix = lambda a, b, t: a + (b - a) * t[..., None]
# the painting, put together as painted() does in world-map-3d.src.html
x, z, k, _, _ = J['skin']['UB']; m = cut(J['skin']['u'], x, z, k, k); x, z, k, _, _ = J['north']['NP']; q = cut(J['north']['np'], x, z, k, k); a = q[..., 3] / 255 * (1 - sm(-720, -480, Z)); m = mix(m, q[..., :3], a)
x, z, kx, kz, w, h = J['paint']['HD']; e = np.minimum.reduce([X - x, x + w * kx - X, Z - z, z + h * kz - Z]); rng = np.random.default_rng(20261227); octave = lambda sig: (lambda q: q / q.std())(nd.gaussian_filter(rng.standard_normal((H, W)), sig, mode='wrap'))   # sig in dots, two to a unit
m = mix(m, cut(J['paint']['hd'], x, z, kx, kz), sm(0, 30, e) * (1 - (1 - sm(z, z + 200, Z)) * sm(0, .3, a)))
# what grows or lies there, read from its colour
lum = lambda p: p @ [.3, .59, .11]; r, g, b = np.moveaxis(m, 2, 0); l = lum(m)
wet = ((b > r + 22) & (b > g + 8) & (l < 110)) | nd.binary_opening((l < 34) & (b >= g) & (b > r) | (b > r + 18) & (b > g + 4) & (l < 150) & (high < 9)); lab, k = nd.label(wet, np.ones((3, 3))); size = np.bincount(lab.ravel()); size[0] = 0; wet = size[lab] >= 40   # tarns of the northern painting are too small to show
soft = lambda sig: np.dstack([nd.gaussian_filter(np.where(wet, 0, m[..., i]), sig) for i in range(3)]) / np.maximum(nd.gaussian_filter(1. * ~wet, sig), .02)[..., None]
p = soft(1.2); r, g, b = np.moveaxis(p, 2, 0); l = lum(p); sat = (p.max(2) - p.min(2)) / (p.max(2) + 1)
snow = (1 - sm(.14, .36, sat)) * sm(92, 160, l); relief = nd.gaussian_filter(nd.maximum_filter(high, 9) - nd.minimum_filter(high, 9), 1.5); rock = np.maximum(sm(12, 28, relief), (1 - sm(.24, .42, sat)) * sm(72, 105, l) * (1 - snow) * sm(-4, 6, r - g))
wide = soft(2.2); wood = (1 - sm(68, 84, lum(wide))) * sm(9, 19, wide[..., 1] - wide[..., 0]) * (1 - snow) * (1 - sm(20, 34, relief)); ash = np.maximum(sm(1.25, 1.6, r / (g + 8)) * sm(45, 80, r), 0) ; ash = np.clip(nd.gaussian_filter(ash, 3) * 1.9, 0, 1)
core = lambda t: np.minimum(t, nd.gaussian_filter(nd.grey_opening(t, 7), 1.5) * 1.3); wood, snow = core(wood), core(snow)   # no thin rims along the shore
snow = np.clip(snow * .35 + nd.gaussian_filter(snow, 6) * .65, 0, 1)   # the snow thins out over some 30 km
far = soft(5); warm = np.clip(.18 + (far[..., 0] - far[..., 1] + 12) / 44 + (lum(far) - 105) / 260, 0, 1); range_ = nd.gaussian_filter(sm(14, 30, nd.gaussian_filter(high, 4)) * sm(8, 20, nd.gaussian_filter(relief, 4)), 1.5)
# the painting's borders run too straight for the game's camera: they wander a few hexes, and break into patches where two lands meet; crags stand before the foot of a range (creator 27 Dec 2026)
jj, ii = np.mgrid[0:H, 0:W].astype(float); shift = lambda: 9 * octave(26) + 4.5 * octave(10) + 2 * octave(4); wx, wz = shift(), shift(); rough = .55 * octave(9) + .35 * octave(4) + .2 * octave(2)
def loose(t, soft_, ragged):
    q = nd.gaussian_filter(nd.map_coordinates(t, [jj + wz, ii + wx], order=1, mode='nearest'), soft_); return sm(.22, .78, q + rough * ragged * 4 * q * (1 - q))
wood, snow, rock, ash = loose(wood, 3, .30), loose(snow, 11, .34), np.maximum(loose(rock, 9, .36), .85 * sm(.35, 1.25, octave(8) + .5 * octave(3) + 1.1 * nd.gaussian_filter(rock, 14)) * sm(.02, .22, nd.gaussian_filter(rock * (range_ > .2), 24))), loose(ash, 4, .25); range_ = nd.gaussian_filter(range_, 7)
T = [wood, snow, rock, ash, nd.gaussian_filter(1. * wet, .7), warm, range_, 0 * warm]; T = [np.round(np.clip(t, 0, 1) * 255).astype(np.uint8) for t in T]
im = Image.fromarray(np.vstack([np.hstack(T[:4]), np.hstack(T[4:])])); out = ROOT + '/data/world-r20/lands.webp'; im.convert('RGB').save(out, quality=82, method=6)
json.dump({'w': W, 'h': H, 'tiles': ['forest', 'snow', 'rock', 'ash', 'water', 'warm', 'range'], 'across': 4, 'from': 'v6.9'}, open(ROOT + '/data/world-r20/lands.json', 'w')); print(os.path.getsize(out) // 1024, 'KB', im.size)
