"""Regional villager houses · homes for the realms that had none of their own in the 3D catalog (20 Dec 2026).
Each realm sheet of docs/ART-DIRECTION-SETTLEMENTS-TH.md §3 gets 2–4 houses that differ in structure (footprint, storeys,
roof form, entrance), not only in colour, built to the villager-house standard (tools/buildings/villager.py: every side
finished, bevelled parts, curved shingles, AO) with that file's helpers plus the pieces these realms need:
  thatch_hip()    thick trimmed thatch hip roof: stacked courses with a rounded drip edge and a carved ridge (Urathal)
  brickwall()     honey fired-brick courses (Noluth) · flat_roof(): parapet, coping, projecting vigas, spouts
  clapboard()     painted overlapping boards (Nirtal) · piles(): dark timber piles under a sandstone footing
  logs()          dark oiled whole logs with notched corners (Nuleth upper storeys)
  shutters()      window with shutters in the realm's colour · awning() striped canvas · pennant() trade pole
  hoist()         hoist beam, pulley and rope on a gable (Palfren warehouses) · loading() plank loading door
Realms and houses (catalog ids building-<name>):
  urathal  ura-veranda ura-longhouse ura-granary-home ura-twostorey     terracotta plaster, river-stone plinth, thatch
  noluth   nol-courtyard nol-flat nol-tilehouse                          honey brick, lime-wash, flat roofs, awnings
  nirtal   nir-clapboard nir-balcony nir-pilehouse                      sea-green / white boards, low shingle roofs
  palfren  pal-narrow pal-warehouse-home pal-corner                     tall lime-wash, slate, hoist beams
  nuleth   nul-granite nul-loghouse nul-porch                           granite + logs, very steep snowy slate
  talchor  tal-semi tal-bay                                             pair cottage · bay-window cottage (more Talchor variety)
  python3 <repo>/tools/buildings/regional_houses.py <name>      → Kit-<name>.glb + .site.json (body only)
Run in the work folder prepared by the create-agrenor-building skill. Frame: Z up; map camera sees −y and +x."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import agrenor_parts as ap
from agrenor_parts import *
import kit
from market import ridge_post,corbel
import villager as vg
from villager import side,sub,keep,tw,gend,deck,hood,downpipe,groof,hroof,hip,mono,chim,dormer_on,tube,brace,ivy,PANE,TIM
def plaster(*cs):ap.PLASTERS.update(cs);return cs[0]
def grain(*cs):ap.GRAINS.update(cs);return list(cs)
def stones(cs):rock[:]=cs.split()
def tiles(cs,ridge=None):set_tiles(cs.split(),(ridge or cs).split()[:4])
# ---------------------------------------------------------------- shared pieces
def body(b,h,c,z0=0):
 x0,x1,y0,y1=b;axis();kit.wallbox((x0+x1)/2,(y0+y1)/2,z0+h/2,x1-x0,y1-y0,h,c)
 place("wall",(x0+x1)/2,(y0+y1)/2,x1-x0+.3,y1-y0+.3)
def plinth(L,h,z0=0,y=-.06):
 """coursed stone band on the wall plane y=0 from z0 to h, ending in corner blocks"""
 stonewall(L+.1,h,(),z0);box(0,y-.04,h+.04,L+.26,.3,.1,pick(rock[1:]))
def shutters(x,z,w,cols,style=PANE,frame=True):
 """window without the green Talchor shutters, then plank shutters in the realm colours"""
 win(x,0,z,w,False,style)
 for k in [-1,1]:
  u=x+k*(w/2+.45);mid=z-.15
  box(u,-.09,mid,.46,.12,1.16,dark)
  for j in [-1,0,1]:box(u+j*.15,-.17,mid,.14,.06,1.12,cols[(j+1)%len(cols)])
  for j in [-1,1]:box(u,-.21,mid+j*.38,.46,.04,.08,iron)
def plank_door(x,z0=0,w=1.05,h=2.1,cols=None,hood_=False,steps=True):
 """square-headed plank door at local x on the wall plane (outside −y) with its trigger; steps when it sits above ground"""
 cols=cols or [oak,'965027','ae6532']
 trigger("main",x,-.62)
 box(x,-.04,z0+h/2,w+.3,.1,h+.15,dark)
 n=6
 for i in range(n):box(x-w/2+(i+.5)*w/n,-.11,z0+h/2,w/n-.012,.07,h,pick(cols))
 for zz in [z0+.4,z0+h-.4]:box(x,-.16,zz,w,.04,.09,iron)
 cyl(x+w*.32,-.18,z0+1.05,.06,.03,brass,8)
 box(x,-.14,z0+h+.12,w+.5,.24,.16,pick(rock))
 if z0>.05 and steps:
  for i in range(int(z0/.2+.5)):
   hgt=z0-i*.2;yy=-.35-i*.36
   if hgt<.06:break
   box(x,yy,hgt/2,w+.6,.36,hgt,pick(rock[1:]));place("step",x,yy,w+.6,.38,hgt)
def awning(x,w,z,dep,cols,slope=.45):
 """striped canvas awning on the wall at local x (outside −y), top edge at z, on two iron rods"""
 n=max(3,int(w/.32));
 for i in range(n):
  xx=x-w/2+(i+.5)*w/n
  box(xx,-dep/2,z-slope*dep/2,w/n+.005,dep,.04,cols[i%len(cols)],0,slope)
  box(xx,-dep-.02,z-slope*dep-.12,w/n+.005,.03,.24,cols[i%len(cols)])
 for k in [-1,1]:box(x+k*(w/2-.05),-dep/2,z-slope*dep/2-.05,.035,dep*1.05,.035,iron,0,slope)
def pennant(x,y,h,cols):
 axis();cyl(x,y,h/2,.06,h,'6b4a2e',8);cyl(x,y,h+.06,.09,.1,brass,8)
 for i,c in enumerate(cols):
  z=h-.15-i*.5;face(c,(x,y,z),(x+1.1,y-.05,z-.18),(x,y,z-.36));face(c,(x,y,z-.36),(x+1.1,y-.05,z-.18),(x,y,z))
def hanging(x,z,w,h,c):
 """hand-dyed cloth hanging from a rod on the wall"""
 box(x,-.16,z,w+.2,.05,.05,'6b4a2e')
 for i in range(5):box(x-w/2+(i+.5)*w/5,-.15+.02*(i%2),z-h/2-.05,w/5+.005,.03,h,c)
# ---------------------------------------------------------------- thatch (Urathal)
THATCH=grain('c9a55a','d2ae62','bf9b50','c4a057','b89348','cfa95c')
CUT=grain('8a6a32','7d5f2c','96763a')
def ring(w,d,z,u,bulge=0,dz=0):
 a,b=max(w/2-u,.02),max(d/2-u,.02)
 return [(-a-bulge,-b-bulge,z+dz),(a+bulge,-b-bulge,z+dz),(a+bulge,b+bulge,z+dz),(-a-bulge,b+bulge,z+dz)]
def thatch_hip(w,d,z,s,course=.46,ridge=True):
 """thick trimmed thatch hip in the current frame: eave rectangle w × d (d ≥ w) at z, slope s; returns ridge height.
 Each course is a row of narrow bundles (straw grain runs down the slope) whose trimmed lower ends stand out over the
 course below with a dark cut face; the eave is a deep rounded roll"""
 lerp=lambda p,q,t:tuple(p[k]+(q[k]-p[k])*t for k in range(3))
 solid(ring(w,d,z,0,.04,-.36),ring(w,d,z,0,.14,-.2),'9a7a3a')
 n=max(2,ceil((w/2)/course));uu=w/2/n
 for i in range(n):
  u0,u1=i*uu,(i+1)*uu;lip=.16 if i==0 else .11
  lo=ring(w,d,z,u0,lip,s*u0+(.0 if i==0 else .06));hi=ring(w,d,z,min(u1+.06,w/2),0,s*min(u1+.06,w/2)+.2)
  cutr=ring(w,d,z,u0,lip-.03,s*u0-(.2 if i==0 else .06))
  for j in range(4):
   L=dist(lo[j-1][:2],lo[j][:2]);m=max(1,round(L/.3))
   for k in range(m):
    t0,t1=k/m,(k+1)/m;dz=rr(-.035,.035)
    a0,a1=lerp(lo[j-1],lo[j],t0),lerp(lo[j-1],lo[j],t1);b0,b1=lerp(hi[j-1],hi[j],t0),lerp(hi[j-1],hi[j],t1)
    a0=(a0[0],a0[1],a0[2]+dz);a1=(a1[0],a1[1],a1[2]+dz)
    face(pick(THATCH),a0,a1,b1,b0)
    c0,c1=lerp(cutr[j-1],cutr[j],t0),lerp(cutr[j-1],cutr[j],t1)
    face(pick(CUT),c0,c1,a1,a0)
 zr=z+s*w/2+.18
 if ridge:
  e=max(.3,d/2-w/2)
  box(0,0,zr+.08,.5,2*e+.6,.3,pick(THATCH))
  box(0,0,zr+.3,.22,2*e+.9,.18,'6b4a2e');box(0,0,zr+.42,.12,2*e+.7,.08,'7a5634')
  for j in [-1,1]:
   for k in [-1,1]:tube((k*.05,j*(e+.38),zr+.25),(-k*.42,j*(e+.38),zr+1.0),.055,['6b4a2e','74502f','6b4a2e','5f4128'],.25,False)
  for t in np.linspace(-e,e,max(2,int(2*e/.7))):box(0,t,zr+.12,.6,.08,.12,'6b4a2e')
 return zr
def thatch_roof(b,H,S,o=.5):
 x0,x1,y0,y1=b;cx,cy=(x0+x1)/2,(y0+y1)/2
 if x1-x0<=y1-y0:axis(cx,cy,0);return thatch_hip(x1-x0+2*o,y1-y0+2*o,H-S*o,S)
 axis(cx,cy,1);return thatch_hip(y1-y0+2*o,x1-x0+2*o,H-S*o,S)
URA_TIM=grain('6b4a2e','74502f','5f4128')
def vine_frame(L,z0,h,posts):
 """carved timber frame of the Urathal sheet: posts with notched capitals, sill and head beams, vine carving bands"""
 box(0,-.09,z0+.05,L+.2,.22,.16,URA_TIM[0]);box(0,-.09,z0+h-.08,L+.2,.24,.2,URA_TIM[0])
 for x in posts:
  box(x,-.08,z0+h/2,.22,.22,h-.1,pick(URA_TIM))
  box(x,-.12,z0+h-.32,.32,.16,.16,URA_TIM[2]);box(x,-.12,z0+.3,.3,.14,.12,URA_TIM[2])
 for i in range(int(L/.3)):
  xx=-L/2+.15+i*.3;box(xx,-.2,z0+h-.24,.16,.05,.08,'5e7a3a' if i%3 else URA_TIM[1])
def veranda(x0,x1,dep,zt,posts,steps,c_post=None):
 """Urathal wraparound veranda: river-stone deck edge, planks, carved posts, a low rail, steps"""
 deck(x0,x1,dep,zt,[],steps,True,True)
 for x in posts:
  box(x,-dep+.15,zt+1.3,.22,.22,2.6,c_post or URA_TIM[0]);box(x,-dep+.15,zt+2.5,.34,.3,.14,URA_TIM[2])
  for k in [-1,1]:
   if x0<x+k*.4<x1:box(x+k*.22,-dep+.15,zt+2.32,.42,.1,.1,URA_TIM[1],k*.9)
ROCK_RIVER='8e8a80 9a968c a5a197 85817a b0aca2'
WINE='5a2a3e'
def ura_wall(b,faces,H,c,posts=None,wins=None,z0=.7):
 for f in faces:
  L=side(b,f);plinth(L,z0)
  ps=posts or ([-L/2,0,L/2] if L<5 else [-L/2,-L/6,L/6,L/2])
  vine_frame(L,z0,H-z0,ps)
  for x in (wins if wins is not None else ([-L/4,L/4] if L>=4.4 else [0])):shutters(x,z0+1.3,.6,URA_TIM)
def ura_veranda():
 """Urathal · terracotta cottage on a river-stone plinth, thatch hip, veranda along the lower-right side, wine hanging"""
 stones(ROCK_RIVER);c=plaster('b0583c')
 b=(-2.4,1.6,-3.0,3.0);H=3.6;Z=.7
 body(b,H,c);ura_wall(b,'SNW',H,c)
 L=side(b,'E');plinth(L,Z);vine_frame(L,Z,H-Z,[-L/2,-1.2,.8,L/2])
 plank_door(-.2,Z,1.0,2.05,None,False,False);shutters(-2.15,Z+1.3,.55,URA_TIM);shutters(1.9,Z+1.3,.55,URA_TIM)
 hanging(1.9,Z+2.45,.9,.5,WINE)
 deck(-3.0,3.0,1.6,Z,[],(-.2,1.6),True,True)
 for x in [-2.9,-1.2,.8,2.9]:box(x,-1.45,Z+1.2,.22,.22,2.4,URA_TIM[0]);box(x,-1.45,Z+2.36,.34,.3,.14,URA_TIM[2])
 thatch_roof((-2.4,3.3,-3.0,3.0),H+.2,.95,.45)
 axis();chim(-1.4,1.6,H+2.9,H)
 axis(-2.4,-3.0,0);ivy(.3,.7,3.2)
def ura_longhouse():
 """Urathal · long single-storey house, thatch hip with a cross gable over the door, side porch on posts"""
 stones(ROCK_RIVER);c=plaster('a85238')
 b=(-2.3,2.3,-4.2,4.2);H=3.5;Z=.65
 body(b,H,c);ura_wall(b,'NW',H,c)
 L=side(b,'S');plinth(L,Z);vine_frame(L,Z,H-Z,[-L/2,0,L/2]);shutters(0,Z+1.3,.6,URA_TIM)
 L=side(b,'E');plinth(L,Z);vine_frame(L,Z,H-Z,[-L/2,-2.6,-1.2,1.2,2.6,L/2])
 plank_door(0,Z,1.05,2.1,None,False,False)
 for i in range(3):
  hgt=Z-(i+1)*Z/3.5;yy=-1.72-i*.36;box(0,yy,hgt/2,1.6,.36,hgt,pick(rock[1:]));place("step",0,yy,1.6,.38,hgt)
 for x in [-3.3,-1.9,1.9,3.3]:shutters(x,Z+1.3,.5,URA_TIM)
 hanging(-1.9,Z+2.4,.7,.45,WINE);hanging(1.9,Z+2.4,.7,.45,'5e7a3a')
 # cross gable porch roof on two posts in front of the door
 axis(2.3,0,1)
 for k in [-1,1]:box(k*1.2,-1.5,(H+Z)/2,.24,.24,H-Z+.2,URA_TIM[0]);box(k*1.2,-1.5,Z-.33+.0,.5,.5,Z,pick(rock))
 box(0,-.75,Z-.05,2.8,1.5,.1,'905934');place("floor",0,-.75,2.8,1.5,Z)
 s=sub(0,-.55);thatch_hip(2.9,2.2,H+.1,.9,ridge=False);axis(*s)
 thatch_roof(b,H+.15,.85,.5)
 axis();chim(-.8,-2.6,H+2.7,H)
def ura_granary_home():
 """Urathal · square house with a raised granary on mushroom staddle stones at its front right corner, under one long thatch;
 the thatch runs on over the door steps as a porch (23 Dec 2026: the granary used to stand right across the door)"""
 stones(ROCK_RIVER);c=plaster('b8664a')
 b=(-2.4,2.4,-.6,3.6);H=3.6;Z=.7
 body(b,H,c);ura_wall(b,'NWE',H,c)
 L=side(b,'S');plinth(L,Z);vine_frame(L,Z,H-Z,[-L/2,-.5,L/2]);plank_door(-1.3,Z,1.0,2.05);
 # granary: timber box on staddle stones, plank walls, ladder
 axis();g=(.1,2.2,-3.9,-1.0)
 for x in [.4,1.9]:
  for y in [-3.6,-1.3]:
   cyl(x,y,.32,.12,.64,rock[0],10);cyl(x,y,.72,.34,.14,pick(rock),14);place("barrel",x,y,.35)
 box(1.15,-2.45,.86,2.3,3.1,.14,'905934');place("wall",1.15,-2.45,2.3,3.1)
 for f in 'SEW':
  L=side(g,f)
  for i in range(int(L/.24)):box(-L/2+.12+i*.24,-.05,1.0+1.0,.22,.08,2.0,pick(URA_TIM+['905934']))
  box(0,-.1,1.0,L+.1,.14,.14,URA_TIM[0]);box(0,-.1,2.95,L+.1,.14,.14,URA_TIM[0])
 L=side(g,'S');box(0,-.14,1.9,.9,.06,1.2,'4a3426')
 axis(1.15,-4.2,0)
 for k in [-1,1]:box(k*.28,0,.85,.07,.07,1.9,'7a5634',0,.35)
 for i in range(5):box(0,-.1+i*.0,.2+i*.33,.6,.05,.05,'7a5634')
 # porch: a post on a stone at the outer corner and the eaves beam the thatch rests on
 axis();cyl(-2.15,-3.7,.12,.2,.24,rock[0],10);box(-2.15,-3.7,H/2,.18,.18,H,URA_TIM[0]);place("post",-2.15,-3.7,.2)
 box(-2.15,-2.2,H-.1,.16,3.2,.18,URA_TIM[0]);box(-.95,-3.7,H-.1,2.4,.16,.18,URA_TIM[0])
 thatch_roof((-2.4,2.4,-3.9,3.6),H,.9,.5)
 axis();chim(1.4,2.4,H+3.4,H)
def ura_twostorey():
 """Urathal · two-storey house: plinth, terracotta lower floor, timber gallery upstairs on two sides, thatch hip"""
 stones(ROCK_RIVER);c=plaster('a24e36')
 b=(-2.5,2.5,-2.8,2.8);H1,H=3.4,6.0;Z=.7
 body(b,H,c);ura_wall(b,'NW',H,c,None,None,Z)
 for f,xs in [('S',[-1.3,1.3]),('E',[-1.6])]:
  L=side(b,f);plinth(L,Z);vine_frame(L,Z,H1-Z,[-L/2,0,L/2] if f=='S' else [-L/2,-.4,L/2]);vine_frame(L,H1,H-H1,[-L/2,0,L/2])
  for x in xs:shutters(x,Z+1.3,.55,URA_TIM)
  for x in [-L/4,L/4]:shutters(x,H1+1.4,.5,URA_TIM)
 L=side(b,'E');plank_door(.9,Z,1.0,2.05);hanging(-1.6,H1-.2,.8,.5,WINE)
 # gallery: cantilevered on beams along the two visible sides
 for f in 'SE':
  L=side(b,f)
  for x in np.linspace(-L/2,L/2,5):box(x,-.55,H1+.05,.18,1.1,.18,URA_TIM[0])
  box(0,-.55,H1+.18,L+1.0,1.1,.08,'905934')
  box(0,-1.05,H1+1.05,L+1.0,.1,.1,URA_TIM[1]);box(0,-1.05,H1+.35,L+1.0,.08,.08,URA_TIM[1])
  for i in range(int((L+1)/.25)):box(-L/2-.5+.12+i*.25,-1.05,H1+.7,.06,.06,.7,URA_TIM[0])
  for x in [-L/2-.4,L/2+.4]:box(x,-1.05,(H1+H)/2,.18,.18,H-H1,URA_TIM[0])
 thatch_roof((-2.5,3.55,-3.85,2.8),H+.1,.9,.5)
 axis();chim(-1.5,1.5,H+2.9,H)
# ---------------------------------------------------------------- Noluth (honey brick, lime-wash, flat roofs)
BRICK='c8955a d0a066 bd8a50 c99a60 b88448'
LIME=plaster('ede3cf')
BEAM=grain('6b4a2e','5f4128')
AWN=['b23a2a','ede3cf','d9822b','ede3cf','7fa6c2','ede3cf']
def brickwall(L,h,holes=(),z0=0,bw=.44,bh=.19):
 z=z0;i=0
 while z<h-.04:
  hh=min(bh,h-z);x=-L/2-(bw/2 if i%2 else 0)
  while x<L/2:
   a,b=max(x,-L/2),min(x+bw,L/2)
   if b-a>.06 and not any(a<x1 and b>x0 and z<zz1 and z+hh>zz0 for x0,x1,zz0,zz1 in holes):
    box((a+b)/2,-.04,z+hh/2,b-a-.025,.12,hh-.025,pick(rock))
   x+=bw
  z+=hh;i+=1
def brick_arch_win(x,z,w=.6):
 """window in lime-wash with a patterned brick surround (Noluth sheet)"""
 shutters(x,z,w,['7fa6c2','6f96b2','86aec8'])
 for i in range(7):
  a=i*pi/6;box(x+(w/2+.32)*cos(a),-.2,z+.24+(w/2+.32)*.76*sin(a),.16,.08,.2,pick(rock),0,0)
def lime_face(L,H,z0=0):
 """lime-washed band over a brick base on the wall plane: the base courses stay brick, the upper wall white"""
 brickwall(L,min(1.0,H),(),z0)
def flat_roof(b,H,par=.7,vigas=True,faces='SE'):
 x0,x1,y0,y1=b;axis()
 box((x0+x1)/2,(y0+y1)/2,H+.05,x1-x0+.1,y1-y0+.1,.12,'b8a68a')
 for f in 'SENW':
  L=side(b,f);brickwall(L+.3,H+par,(),H)
  for i in range(int((L+.3)/.5)+1):box(-L/2-.15+i*(L+.3)/max(1,int((L+.3)/.5)),-.03,H+par+.06,.44,.32,.12,pick(rock))
  if vigas and f in faces:
   for xx in np.linspace(-L/2+.4,L/2-.4,max(2,int(L/.8))):cyl_y(xx,H-.2,.11,.45)
  if f in faces:box(L/2-.6,-.35,H+.15,.18,.7,.14,'b07a40',0,-.25)
def roof_clutter(x,y,H):
 """things people keep on a Noluth flat roof: a hatch, water jars, a drying frame with cloth"""
 axis(x,y,0);box(0,0,H+.3,.9,.9,.4,'b8a68a');box(0,0,H+.52,1.0,1.0,.06,BEAM[0])
 for i,(jx,jy) in enumerate([(1.0,.2),(1.3,-.3),(1.5,.4)]):cyl(jx,jy,H+.35,.2,.5,'b0653a',12,.7);cyl(jx,jy,H+.62,.12,.06,'9a5530',10)
 for k in [-1,1]:box(-1.4,k*.8,H+.75,.07,.07,1.3,BEAM[0])
 box(-1.4,0,H+1.38,.07,1.7,.07,BEAM[0])
 for i,c in enumerate(['b23a2a','d9822b','ede3cf']):box(-1.4,-.5+i*.5,H+1.0,.03,.42,.7,c)
def cyl_y(x,z,r,ln):
 """round beam end sticking out of the wall plane (−y) at local x, z"""
 n=8;solid(*[[(x+r*cos(i*tau/n),yy,z+r*sin(i*tau/n)) for i in range(n)] for yy in [0.02,-ln]],BEAM[0])
 face('d7a868',*[(x+r*.85*cos(i*tau/n),-ln-.01,z+r*.85*sin(i*tau/n)) for i in range(n)][::-1])
def nol_wall(b,faces,H,wins=None):
 for f in faces:
  L=side(b,f);brickwall(L,1.0)
  box(0,-.08,1.04,L+.12,.2,.1,pick(rock))
  for x in (wins if wins is not None else ([-L/4,L/4] if L>=4.4 else [0])):brick_arch_win(x,1.95,.55)
  for k in [-1,1]:
   for z in np.arange(1.1,H,.42):box(k*(L/2-.1),-.06,z+.1,.34 if int(z/.42)%2 else .22,.16,.18,pick(rock))
def nol_courtyard():
 """Noluth · low wide house around a small walled court with a wide brick arch to the lower right; flat roof, pennant"""
 stones(BRICK);c=LIME
 b=(-2.8,.6,-3.4,3.4);H=3.4
 body(b,H,c);nol_wall(b,'SNW',H)
 L=side(b,'E');brickwall(L,1.0);box(0,-.08,1.04,L+.12,.2,.1,pick(rock))
 brick_arch_win(-2.2,1.95,.55);brick_arch_win(2.2,1.95,.55)
 plank_door(0,0,1.0,2.1,['8a5a2a','7a4e24','94642e']);awning(0,2.2,2.75,1.0,AWN)
 flat_roof(b,H);roof_clutter(-1.2,-.5,H)
 # court wall with an arch, open to the sky
 axis();cw=(.6,3.4,-3.4,3.4)
 for f,L0 in [('S',2.8),('N',2.8)]:
  L=side(cw,f);brickwall(L,2.1);box(0,-.06,2.18,L+.2,.32,.12,pick(rock))
 L=side(cw,'E')
 brickwall(L,2.1,[(-1.1,1.1,0,2.1)])
 for i in range(13):
  a=i*pi/12;box(1.25*cos(a),-.06,1.6+1.0*sin(a),.3,.24,.22,pick(rock))
 box(0,-.06,2.75,L+.2,.32,.14,pick(rock))
 for x in [-L/2,L/2]:box(x,-.06,1.4,.4,.4,2.8,pick(rock))
 place("wall",3.4,-2.3,.4,2.2);place("wall",3.4,2.3,.4,2.2);place("wall",2.0,-3.4,2.8,.4);place("wall",2.0,3.4,2.8,.4)
 axis();box(2.0,0,.04,2.6,6.6,.08,'c9b28a')
 pennant(2.9,2.9,5.2,['b23a2a','d9822b','7fa6c2'])
 axis();barrel(1.6,2.4,.95);crate(1.3,-2.6,0,.6)
def nol_flat():
 """Noluth · two-storey brick house, upper storey stepped back with a roof terrace, flat roofs with vigas"""
 stones(BRICK);c=LIME
 b=(-2.6,2.6,-2.8,2.8);H1=3.3
 body(b,H1,c);nol_wall(b,'SENW',H1,[])
 L=side(b,'S');brick_arch_win(-1.3,1.95,.55);brick_arch_win(1.3,1.95,.55)
 L=side(b,'E');plank_door(.6,0,1.0,2.1,['8a5a2a','7a4e24','94642e']);brick_arch_win(-1.6,1.95,.55)
 awning(.6,1.8,2.7,.9,AWN[2:])
 flat_roof(b,H1,.55,True,'SE')
 u=(-2.6,.6,-.6,2.8);body(u,2.9,c,H1);axis()
 for f in 'SENW':
  L=side(u,f);brickwall(L,H1+.6,(),H1)
  if f in 'SE':brick_arch_win(0,H1+1.6,.5)
 flat_roof(u,H1+2.9,.45,True,'SE');axis();cyl(.0,-1.9,H1+.4,.22,.55,'b0653a',12,.7);cyl(1.8,-1.6,H1+.4,.22,.55,'b0653a',12,.7)
 # terrace railing in front of the upper storey
 axis(.6+1.0,-.2,0)
 for i in range(8):box(-1.0+i*.29,-1.0,H1+.95,.06,.06,.6,BEAM[0])
 pennant(-2.2,-2.4,7.6,['d9822b','7fa6c2'])
 axis();chim(-1.9,2.2,H1+2.9+1.4,H1+2.9)
def nol_tilehouse():
 """Noluth · long brick house with a low honey-tile hip roof, a deep arcaded porch on brick piers along the lower left"""
 stones(BRICK);c=LIME;tiles('c08a4e cc9658 b47e44 d2a062 bb8549','b47e44 c08a4e cc9658 8a5a2a')
 b=(-2.4,2.4,-2.4,4.0);H=3.5
 body(b,H,c);nol_wall(b,'ENW',H)
 L=side(b,'S');brickwall(L,1.0);plank_door(-1.2,0,1.0,2.1,['8a5a2a','7a4e24','94642e']);brick_arch_win(1.2,1.95,.55)
 # arcade: piers and round brick arches in front of the S wall
 axis(0,-2.4,0)
 for x in [-2.35,-.8,.8,2.35]:
  box(x,-1.6,H/2-.1,.42,.42,H-.2,pick(rock));place("barrel",x,-1.6,.24)
 for a0,a1 in [(-2.35,-.8),(-.8,.8),(.8,2.35)]:
  cx,r=(a0+a1)/2,(a1-a0)/2-.21
  for i in range(9):
   a=i*pi/8;box(cx+r*cos(a),-1.6,2.3+r*.8*sin(a),.22,.42,.22,pick(rock))
 box(0,-1.6,H-.2,5.1,.44,.5,LIME)
 box(0,-.8,.04,5.0,1.7,.08,'c9b28a')
 hroof((-2.4,2.4,-4.2,4.0),H,.42,.45)
 axis();chim(1.2,2.6,H+2.2,H)
 pennant(2.9,4.6,5.0,['b23a2a','ede3cf'])
# ---------------------------------------------------------------- Nirtal (clapboard, sandstone footing, low shingles)
SAND='8c8a72 98967e a3a189 85836b aeac94'
GREEN=grain('6e9a8e','76a296','668f84')
WHITE=grain('e4e2d6','dcdacc','ebe9de')
PILE=grain('3a3430','443c36')
SHUT=grain('4f7f7a','5a8a84')
def clapboard(L,z0,z1,cols,holes=()):
 z=z0
 while z<z1-.05:
  hh=min(.22,z1-z)
  segs=[(-L/2,L/2)]
  for a,b,c,d in holes:
   if c<z+hh and d>z:segs=[q for s0,s1 in segs for q in ((s0,min(s1,a)),(max(s0,b),s1)) if q[1]-q[0]>.06]
  for s0,s1 in segs:box((s0+s1)/2,-.06,z+hh/2,s1-s0,.06,hh+.03,pick(cols),0,0)
  z+=hh
 for k in [-1,1]:box(k*(L/2+.02),-.08,(z0+z1)/2,.14,.14,z1-z0,WHITE[0])
def nir_wall(b,faces,H,cols,z0=.7,wins=None):
 for f in faces:
  L=side(b,f);plinth(L,z0);clapboard(L,z0+.1,H,cols)
  for x in (wins if wins is not None else ([-L/4,L/4] if L>=4.4 else [0])):shutters(x,z0+1.35,.55,SHUT,'pane')
def upturn(w,d,z):
 """slightly upturned eave tips at the four corners of a roof in the current frame"""
 for i in [-1,1]:
  for j in [-1,1]:box(i*(w/2-.1),j*(d/2+.02),z+.1,.5,.14,.1,'4a352e',-i*.5)
def nir_roof(b,H,S,along='x',o=.55):
 x0,x1,y0,y1=b;cx,cy=(x0+x1)/2,(y0+y1)/2
 if along=='x':span,ln=y1-y0,x1-x0;axis(cx,cy,1)
 else:span,ln=x1-x0,y1-y0;axis(cx,cy,0)
 RW,RD=span+2*o,ln+2*o;roof(RW,RD,H-S*o,S,.3);upturn(RW,RD,H-S*o)
 return H-S*o+S*RW/2
def iron_rail(L,z,dep):
 box(0,-dep,z+.95,L,.06,.06,iron);box(0,-dep,z+.15,L,.05,.05,iron)
 for i in range(int(L/.14)):
  xx=-L/2+.07+i*.14;box(xx,-dep,z+.55,.025,.025,.8,iron)
  if i%4==2:cyl(xx,-dep,z+.55,.08,.02,iron,8)
def buoy(x,z,c='c9a243'):cyl(x,-.25,z,.16,.34,c,10,.8);cyl(x,-.25,z+.22,.03,.12,iron,6);box(x,-.12,z+.3,.03,.2,.03,iron)
def nir_clapboard():
 """Nirtal · sea-green clapboard house on a sandstone footing, low upturned shingle roof, painted buoys by the door"""
 stones(SAND);tiles('4f6f6a 587a74 46625e 5f817a 4a6a70','3e5a56 4a6a64 557670 2e4440')
 b=(-2.3,2.3,-3.0,3.0);H=3.7;Z=.7
 body(b,H,WHITE[0]);nir_wall(b,'SNW',H,GREEN)
 L=side(b,'E');plinth(L,Z);clapboard(L,Z+.1,H,GREEN,[(-.7,.7,0,Z+2.3)])
 plank_door(0,Z,1.0,2.05,SHUT);shutters(-1.9,Z+1.35,.5,SHUT,'pane');shutters(1.9,Z+1.35,.5,SHUT,'pane')
 buoy(-1.0,Z+1.9);buoy(1.0,Z+1.9,'b23a2a')
 top=nir_roof(b,H,.62,'y')
 for f in 'SN':side(b,f);kit.gable(4.6,H,.62*2.3,c=GREEN[0]);box(0,-.1,H+.06,4.8,.2,.18,WHITE[0])
 side(b,'S');shutters(0,H+.75,.4,SHUT,'pane')
 axis();chim(-1.0,1.6,top+.9,H)
def nir_balcony():
 """Nirtal · two-storey white house, green upper boards, a covered balcony with iron railings across the lower right"""
 stones(SAND);tiles('587a74 4f6f6a 5f817a 46625e 66867e','3e5a56 4a6a64 557670 2e4440')
 b=(-2.6,2.0,-2.8,2.8);H1,H=3.4,6.2;Z=.7
 body(b,H,WHITE[0])
 for f in 'SNW':
  L=side(b,f);plinth(L,Z);clapboard(L,Z+.1,H1,WHITE);clapboard(L,H1,H,GREEN);box(0,-.12,H1,L+.2,.14,.16,PILE[0])
  for x in ([-L/4,L/4] if L>=4.4 else [0]):shutters(x,Z+1.35,.55,SHUT,'pane');shutters(x,H1+1.3,.5,SHUT,'pane')
 L=side(b,'E');plinth(L,Z);clapboard(L,Z+.1,H1,WHITE,[(-1.4,-.4,0,Z+2.3)]);clapboard(L,H1,H,GREEN,[(-.6,.6,H1,H1+2.2)])
 plank_door(-.9,Z,.95,2.05,SHUT);shutters(1.4,Z+1.35,.5,SHUT,'pane')
 plank_door(0,H1,1.0,2.0,SHUT,False,False);site['doors'].pop()
 # balcony on brackets
 box(0,-.6,H1+.05,L-.2,1.2,.1,'905934')
 for x in np.linspace(-L/2+.3,L/2-.3,5):box(x,-.4,H1-.25,.12,.8,.12,PILE[0],0,-.6)
 axis(2.0,0,1);iron_rail(L-.2,H1+.05,1.15)
 for x in [-L/2+.2,L/2-.2]:box(x,-1.15,(H1+H)/2+.1,.14,.14,H-H1-.2,WHITE[0])
 s=sub(0,-.6);roof(L+.3,1.3,H-.4,.35,.3);axis(*s)
 top=nir_roof(b,H,.55,'y',.5)
 for f in 'SN':side(b,f);kit.gable(4.6,H,.55*2.3,c=GREEN[0]);box(0,-.1,H+.06,4.8,.2,.18,WHITE[0])
 axis();chim(-1.6,-1.6,top+.8,H)
def piles(x0,x1,y0,y1,h):
 for x in np.linspace(x0,x1,max(2,int((x1-x0)/1.2)+1)):
  for y in np.linspace(y0,y1,max(2,int((y1-y0)/1.2)+1)):
   if x in (x0,x1) or y in (y0,y1):cyl(x,y,h/2,.14,h,pick(PILE),8);place("barrel",x,y,.18)
def nir_pilehouse():
 """Nirtal · waterside house raised on dark timber piles with a plank walk, stair up to a long covered porch"""
 stones(SAND);tiles('4a6a70 587a74 46625e 5f817a 4f6f6a','3e5a56 4a6a64 557670 2e4440')
 b=(-2.3,2.3,-3.2,3.2);Z=1.25;H=Z+2.9
 axis();piles(-2.3,2.3,-3.2,3.2,Z)
 box(0,0,Z-.06,4.9,6.6,.14,'905934')
 body((-2.3,1.0,-3.2,3.2),H-Z,WHITE[0],Z)
 axis()
 for f in 'SNW':
  L=side((-2.3,1.0,-3.2,3.2),f);clapboard(L,Z,H,GREEN)
  for x in ([-L/4,L/4] if L>=4.4 else [0]):shutters(x,Z+1.4,.55,SHUT,'pane')
 L=side((-2.3,1.0,-3.2,3.2),'E');clapboard(L,Z,H,GREEN,[(-.5,.5,Z,Z+2.1)]);plank_door(0,Z,.95,2.0,SHUT,False,False)
 shutters(-2.0,Z+1.4,.5,SHUT,'pane');shutters(2.0,Z+1.4,.5,SHUT,'pane');buoy(-1.0,Z+1.9);buoy(1.1,Z+1.9,'b23a2a')
 # porch deck (y −3.2..3.2, x 1.0..2.3) is walkable; stair down to the ground at the front
 axis(2.3,0,1);place("floor",0,.65,6.4,1.3,Z)
 iron_rail(6.4,Z,.0);site['blocks'][:]=[k for k in site['blocks'] if k['role']!='wall' or k.get('w',0)<6]
 for x in [-3.1,-1.0,1.0,3.1]:box(x,-.05,Z+1.3,.18,.18,2.6,WHITE[0])
 axis(1.65,0,0);roof(1.6,6.8,H-.25,.3,.3)
 axis(0,-3.2,0)
 for i in range(6):
  hgt=Z-(i+1)*Z/6.5;yy=-.25-i*.3
  if hgt>.04:box(1.65,yy,hgt/2,1.1,.3,hgt,pick(['905934','965027']));place("step",1.65,yy,1.1,.32,hgt)
 axis();place("wall",-.65,0,3.6,6.7)
 top=nir_roof((-2.3,2.3,-3.2,3.2),H,.5,'y',.45)
 for f in 'SN':side(b,f);kit.gable(4.6,H,.5*2.3,c=GREEN[0]);box(0,-.1,H+.06,4.8,.2,.18,WHITE[0])
 axis();chim(-1.2,1.8,top+.9,H)
# ---------------------------------------------------------------- Palfren (tall lime-wash, slate, hoists)
HARBOR='6f6b66 7a7671 85817b 66625e 8d8983'
WHITEW=plaster('f1eee6')
SHIP=grain('4a3a2c','54432f','3f3226')
PSHUT=grain('5c7c99','547390','6585a2')
SLATE_BG='4e5f70 56677a 475768 5c6d80 4a5b6c'
def hoist(L,top):
 """hoist beam out of the gable just under the ridge, pulley, rope and hook"""
 box(0,-.7,top-.6,.26,1.6,.26,SHIP[0]);box(0,-.2,top-.95,.18,.7,.18,SHIP[1],0,.8)
 cyl(0,-1.35,top-.82,.16,.1,iron,12);box(0,-1.5,top-2.4,.035,.035,3.0,'c8b48a')
 box(0,-1.5,top-3.95,.12,.12,.12,iron)
def loading(z,w=1.0,h=1.6):
 box(0,-.04,z+h/2,w+.26,.1,h+.2,SHIP[0])
 for i in range(4):box(-w/2+(i+.5)*w/4,-.1,z+h/2,w/4-.01,.06,h,pick(PSHUT))
 box(0,-.14,z+h*.5,w,.04,.08,iron);box(0,-.26,z-.07,w+.4,.5,.1,SHIP[1])
def warehouse_mark(z):
 n=R.choice([0,1,2])
 if n==0:cyl(0,-.12,z,.28,.04,'b23a2a',14)
 elif n==1:face('3d5a86',(-.3,-.12,z-.25),(.3,-.12,z-.25),(0,-.12,z+.28))
 else:box(0,-.12,z,.08,.04,.6,'2e3a44');box(0,-.12,z+.18,.36,.04,.07,'2e3a44');box(0,-.12,z-.22,.4,.04,.08,'2e3a44')
def pal_wall(b,faces,H,floors,z0=.9):
 for f in faces:
  L=side(b,f);stonewall(L+.1,z0);box(0,-.1,z0+.04,L+.24,.28,.1,pick(rock))
  for k in [-1,1]:box(k*(L/2+.02),-.08,(z0+H)/2,.18,.16,H-z0,SHIP[0])
  for zf in floors:box(0,-.08,zf,L+.1,.14,.14,SHIP[0])
  for i,zf in enumerate([z0]+list(floors)):
   for x in ([-L/4,L/4] if L>=3.8 else [0]):shutters(x,zf+1.3,.5,PSHUT,'pane')
def pal_narrow():
 """Palfren · tall narrow three-storey house, gable to the street with a hoist and loading doors on every floor"""
 stones(HARBOR);tiles(SLATE_BG,'3e4c5a 4a5a6a 56667a 2e3a46')
 b=(-1.9,1.9,-3.4,3.4);F1,F2,H=3.2,5.6,7.9
 body(b,H,WHITEW);pal_wall(b,'ENW',H,[F1,F2])
 L=side(b,'S');stonewall(L+.1,.9);box(0,-.1,.94,L+.24,.28,.1,pick(rock))
 for k in [-1,1]:box(k*(L/2+.02),-.08,H/2,.18,.16,H,SHIP[0])
 plank_door(-.8,0,.95,2.1,SHIP);warehouse_mark(2.6)
 for zf in [F1,F2]:box(0,-.08,zf,L+.1,.14,.14,SHIP[0]);axis(.4,-3.4,0);loading(zf+.2,1.0,1.7);axis(0,-3.4,0)
 shutters(-1.05,F1+1.3,.45,PSHUT,'pane');shutters(-1.05,F2+1.3,.45,PSHUT,'pane')
 top=groof(b,H,1.45,'y',.3,.25,'',None,False)
 side(b,'S');kit.gable(3.8,H,1.45*1.9,c=WHITEW);win(0,0,H+.9,.5,False,PANE);hoist(3.8,top)
 side(b,'N');kit.gable(3.8,H,1.45*1.9,c=WHITEW);win(0,0,H+.9,.45,False,PANE)
 axis();chim(-1.0,2.4,top+.6,H)
def pal_warehouse_home():
 """Palfren · wide warehouse-home: two gables side by side to the street, ground-floor loading arch, slate roofs"""
 stones(HARBOR);tiles('56677a 4e5f70 5c6d80 475768 62738a','3e4c5a 4a5a6a 56667a 2e3a46')
 b=(-3.4,3.4,-2.6,2.6);F1,H=3.3,6.1
 body(b,H,WHITEW);pal_wall(b,'ENW',H,[F1])
 L=side(b,'S');stonewall(L+.1,.9);box(0,-.1,.94,L+.24,.28,.1,pick(rock));box(0,-.08,F1,L+.1,.14,.14,SHIP[0])
 for k in [-1,0,1]:box(k*(L/2+.02),-.08,H/2,.18,.16,H,SHIP[0])
 # big loading arch on the left bay, house door on the right bay
 axis(-1.7,-2.6,0);brk=[(-1.1,1.1,0,2.6)]
 for i in range(11):a=i*pi/10;box(1.2*cos(a),-.06,2.2+1.0*sin(a),.26,.24,.24,pick(rock))
 for i in range(6):box(-.9+i*.36,-.1,1.25,.34,.06,2.5,pick(SHIP))
 warehouse_mark(F1+.9)
 axis(1.7,-2.6,0);plank_door(0,0,.95,2.1,SHIP);loading(F1+.2,.95,1.6)
 axis(-1.7,-2.6,0);shutters(0,F1+1.3,.45,PSHUT,'pane')
 for cx in [-1.7,1.7]:
  bb=(cx-1.7,cx+1.7,-2.6,2.6);top=groof(bb,H,1.2,'y',.3,.25,'',None,False)
  side(bb,'S');kit.gable(3.4,H,1.2*1.7,c=WHITEW);win(0,0,H+.75,.45,False,PANE)
  side(bb,'N');kit.gable(3.4,H,1.2*1.7,c=WHITEW)
 axis(-1.7,-2.6,0);hoist(3.4,top)
 axis();box(0,0,H+1.2*1.7+.1,.3,5.6,.3,SHIP[0])
 axis();chim(3.0,1.6,top+.5,H)
def pal_corner():
 """Palfren · L-shaped corner house: a three-storey tower wing on the corner with a hip roof, a two-storey wing beside it"""
 stones(HARBOR);tiles('4a5b6c 4e5f70 56677a 5c6d80 475768','3e4c5a 4a5a6a 56667a 2e3a46')
 t=(-.2,3.0,-3.0,.2);w=(-3.0,3.0,.2,3.0);F1,F2,HT,HW=3.2,5.6,8.0,5.6
 body(t,HT,WHITEW);body(w,HW,WHITEW);pal_wall(t,'SE',HT,[F1,F2]);pal_wall(w,'NEW',HW,[F1]);pal_wall((-3.0,-.2,-3.0,.2),'SW',HW,[F1])
 body((-3.0,-.2,-3.0,.2),HW,WHITEW)
 L=side(t,'E');plank_door(-.8,0,.95,2.1,SHIP)
 L=side(w,'E');warehouse_mark(F1+1.3)
 L=side(t,'S');axis(1.4,-3.0,0);loading(F2+.2,.9,1.5);hoist(3.2,HT+1.2)
 axis(1.4,-1.4,0);hroof(t,HT,.9,.35)
 groof((-3.0,3.0,.2,3.0),HW,1.15,'x',.3,.3,'',None,False)
 for f in 'EW':side(w,f);kit.gable(2.8,HW,1.15*1.4,c=WHITEW);win(0,0,HW+.6,.4,False,PANE) if f=='E' else None
 groof((-3.0,-.2,-3.0,3.0),HW,1.15,'y',.3,.3,'',None,False)
 side((-3.0,-.2,-3.0,.2),'S');kit.gable(2.8,HW,1.15*1.4,c=WHITEW);win(0,0,HW+.6,.4,False,PANE)
 axis();chim(-2.2,2.2,HW+3.0,HW)
# ---------------------------------------------------------------- Nuleth (granite + logs, very steep snowy slate)
GRANITE='7e848a 8a9096 949a9f 747a80 9ca2a7'
LOG=grain('4a3426','523a2b','5a4030','44301f')
CRIM='7a2430'
SLATE_SNOW='3e444c 464d56 383e46 4c535c 525a64 444b54'
def logs(L,z0,z1,holes=()):
 old=list(kit.LOGS);kit.LOGS[:]=LOG;kit.logwall(L,z0,z1,holes,.2,.16);kit.LOGS[:]=old
def nul_wall(b,faces,H1,H,wins=True):
 for f in faces:
  L=side(b,f);stonewall(L+.1,H1);box(0,-.1,H1+.05,L+.3,.3,.12,pick(rock))
  if H>H1:logs(L,H1+.1,H)
  if wins:
   for x in ([-L/4,L/4] if L>=4.4 else [0]):win(x,0,1.75,.45,False,'lead')
   if H>H1:
    for x in ([-L/4,L/4] if L>=4.4 else [0]):shutters(x,H1+1.2,.42,LOG)
def snow_ledge(w,d,z,s):
 """snow resting along both eaves of a gable roof in the current frame"""
 for k in [-1,1]:box(k*(w/2-.35),0,z+s*.35+.18,.7,d-.1,.12,'eef2f5',-k*s)
def steep(b,H,S,along,o=.6):
 x0,x1,y0,y1=b;cx,cy=(x0+x1)/2,(y0+y1)/2
 if along=='x':span,ln=y1-y0,x1-x0;axis(cx,cy,1)
 else:span,ln=x1-x0,y1-y0;axis(cx,cy,0)
 RW,RD=span+2*o,ln+2*o;roof(RW,RD,H-S*o,S,.32);snow_ledge(RW,RD,H-S*o,S)
 return H-S*o+S*RW/2
def ridgeboard(L,z):
 for k in [-1,1]:box(k*.15,0,z+.35,.08,L,.22,'6b4a2e',0,0)
 for i in range(int(L/.5)):box(0,-L/2+.25+i*.5,z+.48,.38,.08,.08,CRIM if i%2 else '6b4a2e')
def wind_porch(x,dep,w,H0):
 """enclosed wind-break porch in front of the door: granite cheeks, log upper, small steep roof, double doors"""
 s=keep();wx,wy,_=pt(x,-dep/2,0);axis(wx,wy,s[2])
 kit.wallbox(0,0,H0/2,w,dep,H0,rock[0]);place("wall",0,0,w,dep)   # a closed vestibule: the walker stops at its outer door
 for k in [-1,1]:
  sv=keep();wx,wy,_=pt(k*w/2,0,0);axis(wx,wy,s[2]+(1 if k>0 else 3));stonewall(dep,H0);axis(*sv)
 sv=keep();wx,wy,_=pt(0,-dep/2,0);axis(wx,wy,s[2]);stonewall(w,H0,[(-.65,.65,0,2.2)]);plank_door(0,0,1.15,2.15,LOG);axis(*sv)
 axis(*s);wx,wy,_=pt(x,-dep/2-.1,0);axis(wx,wy,s[2]);roof(w+.5,dep+.5,H0-.1,1.3,.3);snow_ledge(w+.5,dep+.5,H0-.1,1.3)
 wx,wy,_=pt(x,-dep,0);axis(wx,wy,s[2]);kit.gable(w,H0,1.3*w/2,c=LOG[0]);axis(*s)
def nul_granite():
 """Nuleth · compact near-square house: granite ground floor, log upper storey, very steep slate roof with snow, wind porch"""
 stones(GRANITE);tiles(SLATE_SNOW,'2c313a e8eef2 3a404c 2c313a')
 b=(-2.4,2.4,-2.6,2.6);H1,H=3.0,5.0
 body(b,H,rock[0]);nul_wall(b,'SNW',H1,H)
 L=side(b,'E');stonewall(L+.1,H1);box(0,-.1,H1+.05,L+.3,.3,.12,pick(rock));logs(L,H1+.1,H)
 win(-1.6,0,1.75,.45,False,'lead');shutters(-1.0,H1+1.2,.42,LOG);shutters(1.0,H1+1.2,.42,LOG)
 wind_porch(.8,1.4,1.9,2.7)
 top=steep(b,H,1.75,'y');ridgeboard(5.2+1.2,top)
 side(b,'S');kit.gable(4.8,H,1.75*2.4,c=LOG[0]);win(0,0,H+1.3,.4,False,'lead')
 side(b,'N');kit.gable(4.8,H,1.75*2.4,c=LOG[0])
 axis();chim(-1.2,1.4,top+.5,H)
 axis(-2.4,-2.6,0);box(1.2,-.2,2.4,.5,.06,1.4,CRIM)
def nul_loghouse():
 """Nuleth · long two-storey house: granite below, whole logs above, steep slate with two snow dormers, woodpile shelter"""
 stones(GRANITE);tiles(SLATE_SNOW,'2c313a e8eef2 3a404c 2c313a')
 b=(-2.3,2.3,-3.8,3.8);H1,H=3.0,5.2
 body(b,H,rock[0]);nul_wall(b,'NW',H1,H)
 L=side(b,'S');stonewall(L+.1,H1);box(0,-.1,H1+.05,L+.3,.3,.12,pick(rock));logs(L,H1+.1,H);win(0,0,1.75,.45,False,'lead');shutters(0,H1+1.2,.42,LOG)
 L=side(b,'E');stonewall(L+.1,H1,[(-2.0,-.9,0,2.3)]);box(0,-.1,H1+.05,L+.3,.3,.12,pick(rock));logs(L,H1+.1,H)
 plank_door(-1.45,0,1.0,2.15,LOG)
 for x in [.6,2.6]:win(x,0,1.75,.45,False,'lead')
 for x in [-2.4,0,2.4]:shutters(x,H1+1.2,.42,LOG)
 box(-1.45,-.2,2.6,.7,.06,.5,CRIM)
 # woodpile lean-to on the lower-right wall
 axis(2.3,2.2,1)
 for k in [-1,1]:box(k*1.1,-1.1,1.1,.18,.18,2.2,LOG[0])
 for i in range(4):
  for j in range(8):
   rad=rr(.11,.14);n=10;solid(*[[(-.9+j*.26+rad*cos(q*tau/n),yy,.2+i*.27+rad*sin(q*tau/n)) for q in range(n)] for yy in [-.1,-1.0]],bark)
   face(ap.cut,*[(-.9+j*.26+rad*.86*cos(q*tau/n),-1.01,.2+i*.27+rad*.86*sin(q*tau/n)) for q in range(n)][::-1])
 place("wall",0,-.55,2.4,1.0)
 box(0,-.65,2.35,2.6,1.5,.1,LOG[1],0,-.35)
 top=steep(b,H,1.6,'y');ridgeboard(7.6+1.2,top)
 for y in [-1.6,1.6]:dormer_on(1.2,y,1,H+1.6*.28)
 side(b,'S');kit.gable(4.6,H,1.6*2.3,c=LOG[0]);win(0,0,H+1.2,.4,False,'lead')
 side(b,'N');kit.gable(4.6,H,1.6*2.3,c=LOG[0])
 axis();chim(-1.0,-2.4,top+.4,H);chim(-1.0,2.6,top+.2,H)
def nul_porch():
 """Nuleth · single-storey granite cottage, steep slate roof down low, enclosed porch with its own gable to the lower left"""
 stones(GRANITE);tiles(SLATE_SNOW,'2c313a e8eef2 3a404c 2c313a')
 b=(-2.6,2.6,-2.4,2.4);H=3.0
 body(b,H,rock[0])
 for f in 'ENW':
  L=side(b,f);stonewall(L+.1,H);box(0,-.1,H-.05,L+.3,.3,.12,pick(rock))
  for x in ([-L/4,L/4] if L>=4.4 else [0]):win(x,0,1.75,.45,False,'lead')
 L=side(b,'S');stonewall(L+.1,H,[(-.8,.8,0,2.6)]);box(0,-.1,H-.05,L+.3,.3,.12,pick(rock))
 win(-1.9,0,1.75,.45,False,'lead');win(1.9,0,1.75,.45,False,'lead')
 wind_porch(0,1.5,2.0,2.8)
 top=steep(b,H,1.55,'x');ridgeboard(5.2+1.2,top)
 side(b,'E');kit.gable(4.8,H,1.55*2.4,c=LOG[0]);win(0,0,H+1.1,.4,False,'lead')
 side(b,'W');kit.gable(4.8,H,1.55*2.4,c=LOG[0])
 axis();chim(1.4,.8,top+.5,H)
 axis(-2.6,-2.4,0);box(1.0,-.2,2.2,.5,.06,1.3,CRIM)
# ---------------------------------------------------------------- Talchor (more variety)
def tal_semi():
 """Talchor · semi-detached pair cottage: two doors, mirrored gables to the lower left, shared ridge, two chimneys"""
 kit.style('fernvale')
 b=(-2.4,2.4,-4.4,4.4);H,S=3.6,1.05
 vg.body(b,H);vg.back(b,'NW',H)
 L=side(b,'S');tw(L,0,H,[-L/2,0,L/2],[(-L/2+.1,.8,-.9,3.4),(L/2-.1,.8,.9,3.4)],[],True);vg.gwin(0,1.75,.6,True,False)
 L=side(b,'E');tw(L,0,H,[-L/2,-3.0,-1.4,0,1.4,3.0,L/2],[],[2.3],True)
 door(-2.2,0,False,0);site['doors'][-1]['role']='main'
 vg.gwin(-.7,1.75,.55,True,True);vg.gwin(.7,1.75,.55,True,True)
 axis(2.4,2.2,1);plank_door(0,0,.95,2.05);site['doors'][-1]['role']='side'
 axis(2.4,-2.2,1);lamp(-1.0,-.45,2.4);axis(2.4,2.2,1);lamp(1.0,-.45,2.4)
 top=groof(b,H,S,"y",ends="SN",attic={"S":(0,1.05,.5)})
 for y in [-2.2,2.2]:dormer_on(1.15,y,1,H+S*.38,flower=True)
 axis();box(2.6,0,2.0,.12,.12,4.0,oak)
 axis();chim(0,-1.0,top+.4,H);chim(0,1.0,top+.4,H)
def tal_bay():
 """Talchor · stone cottage with a two-storey bay window on the lower right, half-timber upper, hip roof"""
 kit.style('fernvale-green')
 b=(-2.6,2.6,-2.9,2.9);H1,H=3.0,5.4
 vg.body(b,H)
 for f in 'SNW':
  L=side(b,f);stonewall(L+.1,H1);tw(L,H1,H-H1,[-L/2,0,L/2],[(-L/2+.1,H1+.2,-.6,H-.1),(L/2-.1,H1+.2,.6,H-.1)],[])
  for x in ([-L/4,L/4] if L>=4.4 else [0]):win(x,0,1.8,.55,True,PANE);win(x,0,H1+1.4,.5,True,PANE)
 L=side(b,'E');stonewall(L+.1,H1,[(-2.0,-.6,0,2.4),(.25,2.25,0,H1)]);tw(L,H1,H-H1,[-L/2,-1.3,L/2],[],[])
 door(-1.3,0,False,0);lamp(-.3,-.5,2.4);win(-1.6,0,H1+1.4,.5,True,PANE)
 # bay: three-sided box out of the wall at x .25..2.25, both floors, its own little hip roof
 axis(2.6,1.25,1);kit.wallbox(0,-.45,H/2-.2,2.0,.9,H-.4,wall);place("wall",0,-.45,2.1,1.0)
 s=sub(0,-.9);stonewall(2.0,H1,[(-.55,.55,1.2,2.4)]);win(0,0,1.8,.8,False,PANE);tw(2.0,H1,H-H1-.4,[-1,1],[],[]);win(0,0,H1+1.3,.7,False,PANE);axis(*s)
 for k in [-1,1]:
  sv=keep();wx,wy,_=pt(k*1.0,-.45,0);axis(wx,wy,1+(0 if k<0 else 2));stonewall(.9,H1);axis(*sv)
 s=sub(0,-.45);hip(2.4,1.3,H-.4,.6,caps=False);axis(*s)
 top=hroof(b,H,.78)
 dormer_on(1.2,-1.6,0,H+.78*.33)
 axis();chim(-1.5,1.3,top+.9,H)
HOUSES={f.__name__.replace('_','-'):f for f in [ura_veranda,ura_longhouse,ura_granary_home,ura_twostorey,nol_courtyard,nol_flat,nol_tilehouse,
 nir_clapboard,nir_balcony,nir_pilehouse,pal_narrow,pal_warehouse_home,pal_corner,nul_granite,nul_loghouse,nul_porch,tal_semi,tal_bay]}
if __name__=='__main__':
 name=sys.argv[1];R.seed(sum(map(ord,name)));kit.style('fernvale')
 HOUSES[name]()
 emit('Kit-'+name,'Regional villager house · '+name)
