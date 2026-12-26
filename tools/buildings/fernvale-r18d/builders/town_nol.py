"""Nolasa's town pieces: the contract scales, the brick gate arches, the wagon shed, the wheelwright's forge."""
from town_kit import *
from realm_nol import *
def scales():
 """Nolasa · the contract scales: a brick plinth with the diamond band, a tall post, brass pans as wide as a cart, one pennant for every trade"""
 axis();n=0
 for s,z0,z1 in ((6.6,0,.18),(5.4,.18,.36)):paving(-s/2,s/2,-s/2,s/2,z1,B2+B[:2],.62,z1-z0+.02);deck(0,0,s,s,z1)
 b=(-1.05,1.05,-1.05,1.05);body(b,.3,1.75,LI[0])
 for f in 'SENW':
  L=side(b,f);courses(L,.36,1.75,.23,.46,B,[],.15,-.03);k=6
  for i in range(k):diamond(-L/2+(i+.5)*L/k,1.42,.15,RED[0] if i%2 else LI[0],-.14,.07)
  box(0,-.08,1.80,L+.42,.42,.16,LI[1]);box(0,-.08,.48,L+.36,.36,.24,B2[0])
 axis();place('plinth',0,0,2.6,2.6);turned(FLAT(0,0,1.85),[(.46,0),(.42,.16),(.27,.28),(.23,3.2),(.36,3.32),(.36,3.5),(.20,3.6),(.16,4.1),(0,4.15)],lambda i,j:BRASS if j in (0,1,4,5) else BM[0],16)
 a=.045;P=lambda x:(x,-.30,5.2+a*x);bar([P(-2.9),(-1.5,-.30,5.32-a*1.5),(0,-.30,5.42),(1.5,-.30,5.32+a*1.5),P(2.9)],.22,.20,BRASS);turned(FRONT(0,-.18,5.30),[(.36,0),(.36,.26),(.22,.32),(0,.34)],BRASS,18);bar([(0,-.44,5.4),(.0,-.44,6.3)],.06,.05,RED[0])
 for k in (-1,1):
  x,_,z=P(k*2.75);d=1.05+k*.12;zp=1.45+k*.12
  for i in range(4):e=i*tau/4+.785;bar([(x,-.30,z-.05),(x+.80*cos(e),-.30+.80*sin(e),zp+.10)],.045,.045,BRASS)
  turned(FLAT(x,-.30,zp-.26),[(0,0),(.36,.02),(.78,.20),(.92,.34),(.86,.36),(.70,.26),(0,.14)],BRASS,24);place('pan',x,-.3,.92)
  if k<0:
   for u,v,s in ((-.25,.1,.75),(.25,-.1,.7),(.05,.3,.65)):bag(x+u,-.3+v,zp-.10,s,'c9a878')
  else:
   for u,v,z in ((-.2,0,0),(.2,.05,0),(0,0,.30)):box(x+u,-.3+v,zp+.02+z,.36,.36,.28,'8a9096')
 for i in (-1,1):
  for j in (-1,1):axis();post(i*2.3,j*2.3,.36,1.25,.46);place('post',i*2.3,j*2.3,.3)
 axis();pole(-2.3,2.3,1.5,4.2,['b23a2b','d9822b','7fa6c2']);pole(2.3,2.3,1.5,4.2,['d9822b','7fa6c2','b23a2b']);lamps.extend([pt(0,-1.2,2.2)]);finish()
def gate():
 """Nolasa · brick gate arch over the caravan road: seven metres clear, wide enough for two wagons"""
 axis();W2=3.75;T_=2.2;H=6.1
 for k in (-1,1):
  b=(k*W2,k*(W2+1.75),-1.1,1.1);b=(min(b[:2]),max(b[:2]),-1.1,1.1);body(b,0,H,LI[0]);place('pier',(b[0]+b[1])/2,0,1.85,2.3)
  for f in 'SENW':
   L=side(b,f);courses(L,0,1.0,.25,.5,B2,[],.18,-.05);courses(L,1.0,H,.255,.50,B,[(-.42,.42,2.0,4.4)] if f in 'SN' else [],.15,-.03);quoins(L,0,H,B2,.33,.45,.30,.20)
   if f in 'SN':box(0,-.02,3.2,.84,.06,2.4,LI[0]);arch(0,4.35,.84,.14,.25,.20,7);[diamond(0,2.4+j*.55,.20,RED[0] if j%2 else 'd9822b',-.08,.07) for j in range(4)]
 axis();n=27;z0=3.6;P=lambda t,e:((W2+e)*cos(t),z0+(1.75+e)*sin(t))
 for i in range(n):   # the arch ring, two colours, and brick up to the band
  a,c=pi*i/n+.006,pi*(i+1)/n-.006;q=[P(a,0),P(a,.50),P(c,.50),P(c,0)];solid(*[[(s,y,t) for s,t in q] for y in (1.16,-1.16)],RED[i%2] if i%2 else LI[0])
 m=34
 for i in range(m):
  x=-W2+(i+.5)*2*W2/m;zb=z0+(1.75+.46)*sqrt(max(0,1-(x/(W2+.46))**2));k=max(1,round((H-zb)/.24))
  for j in range(k):box(x,0,zb+(j+.5)*(H-zb)/k,2*W2/m-.012,2.18,(H-zb)/k-.012,pick(B))
 e=(-W2-1.75,W2+1.75,-1.1,1.1);axis();box(0,0,H+.10,11.5,2.7,.22,LI[1]);parapet(e,H+.2,.62)
 pole(-W2-.9,0,H+1.3,2.6,['b23a2b','d9822b']);pole(W2+.9,0,H+1.3,2.6,['7fa6c2','b23a2b'])
 for k in (-1,1):side((-9,9,-1.1,1.1),'S');lantern(k*(W2+.9),-.40,1.75);axis(k*(W2+.9),1.1,2);lantern(0,-.40,1.75)
 finish()
def wheel(x,y,z,r,c=BM,ax=0):
 """spoked wagon wheel; its axle runs along y (ax 0) or x"""
 T=(lambda u,v,h:(x+u,y+h,z+v)) if not ax else (lambda u,v,h:(x+h,y+u,z+v));n=(0,-1,0) if not ax else (1,0,0);bar([T(r*cos(a),r*sin(a),0) for a in np.linspace(0,tau,19)],.12,.09,c[0],n)
 for i in range(8):a=i*tau/8;bar([T(.08*cos(a),.08*sin(a),0),T(r*.95*cos(a),r*.95*sin(a),0)],.055,.05,c[1],n)
 turned(lambda u,v,h:T(u,v,h-.12),[(0,0),(.11,0),(.11,.24),(0,.24)],BRASS,10)
def wagonshed():
 """Nolasa · the guild's wagon shed: four open bays between brick posts, vigas and a diamond parapet, wheels and harness on the back wall"""
 b=(-8.4,8.4,-3.9,4.2);H=4.3;axis();paving(-8.5,8.5,-4.2,4.2,.10,B2+['b98a5a'],.75,.10)
 for q in ((-8.4,8.4,3.7,4.2),(-8.4,-7.9,-3.9,4.2),(7.9,8.4,-3.9,4.2)):
  body(q,0,H,LI[0]);x0,x1,y0,y1=q;axis();place('wall',(x0+x1)/2,(y0+y1)/2,x1-x0,y1-y0)
  for f in 'SENW':
   L=side(q,f);k=max(1,round(L/3.4)) if L>1 else 0;ps=[(-L/2+(i+.5)*L/k) for i in range(k)];courses(L,0,H,.36,.68,B,[(x-1.05,x+1.05,1.25,3.25) for x in ps],.15,-.03);L>1 and quoins(L,0,H,B2,.33,.52,.34,.20)
   for i,x in enumerate(ps):
    for t in range(3):diamond(x+(t-1)*.62,2.25,.27,[RED[0],'d9822b','7fa6c2'][(i+t)%3],-.08,.07)
 for x in (-4.2,0,4.2):axis();post(x,-3.6,0,H-.75,.62);place('post',x,-3.6,.40);box(x,0,H-.28,.30,7.6,.34,BM[0])
 axis();box(0,-3.6,H-.36,16.6,.50,.44,BM[1]);box(0,.15,H+.04,16.7,8.1,.18,LI[1]);side((-8.4,8.4,-3.9,4.2),'S');beams(16.6,H-.05);parapet(b,H+.1,.50)
 for i in range(4):side(b,'S');awning(-6.3+i*4.2,3.4,H-.45,1.15,[['b23a2b','ede3cf'],['d9822b','ede3cf'],['7fa6c2','ede3cf'],['b23a2b','ede3cf']][i])
 for x in (-6.8,-5.4,1.4,6.6):wheel(x,3.52,1.15 if x!=1.4 else 1.0,.75)
 axis(3.3,3.66,0);tools(2.4,2.3);axis()
 for j in range(3):   # reed mats and stores drying on the flat roof
  X=-5.4+j*5.4
  for i in range(12):box(X-1.55+i*.28,.2,H+.17,.26,3.6,.07,pick([['c9a878','ede3cf','b98a5a'],['b23a2b','ede3cf','b23a2b'],['d9822b','ede3cf','c9a878']][j]))
 for x,y in ((-2.7,2.2),(-2.2,2.6),(2.7,-1.6)):pot(x,y,H+.13,.8)
 for x,y in ((2.4,2.4),(2.9,2.2),(7.3,-2.2)):bag(x,y,H+.13,1.)
 for x,y in ((-1.2,3.0),(-1.9,3.0),(-1.5,2.45)):pot(x,y,.1,.8)
 for x,y in ((5.2,3.0),(5.75,2.9),(5.4,2.45)):bag(x,y,.1,1.)
 pole(-8.15,-3.65,H+1.2,2.6,['b23a2b','d9822b']);pole(8.15,-3.65,H+1.2,2.6,['7fa6c2','d9822b']);finish()
def forge_nolasa():
 """Nolasa · the wheelwright's forge: honey brick box, a court with the hearth under a flat awning roof, wheels waiting for their iron tyres"""
 b=(-4.2,.8,-2.9,2.9);H=3.35;box_of(b,0,H,{'S':[1.5],'E':[],'N':[-1.4,1.4],'W':[-1.5,1.5]},{'S':-.9});place('wall',-1.7,0,5.3,6.1);u=(-4.2,-1.2,-.3,2.9);tower(u,H,H+2.7);kiln(-3.3,2.0,H+2.7,1.2)
 side(b,'S');cartdoor(-.9);trigger('main',-.9,-.62);awning(1.5,1.7);axis();h=3.0;paving(.85,8.9,-2.9,2.9,.12,B2+B[:1],.7)
 q=(.8,8.6,2.5,2.9);body(q,0,h,LI[0]);place('wall',4.7,2.7,7.8,.5)
 for f in 'SEN':L=side(q,f);courses(L,0,h,.255,.5,B,[],.15,-.03)
 side(q,'S');s=shift(0,0);stubwall(7.7,h);axis(*s);axis()
 for x in (4.6,8.3):post(x,-2.4,0,h-.5,.48);place('post',x,-2.4,.32)
 box(4.8,-2.4,h-.2,7.6,.32,.32,BM[1])
 for i in range(12):box(1.2+i*.64,0,h+.05,.16,5.4,.16,pick(BM))
 for i in range(20):box(1.1+i*.38,.1,h+.18,.33,5.5,.07,pick(['c9a878','ede3cf','b98a5a']))
 smithy(6.6,1.75,B,5.0);place('hearth',6.6,1.75,2.1,1.4);anvil(5.0,-.4);place('anvil',5.0,-.4,.42);tub(7.7,-.6);place('tub',7.7,-.6,.42);axis(3.2,2.5,0);tools(2.4,1.95)
 axis();wheel(1.35,-1.6,.78,.72,BM,1);wheel(1.62,-1.5,.78,.72,BM,1);place('wheels',1.5,-1.6,.6,1.6);bar([(3.0+.62*cos(a),-1.6+.62*sin(a),.16) for a in np.linspace(0,tau,19)],.05,.12,STEEL,(0,0,1));pole(-3.95,-2.65,H+.9,2.6,['b23a2b','d9822b']);side(b,'S');lantern(.45,-.34,2.35);finish()
from goods_nol import *   # the street goods of the squares and yards
