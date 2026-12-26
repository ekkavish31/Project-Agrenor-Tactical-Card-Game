#!/usr/bin/env python3
"""assets/tactics/bow-drawn.webp = the bow of assets/tactics/bow.webp with its string pulled back and an arrow on it.
Used while a lead stands with the bow drawn or takes aim (js/town-battle.js weaponDef 'bow-drawn'); the numbers below are repeated there and in js/weapon-anchors.js WEXTRA.
Run again after bow.webp changes:  python3 tools/build-bow-drawn.py"""
from PIL import Image, ImageDraw
import numpy as np

PAD, PULL, K = 190, 232, 4          # room for the string hand · grip to string hand in px · supersampling
GRIP = (76, 160)                    # the middle of the handle in bow.webp
SRC, OUT = 'assets/tactics/bow.webp', 'assets/tactics/bow-drawn.webp'

bow = np.array(Image.open(SRC).convert('RGBA'))
bow[34:291, 48:55] = 0              # the straight string between the two tips
for y in range(24, 34): bow[y, 48:53] = 0
for y in range(288, 296): bow[y, 48:52] = 0
h, w = bow.shape[:2]
gx, gy = GRIP[0] + PAD, GRIP[1]; px = gx - PULL
back = Image.new('RGBA', ((w + PAD) * K, h * K)); d = ImageDraw.Draw(back)
P = lambda *q: [(x * K, y * K) for x, y in q]
tips = ((51 + PAD, 22), (51 + PAD, 298))
for col, wd in (((36, 14, 6, 235), 3.2), ((171, 146, 118, 255), 1.6)): d.line(P(tips[0], (px, gy), tips[1]), fill=col, width=round(wd * K), joint='curve')
front = Image.new('RGBA', back.size); d = ImageDraw.Draw(front); tip = gx + 44
d.line(P((px, gy), (tip - 12, gy)), fill=(44, 24, 12, 255), width=5 * K); d.line(P((px, gy - .5), (tip - 12, gy - .5)), fill=(186, 134, 78, 255), width=round(2.6 * K))
d.polygon(P((tip - 16, gy - 7), (tip + 6, gy), (tip - 16, gy + 7), (tip - 12, gy)), fill=(38, 40, 48, 255)); d.polygon(P((tip - 13, gy - 4.5), (tip + 3, gy), (tip - 11, gy)), fill=(214, 222, 232, 255)); d.polygon(P((tip - 13, gy + 4.5), (tip + 3, gy), (tip - 11, gy)), fill=(140, 150, 166, 255))
for s in (-1, 1): d.polygon(P((px + 6, gy), (px + 2, gy + 8 * s), (px + 24, gy + 7 * s), (px + 32, gy)), fill=(70, 30, 22, 255)); d.polygon(P((px + 8, gy + s), (px + 5, gy + 6.4 * s), (px + 23, gy + 5.6 * s), (px + 29, gy + s)), fill=(196, 74, 52, 255) if s < 0 else (158, 52, 40, 255))
small = lambda im: im.resize((w + PAD, h), Image.LANCZOS)
out = small(back); b = Image.new('RGBA', out.size); b.paste(Image.fromarray(bow), (PAD, 0)); out = Image.alpha_composite(Image.alpha_composite(out, b), small(front))
out.save(OUT, quality=92, method=6, exact=False)
print(OUT, out.size, 'pivot', [round(gx / out.size[0], 4), .5])
