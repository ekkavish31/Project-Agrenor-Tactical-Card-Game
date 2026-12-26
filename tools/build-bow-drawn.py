"""assets/tactics/<bow>-drawn.webp = a bow picture of assets/tactics with its string pulled back and an arrow on it (every bow in BOWS).
Used while a lead stands with the bow drawn or takes aim (js/town-battle.js weaponDef 'bow-drawn'); the frame and pivot are repeated there and in js/weapon-anchors.js WEXTRA.
Run again after a bow picture changes or a new one comes:  python3 tools/build-bow-drawn.py"""
from PIL import Image, ImageDraw
import numpy as np

PAD, PULL, K = 190, 232, 4          # room for the string hand · grip to string hand, both for a 128 × 320 picture · supersampling
# grip = the middle of the handle · tips = where the string is tied · wipe = areas where the resting string runs along the limb · line, edge = the colours of the string
BROWN = ((171, 146, 118, 255), (36, 14, 6, 235))
BOWS = {
    'bow': dict(grip=(76, 160), tips=((51, 22), (51, 298)), col=BROWN),
    'owlBow': dict(grip=(155, 320), tips=((212, 22), (149, 612)), wipe=(((0, 20), (207, 20), (205, 37), (194, 50), (176, 62), (153, 76), (134, 98), (122, 126), (0, 140)), ((0, 500), (119, 500), (124, 530), (131, 560), (141, 592), (146, 610), (0, 610))), col=((226, 218, 210, 255), (30, 24, 26, 235))),
    'antlerBow': dict(grip=(155, 320), tips=((67, 60), (67, 588)), col=((178, 188, 194, 255), (22, 30, 38, 235))),
    'rootBow': dict(grip=(155, 320), tips=((101, 74), (101, 568)), col=((214, 180, 118, 255), (40, 24, 12, 235))),
}


def without_string(name, bow):
    """the resting string goes: fixed columns in the first picture, else the thin separate strip left of the limbs in every row"""
    if name == 'bow':
        bow[34:291, 48:55] = 0
        for y in range(24, 34): bow[y, 48:53] = 0
        for y in range(288, 296): bow[y, 48:52] = 0
        return
    (_, y0), (_, y1) = BOWS[name]['tips']
    for y in range(y0, y1):
        xs = np.where(bow[y, :, 3] > 8)[0]; cut = np.where(np.diff(xs) > 1)[0]
        if len(cut) and cut[0] < 34: bow[y, :xs[cut[0]] + 1] = 0
    if BOWS[name].get('wipe'):
        m = Image.new('L', (bow.shape[1], bow.shape[0])); d = ImageDraw.Draw(m)
        for q in BOWS[name]['wipe']: d.polygon(q, fill=255)
        bow[np.array(m) > 0] = 0


def build(name):
    o = BOWS[name]; bow = np.array(Image.open(f'assets/tactics/{name}.webp').convert('RGBA')); h, w = bow.shape[:2]; f = h / 320; pad = round(PAD * f)
    without_string(name, bow)
    gx, gy = o['grip'][0] + pad, o['grip'][1]; px = gx - PULL * f
    P = lambda *q: [(x * K, y * K) for x, y in q]; F = lambda *q: P(*[(x0 + dx * f, gy + dy * f) for x0, dx, dy in q])
    tips = [(x + pad, y) for x, y in o['tips']]
    back = Image.new('RGBA', ((w + pad) * K, h * K)); d = ImageDraw.Draw(back)
    for col, wd in ((o['col'][1], 3.2), (o['col'][0], 1.6)): d.line(P(tips[0], (px, gy), tips[1]), fill=col, width=round(wd * f * K), joint='curve')
    front = Image.new('RGBA', back.size); d = ImageDraw.Draw(front); tip = gx + 44 * f
    d.line(F((px, 0, 0), (tip, -12, 0)), fill=(44, 24, 12, 255), width=round(5 * f * K)); d.line(F((px, 0, -.5), (tip, -12, -.5)), fill=(186, 134, 78, 255), width=round(2.6 * f * K))
    d.polygon(F((tip, -16, -7), (tip, 6, 0), (tip, -16, 7), (tip, -12, 0)), fill=(38, 40, 48, 255))
    d.polygon(F((tip, -13, -4.5), (tip, 3, 0), (tip, -11, 0)), fill=(214, 222, 232, 255)); d.polygon(F((tip, -13, 4.5), (tip, 3, 0), (tip, -11, 0)), fill=(140, 150, 166, 255))
    for s in (-1, 1):
        d.polygon(F((px, 6, 0), (px, 2, 8 * s), (px, 24, 7 * s), (px, 32, 0)), fill=(70, 30, 22, 255))
        d.polygon(F((px, 8, s), (px, 5, 6.4 * s), (px, 23, 5.6 * s), (px, 29, s)), fill=(196, 74, 52, 255) if s < 0 else (158, 52, 40, 255))
    small = lambda im: im.resize((w + pad, h), Image.LANCZOS)
    b = Image.new('RGBA', (w + pad, h)); b.paste(Image.fromarray(bow), (pad, 0))
    out = Image.alpha_composite(Image.alpha_composite(small(back), b), small(front)); dst = f'assets/tactics/{name}-drawn.webp'
    out.save(dst, quality=92, method=6, exact=False); print(dst, out.size, 'pivot', [round(gx / out.size[0], 4), .5])


for n in BOWS: build(n)
