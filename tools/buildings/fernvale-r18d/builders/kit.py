"""Agrenor building kit · one landmark type, many looks.
A building is assembled from kit pieces that snap to standard slots of a box body:
  base      ground floor walls by material      stone | timber (stone plinth + posts) | plaster (quoins)
  upper     upper floor                          half (half-timber) | plaster | stone | none, with an optional jetty (front/east)
  roof      main roof along the depth            gable with slope, flare (bell-cast eaves), ridge posts, tile set
  cross     cross gables on a long side          [(side ±1, along, width)]
  dormers   small roof windows                   [(side ±1, along)]
  wing      lower rear wing                      dict(w, d, x)
  entry     front entrance                       arch-hood | porch | plain   (+ steps; door trigger "main")
  shop      shop opening on the east ground wall (shelves of goods; trigger "side" for the side door)
  updoor    upper door on a landing under a slate hood (east)
  chimney   (x, y) on the roof, cap iron | pot
  marker    what makes the landmark readable in any town: market = hanging sign + banner with a money bag
  turn      0 = front gable faces the camera's lower left; 1 = long side faces it (whole building turned 90°)
Regional style sets recolour the same pieces (tiles, stone, ridge). The surroundings are a template of prop slots
filled from the prop library by the seed (props from market.py / hero_house.py / mira_house.py, each its own asset).
  python3 <repo>/tools/buildings/kit.py <recipe> [scene]   → Kit-<recipe>.glb (+ Kit-<recipe>-scene.glb preview)
Run in the work folder prepared by the create-agrenor-building skill (paint.png glow.png relief.png ao.so)."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import agrenor_parts as ap
from talchor_roof import surface, gable_fill
from agrenor_parts import *
import market as mk,hero_house as hh,mira_house as mh,landmarks as lm
from fx_markers import fx,cloth_begin,cloth_end,fx_mirror,fx_turn
half_timber,rails,corbel,flare,ridge_post,gable=mk.half_timber,mk.rails,mk.corbel,mk.flare,mk.ridge_post,mk.gable
def gable(L,z,rise,dy=.12,cell=.55,c=None):
 """gable wall like market.gable, with the outside face cut into small quads so the baked shade varies (see wallbox)"""
 wall_=c or wall
 face(wall_,*[(0,dy,z+rise),(L/2,dy,z),(-L/2,dy,z)])
 nv=max(1,ceil(rise/cell))
 for v in range(nv):
  za,zb=z+rise*v/nv,z+rise*(v+1)/nv;ha,hb=L/2*(1-v/nv),L/2*(1-(v+1)/nv);nu=max(1,ceil(2*ha/cell))
  for u in range(nu):
   a0,a1=-ha+2*ha*u/nu,-ha+2*ha*(u+1)/nu;b0,b1=-hb+2*hb*u/nu,-hb+2*hb*(u+1)/nu
   face(wall_,(a0,0,za),(a1,0,za),(b1,0,zb),(b0,0,zb))
goods,redc=mk.goods,mk.redc
STYLES={
 'fernvale':dict(tiles=HOTEL_RED,ridge=['c3592b','d06735','e17c41','813721'],rock=None),
 'fernvale-green':dict(tiles=['3c5541','4d6247','52694a','394e40','45624c','607151','465744'],ridge=['3c5140','51664b','566b50','334239'],rock='997e66 a88e76 b39b7f b4a18a 907b6a a29a83'.split()),
 'snow':dict(tiles=['4a5260','3e4552','566070','454c5a','5c6676'],ridge=['3a404c','454c5a','505868','2c313a'],rock='8f8c88 a3a09b b5b1aa c4c0b8 9a968f'.split()),
 'healer':dict(tiles=['2f6a72','3a7a80','28606a','44868c','336f78'],ridge=['2a5a62','34666e','3e727a','1f4a50'],rock='d9c7a4 e4d4b4 eadfc4 d2bf9b c8b48f'.split()),
 # snowy towns (Deepcairn, Northgate): a few tiles carry snow so the roof reads as dusted from far away
 'fernvale-snow':dict(tiles=HOTEL_RED+HOTEL_RED[:4]+['e9eef2'],ridge=['c3592b','d06735','e8eef2','813721'],rock='9a968f a3a09b b5b1aa 8f8c88 c4c0b8'.split()),
 'slate-snow':dict(tiles=['5a6372','4e5664','667080','555d6c','5f6878','4a5260','5a6372','667080','535b6a','5f6878','6a7484','e9eef2'],ridge=['3a404c','e8eef2','505868','2c313a'],rock='8c949b 98a0a6 a7adb1 838b93 b3b9bc'.split()),
 # batch 3: Lakenhold blue slate, Willowshore grey-blue slate, Thornwatch warm terracotta on logs
 'slate-blue':dict(tiles=['3d5578','47618a','35496a','52709a','40597e'],ridge=['34486a','3e5478','48608a','26344e'],rock='d9c7a4 e4d4b4 eadfc4 d2bf9b c8b48f'.split()),
 'harbor':dict(tiles=['2f5a7a','3a6a8a','28506e','44749a'],ridge=['2a4c66','34607e','3e6c8c','1f3a50'],rock='c9b48f d6c29c e0cfac cdb894 bfa984'.split()),
}
ROCK0=list(rock)
def style(name):
 s=STYLES[name];set_tiles(list(s['tiles']),list(s['ridge']));rock[:]=s['rock'] or ROCK0
# ---------------------------------------------------------------- pieces
LOGS=['ae6532','c0783c','b36d36',oak]
def logwall(L,z0,z1,holes,ext=.18,r=.15):
 """horizontal round logs on the wall plane, crossing past the corners like a log cabin; holes cut the courses"""
 n=max(1,int((z1-z0)/(2*r*.93)))
 for i in range(n):
  z=z0+r+i*(z1-z0-2*r)/max(1,n-1) if n>1 else (z0+z1)/2
  segs=[(-L/2-ext,L/2+ext)]
  for a,b,c,d in holes:
   if c-r*.5<z<d+r*.5:
    segs=[q for s0,s1 in segs for q in ((s0,min(s1,a)),(max(s0,b),s1)) if q[1]-q[0]>.08]
  for s0,s1 in segs:
   rr_=r*rr(.92,1.06);ring=lambda q:[(q,-r*.55+rr_*cos(k*tau/10),z+rr_*sin(k*tau/10)) for k in range(10)]
   solid(ring(s0),ring(s1),pick(LOGS))
   for q,o in [(s0,-1),(s1,1)]:
    if abs(abs(q)-(L/2+ext))<.01:face(cut,*[(q+o*.01,-r*.55+rr_*.85*cos(k*tau/10),z+rr_*.85*sin(k*tau/10)) for k in range(10)][::-o])
def base(kind,L,h,holes):
 """ground floor facing on the wall plane at local y=0 (outside −y)"""
 if kind=='stone':stonewall(L,h,holes);return
 if kind=='log':
  stonewall(L,.55,[(a,b,c,d) for a,b,c,d in holes if c<.55]);logwall(L,.55,h,holes);return
 if kind=='plaster':
  for k in [-1,1]:
   for i in range(int(h/.36)):box(k*L/2,-.05,.18+i*.36,.4 if i%2 else .26,.3,.34,pick(rock))
  stonewall(L,.62,[(a,b,c,d) for a,b,c,d in holes if c<.62])
  return
 stonewall(L,min(h,.94),[(a,b,c,d) for a,b,c,d in holes if c<.94]) # deep, weathered plinth; preserve timber identity
 box(0,-.09,.72,L+.22,.24,.2,wood);box(0,-.09,h-.08,L+.22,.24,.2,wood)
 n=max(2,round(L/1.6))
 for i in range(n+1):
  x=-L/2+i*L/n
  if not any(a-.1<x<b+.1 for a,b,c,d in holes):box(x,-.08,(h+.62)/2,.22,.24,h-.62,pick([wood,dark]))
def upper(kind,L,z0,h,posts,braces=()):
 if kind=='half':half_timber(L,z0,h,posts,braces)
 elif kind=='stone':stonewall(L,z0+h,[],z0)
 elif kind=='log':logwall(L,z0,z0+h,[])
 elif kind=='plaster':box(0,-.09,z0+h-.08,L+.22,.22,.18,wood);box(0,-.09,z0+.08,L+.22,.22,.18,wood)
def chimney(cx,cy,top,cap='iron',z0=4,wide=1.0):
 q=wide
 for i in range(int((top-z0)/.32)+1):
  for j in [-1,1]:
   k=.22*q*j if not i%2 else 0
   box(cx+k,cy+(.22*q*j if i%2 else 0),top-.16-i*.32,.44*q if not i%2 else .92*q,.92*q if not i%2 else .44*q,.305,pick(rock))
 box(cx,cy,top+.08,1.1*q,1.1*q,.16,rock[3])
 if wide>1.2:
  for i in [-1,1]:cyl(cx+i*.38*q,cy,top+.4,.2*q,.6,rock[2],10);cyl(cx+i*.38*q,cy,top+.72,.24*q,.06,iron,10)
 if cap=='iron':
  for i in [-1,1]:
   for j in [-1,1]:box(cx+i*.32,cy+j*.32,top+.45,.08,.08,.6,iron)
  box(cx,cy,top+.78,.85,.85,.08,iron);gem(cx,cy,top+.85,.38,dark);box(cx,cy,top+1.3,.06,.06,.3,iron)
  fx('smoke',cx,cy,top+1.25,r=.4*q)
 else:
  for i in [-1,1]:cyl(cx+i*.22,cy,top+.35,.14,.5,'a0553a',10);cyl(cx+i*.22,cy,top+.62,.17,.06,'8a4630',10)
  fx('smoke',cx,cy,top+.7,r=.3*q)
def entry(kind,x,H1):
 """front entrance at local x on the wall plane y=0 of the current frame"""
 if kind=='arch-hood':
  door(x,0,False,0)
  for k in [-1,1]:lamp(x+k*1.35,-.5,2.05)
  sx,sy,sa=ap.X,ap.Y,round(atan2(ap.B,ap.A)/(pi/2))
  wx,wy,_=pt(x,-.75,0);axis(wx,wy,sa);roof(2.4,1.5,2.95,.85,.3);ridge_post(0,-.85,2.95+.85*1.2+.05,.55)
  axis(sx,sy,sa)
  for k in [-1,1]:box(x+k*1.0,-.6,2.8,.14,1.2,.16,wood);box(x+k*1.0,-.32,2.4,.12,.55,.12,wood,0,-1.2)
  rails(x,0,2.0)
 elif kind=='porch':
  door(x,0,False,1.3)
  for k in [-1,1]:box(x+k*1.5,-1.55,1.4,.2,.2,2.8,wood);box(x+k*1.5,-1.55,.12,.34,.34,.24,pick(rock))
  box(x,-.8,2.85,3.4,1.7,.12,oak,0,.25)
  for i in range(9):box(x-1.6+i*.4,-.8,2.98,.36,1.75,.06,pick(red),0,.25)
  box(x,-1.6,2.68,3.3,.16,.18,wood)
  rails(x,0,2.0)
 elif kind=='barn':
  # warehouse: big double plank doors in a stone arch, up on a timber loading dock with steps at one end
  trigger("main",x,-.62)
  DW,DH=2.8,3.0
  for k in [-1,1]:
   for i in range(9):box(x+k*(DW/2+.2),-.1,.2+i*.36,.42 if i%2 else .3,.3,.34,pick(rock))
  for i in range(9):
   a=i*pi/9;box(x+cos(a)*(DW/2+.2),-.1,DH-.4+sin(a)*.75,.36,.3,.3,pick(rock),a)
  box(x,-.06,1.0+DH/2-.2,DW,.12,DH-.4,dark)
  for i in range(12):box(x-DW/2+.12+i*(DW-.24)/11,-.14,1.0+DH/2-.25,.2,.08,DH-.5,pick([oak,'8a5236','9a5e38']))
  for k in [-1,1]:
   box(x+k*DW/4,-.2,1.0+DH/2-.25,DW/2-.2,.06,.14,wood,k*.95);box(x+k*DW/4,-.2,1.0+DH/2-.25,DW/2-.2,.06,.14,wood,-k*.95)
   for z in [1.5,DH+.1]:box(x+k*DW/4,-.2,z,DW/2-.15,.07,.16,wood)
  box(x,-.2,1.0+DH/2-.25,.08,.08,DH-.5,dark)
  for k in [-1,1]:lamp(x+k*(DW/2+.75),-.4,2.9)
  # dock: deck 1 m up across the front, posts under it, steps down at the +x end, rail on the -x end
  L=r_dock_len[0];box(0,-1.1,.94,L,2.1,.12,oak)
  for i in range(int(L/.32)):box(-L/2+.16+i*.32,-1.1,1.01,.3,2.05,.04,pick(['a8743f','b5804a','9c6a38']))
  for xx in [-L/2+.15,-L/4,0,L/4,L/2-.15]:
   for yy in [-.2,-2.0]:box(xx,yy,.45,.2,.2,.9,wood)
  box(0,-2.1,.84,L,.14,.18,wood)
  # timber steps down from the deck in front of the doors (walkable floors, each a quarter of the deck height)
  for i in range(3):
   hgt=.75-i*.25;yy=-2.35-i*.4
   box(x,yy,hgt/2,2.6,.4,hgt,pick(['a8743f','b5804a','9c6a38']));place("step",x,yy,2.6,.4,hgt)
  for k in [-1,1]:box(x+k*1.35,-2.75,.55,.12,1.3,.12,wood,0,.6)
  box(-L/2+.05,-1.1,1.5,.12,2.0,.1,wood);box(-L/2+.05,-2.1,1.25,.14,.14,.6,wood);box(-L/2+.05,-.15,1.25,.14,.14,.6,wood)
  for i in range(3):box(-L/2+.7+i*.55,-1.7,1.32,.5,.5,.5,pick(['9a6a3c','8a5c30','a87a48']))
  cyl(-L/2+.9,-.75,1.45,.28,.75,'7a4a2a',10);cyl(-L/2+.9,-.75,1.86,.3,.06,'4a4a4a',10)
  place("deck",0,-1.1,L,2.1,1.0)
 else:door(x,0,True,-1.28)
r_dock_len=[6.0]
def shop(L,H1,x0,x1):
 box((x0+x1)/2,-.15,.85,x1-x0+.4,.45,.12,oak);box((x0+x1)/2,-.1,2.48,x1-x0+.4,.2,.2,wood)
 for x in [x0-.1,x1+.1]:box(x,-.08,1.65,.22,.22,1.6,wood)
 box((x0+x1)/2,-.02,1.7,x1-x0,.06,1.5,'5a3a2a')
 for z in [1.35,1.9]:
  box((x0+x1)/2,-.2,z,x1-x0-.1,.34,.06,oak)
  for i in range(int((x1-x0)/.36)):
   x=x0+.2+i*.36;c=pick(goods['apple']+goods['orange']+goods['cheese']+goods['bread']+['6a8ab0','8a5a2a'])
   if i%3==0:cyl(x,-.2,z+.14,.09,.22,c,8)
   elif i%3==1:box(x,-.2,z+.1,.2,.2,.16,c)
   else:gem(x,-.2,z+.12,.1,c)
def side_door(x):
 box(x,-.12,1.15,1.0,.1,2.2,dark)
 for i in range(5):box(x+(i-2)*.19,-.18,1.1,.17,.07,2.1,pick([oak,'965027','ae6532']))
 for z in [.6,1.7]:box(x,-.23,z,.95,.04,.08,iron)
 trigger("side",x,-.62)
def updoor(x,H1,H):
 box(x,-.12,H1+.82,.95,.1,1.25,dark)
 for i in range(5):box(x+(i-2)*.18,-.18,H1+.8,.16,.07,1.18,pick([oak,'965027','ae6532']))
 box(x,-.55,H1+.2,1.9,1.0,.14,oak)
 for xx in [x-.8,x+.8]:corbel(xx,H1+.13,1.0,.6)
 for xx in [x-.75,x+.75]:cyl(xx,-.75,H1+.45,.2,.42,pot,10,1.15);flowers(xx,-.75,H1+.78,.45)
 for k in [-1,1]:lamp(x+k*.75,-.45,H1+.95)
 sx,sy,sa=ap.X,ap.Y,round(atan2(ap.B,ap.A)/(pi/2))
 wx,wy,_=pt(x,-.5,0);axis(wx,wy,sa);saved=red[:];sr=RIDGE[:]
 set_tiles(['3e434d','4a4f5a','353a44','454a55'],['3a404c','454c5a','505868','2c313a']);roof(1.5,1.1,H1+1.4,.5,.26);set_tiles(saved,sr)
 axis(sx,sy,sa)
 for k in [-1,1]:box(x+k*.62,-.65,H1+1.3,.1,.6,.1,wood,0,-.9)
def market_marker(H1):
 """market sign on an iron scroll bracket at the left corner of the current wall (local x=0)"""
 box(-.7,-.25,H1+.95,1.4,.08,.08,iron)
 for i in range(6):a=i*.42;box(-.3-.22*cos(a),-.25,H1+.67+.24*sin(a),.06,.06,.06,iron)
 gem(-1.45,-.25,H1+.95,.11,gold);gem(-1.45,-.25,H1+1.1,.06,gold)
 box(-.95,-.25,H1+.35,.62,.05,.9,redc);cyl(-.95,-.3,H1+.32,.13,.24,gold,10,.55)
 for k in [-1,1]:box(-.95+k*.22,-.25,H1+.86,.03,.03,.16,iron)
SIGNS={'market':(redc,'bag'),'shop':('2f4f86','bag'),'bakery':('8a5a2a','loaf'),'healer':('3c6b3a','leaf'),'forge':(None,'anvil')}
SIGNS.update({'temple':('e8d8b0','sun'),'inn':('8a3a2a','cup'),'hall':('2f4f86','shield')})
def icon(kind,x,y,z,s=1.0):
 """the landmark's emblem, s = size, on a plane facing −y at y"""
 if kind=='bag':cyl(x,y,z-.05*s,.26*s,.48*s,gold,12,.5);cyl(x,y,z+.24*s,.1*s,.12*s,gold,8,1.5);box(x,y-.02,z+.17*s,.22*s,.05,.05*s,'8a5a2a')
 elif kind=='loaf':
  box(x,y,z,.8*s,.12,.36*s,'d79a4a');box(x,y-.02,z+.12*s,.66*s,.1,.14*s,'e8b060')
  for i in range(3):box(x+(i-1)*.22*s,y-.07,z+.05*s,.06*s,.03,.28*s,'a8682a',0,0)
 elif kind=='leaf':
  for k in [-1,1]:
   for i in range(4):gem(x+k*(.12+i*.07)*s,y,z+(.35-i*.16)*s,(.13-.02*i)*s,'4f8a3a')
  box(x,y-.02,z,.05*s,.05,.8*s,'2f5a28');cyl(x,y,z-.45*s,.24*s,.24*s,'d8cfc0',10,1.3)
 elif kind=='anvil':
  box(x,y,z+.18*s,1.0*s,.22,.22*s,iron);gem(x-.6*s,y,z+.18*s,.14*s,iron);box(x,y,z-.06*s,.36*s,.2,.3*s,iron);box(x,y,z-.28*s,.75*s,.22,.14*s,iron)
 elif kind=='crate':
  box(x,y,z,.7*s,.1,.6*s,oak)
  for i in [-1,1]:box(x+i*.32*s,y-.06,z,.07*s,.04,.6*s,wood);box(x,y-.06,z+i*.27*s,.7*s,.04,.07*s,wood)
  box(x,y-.07,z,.86*s,.03,.07*s,wood,.75)
 elif kind=='cup':
  cyl(x,y,z,.22*s,.5*s,'c9a060',12);cyl(x,y,z+.27*s,.25*s,.06*s,'efe6cf',12);box(x+.3*s,y,z,.1*s,.06,.32*s,'c9a060')
  for k in [-1,1]:cyl(x,y,z+k*.14*s,.235*s,.04*s,iron,12)
 elif kind=='shield':
  for c_,k_,d_ in [(gold,1.12,.0),('2f4f86',1.0,-.03)]:
   box(x,y+d_,z+.1*s,.7*s*k_,.08,.5*s*k_,c_);solid(*[[(x-.35*s*k_,q,z-.15*s),(x+.35*s*k_,q,z-.15*s),(x,q,z-.55*s*k_)] for q in [y+d_+.04,y+d_-.04]],c_)
  for i in range(3):box(x,y-.08,z+.25*s-i*.17*s,.5*s-.08*i*s,.03,.06*s,gold)
 elif kind=='sun':
  cyl(x,y,z,.01,.01,gold);gem(x,y,z,.3*s,gold)
  for i in range(8):a=i*tau/8;gem(x+.42*s*cos(a),y,z+.42*s*sin(a),.1*s,gold)
SIGNS.update({'shop':('2f4f86','crate')})
def disc(x,y,z,r,c,t=.08,n=20):
 ring=lambda yy:[(x+r*cos(i*tau/n),yy,z+r*sin(i*tau/n)) for i in range(n)][::-1]
 solid(ring(y-t/2),ring(y+t/2),c)
def emblem(kind,z):
 """big round emblem on the front gable of the current frame: the landmark's colour, gold rim, its icon"""
 c,ic=SIGNS[kind]
 disc(0,-.16,z,.82,gold,.08,24);disc(0,-.22,z,.72,c or '3a3230',.06,24)
 for i in range(12):a=i*tau/12;gem(.77*cos(a),-.22,z+.77*sin(a),.06,brass)
 icon(ic,0,-.28,z,1.15)
def sign_marker(H1,kind,s=1.6):
 """the landmark's hanging sign on an iron scroll bracket at the left corner of the current wall (local x=0); s scales it"""
 c,ic=SIGNS[kind];L=1.4*s
 box(-L/2,-.25,H1+.95,L,.1,.1,iron)
 for i in range(7):a=i*.4;box(-.3-.3*cos(a),-.25,H1+.6+.32*sin(a),.08,.08,.08,iron)
 gem(-L-.05,-.25,H1+.95,.14,gold);gem(-L-.05,-.25,H1+1.12,.08,gold)
 bx=-L+.45*s;f0=cloth_begin()
 for k in [-1,1]:box(bx+k*.32*s,-.25,H1+.86,.04,.04,.18,iron)
 if ic=='anvil':icon('anvil',bx,-.25,H1+.38,s*.85);cloth_end(f0,bx,-.25,H1+.95,.9*s,.9*s,swing=1);return
 box(bx,-.25,H1+.27,.8*s,.06,1.1*s,c);box(bx,-.25,H1+.27,.88*s,.04,1.18*s,gold)
 icon(ic,bx,-.31,H1+.27,s*.75);cloth_end(f0,bx,-.25,H1+.95,.9*s,1.3*s,swing=1)
def banner(z,c=redc):
 box(0,-.18,z+.72,.95,.07,.07,iron);f0=cloth_begin()
 box(0,-.16,z,.85,.06,1.4,c)
 for k in [-1,1]:box(k*.18,-.16,z-.75,.37,.06,.3,c)
 cyl(0,-.22,z-.1,.17,.32,gold,10,.55);gem(0,-.22,z+.12,.08,gold)
 cloth_end(f0,0,-.16,z+.7,.85,1.6)
def shed(r,MX,MY,H1):
 """open work shed on posts against the east wall: forge hearth with its own chimney, anvil on a stump, tool rack"""
 sw,sd,y0=r['shed'].get('w',3.4),r['shed'].get('d',4.4),r['shed'].get('y',.6);hs,ss=2.7,.75
 axis();x0=MX/2
 box(x0+sw/2,y0,.06,sw+.3,sd+.3,.12,rock[1])
 for i in range(int(sw/.6)):
  for j in range(int(sd/.6)):box(x0+.3+i*.6,y0-sd/2+.3+j*.6,.13,.56,.56,.04,pick(rock))
 for yy in [y0-sd/2,y0+sd/2]:box(x0+sw,yy,hs/2,.24,.24,hs,wood);box(x0+sw-.35,yy,hs-.35,.7,.14,.14,wood,-.9)
 box(x0+sw,y0,hs-.06,.22,sd+.3,.22,wood)
 axis(x0+sw/2,y0,0);roof(sw+.5,sd+.7,hs+.02,ss,.34)
 axis();hx,hy=x0+sw*.5,y0+sd/2-.85
 box(hx,hy,.5,1.7,1.2,1.0,pick(rock));box(hx,hy,1.03,1.4,.9,.08,'ffdf68');fx('fire',hx,hy,1.1,r=.6)
 for i in range(6):gem(hx+rr(-.5,.5),hy+rr(-.3,.3),1.1,.1,pick(['ffbc39','ffdf68','e06030']))
 cyl(hx,hy,1.85,.95,1.0,dark,4,.4)
 top=hs+ss*(sw/2+.25)+1.0
 for i in range(int((top-2.3)/.32)+1):box(hx,hy,top-.16-i*.32,.8 if i%2 else .7,.7 if i%2 else .8,.3,pick(rock))
 cyl(hx,hy,top+.2,.18,.4,'a0553a',10);fx('smoke',hx,hy,top+.45,r=.3)
 place("hearth",hx,hy,1.8,1.3)
 ax,ay=x0+sw*.55,y0-.6
 cyl(ax,ay,.35,.32,.7,bark,12);box(ax,ay,.82,.7,.26,.22,iron);box(ax,ay,.66,.3,.2,.16,iron);gem(ax-.42,ay,.84,.1,iron)
 place("anvil",ax,ay,.45)
 box(x0+.12,y0-.4,1.5,.08,2.2,.1,wood)
 for i in range(6):box(x0+.18,y0-1.3+i*.36,1.2,.05,.05,.7,pick([iron,wood]))
# ---------------------------------------------------------------- landmark bodies that are not boxes
def dome(x,y,z,r,c,ribs=8,n=7):
 # Preserve rounded sacred silhouette but give its terracotta surface the same
 # individually laid, rounded, overlapped tile construction as the R18 cottage.
 rows=max(7,round(r*5.1));segs=max(20,round(tau*r/.26));rrad=r
 for i in range(rows):
  a=i*pi/(2*rows);b=(i+1)*pi/(2*rows)
  count=max(8,round(segs*cos((a+b)/2)))
  cyl(x,y,z+r*(sin(a)+sin(b))*.475,r*cos(a)*.987,r*(sin(b)-sin(a))*.95+.012,dark,max(20,count),cos(b)/max(cos(a),.01))
  for j in range(count):
   t0=(j+.5*(i%2))*tau/count;t1=t0+tau/count;col=pick(red)
   def P(u,v,d=0):
    aa=a+(b-a)*u-.012*max(0,1-u);t=t0+(t1-t0)*v
    rad=r+.025+.035*sin(pi*v)+.040*(1-u)+d
    return (x+rad*cos(aa)*cos(t),y+rad*cos(aa)*sin(t),z+rad*sin(aa)*.95)
   u0=rr(.04,.55);v0=rr(.04,.54)
   for seg in range(4):
    u=seg/4;v=(seg+1)/4
    face(col,P(0,u),P(0,v),P(1,v),P(1,u));UV[-4:]=[((1+u0+.36*vv)/4,(v0+.4*uu)/2) for uu,vv in [(0,u),(0,v),(1,v),(1,u)]]
    face(col,P(0,v),P(0,u),P(0,u,-.06),P(0,v,-.06))
 for k in range(ribs):
  t=k*tau/ribs
  for i in range(3*n):
   a=(i+.5)*pi/2/(3*n);gem(x+r*1.025*cos(a)*cos(t),y+r*1.025*cos(a)*sin(t),z+r*sin(a)*.95+.04,.045+.02*(1-i/(3*n)),gold)
def temple(r):
 R.seed(r.get('seed',1));style(r.get('style','fernvale'));marble='e9d7bd'
 MX,MY,H=r.get('w',8.0),r.get('d',10.0),r.get('h',5.2);P=.8
 axis();box(0,0,P/2,MX+1.6,MY+1.6,P,rock[2]);place("wall",0,0,MX+.3,MY+.3)
 for i in range(int((MX+1.6)/.8)):box(-(MX+1.6)/2+.4+i*.8,-(MY+1.6)/2+.02,P-.06,.76,.1,.1,rock[4])
 box(0,0,P+H/2,MX,MY,H,marble)
 for fr,L in [((0,-MY/2,0),MX),((MX/2,0,1),MY),((-MX/2,0,3),MY),((0,MY/2,2),MX)]:
  axis(*fr);n=round(L/1.7)
  for course in range(4):
   z=P+.18+course*.36
   for ii in range(max(1,round(L/.72))):
    x=-L/2+(ii+.5)*L/round(L/.72)
    if fr[2]==0 and abs(x)<1.25:continue
    box(x,-.024,z,L/round(L/.72)-.022,.072,.338,pick(rock))
  for level in [P+1.53,P+H-1.62]:
   box(0,-.09,level,L+.13,.12,.09,rock[1])
  for i in range(n+1):
   x=-L/2+i*L/n;box(x,-.12,P+H/2,.42,.24,H,rock[3]);box(x,-.16,P+H-.2,.55,.3,.3,rock[2]);box(x,-.16,P+.25,.55,.3,.5,rock[2])
  for i in range(n):
   x=-L/2+(i+.5)*L/n
   if fr[2]==0 and abs(x)<1.4:continue
   win(x,0,P+2.6,.7,False,'lead');win(x,0,P+H-.95,.42,False,'roof')
  box(0,-.14,P+H-.05,L+.4,.3,.25,gold);box(0,-.12,P+H+.18,L+.6,.36,.22,rock[3])
  if fr[2] in (0,1):                                  # balustrade with urns along the visible roof edges
   box(0,-.05,P+H+.85,L,.24,.1,rock[3])
   for q in range(int(L/.3)):cyl(-L/2+.15+q*.3,-.05,P+H+.57,.07,.46,rock[2],6,.7)
   for i in range(n+1):
    x=-L/2+i*L/n;box(x,-.05,P+H+.6,.34,.34,.6,rock[3]);cyl(x,-.05,P+H+1.08,.16,.36,rock[2],10,1.5);gem(x,-.05,P+H+1.35,.1,gold)
 axis();rp=surface(ap,MX+.4,MY+.4,P+H+.25,.45,.39,post=False)
 for yy,rot in [(-MY/2,0),(MY/2,2)]:
  axis(0,yy,rot);gable_fill(ap,MX,P+H+.21,rp,yy,marble,False)
 axis()
 # portico: columns, pediment with a gold sun, great door, wide steps
 axis(0,-MY/2,0)
 for x in [-2.4,-.9,.9,2.4]:
  cyl(x,-1.3,P+H/2,.3,H-.3,rock[3],14);cyl(x,-1.3,P+.12,.42,.24,rock[2],12);cyl(x,-1.3,P+H-.2,.42,.22,gold,12)
 box(0,-.75,P+H+.05,5.6,1.7,.4,rock[3]);box(0,-1.62,P+H+.05,5.7,.06,.12,gold)
 axis(0,-MY/2-1.55,0);gable(5.6,P+H+.25,1.6,.25);gem(0,-.3,P+H+.85,.42,gold)
 for k in [-1,1]:box(k*1.42,-.12,P+H+1.05,3.05,.3,.22,rock[3],-k*.57)
 axis(0,-MY/2,0)
 box(0,-.1,P+1.6,2.0,.12,3.2,'c99a3a');box(0,-.14,P+1.6,.06,.1,3.1,'8a6420')
 for z in [P+.9,P+2.3]:
  for k in [-1,1]:gem(k*.5,-.2,z,.12,gold)
 arch(0,-.06,P+3.2,1.0,.1,'c99a3a')
 for k in [-1,1]:box(k*1.55,-.18,P+2.4,.6,.06,2.2,redc);gem(k*1.55,-.22,P+2.9,.14,gold)
 trigger("main",0,-.62)
 for i in range(4):
  hh=P-(i+1)*P/5;yy=-1.95-.1-i*.42
  box(0,yy-.6,hh/2,6.4-i*.0,.42+(1.2 if i==0 else 0),hh,pick(rock[1:]))
  place("step",0,yy,6.4,.42,hh)
 place("step",0,-.92,6.4,1.7,P)
 for k in [-1,1]:
  box(k*3.4,-2.8,P/2+.2,.6,2.0,P+.4,rock[3]);gem(k*3.4,-3.6,P+.55,.2,gold)
  box(k*3.4,-2.5,P+.75,.22,1.8,.12,rock[2],0,.25)
  for q in range(5):cyl(k*3.4,-1.8-q*.35,P+.55-.09*q,.07,.4,rock[2],6,.7)
  box(k*3.4,-3.7,P+.3,.5,.5,1.0,rock[3]);cyl(k*3.4,-3.7,P+.95,.2,.4,rock[2],10,1.5);gem(k*3.4,-3.7,P+1.25,.12,gold)
 # bell towers at the front corners, drum and dome in the middle
 for k in [-1,1]:
  axis();tx,ty=k*(MX/2-.2),-MY/2+.2;th=P+H+2.6
  box(tx,ty,th/2,2.0,2.0,th,marble)
  for i,j in [(0,-1),(1,0),(0,1),(-1,0)]:
   sx,sy,sa=ap.X,ap.Y,0;axis(tx+i*1.0,ty+j*1.0,{(0,-1):0,(1,0):1,(0,1):2,(-1,0):3}[(i,j)])
   arch(0,-.02,th-1.55,.42,.08,dark);gem(0,.3,th-1.45,.22,gold)
   for q in range(7):a=q*pi/6;box(.55*cos(a),-.07,th-1.55+.55*sin(a),.14,.1,.14,rock[3])
   win(0,0,th-4.2,.5,False,'lead');box(0,-.08,th-2.35,1.4,.12,.14,gold)
   axis()
   box(tx+i*1.04,ty+j*1.04,th-.1,2.1 if j else .12,.12 if j else 2.1,.2,gold)
  for i in [-1,1]:
   for j in [-1,1]:box(tx+i*1.0,ty+j*1.0,th/2,.3,.3,th,rock[3])
  gem(tx,ty,th-1.1,.22,gold)
  dome(tx,ty,th,1.05,'c35438',6,5);cyl(tx,ty,th+1.2,.12,.5,gold,8);gem(tx,ty,th+1.6,.2,gold)
 axis();dz=P+H+.6
 cyl(0,1.0,dz+.8,2.5,1.6,marble,24)
 for i in range(12):
  t=i*tau/12;box(2.52*cos(t),1.0+2.52*sin(t),dz+.8,.22,.22,1.6,rock[3])
 cyl(0,1.0,dz+1.65,2.65,.14,gold,24)
 dome(0,1.0,dz+1.7,2.6,'c35438',12,8)
 cyl(0,1.0,dz+4.3,.5,.9,marble,12);cyl(0,1.0,dz+4.8,.62,.1,gold,12);gem(0,1.0,dz+5.2,.42,gold);cyl(0,1.0,dz+5.9,.07,1.0,gold,6);gem(0,1.0,dz+6.45,.22,gold)
 for k in [-1,1]:
  axis(k*(MX/2+.5),-MY/2-1.0,0);cyl(0,0,P+.3,.45,.6,rock[3],10);flowers(0,.1,P+.75,.7)
def fountain(r):
 R.seed(r.get('seed',1));style(r.get('style','fernvale'));axis()
 RO=r.get('r',3.2);n=28;water='5fc4cc'
 for i in range(n):
  t=(i+.5)*tau/n;axis(RO*cos(t),RO*sin(t),0)
  box(0,0,.38,.46,2*pi*RO/n+.02,.76,pick(rock))
 axis()
 for i in range(n):
  t=(i+.5)*tau/n;box(RO*cos(t),RO*sin(t),.8,.62,2*pi*RO/n*1.05,.1,rock[3]) if False else None
 cyl(0,0,.8,RO+.32,.1,rock[3],40,1.0);cyl(0,0,.8,RO-.25,.12,water,40)
 cyl(0,0,.55,RO-.2,.1,water,40)
 cyl(0,0,.9,.6,1.8,rock[3],14);cyl(0,0,1.85,1.3,.32,rock[2],18,1.35);cyl(0,0,2.0,1.15,.06,water,18)
 cyl(0,0,2.45,.32,.9,rock[3],12);cyl(0,0,2.95,.7,.18,rock[2],14,1.3);cyl(0,0,3.05,.6,.05,water,14)
 st='eee0c8'                                           # statue: robed woman pouring from an urn on her shoulder
 cyl(0,0,3.2,.36,.22,rock[3],12);cyl(0,0,3.31,.42,.06,gold,12)
 cyl(0,0,3.82,.3,1.0,st,14,.62);cyl(0,0,4.5,.19,.4,st,12,.85);cyl(0,0,4.78,.22,.16,st,12,.7)
 gem(0,0,4.98,.17,st);gem(-.04,.1,5.1,.1,st);cyl(0,0,4.6,.25,.08,gold,12)
 for q in range(5):box(-.24+q*.12,-.0,3.62,.05,.5,.9,st,0,0) if False else None
 box(-.24,-.05,4.45,.1,.12,.55,st,0,.3);box(.24,-.12,4.55,.1,.12,.5,st,0,-.6)
 cyl(.28,-.3,4.85,.16,.3,st,10,.6);cyl(.28,-.3,5.02,.09,.08,gold,8);cyl(.28,-.3,4.68,.12,.06,gold,8,1.3)
 for q in range(9):gem(.32+.05*q,-.42-.13*q,4.72-q*q*.03,.06,'f4fcff')
 for i in range(8):
  t=i*tau/8;cyl(1.36*cos(t),1.36*sin(t),1.25,.045,1.25,'f4fcff',6);gem(1.36*cos(t),1.36*sin(t),.62,.09,'e8f8fb')
 for i in range(6):
  t=i*tau/6+.3;cyl(.78*cos(t),.78*sin(t),2.48,.04,.95,'f4fcff',6)
 for i in range(4):
  t=i*tau/4+pi/4;x,y=(RO+.25)*cos(t),(RO+.25)*sin(t)
  box(x,y,.6,.7,.7,1.2,rock[3]);cyl(x,y,1.45,.35,.5,rock[2],10,1.4);flowers(x,y,1.75,.7);gem(x,y,1.2,.08,gold)
 for i in range(3):box(0,-RO-.45-i*.35,.3-i*.1,2.0,.35,.6-i*.2,pick(rock))
 place("basin",0,0,RO+.35)
# ---------------------------------------------------------------- assembler
def awning(x0,x1,z,c,depth=1.1):
 """striped cloth awning on the current wall plane from x0 to x1, top edge at z, sloping out to −y"""
 n=max(3,int((x1-x0)/.34));sw=(x1-x0)/n;cs=[c,'f1e3c0']
 for i in range(n):
  box(x0+(i+.5)*sw,-depth/2,z-depth*.225,sw+.006,depth,.05,cs[i%2],0,.45)
  box(x0+(i+.5)*sw,-depth-.02,z-depth*.45-.1,sw*.92,.04,.2,cs[i%2])
 for x in [x0-.02,x1+.02]:box(x,-depth/2,z-depth*.225-.05,.05,depth,.05,iron,0,.45)
 box((x0+x1)/2,-.05,z+.04,x1-x0+.1,.1,.1,wood)
def oriel(x,w,z0):
 """bay window jutting from the front wall over the ground floor: corbels, three lights, little tiled cap"""
 d,h=.7,1.9
 box(x,-d/2,z0+h/2,w,d,h,wall)
 for k in [-1,1]:box(x+k*(w/2-.06),-d-.02,z0+h/2,.14,.14,h,wood)
 box(x,-d-.02,z0+.06,w+.1,.16,.14,wood);box(x,-d-.02,z0+h-.06,w+.1,.16,.14,wood)
 for k in [-1,0,1]:win(x+k*w*.3,-d,z0+h*.55,.42,False,'lead')
 for k in [-1,1]:corbel(x+k*(w/2-.2),z0,d,.55)
 box(x,-d/2-.05,z0+h+.18,w+.3,d+.35,.1,pick(red),0,.55)
 box(x,-d-.05,z0+h+.02,w+.3,.12,.1,dark)
def stepped(L,H,rise,steps=4):
 """stepped (crow-stepped) gable face standing in front of the front gable, stone coping on each step"""
 for i in range(steps):
  wk=L*(1-i/steps)+.1;z=H+i*rise/steps
  box(0,-.08,z+rise/steps/2+.1,wk,.3,rise/steps+.2,wall)
  for k in [-1,1]:box(k*(wk/2-.12),-.1,z+rise/steps+.22,.4,.4,.12,pick(rock))
 box(0,-.1,H+rise+.4,.5,.4,.5,pick(rock))
def wallbox(x,y,z,w,d,h,c=wall,cell=.55):
 """plaster body with its four sides cut into ~half-metre quads, so the baked shade varies over the wall
 (one quad per side takes the dark eave corners across the whole face and the plaster reads brown)"""
 x0,x1,y0,y1,z0,z1=x-w/2,x+w/2,y-d/2,y+d/2,z-h/2,z+h/2
 cs=[(x0,y0),(x1,y0),(x1,y1),(x0,y1)];nv=max(1,ceil(h/cell))
 for i in range(4):
  (ax_,ay_),(bx_,by_)=cs[i],cs[(i+1)%4];L=hypot(bx_-ax_,by_-ay_);nu=max(1,ceil(L/cell))
  for u in range(nu):
   p0=(ax_+(bx_-ax_)*u/nu,ay_+(by_-ay_)*u/nu);p1=(ax_+(bx_-ax_)*(u+1)/nu,ay_+(by_-ay_)*(u+1)/nu)
   for v in range(nv):
    za,zb=z0+h*v/nv,z0+h*(v+1)/nv
    face(c,(p0[0],p0[1],za),(p1[0],p1[1],za),(p1[0],p1[1],zb),(p0[0],p0[1],zb))
 face(c,(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1))
def cone_roof(cx,cy,z,r,h,cols=None,rows=9,n=28,lip=.07):
 """Bell-curved radial roof: overlapping individual patterned, moulded shingles."""
 cols=cols or red;rows=max(rows,ceil(r/.18));n=max(n,ceil(tau*r/.26))
 def Z(t):return z+h*max(0,1-t)**1.42+.095*t**7
 def P(t,angle,offset=0):return (cx+(r*t+offset)*cos(angle),cy+(r*t+offset)*sin(angle),Z(t))
 for j in range(rows):
  t0=max(.016,(j/rows)**1.12);t1=((j+1)/rows)**1.12
  count=max(5,round(n*(t0+t1)/2))
  for i in range(count):
   aa=(i+.5*(j%2))*tau/count;bb=aa+tau/count;col=pick(cols)
   u0=rr(.03,.55);v0=rr(.04,.54);jitter=rr(-.005,.005)
   def T(u,v):
    t=min(1.015,t0-.004+(t1-t0+.018)*u-.008*(v*2-1)**4*u)
    x,y,zz=P(t,aa+(bb-aa)*v,.015+.035*sin(pi*v)+.035*u+jitter)
    return x,y,zz+.017+.029*u+.020*sin(pi*v)
   def low(q):return q[0],q[1],q[2]-.052
   for seg in range(4):
    v=seg/4;vv=(seg+1)/4
    face(col,T(0,v),T(1,v),T(1,vv),T(0,vv));UV[-4:]=[((1+u0+.36*y)/4,(v0+.40*x)/2) for x,y in [(0,v),(1,v),(1,vv),(0,vv)]]
    q,p=T(1,v),T(1,vv);face(col,q,p,low(p),low(q))
   for v in [0,1]:
    q,p=T(0,v),T(1,v);face(col,q,p,low(p),low(q))
 cyl(cx,cy,z-.04,r+.13,.16,wood,n);cyl(cx,cy,z+.025,r+.15,.045,oak,n)
 cyl(cx,cy,z+h+.12,.09,.4,iron,8);gem(cx,cy,z+h+.4,.13,gold)
def round_wall(cx,cy,r,z0,z1,c=None,n=28,bands=()):
 """round tower wall: plaster or stone courses (c=None: stone blocks), timber bands at the given heights"""
 if c is None:
  k=0;z=z0
  while z<z1-.05:
   hh=min(.36,z1-z)
   for i in range(n):
    a=(i+.5*(k%2))*tau/n;box_r(cx,cy,r,a,z+hh/2,2*pi*r/n-.02,.3,hh-.02,pick(rock))
   z+=hh;k+=1
 else:
  nv=max(1,ceil((z1-z0)/.55))
  for v in range(nv):
   za,zb=z0+(z1-z0)*v/nv,z0+(z1-z0)*(v+1)/nv
   for i in range(n):
    a,b=i*tau/n,(i+1)*tau/n
    face(c,(cx+r*cos(a),cy+r*sin(a),za),(cx+r*cos(b),cy+r*sin(b),za),(cx+r*cos(b),cy+r*sin(b),zb),(cx+r*cos(a),cy+r*sin(a),zb))
 for zb in bands:
  for i in range(n):
   a,b=i*tau/n,(i+1)*tau/n;ro=r+.07
   face(wood,(cx+ro*cos(a),cy+ro*sin(a),zb-.1),(cx+ro*cos(b),cy+ro*sin(b),zb-.1),(cx+ro*cos(b),cy+ro*sin(b),zb+.1),(cx+ro*cos(a),cy+ro*sin(a),zb+.1))
def box_r(cx,cy,r,a,z,w,d,h,c):
 """box standing on a circle of radius r at angle a, its face tangent to the circle (any angle, unlike axis())"""
 ca,sa=cos(a),sin(a);ox,oy=cx+(r-d/2)*ca,cy+(r-d/2)*sa
 q=lambda u,v,zz:(ox+u*(-sa)+v*ca,oy+u*ca+v*sa,zz)
 solid([q(-w/2,-d/2,z-h/2),q(w/2,-d/2,z-h/2),q(w/2,d/2,z-h/2),q(-w/2,d/2,z-h/2)],[q(-w/2,-d/2,z+h/2),q(w/2,-d/2,z+h/2),q(w/2,d/2,z+h/2),q(-w/2,d/2,z+h/2)],c)
def tower_window(cx,cy,r,a,z,w=.55,h=.95):
 """lit arched window set into a round wall at angle a"""
 box_r(cx,cy,r+.05,a,z,w+.24,.12,h+.24,pick(rock));box_r(cx,cy,r+.09,a,z,w,.06,h,'ffdf68')
 box_r(cx,cy,r+.11,a,z,.05,.03,h,iron);box_r(cx,cy,r+.11,a,z,w,.03,.05,iron);box_r(cx,cy,r+.12,a,z-h/2-.1,w+.3,.22,.1,wood)
def windmill(x,y,r=1.5,h=7.4,sail=4.2,face_a=-pi/2):
 """windmill tower at (x,y): stone foot, plaster drum with timber bands, cone cap, four lattice sails facing face_a"""
 import street as st
 round_wall(x,y,r+.08,0,1.4);round_wall(x,y,r,1.4,h,wall,bands=(1.45,h*.62,h-.05))
 for a,z in [(face_a+.5,3.0),(face_a-.6,5.2),(face_a+2.2,4.4)]:tower_window(x,y,r,a,z)
 cone_roof(x,y,h,r+.45,2.3)
 hx,hy,hz=x+(r+.9)*cos(face_a),y+(r+.9)*sin(face_a),h+.75
 st.beam((x+r*.6*cos(face_a),y+r*.6*sin(face_a),hz),(hx,hy,hz),.13,wood,8);
 ux,uy=-sin(face_a),cos(face_a)
 for k in range(4):
  t=pi/4+k*pi/2;dx,dz=cos(t),sin(t)
  tip=(hx+ux*dx*sail,hy+uy*dx*sail,hz+dz*sail);st.beam((hx,hy,hz),tip,.07,wood)
  px,pz=-dz,dx
  for o in [.15,.75]:
   a0=(hx+ux*(dx*.7+px*o),hy+uy*(dx*.7+px*o),hz+dz*.7+pz*o);a1=(hx+ux*(dx*sail+px*o),hy+uy*(dx*sail+px*o),hz+dz*sail+pz*o)
   st.beam(a0,a1,.03,oak)
  for j in range(7):
   f=.7+(sail-.7)*j/6;b0=(hx+ux*dx*f,hy+uy*dx*f,hz+dz*f);b1=(hx+ux*(dx*f+px*.8),hy+uy*(dx*f+px*.8),hz+dz*f+pz*.8);st.beam(b0,b1,.025,oak)
  if k%2==0:
   q=lambda f,o:(hx+ux*(dx*f+px*o)-sin(face_a+pi/2)*0+cos(face_a)*.04,hy+uy*(dx*f+px*o)+sin(face_a)*.04,hz+dz*f+pz*o)
   face('f1e3c0',q(1.2,.18),q(sail-.2,.18),q(sail-.2,.72),q(1.2,.72));face('f1e3c0',q(1.2,.72),q(sail-.2,.72),q(sail-.2,.18),q(1.2,.18))
 gem(hx,hy,hz,.22,iron);place("tower",x,y,2*r+.3,2*r+.3)
def waterwheel(x,y,r=1.6,side=1):
 """undershot water wheel against an east/west wall (axle along x) in a stone race with a trickle of water"""
 import street as st
 wx=x+side*.5
 st.spoked_wheel(wx,y,r+.25,r,.45,12,'x')
 for i in range(12):
  a=i*tau/12;box(wx,y+r*.98*cos(a),r+.25+r*.98*sin(a),.5,.12,.32,pick(st.planks))
 for k in [-1,1]:box(wx,y+k*(r+.35),.45,1.4,.35,.9,pick(rock))
 box(wx,y,.04,1.2,2*r+.9,.08,'2a4650');box(wx+side*.1,y-r-.3,r*1.9,.6,.5,.18,wood)
 place("wheel",wx,y,1.2,2*r+.9)
def sawshed(r,MX,MY):
 """open saw shed on posts against the east wall: plank floor, saw bench with a big round blade, log pile, sawdust"""
 import street as st
 o=r['sawshed'];sw,sd,y0=o.get('w',3.4),o.get('d',4.6),o.get('y',0);hs,ss=2.9,.7
 axis();x0=MX/2
 box(x0+sw/2,y0,.07,sw+.3,sd+.3,.14,oak)
 for i in range(int(sd/.32)):box(x0+sw/2,y0-sd/2+.16+i*.32,.15,sw+.2,.3,.03,pick(st.planks))
 for yy in [y0-sd/2,y0,y0+sd/2]:box(x0+sw,yy,hs/2,.24,.24,hs,wood);box(x0+sw-.35,yy,hs-.35,.7,.14,.14,wood,-.9)
 box(x0+sw,y0,hs-.06,.22,sd+.3,.22,wood)
 axis(x0+sw/2,y0,0);roof(sw+.5,sd+.7,hs+.02,ss,.34)
 axis();bx,by=x0+sw*.5,y0-.3
 box(bx,by,.8,1.0,2.8,.12,oak)
 for k in [-1,1]:
  for j in [-1,1]:box(bx+k*.4,by+j*1.2,.42,.12,.12,.75,wood)
 st.hlog(bx,by+.4,1.08,.2,1.6,bark,cut,'y')
 for i in range(24):
  a=i*tau/24;rad=.62 if i%2 else .55;face(steel,(bx+.0,by-.6,.86),(bx,by-.6+rad*cos(a),.86+rad*sin(a)),(bx,by-.6+rad*cos(a+tau/24),.86+rad*sin(a+tau/24)))
  face(steel,(bx,by-.6+rad*cos(a+tau/24),.86+rad*sin(a+tau/24)),(bx,by-.6+rad*cos(a),.86+rad*sin(a)),(bx+.0,by-.6,.86))
 cyl(bx,by-.6,.86,.08,.1,iron,8)
 for i,(dy,dz) in enumerate([(-.6,.25),(0,.25),(.6,.25),(-.3,.68),(.3,.68)]):st.hlog(x0+sw+.65,y0+1.2+dy*.9,dz,.22,2.2,bark,cut,'x')
 for i in range(8):box(bx+rr(-.6,.6),by+rr(-1.6,1.6),.18,rr(.2,.4),rr(.2,.4),.04,'e6c58a')
 place("saw",bx,by,1.4,3.0)
def tents(n,MX,MY,side=-1,tw=2.2,td=2.8,th=2.2):
 """row of closed canvas field tents along a long wall (infirmary overflow): posts, pitched cloth, scalloped edge, cot inside"""
 cl=['f1e3c0','e9d6ad','f4e8cc']
 for i in range(n):
  axis();y=-MY/2+tw/2+.2+i*(tw+.05);x=side*(MX/2+td/2+.1)
  for dx_ in [-td/2,td/2]:
   for dy_ in [-tw/2,tw/2]:box(x+dx_,y+dy_,th/2,.1,.1,th,wood)
  axis()
  for k in [-1,1]:box(x,y+k*tw/4,th+.25,td+.3,tw/2+.12,.05,cl[i%3],0,k*.45)
  for k in [-1,1]:box(x+side*(td/2+.15),y+k*tw/4,th+.08,.04,tw/2,.22,cl[(i+1)%3])
  box(x,y,th+.52,td+.35,.1,.08,wood)
  for k in [-1,1]:box(x,y+k*(tw/2-.03),th/2+.05,td,.04,th-.1,cl[(i+k)%3])
  box(x+side*td/2,y,th/2+.05,.04,tw,th-.1,cl[i%3]);box(x+side*(td/2+.03),y,th*.42,.03,.9,th*.8,'d8c8a0')
  for k in [-1,1]:box(x+side*(td/2+.05),y+k*.5,th*.42,.03,.06,th*.8,'b08a52')
  box(x+.2,y,.35,1.6,.7,.12,'e8e0d0')
  for dx_ in [-.55,.95]:box(x+dx_,y,.18,.08,.6,.36,wood)
 axis()
def building(r):
 R.seed(r.get('seed',1));style(r.get('style','fernvale'))
 MX,MY,H1,H,S=r['w'],r['d'],2.6,r.get('eave',4.0),r.get('slope',1.15)
 J=r.get('jetty',0);up=r.get('upper','half');bk=r.get('base','stone');one=r.get('storeys',2)==1;three=r.get('storeys',2)==3
 if one:H1,J,up=H,0,'none'                       # single storey: the ground floor reaches the eave
 wz=1.6 if one else H1+1.35                      # window height on the front / sides
 UX,UY,UL,UD=J/2,-J/2,MX+J,MY+J
 axis();wallbox(0,0,H1/2,MX,MY,H1);place("wall",0,0,MX+.3,MY+.3)
 if not one:wallbox(UX,UY,(H1+H)/2,UL,UD,H-H1)
 RW,RD,RZ=UL+.55,UD+r.get('overhang',1.0),H-.04;top=RZ+S*RW/2
 hip=r.get('hip')
 if hip:
  # hipped roof (all four sides slope): no gable walls
  from towns3 import hip_roof
  axis();hip_roof(UX,UY,RZ-.05,UL+.7,UD+.7,hip,list(red))
  top=RZ+hip
 else:
  brows=[]
  for side,along in r.get('dormers',[]):
   count=sum(q[0]==side for q in r.get('dormers',[]))
   brows.append((side,along-UY,1.12 if count>1 else 1.53,1.55 if count>1 else 1.89))
  axis(UX,UY,0);rp=surface(ap,RW,RD,RZ,S,.34,brows,UL/2)
 gc=pick(rock) if r.get('stone_gable') else None
 if not hip:
  axis(UX,-MY/2-J,0);gable_fill(ap,UL,H,rp,-MY/2-J-UY,gc,not r.get('stone_gable'))
  axis(UX,MY/2,2);gable_fill(ap,UL,H,rp,MY/2-UY,gc,not r.get('stone_gable'))
 if r.get('stone_gable'):
  # coursed stone over the gable faces, the same blocks as the ground floor
  for fr in [(UX,-MY/2-J,0),(UX,MY/2,2)]:
   axis(*fr);rise=S*UL/2;n=int(rise/.36)
   for i in range(n):
    z=H+.18+i*.36;hw=UL/2*(1-(i+.5)/n)-.15;m=max(1,int(2*hw/.62))
    for j in range(m):box(-hw+(j+.5)*2*hw/m,-.14,z,2*hw/m-.05,.12,.32,pick(rock))
 r_dock_len[0]=r.get('w',6)-.8
 w=r.get('wing')
 if w:
  BX,BL,BD,BH=w.get('x',.3),w.get('w',MX-1.4),w.get('d',2.6),H-.6
  axis();wallbox(BX,MY/2+BD/2,BH/2,BL,BD,BH);place("wall",BX,MY/2+BD/2,BL+.3,BD+.3)
  axis(BX,MY/2+BD/2+.1,0);roof(BL+.1,BD+.9,BH+.05,S,.36)
  if r.get('flare'):flare(BL+.1,BD+.9,BH+.05,.6)
  ridge_post(0,BD/2+.55,BH+.05+S*(BL+.1)/2+.1,.9)
  axis(BX,MY/2+BD,2);gable(BL,BH,S*BL/2);base(bk,BL,min(H1,BH),[]);upper(up,BL,H1,BH-H1,[-BL/2,0,BL/2])
  axis(BX+BL/2,MY/2+BD/2,1);base(bk,BD,min(H1,BH),[]);upper(up,BD,H1,BH-H1,[-BD/2,BD/2])
  axis(BX-BL/2,MY/2+BD/2,3);base(bk,BD,min(H1,BH),[]);upper(up,BD,H1,BH-H1,[-BD/2,BD/2])
 # front: ground floor, entrance, jetty, upper windows, gable timbers, marker
 dx=r.get('door_x',-.9);axis(0,-MY/2,0)
 fs=r.get('front_shop')
 fg=r.get('front_windows',[]) if one else r.get('front_ground_windows',[])
 base(bk,MX,H1,[(dx-1.1,dx+1.1,0,3.3)]+[(x-.6,x+.6,.9,2.4) for x in fg]+([(fs[0],fs[1],.95,2.45)] if fs else []))
 if not one:
  for x in fg:win(x,0,1.6,.62,True,'lead');box(x,-.4,.9,1.3,.36,.24,wood);flowers(x,-.45,1.15,1.2)
 if bk!='timber':
  for k in [-1,1]:
   for i in range(7):box(k*MX/2,-.05,.18+i*.36,.4 if i%2 else .26,.3,.34,pick(rock))
 entry(r.get('entry','arch-hood'),dx,H1)
 axis(0,-MY/2,0)
 if fs:shop(MX,H1,fs[0],fs[1])
 for side,a0,a1,c in r.get('awnings',[]):
  if side==0:axis(0,-MY/2,0);awning(a0,a1,2.75,c)
 axis(0,-MY/2,0)
 if J:
  for x in [-MX/2+.25,-2.1,.45,2.0,MX/2-.25]:corbel(x,H1,J)
 axis(UX,-MY/2-J,0)
 if J:
  box(0,-.1,H1+.12,UL+.25,.3,.26,wood)
  for i in range(13):box(-UL/2+.3+i*(UL-.6)/12,-.22,H1-.02,.14,.2,.14,oak)
 upper(up,UL,H1+.2,H-H1-.2,[-UL/2,-1.95,1.95,UL/2],[(-2.55,1),(2.55,-1)])
 fw=r.get('front_windows',[-1.2,1.2])
 for zz in [wz]+([wz+2.3] if three else []):
  for x in fw:
   if r.get('oriel') and abs(x-r['oriel'][0])<.9 and zz==wz:continue
   win(x,0,zz,.62,True,'lead');box(x,-.4,zz-.7,1.3,.36,.24,wood);flowers(x,-.45,zz-.45,1.2)
   if r.get('trailing',True):flowers(x,-.6,zz-.85,.9)
 if three:box(0,-.1,H1+2.4,UL+.22,.22,.2,wood)
 if r.get('oriel'):oriel(*r['oriel'],z0=H1+.35)
 if r.get('stepped'):stepped(UL,H,S*UL/2)
 if r.get('banner',True):banner(H1+1.65)
 if hip:box(0,-.1,H+.05,UL+.2,.24,.24,wood)
 elif r.get('stone_gable'):box(0,-.16,H+.05,UL+.3,.2,.22,pick(rock))
 if r.get('marker') and r.get('emblem',True):emblem(r['marker'],H+1.0)
 elif not hip:win(0,0,H+(2.0 if S>1 else .6),.4,False,'roof')
 if r.get('marker'):
  axis(-MX/2,-MY/2-J,0);sign_marker(min(H1,2.6),r['marker'])
 # east: shop opening + side door on the ground floor, upper windows / door, cross gables / dormers
 axis(MX/2,0,1)
 sh=r.get('shop',(-MY/2+.1,1.2))
 holes=[(sh[0],sh[1],.95,2.45)] if sh else []
 sd=r.get('side_door',MY/2-.9)
 if sd is not None:holes.append((sd-.6,sd+.6,0,2.3))
 gw=r.get('ground_windows',[])
 holes+=[(x-.6,x+.6,.9,2.4) for x in gw]
 base(bk,MY,H1,holes)
 if sh:shop(MY,H1,*sh)
 if sd is not None:side_door(sd)
 for x in gw:win(x,0,1.6,.62,True,'lead');box(x,-.4,.9,1.3,.36,.24,wood);flowers(x,-.45,1.15,1.2)
 if J:
  for x in [-MY/2+.25,0,MY/2-.25]:corbel(x,H1,J)
 axis(MX/2+J,UY,1)
 if J:
  box(0,-.1,H1+.12,UD+.25,.3,.26,wood)
  for i in range(15):box(-UD/2+.3+i*(UD-.6)/14,-.22,H1-.02,.14,.2,.14,oak)
 upper(up,UD,H1+.2,H-H1-.2,[-UD/2,-2.6,-.75,1.15,UD/2],[(-3.0,1),(-1.95,-1)])
 for zz in [H1+.85]+([H1+3.15] if three else []):
  for x in ([] if one else r.get('east_windows',[-1.7])):
   win(x,0,zz,.62,False,'lead');box(x,-.4,zz-.65,1.2,.34,.22,wood);flowers(x,-.45,zz-.43,1.05)
 if three:box(0,-.1,H1+2.4,UD+.22,.22,.2,wood)
 for side,a0,a1,c in r.get('awnings',[]):
  if side==1:awning(a0,a1,2.75,c)
 if r.get('updoor') is not None:updoor(r['updoor'],H1,H)
 box(0,-.28,H-.12,UD+.5,.16,.14,iron)
 if not one:cyl(-UD/2+.3,-.3,(H1+H)/2+.1,.07,H-H1-.2,iron,8)
 for side,along,GW in r.get('cross',[]):
  GH,GS=1.25,1.0
  xf=side*(MX/2+J*(side>0)-.15)+(0 if side>0 else 0)
  cx0=UX if side>0 else UX
  axis(xf,along,1 if side>0 else 3)
  box(0,.9,H+GH/2,GW,1.8,GH+.1,wall)
  for k in [-1,1]:box(k*(GW/2-.05),-.08,H+GH/2,.18,.2,GH,wood)
  box(0,-.1,H+GH-.05,GW+.1,.22,.2,wood);box(0,-.1,H+.08,GW+.1,.22,.2,wood)
  win(0,0,H+.68,.5,False,'lead')
  gl=abs(xf-UX)+.45;axis(xf+side*(.45-gl/2),along,1 if side>0 else 3);cr=surface(ap,GW+.36,gl,H+GH-.02,GS,.32)
  axis(xf,along,1 if side>0 else 3);gable_fill(ap,GW,H+GH,cr,-gl/2+.12)
 # west and back
 axis(-MX/2,0,3);base(bk,MY,H1,[]);upper(up,MY,H1,H-H1,[-MY/2,-1.5,1.5,MY/2])
 for k in [-1,1]:win(k*1.6,0,1.6 if one else H1+.8,.55,True,'lead')
 axis(0,MY/2,2);base(bk,MX,H1,[]);axis(UX,MY/2,2);upper(up,UL,H1,H-H1,[-UL/2,UL/2])
 if r.get('ivy'):
  for fr,xs in [((0,-MY/2,0),[-MX/2+.15,MX/2-.15]),((MX/2,0,1),[-MY/2+.15,MY/2-.15])]:
   axis(*fr)
   for x in xs:
    for j in range(int(H/.26)):
     h=.31+j*.25;spread=.30+.19*sin(j*1.31)**2
     flowers(x+.14*sin(j*1.37),-.24-.025*sin(j),h,spread)
     if j%3==0:flowers(x+.23*sin(j*1.91),-.31,h+.12,.32)
 if r.get('shed'):shed(r,MX,MY,H1)
 if r.get('sawshed'):sawshed(r,MX,MY)
 if r.get('waterwheel'):axis();waterwheel(*r['waterwheel'])
 if r.get('windmill'):axis();windmill(*r['windmill'])
 if r.get('tents'):tents(r['tents'][0],MX,MY,r.get('tents_side',-1))
 if r.get('spires'):
  axis(UX,UY,0)
  for i in [-1,1]:
   for j in [-1,1]:
    box(i*UL/2,j*UD/2,H+.4,.34,.34,1.0,pick(rock));cyl(i*UL/2,j*UD/2,H+1.0,.2,.2,rock[3],8);gem(i*UL/2,j*UD/2,H+1.15,.14,gold)
   cyl(0,i*(RD/2+.05),top+.5,.05,1.0,gold,6);gem(0,i*(RD/2+.05),top+1.05,.12,gold)
 if r.get('belltower'):
  # bell tower on the east side by the front: coursed stone shaft, open belfry with a bronze bell, tiled spire
  tw=r['belltower'];tx,ty=MX/2+tw/2-.15,-MY/2+tw/2+.2;th=top+.6
  axis();place("wall",tx,ty,tw+.2,tw+.2)
  z=0;i=0
  while z<th-.05:
   h=min(.36,th-z);off=.25*(i%2)
   box(tx,ty,z+h/2,tw-.06,tw-.06,h,rock[1])
   for sx,sy,w_,d_ in [(0,-1,tw,.06),(0,1,tw,.06),(-1,0,.06,tw),(1,0,.06,tw)]:
    box(tx+sx*tw/2,ty+sy*tw/2,z+h/2,w_-.02 if sy else .06,d_-.02 if sx else .06,h-.03,pick(rock))
   z+=h;i+=1
  for zz in [th*.45]:
   for sx,sy in [(0,-1),(1,0)]:box(tx+sx*(tw/2+.03),ty+sy*(tw/2+.03),zz,.36 if sy else .04,.04 if sy else .36,.7,dark)
  bz=th+.05;bh=1.5
  box(tx,ty,bz,tw+.2,tw+.2,.12,rock[3])
  for sx in [-1,1]:
   for sy in [-1,1]:box(tx+sx*(tw/2-.12),ty+sy*(tw/2-.12),bz+bh/2,.24,.24,bh,pick(rock))
  for sx,sy in [(0,-1),(0,1),(-1,0),(1,0)]:
   box(tx+sx*(tw/2-.12),ty+sy*(tw/2-.12),bz+bh-.12,tw-.1 if sy else .24,.24 if sy else tw-.1,.24,pick(rock))
  cyl(tx,ty,bz+bh*.55,.32,.5,'b8862f',12,.45);cyl(tx,ty,bz+bh*.27,.36,.08,'a87628',12);gem(tx,ty,bz+bh*.85,.08,iron)
  box(tx,ty,bz+bh+.06,tw+.3,tw+.3,.12,rock[3])
  sz=bz+bh+.12;sh=tw*1.5
  ring=lambda zz,q:[(tx+q*cx_,ty+q*cy_,zz) for cx_,cy_ in [(-1,-1),(1,-1),(1,1),(-1,1)]]
  for k in range(4):
   a_,b_=ring(sz,tw/2+.15)[k],ring(sz,tw/2+.15)[(k+1)%4]
   face(pick(red),a_,b_,(tx,ty,sz+sh))
  cyl(tx,ty,sz+sh+.25,.04,.5,gold,6);box(tx,ty,sz+sh+.38,.28,.04,.05,gold)
 c=r.get('chimney')
 if c:
  axis();cx,cy=UX+c[0],c[1];chimney(cx,cy,RZ+S*(RW/2-abs(c[0]))+1.7+(1.0 if len(c)>3 else 0),c[2] if len(c)>2 else 'iron',H,c[3] if len(c)>3 else 1.0)
 axis()
# ---------------------------------------------------------------- surroundings: prop slots filled by seed
LIB={'stall':['stall-produce','stall-goods','stall-cloth'],'small':['fruit-crate','orange-crate','grain-sacks','barrel','hero:crate','hero:crate-stack','hero:sack','hero:barrel','mira:scroll-barrel'],
 'green':['hero:flower-pot','mira:planter','hero:bush','mira:flower-bush','mira:lupins'],'sign':['chalkboard','mira:sign-post'],'awning':['shop-awning']}
def bread_oven():
 axis();box(0,0,.45,1.8,1.6,.9,pick(rock));place("oven",0,0,1.9,1.7)
 for i in range(6):a0,a1=i*pi/12,(i+1)*pi/12;cyl(0,.1,.9+.75*(sin(a0)+sin(a1))/2,.78*cos(a0),.75*(sin(a1)-sin(a0))+.02,pick(rock),16,cos(a1)/cos(a0))
 arch(0,-.7,1.05,.32,.12,dark);box(0,-.77,1.0,.5,.04,.22,'ffdf68');fx('fire',0,-.8,1.0,r=.3)
 for i in range(4):box(.35,.45,1.75+i*.3,.42,.42,.3,pick(rock))
 fx('smoke',.35,.45,2.95,r=.22)
 box(.9,-.4,.95,.4,.9,.06,wood);box(.9,-.85,.5,.08,.08,1.0,wood)
def garden_bed():
 axis();place("bed",0,0,1.7,1.1)
 for k in [-1,1]:box(0,k*.5,.15,1.7,.1,.3,wood);box(k*.8,0,.15,.1,1.1,.3,wood)
 box(0,0,.22,1.5,.9,.12,'5a3a22')
 for i in range(6):flowers(-.55+i*.22,0,.4,.3)
 for i in range(5):gem(-.6+i*.3,rr(-.3,.3),.5,.07,pick(['c8342a','d8452e','f09a2a']))
def herb_rack():
 axis();place("rack",0,0,1.8,.5)
 for k in [-1,1]:box(k*.85,0,.9,.1,.1,1.8,wood);box(k*.85,0,.06,.4,.4,.12,wood)
 box(0,0,1.75,1.9,.1,.1,wood)
 for i in range(6):box(-.65+i*.26,0,1.62,.02,.02,.25,'8a6a3c');flowers(-.65+i*.26,0,1.35,.22)
def shop_awning_blue():
 saved=mk.stripe[:];mk.stripe[:]=['2f4f86','f0e6cc'];mk.shop_awning();mk.stripe[:]=saved
def big_sign(kind='market'):
 """the landmark's standing sign by the path: big board on two posts with the emblem (same for this landmark type in every town)"""
 axis();c,ic=SIGNS[kind];place("sign",0,0,1.7,.35)
 for k in [-1,1]:box(k*.75,0,1.25,.14,.14,2.5,wood);gem(k*.75,0,2.58,.09,gold)
 box(0,0,2.38,1.75,.12,.12,wood)
 if ic=='anvil':
  box(0,-.02,1.65,1.4,.08,1.05,'3a3230');box(0,-.03,1.65,1.48,.06,1.13,iron);icon('anvil',0,-.09,1.68,1.0)
 else:
  box(0,-.02,1.65,1.4,.08,1.05,c);box(0,-.03,1.65,1.48,.06,1.13,gold);icon(ic,0,-.09,1.65,1.35)
 box(0,0,.12,1.9,.5,.24,pick(rock))
def anvil_stand():
 axis();cyl(0,0,.32,.36,.64,bark,12);icon('anvil',0,0,.82,.8);place("anvil",0,0,.45)
 box(.5,.1,.7,.05,.05,.9,wood,0,0);box(.5,.1,1.12,.12,.2,.12,iron)
def quench_barrel():
 axis();barrel(0,0,.9);cyl(0,0,.86,.33,.04,'4f8fa0',16);place("barrel",0,0,.42)
 for i in range(2):box(-.1+i*.2,0,.95,.04,.04,.5,iron,.3*(i-.5))
def coal_pile():
 axis();place("coal",0,0,.75)
 for i in range(30):a=rr(0,tau);d=rr(0,.6);gem(d*cos(a),d*sin(a),.12+(.6-d)*.5,rr(.1,.17),pick(['2a2628','352f30','1f1c1d']))
 for i in range(4):gem(rr(-.3,.3),rr(-.3,.3),.3,.08,'e06030')
def wheel(x,y,z,r,t=.12):
 ring=lambda yy:[(x+r*cos(i*tau/12),yy,z+r*sin(i*tau/12)) for i in range(12)][::-1]
 solid(ring(y-t/2),ring(y+t/2),wood);gem(x,y-t/2-.03,z,.07,iron);gem(x,y+t/2+.03,z,.07,iron)
def ore_cart():
 axis();place("cart",0,0,1.5,1.0)
 box(0,0,.75,1.4,.9,.5,oak);box(0,0,.52,1.5,1.0,.06,wood)
 for k in [-1,1]:
  for j in [-1,1]:wheel(k*.5,j*.53,.3,.3)
 for i in range(12):gem(rr(-.5,.5),rr(-.3,.3),1.05,rr(.1,.16),pick(['6a6a72','8a7a6a','b08850','5a5a60']))
 box(.95,0,.8,.6,.08,.08,wood)
def brazier():
 axis();place("brazier",0,0,.35)
 for i in range(3):a=i*tau/3;box(.2*cos(a),.2*sin(a),.5,.05,.05,1.0,iron,.15*cos(a),.15*sin(a))
 cyl(0,0,1.05,.36,.22,iron,10,1.3);box(0,0,1.15,.4,.4,.06,'ffdf68')
 for i in range(5):gem(rr(-.15,.15),rr(-.15,.15),1.3+i*.06,.12-.015*i,pick(['ffbc39','ffdf68','f08030']))
 fx('fire',0,0,1.25,r=.45)
def statue():
 axis();place("statue",0,0,.75)
 box(0,0,.45,1.2,1.2,.9,rock[3]);box(0,0,.95,1.3,1.3,.12,rock[2])
 cyl(0,0,1.65,.38,1.3,'eee0c8',12,.55);cyl(0,0,2.38,.24,.22,'eee0c8',10,.8);gem(0,0,2.62,.17,'eee0c8')
 box(.28,-.12,2.05,.12,.12,.55,'eee0c8',0,-.6);cyl(.36,-.32,2.32,.12,.22,gold,10,1.3)
def offering_table():
 axis();place("table",0,0,1.4,.7)
 box(0,0,.75,1.4,.7,.1,'e8d8b0');box(0,0,.38,1.2,.5,.75,rock[3]);box(0,-.36,.6,1.3,.04,.35,redc)
 for i in range(5):x=-.5+i*.25;cyl(x,.1,.9,.04,.2,'f4ecd8',6);gem(x,.1,1.04,.04,'ffdf68')
 cyl(0,-.1,.86,.16,.12,gold,10,1.4)
def flour_sacks():
 axis();place("sack",.2,0,1.3,.8)
 for i,(x,y,r) in enumerate([(-.2,0,.34),(.35,.1,.34),(.1,-.25,.3),(.05,.05,.3)]):sack(x,y,r) if i<3 else None
 sack(.1,0,.3);box(.1,-.2,.95,.35,.02,.25,'f4ecd8')
def display_table(kind='goods'):
 axis();place("table",0,0,1.6,.8)
 box(0,0,.82,1.6,.8,.08,oak)
 for k in [-1,1]:
  for j in [-1,1]:box(k*.72,j*.32,.4,.08,.08,.8,wood)
 box(0,-.41,.72,1.6,.04,.25,redc)
 for i in range(8):
  x=-.65+(i%4)*.43;y=-.18+(i//4)*.36
  if kind=='bread':box(x,y,.93,.34,.18,.14,pick(goods['bread']))
  else:
   c=pick(goods['apple']+goods['cheese']+['6a8ab0','8a5a2a']);(cyl(x,y,.95,.12,.18,c,8) if i%2 else box(x,y,.94,.24,.2,.16,c))
def bread_table():display_table('bread')
def herb_pots():
 axis();place("pots",0,0,1.1,.7)
 for i,(x,y,r) in enumerate([(-.35,0,.22),(.05,.15,.18),(.4,-.05,.24),(.0,-.25,.15)]):
  cyl(x,y,r*.9,r,r*1.8,pot,10,1.2);flowers(x,y,r*1.9,r*1.6)
def street_lamp():
 axis();place("lamp",0,0,.2)
 box(0,0,.12,.4,.4,.24,pick(rock));cyl(0,0,1.4,.07,2.6,iron,8);box(.3,0,2.62,.6,.06,.06,iron);lamp(.55,.12,2.3)
def flower_bed():
 axis();place("bed",0,0,1.1)
 for i in range(16):a=i*tau/16;box(1.0*cos(a),1.0*sin(a),.15,.36,.2,.3,pick(rock)) if False else None
 cyl(0,0,.15,1.05,.3,rock[3],16);cyl(0,0,.32,.95,.06,'5a3a22',16)
 for i in range(7):a=i*tau/7;flowers(.55*cos(a),.55*sin(a),.5,.45)
 flowers(0,0,.6,.5)
KIT_PROPS={'bread-oven':(bread_oven,(0,0)),'garden-bed':(garden_bed,(0,0)),'herb-rack':(herb_rack,(0,0)),'shop-awning-blue':(shop_awning_blue,(0,0)),
 'anvil-stand':(anvil_stand,(0,0)),'quench-barrel':(quench_barrel,(0,0)),'coal-pile':(coal_pile,(0,0)),'ore-cart':(ore_cart,(0,0)),
 'brazier':(brazier,(0,0)),'statue':(statue,(0,0)),'offering-table':(offering_table,(0,0)),'flour-sacks':(flour_sacks,(0,0)),
 'display-table':(display_table,(0,0)),'bread-table':(bread_table,(0,0)),'herb-pots':(herb_pots,(0,0)),'street-lamp':(street_lamp,(0,0)),'flower-bed':(flower_bed,(0,0))}
for _k in ['market','shop','bakery','healer','forge','temple']:KIT_PROPS['sign-'+_k]=((lambda k:(lambda:big_sign(k)))(_k),(0,0))
def prop(name):
 if name in KIT_PROPS:fn,(ox,oy)=KIT_PROPS[name];return fn,ox,oy
 mod,n=(mk,name) if ':' not in name else ({'hero':hh,'mira':mh}[name.split(':')[0]],name.split(':')[1])
 fn,(ox,oy)=mod.PARTS[n];return fn,ox,oy
LIB.update({'yard':['hero:woodshed','hero:lean-to','hero:workbench','hero:chopping-stumps','hero:weapon-rack','hero:training-dummy'],
 'garden':['mira:garden-bench','mira:planter','mira:flower-bush','mira:lupins','hero:bush','hero:flower-pot']})
LIB.update({'sign-market':['sign-market'],'forge':['hero:woodshed','hero:chopping-stumps','hero:weapon-rack','hero:crate-stack','barrel'],
 'bakery':['bread-oven'],'bed':['garden-bed'],'herbs':['herb-rack','garden-bed','mira:lupins'],'awning-blue':['shop-awning-blue']})
YARDS={  # signature surround per landmark type, in the unturned frame (front −y, east +x); the standing sign is always there
 'forge':lambda MX,MY,dx:[('sign-forge',dx-2.5,-MY/2-1.7,0),('quench-barrel',MX/2+.9,-MY/2-1.0,0),('coal-pile',MX/2+2.5,-MY/2-1.3,0),
   ('ore-cart',MX/2+4.9,-MY/2+.4,1),('anvil-stand',dx+2.1,-MY/2-1.6,0),('hero:weapon-rack',-MX/2-1.2,-MY/4,3),('hero:woodshed',-MX/2-1.6,MY/2-.6,3)],
 'shop':lambda MX,MY,dx:[('shop-awning-blue',MX/2+1.15,-.4,1),('display-table',MX/2+1.25,-1.8,1),('display-table',MX/2+1.25,1.0,1),
   ('sign-shop',MX/2+3.2,-MY/2-.2,0),('hero:crate-stack',MX/2+3.0,MY/2-.2,0),('barrel',MX/2+3.1,2.0,0),('hero:flower-pot',dx-1.9,-MY/2-.7,0),('fruit-crate',dx+1.9,-MY/2-.9,0)],
 'bakery':lambda MX,MY,dx:[('sign-bakery',dx-2.6,-MY/2-1.6,0),('bread-oven',MX/2+1.7,-MY/4,1),('flour-sacks',MX/2+1.3,-MY/2-.9,0),
   ('bread-table',dx+2.4,-MY/2-1.3,0),('garden-bed',MX/2+1.8,MY/4+.7,1),('garden-bed',MX/2+3.6,MY/4+.7,1),('hero:flower-pot',-MX/2-.6,-MY/2-.5,0)],
 'healer':lambda MX,MY,dx:[('sign-healer',dx-2.6,-MY/2-1.6,0),('herb-rack',MX/2+1.6,-MY/4,1),('herb-rack',MX/2+1.6,MY/4,1),('herb-pots',dx+2.1,-MY/2-.9,0),
   ('garden-bed',MX/2+3.4,-MY/4,1),('garden-bed',MX/2+3.4,MY/4,1),('mira:lupins',-MX/2-.6,-MY/2-.5,0)],
}
def surround(r):
 if r.get('kind')=='temple':
  W,D=r['w'],r['d'];yf=-D/2-4.2-4.0
  return [('brazier',-6.6,yf-1.6,0),('brazier',6.6,yf-1.6,0),('street-lamp',-8.6,yf+1.0,0),('street-lamp',8.6,yf+1.0,0),
   ('offering-table',W/2+2.6,-D/2-1.6,0),('flower-bed',W/2+2.8,D/2-1.5,0),('flower-bed',-W/2-2.4,-D/2-1.0,0)]
 if r.get('kind')=='fountain':
  R0=r.get('r',3.2)+2.0
  return [('mira:garden-bench',R0,0,1),('mira:garden-bench',-R0,0,3),('mira:garden-bench',0,R0,2),
   ('street-lamp',R0*.75,-R0*.75,0),('street-lamp',-R0*.75,-R0*.75,0),('street-lamp',R0*.75,R0*.75,0),('street-lamp',-R0*1.05,R0*.2,0),
   ('flower-bed',R0+.4,-R0*.55,0),('flower-bed',-R0-.4,-R0*.55,0)]
 if r.get('kind'):return []
 if r.get('yard') in YARDS:
  rnd=R.Random(r.get('seed',1)*7+3);used=set();res=[]
  for k,x,y,a in YARDS[r['yard']](r['w'],r['d'],r.get('door_x',0)):
   if k not in LIB:res.append((k,x,y,a));continue
   opts=[p for p in LIB[k] if p not in used] or LIB[k];p=rnd.choice(opts);used.add(p);res.append((p,x,y,a))
  return res
 if r.get('yard','market')!='market':return home_yard(r)
 return market_yard(r)
def home_yard(r):
 """house yard template: greens beside the door, a work yard (home) or a garden along the long side, smalls at the back corner"""
 MX,MY=r['w'],r['d'];rnd=R.Random(r.get('seed',1)*7+3);dx=r.get('door_x',0);kind=r['yard']
 out=[('green',dx-1.9,-MY/2-.7,0),('green',dx+1.9,-MY/2-.7,0),('sign' if kind=='garden' else 'small',dx+2.6,-MY/2-1.4,0)]
 for y in [-MY/4,MY/4]:out.append((kind if kind!='home' else 'yard',MX/2+1.8,y,1))
 out+=[('small',MX/2+.9,MY/2-.4,0),('green',-MX/2-.7,-MY/2-.5,0)]
 used=set();res=[]
 for k,x,y,a in out:
  opts=[p for p in LIB[k] if p not in used] or LIB[k];p=rnd.choice(opts);used.add(p);res.append((p,x,y,a))
 return res
def market_yard(r):
 """market yard template: awning along the shop, stalls beyond the back corner and beside the door, smalls by the steps"""
 MX,MY,J=r['w'],r['d'],r.get('jetty',0);rnd=R.Random(r.get('seed',1)*7+3);out=[]
 sh=r.get('shop',(-MY/2+.1,1.2))
 if sh:out.append(('awning',MX/2+1.15,(sh[0]+sh[1])/2,1))
 for i in range(r.get('back_stalls',2)):out.append(('stall',MX/2+1.6,MY/2+.9+i*2.7,1))
 if r.get('front_stall',True):out.append(('stall',-MX/2-1.2,-MY/2-1.4,0))
 dx=r.get('door_x',-.9)
 for x,y in [(dx-1.7,-MY/2-1.0),(dx+1.6,-MY/2-.9),(dx+2.4,-MY/2-1.2),(MX/2+2.9,-MY/2+1.2),(MX/2+2.8,MY/2-1.3)]:out.append(('small',x,y,0))
 out.append(('sign-market',MX/2+.9,-MY/2-2.2,0))
 for x,y in [(-MX/2-.4,-MY/2-.4),(dx+3.2,-MY/2-.6)]:out.append(('green',x,y,0))
 return [(rnd.choice(LIB[k]),x,y,a) for k,x,y,a in out]
def place_prop(name,x,y,a):
 n0,l0=len(V),len(lamps);fn,ox,oy=prop(name);fn()
 c,s_=round(cos(a*pi/2)),round(sin(a*pi/2))
 V[n0:]=[(x+c*(u-ox)-s_*(v-oy),y+s_*(u-ox)+c*(v-oy),z) for u,v,z in V[n0:]]
 lamps[l0:]=[(x+c*(u-ox)-s_*(v-oy),y+s_*(u-ox)+c*(v-oy),z) for u,v,z in lamps[l0:]]
def mirror(n0,l0,f0):
 """mirror x (east ↔ west) of everything built since the marks; faces are rewound so they still face out"""
 V[n0:]=[(-x,y,z) for x,y,z in V[n0:]];lamps[l0:]=[(-x,y,z) for x,y,z in lamps[l0:]]
 F[f0:]=[(a,c,b) for a,b,c in F[f0:]]
 for k in ['blocks','floors']:
  for b in site[k]:b['x']=-b['x']
 for d in site['doors']:d['x'],d['nx']=-d['x'],-d['nx']
 fx_mirror()
def turn(n0,l0,s0):
 """turn everything built since the marks 90° (front gable → lower right); site data turns with it"""
 V[n0:]=[(-y,x,z) for x,y,z in V[n0:]];lamps[l0:]=[(-y,x,z) for x,y,z in lamps[l0:]]
 for k in ['blocks','floors']:
  for b in site[k]:
   b['x'],b['y']=-b['y'],b['x']
   if 'w' in b:b['w'],b['d']=b['d'],b['w']
 for d in site['doors']:d['x'],d['y'],d['nx'],d['ny']=-d['y'],d['x'],-d['ny'],d['nx']
 fx_turn()
RECIPES={
 # A: the painting (Fernvale market)
 'market-a':dict(seed=53,style='fernvale',w=6.2,d=6.6,eave=4.0,slope=1.15,jetty=.35,base='stone',upper='half',flare=(.7,.3),
  entry='arch-hood',marker='market',cross=[(1,.55,2.8)],chimney=(1.25,2.0,'iron'),updoor=2.2,east_windows=[-1.7,-.3]),
 # B: wide timber market hall, turned long side to the front, porch entrance, dormers, no jetty, pot chimney
 'market-b':dict(seed=61,style='fernvale-green',w=6.0,d=9.0,eave=4.2,slope=.95,jetty=0,base='timber',upper='plaster',flare=None,
  entry='porch',marker='market',dormers=[(1,-2.2),(1,2.2)],chimney=(-1.3,-1.0,'pot'),updoor=None,shop=(-4.3,2.6),side_door=3.6,
  east_windows=[],front_windows=[-1.5,1.5],turn=1,back_stalls=1,posts=False,trailing=False),
 # C: northern stone market: steep slate roof, stone upper floor, two cross gables, no flare
 'market-c':dict(seed=77,style='snow',w=5.8,d=7.4,eave=4.3,slope=1.6,jetty=0,base='stone',upper='stone',flare=None,
  entry='plain',marker='market',cross=[(1,-1.6,2.4),(1,1.9,2.4)],chimney=(-1.0,2.4,'iron'),updoor=None,east_windows=[-2.8,.2,2.6],door_x=0,
  wing=dict(w=4.0,d=2.2,x=-.6),back_stalls=2,front_stall=False),
 # houses: no shop, no market marker; yard = home (work yard) or garden
 # house-hero-a: the released asset building-house-hero-a is built by hero_house.py since 18 Dec (Hotel-standard detail);
 # this recipe stays for the town generator's Kit-* previews only, don't ship it over that file
 'house-hero-a':dict(seed=31,style='fernvale-green',storeys=1,w=6.0,d=8.0,eave=3.9,slope=1.1,base='timber',flare=None,posts=False,banner=False,
  entry='plain',door_x=0,front_windows=[-1.9,1.9],shop=None,side_door=None,ground_windows=[-2.6,0,2.6],dormers=[(1,-1.4)],
  chimney=(-1.6,2.6,'pot'),ivy=True,turn=1,yard='home',trailing=False),
 'house-hero-b':dict(seed=32,style='fernvale',storeys=2,w=5.6,d=6.4,eave=4.6,slope=1.05,jetty=.3,base='stone',upper='half',flare=(.5,.3),posts=True,banner=False,
  entry='arch-hood',door_x=-.8,front_windows=[-1.3,1.3],shop=None,side_door=None,ground_windows=[-1.2,1.6],east_windows=[-1.6,1.4],cross=[(1,.2,2.4)],
  chimney=(-1.2,1.8,'iron'),yard='home',trailing=False),
 'house-mira-a':dict(seed=41,style='fernvale',storeys=1,w=6.4,d=5.6,eave=3.5,slope=1.25,base='stone',flare=None,posts=False,banner=False,
  entry='arch-hood',door_x=-.9,front_windows=[1.6],shop=None,side_door=None,ground_windows=[-1.4,1.4],dormers=[(1,-1.2),(1,1.2)],
  chimney=(1.6,1.6,'pot'),ivy=True,yard='garden'),
 'forge-a':dict(seed=81,style='fernvale',storeys=2,w=5.6,d=6.0,eave=4.3,slope=1.1,jetty=0,base='stone',upper='half',flare=(.5,.3),posts=True,banner=False,
  entry='arch-hood',door_x=-.8,front_windows=[1.4],shop=None,side_door=None,east_windows=[-1.6],dormers=[(-1,0)],shed=dict(w=3.6,d=4.6,y=.4),
  chimney=(-1.2,2.0,'pot',1.7),marker='forge',yard='forge',trailing=False),
 'forge-b':dict(seed=82,style='snow',storeys=1,w=5.4,d=6.4,eave=3.6,slope=1.5,base='stone',flare=None,posts=False,banner=False,
  entry='plain',door_x=0,front_windows=[-1.8,1.8],shop=None,side_door=None,ground_windows=[-2.0],shed=dict(w=3.4,d=4.4,y=.6),
  chimney=(-1.0,2.2,'iron',1.7),marker='forge',yard='forge',trailing=False),
 'shop-a':dict(seed=91,style='fernvale',storeys=2,w=5.6,d=7.6,eave=4.6,slope=1.05,jetty=.3,base='timber',upper='half',flare=None,posts=True,banner=False,
  entry='arch-hood',door_x=0,front_windows=[-1.4,1.4],shop=(-3.4,1.0),side_door=2.6,east_windows=[-2.2,.0,2.2],dormers=[(1,-1.0)],
  chimney=(-1.2,2.4,'pot'),marker='shop',yard='shop',turn=1,trailing=False),
 'bakery-a':dict(seed=101,style='fernvale',storeys=1,w=5.6,d=6.4,eave=3.6,slope=1.2,base='timber',flare=None,posts=False,banner=False,
  entry='plain',door_x=.6,front_windows=[-1.6],shop=None,side_door=None,ground_windows=[-1.6,1.6],dormers=[(1,0)],
  chimney=(-1.3,1.8,'pot'),ivy=True,marker='bakery',yard='bakery'),
 'healer-a':dict(seed=111,style='healer',storeys=1,w=6.2,d=7.0,eave=4.4,slope=1.6,base='stone',flare=None,posts=False,banner=False,
  entry='arch-hood',door_x=0,front_windows=[-2.0,2.0],shop=None,side_door=None,ground_windows=[-2.4,2.4],cross=[(1,0,2.6)],
  spires=True,marker='healer',yard='healer'),
 'temple-a':dict(kind='temple',seed=121,style='fernvale',w=15.0,d=18.0,h=8.6),
 'fountain-a':dict(kind='fountain',seed=131,style='fernvale',r=4.2),
# batch 2 (16 Dec 2026): the other Talchor towns, from village-town/buildings/towns/*.webp
 'deepcairn-inn':dict(seed=141,style='fernvale-snow',storeys=2,w=6.6,d=7.6,eave=4.6,slope=1.15,jetty=.35,base='stone',upper='half',flare=(.5,.3),posts=False,banner=False,
  entry='arch-hood',door_x=.6,front_windows=[-1.6],shop=None,side_door=2.4,east_windows=[-2.4,-.8,.8],cross=[(1,.0,2.6)],dormers=[(-1,0)],
  chimney=(-1.3,2.2,'pot',1.4),marker='inn',yard='home',trailing=False,src='buildings/towns/deepcairn-inn.webp'),
 'deepcairn-hall':dict(seed=142,style='fernvale-snow',storeys=2,w=6.0,d=6.6,eave=4.5,slope=1.2,jetty=.3,base='stone',upper='half',flare=None,posts=True,banner=False,
  entry='arch-hood',door_x=0,front_windows=[-1.5,1.5],shop=None,side_door=None,east_windows=[-1.6,1.4],cross=[(1,.2,2.4)],
  chimney=(1.3,2.0,'iron'),marker='hall',yard='home',trailing=False,front_ground_windows=[-1.6, 1.6],src='buildings/towns/deepcairn-hall.webp'),
 'deepcairn-miner':dict(seed=143,style='slate-snow',storeys=1,w=5.4,d=7.0,eave=3.4,slope=1.25,base='stone',flare=None,posts=False,banner=False,
  entry='plain',door_x=.9,front_windows=[-1.2],shop=None,side_door=None,ground_windows=[-1.8,1.4],
  chimney=(-1.2,2.4,'pot'),turn=1,yard='home',trailing=False,src='buildings/towns/deepcairn-miner-home.webp'),
 'northgate-hall':dict(seed=151,style='slate-snow',storeys=2,w=6.4,d=8.0,eave=4.7,slope=1.15,jetty=.25,base='stone',upper='half',flare=None,posts=False,banner=True,
  entry='porch',door_x=0,front_windows=[-1.9,1.9],shop=None,side_door=2.8,east_windows=[-2.6,-1.0,1.0],dormers=[(1,-1.8),(1,.6)],
  chimney=(-1.4,2.6,'pot'),marker='hall',yard='home',trailing=False,turn=1,front_ground_windows=[-1.9, 1.9],src='buildings/towns/northgate-hall.webp'),
 'northgate-depot':dict(seed=152,style='slate-snow',storeys=1,w=6.6,d=9.4,eave=4.2,slope=.85,base='stone',flare=None,posts=False,banner=False,
  entry='barn',stone_gable=True,door_x=0,front_windows=[],shop=None,side_door=None,ground_windows=[-3.0,3.0],
  chimney=None,turn=1,yard='home',trailing=False,src='buildings/towns/northgate-depot.webp'),
# batch 3 (16 Dec 2026): Lakenhold, Thornwatch, Talmir, Willowshore from village-town/buildings/towns/*.webp
 'lakenhold-inn':dict(seed=161,style='fernvale',storeys=3,w=7.0,d=9.4,eave=7.0,slope=0.95,jetty=.3,base='stone',upper='half',flare=None,posts=False,banner=False,
  entry='arch-hood',door_x=0,front_windows=[-2.2,2.2],shop=None,side_door=None,east_windows=[-3.4,-1.8,-.2,1.4,3.0],dormers=[(1,-2.4),(1,2.4)],cross=[(1,.2,2.6)],
  chimney=(-1.5,3.2,'pot'),marker='inn',yard='home',trailing=False,turn=1,front_ground_windows=[-2.4, 2.4],src='buildings/towns/lakenhold-inn.webp'),
 'lakenhold-shop':dict(seed=162,style='fernvale',storeys=3,w=5.0,d=5.8,eave=7.2,slope=1.25,jetty=.25,base='stone',upper='half',flare=None,posts=False,banner=False,
  entry='arch-hood',door_x=1.1,front_windows=[-1.2,1.2],front_shop=(-2.0,-.1),awnings=[(0,-2.2,.1,'2f4f86')],shop=None,side_door=None,east_windows=[-1.4,1.4],
  dormers=[(1,0)],chimney=(-1.0,1.6,'pot'),marker='shop',yard='shop',trailing=True,front_ground_windows=[],src='buildings/towns/lakenhold-shop.webp'),
 'lakenhold-rowhouse-a':dict(seed=163,style='fernvale',storeys=3,w=4.4,d=5.6,eave=7.4,slope=1.55,jetty=.2,base='stone',upper='half',flare=None,posts=True,banner=False,
  entry='plain',door_x=1.0,front_windows=[-1.0,1.0],front_shop=(-1.9,.1),awnings=[(0,-2.0,.2,'b0483a')],oriel=(0,1.8),shop=None,side_door=None,east_windows=[-1.2,1.2],
  dormers=[(1,0)],chimney=(-.8,1.6,'pot'),yard='home',trailing=False,turn=1,src='buildings/towns/lakenhold-rowhouse-a.webp'),
 'lakenhold-rowhouse-b':dict(seed=164,style='fernvale',storeys=3,w=4.4,d=5.6,eave=7.2,slope=1.5,jetty=0,base='stone',upper='plaster',flare=None,posts=False,banner=False,
  entry='plain',door_x=.6,front_windows=[-1.0,1.0],shop=None,side_door=None,east_windows=[-1.2,1.2],stepped=True,overhang=.15,
  chimney=(-.8,2.0,'pot'),yard='home',trailing=False,turn=1,front_ground_windows=[-1.2],src='buildings/towns/lakenhold-rowhouse-b.webp'),
 'lakenhold-rowhouse-c':dict(seed=165,style='fernvale',storeys=3,w=4.4,d=4.6,eave=7.6,slope=1.2,hip=2.5,jetty=.2,base='stone',upper='half',flare=(.5,.3),posts=False,banner=False,
  entry='arch-hood',door_x=1.2,front_windows=[-1.1,1.1],front_shop=(-2.1,.2),awnings=[(0,-2.2,-1.05,'b0483a'),(0,-.95,.3,'b0483a')],oriel=(0,1.9),shop=None,side_door=None,
  east_windows=[-1.2,1.2],dormers=[(1,0)],ivy=True,chimney=(-.9,1.2,'pot',1.2),yard='home',trailing=False,turn=1,src='buildings/towns/lakenhold-rowhouse-c.webp'),
 'thornwatch-inn':dict(seed=171,style='fernvale',storeys=1,w=7.0,d=7.8,eave=3.6,slope=1.15,base='log',flare=None,posts=False,banner=False,
  entry='porch',door_x=0,front_windows=[-2.4,2.4],shop=None,side_door=None,ground_windows=[-2.2,2.2],dormers=[(1,-1.6),(1,1.6)],cross=[(-1,0,2.6)],
  chimney=(-1.8,2.4,'pot',1.3),marker='inn',yard='home',trailing=False,src='buildings/towns/thornwatch-inn.webp'),
 'thornwatch-log-home':dict(seed=172,style='fernvale',storeys=1,w=5.4,d=8.2,eave=3.2,slope=1.05,base='log',flare=None,posts=False,banner=False,
  entry='plain',door_x=0,front_windows=[-1.8,1.8],shop=None,side_door=None,ground_windows=[-2.6,0,2.6],
  chimney=None,yard='home',trailing=False,turn=1,src='buildings/towns/thornwatch-log-home.webp'),
 'talmir-customs':dict(seed=181,style='fernvale',storeys=2,w=7.2,d=8.0,eave=4.7,slope=1.1,jetty=.3,base='stone',upper='half',flare=(.5,.3),posts=False,banner=False,
  entry='arch-hood',door_x=1.0,front_windows=[-2.2,1.0],front_shop=(-2.8,-.6),awnings=[(0,-3.0,-.4,'2f4f86')],shop=None,side_door=None,east_windows=[-2.6,-.8,1.0,2.8],
  cross=[(1,.0,2.6)],dormers=[(-1,0)],chimney=(-1.6,2.6,'pot'),marker='hall',yard='home',trailing=False,front_ground_windows=[],src='buildings/towns/talmir-customs-house.webp'),
 'willowshore-infirmary':dict(seed=191,style='slate-blue',storeys=2,w=6.6,d=8.2,eave=4.6,slope=1.15,jetty=0,base='stone',upper='half',flare=None,posts=False,banner=False,
  entry='porch',door_x=.8,front_windows=[-1.8,1.6],shop=None,side_door=None,east_windows=[-2.6,-.8,1.0,2.8],dormers=[(1,-1.6),(1,1.6)],
  tents=(3,),tents_side=1,chimney=(-1.4,2.6,'pot'),marker='healer',yard='healer',trailing=False,turn=1,front_ground_windows=[-1.8],src='buildings/towns/willowshore-infirmary.webp'),
 'brookmere-watermill':dict(seed=201,style='fernvale',storeys=1,w=5.6,d=8.4,eave=3.4,slope=1.1,base='stone',flare=None,posts=False,banner=False,
  entry='plain',door_x=.6,front_windows=[-1.6],shop=None,side_door=None,ground_windows=[-2.8,2.6],waterwheel=(2.8,-.2,1.7,1),
  chimney=None,turn=1,yard='home',trailing=False,src='buildings/towns/brookmere-watermill.webp'),
 'talchor-sawmill':dict(seed=202,style='fernvale',storeys=2,w=6.0,d=7.2,eave=4.6,slope=1.05,jetty=.3,base='stone',upper='half',flare=None,posts=False,banner=False,
  entry='arch-hood',door_x=.8,front_windows=[-1.4,1.4],shop=None,side_door=None,east_windows=[-2.2,0,2.2],dormers=[(1,-1.6),(1,1.6)],sawshed=dict(w=3.6,d=6.0,y=0),
  chimney=(-1.4,2.4,'pot'),turn=1,yard='home',trailing=False,src='buildings/towns/talchor-sawmill.webp'),
 'fernvale-mill-granary':dict(seed=203,style='fernvale',storeys=2,w=6.4,d=7.6,eave=4.4,slope=1.1,jetty=.3,base='stone',upper='half',flare=(.5,.3),posts=False,banner=False,
  entry='porch',door_x=-.6,front_windows=[-1.6,1.6],shop=None,side_door=None,east_windows=[-2.4,-.6],cross=[(1,.4,2.6)],windmill=(-4.5,-1.6,1.5,7.2,4.2,-pi/2),
  chimney=(-1.4,2.6,'pot'),turn=1,yard='home',trailing=False,src='buildings/towns/fernvale-mill-granary.webp'),
 'house-mira-b':dict(seed=42,style='harbor',storeys=1,w=5.8,d=7.0,eave=3.6,slope=1.4,base='plaster',flare=(.5,.35),posts=True,banner=False,
  entry='porch',door_x=0,front_windows=[-1.9,1.9],shop=None,side_door=None,ground_windows=[-2.2,0,2.2],cross=[(1,0,2.4)],
  chimney=(-1.5,-1.5,'iron'),yard='garden',turn=1),
}
# ---------------------------------------------------------------- guardrails (so an assembled building never looks overloaded)
EXTRAS=('cross','dormers','wing','updoor','shed')
def check(r,props=()):
 errs=[]
 if r.get('kind'):return
 if r.get('jetty',0)>.5:errs.append('jetty over .5 m')
 if not .8<=r['d']/r['w']<=1.6:errs.append('footprint ratio d/w must be .8–1.6')
 if not .8<=r.get('slope',1.15)<=1.7:errs.append('roof slope must be .8–1.7')
 n=sum(1 for k in EXTRAS if r.get(k) not in (None,[],{}) or (k=='wing' and r.get(k)=={}))
 if n>2:errs.append('at most 2 major extras (cross gables, dormers, wing, upper door), got %d'%n)
 mats={r.get('base','stone'),r.get('upper','half'),'tile'}
 if len(mats)>3:errs.append('at most 3 materials')
 dx=r.get('door_x',-.9)
 for name,x,y,a in props:
  if abs(x-dx)<1.25 and y<-r['d']/2:errs.append('prop %s blocks the path to the door'%name)
 if len(props)>14:errs.append('too many props (%d > 14)'%len(props))
 assert not errs,'; '.join(errs)
# batch 13 (16 Dec 2026): more homes and a village chapel so generated towns stop repeating (tools/town theme.js)
_H=dict(posts=False,banner=False,shop=None,side_door=None,trailing=False)
RECIPES.update({
 # Talchor villages: cottages and farmhouses that differ in size, storeys, material and roof
 'cottage-green':dict(_H,seed=211,style='fernvale-green',storeys=1,w=5.2,d=6.0,eave=3.3,slope=1.3,base='stone',flare=None,entry='plain',door_x=-.7,
   front_windows=[1.3],ground_windows=[-1.6,1.4],dormers=[(1,0)],chimney=(1.3,1.8,'pot'),ivy=True,turn=1),
 'cottage-timber':dict(_H,seed=212,style='fernvale',storeys=1,w=5.0,d=5.6,eave=3.4,slope=1.45,base='timber',flare=(.5,.3),entry='arch-hood',door_x=.6,
   front_windows=[-1.3],ground_windows=[-1.2,1.4],chimney=(-1.2,1.6,'pot')),
 'house-tall-half':dict(_H,seed=213,style='fernvale',storeys=2,w=5.2,d=6.0,eave=4.8,slope=1.3,jetty=.35,base='stone',upper='half',flare=(.5,.3),entry='plain',door_x=1.0,
   front_windows=[-1.2,1.2],east_windows=[-1.4,1.4],dormers=[(1,0)],chimney=(1.2,1.8,'iron'),turn=1),
 'house-plaster-green':dict(_H,seed=214,style='fernvale-green',storeys=2,w=6.0,d=6.6,eave=4.6,slope=1.05,jetty=0,base='stone',upper='plaster',flare=None,entry='porch',door_x=0,
   front_windows=[-1.8,1.8],east_windows=[-1.8,0,1.8],cross=[(1,0,2.4)],chimney=(-1.4,2.2,'pot')),
 'farmhouse-long':dict(_H,seed=215,style='fernvale',storeys=1,w=5.6,d=8.6,eave=3.5,slope=1.15,base='timber',flare=None,entry='plain',door_x=-.6,
   front_windows=[1.6],ground_windows=[-3.0,-1.2,1.0,3.0],shed={'w':3.2,'d':4.2,'y':.8},chimney=(-1.4,2.8,'pot'),turn=1),
 'house-shopfront':dict(_H,seed=216,style='fernvale',storeys=2,w=5.6,d=6.4,eave=4.7,slope=1.15,jetty=.3,base='stone',upper='half',flare=None,entry='arch-hood',door_x=1.2,
   front_windows=[-1.2,1.2],front_shop=(-1.9,-.2),awnings=[(0,-1.9,-.2,'3c6b3a')],east_windows=[-1.6,1.4],dormers=[(1,0)],chimney=(-1.2,2.0,'pot')),
 # lake / coast: plaster walls and blue slate
 'cottage-blue':dict(_H,seed=217,style='slate-blue',storeys=1,w=5.4,d=6.4,eave=3.5,slope=1.3,base='stone',flare=None,entry='porch',door_x=0,
   front_windows=[-1.7,1.7],ground_windows=[-2.0,2.0],dormers=[(1,0)],chimney=(1.4,1.8,'iron'),turn=1),
 'house-blue-half':dict(_H,seed=218,style='slate-blue',storeys=2,w=5.4,d=6.2,eave=4.6,slope=1.2,jetty=.3,base='stone',upper='half',flare=None,entry='arch-hood',door_x=-.8,
   front_windows=[-1.3,1.3],east_windows=[-1.5,1.3],cross=[(1,.2,2.3)],chimney=(-1.2,1.8,'pot')),
 # snow and mine towns: grey stone, slate or snowy tile, steep roofs, few windows
 'north-cottage':dict(_H,seed=221,style='slate-snow',storeys=1,w=5.6,d=6.2,eave=3.3,slope=1.5,base='stone',flare=None,entry='plain',door_x=-.9,
   front_windows=[1.2],ground_windows=[-1.6,1.6],chimney=(1.3,1.6,'pot',1.3),turn=1),
 'north-house':dict(_H,seed=222,style='fernvale-snow',storeys=2,w=5.6,d=6.6,eave=4.6,slope=1.3,jetty=.3,base='stone',upper='half',flare=None,entry='arch-hood',door_x=.8,
   front_windows=[-1.4],east_windows=[-1.6,1.4],dormers=[(1,0)],chimney=(-1.2,2.0,'pot',1.3)),
 'north-longhouse':dict(_H,seed=223,style='slate-snow',storeys=1,w=5.8,d=8.8,eave=3.4,slope=1.2,base='stone',flare=None,entry='porch',door_x=0,
   front_windows=[-1.9,1.9],ground_windows=[-3.0,0,3.0],shed={'w':3.0,'d':3.8,'y':.6},chimney=(-1.3,2.8,'iron',1.4),turn=1),
 'north-tall':dict(_H,seed=224,style='snow',storeys=2,w=5.0,d=5.8,eave=4.8,slope=1.6,base='stone',upper='stone',flare=None,entry='plain',door_x=0,
   front_windows=[-1.2,1.2],east_windows=[-1.3,1.3],chimney=(1.0,1.6,'iron',1.4)),
 # forest: log homes
 'log-cabin':dict(_H,seed=231,style='fernvale-green',storeys=1,w=5.0,d=5.6,eave=3.0,slope=1.2,base='log',flare=None,entry='porch',door_x=0,
   front_windows=[-1.5,1.5],ground_windows=[-1.4,1.4],chimney=(-1.2,1.6,'pot'),turn=1),
 'log-house':dict(_H,seed=232,style='fernvale',storeys=1,w=5.8,d=7.4,eave=3.4,slope=1.25,base='log',flare=None,entry='plain',door_x=-.8,
   front_windows=[1.4],ground_windows=[-2.4,0,2.4],dormers=[(1,-1.4),(1,1.4)],chimney=(1.6,2.4,'pot',1.2)),
 'log-lodge':dict(_H,seed=233,style='fernvale-green',storeys=2,w=5.8,d=6.6,eave=4.6,slope=1.15,jetty=.3,base='log',upper='plaster',flare=None,entry='porch',door_x=0,
   front_windows=[-1.7,1.7],east_windows=[-1.6,1.4],dormers=[(1,0)],chimney=(-1.4,2.2,'pot',1.2),turn=1),
 'log-longhouse':dict(_H,seed=234,style='slate-snow',storeys=1,w=5.6,d=8.6,eave=3.2,slope=1.2,base='log',flare=None,entry='plain',door_x=-.8,
   front_windows=[1.4],ground_windows=[-3.0,-1.0,1.0,3.0],shed={'w':3.0,'d':4.0,'y':.4},chimney=(1.3,2.8,'iron',1.3)),
 'log-hut':dict(_H,seed=235,style='fernvale',storeys=1,w=4.6,d=5.2,eave=2.8,slope=1.55,base='log',flare=None,entry='plain',door_x=.5,
   front_windows=[-1.1],ground_windows=[-1.2,1.2],chimney=None,ivy=True,turn=1),
 # village chapels: a modest stone church instead of the big domed temple in hamlets and villages
 'chapel':dict(_H,seed=241,style='healer',storeys=1,w=6.0,d=8.6,eave=4.6,slope=1.6,base='stone',flare=None,entry='arch-hood',door_x=0,
   front_windows=[-1.9,1.9],ground_windows=[-2.6,0,2.6],cross=[(1,0,2.6)],spires=True,belltower=2.0,marker='temple',turn=1),
 'chapel-north':dict(_H,seed=242,style='slate-snow',storeys=1,w=6.0,d=8.4,eave=4.4,slope=1.65,base='stone',flare=None,entry='porch',door_x=0,
   front_windows=[-1.9,1.9],ground_windows=[-2.6,0,2.6],spires=True,belltower=1.9,marker='temple',turn=1),
 # blue-slate chapel with a bell tower (17 Dec 2026)
 'chapel-blue':dict(_H,seed=253,style='slate-blue',storeys=1,w=6.4,d=9.4,eave=4.8,slope=1.7,base='stone',flare=None,entry='arch-hood',door_x=0,
   front_windows=[-2.0,2.0],ground_windows=[-3.0,-1.0,1.0,3.0],cross=[(1,0,2.8)],spires=True,belltower=2.1,marker='temple',turn=1),
 # Fernvale landmarks at the size the game's 2D village draws them (17 Dec 2026, from village-town/market|shop|forge|healer.webp):
 # bigger bodies than the *-a set, with their stalls, goods and work yard built in, so the 3D village matches the 2D one
 'market-fv':dict(seed=55,style='fernvale',storeys=2,w=8.6,d=9.2,eave=5.4,slope=1.15,jetty=.35,base='stone',upper='half',flare=(.7,.3),
   entry='arch-hood',door_x=0,marker='market',front_windows=[-2.8,2.8],cross=[(1,-1.4,3.2)],dormers=[(-1,0)],chimney=(2.4,3.2,'iron',1.4),
   east_windows=[-3.0,1.6],shop=(-4.4,-.8),side_door=3.2,awnings=[(1,-4.6,-.6,'b23a2a')],banner=True,
   attach=[('stall-produce',-3.4,-6.6,0,2.4,1.8),('stall-goods',3.4,-6.6,0,2.4,1.8),('stall-cloth',7.0,-2.6,1,1.8,2.4),('stall-produce',7.0,1.0,1,1.8,2.4),('grain-sacks',-5.6,-5.4,0,1.0,1.0),('barrel',5.4,-5.0,0,.8,.8)],
   yard='market',trailing=False),
 'shop-fv':dict(seed=92,style='fernvale',storeys=2,w=7.6,d=10.8,eave=5.8,slope=1.05,jetty=.3,base='timber',upper='half',flare=None,posts=True,banner=False,
   entry='arch-hood',door_x=0,front_windows=[-2.0,2.0],shop=(-5.0,2.2),side_door=3.9,east_windows=[-3.6,-1.4,.8,3.2],dormers=[(1,-2.6),(1,2.0)],
   awnings=[(1,-5.3,2.4,'2f4f86')],chimney=(-1.6,3.4,'pot',1.6),marker='shop',
   attach=[('display-table',6.0,-3.4,1,1.4,2.0),('fruit-crate',5.8,-.6,1,1.0,1.0),('barrel',5.6,.8,1,.8,.8),('hero:crate-stack',5.8,4.8,1,1.2,1.2)],
   yard='shop',turn=1,trailing=False),
 'forge-fv':dict(seed=83,style='fernvale',storeys=2,w=8.0,d=8.8,eave=5.0,slope=1.1,jetty=0,base='stone',upper='half',flare=(.5,.3),posts=True,banner=False,
   entry='arch-hood',door_x=-1.6,front_windows=[1.8],shop=None,side_door=None,east_windows=[-2.6],dormers=[(-1,0)],shed=dict(w=5.6,d=7.4,y=.2),
   attach=[('anvil-stand',6.4,-.6,0,1.0,.8),('brazier',6.6,2.2,0,.8,.8),('quench-barrel',7.6,-4.6,0,.9,.9),('coal-pile',-5.6,-3.0,0,1.6,1.6),('hero:crate-stack',-5.4,1.0,0,1.2,1.2),('hero:weapon-rack',-5.4,3.6,1,.8,2.0)],
   chimney=(-1.8,3.0,'pot',2.0),marker='forge',yard='forge',trailing=False),
 'healer-fv':dict(seed=112,style='healer',storeys=1,w=9.6,d=14.4,eave=6.6,slope=1.6,base='stone',flare=None,posts=False,banner=False,
   entry='arch-hood',door_x=0,front_windows=[-3.0,3.0],shop=None,side_door=None,ground_windows=[-5.4,-2.7,0,2.7,5.4],cross=[(1,-2.8,3.8),(1,3.2,3.8)],
   spires=True,marker='healer',yard='healer'),
})
if __name__=='__main__' and sys.argv[1] in KIT_PROPS:
 fn,(ox,oy)=KIT_PROPS[sys.argv[1]];fn();emit('kit-'+sys.argv[1],'Kit prop · '+sys.argv[1],ox,oy)
elif __name__=='__main__':
 name=sys.argv[1];r=RECIPES[name];scene='scene' in sys.argv[2:]
 n0,l0,f0=len(V),len(lamps),len(F);check(r)
 {'temple':lm.temple,'fountain':lm.fountain}.get(r.get('kind'),building)(r)
 for nm,ax_,ay_,aa,bw,bd in r.get('attach',[]):axis();place_prop(nm,ax_,ay_,aa);place('wall',ax_,ay_,bw,bd)   # props built into the model (Fernvale 2D-size landmarks)
 if scene:
  props=surround(r);check(r,props)
  for p in props:place_prop(*p)
  for k in ['blocks','floors','doors']:site[k].clear()
 if r.get('turn'):mirror(n0,l0,f0);turn(n0,l0,0)
 emit('Kit-'+name+('-scene' if scene else ''),'Kit · '+name+(' · preview with surroundings' if scene else ''))
