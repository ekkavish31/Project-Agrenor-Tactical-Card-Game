"""Changes a character's build in the ORIGINAL pictures (method: docs/ART-MASTER-TH.md, section 2).

The head is scaled evenly in both directions, the body changes in width only, and the two blend just below the chin.
The feet stay on their row. Always run it on untouched pictures, never on an already reshaped one.

  python3 tools/characters/reshape.py --head 0.92 --body 0.90 --chin 0.78 --out OUTDIR picture.webp [more.webp ...]

--chin   height of the chin as a share of the standing figure, measured from the feet (the leads: 0.785)
--staff  keep something held beside the head (a staff) out of the head scaling
Prints old and new figure height: multiply the character's CHARACTER_SCALE_ADJUST.global by old/new to keep the height.
"""
import argparse, os
import cv2, numpy as np
from PIL import Image


def reshape(im, head, body, xc, chin, blend=16, pad=40):
    """xc = x of the middle of the head, chin = row of the chin, both in picture pixels."""
    a = np.array(im.convert('RGBA')); W = a.shape[1]
    a = np.pad(a, ((pad, 0), (0, 0), (0, 0))); chin += pad; H = a.shape[0]
    al = a[..., 3:] / 255.; p = np.dstack([a[..., :3] * al, a[..., 3]]).astype(np.float32)
    yi = np.arange(0, (H + 80) * 4) / 4 - 40
    t = np.clip((yi - chin) / blend, 0, 1); t = t * t * (3 - 2 * t)
    sy, sx = head + (1 - head) * t, head + (body - head) * t
    yo = np.cumsum(sy) / 4; i = np.searchsorted(yi, chin + blend); yo += yi[i] - yo[i]
    Y, X = (np.arange(H * 2) + .5) / 2 - .5, (np.arange(W * 2) + .5) / 2 - .5
    ys = np.interp(Y, yo, yi); sc = np.interp(ys, yi, sx); x1 = W / 2 + (xc - W / 2) * body
    o = cv2.remap(p, (xc + (X[None] - x1) / sc[:, None]).astype(np.float32), np.repeat(ys[:, None], W * 2, 1).astype(np.float32), cv2.INTER_CUBIC, borderValue=(0,) * 4)
    o = cv2.resize(o, (W, H), interpolation=cv2.INTER_AREA); A = np.clip(o[..., 3:], 0, 255)
    r = np.clip(np.dstack([np.where(A > 0, o[..., :3] * 255 / np.maximum(A, 1e-3), 0), A]), 0, 255).round().astype(np.uint8)
    if r[:pad, :, 3].max() > 8: raise ValueError('the head leaves the top of the canvas')
    return Image.fromarray(r[pad:])


def runs(row):
    x = np.where(row)[0]
    return [(r[0], r[-1]) for r in np.split(x, np.where(np.diff(x) > 2)[0] + 1)] if len(x) else []


def rows(im): return np.where((np.array(im)[..., 3] > 128).any(1))[0]


def figure(im, chin_share):
    m = np.array(im)[..., 3] > 128; y = rows(im); h = y[-1] - y[0] + 1; chin = y[-1] - chin_share * h
    top = int(y[0] + .06 * h); col = m[top:int(chin)].sum(0)
    q = max(runs(col > (int(chin) - top) * .35), key=lambda r: r[1] - r[0])
    return (q[0] + q[1]) / 2, chin


def convert(im, head, body, chin_share, staff=False):
    im = im.convert('RGBA'); z = im.width / 384; xc, chin = figure(im, chin_share); blend, pad = 16 * z, round(40 * z)
    if not staff: return reshape(im, head, body, xc, chin, blend, pad)
    a = np.array(im); al = a[..., 3] > 40; S = np.zeros(al.shape, bool)
    for y in range(int(chin + blend) + 1):
        for l, r in runs(al[y]):
            if r < xc - 35 * z or l > xc + 35 * z: S[y, max(l - 1, 0):r + 2] = 1
    s = a.copy(); s[~S] = 0; a[S] = 0
    o = reshape(Image.fromarray(a), head, body, xc, chin, blend, pad)
    o.alpha_composite(reshape(Image.fromarray(s), 1, body, xc, -39 * z, 1, pad)); return o


if __name__ == '__main__':
    q = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    q.add_argument('--head', type=float, required=True); q.add_argument('--body', type=float, required=True); q.add_argument('--chin', type=float, default=.785)
    q.add_argument('--staff', action='store_true'); q.add_argument('--out', required=True); q.add_argument('pictures', nargs='+'); v = q.parse_args()
    os.makedirs(v.out, exist_ok=True)
    for p in v.pictures:
        im = Image.open(p).convert('RGBA'); o = convert(im, v.head, v.body, v.chin, v.staff); d = os.path.join(v.out, os.path.basename(p))
        if os.path.abspath(d) == os.path.abspath(p): raise SystemExit('--out must not be the folder of the originals')
        o.save(d, quality=92, method=4); a, b = rows(im), rows(o); e = np.array(o)[..., 3] > 10
        print(p, 'height', np.ptp(a) + 1, '->', np.ptp(b) + 1, 'TOUCHES THE EDGE' if e[:, 0].any() or e[:, -1].any() else '')
