"""v98.1268 · THE INN IN 3D (WebGL) — built from the game's own painting assets/village-town/inn.webp by PROJECTION MAPPING:
   a simple massing (boxes, gable roofs, lean-to porches, chimneys) is placed in the same camera as the painting; every vertex takes its texture
   coordinate from where it falls in the painting, so from the original angle the model looks exactly like the art and, when it turns, the walls and
   roofs have real depth. Faces that the painting never shows (back walls, the far slopes, the left ends) borrow the mirrored front face.
   Painting camera (measured on the image): ground point (X, Z) at height Y → screen (1200 + X + Z, 912 + .375·X − .56·Z − Y) px, image 1536×1024.
   python3 tools/gen-inn-3d.py → js/inn-3d-data.js (InnModel = {tris: [x,y,z, u,v, shade]*, size}) — viewed in inn-3d-preview.html """
import os, json
ROOT = os.path.join(os.path.dirname(__file__), '..')
IW, IH = 1536, 1024
def scr(X, Y, Z): return (1200 + X + Z, 912 + .375 * X - .56 * Z - Y)
def uv(X, Y, Z): sx, sy = scr(X, Y, Z); return (sx / IW, sy / IH)
T = []   # triangles: list of 3 vertices (X,Y,Z,u,v,shade)
def tri(a, b, c, src, shade):   # src maps a world point to the point whose painting pixel it shows
    for p in (a, b, c):
        q = src(*p); u, v = uv(*q); T.extend([p[0], p[1], p[2], u, v, shade])
def quad(a, b, c, d, src, shade=1.): tri(a, b, c, src, shade); tri(a, c, d, src, shade)
ident = lambda X, Y, Z: (X, Y, Z)

def box(x0, x1, z0, z1, h, back_mirror=True):
    zc, xc = (z0 + z1) / 2, (x0 + x1) / 2
    mz = lambda X, Y, Z: (X, Y, 2 * zc - Z)       # back wall → the front wall
    mx = lambda X, Y, Z: (2 * xc - X, Y, Z)       # left end → the right end
    quad((x0, 0, z0), (x1, 0, z0), (x1, h, z0), (x0, h, z0), ident)               # front  (−Z, painted)
    quad((x1, 0, z0), (x1, 0, z1), (x1, h, z1), (x1, h, z0), ident)               # right end (+X, painted)
    quad((x1, 0, z1), (x0, 0, z1), (x0, h, z1), (x1, h, z1), mz, .82)             # back
    quad((x0, 0, z1), (x0, 0, z0), (x0, h, z0), (x0, h, z1), mx, .82)             # left end
def gable_x(x0, x1, z0, z1, h, ridge, ov=26):   # ridge along X (gables at the X ends)
    zc, xc = (z0 + z1) / 2, (x0 + x1) / 2
    mz = lambda X, Y, Z: (X, Y, 2 * zc - Z); mx = lambda X, Y, Z: (2 * xc - X, Y, Z)
    s = (ridge - h) / (zc - z0); hz0 = h - ov * s; hz1 = h - ov * s
    quad((x0 - ov, hz0, z0 - ov), (x1 + ov, hz0, z0 - ov), (x1 + ov, ridge, zc), (x0 - ov, ridge, zc), ident)       # front slope
    quad((x1 + ov, hz1, z1 + ov), (x0 - ov, hz1, z1 + ov), (x0 - ov, ridge, zc), (x1 + ov, ridge, zc), mz, .78)      # back slope
    tri((x1, h, z0), (x1, h, z1), (x1, ridge, zc), ident, 1.)                     # right gable
    tri((x0, h, z1), (x0, h, z0), (x0, ridge, zc), mx, .8)                        # left gable
def gable_z(x0, x1, z0, z1, h, ridge, ov=22):   # ridge along Z (gable facing the front, −Z)
    zc, xc = (z0 + z1) / 2, (x0 + x1) / 2
    mx = lambda X, Y, Z: (2 * xc - X, Y, Z)
    s = (ridge - h) / (xc - x0); hh = h - ov * s
    quad((x1 + ov, hh, z0 - ov), (x1 + ov, hh, z1), (xc, ridge, z1), (xc, ridge, z0 - ov), ident)                  # right slope (painted)
    quad((x0 - ov, hh, z1), (x0 - ov, hh, z0 - ov), (xc, ridge, z0 - ov), (xc, ridge, z1), mx, .8)                 # left slope
    tri((x0, h, z0), (x1, h, z0), (xc, ridge, z0), ident, 1.)                     # front gable
def leanto(x0, x1, z0, z1, hb, hf, ov=18):   # porch: roof from the wall (z1, height hb) down to the front (z0, height hf), open front painted on a quad
    quad((x0 - ov, hf, z0 - ov), (x1 + ov, hf, z0 - ov), (x1 + ov, hb, z1), (x0 - ov, hb, z1), ident)
    quad((x0, 0, z0), (x1, 0, z0), (x1, hf, z0), (x0, hf, z0), ident)             # the porch front (posts, tables, lanterns as painted)
    quad((x1, 0, z0), (x1, 0, z1), (x1, hb, z1), (x1, hf, z0), ident)             # its right end
    xc = (x0 + x1) / 2; mx = lambda X, Y, Z: (2 * xc - X, Y, Z)
    quad((x0, 0, z1), (x0, 0, z0), (x0, hf, z0), (x0, hb, z1), mx, .85)
def chimney(sx, sy_top, sy_base, Z, w=70, d=46):
    # place a chimney whose painted front centre is at screen x = sx, from sy_base up to sy_top, standing at depth Z
    X = sx - 1200 - Z; gy = 912 + .375 * X - .56 * Z
    y0, y1 = gy - sy_base, gy - sy_top
    x0, x1, z0, z1 = X - w / 2, X + w / 2, Z - d / 2, Z + d / 2
    zc, xc = Z, X; mz = lambda X_, Y, Z_: (X_, Y, 2 * zc - Z_); mx = lambda X_, Y, Z_: (2 * xc - X_, Y, Z_)
    quad((x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), ident)
    quad((x1, y0, z0), (x1, y0, z1), (x1, y1, z1), (x1, y1, z0), ident)
    quad((x1, y0, z1), (x0, y0, z1), (x0, y1, z1), (x1, y1, z1), mz, .82)
    quad((x0, y0, z1), (x0, y0, z0), (x0, y1, z0), (x0, y1, z1), mx, .82)
    quad((x0, y1, z0), (x1, y1, z0), (x1, y1, z1), (x0, y1, z1), ident, 1.)      # top

# ---- the massing (measured on the painting) ----
box(-300, 15, 80, 240, 330);   gable_x(-300, 15, 80, 240, 330, 520)              # right block
leanto(-300, 0, 0, 80, 235, 175)                                                  # right porch
box(-640, -300, -160, 240, 380); gable_x(-640, -300, -160, 240, 380, 610)        # central block (dormers painted on the slope)
box(-640, -400, -235, -160, 330); gable_z(-640, -400, -235, -160, 330, 520)      # the door block (front gable)
box(-880, -640, -100, 200, 300); gable_x(-880, -640, -100, 200, 300, 480)        # left wing
leanto(-915, -640, -232, -100, 265, 190)                                         # left porch
chimney(427, 80, 290, 40); chimney(840, 60, 290, 40); chimney(1310, 215, 385, 160)
data = {'tris': [round(v, 4) for v in T], 'img': 'assets/village-town/inn.webp', 'center': [-520, 0, 0]}
open(os.path.join(ROOT, 'js/inn-3d-data.js'), 'w').write('/* generated by tools/gen-inn-3d.py — do not edit */\nwindow.InnModel=' + json.dumps(data, separators=(',', ':')) + ';\n')
print('triangles', len(T) // 18)
