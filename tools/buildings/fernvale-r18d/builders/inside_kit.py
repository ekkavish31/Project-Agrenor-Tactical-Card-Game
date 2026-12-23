"""Smooth, rounded R18 parts for the INSIDE maps (market hall first): what the building builders lack.
Everything is drawn in the current axis frame (agrenor_parts.axis, Z up, front = −y). A material = atlas cell + colour:
  W wood grain · S stone · P plaster / rough cloth · N plain (glazed pottery, fruit, metal, leaves).
Curved shapes share smooth normals: inside_build.py adds them after the bake (faces meeting at less than 50° are rounded)."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from item_shop_r18 import *
import item_shop_r18 as I
CELL={'W':oak,'S':rock[0],'P':wall,'N':'888888','G':light,'C':red[0]}
TI={'N':0,'S':2,'P':3,'W':4,'G':5,'C':1}
woods=['a2703c','94632f','ad7a44','8a5a2c','9c6a38'];darkw='5a3a22';steel='8f969c';steel2='6d747b';ironc='3a3536';gold='d9a441';goldd='b07c28'
def shade(c,f):return ''.join('%02x'%max(0,min(255,int(int(c[i:i+2],16)*f))) for i in (0,2,4))
def lerpc(a,b,t):return ''.join('%02x'%int(int(a[i:i+2],16)*(1-t)+int(b[i:i+2],16)*t) for i in (0,2,4))
def quad(m,c,pts,uv=None,isl=None):
 n=len(C);face(CELL[m],*pts)
 for i in range(n,len(C)):C[i]=c if isinstance(c,str) else c[i-n]
 if uv:
  t=TI[m];u0,v0,su,sv=isl
  UV[-len(pts):]=[((t%4+u0+su*u)/4,(t//4+v0+sv*v)/2) for u,v in uv]
def island(m,along=True):
 if m=='W':return (rr(.02,.35),rr(.02,.70),.6,.25)
 if m=='N':return (.4,.4,.05,.05)
 s=.42;return (rr(.02,.55),rr(.02,.55),s,s)
def grid(m,c,P,nu,nv,swap=False,two=False,flip=False):
 """surface P(u,v), u,v in 0..1; one continuous texture island; c = colour or colour(u,v); wood grain runs along u (v with swap)"""
 isl=island(m);cf=c if callable(c) else None
 pts=[[P(i/nu,j/nv) for j in range(nv+1)] for i in range(nu+1)]
 for i in range(nu):
  for j in range(nv):
   ij=[(i,j),(i+1,j),(i+1,j+1),(i,j+1)]
   if flip:ij=ij[::-1]
   uv=[(a/nu,b/nv) for a,b in ij]
   if swap:uv=[(b,a) for a,b in uv]
   col=[cf(a/nu,b/nv) for a,b in ij] if cf else c
   quad(m,col,[pts[a][b] for a,b in ij],uv,isl)
   if two:quad(m,col[::-1] if cf else c,[pts[a][b] for a,b in ij[::-1]],uv[::-1],isl)
def lathe(m,c,prof,x=0,y=0,z=0,n=20,sx=1,sy=1,rot=0):
 """turned shape round a vertical axis; prof = [(r,z)…] from the bottom up"""
 k=len(prof)-1
 def P(u,v):
  i=min(k,int(round(v*k)));r,h=prof[i];a=u*tau+rot;return (x+r*sx*cos(a),y+r*sy*sin(a),z+h)
 grid(m,c,P,n,k,swap=m=='W')
def ball(m,c,x,y,z,r,sz=1,n=9,k=5):
 lathe(m,c,[(r*sin(pi*i/k),-r*sz*cos(pi*i/k)) for i in range(k+1)],x,y,z,n)
def lathe_dir(m,c,prof,o,d,n=16):
 """turned shape along direction d from point o"""
 d=np.array(d,float);d/=np.linalg.norm(d);a=np.array([0,0,1.]) if abs(d[2])<.9 else np.array([1.,0,0]);u=np.cross(a,d);u/=np.linalg.norm(u);w=np.cross(d,u);o=np.array(o,float);k=len(prof)-1
 def P(p,q):
  r,h=prof[min(k,int(round(q*k)))];t=p*tau;return tuple(o+d*h+r*(cos(t)*u+sin(t)*w))
 grid(m,c,P,n,k,swap=m=='W')
def tube(m,c,pts,r,n=8,cap=True):
 """round rod along a path; r = radius or list"""
 q=[np.array(p,float) for p in pts];L=len(q);rs=r if hasattr(r,'__len__') else [r]*L;ring=[];u=None
 for i in range(L):
  d=q[min(i+1,L-1)]-q[max(0,i-1)];d/=np.linalg.norm(d) or 1
  if u is None:u=np.cross(d,[0,0,1] if abs(d[2])<.9 else [1,0,0])
  u=u-d*np.dot(u,d);u/=np.linalg.norm(u);w=np.cross(d,u);ring.append([tuple(q[i]+rs[i]*(cos(j*tau/n)*u+sin(j*tau/n)*w)) for j in range(n)])
 isl=island(m)
 for i in range(L-1):
  for j in range(n):
   k=(j+1)%n;uv=[(i/(L-1),j/n),(i/(L-1),(j+1)/n),((i+1)/(L-1),(j+1)/n),((i+1)/(L-1),j/n)]
   quad(m,c,[ring[i][j],ring[i][k],ring[i+1][k],ring[i+1][j]],uv,isl)
 if cap:quad(m,c,ring[0][::-1]);quad(m,c,ring[-1])
def arcp(cx,cz,r,a0,a1,n,y=0,plane='xz'):
 return [((cx+r*cos(a),y,cz+r*sin(a)) if plane=='xz' else (y,cx+r*cos(a),cz+r*sin(a))) for a in np.linspace(a0,a1,n)]
def slab(m,c,x,y,z,w,d,h,r=.03,rot=0,tilt=0,edge=None,sag=0):
 """box with really rounded edges and corners, centre (x,y,z), turned by rot about z"""
 r=min(r,w/2.01,d/2.01,h/2.01);ca,sa=cos(rot),sin(rot);K=3
 def out(e):   # outline shrunk by e
  o=[]
  for sx_,sy_,a0 in ((1,1,0),(-1,1,pi/2),(-1,-1,pi),(1,-1,3*pi/2)):
   for i in range(K):
    a=a0+i*pi/2/(K-1);o.append((sx_*(w/2-r)+(r-e)*cos(a),sy_*(d/2-r)+(r-e)*sin(a)))
  return o
 rows=[(r,-h/2),(r*.3,-h/2+r*.3),(0,-h/2+r),(0,h/2-r),(r*.3,h/2-r*.3),(r,h/2)]
 R_=[[(x+a*ca-b*sa,y+a*sa+b*ca,z+dz+tilt*a-sag*(1-(2*a/w)**2)) for a,b in out(e)] for e,dz in rows]
 isl=island(m);N=len(R_[0]);per=2*(w+d)
 for i in range(len(rows)-1):
  for j in range(N):
   k=(j+1)%N;v0,v1=(rows[i][1]+h/2)/h,(rows[i+1][1]+h/2)/h
   quad(m,c,[R_[i][j],R_[i][k],R_[i+1][k],R_[i+1][j]],[(j/N,v0),((j+1)/N,v0),((j+1)/N,v1),(j/N,v1)],isl)
 for rw,rev in ((R_[0],1),(R_[-1],0)):
  half=N//2
  for i in range(half-1):
   p=[rw[i],rw[i+1],rw[(N-2-i)%N],rw[(N-1-i)%N]]
   uv=[((q[0]-x)*ca/w+(q[1]-y)*sa/w+.5,(-(q[0]-x)*sa+(q[1]-y)*ca)/d+.5) for q in p]
   if w<d and m=='W':uv=[(b,a) for a,b in uv]
   quad(m,edge or c,p[::-1] if rev else p,uv[::-1] if rev else uv,isl)
def beam3(p0,p1,w=.12,h=.12,c=None,bow=0,side=None):
 """squared, eased timber between two points, optionally bowed"""
 p0,p1=np.array(p0,float),np.array(p1,float);d=p1-p0;L=np.linalg.norm(d);up=np.array([0,0,1.]) if abs(d[2])<.95*L else np.array([0,1.,0])
 s=np.cross(d,up);s/=np.linalg.norm(s);nrm=np.cross(s,d);nrm/=np.linalg.norm(nrm);K=8 if bow else 2
 swept(ap,[tuple(p0+d*t+nrm*bow*4*t*(1-t)) for t in np.linspace(0,1,K+1)],w,h,c or pick([oak,'965027','ae6532']),tuple(s) if side is None else side)
def post(x,y,h,w=.17,c=None,foot=True,z0=0):
 """turned-edge square post with a strapped foot"""
 slab('W',c or pick(woods),x,y,z0+h/2,w,w,h,.028)
 if foot:slab('W',darkw,x,y,z0+.09,w+.10,w+.10,.18,.03);band(x,y,z0+.24,w+.03);
def band(x,y,z,w,h=.055,rivets=True):
 slab('N',ironc,x,y,z,w,w,h,.012)
 if rivets:
  for a,b in ((1,0),(-1,0),(0,1),(0,-1)):ball('N','6a6264',x+a*w/2,y+b*w/2,z,.017,1,6,3)
def rope_tie(x,y,z,r=.115,n=3):
 for i in range(n):
  tube('P','b98f58',[(x+r*cos(a),y+r*sin(a),z+i*.034+.01*sin(3*a)) for a in np.linspace(0,tau,17)],.02,6,False)
def planks(x0,x1,y,z0,z1,n=None,t=.05,cols=None):
 """upright boards filling a counter front in the plane y"""
 n=n or max(2,round((x1-x0)/.2));w=(x1-x0)/n
 for i in range(n):slab('W',pick(cols or woods),x0+(i+.5)*w,y+rr(-.006,.006),(z0+z1)/2,w-.012,t,z1-z0,.014)
def planks_y(y0,y1,x,z0,z1,n=None,t=.05,cols=None):
 n=n or max(2,round((y1-y0)/.2));w=(y1-y0)/n
 for i in range(n):slab('W',pick(cols or woods),x+rr(-.006,.006),y0+(i+.5)*w,(z0+z1)/2,t,w-.012,z1-z0,.014)
def boards_top(x0,x1,y0,y1,z,n=3,t=.07,cols=None):
 w=(y1-y0)/n
 for i in range(n):slab('W',pick(cols or ['b07b45','a87340','b98550']),(x0+x1)/2+rr(-.012,.012),y0+(i+.5)*w,z,x1-x0,w-.012,t,.02)
def counter(L,D,h=.92,y=0,braces=True,over=.10):
 """market counter: plank sides, corner posts, rail, thick rounded top"""
 a,b=L/2,D/2
 planks(-a+.06,a-.06,y-b+.04,.08,h-.05);planks(-a+.06,a-.06,y+b-.04,.08,h-.05)
 planks_y(y-b+.06,y+b-.06,-a+.04,.08,h-.05);planks_y(y-b+.06,y+b-.06,a-.04,.08,h-.05)
 for i in (-1,1):
  for j in (-1,1):slab('W',darkw,i*(a-.03),y+j*(b-.03),h/2,.13,.13,h,.022)
  slab('W','7d5029',0,y+i*(b-.005),.10,L-.1,.05,.13,.018);slab('W','7d5029',0,y+i*(b-.005),h-.12,L-.1,.05,.10,.018)
  slab('W','7d5029',i*(a-.005),y,.10,.05,D-.1,.13,.018)
 boards_top(-a-over,a+over,y-b-over,y+b+over,h)
 return h+.035
def sheet(m,c,P,nu,nv,th=.02):
 """cloth surface seen from both sides"""
 grid(m,c,P,nu,nv);grid(m,(lambda u,v:shade(c(u,v),.82)) if callable(c) else shade(c,.82),lambda u,v:(P(u,v)[0],P(u,v)[1],P(u,v)[2]-th),nu,nv,flip=True)
def awning(L,yb,yf,zb,zf,cols,n=7,over=.18,val=.24,style='round',belly=.07,trim=None,backdrop=0,vside=False):
 """striped canvas from the back bar (yb,zb) down to the front bar (yf,zf): every stripe a soft sagging sheet, scalloped valance"""
 x0,x1=-L/2-over,L/2+over;sw=(x1-x0)/n;NV=8;NU=5
 def S_(x,v):
  t=(x-x0)/(x1-x0);e=sin(pi*t);fold=.012*sin(x*17+1.3)*v
  return (x,yb+(yf-yb)*v,zb+(zf-zb)*(v**1.12)-belly*sin(pi*v)*(.55+.45*e)-.035*e*v+fold+.02*(1-e)*v)
 for i in range(n):
  a=x0+i*sw;c=cols[i%len(cols)]
  f=lambda u,v,c=c:shade(c,1.03-.10*sin(pi*v)*.6-.05*abs(sin((a+u*sw)*8.5))-.08*(v>.96))
  sheet('N',f,lambda u,v,a=a:S_(a+u*sw,v),NU,NV,.022)
  def low(u):
   if style=='round':return val*(.45+.55*sqrt(max(0,1-(2*u-1)**2)))
   if style=='point':return val*(.55+.45*(1-abs(2*u-1)))
   return val*(1 if i%2==0 else .96)
  def Vv(u,v,a=a):
   p=S_(a+u*sw,1);return (p[0],p[1]-.03-.045*sin(pi*v*.6)-.02*sin(p[0]*13)*v,p[2]+.012-low(u)*v)
  g=lambda u,v,c=c:shade(c,.98-.10*abs(sin((a+u*sw)*13))*v)
  grid('N',g,Vv,8,3,two=True)
  if trim:tube('N',trim,[(q[0],q[1]-.012,q[2]) for q in [Vv(k/8,1) for k in range(9)]],.017,5,False)
  else:tube('N',shade(c,.80),[Vv(k/8,1) for k in range(9)],.010,4,False)
  if backdrop:   # short flap behind the back bar
   grid('N',lambda u,v,c=c:shade(c,.86),lambda u,v,a=a:(a+u*sw,yb+.03+.04*v,zb-backdrop*v),3,2,two=True)
 for e in (0,1):   # side hems
  x=x0 if e==0 else x1
  tube('N',trim or shade(cols[0 if e==0 else (n-1)%len(cols)],.8),[S_(x,v) for v in np.linspace(0,1,9)],.016 if not trim else .03,5,False)
 return S_
def lantern(x,y,z,s=1,arm=None,ring=True):
 """six-sided glass lantern hanging with its top at z; arm=(dx,dy) = wrought bracket back to its post"""
 lamps.append(pt(x,y,z-.30*s))
 lathe('N',ironc,[(0,-.02),(.045,-.03),(.06,-.07),(.16,-.13),(.175,-.16)][::-1],x,y,z,6) if s==0 else None
 q=lambda r,h:(r*s,h*s)
 lathe('N','4a4244',[q(.165,-.17),q(.175,-.145),q(.10,-.085),q(.05,-.06),q(.045,-.03),q(0,-.02)],x,y,z,6)
 lathe('G','ffdf68',[q(.105,-.44),q(.135,-.175)],x,y,z,6)
 for i in range(6):
  a=i*tau/6;tube('N',ironc,[(x+.110*s*cos(a),y+.110*s*sin(a),z-.445*s),(x+.142*s*cos(a),y+.142*s*sin(a),z-.17*s)],.012*s,5)
 lathe('N','4a4244',[q(0,-.53),q(.03,-.52),q(.045,-.49),q(.12,-.47),q(.125,-.435),q(.10,-.43)],x,y,z,6)
 for a in (0,):tube('N',ironc,[(x+.04*s*cos(t),y,z+.03*s+.04*s*sin(t)) for t in np.linspace(0,tau,11)],.010*s,5,False)
 if arm:
  dx,dy=arm;zz=z+.10*s;tube('N',ironc,[(x-dx*.18,y-dy*.18,zz),(x+dx*.5,y+dy*.5,zz+.015),(x+dx,y+dy,zz)],.018,6)
  tube('N',ironc,[(x+dx,y+dy,zz-.30),(x+dx*.62,y+dy*.62,zz-.24),(x+dx*.25,y+dy*.25,zz-.05),(x+dx*.12,y+dy*.12,zz)],.014,6)
  ball('N',ironc,x-dx*.2,y-dy*.2,zz,.028)
def wbarrel(x,y,z,r,h,lying=None,lid=True,cols=None,tap=False,n=14):
 """staved, bulging barrel; lying=(dx,dy) = axis direction when it lies down (centre at x,y,z)"""
 cols=cols or ['9a6431','a87040','8c5828','b07a46'];K=8
 if lying:d=np.array([*lying,0.]);d/=np.linalg.norm(d);o=np.array([x,y,z])-d*h/2;u=np.array([0,0,1.]);w=np.cross(d,u)
 else:d=np.array([0,0,1.]);o=np.array([x,y,z],float);u=np.array([1.,0,0]);w=np.array([0,1.,0])
 R_=lambda v:r*(.80+.20*sin(pi*(.08+.84*v))**.9)
 at=lambda a,rad,v:tuple(o+d*h*v+rad*(cos(a)*u+sin(a)*w))
 for i in range(n):
  a0,a1=i*tau/n+.012,(i+1)*tau/n-.012;c=cols[(i*7+3)%len(cols)]
  grid('W',lambda p,v,c=c:shade(c,.90+.12*sin(pi*v)),lambda p,v:at(a0+(a1-a0)*p,R_(v)*(1+.006*sin(pi*p)),v),2,K,swap=True,flip=False)
 lathe_dir('N','2c2018',[(R_(.02)*.96,.03*h),(R_(.5)*.97,.5*h),(R_(.98)*.96,.97*h)],o,d,14)
 for v in (.07,.29,.71,.93):
  e=.028
  lathe_dir('N',ironc,[(R_(v-e)*1.002,(v-e)*h),(R_(v-e)+.014,(v-e*.8)*h),(R_(v+e)+.014,(v+e*.8)*h),(R_(v+e)*1.002,(v+e)*h)],o,d,22)
  ball('N','71696a',*at(.6,R_(v)+.018,v),.016,1,6,3)
 for v,sg in ((.985,1),(.015,-1)):
  if v>.5 and not lid:continue
  rr0=R_(v)*.95;cc=o+d*h*(v-.02*sg);m=6
  for i in range(m):   # head boards
   b0,b1=-rr0+2*rr0*i/m+.004,-rr0+2*rr0*(i+1)/m-.004;f=lambda b:sqrt(max(0,rr0**2-b*b))
   p=[cc+u*b0+w*-f(b0),cc+u*b1+w*-f(b1),cc+u*b1+w*f(b1),cc+u*b0+w*f(b0)]
   quad('W',cols[i%len(cols)],[tuple(q) for q in (p if sg<0 else p[::-1])]);quad('W',cols[i%len(cols)],[tuple(q) for q in (p[::-1] if sg<0 else p)])
  lathe_dir('W',shade(cols[0],.9),[(R_(v),0),(R_(v),.03*h*sg),(rr0*.93,.03*h*sg),(rr0*.93,-.02*h*sg)],o+d*h*(v),d,20)
 if tap:
  p=o+d*(-.02) if lying else o+d*h*.2-w*R_(.2);e=-d if lying else -w
  lathe_dir('W','b98044',[(.035,0),(.03,.10),(.045,.11),(.045,.16),(0,.17)],p-(u*r*.55 if lying else 0),e,8)
  q=p-(u*r*.55 if lying else 0)+e*.12;tube('W','8a5a2c',[tuple(q),tuple(q+np.array([0,0,.09]))],.018,6);tube('W','b98044',[tuple(q),tuple(q-np.array([0,0,.07]))],.02,6)
def wsack(x,y,z,r,h,c='b58f58',open_=False,fill=None,seed=1,lean=(0,0)):
 """soft burlap sack: slumped base, folds, tied neck (or rolled open mouth with its content)"""
 n=22;g=R.Random(seed);ph=g.uniform(0,6);prof=[(.80,0),(1.0,.05),(1.08,.18),(1.04,.40),(.92,.60)]+([(.86,.74),(.90,.80),(.96,.79),(.97,.74)] if open_ else [(.66,.75),(.34,.83),(.20,.87),(.24,.91),(.40,1.0),(.30,.99),(.12,.93)])
 k=len(prof)-1
 def P(u,v):
  i=min(k,int(round(v*k)));q,t=prof[i];a=u*tau
  f=1+.05*sin(3*a+ph)*(1-t)+(.10 if i>4 else .025)*sin(7*a+ph*2)*min(1,t*1.6);return (x+r*q*f*cos(a)+lean[0]*t,y+r*q*f*sin(a)*.92+lean[1]*t,z+h*t)
 grid('P',lambda u,v:shade(c,.86+.16*sin(min(1,v*1.4)*pi*.6)+.05*sin(7*u*tau+ph*2)),P,n,k)
 if open_:
  mound_heap(x+lean[0]*.7,y+lean[1]*.7,z+h*.70,r*.88,.10,fill or 'd8b25a')
 else:tube('P','8f6a3a',[(x+lean[0]*.87+r*.24*cos(a),y+lean[1]*.87+r*.24*sin(a),z+h*.87) for a in np.linspace(0,tau,13)],.022,6,False)
def mound_heap(x,y,z,r,h,c,grain=30,s=.022):
 lathe('N',shade(c,.8),[(r,0),(r*.75,h*.6),(r*.35,h*.95),(0,h)],x,y,z,14)
 for i in range(grain):
  a=i*2.4;d=r*.92*sqrt((i+.5)/grain);ball('N',shade(c,rr(.8,1.15)),x+d*cos(a),y+d*sin(a),z+h*(1-(d/r)**2)+.004,s,1,6,3)
RED=['b8322b','c4402f','a82a28'];ORG=['e08a2c','d97a22','e59a3a'];GRN=['8fae3c','7f9e36','a3b84a'];PUR=['7a3a5c','8a4468'];YEL=['e0b840','d9ac34']
def apple(x,y,z,r,c):
 lathe('N',lambda u,v:shade(c,.86+.22*v),[(0,-.86*r),(.55*r,-.80*r),(.92*r,-.25*r),(1.0*r,.15*r),(.80*r,.62*r),(.38*r,.78*r),(0,.62*r)],x,y,z,10)
 tube('N','5a3a20',[(x,y,z+.6*r),(x+.12*r,y,z+1.12*r)],.09*r,4)
def pear(x,y,z,r,c):
 lathe('N',lambda u,v:shade(c,.88+.18*v),[(0,-.9*r),(.65*r,-.75*r),(.95*r,-.2*r),(.80*r,.35*r),(.45*r,.85*r),(.30*r,1.2*r),(0,1.35*r)],x,y,z,10);tube('N','5a3a20',[(x,y,z+1.3*r),(x+.2*r,y,z+1.8*r)],.08*r,4)
def fruitheap(x,y,z,w,d,kinds,r=.065,layers=2):
 """fruit piled in a w × d box mouth"""
 for l in range(layers):
  s=2*r*.98;nx=max(1,int((w-2*r*l)/s));ny=max(1,int((d-2*r*l)/s))
  for i in range(nx):
   for j in range(ny):
    c=pick(kinds);px=x+(i-(nx-1)/2)*s+rr(-.01,.01);py=y+(j-(ny-1)/2)*s+rr(-.01,.01);pz=z+l*r*1.45+rr(-.008,.008)
    (pear if c in ('b9b945','c9c04e') else apple)(px,py,pz,r*rr(.92,1.06),c)
def fruitcrate(x,y,z,w,d,h,kinds,r=.065,layers=2,rot=0,tilt=0):
 slats(x,y,z,w,d,h);fruitheap(x,y,z+h-r*.55,w-.07,d-.07,kinds,r,layers)
def slats(x,y,z,w,d,h,n=3,c=None):
 slab('W','6a4526',x,y,z+.03,w-.03,d-.03,.04,.01)
 for i in range(n):
  zz=z+h*(i+.5)/n;t=.032
  for k in (-1,1):
   slab('W',c or pick(woods),x,y+k*(d/2),zz,w+.02,t,h/n-.02,.012);slab('W',c or pick(woods),x+k*(w/2),y,zz,t,d+.02,h/n-.02,.012)
 for a in (-1,1):
  for b in (-1,1):slab('W',darkw,x+a*(w/2-.015),y+b*(d/2-.015),z+h/2+.01,.065,.065,h+.03,.014)
def wicker(x,y,z,r,h,c='c08c4a',flare=.22,handles=0,n=26):
 """woven basket with real over-under weave and a braided rim"""
 rows=max(4,round(h/.045))
 rad=lambda v:r*(1-flare+flare*v**.8)
 for j in range(rows):
  tube('W',shade(c,rr(.88,1.08)),[(x+(rad((j+.5)/rows)+.012*(1 if (i+j)%2 else -1))*cos(i*tau/n),y+(rad((j+.5)/rows)+.012*(1 if (i+j)%2 else -1))*sin(i*tau/n),z+(j+.5)*h/rows) for i in range(n+1)],h/rows*.56,5,False)
 for k in (0,1):tube('W',shade(c,.92),[(x+(r+.012)*cos(a),y+(r+.012)*sin(a),z+h+.018*sin(a*12+k*pi)) for a in np.linspace(0,tau,49)],.021,5,False)
 lathe('W','6a4526',[(0,.02),(rad(0)*.95,.02),(rad(.5)*.92,h*.55),(0,h*.55)],x,y,z,16)
 for i in range(handles):
  a=i*tau/handles;cx,cy=x+(r+.02)*cos(a),y+(r+.02)*sin(a)
  tube('W',shade(c,.9),[(cx-.11*sin(a)*cos(t)*1+.05*sin(t)*cos(a),cy+.11*cos(a)*cos(t)+.05*sin(t)*sin(a),z+h-.02+.13*sin(t)) for t in np.linspace(-.3,pi+.3,11)],.018,6)
def leafblade(m_c,p,a,e,L,W,droop=.7,fold=.22,n=6,shape=.7):
 """a real curved leaf with a mid-rib fold"""
 h=(cos(a),sin(a));s=(-sin(a),cos(a));P=[];x,y,z=p
 for i in range(n+1):
  t=i/n;w=W*sin(pi*min(.985,t**shape+.02))/2;el=e-droop*t*1.7
  if i:x+=h[0]*L/n*cos(el);y+=h[1]*L/n*cos(el);z+=L/n*sin(el)
  P.append((x,y,z,w))
 def Q(u,v):
  x,y,z,w=P[int(round(u*n))];k=(v-.5)*2;return (x+s[0]*k*w,y+s[1]*k*w,z+fold*abs(k)*w)
 grid('N',lambda u,v:shade(m_c,.80+.30*u-(.12 if abs(v-.5)<.1 else 0)),Q,n,2,two=True)
def tufted(x,y,z,r,h,cols,n=26,L=.13,W=.07,seed=3):
 """leafy cushion: small folded leaves on a dome"""
 g=R.Random(seed)
 lathe('N',shade(cols[0],.55),[(r*.8,0),(r*.7,h*.5),(0,h*.8)],x,y,z,10)
 for i in range(n):
  a=i*2.39996;t=sqrt((i+.5)/n);leafblade(g.choice(cols),(x+r*.75*t*cos(a),y+r*.75*t*sin(a),z+h*(1-t*t)*.75),a+g.uniform(-.4,.4),1.1*(1-t)+.35,L*g.uniform(.8,1.2),W,.6,.25,3)
def daisy(x,y,z,r,c,heart='e8b830',n=7,tilt=0):
 a0=rr(0,1)
 for k in range(n):
  a=a0+k*tau/n;q=lambda rr_,da,dz:(x+rr_*cos(a+da),y+rr_*sin(a+da),z+dz)
  quad('N',[shade(c,.82),c,shade(c,1.05),c],[(x,y,z),q(r*.75,-.36,.012),q(r*1.05,0,.004),q(r*.75,.36,.012)]);quad('N',shade(c,.8),[(x,y,z),q(r*.75,.36,.012),q(r*1.05,0,.004),q(r*.75,-.36,.012)])
 ball('N',heart,x,y,z+.008,r*.30,.7,6,3)
def spike(x,y,z,h,c,stemc='5f7a34'):
 """lavender / lupin spike"""
 tube('N',stemc,[(x,y,z),(x+.01,y,z+h)],.007,4)
 k=max(4,int(h/.028))
 for i in range(k):
  t=i/k;rr0=.030*(1-.65*t)
  for j in range(4):
   a=i*.9+j*tau/4;ball('N',shade(c,rr(.8,1.15)),x+rr0*cos(a),y+rr0*sin(a),z+h*(.38+.62*t),.019*(1-.4*t),1,5,3)
def ivytrail(x,y,z,dx,dy,L,cols=('4f6b2a','5f7d33','6d8a3c'),seed=0):
 g=R.Random(seed);pts=[(x+dx*min(1,t*2.2)*.12+.02*sin(t*9+seed),y+dy*min(1,t*2.2)*.12,z-L*t**1.25) for t in np.linspace(0,1,8)];tube('N','56642e',pts,.008,4)
 a=atan2(dy,dx)
 for i,(px,py,pz) in enumerate(pts):
  for s in (-1,1):leafblade(g.choice(cols),(px,py,pz),a+s*1.0+g.uniform(-.3,.3),.1,.085,.07,.9,.2,3)
def hangcloth(x,y,z,w,h,c,hem=None,tail='flat',m='N',stripe=None,fringe=False,nx=8,ny=6,sway=.012,emb=None,thick=0):
 """cloth hanging in the plane y (front −y): soft folds; tail flat | point | swallow; stripe(u,v)→colour"""
 def low(u):return h*(1 if tail=='flat' else .80+.20*(1-abs(2*u-1)) if tail=='point' else .82+.18*abs(2*u-1))
 P=lambda u,v:(x+(u-.5)*w,y-.012*0-sway*sin(u*9+v*2)*v,z-low(u)*v)
 f=stripe or (lambda u,v:c);sh=lambda u,v:shade(f(u,v),.98+.07*sin(u*9+v*2))
 if thick:grid(m,sh,P,nx,ny,flip=True);grid(m,sh,lambda u,v:tuple(np.array(P(u,v))+np.array([0,thick,0])),nx,ny)   # two skins apart: no shadow of the cloth on itself
 else:grid(m,sh,P,nx,ny,two=True)
 if hem:
  tube('N',hem,[(q[0],q[1]-.008,q[2]) for q in [P(k/16,1) for k in range(17)]],.013,5,False)
  for u in (.0,1.):tube('N',hem,[(q[0],q[1]-.008,q[2]) for q in [P(u,k/6) for k in range(7)]],.012,5,False)
 if fringe:
  for k in range(int(w/.03)):
   q=P((k+.5)/int(w/.03),1);tube('P',shade(c,.95),[q,(q[0]+rr(-.004,.004),q[1],q[2]-.05)],.006,4)
 if emb:emb(x,y-.022,z-h*.47)
def lily(x,y,z,s,c=gold):
 """fleur-de-lis in relief"""
 def petal(pts,r):tube('N',c,pts,r,6)
 petal([(x,y,z-.16*s),(x,y-.01,z+.02*s),(x,y-.01,z+.14*s),(x,y,z+.27*s)],[.02*s,.05*s,.055*s,.008*s])
 for k in (-1,1):petal([(x+k*.02*s,y,z-.15*s),(x+k*.05*s,y-.01,z+.0*s),(x+k*.12*s,y-.01,z+.11*s),(x+k*.20*s,y,z+.08*s),(x+k*.20*s,y,z+.0*s)],[.016*s,.026*s,.034*s,.028*s,.010*s])
 tube('N',c,[(x-.10*s,y-.012,z-.05*s),(x+.10*s,y-.012,z-.05*s)],.022*s,6)
 for k in (-1,1):petal([(x,y,z-.08*s),(x+k*.05*s,y,z-.17*s),(x+k*.10*s,y,z-.19*s)],[.018*s,.018*s,.006*s])
def star8(x,y,z,s,c=gold):
 for k in range(8):
  a=k*tau/8+pi/2;L=s*(1 if k%2==0 else .52);n=.075*s
  tip=(x+L*cos(a),y,z+L*sin(a));l=(x+n*1.7*cos(a+.7),y-.0,z+n*1.7*sin(a+.7));r=(x+n*1.7*cos(a-.7),y,z+n*1.7*sin(a-.7));mid=(x,y-.028*s*2,z)
  quad('N',shade(c,1.1),[mid,tip,l]);quad('N',shade(c,1.1),[mid,l,tip]);quad('N',shade(c,.75),[mid,r,tip]);quad('N',shade(c,.75),[mid,tip,r])
def paper(x,y,z,w,h,c='ead9b2',lines=True,seal=None,rot=0):
 """pinned sheet with a curled corner; ink lines and a wax seal"""
 g=R.Random(int(x*991+z*317));ca,sa=cos(rot),sin(rot)
 T=lambda a,b,o=0:(x+a*ca-b*sa,y-o,z+a*sa+b*ca)
 grid('P',lambda u,v:shade(c,1.02-.10*v+.04*sin(u*7)),lambda u,v:T((u-.5)*w,(.5-v)*h,.012+.035*(max(0,v-.55)*2)**2*(.4+.6*u)),4,5,two=True)
 if lines:
  for i in range(max(2,int(h/.05))):
   zz=.34*h-i*.045
   if zz<-.38*h:break
   L=w*g.uniform(.45,.72);quad('N','7d6a4c',[T(-w*.36,zz,.022+.02),T(-w*.36+L,zz,.022+.02),T(-w*.36+L,zz+.010,.022+.02),T(-w*.36,zz+.010,.022+.02)])
 ball('N',gold,x-sa*0,y-.03,z+.46*h,.017,1,6,3)
 if seal:
  p=T(w*.22,-.40*h,.05);lathe_dir('N',seal,[(.032,0),(.032,.012),(.02,.016),(0,.016)],p,(0,-1,0),10)
  for k in (-1,1):quad('N',shade(seal,.85),[T(w*.22+k*.012-.012,-.42*h,.05),T(w*.22+k*.012+.012,-.42*h,.05),T(w*.22+k*.03+.012,-.42*h-.09,.05),T(w*.22+k*.03-.012,-.42*h-.09,.05)][::1]);
def finial_(x,y,z,s=1,c=gold):
 lathe('N',c,[(.075*s,0),(.08*s,.03*s),(.045*s,.06*s),(.075*s,.11*s),(.085*s,.15*s),(.05*s,.20*s),(.03*s,.24*s),(.045*s,.27*s),(.012*s,.40*s),(0,.44*s)],x,y,z,12)
def jar(x,y,z,r,h,c,neck=.45,handles=0,m='N',mouth=.6,band_=None):
 lathe(m,lambda u,v:shade(c,.82+.24*v+.04*sin(u*tau)),[(0,0),(.55*r,0),(.62*r,.03*h),(.92*r,.28*h),(r,.48*h),(.86*r,.68*h),(neck*r,.84*h),(neck*r*.98,.90*h),(mouth*r,.98*h),(mouth*r,h),(mouth*r*.8,h),(neck*r*.75,.86*h)],x,y,z,16)
 if band_:tube('N',band_,[(x+r*1.0*cos(a),y+r*1.0*sin(a),z+h*(.50+.02*sin(a*8))) for a in np.linspace(0,tau,33)],.010,4,False)
 for i in range(handles):
  a=i*pi+.6;f=lambda q,t:(x+q*r*cos(a),y+q*r*sin(a),z+h*t);tube('N',shade(c,.9),[f(neck,.90),f(.95,.94),f(1.18,.80),f(.96,.60)],.09*r,6)
def bolt(x,y,z,r,L,c,ax=(1,0),end=None):
 """rolled cloth bolt with spiral ends"""
 d=(ax[0],ax[1],0);o=(x-ax[0]*L/2,y-ax[1]*L/2,z)
 lathe_dir('P',lambda u,v:shade(c,.94+.08*sin(u*tau*3)),[(0,.012),(r*.55,0),(r*.60,.012),(r*.9,0),(r,.012),(r*1.01,L*.5),(r,L-.012),(r*.9,L),(r*.6,L-.012),(r*.55,L),(0,L-.012)],o,d,14)
def folded(x,y,z,w,d,h,c,rot=0,trim=None):
 """folded cloth: two soft layers"""
 k=max(1,round(h/.045))
 for i in range(k):slab('P',shade(c,rr(.93,1.06)),x+rr(-.006,.006),y+rr(-.006,.006),z+(i+.5)*h/k,w,d,h/k*1.02,h/k*.48,rot)
 if trim:tube('N',trim,[(x-w/2*.96,y-d/2-.004,z+h*.5),(x+w/2*.96,y-d/2-.004,z+h*.5)],.008,4)
def coalheap(x,y,z,w,d,n=60,c='2c2c30'):
 g=R.Random(4)
 for i in range(n):
  px,py=x+g.uniform(-.5,.5)*w,y+g.uniform(-.5,.5)*d;e=1-max(abs(px-x)/(w/2),abs(py-y)/(d/2))
  lathe('N',shade(c,g.uniform(.8,1.5)),[(0,-.03),(.036,-.018),(.043,.006),(.022,.032),(0,.034)],px,py,z+.05*min(1,e*2)+g.uniform(0,.015),5,1,g.uniform(.7,1.2),g.uniform(0,3))
def ingot(x,y,z,L=.30,w=.13,h=.085,c='7b8087',ax=0):
 """cast bar with sloping sides"""
 ca,sa=cos(ax),sin(ax)
 def ring(dz,e):
  a,b=L/2-e,w/2-e;r=.014;o=[(-a+r,-b),(a-r,-b),(a,-b+r),(a,b-r),(a-r,b),(-a+r,b),(-a,b-r),(-a,-b+r)];return [(x+p*ca-q*sa,y+p*sa+q*ca,z+dz) for p,q in o]
 rows=[ring(0,.004),ring(.014,0),ring(h-.012,.026),ring(h,.036)]
 for a,b in zip(rows,rows[1:]):
  for i in range(8):quad('N',shade(c,rr(.95,1.05)),[a[i-1],a[i],b[i],b[i-1]])
 t=rows[-1];quad('N',shade(c,1.12),[t[0],t[1],t[4],t[5]]);quad('N',shade(c,1.12),[t[1],t[2],t[3],t[4]]);quad('N',shade(c,1.12),[t[5],t[6],t[7],t[0]])
def logr(x,y,z,r,L,ax='y',bark='7a5636',n=11,seed=0):
 """log with ridged bark and a ringed, slightly domed cut face"""
 g=R.Random(seed);w=[1+g.uniform(-.06,.06) for _ in range(n)];d=(0,1,0) if ax=='y' else (1,0,0);o=(x,y-L/2,z) if ax=='y' else (x-L/2,y,z)
 def P(u,v,q=1):
  i=int(round(u*n))%n;a=i*tau/n;rad=r*w[i]*q;t=L*v
  return (x+rad*cos(a),y-L/2+t,z+rad*sin(a)) if ax=='y' else (x-L/2+t,y+rad*cos(a),z+rad*sin(a))
 f=ax=='y'
 grid('W',lambda u,v:shade(bark,.8+.35*(int(round(u*n))%2)),P,n,2,swap=True,flip=f)
 for v,s in ((0,1),(1,-1)):
  for q0,q1,c in ((1,.90,shade(bark,.8)),(.90,.62,'d9ac6c'),(.62,.56,'b98648'),(.56,.30,'dcb274'),(.30,.24,'b98648'),(.24,0,'cf9f5e')):
   for i in range(n):
    p=[P(i/n,v,q0),P((i+1)/n,v,q0),P((i+1)/n,v,q1),P(i/n,v,q1)];p=p if (s>0)==f else p[::-1]
    quad('N' if q0<1 else 'W',c,p if q1 else p[:3] if (s>0)==f else p[1:])
def sword(x,y,z,L,ax=(0,0,-1),flat=(1,0,0),c='b9c0c6',guard=gold,grip='6a3a22',pommel=gold):
 """blade from the guard at (x,y,z) along ax; grip the other way"""
 a=np.array(ax,float);a/=np.linalg.norm(a);f=np.array(flat,float);t=np.cross(a,f);o=np.array([x,y,z],float);w=.032;e=.010
 for s in (-1,1):
  for k in (-1,1):
   p=[o+t*0+a*0+t*k*e*0+(t*k*e),o+f*s*w,o+a*L*.88+f*s*w*.78,o+a*L*.90+t*k*e]
   p=[tuple(q) for q in p];quad('N',shade(c,1.12 if k*s>0 else .82),p);quad('N',shade(c,1.12 if k*s>0 else .82),p[::-1])
   q=[tuple(o+a*L*.90+t*k*e),tuple(o+a*L*.88+f*s*w*.78),tuple(o+a*L)];quad('N',c,q);quad('N',c,q[::-1])
 tube('N',guard,[tuple(o-f*.12+a*.02),tuple(o-f*.05),tuple(o+f*.05),tuple(o+f*.12+a*.02)],[.012,.02,.02,.012],6)
 tube('P',grip,[tuple(o),tuple(o-a*.07),tuple(o-a*.15)],[.018,.021,.017],7);p=o-a*.17;ball('N',pommel,*p,.030,1,8,5)
def blockbox(role,x,y,w,d):place(role,x,y,w,d)

def smallroof(L,hd,z0,z1,cols,wood_='6b4428',rows=4,n=10,flat=False):
 """little gabled roof along x: overlapping arched clay tiles (or thick split shingles), boarded gables, barge boards and ridge caps; returns the ridge height"""
 g=R.Random(11);w=L/n;run=sqrt(hd*hd+(z1-z0)**2)
 for s in (-1,1):
  P=lambda x,t,h=0:(x,s*(hd*(1-t)+h*(z1-z0)/run),z0+(z1-z0)*t+h*hd/run)
  grid('W',shade(wood_,.8),lambda u,v:P((u-.5)*(L-.06),v*.99,0),6,3,two=True)
  for r_ in range(rows):
   t0,t1=r_/rows-.045,min(1,(r_+1.18)/rows)
   for i in range(n):
    x=-L/2+(i+.5*(1+(r_%2 if flat else 0)))*w
    if x+w*.4>L/2+.02:x=L/2-w*.5+.01
    c=g.choice(cols);d=g.uniform(-.012,.012);q=g.uniform(-.012,.012)
    if flat:
     f=lambda u,v:P(x+(u-.5)*w*.95+q*(v-.5),t0+(t1-t0)*v+d*(1-v),.055-.045*v-.018*max(0,abs(2*u-1)-.75)*4*(1))
    else:
     f=lambda u,v:P(x+(u-.5)*w*1.06,t0+(t1-t0)*v+d*(1-v),.030+.040*(1-v)+.052*sin(pi*u)*(1-.25*v))
    grid('W' if flat else 'C',lambda u,v:shade(c,.86+.2*sin(pi*u)-.14*v),f,6,3,swap=True,two=True)
    a_=[f(u/6,0) for u in range(7)];b_=[(p[0],p[1]-s*.0,p[2]-.032) for p in a_]
    for k in range(6):
     m_=[b_[k],b_[k+1],a_[k+1],a_[k]];quad('N',shade(c,.62),m_ if s<0 else m_[::-1])
  for e in (-1,1):beam3(P(e*(L/2+.02),-.10,.03),P(e*(L/2+.02),1.0,.03),.075,.14,wood_)
  slab('W',wood_,0,s*(hd-.015),z0-.03,L-.02,.07,.10,.02)
 for e in (-1,1):
  k=7
  for i in range(k):
   y0,y1=-hd*.86+i*2*hd*.86/k,-hd*.86+(i+1)*2*hd*.86/k;hh=lambda y:z0+(z1-z0)*(1-abs(y)/hd)-.02;x=e*(L/2-.10)
   for sx in (0,1):
    p=[(x+(.02 if sx else -.02),y0+.004,z0-.04),(x+(.02 if sx else -.02),y1-.004,z0-.04),(x+(.02 if sx else -.02),y1-.004,hh(y1)),(x+(.02 if sx else -.02),y0+.004,hh(y0))]
    quad('W',shade(wood_,1.1-.1*(i%2)),p if sx else p[::-1])
 m=max(3,round(L/.26))
 for i in range(m):
  x=-L/2-.03+(i+.5)*(L+.06)/m;c=g.choice(cols)
  lathe_dir('W' if flat else 'C',c,[(.0,0),(.092,0),(.098,.02),(.084,(L+.06)/m+.02),(0,(L+.06)/m+.02)],(x-(L+.06)/m/2,0,z1+.012),(1,0,0),12)
 return z1+.10
