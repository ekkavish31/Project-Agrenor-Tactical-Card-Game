"""The two head checks of docs/ART-MASTER-TH.md (approved by the creator 24 Dec 2026), from points read by eye on a standing picture facing SW.

  python3 tools/characters/measure-face.py [id ...]          points come from face-points.json next to this file

face-points.json: { id: { lead, body, eyes: [[x, y], [x, y]], chin: [x, y], cheek, ear, earMid: [x, y], whole? } }   unit = pixels at the size drawn in the game
  lead    hero-male | hero-female, the one to compare with · body = slim | sturdy | muscular | dwarf (for the reader) · null = not measured
  eyes    middle of the far eye (left in the picture), then of the near eye · chin = lowest point of the jaw (guess it under a beard)
  cheek   x of the far edge of the face at eye level · ear = x of the front edge of the near ear · earMid = middle of that ear
  whole   whole head (top of the hair to the chin) as a share of the standing height, e.g. 0.19 · null when a hat hides the top

Check 1, face: sqrt(eye to eye x eyes to chin), both corrected for how far the head is turned and bowed, in % of the lead. The face shown in SW is turned,
  which brings the eyes together; a bowed head brings the chin up. Reading by eye is good to about 5 %.
Check 2, whole head: hair and skull count too. A big body with short hair needs a face larger than the lead's, or a smaller body.
"""
import json, math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
FACE = (.95, 1.15); WHOLE = .19   # Bram, the approved big person, has 0.20
BOW = math.sin(math.radians(25))    # the ear says little about a deeper bow than this, so it is not counted further
EAR_ABOVE = 6.5                   # the ear's middle sits this many pixels below the eye line on a level head


def angles(p):
    """turn and bow of the head in radians: the head is a circle, the cheek its far edge and the ear its side"""
    a, b = p['eyes']; D = math.dist(a, b); w = p['ear'] - p['cheek']; q = ((a[0] + b[0]) / 2 - p['cheek']) / w; turn, R = 0, w / 2
    for _ in range(60):
        half = math.asin(min(.7, D / (2 * R * math.cos(turn)))); lo, hi = 0, 1.2
        for _ in range(40):
            t = (lo + hi) / 2
            if (1 - math.sin(t) * math.cos(half)) / (1 + math.cos(t)) > q: lo = t
            else: hi = t
        turn = lo; R = w / (1 + math.cos(turn))
    slope = (b[1] - a[1]) / (b[0] - a[0]); below = p['earMid'][1] - (a[1] + slope * (p['earMid'][0] - a[0]))
    depth = R * (math.cos(half) * math.cos(turn) - math.sin(turn)); return turn, math.asin(max(0, min(BOW, (EAR_ABOVE - below) / max(depth, 6))))


def size(p):
    a, b = p['eyes']; mid = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); turn, bow = angles(p)
    return math.sqrt(math.dist(a, b) / math.cos(turn) * math.dist(mid, p['chin']) / math.cos(bow))


if __name__ == '__main__':
    P = json.load(open(os.path.join(HERE, 'face-points.json'))); bad = 0
    for i in sys.argv[1:] or P:
        p = P[i]; f = size(p) / size(P[p['lead']]); w = p.get('whole'); t, b = (round(math.degrees(x)) for x in angles(p)); notes = []
        if not FACE[0] - .005 <= f <= FACE[1] + .005: notes.append('face too ' + ('small' if f < 1 else 'big'))
        if w is None: notes.append('whole head: look by eye')
        elif w < WHOLE - .005: notes.append('whole head too small')
        bad += any('too' in n for n in notes); print(f"{i:12} face {f:4.0%}  whole head {'  - ' if w is None else format(w, '4.0%')}  turned {t:2} bowed {b:2}  {' · '.join(notes) or 'ok'}")
    sys.exit(bad > 0)
