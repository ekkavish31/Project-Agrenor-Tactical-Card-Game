"""Bram's breastplate of layered steel with gold lines, bent onto his vest picture by picture. Used by companion-wear.py.
The vest shows the same marks in every pose: its two buckles, the crossing of its straps, the two ends of its lower edge and the pit of the neck.
MARKS holds them for each picture (px); the plate (cut from a painted item armour) is laid once on the standing picture and bent from its marks to the others,
then cut to the vest, so arms, sleeves and hands stay in front of it. Walking pictures take the marks of the standing one, moved with the chest."""
import cv2
import numpy as np
from PIL import Image
from head_gear import Art, INK, K, bend, metal
#            left buckle    right buckle   crossing       lower left    lower right   neck
MARKS = {
  'sw_idle': [(160.6, 104), (202.6, 104.7), (176.3, 117.4), (159, 151), (220, 151), (177, 100.6)],
  'sw_guard': [(165, 127), (206, 127), (181, 140), (165, 171), (227, 171), (181, 124)],
  'sw_hit': [(185.3, 94.7), (229.4, 107), (195.6, 112.9), (168.5, 140.8), (218.6, 148), (205, 103.4)],
  'sw_victory': [(224.7, 194), (262.6, 202.5), (234, 215.5), (208.5, 246), (273.5, 246), (237, 203.4)],
  'sw_windup': [(174.2, 143), (213.5, 130.3), (198.6, 151), (165.5, 182.6), (219.7, 181), (198.6, 137)],
  'sw_strike': [(187, 143), (227, 136.5), (205, 156.6), (162.5, 183), (226, 182.6), (206, 144)],
  'slash-1': [(183, 116.7), (216, 108), (198, 128), (181.5, 156), (212.7, 148.4), (195, 112)],
  'slash-2': [(170, 100), (219, 97.4), (192, 118), (154, 149), (219, 149), (192, 92)],
  'slash-3': [(183, 124), (214, 105), (202, 133), (178, 163), (214, 158), (198, 121)],
  'slash-4': [(157.4, 112.3), (190, 102.8), (173, 124.5), (159, 155.6), (194, 155.6), (173.7, 107)],
  'slash2-1': [(212, 228.8), (259.4, 231.5), (232.9, 247), (216, 280), (280.5, 280), (233, 237)],
  'slash2-2': [(226.6, 235), (269, 241), (243.4, 257.4), (222.5, 288), (283.5, 293.5), (244.7, 247.4)],
  'slash2-3': [(164, 245), (203, 238), (179, 261), (200, 292), (256, 272), (184, 247)],
  'slash2-4': [(171, 242), (203.4, 242), (186.4, 260), (172, 277), (217.5, 280), (190, 237)],
  'cast-ready-sw': [(159.3, 131.5), (202, 131.5), (179.6, 147), (168.8, 169.4), (219, 169.4), (181, 134)],
  'cast-release-sw': [(205.5, 126), (239, 124.7), (219, 139.6), (185, 170), (232.6, 167), (223, 130)],
  'ne_idle': [(153.8, 100), (194.5, 100.7), (171.5, 117.2), (162, 149), (215, 149), (181.5, 84)],
  'ne_guard': [(156.6, 104.7), (190.5, 111.5), (167.4, 131), (150.3, 161.6), (209, 161.6), (179.6, 96.6)],
  'ne_hit': [(138.5, 117.2), (173, 106.4), (158, 124), (165.6, 158), (210, 153.8), (161.5, 97)],
  'ne_victory': [(199.3, 207), (243, 201.8), (219.3, 224.3), (198, 262), (266, 264), (227, 187.8)],
  'ne_windup': [(179, 88.4), (206, 87), (184.5, 107), (175, 150.8), (215.7, 160), (210, 77.6)],
  'ne_strike': [(153, 90), (201, 89.3), (169.8, 111.8), (146, 147), (208.6, 148.4), (193.7, 75.2)],
  'slash-ne-1': [(196.6, 105.2), (230, 117.4), (200, 141), (184.4, 163.5), (233, 169), (225, 98.5)],
  'slash-ne-2': [(173.6, 103), (211.8, 97.4), (192.5, 114.5), (181, 149.7), (242, 149.7), (209.6, 84.7)],
  'slash-ne-3': [(172.8, 94.4), (205.9, 113.4), (181, 119.3), (160.3, 154), (216.7, 160.8), (208.6, 97)],
  'slash-ne-4': [(172.5, 103.9), (205.3, 122), (182, 128.3), (155, 164.8), (210, 171.6), (208.6, 105)],
  'slash2-ne-1': [(204.7, 222), (241.8, 224), (217.4, 238.8), (205, 279), (265, 279), (235, 210)],
  'slash2-ne-2': [(217, 220.6), (259.6, 230), (231, 249), (201, 280), (260.5, 291), (247, 210)],
  'slash2-ne-3': [(265.7, 214), (301.8, 222.8), (274, 230), (248, 262.6), (294, 280), (294, 207)],
  'slash2-ne-4': [(260.7, 219), (297, 235), (267.4, 243), (228, 261), (277, 288), (290, 221.6)],
  'cast-ready-ne': [(156.6, 93.7), (189, 95.5), (168, 108.5), (160.6, 150.5), (212, 151), (190.4, 80)],
  'cast-release-ne': [(147, 88.8), (183.6, 93.6), (152.5, 110.4), (136, 145.6), (187.7, 145.6), (187.7, 75)],
}
# the plates on the painted armour xyrielMail (900 px): outline, and which points of it lie where on the standing picture
FRONT = [(262, 108), (300, 92), (338, 148), (400, 155), (455, 168), (515, 155), (572, 148), (602, 92), (650, 108), (640, 185), (615, 262), (618, 345), (655, 350), (640, 400), (612, 458), (575, 462), (520, 482), (457, 526), (394, 482), (338, 462), (300, 458), (272, 400), (258, 350), (294, 345), (296, 262), (268, 185)]
FRONT_AT = [((318, 198), (160.6, 104)), ((593, 198), (202.6, 104.7)), ((455, 168), (177, 102)), ((456, 375), (177.5, 133)), ((457, 526), (179, 153)), ((258, 350), (152, 128)), ((655, 350), (214, 128)), ((300, 458), (158, 143)), ((612, 458), (209, 144))]
BACK = [(352, 182), (405, 192), (457, 214), (508, 192), (560, 182), (572, 262), (617, 262), (620, 345), (600, 372), (572, 462), (520, 482), (457, 526), (394, 482), (340, 462), (314, 372), (290, 345), (295, 262), (340, 262)]
BACK_AT = [((352, 182), (158, 87)), ((560, 182), (193, 88)), ((457, 214), (176, 91)), ((295, 262), (149, 102)), ((617, 262), (205, 104)), ((456, 375), (174, 124)), ((457, 526), (174, 150)), ((340, 462), (158, 144)), ((572, 462), (200, 144))]
STRAPS = [[(255, 108), (303, 88), (358, 232), (330, 258), (300, 240)], [(657, 108), (609, 88), (554, 232), (582, 258), (612, 240)]]
BOX = (130, 70, 240, 170)

def draw(d):
  a = Art(BOX); x = metal('xyrielMail', 1.12, 76, inlay=(250, 190, 84), leather=STRAPS); g = 1.16 - .34 * np.clip((a.X - 172) / 40, -.5, 1) ** 2 * np.sign(a.X - 172) - .1 * np.clip((a.Y - 120) / 30, -1, 1)
  a.cut(x, *((FRONT, FRONT_AT) if d == 'sw' else (BACK, BACK_AT)), rim=(186, 168, 150), light=g.astype(np.float32)); return a.o
ART = {}

def vest(a):
  """1 on the brown vest, 0 on skin, sleeves, bracers and hands (their buckle-sized look-alikes on the vest are kept)"""
  f = a[..., :3].astype(np.float32) / 255; v = f.max(-1); s = (v - f.min(-1)) / np.maximum(v, .01)
  o = ((v > .82) | ((s < .3) & (v > .3)) | (a[..., 3] < 128)).astype(np.uint8)
  o = cv2.morphologyEx(o, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)); c = cv2.morphologyEx(o, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
  n, lab = cv2.connectedComponents(cv2.dilate(c, np.ones((5, 5), np.uint8)) & o); keep = np.zeros(n, bool); keep[np.unique(lab[c > 0])] = True; keep[0] = False
  return 1 - cv2.dilate(keep[lab].astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3)))

def plate(im, d, marks):
  """the plate for one picture (already the right way round): (picture, its corner), or None when nothing of it shows"""
  if d not in ART: ART[d] = draw(d)
  home = MARKS[d + '_idle']; f = bend(marks, home); m = np.array(marks); x0, y0 = np.floor(m.min(0) - 16).astype(int); x1, y1 = np.ceil(m.max(0) + 16).astype(int)
  yy, xx = np.mgrid[:(y1 - y0) * K, :(x1 - x0) * K].astype(np.float32); X, Y = (xx + .5) / K + x0, (yy + .5) / K + y0; p = f(X, Y).astype(np.float32)
  q = ART[d]; q = cv2.remap(q, (p[..., 0] - BOX[0]) * K - .5, (p[..., 1] - BOX[1]) * K - .5, cv2.INTER_LINEAR)
  a = np.zeros((y1 - y0, x1 - x0, 4), np.uint8); g = np.array(im.convert('RGBA')); a[:] = g[y0:y1, x0:x1]; w = cv2.resize(vest(g)[y0:y1, x0:x1].astype(np.float32), (q.shape[1], q.shape[0]), interpolation=cv2.INTER_CUBIC); w = (cv2.GaussianBlur(w, (0, 0), 3) > .5).astype(np.uint8)
  n, lab, st, _ = cv2.connectedComponentsWithStats(w * (q[..., 3] > .5).astype(np.uint8)); big = np.isin(lab, [i for i in range(1, n) if st[i, 4] > 60 * K * K])
  if not big.any(): return None
  w = cv2.GaussianBlur((w * cv2.dilate(big.astype(np.uint8), np.ones((9, 9), np.uint8))).astype(np.float32), (0, 0), 2); e = cv2.distanceTransform((w > .5).astype(np.uint8), cv2.DIST_L2, 5) / K; k = np.clip(1.3 - e, 0, 1)[..., None] * .8                                                               # dark where an arm lies on it
  q[..., :3] = (q[..., :3] * (1 - k) + INK * k * q[..., 3:]); q *= w[..., None]; q = cv2.resize(q, (x1 - x0, y1 - y0), interpolation=cv2.INTER_AREA); al = q[..., 3:]
  o = Image.fromarray(np.concatenate([np.clip(q[..., :3] / np.maximum(al, 1e-4), 0, 255), al * 255], -1).astype(np.uint8)); b = o.getbbox(); return o.crop(b), (x0 + b[0], y0 + b[1])
