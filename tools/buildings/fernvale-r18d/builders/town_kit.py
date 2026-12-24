"""Parts shared by the town pieces and forges of the realms outside Talchor (24 Dec 2026 · town_nul, town_nir, town_nol, town_ura, town_pal).
The town centres come from the drawn plans of js/town3d/layouts/realms.js; colours, walls and roofs from each realm's own file (realm_*.py).
Heights are builder units (GLB = z × 1.109) · water lies at GLB −0.35 · a deck() is where people walk over water or up a plinth."""
from realm_kit import *
WATER=-.316;EMBER=['ffbc39','ffbc39','e06030','c84a24','3a3032','2a2426'];STEEL,WORN='504943','85807a';ROPE='cdb585';OAKS=timber('96602f','a56c38','8a552a')
def deck(x,y,w,d,z):place('floor',x,y,w,d,z)
def disk(x,y,z0,z1,r,cols,n=None,b=.55,top=None):
 """a round step of single stones"""
 n=n or max(8,round(r*tau/.75))
 for i in range(n):
  a,c=i*tau/n+.012/r,(i+1)*tau/n-.012/r;q=[((r+rr(-.01,.01))*cos(a),r*sin(a)),(r*cos(c),r*sin(c)),((r-b)*cos(c),(r-b)*sin(c)),((r-b)*cos(a),(r-b)*sin(a))]
  solid([(x+u,y+v,z0) for u,v in q],[(x+u,y+v,z1) for u,v in q],pick(cols))
 if top:turned(FLAT(x,y,z0),[(r-b+.03,(z1-z0)*.94),(0,(z1-z0)*.94)],top,28)
def paving(x0,x1,y0,y1,z,cols,s=.62,h=.12):
 """flags in courses, z = top"""
 y=y0
 while y<y1-.05:
  d=min(rr(.85,1.15)*s,y1-y);d=y1-y if y1-y-d<.25 else d;x=x0
  while x<x1-.05:w=rr(.85,1.5)*s;w=x1-x if x1-x-w<.3 else w;box(x+w/2,y+d/2,z-h/2+rr(-.006,.006),w-.02,d-.02,h,pick(cols));x+=w
  y+=d
def link(p,q,r,t,c,flat):
 """one chain link from p to q; every second one lies flat"""
 p,q=np.array(p),np.array(q);u=(q-p)/np.linalg.norm(q-p);s=np.cross(u,(0,0,1));s=s/np.linalg.norm(s);v=s if flat else np.cross(s,u);L=np.linalg.norm(q-p)/2+t*.9;m=(p+q)/2
 pts=[m+u*(k*(L-r)+r*cos(a)*k)+v*r*sin(a)*k for k,a0 in ((1,-pi/2),(-1,-pi/2)) for a in np.linspace(a0,a0+pi,6)];pts.append(pts[0]);n=np.cross(u,v)
 bar([tuple(x) for x in pts],t,t,c,tuple(n))
def bigchain(f,x0,x1,step,r,t,col):
 """a harbour chain along x on the curve z = f(x)"""
 n=round((x1-x0)/step)
 for i in range(n):a,b=x0+(x1-x0)*i/n,x0+(x1-x0)*(i+1)/n;link((a,0,f(a)),(b,0,f(b)),r,t,pick(col),i%2)
def rope(a,b,sag=.2,t=.05,c=ROPE):bar([(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u-sag*4*u*(1-u)) for u in np.linspace(0,1,9)],t,t,c)
def smithy(x,y,cols,flue=None,hood_='463c3e',s=1.):
 """the working half of a forge in the current frame, open toward −y: masonry hearth with live coals under a sheet hood, its flue through the roof"""
 w,d=1.9*s,1.25*s
 for i in range(3):
  z=i*.28;n=5-(i%2);u=w/n
  for j in range(n):
   if i==1 and j==n//2:continue
   box(x-w/2+(j+.5)*u,y-d/2+.12,z+.14,u-.02,.26,.265,pick(cols))
  for k in (-1,1):
   for e in (-1,1):box(x+k*(w/2-.12),y+e*d/4+.06,z+.14,.26,d/2-.06,.265,pick(cols))
 box(x,y+.08,.40,w-.3,d-.3,.80,'2a2426');box(x,y,.88,w+.10,d+.08,.10,cols[-1]);box(x,y,.95,w-.42,d-.42,.07,'ffbc39')
 for i in range(110):
  u,v=rr(-1,1),rr(-1,1);q=1-max(abs(u),abs(v))**2;gem(x+u*(w/2-.28),y+v*(d/2-.28),.97+.14*q*rr(.5,1),rr(.05,.10),EMBER[min(5,int(rr(0,2.2)+3.2*(1-q)))])
 fx('fire',x,y,1.12,r=.42)
 for k in (-1,1):
  for j in range(5):box(x+k*(w/2-.15),y+d/2-.16,1.06+j*.25,.30,.34,.235,pick(cols))
 a=lambda t:[(x+i*(w/2*(1-t)+.22*t),y+d/2-(1 if i2 else 0)*(d*(1-t)+.44*t),2.15+.85*t) for i,i2 in ((-1,1),(1,1),(1,0),(-1,0))]
 for t in range(4):
  p,q=a((t/4)**.8),a(((t+1)/4)**.8)
  for j in range(4):face(hood_,p[j-1],p[j],q[j],q[j-1]);face('2c2426',q[j-1],q[j],p[j],p[j-1])
 for e in ((x,y-d/2,w+.06,.07),(x-w/2,y,.07,d),(x+w/2,y,.07,d)):box(e[0],e[1],2.15,e[2],e[3],.12,IRON)
 if flue:
  z=2.95;fy=y+d/2-.22
  while z<flue:h=min(.85,flue-z);turned(FLAT(x,fy,z),[(.21,0),(.185,.04),(.185,h),(.20,h+.02)],hood_,14);z+=h
  for i in range(3):e=i*tau/3;box(x+.15*cos(e),fy+.15*sin(e),flue+.10,.03,.03,.24,IRON)
  turned(FLAT(x,fy,flue+.20),[(.36,0),(.36,.04),(.10,.24),(0,.28)],hood_,14);fx('smoke',x,fy,flue+.6,r=.35)
def anvil(x,y,s=1.,z=0):
 """anvil on its stump, hammer beside the horn"""
 turned(FLAT(x,y,z),[(.36*s,0),(.33*s,.05),(.31*s,.50),(.29*s,.53),(0,.53)],lambda i,j:OAKS[i%3] if j<3 else 'c08a4e',16);z+=.53
 for w,d,h,e in ((.52,.32,.07,.035),(.34,.20,.16,.15),(.62,.25,.15,.30)):box(x,y,z+e,w*s,d*s,h,STEEL)
 box(x,y,z+.385,.60*s,.23*s,.03,WORN);turned(lambda u,v,h:(x-(.31+h)*s,y+u*s,z+.31+v*s),[(.11,0),(.10,.08),(.05,.24),(0,.32)],STEEL,12)
 bar([(x+.05,y-.05,z+.44),(x+.42,y-.22,z+.45)],.04,.04,OAKS[1]);box(x+.02,y-.04,z+.46,.10,.20,.10,WORN)
def tub(x,y,c='7e5c3a',r=.40):
 """quench tub, half a cask with water in it"""
 n=14
 for i in range(n):
  a,b=i*tau/n+.02,(i+1)*tau/n-.02;q=lambda k,z:[(x+k*r*cos(a),y+k*r*sin(a),z),(x+k*r*cos(b),y+k*r*sin(b),z),(x+(k*r-.05)*cos(b),y+(k*r-.05)*sin(b),z),(x+(k*r-.05)*cos(a),y+(k*r-.05)*sin(a),z)]
  solid(q(.94,0),q(1.04,.58),pick(OAKS))
 for z in (.12,.44):turned(FLAT(x,y,z),[(r*(.97+z*.1),0),(r*(.99+z*.1)+.02,.01),(r*(.99+z*.1)+.02,.06),(r*(.97+z*.1),.07)],IRON,18)
 turned(FLAT(x,y,.46),[(r*.93,0),(0,0)],'2f5a63',16)
def tools(L,z,y=-.05):
 """a rail on the wall with tongs, hammers and shoes"""
 box(0,y,z,L,.07,.15,OAKS[1]);n=max(4,round(L/.34))
 for i in range(n):
  x=-L/2+(i+.5)*L/n;k=i%4;v=y-.10
  if k==0:
   for e in (-1,1):bar([(x+e*.07,v,z-.85),(x+e*.05,v,z-.45),(x+e*.01,v,z-.20),(x-e*.05,v,z-.10),(x-e*.02,v,z+.02)],.03,.03,STEEL)
  elif k==1:bar([(x,v,z-.62),(x,v,z)],.045,.045,OAKS[2]);box(x,v,z-.04,.26,.11,.11,STEEL)
  elif k==2:bar([(x+.12*cos(a),v,z-.22+.15*sin(a)) for a in np.linspace(-.9,pi+.9,11)],.05,.03,STEEL)
  else:box(x,v,z-.35,.05,.03,.62,WORN);box(x,v,z-.02,.07,.05,.16,OAKS[0])
def bag(x,y,z=0,s=1.,c='c9a878'):turned(FLAT(x,y,z),[(0,0),(.24*s,.0),(.31*s,.12*s),(.30*s,.34*s),(.20*s,.52*s),(.08*s,.58*s),(.13*s,.70*s),(0,.66*s)],c,12)
def flag(x,y,z,w,h,c,trim=None,d=1):
 """a square flag flying from a yard at (x, y, z)"""
 n=7;P=lambda a,b:(x+d*a*w,y+.10*sin(a*6.5+z)*a,z-b*h-.10*a*a)
 for i in range(n):
  for q0,q1,k in ((0,.34,c),(.34,.66,trim or c),(.66,1,c)):q=[P(i/n,q1),P((i+1)/n,q1),P((i+1)/n,q0),P(i/n,q0)];face(k,*q);face(k,*[(u,v+.02,t) for u,v,t in q[::-1]])
