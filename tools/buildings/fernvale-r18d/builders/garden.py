"""Garden and farm · 3D models from crops/*.webp (9 crops × 4 growth stages), scarecrow.webp and the garden pieces of
village-town/decor + village-town/garden-pond.webp (batch 8, 16 Dec 2026).
  python3 <repo>/tools/buildings/garden.py <part>   → garden-<part>.glb · .site.json  (run in the skill's work folder)
  node <repo>/tools/buildings/check-props.cjs garden
Crops stand on a ~1 m soil mound (one farm plot cell); stage 1 = sprout … stage 4 = ripe. Leaves are curved strips
(both sides), fruit are faceted spheres. Frame: Z up, camera sees the −y and +x sides."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from street import *
import street as st
import kit
soil='4a2c1c 5a3624 3e2418 643c26 52301e'.split()
G={'cabbage':'4f7a78 5d8a86 46706e 6a9590'.split(),'head':'a8c070 b4c87e 9ab466'.split(),
   'carrot':'5f7a2a 6b8a30 52702a 78963a'.split(),'herb':'4e6e2c 5a7a32 46642a 66863a'.split(),
   'lettuce':'8aa848 9ab654 7c9a40 a6c060'.split(),'potato':'4e6a30 5a7838 46602a 62803e'.split(),
   'yellow':'b8b048 c8c058 a8a040 d0c868'.split(),'pumpkin':'5a7a34 66883c 4e6e2e 728e44'.split(),
   'straw':'4a6a2c 56783a 42602a 62843e'.split(),'tomato':'4a6630 567238 425c2a 5e7a3e'.split(),
   'wheat':'6a8a3a 78983e 5e7e34 86a648'.split(),'gold':'d8b048 e4c058 caa03e f0d070'.split()}
def sphere(x,y,z,r,c,sz=1.0,n=10,m=6,cols=None):
 rings=[]
 for j in range(m+1):
  ph=-pi/2+pi*j/m;rings.append([(x+r*cos(ph)*cos(i*tau/n),y+r*cos(ph)*sin(i*tau/n),z+r*sz*sin(ph)) for i in range(n)])
 for a,b in zip(rings,rings[1:]):
  for i in range(n):face(pick(cols) if cols else c,a[i-1],a[i],b[i],b[i-1])
def two(c,*p):
 face(c,*p);face(c,*p[::-1])
def leaf(p,a,e,L,W,col,droop=.6,fold=.25,n=5,serr=0):
 """curved leaf strip from p: heading a (yaw), rising at angle e, bending down by `droop` along its length"""
 h=(cos(a),sin(a));side=(-sin(a),cos(a));pts=[];x,y,z=p
 for i in range(n+1):
  s=i/n;w=W*sin(pi*min(.98,s**.75+.02))*(1+serr*(.25 if i%2 else -.15))
  el=e-droop*s*1.6
  if i:x+=h[0]*L/n*cos(el);y+=h[1]*L/n*cos(el);z+=L/n*sin(el)
  pts.append(((x,y,z),w))
 for (c0,w0),(c1,w1) in zip(pts,pts[1:]):
  for k in [-1,1]:
   l0=(c0[0]+side[0]*k*w0/2,c0[1]+side[1]*k*w0/2,c0[2]+fold*w0*.5);l1=(c1[0]+side[0]*k*w1/2,c1[1]+side[1]*k*w1/2,c1[2]+fold*w1*.5)
   two(col,c0,c1,l1,l0)
 return pts[-1][0]
def stem(p0,p1,r=.012,c='5a7a30'):beam(p0,p1,r,c,4)
def mound(r=.44,h=.15,n=90,seed=1):
 """soil mound of clods"""
 g=R.Random(seed)
 cyl(0,0,h*.35,r,h*.7,soil[2],16,.7)
 for i in range(n):
  a=g.uniform(0,tau);d=r*g.random()**.5;zz=h*.75*(1-(d/r)**2)+.01
  sphere(d*cos(a),d*sin(a),zz,g.uniform(.035,.06),None,.65,6,3,soil)
 return h
def rosette(z,k,L,W,cols,e=.5,droop=.5,serr=0,fold=.25,ph=0,rlen=1.0):
 for i in range(k):
  a=ph+i*tau/k+rr(-.2,.2);leaf((0,0,z),a,e+rr(-.15,.15),L*rr(.85,1.1)*rlen,W,pick(cols),droop,fold,5,serr)
def petals(x,y,z,r,c,n=5):
 for j in range(n):aa=j*tau/n;two(c,(x,y,z),(x+r*cos(aa-.35),y+r*sin(aa-.35),z+.01),(x+r*1.1*cos(aa),y+r*1.1*sin(aa),z+.015),(x+r*cos(aa+.35),y+r*sin(aa+.35),z+.01))
 gem(x,y,z+.005,r*.3,'f0c030')
def seedling(z,cols,s=1.0):
 stem((0,0,z),(0,0,z+.12*s))
 for k in [-1,1]:leaf((0,0,z+.12*s),pi/2*k+.3,.35,.16*s,.1*s,pick(cols),.5,.3)
# ---------------------------------------------------------------- crops
def grow(k,z,S,cx=0,cy=0):
 """scale the vertices added since index k about the mound top (plants are drawn at half size, then grown to the painting's size)"""
 for i in range(k,len(V)):x,y,zz=V[i];V[i]=(cx+(x-cx)*S,cy+(y-cy)*S,z+(zz-z)*S)
def crop(kind,stage):
 axis();R.seed(hash((kind,stage))%9973);z=mound(seed=stage*7+len(kind));k0=len(V)
 crop_plant(kind,stage,z)
 grow(k0,z,{'wheat':1.5,'tomato':1.25,'herb':1.5}.get(kind,1.9))
def crop_plant(kind,stage,z):
 c=G.get(kind,G['herb'])
 if stage==1:
  if kind=='wheat':
   for i in range(4):leaf((rr(-.05,.05),rr(-.05,.05),z),rr(0,tau),1.25,.32,.035,pick(G['wheat']),.15,.1)
  elif kind=='carrot':
   stem((0,0,z),(0,0,z+.15))
   for i in range(5):leaf((0,0,z+.1+.02*i),i*1.3,.5,.12,.05,pick(c),.4,.1,4,.6)
  else:seedling(z,c,1.2 if kind in ('pumpkin','cabbage') else 1.0)
  return
 if kind=='cabbage':
  rosette(z,7 if stage==2 else 10,.2+.03*stage,.17+.03*stage,c,.8,.85,.15,.5)
  if stage>=3:rosette(z+.02,7,.15+.03*stage,.13+.03*stage,c,1.0,.8,.15,.5,ph=.5)
  if stage>=3:
   hr=.06 if stage==3 else .1;sphere(0,0,z+hr*.9,hr,None,.9,12,6,G['head'])
   for i in range(6):leaf((0,0,z+.01),i*1.05,1.3,hr*1.5,hr*1.3,pick(G['head']),1.2,.6)
 elif kind=='carrot':
  n=5+2*stage
  for i in range(n):
   a=i*tau/n+rr(-.2,.2);top=(.04*stage*cos(a),.04*stage*sin(a),z+.07+.035*stage)
   stem((0,0,z),top,.005,c[0])
   for j in range(5):
    f=.3+.17*j;q=(top[0]*f,top[1]*f,z+(top[2]-z)*f)
    for sd in [-1,1]:leaf(q,a+sd*.9,.3,.05,.04,pick(c),.3,.1,3,.8)
   leaf(top,a,.6,.05,.035,pick(c),.4,.1,3,.8)
  if stage>=3:cyl(0,0,z+.01,.025+.012*(stage-3),.05,'e07a30',10,.8)
 elif kind=='herb':
  k=4+3*stage
  for i in range(k):
   a=i*tau/k+rr(-.3,.3);d=rr(.02,.06*stage);h=rr(.1,.1+.05*stage);b=(d*cos(a),d*sin(a),z)
   stem(b,(b[0]*1.3,b[1]*1.3,z+h),.006)
   for j in range(5):leaf((b[0]*1.3,b[1]*1.3,z+h*(.3+.17*j)),a+j*2.1,.4,.07,.05,pick(c if stage<4 else '7a8a6a 8a9a7a 6a7a5a'.split()),.3,.2)
   if stage==4 and i%2==0:
    for j in range(6):gem(b[0]*1.3,b[1]*1.3,z+h+.04+j*.035,.022,pick(['8a6ab4','9a7ac4','7a5aa4']))
 elif kind=='lettuce':
  rosette(z,5+2*stage,.1+.03*stage,.1+.03*stage,c,1.0,.8,.4,.6)
  if stage>=3:
   for i in range(6+2*stage):leaf((0,0,z),i*2.4,1.25,.07+.025*stage,.09+.02*stage,pick(G['lettuce']),.9,.7,5,.4)
  if stage==4:sphere(0,0,z+.07,.075,None,.9,12,6,'b4cc70 c0d47e a8c066'.split())
 elif kind=='potato':
  k=5+2*stage;cols=c if stage<4 else c[:2]+G['yellow']
  for i in range(k):
   a=i*tau/k+rr(-.2,.2);d=rr(.05,.14);top=(d*cos(a),d*sin(a),z+rr(.08,.12+.05*stage));stem((0,0,z),top,.01)
   leaf(top,a,.5,.13+.02*stage,.1,pick(cols),.7,.25,5,.3)
   if stage>=2:leaf((top[0]*.6,top[1]*.6,z+(top[2]-z)*.6),a+1.2,.4,.11,.08,pick(cols),.6,.25)
  if stage==3:
   for i in range(4):a=i*1.6;petals(.08*cos(a),.08*sin(a),z+.25,.03,'f4f0e0')
  if stage==4:
   for x,y in [(-.1,-.11),(.03,-.13),(.12,-.05)]:sphere(x,y,z-.01,.05,None,.75,10,5,'c8a070 b89060 d4ae80'.split())
 elif kind=='pumpkin':
  for i in range(3+stage):
   a=i*tau/(3+stage);b=(.12*stage*cos(a)*.6,.12*stage*sin(a)*.6,z+.02)
   beam((0,0,z+.03),b,.015,'6a8a3a',4);stem(b,(b[0],b[1],z+.18),.01)
   leaf((b[0],b[1],z+.18),a+rr(-.5,.5),.2,.2+.03*stage,.24+.03*stage,pick(c),.5,.35,5,.5)
  if stage>=3:
   for i in range(5):a=i*tau/5;face('f0c030',(.05,-.05,z+.28),(.05+.06*cos(a),-.05+.06*sin(a),z+.33),(.05+.06*cos(a+.6),-.05+.06*sin(a+.6),z+.33))
   r=.1 if stage==3 else .24;cc='4e7a30 5a8a38 466e2a'.split() if stage==3 else 'e07a28 ea8a30 d06a20 f09a40'.split()
   for i in range(8):
    a=i*tau/8;sphere(r*.38*cos(a),-.1+r*.38*sin(a),z+r*.8,r*.68,None,.95,8,5,cc)
   if stage==4:beam((0,-.1,z+r*1.5),(.03,-.12,z+r*1.5+.1),.03,'6a5a2a',5)
 elif kind=='strawberry':
  k=3+2*stage
  for i in range(k):
   a=i*tau/k+rr(-.2,.2);top=(.05*cos(a),.05*sin(a),z+.07+.02*stage);stem((0,0,z),top,.006)
   for j in [-1,0,1]:leaf(top,a+j*.6,.35,.08+.012*stage,.07+.008*stage,pick(c),.5,.3,4,.7)
  if stage>=3:
   for i in range(3):a=i*2.1+.4;petals(.09*cos(a),.09*sin(a),z+.2,.035,'f8f4ec')
   for i in range(5 if stage==4 else 3):
    a=i*1.3;x,y=.12*cos(a),.12*sin(a)-.04
    cyl(x,y,z+.05,.012,.06,'d83a30' if stage==4 else '9ab860',8,2.4);cyl(x,y,z+.085,.026,.012,'4a7a2a',6)
 elif kind=='tomato':
  H=.35+.15*stage
  if stage>=2:box(0,.06,z+H/2+.05,.04,.04,H+.1,oak);[cyl(0,.06,z+hh,.03,.03,rope,6) for hh in (H*.4,H*.75)]
  for j in range(2+stage):
   zz=z+.1+j*(H-.1)/(2+stage)
   for k in range(4):leaf((0,0,zz),k*1.57+j*.7,.25,.28,.2,pick(G['tomato']),.7,.3,5,.6)
  stem((0,0,z),(0,0,z+H),.016)
  if stage>=3:
   for i in range(5):
    a=i*1.4;x,y,zz=.12*cos(a),.12*sin(a)-.04,z+H*rr(.45,.85)
    sphere(x,y,zz,.05 if stage==4 else .035,'d83a28' if stage==4 else '7aa040',1,8,4)
   if stage==3:
    for i in range(3):gem(.1*cos(i*2),-.1,z+H*.9,.025,'f0c030')
 elif kind=='wheat':
  n=8+4*stage;H=.25+.15*stage;cols=G['wheat'] if stage<4 else G['gold']
  for i in range(n):
   x,y=rr(-.22,.22),rr(-.22,.22);h=H*rr(.8,1.1)
   leaf((x,y,z),rr(0,tau),1.3,h,.035,pick(cols),.25,.05)
   if stage>=3:
    tip=(x+rr(-.03,.03),y+rr(-.03,.03),z+h+.05);stem((x,y,z),tip,.006,pick(cols))
    for j in range(6):gem(tip[0]+j*.008,tip[1],tip[2]+j*.028-(j*j*.002 if stage==4 else 0),.026,pick(cols if stage==4 else '9ab454 a8c060'.split()))
CROPS=['cabbage','carrot','herb','lettuce','potato','pumpkin','strawberry','tomato','wheat']
# ---------------------------------------------------------------- garden pieces
def scarecrow():
 axis()
 for k in [-1,1]:box(k*.25,0,.05,.6,.08,.08,wood);box(0,k*.25,.05,.08,.6,.08,wood)
 box(0,0,.9,.1,.1,1.8,oak);box(0,0,1.35,1.3,.08,.08,oak)
 for i in range(8):box(rr(-.18,.18),-.02,1.0+rr(0,.45),.36,.22,.12,pick(['6a7a4a','7a6a4a','5a6a5a','8a6a3a']))
 box(0,-.02,1.15,.42,.26,.5,'6a6a4a');box(0,-.02,.82,.36,.22,.2,'5a4a3a')
 sphere(0,-.12,1.22,.11,'8a5a3a',1,10,5);cyl(0,-.23,1.22,.06,.02,'3a2a1a',10)
 for k in [-1,1]:
  box(k*.5,-.02,1.35,.36,.2,.2,'6a7a4a')
  for j in range(5):beam((k*.66,-.02,1.35),(k*.82,-.02+rr(-.08,.08),1.35+rr(-.15,.05)),.012,'d8b860',3)
 sphere(0,-.02,1.72,.16,'d8c090',1.1,10,6)
 for e in [-1,1]:gem(e*.06,-.17,1.76,.02,'2a1a10')
 cyl(0,-.02,1.86,.34,.04,'8a7a4a',14);cyl(0,-.02,1.98,.15,.22,'7a6a3a',12,.5)
 for i in range(10):a=i*tau/10;beam((.14*cos(a),-.02+.14*sin(a),1.6),(.2*cos(a),-.02+.2*sin(a),1.5),.01,'d8b860',3)
 place("post",0,0,.25)
def plank_bed(W,D,H,c=None):
 for k in [-1,1]:
  box(0,k*D/2,H/2,W,.08,H,pick(planks));box(k*W/2,0,H/2,.08,D,H,pick(planks))
  for q in [-1,1]:box(k*W/2,q*D/2,H/2+.02,.12,.12,H+.06,wood)
 box(0,0,H-.06,W-.1,D-.1,.06,soil[2])
def raised_bed():
 axis();W,D,H=1.8,1.1,.38;plank_bed(W,D,H)
 g=R.Random(4)
 for i,(x,y) in enumerate([(-.55,-.25),(0,-.25),(.55,-.25),(-.55,.25),(0,.25),(.55,.25)]):
  axis(x,y,0);kk=['cabbage','lettuce','cabbage','lettuce','herb','lettuce'][i];c=G[kk]
  k0=len(V);rosette(H-.04,6,.12,.1,c,.6,.4,.15 if kk=='lettuce' else 0,.4)
  if kk=='cabbage':sphere(0,0,H+.04,.06,None,.85,10,5,G['head'])
  grow(k0,H-.04,1.9,*pt(0,0,0)[:2])
 axis();place("bed",0,0,W,D)
def stone_ring_oval(rx,ry,h,n=22,cols=None,t=.22):
 for i in range(n):
  a=i*tau/n;x,y=rx*cos(a),ry*sin(a)
  sphere(x,y,h*.4,t*rr(.8,1.1),None,.55,7,3,cols or rock)
def flower_bed():
 axis();grey_stone(True);stone_ring_oval(1.05,.65,.2);grey_stone(False)
 cyl(0,0,.08,.95,.16,'3e2418',22,.98)
 for i in range(14):
  a=rr(0,tau);d=rr(0,.8)**.8;x,y=d*cos(a)*1.1,d*sin(a)*.65
  flowers(x,y,.25,.35)
 g=R.Random(3)
 for i in range(90):
  a=g.uniform(0,tau);d=g.random()**.6;x,y=.92*d*cos(a),.58*d*sin(a);c=g.choice(['f4f0f0','e870a0','7080d8','f4f0f0','f4a0c0','5a70c8'])
  petals(x,y,.36+g.uniform(0,.06),.05,c)
 place("bed",0,0,2.0,1.2)
def flower_box():
 axis();W,D,H=1.4,.5,.42
 plank_bed(W,D,H)
 for k in [-1,1]:box(k*W/2,-D/2-.02,H/2,.06,.04,H,iron)
 for i in range(6):flowers(-W/2+.15+i*.22,rr(-.1,.1),H+.06,.3)
 g=R.Random(9)
 for i in range(26):
  x,y=g.uniform(-W/2+.1,W/2-.1),g.uniform(-D/2+.08,D/2-.08);c=g.choice(['d83a3a','e04848','f4f0f0','8a70d0','c84040'])
  for j in range(5):aa=j*tau/5;face(c,(x,y,H+.18),(x+.05*cos(aa),y+.05*sin(aa),H+.2),(x+.05*cos(aa+.7),y+.05*sin(aa+.7),H+.2))
 for i in range(5):x=-W/2+.2+i*.25;beam((x,-D/2-.03,H),(x+rr(-.05,.05),-D/2-.06,H-.3-rr(0,.2)),.02,pick(leaves),4)
 place("planter",0,0,W,D)
def chicken_coop():
 """backyard chicken coop: little half-timber house on short legs, red tile roof, ramp and hatch on the −y side"""
 axis();W,D,H=1.4,1.1,.85;z0=.22
 for k in [-1,1]:
  for q in [-1,1]:box(k*(W/2-.06),q*(D/2-.06),z0/2,.1,.1,z0,wood)
 box(0,0,z0+H/2,W,D,H,wall)
 for k in [-1,1]:
  box(k*(W/2-.04),-D/2-.01,z0+H/2,.08,.04,H,wood);box(k*(W/2-.04),D/2+.01,z0+H/2,.08,.04,H,wood)
  box(W/2+.01,k*(D/2-.04),z0+H/2,.04,.08,H,wood)
 box(0,-D/2-.01,z0+.04,W,.04,.08,wood);box(0,-D/2-.01,z0+H-.04,W,.04,.08,wood)
 beam((-W/2+.05,-D/2-.02,z0+.08),(-.25,-D/2-.02,z0+H-.08),.03,wood)
 box(.25,-D/2-.02,z0+.25,.36,.04,.42,dark);box(.25,-D/2-.03,z0+.25,.32,.02,.38,'2a1a14')
 for i in range(5):a=i*tau/5;face('c84030',(-.3,-D/2-.03,z0+.6),(-.3+.06*cos(a),-D/2-.03,z0+.6+.06*sin(a)),(-.3+.06*cos(a+.6),-D/2-.03,z0+.6+.06*sin(a+.6)))
 for i in range(5):t=i/4;box(.25,-D/2-.25-t*.45,z0*(1-t)+.02,.36,.1,.03,pick(planks))
 from talchor_roof import surface, gable_fill
 import agrenor_parts as ap
 rp=surface(ap,W+.24,D+.39,z0+H,.72,.24,post=False)
 axis(0,-D/2,0);gable_fill(ap,W,z0+H,rp,-D/2,framing=False);axis(0,D/2,2);gable_fill(ap,W,z0+H,rp,D/2,framing=False);axis()
 sphere(.6,-.75,.15,.1,'f4ece0',.9,8,4);gem(.68,-.75,.26,.04,'d83a2a');sphere(-.5,-.85,.13,.09,'b8784a',.9,8,4)
 place("coop",0,0,W+.2,D+.2)
def lily_pond(stone_rim=False):
 axis();rx,ry=1.3,.85
 if stone_rim:
  for i in range(26):a=i*tau/26;sphere(rx*cos(a),ry*sin(a),.08,.18,None,.5,8,3,'e4d8c0 d8ccb0 ece2cc'.split())
  cyl(0,0,.05,rx-.05,.08,'c8baa0',24,.98)
 else:
  grey_stone(True)
  for i in range(18):a=i*tau/18+rr(-.1,.1);sphere(rx*1.02*cos(a),ry*1.02*sin(a),.05,rr(.14,.22),None,.6,8,3,rock)
  grey_stone(False)
 face('2a6a70',*[((rx-.08)*cos(i*tau/24),(ry-.08)*sin(i*tau/24),.12) for i in range(24)])
 face('3a8a88',*[((rx-.3)*cos(i*tau/24),(ry-.3)*sin(i*tau/24),.125) for i in range(24)])
 g=R.Random(5)
 for i in range(7):
  a=g.uniform(0,tau);d=g.uniform(.1,.75);x,y=d*cos(a)*rx*.8,d*sin(a)*ry*.8;r=g.uniform(.09,.15)
  face(g.choice(['4e7a2e','5a8a36','6a9a3e']),*[(x+r*cos(j*tau/10+.3),y+r*sin(j*tau/10+.3),.135) for j in range(10) if j!=0]+[(x,y,.135)])
  if i%3==0:
   for j in range(6):aa=j*tau/6;face('f8d8e4',(x,y,.16),(x+.06*cos(aa),y+.06*sin(aa),.2),(x+.06*cos(aa+.5),y+.06*sin(aa+.5),.2))
   gem(x,y,.17,.02,'f0c030')
 if not stone_rim:
  for x,y in [(-1.1,.5),(1.15,.4),(-.6,.8)]:
   for j in range(4):
    bx,by=x+rr(-.08,.08),y+rr(-.08,.08);leaf((bx,by,.1),rr(0,tau),1.4,rr(.5,.8),.03,pick(G['wheat']),.15,.05)
   tip=(x,y,.85);stem((x,y,.1),tip,.008);cyl(x,y,.8,.025,.14,'6a4a2a',6)
  for i in range(4):flowers(rx*cos(i*1.6+.4),ry*sin(i*1.6+.4)-.05,.18,.35)
 else:
  for x in [-.8,.9]:
   for j in range(4):leaf((x,.55,.15),rr(0,tau),1.4,rr(.4,.6),.03,pick(G['wheat']),.15,.05)
 place("water",0,0,2*rx,2*ry)
def stone_planter():
 """Chorasa stone planter: pale ashlar trough with carved rim and two clipped round shrubs"""
 axis();W,D,H=1.7,.8,.3
 cols='e8dcc4 ecdfc6 dccfb2'.split()
 box(0,0,H/2,W,D,H,cols[0]);box(0,0,H+.03,W+.1,D+.1,.06,cols[2]);box(0,0,.04,W+.08,D+.08,.08,cols[2])
 for i in range(5):box(-W/2+.25+i*.25,-D/2-.01,H/2,.12,.02,.18,cols[1])
 box(0,0,H+.02,W-.1,D-.1,.04,soil[1])
 for x in [-.38,.38]:sphere(x,0,H+.22,.22,None,.95,12,6,'4e7a2e 5a8a36 46702a 66923e'.split())
 place("planter",0,0,W,D)
PARTS={**{f'crop-{k}-{s}':(lambda k=k,s=s:crop(k,s)) for k in CROPS for s in (1,2,3,4)},
 'scarecrow':scarecrow,'raised-vegetable-bed':raised_bed,'flower-bed':flower_bed,'flower-box':flower_box,'chicken-coop':chicken_coop,
 'pond-lilies':lambda:lily_pond(False),'garden-pond':lambda:lily_pond(True),'stone-planter':stone_planter}
if __name__=='__main__':
 PART=sys.argv[1];assert PART in PARTS,'parts: '+' '.join(PARTS)
 R.seed(sum(map(ord,PART)));set_tiles(list(kit.HOTEL_RED),['c3592b','d06735','e17c41','813721']);PARTS[PART]();emit('garden-'+PART,'Garden · '+PART)
