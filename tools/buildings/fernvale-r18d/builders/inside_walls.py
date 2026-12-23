"""Walls of the inside maps, one manner for each place (user 23 Dec 2026: every place its own walls, in keeping with the building it is in):
  arcade_*   market hall   brick parapet with a stone cap · open oak arcade, boarded bays, striped valances
  stone_*    forge         thick sooty rubble masonry · buttresses, barred windows under oak lintels, clay tiles on the wall head
  cottage_*  hero's home   oak wainscot · plaster, curtained casements, low plate under the green shingles of its own roof
Same frame as inside_hall.py: built along x, inside face y=0 looking to −y, thickness T behind it. *_low = up to .96 m, always shown · *_high = the rest,
shown on the two far sides · *_corner(high). door = x of the opening or None."""
from inside_kit import *
import forge_r20 as FORGE
import inside_hall as HALL
from inside_hall import T,bays,doorway,plaster,lantern
STONE=['8d8477','7c7468','998f80','716a60','857b6c'];BRICK=['a65a3c','96503a','b46a48','8a4734','a8603f'];CAP=['b9ae99','aca18c','c4b9a4']
def runs(L,door,half):return [(-L/2,L/2)] if door is None else [(-L/2,door-half),(door+half,L/2)]
def cap(L,door,cols,over=.14,h=.12,half=1.38):
 """a stone coping in long blocks"""
 for a,b in runs(L,door,half):
  n=max(1,round((b-a)/.95));w=(b-a)/n
  for i in range(n):slab('S',pick(cols),a+(i+.5)*w,T/2,.90+rr(-.004,.004),w-.012,T+over,h,.035)
def jambs(door,cols,half=1.27):
 for k in (-1,1):
  for i in range(3):slab('S',cols[(i+k)%len(cols)],door+k*half,T/2,.15+i*.30,.32+.05*(i%2),T+.16,.288,.045)
  slab('S',CAP[2],door+k*half,T/2,.96,.42,T+.24,.10,.035)
 for i in range(5):slab('S',cols[i%len(cols)],door-.92+i*.46,T/2,.02,.45,T+.30,.09,.03)
def tiles(L,z,cols,skip=None):
 """one course of clay tiles laid over the wall head, falling to the outside"""
 n=round(L/.24)
 for i in range(n):
  x=-L/2+(i+.5)*L/n;d=rr(-.02,.02);lathe_dir('C',pick(cols),[(0,0),(.125,0),(.135,.03),(.115,.70),(0,.70)],(x,T+.24,z+.02+d*.4),(0,-1,.38),10)
# ---------- market ----------
def arcade_low(L,door=None):
 for a,b in runs(L,door,1.38):
  slab('S','7a5444',(a+b)/2,T/2,.42,b-a-.02,T-.12,.80,.01)
  for side in (0,1):
   for r_ in range(6):
    hh=.137;n=round((b-a)/.34);w=(b-a)/n
    for i in range(n+1):
     x0,x1=max(a,a+(i-(.5 if r_%2 else 0))*w),min(b,a+(i+1-(.5 if r_%2 else 0))*w)
     if x1-x0<.05:continue
     FORGE.box((x0+x1)/2,.015+rr(-.007,.005) if side==0 else T-.015,.012+(r_+.5)*hh,x1-x0-.014,.12,hh-.014,pick(BRICK))
 cap(L,door,CAP)
 if door is not None:jambs(door,CAP)
def arcade_high(L,n,shut=(),door=None,deco=None):
 """shut = bays closed with boards; deco(i, x) hangs something on them; the others are open to the town"""
 H=HALL.H;b=bays(L,n);w=L/n;ys=T/2;sp=2.35;top=H-.34
 near=lambda x:door is not None and abs(x-door)<1.5
 for i in range(n+1):
  x=-L/2+i*w+(.17 if i==0 else -.17 if i==n else 0)
  if near(x):continue
  slab('S',CAP[1],x,ys,1.05,.46,.46,.20,.05);slab('S',CAP[2],x,ys,1.18,.38,.38,.09,.03)
  lathe('W',pick(('7d5029','8a5a30','85552d')),[(.155,0),(.165,.10),(.150,.16),(.140,.9),(.135,sp-1.30),(.15,sp-1.24),(.185,sp-1.16),(.185,sp-1.08),(.14,sp-1.04)],x,ys,1.21,12)
  slab('W','a06c3a',x,ys,sp+.20,.36,.36,.10,.03);slab('W','7d5029',x,ys,(sp+.24+top)/2,.24,.26,top-sp-.24,.03)
 for i,cx in enumerate(b):
  A,B=cx-w/2+.15,cx+w/2-.15
  if any(near(q) for q in (cx-w/2,cx+w/2)):   # the two bays the door stands between: boards round its arch
   A=cx-w/2 if near(cx-w/2) else A;B=cx+w/2 if near(cx+w/2) else B
   m=round((B-A)/.20)
   for k in range(m):
    x=A+(k+.5)*(B-A)/m;d=abs(x-door);z=.98 if d>1.44 else 1.95+1.30*sqrt(max(0,1-(d/1.45)**2))
    slab('W',pick(('9a6b3e','8d5f36','a47546')),x,ys,(z+top)/2,(B-A)/m-.012,.09,top-z,.014)
   continue
  R_=(B-A)/2;arc=lambda x:sp+.10+(top-sp-.34)*sqrt(max(0,1-((x-cx)/R_)**2))
  if i in shut:
   m=round((B-A)/.21)
   for k in range(m):slab('W',pick(('9a6b3e','8d5f36','a47546','94643a')),A+(k+.5)*(B-A)/m,ys,(.98+top)/2,(B-A)/m-.012,.08,top-.98,.014)
   for z in (1.45,2.65):slab('W','6d4526',cx,ys-.07,z,B-A,.06,.13,.02);slab('W','6d4526',cx,ys+.07,z,B-A,.06,.13,.02)
   if deco:axis(0,.12,0);deco(i,cx);axis()
  else:
   m=14
   for k in range(m):   # boarded spandrels over the arch
    x=A+(k+.5)*(B-A)/m;z=arc(x);slab('W',pick(('a47546','99693e','ad7e4e')),x,ys,(z+top)/2,(B-A)/m-.008,.07,max(.03,top-z),.012)
   swept(ap,[(cx+R_*cos(t),ys,sp+.10+(top-sp-.34)*sin(t)) for t in np.linspace(0,pi,17)],.13,.20,'7d5029')
   lantern(cx,ys,arc(cx)-.10,.95)
   tube('N',ironc,[(cx,ys,arc(cx)-.12),(cx,ys,arc(cx)+.02)],.012,5)
 for z,t,h,c in ((H-.24,.34,.22,'85552d'),(H-.05,.50,.13,'6d4526')):
  q=L/round(L/2.6)
  for k in range(round(L/2.6)):slab('W',c,-L/2+(k+.5)*q,ys,z,q-.01,t,h,.035)
 for k in range(int(L/.62)):slab('W',pick(('99663a','8d5c32')),-L/2+.31+k*L/int(L/.62),ys-.02,H+.09,.16,T+.62,.15,.035)
 m=round(L/.36);q=L/m   # scalloped market cloth under the beam, a colour to each bay
 for k in range(m):
  x=-L/2+(k+.5)*q;j=min(n-1,int((x+L/2)/w));c=(('b8322b','ecdfc2'),('2f5f96','ecdfc2'),('b8322b','ecdfc2'),('d29a35','ecdfc2'))[j%4][k%2]
  hangcloth(x,-.12,H-.17,q*1.01,.40,c,tail='point',nx=6,ny=4,sway=.008)
 tube('W','6d4526',[(-L/2+.05,-.12,H-.15),(L/2-.05,-.12,H-.15)],.028,7)
 if door is not None:doorway(door)
def arcade_corner(high_):
 if not high_:
  for i in range(3):slab('S',CAP[i],0,0,.15+i*.30,.66-.05*(i%2),.66-.05*((i+1)%2),.288,.05)
  slab('S',CAP[2],0,0,.955,.72,.72,.13,.045)
 else:
  H=HALL.H;slab('S',CAP[1],0,0,1.10,.54,.54,.20,.05);slab('W','7d5029',0,0,(1.2+H)/2,.40,.40,H-1.2,.06);slab('W','a06c3a',0,0,2.50,.50,.50,.12,.04);slab('W','a06c3a',0,0,H+.05,.60,.60,.16,.05);finial_(0,0,H+.12,.8)
# ---------- forge ----------
def masonry(L,z0,z1,holes,cols,dark,y=T/2,d=T,hh=(.24,.33)):
 """rubble in rough courses through the whole wall; holes = [half-width at height z, centre]"""
 z=z0;k=0
 while z<z1-.05:
  h=min(rr(*hh),z1-z);h=z1-z if z1-z-h<.12 else h;m=z+h/2;x=-L/2-(rr(.1,.4) if k%2 else 0);cut=[(c-f(m),c+f(m)) for f,c in holes if f(m)>0]
  while x<L/2:
   w=rr(.42,.95);a,b=max(x,-L/2),min(x+w,L/2);x+=w;parts=[(a,b)]
   for p,q in cut:parts=[r for u,v in parts for r in ((u,min(v,p)),(max(u,q),v)) if r[1]-r[0]>.07]
   for u,v in parts:slab('S',shade(pick(cols),dark((u+v)/2,m)*rr(.92,1.07)),(u+v)/2,y+rr(-.022,.012),m,v-u-.016,d+rr(-.01,.05),h-.016,.045)
  z+=h;k+=1
def stone_low(L,door=None,dark=lambda x,z:1):
 f=[] if door is None else [(lambda z:1.36,door)]
 masonry(L,0,.86,f,STONE,dark)
 for a,b in runs(L,door,1.38):slab('S','4d473f',(a+b)/2,T/2,.42,b-a-.04,T-.12,.80,.01)
 cap(L,door,['8f8676','857c6d','9a907f'],.10,.13)
 if door is not None:jambs(door,STONE)
def stone_high(L,n,skip=(),door=None,deco=None,hang=None,dark=lambda x,z:1,tile=('9a4f38','8a4632','a85c40','7c4030')):
 H=HALL.H;b=bays(L,n);w=L/n;wins=[cx for i,cx in enumerate(b) if i not in skip];W2,S0,S1=.62,1.78,2.72
 rect=lambda z:W2+.06 if S0<z<S1+.10 else 0
 arch=lambda z:1.40 if z<1.95 else 1.43*sqrt(max(0,1-((z-1.95)/1.24)**2))
 masonry(L,.96,H-.10,[(rect,c) for c in wins]+([(arch,door)] if door is not None else []),STONE,dark)
 for a,z0,z1,x0,x1 in [(0,.96,H-.12,p,q) for p,q in core(L,wins,W2+.08,door)]:slab('S','4d473f',(x0+x1)/2,T/2,(z0+z1)/2,x1-x0,T-.14,z1-z0,.01)
 for c in wins:
  for z,h in (((.96+S0)/2,S0-.98),((S1+.16+H-.12)/2,H-.30-S1)):slab('S','4d473f',c,T/2,z,2*W2+.2,T-.14,h,.01)
  slab('W','5e4028',c,T/2-.03,S1+.13,2*W2+.56,T+.16,.22,.035);slab('S',CAP[1],c,T/2-.03,S0-.03,2*W2+.30,T+.20,.11,.035)   # oak lintel, worn sill
  for k in range(4):tube('N',ironc,[(c-W2+.06+(k+.5)*(2*W2-.12)/4,T/2,S0),(c-W2+.06+(k+.5)*(2*W2-.12)/4,T/2,S1+.04)],.022,6)
  for z in (S0+.32,S0+.66):slab('N',ironc,c,T/2,z,2*W2+.02,.035,.055,.010)
  for k in (-1,1):FORGE.stud(c+k*(W2+.14),-.11,S1+.13,.026)
 for i in range(n+1):   # buttresses carry the wall plate
  x=-L/2+i*w+(.24 if i==0 else -.24 if i==n else 0)
  if door is not None and abs(x-door)<1.75:continue
  z=.96;k=0
  while z<H-.42:
   h=min(.36,H-.38-z);e=.30 if z<1.4 else .20;slab('S',shade(pick(STONE),dark(x,z)*1.06),x,-e/2+.02,z+h/2,.46-.05*(k%2),e+.10,h-.014,.05);z+=h;k+=1
  slab('S',CAP[0],x,-.12,H-.34,.56,.40,.13,.04)
  if 0<i<n:
   if i%2:lantern(x,-.62,2.72,1.05,(0,-.36))
   elif hang:axis(0,-.12,0);hang(x,w);axis()
 for z,t,h,c in ((H-.18,.20,.24,'5e4028'),):slab('W',c,0,-.10,z,L-.04,t,h,.03)
 for k in range(round(L/1.4)):   # iron straps over the plate
  x=-L/2+(k+.5)*L/round(L/1.4);slab('N',ironc,x,-.11,H-.18,.09,.24,.28,.012);FORGE.stud(x,-.235,H-.18,.026)
 slab('W','4d3522',0,T/2,H-.03,L-.02,T+.14,.12,.03);tiles(L,H+.10,tile)
 for i in skip:
  if deco and not(door is not None and abs(b[i]-door)<1.8):axis(0,-.03,0);deco(i,b[i]);axis()
 if door is not None:doorway(door)
def core(L,wins,h,door):
 """stretches of the wall without an opening"""
 e=sorted([(c-h,c+h) for c in wins]+([(door-1.44,door+1.44)] if door is not None else []));o=[];x=-L/2+.01
 for a,b in e:
  if a>x:o.append((x,a))
  x=b
 return o+[(x,L/2-.01)]
def stone_corner(high_,dark=1):
 H=HALL.H;z=0 if not high_ else 1.02;top=.96 if not high_ else H-.02;k=0
 while z<top-.05:
  h=min(.32,top-z);slab('S',shade(pick(STONE),dark),0,0,z+h/2,.70-.08*(k%2),.70-.08*((k+1)%2),h-.014,.06);z+=h;k+=1
 slab('S','a39a88',0,0,top+.04,.76,.76,.13,.045)
# ---------- home ----------
OAK=('a9743f','9c6938','b5804a','a26d3b')
def cottage_low(L,door=None):
 for a,b in runs(L,door,1.30):
  n=round((b-a)/.235);w=(b-a)/n
  slab('P','f3e6c8',(a+b)/2,T/2+.05,.46,b-a-.01,T-.12,.86,.01)
  for i in range(n):slab('W',pick(OAK),a+(i+.5)*w,.0,.47,w-.010,.07,.78,.018)   # wainscot boards
  slab('W','85552d',(a+b)/2,-.03,.075,b-a,.10,.15,.03);slab('W','85552d',(a+b)/2,-.025,.80,b-a,.08,.09,.025)
  m=max(1,round((b-a)/2.2))
  for i in range(m):slab('W',pick(('8d5c32','99663a')),a+(i+.5)*(b-a)/m,T/2,.905,(b-a)/m-.010,T+.16,.10,.045)
  g=round((b-a)/.55)
  for i in range(g):slab('S',pick(CAP),a+(i+.5)*(b-a)/g,T+.0,.15,(b-a)/g-.014,.14,.29,.04)   # outside: a stone foot, plaster and timber above it
  slab('W','6d4526',(a+b)/2,T+.0,.335,b-a,.09,.09,.02)
  for i in range(m+1):slab('W','6d4526',min(max(a+i*(b-a)/m,a+.07),b-.07),T,.60,.13,.09,.50,.02)
 if door is not None:
  for k in (-1,1):slab('W','7d5029',door+k*1.22,T/2,.50,.20,T+.16,1.0,.035);slab('W','a06c3a',door+k*1.22,T/2,.99,.26,T+.22,.07,.025)
  for i in range(4):slab('S',CAP[i%3],door-.87+i*.58,T/2+.05,.02,.565,T+.40,.09,.035)
def cottage_high(L,n,skip=(),door=None,deco=None,hang=None,cloth='6f8c4c',roof=('4f6b35','5a7a3c','466030','64843f')):
 """square casements with curtains; slim posts, a picture rail, a low plate under the shingles"""
 H=HALL.H;b=bays(L,n);w=L/n;W2,S0,S1=.60,1.50,2.52;wins=[c for i,c in enumerate(b) if i not in skip]
 HALL.ARCH=0;HALL.DOOR_R,HALL.DOOR_S=1.12,2.36;plaster(L,[(c,W2,S0,S1) for c in wins],door,.94,H-.08)
 for c in wins:
  for y in (-.03,T-.04):   # frame inside and outside
   for k in (-1,1):slab('W','9c6938',c+k*(W2+.03),y,(S0+S1)/2,.12,.10,S1-S0+.20,.025)
   slab('W','9c6938',c,y,S1+.05,2*W2+.24,.11,.13,.025)
  slab('W','a9743f',c,-.08,S0-.04,2*W2+.34,.30,.09,.03)
  for k in (-1,1):   # two leaves of leaded glass, standing in the reveal
   for q in (.02,.56):slab('W','85552d',c+k*(q+.01),T*.5,(S0+S1)/2,.055,.055,S1-S0,.012)
   for z in (S0+.03,(S0+S1)/2,S1-.03):slab('W','85552d',c+k*.29,T*.5,z,.56,.055,.055,.012)
   tube('N','4b3a30',[(c+k*.29,T*.5,S0),(c+k*.29,T*.5,S1)],.010,5)
   P=lambda u,v,k=k:(c+k*(W2+.10-.30*u*(1-.55*sin(pi*min(1,v*1.25)))),-.135-.030*sin(u*15),S1+.13-(S1-S0+.26)*v)   # curtain, tied back
   grid('P',lambda u,v:shade(cloth,.90+.16*sin(u*15)-(.10 if .72<v<.80 else 0)),P,14,10,two=True)
   tube('N',gold,[P(u,.78) for u in (0,.25,.5,.75,1)],.016,5,False)
  tube('W','6d4526',[(c-W2-.24,-.14,S1+.16),(c+W2+.24,-.14,S1+.16)],.022,7)
  for k in (-1,1):ball('N',gold,c+k*(W2+.26),-.14,S1+.16,.036)
  slab('W','85552d',c,T+.12,S0-.10,1.10,.20,.18,.025)   # flower box outside
  for i in range(9):tufted(c-.44+i*.11,T+.12,S0-.02,.09,.10,('5b7a34','6d8a3c'),7,.09,.05,i);daisy(c-.44+i*.11,T+.12,S0+.10,.045,pick(('d9534a','f0e6d0','e8b83a')))
 for i in range(n+1):
  x=-L/2+i*w+(.10 if i==0 else -.10 if i==n else 0)
  if door is not None and abs(x-door)<1.35:continue
  slab('W',pick(('8a5a30','7d5029')),x,-.035,(H+.94)/2,.17,.15,H-.94,.035);slab('W','8a5a30',x,T,(H+.94)/2,.17,.12,H-.94,.03)
  for k in (-1,1):
   if (i==0 and k<0) or (i==n and k>0):continue
   beam3((x+k*.07,-.05,H-.50),(x+k*.36,-.05,H-.17),.09,.10,'99663a',-.05)
  if 0<i<n:
   if i%2:lantern(x,-.40,2.40,.90,(0,-.26))
   elif hang:hang(x,w)
 slab('W','99663a',0,-.045,H-.12,L-.04,.14,.18,.04);slab('W','a9743f',0,-.03,H-.60,L-.06,.06,.06,.018) if not wins else None
 slab('W','8d5c32',0,T/2,H-.02,L-.02,T+.18,.12,.035)
 m=round(L/.23)
 for r_ in (0,1):   # two courses of green shingles, the edge of the roof seen outside
  for i in range(m):x=-L/2+(i+.5)*L/m;c=pick(roof);beam3((x,-.10+.30*r_*0,H+.30-.05*r_),(x+rr(-.01,.01),T+.12+.26*(1-r_),H+.05+.13*r_-.10*(1-r_)),L/m-.012,.045,c)
 slab('W','6d4526',0,-.10,H+.17,L-.02,.08,.24,.02)
 for i in skip:
  if deco and not(door is not None and abs(b[i]-door)<1.6):deco(i,b[i])
 if door is not None:
  for k in (-1,1):slab('W','7d5029',door+k*1.22,T/2,1.70,.20,T+.16,1.50,.035);beam3((door+k*1.14,T/2,1.92),(door+k*.78,T/2,2.34),.14,.16,'8a5a30',-.05)
  slab('W','85552d',door,T/2,2.50,2.84,T+.22,.24,.045);star8(door,-.14,2.50,.10)
def cottage_corner(high_):
 if not high_:
  slab('S',CAP[0],0,.0,.15,.52,.52,.30,.05);slab('W','8a5a30',0,0,.60,.42,.42,.66,.05);slab('W','a9743f',0,0,.955,.52,.52,.10,.045)
 else:
  H=HALL.H;slab('W','8a5a30',0,0,(H+.98)/2,.36,.36,H-.98,.06);slab('W','a06c3a',0,0,H+.12,.50,.50,.30,.06);lathe('W','a9743f',[(.12,0),(.15,.05),(.07,.10),(.12,.18),(.10,.27),(0,.32)],0,0,H+.26,14)
# ---------- guild ----------
ASH=['cdbfa4','c2b396','d6c9b0','b9aa8e'];WAL=('6b4226','74492b','603a22')
def hall_low(L,door=None):
 """raised walnut panels inside, dressed ashlar outside"""
 for a,b in runs(L,door,1.38):
  slab('S','6f675c',(a+b)/2,T/2+.02,.45,b-a-.02,T-.16,.84,.01);n=max(1,round((b-a)/.80));w=(b-a)/n
  slab('W',WAL[2],(a+b)/2,.03,.45,b-a,.08,.86,.012);slab('W','7d5029',(a+b)/2,-.03,.085,b-a,.12,.17,.035);slab('W','8a5a30',(a+b)/2,-.03,.80,b-a,.11,.09,.03)
  for i in range(n):
   c=a+(i+.5)*w;slab('W',pick(WAL),c,-.02,.445,w-.20,.06,.48,.028);slab('W','8a5a30',c,-.045,.445,w-.38,.05,.30,.022)
   if i:slab('W','7d5029',a+i*w,-.025,.44,.10,.09,.62,.022)
  for r_ in range(2):
   m=round((b-a)/.78);q=(b-a)/m
   for i in range(m+1):
    x0,x1=max(a,a+(i-(.5 if r_ else 0))*q),min(b,a+(i+1-(.5 if r_ else 0))*q)
    if x1-x0>.06:slab('S',pick(ASH),(x0+x1)/2,T-.01,.215+r_*.42,x1-x0-.014,.12,.405,.035)
 cap(L,door,['cfc3ab','c4b79d','d8ccb4'],.16,.12)
 if door is not None:jambs(door,ASH)
def lancets(cx,r,s,sp):
 """two pointed lights with coloured quarries under one stone frame"""
 slab('S','d8ccb4',cx,-.03,s-.06,4*r+.55,.30,.13,.04)
 for k in (-1,1):
  c=cx+k*(r+.06);pts=[(c-r,s),(c-r,sp)]+[(c-r*cos(t),sp+r*1.25*sin(t)) for t in np.linspace(0,pi,13)][1:-1]+[(c+r,sp),(c+r,s)]
  swept(ap,[(x,-.02,z) for x,z in pts],.13,.13,'d6c9b0')
  top=lambda x:sp+r*1.25*sqrt(max(0,1-((x-c)/r)**2));n=4;h=.27
  for i in range(n):
   x0,x1=c-r+2*r*i/n,c-r+2*r*(i+1)/n;z=s
   while z<min(top(x0+.002),top(x1-.002))-.02 or z==s:
    z1=z+h;q=[(x0,min(z,top(x0))),(x1,min(z,top(x1))),(x1,min(z1,top(x1))),(x0,min(z1,top(x0)))];col=('ffdf8a','f4cf74','ffe7a6')[(i*2+int(z*7))%3] if (i in (1,2) or int(z/h)%3) else ('7fae5a','5f9a52')[i%2]
    for y,f in ((T*.45,False),(T*.45+.012,True)):p=[(x,y,zz) for x,zz in q];quad('G',col,p[::-1] if f else p)
    z=z1
    if z>sp+r*1.3:break
   if i:tube('N','4b3a30',[(x0,T*.45-.01,s),(x0,T*.45-.01,top(x0))],.012,5)
  z=s+h
  while z<sp+.1:tube('N','4b3a30',[(c-r,T*.45-.01,z),(c+r,T*.45-.01,z)],.010,5);z+=h
def crossed(x,y,z,s,c='efe3c4'):
 """the guild's mark: two crossed blades on a star"""
 star8(x,y,z,.30*s,gold)
 for k in (-1,1):sword(x+k*.20*s,y-.02,z-.25*s,.58*s,(-k*.62,0,.78),(.78,0,k*.62),c=c,grip='3c2a20')
def longbanner(x,z,w,h):
 lathe_dir('W','6d4526',[(0,0),(.032,0),(.032,w+.22),(0,w+.22)],(x-w/2-.11,-.24,z),(1,0,0),8)
 for k in (-1,1):ball('N',gold,x+k*(w/2+.13),-.24,z,.055);tube('N',ironc,[(x+k*w*.40,-.02,z+.10),(x+k*w*.40,-.24,z+.02)],.016,5)
 hangcloth(x,-.26,z-.02,w,h,'2f6b3a',hem=gold,tail='swallow',nx=12,ny=12,thick=.03,emb=lambda a,y,q:crossed(a,y-.01,q+.16,w*.98))
def torch(x,z=2.45):
 slab('N',ironc,x,-.16,z,.13,.05,.42,.015);tube('N',ironc,[(x,-.18,z-.08),(x,-.34,z-.10),(x,-.40,z)],.020,6)
 lathe('W','6a4526',[(.026,-.30),(.040,.05)],x,-.40,z,8);lathe('N','4a4244',[(.045,.04),(.085,.10),(.095,.20),(.075,.20)],x,-.40,z,8)
 for i,(dx,h) in enumerate(((0,.34),(-.035,.24),(.035,.26))):lathe('G',('ffdf68','ffbc39')[i%2],[(.03,0),(.062,h*.22),(.045,h*.5),(.018,h*.8),(0,h)],x+dx,-.40,z+.18,8)
 lamps.append((x,-.40,z+.34))
def hall_high(L,n,skip=(),door=None,deco=None,breast=None,torches=()):
 """ashlar to 1.8 m, then close-set oak studs with plaster between, pointed windows, hammer brackets under a carved plate. breast = x of a chimney"""
 H=HALL.H;b=bays(L,n);w=L/n;SO=1.72;wins=[c for i,c in enumerate(b) if i not in skip];R0,S0,SP=.42,1.62,2.72
 arch=lambda z:1.40 if z<1.95 else 1.43*sqrt(max(0,1-((z-1.95)/1.24)**2));wide=2*R0+.14
 off=lambda x,g=0:(door is not None and abs(x-door)<1.55+g) or (breast is not None and abs(x-breast)<1.05+g)
 z=.96
 for r_ in range(2):   # two tall dressed courses
  h=(SO-.96)/2;m=round(L/.86);q=L/m
  for i in range(m+1):
   x0,x1=max(-L/2,-L/2+(i-(.5 if r_ else 0))*q),min(L/2,-L/2+(i+1-(.5 if r_ else 0))*q);parts=[(x0,x1)]
   cut=[(c-wide,c+wide) for c in wins if z+h>S0+.02 and r_]+([(door-1.40,door+1.40)] if door is not None else [])
   for p,v in cut:parts=[t for u0,u1 in parts for t in ((u0,min(u1,p)),(max(u0,v),u1)) if t[1]-t[0]>.05]
   for u0,u1 in parts:slab('S',shade(pick(ASH),rr(.95,1.04)),(u0+u1)/2,T/2,z+h/2,u1-u0-.014,T-.02,h-.014,.04)
  z+=h
 HALL.ARCH=1.25;HALL.DOOR_R,HALL.DOOR_S=1.14,1.80;plaster(L,[(c+k*(R0+.06),R0,S0,SP) for c in wins for k in (-1,1)],door,SO,H-.10)
 for x0,x1 in [(-L/2,L/2)] if door is None else [(-L/2,door-1.42),(door+1.42,L/2)]:   # carved string course, broken by the windows
  e=[(c-wide-.06,c+wide+.06) for c in wins if x0<c<x1];x=x0
  for p,v in e+[(x1,x1)]:
   if p-x>.08:
    for y in (-.04,T+.03):slab('W','6b4226',(x+p)/2,y,SO+.04,p-x-.01,.14,.17,.03)
    for i in range(int((p-x)/.30)):ball('N',goldd,x+.15+i*.30,-.115,SO+.04,.028,1,7,4)
   x=v
 for c in wins:lancets(c,R0,S0,SP)
 for i,cx in enumerate(b):   # close studs and cross braces, as on the outside of the house
  A,B=cx-w/2+.16,cx+w/2-.16;win=i not in skip
  for y,d in ((-.02,.09),(T+.0,.08)):
   for k in range(1,6):
    x=A+(B-A)*k/6
    if off(x) or (win and abs(x-cx)<wide+.02) or (not win and y<0 and abs(x-cx)<.9 and deco):continue
    slab('W',pick(WAL),x,y,(SO+.12+H-.3)/2,.11,d,H-SO-.42,.022)
   for z in (SP+.72,):
    if not off(cx,.9):slab('W',pick(WAL),cx,y,z,B-A,d+.02,.12,.022)
   if not win and not off(cx,1.2):
    for k in (-1,1):beam3((cx+k*(B-A)/2,y,SO+.16),(cx+k*(B-A)*.33,y,SP+.64),.10,d+.02,'6b4226',.0)
 for i in range(n+1):   # wall posts with hammer brackets
  x=-L/2+i*w+(.17 if i==0 else -.17 if i==n else 0)
  if off(x):continue
  slab('S','d8ccb4',x,-.06,1.08,.46,.40,.24,.05);slab('W','74492b',x,-.05,(1.2+H)/2,.30,.28,H-1.2,.04);slab('W','8a5a30',x,-.08,SO+.04,.40,.38,.20,.04);slab('W','8a5a30',x,-.10,H-.62,.40,.42,.14,.04)
  beam3((x,-.14,H-1.35),(x,-.82,H-.36),.16,.18,'74492b',-.16);slab('W','6b4226',x,-.46,H-.26,.22,1.00,.20,.04);lathe('W','a9743f',[(0,-.20),(.05,-.16),(.085,-.08),(.06,-.02),(.10,0)],x,-.86,H-.36,10)
  for k in (-1,1):
   if (i==0 and k<0) or (i==n and k>0):continue
   beam3((x+k*.12,-.06,H-.95),(x+k*.62,-.06,H-.26),.13,.13,'74492b',-.12)
  if i in torches:axis(0,-.05,0);torch(x);axis()
 slab('W','6b4226',0,-.07,H-.14,L-.02,.22,.26,.05);slab('N',goldd,0,-.19,H-.14,L-.06,.02,.035,.008);slab('W','5a3820',0,T/2,H+.0,L-.02,T+.22,.14,.04)
 m=round(L/.25);q=L/m
 for r_ in (0,1):
  for i in range(m):beam3((-L/2+(i+.5)*q,-.14,H+.27-.05*r_),(-L/2+(i+.5)*q+rr(-.01,.01),T+.12+.28*(1-r_),H+.03+.03*r_),q-.012,.05,pick(('3f6330','4a7038','365628','557c40')))
 slab('W','5a3820',0,-.14,H+.18,L-.02,.09,.28,.02)
 for i in skip:
  if deco and not(door is not None and abs(b[i]-door)<1.9):deco(i,b[i])
 if door is not None:
  doorway(door);slab('W','5a3820',door,-.10,3.62,1.5,.08,.62,.05);slab('W','8a5a30',door,-.13,3.62,1.36,.05,.48,.04);crossed(door,-.18,3.62,.62)
def hall_corner(high_):
 if not high_:
  for i in range(3):slab('S',ASH[i],0,0,.15+i*.30,.68-.05*(i%2),.68-.05*((i+1)%2),.288,.05)
  slab('S','d8ccb4',0,0,.955,.76,.76,.13,.045)
 else:
  H=HALL.H;z=1.02
  for i in range(2):slab('S',ASH[i+1],0,0,z+.18,.62-.05*i,.62-.05*i,.35,.05);z+=.36
  slab('W','74492b',0,0,(z+H)/2,.44,.44,H-z,.06);slab('W','8a5a30',0,0,H-.62,.54,.54,.14,.04);slab('W','8a5a30',0,0,H+.16,.60,.60,.40,.06);finial_(0,0,H+.34,1.15)
