"""Agrenor forges (โรงตีเหล็ก) · Fernvale's forge rebuilt from assets/village-town/forge.webp at the Hotel V5 standard
(create-agrenor-building skill parts: bevelled beams, curved clay shingles, windows, lamps, painted atlas, AO bake), plus one
forge per town that differs from Fernvale and from every other town in colour, structure, size, land plot and decoration
(the variety standard of .claude/skills/create-agrenor-building/references/variety.md, 20 Dec 2026, user: "ควรมีหลายๆแบบ
สำหรับแต่ละเมือง ไม่ให้ซ้ำกัน ทั้งตัวอาคาร เขตที่ดิน ของตกแต่งในพื้นที่ดิน").

Run in a work folder prepared by the skill (paint.png glow.png relief.png ao.so):
  AGRENOR_ATLAS=agrenor-atlas-v1 python3 <repo>/tools/buildings/forge.py <recipe>      → Forge-<recipe>.glb + .site.json (body)
  AGRENOR_ATLAS=agrenor-atlas-v1 python3 <repo>/tools/buildings/forge.py prop <name>   → forge-<name>.glb + .site.json (one yard prop)
  python3 <repo>/tools/buildings/forge.py list                                          → recipes and props
A body's site.json also carries `plot` (land size, boundary, surface, gate side) and `yard` ([prop model, x, z, rot] in the
GLB frame, door side = +z) so a town places the same yard around it. Each yard prop is its own small asset (user rule 16 Dec).

The Fernvale painting, as the map camera sees it (builder frame: Z up, the camera sees the −y side lower left and the +x side
lower right):
  front gable  stone pier and big quoins at the corners, plaster with timbers, an arched plank door under a tiled gable porch on
               two posts with lanterns, stone steps; upper floor half-timber with a shuttered leaded window; an iron bracket
               sign with a hanging anvil off the left corner; timber finial at the peak
  east         an open work shed on posts along the east wall (tiled gable roof, ridge along x): stone back wall, hearth with
               arched ash holes and a glowing fire bed, iron hood and flue, bellows, tools hung on the house wall, flag floor;
               beyond it a lower open bay with a king-post truss for the wood store; a dormer on the main roof above
  roof         red clay shingles, iron straps on the ridge, a big pale stone chimney with two clay pots at the back
  west         a low tiled lean-to store with a shuttered window
Back and west are finished too (the 3D village camera turns four ways)."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import agrenor_parts as ap
from agrenor_parts import *
import kit,market as mk,villager as vl,street as st
from towns3 import hip_roof
from fx_markers import fx
ME=sys.modules[__name__]
MODS=[ap,kit,mk,vl,st,ME]
BASE_COL=dict(wood=ap.wood,oak=ap.oak,dark=ap.dark,wall=ap.wall)
def setcol(**kw):
 """recolour the shared timber / plaster names in every parts module (face() picks the texture by these exact colours)"""
 for m in MODS:
  for k,v in kw.items():
   if hasattr(m,k) or m is ME:setattr(m,k,v)
P_DEFAULT_QUOIN=['e4d6c2','d9c9b2','ede2d0','cdbca4','c8b8a0']
GREEN_SHUT=('707640','565f30','808144','465025')
def shutters(n0,cols):
 """repaint the shutters win() made since mark n0 (its green set) with the recipe's colours"""
 m=dict(zip(GREEN_SHUT,cols))
 for i in range(n0,len(C)):C[i]=m.get(C[i],C[i])
def W(x,y,z,w=.8,sh=True,style='lead'):
 """window with the recipe's shutters"""
 n0=len(C);win(x,y,z,w,sh,style);shutters(n0,P['shut'])
def diamonds(x,y,z,w,h):
 for k in [-1,1]:
  for j in range(-6,7):
   ht=lambda u:z+j*.21+k*u*1.25
   ok=[u for u in np.linspace(-w/2,w/2,61) if z-h/2<=ht(u)<=z+h/2]
   if len(ok)>2:u=(ok[0]+ok[-1])/2;box(x+u,y,ht(u),ok[-1]-ok[0],.016,.022,'874118',k*1.25)
def fbox(x,y,z,w,n=3):
 box(x,y-.16,z,w,.32,.24,oak);box(x,y-.33,z,w+.06,.04,.28,wood)
 for j in range(n):flowers(x-w/2+.2+j*(w-.4)/max(1,n-1),y-.2,z+.22,.42)
P_DEFAULT=dict(shut=('905934','ae6532','965027','5c3622'),quoin=['e4d6c2','d9c9b2','ede2d0','cdbca4','c8b8a0'],brick=['c8955a','b9864e','d4a068','bf8a52','ca9a62'],
 board=['6e9a8e','648f84','78a497','5d877c'],trim='e4e2d6',sign='3d5a86',cloth='b23a2a',accent='3d5a86')
P=dict(P_DEFAULT)
# ======================================================================================  walls
def quoins(x,z0,z1,ax=1,cols=None):
 """big dressed blocks up a corner at local x, on the wall plane y=0 (outside −y), alternating long and short"""
 cols=cols or P['quoin'];z=z0;i=0
 while z<z1-.05:
  hh=min(rr(.32,.4),z1-z);l=.62 if i%2 else .38;q=.38 if i%2 else .62
  box(x-ax*l/2,-.07,z+hh/2,l,.16,hh-.03,pick(cols));box(x-ax*.06,-.07+q/2,z+hh/2,.16,q,hh-.03,pick(cols));z+=hh;i+=1
def brickwall(L,h,holes=(),z0=0):
 """honey brick courses on the wall plane y=0 (outside −y)"""
 z=z0;i=0
 while z<h-.05:
  hh=min(.19,h-z);x=-L/2-(.3 if i%2 else 0)
  while x<L/2:
   a,b=max(x,-L/2),min(x+.6,L/2)
   if b-a>.08 and not any(a<x1 and b>x0 and z<zz1 and z+hh>zz0 for x0,x1,zz0,zz1 in holes):box((a+b)/2,-.035,z+hh/2,b-a-.02,.08,hh-.02,pick(P['brick']))
   x+=.6
  z+=hh;i+=1
def boards(L,z0,z1,holes=()):
 """overlapping painted clapboards on the wall plane y=0 (outside −y)"""
 z=z0
 while z<z1-.02:
  hh=min(.24,z1-z);segs=[(-L/2,L/2)]
  for a,b,c,d in holes:
   if c<z+hh and d>z:segs=[q for s0,s1 in segs for q in ((s0,min(s1,a)),(max(s0,b),s1)) if q[1]-q[0]>.08]
  for s0,s1 in segs:box((s0+s1)/2,-.05,z+hh/2,s1-s0,.05,hh+.03,pick(P['board']),0,-.12)
  z+=hh
 for k in [-1,1]:box(k*(L/2+.04),-.06,(z0+z1)/2,.14,.14,z1-z0,P['trim'])
def ground(kind,L,h,holes,corners=True):
 """ground-floor facing on the wall plane y=0 of the current frame"""
 if kind=='frame':
  ap.frame(L,h,[x for x in P.get('_posts',[-L/2+.5,L/2-.5])],[])
  if corners:
   for k in [-1,1]:quoins(k*(L/2-.02),0,h,k)
 elif kind=='brick':
  stonewall(L,.5,[q for q in holes if q[2]<.5]);brickwall(L,h,holes,.5)
  for k in [-1,1]:quoins(k*(L/2-.02),.5,h,k)
 elif kind=='board':
  stonewall(L,.62,[q for q in holes if q[2]<.62]);boards(L,.62,h,holes)
 else:
  kit.base(kind,L,h,holes)
  if kind=='stone' and corners:
   for k in [-1,1]:quoins(k*(L/2-.02),0,h,k)
def upperf(kind,L,z0,h,posts=(),braces=(),holes=()):
 if kind=='half':mk.half_timber(L,z0,h,posts or [-L/2,L/2],braces)
 elif kind=='board':boards(L,z0,z0+h,holes);box(0,-.09,z0+.05,L+.22,.22,.16,wood)
 elif kind=='brick':brickwall(L,z0+h,holes,z0)
 elif kind=='stone':stonewall(L,z0+h,holes,z0)
 else:kit.upper(kind,L,z0,h,posts or [-L/2,L/2],braces)
# ======================================================================================  pieces
def gable_timbers(L,z,rise,kind='king'):
 """timbers on a plaster gable (wall plane y=0, outside −y): tie beam, king post, struts or a cross"""
 box(0,-.1,z+.05,L+.2,.22,.22,wood)
 if kind=='none':return
 box(0,-.1,z+rise/2+.05,.2,.2,rise-.3,wood)
 if kind=='king':
  for k in [-1,1]:box(k*L/4,-.12,z+rise/2,L/2,.2,.2,wood,-k*rise/(L/2))
  for k in [-1,1]:box(k*L*.28,-.1,z+rise*.22,.18,.2,rise*.4,wood)
 else:   # 'cross' : saltire braces under a collar
  box(0,-.1,z+rise*.55,L*.42,.2,.2,wood)
  for k in [-1,1]:box(0,-.11,z+rise*.27,L*.46,.18,.18,wood,k*rise*.5/(L*.46))
def gable_fill(L,z,rise,mat):
 """cover a gable wall (plane y=0, outside −y): coursed stone or upright planks with a tie beam"""
 if mat=='stone':
  n=int(rise/.34)
  for i in range(n):
   zz=z+.17+i*.34;hw=L/2*(1-(i+.5)/n)-.1;m=max(1,int(2*hw/.6))
   for j in range(m):box(-hw+(j+.5)*2*hw/m,-.1,zz,2*hw/m-.04,.12,.31,pick(rock))
 else:
  m=int(L/.24)
  for j in range(m):
   x=-L/2+(j+.5)*L/m;h=rise*(1-abs(x)/(L/2))-.05
   if h>.1:box(x,-.06,z+h/2,L/m-.02,.06,h,pick(['5a3e2a','4e3424','63452e','553a26']))
 box(0,-.12,z+.05,L+.2,.2,.22,wood)
def finial(x,y,z,tall=1.0):
 box(x,y,z+.2*tall,.3,.3,.5*tall,oak);box(x,y,z+.5*tall,.4,.4,.1,wood)
 cyl(x,y,z+.7*tall,.12,.3*tall,oak,8,.6);gem(x,y,z+.92*tall,.12,wood)
def ridge_straps(L,top,along='y'):
 """the painting's iron straps over the ridge every metre or so"""
 for t in np.linspace(-L/2+.4,L/2-.4,max(2,int(L/1.1))):
  if along=='y':box(0,t,top+.16,.9,.08,.05,iron);gem(0,t,top+.21,.04,iron)
  else:box(t,0,top+.16,.08,.9,.05,iron);gem(t,0,top+.21,.04,iron)
def stone_chimney(cx,cy,z0,top,CW=1.15,pots=2,cols=None):
 """square chimney of dressed blocks (alternate courses), coping slab, clay pots and smoke"""
 cols=cols or P['quoin'];z=z0;i=0
 while z<top-.05:
  hh=rr(.27,.34)
  for side in range(4):
   n=3 if (i+side)%2 else 2;xs=np.linspace(-CW/2,CW/2,n+1)
   for a,b in zip(xs,xs[1:]):
    u,v=(a+b)/2,-CW/2+.07;w=b-a-.03;c=pick(cols)
    if side==0:box(cx+u,cy+v,z+hh/2,w,.16,hh-.03,c)
    elif side==1:box(cx-v,cy+u,z+hh/2,.16,w,hh-.03,c)
    elif side==2:box(cx-u,cy-v,z+hh/2,w,.16,hh-.03,c)
    else:box(cx+v,cy-u,z+hh/2,.16,w,hh-.03,c)
  box(cx,cy,z+hh/2,CW-.2,CW-.2,hh,cols[0]);z+=hh;i+=1
 box(cx,cy,z+.07,CW+.18,CW+.18,.14,cols[-1])
 for k in ([-1,1] if pots==2 else [0]):
  px=cx+k*.26;cyl(px,cy,z+.38,.2,.5,pot,12,.85);cyl(px,cy,z+.66,.21,.08,'9a5530',12);cyl(px,cy,z+.69,.13,.04,dark,10)
 if not pots:
  for i in [-1,1]:
   for j in [-1,1]:box(cx+i*.32,cy+j*.32,z+.45,.08,.08,.6,iron)
  box(cx,cy,z+.78,.85,.85,.08,iron)
 fx('smoke',cx+(.26 if pots==2 else 0),cy,z+.8,r=.45)
 return z
def anvil_shape(x,y,z,s=1.0,c=None):
 """anvil silhouette along x: foot, waist, face, tapering horn, heel"""
 c=c or iron
 box(x,y,z+.07*s,.5*s,.34*s,.14*s,c);box(x,y,z+.22*s,.26*s,.2*s,.18*s,c)
 box(x+.05*s,y,z+.38*s,.62*s,.26*s,.14*s,c)
 solid([(x+.36*s,y-.12*s,z+.31*s),(x+.36*s,y+.12*s,z+.31*s),(x+.36*s,y+.12*s,z+.45*s),(x+.36*s,y-.12*s,z+.45*s)],
       [(x+.68*s,y-.02*s,z+.42*s),(x+.68*s,y+.02*s,z+.42*s),(x+.68*s,y+.02*s,z+.45*s),(x+.68*s,y-.02*s,z+.45*s)],c)
 box(x-.31*s,y,z+.4*s,.12*s,.2*s,.1*s,c)
def bracket_sign(x,y,z,out=1.6,kind='anvil'):
 """iron bracket off a wall corner along −x at height z: scroll brace, chains and a hanging anvil (or a board)"""
 box(x-out/2,y,z,out,.07,.08,iron);box(x-.05,y,z-.42,.08,.08,.9,iron)
 for i in range(8):a=i*pi/14;box(x-.3-.3*cos(a),y,z-.18-.24*sin(a),.05,.05,.05,iron)
 box(x-.7,y,z-.32,.95,.05,.05,iron,.5)
 for i in range(5):gem(x-.15-i*.3,y,z+.06,.035,iron)
 gem(x-out,y,z,.07,iron)
 bx=x-out*.66
 for k in [-1,1]:
  for j in range(4):gem(bx+k*.28,y,z-.1-j*.1,.03,iron)
 if kind=='anvil':
  anvil_shape(bx-.46,y,z-1.2,1.45,'3a3436');box(bx,y,z-.55,.85,.05,.05,iron)
  gem(bx,y,z-.4,.05,brass)
 else:
  box(bx,y,z-.8,1.0,.08,.75,P['sign']);box(bx,y,z-.4,1.1,.12,.08,oak);box(bx,y,z-1.2,1.1,.12,.08,oak)
  anvil_shape(bx-.25,y-.07,z-1.05,.75,'3a3436');anvil_shape(bx-.25,y+.07,z-1.05,.75,'3a3436')
def wall_sign(x,y,z,w=1.5):
 """carved and painted board fixed flat to the wall (Nuleth: signs do not hang because of the wind)"""
 box(x,y-.06,z,w,.1,.62,P['sign']);box(x,y-.12,z+.34,w+.12,.08,.1,oak);box(x,y-.12,z-.34,w+.12,.08,.1,oak)
 for k in [-1,1]:box(x+k*(w/2+.05),y-.12,z,.1,.08,.78,oak)
 anvil_shape(x-.32,y-.13,z-.22,.95,'3a3436')
 for k in [-1,1]:gem(x+k*.55,y-.14,z,.05,gold)
def porch(x,kind,H1):
 """entrance on the front wall plane y=0 at local x: door + porch of the recipe"""
 door(x,0,False,0)
 if kind=='gable':   # tiled gable porch on two posts (the painting)
  PW,PD,PZ,PS=3.0,1.8,2.85,.95
  for k in [-1,1]:
   box(x+k*1.3,-PD+.12,PZ/2,.26,.26,PZ,wood);box(x+k*1.3,-PD+.12,.15,.42,.42,.3,pick(rock));place("post",x+k*1.3,-PD+.12,.3,.3)
   box(x+k*1.3,-PD/2,PZ-.06,.22,PD+.2,.22,wood);box(x+k*1.3,-PD+.45,PZ-.4,.12,.55,.12,wood,0,.9)
   lamp(x+k*1.3,-PD-.02,PZ-.75)
  box(x,-PD+.12,PZ+.05,PW-.2,.22,.2,wood)
  axis(ap.X+ap.A*x-ap.B*(-PD/2),ap.Y+ap.B*x+ap.A*(-PD/2),round(atan2(ap.B,ap.A)/(pi/2)))
  roof(PW,PD+.5,PZ+.1,PS,.3)
  sv=(ap.X,ap.Y,round(atan2(ap.B,ap.A)/(pi/2)))
  axis(ap.X+ap.A*0-ap.B*(-PD/2-.2),ap.Y+ap.B*0+ap.A*(-PD/2-.2),sv[2]);kit.gable(PW-.3,PZ+.15,PS*(PW-.3)/2,c=wall)
  box(0,-.12,PZ+.25,PW-.3,.2,.2,wood);box(0,-.12,PZ+.15+PS*(PW-.3)/4,.16,.16,PS*(PW-.3)/2-.2,wood)
  return sv
 if kind=='hood':
  for k in [-1,1]:box(x+k*1.0,-.62,2.98,.14,1.25,.16,wood);box(x+k*1.0,-.42,2.6,.12,.5,.12,wood,0,-1.2)
  sv=(ap.X,ap.Y,round(atan2(ap.B,ap.A)/(pi/2)))
  axis(ap.X+ap.A*x-ap.B*(-.6),ap.Y+ap.B*x+ap.A*(-.6),sv[2]);roof(2.4,1.4,3.05,.8,.3)
  axis(*sv);lamp(x-1.3,-.5,2.25);lamp(x+1.3,-.5,2.25);return sv
 if kind=='closed':   # Nuleth: an enclosed entry porch against the wind, its own door in front
  sv=(ap.X,ap.Y,round(atan2(ap.B,ap.A)/(pi/2)))
  axis(ap.X+ap.A*x-ap.B*(-1.0),ap.Y+ap.B*x+ap.A*(-1.0),sv[2])
  kit.wallbox(0,0,1.45,2.6,2.0,2.9,c=wall);place("wall",0,0,2.7,2.1)
  axis(ap.X+ap.A*0-ap.B*(-1.0),ap.Y+ap.B*0+ap.A*(-1.0),sv[2]);kit.logwall(2.6,.5,2.9,[(-.6,.6,0,2.4)]);stonewall(2.6,.5,[(-.6,.6,0,2.4)])
  for i in range(6):box(-.45+i*.18,-.14,1.25,.16,.07,2.2,pick(['5a3a28','4a3020','63412c']))
  box(0,-.18,2.45,1.5,.24,.2,wood);lamp(-.95,-.45,2.15);gem(.3,-.2,1.2,.06,iron)
  trigger("main",0,-.62);site['doors'][-2:-1]=[]   # the inner door's trigger moves out to the porch door
  axis(ap.X+ap.A*0-ap.B*(1.0),ap.Y+ap.B*0+ap.A*(1.0),sv[2]);roof(3.0,2.4,2.9,1.4,.3)
  axis(ap.X+ap.A*0-ap.B*(-1.0-.0),ap.Y+ap.B*0+ap.A*(-1.0),sv[2])
  axis(*sv);return sv
 if kind=='arch':   # stone round arch around the door (Palfren / Noluth)
  for i in range(13):
   a=i*pi/12;box(x+1.2*cos(a),-.18,2.38+1.2*sin(a)*.9,.42,.3,.36,pick(P['quoin']))
  for k in [-1,1]:
   for i in range(7):box(x+k*1.2,-.18,.2+i*.33,.46,.32,.31,pick(P['quoin']))
  lamp(x-1.65,-.5,2.3);return (ap.X,ap.Y,round(atan2(ap.B,ap.A)/(pi/2)))
 lamp(x-1.25,-.5,2.25);return (ap.X,ap.Y,round(atan2(ap.B,ap.A)/(pi/2)))
def tool_wall(L,z=1.2):
 """tools hung on a board along a wall plane y=0 (outside −y): tongs, hammers, horseshoes, a file rack"""
 box(0,-.05,z+.55,L,.06,.12,wood);box(0,-.05,z-.25,L,.06,.12,wood)
 x=-L/2+.25
 while x<L/2-.2:
  k=R.random()
  if k<.35:   # tongs: two long jaws crossed near the top
   for s in [-1,1]:box(x+s*.03,-.12,z+.05,.035,.035,1.0,iron,0,0);box(x+s*.05,-.12,z-.5,.05,.04,.16,iron)
   gem(x,-.12,z+.6,.04,iron);x+=.24
  elif k<.65:   # hammer
   box(x,-.12,z+.05,.05,.05,.7,oak);box(x,-.12,z+.42,.2,.09,.09,iron);gem(x,-.08,z+.55,.03,iron);x+=.26
  elif k<.85:   # horseshoes on a peg row
   for j in range(3):horseshoe(x,-.12,z+.3-j*.26,.8)
   x+=.3
  else:   # file and rasp rack
   box(x+.12,-.1,z+.15,.3,.06,.08,oak)
   for j in range(4):box(x+.02+j*.07,-.13,z-.1,.03,.02,.45,'5a5a60')
   x+=.34
def hearth(hx,hy,w=2.0,d=1.3,back=True,kind='stone'):
 """smith's hearth against a back wall behind it (+y): stone block with arched ash holes, glowing fire bed, iron hood and flue,
 bellows on the left. Returns the flue top height stub (z where the flue leaves the hood)."""
 cols=P['quoin'] if kind=='stone' else P['brick']
 for i in range(3):
  z=.15+i*.28
  for j in range(int(w/.45)):box(hx-w/2+.22+j*w/int(w/.45),hy-d/2+.06,z,w/int(w/.45)-.03,.14,.26,pick(cols))
 box(hx,hy,.42,w-.04,d-.1,.84,pick(cols))
 for k in [-1,1]:
  ax_=hx+k*w/4;box(ax_,hy-d/2-.02,.26,.34,.04,.3,'241a18')
  for i in range(7):a=i*pi/6;gem(ax_+.17*cos(a),hy-d/2-.04,.41+.13*sin(a),.035,pick(cols))
 box(hx,hy,.9,w+.1,d+.06,.12,pick(cols))
 box(hx,hy+.05,.97,w-.5,d-.5,.05,'2a2426');box(hx,hy+.1,.99,w*.45,d*.35,.04,'ffbc39')
 for i in range(34):gem(hx+rr(-w/2+.3,w/2-.3),hy+rr(-d/2+.28,d/2-.28),1.0+rr(0,.05),rr(.05,.1),pick(['ffbc39','e06030','e06030','c84a24','2a2426','3a3032','2a2426']))
 lamps.append(pt(hx,hy,1.35))
 fx('fire',hx,hy,1.05,r=.65)
 for k in [-1,1]:
  for i in range(3):box(hx+k*(w/2-.12),hy+.1,1.08+i*.24,.24,d-.3,.22,pick(cols))
 if back:   # glowing fire box in the back wall: an arch of blocks with light inside
  box(hx,hy+d/2-.08,1.45,1.0,.08,.75,'ffbc39')
  for i in range(9):a=i*pi/8;box(hx+.62*cos(a),hy+d/2-.12,1.55+.42*sin(a),.24,.18,.2,pick(cols))
  for k in [-1,1]:box(hx+k*.62,hy+d/2-.12,1.25,.24,.18,.6,pick(cols))
 # hood: four-sided iron funnel on chains, then the flue
 solid([(hx-w/2+.1,hy-d/2+.05,1.95),(hx+w/2-.1,hy-d/2+.05,1.95),(hx+w/2-.1,hy+d/2,1.95),(hx-w/2+.1,hy+d/2,1.95)][::-1],
       [(hx-.25,hy+d/2-.45,2.7),(hx+.25,hy+d/2-.45,2.7),(hx+.25,hy+d/2,2.7),(hx-.25,hy+d/2,2.7)][::-1],'463c3e')
 box(hx,hy-d/2+.06,1.98,w-.1,.06,.08,'2c2426')
 for k in [-1,1]:box(hx+k*(w/2-.15),hy-d/2+.1,2.3,.03,.03,.7,iron)
 place("hearth",hx,hy,w+.1,d+.1)
 # bellows: two boards and a leather fold on a frame at the left end
 bx=hx-w/2-.45
 box(bx,hy,.45,.6,.6,.9,wood);box(bx,hy-.05,1.0,.22,.9,.06,oak,0,.1);box(bx,hy-.05,1.25,.22,.9,.06,oak,0,-.05)
 box(bx,hy-.05,1.12,.2,.85,.2,'6a4028');box(bx,hy-.6,1.3,.06,.06,.5,oak,.4);cyl(bx,hy+.5,1.1,.05,.3,iron,6)
 place("bellows",bx,hy,.7,.7)
 return hy+d/2-.22
def flue(x,y,z0,z1):
 cyl(x,y,(z0+z1)/2,.17,z1-z0,'463c3e',10);cyl(x,y,z1+.1,.26,.2,'463c3e',10,.7);gem(x,y,z1+.3,.18,'2c2426')
 for z in np.arange(z0+.6,z1,.9):cyl(x,y,z,.19,.05,iron,10)
 fx('smoke',x,y,z1+.4,r=.35)
def flags(x0,x1,y0,y1,z=.13):
 """flag floor of the work shed"""
 box((x0+x1)/2,(y0+y1)/2,.06,x1-x0,y1-y0,.12,rock[1])
 nx,ny=max(1,int((x1-x0)/.62)),max(1,int((y1-y0)/.62))
 for i in range(nx):
  for j in range(ny):box(x0+(i+.5)*(x1-x0)/nx+rr(-.03,.03),y0+(j+.5)*(y1-y0)/ny,z,(x1-x0)/nx-.05,(y1-y0)/ny-.05,.04,pick(rock))
def post(x,y,z1,base=True,c=None):
 box(x,y,z1/2,.24,.24,z1,c or wood)
 if base:box(x,y,.12,.38,.38,.24,pick(rock))
 place("post",x,y,.34,.34)
def knee(x,y,z,dx=0,dy=0):
 """knee brace from a post at (x,y) up to the beam, leaning toward (dx,dy)"""
 st.beam((x,y,z-.75),(x+dx*.7,y+dy*.7,z-.05),.07,wood)
def truss(L,z,rise,open_=True):
 """king-post truss on the plane y=0 of the current frame: tie beam, king post, rafters, struts"""
 box(0,0,z,L+.25,.22,.22,wood);box(0,0,z+rise/2,.2,.2,rise,wood)
 for k in [-1,1]:
  st.beam((k*(L/2+.1),0,z),(0,0,z+rise),.1,wood);st.beam((k*.08,0,z+.2),(k*L*.3,0,z+rise*.38),.07,wood)
 if not open_:kit.gable(L-.1,z+.1,rise-.15,c=wall)
# ======================================================================================  work sheds
def shed(r):
 """the open work shed on the east side of the house, from x0 = east wall; its own roof, hearth, posts, floor, second bay"""
 S_=r['shed'];kind=S_.get('kind','gable');x0=HX/2;sw,sd,y0=S_['w'],S_['d'],S_.get('y',-HY/2+.3);hs,ss=S_.get('eave',3.0),S_.get('slope',.8)
 y1=y0+sd;xc=x0+sw/2;yc=(y0+y1)/2;x1=x0+sw
 axis();flags(x0,x1,y0,y1)
 # back wall (+y) of stone, faced inside and out
 bw=S_.get('back','stone');axis()
 if kind!='awning':
  box(xc,y1-.15,hs/2,sw,.3,hs,pick(rock));place("wall",xc,y1-.15,sw,.4)
  axis(xc,y1,2);(brickwall if bw=='brick' else stonewall)(sw,hs) if bw!='log' else kit.logwall(sw,0,hs,[])
  axis(xc,y1-.3,0);(brickwall if bw=='brick' else stonewall)(sw,hs) if bw!='log' else kit.logwall(sw,0,hs,[])
 axis()
 # posts on the open sides
 front=S_.get('posts',[x0+sw*.48,x1-.15])
 for x in front:post(x,y0+.15,hs)
 if kind in ('gable','mono','awning'):post(x1-.15,y1-.35,hs)
 if kind=='arcade':   # stone piers and round arches instead of timber posts (front and east end)
  pass
 box((x0+x1)/2,y0+.15,hs-.08,sw+.1,.26,.24,wood);box(x1-.15,yc,hs-.08,.26,sd,.24,wood)
 for x in front:knee(x,y0+.15,hs-.1,-1,0);knee(x,y0+.15,hs-.1,1,0)
 knee(x1-.15,y0+.15,hs-.1,0,1)
 # roof
 if kind=='gable' and S_.get('ridge','y')=='y':   # ridge along y: the open gable faces the front and frames the hearth
  axis(xc,yc-.1,0);roof(sw+.5,sd+.8,hs-ss*.3,ss,.32)
  top=hs+ss*sw/2
  axis(xc,y0+.12,0);truss(sw-.1,hs,ss*sw/2-.15,True)
  for k in [-1,1]:box(k*(sw/2-.05),-.05,hs-.55,.1,.1,.8,wood,0,0)
  if S_.get('finial',True):axis();finial(xc,y0-.45,top+.1,1.0)
 elif kind=='gable':
  axis(xc+.15,yc,1);roof(sd+.7,sw+.55,hs-ss*.35,ss,.32)
  top=hs+ss*sd/2
  axis(x1+.13,yc,1);truss(sd-.1,hs,ss*sd/2-.2,S_.get('open_end',True))
  if S_.get('finial',True):axis();finial(x1+.35,yc,top+.25,.9)
 elif kind=='mono':
  # high edge on the house wall, eave on the east: a single slope rising toward −x
  top=hs+ss*(sw+.45);axis(x0,yc,0);_mono_x(sw+.45,sd+.7,hs,ss)
 elif kind=='awning':
  top=hs+.4
  cols=[P['cloth'],'f1e3c0']
  n=int(sw/.45)
  for i in range(n):
   u=x0+(i+.5)*sw/n
   for j in range(4):
    v=y0-.3+(j+.5)*(sd+.4)/4
    box(u,v,hs+.35-.15*abs(j-1.5),sw/n+.004,(sd+.4)/4+.01,.04,cols[i%2],0,(.15 if j<2 else -.15))
  for x in [x0+.1,x1]:box(x,yc,hs+.12,.12,sd+.4,.1,wood)
  for i in range(n):box(x0+(i+.5)*sw/n,y0-.33,hs+.05,sw/n*.92,.04,.28,cols[i%2])
 # hearth against the back wall
 if S_.get('hearth_at','wall')=='wall':
  # against the house wall, facing east: the map camera looks in through the open front and sees the fire
  axis(x0+.95,yc+S_.get('hy',0),1)
  fz=hearth(0,0,S_.get('hw',2.0),1.3,kind!='awning',S_.get('hearth','stone'))
  flue(0,fz,2.7,max(top,H)+1.5)
  axis(xc,y1-.3,0);tool_wall(sw-1.2,1.25);lamp(sw/2-.5,-.35,2.3)
 else:
  hx=x0+S_.get('hx',sw*.5);hy=y1-.3-.65
  fz=hearth(hx,hy,S_.get('hw',2.0),1.3,kind!='awning',S_.get('hearth','stone'))
  flue(hx,fz,2.7,top+1.1 if kind!='awning' else hs+2.2)
  axis(x0+.02,yc,1);tool_wall(sd-1.0,1.25)
  axis(x0+.02,yc,1);lamp(-(sd/2-.45),-.35,2.2)
 axis()
 # a second, lower open bay further east (the painting's wood store) with its own small roof and truss
 b=S_.get('bay')
 if b:
  bx0,bx1=x1,x1+b['w'];bh=b.get('eave',hs-.45);by0=y0+b.get('dy',.25);by1=by0+b.get('d',sd-.5);byc=(by0+by1)/2
  for x,y in [(bx1-.15,by0+.15),(bx1-.15,by1-.15)]:post(x,y,bh)
  box(bx1-.15,byc,bh-.08,.26,by1-by0,.24,wood);box((bx0+bx1)/2,by0+.15,bh-.08,bx1-bx0,.24,.22,wood);box((bx0+bx1)/2,by1-.15,bh-.08,bx1-bx0,.24,.22,wood)
  knee(bx1-.15,by0+.15,bh-.1,-1,0);knee(bx1-.15,by1-.15,bh-.1,-1,0);knee(bx1-.15,by0+.15,bh-.1,0,1);knee(bx1-.15,by1-.15,bh-.1,0,-1)
  axis();box((bx0+bx1)/2,by1-.1,bh/2-.2,bx1-bx0-.2,.12,bh-.5,pick(st.planks))
  for i in range(int((bx1-bx0)/.28)):box(bx0+.15+i*.28,by1-.17,bh/2-.2,.24,.04,bh-.55,pick(st.planks))
  bs=b.get('slope',.75)
  axis((bx0+bx1)/2+.1,byc,1);roof(by1-by0+.6,bx1-bx0+.3,bh-bs*.3,bs,.3)
  axis(bx1+.05,byc,1);truss(by1-by0-.1,bh,bs*(by1-by0)/2-.2,True)
  axis()
 return top
def _mono_x(run,ln,z,s):
 """single slope along x in the current frame: eave at x=run (height z), rising toward x=0 by s per metre, length ln along y"""
 box(run/2,0,z+s*run/2,run,ln,.21,wood,-s)
 n=ceil(run/.32);a=run/n;m=ceil(ln/.32);b=ln/m
 for i in range(n):
  u=(i+.5)*a
  for j in range(m+i%2):
   v=(j+.5-i%2*.5)*b-ln/2;h=b
   if i%2 and j in (0,m):h=b/2;v-=copysign(b/4,v)
   box(run-u,v,z+s*u+.148,a+.038,h-.009,.108,pick(red),-(s-.135))
 box(run,0,z-.08,.18,ln+.1,.24,dark);box(run+.04,0,z-.04,.154,ln+.18,.111,'4a352e')
 for j in [-1,1]:box(run/2,j*(ln/2+.04),z+s*run/2,run+.14,.17,.3,oak,-s)
def store(r):
 """low lean-to store on the west wall (the painting's left): tiled single slope, plank front, shuttered window"""
 L_=r['store'];lw,ly0,ly1=L_.get('w',2.3),L_.get('y0',-HY/2+.9),L_.get('y1',1.2);lh=L_.get('eave',2.3);ls=L_.get('slope',.55)
 x0=-HX/2-lw;yc=(ly0+ly1)/2;D=ly1-ly0
 axis();kit.wallbox(x0+lw/2,yc,(lh+.2)/2,lw,D,lh+.2,c=wall);place("wall",x0+lw/2,yc,lw+.3,D+.3)
 axis(-HX/2,yc,2);_mono_x(lw+.4,D+.5,lh,ls)
 mat=L_.get('wall','plank')
 for fr,LL in [((x0+lw/2,ly0,0),lw),((x0,yc,3),D),((x0+lw/2,ly1,2),lw)]:
  axis(*fr)
  if mat=='plank':
   stonewall(LL,.45,[])
   for i in range(int(LL/.26)):box(-LL/2+.13+i*LL/int(LL/.26),-.05,.45+(lh-.45)/2,LL/int(LL/.26)-.02,.06,lh-.45,pick(st.planks))
   box(0,-.09,lh-.1,LL+.1,.12,.16,wood);box(0,-.09,1.3,LL+.1,.1,.12,wood)
   for k in [-1,1]:box(k*LL/2,-.1,lh/2,.18,.18,lh,wood)
  else:ground(mat,LL,lh,[],False)
 axis(x0+lw/2,ly0,0);W(.15,0,1.45,.55,True,'roof')
 axis(x0,yc,3);W(0,0,1.45,.55,True,'roof')
# ======================================================================================  the forge
def forge(r):
 global HX,HY,H,FL,S
 R.seed(r.get('seed',1));rand.seed(r.get('seed',1));kit.style(r.get('style','fernvale'))
 if r.get('tiles'):set_tiles(list(r['tiles']))
 for c in P_DEFAULT_QUOIN+list(r.get('pal',{}).get('quoin',[]))+list(r.get('chim_c') or []):
  if c not in rock:rock.append(c)
 P.clear();P.update(P_DEFAULT);P.update(r.get('pal',{}))
 setcol(**{k:r['col'].get(k,BASE_COL[k]) for k in BASE_COL} if r.get('col') else BASE_COL)
 HX,HY,H,S=r['w'],r['d'],r['eave'],r['slope'];one=r.get('storeys',2)==1;FL=H if one else r.get('fl',2.85)
 bk,up=r.get('base','frame'),r.get('upper','half');ridge=r.get('ridge','y');hip=r.get('hip')
 plinth=r.get('plinth',0)
 # ---- body and roof ----
 axis();kit.wallbox(0,0,H/2,HX,HY,H,c=wall);place("wall",0,0,HX+.3,HY+.3)
 L_ridge=HY if ridge=='y' else HX;SPAN=HX if ridge=='y' else HY
 top=H+S*SPAN/2
 if hip:   # curved-shingle hip roof (villager.py), slope S on all four sides
  o=.42
  if HX<=HY:axis();top=vl.hip(HX+2*o,HY+2*o,H-S*o,S)
  else:axis(0,0,1);top=vl.hip(HY+2*o,HX+2*o,H-S*o,S)
  axis()
 elif ridge=='y':
  axis();roof(HX+.7,HY+.9,H-S*.35,S,.34)
  if r.get('flare'):mk.flare(HX+.7,HY+.9,H-S*.35,*r['flare'])
  for fr in [(0,-HY/2,0),(0,HY/2,2)]:axis(*fr);kit.gable(HX,H,S*HX/2,c=r.get('gable_c') and pick(rock) or None)
 else:
  axis(0,0,1);roof(HY+.7,HX+.9,H-S*.35,S,.34)
  for fr in [(HX/2,0,1),(-HX/2,0,3)]:axis(*fr);kit.gable(HY,H,S*HY/2)
 gm=r.get('gable_mat')
 if gm and not hip:
  for fr in ([(0,-HY/2,0),(0,HY/2,2)] if ridge=='y' else [(HX/2,0,1),(-HX/2,0,3)]):axis(*fr);gable_fill(SPAN,H,S*SPAN/2,gm)
 if not hip:
  axis();ridge_straps(L_ridge+.6,top,ridge)
  if r.get('finials',True):
   for k in [-1,1]:
    if ridge=='y':finial(0,k*(HY/2+.5),top-.05,1.15)
    else:finial(k*(HX/2+.5),0,top-.05,1.15)
 # ---- walls: front (−y), east (+x), back (+y), west (−x) ----
 dx=r.get('door_x',-.7);fw=r.get('front_windows',[-.2]);gw=r.get('ground_windows',[])
 holes=[(dx-1.0,dx+1.0,0,3.2)]+[(x-.55,x+.55,.95,2.3) for x in gw]
 P['_posts']=r.get('front_posts',[-HX/2+.45,dx-1.25,dx+1.25,HX/2-.45])
 axis(0,-HY/2,0);ground(bk,HX,FL,holes)
 for x in gw:W(x,0,1.65,.62,True,'lead');fbox(x,-.2,1.0,1.2)
 if not one:
  upperf(up,HX,FL+.1,H-FL-.1,r.get('upper_posts',[-HX/2,-1.3,1.3,HX/2]),r.get('upper_braces',[(-1.95,1),(1.95,-1)]),[(x-.6,x+.6,FL+.6,FL+1.9) for x in fw])
  box(0,-.12,FL+.04,HX+.3,.3,.24,wood)
  for i in range(int(HX/.6)):box(-HX/2+.3+i*(HX-.6)/max(1,int(HX/.6)-1),-.24,FL-.08,.14,.24,.14,oak)
 for x in fw:W(x,0,(FL+1.2) if not one else 1.65,.9,True,'roof');diamonds(x,-.27,(FL+1.2) if not one else 1.65,.9,.78);fbox(x,-.2,(FL+.58) if not one else 1.0,1.35)
 if ridge=='y' and not hip:
  axis(0,-HY/2,0);gable_timbers(HX,H,S*HX/2,r.get('gable','king'))
  if r.get('gable_window',True):W(0,0,H+S*HX/4+.1,.5,False,'roof')
 sv=porch(dx,r.get('porch','gable'),FL);axis(0,-HY/2,0)
 sg=r.get('sign','bracket')
 if sg in ('bracket','board'):axis();bracket_sign(-HX/2-.12,-HY/2+.25,(FL+1.5) if not one else H-.4,2.0,'anvil' if sg=='bracket' else 'board')
 elif sg=='wall':axis(0,-HY/2,0);wall_sign(dx+2.2 if dx<0 else dx-2.2,0,FL-.35 if not one else 2.9)
 # east wall (behind/above the shed)
 axis(HX/2,0,1);ew=r.get('east_windows',[2.4])
 ground(bk,HY,FL,[(y-.55,y+.55,.95,2.3) for y in ew],True)
 for y in ew:W(y,0,1.65,.6,True,'lead')
 if not one:
  upperf(up,HY,FL+.1,H-FL-.1,[-HY/2,-1.4,1.4,HY/2],[],[(y-.55,y+.55,FL+.6,FL+1.9) for y in r.get('east_up',[-1.6,1.6])])
  box(0,-.12,FL+.04,HY+.3,.3,.24,wood)
  for y in r.get('east_up',[-1.6,1.6]):W(y,0,FL+1.3,.6,True,'lead')
 if ridge=='x' and not hip:axis(HX/2,0,1);gable_timbers(HY,H,S*HY/2,r.get('gable','king'))
 # back
 axis(0,HY/2,2);bwn=r.get('back_windows',[-1.6,1.6]);bdx=r.get('back_door',1.9)
 ground(bk,HX,FL,[(x-.55,x+.55,.95,2.3) for x in bwn]+([(bdx-.7,bdx+.7,0,2.6)] if bdx is not None else []))
 for x in bwn:
  if bdx is None or abs(x-bdx)>1.2:W(x,0,1.65,.6,True,'lead')
 if bdx is not None:kit.side_door(bdx);site['doors'][-1]['role']='back' if site['doors'] else None
 if not one:
  upperf(up,HX,FL+.1,H-FL-.1,[-HX/2,-1.3,1.3,HX/2],[(-1.95,1),(1.95,-1)],[(x-.55,x+.55,FL+.6,FL+1.9) for x in [-1.1,1.1]])
  box(0,-.12,FL+.04,HX+.3,.3,.24,wood)
  for x in [-1.1,1.1]:W(x,0,FL+1.3,.6,True,'lead')
 if ridge=='y' and not hip:axis(0,HY/2,2);gable_timbers(HX,H,S*HX/2,r.get('gable','king'))
 # west
 axis(-HX/2,0,3);wwn=r.get('west_windows',[-2.2,0,2.2])
 ground(bk,HY,FL,[(y-.55,y+.55,.95,2.3) for y in wwn])
 for y in wwn:W(y,0,1.65,.6,True,'lead')
 if not one:
  upperf(up,HY,FL+.1,H-FL-.1,[-HY/2,-1.4,1.4,HY/2],[],[(y-.55,y+.55,FL+.6,FL+1.9) for y in [-1.6,1.6]])
  box(0,-.12,FL+.04,HY+.3,.3,.24,wood)
  for y in [-1.6,1.6]:W(y,0,FL+1.3,.6,True,'lead')
 if ridge=='x' and not hip:axis(-HX/2,0,3);gable_timbers(HY,H,S*HY/2,r.get('gable','king'))
 # ---- dormers on the east slope (ridge y) or the front slope (ridge x) ----
 for d in r.get('dormers',[]):
  if ridge=='y':
   xf=HX/2-.55;DZ=H+S*.55-.15;axis(xf-.97,d,1);dormer(0,0,DZ,'roof');axis(xf-1.02,d,1);roof(2.3,2.0,DZ+1.32-.95*.4,.95,.3)
  else:
   yf=-HY/2+.55;DZ=H+S*.55-.15;axis(d,yf+.97,0);dormer(0,0,DZ,'roof');axis(d,yf+1.02,0);roof(2.3,2.0,DZ+1.32-.95*.4,.95,.3)
 axis()
 # ---- chimney ----
 ch=r.get('chimney')
 if ch:
  cx,cy,cw=ch[0],ch[1],ch[2] if len(ch)>2 else 1.2
  de=(HX/2-abs(cx)) if ridge=='y' else (HY/2-abs(cy))
  if hip:de=min(HX/2-abs(cx),HY/2-abs(cy))
  rz=H+S*de
  stone_chimney(cx,cy,rz-.6,top+ch[3] if len(ch)>3 else top+1.3,cw,ch[4] if len(ch)>4 else 2,P['quoin'] if r.get('chim_c') is None else r['chim_c'])
 # ---- shed, store, extras ----
 if r.get('shed'):shed(r)
 if r.get('store'):store(r)
 for ex in r.get('extras',[]):EXTRAS[ex[0]](r,*ex[1:])
 axis()
 # ivy / climbing green on a corner, flower boxes, rough stones
 if r.get('ivy'):
  axis(0,-HY/2,0)
  for j in range(7):flowers(-HX/2+.25+.08*sin(j),-.25,.35+j*.3,.5)
 axis()
# ======================================================================================  extras built into a body
def x_waterwheel(r,y=0.,side=-1):
 """undershot water wheel on the west wall (river towns): it drives the trip hammer / bellows inside"""
 axis();kit.waterwheel(-HX/2-.75 if side<0 else HX/2+.75,y,1.6,side)
def x_hoist(r,x=0.):
 """hoist beam out of the front gable apex with a pulley, rope and hook (Palfren warehouse-forge), loading door below"""
 axis(x,-HY/2,0);z=H+S*HX/2*.55
 box(0,-.8,z,.24,1.8,.24,wood);box(0,-.2,z-.6,.14,.14,1.0,wood,0,-.9)
 cyl(0,-1.6,z-.2,.15,.1,iron,12);box(0,-1.6,z-1.4,.03,.03,2.3,'c9a868');box(0,-1.6,z-2.55,.12,.04,.2,iron)
 box(0,-.1,z-1.0,1.2,.12,1.5,dark)
 for i in range(5):box(-.48+i*.24,-.18,z-1.0,.22,.06,1.45,pick(st.planks))
 box(0,-.24,z-1.0,1.25,.04,.1,iron,.9)
def x_windbreak(r):
 """log screen in front of the door against the wind (Nuleth)"""
 axis(0,-HY/2,0);dx=r.get('door_x',0)
 X0=dx+2.3   # beside the porch door, on the windward side, so the way in stays open
 for i in range(6):box(X0+(i-2.5)*.28,-3.2,.95,.26,.26,1.9,pick(kit.LOGS))
 for z in [.5,1.5]:box(X0,-3.38,z,1.9,.12,.14,wood)
 place("wall",X0,-3.2,1.9,.4)
def x_deck(r,depth=1.6):
 """raised plank deck along the front on stone piers (lake towns), steps to the door"""
 axis(0,-HY/2,0);dx=r.get('door_x',0)
 for i in range(int(HX/.3)):box(-HX/2+.15+i*HX/int(HX/.3),-depth/2,.42,HX/int(HX/.3)-.02,depth,.08,pick(st.planks))
 for x in np.linspace(-HX/2+.2,HX/2-.2,5):box(x,-depth+.2,.2,.3,.3,.4,pick(rock))
 for x in np.linspace(-HX/2+.2,HX/2-.2,6):
  if abs(x-dx)>1.1:box(x,-depth+.08,.95,.1,.1,1.0,wood)
 for a,b in [(-HX/2+.1,dx-1.05),(dx+1.05,HX/2-.1)]:box((a+b)/2,-depth+.08,1.42,b-a,.1,.1,oak)
 # the deck is the floor in front of the house: the door's own steps under it go, one stone step leads up at the door
 hy=-HY/2;site['floors'][:]=[f for f in site['floors'] if not (-HX/2-.1<=f['x']<=HX/2+.1 and hy-depth-.1<=f['y']<=hy)]
 place("step",0,-depth/2,HX,depth,.5)
 box(dx,-depth-.22,.12,1.8,.44,.24,pick(rock));place("step",dx,-depth-.22,1.8,.44,.25)
def x_arcade(r):
 """stone arcade along the shed front: piers and round arches (the capital's royal smithy)"""
 S_=r['shed'];x0=HX/2;sw=S_['w'];y0=S_.get('y',-HY/2+.3);hs=S_.get('eave',3.0)
 axis(x0+sw/2,y0,0);n=S_.get('arches',2);w=sw/n
 for i in range(n+1):
  x=-sw/2+i*w;box(x,0,hs/2,.55,.55,hs,pick(P['quoin']));place("post",x,0,.55,.55)
 for i in range(n):
  xc=-sw/2+(i+.5)*w;r_=w/2-.28
  for j in range(13):a=j*pi/12;box(xc+r_*cos(a),0,hs-.75+r_*sin(a)*.55,.36,.5,.3,pick(P['quoin']))
 box(0,0,hs-.12,sw+.6,.56,.26,pick(P['quoin']))
EXTRAS={'waterwheel':x_waterwheel,'hoist':x_hoist,'windbreak':x_windbreak,'deck':x_deck,'arcade':x_arcade}
# ======================================================================================  yard props (separate assets)
def arc(cx,cy,cz,r,a0,a1,t,c,n=10,plane='xz'):
 """a bent bar (horseshoe, anchor arm, hoop) as short beams along a circle arc in the x–z (or y–z) plane"""
 pts=[(cx+r*cos(a),cy,cz+r*sin(a)) if plane=='xz' else (cx,cy+r*cos(a),cz+r*sin(a)) for a in np.linspace(a0,a1,n+1)]
 for p0,p1 in zip(pts,pts[1:]):st.beam(p0,p1,t,c)
def horseshoe(x,y,z,s=1.0,c='4a4448'):
 arc(x,y,z,.11*s,-.35,pi+.35,.022*s,c,9)
def p_anvil():
 axis();cyl(0,0,.33,.38,.66,bark,14);cyl(0,0,.665,.34,.02,cut,14)
 for i in range(10):a=i*tau/10;box(.36*cos(a),.36*sin(a),.3,.05,.05,.6,'4a321c')
 anvil_shape(-.28,0,.67,1.05);place("anvil",0,0,.45)
 box(.2,.25,.74,.05,.05,.42,oak,0,0);box(.2,.43,.76,.12,.1,.12,iron)   # hammer laid on the stump
 for k in [-1,1]:box(-.5,k*.06,.5,.03,.03,.9,iron,0,0)   # tongs leaning on it
def p_quench():
 axis();barrel(0,0,.75);cyl(0,0,.72,.33,.03,'4f7f8a',16);cyl(0,0,.735,.2,.01,'7fb0b8',12)
 for i in range(2):st.beam((-.1+i*.15,.05,.55),(-.05+i*.25,.15,1.25),.025,iron)
 site['blocks'][-1]['r']=.45
def p_grind():
 axis();place("grindstone",0,0,1.2,.7)
 for k in [-1,1]:box(k*.5,0,.45,.12,.6,.9,wood);box(k*.5,0,.05,.18,.75,.1,wood)
 box(0,0,.75,1.15,.1,.1,wood);box(0,.3,.3,1.2,.08,.08,wood);box(0,-.3,.3,1.2,.08,.08,wood)
 st.spoked_wheel(0,0,.95,.42,.14,1,'x') if False else None
 n=24;ring=lambda xx,rad:[(xx,rad*cos(i*tau/n),.98+rad*sin(i*tau/n)) for i in range(n)]
 solid(ring(-.08,.45),ring(.08,.45),'a8a49a');solid(ring(-.1,.1),ring(.1,.1),wood)
 box(.68,0,.98,.5,.06,.06,iron);box(.92,0,.85,.05,.05,.25,oak)
 box(0,-.15,.45,.7,.25,.18,oak);cyl(0,-.15,.56,.22,.02,'4f7f8a',10)
def p_bench():
 axis();box(0,0,.82,1.8,.7,.1,oak);place("table",0,0,1.9,.8)
 for x in [-.8,.8]:
  for y in [-.28,.28]:box(x,y,.4,.12,.12,.8,wood)
 box(0,0,.25,1.6,.6,.05,wood)
 box(.7,-.3,.95,.18,.2,.18,iron);box(.7,-.45,.95,.05,.25,.05,iron)   # vice
 for i in range(3):box(-.6+i*.18,.1,.9,.12,.36,.06,'6a6a72')   # iron bars
 box(-.1,-.1,.9,.05,.4,.05,oak,0,0);box(-.1,-.3,.92,.18,.08,.08,iron)
 for i in range(4):box(.15+i*.1,.15,.9,.04,.32,.03,'5a5a60')
 box(-.75,-.1,1.0,.25,.25,.25,oak);crate(-.4,.1,.25,.35)
def p_tools():
 axis();place("rack",0,0,.8,.5)
 box(0,0,.05,.9,.45,.1,wood);box(0,.1,.9,.9,.08,.08,wood)
 for k in [-1,1]:box(k*.4,.1,.5,.08,.08,1.0,wood)
 for i in range(6):
  x=-.35+i*.14
  if i%2:st.beam((x,-.12,.1),(x,.12,1.05),.022,iron);gem(x,.13,1.07,.04,iron)
  else:st.beam((x,-.1,.1),(x+.02,.12,1.02),.03,oak);box(x+.02,.12,1.06,.16,.08,.08,iron)
 cyl(.55,-.05,.2,.18,.4,wood,12,.9);cyl(.55,-.05,.39,.17,.02,'2a2628',12)
def p_woodpile():
 axis();place("woodpile",0,0,1.9,.9)
 for k in [-1,1]:box(k*.95,0,.6,.1,.1,1.2,wood)
 for j in range(5):
  for i in range(7-(j%2)):st.hlog(-.78+i*.26+(j%2)*.13,0,.13+j*.24,.12,.85)
 box(0,0,1.3,2.1,1.0,.06,pick(st.planks),.0,-.1)
def p_barrels():
 axis();barrel(-.38,0,.95);barrel(.42,.12,.9);site['blocks'][-1]['r']=.42
 cyl(-.38,0,.93,.32,.03,'2a2628',12);cyl(.42,.12,.88,.32,.03,'4f7f8a',12)
def p_keg():
 axis();place("barrel",0,0,.35)
 n=14;ring=lambda xx,rad:[(xx,rad*cos(i*tau/n),.36+rad*sin(i*tau/n)) for i in range(n)]
 solid(ring(-.32,.3),ring(0,.36),pick([oak,'965027']));solid(ring(0,.36),ring(.32,.3),pick([oak,'965027']))
 for xx in [-.25,0,.25]:solid(ring(xx-.02,.31+.05*(xx==0)),ring(xx+.02,.31+.05*(xx==0)),iron)
 box(0,.25,.08,.6,.12,.16,wood);box(0,-.25,.08,.6,.12,.16,wood)
def p_coal():
 axis();place("coal",0,0,.65)
 for k in range(4):box([0,0,-.55,.55][k],[-.5,.5,0,0][k],.3,[1.1,1.1,.1,.1][k],[.1,.1,1.0,1.0][k],.6,pick(st.planks))
 for i in range(36):a=rr(0,tau);d=rr(0,.42);gem(d*cos(a),d*sin(a),.5+(.42-d)*.4,rr(.08,.14),pick(['2a2628','352f30','1f1c1d']))
 st.beam((.3,.2,.5),(.55,-.3,1.1),.03,oak);box(.25,.25,.48,.22,.25,.04,iron)
def p_ingots():
 axis();crate(0,0,0,.8)
 for j in range(3):
  for i in range(4):box(-.25+i*.17,(j-1)*.2,.66+j*.0,.14,.17,.07,pick(['6a6a72','7a7a82','8a5a3a']))
 crate(.75,.1,0,.6,0);place("crate",.3,0,1.4,.9)
def p_weapons():
 axis();place("rack",0,0,1.6,.6)
 for k in [-1,1]:box(k*.75,0,.7,.12,.12,1.4,wood);box(k*.75,0,.05,.2,.5,.1,wood)
 box(0,0,1.25,1.6,.1,.08,wood);box(0,0,.35,1.6,.3,.06,wood)
 for i in range(6):
  x=-.6+i*.24
  if i%3==2:st.beam((x,0,.38),(x,0,1.9),.025,oak);gem(x,0,1.95,.07,steel)
  else:box(x,0,.95,.06,.02,1.1,steel);box(x,0,.38,.2,.05,.05,brass);box(x,0,.3,.04,.04,.15,dark)
def p_armor():
 axis();place("stand",0,0,.5)
 cyl(0,0,.05,.3,.1,wood,12);box(0,0,.8,.08,.08,1.5,wood);box(0,0,1.35,.7,.08,.08,wood)
 cyl(0,0,1.15,.24,.55,steel,14,.8);cyl(0,0,1.45,.26,.1,steel,14)
 for k in [-1,1]:cyl(k*.3,0,1.38,.12,.18,steel,10)
 cyl(0,0,1.72,.15,.22,steel,12,.8);gem(0,0,1.86,.08,P.get('accent','3d5a86'))
def p_horseshoe():
 axis();place("post",0,0,.3,.3)
 box(0,0,.8,.18,.18,1.6,wood);box(0,0,1.6,.26,.26,.08,oak)
 for j in range(3):horseshoe(0,-.13,1.3-j*.32);gem(0,-.11,1.42-j*.32,.03,iron)
 for k in [1.0,2.0]:box(k*.5+.25,0,.9,.1,.1,.9 if k==1 else .9,wood)
 box(.75,0,1.3,1.3,.1,.1,oak);place("rail",.75,0,1.4,.2)
def p_orepile():
 axis();place("ore",0,0,.8)
 for i in range(40):a=rr(0,tau);d=rr(0,.7);gem(d*cos(a),d*sin(a),.12+(.7-d)*.5,rr(.1,.18),pick(['6a6a72','8a7a6a','b08850','5a5a60','7a5a4a']))
 st.beam((-.9,-.4,.05),(.9,-.4,.05),.05,iron);st.beam((-.9,-.1,.05),(.9,-.1,.05),.05,iron)
 for x in np.linspace(-.8,.8,5):box(x,-.25,.03,.12,.5,.05,wood)
def p_anchor():
 axis();place("anchor",0,0,.8)
 # big ship's anchor leaning on a wooden trestle, a coil of chain beside it
 st.beam((0,0,.3),(0,0,1.75),.07,'3a3436');box(0,0,1.55,.9,.1,.1,'3a3436')
 arc(0,0,.75,.55,pi+.15,2*pi-.15,.06,'3a3436',12)
 for k in [-1,1]:solid([(k*.53,-.05,.55),(k*.53,.05,.55),(k*.53,.05,.8),(k*.53,-.05,.8)],[(k*.72,-.02,.82),(k*.72,.02,.82),(k*.72,.02,.88),(k*.72,-.02,.88)],'3a3436')
 arc(0,0,1.9,.13,0,2*pi,.03,'3a3436',10)
 box(0,.3,.6,1.2,.12,.12,wood,0,0);box(-.5,.3,.3,.1,.1,.6,wood);box(.5,.3,.3,.1,.1,.6,wood)
 for i in range(6):arc(.75,.45,.05+i*.045,.28-.02*i,0,2*pi,.035,'5a4a40',12)
def p_kiln():
 axis();place("kiln",0,0,1.3)
 for j in range(5):cyl(0,0,.1+j*.22,1.3-j*.24,.24,pick(['5a4a38','4a3e30','6a5a44']),18,.86)
 for i in range(12):a=i*tau/12;gem(1.05*cos(a),1.05*sin(a),.3,.12,pick(['6a7a3a','5a6a30']))
 cyl(0,0,1.2,.12,.15,'2a2628',8);fx('smoke',0,0,1.35,r=.3)
 for i in range(5):st.hlog(1.6,-.6+i*.3,.12,.11,1.0)
def p_hoops():
 axis();place("rack",0,0,1.2,.4)
 for k in [-1,1]:box(k*.6,0,.6,.1,.1,1.2,wood)
 box(0,0,1.15,1.3,.1,.08,wood)
 for i in range(5):
  n=18;rad=.25+.03*i;x=-.4+i*.2
  ring=lambda yy:[(x+.01*j,yy+rad*cos(j*tau/n),1.1-rad+rad*sin(j*tau/n)) for j in range(n)]
  for j in range(n):
   a=j*tau/n;b=(j+1)*tau/n
   st.beam((x,rad*cos(a),1.1-rad+rad*sin(a)),(x,rad*cos(b),1.1-rad+rad*sin(b)),.015,'4a4448')
 barrel(.9,.2,.85);site['blocks'][-1]['r']=.42
def p_flag():
 axis();place("post",0,0,.3,.3)
 box(0,0,.2,.5,.5,.4,pick(P['brick']));st.beam((0,0,.4),(0,0,3.6),.05,oak);gem(0,0,3.65,.08,gold)
 cs=P.get('flagc',['b23a2a','d9822b','7fa6c2'])
 from fx_markers import cloth_begin,cloth_end
 f0=cloth_begin()
 for i,c in enumerate(cs):box(.55,0,3.45-i*.3,1.0,.03,.3,c)
 cloth_end(f0,.55,0,3.6,1.0,.9)
def p_wheels():
 axis();place("rack",0,0,1.6,.6)
 for k in [-1,1]:box(k*.8,.15,.5,.1,.1,1.0,wood)
 box(0,.15,.95,1.7,.1,.1,wood)
 for i in range(3):st.spoked_wheel(-.5+i*.5,-.05+i*.05,.55,.5,.1,10,'y')
def p_banner():
 axis();place("post",0,0,.3,.3)
 box(0,0,.15,.45,.45,.3,pick(rock));st.beam((0,0,.3),(0,0,3.4),.05,dark);box(0,0,3.3,1.0,.06,.06,dark)
 from fx_markers import cloth_begin,cloth_end
 f0=cloth_begin();c=P.get('accent','3d5a86')
 box(0,-.02,2.6,.9,.03,1.3,c);box(0,-.03,2.95,.92,.03,.1,gold);gem(0,-.06,2.5,.14,gold)
 cloth_end(f0,0,0,3.28,.9,1.4)
def p_screen():
 axis();place("wall",0,0,2.0,.4)
 for i in range(7):box(-.84+i*.28,0,.9,.26,.26,1.8,pick(kit.LOGS))
 for z in [.45,1.45]:box(0,-.17,z,2.0,.1,.14,wood)
def p_buoy():
 axis();place("post",0,0,.3,.3)
 box(0,0,1.3,.18,.18,2.6,wood);box(.4,0,2.5,.9,.1,.1,wood)
 for j in range(5):cyl(.75,0,1.95+j*.12,.22-abs(j-2)*.04,.12,['c9a243','e4e2d6','4f7f7a','e4e2d6','c9a243'][j],12)
 box(.75,0,2.3,.02,.02,.3,iron);anvil_shape(.55,-.25,1.75,.55,'3a3436')
def p_trellis():
 axis();place("fence",0,0,2.0,.3)
 for k in [-1,0,1]:box(k*.95,0,.9,.1,.1,1.8,wood)
 for z in [.5,1.1,1.7]:box(0,0,z,2.0,.06,.06,oak)
 for i in range(9):flowers(-.9+i*.22,-.05,.4+(i%3)*.5,.5)
 for i in range(6):gem(-.8+i*.32,-.12,1.2+(i%2)*.3,.06,'5a2a3e')
PROPS={'anvil':p_anvil,'quench':p_quench,'grindstone':p_grind,'bench':p_bench,'tools':p_tools,'woodpile':p_woodpile,'barrels':p_barrels,
 'keg':p_keg,'coal':p_coal,'ingots':p_ingots,'weapons':p_weapons,'armor':p_armor,'horseshoe':p_horseshoe,'orepile':p_orepile,
 'anchor':p_anchor,'kiln':p_kiln,'hoops':p_hoops,'flag':p_flag,'wheels':p_wheels,'banner':p_banner,'screen':p_screen,'buoy':p_buoy,'trellis':p_trellis}
from forge_recipes import RECIPES
def prop_model(name,town=None):
 """the asset name a yard prop is released as: forge-<name>, or forge-<name>-<town> for the ones coloured by a town"""
 return 'forge-'+name+('-'+town if town and name in TOWN_PROPS else '')
TOWN_PROPS={'banner','armor','flag'}   # these carry the town's accent colour, so each town gets its own copy
def yard_json(r):
 """the recipe's yard (builder frame x, y) → [model, x, z, rot] in the GLB frame (z = −y); mirrored recipes flip x"""
 m=-1 if r.get('mirror') else 1
 return [[prop_model(n,r.get('town')) if n in PROPS else n,round(m*x,2),round(-y,2),round(m*a,3)] for n,x,y,*rest in r.get('yard',[]) for a in [rest[0] if rest else 0]]
if __name__=='__main__':
 a=sys.argv[1:]
 if not a or a[0]=='list':print('recipes:',' '.join(RECIPES));print('props:',' '.join(PROPS));sys.exit()
 if a[0]=='prop':
  name=a[1];town=a[2] if len(a)>2 else None
  if town:P.update(RECIPES[town].get('pal',{}))
  R.seed(hash(name)%999);PROPS[name]();emit(prop_model(name,town),'Forge yard prop · '+name+(' · '+town if town else ''))
  sys.exit()
 name=a[0];r=RECIPES[name];scene='scene' in a[1:]
 forge(r)
 site['plot']=r.get('plot',{});site['yard']=yard_json(r);site['town']=r.get('town',name)
 if scene:   # preview: the yard props built into one file (not for release)
  for n,x,y,*rest in r.get('yard',[]):
   if n not in PROPS:continue
   v0,l0=len(V),len(lamps);PROPS[n]();ang=(rest[0] if rest else 0)
   c_,s_=cos(ang),sin(ang);V[v0:]=[(x+c_*px-s_*py,y+s_*px+c_*py,pz) for px,py,pz in V[v0:]]
  for k in ['blocks','floors','doors']:site[k].clear()
 if r.get('mirror'):kit.mirror(0,0,0)
 emit('Forge-'+name+('-scene' if scene else ''),'Forge · '+name+(' · preview with yard' if scene else ''))
