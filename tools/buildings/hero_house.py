"""Hero house (บ้านของเรา) · 3D model from assets/village-town/buildings/house-hero.webp, built with the
create-agrenor-building skill: the Hotel V5 builder's parts (bevelled boxes, curved shingles, windows, lamps, leaves),
its painted atlas (paint/glow/relief from Hotel-v5.glb via the skill's prepare.py) and its AO bake.
Run in a work folder prepared by the skill (paint.png glow.png relief.png ao.so):
  python3 <repo>/tools/buildings/hero_house.py [part]  → Hero-house.glb (or hero-<part>.glb) · <name>.site.json · data · meta
Parts: house (body only) and the decoration props beside it, each a separate asset (see PARTS).
Parts copied from .claude/skills/create-agrenor-building/scripts/hotel.py are unchanged except: tile colours are green
(they still take the clay-tile path), ridge caps are dark green, seed 31."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from agrenor_parts import *
from fx_markers import fx,cloth_begin,cloth_end
set_tiles('4f6b34 5b7a3a 46602f 627f3e 52703a 3f5a2c 597536 4a6532'.split(),['3e5a2c','4a6a33','557a3a','2f4522'])   # green shingles
HX,HY,H,S=8.0,6.0,3.9,1.1      # main house: length along x, depth along y, wall height, roof slope (rise per run)
# ---------------- parts: the house body and each decoration prop is its own asset ----------------
# Every part keeps the coordinates it had beside the house; emit() moves it so its own centre sits at the origin.
def house():
 axis();box(0,0,H/2,HX,HY,H,wall);place("wall",0,0,HX+.3,HY+.3)
 axis(0,0,1)   # local x = world y, local y = world -x → ridge along world x
 # attic gables as two thin prisms so each outer cap faces outward (east = local y −HX/2, west = +HX/2)
 solid(*[[(-HY/2,j,H),(HY/2,j,H),(0,j,H+S*HY/2)] for j in [-HX/2+.12,-HX/2]],wall)
 solid(*[[(HY/2,j,H),(-HY/2,j,H),(0,j,H+S*HY/2)] for j in [HX/2-.12,HX/2]],wall)
 roof(HY+.7,HX+.8,H-S*.35,S,.36)
 # front long side (world -y), seen lower left
 axis(0,-HY/2,0)
 frame(HX,H,[-HX/2,-2.35,-1.45,1.5,2.7,HX/2],[(-3.4,1),(3.35,-1),(-1.9,-1),(2.1,1)])
 win(-.25,0,2.15,.95,True,'gallery');win(-3.05,0,2.25,.62,False,'roof')
 box(1.0,-.15,2.72,.82,.06,.06,iron);f0=cloth_begin()
 box(1.0,-.14,2.1,.62,.05,1.15,banner)
 for k in [-1,1]:box(1.0+k*.16,-.19,2.1,.07,.02,.62,gold,k*-1.1)
 gem(1.0,-.2,2.12,.07,gold);cloth_end(f0,1.0,-.14,2.68,.62,1.15)   # the green banner waves in the game
 for x,z0,n in [(2.15,.5,12),(-1.65,.9,9),(3.95,.6,11),(-4.0,.4,13)]:
  for j in range(n):flowers(x+.16*sin(j*1.3),-.22,z0+j*.26,.48)
 # door gable (world +x), seen lower right
 axis(HX/2,0,1)
 frame(HY,H,[-HY/2,-1.75,.55,HY/2],[(-2.4,1)])
 door(-.65,0)
 axis(HX/2+.62,-.65,1);roof(2.0,1.3,3.02,.6,.3);axis(HX/2,0,1)
 win(1.85,0,2.1,.72,True,'gallery')
 box(0,-.1,H+.05,HY+.2,.22,.22,wood);box(0,-.1,H+S*HY/2*.55,HY*.5,.2,.2,wood)
 box(0,-.1,H+S*HY/4+.1,.2,.2,S*HY/2-.3,wood)
 for k in [-1,1]:box(k*HY/4,-.12,H+S*HY/4,HY/2,.2,.2,wood,-k*S)
 win(-.9,0,H+.95,.6,True,'gallery')
 for x,z0,n in [(2.95,.4,12),(-2.95,.5,10)]:
  for j in range(n):flowers(x+.12*sin(j*1.4),-.25,z0+j*.27,.5)
 # back side and west gable: plain frame
 axis(0,HY/2,2);frame(HX,H,[-HX/2,-1.3,1.3,HX/2])
 axis(-HX/2,0,3);frame(HY,H,[-HY/2,0,HY/2]);box(0,-.1,H+.05,HY+.2,.22,.22,wood)
 # dormer on the front slope
 DZ=H+.5
 axis(-.6,-1.55,0);dormer(0,0,DZ);axis(-.6,-1.6,0);roof(2.4,2.1,DZ+1.32-.95*.4,.95,.3)
 # stone chimney on the ridge, west end (v2: as wide as the painting's, rough blocks, open timber cap)
 axis();cx,cy,top=-2.75,.55,H+S*HY/2+1.55;CW=1.35
 z=H;i=0
 while z<top-.05:
  hh=rr(.28,.36)
  for side in range(4):   # each course: two or three rough blocks per side, joints staggered course to course
   n=3 if (i+side)%2 else 2;xs=np.linspace(-CW/2,CW/2,n+1)
   for a,b in zip(xs,xs[1:]):
    u,v=(a+b)/2,-CW/2+.07
    w=b-a-.03
    if side==0:box(cx+u,cy+v,z+hh/2,w,.16,hh-.03,pick(rock))
    elif side==1:box(cx-v,cy+u,z+hh/2,.16,w,hh-.03,pick(rock))
    elif side==2:box(cx-u,cy-v,z+hh/2,w,.16,hh-.03,pick(rock))
    else:box(cx+v,cy-u,z+hh/2,.16,w,hh-.03,pick(rock))
  box(cx,cy,z+hh/2,CW-.2,CW-.2,hh,rock[0]);z+=hh;i+=1
 top=z
 # timber cap: four heavy boards round an open flue, corner pegs
 for k in [-1,1]:
  box(cx,cy+k*(CW/2-.05),top+.17,CW+.25,.3,.34,oak);box(cx+k*(CW/2-.05),cy,top+.17,.3,CW-.35,.34,oak)
  for j in [-1,1]:box(cx+k*(CW/2+.07),cy+j*(CW/2+.07),top+.1,.14,.14,.5,wood)
 box(cx,cy,top+.08,CW-.4,CW-.4,.12,dark);fx('smoke',cx,cy,top+.4,r=.4)
 # ivy creeping from the chimney foot down the front slope
 for j in range(6):
  yy=cy-CW/2-.1-j*.3;flowers(cx-.2+.55*sin(j*2.3)+j*.05,yy,H+S*(HY/2-abs(yy))+.3,.75-j*.07)
 # ridge beam with peg blocks, square finials at both gable peaks (the painting's heavy ridge)
 RZ=H-S*.35+S*(HY+.7)/2+.42
 box(0,0,RZ,HX+1.05,.36,.32,oak)
 for x in np.linspace(-HX/2,HX/2,7):
  if abs(x-cx)<CW/2+.25:continue
  box(x,0,RZ+.02,.3,.7,.3,wood)
  for k in [-1,1]:gem(x,k*.36,RZ+.03,.035,iron)
 for k in [-1,1]:
  box(k*(HX/2+.58),0,RZ+.18,.46,.46,.72,oak);box(k*(HX/2+.58),0,RZ+.58,.56,.56,.1,wood)
  gem(k*(HX/2+.58),0,RZ+.66,.16,wood)
 # front eave: carved brackets under the plate between the frame posts
 axis(0,-HY/2,0)
 for x in [-3.6,-2.9,-1.85,-.9,.45,1.9,3.3]:
  box(x,-.2,H-.32,.16,.36,.16,wood);box(x,-.26,H-.5,.14,.16,.3,wood,0,.9)
 # rough stones showing through the plaster on the two seen walls (as in the painting)
 for x,z,w in [(-3.65,1.25,.42),(-3.4,3.2,.36),(-1.9,3.15,.4),(-1.7,1.05,.34),(.9,.95,.38),(2.05,3.25,.42),(3.4,1.2,.4),(3.55,3.05,.34)]:
  box(x,-.03,z,w,.08,w*.62,pick(rock));box(x+w*.55,-.03,z-.2,w*.6,.08,w*.5,pick(rock))
 axis(HX/2,0,1)
 for x,z,w in [(-2.6,1.4,.4),(-1.2,3.25,.36),(1.0,1.0,.36),(2.6,3.1,.4)]:
  box(x,-.03,z,w,.08,w*.62,pick(rock));box(x-w*.55,-.03,z-.2,w*.6,.08,w*.5,pick(rock))
 # second lantern on the gable, right of the door, under the hood's knee brace
 lamp(.62,-.4,2.55)
 axis()
SX0,SX1,SY0,SY1,SH=-7.4,-4.0,-2.4,1.9,2.35
def woodshed():
 axis();place("wall",(SX0+SX1)/2,(SY0+SY1)/2+.2,SX1-SX0+.2,SY1-SY0-.2)
 for x,y in [(SX0,SY0),(SX0,SY1),(SX1,SY0),(SX1,SY1),(-5.7,SY0)]:box(x,y,SH/2,.22,.22,SH,wood);box(x,y,.12,.34,.34,.24,rock[2])
 for i in range(9):box(SX0+.19+i*(SX1-SX0-.38)/8,SY1,SH/2,(SX1-SX0)/9-.02,.1,SH,pick([oak,'965027','ae6532']))
 for x in [SX0,SX1]:
  for j in range(10):box(x,SY0+.21+j*(SY1-SY0-.42)/9,SH/2,.1,(SY1-SY0)/10-.02,SH,pick([oak,'965027','ae6532']))
 box((SX0+SX1)/2,SY0,SH,SX1-SX0+.3,.2,.2,wood)
 for k in [-1,1]:box((SX0+SX1)/2+k*.8,SY0-.04,SH-.3,.55,.14,.18,wood,-k*1.0)
 axis((SX0+SX1)/2,(SY0+SY1)/2,0);roof(SX1-SX0+.9,SY1-SY0+.9,SH+.05,.95,.34)
 for q0 in [SY0,SY1]:
  axis((SX0+SX1)/2,q0,0);solid(*[[(-(SX1-SX0)/2,q,SH+.15),((SX1-SX0)/2,q,SH+.15),(0,q,SH+.15+.95*(SX1-SX0)/2)] for q in ([.05,.2] if q0==SY0 else [-.2,-.05])],wall)
 axis((SX0+SX1)/2,SY0,0);box(0,-.06,SH+.18,SX1-SX0+.2,.18,.18,wood);box(0,-.06,SH+.95*(SX1-SX0)/4+.1,.18,.18,.95*(SX1-SX0)/2-.2,wood)
 axis()
 for r in range(5):
  for i in range(7-(r%2)):log(-7.05+i*.42+(r%2)*.21,0,.21+r*.37,.2,2.4)
def awning():
 axis();AX0,AX1,AY0,AY1=-9.1,-6.6,-5.2,-2.4
 for x,y in [(AX0,AY0),(AX1,AY0),(AX0,AY1-.1),(AX1,AY1-.1)]:
  ph=2.4 if y==AY0 else 2.95;box(x,y,ph/2,.17,.17,ph,wood);box(x,y,.1,.28,.28,.2,rock[2]);place("post",x,y,.3,.3)
 for y,z in [(AY0,2.36),(AY1-.1,2.9)]:box((AX0+AX1)/2,y,z,AX1-AX0+.2,.15,.15,wood)
 m=7
 for i in range(m):
  u=AX0-.15+(i+.5)*(AX1-AX0+.3)/m
  for j in range(6):
   v=AY1-(j+.5)*(AY1-AY0+.3)/6
   box(u,v,2.95-.2*(AY1-v)+.03*sin(i*1.7),(AX1-AX0+.3)/m-.006,(AY1-AY0+.3)/6+.01,.05,canvas,0,.2)
  for j in range(3):box(u+(j-1)*(AX1-AX0)/m/3,AY0-.17,2.3-.04*(j%2),(AX1-AX0)/m/3-.01,.04,.18,canvas)
LX0,LX1,LY0,LY1=4.15,6.5,.5,3.3
def leanto():
 axis()
 for y in [LY0,LY1]:
  box(LX1,y,1.05,.2,.2,2.1,wood);box(LX1,y,.1,.3,.3,.2,rock[2])
  box(LX0+.1,y,1.45,.2,.2,2.9,wood);box(LX0+.1,y,.1,.3,.3,.2,rock[2])
  place("post",LX1,y,.3,.3);place("post",LX0+.1,y,.3,.3)
 box(LX1,(LY0+LY1)/2,2.1,.22,LY1-LY0+.4,.2,wood);box(LX0+.1,(LY0+LY1)/2,2.9,.22,LY1-LY0+.4,.2,wood)
 for i in range(8):box((LX0+LX1)/2+.12,LY0-.25+i*(LY1-LY0+.5)/8+(LY1-LY0+.5)/16,2.62,LX1-LX0+.7,(LY1-LY0+.5)/8-.02,.09,pick([oak,'965027','ae6532','905934']),-.34)
 for y in [LY0-.2,(LY0+LY1)/2,LY1+.2]:box((LX0+LX1)/2+.12,y,2.5,LX1-LX0+.7,.12,.14,wood,-.34)
def crate_one():axis();crate(0,0,0,.75);place("crate",0,0,.8,.8)
def crate_stack():axis();crate(0,0,0,.85);crate(.05,-.05,.68,.72,0);place("crate",0,0,.95,.95)
def barrel_one():axis();barrel(0,0,1.05)
def sack_one():axis();sack(0,0,.32);place("sack",0,0,.34)
def weapon_rack():
 axis()
 box(0,0,1.25,2.5,.12,.12,wood);box(0,.05,.1,2.5,.45,.14,wood)
 for x in [-1.2,1.2]:box(x,0,.72,.14,.14,1.45,wood)
 for i in range(7):
  x=-1.0+i*.33;kind=i%3
  if kind==0:
   box(x,-.1,.95,.06,.03,1.25,steel);box(x,-.1,1.62,.3,.06,.06,brass);box(x,-.1,1.8,.06,.06,.3,dark);gem(x,-.1,1.97,.04,brass)
  elif kind==1:
   box(x,-.1,.95,.06,.06,1.7,oak);box(x+.14,-.1,1.66,.26,.03,.3,steel);box(x+.28,-.1,1.66,.04,.035,.34,'e8eaee')
  else:
   box(x,-.1,1.05,.05,.05,1.9,wood);gem(x,-.1,2.05,.07,steel);box(x,-.1,1.95,.09,.04,.06,iron)
 place("rack",0,.05,2.6,.6)
def shield():
 axis()
 for y,r,c in [(0,.52,iron),(-.04,.46,oak)]:
  for i in range(20):
   a=i*tau/20;b=a+tau/20;p=[(0,.55),(r*cos(a),.55+r*sin(a)),(r*cos(b),.55+r*sin(b))]
   solid(*[[(u,yy+(v-.55)*.28,v) for u,v in p] for yy in [y+.05,y-.03]],c)
 for i in range(6):box(-.38+i*.15,-.12,.55,.02,.02,.8*sqrt(max(0,1-((-.38+i*.15)/.46)**2)),dark)
 gem(0,-.2,.55,.1,steel);box(0,.25,.25,.5,.12,.5,wood,0,-.9)
def workbench():
 axis()
 box(0,0,.82,1.6,.7,.12,oak);box(0,0,.28,1.5,.6,.08,oak)
 for x,y in [(-.7,-.28),(.7,-.28),(-.7,.28),(.7,.28)]:box(x,y,.41,.12,.12,.82,wood)
 crate(.3,0,.88,.42);box(-.4,-.12,.92,.5,.08,.05,steel);box(-.55,-.12,.92,.2,.1,.06,wood)
 place("bench",0,0,1.7,.8)
def flower_pot():
 axis();cyl(0,0,.2,.24,.4,pot,12,1.2);cyl(0,0,.41,.3,.06,oak,12);place("pot",0,0,.3)
 for j in range(4):flowers(0,0,.5+j*.15,.55-j*.1)
def training_dummy():
 axis()
 box(0,0,.06,1.1,.16,.12,wood);box(0,0,.06,.16,1.1,.12,wood)
 cyl(0,0,.7,.08,1.3,wood,8);cyl(0,0,1.45,.3,.95,straw,12,.88);cyl(0,0,2.15,.2,.45,straw,10,.7)
 box(0,0,1.62,1.45,.18,.18,straw)
 for z in [1.15,1.62,1.82]:cyl(0,0,z,.31,.05,'8a6a3c',12)
 for k in [-1,1]:cyl(k*.72,0,1.62,.11,.2,straw,8)
 place("dummy",0,0,.45)
def chopping_stumps():
 axis()
 for x,y,h,r in [(0,0,.75,.38),(-1.1,.4,.45,.3),(1.0,-.7,.5,.32),(.2,-1.1,.35,.3)]:
  cyl(x,y,h/2,r,h,bark,14,.92);cyl(x,y,h,r*.9,.02,cut,14);place("stump",x,y,r+.02)
 box(.05,0,.98,.06,.06,.75,oak,0);box(.05,.0,.8,.3,.05,.2,steel)
def bush_one():axis();bush(0,0,.3,.8,5)
PARTS={'house':(house,(0,0)),'woodshed':(woodshed,((SX0+SX1)/2,(SY0+SY1)/2)),'awning':(awning,(-7.85,-3.8)),'lean-to':(leanto,((LX0+LX1)/2,(LY0+LY1)/2)),
 'crate':(crate_one,(0,0)),'crate-stack':(crate_stack,(0,0)),'barrel':(barrel_one,(0,0)),'sack':(sack_one,(0,0)),'weapon-rack':(weapon_rack,(0,0)),
 'shield':(shield,(0,0)),'workbench':(workbench,(0,0)),'flower-pot':(flower_pot,(0,0)),'training-dummy':(training_dummy,(0,0)),
 'chopping-stumps':(chopping_stumps,(0,0)),'bush':(bush_one,(0,0))}
if __name__=='__main__':
 PART=sys.argv[1] if len(sys.argv)>1 else 'house'
 assert PART in PARTS,'parts: '+' '.join(PARTS)
 fn,(ox,oy)=PARTS[PART];fn()
 emit('Hero-house' if PART=='house' else 'hero-'+PART,'Hero house (บ้านของเรา)' if PART=='house' else 'Hero house prop · '+PART,ox,oy)
