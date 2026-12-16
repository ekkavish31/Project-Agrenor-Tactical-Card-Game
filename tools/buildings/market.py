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
MX,MY,H1,H,S=6.2,9.0,3.0,5.6,1.05     # across x, along the ridge (y), ground floor height, eave height, roof slope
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
def market():
 axis();box(0,0,H/2,MX,MY,H,wall);place("wall",0,0,MX+.3,MY+.3)
 roof(MX+.8,MY+1.0,H-S*.4,S,.36)
 for q,y0 in [(-1,-MY/2),(1,MY/2)]:
  axis(0,y0,0)
  solid(*[[(-MX/2,yy,H),(MX/2,yy,H),(0,yy,H+S*MX/2)] for yy in ([.12,0] if q<0 else [0,-.12])],wall)
 # ---- front gable (−y): door + hood + steps, upper windows with flower box, banner, gable window
 axis(0,-MY/2,0)
 stonewall(MX,H1,[(-2.25,-.15,0,3.3)])
 for k in [-1,1]:
  for i in range(8):box(k*MX/2,-.05,.18+i*.36,.4 if i%2 else .26,.3,.34,pick(rock))
 door(-1.2,0,False,1.3)
 axis(-1.2,-MY/2-.7,0);roof(2.5,1.6,3.25,.75,.3);axis(-1.2,-MY/2,0)
 for k in [-1,1]:box(k*1.05,-.6,3.05,.14,1.2,.16,wood);box(k*1.05,-.32,2.62,.12,.55,.12,wood,0,-1.2)
 axis(0,-MY/2,0)
 half_timber(MX,H1,H-H1,[-MX/2,-1.9,-.1,1.9,MX/2],[(-2.55,1),(2.55,-1)])
 for x in [-1.0,.9]:win(x,0,H1+1.45,.62,True,'lead')
 box(-.05,-.35,H1+.72,2.9,.32,.24,wood);flowers(-.05,-.45,H1+.92,2.7)
 box(2.6,-.14,H1+1.4,.55,.05,1.0,redc);box(2.6,-.15,H1+1.95,.7,.06,.06,iron);gem(2.6,-.18,H1+1.42,.13,gold)
 box(0,-.1,H+.05,MX+.2,.22,.22,wood)
 for k in [-1,1]:box(k*MX/4,-.14,H+S*MX/4+.08,MX/2+.2,.22,.24,oak,-k*S)
 box(0,-.1,H+1.6,.2,.2,1.5,wood);win(-.75,0,H+.95,.5,True,'gallery');win(.75,0,H+.95,.5,True,'gallery')
 # hanging sign on an iron bracket at the west corner
 box(-MX/2-.55,-.25,H1+1.6,1.2,.08,.08,iron)
 for i in range(5):a=i*.35;box(-MX/2-.2-.18*cos(a),-.25,H1+1.35+.2*sin(a),.05,.05,.05,iron)
 gem(-MX/2-1.15,-.25,H1+1.6,.09,gold)
 box(-MX/2-.7,-.25,H1+1.1,.55,.05,.8,redc);gem(-MX/2-.7,-.29,H1+1.1,.12,gold)
 for k in [-1,1]:box(-MX/2-.7+k*.2,-.25,H1+1.53,.03,.03,.14,iron)
 # ---- east side (+x, lower right): shop counter, upper windows, side door, dormer
 axis(MX/2,0,1)
 stonewall(MY,H1,[(-3.3,.5,.95,2.75),(2.25,3.45,0,2.6)])
 box(-1.4,-.15,.85,3.9,.45,.12,oak)                         # counter sill under the shop opening
 box(-1.4,-.1,2.85,4.0,.2,.2,wood)
 for x in [-3.35,.55]:box(x,-.08,1.85,.22,.22,2.0,wood)
 box(-1.4,-.02,1.85,3.7,.06,1.8,'5a3a2a')                    # inside of the shop: back wall, shelves, goods
 for z in [1.45,2.05]:
  box(-1.4,-.2,z,3.6,.34,.06,oak)
  for i in range(11):
   x=-3.1+i*.33;c=pick(goods['apple']+goods['orange']+goods['cheese']+goods['bread']+['6a8ab0','8a5a2a'])
   if i%3==0:cyl(x,-.2,z+.14,.09,.22,c,8)
   elif i%3==1:box(x,-.2,z+.1,.2,.2,.16,c)
   else:gem(x,-.2,z+.12,.1,c)
 for i in range(9):gem(-3.0+i*.4,-.3,1.0,.09,pick(goods['apple']+goods['orange']+goods['green']))
 for i in range(5):box(-3.0+i*.75,-.1,2.62,.03,.03,.3,'8a6a3c');gem(-3.0+i*.75,-.1,2.42,.11,pick(goods['green']+goods['bread']))
 box(2.85,-.12,1.25,1.0,.1,2.3,dark)
 for i in range(5):box(2.85+(i-2)*.19,-.18,1.2,.17,.07,2.2,pick([oak,'965027','ae6532']))
 for z in [.6,1.8]:box(2.85,-.23,z,.95,.04,.08,iron)
 box(2.85,-.15,2.45,1.25,.2,.2,wood)
 trigger("side",2.85,-.62)
 half_timber(MY,H1,H-H1,[-MY/2,-2.6,-.9,.9,2.6,MY/2],[(-3.6,1),(3.6,-1),(1.75,-1)])
 for x in [-1.75,3.55]:win(x,0,H1+1.45,.62,True,'gallery')
 for j in range(10):flowers(MY/2-.4+.12*sin(j),-.24,.5+j*.28,.5)
 # dormer on the east slope
 axis(1.6,.6,1);dormer(0,0,H+.2,'lead');axis(1.65,.6,1);roof(2.4,2.1,H+.2+1.32-.95*.4,.95,.3)
 # back and west: plain stone + timber
 axis(0,MY/2,2);stonewall(MX,H1,[]);half_timber(MX,H1,H-H1,[-MX/2,0,MX/2])
 axis(-MX/2,0,3);stonewall(MY,H1,[]);half_timber(MY,H1,H-H1,[-MY/2,-1.5,1.5,MY/2])
 # chimney on the ridge
 axis();cx,cy,top=.0,2.2,H+S*MX/2+1.0
 for i in range(int((top-H-1.5)/.32)+1):
  for j in [-1,1]:
   k=.22*j if not i%2 else 0
   box(cx+k,cy+(.22*j if i%2 else 0),top-.16-i*.32,.44 if not i%2 else .92,.92 if not i%2 else .44,.305,pick(rock))
 box(cx,cy,top+.1,1.12,1.12,.18,rock[3]);cyl(cx,cy,top+.4,.22,.45,dark,8);cyl(cx,cy,top+.66,.32,.08,iron,8)
 # steps with rails up to the front door
 axis(0,-MY/2,0);rails(-1.2,0,2.0)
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
PARTS={'house':(market,(0,0)),'stall-produce':(stall_produce,(0,0)),'stall-goods':(stall_goods,(0,0)),'stall-cloth':(stall_cloth,(0,0)),
 'fruit-crate':(fruit_crate,(0,0)),'orange-crate':(orange_crate,(0,0)),'chalkboard':(chalkboard,(0,0)),'grain-sacks':(grain_sack,(.2,.1)),'barrel':(market_barrel,(0,0))}
PART=sys.argv[1] if len(sys.argv)>1 else 'house'
assert PART in PARTS,'parts: '+' '.join(PARTS)
fn,(ox,oy)=PARTS[PART];fn()
emit('Market' if PART=='house' else 'market-'+PART,'Market (ตลาด)' if PART=='house' else 'Market prop · '+PART,ox,oy)
