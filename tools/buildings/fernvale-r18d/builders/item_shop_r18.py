"""Fernvale item shop (ร้านไอเทม) at the R18 master standard: body + the five yard props of its plot.
Same footprint, doors, steps and collision as tools/buildings/item_shop.py (rebuild-shop.py checks them for equality);
only the visible form changes: swept roofs with an eyebrow window, curved timbers, coursed stone, canvas awning, goods.
  python3 builders/item_shop_r18.py [shop|display-table|goods-crate|flower-barrel|basket|barrels]"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import item_shop as O
from item_shop import *
from talchor_roof import surface,gable_fill,swept
R.seed(47);rand.seed(47)
ap.wood=wood='71422c';ap.oak=oak='a26136';ap.dark=dark='3c2120'
for k in ('wood','oak','dark'):setattr(O,k,globals()[k])
# the shop keeps the painting's red clay, a step warmer than the bakery and Mira's roof next door
set_tiles('9a4a36 ac5840 b8654a 8f4a3a a95d46 8a4334 b06a4c a05540'.split(),['9c4f38','a6593f','b0674a','74392b'])
pale='e4d6c2 d9c9b2 cdbca4 c4b49a'.split();rock.extend(c for c in pale if c not in rock)   # quoins and thresholds take the stone cell
blueA,blueB='4c6482','445a76';canvasA='dcc698'
def paint(cell,c,fn,*a,**k):
 """draw fn with the texture cell of another material (wall = plaster/cloth, oak = grain, rock = stone), then colour it c"""
 n=len(C);fn(*a,**k)
 for i in range(n,len(C)):
  if C[i]==cell:C[i]=c if isinstance(c,str) else c[(i//4)%len(c)]
def cbox(c,*a,**k):paint(wall,c,box,*a[:6],wall,*a[6:],**k)
def curve(p0,p1,bow,w=.15,h=.17,y=-.1,c=None):
 """a sculpted timber in the wall plane from (x,z) p0 to p1, bowed sideways by bow"""
 (x0,z0),(x1,z1)=p0,p1;L=hypot(x1-x0,z1-z0);nx,nz=-(z1-z0)/L,(x1-x0)/L
 swept(ap,[(x0+(x1-x0)*t+nx*bow*4*t*(1-t),y,z0+(z1-z0)*t+nz*bow*4*t*(1-t)) for t in np.linspace(0,1,9)],w,h,c or wood)
def corbel(x,z,out=.36,h=.42,brass_=True):
 """carved bracket under a beam"""
 swept(ap,[(x,-.05-out*t*t,z-h+h*t**.7) for t in np.linspace(0,1,7)],.17,.15,oak,(1,0,0))
 box(x,-.16,z+.03,.24,.34,.1,wood)
 if brass_:gem(x,-.35,z+.03,.035,brass)
def upper18(L,posts,braces=()):
 box(0,-.11,FL,L+.24,.28,.28,wood);box(0,-.23,FL-.17,L+.2,.09,.09,oak);box(0,-.24,FL+.13,L+.2,.07,.05,edge)
 box(0,-.1,H-.08,L+.22,.25,.22,wood)
 for x in posts:
  box(x,-.09,(FL+H)/2,.23,.24,H-FL,pick([wood,dark]))
  for z in (FL+.28,H-.32):gem(x,-.225,z,.022,brass)
 for x0,x1,up in braces:
  z0,z1=(FL+.12,H-.18) if up else (H-.18,FL+.12);curve((x0,z0),(x1,z1),.13*(1 if (x1>x0)==bool(up) else -1))
def ground18(L,posts,holes=(),h=.94):
 stonewall(L,h,holes)
 for a,b in spans(L,[(p,q) for p,q,_,_ in holes]):
  box((a+b)/2,-.12,h+.06,b-a+.05,.3,.17,wood);box((a+b)/2,-.25,h+.12,b-a+.04,.06,.05,edge)
 for x in posts:box(x,-.09,(h+FL)/2,.24,.25,FL-h,pick([wood,dark]))
def spans(L,cuts):
 x=-L/2
 for a,b in sorted(cuts):
  if a>x:yield x,min(a,L/2)
  x=max(x,b)
 if x<L/2:yield x,L/2
def patches(pts):
 """bare rubble showing through the plaster: a small cluster of stones"""
 for x,z,s in pts:
  for i in range(5):
   u,v=[(-.26,-.09),(.05,-.12),(.29,-.05),(-.12,.11),(.17,.12)][i]
   box(x+u*s,-.035,z+v*s,.27*s,.085,.18*s,pick(rock[:5]))
def vine(x,z0,z1,w=.34,sway=.15):
 """climbing stem with leaves: denser at the foot"""
 n=int((z1-z0)/.33)
 for j in range(n):
  z=z0+j*.33;t=j/max(1,n-1)
  flowers(x+sway*sin(j*1.37),-.22-.02*sin(j),z,w*(1.15-.55*t)+.08*sin(j*2.1)**2)
def corner_eaves(L,xs):
 for x in xs:corbel(x,H-.24,.40,.46)
def awning18(x0,x1,z,out=1.45,drop=.62):
 """heavy canvas on a wooden bar: every stripe is one curved sheet with folds, a hem and a scalloped valance"""
 n=round((x1-x0)/.62);sw=(x1-x0)/n;NV=9;NU=4
 def P(u,v):   # u along the wall, v 0..1 outward
  bay=(u-x0)/(x1-x0)*4;belly=.045*sin(pi*(bay%1))
  return (u,-out*v,z-drop*(.55*v+.45*v*v)-(.05+belly)*sin(pi*v)+.012*sin(u*9.1)*v)
 box((x0+x1)/2,-.1,z+.05,x1-x0+.34,.2,.2,wood);box((x0+x1)/2,-.21,z+.12,x1-x0+.34,.05,.05,edge)
 for i in range(n):
  a=x0+i*sw;col=[blueA,blueB][(i//2)%2] if i%2==0 else canvasA;st=len(C);
  def q(p,uv):   # cloth: the atlas' plain cell (the plaster cell brings cracks); folds and shading come from the mesh
   face(canvasA,*p)
  for j in range(NV):
   for k in range(NU):
    s0,s1,t0,t1=k/NU,(k+1)/NU,j/NV,(j+1)/NV
    top=[P(a+sw*s0,t0),P(a+sw*s0,t1),P(a+sw*s1,t1),P(a+sw*s1,t0)];uv=[(s0,t0),(s0,t1),(s1,t1),(s1,t0)]
    q(top,uv);q([(x,y,zz-.035) for x,y,zz in top[::-1]],uv[::-1])
  m=8   # valance: a hanging scallop with a turned hem
  for k in range(m):
   s0,s1=k/m,(k+1)/m
   def low(s):return .20+.21*sin(pi*s)**.8
   for d in (0,.028):
    p0,p1=P(a+sw*s0,1),P(a+sw*s1,1);w0,w1=.03*sin(pi*s0),.03*sin(pi*s1)
    q([(p0[0],p0[1]-d-w0*.3,p0[2]),(p0[0],p0[1]-d-w0,p0[2]-low(s0)),(p1[0],p1[1]-d-w1,p1[2]-low(s1)),(p1[0],p1[1]-d-w1*.3,p1[2])],[(s0,.8),(s0,1),(s1,1),(s1,.8)])
  for i_ in range(st,len(C)):
   f=1+.05*sin(V[i_][2]*7+i*2.3)-.05*(i%3);C[i_]=''.join('%02x'%int(min(255,int(col[h:h+2],16)*f)) for h in (0,2,4))
  st=len(C)
  for k in range(m):   # hem
   s0,s1=k/m,(k+1)/m;p0,p1=P(a+sw*s0,1),P(a+sw*s1,1)
   l0,l1=.20+.21*sin(pi*s0)**.8,.20+.21*sin(pi*s1)**.8
   q([(p0[0],p0[1]-.045,p0[2]-l0+.035),(p0[0],p0[1]-.045,p0[2]-l0-.008),(p1[0],p1[1]-.045,p1[2]-l1-.008),(p1[0],p1[1]-.045,p1[2]-l1+.035)],[(0,0),(0,.1),(1,.1),(1,0)])
  for i_ in range(st,len(C)):C[i_]='cdb98e' if i%2==0 else '34507a'
 zb=z-drop
 box((x0+x1)/2,-out+.05,zb-.07,x1-x0+.22,.11,.11,wood)
 for k in (x0-.1,x1+.1):cyl(k,-out+.05,zb-.07,.09,.14,oak,10);gem(k,-out+.05,zb+.02,.055,brass)
 for k in np.linspace(x0+.08,x1-.08,5):   # curved timber arms carry the bar
  swept(ap,[(k,-.08-(out-.1)*t,z-1.02+(1.02-drop-.12)*t**.62) for t in np.linspace(0,1,9)],.085,.1,oak,(1,0,0))
 return zb,out
def hang(x,y,z,kind):
 """things hung under the awning bar: herb bundle, gourd, small sack, copper pan"""
 box(x,y,z-.1,.02,.02,.24,iron)
 if kind=='herb':
  for i in range(9):
   a=i*.7;face(pick(leaves),(x,y,z-.18),(x+.05*cos(a)-.02,y+.05*sin(a),z-.4),(x+.10*cos(a),y+.10*sin(a),z-.56-.04*(i%3)),(x+.05*cos(a)+.03,y+.05*sin(a),z-.4))
  cyl(x,y,z-.2,.035,.05,straw,8)
 elif kind=='gourd':
  paint(rock[0],'d8c08a',cyl,x,y,z-.3,.06,.16,rock[0],12,1.3);paint(rock[0],'d8c08a',cyl,x,y,z-.45,.13,.16,rock[0],14,.62);paint(rock[0],'cdb27a',cyl,x,y,z-.56,.09,.08,rock[0],14,1.45)
 elif kind=='pan':
  paint(rock[0],'b8743a',cyl,x,y,z-.42,.15,.05,rock[0],18);box(x,y,z-.22,.03,.02,.24,iron)
 else:sack(x,y,.11) if False else paint(wall,'d8c49a',cyl,x,y,z-.36,.10,.26,wall,12,.45)
# ---- goods: same assortment, now in plaster / grain / stone cells so nothing reads as flat plastic ----
def basketware(x,y,z,r,h,c='c9a04c',n=18):
 """woven basket: alternating wefts round upright stakes, rolled rim"""
 rows=max(3,round(h/.055))
 for j in range(rows):
  t=(j+.5)/rows;rad=r*(.80+.20*t)
  for i in range(n):
   a,b=i*tau/n,(i+1)*tau/n;o=.012*(1 if (i+j)%2 else -1)
   def q(an,zz):return (x+(rad+o)*cos(an),y+(rad+o)*sin(an),zz)
   lo,hi=z+j*h/rows,z+(j+1)*h/rows+.006
   face('8a6a3c' if (i+j)%5==0 else 'd9b35a',q(a,lo),q(b,lo),q(b,hi),q(a,hi))
 for i in range(n):
  a,b=i*tau/n,(i+1)*tau/n;zz=z+h
  for r0,r1,z0,z1 in ((1.05,1.09,0,.03),(1.09,.93,.03,.035),(.93,.90,.035,-.03)):
   face('d7a868',*[(x+r*k*cos(t),y+r*k*sin(t),zz+dz) for k,t,dz in ((r0,a,z0),(r0,b,z0),(r1,b,z1),(r1,a,z1))])
 cyl(x,y,z+h*.55,r*.86,h*.2,'5b3f24',n)
def heap(x,y,z,r,cols,s=.055,n=22):
 for i in range(n):
  a=i*2.4;d=r*sqrt((i+.5)/n);c=pick(cols)
  px,py,pz=x+d*cos(a),y+d*sin(a),z+(1-(d/r)**2)*r*.42
  paint(rock[0],c,cyl,px,py,pz-s*.35,s*.72,s*.7,rock[0],8,1.32);paint(rock[0],c,cyl,px,py,pz+s*.3,s*.95,s*.62,rock[0],8,.45)
def goods18(x0,x1,y,z,depth=.32):
 x=x0+.09
 while x<x1-.14:
  k=R.random()
  if k<.26:
   r=rr(.08,.115);h=rr(.17,.27);c=pick(['a8623c','8d8f86','c9b48a','87543a','6c8583'])
   paint(rock[0],c,cyl,x+r,y-depth/2,z+h*.35,r*.86,h*.7,rock[0],12,1.16);paint(rock[0],c,cyl,x+r,y-depth/2,z+h*.82,r,h*.26,rock[0],12,.72)
   cyl(x+r,y-depth/2,z+h+.012,r*.74,.045,oak,12);x+=2*r+.05
  elif k<.48:
   for i in range(R.randint(2,3)):
    c=pick(['567fa6','a2494c','618f55','c9a548','80598f','4a8583']);h=rr(.13,.18);yy=y-depth/2+rr(-.05,.05)
    cyl(x+.055,yy,z+h/2,.052,h,c,10,.86);cyl(x+.055,yy,z+h+.03,.045,.06,c,10,.45);cyl(x+.055,yy,z+h+.08,.02,.06,c,8);gem(x+.055,yy,z+h+.12,.022,oak);x+=.12
   x+=.03
  elif k<.70:
   for i in range(R.randint(2,3)):cbox(pick(['98453a','4a6286','55713f','bd9448','6d4a68','c9b78f']),x+.13+rr(-.01,.01),y-depth/2,z+.055+i*.105,.25,depth*.72,.1)
   x+=.31
  elif k<.86:
   basketware(x+.16,y-depth/2,z,.15,.13,n=14);heap(x+.16,y-depth/2,z+.13,.11,[pick(FRUIT),pick(FRUIT)],.045,9);x+=.37
  else:
   box(x+.15,y-depth/2,z+.09,.28,depth*.75,.18,oak);box(x+.15,y-depth/2,z+.2,.3,depth*.8,.06,wood);box(x+.15,y-depth/2-depth*.4,z+.15,.06,.03,.09,brass);x+=.35
def bay18(x0,x1,z0,z1,shelves=3):
 w=x1-x0;xc=(x0+x1)/2;m=max(3,round(w/.22))
 for i in range(m):box(x0+(i+.5)*w/m,-.035,(z0+z1)/2,w/m-.012,.05,z1-z0,dark)
 for i in range(shelves):
  z=z0+.33+i*(z1-z0-.38)/shelves
  box(xc,-.21,z,w-.04,.37,.06,oak);box(xc,-.4,z-.025,w-.02,.04,.09,edge)
  goods18(x0+.03,x1-.03,-.04,z+.03,.34)
 for k in (x0,x1):box(k,-.2,(z0+z1)/2,.12,.4,z1-z0+.1,wood)
 box(xc,-.22,z1+.05,w+.24,.42,.14,wood);swept(ap,[(x0+w*t,-.4,z1-.02-.0+(-.13*(2*t-1)**2)) for t in np.linspace(0,1,11)],.07,.16,oak)
 box(xc,-.3,z0-.12,w+.24,.64,.13,oak);box(xc,-.62,z0-.1,w+.26,.05,.09,edge)
 m=max(3,round(w/.26))
 for i in range(m):box(x0+(i+.5)*w/m,-.2,z0-.46,w/m-.014,.42,.54,pick([wood,'965027',oak]))
def fbox18(x,y,z,w,trail=3):
 box(x,y-.17,z,w,.33,.24,oak);box(x,y-.35,z+.1,w+.08,.05,.07,edge);box(x,y-.35,z-.08,w+.04,.04,.09,wood)
 for k in (-1,1):swept(ap,[(x+k*(w/2-.14),y-.3*t,z-.42+.32*t**.6) for t in np.linspace(0,1,6)],.075,.09,wood,(1,0,0))
 n=max(3,round(w/.27))
 for j in range(n):flowers(x-w/2+.12+j*(w-.24)/(n-1),y-.2,z+.21+.05*(j%2),.40)
 for j in range(trail):
  u=x-w/2+.16+j*(w-.32)/max(1,trail-1)
  for d in range(1+(j*7)%3):flowers(u+.05*sin(d*2+j),y-.35,z-.05-.17*d,.27-.04*d)
def quoins18(x,y,z0,z1,ax=1):
 z=z0;i=0
 while z<z1-.05:
  hh=min(rr(.34,.43),z1-z);l=.66 if i%2 else .40;e=.40 if i%2 else .66
  box(x-ax*l/2,y+.17,z+hh/2,l,.50,hh-.028,pick(pale));box(x-ax*.2,y-.08+e/2,z+hh/2,.46,e,hh-.028,pick(pale))
  z+=hh;i+=1
def chimney(cx,cy,z,top,CW):
 i=0
 while z<top-.05:
  hh=min(rr(.25,.35),top-z);k=1+.10*max(0,1-(top-z)/3.4)*0
  for side in range(4):
   n=3 if (i+side)%2 else 2;xs=[-CW/2]+[(-.5+(j+1)/n)*CW+rr(-.05,.05) for j in range(n-1)]+[CW/2]
   for a,b in zip(xs,xs[1:]):
    u,v,w=(a+b)/2,-CW/2+.06,b-a-.025;px,py,dx,dy=[(u,v,w,.19),(-v,u,.19,w),(-u,-v,w,.19),(v,-u,.19,w)][side]
    box(cx+px*k,cy+py*k,z+hh/2,dx,dy,hh-.025,pick(pale+rock[:2]))
  box(cx,cy,z+hh/2,CW-.18,CW-.18,hh,rock[0]);z+=hh;i+=1
 for dz,g,h in ((.05,.16,.12),(.17,.30,.13),(.27,.12,.08)):
  for a in (-1,1):
   for b in (-1,1):box(cx+a*(CW+g)/4,cy+b*(CW+g)/4,z+dz,(CW+g)/2-.015,(CW+g)/2-.015,h,pick(pale))
 for k in (-1,1):
  px=cx+k*.27;z0=z+.3
  paint(rock[0],'b56a45',cyl,px,cy,z0+.08,.21,.18,rock[0],18,.88);paint(rock[0],'b56a45',cyl,px,cy,z0+.34,.18,.36,rock[0],18,.9)
  paint(rock[0],'a35b3a',cyl,px,cy,z0+.55,.17,.09,rock[0],18,1.25);cyl(px,cy,z0+.6,.14,.02,'2a1d18',14)
 fx('smoke',cx+.26,cy,13.0/1.109 if False else top+.8,r=.4)
def sign18(x,y,z,out=1.9):
 """wrought bracket and a carved board (sack and bottle on blue), like the painting's"""
 box(x-out/2,y,z,out,.07,.075,iron);box(x-.03,y,z-.32,.08,.12,1.1,iron)
 swept(ap,[(x-.06-out*.62*sin(t*pi/2),y,z-.78*cos(t*pi/2)) for t in np.linspace(0,1,14)],.055,.06,iron)
 for cx,cz,r,s in ((x-.42,z-.22,.15,1),(x-.80,z-.13,.09,-1),(x-out-.02,z+.10,.1,1)):   # scrolls
  swept(ap,[(cx+s*r*(1-t*.75)*cos(t*8.4),y,cz+r*(1-t*.75)*sin(t*8.4)) for t in np.linspace(0,1,22)],.035,.035,iron)
 gem(x-out-.02,y,z,.06,brass);bx=x-out*.62
 for k in (-1,1):
  for j in range(4):gem(bx+k*.36,y,z-.08-.07*j,.028,iron)
 def outline(g):return [(bx+(.60+g)*u,z-.95+v) for u,v in [(-1,-.56-g),(1,-.56-g),(1,.36+g)]+[(cos(t),.40+g+.17*sin(t)) for t in np.linspace(.35,pi-.35,9)]+[(-1,.36+g)]]
 for g,d,c in ((.09,.075,wood),(.035,.095,oak)):solid(*[[(u,y+q,v) for u,v in outline(g)] for q in (d,-d)],c)
 st=len(C);solid(*[[(u,y+q,v) for u,v in outline(-.03)] for q in (.105,-.105)],wall)
 for i in range(st,len(C)):C[i]='355273'
 for k in (-1,1):
  yy=y+k*.13
  paint(wall,'dcc79c',cyl,bx-.16,yy,z-1.16,.20,.20,wall,14,1.08);paint(wall,'dcc79c',cyl,bx-.16,yy,z-.97,.215,.2,wall,14,.5);paint(wall,'cdb585',cyl,bx-.16,yy,z-.82,.09,.1,wall,12,1.5)
  cyl(bx-.16,yy,z-.87,.105,.035,'8a6a3c',12)
  cyl(bx+.24,yy,z-1.15,.105,.2,'7fa7c4',12,.95);cyl(bx+.24,yy,z-.99,.10,.12,'7fa7c4',12,.4);cyl(bx+.24,yy,z-.88,.04,.12,'7fa7c4',8);gem(bx+.24,yy,z-.8,.04,oak)
  for j in range(4):gem(bx+(.48 if j%2 else -.48),y+k*.115,z-(.72 if j<2 else 1.42),.03,brass)
def shop18():
 axis();box(0,0,H/2,HX,HY,H,wall);place("wall",0,0,HX+.3,HY+.3)
 RW,RD,RZ=HY+1.0,HX+1.0,H-.12;brow=(-1,-1.75,1.28,1.72)
 axis(0,0,1);mp=surface(ap,RW,RD,RZ,S,.395,[brow],HY/2);RT=mp.height(1,0,0)
 for e in (-1,1):
  axis(e*HX/2,0,1 if e>0 else 3);gable_fill(ap,HY,H,mp,-HX/2)
 # cross gable, a little lower than the main ridge
 axis();box(CGX,-HY/2-CP/2,H/2,CGW,CP+.02,H,wall);place("wall",CGX,-HY/2-CP/2,CGW+.3,CP+.3)
 y0,y1=-HY/2-CP-.62,-.25;cy=(y0+y1)/2;GS=.97
 axis(CGX,cy,0);cp=surface(ap,CGW+.95,y1-y0,H-.14,GS,.375,(),CGW/2)
 GY=-HY/2-CP
 # ---- front (-y) : cross gable face ----
 axis(CGX,GY,0);gable_fill(ap,CGW,H,cp,GY-cy)
 ground18(CGW,[-CGW/2,-1.45,-1.0,.62,.75,CGW/2],[(-1.25,.85,0,3),(-2.35,-1.4,.55,3),(.75,2.35,.5,3)])
 upper18(CGW,[-CGW/2,-1.32,1.32,CGW/2],[(-CGW/2+.08,-1.36,1),(CGW/2-.08,1.36,1)])
 shop_door(-.2,0);lamp(.85,-.5,2.3)
 bay18(-2.2,-1.5,.95,2.75,3);bay18(.92,2.25,.85,2.75,3)
 bwin(0,0,FL+1.28,1.12,'roof');fbox18(0,-.24,FL+.60,1.62,4)
 lamp(-2.0,-.5,2.75)
 patches([(-1.85,FL+.75,.8),(1.95,FL+1.75,.7)])
 for x in (-CGW/2+.05,CGW/2-.05):corbel(x,H-.18,.46,.5)
 curve((-.62,H+.35),(.62,H+.35),.16,.1,.12,-.12,oak)
 zb,out=awning18(CG0-CGX+.1,CGW/2+.02,FL+.36,1.38,.95)
 for x,k in ((-2.05,'herb'),(1.0,'gourd'),(1.55,'herb'),(2.0,'pan')):hang(x,-out+.1,zb-.1,k)
 axis();finial(CGX,y0-.03,cp.height(1,0,-(y1-y0)/2)+.1,1.25)
 # ---- main front, right of the cross gable ----
 FX=(CG1+HX/2)/2;FW=HX/2-CG1;axis(FX,-HY/2,0)
 ground18(FW,[-FW/2,-.45,1.75,FW/2],[(-FW/2+.1,1.8,.5,3)])
 upper18(FW,[-FW/2,-1.2,.55,1.65,FW/2],[(-1.12,-.35,1),(FW/2-.1,1.78,1)])
 bay18(-FW/2+.25,-.55,.85,2.75,3);bay18(-.35,1.65,.85,2.75,3)
 bwin(4.4-FX,0,1.95,.62,'roof',True);lamp(3.95-FX,-.5,2.3)
 bwin(1.55-FX-.0,0,FL+1.18,.62,'roof');fbox18(1.55-FX,-.24,FL+.62,1.05,3)
 patches([(3.3-FX,FL+.8,.85),(4.55-FX,FL+1.7,.6),(-.05-FX+.35,FL+1.6,.55)])
 zb,out=awning18(-FW/2-.02,3.72-FX,FL+.36,1.38+CP,.95+.0)
 for x,k in ((-1.9,'gourd'),(-1.25,'herb'),(-.1,'sack'),(.5,'herb'),(1.0,'gourd')):hang(x,-out+.1,zb-.1,k)
 axis();box(CG1,-HY/2-CP/2,H/2,.26,CP+.24,H,wood)
 box(CG0-.02,GY+.17,(H+.9)/2,.27,CP+.24,H-.9,wood)   # the corner the camera looks at: post on a stone foot
 z=0
 while z<.9:
  box(CG0-.03,GY+.13,z+.15,.42,CP+.22,.275,pick(pale));z+=.3
 axis(0,-HY/2,0)
 for x in (.75,2.35,3.75,5.02):corbel(x,H-.22,.42,.46)
 for z in (1.0,2.5,3.9):box(HX/2-.12,-.42,z,.2,.14,.06,iron)   # copper downpipe
 cyl(HX/2-.12,-.46,H/2-.35,.075,H-.85,copper,12);cyl(HX/2-.12,-.46,H-.62,.12,.24,copper,12,.62);cyl(HX/2-.12,-.56,.13,.1,.22,copper,12)
 # flower box on the sill of the eyebrow window
 axis(1.75,-HY/2-.10,0);fbox18(0,0,H-.40,1.15,0)
 # ---- the gable with the side door (+x) ----
 axis(HX/2,0,1)
 ground18(HY,[-.15,1.4,HY/2],[(-1.65,-.05,0,3)]);upper18(HY,[-HY/2,-1.55,-.35,.98,HY/2],[(-HY/2+.1,-1.62,1),(HY/2-.1,1.05,1)])
 quoins18(-HY/2+.62,0,0,FL-.12);side_door(-.85,0)
 bwin(.32,0,FL+1.22,.95,'roof');fbox18(.32,-.24,FL+.56,1.5,4)
 bwin(2.25,0,1.95,.6,'roof',True);bwin(0,0,H+1.0,.5,'roof',False);lamp(-1.75,-.5,2.4)
 patches([(2.0,FL+.7,.9),(-2.3,FL+1.75,.7),(.75,1.5,.7)])
 for x in (-HY/2+.08,HY/2-.08):corbel(x,H-.2,.42,.48)
 vine(1.55,.3,3.0,.42);vine(2.95,.2,4.7,.36)
 # ---- back (+y) ----
 axis(0,HY/2,2)
 ground18(HX,[-HX/2,-2.9,-.6,1.6,3.6,HX/2],[(-4.75,-3.25,0,3)])
 upper18(HX,[-HX/2,-3.3,-1.7,.6,2.2,HX/2],[(-3.22,-2.95,1),(.68,.95,1),(HX/2-.1,3.6,1)])
 bwin(-1.75,0,1.95,.8,'roof',True);bwin(2.6,0,1.95,.8,'roof',True)
 bwin(-2.5,0,FL+1.22,.72,'roof');bwin(1.4,0,FL+1.22,.72,'roof');fbox18(1.4,-.24,FL+.62,1.15,3)
 side_door(-4.0,0,1.0,2.1);site['doors'][-1]['role']='back'
 for x in (-4.9,-2.5,0,2.5,4.9):corbel(x,H-.22,.42,.46)
 patches([(3.6,FL+1.0,.9),(-.5,FL+.8,.8),(.6,1.6,.7)]);vine(4.6,.2,4.4,.45);vine(.15,.2,2.6,.38)
 # ---- the gable with the hanging sign (-x), the one the map camera sees lower left ----
 axis(-HX/2,0,3)
 ground18(HY,[-HY/2,-.05,HY/2]);upper18(HY,[-HY/2,-1.3,1.3,HY/2],[(-HY/2+.1,-1.38,1),(HY/2-.1,1.38,1)])
 bwin(1.42,0,1.95,.75,'roof',True);bwin(-1.5,0,1.95,.75,'roof',True)
 bwin(0,0,FL+1.25,.95,'roof');fbox18(0,-.24,FL+.58,1.5,4);bwin(0,0,H+1.0,.5,'roof',False)
 for x in (-HY/2+.08,HY/2-.08):corbel(x,H-.2,.42,.48)
 for x0,x1 in ((-HY/2+.1,-2.42),(HY/2-.1,2.42)):curve((x0,1.15),(x1,FL-.2),.12*(1 if x0<0 else -1))
 patches([(-2.2,FL+.7,.85),(2.15,FL+1.8,.7),(-.02,1.55,.55)])
 vine(-2.72,.2,4.9,.44);vine(.0,.15,2.5,.36)
 axis();sign18(-HX/2-.12,GY+.2,FL+1.45,1.9)
 chimney(2.6,.75,H,RT+1.15,1.1)
 fxs=site.get('fx',[])
 for f in fxs:
  if f['type']=='smoke':f['z']=round((RT+2.2)*1.109,4)
 axis()
# ---------------- yard props ----------------
def turned(x,y,h,r=.055):
 for z,q,k in ((.05,.9,1.1),(h*.25,1.0,.8),(h*.5,.75,1.2),(h*.78,1.15,.8),(h-.06,1.25,1)):cyl(x,y,z,r*q,h*.27,wood,10,k)
def table18():
 axis()
 for i in range(4):box(rr(-.015,.015),-.285+i*.19,.83,1.74,.18,.075,pick([oak,'965027','ae6532']))
 for k in (-1,1):
  box(k*.76,0,.77,.09,.72,.09,wood)
  for j in (-1,1):turned(k*.7,j*.27,.74)
  box(k*.7,0,.22,.07,.56,.08,wood)
 box(0,0,.22,1.36,.07,.09,wood);curve((-.62,.70),(.62,.70),-.12,.06,.09,-.34,oak)
 cbox(blueA,-.02,0,.872,.62,.80,.014);cbox('d9c9a0',-.02,-.403,.80,.62,.014,.16);cbox(blueB,-.02,-.411,.74,.62,.014,.03)
 for x,cs in ((-.55,['d9812f','e0913a','cf7526']),(0,['b5392b','a83026','c04a34']),(.55,['a9ad42','bcb551','8f9c3a'])):
  basketware(x,0,.87,.25,.17);heap(x,0,1.04,.2,cs,.062,20)
 for i in range(5):paint(rock[0],pick(['b5392b','d9812f']),cyl,rr(-.7,.7),rr(-.3,-.24),.9,.045,.06,rock[0],8,.7)
 place("table",0,0,1.8,.85)
def slatcrate(x,y,z,w,d,h):
 for k in (-1,1):
  for i in range(3):
   zz=z+h*(i+.5)/3
   box(x,y+k*d/2,zz,w,.045,h/3-.022,pick([oak,'965027','ae6532']));box(x+k*w/2,y,zz,.045,d,h/3-.022,pick([oak,'965027']))
  for j in (-1,1):
   box(x+k*(w/2-.02),y+j*(d/2-.02),z+h/2,.10,.10,h+.03,wood)
   for q in (.2,.8):gem(x+k*(w/2-.05),y+j*(d/2+.035),z+h*q,.016,iron)
 box(x,y,z+.03,w-.04,d-.04,.05,dark);box(x,y,z+h*.55,w-.08,d-.08,.05,'5b3f24')
def goodscrate18():
 axis();slatcrate(0,0,0,.80,.78,.60)
 for i,c in enumerate(('98453a','4a6286','c9b78f','55713f')):
  for j in range(2):cbox(c,-.27+i*.18,rr(-.03,.03),.47+j*.085,.165,.60,.08,rr(-.05,.05))
 slatcrate(.06,.06,.66,.50,.44,.34)
 for i in range(4):
  c=['567fa6','a2494c','618f55','c9a548'][i];x,y=-.07+.13*(i%4)*.8,.04+.07*(i%2)
  cyl(x,y,.98,.05,.2,c,10,.85);cyl(x,y,1.10,.04,.05,c,10,.45);gem(x,y,1.15,.026,oak)
 place("crate",0,0,.85,.85)
def flowerbarrel18():
 axis();barrel(0,0,.74);site['blocks'][-1]['r']=.42
 for z in (.10,.60):
  for i in range(6):gem(.40*cos(i*tau/6),.40*sin(i*tau/6),z,.018,brass)
 cyl(0,0,.735,.31,.03,'5b3f24',18)
 for i in range(13):
  a=i*2.4;d=.30*sqrt((i+.5)/13);flowers(d*cos(a),d*sin(a),.86+.34*(1-(d/.3)**2)+rr(0,.05),.36)
 for i in range(6):
  a=i*tau/6+.4;flowers(.36*cos(a),.36*sin(a),.68-.08*(i%3),.24)
def basket18():
 axis();basketware(0,0,0,.27,.36,n=22)
 swept(ap,[(.27*cos(t),0,.36+.33*sin(t)) for t in np.linspace(0,pi,15)],.04,.045,oak)
 for i,c in enumerate(('c9b78f','4a6286','98453a')):cbox(c,rr(-.02,.02)-.03+i*.05,0,.36+i*.035,.32,.24,.06,.12-.1*i)
 
 for i in range(3):place("basket",0,0,.3)   # the game's site lists it three times; kept equal
def barrels18():
 axis();barrel(-.38,0,1.05);barrel(.4,.15,1.0)
 for x,y,h in ((-.38,0,1.05),(.4,.15,1.0)):
  for i in range(5):box(x-.24+i*.12,y,h+.0,.112,2*sqrt(max(.01,.33**2-(-.24+i*.12)**2)),.035,pick([oak,'965027']))
  for z in (.07,.3,.7,.93):gem(x+.06,y-.40-.03*sin(z*pi),z*h,.02,brass)
  cyl(x+.12,y-.05,h+.03,.035,.05,dark,10)
PARTS18={'shop':(shop18,'building-shop-fv'),'display-table':(table18,'shop-display-table'),'goods-crate':(goodscrate18,'shop-goods-crate'),
 'flower-barrel':(flowerbarrel18,'shop-flower-barrel'),'basket':(basket18,'shop-basket'),'barrels':(barrels18,'shop-barrels')}
if __name__=='__main__':
 fn,out=PARTS18[sys.argv[1] if len(sys.argv)>1 else 'shop'];fn();emit(out,'Fernvale item shop R18 · '+out)
