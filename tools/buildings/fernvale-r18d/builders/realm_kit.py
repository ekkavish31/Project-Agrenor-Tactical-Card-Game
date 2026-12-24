"""Shared parts of the R20 buildings outside Talchor: colours, walls, realm roof lines, small props (docs/ART-MASTER-REALMS-TH.md).
Each realm has its own file (realm_nul, realm_nir, realm_nol, realm_ura, realm_pal) with its palette, its locked parts and its buildings.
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
# ---------------------------------------------------------------- frames for the town buildings: collision comes from the model each one replaces
from villager import keep
def shift(x,y,d=0):
 """move the frame to local (x,y), turned d quarter turns; returns the old frame for axis(*s)"""
 s=keep();u,v,_=pt(x,y,0);axis(u,v,s[2]+d);return s
def ends(a):return 'EW' if a else 'SN'      # gable faces of a ridge along x (a = 1) or y (a = 0)
def middle(b,a=0):
 """frame at the middle of block b with its ridge along local y; returns (width across the ridge, length)"""
 x0,x1,y0,y1=b;axis((x0+x1)/2,(y0+y1)/2,a);return (y1-y0,x1-x0) if a else (x1-x0,y1-y0)
def body(b,z0,z1,c):x0,x1,y0,y1=b;axis();core((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0,c)
def crates(x,y,z=0,n=3,s=.5):
 k=len(site['blocks']);crate(x,y,z,s);n>1 and crate(x+s*1.12,y+.02,z,s*.86);n>2 and crate(x+s*.35,y,z+s+.01,s*.74);del site['blocks'][k:]
def cask(x,y,z=0,s=.95):k=len(site['blocks']);barrel(x,y,s);del site['blocks'][k:]
# ---------------------------------------------------------------- public buildings
UP=1/1.109   # a height in a site file → builder units
def lift(dz,f,*a,**k):
 """whatever f builds, dz higher"""
 n,m=len(ap.V),len(lamps);r=f(*a,**k)
 for L,i in ((ap.V,n),(lamps,m)):
  for j in range(i,len(L)):x,y,z=L[j];L[j]=(x,y,z+dz)
 return r
def shed(x0,x1,z0,out,z1,cols,rim,tile=.42,y0=0,under_=None):
 """lean-to roof in the wall frame: from (y0, z0) at the wall down to (−out, z1), laid in courses"""
 rows=max(2,round(hypot(out,z0-z1)/tile));n=max(2,round((x1-x0)/.40));w=(x1-x0)/n;Q=lambda t:(y0-(out+y0)*t,z0+(z1-z0)*t)
 (ya,za),(yb,zb)=Q(0),Q(1);solid([(x0,ya,za-.12),(x0,yb,zb-.12),(x1,yb,zb-.12),(x1,ya,za-.12)],[(x0,ya,za-.02),(x0,yb,zb-.02),(x1,yb,zb-.02),(x1,ya,za-.02)],under_ or rim)
 for i in range(rows):
  for j in range(n+i%2):
   a=max(x0,x0+(j-(.5 if i%2 else 0))*w);b=min(x1,x0+(j+(.5 if i%2 else 1))*w)
   if b-a<.05:continue
   (u,p),(v,q)=Q(i/rows),Q(min(1.03,(i+1.12)/rows));e=rr(.05,.09);m=(a+b)/2
   solid([(a+.01,u,p-.02),(a+.01,v,q-.02),(b-.01,v,q-.02),(b-.01,u,p-.02)],[(a+.02,u,p+.03),(a+.02,v,q+.03+e*.6),(b-.02,v,q+.03+e*.6),(b-.02,u,p+.03)],pick(cols));face(pick(cols),(a+.05,u,p+.035),(a+.05,v-.004,q+.04+e),(b-.05,v-.004,q+.04+e),(b-.05,u,p+.035))
 for k in (0,1):x=(x0,x1)[k];bar([(x,ya,za+.02),(x,yb-.03,zb+.02)],.14,.20,rim,(1,0,0))
 box((x0+x1)/2,yb-.02,zb-.08,x1-x0+.1,.10,.18,rim)
def sign(x,z,kind,board,rim,gold=BRASS,y=-.24,s=1):
 """painted shop sign on the wall: inn = bed under a moon, shop = bottle, market = scales, hall = star"""
 disc(x,z,.50*s,board,y,.07);ring(x,z,.48*s,.08*s,rim,y-.02,24,.11);g=y-.06;B=lambda u,v,w,h:box(x+u*s,g,z+v*s,w*s,.05,h*s,gold)
 for k in (-1,1):bar([(x+k*.26*s,y,z+.42*s),(x+k*.26*s,y,z+.70*s)],.04,.04,IRON)
 if kind=='inn':
  B(0,-.12,.62,.09);B(-.29,-.02,.07,.38);B(.29,-.09,.07,.24);B(-.17,.0,.16,.12);B(.08,-.04,.32,.09);disc(x+.10*s,z+.24*s,.12*s,gold,g,.05);disc(x+.15*s,z+.27*s,.11*s,board,g-.02,.05)
 elif kind=='shop':disc(x,z-.08*s,.21*s,gold,g,.05);B(0,.17,.12,.22);B(0,.29,.19,.06);disc(x,z-.10*s,.12*s,'7fa6c2',g-.03,.05)
 elif kind=='market':
  B(0,.02,.05,.56);B(0,.24,.58,.05);B(0,-.27,.26,.05)
  for k in (-1,1):B(k*.27,.12,.03,.20);B(k*.27,.0,.22,.05)
 else:
  P=[(x+r*s*sin(i*pi/8),z+r*s*cos(i*pi/8)) for i in range(16) for r in ((.36 if i%4==0 else .24) if i%2==0 else .11,)];solid(*[[(u,g+k*.03,v) for u,v in P] for k in (1,-1)],gold)
def shelfwindow(x,z,w,h,c,sill,fr=.12,rows=3):
 """shop window: lit shelves with jars and bottles"""
 box(x,-.02,z,w,.05,h,LIT);frame(x,z,w,h,fr,c,-.12,.22);box(x,-.22,z-h/2-fr-.04,w+.5,.46,.11,sill);cols=['7a2430','4f7f86','5e7a3a','c9a243','8a5a7a','b5633a','ece9dc']
 for r in range(rows):
  t=z-h/2+.02+r*h/rows;box(x,-.10,t,w,.14,.045,c);n=max(3,round(w/.24))
  for i in range(n):
   u=x-w/2+(i+.5)*w/n+rr(-.02,.02);q=rr(.55,.78)*h/rows;turned(FLAT(u,-.11,t+.02),[(0,0),(.075,0),(.085,q*.45),(.04,q*.70),(.045,q),(0,q)],pick(cols),8)
FRUIT=['b23a2a','d9822b','c9a243','6f8f3a','8a4a6a','e0c068']
def tray(x,y,z,w,d,c,wood_):
 box(x,y,z+.07,w,d,.14,wood_)
 for i in range(max(2,round(w/.17))):
  for j in range(max(2,round(d/.17))):ball(x-w/2+(i+.5)*w/max(2,round(w/.17)),y-d/2+(j+.5)*d/max(2,round(d/.17)),z+.17+rr(0,.05),.085,c)
def counter(x0,x1,y,cols,top,h=1.0,d=.62,fish=False,cloths=None):
 """market counter along x at depth y, its goods in trays"""
 L=x1-x0;n=max(2,round(L/.28));box((x0+x1)/2,y,h/2,L-.06,d-.12,h-.04,cols[0]);k=max(1,round(L/.62))
 for i in range(n):
  for e in (-1,1):box(x0+(i+.5)*L/n,y+e*(d/2-.04),h/2,L/n-.02,.07,h-.06,pick(cols))
 box((x0+x1)/2,y,h,L+.12,d+.10,.09,top)
 if cloths:
  for i in range(k):cloth(x0+(i+.5)*L/k,h+.02,L/k*.8,.42,cloths[i%len(cloths)],None,y-d/2-.06)
 for i in range(k):
  u=x0+(i+.5)*L/k
  if fish:
   box(u,y,h+.10,L/k-.08,d-.1,.12,'dfe8ec')
   for j in range(3):a=y-d*.28+j*d*.27;turned(lambda p,q,r,a=a,u=u:(u-.22+r,a+p*.5,h+.19+q*.5),[(0,0),(.09,.10),(.10,.22),(.03,.38),(.10,.46),(0,.46)],pick(['8fa3ad','a9b9bf','c98a72']),8)
  else:tray(u,y,h+.04,L/k-.08,d-.08,FRUIT[(i*2+int(x0*3))%6],cols[-1])
def table(x,y,c,w=.9,l=1.96,a=0):
 """inn table with its two benches, long side along y (a = 1: along x)"""
 s=shift(x,y,a);box(0,0,.80,w,l,.10,c[0])
 for i in (-1,1):box(0,i*l*.34,.40,w*.6,.12,.74,c[1])
 for k in (-1,1):
  box(k*.75,0,.46,.33,l*.96,.08,c[2 % len(c)])
  for i in (-1,1):box(k*.75,i*l*.34,.22,.26,.10,.42,c[1])
 turned(FLAT(.1,.3,.85),[(0,0),(.09,0),(.09,.18),(0,.18)],'a9553a',8);turned(FLAT(-.12,-.35,.85),[(0,0),(.09,0),(.09,.18),(0,.18)],'8a9096',8);axis(*s)
def innsteps(cols,cheek,rails=True):
 """the four steps and two cheek walls every town inn has in its site file"""
 axis()
 for y,w,z in ((-7.43,3.4,.48),(-7.85,3.54,.35),(-8.28,3.67,.23),(-8.7,3.8,.11)):
  n=5
  for i in range(n):box(-.65+(i-2)*w/n,y,z*UP/2,w/n-.02,.45,z*UP,pick(cols))
 if rails:
  for x in (-2.46,1.16):box(x,-8.04,.42,.46,1.72,.84,cheek);box(x,-8.04,.88,.58,1.84,.12,cols[0])
def hallsteps(cols,cheek,rails=True):
 axis()
 for y,w,z in ((-3.60,2.0,.5545),(-3.98,1.9,.388),(-4.36,1.8,.222)):
  for i in range(4):box((i-1.5)*w/4,y,z*UP/2,w/4-.02,.42,z*UP,pick(cols))
 if rails:
  for k in (-1,1):box(k*1.12,-3.98,.42,.26,1.24,.84,cheek);box(k*1.12,-3.98,.88,.36,1.34,.10,cols[0])
def bigpot(x,y,c,plant='5e7a3a',s=1):
 axis();turned(FLAT(x,y,0),[(0,0),(.26*s,0),(.38*s,.40*s),(.40*s,.52*s),(.32*s,.52*s),(0,.46*s)],c,14)
 for i in range(16):a=rr(0,tau);r=rr(0,.30)*s;ball(x+r*cos(a),y+r*sin(a),(.55+rr(0,.45))*s,rr(.10,.16)*s,plant)
