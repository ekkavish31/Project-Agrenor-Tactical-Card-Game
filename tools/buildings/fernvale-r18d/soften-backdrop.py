"""Ties a photographed town to the room that stands in it (called by tools/bake-inside-backdrop.cjs).
Sharp ground at the foot of the walls, softer and dimmer with distance, and the shade the building presses on the ground.
  soften-backdrop.py in.png out.webp '{"pp":px per metre,"turn":0-3,"half":[x,z] metres,"far":blur px,"dim":0-1}'"""
import sys, json
import numpy as np
from PIL import Image, ImageFilter
src, out, o = sys.argv[1], sys.argv[2], json.loads(sys.argv[3])
im = Image.open(src).convert('RGB'); W, H = im.size; pp = o['pp']; Q = 4   # masks are worked out at quarter size
az = np.pi / 4 + o['turn'] * np.pi / 2
sx, sy = np.meshgrid((np.arange(0, W, Q) + Q / 2 - W / 2) / pp, (np.arange(0, H, Q) + Q / 2 - H / 2) / pp * 2)
x = sx * np.cos(az) + sy * np.sin(az); z = -sx * np.sin(az) + sy * np.cos(az)   # the ground point under each pixel
qx, qz = np.abs(x) - o['half'][0], np.abs(z) - o['half'][1]
dist = np.hypot(np.maximum(qx, 0), np.maximum(qz, 0))                            # metres from the outside of the walls
smooth = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
mask = lambda v: Image.fromarray((np.clip(v, 0, 1) * 255).astype('uint8')).resize((W, H), Image.BILINEAR)
blur = lambda r: im.resize((W // 2, H // 2), Image.BILINEAR).filter(ImageFilter.GaussianBlur(r / 2)).resize((W, H), Image.BILINEAR)
far = o['far']; pic = im
for r, a, b in ((far * .22, .9, 3), (far * .55, 2.5, 6), (far, 5, 12)): pic = Image.composite(blur(r), pic, mask(smooth(a, b, dist)))
grey = Image.merge('RGB', [pic.convert('L')] * 3); pic = Image.composite(grey, pic, mask(.28 * smooth(1.5, 9, dist)))
light = (1 - o['dim'] * smooth(.8, 11, dist)) * (1 - .55 * np.exp(-dist / .55)) * (1 - .32 * np.exp(-dist / 2))
pic = Image.composite(pic, Image.new('RGB', (W, H), (14, 15, 20)), mask(light))
pic.save(out, quality=80, method=4)
