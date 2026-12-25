"""The small props, fences and city walls of the towns outside Fernvale in the R20 look (24 Dec 2026, user: "เก็บต่อที่ค้างให้ครบ").
  props_r20.py <model id>[-snow]     front = −y · same footprint, collision and fx as the game's old piece
Two ways, chosen by the table P at the end:
  a piece in P     sculpted again here with turned() · bar() · cloth()
  any other piece  its old builder runs unchanged, but on rounder parts: gem() was an eight-sided crystal for everything small, now it is
                   an apple, a lump of ore, a flame, a knob or a nail head by colour and size; cylinders and spheres get enough sides that
                   claypieces.py keeps them smooth; sacks are slumped cloth; solid blocks of wood are nailed from boards
-snow: the pieces with green in them, as they stand in the snow towns."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import agrenor_parts as ap,colorsys
from math import *
ME=sys.argv[1];SNOW=ME.endswith('-snow');BASE=ME[:-5] if SNOW else ME;sys.argv[1]=BASE
FLAME={'ffbc39','ff8a2a','ffb43a','e8582a','f08030','e06030','ffdf68','e85a1a','f0a030','c83a12','e8731f','f6a12c','ffd24a'}
ORES={'forge-orepile','kit-ore-cart','trade-ore-trough','wall-gate-mine'};FIRES={'war-brazier','kit-brazier','temple-frost-brazier'}
STONEWORK=BASE.startswith(('wall-city','wall-gatehouse','street-town-gate','wall-watch'))
_cyl,_box,_emit=ap.cyl,ap.box,ap.emit
def hsv(c):return colorsys.rgb_to_hsv(*[int(c[i:i+2],16)/255 for i in(0,2,4)])
def cyl(x,y,z,r,h,c,n=10,b=1):
 lampish=n in(4,6) and (c in FLAME or c==ap.iron or c==ap.brass)
 _cyl(x,y,z,r,h,c,n if n<5 or lampish else max(n,26 if r>.3 else 22 if r>.16 else 16 if r>.06 else 10),b)
def gem(x,y,z,r,c):
 import decor_r18 as d
 h,s,v=hsv(c);T=d.FLAT(x,y,z);rr=d.rr
 if r<.034:return d.turned(T,[(0,-r),(r,-.2*r),(r*.75,.6*r),(0,r)],c,6)
 if BASE in FIRES and (c in FLAME or h<.16 and s>.6):   # a tongue of fire
  g=rr(0,tau);k=r*1.5;return d.turned(lambda u,w,q:(x+u+.35*q*cos(g),y+w+.35*q*sin(g),z+q),[(0,-.4*k),(.62*k,-.1*k),(.72*k,.35*k),(.46*k,1.0*k),(.18*k,1.7*k),(0,2.2*k)],c,12,lambda a,q:1+.12*sin(3*a+q*5/k))
 if BASE in ORES or s<.22 and v<.66 and r>.07:   # a broken lump
  p=rr(0,6);w=lambda a,q:1+.17*sin(2*a+p)+.13*sin(3*a+p*2+q*9);return d.turned(T,[(0,-.7*r),(.85*r,-.45*r),(1.1*r,.1*r),(.72*r,.75*r),(0,.95*r)],c,7,w)
 if .17<h<.42 and v<.56 and r<.13 and not BASE.startswith(('market','trade')):   # a cushion of moss
  p=rr(0,6);return d.turned(lambda u,w,q:(x+u,y+w,z+q),d.smooth([(1.15*r,-.45*r),(1.25*r,-.1*r),(.9*r,.28*r),(0,.42*r)],2),c,11,lambda a,q:1+.16*sin(3*a+p)+.08*sin(5*a+p*2))
 if s>.45 and v>.38 and c not in(ap.wood,ap.oak,ap.dark,ap.edge) and r>.045 and c not in(ap.brass,'c9a243','c8a040','eaa445') and not BASE.startswith(('gov','wall','temple','decor-festival')):   # fruit, with a dimple and a stalk
  d.turned(T,d.smooth([(0,-.82*r),(.55*r,-.78*r),(.98*r,-.1*r),(.86*r,.55*r),(.40*r,.80*r),(0,.62*r)],2),c,12)
  return d.bar([(x,y,z+.6*r),(x+.1*r,y,z+1.15*r)],.16*r,.16*r,'5a4a2a') if r>.05 else None
 d.turned(T,d.smooth([(0,-r),(.72*r,-.70*r),(r,0),(.72*r,.70*r),(0,r)],2),c,14)
def box(x,y,z,w,d,h,c,s=0,t=0):
 if STONEWORK and not s and not t and (c in ap.rock or c in ap.red):   # single stones by the hundred: claypieces.py rounds the edges anyway
  return ap.solid(*[[(x+i*w/2,y+j*d/2,z+k*h/2) for i,j in((-1,-1),(1,-1),(1,1),(-1,1))] for k in(-1,1)],c)
 if c in(ap.wood,ap.oak,ap.dark) and not s and not t and h>.26 and sorted((w,d,h))[1]>.42 and min(w,d)>.24 and max(w,d)<3.2:   # a solid block becomes boards on a core
  _box(x,y,z,w-.07,d-.07,h-.05,ap.dark);k=max(2,round(h/.17));q=h/k
  for i in range(k):
   zz=z-h/2+(i+.5)*q
   for e in(-1,1):_box(x,y+e*(d/2-.025),zz,w+ap.rr(-.01,.02),.05,q-.012,ap.pick([c,c,'965027']));_box(x+e*(w/2-.025),y,zz,.05,d+ap.rr(-.01,.02),q-.012,ap.pick([c,c,'965027']))
  m=max(2,round(d/.17));q=d/m
  for i in range(m):_box(x,y-d/2+(i+.5)*q,z+h/2-.02,w+ap.rr(0,.02),q-.012,.045,ap.pick([c,'965027']))
  for a in(-1,1):
   for b in(-1,1):_box(x+a*(w/2-.01),y+b*(d/2-.01),z,.075,.075,h+.01,ap.dark)
  return
 _box(x,y,z,w,d,h,c,s,t)
ap.cyl,ap.gem,ap.box=cyl,gem,box
ap.sack=lambda x,y,r=.32:__import__('decor_r18').sack(x,y,r*.94)
ap.emit=lambda out,name,ox=0,oy=0:_emit(ME,name,ox,oy)
from scape_r20 import *
ME=BASE+"-snow"*SNOW;ap.box=box   # the parts module itself keeps straight braces on its crates
import r18_run as rr18,street as st,garden,landmarks,market as mk
_bar=bar
def bar(p,w,h,c,n=(0,0,1)):
 """decor_r18's bar for any path: points that fall together are dropped, and the side vector never lies along the bar"""
 q=[np.array(p[0],float)]
 for e in p[1:]:
  if np.linalg.norm(np.array(e,float)-q[-1])>1e-4:q.append(np.array(e,float))
 if len(q)<2:return
 d=[b-a for a,b in zip(q,q[1:])]+[q[min(i+1,len(q)-1)]-q[i-1] for i in range(1,len(q))]
 if any(np.linalg.norm(e)<1e-6 or np.linalg.norm(np.cross(e/np.linalg.norm(e),n))<.05 for e in d):n=next((k for k in((0,-1,0),(1,0,0),(0,0,1),(.6,.6,.5)) if all(np.linalg.norm(e)>1e-6 and np.linalg.norm(np.cross(e/np.linalg.norm(e),k))>.05 for e in d)),None)
 if n:_bar([tuple(e) for e in q],w,h,c,n)
def sphere(x,y,z,r,c,sz=1.0,n=10,m=6,cols=None):
 n=max(n,16);m=max(m,8);turned(lambda u,v,h:(x+u,y+v,z+h*sz),[(r*sin(j*pi/m),-r*cos(j*pi/m)) for j in range(m+1)],(lambda i,j:pick(cols)) if cols else c,n)
def sack_lying(x,y,z,r=.2,L=.55,a=0):
 ca,sa=cos(a),sin(a);p=rr(0,6);c=pick([ap.sackc,'d2b98a','e0cda2'])
 T=lambda u,v,h:(x+ca*h-sa*u,y+sa*h+ca*u,z+r*.86+max(v,-.80*r)*.94);f=lambda t,h:1+.05*sin(3*t+p)+.03*sin(7*t+h*9)
 turned(T,smooth([(0,-.5*L),(.62*r,-.49*L),(.98*r,-.36*L),(1.08*r,-.05*L),(1.0*r,.26*L),(.60*r,.44*L),(.24*r,.50*L),(.22*r,.53*L),(.40*r,.61*L),(.30*r,.60*L),(0,.55*L)],2),c,22,f);hoop(T,.23*r,.515*L,.014,'8a5a2a',12)
def wheel(x,y,z,r,t=.12):st.spoked_wheel(x,y,z,r,t*.8,8,'y')
st.sack_lying=sack_lying;garden.sphere=sphere;st.kit_wheel=wheel
import kit;kit.wheel=wheel;_rw=kit.round_wall
def round_wall(cx,cy,r,z0,z1,c=None,n=28,bands=()):
 """round tower of single stones, each with a face that follows the curve"""
 if c is not None and c not in ap.rock:return _rw(cx,cy,r,z0,z1,c,n,bands)
 _cyl(cx,cy,(z0+z1)/2,r-.10,z1-z0,'5f5a52',n);k=max(1,round((z1-z0)/.36));h=(z1-z0)/k
 for j in range(k):
  a=rr(0,1);end=a+tau;w=[rr(.8,1.25) for i in range(max(10,round(2*pi*r/.62)))];t=sum(w)
  for q in w:
   b=a+q/t*tau;g=.018/r;o=rr(-.02,.03);R_=[(r-.16,a+g),(r+o,a+g),(r+o+.02,(a+b)/2),(r+o,b-g),(r-.16,b-g)];ap.solid([(cx+e*cos(f),cy+e*sin(f),z0+j*h+.01) for e,f in R_],[(cx+e*cos(f),cy+e*sin(f),z0+(j+1)*h-.01) for e,f in R_],pick(ap.rock));a=b
kit.round_wall=round_wall
OAKB=['96602f','a56c38','8a552a','7d4f2a'];POTS=['b85f39','a9553a','c46b42','b06a44'];LINEN=['f4efe2','eae4d4','f0ead8'];ROPE='b89a66'
ap.GRAINS.update(OAKB)
# ---------------------------------------------------------------- shared shapes
def snowcap(x,y,z,r,h=.10,ry=None):
 p=rr(0,6);k=(ry or r)/r;turned(lambda u,v,q:(x+u,y+v*k,z+q),[(r*.9,-.05),(r,.0),(r*.92,h*.55),(r*.6,h*.9),(0,h)],'f3f7fb',18,lambda a,q:1+.07*sin(3*a+p)+.05*sin(5*a+p*2))
def shrub(x,y,z,r,cols=('5d7a30','6b8434','7a9440','526e2c','86a04a'),n=150,bloom=None,top=1.0):
 """a clipped bush: single broad leaves laid over a green heart"""
 sphere(x,y,z+r*.75,r*.84,cols[0],top)
 for i in range(n):
  q=1-2*(i+.5)/n*.86;a=i*2.39996;s=sqrt(max(0,1-q*q));k=r*rr(.80,.90);leaf((x+k*s*cos(a),y+k*s*sin(a),z+r*.75+k*q*top),a+rr(-1.2,1.2),r*rr(.34,.46),r*rr(.13,.18),pick(cols),rr(-.1,.45)+q*.35)
 if bloom:
  for i in range(int(n/9)):a=rr(0,tau);q=rr(-.1,.9);s=sqrt(1-q*q);px,py,pz=x+r*1.04*s*cos(a),y+r*1.04*s*sin(a),z+r*.75+r*1.02*q*top;c=pick(bloom);turned(FLAT(px,py,pz),[(0,-.02),(.035,.0),(.052,.03),(.02,.025),(0,.035)],c,6)
 if SNOW:   # one soft cap over the crown
  p=rr(0,6);R_=r*1.10;turned(lambda u,v,q:(x+u,y+v,z+r*.75+q*top),[(R_*sin(t),R_*cos(t)) for t in(1.12,1.05,.85,.6,.35,.15,0)],'f3f7fb',26,lambda a,q:1+(.13*sin(3*a+p)+.08*sin(5*a+p*2))*max(0,1-q/R_)*1.6)
def jar(x,y,z,r,h,c=None,neck=.42,handles=0,seal=None):
 c=c or pick(POTS);turned(FLAT(x,y,z),smooth([(0,0),(.55*r,0),(.62*r,.04*h),(.94*r,.34*h),(1.0*r,.52*h),(.80*r,.74*h),(neck*r,.86*h),(neck*r*.94,.93*h),(neck*r*1.35,.985*h),(neck*r*1.2,1.0*h),(0,.97*h)],2),c,20)
 hoop(FLAT(x,y,z),.985*r,.55*h,.010,'7a3a26',20)
 if seal:turned(FLAT(x,y,z+h*.97),[(neck*r*1.15,0),(neck*r*1.05,.04*h),(0,.06*h)],seal,14)
 for k in range(handles):a=k*pi;bar([(x+cos(a)*r*(neck+.05+(.55)*sin(t*pi)),y,z+h*(.92-.26*t)) for t in np.linspace(0,1,7)],.022,.022,c,(0,1,0))
def sheet(x,y,z,w,h,c,sway=.05,stripes=None,fx_=False,thick=.012,fold=5,hem=0):
 """cloth hanging from (x, y, z) top centre along x, with folds that open towards the hem; fx_ = the game waves it"""
 p=rr(0,6)
 if fx_:from fx_markers import cloth_begin,cloth_end;f0=cloth_begin()
 f=lambda u,v:(x+(u-.5)*w*(1-.05*v*sin(p)),y+sway*(.25+.75*v)*sin(u*fold*2.2+p),z-h*v*(1+.02*sin(u*7+p))-.03*sin(u*pi)*(1-v))
 col=stripes or (lambda u,v:c);nu,nv=max(8,int(w*14)),max(5,int(h*6))
 for i in range(nu):
  for j in range(nv):
   u0,u1,v0,v1=i/nu,(i+1)/nu,j/nv,(j+1)/nv;q=[f(u0,v1),f(u1,v1),f(u1,v0),f(u0,v0)];k=col((u0+u1)/2,(v0+v1)/2);face(k,*q);face(k,*[(a,b+thick,e) for a,b,e in q[::-1]])
 if fx_:cloth_end(f0,x,y,z,w,h)
def sag(a,b,d,c=ROPE,w=.022):bar([(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t-d*4*t*(1-t)) for t in np.linspace(0,1,12)],w,w,c)
def tpost(x,y,h,r=.06,c=None,z=0):turned(FLAT(x,y,z),[(r*1.3,0),(r*1.25,.10),(r,.16),(r*.94,h*.5),(r,h-.10),(r*1.25,h-.06),(r*1.2,h),(0,h+r*.7)],c or pick(OAKB),12)
def peg(x,y,z):bar([(x,y,z+.04),(x,y,z-.05)],.022,.03,'c79a5a',(0,1,0))
def fish(x,y,z,L,g,up=0,c=None):
 """one fish from its nose at (x, y, z) towards heading g; up=1 hangs by the tail"""
 c=c or pick(['9fb2bd','8ba0ae','b9c4c8','7f97a4']);dx,dy=cos(g),sin(g)
 T=(lambda u,v,h:(x+dx*u*1.0-dy*v*.45,y+dy*u+dx*v*.45,z+h)) if up else (lambda u,v,h:(x+dx*h-dy*u*.55,y+dy*h+dx*u*.55,z+v))
 turned(T,smooth([(0,0),(.09*L,.05*L),(.16*L,.22*L),(.17*L,.40*L),(.10*L,.68*L),(.035*L,.84*L)],2)+[(0,.86*L)],c,12)
 q=[T(0,0,.82*L),T(0,.15*L,1.0*L),T(0,.05*L,.94*L),T(0,-.15*L,1.0*L)] if not up else [T(0,0,.82*L),T(.15*L,0,1.0*L),T(.05*L,0,.94*L),T(-.15*L,0,1.0*L)];face(c,*q);face(c,*q[::-1])
 e=T(.105*L,.05*L,.10*L);gem(*e,.018*L+.004,'23262a')
def bale(x,y,z,w,d,h,c,tie=(-.22,.22),ax='x',puff=.05,rope_=ROPE):
 """soft pressed bale: bulging sides, pinched where the cords go round"""
 n,m=16,10;pin=lambda u:1-.045*sum(exp(-((u-t*w)/.035)**2) for t in tie)
 def ring(u):
  e=min(1,(w/2-abs(u))/.07+.25);e=max(.80,min(1,e**.5));k=pin(u)*e
  return [(u,(d/2)*k*(abs(cos(a))**.42)*(1 if cos(a)>=0 else -1),h/2+(h/2)*k*(abs(sin(a))**.42)*(1 if sin(a)>=0 else -1)*(1+puff*cos(a)**2*0)) for a in [i*tau/28+.056 for i in range(28)]]
 us=sorted(set([-w/2,-w/2+.03,-w/2+.07,w/2-.07,w/2-.03,w/2]+list(np.linspace(-w/2+.1,w/2-.1,9))+[t*w+q for t in tie for q in(-.035,0,.035)]))
 T=(lambda q:(x+q[0],y+q[1],z+q[2])) if ax=='x' else (lambda q:(x-q[1],y+q[0],z+q[2]))
 R=[[T(q) for q in ring(u)] for u in us];cc=c if callable(c) else lambda i:c
 for a,b in zip(R,R[1:]):
  for i in range(28):face(cc(i),a[i-1],a[i],b[i],b[i-1]) if ax else None
 for q,k in((R[0],-1),(R[-1],1)):
  g=T((k*(w/2+.02),0,h/2))
  for i in range(28):face(cc(i),g,q[i-1],q[i]);face(cc(i),g,q[i],q[i-1])
 for t in tie:
  P_=[T((t*w,q[1]*1.012,h/2+(q[2]-h/2)*1.012)) for q in ring(t*w)]
  for i in range(28):bar([P_[i-1],P_[i]],.026,.02,rope_,(1,0,0) if ax=='x' else (0,1,0))
def straws(x0,x1,y0,y1,z,n,l=.12):
 for i in range(n):x,y,g=rr(x0,x1),rr(y0,y1),rr(0,tau);bar([(x-l*cos(g),y-l*sin(g),z+.006),(x,y,z+.03),(x+l*cos(g),y+l*sin(g),z+.008)],.011,.011,pick(STRAWS))
def cask(x,y,z,L,r,c=None,ax='y'):
 """barrel lying on its side"""
 c=c or pick(OAKB);T=(lambda u,v,h:(x-u,y+h,z+v)) if ax=='y' else (lambda u,v,h:(x+h,y+u,z+v));B=lambda h:r*(1-.17*(2*h/L)**2)
 cs=[pick([c,c,'a56c38','7d4f2a']) for i in range(24)];turned(T,[(0,-L/2+.03),(B(L/2)*.90,-L/2+.03),(B(L/2)*.92,-L/2),(B(L/2),-L/2)]+[(B(h),h) for h in np.linspace(-L/2+.04,L/2-.04,8)]+[(B(L/2),L/2),(B(L/2)*.92,L/2),(B(L/2)*.90,L/2-.03),(0,L/2-.03)],lambda i,j:cs[i],24)
 for h in(-.42*L,-.20*L,.20*L,.42*L):hoop(T,B(h),h,.018,IR,24)
def heap(x,y,z,r,h,c):p=rr(0,6);turned(FLAT(x,y,z),[(r,0),(r*.86,h*.35),(r*.5,h*.78),(r*.16,h*.98),(0,h)],c,18,lambda a,q:1+.04*sin(4*a+p))
def opensack(x,y,r,h,fill,c=None):
 c=c or pick([ap.sackc,'d2b98a','e0cda2']);p=rr(0,6);f=lambda a,q:1+.05*sin(3*a+p)+.03*sin(7*a+q*8)
 turned(FLAT(x,y,0),smooth([(0,0),(.80*r,0),(1.02*r,.14*h),(1.08*r,.45*h),(.98*r,.78*h),(.94*r,.92*h)],2)+[(1.05*r,.90*h),(1.16*r,.95*h),(1.12*r,1.05*h),(.98*r,1.07*h),(.88*r,1.0*h),(.86*r,.90*h)],c,26,f)
 heap(x,y,.90*h,.90*r,.30*r+.05,fill)
def tray(x,y,z,w,d,h=.16):
 if h>.25:
  n=round(h/.15)
  for i in range(n):
   q=z+(i+.5)*h/n
   for e in(-1,1):box(x,y+e*(d/2-.02),q,w,.04,h/n-.012,pick(OAKB));box(x+e*(w/2-.02),y,q,.04,d-.08,h/n-.012,pick(OAKB))
  return box(x,y,z+.02,w-.04,d-.04,.04,wood)
 for e in(-1,1):box(x,y+e*(d/2-.02),z+h/2,w,.04,h,pick(OAKB));box(x+e*(w/2-.02),y,z+h/2,.04,d-.08,h,pick(OAKB))
 box(x,y,z+.02,w-.04,d-.04,.04,wood)
def fruits(x,y,z,w,d,c,n=16,r=.055,layers=2):
 for l in range(layers):
  k=max(2,int((w-.10*l)/(2.05*r)));m=max(2,int((d-.10*l)/(2.05*r)))
  for i in range(k-l):
   for j in range(m-l):gem(x+(i-(k-l-1)/2)*2.05*r+rr(-.008,.008),y+(j-(m-l-1)/2)*2.05*r+rr(-.008,.008),z+r+l*1.5*r,r*rr(.92,1.06),pick(c))
def flame(x,y,z,r,h):
 """standing fire of the braziers: a few leaning tongues, the hottest in the middle"""
 for i,(a,d,k,w,c) in enumerate([(0,0,1.0,.50,'ffdf68')]+[(j*tau/5+.4,.50,rr(.52,.74),.36,['ffbc39','f59a34','ffbc39','f08030','f59a34'][j]) for j in range(5)]+[(j*tau/7,.80,rr(.26,.42),.24,['e86a2a','f08030'][j%2]) for j in range(7)]):
  x,y,k,w,p=d*r*cos(a),d*r*sin(a),k*h,w*r,rr(0,6);turned(lambda u,v,q:(x*(1-.35*q/k)+u+.035*sin(q/k*5+p)*q/k,y*(1-.35*q/k)+v+.035*cos(q/k*5+p)*q/k,z+q),smooth([(0,-.05),(w*.78,.0),(w,.20*k),(w*.80,.42*k),(w*.40,.70*k),(w*.12,.92*k),(0,k)],2),c,14,lambda t,q:1+.10*sin(3*t+p+q*6))
def spokes(x,y,z,r,t=.10,n=10):st.spoked_wheel(x,y,z,r,t,n,'y')
# ---------------------------------------------------------------- the pieces
def planter():
 """low stone trough of single blocks, clipped shrubs and flowers spilling over the rim"""
 axis();W,D=1.8,.9;place('planter',0,0,W,D)
 for e in(-1,1):
  for i in range(4):box(-W/2+(i+.5)*W/4,e*(D/2-.08),.19,W/4-.02,.15,.38,pick(STONE))
  for j in range(2):box(e*(W/2-.08),-.15+.30*j,.19,.15,.28,.38,pick(STONE))
  box(0,e*(D/2-.08),.42,W+.04,.20,.08,STONE[1]);box(e*(W/2-.08),0,.42,.20,D-.36,.08,STONE[1])
 box(0,0,.36,W-.3,D-.3,.06,'5a4a2a')
 if SNOW:
  T=lambda k:lambda u,v:(k*0+(-.90+1.8*u),k*(.27+.20*v),.472+.055*sin(pi*v)**.6*(.7+.3*sin(u*11+k)))
  for k in(-1,1):f=T(k);cloth((lambda u,v,f=f:f(u,v)) if k<0 else (lambda u,v,f=f:f(1-u,v)),24,5,lambda u,v:'f3f7fb',.02)
 fill(1.46,.56,.40)
def pumpkins():
 axis();place('pots',.1,.2,1.1,.9)
 for x,y,r,c in((-.35,0,.29,'d8782a'),(.27,.03,.33,'e08a30'),(-.02,.46,.24,'c86a24'),(.50,.50,.20,'d9a13a')):
  p=rr(0,6);T=lambda u,v,h:(x+u,y+v,h);f=lambda a,h:(1-.10*abs(cos(4.5*a+p))**5)*(1+.02*sin(2*a+p))
  turned(T,smooth([(0,.02*r),(.62*r,.0),(.98*r,.36*r),(1.0*r,.74*r),(.74*r,1.14*r),(.30*r,1.24*r),(0,1.10*r)],3),c,36,f)
  bar([(x,y,1.08*r),(x+.02,y,1.36*r),(x+.10*r+.03,y+.02,1.52*r)],.055,.055,'66702e')
  if r>.25:leaf((x+.04,y-.02,1.18*r),p,.26,.10,'6b8434',.3)
 bar([(-.32,.02,.33),(-.05,-.20,.10),(.10,-.22,.03),(.34,-.24,.03),(.6,-.05,.03)],.022,.022,'66702e')
 for q,a in(((.1,-.22,.05),4.2),((.45,-.18,.05),5.4),((.6,-.02,.04),.4)):leaf(q,a,.24,.09,'5d7a30',.5)
def hay():
 axis();place('hay',0,0,1.8,.65);S=lambda i:STRAWS[(i*5)%4]
 for x,y,z in((-.44,0,0),(.44,0,0),(.02,.01,.49)):
  bale(x,y,z,.86,.55,.50,S,(-.26,.26),rope_='8a6a3c')
  for i in range(60):
   e=pick([-1,1]);u=rr(-.40,.40);h=rr(.05,.46);l=rr(.05,.11);bar([(x+u-l,y+e*.272,z+h),(x+u,y+e*.292,z+h+rr(-.02,.02)),(x+u+l,y+e*.274,z+h+rr(-.03,.03))],.011,.011,pick(STRAWS),(0,e,0))
  for i in range(16):u,v=rr(-.38,.38),rr(-.22,.22);g=rr(0,tau);bar([(x+u,y+v,z+.495),(x+u+.08*cos(g),y+v+.08*sin(g),z+.52)],.011,.011,pick(STRAWS))
 straws(-.9,.9,-.42,.42,0,40)
def bales():
 axis();place('bale',0,0,1.4,1.0)
 for x,z,c,b in((-.35,0,'3f5f96','e8d9b0'),(.35,0,'c98a34','7a3a2a'),(0,.44,'8a4f86','e8c46a')):
  bale(x,0,z,.90,.67,.44,lambda i,c=c,b=b:b if i%14 in(3,5) else c,(-.27,.27),'y')
 for k in range(3):bar([(.56+.0*k,-.462,.10+.05*k),(.70,-.47,.08+.05*k)],.02,.045,'e8d9b0',(0,-1,0))
def books():
 """a leaning pile of worn books: rounded spines, raised bands, pages set back from the boards"""
 axis();place('books',0,0,.24);z=0
 for i,(w,d,h,c) in enumerate(((.40,.30,.085,'8a4a2c'),(.37,.28,.07,'4f6a34'),(.38,.27,.08,'d8c49a'),(.35,.26,.07,'2f4f6a'),(.34,.27,.065,'a0572e'),(.33,.25,.075,'5a3358'),(.30,.23,.06,'46622e'))):
  a=rr(-.30,.30);ca,sa=cos(a),sin(a);ox,oy=rr(-.025,.025),rr(-.02,.02);T=lambda u,v,q:(ox+ca*u-sa*v,oy+sa*u+ca*v,z+q);b=.011
  slab=lambda u0,u1,v0,v1,q0,q1,k:ap.solid([T(u0,v0,q0),T(u1,v0,q0),T(u1,v1,q0),T(u0,v1,q0)],[T(u0,v0,q1),T(u1,v0,q1),T(u1,v1,q1),T(u0,v1,q1)],k)
  slab(-w/2+.02,w/2-.015,-d/2+.012,d/2-.012,b,h-b,'f0e4c4')
  for q in np.linspace(b+.008,h-b-.008,4):slab(w/2-.016,w/2-.011,-d/2+.014,d/2-.014,q-.002,q+.002,'c9b48a')
  for q in(0,h-b):slab(-w/2,w/2,-d/2,d/2,q,q+b,c)
  n=6
  for j in range(n):
   t0,t1=-pi/2+pi*j/n,-pi/2+pi*(j+1)/n;P_=lambda t,v,e=0:T(-w/2-(.022+e)*cos(t)+.004,v,h/2+(h/2+e)*sin(t));face(c,P_(t0,-d/2),P_(t0,d/2),P_(t1,d/2),P_(t1,-d/2))
   for v in(-.3*d,0,.3*d):face('c9a243',P_(t0,v-.008,.005),P_(t0,v+.008,.005),P_(t1,v+.008,.005),P_(t1,v-.008,.005))
  z+=h+.001
 bar([(.06,-.16,z-.035),(.08,-.20,z-.09),(.075,-.20,z-.17)],.022,.006,'b8322a',(0,-1,0))
def scrolls():
 axis();barrel(0,0,1.05)
 for i,(x,y,h,a) in enumerate(((-.12,.02,1.50,.3),(.10,.08,1.60,2),(.02,-.13,1.42,4),(-.02,.16,1.50,5),(.15,-.07,1.36,1),(-.15,-.10,1.32,3))):
  T=lambda u,v,q:(x+u+.12*(q-1)*cos(a),y+v+.12*(q-1)*sin(a),q);turned(T,[(.050,.9),(.052,h-.02),(.050,h),(.036,h),(.034,h-.02),(.022,h-.018),(.020,h),(0,h)],pick(['ecdcb4','f2e6c8','e2cfa2']),14);hoop(T,.052,h-.16,.012,pick(['b8322a','3f5f96','4f6a34']),14)
def orepile():
 axis();place('ore',0,0,.8)
 for i in range(64):a=i*2.4;d=.74*sqrt((i+.5)/64);r=rr(.10,.17);gem(d*cos(a),d*sin(a)+.03,(.74-d)*.62+.05,r,pick(['6a6a72','8a7a6a','a8804a','5a5a60','7a5a4a','74706c']))
 for y in(-.52,-.28):bar([(-.9,y,.09),(.9,y,.09)],.05,.07,iron)
 for x in np.linspace(-.78,.78,6):box(x,-.40,.03,.13,.52,.06,pick(OAKB))
def orecart():
 axis();place('cart',0,0,1.6,1.0);B=.80
 for k in(-1,1):
  for i in range(3):z0=.42+.15*i;o=.03*i;box(0,k*(.40+o),z0+.07,1.30+2*o,.05,.14,pick(OAKB));box(k*(.62+o),0,z0+.07,.05,.80+2*o,.14,pick(OAKB))
  for x in(-.45,.45):bar([(x,k*.41,.36),(x,k*.51,.90)],.07,.03,iron,(1,0,0))
  for x in(-.42,.42):spokes(x,k*.56,.26,.26,.08,8)
 box(0,0,.42,1.30,.80,.06,wood)
 for x in(-.42,.42):bar([(x,-.6,.26),(x,.6,.26)],.06,.06,IR)
 for i in range(34):a=i*2.4;d=sqrt((i+.5)/34);gem(.56*d*cos(a),.33*d*sin(a),.80+.22*(1-d),rr(.10,.15),pick(['6a6a72','8a7a6a','a8804a','5a5a60','74706c']))
 bar([(.66,0,.50),(1.0,0,.50),(1.2,0,.62)],.06,.06,wood);bar([(1.2,-.22,.62),(1.2,.22,.62)],.05,.05,oak)
def spices(pts,r,h,cols,scoop=None):
 for (x,y),c in zip(pts,cols):opensack(x,y,r,h,c)
 if scoop:x,y,z=scoop;turned(lambda u,v,q:(x+q,y+u,z+max(v,-.02)),[(0,0),(.05,.01),(.055,.09),(.03,.11),(0,.11)],'c9a243',12);bar([(x+.11,y,z),(x+.24,y-.02,z+.05)],.022,.022,'8a552a')
def spice_a():axis();place('sack',0,.2,1.2,.9);spices([(-.45,0),(0,.0),(.45,0),(-.22,.44),(.24,.44)],.205,.46,['d9a13a','6f8a34','e8c070','c8582a','a83a24'],(-.06,-.02,.56))
def spice_b():axis();place('sack',0,.3,1.9,1.3);spices([(-.62,0),(.0,-.08),(.62,0),(-.60,.60),(.04,.56),(.66,.60)],.27,.52,['c8402a','e0a020','7a8a3a','b0603a','d9c070','8a3a2a'],(-.08,-.10,.62))
def trough():
 axis();place('trough',0,0,1.7,.7)
 for k in(-1,1):
  for i in range(3):box(0,k*(.24+.03*i),.20+.17*i,1.62,.05,.165,pick(OAKB))
  for i in range(3):box(k*.78,0,.20+.17*i,.05,.46+.06*i,.165,pick(OAKB))
  bar([(k*.62,-.35,0),(k*.62,-.30,.30),(k*.62,-.35,.64)],.08,.06,wood);bar([(k*.62,.35,0),(k*.62,.30,.30),(k*.62,.35,.64)],.08,.06,wood);bar([(k*.62,-.32,.09),(k*.62,.32,.09)],.08,.08,wood)
 for k in(-1,1):box(0,k*.315,.66,1.70,.08,.05,wood)
 box(0,0,.12,1.55,.46,.05,wood);face('5a93a0',(-.76,-.28,.55),(.76,-.28,.55),(.76,.28,.55),(-.76,.28,.55));barrel(1.25,.1,.95)
def rack(w,d,shelves,h,back=False):
 for x in(-w/2+.05,w/2-.05):
  for y in(-d/2+.05,d/2-.05):turned(FLAT(x,y,0),[(.045,0),(.05,.06),(.036,.12),(.036,h-.08),(.05,h-.04),(.03,h+.02),(0,h+.05)],wood,10)
 for z in shelves:
  for j in range(3):box(0,-d/2+(j+.5)*d/3,z,w,d/3-.012,.045,pick(OAKB))
  for e in(-1,1):box(e*(w/2-.05),0,z-.05,.05,d,.05,wood)
def amphora_rack():
 axis();place('rack',0,0,2.1,.6);rack(1.98,.50,(.42,1.08),1.42)
 for z in(.70,1.34):
  for e in(-1,1):bar([(-.93,e*.21,z),(.93,e*.21,z)],.03,.03,oak)
 for i in range(4):jar(-.70+i*.47,0,.45,.165,.56,['b85f39','a9553a','c46b42','8a5a44'][i],.36,2,'e8d9b0')
 for i in range(5):jar(-.74+i*.37,0,1.11,.125,.42,['5a2a3e','b85f39','c46b42','a9553a','5a2a3e'][i],.38,2,'8a2f24')
def jar_rack():
 axis();place('rack',0,0,1.6,.7);rack(1.5,.58,(.30,.76),.92)
 for i in range(4):jar(-.53+i*.355,0,.33,.145,.34,POTS[i],.50);jar(-.53+i*.355,.02,.79,.14,rr(.34,.40),['4f7f7a','b85f39','c46b42','8a5a44'][i],.45,2)
def water_jars():
 axis();place('jars',0,0,1.6,.6)
 for y in(-.14,.14):box(0,y,.36,1.56,.27,.055,pick(OAKB))
 for x in(-.68,.68):
  for y in(-.20,.20):turned(FLAT(x,y,0),[(.045,0),(.05,.05),(.035,.12),(.045,.34)],wood,10)
 for i in range(3):x=-.50+i*.5;jar(x,0,.39,.215,.72,['b85f39','a9553a','c46b42'][i],.45,2);turned(FLAT(x,0,.39+.70),[(.12,0),(.13,.02),(.05,.045),(.03,.06),(.035,.09),(0,.10)],'8a552a',14)
 jar(.92,.08,0,.20,.50,'b06a44',.62)
def rowboat_up():
 """upturned rowboat on trestles, clinker planks, keel on top"""
 axis();L,W=3.4,1.2;place('boat',0,0,L,1.3)
 for x in(-.9,.9):
  for k in(-1,1):bar([(x-.12,k*.50,0),(x,k*.38,.72)],.08,.08,wood);bar([(x+.12,k*.50,0),(x,k*.38,.72)],.08,.08,wood)
  bar([(x,-.58,.74),(x,.58,.74)],.11,.10,wood)
 hw=lambda t:W/2*sin(pi*(.06+.88*t))**.62;P_=lambda t,k,s:(-L/2+L*t,s*hw(t)*(1-k)**.60*(1 if k<1 else 0),.80+.44*(k**.82)-.10*(2*t-1)**2*(1-k)*0)
 S=6;N=22;cs=['7a4e30','e6e0cc','8a5a36','7d5230','8a5a36','6a4228']
 for s in(-1,1):
  for j in range(S):
   for i in range(N):
    a,b=i/N,(i+1)/N;k0,k1=j/S,min(1,(j+1)/S+.02);q=[P_(a,k0,s),P_(b,k0,s),P_(b,k1,s),P_(a,k1,s)];o=.028;q[0]=(q[0][0],q[0][1]+s*o,q[0][2]);q[1]=(q[1][0],q[1][1]+s*o,q[1][2])
    face(cs[j],*(q if s<0 else q[::-1]));face('5a3a22',*[(x,y-s*.03,z-.03) for x,y,z in (q[::-1] if s<0 else q)])
  bar([P_(t,0,s) for t in np.linspace(0,1,20)],.07,.07,'5a3a22')
 bar([(-L/2+L*t,0,1.255-.07*(2*t-1)**4) for t in np.linspace(.02,.98,14)],.08,.10,'5a3a22')
 for t in(0,1):bar([(-L/2+L*t,0,z) for z in(.74,1.0,1.22)],.11,.08,'5a3a22',(1,0,0))
 for k in(-1,1):bar([(-1.1,.74+.0*k+.05*(k>0),.05),(1.0,.70+.07*(k>0),.05)],.045,.045,oak);box(1.05*k*-1-.0,.74+.05*(k>0),.05,.34,.13,.03,oak)
def fish_crates():
 axis();place('crate',0,0,1.35,.7)
 for i,(x,y,z,w) in enumerate(((-.35,0,0,.66),(.35,0,0,.66),(0,.03,.50,.66))):
  for e in(-1,1):
   for j in range(3):box(x,y+e*.32,z+.09+.155*j,w,.04,.135,pick(OAKB));box(x+e*(w/2-.02),y,z+.09+.155*j,.04,.62,.135,pick(OAKB))
   for g in(-1,1):box(x+e*(w/2-.05),y+g*.31,z+.24,.07,.08,.48,wood)
  if i<2:box(x,y,z+.40,.58,.58,.05,'dfe8ec')
  heap(x,y,z+.40,.30,.09,'e6eef2')
  for j in range(8 if i==2 else 5):a=rr(-.35,.35)+(pi if j%2 else 0);fish(x-cos(a)*.24+rr(-.05,.05),y-.20+.055*j if i==2 else y-.27+.05*j,z+.50+.03*(j%3),.46,a)
def drying(hw,h):
 """two leaning trestles and a pole"""
 for s in(-1,1):
  for k in(-1,1):bar([(s*(hw+.0),k*.50,0),(s*(hw-.04),0,h)],.085,.085,pick(OAKB));turned(FLAT(s*hw,k*.50,0),[(.07,0),(.06,.06),(0,.07)],wood,8)
  bar([(s*hw,-.30,.56),(s*hw,.30,.56)],.07,.06,wood);[hoop(lambda u,v,q:(s*(hw-.04)+q,u,h-.03+v),.075,e,.016,ROPE,12) for e in(-.05,0,.05)]
 bar([(-hw-.12,0,h),(0,0,h-.03),(hw+.12,0,h)],.085,.085,wood)
def fish_rack():
 axis();place('rack',0,0,2.8,.9);drying(1.24,1.60)
 for i in range(8):x=-.98+i*.28;bar([(x,0,1.60),(x,0,1.46)],.012,.012,ROPE);fish(x,0,.92+rr(-.03,.05),.50,rr(-.35,.35)+(pi if i%3==0 else 0),1)
def laundry_a():
 """linen, a shirt and towels pegged on a sagging line; a basket below"""
 axis();place('post',-1.5,0,.2);place('post',1.5,0,.2)
 for s in(-1,1):tpost(s*1.5,0,1.86,.055,wood);bar([(s*1.5,0,1.30),(s*1.30,0,1.80)],.04,.04,oak)
 zl=lambda x:1.80-.09*(1-(x/1.5)**2);sag((-1.5,0,1.80),(1.5,0,1.80),.09)
 def hang(x,w,h,c,st_=None):
  sheet(x,0,zl(x)+.01,w,h,c,.045,st_);[peg(x+e*(w/2-.05),0,zl(x)) for e in(-1,1)]
 hang(-1.02,.52,.74,LINEN[0]);hang(.62,.34,.80,LINEN[1],lambda u,v:'b8453a' if .78<v<.90 or .10<v<.14 else LINEN[1]);hang(1.05,.32,.62,'c8574a')
 x=-.18;z=zl(x);sheet(x,0,z,.42,.66,'3f5f96',.03,lambda u,v:'e8d9b0' if v>.92 else '3f5f96',fold=3)   # the shirt
 for s in(-1,1):sheet(x+s*.27,0,z-.02,.20,.30,'3f5f96',.02,lambda u,v:'e8d9b0' if v>.86 else '3f5f96',fold=2);peg(x+s*.17,0,z)
 basket(-.75,-.72,0,.30,[LINEN[0]]);sheetpile(-.75,-.72,.24,.22)
def sheetpile(x,y,z,r):
 p=rr(0,6);turned(FLAT(x,y,z),smooth([(r,0),(r*1.02,.06),(r*.7,.13),(r*.3,.15),(0,.14)],2),LINEN[0],24,lambda a,h:1+.09*sin(4*a+p)+.05*sin(9*a+h*20));turned(FLAT(x+.05,y-.03,z+.10),smooth([(r*.6,0),(r*.62,.04),(r*.3,.09),(0,.08)],2),'7fa6c2',20,lambda a,h:1+.10*sin(3*a+p))
def laundry_b():
 """Willowshore: two lines of clean sheets (the game waves them)"""
 axis();place('post',-1.9,0,.2);place('post',1.9,0,.2)
 for x in(-1.9,1.9):tpost(x,0,2.24,.07,wood);bar([(x-.0,-.26,2.20),(x,.26,2.20)],.07,.07,wood)
 for k in(-1,1):sag((-1.9,k*.2,2.24),(1.9,k*.2,2.24),.03,ROPE,.018)
 for i,(x,w,h) in enumerate([(-1.25,.9,1.2),(-.15,1.0,1.35),(.95,.85,1.05)]):y=-.2 if i%2 else .2;sheet(x,y,2.22,w,h,LINEN[i],.05,(lambda u,v:'7fa6c2' if v>.90 else LINEN[1]) if i==1 else None,True);[peg(q,y,2.23) for q in(x-w/2+.06,x+w/2-.06)]
def cloth_rack():
 """Brookmere: dyed lengths drying on two trestles"""
 axis();place('rack',0,0,2.5,.7);H=1.72
 for s in(-1,1):
  for k in(-1,1):bar([(s*1.2,k*.32,0),(s*1.16,k*.03,H+.08)],.075,.075,wood)
  bar([(s*1.18,-.20,.62),(s*1.18,.20,.62)],.05,.06,oak)
 for z,y in((H,0),(1.15,-.14)):bar([(-1.25,y,z),(1.25,y,z)],.06,.06,oak)
 for i,c in enumerate(['b03a4a','4f7a3a','d9a83a','3f6296','8a4f86','c8702a']):
  x=-.92+i*.37;h=rr(.95,1.20);sheet(x,-.045,H+.03,.33,h,c,.035,lambda u,v,c=c:'efe2c4' if .88<v<.93 else c,fold=3);sheet(x,.035,H+.03,.33,h*.55,c,.02,fold=3);bar([(x-.16,0,H+.045),(x+.16,0,H+.045)],.09,.03,c)
def orn_statue():
 """robed figure with a star lamp on a moulded plinth"""
 axis();place('statue',0,0,1.3,1.3);M='d9cfba'
 for z,h,w in((0,.16,1.28),(.16,.10,1.12),(.62,.10,1.10),(.72,.06,1.2)):box(0,0,z+h/2,w,w,h,pick(STONE))
 box(0,0,.44,.98,.98,.38,STONE[1])
 for a in range(4):axis(0,0,a);box(0,-.50,.44,.62,.03,.24,STONE[2]);axis()
 f=lambda a,h:1+(.055*sin(9*a+h*2)+.03*sin(5*a))*max(0,1-(h-.78)/.95);turned(FLAT(0,0,0),smooth([(.44,.78),(.42,.90),(.33,1.30),(.25,1.66),(.22,1.80),(.27,2.02),(.29,2.14),(.20,2.26),(.09,2.32),(.085,2.38)],3),M,30,f)
 turned(FLAT(0,-.01,2.36),smooth([(.06,0),(.12,.06),(.145,.17),(.13,.28),(.07,.35),(0,.37)],2),M,20)
 turned(FLAT(0,.02,2.24),smooth([(.24,0),(.20,.10),(.17,.26),(.175,.38),(.12,.50),(0,.55)],2),'cbbfa8',22,lambda a,h:1 if sin(a)>-.35 else .62)   # the hood, open in front
 for s in(-1,1):
  bar([(s*.27,0,2.12),(s*.33,-.10,1.88),(s*.17,-.28,1.76),(0,-.34,1.80)],.15,.14,M);turned(lambda u,v,h:(s*.30+u-s*.10*h,-.16+v,1.98-h),[(.07,0),(.11,.22),(.13,.42),(0,.40)],M,14)
 turned(FLAT(0,-.36,1.82),smooth([(0,0),(.08,.02),(.11,.09),(.08,.17),(.03,.21),(0,.23)],2),brass,16)
 for i in range(8):a=i*tau/8;bar([(.10*cos(a),-.36,1.92+.10*sin(a)),(.17*cos(a),-.36,1.92+.17*sin(a))],.02,.02,brass,(0,-1,0))
def milestone():
 axis();place('stone',0,0,.75,.42);G_=['9a9486','a8a294','8d8779']
 S=lambda h:(.37 if h<.98 else .37*sqrt(max(0,1-((h-.98)/.50)**2)))*(1-.05*h)
 T=lambda u,v,h:(u,v*.55+(.02*sin(u*9)),h);hs=[0,.06,.35,.70,.98,1.15,1.28,1.38,1.45,1.478]
 sq=lambda a,h:1/max(abs(cos(a)),abs(sin(a)))**.62*(1+.015*sin(5*a+h*7)+.012*sin(11*a+h*13));turned(T,[(S(h)*.93,h) for h in hs]+[(0,1.48)],G_[1],44,sq)
 for i in range(8):a=i*tau/8;L=.20 if i%2==0 else .11;bar([(0,-.225,.98),(L*cos(a),-.222,.98+L*sin(a))],.045 if i%2==0 else .03,.03,'5f5a4e',(0,-1,0))
 turned(FRONT(0,-.205,.98),[(.235,0),(.235,.025),(.21,.025),(.21,0)],'6e685a',28)
 for i in range(3):bar([(-.16+.02*i,-.218,.55-.10*i),(.16-.02*i,-.218,.55-.10*i)],.025,.02,'6e685a',(0,-1,0))
 for i in range(20):a=rr(0,tau);gem(.36*cos(a),.21*sin(a),rr(0,.07),rr(.04,.08),pick(MOSS))
 for x,h in((-.2,1.40),(-.28,1.30),(-.10,1.46),(.30,.40),(.31,.52)):gem(x,rr(-.1,.1),h,rr(.05,.08),pick(MOSS))
 for i in range(9):a=rr(0,tau);leaf((.36*cos(a),.24*sin(a),0),a,rr(.16,.28),.03,pick(MOSS),1.4)
def obelisk():
 """Lakenhold: marble needle with a gold cap, reeded edges, a royal plaque"""
 axis();place('wall',0,0,1.4,1.4);M=['e6e0d2','d8d0c0','efe9dc']
 for z,h,w in((0,.22,1.38),(.22,.16,1.22),(.38,.14,1.06),(.52,.10,1.12),(.62,.18,.96)):box(0,0,z+h/2,w,w,h,pick(M))
 ap.TYP.update({c:2 for c in M})
 hs=np.linspace(.80,4.55,9);w=lambda h:.36-.135*(h-.8)/3.75
 for i,(a,b) in enumerate(zip(hs,hs[1:])):
  q=lambda h,k:[(x*w(h)*k,y*w(h)*k,h) for x,y in((-1,-1),(1,-1),(1,1),(-1,1))];ap.solid(q(a+.008,1),q(b-.008,1),M[i%3]);ap.solid(q(b-.012,.97),q(b+.012,.97),'b8ae9a')
 for x in(-1,1):
  for y in(-1,1):bar([(x*w(.8),y*w(.8),.82),(x*w(4.5),y*w(4.5),4.52)],.055,.055,M[0])
 box(0,0,4.60,.56,.56,.08,brass);ap.solid([(-.23,-.23,4.64),(.23,-.23,4.64),(.23,.23,4.64),(-.23,.23,4.64)],[(-.02,-.02,5.06),(.02,-.02,5.06),(.02,.02,5.06),(-.02,.02,5.06)],brass)
 y=-.375;box(0,y,1.80,.50,.05,.74,brass);box(0,y-.03,1.80,.43,.03,.67,'2f4f86');turned(FRONT(0,y-.04,1.85),[(.085,0),(.08,.03),(0,.045)],brass,18)
 for i in range(12):a=i*tau/12;bar([(.10*cos(a),y-.05,1.85+.10*sin(a)),(.165*cos(a),y-.05,1.85+.165*sin(a))],.022,.02,brass,(0,-1,0))
def lying_casks():
 axis();place('barrel',0,0,2.1,1.1)
 for k in(-1,1):
  bar([(-1.0,k*.32,.10),(1.0,k*.32,.10)],.12,.18,wood)
  for x in(-.33,.33,-.98,.98):ap.solid([(x-.09,k*.32-.06,.19),(x+.09,k*.32-.06,.19),(x+.09,k*.32+.06,.19),(x-.09,k*.32+.06,.19)],[(x-.02,k*.32-.06,.32),(x+.02,k*.32-.06,.32),(x+.02,k*.32+.06,.32),(x-.02,k*.32+.06,.32)],oak)
 for i in range(3):cask(-.66+i*.66,0,.50,.98,.325)
 cask(-.33,0,1.06,.98,.32);cask(.33,0,1.06,.98,.32)
 for x,z in((-.66,.5),(0,.5),(.66,.5),(-.33,1.06),(.33,1.06)):turned(FRONT(x,-.46,z-.13),[(.035,0),(.03,.05),(0,.06)],'c79a5a',10)
def cradle():
 axis();place('barrel',0,0,1.0)
 for x in(-.62,.62):
  bar([(x,-.84,.10),(x,.84,.10)],.13,.18,wood)
  for y in(-.84,0,.84):bar([(x,y,.10),(x,y*.93,.36)],.12,.12,oak)
 for i,y in enumerate((-.42,.42)):cask(0,y,.60,1.58,.375,OAKB[i],'x')
 y=-.42;turned(lambda u,v,h:(-.78-h,y+u,.44+v),[(.035,0),(.035,.10),(.02,.12),(0,.12)],brass,10);bar([(-.86,y,.46),(-.86,y,.54)],.06,.02,brass,(1,0,0));bar([(-.86,y,.44),(-.86,y,.36)],.03,.03,brass)
 turned(FLAT(-1.28,-.42,0),[(.16,0),(.18,.03),(.13,.10),(.12,.24),(.19,.28),(.20,.32),(0,.33)],oak,16);turned(FLAT(-1.28,-.42,.32),[(.04,0),(.06,.02),(.065,.12),(.055,.12),(.05,.04),(0,.03)],'c9b48a',14)
def buoys():
 """Nirasa: a painted post hung with striped floats, a brass bell and a coil of mooring chain"""
 axis();place('post',0,0,.3,.3);turned(FLAT(0,0,0),[(.20,0),(.20,.12),(.13,.20),(.11,.9),(.13,.96),(.13,1.04),(.105,1.10),(.10,2.86),(.14,2.92),(.14,3.0)],lambda i,j:'e8e2d0' if j in(4,5,8) else '2f6a6e',18);turned(FLAT(0,0,3.0),smooth([(.06,0),(.12,.08),(.13,.15),(.08,.24),(0,.27)],2),brass,16)
 bar([(0,0,2.62),(0,-.45,2.68),(0,-.86,2.62)],.08,.09,wood);bar([(0,-.08,2.25),(0,-.30,2.40),(0,-.40,2.62)],.05,.05,wood)
 for y,z,r,c in((-.26,1.66,.15,'c94a3a'),(-.48,1.36,.17,'2f6a6e'),(-.66,1.86,.14,'d9a13a')):
  bar([(0,y,2.62),(0,y,z+.36)],.018,.018,ROPE);turned(FLAT(0,y,z),smooth([(0,0),(.5*r,.02),(r,.12),(r*.98,.24),(.45*r,.36),(.18*r,.40),(0,.41)],2),lambda i,j,c=c:'f2efe6' if j in(5,6) else c,18)
 turned(FLAT(0,-.80,2.30),[(0,.02),(.13,0),(.125,.03),(.09,.12),(.075,.22),(.03,.27),(0,.28)],brass,16);gem(0,-.80,2.29,.035,iron);bar([(0,-.80,2.56),(0,-.80,2.62)],.02,.02,iron)
 for k in range(5):
  for i in range(16):a=i*tau/16+k*.2;r=.27-.03*k;b=a+tau/16*.95;bar([(.35+r*cos(a),.25+r*sin(a),.04+k*.06+.015*(i%2)),(.35+r*cos(b),.25+r*sin(b),.04+k*.06+.015*(i%2))],.05 if i%2 else .03,.03 if i%2 else .05,'6a6a70')
def wood_sled(L,W,z):
 for k in(-1,1):
  bar([(-L/2,k*W*.42,.07),(L*.36,k*W*.42,.05),(L*.46,k*W*.42,.10),(L*.54,k*W*.42,.26),(L*.55,k*W*.42,.42),(L*.50,k*W*.42,.50)],.075,.09,OAKB[2],(0,1,0))
  for x in(-.38,0,.34):bar([(x*L,k*W*.42,.10),(x*L,k*W*.40,z)],.075,.075,wood)
 for x in(-.38,0,.34):bar([(x*L,-W*.45,z-.03),(x*L,W*.45,z-.03)],.08,.07,wood)
 for j in range(5):box(0,-W/2+(j+.5)*W/5,z+.03,L*.92,W/5-.015,.045,pick(OAKB))
def fur(x,y,z,w,d,c,h=.12,a=0):
 """a folded pelt: soft edges and tufts"""
 p=rr(0,6);ca,sa=cos(a),sin(a);T=lambda u,v,q:(x+ca*u*w/2-sa*v*d/2,y+sa*u*w/2+ca*v*d/2,z+q);f=lambda t,q:(1+.05*sin(5*t+p)+.03*sin(9*t))/max(abs(cos(t)),abs(sin(t)))**.55
 turned(T,smooth([(.80,0),(.94,.25*h),(.95,.6*h),(.80,.95*h),(.4,1.05*h),(0,1.02*h)],2),c,28,f);k=['%02x%02x%02x'%tuple(max(0,min(255,int(int(c[i:i+2],16)*m))) for i in(0,2,4)) for m in(.93,1.07)]
 for i in range(int(60*w*d)):t=rr(0,tau);q=rr(.1,.70);e=T(q*cos(t),q*sin(t),h);g=t+rr(-.5,.5);turned(lambda u,v,k_:(e[0]+u*cos(g)*2.1-v*sin(g),e[1]+u*sin(g)*2.1+v*cos(g),e[2]+k_),[(.034,-.02),(.026,.012),(0,.020)],pick(k),8)
def lash(x,W,z0,z1):h=z1-z0;bar([(x,-W/2,z0),(x,-W*.485,z0+h*.45),(x,-W*.37,z1-.035),(x,-W/4,z1),(x,W/4,z1),(x,W*.37,z1-.035),(x,W*.485,z0+h*.45),(x,W/2,z0)],.030,.022,ROPE,(1,0,0))
def fur_sledge():
 axis();place('sledge',0,0,2.4,1.1);wood_sled(2.2,.98,.44)
 for i,c in enumerate(('6e5038','8a6a48','5a4632')):
  for j in range(2):fur(-.60+i*.58,0,.48+.13*j,.56,.80,c if j==0 else ['8a6a48','a08060','6e5038'][i],.14,rr(-.08,.08))
 for x in(-.60,.56):lash(x,.88,.46,.79)
def fur_sled():
 axis();place('sled',0,0,2.2,1.1);wood_sled(2.0,1.0,.38)
 for i,c in enumerate(('8a6a48','e8e0d0','6e5038','a08060')):fur(-.55+i*.16,0,.42+.095*i,.72,.82,c,.12,rr(-.12,.12))
 crate(.62,.0,.41,.42);lash(-.35,.92,.40,.80)
def supply():
 """Northgate: crates and medicine chests lashed under a canvas"""
 axis();place('sled',0,0,2.3,1.2);wood_sled(2.1,1.1,.40)
 crate(-.52,0,.44,.62);crate(.22,-.24,.44,.50,0);crate(.22,.28,.44,.44,0)
 c=lambda u,v:'7a6a4a' if int(u*9)%4 else '6e5e40';hz=lambda x,y:1.09-.16*max(0,min(1,(x+.20)/.12))-.10*max(0,min(1,(x-.42)/.12))
 f=lambda u,v:(-.94+1.50*u,-.56+1.12*v,(hz(-.94+1.5*u,0)+.05+.02*sin(u*17+v*5))-(.50*max(0,abs(2*v-1)-.74)/.26)-.22*max(0,(.10-u)/.10)-.2*max(0,(u-.90)/.10));cloth(f,30,20,c,.025)
 for x in(-.70,-.30,.10,.40):lash(x,1.16,.45,hz(x,0)+.06)
 box(.76,.0,.60,.36,.46,.28,'8a2a2a');box(.76,0,.75,.38,.48,.03,'6e2020');box(.76,-.235,.62,.05,.02,.16,'f0e8d8');box(.76,-.235,.62,.16,.02,.05,'f0e8d8');box(.76,0,.77,.05,.20,.02,'f0e8d8');box(.76,0,.77,.20,.05,.02,'f0e8d8')
 sag((1.05,-.40,.40),(1.72,0,.30),.06);sag((1.05,.40,.40),(1.72,0,.30),.06);bar([(1.72,-.16,.30),(1.72,.16,.30)],.05,.05,oak)
def fur_frame():
 axis();place('rack',0,0,1.9,.4);F='6a5038'
 for x in(-.82,.82):bar([(x+.02,0,0),(x,0,1.0),(x-.02,0,2.0)],.095,.095,F)
 for z in(1.86,.24):bar([(-.95,0,z),(0,.0,z+.02),(.95,0,z)],.09,.09,F);[hoop(lambda u,v,h,k=k,z=z:(k*.82+u,h,z+v),.075,e,.016,ROPE,12) for k in(-1,1) for e in(-.05,.05)]
 out=[(-.10,1.72),(.10,1.72),(.17,1.58),(.36,1.60),(.60,1.68),(.68,1.58),(.57,1.36),(.53,1.05),(.57,.78),(.68,.56),(.60,.44),(.34,.52),(.10,.50),(.05,.34),(-.05,.34),(-.10,.50),(-.34,.52),(-.60,.44),(-.68,.56),(-.57,.78),(-.53,1.05),(-.57,1.36),(-.68,1.58),(-.60,1.68),(-.36,1.60),(-.17,1.58)]   # a whole pelt: head, four legs, tail
 for s,k in((.0,1),(-.06,.86)):
  P_=[(u*k,s-.02,1.05+(v-1.05)*k) for u,v in out];n=len(P_)
  for i in range(n):a,b=P_[i-1],P_[i];face('8a6a48' if s==0 else 'a5835c',(0,s-.05,1.05),b,a);face('d9c4a0',(0,.02,1.05),(a[0],.02,a[2]),(b[0],.02,b[2])) if s==0 else None;face('6e5038',a,b,(b[0],.02,b[2]),(a[0],.02,a[2])) if s==0 else None
 for i in range(130):
  u,v=rr(-.55,.55),rr(.45,1.62)
  if abs(u)<.42 and .6<v<1.5:turned(lambda a,b,q:(u+a*.6,-.075-.05*(1-abs(u)/.5)-q,v+b*1.9),[(.034,-.02),(.024,.012),(0,.018)],pick(['9a7852','a88a62','a5835c']),8)
 for u,v in out[::1]:
  if abs(u)>.5 or v>1.65 or v<.4:e=(.80 if u>.3 else -.80 if u<-.3 else u,0,v if abs(u)>.3 else (1.84 if v>1 else .26));bar([(u,-.01,v),e],.014,.014,ROPE,(0,-1,0))
def pelt_rack():
 """Thornwatch: pelts over a pole rack, antlers on top"""
 axis();place('rack',0,0,2.2,.6);F='4e3422'
 for s in(-1,1):
  for k in(-1,1):bar([(s*1.02,k*.30,0),(s*.98,0,1.80)],.085,.085,F)
 for z in(1.76,):bar([(-1.1,0,z),(1.1,0,z)],.09,.09,F)
 for i,(c,h) in enumerate((('8a6a48',1.10),('6e5038',.95),('b08a5c',1.05),('5a4632',.90))):
  x=-.72+i*.48;w=.42
  for s in(-1,1):
   p=rr(0,6);f=lambda u,v:(x+(u-.5)*w*(1-.35*v+.30*max(0,v-.75)*2)+.02*sin(v*9+p),s*(.055+.03*v+.02*sin(u*6+p)),1.80-h*v*(1 if s<0 else .8)+.03*sin(u*pi));n0=8
   for a in range(8):
    for b in range(8):q=[f(a/8,(b+1)/8),f((a+1)/8,(b+1)/8),f((a+1)/8,b/8),f(a/8,b/8)];face(c,*(q if s<0 else q[::-1]));face('d9c4a0',*[(X,Y-s*.02,Z) for X,Y,Z in(q[::-1] if s<0 else q)])
  bar([(x-w*.48,0,1.815),(x+w*.48,0,1.815)],.13,.05,c)
 for s in(-1,1):
  bar([(s*.05,0,1.82),(s*.20,0,1.92),(s*.34,0,2.04)],.035,.035,'d8c8a4');bar([(s*.20,0,1.92),(s*.18,-.03,2.05)],.028,.028,'d8c8a4');bar([(s*.28,0,1.98),(s*.40,-.02,2.0)],.026,.026,'d8c8a4')
def ingots():
 axis();place('crate',.35,0,1.45,.8)
 def ing(x,y,z,c,g=0):
  a,b=.115,.05;q=lambda k,zz:[(x+(u*cos(g)-v*sin(g))*k,y+(u*sin(g)+v*cos(g))*k,zz) for u,v in((-a,-b),(a,-b),(a,b),(-a,b))];ap.solid(q(1,z),q(.80,z+.065),c)
 return ing
def ingot_box(x,y,s,c,layers=2):
 tray(x,y,0,s,s*.92,.50)
 for e in(-1,1):
  for g in(-1,1):box(x+e*(s/2-.03),y+g*(s*.46-.03),.26,.08,.08,.54,wood)
 box(x,y,.42,s-.08,s*.92-.08,.05,oak)
 ing=ingots()
 for l in range(layers):
  for i in range(2):
   for j in range(4):
    if l==1 and (i+j)%4==3:continue
    k=(x-.13+.26*i,y-.20+.135*j,.445+.068*l);ing(*k,c if (i+j)%5 else 'c9ccd2')
def ingots_a():axis();place('crate',.35,0,1.45,.8);ap.site['blocks'].pop();ingot_box(0,0,.76,'9aa0a8');ingot_box(.76,.05,.70,'b8743c')
def awning(x0,x1,y0,y1,z0,z1,cols,posts=True,H=None):
 """striped sail with a belly, a scalloped edge and turned poles (y0 front and low)"""
 for x in(x0+.08,x1-.08):
  for y,h in((y0+.08,z0),(y1-.08,z1)):tpost(x,y,h,.055,wood)
 bar([(x0,y0+.08,z0),(x1,y0+.08,z0)],.06,.06,wood);bar([(x0,y1-.08,z1),(x1,y1-.08,z1)],.06,.06,wood);W=x1-x0;n=9
 zz=lambda u,v:z0+.05+(z1-z0)*v-.10*sin(pi*v)*(.7+.3*cos(u*n*2*pi))+.015*sin(u*40);col=lambda u,v:cols[int(u*n)%2]
 cloth(lambda u,v:(x0-.03+(W+.06)*u,y0-.05+(y1-y0+.10)*v,zz(u,v)),36,10,col,.022)
 for y,v,s in((y0-.05,0,-1),(y1+.05,1,1)):
  for i in range(n*4):
   u0,u1=i/n/4,(i+1)/n/4;h=lambda u:.12+.10*abs(sin(u*n*pi));q=[(x0-.03+(W+.06)*u,y+s*.012*k,zz(u,v)-(h(u) if k else 0)) for u,k in((u0,1),(u1,1),(u1,0),(u0,0))];c=col((u0+u1)/2,0);face(c,*(q if s<0 else q[::-1]));face(c,*[(a,b-s*.012,d) for a,b,d in(q[::-1] if s<0 else q)])
def counter(x0,x1,y0,y1,h,cloth_=None):
 """a counter of boards; cloth_ = colour of a runner over the front"""
 W,D=x1-x0,y1-y0;cx,cy=(x0+x1)/2,(y0+y1)/2;n=round(W/.21)
 for i in range(n):box(x0+(i+.5)*W/n,y0+.03,h/2,W/n-.012,.05,h-.06,pick(OAKB))
 for e in(x0+.03,x1-.03):[box(e,y0+(j+.5)*D/4,h/2,.05,D/4-.012,h-.06,pick(OAKB)) for j in range(4)]
 for j in range(4):box(cx,y0-.04+(j+.5)*(D+.06)/4,h-.01,W+.10,(D+.06)/4-.012,.05,pick(OAKB))
 for z in(.14,h-.12):box(cx,y0-.005,z,W+.02,.05,.08,wood)
 if cloth_:sheet(cx,y0-.06,h+.02,W*.36,h*.62,cloth_,.02,lambda u,v:'e8c46a' if v>.88 or v<.06 else cloth_,fold=4);box(cx,y0+.05,h+.02,W*.36,.24,.012,cloth_)
def bolts(x,y,z,n,L,cols,r=.065,ax='y'):
 for i in range(n):
  for l in range(2):
   if l and i==n-1:continue
   T=lambda u,v,h:(x+(i+.5*l)*2.05*r-u,y+h,z+r+l*1.72*r+v);turned(T,[(0,-L/2-.02),(.02,-L/2-.02),(.02,-L/2),(r,-L/2),(r,L/2),(.02,L/2),(.02,L/2+.02),(0,L/2+.02)],lambda i_,j,c=cols[(i*2+l)%len(cols)]:'caa06a' if j<3 or j>3 else c,14);bar([(x+(i+.5*l)*2.05*r+r*1.0,y-L/2+.004,z+r+l*1.72*r),(x+(i+.5*l)*2.05*r+r*.9,y+L/2,z+r*.7+l*1.72*r)],.02,.015,cols[(i*2+l)%len(cols)],(1,0,0))
DYES=['b03a4a','3f6296','d9a83a','4f7a3a','8a4f86','c8702a','2f6a6e']
def stall_cloth():
 axis();place('stall',0,0,2.6,1.7);awning(-1.32,1.32,-1.0,.95,2.24,2.74,('c8402e','f3e2bc'));counter(-1.15,1.15,-.62,.38,.86,'8a4f86');bolts(-1.02,-.10,.88,8,.70,DYES)
 for i,(x,c) in enumerate(((.62,'3f6296'),(1.0,'8a4f86'),(-1.0,'d9a83a'))):sheet(x,.86,2.40,.34,1.0,c,.03,fold=3)
def cheese(x,y,z,r,h):turned(FLAT(x,y,z),[(0,0),(r*.94,0),(r,.02),(r,h-.02),(r*.94,h),(0,h)],'e2b23c',20);turned(FLAT(x,y,z+h),[(r*.4,.0),(r*.36,.006),(0,.006)],'c8902a',14)
def loaf(x,y,z,L,c='b8783a'):turned(lambda u,v,h:(x+h,y+u,z+.055+max(v,-.05)),smooth([(0,-L/2),(.055,-L*.40),(.07,0),(.055,L*.40),(0,L/2)],2),c,12);[bar([(x+q,y-.04,z+.115),(x+q+.03,y+.04,z+.115)],.014,.012,'e8c890') for q in(-L*.22,0,L*.22)]
def stall_goods():
 axis();place('stall',0,0,2.6,1.7);awning(-1.26,1.26,-1.0,.90,2.24,2.74,('c8402e','f3e2bc'));counter(-1.10,1.10,-.62,.38,.86,'c8402e')
 for i in range(5):cheese(-.86+i*.42,.12,.88,.16,.12);cheese(-.66+i*.42,.14,1.0,.13,.10) if i<4 else None
 for i in range(6):loaf(-.90+i*.36,-.24,.88,.28);loaf(-.82+i*.36,-.38,.88,.24,'a5682e')
 for x in(.75,1.0):turned(FLAT(x,.70,2.0),smooth([(0,0),(.06,.03),(.085,.14),(.05,.30),(.015,.36),(0,.37)],2),'a5522e',12);bar([(x,.72,2.36),(x,.78,2.62)],.014,.014,ROPE)
def stall_fruit(cols,goods,bask):
 awning(-1.32,1.32,-1.0,.95,2.24,2.74,cols);counter(-1.15,1.15,-.55,.40,.80)
 for i,g in enumerate(goods):x=-.84+i*.56;tray(x,-.10,.82,.52,.72,.14);fruits(x,-.10,.86,.44,.62,g)
 lamp(-1.36,-1.08,2.0)
 if bask:basket(1.38,-.45,.0,.30,bask)
AP,PR,OR,GR=['c23a2c','b8322a','d6542f'],['a8b83a','c8c04a'],['e08a30','d8782a'],['7a9a3a','8fae44']
def stall_red():axis();place('stall',0,0,2.6,1.7);stall_fruit(('c8402e','f3e2bc'),(AP,OR,GR,AP),AP);sack(1.35,-1.0,.20)
def stall_blue():
 axis();place('stall',0,0,2.6,1.7);awning(-1.32,1.32,-1.0,.95,2.24,2.74,('3f6296','f3e2bc'));counter(-1.15,1.15,-.55,.40,.80,'efe2c4');bolts(-1.0,-.06,.82,7,.66,DYES[::-1]);lamp(-1.36,-1.08,2.0)
 for x,y,s in((1.42,.10,1),(1.48,.50,.8),(1.36,-.25,.7)):jar(x,y,0,.17*s,.52*s,pick(POTS),.45,2)
 sack(1.35,-1.0,.20)
def cabbage(x,y,z,r):
 sphere(x,y,z+r*.8,r*.8,'9ab85a')
 for i in range(11):a=i*2.4;leaf((x+r*.35*cos(a),y+r*.35*sin(a),z+.03),a,r*1.0,r*.42,pick(['7a9a3a','8fae44','6b8a34']),1.1)
def veg_stand():
 axis();place('stall',0,0,2.6,1.6);awning(-1.26,1.26,-.94,.88,2.24,2.74,('4f82ae','f3e2bc'));counter(-1.1,1.1,-.55,.40,.80,'4f82ae')
 for i in range(4):tray(-.82+i*.55,-.08,.82,.51,.74,.13)
 for i in range(6):cabbage(-.94+.23*(i%2),-.32+.24*(i//2),.86,.115)
 for i in range(16):y=-.36+.037*i;turned(lambda u,v,h:(-.42+h,y+u,.90+.02*(i%3)+v),[(0,0),(.034,.04),(.025,.18),(0,.34)],'d9702a',9);leaf((-.40,y,.91),pi+rr(-.3,.3),.12,.02,'6b8434',.5)
 for i in range(14):x,y=.10+.12*(i%4),-.34+.15*(i//4);turned(FLAT(x+.02,y,.88),smooth([(0,0),(.045,.02),(.055,.06),(.02,.10),(0,.12)],2),pick(['efe6da','c86a86']),10)
 fruits(.84,-.08,.86,.42,.62,AP);box(1.42,-.55,.55,.44,.05,.62,'2f3430');[box(1.42+e*.24,-.55,.55,.05,.07,.74,wood) for e in(-1,1)];[bar([(1.28,-.585,.72-.13*k),(1.52-.05*k,-.585,.72-.13*k)],.02,.012,'e8e2d0',(0,-1,0)) for k in range(3)]
def tent_trail():
 """olive ridge tent: sagging cloth between crossed poles, one flap rolled back"""
 axis();L,W,H=2.0,1.7,1.35;place('tent',0,0,W,L);C=['6b7434','76803c','616a2e']
 for y in(-L/2,L/2):[bar([(k*W/2,y,0),(0,y,H),(-k*.13,y,H+.18)],.06,.06,wood,(0,1,0)) for k in(-1,1)]
 bar([(0,-L/2-.14,H),(0,0,H-.03),(0,L/2+.14,H)],.06,.06,wood)
 for k in(-1,1):
  g=lambda u,v:(k*(.03+(W/2+.05)*v),-L/2+L*u,(H+.02)*(1-v)+.02-.09*sin(pi*v)*sin(pi*u)-.05*sin(pi*u)*(1-v)+.012*sin(u*22+v*4));n=16;m=8
  for i in range(n):
   for j in range(m):q=[g(i/n,j/m),g((i+1)/n,j/m),g((i+1)/n,(j+1)/m),g(i/n,(j+1)/m)];c=C[(i//4)%3];face(c,*(q[::-1] if k>0 else q));face(C[2],*[(x-k*.03,y,z-.02) for x,y,z in(q if k>0 else q[::-1])])
 q=[(-W/2,L/2-.02,.02),(W/2,L/2-.02,.02),(0,L/2-.02,H)];face(C[1],*q[::-1]);face(C[2],*[(x,y-.02,z) for x,y,z in q])
 q=[(-W/2,-L/2+.03,.02),(-.10,-L/2+.03,.02),(0,-L/2+.03,H)];face(C[1],*q);face(C[2],*[(x,y+.02,z) for x,y,z in q[::-1]])
 T=lambda u,v,h:(.06+.62*h/1.2+u,-L/2-.02+v,H*.97-1.12*h);turned(T,[(0,0),(.05,.02),(.085,.5),(.075,.95),(0,1.0)],C[2],12);[hoop(T,.075,h,.014,ROPE,12) for h in(.35,.7)]
 fur(-.1,.1,.0,1.0,1.4,'8a6a48',.09);[(bar([(k*W*.46,y,.22),(k*(W/2+.42),y*1.14,.03)],.015,.015,ROPE),bar([(k*(W/2+.42),y*1.14,.0),(k*(W/2+.47),y*1.15,.16)],.04,.04,wood)) for k in(-1,1) for y in(-L/2,L/2)]
def tent_army():
 """the muster tent: canvas over a ridge pole, scalloped eave, shield and pennant"""
 axis();W,L,H=2.8,3.0,2.55;place('tent',0,0,W,L);C=['e6dcc0','ddd2b2','efe6cc'];E=.62
 for y in(-L/2,L/2):tpost(0,y,H+.05,.07,wood)
 bar([(0,-L/2-.10,H),(0,0,H-.04),(0,L/2+.10,H)],.08,.08,wood)
 for k in(-1,1):
  g=lambda u,v:(k*(.03+(W/2)*v),-L/2+L*u,(H+.03)*(1-v)+E*v-.12*sin(pi*v)*(.6+.4*sin(pi*u))+.012*sin(u*30));n=24;m=9
  for i in range(n):
   for j in range(m):q=[g(i/n,j/m),g((i+1)/n,j/m),g((i+1)/n,(j+1)/m),g(i/n,(j+1)/m)];c=C[(i//4)%3];face(c,*(q[::-1] if k>0 else q));face(C[1],*[(x-k*.03,y,z-.02) for x,y,z in(q if k>0 else q[::-1])])
  for i in range(n):
   h=lambda u:.10+.08*abs(sin(u*8*pi));a,b=i/n,(i+1)/n;p0,p1=g(a,1),g(b,1);q=[p0,p1,(p1[0]+k*.02,p1[1],p1[2]-h(b)),(p0[0]+k*.02,p0[1],p0[2]-h(a))];c='b8322a' if (i//3)%2 else C[2];face(c,*(q[::-1] if k>0 else q));face(c,*[(x-k*.015,y,z) for x,y,z in(q if k>0 else q[::-1])])
  for y in np.linspace(-L/2,L/2,6):bar([(k*(W/2-.05),y,0),(k*(W/2-.03),y,E)],.05,.05,oak)
  g2=lambda u,v:(k*(W/2-.05+.03*sin(u*24)),-L/2+L*u,E*(1-v)+.02)
  for i in range(24):q=[g2(i/24,0),g2((i+1)/24,0),g2((i+1)/24,1),g2(i/24,1)];face(C[1],*(q[::-1] if k>0 else q));face(C[1],*[(x-k*.02,y,z) for x,y,z in(q if k>0 else q[::-1])])
  for y in(-L/2,0,L/2):bar([(k*W/2,y,E),(k*1.80,y*1.02,.03)],.015,.015,ROPE);bar([(k*1.79,y*1.02,0),(k*1.84,y*1.02,.18)],.045,.045,wood)
 q=[(-W/2,L/2-.02,.02),(W/2,L/2-.02,.02),(W/2,L/2-.02,E),(0,L/2-.02,H),(-W/2,L/2-.02,E)];face(C[0],*q[::-1]);face(C[1],*[(x,y-.02,z) for x,y,z in q])
 for k in(-1,1):   # front cloths drawn aside
  g=lambda u,v:(k*(.10+(W/2-.10)*u if v<.0 else (.34+.10*sin(v*3))*(1-u)*v*1.0*(1) + (W/2-.04)*u),-L/2-.02-.05*sin(u*16),0);n=10
  top=lambda u:H-(H-E)*u
  for i in range(n):
   for j in range(8):
    f=lambda i_,j_:(k*((W/2-.03)*(i_/n)+(.52*sin(min(1,j_/8*1.25)*pi/2))*(1-i_/n)),-L/2-.02-.045*sin(i_*1.9)*(j_/8),top(i_/n)*(1-j_/8)+.03);q=[f(i,j+1),f(i+1,j+1),f(i+1,j),f(i,j)];c=C[i//4];face(c,*(q if k>0 else q[::-1]));face(C[1],*[(x,y+.02,z) for x,y,z in(q[::-1] if k>0 else q)])
 tpost(.55,-1.86,2.0,.035,wood);bar([(.33,-1.86,1.92),(.77,-1.86,1.92)],.035,.035,wood);sheet(.55,-1.89,1.91,.38,.92,'b8322a',.02,lambda u,v:'e8c46a' if u<.10 or u>.90 or v>.94 else 'b8322a',fold=3);turned(FRONT(.55,-1.91,1.50),[(.09,0),(.08,.02),(0,.03)],'e8c46a',16)
 turned(lambda u,v,h:(-1.12+u,-L/2-.26-h+.22*v,.40+v),[(0,-.02),(.32,-.02),(.34,0),(.32,.03),(.10,.06),(.09,.10),(0,.13)],lambda i,j:brass if j in(1,2,4,5) else '2f4f86',26)
def money():
 """a money changer's table under a striped parasol"""
 axis();place('table',0,0,1.3,.8);c1,c2='c8402e','f3e2bc'
 for x in(-.56,.56):
  for y in(-.28,.28):turned(FLAT(x,y,0),[(.045,0),(.05,.05),(.034,.12),(.045,.40),(.034,.5),(.05,.74)],wood,10)
 box(0,0,.76,1.28,.78,.05,oak);B='2f4f86'
 per=[(-.66,-.41),(.66,-.41),(.66,.41),(-.66,.41)];n=0
 for e,(a,b) in enumerate(zip(per,per[1:]+per[:1])):
  L_=hypot(b[0]-a[0],b[1]-a[1]);m=int(L_*16);ux,uy=(b[0]-a[0])/L_,(b[1]-a[1])/L_;nx,ny=uy,-ux
  P_=lambda t,v:(a[0]+ux*L_*t+nx*(.012+.03*v*abs(sin(t*L_*13))),a[1]+uy*L_*t+ny*(.012+.03*v*abs(sin(t*L_*13))),.80-.52*v-.03*v*abs(sin(t*L_*9)))
  for i in range(m):
   for j in range(4):q=[P_(i/m,(j+1)/4),P_((i+1)/m,(j+1)/4),P_((i+1)/m,j/4),P_(i/m,j/4)];c='e8c46a' if j==3 else B;face(c,*q);face(c,*[(x-nx*.01,y-ny*.01,z) for x,y,z in q[::-1]])
 box(0,0,.80,1.32,.82,.02,B);ap.solid([(.22,.02,.81),(.52,.02,.81),(.52,.26,.81),(.22,.26,.81)],[(.22,.02,.98),(.52,.02,.98),(.52,.26,.98),(.22,.26,.98)],'4a2c1c');[bar([(x,0.01,.82),(x,.01,.99)],.03,.02,brass,(0,-1,0)) for x in(.27,.47)];gem(.37,.0,.90,.03,brass)
 for x,y,k in((-.45,-.20,5),(-.32,-.24,3),(-.20,-.18,7),(-.36,-.08,4),(-.08,-.24,2),(.05,-.20,4)):[turned(FLAT(x+rr(-.006,.006),y+rr(-.006,.006),.812+.020*i),[(0,0),(.042,0),(.045,.004),(.045,.014),(.042,.018),(0,.018)],pick(['eaa445','d9a83a','f0b84a']),14) for i in range(k)]
 box(-.30,.20,.83,.30,.22,.03,'8a4a2c',0,.0);box(-.30,.20,.85,.27,.19,.012,'f0e4c4')
 bar([(0,.55,0),(0,.55,2.62)],.065,.065,wood);cyl(0,.55,.10,.22,.20,STONE[1]);n=16;R_=1.18;rim=lambda t:.0
 P_=lambda i,r:(r*R_*cos(i*tau/48),.55+r*R_*sin(i*tau/48),2.62-.46*r**1.5-.045*r*abs(sin(i*tau/48*8))+.0)
 for i in range(48):
  c=c1 if (i//3)%2 else c2
  for a,b in((0,.25),(.25,.5),(.5,.75),(.75,1)):
   q=[P_(i,b),P_(i+1,b),P_(i+1,a),P_(i,a)] if a else [P_(i,b),P_(i+1,b),P_(0,0)];face(c,*q);face(c2,*[(x,y,z-.025) for x,y,z in q[::-1]])
  p,q=P_(i,1),P_(i+1,1);d=lambda j:.10+.06*abs(sin(j*tau/48*8));w=[(p[0],p[1],p[2]-d(i)),(q[0],q[1],q[2]-d(i+1)),q,p];face(c,*w);face(c,*[(x*.99,.55+(y-.55)*.99,z) for x,y,z in w[::-1]])
 for i in range(8):bar([(0,.55,2.30),P_(i*6,.55)[:2]+(P_(i*6,.55)[2]-.05,)],.02,.02,oak)
 turned(FLAT(0,.55,2.60),[(.05,0),(.06,.04),(.03,.08),(.04,.12),(0,.16)],brass,12)
def display_cart():
 """Lakenhold: blue and gold hand cart, a glazed case of bottles under a little curved roof"""
 axis();place('cart',0,0,1.7,1.0);B='2f4f86';G_='d9a83a'
 for k in(-1,1):spokes(.30,k*.46,.40,.40,.08,10)
 bar([(.30,-.52,.40),(.30,.52,.40)],.06,.06,IR);box(0,0,.72,1.56,.74,.10,B);box(0,0,.775,1.60,.78,.03,G_)
 for k in(-1,1):bar([(-.70,k*.28,.72),(-1.10,k*.28,.80),(-1.48,k*.26,.84)],.055,.055,wood);turned(FLAT(-.60,k*.28,0),[(.035,0),(.045,.05),(.03,.12),(.04,.68)],wood,10)
 bar([(-1.44,-.30,.84),(-1.44,.30,.84)],.05,.05,oak)
 for x in(-.72,.72):
  for y in(-.32,.32):turned(FLAT(x,y,.79),[(.04,0),(.026,.05),(.026,.60),(.04,.66)],G_,10)
 box(0,0,1.10,1.38,.58,.025,oak);box(0,.30,1.10,1.40,.025,.62,'41649a')
 for i in range(8):x=-.60+i*.17;c=pick(['8a4f86','4f7a3a','b03a4a','3f8a96','d9a13a']);h=rr(.16,.22);[turned(FLAT(x,y,z),smooth([(0,0),(.045,0),(.055,.05),(.05,.10),(.018,h*.8),(.018,h),(.026,h+.01),(0,h+.015)],2),pick(['8a4f86','4f7a3a','b03a4a','3f8a96','d9a13a']),12) for y,z in((-.14,.80),(-.12,1.12),(.10,1.12))]
 for x in(-.24,.24):bar([(x,-.33,.80),(x,-.33,1.44)],.028,.028,G_,(0,-1,0))
 bar([(-.72,-.33,1.12),(.72,-.33,1.12)],.028,.028,G_,(0,-1,0))
 for i in range(12):
  a,b=-1+i/6,-1+(i+1)/6;z=lambda t:1.46+.18*(1-t*t);Y_=lambda t:.42*t;c=B if i%2 else '3a5c96';q=[(-.84,Y_(a),z(a)),(.84,Y_(a),z(a)),(.84,Y_(b),z(b)),(-.84,Y_(b),z(b))];face(c,*q);face(c,*[(x,y,h-.04) for x,y,h in q[::-1]])
  for x in(-.84,.84):bar([(x,Y_(a),z(a)),(x,Y_(b),z(b))],.05,.05,G_)
 for y in(-.42,.42):bar([(-.86,y,1.46),(.86,y,1.46)],.05,.05,G_)
def cart_bed(z,L,W,r,cx=0,shaft=1.0,side=.26,flip=-1):
 for j in range(4):box(cx,-W/2+(j+.5)*W/4,z,L,W/4-.012,.06,pick(OAKB))
 for k in(-1,1):
  spokes(cx,k*(W/2+.09),r,r,.085,10);bar([(cx+flip*(L/2-.25),k*W*.36,z-.05),(cx+flip*(L/2+.35),k*W*.36,z-.02),(cx+flip*(L/2+shaft),k*W*.33,z+.06)],.065,.065,wood)
  if side:
   box(cx,k*(W/2-.02),z+.10+side/4,L,.045,side/2-.012,pick(OAKB));box(cx,k*(W/2-.02),z+.10+side*3/4,L,.045,side/2-.012,pick(OAKB));[bar([(cx+e*(L/2-.10),k*(W/2+.015),z-.05),(cx+e*(L/2-.10),k*(W/2+.03),z+.12+side)],.06,.045,wood) for e in(-1,0,1)]
 if side:box(cx-flip*(L/2-.02),0,z+.10+side/2,.045,W-.08,side,pick(OAKB))
 bar([(cx,-W/2-.12,r),(cx,W/2+.12,r)],.07,.07,IR);bar([(cx-flip*(L/2-.12),0,z-.03),(cx-flip*(L/2-.02),0,.0)],.06,.06,wood)
def hand_cart():axis();place('cart',-.2,0,1.9,1.2);cart_bed(.60,1.36,.86,.42);[bale(-.36+i*.33,0,.64,.60,.31,.32,c,(-.2,.2),'y') for i,c in enumerate(('2f7a5a','3f6296','c98a34'))];jar(.50,0,.63,.17,.44,'9aa6a6',.5)
def crate_cart():axis();place('cart',-.2,0,1.9,1.2);cart_bed(.60,1.44,.86,.42,side=0);crate(-.3,0,.64,.5);crate(.3,.05,.64,.45,0);crate(0,0,1.10,.4);lash(-.30,.80,.62,1.14)
def veg_cart():
 axis();place('cart',.2,0,2.2,1.3);cart_bed(.72,1.6,1.0,.48,0,.95,.30,1)
 for i in range(6):cabbage(-.62+.22*(i//2),-.20+.40*(i%2),.78,.15)
 fruits(.08,0,.76,.46,.80,AP,r=.062);fruits(.56,0,.76,.40,.80,PR,r=.062)
def screen():
 axis();place('wall',0,0,2.0,.4);n=8
 for i in range(n):
  h=1.76+rr(-.05,.05);x=-.98+(i+.5)*1.96/n;box(x,0,h/2,1.96/n-.014,.07,h,pick(OAKB))
 for z in(.40,1.42):bar([(-1.0,-.065,z),(0,-.065,z+.015),(1.0,-.065,z)],.13,.07,wood,(0,-1,0));[gem(-.98+(i+.5)*1.96/n,-.11,z,.03,iron) for i in range(n)]
 bar([(-.88,-.07,.46),(.88,-.07,1.36)],.10,.05,wood,(0,-1,0))
 for x in(-.95,.95):turned(FLAT(x,.02,0),[(.085,0),(.085,1.66),(.06,1.76),(0,1.80)],wood,12)
def wind_screen():
 """Nulasa: woven wattle between stakes, snow drifted against its foot"""
 axis();place('wall',0,0,3.0,.3);X_=np.linspace(-1.4,1.4,8)
 for x in X_:turned(FLAT(x,0,0),[(.055,0),(.05,1.7),(.035,1.86),(0,1.90)],wood,10)
 for j in range(19):
  z=.14+j*.083;s=1 if j%2 else -1;bar([(x,s*.075*cos((x+1.4)/.4*pi),z+rr(-.008,.008)) for x in np.linspace(-1.48,1.48,30)],.062,.055,pick(['6e5038','7a5c40','5e4430','876748']))
 T=lambda u,v:(-1.5+3.0*u,-.46+.56*v,.34*sin(v*pi)**.7*(.75+.25*sin(u*9))*(sin(min(1,u*6,(1-u)*6)*pi/2)**.5)+.0);cloth(T,28,9,lambda u,v:'f1f5fa',.0)
 for x in X_[::2]:snowcap(x,0,1.88,.07,.06)
def tool_rack():
 """Deepcairn: picks, shovels and miner's lamps"""
 axis();place('rack',0,.05,1.9,.5)
 for x in(-.86,.86):turned(FLAT(x,.08,0),[(.075,0),(.08,.08),(.06,.14),(.055,1.44),(.075,1.48),(0,1.55)],wood,12)
 for z in(1.22,.50):bar([(-.90,.08,z),(.90,.08,z)],.09,.07,oak,(0,-1,0))
 box(0,.02,.07,1.86,.44,.10,wood)
 for i in range(5):
  x=-.62+i*.31;bar([(x,-.12,.12),(x+rr(-.02,.02),-.02,1.46)],.042,.042,'a5773f',(0,-1,0))
  if i%2==0:bar([(x-.25,-.04,1.30),(x-.12,-.04,1.41),(x,-.04,1.45),(x+.12,-.04,1.41),(x+.25,-.04,1.30)],.05,.065,'6a6a70',(0,-1,0))
  else:turned(lambda u,v,h:(x+u,-.12+v*.22+.10*(.4-h),h),[(0,.06),(.08,.10),(.13,.22),(.12,.36),(.04,.42),(.03,.50)],'7d7f84',16)
 for x in(-.47,.46):bar([(x,.0,1.22),(x,-.18,1.24),(x,-.20,1.18)],.025,.025,iron);turned(FLAT(x,-.20,.90),[(0,0),(.075,0),(.08,.03),(.06,.04)],iron,12);turned(FLAT(x,-.20,.94),[(.055,0),(.062,.07),(.055,.15)],'ffdf68',12);turned(FLAT(x,-.20,1.09),[(.075,0),(.05,.05),(.02,.08),(0,.09)],iron,12);[bar([(x+.065*cos(a),-.20+.065*sin(a),.93),(x+.065*cos(a),-.20+.065*sin(a),1.10)],.012,.012,iron) for a in(.8,2.4,3.9,5.5)]
def oil():
 axis()
 for x,y in((-.4,0),(.42,.10),(0,.6)):
  place('barrel',x,y,.36);T=FLAT(x,y,0);turned(T,smooth([(.29,0),(.325,.22),(.34,.45),(.325,.68),(.29,.90)],3)+[(.265,.90),(.262,.87),(0,.87)],lambda i,j:['4a3a2a','53412f','42332a'][i%3],24);[hoop(T,r,h,.022,'26262a',24) for h,r in((.10,.305),(.30,.335),(.60,.335),(.80,.305))];turned(FLAT(x+.08,y-.06,.87),[(.045,0),(.04,.05),(0,.055)],'c79a5a',10)
 crate(.9,-.3,0,.5);[turned(FLAT(.9+dx,-.3+dy,.45),[(0,0),(.05,0),(.06,.04),(.045,.13),(.03,.17),(.03,.20),(0,.20)],'bcd8dc',12) for dx,dy in((-.10,-.08),(.10,-.05),(0,.11))]
def salt():
 axis();[barrel(x,y,1.0) for x,y in((-.45,0),(.4,-.1))];place('barrel',0,.75,.45);T=FLAT(0,.75,0)
 turned(T,[(.41,0),(.43,.10),(.46,.46),(.47,.50),(.43,.50),(.42,.40),(0,.38)],lambda i,j:OAKB[i%3],26);[hoop(T,r,h,.02,IR,26) for h,r in((.10,.43),(.38,.452))];heap(0,.75,.42,.41,.22,'f3f2ec');bar([(.14,.62,.56),(.34,.40,.66)],.035,.035,oak);turned(lambda u,v,h:(.10+u+.05*h,.66+v+.1*h,.52+h),[(0,0),(.06,.01),(.07,.06),(.05,.10)],oak,12)
def coil(x,y,z,r,k,w=.05,c='c2a870'):
 bar([(x+(r-.004*i)*cos(i*tau/18),y+(r-.004*i%.05)*sin(i*tau/18),z+w*.5+i/18*w*.92) for i in range(18*k+1)],w,w,c);bar([(x+r*cos(q),y+r*sin(q),z+w*.4) for q in np.linspace(5.6,6.6,4)]+[(x+r+.20,y+.16,z+.03)],w,w,c)
def rope_coil():
 axis();barrel(0,0,.95);place('rope',.75,.1,.35);coil(.75,.1,0,.27,6,.056);coil(.75,.1,0,.20,4,.056);coil(-.02,.02,.95,.20,2,.05)
def rope_crates():
 axis();place('crate',0,0,1.5,.9);crate(-.35,0,0,.8);crate(.45,.1,0,.7);crate(-.3,0,.68,.6);coil(.40,-.66,0,.27,5,.056);coil(.40,-.66,0,.19,3,.056)
 for x,y,c in((-.35,-.415,'2f5a7a'),(.45,-.265,'c94a3a')):turned(FRONT(x,y,.36),[(.13,0),(.125,.012),(0,.012)],c,20);bar([(x-.07,y-.014,.36),(x+.07,y-.014,.36)],.025,.012,'efe2c4',(0,-1,0));bar([(x,y-.014,.29),(x,y-.014,.43)],.025,.012,'efe2c4',(0,-1,0))
 bar([(.72,-.52,.03),(.80,-.60,.05),(.80,-.72,.05),(.70,-.76,.05),(.64,-.70,.05)],.04,.04,'5a5a60')
def lobster():
 axis();place('pots',0,.05,1.1,.6)
 for x,y,z in((-.3,0,0),(.32,.05,0),(0,.05,.33)):
  for s in(-.28,0,.28):bar([(x+s,y-.25*cos(t),z+.03+.30*sin(t)) for t in np.linspace(0,pi,14)],.035,.035,'7a5a38',(1,0,0))
  for k in range(9):t=k*pi/8;bar([(x-.29,y-.25*cos(t),z+.035+.30*sin(t)),(x+.29,y-.25*cos(t),z+.035+.30*sin(t))],.024,.02,'a07c4e')
  for j in range(4):box(x,y-.19+.125*j,z+.02,.60,.10,.03,pick(OAKB))
  for s in(-.283,.283):   # netted ends
   for q in np.linspace(-.2,.2,5):bar([(x+s,y+q,z+.04),(x+s,y+q,z+.03+.30*sqrt(max(0,1-(q/.25)**2)))],.011,.011,'cbb98e')
   for h in(.10,.17,.24):w=.25*sqrt(1-(h/.30)**2);bar([(x+s,y-w,z+h+.03),(x+s,y+w,z+h+.03)],.011,.011,'cbb98e')
 turned(FLAT(.52,-.19,0),smooth([(0,.0),(.07,.02),(.10,.10),(.06,.19),(.02,.22),(0,.23)],2),lambda i,j:'f2efe6' if j in(4,5) else 'e0a030',14)
def net(x0,x1,z0,z1,y,sagz=.16,step=.17,c='a89a78'):
 n=round((x1-x0)/step);m=round((z1-z0)/step);P_=lambda i,j:(x0+(x1-x0)*i/n,y+.05*sin(j/m*pi)*sin(i*1.3),z1-(z1-z0)*j/m-sagz*sin(i/n*pi*3)**2*(.5+.5*j/m))
 for i in range(n+1):bar([P_(i,j) for j in range(m+1)],.014,.014,c,(0,1,0))
 for j in range(m+1):bar([P_(i,j) for i in range(n+1)],.014 if j else .03,.014 if j else .03,c)
 return P_
def float_(x,y,z,c,r=.065):turned(FLAT(x,y,z),smooth([(0,-r*1.2),(r*.8,-r*.7),(r,0),(r*.8,r*.7),(0,r*1.2)],2),lambda i,j:'f2efe6' if j in(3,4) else c,12)
def net_rack():
 axis();place('rack',0,0,2.9,.4)
 for x in(-1.3,0,1.3):box(x,0,.07,.28,.28,.14,pick(STONE));turned(FLAT(x,0,.12),[(.065,0),(.055,.9),(.06,1.78),(.075,1.82),(0,1.90)],'6a5a48',12)
 bar([(-1.45,0,1.93),(0,0,1.90),(1.45,0,1.93)],.095,.095,'6a5a48')
 for s in(-1,1):net(.06*s if s>0 else -1.24,1.24 if s>0 else -.06,.34,1.88,-.06)
 for i in range(6):float_(-1.05+i*.42,-.10,[1.10,.95,1.25][i%3],['e0a030','c04030','2f6a6e'][i%3])
def net_post():
 """Willowshore: nets drying between two posts, floats, a wicker fish trap"""
 axis();place('post',-.9,0,.2);place('post',.9,0,.2);ap.site['blocks'][:]=[]
 for x in(-.9,.9):turned(FLAT(x,0,0),[(.085,0),(.075,1.0),(.08,2.06),(.10,2.10),(0,2.20)],wood,12)
 bar([(-1.0,0,2.04),(0,0,2.0),(1.0,0,2.04)],.09,.09,oak);net(-.80,.80,.42,2.0,-.05,.20)
 for i in range(5):float_(-.64+i*.32,-.09,[1.55,1.35][i%2],['c94a3a','f0ead8','d9a13a'][i%3])
 T=FLAT(.45,.42,0);turned(T,smooth([(.25,0),(.27,.10),(.22,.30),(.10,.40),(.12,.46)],2),lambda i,j:['c08a48','a87238'][(i+j)%2],22)
def bedroll():
 axis();place('pack',.1,0,1.4,.6);ap.site['blocks'][:]=[];C=['d9cba6','cbbb94']
 spiral=[(-.10,.25)];T=lambda u,v,h:(h-.10,u,.245+v);turned(T,[(0,-.45),(.20,-.45),(.235,-.43),(.245,-.38),(.24,0),(.245,.38),(.235,.43),(.20,.45),(0,.45)],lambda i,j:C[0],28,lambda a,h:1+.018*sin(5*a+h*3))
 for e in(-1,1):bar([(-.10+e*.455,(.03+.030*t)*cos(t),.245+(.03+.030*t)*sin(t)) for t in np.linspace(0,6.3,34)],.018,.018,'a89468',(e,0,0))
 for h in(-.22,.22):hoop(T,.242,h,.024,'6a4226',28);box(-.10+h,-.262,.27,.07,.02,.07,brass)
 x,y=.75,.22;sq=lambda a,h:1/max(abs(cos(a)),abs(sin(a)))**.72;turned(lambda u,v,h:(x+u,y+v*.62,h),smooth([(.20,0),(.265,.05),(.285,.25),(.27,.50),(.23,.64),(.18,.70),(0,.71)],2),'8a5632',28,sq)
 cloth(lambda u,v:(x-.27+.54*u,y+.17-.36*v if v<.75 else y-.10-.03*sin((v-.75)*4*pi/2)-.095,.73-.03*(2*u-1)**2 if v<.75 else .72-1.2*(v-.75)),10,12,lambda u,v:'7a4a2a',.03)
 turned(lambda u,v,h:(x+u,y-.20+v*.5-.0,.12+h),smooth([(.13,0),(.16,.05),(.155,.18),(.10,.24),(0,.25)],2),'7a4a2a',20,sq)
 for e in(-.13,.13):bar([(x+e,y-.215,.66),(x+e,y-.235,.45),(x+e,y-.235,.36)],.035,.014,'5a3620',(0,-1,0));box(x+e,y-.245,.42,.05,.02,.05,brass)
 bar([(x-.08,y,.72),(x,y,.81),(x+.08,y,.72)],.03,.02,'5a3620',(0,1,0));T=lambda u,v,h:(x+h,y+u,.80+v);turned(T,[(0,-.24),(.075,-.24),(.08,-.2),(.08,.2),(.075,.24),(0,.24)],'6b7434',16)
def sacks_ground():axis();place('sack',0,0,1.1,.8);ap.site['blocks'][:]=[];sack(-.20,.02,.345);sack(.27,-.06,.30)
def sack_pile():
 axis();place('sacks',0,0,1.9,1.2)
 for x,y,z,a in((-.50,-.34,0,.1),(.12,-.36,0,-.05),(-.50,.06,0,-.08),(.14,.06,0,.06),(-.46,.40,0,0),(.16,.40,0,.1),(-.34,-.14,.29,.12),(.30,-.16,.29,-.12),(-.12,.22,.29,.0),(.02,.02,.56,.25)):sack_lying(x,y,z,.19,.62,a)
 for i in range(26):gem(.62+rr(-.12,.30),-.40+rr(-.20,.25),.012,.016,'e0c070')
def sack_stack():
 axis();place('sack',.1,0,1.4,1.0)
 for x,y,z in((-.30,-.22,0),(.30,-.22,0),(-.30,.20,0),(.30,.20,0),(-.16,.0,.28),(.22,-.02,.28)):sack_lying(x,y,z,.185,.60,rr(-.1,.1))
 sack(.78,.08,.27)
def fire_bowl(z,r):
 turned(FLAT(0,0,z),[(0,-.02),(r*.55,.0),(r*.90,.10),(r,.22),(r*1.05,.24),(r*1.02,.27),(r*.92,.24),(r*.80,.16),(0,.14)],'3a3436',28)
 for i in range(16):a=i*2.4;d=r*.72*sqrt(i/16);_g=pick(['2a2628','3a2a26','c83a12','e8582a','4a3a34']);p=rr(0,6);turned(FLAT(d*cos(a),d*sin(a),z+.19),[(0,-.06),(.08,-.02),(.085,.04),(.05,.09),(0,.10)],_g,8,lambda t,h:1+.2*sin(2*t+p))
def brazier_a():
 axis();place('brazier',0,0,.45);ap.site['blocks'][:]=[]
 for i in range(3):a=i*tau/3+.5;bar([(.42*cos(a),.42*sin(a),.0),(.24*cos(a),.24*sin(a),.55),(.36*cos(a),.36*sin(a),1.02),(.43*cos(a),.43*sin(a),1.12)],.05,.05,iron);gem(.42*cos(a),.42*sin(a),.03,.045,iron)
 hoop(FLAT(0,0,0),.27,.45,.022,iron,24);fire_bowl(.90,.41);flame(0,0,1.08,.30,.72)
 from fx_markers import fx;fx('glow',0,0,1.3,r=.6)
def brazier_b():
 axis();place('brazier',0,0,.45)
 for i in range(4):a=i*tau/4+.4;bar([(.36*cos(a),.36*sin(a),0),(.27*cos(a),.27*sin(a),.45),(.36*cos(a),.36*sin(a),.98)],.05,.05,iron)
 hoop(FLAT(0,0,0),.29,.40,.022,iron,24);fire_bowl(.84,.43);flame(0,0,1.02,.30,.56)
def brazier_frost():
 axis();place('wall',0,0,1.3,1.3);G_=['8f959b','a3a8ad','7f858c']
 for j in range(3):
  n=9
  for i in range(n):
   a0,a1=(i+.5*(j%2))*tau/n+.02,(i+1+.5*(j%2))*tau/n-.02;am=(a0+a1)/2;r=.55-.02*j;q=lambda r_,zz:[(r_*.55*cos(a0),r_*.55*sin(a0),zz),(r_*cos(a0),r_*sin(a0),zz),(r_*1.03*cos(am),r_*1.03*sin(am),zz),(r_*cos(a1),r_*sin(a1),zz),(r_*.55*cos(a1),r_*.55*sin(a1),zz)];ap.solid(q(r,.25*j+.01),q(r,.25*j+.24),pick(G_))
 turned(FLAT(0,0,.75),[(.50,0),(.62,.03),(.64,.09),(.60,.14),(0,.14)],G_[1],30);turned(FLAT(0,0,.88),[(.26,0),(.55,.10),(.65,.40),(.68,.46),(.62,.47),(.56,.36),(0,.30)],'3a3c42',30)
 for i in range(6):a=i*tau/6;bar([(.50*cos(a),.50*sin(a),.86),(.64*cos(a),.64*sin(a),1.10),(.70*cos(a),.70*sin(a),1.36)],.07,.05,'2c2e34',(cos(a),sin(a),0));gem(.70*cos(a),.70*sin(a),1.40,.05,iron)
 for i in range(18):a=i*2.4;d=.46*sqrt(i/18);turned(FLAT(d*cos(a),d*sin(a),1.24),[(0,-.06),(.09,-.02),(.095,.05),(.05,.10),(0,.11)],pick(['2a2628','c83a12','e8582a','3a2a26']),8)
 flame(0,0,1.28,.42,.46);fxm('fire',0,0,1.5,r=.55);lamps.append(pt(0,0,1.6))
def cairn(prayer=False):
 """balanced field stones with moss; prayer = ribbons on a pole and a sun stone"""
 axis();z=0;rs=(.66,.54,.43,.33,.23,.15);G_=['9a9486','a8a294','8d8779','b2a998']
 for i,r in enumerate(rs):
  h=.62*r if not prayer else .50*r;p=rr(0,6);ox,oy=rr(-.04,.04),rr(-.03,.03);turned(lambda u,v,q:(ox+u,oy+v*.88,z+q),smooth([(r*.70,0),(r*1.0,h*.25),(r*1.02,h*.6),(r*.75,h*.95),(0,h*1.05)],3),pick(G_),26,lambda a,q:1+.07*sin(2*a+p)+.045*sin(5*a+p*2+q*4))
  for k in range(5):a=rr(0,tau);gem(ox+r*.92*cos(a),oy+r*.82*sin(a),z+h*.80,rr(.03,.06),pick(MOSS)) if i<4 else None
  z+=h*.98
 return z
def cairn_a():
 z=cairn();place('stone',0,0,1.2);ap.site['blocks'][:]=[]
 for i in range(11):a=rr(0,tau);stone(.62*cos(a),.56*sin(a),0,rr(.07,.13),'9a9486');leaf((.66*cos(a+.3),.58*sin(a+.3),0),a,rr(.14,.26),.03,pick(MOSS),1.4)
 hoop(FLAT(0,0,0),.255,z*.80,.05,'b03a2a',22);f=lambda u,v:(.20+.62*u,-.10-.34*u+.05*sin(u*9),z*.80-.95*u**1.3+.08*(v-.5)*(1+u)+.02);cloth(f,14,2,lambda u,v:'b03a2a',.012)
def cairn_b():
 place('wall',0,0,1.6,1.6);z=cairn(True)
 for i in range(16):a=i*tau/16;stone(.64*cos(a),.62*sin(a),0,rr(.12,.20),pick(['9a9486','a8a294','8d8779']))
 bar([(0,0,z-.1),(.02,0,z+1.0),(0,0,3.30)],.055,.055,'6b4a2c');gem(0,0,3.33,.05,brass)
 for i,c in enumerate(['2f4f86','c8a040','a8322a','e8e0d0','4f7a3a']):
  h=3.22-i*.17;f=lambda u,v:(.03+(.62+.05*i)*u,-.10*u+.06*sin(u*8+i),h-.24*u-.16*u*u+.12*(v-.5));cloth(f,14,2,lambda u,v,c=c:c,.010)
 box(0,-1.02,.36,.70,.20,.72,'9a9486');turned(FRONT(0,-1.12,.42),[(.22,0),(.21,.035),(.13,.035),(.12,.02),(0,.03)],'c9a243',26);[bar([(.15*cos(a),-1.15,.42+.15*sin(a)),(.21*cos(a),-1.15,.42+.21*sin(a))],.02,.02,brass,(0,-1,0)) for a in [i*tau/10 for i in range(10)]]
def spears():
 axis();place('rack',0,0,1.0,1.0);ap.site['blocks'][:]=[]
 for i in range(8):
  a=i*tau/8;p=lambda t:(.50*cos(a)*(1-t)-.06*cos(a)*t,.50*sin(a)*(1-t)-.06*sin(a)*t,2.0*t);bar([p(0),p(.5),p(1)],.042,.042,'a5773f');e=p(1);turned(lambda u,v,h:(e[0]-.28*h*cos(a)+u,e[1]-.28*h*sin(a)+v*.45,e[2]+h),[(.026,-.05),(.026,.02),(.055,.09),(.035,.20),(0,.30)],'c9ccd2',10)
 hoop(FLAT(0,0,0),.105,1.56,.035,ROPE,16);hoop(FLAT(0,0,0),.10,1.62,.03,ROPE,16)
 T=lambda u,v,h:(-.05+u,-.46-h+.34*v*.6,.34+v);turned(T,[(0,-.02),(.30,-.02),(.33,.0),(.31,.035),(.11,.06),(.10,.10),(0,.13)],lambda i,j:brass if j in(1,2,4,5) else 'a8322a',28)
def hsign(w,h,z,X_,H_,cols,mark,roof_=True):
 for x in(-X_,X_):tpost(x,0,H_,.06,wood)
 bar([(-X_-.10,0,H_-.05),(0,0,H_-.0),(X_+.10,0,H_-.05)],.12,.09,wood);[bar([(k*w*.36,0,H_-.05),(k*w*.36,0,z+h/2)],.022,.022,IR) for k in(-1,1)]
 n=5
 for i in range(n):box(0,0,z-h/2+(i+.5)*h/n,w,.06,h/n-.008,pick(OAKB))
 for s in(-1,1):
  box(0,s*.035,z,w-.10,.02,h-.10,cols[0])
  for k in(-1,1):bar([(-w/2,s*.045,z+k*(h/2-.02)),(w/2,s*.045,z+k*(h/2-.02))],.055,.04,cols[1],(0,s,0));bar([(k*(w/2-.02),s*.045,z-h/2),(k*(w/2-.02),s*.045,z+h/2)],.055,.04,cols[1],(0,s,0))
  mark(s)
def sign_cross():axis();place('sign',0,0,.35);hsign(1.06,.80,1.45,.62,2.16,('8a2a2a',oak),lambda s:[bar([(0,s*.06,1.20),(0,s*.06,1.70)],.11,.035,'efe6cf',(0,s,0)),bar([(-.25,s*.06,1.47),(.25,s*.06,1.47)],.11,.035,'efe6cf',(0,s,0))])
def sign_leaf():
 def m(s):
  bar([(0,s*.06,1.18),(.02,s*.06,1.45),(0,s*.06,1.66)],.03,.03,'efe6cf',(0,s,0))
  for i,(k,h) in enumerate(((-1,1.30),(1,1.36),(-1,1.44),(1,1.50),(-1,1.57),(1,1.62))):turned(lambda u,v,q:(k*(.02+q)+.0,s*.06+v*.12*s,h+u+.55*q),[(0,0),(.035,.05),(.03,.10),(0,.17)],'efe6cf',10)
 axis();place('sign',0,0,.35);hsign(1.10,.80,1.45,.64,2.16,('3f6a34',oak),m)
def sign_bakery():
 def m(s):
  T=lambda u,v,h:(h,s*(.06+max(0,v)*.6),1.62+u);turned(T,smooth([(0,-.42),(.13,-.34),(.18,0),(.13,.34),(0,.42)],3),'c08a48',16);[bar([(q-.05,s*.155,1.52),(q+.05,s*.155,1.74)],.04,.03,'eccb90',(0,s,0)) for q in(-.20,0,.20)]
  for k in(-1,1):bar([(k*.55,s*.06,1.36),(k*.50,s*.06,1.62),(k*.40,s*.06,1.90)],.022,.02,'d9b35a',(0,s,0));[turned(lambda u,v,q:(k*(.55-.03*j)+u+k*.05*(j%2*2-1),s*.07+v*.5,1.60+.055*j+q),[(0,0),(.022,.03),(0,.075)],'e2c06a',8) for j in range(6)]
 axis();place('sign',0,0,1.7,.35);ap.site['blocks'][:]=[];box(0,0,.06,1.86,.46,.12,STONE[0]);hsign(1.40,.98,1.62,.80,2.60,('efdcae','8a552a'),m)
def crest():
 def m(s):
  y=s*.07;P_=[(-.27,1.98),(.27,1.98),(.27,1.60),(.17,1.36),(0,1.22),(-.17,1.36),(-.27,1.60)]
  for k,c,o in((1.0,'d9a83a',.0),(.84,'2f4f86',.018)):q=[(u*k,y+s*o,1.62+(v-1.62)*k) for u,v in P_];b=[(u,y+s*(o-.03),v) for u,_,v in q];ap.solid(*(([*b],[*q]) if s>0 else (b[::-1],q[::-1])),c)
  for i in range(3):bar([(-.14+.03*i,y+s*.03,1.82-.14*i),(.14-.03*i,y+s*.03,1.82-.14*i)],.05,.03,'eac46a',(0,s,0))
  [box(-.50+k*1.0,y-s*.01,1.24+.0*k,.26,.02,.20,'f0e4c4') for k in(0,1)]
 axis();place('sign',0,0,1.8,.4);hsign(1.44,1.14,1.56,.82,2.26,('e2d4ac','8a552a'),m);ap.red[:]=['3e4f60','4e5f70','5a6b7c','46576a'];ap.RIDGE[:]=['3e4f60','4e5f70','5a6b7c','2a3a48'];axis(0,0,1);ap.roof(.66,1.90,2.20,.42,.2);axis()
def flagpole():
 """Nolasa: the caravan colours on a tall pole (the game waves the cloth)"""
 axis();place('post',0,0,.3,.3);box(0,0,.10,.50,.50,.20,'c8955a');box(0,0,.28,.38,.38,.16,'d2a068');turned(FLAT(0,0,.34),[(.09,0),(.08,.06),(.05,.12),(.042,3.24),(.06,3.27),(.06,3.31),(.03,3.33)],oak,12);turned(FLAT(0,0,3.66),smooth([(.03,0),(.07,.05),(.05,.11),(0,.14)],2),brass,12)
 from fx_markers import cloth_begin,cloth_end
 f0=cloth_begin();cs=['b23a2a','d9822b','7fa6c2'];f=lambda u,v:(.05+1.0*u,.05*sin(u*6)*(.3+u),3.60-.9*v-.06*u)
 for i in range(18):
  for j in range(9):q=[f(i/18,(j+1)/9),f((i+1)/18,(j+1)/9),f((i+1)/18,j/9),f(i/18,j/9)];face(cs[j//3],*q);face(cs[j//3],*[(x,y+.012,z) for x,y,z in q[::-1]])
 cloth_end(f0,.55,0,3.6,1.0,.9)
def pole_banner():
 axis();place('post',0,0,.3,.3);ap.site['blocks'][:]=[]
 for i in range(2):box(0,0,.07+.12*i,.36-.10*i,.36-.10*i,.12,pick(STONE))
 turned(FLAT(0,0,.22),[(.065,0),(.05,.10),(.042,1.6),(.055,1.64),(.042,1.70),(.036,3.30),(0,3.32)],wood,12);turned(FLAT(0,0,3.52),smooth([(.03,0),(.055,.06),(.03,.16),(0,.26)],2),brass,12)
 bar([(-.36,-.06,3.42),(.36,-.06,3.42)],.04,.04,wood);[gem(k*.38,-.06,3.42,.04,brass) for k in(-1,1)]
 h=lambda u:1.62+.30*abs(2*u-1);f=lambda u,v:(-.29+.58*u,-.08+.03*sin(u*7+v*3)*v,3.41-h(u)*v)
 for i in range(14):
  for j in range(12):u=(i+.5)/14;q=[f(i/14,(j+1)/12),f((i+1)/14,(j+1)/12),f((i+1)/14,j/12),f(i/14,j/12)];c='e8c46a' if u<.09 or u>.91 or j==11 else '3a5a9a';face(c,*q);face(c,*[(x,y+.012,z) for x,y,z in q[::-1]])
def orange():
 axis();tray(0,0,.0,.76,.72,.46);tray(0,0,.50,.62,.60,.34)
 for s,b,z in((.76,.72,0),(.62,.60,.50)):
  for e in(-1,1):
   for g in(-1,1):box(e*(s/2-.03),g*(b/2-.03),z+(.23 if z==0 else .17),.07,.07,.46 if z==0 else .34,wood)
 box(0,0,.46,.72,.68,.06,oak);box(0,0,.76,.54,.52,.04,'8a6a3a');fruits(0,0,.78,.50,.48,['a8c03a','8fae44','b8c84a'],r=.062,layers=3)
def apples():
 axis();tray(0,0,0,.76,.74,.50);place('crate',0,0,.75,.75)
 for e in(-1,1):
  for g in(-1,1):box(e*.34,g*.33,.26,.075,.075,.54,wood)
  bar([(e*.375,-.30,.10),(e*.375,.30,.42)],.06,.025,oak,(e,0,0));bar([(-.30,e*.365,.10),(.30,e*.365,.42)],.06,.025,oak,(0,e,0))
 box(0,0,.42,.68,.66,.05,'8a6a3a');fruits(0,0,.45,.64,.62,AP,r=.066,layers=2)
def grain_barrel():
 axis();barrel(0,0,1.0);heap(0,0,.97,.34,.16,'e2c46a');[gem(rr(-.2,.2),rr(-.2,.2),1.06,.012,'f0d88a') for i in range(20)]
def wash_tub():
 axis();place('tub',0,0,.65);T=FLAT(0,0,0);turned(T,[(.50,0),(.53,.12),(.585,.46),(.60,.50),(.55,.50),(.535,.40),(0,.40)],lambda i,j:'8fb4c0' if j==5 else OAKB[i%3],30);[hoop(T,r_,h,.022,IR,30) for h,r_ in((.10,.53),(.38,.575))]
 for i in range(9):a=i*2.4;d=.40*sqrt(i/9);turned(FLAT(-.12+d*cos(a),.05+d*sin(a),.40),[(.10,-.02),(.09,.03),(.05,.055),(0,.06)],'eef4f6',10)
 bar([(.22,.24,.12),(.24,.10,.90)],.40,.045,oak,(0,-1,0));[bar([(.08,.10-.012*i,.55+.05*i),(.38,.10-.012*i,.55+.05*i)],.022,.03,'c9ccd2',(0,-1,0)) for i in range(5)]
 st.bucket(.85,-.2,0);basket(-.80,.16,0,.22,[LINEN[0]]);sheetpile(-.80,.16,.17,.16)
def stele():
 axis();place('stele',0,0,1.8,1.0);G_=['9a9486','a8a294','8d8779'];ap.TYP.update({c:2 for c in G_})
 for z0,h,w,d in((0,.30,1.8,1.0),(.30,.25,1.4,.75)):
  n=round(w/.42)
  for i in range(n):[box(-w/2+(i+.5)*w/n,e*(d/2-.12),z0+h/2,w/n-.02,.24,h-.02,pick(G_)) for e in(-1,1)]
  box(0,0,z0+h/2,w-.2,d-.3,h-.03,G_[1])
 pts=[(-.50,.55),(.50,.55),(.47,2.45)]+[(.47*cos(t),2.45+.50*sin(t)) for t in np.linspace(0,pi,13)[1:-1]]+[(-.47,2.45)]
 for k,y,c in((1,.15,G_[1]),(.86,.175,G_[0])):a=[(u*k,y,1.65+(v-1.65)*(k if k==1 else .93)) for u,v in pts];b=[(u,-y,v) for u,_,v in a];ap.solid(a,b,c)
 for i in range(13):w=.34 if i%4!=3 else .20;bar([(-.34,-.182,2.22-.105*i),(-.34+2*w,-.182,2.22-.105*i)],.032,.02,'5b574c',(0,-1,0))
 turned(FRONT(0,-.175,2.52),[(.17,0),(.16,.03),(.12,.03),(.10,.015),(0,.03)],'a8813a',24);[bar([(.06*cos(a),-.20,2.52+.06*sin(a)),(.13*cos(a),-.20,2.52+.13*sin(a))],.025,.02,'c9a243',(0,-1,0)) for a in [i*tau/8 for i in range(8)]]
 for x in(-.6,.6):flowers(x,-.36,.3,.5)
 for x,y,z in((-.42,-.1,2.62),(.30,.02,2.86),(.68,-.40,.55),(-.7,.3,.55)):gem(x,y,z,.08,pick(MOSS))
def oven():
 axis();place('oven',0,0,1.9,1.7);C_=['b5623c','a5563a','c07048','96503a']
 for j in range(3):
  for e in(-1,1):
   for i in range(4):box(-.90+(i+.5)*.45,e*.70,.15+.30*j,.43,.20,.28,pick(STONE));box(e*.80,-.60+.40*i,.15+.30*j,.20,.38,.28,pick(STONE)) if i<4 else None
 box(0,0,.90,1.86,1.66,.08,STONE[1])
 for j in range(8):   # courses of brick laid up to a dome
  t0,t1=j*pi/16,(j+1)*pi/16;n=max(5,round(22*cos(t0)));o=.5*(j%2)
  for i in range(n):
   a0,a1=(i+o)*tau/n+.02,(i+1+o)*tau/n-.02
   if j<4 and cos((a0+a1)/2+pi/2)>.86:continue
   P_=lambda r_,t,a:(r_*cos(t)*cos(a),.08+r_*cos(t)*sin(a),.94+r_*.98*sin(t));ap.solid([P_(q,t0+.015,a) for q,a in((.62,a0),(.80,a0),(.80,a1),(.62,a1))],[P_(q,t1-.01,a) for q,a in((.62,a0),(.80,a0),(.80,a1),(.62,a1))],pick(C_))
 sphere(0,.08,.94,.70,'4a2c22',.98)
 for i in range(9):a0,a1=i*pi/9+.02,(i+1)*pi/9-.02;q=lambda y:[(r_*cos(a),y,1.10+r_*sin(a)) for r_,a in((.27,a0),(.44,a0),(.44,a1),(.27,a1))];ap.solid(q(-.60),q(-.80),pick(STONE))
 for e in(-1,1):box(e*.355,-.70,1.03,.17,.20,.16,pick(STONE))
 turned(FRONT(0,-.74,1.10),[(.28,0),(0,.0)],'2a1a16',20);box(0,-.77,1.0,.50,.05,.12,'ffdf68')
 for j in range(6):
  z=1.52+.18*j;[box(.30+dx,.42+dy,z,.19,.19,.165,pick(C_)) for dx in(-.10,.10) for dy in(-.10,.10)]
 box(.30,.42,2.60,.52,.52,.09,STONE[1]);turned(FLAT(.30,.42,2.64),[(.12,0),(.15,.12),(.13,.18),(.10,.16)],'a5563a',14)
 for j in range(3):box(.92+.12*(j-1),-.35,.93,.115,.90,.05,pick(OAKB))
 for y in(-.72,.02):bar([(1.0,y,0),(1.0,y,.90)],.07,.07,wood)
 loaf(.95,-.55,.95,.26);loaf(.93,-.33,.95,.26,'a5682e');fxm('fire',0,-.80,1.0,r=.3);fxm('smoke',.30,.42,2.95,r=.22)
# ---------------------------------------------------------------- the same gardens in winter (snow towns only)
WHITE='f3f7fb'
def blanket(x0,x1,y0,y1,z,h=.10,lumps=()):
 """snow lying in a bed: soft waves, a rise round everything that stands in it"""
 p=rr(0,6);f=lambda u,v:(x0+(x1-x0)*u,y0+(y1-y0)*v,z+h*(sin(pi*u)*sin(pi*v))**.25*(.75+.25*sin(u*9+p)*cos(v*7+p))+sum(.05*exp(-(((x0+(x1-x0)*u-a)/.16)**2+((y0+(y1-y0)*v-b)/.16)**2)) for a,b in lumps));cloth(f,20,12,lambda u,v:WHITE,.02)
def mound(x,y,r,h,c=WHITE):
 p=rr(0,6);turned(FLAT(x,y,0),smooth([(r,0),(r*.92,h*.4),(r*.6,h*.85),(r*.2,h),(0,h)],2),c,26,lambda a,q:1+.08*sin(3*a+p)+.05*sin(5*a+p*2))
def kale(x,y,z,r):
 """winter cabbage: dark frosted leaves, snow in the heart"""
 for j,(k,n,up) in enumerate(((1.0,9,.35),(.74,7,.95),(.46,5,1.5))):
  for i in range(n):a=i*tau/n+j*.4;leaf((x+r*.10*cos(a),y+r*.10*sin(a),z+.02+.03*j),a,r*k,r*k*.26,pick([['4a6a5a','557a68','3f5e52'],['6a8a6a','5f8070'],['8aa67a','7f9c74']][j]),up)
 snowcap(x,y,z+r*.34,r*.42,r*.20)
def stalks(x,y,z,n,h,R_):
 for i in range(n):
  a=rr(0,tau);d=R_*sqrt(rr(0,1));q=(x+d*cos(a),y+d*sin(a));k=h*rr(.6,1.0);b=rr(-.10,.10);e=(q[0]+b,q[1]+rr(-.08,.08),z+k);bar([(q[0],q[1],z),(q[0]+b*.3,q[1],z+k*.5),e],.020,.018,pick(['7a6446','8a7450','6b563c']))
  if i%2:turned(FLAT(*e),smooth([(0,-.03),(.030,.0),(.034,.05),(0,.09)],2),pick(['6b4a34','8a6a44']),8);snowcap(e[0],e[1],e[2]+.07,.034,.03)
def w_cabbage():axis();mound(0,0,.46,.10);kale(0,0,.07,.40)
def w_herb():axis();mound(0,0,.44,.12);stalks(0,0,.06,11,.70,.26)
def w_potato():
 """clamp of straw over the roots, snow on top"""
 axis();mound(0,0,.42,.30,'c9a75a')
 for i in range(40):a=rr(0,tau);r=rr(.20,.42);z=.30*(1-(r/.46)**2)+.02;bar([(r*cos(a),r*sin(a),z),((r+.12)*cos(a+.1),(r+.12)*sin(a+.1),max(.01,z-.09))],.014,.014,pick(STRAWS))
 snowcap(0,0,.235,.29,.12);mound(.34,.22,.16,.07)
def w_round(stones):
 axis();R_=1.0
 if stones:
  for i in range(17):a=i*tau/17;stone(1.05*cos(a),.80*sin(a),0,rr(.14,.19),pick(STONE));snowcap(1.05*cos(a),.80*sin(a),.17,.12,.06) if i%3 else None
 else:
  n=14
  for i in range(n):a0,a1=i*tau/n+.02,(i+1)*tau/n-.02;q=lambda z:[(r_*cos(a),r_*sin(a),z) for r_,a in((.82,a0),(1.02,a0),(1.02,a1),(.82,a1))];ap.solid(q(0),q(.30),pick(STONE))
  turned(FLAT(0,0,.30),[(1.0,-.02),(.99,.05),(.92,.08),(.85,.05),(.84,-.02)],WHITE,36,lambda a,h:1+.012*sin(5*a))
 z=.0 if stones else .20;turned(lambda u,v,h:(u,v*(.78 if stones else 1),z+h),smooth([(.96,0),(.85,.09),(.5,.15),(0,.17)],2),WHITE,30,lambda a,h:1+.03*sin(4*a))
WINTER={'garden-crop-cabbage-4':w_cabbage,'garden-crop-herb-4':w_herb,'garden-crop-potato-4':w_potato,
 'garden-flower-bed':lambda:w_round(True),'kit-flower-bed':lambda:w_round(False)}
# ---------------------------------------------------------------- what holds plants, empty (25 Dec 2026): the plants are models of their own,
# tools/buildings/flora-r20 'flora-in-…', put in by loadModels (js/town3d/scene.js · POTS in js/town3d/flora3d.js)
EARTH='5a3c28'
def crumbs(x0,x1,y0,y1,z,n=40):
 """raked earth: soft waves and crumbs"""
 p=rr(0,6);cloth(lambda u,v:(x0+(x1-x0)*u,y0+(y1-y0)*v,z+.018*sin(u*(x1-x0)*17+p)*sin(v*3+p)+.012*sin(v*19)),max(6,round((x1-x0)/.09)),max(4,round((y1-y0)/.09)),lambda u,v:pick([EARTH,'54371f','62432e']),.02)
 for i in range(n):q=rr(.012,.028);turned(FLAT(rr(x0+.03,x1-.03),rr(y0+.03,y1-.03),z+.008),[(q,-q*.4),(q*.8,q*.5),(0,q*.8)],pick([EARTH,'6b4a32','4c3220']),6)
def boards(W,D,H,rows,posts=.09):
 """nailed trough of single boards with a post at every corner, open on top"""
 for j in range(rows):
  h=H/rows;z=h*(j+.5)+.02
  for k in(-1,1):box(rr(-.006,.006),k*(D/2-.03),z,W-.04,.055,h-.012,pick(OAKB));box(k*(W/2-.03),0,z,.055,D-.12,h-.012,pick(OAKB))
 for a in(-1,1):
  for b in(-1,1):box(a*(W/2-.02),b*(D/2-.02),(H+.05)/2,posts,posts,H+.05,wood);snowcap(a*(W/2-.02),b*(D/2-.02),H+.05,posts*.72,.045) if SNOW else turned(FLAT(a*(W/2-.02),b*(D/2-.02),H+.045),[(posts*.62,0),(posts*.60,.02),(0,.045)],OAKB[1],10)
 if SNOW:
  for k in(-1,1):cloth(lambda u,v,k=k:(-(W/2-.08)+(W-.16)*u,k*(D/2-.03)-.045+.09*v,H+.022+.032*sin(pi*v)**.6*(.7+.3*sin(u*12+k))),14,4,lambda u,v:WHITE,.01)
def fill(W,D,z):blanket(-W/2,W/2,-D/2,D/2,z-.02,.06) if SNOW else crumbs(-W/2,W/2,-D/2,D/2,z,round(W*D*60))
def clay_pot(x,y,z,r,h,c=None,saucer=False,band=True):
 """thrown pot with a rolled rim, open, earth inside"""
 c=c or pick(POTS);T=FLAT(x,y,z);p=rr(0,6);n=26 if r>.2 else 18
 turned(T,smooth([(0,0),(.66*r,0),(.72*r,.05*h),(.88*r,.55*h),(.95*r,.80*h)],2)+[(1.06*r,.82*h),(1.10*r,.88*h),(1.09*r,.97*h),(1.02*r,1.0*h),(.92*r,.99*h),(.88*r,.90*h)],c,n,lambda a,q:1+.012*sin(2*a+p))
 if band and r>.12:hoop(T,.86*r,.46*h,.012,'8f4a30',n)
 heap(x,y,z+.88*h,.90*r,.07*r+.01,WHITE if SNOW else EARTH)
 if saucer:turned(T,[(0,-.0),(.9*r,.0),(1.02*r,.05),(.96*r,.055),(.7*r,.03)],c,n)
def bare_planter():axis();place('planter',0,0,.9,.6);boards(.92,.62,.44,3);[box(k*.20,-.325,.235,.055,.03,.42,OAKB[2]) for k in(-1,1)];fill(.80,.50,.36)
def bare_box():axis();place('planter',0,0,1.4,.5);boards(1.52,.54,.36,2);[box(k*.38,-.285,.19,.05,.03,.35,iron) for k in(-1,1)];fill(1.40,.42,.29)
def bare_pot():axis();place('pot',0,0,.3);clay_pot(0,0,0,.33,.46,'b85f39')
def bare_bed(W,D):axis();place('bed',0,0,W,D);boards(W,D,.34,2,.10);fill(W-.12,D-.12,.27)
def bare_herbs():
 axis();place('pots',0,0,1.1,.7)
 for x,y,r,h in((-.36,.02,.21,.34),(.06,.18,.17,.42),(.40,-.05,.22,.30),(.0,-.24,.14,.22)):clay_pot(x,y,0,r,h)
def bare_barrel():
 """half a wine barrel, open, with iron hoops"""
 axis();place('barrel',0,0,.42);T=FLAT(0,0,0);r=.44;H=.66;cs=[pick([OAKB[0],OAKB[2],OAKB[3],'a56c38']) for i in range(26)]
 turned(T,[(0,0),(.36,0),(.385,.03),(.425,.20),(.445,.40),(.435,.60),(.43,H),(.385,H),(.38,H-.09)],lambda i,j:cs[i],26,lambda a,q:1-.012*(abs(sin(13*a))<.25));[hoop(T,q,h,.020,IR,26) for h,q in((.10,.400),(.32,.442),(.56,.440))]
 heap(0,0,H-.09,.385,.05,WHITE if SNOW else EARTH)
def bare_stand():
 """flower seller's steps: three boards on two cheeks, a dozen pots"""
 axis();place('stand',0,0,1.5,.85)
 for j in range(3):box(0,-.25+j*.25,.28+j*.30,1.42,.26,.05,pick(OAKB));box(0,-.37+j*.25,.24+j*.30,1.42,.03,.07,OAKB[1])
 for k in(-1,1):
  bar([(k*.70,-.36,0),(k*.70,.33,1.04)],.07,.07,wood,(0,-1,0));bar([(k*.70,.36,0),(k*.70,.36,1.08)],.07,.07,wood);[bar([(k*.70,-.34+j*.25,.235+j*.30),(k*.70,.36,.235+j*.30)],.05,.05,wood) for j in range(3)]
 for j in range(3):[clay_pot(-.51+i*.34,-.25+j*.25,.305+j*.30,.115,.17,band=False) for i in range(4)]
def bare_arbour():
 """vine arbour over a bench: round posts, pegged beams"""
 axis()
 for x in(-1.0,1.0):
  for y in(-.6,.6):turned(FLAT(x,y,0),smooth([(.085,0),(.075,.1),(.062,.8),(.066,1.5),(.060,2.22)],2)+[(0,2.23)],pick(OAKB),12);place('post',x,y,.2,.2)
  bar([(x,-.6,1.72),(x*.96,-.3,2.12)],.05,.05,wood)
 for y in(-.6,.6):bar([(-1.22,y,2.20),(0,y,2.24),(1.22,y,2.20)],.10,.10,wood);[bar([(k*1.0,y,1.72),(k*.62,y,2.17)],.055,.055,wood) for k in(-1,1)]
 for i in range(6):x=-1.0+i*.4;bar([(x,-.80,2.29),(x+rr(-.02,.02),0,2.31),(x,.80,2.29)],.06,.07,pick(OAKB))
 for k in(-.10,.10):box(0,k,.46,1.42,.17,.05,pick(OAKB))
 for k in(-1,1):box(k*.55,0,.22,.08,.34,.44,wood)
 box(0,0,.20,1.06,.05,.07,wood)
def bare_pond():
 """garden pond: river stones laid close round still water"""
 axis();place('water',0,0,2.6,1.7);rx,ry=1.22,.78;a=0
 cloth(lambda u,v:(rx*1.02*(2*v-1)*cos(0)*sqrt(max(0,1-(2*u-1)**2)),ry*1.02*(2*u-1),.075),14,12,lambda u,v:'2f6e74' if (2*u-1)**2+(2*v-1)**2*max(.02,1-(2*u-1)**2)<.45 else '418e8a',.02)
 while a<tau-.12:
  w=rr(.13,.20);x,y=1.10*rx*cos(a),1.10*ry*sin(a);stone(x,y,0,w,pick(STONE));a+=w*1.75/hypot(rx*1.1*sin(a),ry*1.1*cos(a))
 for i in range(18):g=rr(0,tau);q=rr(.05,.09);turned(FLAT(1.28*rx*cos(g)*rr(.98,1.06),1.32*ry*sin(g)*rr(.98,1.06),0),smooth([(q*.9,0),(q,q*.35),(q*.7,q*.8),(0,q*.95)],2),pick(STONE),9)
def bare_healer():
 """healer's raised bed: two courses of field stones, flat coping"""
 axis();place('bed',0,0,1.9,.95)
 for j in range(2):
  for e in(-1,1):
   for i in range(5):box(-.76+i*.38+(.06 if j else 0)*e,e*.40,.12+.22*j,.36,.16,.21,pick(STONE))
   for i in range(2):box(e*.88,-.17+.34*i,.12+.22*j,.16,.32,.21,pick(STONE))
 for e in(-1,1):[box(-.75+i*.5,e*.42,.485,.48,.20,.07,pick(STONE)) for i in range(4)];box(e*.90,0,.485,.20,.62,.07,pick(STONE))
 fill(1.62,.66,.44)
SOLO_BARE={'healer-fernvale-herb-planter':bare_healer,'mira-planter':bare_planter,'garden-flower-box':bare_box,'hero-flower-pot':bare_pot,'garden-raised-vegetable-bed':lambda:bare_bed(1.90,1.20),'kit-garden-bed':lambda:bare_bed(1.70,1.10),'kit-herb-pots':bare_herbs,'shop-flower-barrel':bare_barrel,
 'market-lakenhold-flower-stand':bare_stand,'shop-palasa-vine-arbour':bare_arbour,'garden-pond-lilies':bare_pond}
def anchor():
 """Nirasa: a great ship's anchor against its trestle, a heap of new chain"""
 axis();place('anchor',0,0,.8);K='45434a';y=.02
 T=FLAT(0,y,.16);turned(T,[(0,0),(.09,.0),(.085,.10),(.06,.4),(.05,1.45),(.07,1.52),(.07,1.62),(0,1.64)],K,12)
 bar([(.66*cos(a),y,.80+.62*sin(a)) for a in np.linspace(pi+.22,2*pi-.22,17)],.13,.11,K,(0,1,0))
 for k in(-1,1):
  a=(2*pi-.22) if k>0 else (pi+.22);x,z=.66*cos(a),.80+.62*sin(a);q=[(x-k*.17,z-.01),(x+k*.12,z-.10),(x+k*.06,z+.24)];l=[(u,y-.07,v) for u,v in q];h=[(u,y+.07,v) for u,v in q];ap.solid(*((h,l) if k>0 else (l,h)),K)
 bar([(-.56,y,1.52),(0,y,1.55),(.56,y,1.52)],.10,.10,OAKB[2]);[hoop(lambda u,v,h,k=k:(k*.40+h,y+u,1.53+v),.066,0,.018,IR,14) for k in(-1,1)]
 bar([(.13*cos(a),y,1.90+.13*sin(a)) for a in np.linspace(0,2*pi,20)],.05,.05,K,(0,1,0))
 for x in(-.42,.42):bar([(x,.58,0),(x,.24,1.0)],.09,.09,wood);bar([(x,.10,0),(x,.24,1.0)],.09,.09,wood)
 bar([(-.62,.24,1.0),(.62,.24,1.0)],.11,.10,wood);[sag((k*.05,-.06,1.02),(k*.10,.26,1.05),-.02) for k in(-1,1)]
 for i in range(26):   # links lying over one another
  a=i*.52;r=.30-.008*i;x,yy,z=.80+r*cos(a)*.8,-.30+r*sin(a)*.8,.04+.010*i;g=a+pi/2+(.5 if i%2 else -.4);bar([(x+.085*cos(t)*cos(g)-.045*sin(t)*sin(g)*(1 if i%2 else .3),yy+.085*cos(t)*sin(g)+.045*sin(t)*cos(g)*(1 if i%2 else .3),z+(.045*sin(t) if i%2==0 else 0)) for t in np.linspace(0,2*pi,9)],.026,.026,'6a6870')
def buoy():
 axis();place('post',0,0,.3,.3);tpost(0,0,2.55,.085,wood);bar([(-.10,0,2.44),(.45,0,2.50),(.95,0,2.44)],.085,.085,wood);bar([(.05,0,1.95),(.30,0,2.28),(.45,0,2.46)],.055,.055,wood)
 bar([(.78,0,2.45),(.78,0,2.18)],.02,.02,ROPE);turned(FLAT(.78,0,1.58),smooth([(0,0),(.14,.03),(.23,.18),(.24,.34),(.14,.52),(.05,.60),(0,.61)],2),lambda i,j:'c94a3a' if j in(5,6,7) else 'f2efe6',20)
 bar([(.28,0,2.46),(.28,0,2.22)],.02,.02,iron);z=1.86;K='45434a';bar([(.28,0,z-.16),(.28,0,z+.28)],.05,.05,K);bar([(.28+.18*cos(a),0,z+.02+.18*sin(a)) for a in np.linspace(pi+.1,2*pi-.1,11)],.05,.05,K,(0,1,0));bar([(.15,0,z+.20),(.41,0,z+.20)],.04,.04,K);hoop(lambda u,v,h:(.28+u,h,z+.32+v),.035,0,.012,K,12)
SOLO={'forge-anchor':anchor,'forge-buoy':buoy,'healer-willowshore-wash-tub':wash_tub,'gov-law-stele':stele,'kit-bread-oven':oven,'garden-stone-planter':planter,'market-palasa-pumpkins':pumpkins,'market-nolasa-hay-bales':hay,'market-nirasa-bales':bales,'mira-book-stack':books,'mira-scroll-barrel':scrolls,'forge-orepile':orepile,'kit-ore-cart':orecart,
 'market-nolasa-spice-sacks':spice_a,'shop-nolasa-spice-sacks':spice_b,'market-nolasa-trough':trough,'shop-palasa-amphora-rack':amphora_rack,'market-nirasa-jar-rack':jar_rack,'healer-nirasa-water-jars':water_jars,'market-haven-rowboat':rowboat_up,
 'market-haven-fish-crates':fish_crates,'trade-fish-rack':fish_rack,'decor-laundry-line':laundry_a,'healer-willowshore-laundry-line':laundry_b,'shop-brookmere-cloth-rack':cloth_rack,'kit-statue':orn_statue,'decor-trail-milestone':milestone,'temple-lake-obelisk':obelisk,
 'market-palasa-wine-barrels':lying_casks,'shop-vinehollow-barrel-cradle':cradle,'shop-nirasa-buoy-post':buoys,'market-nulasa-sledge':fur_sledge,'shop-nulasa-fur-sled':fur_sled,'healer-northgate-supply-sled':supply,'market-nulasa-fur-frame':fur_frame,'shop-thornwatch-pelt-rack':pelt_rack,
 'market-nulasa-ingot-crates':ingots_a,'market-stall-cloth':stall_cloth,'market-stall-goods':stall_goods,'street-market-stall-red':stall_red,'street-market-stall-blue':stall_blue,'trade-veg-stand':veg_stand,'decor-trail-tent':tent_trail,'war-army-tent':tent_army,'trade-money-changer':money,
 'shop-lakenhold-display-cart':display_cart,'market-nirasa-hand-cart':hand_cart,'market-lakenhold-crate-cart':crate_cart,'market-palasa-veg-cart':veg_cart,'forge-screen':screen,'shop-nulasa-wind-screen':wind_screen,'shop-deepcairn-tool-rack':tool_rack,'shop-deepcairn-oil-barrels':oil,
 'shop-haven-salt-barrels':salt,'market-haven-rope-coil':rope_coil,'shop-haven-rope-crates':rope_crates,'market-haven-lobster-pots':lobster,'market-haven-net-rack':net_rack,'shop-willowshore-net-post':net_post,'decor-trail-bedroll-pack':bedroll,'market-grain-sacks':sacks_ground,
 'trade-sack-pile':sack_pile,'market-palasa-sack-stack':sack_stack,'war-brazier':brazier_a,'kit-brazier':brazier_b,'temple-frost-brazier':brazier_frost,'decor-trail-cairn':cairn_a,'temple-prayer-cairn':cairn_b,'war-spear-stack':spears,'healer-northgate-sign':sign_cross,'healer-willowshore-sign':sign_leaf,
 'kit-sign-bakery':sign_bakery,'market-lakenhold-crest-board':crest,'forge-flag-nolasa':flagpole,'decor-banner-pole':pole_banner,'market-orange-crate':orange,'market-fruit-crate':apples,'market-barrel':grain_barrel}
TOWNS_='nulasa nirasa nolasa palasa vinehollow haven brookmere willowshore deepcairn thornwatch northgate lakenhold'.split()
def old(n):
 """(builder, arguments) that made the game's piece"""
 a,b=n.split('-',1);t,_,q=b.partition('-')
 if a=='forge':return 'forge',['prop',*([t2 for t2 in [b.rsplit('-',1)[0]]] if b.rsplit('-',1)[-1] in TOWNS_ else [b]),*([b.rsplit('-',1)[1]] if b.rsplit('-',1)[-1] in TOWNS_ else [])]
 if a=='market' and t in TOWNS_:return 'market_hall',[t,q]
 if a=='shop':return 'item_shops',[t,q]
 if a=='healer':return 'healer',[t+':'+q]
 if a=='temple':return 'temples',['prop',b]
 return {'garden':'garden','street':'street','wall':'walls','trade':'trade','gov':'gov','war':'war','mira':'mira_house','market':'market','decor':'decor3' if b.startswith(('canal','outdoor','stepping','chopping','laundry','rowboat','banner')) else 'decor2','kit':'kit'}[a],[b]
if __name__=='__main__':
 if BASE in SOLO_BARE:SOLO_BARE[BASE]();ap.emit(ME,'Agrenor R20 prop · '+ME)
 elif SNOW and BASE in WINTER:WINTER[BASE]();ap.emit(ME,'Agrenor R20 prop · '+ME)
 elif BASE in SOLO:SOLO[BASE]();ap.emit(ME,'Agrenor R20 prop · '+ME)
 else:rr18.NAME='';rr18.DRESS=False;settle=rr18.settle;rr18.settle=(lambda m:None) if BASE.startswith('market-') else settle;rr18.run(*old(BASE))
