"""Town landscape pieces in the R20 look (23 Dec 2026, user: maps of the other Talchor towns "แบบ R20 … ถ้าไม่มีก็สร้างใหม่"):
water edges, bridges, piers, retaining walls, stairs and the centrepiece of each town that has no fountain.
  scape_r20.py <model id>     front = −y (GLB +z) · heights are builder units (GLB = z × 1.109) · water lies at GLB −0.35
Ground heights and water come from js/town3d/scape.js; floors written here are what people walk on over water."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from farm_r18 import *
from talchor_roof import surface
from fx_markers import fx as fxm
ZK=1.109;DECK=['8a6a48','96754f','7d5f40','a07e56','86694a'];POST=['5e4630','6b5038','52402c'];ROCKS=rock[:4]+['a89684','cdb698'];GREY=['8f8d86','a3a098','7d7b76','b2aea4']
ap.GRAINS.update(DECK+POST);ap.TYP.update({c:2 for c in ROCKS+GREY})
def planks(x0,x1,y0,y1,z,along='x',h=.07,top=None):
 """a deck laid of single boards across the walking direction"""
 L=(x1-x0) if along=='x' else (y1-y0);n=max(2,round(L/.29));w=L/n
 for i in range(n):
  t=(i+.5)*w;zz=(top(t) if top else z)+rr(-.008,.008);o=rr(-.05,.05)
  if along=='x':box(x0+t,(y0+y1)/2+o,zz,w-.022,y1-y0,h,pick(DECK))
  else:box((x0+x1)/2+o,y0+t,zz,x1-x0,w-.022,h,pick(DECK))
def pile(x,y,z0,z1,r=.11):
 turned(FLAT(x,y,0),[(r*1.08,z0),(r,z0+.3),(r*.96,z1-.05),(r*.8,z1),(0,z1+.015)],pick(POST),12)
def rope(a,b,sag=.18,w=.045):bar([(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t-sag*4*t*(1-t)) for t in np.linspace(0,1,9)],w,w,'b08a55')
def pier(W):
 """4 m of pier along y"""
 axis();n=14;w=4/n   # boards of many lengths: the edge of the deck is never a ruled line
 for i in range(n):a,b=(W/2+rr(-.16,.12)-(rr(.1,.22) if rr(0,1)<.2 else 0) for _ in(0,1));box((b-a)/2,-2+(i+.5)*w,.16+rr(-.01,.01),a+b,w-.022,.07,pick(DECK))
 for x in(-W/2+.22,0,W/2-.22):box(x,0,.07,.13,3.98,.13,pick(POST))
 for y in(-1.5,1.5):
  box(0,y,-.02,W+.1,.15,.12,pick(POST))
  for x in(-W/2-.06,W/2+.06):pile(x+rr(-.04,.04),y+rr(-.12,.12),-1.3,(.62 if y<0 else .30)+rr(-.12,.22),.11+rr(-.015,.025))
 place('floor',0,0,W,4,.2)
def rail_side(xs,y,zf,h=.92):
 """posts at xs, two rails, along x at depth y; zf(x) = deck height"""
 for x in xs:bar([(x,y,zf(x)-.25),(x,y,zf(x)+h)],.13,.13,pick(POST));turned(FLAT(x,y,zf(x)+h),[(.085,0),(.10,.03),(.07,.09),(0,.11)],pick(POST),10)
 for k in(.45,.84):bar([(x,y,zf(x)+k*h) for x in np.linspace(xs[0],xs[-1],9)],.085,.07,pick(DECK))
def bridge_timber(L,W):
 """timber bridge along x: a clear bow, joists, handrails"""
 axis();f=lambda x:.10+.82*(1-(2*x/L)**2)
 n=round(L/.29);w=L/n
 for i in range(n):x=-L/2+(i+.5)*w;box(x,rr(-.05,.05),f(x)-.04+rr(-.006,.006),w-.016,W+rr(-.14,.12),.08,pick(DECK))
 for y in(-W/2+.25,0,W/2-.25):bar([(x,y,f(x)-.17) for x in np.linspace(-L/2+.1,L/2-.1,11)],.2,.2,pick(POST))
 for x in(-L*.24,L*.24):
  box(x,0,f(x)-.32,.22,W+.2,.18,pick(POST))
  for y in(-W/2+.05,0,W/2-.05):pile(x,y,-1.35,f(x)-.24,.13)
 for s in(-1,1):rail_side(list(np.linspace(-L/2+.3,L/2-.3,max(4,round(L/1.7)))),s*(W/2-.10),f);place('rail',0,s*(W/2-.10),L-.4,.2)
 n=round(L/.5)
 for i in range(n):x=-L/2+(i+.5)*L/n;place('floor',x,0,L/n+.02,W,f(x))
def lampstand(x,y,z):
 """stone pedestal with a lantern"""
 box(x,y,z+.12,.62,.62,.24,pick(ROCKS));box(x,y,z+.62,.46,.46,.8,pick(ROCKS));box(x,y,z+1.07,.6,.6,.12,pick(ROCKS));bar([(x,y,z+1.1),(x,y,z+1.9)],.08,.08,iron);turned(FLAT(x,y,z+1.86),[(.10,0),(.19,.10),(.20,.14)],iron,8)
 turned(FLAT(x,y,z+2.0),[(.15,0),(.17,.18),(.15,.36)],'ffdf68',8);turned(FLAT(x,y,z+2.36),[(.23,0),(.12,.14),(.05,.20),(0,.30)],iron,8);fxm('glow',x,y,z+2.2,r=.6)
def ashlar(x0,x1,y,z0,z1,d=.4,h=.3,sg=-1,cols=None):
 """courses of single stones along x, face toward sg·y"""
 z=z0;row=0
 while z<z1-.06:
  hh=min(h*rr(.9,1.1),z1-z);x=x0-(row%2)*rr(.15,.35)
  while x<x1-.08:
   w=rr(.42,.78);a,b=max(x,x0),min(x+w,x1)
   if b-a>.1:box((a+b)/2,y+rr(-.018,.018),z+hh/2,b-a-.018,d,hh-.016,pick(cols or ROCKS))
   x+=w
  z+=hh;row+=1
def bridge_stone():
 """the capital's bridge over the canal, along y: three arches, cobbled back, parapets and lamps"""
 axis();L,W=15.0,9.6;f=lambda y:.06+.74*max(0,1-(2*y/L)**2)**.85;SP=[(-3.35,1.30),(0,1.55),(3.35,1.30)]
 def under(y):
  z=-1.4
  for c,r in SP:
   if abs(y-c)<r:z=max(z,-.62+sqrt(max(0,1-((y-c)/r)**2))*(.72 if r<1.5 else .98))
  return z
 for s in(-1,1):   # spandrels: stones follow the curve of the back
  X=s*(W/2-.2);n=36
  for i in range(n):
   y=-L/2+.05+(i+.5)*(L-.1)/n;z=max(under(y),-1.4);t=f(y)-.05;k=max(1,round((t-z)/.3))
   if t-z<.08:continue
   for j in range(k):box(X,y+rr(-.01,.01),z+(j+.5)*(t-z)/k,.42+rr(-.02,.04),(L-.1)/n-.014,(t-z)/k-.014,pick(ROCKS))
  for c,r in SP:   # voussoirs
   for a in np.linspace(.12,pi-.12,13):
    q=[(c+(r+o)*cos(a+e),-.62+(r+o)*sin(a+e)*(.72/r if r<1.5 else .98/r)) for o,e in((.02,-.09),(.30,-.09),(.30,.09),(.02,.09))]
    lo=[(X+s*.02,y,z) for y,z in q];hi=[(X+s*.33,y,z) for y,z in q];ap.solid(lo,hi,pick(GREY[:2]+ROCKS[:2]))
  for y in(-1.72,1.72):   # cutwaters
   turned(FLAT(X+s*.1,y,0),[(.62,-1.4),(.60,-.1),(.50,.10),(0,.42)],lambda i,j:pick(ROCKS),12)
  ys=np.linspace(-L/2+.35,L/2-.35,30)   # parapet
  for a,b in zip(ys,ys[1:]):
   y=(a+b)/2;g=(f(b)-f(a))/(b-a);box(X,y,f(y)+.22,.36,b-a-.015,.46,pick(ROCKS),0,g);box(X,y,f(y)+.51,.50,b-a-.012,.13,pick(GREY[1:2]+ROCKS[2:4]),0,g)
  for y in(-L/2+.2,0,L/2-.2):lampstand(X,y,f(y)-.02)
  place('parapet',X,0,.5,L)
 # the back: setts in rows across the bridge, and a paler strip down the middle
 n=round(L/.42)
 for i in range(n):
  y=-L/2+(i+.5)*L/n;x=-W/2+.45;g=(f(y+.1)-f(y-.1))/.2
  while x<W/2-.5:
   w=rr(.38,.66);w=min(w,W/2-.42-x);box(x+w/2,y,f(y)-.05+rr(-.008,.008),w-.022,L/n-.022,.13,pick(['c9b294','d7c3a4'] if abs(x+w/2)<.9 else ROCKS+GREY[:2]),0,g);x+=w
  place('floor',0,y,W-.8,L/n+.02,f(y)+.01)
 for y in np.linspace(-L/2+.3,L/2-.3,24):box(0,y,(f(y)+under(y))/2-.1,W-1,.6,max(.1,f(y)-under(y)-.32),'8f8d86') if f(y)-under(y)>.45 else None
def quay():
 """4 m of quay wall along x, water in front"""
 axis();ashlar(-2,2,.12,-1.5,-.02,.46,.34);x=-2
 while x<1.95:w=min(rr(.7,1.05),2-x);box(x+w/2,.16,.07,w-.02,.66,.20,pick(ROCKS[2:]));x+=w
 for x in(-1.2,1.2):bar([(x,-.17,-1.2),(x,-.19,-.05)],.14,.12,pick(POST))   # rubbing timbers
def bollard():
 axis();place('post',0,0,.22);turned(FLAT(0,0,0),[(.26,0),(.24,.10),(.17,.18),(.16,.50),(.25,.60),(.24,.70),(0,.78)],iron,16)
 for h in(.26,.32,.38):turned(FLAT(0,0,h),[(.17,-.03),(.21,0),(.17,.03)],'b08a55',16)
def retaining(L=4,H=1.42):
 """a dry-stone retaining wall along x: battered face in front, the upper ground behind; origin = foot of the face"""
 axis();z=0;row=0
 while z<H-.05:
  h=min(rr(.24,.36),H-z);x=-L/2-(row%2)*.3
  while x<L/2-.06:
   w=rr(.35,.85);a,b=max(x,-L/2),min(x+w,L/2)
   if b-a>.12:box((a+b)/2,.30+.12*z/H+rr(-.03,.03),z+h/2,b-a-.02,.52,h-.018,pick(ROCKS+GREY[:2]))
   x+=w
  z+=h;row+=1
 x=-L/2
 while x<L/2-.05:w=min(rr(.55,.95),L/2-x);box(x+w/2,.42,H+.05,w-.02,.62,.15,pick(GREY));x+=w
 for i in range(5):x=rr(-1.8,1.8);flowers(x,.0,rr(.15,.4),rr(.25,.45))
 for i in range(4):x=rr(-1.8,1.8);flowers(x,.12,H+.12,rr(.3,.5))
 place('wall',0,.35,L,.7)
def stairs():
 """stone steps up a terrace, along y: foot at y = 0, 1.42 up over 3.6 m, cheek walls with lamps"""
 axis();n=10;H,D,W=1.42,3.6,3.4
 for i in range(n):
  x=-W/2;y=(i+.5)*D/n
  while x<W/2-.05:w=min(rr(.6,1.2),W/2-x);box(x+w/2,y+.06,(i+1)*H/n-.12,w-.015,D/n+.14,.26,pick(ROCKS));x+=w
 for s in(-1,1):
  X=s*(W/2+.24)
  for i in range(9):
   y=-.1+(i+.5)*(D+.5)/9;t=max(0,min(1,y/D))*H;box(X,y,(t+.42)/2,.42,(D+.5)/9-.012,t+.42,pick(ROCKS));box(X,y,t+.47,.54,(D+.5)/9-.01,.12,pick(GREY))
  place('cheek',X,D/2,.5,D+.6)
 for s in(-1,1):box(s*(W/2+.24),-.25,.36,.6,.6,.72,pick(ROCKS));turned(FLAT(s*(W/2+.24),-.25,.72),[(.36,0),(.36,.07),(.10,.14),(.16,.22),(.22,.36),(.16,.50),(0,.56)],pick(GREY),14)
def rail(L=4):
 axis()
 for i in range(6):x=-L/2+(i+.5)*L/6;box(x,0,.05,.20,1.35,.10,pick(POST))
 for s in(-1,1):box(0,s*.42,.13,L,.07,.09,'5b5a62');box(0,s*.42,.10,L,.13,.03,'5b5a62')
def buffer():
 axis();place('buffer',0,0,.5,1.4)
 for s in(-1,1):bar([(.55,s*.45,.02),(0,s*.45,.80)],.14,.14,pick(POST));bar([(0,s*.45,0),(0,s*.45,.95)],.16,.16,pick(POST))
 box(-.05,0,.72,.2,1.4,.24,pick(DECK))
def crystal(x,y,z,h,r,c,lean=(0,0)):
 T=lambda u,v,k:(x+u+lean[0]*k,y+v+lean[1]*k,z+k);turned(T,[(r*.8,0),(r,h*.18),(r*.92,h*.72),(0,h)],c,6)
def crystals():
 """a cluster of blue mine crystals on a slab of ore"""
 axis();place('ore',0,0,.62)
 for i in range(9):a=i*tau/9;stone(.45*cos(a),.42*sin(a),0,rr(.18,.30),pick(GREY))
 for i in range(9):a=rr(0,tau);d=rr(0,.42);h=rr(.4,.8)*(1.5-d);crystal(d*cos(a),d*sin(a),.1,h,rr(.08,.15),pick(['4fa8d8','6cc4ea','3f8fc6','8fdcf4']),(.35*d*cos(a),.35*d*sin(a)))
 fxm('glow',0,0,.6,r=.5)
def ore(x,y,z,w,n):
 for i in range(n):a=rr(0,tau);d=w*sqrt(rr(0,1));gem(x+d*cos(a),y+d*sin(a),z+(w-d)*.55,rr(.10,.19),pick(['6a6a72','8a7a6a','b08850','5a5a60','6cc4ea','7d7b76']))
def ore_scale():
 """the great ore scale of Deepcairn: a stone foot, a timber mast, a beam with two pans"""
 axis();place('scale',0,0,1.5);place('pan',-2.6,0,.95);place('pan',2.6,0,.95)
 for r,z,h in((1.75,0,.24),(1.35,.24,.24)):
  n=round(r*7)
  for i in range(n):a=(i+.5)*tau/n;b=.42;q=[(r*cos(a-pi/n+.012),r*sin(a-pi/n+.012)),(r*cos(a+pi/n-.012),r*sin(a+pi/n-.012)),((r-b)*cos(a+pi/n-.012),(r-b)*sin(a+pi/n-.012)),((r-b)*cos(a-pi/n+.012),(r-b)*sin(a-pi/n+.012))];ap.solid([(x,y,z) for x,y in q],[(x,y,z+h) for x,y in q],pick(ROCKS))
  turned(FLAT(0,0,z),[(r-.38,h*.96),(0,h*.96)],GREY[1],24)
 for k in range(4):a=k*pi/2+pi/4;bar([(1.0*cos(a),1.0*sin(a),.45),(.16*cos(a),.16*sin(a),2.5)],.17,.17,pick(POST))
 bar([(0,0,.45),(0,0,4.35)],.34,.34,'6b5038');turned(FLAT(0,0,4.3),[(.26,0),(.30,.08),(.12,.18),(.18,.30),(0,.46)],brass,14)
 bar([(x,0,4.02+.10*(1-(x/2.8)**2)+.03*x) for x in np.linspace(-2.8,2.8,13)],.26,.22,'8a552a');turned(FRONT(0,-.16,4.1),[(.30,0),(.30,.07),(.12,.12),(0,.12)],brass,18)
 for s in(-1,1):
  X=2.6*s;top=4.0+.03*X;pz=1.05+.03*X
  for a in(pi/6,5*pi/6,3*pi/2):bar([(X,0,top),(X+.78*cos(a),.78*sin(a),pz+.1)],.035,.035,iron)
  turned(FLAT(X,0,pz),[(0,-.12),(.5,-.08),(.86,.05),(.92,.14),(.86,.13),(.5,.02),(0,0)],'6a5a4a',22);ore(X,0,pz+.12,.6,26) if s<0 else [box(X-.3+.3*(i%3),-.2+.4*(i//3),pz+.18,.26,.34,.30,pick(GREY[:2]),0,0) for i in range(6)]
 for x,y in((-1.5,1.5),(1.5,1.6)):ore(x,y,.0,.45,14)
def bonfire():
 """the camp's great fire: a ring of boulders, a wigwam of logs, embers"""
 axis();place('fire',0,0,1.9)
 for i in range(17):a=i*tau/17;stone(1.62*cos(a),1.62*sin(a),0,rr(.24,.34),pick(ROCKS+GREY))
 turned(FLAT(0,0,0),[(1.4,.05),(1.0,.12),(0,.2)],'2f2826',20)
 for i in range(11):
  a=i*tau/11+rr(-.1,.1);r=rr(.95,1.15);h=rr(1.7,2.3);bar([(r*cos(a),r*sin(a),.08),(.10*cos(a+2.6),.10*sin(a+2.6),h)],.19,.19,pick(POST+['3a2c22','4a372a']))
 for i in range(26):a=rr(0,tau);d=rr(0,.9);gem(d*cos(a),d*sin(a),.18,rr(.07,.14),pick(['ffbc39','f08030','e06030','ffdf68','2a2628']))
 for x,y,z,r in((0,0,.55,.95),(.35,.2,.45,.6),(-.35,-.15,.45,.6),(0,0,1.35,.6)):fxm('fire',x,y,z,r=r)
 fxm('smoke',0,0,2.6,r=.6)
def log_seat():
 """half a log on two blocks, seats two"""
 axis();place('seat',0,0,1.7,.55)
 for x in(-.55,.55):box(x,0,.13,.28,.48,.26,pick(POST))
 T=SIDE(0,0,.34);turned(T,[(0,-.86),(.24,-.85),(.26,-.80),(.25,0),(.26,.80),(.24,.85),(0,.86)],lambda i,j:pick(POST+['6b5038']),14);box(0,0,.53,1.62,.40,.08,pick(DECK))
def beacon():
 """the pass's beacon: a round stone drum with a stair ledge, an iron basket of fire on top"""
 axis();place('drum',0,0,1.95)
 z=0
 for k in range(12):
  h=.36;r=1.85-.045*k;n=round(r*8.2)
  for i in range(n):
   a0=(i+.5*(k%2))*tau/n+.008;a1=a0+tau/n-.016;q=[((r+rr(-.02,.02))*cos(a0),r*sin(a0)),(r*cos(a1),r*sin(a1)),((r-.4)*cos(a1),(r-.4)*sin(a1)),((r-.4)*cos(a0),(r-.4)*sin(a0))];ap.solid([(x,y,z+.006) for x,y in q],[(x,y,z+h-.006) for x,y in q],pick(ROCKS[:1]+GREY+['a89684']))
  z+=h
 turned(FLAT(0,0,z),[(1.38,-.05),(1.62,.0),(1.68,.12),(1.62,.22),(0,.22)],lambda i,j:pick(GREY),24);z+=.22
 for i in range(10):a=(i+.5)*tau/10;box(1.42*cos(a),1.42*sin(a),z+.2,.36,.36,.4,pick(GREY))
 for i in range(12):   # steps wound round the drum
  a=-pi/2+i*.27;zz=.3*(i+1);q=[(1.7*cos(a),1.7*sin(a)),(1.7*cos(a+.25),1.7*sin(a+.25)),(2.35*cos(a+.25),2.35*sin(a+.25)),(2.35*cos(a),2.35*sin(a))][::-1];ap.solid([(x,y,zz-.2) for x,y in q],[(x,y,zz) for x,y in q],pick(GREY))
 for i in range(8):a=i*tau/8;bar([(.35*cos(a),.35*sin(a),z),(.75*cos(a),.75*sin(a),z+.75),(.82*cos(a),.82*sin(a),z+1.25)],.07,.07,iron)
 for r,h in((.72,.7),(.83,1.2)):turned(FLAT(0,0,z+h),[(r,-.04),(r+.05,0),(r,.04)],iron,20)
 for i in range(16):a=rr(0,tau);d=rr(0,.5);gem(d*cos(a),d*sin(a),z+.55+rr(0,.3),rr(.1,.17),pick(['3a2c22','ffbc39','f08030','e06030']))
 fxm('fire',0,0,z+.95,r=.95);fxm('fire',.1,.1,z+1.5,r=.6);fxm('smoke',0,0,z+2.3,r=.5)
 for a in(-pi/2+.7+pi,):
  ap.solid(*[[(1.86*cos(a+u)*k,1.86*sin(a+u)*k,z0) for u,z0 in((-.35,3.3),(.35,3.3),(.35,1.4),(0,1.05),(-.35,1.4))] for k in(1.0,1.03)],'3e5a7a')
def crane():
 """harbour crane: a turning timber house on a stone foot, a jib with a load of crates"""
 axis();place('crane',0,0,1.9)
 for k in range(3):
  r=1.9-.12*k;n=14
  for i in range(n):a=(i+.5*(k%2))*tau/n+.01;b=a+tau/n-.02;q=[(r*cos(a),r*sin(a)),(r*cos(b),r*sin(b)),((r-.5)*cos(b),(r-.5)*sin(b)),((r-.5)*cos(a),(r-.5)*sin(a))];ap.solid([(x,y,k*.34) for x,y in q],[(x,y,k*.34+.33) for x,y in q],pick(ROCKS))
 turned(FLAT(0,0,1.0),[(1.7,0),(1.5,.04),(0,.04)],GREY[1],24)
 for s in(-1,1):
  for y in(-.8,.9):bar([(s*.95,y,1.0),(s*.80,y*.9,4.2)],.22,.22,pick(POST))
  bar([(s*.92,-.8,1.4),(s*.84,.85,3.7)],.13,.13,pick(DECK));bar([(s*.9,-.85,4.15),(s*.9,1.05,4.15)],.2,.2,pick(POST))
  T=SIDE(s*.42,.25,2.45);turned(T,[(1.05,-.06),(1.18,-.06),(1.18,.06),(1.05,.06)],pick(DECK),26)
  for k in range(4):a=k*pi/4;bar([(s*.42,.25-1.08*cos(a),2.45-1.08*sin(a)),(s*.42,.25+1.08*cos(a),2.45+1.08*sin(a))],.08,.08,pick(POST))
 for i in range(20):a=i*tau/20;box(0,.25+1.10*cos(a),2.45+1.10*sin(a),.86,.12,.12,pick(DECK))
 bar([(-.55,.25,2.45),(.55,.25,2.45)],.16,.16,iron)
 ap.red[:]=GREEN;ap.RIDGE[:]=['3c5140','51664b','566b50','334239'];axis(0,.1,1);surface(ap,2.5,2.9,4.15,.95,.34,[],1.0);axis()
 for s in(-1,1):bar([(s*.34,-.2,3.2),(s*.20,-2.6,4.7),(s*.10,-4.7,6.2)],.24,.20,pick(DECK))
 for t in(.3,.55,.8):q=lambda s:(s*(.34-.24*t),-.2-4.5*t,3.2+3.0*t);bar([q(-1),q(1)],.1,.1,pick(POST))
 for s in(-1,1):bar([(s*.1,-4.6,6.15),(s*.7,1.2,5.0)],.04,.04,'b08a55')
 T=SIDE(0,-4.7,6.1);turned(T,[(0,-.10),(.26,-.10),(.22,0),(.26,.10),(0,.10)],iron,18);bar([(0,-4.95,6.1),(0,-4.95,2.35)],.05,.05,'b08a55')
 for a in range(4):bar([(0,-4.95,2.35),(.42*cos(a*pi/2+pi/4),-4.95+.42*sin(a*pi/2+pi/4),1.7)],.035,.035,'b08a55')
 box(0,-4.95,1.35,.85,.85,.7,DECK[1])
 for s in(-1,1):box(s*.36,-5.38,1.35,.12,.05,.72,POST[0]);box(0,-5.39,1.35+s*.28,.86,.05,.12,POST[0])
def hull(L,W,D,cols,z0=-.52,trans=.45):
 """clinker boat along x, bow at +x: overlapping strakes; returns the gunwale curve g(t, side)"""
 def P(t,k,sd):   # t 0 stern … 1 bow · k 0 keel … 1 gunwale
  w=W/2*(1-max(0,(t-.45)/.55)**2.3)*(trans+(1-trans)*min(1,t/.35)**.6);sheer=.30*(t-.45)**2*D*3
  return (-L/2+L*t+(.10*L*k*max(0,t-.7)/.3),sd*w*(k**.55),z0+(D+sheer)*k+.14*max(0,t-.75)*(1-k)*D)
 S=5;N=18
 for sd in(-1,1):
  for s in range(S):
   for i in range(N):
    a,b=i/N,(i+1)/N;o=.03;k0,k1=s/S,(s+1)/S+.03;c=cols[s%len(cols)]
    q=[P(a,k0,sd),P(b,k0,sd),P(b,min(1,k1),sd),P(a,min(1,k1),sd)];q[0]=(q[0][0],q[0][1]+sd*o,q[0][2]);q[1]=(q[1][0],q[1][1]+sd*o,q[1][2])
    face(c,*(q if sd<0 else q[::-1]));face(cols[-1],*[(x,y-sd*.05,z+.01) for x,y,z in (q[::-1] if sd<0 else q)])
  bar([(lambda p:(p[0],p[1],p[2]+.02))(P(t,1,sd)) for t in np.linspace(0,1,20)],.10,.09,'6b5038')
 lo=[P(0,k,-1) for k in(1,.6,.25,.02)]+[P(0,k,1) for k in(.02,.25,.6,1)];face(cols[0],*lo);face(cols[0],*[(x+.05,y,z) for x,y,z in lo[::-1]])
 bar([P(1,k,1) for k in np.linspace(0,1,6)]+[(P(1,1,1)[0]+.05,0,P(1,1,1)[2]+.25)],.14,.12,'52402c',(0,1,0))
 return P
def barge():
 """a lake trader lying at the quay: mast, furled sail, crates and barrels"""
 axis();place('boat',0,0,7.4,2.6);P=hull(7.6,2.7,1.25,['7d4a38','8a5a40','96754f','6b5038'])
 planks(-3.4,2.7,-.95,.95,.16,'x')
 bar([(.5,0,0),(.5,0,6.2)],.20,.20,'8a6a48');turned(FLAT(.5,0,6.2),[(.12,0),(.14,.06),(0,.18)],brass,10)
 for k in range(3):bar([(-1.9+.0*k,-.1+.1*k,4.9+.05*k),(2.9,-.1+.1*k,4.95+.05*k)],.14,.14,DECK[1]) if k==1 else None
 T=SIDE(.5,-.06,4.72);turned(T,[(0,-2.1)]+[(.17+.05*abs(sin(h*3.2)),h) for h in np.linspace(-2.05,2.05,24)]+[(0,2.1)],'efe2c4',14)
 for h in(-1.6,-.8,0,.8,1.6):hoop(T,.21,h,.03,'b08a55',14)
 for a in((3.9,0,1.5),(-3.6,-.9,.9),(-3.6,.9,.9)):bar([(.5,0,5.9),a],.035,.035,'8a6a48')
 for x,y,s in((-1.4,.35,.62),(-1.3,-.4,.55),(-2.1,.1,.6)):box(x,y,.22+s/2,s,s,s,pick(DECK));[box(x,y,.22+k*s,s+.05,s+.05,.07,POST[0]) for k in(.12,.9)]
 for x,y in((1.6,.45),(1.7,-.35),(2.3,.05)):turned(FLAT(x,y,.18),smooth([(.20,0),(.27,.22),(.28,.38),(.26,.56),(.20,.76)],2)+[(0,.74)],pick(['8a5a34','96602f']),14);[hoop(FLAT(x,y,.18),.265,h,.025,iron,14) for h in(.18,.58)]
def ferry():
 """the flat lake ferry of Willowshore: a wide deck, a canopy, a steering oar"""
 axis();place('boat',0,0,7.8,3.2);P=hull(8.0,3.4,.92,['4f7288','5d8098','86694a','6b5038'],-.50,.8);planks(-3.7,2.9,-1.35,1.35,.26,'x')
 for x in(-2.6,.6):
  for y in(-1.15,1.15):bar([(x,y,.2),(x,y,2.35)],.13,.13,pick(POST))
 f=lambda u,v:(-2.95+3.9*u,-1.55+3.1*v,2.42+.55*sin(v*pi)-.10*sin(u*pi)*sin(v*pi));cloth(f,16,12,lambda u,v:'efe2c4' if int(u*8)%2 else '4f7288',.03)
 for x in np.linspace(-2.6,.6,3):bar([(x,-1.45+2.9*t,2.38+.55*sin(t*pi)) for t in np.linspace(0,1,9)],.08,.08,pick(DECK))
 for y in(-1.0,1.0):box(-1.0,y,.62,2.6,.40,.08,pick(DECK));[box(x,y,.44,.12,.34,.34,pick(POST)) for x in(-2.0,0)]
 bar([(-3.4,.3,1.5),(-4.6,.5,-.3)],.10,.10,DECK[1]);box(-4.55,.49,-.25,.5,.06,.5,DECK[2]);bar([(3.0,0,.3),(3.0,0,2.7)],.11,.11,POST[1]);lamp(3.0,-.1,2.35)
def washhouse():
 """open wash-house of the terraced lanes: a swept roof on posts over a long basin, washing on the rail"""
 axis();W,D=9.0,5.6
 for x in(-3.6,0,3.6):
  for y in(-2.1,2.1):
   box(x,y,.22,.62,.62,.44,pick(ROCKS));bar([(x,y,.4),(x,y,3.0)],.26,.26,pick(POST));place('post',x,y,.3)
   for s in(-1,1):
    if abs(x+s*3.6)<=3.7:bar([(x,y,2.25),(x+s*.45,y,2.72),(x+s*.72,y,2.95)],.15,.15,pick(DECK))
 for y in(-2.1,2.1):bar([(-4.3,y,3.0),(4.3,y,3.0)],.26,.26,'6b5038')
 for x in(-3.6,-1.2,1.2,3.6):bar([(x,-2.4,3.05),(x,2.4,3.05)],.2,.2,pick(DECK))
 ap.red[:]=['913e31','ad5038','b35035','9d4834','b85c3d','96402e'];ap.RIDGE[:]=['9c5738','aa6040','b66a40','733b2c'];axis(0,0,1);p=surface(ap,D+1.3,W+1.1,3.02,.80,.36,[],D/2);axis()
 for s in(-1,1):   # boarded gables
  for y in np.linspace(-2.0,2.0,11):h=p.height(1,min(1,abs(y)/p.r),s*4.3)-.25;box(s*4.3,y,(3.1+h)/2,.10,.38,max(.1,h-3.1),pick(['ffe5bc'] if 0 else DECK))
 for i in range(20):   # basin of blocks
  for s in(-1,1):
   if i<12:box(-2.75+(i+.5)*5.5/12,s*.95,.38,5.5/12-.015,.34,.76,pick(ROCKS));box(-2.75+(i+.5)*5.5/12,s*1.02,.82,5.5/12-.012,.56,.13,pick(GREY[1:]+ROCKS[2:4]),0,s*.22)
 for s in(-1,1):
  for k in range(4):box(s*2.92,-.78+.52*k,.38,.34,.50,.76,pick(ROCKS));box(s*2.95,-.78+.52*k,.82,.50,.51,.13,pick(GREY[1:]))
 f=lambda u,v:(-2.75+5.5*u,-.8+1.6*v,.63+.012*sin(u*31+v*7)+.012*sin(v*17-u*9));cloth(f,30,9,lambda u,v:pick(['2f8a9c','3a9aa8','46a8b2','5cbcc0']),.01);fxm('ripple',0,0,.66,r0=.2,r1=.8,hits=[(-1.6,0),(1.4,.2)])
 bar([(0,2.0,.0),(0,2.0,1.35)],.26,.26,GREY[1]);bar([(0,2.0,1.25),(0,1.5,1.3),(0,1.0,1.15)],.13,.11,iron);fxm('fall',0,1.0,1.1,v=(0,-.35,0),g=4.4,z1=.64,w=.12)
 place('basin',0,0,6.3,2.4)
 for x,c in((-3.0,'e8dcc6'),(-2.1,'5d8098'),(-1.3,'f2e8d4'),(.9,'c96f4a'),(1.8,'f2e8d4'),(2.7,'d9a14a')):   # washing
  w=rr(.55,.75);h=rr(.9,1.2);f0=len(ap.F);cloth(lambda u,v,x=x,w=w,h=h:(x-w/2+w*u,2.1+.05*sin(u*9+v*4),2.55-h*v),6,6,lambda u,v,c=c:c,.02)
 bar([(-3.6,2.1,2.56),(3.6,2.1,2.56)],.04,.04,'b08a55')
 for x in(-3.3,3.3):turned(FLAT(x,-.9,0),[(.30,0),(.40,.36),(.42,.42),(.36,.40),(0,.30)],'96754f',16);sack(x+.05,.3,.24)
def slipway():
 """a boat being built: keel blocks, ribs, the first strakes, a ladder"""
 axis();place('hull',0,0,7.0,2.8)
 for x in np.linspace(-3,3,6):box(x,0,.16,.35,1.5,.32,pick(POST))
 bar([(-3.4,0,.42),(3.0,0,.42),(3.7,0,.9),(4.0,0,1.9)],.20,.20,DECK[1],(0,1,0));bar([(-3.4,0,.42),(-3.6,0,1.7)],.18,.18,DECK[2],(0,1,0))
 wd=lambda x:1.35*(1-max(0,(x+.2)/4.2)**2.2)*(1 if x>-2.4 else 1-.35*((-2.4-x)/1.0)**2)
 for x in np.linspace(-3.2,3.0,13):
  w=wd(x)
  for s in(-1,1):bar([(x,s*w*sin(t*pi/2)**.8,.48+1.35*(1-cos(t*pi/2))**.9) for t in np.linspace(.02,1,9)],.11,.11,pick(DECK),(1,0,0))
 for s in(-1,1):
  for k in range(3):
   t=.30+.17*k;pts=[(x,s*(wd(x)*sin(t*pi/2)**.8+.07),.48+1.35*(1-cos(t*pi/2))**.9) for x in np.linspace(-3.4,3.1 if k<2 else .8,16)];bar(pts,.20,.05,pick(DECK),(0,s,0) if 0 else (0,1,.4*s))
  for x in(-2,1.6):bar([(x,s*2.0,.0),(x,s*1.35,1.5)],.12,.12,pick(POST))
 for s in(-1,1):bar([(-.6+.22*s,-2.3,0),(-.6+.22*s,-1.35,2.0)],.07,.07,DECK[3])
 for k in range(6):t=(k+.6)/6.5;box(-.6,-2.3+.95*t,2.0*t,.46,.06,.06,DECK[0])
 for i in range(5):box(3.2+rr(-.1,.1),-1.7+.05*i,.06+.09*i,1.9,.26,.08,pick(DECK))
def lilies():
 """water plants: lily pads with flowers and a tuft of rushes (origin on the water)"""
 axis()
 for i in range(11):
  a=rr(0,tau);d=rr(.1,1.25);x,y=d*cos(a),d*sin(a)*.8;r=rr(.14,.26);b=rr(0,tau);c=pick(['4d6b2e','5d7d36','6f9040','557a34']);T=lambda u,v,h:(x+u,y+v,h);P=[(x+r*cos(b+.3+t*5.7),y+r*sin(b+.3+t*5.7),.03+.02*(j%2)) for j,t in enumerate(np.linspace(0,1,11))]
  for q,w in zip(P,P[1:]):face(c,(x,y,.025),q,w)
  if i%3==0:
   for k in range(8):t=k*tau/8;face(pick(['f6d9e0','fff4ee','eeb3c4']),(x,y,.05),(x+.06*cos(t-.4),y+.06*sin(t-.4),.09),(x+.13*cos(t),y+.13*sin(t),.15),(x+.06*cos(t+.4),y+.06*sin(t+.4),.09))
   gem(x,y,.10,.03,'f1c428')
P={'scape-pier':lambda:pier(2.6),'scape-pier-wide':lambda:pier(5.0),'scape-bridge-timber':lambda:bridge_timber(10.4,5.4),'scape-bridge-foot':lambda:bridge_timber(9.0,3.4),'scape-bridge-stone':bridge_stone,'scape-quay':quay,'scape-bollard':bollard,
 'scape-retaining':retaining,'scape-stairs':stairs,'scape-rail':rail,'scape-rail-buffer':buffer,'scape-crystals':crystals,'scape-ore-scale':ore_scale,'scape-bonfire':bonfire,'scape-log-seat':log_seat,'scape-beacon':beacon,'scape-crane':crane,
 'scape-barge':barge,'scape-ferry':ferry,'scape-washhouse':washhouse,'scape-slipway':slipway,'scape-lilies':lilies}
if __name__=='__main__':P[ME]();emit(ME,'Agrenor town landscape · '+ME)
