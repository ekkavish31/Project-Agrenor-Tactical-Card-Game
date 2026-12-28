#!/usr/bin/env python3
"""Cuts the companions' four-picture attack sheets (<key>-<front|rear|heal>.png, 2 x 2: wind-up, swing, hit, follow-through (Bram: ready, wind-up, hit, follow-through) · heal: prayer, release, rear prayer, rear release;
flat #00FF00 or #FF00FF) into assets/tactics/companion-attacks/<key>/<set>-<1..4>.webp (rear: <set>-ne-<1..4>.webp · heal: heal-<sw|ne>-<1..2>.webp).
Run from the repo root:  python3 tools/cut-companion-attacks.py <folder with the sheets>
WHO = the size of one sheet pixel (head and body matched to the standing picture), the canvas and the set. The lowest foot stands at 93.75 % of the canvas.
Canvas 480 = a raised fist or a long lunge needs room: such a picture has the factor 1.25 in js/character-scale-adjust-data.js (frame).
"""
import importlib.util
import os
import sys
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from PIL import Image

spec = importlib.util.spec_from_file_location('victory', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cut-victory-poses.py'))
victory = importlib.util.module_from_spec(spec)
spec.loader.exec_module(victory)
WHO = {'bram': (.54, 480, 'slash2'), 'kier': (.465, 384, 'slash'), 'luna': (.53, 384, 'thrust2'), 'mil': (.50, 384, 'thrust'), 'sigrid': (.54, 480, 'slash2'),
       'nadia': (.465, 384, 'thrust'), 'olwen': (.48, 384, 'thrust2'), 'orla': (.51, 384, 'thrust2')}
# colours that drifted from the standing picture: only the tint at each brightness is brought back · 'hair' = only the lilac hair
TINT = {'luna-rear': ('assets/tactics/luna_ne_idle.webp', 'hair'), 'orla-rear': ('assets/village-town/npc/orla/ne-stand.webp', None)}
# the head drawn too small for the body: made larger evenly round the chin · x, y of its middle in each cell, how much larger
HEAD = {'bram-front': (1.13, [(365, 200), (395, 237), (275, 232), (264, 232)]), 'bram-rear': (1.13, [(403, 192), (426, 205), (467, 219), (499, 243)])}
OUT = os.environ.get('OUT', 'assets/tactics/companion-attacks')


def tint(im, ref, part):
    def split(i):
        a = np.asarray(i.convert('RGBA')).astype(np.float32)
        c, on = a[..., :3], a[..., 3] > 200
        r, g, b = c[..., 0], c[..., 1], c[..., 2]
        w = np.clip((np.minimum(r, b) - g - 6) / 14, 0, 1) if part == 'hair' else np.ones_like(r)
        return a, c @ np.array([.3, .59, .11], np.float32), w, on & (w > .9)
    a, lum, w, on = split(im)
    b, lum2, _, on2 = split(Image.open(ref))
    at, off = np.arange(12, 250, 16), []
    for v in at:
        p, q = on & (abs(lum - v) < 16), on2 & (abs(lum2 - v) < 16)
        off.append((b[q][:, :3] - lum2[q][:, None]).mean(0) - (a[p][:, :3] - lum[p][:, None]).mean(0) if p.sum() > 200 and q.sum() > 60 else [np.nan] * 3)
    off = np.array(off)
    ok = ~np.isnan(off[:, 0])
    for c in range(3):
        a[..., c] += np.interp(lum, at[ok], off[ok, c]) * w
    return Image.fromarray(np.clip(a, 0, 255).round().astype(np.uint8), 'RGBA')


def larger(im, m, cx, cy, r=68):
    """m times larger inside the head, fading out just beyond it; what lies further away does not move"""
    a = np.asarray(im).astype(np.float32)
    a[..., :3] *= a[..., 3:] / 255
    y, x = np.mgrid[:a.shape[0], :a.shape[1]].astype(np.float32)
    px, py = cx, cy + r
    f = np.clip((np.hypot(x - cx, y - (cy - r * (m - 1))) / r - 1.12) / .62, 0, 1)
    z = 1 + (m - 1) * (1 - f * f * (3 - 2 * f))
    u, v = np.clip(px + (x - px) / z, 0, a.shape[1] - 1.01), np.clip(py + (y - py) / z, 0, a.shape[0] - 1.01)
    i, j = u.astype(int), v.astype(int)
    u, v = (u - i)[..., None], (v - j)[..., None]
    o = (a[j, i] * (1 - u) + a[j, i + 1] * u) * (1 - v) + (a[j + 1, i] * (1 - u) + a[j + 1, i + 1] * u) * v
    o[..., :3] *= 255 / np.maximum(o[..., 3:], 1)
    return Image.fromarray(np.clip(o, 0, 255).round().astype(np.uint8), 'RGBA')


def job(args):
    src, key, view = args
    k, size, name = WHO[key]
    path = f'{src}/{key}-{view}.png'
    if os.path.exists(path):
        sheet = Image.open(path).convert('RGB')
        im = victory.rim(victory.cut.key(sheet), sheet.getpixel((2, 2))[1] > 128)
        if f'{key}-{view}' in TINT:
            im = tint(im, *TINT[f'{key}-{view}'])
        h, foot_y = im.width // 2, size * .9375
        for i in range(4):
            c = im.crop((i % 2 * h, i // 2 * h, i % 2 * h + h, i // 2 * h + h))
            if f'{key}-{view}' in HEAD:
                m, at = HEAD[f'{key}-{view}']
                c = larger(c, m, *at[i])
            on = np.asarray(c.getchannel('A')) > 60
            foot = int(np.where(on.any(1))[0].max())
            rear = view == 'rear' or view == 'heal' and i > 1
            fx = np.where(on[foot - (110 if rear else 60):foot + 1].any(0))[0]
            s = c.resize((round(h * k),) * 2, Image.LANCZOS)
            box = Image.fromarray(((np.asarray(s.getchannel('A')) > 20) * 255).astype(np.uint8)).getbbox()
            x, y = round(size / 2 - (fx.min() + fx.max()) / 2 * k), round(foot_y - foot * k)
            x = max(2 - box[0], min(size - 2 - box[2], x))
            if box[1] + y < 0 or box[2] - box[0] > size - 4:
                print('CUT OFF', key, view, i + 1, box)
            out = Image.new('RGBA', (size, size))
            out.paste(s, (x, y))
            file = f'heal-{"ne" if rear else "sw"}-{i % 2 + 1}' if view == 'heal' else f'{name}{"-ne" if rear else ""}-{i + 1}'
            os.makedirs(f'{OUT}/{key}', exist_ok=True)
            out.save(f'{OUT}/{key}/{file}.webp', quality=92, method=6)
        print(key, view)


def main(src):
    with ProcessPoolExecutor(4) as pool:
        list(pool.map(job, [(src, key, view) for key in WHO for view in ('front', 'rear', 'heal')]))


if __name__ == '__main__':
    main(sys.argv[1])
