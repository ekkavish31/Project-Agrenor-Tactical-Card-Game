"""Shapes for the R20 plants (25 Dec 2026, user: "raise the plants to R20 and add models for variety"): every leaf, petal and berry is a modelled
piece of clay, coloured by hand (vertex colours, no picture), with round normals. Y up, metres, plant foot at y = 0.
  leaf()   bent blade with a middle fold     ball()  lumpy ball       tube()  stem along points
  flower() ring of petals with a heart       shrub() leaves laid over soft lobes, dark inside
  Plant.save(path)  one .glb.gz, material 'Agrenor | flora' (js/town3d/flora3d.js)"""
import json, gzip, struct, random
from math import *
import numpy as np
UP = np.array([0., 1., 0.])
V = lambda *a: np.array(a, float)
unit = lambda v: v / (np.linalg.norm(v) + 1e-12)
rnd = random.Random(1)
rr = lambda a, b: rnd.uniform(a, b)
def lin(c):
    if not isinstance(c, str): return np.asarray(c, float)
    v = np.array([int(c[i:i + 2], 16) / 255 for i in (0, 2, 4)])
    return np.where(v <= .04045, v / 12.92, ((v + .055) / 1.055) ** 2.4)
def tone(c, k=.12):
    """a little lighter, darker, warmer or cooler than c, as hand-mixed clay is"""
    c = lin(c) * (1 + rr(-k, k)); w = rr(-k, k) * .5; return c * np.array([1 + w, 1, 1 - w])
pick = lambda l: tone(rnd.choice(l)) if isinstance(l, (list, tuple)) else tone(l)
heading = lambda a, e=0: V(cos(a) * cos(e), sin(e), sin(a) * cos(e))
OVAL, LANCE, ROUND, BLADE, HEART, SPOON = (lambda t: sin(pi * min(1, .10 + .9 * t) ** .85) ** .8), (lambda t: sin(pi * min(1, .06 + .94 * t) ** .62) ** .9), (lambda t: max(0, 1 - (2 * t - 1) ** 2) ** .5 * (1 if t > .02 else .5)), (lambda t: (1 - t ** 2.2) * (.75 + .25 * sin(pi * t))), (lambda t: (1 - t) ** .6 * min(1, .55 + 3 * t)), (lambda t: .22 + .78 * sin(pi * min(1, max(0, t - .25) / .75) ** .8) if t < .99 else 0)

class Plant:
    def __init__(s): s.P, s.N, s.C, s.I, s.n = [], [], [], [], 0
    def add(s, P, N, C, I):
        P = np.asarray(P, float); s.P.append(P); s.N.append(np.asarray(N, float)); s.C.append(np.asarray(C, float)); s.I.append(np.asarray(I, int).reshape(-1, 3) + s.n); s.n += len(P)

    def leaf(s, at, d, L, W, col, curl=.8, n=None, prof=OVAL, seg=3, fold=.22, dark=.62, tip=1.18, round_=None, wave=0, end=None, back=False):
        """from `at` along d; n = which way its face looks; curl = how far it bends back over its length (rad); round_ = (centre, share): light it as part of a ball"""
        d = unit(np.asarray(d, float)); n = UP if n is None else np.asarray(n, float)
        if abs(np.dot(n, d)) > .97: n = heading(rr(0, tau))
        side = unit(np.cross(d, n)); n = np.cross(side, d); at = np.asarray(at, float); c0 = lin(col); c1 = lin(end) if end is not None else c0
        if seg == 1:   # the smallest leaf: a kite of two triangles, bent at its widest place
            u = at + d * L * .45; b = unit(d * cos(curl * .7) - n * sin(curl * .7)); w = W / 2 * prof(.45); nn = n * cos(curl * .3) + d * sin(curl * .3); up = nn * w * fold * 2
            g = -1 if back else 1; s.add([at, u - side * w + up, u + side * w + up, u + b * L * .55], [n * g, unit(nn * g + side * .4 * g), unit(nn * g - side * .4 * g), nn * g], [c0 * dark, c0, c0, c1 * tip], [(0, 1, 3), (0, 3, 2)] if fold else [(0, 1, 2), (1, 3, 2)]); return u + b * L * .55
        P, N, C, I = [], [], [], []; p = at.copy()
        for k in range(seg + 1):
            t = k / seg; a = curl * t; dd = d * cos(a) - n * sin(a); nn = n * cos(a) + d * sin(a)
            if k: p = p + dd * L / seg
            w = W * prof(t) / 2; c = (c0 * (1 - t) + c1 * t) * (dark + (tip - dark) * t ** .7); q = p + side * (wave * sin(t * 9) * W)
            if k == seg: P.append(q); N.append(nn); C.append(c)
            elif fold:
                P += [q - side * w + nn * w * fold * 2, q, q + side * w + nn * w * fold * 2]; N += [unit(nn + side * .45), nn, unit(nn - side * .45)]; C += [c * 1.05, c * .86, c * 1.05]
            else: P += [q - side * w, q + side * w]; N += [unit(nn - side * .3), unit(nn + side * .3)]; C += [c, c]
        r = 3 if fold else 2; last = seg * r
        for k in range(seg - 1):
            for j in range(r - 1): a, b = k * r + j, k * r + j + 1; I += [(a, b, b + r), (a, b + r, a + r)]
        for j in range(r - 1): I.append((last - r + j, last - r + j + 1, last))
        N = np.array(N)
        if round_: ce, k = round_; o = np.array(P) - ce; N = N * (1 - k) + k * o / (np.linalg.norm(o, axis=1, keepdims=True) + 1e-9)
        s.add(P, N / np.linalg.norm(N, axis=1, keepdims=True) * (-1 if back else 1), C, I); return P[-1]

    def blade(s, at, a, h, bend, w, col, seg=3, fold=0, end=None, dark=.5):
        """a blade of grass: up, then over towards heading a"""
        return s.leaf(at, heading(a, 1.5 - bend * .35), h, w, col, curl=bend, n=heading(a + pi, .2), prof=BLADE, seg=seg, fold=fold, dark=dark, tip=1.25, end=end)

    def ball(s, c, r, col, nu=10, nv=6, lump=.0, under=.6, over=1.12, top=None):
        r = np.broadcast_to(np.asarray(r, float), 3); c = np.asarray(c, float); col = lin(col); top = col if top is None else lin(top); ph = rr(0, 6); P, N, C, I = [], [], [], []
        for j in range(nv + 1):
            e = -pi / 2 + pi * j / nv
            for i in range(nu if 0 < j < nv else 1):
                d = heading(i * tau / nu, e); k = 1 + lump * (sin(3 * atan2(d[2], d[0]) + ph) * cos(e) + sin(5 * e + ph * 2) * .5); P.append(c + d * r * k); N.append(unit(d / r)); t = (d[1] + 1) / 2; C.append((col * (1 - t) + top * t) * (under + (over - under) * t))
        row = lambda j: 0 if j == 0 else 1 + (j - 1) * nu
        for i in range(nu):
            k = (i + 1) % nu; I += [(0, row(1) + i, row(1) + k), (row(nv), row(nv - 1) + k, row(nv - 1) + i)]
            for j in range(1, nv - 1): a, b, e, f = row(j) + i, row(j) + k, row(j + 1) + i, row(j + 1) + k; I += [(a, f, b), (a, e, f)]
        s.add(P, N, C, I)

    def tube(s, pts, r0, r1, col, k=4, end=None):
        pts = [np.asarray(p, float) for p in pts]; c0 = lin(col); c1 = lin(end) if end is not None else c0; P, N, C, I = [], [], [], []; m = len(pts)
        for j, p in enumerate(pts):
            d = unit(pts[min(j + 1, m - 1)] - pts[max(j - 1, 0)]); x = unit(np.cross(d, V(.31, .2, .93))); y = np.cross(d, x); t = j / (m - 1); r = r0 + (r1 - r0) * t
            for i in range(k): q = x * cos(i * tau / k) + y * sin(i * tau / k); P.append(p + q * r); N.append(q); C.append((c0 * (1 - t) + c1 * t) * (.7 + .4 * t))
        for j in range(m - 1):
            for i in range(k): a, b = j * k + i, j * k + (i + 1) % k; I += [(a, b + k, b), (a, a + k, b + k)]
        s.add(P, N, C, I)
    def stem(s, at, a, h, lean, r=.008, col='4f7030', seg=3, k=3):
        """bent stalk; returns its top"""
        at = np.asarray(at, float); pts = [at + V(cos(a) * lean * t * t, h * t, sin(a) * lean * t * t) for t in np.linspace(0, 1, seg + 1)]; s.tube(pts, r, r * .7, tone(col), k); return pts[-1]

    def flower(s, at, up, r, col, n=5, heart='e0a530', cup=.5, width=.8, prof=ROUND, seg=2, hr=.26, curl=.5, end=None, rows=1, fold=0, hh=.6):
        """petals round `at`, looking along `up`; cup 0 = flat, 1.2 = closed bell"""
        up = unit(np.asarray(up, float)); x = unit(np.cross(up, V(.31, .17, .93))); y = np.cross(up, x); at = np.asarray(at, float); t0 = rr(0, tau); c = tone(col, .06)
        for q in range(rows):
            for i in range(n):
                a = t0 + (i + q * .5) * tau / n; o = x * cos(a) + y * sin(a); e = cup + q * .42; k = 1 - q * .22
                s.leaf(at + o * r * hr * .4 + up * q * r * .08, o * cos(e) + up * sin(e), r * k, r * width * k, c * rr(.92, 1.08), curl, up * cos(e) - o * sin(e), prof, seg, fold, .80, 1.12, end=end, back=cup > .8)
        if heart: s.ball(at + up * r * .10, r * hr * np.array([1, hh + .4, 1]), heart, 6, 3, under=.75)

    def shrub(s, lobes, n, L, W, cols, dark='26381a', prof=OVAL, seg=2, droop=.5, wild=.5, core=.80, lift=.35, end=None, fold=.22):
        """lobes = [(centre, radius)]; leaves over their outer skin, lit as one soft mass, darker below and inside; returns skin points for flowers"""
        lobes = [(np.asarray(c, float), np.broadcast_to(np.asarray(r, float), 3).copy()) for c, r in lobes]; low = min((c - r)[1] for c, r in lobes); hi = max((c + r)[1] for c, r in lobes); mid = np.mean([c for c, r in lobes], 0) - UP * .1 * hi
        for c, r in lobes: s.ball(c, r * core, dark, 9, 6, .05, .5, 1.3)
        area = [r[0] * r[1] for c, r in lobes]; skin = []
        for (c, r), a in zip(lobes, area):
            m = int(n * a / sum(area) * 1.25); g = rr(0, 9)
            for i in range(m):
                y = 1 - 2 * (i + .5) / m; b = i * 2.39996 + g; q = V(sqrt(1 - y * y) * cos(b), y, sqrt(1 - y * y) * sin(b)); p = c + q * r * rr(.80, .97)
                if p[1] < .02 or any(np.sum(((p - C) / R) ** 2) < .66 for C, R in lobes if C is not c): continue
                o = unit(q / r); f = heading(rr(0, tau), rr(-.4, .4)); d = unit(f - o * np.dot(f, o)); d = unit(d + o * rr(.15, .15 + wild) - UP * droop * rr(.2, 1) * .5 + UP * lift * max(0, o[1]))
                h = (p[1] - low) / (hi - low); k = .50 + .62 * h ** .8; col = pick(cols) * k * rr(.88, 1.12); s.leaf(p, d, L * rr(.75, 1.2), W * rr(.8, 1.15), col, rr(.3, 1.0), o, prof, seg, fold, .78, 1.2, (mid, .55), end=None if end is None else lin(end) * k)
                if o[1] > -.15: skin.append((c + q * r * 1.0, o))
        rnd.shuffle(skin); return skin

    def soil(s, r=.45, h=.11, crumbs=26, col='5a3a24'):
        """a raked heap of earth with crumbs"""
        ph = rr(0, 6); R = [(1.0, -.02), (.98, .02), (.86, .55), (.66, .92), (.36, 1.0), (0, 1.02)]; n = 20; P, N, C, I = [], [], [], []
        for j, (a, b) in enumerate(R):
            for i in range(n): t = i * tau / n; k = r * a * (1 + .045 * sin(3 * t + ph) + .03 * sin(7 * t + ph * 2)); y = h * b * (1 + .10 * sin(4 * t + ph + a * 5)); P.append((cos(t) * k, y, sin(t) * k)); N.append(unit(V(cos(t) * a ** 3 * 1.1, 1, sin(t) * a ** 3 * 1.1))); C.append(tone(col, .10) * (.72 + .4 * min(1, b)))
        for j in range(len(R) - 1):
            for i in range(n): a, b = j * n + i, j * n + (i + 1) % n; I += [(a, a + n, b + n), (a, b + n, b)]
        s.add(P, N, C, I)
        for i in range(crumbs): a = rr(0, tau); k = sqrt(rr(.02, 1)); q = rr(.014, .036); s.ball((cos(a) * r * k * .97, h * (1.0 if k < .7 else max(.1, 1 - (k - .7) * 2.9)), sin(a) * r * k * .97), (q * 1.2, q * .8, q), tone(col, .22), 5, 3, .1)

        s.ground = len(s.P)
    def grow(s, k, y=.10):
        """everything planted after soil() made k times as big"""
        c = V(0, y, 0)
        for i in range(getattr(s, 'ground', 0), len(s.P)): s.P[i] = c + (s.P[i] - c) * k
    def stone(s, at, r, col=None): s.ball(at, r, tone(col or rnd.choice(['a39a88', '8f8a7e', 'b3a78e', '7f8078']), .1), 9, 5, .07, .5, 1.15)
    def tris(s): return sum(len(i) for i in s.I)
    def save(s, path, name):
        P, N, C, I = np.vstack(s.P), np.vstack(s.N), np.clip(np.vstack(s.C), 0, 1), np.vstack(s.I); lo, hi = P.min(0), P.max(0); sc = float((hi - lo).max()); q = np.round((P - lo) / sc * 65535).astype('<u2'); n = len(P); pad = lambda a, t: np.c_[a, np.zeros((n, 1))].astype(t)
        # colours as 16-bit light values: the dark greens would step in 8 bits
        parts = [pad(q, '<u2').tobytes(), pad(np.round(N * 127), 'i1').tobytes(), np.c_[np.round(C * 65535), np.full(n, 65535)].astype('<u2').tobytes(), I.astype('<u2' if n < 65535 else '<u4').tobytes()]; parts[-1] += b'\0' * (-len(parts[-1]) % 4)
        off = np.cumsum([0] + [len(p) for p in parts]); B = b''.join(parts); bv = [dict(buffer=0, byteOffset=int(off[i]), byteLength=len(p), target=34962 if i < 3 else 34963, **({'byteStride': (8, 4, 8)[i]} if i < 3 else {})) for i, p in enumerate(parts)]
        acc = [dict(bufferView=0, componentType=5123, normalized=True, count=n, type='VEC3', min=[int(v) for v in q.min(0)], max=[int(v) for v in q.max(0)]), dict(bufferView=1, componentType=5120, normalized=True, count=n, type='VEC3'), dict(bufferView=2, componentType=5123, normalized=True, count=n, type='VEC4'), dict(bufferView=3, componentType=5123 if n < 65535 else 5125, count=I.size, type='SCALAR')]
        g = dict(asset=dict(version='2.0', generator='Agrenor flora-r20'), extensionsUsed=['KHR_mesh_quantization'], extensionsRequired=['KHR_mesh_quantization'], scene=0, scenes=[dict(nodes=[0])], nodes=[dict(mesh=0, name=name, translation=[float(v) for v in lo], scale=[sc] * 3)], materials=[dict(name='Agrenor | flora', doubleSided=True, pbrMetallicRoughness=dict(metallicFactor=0, roughnessFactor=.8))],
                 meshes=[dict(name=name, primitives=[dict(attributes=dict(POSITION=0, NORMAL=1, COLOR_0=2), indices=3, material=0)])], buffers=[dict(byteLength=len(B))], bufferViews=bv, accessors=acc)
        j = json.dumps(g, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); raw = struct.pack('<III', 0x46546C67, 2, 28 + len(j) + len(B)) + struct.pack('<II', len(j), 0x4E4F534A) + j + struct.pack('<II', len(B), 0x004E4942) + B
        open(path, 'wb').write(gzip.compress(raw, 9, mtime=0)); return lo, hi
