"""v98.1732 · in-between pictures for the walks that have 8-12 painted pictures (lead, companions, named people).
A picture is painted halfway between every two neighbours (optical flow, RIFE), so a walk of 12 shows 24. Where the head jumps from picture to picture
the painted ones are evened out first: only the upper body is moved, the feet stay where they are.
  python3 tools/characters/walk-between.py <list.json> <folder with vsrife/> [--only name-dir,...] [--check]
list.json = { "bram-sw": ["assets/.../frame-01.webp", ...], ... }. Writes assets/tactics/walk-between/<name-dir>/*.webp and js/walk-between-data.js (read by js/walk-between.js).
RIFE is not part of the repo: pip download vsrife==2.0.0 --no-deps, unzip; needs torch (CPU is enough, about 1 s a picture)."""
import json, os, sys
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = 'assets/tactics/walk-between'
DATA = os.path.join(ROOT, 'js', 'walk-between-data.js')
JUMP = 1.6      # px (of 384) the head may be off the smooth curve before the set is evened out


def load(p):
    """premultiplied RGBA 0..1"""
    a = np.asarray(Image.open(os.path.join(ROOT, p)).convert('RGBA'), np.float32) / 255
    return np.concatenate([a[..., :3] * a[..., 3:], a[..., 3:]], 2)


def save(a, p):
    al = np.clip(a[..., 3:], 0, 1)
    rgb = np.where(al > 1 / 255, a[..., :3] / np.maximum(al, 1 / 255), 0)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    Image.fromarray((np.clip(np.concatenate([rgb, al], 2), 0, 1) * 255 + .5).astype(np.uint8), 'RGBA').save(p, quality=86, alpha_quality=90, method=6)


def span(F):
    top = min(int(np.where((f[..., 3] > .4).any(1))[0][0]) for f in F)
    bot = max(int(np.where((f[..., 3] > .4).any(1))[0][-1]) for f in F)
    return top, bot


def head_track(F):
    """where the head is on every picture against the first one, to a quarter of a pixel"""
    import cv2
    top, bot = span(F)
    hh = int((bot - top) * .24)
    xs = np.where((F[0][top:top + hh, :, 3] > .4).any(0))[0]
    cx, r, m = int(xs.mean()), 46, 14
    g = [cv2.cvtColor(np.ascontiguousarray(f[..., :3] + (1 - f[..., 3:]) * .5), cv2.COLOR_RGB2GRAY) for f in F]
    y0 = max(m, top - 2)
    t = g[0][y0:top + hh, cx - r:cx + r]
    pos = []
    for q in g:
        s = cv2.matchTemplate(q[y0 - m:top + hh + m, cx - r - m:cx + r + m], t, cv2.TM_CCOEFF_NORMED)
        _, _, _, (x, y) = cv2.minMaxLoc(s)
        fine = lambda a, b, c: 0 if a + c - 2 * b == 0 else (a - c) / (2 * (a + c - 2 * b))
        dx = fine(s[y, x - 1], s[y, x], s[y, x + 1]) if 0 < x < s.shape[1] - 1 else 0
        dy = fine(s[y - 1, x], s[y, x], s[y + 1, x]) if 0 < y < s.shape[0] - 1 else 0
        pos.append((x + dx - m, y + dy - m))
    return np.array(pos), top, bot


def smooth_curve(v):
    """a walk bobs twice and sways once per cycle: keep just that, and not more than 2.5 px of it"""
    f = np.fft.rfft(v)
    f[3:] = 0
    s = np.fft.irfft(f, len(v))
    mid = s.mean()
    a = np.abs(s - mid).max()
    return mid + (s - mid) * min(1, 2.5 / max(a, 1e-6))


def even(F):
    import cv2
    pos, top, bot = head_track(F)
    want = np.stack([smooth_curve(pos[:, 0]), smooth_curve(pos[:, 1])], 1)
    off = want - pos
    step = np.abs(pos - np.roll(pos, 1, 0)).max()
    if np.abs(off).max() < JUMP:
        return F, False, step
    H, W = F[0].shape[:2]
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    waist, foot = top + (bot - top) * .5, bot - (bot - top) * .1
    k = np.clip((yy - waist) / (foot - waist), 0, 1)
    k = 1 - k * k * (3 - 2 * k)
    out = [cv2.remap(np.ascontiguousarray(f), xx - np.float32(o[0]) * k, yy - np.float32(o[1]) * k, cv2.INTER_CUBIC, borderValue=0).clip(0, 1) for f, o in zip(F, off)]
    return out, True, step


class Between:
    def __init__(self, folder):
        import torch, types
        pkg = types.ModuleType('vsrife')      # its own __init__ asks for vapoursynth, not needed here
        pkg.__path__ = [os.path.join(folder, 'vsrife')]
        sys.modules['vsrife'] = pkg
        from vsrife.IFNet_HDv3 import IFNet
        from vsrife.warplayer import warp
        self.t, self.warp, self.dev = torch, warp, torch.device('cpu')
        self.net = IFNet(self.dev)
        self.net.load_state_dict({k.replace('module.', ''): v for k, v in torch.load(os.path.join(folder, 'vsrife', 'flownet.pkl'), map_location='cpu', weights_only=True).items()}, False)
        self.net.eval()

    def __call__(self, a, b):
        t = self.t
        ten = lambda f: t.from_numpy(np.ascontiguousarray(f.transpose(2, 0, 1)))[None]
        A, B = ten(a), ten(b)
        bg = t.tensor([.35, .75, .35]).view(1, 3, 1, 1)
        with t.no_grad():
            flow, mask, _ = self.net(t.cat((A[:, :3] + (1 - A[:, 3:]) * bg, B[:, :3] + (1 - B[:, 3:]) * bg), 1), .5, [8, 4, 2, 1])
            f = flow[3]
            m = self.warp(A, f[:, :2], self.dev) * mask + self.warp(B, f[:, 2:4], self.dev) * (1 - mask)
        return m[0].numpy().transpose(1, 2, 0)


def main():
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    sets = json.load(open(a[0]))
    only = next((sys.argv[i + 1].split(',') for i, x in enumerate(sys.argv) if x == '--only'), None)
    check = '--check' in sys.argv
    mid = None if check else Between(a[1])
    rows = {}
    for name, files in sets.items():
        if only and name not in only:
            continue
        F, fixed, step = even([load(p) for p in files])
        after = np.abs(np.diff(head_track(F)[0], axis=0)).max() if fixed else step
        print(f'{name:12} {len(files):2} pictures · biggest head jump {step:.1f} px' + (f' -> {after:.1f}' if fixed else ''), flush=True)
        if check:
            continue
        for i, f in enumerate(F):
            if fixed:
                save(f, os.path.join(ROOT, OUT, name, f'{i + 1:02}a.webp'))
            save(mid(f, F[(i + 1) % len(F)]), os.path.join(ROOT, OUT, name, f'{i + 1:02}b.webp'))
        rows[files[0]] = [name, len(files), int(fixed)]
    if rows:
        old = {}
        if os.path.exists(DATA):
            old = json.loads(open(DATA).read().split('/*DATA*/')[1])
        old.update(rows)
        body = ',\n'.join('  ' + json.dumps(k) + ': ' + json.dumps(v) for k, v in sorted(old.items()))
        open(DATA, 'w').write('/* made by tools/characters/walk-between.py · first picture of a walk → [folder in assets/tactics/walk-between, painted pictures, 1 = the painted ones were evened out too] */\n'
                              '(typeof window !== \'undefined\' ? window : globalThis).WALK_BETWEEN = /*DATA*/{\n' + body + '\n}/*DATA*/;\n')


if __name__ == '__main__':
    main()
