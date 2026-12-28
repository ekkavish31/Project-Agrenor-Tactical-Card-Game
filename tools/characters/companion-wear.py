"""The pieces that show each companion's job (hat, shield, quiver ...), laid on every picture they have.

  python3 tools/characters/companion-wear.py            finds head, chest and hip on every picture (~1 min), then writes
      js/companion-wear-data.js                         where each piece goes on each picture
      assets/ui/jobs/wear/companions.webp               the pieces themselves, one sheet
Run it again after ANY picture of a companion changed. What is worn and where = companion_wear_spec.py;
places set by hand (arm over the shoulder, a fist before the chest) = manual() below, in the cells of the contact sheet.
The pieces are cut from the leads' sheets, so run it after those change too. Look at the result in battle-check.html.
"""
import glob, json, os, re, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
import cv2
import numpy as np
from PIL import Image
sys.dont_write_bytecode = True
cv2.setNumThreads(0)                                                 # its threads do not survive the fork of the search
G = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')) + '/'
sys.path.insert(0, G + 'tools/characters')
from companion_wear_spec import *
from shoulder_armor import armor
A = G + 'assets/'; W = A + 'ui/jobs/wear/'
FR = json.loads(re.search(r'"frame"\s*:\s*(\{[^}]*\})', open(G + 'js/character-scale-adjust-data.js').read()).group(1))
J = json.loads(open(G + 'js/job-wear-data.js').read().split('window.JOB_WEAR=')[1].strip().rstrip(';'))
STANCE = J['assets/characters/hero-male/stance/one-hand-sw.webp']
WALK = {k: {d: [x['src'] if isinstance(x, dict) else x for x in v['frames']] for d, v in e.items()} for k, e in json.load(open(G + 'data/asset-manifest.json'))['studioAllyWalks'].items()}
VILLAGE = {'ren', 'nadia', 'sigrid', 'orla', 'olwen'}                  # they stand in their village picture
ref = lambda k, s: A + (f'village-town/npc/{k}/{s}-stand.webp' if k in VILLAGE else f'tactics/{k}_{s}_idle.webp')

def piece(n):
  if n in FROM_STANCE:
    l, r, i = FROM_STANCE[n]; q = STANCE['w'][l][r][i]; src = ('male-' + l, *q[1:5])
  else: src = PIECES[n]
  im = Image.open(W + src[0] + '.webp').convert('RGBA').crop((src[1], src[2], src[1] + src[3], src[2] + src[4]))
  a = np.array(im); v = a[..., 3].astype(float); a[..., 3] = np.clip((v - 140) / 90, 0, 1) * 255
  c, lab, st, _ = cv2.connectedComponentsWithStats((a[..., 3] > 0).astype(np.uint8), connectivity=8)                  # nor its loose specks
  if c > 2: a[np.isin(lab, [i for i in range(1, c) if st[i, 4] < .04 * st[1:, 4].max()])] = 0
  return Image.fromarray(a)   # without the soft shadow of the sheet
P = {n: piece(n) for n in PIECES if n != 'gem'}; P['gem'] = P['collar'].crop(GEM)

# ---------- where the head, chest and hip are on a picture ----------
def side(f):
  m=re.search(r'(?:_|/|-)(sw|se|ne|nw)(?:_|-|/)',f)
  if 'companion-attacks' in f: return 'ne' if '-ne' in f else 'sw'
  return m.group(1)
def files(k):
  L=[f'tactics/{k}_{d}_{p}.webp' for d in('sw','ne','se','nw') for p in('idle','windup','strike','guard','hit','victory')]+[f'village-town/npc/{k}/{d}-stand.webp' for d in('sw','ne','se','nw')]
  L=[f for f in L if os.path.exists(A+f)]
  L+=[f[len(A):] for f in sorted(glob.glob(A+f'tactics/companion-attacks/{k}/*.webp'))]
  for d in('SW','NE','SE','NW'): L+=[f.replace('assets/','') for f in WALK[k][d]]
  return list(dict.fromkeys(L))
def prep(im,half=2):
  n=im.size[0];im=im.resize((n//half,n//half),Image.LANCZOS);a=np.array(im).astype(np.float32);al=a[...,3:]/255
  rgb=a[...,:3]*al+110*(1-al);lab=cv2.cvtColor(rgb.astype(np.uint8),cv2.COLOR_RGB2LAB).astype(np.float32);return cv2.GaussianBlur(lab,(0,0),.8),al[...,0].astype(np.float32)
def patch(lab,al,box,r,s):
  x,y,w,h=[v/2 for v in box];cx,cy=x+w/2,y+h/2;W=int(np.hypot(w,h)*s)+3
  M=cv2.getRotationMatrix2D((cx,cy),-r,s);M[0,2]+=W/2-cx;M[1,2]+=W/2-cy
  t=cv2.warpAffine(lab,M,(W,W),flags=cv2.INTER_LINEAR);m=np.zeros(al.shape,np.float32);m[int(y):int(y+h),int(x):int(x+w)]=1
  m=cv2.warpAffine(m*(al>.5),M,(W,W));m=(m>.5).astype(np.float32);return t,m
def find(img,al,ref,box,k0,rots,scs,near=None):
  best=(-9,)
  for s in scs:
    for r in rots:
      t,m=patch(*ref,box,r,s*k0);W=t.shape[0]
      p=W//2;I=cv2.copyMakeBorder(img,p,p,p,p,cv2.BORDER_CONSTANT,value=(117,128,128))
      R=cv2.matchTemplate(I,t,cv2.TM_CCOEFF_NORMED,mask=cv2.merge([m]*3));R[~np.isfinite(R)]=-1
      yy,xx=np.mgrid[:R.shape[0],:R.shape[1]];cx=(xx+W//2-p).clip(0,al.shape[1]-1);cy=(yy+W//2-p).clip(0,al.shape[0]-1);R[al[cy,cx]<.5]=-1   # its middle lies on the figure, never beside it
      if near is not None:
        yy,xx=np.mgrid[:R.shape[0],:R.shape[1]];cx=xx+W/2-p;cy=yy+W/2-p;R=R-.004*np.hypot(cx-near[0],cy-near[1])*near[2]
      _,v,_,l=cv2.minMaxLoc(R)
      v-=abs(r)*.0012
      if v>best[0]:best=(v,l[0]+W/2-p,l[1]+W/2-p,r,s)
  return best
def one(a):
  k,f=a;d=side(f);flip=d in('se','nw');s='ne' if d in('ne','nw') else 'sw'
  im=Image.open(A+f).convert('RGBA')
  if flip:im=im.transpose(Image.FLIP_LEFT_RIGHT)
  N=im.size[0];lab,al=prep(im);rf=prep(Image.open(ref(k,s)).convert('RGBA'));k0=N/384/FR.get(f[:-5],1)                                    # a 480 canvas shown 1.25 times larger holds the figure at its usual size
  calm='walk' in f or 'stand' in f or 'idle' in f
  rots=range(-10,11,5) if calm else range(-40,41,8);scs=(1,) if calm else(.94,1,1.06)
  o={};E=WHO[k][s];hd=E['head'];hc=(hd[0]+hd[2]/2,hd[1]+hd[3]/2);H=None
  for part in('head','chest','hip'):
    b=E[part];near=None
    if H is not None:
      dx,dy=(b[0]+b[2]/2-hc[0])/2*k0,(b[1]+b[3]/2-hc[1])/2*k0;near=(H[1]+dx,H[2]+dy,1.2 if calm else 1.1)
    rr=rots if part=='head' or calm else range(-16,17,8)
    q=find(lab,al,rf,b,k0,rr,scs,near);st=2 if calm else 4
    q=max(q,find(lab,al,rf,b,k0,[q[3]-st,q[3]+st],[q[4]],near))
    if H is None:H=q
    o[part]=[round(float(q[1]*2),1),round(float(q[2]*2),1),int(q[3]),round(q[4]*k0,3),round(float(q[0]),3)]
  return f,{'who':k,'side':s,'flip':flip,'N':N,'p':o}

def manual(M):
  F={}
  def fx(k,name,piece,x=None,y=None,r=0):
    f=next((f for f in(f'tactics/{k}_{name}.webp',f'tactics/companion-attacks/{k}/{name}.webp') if f in M));N=M[f]['N'];s,o=(1.533,15.7) if N==384 else (1.85,27.2)
    F.setdefault(f,{})[piece]=None if x is None else [round(x*s+o,1),round(y*s-70,1),r]
  for n in('slash-3','slash-4','slash2-3','slash2-4'):fx('bram',n,'buckle')
  fx('kier','thrust2-3','horn-tag')
  fx('orla','sw_windup','brooch',116,152);fx('orla','sw_guard','brooch');fx('orla','sw_hit','brooch',113,150,10);fx('orla','heal-sw-2','brooch',112,138)
  for n,x,y in[(1,153,96),(2,156,96),(3,148,94),(4,148,99)]:fx('orla',f'thrust2-ne-{n}','pin-back',x,y)
  fx('mil','slash-3','knives');fx('nadia','ne_victory','mask-back')
  fx('ren','ne_windup','quiver-back',118,165,5)
  return F

def steady(M):
  """walking: chest and hip keep their usual distance from the head (one noisy frame made a piece jump)"""
  W={}
  for f,e in M.items():
    if 'imported' in f:W.setdefault(os.path.dirname(f),[]).append(f)
  for d,L in W.items():
    for p in('chest','hip'):
      O=np.array([[M[f]['p'][p][i]-M[f]['p']['head'][i] for i in(0,1)]+[M[f]['p'][p][2]] for f in L]);m=np.median(O,0)
      for f,o in zip(L,O):
        q=M[f]['p'];lim=4;dx,dy=[float(np.clip(o[i]-m[i],-lim,lim)) for i in(0,1)]
        q[p]=[round(q['head'][0]+m[0]+dx,1),round(q['head'][1]+m[1]+dy,1),float(np.clip(o[2],m[2]-2,m[2]+2)),q[p][3],q[p][4]]

# ---------- shoulder armour: one drawing per marked picture ----------
SPOT = {}                                                             # (who, mark) -> [(piece name, centre x, y)]
def draw_shoulders():
  for k, pics in SHOULDER.items():
    for n, arms in pics.items():
      for i, (side_, x, y, ex, ey, w) in enumerate(arms):
        im, (l, t) = armor((x, y), (ex, ey), w, ARMOR[k], side_); name = f'~{k}-{n}-{i}'; P[name] = im
        SPOT.setdefault((k, n), []).append((name, l + im.width / 2, t + im.height / 2))
def edge(f, e, side_, y0, y1):
  """x of the outline of the figure at the height of the shoulder"""
  a = np.array(Image.open(A + f).convert('RGBA'))[..., 3] > 128
  if e['flip']: a = a[:, ::-1]
  a = a[max(0, round(y0)):round(y1)]; a = a[a.any(1)]
  return float(np.median(a.shape[1] - 1 - np.argmax(a[:, ::-1], 1) if side_ > 0 else np.argmax(a, 1)))
def shoulders(f, e, out):
  k, s = e['who'], e['side']
  if k not in SHOULDER: return []
  n = os.path.basename(f)[:-5].replace(k + '_', '')
  if 'imported' in f:
    # walking: up and down with the chest, sideways with the outline, because the shoulders swing
    f0 = next(q for q in WALK[k][s.upper()] if 'frame-01' in q).replace('assets/', ''); n = 'walk-' + s; dy = e['p']['chest'][1] - out[f0]['p']['chest'][1]; L = []
    for (m, x, y), (side_, _, sy, _, ey, _) in zip(SPOT[k, n], SHOULDER[k][n]):
      a, b = sy + .2 * (ey - sy), sy + .8 * (ey - sy); L.append((m, 0, x + edge(f, e, side_, a + dy, b + dy) - edge(f0, out[f0], side_, a, b), y + dy, 0, 1, 1))
    return L[::-1]
  if e['flip']: n = re.sub('se', 'sw', n) if s == 'sw' else re.sub('nw', 'ne', n)
  return [(m, 0, x, y, 0, 1, 1) for m, x, y in reversed(SPOT[k, n])]

# ---------- where each piece goes ----------
def place(f, e, FIX):
  k, s = e['who'], e['side']; w = WHO[k][s]; o = []; X = FIX.get(f, {}); name = os.path.basename(f)[:-5].replace(k + '_', '')
  for t, step in enumerate(w['wear']):
    for n, p, x, y, r, sc, over in step:
      q = e['p'][p]
      if n in CARRIED and 'imported' not in f:
        h, a, b = e['p']['head'], w['head'], w[p]; far, turn = ON_BACK_LIMIT; far *= h[3]; ex, ey = [h[i] + (b[i] + b[i + 2] / 2 - a[i] - a[i + 2] / 2) * h[3] for i in (0, 1)]; dx, dy = q[0] - ex, q[1] - ey; m = min(1, far / (np.hypot(dx, dy) or 1))
        q = [ex + dx * m, ey + dy * m, float(np.clip(q[2], -turn, turn)), *q[3:]]
      if n in X:
        if not X[n]: continue
        cx, cy, rot = X[n][0], X[n][1], r + X[n][2]
      else:
        b = w[p]; dx, dy = x - (b[0] + b[2] / 2), y - (b[1] + b[3] / 2)
        c, sn = np.cos(np.deg2rad(q[2])), np.sin(np.deg2rad(q[2])); cx, cy, rot = q[0] + (dx * c - dy * sn) * q[3], q[1] + (dx * sn + dy * c) * q[3], r + q[2]
      sc *= q[3]
      if 'imported' not in f:
        nx, ny, nr = NUDGE.get((k, n), {}).get(name, (0, 0, 0)); cx, cy, rot = cx + nx, cy + ny, rot + nr
      if n == 'hat':                                                  # its brim lies behind the head, 66 px below the top of the hat
        (hw, hh), (bw, bh) = P['hat'].size, P['brim'].size; bx, by = (bw - hw) / 2 * sc, (66 + (bh - hh) / 2) * sc; c, sn = np.cos(np.deg2rad(rot)), np.sin(np.deg2rad(rot))
        o.append(('brim', t, cx + bx * c - by * sn, cy + bx * sn + by * c, rot, sc, 0))
      o.append((n, t, cx, cy, rot, sc, over))
  return o
TOPS = {}
def symbol(e, items):
  """the point the Expert symbol stands on: just above the hair, or above the hat"""
  k, s = e['who'], e['side']; q = e['p']['head']
  if (k, s) not in TOPS:
    x, y, w, h = WHO[k][s]['head']; a = np.array(Image.open(ref(k, s)).convert('RGBA'))[:, x:x + w, 3] > 128; TOPS[k, s] = np.argmax(a.any(1)) - (y + h / 2)
  if e.get('top'): return e['top']
  up = TOPS[k, s] * q[3]; hat = next((i for i in items if i[0] in ('hat', 'hat-back')), None)
  if hat: return hat[2], hat[3] - P[hat[0]].height / 2 * hat[5] - 3
  return q[0] - up * np.sin(np.deg2rad(q[2])), q[1] + up - 5

if __name__ == '__main__':
  jobs = [(k, f) for k in WHO for f in files(k)]; out = {}
  # exact mirrors take the place of their partner
  out={}
  todo=[];al={}
  for k,f in jobs:
    d=side(f)
    if d in('se','nw') and 'imported' not in f:
      o=re.sub(r'(_|/|-)'+d+r'(_|-)',lambda m:m.group(1)+{'se':'sw','nw':'ne'}[d]+m.group(2),f)
      if os.path.exists(A+o):
        a,b=[np.array(Image.open(A+q).convert('RGBA')).astype(int) for q in(f,o)]
        if a.shape==b.shape and np.abs(a[:,::-1]*(a[:,::-1,3:]>0)-b*(b[...,3:]>0)).mean()<3: al[f]=o;continue
    todo.append((k,f))
  with ProcessPoolExecutor(4) as ex:
    for f,e in ex.map(one,todo,chunksize=2): out[f]=e
  for f,o in al.items(): out[f]={**out[o],'flip':True}
  steady(out); FIX = manual(out)
  for f, top in SYMBOL.items(): out[f]['top'] = top
  rise = {}                                                          # how far the life bar moves up for the hat and the symbol, as a share of the picture (highest standing or walking picture)
  for f, e in out.items():
    if not ('imported' in f or 'idle' in f or 'stand' in f): continue
    items = place(f, e, FIX); hats = [i[3] - P[i[0]].height / 2 * i[5] for i in items if i[0].startswith('hat')]; at = lambda top: max(0, round(float(.14 - (top - 8) / e['N']), 3)); r = rise.setdefault(e['who'], [0, 0])
    if hats: r[0] = max(r[0], at(min(hats)))
    r[1] = max(r[1], at(symbol(e, items)[1] - 58))
  draw_shoulders()
  names = sorted(P); x = y = row = 0; at = []                          # rows of at most 2048 px
  for n in names:
    p = P[n]
    if x + p.width > 2048: x, y, row = 0, y + row + 2, 0
    at.append([x, y, *p.size]); x += p.width + 2; row = max(row, p.height)
  sheet = Image.new('RGBA', (2048, y + row))
  for n, a in zip(names, at): sheet.paste(P[n], (a[0], a[1]))
  sheet.save(W + 'companions.webp', quality=92, method=6)
  D = {}
  for f, e in sorted(out.items()):
    items = shoulders(f, e, out) + place(f, e, FIX); sx, sy = symbol(e, items); n1 = lambda v: round(float(v), 1)
    D['assets/' + f] = [int(e['flip']), n1(sx), n1(sy), [[names.index(n), t, over, n1(x), n1(y), n1(r), round(float(s), 2)] for n, t, x, y, r, s, over in items]]
  open(G + 'js/companion-wear-data.js', 'w').write(
    "/* written by tools/characters/companion-wear.py · do not edit by hand\n   at = piece → x, y, w, h on assets/ui/jobs/wear/companions.webp · line = job line of each companion · rise = how far the life bar moves up [for the hat, with the Expert symbol]\n   pics = picture → [1 when the numbers are for its mirror image, foot of the Expert symbol x, y, [[piece, from tier, 1 over / 0 under the body, centre x, y, degrees, scale] ...]], in px of the picture */\n"
    + 'window.COMPANION_WEAR=' + json.dumps({'at': at, 'line': {k: v['line'] for k, v in WHO.items()}, 'rise': rise, 'pics': D}, separators=(',', ':')).replace('],"assets', '],\n"assets') + ';\n')
  print(len(D), 'pictures,', len(todo), 'searched,', len(names), 'pieces')
