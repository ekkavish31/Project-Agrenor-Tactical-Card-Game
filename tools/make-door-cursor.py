#!/usr/bin/env python3
"""v98.1721 · the door cursor (user, 28 Dec 2026): the door opens, then a gold arrow runs into it again and again.
   python3 tools/make-door-cursor.py <the 8-frame door strip (768x96) of v98.1084> <out folder>
   Writes door-atlas.webp (18 cells of 96 px: 0-7 the door opens · 8-17 the arrow runs in) and os-door.png / os-door@2x.png (still picture). Needs Pillow."""
import sys
from PIL import Image, ImageDraw, ImageFilter
src, out = Image.open(sys.argv[1]).convert('RGBA'), sys.argv[2]; C, N, K = 96, 10, 6
door = [src.crop((i * C, 0, i * C + C, C)) for i in range(8)]
def arrow(t):
    """t 0..1: from in front of the sill (large) into the doorway (small), lying on the ground"""
    e = t * t * (3 - 2 * t); tip = 60 - 25 * e; s = 1 - .34 * e; cx = 50.5
    def P(x, y): d = y * s; return ((cx + x * s * (1 + .007 * d)) * K, (tip + d) * K)   # wider toward the player
    shape = [P(0, 0), P(17, 16), P(7.5, 16), P(7.5, 32), P(-7.5, 32), P(-7.5, 16), P(-17, 16)]
    im = Image.new('RGBA', (C * K, C * K)); g = ImageDraw.Draw(im)
    low = [(x, y + 2.6 * K) for x, y in shape]
    for q in (low, shape): g.line(q + q[:2], fill=(62, 30, 8, 255), width=int(4.6 * K), joint='curve'); g.polygon(q, fill=(62, 30, 8, 255))
    g.polygon(low, fill=(176, 92, 18, 255))
    m = Image.new('L', im.size); ImageDraw.Draw(m).polygon(shape, fill=255); y0, y1 = shape[0][1], shape[3][1]
    ramp = Image.new('RGBA', (1, C * K)); [ramp.putpixel((0, y), tuple(int(a + (b - a) * max(0, min(1, (y - y0) / (y1 - y0)))) for a, b in zip((255, 250, 206), (255, 176, 34))) + (255,)) for y in range(C * K)]
    im.paste(ramp.resize(im.size), (0, 0), m); im = im.resize((C, C), Image.LANCZOS)
    a = min(1, t / .16) * min(1, (1 - t) / .22); im.putalpha(im.getchannel('A').point(lambda v: int(v * a))); return im
def with_arrow(t): c = door[7].copy(); c.alpha_composite(arrow(t)); return c
cells = door + [with_arrow((i + .5) / N) for i in range(N)]
atlas = Image.new('RGBA', (C * len(cells), C)); [atlas.paste(c, (i * C, 0)) for i, c in enumerate(cells)]
atlas.save(out + '/door-atlas.webp', lossless=True, quality=100, method=6)
still = with_arrow(.42); still.save(out + '/os-door@2x.png'); still.resize((48, 48), Image.LANCZOS).save(out + '/os-door.png')
