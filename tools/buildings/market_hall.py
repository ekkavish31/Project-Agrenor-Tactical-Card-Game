"""Market halls (ตลาด) · Fernvale's market from assets/village-town/market.webp at the Hotel V5 standard, and one market of its
own for every town that keeps a market (19 Dec 2026, user: "ปรับปรุง 3d Market ให้ดี เทียบเท่า 2d original … market ควรมีหลายๆแบบ
สำหรับแต่ละเมือง ไม่ให้ซ้ำกัน ทั้งตัวอาคาร, เขตที่ดิน, ของตกแต่งในพื้นที่ดิน").

Built with the create-agrenor-building skill: the Hotel V5 parts (agrenor_parts.py: bevelled beams, curved clay shingles, lead
windows, lanterns, leaves), its painted atlas and AO bake; plaster cut into small quads (kit.wallbox / kit.gable) so the baked
shade varies. A recipe is one function per town (structure differs, not only colour: references/variety.md of the skill).
Run in a work folder prepared by the skill (paint.png glow.png relief.png ao.so):
  AGRENOR_ATLAS=agrenor-atlas-v1 python3 <repo>/tools/buildings/market_hall.py <recipe>          → Market-<recipe>.glb + .site.json
  AGRENOR_ATLAS=agrenor-atlas-v1 python3 <repo>/tools/buildings/market_hall.py <recipe> <prop>   → mk-<recipe>-<prop>.glb (yard prop)
  python3 <repo>/tools/buildings/market_hall.py <recipe> scene                                   → Market-<recipe>-scene.glb (body + yard, preview)
  python3 <repo>/tools/buildings/market_hall.py list                                             → recipes and their props
The body carries the stalls that are built onto it (awnings on the walls, counters under them, the open cloth hall); everything
that stands loose in the plot (crates, barrels, sacks, boards, carts, racks) is its own prop asset. site.json gets `plot`
(size of the land plot, surface, boundary, gate side) and `yard` ([prop, x, y, quarter turns] in the site frame) for the town map.

Frame: Z up, ground x,y. The map camera sees the -y side (lower left: the door) and the +x side (lower right)."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import agrenor_parts as ap
from agrenor_parts import *
import kit
from kit import wallbox,gable as kgable,icon,disc
from towns3 import hip_roof
import street as st
from fx_markers import fx,cloth_begin,cloth_end
RECIPE=sys.argv[1] if len(sys.argv)>1 else 'fernvale'
GOODS={'apple':['c8342a','d8452e','b52a22','a82a20'],'orange':['f09a2a','e8862a','f4a838'],'green':['7aa83a','92b84a','6a9a30'],
 'pear':['c8c23a','b8b030'],'cheese':['f2c64a','e8b43a','f0d060'],'bread':['c88a42','b8743a','d09a50'],
 'cloth':['7a3aa0','3a5aa0','a03a5a','3a8a6a','c08a3a','b8402e','2f6a8a'],'fish':['a8b4bc','93a2ad','c2ccd2','8a99a4'],
 'fur':['8a6a4a','6a5038','b09a80','e8e2d8','5a4a3c'],'spice':['c8682a','d8a030','9a3a20','e0c070','6a8a2a'],
 'grain':['e0c68a','d8b878','c8a868'],'pot':['b0653a','9a5530','c8784a','7d8a8c'],'veg':['e07a1c','7aa83a','a83a6a','d8c040','5a8a3a']}
# ------------------------------------------------------------------ palette (set per recipe before building)
PAL={}
def palette(**p):
 """wood / plaster / stone / tiles / cloth colours of a town; the atlas typing in agrenor_parts.face() follows them"""
 global wood,oak,dark,wall
 PAL.clear();PAL.update(p)
 wood=ap.wood=p.get('wood',ap.wood);oak=ap.oak=p.get('oak',ap.oak);dark=ap.dark=p.get('dark',ap.dark)
 wall=ap.wall=p.get('wall',ap.wall);kit.wall=wall
 if 'rock' in p:rock[:]=p['rock']
 set_tiles(list(p['tiles']),list(p['ridge']))
def P(k):return PAL[k]
# ------------------------------------------------------------------ small pieces (current axis frame, wall plane y=0, outside -y)
def upper(L,z0,z1,posts,braces=(),girt=True,c=None):
 """upper storey timbers: girt at the floor line, plate, posts, raking braces (x0, x1, rising?)"""
 c=c or wood
 if girt:box(0,-.1,z0,L+.24,.26,.26,c);box(0,-.2,z0-.17,L+.2,.08,.08,oak)
 box(0,-.09,z1-.08,L+.22,.24,.2,c)
 for x in posts:box(x,-.08,(z0+z1)/2,.2,.22,z1-z0,pick([c,dark]))
 for x0,x1,up in braces:
  za,zb=(z0+.1,z1-.15) if up else (z1-.15,z0+.1);L2=x1-x0
  box((x0+x1)/2,-.06,(za+zb)/2,abs(L2)+.1,.15,.2,c,(zb-za)/L2)
def mid_rail(L,z,c=None):box(0,-.09,z,L+.1,.2,.16,c or wood)
def joists(L,z,n=None,out=.35):
 """jetty: the beam the upper floor stands on and the joist ends under it"""
 box(0,-.1-out,z+.12,L+.25,.3,.26,wood)
 n=n or max(4,int(L/.5))
 for i in range(n):box(-L/2+.25+i*(L-.5)/(n-1),-.22-out/2,z-.02,.14,out+.2,.14,oak)
def corbel(x,z,d=.35,h=.7):
 solid([(x-.09,0,z),(x-.09,-d,z),(x-.09,0,z-h)],[(x+.09,0,z),(x+.09,-d,z),(x+.09,0,z-h)],wood)
def diamonds(x,y,z,w,h):
 for k in [-1,1]:
  for j in range(-6,7):
   def ht(u):return z+j*.21+k*u*1.25
   ok=[u for u in np.linspace(-w/2,w/2,61) if z-h/2<=ht(u)<=z+h/2]
   if len(ok)>2:u=(ok[0]+ok[-1])/2;box(x+u,y,ht(u),ok[-1]-ok[0],.016,.022,'874118',k*1.25)
def window(x,z,w=.62,style='lead',shut=True,y=0):
 """lead or square window; shutters take the town's colour"""
 n0=len(C);win(x,y,z,w,shut,style)
 sh=PAL.get('shutter')
 if sh:
  m={'707640':sh[0],'565f30':sh[1],'808144':sh[2],'465025':sh[3]}
  for i in range(n0,len(C)):C[i]=m.get(C[i],C[i])
 if style=='roof':diamonds(x,y-.27,z,w,.78)
def fbox(x,z,w,n=None,trail=0,y=-.22):
 """flower box under a window: planter, flowers, a few trailing stems"""
 box(x,y-.16,z,w,.32,.24,oak);box(x,y-.33,z,w+.06,.04,.28,wood)
 for k in [-1,1]:box(x+k*(w/2-.1),y-.12,z-.22,.08,.24,.22,wood,0,-.9)
 m=n or max(2,int(w/.35))
 for j in range(m):flowers(x-w/2+.2+j*(w-.4)/max(1,m-1),y-.2,z+.22,.42)
 for j in range(trail):flowers(x-w/2+.25+j*(w-.5)/max(1,trail-1),y-.32,z-.25-.22*(j%2),.32)
def finial(x,y,z,tall=1.0,c=None):
 """chunky ridge post of the paintings: a squared timber with a cap and a pegged collar"""
 box(x,y,z+.35*tall,.36,.36,.9*tall,wood);box(x,y,z+.82*tall,.46,.46,.12,oak);box(x,y,z+.95*tall,.3,.3,.16,wood)
 box(x,y,z+.12,.5,.5,.12,oak)
def gable_timbers(L,z,top):
 box(0,-.1,z+.05,L+.2,.22,.22,wood);box(0,-.1,z+top*.5,L*.5,.2,.2,wood);box(0,-.1,z+top/2+.05,.2,.2,top-.3,wood)
 for k in [-1,1]:box(k*L/4,-.12,z+top/2,L/2,.2,.2,wood,-k*top/(L/2))
 for k in [-1,1]:box(k*L*.3,-.1,z+top*.22,.18,.2,top*.4,wood)
def flare(w,d,z,fl=.7,fs=.3,tile=.34):
 """bell-cast kick below a roof() eave (the painting's flared eaves), fascia and bargeboard ends"""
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
def ashlar(L,z0,z1,holes=(),cols=None,course=(.3,.38),depth=.12):
 """dressed stone courses on the wall plane, from x=-L/2..L/2 and z0..z1; holes = (x0,x1,z0,z1)"""
 cols=cols or rock;z=z0;i=0
 while z<z1-.05:
  hh=min(rr(*course),z1-z);x=-L/2-(rr(.15,.35) if i%2 else 0)
  while x<L/2:
   w=rr(.5,.85);a,b=max(x,-L/2),min(x+w,L/2)
   if b-a>.08 and not any(a<x1 and b>x0 and z<zz1 and z+hh>zz0 for x0,x1,zz0,zz1 in holes):
    box((a+b)/2,-.04,z+hh/2,b-a-.025,depth,hh-.025,pick(cols))
   x+=w
  z+=hh;i+=1
def quoins(x,z0,z1,ax=1,cols=None):
 cols=cols or rock;z=z0;i=0
 while z<z1-.05:
  hh=min(rr(.32,.4),z1-z);l=.62 if i%2 else .38
  box(x-ax*l/2,-.06,z+hh/2,l,.16,hh-.03,pick(cols));z+=hh;i+=1
def plinth(L,h,cols=None):
 for i in range(round(L/.6)):box(-L/2+(i+.5)*L/round(L/.6),-.06,h/2,L/round(L/.6)-.02,.2,h,pick(cols or rock))
def lantern_post(x,y,h=2.3):
 """iron lantern hanging from a timber post's arm (stall corners)"""
 box(x,y,h+.18,.05,.5,.05,iron);lamp(x,y-.3,h-.25)
def herbs(x,y,z,n=4,step=.32,cols=None):
 """bunches of herbs, garlic and dried flowers hanging on strings from a rail"""
 for i in range(n):
  u=x+(i-(n-1)/2)*step;L=rr(.18,.32)
  box(u,y,z-L/2,.02,.02,L,'8a6a3c')
  c=pick(cols or (GOODS['green']+['d8c8a0','c86a8a','e8d8b0']))
  for j in range(5):gem(u+rr(-.06,.06),y+rr(-.05,.05),z-L-rr(0,.2),.07,c)
def sack_hang(x,y,z,c=None):
 box(x,y,z-.1,.02,.02,.2,'8a6a3c');cyl(x,y,z-.42,.14,.42,c or sackc,10,.55);cyl(x,y,z-.2,.05,.06,'8a6a3c',8)
# ---------------------------------------------------------------- goods on counters
def goods_row(x0,x1,y,z,kinds,depth=.5):
 """a counter's worth of goods between x0 and x1 at height z (front at y-depth)"""
 x=x0+.12
 while x<x1-.15:
  k=pick(kinds)
  if k=='cheese':
   r=rr(.16,.22);cyl(x+r,y-depth/2,z+.07,r,.14,pick(GOODS['cheese']),16);
   if R.random()<.5:cyl(x+r,y-depth/2,z+.2,r*.8,.12,pick(GOODS['cheese']),14)
   x+=2*r+.05
  elif k=='bread':
   for i in range(3):box(x+.14,y-depth*(.2+i*.3),z+.07,.3,.15,.12,pick(GOODS['bread']),0,0);box(x+.14,y-depth*(.2+i*.3),z+.14,.2,.08,.04,'e8b060')
   x+=.34
  elif k=='jar':
   for i in range(2):r=rr(.07,.1);hh=rr(.16,.24);cyl(x+r,y-depth*(.3+.35*i),z+hh/2,r,hh,pick(GOODS['pot']),10,.85);cyl(x+r,y-depth*(.3+.35*i),z+hh+.02,r*.8,.04,oak,10)
   x+=.24
  elif k=='parcel':
   for i in range(R.randint(1,3)):box(x+.13,y-depth/2+rr(-.06,.06),z+.06+i*.11,.26,.22,.1,pick(['a33a2a','2f4f86','e8d8b0','c99a3a','6a3a6a']))
   x+=.3
  elif k in ('apple','orange','green','pear','veg','spice','grain'):
   cyl(x+.2,y-depth/2,z+.07,.2,.14,straw,14,1.15)
   for i in range(9):gem(x+.2+rr(-.12,.12),y-depth/2+rr(-.12,.12),z+.15+rr(0,.06),.06,pick(GOODS[k]))
   x+=.44
  elif k=='fish':
   box(x+.3,y-depth/2,z+.05,.6,depth*.9,.1,'c9d4da')
   for i in range(5):gem(x+.1+i*.1,y-depth/2+rr(-.12,.12),z+.12,.07,pick(GOODS['fish']));box(x+.1+i*.1,y-depth/2,z+.12,.05,.3,.05,pick(GOODS['fish']))
   x+=.64
  elif k=='fur':
   for i in range(3):box(x+.2,y-depth/2,z+.04+i*.07,.42,depth*.8,.06,pick(GOODS['fur']))
   x+=.46
  elif k=='cloth':
   for i in range(3):st.beam((x+.12,y-depth*.15-i*.15,z+.1),(x+.12,y-depth*.15-i*.15-.01,z+.1),.09,pick(GOODS['cloth']),10)
   for i in range(3):box(x+.12,y-depth*(.2+i*.28),z+.08,.26,.24,.1,pick(GOODS['cloth']))
   x+=.3
  else:x+=.2
def counter(x0,x1,z=.95,depth=.62,drape=None,kinds=('cheese','bread','jar','parcel'),y=0,front=True):
 """stall counter along x on the plane y (outside -y): plank box, top, goods, optional cloth drape with a gold fringe"""
 xc=(x0+x1)/2;w=x1-x0
 box(xc,y-depth/2,z/2,w,depth,z,oak);box(xc,y-depth/2,z+.03,w+.1,depth+.08,.07,wood)
 for k in [x0+.05,x1-.05]:box(k,y-depth-.02,z/2,.1,.08,z,wood)
 for i in range(int(w/.55)):box(x0+(i+.5)*w/int(w/.55),y-depth-.03,z/2,.05,.04,z-.1,dark)
 goods_row(x0,x1,y,z+.07,kinds,depth)
 if drape:
  dx=xc+rr(-w*.2,w*.2);box(dx,y-depth-.06,z-.32,min(.95,w*.45),.03,.68,drape);box(dx,y-depth-.07,z-.69,min(.95,w*.45),.03,.07,gold)
 place("counter",xc,y-depth/2,w+.1,depth+.1)
def awning(x0,x1,z,out=1.45,drop=.55,cols=None,scallop=True,stays=True,y=0):
 """striped canvas awning from the wall plane y, x0..x1, top edge at z, sloping out to -out and down by drop"""
 cols=cols or P('stripe');n=max(2,round((x1-x0)/.62));sw=(x1-x0)/n
 box((x0+x1)/2,y-.12,z+.06,x1-x0+.3,.22,.2,wood)
 for i in range(n):
  u=x0+(i+.5)*sw;c=cols[i%len(cols)]
  for j in range(5):
   v=y-(j+.5)*out/5;sag=.04*sin((j+.5)/5*pi)
   box(u,v,z-drop*(j+.5)/5-sag,sw+.004,out/5+.012,.045,c,0,drop/out)
  yv=y-out-.02;zt=z-drop
  box(u,yv,zt-.1,sw+.004,.035,.22,c)
  if scallop:
   p=[(u+sw/2*cos(a),zt-.2-.2*sin(a)) for a in np.linspace(0,pi,9)]
   for a,b in zip(p,p[1:]):face(c,(u,yv-.02,zt-.2),(a[0],yv-.02,a[1]),(b[0],yv-.02,b[1]))
   for a,b in zip(p,p[1:]):face(c,(u,yv+.02,zt-.2),(b[0],yv+.02,b[1]),(a[0],yv+.02,a[1]))
 box((x0+x1)/2,y-out,z-drop+.02,x1-x0+.1,.07,.07,wood)
 if stays:
  for k in np.linspace(x0+.05,x1-.05,max(2,round((x1-x0)/2.2)+1)):
   box(k,y-out/2,z-(1.0+drop)/2,.05,out,.05,iron,0,(drop-1.0)/out);box(k,y-.06,z-1.0,.12,.1,.18,iron)
def posts(xs,y,h,c=None,base=True):
 for x in xs:
  box(x,y,h/2,.18,.18,h,c or wood)
  if base:box(x,y,.1,.3,.3,.2,pick(rock))
  place("post",x,y,.3,.3)
def hanging_sign(x,y,z,out=1.6,c=None,ic='bag',board=False):
 """iron scroll bracket sign along -x from a wall corner at height z, the town's banner colour and its icon"""
 c=c or P('banner')
 box(x-out/2,y,z,out,.07,.08,iron);box(x-.05,y,z-.42,.08,.08,.9,iron)
 for i in range(7):a=i*pi/12;box(x-.3-.28*cos(a),y,z-.18-.22*sin(a),.05,.05,.05,iron)
 box(x-.65,y,z-.3,.9,.05,.05,iron,.5)
 gem(x-out-.05,y,z,.12,gold);gem(x-out-.05,y,z+.16,.07,gold)
 bx=x-out*.6;f0=cloth_begin()
 for k in [-1,1]:box(bx+k*.32,y,z-.15,.03,.03,.28,iron)
 if board:
  box(bx,y,z-.75,1.0,.09,.9,c);box(bx,y,z-.75,1.1,.06,1.0,oak)
 else:
  box(bx,y,z-.8,.8,.06,1.05,c);box(bx,y,z-.28,.9,.08,.07,gold)
  for k in [-1,1]:box(bx+k*.2,y,z-1.42,.36,.06,.3,c)
 icon(ic,bx,y-.06,z-.78,.7);icon(ic,bx,y+.06,z-.78,.7)
 cloth_end(f0,bx,y,z-.2,.9,1.3,swing=1)
def wall_banner(x,z,c=None,ic='bag',w=.85,h=1.45):
 box(x,-.18,z+h/2,w+.12,.07,.07,iron);f0=cloth_begin()
 box(x,-.16,z,w,.06,h,c or P('banner'));box(x,-.17,z+h/2-.08,w,.065,.08,gold)
 for k in [-1,1]:solid(*[[(x+k*w/2,yy,z-h/2),(x,yy,z-h/2),(x+k*w/2,yy,z-h/2-.3)] for yy in [-.13,-.19]],c or P('banner'))
 icon(ic,x,-.22,z-.05,.75);cloth_end(f0,x,-.16,z+h/2,w,h+.3)
def stone_chimney(cx,cy,z0,top,CW=1.0,cols=None,cap='iron'):
 cols=cols or ['e4d6c2','d9c9b2','ede2d0','cdbca4','c8b8a0'];z=z0;i=0
 while z<top-.05:
  hh=rr(.27,.34)
  for side in range(4):
   n=3 if (i+side)%2 else 2;xs=np.linspace(-CW/2,CW/2,n+1)
   for a,b in zip(xs,xs[1:]):
    u,v=(a+b)/2,-CW/2+.07;w=b-a-.03;col=pick(cols)
    if side==0:box(cx+u,cy+v,z+hh/2,w,.16,hh-.03,col)
    elif side==1:box(cx-v,cy+u,z+hh/2,.16,w,hh-.03,col)
    elif side==2:box(cx-u,cy-v,z+hh/2,w,.16,hh-.03,col)
    else:box(cx+v,cy-u,z+hh/2,.16,w,hh-.03,col)
  box(cx,cy,z+hh/2,CW-.2,CW-.2,hh,cols[1]);z+=hh;i+=1
 box(cx,cy,z+.07,CW+.18,CW+.18,.14,cols[3])
 if cap=='iron':
  for a in [-1,1]:
   for b in [-1,1]:box(cx+a*.3,cy+b*.3,z+.45,.08,.08,.6,iron)
  box(cx,cy,z+.78,.85,.85,.08,iron);gem(cx,cy,z+.85,.38,dark);box(cx,cy,z+1.3,.06,.06,.3,iron)
  fx('smoke',cx,cy,z+1.0,r=.4)
 else:
  for k in [-1,1]:px=cx+k*.24;cyl(px,cy,z+.38,.18,.5,pot,12,.85);cyl(px,cy,z+.66,.19,.08,'9a5530',12)
  fx('smoke',cx+.24,cy,z+.8,r=.4)
def double_door(x,w=1.7,arch_z=2.35,lvl=.55,steps=3,rails=True,stone=None):
 """double plank door in a big dressed-stone arch on a raised floor, stone steps with timber hand rails"""
 stone=stone or rock;r=w/2
 trigger("main",x,-.62)
 for k in [-1,1]:
  for i in range(7):box(x+k*(r+.18),-.1,lvl+.16+i*(arch_z-lvl)/7,.36 if i%2 else .26,.3,(arch_z-lvl)/7-.02,pick(stone))
 for i in range(13):
  a=i*pi/13+.01;b=(i+1)*pi/13-.01
  p=[(x+rad*cos(t),arch_z+rad*sin(t)) for rad,t in [(r,a),(r+.38+(.08 if i==6 else 0),a),(r+.38+(.08 if i==6 else 0),b),(r,b)]]
  solid(*[[(u,j,v) for u,v in p] for j in [.06,-.28-(.06 if i==6 else 0)]],pick(stone))
 arch(x,-.04,arch_z,r,.12,dark)
 n=8
 for i in range(n):
  u=-r+(i+.5)*w/n;hh=arch_z-lvl+sqrt(max(0,r*r-u*u))-.04
  box(x+u,-.14,lvl+hh/2,w/n-.012,.08,hh,pick([oak,'965027','ae6532']))
 box(x,-.17,lvl+(arch_z-lvl+r)/2,.06,.04,arch_z-lvl+r-.1,dark)
 for z in [lvl+.55,lvl+1.45]:
  for k in [-1,1]:
   box(x+k*r*.5,-.2,z,r*.85,.05,.1,iron)
   for q in [.15,.45,.75]:gem(x+k*r*q,-.24,z,.035,brass)
 for k in [-1,1]:cyl(x+k*.16,-.27,lvl+1.0,.08,.03,iron,10)
 # steps
 for i in range(steps):
  hgt=lvl-i*lvl/steps;yy=-.3-i*.4;t=w+.9-i*.15
  place("step",x,yy-.2,t,.42,hgt)
  for j in range(4):box(x+t*(j-1.5)/4,yy-.2,hgt/2,t/4-.014,.41,hgt,pick(stone[1:]))
 if rails:
  ylen=steps*.4+.3
  for k in [-1,1]:
   xx=x+k*(w/2+.55)
   for i in range(steps+1):h=lvl-i*lvl/steps+.8;box(xx,-.3-i*.4,h/2,.11,.11,h,wood);gem(xx,-.3-i*.4,h+.04,.06,oak)
   box(xx,-.3-ylen/2+.15,lvl+.8-.25,.13,ylen,.1,oak,0,lvl/ylen)
   for i in range(steps*2):box(xx,-.45-i*.2,(lvl-i*lvl/(2*steps))/2+.4,.05,.05,.7,wood)
   place("rail",xx,-.3-ylen/2+.15,.25,ylen)
def door_hood(x,w,z,depth=1.25,s=.85):
 """small tiled gable hood over the door on two knee braces"""
 axis_save=(ap.X,ap.Y,round(atan2(ap.B,ap.A)/(pi/2)));wx,wy,_=pt(x,-depth/2,0)
 axis(wx,wy,axis_save[2]);roof(w,depth,z,s,.28)
 box(0,-depth/2-.02,z+s*w/2-.05,.22,.22,.6,wood);gem(0,-depth/2-.02,z+s*w/2+.32,.1,oak)
 axis(*axis_save)
 for k in [-1,1]:box(x+k*(w/2-.1),-depth/2,z-.12,.14,depth,.16,wood);box(x+k*(w/2-.1),-.3,z-.45,.12,.55,.12,wood,0,-1.2)
def side_door(x,w=1.05,h=2.15,z0=0,trig='side'):
 if trig:trigger(trig,x,-.62)
 box(x,-.08,z0+h/2+.1,w+.3,.2,h+.1,pick(rock[1:]))
 for i in range(6):box(x-w/2+(i+.5)*w/6,-.16,z0+h/2+.12,w/6-.012,.08,h-.05,pick([oak,'965027','ae6532']))
 box(x,-.18,z0+h+.22,w+.36,.24,.2,wood)
 for z in [.6,1.3,1.95]:box(x-.1,-.22,z0+z,w*.82,.04,.08,iron);gem(x-w/2+.1,-.25,z0+z,.04,iron)
 cyl(x+w/2-.18,-.25,z0+1.15,.07,.03,iron,10)
def slate_hood(x,w,z,depth=1.0,cols=('3e434d','4a4f5a','353a44','454a55')):
 saved=red[:];sr=RIDGE[:];set_tiles(list(cols),[cols[0],cols[1],cols[2],cols[3]])
 sv=(ap.X,ap.Y,round(atan2(ap.B,ap.A)/(pi/2)));wx,wy,_=pt(x,-depth/2,0);axis(wx,wy,sv[2]);roof(w,depth,z,.55,.26);axis(*sv);set_tiles(saved,sr)
 for k in [-1,1]:box(x+k*(w/2-.1),-.6,z-.15,.1,.6,.1,wood,0,-.9)
# ---------------------------------------------------------------- open stalls built onto the body
def stall_bay(x0,x1,y0,y1,z_hi,z_lo,kinds,drape=None,cols=None,herb=True,lanterns=True,back=True):
 """a stall roofed by an awning sloping from a wall (high side at y1) down toward -y (low side at y0), posts at the low side,
 a counter along the front, herbs and sacks hanging from the front rail"""
 axis(0,y0,0) if False else None
 sv=(ap.X,ap.Y,round(atan2(ap.B,ap.A)/(pi/2)))
 wx,wy,_=pt((x0+x1)/2,y1,0);axis(wx,wy,sv[2])
 L=x1-x0;D=y1-y0
 awning(-L/2,L/2,z_hi,D+.1,z_hi-z_lo,cols,True,False)
 xs=list(np.linspace(-L/2+.1,L/2-.1,max(2,round(L/2.4)+1)))
 posts(xs,-D+.15,z_lo-.05)
 box(0,-D+.15,z_lo-.12,L,.14,.14,wood)
 if back:box(0,-.2,z_hi-.15,L,.12,.12,wood)
 counter(-L/2+.25,L/2-.25,.92,.62,drape,kinds,-D+.85)
 if herb:
  herbs(-L/4,-D+.25,z_lo-.2,max(2,int(L/1.2)),.34)
  sack_hang(L/2-.6,-D+.3,z_lo-.2);sack_hang(-L/2+.6,-D+.3,z_lo-.2,'e8d8b0')
 if lanterns:
  for x in [xs[0],xs[-1]]:box(x,-D+.15-.25,z_lo-.2,.05,.5,.05,iron);lamp(x,-D+.15-.5,z_lo-.62)
 axis(*sv)
def plank_deck(x0,x1,y0,y1,h=.28):
 n=max(2,round((x1-x0)/.3))
 for i in range(n):box(x0+(i+.5)*(x1-x0)/n,(y0+y1)/2,h-.03,(x1-x0)/n-.02,y1-y0,.06,pick([oak,'965027','ae6532']))
 for y in [y0+.1,y1-.1]:box((x0+x1)/2,y,h/2-.03,x1-x0,.16,h-.06,wood)
 for x in [x0+.1,x1-.1]:box(x,(y0+y1)/2,h/2-.03,.16,y1-y0,h-.06,wood)
 place("floor",(x0+x1)/2,(y0+y1)/2,x1-x0,y1-y0,h)
def tent_roof(x0,x1,y0,y1,z_eave,rise,cols,along='x',valance=True):
 """striped canvas gable roof on a timber frame (ridge along x or y), scalloped valances on the eaves"""
 L=(x1-x0) if along=='x' else (y1-y0);D=(y1-y0) if along=='x' else (x1-x0)
 n=max(3,round(L/.6));sw=L/n
 for i in range(n):
  c=cols[i%len(cols)]
  for k in [-1,1]:
   for j in range(4):
    t0,t1=j/4,(j+1)/4
    a=-L/2+i*sw;b=a+sw
    def q(u,t):
     d_=k*(D/2+.15)*(1-t);z_=z_eave+rise*t-.05*sin(t*pi)
     return (x0+(x1-x0)/2+u,y0+(y1-y0)/2+d_,z_) if along=='x' else (x0+(x1-x0)/2+d_,y0+(y1-y0)/2+u,z_)
    if k>0:face(c,q(a,t0),q(a,t1),q(b,t1),q(b,t0));face(c,q(b,t0),q(b,t1),q(a,t1),q(a,t0))
    else:face(c,q(a,t0),q(b,t0),q(b,t1),q(a,t1));face(c,q(a,t1),q(b,t1),q(b,t0),q(a,t0))
   if valance:
    u=-L/2+(i+.5)*sw
    if along=='x':px,py=x0+(x1-x0)/2+u,y0+(y1-y0)/2+k*(D/2+.16);box(px,py,z_eave-.12,sw,.03,.22,c);gem(px,py,z_eave-.25,.09,c)
    else:px,py=x0+(x1-x0)/2+k*(D/2+.16),y0+(y1-y0)/2+u;box(px,py,z_eave-.12,.03,sw,.22,c);gem(px,py,z_eave-.25,.09,c)
 if along=='x':box((x0+x1)/2,(y0+y1)/2,z_eave+rise+.04,L+.2,.12,.12,wood)
 else:box((x0+x1)/2,(y0+y1)/2,z_eave+rise+.04,.12,L+.2,.12,wood)
def rugs(x,y,z,n,w=.7,h=1.0):
 """rugs hung over a rail: a coloured panel with stripes and a fringe"""
 for i in range(n):
  u=x+(i-(n-1)/2)*(w+.08);c=pick(GOODS['cloth'])
  box(u,y,z-h/2,w,.03,h,c)
  for j in range(3):box(u,y-.02,z-h*(.2+.3*j),w,.02,.06,pick(GOODS['cloth']+[gold]))
  for j in range(6):box(u-w/2+(j+.5)*w/6,y,z-h-.05,.03,.02,.1,gold)
def bolts(x0,x1,y,z,n):
 for i in range(n):st.beam((x0,y-i*.2,z+.1),(x1,y-i*.2,z+.1),.1,pick(GOODS['cloth']),10)
# ================================================================== FERNVALE (the painting)
def fernvale():
 """the painting, as the map camera sees it:
 front (-y, lower left)  the main house's gable end: stone ground floor on a plinth, a big arched double door up four
        steps with timber rails, a tiled hood on knee braces, lanterns either side; jettied half-timber upper floor with
        two arched shuttered windows, a red banner with the gold money bag between them, flower boxes; flared gable with a
        ridge post; an iron scroll sign with a red money-bag banner at the left corner; a fruit stall under a striped
        awning built onto the left of the house (crates of apples, greens and oranges, hanging herbs)
 east (+x, lower right)  the long side: a counter stall under a long red-and-cream awning (cheeses, bread, parcels, a red
        drape with a gold fringe, hanging herbs and sacks), a cross gable on the roof with an arched window, an upper
        door on a landing under a slate hood with two lanterns, and behind the house the open cloth hall: plank deck,
        posts, a big striped canvas roof, bolts of cloth and rugs, a second striped awning
 roof   red clay shingles with flared eaves, a pale stone chimney with an iron cage cap
 Back and west sides are finished too (the 3D village camera turns four ways)."""
 palette(tiles='9a5244 8e4a3c a25a4a 86463a 9c5444 924c3e a65e4c 82443a'.split(),ridge=['a64a30','b25a38','c06a40','6e3022'],
  wood='5e4030',oak='80593c',dark='3a281e',wall='ffe5bc',rock='aca293 b9af9f a09686 c4bba9 958b7c'.split(),
  stripe=['94443a','b8a684'],banner='a32c24',shutter=['6a4a2e','5a3c24','7a5434','4a3420'],drape='a32c24')
 R.seed(53);rand.seed(53)
 X0,X1,Y0,Y1=-2.7,3.7,-4.4,2.0;W,D=X1-X0,Y1-Y0;CX,CY=(X0+X1)/2,(Y0+Y1)/2
 LV,FL,H,S,J=.55,3.05,5.45,.88,.35       # floor level, upper floor line, eave, roof slope, jetty
 # ---- body: stone ground floor, jettied upper floor (front and east)
 axis();wallbox(CX,CY,FL/2,W,D,FL);place("wall",CX,CY,W+.3,D+.3)
 UX0,UX1,UY0=X0,X1+J,Y0-J
 wallbox((UX0+UX1)/2,(UY0+Y1)/2,(FL+H)/2,UX1-UX0,Y1-UY0,H-FL)
 place("floor",CX,CY,W-.4,D-.4,LV)
 # ---- roof: ridge along y, flared eaves, ridge posts; front and back gables
 RW,RD,RZ=UX1-UX0+.1,Y1-UY0+1.1,H+.05;RCX=(UX0+UX1)/2;RCY=(UY0+Y1)/2;top=RZ+S*RW/2
 axis(RCX,RCY,0);roof(RW,RD,RZ,S,.36);flare(RW,RD,RZ,.95,.3)
 box(0,0,top+.42,.34,RD+.3,.3,oak)
 for k in [-1,1]:finial(0,k*(RD/2+.08),top+.32,1.25)
 for q in [-1,1]:
  axis(RCX,UY0 if q<0 else Y1,0 if q<0 else 2);kgable(UX1-UX0,H,S*(UX1-UX0)/2,.12)
 # ---- front ground floor (-y): stone with quoins, the double door under its hood, lanterns
 DX=CX-.05
 axis(CX,Y0,0)
 ashlar(W,0,FL,[(DX-CX-1.35,DX-CX+1.35,0,3.4)])
 for k in [-1,1]:quoins(k*W/2,0,FL,-k)
 double_door(DX-CX,1.7,2.3,LV,3)
 door_hood(DX-CX,2.7,3.05,1.35,.8)
 for k in [-1,1]:box(DX-CX+k*1.55,-.18,2.55,.06,.36,.06,iron);lamp(DX-CX+k*1.55,-.45,2.25)
 for x in [-W/2+.25,-1.7,1.7,W/2-.25]:corbel(x,FL,J,.75)
 window(-W/2+.75,1.55,.5,'roof',False)
 # ---- front upper floor: jetty, two arched windows with shutters and flower boxes, the money-bag banner, timber gable
 UL=UX1-UX0;axis((UX0+UX1)/2,UY0,0)
 joists(UL,FL,12,0)
 upper(UL,FL+.25,H,[-UL/2,-1.95,-.55,.55,1.95,UL/2],[(-UL/2,-1.95,1),(UL/2,1.95,1)],False)
 mid_rail(UL,FL+1.05)
 for x in [-1.25,1.25]:window(x,FL+1.4,.62,'lead',True);fbox(x,FL+.72,1.25,4,3)
 wall_banner(0,FL+1.45,P('banner'),'bag',.78,1.3)
 gable_timbers(UL,H,S*UL/2);window(0,H+1.1,.42,'lead',False)
 for k in [-1,1]:corbel(k*1.4,H+.55,.25,.4)
 # hanging sign on the left corner of the jetty
 axis(UX0,UY0,0);hanging_sign(0,-.25,FL+1.9,1.75,P('banner'),'bag')
 # ---- west fruit stall, built onto the left of the front: awning off the west wall of the house, posts at the front
 axis(X0,Y0+1.35,3)          # local x along -y, outside -x (west); stall spans world y Y0-0.6 .. Y0+3.3
 FW=3.9
 ashlar(D*.0+3.0,0,FL,[]) if False else None
 axis()
 SX0,SX1,SY0,SY1=X0-3.9,X0,Y0-.65,Y0+2.6
 posts([SX0+.15],SY0+.15,2.35);posts([SX0+.15],SY1-.15,2.6);posts([X0-.12],SY0+.15,2.5)
 axis((SX0+SX1)/2,SY1,0)   # pent awning: high at the back (y1), low at the front
 awning(-(SX1-SX0)/2-.1,(SX1-SX0)/2,3.0,SY1-SY0+.15,.75,None,True,False)
 box(0,-(SY1-SY0)+.15,2.25,SX1-SX0+.2,.14,.14,wood);box(0,-.1,2.9,SX1-SX0,.14,.14,wood)
 herbs(-.4,-(SY1-SY0)+.3,2.15,6,.4,['c86a8a','e8d8b0','7aa83a','f0e0a0','b84a6a'])
 for x in [-1.6,1.55]:box(x,-(SY1-SY0)+.15-.25,2.05,.05,.5,.05,iron)
 axis()
 # tiers of fruit crates along the front and down the west side
 for i,k in enumerate(['apple','green','apple','orange','pear']):
  x=SX0+.45+i*.66;crate(x,SY0+.55,0,.6);crate(x,SY0+.95,.42,.55)
  for j in range(16):gem(x+rr(-.22,.22),SY0+.55+rr(-.22,.22),.56+rr(0,.05),.07,pick(GOODS[k]))
  for j in range(12):gem(x+rr(-.2,.2),SY0+.95+rr(-.2,.2),.92+rr(0,.05),.07,pick(GOODS[('orange','apple','green','pear','apple')[i]]))
 box((SX0+SX1)/2,SY0+1.55,.55,SX1-SX0-.4,.5,1.1,oak);box((SX0+SX1)/2,SY0+1.55,1.12,SX1-SX0-.3,.6,.06,wood)
 goods_row(SX0+.3,SX1-.4,SY0+1.85,1.15,['veg','green','pear','orange'],.55)
 place("counter",(SX0+SX1)/2,SY0+.9,SX1-SX0,1.5)
 for i in range(3):cyl(SX0+.6+i*1.1,SY1-.4,.35,.32,.7,pick(GOODS['pot']),14,1.15);flowers(SX0+.6+i*1.1,SY1-.4,.85,.55)
 # ---- east ground floor (+x) behind the long stall: stone, a shuttered shop opening, hanging herbs
 axis(X1,CY,1)
 ashlar(D,0,FL,[(-2.9,1.3,.95,2.55)])
 for k in [-1,1]:quoins(k*D/2,0,FL,-k)
 box(-.8,-.03,1.75,4.2,.06,1.6,'4a2e1e')
 for z in [1.35,1.95]:box(-.8,-.2,z,4.0,.36,.05,oak);goods_row(-2.8,1.2,-.04,z+.025,['jar','parcel','bread','jar'],.34)
 for x in [-2.9,1.3]:box(x,-.12,1.75,.18,.24,1.7,wood)
 for x in [-D/2+.25,-1.9,.4,D/2-.25]:corbel(x,FL,J,.75)
 # long stall along the east side under the house awning
 axis(X1,CY,1)
 stall_bay(-D/2-.15,1.6,0,2.35,3.05,2.35,['cheese','bread','cheese','parcel','jar','bread'],P('drape')) if False else None
 axis()
 LX0,LX1,LY0,LY1=X1,X1+2.2,Y0-.25,Y1-.6
 axis(LX1-.15,(LY0+LY1)/2,1)   # front of the stall faces +x
 L=LY1-LY0
 posts(list(np.linspace(-L/2+.1,L/2-.1,4)),0,2.4)
 box(0,0,2.33,L+.2,.14,.14,wood)
 counter(-L/2+.25,L/2-.25,.92,.62,P('drape'),['cheese','bread','cheese','parcel','jar','bread'],.7)
 herbs(-1.0,.12,2.2,6,.34);sack_hang(L/2-.5,.12,2.2);sack_hang(-L/2+.55,.12,2.2,'e8d8b0');sack_hang(.9,.12,2.2)
 for x in [-L/2+.1,L/2-.1]:box(x,-.25,2.25,.05,.5,.05,iron);lamp(x,-.5,1.85)
 axis(X1+J,(LY0+LY1)/2,1);awning(-L/2-.1,L/2+.1,FL+.1,2.35+.1-J,FL+.1-2.4+.05,None,True,False)
 # ---- east upper floor: jetty, an arched window with flowers, the upper door on its landing under a slate hood
 axis(X1+J,(UY0+Y1)/2,1);UD=Y1-UY0
 joists(UD,FL,14,0)
 upper(UD,FL+.25,H,[-UD/2,-2.5,-.8,.9,2.2,UD/2],[(-UD/2,-2.5,1),(-.8,-1.6,0),(.9,1.6,1)],False)
 mid_rail(UD,FL+1.05)
 window(-1.65,FL+1.35,.6,'lead',True);fbox(-1.65,FL+.72,1.2,4,3)
 DX2=1.55
 side_door(DX2,.95,1.95,FL+.2,None)   # upper loft door: seen, not walked to
 slate_hood(DX2,1.55,FL+2.35,1.0)
 for k in [-1,1]:lamp(DX2+k*.8,-.45,FL+1.6)
 box(0,-.28,H-.12,UD+.5,.16,.14,iron);cyl(UD/2-.2,-.32,(FL+H)/2,.07,H-FL-.2,iron,8)
 # cross gable on the east slope with an arched window
 GW,GH,GS,GY=3.4,1.5,.95,-1.35
 xf=UX1-.12;axis(xf,GY,1)
 box(0,.9,H+GH/2,GW,1.8,GH+.1,wall)
 for k in [-1,1]:box(k*(GW/2-.05),-.08,H+GH/2,.18,.2,GH,wood)
 box(0,-.1,H+GH-.05,GW+.1,.22,.2,wood);box(0,-.1,H+.08,GW+.1,.22,.2,wood)
 kgable(GW,H+GH,GS*GW/2,.12)
 window(0,H+.72,.5,'lead',False);fbox(0,H+.2,.9,3,1)
 gl=xf+.5-RCX;axis(xf+.5-gl/2,GY,1);roof(GW+.2,gl,H+GH-.02,GS,.32);flare(GW+.2,gl,H+GH-.02,.35,.5)
 finial(0,-gl/2-.05,H+GH-.02+GS*(GW+.2)/2+.22,.9)
 # ---- the open cloth hall behind the house (east-back corner), plank deck, posts, big striped canvas roof
 axis()
 HX0,HX1,HY0,HY1=X0+1.0,X1+2.35,Y1-.6,Y1+3.0
 plank_deck(HX0,HX1,HY0+.1,HY1,.28)
 for x in [HX1-.12]:
  for y in [HY0+.6,(HY0+HY1)/2+.4,HY1-.12]:box(x,y,1.4,.18,.18,2.8,wood);place("post",x,y,.3,.3)
 for x in [HX0+.12,(HX0+HX1)/2]:box(x,HY1-.12,1.5,.18,.18,3.0,wood);place("post",x,HY1-.12,.3,.3)
 tent_roof(HX0-.1,HX1+.15,HY0,HY1+.15,2.6,.75,P('stripe'),'y')
 box(HX1-.12,(HY0+HY1)/2,2.7,.14,HY1-HY0,.14,wood);box(HX0-.1,(HY0+HY1)/2,2.7,.14,HY1-HY0,.14,wood)
 # tables of cloth bolts and rugs hung on rails
 for y in [HY0+1.0,HY0+2.4]:
  box(HX1-1.0,y,.75,1.2,.9,.06,oak)
  for k in [-1,1]:box(HX1-1.0+k*.5,y,.52,.08,.8,.45,wood)
  for i in range(4):st.beam((HX1-1.55,y-.3+i*.2,.9),(HX1-.45,y-.3+i*.2,.9),.09,pick(GOODS['cloth']),10)
  for i in range(3):st.beam((HX1-1.45,y-.2+i*.2,1.08),(HX1-.55,y-.2+i*.2,1.08),.08,pick(GOODS['cloth']),10)
  place("table",HX1-1.0,y,1.3,1.0)
 axis(HX0+2.0,HY1-.2,2);box(0,0,2.25,3.6,.06,.06,wood);rugs(0,-.05,2.25,4,.72,1.4)
 axis(HX0+.1,(HY0+HY1)/2,3);box(0,0,2.25,3.0,.06,.06,wood);rugs(0,-.05,2.25,3,.75,1.3)
 axis()
 for i in range(4):cyl(HX0+.9+i*.7,HY0+1.6,.62,.18,.7,pick(GOODS['cloth']),10)
 # ---- back (+y) and west (-x) of the house: stone and timber, windows, the back door (finished for the turning camera)
 axis(CX,Y1,2)
 ashlar(W,0,FL,[(-1.6,-.4,0,2.4)])
 for k in [-1,1]:quoins(k*W/2,0,FL,-k)
 side_door(-1.0,.95,2.0,0,'back')
 window(1.3,1.65,.55,'roof',True)
 upper(UL,FL,H,[-UL/2,-1.3,1.3,UL/2],[(-UL/2,-1.3,1),(UL/2,1.3,1)])
 mid_rail(UL,FL+1.05);gable_timbers(UL,H,S*UL/2)
 for x in [-1.6,1.6]:window(x,FL+1.4,.55,'lead',True)
 window(0,H+1.1,.42,'lead',False)
 axis(X0,CY,3)
 ashlar(D,0,FL,[]);window(-1.6,1.65,.55,'roof',True);window(1.4,1.65,.55,'roof',True)
 upper(D,FL,H,[-D/2,-1.6,0,1.6,D/2],[(-D/2,-1.6,1),(1.6,D/2,0)])
 mid_rail(D,FL+1.05)
 for x in [-2.3,.8]:window(x,FL+1.4,.55,'lead',True);fbox(x,FL+.72,1.1,3,2)
 # ---- chimney: pale stone through the east slope, iron cage cap
 axis();stone_chimney(RCX+1.35,Y1-1.25,H,top+.35,.95)
 # moss and rough stones on the seen walls, ivy at the front corner
 axis(CX,Y0,0)
 for j in range(6):flowers(W/2-.1+.05*sin(j),-.25,.35+j*.3,.42)
 axis()
 # ---- yard: loose props of the painting (each its own asset), [prop, x, y, quarter turns] in the site frame
 return dict(plot=dict(w=19.0,d=10.5,surf='brick',edge='kerb',gate='front',apron='cobble'),
  yard=[('fruit-crates',SX0-.55,SY0+.2,0),('flower-crate',X0+.35,Y0-1.95,0),('flower-crate',DX-1.8,Y0-2.0,0),('grain-sacks',DX+1.75,Y0-1.35,0),
   ('barrel',DX+2.55,Y0-.95,0),('crate-stack',DX+2.45,Y0-1.95,0),('chalkboard',X1+1.6,Y0-1.4,0),('barrel',X1+2.85,Y1+.1,0),
   ('barrel',SX0-.4,SY0+1.5,0),('herb-pots',SX0+.4,SY0-.75,0),('grain-sacks',X1+2.9,Y0+.6,1),('crate-stack',HX1+.6,HY1-.5,1)])
# ================================================================== loose yard props (per town set, see PROPS)
def p_fruit_crates():
 axis()
 for i,(x,y,k) in enumerate([(-.35,0,'apple'),(.35,0,'orange'),(0,.55,'green')]):
  crate(x,y,0,.62)
  for j in range(16):gem(x+rr(-.22,.22),y+rr(-.22,.22),.56+rr(0,.05),.07,pick(GOODS[k]))
 place("crate",0,.2,1.4,1.3)
def p_flower_crate():
 axis();crate(0,0,0,.6);bush(0,0,.55,.7,3);place("crate",0,0,.65,.65)
def p_grain_sacks():
 axis();sack(0,0,.34);sack(.45,.2,.3);sack(-.1,.45,.28);st.sack_lying(.2,-.35,0,.18,.55,.3);place("sack",.15,.1,1.0,.9)
def p_barrel():axis();barrel(0,0,1.05);cyl(0,0,1.1,.3,.06,oak,12)
def p_crate_stack():
 axis();crate(0,0,0,.72);crate(.05,0,.58,.55,0);crate(.75,.1,0,.6,0);place("crate",.35,0,1.4,.8)
def p_chalkboard():
 axis()
 for k in [-1,1]:box(0,k*.2,.55,.62,.05,1.15,wood,0,-k*.35)
 box(0,-.23,.6,.5,.03,.8,'2f3a33')
 for i in range(3):box(0,-.25,.75+i*.15,.3-.06*i,.01,.03,'e8e4d8')
 place("sign",0,0,.65,.5)
def p_herb_pots():
 axis()
 for i,(x,y) in enumerate([(-.3,0),(.3,.05),(0,.4)]):cyl(x,y,.22,.22,.44,pick(GOODS['pot']),14,1.2);flowers(x,y,.55,.45)
 place("pot",0,.15,.4)
# ================================================================== shared pieces for the town markets
def hip(cx,cy,z,w,d,h,tile=.34):
 """hipped roof of curved clay shingles (the Hotel V5 tile) on all four slopes, hip and ridge caps, eave boards and fascia"""
 m=min(w,d)/2;k=h/m;n=ceil(m/tile);b=m/n
 for j in range(n):
  u=(j+.5)*b
  for sd in range(4):
   L=(w if sd%2==0 else d)-2*u;cnt=max(1,ceil(L/tile));a=L/cnt
   for i in range(cnt):
    q=-L/2+(i+.5)*a+(a/2 if j%2 and i<cnt-1 else 0)
    if j%2 and i==cnt-1:continue
    c=pick(red)
    if sd==0:box(cx+q,cy-d/2+u,z+k*u+.148,a+.038,b-.009,.108,c,0,k-.12)
    elif sd==2:box(cx-q,cy+d/2-u,z+k*u+.148,a+.038,b-.009,.108,c,0,-(k-.12))
    elif sd==1:box(cx+w/2-u,cy+q,z+k*u+.148,b-.009,a+.038,.108,c,-(k-.12),0)
    else:box(cx-w/2+u,cy-q,z+k*u+.148,b-.009,a+.038,.108,c,k-.12,0)
 for sx in [-1,1]:
  for sy in [-1,1]:
   x1,y1=cx+sx*(w/2-m),cy+sy*(d/2-m);st.beam((cx+sx*w/2,cy+sy*d/2,z+.12),(x1,y1,z+h+.18),.11,RIDGE[3],6)
 if w>=d:box(cx,cy,z+h+.2,w-2*m+.3,.3,.22,RIDGE[3])
 else:box(cx,cy,z+h+.2,.3,d-2*m+.3,.22,RIDGE[3])
 for sd,(px,py,ww,dd) in enumerate([(cx,cy-d/2,w,.2),(cx+w/2,cy,.2,d),(cx,cy+d/2,w,.2),(cx-w/2,cy,.2,d)]):
  box(px,py,z-.02,ww+.2,dd,.24,dark);box(px,py,z-.16,ww+.25,dd+.04 if dd<1 else dd+.25,.07,oak)
def tri_courses(L,z,rise,cols,course=.3,joint=True,dy=-.04,depth=.12):
 """gable triangle filled with courses (stone blocks or horizontal boards) clipped to the slope"""
 zz=z;i=0
 while zz<z+rise-.08:
  hh=min(course*rr(.9,1.1),z+rise-zz);half=L/2*(1-(zz+hh-z)/rise)
  if half<.1:break
  if joint:
   x=-half-(rr(.1,.3) if i%2 else 0)
   while x<half:
    w=rr(.45,.8);a,b=max(x,-half),min(x+w,half)
    if b-a>.08:box((a+b)/2,dy,zz+hh/2,b-a-.025,depth,hh-.025,pick(cols))
    x+=w
  else:box(0,dy,zz+hh/2,2*half,depth,hh-.015,pick(cols))
  zz+=hh;i+=1
def pent_roof(x0,x1,depth,z_hi,slope,tile=.34,cols=None):
 """lean-to roof on the wall plane: rafters, curved shingles from the wall (y=0, z_hi) down to -depth, fascia, front beam"""
 cols=cols or red;L=x1-x0;xc=(x0+x1)/2;z_lo=z_hi-slope*depth
 box(xc,-depth+.2,z_lo-.08,L,.2,.22,wood)
 for x in np.linspace(x0+.1,x1-.1,max(3,round(L/1.1))):box(x,-depth/2,(z_hi+z_lo)/2-.14,.12,depth,.14,wood,0,slope)
 n=ceil(L/tile);m=ceil(depth/tile);a=L/n;b=depth/m
 for i in range(n):
  for j in range(m+i%2):
   v=-(j+.5-i%2*.5)*b;h=b
   if i%2 and j in (0,m):h=b/2;v+=(b/4 if j==0 else -b/4)
   box(x0+(i+.5)*a,v,z_hi+slope*v+.06,a+.038,h-.009,.108,pick(cols),0,slope-.1)
 box(xc,-depth-.02,z_lo-.02,L+.1,.14,.2,dark);box(xc,-depth-.1,z_lo-.1,L+.1,.04,.08,edge)
 box(xc,-.08,z_hi+.12,L+.1,.2,.16,wood)
def side(i,x0,x1,y0,y1):
 """axis on wall i of the rectangle: 0 front (-y), 1 east (+x), 2 back (+y), 3 west (-x); returns its length"""
 cx,cy=(x0+x1)/2,(y0+y1)/2
 [lambda:axis(cx,y0,0),lambda:axis(x1,cy,1),lambda:axis(cx,y1,2),lambda:axis(x0,cy,3)][i]()
 return (x1-x0) if i%2==0 else (y1-y0)
def arcade(L,n,z_spring,pier=.55,depth=.5,pointed=False,top=None,cols=None,inner=1.6):
 """open stone arcade on the wall plane: n arches on piers, voussoirs, a spandrel wall up to `top`; returns bay centres"""
 cols=cols or rock;bw=(L-pier*(n+1))/n;r=bw/2;top=top or z_spring+r+.6;xs=[]
 for i in range(n+1):
  x=-L/2+pier/2+i*(bw+pier)
  box(x,-depth/2+.05,z_spring/2,pier,depth,z_spring,pick(cols));box(x,-depth/2+.02,z_spring-.08,pier+.12,depth+.08,.16,pick(cols))
  box(x,-depth/2+.05,.12,pier+.14,depth+.1,.24,pick(cols));place("post",x,-depth/2,pier,depth)
 for i in range(n):
  xc=-L/2+pier+r+i*(bw+pier);xs.append(xc);k=13
  for j in range(k):
   a=j*pi/k+.01;b=(j+1)*pi/k-.01
   rise=(lambda t:r*sin(t)*(1.35 if pointed else 1))
   p=[(xc+rad*cos(t),z_spring+(rise(t)*rad/r)) for rad,t in [(r,a),(r+.34,a),(r+.34,b),(r,b)]]
   solid(*[[(u,yy,v) for u,v in p] for yy in [-depth+.02,-.02]],pick(cols))
  # spandrel fill between arch and top, in coursed blocks
  zs=z_spring;hh=.3
  while zs<top-.02:
   z1=min(zs+hh,top)
   for sgn in [-1,1]:
    # width of the arch opening at this height
    zm=(zs+z1)/2-z_spring;h_=r*(1.35 if pointed else 1)+.34
    half=0 if zm>=h_ else (r+.34)*sqrt(max(0,1-(max(0,zm)/h_)**2))
    a,b=(xc+half,xc+r+pier/2) if sgn>0 else (xc-r-pier/2,xc-half)
    if b-a>.05:box((a+b)/2,-depth/2,(zs+z1)/2,b-a-.02,depth,z1-zs-.02,pick(cols))
   zs=z1
 box(0,-depth/2,top+.09,L+.2,depth+.14,.18,pick(cols))
 return xs,r
def brick(L,z0,z1,holes=(),cols=('9a4a32','a85638','8c4430','b0603e','93503a'),mortar=None):
 """brick courses (stretcher bond) on the wall plane"""
 z=z0;i=0
 while z<z1-.03:
  hh=min(.16,z1-z);x=-L/2-(.14 if i%2 else 0)
  while x<L/2:
   a,b=max(x,-L/2),min(x+.28,L/2)
   if b-a>.05 and not any(a<x1 and b>x0 and z<zz1 and z+hh>zz0 for x0,x1,zz0,zz1 in holes):box((a+b)/2,-.03,z+hh/2,b-a-.02,.08,hh-.02,pick(cols))
   x+=.28
  z+=hh;i+=1
def boards(L,z0,z1,holes=(),cols=None,vertical=True):
 """plank cladding on the wall plane (vertical boards with battens, or horizontal weatherboards)"""
 cols=cols or [oak,'8a5a36','7a4e30',wood]
 if vertical:
  n=max(2,round(L/.24))
  for i in range(n):
   a,b=-L/2+i*L/n,-L/2+(i+1)*L/n;segs=[(z0,z1)]
   for x0,x1,zz0,zz1 in holes:
    if a<x1 and b>x0:segs=[q for s0,s1 in segs for q in ((s0,min(s1,zz0)),(max(s0,zz1),s1)) if q[1]-q[0]>.05]
   for s0,s1 in segs:box((a+b)/2,-.04,(s0+s1)/2,b-a-.015,.06,s1-s0,pick(cols))
 else:
  z=z0
  while z<z1-.03:
   hh=min(.24,z1-z);box(0,-.04,z+hh/2,L,.07,hh-.01,pick(cols),0,0);z+=hh
def round_arch_door(x,w=1.5,h=2.4,lvl=0,stone=None,trig='main',steps=0):
 stone=stone or rock;r=w/2;trigger(trig,x,-.62)
 for k in [-1,1]:
  for i in range(6):box(x+k*(r+.17),-.1,lvl+(i+.5)*(h-r-lvl)/6,.34,.3,(h-r-lvl)/6-.02,pick(stone))
 for i in range(11):
  a=i*pi/11+.01;b=(i+1)*pi/11-.01
  p=[(x+rad*cos(t),h-r+rad*sin(t)) for rad,t in [(r,a),(r+.34,a),(r+.34,b),(r,b)]]
  solid(*[[(u,j,v) for u,v in p] for j in [.06,-.26]],pick(stone))
 arch(x,-.04,h-r,r,.12,dark)
 for i in range(7):u=-r+(i+.5)*w/7;hh=h-r-lvl+sqrt(max(0,r*r-u*u))-.04;box(x+u,-.14,lvl+hh/2,w/7-.012,.08,hh,pick([oak,'965027','ae6532']))
 for z in [lvl+.55,lvl+1.5]:box(x,-.2,z,w*.9,.05,.09,iron)
 cyl(x+r*.55,-.26,lvl+1.1,.07,.03,brass,10)
 for i in range(steps):
  hgt=lvl-i*lvl/steps;yy=-.3-i*.4;t=w+.7
  place("step",x,yy-.2,t,.42,hgt);box(x,yy-.2,hgt/2,t,.41,hgt,pick(stone[1:]))
def flagpole(x,y,z,h,c,w=.9,hh=.6,c2=None):
 """pole with a pennant / swallow-tail flag (cloth fx)"""
 cyl(x,y,z+h/2,.05,h,wood,8);gem(x,y,z+h+.05,.08,gold);f0=cloth_begin()
 solid(*[[(x,y+q,z+h-.08),(x,y+q,z+h-.08-hh),(x+w,y+q,z+h-.08-hh*.55),(x+w*.78,y+q,z+h-.08-hh*.45),(x+w,y+q,z+h-.08)][::1] for q in [-.015,.015]],c)
 if c2:box(x+w*.35,y,z+h-.08-hh*.5,w*.25,.035,hh*.92,c2)
 cloth_end(f0,x+w/2,y,z+h-.08,w,hh)
def shutters_pair(x,z,w,h,c):
 for k in [-1,1]:
  u=x+k*(w/2+.22);box(u,-.1,z,.42,.08,h,c)
  for j in range(3):box(u,-.15,z-h/2+(j+.5)*h/3,.38,.03,.05,dark)
def sq_window(x,z,w=.8,h=1.1,shut=None,bars=False):
 """square sash window with frame, sill, lintel, glazing bars; optional shutters"""
 box(x,-.08,z,w+.24,.12,h+.24,dark);box(x,-.12,z,w+.1,.1,h+.1,oak);box(x,-.16,z,w,.06,h,'ffdf68')
 box(x,-.2,z,.05,.04,h,'743718');box(x,-.2,z,w,.04,.05,'743718')
 if bars:
  for k in [-1,1]:box(x+k*w/4,-.2,z,.03,.03,h,iron)
 box(x,-.2,z-h/2-.1,w+.36,.3,.1,pick(rock));box(x,-.14,z+h/2+.12,w+.32,.2,.14,pick(rock))
 if shut:shutters_pair(x,z,w,h,shut)
def clock(x,z,r=.55):
 disc(x,-.1,z,r+.12,gold,.06,28);disc(x,-.14,z,r,'ece4d0',.05,28)
 for i in range(12):a=i*tau/12;box(x+r*.82*cos(a),-.18,z+r*.82*sin(a),.06,.02,.06,dark)
 box(x+.12,-.19,z+.12,.04,.02,.34,dark,0,0);box(x+.15,-.19,z,.3,.02,.04,dark)
def gallery(L,z,depth=1.0,rail=.95,posts_n=None,cols=None):
 """timber gallery on brackets along the wall plane: plank floor, turned balusters, hand rail, roof posts left to caller"""
 n=max(4,round(L/.4))
 box(0,-depth/2,z,L,depth,.12,oak)
 for i in range(n+1):x=-L/2+i*L/n;cyl(x,-depth+.06,z+rail/2,.035,rail,wood,6)
 box(0,-depth+.06,z+rail,L+.06,.1,.08,oak)
 for i in range(int(L/1.2)+1):x=-L/2+i*L/max(1,int(L/1.2));box(x,-depth/2,z-.35,.12,depth,.12,wood,0,-.55)
def fish_icon(x,y,z,s=1.0,c='c9d4da'):
 """fish emblem on a plane facing -y"""
 pts=[(x-.5*s,z),(x-.2*s,z+.22*s),(x+.25*s,z+.16*s),(x+.42*s,z),(x+.25*s,z-.16*s),(x-.2*s,z-.22*s)]
 solid([(u,y+.02,v) for u,v in pts],[(u,y-.02,v) for u,v in pts],c)
 solid([(x+.38*s,y+.02,z),(x+.62*s,y+.02,z+.2*s),(x+.62*s,y+.02,z-.2*s)],[(x+.38*s,y-.02,z),(x+.62*s,y-.02,z+.2*s),(x+.62*s,y-.02,z-.2*s)],c)
 gem(x-.32*s,y-.04,z+.05*s,.04*s,dark)
def haven():
 """Phalfren harbour (saltHaven, merchants): the fish market on the quay. One long whitewashed hall with its long side to the
 street (ridge along x, not the front gable of Fernvale), on a plank boardwalk over piles; a slate lean-to arcade along the
 whole front sheltering fish counters on ice; blue-grey painted timbers, blue slate roof with two dormers; on the east gable
 a loft door with a hoist beam, block and tackle and a hanging crate (signature); a fish weathervane; blue and white awnings
 over the open west stall; a big board sign with a fish."""
 palette(tiles=['2f5a7a','3a6a8a','28506e','44749a','35607e'],ridge=['2a4c66','34607e','3e6c8c','1f3a50'],wood='3e4e5c',oak='5e7284',dark='26303a',
  wall='f2eee4',rock='c4bcae d0c9bb b8b0a2 dbd4c6 aca496'.split(),stripe=['2c5a82','e6e0cc'],banner='2c5a82',shutter=['3a6a8a','2f5a7a','44749a','28506e'],drape='2c5a82')
 R.seed(71);rand.seed(71)
 X0,X1,Y0,Y1=-5.6,5.6,-2.4,3.0;W,D=X1-X0,Y1-Y0;CX,CY=0,(Y0+Y1)/2
 DK,FL,H,S=.42,3.6,4.3,.72          # deck height, loft floor, eave, slope
 # ---- boardwalk on piles: under the hall and out in front of it
 axis();BY0=Y0-3.0
 for i in range(int(W/.32)+2):
  x=X0-.6+i*.32
  if x>X1+.6:break
  box(x,(BY0+Y1+.4)/2,DK-.03,.3,Y1+.4-BY0,.06,pick([oak,'8a7a68','7a6a58','968676']))
 for x in np.linspace(X0-.5,X1+.5,7):
  for y in [BY0+.15,Y0-1.2,Y1+.25]:cyl(x,y,DK/2-.05,.13,DK+.1,'5a4a3a',10)
 box(CX,BY0+.05,DK-.12,W+1.2,.14,.2,'5a4a3a')
 place("floor",CX,(BY0+Y1)/2,W+1.2,Y1-BY0,DK/1.109)
 for i in range(2):box(CX,BY0-.25-i*.35,(DK-i*.2)/2,2.4,.36,DK-i*.2,pick(['8a7a68','7a6a58']));place("step",CX,BY0-.25-i*.35,2.4,.36,(DK-i*.2)/1.109)
 # ---- body: whitewash on a low stone footing
 wallbox(CX,CY,DK+(H-DK)/2,W,D,H-DK);place("wall",CX,CY,W+.3,D+.3)
 for i in range(4):
  L=side(i,X0,X1,Y0,Y1);plinth(L,DK+.45)
  xs=[-L/2+.1]+list(np.linspace(-L/2,L/2,max(3,round(L/1.6))+1)[1:-1])+[L/2-.1]
  for x in xs:box(x,-.08,(DK+H)/2+.2,.2,.2,H-DK-.4,wood)
  box(0,-.09,H-.1,L+.2,.22,.2,wood);box(0,-.09,FL,L+.1,.2,.16,wood);box(0,-.09,DK+.55,L+.1,.2,.16,wood)
 # ---- roof: ridge along x, two front dormers, gables east and west
 axis(CX,CY,1);RW=D+.2;roof(RW,W+.9,H+.02,S,.34)
 top=H+.02+S*RW/2
 for k in [-1,1]:
  axis(X1 if k>0 else X0,CY,1 if k>0 else 3);kgable(D,H,S*D/2,.12);gable_timbers(D,H,S*D/2)
 for dx in [-2.6,2.6]:
  axis(dx,Y0+.9,0);dormer(0,0,H-.25,'roof');axis(dx,Y0+.85,0);roof(2.2,1.9,H-.25+1.32-.38,.95,.28)
 axis();box(CX,CY,top+.4,W+1.1,.3,.24,oak)
 # fish weathervane on the ridge
 cyl(1.5,CY,top+1.0,.04,1.3,iron,6)
 for a in range(4):box(1.5+.25*cos(a*pi/2),CY+.25*sin(a*pi/2),top+1.0,.5 if a%2==0 else .04,.04 if a%2==0 else .5,.03,iron)
 axis(1.5,CY,0);fish_icon(0,0,top+1.6,.9,gold);axis()
 stone_chimney(-3.6,CY+1.2,H,top+.6,.85,cap='pot')
 # ---- front: shop openings with fish counters inside, doors
 axis(CX,Y0,0)
 for x in [-3.6,3.6]:
  box(x,-.03,DK+1.55,2.4,.06,1.7,'3a2a20');box(x,-.15,DK+.98,2.6,.36,.1,oak)
  goods_row(x-1.15,x+1.15,-.02,DK+1.03,['fish','fish','jar','fish'],.32)
  box(x,-.12,DK+2.55,2.7,.22,.18,wood)
  for k in [-1,1]:box(x+k*1.3,-.1,DK+1.6,.16,.2,1.95,wood)
 round_arch_door(0,1.6,DK+2.45,DK,None,'main')
 for k in [-1,1]:lamp(k*1.25,-.45,DK+2.1)
 for x in [-1.6,1.6]:sq_window(x,FL+.35,.55,.7,P('shutter')[0])
 # board sign above the door, fish on it
 box(0,-.2,H-.55,3.2,.1,.75,P('banner'));box(0,-.24,H-.55,3.35,.06,.88,oak)
 fish_icon(0,-.3,H-.55,1.1,'d8dfe3')
 # ---- the lean-to arcade over the boardwalk: slate roof on posts, fish counters, crates
 axis(CX,Y0,0);AD=2.75
 posts(list(np.linspace(-W/2+.15,W/2-.15,6)),-AD,2.62,None,False)
 pent_roof(-W/2-.2,W/2+.2,AD+.25,3.55,.33)
 counter(-W/2+.4,-1.6,.95,.7,None,['fish','fish','jar'],-AD+.85)
 counter(1.6,W/2-.4,.95,.7,None,['fish','fish','parcel'],-AD+.85)
 for x in [-W/2+.15,W/2-.15]:box(x,-AD-.25,2.6,.05,.5,.05,iron);lamp(x,-AD-.5,2.25)
 herbs(-3.3,-AD+.2,2.75,5,.4,['c9d4da','a8b4bc','93a2ad']);herbs(3.3,-AD+.2,2.75,5,.4,['c9d4da','a8b4bc','d8c8a0'])
 # ---- east gable (+x): loft door, hoist beam, block and tackle, hanging crate (signature)
 axis(X1,CY,1)
 side_door(-1.4,1.0,2.1,DK,'side')
 sq_window(1.2,DK+1.6,.7,.9,P('shutter')[1])
 box(0,-.1,FL+.9,1.1,.1,1.5,dark)
 for i in range(5):box((i-2)*.2,-.16,FL+.9,.18,.07,1.42,pick([oak,'8a7a68']))
 box(0,-.18,FL+1.75,1.4,.24,.2,wood)
 box(0,-1.2,H+.9,.26,2.6,.26,wood);box(0,-2.4,H+.75,.3,.3,.3,wood)
 st.beam((0,-.1,H-.4),(0,-1.6,H+.8),.08,wood)
 cyl(0,-2.35,H+.4,.12,.28,wood,10);box(0,-2.35,H+.05,.03,.03,1.2,'b8a47a');box(0,-2.35,H-1.3,.03,.03,1.5,'b8a47a')
 crate(0,-2.35,H-2.6,.7)
 # ---- west gable (-x): open fish stall under blue awnings
 axis(X0,CY,3)
 awning(-D/2+.2,D/2-.2,FL-.2,1.6,.6)
 box(0,-.03,DK+1.4,D-1.0,.06,1.5,'3a2a20')
 counter(-D/2+.5,D/2-.5,.95,.6,None,['fish','jar','fish','parcel'],-.75)
 for x in [-D/2+.3,D/2-.3]:box(x,-1.6,(DK+FL-.75)/2,.14,.14,FL-.75-DK,wood)
 sq_window(0,FL+.4,.5,.6)
 # ---- back
 axis(CX,Y1,2)
 for x in [-3.5,-1.2,1.2,3.5]:sq_window(x,DK+1.6,.7,.9,P('shutter')[2])
 side_door(4.6,.95,2.0,DK,'back')
 axis()
 return dict(plot=dict(w=17.0,d=12.0,surf='plank',edge='rope',gate='front',apron='plank'),
  yard=[('net-rack',X0-1.8,Y0-1.0,1),('rowboat',X1+2.0,Y1-1.2,1),('fish-crates',-1.8,BY0-1.1,0),('fish-crates',2.3,BY0-1.0,0),
   ('rope-coil',X1+.9,BY0-.4,0),('lobster-pots',X1+1.8,Y0-1.0,0),('lobster-pots',X0-1.0,Y1+.8,0),('rope-coil',X0-1.0,BY0-.6,0)])
def p_net_rack():
 axis()
 for x in [-1.3,0,1.3]:box(x,0,1.0,.1,.1,2.0,'6a5a48');box(x,0,.08,.3,.3,.16,pick(rock))
 box(0,0,1.95,2.8,.1,.1,'6a5a48')
 for i in range(14):
  x=-1.25+i*.19
  for j in range(7):z=1.9-j*.24-.08*sin(i*.6);box(x,.02,z,.012,.012,.25,'8a8270')
  box(x,.02,1.9-.12*sin(i*.6),.19,.012,.012,'8a8270')
 for j in range(7):box(0,.02,1.9-j*.24-.05,2.5,.012,.012,'8a8270')
 for i in range(5):gem(-1.0+i*.5,-.03,1.12-.1*(i%2),.07,pick(['e0a030','d8d0c0','c04030']))
 place("rack",0,0,2.9,.4)
def p_rowboat():
 """an upturned rowboat on two trestles"""
 axis()
 for x in [-.9,.9]:
  for k in [-1,1]:box(x,k*.35,.35,.08,.08,.75,wood,0,-k*.35)
  box(x,0,.7,.12,.9,.1,wood)
 L,Bm=3.4,1.2
 for i in range(12):
  t0,t1=i/12,(i+1)/12
  def hull(t,side_,lvl):
   x=-L/2+L*t;w=Bm/2*sin(pi*(0.08+0.84*t))*(1-lvl*.35);z=.78+lvl*.42
   return (x,side_*w,z)
  for s_ in [-1,1]:
   for lv in range(3):
    c=pick(['8a5a36','7a4e30',P('banner'),'e6e0cc']) if lv==1 else pick(['8a5a36','7a4e30','6a4228'])
    a,b,c2,d2=hull(t0,s_,lv/3),hull(t1,s_,lv/3),hull(t1,s_,(lv+1)/3),hull(t0,s_,(lv+1)/3)
    if s_>0:face(c,a,b,c2,d2)
    else:face(c,d2,c2,b,a)
 box(0,0,1.22,L*.92,.12,.06,'5a3a22')
 for k in [-1,1]:box(k*.2,.75,.12,2.2,.08,.05,oak,0,0)
 place("boat",0,0,L,1.3)
def p_fish_crates():
 axis()
 for i,(x,y,z) in enumerate([(-.35,0,0),(.35,0,0),(0,.05,.5)]):
  crate(x,y,z,.62)
  box(x,y,z+.5,.5,.5,.04,'dfe8ec')
  for j in range(6):gem(x+rr(-.2,.2),y+rr(-.2,.2),z+.56,.06,pick(GOODS['fish']));box(x+rr(-.15,.15),y+rr(-.15,.15),z+.56,.32,.07,.05,pick(GOODS['fish']))
 place("crate",0,0,1.35,.7)
def p_rope_coil():
 axis();barrel(0,0,.95)
 for j in range(4):
  for i in range(16):a,b=i*tau/16,(i+1)*tau/16;r=.28+j*.0;st.beam((.75+r*cos(a),.1+r*sin(a),.06+j*.08),(.75+r*cos(b),.1+r*sin(b),.06+j*.08),.04,'b8a47a',5)
 place("rope",.75,.1,.35)
def p_lobster_pots():
 axis()
 for i,(x,y,z) in enumerate([(-.3,0,0),(.32,.05,0),(0,.1,.48)]):
  for k in range(7):
   a=k*pi/6
   st.beam((x-.28,y+.25*cos(a),z+.25*sin(a)*.9+.02),(x+.28,y+.25*cos(a),z+.25*sin(a)*.9+.02),.015,'9a7a50',4)
  for e in [-.28,0,.28]:
   for k in range(8):a,b=k*pi/7,(k+1)*pi/7;st.beam((x+e,y+.25*cos(a),z+.25*sin(a)*.9),(x+e,y+.25*cos(b),z+.25*sin(b)*.9),.02,'7a5a38',4)
  box(x,y,z+.02,.58,.52,.03,'7a5a38')
 gem(.55,-.2,.1,.1,'e0a030');place("pots",0,.05,1.1,.6)
def hoist(x,z,out=1.6,load='barrels'):
 """hoist beam out of a loft door on the wall plane: beam, brace, pulley, rope and a hanging load"""
 box(x,-out/2,z,.24,out+.4,.24,wood);box(x,-out-.1,z-.05,.28,.28,.32,wood)
 st.beam((x,-.05,z-1.1),(x,-out*.7,z-.1),.07,wood)
 cyl(x,-out,z-.3,.1,.22,wood,10);box(x,-out,z-1.0,.03,.03,1.4,'b8a47a')
 zl=z-2.0
 if load=='barrels':
  for k in [-1,1]:cyl(x+k*.22,-out,zl,.2,.5,pick([oak,'965027']),12)
  for j in range(5):box(x,-out-.24+j*.12,zl,.7,.012,.7,'c8b48a')
 else:crate(x,-out,zl-.3,.6)
def nirasa():
 """Nirasa (lake state, ruled by the boat council): a lake trade hall. Stone ground floor opening in a five-bay round-arched
 arcade with the stalls set back under it; ochre plaster upper floor with green shutters; a hipped teal roof (no gables at
 all, unlike Fernvale and the harbour); a tall loft dormer in the middle of the front with a hoist beam lifting a net of
 barrels (signature); yellow and teal awnings over the east stalls; a boat-council pennant on the roof."""
 palette(tiles=['2f6a72','3a7a80','28606a','44868c','336f78'],ridge=['2a5a62','34666e','3e727a','1f4a50'],wood='5a3e2a',oak='8a6440',dark='33241a',
  wall='f0d8a4',rock='d6c8aa e0d4ba cbbd9e e8dec8 c2b392'.split(),stripe=['d8a838','2f6a72'],banner='2f6a72',shutter=['3d6b48','335c3d','4a7a54','2a4a32'],drape='2f6a72')
 R.seed(81);rand.seed(81)
 X0,X1,Y0,Y1=-5.0,5.0,-3.6,3.0;W,D=X1-X0,Y1-Y0;CX,CY=0,(Y0+Y1)/2
 FL,H=3.4,6.1;IY=Y0+1.7              # upper floor line, eave; the closed ground-floor wall stands back at IY
 axis();wallbox(CX,(IY+Y1)/2,FL/2,W,Y1-IY,FL);place("wall",CX,(IY+Y1)/2,W+.3,Y1-IY+.3)
 wallbox(CX,CY,(FL+H)/2,W,D,H-FL)
 box(CX,(Y0+IY)/2,.06,W,IY-Y0,.12,pick(rock));place("floor",CX,(Y0+IY)/2,W,IY-Y0,.1)
 # front arcade
 axis(CX,Y0,0);xs,r=arcade(W,5,1.9,.6,.55,False,FL,None)
 for x in xs:lamp(x,-.3,FL-.55)
 # stalls inside the arcade, against the set-back wall
 axis(CX,IY,0)
 ashlar(W,0,FL,[(-.8,.8,0,2.6)])
 round_arch_door(0,1.4,2.5,0,None,'main')
 for x in [-3.4,-1.8,1.8,3.4]:
  box(x,-.03,1.6,1.3,.06,1.3,'3a2a20');counter(x-.65,x+.65,.9,.55,P('drape') if x<0 else None,['parcel','jar','spice','cloth'][int(x+4)%4:][:2]+['jar'],0)
 # upper floor: ochre plaster, square windows with green shutters, string course; loft dormer with hoist in the middle
 for i in range(4):
  L=side(i,X0,X1,Y0,Y1)
  box(0,-.1,FL+.08,L+.25,.26,.2,pick(rock));box(0,-.1,H-.12,L+.3,.28,.24,pick(rock))
  for k in [-1,1]:quoins(k*L/2,FL,H,-k)
  if i!=0:plinth(L,.4) if i!=2 else None
  n=4 if i%2==0 else 3
  for j,x in enumerate(np.linspace(-L/2+1.3,L/2-1.3,n)):
   if i==0 and abs(x)<1.0:continue
   sq_window(x,FL+1.35,.7,1.15,P('shutter')[j%4])
   if i in (0,1):fbox(x,FL+.62,1.0,3,2,-.25)
 for i in [1,2,3]:
  L=side(i,X0,X1,Y0,Y1);ashlar(L if i!=1 and i!=3 else Y1-IY,0,FL,[(-1.0,1.0,.9,2.4)] if i==2 else [])
 axis(CX,Y1,2);side_door(-2.6,1.0,2.1,0,'side')
 axis(X0,(Y0+IY)/2,3);arcade(IY-Y0,1,1.9,.6,.55,False,FL,None)
 axis(X1,(Y0+IY)/2,1);arcade(IY-Y0,1,1.9,.6,.55,False,FL,None)
 # hipped roof
 axis();HR=2.6;hip(CX,CY,H,W+.9,D+.9,HR)
 # loft dormer with its own little gable, loft door and the hoist beam
 axis(0,Y0+.35,0)
 wallbox(0,.9,H+.95,2.2,1.8,1.9)
 kgable(2.2,H+1.9,.9,.12)
 box(0,-.12,H+.85,1.1,.1,1.5,dark)
 for i in range(5):box((i-2)*.21,-.18,H+.85,.19,.07,1.42,pick([oak,'965027','ae6532']))
 for k in [-1,1]:box(k*1.05,-.1,H+.95,.2,.22,1.9,wood)
 axis(0,Y0+.35+.6,0);roof(2.5,1.7,H+1.9,.8,.3)
 axis(0,Y0+.35,0);hoist(0,H+2.25,1.7,'barrels')
 # chimneys and the council pennant
 axis();stone_chimney(-3.0,CY+1.0,H+1.0,H+HR+.6,.8,cap='pot');stone_chimney(3.0,CY+1.0,H+1.0,H+HR+.6,.8,cap='pot')
 flagpole(0,CY,H+HR+.1,2.0,P('banner'),1.0,.6,'d8a838')
 # east stalls under yellow and teal awnings along the closed back half
 axis(X1,(IY+Y1)/2+.2,1)
 awning(-2.0,2.0,2.75,1.6,.6)
 counter(-1.8,1.8,.92,.6,P('drape'),['spice','veg','grain','spice'],-.8)
 posts([-1.9,1.9],-1.55,2.1)
 axis()
 return dict(plot=dict(w=16.0,d=12.0,surf='flag',edge='bollards',gate='front',apron='cobble'),
  yard=[('cargo-net',X0-1.3,Y0-1.2,0),('jar-rack',X1+1.3,Y0-.9,1),('bales',X0-1.1,Y1-1.0,1),('cargo-net',X1+1.6,Y1+.2,0),('hand-cart',2.6,Y0-2.0,0),('jar-rack',-2.8,Y0-1.9,0)])
def p_cargo_net():
 axis()
 for x,y,z,s in [(-.35,-.2,0,.6),(.35,-.2,0,.6),(0,.4,0,.55),(0,0,.55,.55)]:crate(x,y,z,s)
 cyl(.0,.0,1.25,.06,.2,'b8a47a',6)
 for k in range(9):
  a=k*tau/9;st.beam((.75*cos(a),.75*sin(a),.05),(.05*cos(a),.05*sin(a),1.2),.02,'b8a47a',4)
 for z in [.35,.7,1.0]:
  rr_=.75*(1.2-z)/1.15
  for k in range(12):a,b=k*tau/12,(k+1)*tau/12;st.beam((rr_*cos(a),rr_*sin(a),z),(rr_*cos(b),rr_*sin(b),z),.018,'b8a47a',4)
 place("crate",0,0,1.4,1.4)
def p_jar_rack():
 axis()
 box(0,0,.35,1.5,.6,.06,oak);box(0,0,.75,1.5,.6,.06,oak)
 for x in [-.7,.7]:
  for y in [-.25,.25]:box(x,y,.45,.06,.06,.9,wood)
 for i in range(4):
  x=-.55+i*.37
  for z in [.38,.78]:cyl(x,0,z+.18,.14,.32,pick(GOODS['pot']),12,.7);cyl(x,0,z+.37,.06,.08,pick(GOODS['pot']),8)
 place("rack",0,0,1.6,.7)
def p_bales():
 axis()
 for x,y,z,c in [(-.35,0,0,0),(.35,0,0,1),(0,0,.45,2)]:
  cl=GOODS['cloth'][(c*3+1)%7];box(x,y,z+.22,.66,.9,.44,cl)
  for k in [-.25,.25]:box(x,y+k,z+.22,.68,.04,.46,'b8a47a')
 place("bale",0,0,1.4,1.0)
def p_hand_cart():
 axis();box(0,0,.62,1.4,.9,.08,oak)
 for k in [-1,1]:box(0,k*.45,.78,1.4,.06,.3,wood)
 st.spoked_wheel(0,-.52,.42,.42,.09,10,'y');st.spoked_wheel(0,.52,.42,.42,.09,10,'y')
 for k in [-1,1]:box(-1.1,k*.35,.62,.9,.07,.07,wood,-.25)
 for i in range(3):box(-.3+i*.32,0,.85,.28,.6,.38,pick(GOODS['cloth']+[oak]))
 cyl(.45,0,.9,.18,.42,pick(GOODS['pot']),12,.8)
 place("cart",-.2,0,1.9,1.2)
def nolasa():
 """Nolasa (western plains, ruled by the caravan masters' guild): a caravan barn. Board-and-batten barn with its gable to the
 street and big plank barn doors on a loading floor; steep brown wood-shingle roof; along the east side an open canvas row
 of ochre and red striped trade tents with spice, cloth and grain counters; trade pennants on tall poles at both ridge ends;
 a covered caravan wagon in the yard (signature)."""
 palette(tiles=['7a5a3a','6a4a2e','8a6a44','5e4228','735236'],ridge=['5e4228','6a4a2e','7a5a3a','3e2c1c'],wood='4e3424',oak='86603e',dark='2e2018',
  wall='e8d4b0',rock='b0a08a bcae98 a49682 c6b8a2 9a8c78'.split(),stripe=['c8802a','a8322a','e8d4a8'],banner='c8802a',shutter=['7a5434','6a4a2e','86603e','5a3c24'],drape='a8322a')
 R.seed(91);rand.seed(91)
 X0,X1,Y0,Y1=-3.6,3.6,-4.6,3.4;W,D=X1-X0,Y1-Y0;CX,CY=0,(Y0+Y1)/2
 H,S=4.6,1.0
 axis();wallbox(CX,CY,H/2,W,D,H);place("wall",CX,CY,W+.3,D+.3)
 for i in range(4):
  L=side(i,X0,X1,Y0,Y1);plinth(L,.55)
  holes=[(-1.4,1.4,0,3.4)] if i==0 else ([(-2.6,-1.6,0,2.2)] if i==1 else [])
  boards(L,.55,H,holes,['a07248','8e6442','ae8052','845a3a','966a44'])
  for k in [-1,1]:box(k*L/2,-.1,H/2,.26,.26,H,wood)
  box(0,-.1,H-.1,L+.2,.24,.22,wood);box(0,-.1,.62,L+.1,.22,.16,wood)
 # roof: ridge along y, gable to the front with a hay-loft door, a deep overhang
 axis(CX,CY,0);RW=W+.7;roof(RW,D+1.2,H+.02,S,.36);top=H+.02+S*RW/2
 for q in [-1,1]:
  axis(CX,Y0 if q<0 else Y1,0 if q<0 else 2);kgable(W,H,S*W/2,.12)
  n=round(W/.24)
  for j in range(n):
   x=-W/2+(j+.5)*W/n;hh=S*(W/2-abs(x))
   if hh>.1:box(x,-.05,H+hh/2,W/n-.015,.06,hh,pick([oak,'8a5a36','7a4e30',wood]))
  box(0,-.12,H+S*W/2*.45,1.2,.1,1.3,dark)
  for k in range(5):box((k-2)*.22,-.17,H+S*W/2*.45,.2,.07,1.25,pick([oak,'8a5a36']))
  box(0,-1.0,H+S*W/2*.45+.9,.22,2.0,.22,wood);cyl(0,-1.9,H+S*W/2*.45+.6,.1,.2,wood,10);box(0,-1.9,H+S*W/2*.45-.1,.03,.03,1.2,'b8a47a')
 axis();box(CX,CY,top+.42,.32,D+1.5,.3,oak)
 # ventilator cupola on the ridge: plank box with louvres, little pyramid cap, a horse weathervane
 vz=top+.1;box(CX,CY,vz+.55,1.2,1.2,1.1,'a07248')
 for k in range(4):
  axis(CX,CY,k);box(0,-.61,vz+.6,.9,.04,.7,dark)
  for j in range(5):box(0,-.64,vz+.32+j*.13,.86,.05,.05,oak,0,0)
 axis();hip_roof(CX,CY,vz+1.1,1.6,1.6,.7,list(red));cyl(CX,CY,vz+2.2,.03,.8,iron,6);box(CX+.15,CY,vz+2.5,.5,.03,.22,iron)
 for q in [-1,1]:flagpole(CX,CY+q*(D/2+.6),top+.2,2.4,P('stripe')[1 if q<0 else 0],1.1,.6,'e8d4a8')
 # front: barn doors on a raised loading floor, a ramp, lanterns, the big sign (a wagon wheel and a money bag)
 axis(CX,Y0,0)
 trigger("main",0,-.62)
 box(0,-.1,1.95,2.9,.14,3.4,dark)
 for k in [-1,1]:
  for j in range(6):box(k*(.72),-.18,1.95,1.38/6*.95,.07,3.3,pick([oak,'8a5a36','7a4e30']),0,0) if False else None
  for j in range(6):box(k*(.12+(j+.5)*1.25/6),-.18,1.95,1.25/6-.02,.07,3.3,pick([oak,'8a5a36','7a4e30']))
  box(k*.72,-.22,1.95,1.25,.05,.12,wood,1.6 if k>0 else -1.6);box(k*.72,-.22,.8,1.25,.06,.12,wood);box(k*.72,-.22,3.1,1.25,.06,.12,wood)
 box(0,-.18,3.75,3.2,.26,.26,wood)
 for i in range(3):hgt=.55-i*.18;box(0,-.35-i*.5,hgt/2,3.0,.5,hgt,pick(rock[1:]));place("step",0,-.35-i*.5,3.0,.5,hgt/1.109)
 for k in [-1,1]:lamp(k*1.8,-.45,2.6)
 axis(CX,Y0,0);hanging_sign(-W/2+.2,-.3,3.9,1.6,P('banner'),'bag',True)
 st.spoked_wheel(-W/2-.55-.5*.6,-.36,3.0,.3,.06,8,'x') if False else None
 # east: open trade tents on posts along the barn
 axis();TX0,TX1=X1,X1+3.0
 for y in np.linspace(Y0+.2,Y1-.2,4):box(TX1-.1,y,1.25,.16,.16,2.5,wood);place("post",TX1-.1,y,.3,.3)
 tent_roof(TX0,TX1+.1,Y0,Y1,2.55,.8,P('stripe'),'y')
 for k,(y0,y1) in enumerate([(Y0+.3,Y0+2.7),(Y0+2.9,Y1-2.4),(Y1-2.2,Y1-.3)]):
  axis(TX1-.3,(y0+y1)/2,1);counter(-(y1-y0)/2,(y1-y0)/2,.9,.6,P('drape') if k==1 else None,[['spice','grain','spice'],['cloth','cloth','parcel'],['grain','veg','spice']][k],.65)
 axis(TX0,CY,1)
 herbs(0,-.4,2.4,8,.7,GOODS['spice']+['d8c8a0'])
 # back and west windows
 axis(X0,CY,3)
 for x in [-2.0,2.0]:sq_window(x,2.3,.7,.9,P('shutter')[0])
 axis(X1,CY,1)
 for x in [-2.6,0,2.6]:sq_window(x,3.6,.6,.6,P('shutter')[1])
 axis(CX,Y1,2);side_door(1.2,1.0,2.1,.3,'back');sq_window(-1.4,2.3,.7,.9)
 axis()
 return dict(plot=dict(w=19.0,d=14.0,surf='dirt',edge='rail',gate='front',apron='dirt'),
  yard=[('caravan',X0-3.0,Y0+1.6,1),('hay-bales',X0-1.4,Y0-1.6,0),('trough',X1+1.6,Y0-1.4,0),('spice-sacks',X1+.8,Y0-2.4,0),('hay-bales',X1+4.2,Y1-.4,1),('spice-sacks',-2.2,Y0-2.4,0)])
def p_caravan():
 """covered caravan wagon: plank bed, four spoked wheels, hoops with a striped canvas cover, shafts"""
 axis();L,Bw=3.6,1.6
 box(0,0,.95,L,Bw,.12,oak)
 for k in [-1,1]:box(0,k*Bw/2,1.2,L,.08,.45,wood)
 for x in [-1.2,1.2]:
  for k in [-1,1]:st.spoked_wheel(x,k*(Bw/2+.12),.6,.58 if x>0 else .5,.1,12,'y')
  box(x,0,.6,.12,Bw+.3,.12,dark)
 for i in range(5):
  x=-L/2+.3+i*(L-.6)/4
  for k in range(9):a,b=k*pi/8,(k+1)*pi/8;st.beam((x,Bw/2*cos(a),1.35+1.0*sin(a)),(x,Bw/2*cos(b),1.35+1.0*sin(b)),.03,wood,4)
 for j in range(10):
  a,b=j*pi/10,(j+1)*pi/10;c=P('stripe')[j%2] if j%3!=2 else 'e8d4a8'
  pa=[(-L/2+.25,Bw/2*cos(a)*1.03,1.35+1.03*sin(a)),(L/2-.25,Bw/2*cos(a)*1.03,1.35+1.03*sin(a)),(L/2-.25,Bw/2*cos(b)*1.03,1.35+1.03*sin(b)),(-L/2+.25,Bw/2*cos(b)*1.03,1.35+1.03*sin(b))]
  face('e8d4a8' if j%2 else 'd8c49a',*pa);face('e8d4a8' if j%2 else 'd8c49a',*pa[::-1])
 for k in [-1,1]:box(L/2+1.0,k*.4,.75,2.0,.08,.08,wood,-.12)
 for i in range(3):box(-L/2+.6+i*.5,0,1.25,.42,.9,.5,pick(GOODS['cloth']+[oak]))
 lamp(L/2-.1,Bw/2+.15,1.9)
 place("wagon",0,0,L,Bw+.4)
def p_hay_bales():
 axis()
 for x,y,z in [(-.45,0,0),(.45,0,0),(0,0,.5)]:
  box(x,y,z+.25,.85,.55,.5,pick(['d8b860','c8a850','e0c470']))
  for k in [-.22,.22]:box(x+k,y,z+.25,.03,.57,.52,'8a6a3c')
 place("hay",0,0,1.8,.65)
def p_trough():
 axis();box(0,0,.35,1.6,.6,.7,oak);box(0,0,.66,1.45,.45,.04,'4a7a8a')
 for k in [-1,1]:box(k*.82,0,.35,.08,.66,.72,wood)
 barrel(1.25,.1,.95);place("trough",0,0,1.7,.7)
def p_spice_sacks():
 axis()
 for i,(x,y) in enumerate([(-.45,0),(0,.05),(.45,0),(-.2,.45),(.25,.45)]):
  cyl(x,y,.25,.22,.5,sackc,12,.9);cyl(x,y,.5,.2,.05,pick(GOODS['spice']),12)
  for j in range(5):gem(x+rr(-.1,.1),y+rr(-.1,.1),.53,.05,pick(GOODS['spice']))
 place("sack",0,.2,1.2,.9)
def column(x,y,h,r=.24,cols=None):
 """round stone column: square plinth, shaft in drums, cushion capital and abacus"""
 cols=cols or rock
 box(x,y,.12,r*2.6,r*2.6,.24,pick(cols));cyl(x,y,.3,r*1.15,.12,pick(cols),14)
 n=max(3,int((h-.7)/.5))
 for i in range(n):cyl(x,y,.36+(i+.5)*(h-.75)/n,r,(h-.75)/n-.02,pick(cols),14)
 cyl(x,y,h-.3,r*1.2,.14,pick(cols),14);box(x,y,h-.12,r*2.8,r*2.8,.22,pick(cols))
 place("post",x,y,r*2.4,r*2.4)
def palasa():
 """Palasa (river confederation, farm country): the grain exchange. A covered market hall raised on round stone columns,
 open all round on the ground floor with the stalls standing among the columns; a jettied upper hall of timber framing with
 red brick infill; a hipped green-glazed tile roof with a timber bell cupola on the ridge; an outside stair up to the hall
 on the east side; a big brass balance for weighing grain stands in the yard (signature)."""
 palette(tiles=['4e7a44','5f8a52','44703c','6a9a5c','567f4a'],ridge=['3e6234','486c3f','527848','2e4a26'],wood='4a3020',oak='7e5434',dark='2c1c14',
  wall='ead8b8',rock='d8ccb4 e2d8c2 cdc0a6 ebe3d2 c4b69a'.split(),stripe=['4e7a44','e8dcbc'],banner='3e6234',shutter=['4e7a44','44703c','5f8a52','3e6234'],drape='a8322a')
 R.seed(101);rand.seed(101)
 X0,X1,Y0,Y1=-4.4,4.4,-3.2,3.2;W,D=X1-X0,Y1-Y0;CX,CY=0,(Y0+Y1)/2
 CH,FL,H,J=3.0,3.25,6.0,.4
 axis();box(CX,CY,.07,W+.6,D+.6,.14,pick(rock));place("floor",CX,CY,W+.6,D+.6,.12)
 for i in range(3):box(CX,Y0-.55-i*.35,.1-i*.03,4.0,.35,.2-i*.06,pick(rock))
 # columns on a grid, a closed stair core at the back middle
 for x in np.linspace(X0+.3,X1-.3,5):
  for y in [Y0+.3,Y1-.3]:
   if abs(x)>.1 or y>0:column(x,y,CH)   # the middle front bay is the way in
 for y in [CY-1.0,CY+1.0]:
  for x in [X0+.3,X1-.3]:column(x,y,CH)
 wallbox(CX,Y1-1.3,CH/2,2.4,1.6,CH);place("wall",CX,Y1-1.3,2.6,1.8)
 axis(CX,Y1-2.1,0);trigger("main",0,-.62)
 side_door(0,1.1,2.2,0,'main');site['doors'].pop(-2) if len(site['doors'])>1 and site['doors'][-2]['role']=='main' else None
 # beams over the columns, joists, the floor of the hall
 axis()
 for y in [Y0+.3,Y1-.3]:box(CX,y,CH+.12,W,.32,.3,wood)
 for x in [X0+.3,X1-.3]:box(x,CY,CH+.12,.32,D,.3,wood)
 for x in np.linspace(X0+.3,X1-.3,10):box(x,CY,CH+.32,.16,D+2*J,.14,oak)
 box(CX,CY,FL-.02,W+2*J,D+2*J,.14,oak)
 # stalls among the columns: counters with grain, vegetables and wine
 for i,(x0,x1) in enumerate([(X0+.6,X0+2.6),(X1-2.6,X1-.6)]):
  axis((x0+x1)/2,Y0+.9,0);counter(-(x1-x0)/2,(x1-x0)/2,.9,.6,P('drape') if i else None,[['grain','veg','grain'],['veg','apple','pear']][i],0)
 axis(X1-.9,CY,1);counter(-1.0,1.0,.9,.6,None,['jar','grain','jar'],0)
 axis(X0+.9,CY,3);counter(-1.0,1.0,.9,.6,None,['grain','spice','grain'],0)
 axis()
 for x in [-1.6,1.6]:lamp(x,Y0+.1,CH-.4)
 axis(CX,Y0+.15,0)
 for a,b in [(-W/2+.55,-1.25),(1.25,W/2-.55)]:awning(a,b,CH-.12,1.25,.5)
 herbs(-2.6,-.3,CH-.3,4,.4,GOODS['grain']+GOODS['green']);herbs(2.6,-.3,CH-.3,4,.4,['e8d8b0','c86a8a']+GOODS['veg'])
 axis()
 # upper hall: timber frame with brick infill on all four sides
 UX0,UX1,UY0,UY1=X0-J,X1+J,Y0-J,Y1+J
 wallbox(CX,CY,(FL+H)/2,UX1-UX0,UY1-UY0,H-FL)
 for i in range(4):
  L=side(i,UX0,UX1,UY0,UY1)
  posts_=list(np.linspace(-L/2,L/2,round(L/1.25)+1));wins=posts_[1:-1][::2]
  holes=[]
  for x in wins:holes.append((x-.45,x+.45,FL+.9,FL+2.2))
  for a,b in zip(posts_,posts_[1:]):
   sv=(ap.X,ap.Y,round(atan2(ap.B,ap.A)/(pi/2)));wx,wy,_=pt((a+b)/2,0,0);axis(wx,wy,sv[2])
   brick(b-a-.2,FL+.2,H-.1,[(h0-(a+b)/2,h1-(a+b)/2,z0,z1) for h0,h1,z0,z1 in holes]);axis(*sv)
  for x in posts_:box(x,-.1,(FL+H)/2,.22,.22,H-FL,wood)
  box(0,-.11,FL+.12,L+.25,.26,.24,wood);box(0,-.11,H-.1,L+.25,.26,.22,wood);box(0,-.1,FL+.85,L+.1,.2,.14,wood)
  for x in wins:
   window(x,FL+1.55,.7,'lead',False)
  for a,b in list(zip(posts_,posts_[1:]))[::2]:
   if (a+b)/2 in wins:continue
   box((a+b)/2,-.08,(FL+.9+H)/2,b-a,.14,.18,wood,(H-FL-.9)/(b-a)*.9) if False else None
 # hipped roof and the bell cupola
 axis();HR=2.4;hip(CX,CY,H,UX1-UX0+.9,UY1-UY0+.9,HR)
 cz=H+HR-.2;box(CX,CY,cz+.2,1.5,1.5,.4,wood)
 for a in [-1,1]:
  for b in [-1,1]:box(CX+a*.6,CY+b*.6,cz+1.0,.14,.14,1.3,wood)
 cyl(CX,CY,cz+1.0,.32,.5,'c8a040',14,.75);gem(CX,CY,cz+.68,.1,'a8802a')
 box(CX,CY,cz+1.68,1.7,1.7,.12,oak);hip_roof(CX,CY,cz+1.72,1.75,1.75,1.0,list(red))
 cyl(CX,CY,cz+3.0,.04,.6,iron,6);gem(CX,CY,cz+3.35,.12,gold)
 # outside stair up the east side to a door into the hall
 axis(X1+J,CY,1)
 box(1.2,-.55,FL-.1,1.4,1.1,.14,oak)
 for k in range(10):z=(k+.5)*FL/10;box(-2.6+k*.38,-.55,z/2,.4,1.0,z,pick(rock[1:]));place("step",-2.6+k*.38,-.55,.4,1.0,z/1.109)
 for k in range(6):box(-2.6+k*.75,-1.05,.5+k*.55+.45,.08,.08,.9,wood)
 st.beam((-2.8,-1.05,1.3),(1.9,-1.05,FL+1.0),.05,oak)
 side_door(1.2,1.0,2.0,FL,None)
 # a banner of the confederation on the front
 axis(CX,UY0,0);wall_banner(0,FL+1.5,P('banner'),'bag',.8,1.3)
 axis(UX0,UY0,0);hanging_sign(0,-.25,FL+1.7,1.6,P('banner'),'bag')
 axis()
 return dict(plot=dict(w=16.0,d=12.0,surf='flag',edge='low-wall',gate='front',apron='flag'),
  yard=[('balance',X0-1.3,Y0-1.6,0),('sack-stack',X1+1.4,Y0-1.3,0),('wine-barrels',X0-1.2,Y1-.2,1),('veg-cart',2.6,Y0-2.4,0),('sack-stack',-2.4,Y0-2.0,1),('pumpkins',X1+1.2,Y1+.6,0)])
def p_balance():
 """big public grain balance: timber gallows frame, brass beam, two hanging pans with grain, weights on a bench"""
 axis()
 for x in [-1.0,1.0]:box(x,0,1.3,.18,.18,2.6,wood);box(x,0,.1,.4,.5,.2,pick(rock))
 box(0,0,2.55,2.3,.2,.2,wood);box(0,0,2.2,.1,.1,.6,iron)
 box(0,0,1.95,1.6,.08,.08,'c8a040');gem(0,0,1.95,.1,gold)
 for k in [-1,1]:
  for a in range(3):st.beam((k*.75,0,1.92),(k*.75+.22*cos(a*tau/3),.22*sin(a*tau/3),1.05),.012,iron,4)
  cyl(k*.75,0,1.0,.3,.06,'c8a040',16);cyl(k*.75,0,1.06,.24,.06,GOODS['grain'][0],14)
 box(0,.55,.4,1.2,.35,.06,oak)
 for i in range(4):cyl(-.4+i*.27,.55,.5,.07+.02*i,.12+.03*i,iron,10)
 place("rack",0,0,2.3,.5);place("bench",0,.55,1.2,.4)
def p_sack_stack():
 axis()
 for x,y,z in [(-.3,-.25,0),(.3,-.25,0),(-.3,.25,0),(.3,.25,0),(0,0,.34)]:st.sack_lying(x,y,z,.18,.6,0)
 sack(.75,.1,.3);place("sack",.1,0,1.4,1.0)
def p_wine_barrels():
 axis()
 for k in [-1,1]:box(0,k*.4,.12,2.0,.12,.24,wood)
 for i in range(3):
  x=-.65+i*.65;n=12
  st.beam((x,-.5,.55),(x,.5,.55),.34,pick([oak,'965027']),14)
  for e in [-.5,.5]:cyl(x,e,.55,.32,.02,dark,14) if False else None
  for e in [-.35,.35]:
   for q in range(14):a,b=q*tau/14,(q+1)*tau/14;st.beam((x+.35*cos(a),e,.55+.35*sin(a)),(x+.35*cos(b),e,.55+.35*sin(b)),.025,iron,4)
 st.beam((0,-.5,1.15),(0,.5,1.15),.32,'965027',14)
 place("barrel",0,0,2.1,1.1)
def p_veg_cart():
 axis();box(0,0,.75,1.6,1.0,.1,oak)
 for k in [-1,1]:box(0,k*.5,.95,1.6,.07,.36,wood)
 st.spoked_wheel(0,-.6,.5,.48,.09,10,'y');st.spoked_wheel(0,.6,.5,.48,.09,10,'y')
 for k in [-1,1]:box(1.3,k*.3,.75,1.0,.07,.07,wood,-.2)
 goods_row(-.75,.75,.4,.82,['veg','apple','veg','pear'],.8)
 box(-.9,0,.42,.08,.08,.84,wood);place("cart",.2,0,2.2,1.3)
def p_pumpkins():
 axis()
 for x,y,r in [(-.35,0,.28),(.25,.05,.32),(0,.45,.24),(.5,.5,.2)]:
  cyl(x,y,r*.75,r,r*1.3,pick(['d8782a','e08a30','c86a24']),14,.8);box(x,y,r*1.5,.05,.05,.15,'5a6a2a')
 place("pots",.1,.2,1.1,.9)
def nulasa():
 """Nulasa (Frostmere, the northern court): the fur and iron market lodge. Round-log walls on a high grey stone plinth with
 steps up, a steep dark slate roof with deep eaves and crossed carved bargeboards at the gable peaks, small barred windows,
 a long covered timber gallery down the east side with furs hung over rails and an iron counter, iron braziers either side of
 the door; a fur drying frame in the yard (signature)."""
 palette(tiles=['3e4552','4a5260','353b46','566070','42495a'],ridge=['2c313a','3a404c','454c5a','22262e'],wood='4a3424',oak='7a5838',dark='2a1e16',
  wall='d8cfc0',rock='8c949b 98a0a6 a7adb1 838b93 b3b9bc'.split(),stripe=['2a3a5a','b8b0a0'],banner='2a3a5a',shutter=['4a5a6a','3a4a5a','5a6a7a','2a3a4a'],drape='2a3a5a')
 kit.LOGS[:]=['8a6a48','7a5c3e','967652','6e5236']
 R.seed(111);rand.seed(111)
 X0,X1,Y0,Y1=-3.4,3.4,-4.2,3.2;W,D=X1-X0,Y1-Y0;CX,CY=0,(Y0+Y1)/2
 PL,H,S=1.05,4.9,1.45
 axis();box(CX,CY,PL/2,W+.3,D+.3,PL,pick(rock));wallbox(CX,CY,(PL+H)/2,W-.3,D-.3,H-PL,'7a5c3e');place("wall",CX,CY,W+.4,D+.4)
 place("floor",CX,CY,W-.6,D-.6,PL/1.109)
 for i in range(4):
  L=side(i,X0,X1,Y0,Y1);ashlar(L+.3,0,PL,[(-1.2,1.2,0,PL+.1)] if i==0 else [],None,(.28,.36),.16)
  holes=[(-.85,.85,PL,PL+2.3)] if i==0 else ([(-2.6,-1.6,PL,PL+2.1)] if i==1 else [])
  wins=[-2.0,2.0] if i%2==0 else [-1.6,1.6]
  holes+=[(x-.35,x+.35,PL+1.2,PL+2.0) for x in wins if not (i==0 and abs(x)<1.2)]
  kit.logwall(L,PL,H,holes,.25,.17)
  for x in wins:
   if i==0 and abs(x)<1.2:continue
   sq_window(x,PL+1.6,.6,.7,None,True)
  box(0,-.05,PL+.04,L+.4,.3,.1,pick(rock))
 # roof: steep slate, deep eaves, crossed carved bargeboards
 axis(CX,CY,0);RW=W+1.2;roof(RW,D+1.6,H+.02,S,.32);top=H+.02+S*RW/2
 for q in [-1,1]:
  axis(CX,Y0 if q<0 else Y1,0 if q<0 else 2);kgable(W,H,S*W/2,.12)
  n0=len(V);kit.logwall(W*.62,H+.1,H+S*W/2*.55,[(-.3,.3,H+.6,H+1.3)],.0,.15) if False else None
  tri_courses(W,H,S*W/2,['7a5c3e','6e5236','8a6a48','967652'],.24,False,-.05,.07)
  # trim the boards to the triangle: draw the gable triangle face over them in wood
  for k in [-1,1]:
   st.beam((k*(RW/2+.1),-.35,H-.45),(k*-.55,-.35,top+.75),.12,dark)
   for j in range(5):t=(j+1)/6;box(k*(RW/2+.1)*(1-t)+k*-.55*t,-.42,H-.45+(top+.75-H+.45)*t,.14,.06,.14,'c8a868')
  window(0,H+1.2,.45,'roof',False)
 axis();box(CX,CY,top+.4,.34,D+1.9,.3,dark)
 stone_chimney(-1.4,CY+1.3,H,top+.4,.95,list(rock),'iron')
 # front: door up the stone steps, braziers, an antler sign
 axis(CX,Y0,0)
 round_arch_door(0,1.4,PL+2.3,PL,list(rock),'main',3)
 for k in [-1,1]:
  x=k*1.7;cyl(x,-1.2,.6,.08,1.2,iron,8)
  for a in range(3):st.beam((x,-1.2,.1),(x+.35*cos(a*tau/3),-1.2+.35*sin(a*tau/3),0),.04,iron,4)
  cyl(x,-1.2,1.3,.3,.3,iron,12,1.4);cyl(x,-1.2,1.42,.26,.05,'c86a2a',12);fx('fire',x,-1.2,1.5,r=.35)
  place("brazier",x,-1.2,.35)
 box(0,-.25,PL+2.75,1.9,.12,.7,P('banner'));box(0,-.29,PL+2.75,2.0,.06,.8,oak)
 for k in [-1,1]:
  for j in range(4):st.beam((k*(.15+j*.12),-.35,PL+2.75+j*.12),(k*(.3+j*.15),-.35,PL+2.95+j*.15),.03,'e8e2d0',5)
 # east gallery: posts, slate pent roof, furs over rails, the iron counter
 axis(X1,CY,1);GD=2.0
 posts(list(np.linspace(-D/2+.2,D/2-.2,5)),-GD,2.7)
 box(0,-GD,2.72,D,.2,.22,wood)
 pent_roof(-D/2-.3,D/2+.3,GD+.35,3.6,.42)
 box(0,-GD/2,.12,D,GD,.24,oak);place("floor",0,-GD/2,D,GD,.2)
 for j,y in enumerate([-2.6,-.6,1.4]):
  box(y,-.4,2.2,1.5,.06,.06,wood)
  for q in range(3):box(y-.45+q*.45,-.4,1.65,.4,.05,1.1,pick(GOODS['fur']))
 counter(-D/2+.6,D/2-.6,.92,.6,None,['fur','parcel','fur','jar'],-GD+.7)
 for x in [-D/2+.2,D/2-.2]:box(x,-GD-.25,2.5,.05,.5,.05,iron);lamp(x,-GD-.5,2.1)
 axis(CX,Y1,2);side_door(1.4,1.0,2.0,PL,'back')
 axis()
 return dict(plot=dict(w=15.0,d=13.0,surf='cobble',edge='stone-wall',gate='front',apron='flag'),
  yard=[('fur-frame',X0-1.4,Y0-1.0,0),('sledge',X1+2.8,Y1+.3,1),('firewood',X0-.9,Y1-.4,1),('ingot-crates',X1+2.6,Y0-1.4,0),('fur-frame',X1+1.4,Y0-2.4,1),('firewood',-2.4,Y0-2.4,0)])
def p_fur_frame():
 """a fur pegged out to dry in a lashed pole frame"""
 axis()
 for x in [-.8,.8]:box(x,0,1.0,.1,.1,2.0,'6a5038',0,0)
 box(0,0,1.9,1.9,.1,.1,'6a5038');box(0,0,.25,1.8,.1,.1,'6a5038')
 pts=[(-.6,1.7),(.6,1.7),(.55,1.1),(.65,.5),(.2,.35),(-.2,.35),(-.65,.5),(-.55,1.1)]
 solid([(u,.03,v) for u,v in pts],[(u,-.03,v) for u,v in pts],pick(GOODS['fur']))
 for u,v in pts:st.beam((u,0,v),(u*1.3 if abs(u)<.7 else (.8 if u>0 else -.8),0,v),.012,'b8a47a',4)
 place("rack",0,0,1.9,.4)
def p_sledge():
 axis()
 for k in [-1,1]:
  st.beam((-1.1,k*.45,.08),(1.0,k*.45,.08),.05,iron,6);st.beam((1.0,k*.45,.08),(1.35,k*.45,.45),.05,iron,6)
  for x in [-.8,0,.8]:box(x,k*.45,.25,.08,.08,.35,wood)
 box(0,0,.45,2.0,1.0,.08,oak)
 for i in range(3):box(-.5+i*.5,0,.62,.45,.8,.3,pick(GOODS['fur']))
 place("sledge",0,0,2.4,1.1)
def p_firewood():
 axis()
 for j in range(4):
  for i in range(6-j):st.hlog(-.6+i*.24+j*.12,0,.12+j*.21,.11,1.1)
 for k in [-1,1]:box(k*.8,0,.5,.08,.08,1.0,wood)
 place("wood",0,0,1.7,1.1)
def p_ingot_crates():
 axis();crate(0,0,0,.7);crate(.75,.1,0,.65,0)
 for i in range(5):box(-.2+(i%3)*.2,-.1+(i//3)*.2,.6+.02,.18,.08,.06,'9aa0a8')
 for i in range(4):box(.6+(i%2)*.25,.0+(i//2)*.2,.55,.22,.1,.07,'c08040')
 place("crate",.35,0,1.45,.8)
def lakenhold():
 """Chorasa, the royal capital by the lake (crown of Aldren): the royal market hall. Two tall storeys of dressed pale stone,
 the front opening in a pointed-arch arcade over the stalls, a crow-stepped front gable with the realm's blue and gold
 banners, tall lead windows on the upper floor, a blue slate roof; at the front-left corner a round clock tower with a blue
 cone roof and a gilded clock face (signature)."""
 palette(tiles=['3d5578','47618a','35496a','52709a','40597e'],ridge=['34486a','3e5478','48608a','26344e'],wood='4a3424',oak='7a5838',dark='2a1e16',
  wall='ece2cc',rock='d9d0bc e4dccb cec4ae ece6d8 c4b9a2'.split(),stripe=['2f4f86','e8dcbc'],banner='2f4f86',shutter=['2f4f86','34507a','4b6c94','2c4366'],drape='2f4f86')
 R.seed(121);rand.seed(121)
 X0,X1,Y0,Y1=-4.2,4.6,-3.6,3.4;W,D=X1-X0,Y1-Y0;CX,CY=(X0+X1)/2,(Y0+Y1)/2
 FL,H,S=3.9,7.3,1.15;IY=Y0+1.8
 axis();wallbox(CX,(IY+Y1)/2,FL/2,W,Y1-IY,FL);place("wall",CX,(IY+Y1)/2,W+.3,Y1-IY+.3)
 wallbox(CX,CY,(FL+H)/2,W,D,H-FL)
 box(CX,(Y0+IY)/2,.06,W,IY-Y0,.12,pick(rock));place("floor",CX,(Y0+IY)/2,W,IY-Y0,.1)
 axis(CX,Y0,0);xs,r=arcade(W,3,2.2,.65,.6,True,FL,None)
 for x in xs:lamp(x,-.3,FL-.6)
 axis(CX,IY,0);ashlar(W,0,FL,[(-.9,.9,0,2.9)])
 round_arch_door(0,1.6,2.9,0,None,'main')
 for x in [-3.0,-1.7,1.7,3.0]:counter(x-.6,x+.6,.92,.55,P('drape') if abs(x)<2 else None,['cloth','jar','parcel','bread'],0)
 for i in range(4):
  L=side(i,X0,X1,Y0,Y1)
  box(0,-.1,FL+.1,L+.25,.28,.22,pick(rock));box(0,-.12,H-.15,L+.35,.32,.3,pick(rock))
  for k in [-1,1]:quoins(k*L/2,0 if i else FL,H,-k)
  n0_=[(x-.45,x+.45,FL+.6,FL+2.6) for x in np.linspace(-L/2+1.3,L/2-1.3,4 if i%2==0 else 3)]
  ashlar(L,FL+.2,H-.3,n0_)
  for x0,x1,_,_ in n0_:window((x0+x1)/2,FL+1.5,.72,'lead',False);box((x0+x1)/2,-.15,FL+.55,1.1,.3,.12,pick(rock))
 for i in [1,2,3]:
  L=side(i,X0,X1,Y0,Y1);ashlar(L if i==2 else Y1-IY,0,FL,[(-.5,.5,.8,2.2)] if i==2 else [])
 axis(X1,(IY+Y1)/2,1);side_door(0,1.0,2.2,0,'side')
 for i in [1,3]:
  axis(X1 if i==1 else X0,(Y0+IY)/2,i);arcade(IY-Y0,1,2.2,.65,.6,True,FL,None)
 # roof and the crow-stepped gables
 axis(CX,CY,0);RW=W+.5;roof(RW,D+.6,H+.02,S,.34);top=H+.02+S*RW/2
 for q in [-1,1]:
  axis(CX,Y0-.02 if q<0 else Y1+.02,0 if q<0 else 2)
  kgable(W,H,S*W/2,.12);tri_courses(W,H,S*W/2,rock)
  steps=5
  for k in range(steps):
   wk=W*(1-k/steps)+.3;z=H+k*S*W/2/steps
   box(0,-.1,z+S*W/2/steps/2+.12,wk,.36,S*W/2/steps+.24,pick(rock))
   for sgn in [-1,1]:box(sgn*(wk/2-.15),-.12,z+S*W/2/steps+.28,.5,.46,.14,pick(rock))
  box(0,-.12,H+S*W/2+.5,.6,.5,.6,pick(rock))
  if q<0:
   window(0,H+1.4,.6,'lead',False)
   for x in [-2.4,2.4]:wall_banner(x,H+.35,P('banner'),'shield',.75,1.4)
 axis();stone_chimney(CX+2.0,CY+1.2,H,top+.2,.9,list(rock),'pot')
 # clock tower at the front-left corner
 TX,TY,TR=X0-.2,Y0-.2,1.35
 kit.round_wall(TX,TY,TR,0,H+2.6,None,30)
 cyl(TX,TY,H+2.75,TR+.2,.3,pick(rock),30);cyl(TX,TY,FL+.1,TR+.12,.25,pick(rock),30)
 for a,z in [(-pi/2-.6,2.2),(-pi/2+.5,FL+1.6),(pi*.75,FL+1.6),(-pi/2-.2,H+.6)]:kit.tower_window(TX,TY,TR,a,z,.5,.9)
 for a in [-pi/2-.35,-.15]:
  cx_,cy_=TX+(TR+.08)*cos(a),TY+(TR+.08)*sin(a);axis(cx_,cy_,0 if a<-1 else 1)
  clock(0,H+1.9,.6)
 axis();kit.cone_roof(TX,TY,H+2.9,TR+.45,3.2,list(red),11,30)
 flagpole(TX,TY,H+6.3,1.6,P('banner'),1.0,.55,gold)
 axis()
 return dict(plot=dict(w=17.0,d=13.0,surf='flag',edge='railing',gate='front',apron='flag'),
  yard=[('money-changer',X1+1.6,Y0-1.4,0),('flower-stand',X0-2.6,Y0+1.4,1),('crest-board',X1+1.2,Y1-.4,1),('flower-stand',1.2,Y0-2.3,0),('crate-cart',X0-2.2,Y1-.2,1)])
def p_money_changer():
 axis();box(0,0,.78,1.2,.7,.06,oak)
 for a in [-1,1]:
  for b in [-1,1]:box(a*.5,b*.28,.38,.07,.07,.76,wood)
 box(0,0,.82,1.1,.6,.02,P('banner'))
 for i in range(8):cyl(-.4+i*.11,-.1,.87+.01*(i%3),.05,.04+.02*(i%3),gold,10)
 crate(.35,.12,.82,.25);box(-.3,.15,.86,.3,.2,.06,'e8dcbc')
 cyl(0,.4,1.3,.04,2.0,wood,8)
 for k in range(12):
  a,b=k*tau/12,(k+1)*tau/12;c=P('stripe')[k%2]
  face(c,(0,.4,2.4),(1.1*cos(a),.4+1.1*sin(a),1.95),(1.1*cos(b),.4+1.1*sin(b),1.95));face(c,(0,.4,2.4),(1.1*cos(b),.4+1.1*sin(b),1.95),(1.1*cos(a),.4+1.1*sin(a),1.95))
 place("table",0,0,1.3,.8)
def p_flower_stand():
 axis()
 for j in range(3):box(0,-.25+j*.25,.3+j*.3,1.4,.25,.06,oak)
 for k in [-1,1]:box(k*.68,0,.55,.07,.8,1.1,wood)
 for j in range(3):
  for i in range(4):cyl(-.5+i*.33,-.25+j*.25,.42+j*.3,.11,.2,pick(GOODS['pot']),10);flowers(-.5+i*.33,-.25+j*.25,.6+j*.3,.3)
 place("stand",0,0,1.5,.85)
def p_crest_board():
 axis()
 for x in [-.8,.8]:box(x,0,1.2,.14,.14,2.4,wood)
 box(0,0,1.5,1.5,.1,1.2,'d8c8a0');box(0,0,2.25,1.9,.7,.1,pick(red),0,0)
 kit.icon('shield',0,-.08,1.55,.9)
 for i in range(3):box(-.45+i*.45,-.07,1.05,.32,.02,.22,'f0e8d8')
 place("sign",0,0,1.8,.4)
def p_crate_cart():
 axis();box(0,0,.62,1.5,.9,.08,oak)
 st.spoked_wheel(0,-.52,.42,.42,.09,10,'y');st.spoked_wheel(0,.52,.42,.42,.09,10,'y')
 for k in [-1,1]:box(-1.1,k*.35,.62,.9,.07,.07,wood,-.25)
 crate(-.3,0,.66,.5);crate(.3,.05,.66,.45,0);crate(0,0,1.12,.4)
 place("cart",-.2,0,1.9,1.2)
# ================================================================== recipes
RECIPES={'fernvale':fernvale,'haven':haven,'nirasa':nirasa,'nolasa':nolasa,'palasa':palasa,'nulasa':nulasa,'lakenhold':lakenhold}
PROPS={'fernvale':{'fruit-crates':p_fruit_crates,'flower-crate':p_flower_crate,'grain-sacks':p_grain_sacks,'barrel':p_barrel,
 'crate-stack':p_crate_stack,'chalkboard':p_chalkboard,'herb-pots':p_herb_pots},
 'haven':{'net-rack':p_net_rack,'rowboat':p_rowboat,'fish-crates':p_fish_crates,'rope-coil':p_rope_coil,'lobster-pots':p_lobster_pots},
 'nirasa':{'cargo-net':p_cargo_net,'jar-rack':p_jar_rack,'bales':p_bales,'hand-cart':p_hand_cart},
 'nolasa':{'caravan':p_caravan,'hay-bales':p_hay_bales,'trough':p_trough,'spice-sacks':p_spice_sacks},
 'palasa':{'balance':p_balance,'sack-stack':p_sack_stack,'wine-barrels':p_wine_barrels,'veg-cart':p_veg_cart,'pumpkins':p_pumpkins},
 'nulasa':{'fur-frame':p_fur_frame,'sledge':p_sledge,'firewood':p_firewood,'ingot-crates':p_ingot_crates},
 'lakenhold':{'money-changer':p_money_changer,'flower-stand':p_flower_stand,'crest-board':p_crest_board,'crate-cart':p_crate_cart}}
NAMES={'fernvale':'Fernvale market (ตลาดเฟิร์นเวล)','haven':'Phalfren harbour fish market (ตลาดปลาท่าเรือฟาลเฟรน)',
 'nirasa':'Nirasa lake trade hall (หอค้าทะเลสาบเนียราซา)','nolasa':'Nolasa caravan barn market (ตลาดโรงคาราวานโนลาซา)',
 'palasa':'Palasa grain exchange (ตลาดข้าวฟาลาซา)','nulasa':'Nulasa fur and iron lodge (ตลาดขนสัตว์นูลาซา)','lakenhold':'Chorasa royal market hall (หอตลาดหลวงชอราซา)'}
def scene(rec):
 """preview only: the body with its yard props set out (not a game asset)"""
 Y=RECIPES[rec]();P_=PROPS[rec]
 for name,x,y,a in Y['yard']:
  n0,l0=len(V),len(lamps);sv=dict(site);P_[name]()
  c,s_=round(cos(a*pi/2)),round(sin(a*pi/2))
  V[n0:]=[(x+c*u-s_*v,y+s_*u+c*v,z) for u,v,z in V[n0:]];lamps[l0:]=[(x+c*u-s_*v,y+s_*u+c*v,z) for u,v,z in lamps[l0:]]
 axis();return Y
if __name__=='__main__':
 if RECIPE=='list':
  for k in RECIPES:print(k,' '.join(PROPS[k]))
  sys.exit()
 assert RECIPE in RECIPES,'recipes: '+' '.join(RECIPES)
 PART=sys.argv[2] if len(sys.argv)>2 else None
 if PART=='scene':
  scene(RECIPE)
  for k in ['blocks','floors','doors']:site[k].clear()
  emit('Market-'+RECIPE+'-scene',NAMES[RECIPE]+' · scene')
 elif PART:
  pal_fn=RECIPES[RECIPE]
  # props take the town's palette: build the body once into scratch, then clear it
  pal_fn();V.clear();C.clear();F.clear();UV.clear();lamps.clear()
  for k in ['blocks','floors','doors']:site[k].clear()
  site.pop('fx',None);import fx_markers as _fm
  if hasattr(_fm,'FX'):_fm.FX.clear()
  R.seed(hash(PART)%1000);PROPS[RECIPE][PART]()
  emit('mk-'+RECIPE+'-'+PART,NAMES[RECIPE]+' · '+PART)
 else:
  Y=RECIPES[RECIPE]();site['plot']=Y['plot'];site['yard']=[[n,round(x,3),round(y,3),a] for n,x,y,a in Y['yard']]
  emit('Market-'+RECIPE,NAMES[RECIPE])
