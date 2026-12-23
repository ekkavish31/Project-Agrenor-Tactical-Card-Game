"""The packed form of a clay model (.clay.gz), about 45 % smaller than the same model as a quantised .glb.gz. Read by unpackClay in js/town3d/clay-pack.js.
  python3 tools/buildings/clay/pack.py file.glb.gz …      turns a claypieces .glb.gz (single material) into .clay.gz next to it
Layout after gunzip: 'CLAY' · u32 header length · header JSON {n vertices, t triangles, lo, sc, cloth} · then one byte plane after another,
every value stored as the step from the vertex before it, so that gzip finds runs:
  position x y z (zigzag, low byte plane, high byte plane each) · uv u v (same) · normal as octahedron a b (1 byte) · colour g r−g b−g (1 byte)
  corners: distance below the highest vertex number used so far, 3 byte planes.  cloth = [first, end) triangles that wave in the wind."""
import sys, gzip, json, struct
import numpy as np
UV, OCT, COL = 2048, 15, 42   # steps: a pixel of the atlas · 4° · 6/255: finer is not seen from the town camera

def fold(N):
    v = N / np.abs(N).sum(1, keepdims=True).clip(1e-9); o = v[:, :2].copy(); m = v[:, 2] < 0; o[m] = (1 - np.abs(v[m][:, 1::-1])) * np.where(v[m][:, :2] >= 0, 1, -1); return np.round(o * OCT)
def two(X):
    d = np.diff(X, axis=0, prepend=np.zeros((1, X.shape[1]), np.int64)); q = np.abs(d) * 2 - (d < 0); assert q.max() < 65536; return b''.join(((q[:, a] >> s) & 255).astype('u1').tobytes() for a in range(X.shape[1]) for s in (0, 8))
def one(X): d = np.diff(X, axis=0, prepend=np.zeros((1, X.shape[1]), np.int64)); return b''.join((d[:, a] & 255).astype('u1').tobytes() for a in range(X.shape[1]))

def pack(P, N, U, C, F, cloth=()):
    """P metres, N unit, U 0…1, C 0…1 per vertex, F corners; the order of the triangles is kept"""
    lo, hi = P.min(0), P.max(0); sc = max((hi - lo).max() / 32000, .0016 if (hi - lo).max() > 4 else .0008)
    c = np.round(C.clip(0, 1) * COL); K = np.c_[np.round((P - lo) / sc), np.round(U.clip(0, 1) * UV), fold(N), c].astype(np.int64)
    q, i = np.unique(K, axis=0, return_inverse=True); F = i.ravel()[F.ravel()].reshape(-1, 3); ok = (F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2]); left = np.r_[0, np.cumsum(ok)]; cloth = [[int(left[a]), int(left[b])] for a, b in cloth]; F = F[ok]
    w, first = np.unique(F.ravel(), return_index=True); s = np.argsort(first); at = np.full(len(q), -1); at[w[s]] = np.arange(len(w)); F = at[F].ravel(); q = q[w[s]]
    e = np.maximum.accumulate(np.r_[-1, F[:-1]]) + 1 - F; h = dict(n=len(q), t=len(F) // 3, lo=[round(float(x), 5) for x in lo], sc=float(sc), size=[int(x) for x in q[:, :3].max(0)])
    if cloth: h['cloth'] = cloth
    j = json.dumps(h, separators=(',', ':')).encode(); return gzip.compress(b'CLAY' + struct.pack('<I', len(j)) + j + two(q[:, :3]) + two(q[:, 3:5]) + one(q[:, 5:7]) + one(np.c_[q[:, 8], q[:, 7] - q[:, 8], q[:, 9] - q[:, 8]]) + b''.join(((e >> s) & 255).astype('u1').tobytes() for s in (0, 8, 16)), 9, mtime=0)

if __name__ == '__main__':
    for f in sys.argv[1:]:
        b = gzip.open(f).read(); k = struct.unpack_from('<I', b, 12)[0]; j = json.loads(b[20:20 + k]); d = b[28 + k:]; n = j['accessors'][0]['count']; assert len(j['meshes'][0]['primitives']) == 1, f; o = j['nodes'][0]
        P = np.frombuffer(d, '<u2', n * 4).reshape(n, 4)[:, :3] * o['scale'][0] + o['translation']; N = np.frombuffer(d, 'i1', n * 4, n * 8).reshape(n, 4)[:, :3] / 126; U = np.frombuffer(d, '<u2', n * 2, n * 12).reshape(n, 2) / 65535; C = np.frombuffer(d, 'u1', n * 4, n * 16).reshape(n, 4)[:, :3] / 255
        z = pack(P, N, U, C, np.frombuffer(d, '<u4', -1, n * 20).reshape(-1, 3).astype(np.int64)); open(f.replace('.glb.gz', '.clay.gz'), 'wb').write(z); print(f.split('/')[-1], len(open(f, 'rb').read()) // 1024, '->', len(z) // 1024, 'KB')
