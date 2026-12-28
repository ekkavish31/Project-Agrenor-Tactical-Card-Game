"""Brings the human-like enemies of today's battles to the build of the two leads (docs/ART-MASTER-TH.md, handoff section 3). Approved by Arze 24 Dec 2026.

  ASSETS=../agrenor-assets python3 tools/characters/monster-builds.py OUTDIR
ASSETS must hold the untouched pictures (asset repo commit ebef206). Writes the changed files to OUTDIR under the same paths. The queen's sheet gets new cell places: the numbers are printed and belong in js/asset-manifest.js.

soldier        head x1.20, body width x.92 · height kept
nulethSoldier  head x1.08, body width x.92 · height kept
bandit         walk x.91 (it was drawn bigger than the stand) · loose bits of other frames removed
frostQueen     (replaced in v98.1724 by frost-queen-sheets.py) sheet cells moved apart, so that a cell no longer shows the feet or hair of its neighbours (rear special x1.18 is `renderHeights` in the manifest)
"""
import json, os, sys
import cv2, numpy as np
from PIL import Image
A = os.environ.get('ASSETS', os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets')); OUT = sys.argv[1]; E = 'enemies/'
load = lambda f: Image.open(os.path.join(A, f)).convert('RGBA')
def save(im, f): p = os.path.join(OUT, f); os.makedirs(os.path.dirname(p), exist_ok=True); im.save(p, quality=92, method=4)
ss = lambda x, a, b: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(b-a), 0, 1))
def pre(im): a = np.array(im).astype(np.float32); a[..., :3] *= a[..., 3:]/255; return a
def post(a): al = np.clip(a[..., 3:], 0, 255); return Image.fromarray(np.dstack([np.where(al > 1, a[..., :3]*255/np.maximum(al, 1), 0), al]).clip(0, 255).round().astype(np.uint8))
def build(im, x0, x1, top, chin, head, body, feet, z):
    """head (x0..x1, top..chin in picture pixels) scaled evenly about the chin, the rest changes in width only, then all back to the old height; z = in-game pixels per picture pixel"""
    a = pre(im); H, W = a.shape[:2]; Y, X = np.mgrid[:H, :W].astype(np.float32); xc = (x0+x1)/2; h = chin-top; mid = W/2
    k = (feet-top)/((feet-chin)+h*head); Y = feet-(feet-Y)/k; X = mid+(X-mid)/k
    m = 1-ss(np.hypot((X-xc)/((x1-x0)/2*head), (Y-(chin-h*.5*head))/(h*.5*head)), 1, 1.4); m *= 1-ss(Y, chin-4/z, chin+9/z)
    sx = (1-m)*(mid+(X-mid)/body+(xc-mid)*(1-1/body))+m*(xc+(X-xc)/head); sy = (1-m)*Y+m*(chin+(Y-chin)/head)
    return post(cv2.remap(a, sx.astype(np.float32), sy.astype(np.float32), cv2.INTER_CUBIC, borderValue=(0,)*4))
def main_only(im):
    """keeps the figure, drops loose bits that belong to another frame"""
    a = np.array(im); n, lb, st, _ = cv2.connectedComponentsWithStats((a[..., 3] > 40).astype(np.uint8), connectivity=8); big = 1+int(st[1:, 4].argmax()); near = cv2.dilate((lb == big).astype(np.uint8), np.ones((3, 3)))
    loose = cv2.dilate(((lb > 0) & (lb != big)).astype(np.uint8), np.ones((9, 9))); a[(loose > 0) & (near == 0)] = 0; return Image.fromarray(a)
def scaled(im, k, px, py): return post(cv2.warpAffine(pre(im), np.float32([[k, 0, px*(1-k)], [0, k, py*(1-k)]]), im.size, flags=cv2.INTER_AREA))

S = dict(head=1.2, body=.92, feet=304, z=1.248); N = dict(head=1.08, body=.92, feet=764, z=.5)
save(build(load(E+'soldier.webp'), 102, 150, 40, 94, **S), E+'soldier.webp'); save(build(load(E+'soldier-back.webp'), 144, 192, 33, 84, **S), E+'soldier-back.webp')
im = load(E+'new-art/soldier-poses.webp'); o = Image.new('RGBA', im.size)
for i, head in enumerate(((170, 218, 40, 94), (141, 186, 40, 97), (128, 176, 33, 84), (135, 183, 33, 77))):
    x, y = i % 2*320, i//2*320; o.paste(build(im.crop((x, y, x+320, y+320)), *head, **S), (x, y))
save(o, E+'new-art/soldier-poses.webp')
save(build(load(E+'nulethSoldier.webp'), 150, 315, 117, 273, **N), E+'nulethSoldier.webp'); save(build(load(E+'nulethSoldier-back.webp'), 215, 358, 120, 258, **N), E+'nulethSoldier-back.webp')
for f, k in (('se-walk', .91), ('ne-walk', .91), ('se-strike', 1), ('ne-strike', 1), ('ne-windup', 1), ('se-down', 1), ('ne-down', 1)):
    im = load(f'{E}animations/bandit/{f}.webp'); o = Image.new('RGBA', im.size)
    for x in range(0, im.width, 512): q = main_only(im.crop((x, 0, x+512, 512))); o.paste(scaled(q, k, 256, 486.4) if k != 1 else q, (x, 0))
    save(o, f'{E}animations/bandit/{f}.webp')
Q = {0: (59, 8, 273, 309), 1: (405, 13, 267, 299), 2: (727, 11, 259, 304), 3: (1076, 4, 317, 314), 6: (740, 314, 239, 259), 7: (1045, 406, 374, 155), 8: (37, 567, 263, 276), 9: (403, 569, 269, 266), 10: (739, 567, 259, 275), 11: (1080, 557, 296, 286), 12: (43, 837, 404, 250), 13: (413, 830, 243, 257), 14: (742, 841, 216, 251), 15: (1038, 940, 380, 149)}
im = load(E+'animations/v32/queen-fixed.webp'); o = Image.new('RGBA', (1426+72, 1103+48)); new = {}
for i, (x, y, w, h) in Q.items(): X, Y = x+(0, 48, 60, 72)[i % 4], y+16*(i//4); o.paste(main_only(im.crop((x, y, x+w, y+h))), (X, Y)); new[f'{x},{y},{w},{h}'] = f'{X},{Y},{w},{h}'
save(o, E+'animations/v32/queen-fixed.webp'); print(json.dumps(new)); print(o.size)
