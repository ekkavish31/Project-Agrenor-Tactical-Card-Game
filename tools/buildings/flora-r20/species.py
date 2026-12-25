"""The R20 plants themselves. Each function draws one plant on a Plant (kit.py); SPECIES gives model name → function, number of looks is by name.
  wild clumps (about half a metre, a few hundred triangles: a town has thousands)   shrubs   water plants   garden crops   planted beds"""
from kit import *
G = ['5f7a34', '6f8a3c', '7f9444', '55702f']; DEEP = ['3f6030', '4a6c34', '557a3a']; GREY = ['8a9c78', '7c9070', '98a886']; STRAW = ['c9b26a', 'b59a54', 'd8c684', 'a89a50']; OLIVE = ['8a8a44', '9a944a', '767c3c']
at = lambda r, y=0.: (lambda a, k: V(cos(a) * k, y, sin(a) * k))(rr(0, tau), r * sqrt(rr(0, 1)))
def grass(p, n, h, cols, r=.10, w=.020, bend=(.4, 1.3), seg=3, end=None):
    w *= 1.6
    for i in range(n): q = at(r); p.blade(q, atan2(q[2], q[0]) + rr(-.9, .9), h * rr(.55, 1.1), rr(*bend), w * rr(.8, 1.25), pick(cols), seg, end=end)
def foot(p, n, L, W, cols, e=(.25, .8), prof=OVAL, curl=1.0, seg=3, r=.02, **k):
    """a rosette of leaves at the ground"""
    g = rr(0, 6)
    for i in range(n): a = g + i * 2.39996; p.leaf(at(r, .005), heading(a, rr(*e)), L * rr(.75, 1.15), W * rr(.8, 1.15), pick(cols), curl, prof=prof, seg=seg, **k)
def stand(p, n, r, h, lean=.06, col='5f7a38', rad=.007, seg=2):
    """n stems, well apart; yields (top, heading)"""
    g = rr(0, 6)
    for i in range(n): a = g + i * 2.39996; k = r * sqrt((i + .5) / n); yield p.stem((cos(a) * k * .6, 0, sin(a) * k * .6), a, h * rr(.72, 1.1), lean + k * .4, rad, col, seg), a
# ------------------------------------------------------------------ flowers of the meadow
def daisy(p, col='f6f1e4', heart='e8a824', r=.066, n=9, h=.20, cols=G, m=6, L=.10):
    foot(p, 9, L, L * .32, cols, seg=2)
    for t, a in stand(p, m, .16, h): p.flower(t, heading(a, 1.15), r * rr(.85, 1.15), col, n, heart, .12, .42, OVAL, 2, .30, .2)
def yarrow(p, cols=('f4ecd8', 'f0dfa8')):
    foot(p, 9, .13, .030, G, seg=2, prof=LANCE)
    for t, a in stand(p, 5, .15, .30):
        for i in range(8): b = i * 2.4; k = .024 * sqrt(i); p.ball(t + V(cos(b) * k, -.004 * i * .4, sin(b) * k), (.020, .012, .020), pick(cols), 5, 3)
def cornflower(p, col='4f74dc'):
    grass(p, 9, .20, GREY, .08, .016)
    for t, a in stand(p, 6, .17, .30, col='71865e'): p.ball(t - UP * .004, (.014, .018, .014), '5a7048', 6, 4); p.flower(t + UP * .008, heading(a, 1.2), .062, col, 9, '5a3c9a', .45, .62, SPOON, 2, .24, .5)
def poppy(p, col='d8321c'):
    foot(p, 7, .13, .045, G, seg=2)
    for t, a in stand(p, 5, .17, .30): p.flower(t, heading(a, 1.25), .088, col, 4, '2a1c24', .62, 1.25, ROUND, 3, .22, .55)
    t = p.stem(at(.08), rr(0, 6), .24, .06); p.ball(t, (.015, .022, .015), '6a7f48', 6, 4)
def marigold(p, col='f08a1c'):
    foot(p, 14, .11, .040, DEEP, (.5, 1.1), seg=2)
    for t, a in stand(p, 6, .15, .17): p.flower(t, heading(a, 1.3), .062, col, 9, 'c85a14', .25, .75, SPOON, 1, .3, .4, rows=2)
def tulip(p, col='d83a4a', end=None):
    foot(p, 8, .22, .050, GREY, (.9, 1.25), LANCE, .7, seg=3)
    for t, a in stand(p, 5, .14, .30, .02, '7a9060', .008): p.flower(t, heading(a, 1.45), .082, col, 6, None, 1.15, .72, OVAL, 3, .30, -.45, end=end)
def spikes(p, cols, m=4, h=.6, r=.05, rows=8, bell=False, leaves=G, base=True, a0=.38, spread=.13):
    """tall flower spikes: foxglove, lupin, delphinium, sage"""
    if base: foot(p, 9, .17, .065, leaves, (.25, .9), seg=2)
    for t, a in stand(p, m, spread, h, .03, '5f7a38', .009):
        b = V(t[0] * .8, 0, t[2] * .8); c = pick(cols)
        for j in range(rows):
            f = j / (rows - 1); k = r * (1.1 - .85 * f); q = b + (t - b) * V(1, a0 + (1.03 - a0) * f, 1); n = 5 if j < rows - 2 else 3
            for i in range(n):
                g = j * .9 + i * tau / n; o = heading(g, -.45 if bell else .25)
                if bell: p.leaf(q, o, k * 1.7, k * 1.5, c * rr(.88, 1.12), -.5, prof=ROUND, seg=1, fold=.0, dark=.75, tip=1.2, n=UP)
                else: p.ball(q + o * k * .55, (k * .42, k * .36, k * .42), c * rr(.82, 1.15), 5, 3, under=.7)
def bluebell(p, cols=('5f66d0', '7a78e0')):
    grass(p, 11, .20, DEEP, .09, .020)
    for t, a in stand(p, 4, .13, .27, .09, '58703c'):
        for i in range(5): q = t - UP * .026 * i - heading(a) * .012 * i; p.flower(q + heading(a + (i % 2 - .5) * 1.6) * .014, V(cos(a), -1.0, sin(a)), .042, rnd.choice(cols), 4, None, 1.05, .95, OVAL, 1, .5, -.3)
def lavender(p, cols=('8468c8', '9c84dc', '6c54b0'), h=.36, m=13):
    grass(p, 26, h * .55, GREY, .09, .011, (.2, .8), 2)
    for t, a in stand(p, m, .19, h, .05, '8a9a70', .004):
        for j in range(4): k = 1 - j * .16; p.ball(t - UP * .024 * (1.5 - j), (.019 * k, .016, .019 * k), pick(cols), 5, 3, under=.7)
def iris(p, col='6a62d4', fall='8f86e8'):
    for i in range(13): a = rr(0, tau); p.blade(at(.07), a, rr(.30, .46), rr(.15, .6), .030, pick(GREY + DEEP), 3)
    for t, a in stand(p, 3, .11, .46, .02, '6a8450', .008):
        for i in range(3): b = a + i * tau / 3; p.leaf(t, heading(b, .5), .085, .062, tone(fall), 1.7, prof=SPOON, seg=3, fold=.1); p.leaf(t + heading(b, .5) * .02, heading(b, .4), .035, .014, 'f0c030', 1.2, seg=1, fold=0); p.leaf(t, heading(b + 1.05, 1.15), .075, .055, tone(col), -.6, prof=OVAL, seg=3, fold=.15)
def thrift(p, cols=('e27aac', 'f0a8c6')):
    p.ball((0, 0, 0), (.15, .06, .15), '5f7440', 10, 5, .08); grass(p, 34, .10, DEEP + GREY, .13, .010, (.2, 1), 2)
    for t, a in stand(p, 9, .17, .18, .03, '7a8a58', .004): p.ball(t, (.026, .021, .026), pick(cols), 7, 4, .10, .7)
def heather(p, cols=('a45aa0', 'c07ab8', '8a4a8c')):
    for i in range(17): q = at(.16); a = atan2(q[2], q[0]); t = p.stem(q * .7, a, rr(.16, .28), .06, .005, '6a5a3c', 2); [p.ball(t - UP * .030 * j + at(.006), (.013, .017, .013), pick(cols) if j < 3 else pick(DEEP), 5, 3, under=.7) for j in range(4)]
    grass(p, 12, .11, DEEP, .13, .016, seg=2)
def clover(p, col='f0e6dc'):
    for i in range(15):
        q = at(.17); t = p.stem(q, rr(0, 6), rr(.05, .10), .01, .003, '6a8a40', 1); c = pick(DEEP + G); g = rr(0, 6)
        for k in range(3): p.leaf(t, heading(g + k * tau / 3, .15), .036, .034, c, .3, prof=SPOON, seg=2, fold=.12)
    for t, a in stand(p, 4, .14, .13, .02, '6a8a40', .004): p.ball(t, (.020, .018, .020), col, 7, 4, .12, .75)
def fern(p, n=9, L=.44, cols=DEEP + G, w=.15, e=(.75, 1.15), pairs=9):
    g = rr(0, 6)
    for i in range(n):
        a = g + i * tau / n + rr(-.2, .2); el = rr(*e); c = pick(cols); q = V(0, .01, 0); l = L * rr(.8, 1.12); pts = [q]
        for k in range(pairs):
            t = (k + 1) / pairs; d = heading(a, el - t * 1.45); q = q + d * l / pairs; pts.append(q); s = heading(a + pi / 2); m = w * sin(pi * min(1, .16 + .86 * t) ** .75) + .012
            for h in (-1, 1): p.leaf(q, s * h + d * .55 - UP * .12, m * (l / .44), m * .30 + .008, c * (.75 + .5 * t), .5, prof=LANCE, seg=2, fold=0, dark=.75)
        p.tube(pts[::3] + [pts[-1]], .006, .002, c * .7, 3)
def grassy(p, cols=G, h=.40, seed='c9b26a', n=30, heads=7):
    grass(p, n, h * .8, cols, .11, .020, end=None)
    for t, a in stand(p, heads, .13, h * 1.15, .10, 'a8a058', .004):
        for j in range(5): p.leaf(t - UP * .020 * j, heading(a + j * 2.2, .9), .032, .012, tone(seed), .2, seg=1, fold=0, dark=.8)
def pampas(p):
    grass(p, 60, .75, ['8f9c60', 'a8ac70', '7c8c50'], .13, .022, (.7, 1.7), 4)
    for t, a in stand(p, 7, .2, 1.20, .12, 'b0a468', .008, 3):
        for j in range(26): f = j / 25; p.leaf(t + (heading(a) * .10 - UP * .36) * (f - .15) * .8, heading(j * 2.4, 1.0 - f * .5), .10 * (1.25 - f * .4) * (.5 + f * .7), .026, pick(['f2e6c8', 'e8d6ae', 'f6eed8']), .9, prof=LANCE, seg=2, fold=0, dark=.8)
def agave(p, cols=('7f9c84', '8fa88c', '6f8c78')):
    for i in range(22): f = i / 21; p.leaf((0, .01, 0), heading(i * 2.39996, .25 + f * 1.05), .36 - f * .10, .085, pick(cols), -.35 + rr(-.1, .1), prof=LANCE, seg=3, fold=.35, end='c0b878' if f < .3 else None)
def aloe(p):
    agave(p, ('6f9a5c', '7fa868', '5f8a50')); 
    for t, a in stand(p, 2, .05, .62, .03, '8a7a48', .010): [p.leaf(t - UP * .013 * j, heading(j * 2.4, -.6), .062, .022, tone('e8603a' if j > 5 else 'f0a040'), .2, seg=1, fold=0) for j in range(18)]
def mushroom(p, cap='a8703e', spots=False, m=5):
    p.ball((0, 0, 0), (.15, .035, .13), '66783a', 10, 4, .12); g = rr(0, 6)
    for i in range(m):
        a = g + i * 2.4; k = .11 * sqrt(i / m); h = rr(.06, .13) * (1.25 if i == 0 else 1); q = V(cos(a) * k, .01, sin(a) * k); r = h * rr(.55, .75); p.tube([q, q + UP * h * .5, q + UP * h + heading(a) * .01], r * .30, r * .22, 'efe4cc', 7); t = q + UP * h
        p.ball(t, (r, r * .62, r), tone(cap), 12, 6, .02, .55, 1.15); p.ball(t - UP * r * .05, (r * .93, r * .25, r * .93), 'd8c8a4', 12, 4, under=.8)
        if spots: [p.ball(t + heading(j * 2.4, .35 + j * .16) * V(r, r * .62, r) * .97, r * .13, 'f8f2e4', 5, 3) for j in range(7)]
def allium(p, cols=('9a62c0', 'b27ad4')):
    foot(p, 8, .24, .036, GREY, (.6, 1.1), LANCE, 1.0)
    for t, a in stand(p, 3, .13, .55, .02, '7a9060', .007):
        c = pick(cols); p.ball(t, .035, c * .55, 8, 5)
        for i in range(38): y = 1 - 2 * (i + .5) / 38; b = i * 2.4; o = V(sqrt(1 - y * y) * cos(b), y, sqrt(1 - y * y) * sin(b)); p.leaf(t + o * .03, unit(o + heading(b + 1.5) * .5), .050, .034, c * rr(.85, 1.2), .5, n=o, prof=ROUND, seg=1, fold=0, dark=.8)
def seaholly(p):
    foot(p, 8, .15, .07, ['8aa0a0', '7a9494'], (.2, .7), wave=.12)
    for t, a in stand(p, 6, .17, .32, .06, '7c94a4', .006): [p.leaf(t, heading(a + k * tau / 7, .25), .055, .016, tone('7f9cc0'), -.3, prof=LANCE, seg=1, fold=.2) for k in range(7)]; p.ball(t + UP * .012, (.018, .024, .018), '5f7cc4', 7, 4, .1)
def poker(p):
    grass(p, 26, .42, DEEP, .09, .020, (.7, 1.6))
    for t, a in stand(p, 4, .13, .56, .03, '7a7a48', .008): [p.leaf(t - UP * .0095 * j, heading(j * 2.4, -.5), .060, .026, tone('e84a24' if j < 11 else 'f2b030'), .25, seg=1, fold=0, dark=.85) for j in range(22)]
def sunflower(p):
    for t, a in stand(p, 2, .13, 1.15, .05, '6f8a40', .016, 3):
        for j in range(6): f = .18 + j * .12; q = V(t[0] * f, t[1] * f, t[2] * f); p.leaf(q, heading(j * 2.4, .35), .22 * (1.1 - f * .5), .15 * (1.1 - f * .5), pick(DEEP + G), 1.1, prof=HEART, seg=3)
        u = heading(a + .5, .55); p.flower(t, u, .15, 'f4b41c', 15, None, .18, .34, OVAL, 2, .42, .25, rows=2); p.ball(t + u * .012, .070 * np.array([1, .9, 1]), '5a3818', 12, 6, .02, .8, 1.1)
def hosta(p, cols=('5f8a4c', '6f9a58', '4f7a44'), end=None, flowers=True):
    g = rr(0, 6)
    for i in range(20): f = i / 19; a = g + i * 2.39996; r = .03; q = V(cos(a) * r, .02, sin(a) * r); e = .45 + f * .75; t = q + heading(a, e) * (.10 + .05 * (1 - f)); p.tube([q, t], .006, .005, '6f8a4c', 3); p.leaf(t, heading(a, e * .6), .19 - f * .06, .125 - f * .04, pick(cols), 1.0, n=UP, prof=HEART, seg=3, fold=.18, end=end)
    if flowers:
        for t, a in stand(p, 3, .08, .44, .05, '7a8a58', .005): [p.leaf(t - UP * .024 * j, heading(j * 2.2, -.5), .042, .024, tone('c8b4e4'), -.4, prof=OVAL, seg=2, fold=0) for j in range(7)]
def snowdrop(p, col='f8f8f6'):
    grass(p, 12, .14, GREY, .10, .016, seg=2)
    for t, a in stand(p, 7, .13, .15, .03, '7a9a60', .004): p.flower(t + heading(a) * .012 - UP * .004, V(cos(a) * .5, -1, sin(a) * .5), .044, col, 4, None, .85, .75, OVAL, 2, .3, -.3)
def crocus(p, col='8c6ad8'):
    grass(p, 14, .11, DEEP, .11, .010, seg=2)
    for t, a in stand(p, 7, .14, .07, .01, 'd8d0e8', .005): p.flower(t, UP + heading(a) * .15, .056, col, 6, 'f0a020', 1.02, .52, OVAL, 2, .26, -.3)
def berrytwig(p, col='c8281c', wood='6a4630', m=9, h=.5, snow=False):
    for i in range(m):
        a = i * 2.4; t = p.stem(at(.03), a, h * rr(.7, 1.1), .20, .009, wood, 3); b = V(0, 0, 0)
        for j in range(3): f = .5 + j * .2; q = V(t[0] * f * f, t[1] * f, t[2] * f * f); u = q + heading(a + (j - 1) * 1.6, .7) * .09; p.tube([q, u], .005, .003, wood, 3); [p.ball(u + at(.020, rr(-.014, .014)), .015, tone(col), 5, 3, under=.7) for _ in range(3)]
        if snow: p.ball(t, (.032, .016, .032), 'f4f8fc', 6, 4, .1, .85)
def cattail(p, m=5):
    grass(p, 24, 1.0, DEEP + G, .15, .026, (.1, .55), 4)
    for t, a in stand(p, m, .17, 1.18, .05, '8a9450', .008, 3): p.ball(t - UP * .11, (.024, .085, .024), '6a3f20', 8, 6, 0, .75); p.tube([t - UP * .03, t + UP * .06], .004, .002, 'c0a860', 3)
def lilypads(p, col='f6d8e2', lotus=False, n=7):
    g = rr(0, 6)
    for i in range(n):
        a = g + i * 2.4; k = .62 * sqrt(i / n); r = rr(.13, .23); c = V(cos(a) * k, .02 + (rr(.05, .16) if lotus and i % 2 else rr(0, .008)), sin(a) * k); m = 14; w = rr(0, tau); col0 = pick(['5f8f48', '4f8044', '74a052', '6a8a40']); P = [c - UP * (.02 if lotus else .0)]; C = [col0 * 1.2]; N = [UP]
        for ring, y in ((.62, .0), (1, .012)):
            for j in range(m + 1): b = w + .16 + j / m * (tau - .32); P.append(c + V(cos(b), 0, sin(b)) * r * ring * (1 + .03 * sin(b * 5)) + UP * y * (1 + sin(b * 4))); N.append(unit(UP - V(cos(b), 0, sin(b)) * .25 * ring)); C.append(col0 * (1.05 if ring < 1 else .78))
        I = [(0, 2 + j, 1 + j) for j in range(m)] + [t for j in range(m) for t in ((1 + j, 2 + j, 2 + m + 1 + j), (1 + j, 2 + m + 1 + j, 1 + m + 1 + j))]; p.add(P, N, C, I)
        if lotus and i % 2: p.tube([(c[0], -.2, c[2]), c - UP * .02], .009, .008, '6a8448', 4)
    for i in range(3 if not lotus else 2):
        a = g + 1.2 + i * 2.4; c = V(cos(a) * .36, .045, sin(a) * .36)
        if lotus: p.tube([(c[0], -.2, c[2]), c + UP * .22], .010, .008, '6a8448', 4); c = c + UP * .22
        p.flower(c, UP + heading(a) * .15, .115 if lotus else .095, col, 8, 'f0b830', .45, .48, OVAL, 3, .22, -.35, rows=3)
# ------------------------------------------------------------------ shrubs, about a metre and a quarter wide at most
def mound(r=.42, h=.62, k=6):
    """soft lobes round a middle one"""
    g = rr(0, 6); L = [((rr(-.05, .05), h * .62, rr(-.05, .05)), (r * .62, h * .42, r * .62))]
    return L + [((cos(g + i * tau / k) * r * .64, h * rr(.28, .52), sin(g + i * tau / k) * r * .64), (r * rr(.40, .56), h * rr(.30, .42), r * rr(.40, .56))) for i in range(k)]
def spaced(skin, n, d, low=.0):
    out = []
    for q, o in skin:
        if o[1] > low and all(np.linalg.norm(q - a) > d for a, _ in out): out.append((q, o))
        if len(out) == n: break
    return out
def leafy(p, n=430, cols=DEEP + G, L=.115, W=.062, r=.42, h=.62, **k): return p.shrub(mound(r, h), int(n * 1.3), L * 1.12, W * 1.3, cols, core=.74, **k)
def rose(p, cols=('d8344a',), n=17):
    for q, o in spaced(leafy(p, 420, DEEP), n, .13): c = rnd.choice(cols); p.flower(q + o * .02, o, .058, c, 5, None, .35, 1.1, ROUND, 2, .2, .7, rows=3); p.ball(q + o * .035, .020, lin(c) * .7, 6, 4)
def hydrangea(p, cols=('6f8ee0', '8fa4ec', '8a7ce0'), n=11):
    for q, o in spaced(leafy(p, 330, G + DEEP, .15, .095), n, .19, .05):
        c = pick(cols); r = rr(.085, .108); q = q + o * .03; p.ball(q, r * .86, c * .6, 9, 6)
        for i in range(34): y = 1 - (i + .5) / 34 * 1.55; b = i * 2.4; f = V(sqrt(max(0, 1 - y * y)) * cos(b), y, sqrt(max(0, 1 - y * y)) * sin(b)); x = unit(np.cross(f, V(.3, .2, .9))); z = np.cross(f, x); g = rr(0, 1.5); k = r * .27; e = [f * r * .98 + (x * cos(g + j * tau / 4) + z * sin(g + j * tau / 4)) * k for j in range(4)]; cc = c * rr(.85, 1.25); p.add([q + f * r * .90] + [q + v for v in e], [f] * 5, [cc * .75] + [cc] * 4, [(0, 1, 2), (0, 2, 3), (0, 3, 4), (0, 4, 1)])
def azalea(p, cols=('e8508c', 'f07aa8'), n=46):
    for q, o in spaced(leafy(p, 330, DEEP, .085, .045, .44, .52), n, .072): p.flower(q + o * .012, o, .046, pick(cols), 5, 'f8e0a0', .45, .85, OVAL, 2, .16, .5)
def mixed(p, cols=('f2ede0', 'f0b63c', 'e86a4c'), n=24):
    for i, (q, o) in enumerate(spaced(leafy(p, 420, G + DEEP), n, .11)): p.flower(q + o * .02, o, .054, cols[i % len(cols)], 6, 'd89a24' if cols[i % len(cols)] != 'f0b63c' else '9a5a1c', .25, .62, OVAL, 2, .26, .4)
def berry(p, cols=('c62a20',), leaves=DEEP, n=26):
    for q, o in spaced(leafy(p, 430, leaves, .10, .055), n, .10, -.1): [p.ball(q + o * .02 + V(rr(-.03, .03), rr(-.03, .02), rr(-.03, .03)), .017, pick(cols), 6, 4, under=.65) for _ in range(4)]
def boxball(p, cols=('55752f', '638538', '4a682c')): p.shrub([((0, .36, 0), (.40, .37, .40))], 760, .070, .056, cols, prof=ROUND, wild=.25, droop=.2, core=.9)
def broom(p, cols=('f2c21c', 'f6d650'), wood='6f7a3c', n=44, h=.75):
    grass(p, 40, .34, G + DEEP, .10, .016, (.3, 1.2), 2)
    for i in range(n):
        a = i * 2.4; t = p.stem(at(.05), a, h * rr(.6, 1.05), .16 + .20 * sqrt(i / n), .006, wood, 3)
        for j in range(8): f = 1 - j * .085; q = V(t[0] * f * f, t[1] * f, t[2] * f * f); o = heading(j * 2.4 + a, .5); p.leaf(q, o, .062, .052, pick(cols if j < 7 else G), .5, prof=ROUND, seg=1, fold=.25, dark=.85)
def smoke(p):   # smoke bush: wine leaves, misty heads
    for q, o in spaced(leafy(p, 420, ['7a3446', '8c3e4c', '64303e'], .115, .085, dark='3a1a22'), 12, .17, .2): [p.ball(q + o * (.03 + .03 * j) + at(.02), .036 - j * .007, pick(['d8a0a4', 'e4b8b4']), 6, 4, .18, .75) for j in range(3)]
def barberry(p, cols=('b8502a', 'cc6a30', 'a03c28', 'd08a38')): berry(p, ('e0301c',), list(cols), 14)
def sagebrush(p):
    for q, o in spaced(leafy(p, 520, GREY + ['a4b09a'], .095, .026, .42, .52, prof=LANCE, dark='4c5844', wild=.9), 22, .10, .2): t = q + o * .10 + UP * .05; p.tube([q, t], .004, .003, '9aa080', 3); [p.ball(t - UP * .018 * j, .0125, pick(['e0c84a', 'cdb844']), 5, 3) for j in range(3)]
def rosemary(p):
    for i in range(30):
        a = i * 2.4; t = p.stem(at(.10), a, rr(.32, .56), .15, .008, '7a6248', 3)
        for j in range(16): f = .22 + j * .052; q = V(t[0] * f * f, t[1] * f, t[2] * f * f); p.leaf(q, heading(j * 2.4, .6), .080, .024, pick(['6a8260', '7c9470', '5c7454']), .3, prof=LANCE, seg=1, fold=0, dark=.75)
        [p.ball(V(t[0] * f * f, t[1] * f, t[2] * f * f) + at(.015), .013, pick(['8090e0', 'a0a8ec']), 5, 3) for f in (.72, .86, .98)]
def oleander(p, cols=('f2a0b8', 'e87a9c')):
    for i in range(15):
        a = i * 2.4; t = p.stem(at(.06), a, rr(.65, 1.05), .30, .012, '7a7050', 3)
        for j in range(11): f = .35 + j * .062; q = V(t[0] * f * f, t[1] * f, t[2] * f * f); p.leaf(q, heading(j * 2.4, .55), .16, .034, pick(['5a7a4c', '6a8a58', '4c6a40']), .7, prof=LANCE, seg=2)
        if i % 2 == 0: [p.flower(t + V(rr(-.05, .05), rr(-.03, .04), rr(-.05, .05)), heading(a + k, .8), .046, rnd.choice(cols), 5, 'f8e8a8', .35, .8, OVAL, 2, .18, .3) for k in range(4)]
def holly(p, snow=True):
    skin = leafy(p, 400, ['2f5a34', '3a6a3c', '28502e'], .105, .062, dark='1a3020')
    for q, o in spaced(skin, 16, .12, -.1): [p.ball(q + o * .02 + V(rr(-.025, .025), rr(-.02, .02), rr(-.025, .025)), .018, 'd02818', 6, 4, under=.7) for _ in range(3)]
    if snow: drift(p, skin)
def drift(p, skin, n=22):
    for q, o in spaced(skin, n, .10, .45): r = rr(.07, .12); p.ball(q - o * .01, (r, r * .42, r), 'eef4fa', 8, 5, .10, .82, 1.0)
def dogwood(p, snow=True):
    for i in range(24):
        a = i * 2.4; t = p.stem(at(.07), a, rr(.55, .95), .22, .011, 'b8342c', 3, 4)
        for j in range(2): f = .55 + j * .2; q = V(t[0] * f * f, t[1] * f, t[2] * f * f); p.tube([q, q + heading(a + (j - .5) * 2.4, 1.0) * .20], .007, .004, 'c8443a', 3)
    if snow: p.ball((0, 0, 0), (.36, .10, .34), 'eef4fa', 14, 5, .08, .85, 1.0)
def dwarfspruce(p, snow=True, cols=('3a6048', '46704f', '335640')):
    p.tube([(0, 0, 0), (0, .8, 0)], .035, .01, '5a4030', 5); top = []
    for j in range(9):
        f = j / 8; r = .40 * (1 - f) ** .85 + .04; y = .10 + f * .74; m = max(5, int(14 * (1 - f) + 5)); p.ball((0, y, 0), (r * .62, .08, r * .62), '22382a', 9, 4)
        for i in range(m):
            a = i * tau / m + j * .7; d = heading(a, .12 + f * .7); q = V(0, y, 0) + d * r * .25; c = pick(cols)
            for k in range(6): u = q + d * r * .13 * k - UP * .012 * k; [p.leaf(u, d + heading(a + h * 1.5) * .8, .095 * (1.1 - f * .4), .034, c * (.72 + .1 * k), .3, prof=LANCE, seg=1, fold=0, dark=.8) for h in (-1, 1)]
            if snow and i % 2 == 0: p.ball(q + d * r * .62 + UP * .014, (.055 * (1.15 - f), .022, .055 * (1.15 - f)), 'eef4fa', 7, 4, .12, .85, 1.0)
    if snow: p.ball((0, .88, 0), (.045, .05, .045), 'eef4fa', 7, 5, .1, .85)
def lupinbed(p): spikes(p, ('6a56c8', '8a6ad8', 'e07aa8', '5a6ad8'), 7, .92, .066, 11, leaves=G + DEEP, spread=.32, a0=.36); foot(p, 26, .24, .06, G + DEEP, (.3, 1.1), LANCE, r=.22)
def delphinium(p): spikes(p, ('3f62d0', '5a7ae0', '7a5ad0'), 6, 1.15, .058, 14, spread=.28, a0=.40, leaves=DEEP); foot(p, 20, .24, .09, DEEP, (.3, 1.1), r=.18)
# ------------------------------------------------------------------ crops: stage 1 sprout, 2 young, 3 growing, 4 ripe
def sprout(p, col=G): p.soil(); t = p.stem((0, .12, 0), 1, .10, .01, .010, '8aa850'); [p.leaf(t, heading(b, .5), .13, .075, pick(col), .7, prof=OVAL, seg=3) for b in (.4, 3.3)]; [p.leaf(t, heading(b, 1.0), .07, .035, pick(col), .5, seg=2) for b in (1.9, 4.9)]
def head(p, s, cols, heart, L, W, n, wave=0, ball=.13, end=None):
    """cabbage and lettuce: cupped leaves round a heart"""
    p.soil(); k = (.55, .8, 1)[s - 2]
    for i in range(int(n * (.6 + .4 * k))): f = i / n; p.leaf((0, .12, 0), heading(i * 2.39996, .15 + f * 1.05), L * k * (1 - f * .35), W * k * (1 - f * .25), pick(cols) * (.82 + f * .4), -.75 + (1 - f) * .9, prof=ROUND, seg=4, fold=.10, wave=wave, end=end)
    if s > 2: p.ball((0, .13 + ball * k * .85, 0), ball * k * np.array([1, .92, 1]), heart, 14, 8, .04, .75, 1.12); [p.leaf((heading(b) * ball * k * .55) + UP * (.13), heading(b, 1.25), ball * 2.0 * k, ball * 1.8 * k, lin(heart) * rr(.86, 1.0), 1.5, n=heading(b), prof=ROUND, seg=4, fold=.06) for b in (0, 2.1, 4.2)]
def cabbage(p, s): sprout(p, GREY) if s == 1 else head(p, s, ['6f9a7c', '7fa888', '5f8a6e'], 'b8d08c', .36, .33, 20, .03, .145, 'a4c08c')
def lettuce(p, s): sprout(p) if s == 1 else head(p, s, ['8ab43c', '9cc44a', '7aa634'], 'cfe07a', .30, .28, 24, .09, .10, 'd0e078')
def carrot(p, s):
    if s == 1: return sprout(p)
    p.soil(); k = (.6, .85, 1)[s - 2]
    if s > 2: p.tube([(0, .06, 0), (0, .17, 0), (0, .19, 0)], .055 * k, .042 * k, 'ee7a22', 10); p.ball((0, .185, 0), (.044 * k, .018, .044 * k), 'c8601a', 10, 3)
    q = Plant(); fern(q, 7 + s * 2, .40 * k, ['5f9438', '6fa642', '528430'], .10, (.95, 1.45), 8); [p.add(P + UP * .15, N, C, I - I.min()) for P, N, C, I in zip(q.P, q.N, q.C, q.I)]
def bushcrop(p, s, h, cols, L=.12, W=.085, r=.27, n=150):
    k = (.55, .85, 1)[s - 2]; p.soil(); return p.shrub([((0, .12 + h * k * .45, 0), (r * k, h * k * .5, r * k))] + [((cos(b) * r * k * .5, .12 + h * k * .32, sin(b) * r * k * .5), (r * k * .6, h * k * .34, r * k * .6)) for b in (0, 2.1, 4.2)], int(n * (.5 + .5 * k)), L * (.6 + .4 * k), W * (.6 + .4 * k), cols)
def potato(p, s):
    if s == 1: return sprout(p, DEEP)
    skin = bushcrop(p, s, .52, DEEP + ['5a8038'])
    if s >= 3: [p.flower(q + o * .02, o, .036, 'eee6f4', 5, 'f0b020', .2, .8, OVAL, 2, .26) for q, o in spaced(skin, 9, .09, .2)]
    if s == 4: [p.ball(V(cos(b) * .33, .10, sin(b) * .33), (.062, .045, .050), tone('c89a5c'), 9, 5, .08) for b in (.5, 1.5, 2.9, 4.2, 5.4)]
def tomato(p, s):
    if s == 1: return sprout(p)
    p.soil(); k = (.6, .82, 1)[s - 2]; H = 1.25 * k; p.tube([(0, .05, 0), (.01, .1 + H, 0)], .014, .012, '9a7448', 5); t = p.stem((.02, .1, .02), 1, H, .03, .014, '6a8a3c', 4, 4)
    for i in range(int(34 * k)): f = .12 + .86 * i / (34 * k); a = i * 2.4; q = V(0, .1 + H * f, 0); L = .20 * (1.15 - f * .5); d = heading(a, .3); p.tube([q, q + d * L], .005, .003, '6a8a3c', 3); [p.leaf(q + d * L * u, heading(a + v, .15), .105, .062, pick(DEEP + G), .9, prof=OVAL, seg=2) for u, v in ((.5, 1.2), (.6, -1.2), (1, 0))]
    if s >= 3:
        for i in range(5): a = i * 2.4 + .5; q = V(cos(a) * .13, .30 + i * .15 * k, sin(a) * .13); [p.ball(q + V(rr(-.045, .045), -.045 * j, rr(-.045, .045)), .043, 'd83420' if s == 4 and (i + j) % 5 else 'b8b040' if s == 3 else 'e87a28', 10, 6, .02, .65, 1.1) for j in range(3)]
def strawberry(p, s):
    if s == 1: return sprout(p)
    p.soil(); k = (.6, .85, 1)[s - 2]
    for i in range(int(17 * k)):
        a = i * 2.4; e = .5 + .7 * i / 17; t = V(0, .13, 0) + heading(a, e) * .17 * k; p.tube([(0, .12, 0), t], .006, .005, '7a9a48', 3); c = pick(DEEP + G)
        for v in (-1, 0, 1): p.leaf(t, heading(a + v * .95, .25), .115 * k, .095 * k, c * rr(.92, 1.1), .8, prof=ROUND, seg=3, fold=.2)
    if s >= 3: [p.flower(V(cos(b) * .19, .27, sin(b) * .19), heading(b, 1.0), .040, 'f8f4ea', 5, 'f0c030', .15, 1.0, ROUND, 2, .3) for b in (.9, 3.0, 5.2)]
    if s == 4:
        for b in (0, 1.1, 2.2, 3.4, 4.4, 5.6): q = V(cos(b) * .31, .165, sin(b) * .31); p.ball(q, (.042, .050, .042), 'd42a28', 10, 6, .03, .7, 1.1); [p.leaf(q + UP * .044, heading(b + j * 1.26, .1), .034, .016, '6a9a3c', .6, seg=1, fold=0) for j in range(5)]
def pumpkin(p, s):
    if s == 1: return sprout(p)
    p.soil(); k = (.6, .85, 1)[s - 2]
    for i in range(3):
        a = i * tau / 3 + .4; pts = [heading(a + .5 * sin(t * 3)) * (.1 + t * .75 * k) + UP * (.14 * (1 - t) + .05 + .03 * sin(t * 9)) for t in np.linspace(0, 1, 9)]; p.tube(pts, .016, .008, '7a9444', 5)
        for j, q in enumerate(pts[1:]): b = a + (1.3 if j % 2 else -1.3); h = rr(.16, .30) * k; t = q + UP * h + heading(b) * .08; p.tube([q, t], .010, .008, '7f9a4c', 4); p.leaf(t - heading(b) * .07 * k, heading(b, .15), .30 * k, .30 * k, pick(DEEP + G), .7, prof=HEART, seg=4, fold=.12, wave=.03)
    if s >= 3:
        for a, r in ((1.4, .20), (3.6, .165), (5.6, .22)) if s == 4 else ((1.4, .10), (5.6, .12)):
            c = heading(a) * .52 * (1 if s == 4 else .8) + UP * (r * .70 + .02); col = 'e8801e' if s == 4 else 'a8a040'
            for i in range(9): b = i * tau / 9; p.ball(c + heading(b) * r * .50, (r * .52, r * .74, r * .52), tone(col, .05), 8, 7, 0, .62, 1.12)
            p.tube([c + UP * r * .55, c + UP * r * .95, c + UP * r * 1.15 + heading(a) * .03], .026, .016, '7a7a3c', 6)
def herb(p, s):
    if s == 1: return sprout(p, GREY)
    k = (.6, .85, 1)[s - 2]; p.soil()
    for i in range(int(16 * k) + 4):
        a = i * 2.4; q = at(.17, .12); t = p.stem(q, a, .38 * k * rr(.8, 1.1), .07, .007, '7a9458', 2)
        for j in range(7): f = .25 + j * .125; m = q + (t - q) * V(f * f, f, f * f); p.leaf(m, heading(j * 1.57 + a, .45), .075 * k, .034, pick(['7a9c60', '8cac70', '6a8c54']), .6, prof=OVAL, seg=2)
        if s == 4 and i % 2 == 0:
            for j in range(6): p.ball(t + UP * (.012 + .034 * j), (.022 - j * .002, .018, .022 - j * .002), pick(['8a62c8', 'a07adc']), 6, 3, .1, .75)
            p.tube([t, t + UP * .2], .004, .003, '7a9458', 3)
def wheat(p, s):
    k = (.32, .55, .9, 1)[s - 1]; p.soil(); cols = G if s < 3 else ['a8a84c', 'b8b050'] if s == 3 else ['d8b04c', 'e4c064', 'c89c3c']
    grass(p, 40 if s < 3 else 30, 1.1 * k, cols, .30, .026, (.2, .8), 3)
    if s > 2:
        for t, a in stand(p, 24, .34, 1.45 * k, .10, 'c0a04c' if s == 4 else 'a0a04c', .006, 3):
            for j in range(9): q = t + UP * .021 * j + heading(a) * .0012 * j * j; [p.leaf(q, heading(a + h * 1.57 + j * .5, .95), .066, .036, pick(cols), .15, prof=OVAL, seg=1, fold=.25, dark=.85) for h in (-1, 1)]
            p.leaf(t + UP * .18, heading(a, 1.35), .10, .006, cols[-1], .3, seg=1, fold=0)
# ------------------------------------------------------------------ planted beds
def carpet(p, inside, step, kinds, y=.10):
    """small plants set close, in drifts of one kind"""
    for x in np.arange(-1.2, 1.2, step):
        for z in np.arange(-1.2, 1.2, step):
            u, v = x + rr(-.3, .3) * step, z + rr(-.3, .3) * step; e = inside(u, v)
            if e < .0: continue
            kind, h, col = kinds[int((sin(u * 2.3 + 1) + cos(v * 2.9 + u) + 2) / 4 * len(kinds) * .999)]; q = V(u, y, v)
            for i in range(6): p.leaf(q, heading(i * 1.05 + u * 9, rr(.4, 1.1)), .19, .085, pick(DEEP + G), .9, seg=2)
            for i in range(4):
                a = rr(0, tau); t = p.stem(q, a, h * rr(.8, 1.15) * (.65 + .35 * min(1, e * 4)), .05, .005, '6a8a40', 1)
                if kind == 'spike': [p.ball(t - UP * .026 * j + at(.004), (.026, .020, .026), pick(col), 5, 3, .1, .75) for j in range(5)]
                elif kind == 'ball': p.ball(t, .046, pick(col), 7, 4, .12, .7)
                else: p.flower(t, heading(a, 1.2), .076, rnd.choice(col), 6, 'e8a824', .25, .62, OVAL, 1, .28, .3)
BED = [('spike', .34, ('7a62cc', '9a80e0')), ('star', .24, ('f6f0e2',)), ('star', .22, ('f2b23a', 'f0953a')), ('ball', .26, ('e0709c', 'f09cba')), ('star', .24, ('dc4a4a', 'e8705a'))]
def earth(p, f, y=.10, n=30, col='5c3c26'):
    P = [V(0, y * 1.35, 0)] + [V(*(lambda q: (q[0] * k, y * h, q[1] * k))(f(i * tau / n))) for k, h in ((.6, 1.25), (1, .5)) for i in range(n)]; I = [(0, 1 + (i + 1) % n, 1 + i) for i in range(n)] + [t for i in range(n) for t in ((1 + i, 1 + (i + 1) % n, 1 + n + (i + 1) % n), (1 + i, 1 + n + (i + 1) % n, 1 + n + i))]
    p.add(P, [UP] * len(P), [tone(col, .14) for _ in P], I); [p.ball(V(*(lambda q: (q[0] * k, y * 1.2, q[1] * k))(f(rr(0, tau)))), rr(.012, .028), tone(col, .2), 5, 3, .1) for k in np.linspace(.1, .9, 30)]
def flowerbed(p):
    f = lambda a: (1.04 * cos(a), .78 * sin(a)); earth(p, f); carpet(p, lambda x, z: 1 - (x / .92) ** 2 - (z / .66) ** 2, .185, BED)
    a = 0
    while a < tau - .08: w = rr(.075, .12); q = f(a); p.stone((q[0], w * .45, q[1]), (w, w * .78, w * rr(.8, 1))); a += w * 1.75 / hypot(1.04 * sin(a), .78 * cos(a))
def roundbed(p):
    f = lambda a: (.86 * cos(a), .86 * sin(a)); earth(p, f, .34); n = 15
    for row, y in ((0, .10), (.5, .28)):
        for i in range(n): a = (i + row) * tau / n; p.stone((cos(a) * .94, y, sin(a) * .94), (.115, .10, .115)); p.stone((cos(a + .2) * .95, y, sin(a + .2) * .95), (.115, .098, .11))
    carpet(p, lambda x, z: 1 - (x / .74) ** 2 - (z / .74) ** 2, .19, BED[1:] + BED[:1], .38)

BIG = dict(wheat=1.0, pumpkin=1.08, tomato=1.12, potato=1.15, herb=1.2)   # how much of its heap of earth a crop fills
SPECIES = {   # wild clumps
    'daisy': daisy, 'oxeye': lambda p: daisy(p, 'f2c234', '7a4a1c', .072, 11, .28, G, 5), 'aster': lambda p: daisy(p, '9a7ae0', 'f0c040', .054, 11, .24, DEEP, 8), 'yarrow': yarrow, 'cornflower': cornflower, 'poppy': poppy, 'poppy-orange': lambda p: poppy(p, 'ee7a24'),
    'marigold': marigold, 'tulip-red': tulip, 'tulip-yellow': lambda p: tulip(p, 'f2be30', 'e88a28'), 'tulip-pink': lambda p: tulip(p, 'ee88aa', 'f8dce4'), 'foxglove': lambda p: spikes(p, ('d070b0', 'e08cc4', 'c05aa4'), 3, .74, .052, 8, True), 'bluebell': bluebell, 'lavender': lavender, 'iris': iris, 'iris-gold': lambda p: iris(p, 'f0c23a', 'e8a428'),
    'thrift': thrift, 'heather': heather, 'clover': clover, 'clover-pink': lambda p: clover(p, 'd888b4'), 'fern': fern, 'fern-tall': lambda p: fern(p, 11, .78, G + ['7f9a3c'], .24, (.95, 1.3), 12), 'mushroom': mushroom, 'mushroom-red': lambda p: mushroom(p, 'c8321e', True), 'allium': allium, 'sea-holly': seaholly, 'poker': poker, 'sunflower': sunflower,
    'hosta': hosta, 'hosta-pale': lambda p: hosta(p, ('8aa468', '7c9a60'), 'e0e4b0', False), 'agave': agave, 'aloe': aloe, 'snowdrop': snowdrop, 'crocus': crocus, 'berrytwig': lambda p: berrytwig(p, snow=True),
    'grass': grassy, 'grass-gold': lambda p: grassy(p, STRAW, .52, 'e0c878', 32, 9), 'grass-dry': lambda p: grassy(p, STRAW + OLIVE, .34, 'c8b070', 22, 5), 'grass-beach': lambda p: grassy(p, ['a8ac70', '8f9c60', 'c4bd84'], .50, 'd8c890', 34, 6), 'grass-blue': lambda p: grassy(p, ['7a9aa0', '8aa8a8', '6a8a90'], .30, 'c0c098', 44, 5), 'pampas': pampas,
    # water
    'cattail': cattail, 'waterlily': lilypads, 'waterlily-white': lambda p: lilypads(p, 'f8f4ea', n=9), 'lotus': lambda p: lilypads(p, 'f0a0bc', True),
    # shrubs
    'rose-red': rose, 'rose-white': lambda p: rose(p, ('f6eee0', 'f8e4dc')), 'rose-yellow': lambda p: rose(p, ('f2c04a', 'f6d47a')), 'hydrangea-blue': hydrangea, 'hydrangea-pink': lambda p: hydrangea(p, ('e88aac', 'f0a8c0', 'd87ab4')), 'azalea': azalea, 'azalea-white': lambda p: azalea(p, ('f8f0ec', 'f4dce0')),
    'berry': berry, 'blackberry': lambda p: berry(p, ('3a2440', '5a2a48', 'a03040'), G), 'box': boxball, 'broom': broom, 'smokebush': smoke, 'barberry': barberry, 'sagebrush': sagebrush, 'rosemary': rosemary, 'oleander': oleander, 'delphinium': delphinium, 'holly-snow': holly, 'dogwood-snow': dogwood, 'spruce-snow': dwarfspruce, 'spruce-dwarf': lambda p: dwarfspruce(p, False),
}
SPECIES = {'flora-' + k: f for k, f in SPECIES.items()}
SPECIES.update({'hero-bush': mixed, 'mira-flower-bush': lambda p: rose(p, ('f0a0b4', 'f6c8cc', 'e8788e')), 'mira-lupins': lupinbed, 'garden-flower-bed': flowerbed, 'kit-flower-bed': roundbed})
SPECIES.update({f'garden-crop-{k}-{s}': (lambda k, f, s: lambda p: (f(p, s), p.grow(BIG.get(k, 1.35))))(k, f, s) for k, f in dict(cabbage=cabbage, lettuce=lettuce, carrot=carrot, potato=potato, tomato=tomato, strawberry=strawberry, pumpkin=pumpkin, herb=herb, wheat=wheat).items() for s in (1, 2, 3, 4)})
