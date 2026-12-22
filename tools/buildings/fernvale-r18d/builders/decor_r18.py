"""Rounded, sculpted versions of the small Fernvale pieces that still looked like blocks (user, 22 Dec 2026).
  decor_r18.py <model id>     same footprint and collision as the game's piece, new shape
Shapes come from turned() (lathe), cloth() (grid) and swept() (curved bars) instead of box()."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import r18_run as rr18;rr18.setup()
import agrenor_parts as ap,kit
from agrenor_parts import *
from talchor_roof import swept
ME=sys.argv[1];R.seed(sum(map(ord,ME)));rand.seed(sum(map(ord,ME)))
rr=lambda a,b:rand.uniform(a,b);IR=iron;OAKS=['96602f','a56c38','8a552a','a26136'];STONE=rock[:4];STRAWS=['d9b35a','e2c06a','cba348','c2963e','e8cd80']
FLAT=lambda x,y,z:(lambda u,v,h:(x+u,y+v,z+h));FRONT=lambda x,y,z:(lambda u,v,h:(x+u,y-h,z+v));SIDE=lambda x,y,z:(lambda u,v,h:(x+h,y+u,z+v))
def turned(T,prof,c,n=18,wob=None,ph=0):
 """lathe: (radius, height) pairs turned about the axis of frame T; wob(angle, height) scales the radius"""
 w=wob or (lambda a,h:1);cs=c if callable(c) else lambda i,j:c
 for j,((r0,z0),(r1,z1)) in enumerate(zip(prof,prof[1:])):
  for i in range(n):
   a,b=i*tau/n+ph,((i+1)%n)*tau/n+ph;P=lambda r,h,t:T(r*w(t,h)*cos(t),r*w(t,h)*sin(t),h);q=[P(r0,z0,a),P(r0,z0,b),P(r1,z1,b),P(r1,z1,a)]
   if r0<1e-4:q=q[1:]
   elif r1<1e-4:q=q[:3]
   face(cs(i,j),*q)
def smooth(prof,k=3):
 """rounder profile: Catmull-Rom points between the given ones"""
 P=[np.array(q,float) for q in prof];P=[2*P[0]-P[1]]+P+[2*P[-1]-P[-2]];out=[]
 for a,b,c,d in zip(P,P[1:],P[2:],P[3:]):
  for i in range(k):t=i/k;q=.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3);out.append((max(0,float(q[0])),float(q[1])))
 return out+[tuple(P[-2])]
def hoop(T,r,h,t,c,n=20):turned(T,[(r,h-t),(r+t*.9,h-t*.6),(r+t*.9,h+t*.6),(r,h+t)],c,n)
def cloth(f,nu,nv,col,thick=.02):
 """two-sided sheet: f(u,v) on a grid, col(u,v)"""
 for i in range(nu):
  for j in range(nv):
   u0,u1,v0,v1=i/nu,(i+1)/nu,j/nv,(j+1)/nv;q=[f(u0,v0),f(u1,v0),f(u1,v1),f(u0,v1)];c=col((u0+u1)/2,(v0+v1)/2);face(c,*q);face(c,*[(x,y,z-thick) for x,y,z in q[::-1]])
def bar(p,w,h,c,n=(0,0,1)):
 if n==(0,0,1) and all(hypot(b[0]-a[0],b[1]-a[1])<1e-3*abs(b[2]-a[2])+1e-9 for a,b in zip(p,p[1:])):n=(0,-1,0)   # upright bar: any side direction will do
 swept(ap,[tuple(q) for q in p],w,h,c,n)
def sack(x,y,r=.32,z=0,lean=0,full=False):
 """burlap sack: slumped belly with folds, a tied neck and a ruffled mouth"""
 ph=rr(0,6);T=lambda u,v,h:(x+u+lean*h*.35,y+v,z+h);f=lambda a,h:1+.045*sin(3*a+ph)+(.03+.09*max(0,h/r-1.25))*sin(8*a+ph*2+h*3)
 c=pick([sackc,'d2b98a','e0cda2'])
 turned(T,[(0,0)]+smooth([(.80*r,.0),(1.0*r,.16*r),(1.07*r,.46*r),(1.03*r,.80*r),(.90*r,1.12*r),(.68*r,1.38*r),(.40*r,1.57*r),(.22*r,1.68*r),(.20*r,1.74*r),(.34*r,1.92*r),(.40*r,2.04*r),(.30*r,1.98*r),(.0,1.80*r)],2),c,34,f)
 hoop(T,.21*r,1.71*r,.035*r+.008,'8a5a2a',14)
def pot(x,y,z,s,c,prof=None):turned(FLAT(x,y,z),[(a*s,b*s) for a,b in prof or [(0,0),(.32,0),(.36,.05),(.50,.30),(.52,.50),(.42,.74),(.24,.90),(.22,.98),(.31,1.06),(.31,1.10),(.22,1.09),(0,.95)]],c,16)
def basket(x,y,z,r,fruit):
 turned(FLAT(x,y,z),[(0,0),(.70*r,0),(.80*r,.25*r),(.94*r,.62*r),(1.0*r,.78*r),(1.08*r,.84*r),(1.02*r,.92*r),(.9*r,.84*r),(0,.60*r)],lambda i,j:['c08a48','a87238'][(i+j)%2],20)
 for i in range(9):a=i*2.4;q=.68*r*sqrt((i+.3)/9);turned(FLAT(x+q*cos(a),y+q*sin(a),z+.68*r+.22*r*(1-q/r)),[(0,0),(.17*r,.05*r),(.23*r,.19*r),(.18*r,.34*r),(0,.38*r)],pick(fruit),9)
# ---------------------------------------------------------------- pieces
def p_sack():axis();place('sack',0,0,.34);sack(0,0,.30)
def p_flour():
 axis();place('sack',.2,0,1.3,.8);sack(-.16,.02,.32);sack(.50,.08,.31);sack(.17,-.18,.27,0,.2);sack(.17,.18,.27,.32,-.25)
def p_hay():
 """two round bales on their sides, rolled ends, twine, loose straw"""
 axis();place('hay',0,0,1.55,1.1)
 def bale(x,y,L,r):
  T=SIDE(x,y,r);f=lambda a,h:1+.018*sin(9*a+h*5)+.012*sin(17*a)
  turned(T,[(0,-L/2),(r*.9,-L/2),(r*.985,-L/2+.03),(r,-L/2+.10),(r*1.01,-L/4),(r*.97,-L/4+.03),(r*1.01,-L/4+.06),(r*1.015,0),(r*1.01,L/4-.06),(r*.97,L/4-.03),(r*1.01,L/4),(r,L/2-.10),(r*.985,L/2-.03),(r*.9,L/2),(0,L/2)],lambda i,j:STRAWS[0] if (i*7+j*3)%5 else STRAWS[1],44,f)
  for h in(-L/4+.03,L/4-.03):hoop(T,r*.985,h,.016,'7a5a30',30)
  for e in(-1,1):   # rolled layers on the ends
   for k in range(3):bar([(x+e*(L/2+.008),y+(.07+.045*t)*(1+.9*k)*cos(t*1.0+k*2.1)*r*1.1,r+(.07+.045*t)*(1+.9*k)*sin(t+k*2.1)*r*1.1) for t in np.linspace(0,5.4,20)],.022,.022,STRAWS[2+k%2],(e,0,0)) if k<2 else None
  for i in range(210):
   a=rr(0,tau);h=rr(-L/2+.04,L/2-.04);d=rr(-.35,.35);l=rr(.10,.24);w=[(x+h+l*(t-.5),y+(r+.012+.03*t*t)*cos(a+d*(t-.5)),r+(r+.012+.03*t*t)*sin(a+d*(t-.5))) for t in(0,.5,1)]
   if min(q[2] for q in w)>.02:bar(w,.011,.011,pick(STRAWS),(0,cos(a),sin(a)))
 bale(-.02,0,1.46,.52)
 for i in range(60):a=rr(0,tau);d=rr(.75,1.05);x,y=.78*d*cos(a),.55*d*sin(a);g=rr(0,tau);l=rr(.05,.10);bar([(x-l*cos(g),y-l*sin(g),.012),(x,y,.03),(x+l*cos(g),y+l*sin(g),.012)],.012,.012,pick(STRAWS))
def p_table():
 """market table: turned legs, a draped scalloped cloth, jars, bolts of cloth, baskets of fruit"""
 axis();place('table',0,0,1.6,.8)
 for k in(-1,1):
  for j in(-1,1):turned(FLAT(k*.68,j*.29,0),[(0,0),(.05,0),(.055,.05),(.032,.12),(.05,.34),(.055,.42),(.035,.50),(.05,.58),(.055,.78),(0,.78)],pick(OAKS),10)
 for k in(-1,1):bar([(k*.68,-.29,.16),(k*.68,0,.20),(k*.68,.29,.16)],.05,.05,oak)
 bar([(-.68,0,.19),(0,0,.24),(.68,0,.19)],.05,.05,oak);box(0,0,.80,1.56,.76,.05,oak)
 red,crm='b8322a','f1e2c4';per=lambda u:(u*2*(1.62+.82))%(2*(1.62+.82))
 def skirt(u,v):   # hangs on all sides, folds deepen towards the hem
  s=per(u);W,D=.81,.41
  if s<1.62:x,y,nx,ny=-W+s,-D,0,-1
  elif s<2.44:x,y,nx,ny=W,-D+s-1.62,1,0
  elif s<4.06:x,y,nx,ny=W-(s-2.44),D,0,1
  else:x,y,nx,ny=-W,D-(s-4.06),-1,0
  o=.018+.045*v*(.5+.5*sin(s*21));drop=(.24+.055*abs(sin(s*pi/.27)))*v;return x+nx*o,y+ny*o,.845-drop
 cloth(skirt,120,4,lambda u,v:crm if v>.74 else red,.0)
 cloth(lambda u,v:(-.83+1.66*u,-.43+.86*v,.848+.004*sin(u*23)*sin(v*11)),10,5,lambda u,v:red,.01)
 basket(-.52,-.14,.85,.19,['c23a2c','d6542f','a82a26']);basket(.02,-.17,.85,.17,['e0a23a','eaba4a','d08a2a'])
 pot(.46,-.14,.85,.30,'4a7f9a');pot(.66,.14,.85,.25,'b0653a');pot(-.68,.20,.85,.24,'7a8f4a')
 for i,c in enumerate(['4a7f9a','c9a24a','8a3f52']):   # bolts of cloth, a little pyramid
  T=SIDE(.02+.0*i,[.10,.27,.185][i],[.93,.93,1.065][i]);turned(T,[(0,-.24),(.045,-.24),(.045,-.215),(.08,-.21),(.082,0),(.08,.21),(.045,.215),(.045,.24),(0,.24)],c,14)
 pot(-.36,.22,.85,.22,'e8dcc0')
def p_anvil():
 """anvil on a barked stump: waisted body, swept horn, hammer resting on the face"""
 axis();place('anvil',0,0,.45)
 turned(FLAT(0,0,0),[(.42,0),(.38,.06),(.34,.20),(.33,.48),(.345,.58),(.31,.60)],lambda i,j:pick([bark,'6b4a2c','5b3f24']),22,lambda a,h:1+.05*sin(5*a)*(1-h)+.02*sin(13*a))
 turned(FLAT(0,0,0),[(.315,.597),(.24,.605),(.16,.60),(.08,.606),(0,.602)],lambda i,j:['d7a868','c4935a'][j%2],22);hoop(FLAT(0,0,0),.335,.44,.02,IR,22)
 S='4a4650'
 for (w0,d0,z0),(w1,d1,z1) in zip(*(lambda q:(q,q[1:]))([(.25,.17,.60),(.25,.17,.64),(.19,.13,.68),(.12,.085,.74),(.11,.08,.80),(.17,.10,.86),(.24,.115,.89),(.25,.115,1.0)])):
  A=[(-w0,-d0,z0),(w0,-d0,z0),(w0,d0,z0),(-w0,d0,z0)];B=[(-w1,-d1,z1),(w1,-d1,z1),(w1,d1,z1),(-w1,d1,z1)]
  for i in range(4):j=(i+1)%4;face(S,A[i],A[j],B[j],B[i])
 face('8d8a94',(-.25,-.115,1.0),(.25,-.115,1.0),(.25,.115,1.0),(-.25,.115,1.0))
 Tn=lambda u,v,h:(-.25-h,u,.95+v*.8+.05*(h/.27)**2);turned(Tn,[(0,0),(.095,0),(.085,.09),(.06,.18),(.03,.25),(0,.27)],S,14)
 box(.33,0,.955,.17,.16,.075,S);bar([(-.14,-.05,1.035),(.08,.02,1.04),(.30,.07,1.06)],.032,.032,oak);turned(lambda u,v,h:(-.17+u*.3+h*-.3,-.06+h,1.045+v),[(0,-.10),(.045,-.10),(.05,-.06),(.04,0),(.05,.06),(.045,.10),(0,.10)],IR,10)
def p_dummy():
 """straw training man: bundled body tied with rope, burlap head with a stitched face, straw hat, round shield"""
 axis();place('dummy',0,0,.4)
 for a in(0,pi/2):bar([(.40*t*cos(a),.40*t*sin(a),.045+.07*(1-abs(t))**2) for t in np.linspace(-1,1,9)],.09,.09,wood)
 turned(FLAT(0,0,0),[(.055,.05),(.05,1.6)],oak,10);bar([(x,0,1.30-.06*(x/.6)**2) for x in np.linspace(-.6,.6,9)],.07,.07,oak)
 f=lambda a,h:1+.05*sin(11*a+h*4)+.03*sin(5*a)
 turned(FLAT(0,0,0),[(.0,.60),(.13,.58),(.25,.56),(.24,.66),(.20,.76),(.185,.80),(.22,.88),(.265,1.02),(.27,1.14),(.235,1.21),(.26,1.30),(.23,1.42),(.12,1.50),(0,1.52)],lambda i,j:STRAWS[0] if (i*3+j)%4 else STRAWS[1],34,f)
 for z,r in((.80,.19),(1.20,.235),(1.49,.115)):hoop(FLAT(0,0,0),r,z,.022,'8a5a2a',18)
 for k in(-1,1):
  turned(lambda u,v,h:(k*(.24+h),u*k,1.285+v-.06*((.24+h)/.6)**2),[(.0,0),(.085,0),(.10,.12),(.075,.26),(.09,.33),(0,.34)],lambda i,j:STRAWS[(i+j)%5],14,f);hoop(lambda u,v,h:(k*(.24+h),u*k,1.285+v-.04),.075,.26,.016,'8a5a2a',12)
  for i in range(12):bar([(k*.56,rr(-.05,.05),1.23+rr(-.05,.05)),(k*.66,rr(-.09,.09),1.21+rr(-.10,.06))],.013,.013,pick(STRAWS))
 for i in range(34):a=rr(0,tau);bar([(.23*cos(a),.23*sin(a),.66),(.27*cos(a),.27*sin(a),.55),(.33*cos(a),.33*sin(a),.44+rr(0,.06))],.013,.013,pick(STRAWS))
 turned(FLAT(0,0,1.50),[(0,0),(.10,.0),(.155,.07),(.175,.17),(.155,.27),(.09,.33),(0,.35)],'d2b98a',18)
 for k in(-1,1):gem(k*.06,-.165,1.70,.02,IR)
 bar([(-.06,-.165,1.62),(0,-.172,1.60),(.06,-.165,1.62)],.012,.012,'8a5a2a',(0,-1,0))
 turned(FLAT(0,0,1.76),[(.17,.02),(.33,-.02),(.34,0),(.17,.05),(.15,.10),(.11,.17),(0,.19)],lambda i,j:STRAWS[(i+j*2)%4],22,lambda a,h:1+.03*sin(4*a));hoop(FLAT(0,0,1.76),.158,.06,.016,'b8322a',18)
 T=FRONT(-.42,-.14,1.08);turned(T,[(.24,-.02),(.25,.0),(.235,.03),(.21,.03)],IR,22);turned(T,[(.215,.02),(.14,.055),(.07,.075)],'b8322a',22);turned(T,[(.075,.07),(.07,.11),(.03,.13),(0,.133)],brass,14)
def p_chest():
 """treasure chest with a domed lid thrown open, iron straps, coins, pearls, cloth"""
 axis();place('chest',0,0,1.0,.6);W,D,H=.94,.56,.46
 for i in range(5):z=.045+i*.087;b=.012*sin((i+.5)/5*pi);box(0,0,z,W+b,D+2*b,.083,OAKS[i%4])
 for x in(-.43,-.15,.15,.43):
  bar([(x,-D/2-.022,.0),(x,-D/2-.038,.22),(x,-D/2-.022,H+.01)],.055,.018,IR,(0,-1,0));bar([(x,D/2+.022,.0),(x,D/2+.038,.22),(x,D/2+.022,H+.01)],.055,.018,IR,(0,1,0))
 for k in(-1,1):
  for y in(-.2,.2):bar([(k*(W/2+.015),y,0),(k*(W/2+.03),y,.22),(k*(W/2+.015),y,H+.01)],.05,.018,IR,(k,0,0))
  bar([(k*(W/2+.03),-.09,.30),(k*(W/2+.07),-.05,.22),(k*(W/2+.07),.05,.22),(k*(W/2+.03),.09,.30)],.022,.022,brass)
 turned(FRONT(0,-D/2-.03,.36),[(.085,0),(.08,.025),(.04,.035),(0,.036)],brass,16)
 cloth(lambda u,v:(-.44+.88*u,-.25+.50*v,H-.03+.10*sin(u*pi)*sin(v*pi)),10,6,lambda u,v:'8a2430')
 for i in range(60):a=rr(0,tau);q=sqrt(rr(0,1));x,y=.38*q*cos(a),.21*q*sin(a);T=FLAT(x,y,H+.0+.11*(1-q*q)+rr(0,.02));turned(T,[(.036,0),(.036,.012),(0,.014)],pick(['ffcf6a','eaa445','f3c65a']),9)
 for i in range(16):a=i*tau/16;gem(.20+.11*cos(a),-.05+.07*sin(a),H+.10,.02,'f3ecdc')
 n=9   # lid: half barrel hinged at the back, opened past upright
 L=lambda x,t,o=0:(x,D/2+.05+(D/2+o)*(1-cos(t))*.0+(.17+o)*sin(t)+.02,H+.02+.27-(.27+o)*cos(t))
 for i in range(n):a,b=i*pi/n,(i+1)*pi/n;c=OAKS[i%4];q=[L(-W/2,a),L(W/2,a),L(W/2,b),L(-W/2,b)];face(c,*q);face(c,*q[::-1])
 for x in(-.43,-.15,.15,.43):bar([L(x,t,.012) for t in np.linspace(0,pi,13)],.055,.02,IR)
 for k in(-1,1):
  for i in range(n):q=[(k*W/2,D/2+.07,H+.29),L(k*W/2,i*pi/n),L(k*W/2,(i+1)*pi/n)];face(OAKS[1],*q);face(OAKS[1],*q[::-1])
def post(T,h,w,c,ball=None):
 """turned fence post with a finial"""
 r=w*.56;turned(T,[(r*1.18,0),(r*1.18,.08),(r,.13),(r*.94,h*.5),(r*.92,h-.20),(r*1.1,h-.17),(r*1.1,h-.13),(r*.72,h-.10),(r*.72,h-.05),(r*1.24,h-.02),(r*1.24,h+.02),(r*.55,h+.05),(r*.80,h+.09),(r*.95,h+.15),(r*.78,h+.21),(r*.3,h+.25),(0,h+.265)],c,14)
def p_post_wood():axis();place('post',0,0,.34,.34);post(FLAT(0,0,0),1.33,.29,'6b4a2c')
def p_post_picket():axis();place('post',0,0,.3,.3);post(FLAT(0,0,0),1.20,.25,'efe8d6')
def stone_pillar(x,y,r,h):
 """round garden pillar of rounded stones with a domed cap"""
 rows=4;g=(h-.02)/rows
 turned(FLAT(x,y,0),[(r*.90,0),(r*.90,h)],rock[4%len(rock)],18)
 for j in range(rows):
  n=7;o=rr(0,1)
  for i in range(n):
   a,b=(i+o)*tau/n+.03,(i+1+o)*tau/n-.03;m=(a+b)/2;c=pick(STONE);q=r*rr(.98,1.05);z0,z1=j*g+.012,(j+1)*g-.012;U=np.linspace(a,b,5);V=[(z0,.90),(z0+.04,.99),((z0+z1)/2,1.03),(z1-.04,.99),(z1,.90)]
   P=lambda t,k:(x+q*k[1]*(1-.07*(abs(t-m)/((b-a)/2))**4)*cos(t),y+q*k[1]*(1-.07*(abs(t-m)/((b-a)/2))**4)*sin(t),k[0])
   for u0,u1 in zip(U,U[1:]):
    for v0,v1 in zip(V,V[1:]):face(c,P(u0,v0),P(u1,v0),P(u1,v1),P(u0,v1))
 turned(FLAT(x,y,h),[(r*.9,0),(r*1.14,.01),(r*1.17,.06),(r*1.08,.12),(r*.80,.18),(r*.42,.215),(0,.225)],STONE[1],20,lambda a,h:1+.012*sin(5*a))
def p_post_stone():
 axis();place('post',0,0,.9,.9);stone_pillar(0,0,.38,.94)
 for i in range(6):a=-pi/2+rr(-1.3,1.3);flowers(.40*cos(a),.42*sin(a),rr(.08,.3),.36)
def p_leanto():
 """small open TalChor shelter: turned posts on stone pads, curved knee braces, swept tiled roof"""
 axis(.05,0);X,Y=1.125,1.4
 for i in(-1,1):
  for j in(-1,1):
   x,y=i*X,j*Y;place('post',x,y,.3,.3);turned(FLAT(x,y,0),[(.17,0),(.17,.10),(.13,.17),(.08,.18)],STONE[0],14);turned(FLAT(x,y,0),[(.095,.16),(.085,.5),(.10,.56),(.08,.62),(.075,1.7),(.10,1.76),(.10,1.84),(.075,1.88),(.085,2.12)],wood,12)
   bar([(x,y-j*.42*t,1.60+.46*sin(t*pi/2)) for t in np.linspace(0,1,8)],.07,.07,oak);bar([(x-i*.42*t,y,1.60+.46*sin(t*pi/2)) for t in np.linspace(0,1,8)],.07,.07,oak)
 for i in(-1,1):bar([(i*X,y,2.12) for y in(-1.55,0,1.55)],.13,.13,wood)
 for j in(-1,1):
  bar([(x,j*Y,2.12) for x in(-1.25,0,1.25)],.13,.13,wood);turned(FLAT(0,j*Y,2.15),[(.05,0),(.06,.25),(.045,.5)],oak,10)
 ap.red[:]=['3c5541','4d6247','52694a','394e40','45624c','607151','465744'];ap.RIDGE[:]=['3c5140','51664b','566b50','334239'];ap.roof(2.85,3.2,2.17,.72,.34)
def p_awning():
 """striped sail on turned poles: sagging cloth, scalloped edge, guy ropes"""
 axis();X,F,B=1.25,-1.4,1.3
 for i in(-1,1):
  for y,h in((F,2.42),(B,2.92)):
   place('post',i*X,y,.3,.3);turned(FLAT(i*X,y,0),[(.15,0),(.15,.10),(.11,.17),(.07,.18)],STONE[0],14);turned(FLAT(i*X,y,0),[(.075,.16),(.065,1.0),(.085,1.06),(.06,1.12),(.052,h-.1),(.075,h-.06),(.075,h),(.04,h+.05),(.06,h+.11),(0,h+.17)],oak,12)
 zz=lambda u,v:2.40+.50*v-.17*sin(pi*u)*(.55+.45*sin(pi*v))-.10*sin(pi*v)
 col=lambda u,v:'b8322a' if int(u*9)%2==0 else 'f3dfb4'
 cloth(lambda u,v:(-1.28+2.56*u,-1.45+2.80*v,zz(u,v)+.008*sin(u*40)),36,14,col)
 cloth(lambda u,v:(-1.28+2.56*u,-1.45-.05*sin(v*pi/2),zz(u,0)+.01-(.13+.11*abs(sin(u*9*pi)))*v),72,2,col,.0)
 for y,v,h in((F-.05,0,2.40),(B+.05,1,2.90)):bar([(-1.28+2.56*u,y,zz(u,v)+.005) for u in np.linspace(0,1,14)],.03,.03,'8a5a2a')
SG={'forge':'2f4a5a','healer':'e9dfc2','market':'efdcae'}
def p_sign(kind):
 """standing shop sign: turned posts, a little swept roof, a carved round board with the trade's emblem in relief"""
 axis();place('sign',0,0,1.7,.35);box(0,0,.05,1.86,.44,.10,STONE[0])
 for k in(-1,1):
  turned(FLAT(k*.72,0,.10),[(.15,0),(.15,.07),(.10,.13),(.075,.18),(.07,.7),(.095,.76),(.07,.82),(.065,1.75),(.09,1.80),(.07,1.86),(.07,2.18)],wood,12)
  bar([(k*(.72-.36*t),0,1.93+.23*sin(t*pi/2)) for t in np.linspace(0,1,8)],.055,.055,oak);bar([(k*(.58+.0*t),0,2.12-.22*t) for t in(0,1)],.02,.02,IR)
  bar([(k*(.70-.16*sin(t*pi)),-.0,.62-.26*t) for t in np.linspace(0,1,8)],.04,.04,oak)
 bar([(x,0,2.18+.05*cos(x*2)) for x in np.linspace(-.92,.92,11)],.12,.12,wood)
 ap.red[:]=['3c5541','4d6247','52694a','394e40','45624c','607151','465744'];ap.RIDGE[:]=['3c5140','51664b','566b50','334239']
 axis(0,0,1);ap.roof(.62,1.95,2.24,.75,.22);axis()
 z=1.36;T=FRONT(0,-.02,z);turned(T,[(0,-.05),(.60,-.05),(.64,-.02),(.64,.03),(.60,.06),(.55,.06),(.53,.035)],wood,36);turned(T,[(.535,.03),(.50,.055),(.47,.03)],brass,36);turned(T,[(.48,.03),(0,.035)],SG[kind],30)
 turned(lambda u,v,h:(-u,.03+h,z+v),[(.60,0),(0,.02)],SG[kind],30)
 for k in(-1,1):bar([(k*.60,0,1.90),(k*.50,0,1.80),(k*.42,0,1.86)],.03,.03,IR)
 Q=lambda x,h,o=.07:(x,-.02-o,z+h)
 if kind=='forge':
  bar([Q(-.30,.02),Q(-.18,.06),Q(0,.08),Q(.24,.08)],.10,.07,'c9ccd2',(0,-1,0));bar([Q(0,.05),Q(0,-.14)],.15,.06,'c9ccd2',(0,-1,0));bar([Q(-.19,-.18),Q(.19,-.18)],.09,.07,'c9ccd2',(0,-1,0))
  bar([Q(-.12,.16),Q(.16,.38)],.04,.04,'c08a48',(0,-1,0));bar([Q(.08,.42),Q(.24,.26)],.11,.08,brass,(0,-1,0))
 elif kind=='healer':
  turned(lambda u,v,h:(u,-.06+min(0,v)*.35,z-.32+h),[(0,0),(.11,0),(.12,.03),(.08,.06),(.17,.14),(.22,.24),(.23,.27),(.19,.27),(0,.20)],'efe8d6',20)
  bar([Q(.08,-.06),Q(.24,.17)],.045,.045,oak,(0,-1,0));bar([Q(-.05,-.06),Q(-.07,.12),Q(-.02,.34)],.022,.022,'4d6a2a',(0,-1,0))
  for i,(h,k) in enumerate([(.02,-1),(.08,1),(.14,-1),(.20,1),(.26,-1),(.32,1)]):
   b=(-.065+.02*i/6,h);L=.17-.012*i;pts=[Q(b[0]+k*L*t,b[1]+L*.75*t+.05*sin(t*pi)) for t in np.linspace(0,1,5)]
   for a,c,w0,w1 in zip(pts,pts[1:],(0,.035,.045,.03),(.035,.045,.03,0)):face('5d7a30',(a[0],a[1]-.01,a[2]-w0),(c[0],c[1]-.01,c[2]-w1),(c[0],c[1]-.01,c[2]+w1),(a[0],a[1]-.01,a[2]+w0)) if k>0 else face('6b8434',(c[0],c[1]-.01,c[2]-w1),(a[0],a[1]-.01,a[2]-w0),(a[0],a[1]-.01,a[2]+w0),(c[0],c[1]-.01,c[2]+w1))
 else:
  turned(lambda u,v,h:(u,-.06+min(0,v)*.4,z-.32+h),[(0,0),(.18,0),(.22,.08),(.27,.18),(.30,.20),(.29,.24),(0,.22)],lambda i,j:['c08a48','a87238'][(i+j)%2],24)
  bar([Q(.27*cos(t),-.10+.34*sin(t),.04) for t in np.linspace(0,pi,16)],.035,.035,'a87238',(0,-1,0))
  for x,h,c in[(-.17,-.05,'c23a2c'),(0,-.03,'e0a23a'),(.17,-.05,'7a9a3a'),(-.08,.07,'d6542f'),(.10,.08,'b8322a')]:turned(FRONT(x,-.06,z+h),[(.095,0),(.09,.04),(.055,.08),(0,.095)],c,14)
P={'hero-sack':p_sack,'kit-flour-sacks':p_flour,'street-hay-bales':p_hay,'kit-display-table':p_table,'kit-anvil-stand':p_anvil,'war-training-dummy':p_dummy,'trade-trade-chest':p_chest,
 'wall-fence-wood-post':p_post_wood,'wall-fence-picket-post':p_post_picket,'wall-stone-wall-low-post':p_post_stone,'hero-lean-to':p_leanto,'hero-awning':p_awning,
 'kit-sign-forge':lambda:p_sign('forge'),'kit-sign-healer':lambda:p_sign('healer'),'kit-sign-market':lambda:p_sign('market')}
if __name__=='__main__':P[ME]();emit(ME,'Fernvale decor · '+ME)
