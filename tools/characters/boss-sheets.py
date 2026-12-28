"""Cuts the 40 drawn animation sheets of the eight bosses (28 Dec 2026, 3 x 2 cells of 512, flat green or magenta) into the pictures the battle uses, and writes their clips.

  python3 tools/characters/boss-sheets.py SHEETS_DIR ASSETS_DIR [kind …]      SHEETS_DIR holds <kind>-<A|B|C>-<front|rear>.png (project files boss-animation/sheets)
  node tools/build-play-manifest.cjs                                          afterwards

Writes enemies/new-art/<kind>-front.webp and -rear.webp: 6 cells a row, A1–A6 (attack), B1–B6 (great skill, struck, fallen), C1–C6 (walk) where drawn, then four baked idle pictures
(a small breathing move of A1, feet still) and for the pumpkin two rocking steps. The ground line and the middle of the body lie at the same place in every cell. Clips: data/asset-manifest.json and js/asset-manifest.js.
Size: a boss stands as tall as before (OLD = figure height ÷ picture height × size factor of the pictures of v98.1729, front and rear).
"""
import json, os, re, sys
import cv2, numpy as np
from PIL import Image
S, A = sys.argv[1:3]; ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'); REV = 'v98.1731'; C = 512; GROUND = 450; PAD = 14
MAGENTA = {'gladeStag', 'bogMother', 'treant', 'pumpkinBoss'}
NAME = dict(hunger='ก้อนหิว', byrexael='มังกรดำจ้าววิญญาณ', gladeStag='เจ้าป่ากวางงาม', bogMother='แม่ปลิงบึง', treant='เจ้าไม้เฒ่า', golem='โกเล็มหิน', yeti='เยติ', pumpkinBoss='บอสฟักทอง')
OLD = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'boss-sheets-size.json')))
FOUR = [('walk', 'B1 B2 B3 B4', [110]*4)]; SIX = [('walk', 'C1 C2 C3 C4 C5 C6', [75]*6)]
# clip: name, cells, ms (attack, walk and great-skill clips play at half speed: js/monster-animation.js)
CLIPS = {
    '*': [('windup', 'A2 A3', [130, 700]), ('strike', 'A4 A5 A6', [210, 120, 130]), ('cast', 'A4 A5 A6', [210, 120, 130]), ('guard', 'A1', [800]), ('hit', 'B5', [420]), ('down', 'B5 B6', [160, 800])],
    'hunger': SIX + [('specialUp', 'B1 B2', [150, 700]), ('special', 'B3 B4', [620, 400]), ('special2Up', 'B1', [800]), ('special2', 'B2', [800])],
    'byrexael': SIX + [('specialUp', 'B1', [800]), ('special', 'B2', [800]), ('special2Up', 'A2 A3', [150, 700]), ('special2', 'B3', [800]), ('special3Up', 'A2', [800]), ('special3', 'B4', [800])],
    'gladeStag': FOUR, 'bogMother': FOUR,
    'treant': [('walk', 'A1', [800]), ('specialUp', 'B1 B2', [150, 700]), ('special', 'B3 B4', [420, 400])],
    'golem': SIX + [('guard', 'A2', [800]), ('specialUp', 'B1', [800]), ('special', 'B2', [800]), ('special2Up', 'B3', [800]), ('special2', 'B4', [800])],
    'pumpkinBoss': [('walk', 'A1 W1 A1 W2', [90, 130, 90, 130]), ('specialUp', 'B1 B2', [180, 700]), ('special', 'B3 B4', [420, 400])],
}
CLIPS['yeti'] = CLIPS['golem']
IDLE = ('idle', 'A1 I3 I4 I3 A1 I2 I1 I2', [260]*8)
SWAP = {('byrexael', 'ne', 'B5'): 'A2'}   # the struck dragon was drawn from the front on the rear sheet: the drawn-back head stands in until it is redrawn


# where a spell leaves the body (mouth, maw, tail tip): pixels of a 288 cell of the sheet, printed as rows for CAST_AT in js/town-battle.js; the other bosses use the farthest point of the figure
CAST = {
    ('byrexael', 'se'): dict(A2=(88, 128), A3=(109, 115), A4=(40, 187), A5=(34, 197), A6=(84, 147), B1=(105, 116), B2=(47, 211), B3=(109, 106), B4=(50, 223)),
    ('byrexael', 'ne'): dict(A2=(118, 108), A3=(127, 90), A4=(46, 132), A5=(43, 167), A6=(116, 107), B1=(113, 96), B2=(45, 181), B3=(117, 71), B4=(50, 208)),
    ('hunger', 'se'): dict(A2=(137, 195), A3=(139, 205), A4=(40, 202), A5=(32, 217), A6=(54, 212), B1=(125, 206), B2=(117, 191), B3=(74, 181), B4=(110, 188)),
    ('hunger', 'ne'): dict(A2=(90, 190), A3=(82, 130), A4=(38, 192), A5=(25, 215), A6=(57, 212), B1=(103, 200), B2=(80, 175), B3=(42, 161), B4=(88, 185)),
}


def key(p, pink):
    p = p.astype(np.float32); r, g, b = p[..., 0], p[..., 1], p[..., 2]; k = np.minimum(r, b)-g if pink else g-np.maximum(r, b)
    a = np.clip(1-(k-(28 if pink else 8))/(215 if pink else 232), 0, 1); a[a < .07] = 0; bg = np.array([255, 0, 255] if pink else [0, 255, 0])
    c = np.clip((p-(1-a[..., None])*bg)/np.maximum(a[..., None], .02), 0, 255)
    edge = cv2.dilate((a < .5).astype(np.uint8), np.ones((5, 5))) > 0   # the rim keeps no colour of the background
    if pink: lim = c[..., 1]+12; c[..., 2] = np.where(edge, np.minimum(c[..., 2], np.maximum(lim, 0)), c[..., 2])
    else: c[..., 1] = np.where(edge, np.minimum(c[..., 1], np.maximum(c[..., 0], c[..., 2])), c[..., 1])
    a = (a*255).round().astype(np.uint8); n, lb, st, _ = cv2.connectedComponentsWithStats((a > 30).astype(np.uint8)); keep = np.isin(lb, [i for i in range(1, n) if st[i, 4] > 60])
    a[~cv2.dilate(keep.astype(np.uint8), np.ones((3, 3))).astype(bool)] = 0; return np.dstack([c.round().astype(np.uint8), a])


def grey(c):   # the golem came out brown: its stones go back to grey, the blue seams stay
    f = c[..., :3].astype(np.float32); l = f @ np.array([.3, .59, .11], np.float32); blue = np.clip((f[..., 2]-f[..., 0])/40, 0, 1)[..., None]
    o = c.copy(); o[..., :3] = (f*blue+(l[..., None]+(f-l[..., None])*.4)*(1-blue)).clip(0, 255).astype(np.uint8); return o


def warp(c, sx, sy):
    f = c.astype(np.float32); f[..., :3] *= f[..., 3:]/255; o = cv2.remap(f, sx.astype(np.float32), sy.astype(np.float32), cv2.INTER_CUBIC, borderValue=(0, 0, 0, 0)).clip(0, 255); al = o[..., 3:]
    return np.dstack([np.where(al > 1, o[..., :3]*255/np.maximum(al, 1), 0), al]).clip(0, 255).round().astype(np.uint8)


def breathe(kind, c, s):   # one picture of the breathing loop, s = -1 … 1
    ys, xs = np.where(c[..., 3] > 60); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max(); Y, X = np.mgrid[0:c.shape[0], 0:c.shape[1]].astype(np.float32); u = (X-x0)/(x1-x0); h = np.clip((y1-Y)/(y1-y0), 0, 1.2); L = float(y1-y0)
    ss = lambda a, b, v: (lambda t: t*t*(3-2*t))(np.clip((v-a)/(b-a), 0, 1))
    if kind == 'hunger': w = ss(.03, .3, h)*(.4+.6*ss(.3, 1, np.abs(u-.5)*2)); dx = .013*L*w*np.sin(h*9+u*5); dy = .012*L*h+.008*L*w*np.sin(u*11)
    elif kind == 'byrexael': g = ss(.42, 1, u)*ss(.45, 1, h); dx = 0*X; dy = .010*L*ss(.25, 1, h)*(1-g)+.028*L*g
    elif kind == 'bogMother': dx = .016*L*h**1.5; dy = .012*L*ss(.1, 1, h)
    elif kind == 'pumpkinBoss': dx = 0*X; dy = .013*L*ss(.12, .4, h)
    else: dx = .003*L*ss(.4, 1, h); dy = .010*L*ss(.3, .75, h)
    return warp(c, X-dx*s, Y+dy*s)


def rock(c, side, mid):   # a step of the pumpkin: it leans over one root foot, the other one leaves the ground
    M = cv2.getRotationMatrix2D((mid+side*45, GROUND-4), -side*6, 1); I = cv2.invertAffineTransform(M); Y, X = np.mgrid[0:c.shape[0], 0:c.shape[1]].astype(np.float32); return warp(c, I[0, 0]*X+I[0, 1]*Y+I[0, 2], I[1, 0]*X+I[1, 1]*Y+I[1, 2])


def build(kind):
    ent = {}; fill0 = None
    for view, v, q in (('front', 'se', 0), ('rear', 'ne', 1)):
        cells = {}
        for sh in 'ABC':
            f = os.path.join(S, f'{kind}-{sh}-{view}.png')
            if not os.path.exists(f): continue
            im = np.array(Image.open(f).convert('RGB')); assert im.shape == (1024, 1536, 3), (f, im.shape)
            for i in range(6): c = key(im[i//3*C:i//3*C+C, i % 3*C:i % 3*C+C], kind in MAGENTA); cells[f'{sh}{i+1}'] = grey(c) if kind == 'golem' else c
        xs = np.where(cells['A1'][..., 3] > 60)[1]; mid = (xs.min()+xs.max())/2
        for n, s in zip(('I1', 'I2', 'I3', 'I4'), (-1, -.5, .5, 1)): cells[n] = breathe(kind, cells['A1'], s)
        if kind == 'pumpkinBoss': cells['W1'], cells['W2'] = rock(cells['A1'], -1, mid), rock(cells['A1'], 1, mid)
        box = [np.where(c[..., 3] > 20) for c in cells.values()]; half = int(np.ceil(max(max(mid-b[1].min(), b[1].max()-mid) for b in box)))+6; top = max(0, min(b[0].min() for b in box)-6)
        W, H = half*2, int(GROUND+PAD-top); names = list(cells); rows = -(-len(names)//6); out = np.zeros((rows*H, 6*W, 4), np.uint8); reg = {}
        for i, n in enumerate(names):
            p = cv2.copyMakeBorder(cells[n], 0, 0, C, C, cv2.BORDER_CONSTANT, value=(0, 0, 0, 0)); x = round(C+mid)-half; y, X = i//6*H, i % 6*W; out[y:y+H, X:X+W] = p[top:top+H, x:x+W]; reg[n] = [X, y, W, H]
        file = f'enemies/new-art/{kind}-{view}.webp'; Image.fromarray(out).save(os.path.join(A, file), quality=92, method=5)
        ys = np.where(cells['A1'][..., 3] > 60)[0]; fill = (ys.max()-ys.min()+1)/H; fill0 = fill0 or fill; o = OLD[kind]; norm = max(.5, min(1.6, o['still']/fill0))   # monNorm in js/town-battle.js
        clips = {c[0]: c for c in [IDLE, *CLIPS['*'], *CLIPS[kind]]}
        for name, use, ms in clips.values():
            P = CAST.get((kind, v), {}); pts = [P[n] for n in use.split() if n in P]
            if pts and len(pts) == len(ms) and name not in ('guard', 'hit'): print(f"'{v}-{name}': ["+', '.join(f'[{1-(x*C/288-mid+half)/W:.2f}, {(y*C/288-top)/H:.2f}]' for x, y in pts)+'],')
            use = [SWAP.get((kind, v, n), n) for n in use.split()]
            ent[f'enemy-anim-{kind}-{v}-{name}'] = dict(id=f'enemy-anim-{kind}-{v}-{name}', file='assets/'+file, status='final', category='enemy-animations', enemy=kind, view=v.upper(), pose=name, size=[6*W, rows*H], frameSize=[W, H], normalization=dict(commonScale=1, sharedAcross='all poses'), transparent=True, subject=NAME[kind], artRevision=REV,
                sourceFlip=True, pivot=[.5, round((H-PAD+1)/H, 4)], barHeight=round(float(min(1, fill+.05)), 3), renderHeight=round(float(o['height'][q]/(fill*norm)), 4),
                animation=dict(columns=6, rows=rows, frames=len(use), regions=[reg[n] for n in use], timings=ms, loop=name in ('idle', 'walk'), impactMs=60 if name in ('strike', 'cast') else 0))
        print(kind, view, 'cell', W, H, 'sheet', 6*W, rows*H, 'size', ent[f'enemy-anim-{kind}-{v}-idle']['renderHeight'], 'norm', round(norm, 3))
    return ent


kinds = sys.argv[3:] or list(NAME); new = {}
for k in kinds: new.update(build(k))
mine = re.compile('enemy-anim-(%s)-(se|ne)-' % '|'.join(kinds))
for path, pre in (('data/asset-manifest.json', None), ('js/asset-manifest.js', 1)):
    p = os.path.join(ROOT, path); s = open(p, encoding='utf8').read(); i, j = (0, len(s)) if not pre else (s.index('{'), s.rindex('}')+1); m = json.loads(s[i:j]); L = m['assets']
    at = next(n for n, a in enumerate(L) if mine.match(a['id'])); keep = [a for a in L if not mine.match(a['id'])]; at = sum(1 for a in L[:at] if not mine.match(a['id'])); m['assets'] = keep[:at]+list(new.values())+keep[at:]
    t = json.dumps(m, ensure_ascii=False, **(dict(separators=(',', ':')) if pre else dict(indent=1))); open(p, 'w', encoding='utf8').write(s[:i]+t+(s[j:] if pre else '\n' if s.endswith('\n') else ''))
