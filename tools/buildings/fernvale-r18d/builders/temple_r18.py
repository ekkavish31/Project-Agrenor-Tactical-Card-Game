"""Fernvale temple (วิหาร), redesigned 22 Dec 2026: the user turned the domed marble temple down because it did not belong with the
town's other buildings. This one speaks their language (rubble stone below, timbered plaster above, swept clay roofs, curved timbers,
climbing roses) and is still plainly the temple: a tall nave with a sun window, low aisles, a transept and a timber belfry.
Same plot, wall block, stair and door as before, so walking does not change.   python3 temple_r18.py → Temple-r18.glb
Frame: Z up; the map camera sees −y (the door front, lower left) and +x (lower right)."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import r18_run as rr18;rr18.setup()
import agrenor_parts as ap,item_shop_r18 as sh
from agrenor_parts import *
from talchor_roof import surface,gable_fill,swept
sh.set_tiles('96543f a86247 b56f4e 8f5a46 a56a50 8a5140 ac7552 9e6145'.split(),rr18.RIDGE_CLAY)
R.seed(77);rand.seed(77)
wood,oak,dark=ap.wood,ap.oak,ap.dark;gold='d9a640';redc='8e3a30'
P=1.4;NW,NL,NH=9.4,18.0,7.0;AH=3.95;HX=7.5;S=1.12     # plinth, nave width / length / eave, aisle wall, half width, slope
pale=sh.pale
def tall(x,z0,w,h,cols=('ffbc39','ffdf68'),y=0,stone=True):
 """tall round-headed leaded window in a cut-stone surround"""
 r=w/2;zs=z0+h-r
 def layer(a,d,c):
  p=[(x-r-a,z0-a),(x+r+a,z0-a)]+[(x+(r+a)*cos(i*pi/14),zs+(r+a)*sin(i*pi/14)) for i in range(15)]
  ap.solid(*[[(u,y-d+j,t) for u,t in p] for j in (.04,-.04)],c)
 layer(.15,.10,dark);layer(.07,.15,oak);layer(0,.20,cols[0])
 for k in np.arange(-r+.22,r-.05,.22):
  hh=zs+sqrt(max(0,r*r-k*k));box(x+k,y-.245,(z0+hh)/2,.03,.03,hh-z0,'7a5a22')
 for z in np.arange(z0+.3,z0+h-.12,.34):
  hw=r if z<zs else sqrt(max(0,r*r-(z-zs)**2));box(x,y-.245,z,2*hw,.03,.03,'7a5a22')
 box(x,y-.25,(z0+zs)/2,.07,.06,zs-z0,oak)
 if stone:
  n=max(3,round((zs-z0)/.36))
  for k in (-1,1):
   for i in range(n):box(x+k*(r+.29),y-.11,z0+(i+.5)*(zs-z0)/n,.30+.08*(i%2),.24,(zs-z0)/n-.025,pick(pale))
  m=max(7,round((r+.29)*pi/.32))
  for i in range(m):
   a,b=i*pi/m+.02,(i+1)*pi/m-.02;q=[(x+q_*cos(t),zs+q_*sin(t)) for q_,t in ((r+.14,a),(r+.46,a),(r+.46,b),(r+.14,b))]
   ap.solid(*[[(u,y+j,v) for u,v in q] for j in (.04,-.24)],pick(pale))
  box(x,y-.2,z0-.17,w+.9,.42,.17,pick(pale))
def sun(x,z,r,y=-.2):
 """the temple's sign: a gilt sun with a carved face disc and twelve rays"""
 cylv=lambda rad,d,c:ap.solid(*[[(x+rad*cos(i*tau/28),y+j,z+rad*sin(i*tau/28)) for i in range(28)] for j in (0,-d)],c)
 for i in range(12):
  a=i*tau/12;l=r*(1.0 if i%2==0 else .82);w=.10;ca,sa=cos(a),sin(a)
  p=[(x+r*.52*ca-w*r*sa*1.6,z+r*.52*sa+w*r*ca*1.6),(x+r*.52*ca+w*r*sa*1.6,z+r*.52*sa-w*r*ca*1.6),(x+l*ca,z+l*sa)]
  ap.solid(*[[(u,y+j,v) for u,v in p] for j in (-.02,-.10)],gold)
 cylv(r*.56,.12,'b98430');cylv(r*.47,.17,gold);gem(x,y-.18,z,r*.18,'f0c860')
def rose(x,z,r):
 """round window: stone ring, leaded glass in eight petals, the gilt sun at its heart"""
 n=22
 for i in range(n):
  a,b=i*tau/n+.015,(i+1)*tau/n-.015;q=[(x+k*cos(t),z+k*sin(t)) for k,t in ((r,a),(r+.34,a),(r+.34,b),(r,b))]
  ap.solid(*[[(u,j,v) for u,v in q] for j in (.04,-.27)],pick(pale))
 for rad,d,c in ((r+.03,.10,dark),(r-.05,.16,'ffbc39')):ap.solid(*[[(x+rad*cos(i*tau/32),j,z+rad*sin(i*tau/32)) for i in range(32)] for j in (0,-d)],c)
 for i in range(8):
  a=i*tau/8+tau/16;swept(ap,[(x+t*cos(a),-.20,z+t*sin(a)) for t in np.linspace(r*.4,r-.02,4)],.07,.07,oak)
 swept(ap,[(x+r*.70*cos(t),-.2,z+r*.70*sin(t)) for t in np.linspace(0,tau,33)],.05,.05,oak);sun(x,z,r*.50,-.18)
def stone_face(L,z0,z1,holes=()):stonewall(L,z1,holes,z0)
def pier(x,z0,z1,out=.5):
 """stepped stone pier between the windows"""
 z=z0
 while z<z1-.1:
  h=min(rr(.32,.42),z1-z);k=(1 if z<z0+(z1-z0)*.55 else .62);box(x,-out*k/2,z+h/2,.58 if k==1 else .5,out*k+.1,h-.025,pick(pale+rock[:2]));z+=h
 box(x,-out*.34,z1+.04,.62,out*.74,.13,pick(pale),0,.35)
def aisle_roof(run,ln,z0,z1):
 """swept lean-to in the current frame: high edge at x=0 (z1), eave at x=run (z0), ln along y"""
 rng=random_=__import__('random').Random(5+round(ln*10));H=lambda t:z0+(z1-z0)*max(0,1-t)**1.28+.10*t**6;D=ln/2
 T0=lambda t,y,dz=0:(t*run,y,H(min(t,1))+dz);rows=max(5,ceil(run/.24))
 for i in range(rows):
  a,b=i/rows,(i+1)/rows;ap.face(wood,T0(a,-D,-.09),T0(b,-D,-.09),T0(b,D,-.09),T0(a,D,-.09))
  n=round(ln/.31);e=[-D]+[-D+(j+.5*(i%2)+rng.uniform(-.1,.1))*ln/n for j in range(1-i%2,n)]+[D]
  for y0,y1 in zip(e,e[1:]):
   if y1-y0<.05:continue
   li=rng.uniform(.003,.018)
   rr18.tile_patch(ap,rng.choice(ap.red),lambda u,v:T0(max(0,a-.006+(b-a+.02)*u),y0+.003+(y1-y0-.006)*v,.035+.054*u+li+.049*sin(v*pi)),False,rng)
 for t,dz,w,h,c in ((1,-.045,.2,.2,wood),(1.03,-.016,.05,.09,oak)):swept(ap,[T0(t,y,dz) for y in np.linspace(-D-.06,D+.06,max(6,round(ln)))],w,h,c,(1,0,0))
 for j in (-1,1):
  for d,w,h,c in ((0,.19,.22,wood),(.10,.05,.09,oak)):swept(ap,[T0(t,j*(D+d),0) for t in np.linspace(0,1.03,10)],w,h,c)
 for y in np.linspace(-D+.4,D-.4,max(2,round(ln/.8))):swept(ap,[(run-.42+.40*t*t,y,H(1)-.45+.36*(1-(1-t)**2)) for t in np.linspace(0,1,6)],.12,.10,oak)
def banner(x,z,w=.72,h=2.1):
 box(x,-.34,z+.08,w+.3,.06,.06,iron)
 for k in (-1,1):gem(x+k*(w/2+.17),-.34,z+.08,.05,brass)
 n=8
 for i in range(n):
  a,b=i/n,(i+1)/n;q=lambda t:-.33-.05*sin(t*5)
  for u0,u1,c in ((-.5,.5,redc),(-.5,-.42,gold),(.42,.5,gold)):
   d=0 if c==redc else .012;ap.face(c,(x+u0*w,q(a)-d,z-a*h),(x+u1*w,q(a)-d,z-a*h),(x+u1*w,q(b)-d,z-b*h),(x+u0*w,q(b)-d,z-b*h))
 ap.face(redc,(x-w/2,q(1),z-h),(x+w/2,q(1),z-h),(x,q(1),z-h-.35));sun(x,z-h*.42,.24,-.37)
def temple():
 # ---- plinth and the collision of the game's temple, value for value
 axis();box(0,0,P/2,2*HX+.05,NL+.05,P,rock[0]);site['blocks'].append(dict(role='wall',x=0,y=0,w=15.3,d=18.3))
 for a,L in ((0,2*HX),(1,NL),(2,2*HX),(3,NL)):
  axis(*[(0,-NL/2),(HX,0),(0,NL/2),(-HX,0)][a],a);stone_face(L+.1,0,P-.12);box(0,-.10,P-.06,L+.36,.32,.13,pale[1])
 # ---- stair: deck 10.4 × 3.0 at 1.4, then seven steps of 9.4
 axis(0,-NL/2,0)
 for i in range(8):
  for j in range(5):box(-5.2+(i+.5)*1.3,-(j+.5)*.6,P-.1,1.285,.585,.2,pick(pale+rock[:2]))
 box(0,-1.5,(P-.2)/2,10.3,2.9,P-.2,rock[0])
 for a,x,L in ((1,5.2,3.0),(3,-5.2,3.0)):axis(x,-NL/2-1.5,a);stone_face(L,0,P-.2)
 axis(0,-NL/2,0);site['floors'].append(dict(role='step',x=0.,y=-10.5,w=10.4,d=3.0,z=1.5526))
 for i in range(7):
  h=P*(7-i)/8;y=-3.25-.5*i;site['floors'].append(dict(role='step',x=0.,y=-12.25-.5*i,w=9.4,d=.5,z=round(h*1.109,5)))
  xs=[-4.7]+[-4.7+(q+rr(-.2,.2))*9.4/8 for q in range(1,8)]+[4.7]
  for a,b in zip(xs,xs[1:]):box((a+b)/2,y,h/2,b-a-.02,.52,h,pick(pale+rock[:2]))
 for k in (-1,1):   # low cheek walls with a stone bowl of flowers at the foot
  for i in range(7):h=P*(7-i)/8+.32;box(k*4.93,-3.25-.5*i,h/2,.46,.49,h,pick(pale+rock[:2]))
  for y,z in ((-6.45,.6),(-2.7,P+.28)):
   x=k*4.93;box(x,y,z/2,.74,.74,z,pick(pale));box(x,y,z+.05,.86,.86,.12,pale[0]);cyl(x,y,z+.3,.22,.38,pale[1],16,1.6);cyl(x,y,z+.5,.38,.07,pale[0],16)
   for j in range(4):flowers(x+.12*cos(j*1.7),y+.12*sin(j*1.7),z+.62+.07*j,.62)
 # ---- nave and aisles
 axis();kw=__import__('kit').wallbox;kw(0,0,(P+NH)/2,NW,NL,NH-P,ap.wall);TY=2.6;TW=6.4;TH=6.0;TS=1.18
 for k in (-1,1):kw(k*(NW/2+HX)/2,0,(P+AH)/2,HX-NW/2,NL-.3,AH-P,ap.wall)
 kw(0,TY,(P+TH)/2,2*HX+.0,TW,TH-P,ap.wall)
 axis();np_=surface(ap,NW+1.15,NL+1.3,NH-.12,S,.40,[],NW/2);RT=np_.height(1,0,0)
 rr18.ROOFS.append((0,0,1,0,np_))
 for y,a in ((-NL/2,0),(NL/2,2)):axis(0,y,a);gable_fill(ap,NW,NH,np_,-NL/2 if a==0 else NL/2)
 for k in (-1,1):
  axis(k*TX0(),TY,1 if k>0 else 3);tp=surface(ap,TW+.9,TX1()*2,TH-.12,TS,.36,[],TW/2)
  axis(k*HX,TY,1 if k>0 else 3);gable_fill(ap,TW,TH,tp,-TX1()+.55)
 for k in (-1,1):   # aisle roofs either side of the transept
  for y0,y1 in ((-NL/2+(.0 if k>0 else 4.75),TY-TW/2-.1),(TY+TW/2+.1,NL/2)):
   axis(k*NW/2,(y0+y1)/2,0 if k>0 else 2);aisle_roof(HX-NW/2+.5,y1-y0+(.0),AH-.1,AH+1.55)
 # ---- long sides: aisle windows between stone piers, a timbered clerestory above
 for k,a in ((1,1),(-1,3)):
  axis(k*HX,0,a);f=1 if k>0 else -1;loc=lambda y:f*y
  ys=[(-7.3 if k>0 else None),-4.8,-2.3,7.6];ys=[y for y in ys if y is not None and not (k<0 and y<-4.9)]
  holes=[(loc(y)-.95,loc(y)+.95,P+.35,9) for y in ys]+[(loc(TY)-TW/2,loc(TY)+TW/2,0,9)]
  stone_face(NL-.2,P,AH-.18,holes)
  for y in ys:tall(loc(y),P+.62,.95,1.62)
  for y in ([-8.8,-6.05,-3.55] if k>0 else [-3.55])+[-.85,6.2,8.8]:pier(loc(y),0,AH-.5,.55)
  axis(k*NW/2,0,a);box(0,-.09,NH-.1,NL+.2,.24,.24,wood);box(0,-.09,AH+1.62,NL+.1,.2,.16,oak)
  for y in np.arange(-8.9,9,1.62):
   if abs(y-TY)<TW/2-.1:continue
   box(loc(y),-.09,(AH+1.6+NH)/2,.2,.22,NH-AH-1.6,pick([wood,dark]))
  # transept: rubble below, timber above, one great window under a gable sun
  axis(k*HX,TY,a);stone_face(TW,P,3.3,[(-1.35,1.35,P+.4,9)])
  for q in (-1,1):sh.quoins18(q*(TW/2+.05),-.03,0,3.3,q)
  box(0,-.11,3.4,TW+.25,.28,.24,wood);box(0,-.24,3.5,TW+.2,.07,.05,edge);box(0,-.10,TH-.08,TW+.22,.25,.22,wood)
  for x in (-TW/2+.1,-1.75,1.75,TW/2-.1):box(x,-.09,(3.4+TH)/2,.23,.24,TH-3.4,pick([wood,dark]))
  for q in (-1,1):sh.curve((q*(TW/2-.2),3.55),(q*1.85,TH-.2),.13*q)
  tall(0,P+.75,1.75,3.75);sun(0,TH+1.35,.62,-.16)
  for q in (-1,1):sh.corbel(q*(TW/2-.05),TH-.18,.42,.48);sh.vine(q*2.45,.2,4.3 if q*k>0 else 3.0,.44)
 # ---- front: rubble, the great door under a swept hood, sun window, banners
 axis(0,-NL/2,0);fx=lambda x:x
 stone_face(2*HX,P,3.75,[(-1.75,1.75,0,9),(-HX,-HX+4.4,0,9)]);box(1.7,-.11,3.86,2*HX-3.6,.28,.24,wood);box(1.7,-.24,3.97,2*HX-3.6,.07,.05,edge)
 for x in (-NW/2+2.0,NW/2-1.55,NW/2-.02):box(x,-.09,(3.9+NH)/2,.24,.24,NH-3.9,pick([wood,dark]))
 box(0,-.10,NH-.08,NW+.2,.25,.24,wood)
 sh.curve((NW/2-.15,4.1),(NW/2-1.45,NH-.25),-.15);box(0,-.1,NH+.02,NW,.2,.12,oak)
 door18(P);tall(NW/2+1.35,P+.62,.85,1.5);sh.quoins18(HX+.03,-.03,0,AH-.3,1)
 rose(.0,NH+.62,1.32)
 for x in (-1.95,3.35):banner(x,NH-.75)
 for q in (-1,1):lamp(q*2.0,-.5,P+2.35)
 sh.vine(2.75,P,3.9,.42);sh.vine(NW/2+2.45,P,3.4,.40)
 hood18(P+3.55)
 # aisle end above the right window (the tower stands on the left end)
 for y,a in ((-NL/2,0),(NL/2,2)):
  axis(0,y,a);f=1 if a==0 else -1
  for k in (-1,1):
   if a==0 and k<0:continue
   x0,x1=f*k*NW/2,f*k*(HX-.02)
   for i in range(8):
    u0,u1=i/8,(i+1)/8;t=lambda u:AH-.2+1.6*(1-u)**1.28;X=lambda u:x0+(x1-x0)*u;q=[(X(u0),-.0,AH-.6),(X(u1),-.0,AH-.6),(X(u1),-.0,t(u1)),(X(u0),-.0,t(u0))];ap.face(ap.wall,*q)
   swept(ap,[(x0+(x1-x0)*u,-.10,AH-.22+1.55*(1-u)**1.28) for u in np.linspace(0,1,8)],.15,.18,wood)
 # ---- back
 axis(0,NL/2,2);stone_face(2*HX,P,3.75,[]);box(0,-.11,3.86,2*HX,.28,.22,wood);box(0,-.10,NH-.08,NW+.2,.25,.24,wood)
 for x in (-NW/2+.1,-1.7,1.7,NW/2-.1):box(x,-.09,(3.9+NH)/2,.24,.24,NH-3.9,pick([wood,dark]))
 for q in (-1,1):sh.curve((q*(NW/2-.25),4.05),(q*1.85,NH-.25),.15*q);tall(q*4.0,P+.6,.85,1.5);sh.quoins18(q*(HX+.03),-.03,0,AH-.3,q);sh.vine(q*6.6,.2,3.5,.42)
 tall(0,P+1.9,1.7,3.4);sun(0,NH+1.65,.6,-.16)
 tower()
 axis();sh.finial(0,-NL/2-.66,np_.height(1,0,-(NL/2+.6))+.12,1.3) if hasattr(sh,'finial') else None
 for y in np.linspace(-NL/2+1.4,NL/2-.6,9):gem(0,y,np_.height(1,0,y)+.32,.085,gold)
def TX0():return (HX+.55)/2+.0
def TX1():return (HX+.55)/2
def door18(lv):
 """double plank door with strap hinges in a deep stone arch"""
 trigger('main',0,-.62);w=2.1;zs=lv+1.75;r=w/2
 for q,(e,d) in enumerate(((.62,.22),(.32,.34))):
  m=15+2*q
  for i in range(m):
   a,b=i*pi/m+.015,(i+1)*pi/m-.015;p=[(k*cos(t),zs+k*sin(t)) for k,t in ((r+e-.30,a),(r+e,a),(r+e,b),(r+e-.30,b))]
   ap.solid(*[[(u,j,v) for u,v in p] for j in (.05,-d+.02*(q==0))],pick(pale))
  for k in (-1,1):
   for i in range(5):box(k*(r+e-.15),-d/2,lv+(i+.5)*.35,.30,d+.05,.33,pick(pale))
 p=[(-r,lv),(r,lv)]+[(r*cos(i*pi/18),zs+r*sin(i*pi/18)) for i in range(19)];ap.solid(*[[(u,j,v) for u,v in p] for j in (.02,-.06)],dark)
 for i in range(10):
  u=-r+(i+.5)*w/10;hh=zs+sqrt(max(0,r*r-u*u))-lv-.03;box(u,-.11,lv+hh/2,w/10-.012,.08,hh,pick([oak,'965027','ae6532']))
 box(0,-.17,lv+1.35,.09,.06,2.65,wood)
 for k in (-1,1):
  for z in (lv+.5,lv+1.6):box(k*.55,-.17,z,.84,.04,.10,iron);[gem(k*u,-.2,z,.03,brass) for u in (.2,.5,.8)]
  swept(ap,[(k*.22+.09*cos(t),-.21,lv+1.15+.09*sin(t)) for t in np.linspace(0,tau,13)],.03,.03,brass)
 sun(0,zs+.42,.36,-.17)
def hood18(z):
 """small swept roof over the door on carved brackets"""
 w,dp=4.3,1.55;axis(0,-NL/2-dp/2+.12,0);hp=surface(ap,w,dp+.25,z,.78,.30,[],w/2-.45)
 axis(0,-NL/2-dp+.10,0);gable_fill(ap,w-.9,z+.12,hp,-dp/2-.02,None,True)
 axis(0,-NL/2,0)
 for k in (-1,1):
  box(k*1.68,-dp/2,z-.02,.17,dp,.19,wood);swept(ap,[(k*1.68,-.08-(dp-.3)*t,z-1.25+1.15*t**.6) for t in np.linspace(0,1,9)],.15,.16,oak,(1,0,0));gem(k*1.68,-dp-.02,z-.02,.07,brass)
def tower():
 """bell tower on the left front corner: rubble to the nave eave, a timbered stage, an open belfry, a steep swept cap"""
 cx,cy,W=-HX+2.2,-NL/2+2.3,4.4;Z1,Z2,Z3=6.4,9.6,13.1
 axis(cx,cy,0);kw=__import__('kit').wallbox;kw(0,0,(P+Z2)/2,W,W,Z2-P,ap.wall)
 for a in range(4):
  axis(*[(cx,cy-W/2),(cx+W/2,cy),(cx,cy+W/2),(cx-W/2,cy)][a],a)
  hole=[(-.75,.75,P+.9,P+3.3)] if a in (0,3) else []
  stone_face(W+.04,P if a in(0,1,2) else P,Z1,hole)
  if hole:tall(0,P+1.05,.85,2.0)
  for q in (-1,1):sh.quoins18(q*(W/2+.03),-.03,P if a!=3 else P,Z1,q)
  box(0,-.12,Z1+.08,W+.34,.32,.26,wood);box(0,-.27,Z1+.20,W+.36,.07,.06,edge);box(0,-.12,Z2-.05,W+.34,.32,.24,wood)
  for x in (-W/2+.08,-.95,.95,W/2-.08):box(x,-.09,(Z1+Z2)/2,.23,.24,Z2-Z1,pick([wood,dark]))
  for q in (-1,1):sh.curve((q*(W/2-.2),Z1+.25),(q*1.05,Z2-.25),.12*q);sh.corbel(q*(W/2-.12),Z1-.02,.32,.44)
  if a in (0,1):sun(0,Z1+1.65,.80,-.10)
  else:tall(0,Z1+.7,.8,1.7,stone=False)
  # belfry: corner posts, arched braces, rail
  for x in (-W/2+.18,W/2-.18):box(x,.10,(Z2+Z3)/2,.30,.30,Z3-Z2,wood)
  box(0,.06,Z3-.08,W+.1,.26,.24,wood);box(0,.0,Z2+.78,W-.2,.14,.13,oak);box(0,.02,Z2+.2,W-.2,.16,.14,wood)
  for x in np.linspace(-W/2+.5,W/2-.5,10):box(x,.0,Z2+.48,.075,.075,.5,oak)
  for q in (-1,1):swept(ap,[(q*(W/2-.30-1.3*t),.08,Z3-1.15+.95*t**.55) for t in np.linspace(0,1,8)],.15,.16,oak)
 axis(cx,cy,0);box(0,0,Z2+.06,W,W,.12,oak);box(0,0,Z3-.25,W-.3,.24,.26,wood)
 prof=[(.62,-.0),(.56,.10),(.42,.32),(.36,.62),(.30,.80),(.12,.92)];zb=Z3-1.75   # the bell
 for (r0,z0),(r1,z1) in zip(prof,prof[1:]):
  for i in range(20):
   b,a=i*tau/20,(i+1)*tau/20;face('b98430',(r0*cos(a),r0*sin(a),zb+z0),(r0*cos(b),r0*sin(b),zb+z0),(r1*cos(b),r1*sin(b),zb+z1),(r1*cos(a),r1*sin(a),zb+z1))
 cyl(0,0,zb-.06,.07,.22,iron,8);box(0,0,zb+1.05,.12,.12,.34,iron);cyl(0,0,zb+.12,.60,.05,gold,20)
 axis(cx,cy,0);t=rr18.hip18(ap,W+1.5,W+1.5,Z3-.12,1.62,.40)
 cyl(0,0,t+.75,.05,1.1,iron,8);gem(0,0,t+.62,.2,gold);axis(cx,cy,0);sun(0,t+1.75,.58,.06)
 for q in (-1,1):axis(cx,cy-W/2,0);sh.vine(q*1.75,P,5.6 if q<0 else 4.2,.46)
 axis(cx-W/2,cy,3);sh.vine(-1.5,.2,5.0,.46);sh.vine(1.55,.2,3.4,.42);axis()
if __name__=='__main__':
 temple();site['doors'][:]=[dict(role='main',x=0.,y=-9.62,nx=0,ny=-1,r=.86)];emit('Temple-r18','Temple · fernvale (R18, 22 Dec 2026)')
