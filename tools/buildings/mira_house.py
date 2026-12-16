"""Teacher Mira's house (บ้านคุณครูมิรา) · 3D model from assets/village-town/buildings/house-02.webp, built with the
create-agrenor-building skill's parts (agrenor_parts.py = Hotel V5 builder + village helpers) and its AO bake.
Stone cottage, red clay tiles, a cross gable with the arched front door, two arched dormers, a book display window,
a flower-box window on the east gable, stone chimney.
Run in a work folder prepared by the skill (paint.png glow.png relief.png ao.so):
  python3 <repo>/tools/buildings/mira_house.py [part]  → Mira-house.glb (or mira-<part>.glb) · <name>.site.json
Parts: house (body only) and her yard props, each a separate decoration asset (see PARTS)."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from agrenor_parts import *
R.seed(41)
HX,HY,H,S=6.6,5.0,3.4,1.25         # main block: along x, along y, wall height, roof slope
GX0,GX1,GY=-3.3,-.5,-3.55          # cross gable (front, west end): x range and its front wall plane
paper='efe2c2';book=['7e2f24','2f4f6a','4f6b34','8a5a2a','5a3a6a'];chalk='2f3a33';ink='1e1a22'
def wallbox(x0,x1,y0,y1,h):box((x0+x1)/2,(y0+y1)/2,h/2,x1-x0,y1-y0,h,rock[3])
def corner(x,y,h):
 for i in range(int(h/.36)):
  k=i%2;box(x+(.06 if k else 0),y-(0 if k else .06),.18+i*.36,.4 if k else .26,.26 if k else .4,.34,pick(rock))
def house():
 axis();wallbox(-HX/2,HX/2,-HY/2,HY/2,H);place("wall",0,0,HX+.3,HY+.3)
 wallbox(GX0,GX1,GY,-HY/2+.1,H);place("wall",(GX0+GX1)/2,(GY-HY/2)/2,GX1-GX0+.3,-HY/2-GY+.3)
 # main roof: ridge along x, gables east/west
 axis(0,0,1)
 solid(*[[(-HY/2,j,H),(HY/2,j,H),(0,j,H+S*HY/2)] for j in [-HX/2+.12,-HX/2]],rock[3])
 solid(*[[(HY/2,j,H),(-HY/2,j,H),(0,j,H+S*HY/2)] for j in [HX/2-.12,HX/2]],rock[3])
 roof(HY+.8,HX+.7,H-S*.4,S,.36)
 # cross gable: ridge along y, gable faces −y
 gw=GX1-GX0;gx=(GX0+GX1)/2
 gd=(-HY/2-GY)+1.2;axis(gx,GY-.4+gd/2,0);roof(gw+.8,gd,H-S*.4,S,.34)
 axis(gx,GY,0)
 solid(*[[(-gw/2,q,H),(gw/2,q,H),(0,q,H+S*gw/2)] for q in [.12,0]],rock[3])
 stonewall(gw,H,[(-.98,.98,0,3.35)]);stonewall(gw*.9,H+S*gw/2-.5,[(-.55,.55,H+.2,H+1.4)],z0=H)
 for k in [-1,1]:corner(k*gw/2,0,H)
 door(0,0,False,-1.05)
 win(0,0,H+.75,.55,False,'front')
 box(0,-.1,H+.05,gw+.2,.22,.22,wood)
 for k in [-1,1]:box(k*gw/4,-.14,H+S*gw/4+.08,gw/2+.2,.22,.24,oak,-k*S)
 # front long wall east of the cross gable: book display window with shutters
 axis(0,-HY/2,0)
 fx0=GX1;fl=HX/2-fx0;fc=(fx0+HX/2)/2
 axis(fc,-HY/2,0)
 stonewall(fl,H,[(-.95,.95,.95,2.6),(-1.7,-1.25,1.35,2.1)])
 box(-1.48,-.08,1.75,.5,.06,.7,wood);box(-1.48,-.12,1.75,.4,.03,.6,chalk)
 for k in [-1,1]:box(-1.48+k*.18,-.1,2.2,.03,.03,.25,iron,k*.8)
 corner(fl/2,0,H)
 win(-.0,0,1.75,1.2,True,'gallery')
 box(0,-.5,.95,1.6,.75,.1,oak)                 # display sill with books, ink and quill
 for i in range(5):box(-.55+i*.16,-.5,1.12,.13,.22,.25+.05*(i%2),pick(book))
 for i in range(3):box(.25,-.48,1.03+i*.06,.3,.24,.05,pick(book))
 cyl(.5,-.52,1.08,.07,.12,ink,8);box(.53,-.52,1.27,.02,.02,.35,paper,.4)
 box(0,-.1,H-.08,fl+.2,.24,.2,wood);box(0,-.1,.7,fl+.2,.24,.18,wood)
 for x in [-fl/2+.1,fl/2-.1]:box(x,-.09,H/2+.35,.22,.24,H-.7,wood)
 for j in range(10):flowers(fl/2-.25+.12*sin(j*1.3),-.24,.6+j*.28,.5)
 # dormers (arched) on the front slope
 for dx in [.75,2.35]:
  axis(dx,-1.45,0);dormer(0,0,H+.15,'front');axis(dx,-1.5,0);roof(2.4,2.1,H+.15+1.32-.95*.4,.95,.3)
 # east gable (+x): flower-box window, half-timber, upper window
 axis(HX/2,0,1)
 stonewall(HY,H,[(-.85,.85,1.1,2.55)]);corner(-HY/2,0,H);corner(HY/2,0,H)
 win(0,0,1.85,.8,True,'gallery');box(0,-.38,1.3,1.2,.3,.25,wood);flowers(0,-.46,1.5,1.05)
 box(0,-.1,H+.05,HY+.2,.22,.22,wood)
 for x in [-1.2,1.2]:box(x,-.1,H+.75,.2,.2,1.4,wood)
 box(0,-.1,H+1.5,2.6,.2,.2,wood)
 for k in [-1,1]:box(k*HY/4,-.14,H+S*HY/4+.08,HY/2+.2,.22,.24,oak,-k*S)
 win(0,0,H+.9,.5,False,'front')
 for j in range(12):flowers(-HY/2+.3+.12*sin(j),-.25,.5+j*.3,.55)
 # back and west: plain stone with corner timbers
 axis(0,HY/2,2);stonewall(HX,H,[(-.5,.5,1.2,2.3)]);win(0,0,1.75,.7,True,'gallery')
 axis(-HX/2,0,3);stonewall(HY,H,[])
 # stone chimney, east of the ridge, behind
 axis();cx,cy,top=2.25,1.1,H+S*HY/2+1.0
 for i in range(int((top-H+.4)/.32)):
  for j in [-1,1]:
   k=.22*j if not i%2 else 0
   box(cx+k,cy+(.22*j if i%2 else 0),top-.16-i*.32,.44 if not i%2 else .92,.92 if not i%2 else .44,.305,pick(rock))
 box(cx,cy,top+.1,1.12,1.12,.18,oak);box(cx,cy,top+.3,.7,.7,.25,rock[2]);cyl(cx,cy,top+.48,.16,.12,dark)
 for j in range(14):flowers(cx-.55+.1*sin(j),cy-.5,H+.4+j*.2,.45)
def sign_post():
 axis()
 box(0,0,1.45,.2,.2,2.9,wood);box(0,0,.1,.45,.45,.2,rock[2]);box(-.5,0,2.75,1.3,.16,.16,wood);box(-.2,0,2.5,.12,.12,.55,wood,-1.0)
 for k in [-1,1]:box(-.5+k*.32,0,2.55,.03,.03,.28,iron)
 box(-.5,0,1.95,.72,.05,.95,banner);box(-.5,-.03,1.42,.72,.04,.12,gold)
 box(-.5,-.04,2.05,.42,.02,.3,paper);box(-.5,-.05,2.05,.02,.02,.3,'8a6a3c');box(-.5,-.04,2.42,.76,.05,.05,gold)
 for i in range(3):box(-.5+(i-1)*.18,-.04,1.68,.06,.02,.08,'6e9a3e')
 place("post",0,0,.3,.3)
def planter():
 axis();box(0,0,.3,.9,.6,.6,oak)
 for z in [.05,.55]:box(0,-.31,z,.94,.04,.08,wood)
 box(0,-.32,.3,.85,.03,.07,wood,.62);box(0,-.32,.3,.85,.03,.07,wood,-.62)
 for j in range(4):flowers(0,0,.65+j*.13,.85-j*.12)
 place("planter",0,0,.9,.6)
def garden_bench():
 axis();box(0,0,.47,1.6,.45,.08,oak);box(0,.2,.85,1.6,.06,.5,oak,0,0)
 for x in [-.7,.7]:
  box(x,-.15,.23,.1,.1,.46,wood);box(x,.18,.5,.1,.1,1.0,wood);box(x,0,.62,.1,.5,.06,wood)
 for z in [.72,.95]:box(0,.22,z,1.6,.05,.1,oak)
 place("bench",0,0,1.65,.55)
def fence():
 axis()
 for x in [-1.1,0,1.1]:box(x,0,.5,.14,.14,1.0,wood);gem(x,0,1.04,.08,wood)
 for z in [.35,.75]:box(0,0,z,2.3,.06,.12,oak)
 box(-.55,-.05,.55,1.05,.04,.08,oak,.5);box(.55,-.05,.55,1.05,.04,.08,oak,-.5)
 place("fence",0,0,2.4,.2)
def scroll_barrel():
 axis();barrel(0,0,.95)
 for i in range(5):
  a=i*1.3;r=.15;x,y=r*cos(a),r*sin(a);h=.5+.12*(i%3)
  cyl(x,y,.95+h/2-.1,.07,h,paper,8);cyl(x,y,.95+h-.08,.08,.03,'c9a060',8)
def book_stack():
 axis();z=0
 for i in range(7):
  h=rr(.07,.11);w,d=rr(.32,.42),rr(.24,.3);box(rr(-.04,.04),rr(-.03,.03),z+h/2,w,d,h,pick(book));box(0,-d/2-.005,z+h/2,w-.04,.01,h*.7,paper);z+=h
 place("books",0,0,.25)
def flower_bush():axis();bush(0,0,.3,.9,6)
def lupins():
 axis()
 for i in range(6):
  a=i*1.1;x,y=.25*cos(a),.25*sin(a);h=rr(.7,1.1)
  box(x,y,h/2,.03,.03,h,'4f7a26')
  for j in range(6):gem(x,y,h*.55+j*h*.08,.06-.006*j,pick(['5a5aa8','7a6ac0','4a4a98']))
 bush(0,0,.15,.5,3)
PARTS={'house':(house,(0,0)),'sign-post':(sign_post,(0,0)),'planter':(planter,(0,0)),'garden-bench':(garden_bench,(0,0)),'fence':(fence,(0,0)),
 'scroll-barrel':(scroll_barrel,(0,0)),'book-stack':(book_stack,(0,0)),'flower-bush':(flower_bush,(0,0)),'lupins':(lupins,(0,0))}
if __name__=='__main__':
 PART=sys.argv[1] if len(sys.argv)>1 else 'house'
 assert PART in PARTS,'parts: '+' '.join(PARTS)
 fn,(ox,oy)=PARTS[PART];fn()
 emit('Mira-house' if PART=='house' else 'mira-'+PART,"Teacher Mira's house (บ้านคุณครูมิรา)" if PART=='house' else 'Mira house prop · '+PART,ox,oy)
