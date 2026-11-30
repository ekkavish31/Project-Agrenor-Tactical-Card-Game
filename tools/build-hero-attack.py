#!/usr/bin/env python3
"""v98.1205 · slices the user's hero ATTACK sheets (4 poses per sheet, transparent background, no weapon) into 384×384 frames for the game.
   python3 tools/build-hero-attack.py <sheet.webp> <out-prefix>      e.g.  … slash  → assets/characters/hero-male/attack/slash-1.webp … slash-4.webp
   Every frame is scaled by ONE factor (the existing hero's height ≈ 320 px of the 384 frame) and stood on the same ground line (y = 362) with the centre of the BOOTS on x = 192,
   so the frames of an attack line up with each other and with the other hero pictures. """
import sys, os, numpy as np
from PIL import Image
src, name = sys.argv[1], sys.argv[2]
OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'characters', 'hero-male', 'attack'); os.makedirs(OUT, exist_ok=True)
a = np.array(Image.open(src).convert('RGBA')); al = a[..., 3] > 24
col = al.any(axis=0); runs = []; st = None
for x, v in enumerate(col):
    if v and st is None: st = x
    if not v and st is not None: runs.append((st, x - 1)); st = None
if st is not None: runs.append((st, len(col) - 1))
cells = []
for r in runs:
    if cells and r[0] - cells[-1][1] < 25: cells[-1] = (cells[-1][0], r[1])
    else: cells.append(r)
assert len(cells) == 4, cells
H = max(int(np.nonzero(al[:, c0:c1 + 1].any(axis=1))[0][-1] - np.nonzero(al[:, c0:c1 + 1].any(axis=1))[0][0]) for c0, c1 in cells)
K = 320.0 / H
for i, (c0, c1) in enumerate(cells, 1):
    sub = al[:, c0:c1 + 1]; ys = np.nonzero(sub.any(axis=1))[0]; y0, y1 = ys[0], ys[-1]
    # boots centre = centre of mass of the lowest 14 % of the figure
    band = sub[int(y1 - (y1 - y0) * .14):y1 + 1]; xs = np.nonzero(band.any(axis=0))[0]; bx = c0 + (xs.min() + xs.max()) / 2
    im = Image.fromarray(a[y0:y1 + 1, c0 - 20:c1 + 21] if c0 >= 20 else a[y0:y1 + 1, c0:c1 + 1]); ox = (c0 - 20 if c0 >= 20 else c0)
    im = im.resize((max(1, round(im.width * K)), max(1, round(im.height * K))), Image.LANCZOS)
    canvas = Image.new('RGBA', (384, 384), (0, 0, 0, 0))
    px = round(192 - (bx - ox) * K); py = round(362 - im.height)
    canvas.alpha_composite(im, (max(0, px), max(0, py))) if px >= 0 and py >= 0 else canvas.paste(im, (px, py), im)
    canvas.save(os.path.join(OUT, f'{name}-{i}.webp'), quality=92, method=6)
    print(name, i, 'K=%.3f' % K, 'placed', px, py, im.size)
