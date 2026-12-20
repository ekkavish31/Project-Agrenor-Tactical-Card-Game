"""Agrenor statues for fountains and squares, carved with sculpt.py (signed distance fields → one smooth mesh).
Each statue is built in its own frame: feet / base at z = 0, facing −y, about 2 m tall at scale 1.
  maiden(S)        robed woman pouring from an urn held at her left hip (Fernvale's 2D fountain)
  knight(S)        armoured guard resting both hands on a sword, cloak behind (northern towns)
  heron(S)         heron on one leg among reeds, water from its beak (lake towns)
  dolphins(S)      three dolphins arching round a shell (sea port)
  bear(S)          seated bear holding a bell (the north)
  vine_maiden(S)   woman with a grape basket on her shoulder, vine round her feet (river confederation)
  lion(S)          seated lion, paw on a sphere (capitals)
  ship(S)          small ship's prow with a lantern (harbour districts)
  spouts: lion_head, fish_head — small heads for wall spouts
They return (sculpt, bounds lo, bounds hi, extras) where extras names points the fountain needs (pour lip, direction)."""
import numpy as np
from math import pi, cos, sin
from sculpt import *

def _fold_skirt(c, prof, n, amp0, amp1, z0, z1, sy=.78, swirl=0.0):
  amp = lambda z: amp1 + (amp0 - amp1) * np.clip((z1 - z) / (z1 - z0), 0, 1) ** 1.4
  return revolve(c, prof, sy, (n, amp, lambda z: swirl * (z1 - z) + .6 * np.sin(z * 4.1)))

def maiden(S=None):
  """2D fountain.webp: hair up in a gold circlet, head bowed toward the urn, high-waisted gown with a gold girdle,
  gold arm bands and shoulder clasps, bare feet, mantle sweeping from her right shoulder round the back to the base,
  weight on her right leg so the left knee shows through the cloth. Urn held in both hands at her left hip, tipped
  forward and outward so the water falls to her front left."""
  S = S or Sculpt()
  # gown: elliptical skirt flaring to the ground, deep vertical folds that swirl toward the hem, hips swayed to her left
  S.add(_fold_skirt((0, 0, 0), [(0, .3), (.05, .315), (.25, .27), (.55, .225), (.85, .19), (1.05, .158), (1.18, .135)], 15, .045, .008, 0, 1.15, .74, 1.1), 'marble', 0)
  S.add(ell((.05, .0, .98), (.2, .14, .14)), 'marble', .08)                    # hip
  S.add(ell((.075, -.105, .58), (.085, .09, .22)), 'marble', .07)               # left knee and thigh through the cloth
  S.add(cap((.075, -.12, .5), (.06, -.17, .12), .07, .09), 'marble', .06)
  for x, y in [(-.07, -.23), (.09, -.27)]: S.add(ell((x, y, .03), (.042, .08, .03)), 'marble', .02)   # bare toes at the hem
  # bodice, bust, shoulders
  S.add(ell((0, 0, 1.2), (.13, .095, .1)), 'marble', .05)
  S.add(ell((0, .0, 1.39), (.16, .11, .17)), 'marble', .06)
  for k in (-1, 1): S.add(sph((k * .066, -.083, 1.41), .06), 'marble', .04)
  S.add(ell((0, .01, 1.535), (.19, .095, .06)), 'marble', .05)
  S.add(torus((0, -.005, 1.31), .143, .015, .78), 'gold', .0)                  # girdle under the bust
  for k in (-1, 1): S.add(sph((k * .165, -.025, 1.56), .028), 'gold', .0)        # shoulder clasps
  # neck and head, bowed toward the urn (+x, −y)
  S.add(cap((0, -.005, 1.55), (.02, -.03, 1.69), .043, .038), 'marble', .03)
  hc = np.array((.035, -.05, 1.775))
  S.add(ell(hc, (.074, .085, .098)), 'marble', .02)
  S.add(ell(hc + (.005, -.083, -.0), (.013, .02, .028)), 'marble', .012)        # nose
  S.add(ell(hc + (.0, -.065, -.06), (.033, .03, .025)), 'marble', .02)          # chin
  S.add(ell(hc + (-.005, .025, .025), (.083, .082, .085)), 'marble', .012)      # hair swept back
  S.add(sph(hc + (-.005, .095, .035), .05), 'marble', .02)                      # bun low at the back
  S.add(sph(hc + (-.01, .06, .1), .045), 'marble', .02)                         # top knot
  for k in (-1, 1): S.add(chain([hc + (k * .065, .01, -.02), hc + (k * .08, .04, -.12), hc + (k * .06, .06, -.24)], [.022, .019, .012]), 'marble', .015)   # locks
  S.add(torus(hc + (0, .01, .045), .083, .009, 1.03), 'gold', .0)                 # circlet
  for a in np.linspace(-2.7, -.45, 7): S.add(ell(hc + (.086 * cos(a), .09 * sin(a), .052), (.016, .016, .01)), 'gold', .0)   # laurel leaves
  # arms to the urn at her left hip; gold bands on the upper arms
  urn_c = np.array((.33, -.13, 1.06)); d = np.array((.62, -.48, -.62)); d = d / np.linalg.norm(d)
  R_sh, R_el, R_ha = (-.16, .0, 1.5), (-.08, -.15, 1.26), (.22, -.21, 1.06)
  L_sh, L_el, L_ha = (.16, .0, 1.5), (.29, .03, 1.28), (.35, -.06, 1.17)
  for sh, el, ha in [(R_sh, R_el, R_ha), (L_sh, L_el, L_ha)]:
    S.add(cap(sh, el, .05, .04), 'marble', .035); S.add(cap(el, ha, .038, .03), 'marble', .025)
    S.add(ell(np.array(sh) + (0, 0, -.02), (.065, .06, .055)), 'marble', .03)    # cap sleeve
    m = np.array(sh) * .5 + np.array(el) * .5; S.add(cap(m - (np.array(el) - np.array(sh)) * .05, m + (np.array(el) - np.array(sh)) * .05, .054), 'gold', 0)
    S.add(sph(ha, .034), 'marble', .02)                                         # hand
  # mantle: a cloth from her right shoulder down her back, swept round her right side to the base, a fold across the hips
  S.add(chain([(-.14, .05, 1.52), (-.18, .1, 1.3), (-.2, .12, 1.0), (-.22, .13, .65), (-.25, .1, .3), (-.27, .02, .05)], [.05, .055, .06, .065, .07, .065]), 'marble', .14)
  S.add(chain([(-.1, .1, 1.48), (.02, .15, 1.15), (.12, .17, .75), (.18, .16, .35), (.22, .12, .05)], [.045, .055, .06, .065, .06]), 'marble', .1)
  S.add(chain([(-.22, -.04, .95), (-.08, -.13, .8), (.1, -.15, .74), (.22, -.1, .8)], [.025, .03, .03, .022]), 'marble', .05)
  S.add(chain([(-.26, .06, .3), (-.36, -.04, .1), (-.3, -.18, .02)], [.06, .06, .045]), 'marble', .1)   # hem swirl at her right
  S.add(chain([(-.18, .02, 1.45), (-.3, -.02, 1.1), (-.38, -.04, .75), (-.42, -.02, .4), (-.4, .02, .1)], [.03, .04, .05, .06, .06]), 'marble', .12)   # mantle edge flowing out at her right
  S.add(chain([(.2, .12, .9), (.3, .14, .5), (.34, .08, .12)], [.04, .05, .055]), 'marble', .1)   # cloth falling behind her left hip
  # the urn (gold), laid along d: body, neck, flared lip, handle
  def urn(P):
    q = P; return np.minimum(np.minimum(ell((0, 0, .1), (.105, .105, .12))(q), cyl((0, 0, .18), .052, .1)(q)), torus((0, 0, .28), .058, .018)(q))
  S.add(frame(urn, urn_c - d * .1, d), 'gold', .02)
  S.add(frame(torus((0, 0, 0), .045, .012, axis='x'), urn_c + np.array((-.02, .08, .03)), d), 'gold', .005)
  lip = urn_c - d * .1 + d * .3
  return S, (-.56, -.42, -.02), (.58, .4, 1.96), {'lip': tuple(lip), 'dir': tuple(d)}

def knight(S=None):
  """armoured guard, both hands on the pommel of a sword planted in front, round shield on his back, cloak"""
  S = S or Sculpt()
  for k in (-1, 1):
    S.add(cap((k * .1, -.02, .05), (k * .1, -.03, .5), .065, .07), 'bronze', .03)       # greaves
    S.add(cap((k * .1, -.03, .5), (k * .1, 0, .92), .075, .085), 'bronze', .03)
    S.add(ell((k * .1, -.06, .04), (.06, .11, .045)), 'bronze', .02)                  # sabatons
    S.add(sph((k * .1, -.07, .52), .06), 'bronze', .02)                               # knee cops
  S.add(revolve((0, 0, .78), [(0, .2), (.2, .23), (.42, .19), (.62, .22), (.8, .26), (.9, .2)], .7), 'bronze', .04)   # cuirass + tassets
  S.add(torus((0, 0, 1.0), .2, .022, .7), 'gold', .006)                                 # belt
  for k in (-1, 1): S.add(ell((k * .25, .0, 1.56), (.12, .12, .085)), 'bronze', .03)   # pauldrons
  S.add(cap((0, 0, 1.6), (0, 0, 1.7), .055), 'bronze', .02)
  S.add(revolve((0, 0, 1.66), [(0, .1), (.1, .115), (.2, .105), (.26, .06), (.3, .0)]), 'bronze', .02)   # helm
  S.add(rbox((0, -.105, 1.79), (.07, .012, .015), .006), 'iron', 0)                     # visor slit (dark)
  S.add(chain([(0, .02, 1.98), (0, .1, 2.05), (0, .2, 1.98)], [.02, .03, .02]), 'gold', .02)   # crest
  # arms down to the pommel at chest height
  for k in (-1, 1):
    S.add(cap((k * .26, 0, 1.52), (k * .2, -.14, 1.22), .055, .05), 'bronze', .03)
    S.add(cap((k * .2, -.14, 1.22), (k * .05, -.24, 1.12), .048, .045), 'bronze', .03)
  S.add(cyl((0, -.26, .0), .022, 1.08), 'iron', 0)                                       # blade into the plinth
  S.add(rbox((0, -.26, 1.07), (.16, .022, .02), .008), 'gold', .0)                      # cross guard
  S.add(cyl((0, -.26, 1.09), .025, .12), 'bronze', .0); S.add(sph((0, -.26, 1.23), .04), 'gold', .01)
  S.add(chain([(-.24, .1, 1.55), (-.3, .2, 1.0), (-.26, .24, .4), (-.18, .22, .05)], [.06, .08, .09, .07]), 'bronze', .08)   # cloak
  S.add(chain([(.24, .1, 1.55), (.3, .2, 1.0), (.26, .24, .4), (.18, .22, .05)], [.06, .08, .09, .07]), 'bronze', .08)
  S.add(chain([(0, .14, 1.5), (0, .26, .9), (0, .27, .3), (0, .24, .04)], [.08, .09, .1, .08]), 'bronze', .1)
  S.add(frame(cyl((0, 0, 0), .26, .04), (0, .17, 1.15), (0, 1, .15)), 'bronze', .01)     # shield on the back
  S.add(frame(sph((0, 0, .05), .05), (0, .17, 1.15), (0, 1, .15)), 'gold', .01)
  return S, (-.48, -.4, -.02), (.48, .48, 2.12), {}

def heron(S=None):
  """grey heron on one leg, neck in an S, beak up and open so a jet leaves it; reeds round its feet"""
  S = S or Sculpt()
  S.add(cap((.0, .0, .0), (0, -.02, .62), .03, .024), 'bronze', .01)                        # standing leg
  S.add(chain([(0, -.02, .6), (.08, .02, .45), (.04, .0, .35)], [.016, .016, .014]), 'bronze', .01)   # tucked leg
  S.add(ell((0, .04, .82), (.13, .26, .14)), 'bronze', .03)                             # body, leaning back
  S.add(chain([(0, .26, .78), (0, .42, .7), (0, .5, .64)], [.06, .04, .01]), 'bronze', .04)   # tail
  S.add(chain([(0, -.14, .9), (0, -.2, 1.05), (0, -.14, 1.18), (0, -.17, 1.32)], [.05, .04, .035, .04]), 'bronze', .03)   # S neck
  S.add(ell((0, -.2, 1.36), (.045, .06, .045)), 'bronze', .02)
  S.add(cap((0, -.24, 1.38), (0, -.42, 1.5), .016, .004), 'gold', .006)              # beak up
  for k in (-1, 1): S.add(frame(ell((0, 0, .0), (.02, .17, .07)), (k * .1, .1, .86), (0, .4, -1)), 'bronze', .03)   # folded wings
  for a in np.linspace(0, 2 * pi, 9)[:-1]:
    r = .18 + .06 * sin(a * 3); x, y = r * cos(a), r * sin(a)
    S.add(cap((x, y, 0), (x * 1.3, y * 1.3, .3 + .15 * cos(a * 2)), .012, .006), 'verdigris', .01)   # reeds
  return S, (-.42, -.42, -.02), (.42, .62, 1.56), {'lip': (0, -.42, 1.5), 'dir': (0, -.9, .35)}

def dolphins(S=None):
  """three dolphins diving round a shell boss, tails up; water from the boss top"""
  S = S or Sculpt()
  S.add(revolve((0, 0, 0), [(0, .2), (.3, .14), (.6, .1), (.85, .14), (.95, .0)], 1, (12, lambda z: .015 + 0 * z, lambda z: 0 * z)), 'whitestone', .02)
  for i in range(3):
    a = i * 2 * pi / 3 + .3; c, s_ = cos(a), sin(a)
    P = lambda r, z: (r * c, r * s_, z)
    S.add(chain([P(.18, .05), P(.4, .25), P(.48, .55), P(.4, .85), P(.24, 1.05)], [.08, .14, .15, .11, .05]), 'verdigris', .06)
    S.add(cap(P(.16, .05), P(.1, -.0), .045, .02), 'verdigris', .02)                    # beak into the water
    for k in (-1, 1): S.add(frame(ell((0, 0, 0), (.1, .02, .05)), P(.2, 1.07), (k * -s_, k * c, .6)), 'verdigris', .02)   # tail flukes
    S.add(frame(ell((0, 0, 0), (.025, .12, .07)), P(.6, .55), (c, s_, .2)), 'verdigris', .02)   # dorsal fin
  S.add(revolve((0, 0, .9), [(0, .18), (.08, .2), (.16, .12), (.2, .0)], 1, (10, lambda z: .02 + 0 * z, lambda z: 0 * z)), 'whitestone', .02)
  return S, (-.8, -.8, -.02), (.8, .8, 1.2), {'lip': (0, 0, 1.12), 'dir': (0, 0, 1)}

def bear(S=None):
  """seated bear holding a bell between its fore paws (Nuleth's dawn bells)"""
  S = S or Sculpt()
  S.add(ell((0, .05, .38), (.34, .3, .4)), 'granite', .08)
  S.add(ell((0, -.02, .86), (.24, .2, .24)), 'granite', .1)
  S.add(ell((0, -.08, 1.14), (.15, .14, .14)), 'granite', .06)
  S.add(ell((0, -.2, 1.1), (.07, .08, .06)), 'granite', .04)                            # muzzle
  S.add(sph((0, -.28, 1.12), .025), 'iron', .0)
  for k in (-1, 1):
    S.add(sph((k * .11, -.04, 1.27), .045), 'granite', .03)                             # ears
    S.add(ell((k * .17, -.22, .1), (.1, .16, .09)), 'granite', .05)                     # hind feet
    S.add(cap((k * .2, -.05, .9), (k * .12, -.24, .62), .08, .065), 'granite', .06)      # fore legs to the bell
  S.add(revolve((0, -.3, .38), [(0, .16), (.04, .15), (.2, .12), (.32, .09), (.38, .04)]), 'bronze', .01)   # bell
  S.add(torus((0, -.3, .4), .155, .015), 'gold', .004); S.add(torus((0, -.3, .7), .095, .01, axis='x'), 'gold', .004)
  return S, (-.5, -.5, -.02), (.5, .45, 1.36), {}

def vine_maiden(S=None):
  """woman with a basket of grapes on her right shoulder, left hand pouring from a jug; vine twisting round her feet"""
  S = S or Sculpt()
  S.add(_fold_skirt((0, 0, 0), [(0, .26), (.05, .27), (.4, .23), (.8, .19), (1.1, .14), (1.18, .13)], 11, .022, .006, 0, 1.15, .76, -.6), 'marble', 0)
  S.add(ell((-.07, -.11, .56), (.08, .085, .19)), 'marble', .06)
  S.add(ell((0, 0, 1.2), (.13, .1, .1)), 'marble', .05); S.add(ell((0, 0, 1.39), (.16, .11, .17)), 'marble', .06)
  for k in (-1, 1): S.add(sph((k * .066, -.083, 1.4), .058), 'marble', .04)
  S.add(ell((0, .01, 1.53), (.19, .1, .065)), 'marble', .05)
  S.add(torus((0, 0, 1.3), .14, .014, .78), 'gold', .01)
  S.add(cap((0, 0, 1.55), (-.01, -.02, 1.69), .045, .04), 'marble', .03)
  hc = np.array((-.02, -.035, 1.78)); S.add(ell(hc, (.078, .09, .1)), 'marble', .02); S.add(ell(hc + (0, -.085, -.005), (.014, .022, .03)), 'marble', .015)
  S.add(ell(hc + (0, .025, .02), (.09, .09, .09)), 'marble', .02)
  S.add(chain([hc + (.0, .07, -.02), hc + (.02, .14, -.2), hc + (.0, .12, -.4)], [.05, .05, .03]), 'marble', .03)   # braid
  for a in np.linspace(0, 2 * pi, 10)[:-1]: S.add(sph(hc + (.088 * cos(a), .09 * sin(a), .06), .02), 'verdigris', .004)   # leaf crown
  # right arm up to the basket on the shoulder; left arm forward with a jug
  S.add(cap((-.17, 0, 1.5), (-.28, .02, 1.72), .046, .04), 'marble', .03); S.add(cap((-.28, .02, 1.72), (-.2, .0, 1.86), .038, .03), 'marble', .02)
  S.add(revolve((-.24, .03, 1.78), [(0, .1), (.12, .16), (.16, .17)], .8), 'sandstone', .02)
  for i in range(14):
    a = i * 2.4; r = .1 * (i % 5) / 4; S.add(sph((-.24 + r * cos(a), .03 + r * sin(a) * .8, 1.96 + .03 * (i % 3)), .035), 'wine', .01)
  S.add(cap((.17, 0, 1.5), (.24, -.12, 1.26), .046, .038), 'marble', .03); S.add(cap((.24, -.12, 1.26), (.3, -.28, 1.2), .036, .03), 'marble', .02)
  jug_c = np.array((.33, -.36, 1.18)); d = np.array((.3, -.6, -.75)); d /= np.linalg.norm(d)
  S.add(frame(lambda P: np.minimum(ell((0, 0, 0), (.08, .08, .1))(P), cyl((0, 0, .06), .035, .09)(P)), jug_c, d), 'terracotta', .02)
  S.add(chain([(.25, .0, .05), (.3, -.2, .25), (.15, -.3, .45), (-.1, -.28, .35), (-.28, -.1, .15), (-.25, .15, .05)], [.02, .02, .018, .018, .02, .02]), 'verdigris', .02)
  for t in [(.3, -.2, .25), (.15, -.3, .45), (-.1, -.28, .35), (-.28, -.1, .15)]: S.add(ell(t, (.05, .05, .02)), 'verdigris', .01)
  lip = jug_c + d * .16
  return S, (-.5, -.5, -.02), (.55, .4, 2.06), {'lip': tuple(lip), 'dir': tuple(d)}

def lion(S=None):
  """seated lion, right fore paw on a sphere, mane in waves"""
  S = S or Sculpt()
  S.add(ell((0, .12, .32), (.26, .4, .3)), 'limestone', .08)                           # haunches
  S.add(ell((0, -.08, .72), (.22, .2, .32)), 'limestone', .1)                          # chest
  S.add(_fold_skirt((0, -.12, .82), [(0, .2), (.2, .27), (.4, .24), (.55, .12)], 14, .03, .02, 0, .55, .95), 'limestone', .06)   # mane
  S.add(ell((0, -.26, 1.1), (.13, .13, .13)), 'limestone', .05)
  S.add(ell((0, -.38, 1.06), (.08, .07, .065)), 'limestone', .04)
  for k in (-1, 1):
    S.add(sph((k * .1, -.24, 1.24), .04), 'limestone', .02)
    S.add(cap((k * .12, -.2, .65), (k * .14, -.34, .08), .07, .06), 'limestone', .05)
    S.add(ell((k * .14, -.4, .05), (.075, .1, .05)), 'limestone', .03)
  S.add(sph((.2, -.52, .2), .17), 'gold', .01)
  S.add(chain([(0, .5, .1), (.2, .55, .05), (.32, .4, .04)], [.035, .03, .05]), 'limestone', .02)
  return S, (-.45, -.75, -.02), (.45, .62, 1.32), {}

def ship(S=None):
  """a small ship rising from carved waves: long hull, curled prow, one mast with a full white sail and a brass lantern"""
  S = S or Sculpt()
  S.add(_fold_skirt((0, 0, 0), [(0, .5), (.12, .42), (.2, .26), (.26, .0)], 9, .04, .03, 0, .26, 1), 'whitestone', .05)   # waves
  S.add(lambda P: np.maximum(ell((0, 0, .5), (.22, .72, .34))(P), P[:, 2] - .62), 'wood', .02)   # hull
  S.add(rbox((0, 0, .6), (.2, .6, .02), .01), 'whitestone', 0)                                 # deck rail line
  S.add(chain([(0, -.66, .55), (0, -.82, .78), (0, -.76, .92), (0, -.68, .86)], [.07, .05, .045, .03]), 'wood', .03)   # curled prow
  S.add(cyl((0, .05, .6), .028, 1.1), 'wood', 0)
  S.add(lambda P: np.maximum(np.abs(P[:, 0] - .04 * np.cos((P[:, 2] - 1.15) * 3)) - .018, np.maximum(np.abs(P[:, 1] - .05) - .34, np.abs(P[:, 2] - 1.15) - .4)), 'whitestone', .01)   # bellied sail
  S.add(revolve((0, .05, 1.68), [(0, .05), (.03, .06), (.12, .06), (.15, .02), (.19, .0)]), 'brass', .01)
  return S, (-.55, -.95, -.02), (.55, .8, 1.9), {}

def lion_head(S=None):
  """wall spout: lion mask, mouth open; spout lip at extras['lip'] (frame: facing −y, centre at origin)"""
  S = S or Sculpt()
  S.add(_fold_skirt((0, 0, -.16), [(0, .1), (.12, .17), (.24, .16), (.32, .08)], 12, .02, .02, 0, .32, .5), 'gold', .02)
  S.add(ell((0, -.06, 0), (.1, .09, .11)), 'gold', .03); S.add(ell((0, -.13, -.03), (.06, .06, .05)), 'gold', .03)
  S.cut(ell((0, -.17, -.06), (.035, .04, .022)))
  return S, (-.2, -.25, -.2), (.2, .1, .2), {'lip': (0, -.19, -.06), 'dir': (0, -1, 0)}
def fish_head(S=None):
  S = S or Sculpt()
  S.add(ell((0, 0, 0), (.07, .16, .09)), 'verdigris', .02)
  for k in (-1, 1): S.add(sph((k * .055, -.07, .03), .022), 'gold', .005)
  S.add(frame(ell((0, 0, 0), (.02, .09, .05)), (0, .14, .06), (0, .5, 1)), 'verdigris', .02)
  S.cut(ell((0, -.16, -.01), (.03, .03, .025)))
  return S, (-.12, -.22, -.12), (.12, .22, .14), {'lip': (0, -.17, -.01), 'dir': (0, -1, .1)}

PAINT['wine'] = stone_paint('5a2a4e', None, .15)
PAINT['wood'] = stone_paint('6b4a2e', None, .12)
