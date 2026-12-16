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
from agrenor_parts import *
import market as mk,hero_house as hh,mira_house as mh
half_timber,rails,corbel,flare,ridge_post,gable=mk.half_timber,mk.rails,mk.corbel,mk.flare,mk.ridge_post,mk.gable
goods,redc=mk.goods,mk.redc
STYLES={
 'fernvale':dict(tiles=HOTEL_RED,ridge=['c3592b','d06735','e17c41','813721'],rock=None),
 'fernvale-green':dict(tiles=['3e5a2c','4a6a33','557a3a','2f4522','46623a'],ridge=['3e5a2c','4a6a33','557a3a','2f4522'],rock=None),
 'snow':dict(tiles=['4a5260','3e4552','566070','454c5a','5c6676'],ridge=['3a404c','454c5a','505868','2c313a'],rock='8f8c88 a3a09b b5b1aa c4c0b8 9a968f'.split()),
 'harbor':dict(tiles=['2f5a7a','3a6a8a','28506e','44749a'],ridge=['2a4c66','34607e','3e6c8c','1f3a50'],rock='c9b48f d6c29c e0cfac cdb894 bfa984'.split()),
}
ROCK0=list(rock)
def style(name):
 s=STYLES[name];set_tiles(list(s['tiles']),list(s['ridge']));rock[:]=s['rock'] or ROCK0
# ---------------------------------------------------------------- pieces
def base(kind,L,h,holes):
 """ground floor facing on the wall plane at local y=0 (outside −y)"""
 if kind=='stone':stonewall(L,h,holes);return
 if kind=='plaster':
  for k in [-1,1]:
   for i in range(int(h/.36)):box(k*L/2,-.05,.18+i*.36,.4 if i%2 else .26,.3,.34,pick(rock))
  stonewall(L,.62,[(a,b,c,d) for a,b,c,d in holes if c<.62])
  return
 stonewall(L,.62,[(a,b,c,d) for a,b,c,d in holes if c<.62])         # timber: stone plinth, posts, rails
 box(0,-.09,.72,L+.22,.24,.2,wood);box(0,-.09,h-.08,L+.22,.24,.2,wood)
 n=max(2,round(L/1.6))
 for i in range(n+1):
  x=-L/2+i*L/n
  if not any(a-.1<x<b+.1 for a,b,c,d in holes):box(x,-.08,(h+.62)/2,.22,.24,h-.62,pick([wood,dark]))
def upper(kind,L,z0,h,posts,braces=()):
 if kind=='half':half_timber(L,z0,h,posts,braces)
 elif kind=='stone':stonewall(L,z0+h,[],z0)
 elif kind=='plaster':box(0,-.09,z0+h-.08,L+.22,.22,.18,wood);box(0,-.09,z0+.08,L+.22,.22,.18,wood)
def chimney(cx,cy,top,cap='iron',z0=4):
 for i in range(int((top-z0)/.32)+1):
  for j in [-1,1]:
   k=.22*j if not i%2 else 0
   box(cx+k,cy+(.22*j if i%2 else 0),top-.16-i*.32,.44 if not i%2 else .92,.92 if not i%2 else .44,.305,pick(rock))
 box(cx,cy,top+.08,1.1,1.1,.16,rock[3])
 if cap=='iron':
  for i in [-1,1]:
   for j in [-1,1]:box(cx+i*.32,cy+j*.32,top+.45,.08,.08,.6,iron)
  box(cx,cy,top+.78,.85,.85,.08,iron);gem(cx,cy,top+.85,.38,dark);box(cx,cy,top+1.3,.06,.06,.3,iron)
 else:
  for i in [-1,1]:cyl(cx+i*.22,cy,top+.35,.14,.5,'a0553a',10);cyl(cx+i*.22,cy,top+.62,.17,.06,'8a4630',10)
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
 else:door(x,0,True,-1.28)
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
def banner(z,c=redc):
 box(0,-.16,z,.85,.06,1.4,c);box(0,-.18,z+.72,.95,.07,.07,iron)
 for k in [-1,1]:box(k*.18,-.16,z-.75,.37,.06,.3,c)
 cyl(0,-.22,z-.1,.17,.32,gold,10,.55);gem(0,-.22,z+.12,.08,gold)
# ---------------------------------------------------------------- assembler
def building(r):
 R.seed(r.get('seed',1));style(r.get('style','fernvale'))
 MX,MY,H1,H,S=r['w'],r['d'],2.6,r.get('eave',4.0),r.get('slope',1.15)
 J=r.get('jetty',0);up=r.get('upper','half');bk=r.get('base','stone');one=r.get('storeys',2)==1
 if one:H1,J,up=H,0,'none'                       # single storey: the ground floor reaches the eave
 wz=1.6 if one else H1+1.35                      # window height on the front / sides
 UX,UY,UL,UD=J/2,-J/2,MX+J,MY+J
 axis();box(0,0,H1/2,MX,MY,H1,wall);place("wall",0,0,MX+.3,MY+.3)
 if not one:box(UX,UY,(H1+H)/2,UL,UD,H-H1,wall)
 RW,RD,RZ=UL+.1,UD+r.get('overhang',1.0),H+.05;top=RZ+S*RW/2
 axis(UX,UY,0);roof(RW,RD,RZ,S,.36)
 if r.get('flare'):flare(RW,RD,RZ,*r['flare'])
 if r.get('posts',True):
  for k in [-1,1]:ridge_post(0,k*(RD/2+.05),top+.1,1.1)
 axis(UX,-MY/2-J,0);gable(UL,H,S*UL/2);axis(UX,MY/2,2);gable(UL,H,S*UL/2)
 w=r.get('wing')
 if w:
  BX,BL,BD,BH=w.get('x',.3),w.get('w',MX-1.4),w.get('d',2.6),H-.6
  axis();box(BX,MY/2+BD/2,BH/2,BL,BD,BH,wall);place("wall",BX,MY/2+BD/2,BL+.3,BD+.3)
  axis(BX,MY/2+BD/2+.1,0);roof(BL+.1,BD+.9,BH+.05,S,.36)
  if r.get('flare'):flare(BL+.1,BD+.9,BH+.05,.6)
  ridge_post(0,BD/2+.55,BH+.05+S*(BL+.1)/2+.1,.9)
  axis(BX,MY/2+BD,2);gable(BL,BH,S*BL/2);base(bk,BL,min(H1,BH),[]);upper(up,BL,H1,BH-H1,[-BL/2,0,BL/2])
  axis(BX+BL/2,MY/2+BD/2,1);base(bk,BD,min(H1,BH),[]);upper(up,BD,H1,BH-H1,[-BD/2,BD/2])
  axis(BX-BL/2,MY/2+BD/2,3);base(bk,BD,min(H1,BH),[]);upper(up,BD,H1,BH-H1,[-BD/2,BD/2])
 # front: ground floor, entrance, jetty, upper windows, gable timbers, marker
 dx=r.get('door_x',-.9);axis(0,-MY/2,0)
 base(bk,MX,H1,[(dx-1.1,dx+1.1,0,3.3)]+([(x-.6,x+.6,.9,2.4) for x in r.get('front_windows',[])] if one else []))
 if bk!='timber':
  for k in [-1,1]:
   for i in range(7):box(k*MX/2,-.05,.18+i*.36,.4 if i%2 else .26,.3,.34,pick(rock))
 entry(r.get('entry','arch-hood'),dx,H1)
 axis(0,-MY/2,0)
 if J:
  for x in [-MX/2+.25,-2.1,.45,2.0,MX/2-.25]:corbel(x,H1,J)
 axis(UX,-MY/2-J,0)
 if J:
  box(0,-.1,H1+.12,UL+.25,.3,.26,wood)
  for i in range(13):box(-UL/2+.3+i*(UL-.6)/12,-.22,H1-.02,.14,.2,.14,oak)
 upper(up,UL,H1+.2,H-H1-.2,[-UL/2,-1.95,1.95,UL/2],[(-2.55,1),(2.55,-1)])
 fw=r.get('front_windows',[-1.2,1.2])
 for x in fw:
  win(x,0,wz,.62,True,'lead');box(x,-.4,wz-.7,1.3,.36,.24,wood);flowers(x,-.45,wz-.45,1.2)
  if r.get('trailing',True):flowers(x,-.6,wz-.85,.9)
 if r.get('banner',True):banner(H1+1.65)
 box(0,-.1,H+.05,UL+.2,.24,.24,wood)
 box(0,-.1,H+1.45,min(2.9,UL*.5),.22,.2,wood);box(0,-.1,H+2.4,.24,.22,1.9,wood)
 for k in [-1,1]:box(k*.5,-.07,H+2.4,.7,.16,.18,wood,-k*.9)
 win(0,0,H+(2.0 if S>1 else .6),.4,False,'roof')
 if r.get('marker')=='market':
  axis(-MX/2,-MY/2-J,0);market_marker(H1)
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
 for x in ([] if one else r.get('east_windows',[-1.7])):
  win(x,0,H1+.85,.62,False,'lead');box(x,-.4,H1+.2,1.2,.34,.22,wood);flowers(x,-.45,H1+.42,1.05)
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
  gable(GW,H+GH,GS*GW/2,.12);win(0,0,H+.68,.5,False,'lead')
  gl=abs(xf-UX)+.45;axis(xf+side*(.45-gl/2),along,1 if side>0 else 3);roof(GW+.2,gl,H+GH-.02,GS,.32)
  if r.get('flare'):flare(GW+.2,gl,H+GH-.02,.35,.5)
  ridge_post(0,-gl/2-.05,H+GH-.02+GS*(GW+.2)/2+.1,.8)
 for side,along in r.get('dormers',[]):
  inset=1.1;x=UX+side*(UL/2-inset)
  axis(x,along,1 if side>0 else 3);dormer(0,0,H+S*(inset-.2)-.35,'lead')
  axis(x+side*.15,along,1 if side>0 else 3);roof(2.0,1.4,H+S*(inset-.2)-.35+1.32,.95,.3)
 # west and back
 axis(-MX/2,0,3);base(bk,MY,H1,[]);upper(up,MY,H1,H-H1,[-MY/2,-1.5,1.5,MY/2])
 for k in [-1,1]:win(k*1.6,0,1.6 if one else H1+.8,.55,True,'lead')
 axis(0,MY/2,2);base(bk,MX,H1,[]);axis(UX,MY/2,2);upper(up,UL,H1,H-H1,[-UL/2,UL/2])
 if r.get('ivy'):
  for fr,xs in [((0,-MY/2,0),[-MX/2+.15,MX/2-.15]),((MX/2,0,1),[-MY/2+.15,MY/2-.15])]:
   axis(*fr)
   for x in xs:
    for j in range(int(H/.3)):flowers(x+.1*sin(j*1.7),-.22,.4+j*.28,.45)
 c=r.get('chimney')
 if c:
  axis();cx,cy=UX+c[0],c[1];chimney(cx,cy,RZ+S*(RW/2-abs(c[0]))+1.7,c[2] if len(c)>2 else 'iron',H)
 axis()
# ---------------------------------------------------------------- surroundings: prop slots filled by seed
LIB={'stall':['stall-produce','stall-goods','stall-cloth'],'small':['fruit-crate','orange-crate','grain-sacks','barrel','hero:crate','hero:crate-stack','hero:sack','hero:barrel','mira:scroll-barrel'],
 'green':['hero:flower-pot','mira:planter','hero:bush','mira:flower-bush','mira:lupins'],'sign':['chalkboard','mira:sign-post'],'awning':['shop-awning']}
def prop(name):
 mod,n=(mk,name) if ':' not in name else ({'hero':hh,'mira':mh}[name.split(':')[0]],name.split(':')[1])
 fn,(ox,oy)=mod.PARTS[n];return fn,ox,oy
LIB.update({'yard':['hero:woodshed','hero:lean-to','hero:workbench','hero:chopping-stumps','hero:weapon-rack','hero:training-dummy'],
 'garden':['mira:garden-bench','mira:planter','mira:flower-bush','mira:lupins','hero:bush','hero:flower-pot']})
def surround(r):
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
 out.append(('sign',MX/2+.9,-MY/2-2.2,0))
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
def turn(n0,l0,s0):
 """turn everything built since the marks 90° (front gable → lower right); site data turns with it"""
 V[n0:]=[(-y,x,z) for x,y,z in V[n0:]];lamps[l0:]=[(-y,x,z) for x,y,z in lamps[l0:]]
 for k in ['blocks','floors']:
  for b in site[k]:
   b['x'],b['y']=-b['y'],b['x']
   if 'w' in b:b['w'],b['d']=b['d'],b['w']
 for d in site['doors']:d['x'],d['y'],d['nx'],d['ny']=-d['y'],d['x'],-d['ny'],d['nx']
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
 'house-hero-a':dict(seed=31,style='fernvale-green',storeys=1,w=6.0,d=8.0,eave=3.9,slope=1.1,base='timber',flare=None,posts=False,banner=False,
  entry='plain',door_x=0,front_windows=[-1.9,1.9],shop=None,side_door=None,ground_windows=[-2.6,0,2.6],dormers=[(1,-1.4)],
  chimney=(-1.6,2.6,'pot'),ivy=True,turn=1,yard='home',trailing=False),
 'house-hero-b':dict(seed=32,style='fernvale',storeys=2,w=5.6,d=6.4,eave=4.6,slope=1.05,jetty=.3,base='stone',upper='half',flare=(.5,.3),posts=True,banner=False,
  entry='arch-hood',door_x=-.8,front_windows=[-1.3,1.3],shop=None,side_door=None,ground_windows=[-1.2,1.6],east_windows=[-1.6,1.4],cross=[(1,.2,2.4)],
  chimney=(-1.2,1.8,'iron'),yard='home',trailing=False),
 'house-mira-a':dict(seed=41,style='fernvale',storeys=1,w=6.4,d=5.6,eave=3.5,slope=1.25,base='stone',flare=None,posts=False,banner=False,
  entry='arch-hood',door_x=-.9,front_windows=[1.6],shop=None,side_door=None,ground_windows=[-1.4,1.4],dormers=[(1,-1.2),(1,1.2)],
  chimney=(1.6,1.6,'pot'),ivy=True,yard='garden'),
 'house-mira-b':dict(seed=42,style='harbor',storeys=1,w=5.8,d=7.0,eave=3.6,slope=1.4,base='plaster',flare=(.5,.35),posts=True,banner=False,
  entry='porch',door_x=0,front_windows=[-1.9,1.9],shop=None,side_door=None,ground_windows=[-2.2,0,2.2],cross=[(1,0,2.4)],
  chimney=(-1.5,-1.5,'iron'),yard='garden',turn=1),
}
# ---------------------------------------------------------------- guardrails (so an assembled building never looks overloaded)
EXTRAS=('cross','dormers','wing','updoor')
def check(r,props=()):
 errs=[]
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
if __name__=='__main__':
 name=sys.argv[1];r=RECIPES[name];scene='scene' in sys.argv[2:]
 n0,l0,f0=len(V),len(lamps),len(F);check(r);building(r)
 if scene:
  props=surround(r);check(r,props)
  for p in props:place_prop(*p)
  for k in ['blocks','floors','doors']:site[k].clear()
 if r.get('turn'):mirror(n0,l0,f0);turn(n0,l0,0)
 emit('Kit-'+name+('-scene' if scene else ''),'Kit · '+name+(' · preview with surroundings' if scene else ''))
