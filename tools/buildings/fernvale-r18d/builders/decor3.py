"""Decor batch 12 (16 Dec 2026): canal pieces, outdoor stairs and the last yard props of village-town/decor/*.webp.
  python3 <repo>/tools/buildings/decor3.py <part>   → decor-<part>.glb · .site.json  (run in the skill's work folder)
  node <repo>/tools/buildings/check-props.cjs decor
Frame: Z up, camera sees the −y (lower left) and +x (lower right) sides. Bridges and stairs run along x
(the -nw pictures); the -ne pictures are the same model turned a quarter."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from street import *
import street as st
import kit
from garden import sphere
from trade import two,finial
from decor2 import rope_sag,flat_stone,stone_foot,moss_patch
metal='6a6460 7a726c 5c5652'.split();blue_='2f4f8a';gold_='d8a840'
def bend(pts,c,r=.03,n=6):
 for a,b in zip(pts,pts[1:]):beam(a,b,r,c,n)
def arc_pts(cx,cz,r,a0,a1,n,y):
 return [(cx+r*cos(a0+(a1-a0)*i/n),y,cz+r*sin(a0+(a1-a0)*i/n)) for i in range(n+1)]
def grass_tufts(pts,w=.3):
 for x,y,z in pts:moss_tuft(x,y,z,w);flowers(x,y,z,w*.6)
# ---------------------------------------------------------------- canal
def bridge_stone():
 """humped stone bridge (canal-bridge-stone-*.webp): one round arch, voussoir ring on both faces, coursed side walls,
 a paved deck that rises to the middle, low parapets ending in square pillars, moss and flowers at the feet"""
 axis();L,W,R_=4.4,2.0,.85;top=.85;end=.3
 zd=lambda x:end+(top-end)*min(1,max(0,(L/2-abs(x))/(L/2-.7)))
 for k in [-1,1]:
  st.ashlar(k*(L/2-.3),0,.6,W,0,end)
 for side in [-1,1]:
  y=side*(W/2-.09)
  n=11
  for i in range(n):
   a,b=pi*i/n,pi*(i+1)/n;m=(a+b)/2
   p0=(R_*cos(m),y,.0+R_*sin(m));p1=((R_+.32)*cos(m),y,(R_+.32)*sin(m))
   beam(p0,p1,.13,pick(rock),4)
  for k in [-1,1]:
   for zz in [.15,.45]:box(k*(R_+.2),y,zz,.32,.18,.28,pick(rock))
  x=-L/2+.6
  while x<L/2-.6-.01:
   w_=.26;xm=x+w_/2;zb=sqrt(max(0,(R_+.3)**2-xm*xm)) if abs(xm)<R_+.3 else 0
   zt=zd(xm)-.06
   if zb<zt-.02:box(xm,y,(zb+zt)/2,w_-.02,.18,zt-zb,pick(rock))
   x+=w_
 # deck: two ramps up to a flat crown
 seg=[(-L/2,end),(-.7,top),(.7,top),(L/2,end)]
 for (x0,z0),(x1,z1) in zip(seg,seg[1:]):
  s=(z1-z0)/(x1-x0);n=max(1,round((x1-x0)/.42))
  for i in range(n):
   xa=x0+(x1-x0)*i/n;xb=x0+(x1-x0)*(i+1)/n;zm=z0+s*((xa+xb)/2-x0)
   for j,yy in enumerate([-.45,.0,.45]):box((xa+xb)/2+(.1 if j%2 else 0)*0,yy,zm,(xb-xa)-.03,.43,.1,pick(rock),s)
 for side in [-1,1]:
  y=side*(W/2-.12)
  for (x0,z0),(x1,z1) in zip(seg,seg[1:]):
   s=(z1-z0)/(x1-x0);box((x0+x1)/2,y,(z0+z1)/2+.12,x1-x0,.22,.3,pick(rock),s)
  for x in [-L/2+.15,L/2-.15]:box(x,y,end+.25,.34,.34,.5,rock[2]);box(x,y,end+.53,.4,.4,.08,rock[4])
 for side in [-1,1]:
  for x in [-L/2+.3,L/2-.3,-1.1,1.1]:moss_patch(x,side*(W/2-.12),top-.05 if abs(x)<1.5 else end+.46,.35)
 for x,y in [(-.4,-.4),(.5,.3),(-1.4,.2),(1.5,-.3)]:moss_patch(x,y,top+.06 if abs(x)<.8 else end+.2,.3,4)
 grass_tufts([(-L/2+.1,-W/2-.1,0),(L/2-.1,-W/2-.1,0),(L/2-.2,W/2+.1,0),(-L/2+.2,W/2,0),(-.9,-W/2-.05,0),(.9,-W/2-.05,0)],.4)
 n=6
 for i in range(n):
  xa=-L/2+L*i/n;xb=-L/2+L*(i+1)/n;xm=(xa+xb)/2
  zm=end+(top-end)*min(1,(L/2-abs(xm))/(L/2-.7))
  place("deck",xm,0,xb-xa,W-.5,zm/1.109)
 for k in [-1,1]:place("parapet",0,k*(W/2-.12),L,.24)
def bridge_wood():
 """arched timber footbridge (canal-bridge-wood-*.webp): plank deck on two curved stringers, posts and curved hand rails
 both sides, X braces under the deck, flowers at the feet"""
 axis();L,W=4.4,1.6;top=.85;end=.25
 def zat(x):return end+(top-end)*(1-(2*x/L)**2)
 xs=[-L/2+L*i/14 for i in range(15)]
 for side in [-1,1]:
  y=side*(W/2-.08)
  bend([(x,y,zat(x)-.12) for x in xs],oak,.07,4)
 for i in range(int(L/.19)):
  x=-L/2+.1+i*.19;s=-(top-end)*8*x/L**2
  box(x,0,zat(x)-.02,.17,W,.05,pick(planks),s)
 for side in [-1,1]:
  y=side*(W/2-.02)
  for x in [-L/2+.08,-L/4,0,L/4,L/2-.08]:
   z=zat(x);h=.95 if abs(x)>L/2-.2 else .7
   box(x,y,z+h/2-.05,.1,.1,h,oak)
  bend([(x,y,zat(x)+.68) for x in xs[1:-1]],oak,.04,6)
  bend([(x,y,zat(x)+.35) for x in xs[1:-1]],wood,.025,4)
  for x in [-L/2+.08,L/2-.08]:box(x,y,zat(x)+.92,.14,.14,.06,wood)
  for x0,x1 in [(-L/2+.3,-.3),(.3,L/2-.3)]:
   beam((x0,y,zat(x0)-.2),(x1,y,zat(x1)*.5),.03,wood);beam((x1,y,zat(x1)-.2),(x0,y,zat(x0)*.5),.03,wood)
 for x in [-L/2+.08,L/2-.08]:
  for side in [-1,1]:box(x,side*(W/2-.02),.15,.18,.18,.3,iron)
 grass_tufts([(-L/2-.1,-W/2,0),(L/2+.1,W/2,0),(L/2+.1,-W/2,0)])
 n=6
 for i in range(n):
  xa=-L/2+L*i/n;xb=-L/2+L*(i+1)/n;xm=(xa+xb)/2
  place("deck",xm,0,xb-xa,W-.3,zat(xm)/1.109)
 for k in [-1,1]:place("rail",0,k*(W/2-.02),L,.12)
def drain():
 """canal drain outlet (canal-drain-*.webp): a coursed stone wall block with a round-arched opening, voussoir ring,
 an iron grate of bars, moss on top and flowers at the foot; the opening faces −y"""
 axis();W,D,H=2.0,.8,1.9;r=.55;zc=.75
 for k in [-1,1]:st.ashlar(k*(W/2-.2),0,.4,D,0,H)
 st.ashlar(0,0,W-.8,D,zc+r+.2,H)
 n=9
 for i in range(n):
  a,b=pi*i/n,pi*(i+1)/n;m=(a+b)/2
  for y in [-D/2+.06,D/2-.06]:beam((r*cos(m),y,zc+r*sin(m)),((r+.22)*cos(m),y,zc+(r+.22)*sin(m)),.12,pick(rock),4)
 for k in [-1,1]:box(k*(r+.11),0,zc/2,.22,D,zc,pick(rock))
 box(0,.25,zc/2,2*r,.1,zc+r,'2a2420')
 for i in range(7):
  x=-r+.12+i*(2*r-.24)/6;h=zc+sqrt(max(0,r*r-x*x))-.04
  box(x,-.1,h/2,.04,.04,h,iron)
 for z in [.25,zc]:box(0,-.1,z,2*r-.08,.05,.05,iron)
 box(0,0,.03,2*r,D,.06,'4a5a5a')
 for x in [-.7,0,.6]:moss_patch(x,0,H,.4)
 moss_patch(-.6,-D/2,1.3,.3,5,-D/2);moss_patch(.7,-D/2,1.6,.3,5,-D/2)
 grass_tufts([(-W/2+.1,-D/2-.1,0),(W/2-.05,-D/2-.15,0)],.35)
 for k in [-1,1]:place("wall",k*(W/2-.2),0,.4,D)
 place("wall",0,.15,W,D-.3)
def hand_pump():
 """canal hand pump (canal-hand-pump.webp): a mossy stone block, an iron pump barrel with bands and a cap, curved spout,
 long curved handle on a pivot"""
 axis();st.ashlar(0,0,.75,.75,0,.55)
 moss_patch(0,0,.55,.4);grass_tufts([(.35,-.4,0),(-.3,-.42,0)],.3)
 cyl(0,0,.6,.17,.1,metal[0],14);cyl(0,0,1.05,.12,.85,metal[1],14);cyl(0,0,1.5,.15,.06,metal[0],14)
 for z in [.75,1.15]:cyl(0,0,z,.135,.05,metal[2],14)
 cyl(0,0,1.62,.1,.2,metal[1],12,.7);gem(0,0,1.75,.05,metal[0])
 bend([(0,-.08,1.3),(0,-.3,1.32),(0,-.42,1.25),(0,-.47,1.12)],metal[1],.05,8);cyl(0,-.47,1.08,.055,.08,metal[0],10);cyl(0,-.1,1.3,.07,.12,metal[0],10)
 beam((.06,0,1.55),(.2,0,1.68),.03,metal[0],6)
 bend([(.2,0,1.68),(.45,0,1.6),(.62,0,1.42),(.7,0,1.2)],metal[1],.035,8);sphere(.7,0,1.17,.05,metal[0])
 place("pump",0,0,.75,.75)
def mooring_posts():
 """mooring posts (canal-mooring-posts.webp): two round timber bollards on a heavy beam with iron corner plates,
 rope wound round both and slung between them"""
 axis();L=2.2
 box(0,0,.18,L,.6,.36,pick(planks));box(0,.0,.38,L-.1,.5,.04,oak)
 for x in [-L/2+.12,L/2-.12]:
  for y in [-.31,.31]:box(x,y,.18,.24,.02,.34,iron)
 for x in [-.55,.55]:
  cyl(x,0,.75,.23,.75,oak,16);cyl(x,0,1.14,.24,.04,cut,16)
  for z in [.72,.86]:
   n=16
   for i in range(n):
    a,b=i*tau/n,(i+1)*tau/n;beam((x+.25*cos(a),.25*sin(a),z),(x+.25*cos(b),.25*sin(b),z),.035,rope,5)
 rope_sag((-.55,-.25,.8),(.55,-.25,.8),.28,10,.035)
 rope_sag((-.55,-.22,.65),(.55,-.22,.65),.18,10,.035)
 place("posts",0,0,L,.6)
def sluice_gate():
 """sluice gate (canal-sluice-gate.webp): a timber frame of two posts and a head beam with iron corner plates,
 a plank gate with iron bands between them, a threaded rod, a toothed gear and a crank handle on top"""
 axis();W,H=1.6,2.0
 for k in [-1,1]:box(k*W/2,0,H/2,.26,.3,H,oak);box(k*W/2,-.16,.2,.3,.02,.3,iron);box(k*W/2,-.16,H-.2,.3,.02,.3,iron)
 box(0,0,H+.12,W+.35,.34,.24,oak)
 for i in range(5):box(-W/2+.27+i*(W-.54)/4,0,.7,(W-.3)/5-.02,.1,1.2,pick(planks))
 for z in [.25,.7,1.15]:box(0,-.06,z,W-.3,.02,.08,iron)
 for k in [-1,1]:box(k*(W/2-.2),-.06,.7,.06,.02,1.2,iron)
 box(0,0,1.55,.06,.06,1.0,metal[1])
 for z in [1.2,1.4,1.6,1.8]:cyl(0,0,z,.05,.02,metal[0],8)
 cyl(0,0,H+.3,.12,.12,metal[1],10)
 n=14;r=.32;zc=H+.58
 for i in range(n):
  a,b=i*tau/n,(i+1)*tau/n
  for yy in [-.04,.04]:two(metal[1],(-.05,yy+r*cos(a),zc+r*sin(a)),(-.05,yy+r*cos(b),zc+r*sin(b)),(-.05,yy,zc))
  beam((-.05,r*cos(a),zc+r*sin(a)),(-.05,(r+.06)*cos(a),zc+(r+.06)*sin(a)),.03,metal[0],4)
 for x0 in [-.05]:
  for i in range(4):a=i*pi/2;beam((x0,0,zc),(x0,r*cos(a),zc+r*sin(a)),.025,metal[0],4)
 beam((-.05,0,zc),(.5,0,zc),.04,metal[1],8);beam((.5,0,zc),(.5,0,zc-.25),.03,metal[1],6);beam((.5,0,zc-.25),(.75,0,zc-.25),.05,oak,8)
 box(0,0,H+.35,.3,.25,.1,oak)
 place("gate",0,0,W+.3,.34)
def waterwheel():
 """undershot water wheel (canal-waterwheel.webp): an iron-banded hub on an axle, eight spokes, double rim,
 twelve paddles, an A-frame timber stand with a foot frame"""
 axis();R_=1.05;zc=1.25;w=.5
 for yy in [-w/2,w/2]:
  pts=[(R_*cos(i*tau/24),yy,zc+R_*sin(i*tau/24)) for i in range(25)];bend(pts,oak,.08,4)
  pts=[((R_-.25)*cos(i*tau/24),yy,zc+(R_-.25)*sin(i*tau/24)) for i in range(25)];bend(pts,oak,.035,4)
  for i in range(6):a=i*tau/6+.2;beam((0,yy,zc),((R_-.03)*cos(a),yy,zc+(R_-.03)*sin(a)),.06,oak,4)
 for i in range(12):
  a=i*tau/12
  p0=((R_-.3)*cos(a),-w/2-.02,zc+(R_-.3)*sin(a));p1=((R_+.22)*cos(a),-w/2-.02,zc+(R_+.22)*sin(a))
  q0=(p0[0],w/2+.02,p0[2]);q1=(p1[0],w/2+.02,p1[2])
  two(pick(planks),p0,p1,q1,q0)
  beam(((R_+.22)*cos(a),-w/2-.02,zc+(R_+.22)*sin(a)),((R_+.22)*cos(a),w/2+.02,zc+(R_+.22)*sin(a)),.025,oak,4)
 beam((0,-w/2-.4,zc),(0,w/2+.4,zc),.07,iron,10);beam((0,-w/2-.12,zc),(0,w/2+.12,zc),.2,metal[1],12)
 for yy in [-w/2-.13,w/2+.13]:beam((0,yy-.03,zc),(0,yy+.03,zc),.24,metal[0],12)
 for yy in [-w/2,w/2]:
  n=12
  for i in range(n):
   a,b=i*tau/n,(i+1)*tau/n;two(metal[1],(.18*cos(a),yy-.01*(1 if yy<0 else -1)*-1,zc+.18*sin(a)),(.18*cos(b),yy,zc+.18*sin(b)),(0,yy,zc))
 for yy in [-w/2-.35,w/2+.35]:
  beam((-.75,yy,.12),(0,yy,zc),.07,oak,4);beam((.75,yy,.12),(0,yy,zc),.07,oak,4)
  box(0,yy,.08,1.8,.16,.16,oak);box(0,yy,zc,.22,.16,.22,wood)
  for x in [-.8,.8]:box(x,yy,.08,.04,.18,.18,iron)
 for x in [-.85,.85]:box(x,0,.08,.16,w+.86,.16,oak)
 place("wheel",0,0,2.2,w+.9)
# ---------------------------------------------------------------- stairs
def stairs(ruin=False):
 """outdoor stone stairs (outdoor-stairs-stone/ruin-*.webp): five steps rising toward −x, coursed side walls;
 the ruined one has chipped and missing blocks, moss and grass in the joints"""
 axis();W=1.8;n=5;rise=.3;run=.5;L=n*run+.3
 g=R.Random(11 if ruin else 3)
 for i in range(n):
  x0=L/2-(i+1)*run;z=(i+1)*rise
  box(x0+run/2-.15*(i==n-1)*0,0,z/2,run+(.3 if i==n-1 else 0),W-.4,z,rock[1])
  nb=3
  for j in range(nb):
   if ruin and g.random()<.18 and i<n-1:continue
   wj=(W-.4)/nb;y=-(W-.4)/2+wj*(j+.5)
   hh=.12+(.0 if not ruin else -g.uniform(0,.05))
   box(x0+run/2+(.15 if i==n-1 else 0)*0,y,z-.06+hh/2-.06,run-.04-(g.uniform(0,.12) if ruin else 0),wj-.04,hh+.06,pick(rock),0,0)
  for side in [-1,1]:
   for k in range(i+1):
    if ruin and g.random()<.12:continue
    box(x0+run/2,side*(W/2-.1),k*rise+rise/2,run-.03,.2,rise-.03,pick(rock))
 for side in [-1,1]:box(-L/2+.15,side*(W/2-.1),n*rise/2,.3,.2,n*rise,pick(rock))
 if ruin:
  for i in range(8):x=g.uniform(-L/2,L/2);moss_tuft(x,g.choice([-1,1])*(W/2-.05),max(.05,(L/2-x)/run*rise),.3)
  for i in range(4):st.boulder(g.uniform(-L/2,L/2),-W/2-.25,.0,g.uniform(.1,.18))
 else:
  for x in [L/2-.2,-L/2+.3]:flowers(x,-W/2-.05,0 if x>0 else n*rise,.3)
  moss_patch(-L/2+.2,0,n*rise,.4)
 for i in range(n):place("step",L/2-(i+.5)*run,0,run,W-.4,(i+1)*rise/1.109)
 for side in [-1,1]:place("side",0,side*(W/2-.1),L,.2)
def stairs_stone():stairs(False)
def stairs_ruin():stairs(True)
def stepping_stones():
 """stepping stones (stepping-stones.webp): five flat round stones on a gentle curve, grass and little flowers round them"""
 axis()
 for i in range(5):
  t=i/4;x=-1.6+3.2*t;y=-.35+.7*t+.25*sin(t*pi)
  grey_stone(True);flat_stone(x,y,0,.44-.03*(i%2),.12,rock,100+i);grey_stone(False)
  for a in range(6):moss_tuft(x+.45*cos(a*1.05+i),y+.38*sin(a*1.05+i),0,.28)
  flowers(x-.35,y+.25,0,.2)
def chopping_block():
 """chopping block (v1-chopping-block.webp): a cracked stump with an axe sunk in its top, split logs leaning,
 wood chips round the foot"""
 axis();cyl(0,0,.32,.38,.64,'6b4a2c',18);cyl(0,0,.645,.37,.02,cut,18)
 for i in range(10):a=i*tau/10;box(.37*cos(a),.37*sin(a),.3,.05,.05,.6,pick(['5a3a22','6b4a2c','4a2e1c']))
 box(.05,-.05,.645,.3,.012,.01,'4a2e1c')
 beam((.0,.02,.6),(.28,.15,1.05),.035,oak,6)
 box(-.06,0,.68,.24,.04,.16,'a8b0b8');box(-.17,0,.66,.04,.05,.12,'d8dce0')
 for x,y,a in [(.55,-.15,.3),(-.5,-.25,-.4),(.35,-.45,.9)]:
  beam((x,y,0),(x+.12*cos(a),y+.12*sin(a),.45),.09,pick(planks),3)
 for i in range(14):box(R.uniform(-.7,.7),R.uniform(-.7,.5),.015,.08,.05,.02,pick(planks+[cut]))
 place("stump",0,0,.4)
def laundry_line():
 """laundry line (v1-laundry-line.webp): two posts, a sagging rope, a white sheet, a blue shirt, a white cloth and
 a red cloth on pegs, a wicker basket of washing"""
 axis();L=3.0;H=1.85
 for x in [-L/2,L/2]:box(x,0,H/2,.1,.1,H,oak);box(x,0,H+.05,.12,.12,.04,wood)
 rope_sag((-L/2,0,H-.1),(L/2,0,H-.1),.15,12,.012)
 def ropez(x):t=(x+L/2)/L;return H-.1-.15*4*t*(1-t)
 for x0,x1,h,c in [(-1.2,-.6,.85,'efe6cf'),(.15,.45,.95,'e8dcc0'),(.55,.8,.75,'b84a3a')]:
  z0,z1=ropez(x0),ropez(x1)
  two(c,(x0,0,z0),(x1,0,z1),(x1,.0,z1-h),(x0,0,z0-h))
  for x in [x0+.03,x1-.03]:box(x,0,ropez(x),.02,.03,.08,'8a6a4a')
 x=-.25;z=ropez(x)
 two(blue_,(x-.2,0,z),(x+.2,0,z),(x+.18,0,z-.7),(x-.18,0,z-.7))
 two(blue_,(x-.2,0,z),(x-.42,0,z-.25),(x-.32,0,z-.35),(x-.15,0,z-.15))
 two(blue_,(x+.2,0,z),(x+.42,0,z-.25),(x+.32,0,z-.35),(x+.15,0,z-.15))
 box(x,-.005,z-.07,.1,.01,.05,'efe6cf')
 cyl(-.9,-.85,.15,.26,.3,'b08a52',14,1.15);cyl(-.9,-.85,.29,.24,.03,'efe6cf',12);gem(-.85,-.85,.33,.12,'d8ccb0')
 for x in [-L/2,L/2]:place("post",x,0,.25,.25)
 place("basket",-.9,-.85,.3)
def rowboat():
 """rowboat (v1-rowboat.webp): a clinker hull with a blue stripe, three thwarts, an oar resting across, a fishing net
 and a coil of rope inside, an iron ring at the bow"""
 axis();L=3.0;B=.62;Dp=.45
 xs=[-L/2+L*i/14 for i in range(15)]
 def half(x):t=2*x/L;return B*max(.02,1-t**4 if x<0 else 1-t**2)
 def sec(x,k):
  b=half(x);sheer=Dp+.12*(2*x/L)**2
  return [(x,k*b*cos(a),sheer-(sheer-.05)*sin(a)) for a in [0,.5,1.0,1.57]]
 for k in [-1,1]:
  for a,b in zip(xs,xs[1:]):
   A_,B_=sec(a,k),sec(b,k)
   for j in range(3):
    c=blue_ if j==0 else pick(planks)
    two(c,A_[j],B_[j],B_[j+1],A_[j+1])
  bend([sec(x,k)[0] for x in xs],oak,.025,4)
 for x in [-.8,0,.8]:
  b=half(x)-.03;box(x,0,Dp-.1,.22,2*b,.04,pick(planks))
 box(0,0,.08,L*.8,.5,.02,pick(planks))
 beam((-1.1,-.4,Dp+.05),(1.2,.35,Dp-.02),.025,oak,6);two(oak,(1.2,.35,Dp-.02),(1.55,.48,Dp-.06),(1.55,.58,Dp-.04),(1.2,.45,Dp))
 for i in range(10):a=i*tau/10;beam((-.5+.18*cos(a),.1+.18*sin(a),.1),(-.5+.18*cos(a+.6),.1+.18*sin(a+.6),.1),.03,rope,4)
 for i in range(5):
  for j in range(5):gem(.4+i*.08,-.15+j*.08,.12+.03*sin(i+j),.025,'3a3a3a')
 cyl(L/2-.05,0,Dp+.12,.05,.02,iron,8)
 place("boat",0,0,L-.2,2*B)
def banner_pole():
 """banner pole (banner-pole.webp): a small stone foot, a turned pole with a spear finial, crossbar and a long blue
 swallow-tail banner with a gold star and gold fringe"""
 axis();stone_foot(0,0,.35,.3);cyl(0,0,.3+1.6,.045,3.2,oak,10)
 for z in [.9,1.5]:cyl(0,0,z,.055,.04,iron,10)
 face(iron,(-.05,0,3.5),(.05,0,3.5),(0,0,3.8));face(iron,(.05,0,3.5),(-.05,0,3.5),(0,0,3.8));gem(0,0,3.5,.06,iron)
 box(0,-.05,3.3,.7,.04,.04,iron)
 for k in [-1,1]:gem(k*.36,-.05,3.3,.04,gold_)
 W_=.55;top=3.27;bot=1.9
 two(blue_,(-W_/2,-.07,top),(W_/2,-.07,top),(W_/2,-.07,bot),(-W_/2,-.07,bot))
 for k in [-1,1]:two(blue_,(k*W_/2,-.07,bot),(0,-.07,bot),(k*W_/2,-.07,bot-.3))
 for k in [-1,1]:box(k*(W_/2-.03),-.075,(top+bot)/2,.04,.01,top-bot,gold_)
 x,z=0,2.75
 for i in range(8):
  a=i*pi/4;r=.18 if i%2==0 else .07;b=(i+1)*pi/4;r2=.07 if i%2==0 else .18
  two(gold_,(x,-.08,z),(x+r*cos(a),-.08,z+r*sin(a)),(x+r2*cos(b),-.08,z+r2*sin(b)))
 place("pole",0,0,.35)
PARTS={'canal-bridge-stone':bridge_stone,'canal-bridge-wood':bridge_wood,'canal-drain':drain,'canal-hand-pump':hand_pump,
 'canal-mooring-posts':mooring_posts,'canal-sluice-gate':sluice_gate,'canal-waterwheel':waterwheel,
 'outdoor-stairs-stone':stairs_stone,'outdoor-stairs-ruin':stairs_ruin,'stepping-stones':stepping_stones,
 'chopping-block':chopping_block,'laundry-line':laundry_line,'rowboat':rowboat,'banner-pole':banner_pole}
if __name__=='__main__':
 PART=sys.argv[1];assert PART in PARTS,'parts: '+' '.join(PARTS)
 R.seed(sum(map(ord,PART)));set_tiles(list(kit.HOTEL_RED),['c3592b','d06735','e17c41','813721']);PARTS[PART]();emit('decor-'+PART,'Decor · '+PART)
