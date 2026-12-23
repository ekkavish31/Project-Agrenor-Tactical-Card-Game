"""Clay that keeps its detail (sample 2, 23 Dec 2026, user: "does clay have to cost detail?"). clayify.py melts a whole model into one lump;
here every tile, beam, brick and pane stays its own piece and is rounded by itself: each sharp edge becomes a soft strip, each corner a
cap, normals run smoothly over both, pieces sit a little out of true. The atlas picture stays on (its relief gives the scraped grain).
  python3 tools/buildings/clay/claypieces.py <out dir> model …        trees: single thick leaves · needs scipy · CLAY_SRC = folder searched first, as in clayify.py
Writes <out>/<model>.clay.gz (pack.py). Cloth that waves in the wind (fx 'cloth' of the site.json next to the source) is not rounded and comes last.
A model with leaves (a tree) is written as <model>.glb.gz with packed attributes instead."""
import sys, os, json, gzip, struct
import numpy as np
from scipy import ndimage as nd
from scipy.sparse import coo_matrix
from scipy.spatial import cKDTree
from scipy.sparse.csgraph import connected_components
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from clayify import parts, sample, atlas, look, D
from pack import pack
unit = lambda a: a / (np.linalg.norm(a, axis=-1, keepdims=True) + 1e-12)
def groups(a, b, n): return connected_components(coo_matrix((np.ones(len(a), np.int8), (a, b)), (n, n)), False)[1]
def total(i, x, n): return np.stack([np.bincount(i, x[:, k], n) for k in range(x.shape[1])], 1)

def weld(t, uv, c):
    _, first, i = np.unique(np.round(t.reshape(-1, 3) * 2500).astype(np.int64), axis=0, return_index=True, return_inverse=True)
    V = t.reshape(-1, 3)[first]; F = i.reshape(-1, 3); ok = np.linalg.norm(np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]), axis=1) > 1e-7
    return V, F[ok], uv[ok], c[ok]

def halve(V, F, uv, c, longest):
    """long edges get a middle point, so that a beam or a wall can bend"""
    a = F; b = np.roll(F, -1, 1); key = np.minimum(a, b).astype(np.int64) * len(V) + np.maximum(a, b); hot = np.linalg.norm(V[a] - V[b], axis=2) > longest
    if not hot.any(): return V, F, uv, c, False
    u = np.unique(key[hot]); at = np.searchsorted(u, key).clip(0, len(u) - 1); cut = u[at] == key; mid = len(V) + at; V = np.r_[V, (V[u // len(V)] + V[u % len(V)]) / 2]
    val = np.concatenate([uv, c], 2); mv = (val + np.roll(val, -1, 1)) / 2; n = cut.sum(1); of = [F[n == 0]]; ov = [val[n == 0]]
    def put(w, *q): of.append(np.stack([x[0][w] for x in q], 1)); ov.append(np.stack([x[1][w] for x in q], 1))
    for s in range(3):
        r = lambda x: np.roll(x, -s, 1); f, m, k, d, e = r(F), r(mid), r(cut), r(val), r(mv); A, B, D = [(f[:, i], d[:, i]) for i in range(3)]; P, Q, R = [(m[:, i], e[:, i]) for i in range(3)]
        w = (n == 1) & k[:, 0]; put(w, A, P, D); put(w, P, B, D)
        w = (n == 2) & ~k[:, 2]; put(w, P, B, Q); put(w, A, P, Q); put(w, A, Q, D)
        if s == 0: w = n == 3; put(w, A, P, R); put(w, P, B, Q); put(w, R, Q, D); put(w, P, Q, R)
    F = np.concatenate(of); val = np.concatenate(ov); return V, F, val[..., :2], val[..., 2:], True

def pieces(t, uv, c, R, small, rng):
    V, F, uv, c = weld(t, uv, c)
    for _ in range(4):
        V, F, uv, c, more = halve(V, F, uv, c, .85)
        if not more: break
    n = len(F); fid = np.arange(n); comp = groups(np.r_[F[:, 0], F[:, 1]], np.r_[F[:, 1], F[:, 2]], len(V)); nc = comp.max() + 1
    lo = np.full((nc, 3), 9e9); hi = -lo; np.minimum.at(lo, comp, V); np.maximum.at(hi, comp, V); size = (hi - lo).max(1); mid = (lo + hi) / 2
    # each piece laid by hand: a touch turned, moved, never twice the same
    a = rng.normal(0, .011, (nc, 3)) * (size < 1.3)[:, None]; mv = rng.normal(0, .0035, (nc, 3)) * (size < 1.3)[:, None]; q = V - mid[comp]; V = V + np.cross(a[comp], q) + mv[comp]
    x = V[F]; cr = np.cross(x[:, 1] - x[:, 0], x[:, 2] - x[:, 0]); area = np.linalg.norm(cr, axis=1); fn = unit(cr)
    # half edges h = 3*face + k, from corner k to k+1, and their partners
    s = F.reshape(-1); e = np.roll(F, -1, 1).reshape(-1); hf = np.repeat(fid, 3); nxt = np.arange(3 * n) // 3 * 3 + (np.arange(3 * n) + 1) % 3; key = s.astype(np.int64) * len(V) + e; back = e.astype(np.int64) * len(V) + s
    o = np.argsort(key, kind='stable'); k = key[o]; single = np.r_[True, k[1:] != k[:-1]] & np.r_[k[1:] != k[:-1], True]; p = np.searchsorted(k, back).clip(0, len(k) - 1); good = (k[p] == back) & single[p]; twin = np.where(good, o[p], -1); twin[(twin >= 0) & (twin[twin] != np.arange(3 * n))] = -1
    has = twin >= 0; sharp = has & ((fn[hf] * fn[hf[twin]]).sum(1) < np.cos(np.radians(38))) & (size[comp[s]] > small); soft = np.flatnonzero(has & ~sharp)
    fan = groups(np.r_[soft, nxt[soft]], np.r_[nxt[twin[soft]], twin[soft]], 3 * n); nf = fan.max() + 1; fv = np.zeros(nf, int); fv[fan] = s
    d = V[e] - V[s]; L = np.linalg.norm(d, axis=1); inw = np.cross(fn[hf], unit(d)); room = np.full(nf, 9.); np.minimum.at(room, fan, L); np.minimum.at(room, fan[nxt], L)
    h = np.flatnonzero(sharp); S = total(np.r_[fan[h], fan[nxt[h]]], np.r_[inw[h], inw[h]], nf); m = np.bincount(np.r_[fan[h], fan[nxt[h]]], minlength=nf); r = np.minimum(R, .30 * room); r[r < R * .30] = 0   # rounding under a pixel of the town camera costs triangles and shows nothing
    q2 = (S ** 2).sum(1); off = S * (r * np.where(m > 1, 2 / q2.clip(.7), 1))[:, None]; pos = V[fv] + off
    N = unit(total(fan, np.repeat(cr, 3, 0), nf)); whole = unit(total(fv, N, len(V))); N = unit(N + .22 * whole[fv])
    # the picture runs on over the rounded edge
    e1, e2 = x[:, 1] - x[:, 0], x[:, 2] - x[:, 0]; g11, g12, g22 = (e1 * e1).sum(1), (e1 * e2).sum(1), (e2 * e2).sum(1); det = np.maximum(g11 * g22 - g12 ** 2, 1e-14); cell = np.floor(uv.mean(1) * [4, 2])
    def paint(f, P):
        w = P - x[f, 0]; a1, a2 = (w * e1[f]).sum(1), (w * e2[f]).sum(1); u, v = (a1 * g22[f] - a2 * g12[f]) / det[f], (a2 * g11[f] - a1 * g12[f]) / det[f]
        u, v = u.clip(-.5, 1.5), v.clip(-.5, 1.5); T = uv[f, 0] + u[:, None] * (uv[f, 1] - uv[f, 0]) + v[:, None] * (uv[f, 2] - uv[f, 0]); lo = cell[f] / [4, 2]; return T.clip(lo + .001, lo + [.249, .499])
    out = [(fan, hf, c.reshape(-1, 3))]                                                           # corner lists, three in a row = one triangle: fan · face whose picture it wears · colour
    h = h[h < twin[h]]; t2 = twin[h]; A0, A1, B0, B1 = fan[h], fan[nxt[h]], fan[nxt[t2]], fan[t2]; f = hf[h]; convex = ((fn[f] * (V[F[hf[t2]]].mean(1) - V[s[h]])).sum(1) < 0); edge = c[f].mean(1) * np.where(convex, 1.09, .90)[:, None]   # dry-brushed ridges, darker grooves
    for tri in ((A1, A0, B0), (A1, B0, B1)): out.append((np.stack(tri, 1).ravel(), np.repeat(f, 3), np.repeat(edge, 3, 0)))
    ca = np.r_[B0, A1]; cb = np.r_[A0, B1]; cf = np.r_[f, f]; cc = np.r_[edge, edge]; vv = fv[ca]; o = np.argsort(vv, kind='stable'); ca, cb, cf, cc, vv = ca[o], cb[o], cf[o], cc[o], vv[o]; u, st, ct = np.unique(vv, return_index=True, return_counts=True)
    i = st[ct == 3]; j = np.where(ca[i + 1] == cb[i], i + 1, i + 2); ok = ca[j] == cb[i]; i, j = i[ok], j[ok]; out.append((np.stack([ca[i], cb[i], cb[j]], 1).ravel(), np.repeat(cf[i], 3), np.repeat(cc[i], 3, 0)))
    big = np.repeat(ct > 3, ct); w = np.flatnonzero(big); vs, inv = np.unique(vv[w], return_inverse=True)
    if len(w):
        k = np.bincount(inv); ce = np.stack([np.bincount(inv, pos[ca[w], a]) / k for a in range(3)], 1); out.append((np.stack([nf + inv, ca[w], cb[w]], 1).ravel(), np.repeat(cf[w], 3), np.repeat(cc[w], 3, 0))); pos = np.r_[pos, ce]; N = np.r_[N, whole[vs]]; fv = np.r_[fv, vs]
    fi, fc, co = [np.concatenate(z) for z in zip(*out)]; tone = 1 + rng.normal(0, .055, (nc, 1)) + rng.normal(0, .018, (nc, 3)); co = co * tone[comp[fv[fi]]]
    x = pos[fi].reshape(-1, 3, 3); ok = np.repeat(np.linalg.norm(np.cross(x[:, 1] - x[:, 0], x[:, 2] - x[:, 0]), axis=1) > 2e-7, 3); fi, fc, co = fi[ok], fc[ok], co[ok]
    return pos[fi], N[fi], paint(fc, pos[fi]), co

def smooth(P, n):
    _, i = np.unique(np.round(P * 1000).astype(np.int64), axis=0, return_inverse=True); i = i.ravel(); return P, unit(total(i, n, i.max() + 1))[i]

def shade(P, N, T, step=.05):
    """soft dark where pieces meet, from a coarse block model of the whole"""
    lo = T.min(0) - .5; dim = np.ceil((T.max(0) + .5 - lo) / step).astype(int) + 1; free = np.ones(dim, bool); free[tuple(((T - lo) / step).round().astype(int).T)] = False
    lab, _ = nd.label(free); solid = (lab != lab[0, 0, 0]).astype(np.float32); out = np.ones(len(P))
    for m, k in ((.08, .62), (.26, .55)):
        b = nd.gaussian_filter(solid, m / step, truncate=2.5); o = nd.map_coordinates(b, ((P + N * m * .95 - lo) / step).T, order=1); out *= 1 - k * np.clip((o - .20) * 1.7, 0, 1)
    return out

BARK = (4 / 7, 6 / 7)   # the rows of the foliage picture that hold trunks

def leaves(t, uv, c, rng, up):
    """leaf cards → single thick leaves pressed on like scales, over a darker core; up: tips point up (cypress), else they hang"""
    pic, alpha = atlas('foliage', 16); p, u, c = sample(t, uv, c, .05, rng); k = look(alpha, u) > .45; p = p[k]; col = look(pic, u[k]) * c[k]; col = (col * .5 + col.mean(0) * .5) * 2.0
    g = .12; lo = p.min(0) - 1.2; dim = np.ceil((np.ptp(p, 0) + 2.4) / g).astype(int); full = np.zeros(dim, np.float32); np.add.at(full, tuple(((p - lo) / g).astype(int).T), 1); full = nd.gaussian_filter((full > 0).astype(np.float32), .30 / g); grad = np.stack(np.gradient(full), 0)
    at = lambda q: np.stack([nd.map_coordinates(f, ((q - lo) / g).T, order=1) for f in grad], 1); out = []
    for cell, size, dark, sink in ((.50, .84, .55, .16), (.23 if up else .34, .38 if up else .60, 1, 0)):
        key = np.floor(p / cell).astype(int); _, i, n = np.unique(key, axis=0, return_inverse=True, return_counts=True); i = i.ravel(); mean = lambda x: np.stack([np.bincount(i, x[:, a]) / n for a in range(3)], 1); q, qc = mean(p), mean(col)
        d = nd.map_coordinates(full, ((q - lo) / g).T, order=1); nrm = -at(q); keep = (n > 2) & (np.linalg.norm(nrm, axis=1) > np.percentile(np.linalg.norm(nrm, axis=1), 25) * (d > .3)); q, qc, nrm = q[keep], qc[keep], unit(nrm[keep]); m = len(q)
        q = q + rng.normal(0, cell * .16, q.shape) - nrm * sink; nrm = unit(nrm + rng.normal(0, .20, nrm.shape)); tip = np.array([0, 1., 0]) if up else np.array([0, -1., 0]); tip = np.where(np.abs(nrm[:, 1:2]) > .9, unit(rng.normal(size=(m, 3))), tip); tip = unit(tip + rng.normal(0, .42 if not up else .22, (m, 3))); tip = unit(tip - nrm * (tip * nrm).sum(1, keepdims=True)); side = np.cross(nrm, tip); z = size * rng.uniform(.80, 1.22, (m, 1, 1))
        # outline: stem, shoulders, belly, tip · one ridge point above, one below
        a = np.array([-.46, -.24, .14, .58, .14, -.24, -.02, 0]); b = np.array([0, .25, .30, 0, -.30, -.25, 0, 0]); h = np.array([-.04, -.01, -.02, -.10, -.02, -.01, .15, -.14]); L = np.stack([a, b, h], 1)
        P = q[:, None] + z * (a[None, :, None] * tip[:, None] + b[None, :, None] * side[:, None] + h[None, :, None] * nrm[:, None]); rim = unit(np.c_[a * .9, b * 1.5, np.full(8, .62)]); rim[6] = [0, 0, 1]; rim[7] = [0, 0, -1]
        N = unit(rim[None, :, :1] * tip[:, None] + rim[None, :, 1:2] * side[:, None] + rim[None, :, 2:] * nrm[:, None]); ring = np.arange(6); nx = (ring + 1) % 6; f = np.r_[np.c_[np.full(6, 6), nx, ring], np.c_[np.full(6, 7), ring, nx]].ravel()
        hue = qc * rng.uniform(.80, 1.20, (m, 1)) * dark * rng.normal(1, .04, (m, 3)); lit = np.array([.80, .95, 1, 1.12, 1, .95, 1.10, .6]); C = hue[:, None] * lit[None, :, None]; out.append((P[:, f].reshape(-1, 3), N[:, f].reshape(-1, 3), C[:, f].reshape(-1, 3)))
    x = out[0][0][:3]; flip = (np.cross(x[1] - x[0], x[2] - x[0]) * out[0][1][0]).sum() < 0
    P, N, C = [np.concatenate(w) for w in zip(*out)]
    if flip: P, N, C = [w.reshape(-1, 3, 3)[:, ::-1].reshape(-1, 3) for w in (P, N, C)]
    return P, N, np.zeros((len(P), 2)), C

def seen(P, rng, px=.016, slack=.035):
    """which triangles can ever be seen from outside and above: 16 sides, three heights of eye (town camera, sun and more); the rest is buried in walls"""
    t = P.reshape(-1, 3, 3); a = np.linalg.norm(np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]), axis=1) / 2; m = np.ceil(a / px ** 2 * 1.5).astype(int) + 2; i = np.repeat(np.arange(len(t)), m); r = rng.random((len(i), 2)); f = r.sum(1) > 1; r[f] = 1 - r[f]; r = r * .96 + .013
    q = (t[i, 0] + r[:, :1] * (t[i, 1] - t[i, 0]) + r[:, 1:] * (t[i, 2] - t[i, 0])).astype(np.float32); ok = np.zeros(len(t), bool)
    for el in np.radians((14, 38, 68)):
        for yaw in np.arange(16) * np.pi / 8:
            d = np.array([np.cos(el) * np.cos(yaw), np.sin(el), np.cos(el) * np.sin(yaw)], np.float32); u = np.array([-np.sin(yaw), 0, np.cos(yaw)], np.float32); v = np.cross(d, u); x, y = ((q @ u) / px).astype(np.int64), ((q @ v) / px).astype(np.int64); x -= x.min(); y -= y.min(); k = x * (y.max() + 1) + y; z = q @ d
            top = np.full(k.max() + 1, -9e9, np.float32); np.maximum.at(top, k, z); ok[i[z > top[k] - slack]] = True
    return ok

def site_fx(name):
    p = os.path.join(os.environ.get('CLAY_SRC') or D, name + '.site.json'); p = p if os.path.exists(p) else D + name + '.site.json'
    return json.load(open(p)).get('fx', []) if os.path.exists(p) else []

def run(name, out):
    rng = np.random.default_rng(11); got = []; pts = []; leafy = []; src = 0; trunk = False
    waves = [o['faces'] for o in site_fx(name) if o['type'] == 'cloth' and o.get('faces')]; flags = []
    for t, uv, c, m in parts(name):
        src += len(t)
        if waves and 'foliage' not in m:   # face numbers count in the model's one mesh
            for a, b in waves:
                q = t[a:b]; flags.append((q.reshape(-1, 3), np.repeat(unit(np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0])), 3, 0), uv[a:b].reshape(-1, 2), c[a:b].reshape(-1, 3)))
            k = np.ones(len(t), bool)
            for a, b in waves: k[a:b] = False
            t, uv, c = t[k], uv[k], c[k]
        if 'foliage' in m:
            wood = (uv.mean(1)[:, 1] > BARK[0]) & (uv.mean(1)[:, 1] < BARK[1]); trunk = trunk or wood.any()
            if (~wood).any(): got.append(leaves(t[~wood], uv[~wood], c[~wood], rng, 'cypress' in name)); leafy.append(np.ones(len(got[-1][0]) // 3, bool)); pts.append(sample(t[~wood], uv[~wood], c[~wood], .05, rng)[0])
            if wood.any():   # trunks are drawn from both sides: keep the outer one
                w = np.flatnonzero(wood); q = t[w].mean(1); near = cKDTree(q).query(q, k=min(60, len(q)))[1]; wood[w[(np.cross(t[w][:, 1] - t[w][:, 0], t[w][:, 2] - t[w][:, 0]) * (q - q[near].mean(1))).sum(1) <= 0]] = False
                n = unit(np.repeat(np.cross(t[wood][:, 1] - t[wood][:, 0], t[wood][:, 2] - t[wood][:, 0]), 3, 0)); got.append((*smooth(t[wood].reshape(-1, 3), n), uv[wood].reshape(-1, 2), c[wood].reshape(-1, 3))); leafy.append(np.zeros(wood.sum(), bool))
            continue
        span = np.ptp(t.reshape(-1, 3), 0).max(); got.append(pieces(t, uv, c, .044 if span > 4 else .020, .15 if span > 4 else .03, rng)); pts.append(sample(t, uv, c, .03, rng)[0]); leafy.append(np.zeros(len(got[-1][0]) // 3, bool))
    P, N, U, C = [np.concatenate(z) for z in zip(*got)]
    if np.ptp(P, 0).max() > 4 and not np.concatenate(leafy).any():   # walls and beams bend a little, neighbours together
        g = nd.gaussian_filter(rng.normal(size=(40, 40, 40, 3)), (1, 1, 1, 0)); g /= g.std(); P = P + np.stack([nd.map_coordinates(g[..., a], ((P - P.min(0)) / .55 + 1).T, order=1, mode='nearest') for a in range(3)], 1) * .009
    ok = np.repeat(seen(P, rng, *((.024, .045) if np.ptp(P, 0).max() > 13 else ())), 3) if not np.concatenate(leafy).any() else np.ones(len(P), bool); full = np.concatenate(pts); leafy = [np.concatenate(leafy)[ok[::3]]]; P, N, U, C = P[ok], N[ok], U[ok], C[ok]
    C = C * shade(P, N, full)[:, None] ** np.array([.85, 1, 1.1])
    if not leafy[0].any():
        cloth = []; n = len(P) // 3
        for w in flags: cloth.append((n, n + len(w[0]) // 3)); n = cloth[-1][1]
        P, N, U, C = [np.concatenate(z) for z in zip((P, N, U, C), *flags)]; z = pack(P, N, U, C, np.arange(len(P)).reshape(-1, 3), cloth)
        open(os.path.join(out, name + '.clay.gz'), 'wb').write(z); print(f'{name}: {src} -> {len(P) // 3} triangles, {len(z) // 1024} KB', flush=True); return
    lo, hi = P.min(0), P.max(0); sc = max((hi - lo).max() / 65535, .0008)   # under a millimetre is noise: rounder numbers pack far better
    rec = np.zeros(len(P), np.dtype([('p', '<u2', 4), ('n', 'i1', 4), ('u', '<u2', 2), ('c', 'u1', 4)])); rec['p'][:, :3] = ((P - lo) / sc).round(); rec['n'][:, :3] = ((N * 21).round() * 6); rec['u'] = ((U * 4096).round() * 15.99); rec['c'][:, :3] = ((C.clip(0, 1) * 85).round() * 3); rec['c'][:, 3] = 255
    v, i = np.unique(rec.view('V20').ravel(), return_inverse=True); f = i.reshape(-1, 3); w = np.argsort(np.concatenate(leafy), kind='stable'); f = f[w]; leaf = np.concatenate(leafy)[w]; ok = (f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2]); f = f[ok]; hard = int((~leaf[ok]).sum())   # leaves last
    order = np.full(len(v), -1); q, first = np.unique(f.ravel(), return_index=True); order[q[np.argsort(first)]] = np.arange(len(q)); f = order[f].astype('<u4'); v = v[q[np.argsort(first)]]; v = v.view(rec.dtype); p = v['p'][:, :3]
    n = len(v); B = b''.join(v[a].tobytes() for a in 'pnuc') + f.tobytes(); acc = lambda b, ct, ty, **k: dict(bufferView=b, componentType=ct, count=n, type=ty, **k)
    J = dict(asset=dict(version='2.0', generator='agrenor claypieces'), extensionsUsed=['KHR_mesh_quantization'], extensionsRequired=['KHR_mesh_quantization'], scene=0, scenes=[dict(nodes=[0])], nodes=[dict(mesh=0, name=name, translation=lo.tolist(), scale=[sc] * 3)],
             meshes=[dict(primitives=[dict(attributes=dict(POSITION=0, NORMAL=1, TEXCOORD_0=2, COLOR_0=3), indices=4 + k, material=k) for k, q in enumerate((hard, len(f) - hard)) if q])], materials=[dict(name='clay-bark' if trunk else 'clay-pieces'), dict(name='clay-leaves')], buffers=[dict(byteLength=len(B))],
             bufferViews=[*(dict(buffer=0, byteOffset=n * o, byteLength=n * w, byteStride=w, target=34962) for o, w in ((0, 8), (8, 4), (12, 4), (16, 4))), dict(buffer=0, byteOffset=n * 20, byteLength=f.nbytes, target=34963)],
             accessors=[acc(0, 5123, 'VEC3', min=p.min(0).tolist(), max=p.max(0).tolist()), acc(1, 5120, 'VEC3', normalized=True), acc(2, 5123, 'VEC2', normalized=True), acc(3, 5121, 'VEC4', normalized=True), dict(bufferView=4, componentType=5125, count=max(hard, 1) * 3, type='SCALAR'), dict(bufferView=4, byteOffset=hard * 12 if hard < len(f) else 0, componentType=5125, count=max(len(f) - hard, 1) * 3, type='SCALAR')])
    j = json.dumps(J).encode(); j += b' ' * (-len(j) % 4); d = struct.pack('<4sII', b'glTF', 2, 28 + len(j) + len(B)) + struct.pack('<I4s', len(j), b'JSON') + j + struct.pack('<I4s', len(B), b'BIN\0') + B
    z = gzip.compress(d, 9, mtime=0); open(os.path.join(out, name + '.glb.gz'), 'wb').write(z); print(f'{name}: {src} -> {len(f)} triangles, {len(z) // 1024} KB', flush=True)

if __name__ == '__main__':
    os.makedirs(sys.argv[1], exist_ok=True)
    for a in sys.argv[2:]: run(a, sys.argv[1])
