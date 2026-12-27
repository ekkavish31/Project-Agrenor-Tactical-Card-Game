#!/usr/bin/env python3
"""Pictures of the off-hand system, made from art that already exists (no new drawing).
  python3 tools/build-offhand-art.py            (run once from the repo root; the asset repo is the folder assets/)
1. hero-male stance dual (SW): where the purple second blade was taken out the cloak had a slit; it is closed with the colours round it, so a knife,
   shorter than that blade, does not leave it open. (Shield, book and orb cover their own holes.)
2. hero-female: source-hd/heroine-offhand/* -> characters/hero-female/stance/*, haze round the figure removed, feet on the same line as her other stances.
3. tactics/orb.webp (the artist's orb out of the orb stance) and tactics/shield-back.webp (the inside of the wooden shield)."""
import os
import numpy as np
from PIL import Image, ImageFilter
A = 'assets/'
KINDS = ('dual', 'one-hand-shield', 'one-hand-tome', 'one-hand-orb')
save = lambda im, p: im.save(A + p, 'WEBP', quality=92, alpha_quality=100, method=6)


def grow(m, n):
    return np.array(Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.MaxFilter(n))) > 127


def fill(rgba, hole):
    """close `hole` with the average of the known neighbours, ring by ring"""
    p = rgba.astype(float); known = (p[..., 3] > 200) & ~hole; todo = hole & ~known
    while todo.any():
        s = np.zeros(p.shape[:2] + (3,)); n = np.zeros(p.shape[:2])
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                k = np.roll(known, (dy, dx), (0, 1)); s += np.roll(p[..., :3], (dy, dx), (0, 1)) * k[..., None]; n += k
        ring = todo & (n > 0)
        if not ring.any(): break
        p[ring, :3] = s[ring] / n[ring][:, None]; p[ring, 3] = 255; known |= ring; todo &= ~ring
    return p.round().clip(0, 255).astype('uint8')


f = 'characters/hero-male/stance/dual-sw'
im = np.array(Image.open(A + f + '.webp').convert('RGBA')); purple = np.array(Image.open(A + f + '-grip.webp').convert('RGBA'))[..., 3] > 20
purple[:, :256] = False; closed = ~grow(~grow(im[..., 3] > 128, 31), 31)      # the second blade only, and only where the cloak was
save(Image.fromarray(fill(im, grow(purple, 5) & closed & (im[..., 3] < 250))), f + '.webp')
for k in KINDS:
    for d in ('sw', 'ne'):
        p = np.array(Image.open(f'{A}source-hd/heroine-offhand/{k}-{d}.webp').convert('RGBA')); a = p[..., 3].astype(float)
        p[..., 3] = ((a - 60) / 195 * 255).clip(0, 255); p[p[..., 3] == 0] = 0
        foot = np.where((p[..., 3] > 128).any(1))[0].max()
        out = Image.new('RGBA', (384, 384)); out.paste(Image.fromarray(p), (0, 359 - foot)); save(out, f'characters/hero-female/stance/{k}-{d}.webp')

orb = Image.open(A + 'characters/hero-male/stance/orb-sw-grip.webp').convert('RGBA').crop((102, 108, 133, 139))
save(orb.resize((96, 96), Image.LANCZOS), 'tactics/orb.webp')

sh = np.array(Image.open(A + 'tactics/shield.webp').convert('RGBA')); h, w = sh.shape[:2]; yy, xx = np.mgrid[:h, :w]
cx, cy, r = .612 * w, .476 * h, .20 * w                     # the iron boss
boss = ((xx - cx) / r) ** 2 + ((yy - cy) / (r * 1.12)) ** 2 < 1; back = sh.copy()
for x in range(w):                                          # planks over the boss: a short piece above and below it, mirrored to and fro, one fading into the other
    ys = np.where(boss[:, x])[0]
    if not len(ys): continue
    t, u, m = ys[0] - 2, ys[-1] + 2, 22
    wave = lambda d: np.abs((d + m) % (2 * m) - m)
    k = ((ys - t) / (u - t))[:, None]
    back[ys, x] = (sh[t - wave(ys - t), x] * (1 - k) + sh[u + wave(u - ys), x] * k).round()
back[..., :3] = (back[..., :3] * np.array([.70, .68, .68])).astype('uint8')
save(Image.fromarray(back[:, ::-1]), 'tactics/shield-back.webp')
print('off-hand pictures written')
