"""Agrenor building FX markers · where a 3D asset moves in the game (fire, smoke, falling water, ripples, glow, cloth).

The game draws a 3D asset as a picture rendered once per direction (js/building-3d.js, js/prop-3d.js); the motion is a light
2D layer drawn over that picture by js/asset-fx.js. This file only records WHERE each effect sits, in the asset's site data:

  site['fx'] = [{ type, x, y, z, ... }]     x, y = site metres (same frame as place()), z = GLB height (builder z × 1.109)

  fx('fire',  x, y, z, r=.5)                   flickering flame + glow + embers (hearth, brazier, forge)
  fx('smoke', x, y, z, r=.35)                  rising puffs drifting with the wind (chimney top)
  fx('glow',  x, y, z, r=.6)                   soft light that breathes, brighter at night (lamps, oven mouth, windows)
  fx('fall',  x, y, z, v=(vx,vy,vz), g=4, z1=) falling water: light streaks run down the parabola the model's strands follow
  fx('ripple',x, y, z, r0=, r1=, hits=[(x,y)]) water surface: rings where the water lands + sparkles over the ring r0…r1
  fx('cloth', x, y, z, w=, h=, faces=(f0,f1)) banner / flag hanging from (x,y,z) top centre: the render tool draws faces f0…f1 as
                                               their own layer and the game waves it (pivot at the top)
Call fx() while building, in the current axis() frame like place(). emit() shifts x, y with the origin; mirror()/turn() in kit.py
turn them with the rest of the site data (fx_mirror / fx_turn below)."""
import agrenor_parts as ap

ZK = 1.109   # builder z → GLB height (emit: v[:,2] *= 1.109)
VEC = ('v', 'hits')


def _xy(x, y):
    u, v, _ = ap.pt(x, y, 0)
    return round(u, 4), round(v, 4)


def _dir(dx, dy):
    """a direction in the current frame (no offset)"""
    return ap.A * dx - ap.B * dy, ap.B * dx + ap.A * dy


def fx(kind, x, y, z, **extra):
    u, v = _xy(x, y)
    o = dict(type=kind, x=u, y=v, z=round(z * ZK, 4))
    for k, val in extra.items():
        if k == 'v':
            dx, dy = _dir(val[0], val[1]); o['v'] = [round(dx, 4), round(dy, 4), round((val[2] if len(val) > 2 else 0) * ZK, 4)]
        elif k == 'hits':
            o['hits'] = [list(_xy(a, b)) for a, b in val]
        elif k in ('z1',):
            o[k] = round(val * ZK, 4)
        elif k == 'g':
            o[k] = round(val * ZK, 4)
        elif k == 'faces':
            o[k] = [int(val[0]), int(val[1])]
        else:
            o[k] = round(val, 4) if isinstance(val, float) else val
    ap.site.setdefault('fx', []).append(o)
    return o


def cloth_begin():
    return len(ap.F)


def cloth_end(f0, x, y, z, w, h, **extra):
    """record the faces built since cloth_begin() as one waving cloth hanging from (x, y, z)"""
    return fx('cloth', x, y, z, w=w, h=h, faces=(f0, len(ap.F)), **extra)


def fx_shift(ox, oy):
    for o in ap.site.get('fx', []):
        o['x'] = round(o['x'] - ox, 5); o['y'] = round(o['y'] - oy, 5)
        if 'hits' in o: o['hits'] = [[round(a - ox, 5), round(b - oy, 5)] for a, b in o['hits']]


def fx_mirror(s0=0):
    for o in ap.site.get('fx', [])[s0:]:
        o['x'] = -o['x']
        if 'v' in o: o['v'][0] = -o['v'][0]
        if 'hits' in o: o['hits'] = [[-a, b] for a, b in o['hits']]


def fx_turn(s0=0):
    for o in ap.site.get('fx', [])[s0:]:
        o['x'], o['y'] = -o['y'], o['x']
        if 'v' in o: o['v'][0], o['v'][1] = -o['v'][1], o['v'][0]
        if 'hits' in o: o['hits'] = [[-b, a] for a, b in o['hits']]
