"""War · 3D models for the military system (batch 10, 16 Dec 2026). No 2D pictures exist for these yet, so they are
designed in the same painted-wood / iron / cloth language as the street and trade pieces.
  python3 <repo>/tools/buildings/war.py <part>   → war-<part>.glb · .site.json  (run in the skill's work folder)
  node <repo>/tools/buildings/check-props.cjs war
Frame: Z up, camera sees the −y (lower left) and +x (lower right) sides."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from street import *
import street as st
import market as mk
import kit
from garden import sphere
from trade import two,finial
steel='a8b0b8 9aa2aa b8c0c8'.split();straw='d8b860 caa850 e4c470'.split()
red_='8a2a2a';blue_='2f4f8a';canvas='d8ccb0 cec2a4 e2d8c0'.split()
def sword(x,y,z,L=.95,up=True):
 """upright sword with its point at (x,y,z) (or hilt-down when up=False)"""
 s=1 if up else -1
 face(steel[0],(x-.03,y,z+s*.12),(x+.03,y,z+s*.12),(x,y,z));face(steel[0],(x+.03,y,z+s*.12),(x-.03,y,z+s*.12),(x,y,z))
 box(x,y,z+s*(L*.42),.06,.015,L*.6,steel[1]);box(x,y,z+s*L*.73,.24,.05,.04,brass);box(x,y,z+s*L*.84,.04,.04,.2,'4a2a1a');gem(x,y,z+s*L*.95,.035,brass)
def spear(x,y,z,L=2.0,lean=0.0):
 beam((x,y,z),(x+lean,y,z+L),.022,oak,6);face(steel[1],(x+lean-.04,y,z+L),(x+lean+.04,y,z+L),(x+lean*1.06,y,z+L+.22));face(steel[1],(x+lean+.04,y,z+L),(x+lean-.04,y,z+L),(x+lean*1.06,y,z+L+.22))
def shield(x,y,z,r,c,boss=brass,face_y=-1):
 n=16
 for i in range(n):
  a,b=i*tau/n,(i+1)*tau/n
  two(c,(x+r*cos(a),y,z+r*sin(a)),(x+r*cos(b),y,z+r*sin(b)),(x,y+face_y*.04,z))
 for i in range(n):
  a,b=i*tau/n,(i+1)*tau/n;two(iron,(x+r*cos(a),y,z+r*sin(a)),(x+r*cos(b),y,z+r*sin(b)),(x+(r-.04)*cos(b),y+face_y*.005,z+(r-.04)*sin(b)),(x+(r-.04)*cos(a),y+face_y*.005,z+(r-.04)*sin(a)))
 gem(x,y+face_y*.05,z,r*.18,boss)
def weapon_rack():
 """weapon rack: a timber A-frame holding swords and spears, two round shields hung on the front, a helmet on a peg"""
 axis();W=2.0;H=1.6
 for k in [-1,1]:
  box(k*W/2,0,H/2,.12,.12,H,oak);box(k*W/2,0,.06,.16,.7,.12,wood)
  for q in [-1,1]:beam((k*W/2,q*.32,.06),(k*W/2,0,.6),.04,wood)
 for z in [.35,1.25]:box(0,0,z,W,.1,.08,oak)
 box(0,0,H-.03,W+.2,.14,.08,wood)
 for i in range(5):sword(-.7+i*.35,.06,.42,.95,True)
 for i in range(4):spear(-.8+i*.5,-.08,.36,1.9,.02*(i-1.5))
 shield(-.5,-.16,.85,.28,red_);shield(.5,-.16,.85,.28,blue_)
 sphere(.85,.12,H+.12,.14,steel[0],.9,10,5);box(.85,.12,H,.32,.32,.04,steel[1])
 place("rack",0,0,W+.2,.8)
def training_dummy():
 """straw training dummy: post with a crossbar, straw body bound with rope, sack head, a wooden shield on one arm"""
 axis()
 box(0,0,.05,.8,.12,.1,wood);box(0,0,.05,.12,.8,.1,wood);box(0,0,.85,.12,.12,1.7,oak)
 box(0,0,1.3,1.1,.1,.1,oak)
 for i in range(6):cyl(0,0,.7+i*.14,.22+.02*sin(i),.15,pick(straw),12)
 for z in [.78,1.05,1.32]:cyl(0,0,z,.24,.03,rope,12)
 sphere(0,0,1.72,.17,'c8b080',1.1,10,6);cyl(0,0,1.56,.12,.06,rope,10)
 for k in [-1,1]:
  for i in range(6):beam((k*.55,0,1.3),(k*.68,rr(-.06,.06),1.3+rr(-.12,.06)),.012,pick(straw),3)
 shield(-.4,-.14,1.15,.22,'8a5a2a',iron)
 for i in range(10):a=rr(0,tau);gem(.4*cos(a),.4*sin(a),.03,.03,pick(straw))
 place("dummy",0,0,.4)
def archery_target():
 """archery butt: a round straw target with painted rings on a tripod, arrows stuck in it, a quiver at its foot"""
 axis();z=1.1;r=.55
 cols=['f0e6cc','b8322a','f0e6cc','2f4f8a','f0c030']
 for i,c in enumerate(cols):
  rr_=r*(1-i/len(cols))
  n=20
  for j in range(n):
   a,b=j*tau/n,(j+1)*tau/n;two(c,(rr_*cos(a)*.98,-.12-i*.004,z+rr_*sin(a)),(rr_*cos(b)*.98,-.12-i*.004,z+rr_*sin(b)),(0,-.12-i*.004,z))
 for j in range(20):
  a,b=j*tau/20,(j+1)*tau/20
  for t in range(3):face(pick(straw),(r*cos(a),-.12+t*.08,z+r*sin(a)),(r*cos(b),-.12+t*.08,z+r*sin(b)),(r*cos(b),-.04+t*.08,z+r*sin(b)),(r*cos(a),-.04+t*.08,z+r*sin(a)))
 for k in [-1,1]:beam((k*.45,.05,0),(k*.15,.0,z+.3),.04,wood)
 beam((0,.6,0),(0,.05,z+.2),.04,wood)
 for x,zz,a in [(.1,z+.12,0),(-.18,z-.05,.2),(.25,z-.2,-.1)]:
  beam((x,-.14,zz),(x+.05*a,-.75,zz+.08),.01,oak,4);face('f0f0f0',(x+.05*a,-.7,zz+.07),(x+.05*a,-.78,zz+.07),(x+.05*a,-.75,zz+.14))
 cyl(.55,-.3,.3,.09,.6,'7a4a2a',10)
 for i in range(5):beam((.55+rr(-.04,.04),-.3+rr(-.04,.04),.55),(.55+rr(-.06,.06),-.3+rr(-.06,.06),.85),.008,oak,3)
 place("target",0,0,1.2,.5)
def army_tent():
 """army tent: a ridge tent of tan canvas on poles with guy ropes, a realm banner on a pole, a bedroll and a shield at the door"""
 axis();L,W,H=3.0,2.4,2.0
 for y in [-L/2,L/2]:box(0,y,H/2,.1,.1,H,wood)
 beam((0,-L/2-.1,H),(0,L/2+.1,H),.04,wood)
 for k in [-1,1]:
  n=6
  for j in range(n):
   y0,y1=-L/2+L*j/n,-L/2+L*(j+1)/n;c=pick(canvas)
   two(c,(k*W/2,y0,.3),(k*W/2,y1,.3),(0,y1,H),(0,y0,H))
   two(c,(k*W/2,y0,0),(k*W/2,y1,0),(k*W/2,y1,.3),(k*W/2,y0,.3))
 two(canvas[0],(-W/2,L/2,0),(W/2,L/2,0),(W/2,L/2,.3),(0,L/2,H),(-W/2,L/2,.3))
 two(canvas[1],(-W/2,-L/2,0),(-.25,-L/2,0),(0,-L/2,H),(-W/2,-L/2,.3));two(canvas[1],(.25,-L/2,0),(W/2,-L/2,0),(W/2,-L/2,.3),(0,-L/2,H))
 two('3a3424',(-.25,-L/2+.02,0),(.25,-L/2+.02,0),(0,-L/2+.02,H*.95))
 for k in [-1,1]:
  for y in [-L/2+.3,0,L/2-.3]:beam((k*W/2,y,.3),(k*(W/2+.6),y,0),.006,rope,3);box(k*(W/2+.6),y,.08,.04,.04,.18,wood)
 box(W/2+.4,-L/2-.2,1.3,.06,.06,2.6,wood);st.banner_cloth(W/2+.4,-L/2-.25,2.0,.45,1.0,red_);finial(W/2+.4,-L/2-.2,2.6)
 shield(-.6,-L/2-.15,.35,.28,blue_)
 place("tent",0,0,W,L)
def catapult():
 """siege catapult (mangonel): a timber base on four solid wheels, A-frame uprights with a crossbar, throwing arm and a stone in its cup"""
 axis();L,W=2.6,1.4
 for k in [-1,1]:box(0,k*W/2,.45,L,.18,.2,oak)
 for x in [-L/2+.2,0,L/2-.2]:box(x,0,.45,.18,W+.1,.16,wood)
 for x in [-L/2+.4,L/2-.4]:
  for k in [-1,1]:
   n=14
   for i in range(n):
    a,b=i*tau/n,(i+1)*tau/n;r=.35;y=k*(W/2+.15)
    two(oak,(x+r*cos(a),y,.35+r*sin(a)),(x+r*cos(b),y,.35+r*sin(b)),(x,y,.35))
    face(iron,(x+r*cos(a),y-.06,.35+r*sin(a)),(x+r*cos(b),y-.06,.35+r*sin(b)),(x+r*cos(b),y+.06,.35+r*sin(b)),(x+r*cos(a),y+.06,.35+r*sin(a)))
 for k in [-1,1]:
  beam((-.4,k*W/2,.55),(.15,k*W/2,1.6),.08,oak);beam((.7,k*W/2,.55),(.15,k*W/2,1.6),.08,oak)
 box(.15,0,1.62,.2,W+.2,.2,wood)
 beam((.3,0,.6),(-1.2,0,1.75),.08,oak)
 cyl(-1.22,0,1.68,.24,.12,wood,12,1.3);sphere(-1.22,0,1.83,.2,None,.9,10,5,'8c949b 98a0a6 838b93'.split())
 for k in [-1,1]:cyl(.3,k*.25,.6,.12,.3,rope,10)
 for i in range(3):sphere(1.4+i*.3,-.6,.18,.18,None,.9,8,4,'8c949b 98a0a6 838b93'.split())
 place("siege",0,0,L,W+.5)
def barricade():
 """cheval de frise: a log with crossed sharpened stakes through it, iron bands, one 3 m piece"""
 axis();L=3.0
 st.hlog(0,0,.55,.14,L,bark,cut,'x')
 for i in range(6):
  x=-L/2+.25+i*(L-.5)/5
  for s_ in [1,-1]:
   y0,z0,y1,z1=-.75*s_,0.0,.75*s_,1.1
   beam((x,y0,z0),(x,y1,z1),.04,'6b4a2c',6)
   tip=(x,y1+.08*s_*.75/.55*.55,z1+.08)
   face(cut,(x-.04,y1,z1),(x+.04,y1,z1),tip);face(cut,(x+.04,y1,z1),(x-.04,y1,z1),tip)
 place("barricade",0,0,L,1.2)
def war_banner():
 """war banner: tall pole on a stone foot with a crossbar and a long red banner with a gold sun-wheel, pennants below"""
 axis();H=4.0
 st.ashlar(0,0,.6,.6,0,.45);box(0,0,.45+H/2,.12,.12,H,oak);finial(0,0,.45+H)
 box(0,0,.45+H-.3,1.1,.08,.08,wood)
 c=red_;top=.45+H-.35;bot=top-2.2
 for k in [-1,1]:two(c,(0,-.05,top),(k*.5,-.05,top),(k*.5,-.05,bot+.25),(0,-.05,bot))
 for i in range(12):
  a,b=i*tau/12,(i+1)*tau/12;r=.24;cz=top-.7
  two('e0b040',(r*cos(a),-.07,cz+r*sin(a)),(r*cos(b),-.07,cz+r*sin(b)),((r-.06)*cos(b),-.07,cz+(r-.06)*sin(b)),((r-.06)*cos(a),-.07,cz+(r-.06)*sin(a)))
  if i%2==0:two('e0b040',(0,-.07,cz),(.18*cos(a),-.07,cz+.18*sin(a)),(.18*cos(a+.2),-.07,cz+.18*sin(a+.2)))
 for i in range(5):two('e0b040',(-.5+i*.25,-.06,top-.02),(-.38+i*.25,-.06,top-.02),(-.44+i*.25,-.06,top-.18))
 place("pole",0,0,.35)
def brazier():
 """watch brazier: three iron legs, a wide iron bowl of glowing coals and a flame (emits light)"""
 axis();z=1.0
 for i in range(3):a=i*tau/3;beam((.35*cos(a),.35*sin(a),0),(.18*cos(a),.18*sin(a),z),.03,iron,5)
 cyl(0,0,.45,.2,.03,iron,10)
 cyl(0,0,z+.1,.36,.22,iron,16,1.25)
 for i in range(14):gem(rr(-.25,.25),rr(-.25,.25),z+.22,.06,pick(['ff9a30','e85a20','ffc040','5a2a1a']))
 for i in range(5):a=i*tau/5;face('ffb040',(.15*cos(a),.15*sin(a),z+.22),(.15*cos(a+1.2),.15*sin(a+1.2),z+.22),(0,0,z+.7+rr(0,.2)))
 lamps.append((0,0,z+.45))
 place("brazier",0,0,.4)
def ballista():
 """ballista: a giant crossbow on a turning post: bow arms, drawn string, a loaded bolt, a winch at the back"""
 axis();z=1.1
 for i in range(4):a=i*pi/2+pi/4;beam((0,0,.1),(.55*cos(a),.55*sin(a),0),.06,oak,4)
 box(0,0,.55,.18,.18,1.0,oak)
 box(.0,0,z,1.8,.25,.14,oak);box(.75,0,z+.1,.3,.3,.3,wood)
 for k in [-1,1]:
  beam((-.6,0,z+.05),(-.45,k*.7,z+.05),.05,wood,6);beam((-.45,k*.7,z+.05),(-.15,k*1.0,z+.05),.04,wood,6)
  beam((-.15,k*1.0,z+.05),(.55,0,z+.12),.008,rope,3)
 beam((-1.1,0,z+.12),(.55,0,z+.12),.025,oak,5);face(steel[1],(-1.1,-.05,z+.12),(-1.1,.05,z+.12),(-1.3,0,z+.12));face(steel[1],(-1.1,.05,z+.12),(-1.1,-.05,z+.12),(-1.3,0,z+.12))
 for k in [-1,1]:cyl(.85,k*.22,z+.1,.12,.06,iron,10)
 place("siege",0,0,1.2)
def spear_stack():
 """stacked spears: a teepee of spears tied at the top, a shield leaning on it"""
 axis();z=1.7
 for i in range(8):a=i*tau/8;p=(.5*cos(a),.5*sin(a),0);beam(p,(-.1*cos(a),-.1*sin(a),z+.3),.022,oak,5);face(steel[1],(-.13*cos(a)-.03,-.13*sin(a),z+.35),(-.13*cos(a)+.03,-.13*sin(a),z+.35),(-.15*cos(a),-.15*sin(a),z+.6))
 cyl(0,0,z,.1,.1,rope,8)
 shield(.0,-.55,.4,.3,red_)
 place("spears",0,0,.55)
def supply_crates():
 """army supply: crates stamped with a red mark, a barrel, a bundle of arrows and a sack"""
 axis();crate(-.4,0,0,.7);crate(.35,-.1,0,.6,1);crate(-.3,.05,.7,.5)
 for x,y in [(-.4,-.36),(.35,-.41)]:two(red_,(x-.12,y-.001,.3),(x+.12,y-.001,.3),(x,y-.001,.45))
 barrel(.4,.5,.9);axis();site['blocks'].pop()
 for i in range(9):beam((-.9+rr(-.04,.04),-.5+rr(-.04,.04),0),(-.9+rr(-.06,.06),-.5+rr(-.06,.06),.8),.008,oak,3)
 cyl(-.9,-.5,.4,.06,.05,rope,8);sack(-.95,.4,.28)
 place("crates",0,0,1.5,1.2)
PARTS={'weapon-rack':weapon_rack,'training-dummy':training_dummy,'archery-target':archery_target,'army-tent':army_tent,'catapult':catapult,
 'barricade':barricade,'banner':war_banner,'brazier':brazier,'ballista':ballista,'spear-stack':spear_stack,'supply-crates':supply_crates}
if __name__=='__main__':
 PART=sys.argv[1];assert PART in PARTS,'parts: '+' '.join(PARTS)
 R.seed(sum(map(ord,PART)));set_tiles(list(kit.HOTEL_RED),['c3592b','d06735','e17c41','813721']);PARTS[PART]();emit('war-'+PART,'War · '+PART)
