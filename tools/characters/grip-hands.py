#!/usr/bin/env python3
"""The hand that closes round a shaft (assets/tactics/grip-hands/<who>.webp, 192 px = 64 sheet pixels): one painted hand, Luna's from her rear attack sheet
(base.webp: the PALM side, a left hand, wrist to the left, the shaft runs straight up under the fingers that curl back to the viewer · base-back.webp: the BACK of a right hand, wrist to the left, the shaft behind it), in everybody's own skin and glove colours.
The colours are read off the attack pictures round the fists. js/grip-hands.js lays it over the weapon.   python3 tools/characters/grip-hands.py   (from the repo root)"""
import numpy as np
from PIL import Image

A = 'assets/tactics/companion-attacks/'
H = 'assets/characters/hero-'
# picture → fists (shares of the frame) · 'full' = the glove covers the fingers too
WHO = {
    'hero-male': [(H + 'male/attack/slash2-3.webp', [(.311, .612), (.354, .608)]), (H + 'male/attack/thrust2-2.webp', [(.241, .562)])],
    'hero-female': [(H + 'female/attack/slash2-3.webp', [(.30, .60)]), (H + 'female/attack/thrust2-2.webp', [(.25, .42)])],
    'bram': [(A + 'bram/slash2-3.webp', [(.1625, .6675), (.295, .7025)])],
    'sigrid': [(A + 'sigrid/slash2-2.webp', [(.323, .5585), (.361, .610)])],
    'luna': [(A + 'luna/thrust2-2.webp', [(.247, .437), (.566, .466)]), 'full'],
    'olwen': [(A + 'olwen/thrust2-1.webp', [(.4125, .6), (.54, .604)])],
    'orla': [(A + 'orla/thrust2-3.webp', [(.189, .461), (.524, .446)])],
    'kier': [(A + 'kier/slash-3.webp', [(.27, .6975)]), (A + 'kier/slash-4.webp', [(.33, .69)])],
    'mil': [(A + 'mil/thrust-1.webp', [(.42, .487)]), (A + 'mil/thrust-3.webp', [(.18, .41)])],
    'nadia': [(A + 'nadia/thrust-2.webp', [(.24, .569)]), (A + 'nadia/thrust-3.webp', [(.08, .552)])],
}
OUT = 'assets/tactics/grip-hands/'


def colours(pictures):
    skin, glove = [], []
    for path, fists in pictures:
        a = np.asarray(Image.open(path).convert('RGBA')).astype(np.float32)
        n = a.shape[0]
        y, x = np.mgrid[:n, :n]
        for fx, fy in fists:
            z = a[(np.hypot(x - fx * n, y - fy * n) < .034 * n) & (a[..., 3] > 240)][:, :3]
            skin.append(z[(z[:, 0] > 150) & (z[:, 0] - z[:, 2] > 25)])
            q = z[(z[:, 0] < 135) & (z[:, 0] > 45)]
            red = q[:, 0] / (q[:, 2] + 1)
            glove.append(q[red <= np.median(red)])   # the redder half = the outlines of the fingers
    return np.median(np.concatenate(skin), 0), np.median(np.concatenate(glove), 0)


def bake(base, who, entry, out_name):
    rgb, alpha = base[..., :3], base[..., 3:]
    w = np.clip((rgb[..., 0] - 118) / 40, 0, 1) * np.clip((rgb[..., 0] - rgb[..., 2] - 22) / 18, 0, 1)
    skin0 = np.median(rgb[(w > .9) & (alpha[..., 0] > 240)], 0)
    glove0 = np.median(rgb[(w < .1) & (alpha[..., 0] > 240) & (rgb[..., 0] > 40)], 0)
    skin, glove = colours([e for e in entry if e != 'full'])
    light = (rgb @ [.3, .59, .11])[..., None]
    leather = glove * light / (glove0 @ [.3, .59, .11])
    if 'full' in entry:
        skin, w = glove * 1.12, np.clip((rgb[..., 0] - 90) / 70, 0, 1)   # the fingers in the same leather, a little lighter
        out = leather * (1 - w[..., None]) + skin * light / (skin0 @ [.3, .59, .11]) * w[..., None]
    else:
        out = rgb * (skin / skin0) * w[..., None] + leather * (1 - w[..., None])
    out[..., 1] = np.minimum(out[..., 1], (out[..., 0] + out[..., 2]) / 2 + 3)   # no trace of the green sheet
    Image.fromarray(np.dstack([out, alpha]).clip(0, 255).round().astype(np.uint8), 'RGBA').save(OUT + out_name + '.webp', quality=92, method=6)
    return glove


read = lambda name: np.asarray(Image.open(OUT + name).convert('RGBA')).astype(np.float32)
palm, back = read('base.webp'), read('base-back.webp')
for who, entry in WHO.items():
    glove = bake(palm, who, entry, who)
    bake(back, who, entry, who + '-back')
    print(f"'{who}': {[int(v) for v in glove]}")
