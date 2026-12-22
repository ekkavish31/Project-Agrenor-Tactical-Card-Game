"""Festival and trail props · 3D models from village-town/decor/festival-*.webp and trail-*.webp (batch 7, 16 Dec 2026).
  python3 <repo>/tools/buildings/decor2.py <part>   → decor-<part>.glb · .site.json  (run in the skill's work folder)
  node <repo>/tools/buildings/check-props.cjs decor
Frame: Z up, the map camera sees the −y side (lower left) and the +x side (lower right)."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from street import *
from street import boulder
import street as st
import kit
canvas='6f7a48 7a8650 66703f 838e58'.split()       # olive tent canvas
cream='efe4c8 e8dcbd f3ead2'.split()
pennant=['d4733a','6f8a5a','e0954a','8aa070','c8603a']
ribbon=['e9dcc0','8aa070','d4705a','e3b45a']
def plank_box(x,y,z0,w,d,h,brace=True):
 """plank crate body: vertical boards on the four sides, corner posts, X brace on the front (−y)"""
 box(x,y,z0+h/2,w-.04,d-.04,h,oak)
 n=int(w/.2)
 for i in range(n):box(x-w/2+(i+.5)*w/n,y-d/2-.01,z0+h/2,w/n-.02,.04,h-.04,pick(planks))
 for k in [-1,1]:
  for q in [-1,1]:box(x+k*(w/2-.04),y+q*(d/2-.04),z0+h/2,.1,.1,h,wood)
 if brace:
  for k in [-1,1]:beam((x-w/2+.08,y-d/2-.05,z0+(.08 if k<0 else h-.08)),(x+w/2-.08,y-d/2-.05,z0+(h-.08 if k<0 else .08)),.035,wood)
 box(x,y,z0+h+.03,w+.08,d+.08,.06,pick(planks))
def stone_foot(x,y,w=.5,h=.4):
 for i in range(2):box(x,y,h/4+i*h/2,w-.04*i,w-.04*i,h/2-.02,pick(rock))
def garland(pts,w=.55):
 for p in pts:flowers(p[0],p[1],p[2],w)
def rope_sag(p0,p1,sag,n=10,r=.018,c=rope):
 pts=[]
 for i in range(n+1):
  t=i/n;pts.append((p0[0]+(p1[0]-p0[0])*t,p0[1]+(p1[1]-p0[1])*t,p0[2]+(p1[2]-p0[2])*t-sag*4*t*(1-t)))
 for a,b in zip(pts,pts[1:]):beam(a,b,r,c,5)
 return pts
def tall_post(x,y,h,w=.2):
 stone_foot(x,y,.5,.4);box(x,y,.4+h/2,w,w,h,pick([wood,oak]))
 for z in [h+.25,h+.32]:cyl(x,y,z,w*.62,.05,rope,8)
 moss_tuft(x-.15,y-.2,.02,.5)
def moss_patch(x,y,z,w,n=7,face_y=None):
 """flat irregular moss on a stone top (face_y=None) or on the −y face of a stone (face_y = that face's y)"""
 g=R.Random(int(x*71+z*13)%997)
 for i in range(n):
  a=g.uniform(0,tau);d=g.uniform(0,w*.4);r=g.uniform(.05,.11);c=g.choice(['7a9a3a','8aa844','6b8a34','98b450'])
  cx,cz=x+d*cos(a),z+d*sin(a)*.6
  pts=[(cx+r*cos(j*tau/6+g.uniform(-.3,.3)),cz+r*.8*sin(j*tau/6)) for j in range(6)]
  if face_y is None:face(c,*[(px,y+(pz-z),z+.012) for px,pz in pts])
  else:face(c,*[(px,face_y-.012,pz) for px,pz in pts][::-1])
def flat_stone(x,y,z,r,h,cols,seed):
 """flat field stone for a cairn: an irregular rounded slab (tapered top and bottom edges)"""
 g=R.Random(seed);n=12;k=[g.uniform(.85,1.1) for _ in range(n)];ry=g.uniform(.75,.9)
 ring=lambda q,zz:[(x+r*q*k[i]*cos(i*tau/n),y+r*q*k[i]*ry*sin(i*tau/n),zz) for i in range(n)]
 rings=[ring(.8,z),ring(1.0,z+h*.35),ring(.95,z+h*.7),ring(.7,z+h)]
 for a,b in zip(rings,rings[1:]):
  for i in range(n):face(g.choice(cols),a[i-1],a[i],b[i],b[i-1])
 face(cols[0],*rings[-1]);face(cols[0],*rings[0][::-1])
# ---------------------------------------------------------------- festival
def bell_game():
 """festival bell game: plank counter, two posts and a beam with three brass bells, mallets on the counter, flower garlands"""
 axis();W,D=2.2,.8
 plank_box(0,0,0,W,D,.95)
 for k in [-1,1]:box(k*(W/2-.08),.1,.95+1.25/2,.16,.16,1.25,wood)
 box(0,.1,2.25,W+.3,.2,.2,oak)
 for k in [-1,1]:beam((k*(W/2-.1),.1,1.85),(k*(W/2-.5),.1,2.17),.05,wood)
 for i,x in enumerate([-.55,0,.55]):
  L=.3+.1*(i==1);beam((x,.1,2.15),(x,.1,2.15-L),.012,rope,4)
  z=2.15-L-.2;cyl(x,.1,z,.17,.32,pick(['c99a3a','b88a2e','d4a84a']),14,.45);cyl(x,.1,z-.17,.2,.04,'a67a28',14);gem(x,.1,z-.22,.04,'6a4a1a')
 for x in [-.6,0,.6]:
  beam((x-.05,-.1,1.03),(x+.05,-.25,1.03),.03,oak);box(x+.1,-.3,1.05,.26,.12,.12,wood)
 garland([(-W/2+.2,-.05,2.32),(W/2-.2,-.05,2.32),(-W/2+.05,-.1,1.6),(W/2-.05,-.1,1.4)],.55)
 place("stall",0,0,W,D)
def flower_arch():
 """flower arch: two square posts on stone feet, a double timber arch over the path, roses and daisies all along it"""
 axis();S=1.9;H=1.9
 for k in [-1,1]:
  x=k*S/2;stone_foot(x,0,.55,.55);box(x,0,.55+H/2,.22,.3,H,oak);box(x,0,.55+H+.05,.32,.36,.1,wood)
  garland([(x,-.18,.6+i*.45) for i in range(4)],.35)
  place("post",x,0,.6,.6)
 n=12;pts=[]
 for i in range(n+1):
  a=pi*i/n;pts.append((S/2*cos(a),0,.55+H+.1+S/2*.75*sin(a)))
 for a,b in zip(pts,pts[1:]):
  for q in [-.13,.13]:beam((a[0],q,a[2]),(b[0],q,b[2]),.07,wood)
  box((a[0]+b[0])/2,0,(a[2]+b[2])/2,.12,.3,.08,oak)
 garland([(p[0],-.15,p[2]+.08) for p in pts[::2]],.45);garland([(p[0],.15,p[2]+.08) for p in pts[1::3]],.4)
def lantern_line():
 """festival lantern line: two tall posts, a sagging rope with five glowing paper lanterns and tassels"""
 axis();L=3.6;H=2.6
 for k in [-1,1]:tall_post(k*L/2,0,H);place("post",k*L/2,0,.5,.5)
 pts=rope_sag((-L/2,0,H+.25),(L/2,0,H+.25),.45)
 for i in range(1,6):
  p=pts[int(i*len(pts)/6)];x,z=p[0],p[2]-.32
  beam((x,0,p[2]),(x,0,z+.2),.01,rope,4)
  for zz,rad in [(-.15,.11),(-.08,.16),(0,.18),(.08,.16),(.15,.11)]:cyl(x,0,z+zz,rad,.075,'ffc565',12)
  lamps.append((x,0,z))
  for zz in [z-.14,z,z+.14]:cyl(x,0,zz,.175,.02,'d09040',12)
  cyl(x,0,z+.2,.09,.05,'7a3a1a',8);cyl(x,0,z-.2,.09,.05,'7a3a1a',8);beam((x,0,z-.22),(x,0,z-.42),.02,'b8502a',4)
def pennant_line():
 """festival pennant line: two posts with a rope of cloth triangles in rust, sage and orange"""
 axis();L=3.6;H=2.6
 for k in [-1,1]:tall_post(k*L/2,0,H);place("post",k*L/2,0,.5,.5)
 pts=rope_sag((-L/2,0,H+.25),(L/2,0,H+.25),.35,14)
 for i in range(1,14,2):
  a,b=pts[i],pts[i+1];c=pennant[(i//2)%len(pennant)];m=((a[0]+b[0])/2,0,(a[2]+b[2])/2-.42)
  face(c,(a[0],-.01,a[2]),(b[0],-.01,b[2]),m);face(c,(b[0],.01,b[2]),(a[0],.01,a[2]),m)
def ribbon_pole():
 """ribbon pole: cream and brown striped pole on a stone foot, flower wreath and brass ball on top, four ribbons streaming out"""
 axis();H=3.2
 stone_foot(0,0,.5,.4);moss_tuft(.1,-.25,.02,.5)
 n=16
 for i in range(n):cyl(0,0,.4+(i+.5)*H/n,.075,H/n+.005,'efe2c2' if i%2 else '9a6a3c',10)
 gem(0,0,.4+H+.08,.12,'c99a3a');cyl(0,0,.4+H+.02,.11,.06,'b88a2e',10)
 for i in range(10):
  a=i*tau/10;flowers(.32*cos(a),.32*sin(a),.4+H-.25,.3)
 cyl(0,0,.4+H-.28,.34,.06,'5d7a30',16)
 for i,a in enumerate([-2.4,-1.6,-.6,.2]):
  c=ribbon[i];z0=.4+H-.3;dx,dy=cos(a),sin(a);L=1.6+.2*(i%2)
  for j in range(6):
   t0,t1=j/6,(j+1)/6
   p=lambda t,o:(dx*(.3+.55*t)+o*dy*.06,dy*(.3+.55*t)-o*dx*.06,z0-L*t+.12*sin(t*6+i))
   face(c,p(t0,-1),p(t0,1),p(t1,1),p(t1,-1));face(c,p(t0,1),p(t0,-1),p(t1,-1),p(t1,1))
 place("pole",0,0,.35)
def stage():
 """festival stage: plank platform on a frame with cream bunting swags and a sage trim, three steps at the front"""
 axis();W,D,H=3.6,2.6,.6
 box(0,0,H/2,W,D,H,oak)
 for i in range(int(W/.3)):box(-W/2+.15+i*.3,0,H+.02,.29,D+.04,.04,pick(planks))
 for k in [-1,1]:
  for q in [-1,1]:box(k*(W/2-.05),q*(D/2-.05),H/2,.14,.14,H+.04,wood)
 box(0,-D/2-.03,H-.04,W+.06,.06,.1,wood)
 for i in range(4):
  x0=-W/2+.1+i*(W-.2)/4;x1=x0+(W-.2)/4
  for j in range(5):
   t0,t1=j/5,(j+1)/5;s0,s1=.22*sin(pi*t0),.22*sin(pi*t1)
   for c,dz,y in [(pick(cream),0,-D/2-.06),('8aa070',-.07,-D/2-.065)]:
    face(c,(x0+(x1-x0)*t0,y,H-.1+dz-s0),(x0+(x1-x0)*t1,y,H-.1+dz-s1),(x0+(x1-x0)*t1,y,H-.3+dz-s1),(x0+(x1-x0)*t0,y,H-.3+dz-s0))
 for i in range(3):
  hgt=H*(3-i)/4;yy=-D/2-.25-i*.32
  box(-.6,yy,hgt/2,1.3,.32,hgt,pick(planks));place("step",-.6,yy,1.3,.32,hgt/1.109)
 place("stage",0,0,W,D,H/1.109)
# ---------------------------------------------------------------- trail
def bedroll_pack():
 """camp kit: rolled wool bedroll with two leather straps beside a leather backpack with buckled flap and side pocket"""
 axis()
 for i in range(14):
  a=i*tau/14;b=(i+1)*tau/14;r=.24
  face(pick(['e6dcc4','ddd1b6','efe6d2']),(-.55,-.0+r*cos(a),.25+r*sin(a)),(.35,r*cos(a),.25+r*sin(a)),(.35,r*cos(b),.25+r*sin(b)),(-.55,r*cos(b),.25+r*sin(b)))
 for x in [-.55,.35]:
  sx=-1 if x<0 else 1
  for k in range(4):
   r0,r1=.24-.055*k,.24-.055*(k+1)
   for i in range(14):
    a,b=i*tau/14,(i+1)*tau/14
    P=[(x+sx*.002*k,r0*cos(a),.25+r0*sin(a)),(x+sx*.002*k,r0*cos(b),.25+r0*sin(b)),(x+sx*.002*k,max(r1,0)*cos(b),.25+max(r1,0)*sin(b)),(x+sx*.002*k,max(r1,0)*cos(a),.25+max(r1,0)*sin(a))]
    face('b49a78' if k%2 else 'e6dcc4',*(P if sx>0 else P[::-1]))
 box(-.1,0,.25,.12,.01,.01,'b8503a')
 for x in [-.32,.12]:
  for i in range(14):
   a=i*tau/14;b=(i+1)*tau/14;r=.255
   face('6a4226',(x-.04,r*cos(a),.25+r*sin(a)),(x+.04,r*cos(a),.25+r*sin(a)),(x+.04,r*cos(b),.25+r*sin(b)),(x-.04,r*cos(b),.25+r*sin(b)))
  box(x,-.26,.28,.1,.02,.08,'c99a3a')
 box(.75,.25,.38,.6,.36,.7,'8a5632');box(.75,.25,.75,.62,.38,.06,'7a4a2a')
 box(.75,.06,.55,.56,.04,.38,'7a4a2a')
 for k in [-1,1]:box(.75+k*.15,.03,.5,.06,.02,.26,'5a3418');box(.75+k*.15,.02,.4,.08,.02,.06,'c99a3a')
 box(1.07,.25,.3,.08,.26,.3,'7a4a2a')
 for i in range(6):
  a,b=pi*i/6,pi*(i+1)/6;beam((.75+.13*cos(a),.25,.78+.13*sin(a)),(.75+.13*cos(b),.25,.78+.13*sin(b)),.022,'5a3418')
def cairn():
 """trail cairn: five stacked field stones, moss on the lower ones and a red cloth knotted round the top"""
 axis();grey_stone(True)
 g=[(0,0,0,.8,.34),(.06,.02,.36,.62,.3),(-.03,0,.68,.48,.28),(.04,.02,.98,.36,.26),(0,0,1.26,.26,.24)]
 for i,(x,y,z,r,h) in enumerate(g):
  flat_stone(x,y,z,r,h,list(rock),11+i)
  if i<3:moss_patch(x-.15,y-.1,z+h,r,6)
 z=1.14
 for i in range(12):
  a,b=i*tau/12,(i+1)*tau/12;r=.33
  face('b8503a',(r*cos(a),r*sin(a),z),(r*cos(b),r*sin(b),z),(r*cos(b),r*sin(b),z+.12),(r*cos(a),r*sin(a),z+.12))
 for k,(dx,dz) in enumerate([(.5,-.35),(.62,-.55)]):
  face('a8452f',(.3,-.05,z+.1),(.3,.05,z+.02),(.3+dx,.1+.05*k,z+dz),(.3+dx*.9,-.06,z+dz+.05))
 place("rock",0,0,.65);grey_stone(False)
def map_shelter():
 """trail map shelter: two posts with iron shoes, a little mossy shingle roof, a parchment map in a frame between them"""
 axis();W=1.6;H=2.0
 for k in [-1,1]:
  x=k*W/2;box(x,0,H/2,.16,.16,H,oak);box(x,0,.1,.22,.22,.2,iron)
  beam((x,0,H-.45),(x-k*.4,0,H-.05),.04,wood)
  place("post",x,0,.3,.3)
 box(0,0,H-.02,W+.3,.18,.14,wood)
 box(0,-.02,1.15,W-.2,.06,.95,wood);box(0,-.06,1.15,W-.36,.02,.8,pick(paper))
 for i in range(5):beam((-.5+rr(0,.2),-.075,.85+rr(0,.6)),(rr(-.1,.5),-.075,.9+rr(0,.6)),.008,'8a6a4a',4)
 set_tiles('7a6a52 8a7a60 6e604a 958468'.split(),['6e604a','7a6a52','5e5240','8a7a60'])
 axis(0,0,1);roof(.9,W+.7,H+.05,.7,.3);axis()
 for i in range(6):moss_tuft(rr(-W/2,W/2),rr(-.3,.3),H+.35,.3)
def milestone():
 """trail milestone: a tall weathered stone with a rounded top, a carved compass star on its face and moss at the foot"""
 axis();W,D,H=.75,.42,1.45;grey_stone(True)
 cols=list(rock)
 box(0,0,(H-.25)/2,W,D,H-.25,cols[0])
 n=8
 for i in range(n):
  a,b=pi*i/n,pi*(i+1)/n
  tri=lambda y:[(W/2*cos(a),y,H-.25+.3*sin(a)),(W/2*cos(b),y,H-.25+.3*sin(b)),(0,y,H-.25)]
  solid(tri(-D/2),tri(D/2),pick(cols))
 cz=H-.55
 for i in range(8):
  a=i*tau/8;L=.24 if i%2==0 else .13
  face('6e685a',(.035*cos(a+pi/2),-D/2-.012,cz+.035*sin(a+pi/2)),(L*cos(a),-D/2-.012,cz+L*sin(a)),(.035*cos(a-pi/2),-D/2-.012,cz+.035*sin(a-pi/2)))
 for i in range(16):a,b=i*tau/16,(i+1)*tau/16;face('7e786a',(.2*cos(a),-D/2-.011,cz+.2*sin(a)),(.2*cos(b),-D/2-.011,cz+.2*sin(b)),(.18*cos(b),-D/2-.011,cz+.18*sin(b)),(.18*cos(a),-D/2-.011,cz+.18*sin(a)))
 moss_patch(0,0,H-.25+.3,.4,5)
 place("stone",0,0,W,D);grey_stone(False)
def tent():
 """trail tent: olive canvas A-frame on crossed poles, rolled flap over the door, pegs and guy lines"""
 axis();L,W,H=2.0,1.7,1.35
 for y in [-L/2,L/2]:
  for k in [-1,1]:beam((k*W/2,y,0),(-k*.12,y,H+.18),.035,wood)
 beam((0,-L/2-.12,H),(0,L/2+.12,H),.035,wood)
 for k in [-1,1]:
  n=6
  for j in range(n):
   y0,y1=-L/2+L*j/n,-L/2+L*(j+1)/n
   face(pick(canvas),(k*W/2,y0,.02),(k*W/2,y1,.02),(0,y1,H),(0,y0,H)) if k>0 else face(pick(canvas),(0,y0,H),(0,y1,H),(k*W/2,y1,.02),(k*W/2,y0,.02))
 face(pick(canvas),(W/2,L/2,.02),(-W/2,L/2,.02),(0,L/2,H))
 face(canvas[1],(-W/2,-L/2,.02),(-.12,-L/2,.02),(0,-L/2,H));face('3a3a24',(-.12,-L/2+.02,.02),(W/2*.7,-L/2+.02,.02),(0,-L/2+.02,H*.98))
 beam((.05,-L/2-.05,H*.55),(W*.33,-L/2-.05,.32),.07,canvas[2],8)
 for k in [-1,1]:
  for y in [-L/2,L/2]:beam((k*W*.45,y,.3),(k*(W/2+.45),y+(.2 if y>0 else -.2),0),.006,rope,3);box(k*(W/2+.45),y+(.2 if y>0 else -.2),.08,.04,.04,.18,wood)
 place("tent",0,0,W,L)
def watch_platform():
 """trail watch platform: four posts with iron shoes and cross braces, plank deck at 1.6 m, railings and a ladder"""
 axis();W=1.8;H=1.6
 for k in [-1,1]:
  for q in [-1,1]:
   x,y=k*(W/2-.1),q*(W/2-.1);box(x,y,(H+1.0)/2,.16,.16,H+1.0,oak);box(x,y,.1,.22,.22,.2,iron)
 for q in [-1,1]:
  beam((-W/2+.1,q*(W/2-.1),.3),(W/2-.1,q*(W/2-.1),H-.15),.04,wood);beam((W/2-.1,q*(W/2-.1),.3),(-W/2+.1,q*(W/2-.1),H-.15),.04,wood)
 box(0,0,H,W+.2,W+.2,.1,wood)
 for i in range(8):box(-W/2-.05+(i+.5)*(W+.1)/8,0,H+.07,(W+.1)/8-.02,W+.2,.04,pick(planks))
 for k in [-1,1]:
  box(0,k*(W/2-.1),H+.9,W,.1,.08,oak);box(k*(W/2-.1),0,H+.9,.1,W,.08,oak)
  box(0,k*(W/2-.1),H+.5,W,.06,.06,wood);box(k*(W/2-.1),0,H+.5,.06,W,.06,wood)
 for k in [-1,1]:beam((W/2+.45,k*.25,0),(W/2+.02,k*.25,H+.1),.035,oak)
 for i in range(6):z=.25+i*.27;t=z/(H+.1);box(W/2+.45-.43*t,0,z,.06,.5,.05,wood)
 place("platform",0,0,W,W)
PARTS={'festival-bell-game':bell_game,'festival-flower-arch':flower_arch,'festival-lantern-line':lantern_line,'festival-pennant-line':pennant_line,
 'festival-ribbon-pole':ribbon_pole,'festival-stage':stage,'trail-bedroll-pack':bedroll_pack,'trail-cairn':cairn,'trail-map-shelter':map_shelter,
 'trail-milestone':milestone,'trail-tent':tent,'trail-watch-platform':watch_platform}
if __name__=='__main__':
 PART=sys.argv[1];assert PART in PARTS,'parts: '+' '.join(PARTS)
 R.seed(sum(map(ord,PART)));set_tiles(list(kit.HOTEL_RED),['c3592b','d06735','e17c41','813721']);PARTS[PART]();emit('decor-'+PART,'Decor · '+PART)
