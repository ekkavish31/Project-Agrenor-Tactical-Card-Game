"""Street and yard props · 3D models from the 2D decor pictures in assets/village-town/decor/ (batch 1, 16 Dec 2026).
Common goods that every realm may borrow (ART-DIRECTION-SETTLEMENTS-TH §1.5): well, notice board, signpost, woodpile,
hand cart, hay bales, rain barrel, wheelbarrow. Built with the create-agrenor-building parts (agrenor_parts.py) on the
shared atlas, one asset per prop, each with its own blocker. Where each prop may go is in data/asset-catalog-3d.json.
Run in a work folder prepared by the skill (paint.png glow.png relief.png ao.so):
  python3 <repo>/tools/buildings/street.py <part>      → street-<part>.glb · .site.json · .data · .meta
  node <repo>/tools/buildings/check-props.cjs street
Frame: Z up, the map camera sees the −y side (lower left) and the +x side (lower right)."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from agrenor_parts import *
R.seed(57)
RIDGE0=list(RIDGE)
planks=[oak,'965027','ae6532']
moss='4d6a2a 5d7a30 3f5a24 6b8434'.split()
paper='f1e3c0 e9d6ad f4e8cc e2cfa2'.split()
water='2a4650'
rope='b08a52'
turnip='efe6dc';turnip_top='9a4a8a'
# ---------------------------------------------------------------- helpers
def _frame(d):
 """two unit vectors at right angles to direction d (so u × v = d)"""
 n=sqrt(sum(c*c for c in d));d=[c/n for c in d]
 a=[0,0,1] if abs(d[2])<.9 else [1,0,0]
 u=[a[1]*d[2]-a[2]*d[1],a[2]*d[0]-a[0]*d[2],a[0]*d[1]-a[1]*d[0]];m=sqrt(sum(c*c for c in u));u=[c/m for c in u]
 v=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]]
 return u,v
def beam(p0,p1,r,c,n=4,r1=None):
 """prism (n=4: square beam, more: round rod) from p0 to p1, in the current axis frame"""
 u,v=_frame([b-a for a,b in zip(p0,p1)]);r1=r if r1 is None else r1
 ring=lambda p,rr_:[tuple(p[k]+rr_*(cos(i*tau/n+pi/n)*u[k]+sin(i*tau/n+pi/n)*v[k]) for k in range(3)) for i in range(n)]
 solid(ring(p0,r),ring(p1,r1),c)
def hlog(x,y,z,r,L,c=bark,end=cut,ax='y',n=12):
 """round log lying along x or y, with sawn end rings on both ends"""
 if ax=='y':
  ring=lambda q,s:[(x+s*cos(i*tau/n),q,z+s*sin(i*tau/n)) for i in range(n)]
  solid(ring(y+L/2,r),ring(y-L/2,r),c)
  for q,o in [(y-L/2-.012,1),(y+L/2+.012,-1)]:
   face(end,*ring(q,r*.88)[::o]);face('a8794a',*ring(q-.004*o,r*.45)[::o])
 else:
  ring=lambda q,s:[(q,y+s*cos(i*tau/n),z+s*sin(i*tau/n)) for i in range(n)]
  solid(ring(x-L/2,r),ring(x+L/2,r),c)
  for q,o in [(x-L/2-.012,-1),(x+L/2+.012,1)]:
   face(end,*ring(q,r*.88)[::o]);face('a8794a',*ring(q+.004*o,r*.45)[::o])
def spoked_wheel(x,y,z,r,t=.11,spokes=10,ax='y'):
 """wheel standing in the x–z plane (axle along y) or the y–z plane (axle along x): felloes, spokes, hub, iron tyre"""
 def P(a,rad,o):
  return (x+rad*cos(a),y+o,z+rad*sin(a)) if ax=='y' else (x+o,y+rad*cos(a),z+rad*sin(a))
 n=16
 for i in range(n):
  a,b=i*tau/n,(i+1)*tau/n
  for o in [-t/2,t/2]:pass
  solid([P(a,r*.82,-t/2),P(b,r*.82,-t/2),P(b,r*.82,t/2),P(a,r*.82,t/2)],[P(a,r*.97,-t/2),P(b,r*.97,-t/2),P(b,r*.97,t/2),P(a,r*.97,t/2)],pick(planks))
  solid([P(a,r*.97,-t/2-.01),P(b,r*.97,-t/2-.01),P(b,r*.97,t/2+.01),P(a,r*.97,t/2+.01)],[P(a,r,-t/2-.01),P(b,r,-t/2-.01),P(b,r,t/2+.01),P(a,r,t/2+.01)],iron)
 for i in range(spokes):
  a=i*tau/spokes+.1;beam(P(a,r*.16,0),P(a,r*.84,0),.028,oak)
 if ax=='y':
  hlog(x,y,z,r*.2,t*1.9,wood,dark,'y',10)
  for o in [-1,1]:gem(x,y+o*(t+.03),z,.05,iron)
 else:
  hlog(x,y,z,r*.2,t*1.9,wood,dark,'x',10)
  for o in [-1,1]:gem(x+o*(t+.03),y,z,.05,iron)
def stone_ring(r,h,courses=3,gap=.012):
 """round well-head of single dressed stones, courses offset, with a coping ring"""
 ch=h/courses
 for j in range(courses):
  n=max(8,int(tau*r/.42));off=(j%2)*.5
  for i in range(n):
   a0=(i+off)*tau/n+gap;a1=(i+1+off)*tau/n-gap;z0=j*ch+.008;z1=(j+1)*ch-.008
   out=r+rr(-.015,.02);inn=r-.24
   P=lambda a,rad,z:(rad*cos(a),rad*sin(a),z)
   solid([P(a0,out,z0),P(a1,out,z0),P(a1,inn,z0),P(a0,inn,z0)][::-1],[P(a0,out,z1),P(a1,out,z1),P(a1,inn,z1),P(a0,inn,z1)][::-1],pick(rock[1:]))
 n=max(8,int(tau*r/.6))
 for i in range(n):
  a0=i*tau/n+gap;a1=(i+1)*tau/n-gap;P=lambda a,rad,z:(rad*cos(a),rad*sin(a),z)
  solid([P(a0,r+.06,h),P(a1,r+.06,h),P(a1,r-.28,h),P(a0,r-.28,h)][::-1],[P(a0,r+.05,h+.13),P(a1,r+.05,h+.13),P(a1,r-.27,h+.13),P(a0,r-.27,h+.13)][::-1],rock[3])
def sack_lying(x,y,z,r=.2,L=.55,a=0):
 """grain sack lying on its side along direction a (radians), bulging in the middle, tied end"""
 dx,dy=cos(a)*L/2,sin(a)*L/2
 beam((x-dx,y-dy,z+r*.8),(x,y,z+r*.85),r*.8,sackc,10,r);beam((x,y,z+r*.85),(x+dx,y+dy,z+r*.8),r,sackc,10,r*.75)
 beam((x+dx,y+dy,z+r*.8),(x+dx*1.25,y+dy*1.25,z+r*.85),r*.3,sackc,8,r*.5);beam((x+dx*1.05,y+dy*1.05,z+r*.8),(x+dx*1.12,y+dy*1.12,z+r*.8),r*.36,'8a6a3c',8)
def lift(n0,l0,dz):
 """raise everything built since the marks by dz (for helpers that always start on the ground)"""
 V[n0:]=[(x,y,z+dz) for x,y,z in V[n0:]];lamps[l0:]=[(x,y,z+dz) for x,y,z in lamps[l0:]]
def rock_lump(x,y,z,r,h):
 """rounded field stone: a squat tapered cylinder with a domed top"""
 c=pick(rock);cyl(x,y,z+h*.35,r,h*.7,c,12,.85);cyl(x,y,z+h*.8,r*.85,h*.3,c,12,.55)
def moss_tuft(x,y,z,w):
 for i in range(int(10*w)+3):
  a=rr(0,tau);d=rr(0,w*.5);gem(x+d*cos(a),y+d*sin(a),z+rr(0,.04),rr(.04,.08),pick(moss))
def bucket(x,y,z,r=.17,h=.3):
 for i in range(10):
  a=i*tau/10+.01;b=(i+1)*tau/10-.01
  P=lambda t,rad,zz:(x+rad*cos(t),y+rad*sin(t),zz)
  face(pick(planks),P(a,r*.85,z),P(b,r*.85,z),P(b,r,z+h),P(a,r,z+h))
 cyl(x,y,z+.02,r*.84,.04,wood,10)
 for zz in [z+.07,z+h-.05]:cyl(x,y,zz,r*(.88 if zz<z+.1 else .99)+.012,.035,iron,12)
 for k in [-1,1]:beam((x+k*r,y,z+h-.02),(x+k*r*.4,y,z+h+.18),.012,iron)
 beam((x-r*.4,y,z+h+.18),(x+r*.4,y,z+h+.18),.012,iron)
def lantern_bracket(x,y,z,out=.45):
 """iron bracket sticking out along −y from a post face, with a lit lantern"""
 beam((x,y,z+.3),(x,y-out,z+.3),.025,iron);beam((x,y,z-.05),(x,y-out*.7,z+.28),.02,iron)
 lamp(x,y-out+.02,z-.15)
# ---------------------------------------------------------------- props
SHINGLE='7a4a2e 8a5636 6e4029 93603c 7f4d30 865233'.split()
def well():
 """village well (decor/well.webp): round stone head, two posts, windlass with crank, rope and bucket, shingle roof"""
 axis();place("well",0,0,1.08)
 stone_ring(.92,.78)
 cyl(0,0,.55,.68,.02,water,20)
 for a in [.7,2.2,3.9,5.3]:moss_tuft(.98*cos(a),.98*sin(a),.06,.5)
 for i in range(5):a=rr(0,tau);box(1.05*cos(a),1.05*sin(a),.05,rr(.18,.3),rr(.14,.22),.1,pick(rock))
 PH=2.6
 for k in [-1,1]:
  x=k*.98;box(x,0,.42,.32,.32,.84,pick(rock));box(x,0,.86,.38,.38,.08,rock[3])
  box(x,0,.9+(PH-.9)/2,.2,.2,PH-.9,wood);box(x,0,PH,.24,.6,.14,oak)
  beam((x,-.26,PH-.04),(x,0,PH-.5),.05,wood);beam((x,.26,PH-.04),(x,0,PH-.5),.05,wood)
 hlog(0,0,1.62,.13,1.7,oak,'a26136','x',12)
 for i in range(9):cyl(-.55+i*.13,0,1.62,.15,.07,rope,12) if False else None
 for i in range(8):hlog(-.5+i*.135,0,1.62,.155,.11,rope,'c9a066','x',12) if False else None
 # rope wound on the drum (rings along x)
 for i in range(8):
  xx=-.48+i*.13;n=12
  ring=lambda q,s:[(q,s*cos(j*tau/n),1.62+s*sin(j*tau/n)) for j in range(n)]
  solid(ring(xx-.055,.16),ring(xx+.055,.16),rope)
 # crank on the +x side (the side the camera sees)
 beam((1.1,0,1.62),(1.32,0,1.62),.035,iron);beam((1.32,0,1.62),(1.32,0,1.3),.03,iron);beam((1.32,0,1.3),(1.5,0,1.3),.04,wood,8)
 beam((0,0,1.46),(0,0,1.0),.012,rope,6);bucket(0,0,.7)
 box(.55,-.62,.84,.06,.06,.02,iron)
 # roof: ridge along x, slopes to −y/+y
 keep=list(red);set_tiles(SHINGLE,['6a3e26','7a4a2e','5e3620','4a2a18'])
 axis(0,0,1);roof(1.45,2.3,PH+.05,.95,.3)
 set_tiles(keep,RIDGE0)
 for j in [-1,1]:solid(*[[(-.7,q,PH+.1),(.7,q,PH+.1),(0,q,PH+.1+.95*.7)] for q in ([j*1.03,j*1.08] if j>0 else [j*1.08,j*1.03])],planks[1])
 axis()
def notice_board():
 """village notice board (decor/v1-notice-board.webp): two posts on stone feet, framed plank board with pinned notices, tile hood, lantern"""
 axis();place("board",0,0,2.3,.55)
 W,ZB,ZT=1.9,.75,2.15
 for k in [-1,1]:
  x=k*(W/2+.08);box(x,0,.2,.34,.34,.4,pick(rock));box(x,0,.42,.38,.38,.06,rock[3])
  box(x,0,.45+(ZT+.35-.45)/2,.17,.17,ZT+.35-.45,wood)
  beam((x,0,.95),(x,-.42,.45),.045,wood)
 for i in range(9):box(-W/2+(i+.5)*W/9,.0,(ZB+ZT)/2,W/9-.012,.06,ZT-ZB,pick(planks))
 for z in [ZB-.05,ZT+.05]:box(0,-.03,z,W+.12,.12,.11,oak)
 for x in [-W/2,W/2]:box(x,-.03,(ZB+ZT)/2,.1,.12,ZT-ZB+.2,oak)
 for x,z,w,h,t in [(-.55,1.75,.5,.55,.12),(.05,1.8,.42,.4,-.08),(.55,1.6,.5,.7,.05),(-.5,1.08,.45,.42,-.1),(.0,1.2,.38,.5,.15),(.5,.98,.36,.3,0)]:
  box(x,-.05,z,w,.012,h,pick(paper),0,0)
  gem(x,-.065,z+h/2-.06,.025,'b23a2a' if t>0 else brass)
  for j in range(3):box(x-.04,-.058,z+h/2-.16-j*.09,w*.6,.004,.018,'7a6a52')
 box(0,0,ZT+.38,W+.6,.3,.08,wood)
 axis(0,0,0);roof(.7,W+.7,ZT+.35,.55,.28) if False else None
 axis(0,0,1);roof(.62,W+.75,ZT+.38,.6,.28);axis()
 lantern_bracket(W/2+.08,-.12,ZT-.1,.4)
def signpost():
 """crossroads signpost (decor/signpost.webp): post on a mossy rock, three arrow boards, pyramid cap"""
 axis();place("post",0,0,.42)
 rock_lump(0,0,0,.5,.42)
 for i in range(6):a=i*tau/6+rr(-.2,.2);d=rr(.38,.5);rock_lump(d*cos(a),d*sin(a),0,rr(.16,.24),rr(.18,.28))
 moss_tuft(.1,-.1,.4,.6);moss_tuft(-.3,.2,.3,.5)
 box(0,0,1.6,.24,.24,2.5,oak)
 for z in [.55,.68]:box(0,0,z,.28,.28,.05,iron)
 box(0,0,2.68,.22,.22,.06,oak)
 for i in range(4):a=i*pi/2;face(oak,(0,0,2.95),(.11*cos(a+pi/4)*1.41,.11*sin(a+pi/4)*1.41,2.71),(.11*cos(a+3*pi/4)*1.41,.11*sin(a+3*pi/4)*1.41,2.71))
 gem(0,0,2.96,.04,'c9a066')
 def arrow(z,dirn,L,h=.27,tilt=0):
  """board along local x from the post: dirn = quarter turns"""
  axis(0,0,dirn)
  c=pick(planks);box(.12+L/2-.12,-.16,z,L-.24,.07,h,c,0,0)
  solid(*[[(L-.12,y,z-h/2),(L+.1,y,z),(L-.12,y,z+h/2)] for y in [-.195,-.125]],c)
  box(-.06,-.16,z,.16,.08,h+.06,wood)
  for xx in [.15,L-.3]:gem(xx,-.205,z,.024,iron)
  for j in range(2):box(.3+L*.25,-.2,z-.05+j*.1,L*.45,.004,.025,'4a3426')
  axis()
 arrow(2.4,0,1.05,.3);arrow(2.0,1,1.0,.3);arrow(1.62,3,.85,.27)
def woodpile():
 """split-log stack (decor/woodpile.webp): logs on two rails, ends to the front, chopping block with an axe"""
 axis();place("woodpile",0,0,2.0,1.0);place("block",1.3,-.75,.3)
 for x in [-.7,.7]:box(x,0,.07,.14,1.1,.12,wood)
 rows=[(7,.0),(6,.135),(6,.0),(5,.135),(3,.27)]
 r=.135
 for j,(n,off) in enumerate(rows):
  for i in range(n):
   x=-(n-1)*r+i*2*r+off-.1+rr(-.015,.015);z=.13+r+j*r*1.72
   hlog(x,rr(-.04,.04),z,r*rr(.92,1.06),rr(.95,1.05),bark,pick([cut,'d9b070','c99a5c']),'y',9)
 # top log lying the other way
 # chopping block and axe
 hlog(1.3,-.75,.27,.27,.54,bark,cut,'y',14) if False else None
 cyl(1.3,-.75,.27,.27,.54,bark,16,.96);cyl(1.3,-.75,.545,.25,.02,cut,16)
 for i in range(5):a=i*tau/5;gem(1.3+.3*cos(a),-.75+.3*sin(a),.05,.06,bark)
 beam((1.3,-.75,.6),(1.05,-.95,1.35),.035,oak,6)
 box(1.3,-.75,.68,.06,.34,.2,'c9ccd2');box(1.3,-.75,.78,.07,.12,.08,iron)
 for i in range(3):box(.95+i*.2,-.95+i*.1,.06,.22,.08,.08,cut)
def cart():
 """two-wheel hand cart (decor/cart.webp): plank bed with side boards, iron straps, long shafts, load of sacks, barrel and crate"""
 axis();place("cart",0,0,1.75,1.6)
 L,Wd,Z=1.6,1.05,.62
 box(0,0,Z,L,Wd,.07,pick(planks))
 for i in range(5):box(-L/2+(i+.5)*L/5,0,Z+.04,L/5-.015,Wd-.04,.03,pick(planks))
 for j in [-1,1]:
  for z in [Z+.16,Z+.36]:box(0,j*Wd/2,z,L,.06,.17,pick(planks))
  for x in [-L/2+.05,0,L/2-.05]:box(x,j*(Wd/2+.02),Z+.24,.07,.07,.5,wood)
  for x in [-L/2+.05,L/2-.05]:box(x,j*(Wd/2+.05),Z+.25,.09,.02,.46,iron)
 for z in [Z+.16,Z+.36]:box(L/2,0,z,.06,Wd,.17,pick(planks))
 for j in [-1,1]:
  beam((-L/2+.2,j*.42,Z-.06),(-L/2-1.05,j*.32,Z-.2),.045,oak)
  box(-L/2-1.0,j*.32,Z-.2,.12,.08,.06,iron)
 box(.1,0,Z-.08,.12,Wd+.4,.1,dark)
 for j in [-1,1]:spoked_wheel(.1,j*(Wd/2+.17),.5,.5,.1,10)
 beam((-L/2-.3,0,Z-.06),(-L/2-.4,0,0),.04,wood)
 # load
 n0,l0=len(V),len(lamps);sack_lying(-.35,-.2,0,.22,.6,.3);sack_lying(-.45,.22,0,.21,.55,-.2);sack_lying(-.3,0,.32,.2,.5,1.4);lift(n0,l0,Z+.05)
 n0,l0=len(V),len(lamps);barrel(.4,.18,.7);axis();lift(n0,l0,Z+.05);site['blocks'].pop()
 crate(.45,-.25,Z+.05,.42)
STRAW='d9b35a e6c46c c9a14a f0d27a b8913c a88232 dcb860'.split()
def straw_face(cx,cy,cz,su,sv,n,plane):
 """short loose straws lying on a face: plane 'z' (top), 'x' (±x side) or 'y' (±y side); su, sv = half sizes"""
 for i in range(n):
  u,v=rr(-su,su),rr(-sv,sv);L=rr(.06,.16);c=pick(STRAW)
  if plane=='z':(box(cx+u,cy+v,cz+rr(0,.02),L,.014,.014,c,0,rr(-.5,.5)) if i%2 else box(cx+u,cy+v,cz+rr(0,.02),.014,L,.014,c,rr(-.5,.5),0))
  elif plane=='y':box(cx+u,cy,cz+v,L,.014,.014,c,rr(-.9,.9),0)
  else:box(cx,cy+u,cz+v,.014,L,.014,c,0,rr(-.9,.9))
def hay_bales():
 """two stacked square hay bales (decor/hay.webp) with twine, loose straw on every visible face and tufts on the edges"""
 axis();place("hay",0,0,1.55,1.1)
 def bale(x,y,z,w,d,h):
  box(x,y,z+h/2,w-.04,d-.04,h-.02,'b8913c')
  for k in range(3):box(x,y,z+h/2,w-.02+k*.012,d-.02+k*.012,h-.03+k*.012,pick(STRAW[:4]))
  straw_face(x,y,z+h,w/2,d/2,int(w*d*120),'z')
  for side in [-1,1]:
   straw_face(x,y+side*(d/2+.004),z+h/2,w/2,h/2,int(w*h*90),'y')
   straw_face(x+side*(w/2+.004),y,z+h/2,d/2,h/2,int(d*h*90),'x')
  for i in range(int((w+d)*14)):
   t=rr(0,1);e=i%4
   px,py=[(x-w/2+t*w,y-d/2),(x+w/2,y-d/2+t*d),(x-w/2+t*w,y+d/2),(x-w/2,y-d/2+t*d)][e]
   beam((px,py,z+h-.01),(px+rr(-.08,.08),py+rr(-.08,.08),z+h+rr(.03,.09)),.008,pick(STRAW),4)
  for f in [-.27,.27]:
   box(x+f*w,y,z+h+.016,.035,d+.02,.014,'7a5a30');box(x+f*w,y-d/2-.012,z+h/2,.035,.014,h+.02,'7a5a30');box(x+f*w,y+d/2+.012,z+h/2,.035,.014,h+.02,'7a5a30')
 bale(0,0,0,1.5,1.0,.6);bale(.05,.04,.6,1.4,.95,.56)
 for i in range(40):a=rr(0,tau);d=rr(.82,1.1);box(d*cos(a)*.95,d*sin(a)*.68,.01,rr(.08,.18),.014,.014,pick(STRAW),0,0)
def rain_barrel():
 """rain barrel (decor/v1-rain-barrel.webp): stone pier with a tiled cap and downpipe, iron-hooped barrel with lid and ladle"""
 axis();place("barrel",0,0,.48);place("pier",-.1,.62,.3,.3)
 for i in range(8):box(-.1,.62,.13+i*.27,.34 if i%2 else .3,.3 if i%2 else .34,.25,pick(rock))
 box(-.1,.62,2.25,.42,.42,.08,rock[3])
 axis(-.1,.62,0);roof(.5,.5,2.32,.8,.14);axis()
 beam((.05,.48,2.15),(.15,.15,1.65),.05,'5a5f66',8);beam((.15,.15,1.65),(.15,.1,1.45),.05,'5a5f66',8)
 for z in [1.9,1.6]:box(-.1,.45,z,.08,.06,.04,iron)
 barrel(0,0,1.35);axis();site['blocks'].pop()
 cyl(0,0,1.33,.34,.04,water,16)
 for i in range(7):box(-.15+i*.05,.0,1.38,.048,.36,.03,pick(planks)) if i<3 else None
 beam((.38,-.08,1.3),(.45,-.1,.6),.02,oak,6);cyl(.45,-.1,.57,.07,.06,oak,8)
def wheelbarrow():
 """wooden wheelbarrow (decor/v1-wheelbarrow.webp): one spoked wheel in front, splayed tray of planks, handles, hay and turnips, a pitchfork"""
 axis();place("barrow",-.1,0,1.7,.85)
 # tray: solid splayed plank sides on a floor; front (wheel side) toward +x
 Z0,Z1=.55,.95;b0x,b1x,b0y,top_x,top_y=.95/2,.95/2,.55/2,1.25/2,.95/2
 box(-.05,0,Z0,.95,.55,.06,pick(planks))
 lo=[(-.05-b0x,-b0y,Z0),(-.05+b0x,-b0y,Z0),(-.05+b0x,b0y,Z0),(-.05-b0x,b0y,Z0)]
 hi=[(-.05-top_x,-top_y,Z1),(-.05+top_x,-top_y,Z1),(-.05+top_x,top_y,Z1),(-.05-top_x,top_y,Z1)]
 for i in range(4):
  p0,p1,q1,q0=lo[i-1],lo[i],hi[i],hi[i-1]
  for k in range(3):
   f0,f1=k/3+.01,(k+1)/3-.01;L=lambda a,b,f:tuple(a[j]+(b[j]-a[j])*f for j in range(3))
   c=pick(planks);face(c,L(p0,q0,f0),L(p1,q1,f0),L(p1,q1,f1),L(p0,q0,f1));face(c,L(p0,q0,f1),L(p1,q1,f1),L(p1,q1,f0),L(p0,q0,f0))
  beam(q0,q1,.025,oak)
 for q in hi:beam((q[0],q[1],Z0),q,.03,wood)
 for j in [-1,1]:
  beam((.75,j*.12,.32),(-1.05,j*.34,.72),.035,oak)
  box(-1.1,j*.35,.73,.16,.06,.06,dark)
  beam((-.45,j*.3,.62),(-.5,j*.32,0),.03,wood)
 spoked_wheel(.75,0,.32,.32,.08,8)
 cyl(-.05,0,Z1-.05,.45,.16,'c9a14a',14,.7)
 straw_face(-.05,0,Z1+.03,.4,.28,120,'z')
 for x,y in [(.1,-.1),(-.25,.1),(.25,.15),(-.05,.2)]:
  cyl(x,y,Z1+.03,.1,.14,turnip,10,.6);cyl(x,y,Z1-.04,.1,.05,turnip_top,10,1.0)
  for k in range(3):a=k*tau/3;beam((x,y,Z1+.1),(x+.12*cos(a),y+.12*sin(a),Z1+.3),.02,moss[1])
 # pitchfork leaning on the front
 beam((.95,.25,.02),(.6,.32,1.5),.025,oak,6)
 for k in [-1,0,1]:beam((.6,.32+k*.06,1.5),(.58,.32+k*.06,1.78),.01,iron,4)
 beam((.6,.24,1.5),(.6,.4,1.5),.012,iron,4)
PARTS={'well':(well,(0,0)),'notice-board':(notice_board,(0,0)),'signpost':(signpost,(0,0)),'woodpile':(woodpile,(0,0)),
 'cart':(cart,(0,0)),'hay-bales':(hay_bales,(0,0)),'rain-barrel':(rain_barrel,(0,0)),'wheelbarrow':(wheelbarrow,(0,0))}
if __name__=='__main__':
 PART=sys.argv[1] if len(sys.argv)>1 else 'well'
 assert PART in PARTS,'parts: '+' '.join(PARTS)
 fn,(ox,oy)=PARTS[PART];fn()
 emit('street-'+PART,'Street prop · '+PART,ox,oy)
