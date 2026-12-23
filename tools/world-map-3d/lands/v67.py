"""v6.7 (23 Dec 2026): python3 v67.py <v6.6 json folder> <v6.7 json folder>
Follows the written lore on the v6.6 land: water from the middle lake through the south-west lake to the sea (canon M8),
a pass through Nor'Qrad east of Thornwatch, and a grove at Fernvale's new place. The snow and the pins are in world-map-3d.src.html."""
import base64, io, json, os, shutil, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
Image.MAX_IMAGE_PIXELS = None
IN, OUT = sys.argv[1:3]; os.makedirs(OUT, exist_ok=True)
load = lambda f: json.load(open(f'{IN}/{f}.json'))
pic = lambda s: np.asarray(Image.open(io.BytesIO(base64.b64decode(s.split(',', 1)[1]))))
def enc(a, fmt, **k):
    o = io.BytesIO(); Image.fromarray(a).save(o, fmt, **k); return f'data:image/{fmt.lower()};base64,' + base64.b64encode(o.getvalue()).decode()
hdec = lambda a: (a[..., 0].astype(np.float64) * 256 + a[..., 1]) / 65535 * 146 - 6
def henc(h, like):
    q = np.clip(np.round((h + 6) / 146 * 65535), 0, 65535).astype(np.uint32); o = like.copy(); o[..., 0] = q >> 8; o[..., 1] = q & 255; return o
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def smin(a, b, k): t = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - t) + a * t - k * t * (1 - t)
def line(pts, X, Z):   # distance to a polyline, and how far along it (0..1)
    P = np.array(pts, float); L = np.hypot(*np.diff(P, axis=0).T); c = np.r_[0, np.cumsum(L)]; D = np.full(X.shape, 1e9); S = np.zeros(X.shape)
    for i in range(len(L)):
        d = P[i + 1] - P[i]; t = np.clip(((X - P[i, 0]) * d[0] + (Z - P[i, 1]) * d[1]) / L[i] ** 2, 0, 1); q = np.hypot(X - P[i, 0] - d[0] * t, Z - P[i, 1] - d[1] * t); m = q < D; D[m] = q[m]; S[m] = (c[i] + t[m] * L[i]) / c[-1]
    return D, S
def curve(p, n=4):
    p = np.array(p, float)
    for _ in range(n): q = np.empty((2 * len(p), 2)); q[0] = p[0]; q[-1] = p[-1]; q[1:-1:2] = p[:-1] * .75 + p[1:] * .25; q[2:-1:2] = p[:-1] * .25 + p[1:] * .75; p = q
    return p
def renormal(N, dh, k):   # tilt a normal picture (rgb = xyz) by the change in height, keeping its fine detail
    n = N[..., :3].astype(np.float64) / 127.5 - 1; y = np.maximum(n[..., 1], .05); d = nd.zoom(dh, (N.shape[0] / dh.shape[0], N.shape[1] / dh.shape[1]), order=1, grid_mode=True, mode='nearest')
    gz, gx = np.gradient(d, *k); m = (np.abs(gx) + np.abs(gz)) > 1e-4; v = np.dstack([n[..., 0] / y - gx, np.ones_like(y), n[..., 2] / y - gz]); v /= np.linalg.norm(v, axis=2, keepdims=True)
    o = N.copy(); o[..., :3][m] = np.clip(np.round((v[m] + 1) * 127.5), 0, 255); return o

# the natural low way through the range, found on the v6.6 heights
PASS = curve([(377, -402), (440, -402), (483, -367), (512, -336), (544, -306), (576, -287), (608, -284), (672, -284), (736, -293), (768, -303), (800, -315), (832, -327), (864, -347), (896, -359), (927, -355), (959, -352), (1000, -350)], 2)
RIVER = [curve([(-10, 38), (-24, 52), (-16, 68), (-36, 82), (-26, 96), (-40, 112)]),                 # the middle lake to the south-west lake
         curve([(-126, 186), (-140, 196), (-156, 190), (-172, 203), (-190, 196), (-208, 205), (-226, 194), (-252, 190)])]   # and on to the gulf
FERN = (165, -35)

P = load('paint'); T = load('tile'); SK = load('skin')
hd = pic(P['hd'])[..., :3].copy(); hz0 = pic(P['hz']); H = hdec(hz0); X0, Z0, KX, KZ, W, HH = P['HD']
X, Z = np.meshgrid(X0 + (np.arange(W) + .5) * KX, Z0 + (np.arange(HH) + .5) * KZ); K = (KX + KZ) / 2
c = hd.astype(np.float64); rng = np.random.default_rng(67); ns = nd.gaussian_filter(rng.standard_normal(H.shape), 4); ns /= ns.std(); n2 = nd.gaussian_filter(rng.standard_normal(H.shape), 1.2); n2 /= n2.std()

# 1 · water: the painted lakes and the new rivers become real water below sea level, with gentle shores
rv = np.minimum(*[line(r, X, Z)[0] for r in RIVER]) + ns * .5
lum = c @ (.3, .59, .11); wet = (c[..., 2] > c[..., 0] * 1.6) & (c[..., 2] > c[..., 1] * 1.15) & (lum < 75)
box = ss(0, 25, np.minimum.reduce([X + 285, 135 - X, Z + 110, 235 - Z]))
near = box > 0; wet = nd.binary_opening(wet, iterations=1) & near; lab, n = nd.label(wet); size = nd.sum(wet, lab, range(n + 1)); wet = wet & (size[lab] > 60) | (rv < 3.6)
sheet = nd.gaussian_filter(np.where(wet, c.sum(2) * 0 + 1., 0), 1)
do, di = nd.distance_transform_edt(~wet) * K, nd.distance_transform_edt(wet) * K
low = np.where(wet, -.4 - np.minimum(di, 6) * .45, .3 + .22 * do + .012 * do ** 2)
h = np.where(wet, np.minimum(H, low), smin(H, low, 1.5)); h = np.where(~wet, np.maximum(h, np.minimum(.4 + .12 * do, 2)), h)   # old water that no picture shows is filled
sea = (X < -215) & (Z > 95) & (H < .3); w = np.where(sea & (rv > 6), 0, box); H1 = H + (h - H) * w
deep = np.median(hd[(X > 0) & (X < 60) & (np.abs(Z - 8) < 15)], axis=0)
r = ss(4.4, 3.2, rv)[..., None]; bank = (ss(9, 4.5, rv) * (1 - r[..., 0]) * (H1 > 0))[..., None]
c = c * (1 - bank * .75) + (np.array([104, 112, 46.]) + n2[..., None] * 7) * bank * .75; c = c * (1 - r) + deep * r

# 2 · the pass: a flat valley floor that climbs to a saddle of 26, walls left as they are higher up
def carve(h, X, Z, wob):
    d, s = line(PASS, X, Z); f = np.interp(s, [0, .12, .35, .68, .85, 1], [17, 13, 16, 26, 20, 14]); d = np.maximum(d + wob, 0)
    v = f + .015 * d + 1.15 * np.maximum(d - 8, 0) ** 1.12; e = ss(0, .05, s) * ss(1, .95, s)
    return h + (smin(h, v, 6) - h) * np.where(d < 70, e, 0), d, s
H2, d, s = carve(H1, X, Z, ns * 1.6)
hx0 = pic(T['hx']); TX0, TZ0, TK, TW, TH = T['HX']; x, z = np.meshgrid(TX0 + (np.arange(TW) + .5) * TK, TZ0 + (np.arange(TH) + .5) * TK); th = hdec(hx0)
wob = nd.map_coordinates(ns, [(z - Z0) / KZ - .5, (x - X0) / KX - .5], order=1, mode='nearest') * 1.6
th2, *_ = carve(th, x, z, wob); T['hx'] = enc(henc(th2, hx0), 'PNG', optimize=True)
nx = pic(T['nx']); T['nx'] = enc(renormal(nx, th2 - th, (TH * TK / nx.shape[0], TW * TK / nx.shape[1])), 'WEBP', quality=90, exact=True)
g = (ss(13, 5, d + ns * 2.2) * ss(.02, .08, s) * ss(1, .97, s) * .9)[..., None]; c = c * (1 - g) + (np.array([58, 80, 28.]) + n2[..., None] * 8) * g
t = (ss(2.6, 1.2, line(PASS, X + ns * .8, Z)[0]) * .8)[..., None]; c = c * (1 - t) + np.array([150, 126, 82.]) * t   # the road through it

# 3 · the wood by Fernvale
def grove(X, Z, n): q = np.hypot((X - FERN[0] - 12) / 1.25, Z - FERN[1] + 15) + n * 3; return ss(24, 15, q) * ss(5.5, 9, np.hypot(X - FERN[0], Z - FERN[1]))
g = (grove(X, Z, ns) * (H2 > .5) * .88)[..., None]; c = c * (1 - g) + (np.array([38, 62, 22.]) + n2[..., None] * 7) * g
for key, size in (('tr', 3.), ('tc', 6.)):
    a = pic(SK[key])[..., :3].copy(); xx, zz = np.meshgrid(-3336 + (np.arange(a.shape[1]) + .5) * size, -2088 + (np.arange(a.shape[0]) + .5) * size); q = grove(xx, zz, 0) > .4
    if key == 'tr': a[q] = (225, 60, 0); a[line(PASS, xx, zz)[0] < 5] = 0
    else: a[nd.binary_dilation(q, iterations=2)] = (46, 76, 28)
    SK[key] = enc(a, 'WEBP', quality=92)

P['hz'] = enc(henc(H2, hz0), 'PNG', optimize=True); P['hd'] = enc(np.clip(np.round(c), 0, 255).astype(np.uint8), 'WEBP', quality=90)
nz = pic(P['nz']); P['nz'] = enc(renormal(nz, H2 - H, (HH * KZ / nz.shape[0], W * KX / nz.shape[1])), 'WEBP', quality=90)
for f, o in (('paint', P), ('tile', T), ('skin', SK)): json.dump(o, open(f'{OUT}/{f}.json', 'w'), separators=(',', ':'))
for f in ('data', 'tex', 'north'): shutil.copy(f'{IN}/{f}.json', f'{OUT}/{f}.json')
print('river height max', H2[rv < 3].max().round(2), '· pass floor max', np.interp(0, [0], [H2[d < 3].max()]).round(1), '· tile', th2[line(PASS, x, z)[0] < 3].max().round(1), '· Fernvale', H2[int((FERN[1] - Z0) / KZ), int((FERN[0] - X0) / KX)].round(1))
