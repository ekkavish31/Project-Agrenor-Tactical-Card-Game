"""What each companion wears for their job, laid on their standing picture (384 px). Read by companion-wear.py.

PIECES  name -> (sheet of the leads in assets/ui/jobs/wear, x, y, w, h)
WHO     line = the job line · sw / ne = the standing picture's three patches (head, chest, hip: x, y, w, h) and
        the pieces: (piece, patch it is fixed to, centre x, y, degrees, scale, layer), one list per tier step.
"""
PIECES = {
    'fur-pauldron': ('female-warrior', 1366, 66, 57, 61), 'fur-pauldron-back': ('male-warrior', 185, 136, 55, 60),
    'horn-tag': ('male-warrior', 55, 136, 38, 60), 'horn-tag-back': ('male-warrior', 1364, 197, 37, 57),
    'quiver': ('male-ranger', 71, 101, 58, 93), 'quiver-back': ('male-ranger', 265, 0, 69, 99),
    'feathers': ('male-ranger', 487, 431, 35, 52), 'feathers-back': ('male-ranger', 981, 371, 41, 55),
    'hat': None, 'brim': None, 'hat-back': ('male-mage', 291, 0, 142, 126),
    'collar': None, 'gem': None, 'collar-back': ('male-mage', 1338, 1145, 73, 50),
    'brooch': ('male-cleric', 94, 0, 43, 63), 'pin': ('male-cleric', 663, 0, 31, 60), 'pin-back': ('male-cleric', 481, 127, 26, 51),
    'mask': None, 'mask-back': ('male-rogue', 188, 0, 67, 62),
    'knives': ('male-rogue', 1646, 72, 38, 50), 'knives-back': ('male-rogue', 1428, 0, 40, 53),
    'steel-pauldron': ('male-guardian', 673, 0, 52, 73), 'steel-pauldron-back': ('male-guardian', 100, 0, 53, 73),
    'buckle': ('male-guardian', 0, 219, 57, 50), 'buckle-back': ('male-guardian', 912, 270, 52, 32),
}
# taken from the male lead's one-handed stance (picture, line, row, which)
FROM_STANCE = {'brim': ('mage', 0, 0), 'hat': ('mage', 0, 1), 'collar': ('mage', 1, 0), 'mask': ('rogue', 0, 0)}
GEM = (8, 28, 18, 41)                                                 # the stone on the tip of that collar

WHO = {
    'bram': {'line': 'guardian',
             'sw': {'head': (140, 8, 100, 82), 'chest': (138, 85, 92, 70), 'hip': (134, 148, 98, 62),
                    'wear': [[('steel-pauldron', 'chest', 243, 118, -6, 1.45, 1)], [('buckle', 'hip', 179, 172, 0, .95, 1)]]},
             'ne': {'head': (148, 8, 90, 78), 'chest': (145, 78, 92, 72), 'hip': (134, 145, 100, 62),
                    'wear': [[('steel-pauldron-back', 'chest', 143, 118, 8, 1.42, 1)], [('buckle-back', 'hip', 190, 163, 12, 1.05, 1)]]}},
    'luna': {'line': 'mage',
             'sw': {'head': (128, 14, 105, 95), 'chest': (140, 95, 90, 70), 'hip': (130, 150, 100, 60),
                    'wear': [[('hat', 'head', 193, 14, 0, .98, 1)], [('collar', 'chest', 180, 106, 0, .9, 1)]]},
             'ne': {'head': (128, 14, 112, 100), 'chest': (150, 95, 92, 75), 'hip': (125, 155, 120, 65),
                    'wear': [[('hat-back', 'head', 182, 14, 0, .98, 1)], []]}},
    'kier': {'line': 'warrior',
             'sw': {'head': (140, 60, 95, 82), 'chest': (140, 138, 90, 62), 'hip': (135, 190, 95, 60),
                    'wear': [[('fur-pauldron', 'chest', 149, 167, 0, 1.2, 1)], [('horn-tag', 'hip', 160, 222, 0, .85, 1)]]},
             'ne': {'head': (158, 68, 82, 72), 'chest': (145, 130, 95, 68), 'hip': (145, 190, 92, 60),
                    'wear': [[('fur-pauldron-back', 'chest', 226, 164, 0, 1.25, 1)], [('horn-tag-back', 'hip', 218, 228, 0, .85, 1)]]}},
    'mil': {'line': 'rogue',
            'sw': {'head': (122, 20, 105, 90), 'chest': (130, 100, 95, 68), 'hip': (125, 160, 100, 68),
                   'wear': [[('knives', 'hip', 150, 208, 0, .95, 1)], [('mask', 'head', 178, 107, -3, 1.3, 1)]]},
            'ne': {'head': (148, 22, 98, 82), 'chest': (165, 95, 80, 80), 'hip': (155, 165, 90, 65),
                   'wear': [[('knives-back', 'hip', 224, 215, 0, .95, 1)], [('mask-back', 'head', 196, 96, 0, .8, 1)]]}},
    'berg': {'line': 'ranger',
             'sw': {'head': (133, 56, 85, 82), 'chest': (135, 125, 95, 70), 'hip': (125, 180, 100, 70),
                    'wear': [[('quiver', 'chest', 241, 112, 58, 1.35, 0)], [('feathers', 'hip', 150, 222, 0, .95, 1)]]},
             'ne': {'head': (155, 55, 82, 72), 'chest': (145, 120, 95, 75), 'hip': (140, 180, 100, 68),
                    'wear': [[('quiver-back', 'chest', 181, 156, 0, 1.25, 1)], [('feathers-back', 'hip', 225, 228, 0, .9, 1)]]}},
    'sigrid': {'line': 'warrior',
               'sw': {'head': (135, 8, 88, 88), 'chest': (125, 80, 100, 78), 'hip': (120, 150, 105, 72),
                      'wear': [[('fur-pauldron', 'chest', 135, 110, 0, 1.45, 1)], [('horn-tag', 'hip', 143, 200, 0, .95, 1)]]},
               'ne': {'head': (155, 18, 92, 90), 'chest': (135, 78, 110, 82), 'hip': (150, 150, 95, 75),
                      'wear': [[('fur-pauldron-back', 'chest', 235, 116, 0, 1.42, 1)], [('horn-tag-back', 'hip', 222, 200, 0, .95, 1)]]}},
    'ren': {'line': 'ranger',
            'sw': {'head': (133, 10, 102, 90), 'chest': (130, 88, 98, 72), 'hip': (125, 150, 102, 72),
                   'wear': [[('quiver', 'chest', 241, 88, 58, 1.35, 0)], [('feathers', 'hip', 152, 198, 0, .95, 1)]]},
            'ne': {'head': (155, 12, 92, 80), 'chest': (150, 85, 98, 80), 'hip': (140, 150, 110, 80),
                   'wear': [[('quiver-back', 'chest', 186, 138, 0, 1.25, 1)], [('feathers-back', 'hip', 230, 208, 0, .9, 1)]]}},
    'olwen': {'line': 'mage',
              'sw': {'head': (110, 20, 170, 115), 'chest': (130, 110, 125, 85), 'hip': (120, 180, 130, 70),
                     'wear': [[('gem', 'head', 229, 78, -20, 2.0, 1)], [('gem', 'hip', 184, 215, 0, 1.9, 1)]]},
              'ne': {'head': (100, 25, 145, 115), 'chest': (130, 115, 120, 80), 'hip': (115, 180, 130, 70),
                     'wear': [[('gem', 'head', 194, 68, 12, 2.0, 1)], []]}},
    'nadia': {'line': 'rogue',
              'sw': {'head': (135, 15, 100, 100), 'chest': (130, 100, 90, 60), 'hip': (120, 150, 95, 75),
                     'wear': [[('mask', 'head', 185, 109, -4, 1.07, 1)], [('knives', 'hip', 155, 215, 0, .9, 1)]]},
              'ne': {'head': (165, 15, 90, 95), 'chest': (160, 95, 90, 80), 'hip': (170, 165, 80, 75),
                     'wear': [[('mask-back', 'head', 212, 98, 0, .75, 1)], [('knives-back', 'hip', 222, 215, 0, .9, 1)]]}},
    'orla': {'line': 'cleric',
             'sw': {'head': (130, 30, 125, 95), 'chest': (145, 105, 100, 65), 'hip': (130, 150, 110, 70),
                    'wear': [[('pin', 'head', 212, 82, 0, 1.0, 1)], [('brooch', 'chest', 184, 140, 0, .9, 1)]]},
             'ne': {'head': (140, 20, 115, 100), 'chest': (150, 100, 100, 75), 'hip': (135, 160, 115, 70),
                    'wear': [[('pin-back', 'head', 218, 66, 0, 1.05, 1)], []]}},
}

# the walk is drawn turned a little further than the standing picture: these pieces move over by so much
WALKSHIFT = {'kiersw': {'fur-pauldron': (9, 0)}}

# where the Expert symbol stands when the search takes the lifted arms for the head
SYMBOL = {'tactics/companion-attacks/sigrid/slash2-1.webp': (281, 102)}

# moved by eye on single pictures after the search (picture px right, down, degrees): the big shoulder pieces must not cover the face
NUDGE = {
    ('kier', 'fur-pauldron'): {'slash-1': (-5, 13, 0), 'slash-2': (-5, 18, 0), 'slash-3': (-5, 18, 0), 'slash-4': (-8, 24, 0), 'slash2-1': (-8, 13, 0), 'slash2-2': (-8, 13, 0),
                               'slash2-3': (-8, 21, 0), 'slash2-4': (10, 5, 0), 'thrust-1': (-3, 5, 0), 'thrust-2': (-5, 16, 0), 'thrust-3': (-5, 16, 0), 'thrust-4': (0, 10, 0),
                               'thrust2-1': (0, 3, 0), 'thrust2-2': (-3, 13, 0), 'thrust2-3': (-3, 13, 0), 'thrust2-4': (-3, 13, 0), 'sw_windup': (-5, 16, 0), 'sw_strike': (-5, 16, 0), 'sw_victory': (-8, 10, 0)},
    ('sigrid', 'fur-pauldron'): {'slash2-1': (10, -8, 0), 'slash2-2': (8, -3, 0), 'slash2-3': (8, 0, 0), 'slash2-4': (0, 18, 0), 'sw_guard': (-5, 18, 0), 'sw_strike': (3, 13, 0)},
    ('sigrid', 'fur-pauldron-back'): {'ne_victory': (-16, 3, 0)},
    ('bram', 'steel-pauldron'): {'slash2-3': (0, -72, 0), 'slash-1': (8, 16, 0), 'slash-3': (5, 13, 0)},
    ('bram', 'steel-pauldron-back'): {'ne_victory': (-16, 13, 0), 'slash-ne-2': (-5, 10, 0), 'cast-ready-ne': (-5, 10, 0), 'ne_hit': (-8, 5, 0)},
    ('orla', 'pin'): {'sw_victory': (35, -26, -20)}, ('orla', 'brooch'): {'sw_victory': (52, -46, 16)},
}
