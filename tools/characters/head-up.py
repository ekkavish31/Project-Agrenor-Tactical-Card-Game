#!/usr/bin/env python3
"""Turn the heads that look at the ground so that they look straight ahead (28 Dec 2026, v98.1720).

The user's rule: ONLY the head moves. Body, hands and weapons stay pixel for pixel, so the weapon anchors stay valid.
The head is cut out as one stiff piece, turned round the neck joint and laid back; the few pixels the chin leaves
behind are filled from the clothes beside them. Long hair, ribbons and ponytails turn less and less with the distance.

head-up.json  source   = the commit of agrenor-assets with the untouched pictures (never run on turned ones)
              newer    = pictures that were redrawn later: commit -> their files
              people   = head box, neck joint and face centre on one reference picture
              pictures = person, direction, file, centre of the matched head x y, its scale, its own turn, degrees to turn,
                         and (optional) pixels to push the head back over the neck
              soft     = file, neck x y, face centre x y, degrees: hood and curls all round the face, nothing to cut out;
                         the turn dies away between the chin and the shoulders instead

  python3 tools/characters/head-up.py              pictures into assets/
  python3 tools/characters/head-up.py --out DIR    pictures into DIR
  python3 tools/characters/head-up.py --wear       moves the hats, hair outlines and symbols of js/job-wear-data.js along
                                                   (once: read from the game commit given by --wear-from, default HEAD)
"""
import argparse, io, json, os, subprocess
from concurrent.futures import ProcessPoolExecutor
import cv2
import numpy as np
from PIL import Image, ImageOps

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
ASSETS = os.path.join(ROOT, 'assets')
DATA = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'head-up.json')))
LONG = ('female', 'luna', 'kier', 'nadia', 'sigrid')
HAIR_MIN_LIGHT = {'female': 45, 'luna': 95}


def disc(n): return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
def square(n): return np.ones((n, n), np.uint8)
def smooth(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


NEWER = {p: commit for commit, paths in DATA.get('newer', {}).items() for p in paths}


def original(path):
    raw = subprocess.run(['git', '-C', ASSETS, 'show', f"{NEWER.get(path, DATA['source'])}:{path}"], check=True, capture_output=True).stdout
    return Image.open(io.BytesIO(raw)).convert('RGBA')


class Spot:
    """Where the head of one picture is. South-east pictures are handled mirrored, as south-west."""
    def __init__(self, row):
        self.who, self.dir, self.path, self.x, self.y, self.scale, self.own, self.turn = row[:8]
        self.back = row[8] if len(row) > 8 else 0                         # to the right: these people look to the left
        self.attack = 'attacks' in self.path
        self.person = DATA['people'][self.who]
        x, y, w, h = self.person['head']
        # the centre of the patch the head was found with
        self._c = ((x + int(w * .1) + x + int(w * .95)) / 2, (y + int(h * .35) + y + h - 3) / 2)
        cx, cy = self.move((x + w / 2, y + h / 2))
        self.centre, self.w, self.h = (cx, cy), w * self.scale, h * self.scale
        self.left, self.top = cx - self.w / 2, cy - self.h / 2
        self.chin = self.top + self.h
        self.neck, self.face = self.move(self.person['neck']), self.move(self.person['face'])

    def move(self, p):
        r = np.deg2rad(self.own)
        dx, dy = (p[0] - self._c[0]) * self.scale, (p[1] - self._c[1]) * self.scale
        return self.x + dx * np.cos(r) - dy * np.sin(r), self.y + dx * np.sin(r) + dy * np.cos(r)

    def turned(self, x, y):
        """Where a point that is fixed to the head goes."""
        t = np.deg2rad(self.turn)
        dx, dy = x - self.neck[0], y - self.neck[1]
        return self.neck[0] + self.back + dx * np.cos(t) - dy * np.sin(t), self.neck[1] + dx * np.sin(t) + dy * np.cos(t)


def grab(rgb, alpha, inside, outside):
    g = np.full(alpha.shape, cv2.GC_PR_BGD, np.uint8)
    g[inside > 0] = cv2.GC_PR_FGD
    g[cv2.erode(inside, square(7)) > 0] = cv2.GC_FGD
    g[(outside > 0) | (alpha < 40)] = cv2.GC_BGD
    cv2.setRNGSeed(1)
    cv2.grabCut(rgb[..., ::-1].copy(), g, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
    m = ((g == cv2.GC_FGD) | (g == cv2.GC_PR_FGD)).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    return (lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8) if n > 1 else m


_ref = {}
def reference_head(who):
    if who not in _ref:
        p = DATA['people'][who]
        a = np.array(original(p['ref']))
        x, y, w, h = p['head']
        H, W = a.shape[:2]
        Y, X = np.mgrid[:H, :W]
        r = np.hypot((X - x - w / 2) / (w / 2), (Y - y - h / 2) / (h / 2))
        _ref[who] = grab(a[..., :3], a[..., 3], (r < .86).astype(np.uint8), ((r > 1.3) | (Y > y + h + 1)).astype(np.uint8))
    return _ref[who]


def body_mask(s, a):
    """Clothes, arms and hands: all that is not head or hair and hangs together with what lies below the chin."""
    H, W = a.shape[:2]
    alpha = a[..., 3]
    x, y, w, h = s.person['head']
    k, r = s.scale, np.deg2rad(s.own)
    M = np.array([[k * np.cos(r), -k * np.sin(r), 0], [k * np.sin(r), k * np.cos(r), 0]], np.float32)
    M[:, 2] = np.array(s.centre) - M[:, :2] @ np.array([x + w / 2, y + h / 2])
    guess = (cv2.warpAffine(reference_head(s.who) * 255, M, (W, H)) > 127).astype(np.uint8)
    head = grab(a[..., :3], alpha, guess, 1 - cv2.dilate(guess, disc(17)))
    body = ((alpha > 90) & (head == 0)).astype(np.uint8)
    Y, X = np.mgrid[:H, :W]
    if s.who in LONG:
        body[(Y < s.top + s.h * .72) & (X > s.left + s.w * .7)] = 0        # ponytail, ribbon, ends of the head band
    if s.who in ('sigrid', 'nadia') and not s.attack:                       # the long lock in front of the shoulder
        body[(Y < s.chin + 42 * k) & (X < s.left + s.w * .3)] = 0
    if s.who == 'nadia' and s.attack:                                       # her raised arm starts at the chin: only what is black like the hair
        lab = cv2.cvtColor(a[..., :3], cv2.COLOR_RGB2LAB).astype(np.float32)
        black = (lab[..., 0] < 95) & (np.hypot(lab[..., 1] - 133, lab[..., 2] - 126) < 9)
        black = cv2.morphologyEx(black.astype(np.uint8), cv2.MORPH_CLOSE, square(3)) > 0
        body[(Y < s.chin - 9 * k) & (X < s.left + s.w * .3)] = 0
        body[black & (Y < s.chin + 12 * k) & (X < s.left + s.w * .3)] = 0
    if s.who in HAIR_MIN_LIGHT:
        lab = cv2.cvtColor(a[..., :3], cv2.COLOR_RGB2LAB).astype(np.float32)
        crown = (((X - s.centre[0]) / (s.w * .42)) ** 2 + ((Y - s.top - s.h * .27) / (s.h * .2)) ** 2 < 1) & (alpha > 200) & (lab[..., 0] > 90)
        hue = np.median(lab[crown], 0)
        like = (np.hypot(lab[..., 1] - hue[1], lab[..., 2] - hue[2]) < 7) & (lab[..., 0] > HAIR_MIN_LIGHT[s.who])
        like &= np.hypot((X - s.centre[0]) / s.w, (Y - s.centre[1]) / s.h) < 1.5
        if s.who == 'female':
            like &= X > s.left + s.w * .6
        like = cv2.morphologyEx(like.astype(np.uint8), cv2.MORPH_OPEN, disc(3))
        _, parts = cv2.connectedComponents(like)
        on = np.unique(parts[crown])
        body[np.isin(parts, on[on > 0])] = 0
    core = cv2.morphologyEx(body, cv2.MORPH_OPEN, disc(max(5, int(9 * k) | 1)))   # a thin rim of hair is not body
    _, parts = cv2.connectedComponents(core)
    low = np.unique(parts[min(H - 1, int(s.chin + 4)):])
    core = np.isin(parts, low[low > 0]).astype(np.uint8)
    return body & cv2.dilate(core, square(5))


def nearest_colour(rgb, mask):
    d, lab = cv2.distanceTransformWithLabels(1 - mask, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    yy, xx = np.where(mask > 0)
    lut = np.zeros((lab.max() + 1, 3), np.uint8)
    lut[lab[yy, xx]] = rgb[yy, xx]
    return d, lut[lab]


def turn_head(s, a):
    H, W = a.shape[:2]
    alpha, k = a[..., 3], s.scale
    long = s.who in LONG
    body = body_mask(s, a)
    Y, X = np.mgrid[:H, :W].astype(np.float32)
    away = np.hypot((X - s.centre[0]) / s.w, (Y - s.centre[1]) / (s.h * .95))
    solid = ((alpha > 90) & (body == 0)).astype(np.uint8)
    to_body = cv2.distanceTransform(1 - body, cv2.DIST_L2, 5)
    zone = (away < (1.9 if long else 1.0)) & (Y < s.chin + (45 if long else 10) * k)
    core = cv2.morphologyEx(solid & zone.astype(np.uint8), cv2.MORPH_OPEN, square(3))
    _, parts, st, _ = cv2.connectedComponentsWithStats(core)
    core = (parts == 1 + int(np.argmax(st[1:, 4]))).astype(np.uint8)
    to_core = cv2.distanceTransform(1 - core, cv2.DIST_L2, 5)
    # faint rim pixels go with whichever part they touch
    head = ((alpha > 0) & (body == 0) & zone & (to_core <= to_body) & (to_core < 7)).astype(np.uint8)
    piece = cv2.dilate(head, disc(3)) & ((alpha > 90) | (head > 0)).astype(np.uint8)   # with its dark outline
    rest = ((alpha > 0) & (piece == 0)).astype(np.uint8)

    # the body, and under the head a little cloth in the colour next to it
    src = cv2.erode(((rest > 0) & (alpha > 200)).astype(np.uint8), disc(7 if k > .8 else 5))
    d, colour = nearest_colour(a[..., :3], src)
    colour = cv2.GaussianBlur(colour, (0, 0), .8)
    inner = cv2.distanceTransform((alpha > 60).astype(np.uint8), cv2.DIST_L2, 5)
    fill = (piece > 0) & (d < 9 * k + 3) & (inner > np.minimum(d, 5 * k + 2))
    if s.who in ('sigrid', 'nadia') and s.attack:                           # between the lock and the shoulder there is air
        fill &= (d < 3) | (X > s.left + s.w * .3)
    base = a.astype(np.float32)
    base[piece > 0] = 0
    soft = cv2.GaussianBlur((fill | (rest > 0)).astype(np.float32), (0, 0), 1)               # no stair steps
    base[fill] = np.dstack([colour.astype(np.float32), 255 * smooth(soft, .3, .8)])[fill]
    base[..., :3] *= base[..., 3:] / 255

    # the head
    top = a.astype(np.float32)
    edge = np.where(cv2.dilate(rest, square(3)) > 0, 1, 2)
    top[..., 3] *= np.clip(cv2.GaussianBlur(piece.astype(np.float32), (0, 0), .7) * edge, 0, 1) * (piece > 0)
    top[..., :3] *= top[..., 3:] / 255
    fade = (1 - smooth(away, .8, 1.6)) * (1 - smooth(Y, s.chin + 2 * k, s.chin + 45 * k)) if long else 1
    t = np.deg2rad(s.turn) * fade
    dx, dy, c, n = X - s.back * fade - s.neck[0], Y - s.neck[1], np.cos(t), np.sin(t)
    sx, sy = s.neck[0] + dx * c + dy * n, s.neck[1] - dx * n + dy * c
    lift = np.exp(-(((sx - s.face[0]) / (s.w * .42)) ** 2 + ((sy - s.face[1]) / (s.h * .34)) ** 2) ** 1.5)
    sy = sy + .4 * s.turn * k * lift                                                  # the features go up a little too
    top = np.clip(cv2.remap(top, sx.astype(np.float32), sy.astype(np.float32), cv2.INTER_CUBIC, borderValue=(0,) * 4), 0, 255)
    top[..., :3] = np.minimum(top[..., :3], top[..., 3:])
    out = top + base * (1 - top[..., 3:] / 255)
    A = out[..., 3:]
    out = np.dstack([np.where(A > 1, out[..., :3] * 255 / np.maximum(A, 1), 0), A]).clip(0, 255).round().astype(np.uint8)

    # hairline cracks between head and clothes, and crumbs that were not there before
    full = (out[..., 3] > 128).astype(np.uint8)
    shut = cv2.morphologyEx(full, cv2.MORPH_CLOSE, disc(3))
    _, parts, st, _ = cv2.connectedComponentsWithStats(1 - shut)
    pocket = (shut == 0) & (st[parts, 4] < 60 * k)                                    # closed in on all sides
    crack = ((shut > 0) | pocket) & (full == 0) & (alpha > 200) & (to_body < (2 if long else 7 * k + 1))
    _, colour = nearest_colour(out[..., :3], full)
    out[crack] = np.dstack([colour, np.full((H, W), 255, np.uint8)])[crack]
    count, parts, st, _ = cv2.connectedComponentsWithStats((out[..., 3] > 20).astype(np.uint8))
    for i in range(1, count):
        if st[i, 4] < 60 and (alpha[parts == i] > 20).mean() < .95:
            out[parts == i] = 0
    still = (piece == 0) & (top[..., 3] < 2) & (out[..., 3] > 0)
    out[still] = a[still]
    return out


def make(job):
    row, out = job
    cv2.setNumThreads(1)
    s = Spot(row)
    im = original(s.path)
    im = Image.fromarray(turn_head(s, np.array(ImageOps.mirror(im) if s.dir == 'se' else im)))
    path = os.path.join(out, s.path)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    (ImageOps.mirror(im) if s.dir == 'se' else im).save(path, quality=95, method=4)


def make_soft(job):
    (path, nx, ny, fx, fy, turn), out = job
    a = np.array(original(path)).astype(np.float32)
    a[..., :3] *= a[..., 3:] / 255
    Y, X = np.mgrid[:a.shape[0], :a.shape[1]].astype(np.float32)
    chin = fy + 20
    end = chin + 6 + 28 * smooth(X, fx - 30, fx - 5)                      # the raised sleeve starts right at the chin
    fade = (1 - smooth(Y, end - 36, end)) * (1 - smooth(np.hypot(X - fx - 12, Y - fy + 12), 58, 100))
    t = np.deg2rad(turn) * fade
    dx, dy, c, n = X - nx, Y - ny, np.cos(t), np.sin(t)
    sx, sy = nx + dx * c + dy * n, ny - dx * n + dy * c
    sy += .4 * turn * np.exp(-(((sx - fx) / 32) ** 2 + ((sy - fy) / 24) ** 2) ** 1.5)
    o = np.clip(cv2.remap(a, sx.astype(np.float32), sy.astype(np.float32), cv2.INTER_CUBIC, borderValue=(0,) * 4), 0, 255)
    A = o[..., 3:]
    o = np.dstack([np.where(A > 1, o[..., :3] * 255 / np.maximum(A, 1), 0), A]).clip(0, 255).round().astype(np.uint8)
    path = os.path.join(out, path)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    Image.fromarray(o).save(path, quality=95, method=4)


def wear(commit):
    """Everything of the job clothes that sits on the head follows it."""
    file = 'js/job-wear-data.js'
    text = subprocess.run(['git', '-C', ROOT, 'show', f'{commit}:{file}'], check=True, capture_output=True, text=True).stdout
    start = text.index('window.JOB_WEAR=') + len('window.JOB_WEAR=')
    data = json.loads(text[start:].strip().rstrip(';'))
    size, moved = 384, 0
    for row in DATA['pictures']:
        e = data.get('assets/' + row[2])
        if not e or 'a' in e:
            continue
        s, flip = Spot(row), row[1] == 'se'

        def go(x, y):
            X, Y = s.turned(size - x if flip else x, y)
            return round(float(size - X if flip else X), 1), round(float(Y), 1)
        if 'e' in e:                                                                  # y -60 is the upper edge of the canvas
            e['e'] = [[v for i in range(0, len(q), 2) for v in (go(q[i], q[i + 1]) if q[i + 1] > -60 else (q[i], q[i + 1]))] for q in e['e']]
        if 's' in e:
            cx = float(size - s.centre[0] if flip else s.centre[0])                       # the Expert symbol floats over the head: it goes as far as the head does, not round the neck
            hx, hy = go(cx, float(s.centre[1]))
            e['s'] = [round(e['s'][0] + hx - cx, 1), round(e['s'][1] + hy - float(s.centre[1]), 1)]
        if 'q' in e:
            x0, x1, y, k = e['q']
            ax, ay = go(x0, y)
            e['q'] = [ax, round(x1 + ax - x0, 1), round((ay + y) / 2, 1), k]
        for line in e.get('w', {}).values():
            for piece in line:
                for p in piece:
                    _, _, _, w, h, dx, dy = p
                    cx, cy = dx + w / 2, dy + h * .8                                  # the brim, not the tip
                    mx = size - cx if flip else cx
                    if cy < s.top + s.h * .55 and abs(mx - s.centre[0]) < s.w * .6:
                        nx, ny = go(cx, cy)
                        p[5], p[6] = dx + round(nx - cx), dy + round(ny - cy)
        moved += 1
    with open(os.path.join(ROOT, file), 'w') as f:
        f.write(text[:start] + json.dumps(data, separators=(',', ':'), ensure_ascii=False).replace('},"assets/', '},\n"assets/') + ';\n')
    print(moved, 'pictures of', file)


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default=ASSETS)
    ap.add_argument('--wear', action='store_true')
    ap.add_argument('--wear-from', default='HEAD')
    o = ap.parse_args()
    if o.wear:
        wear(o.wear_from)
    else:
        with ProcessPoolExecutor(4) as pool:
            list(pool.map(make, [(r, o.out) for r in DATA['pictures']], chunksize=8))
            list(pool.map(make_soft, [(r, o.out) for r in DATA['soft']]))
        print(len(DATA['pictures']) + len(DATA['soft']), 'pictures')
