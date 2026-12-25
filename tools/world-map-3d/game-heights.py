#!/usr/bin/env python3
"""Cuts the heights of the 3D world map (v6.9) for the map in the game → data/world-r20/heights.bin.gz (read by js/world3d/land.js)
   python3 tools/world-map-3d/game-heights.py <folder with paint.json north.json tile.json skin.json>   (project files world-map-3d/sources-v6.9)
   The same mix of height pictures as heightAt in world-map-3d.src.html (gxAt · pzAt0). Approved for the repo by the user, 24 Dec 2026.
   Units of the game's map: a hex is 2 wide, rows 1.732 apart, hex 0,0 of js/world-norchorthal-k2.js at 0,0 · one unit = 4.3575 km.
   File (gzip): u32 length of the JSON head · head {near, far: {x0, z0, s, w, h}, unit} · near then far, int16 in 0.01, each number stored as the step from the one before it in its row, all low bytes first, then all high bytes."""
import base64, gzip, io, json, os, struct, sys, numpy as np
from PIL import Image
D = sys.argv[1]; J = {n: json.load(open(f'{D}/{n}.json')) for n in ('paint', 'north', 'tile', 'skin')}; P, N, T, U = J['paint'], J['north'], J['tile'], J['skin']
im = lambda s: np.asarray(Image.open(io.BytesIO(base64.b64decode(s.split(',')[1]))).convert('RGB')).astype(np.float32)
H16 = lambda a: (a[..., 0] * 256 + a[..., 1]) / 65535 * 146 - 6
def bil(A, x0, z0, kx, kz, X, Z):
    h, w = A.shape; fx = np.clip((X - x0) / kx - .5, 0, w - 1.001); fz = np.clip((Z - z0) / kz - .5, 0, h - 1.001); i = fx.astype(int); j = fz.astype(int); a = fx - i; b = fz - j
    return (A[j, i] * (1 - a) + A[j, i + 1] * a) * (1 - b) + (A[j + 1, i] * (1 - a) + A[j + 1, i + 1] * a) * b
def sm(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
mix = lambda a, b, t: a + (b - a) * t; inside = lambda X, Z, x, z, w, h: (X >= x) & (Z >= z) & (X <= x + w) & (Z <= z + h)
def height(X, Z):
    x, z, k, _, _ = P['GH']; h = bil(H16(im(P['hg'])), x, z, k, k, X, Z)
    x, z, k, w, hh = N['HN']; a = im(N['hn']); e = sm(0, 15, np.minimum.reduce([X - x, x + w * k - X, Z - z, z + hh * k - Z])); wm = e * bil(a[..., 2] / 255, x, z, k, k, X, Z); h = mix(h, bil(H16(a), x, z, k, k, X, Z), wm)
    x, z, k, w, hh = N['FD']; a = im(N['nf']); wt = bil(a[..., 2] / 255, x, z, k, k, X, Z) * inside(X, Z, x, z, w * k, hh * k); sd = bil(a[..., 0] / 4 - a[..., 1] / 8, x, z, k, k, X, Z)
    low = np.minimum(h, np.maximum(-5, -.3 + .45 * sd)); aa = 1 + 3 * wm; h2 = np.maximum(h, .25 + .08 * sd); q = .5 + aa * (.25 * sd + .03 * sd * sd); t = np.clip(.5 + .5 * (q - h2) / 1.5, 0, 1); h = mix(h, np.where(sd <= 0, low, mix(q, h2, t) - 1.5 * t * (1 - t)), wt)
    x, z, k, w, hh = U['WB']; a = im(U['wh']); h = mix(h, bil(H16(a), x, z, k, k, X, Z), bil(a[..., 2] / 255, x, z, k, k, X, Z) * inside(X, Z, x, z, w * k, hh * k))
    x, z, kx, kz, w, hh = P['HD']; h = mix(h, bil(H16(im(P['hz'])), x, z, kx, kz, X, Z), sm(0, 30, np.minimum.reduce([X - x, x + w * kx - X, z + hh * kz - Z])) * sm(0, 150, Z - z))
    x, z, k, w, hh = T['HX']; a = im(T['hx']); return mix(h, bil(H16(a), x, z, k, k, X, Z), bil(a[..., 2] / 255, x, z, k, k, X, Z) * inside(X, Z, x, z, w * k, hh * k))
km = lambda x, z: ((x / 2 + .5) / 2 * 17.43 - 1043.3, ((z / 3 ** .5 + .5) / 2 + 8) * 15.095 - 1074.1)
G = {'near': dict(x0=-20, z0=-20, s=.5, w=1049, h=801), 'far': dict(x0=-240, z0=-240, s=4, w=241, h=211)}; body = b''
for g in G.values():
    X, Z = np.meshgrid(g['x0'] + np.arange(g['w']) * g['s'], g['z0'] + np.arange(g['h']) * g['s']); v = np.round(height(*km(X, Z)) * 100).astype(np.int32); print(g, v.min() / 100, v.max() / 100)
    d = np.diff(v, axis=1, prepend=0).astype(np.int16).view(np.uint16); body += (d & 255).astype(np.uint8).tobytes() + (d >> 8).astype(np.uint8).tobytes()
head = json.dumps({**G, 'unit': .01, 'from': 'v6.9'}).encode(); head += b' ' * (-len(head) % 4)
out = os.path.join(os.path.dirname(__file__), '../../data/world-r20/heights.bin.gz'); open(out, 'wb').write(gzip.compress(struct.pack('<I', len(head)) + head + body, 9, mtime=0)); print(os.path.getsize(out) // 1024, 'KB')
