"""The head check of docs/ART-MASTER-TH.md (24 Dec 2026), from points read by eye on a standing picture facing SW.

  python3 tools/characters/measure-face.py [id ...]          points come from face-points.json next to this file

face-points.json: { id: { lead, body, eyes: [[x, y], [x, y]], chin: [x, y], nose, cheek, ear, bow, feet, whole?, why? } }   unit = pixels at the size drawn in the game
  lead    hero-male | hero-female, the one to compare with · body = slim | sturdy | muscular | dwarf (for the reader) · null = not measured
  eyes    middle of the far eye (left in the picture), then of the near eye · chin = lowest point of the jaw (guess it under a beard)
  nose    tip of the nose along the line from the far eye (0) to the near eye (100); 50 = the face looks straight at us
  cheek   x of the far edge of the face at eye level · ear = x of the front edge of the near ear
  bow     degrees the head is bowed · feet = y of the floor
  whole   whole head (top of the hair to the chin) as a share of the standing height, e.g. 0.19 · null when a hat hides the top
  why     reason why this one may stay outside the band

Head size: the middle (geometric mean) of two sizes, in % of the lead, one size for everybody
  1. the triangle: sqrt(eye to eye x eyes to chin)   2. the width of the face, far cheek to near ear
  Both corrected for the turn of the head, which is read from the NOSE (creator's rule): hair and hats hide the ear, never the nose.
  The triangle alone reads too big on long chins and beards. Reading by eye is good to about 5 %.
Head / height is shown for the reader: height = floor to eyes + eyes to chin, so hair and hats do not count.
"""
import json, math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
HEAD = (.95, 1.05); WHOLE = .19   # Bram, the approved big person, has 0.20
NOSE = 1.1                        # how far the tip stands before the eyes, in half eye distances (0.9 to 1.3 changes the result by 3 % at most)


def turn(p): return math.atan(max(0, 50 - p['nose']) / 50 / NOSE)


def parts(p):
    a, b = p['eyes']; mid = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); t = turn(p); chin = math.dist(mid, p['chin']) / math.cos(math.radians(p['bow']))
    return math.sqrt(math.dist(a, b) / math.cos(t) * chin), (p['ear'] - p['cheek']) / (1 + math.cos(t)), p['feet'] - mid[1] + chin


if __name__ == '__main__':
    P = json.load(open(os.path.join(HERE, 'face-points.json'))); bad = 0
    for i in sys.argv[1:] or P:
        p = P[i]; (s, w, h), (s0, w0, h0) = parts(p), parts(P[p['lead']]); f = math.sqrt(s / s0 * w / w0); q = p.get('whole'); notes = []
        if not HEAD[0] - .005 <= f <= HEAD[1] + .005: notes.append('head too ' + ('small' if f < 1 else 'big'))
        if q is not None and q < WHOLE - .005: notes.append('whole head too small')
        if notes and p.get('why'): notes = ['left as it is: ' + p['why']]
        bad += any('too' in n for n in notes if not n.startswith('left'))
        print(f"{i:12} head {f:4.0%}  (triangle {s / s0:4.0%}, width {w / w0:4.0%})  head / height {s / h / (s0 / h0):4.0%}  turned {math.degrees(turn(p)):2.0f}  {' · '.join(notes) or 'ok'}")
    sys.exit(bad > 0)
