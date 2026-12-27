"""Noluth · Nolasa · R20"""
from realm_kit import *
from windows import kind,plate,trough,propped,baybox,hoop,puff
import nuance_realms as nr
B=stone('c8955a','d0a066','bd8a50','c99a60');B2=stone('a9733f','9c6838','b37c46');LI=lime('fbf0da','f4e7cc');RED=paint('b23a2a','a83425');lime('b23a2b','d9822b','7fa6c2','c9a878');BM=timber('6b4a2e','5f4128');DO=timber('7a4c2c','85552f','6e4326')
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
# relatives of the pierced window (windows.py says who wears them): same bricks in two colours, lime, door paint
def lattice(w,h,n=None):
 """turned wooden lattice"""
 box(0,-.02,0,w,.05,h,LIT);n=n or max(2,round(w/.17));m=round(h/.17)
 for i in range(n+1):box(-w/2+i*w/n,-.07,0,.035,.05,h,DO[1])
 for j in range(m+1):box(0,-.075,-h/2+j*h/m,w,.05,.035,DO[0])
 for i in range(n):
  for j in range(m):
   if (i+j)%2:diamond(-w/2+(i+.5)*w/n,-h/2+(j+.5)*h/m,.055,DO[2%len(DO)],-.075,.04)
def mash(x,z):
 """a lattice box on brick corbels: see out, stay cool"""
 baybox(x,z+.04,1.12,1.30,.52,DO[1],DO[0],lambda w,h,n=None:lattice(w,h),None,None,knee=False);box(x,-.33,z+.77,1.40,.70,.12,LI[0]);box(x,-.31,z+.87,1.24,.60,.09,B2[0])
 for k in (-1,1):
  for j in range(3):box(x+k*.36,-.10-j*.09,z-.98+j*.13,.22,.20+j*.18,.125,B2[j%3])
def slots(x,z):
 """three air slits, each with a lime sill"""
 for k in (-1,0,1):h=1.05 if k==0 else .84;box(x+k*.30,-.02,z,.13,.05,h,LIT);[box(x+k*.30+e*.105,-.07,z,.09,.16,h+.06,pick(B2)) for e in (-1,1)];box(x+k*.30,-.10,z+h/2+.09,.32,.24,.13,LI[0] if k else RED[0])
 box(x,-.12,z-.60,1.10,.28,.13,LI[0])
def rose(x,z):
 """a round of two-colour bricks round a pierced star"""
 disc(x,z,.44,LIT,-.04);hoop(x,z,.42,.20,16,[LI[0],RED[0]],.02,-.22)
 for i in range(4):a=i*pi/4;bar([(x-.43*cos(a),-.10,z-.43*sin(a)),(x+.43*cos(a),-.10,z+.43*sin(a))],.05,.07,LI[1],(0,1,0))
 ring(x,z,.22,.06,LI[0],-.11,16,.08);diamond(x,z,.12,RED[0],-.15,.06)
def leaf(x,z):
 """boarded leaves in the paint of the door, folded back"""
 pierced(x,z,.62,1.04)
 for k in (-1,1):
  planks(x+k*.62,z-.52,.34,1.04,DO,-.20,2)
  for v in (-.30,.30):box(x+k*.62,-.26,z+v,.36,.03,.06,BRASS)
def twin(x,z):
 """two lights with a lime column between, one brick arch"""
 for k in (-1,1):s=shift(x+k*.25,0);lift(z,lattice,.36,1.06,2);axis(*s)
 turned(FLAT(x,-.12,z-.53),[(.11,0),(.11,.10),(.07,.16),(.07,.88),(.11,.96),(.12,1.06),(0,1.06)],LI[0],10)
 for k in (-1,1):box(x+k*.51,-.08,z,.16,.20,1.10,pick(B2))
 box(x,-.13,z-.61,1.34,.32,.13,LI[0]);arch(x,z+.54,1.02,.10,.25,.24,9)
def potsill(x,z):
 """herbs in three pots on a deep sill"""
 pierced(x,z);box(x,-.27,z-.63,1.12,.46,.10,LI[0])
 for k in (-1,0,1):turned(FLAT(x+k*.32,-.33,z-.58),[(.07,0),(.11,.17),(.12,.20),(0,.18)],['b0653a','c98562','a05d40'][k+1],10);[puff(x+k*.32+.06*e,-.33+.04*g,z-.32+.05*g,.085,pick(['6f8f3a','7f9d48','5f7f3a'])) for e,g in ((-1,0),(1,0),(0,1))]
PANES=dict(mash=mash,slots=slots,rose=rose,leaf=leaf,twin=twin,pot=potsill)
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
 for m,(x,z) in enumerate(wins):i='0' if z0<1 else '1' if z0<4.4 else '2';k=kind(m,f+i,i);PANES[k](x,z) if k else pierced(x,z)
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
 nr.terracework(bb,z,B,LI,RED,BM)
def pole(x,y,z0,h,cols):
 bar([(x,y,z0),(x,y,z0+h)],.10,.10,BM[0]);ball(x,y,z0+h+.10,.12,BRASS)
 for i,c in enumerate(cols):
  z=z0+h-.30-i*.62;P=lambda q,s:(x+.06+q*1.5,y-.10*sin(q*5+i),z-.10*q+s*.25*(1-.8*q))
  for a in range(6):
   q=[P(a/6,-1),P((a+1)/6,-1),P((a+1)/6,1),P(a/6,1)];face(c,*q);face(c,*[(e,f+.02,g) for e,f,g in q[::-1]])
def nol_flat():
 """honey brick boxes stepped back, corner posts, a diamond band on every parapet, cart-wide flat arch, pierced brick windows, trade pennants"""
 b=(-2.6,2.6,-2.8,2.8);H1=3.25;u=(-2.6,.6,-.6,2.8);H2=6.05
 axis();core(0,0,H1/2,5.2,5.6,H1,LI[0]);core(-1.0,1.1,(H1+H2)/2,3.2,3.4,H2-H1,LI[0]);place('wall',0,0,5.5,5.9);place('wall',-1.0,1.1,3.5,3.7)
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
 axis();pole(-2.15,-2.35,H1+.9,3.5,['b23a2b','d9822b','7fa6c2']);pole(.15,-.15,H2+.9,1.9,['d9822b','b23a2b'])
 for x,y,s in ((1.7,-1.9,.62),(1.15,-2.2,.45),(2.0,1.8,.55)):turned(FLAT(x,y,H1+.08),[(0,0),(.20*s,0),(.40*s,.42*s),(.36*s,.74*s),(.16*s,.95*s),(.22*s,1.08*s),(.13*s,1.07*s),(0,.95*s)],pick(['b0653a','bf7446']),14)
 lantern(1.90,-.34,2.35)
 finish()
# ---------------------------------------------------------------- the locked parts as pieces
def cartdoor(x,w=1.5,h=2.12):
 """flat arch wide enough for a cart, two-colour bricks, brass studs"""
 n=max(7,round(w/.215));m=max(4,round(w/.37))
 for i in range(n):u=x-w/2+(i+.5)*w/n;q=(u-x)/(w/2+.13);e=h+.24*(1-q*q);box(u,-.05,e/2,w/n-.014,.08,e,pick(DO))
 for i in range(m):
  for j in range(6):ball(x-w/2+.19+i*(w-.38)/(m-1),-.10,.28+j*.36,.042,BRASS)
 box(x,-.10,1.1,.035,.05,2.2,'33241a');arch(x,h,w,.26,.40,.30,max(11,round(w/.15)|1))
 for k in (-1,1):
  for j in range(7):box(x+k*(w/2+.13),-.08,.16+j*.30,.27 if j%2 else .22,.26,.285,B2[j%3])
 box(x,-.34,.05,w+.5,.56,.11,B2[1]);nr.dress_door(nr.next_dress(),x,.05,w*.92,h*.94,-.12,BM[0])
AW=['b23a2b','ede3cf','d9822b','ede3cf']
def awning(x,L=2.0,z=2.92,dep=1.02,cols=AW,poles=False):
 n=max(4,round(L/.25))
 for i in range(n):
  a,c=[x-L/2+(i+e)*L/n for e in (0,1)];col=cols[i%len(cols)];Q=lambda u,t:(u,-.08-dep*t,z-.45*dep*t-.05*sin(pi*t))
  for s,e in ((0,.5),(.5,1)):face(col,Q(a,e),Q(c,e),Q(c,s),Q(a,s));face(col,*[(q[0],q[1],q[2]-.03) for q in (Q(a,s),Q(c,s),Q(c,e),Q(a,e))])
  y,h=Q(a,1)[1:];m=(a+c)/2;solid(*[[(a,y+k,h),(a,y+k,h-.17),(m,y+k,h-.27),(c,y+k,h-.17),(c,y+k,h)] for k in (.015,-.015)],col)
 for k in (-1,1):
  u=x+k*(L/2-.05)
  if poles:box(u,-dep-.04,(z-.45*dep)/2,.10,.10,z-.45*dep,BM[0]);ball(u,-dep-.04,z-.45*dep+.06,.09,BRASS)
  else:bar([(u,-.05,z-.87),(u,-dep-.06,z-.50*dep)],.05,.05,IRON,(1,0,0))
def kiln(cx,cy,z0,h=1.35,s=.80):
 """brick chimney with a pierced head; or a limed cone, or three clay pots"""
 axis();t=z0+h;e=s/.80;k=nr.next_chimney()
 if k=='cone':turned(FLAT(cx,cy,z0),[(s*.75,0),(s*.70,.3),(s*.42,h*.8),(s*.30,h*1.15),(s*.36,h*1.2),(s*.36,h*1.3),(s*.20,h*1.3),(s*.18,h)],lambda i,j:RED[0] if j in (4,5) else LI[0],18);fx('smoke',cx,cy,z0+h*1.5,r=.3);return
 if k=='pots':
  blocks_stack(cx,cy,z0,t,s,B,.24);box(cx,cy,t+.07,s+.2,s+.2,.15,LI[0]);[turned(FLAT(cx+s*.24*cos(q*tau/3),cy+s*.24*sin(q*tau/3),t+.13),[(.13,0),(.12,.1),(.10,.42),(.14,.48),(.14,.56),(.08,.56)],B2[0],12) for q in range(3)];fx('smoke',cx,cy,t+.9,r=.3);return
 blocks_stack(cx,cy,z0,t,s,B,.24)
 for j in range(3):
  for i in range(4):
   if (i+j)%2:
    c=RED[0] if j==1 else LI[0]
    for k in (-1,1):a=(-.30+i*.2)*e;box(cx+a,cy+k*.32*e,t+.09+j*.17,.19*e,.17,.165,c);box(cx+k*.32*e,cy-a,t+.09+j*.17,.17,.19*e,.165,c)
 box(cx,cy,t+.26,.34*e,.34*e,.5,'2a1d18');box(cx,cy,t+.60,s+.2,s+.2,.15,B2[1]);fx('smoke',cx,cy,t+1.0,r=.3)
def pot(x,y,z,s):turned(FLAT(x,y,z),[(0,0),(.20*s,0),(.40*s,.42*s),(.36*s,.74*s),(.16*s,.95*s),(.22*s,1.08*s),(.13*s,1.07*s),(0,.95*s)],pick(['b0653a','bf7446']),14)
def box_of(b,z0,z1,wins,doors={},par=.50):
 """one brick box: walls, vigas, corner posts and the diamond band; wins: face → [x] (or [(x,z)])"""
 body(b,z0,z1,LI[0])
 for f in 'SENW':storey(b,z0,z1,f,[(q if isinstance(q,tuple) else (q,z0+(1.72 if z0<1 else 1.32))) for q in wins.get(f,[])],doors.get(f))
 parapet(b,z1,par)
def stubwall(L,z,h=.45):
 """top of a free-standing court wall: a short diamond band and coping, seen from both sides"""
 for d in (0,2):
  s=shift(0,0 if d==0 else .40,d);n=max(1,round((L-.1)/.31))
  for i in range(n):diamond(-(L-.1)/2+(i+.5)*(L-.1)/n,z-.26,.13,RED[0] if i%2 else LI[0],-.06,.07)
  axis(*s)
 m=max(1,round(L/.6))
 for i in range(m):box(-L/2+(i+.5)*L/m,.20,z+.06,L/m-.012,.56,.12,LI[i%2])
def post(x,y,z0,z1,s=.58):
 box(x,y,(z0+z1)/2,s,s,z1-z0,B2[0]);n=max(1,round((z1-z0)/.3))
 for i in range(n):
  if i%2:box(x,y,z0+(i+.5)*(z1-z0)/n,s+.05,s+.05,(z1-z0)/n-.03,pick(B2))
 box(x,y,z1+.06,s+.1,s+.1,.12,LI[0]);e=s*.36;solid([(x-e,y-e,z1+.11),(x+e,y-e,z1+.11),(x+e,y+e,z1+.11),(x-e,y+e,z1+.11)],[(x-.03,y-.03,z1+.34),(x+.03,y-.03,z1+.34),(x+.03,y+.03,z1+.34),(x-.03,y+.03,z1+.34)],LI[1])
# ================================================================ Nolasa's houses
def nol_courtyard():
 """Noluth · low wide house with a walled court before it, a brick arch to the street, awning and pots inside"""
 b=(-2.8,.6,-3.4,3.4);H=3.25;Q=3.4
 box_of(b,0,H,{'S':[0],'E':[-2.2,2.2],'N':[0],'W':[-2.0,0,2.0]},{'E':0})
 side(b,'E');cartdoor(0,1.35);awning(-2.2,1.7,2.92,.9);awning(2.2,1.7,2.92,.9)
 u=(-2.8,-.2,.6,3.4);box_of(u,H+.1,H+2.7,{'S':[0],'E':[0],'N':[0],'W':[0]});kiln(-2.0,-2.6,H,1.3)
 # the court: brick walls 2 m high, arch with corner posts, paved with warm slabs
 for f in 'SN':
  axis(1.95,-Q if f=='S' else Q,0 if f=='S' else 2);L=2.7;core(0,.20,1.0,L,.36,2.0,B[0]);courses(L,0,2.0,.25,.5,B,[],.12,.0);s=shift(0,.40,2);courses(L,0,2.0,.25,.5,B,[],.12,.0);axis(*s);stubwall(L,2.0)
 for k in (-1,1):
  axis(Q,k*2.25,1);L=2.1;core(0,.20,1.0,L,.36,2.0,B[0]);courses(L,0,2.0,.25,.5,B,[],.12,.0);s=shift(0,.40,2);courses(L,0,2.0,.25,.5,B,[],.12,.0);axis(*s);stubwall(L,2.0)
 axis()
 for y in (-Q,Q):post(Q-.1,y+(.1 if y<0 else -.1),0,2.55)
 for y in (-1.2,1.2):post(Q-.2,y,0,2.62,.50)
 axis(Q-.42,0,1);arch(0,2.05,1.95,.42,.42,.46,13);box(0,.0,2.95,2.5,.46,.34,B[1])
 for i in range(7):
  for d in (-.26,.26):diamond(-.95+i*.317,2.95,.13,RED[0] if i%2 else LI[0],d,.07)
 box(0,0,3.17,2.75,.60,.12,LI[0])
 axis()
 for i in range(5):
  for j in range(12):box(.95+i*.52,-3.05+(j+.5)*.51,.03,.50,.49,.06,pick(['d8bf93','cfb385','e0c9a0','c9ab7b']))
 pot(1.1,-2.7,.06,.75);pot(1.65,-2.9,.06,.55);pot(1.05,2.8,.06,.62);crates(2.1,2.65,.06,3,.5);pole(-2.5,-3.1,H+.9,2.9,['b23a2b','d9822b','7fa6c2']);finish()
def nol_tilehouse():
 """Noluth · long house behind a deep arcade: three flat arches on brick piers, a roof terrace above them"""
 b=(-2.4,2.4,-2.4,4.0);H=3.25;a=(-2.4,2.4,-4.2,-2.4)
 box_of(b,0,H,{'S':[1.15],'E':[-1.9,.2,2.2],'N':[-1.1,1.1],'W':[-1.9,.2,2.2]},{'S':-1.2},.50)
 side(b,'S');cartdoor(-1.2,1.35)
 axis(0,-4.2,0)
 for x in (-2.18,-.74,.74,2.18):
  for j in range(8):box(x,.22,.14+j*.27,.46 if j%2 else .42,.46 if j%2 else .42,.255,B2[j%3])
  box(x,.22,2.24,.56,.56,.12,LI[0])
 for x0,x1 in ((-2.18,-.74),(-.74,.74),(.74,2.18)):shift(0,0);arch((x0+x1)/2,2.18,x1-x0-.62,.22,.34,.46,9);axis(0,-4.2,0)
 core(0,.22,2.88,4.8,.42,.52,LI[0]);courses(4.8,2.75,3.05,.15,.46,B,[],.12,.0);beams(4.8,2.98)
 for f in 'EW':
  L=side(a,f);k=-1 if f=='E' else 1;core(0,.2,2.88,L,.4,.52,LI[0]);courses(L,2.75,3.05,.15,.46,B,[],.12,.0)
 axis();box(0,-3.3,3.08,4.7,1.8,.12,'c9a878');side((-2.4,2.4,-4.2,-2.4),'S')
 L=4.8;courses(L-.5,3.1,3.6,.25,.46,B,[],.18,.06);n=round((L-.7)/.31)
 for i in range(n):diamond(-(L-.7)/2+(i+.5)*(L-.7)/n,3.36,.145,RED[0] if i%2 else LI[0],-.06,.07)
 for i in range(8):box(-2.1+i*.6,.07,3.65,.588,.42,.12,LI[i%2])
 for f in 'EW':
  L=side(a,f);courses(L-.3,3.1,3.6,.25,.46,B,[],.18,.06);box(0,.07,3.65,L-.2,.42,.12,LI[0])
  for i in range(4):diamond(-.55+i*.36,3.36,.145,RED[0] if i%2 else LI[0],-.06,.07)
 axis()
 for x in (-2.35,2.35):post(x,-4.12,3.0,3.85)
 for i in range(5):
  for j in range(3):box(-2.0+i*1.0,-3.9+j*.58,.03,.98,.56,.06,pick(['d8bf93','cfb385','e0c9a0']))
 u=(-2.4,.4,1.2,4.0);box_of(u,H+.1,H+2.7,{'S':[0],'E':[0],'N':[0],'W':[0]});kiln(1.4,3.0,H,1.3);pot(1.6,-2.9,.06,.7);pot(-1.6,-.6,H+.1,.6);pot(1.2,-1.4,H+.1,.5)
 pole(2.0,-1.9,H+.9,2.7,['b23a2b','d9822b','7fa6c2']);side(b,'S');lantern(-.05,-.34,2.25);finish()
# ================================================================ Nolasa's public buildings
def tower(b,z0,z1,n=1,par=.5):box_of(b,z0+.1,z1,{f:([0] if n==1 else [-(b[1]-b[0] if f in 'SN' else b[3]-b[2])*.27,(b[1]-b[0] if f in 'SN' else b[3]-b[2])*.27]) for f in 'SENW'},{},par)
def inn_nolasa():
 """Noluth · the caravan inn of Nolasa: three brick boxes stepped up from the gate, low wings with roof terraces, a goods counter under a wide awning"""
 b=(-3.6,2.3,-6.97,4.97);w=(-10.4,-3.6,-.4,5.2);e=(2.3,9.1,-.4,5.2);H=3.55;Hw=3.25
 box_of(w,0,Hw,{'S':[-2.2,0,2.2],'N':[-2.2,0,2.2],'W':[-1.4,1.4]});box_of(e,0,Hw,{'S':[-2.0,0,2.0],'N':[0,2.2],'E':[-1.4,1.4]},{'N':-2.27})
 side(e,'N');lift(.22,cartdoor,-2.27,1.2);box(-2.27,-.45,.11,1.9,.85,.22,B2[1])
 box_of(b,0,H,{'S':[-2.15,2.15],'E':[-4.6,-2.4,-.4],'N':[-1.5,1.5],'W':[4.4,2.2,.2]},{'S':0})
 m=(-3.6,2.3,-4.4,4.97);tower(m,H,H+2.75,2);t=(-3.1,1.8,-1.4,4.4);tower(t,H+2.75,H+5.35,2);kiln(-2.2,3.6,H+5.35,1.2,.9)
 innsteps([B[0],B[2],B[3]],B2[0]);side(b,'S');lift(.43,cartdoor,0,1.75,2.25)
 side(m,'S');sign(0,H+1.75,'inn','b23a2b',BM[0],BRASS,-.34,.62)
 for k in (-1,1):side(b,'S');lantern(k*1.35,-.34,2.75);awning(k*2.15,1.3,3.0,.8)
 side(e,'S');awning(0,6.0,3.05,1.75,AW+['7fa6c2','ede3cf'],True);counter(-2.1,2.1,-1.32,DO,LI[0],.95,.80,False,['b23a2b','d9822b','7fa6c2'])
 axis();c=['b23a2b','d9822b','7fa6c2'];pole(-9.9,.1,Hw+.9,3.3,c);pole(8.6,.1,Hw+.9,3.0,c[::-1]);pole(-3.2,-6.5,H+.9,3.2,c);pole(1.9,-6.5,H+.9,3.2,c);pole(1.4,-1.0,H+6.2,2.2,c[:2])
 for x,y,s in ((-7.5,1.5,.8),(-6.8,1.2,.55),(5.5,3.6,.7),(7.2,1.4,.6)):pot(x,y,Hw+.08,s)
 for x,y in ((-8.2,3.2),(6.2,2.0)):   # roof tables under a cloth: guests sleep and eat up here
  lift(Hw+.06,table,x,y,DO,.9,1.7)
 cask(-4.03,-7.42);cask(2.87,-7.24);bigpot(-3.0,-7.56,'b0653a','6f8f3a');bigpot(1.95,-7.5,'b0653a','6f8f3a');finish()
def shop_nolasa():
 """Noluth · trade house of Nolasa: one long brick box with a cart door, an open goods counter under the awning, an upper room at the back"""
 b=(-5.5,5.5,-3.5,3.5);H=3.45;u=(-5.5,-1.6,-.2,3.5)
 box_of(b,0,H,{'S':[-4.7,-1.1],'E':[-1.7,1.7],'N':[-3.6,-1.2,1.2,3.6],'W':[-1.7,1.7]},{'S':-3.0});tower(u,H,H+2.7);kiln(4.4,2.4,H,1.35)
 side(b,'S');cartdoor(-3.0,1.7);awning(-3.0,2.5,3.25,1.05);shelfwindow(2.3,1.72,3.0,1.35,BM[0],LI[0]);awning(2.3,4.2,3.15,1.35,AW+['7fa6c2','ede3cf']);counter(.55,4.05,-.55,DO,LI[0],.88,.62,False,['b23a2b','7fa6c2','d9822b']);sign(-.35,2.35,'shop','b23a2b',BM[0],BRASS,-.26,.70)
 lantern(-4.05,-.34,2.35);lantern(-1.95,-.34,2.35);axis();pole(-5.0,-3.0,H+.9,3.1,['b23a2b','d9822b','7fa6c2']);pole(5.0,-3.0,H+.9,2.7,['7fa6c2','d9822b'])
 for x,y,s in ((1.4,-.6,.8),(2.1,-1.1,.55),(.4,1.8,.65)):pot(x,y,H+.08,s)
 crates(2.4,1.6,H+.08,3,.55);finish()
def market_nolasa():
 """Noluth · caravan market of Nolasa: a tall brick hall lit from a pierced upper box, its whole east side a striped awning over the counters"""
 b=(-3.6,3.6,-4.6,3.4);H=3.95;u=(-2.4,2.4,-3.2,2.2)
 box_of(b,0,H,{'S':[-2.75,2.75],'E':[-2.8,0,2.8],'N':[-1.6],'W':[-2.8,0,2.8]},{'S':0,'N':1.2});box_of(u,H+.1,H+2.2,{f:[-1.3,1.3] for f in 'SENW'});kiln(-2.9,2.7,H,1.4)
 side(b,'S');lift(.50,cartdoor,0,2.3,2.45)
 side(u,'S');sign(0,H+1.35,'market','b23a2b',BM[0],BRASS,-.32,.66);side(b,'N');cartdoor(1.2,1.2)
 axis()
 for y,z in ((-4.90,.55),(-5.35,.37),(-5.85,.19)):
  for i in range(4):box((i-1.5)*.75,y,z*UP/2,.73,.5,z*UP,pick(B2))
 side(b,'E');awning(0,8.0,3.25,2.95,AW+['7fa6c2','ede3cf'])
 for x in (-3.8,-1.27,1.27,3.8):box(x,-2.9,.98,.14,.14,1.95,BM[0]);ball(x,-2.9,2.0,.10,BRASS)
 for a,c in ((-3.75,-1.25),(-1.15,1.65),(1.75,3.75)):counter(a,c,-2.35,DO,LI[0],.95,.66,False,['b23a2b','d9822b','7fa6c2'])
 axis();c=['b23a2b','d9822b','7fa6c2'];pole(-3.1,-4.1,H+.9,3.2,c);pole(3.1,-4.1,H+.9,3.2,c);pole(0,1.6,H+3.1,2.2,c[:2]);side(b,'S')
 for k in (-1,1):lantern(k*1.65,-.34,2.95)
 finish()
def hall_nolasa():
 """Noluth · contract hall of Nolasa: three boxes stepped to a watch room, a contract pennant at every corner"""
 b=(-3.0,3.0,-3.3,3.3);m=(-2.5,2.5,-2.3,3.3);t=(-1.6,1.6,-.9,2.6);H=3.65
 box_of(b,0,H,{'S':[-2.1,2.1],'E':[-1.8,1.8],'N':[-1.4,1.4],'W':[-1.8,1.8]},{'S':0});tower(m,H,H+2.7,2);tower(t,H+2.7,H+5.1,1);kiln(-2.0,2.75,H+2.7,1.3,.7)
 hallsteps([B[0],B[2],B[3]],B2[0]);side(b,'S');lift(.50,cartdoor,0,1.6,2.25);side(m,'S');sign(0,H+1.65,'hall','b23a2b',BM[0],BRASS,-.34,.66);axis();c=['b23a2b','d9822b','7fa6c2']
 for k in (-1,1):pole(k*2.55,-2.85,H+.9,2.6,c[::k]);side(b,'S');lantern(k*1.3,-.34,2.75);axis()
 pole(0,2.1,H+6.0,2.6,c);finish()
