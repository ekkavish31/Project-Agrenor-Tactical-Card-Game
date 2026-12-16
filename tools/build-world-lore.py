#!/usr/bin/env python3
"""v98.1487 · python3 tools/build-world-lore.py [--preview out.png]
The LORE-SCALE PREVIEW of the world map (creator 15 Dec 2026 "ปรับทั้งขนาด และรูปร่าง พื้นผิว map ด้วยทั้งหมด ให้สอดคล้องของใหม่" ·
16 Dec 2026 "ส่งเข้า repo เป็น previewer แยกไว้ก่อน"): Nor'Chorthal read again from the author's painting (docs/lore/maps/world-wide.webp
+ the heartland close-up norchorthal-close-hd.webp) → js/world-lore.js:
  window.NORCHORTAL_LORE    = { cols 150, rows 130, km 17.4, time 1.45, grid, river, marks }                      (the base map)
  window.NORCHORTAL_LORE_K2 = { cols 242, rows 208, km 8.7, time 1.45, scale 2, origin [0, 8], grid, river, marks } (the default crop)
Only world-map.html?world=lore (world-lore-preview.html) uses it (js/world-scale.js swaps it in); the game keeps js/world-norchorthal*.js
(built by tools/build-world-norchorthal-k2.py) until the creator switches.
grid letters: w sea/lake · g grass · f forest · r stony ground · h hills · H high slopes · n snowfield · m mountain · M snow peak ·
              s marsh · d beach · a volcanic ash · v lava      river: '1' = a river runs through the hex
  • SCALE. The Lore Companion world (7,740 km round · 387×204 cells of 20 km) puts this painting at 2.516 km per pixel, so a base hex
    (4√3 px wide) is 17.4 km, not 12 — and a k2 hex 8.7 km, not 6. The hex counts and the crop stay; only the km change.
  • TIME. The creator chose "เวลาเพิ่มตามระยะ ×1.45": hours per hex × 1.45 (js/world-gen.js stepCost reads `time`), so the walking speed stays.
  • RANGES. The game map read mountains only from GREY paint, so the tan / brown painted ridges of Nor'Qrad came out as grass with
    lakes in it (blue-grey shading on snow was read as water). Here: water must be really blue (saturated or very dark red channel);
    mountains come from the painted relief — the share of shadowed faces (dark, not green, not water) around the hex — plus rock
    and snow on a ridge, smoothed over the hex grid at two sizes (a ridge · the whole massif) so a range stays one continuous wall;
    smooth white snowfields stay walkable.
  • CANON PLACES. The approved capitals, ports and forts (js/realm-proposals.js) keep their cells: one that lands on a mountain stands on
    the high slopes, and a fort's way to Fernvale and to its neighbour is opened through the range.
Geometry: base cell (c, r) has its centre on the painting at x = 540 + 4·√3·(c + ½(r&1) + ½), y = 48 + 6·r (js/story-map-world.js hex()).
"""
import json, math, os, subprocess, sys
import numpy as np
from PIL import Image
from numpy.lib.stride_tricks import sliding_window_view as swv

ROOT = __file__.rsplit('/tools/', 1)[0]
S3 = math.sqrt(3)
KM_BASE = 17.4                  # km per base hex (Lore Companion scale: 2.516 km per painting pixel × 4√3 px)
BASE_COLS_ALL, BASE_ROWS_ALL = 150, 130
K2, C0, R0, K2_COLS, K2_ROWS = 2, 0, 8, 121, 104   # the k2 crop: base cells c 0..120, r 8..111 (R0 even keeps the odd-row offset)
TIME = 1.45   # hours per hex × this on the lore scale (creator 15 Dec 2026: the walking speed stays as it was)
HT = [float(x) for x in os.environ.get('HT', '.34,.5,.7').split(',')]   # height bands: hills · high slopes · mountain

def box(a, rad):
    p = np.pad(a, rad, mode='edge'); return swv(p, (2 * rad + 1, 2 * rad + 1)).mean(axis=(2, 3))

def layers(path):
    im = np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    L = im.mean(axis=2); R_, G_, B_ = im[:, :, 0], im[:, :, 1], im[:, :, 2]; sat = im.max(2) - im.min(2)
    # really blue paint only: the blue-grey shading of snowfields and glaciers is not water
    water = (B_ > R_ + 15) & (B_ > G_ - 4) & (L < 125) & ((sat > 45) | (R_ < 25))
    rock = (sat < 40) & ~water & (L > 35)
    return dict(img=im, L=L, water=water, rock=rock, snow=(L > 170) & (sat < 40), lava=(R_ > 170) & (G_ < 140) & (B_ < 90),
                shadow=((L < 85) & ~water & ((G_ - R_) < 10)).astype(np.float32))
WIDE = layers(f'{ROOT}/docs/lore/maps/world-wide.webp')
HD = layers(f'{ROOT}/docs/lore/maps/norchorthal-close-hd.webp')   # the heartland at ~2.2× (js/story-map-world.js CLOSE)
CLOSE = dict(x=651, y=167, w=732, h=512, nw=1596, nh=1124)
H, W = WIDE['L'].shape
SHADE = box(WIDE['shadow'], 4)   # share of shadowed faces within ~10 km: painted ridges, whatever their colour

old = json.loads(subprocess.run(['node', '-e', "global.window=global;require('./js/world-norchorthal.js');console.log(JSON.stringify(window.NORCHORTAL))"],
                                capture_output=True, text=True, cwd=ROOT).stdout)   # only its marks are read (the story places)
WET = json.load(open(f'{ROOT}/tools/norchorthal-wetlands.json'))   # marshes and beaches of the old hand-made base map (fixed, so every run gives the same grid)
WETG = [['' for _ in range(BASE_COLS_ALL)] for _ in range(BASE_ROWS_ALL)]
for ch in 'sd':
    for c, r in WET[ch]: WETG[r][c] = ch

NB = [[(1, 0), (-1, 0), (0, -1), (-1, -1), (0, 1), (-1, 1)], [(1, 0), (-1, 0), (1, -1), (0, -1), (1, 1), (0, 1)]]

def hexblur(a, n):
    rows, cols = a.shape
    for _ in range(n):
        b = a.copy(); cnt = np.ones_like(a)
        for r in range(rows):
            for dc, dr in NB[r & 1]:
                rr = r + dr
                if not 0 <= rr < rows: continue
                cc = np.arange(cols) + dc; ok = (cc >= 0) & (cc < cols); b[r, ok] += a[rr][cc[ok]]; cnt[r, ok] += 1
        a = b / cnt
    return a

def nearest_base(xb, yb):
    r = round(yb / 1.5); best = None; bd = 1e9
    for rr in (r - 1, r, r + 1):
        if rr < 0 or rr >= BASE_ROWS_ALL: continue
        c = round(xb / S3 - .5 * (rr & 1) - .5)
        for cc in (c - 1, c, c + 1):
            if cc < 0 or cc >= BASE_COLS_ALL: continue
            d = (S3 * (cc + .5 * (rr & 1) + .5) - xb) ** 2 + (1.5 * rr - yb) ** 2
            if d < bd: bd, best = d, (cc, rr)
    return best

def build(K, c0, r0, cols, rows):
    """read a grid of cols×rows hexes of radius 1/K (base units), whose top-left cell is base cell (c0, r0)"""
    s = 2 / K                                     # sample radii are tuned on the k2 grid (hex 3.46 px wide)
    base_xy = lambda c, r: (S3 * (c + .5 * (r & 1) + .5) / K + S3 * c0, 1.5 * r / K + 1.5 * r0)
    F = {k: np.zeros((rows, cols), np.float32) for k in ('wf', 'rf', 'sf', 'lf', 'lum', 'gr', 'sh', 'x', 'y')}
    prior = [[None] * cols for _ in range(rows)]
    for r in range(rows):
        for c in range(cols):
            xb, yb = base_xy(c, r); x, y = 540 + 4 * xb, 48 + 4 * yb; F['x'][r, c] = x; F['y'][r, c] = y
            oc, orow = nearest_base(xb, yb); prior[r][c] = WETG[orow][oc]
            if not (2 <= x < W - 2 and 2 <= y < H - 2): F['wf'][r, c] = 1; continue
            hd = CLOSE['x'] + 4 <= x < CLOSE['x'] + CLOSE['w'] - 4 and CLOSE['y'] + 4 <= y < CLOSE['y'] + CLOSE['h'] - 4
            if hd: Lr, k_ = HD, CLOSE['nw'] / CLOSE['w']; xx, yy = (x - CLOSE['x']) * k_, (y - CLOSE['y']) * k_
            else: Lr, k_, xx, yy = WIDE, 1, x, y
            hh, ww = Lr['L'].shape
            def dsk(rad):
                return slice(max(0, int(yy - rad * k_)), min(hh, int(yy + rad * k_) + 1)), slice(max(0, int(xx - rad * k_)), min(ww, int(xx + rad * k_) + 1))
            ys, xs = dsk(1.8 * s); big = dsk(2.6 * s)
            F['wf'][r, c] = Lr['water'][ys, xs].mean()
            F['rf'][r, c] = Lr['rock'][big].mean(); F['sf'][r, c] = Lr['snow'][big].mean(); F['lf'][r, c] = Lr['lava'][big].mean()
            p = Lr['img'][ys, xs].reshape(-1, 3).mean(0); F['lum'][r, c] = p.mean(); F['gr'][r, c] = p[1] - p[0]
            q = 2 * s; F['sh'][r, c] = SHADE[max(0, int(y - q)):int(y + q) + 1, max(0, int(x - q)):int(x + q) + 1].mean()
    wf, rf, sf = F['wf'], F['rf'], F['sf']
    land = (wf < .55) | (rf >= .3)
    # height: painted relief + rock + snow → smoothed as a ridge (few hexes) and as a massif (~70 km), so ranges stay continuous
    # (snow alone is not height: the smooth white snowfields of the north stay walkable; snow on a shadowed ridge is a peak)
    relief = np.clip((F['sh'] - .12) / .35, 0, 1)
    m0 = relief * .8 + np.clip(sf * 1.2, 0, 1) * relief * .35 + np.clip(sf, 0, 1) * .12 + np.clip(rf, 0, 1) * .15
    m0[~land] = 0
    ridge = hexblur(m0, round(3 * K / 2)) * .65 + m0 * .35
    massif = hexblur(m0, round(9 * K / 2))
    hgt = ridge * .6 + massif * .55
    grid = np.full((rows, cols), 'g', dtype='<U1')
    grid[(F['gr'] > 6) & (F['lum'] < 96)] = 'f'
    grid[hgt > HT[0]] = 'h'; grid[hgt > HT[1]] = 'H'; grid[hgt > HT[2]] = 'm'
    grid[(grid == 'm') & (sf > .25)] = 'M'
    grid[(sf > .45) & (hgt <= HT[2])] = 'n'                     # smooth snowfield (passable)
    south = F['y'] > 640                                         # the fire land of Chel'Koranor
    grid[south & land & (F['lf'] > .08)] = 'v'
    grid[south & land & (F['lf'] <= .08) & (F['lum'] < 100) & (F['gr'] <= 2) & (grid != 'f')] = 'a'
    grid[~land] = 'w'
    for r in range(rows):
        for c in range(cols):
            if grid[r, c] in 'ghf' and prior[r][c] in ('s', 'd'): grid[r, c] = prior[r][c]   # keep the marshes and beaches the old map knew
    grid = [list(row) for row in grid]
    nbs = lambda c, r: ((c + dc, r + dr) for dc, dr in NB[r & 1] if 0 <= c + dc < cols and 0 <= r + dr < rows)
    # thin water (rivers drawn on the painting) becomes land with a river, so rivers do not cut the map; lakes and the sea stay water
    river = [['0'] * cols for _ in range(rows)]
    for _ in range(3):
        flip = []
        for r in range(rows):
            for c in range(cols):
                if grid[r][c] != 'w': continue
                if sum(1 for a, b in nbs(c, r) if grid[b][a] == 'w') <= 2: flip.append((c, r))
        for c, r in flip:
            lands = [grid[b][a] for a, b in nbs(c, r) if grid[b][a] != 'w']
            grid[r][c] = max(sorted(set(lands)), key=lands.count) if lands else 'g'   # sorted: the same tie-break every run
            if grid[r][c] in 'mMn': grid[r][c] = 'h'
            river[r][c] = '1'
    # land cells the painting shows a river through (some water pixels, not enough for a lake)
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] != 'w' and .14 <= wf[r, c] < .55 and grid[r][c] not in 'mMnva': river[r][c] = '1'
    # a river hex needs a river neighbour or water next to it (drop single specks)
    for r in range(rows):
        for c in range(cols):
            if river[r][c] == '1' and not any(river[b][a] == '1' or grid[b][a] == 'w' for a, b in nbs(c, r)): river[r][c] = '0'
            if grid[r][c] == 'w': river[r][c] = '0'
    return grid, river

def to_k2(c, r):           # base cell → nearest k2 cell
    xb, yb = S3 * (c + .5 * (r & 1) + .5) - S3 * C0, 1.5 * (r - R0)
    rr = round(yb / 1.5 * K2); best = None; bd = 1e9
    for r2 in (rr - 1, rr, rr + 1):
        if r2 < 0 or r2 >= K2_ROWS * K2: continue
        c2 = round(xb / S3 * K2 - .5 * (r2 & 1) - .5)
        for cc in (c2 - 1, c2, c2 + 1):
            if cc < 0 or cc >= K2_COLS * K2: continue
            d = (S3 * (cc + .5 * (r2 & 1) + .5) / K2 - xb) ** 2 + (1.5 * r2 / K2 - yb) ** 2
            if d < bd: bd, best = d, [cc, r2]
    return best

def stand(grid, marks):    # every mark stands on land (the ice shrine on the high slopes of its pass) · Fernvale sits on grass, so the village stays on its mark
    for k, (c, r) in marks.items():
        if grid[r][c] in 'wmMv' or (k == 'home' and grid[r][c] != 'g'): grid[r][c] = 'g' if k != 'frost' else 'H'

def count(grid, river):
    return {ch: sum(row.count(ch) for row in grid) for ch in 'wgfrhHnmMsdav'}, sum(row.count('1') for row in river)

# ---------------------------------------------------------------- the base map (150×130 · ?world=1 · story map land/water)
bgrid, briver = build(1, 0, 0, BASE_COLS_ALL, BASE_ROWS_ALL)
bmarks = dict(old['marks']); stand(bgrid, bmarks)
base = {'cols': BASE_COLS_ALL, 'rows': BASE_ROWS_ALL, 'km': KM_BASE, 'grid': [''.join(r) for r in bgrid], 'river': [''.join(r) for r in briver], 'marks': bmarks}
print('base', BASE_COLS_ALL, 'x', BASE_ROWS_ALL, *count(bgrid, briver))

# ---------------------------------------------------------------- the k2 map (half-size hexes, cropped to the heartland · the default)
grid, river = build(K2, C0, R0, K2_COLS * K2, K2_ROWS * K2)
marks = {k: to_k2(*m) for k, m in old['marks'].items()}
# v98.1308 · the rumoured abandoned stone mine (a quest place, not the story's Deepcairn) sat in Nuleth's snowfields after the crop — it moves to Talchor's northern hills (TODO §48.7 step 4)
marks['mine'] = [116, 40]   # k2 cell: hills inside Talchor, ~70 km from the Nuleth line
stand(grid, marks)

# v98.1487 · the approved capitals, ports and forts (js/realm-proposals.js · canon §M14, named) keep their cells. When the re-read land puts one on
# a mountain, it stands on the high slopes instead, and a fort gets a real way through: the cheapest walk from it to Fernvale and to its
# neighbour's land (canon zones, js/story-map-world.js) is opened (mountain → high slopes) — a pass fort sits in a pass.
import heapq
PROPS = json.loads(subprocess.run(['node', '-e', "global.window=global;console.log(JSON.stringify(require('./js/realm-proposals.js').filter(o=>o.approved).map(o=>({id:o.id,kind:o.kind,type:o.type,realm:o.realm,other:o.other||null,c:o.c,r:o.r}))))"],
                                  capture_output=True, text=True, cwd=ROOT).stdout)
ZONE = json.loads(subprocess.run(['node', '-e', f"global.window=global;const S=require('./js/story-map-world.js');const o=[];for(let r=0;r<{K2_ROWS * K2};r++){{const a=[];for(let c=0;c<{K2_COLS * K2};c++)a.push(S.realmAtCell(c,r,{K2},[{C0},{R0}])||'');o.push(a)}}console.log(JSON.stringify(o))"],
                                 capture_output=True, text=True, cwd=ROOT).stdout)
KC, KR = K2_COLS * K2, K2_ROWS * K2
STEP = {'m': 7, 'M': 10, 'H': 2, 'w': None, 'v': None}
def nbk(c, r): return [(c + dc, r + dr) for dc, dr in NB[r & 1] if 0 <= c + dc < KC and 0 <= r + dr < KR]
def walk(a, goal):            # cheapest way from cell a to the first cell goal(c, r) accepts (mountains cost more, water and lava stop it)
    best = {a: 0}; prev = {}; q = [(0, a)]
    while q:
        d, (c, r) = heapq.heappop(q)
        if d > best[(c, r)]: continue
        if (c, r) != a and goal(c, r):
            p = [(c, r)]
            while p[-1] in prev: p.append(prev[p[-1]])
            return p
        for n in nbk(c, r):
            st = STEP.get(grid[n[1]][n[0]], 1)
            if st is None: continue
            if d + st < best.get(n, 1e18): best[n] = d + st; prev[n] = (c, r); heapq.heappush(q, (d + st, n))
    return []
low = lambda c, r: grid[r][c] in 'gfsdhrna'
opened = 0
for o in PROPS:
    c, r = o['c'], o['r']
    if grid[r][c] in 'mMwv': grid[r][c] = 'g' if o['kind'] != 'fort' else ('h' if o['type'] in ('ford', 'open') else 'H')
    if o['kind'] != 'fort': continue
    home = tuple(marks['home'])
    sides = [lambda x, y: (x, y) == home]
    if o['other']: sides.append(lambda x, y, z=o['other']: ZONE[y][x] == z and low(x, y) and abs(x - c) + abs(y - r) >= 3)
    for goal in sides:
        for x, y in walk((c, r), goal):
            if grid[y][x] in 'mM': grid[y][x] = 'H'; opened += 1
print('canon places:', len(PROPS), '· mountain hexes opened for their ways:', opened)
out = {'cols': K2_COLS * K2, 'rows': K2_ROWS * K2, 'km': round(KM_BASE / K2, 2), 'scale': K2, 'origin': [C0, R0],
       'grid': [''.join(row) for row in grid], 'river': [''.join(row) for row in river], 'marks': marks}
base['time'] = out['time'] = TIME
open(f'{ROOT}/js/world-lore.js', 'w').write(
    "/* Generated by tools/build-world-lore.py — DO NOT EDIT BY HAND (v98.1487 · creator 15–16 Dec 2026: a separate PREVIEW first).\n"
    "   Nor'Chorthal on the Lore Companion scale, read again from the author's painting (docs/lore/maps/world-wide.webp + norchorthal-close-hd.webp):\n"
    "   a base hex is 17.4 km (not 12) and a k2 hex 8.7 km (not 6) · Nor'Qrad is one high range · time = hours per hex × 1.45 (the creator's choice: the walking speed stays).\n"
    "   Used only by the preview: world-map.html?world=lore (world-lore-preview.html) — js/world-scale.js swaps it in; the game keeps js/world-norchorthal*.js.\n"
    "   Letters as js/world-norchorthal.js. NORCHORTAL_LORE = the base 150×130 map · NORCHORTAL_LORE_K2 = the default half-size-hex crop (origin = base cell of its corner). */\n"
    'window.NORCHORTAL_LORE=' + json.dumps(base, separators=(',', ':'), ensure_ascii=False) + ';\n'
    'window.NORCHORTAL_LORE_K2=' + json.dumps(out, separators=(',', ':')) + ';\n')
print('k2', out['cols'], 'x', out['rows'], *count(grid, river))

if '--preview' in sys.argv:
    P = {'w': (40, 80, 130), 'g': (150, 160, 70), 'f': (40, 90, 40), 'r': (150, 140, 110), 'h': (170, 140, 80), 'H': (125, 100, 75), 'n': (225, 230, 235),
         'm': (85, 75, 70), 'M': (250, 250, 255), 's': (80, 110, 90), 'd': (220, 200, 140), 'a': (70, 50, 45), 'v': (230, 90, 30)}
    cols, rows = out['cols'], out['rows']
    pv = Image.new('RGB', (cols * 4 + 4, rows * 3 + 4)); px = pv.load()
    for r in range(rows):
        for c in range(cols):
            col = P[grid[r][c]]
            if river[r][c] == '1': col = (60, 120, 200)
            x0 = c * 4 + (2 if r & 1 else 0)
            for dx in range(4):
                for dy in range(3): px[x0 + dx, r * 3 + dy] = col
    pv.save(sys.argv[sys.argv.index('--preview') + 1])
