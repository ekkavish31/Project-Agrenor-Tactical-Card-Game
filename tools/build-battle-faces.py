#!/usr/bin/env python3
"""Head pictures for the small battle frames (turn queue, team, inspect card, bird's-eye tokens, result list).
Every head stands whole and centred in the frame, with its serious ("angry") face.
HEADS = the box round the head (hair, hat, horns included) in the source picture, in % of the picture's WIDTH on both axes.
Run from the repo root:  python3 tools/build-battle-faces.py   → assets/portraits/face/<name>.webp + js/battle-faces.js (the list of names)
"""
import os
from concurrent.futures import ProcessPoolExecutor
from PIL import Image

W, H = 240, 206          # shape of the queue and team frames; round and square frames show the middle of it
FIT_H, FIT_W = .84, .72  # the largest part of the frame a head may fill (the frames have slanted sides)
OUT = 'assets/portraits/face'

TALK = {  # assets/portraits/<name>-angry.webp
    'ash': (17, 1, 68, 49), 'berg': (18, 2, 71, 50), 'bram': (26, 34, 64, 70), 'bryn': (24, 1, 76, 47), 'ella': (16, 1, 80, 56),
    'finn': (12, 1, 78, 57), 'grev': (21, 27, 69, 62), 'guard': (17, 1, 80, 55), 'gus': (27, 30, 62, 64),
    'hero-female': (21, 1, 80, 47), 'hero-male': (25, 2, 75, 47), 'hilda': (11, 5, 90, 60), 'hugo': (21, 1, 71, 51), 'joe': (18, 1, 79, 52),
    'ken': (22, 1, 74, 51), 'kier': (15, 11, 67, 53), 'lin': (15, 1, 85, 58), 'luna': (23, 18, 66, 58), 'marta': (24, 23, 78, 63), 'may': (24, 17, 81, 61),
    'mil': (20, 16, 68, 61), 'mira': (31, 25, 82, 65), 'nadia': (20, 0, 88, 58), 'olwen': (13, 32, 86, 86), 'oren': (30, 2, 70, 36),
    'orla': (24, 25, 78, 64), 'pell': (12, 1, 75, 48), 'pim': (6, 1, 90, 74), 'pip': (26, 1, 86, 52), 'ren': (24, 28, 68, 68), 'saf': (19, 12, 74, 52),
    'shep': (1, 1, 80, 49), 'sigrid': (22, 20, 64, 53), 'tess': (15, 1, 78, 48), 'tom': (28, 22, 76, 63), 'mom': (15, 1, 69, 49),
    'boss-bandit': (10, 7, 94, 82), 'boss-bogHydra': (24, 14, 72, 64), 'boss-byrexael': (6, 18, 86, 84), 'boss-coralGolem': (16, 34, 60, 84),
    'boss-crystalKing': (18, 8, 78, 84), 'boss-frostQueen': (20, 6, 84, 80), 'boss-golem': (20, 21, 70, 68), 'boss-hunger': (8, 26, 90, 92),
    'boss-kobold': (9, 8, 96, 96), 'boss-pumpkinBoss': (13, 24, 87, 99), 'boss-slime': (3, 32, 97, 101), 'boss-treant': (22, 40, 74, 96),
    'boss-voidKing': (33, 26, 79, 72), 'boss-wolf': (7, 16, 95, 100),
}
CARD = {  # assets/cards/portraits/en-<name>.webp
    'alarmHorn': (20, 2, 74, 38), 'alpha': (8, 7, 44, 51), 'archer': (22, 1, 82, 34), 'bandit': (25, 0, 65, 38), 'bat': (32, 12, 82, 72),
    'blightBeetle': (8, 26, 90, 86), 'bogHunter': (22, 0, 66, 36), 'bogHydra': (22, 2, 64, 36), 'bogSlime': (26, 11, 70, 56), 'byrexael': (24, 14, 52, 40),
    'captain': (28, 4, 62, 36), 'captainHook': (18, 0, 80, 43), 'coralGolem': (30, 4, 66, 38), 'corsair': (38, 0, 76, 28), 'crystalKing': (42, 18, 80, 46),
    'cultist': (32, 1, 72, 38), 'dummy': (24, 1, 78, 32), 'foreman': (34, 10, 86, 52), 'frostQueen': (42, 3, 72, 36), 'frostSlime': (12, 2, 78, 78),
    'frostWolf': (10, 16, 46, 58), 'gargoyle': (24, 24, 64, 66), 'ghostKnight': (56, 8, 80, 38), 'goat': (28, 0, 92, 48), 'golem': (42, 6, 78, 40),
    'gull': (18, 26, 54, 62), 'hunger': (12, 8, 84, 72), 'hungerRoot': (16, 14, 82, 68), 'iceWolf': (13, 24, 52, 68), 'kobold': (26, 1, 82, 44),
    'mipDark': (9, 11, 54, 64), 'mireBat': (32, 28, 68, 70), 'mudTroll': (28, 18, 62, 52), 'murk': (16, 10, 54, 60), 'pest': (16, 10, 90, 66),
    'pirate': (22, 0, 70, 36), 'poacher': (32, 2, 76, 44), 'pumpkin': (16, 8, 88, 82), 'pumpkinBoss': (16, 2, 82, 70), 'rockApe': (42, 1, 74, 42),
    'seaSlime': (10, 8, 88, 86), 'shadowWolf': (12, 14, 54, 70), 'skeleton': (32, 0, 62, 36), 'slime': (12, 12, 84, 78), 'snowKobold': (32, 3, 80, 42),
    'snowOwl': (22, 34, 50, 66), 'soldier': (34, 2, 62, 34), 'soulCore': (10, 4, 90, 90), 'sporeCap': (8, 2, 94, 66), 'stoneScorpion': (2, 2, 98, 96),
    'straw': (34, 0, 74, 36), 'swampWitch': (28, 4, 80, 42), 'treant': (36, 8, 68, 46), 'voidKing': (46, 5, 78, 42), 'webSpinner': (28, 30, 60, 60),
    'wisp': (20, 2, 80, 86), 'wolf': (17, 7, 62, 66), 'yeti': (38, 1, 72, 38),
}
BODY = {  # assets/enemies/<name>.webp
    'mine-timber': (12, 2, 88, 98), 'oldRoot': (22, 2, 80, 98), 'nulethSoldier': (28, 22, 62, 58), 'blightWolf': (3, 74, 39, 113), 'blightBat': (28, 104, 60, 137),
    'blightApe': (17, 30, 56, 72), 'forestBear': (4, 63, 46, 108), 'charger': (4, 70, 48, 114), 'swampCroc': (2, 84, 48, 120), 'thornHog': (19, 94, 54, 130),
    'leech': (17, 52, 58, 92), 'sandCrab': (18, 82, 86, 122), 'sandCentipede': (20, 76, 54, 106), 'gladeStag': (2, 36, 48, 76), 'bogMother': (1, 62, 50, 108), 'iceStag': (5, 40, 48, 76), 'fakeCaptain': (35, 9, 55, 31),
}


def cut(src, box):
    im = Image.open(src).convert('RGBA')
    w, h = im.size
    x0, y0, x1, y1 = (v * w / 100 for v in box)
    k = max((y1 - y0) / (H * FIT_H), (x1 - x0) / (W * FIT_W))  # source pixels for one pixel of the frame
    solid = im.getchannel('A').getextrema()[0] > 250
    if solid:
        k = min(k, w / W, h / H)
    cw, ch = W * k, H * k
    left, top = (x0 + x1 - cw) / 2, (y0 + y1 - ch) / 2
    if solid:  # a painted scene: never show past its edge
        left, top = min(max(left, 0), w - cw), min(max(top, 0), h - ch)
    pad = Image.new('RGBA', (round(cw), round(ch)))
    pad.paste(im, (-round(left), -round(top)))
    return pad.resize((W, H), Image.LANCZOS)


SETS = ((TALK, 'assets/portraits/%s-angry.webp', ''), (CARD, 'assets/cards/portraits/en-%s.webp', 'en-'), (BODY, 'assets/enemies/%s.webp', 'en-'))


def save(job):
    src, box, out = job
    cut(src, box).save(out, quality=88, method=6)


def main():
    os.makedirs(OUT, exist_ok=True)
    jobs = [(path % name, box, f'{OUT}/{pre}{name}.webp') for table, path, pre in SETS for name, box in table.items()]
    with ProcessPoolExecutor() as pool:
        list(pool.map(save, jobs))
    names = [os.path.basename(out)[:-5] for _, _, out in jobs]
    with open('js/battle-faces.js', 'w') as f:
        f.write("/* AUTO-GENERATED by tools/build-battle-faces.py — do not edit by hand. Names of the head pictures in assets/portraits/face/ */\n"
                "(function (root) {\n  const HAS = new Set('" + ' '.join(sorted(names)) + "'.split(' '));\n"
                "  const face = n => HAS.has(n) ? { src: `assets/portraits/face/${n}.webp`, pos: '50% 50%', size: 'auto 100%', kind: 'real' } : null;\n"
                "  const api = { HAS, face };\n  root.BattleFaces = api; if (typeof module !== 'undefined') module.exports = api;\n})(typeof window !== 'undefined' ? window : globalThis);\n")
    print(len(names), 'heads')


if __name__ == '__main__':
    main()
