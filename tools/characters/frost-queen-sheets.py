"""Cuts the five drawn sheets of the ice queen (28 Dec 2026, green background, 2x2 cells) into the pictures the battle uses.

  python3 tools/characters/frost-queen-sheets.py SHEETS_DIR ASSETS_DIR       SHEETS_DIR holds Q1.png … Q5.png (project files frost-queen-redraw/source)

Writes enemies/new-art/frostQueen-front.webp and -rear.webp (5 x 2 cells of 640: ready windup strike cast walk1 / walk2 guard hit great down) and the
standing pictures enemies/frost-queen.webp and frost-queen-back.webp (512 x 768). Feet at 95 % of the cell, the middle between the feet in the middle of the cell.
"""
import os, sys
import cv2, numpy as np
from PIL import Image
S, A = sys.argv[1:3]; C = 640; FEET = 608
ORDER = ['ready', 'windup', 'strike', 'cast', 'walk1', 'walk2', 'guard', 'hit', 'great', 'down']
# pose → sheet, cell, scale against "ready" (read from the head), middle between the feet in cell pixels of 1024
FRONT = dict(ready=('Q1', 0, 1, 512), windup=('Q1', 1, 1, 460), strike=('Q1', 2, 1, 600), cast=('Q1', 3, 1, 535), walk1=('Q3', 0, .97, 480), walk2=('Q3', 1, .97, 505), guard=('Q3', 2, .97, 480), hit=('Q3', 3, .97, 440), great=('Q5', 0, 1.03, 505), down=('Q5', 2, 1, 512))
REAR = dict(ready=('Q2', 0, 1, 512), windup=('Q2', 1, 1, 545), strike=('Q2', 2, 1, 450), cast=('Q2', 3, 1, 510), walk1=('Q4', 0, .97, 535), walk2=('Q4', 1, .97, 525), guard=('Q4', 2, .97, 505), hit=('Q4', 3, .97, 540), great=('Q5', 1, 1.03, 505), down=('Q5', 3, 1, 512))


def key(p):
    p = p.astype(np.float32); r, g, b = p[..., 0], p[..., 1], p[..., 2]; m = np.maximum(r, b); a = np.clip(1-(g-m-6)/235, 0, 1); a[a < .06] = 0
    c = np.clip((p-(1-a[..., None])*np.array([0, 255, 0]))/np.maximum(a[..., None], .02), 0, 255); c[..., 1] = np.minimum(c[..., 1], np.maximum(c[..., 0], c[..., 2])+4)
    a = (a*255).round().astype(np.uint8); n, lb, st, _ = cv2.connectedComponentsWithStats((a > 30).astype(np.uint8)); keep = np.isin(lb, [i for i in range(1, n) if st[i, 4] > 400])
    a[~cv2.dilate(keep.astype(np.uint8), np.ones((5, 5))).astype(bool)] = 0; return np.dstack([c.round().astype(np.uint8), a])


def place(cell, size, k, mid, feet_y):   # the figure at scale k with its lowest point on feet_y and mid in the middle
    y = np.where(cell[..., 3] > 60)[0].max(); f = cell.astype(np.float32); f[..., :3] *= f[..., 3:]/255; W, H = size
    small = cv2.resize(f, None, fx=k, fy=k, interpolation=cv2.INTER_AREA); o = cv2.warpAffine(small, np.float32([[1, 0, W/2-mid*k], [0, 1, feet_y-(y+1)*k]]), (W, H), flags=cv2.INTER_LINEAR)
    al = o[..., 3:]; return Image.fromarray(np.dstack([np.where(al > 1, o[..., :3]*255/np.maximum(al, 1), 0), al]).clip(0, 255).round().astype(np.uint8))


for view, T, still in (('front', FRONT, 'frost-queen'), ('rear', REAR, 'frost-queen-back')):
    sheets = {q: np.array(Image.open(os.path.join(S, q+'.png')).convert('RGB')) for q in {t[0] for t in T.values()}}; out = Image.new('RGBA', (C*5, C*2))
    for i, n in enumerate(ORDER):
        q, c, k, mid = T[n]; cell = key(sheets[q][c//2*1024:c//2*1024+1024, c % 2*1024:c % 2*1024+1024]); im = place(cell, (C, C), C/1024*k, mid, FEET+(12 if n == 'down' else 0))
        a = np.array(im)[..., 3]; assert max(a[0].max(), a[-1].max(), a[:, 0].max(), a[:, -1].max()) < 20, (view, n, 'touches the edge')
        out.paste(im, (i % 5*C, i//5*C))
        if n == 'ready': p = place(cell, (512, 768), .9, mid, 767); p.save(os.path.join(A, 'enemies', still+'.webp'), quality=92, method=6)   # both standing pictures look to the left, the game mirrors them
        if n == 'ready' and view == 'rear': p.transpose(Image.Transpose.FLIP_LEFT_RIGHT).save(os.path.join(A, 'enemies', still+'.webp'), quality=92, method=6)
    out.save(os.path.join(A, 'enemies/new-art', f'frostQueen-{view}.webp'), quality=92, method=5)
