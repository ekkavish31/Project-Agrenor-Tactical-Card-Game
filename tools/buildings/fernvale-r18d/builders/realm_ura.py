"""Urathal · Palasa · R20"""
from realm_kit import *
from windows import kind,plate,trough,propped,baybox,hoop
import nuance_realms as nr
HAT=[(0,1),(.12,.915),(.25,.80),(.40,.645),(.55,.465),(.68,.305),(.78,.205),(.88,.125),(1,.04)]
def hat(t):
 x,y=zip(*HAT);return float(np.interp(t,x,y))
RV=stone('8e8a80','9d998e','7f7b72','aaa598',cell=1);CL=lime('ea8560')[0];T=timber('8a6240','7a5536','98704a');BO=timber('8e6a44','7e5c3a','9a764e');LV=timber('9a6a3c','8a5c33');TH=timber('ecc56c','e2b95f','f3d07a','d9ae55','e8c068');CUT=timber('a07a38','ad8642','936e30');WI='6a2f48';GR='5e7a3a'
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
# relatives of the louvred window (windows.py says who wears them): same carved timber, leaf paint, clay and straw
def rods(w,h,n=None):
 box(0,-.02,0,w,.05,h,LIT);n=n or max(3,round(w/.15))
 for i in range(n):bar([(-w/2+(i+.5)*w/n,-.08,-h/2),(-w/2+(i+.5)*w/n,-.08,h/2)],.05,.05,T[i%2])
 for v in (-.2,.2):box(0,-.11,v*h,w,.04,.05,T[2])
def bay(x,z):
 """a window seat with rods all round under a brim of straw"""
 baybox(x,z,1.20,1.16,.50,T[1],T[0],lambda w,h,n=None:rods(w,h),TH,CUT[0],.20)
def moon(x,z):
 """a round opening in the clay, rods and a carved ring"""
 disc(x,z,.50,LIT,-.05);[bar([(x+u,-.11,z-sqrt(.24-u*u)),(x+u,-.11,z+sqrt(.24-u*u))],.045,.045,T[0]) for u in (-.36,-.18,0,.18,.36)];ring(x,z,.47,.13,T[2],-.13,24,.18);ring(x,z,.60,.04,WI,-.16,24,.08);box(x,-.12,z,.96,.05,.06,T[1])
def bars(x,z):
 """a broad opening behind a rank of turned rods, one long sill"""
 s=shift(x,0);lift(z,rods,1.22,.94,8);axis(*s);frame(x,z,1.22,.94,.11,T[1],-.10,.18);box(x,-.16,z+.62,1.62,.22,.16,T[0]);box(x,-.18,z-.62,1.58,.30,.11,T[0])
def mat(x,z):
 """a woven mat on a frame, propped out for shade"""
 s=shift(x,0);lift(z,rods,.90,1.02,5);axis(*s);frame(x,z,.90,1.02,.10,T[1],-.10,.16);box(x,-.17,z-.65,1.24,.28,.12,T[0]);propped(x,z+.66,1.16,.92,LV,T[0],-.16,.84,7)
def herbs(x,z):louvre(x,z);trough(x,z-.62,1.0,[T[0],T[1]],-.34,['d9803a','f1e3c4','b0506a','e0b64c'])
PANES=dict(bay=bay,moon=moon,bars=bars,hung=mat,box=herbs)
def louvre2(m,f,x,z):k=kind(m,f);PANES[k](x,z) if k else louvre(x,z)
N_CL=lambda:CL
def straw(RX,RY,E,rise,wall,H,TH=TH,horn=WI,crown=True):
 """the hat, ridge along y in the current frame: bundles of straw in courses over a dark underside; RX, RY to the brim, E half the ridge; it clears a wall `wall` from the ridge that is H high. Returns z(x,y)"""
 z0=H+.12-rise*hat(wall/RX);cx=0;rim=CUT if TH is not TILE else TILERIM
 def P(k,t,s,dz=0):
  """k: side, t: ridge→eave, s: −1..1 along that side"""
  hx,hy=t*RX,E+t*(RY-E);sag=.10*t*abs(s)**4;q=z0+rise*hat(t)+dz+sag
  return (hx,s*hy,q) if k==0 else (-s*hx,hy,q) if k==1 else (-hx,-s*hy,q) if k==2 else (s*hx,-hy,q)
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
    for q in range(4):face(col,A[q],Bt[q],Bt[q+1],A[q+1]);face(rim[0] if i<rows-1 else pick(rim),Bt[q],Lw[q],Lw[q+1],Bt[q+1])
    face(col,A[0],Lw[0],Bt[0]);face(col,A[4],Bt[4],Lw[4])
 for (k,s) in ((0,1),(1,1),(2,1),(3,1)):   # straw rolls down the hips
  pts=[P(k,t,s,.12) for t in np.linspace(.02,1.0,12)]
  for i,(p0,p1) in enumerate(zip(pts,pts[1:])):swept([p0,p1],.27,.20,pick(TH))
 top=lambda x,y:z0+rise*hat(max(abs(x)/RX,(abs(y)-E)/(RY-E),0))
 if not crown:return top   # another roof stands on this one
 rz=z0+rise+.16;bar([(cx,-E-.42,rz+.05),(cx,0,rz),(cx,E+.42,rz+.05)],.46,.36,TH[3],(1,0,0))
 for y in np.arange(-E-.25,E+.3,.36):box(cx,y,rz+.02,.56,.09,.42,T[1])
 bar([(cx,-E-.60,rz+.36),(cx,0,rz+.27),(cx,E+.60,rz+.36)],.17,.17,T[0],(1,0,0))
 for f in (-1,1):
  for k in (-1,1):y=f*(E+.40);bar([(cx-k*.40,y,rz-.14),(cx+k*.10,y+f*.03,rz+.42),(cx+k*.62,y+f*.12,rz+1.12)],.15,.15,T[0]);ball(cx+k*.65,y+f*.13,rz+1.20,.13,horn)
 nr.thatchwork(top,RX,RY,E,rise,straw,[N_CL()],T,horn)
 return top
def jarpot(x,y,q):
 """the chimney: a lidded jar standing on the thatch at height q"""
 if nr.next_chimney()=='clay':
  turned(FLAT(x,y,q-.3),[(.52,0),(.46,.5),(.34,1.1),(.28,1.5),(.36,1.56),(.36,1.70),(.22,1.70),(.18,1.3)],lambda i,j:CL if j not in (4,5) else RV[2],16)
  for i in range(9):a=i*tau/9;ball(x+.47*cos(a),y+.47*sin(a),q+.02,.14,pick(RV))
  fx('smoke',x,y,q+1.9,r=.3);return
 turned(FLAT(x,y,q-.15),[(.30,0),(.33,.30),(.30,.36),(.46,.72),(.48,.98),(.38,1.26),(.24,1.44),(.30,1.56),(.30,1.62),(.20,1.60),(0,1.4)],lambda i,j:'b0563a' if j not in (4,) else '7f3a28',18)
 for i in range(3):a=i*tau/3;box(x+.22*cos(a),y+.22*sin(a),q+1.55,.05,.05,.20,'8a4530')
 turned(FLAT(x,y,q+1.63),[(.40,0),(.40,.05),(.12,.24),(.06,.34),(0,.36)],'b0563a',16);fx('smoke',x,y,q+2.1,r=.3)
def jar(x,y,z,s,c):turned(FLAT(x,y,z),[(0,0),(.20*s,0),(.36*s,.38*s),(.32*s,.68*s),(.15*s,.86*s),(.20*s,.98*s),(.12*s,.97*s),(0,.9*s)],c,14)
def ura_veranda():
 """red clay between carved posts on a high river-stone plinth, one thick straw-hat roof whose brim shelters a veranda, crossed ridge horns, a jar for a chimney"""
 b=(-2.4,1.6,-3.0,3.0);Z,H=.70,3.90
 axis();core(-.4,0,(Z+H)/2,4.0,6.0,H-Z,CL);box(-.4,0,Z/2,4.1,6.1,Z,RV[2]);place('wall',-.4,0,4.3,6.3)
 for f in 'SNW':L=side(b,f);rivers(L+.1,0,Z,RV)
 for f in 'SENW':
  L=side(b,f)
  for x in ([-L/2+.06,0,L/2-.06] if f in 'SN' else [-L/2+.06,-1.12,.92,L/2-.06] if f=='E' else [-L/2+.06,-1,1,L/2-.06]):box(x,-.08,(Z+H)/2,.22,.20,H-Z,pick(T))
  box(0,-.10,Z+.07,L+.16,.24,.17,T[1]);box(0,-.10,H-.40,L+.16,.24,.24,T[0]);vine(L,H-.40,-.24)
  for m,x in enumerate([-1.03,1.03] if f in 'SN' else [-2.05,1.95] if f=='E' else [-2,0,2]):louvre2(m,f,x,Z+1.42)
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
 axis(.42,0,0);top=straw(3.65,3.85,1.15,3.75,2.82,H)
 # jar chimney
 axis();jarpot(-1.4,1.6,top(-1.82,1.6))
 # Palasa: the flood post at the corner, one white band for each high water; wine jars, the shared cloth
 axis(3.05,-2.85,0);bar([(0,-.30,0),(0,-.30,2.65)],.17,.17,T[0]);ball(0,-.30,2.78,.15,WI)
 for z in (.55,.85,1.30,1.62,2.05):box(0,-.30,z,.21,.21,.09,'ede3cf')
 axis()
 jar(2.05,2.45,Z,.85,'a9553a');jar(2.05,1.75,Z,.62,'b8664a')
 side(b,'E');lantern(.86,-.34,Z+2.0)
 finish()
# ---------------------------------------------------------------- the locked parts as pieces
def clay(b,Z,H,posts,wins,vines=True,foot=True):
 """polished red clay between carved posts on the river-stone plinth; posts: face → [x]; wins: face → [x]"""
 body(b,Z,H,CL);x0,x1,y0,y1=b
 if foot:axis();box((x0+x1)/2,(y0+y1)/2,Z/2,x1-x0+.1,y1-y0+.1,Z,RV[2])
 for f in 'SENW':
  L=side(b,f)
  if foot:rivers(L+.1,0,Z,RV)
  for x in [-L/2+.06,L/2-.06]+list(posts.get(f,[])):box(x,-.08,(Z+H)/2,.22,.20,H-Z,pick(T))
  box(0,-.10,Z+.07,L+.16,.24,.17,T[1]);box(0,-.10,H-.40,L+.16,.24,.24,T[0])
  if vines:vine(L,H-.40,-.24)
  for m,x in enumerate(wins.get(f,[])):louvre2(m,f,x,Z+1.42)
def leafdoor(x,Z,w=1.24,h=2.02):
 """two boarded leaves with carved chevrons"""
 for k in (-1,1):
  planks(x+k*w/4,Z+.10,w/2-.02,h,LV,-.08,3)
  for j in range(4):box(x+k*w/4,-.14,Z+1.15+j*.22,w*.34,.04,.05,T[0],k*.55)
 for k in (-1,1):box(x+k*(w/2+.10),-.10,Z+h/2+.1,.18,.20,h+.1,T[1])
 box(x,-.13,Z+h+.22,w+.7,.24,.26,T[0]);ball(x+.10,-.18,Z+1.02,.05,'b5813c');nr.dress_door(nr.next_dress(),x,Z+.10,w*.94,h,-.14,T[1])
def riversteps(x,Z,y0,w=1.6,n=3):
 """steps out from local y = y0"""
 for i in range(n):
  z=Z-(i+1)*Z/(n+.5)
  for k in range(3):box(x+(k-1)*w/3,y0-.19-i*.38,z/2,w/3-.02,.40,z,pick(RV))
def cpost(x,y,Z,H,s=.22):
 """carved veranda post with vine leaves and grapes"""
 box(x,y,(Z+H)/2,s,s,H-Z,T[0]);box(x,y,Z+.12,s+.12,s+.12,.22,T[1]);box(x,y,H-.26,s+.12,s+.12,.14,T[1])
 for k in (-1,1):bar([(x+k*.10,y,H-.58),(x+k*.20,y,H-.34),(x+k*.46,y,H-.10)],.10,.10,T[2])
 for j in range(max(3,round((H-Z)/.45))):ball(x+.08*(1 if j%2 else -1),y-.13,Z+.50+j*.27,.05,WI if j%2 else GR)
def crossrail(a,c,Z,y=0):
 for z in (.16,.86):bar([(a,y,Z+z),(c,y,Z+z)],.08,.08,T[1])
 n=max(1,round((c-a)/.55))
 for i in range(n):s,e=a+(c-a)*i/n,a+(c-a)*(i+1)/n;bar([(s,y+.02,Z+.18),(e,y+.02,Z+.84)],.05,.05,T[2]);bar([(s,y-.03,Z+.84),(e,y-.03,Z+.18)],.05,.05,T[2])
def boardfloor(x0,x1,y0,y1,z):
 """floor boards running across, x0..x1 along the wall"""
 n=max(1,round((x1-x0)/.286))
 for i in range(n):box(x0+(i+.5)*(x1-x0)/n,(y0+y1)/2,z-.035,(x1-x0)/n-.014,abs(y1-y0),.08,pick(BO))
def floodpost(x,y,h=2.65):
 """Palasa: a white band for each high water"""
 bar([(x,y,0),(x,y,h)],.17,.17,T[0]);ball(x,y,h+.13,.15,WI)
 for z in (.55,.85,1.30,1.62,2.05):box(x,y,z,.21,.21,.09,'ede3cf')
def drying(x,z,w,cols,y=-.22):
 for i,c in enumerate(cols):cloth(x+(i-(len(cols)-1)/2)*w*1.12,z,w,w*1.15,c,None,y)
# ================================================================ Palasa's houses
def ura_longhouse():
 """Urathal · long house: the hat drawn out over eight metres, a second small hat over the porch in the middle"""
 b=(-2.3,2.3,-4.2,4.2);Z,H=.65,3.75
 clay(b,Z,H,{'S':[0],'N':[0],'E':[-2.6,-1.05,1.05,2.6],'W':[-2.1,0,2.1]},{'S':[-1.1,1.1],'N':[-1.1,1.1],'E':[-3.35,-1.85,1.85,3.35],'W':[-3.1,-1.05,1.05,3.1]})
 side(b,'E');leafdoor(0,Z);box(0,-.75,Z/2-.06,2.8,1.45,Z-.1,RV[2])
 s=shift(0,-1.5);rivers(2.8,0,Z-.08,RV);axis(*s)
 for k in (-1,1):s=shift(k*1.4,-.75,1 if k>0 else 3);rivers(1.5,0,Z-.08,RV);axis(*s)
 boardfloor(-1.45,1.45,0,-1.55,Z);riversteps(0,Z,-1.52)
 for k in (-1,1):cpost(k*1.25,-1.38,Z,H-.12);s=shift(k*1.25,-.7,1);crossrail(-.6,.55,Z);axis(*s)
 box(0,-1.38,H-.12,2.9,.22,.20,T[0]);vine(2.8,H-.12,-1.51)
 axis();top=straw(3.35,5.15,2.15,3.2,2.3,H);jarpot(-1.2,-2.4,top(-1.2,-2.4))
 axis(2.75,0,1);straw(1.95,1.75,.45,1.75,1.35,H-.05)
 side(b,'E');lantern(.92,-.34,Z+2.0);drying(-3.35,H-.62,.42,['6a2f48','5e7a3a'],-.42)
 axis();floodpost(2.75,-3.9);jar(2.75,3.3,0,.9,'a9553a');jar(2.8,3.85,0,.65,'b8664a');finish()
def ura_twostorey():
 """Urathal · two storeys: clay below, a carved timber gallery round the upper floor, the hat over both"""
 b=(-2.5,2.5,-2.8,2.8);Z,H1,H=.70,3.35,5.95
 clay(b,Z,H1,{'S':[0],'E':[-.35],'N':[0],'W':[0]},{'S':[-1.25,1.25],'E':[-1.55],'N':[-1.25,1.25],'W':[-1.4,1.4]},False)
 clay(b,H1,H,{'S':[0],'E':[0],'N':[0],'W':[0]},{'S':[-1.25,1.25],'E':[-1.4,1.4],'N':[-1.25,1.25],'W':[-1.4,1.4]},True,False)
 side(b,'E');leafdoor(.9,Z);riversteps(.9,Z+.2,-.10);lantern(-.05,-.34,Z+2.0)
 G_=1.05
 for f in 'SENW':
  L=side(b,f);D=L+2*G_
  for x in np.linspace(-L/2,L/2,5):box(x,-G_/2,H1-.06,.16,G_,.18,T[0]);bar([(x,-.08,H1-.75),(x,-.35,H1-.42),(x,-G_+.15,H1-.12)],.10,.10,T[2],(1,0,0))
  boardfloor(-D/2,D/2,.0,-G_,H1+.10);box(0,-G_,H1,D+.05,.14,.24,T[1])
  s=shift(0,-G_+.10)
  for x in (-D/2+.10,-L/6,L/6):cpost(x,0,H1+.10,H-.10,.18)
  for p,q in ((-D/2+.2,-L/6-.1),(-L/6+.1,L/6-.1),(L/6+.1,D/2-.2)):crossrail(p,q,H1+.10)
  box(0,0,H-.10,D,.20,.20,T[0]);vine(D-.2,H-.10,-.13);axis(*s)
 axis();top=straw(4.05,4.35,1.05,3.65,3.45,H);jarpot(-1.5,1.5,top(-1.5,1.5));floodpost(2.85,-3.2)
 side(b,'S');drying(0,H1+.95,.55,['6a2f48','d9b35a','5e7a3a'],-1.02);axis();jar(-2.0,-3.15,0,.85,'a9553a');jar(-1.4,-3.1,0,.6,'b8664a');finish()
def ura_granary_home():
 """Urathal · house and raised granary under one long hat, the porch between them"""
 b=(-2.4,2.4,-.6,3.6);Z,H=.70,3.85;g=(.1,2.2,-3.9,-1.0)
 clay(b,Z,H,{'S':[],'E':[0],'N':[0],'W':[0]},{'E':[-1.0,1.0],'N':[-1.2,1.2],'W':[-1.05,1.05]})
 side(b,'S');leafdoor(-1.3,Z,1.1);riversteps(-1.3,Z+.2,-.10,1.5);lantern(-.38,-.30,Z+2.0)
 axis()
 for x in (.4,1.9):
  for y in (-3.6,-2.45,-1.3):turned(FLAT(x,y,0),[(.17,0),(.13,.62),(.13,.66)],RV[0],12);turned(FLAT(x,y,.64),[(0,0),(.36,.0),(.37,.07),(.22,.16),(0,.18)],pick(RV),16)
 box(1.15,-2.45,.90,2.3,3.1,.16,T[0]);core(1.15,-2.45,2.35,1.94,2.74,2.8,T[1])
 for f in 'SENW':
  L=side(g,f);n=round(L/.24)
  for i in range(n):box(-L/2+(i+.5)*L/n,-.03,2.35,L/n-.02,.09,2.7,pick(LV))
  for z in (1.05,3.62):box(0,-.09,z,L+.16,.18,.18,T[0])
  for k in (-1,1):box(k*(L/2-.02),-.07,2.35,.18,.18,2.8,T[0])
  for j in range(3):box(0,-.09,2.95+j*.14,L*.45,.05,.06,'33241a')
 side(g,'S');planks(0,1.25,.86,1.35,CUT,-.10,4);frame(0,1.92,.86,1.35,.09,T[1],-.12,.12);ball(.28,-.19,1.9,.05,'b5813c')
 for k in (-1,1):bar([(k*.27,-1.0,0),(k*.27,-.12,1.35)],.07,.07,T[2],(1,0,0))
 for i in range(5):box(0,-.92+i*.18,.16+i*.255,.56,.07,.07,T[2])
 axis();cpost(-2.15,-3.7,.24,H-.05);box(-2.15,-3.7,.12,.5,.5,.24,RV[0]);box(-2.15,-2.2,H-.02,.2,3.2,.20,T[0]);box(0,-3.7,H-.02,4.5,.2,.20,T[0]);vine(4.2,H-.02,-3.83)
 axis(0,-.15,0);top=straw(3.30,4.70,1.75,3.25,2.4,H);jarpot(1.15,1.9,top(1.15,1.9))
 axis();floodpost(2.75,-.3)
 for i in range(3):turned(FLAT(-1.75+i*.02,-2.6+i*.52,0),[(0,0),(.24,.02),(.27,.25),(.20,.46),(.06,.52),(.10,.60),(0,.60)],pick(['c9b27a','d8c08a','bfa56c']),12)
 finish()
# ================================================================ public buildings: the same hat in dark curved tiles
TILE=lime('6d4a3a','7a5443','624234','845d4a')
TILERIM=['5a2f26','66362b','4c2820']
def twofloor(b,Z,H1,H,posts,lo,up):clay(b,Z,H1,posts,lo,False);clay(b,H1,H,posts,up,True,False)
def gallery(b,z,H,G_=1.05,faces='SENW',gaps={}):
 """timber gallery on brackets round the upper floor"""
 for f in faces:
  L=side(b,f);D=L+2*G_;k=max(4,round(L/1.5)+1)
  for x in np.linspace(-L/2,L/2,k):box(x,-G_/2,z-.16,.16,G_,.18,T[0]);bar([(x,-.08,z-.85),(x,-.35,z-.52),(x,-G_+.15,z-.22)],.10,.10,T[2],(1,0,0))
  boardfloor(-D/2,D/2,.0,-G_,z);box(0,-G_,z-.10,D+.05,.14,.24,T[1]);s=shift(0,-G_+.10);m=max(3,round(D/2.6));g=np.linspace(-D/2+.10,D/2-.10,m+1)
  for x in g[:-1]:cpost(x,0,z,H-.10,.18)
  for p,q in zip(g,g[1:]):crossrail(p+.1,q-.1,z)
  box(0,0,H-.10,D,.20,.20,T[0]);vine(D-.2,H-.10,-.13);axis(*s)
def carvedgate(x,Z,w=1.9,h=2.3):
 leafdoor(x,Z,w,h)
 for k in (-1,1):
  box(x+k*(w/2+.42),-.18,Z+h/2+.2,.26,.26,h+.5,T[0])
  for j in range(7):ball(x+k*(w/2+.42)+.09*(1 if j%2 else -1),-.32,Z+.35+j*.33,.06,WI if j%2 else GR)
 box(x,-.22,Z+h+.52,w+1.5,.30,.30,T[1])
def pergola(x0,x1,y0,y1,h=2.5,grapes=True):
 """vine arbour in world coordinates"""
 axis();xs=np.linspace(x0,x1,max(2,round((x1-x0)/2.6)+1));ys=np.linspace(y0,y1,max(2,round((y1-y0)/2.6)+1))
 for x in xs:
  for y in ys:box(x,y,h/2,.16,.16,h,T[0]);box(x,y,.10,.28,.28,.2,RV[0])
  box(x,(y0+y1)/2,h+.06,.12,y1-y0+.5,.14,T[1])
 n=round((y1-y0)/.42)
 for i in range(n+1):box((x0+x1)/2,y0+i*(y1-y0)/n,h+.17,x1-x0+.5,.08,.09,T[2])
 for i in range(int((x1-x0)*(y1-y0)*7)):
  x,y=rr(x0-.2,x1+.2),rr(y0-.2,y1+.2);r=rr(.12,.22);ball(x,y,h+.24+rr(-.03,.08),r,pick(['5e7a3a','6f8f3a','4f6a32']))
  if grapes and i%7==0:
   for q in range(5):ball(x+rr(-.06,.06),y+rr(-.06,.06),h-.06-q*.07,.06,WI)
def inn_palasa():
 """Urathal · the river inn of Palasa: a long clay house with an upper gallery under dark curved tiles, two hatted wings, a shaded terrace and the shared granary"""
 b=(-3.6,2.3,-6.97,6.97);w=(-8.6,-3.6,1.7,7.1);e=(2.3,7.3,1.7,7.1);Z,H1,H=.45,3.10,5.70
 for q in (w,e):
  fs='SNW' if q is w else 'SNE';clay(q,Z,H1+.45,{f:[0] for f in fs},{f:([-1.2,1.2] if not(q is e and f=='N') else [1.2]) for f in fs});axis((q[0]+q[1])/2,(q[2]+q[3])/2,1);top=straw(3.75,3.65,.75,3.0,2.7,H1+.45,TILE);jarpot(1.2,-.6 if q is w else .6,top(1.2,.6))
 side(e,'N');leafdoor(-1.2,Z,1.1);riversteps(-1.2,Z+.1,-.05,1.7,1)
 twofloor(b,Z,H1,H,{'S':[-1.6,1.6],'E':[-4.6,-2.3,0],'N':[0],'W':[0,2.3,4.6]},{'S':[-2.25,2.25],'E':[-5.8,-3.5,-1.1],'N':[-1.4,1.4],'W':[5.8,3.5,1.1]},{'S':[-2.1,0,2.1],'E':[-5.8,-3.4,-1.1,1.3],'N':[-1.4,1.4],'W':[5.8,3.4,1.1,-1.3]})
 gallery((b[0],b[1],b[2],1.2),H1+.10,H,.95,'SEW');innsteps(RV,RV[1]);side(b,'S');carvedgate(0,Z);sign(0,H-.62,'inn','5a2a3e',T[0],BRASS,-1.12,.55)
 axis(-.65,0,0);top=straw(4.35,8.35,4.2,4.0,3.9,H,TILE)
 for y in (-2.2,4.2):jarpot(1.3,y,top(1.3,y))
 side(b,'S')
 for k in (-1,1):lantern(k*1.45,-.40,2.6)
 # terrace, granary on staddles, jars
 pergola(-8.27,-3.95,-1.0,1.3,2.55);lift(.13,table,-7.4,.26,[BO[0],T[0],BO[1]],.9,1.9,1);lift(.13,table,-4.95,.26,[BO[0],T[0],BO[1]],.9,1.9,1);axis();box(-6.0,.17,.07,5.0,3.0,.13,RV[2])
 for x in (-8.3,-6.5):
  for y in (-5.8,-4.2):turned(FLAT(x,y,0),[(.17,0),(.13,.62),(.13,.66)],RV[0],12);turned(FLAT(x,y,.64),[(0,0),(.36,.0),(.37,.07),(.22,.16),(0,.18)],pick(RV),16)
 g=(-8.6,-6.2,-6.05,-3.95);box(-7.4,-5,.90,2.6,2.3,.16,T[0]);core(-7.4,-5,1.95,2.3,2.0,2.0,T[1])
 for f in 'SENW':
  L=side(g,f);n=round(L/.24)
  for i in range(n):box(-L/2+(i+.5)*L/n,-.03,1.95,L/n-.02,.09,2.0,pick(LV))
  box(0,-.09,1.05,L+.16,.18,.18,T[0]);box(0,-.09,2.9,L+.16,.18,.18,T[0])
 axis(-7.4,-5,0);straw(1.85,1.75,.35,1.5,1.2,2.95)
 axis();cask(-4.03,-7.42);cask(2.87,-7.24);jar(3.4,-5.0,0,.95,'a9553a');jar(3.9,-5.6,0,.75,'b8664a');bigpot(-3.0,-7.56,'a9553a');bigpot(1.95,-7.5,'a9553a');floodpost(2.75,-6.6,2.9);finish()
def shop_palasa():
 """Urathal · store of Palasa: one great thatch hat over a veranda on every side, shop windows behind carved posts, amphorae in the shade"""
 b=(-4.3,4.3,-3.35,3.35);o=(-6.05,6.05,-5.05,5.05);Z=1.10;H=4.35
 axis();box(0,0,Z/2-.05,12.0,10.0,Z-.14,RV[2])
 for f in 'SENW':L=side(o,f);rivers(L,0,Z-.08,RV)
 for f in 'SENW':L=side(b,f);boardfloor(-L/2-(1.72 if f in 'SN' else 0),L/2+(1.72 if f in 'SN' else 0),0,-1.74,Z)
 clay(b,Z,H,{'S':[-1.3,1.3],'E':[0],'N':[-1.5,1.5],'W':[0]},{'E':[-1.6,1.6],'N':[-2.9,0,2.9],'W':[-1.6,1.6]},True,False)
 side(b,'S');carvedgate(0,Z,1.6,2.1)
 for x in (-2.85,2.85):shelfwindow(x,Z+1.52,1.8,1.45,T[0],T[1])
 for f in 'SENW':
  L=side(o,f);s=shift(0,.25);n=5 if f in 'SN' else 4;g=np.linspace(-L/2+.25,L/2-.25,n+1)
  for x in g[:-1]:cpost(x,0,Z,H-.12)
  for i,(p,q) in enumerate(zip(g,g[1:])):
   if not(f=='S' and i==2):crossrail(p+.1,q-.1,Z)
  box(0,0,H-.12,L-.3,.22,.20,T[0]);vine(L-.6,H-.12,-.13);axis(*s)
 axis()
 for y,z in ((-5.28,1.2),(-5.64,.9),(-6.0,.6),(-6.36,.3)):
  for k in range(4):box((k-1.5)*.6,y,z*UP/2,.58,.38,z*UP,pick(RV))
 axis(0,0,1);top=straw(5.95,6.95,2.15,4.3,4.85,H);jarpot(1.6,-1.7,top(1.6,1.7));side(o,'S');sign(0,H-.52,'shop','5a2a3e',T[0],BRASS,.02,.55)
 for x in (-4.6,-4.0,-3.45,3.6,4.3):axis();jar(x,-4.4,Z,.85 if x<0 else .7,pick(['a9553a','b8664a','8f4a34']))
 side(o,'E');drying(0,H-.30,.62,['6a2f48','d9b35a','5e7a3a','a9553a'],.16);side(b,'S');lantern(-1.35,-.40,Z+2.3);lantern(1.35,-.40,Z+2.3);axis();floodpost(5.95,-5.45,2.9);finish()
def market_palasa():
 """Urathal · open market of Palasa: river-stone piers carry a clay upper floor and a tiled hat, everyone's counters stand in the shade below"""
 u=(-4.55,4.55,-3.35,3.35);Z=.12;H1=3.05;H=5.45
 axis();box(0,0,Z/2,9.4,7.0,Z,RV[2])
 for i in range(13):
  for j in range(10):box(-4.32+i*.72,-3.15+j*.70,Z+.02,.69,.67,.05,pick(RV))
 P=[(x,y) for x in (-4.1,-2.05,2.05,4.1) for y in (-2.9,2.9)]+[(0,2.9)]+[(x,y) for x in (-4.1,4.1) for y in (-1.0,1.0)]
 for x,y in P:
  axis();box(x,y,.55,.62,.62,1.0,RV[1])
  for f in range(4):axis(x,y,f);shift(0,-.31);rivers(.6,Z,1.05,RV)
  axis();box(x,y,1.12,.68,.68,.12,RV[3]);cpost(x,y,1.15,H1-.1,.24)
 for y in (-2.9,2.9):axis(0,y,0);box(0,0,H1-.05,9.0,.26,.26,T[0]);vine(8.6,H1-.05,-.16 if y<0 else .16)
 for x in (-4.1,4.1):axis(x,0,1);box(0,0,H1-.05,6.6,.26,.26,T[0])
 axis();core(0,1.9,H1/2,2.5,1.7,H1,CL);side((-1.25,1.25,1.05,2.75),'S');leafdoor(0,Z,1.2);side((-1.25,1.25,1.05,2.75),'W');louvre(0,1.5,.7);side((-1.25,1.25,1.05,2.75),'E');louvre(0,1.5,.7)
 clay(u,H1+.05,H,{'S':[-1.5,1.5],'E':[0],'N':[-1.5,1.5],'W':[0]},{'S':[-3.0,0,3.0],'N':[-3.0,0,3.0],'W':[-1.6,1.6]},True,False)
 side(u,'E');louvre(-1.6,H1+1.5)
 axis(0,0,1);top=straw(4.75,5.95,1.85,3.7,3.4,H,TILE);jarpot(1.4,1.4,top(1.4,1.4))
 # stair to the upper room, counters
 axis(5.35,-2.6,1)
 for i in range(10):z=(.16+.326*i)*UP;box(i*.38,0,z-.03,.40,1.0,.08,pick(BO));box(i*.38+.18,0,z/2,.05,.9,z,T[1])
 for k in (-1,1):bar([(-.15,k*.5,.05),(3.55,k*.5,2.85)],.10,.24,T[0])
 bar([(-.1,-.5,1.05),(3.55,-.5,3.8)],.08,.08,T[1])
 for i in range(5):box(.1+i*.85,-.5,.65+i*.64,.08,.08,1.0,T[1])
 side(u,'E');leafdoor(1.05,H1+.0,1.0,1.95)
 axis();C=['6a2f48','d9b35a','5e7a3a']
 counter(-3.85,-1.75,-2.6,BO,T[1],.95,.70,False,C);counter(1.75,3.85,-2.6,BO,T[1],.95,.70,False,C[::-1]);axis(3.8,0,1);counter(-1.05,1.05,0,BO,T[1],.95,.70,False,C);axis(-3.8,0,3);counter(-1.05,1.05,0,BO,T[1],.95,.70,False,C)
 side(u,'S');sign(0,H1+.05,'market','5a2a3e',T[0],BRASS,-.34,.62)
 for k in (-1,1):lantern(k*2.05,-.10,H1-.75)
 axis();jar(-4.55,-3.9,0,.8,'a9553a');jar(-3.95,-4.0,0,.6,'b8664a');floodpost(4.75,-3.75);finish()
def hall_(TH,town):
 b=(-3.0,3.0,-3.3,3.3);Z,H1,H=.50,3.15,5.75
 twofloor(b,Z,H1,H,{'S':[-1.55,1.55],'E':[0],'N':[0],'W':[0]},{'S':[-2.25,2.25],'E':[-1.6,1.6],'N':[-1.4,1.4],'W':[-1.6,1.6]},{'S':[-2.1,0,2.1],'E':[-1.6,1.6],'N':[-1.4,1.4],'W':[-1.6,1.6]})
 gallery(b,H1+.10,H,.95);hallsteps(RV,RV[1]);side(b,'S');carvedgate(0,Z,1.7);sign(0,H-.62,'hall','5a2a3e' if TH is TILE else '4f6a32',T[0],BRASS,-1.12,.55)
 axis();low=straw(4.35,4.75,1.6,2.2,3.9,H,TH,crown=False);u=(-1.75,1.75,-2.05,2.05);t=H+1.25;body(u,t,t+1.55,CL)
 for f in 'SENW':
  L=side(u,f);box(0,-.09,t+1.25,L+.2,.22,.22,T[0]);n=round(L/.8)
  for i in range(n+1):box(-L/2+i*L/n,-.08,t+.75,.18,.18,1.5,T[1])
  for i in range(n):box(-L/2+(i+.5)*L/n,-.03,t+.85,L/n-.22,.05,.62,LIT)
 axis();top=straw(2.75,3.05,.95,2.2,1.9,t+1.5,TH,WI if TH is TILE else '5e7a3a');jarpot(3.15,3.55,low(3.15,3.55));side(b,'S')
 for k in (-1,1):lantern(k*1.35,-.40,2.6);cloth(k*2.25,H1+2.2,.5,1.2,'5a2a3e' if TH is TILE else '5e7a3a','d9b35a',-.98,True)
def hall_palasa():
 """Urathal · council house of Palasa: gallery on all four sides and a hat upon a hat, so no side is the front of it"""
 hall_(TILE,'palasa');axis();floodpost(3.55,-3.6,2.9);jar(-3.3,-3.75,0,.85,'a9553a');finish()
VT=timber('d2b878','c4a968','dcc386','b89d5e','cdb272')   # Vinehollow: thatch dulled by the warm springs, moss on low stones
MOSS=['6f8f4a','5e7a3a','7d9a55']
def mossy(b,n=26):
 for f in 'SENW':
  L=side(b,f)
  for i in range(n//4):x=rr(-L/2,L/2);pebble(x,-.10,rr(.05,.30),rr(.12,.26),.07,pick(MOSS))
def inn_vinehollow():
 """Urathal · the vintner's inn of Vinehollow: low mossy stones, dull thatch, a vine arbour grown out from the eave over the guests' tables"""
 b=(-3.6,2.3,-6.97,3.97);e=(2.3,7.7,-6.2,-.6);Z,H1,H=.45,3.10,5.40
 clay(e,Z,H1+.45,{f:[0] for f in 'SNE'},{'S':[-1.4,1.4],'E':[-1.3,1.3],'N':[1.3]});mossy(e);side(e,'N');leafdoor(-1.3,Z,1.1);riversteps(-1.3,Z+.1,-.05,1.7,1)
 axis(5.0,-3.4,1);top=straw(3.85,3.80,.85,3.0,2.8,H1+.45,VT,'5e7a3a');jarpot(1.2,-.6,top(1.2,.6))
 twofloor(b,Z,H1,H,{'S':[-1.6,1.6],'E':[3.3],'N':[0],'W':[-2,2]},{'S':[-2.25,2.25],'E':[4.4],'N':[-1.4,1.4],'W':[-3.6,3.6,0]},{'S':[-2.1,0,2.1],'E':[4.4,2.0],'N':[-1.4,1.4],'W':[-3.6,-1.2,1.2,3.6]});mossy(b)
 gallery((b[0],b[1],b[2],-6.9),H1+.10,H,.95,'S');innsteps(RV,RV[1]);side(b,'S');carvedgate(0,Z);sign(0,H-.62,'inn','4f6a32',T[0],BRASS,-1.12,.55)
 axis(-.65,-1.5,0);top=straw(4.05,6.65,2.8,3.7,3.05,H,VT,'5e7a3a');jarpot(1.3,2.6,top(1.3,2.6));jarpot(-1.3,-1.0,top(-1.3,1.0));side(b,'S')
 for k in (-1,1):lantern(k*1.45,-.40,2.6)
 pergola(-6.14,-3.75,-4.28,1.27,2.75);axis();box(-4.75,-1.6,.07,2.9,5.9,.13,RV[2])
 for y in (-.52,-3.46):lift(.13,table,-4.55,y,[BO[0],T[0],BO[1]],.85,1.9)
 axis()
 for x,y,s in ((-4.4,-8.6,.9),(-5.0,-8.5,.75),(-5.6,-8.6,.85),(3.1,-8.3,.8)):jar(x,y,0,s,pick(['a9553a','b8664a','8f4a34']))
 cask(2.87,-7.24);finish()
def shop_vinehollow():
 """Urathal · cellar shop of Vinehollow: a small thatched house, a vine porch on two posts, the half-sunk cellar door at its end"""
 b=(-4.0,4.0,-3.0,3.0);Z=.55;H=3.65
 clay(b,Z,H,{'S':[-1.5,1.5],'E':[0],'N':[-1.4,1.4],'W':[0]},{'N':[-2.7,0,2.7],'W':[-1.4,1.4],'E':[-1.6]});mossy(b);side(b,'S');leafdoor(0,Z)
 for x in (-2.7,2.7):shelfwindow(x,Z+1.42,1.6,1.25,T[0],T[1])
 riversteps(0,Z+.15,-.02,1.6,2);sign(0,H-.62,'shop','4f6a32',T[0],BRASS,-.36,.5)
 axis(0,0,1);top=straw(3.95,4.95,1.65,3.5,3.0,H,VT,'5e7a3a');jarpot(1.2,-1.4,top(1.2,1.4))
 pergola(-1.3,1.3,-4.8,-3.4,2.45)
 # the cellar: a stone barrel vault let into a bank of earth
 axis(4.75,0,1);n=12
 for i in range(n):
  a,c=pi*i/n,pi*(i+1)/n;r=1.35;q=[(r*cos(t)*k,.35+r*sin(t)*k) for t,k in ((a,1),(c,1),(c,.74),(a,.74))]
  solid(*[[(u,y,v) for u,v in q] for y in (.7,-.62)],pick(RV));solid(*[[(r*1.22*cos(t)*k,y,.2+r*1.22*sin(t)*k) for t,k in ((a,1),(c,1),(c,.8),(a,.8))] for y in (.9,-.35)],pick(MOSS))
 for i in range(7):x=-.84+i*.28;h=.35+sqrt(max(.05,1.0-x*x));box(x,-.45,h/2,.27,.08,h,pick(LV))
 for z in (.4,1.0):box(0,-.51,z,1.8,.04,.08,IRON)
 lantern(1.25,-.75,1.55)
 axis();cask(3.2,-3.7);cask(2.35,-3.75,0,.8);jar(-3.2,-3.6,0,.8,'a9553a');jar(-2.6,-3.7,0,.6,'b8664a');finish()
def hall_vinehollow():
 """Urathal · meeting house of Vinehollow: the council house of the realm in village thatch, vines on its gallery"""
 hall_(VT,'vinehollow');mossy((-3,3,-3.3,3.3))
 for f in 'SE':
  L=side((-3.95,3.95,-4.25,4.25),f)
  for i in range(46):x=rr(-L/2,L/2);ball(x,.05,5.45+rr(-.12,.14)-(rr(0,.5) if i%4==0 else 0),rr(.10,.18),pick(MOSS))
 finish()
