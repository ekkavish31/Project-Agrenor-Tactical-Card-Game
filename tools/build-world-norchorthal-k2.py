#!/usr/bin/env python3
"""v98.1301 · python3 tools/build-world-norchorthal-k2.py [--preview out.png]
TODO §48 world map (creator 1 Dec 2026, "ตามที่แนะนำ"): the in-game world grid re-read from the author's painting
(docs/lore/maps/world-wide.webp) at TWICE the resolution (half-size hexes, 8.7 km), CROPPED to Nor'Chorthal:
less of the eastern forest, the far north and the fire land in the south. The mountain range, the central lake,
the rivers and the coasts now follow the painting instead of the old hand-made 12 km grid.

Output: js/world-norchorthal-k2.js  →  window.NORCHORTAL_K2 = { cols, rows, km, scale: 2, origin: [c0, r0], grid, river, marks }
  grid letters as js/world-norchorthal.js (w g f r h H n m M s d a v) · river '1'/'0'
  origin = the base (scale-1, 150×130) cell of the new top-left corner, so every system can map old ↔ new cells (js/world-scale.js).
Geometry: base cell (c, r) has its centre on the painting at x = 540 + 4·√3·(c + ½(r&1) + ½), y = 48 + 6·r (js/story-map-world.js hex()).
"""
import json, math, subprocess, sys
import numpy as np
from PIL import Image

ROOT = __file__.rsplit('/tools/', 1)[0]
K = 2
C0, R0 = 0, 8                  # crop origin in base cells (R0 even keeps the odd-row offset)
BASE_COLS, BASE_ROWS = 121, 104  # base cells kept: c 0..120, r 8..111
S3 = math.sqrt(3)

def layers(path):
    im = np.asarray(Image.open(path).convert('RGB')).astype(float)
    L = im.mean(axis=2); R_, G_, B_ = im[:, :, 0], im[:, :, 1], im[:, :, 2]; sat = im.max(2) - im.min(2)
    water = (B_ > R_ + 15) & (B_ > G_ - 4) & (L < 125)
    rock = (sat < 40) & ~water & (L > 35)            # grey/brown/white stone: the painted ranges (grass and forest are saturated)
    return dict(img=im, L=L, water=water, rock=rock, snow=(L > 170) & (sat < 40), dark=rock & (L < 95), lava=(R_ > 170) & (G_ < 140) & (B_ < 90))
WIDE = layers(f'{ROOT}/docs/lore/maps/world-wide.webp')
HD = layers(f'{ROOT}/docs/lore/maps/norchorthal-close-hd.webp')   # the heartland at ~2.2× (js/story-map-world.js CLOSE)
CLOSE = dict(x=651, y=167, w=732, h=512, nw=1596, nh=1124)
H, W = WIDE['L'].shape

old = json.loads(subprocess.run(['node', '-e', "global.window=global;require('./js/world-norchorthal.js');console.log(JSON.stringify(window.NORCHORTAL))"],
                                capture_output=True, text=True, cwd=ROOT).stdout)

def base_xy(c, r):            # new cell → base units (old hex radius 1)
    return S3 * (c + .5 * (r & 1) + .5) / K + S3 * C0, 1.5 * r / K + 1.5 * R0

def paint_xy(xb, yb):
    return 540 + 4 * xb, 48 + 4 * yb

def nearest_base(xb, yb):
    r = round(yb / 1.5); best = None; bd = 1e9
    for rr in (r - 1, r, r + 1):
        if rr < 0 or rr >= old['rows']: continue
        c = round(xb / S3 - .5 * (rr & 1) - .5)
        for cc in (c - 1, c, c + 1):
            if cc < 0 or cc >= old['cols']: continue
            d = (S3 * (cc + .5 * (rr & 1) + .5) - xb) ** 2 + (1.5 * rr - yb) ** 2
            if d < bd: bd, best = d, (cc, rr)
    return best

def disk(x, y, rad):
    x0, x1, y0, y1 = max(0, int(x - rad)), min(W, int(x + rad) + 1), max(0, int(y - rad)), min(H, int(y + rad) + 1)
    return slice(y0, y1), slice(x0, x1)

cols, rows = BASE_COLS * K, BASE_ROWS * K
grid = [[None] * cols for _ in range(rows)]
wfrac = [[0.0] * cols for _ in range(rows)]
for r in range(rows):
    for c in range(cols):
        xb, yb = base_xy(c, r); x, y = paint_xy(xb, yb)
        if not (2 <= x < W - 2 and 2 <= y < H - 2): grid[r][c] = 'w'; continue
        hd = CLOSE['x'] + 4 <= x < CLOSE['x'] + CLOSE['w'] - 4 and CLOSE['y'] + 4 <= y < CLOSE['y'] + CLOSE['h'] - 4
        if hd: Lr, k_ = HD, CLOSE['nw'] / CLOSE['w']; xx, yy = (x - CLOSE['x']) * k_, (y - CLOSE['y']) * k_
        else: Lr, k_, xx, yy = WIDE, 1, x, y
        hh, ww = Lr['L'].shape
        def dsk(rad):
            return slice(max(0, int(yy - rad * k_)), min(hh, int(yy + rad * k_) + 1)), slice(max(0, int(xx - rad * k_)), min(ww, int(xx + rad * k_) + 1))
        ys, xs = dsk(2.4); big = dsk(3.6)
        wf = Lr['water'][ys, xs].mean(); wfrac[r][c] = wf
        rf = Lr['rock'][big].mean(); sf = Lr['snow'][big].mean(); df = Lr['dark'][big].mean(); lf = Lr['lava'][big].mean()
        p = Lr['img'][ys, xs].reshape(-1, 3).mean(0); lum = p.mean(); gr = p[1] - p[0]
        oc, orow = nearest_base(xb, yb); prior = old['grid'][orow][oc]
        south = y > 640
        if wf >= .55 and rf < .3: ch = 'w'
        elif south and lf > .08: ch = 'v'
        elif south and lum < 100 and p[0] >= p[1] - 2: ch = 'a'
        elif sf > .5 and df < .12: ch = 'n'                    # smooth snowfield (passable)
        elif rf > .55: ch = ('M' if sf > .3 else 'm') if rf > .72 else ('n' if sf > .35 else 'H')
        elif rf > .3: ch = 'h'
        elif gr > 6 and lum < 96: ch = 'f'
        else: ch = 'g'
        if ch in 'ghf' and prior in 'sd': ch = prior          # keep marshes and beaches the old map knew
        grid[r][c] = ch

NB = [[(1, 0), (-1, 0), (0, -1), (-1, -1), (0, 1), (-1, 1)], [(1, 0), (-1, 0), (1, -1), (0, -1), (1, 1), (0, 1)]]
def nbs(c, r):
    for dc, dr in NB[r & 1]:
        a, b = c + dc, r + dr
        if 0 <= a < cols and 0 <= b < rows: yield a, b

# thin water (rivers drawn on the painting) becomes land with a river, so rivers do not cut the map; lakes and the sea stay water
river = [['0'] * cols for _ in range(rows)]
for _ in range(3):
    flip = []
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] != 'w': continue
            wn = sum(1 for a, b in nbs(c, r) if grid[b][a] == 'w')
            if wn <= 2: flip.append((c, r))
    for c, r in flip:
        lands = [grid[b][a] for a, b in nbs(c, r) if grid[b][a] != 'w']
        grid[r][c] = max(set(lands), key=lands.count) if lands else 'g'
        if grid[r][c] in 'mMn': grid[r][c] = 'h'
        river[r][c] = '1'
# land cells the painting shows a river through (some water pixels, not enough for a lake)
for r in range(rows):
    for c in range(cols):
        if grid[r][c] != 'w' and .14 <= wfrac[r][c] < .55 and grid[r][c] not in 'mMnva': river[r][c] = '1'
# a river hex needs a river neighbour or water next to it (drop single specks)
for r in range(rows):
    for c in range(cols):
        if river[r][c] == '1' and not any(river[b][a] == '1' or grid[b][a] == 'w' for a, b in nbs(c, r)): river[r][c] = '0'
        if grid[r][c] == 'w': river[r][c] = '0'

def to_new(c, r):           # base cell → nearest new cell
    xb, yb = S3 * (c + .5 * (r & 1) + .5) - S3 * C0, 1.5 * (r - R0)
    rr = round(yb / 1.5 * K); best = None; bd = 1e9
    for r2 in (rr - 1, rr, rr + 1):
        if r2 < 0 or r2 >= rows: continue
        c2 = round(xb / S3 * K - .5 * (r2 & 1) - .5)
        for cc in (c2 - 1, c2, c2 + 1):
            if cc < 0 or cc >= cols: continue
            d = (S3 * (cc + .5 * (r2 & 1) + .5) / K - xb) ** 2 + (1.5 * r2 / K - yb) ** 2
            if d < bd: bd, best = d, [cc, r2]
    return best
marks = {k: to_new(*m) for k, m in old['marks'].items()}
# v98.1308 · the rumoured abandoned stone mine (a quest place, not the story's Deepcairn) sat in Nuleth's snowfields after the crop — it moves to Talchor's northern hills (TODO §48.7 step 4)
marks['mine'] = [116, 40]   # k2 cell: hills inside Talchor, ~50 km from the Nuleth line
marks['den'] = [166, 127]
# v98.1593 · Fernvale at the edge of a wood, with a low hill to the north for the prologue's old mine (lore v15)
for c, r in [(140, 117), (141, 117), (140, 118), (141, 118), (142, 118), (140, 119), (141, 119), (140, 120), (141, 120), (140, 121), (141, 121), (142, 121), (141, 122)]:
    if grid[r][c] in 'gh' and river[r][c] != '1': grid[r][c] = 'f'
for c, r in [(138, 118), (139, 118)]: grid[r][c] = 'h'
for k, (c, r) in marks.items():           # every mark stands on land
    if grid[r][c] in 'wmMv': grid[r][c] = 'g' if k != 'frost' else 'H'

KM, TIME = 8.7, 1.45   # the lore scale (creator, 15 and 27 Dec 2026): a hex is 8.7 km; hours per hex x1.45, so the walking speed stays
out = {'cols': cols, 'rows': rows, 'km': KM, 'time': TIME, 'scale': K, 'origin': [C0, R0],
       'grid': [''.join(row) for row in grid], 'river': [''.join(row) for row in river], 'marks': marks}
hdr = ("/* Generated by tools/build-world-norchorthal-k2.py — DO NOT EDIT BY HAND (v98.1301 · creator 1 Dec 2026).\n"
       "   Nor'Chorthal re-read from the author's painting (docs/lore/maps/world-wide.webp) at half-size hexes (8.7 km), cropped to the heartland:\n"
       "   less eastern forest, far north and southern fire land. origin = the base 150×130 cell of the top-left corner (js/world-scale.js). */\n")
open(f'{ROOT}/js/world-norchorthal-k2.js', 'w').write(hdr + 'window.NORCHORTAL_K2=' + json.dumps(out, separators=(',', ':')) + ';\n')
# v98.1584 · the range is one wall with a single way over it (Nir'Qrad in Duum'Rynbae)
subprocess.run(['node', f'{ROOT}/tools/seal-norqrad.cjs'], check=True)
subprocess.run(['node', f'{ROOT}/tools/world-map-3d/bake-lands.mjs'], check=True)   # the ground of the main map v6.9 over it (creator 27 Dec 2026)
print('cols', cols, 'rows', rows, {ch: sum(row.count(ch) for row in out['grid']) for ch in 'wgfrhHnmMsdav'}, 'river', sum(row.count('1') for row in out['river']))

if '--preview' in sys.argv:
    P = {'w': (40, 80, 130), 'g': (150, 160, 70), 'f': (40, 90, 40), 'r': (150, 140, 110), 'h': (140, 120, 70), 'H': (120, 100, 80), 'n': (225, 230, 235),
         'm': (100, 90, 80), 'M': (240, 240, 250), 's': (80, 110, 90), 'd': (220, 200, 140), 'a': (70, 50, 45), 'v': (230, 90, 30)}
    pv = Image.new('RGB', (cols * 4 + 4, rows * 3 + 4)); px = pv.load()
    for r in range(rows):
        for c in range(cols):
            col = P[grid[r][c]]
            if river[r][c] == '1': col = (60, 120, 200)
            x0 = c * 4 + (2 if r & 1 else 0)
            for dx in range(4):
                for dy in range(3): px[x0 + dx, r * 3 + dy] = col
    pv.save(sys.argv[sys.argv.index('--preview') + 1])
