"""v98.1681 · job medals (assets/ui/jobs/medal-<line>.webp) put together from the game's own painted pictures, so they match the 2D characters:
a painted scene in the line's colour, the painted compass ring, and the painted weapons standing out over the ring.
python3 tools/jobs/medals.py [out folder]   (needs pillow, numpy and the asset repo in assets/)"""
import sys, os, math
import numpy as np
from PIL import Image, ImageFilter, ImageDraw, ImageChops, ImageEnhance
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets')
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'ui', 'jobs')
S, C, R, K = 768, 384, 262, Image.LANCZOS   # drawn at 768, saved at 256
op = lambda p: Image.open(os.path.join(ROOT, p)).convert('RGBA')
blank = lambda: Image.new('RGBA', (S, S))

def disc(r, soft=1.5):
    y, x = np.mgrid[:S, :S]; d = np.hypot(x - C + .5, y - C + .5)
    return Image.fromarray((np.clip((r - d) / soft + .5, 0, 1) * 255).astype('uint8'))

def scene(src, box, col, power=.62):
    """a crop of a card painting, pulled to the line's colour, lit in the middle and dark at the edge like looking into glass"""
    a = np.asarray(op(src).crop(box).convert('RGB').resize((S, S), K), dtype='float32') / 255
    l = (a @ np.array([.3, .59, .11], 'float32'))[..., None]; l = np.clip((l - l.min()) / (np.percentile(l, 99) - l.min()), 0, 1)
    c = np.array(col, 'float32') / 255; duo = np.where(l < .5, c * .16 + (c - c * .16) * l * 2, c + (np.minimum(1, c * .45 + .62) - c) * (l * 2 - 1))
    a = a * (1 - power) + duo * power; y, x = np.mgrid[:S, :S]; d = np.hypot(x - C, (y - C) + 30)[..., None] / R
    a = a * np.clip(1.22 - .78 * d ** 2, .16, 1.2) + c * .38 * np.clip(1 - d * 1.25, 0, 1)
    im = Image.fromarray((np.clip(a, 0, 1) * 255).astype('uint8')).convert('RGBA'); im.putalpha(disc(R)); return im

def ring(col):
    """the painted compass ring, its navy band dyed in the line's colour and its gold made warmer"""
    im = op('ui/hud/compass-frame.webp'); a = np.asarray(im, dtype='float32'); rgb, al = a[..., :3], a[..., 3:]
    navy = np.clip((rgb[..., 2:3] - rgb[..., :1] + 6) / 14, 0, 1); lum = rgb.mean(-1, keepdims=True) / 255
    band = np.array(col, 'float32') * (.28 + 1.5 * lum); gold = np.clip((rgb - 60) * 1.28 + 66, 0, 255) * np.array([1.1, 1.0, .74], 'float32')
    out = np.concatenate([np.clip(band * navy + gold * (1 - navy), 0, 255), al], -1).astype('uint8')
    return Image.fromarray(out).resize((S, S), K).filter(ImageFilter.UnsharpMask(3, 90, 2))

def piece(src, h, rot=0, at=(0, 0), crop=None, flip=False, bright=1.12):
    p = src if isinstance(src, Image.Image) else op(src)
    if crop: p = p.crop(tuple(int(v * (p.width if i % 2 == 0 else p.height)) for i, v in enumerate(crop)))
    p = p.crop(p.getbbox()); p = p.resize((round(p.width * h / p.height), h), K)
    if flip: p = p.transpose(Image.FLIP_LEFT_RIGHT)
    al = p.getchannel('A'); p = ImageEnhance.Contrast(ImageEnhance.Brightness(p.convert('RGB')).enhance(bright)).enhance(1.08).convert('RGBA'); p.putalpha(al)
    p = p.rotate(rot, Image.BICUBIC, expand=True); L = blank(); L.alpha_composite(p, (max(0, round(C + at[0] - p.width / 2)), max(0, round(C + at[1] - p.height / 2)))); return L

def lay(base, L, glow=None, edge=7):
    """one painted thing on the medal: soft shadow, dark outline as on the character pictures, light from the top left"""
    a = L.getchannel('A'); sh = blank(); sh.paste((12, 6, 4, 255), (0, 0), ImageChops.offset(a, 9, 14).filter(ImageFilter.GaussianBlur(9)).point(lambda v: int(v * .72)))
    if glow: g = blank(); g.paste(glow + (255,), (0, 0), a.filter(ImageFilter.GaussianBlur(30)).point(lambda v: min(255, int(v * 1.25)))); base.alpha_composite(g)
    base.alpha_composite(sh); o = blank(); o.paste((28, 16, 10, 255), (0, 0), a.filter(ImageFilter.MaxFilter(edge))); base.alpha_composite(o.filter(ImageFilter.GaussianBlur(1)))
    base.alpha_composite(L); rim = ImageChops.subtract(a, ImageChops.offset(a, 4, 4)).filter(ImageFilter.GaussianBlur(1.6)).point(lambda v: int(v * .5)); w = blank(); w.paste((255, 244, 214, 255), (0, 0), ImageChops.multiply(rim, a)); base.alpha_composite(w)

def arrow():
    """shaft and head are the painted spear; the feathers are cut from the painted owl bow"""
    im = Image.new('RGBA', (260, 1100)); sp = op('tactics/spear.webp'); sp = sp.crop(sp.getbbox()); sp = sp.resize((round(sp.width * 1000 / sp.height * 1.25), 1000), K); im.alpha_composite(sp, (130 - sp.width // 2, 0))
    f = Image.new('L', (260, 1100)); d = ImageDraw.Draw(f)
    for s in (-1, 1): d.polygon([(130 + s * 8, 740), (130 + s * 74, 830), (130 + s * 74, 1040), (130 + s * 8, 960)], fill=255)
    y, x = np.mgrid[:1100, :260]; u = np.abs(x - 130); v = (y - u * .9); n = .5 + .5 * np.sin(v / 5.5); t = np.clip((y - 740) / 300, 0, 1)
    base = np.stack([150 + 70 * n - 30 * t, 196 + 44 * n - 40 * t, 96 + 50 * n - 30 * t], -1) * (1 - .0032 * u)[..., None]; notch = (np.sin(v / 21) > .97) & (u > 30); base[notch] *= .45
    fe = Image.fromarray(np.clip(base, 0, 255).astype('uint8')).convert('RGBA'); fe.putalpha(f.filter(ImageFilter.GaussianBlur(1.2))); im.alpha_composite(fe); d = ImageDraw.Draw(im); d.line([(130, 735), (130, 1060)], fill=(92, 58, 34, 255), width=15); d.line([(127, 735), (127, 1060)], fill=(168, 116, 70, 255), width=5); return im

def moon(h=400):
    """a crescent with a painted, cratered face: the grey of the painted rock seen through the shape"""
    n = 600; m = Image.new('L', (n, n)); d = ImageDraw.Draw(m); d.ellipse((20, 20, 580, 580), fill=255); d.ellipse((190, -30, 690, 470), fill=0); m = m.filter(ImageFilter.GaussianBlur(1.5))
    r = np.asarray(op('tactics/rock.webp').convert('RGB').crop((250, 200, 650, 600)).resize((n, n), K).filter(ImageFilter.GaussianBlur(2)), dtype='float32').mean(-1); r = (r - r.mean()) / (r.std() + 1)
    y, x = np.mgrid[:n, :n]; q = np.hypot(x - 300, y - 300) / 280; lit = np.clip(1.08 - .34 * q ** 3 + .13 * r, .3, 1.25)[..., None]
    a = Image.fromarray(np.clip(np.array([236, 230, 214]) * lit, 0, 255).astype('uint8')).convert('RGBA'); a.putalpha(m); return a

def rays(col, n=16):
    y, x = np.mgrid[:S, :S]; a = np.arctan2(y - C, x - C); d = np.hypot(x - C, y - C) / R; v = np.clip(np.cos(a * n / 2) ** 2, 0, 1) ** 5 * np.clip(1.05 - d, 0, 1) * 235 + np.clip(.8 - d, 0, 1) * 150
    L = Image.new('RGBA', (S, S), col + (0,)); L.putalpha(ImageChops.multiply(Image.fromarray(np.clip(v, 0, 255).astype('uint8')), disc(R))); return L

def glass():
    y, x = np.mgrid[:S, :S]; d = np.hypot(x - C, y - C) / R; up = np.clip(1 - np.hypot((x - C) / (R * .86), (y - C + R * .5) / (R * .46)), 0, 1) * 70 + (np.clip((d - .86) / .14, 0, 1) * np.clip((C - y) / R, 0, 1)) * 60
    L = Image.new('RGBA', (S, S), (255, 250, 235, 0)); L.putalpha(ImageChops.multiply(Image.fromarray(np.clip(up, 0, 255).astype('uint8')), disc(R))); return L

SK = 'cards/skills/'
LINES = {
    'warrior': dict(col=(196, 44, 28), bg=(SK + 'emberBurst.webp', (150, 20, 550, 420)), fx=None, on=lambda: [(piece('tactics/sword.webp', 700, 42), None), (piece('tactics/sword.webp', 700, -42), None)]),
    'ranger': dict(col=(62, 140, 48), bg=(SK + 'rootLine.webp', (150, 20, 550, 420)), fx=None, on=lambda: [(piece('tactics/rootBow.webp', 670, 45, (0, 0), flip=True), (190, 230, 120)), (piece(arrow(), 690, -45), None)]),
    'mage': dict(col=(122, 62, 214), bg=(SK + 'vortex.webp', (150, 50, 550, 450)), fx=None, on=lambda: [(piece('tactics/shardStaff.webp', 640, -30, (34, 26), crop=(0, 0, 1, .56)), (190, 120, 255))]),
    'cleric': dict(col=(226, 160, 44), bg=(SK + 'holyRay.webp', (150, 0, 550, 400)), fx=(255, 236, 160), on=lambda: [(piece('tactics/tome.webp', 440, 0, (0, 4)), (255, 220, 120))]),
    'rogue': dict(col=(48, 46, 128), power=.86, bg=(SK + 'shadowStep.webp', (160, 60, 540, 440)), fx=None, on=lambda: [(piece(moon(), 400, 0, (-8, 0), bright=1), (96, 92, 230)), (piece('tactics/boneKnife.webp', 680, -40, (6, 6), bright=1.2), None)]),
    'guardian': dict(col=(44, 104, 178), bg=(SK + 'stoneSpike.webp', (250, 40, 650, 440)), fx=None, on=lambda: [(piece('tactics/sword.webp', 720, -42), None), (piece('tactics/shield.webp', 440, 0, (-6, 6)), (120, 190, 255))]),
    'adventurer': dict(col=(96, 118, 58), bg=(SK + 'galeLance.webp', (300, 30, 690, 420)), fx=None, on=lambda: [(piece('ui/hud/compass-rose.webp', 560, 0), (255, 226, 150))]),
}

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for k, d in LINES.items():
        im = blank(); halo = blank(); halo.paste((20, 10, 6, 255), (0, 0), ImageChops.offset(disc(R + 48), 0, 10).filter(ImageFilter.GaussianBlur(10)).point(lambda v: int(v * .5))); im.alpha_composite(halo)
        im.alpha_composite(scene(*d['bg'], d['col'], d.get('power', .62)))
        if d['fx']: im.alpha_composite(rays(d['fx']))
        im.alpha_composite(glass()); im.alpha_composite(ring(d['col']))
        for L, glow in d['on'](): lay(im, L, glow)
        old = os.path.join(ROOT, 'ui', 'jobs', f'line-{k}.webp')   # the same weapons without the ring stand on the plinths of the job page; the frame keeps its proportions (js/jobs-ui.js PROP)
        if os.path.exists(old):
            w, h = Image.open(old).size; q = blank()
            for L, glow in d['on'](): lay(q, L, glow)
            f = 2 if w < 300 else 1; w *= f; h *= f; q = q.crop(q.getbbox()); r = min(w / q.width, h * .96 / q.height); q = q.resize((round(q.width * r), round(q.height * r)), K); t = Image.new('RGBA', (w, h)); t.alpha_composite(q, ((w - q.width) // 2, (h - q.height) // 2)); t.save(os.path.join(OUT, f'line-{k}.webp'), quality=92, method=6)
        im = im.resize((256, 256), K).filter(ImageFilter.UnsharpMask(1, 60, 2)); im.save(os.path.join(OUT, f'medal-{k}.webp'), quality=94, method=6)
