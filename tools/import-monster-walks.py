#!/usr/bin/env python3
"""v98.1738 · walks of twelve monsters (the user's sheets, 28 Dec 2026): sheets -> assets/enemies/walk/ and `enemy-anim-<kind>-<view>-walk` in the manifests.

python3 tools/import-monster-walks.py <folder with the sheets>     (then: node tools/build-play-manifest.cjs)

A sheet is 4 pictures of 512x512 (a long step, the standing picture, a lifted leg, the standing picture). Every monster fills its square there, so drawn as they are a small one
(the hog, the leech) would swell to nearly twice its size when it starts to walk, and the bodies in the four pictures are not equally large nor in the same place.
Here each picture gets a size and a pivot of its own, measured against the standing picture of the game (assets/enemies/<kind>[-back].webp, 512x768, drawn mirrored for SE / NE):
  picture 2 lies exactly on the standing picture; in the others the head keeps the size and the place it has in picture 2, and the feet stay on the ground line.
Q  = size of the wolf in picture 2 ÷ in the standing picture (his picture 2 is another pose; for the others the two pictures are the same and it is measured)
FR = {kind: {view: [(size, dx) of picture 1, 3, 4]}} · size of the body ÷ picture 2, dx = how far the head stands to the right of where it is in picture 2 (px of the sheet)"""
import json, os, sys
import numpy as np
from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SAME = (1, 0)
NAME = {'blightWolf': 'หมาป่าทมิฬ', 'blightBat': 'ค้างคาวทมิฬ', 'nulethSoldier': 'ทหารลาดตระเวนนูเลท', 'blightApe': 'ลิงทมิฬ', 'charger': 'หมูป่าพุ่งชน', 'forestBear': 'หมีป่า',
        'iceStag': 'กวางหิมะเขาน้ำแข็ง', 'thornHog': 'เม่นหนามเหล็ก', 'swampCroc': 'จระเข้บึง', 'leech': 'ปลิงยักษ์', 'sandCrab': 'ปูก้ามยักษ์', 'sandCentipede': 'ตะขาบทราย'}
MS = {'blightWolf': 65, 'blightBat': 45, 'nulethSoldier': 70, 'blightApe': 65, 'charger': 58, 'forestBear': 80, 'iceStag': 70, 'thornHog': 65, 'swampCroc': 80, 'leech': 95, 'sandCrab': 65, 'sandCentipede': 55}
Q = {'blightWolf': {'se': (.82, 12), 'ne': (.78, 5)}}
FR = {
    'blightWolf': {'se': [(.97, -3), (.97, -2), (1, -1)], 'ne': [(1.08, -1), (1.08, 0), SAME]},
    'blightBat': {'se': [(.8, 0), (.8, 0), SAME], 'ne': [(.8, 0), (.8, 0), SAME]},
    'nulethSoldier': {'se': [(1, 5), (1, 0), (1, 5)], 'ne': [(1, 0), (1, 0), SAME]},
    'blightApe': {'se': [(1, 8), (1, 14), (1, 6)], 'ne': [(1, -10), (1, -6), (1, -8)]},
    'charger': {'se': [(1.04, 13), (1.04, 13), SAME], 'ne': [(1.04, -2), (1.05, 10), SAME]},
    'forestBear': {'se': [(1.02, 17), (1.03, 7), SAME], 'ne': [(.98, 2), (.98, 4), SAME]},
    'iceStag': {'se': [(1.04, 13), (1.05, 8), SAME], 'ne': [(1, -2), (1.02, 3), SAME]},
    'thornHog': {'se': [(1.06, 3), (1.06, 8), SAME], 'ne': [(1.08, 11), (1.07, 18), SAME]},
    'swampCroc': {'se': [(1.06, 8), (1.04, 37), SAME], 'ne': [(1.02, 10), (1, 40), SAME]},
    'leech': {'se': [SAME, SAME, SAME], 'ne': [SAME, SAME, SAME]},
    'sandCrab': {'se': [(1.04, -11), (1.05, 10), SAME], 'ne': [(.92, -10), (.92, -2), SAME]},
    'sandCentipede': {'se': [(.94, -8), (.94, 3), SAME], 'ne': [(.94, -7), (.98, 11), SAME]},
}
FEET = {'blightBat': {'se': 383, 'ne': 372}}   # picture 3 of the bat: its wings hang lower than its feet, so the line it flies on is given (px of the sheet)
FOOT = {'leech'}   # it crawls on its foot: that stays in place, not the head


def box(im, part=0):
    a = np.asarray(im)[..., 3] > 24
    y = np.where(a.any(1))[0]
    a = a[int(y[-1] - (y[-1] - y[0]) * part):] if part else a
    x = np.where(a.any(0))[0]
    return int(x[0]), int(y[0]), int(x[-1]) + 1, int(y[-1]) + 1


def light(im):
    a = np.asarray(im).astype(np.float32)
    return a[a[..., 3] > 200][:, :3].mean()


def head(im, b):   # middle of the right half of the upper part = the head (every sheet looks to the right)
    a = np.asarray(im)[b[1]:b[1] + int((b[3] - b[1]) * .45), :, 3] > 60
    x = np.where(a.any(0))[0]
    return (x[0] + (x[-1] - x[0]) * .45 + x[-1]) / 2


def build(kind, view, src):
    sheet = Image.open(f'{src}/{kind}-{view}.webp').convert('RGBA')
    still = ImageOps.mirror(Image.open(f'{ROOT}/assets/enemies/{kind}{"-back" if view == "ne" else ""}.webp').convert('RGBA'))
    pic = [sheet.crop((i * 512, 0, i * 512 + 512, 512)) for i in range(4)]
    sb, bs = box(still), [box(p) for p in pic]
    q, shift = Q[kind][view] if kind in Q else ((bs[1][2] - bs[1][0]) / (sb[2] - sb[0]), 0)
    # where the middle of the unit (x 256 of the standing picture) lies in picture 2
    mid = (bs[1][0] + bs[1][2]) / 2 - ((sb[0] + sb[2]) / 2 - still.width / 2) * q + shift
    hx = head(pic[1], bs[1])
    foot = [(b[0] + b[2]) / 2 for b in (box(p, .15) for p in pic)]
    rh, pv = [], []
    for i in range(4):
        s, dx = SAME if i == 1 else FR[kind][view][i - (i > 1)]
        x = foot[i] - (foot[1] - mid) if kind in FOOT else hx + dx - (hx - mid) * s
        rh.append(round(512 / (still.height * q * s), 4))
        low = FEET[kind][view] if i == 2 and kind in FEET else bs[i][3]
        pv.append([round(float(x) / 512, 4), round((low + (still.height - sb[3]) * q * s) / 512, 4)])
    # the wolf's sheets are painted lighter than his other pictures
    k = light(still) / light(pic[1]); out = f'assets/enemies/walk/{kind}-{view}.webp'
    os.makedirs(f'{ROOT}/assets/enemies/walk', exist_ok=True)
    if abs(k - 1) > .04:
        a = np.asarray(sheet).copy(); a[..., :3] = np.clip(a[..., :3] * k, 0, 255); Image.fromarray(a).save(f'{ROOT}/{out}', quality=92, method=6)
    else:
        with open(f'{src}/{kind}-{view}.webp', 'rb') as f, open(f'{ROOT}/{out}', 'wb') as g: g.write(f.read())
    V = view.upper()
    return {'id': f'enemy-anim-{kind}-{view}-walk', 'file': out, 'category': 'enemy-animations', 'subject': f'{NAME[kind]} · เดิน · {V}', 'status': 'final', 'size': [2048, 512], 'artRevision': 'v98.1738',
            'enemy': kind, 'view': V, 'pose': 'walk', 'frameSize': [512, 512], 'transparent': True, 'pivot': pv[1], 'barHeight': round(1 / rh[1], 4), 'renderHeight': rh[1],
            'animation': {'columns': 4, 'rows': 1, 'frames': 4, 'timings': [MS[kind]] * 4, 'loop': True, 'renderHeights': rh, 'pivots': pv, 'barHeights': [round(1 / r, 4) for r in rh]}}


if __name__ == '__main__':
    new = [build(k, v, sys.argv[1].rstrip('/')) for k in FR for v in ('se', 'ne')]
    ids = {a['id'] for a in new}
    p = f'{ROOT}/data/asset-manifest.json'; raw = open(p, encoding='utf-8').read(); m = json.loads(raw)
    m['assets'] = [a for a in m['assets'] if a['id'] not in ids] + new
    open(p, 'w', encoding='utf-8').write(json.dumps(m, ensure_ascii=False, indent=1) + ('\n' if raw.endswith('\n') else ''))
    p = f'{ROOT}/js/asset-manifest.js'; raw = open(p, encoding='utf-8').read(); i = raw.index('{', raw.index('ASSET_MANIFEST=')); m, end = json.JSONDecoder().raw_decode(raw, i)
    m['assets'] = [a for a in m['assets'] if a['id'] not in ids] + new
    open(p, 'w', encoding='utf-8').write(raw[:i] + json.dumps(m, ensure_ascii=False, separators=(',', ':')) + raw[end:])
    for a in new: print(a['id'], a['animation']['renderHeights'], a['animation']['pivots'])
