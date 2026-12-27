#!/usr/bin/env python3
"""Cuts the portrait sheets of the town people (flat #00FF00 or #FF00FF background) into assets/portraits/local/<name>-<mood>.webp.
Run from the repo root:  python3 tools/cut-local-portraits.py <folder with the sheets A01.png … D1.png>
A sheet of four moods shows neutral · happy · angry · worry; the other sheets show one person per cell (neutral).
Every picture of one person is cut to the same frame, so the figure does not move when the mood changes.
"""
import os
import sys
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from PIL import Image, ImageFilter

OUT = 'assets/portraits/local'
MOODS = ['neutral', 'happy', 'angry', 'worry']
ONE = {'A01': 'renald', 'A02': 'ivy', 'A03': 'anna', 'A04': 'odric', 'A05': 'greta', 'A06': 'fergus', 'A07': 'harold', 'A08': 'odette', 'A09': 'silas', 'A10': 'rowland',
       'A11': 'toby', 'A12': 'telma', 'A13': 'bodil', 'A14': 'warden', 'A15': 'wharf', 'A16': 'foreman', 'A17': 'granny', 'A18': 'elder', 'A19': 'rafter'}
MANY = {'B1': ['surveyor', 'keeper', 'carter', 'seedman'], 'B2': ['millboss', 'diver', 'scout', 'trader'], 'C1': ['valen', 'marla', 'selda', 'halda'], 'C2': ['ingvar', 'signe', 'brann', 'sanna'],
        'C3': ['edrin', 'meril', 'benedict', 'sabine'], 'C4': ['damien', 'lis'], 'D1': [None, 'gareth', 'oswin', 'nyla']}
# D1's first cell (Frida) is not used: the registrar already has four painted faces, assets/portraits/story/clerk-*.webp
MARGIN = 14   # empty rows kept over the hair
EDGE = 6      # only pixels this close to the background are made see-through, so purple or green cloth stays solid


def key(im):
    """the sheet without its flat background (soft edges, no coloured rim)"""
    p = np.asarray(im.convert('RGB')).astype(np.int16)
    green = p[2, 2, 1] > 128
    r, g, b = p[..., 0], p[..., 1], p[..., 2]
    spill = g - np.maximum(r, b) if green else np.minimum(r, b) - g   # 255 = pure background
    core = Image.fromarray(((spill > 190) * 255).astype(np.uint8))
    near = (np.asarray(core.filter(ImageFilter.MaxFilter(EDGE * 2 + 1))) > 0) | (spill > (70 if green else 115))   # + small gaps between locks of hair, lenses of glasses
    near = np.asarray(Image.fromarray((near * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))) > 0
    share = np.where(near, np.clip((spill - 10) / 215, 0, 1), 0)      # how much background is in the pixel
    share[spill > 225] = 1
    a = 1 - share
    back = np.array([0, 255, 0] if green else [255, 0, 255])
    rgb = (p - share[..., None] * back) / np.maximum(a, .08)[..., None]
    rgb = np.clip(rgb, 0, 255)
    if green:   # what is left of the tint on the rim
        rgb[..., 1] = np.where(near, np.minimum(rgb[..., 1], np.maximum(rgb[..., 0], rgb[..., 2]) + 4), rgb[..., 1])
    else:
        over = np.where(near, np.maximum(np.minimum(rgb[..., 0], rgb[..., 2]) - rgb[..., 1] - 20, 0), 0)
        rgb[..., 0] -= over
        rgb[..., 2] -= over
    return Image.fromarray(np.dstack([rgb, a * 255]).round().astype(np.uint8), 'RGBA')


def cut_sheet(job):
    path, cells, same = job
    im = key(Image.open(path))
    rows = 2 if len(cells) == 4 else 1
    w, h = im.width // 2, im.height // rows
    cut = [im.crop((i % 2 * w, i // 2 * h, i % 2 * w + w, i // 2 * h + h)) for i in range(len(cells))]
    tops = [c.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()[1] for c in cut]
    for c, (name, mood), t in zip(cut, cells, tops):
        if not name:
            continue
        top = max(0, (min(tops) if same else t) - MARGIN)
        c = c.crop((0, top, w, h))
        if w > 512:
            c = c.resize((512, round(c.height * 512 / w)), Image.LANCZOS)
        c.save(f'{OUT}/{name}-{mood}.webp', quality=88, method=4)


def main(folder):
    os.makedirs(OUT, exist_ok=True)
    jobs = [(k, [(n, m) for m in MOODS], True) for k, n in ONE.items()] + [(k, [(n, 'neutral') for n in v], False) for k, v in MANY.items()]
    with ProcessPoolExecutor() as pool:
        list(pool.map(cut_sheet, [(os.path.join(folder, k + '.png'), cells, same) for k, cells, same in jobs]))
    print(len(os.listdir(OUT)), 'pictures')


if __name__ == '__main__':
    main(sys.argv[1])
