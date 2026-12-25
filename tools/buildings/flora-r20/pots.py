"""What grows in the pots, boxes and beds (25 Dec 2026, user: "ทำต่อ", the hedges and planters too), and the hedges themselves.
The containers are clay models without plants (fernvale-r18d/builders/props_r20.py, bare_…); 'flora-in-<container>[-look]' is only the plants,
in the container's own frame, and js/town3d/scene.js puts one into the other (POTS in js/town3d/flora3d.js). Front = +z.
  put()    any plant of species.py at a place and size       hedge()  clipped hedge of any length       trail()  a shoot hanging over the rim"""
from species import *
import species as sp

class Small(Plant):
    """a plant that will stand small in a pot: rounder things get fewer sides, leaves fewer bends"""
    def ball(s, c, r, col, nu=10, nv=6, *a, **k): super().ball(c, r, col, max(4, round(nu * .68)) if np.max(r) < .12 else nu, max(3, round(nv * .68)) if np.max(r) < .12 else nv, *a, **k)
    def leaf(s, at, d, L, W, col, curl=.8, n=None, prof=OVAL, seg=3, *a, **k): return super().leaf(at, d, L, W, col, curl, n, prof, min(seg, 2), *a, **k)
def put(p, fn, x, y, z, s=1.0, turn=None):
    """the plant fn(q) set down at x, y, z, s times its size; a crop comes without its heap of earth"""
    q = Small() if s < .95 else Plant(); fn(q); a = rr(0, tau) if turn is None else turn; R = np.array([[cos(a), 0, sin(a)], [0, 1, 0], [-sin(a), 0, cos(a)]]); g = getattr(q, 'ground', 0); lift = .10 if g else 0
    for P, N, C, I in list(zip(q.P, q.N, q.C, q.I))[g:]: p.add((P - UP * lift) @ R.T * s + V(x, y, z), N @ R.T, C, I - I.min())
crop = lambda k, s=4: lambda q: getattr(sp, k)(q, s)
def trail(p, at, a, n, cols, L=.055, W=.044, prof=HEART, drop=.034, bloom=None):
    """leaves along a shoot that goes out over the rim and hangs"""
    q = np.asarray(at, float); pts = [q]
    for i in range(n):
        t = i / max(1, n - 1); q = q + heading(a + rr(-.35, .35), .35 - 1.75 * min(1, t * 2.4)) * drop; pts.append(q); b = a + (1.1 if i % 2 else -1.1); o = heading(a, .35)
        p.leaf(q, unit(heading(b, -.35)), L * rr(.8, 1.15) * (1.1 - .4 * t), W * rr(.85, 1.15) * (1.1 - .4 * t), pick(cols), .6, n=o, prof=prof, seg=2 if n < 9 else 1)
        if bloom and i % 3 == 1: p.flower(q + o * .02, o, .026, pick(bloom), 5, 'f8e8a0', .3, .85, OVAL, 1, .3, .3)
    p.tube(pts[::2] if len(pts) > 4 else pts, .004, .002, '6a7a3c', 3)
def geranium(q, cols=('d8342c', 'e4503c'), n=5, h=.20):
    """round scalloped leaves, umbels of small flowers above them"""
    for i in range(20): a = i * 2.4; t = V(0, .02, 0) + heading(a, .35 + i * .045) * rr(.09, .15); p = q; p.tube([(0, 0, 0), t], .004, .003, '7a9448', 3); p.leaf(t, heading(a, .2), .082, .092, pick(G + DEEP), .5, prof=ROUND, seg=2, fold=.12)
    for t, a in stand(q, n, .13, h, .04, '7a9448', .005):
        c = rnd.choice(cols)
        for i in range(7): o = heading(i * 2.4, 1.5 - .22 * i); q.flower(t + o * .036, o, .028, tone(c), 5, None, .15, .95, ROUND, 1, .2, .3)
def pansy(q, cols=('6a4ac0', 'f0c030', 'f4ecdc', 'a03a6a')):
    foot(q, 12, .08, .036, DEEP + G, (.4, 1.2), seg=2); c = rnd.choice(cols)
    for t, a in stand(q, 6, .11, .11, .03, '7a9448', .004): u = heading(a, .75); q.flower(t, u, .042, c, 5, 'f0b020', .12, 1.15, ROUND, 2, .24, .3); q.ball(t + u * .004, .017, '3a2038', 6, 3)
def petunia(q, cols=('d84a8c', 'e87ab0', '8a4ac0')): [p_ for p_ in ()]; azalea(q, cols, 40)
def ball(q, r=.24, cols=('55752f', '638538', '4a682c'), n=420, h=1.0): q.shrub([((0, r * h, 0), (r, r * h, r))], n, r * .20, r * .16, cols, prof=ROUND, wild=.25, droop=.2, core=.9, seg=1)
def standard(q, bloom=None):
    """a small clipped tree on one stem"""
    q.tube([(0, 0, 0), (.012, .25, 0), (0, .55, .01)], .020, .016, '7a5a3a', 6); k = len(q.P); skin = q.shrub([((0, .74, 0), (.24, .23, .24))], 420, .056, .040, DEEP + G, wild=.3, droop=.3, core=.88, seg=1)
    if bloom: [q.flower(a + o * .012, o, .036, pick(bloom), 5, 'f4e0a0', .3, .9, ROUND, 2, .22, .4) for a, o in spaced(skin, 26, .075, -.5)]
def kale(q, cols=('5f7f78', '6f8f7c', '547068'), heart='b8a0c4'):
    """winter cabbage, frilled, violet in the heart"""
    for i in range(20): f = i / 19; q.leaf((0, .01, 0), heading(i * 2.39996, .15 + f * 1.1), .23 * (1 - f * .45), .17 * (1 - f * .3), lin(rnd.choice(cols)) * (1 - f) + lin(heart) * f, .5 - f, prof=ROUND, seg=3, fold=.15, wave=.10, end='c8d4c8' if i < 9 else None)
def frost(p, x, y, z, r): p.ball((x, y, z), (r, r * .38, r * rr(.8, 1)), 'eef4fa', 9, 5, .10, .82, 1.0)

# ------------------------------------------------------------------ fills
IVY = ['4f6f34', '5f8040', '486a3a']
def rim(p, xs, y, z, n=(4, 8), side=1, cols=IVY, bloom=None): [trail(p, (x + rr(-.03, .03), y, z * side), side * pi / 2 + rr(-.3, .3), rnd.randint(*n), cols, bloom=bloom) for x in xs]
def in_row(p, y, w, plants, s=1.0, z=.0, dz=.04):
    m = len(plants)
    for i, f in enumerate(plants): put(p, f, -w / 2 + w * (i + .5) / m, y, z + rr(-dz, dz), s * rr(.92, 1.08))
WHITEF, REDF = ('f6f0e4',), ('d8342c', 'e4503c')
rosy = lambda q: geranium(q, ('e87a9c', 'f0a0b8')); red = geranium; whitey = lambda q: geranium(q, ('f6eee4', 'f8e4e0'))
low = lambda q: pansy(q)
smalllav = lambda q: lavender(q, h=.30, m=8)
moss = lambda q: foot(q, 13, .13, .06, DEEP + G, (.3, 1.1), seg=1, r=.10)   # leaves close to the earth, so that none lies bare
def planter(p, back, front, s=1.0, sf=.95, ivy=None):
    y = .38; in_row(p, y, .76, back, s * 1.22, -.09); in_row(p, y + .03, .78, front, sf * 1.22, .14); in_row(p, y, .74, [moss] * 3, 1.0, .02, .06); rim(p, (-.36, -.12, .16, .34), y + .05, .24, (4, 7), bloom=ivy); rim(p, (-.2, .22), y + .05, .24, (3, 5), -1)
def box(p, kinds, ivy=None, s=1.0):
    y = .32; in_row(p, y, 1.36, kinds, s * 1.25, -.04); in_row(p, y, 1.3, [moss] * 5, 1.0, .03, .05); rim(p, (-.60, -.38, -.14, .12, .34, .60), y + .05, .20, (4, 7), bloom=ivy); in_row(p, y + .02, 1.3, [low] * 5, .95, .15, .01)
def pot(p, f, s=1.0, ivy=3, y=.44, under=()):
    put(p, f, 0, y, 0, s); [put(p, moss, cos(a) * .15, y - .01, sin(a) * .15, 1.0) for a in (.5, 2.6, 4.7)]; [put(p, g, cos(a) * .17, y, sin(a) * .17, 1.05) for a, g in zip((.8, 2.9, 5.0), under)]; [trail(p, V(cos(a) * .24, y + .03, sin(a) * .24), a, rnd.randint(4, 7), IVY) for a in [i * tau / ivy + rr(-.3, .3) for i in range(ivy)]]
def herbs(p, y=0):
    H = lambda q: herb(q, 4)
    for (x, z, r, h), f, s in zip(((-.36, -.02, .21, .34), (.06, -.18, .17, .42), (.40, .05, .22, .30), (.0, .24, .14, .22)), (rosemary, H, lambda q: ball(q, .2, ('8aa468', '7c9a60')), low), (.62, .62, .92, .9)): put(p, f, x, h * .92, z, s)
def veg(p, rows, W, D, y=.29):
    for j, (f, n, s) in enumerate(rows):
        z = -D / 2 + D * (j + .5) / len(rows)
        for i in range(n): put(p, f, -W / 2 + W * (i + .5) / n + rr(-.02, .02), y, z + rr(-.02, .02), s * rr(.88, 1.1))
SMALL = [red, low, smalllav, rosy, whitey, low, lambda q: daisy(q, m=4), marigold, smalllav, red, lambda q: fern(q, 9, .24, w=.09, pairs=6), rosy]
def stand12(p):
    o = SMALL[:]; rnd.shuffle(o)
    for j in range(3):
        for i in range(4): put(p, o[j * 4 + i], -.51 + i * .34, .305 + j * .30 + .15, .25 - j * .25, rr(.92, 1.08))
def arbour(p):
    """old vine up two posts, leaves laid over the beams, bunches hanging through"""
    VL = ['5f8034', '6f9040', '7f9c48', '557030', '8a9a40']
    for x, z in ((-1, .6), (1, -.6), (1, .6)):
        pts = [V(x + .10 * cos(t * 9 + z), 2.3 * t, z + .10 * sin(t * 9 + z)) for t in np.linspace(0, 1, 13)]; p.tube(pts, .034, .018, '6a4a34', 5); p.tube([pts[-1], V(x * .4, 2.38, z * .3), V(-x * .5, 2.37, -z * .4)], .018, .009, '6a4a34', 4)
        for i in range(16): t = rr(.35, 1); q = V(x, 2.3 * t, z); a = rr(0, tau); p.leaf(q + heading(a) * .08, heading(a, -.2), .17, .17, pick(VL), .7, n=heading(a, .8), prof=HEART, seg=2)
    for i in range(330):
        x, z = rr(-1.2, 1.2), rr(-.8, .8); a = rr(0, tau); k = 1 - .35 * (i % 5 == 0); p.leaf((x, 2.41 + rr(-.02, .14), z), heading(a, rr(-.3, .35)), .21 * k, .20 * k, pick(VL) * rr(.85, 1.12), rr(.4, 1.1), n=unit(UP + heading(rr(0, tau)) * .3), prof=HEART, seg=2, fold=.14)
    for i in range(46): s = 1 if i % 2 else -1; p.leaf((rr(-1.2, 1.2), 2.30, s * rr(.78, .86)), unit(V(rr(-.4, .4), -.8, s * .6)), .19, .18, pick(VL), .5, n=V(0, .4, s), prof=HEART, seg=2, fold=.14)
    for i in range(11):
        c = V(-1.0 + i * .2 + rr(-.05, .05), 2.22, rr(-.55, .55)); col = pick(['5a2a4e', '6a3458', '4a2448']) if i % 4 else pick(['a8b04c'])
        for j in range(17): t = j / 17; r = .062 * (1 - t) ** .6 + .008; p.ball(c + V(cos(j * 2.4) * r, -.26 * t, sin(j * 2.4) * r), .030, col * rr(.85, 1.25), 6, 4, under=.65)
def pond(p):
    put(p, lambda q: lilypads(q, n=7), -.30, .055, .02, .92); put(p, lambda q: lilypads(q, 'f8f4ea', n=5), .62, .055, .18, .62)
    for f, x, z, s in ((lambda q: cattail(q, 4), -1.05, -.62, .72), (iris, 1.18, -.52, .95), (iris, -1.32, .34, .8), (lambda q: fern(q, 8, .34), .42, -.98, .9), (lambda q: hosta(q, flowers=False), 1.30, .42, .8), (lambda q: iris(q, 'f0c23a', 'e8a428'), .92, -.78, .8), (low, -.72, .92, .9), (lambda q: grassy(q, h=.3, n=20, heads=3), .35, .98, .9)): put(p, f, x, .01, z, s)
# winter
def bough(p, x, y, z, s=1.0): put(p, dwarfspruce, x, y, z, s)
def wbed(p, W, D, n, y=.33):
    for i in range(n):
        for k, e in enumerate((-1, 1)):
            x, z = -W / 2 + W * (i + .5) / n, e * D * .22
            if (i * 2 + k) % 3 == 2: put(p, lambda q: berrytwig(q, m=5, h=.34, snow=True), x, y, z, .9)
            else: put(p, kale if (i + k) % 2 else (lambda q: kale(q, ('6f8a5c', '7f9a68', '5f7a50'), 'd8dcb0')), x, y, z, .95); frost(p, x + rr(-.03, .03), y + .13, z, .055)
def wround(p, oval):
    y = .10 if oval else .30; g = [(heatherw, .9), (kale, 1.1), (lambda q: berrytwig(q, m=7, h=.46, snow=True), 1.0), (snowdrop, 1.0)]
    for i in range(15): a = i * 2.4; d = .70 * sqrt((i + .4) / 15); f, s = g[i % 4]; put(p, f, d * cos(a), y + .05 * (1 - d), d * sin(a) * (.75 if oval else 1), s)
def heatherw(q): heather(q, ('a8709c', '8f5a88', 'c49ab8')); frost(q, .03, .20, .02, .05)
def wcrop(p, fn): p.soil(.46, .10, 0, 'e8eef4'); [frost(p, cos(a) * .3, .08, sin(a) * .3, .10) for a in (.4, 2.3, 4.4)]; fn(p)

# ------------------------------------------------------------------ hedges: a rounded block, 1.24 m high, 1.2 m deep
HEDGE = {'box': (('5c7c34', '6a8a3c', '4f6e2e', '759444'), OVAL, None), 'bloom': (('55752f', '638538', '4a682c'), OVAL, ('f8f2ea', 'f4c4d0', 'f0a0b8')), 'copper': (('6e3a3c', '7c443e', '5c3238', '8a5440'), OVAL, None), 'olive': (('8a9a6c', '98a878', '7a8a60'), LANCE, None), 'yew': (('3a5c40', '456a48', '30503a'), LANCE, ('c8342a',)), 'snow': (('3f6048', '4a6e50', '365440'), LANCE, None)}
def skinpoint(L, Y, H, r=.26):
    """a random point of the rounded block's top or side: position, outward normal"""
    while True:
        A = (2 * L * 2 * Y, 2 * L * H, 2 * L * H, 2 * Y * H, 2 * Y * H); k = rnd.choices(range(5), A)[0]; a, b = rr(-1, 1), rr(-1, 1); h = (b + 1) / 2 * H
        q = (V(a * L, H, b * Y), V(a * L, h, Y), V(a * L, h, -Y), V(L, h, a * Y), V(-L, h, a * Y))[k]
        c = V(np.clip(q[0], -L + r, L - r), min(q[1], H - r), np.clip(q[2], -Y + r, Y - r)); d = q - c
        if np.linalg.norm(d) < 1e-6: continue
        n = unit(d); return c + n * r, n
def block(p, L, Y, H, dark, r=.26, x0=0, k=.93):
    """the dark inside: the same rounded block, a little smaller"""
    nu, prof = 20, [(0, 1.0), (H - r, 1.0), (H - r * .45, .90), (H - r * .1, .62), (H, .0)]; P, N, C, I = [], [], [], []; c = lin(dark)
    for y, w in prof:
        for i in range(nu):
            a = i * tau / nu; ca, sa = cos(a), sin(a); e = .35; u, v = copysign(abs(ca) ** e, ca), copysign(abs(sa) ** e, sa); s = max(0, 1 - (1 - w) * r / min(L, Y) * 1.0) if w else .0
            P.append(V(x0 + u * L * k * (1 if w == 1 else 1 - (1 - w) * r / L), y * k, v * Y * k * (1 if w == 1 else 1 - (1 - w) * r / Y)) if w else V(x0 + u * (L - r) * k, H * k, v * (Y - r) * k)); N.append(unit(V(ca * w, 1.05 - w, sa * w))); C.append(c * (.55 + .6 * y / H))
    for j in range(len(prof) - 1):
        for i in range(nu): a, b = j * nu + i, j * nu + (i + 1) % nu; I += [(a, a + nu, b + nu), (a, b + nu, b)]
    j = (len(prof) - 1) * nu; P.append(V(x0, H * k, 0)); N.append(UP); C.append(c * 1.15); I += [(j + i, j + nu, j + (i + 1) % nu) for i in range(nu)]; p.add(P, N, C, I)
def leafskin(p, pts, look, H, L=.135, W=.082):
    cols, prof, bloom = HEDGE[look]; W = W * (.62 if prof is LANCE else 1)
    for i, (q, n) in enumerate(pts):
        f = heading(rr(0, tau), rr(-.6, .9)); d = unit(f - n * np.dot(f, n) + n * rr(.10, .45)); k = .55 + .55 * min(1, max(0, q[1] / H)) ** .8 + (.10 if n[1] > .6 else 0)
        p.leaf(q + n * rr(-.03, .03), d, L * rr(.75, 1.2), W * rr(.85, 1.2), pick(cols) * k * rr(.88, 1.12), rr(.3, .9), n, prof, 1, .2, .74, 1.2)
    if bloom: [(p.flower(q + n * .045, n, .046, pick(bloom), 5, 'f0d070', .3, .9, ROUND, 1, .24, .4) if look != 'yew' else p.ball(q + n * .035, .021, pick(bloom), 5, 4, under=.7)) for q, n in pts[::19] if q[1] > .25]
    if look == 'snow':
        for q, n in pts[::11]:
            if n[1] > .7: r = rr(.17, .30); p.ball((q[0], q[1] - .005, q[2]), (r, r * .26, r * .85), 'eef4fa', 10, 4, .10, .86, 1.0)
def hedge(p, L, look, H=1.18, Y=.56):
    block(p, L, Y, H, tuple(lin(HEDGE[look][0][2]) * .42)); leafskin(p, [skinpoint(L, Y, H) for _ in range(int(230 * (2 * L * 2 * Y + 2 * H * (2 * L + 2 * Y)) * .72))], look, H)
def gate(p, look):
    """two short blocks and a round arch over the way through (1.6 m wide)"""
    H = 1.18
    for k in (-1, 1): block(p, .36, .52, H, tuple(lin(HEDGE[look][0][2]) * .42), .2, k * 1.18); leafskin(p, [(q + V(k * 1.18, 0, 0), n) for q, n in (skinpoint(.38, .55, H, .2) for _ in range(560))], look, H)
    R_, r, y0 = 1.10, .24, 1.15; arc = lambda t: V(cos(t) * R_, y0 + sin(t) * R_ * 1.02, 0); p.tube([arc(t) for t in np.linspace(-.05, pi + .05, 15)], r * .86, r * .86, tuple(lin(HEDGE[look][0][2]) * .55), 8); pts = []
    for i in range(900): t = rr(-.05, pi + .05); a = rr(0, tau); o = V(cos(t), sin(t), 0) * cos(a) + V(0, 0, 1) * sin(a); pts.append((arc(t) + o * r, o))
    leafskin(p, pts, look, 1.6)

grow = lambda f, s: lambda p: put(p, f, 0, 0, 0, s, 0)
FILLS = {
    'planter': lambda p: planter(p, [red, whitey, red], [low, low, low], 1.25, ivy=None), 'planter-lavender': lambda p: planter(p, [smalllav, smalllav, smalllav], [low, whitey, low], 1.15), 'planter-hydrangea': lambda p: (put(p, hydrangea, 0, .34, -.04, .66), rim(p, (-.34, -.1, .14, .34), .40, .24, (4, 7))),
    'planter-tulip': lambda p: planter(p, [tulip, lambda q: tulip(q, 'f2be30', 'e88a28'), tulip], [low, low, low], 1.0), 'planter-box': lambda p: (put(p, lambda q: ball(q, .27), 0, .35, -.03), in_row(p, .37, .78, [low, whitey, low], .8, .17, .01), rim(p, (-.34, .34), .40, .24)), 'planter-grass': lambda p: planter(p, [lambda q: grassy(q, ['7a9aa0', '8aa8a8'], .30, n=26, heads=3), lambda q: daisy(q, '9a7ae0', h=.26), lambda q: grassy(q, STRAW, .34, n=22, heads=5)], [thrift, low, thrift], 1.05),
    'box': lambda p: box(p, [red, whitey, red, whitey, red], None, 1.1), 'box-meadow': lambda p: box(p, [lambda q: daisy(q, h=.2), cornflower, lambda q: poppy(q), marigold, lambda q: daisy(q, h=.2)], None, .85), 'box-lavender': lambda p: box(p, [smalllav, rosy, smalllav, rosy, smalllav], None, 1.0), 'box-herbs': lambda p: box(p, [lambda q: put(q, rosemary, 0, 0, 0, .55), crop('herb'), lambda q: ball(q, .15, ('8aa468', '7c9a60'), 220), crop('herb'), lambda q: hosta(q, flowers=False)], None, .75),
    'pot': lambda p: pot(p, red, 1.75), 'pot-rose': lambda p: pot(p, lambda q: rose(q, ('f0a0b4', 'f6c8cc'), 22), .80, 2, .40), 'pot-lavender': lambda p: pot(p, lambda q: lavender(q, m=20), 1.25, 0), 'pot-tree': lambda p: pot(p, standard, 1.15, under=(low, low, low)), 'pot-bloomtree': lambda p: pot(p, lambda q: standard(q, ('e8668c', 'f4a0b8')), 1.15, under=(whitey, low, whitey)), 'pot-agave': lambda p: pot(p, agave, 1.2, 0), 'pot-fern': lambda p: pot(p, lambda q: fern(q, 13, .50, e=(.8, 1.3)), 1.15, 0),
    'veg': lambda p: veg(p, [(crop('cabbage'), 4, .62), (crop('carrot'), 7, .62), (crop('lettuce'), 5, .62)], 1.66, .98), 'veg-tomato': lambda p: veg(p, [(crop('tomato'), 4, .62), (crop('lettuce'), 5, .56), (crop('strawberry'), 5, .55)], 1.66, .98), 'veg-herbs': lambda p: veg(p, [(crop('herb'), 4, .78), (smalllav, 5, .95), (crop('lettuce'), 5, .52)], 1.66, .98),
    'bed': lambda p: veg(p, [(crop('tomato'), 3, .60), (crop('strawberry'), 4, .66), (marigold, 6, .8)], 1.48, .88), 'bed-cabbage': lambda p: veg(p, [(crop('potato'), 4, .62), (crop('cabbage'), 4, .60), (low, 7, .85)], 1.48, .88), 'bed-flowers': lambda p: veg(p, [(lambda q: spikes(q, ('6a56c8', 'e07aa8'), 3, .60, .05, 7), 4, .9), (lambda q: daisy(q), 5, .95), (low, 7, .95)], 1.48, .88),
    'stone': lambda p: (put(p, lambda q: ball(q, .31, h=.95), -.45, .40, -.02), put(p, lambda q: ball(q, .27, h=.95), .42, .40, -.02), in_row(p, .40, 1.4, [low, whitey, rosy, low, whitey, low], 1.1, .17, .02), in_row(p, .40, 1.4, [moss] * 6, 1.0, .02, .10), rim(p, (-.6, -.1, .2, .66), .46, .30, (4, 6))),
    'stone-flowers': lambda p: (put(p, lambda q: standard(q, ('f6f0e4', 'f4d0d8')), 0, .39, -.06, .85), in_row(p, .40, 1.44, [smalllav, rosy, smalllav, smalllav, rosy, smalllav], 1.0, -.02, .06), in_row(p, .40, 1.4, [low] * 6, 1.05, .19, .01), in_row(p, .40, 1.4, [moss] * 6, 1.0, .02, .10), rim(p, (-.62, -.3, .3, .64), .46, .30, (4, 6))),
    'stone-dry': lambda p: (put(p, agave, -.44, .39, 0, 1.15), put(p, aloe, .46, .39, -.02, .95), in_row(p, .40, 1.3, [thrift, lambda q: grassy(q, ['7a9aa0', '8aa8a8'], .24, n=22, heads=2), thrift], 1.15, .10)),
    'herbbed': lambda p: (in_row(p, .46, 1.5, [smalllav] * 5, 1.2, -.16), in_row(p, .46, 1.5, [moss] * 6, 1.1, .02, .14), in_row(p, .46, 1.5, [crop('herb'), lambda q: put(q, rosemary, 0, 0, 0, .6), lambda q: hosta(q, flowers=False), crop('herb')], .72, .12), rim(p, (-.7, -.2, .3, .72), .52, .38, (3, 5))),
    'herbs': herbs, 'herbs-snow': lambda p: [put(p, f, x, h * .92, z, s) for (x, z, h), f, s in zip(((-.36, -.02, .34), (.06, -.18, .42), (.40, .05, .30), (.0, .24, .22)), (heatherw, dwarfspruce, kale, heatherw), (.85, .40, .80, .6))], 'barrel-snow': lambda p: (bough(p, 0, .58, 0, .85), [put(p, heatherw, cos(a) * .26, .60, sin(a) * .26, .6) for a in (.5, 2.6, 4.6)]), 'barrel': lambda p: (put(p, petunia, 0, .55, 0, .82), [trail(p, V(cos(a) * .36, .67, sin(a) * .36), a, rnd.randint(6, 10), IVY, bloom=('e87ab0', 'd84a8c')) for a in np.linspace(0, tau, 10)[:-1]]), 'barrel-hydrangea': lambda p: (put(p, hydrangea, 0, .56, 0, .78), [trail(p, V(cos(a) * .36, .67, sin(a) * .36), a, rnd.randint(4, 8), IVY) for a in np.linspace(0, tau, 7)[:-1]]), 'barrel-sun': lambda p: (put(p, sunflower, 0, .57, -.06, .72), [put(p, f, cos(a) * .22, .58, sin(a) * .22, .95) for a, f in zip((.6, 1.9, 3.2, 4.5, 5.6), (marigold, low, red, marigold, low))]),
    'stand': stand12, 'arbour': arbour, 'pond': pond,
    # winter
    'planter-snow': lambda p: (put(p, lambda q: holly(q), 0, .36, 0, .60), [put(p, heatherw, x, .38, .16, .62) for x in (-.30, .30)]), 'planter-spruce-snow': lambda p: (bough(p, 0, .37, 0, .78), [put(p, kale, x, .39, .10, .72) for x in (-.30, .30)]),
    'box-snow': lambda p: [put(p, f, x, .31, 0, s) for f, x, s in ((heatherw, -.56, .9), (dwarfspruce, -.22, .46), (kale, .10, .85), (heatherw, .36, .85), (lambda q: berrytwig(q, m=6, h=.36, snow=True), .60, .9))],
    'pot-snow': lambda p: bough(p, 0, .42, 0, .66), 'pot-holly-snow': lambda p: put(p, holly, 0, .40, 0, .62), 'veg-snow': lambda p: wbed(p, 1.64, 1.0, 4), 'bed-snow': lambda p: wbed(p, 1.46, .92, 3),
    'stone-snow': lambda p: (put(p, holly, -.42, .38, 0, .6), bough(p, .42, .42, 0, .66), [put(p, heatherw, x, .43, .12, .7) for x in (-.02, .72)]), 'ovalbed-snow': lambda p: wround(p, True), 'roundbed-snow': lambda p: wround(p, False),
}
PIECES = {'flora-in-' + k: f for k, f in FILLS.items()}
for look in HEDGE:   # 'plant-hedge…' = the green one; the others stand in for it in their lands (HEDGES in flora3d.js)
    n = {'box': 'plant-hedge', 'snow': 'plant-hedge-snow'}.get(look, 'flora-hedge-' + look)
    PIECES.update({n: (lambda l: lambda p: hedge(p, 2.18, l))(look), n + '-2': (lambda l: lambda p: hedge(p, 1.2, l))(look), n + '-1': (lambda l: lambda p: hedge(p, .74, l))(look), n + '-gate': (lambda l: lambda p: gate(p, l))(look)})
def reeds(p): [put(p, lambda q: cattail(q, 6), cos(a) * r, 0, sin(a) * r, s) for a, r, s in ((0, .1, 1.45), (1.1, .85, 1.25), (2.5, .95, 1.4), (3.8, .8, 1.2), (5.1, .95, 1.35))]
def tallgrass(p): [put(p, lambda q: grassy(q, G + ['8a9a48'], .62, n=34, heads=5), cos(a) * r, 0, sin(a) * r, rr(1.25, 1.5)) for a, r in ((0, .05), (.4, .55), (1.7, .6), (2.9, .55), (4.1, .6), (5.3, .55))]
def juniper(p):
    q = Plant(); g = [((0, 1.25, 0), (.62, 1.15, .62))] + [((cos(a) * .55, h, sin(a) * .55), (.52, h * .92, .52)) for a, h in ((.3, .85), (1.6, .62), (2.8, .95), (4.1, .7), (5.3, .8))]; p.shrub(g, 1500, .20, .058, ['4a7050', '587e58', '3e6248', '6a8c66'], '1e3226', LANCE, 1, .1, .7, .84, .9)
PIECES.update({'plant-bush': grow(lambda q: leafy(q, 520, G + DEEP), 3.5), 'plant-bush-flowers': grow(lambda q: mixed(q, ('f6f0e6', 'f4c8d4', 'f8f0dc'), 30), 3.7), 'plant-reeds': reeds, 'plant-tall-grass': tallgrass, 'plant-juniper': juniper,
    'hero-bush-snow': lambda p: (holly(p),), 'garden-crop-cabbage-4-snow': lambda p: wcrop(p, lambda p: (put(p, kale, 0, .08, 0, 1.7), frost(p, .02, .30, 0, .09))), 'garden-crop-herb-4-snow': lambda p: wcrop(p, lambda p: put(p, lambda q: berrytwig(q, '8a6a44', '8a7450', 12, .62, True), 0, .08, 0, 1.0)),
    'garden-crop-potato-4-snow': lambda p: wcrop(p, lambda p: ([p.leaf(V(cos(a := i * 2.4) * (r := .06 + .30 * sqrt(i / 90)), .34 - r * .75, sin(a) * r), heading(a, -.6), .20, .022, pick(STRAW), .3, prof=BLADE, seg=1, fold=0) for i in range(90)], p.ball((0, .16, 0), (.34, .17, .34), 'b59a54', 14, 6, .05), frost(p, 0, .33, 0, .20)))})
