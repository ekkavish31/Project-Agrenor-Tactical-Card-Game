"""Makes single poses as big as the same person's standing picture (docs/ART-MASTER-TH.md, section 2). Approved by the creator 24 Dec 2026.

  ASSETS=../agrenor-assets python3 tools/characters/pose-heads.py OUTDIR [women-set.json | men-set.json]
ASSETS must hold the pictures from before the change: asset repo commit 70660e4 for pose-heads.json, 6bb10a9 for women-set.json (the women's
common set, locked by the creator 24 Dec 2026; it is applied on top of pose-heads.json), 5c0a2cd8 for men-set.json (the men's common set, locked the same day). Writes the changed files to OUTDIR under the same paths.

pose-heads.json: { picture: [ { box, head, whole, cell?, feet, mirror?, with? } ] }
  box    the head x, y, w, h (chin = lower edge), in pixels of the picture (or of the cell)
  head   the head is scaled evenly by this about the chin and fades into the shoulders · whole = the figure is scaled by this about the feet
  body   the body is made this much narrower (the head keeps its own even scale) · only with the creator's word
  down   the head sits this many pixels lower, which makes the neck shorter
  lift   the whole picture sits this many pixels higher, so that its feet stand on the same ground as the other poses
  waist  x, y of a waist that is made a little wider, taken from the arms beside it (Hilda)
  cell   x, y, size of the cell in a sheet · mirror = picture that is this one mirrored · with = pictures (held things, grip guides) that take the same change
"""
import json, os, sys
import cv2, numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); A = os.environ.get('ASSETS', os.path.join(HERE, '../../assets'))


def ss(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def source(X, Y, W, H, box, head, whole, feet, body=1, down=0, lift=0, **_):
    """where the pixel at X, Y comes from"""
    fx, fy = W / 2, H * feet; Y = Y + lift; X, Y = fx + (X - fx) / whole / body, fy + (Y - fy) / whole
    x, y, w, h = box; xc, chin = x + w / 2, y + h
    if down: Y = Y - down * (1 - ss(Y, chin + down, chin + down + 8))
    m = 1 - ss(np.hypot((X - xc) / (w * .54), (Y - (chin - h / 2)) / (h * .54)), .95, 1.75)
    return xc + (X - xc) * (1 + (body / head - 1) * m), chin + (Y - chin) * (1 + (1 / head - 1) * m)


def moved(px, py, W, H, **e):
    """where the point px, py of the old picture ends up (a weapon grip, for example)"""
    X, Y = px, py
    for _ in range(60): sx, sy = source(np.float64(X), np.float64(Y), W, H, **e); X, Y = X + (px - sx) * .8, Y + (py - sy) * .8
    return float(X), float(Y)


def waist(im, at, sg=11, a=14., b=17., c=40.):
    A = np.array(im).astype(np.float32); A[..., :3] *= A[..., 3:] / 255; H, W = A.shape[:2]; Y, X = np.mgrid[:H, :W].astype(np.float32); cx, cy = at; u = np.abs(X - cx)
    s = np.where(u < b, u * a / b, np.where(u < c, a + (u - b) * (c - a) / (c - b), u)); x = cx + np.sign(X - cx) * (u + (s - u) * np.exp(-((Y - cy) / sg) ** 2 / 2))
    q = cv2.remap(A, x.astype(np.float32), Y, cv2.INTER_CUBIC); al = np.clip(q[..., 3:], 0, 255)
    return Image.fromarray(np.dstack([np.where(al > 1, q[..., :3] * 255 / np.maximum(al, 1), 0), al]).clip(0, 255).round().astype(np.uint8))


def change(im, e):
    if 'waist' in e: return waist(change(im, {k: v for k, v in e.items() if k != 'waist'}), e['waist'])
    if 'cell' in e:
        x, y, z = e['cell']; o = im.copy(); o.paste(change(im.crop((x, y, x + z, y + z)), {k: v for k, v in e.items() if k != 'cell'}), (x, y)); return o
    a = np.array(im).astype(np.float32); a[..., :3] *= a[..., 3:] / 255; H, W = a.shape[:2]; Y, X = np.mgrid[:H, :W].astype(np.float32)
    sx, sy = source(X, Y, W, H, **e); o = cv2.remap(a, sx.astype(np.float32), sy.astype(np.float32), cv2.INTER_CUBIC, borderValue=(0,) * 4); al = np.clip(o[..., 3:], 0, 255)
    return Image.fromarray(np.dstack([np.where(al > 1, o[..., :3] * 255 / np.maximum(al, 1), 0), al]).clip(0, 255).round().astype(np.uint8))


def main(out, data='pose-heads.json'):
    def load(f): return Image.open(os.path.join(A, f)).convert('RGBA')
    def save(im, f): p = os.path.join(out, f); os.makedirs(os.path.dirname(p), exist_ok=True); im.save(p, quality=92, method=4)
    def middle(im): b = im.getchannel('A').point(lambda v: 255 * (v > 128)).getbbox(); return (b[0] + b[2]) / 2
    n = 0
    for f, L in json.load(open(os.path.join(HERE, data))).items():
        im = load(f); mirror = None
        for e in L:
            for g in e.get('with', []): save(change(load(g), e), g); n += 1
            mirror = e.get('mirror') or mirror; im = change(im, e)
        save(im, f); n += 1
        if mirror:   # some mirrored walks stand a few pixels to the side: keep that place
            flip = lambda i: i.transpose(Image.FLIP_LEFT_RIGHT); d = round(middle(load(mirror)) - middle(flip(load(f)))); q = Image.new('RGBA', im.size); q.paste(flip(im), (d, 0)); save(q, mirror); n += 1
    print(n, 'pictures')


if __name__ == '__main__': main(*sys.argv[1:3])
