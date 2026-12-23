"""Fernvale item shop (ร้านไอเทม) · 3D model from assets/village-town/shop.webp, built with the create-agrenor-building
skill at the Hotel V5 standard: the hotel builder's parts (bevelled beams, curved clay shingles, windows, lamps, leaves),
its painted atlas and its AO bake (agrenor_parts.py). Replaces the kit recipe shop-fv (tools/buildings/kit.py).
Run in a work folder prepared by the skill (paint.png glow.png relief.png ao.so):
  AGRENOR_ATLAS=agrenor-atlas-v1 python3 <repo>/tools/buildings/item_shop.py [part]
    → Shop-fv.glb (or shop-<part>.glb) · <name>.site.json · data · meta
Parts: shop (the building body only) and the decoration props beside it, each a separate asset (see PARTS).

The painting, as the map camera sees it (builder frame: Z up, the camera sees the -y long front, lower left, and the +x gable,
lower right):
  front  cross gable over the left third (blue-shuttered window, flower box, carved finial), arched plank door on a stone
         threshold with a lantern, open display bays of goods on shelves, a blue and cream striped awning with a scalloped
         edge over the whole shop front, a small window with a flower box above it, a dormer on the main roof, an iron
         bracket sign (sack and bottle on blue) at the left corner
  gable  stone quoins at the front corner, a copper downpipe, a plain plank side door with strap hinges, an upper window with
         blue shutters and a big hanging flower box, timbered gable; a tiled lean-to store at the back corner (own part)
  roof   red clay shingles, chimney of pale stone with two clay pots behind the ridge
Back and west gable are finished too (the 3D village camera turns four ways): windows, timbers, a plain back door."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from agrenor_parts import *
import agrenor_parts as ap
from fx_markers import fx
R.seed(47);rand.seed(47)
# the painting's timber is a dark weathered brown and its clay tiles a muted brick red with moss, darker than Hotel V5's
import agrenor_parts as _ap
wood=_ap.wood='5c3622';oak=_ap.oak='8c5530';dark=_ap.dark='34201a'
set_tiles('a24c38 964635 ab5640 8e4231 a5513b 9a4a36 b05a40 8a4330'.split(),['a64a30','b25a38','c06a40','6e3022'])
HX,HY,H,FL,S=10.4,6.0,5.7,3.2,.82   # length along x, depth along y, eave height, upper floor line, roof slope (rise per run)
CG0,CG1=-HX/2,-.4
CS=1.0;CP=.35                           # cross gable roof slope, how far its wall stands out of the front
CGW=CG1-CG0;CGX=(CG0+CG1)/2
blue='3f5f86';blue2='34507a';blue3='4b6c94';blued='2c4366';stripe='2f4f86';cream2='f0e6cc';copper='b8743a';glass='ffdf68'
SHUT={'707640':blue,'565f30':blue2,'808144':blue3,'465025':blued}
def bwin(x,y,z,w=1,style='roof',lead=True):
 """square window with blue shutters (the painting's) and diamond leading"""
 n0=len(C);win(x,y,z,w,True,style)
 for i in range(n0,len(C)):C[i]=SHUT.get(C[i],C[i])
 if lead:diamonds(x,y-.27,z,w,.78)
def diamonds(x,y,z,w,h):
 clay=os.environ.get('AGRENOR_CLAY')
 if clay=='1':return   # clayify.py: thin leading would swell into blots
 t=1.5 if clay=='2' else 1
 for k in [-1,1]:
  for j in range(-6,7):
   def ht(u):return z+j*.21+k*u*1.25
   ok=[u for u in np.linspace(-w/2,w/2,61) if z-h/2<=ht(u)<=z+h/2]
   if len(ok)>2:u=(ok[0]+ok[-1])/2;box(x+u,y,ht(u),ok[-1]-ok[0],.016*t,.022*t,'874118',k*1.25)
def fbox(x,y,z,w,n=None,trail=0):
 """flower box under a window: planter, flowers and a few trailing stems"""
 box(x,y-.16,z,w,.32,.24,oak);box(x,y-.33,z,w+.06,.04,.28,wood)
 for k in [-1,1]:box(x+k*(w/2-.1),y-.12,z-.22,.08,.24,.22,wood,0,-.9)
 for j in range(n or max(2,int(w/.35))):flowers(x-w/2+.2+j*(w-.4)/max(1,(n or max(2,int(w/.35)))-1),y-.2,z+.22,.42)
 for j in range(trail):flowers(x-w/2+.25+j*(w-.5)/max(1,trail-1),y-.32,z-.25-.22*(j%2),.32)
def upper(L,posts,braces=(),girt=True):
 """upper storey timbers on a wall plane at local y=0 (outside -y): girt at the floor line, plate, posts, raking braces"""
 if girt:box(0,-.1,FL,L+.24,.26,.26,wood);box(0,-.2,FL-.17,L+.2,.08,.08,oak)
 box(0,-.09,H-.08,L+.22,.24,.2,wood)
 for x in posts:box(x,-.08,(FL+H)/2,.2,.22,H-FL,pick([wood,dark]))
 for x0,x1,up in braces:   # a brace from (x0, floor) to (x1, plate) or the other way round
  z0,z1=(FL+.1,H-.15) if up else (H-.15,FL+.1);L2=x1-x0
  box((x0+x1)/2,-.06,(z0+z1)/2,abs(L2)+.1,.15,.2,wood,(z1-z0)/L2)
def quoins(x,y,z0,z1,ax=1):
 """big pale stone blocks up a corner (front-right corner of the shop), alternating long and short"""
 z=z0;i=0
 while z<z1-.05:
  hh=min(rr(.32,.4),z1-z);l=.62 if i%2 else .38
  box(x-ax*l/2,y,z+hh/2,l,.5,hh-.03,pick(['e4d6c2','d9c9b2','ede2d0','cdbca4']))
  box(x-ax*.25,y-(.38 if i%2 else .25)/2+.25,z+hh/2,.5,.38 if i%2 else .62,hh-.03,pick(['e4d6c2','d9c9b2','ede2d0']))
  z+=hh;i+=1
def gable_timbers(L,top,win_z=None):
 box(0,-.1,H+.05,L+.2,.22,.22,wood)
 box(0,-.1,H+top*.5,L*.5,.2,.2,wood)
 box(0,-.1,H+top/2+.05,.2,.2,top-.3,wood)
 for k in [-1,1]:box(k*L/4,-.12,H+top/2,L/2,.2,.2,wood,-k*top/(L/2))
 for k in [-1,1]:box(k*L*.3,-.1,H+top*.22,.18,.2,top*.4,wood)
def finial(x,y,z,tall=1.0):
 box(x,y,z+.2*tall,.3,.3,.5*tall,oak);box(x,y,z+.5*tall,.4,.4,.1,wood)
 cyl(x,y,z+.7*tall,.12,.3*tall,oak,8,.6);gem(x,y,z+.92*tall,.12,wood)
# ---------------- goods on the display shelves ----------------
GOODS_JAR=['b0653a','7d8a8c','c9b48a','8a4a2a','5f7f8a']
GOODS_BOT=['4f7fb0','b0454a','5d9a4f','d9b23a','8a5ab0','3c8a8a']
GOODS_BOX=['a33a2a','2f4f86','3d6b3a','c99a3a','6a3a6a','b56a2a','e0d2b0']
FRUIT=['c8301e','e07a1c','f0a030','7aa22c','b8241c','e8c23a']
def goods(x0,x1,y,z,depth=.32):
 """a shelf's worth of shop goods between x0 and x1 at height z (on a board in the current frame)"""
 x=x0+.08
 while x<x1-.12:
  k=R.random()
  if k<.28:   # jar with a lid
   r=rr(.08,.12);h=rr(.16,.26);c=pick(GOODS_JAR)
   cyl(x+r,y-depth/2,z+h/2,r,h,c,10,.9);cyl(x+r,y-depth/2,z+h+.02,r*.8,.04,oak,10);x+=2*r+.05
  elif k<.5:   # potion bottles
   for i in range(R.randint(2,3)):
    c=pick(GOODS_BOT);h=rr(.16,.24)
    cyl(x+.05,y-depth/2+rr(-.05,.05),z+h/2,.05,h,c,8,.7);cyl(x+.05,y-depth/2,z+h+.04,.02,.08,c,6);gem(x+.05,y-depth/2,z+h+.09,.025,oak);x+=.11
   x+=.03
  elif k<.72:   # boxes, books and folded cloth
   n=R.randint(1,3)
   for i in range(n):box(x+.12,y-depth/2,z+.06+i*.12,.24,depth*.7,.11,pick(GOODS_BOX))
   x+=.29
  elif k<.86:   # basket of fruit
   cyl(x+.16,y-depth/2,z+.07,.16,.14,straw,12,1.15)
   for i in range(6):gem(x+.16+rr(-.09,.09),y-depth/2+rr(-.08,.08),z+.15+rr(0,.05),.05,pick(FRUIT))
   x+=.36
  else:   # small chest
   box(x+.14,y-depth/2,z+.1,.28,depth*.75,.2,pick([oak,'965027']));box(x+.14,y-depth/2-depth*.38,z+.1,.06,.02,.08,brass);x+=.33
def bay(x0,x1,z0,z1,shelves=3):
 """an open display bay on the wall plane (y=0, outside -y): dark back, shelves of goods, a sill counter"""
 w=x1-x0;xc=(x0+x1)/2
 box(xc,-.03,(z0+z1)/2,w,.06,z1-z0,'4a2e1e')
 for i in range(shelves):
  z=z0+.35+i*(z1-z0-.4)/shelves
  box(xc,-.2,z,w-.04,.36,.05,oak);box(xc,-.38,z-.03,w-.04,.03,.08,wood)
  goods(x0,x1,-.04,z+.025,.34)
 for k in [x0,x1]:box(k,-.18,(z0+z1)/2,.1,.36,z1-z0,wood)
 box(xc,-.28,z0-.12,w+.2,.6,.12,oak);box(xc,-.2,z0-.42,w,.42,.5,wood)
def awning(x0,x1,z,out=1.45,drop=.55):
 """striped canvas awning on the wall plane (y=0), from x0 to x1, top edge at z, sloping out to -out and down by drop"""
 n=round((x1-x0)/.82);sw=(x1-x0)/n
 box((x0+x1)/2,-.12,z+.06,x1-x0+.3,.22,.2,wood)
 for k in [x0-.1,x1+.1]:gem(k,-.14,z+.06,.08,brass)
 for i in range(n):
  u=x0+(i+.5)*sw;c=stripe if i%2==0 else cream2
  for j in range(5):
   v=-(j+.5)*out/5;sag=.03*sin((j+.5)/5*pi)
   box(u,v,z-drop*(j+.5)/5-sag,sw+.004,out/5+.012,.045,c,0,drop/out)
  # scalloped valance at the front edge: a strip and a half disc under it
  yv=-out-.02;zt=z-drop
  box(u,yv,zt-.1,sw+.004,.035,.22,c)
  p=[(u+sw/2*cos(a),zt-.2-.26*sin(a)) for a in np.linspace(0,pi,11)]
  for a,b in zip(p,p[1:]):face(c,(u,yv-.02,zt-.2),(a[0],yv-.02,a[1]),(b[0],yv-.02,b[1]))
  for a,b in zip(p,p[1:]):face(c,(u,yv+.02,zt-.2),(b[0],yv+.02,b[1]),(a[0],yv+.02,a[1]))
 # iron stays from the wall to the front bar, brass caps
 box((x0+x1)/2,-out,z-drop+.02,x1-x0+.1,.07,.07,wood)
 for k in np.linspace(x0+.05,x1-.05,max(2,round((x1-x0)/2.2)+1)):
  box(k,-out/2,z-(1.0+drop)/2,.05,out,.05,iron,0,(drop-1.0)/out)
  box(k,-.06,z-1.0,.12,.1,.18,iron)
def shop_door(x,y):
 """the painting's front door: arched planks in a stone surround, a low stone threshold with a blue mat (no steps up)"""
 trigger("main",x,y-.62)
 for k in [-1,1]:
  for i in range(7):box(x+k*.78,y-.1,.32+i*.27,.3,.26,.25,pick(rock))
 for i in range(11):
  a=i*pi/11+.01;b=(i+1)*pi/11-.01
  p=[(x+r*cos(t),2.1+r*sin(t)) for r,t in [(.6,a),(.95,a),(.95,b),(.6,b)]]
  solid(*[[(u,y+j,v) for u,v in p] for j in [.05,-.26]],pick(rock))
 arch(x,y-.04,2.1,.62,.12,dark)
 for i in range(7):
  u=(i-3)*.165;hh=1.88+sqrt(max(0,.6**2-u*u))
  box(x+u,y-.14,.2+hh/2,.155,.08,hh,pick([oak,'965027','ae6532']))
 for z in [.75,1.85]:
  box(x-.05,y-.2,z,1.0,.05,.09,iron)
  for q in [-.35,0,.35]:gem(x+q,y-.24,z,.035,brass)
 cyl(x+.34,y-.27,1.3,.09,.03,brass,10)
 for i in range(10):gem(x+.34+.09*cos(tau*i/10),y-.27,1.3+.09*sin(tau*i/10),.02,brass)
 place("step",x,y-.55,2.1,1.1,.2)
 for j in range(4):
  for i in range(2):box(x+2.0*(j-1.5)/4,y-.3-i*.5,.1,.5-.02,.48,.2,pick(['e4d6c2','d9c9b2','ede2d0','cdbca4']))
 box(x,y-.55,.21,1.1,.6,.02,blue);box(x,y-.55,.215,.9,.42,.02,'5a7aa0')
def side_door(x,y,w=1.15,h=2.25):
 """plain plank door with strap hinges and a ring (the painting's side door)"""
 trigger("side",x,y-.62)
 box(x,y-.08,h/2+.35,w+.3,.2,h+.1,pick(rock[1:]))
 for i in range(6):box(x-w/2+(i+.5)*w/6,y-.16,h/2+.38,w/6-.012,.08,h-.05,pick([oak,'965027','ae6532']))
 box(x,y-.18,h+.48,w+.36,.24,.2,wood)
 for z in [.75,1.5,2.25]:box(x-.1,y-.22,z,w*.82,.04,.08,iron);gem(x-w/2+.1,y-.25,z,.04,iron)
 cyl(x+w/2-.18,y-.25,1.35,.07,.03,iron,10)
 for i in range(2):
  hgt=.35-i*.17;yy=y-.32-i*.36
  place("step",x,yy-.17,w+.3,.36,hgt);box(x,yy-.17,hgt/2,w+.3,.36,hgt,pick(rock[1:]))
def hanging_sign(x,y,z,out=1.45):
 """iron bracket sign along -x from a wall corner at height z: blue board, gold frame, a sack and a bottle on it"""
 box(x-out/2,y,z,out,.07,.08,iron);box(x-.05,y,z-.42,.08,.08,.9,iron)
 for i in range(7):   # the scroll brace under the arm
  a=i*pi/12;box(x-.3-.28*cos(a),y,z-.18-.22*sin(a),.05,.05,.05,iron)
 box(x-.65,y,z-.3,.9,.05,.05,iron,.5)
 gem(x-out,y,z,.07,iron)
 bx=x-out*.62
 for k in [-1,1]:box(bx+k*.36,y,z-.18,.03,.03,.32,iron)
 box(bx,y,z-.9,1.25,.09,1.15,blue);box(bx,y,z-.3,1.35,.12,.1,oak);box(bx,y,z-1.5,1.35,.12,.1,oak)
 for k in [-1,1]:box(bx+k*.66,y,z-.9,.1,.12,1.3,oak)
 for k in [-1,1]:
  cyl(bx-.12,y+k*.07,z-.92,.18,.34,sackc,10,.6);cyl(bx-.12,y+k*.07,z-.72,.06,.06,'8a6a3c',8)
  cyl(bx+.24,y+k*.07,z-.92,.08,.3,'6fa0c8',8,.8);cyl(bx+.24,y+k*.07,z-.72,.03,.1,'6fa0c8',6)
  for j in range(10):gem(bx-.44+.88*j/9,y+k*.06,z-.4,.02,gold)
# ---------------- the building body ----------------
def shop():
 axis();box(0,0,H/2,HX,HY,H,wall);place("wall",0,0,HX+.3,HY+.3)
 RT=H-S*.35+S*(HY+.7)/2   # main roof ridge height
 # main roof, ridge along x, and its two gable walls
 axis(0,0,1)
 solid(*[[(-HY/2,j,H),(HY/2,j,H),(0,j,H+S*HY/2)] for j in [-HX/2+.12,-HX/2]],wall)
 solid(*[[(HY/2,j,H),(-HY/2,j,H),(0,j,H+S*HY/2)] for j in [HX/2-.12,HX/2]],wall)
 roof(HY+.7,HX+.8,H-S*.35,S,.36)
 # cross gable over the left of the front: its own roof, ridge along y, lower than the main ridge
 axis();box(CGX,-HY/2-CP/2,H/2,CGW,CP+.02,H,wall);place("wall",CGX,-HY/2-CP/2,CGW+.3,CP+.3)
 D=HY/2+CP+.5;axis(CGX,-HY/2-CP-.5+D/2,0);roof(CGW+.7,D,H-CS*.35,CS,.34)
 axis(CGX,-HY/2-CP,0);solid(*[[(-CGW/2,j,H),(CGW/2,j,H),(0,j,H+CS*CGW/2)] for j in [.0,-.04]],wall)
 # ---- front (-y), seen lower left: the cross gable stands CP out of the main front ----
 axis(CGX,-HY/2-CP,0)   # cross gable face, local x = world x - CGX
 frame(CGW,FL,[-CGW/2,-1.45,-1.0,.62,.7,CGW/2],[])
 upper(CGW,[-CGW/2,-1.3,1.3,CGW/2],[(-CGW/2,-1.3,1),(CGW/2,1.3,1)])
 shop_door(-.2,0);lamp(.85,-.5,2.3)
 bay(-2.2,-1.5,.95,2.85,3)            # narrow bay left of the door
 bay(.85,2.25,.85,2.85,3)              # bay right of the door
 bwin(0,0,FL+1.2,1.05,'roof');fbox(0,-.22,FL+.55,1.5,4,3)
 lamp(-2.0,-.5,2.75)
 for x in [-1.75,1.8]:box(x,-.06,FL+1.25,.42,.07,.42,pick(rock))
 awning(CG0-CGX+.1,3.65-CGX,FL+.4,1.35,1.0)
 axis(CGX,-HY/2-CP,0);gable_timbers(CGW,CS*CGW/2);box(0,-.12,H+.85,.36,.1,.3,dark)
 for x in [-CGW/2+.1,CGW/2-.1]:box(x,-.25,H-.25,.18,.4,.18,wood);box(x,-.3,H-.45,.16,.18,.3,wood,0,.9)
 axis();finial(CGX,-HY/2-CP-.5,H-CS*.35+CS*(CGW+.7)/2+.12,1.3)
 # main front right of the cross gable, local x = world x - FX
 FX=(CG1+HX/2)/2;FW=HX/2-CG1
 axis(FX,-HY/2,0)
 frame(FW,FL,[-FW/2,-.45,1.75,FW/2],[])
 upper(FW,[-FW/2,-1.2,.6,1.6,FW/2],[(-1.2,-.55,1),(.6,1.25,1),(1.6,2.4,0)])
 bay(-FW/2+.25,-.55,.85,2.85,3);bay(-.35,1.65,.85,2.85,3)
 box(4.4-FX,-.12,1.75,.9,.08,.9,oak);bwin(4.4-FX,0,1.75,.62,'roof',True)
 lamp(3.95-FX,-.5,2.3)
 bwin(1.55-FX,0,FL+1.05,.66,'roof');fbox(1.55-FX,-.22,FL+.5,1.0,3,2)
 for x in [3.0,4.6]:box(x-FX,-.06,FL+1.2,.5,.07,.5,pick(rock))
 axis();box(CG1,-HY/2-CP/2,H/2,.22,CP+.2,H,wood)   # corner post where the cross gable steps out
 # front eave brackets right of the cross gable
 axis(0,-HY/2,0)
 for x in [-.4,.9,2.2,3.5,4.8]:box(x,-.2,H-.32,.16,.36,.16,wood);box(x,-.26,H-.5,.14,.16,.3,wood,0,.9)
 # copper gutter and downpipe at the front right corner
 box(2.2,-.62,H-.42,6.0,.14,.14,copper);cyl(HX/2-.2,-.62,H/2-.2,.07,H-.4,copper,8);cyl(HX/2-.2,-.75,.12,.1,.2,copper,8)
 for z in [1.0,2.4,3.8]:box(HX/2-.2,-.66,z,.18,.12,.05,iron)
 # dormer on the front slope of the main roof, right half
 DZ=H+.45;axis(1.55,-1.55,0);dormer(0,0,DZ,'roof');axis(1.55,-1.6,0);roof(2.3,2.0,DZ+1.32-.95*.4,.95,.3)
 axis(1.55,-2.55,0);fbox(0,0,DZ+.12,1.05,3,1)
 # ---- east gable (+x), seen lower right ----
 axis(HX/2,0,1)
 frame(HY,FL,[-HY/2+.55,-.15,1.4,HY/2],[(2.2,1)])
 upper(HY,[-HY/2,-1.6,-.3,.85,HY/2],[(-1.6,-.95,1),(.85,1.6,1)])
 quoins(-HY/2+.62,0,0,FL+.05)
 side_door(-.85,0)
 bwin(.3,0,FL+1.15,.95,'roof');fbox(.3,-.22,FL+.5,1.45,4,4)
 bwin(2.35,0,1.75,.6,'roof',True)
 gable_timbers(HY,S*HY/2);bwin(0,0,H+1.25,.55,'roof',True)
 lamp(-1.75,-.5,2.4)
 # ---- back (+y) and west gable (-x): finished for the turning camera ----
 axis(0,HY/2,2)
 frame(HX,FL,[-HX/2,-2.9,-.6,1.6,3.6,HX/2],[(-3.6,1),(2.6,-1)])
 upper(HX,[-HX/2,-3.3,-1.7,.6,2.2,HX/2],[(-3.3,-2.6,1),(.6,1.3,1),(2.2,2.9,1)])
 bwin(-1.75,0,1.7,.8,'roof',True);bwin(2.6,0,1.7,.8,'roof',True)
 bwin(-2.5,0,FL+1.15,.75,'roof');bwin(1.4,0,FL+1.15,.75,'roof');fbox(1.4,-.22,FL+.55,1.1,3,2)
 side_door(-4.0,0,1.0,2.1);site['doors'][-1]['role']='back'
 axis(-HX/2,0,3)
 frame(HY,FL,[-HY/2,-.4,HY/2],[(-1.5,1),(1.6,-1)])
 upper(HY,[-HY/2,-1.2,1.2,HY/2],[(-1.2,-.5,1),(1.2,.5,1)])
 bwin(1.3,0,1.7,.75,'roof',True);bwin(-1.4,0,1.7,.75,'roof',True);bwin(0,0,FL+1.15,.85,'roof');fbox(0,-.22,FL+.55,1.3,3,2)
 gable_timbers(HY,S*HY/2)
 # the bracket sign hangs off the west gable at the front corner (the painting's left)
 axis();hanging_sign(-HX/2-.12,-HY/2-CP+.2,FL+1.45,1.9)
 # ---- chimney: pale stone behind the ridge, two clay pots ----
 cx,cy,top=2.4,.75,RT+1.25;CW=1.15
 z=H;i=0
 while z<top-.05:
  hh=rr(.27,.34)
  for side in range(4):
   n=3 if (i+side)%2 else 2;xs=np.linspace(-CW/2,CW/2,n+1)
   for a,b in zip(xs,xs[1:]):
    u,v=(a+b)/2,-CW/2+.07;w=b-a-.03;col=pick(['e4d6c2','d9c9b2','ede2d0','cdbca4','c8b8a0'])
    if side==0:box(cx+u,cy+v,z+hh/2,w,.16,hh-.03,col)
    elif side==1:box(cx-v,cy+u,z+hh/2,.16,w,hh-.03,col)
    elif side==2:box(cx-u,cy-v,z+hh/2,w,.16,hh-.03,col)
    else:box(cx+v,cy-u,z+hh/2,.16,w,hh-.03,col)
  box(cx,cy,z+hh/2,CW-.2,CW-.2,hh,'d9c9b2');z+=hh;i+=1
 box(cx,cy,z+.07,CW+.18,CW+.18,.14,'cdbca4')
 for k in [-1,1]:
  px=cx+k*.26;cyl(px,cy,z+.38,.2,.5,pot,12,.85);cyl(px,cy,z+.66,.21,.08,'9a5530',12);cyl(px,cy,z+.69,.13,.04,dark,10)
 fx('smoke',cx+.26,cy,z+.8,r=.4)
 # ridge: heavy beam, pegs and the two finials of the gable peaks
 box(0,0,RT+.42,HX+1.05,.34,.3,oak)
 for x in np.linspace(-HX/2,HX/2,8):
  if abs(x-cx)<CW/2+.25:continue
  box(x,0,RT+.44,.28,.66,.28,wood)
 for k in [-1,1]:finial(k*(HX/2+.55),0,RT+.4,1.1)
 # rough stones and a bit of ivy on the seen walls
 axis(HX/2,0,1)
 for x,z,w in [(.9,1.1,.36),(2.0,3.3,.4),(-1.1,4.2,.34)]:box(x,-.03,z,w,.08,w*.62,pick(rock))
 for j in range(5):flowers(1.55+.1*sin(j),-.22,.4+j*.28,.45)
 axis()
def wheel(x,y,z,r,t=.1):
 """cart wheel standing in the y-z plane at x: felloes, twelve spokes, iron tyre, hub"""
 def ring(r0,r1,c,n=24,dx=t/2):
  for i in range(n):
   a,b=i*tau/n,(i+1)*tau/n
   solid(*[[(x+q,y+r0*cos(a),z+r0*sin(a)),(x+q,y+r1*cos(a),z+r1*sin(a)),(x+q,y+r1*cos(b),z+r1*sin(b)),(x+q,y+r0*cos(b),z+r0*sin(b))] for q in [-dx,dx]],c)
 ring(r-.11,r-.02,oak);ring(r-.02,r,iron,24,t/2+.005)
 for i in range(12):
  a=i*tau/12;w=.022
  p=[(.1,-w),(r-.1,-w*.7),(r-.1,w*.7),(.1,w)]
  solid(*[[(x+q,y+u*cos(a)-v*sin(a),z+u*sin(a)+v*cos(a)) for u,v in p] for q in [-.03,.03]],wood)
 for q in [-1,1]:
  solid(*[[(x+q*h,y+.11*cos(i*tau/10),z+.11*sin(i*tau/10)) for i in range(10)] for h in [.0,.11]],dark)
# ---------------- the lean-to store at the back of the east gable (own asset) ----------------
LX0,LX1,LY0,LY1=HX/2,HX/2+2.2,.55,3.15
def leanto():
 axis();zw,zo=3.05,2.25
 for y in [LY0,LY1]:
  box(LX1,y,zo/2,.2,.2,zo,wood);box(LX1,y,.1,.3,.3,.2,rock[2]);place("post",LX1,y,.3,.3)
  box((LX0+LX1)/2,y,(zw+zo)/2-.1,LX1-LX0,.16,.16,wood,-(zw-zo)/(LX1-LX0))
 box(LX0+.12,(LY0+LY1)/2,zw-.05,.22,LY1-LY0+.4,.2,wood);box(LX1,(LY0+LY1)/2,zo,.22,LY1-LY0+.4,.2,wood)
 sl=(zw-zo)/(LX1-LX0+.5);n=7;m=9
 for i in range(n):
  u=LX0+(i+.5)*(LX1-LX0+.5)/n
  for j in range(m+i%2):
   v=LY0-.3+(j+.5-i%2*.5)*(LY1-LY0+.6)/m
   if v<LY0-.32 or v>LY1+.32:continue
   box(u,v,zw+.12-sl*(u-LX0),(LX1-LX0+.5)/n+.04,(LY1-LY0+.6)/m-.01,.1,pick(red),-sl)
 box(LX1+.28,(LY0+LY1)/2,zo-.1,.14,LY1-LY0+.7,.2,dark)
 # shelves of stock against the wall, crates and sacks, a cart wheel against the outer post
 box(LX0+.35,(LY0+LY1)/2,1.25,.55,LY1-LY0-.3,.05,oak);box(LX0+.35,(LY0+LY1)/2,.65,.55,LY1-LY0-.3,.05,oak)
 for y in [LY0+.25,LY1-.25]:box(LX0+.6,y,.95,.08,.08,1.9,wood)
 crate(LX0+.4,LY0+.6,1.28,.5);crate(LX0+.4,LY0+1.25,1.28,.45);crate(LX0+.4,LY1-.6,.68,.5)
 for y in [LY0+.7,LY0+1.5]:sack(LX0+.4,y,.22)
 crate(LX0+1.25,LY0+.55,0,.85);crate(LX0+1.25,LY0+.6,.68,.7,0);crate(LX0+1.3,LY0+1.55,0,.75)
 sack(LX0+1.35,LY1-.75,.32);sack(LX0+1.0,LY1-.45,.28)
 place("crate",LX0+1.25,LY0+.9,1.0,1.7)
 wx,wy,wr=LX1+.25,LY1-.75,.55
 wheel(wx,wy,.62,wr)
# ---------------- props in front of the shop (each its own asset) ----------------
def display_table():
 """trestle table under the awning: baskets of oranges, apples and pears, a crate of greens"""
 axis();box(0,0,.82,1.7,.75,.08,oak)
 for x in [-.7,.7]:
  for k in [-1,1]:box(x,k*.25,.4,.08,.08,.84,wood,0,k*.25)
 box(0,0,.3,1.5,.06,.06,wood)
 for x,c in [(-.5,'e07a1c'),(0,'c8301e'),(.5,'b8c23a')]:
  cyl(x,0,.95,.26,.2,straw,14,1.2)
  for i in range(14):gem(x+rr(-.16,.16),rr(-.16,.16),1.06+rr(0,.08),.065,c)
 place("table",0,0,1.8,.85)
def goods_crate():
 """open crate of folded cloth and bottles, a smaller crate on top"""
 axis();crate(0,0,0,.8)
 for i in range(3):box(-.15+i*.15,0,.7+i*.04,.5,.55,.1,pick(GOODS_BOX))
 crate(.05,0,.66,.5,0);place("crate",0,0,.85,.85)
def flower_barrel():
 """half barrel full of flowers (the painting's left corner)"""
 axis();barrel(0,0,.7);site['blocks'][-1]['r']=.42
 for j in range(5):flowers(rr(-.15,.15),rr(-.1,.1),.8+j*.14,.6-j*.07)
def basket():
 axis();cyl(0,0,.2,.26,.4,straw,14,1.15);cyl(0,0,.41,.28,.04,'b08a40',14)
 for i in range(3):box(0,0,.46+i*.01,.3,.22,.05,pick(GOODS_BOX),0,.3);place("basket",0,0,.3)
def barrel_pair():
 axis();barrel(-.38,0,1.05);barrel(.4,.15,1.0)
PARTS={'shop':(shop,(0,0)),'lean-to':(leanto,((LX0+LX1)/2,(LY0+LY1)/2)),'display-table':(display_table,(0,0)),
 'goods-crate':(goods_crate,(0,0)),'flower-barrel':(flower_barrel,(0,0)),'basket':(basket,(0,0)),'barrels':(barrel_pair,(0,0))}
if __name__=='__main__':
 PART=sys.argv[1] if len(sys.argv)>1 else 'shop'
 assert PART in PARTS,'parts: '+' '.join(PARTS)
 fn,(ox,oy)=PARTS[PART];fn()
 emit('Shop-fv' if PART=='shop' else 'shop-'+PART,'Fernvale item shop (ร้านไอเทม)' if PART=='shop' else 'Item shop prop · '+PART,ox,oy)
