"""Walls of the inside maps, one manner for each place (user 23 Dec 2026: every place its own walls, in keeping with the building it is in):
  arcade_*   market hall   brick parapet with a stone cap · open oak arcade, boarded bays, striped valances
  stone_*    forge         thick sooty rubble masonry · buttresses, barred windows under oak lintels, clay tiles on the wall head
  hall_*     guild         walnut panels · ashlar, close studs, pointed windows, hammer brackets, green shingles
  inn_*      the inn       sandstone foot with an oak rail · ochre plaster, dark braced frame, round lattice windows with green shutters, hop garlands,
                           red roof tiles; gallery() = the upper floor with the guest-room doors, stairs() = the flight up to it
  temple_*   temple        dado of coloured marble panels · pale marble, fluted half columns with gold capitals, tall stained-glass windows, a red
                           frieze with gold suns, red dome tiles; apse() = the blind arch with the gold sun behind the altar
  shop_*     item shop     blue painted panels on a pale stone foot · cream plaster, broad show windows of many small panes with goods on the sill,
                           blue and cream striped pelmets, a painted frieze, round red pantiles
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

# ---------- inn ----------
SAND=['cdb083','bfa172','d8bd92','b6976a','c7a87a'];TIM=['55331f','5e3a24','4c2d1b'];ROOF=['a8412a','b84e30','97381f','c25c38','8f3520'];SHUT='46643a'
def hops(x0,x1,z,y=-.16,sag=.20,seed=0):
 """a garland of hop bines: leaves and pale cones on a slack line"""
 g=R.Random(seed*7+3);L=x1-x0;P=lambda t:(x0+L*t,y+.02*sin(t*21),z-sag*4*t*(1-t));tube('N','5b6a2c',[P(t) for t in np.linspace(0,1,13)],.016,5,False)
 for i in range(int(L/.085)):
  p=P((i+.5)*.085/L)
  for k in (0,1):leafblade(g.choice(('4f6b2a','5f7d33','6d8a3c','587530')),(p[0],p[1],p[2]+.02*k),g.uniform(-pi,0),g.uniform(-1.1,.1) if k==0 else g.uniform(.1,1.0),.21,.17,.9,.12,3)
  if i%3==0:q=(p[0]+g.uniform(-.03,.03),p[1]-.07,p[2]-.06);lathe('N',g.choice(('8fa04a','9dac56','7f9440')),[(0,-.13),(.036,-.09),(.050,-.04),(.034,.01),(0,.03)],*q,8)
def roundwin(cx,r,s,sp):
 """round-headed light in a sandstone frame, diamond leading, a shutter folded back on each side"""
 n=11
 for i in range(n):a0,a1=pi*i/n+.012,pi*(i+1)/n-.012;p=[(cx-q*cos(t),sp+q*sin(t)) for q,t in ((r,a0),(r,a1),(r+.19,a1),(r+.19,a0))];solid(*[[(u,y,v) for u,v in p] for y in (T+.05,-.07)],SAND[i%5])
 for k in (-1,1):
  for i in range(4):h=(sp-s)/4;slab('S',SAND[(i*2+k)%5],cx+k*(r+.10),T/2-.01,s+(i+.5)*h,.21-.03*(i%2),T+.12,h-.012,.03)
 slab('S','d8bd92',cx,-.02,s-.05,2*r+.56,.34,.12,.04);y=T*.42;top=lambda x:sp+sqrt(max(0,r*r-(x-cx)**2));m=10
 for i in range(m):
  a,b=cx-r+2*r*i/m,cx-r+2*r*(i+1)/m
  for z0,z1a,z1b,cc in ((s,sp,sp,'ffdf8a'),(sp,top(a),top(b),'ffe7a6')):
   q=[(a,z0),(b,z0),(b,z1b),(a,z1a)]
   if max(z1a,z1b)-z0<.004:continue
   for yy,f in ((y,False),(y+.012,True)):v=[(u,yy,w) for u,w in q];quad('G',cc,v[::-1] if f else v)
 st=.21;hh=sp+r-s
 for d in (-1,1):
  c=-3.0
  while c<3.0:   # lead lines at 55 degrees, cut to the opening
   pts=[(cx-r+.02+2*(r-.02)*t/40,s+hh/2+d*1.35*(-r+2*r*t/40)+c) for t in range(41)];pts=[q for q in pts if s<q[1]<top(q[0])]
   if len(pts)>2:tube('N','4b3a30',[(pts[0][0],y-.012,pts[0][1]),(pts[-1][0],y-.012,pts[-1][1])],.009,4,False)
   c+=st*1.35
 slab('W','4c2d1b',cx,y-.01,s+hh/2,.045,.045,hh,.012)
 for k in (-1,1):
  x=cx+k*(r+.44);slab('W',shade(SHUT,.8),x,-.055,(s+sp)/2+.10,.40,.045,sp-s+.34,.018)
  for i in range(7):slab('W',SHUT,x,-.085,s+.04+(i+.5)*(sp-s+.14)/7,.29,.035,.075,.012)
  for z in (s+.05,sp+.16):slab('N',ironc,x,-.088,z,.38,.018,.035,.006)
def inn_low(L,door=None):
 for a,b in runs(L,door,1.38):
  slab('S','8d7650',(a+b)/2,T/2,.43,b-a-.02,T-.10,.82,.01);n0=0
  for r_,(z,h) in enumerate(((.02,.33),(.35,.26),(.61,.24))):
   x=a;i=r_
   while x<b-.05:
    w=min(b-x,rr(.42,.78));w=b-x if b-x-w<.25 else w
    for y in (.01,T-.01):slab('S',shade(pick(SAND),rr(.92,1.06)),x+w/2,y+rr(-.01,.01),z+h/2,w-.016,.14,h-.016,.045)
    x+=w;i+=1
  m=max(1,round((b-a)/1.6))
  for i in range(m):slab('W',pick(TIM),a+(i+.5)*(b-a)/m,T/2,.90,(b-a)/m-.008,T+.20,.12,.04)
  slab('W','7a4a28',(a+b)/2,-.10,.80,b-a-.02,.05,.07,.018)
 if door is not None:jambs(door,SAND)
def inn_high(L,n,skip=(),door=None,deco=None,breast=None,gallery=None,garlands=True):
 """gallery = (x0, x1): no frame or windows are drawn where the upper floor stands before the wall. breast = x of a chimney"""
 H=HALL.H;b=bays(L,n);w=L/n;R0,S0,SP=.50,1.62,2.52;wins=[c for i,c in enumerate(b) if i not in skip];up=lambda x:gallery and gallery[0]-.05<x<gallery[1]+.05
 off=lambda x,g=0:(door is not None and abs(x-door)<1.52+g) or (breast is not None and abs(x-breast)<1.0+g)
 HALL.PLASTER='dcc391';HALL.ARCH=1.0;HALL.DOOR_R,HALL.DOOR_S=1.14,1.95;plaster(L,[(c,R0,S0,SP) for c in wins],door,.94,H-.08)
 for c in wins:roundwin(c,R0,S0,SP)
 for i in range(n+1):   # posts, with a long curved brace either side as on the front of the house
  x=-L/2+i*w+(.15 if i==0 else -.15 if i==n else 0)
  if off(x):continue
  slab('W',pick(TIM),x,-.05,(H+.94)/2,.27,.22,H-.96,.04);slab('W',pick(TIM),x,T,(H+.94)/2,.25,.14,H-.96,.03)
  if up(x):continue
  for k in (-1,1):
   if (i==0 and k<0) or (i==n and k>0) or off(x+k*.6):continue
   beam3((x+k*.10,-.04,H-1.02),(x+k*.72,-.04,H-.22),.15,.12,pick(TIM),-.10);beam3((x+k*.10,T,H-1.02),(x+k*.72,T,H-.22),.15,.10,pick(TIM),-.10)
  slab('W','7a4a28',x,-.12,1.16,.33,.10,.12,.03)
 for i,cx in enumerate(b):   # a rail over the windows, V-braces and a short stud in the closed bays
  if up(cx):continue
  A,B=cx-w/2+.14,cx+w/2-.14
  for y,d in ((-.03,.12),(T,.10)):
   if not off(cx,.75):slab('W',pick(TIM),cx,y,H-.50,B-A,d,.13,.025)
   if i in skip and not off(cx,.9) and not (deco and y<0):
    slab('W',pick(TIM),cx,y,1.90,B-A,d,.13,.025);slab('W',pick(TIM),cx,y,(1.9+H-.5)/2,.15,d,H-2.4,.025)
    for k in (-1,1):beam3((cx+k*.12,y,1.98),(cx+k*(B-A)*.44,y,H-.58),.13,d-.01,pick(TIM),0)
  if i in skip and deco and not(door is not None and abs(cx-door)<1.9):deco(i,cx)
  if garlands and i not in skip and not off(cx,.9):hops(cx-w/2+.25,cx+w/2-.25,H-.40,-.17,.10,i)
 slab('W',TIM[2],0,-.08,H-.13,L-.02,.26,.28,.05);slab('W','7a4a28',0,-.20,H-.06,L-.04,.10,.12,.03);slab('W',TIM[2],0,T/2,H,L-.02,T+.24,.14,.04)
 for i in range(round(L/.62)):slab('W',pick(TIM),-L/2+(i+.5)*L/round(L/.62),-.24,H-.17,.13,.14,.13,.025)
 m=round(L/.27);q=L/m
 for r_ in (0,1,2):   # three courses of flat red tiles with round ends, as on the roof outside
  for i in range(m+(r_%2)):
   x=-L/2+(i+(.5 if r_%2==0 else 0))*q
   if abs(x)<L/2-.05:beam3((x,-.17+.02*r_,H+.33-.055*r_),(x+rr(-.01,.01),T+.02+.17*(2-r_),H+.02+.05*r_),q-.014,.045,pick(ROOF))
 lathe_dir('C','b84e30',[(0,0),(.095,0),(.10,.02),(.10,L-.06),(0,L-.04)],(-L/2+.02,-.15,H+.31),(1,0,0),10)
 if door is not None:
  doorway(door);slab('W',TIM[0],door,-.10,H-.34,1.9,.08,.36,.05)
  hops(door-1.5,door+1.5,H-.24,-.20,.24,9)
def inn_corner(high_):
 if not high_:
  for i,(z,h) in enumerate(((0,.34),(.34,.27),(.61,.25))):slab('S',SAND[i],0,0,z+h/2,.66-.05*(i%2),.66-.05*((i+1)%2),h-.01,.05)
  slab('W',TIM[0],0,0,.91,.72,.72,.12,.04)
 else:
  H=HALL.H;slab('W',TIM[0],0,0,(H+.96)/2,.46,.46,H-.96,.06);slab('W','7a4a28',0,0,H-.62,.56,.56,.13,.04);slab('W',TIM[2],0,0,H-.06,.64,.64,.42,.06)
  lathe('C',ROOF[1],[(.46,0),(.47,.03),(.30,.09),(0,.12)],0,0,H+.15,12)
def turned(x,y,z,h):lathe('W',pick(('8a5530','7a4a28')),[(.045,0),(.045,h*.10),(.024,h*.16),(.046,h*.38),(.026,h*.62),(.042,h*.72),(.026,h*.80),(.042,h*.90),(.042,h)],x,y,z,8)
def gallery(x0,x1,doors,gz=2.36,D=.98):
 """the upper floor: boards on carved brackets, turned balusters, the guest-room doors with numbers and lamps"""
 n=round((x1-x0)/.24)
 for i in range(n):slab('W',pick(('8a5a32','94633a','7f5230')),x0+(i+.5)*(x1-x0)/n,-D/2,gz-.03,(x1-x0)/n-.010,D,.06,.014)
 slab('W',TIM[0],(x0+x1)/2,-D+.02,gz-.13,x1-x0,.14,.20,.035);slab('W','7a4a28',(x0+x1)/2,-D-.05,gz-.02,x1-x0+.06,.08,.09,.025)
 m=round((x1-x0)/1.55)
 for i in range(m+1):
  x=x0+.10+i*(x1-x0-.2)/m;slab('W',TIM[1],x,-D/2,gz-.15,.15,D-.08,.16,.03);beam3((x,-.12,gz-.86),(x,-D+.12,gz-.22),.14,.14,TIM[0],-.12);slab('W',TIM[1],x,-.05,(gz+.90)/2,.20,.16,gz-.96,.03)
  slab('W',TIM[0],x,-D+.05,gz+.42,.13,.13,.92,.03);ball('W','9c6938',x,-D+.05,gz+.94,.075,1,10,6)
  if i<m:
   a,c=x,x+(x1-x0-.2)/m;slab('W','8a5530',(a+c)/2,-D+.05,gz+.74,c-a-.12,.13,.07,.028);slab('W',TIM[1],(a+c)/2,-D+.05,gz+.08,c-a-.12,.08,.07,.02);k=7
   for j in range(k):turned(a+(j+1)*(c-a)/(k+1),-D+.05,gz+.11,.60)
   hops(a+.06,c-.06,gz+.70,-D-.05,.13,i+20)
 for i,x in enumerate(doors):
  h=1.26;slab('W',TIM[0],x,-.05,gz+h/2+.04,.92,.14,h+.10,.03)
  for j in range(4):slab('W',pick(('8c3f2a','97472f','843a27')),x-.27+j*.18,-.13,gz+h/2,.172,.05,h-.08,.014)
  for z in (.26,.94):slab('N',ironc,x-.02,-.165,gz+z,.62,.02,.05,.008)
  ball('N',gold,x+.26,-.19,gz+.66,.035);lathe_dir('N',gold,[(0,0),(.095,0),(.10,.015),(0,.02)],(x,-.155,gz+.80),(0,-1,0),14)
  for q in range(i+1):slab('N','4c2d1b',x+(q-i/2)*.035,-.18,gz+.80,.014,.01,.085,.003)
  if i<len(doors)-1:axis(0,-.02,0);lantern((x+doors[i+1])/2,-.26,gz+.86,.62,(0,-.16));axis()
def stairs(x0,x1,part,gz=2.36,D=.98,n=11):
 """flight from the floor at x1 up to the gallery at x0, closed below with boards. part 'low' = up to the cut, 'high' = the rest"""
 q=(x1-x0)/n;h=gz/n;cut=.95;lo=part=='low'
 for i in range(n):
  x=x1-(i+.5)*q;z=(i+1)*h;vis=z<=cut
  if vis==lo:
   slab('W',pick(('94633a','8a5a32')),x-.02,-D/2,z-.03,q+.07,D-.04,.06,.018);slab('W',TIM[1],x+q/2-.03,-D/2,z-h/2-.03,.04,D-.08,h-.04,.01)
   grid('N',lambda u,v:shade('8c2f2c' if .10<v<.90 else gold,.96),lambda u,v,x=x,z=z:(x-q/2+(q+.045)*u,-D/2+(v-.5)*.52,z+.006),2,10)
  a,b=(.02,min(z-.06,cut)) if lo else (cut,z-.06)
  if b-a>.03:slab('W',pick(('7a4a28','845332','6f4224')),x,-D+.06,(a+b)/2,q-.008,.06,b-a,.012)
 for i in range(0,n,2):
  x=x1-(i+.5)*q;z=(i+1)*h
  if (z<=cut)==lo:
   if lo and z+.1>cut:continue
   turned(x,-D+.08,z,.70 if not lo else min(.70,.93-z))
 if lo:slab('W',TIM[0],x1+.04,-D+.08,.47,.17,.17,.94,.03);ball('W','9c6938',x1+.04,-D+.08,1.00,.10,1,12,7)
 else:beam3((x1-(cut/h-.4)*q,-D+.08,cut+.55),(x0+.05,-D+.08,gz+.74),.10,.08,'8a5530');beam3((x1-cut/h*q,-D+.04,cut-.02),(x0,-D+.04,gz-.10),.07,.20,TIM[0])
# ---------- temple ----------
MARB=['f0eadd','e4dccb','f6f1e6','dbd2c0'];PORPH=['8e4238','984c3f','853b33'];VERD=['5f7a63','688469','577059'];TROOF=['8e3a32','9a4238','86342c','a0463a']
def temple_low(L,door=None):
 for a,b in runs(L,door,1.38):
  slab('S','cfc5b2',(a+b)/2,T/2,.43,b-a-.02,T-.12,.82,.01);n=max(1,round((b-a)/1.05));w=(b-a)/n
  slab('S','cbbfa8',(a+b)/2,.0,.09,b-a,.16,.18,.04);slab('N',gold,(a+b)/2,-.045,.20,b-a,.05,.035,.012)
  for i in range(n):   # coloured marble panels in pale frames
   c=a+(i+.5)*w;slab('S',MARB[i%4],c,.02,.52,w-.012,.10,.62,.025);slab('N',gold,c,-.030,.52,w-.20,.03,.46,.012);slab('S',(PORPH,VERD)[i%2][i%3],c,-.056,.52,w-.25,.04,.41,.02)
   lathe_dir('S',MARB[2],[(0,0),(.10,0),(.115,.012),(.09,.024),(0,.026)],(c,-.075,.52),(0,-1,0),16)
  for r_ in range(2):
   m=round((b-a)/.95);q=(b-a)/m
   for i in range(m+1):
    x0,x1=max(a,a+(i-(.5 if r_ else 0))*q),min(b,a+(i+1-(.5 if r_ else 0))*q)
    if x1-x0>.06:slab('S',shade(pick(MARB),.96),(x0+x1)/2,T-.01,.215+r_*.42,x1-x0-.012,.12,.408,.035)
 cap(L,door,['f3ecdf','e9e1d1','f7f2e8'],.18,.12)
 if door is not None:jambs(door,MARB)
def glasspic(kind,a,z):
 """colour of the stained glass; a −1..1 across, z 0 (sill) … 1 (crown)"""
 if abs(a)>.86 or z<.045:return ('b8443c','e6b84a')[int(z*22)%2]
 d=hypot(a*.42,z-.76);t=atan2(z-.76,a*.42)
 if d<.095:return 'fff0b0'
 if d<.125:return 'f0a63a'
 if d<.30 and int((t+pi)/tau*24)%2:return 'ffd564'
 sky=('6fa8d8','86bbe2','5b93c8')[int(a*3+9+z*11)%3]
 if kind==0:   # ears of wheat
  for x,h in ((-.52,.50),(-.18,.58),(.18,.55),(.52,.47)):
   if z<h and abs(a-x)<.035:return '8a9a3a'
   if h-.20<z<h+.03 and abs(a-x)<.15-.10*abs((z-h+.09)/.12):return ('f2c24a','e0a236')[int(z*60)%2]
  if z<.20+.05*sin(a*4):return ('6f9a48','5c863c')[int(a*4+8)%2]
 elif kind==1:   # the hills
  if z<.24+.06*sin(a*3+1):return ('6f9a48','5c863c')[int(a*4+8)%2]
  if z<.50-.34*abs(a+.32) :return ('8a6a4a','9a7a56')[int(a*7+9)%2] if z<.42 else 'f3ede0'
  if z<.40-.30*abs(a-.45):return ('7a5c44','876849')[int(a*7+9)%2]
 else:   # the tree
  if abs(a)<.07 and z<.42:return '7a5030'
  if hypot(a*.50,z-.46)<.17:return ('5c963c','78b04c','4a8234')[int(a*8+20+z*26)%3] if int(a*9+z*31+40)%7 else 'd8483c'
  if z<.14+.03*cos(a*3):return ('6f9a48','8a6a3a')[int(a*4+8)%2]
 return sky
def tallwin(cx,r,s,sp,kind):
 """round-headed window: marble frame with a gold keystone, a stained-glass picture"""
 slab('S',MARB[2],cx,-.05,s-.07,2*r+.52,.36,.14,.045);slab('N',gold,cx,-.20,s-.15,2*r+.30,.05,.035,.012)
 for y in (-.04,T+.01):
  pts=[(cx-r-.07,s),(cx-r-.07,sp)]+[(cx-(r+.07)*cos(t),sp+(r+.07)*sin(t)) for t in np.linspace(0,pi,17)][1:-1]+[(cx+r+.07,sp),(cx+r+.07,s)]
  swept(ap,[(x,y,z) for x,z in pts],.17,.14,'d8c9ab')
 slab('S',MARB[2],cx,-.09,sp+r+.09,.20,.20,.32,.04);lathe_dir('N',gold,[(0,0),(.055,0),(.06,.015),(0,.03)],(cx,-.19,sp+r+.10),(0,-1,0),12)
 top=lambda x:sp+sqrt(max(0,r*r-(x-cx)**2));n=32;Hh=sp+r-s;m=round(Hh/.036)
 for i in range(n):
  x0,x1=cx-r+2*r*i/n,cx-r+2*r*(i+1)/n
  for j in range(m):
   z0,z1=s+Hh*j/m,s+Hh*(j+1)/m;q=[(x0,min(z0,top(x0))),(x1,min(z0,top(x1))),(x1,min(z1,top(x1))),(x0,min(z1,top(x0)))]
   if max(z for _,z in q[2:])-min(z for _,z in q[:2])<.004:continue
   col=glasspic(kind,((x0+x1)/2-cx)/r,(j+.5)/m)
   for y,f in ((T*.45,False),(T*.45+.012,True)):p=[(x,y,z) for x,z in q];quad('G',col,p[::-1] if f else p)
 for k in (-.5,0,.5):tube('N','3d3230',[(cx+k*r,T*.45-.012,s),(cx+k*r,T*.45-.012,top(cx+k*r))],.010,5)
 for j in range(1,6):z=s+Hh*j/6;hw=sqrt(max(0,r*r-max(0,z-sp)**2));tube('N','3d3230',[(cx-hw,T*.45-.012,z),(cx+hw,T*.45-.012,z)],.010,5)
def fluted(x,z0,z1,r=.17,y=-.06):
 """half column: moulded base, flutes, a gold leaf capital"""
 slab('S',MARB[1],x,y+.02,z0+.06,2*r+.18,2*r+.16,.12,.03)
 lathe('S',MARB[2],[(r+.06,0),(r+.075,.03),(r+.04,.06),(r+.05,.09),(r+.01,.12)],x,y,z0+.12,24)
 h=z1-z0-.62;N=28
 def P(u,v):
  a=u*tau;q=(r-.02*v)*(1-.055*(1+cos(a*14))/2);return (x+q*cos(a),y+q*sin(a),z0+.24+h*v)
 grid('N',lambda u,v:shade('e4d8c0',.93+.09*(1-cos(u*tau*14))/2),P,N*2,4)
 z=z0+.24+h;lathe('N',gold,[(r-.01,0),(r+.02,.02),(r-.01,.04)],x,y,z,20);lathe('N',goldd,[(r-.02,.04),(r-.01,.14),(r+.07,.26)],x,y,z,20)
 for q in range(12):a=q*tau/12;leafblade(gold if q%2 else 'e6bb5c',(x+(r-.01)*cos(a),y+(r-.01)*sin(a),z+.04),a,1.25,.24,.10,.9,.2,4)
 slab('S',MARB[2],x,y,z+.31,2*r+.20,2*r+.18,.10,.025)
def sundisc(x,y,z,s,c=gold,rays=12):
 lathe_dir('N',c,[(0,0),(.42*s,0),(.45*s,.05*s),(.30*s,.12*s),(0,.15*s)],(x,y,z),(0,-1,0),20)
 for i in range(rays):
  a=i*tau/rays;L=(1.0,.78)[i%2]*s;d=(cos(a),sin(a));n=(-d[1],d[0]);w=.085*s
  A,B,E=[(x+d[0]*.50*s+k*n[0]*w,y-.01,z+d[1]*.50*s+k*n[1]*w) for k in (-1,1)]+[(x+d[0]*L,y-.01,z+d[1]*L)];M=(x+d[0]*.62*s,y-.05*s-.01,z+d[1]*.62*s)
  for p in ((A,M,E),(M,B,E),(B,M,A)):quad('N',shade(c,1.05 if p[0]==A else .86),list(p)[::-1])
def temple_high(L,n,skip=(),door=None,deco=None,kinds=(0,1,2)):
 H=HALL.H;b=bays(L,n);w=L/n;R0,S0,SP=.62,1.26,2.42;wins=[(i,c) for i,c in enumerate(b) if i not in skip]
 HALL.PLASTER='e6dac3';HALL.SKIN='N';HALL.ARCH=1.0;HALL.DOOR_R,HALL.DOOR_S=1.14,1.90;plaster(L,[(c,R0,S0,SP) for _,c in wins],door,.94,H-.08)
 near=lambda x:door is not None and abs(x-door)<1.75
 for i,c in enumerate(b):   # fine joints: the wall is of large blocks
  for r_ in range(5):
   z=1.44+r_*.40
   for p,q in ((c-w/2,c-R0-.17),(c+R0+.17,c+w/2)) if i not in skip and z<SP+R0+.1 else ((c-w/2,c+w/2),):
    if near((p+q)/2) or z>H-.6:continue
    slab('N','c4b596',(p+q)/2,.0,z,q-p,.012,.014,.004)
    slab('N','c4b596',p+(q-p)*(.35 if r_%2 else .68),.0,z-.20,.014,.012,.39,.004)
 for k,(i,c) in enumerate(wins):tallwin(c,R0,S0,SP,kinds[k%len(kinds)])
 for y in (-.02,T+.02):   # thin gold line and a pale string at sill height, broken by windows, door and the closed bays' pictures
  for i,c in enumerate(b):
   for p,q in ((c-w/2,c-R0-.27),(c+R0+.27,c+w/2)):
    if not near((p+q)/2) and q-p>.05:slab('S',MARB[1],(p+q)/2,y,S0-.07,q-p,.07,.12,.025)
 for i in range(n+1):
  x=-L/2+i*w+(.24 if i==0 else -.24 if i==n else 0)
  if door is not None and abs(x-door)<1.75:x=door+(1.78 if x>door else -1.78)
  fluted(x,.96,H-.52);slab('S',MARB[1],x,T+.02,(H+.5)/2,.40,.14,H-1.4,.03)
 for i in skip:
  if deco and not(door is not None and abs(b[i]-door)<1.6):deco(i,b[i])
 # entablature: pale beam, red frieze with gold suns, dentils, cornice
 slab('S',MARB[2],0,-.10,H-.47,L-.02,.30,.10,.03);slab('S',PORPH[0],0,-.06,H-.29,L-.02,.24,.27,.015);slab('N',gold,0,-.19,H-.41,L-.04,.04,.030,.01)
 m=round(L/.62)
 for i in range(m):
  x=-L/2+(i+.5)*L/m
  if i%2:sundisc(x,-.18,H-.285,.115,gold,8)
  else:lathe_dir('N',gold,[(0,0),(.035,0),(.04,.015),(0,.03)],(x,-.18,H-.285),(0,-1,0),10)
 k=round(L/.17)
 for i in range(k):slab('S',MARB[0],-L/2+(i+.5)*L/k,-.21,H-.11,.09,.10,.09,.018)
 slab('S',MARB[2],0,-.10,H-.01,L-.02,.44,.12,.04);slab('S',MARB[1],0,T+.03,H-.04,L-.02,.24,.18,.04)
 q=round(L/.26)
 for r_ in (0,1):
  for i in range(q):x=-L/2+(i+.5)*L/q;beam3((x,-.16,H+.27-.055*r_),(x+rr(-.008,.008),T+.10+.20*(1-r_),H+.05+.04*r_),L/q-.014,.05,pick(TROOF))
 lathe_dir('C',TROOF[1],[(0,0),(.085,0),(.09,.02),(.09,L-.06),(0,L-.04)],(-L/2+.02,-.14,H+.27),(1,0,0),12)
 for i in range(round(L/.8)):ball('N',gold,-L/2+(i+.5)*L/round(L/.8),-.14,H+.37,.05,1.1,9,6)
 if door is not None:doorway(door);sundisc(door,-.13,H-.66,.20,gold,16)
def apse(x,R0=1.22,SP=2.02):
 """blind arch over the altar: deep blue mosaic with gold stars and the great sun, a marble frame"""
 top=lambda a:SP+sqrt(max(0,R0*R0-a*a));n=26
 for i in range(n):
  a0,a1=-R0+2*R0*i/n,-R0+2*R0*(i+1)/n
  for j in range(22):
   z=lambda a,t:.98+(top(a)-.98)*t
   t0,t1=j/22,(j+1)/22;quad('S',shade(('2f4a7e','365489','294272')[(i*5+j*3)%3],.95+.1*((i*7+j*11)%5)/5),[(x+a0,-.05,z(a0,t0)),(x+a1,-.05,z(a1,t0)),(x+a1,-.05,z(a1,t1)),(x+a0,-.05,z(a0,t1))])
 g=R.Random(8)
 for i in range(34):
  a=g.uniform(-R0*.9,R0*.9);z=g.uniform(1.2,SP+R0)
  if z<top(a)-.10 and hypot(a,z-2.42)>.92:star8(x+a,-.058,z,g.uniform(.035,.07),'f2cf74')
 sundisc(x,-.06,2.42,.86,'e2b048',24);lathe_dir('G','ffe7a0',[(0,0),(.27,0),(.29,.02),(0,.05)],(x,-.19,2.42),(0,-1,0),24)
 pts=[(x-R0-.08,1.0),(x-R0-.08,SP)]+[(x-(R0+.08)*cos(t),SP+(R0+.08)*sin(t)) for t in np.linspace(0,pi,25)][1:-1]+[(x+R0+.08,SP),(x+R0+.08,1.0)]
 swept(ap,[(u,-.08,z) for u,z in pts],.20,.20,'d8c9ab');swept(ap,[(x+(u-x)*.93,-.15,z if z<=SP else SP+(z-SP)*.93) for u,z in pts],.045,.05,gold)
def temple_corner(high_):
 if not high_:
  for i in range(3):slab('S',MARB[i],0,0,.15+i*.30,.68-.05*(i%2),.68-.05*((i+1)%2),.288,.05)
  slab('S',MARB[2],0,0,.955,.76,.76,.13,.045)
 else:
  H=HALL.H;slab('S',MARB[1],0,0,(H+1.0)/2,.50,.50,H-1.0,.07);slab('N',gold,0,0,H-.41,.56,.56,.04,.015);slab('S',PORPH[0],0,0,H-.28,.54,.54,.26,.03);slab('S',MARB[2],0,0,H-.02,.70,.70,.16,.05)
  lathe('C',TROOF[0],[(.30,.05),(.33,.10),(.30,.19),(.20,.27),(.07,.31),(0,.32)],0,0,H,20);ball('N',gold,0,0,H+.33,.055,1,12,7)

# ---------- item shop ----------
PALE=['cfc6b4','c2b8a5','d8d0bf','b8ae9b'];BLU=('4a72c0','4068b4','5880cc');BLUD='3c5c8c';CREAM='f0e6cc';SHT=('5c3622','664029','523020');PAN=('b04a30','a8412a','bc5638','9c3c28')
def shop_low(L,door=None):
 for a,b in runs(L,door,1.34):
  slab('W',BLUD,(a+b)/2,T/2+.02,.56,b-a-.02,T-.10,.62,.01);m=max(1,round((b-a)/.62))
  for i in range(m):slab('S',shade(pick(PALE),rr(.94,1.05)),a+(i+.5)*(b-a)/m,T/2,.125,(b-a)/m-.014,T+.14,.25,.045)
  n=max(1,round((b-a)/.86));w=(b-a)/n
  for i in range(n):   # raised panels, painted
   x=a+(i+.5)*w
   for y,k in ((-.005,-1),(T+.005,1)):slab('W',BLU[1],x,y,.55,w-.13,.06,.50,.022);slab('W',BLU[2],x,y+k*.03,.55,w-.30,.05,.33,.030)
  for i in range(n+1):
   for y in (-.012,T+.012):slab('W',BLU[0],min(max(a+i*w,a+.05),b-.05),y,.56,.10,.085,.62,.016)
  for y in (-.02,T+.02):slab('W',BLU[0],(a+b)/2,y,.285,b-a,.09,.075,.018);slab('W',BLU[0],(a+b)/2,y,.815,b-a,.09,.07,.018)
  q=max(1,round((b-a)/2.0))
  for i in range(q):slab('W',pick(SHT),a+(i+.5)*(b-a)/q,T/2,.90,(b-a)/q-.008,T+.18,.11,.04)
 if door is not None:jambs(door,PALE)
def pelmet(cx,w,z,y=-.30,n=9,d=.30):
 """a little striped awning over a window, as on the front of the shop"""
 W=w/n
 for i in range(n):
  c=CREAM if i%2 else '3a5f94';x=cx-w/2+i*W;low=lambda s:.17*(.45+.55*sqrt(max(0,1-(2*s-1)**2)))
  grid('N',lambda u,v,c=c:shade(c,1.02-.10*v),lambda u,v,x=x:(x+W*u,-.03+(y+.03)*v,z-d*v**1.25+.012*sin(pi*u)),4,6,two=True)
  grid('N',lambda u,v,c=c:shade(c,.95-.06*v),lambda u,v,x=x:(x+W*u,y-.004-.01*v,z-d-low(u)*v),6,3,two=True)
 tube('W',SHT[1],[(cx-w/2-.05,-.05,z+.02),(cx+w/2+.05,-.05,z+.02)],.034,8);tube('N',goldd,[(cx-w/2,y+.005,z-d+.006),(cx+w/2,y+.005,z-d+.006)],.014,6)
 for k in (-1,1):tube('N',ironc,[(cx+k*w/2,-.03,z-.02),(cx+k*w/2,y+.01,z-d+.005)],.012,5);ball('N',gold,cx+k*(w/2+.07),-.05,z+.02,.046,1,9,6)
def showwin(cx,r,s,sp,seed=0):
 """broad window of small square panes in a blue painted frame, the sill set out with goods"""
 y=T*.62;nx,nz=6,4;g=R.Random(seed)
 for i in range(nx):
  for j in range(nz):
   a,b=cx-r+2*r*i/nx,cx-r+2*r*(i+1)/nx;z0,z1=s+(sp-s)*j/nz,s+(sp-s)*(j+1)/nz;c=g.choice(('ffe39a','ffdf8c','ffeab2','f8d680'))
   for yy,f in ((y,False),(y+.012,True)):q=[(a,yy,z0),(b,yy,z0),(b,yy,z1),(a,yy,z1)];quad('G',c,q[::-1] if f else q)
 for i in range(1,nx):slab('W',BLU[0],cx-r+2*r*i/nx,y,(s+sp)/2,.052 if i%2==0 else .030,.075,sp-s,.010)
 for j in range(1,nz):slab('W',BLU[0],cx,y,s+(sp-s)*j/nz,2*r,.070,.030,.010)
 for yy in (-.035,T+.01):
  for k in (-1,1):slab('W',BLU[1],cx+k*(r+.07),yy,(s+sp)/2,.16,.13,sp-s+.20,.028);slab('W',BLU[2],cx+k*(r+.07),yy-(.05 if yy<0 else -.05),(s+sp)/2,.07,.06,sp-s-.10,.018)
  slab('W',BLU[1],cx,yy,sp+.08,2*r+.36,.15,.17,.03)
 slab('W',SHT[1],cx,.02,s-.045,2*r+.34,.46,.09,.03);slab('W',BLU[1],cx,-.06,s-.16,2*r+.16,.13,.15,.03)
 for k in (-1,0,1):beam3((cx+k*r*.8,-.01,s-.34),(cx+k*r*.8,-.17,s-.09),.07,.07,BLU[0],-.03)
 x=cx-r+.17
 while x<cx+r-.12:   # what stands on the sill
  q=g.randrange(5);Y=.02
  if q==0:jar(x,Y,s,.085,g.uniform(.22,.30),g.choice(('a8562e','5f7a3c','9fb0c4','c9a86a')),.5,1);x+=.24
  elif q==1:
   for k in range(2):c=g.choice(('b8322b','3a6fa8','4f8a4a','8a5aa0'));lathe('N',c,[(0,0),(.05,.005),(.062,.06),(.045,.12),(.018,.16),(.018,.21),(.028,.22),(0,.235)],x+k*.13-.03,Y-.02*k,s,12)
   x+=.31
  elif q==2:folded(x+.05,Y,s,.24,.20,.17,g.choice(('a83a34','2f4a7a','4f6a3c','d9a838')));x+=.33
  elif q==3:lathe('N','b8653a',[(0,0),(.06,0),(.085,.12),(.092,.125),(.075,.13),(0,.11)],x,Y,s,14);tufted(x,Y,s+.13,.10,.12,('4f6b2a','5f7d33','6d8a3c'),16,.13,.07,seed+int(x*9));daisy(x,Y-.05,s+.27,.05,g.choice(('d9534a','f0e6d0','e8b83a')));x+=.27
  else:
   for k in range(3):slab('P',g.choice(('7a2e2a','2f4a7a','35502f','8a6a24')),x+.02,Y,s+.025+k*.05,.22,.16,.046,.008,g.uniform(-.2,.2))
   x+=.30
def shop_high(L,n,skip=(),door=None,deco=None,hang=None,flat=()):
 """flat = closed bays without a frieze shield"""
 H=HALL.H;b=bays(L,n);w=L/n;R0,S0,SP=.92,1.42,2.50;wins=[(i,c) for i,c in enumerate(b) if i not in skip];near=lambda x,g=1.5:door is not None and abs(x-door)<g
 HALL.PLASTER='ebdcb8';HALL.ARCH=0;HALL.DOOR_R,HALL.DOOR_S=1.14,2.36;plaster(L,[(c,R0,S0,SP) for _,c in wins],door,.94,H-.08);HALL.ARCH=.82
 for i,c in wins:showwin(c,R0,S0,SP,i+int(L*7));pelmet(c,2*R0+.56,2.98)
 for i in range(n+1):
  x=-L/2+i*w+(.13 if i==0 else -.13 if i==n else 0)
  if near(x):continue
  slab('W',pick(SHT),x,-.045,(H+.94)/2,.23,.19,H-.96,.035);slab('W',pick(SHT),x,T,(H+.94)/2,.23,.13,H-.96,.03);slab('W',BLU[1],x,-.10,1.07,.29,.12,.16,.03);slab('W',BLU[1],x,-.10,H-.66,.31,.14,.10,.03)
  for k in (-1,1):
   if (i==0 and k<0) or (i==n and k>0):continue
   beam3((x+k*.09,-.05,H-1.00),(x+k*.44,-.05,H-.60),.11,.11,pick(SHT),-.07)
  if 0<i<n:
   if hang:hang(i,x)
   else:lantern(x,-.42,2.30,.90,(0,-.28))
 for i in skip:
  if deco and not near(b[i],1.6):deco(i,b[i])
 for x0,x1 in zip([-L/2+(L/round(L/1.1))*k for k in range(round(L/1.1))],[-L/2+(L/round(L/1.1))*(k+1) for k in range(round(L/1.1))]):   # painted frieze: gold lozenges on blue, one in a cream field
  x=(x0+x1)/2;slab('W',BLUD,x,-.08,H-.42,x1-x0-.01,.17,.36,.012);slab('N',CREAM,x,-.172,H-.42,.66,.025,.235,.012);slab('N','3a5f94',x,-.186,H-.42,.60,.02,.185,.010)
  for k in (-1,0,1):q=.075 if k==0 else .045;c=x+k*.19;quad('N',gold,[(c,-.199,H-.42-q),(c+q,-.199,H-.42),(c,-.199,H-.42+q),(c-q,-.199,H-.42)])
 slab('W',SHT[0],0,-.07,H-.17,L-.02,.26,.16,.04);slab('W',SHT[2],0,-.06,H-.64,L-.02,.17,.09,.025);slab('W',SHT[2],0,T/2,H,L-.02,T+.22,.14,.04)
 m=round(L/.27);q=L/m
 for r_ in (0,1):   # round pantiles in two courses
  for i in range(m):x=-L/2+(i+.5)*q;lathe_dir('C',shade(pick(PAN),rr(.95,1.05)),[(0,0),(q*.50,0),(q*.53,.03),(q*.44,.42),(0,.42)],(x,T+.30-.30*r_,H+.05+.11*r_),(0,-1,.38),10)
 lathe_dir('C',PAN[2],[(0,0),(.105,0),(.11,.02),(.11,L-.06),(0,L-.04)],(-L/2+.02,-.20,H+.31),(1,0,0),12)
 if door is not None:
  for k in (-1,1):slab('W',SHT[1],door+k*1.24,T/2,1.70,.24,T+.18,1.52,.035);slab('W',BLU[1],door+k*1.24,-.10,1.08,.30,.10,.18,.03);beam3((door+k*1.14,T/2,1.94),(door+k*.80,T/2,2.34),.13,.16,SHT[0],-.05)
  slab('W',SHT[0],door,T/2,2.50,2.90,T+.24,.26,.045);pelmet(door,2.9,3.06,n=13)
def shop_corner(high_):
 if not high_:
  for i,(z,h) in enumerate(((0,.30),(.30,.28),(.58,.27))):slab('S',PALE[i],0,0,z+h/2,.60-.06*(i%2),.60-.06*((i+1)%2),h-.012,.05)
  slab('W',SHT[0],0,0,.90,.66,.66,.12,.04)
 else:
  H=HALL.H
  for i in range(10):h=(H-.30-.96)/10;slab('S',shade(PALE[(i*3)%4],rr(.95,1.04)),0,0,.96+(i+.5)*h,.56-.07*(i%2),.56-.07*((i+1)%2),h-.012,.045)
  slab('W',SHT[0],0,0,H-.12,.64,.64,.34,.05);slab('W',BLU[1],0,0,H-.34,.60,.60,.10,.03);lathe('C',PAN[0],[(.48,0),(.49,.03),(.30,.12),(0,.17)],0,0,H+.14,12);lathe('W',SHT[1],[(.09,0),(.12,.05),(.05,.10),(.10,.18),(.07,.27),(0,.32)],0,0,H+.28,12)
