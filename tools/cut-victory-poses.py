#!/usr/bin/env python3
"""Cuts the companions' victory sheets (win-<key>.png: left = front SW, right = rear NE, flat #00FF00 or #FF00FF) into assets/tactics/<key>_<sw|ne>_victory.webp.
Run from the repo root:  python3 tools/cut-victory-poses.py <folder with the sheets>
The canvas is 480 px (CHEER_K = 1.25 × the 384 px of the standing pictures) so the raised arm fits, the figure itself is as big as in the standing picture, the feet stand at 93.75 %.
Prints the raised fist of every picture, as HOLD in js/weapon-anchors.js wants it (seen facing right).
"""
import importlib.util
import os
import sys

import numpy as np
from PIL import Image

spec = importlib.util.spec_from_file_location('cut', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cut-local-portraits.py'))
cut = importlib.util.module_from_spec(spec)
spec.loader.exec_module(cut)
# size of one sheet pixel: head and body matched to the standing picture · x of the head in the two cells (the arm is looked for beside it)
WHO = {'bram': (.405, 522, 478), 'kier': (.352, 522, 486), 'mil': (.392, 465, 522), 'luna': (.404, 496, 504), 'sigrid': (.411, 483, 543), 'ren': (.413, 530, 517),
       'nadia': (.4, 496, 517), 'orla': (.392, 496, 543), 'berg': (.354, 488, 517), 'olwen': (.387, 601, 387)}
N, FOOT = 480, 450


def rim(im, green):
    """the last tint of the background, on the two outer pixels only"""
    a = np.asarray(im).astype(np.float32).copy()
    solid = Image.fromarray(((a[..., 3] > 200) * 255).astype(np.uint8))
    edge = np.asarray(solid.filter(cut.ImageFilter.MinFilter(7))) == 0
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    if green:
        a[..., 1] = np.where(edge, np.minimum(g, np.maximum(r * .9, b)), g)
    else:
        over = np.where(edge, np.maximum(np.minimum(r, b) - g, 0), 0)
        a[..., 0], a[..., 2] = r - over, b - over
    return Image.fromarray(a.round().astype(np.uint8), 'RGBA')


def main(src):
    for key, (k, *head) in WHO.items():
        sheet = Image.open(f'{src}/win-{key}.png').convert('RGB')
        im = rim(cut.key(sheet), sheet.getpixel((2, 2))[1] > 128)
        half, fists = im.width // 2, []
        for j, d in enumerate(('sw', 'ne')):
            c = im.crop((j * half, 0, j * half + half, im.height))
            on = np.asarray(c.getchannel('A')) > 60
            foot = int(np.where(on.any(1))[0].max())
            fx = np.where(on[foot - 45:foot + 1].any(0))[0]
            cx = (fx.min() + fx.max()) / 2
            arm = on.copy()
            if j == 0:
                arm[:, head[0] - 100:] = False
            else:
                arm[:, :head[1] + 100] = False
            top = int(np.where(arm.any(1))[0].min())
            row = np.where(arm[top + 10:top + 50].any(0))[0]
            hx, hy = (row.min() + row.max()) / 2, top + 33
            x, y = N / 2 + (hx - cx) * k, FOOT + (hy - foot) * k
            fists.append([round(float(1 - x / N if j == 0 else x / N), 3), round(float(y / N), 3)])
            s = c.resize((round(half * k), round(im.height * k)), Image.LANCZOS)
            out = Image.new('RGBA', (N, N))
            out.paste(s, (round(N / 2 - cx * k), round(FOOT - foot * k)))
            out.save(f'assets/tactics/{key}_{d}_victory.webp', quality=92, method=6)
        print(key, fists)


if __name__ == '__main__':
    main(sys.argv[1])
