# puts the pictures of bake.cjs on one sheet · python3 sheet.py <raw dir> <out dir> <minis.json> <names…>
import base64, json, sys, numpy as np
from PIL import Image
raw, out, table = sys.argv[1:4]; W = 4096; cells = []; info = {}
for n in sys.argv[4:]:
    d = json.load(open(f'{raw}/{n}.json')); info[n] = {'h': round(d['size'], 2), 'p': []}
    for o in d['out']: cells.append((d['cell'], n, o))
cells.sort(key=lambda c: -c[0]); x = y = row = 0; place = []
for s, n, o in cells:
    if x + s > W: x = 0; y += row; row = 0
    place.append((x, y)); x += s; row = max(row, s)
H = (y + row + 63) // 64 * 64; sheets = [np.zeros((H, W, 4), np.uint8) for _ in 'dn']
def spread(a):   # colour runs on past the edge, so that a smaller copy never mixes in black
    c = a[..., :3].astype(np.float32); m = (a[..., 3] > 60).astype(np.float32); c *= m[..., None]
    for _ in range(14):
        q = np.zeros_like(c); k = np.zeros_like(m)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)): q += np.roll(c * m[..., None], (dy, dx), (0, 1)); k += np.roll(m, (dy, dx), (0, 1))
        new = (m == 0) & (k > 0); c[new] = q[new] / k[new][:, None]; m[new] = 1
    c[m == 0] = c[m > 0].mean(0) if m.any() else 0; a[..., :3] = c; return a
for (s, n, o), (x, y) in zip(cells, place):
    for sh, p in zip(sheets, o['pics']): sh[y:y + s, x:x + s] = spread(np.frombuffer(base64.b64decode(p), np.uint8).reshape(s, s, 4).copy())
    info[n]['p'].append([x, y, s, round(o['w'], 3), round(o['ax'], 4), round(o['ay'], 4), o['pitch']])
Image.fromarray(sheets[0]).save(f'{out}/minis-day.webp', quality=88, alpha_quality=90, method=6, exact=True)
Image.fromarray(sheets[1]).resize((W // 2, H // 2), Image.LANCZOS).save(f'{out}/minis-night.webp', quality=86, alpha_quality=60, method=6, exact=True)
json.dump({'w': W, 'h': H, 'items': info}, open(table, 'w'), separators=(',', ':')); print(W, H, len(cells), 'pictures')
