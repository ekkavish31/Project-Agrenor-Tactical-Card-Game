#!/usr/bin/env python3
"""Job outfits on the in-between pictures of the two leads' slash (assets/characters/hero-<male|female>/attack/slash[-ne]-5…7.webp, v98.1760).
Each wears what the last picture of its set (slash-4 / slash-ne-4) wears, moved to where the head and shoulders are, and has its own cape mask (the cape flies):
writes assets/ui/jobs/wear/<lead>-cape-slash.webp (the six masks side by side) and the twelve rows of js/job-wear-data.js. Safe to run again.
    python3 tools/characters/attack-between-wear.py   (from the repo root, assets/ present)"""
import json, re
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

# picture: (moved right, moved down against the last picture, outline of cape and hood)
MALE = {
    'slash-5': (10, 1, [(80, 70), (155, 70), (178, 88), (200, 122), (232, 88), (255, 72), (278, 74), (278, 98), (252, 100), (262, 118), (240, 128), (222, 122), (190, 134), (172, 172), (130, 182), (84, 160)]),
    'slash-6': (6, 1, [(76, 140), (110, 108), (160, 86), (176, 88), (200, 122), (232, 86), (250, 100), (258, 118), (236, 128), (222, 122), (188, 136), (170, 170), (130, 205), (84, 190)]),
    'slash-7': (3, 1, [(76, 200), (92, 148), (150, 120), (168, 86), (200, 122), (232, 84), (250, 104), (258, 120), (236, 128), (218, 124), (186, 136), (160, 185), (120, 222), (78, 214)]),
    'slash-ne-5': (1, -4, [(30, 100), (130, 100), (160, 82), (190, 96), (236, 112), (246, 128), (222, 144), (160, 172), (72, 200), (34, 140)]),
    'slash-ne-6': (1, -4, [(52, 128), (130, 104), (160, 82), (190, 96), (236, 112), (246, 128), (214, 152), (170, 192), (140, 220), (80, 226), (56, 160)]),
    'slash-ne-7': (0, -1, [(60, 180), (130, 108), (160, 82), (190, 96), (236, 112), (246, 128), (208, 156), (178, 210), (150, 262), (125, 268), (64, 200)]),
}
FEMALE = {
    'slash-5': (-8, -4, [(110, 172), (160, 166), (178, 168), (205, 152), (240, 176), (334, 184), (334, 246), (320, 244), (250, 212), (215, 184), (175, 184), (150, 208), (120, 210)]),
    'slash-6': (-5, 0, [(110, 178), (160, 170), (178, 170), (205, 154), (240, 178), (320, 182), (340, 244), (320, 246), (250, 212), (215, 184), (175, 186), (150, 210), (120, 210)]),
    'slash-7': (-4, 0, [(106, 204), (150, 180), (178, 168), (205, 152), (245, 178), (324, 216), (306, 280), (262, 244), (215, 184), (175, 186), (150, 214), (120, 214)]),
    'slash-ne-5': (-4, -7, [(50, 160), (140, 142), (165, 112), (205, 108), (232, 140), (205, 160), (170, 180), (135, 240), (64, 212)]),
    'slash-ne-6': (-2, -4, [(52, 160), (140, 146), (165, 114), (205, 110), (232, 142), (205, 162), (170, 184), (142, 246), (64, 218)]),
    'slash-ne-7': (-1, -1, [(66, 180), (140, 150), (165, 118), (205, 112), (232, 144), (205, 164), (182, 190), (158, 250), (80, 222)]),
}


def mask(ART, name, outline):
    a = np.asarray(Image.open(ART + name + '.webp').convert('RGBA')).astype(float)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    big = Image.new('L', (1536, 1536)); ImageDraw.Draw(big).polygon([(x * 4, y * 4) for x, y in outline], fill=255)
    inside = np.asarray(big.resize((384, 384), Image.BOX)) / 255.
    if 'female' in ART: cloth = np.clip((.60 - g / np.maximum(r, 1)) / .06, 0, 1) * np.clip((r - 60) / 20, 0, 1)   # red cloth, not the brown hair or skin
    else: cloth = np.clip((g / np.maximum(r, 1) - .70) / .08, 0, 1) * np.clip((150 - r) / 25, 0, 1) * np.clip((r - b - 6) / 10, 0, 1)   # gold edge, skin, shirt and hair stay
    m = Image.fromarray((inside * cloth * (a[..., 3] / 255) * 255).astype('uint8')).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(.7))
    return m, m.point(lambda v: 255 if v > 12 else 0).getbbox()


def moved(e, dx, dy):
    up = lambda v: v if v <= -60 else round(v + dy, 1)
    out = {k: v for k, v in e.items() if k != 'c'}
    if 'e' in e: out['e'] = [[up(v) if i % 2 else round(v + dx, 1) for i, v in enumerate(q)] for q in e['e']]
    if 'q' in e: out['q'] = [round(e['q'][0] + dx, 1), round(e['q'][1] + dx, 1), round(e['q'][2] + dy, 1), e['q'][3]]
    if 's' in e: out['s'] = [round(e['s'][0] + dx, 1), round(e['s'][1] + dy, 1)]
    out['w'] = {k: [[[*q[:5], q[5] + dx, q[6] + dy] for q in row] for row in rows] for k, rows in e['w'].items()}
    return out


F = 'js/job-wear-data.js'
for who, P in (('male', MALE), ('female', FEMALE)):
    ART = f'assets/characters/hero-{who}/attack/'; lines = open(F, encoding='utf-8').read().split('\n')
    row = lambda name: next(json.loads(re.match(r'^(?:window\.JOB_WEAR=\{)?"[^"]+":(.*?),?(?:\};?)?$', l).group(1)) for l in lines if f'"{ART}{name}.webp":' in l)
    made, x, sheets = [], 0, []
    for name, (dx, dy, outline) in P.items():
        m, (l, t, r, b) = mask(ART, name, outline); base = 'slash-ne-4' if '-ne' in name else 'slash-4'
        e = moved(row(base), dx, dy); e['c'] = [x, 0, r - l, b - t, l, t]; e['cf'] = who + '-cape-slash'
        sheets.append((m.crop((l, t, r, b)), x)); x += r - l + 2
        made.append(f'"{ART}{name}.webp":' + json.dumps(e, separators=(',', ':')) + ',')
    sheet = Image.new('RGBA', (x, max(s.height for s, _ in sheets)))
    for s, at in sheets: sheet.paste(Image.merge('RGBA', (s, s, s, s.point(lambda v: 255 if v else 0))), (at, 0))
    sheet.save(f'assets/ui/jobs/wear/{who}-cape-slash.webp', lossless=True)
    lines = [l for l in lines if not re.match(r'^"' + re.escape(ART) + r'slash(-ne)?-[5-7]\.webp":', l)]
    at = next(i for i, l in enumerate(lines) if f'"{ART}slash-4.webp":' in l) + 1
    open(F, 'w', encoding='utf-8').write('\n'.join(lines[:at] + made + lines[at:]))
    print(who, 'rows', len(made), 'sheet', sheet.size)


# Kier, Bram and Sigrid. Bram's pictures were made with his breastplate painted in, so only the later pieces of picture 4 are laid on. Kier and Sigrid have their own bare heads
# (v98.1761: the sheets had the brow guard painted on, taken off with picture 4's head), so they wear every piece, the first one moved with the head (px right, down per picture).
# js/companion-wear-data.js is written by companion-wear.py: run this again after it.
HEAD = {'kier/slash-': [(1.5, 0), (1.2, 0), (1.8, 0)], 'kier/slash-ne-': [(0, 1), (0, 1), (1, 1)], 'sigrid/slash2-': [(1.5, 8.5), (1.5, 4.8), (1.5, 1)], 'sigrid/slash2-ne-': [(5, 0), (2, 0), (0, 0)], 'bram/slash-': [(0, 0)] * 3, 'bram/slash-ne-': [(0, 0)] * 3}
FROM = {'bram/slash-': 3, 'bram/slash-ne-': 3}   # his one-hand sheets stand as picture 3 does and have no plate painted on

F = 'js/companion-wear-data.js'; lines = open(F, encoding='utf-8').read().split('\n')
for base in ('kier/slash-', 'kier/slash-ne-', 'bram/slash-', 'bram/slash-ne-', 'bram/slash2-', 'bram/slash2-ne-', 'sigrid/slash2-', 'sigrid/slash2-ne-'):
    P = '"assets/tactics/companion-attacks/' + base; lines = [l for l in lines if not re.match(re.escape(P) + r'[5-7]\.webp":', l)]
    at = next(i for i, l in enumerate(lines) if l.startswith(P + '4.webp":')); src = next(l for l in lines if l.startswith(f'{P}{FROM.get(base, 4)}.webp":')); row = json.loads(src.rstrip(',').split(':', 1)[1]); made = []
    for n, (dx, dy) in zip((5, 6, 7), HEAD.get(base, [(0, 0)] * 3)):
        pieces = [[*q[:3], round(q[3] + dx, 1), round(q[4] + dy, 1), *q[5:]] if q[1] == 0 else q for q in row[3] if q[1] > 0 or base in HEAD]
        made.append(f'{P}{n}.webp":' + json.dumps([row[0], round(row[1] + dx, 1), round(row[2] + dy, 1), pieces], separators=(',', ':')) + ',')
    lines[at + 1:at + 1] = made
open(F, 'w', encoding='utf-8').write('\n'.join(lines))
