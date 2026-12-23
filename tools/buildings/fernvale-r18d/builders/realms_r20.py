"""The master house of each realm outside Talchor, at R20 (24 Dec 2026, approved masters: docs/ART-MASTER-REALMS-TH.md).
Every house keeps the plan, door and collision of the regional house it replaces (tools/buildings/regional_houses.py), so the
towns' baked plans stay valid; roof line, walls, openings and chimney are the realm's locked parts, the rest is its first town.
  AGRENOR_CLAY=2 python3 tools/buildings/fernvale-r18d/rebuild-town.py -o /tmp/r20 building-nul-granite …
  nul-granite  Nuleth · Nulasa      nir-balcony  Nirtal · Nirasa      nol-flat  Noluth · Nolasa
  ura-veranda  Urathal · Palasa     pal-narrow   Palfren · harbour district
Frame of a wall (side()): x along it, outside is −y, z up. Heights are builder units (GLB = z × 1.109)."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import agrenor_parts as ap,talchor_roof as tr
from agrenor_parts import *
from villager import side
from kit import wallbox as core   # wall bodies in half-metre cells, so the baked shade stays local
from r20 import turned,bar,FLAT,FRONT
from fx_markers import fx
swept=lambda pts,w,h,c,n=(0,1,0):tr.swept(ap,pts,w,h,c,n)
IRON,BRASS,LIT='3a3b3e','d9a83c',ap.light
# ---------------------------------------------------------------- colours: atlas cell by material
def stone(*c,cell=2):ap.TYP.update({k:cell for k in c});rock.extend(c);ap.CLEAN.update(c);return list(c)   # cell 1 = the grey slate picture, 2 = the ochre one
def timber(*c):ap.GRAINS.update(c);ap.CLEAN.update(c);return list(c)
def lime(*c):ap.TYP.update({k:0 for k in c});ap.CLEAN.update(c);return list(c)
paint=lime   # painted wood: the grain picture would turn white and sea-green brown
def slates(cs,ridge):set_tiles(cs.split(),ridge.split());ap.CLEAN.update(cs.split()+ridge.split())
# ---------------------------------------------------------------- walls
def spans(x0,x1,z0,z1,holes):
 """what is left of a course between the holes (x0,x1,z0,z1)"""
 out=[(x0,x1)]
 for a,b,c,d in holes:
  if d<=z0+.03 or c>=z1-.03:continue
  out=[q for s,e in out for q in ((s,min(e,a)),(max(s,b),e)) if q[1]-q[0]>.07]
 return out
def courses(L,z0,z1,h,w,cols,holes=(),d=.16,y=-.03,gap=.018):
 """blocks laid in bond"""
 n=max(1,round((z1-z0)/h));h=(z1-z0)/n
 for i in range(n):
  a=z0+i*h
  for s,e in spans(-L/2,L/2,a,a+h,holes):
   k=max(1,round((e-s)/w));u=(e-s)/k;x=[s]+[s+(j+(.5 if i%2 else 0))*u+rr(-.08,.08)*u for j in range(0 if i%2 else 1,k)]+[e]
   for p,q in zip(x,x[1:]):
    if q-p>.05:box((p+q)/2,y+rr(-.012,.012),a+h/2,q-p-gap,d,h-gap,pick(cols))
def quoins(L,z0,z1,cols,h=.42,a=.52,b=.34,d=.24):
 n=max(1,round((z1-z0)/h));h=(z1-z0)/n
 for k in (-1,1):
  for i in range(n):w=a if (i+(k>0))%2 else b;box(k*(L/2-w/2+.07),-.05,z0+(i+.5)*h,w,d,h-.02,pick(cols))
def boards(L,z0,z1,cols,holes=(),h=.27):
 """clapboard: each board leans out over the one below"""
 n=round((z1-z0)/h);h=(z1-z0)/n
 for i in range(n):
  a=z0+i*h
  for s,e in spans(-L/2,L/2,a,a+h,holes):
   c=pick(cols);o=rr(-.006,.006);solid([(s,-.115+o,a-.015),(e,-.115+o,a-.015),(e,.02,a-.015),(s,.02,a-.015)],[(s,-.055+o,a+h),(e,-.055+o,a+h),(e,.02,a+h),(s,.02,a+h)],c)
def log(x0,x1,y,z,r,cols,cut):
 c=pick(cols);n=9;f=lambda x,k:[(x,y+k*r*cos(i*tau/n),z+k*r*sin(i*tau/n)) for i in range(n)]
 solid(f(x0,.93),f(x1,1),c)
 for x,s in ((x0-.004,1),(x1+.004,-1)):face(cut,*f(x,.74)[::s])
def logwall(L,z0,z1,cols,cut,holes=(),ends=.34,first=0,limit=None):
 """whole logs, every second course runs out past the corner; limit(z) = half length under a gable"""
 n=round((z1-z0)/.31);h=(z1-z0)/n
 for i in range(n):
  z=z0+(i+.5)*h;m=L/2+(ends if (i+first)%2 else .02) if limit is None else limit(z+h/2)
  if m<.16:continue
  for s,e in spans(-m,m,z-h/2,z+h/2,holes):log(s,e,-.05,z,h*.54,cols,cut)
def pebble(x,y,z,a,b,c):
 t=rr(0,1);turned(lambda u,v,h:(x+u*a,y-h*.17,z+v*b),[(0,-.3),(.92,-.3),(1,.15),(.80,.62),(.35,.86),(0,.92)],lambda i,j,k=c:k,9)
def rivers(L,z0,z1,cols,y=0):
 n=max(1,round((z1-z0)/.25));h=(z1-z0)/n
 for i in range(n):
  x=-L/2-(.12 if i%2 else 0)
  while x<L/2-.05:
   w=rr(.27,.44);pebble(min(x+w/2,L/2-.1),y,z0+(i+.5)*h+rr(-.015,.015),w*.53,h*.56,pick(cols));x+=w
# ---------------------------------------------------------------- roofs: talchor_roof.surface lays the tiles, the profile is the realm's own
class Line(tr.Profile):
 """height = z + rise·f(t), t from the ridge (0) to the eave (1); sheer lifts the two ends of the ridge"""
 f=staticmethod(lambda t:1-t);sheer=0
 def height(self,k,t,y):return self.z+self.rise*self.f(max(0,t))+self.sheer*abs(y/self.D)**2.4*(1-.45*min(1,t))+.018*sin(1.14*y+.5)*t
class Kick(Line):f=staticmethod(lambda t:1-1.105*t if t<.82 else .0939-.52*(t-.82))          # Nuleth: dead straight, then flares to throw the snow clear
class Hull(Line):f=staticmethod(lambda t:1-.24*t-.76*t**2.35+.10*max(0,(t-.80)/.20)**2);sheer=.46   # Nirtal: an upturned hull, bow and stern raised
class Plain(Line):pass                                                                        # Palfren
def roof_on(prof,W,D,wall,top,s,tile=.34,colours=None):
 """lay prof over a block W × D (ridge along y in the current frame) so that it clears the wall top; W, D include the overhang"""
 p=prof(W,D,0,s,(),wall);z=top+.13-p.rise*p.f(wall/p.r)
 keep=(tr.Profile,ap.wood,ap.oak,ap.edge,ap.dark,ap.brass);tr.Profile=prof
 if colours:ap.wood,ap.oak,ap.edge,ap.dark,ap.brass=colours
 try:return tr.surface(ap,W,D,z,s,tile,(),wall,False)
 finally:tr.Profile,ap.wood,ap.oak,ap.edge,ap.dark,ap.brass=keep
def under(p,y,gap=.17):return lambda x:p.height(1,min(1,abs(x)/p.r),y)-gap
def infill(L,z,f,c,n=22):
 xs=np.linspace(-L/2,L/2,n+1)
 for a,b in zip(xs,xs[1:]):face(c,(a,0,z),(b,0,z),(b,0,max(z,f(b))),(a,0,max(z,f(a))))
def half(f,L):
 """half length of a gable at height z"""
 q=np.linspace(0,L/2,80);return lambda z:max((x for x in q if f(x)>=z),default=0)
def snow(p,k,t0,t1,th,c,edge=.05):
 """a drift lying on the slope, its upper edge ragged, its lip hanging over the eave"""
 n,m=max(12,round(p.D*2/.22)),6;ph=rr(0,6);P=[]
 for i in range(n+1):
  y=-p.D-.10+(2*p.D+.20)*i/n;a=t0+edge*sin(y*2.1+ph)+edge*.7*sin(y*4.7+ph*2);row=[]
  for j in range(m+1):q=j/m;t=a+(t1-a)*q;e=min(1,min(i,n-i)/1.4+.25);x,yy,z=p.point(k,t,min(p.D,max(-p.D,y)));row.append((x,y,z+(.02 if j==0 else .29)+th*e*sin(pi*min(.62,q*.9+.02))))
  x,_,z=row[-1];row.append((x+k*.07,y,z-.34-.05*sin(y*3.3+ph)));P.append(row)
 for a,b in zip(P,P[1:]):
  for j in range(m+1):q=[a[j],a[j+1],b[j+1],b[j]];face(c,*(q if k>0 else q[::-1]))
def drift(x,y,z,w,d,h,c):turned(lambda u,v,q:(x+u*w,y+v*d,z+q*h),[(1,0),(.93,.45),(.70,.80),(.36,.97),(0,1)],c,16)
# ---------------------------------------------------------------- small things
def pane(x,z,w,h,y=-.03,nx=2,nz=2,c='33241a',t=.045):
 box(x,y,z,w,.05,h,LIT)
 for i in range(1,nx):box(x-w/2+w*i/nx,y-.04,z,t,.05,h,c)
 for j in range(1,nz):box(x,y-.04,z-h/2+h*j/nz,w,.05,t,c)
def frame(x,z,w,h,t,c,y=-.10,d=.14):
 for k in (-1,1):box(x+k*(w/2+t/2),y,z,t,d,h+2*t,c)
 for k in (-1,1):box(x,y-.004,z+k*(h/2+t/2),w,d,t,c)
def planks(x,z0,w,h,cols,y=-.08,n=None):
 n=n or max(2,round(w/.2))
 for i in range(n):box(x-w/2+(i+.5)*w/n,y,z0+h/2,w/n-.014,.08,h,pick(cols))
def ring(x,z,r,t,c,y=-.12,n=20,d=.10):
 for i in range(n):
  q=[(x+s*cos(a),z+s*sin(a)) for s,a in ((r,i*tau/n),(r+t,i*tau/n),(r+t,(i+1)*tau/n),(r,(i+1)*tau/n))];solid(*[[(u,y+k*d/2,v) for u,v in q] for k in (1,-1)],c)
def disc(x,z,r,c,y=-.06,d=.06):solid(*[[(x+r*cos(i*tau/18),y+k*d/2,z+r*sin(i*tau/18)) for i in range(18)] for k in (1,-1)],c)
def ball(x,y,z,r,c):turned(FLAT(x,y,z),[(r*sin(a),-r*cos(a)) for a in np.linspace(0,pi,8)],c,12)
def diamond(x,z,r,c,y=-.12,d=.08):solid(*[[(x+u*r,y+k*d/2,z+v*r) for u,v in ((-1,0),(0,-1),(1,0),(0,1))] for k in (1,-1)],c)
def lantern(x,y,z,c=IRON):
 lamps.append(pt(x,y,z));box(x,y,z,.17,.17,.26,LIT)
 for i in (-1,1):
  for j in (-1,1):box(x+i*.10,y+j*.10,z,.035,.035,.34,c)
 box(x,y,z-.18,.27,.27,.05,c);turned(FLAT(x,y,z+.16),[(.21,0),(.20,.04),(.06,.17),(0,.20)],c,12);bar([(x,0,z+.46),(x,y*.55,z+.52),(x,y,z+.36)],.045,.045,c,(1,0,0))
def cloth(x,z,w,h,c,trim=None,y=-.16,point=False):
 n,m=8,7;S=lambda u,v:(x+(u-.5)*w,y-.03*sin(u*8+v*2)*(.25+v),z-h*v-(.24*w*(1-abs(2*u-1))*v if point else 0))
 for j in range(m):
  for i in range(n):
   q=[S(a/n,b/m) for a,b in ((i,j+1),(i+1,j+1),(i+1,j),(i,j))];k=trim if trim and (i in (0,n-1) or j==m-1) else c;face(k,*q);face(k,*[(u,v+.025,t) for u,v,t in q[::-1]])
 bar([(x-w/2-.10,y,z+.02),(x+w/2+.10,y,z+.02)],.05,.05,IRON)
def blocks_stack(cx,cy,z0,z1,s,cols,h=.36):
 n=max(1,round((z1-z0)/h));h=(z1-z0)/n
 for i in range(n):
  z=z0+(i+.5)*h;box(cx,cy,z,s-.16,s-.16,h,cols[0])
  for k in (-1,1):
   m=rr(-.12,.12)*s
   for a,b in ((-s/2,m),(m,s/2)):
    if i%2:box(cx+(a+b)/2,cy+k*(s/2-.09),z,b-a-.02,.2,h-.02,pick(cols))
    else:box(cx+k*(s/2-.09),cy+(a+b)/2,z,.2,b-a-.02,h-.02,pick(cols))
   if i%2:box(cx+k*(s/2-.09),cy,z,.2,s-.36,h-.02,pick(cols))
   else:box(cx,cy+k*(s/2-.09),z,s-.36,.2,h-.02,pick(cols))
def steps(x,zt,w,cols,n=3,y0=-.35,run=.36,zk=.2218):
 for i in range(n):h=(zt-(i+1)*zk);box(x,y0-(i-0)*run,h/2,w,run+.04,h,pick(cols))
def finish():axis();ap.brass='eaa445'
# ================================================================ Nuleth · Nulasa
def nuleth():
 """granite below, whole logs above, a 58° slate roof that flares at the eave, carved ridge beam, wind porch; a bronze bell by the door"""
 G=stone('7e848a','8a9096','747a80','90969b',cell=1);G2=stone('a3a8ac','979da2',cell=1);S='eef2f5';lime(S);LOG=timber('6b4c38','765540','604432','80604a');DK=timber('3a2920')[0];CUT=timber('b48a5c')[0];CR=paint('7a2430','862a36');lime('7a2431','c9b27a')
 slates('4c5560 565f6b 454d58 606a76 515a66','3e4650 4a535f 565f6b 303740')
 b=(-2.4,2.4,-2.6,2.6);H1,H=2.75,4.95;up=(-2.5,2.5,-2.7,2.7)
 axis();box(0,0,H1/2,4.8,5.2,H1,G[0]);core(0,0,(H1+H)/2,4.9,5.3,H-H1,DK);place('wall',0,0,5.1,5.5)
 def deep(x,z,w=.52,h=.86):
  pane(x,z,w,h,-.02)
  for k in (-1,1):box(x+k*(w/2+.12),-.11,z,.24,.28,h+.06,pick(G2));solid(*[[(x+k*u,y,z+h/2+v) for u,v in ((-.02,.36),(-.02,.60),(w/2+.36,.21),(w/2+.36,-.03))][::(k if y<0 else -k)] for y in (.02,-.30)],G2[0])
  box(x,-.16,z-h/2-.10,w+.62,.36,.18,pick(G2))
 def lightlog(x,z,w=.52,h=.80,shut=True):
  pane(x,z,w,h,-.10);frame(x,z,w,h,.12,DK,-.20,.18)
  if shut:
   for k in (-1,1):
    for i in range(2):box(x+k*(w/2+.23+i*.16),-.24,z,.15,.06,h+.10,pick(CR))
    for v in (-.28,.28):box(x+k*(w/2+.31),-.285,z+v,.30,.03,.06,IRON)
 for f in 'SENW':
  L=side(b,f);xs=[-1.45,1.45] if f in 'EW' else [-1.2,1.2]
  if f=='E':xs=[-1.55]
  holes=[(x-.5,x+.5,1.15,2.55) for x in xs]
  courses(L,0,.42,.42,.95,G2,[],.30,-.08);courses(L,.42,H1,.39,.74,G,holes,.18,-.04);quoins(L,.42,H1,G2)
  for x in xs:deep(x,1.80)
  box(0,-.10,H1+.07,L+.42,.40,.17,G2[1])
  L=side(up,f);xs=[-1.3,1.3] if f in 'EW' else [-1.05,1.05];holes=[(x-.36,x+.36,H1+.62,H1+1.62) for x in xs]
  logwall(L,H1+.16,H+.1,LOG,CUT,holes,.34,'SENW'.index(f)%2)
  for x in xs:lightlog(x,H1+1.12)
 axis();p=roof_on(Kick,5.0+1.75,5.4+1.5,2.5,H,1.60,.36,(DK,LOG[1],timber('7a5a40')[0],DK,IRON))
 for f in 'SN':
  L=side(up,f);t=under(p,2.7);infill(L,H,t,DK);logwall(L,H+.1,H+3.6,LOG,CUT,[(-.36,.36,H+.62,H+1.62)],0,0,half(under(p,2.7,.24),L));lightlog(0,H+1.12,.48,.80,False)
 axis()
 for k in (-1,1):snow(p,k,.80,1.035,.13,S)
 # the carved ridge beam, sawtooth cut, and its two posts
 rz=p.height(1,0,0)+.30;D=p.D+.22;box(0,0,rz,.26,2*D,.36,DK);n=round(2*D/.42)
 for i in range(n):y=-D+(i+.5)*2*D/n;solid([(-.10,y-.17,rz+.17),(.10,y-.17,rz+.17),(.10,y+.17,rz+.17),(-.10,y+.17,rz+.17)],[(-.08,y-.02,rz+.42),(.08,y-.02,rz+.42),(.08,y+.02,rz+.42),(-.08,y+.02,rz+.42)],LOG[1])
 for k in (-1,1):
  y=k*D;box(0,y,rz+.18,.24,.24,1.45,DK)
  for z in (-.16,.38):box(0,y,rz+z,.66,.15,.15,LOG[3])
  solid([(-.02,y-.02,rz+.86),(.02,y-.02,rz+.86),(.02,y+.02,rz+.86),(-.02,y+.02,rz+.86)],[(-.21,y-.21,rz+1.10),(.21,y-.21,rz+1.10),(.21,y+.21,rz+1.10),(-.21,y+.21,rz+1.10)],LOG[3]);solid([(-.21,y-.21,rz+1.10),(.21,y-.21,rz+1.10),(.21,y+.21,rz+1.10),(-.21,y+.21,rz+1.10)],[(-.02,y-.02,rz+1.36),(.02,y-.02,rz+1.36),(.02,y+.02,rz+1.36),(-.02,y+.02,rz+1.36)],LOG[3])
 # granite stack, a flat slab on four stubs
 cx,cy=-1.2,1.4;t=rz+.35;blocks_stack(cx,cy,H+1.3,t,.98,G);box(cx,cy,t+.07,1.14,1.14,.15,G2[0])
 for i in (-1,1):
  for j in (-1,1):box(cx+i*.38,cy+j*.38,t+.29,.22,.22,.30,G2[1])
 box(cx,cy,t+.53,1.30,1.30,.19,G2[0]);drift(cx,cy,t+.61,.60,.60,.15,S);fx('smoke',cx,cy,t+.9,r=.3)
 # wind porch on the +x side: its own walls, door and roof
 q=(2.4,3.8,-.15,1.75);axis();box(3.1,.8,1.2,1.4,1.9,2.4,G[0]);place('wall',3.1,.8,1.4,1.9)
 for f in 'SN':L=side(q,f);courses(L,0,2.42,.39,.7,G,[],.18,-.02)
 L=side(q,'E');courses(L,0,2.42,.39,.5,G2,[(-.52,.52,0,2.5)],.24,-.03);planks(0,.06,.98,2.02,CR,-.06,5);trigger('main',0,-.62)
 for z in (.45,1.05,1.65):box(0,-.125,z,.94,.04,.09,IRON)
 ball(.34,-.16,1.1,.05,BRASS)
 for k in (-1,1):solid(*[[(k*u,y,v) for u,v in ((-.02,2.40),(-.02,2.66),(.86,2.24),(.86,1.98))][::(k if y<0 else -k)] for y in (.02,-.26)],G2[0])
 box(0,-.42,.06,1.5,.62,.13,G2[1])
 axis(3.2,.8,1);v=roof_on(Kick,1.9+.95,2.15,.95,2.42,1.55,.32,(DK,LOG[1],LOG[3],DK,IRON))
 for k in (-1,1):snow(v,k,.70,1.03,.10,S,.04)
 L=side(q,'E');axis(3.8,.8,1);infill(1.9,2.42,lambda x:v.height(1,min(1,abs(x)/v.r),v.D-.3)-.12,DK);logwall(1.9,2.62,4.0,LOG,CUT,[],0,0,half(lambda x:v.height(1,min(1,abs(x)/v.r),0)-.22,1.9))
 # Nulasa: a small bronze bell beside the door, and the crimson cloth
 axis(3.8,.8,1);bar([(-.90,-.02,2.30),(-.90,-.34,2.36),(-.90,-.52,2.28)],.07,.07,DK,(1,0,0));turned(FLAT(-.90,-.46,1.80),[(.215,0),(.20,.05),(.145,.16),(.125,.28),(.07,.36),(0,.38)],'b5813c',16);bar([(-.90,-.46,2.18),(-.90,-.46,2.28)],.03,.03,IRON);ball(-.90,-.46,1.80,.05,IRON)
 lantern(.86,-.40,2.05)
 side(up,'S');cloth(0,H1+1.75,.62,1.45,'7a2431','c9b27a',-.30,True)
 axis();drift(-2.1,-2.95,0,.75,.34,.36,S);drift(2.75,2.3,0,.36,.62,.34,S)
 finish()
# ================================================================ Nirtal · Nirasa
def nirtal():
 """painted clapboard with white trim under a roof like an upturned hull, porthole in the gable, brass, an iron balcony to the water"""
 SA=stone('8c8a72','98967e','a3a189','85836b');GR=paint('b4dccf','bde3d6','abd4c6','c4e8dc');WH=paint('ece9dc','e4e0d0','f1eee2');DECK=timber('8f7756','9b8261','846d4e');IR='37433f'
 slates('628f8a 6c9b94 5a8581 76a59d 679690','5f8b85 6c9990 7aa99c 456963')
 b=(-2.6,2.0,-2.8,2.8);Z,H1,H=.70,3.30,5.75;W=WH[0]
 axis();core(-.3,0,H/2,4.6,5.6,H,GR[2]);place('wall',-.3,0,4.9,5.9)
 def long(x,z,w,h=1.12):
  n=max(2,round(w/.46));pane(x,z-h*.13,w,h*.72,-.06,n,1,W,.06);pane(x,z+h*.37,w,h*.23,-.06,n*2,1,W,.05);box(x,-.12,z+h*.24,w,.10,.07,W);frame(x,z,w,h,.12,W,-.14,.13)
  box(x,-.21,z-h/2-.15,w+.50,.30,.09,W);box(x,-.20,z+h/2+.17,w+.52,.26,.10,W)
 def door(x,z,w=1.0,h=2.05):
  planks(x,z,w,h,GR[1:3],-.09,5);disc(x,z+h*.68,.22,LIT,-.13,.06);ring(x,z+h*.68,.20,.10,BRASS,-.17);ball(x+w*.36,-.20,z+h*.42,.055,BRASS);box(x,-.14,z+.22,w-.06,.03,.20,BRASS)
  for k in (-1,1):box(x+k*(w/2+.07),-.13,z+h/2,.14,.15,h+.10,W)
  box(x,-.14,z+h+.09,w+.44,.19,.17,W)
 for f in 'SENW':
  L=side(b,f);courses(L,0,Z-.06,.32,.62,SA,[],.24,-.05);box(0,-.10,Z-.02,L+.30,.32,.12,SA[2])
  lo=[(0,1.55+Z,2.3)] if f=='S' else [(1.35,1.55+Z,1.6)] if f=='E' else [(0,1.55+Z,2.0)] if f=='W' else [(0,1.55+Z,1.7)];hi=[(0,H1+1.32,2.1)] if f in 'SN' else [(1.35,H1+1.32,1.5)] if f=='E' else [(0,H1+1.32,2.4)]
  hole=[(x-w/2-.1,x+w/2+.1,z-.66,z+.66) for x,z,w in lo+hi]
  if f=='E':hole+=[(-1.5,-.3,Z,Z+2.2),(-1.75,-.55,H1,H1+2.25)]
  boards(L,Z+.05,H1,GR,hole);boards(L,H1,H+.1,GR,hole)
  for x,z,w in lo+hi:long(x,z,w)
  for k in (-1,1):box(k*(L/2-.02),-.10,(Z+H)/2+.05,.26,.16,H-Z,W)
  box(0,-.13,H1,L+.10,.16,.20,W);box(0,-.12,H-.05,L+.10,.16,.24,W)
 side(b,'E');door(-.9,Z);trigger('main',-.9,-.62)
 for i in range(3):h=.70-i*.2;box(-.9,-.35-i*.36,h/2,1.55,.38,h,SA[i])
 for i,z in enumerate((.70,.50,.30)):place('step',-.9,-.35-i*.36,1.55,.38,z)
 door(-1.15,H1+.12,.98,1.98)
 # the balcony: decking on white knees, wrought railing
 L=5.3;Y=1.22
 for i in range(round(L/.26)):box(-L/2+.13+i*.26*(L/(round(L/.26)*.26)),-Y/2-.02,H1+.09,.24,Y,.07,pick(DECK))
 box(0,-Y,H1+.0,L+.08,.12,.22,W)
 for x in np.linspace(-L/2+.12,L/2-.12,5):box(x,-Y/2,H1-.04,.13,Y,.15,W);bar([(x,-.08,H1-.82),(x,-.40,H1-.62),(x,-.78,H1-.28),(x,-Y+.08,H1-.10)],.11,.11,W,(1,0,0))
 for z in (.20,1.02):bar([(-L/2,-Y,H1+z),(L/2,-Y,H1+z)],.07,.07,IR)
 for k in (-1,1):
  for z in (.20,1.02):bar([(k*L/2,-.06,H1+z),(k*L/2,-Y,H1+z)],.07,.07,IR,(1,0,0))
 for i,x in enumerate(np.linspace(-L/2,L/2,17)):
  m=i%4==0;box(x,-Y,H1+.62,.085 if m else .035,.085 if m else .035,1.05 if m else .84,IR)
  if m:ball(x,-Y,H1+1.20,.075,BRASS)
  elif i%4==2:ring(x,H1+.61,.13,.035,IR,-Y,14,.04)
 for k in (-1,1):
  for y in (-.35,-.65,-.95):box(k*L/2,y,H1+.62,.035,.035,.84,IR)
 # buoys on a line by the door, a polished chain along the balcony beam
 def buoy(x,y,z,c,s=1):turned(FLAT(x,y,z),[(0,-.27*s),(.10*s,-.22*s),(.17*s,-.05*s),(.17*s,.05*s),(.11*s,.20*s),(0,.25*s)],lambda i,j:c if j<2 else W if j==2 else c,14)
 for i in range(4):buoy(-1.72,-.27,2.55-i*.47,['c8553a','d9a83c','ece9dc','c8553a'][i],.92)
 bar([(-1.72,-.27,2.95),(-1.72,-.27,.98)],.03,.03,'cdb585')
 for a in np.linspace(-L/2+.12,L/2-.12,5)[1:-1]:
  for i in range(11):
   t=(i+.5)/11;x=a+t*L*.24;z=H1-.16-.42*4*t*(1-t)
   if x<L/2-.1:box(x,-Y-.10,z,.13 if i%2 else .10,.035 if i%2 else .09,.09 if i%2 else .035,BRASS,-(1-2*t)*1.2)
 lantern(-.18,-.30,2.70,BRASS)
 axis(-.3,0,0);p=roof_on(Hull,4.6+1.35,5.6+1.5,2.3,H,.86,.33,(W,WH[1],WH[2],DECK[2],BRASS))
 for f in 'SN':
  L=side(b,f);t=under(p,2.8);h=half(under(p,2.8,.10),L);infill(L,H,t,GR[2]);z=H+.08
  while z<H+2.6:
   m=min(h(z+.13),L/2)
   if m>.2:boards(2*m,z,z+.27,GR,[(-.52,.52,H+.32,H+1.36)])
   z+=.27
  disc(0,H+.84,.40,LIT,-.10);ring(0,H+.84,.38,.15,W,-.14,22,.13);ring(0,H+.84,.36,.05,BRASS,-.21,22,.04);box(0,-.15,H+.84,.78,.05,.05,W);box(0,-.15,H+.84,.05,.05,.78,W)
 axis(-.3,0,0)
 for k in (-1,1):   # bow and stern
  x,y,z=p.point(1,0,k*p.D);bar([(0,y-k*.35,z+.12),(0,y+k*.22,z+.42),(0,y+k*.50,z+.95)],.18,.18,W,(1,0,0));ball(0,y+k*.53,z+1.08,.17,BRASS)
 cx,cy=-1.3,-1.6;z=p.height(-1,1.3/p.r,cy);t=p.height(1,0,0)+.85;turned(FLAT(cx,cy,0),[(.24,z-.15),(.24,z+.14),(.15,z+.20),(.15,t),(0,t)],'4c4f50',14)
 for q in (z+.45,t-.35):turned(FLAT(cx,cy,q),[(.15,0),(.19,.01),(.19,.10),(.15,.11)],BRASS,14)
 for i in range(3):a=i*tau/3;box(cx+.13*cos(a),cy+.13*sin(a),t+.10,.03,.03,.22,'4c4f50')
 turned(FLAT(cx,cy,t+.18),[(.36,0),(.35,.04),(.06,.32),(0,.34)],'4c4f50',16);axis();fx('smoke',-1.6,-1.6,t+.7,r=.3)
 finish()
# ================================================================ Noluth · Nolasa
def noluth():
 """honey brick boxes stepped back, corner posts, a diamond band on every parapet, cart-wide flat arch, pierced brick windows, trade pennants"""
 B=stone('c8955a','d0a066','bd8a50','c99a60');B2=stone('a9733f','9c6838','b37c46');LI=lime('fbf0da','f4e7cc');RED=paint('b23a2a','a83425');lime('b23a2b','d9822b','7fa6c2','c9a878');BM=timber('6b4a2e','5f4128');DO=timber('7a4c2c','85552f','6e4326')
 b=(-2.6,2.6,-2.8,2.8);H1=3.25;u=(-2.6,.6,-.6,2.8);H2=6.05
 axis();core(0,0,H1/2,5.2,5.6,H1,LI[0]);core(-1.0,1.1,(H1+H2)/2,3.2,3.4,H2-H1,LI[0]);place('wall',0,0,5.5,5.9);place('wall',-1.0,1.1,3.5,3.7)
 def arch(x,z,w,rise,h=.30,d=.26,n=9):
  """flat arch of bricks in two colours"""
  for i in range(n):
   a,c=[-1+2*(i+e)/n for e in (.04,.96)];R=w/2+.13;P=lambda q,o:(x+R*q+o*q*.30,z+rise*(1-q*q)+o)
   q=[P(a,0),P(c,0),P(c,h),P(a,h)];solid(*[[(s,y,t) for s,t in q] for y in (.0,-d)],RED[i%2] if i%2 else LI[0])
 def pierced(x,z,w=.74,h=1.08):
  box(x,-.02,z,w,.05,h+.10,LIT);n=5;m=round(h/.20)
  for j in range(m):
   for i in range(n+j%2):
    a=x-w/2+(i+(0 if j%2 else .5))*w/n;l=w/n*.52
    if abs(a-x)<=w/2-.01:box(a,-.09,z-h/2+(j+.5)*h/m,l,.10,h/m*.98,LI[1])
   box(x,-.09,z-h/2+j*h/m,w,.09,.045,LI[0])
  for k in (-1,1):box(x+k*(w/2+.08),-.08,z,.16,.20,h+.04,pick(B2))
  box(x,-.13,z-h/2-.07,w+.44,.30,.13,LI[0]);arch(x,z+h/2,w,.12,.25,.22,7)
 def beams(L,z,skip=()):
  for x in np.arange(-L/2+.55,L/2-.4,.70):
   if any(abs(x-s)<w for s,w in skip):continue
   turned(FRONT(x,.02,z),[(.105,0),(.105,.42),(.085,.46),(0,.47)],pick(BM),10)
 def storey(bb,z0,z1,f,wins,door=None):
  L=side(bb,f);holes=[(x-.47,x+.47,z-.60,z+.80) for x,z in wins]+([(door-.92,door+.92,z0,z0+2.62)] if door is not None else [])
  a=z0+(1.02 if z0<1 else .48);c=z1-.62
  courses(L,z0,a,.255,.50,B,holes,.15,-.03);courses(L,c,z1,.21,.50,B,holes,.15,-.03)
  for s,e in spans(-L/2,L/2,a,a+.1,holes):box((s+e)/2,-.06,a+.05,e-s,.20,.11,B2[0])
  for g in range(4):   # brick showing through the lime
   x=rr(-L/2+.7,L/2-.7);z=rr(a+.35,c-.25)
   if any(p-.3<x<q+.3 for p,q,_,_ in holes):continue
   for i,(du,dv) in enumerate(((-.2,0),(.2,.0),(0,.19),(.36,.19),(-.05,-.19))):box(x+du,-.005,z+dv,.36,.07,.17,pick(B))
  quoins(L,z0,z1,B2,.33,.52,.34,.20);beams(L,z1-.30,[(door,1.0)] if door is not None else [])
  for x,z in wins:pierced(x,z)
 def parapet(bb,z,h=.50):
  x0,x1,y0,y1=bb;axis();core((x0+x1)/2,(y0+y1)/2,z+.04,x1-x0-.2,y1-y0-.2,.10,'c9a878')
  for f in 'SENW':
   L=side(bb,f);courses(L-.5,z,z+h,.25,.5,B2,[],.22,.13);courses(L-.5,z,z+h,.25,.46,B,[],.12,.0);n=round((L-.7)/.31)
   for i in range(n):diamond(-(L-.7)/2+(i+.5)*(L-.7)/n,z+h*.52,.145,RED[0] if i%2 else LI[0],-.09,.07)
   m=round((L-.6)/.62)
   for i in range(m):box(-(L-.6)/2+(i+.5)*(L-.6)/m,.07,z+h+.05,(L-.6)/m-.012,.42,.12,LI[i%2])
  axis()
  for x in (x0+.05,x1-.05):
   for y in (y0+.05,y1-.05):box(x,y,z+.36,.58,.58,.82,B2[0]);box(x,y,z+.87,.42,.42,.24,B2[1]);box(x,y,z+1.03,.56,.56,.12,LI[0]);solid([(x-.2,y-.2,z+1.08),(x+.2,y-.2,z+1.08),(x+.2,y+.2,z+1.08),(x-.2,y+.2,z+1.08)],[(x-.03,y-.03,z+1.28),(x+.03,y-.03,z+1.28),(x+.03,y+.03,z+1.28),(x-.03,y+.03,z+1.28)],LI[1])
 storey(b,0,H1,'S',[(-1.35,1.72),(1.35,1.72)]);storey(b,0,H1,'E',[(-1.6,1.72)],.6);storey(b,0,H1,'N',[(-1.2,1.72),(1.2,1.72)]);storey(b,0,H1,'W',[(-1.4,1.72),(1.4,1.72)])
 parapet(b,H1)
 for f in 'SENW':storey(u,H1+.1,H2,f,[(0,H1+1.42)])
 parapet(u,H2)
 # the cart door
 side(b,'E');w,h=1.5,2.12
 for i in range(7):x=.6-w/2+(i+.5)*w/7;q=(x-.6)/(w/2+.13);box(x,-.05,(h+.24*(1-q*q))/2,w/7-.014,.08,h+.24*(1-q*q),pick(DO))
 for i in range(4):
  for j in range(6):ball(.6-.56+i*.373,-.10,.28+j*.36,.042,BRASS)
 box(.6,-.10,1.1,.035,.05,2.2,'33241a');arch(.6,h,w,.26,.40,.30,11)
 for k in (-1,1):
  for j in range(7):box(.6+k*(w/2+.13),-.08,.16+j*.30,.27 if j%2 else .22,.26,.285,B2[j%3])
 box(.6,-.34,.05,2.0,.56,.11,B2[1]);trigger('main',.6,-.62)
 # awning over the pierced window
 L=2.0;n=8
 for i in range(n):
  a,c=[-1.6-L/2+(i+e)*L/n for e in (0,1)];col=['b23a2b','ede3cf','d9822b','ede3cf'][i%4];S=lambda x,t:(x,-.08-1.02*t,2.92-.46*t-.05*sin(pi*t))
  for s,e in ((0,.5),(.5,1)):face(col,S(a,e),S(c,e),S(c,s),S(a,s));face(col,*[(q[0],q[1],q[2]-.03) for q in (S(a,s),S(c,s),S(c,e),S(a,e))])
  y,z=S(a,1)[1:];m=(a+c)/2;solid(*[[(a,y+k,z),(a,y+k,z-.17),(m,y+k,z-.27),(c,y+k,z-.17),(c,y+k,z)] for k in (.015,-.015)],col)
 for k in (-1,1):bar([(-1.6+k*(L/2-.05),-.05,2.05),(-1.6+k*(L/2-.05),-1.08,2.42)],.05,.05,IRON,(1,0,0))
 # kiln chimney with a pierced head
 cx,cy=-1.9,2.1;z0,t=H2,H2+1.35;blocks_stack(cx,cy,z0,t,.80,B,.24)
 for j in range(3):
  for i in range(4):
   if (i+j)%2:
    for k in (-1,1):a=-.30+i*.2;box(cx+a,cy+k*.32,t+.09+j*.17,.19,.17,.165,RED[0] if j==1 else LI[0]);box(cx+k*.32,cy-a,t+.09+j*.17,.17,.19,.165,RED[0] if j==1 else LI[0])
 box(cx,cy,t+.26,.34,.34,.5,'2a1d18');box(cx,cy,t+.60,1.0,1.0,.15,B2[1]);fx('smoke',cx,cy,t+1.0,r=.3)
 # Nolasa: trade pennants, one for each contract the house holds
 def pole(x,y,z0,h,cols):
  bar([(x,y,z0),(x,y,z0+h)],.10,.10,BM[0]);ball(x,y,z0+h+.10,.12,BRASS)
  for i,c in enumerate(cols):
   z=z0+h-.30-i*.62;P=lambda q,s:(x+.06+q*1.5,y-.10*sin(q*5+i),z-.10*q+s*.25*(1-.8*q))
   for a in range(6):
    q=[P(a/6,-1),P((a+1)/6,-1),P((a+1)/6,1),P(a/6,1)];face(c,*q);face(c,*[(e,f+.02,g) for e,f,g in q[::-1]])
 axis();pole(-2.15,-2.35,H1+.9,3.5,['b23a2b','d9822b','7fa6c2']);pole(.15,-.15,H2+.9,1.9,['d9822b','b23a2b'])
 for x,y,s in ((1.7,-1.9,.62),(1.15,-2.2,.45),(2.0,1.8,.55)):turned(FLAT(x,y,H1+.08),[(0,0),(.20*s,0),(.40*s,.42*s),(.36*s,.74*s),(.16*s,.95*s),(.22*s,1.08*s),(.13*s,1.07*s),(0,.95*s)],pick(['b0653a','bf7446']),14)
 lantern(1.90,-.34,2.35)
 finish()
# ================================================================ Urathal · Palasa
HAT=[(0,1),(.12,.915),(.25,.80),(.40,.645),(.55,.465),(.68,.305),(.78,.205),(.88,.125),(1,.04)]
def hat(t):
 x,y=zip(*HAT);return float(np.interp(t,x,y))
def urathal():
 """red clay between carved posts on a high river-stone plinth, one thick straw-hat roof whose brim shelters a veranda, crossed ridge horns, a jar for a chimney"""
 RV=stone('8e8a80','9d998e','7f7b72','aaa598',cell=1);CL=lime('ea8560')[0];T=timber('8a6240','7a5536','98704a');BO=timber('8e6a44','7e5c3a','9a764e');LV=timber('9a6a3c','8a5c33');TH=timber('ecc56c','e2b95f','f3d07a','d9ae55','e8c068');CUT=timber('a07a38','ad8642','936e30');WI='6a2f48';GR='5e7a3a'
 b=(-2.4,1.6,-3.0,3.0);Z,H=.70,3.90
 axis();core(-.4,0,(Z+H)/2,4.0,6.0,H-Z,CL);box(-.4,0,Z/2,4.1,6.1,Z,RV[2]);place('wall',-.4,0,4.3,6.3)
 for f in 'SNW':L=side(b,f);rivers(L+.1,0,Z,RV)
 def vine(L,z,y=-.20):   # carved creeper along a beam
  bar([(x,y,z+.05*sin(x*7)) for x in np.linspace(-L/2+.15,L/2-.15,max(9,int(L*6)))],.035,.035,T[2])
  for i,x in enumerate(np.arange(-L/2+.25,L/2-.15,.30)):
   s=1 if i%2 else -1;q=z+.05*sin(x*7)
   if i%3==1:
    for du,dv in ((-.05,0),(.05,0),(0,-.075)):ball(x+du,y-.03,q+dv,.052,WI)
   else:solid(*[[(x+u,y-.02+k,q+s*v) for u,v in ((0,0),(.09,.03),(.16,.12),(.05,.10))][::s*(1 if k<0 else -1)] for k in (.012,-.02)],GR)
 def louvre(x,z,w=.84,h=1.12):
  box(x,-.02,z,w,.05,h,LIT);frame(x,z,w,h,.10,T[1],-.10,.16)
  for k in (-1,1):   # folding leaves stand half open
   s=w*.50;X=x+k*w/2;P=lambda a,o=0:(X+k*a*.80,-.18-a*.60-o)
   for e in (.03,.97):u,v=P(s*e);box(u,v,z,.06,.06,h,T[0])
   for j in range(8):a,c=P(s*.05),P(s*.95);zz=z-h/2+.08+j*(h-.16)/7;solid([(a[0],a[1],zz-.045),(c[0],c[1],zz-.045),(c[0],c[1]+.03,zz-.045),(a[0],a[1]+.03,zz-.045)][::k],[(a[0],a[1]-.02,zz+.045),(c[0],c[1]-.02,zz+.045),(c[0],c[1]+.03,zz+.045),(a[0],a[1]+.03,zz+.045)][::k],pick(LV))
  box(x,-.15,z+h/2+.18,w+.55,.20,.20,T[0]);box(x,-.17,z-h/2-.11,w+.36,.28,.12,T[0])
 for f in 'SENW':
  L=side(b,f)
  for x in ([-L/2+.06,0,L/2-.06] if f in 'SN' else [-L/2+.06,-1.12,.92,L/2-.06] if f=='E' else [-L/2+.06,-1,1,L/2-.06]):box(x,-.08,(Z+H)/2,.22,.20,H-Z,pick(T))
  box(0,-.10,Z+.07,L+.16,.24,.17,T[1]);box(0,-.10,H-.40,L+.16,.24,.24,T[0]);vine(L,H-.40,-.24)
  for x in ([-1.03,1.03] if f in 'SN' else [-2.05,1.95] if f=='E' else [-2,0,2]):louvre(x,Z+1.42)
 side(b,'E');w,h=1.24,2.02
 for k in (-1,1):
  planks(-.1+k*w/4,Z+.10,w/2-.02,h,LV,-.08,3)
  for j in range(4):box(-.1+k*w/4,-.14,Z+1.15+j*.22,w*.34,.04,.05,T[0],k*.55)
 box(-.1,-.13,Z+h+.22,w+.7,.24,.26,T[0]);ball(.12,-.18,Z+1.02,.05,'b5813c');trigger('main',-.2,-.62)
 # veranda: boards on river stone, carved posts, crossed rails
 L=6.0;X=1.6
 axis(3.2,0,1);rivers(L+.05,0,Z-.08,RV)
 for f in (-1,1):axis(2.4,f*3.0,0 if f<0 else 2);rivers(1.6,0,Z-.08,RV)
 axis();box(2.4,0,Z/2-.05,1.55,5.95,Z-.12,RV[2])
 for i in range(21):box(2.42,-3+.143+i*.2857,Z-.035,1.68,.272,.08,pick(BO))
 place('floor',2.4,0,1.6,6.0,Z)
 posts=[-2.85,-1.15,.75,2.85];axis(3.05,0,1)
 for i,x in enumerate(posts):
  box(x,0,Z+1.18,.22,.22,2.36,T[0]);box(x,0,Z+.12,.34,.34,.22,T[1]);box(x,0,Z+2.10,.34,.34,.14,T[1])
  for k in (-1,1):bar([(x+k*.10,0,Z+1.78),(x+k*.20,0,Z+2.02),(x+k*.46,0,Z+2.26)],.10,.10,T[2])
  for j in range(5):ball(x+.08*(1 if j%2 else -1),-.13,Z+.50+j*.27,.05,WI if j%2 else GR)
 box(0,0,Z+2.36,L+.1,.22,.20,T[0]);vine(L,Z+2.36,-.13)
 for a,c in ((-2.85,-1.15),(.75,2.85)):
  for z in (.16,.86):bar([(a,0,Z+z),(c,0,Z+z)],.08,.08,T[1])
  n=round((c-a)/.55)
  for i in range(n):s,e=a+(c-a)*i/n,a+(c-a)*(i+1)/n;bar([(s,.02,Z+.18),(e,.02,Z+.84)],.05,.05,T[2]);bar([(s,-.03,Z+.84),(e,-.03,Z+.18)],.05,.05,T[2])
 for f in (-1,1):
  axis(2.4,f*2.9,0)
  for z in (.16,.86):bar([(-.75,0,Z+z),(.62,0,Z+z)],.08,.08,T[1])
  for i in range(2):s,e=-.75+i*.68,-.07+i*.68;bar([(s,.02,Z+.18),(e,.02,Z+.84)],.05,.05,T[2]);bar([(s,-.03,Z+.84),(e,-.03,Z+.18)],.05,.05,T[2])
 axis()
 for i,z in enumerate((.50,.30,.10)):
  place('step',3.4+i*.38,-.2,.4,1.6,z)
  for k in range(3):box(3.4+i*.38,-.2+(k-1)*.53,z/2,.40,.515,z,pick(RV))
 # the hat: bundles of straw in courses over a dark underside
 cx=.42;RX,RY,E=2.85+.80,3.0+.85,1.15;rise=3.75;z0=H+.12-rise*hat((2.4+cx)/RX)
 def P(k,t,s,dz=0):
  """k: side, t: ridge→eave, s: −1..1 along that side"""
  hx,hy=t*RX,E+t*(RY-E);sag=.10*t*abs(s)**4;q=z0+rise*hat(t)+dz+sag
  return (cx+hx,s*hy,q) if k==0 else (cx-s*hx,hy,q) if k==1 else (cx-hx,-s*hy,q) if k==2 else (cx+s*hx,-hy,q)
 rows=9;edges=[(i/rows)**.92 for i in range(rows+1)]
 for k in range(4):
  for i in range(rows):
   a,c=edges[i],edges[i+1];m=12
   for j in range(m):s,e=-1+2*j/m,-1+2*(j+1)/m;face(T[1],P(k,a,s,-.16),P(k,c,s,-.16),P(k,c,e,-.16),P(k,a,e,-.16))
   Lk=2*((E+c*(RY-E)) if k%2==0 else c*RX);n=max(2,round(Lk/.235));cut=[-1]+[-1+2*(j+.5*(i%2)+rr(-.16,.16))/n for j in range(1-i%2,n)]+[1]
   for s,e in zip(cut,cut[1:]):
    if e-s<.004:continue
    col=pick(TH);th=rr(.115,.165) if i<rows-1 else rr(.20,.25);lap=min(1.035,c+(.045 if i<rows-1 else .0)+rr(-.008,.012));m_=(s+e)/2;g=(e-s)*.02
    A=[P(k,a,s+g,.0),P(k,a,s+g+(e-s)*.2,.045),P(k,a,m_,.06),P(k,a,e-g-(e-s)*.2,.045),P(k,a,e-g,.0)]
    Bt=[P(k,lap,s+g,th*.62),P(k,lap,s+g+(e-s)*.2,th*.95),P(k,lap,m_,th),P(k,lap,e-g-(e-s)*.2,th*.95),P(k,lap,e-g,th*.62)];low=-.14 if i<rows-1 else -.26;Lw=[(x,y,z+low-.1*th) for x,y,z in Bt]
    for q in range(4):face(col,A[q],Bt[q],Bt[q+1],A[q+1]);face(CUT[0] if i<rows-1 else pick(CUT),Bt[q],Lw[q],Lw[q+1],Bt[q+1])
    face(col,A[0],Lw[0],Bt[0]);face(col,A[4],Bt[4],Lw[4])
 for (k,s) in ((0,1),(1,1),(2,1),(3,1)):   # straw rolls down the hips
  pts=[P(k,t,s,.12) for t in np.linspace(.02,1.0,12)]
  for i,(p0,p1) in enumerate(zip(pts,pts[1:])):swept([p0,p1],.27,.20,pick(TH))
 rz=z0+rise+.16;bar([(cx,-E-.42,rz+.05),(cx,0,rz),(cx,E+.42,rz+.05)],.46,.36,TH[3],(1,0,0))
 for y in np.arange(-E-.25,E+.3,.36):box(cx,y,rz+.02,.56,.09,.42,T[1])
 bar([(cx,-E-.60,rz+.36),(cx,0,rz+.27),(cx,E+.60,rz+.36)],.17,.17,T[0],(1,0,0))
 for f in (-1,1):
  for k in (-1,1):y=f*(E+.40);bar([(cx-k*.40,y,rz-.14),(cx+k*.10,y+f*.03,rz+.42),(cx+k*.62,y+f*.12,rz+1.12)],.15,.15,T[0]);ball(cx+k*.65,y+f*.13,rz+1.20,.13,WI)
 # jar chimney
 x,y=-1.4,1.6;t=max(abs(x-cx)/RX,(abs(y)-E)/(RY-E));q=z0+rise*hat(t);turned(FLAT(x,y,q-.15),[(.30,0),(.33,.30),(.30,.36),(.46,.72),(.48,.98),(.38,1.26),(.24,1.44),(.30,1.56),(.30,1.62),(.20,1.60),(0,1.4)],lambda i,j:'b0563a' if j not in (4,) else '7f3a28',18)
 for i in range(3):a=i*tau/3;box(x+.22*cos(a),y+.22*sin(a),q+1.55,.05,.05,.20,'8a4530')
 turned(FLAT(x,y,q+1.63),[(.40,0),(.40,.05),(.12,.24),(.06,.34),(0,.36)],'b0563a',16);fx('smoke',x,y,q+2.1,r=.3)
 # Palasa: the flood post at the corner, one white band for each high water; wine jars, the shared cloth
 axis(3.05,-2.85,0);bar([(0,-.30,0),(0,-.30,2.65)],.17,.17,T[0]);ball(0,-.30,2.78,.15,WI)
 for z in (.55,.85,1.30,1.62,2.05):box(0,-.30,z,.21,.21,.09,'ede3cf')
 axis();jar=lambda x,y,z,s,c:turned(FLAT(x,y,z),[(0,0),(.20*s,0),(.36*s,.38*s),(.32*s,.68*s),(.15*s,.86*s),(.20*s,.98*s),(.12*s,.97*s),(0,.9*s)],c,14)
 jar(2.05,2.45,Z,.85,'a9553a');jar(2.05,1.75,Z,.62,'b8664a')
 side(b,'E');lantern(.86,-.34,Z+2.0)
 finish()
# ================================================================ Palfren · harbour district
def palfren():
 """tall and narrow, lime-washed between dark quoins, stepped gables to the street, loading doors on every floor under a working hoist"""
 ST=stone('5f5e5a','6b6a66','767570','565550',cell=1);W=lime('f1eee6','f1eee6')[0];CP=stone('4f4e4b','5a5955',cell=1);SH=timber('4a3a2c','54432f','3f3226');BL=paint('5c7c99','547390','6585a2');WT=paint('efece2')[0];lime('e6e2d6')
 slates('586b80 62768a 4f6175 6c8196 5d7084','4b5c6e 586b80 667a8f 3d4b5a')
 b=(-1.9,1.9,-3.4,3.4);F=(.62,3.15,5.5);H=7.8
 axis();core(0,0,H/2,3.8,6.8,H,W);place('wall',0,0,4.1,7.1)
 def tall(x,z,w=.50,h=1.12,sh=True):
  pane(x,z,w,h,-.02,2,4,WT,.04);frame(x,z,w,h,.07,WT,-.07,.10);box(x,-.08,z+h/2+.19,w+.36,.20,.22,CP[0]);box(x,-.12,z+h/2+.20,.17,.22,.29,CP[1]);box(x,-.11,z-h/2-.13,w+.34,.26,.12,CP[0])
  if sh:
   for k in (-1,1):
    box(x+k*(w/2+.21),-.10,z,.26,.07,h+.06,pick(BL))
    for v in (-.40,-.2,0,.2,.40):box(x+k*(w/2+.21),-.145,z+v*h,.21,.03,.07,BL[2])
 def loading(x,z,w=.98,h=1.62):
  for k in (-1,1):
   planks(x+k*w/4,z,w/2-.015,h,SH,-.07,3)
   for v in (.28,h-.28):box(x+k*w/4,-.13,z+v,w/2-.05,.05,.10,IRON)
  for k in (-1,1):box(x+k*(w/2+.09),-.08,z+h/2,.17,.18,h,CP[0])
  box(x,-.09,z+h+.10,w+.44,.20,.20,CP[1]);box(x,-.20,z-.07,w+.34,.42,.13,SH[0])
 for f in 'SENW':
  L=side(b,f);courses(L,0,F[0],.31,.62,ST,[(-1.36,-.24,0,1)] if f=='S' else [],.24,-.05);box(0,-.08,F[0]+.04,L+.24,.30,.10,CP[0]);quoins(L,F[0]+.09,H,ST,.40,.40,.24,.13)
  for z in F[1:]:box(0,-.03,z,L-.5,.10,.13,'e6e2d6')
  if f=='S':continue
  for z in F:
   for x in ([-2.0,0,2.0] if f in 'EW' else [-.85,.85]):tall(x,z+1.38)
 # street front
 side(b,'S');x=-.8;planks(x,.05,.92,2.05,BL,-.07,5);box(x,-.04,2.30,.92,.05,.34,LIT)
 for i in range(1,4):box(x-.46+i*.23,-.08,2.30,.04,.05,.34,WT)
 box(x,-.09,2.10,.96,.10,.07,WT);ball(x+.32,-.14,1.05,.05,BRASS)
 for k in (-1,1):
  for j in range(6):box(x+k*.56,-.08,.21+j*.42,.20 if j%2 else .25,.24,.40,pick(CP))
 box(x,-.09,2.62,1.45,.24,.23,CP[1]);box(x,-.30,.06,1.3,.46,.13,CP[0]);trigger('main',x,-.62)
 tall(.98,F[0]+1.30,.62);loading(.12,F[1]+.18);loading(.12,F[2]+.18)
 for z in F[1:]:tall(-1.22,z+1.30,.36);tall(1.36,z+1.30,.32,1.12,False)
 axis();p=roof_on(Plain,3.8+.62,6.35,1.9,H,1.50,.34,(CP[1],CP[0],CP[0],SH[2],IRON))
 # stepped gables, street and yard: they stand above the slates and carry dark coping
 top=p.height(1,0,0);n=5
 for f in 'SN':
  L=side(b,f);w0=L+.12;dz=(top+.62-H)/n
  for i in range(n):
   w=w0*(1-i/(n+.25));z=H+i*dz;nx=w0*(1-(i+1)/(n+.25)) if i<n-1 else 0
   X,Y,A,B=ap.X,ap.Y,ap.A,ap.B;u,v,_=pt(0,.12,0);axis();core(u,v,z+dz/2,w,.44,dz+.02,W,.4);ap.X,ap.Y,ap.A,ap.B=X,Y,A,B
   for k in (-1,1):
    s=(w-nx)/2 if nx else w/2;box(k*(w/2-s/2+.03),.12,z+dz+.05,s+.14,.60,.13,pick(CP))
  for q in (-1,1):box(q*(w0/2-.02),.10,H-.02,.34,.56,.18,CP[0])
  if f=='S':
   loading(.0,H+.30,.92,1.45);box(0,-.62,H+2.38,.20,1.95,.22,SH[0]);bar([(0,-.08,H+1.92),(0,-.35,H+2.10),(0,-.72,H+2.28)],.13,.13,SH[1],(1,0,0));y=-1.38
   axis(0,-3.4+y,1);ring(0,H+2.08,.05,.14,IRON,0,16,.10);disc(0,H+2.08,.06,BRASS,0,.16);side(b,'S')
   bar([(0,y-.17,H+2.05),(0,y-.17,F[1]+2.05)],.045,.045,'cdb585');bar([(0,y+.17,H+2.05),(0,y+.10,F[1]+1.0),(0,-.75,1.5)],.035,.035,'cdb585',(1,0,0))
   c=F[1]+1.42;box(0,y-.17,c,.62,.62,.58,'a5794a')
   for u in (-1,1):
    for v in (-1,1):box(u*.30,y-.17+v*.30,c,.09,.09,.66,SH[1]);box(0,y-.17+v*.31,c+u*.27,.62,.06,.09,SH[1]);box(v*.31,y-.17,c+u*.27,.06,.62,.09,SH[1])
   for u in (-1,1):bar([(u*.31,y-.17,c+.32),(0,y-.17,c+.66)],.04,.04,'cdb585')
  else:tall(0,H+1.15,.46,1.0,False)
 # the harbour's ring mark, two white stacks with slates leaning together
 axis();cy=2.35
 for cx in (-1.0,):
  z=p.height(-1,1.0/p.r,cy);t=top+.95
  for k in (-1,1):
   x=cx+k*.33;box(x,cy,(z-.3+t)/2,.60,.74,t-z+.3,W);box(x,cy,t+.03,.72,.86,.12,CP[0]);box(x,cy,z+.18,.68,.82,.12,CP[1])
   for q in (-1,1):solid(*[[(x+q*.27,cy+e,t+.10),(x+q*.33,cy+e,t+.10),(x+q*.03,cy+e,t+.52),(x-q*.03,cy+e,t+.50)][::(q if e<0 else -q)] for e in (.34,-.34)],ap.red[1])
  fx('smoke',cx,cy,t+.9,r=.3)
 # harbour goods against the wall, iron ring and lantern
 side(b,'S');lantern(-.05,-.34,2.35);side(b,'E');n=len(site['blocks']);crate(-1.0,-.38,0,.54);crate(-.38,-.36,0,.46);crate(-.86,-.37,.47,.38);del site['blocks'][n:]
 finish()
HOUSES={'nul-granite':(nuleth,'Nuleth · Nulasa'),'nir-balcony':(nirtal,'Nirtal · Nirasa'),'nol-flat':(noluth,'Noluth · Nolasa'),'ura-veranda':(urathal,'Urathal · Palasa'),'pal-narrow':(palfren,'Palfren · harbour')}
if __name__=='__main__':
 n=sys.argv[1];f,name=HOUSES[n];f();ap.emit('Kit-'+n,'Realm master house · '+name)
