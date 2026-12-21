"""Market (ตลาด) · 3D model from assets/village-town/market.webp, built with the create-agrenor-building skill's parts
(agrenor_parts.py = Hotel V5 builder + village helpers) and its AO bake.
Two storeys: stone ground floor, jettied half-timbered upper floor, red clay tiles, gable to the front with the arched
door, hood, steps with rails and a hanging sign; shop counter, dormer and side door along the east side; stone chimney.
The striped stalls, crates, sacks, barrels and the chalk sign in the painting are separate decoration assets (PARTS).
Run in a work folder prepared by the skill (paint.png glow.png relief.png ao.so):
  python3 <repo>/tools/buildings/market.py [part]  → Market.glb (or market-<part>.glb) · <name>.site.json"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from agrenor_parts import *
R.seed(53)
MX,MY,H1,H,S,J=6.2,6.6,2.6,4.0,1.15,.35   # ground floor across x / along the ridge (y), jetty floor height, eave height, roof slope, jetty overhang (front and east)
stripe=['ac3924','ffe0ac'];redc='a8322a';goods={'apple':['c8342a','d8452e','b52a22'],'orange':['f09a2a','e8862a'],'green':['7aa83a','92b84a'],
 'cheese':['f2c64a','e8b43a'],'bread':['c88a42','b8743a'],'cloth':['7a3aa0','3a5aa0','a03a5a','3a8a6a','c08a3a']}
def half_timber(L,z0,h,posts,braces=()):
 """plaster upper floor framing on the wall plane at local y=0 (outside −y)"""
 for z in [z0+.08,z0+h*.42,z0+h-.08]:box(0,-.09,z,L+.22,.22,.18,wood)
 for x in posts:box(x,-.08,z0+h/2,.2,.22,h,pick([wood,dark]))
 for x,k in braces:box(x,-.07,z0+h*.42+.45,.6,.15,.2,wood,k*1.3)
def rails(x,y,w):
 """wooden hand rails beside the three steps that door() builds in front of a door at (x, y)"""
 for k in [-1,1]:
  xx=x+k*(w/2+.12)
  for i in range(4):h=.5-i*.15+.75;box(xx,y-.3-i*.38,h/2,.1,.1,h,wood)
  box(xx,y-.87,.9,.12,1.3,.1,oak,0,.39)
  place("rail",xx,y-.87,.22,1.3)
def corbel(x,z,d=J,h=.7):
 """curved-look bracket under a jetty, on the wall plane at local y=0 (outside −y)"""
 solid([(x-.09,0,z),(x-.09,-d,z),(x-.09,0,z-h)],[(x+.09,0,z),(x+.09,-d,z),(x+.09,0,z-h)],wood)
def flare(w,d,z,fl=.7,fs=.3,tile=.34):
 """bell-cast kick below a roof() eave: a shallower band of tiles fl wide on both sides, with fascia and bargeboard ends"""
 for k in [-1,1]:
  box(k*(w/2+fl/2),0,z-fs*fl/2+.02,fl+.05,d,.21,wood,-k*fs)
  n=ceil(fl/tile);m=ceil(d/tile);a=fl/n;b=d/m
  for i in range(n):
   u=(i+.5)*a
   for jj in range(m+i%2):
    v=(jj+.5-i%2*.5)*b-d/2;h=b
    if i%2 and jj in (0,m):h=b/2;v-=copysign(b/4,v)
    box(k*(w/2+u),v,z-fs*u+.148,a+.04,h-.009,.108,pick(red),-k*max(.08,fs-.135))
  box(k*(w/2+fl),0,z-fs*fl-.06,.16,d+.1,.2,dark)
  for jj in [-1,1]:
   box(k*(w/2+fl/2),jj*(d/2+.04),z-fs*fl/2,fl+.08,.17,.3,oak,-k*fs)
   box(k*(w/2+fl/2),jj*(d/2+.136),z-fs*fl/2+.086,fl+.08,.04,.05,edge,-k*fs)
def ridge_post(x,y,z,h=1.0):
 box(x,y,z+h/2-.2,.3,.3,h,wood);box(x,y,z+h-.15,.4,.4,.12,oak);box(x,y,z+h-.02,.26,.26,.16,wood)
def gable(L,z,rise,dy=.12):
 """triangular gable wall on the plane local y=0 (outside −y), base z, width L"""
 solid(*[[(-L/2,yy,z),(L/2,yy,z),(0,yy,z+rise)] for yy in [dy,0]],wall)
def market():
 UX,UY,UL,UD=J/2,-J/2,MX+J,MY+J                 # upper floor box: jettied out to the front (−y) and the east (+x)
 axis();box(0,0,H1/2,MX,MY,H1,wall);place("wall",0,0,MX+.3,MY+.3)
 box(UX,UY,(H1+H)/2,UL,UD,H-H1,wall)
 # ---- roof: steep, flared eaves, ridge posts; rear wing one step lower
 RW,RD,RZ=UL+.1,UD+1.0,H+.05;top=RZ+S*RW/2
 axis(UX,UY,0);roof(RW,RD,RZ,S,.36);flare(RW,RD,RZ)
 for k in [-1,1]:ridge_post(0,k*(RD/2+.05),top+.1,1.1)
 for q,y0 in [(-1,-MY/2-J),(1,MY/2)]:
  axis(UX,y0,0 if q<0 else 2);gable(UL,H,S*UL/2)
 BX,BL,BD,BH=.3,MX-1.4,2.6,H-.6                 # rear wing
 axis();box(BX,MY/2+BD/2,BH/2,BL,BD,BH,wall)
 axis(BX,MY/2+BD/2+.1,0);roof(BL+.1,BD+.9,BH+.05,S,.36);flare(BL+.1,BD+.9,BH+.05,.6)
 ridge_post(0,BD/2+.55,BH+.05+S*(BL+.1)/2+.1,.9)
 axis(BX,MY/2+BD,2);gable(BL,BH,S*BL/2);stonewall(BL,H1,[]);half_timber(BL,H1,BH-H1,[-BL/2,0,BL/2])
 axis(BX+BL/2,MY/2+BD/2,1);stonewall(BD,H1,[(-.6,.6,0,2.2)]);half_timber(BD,H1,BH-H1,[-BD/2,BD/2])
 box(-.0,-.1,1.1,1.0,.1,2.2,dark)
 for i in range(5):box((i-2)*.19,-.16,1.05,.17,.07,2.1,pick([oak,'965027','ae6532']))
 axis(BX-BL/2,MY/2+BD/2,3);stonewall(BD,H1,[]);half_timber(BD,H1,BH-H1,[-BD/2,BD/2])
 # ---- front ground floor (−y): stone, arched door with a little tiled hood, lanterns, steps with rails
 axis(0,-MY/2,0)
 stonewall(MX,H1,[(-2.0,.2,0,3.3)])
 for k in [-1,1]:
  for i in range(7):box(k*MX/2,-.05,.18+i*.36,.4 if i%2 else .26,.3,.34,pick(rock))
 door(-.9,0,False,0)
 for k in [-1,1]:lamp(-.9+k*1.35,-.5,2.05)
 axis(-.9,-MY/2-.75,0);roof(2.4,1.5,2.95,.85,.3);ridge_post(0,-.85,2.95+.85*1.2+.05,.55)
 axis(-.9,-MY/2,0)
 for k in [-1,1]:box(k*1.0,-.6,2.8,.14,1.2,.16,wood);box(k*1.0,-.32,2.4,.12,.55,.12,wood,0,-1.2)
 rails(-.9,0,2.0)
 axis(0,-MY/2,0)
 for x in [-MX/2+.25,-2.1,.45,2.0,MX/2-.25]:corbel(x,H1)
 # ---- front upper floor: jetty beam, two arched shuttered windows, banner with a money bag, flower box, timber gable
 axis(UX,-MY/2-J,0)
 box(0,-.1,H1+.12,UL+.25,.3,.26,wood)
 for i in range(13):box(-UL/2+.3+i*(UL-.6)/12,-.22,H1-.02,.14,.2,.14,oak)
 half_timber(UL,H1+.2,H-H1-.2,[-UL/2,-1.95,1.95,UL/2],[(-2.55,1),(2.55,-1)])
 for x in [-1.2,1.2]:win(x,0,H1+1.35,.62,True,'lead')
 box(0,-.16,H1+1.65,.85,.06,1.4,redc);box(0,-.18,H1+2.37,.95,.07,.07,iron)
 for k in [-1,1]:box(k*.18,-.16,H1+.9,.37,.06,.3,redc,0,0)
 cyl(0,-.22,H1+1.55,.17,.32,gold,10,.55);gem(0,-.22,H1+1.77,.08,gold)
 for x in [-1.2,1.2]:box(x,-.4,H1+.65,1.3,.36,.24,wood);flowers(x,-.45,H1+.9,1.2);flowers(x,-.6,H1+.5,.9)
 box(0,-.1,H+.05,UL+.2,.24,.24,wood)
 box(0,-.1,H+1.45,2.9,.22,.2,wood);box(0,-.1,H+2.55,.24,.22,2.2,wood)
 for k in [-1,1]:
  box(k*2.35,-.07,H+.35,.6,.16,.2,wood,k*.8)
  box(k*.5,-.07,H+2.55,.7,.16,.18,wood,-k*.9)
  corbel(k*1.2,H+1.35,.25,.4)
 win(0,0,H+2.0,.4,False,'roof')
 # hanging sign on an iron scroll bracket at the west corner of the jetty
 axis(-MX/2,-MY/2-J,0)
 box(-.7,-.25,H1+.95,1.4,.08,.08,iron)
 for i in range(6):a=i*.42;box(-.3-.22*cos(a),-.25,H1+.67+.24*sin(a),.06,.06,.06,iron)
 gem(-1.45,-.25,H1+.95,.11,gold);gem(-1.45,-.25,H1+1.1,.06,gold)
 box(-.95,-.25,H1+.35,.62,.05,.9,redc);cyl(-.95,-.3,H1+.32,.13,.24,gold,10,.55)
 for k in [-1,1]:box(-.95+k*.22,-.25,H1+.86,.03,.03,.16,iron)
 # ---- east ground floor (+x): shop opening with shelves and goods, side door at the back
 axis(MX/2,0,1)
 stonewall(MY,H1,[(-3.2,1.2,.95,2.45),(1.9,3.1,0,2.3)])
 box(-1.0,-.15,.85,4.6,.45,.12,oak);box(-1.0,-.1,2.48,4.6,.2,.2,wood)
 for x in [-3.3,1.3]:box(x,-.08,1.65,.22,.22,1.6,wood)
 box(-1.0,-.02,1.7,4.3,.06,1.5,'5a3a2a')
 for z in [1.35,1.9]:
  box(-1.0,-.2,z,4.2,.34,.06,oak)
  for i in range(12):
   x=-3.0+i*.36;c=pick(goods['apple']+goods['orange']+goods['cheese']+goods['bread']+['6a8ab0','8a5a2a'])
   if i%3==0:cyl(x,-.2,z+.14,.09,.22,c,8)
   elif i%3==1:box(x,-.2,z+.1,.2,.2,.16,c)
   else:gem(x,-.2,z+.12,.1,c)
 box(2.5,-.12,1.15,1.0,.1,2.2,dark)
 for i in range(5):box(2.5+(i-2)*.19,-.18,1.1,.17,.07,2.1,pick([oak,'965027','ae6532']))
 for z in [.6,1.7]:box(2.5,-.23,z,.95,.04,.08,iron)
 trigger("side",2.5,-.62)
 for x in [-MY/2+.25,-1.8,.6,2.9,MY/2-.25]:corbel(x,H1)
 # ---- east upper floor: jetty beam, arched window with flowers, upper door on a landing under a slate hood, gutter, cross gable
 axis(MX/2+J,UY,1)
 box(0,-.1,H1+.12,UD+.25,.3,.26,wood)
 for i in range(15):box(-UD/2+.3+i*(UD-.6)/14,-.22,H1-.02,.14,.2,.14,oak)
 half_timber(UD,H1+.2,H-H1-.2,[-UD/2,-2.6,-.75,1.15,3.2,UD/2],[(-3.25,1),(-1.95,-1)])
 win(-1.7,0,H1+.85,.62,False,'lead');box(-1.7,-.4,H1+.2,1.2,.34,.22,wood);flowers(-1.7,-.45,H1+.42,1.05)
 for i in range(3):flowers(-2.1+i*.4,-.6,H1+.08,.22)
 X0=2.2                                           # upper door + landing
 box(X0,-.12,H1+.82,.95,.1,1.25,dark)
 for i in range(5):box(X0+(i-2)*.18,-.18,H1+.8,.16,.07,1.18,pick([oak,'965027','ae6532']))
 box(X0,-.55,H1+.2,1.9,1.0,.14,oak)
 for x in [X0-.8,X0+.8]:corbel(x,H1+.13,1.0,.6)
 for x in [X0-.75,X0+.75]:cyl(x,-.75,H1+.45,.2,.42,pot,10,1.15);flowers(x,-.75,H1+.78,.45)
 for k in [-1,1]:lamp(X0+k*.75,-.45,H1+.95)
 axis(MX/2+J+.5,UY+X0,1);saved=red[:];set_tiles(['3e434d','4a4f5a','353a44','454a55']);roof(1.5,1.1,H1+1.4,.5,.26);set_tiles(saved);axis(MX/2+J,UY,1)
 for k in [-1,1]:box(X0+k*.62,-.65,H1+1.3,.1,.6,.1,wood,0,-.9)
 win(-.3,0,H1+.85,.42,False,'roof')
 box(0,-.28,H-.12,UD+.5,.16,.14,iron);cyl(-3.2,-.3,(H1+H)/2+.1,.07,H-H1-.2,iron,8)
 # cross gable on the east slope, with an arched window and a ridge post
 GW,GH,GS,GY=2.8,1.25,1.0,.55
 xf=MX/2+J-.15;axis(xf,GY,1)
 box(0,.9,H+GH/2,GW,1.8,GH+.1,wall)
 for k in [-1,1]:box(k*(GW/2-.05),-.08,H+GH/2,.18,.2,GH,wood)
 box(0,-.1,H+GH-.05,GW+.1,.22,.2,wood);box(0,-.1,H+.08,GW+.1,.22,.2,wood)
 gable(GW,H+GH,GS*GW/2,.12)
 win(0,0,H+.68,.5,False,'lead')
 gl=xf+.45-UX;axis(xf+.45-gl/2,GY,1);roof(GW+.2,gl,H+GH-.02,GS,.32);flare(GW+.2,gl,H+GH-.02,.35,.5)
 ridge_post(0,-gl/2-.05,H+GH-.02+GS*(GW+.2)/2+.1,.8)
 # ---- west and back walls (back half is covered by the rear wing)
 axis(-MX/2,0,3);stonewall(MY,H1,[]);half_timber(MY,H1,H-H1,[-MY/2,-1.5,1.5,MY/2])
 for k in [-1,1]:win(k*1.6,0,H1+.8,.55,True,'lead')
 axis(UX,MY/2,2);half_timber(UL,H1,H-H1,[-UL/2,UL/2])
 # ---- stone chimney with an iron cage cap, on the east slope behind the cross gable
 axis();cx,cy=UX+1.25,MY/2-1.3;top=RZ+S*(RW/2-1.25)+1.7
 for i in range(int((top-H-1.0)/.32)+1):
  for j in [-1,1]:
   k=.22*j if not i%2 else 0
   box(cx+k,cy+(.22*j if i%2 else 0),top-.16-i*.32,.44 if not i%2 else .92,.92 if not i%2 else .44,.305,pick(rock))
 box(cx,cy,top+.08,1.1,1.1,.16,rock[3])
 for i in [-1,1]:
  for j in [-1,1]:box(cx+i*.32,cy+j*.32,top+.45,.08,.08,.6,iron)
 box(cx,cy,top+.78,.85,.85,.08,iron);gem(cx,cy,top+.85,.38,dark);box(cx,cy,top+1.3,.06,.06,.3,iron)
def stall_frame(w,d,cloth=True):
 """market stall: 4 posts, counter, striped awning sloping toward −y with a scalloped edge"""
 for x in [-w/2,w/2]:
  for y,h in [(-d/2,2.3),(d/2,2.75)]:box(x,y,h/2,.14,.14,h,wood);place("post",x,y,.24,.24)
 box(0,-d/2+.3,.45,w-.1,.55,.9,oak);place("counter",0,-d/2+.3,w,.6)
 box(0,-d/2+.3,.92,w+.1,.62,.08,wood)
 m=round(w/.42)
 for i in range(m):
  u=(i+.5)*w/m-w/2;c=stripe[i%2]
  for j in range(5):
   v=d/2+.15-(j+.5)*(d+.3)/5
   box(u,v,2.75-(d/2-v)*.45/d*1.0-.0,w/m,(d+.3)/5+.01,.06,c,0,.45/d)
  for j in range(3):box(u+(j-1)*w/m/3,-d/2-.18,2.16-.05*(j%2),w/m/3-.01,.05,.2,c)
 box(0,-d/2,2.3,w+.2,.12,.12,wood);box(0,d/2,2.75,w+.2,.12,.12,wood)
def fruit_box(x,y,z,s,kind):
 crate(x,y,z,s)
 for i in range(int(s*s*40)):gem(x+rr(-s*.38,s*.38),y+rr(-s*.38,s*.38),z+s*.8+rr(0,.06),.06,pick(goods[kind]))
def stall_produce():
 axis();stall_frame(2.4,1.6)
 for i,k in enumerate(['apple','orange','green','apple']):fruit_box(-.85+i*.57,-.5,.96,.5,k)
 for i in range(5):box(-.9+i*.45,.75,2.4,.03,.03,.3,'8a6a3c');gem(-.9+i*.45,.75,2.2,.11,pick(goods['green']+goods['bread']))
def stall_goods():
 axis();stall_frame(2.4,1.6)
 for i in range(4):cyl(-.85+i*.5,-.5,1.06,.2,.14,pick(goods['cheese']),14)
 for i in range(3):cyl(-.6+i*.55,-.35,1.2,.16,.12,pick(goods['cheese']),14)
 for i in range(5):box(-.9+i*.45,-.75,1.0,.32,.16,.1,pick(goods['bread']))
 box(.2,-1.05,.55,.6,.04,.75,redc);box(.2,-1.07,.2,.6,.03,.06,gold)
 for i in range(5):box(-.9+i*.45,.75,2.4,.03,.03,.3,'8a6a3c');cyl(-.9+i*.45,.75,2.05,.12,.32,pick(['c9a060','d6b37a']),8,.6)
def roll(x,y,z,r,L,c):
 n=10;solid(*[[(x+xx,y+r*cos(i*tau/n),z+r*sin(i*tau/n)) for i in range(n)] for xx in [L/2,-L/2]],c)
def stall_cloth():
 axis();stall_frame(2.6,1.8)
 for i in range(6):roll(-.2+(i%2)*.1,-.75+i*.2,1.06+.0,.1,1.6,pick(goods['cloth']))
 for i in range(4):roll(0,-.6+i*.22,1.26,.1,1.4,pick(goods['cloth']))
 for i in range(4):box(-1.0+i*.65,.85,1.6,.5,.03,1.1,pick(goods['cloth']))
def fruit_crate():axis();fruit_box(0,0,0,.7,'apple');place("crate",0,0,.75,.75)
def orange_crate():axis();fruit_box(0,0,0,.7,'orange');fruit_box(.05,.0,.56,.5,'green');place("crate",0,0,.75,.75)
def chalkboard():
 axis()
 for k in [-1,1]:box(0,k*.2,.55,.62,.05,1.15,wood,0,-k*.35)
 box(0,-.23,.6,.5,.03,.8,'2f3a33')
 for i in range(3):box(0,-.25,.75+i*.15,.3-.06*i,.01,.03,'e8e4d8')
 place("sign",0,0,.65,.5)
def grain_sack():
 axis();sack(0,0,.36);sack(.45,.2,.3);place("sack",.2,.1,.85,.65)
def market_barrel():axis();barrel(0,0,1.05);cyl(0,0,1.1,.3,.06,'f2c64a',12)
def shop_awning(L=6.4,d=2.2,hi=2.45,lo=1.95):
 """long striped awning on a frame, high edge at local y=+d/2 (against a wall), low scalloped edge at −d/2 on posts"""
 axis()
 for x in np.linspace(-L/2,L/2,4):box(x,-d/2,lo/2,.16,.16,lo,wood);place("post",x,-d/2,.24,.24)
 for x in [-L/2,L/2]:box(x,d/2-.05,hi/2,.12,.12,hi,wood)
 box(0,-d/2,lo,L+.25,.14,.14,wood);box(0,d/2,hi,L+.25,.14,.14,wood)
 m=round(L/.75)
 for i in range(m):
  u=(i+.5)*L/m-L/2;c=stripe[i%2]
  for j in range(5):
   v=d/2-(j+.5)*d/5;z=lo+(v+d/2)/d*(hi-lo)-.05*sin((j+.5)/5*pi)
   box(u,v,z+.1,L/m,d/5+.01,.05,c,0,(hi-lo)/d)
  for j in range(4):box(u+(j-1.5)*L/m/4,-d/2-.05,lo-.02-.06*(j%2),L/m/4-.01,.04,.24,c)
 for x in np.linspace(-L/2+.5,L/2-.5,7):
  box(x,-d/2+.1,lo-.25,.03,.03,.3,'8a6a3c');cyl(x,-d/2+.1,lo-.55,.13,.34,pick(['c9a060','d6b37a']+goods['green']),8,.6)
SCENE=[('shop-awning',MX/2+1.15,-.6,1),('stall-produce',MX/2+1.6,MY/2+.9,1),('stall-cloth',MX/2+1.7,MY/2+3.6,1),
 ('stall-produce',-MX/2-1.2,-MY/2-1.4,0),('fruit-crate',-2.5,-MY/2-1.0,0),('orange-crate',.7,-MY/2-.9,0),('grain-sacks',1.5,-MY/2-1.2,0),
 ('barrel',2.4,-MY/2-.7,0),('chalkboard',MX/2+.9,-MY/2-2.2,0),('barrel',MX/2+2.9,-4.4,0),('grain-sacks',MX/2+2.6,MY/2-1.3,0),
 ('fruit-crate',MX/2+2.8,-3.3,0),('orange-crate',MX/2+2.8,2.2,0)]
def scene():
 """preview only: the body with its props set out as in the painting (not a game asset)"""
 market()
 for name,x,y,a in SCENE:
  n0,l0=len(V),len(lamps);PARTS[name][0]()
  c,s_=round(cos(a*pi/2)),round(sin(a*pi/2))
  V[n0:]=[(x+c*u-s_*v,y+s_*u+c*v,z) for u,v,z in V[n0:]];lamps[l0:]=[(x+c*u-s_*v,y+s_*u+c*v,z) for u,v,z in lamps[l0:]]
 axis()
PARTS={'house':(market,(0,0)),'shop-awning':(shop_awning,(0,0)),'scene':(scene,(0,0)),'stall-produce':(stall_produce,(0,0)),'stall-goods':(stall_goods,(0,0)),'stall-cloth':(stall_cloth,(0,0)),
 'fruit-crate':(fruit_crate,(0,0)),'orange-crate':(orange_crate,(0,0)),'chalkboard':(chalkboard,(0,0)),'grain-sacks':(grain_sack,(.2,.1)),'barrel':(market_barrel,(0,0))}
if __name__=='__main__':
 PART=sys.argv[1] if len(sys.argv)>1 else 'house'
 assert PART in PARTS,'parts: '+' '.join(PARTS)
 fn,(ox,oy)=PARTS[PART];fn()
 if PART=='scene':
  for k in ['blocks','floors','doors']:site[k].clear()
 emit('Market' if PART=='house' else 'market-'+PART,'Market (ตลาด)' if PART=='house' else 'Market prop · '+PART,ox,oy)
