"""The off-hand pieces' own pictures, made from pictures that are in the game already (no generated art).
assets/tactics/<piece>.webp = the piece in the lead's hand (js/offhand.js) · assets/cards/item/<piece>.webp = its picture in menus and on its card.
Run from the game folder:  python3 tools/build-offhand-pieces.py"""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

A = 'assets/'
load = lambda p: Image.open(A + p).convert('RGBA')
save = lambda im, p: (im.save(A + p, 'WEBP', quality=92, alpha_quality=100, method=6), print(p, im.size))


def ramp(v, stops):
    """grey 0–1 → colour through the stops [(at, (r, g, b)), …]"""
    x = [s[0] for s in stops]; return np.stack([np.interp(v, x, [s[1][c] for s in stops]) for c in range(3)], -1)


def soft(m, r):
    return np.asarray(Image.fromarray((np.clip(m, 0, 1) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))) / 255


def noise(h, w, cell, seed):
    r = np.random.default_rng(seed); g = (r.random((h // cell + 2, w // cell + 2)) * 255).astype('uint8')
    return np.asarray(Image.fromarray(g).resize((w, h), Image.BICUBIC)) / 255


# ---------- shields: the wooden shield with another face ----------
SHIELD = np.asarray(load('tactics/shield.webp')).astype(float); H, W = SHIELD.shape[:2]; YY, XX = np.mgrid[:H, :W]
GREY = SHIELD[..., :3].mean(-1) / 255
BOSS = (.612 * W, .476 * H)


def face():
    """the round inside of the iron rim without the boss: an ellipse fitted to the edge of the planks"""
    rgb = SHIELD[..., :3]; brown = (rgb[..., 0] - rgb[..., 2] > 26) & (SHIELD[..., 3] > 200)
    m = np.asarray(Image.fromarray((brown * 255).astype('uint8')).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(5))) > 0; pts = []
    for y in range(60, H - 60): xs = np.where(m[y])[0]; pts += [(xs[0], y), (xs[-1], y)] if len(xs) else []
    for _ in range(4):                                                            # least squares, the worst points (rust on the rim) left out each time
        q = np.array(pts, float); x, y = q[:, 0] / W, q[:, 1] / H; M = np.stack([x * x, x * y, y * y, x, y], 1); k = np.linalg.lstsq(M, np.ones(len(x)), rcond=None)[0]; e = np.abs(M @ k - 1); pts = [p for p, d in zip(pts, e) if d <= np.quantile(e, .85)]
    x, y = XX / W, YY / H; v = 1 - (k[0] * x * x + k[1] * x * y + k[2] * y * y + k[3] * x + k[4] * y); c = np.linalg.solve([[2 * k[0], k[1]], [k[1], 2 * k[2]]], [-k[3], -k[4]])
    top = 1 - (k[0] * c[0] ** 2 + k[1] * c[0] * c[1] + k[2] * c[1] ** 2 + k[3] * c[0] + k[4] * c[1]); inside = v / top > .015
    boss = ((XX - 203) / 55) ** 2 + ((YY - 193) / 70) ** 2 < 1; return soft(inside & ~boss, 1)


FACE = face()


def with_face(face, metal):
    out = SHIELD.copy(); k = FACE[..., None]; out[..., :3] = metal * (1 - k) + face * k; return out


def claw_shield():
    dx, dy = XX - BOSS[0], (YY - BOSS[1]) * .84; ang, r = np.arctan2(dy, dx), np.hypot(dx, dy)
    rib = np.abs(np.sin(ang * 9 + .3)) ** .7                                     # ribs of the shell running out from the boss
    ring = .5 + .5 * np.sin(r / 6.5 + 1.2 * np.sin(ang * 18))                    # its growth lines
    v = .16 + .5 * rib + .10 * ring + .09 * (noise(H, W, 26, 3) - .5) + .10 * (noise(H, W, 3, 4) - .5) + .12 * (GREY - .4) - .16 * (dx + dy) / 260
    v *= .78 + .22 * soft(FACE > .5, 9)
    face = ramp(v, [(0, (58, 14, 12)), (.3, (150, 44, 26)), (.55, (214, 88, 48)), (.78, (240, 146, 92)), (1, (255, 218, 176))])
    metal = SHIELD[..., :3] * np.array([1.02, .93, .86])
    return Image.fromarray(with_face(face, metal).clip(0, 255).astype('uint8'))


def cut_crystals():
    """the three amber crystals of glowCrystal without their cave"""
    im = load('cards/item/glowCrystal.webp'); p = np.asarray(im).astype(float); h, w = p.shape[:2]
    pts = [[(400, 45), (432, 95), (440, 200), (415, 250), (330, 330), (230, 260), (208, 190), (218, 140), (300, 90)],
           [(140, 208), (200, 215), (232, 280), (225, 350), (165, 388), (95, 368), (52, 310), (68, 238)],
           [(395, 250), (445, 325), (430, 380), (375, 402), (285, 400), (250, 370), (275, 300), (330, 262)]]
    warm = (p[..., 0] - p[..., 2] > 50); m = Image.new('L', (w, h)); d = ImageDraw.Draw(m)
    for q in pts: d.polygon(q, fill=255)
    m = Image.fromarray(((warm & (np.asarray(m.filter(ImageFilter.MaxFilter(15))) > 0)) * 255).astype('uint8')).filter(ImageFilter.MinFilter(9)).filter(ImageFilter.MaxFilter(9))
    for q in ((330, 180), (150, 300), (350, 330)): ImageDraw.floodfill(m, q, 100)      # the crystals themselves, not the loose bits round them
    m = m.point(lambda v: 255 if v == 100 else 0); out = Image.new('L', (w + 2, h + 2)); out.paste(m, (1, 1)); ImageDraw.floodfill(out, (0, 0), 50)
    a = out.crop((1, 1, w + 1, h + 1)).point(lambda v: 0 if v == 50 else 255).filter(ImageFilter.GaussianBlur(.8))
    im.putalpha(a); return im.crop(a.getbbox())


def crystal_shield():
    steel = ramp(np.clip(GREY * 1.05 + .06 - .10 * (XX - W / 2) / W, 0, 1), [(0, (16, 20, 30)), (.35, (62, 74, 96)), (.6, (118, 134, 160)), (1, (214, 226, 240))])
    metal = SHIELD[..., :3] * np.array([.90, .95, 1.06]); out = with_face(steel, metal)
    glow = np.exp(-(((XX - BOSS[0]) / 92) ** 2 + ((YY - BOSS[1]) / 104) ** 2))[..., None] * FACE[..., None]
    out[..., :3] = out[..., :3] * (1 - .55 * glow) + np.array([255, 158, 60]) * .55 * glow
    im = Image.fromarray(out.clip(0, 255).astype('uint8')); c = cut_crystals(); c = c.resize((158, round(158 * c.height / c.width)), Image.LANCZOS)
    at = (round(BOSS[0] - c.width / 2 - 4), round(BOSS[1] - c.height / 2 - 4)); dark = Image.new('RGBA', im.size); dark.paste(Image.new('RGBA', c.size, (20, 12, 10, 255)), at, c)
    im = Image.alpha_composite(im, dark.filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(1.2)))
    top = Image.new('RGBA', im.size); top.paste(c, at, c); return Image.alpha_composite(im, top)


# ---------- orbs: a glass ball with something in it ----------
N = 512


def orb(inner, rim, edge):
    """inner = N × N × 3 picture of what glows in the ball"""
    y, x = np.mgrid[:N, :N]; x = (x + .5) / N * 2 - 1; y = (y + .5) / N * 2 - 1; R = .94; r = np.hypot(x, y) / R
    z = np.sqrt(np.clip(1 - r * r, 0, 1)); light = np.clip(.45 + .55 * (z * .75 - x * .35 - y * .5), 0, 1.15)[..., None]
    k = np.clip((r - .52) / .48, 0, 1)[..., None] ** 1.6
    c = inner * light * (1 - k) + np.array(rim) * (.55 + .45 * light) * k
    lip = np.exp(-((r - .93) / .035) ** 2)[..., None] * np.clip(.25 + .75 * (x * .5 + y * .7), 0, 1)[..., None]; c = c + (255 - c) * lip * .55
    for cx, cy, sx, sy, s in ((-.36, -.44, .20, .12, .95), (.34, .46, .10, .06, .5)):
        u, v = (x - cx) * .8 + (y - cy) * -.6, (x - cx) * .6 + (y - cy) * .8; h = np.exp(-((u / sx) ** 2 + (v / sy) ** 2) ** 1.4)[..., None] * s; c = c * (1 - h) + 255 * h
    e = np.clip((r - .955) / .03, 0, 1)[..., None]; c = c * (1 - e) + np.array(edge) * e
    return Image.fromarray(np.dstack([c.clip(0, 255), np.clip((1 - r) * N * R / 2 + .5, 0, 1) * 255]).astype('uint8'))


def wisp_orb():
    y, x = np.mgrid[:N, :N] / N * 2 - 1.; f = np.zeros((N, N))
    for cx, hgt, wd, ph in ((0, 1.18, .30, 0), (-.27, .74, .19, 1.7), (.28, .84, .20, 3.6)):       # three tongues of a wisp's flame
        t = np.clip((.56 - y) / hgt, 0, 1); mid = cx + .13 * np.sin(t * 5 + ph) * t; half = wd * np.sqrt(np.clip(t * 7, 0, 1)) * (1 - t) ** .8 + 1e-3
        f = np.maximum(f, np.clip(1.25 - np.abs(x - mid) / half, 0, 1) * (t > 0))
    f = soft(f, 7); halo = np.exp(-((x / .62) ** 2 + ((y - .1) / .66) ** 2)); v = np.clip(.20 + .34 * halo + .52 * f + .10 * (noise(N, N, 40, 5) - .5), 0, 1)
    return orb(ramp(v, [(0, (60, 14, 6)), (.3, (168, 56, 12)), (.55, (240, 134, 30)), (.8, (255, 208, 96)), (1, (255, 250, 214))]), (120, 44, 14), (44, 14, 8))


def ice_orb():
    p = load('cards/item/iceCore.webp').convert('RGB'); s = 300; cx, cy = 590, 372
    ice = np.asarray(p.crop((cx - s // 2, cy - s // 2, cx + s // 2, cy + s // 2)).resize((N, N), Image.LANCZOS)).astype(float)
    ice = ice * .82 + np.array([196, 232, 255]) * .22
    return orb(ice, (86, 138, 196), (20, 44, 84))


# ---------- the picture in menus: the piece on the smith's cloth (the background of iceCore, whose crystal lies under it) ----------
def card(im, name, height):
    bg = load('cards/item/iceCore.webp'); w = round(height * im.width / im.height); big = im.resize((w, height), Image.LANCZOS); x, y = 606 - w // 2, 392 - height // 2
    a = np.asarray(bg).astype(float); blur = np.asarray(bg.filter(ImageFilter.GaussianBlur(60))).astype(float)
    m = Image.new('L', bg.size); ImageDraw.Draw(m).ellipse((270, 90, 900, 700), fill=255); m = np.asarray(m.filter(ImageFilter.GaussianBlur(36)))[..., None] / 255
    cloth = np.array([44, 52, 34, 255]) * (.75 + .5 * noise(*a.shape[:2], 14, 8))[..., None]; bg = Image.fromarray((a * (1 - m) + (blur * .25 + cloth * .75) * m).clip(0, 255).astype('uint8'))
    tip = Image.new('L', bg.size); ImageDraw.Draw(tip).polygon([(730, 70), (850, 70), (870, 190), (790, 260)], fill=255); bg = Image.composite(bg.filter(ImageFilter.GaussianBlur(45)), bg, tip.filter(ImageFilter.GaussianBlur(12)))      # the crystal's upper corner
    sh = Image.new('RGBA', bg.size); sh.paste(Image.new('RGBA', big.size, (6, 6, 4, 200)), (x + 22, y + 34), big.getchannel('A').point(lambda v: v * 200 // 255)); bg = Image.alpha_composite(bg, sh.filter(ImageFilter.GaussianBlur(20)))
    top = Image.new('RGBA', bg.size); top.paste(big, (x, y), big); out = Image.alpha_composite(bg, top).convert('RGB'); out.save(f'{A}cards/item/{name}.webp', 'WEBP', quality=88, method=6); print('cards/item/' + name, out.size)


if __name__ == '__main__':
    claw, crystal, wisp, ice = claw_shield(), crystal_shield(), wisp_orb(), ice_orb()
    save(claw, 'tactics/clawShield.webp'); save(crystal, 'tactics/crystalShield.webp')
    save(wisp.resize((160, 160), Image.LANCZOS), 'tactics/wispOrb.webp'); save(ice.resize((160, 160), Image.LANCZOS), 'tactics/iceOrb.webp')
    card(load('tactics/shield.webp'), 'rimShield', 730); card(claw, 'clawShield', 730); card(crystal, 'crystalShield', 730); card(wisp, 'wispOrb', 690); card(ice, 'iceOrb', 690)
