"""Re-sculpt a finished R18 model as one piece of modelling clay (sample, 23 Dec 2026, user: "can it be more like clay?").
The model's surface is grown by a few centimetres, the hollow inside is closed, the result is smoothed and cut out again as a new skin:
every edge comes out round, tiles and beams get thick, parts melt into each other the way pressed clay does. Colour is flat paint per
part (the atlas picture is averaged away), soft shade sits in the creases. Leaf cards become small pressed pellets.
  python3 tools/buildings/clay/clayify.py <out dir> model[:voxel_m[:max_triangles]] …      needs scipy, scikit-image, fast-simplification
Writes <out>/<model>.glb with materials "clay" and "clay-glow" (window panes), vertex colours, no textures."""
import sys, os, json, gzip, struct
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes
import fast_simplification as fs
ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..')); D = ROOT + '/assets/village-town/3d-r18/'
T = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; N = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
lin = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)

def atlas(name, cell):
    """the picture averaged over cell px: the colour of the part without its painted grain"""
    a = lin(np.asarray(Image.open(D + 'r18-atlas/%s.webp' % name).convert('RGBA'), np.float32) / 255); h, w = a.shape[:2]
    al = a[..., 3:] if name == 'foliage' else np.ones_like(a[..., 3:]); s = lambda x: x[:h // cell * cell, :w // cell * cell].reshape(h // cell, cell, w // cell, cell, -1).mean((1, 3))
    return s(a[..., :3] * al) / np.maximum(s(al), .02), s(al)[..., 0]
def look(t, uv): h, w = t.shape[:2]; return t[np.clip((uv[:, 1] % 1 * h).astype(int), 0, h - 1), np.clip((uv[:, 0] % 1 * w).astype(int), 0, w - 1)]

def parts(name):
    """[(triangles n,3,3 · uv n,3,2 · colour n,3,3 · material name)] in metres"""
    p = os.path.join(os.environ.get('CLAY_SRC') or D, name + '.glb.gz')
    if not os.path.exists(p): p = D + name + '.glb.gz'
    d = gzip.decompress(open(p, 'rb').read()); n = struct.unpack('<I', d[12:16])[0]; J = json.loads(d[20:20 + n]); B = d[28 + n:]
    def acc(i):
        a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; t = np.dtype(T[a['componentType']]); k = N[a['type']]; st = v.get('byteStride') or t.itemsize * k
        raw = np.frombuffer(B, np.uint8, count=st * (a['count'] - 1) + t.itemsize * k, offset=v.get('byteOffset', 0) + a.get('byteOffset', 0))
        x = np.lib.stride_tricks.as_strided(raw, (a['count'], t.itemsize * k), (st, 1)).copy().view(t).reshape(a['count'], k); return x / np.iinfo(t).max if a.get('normalized') else x
    out = []
    def walk(i, M):
        q = J['nodes'][i]
        if 'matrix' in q: L = np.array(q['matrix'], float).reshape(4, 4).T
        else:
            x, y, z, w = q.get('rotation', [0, 0, 0, 1]); L = np.eye(4)
            L[:3, :3] = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]]) * np.array(q.get('scale', [1, 1, 1])); L[:3, 3] = q.get('translation', [0, 0, 0])
        M = M @ L
        if 'mesh' in q:
            for p in J['meshes'][q['mesh']]['primitives']:
                A = p['attributes']; v = acc(A['POSITION']).astype(float) @ M[:3, :3].T + M[:3, 3]; f = acc(p['indices']).reshape(-1, 3).astype(int) if 'indices' in p else np.arange(len(v)).reshape(-1, 3)
                uv = acc(A['TEXCOORD_0']).astype(float) if 'TEXCOORD_0' in A else np.zeros((len(v), 2)); m = J['materials'][p['material']]; X = m.get('pbrMetallicRoughness', {}).get('baseColorTexture', {}).get('extensions', {}).get('KHR_texture_transform')
                if X: uv = uv * X.get('scale', [1, 1]) + X.get('offset', [0, 0])
                c = acc(A['COLOR_0'])[:, :3].astype(float) if 'COLOR_0' in A else np.ones((len(v), 3)); c = c * np.array(m.get('pbrMetallicRoughness', {}).get('baseColorFactor', [1, 1, 1, 1])[:3]); out.append((v[f], uv[f], c[f], m.get('name', '')))
        for c in q.get('children', []): walk(c, M)
    for r in J['scenes'][J.get('scene', 0)]['nodes']: walk(r, np.eye(4))
    return out

def sample(t, uv, c, step, rng):
    a = np.linalg.norm(np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]), axis=1) / 2; m = np.ceil(a / step ** 2 * 1.6).astype(int).clip(1, 200000); i = np.repeat(np.arange(len(t)), m); r = rng.random((len(i), 2)); s = r.sum(1) > 1; r[s] = 1 - r[s]
    w = np.c_[1 - r.sum(1), r][:, :, None]; return (t[i] * w).sum(1), (uv[i] * w).sum(1), (c[i] * w).sum(1)

def clay(name, h, tris):
    rng = np.random.default_rng(7); paint, _ = atlas('paint', 64); leaf, alpha = atlas('foliage', 16); glow, _ = atlas('glow', 16); P = []; C = []; G = []; LP = []; LC = []
    for t, uv, c, m in parts(name):
        green = 'foliage' in m; p, u, c = sample(t, uv, c, h * (1.2 if green else .75), rng)
        if green: k = look(alpha, u) > .45; LP.append(p[k]); LC.append((look(leaf, u) * c * 1.2)[k])
        else:
            col = look(paint, u) * c; part = np.floor(u[:, 0] * 4) + 4 * np.floor(u[:, 1] * 2); roof = (part == 1) & (col[:, 0] - col[:, 1] > .02); col[roof] *= [.80, .87, .90]
            P.append(p); C.append(col); G.append(look(glow, u).max(1) > .12)
    P = np.concatenate(P) if P else np.zeros((0, 3)); C = np.concatenate(C) if C else np.zeros((0, 3)); G = np.concatenate(G) if G else np.zeros(0, bool)
    if LP:   # leaves → pellets: one per cell of the crown's outside, flattened a little, each its own green
        q = np.concatenate(LP); c = np.concatenate(LC); big = np.ptp(q[:, 0]) > 2.2; cell = .30 if big else .085; rad = cell * (.60 if big else .62)
        key = np.floor(q / cell).astype(int); _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); n = np.bincount(inv); keep = np.flatnonzero(n >= (4 if big else 2))
        mid = np.stack([np.bincount(inv, q[:, a]) / n for a in range(3)], 1)[keep]; col = np.stack([np.bincount(inv, c[:, a]) / n for a in range(3)], 1)[keep]
        if big: col = (col * .4 + col.mean(0) * .6) * 1.75
        mid += rng.normal(0, cell * .16, mid.shape); r = rad * rng.uniform(.82, 1.25, len(mid)); col *= rng.uniform(.80, 1.18, len(mid))[:, None]
        k = max(40, int(4 * np.pi * (rad / h) ** 2 * 2.2)); g = np.arange(k) + .5; ph = np.arccos(1 - 2 * g / k); th = np.pi * (1 + 5 ** .5) * g; S = np.c_[np.cos(th) * np.sin(ph), np.cos(ph) * .8, np.sin(th) * np.sin(ph)]
        P = np.concatenate([P, (mid[:, None] + S[None] * r[:, None, None]).reshape(-1, 3)]); C = np.concatenate([C, np.repeat(col, k, 0)]); G = np.concatenate([G, np.zeros(k * len(mid), bool)])
    r = h * 1.55; lo = P.min(0) - 5 * h; dim = np.ceil((P.max(0) + 5 * h - lo) / h).astype(int) + 1
    V = np.ones(dim, bool); V[tuple(((P - lo) / h).round().astype(int).T)] = False
    F = nd.distance_transform_edt(V).astype(np.float32) * h; del V
    lab, _ = nd.label(F > r); F[(lab != lab[0, 0, 0]) & (F > r)] = 0; inside = F <= r; del lab      # hollow rooms are solid clay
    F = np.where(inside, F.clip(0, r), F); F = nd.gaussian_filter(F, 1.15)
    co = np.maximum(2, np.ceil(np.array(dim) * h / .28).astype(int) + 2); ns = nd.gaussian_filter(rng.normal(size=co), .7); ns /= ns.std()                                  # pressed by hand: nothing is quite flat
    band = np.abs(F - r) < 3 * h; w = np.argwhere(band); F[band] += (nd.map_coordinates(ns, (w * h / .28).T, order=1, mode='nearest') * min(.011, h * .42)).astype(np.float32); del band, w
    v, f, _, _ = marching_cubes(F, r)
    for agg in (4, 7, 7, 9):
        if len(f) > tris * 1.08: v, f = fs.simplify(v.astype(np.float32), f.astype(np.int32), 1 - tris / len(f), agg=agg)
    v = v.astype(float); nrm = np.zeros_like(v); fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
    for a in range(3): np.add.at(nrm, f[:, a], fn)
    nrm /= np.linalg.norm(nrm, axis=1, keepdims=True) + 1e-9
    g = np.stack([nd.map_coordinates(F, (v + nrm * 1.5).T, order=1)]).ravel() - nd.map_coordinates(F, v.T, order=1)
    if np.median(g) < 0: f = f[:, ::-1]; nrm = -nrm
    tree = cKDTree(P)
    def tint(v):
        d, i = tree.query(v * h + lo, k=14, workers=2); wt = np.exp(-((d - d[:, :1]) / (h * .8)) ** 2); wt /= wt.sum(1, keepdims=True); return (C[i] * wt[..., None]).sum(1) * 1.12, (G[i] * wt).sum(1) > .28
    col, lit = tint(v)
    for _ in range(3):   # smaller triangles where two colours meet, so a stripe keeps a clean edge
        v, nrm, f, new = split(v, nrm, f, col); 
        if not new: break
        c2, l2 = tint(v[-new:]); col = np.r_[col, c2]; lit = np.r_[lit, l2]
    shade = np.ones(len(v)); sm = inside.astype(np.float32); del F
    for m, k in ((.07, .75), (.26, .60)):   # soft shade where clay meets clay
        s = m / h; b = nd.gaussian_filter(sm, s, truncate=2.5); o = nd.map_coordinates(b, (v + nrm * s * .9).T, order=1); shade *= 1 - k * np.clip((o - .14) * 1.7, 0, 1) * (.62 if LP and len(LP[0]) and np.ptp(P[:, 0]) > 1.6 and np.ptp(P[:, 0]) < 9 else 1); del b
    W = v * h + lo
    col *= shade[:, None] ** np.array([.85, 1, 1.1]); write(name, W, nrm, col, f, lit); print(name, dim, len(f), 'triangles', flush=True)

def split(v, n, f, c, far=.10, least=1.3):
    e = np.sort(np.stack([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]], 1), 2); g = np.sqrt(c.clip(0)); hot = (np.abs(g[e[..., 0]] - g[e[..., 1]]).max(2) > far) & (np.linalg.norm(v[e[..., 0]] - v[e[..., 1]], axis=2) > least)
    if not hot.any(): return v, n, f, 0
    key = e[..., 0].astype(np.int64) * len(v) + e[..., 1]; u = np.unique(key[hot]); a, b = u // len(v), u % len(v); base = len(v); pos = np.searchsorted(u, key).clip(0, len(u) - 1); cut = u[pos] == key; mid = np.where(cut, base + pos, -1)
    v = np.r_[v, (v[a] + v[b]) / 2]; m = n[a] + n[b]; n = np.r_[n, m / (np.linalg.norm(m, axis=1, keepdims=True) + 1e-9)]; k = cut.sum(1); out = [f[k == 0]]
    for s in range(3):
        F, M, K = np.roll(f, -s, 1), np.roll(mid, -s, 1), np.roll(cut, -s, 1); A, B, D = F.T; p, q, r = M.T
        w = (k == 1) & K[:, 0]; out += [np.c_[A, p, D][w], np.c_[p, B, D][w]]
        w = (k == 2) & ~K[:, 2]; out += [np.c_[p, B, q][w], np.c_[A, p, q][w], np.c_[A, q, D][w]]
    w = k == 3; A, B, D = f.T; p, q, r = mid.T; out += [np.c_[A, p, r][w], np.c_[p, B, q][w], np.c_[r, q, D][w], np.c_[p, q, r][w]]
    return v, n, np.concatenate(out), len(u)

def write(name, v, n, c, f, lit):
    g = lit[f].sum(1) >= 2; groups = [(f[~g], 0), (f[g], 1)]; B = b''; views = []; acc = []
    def add(a, typ, comp, **k):
        nonlocal B; B += b'\0' * (-len(B) % 4); views.append(dict(buffer=0, byteOffset=len(B), byteLength=a.nbytes)); B += a.tobytes(); acc.append(dict(bufferView=len(views) - 1, componentType=comp, count=len(a), type=typ, **k)); return len(acc) - 1
    v = v.astype('<f4'); at = dict(POSITION=add(v, 'VEC3', 5126, min=v.min(0).tolist(), max=v.max(0).tolist()), NORMAL=add(n.astype('<f4'), 'VEC3', 5126), COLOR_0=add(np.c_[(c.clip(0, 1) * 65535), np.full(len(c), 65535)].astype('<u2'), 'VEC4', 5123, normalized=True))
    prim = [dict(attributes=at, indices=add(q.astype('<u4').reshape(-1), 'SCALAR', 5125), material=m) for q, m in groups if len(q)]
    J = dict(asset=dict(version='2.0', generator='agrenor clayify'), scene=0, scenes=[dict(nodes=[0])], nodes=[dict(mesh=0, name=name)], meshes=[dict(primitives=prim)], materials=[dict(name='clay'), dict(name='clay-glow')], accessors=acc, bufferViews=views, buffers=[dict(byteLength=len(B))])
    j = json.dumps(J).encode(); j += b' ' * (-len(j) % 4); B += b'\0' * (-len(B) % 4)
    open(os.path.join(OUT, name + '.glb'), 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(j) + len(B)) + struct.pack('<I4s', len(j), b'JSON') + j + struct.pack('<I4s', len(B), b'BIN\0') + B)

if __name__ == '__main__':
    OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
    for a in sys.argv[2:]: n, *o = a.split(':'); clay(n, float(o[0]) if o else .014, int(o[1]) if len(o) > 1 else 12000)
