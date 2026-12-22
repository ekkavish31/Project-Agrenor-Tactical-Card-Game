"""The heroes' home farm (user, 22 Dec 2026: Harvest-Moon style; barn and coop start as ruins to repair, clutter to clear first).
  farm_r18.py <model id>      new pieces; blocks in site.json come from place()"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from decor_r18 import *
from talchor_roof import surface
import landmarks as lm
GREEN=['3c5541','4d6247','52694a','394e40','45624c','607151','465744'];CLAY=list(ap.red)
NEW=['905934','965027','ae6532','8a552a'];OLD=['7a6a52','8a7a62','6e604a','71522c'];MOSS=['4d6a2a','5d7a30','3f5a24','6b8434']
def stone(x,y,z,r,c=None,sq=.75):
 """one weathered boulder"""
 a,b,ph=rr(.9,1.25),rr(.8,1.05),rr(0,6);f=lambda t,h:1+.10*sin(2*t+ph)+.07*sin(5*t+ph*2+h*3)
 turned(lambda u,v,h:(x+u*a,y+v*b,z+h),smooth([(r*.86,0),(r*1.02,r*.25*sq),(r*.95,r*.7*sq),(r*.66,r*1.12*sq),(r*.28,r*1.3*sq),(0,r*1.34*sq)],2),c or pick(STONE),14,f)
def moss(x,y,z,w):
 for i in range(3):gem(x+rr(-w,w),y+rr(-w,w),z,rr(.05,.10),pick(MOSS))
def ivy(x,y,z,w,h,n):
 for i in range(n):flowers(x+rr(-w/2,w/2),y+rr(-.03,.03),z+rr(0,h),rr(.35,.6))
def holes(start,spots):
 """tear openings in a roof: drop the faces whose middle lies in one of the ragged ellipses (x, y, rx, ry)"""
 V=ap.V;keep=[]
 for f in ap.F[start:]:
  P=[V[i] for i in f];x,y=sum(p[0] for p in P)/len(P)-ap.X,sum(p[1] for p in P)/len(P)-ap.Y
  if not any(((x-a)/rx)**2+((y-b)/ry)**2<1+.28*sin(5*atan2(y-b,x-a)+a) for a,b,rx,ry in spots):keep.append(f)
 ap.F[start:]=keep
def boards(p0,p1,z0,top,w,cols,ruin,skip=None,n=(0,-1)):
 """upright boards from p0 to p1 (outside = right of the run), each its own height top(t)"""
 L=hypot(p1[0]-p0[0],p1[1]-p0[1]);k=max(2,round(L/w));ux,uy=(p1[0]-p0[0])/L,(p1[1]-p0[1])/L
 for i in range(k):
  t=(i+.5)/k;s=t*L
  if skip and skip(s):continue
  h=top(s)-z0
  if ruin:
   if rr(0,1)<.13:continue
   if rr(0,1)<.18:h*=rr(.45,.85)
  if h<.12:continue
  x,y=p0[0]+ux*s,p0[1]+uy*s;W=L/k-.012;lean=rr(-.05,.05) if ruin else 0;off=rr(0,.03);nx,ny=uy,-ux
  a,b=(x-ux*W/2,y-uy*W/2),(x+ux*W/2,y+uy*W/2);T=.07
  q=lambda e,o,z,l:(e[0]+nx*(o+off)+ux*l,e[1]+ny*(o+off)+uy*l,z);c=pick(cols)
  lo=[q(a,T,z0,0),q(b,T,z0,0),q(b,0,z0,0),q(a,0,z0,0)];hi=[q(a,T,z0+h,lean),q(b,T,z0+h,lean),q(b,0,z0+h,lean),q(a,0,z0+h,lean)];ap.solid(lo,hi,c)
def p_barn(ruin):
 """small TalChor barn, big double door in the gable (−y), hay loft with a hoist, swept tiled roof"""
 axis();W,D,B,E=7.2,9.4,.42,3.15;cols=OLD if ruin else NEW;place('wall',0,0,W+.2,D+.2);trigger('main',0,-D/2-.5)
 for x0,y0,x1,y1 in((-W/2,-D/2,-1.45,-D/2),(1.45,-D/2,W/2,-D/2),(W/2,-D/2,W/2,D/2),(W/2,D/2,-W/2,D/2),(-W/2,D/2,-W/2,-D/2)):   # rubble footing
  L=hypot(x1-x0,y1-y0);n=max(2,round(L/.52))
  for i in range(n):
   t=(i+.5)/n;x,y=x0+(x1-x0)*t,y0+(y1-y0)*t;h=B*rr(.85,1.12);box(x,y,h/2,(L/n-.02) if y0==y1 else .42,.42 if y0==y1 else (L/n-.02),h,pick(STONE))
 box(0,0,.03,W-.3,D-.3,.06,'6b4a2c')
 ap.red[:]=GREEN;ap.RIDGE[:]=['3c5140','51664b','566b50','334239'];start=len(ap.F);p=surface(ap,W+1.5,D+1.3,E-.18,.98,.36,[],W/2)
 H=[(-1.9,-1.6,1.25,1.5),(2.2,1.7,1.1,1.75),(1.7,-3.3,.7,.7),(-2.7,3.2,.75,.8)] if ruin else []
 if ruin:holes(start,H)
 top=lambda x,y:p.height(1 if x>=0 else -1,min(1,abs(x)/p.r),y)-.14
 for k in(-1,1):   # rafters and purlins (seen through the holes and from below)
  for y in np.linspace(-D/2+.1,D/2-.1,11):
   if ruin and rr(0,1)<.15:continue
   swept(ap,[(k*x,y,top(k*x,y)-.05) for x in np.linspace(.05,p.r-.12,9)],.11,.13,pick(cols))
  for x in(1.2,2.4):swept(ap,[(k*x,y,top(k*x,y)-.17) for y in np.linspace(-D/2,D/2,7)],.12,.12,cols[0])
 skipdoor=lambda s:abs(s-W/2)<1.42
 for sg in(-1,1):
  y=sg*D/2;f=lambda s:top(-W/2+s if sg<0 else W/2-s,y)
  a,b=((-W/2,y),(W/2,y)) if sg<0 else ((W/2,y),(-W/2,y))
  if sg<0:
   boards(a,b,B,lambda s:min(3.0,f(s)),.30,cols,ruin,skipdoor);boards(a,b,3.12,f,.30,cols,ruin,lambda s:abs(s-W/2)<.72)
  else:boards(a,b,B,f,.30,cols,ruin)
 for k in(-1,1):
  a,b=((W/2,-D/2),(W/2,D/2)) if k>0 else ((-W/2,D/2),(-W/2,-D/2));boards(a,b,B,lambda s:top(k*W/2,0)+.02,.30,cols,ruin)
 trim=wood
 for i in(-1,1):   # posts, sills, braces
  for y in(-D/2,-D/6,D/6,D/2):bar([(i*(W/2+.09),y,.1),(i*(W/2+.09),y,top(W/2,0))],.2,.2,trim)
  bar([(i*(W/2+.1),-D/2,B+.06),(i*(W/2+.1),D/2,B+.06)],.13,.13,trim,(i,0,0));bar([(i*(W/2+.1),-D/2,1.85),(i*(W/2+.1),D/2,1.85)],.11,.11,trim,(i,0,0))
  for y0,y1 in((-D/2,-D/6),(D/2,D/6)):bar([(i*(W/2+.12),y0+(y1-y0)*t,.6+1.2*t+.10*sin(t*pi)) for t in np.linspace(0,1,9)],.11,.11,trim,(i,0,0))
 for sg in(-1,1):
  y=sg*(D/2+.1);bar([(-W/2,y,3.06),(W/2,y,3.06)],.18,.2,trim,(0,sg,0))
  for k in(-1,1):bar([(k*x,y,top(x,sg*D/2)-.02) for x in np.linspace(.0,W/2,13)],.15,.15,trim,(0,sg,0))
 for k in(-1,1):bar([(k*1.5,-D/2-.1,0),(k*1.5,-D/2-.1,3.0)],.22,.22,trim)
 # doors: cream-edged leaves folded back; on the ruin one hangs askew and one lies in the grass
 def leaf(T,w=1.42,h=2.5):
  n=5
  for i in range(n):
   if ruin and i==3:continue
   u=(i+.5)*w/n;a=[T(u-w/n/2+.008,.0,0),T(u+w/n/2-.008,.0,0),T(u+w/n/2-.008,.07,0),T(u-w/n/2+.008,.07,0)];hh=h-(rr(0,.5) if ruin else 0);b=[T(u-w/n/2+.008,.0,hh),T(u+w/n/2-.008,.0,hh),T(u+w/n/2-.008,.07,hh),T(u-w/n/2+.008,.07,hh)];ap.solid(a,b,cols[i%4]);ap.solid(b[::-1],a[::-1],cols[i%4])
  e='8a7a62' if ruin else 'efe0bd'
  for z in(.18,h/2,h-.18):bar([T(.02,-.03,z),T(w-.02,-.03,z)],.14,.05,e)
  for z0,z1 in((.18,h/2),(h/2,h-.18)):bar([T(.08,-.035,z0),T(w-.08,-.035,z1)],.12,.05,e)
 yd=-D/2-.13
 if ruin:
  c,s=cos(-.30),sin(-.30);leaf(lambda u,v,z:(-1.45+c*u*.55-s*z*.10,yd-.12-u*.83-v,.02+z*.97+u*.16*0+.0))
  leaf(lambda u,v,z:(1.0+u*.95+z*.12,yd-.55-z*.93,.10+v+.05*u))
 else:
  leaf(lambda u,v,z:(-1.45-u,yd-.12+v*-1,.12+z));leaf(lambda u,v,z:(1.45+1.42-u,yd-.12-v,.12+z))
 # hay loft hatch and hoist
 box(0,-D/2+.12,3.75,1.35,.05,1.15,'3c2120')
 for k in(-1,1):bar([(k*.72,-D/2-.1,3.12),(k*.72,-D/2-.1,4.4)],.12,.12,trim)
 bar([(-.78,-D/2-.1,4.4),(.78,-D/2-.1,4.4)],.13,.13,trim)
 if not ruin:
  bar([(0,-D/2+.4,5.0),(0,-D/2-1.35,5.05)],.15,.15,trim);swept(ap,[(0,-D/2-1.2,4.98),(0,-D/2-1.2,3.7)],.025,.025,'c8b080',(0,1,0));gem(0,-D/2-1.2,4.95,.10,iron)
  sack(0,-D/2-1.2,.24,3.12)
  for i in range(26):bar([(rr(-.6,.6),-D/2+rr(-.05,.1),3.2+rr(0,.35)),(rr(-.6,.6),-D/2-.18,3.15+rr(0,.4))],.014,.014,pick(STRAWS))
  lamp(1.95,-D/2-.32,2.5);sun_=turned(FRONT(0,-D/2-.13,5.0-.0),[(.0,.0)],brass,4) if 0 else None
  for x in(-3.0,3.05):barrel_=pot(x,-D/2-.55,0,.55,'b0653a');[flowers(x+.12*cos(a),-D/2-.55+.12*sin(a),.62,.5) for a in(0,2,4)] if 1 else None
 else:
  for i in range(9):   # fallen boards and tiles
   x,y,g=rr(-4.2,4.2),-D/2-rr(.5,1.9),rr(0,3);l=rr(.5,1.1);bar([(x-l*cos(g),y-l*sin(g),.05),(x+l*cos(g),y+l*sin(g),rr(.05,.22))],.22,.05,pick(cols))
  for i in range(30):
   a=rr(0,tau);x,y=(W/2+rr(.3,1.4))*(1 if cos(a)>0 else -1),rr(-D/2,D/2);box(x,y,.05,.24,.2,.05,pick(GREEN),rr(-.3,.3),rr(-.3,.3))
  for y,h in((-2.8,2.2),(1.2,2.9),(3.6,1.6)):
   for j in range(int(h/.2)):flowers(W/2+.3,y+rr(-.5,.5)*(1-j*.2/h*.5),.2+j*.2,rr(.4,.65))
  for x,h in((-3.1,2.7),(2.9,2.0)):
   for j in range(int(h/.2)):flowers(x+rr(-.45,.45),-D/2-.25,.2+j*.2,rr(.4,.6))
  for i in range(34):   # moss and tufts on the tiles
   k=pick([-1,1]);x,y=k*rr(.6,p.r-.4),rr(-D/2,D/2)
   if any(((x-a)/rx)**2+((y-b)/ry)**2<1.4 for a,b,rx,ry in H):continue
   z=top(x,y)+.22;[gem(x+rr(-.2,.2),y+rr(-.2,.2),z-.0,rr(.05,.10),pick(MOSS)) for _ in range(4)]
  for x,y in((-1.4,1.5),(1.2,-1.0)):sack(x,y,.3)
def p_coop(ruin):
 """hen house on stone feet: round-topped hatch, ladder, nest box with a lid, swept roof; low wattle run in front"""
 axis();W,D,F,E=3.0,3.4,.62,2.15;cols=OLD if ruin else NEW;place('wall',0,.6,W+.3,D+.2);trigger('main',.0,-1.9);axis(0,.6,0)
 for i in(-1,1):
  for y in(-D/2+.2,0,D/2-.2):turned(FLAT(i*(W/2-.15),y,0),[(.20,0),(.19,.2),(.13,.42),(.15,F)],pick(STONE),12)
 box(0,0,F,W+.1,D+.1,.12,wood);ap.red[:]=['96452f','a8543a','b3603f','8a3f2c'];ap.RIDGE[:]=rr18.RIDGE_CLAY;start=len(ap.F);p=surface(ap,W+1.0,D+.9,E-.10,.95,.27,[],W/2);H=[(-.8,-.5,.62,.85),(.95,.8,.55,.7)] if ruin else []
 if ruin:holes(start,H)
 top=lambda x,y:p.height(1 if x>=0 else -1,min(1,abs(x)/p.r),y)-.11
 for k in(-1,1):
  for y in np.linspace(-D/2,D/2,6):swept(ap,[(k*x,y,top(k*x,y)-.04) for x in np.linspace(.04,p.r-.1,7)],.08,.09,pick(cols))
 for sg in(-1,1):
  y=sg*D/2;a,b=((-W/2,y),(W/2,y)) if sg<0 else ((W/2,y),(-W/2,y));boards(a,b,F+.06,lambda s:top(-W/2+s,y),.2,cols,ruin,(lambda s:abs(s-W/2-.45)<.32) if sg<0 else None)
 for k in(-1,1):
  a,b=((W/2,-D/2),(W/2,D/2)) if k>0 else ((-W/2,D/2),(-W/2,-D/2));boards(a,b,F+.06,lambda s:top(k*W/2,0),.2,cols,ruin)
  for y in(-D/2,D/2):bar([(k*(W/2+.05),y,F),(k*(W/2+.05),y,top(W/2,0))],.13,.13,wood)
  bar([(k*(W/2+.08),-D/2,F+.1),(k*(W/2+.08),D/2,F+.1)],.09,.09,wood,(k,0,0))
 for k in(-1,1):bar([(k*x,-D/2-.08,top(x,-D/2)) for x in np.linspace(0,W/2,9)],.11,.11,wood,(0,-1,0))
 box(.45,-D/2+.05,1.05,.62,.04,.8,'3c2120');bar([(.45+.33*cos(t),-D/2-.08,1.05+.42*sin(t)) for t in np.linspace(0,pi,11)],.08,.08,wood,(0,-1,0));bar([(.12,-D/2-.08,.66),(.12,-D/2-.08,1.06)],.08,.08,wood);bar([(.78,-D/2-.08,.66),(.78,-D/2-.08,1.06)],.08,.08,wood)
 if not ruin:turned(FRONT(-.75,-D/2-.07,1.45),[(.24,0),(.22,.05),(.17,.05),(.165,.02),(0,.02)],lambda i,j:'ffcf6a' if j>2 else wood,16);[flowers(-.75+x,-D/2-.16,1.06,.34) for x in(-.2,0,.2)]
 ang=.0 if not ruin else .25   # ladder
 for i in(-1,1):bar([(.45+i*.2,-D/2-.05,F+.02),(.45+i*.2+ang,-D/2-1.25,.04)],.05,.05,oak)
 for t in np.linspace(.1,.95,7):
  if ruin and rr(0,1)<.3:continue
  box(.45+ang*t,-D/2-.05-1.2*t,F+.05-(F-.02)*t,.42,.07,.035,oak)
 if not ruin:   # nest box with sloping lid on the camera side
  box(W/2+.32,.2,1.05,.55,1.9,.45,NEW[1]);cloth(lambda u,v:(W/2+.05+.66*u,-.85+2.1*v,1.46-.20*u),1,6,lambda u,v:NEW[int(v*6)%4],.05)
 axis()
 # run: woven hurdles
 X0,X1,Y0,Y1=-2.7,3.1,-4.1,-1.35
 for (x0,y0),(x1,y1) in(((X0,Y0),(X1,Y0)),((X1,Y0),(X1,Y1)),((X0,Y1),(X0,Y0))):
  L=hypot(x1-x0,y1-y0);n=round(L/.55);sx,sy=(x1-x0)/L,(y1-y0)/L
  for i in range(n+1):
   s=i*L/n
   if ruin and rr(0,1)<.25:continue
   bar([(x0+sx*s,y0+sy*s,0),(x0+sx*s+(rr(-.1,.1) if ruin else 0),y0+sy*s,rr(.72,.86))],.06,.06,pick(cols))
  for j in range(5):
   if ruin and rr(0,1)<.45:continue
   S=np.linspace(0,L*(1 if not ruin else rr(.4,1)),n*4+1);bar([(x0+sx*s-sy*.045*sin(s/L*n*pi+j*pi),y0+sy*s+sx*.045*sin(s/L*n*pi+j*pi),.16+j*.125) for s in S],.06,.045,pick(['a87238','8a5a2a','c08a48'] if not ruin else OLD))
 place('fence',.2,Y0,X1-X0,.2);place('fence',X1,-2.7,.2,2.7);place('fence',X0,-2.7,.2,2.7)
 if not ruin:
  for x,y,g,c in((-1.6,-2.9,.5,'f6eee0'),(-.4,-3.4,2.2,'a5602c'),(1.9,-3.1,3.6,'f6eee0'),(1.2,-2.2,5.2,'8a4a24'),(-2.0,-2.0,4.2,'d9b35a')):hen(x,y,g,c)
  for i in range(60):x,y=rr(X0+.2,X1-.2),rr(Y0+.2,Y1);bar([(x,y,.02),(x+rr(-.12,.12),y+rr(-.12,.12),.03)],.014,.012,pick(STRAWS))
  turned(FLAT(2.3,-2.1,0),[(.26,0),(.30,.12),(.26,.12),(.24,.06),(0,.06)],lambda i,j:STONE[1] if j<3 else '4f8fa0',16)
 else:
  for i in range(16):flowers(rr(X0,X1),rr(Y0,Y1),.12,rr(.35,.6))
  for j in range(9):flowers(W/2+.2,.6+rr(-1.2,1.2),.4+j*.18,.45)
  for i in range(12):x=pick([-1,1])*rr(.4,1.7);gem(x,.6+rr(-1.6,1.6),top(x,0)+.2,rr(.05,.09),pick(MOSS))
def hen(x,y,g,c):
 T=lambda u,v,h:(x+cos(g)*u-sin(g)*v,y+sin(g)*u+cos(g)*v,h);A=lambda u,v,h:T(h,u,.23+v+.10*(h/.2)**2*(1 if h>0 else 1.3))
 turned(A,[(0,-.21),(.05,-.19),(.10,-.10),(.125,0),(.11,.09),(.075,.16),(.055,.21),(.05,.25),(0,.29)],c,12)
 q=T(.235,0,.40);gem(*q,.062,c);gem(*T(.23,0,.465),.035,'b8322a');gem(*T(.30,0,.395),.024,'eaa445')
 for k in(-1,1):bar([T(.02,k*.05,.13),T(.03,k*.05,.0)],.018,.018,'eaa445')
 for k in(-.04,0,.04):bar([T(-.17,k,.30),T(-.25,k*1.6,.44)],.05,.02,c,(0,1,0))
def p_pond():
 """fishing pond: stone rim, reeds, lily pads, a short plank landing on the −y side"""
 axis();n0=len(ap.V);RX=1.32
 lm.water_surface(0,3.4,.055,());M=ap.V
 for i in range(n0,len(M)):M[i]=(M[i][0]*RX,M[i][1],M[i][2])
 for i in range(38):
  a=i*tau/38+rr(-.04,.04)
  if abs(a-3*pi/2)<.20:continue
  q=3.45+rr(-.12,.18);stone(q*RX*cos(a),q*sin(a),-.05,rr(.24,.46))
 for i in range(14):a=rr(0,tau);q=rr(3.75,4.05);stone(q*1.28*cos(a),q*sin(a),-.05,rr(.12,.22))
 place('pond',0,0,8.6,6.4)
 for c0 in(.5,1.2,2.3,2.9,5.6):
  for i in range(13):
   a=c0+rr(-.16,.16);q=rr(2.75,3.25);x,y=q*RX*cos(a),q*sin(a);h=rr(.9,1.7);b=rr(-.25,.25);bar([(x+b*t*t,y+b*.4*t*t,h*t) for t in np.linspace(0,1,6)],.045,.018,pick(MOSS),(0,1,0))
   if i%4==0:turned(FLAT(x+b,y+b*.4,h),[(0,-.05),(.045,0),(.05,.22),(.0,.28)],'71422c',8)
 for x,y,r in((-1.9,.8,.36),(-1.3,1.4,.28),(-2.3,1.5,.24),(2.0,-1.0,.32),(2.6,-.4,.25),(1.0,1.9,.3)):
  T=FLAT(x,y,.075);m=16;g=rr(0,6);[face('4d8a3a',T(0,0,0),T(r*cos(g+i*5.7/m),r*sin(g+i*5.7/m),0),T(r*cos(g+(i+1)*5.7/m),r*sin(g+(i+1)*5.7/m),0)) for i in range(m)]
  if r>.3:[turned(lambda u,v,h,a=a:(x+.09*cos(a)+u,y+.09*sin(a)+v,.09+h),[(.0,0),(.06,.05),(.0,.15)],'f3c8d8',6) for a in np.linspace(0,tau,7)[:-1]];gem(x,y,.17,.04,'ffcf6a')
 for i in range(8):box(0,-4.0+i*.30,.30,1.35,.275,.07,pick(NEW))
 for k in(-1,1):
  bar([(k*.52,-4.1,.23),(k*.52,-1.8,.23)],.09,.09,wood)
  for y in(-3.9,-1.85):turned(FLAT(k*.6,y,0),[(.08,0),(.075,.62),(.09,.64),(.09,.70),(0,.74)],oak,10)
def p_gate():
 """farm gateway: two turned posts, a bowed beam with a hanging name board, lanterns, climbing roses"""
 axis();G=2.2
 for k in(-1,1):
  place('post',k*G,0,.5,.5);stone_pillar(k*G,0,.36,.75);turned(FLAT(k*G,0,.9),[(.16,0),(.16,.1),(.12,.16),(.11,1.7),(.15,1.76),(.15,1.86),(.11,1.92),(.11,2.4),(.15,2.45),(.15,2.52),(.06,2.58),(.10,2.68),(0,2.80)],wood,14)
  bar([(k*(G-.75*t),0,2.35+.62*sin(t*pi/2)) for t in np.linspace(0,1,9)],.10,.10,oak)
  for j in range(13):flowers(k*G+rr(-.22,.22),-.16+rr(-.05,.05),.8+j*.18,rr(.35,.5))
  lamp(k*(G-.55),-.02,2.35)
 bar([(x,0,3.02+.22*cos(x/2.7*pi/2)) for x in np.linspace(-2.7,2.7,15)],.19,.17,wood)
 for x in(-.75,.75):bar([(x,0,3.12),(x,0,2.82)],.022,.022,IR)
 bar([(x,0,2.60+.05*cos(x*1.5)) for x in np.linspace(-1.05,1.05,9)],.44,.09,'a56c38',(0,1,0))
 for k in(-1,1):
  for s in(-1,1):bar([(k*.0+x,s*.055,2.60+.05*cos(x*1.5)+k*.19) for x in np.linspace(-1.0,1.0,9)],.04,.03,brass,(0,s,0))
 for s,T in((-1,FRONT(0,-.045,2.64)),(1,lambda u,v,h:(-u,.045+h,2.64+v))):
  for i in range(7):a=pi/2+(i-3)*.36;bar([T(.0,-.10,.03),T(.10*cos(a),-.10+.13*sin(a),.03),T(.17*cos(a),-.10+.24*sin(a),.03)],.022,.02,'ffcf6a',(0,s,0))
def fence(kind):
 """4 m of old rail fence that fell apart"""
 axis();R.seed(7 if kind=='a' else 11)
 for i,x in enumerate((-2,-1,0,1)):
  if (kind,i) in(('a',2),('b',1)):bar([(x,0,.02),(x+.55,-.25,.12),(x+1.0,-.45,.10)],.13,.13,pick(OLD));continue
  l=rr(-.16,.16);h=rr(.75,1.15);bar([(x,0,0),(x+l,l*.6,h)],.14,.14,pick(OLD))
 rails=[((-2,.45),(-1.05,.42)),((-2,.86),(-1,.80)),((-.95,.45),(.25,.05)),((.9,.84),(2,.80))] if kind=='a' else [((-2,.84),(-1.1,.25)),((0,.45),(1,.44)),((1,.44),(2,.10)),((0,.86),(.7,.80))]
 for (x0,z0),(x1,z1) in rails:bar([(x0,-.09,z0),((x0+x1)/2,-.11,(z0+z1)/2-.02),(x1,-.09,z1)],.10,.08,pick(OLD))
 for i in range(9):flowers(rr(-2,2),rr(-.25,.2),rr(.08,.4),rr(.3,.5))
 for x in(-2,-1,1):place('post',x,0,.2,.2)
def p_stump():
 axis();place('stump',0,0,.55);ph=.7
 turned(FLAT(0,0,0),[(.78,0),(.60,.07),(.47,.22),(.42,.42),(.43,.55),(.40,.57)],lambda i,j:pick([bark,'6b4a2c','71522c']),26,lambda a,h:1+(.24*max(0,1-h/.3))*abs(sin(2.5*a+ph))+.03*sin(13*a))
 turned(FLAT(0,0,0),[(.405,.57),(.33,.578),(.25,.572),(.17,.58),(.09,.574),(0,.58)],lambda i,j:['d7a868','b98a50'][j%2],26)
 for a,r in((.4,.5),(2.2,.46),(4.1,.52)):moss(r*cos(a),r*sin(a),.18,.10)
 for i in range(3):turned(FLAT(.42+.07*i,-.28+.12*i,.08),[(.02,0),(.022,.09),(.075,.09),(.05,.14),(0,.155)],'c8693a' if i%2 else 'e8d8b8',10)
def p_boulder():
 axis();place('rock',0,0,.75);stone(0,0,-.08,.78,STONE[1],.95);stone(.72,-.34,-.05,.36,STONE[2]);stone(-.62,-.42,-.05,.28);moss(-.1,.1,.93,.22);moss(.3,-.35,.62,.12)
 for i in range(5):a=rr(0,tau);flowers(.85*cos(a),.75*sin(a),.10,.34)
def p_rocks():
 axis();place('rock',0,0,.45)
 for x,y,r in((0,0,.36),(.45,.16,.24),(-.38,.22,.22),(.18,-.42,.20),(-.34,-.28,.17),(.62,-.22,.13)):stone(x,y,-.04,r)
def p_branches():
 axis();place('branch',0,0,1.3,.8)
 for i in range(9):
  g=rr(-.5,.5)+(pi if i%3==0 else 0);x,y=rr(-.25,.25),rr(-.25,.25);l=rr(.55,.95);z=.06+i*.035;P=lambda t:(x+l*(2*t-1)*cos(g),y+l*(2*t-1)*sin(g)+.10*sin(t*pi+i),z+.05*sin(t*pi*2+i)+.05);bar([P(t) for t in np.linspace(0,1,8)],rr(.05,.10),rr(.05,.09),pick([bark,'6b4a2c','7a6a52']))
  for t in(.45,.75):q=P(t);e=rr(-1,1);bar([q,(q[0]+.16*cos(g+e),q[1]+.16*sin(g+e),q[2]+.12),(q[0]+.30*cos(g+e*1.3),q[1]+.30*sin(g+e*1.3),q[2]+.20)],.03,.03,bark)
 for i in range(6):flowers(rr(-.6,.6),rr(-.4,.4),.1,.26)
def p_log():
 """fallen hollow trunk with moss and mushrooms"""
 axis();place('log',0,0,2.7,.7);T=SIDE(0,0,.32)
 turned(T,[(.20,-1.05),(.20,-1.30),(.33,-1.30),(.35,-1.0),(.33,-.3),(.34,.4),(.37,1.0),(.40,1.32),(.30,1.32)],lambda i,j:pick([bark,'6b4a2c','71522c']) if j>1 else 'b98a50',24,lambda a,h:1+.04*sin(6*a)+.03*sin(11*a+h*3));turned(T,[(0,-1.06),(.20,-1.05)],'3c2120',16);turned(T,[(.30,1.32),(.2,1.33),(.1,1.32),(0,1.33)],lambda i,j:['d7a868','b98a50'][j%2],24)
 bar([(.35,0,.6),(.5,.1,.85),(.75,.12,1.02)],.12,.12,bark)
 for i in range(14):moss(rr(-1.1,1.1),rr(-.12,.12),.66,.08)
 for x in(-.5,-.3,.1):turned(FLAT(x,-.30,.36),[(.018,0),(.02,.08),(.07,.08),(.045,.13),(0,.14)],'c8693a',10)
 for i in range(8):flowers(rr(-1.3,1.3),pick([-.4,.42]),.1,.34)
def p_bin():
 """shipping bin: banded chest-high crate with a hinged lid, produce showing"""
 axis();place('bin',0,0,1.7,1.1)
 for i in range(6):box(0,0,.12+i*.14,1.6,1.0,.13,NEW[i%4])
 for k in(-1,1):
  for j in(-1,1):turned(FLAT(k*.80,j*.50,0),[(.085,0),(.085,.92),(.105,.95),(.06,1.0),(0,1.03)],wood,10)
 for z in(.22,.76):
  for j in(-1,1):bar([(-.82,j*.52,z),(0,j*.535,z),(.82,j*.52,z)],.055,.02,IR,(0,j,0))
  for k in(-1,1):bar([(k*.82,-.5,z),(k*.835,0,z),(k*.82,.5,z)],.055,.02,IR,(k,0,0))
 cloth(lambda u,v:(-.86+1.72*u,.50+.02*sin(u*9)+.30*v,.98+.86*v),8,1,lambda u,v:NEW[int(u*8)%4],.05)
 for i in range(24):x,y=rr(-.66,.66),rr(-.36,.36);turned(FLAT(x,y,.86+.10*(1-(x/.7)**2)),[(0,0),(.10,.02),(.125,.10),(.09,.18),(0,.20)],pick(['c23a2c','e0a23a','7a9a3a','d6542f']),9)
 turned(FRONT(0,-.52,.52),[(.17,0),(.16,.03),(.12,.03),(0,.025)],brass,16)
def p_compost():
 axis();place('compost',0,0,1.6,1.4)
 for z in(.15,.40,.65):
  for j in(-1,1):bar([(-.85,j*.65,z),(.85,j*.65,z+rr(-.02,.02))],.15,.06,pick(OLD),(0,j,0))
  for k in(-1,1):bar([(k*.75,-.75,z+.10),(k*.75,.75,z+.10)],.15,.06,pick(OLD),(k,0,0))
 for k in(-1,1):
  for j in(-1,1):bar([(k*.80,j*.70,0),(k*.80,j*.70,.95)],.10,.10,wood)
 turned(FLAT(0,0,0),smooth([(.72,.2),(.66,.55),(.42,.80),(.18,.92),(0,.95)]),lambda i,j:pick(['5b3f24','4a3320','6b4a2c']),22,lambda a,h:1+.06*sin(5*a)+.05*sin(9*a+h*5))
 for i in range(16):a=rr(0,tau);q=rr(.05,.5);gem(q*cos(a),q*sin(a),.95-.55*q*q*1.6,rr(.04,.08),pick(MOSS+['c8693a','d9b35a']))
 bar([(.45,-.1,.75),(.85,-.35,1.75)],.045,.045,oak);[bar([(.45+.0+i*.05,-.1+i*.05,.78),(.40+i*.05,-.07+i*.05,.55)],.02,.02,IR) for i in(-1,0,1)]
def p_trough():
 axis();place('trough',0,0,2.0,.7)
 for k in(-1,1):bar([(k*.75,-.32,0),(k*.75,-.10,.32)],.09,.09,wood);bar([(k*.75,.32,0),(k*.75,.10,.32)],.09,.09,wood)
 T=[(-.32,.68),(-.27,.42),(-.14,.28),(.14,.28),(.27,.42),(.32,.68)]
 for (y0,z0),(y1,z1) in zip(T,T[1:]):
  q=[(-.98,y0,z0),(-.98,y1,z1),(.98,y1,z1),(.98,y0,z0)];c=pick(NEW);face(c,*q);face(c,*q[::-1])
 for k in(-1,1):q=[(k*.95,y,z) for y,z in T];face(NEW[0],*q);face(NEW[0],*q[::-1])
 for j in(-1,1):bar([(-1.02,j*.32,.69),(1.02,j*.32,.69)],.07,.06,wood)
 face('4f8fa0',(-.93,-.28,.60),(.93,-.28,.60),(.93,.28,.60),(-.93,.28,.60))
def leaf(q,g,l,w,c,up=.5):
 """pointed two-sided leaf from q towards heading g, folded along its rib"""
 x,y,z=q;dx,dy=cos(g),sin(g);m=(x+dx*l*.5,y+dy*l*.5,z+l*up*.62);e=(x+dx*l,y+dy*l,z+l*up*.55)
 for k in(-1,1):s=(m[0]-dy*w*k,m[1]+dx*w*k,m[2]+w*.35);face(c,q,m,s);face(c,q,s,m);face(c,m,e,s);face(c,m,s,e)
def p_bramble():
 """thicket of arching thorn canes with dark leaves and berries"""
 axis();place('bush',0,0,2.0,1.7)
 for i in range(30):
  a=rr(0,tau);x,y=rr(-.5,.5),rr(-.4,.4);l=rr(.8,1.45);h=rr(.65,1.35);t0=rr(-.6,.6);C=lambda t:(x+l*t*cos(a+t0*t),y+l*t*sin(a+t0*t)*.9,h*(1-(1.55*t-.72)**2/.72)+.30*t)
  bar([C(t) for t in np.linspace(0,1,9)],.034,.030,pick(['6b3f2c','71422c','5d5a2c']))
  for t in np.linspace(.14,1,11):
   for k in(-1,1):leaf(C(t),a+k*rr(.7,1.7),rr(.15,.25),rr(.05,.08),pick(MOSS+['3a5428','466231']),rr(-.1,.6))
   if rr(0,1)<.13:gem(*[c+rr(-.03,.03) for c in C(t)],rr(.035,.05),pick(['4a1f3a','7a2436','2f1c33']))
def p_weeds():
 """waist-high weeds: broad dock leaves, thistles in flower, dry seed stalks"""
 axis()
 for i in range(5):
  x,y=rr(-.5,.5),rr(-.4,.4)
  for j in range(9):leaf((x,y,.02),rr(0,tau),rr(.35,.62),rr(.09,.14),pick(MOSS+['7a9440']),rr(.6,1.3))
 for i in range(8):
  x,y=rr(-.65,.65),rr(-.5,.5);h=rr(.8,1.35);b=rr(-.15,.15);C=lambda t:(x+b*t*t,y+b*.5*t,h*t);bar([C(t) for t in np.linspace(0,1,5)],.03,.025,pick(['5d7a30','7a7040']))
  for t in np.linspace(.2,.85,6):leaf(C(t),rr(0,tau),rr(.20,.34),.045,pick(['6b8434','5d7a30']),.4)
  if i%2:turned(FLAT(*C(1)),[(0,-.03),(.06,.0),(.065,.06),(.04,.09)],'5d7a30',8);turned(FLAT(C(1)[0],C(1)[1],h+.08),[(.035,0),(.085,.08),(.06,.12),(0,.11)],pick(['a8619c','8f5aa8']),10)
  else:
   for k in range(9):gem(C(1)[0]+rr(-.035,.035),C(1)[1]+rr(-.035,.035),h-.02*k*1.4+.08,.035,pick(['8a5a32','a06a3a']))
def p_snag():
 """dead tree left standing: bare forked trunk, ivy at the foot"""
 axis();place('tree',0,0,.6)
 turned(FLAT(0,0,0),[(.62,0),(.42,.12),(.31,.45),(.27,1.2),(.24,2.0),(.20,2.7)],lambda i,j:pick(OLD),18,lambda a,h:1+.05*sin(7*a+h)+(.2*max(0,1-h/.35))*abs(sin(2.5*a)))
 def limb(q,g,e,l,w,n):
  b=rr(-.5,.5);C=lambda t:(q[0]+l*t*cos(g+b*t)*cos(e),q[1]+l*t*sin(g+b*t)*cos(e),q[2]+l*t*sin(e)+.12*l*sin(t*3))
  P=[C(t) for t in np.linspace(0,1,7)]
  for i in range(6):v=w*(1-.13*i);bar([P[i],P[i+1]],v,v,pick(OLD))
  if n:
   for t in(.4,.62,.85,1.):limb(C(t),g+rr(-1.1,1.1),e+rr(-.35,.45),l*.48,w*.5,n-1)
 for g,e,h in((.4,.9,2.5),(2.5,.75,2.6),(4.4,1.0,2.6),(1.4,.45,1.8)):limb((0,0,h),g,e,rr(1.3,1.9),.20,2)
 for i in range(34):a=rr(0,tau);z=rr(0,1)**1.6*1.5;q=(.62-.5*min(z,.5));flowers(q*cos(a),q*sin(a),z+.05,rr(.3,.5))
P={'farm-bramble':p_bramble,'farm-weeds':p_weeds,'farm-snag':p_snag,'farm-barn':lambda:p_barn(False),'farm-barn-ruin':lambda:p_barn(True),'farm-coop':lambda:p_coop(False),'farm-coop-ruin':lambda:p_coop(True),'farm-pond':p_pond,'farm-gate':p_gate,'farm-fence-broken-a':lambda:fence('a'),
 'farm-fence-broken-b':lambda:fence('b'),'farm-stump':p_stump,'farm-boulder':p_boulder,'farm-rocks':p_rocks,'farm-branches':p_branches,'farm-log':p_log,'farm-bin':p_bin,'farm-compost':p_compost,'farm-trough':p_trough}
if __name__=='__main__':P[ME]();emit(ME,'Fernvale home farm · '+ME)
