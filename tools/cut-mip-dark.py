#!/usr/bin/env python3
"""v98.1726 · Mip's shadow form (big, fierce): cuts D1 (2x1 portraits), D2 (2x2 front) and D3 (2x2 rear), flat #00FF00.
Run from the repo root:  python3 tools/cut-mip-dark.py <folder with D1.png D2.png D3.png>      needs: Pillow numpy scipy
Writes portraits mip-dark / mip-waver, the battle sheet (4x2: ready · wind-up · strike · hit, front row then rear row, turned to face right),
the two still pictures and the card picture, and brings the mipDark rows of both asset lists up to date (then run build-play-manifest.cjs)."""
import json, re, sys
import numpy as np
from PIL import Image, ImageFilter, ImageOps
from scipy import ndimage as nd
A, IN = 'assets/', sys.argv[1] + '/'
C, FOOT = 640, .95                      # cell of the battle sheet · ground line inside it


def key(im):
    c = np.asarray(im.convert('RGB')).astype(np.float32); r, g, b = c[..., 0], c[..., 1], c[..., 2]
    k = g - np.maximum(r, b); a = np.clip(1 - (k - 8) / 192, 0, 1); a[k > 235] = 0
    lab, _ = nd.label(a > .5); sz = np.bincount(lab.ravel()); sz[0] = 0; keep = nd.binary_dilation(lab == sz.argmax(), iterations=3)
    a = np.where(nd.binary_dilation(a < .02, iterations=4), a, np.where(k > 60, a, 1.)) * keep; q = np.maximum(a, .05)
    r2, b2 = r / q, b / q; g2 = np.minimum((g - (1 - a) * 255) / q, np.maximum(r2, b2)); s = a < 1
    F = np.dstack([np.where(s, r2, r), np.where(s, g2, np.minimum(g, np.maximum(r, b))), np.where(s, b2, b)]).clip(0, 255)
    p = Image.fromarray(np.dstack([F, a * 255]).astype(np.uint8)); return p.crop(p.getchannel('A').point(lambda v: 255 * (v > 20)).getbbox())


def cells(name, cols, rows):
    im = Image.open(IN + name); w, h = im.width // cols, im.height // rows
    return [key(im.crop((x * w, y * h, x * w + w, y * h + h))) for y in range(rows) for x in range(cols)]


def put(p, side, k, foot):
    p = p.resize((round(p.width * k), round(p.height * k)), 3); out = Image.new('RGBA', (side, side)); assert p.width <= side and p.height <= side * foot, p.size
    out.paste(p, ((side - p.width) // 2, round(side * foot) - p.height)); return out


por = cells('D1.png', 2, 1)
for n, p in zip(('dark', 'waver'), por): put(p, 1000, 1, .992).save(A + f'portraits/mip-{n}.webp', quality=92, method=6)

poses = [cells('D2.png', 2, 2), cells('D3.png', 2, 2)]; k = min(C * .96 / max(p.width for r in poses for p in r), C * .92 / max(p.height for r in poses for p in r)); print('scale', round(k, 3))
sheet, bar = Image.new('RGBA', (C * 4, C * 2)), []
for y, row in enumerate(poses):
    for x, p in enumerate(row): sheet.paste(ImageOps.mirror(put(p, C, k, FOOT)), (x * C, y * C))
    bar.append(round(row[0].height * k / C + .05, 4)); put(row[0], 512, k * 512 / C, FOOT).save(A + f"enemies/mipDark{'-back' if y else ''}.webp", quality=92, method=6)
sheet.save(A + 'enemies/new-art/mipDark-poses.webp', quality=92, method=6)

bg = Image.open(A + 'scenes/dialogue/deep-mine.webp').convert('RGB'); s = bg.height; bg = bg.crop(((bg.width - s) // 2, 0, (bg.width + s) // 2, s)).resize((512, 512), 3).filter(ImageFilter.GaussianBlur(3)).point(lambda v: int(v * .62))
p = por[0].copy(); p.thumbnail((486, 486)); x, y = (512 - p.width) // 2, 488 - p.height
sh = Image.new('L', (512, 512)); sh.paste(p.getchannel('A').resize((p.width, 60)), (x, 440)); bg.paste((4, 2, 8), (0, 0), sh.filter(ImageFilter.GaussianBlur(14)).point(lambda v: int(v * .8)))
bg.paste(p, (x, y), p); bg.save(A + 'cards/portraits/en-mipDark.webp', quality=90, method=6)

COL = {'idle': 0, 'walk': 0, 'windup': 1, 'strike': 2, 'cast': 2, 'hit': 3}
def fix(d):
    n = 0
    for a in d['assets']:
        if a.get('enemy') == 'mipDark':
            y = int(a['view'] == 'NE'); a.update(size=[C * 4, C * 2], frameSize=[C, C], barHeight=bar[y], artRevision='v98.1726'); a['animation'].update(columns=4, regions=[[COL[a['pose']] * C, y * C, C, C]]); n += 1
        elif a['id'] in ('enemy-mipDark', 'enemy-mipDark-back', 'enemy-portrait-mipDark'): a['artRevision'] = 'v98.1726'; n += 1
    return n
raw = open('data/asset-manifest.json').read(); d = json.loads(raw); ind = 1 if raw[2:4] == ' "' else None; print(fix(d)); open('data/asset-manifest.json', 'w').write(json.dumps(d, ensure_ascii=False, indent=ind) + ('\n' if raw.endswith('\n') else ''))
raw = open('js/asset-manifest.js').read(); i = raw.index('window.ASSET_MANIFEST=') + 22; d, e = json.JSONDecoder().raw_decode(raw[i:]); print(fix(d)); open('js/asset-manifest.js', 'w').write(raw[:i] + json.dumps(d, ensure_ascii=False, separators=(',', ':')) + raw[i + e:])
