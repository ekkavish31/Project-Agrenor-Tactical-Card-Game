"""Item shops (ร้านไอเทม) of every town except Fernvale · one shop per town, none alike (user, 20 Dec 2026: "ร้านไอเทม ควรมีหลายๆแบบ
(ความละเอียดพอๆกัน) สำหรับ แต่ละเมือง ที่มี ไม่ให้ซ้ำกัน ทั้งตัวอาคาร, เขตที่ดิน, ของตกแต่งในพื้นที่ดิน").
Same standard as Fernvale's shop (item_shop.py): the Hotel V5 parts, the shared painted atlas and its AO bake. Each town differs
in all the points of the skill's variety standard (.claude/skills/create-agrenor-building/references/variety.md): colour by region
(docs/ART-DIRECTION-SETTLEMENTS-TH.md REALM STYLE), structure and roof, size and storeys, the land plot (fence, yard surface, edge:
PLOTS below, read by js/asset-catalog-3d.js), its own yard props and one signature piece no other town has.

  AGRENOR_ATLAS=agrenor-atlas-v1 python3 <repo>/tools/buildings/item_shops.py <town> [part]
    → building-shop-<town>.glb · .site.json (part 'shop', the body) or shop-<town>-<part>.glb (a yard prop)
  python3 item_shops.py list        → towns and their parts

Frame (as every builder here): Z up, the map camera sees the -y side (the shop front, lower left) and the +x side (lower right).
The main door is always on the front (-y); towngen turns the model so that side faces the road."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import agrenor_parts as ap
from agrenor_parts import *
import item_shop as IS
from item_shop import goods,fbox,diamonds,wheel,finial,GOODS_BOX,GOODS_BOT,GOODS_JAR,FRUIT
import kit,street as st
from towns3 import hip_roof
from fx_markers import fx
MODS=[ap,IS,kit,st]
TALCHOR=dict(wall='ffe5bc',wood='5c3622',oak='8c5530',dark='34201a',rock=None,tiles='a24c38 964635 ab5640 8e4231 a5513b 9a4a36 b05a40 8a4330',ridge='a64a30 b25a38 c06a40 6e3022')
ROCK0=list(ap.rock)
def palette(P,seed):
 """set the town's colours on every builder module (face() picks the atlas texture by these colours)"""
 R.seed(seed);ap.rand.seed(seed)
 for m in MODS:
  for k in ['wall','wood','oak','dark']:
   if hasattr(m,k):setattr(m,k,P[k])
 ap.rock[:]=P['rock'].split() if P.get('rock') else ROCK0
 set_tiles(P['tiles'].split(),P['ridge'].split())
def C(k):return getattr(ap,k)
def swin(x,y,z,w,shut=None,style='roof',lead=True,h=None):
 """window in the current wall frame; shut = 4 shutter colours (None: no shutters); lead = diamond leading"""
 n0=len(ap.C);win(x,y,z,w,shut is not None,style)
 if shut:
  M=dict(zip(['707640','565f30','808144','465025'],shut))
  for i in range(n0,len(ap.C)):ap.C[i]=M.get(ap.C[i],ap.C[i])
 if lead:diamonds(x,y-.27,z,w,.78)
def clap(L,z0,z1,cols,holes=(),bh=.24):
 """overlapping painted boards on the wall plane (outside -y)"""
 z=z0
 while z<z1-.02:
  segs=[(-L/2,L/2)]
  for a,b,c,d in holes:
   if c<z+bh/2<d:segs=[q for s0,s1 in segs for q in ((s0,min(s1,a)),(max(s0,b),s1)) if q[1]-q[0]>.06]
  for s0,s1 in segs:box((s0+s1)/2,-.05,z+bh/2,s1-s0,.05,bh+.03,pick(cols),0,-.12)
  z+=bh
def brick(L,z0,z1,cols,holes=(),bw=.44,bh=.2):
 """fired brick in running bond on the wall plane"""
 z=z0;i=0
 while z<z1-.02:
  x=-L/2-(bw/2 if i%2 else 0)
  while x<L/2:
   a,b=max(x,-L/2),min(x+bw,L/2)
   if b-a>.06 and not any(a<x1 and b>x0 and z<zz1 and z+bh>zz0 for x0,x1,zz0,zz1 in holes):
    box((a+b)/2,-.035,z+bh/2,b-a-.018,.07,bh-.018,pick(cols))
   x+=bw
  z+=bh;i+=1
def ashlar(L,z0,z1,cols,holes=(),hh=.42):
 """dressed stone in neat even courses (the capital's look; stonewall() is the rough village one)"""
 z=z0;i=0
 while z<z1-.02:
  h=min(hh,z1-z);w=.9;x=-L/2-(w/2 if i%2 else 0)
  while x<L/2:
   a,b=max(x,-L/2),min(x+w,L/2)
   if b-a>.08 and not any(a<x1 and b>x0 and z<zz1 and z+h>zz0 for x0,x1,zz0,zz1 in holes):
    box((a+b)/2,-.05,z+h/2,b-a-.025,.12,h-.025,pick(cols))
   x+=w
  z+=h;i+=1
def gable_roof(L,D,H,S,tile=.36,over=.7):
 """main roof, ridge along x, with both gable triangles (call in the plain frame)"""
 axis(0,0,1)
 solid(*[[(-D/2,j,H),(D/2,j,H),(0,j,H+S*D/2)] for j in [-L/2+.12,-L/2]],C('wall'))
 solid(*[[(D/2,j,H),(-D/2,j,H),(0,j,H+S*D/2)] for j in [L/2-.12,L/2]],C('wall'))
 roof(D+over,L+.8,H-S*.35,S,tile);axis()
def end_gable(L,D,H,S,tile=.36):
 """roof with the ridge along y (the gable end faces the street, the Palfren warehouse way)"""
 solid(*[[(-L/2,j,H),(L/2,j,H),(0,j,H+S*L/2)] for j in [-D/2+.12,-D/2]],C('wall'))
 solid(*[[(L/2,j,H),(-L/2,j,H),(0,j,H+S*L/2)] for j in [D/2-.12,D/2]],C('wall'))
 roof(L+.7,D+.8,H-S*.35,S,tile)
def posts_porch(x0,x1,y,z,depth,cols,post=None,slope=.32,tiles=True):
 """lean-to porch roof on posts along the current front: shingles (or planks) sloping out to -depth"""
 post=post or C('wood')
 for x in np.linspace(x0,x1,max(2,round((x1-x0)/2.2)+1)):
  box(x,y-depth+.1,(z-depth*slope)/2,.2,.2,z-depth*slope,post);box(x,y-depth+.1,.1,.32,.32,.2,pick(ap.rock));place("post",x,y-depth+.1,.3,.3)
 box((x0+x1)/2,y-depth+.1,z-depth*slope,x1-x0+.4,.2,.22,C('wood'))
 n=max(3,int(depth/.36));m=max(4,int((x1-x0+.6)/.36))
 for i in range(n):
  v=y-(i+.5)*depth/n
  for j in range(m+i%2):
   u=x0-.3+(j+.5-i%2*.5)*(x1-x0+.6)/m
   if u<x0-.32 or u>x1+.32:continue
   box(u,v,z+.08-slope*(y-v),(x1-x0+.6)/m-.01,depth/n+.04,.08,pick(cols),0,slope)
def deck(x0,x1,y0,y1,z,cols=None):
 """plank deck at height z (floor, walkable) on short posts"""
 cols=cols or st.planks
 for i in range(int((x1-x0)/.28)):box(x0+(i+.5)*(x1-x0)/int((x1-x0)/.28),(y0+y1)/2,z-.03,(x1-x0)/int((x1-x0)/.28)-.02,y1-y0,.06,pick(cols))
 for x in np.linspace(x0+.1,x1-.1,max(2,round((x1-x0)/1.6)+1)):
  for y in [y0+.1,y1-.1]:box(x,y,(z-.06)/2,.16,.16,z-.06,C('dark'))
 box((x0+x1)/2,y0,z-.1,x1-x0,.08,.14,C('wood'))
 place("step",(x0+x1)/2,(y0+y1)/2,x1-x0,y1-y0,z/1.109)
def steps(x,y,w,n,top,depth=.36,cols=None):
 """n stone steps from the ground up to height top, going out to -y"""
 for i in range(n):
  hgt=top*(n-i)/n;yy=y-.18-i*depth
  place("step",x,yy,w,depth,hgt/1.109)
  for j in range(max(2,round(w/.5))):box(x-w/2+(j+.5)*w/max(2,round(w/.5)),yy,hgt/2,w/max(2,round(w/.5))-.015,depth-.01,hgt,pick(cols or ap.rock))
def plank_door(x,y,w=1.1,h=2.2,z=0,trig='main',hinge=None,cols=None,arch=False):
 """plank door with strap hinges on the wall plane at floor height z"""
 if trig:trigger(trig,x,y-.62)
 cols=cols or [C('oak'),'965027','ae6532']
 box(x,y-.06,z+h/2+.05,w+.28,.14,h+.18,C('dark'))
 for i in range(6):box(x-w/2+(i+.5)*w/6,y-.14,z+h/2,w/6-.012,.08,h-.04,pick(cols))
 if arch:
  for i in range(9):
   a=i*pi/9;b=(i+1)*pi/9
   face(C('dark'),(x,y-.13,z+h),(x+w/2*cos(a),y-.13,z+h+w/2*.6*sin(a)),(x+w/2*cos(b),y-.13,z+h+w/2*.6*sin(b)))
 for zz in [z+.45,z+h-.45]:box(x-.08,y-.2,zz,w*.85,.04,.08,hinge or iron)
 cyl(x+w/2-.18,y-.21,z+h*.52,.06,.03,brass,10)
def sign_board(x,y,z,w,h,col,icon='bag',frame=None):
 """flat sign board on the wall (or hanging), with a painted icon in relief"""
 frame=frame or C('oak')
 box(x,y-.05,z,w,.06,h,col)
 for k in [-1,1]:box(x+k*(w/2+.03),y-.08,z,.07,.08,h+.12,frame);box(x,y-.08,z+k*(h/2+.03),w+.12,.08,.07,frame)
 if icon=='bag':cyl(x-w*.18,y-.13,z-.05,h*.2,h*.36,sackc,10,.6);cyl(x+w*.2,y-.13,z-.04,h*.1,h*.36,'6fa0c8',8,.8)
 elif icon=='bottle':
  for k in [-1,0,1]:cyl(x+k*w*.24,y-.13,z-.04,h*.1,h*.4,pick(GOODS_BOT),8,.7);cyl(x+k*w*.24,y-.13,z+h*.22,h*.04,h*.12,'d9c9b2',6)
 elif icon=='crystal':
  for k in [-1,0,1]:gem(x+k*w*.2,y-.13,z-.05+abs(k)*-.06,h*(.22-.05*abs(k)),'7ad0e8')
 elif icon=='coin':cyl(x,y-.12,z,h*.28,.05,gold,16)
 elif icon=='scale':
  box(x,y-.12,z+h*.15,w*.6,.04,.04,gold);box(x,y-.12,z,.04,.04,h*.4,gold)
  for k in [-1,1]:cyl(x+k*w*.28,y-.12,z-h*.12,h*.14,.04,gold,12)
 elif icon=='antler':
  for k in [-1,1]:
   for j in range(4):box(x+k*(.05+j*.08),y-.12,z+j*.07,.05,.04,.18,'e8dcc0',0,0)
def bracket_sign(x,y,z,out,col,icon='bag',ax=1):
 """iron arm out of the wall (along -y from the front) with a hanging board"""
 box(x,y-out/2,z,.07,out,.08,iron);box(x,y-.04,z-.4,.08,.08,.85,iron)
 for i in range(6):a=i*pi/10;box(x,y-.25-.25*cos(a),z-.15-.2*sin(a),.05,.05,.05,iron)
 by=y-out*.62
 for k in [-1,1]:box(x,by+k*.32,z-.16,.03,.03,.3,iron)
 axis_save=(ap.X,ap.Y,ap.A,ap.B)
 sign_board_x(x,by,z-.78,.95,.9,col,icon)
def sign_board_x(x,y,z,w,h,col,icon):
 """a hanging board in the y-z plane (seen from the side of the street)"""
 box(x,y,z,.07,w,h,col);box(x,y,z+h/2+.04,.11,w+.1,.08,C('oak'));box(x,y,z-h/2-.04,.11,w+.1,.08,C('oak'))
 for k in [-1,1]:
  box(x+k*.06,y,z-.04,.03,w*.5,h*.45,gold if icon!='crystal' else '7ad0e8')
def crate_row(x0,y,n,s=.6,cols=None):
 for i in range(n):crate(x0+i*(s+.08),y,0,s,R.random()*.3)
def jar(x,y,z,r,h,c,lid=True):
 cyl(x,y,z+h*.45,r,h*.9,c,12,.75);cyl(x,y,z+h*.92,r*.55,h*.14,c,10);
 if lid:cyl(x,y,z+h+.01,r*.62,.04,C('oak'),10)
def sacks_open(x,y,cols):
 """open sacks with heaped goods (spice, grain, salt)"""
 for i,c in enumerate(cols):
  u=x+(i%3)*.62-.62;v=y+(i//3)*.6
  cyl(u,v,.28,.26,.56,sackc,12,1.1);cyl(u,v,.6,.27,.06,'c7ad80',12)
  cyl(u,v,.64,.22,.1,c,12,.4)
def snow_on(x,y,z,w,d):box(x,y,z+.04,w,d,.08,'eef2f6')
# ============================================================================== the towns
# Each recipe: palette, plot (land plot: fence, yard surface, apron, edge · read by the catalog / towngen), yard (props in the shop's
# GLB frame: [model, x, z, rot], front = +z), body() and the town's own props (PROPS). Sizes: L along the front, D deep, H eave.
SHOPS={}
def recipe(name,**kw):
 def dec(fn):SHOPS[name]=dict(build=fn,**kw);return fn
 return dec
# ---------------------------------------------------------------- Brookmere (talchor · temperate village · water wheel, dyed cloth)
@recipe('brookmere',seed=301,palette=dict(TALCHOR,wall='f2e3c4',rock='9c8c78 ab9a84 b8a78f 8f8070 a39482'),
 plot=dict(fence=dict(type='hedge',shape='front'),lot=dict(surf='lawn',apron='flag',edge='hedge'),size=[11,11]),
 yard=[['shop-brookmere-cloth-rack',-3.6,4.3,0],['street-wheelbarrow',3.6,3.9,0.5],['market-fruit-crate',1.5,3.7,0],['hero-flower-pot',-1.6,3.5,0],['street-rain-barrel',4.6,-2.4,0]])
def brookmere():
 """one storey of fieldstone with a timbered attic, hip roof, a front cross gable over the door, green shutters, green awning"""
 L,D,H,S=8.6,6.0,3.4,.95
 axis();box(0,0,H/2,L,D,H,C('wall'));place("wall",0,0,L+.3,D+.3)
 for a,(Lw,hole) in enumerate([(L,[(-.75,.75,0,2.3),(-3.4,-1.6,.8,2.4),(1.1,3.6,.8,2.4)]),(D,[(-.6,.6,1.0,2.2)]),(L,[(-2.6,-1.6,1.0,2.2),(1.6,2.6,1.0,2.2)]),(D,[(-.6,.6,1.0,2.2)])]):
  axis(*[(0,-D/2),(L/2,0),(0,D/2),(-L/2,0)][a],a);stonewall(Lw,H,hole)
  box(0,-.12,H-.1,Lw+.3,.24,.22,C('wood'))
 axis(0,-D/2,0)
 shop_door2(0)
 for x0,x1 in [(-3.4,-1.6),(1.1,3.6)]:IS.bay(x0,x1,.85,2.4,2)
 IS.awning(-3.7,3.9,2.95,1.1,.6)
 IS.stripe,IS.cream2='3d6b3a','eee2c2'
 axis(L/2,0,1);swin(0,0,1.65,.8,['4f6b3a','3e5a2c','5b7a44','2f4522']);plank_door(1.9,0,.95,2.0,0,'side')
 axis(0,D/2,2);swin(-2.1,0,1.65,.75,['4f6b3a','3e5a2c','5b7a44','2f4522']);swin(2.1,0,1.65,.75,['4f6b3a','3e5a2c','5b7a44','2f4522'])
 axis(-L/2,0,3);swin(0,0,1.65,.8,['4f6b3a','3e5a2c','5b7a44','2f4522'])
 axis();hip_roof(0,0,H-.05,L+.9,D+.9,S*(D+.9)/2,tile=.4)
 # cross gable over the door: timbered attic wall, small window, its own short roof
 W=3.4;axis(0,-D/2,0);solid(*[[(-W/2,j,H),(W/2,j,H),(0,j,H+1.05*W/2)] for j in [.0,-.05]],C('wall'))
 IS.gable_timbers(W,1.05*W/2) if False else None
 box(0,-.1,H+.05,W+.2,.22,.22,C('wood'));box(0,-.1,H+1.05*W/2/2+.05,.2,.2,1.05*W/2-.3,C('wood'))
 for k in [-1,1]:box(k*W/4,-.12,H+1.05*W/4,W/2,.2,.2,C('wood'),-k*1.05)
 swin(0,0,H+.6,.55,None,'roof',True)
 axis(0,-D/2-.4,0);roof(W+.6,2.4,H-1.05*.35,1.05,.34)
 axis();finial(0,-D/2-1.6,H-1.05*.35+1.05*(W+.6)/2+.1,1.0)
 # chimney of the same fieldstone, flower boxes under the windows, lantern
 axis();cx,cy=-2.6,1.2;z=H
 while z<H+S*(D+.9)/2+.6:
  for k in range(4):box(cx+[-.42,.42,0,0][k],cy+[0,0,-.42,.42][k],z+.15,[.16,.16,.95,.95][k],[.95,.95,.16,.16][k],.28,pick(ap.rock))
  box(cx,cy,z+.15,.7,.7,.3,ap.rock[0]);z+=.3
 cyl(cx,cy,z+.2,.18,.4,pot,10,.85);fx('smoke',cx,cy,z+.5,r=.35)
 axis(0,-D/2,0)
 for x in [-2.5,2.35]:fbox(x,-.12,2.55,1.3,3,2) if False else None
 IS.lamp(-.95,-.5,2.3) if hasattr(IS,'lamp') else lamp(-.95,-.5,2.3)
 sign_board(2.35,0,3.2-.15,1.5,.42,'3d6b3a','bag')
 axis()
def shop_door2(x,z=0,w=1.15):
 """arched plank door in a dressed-stone surround (the village shops)"""
 trigger("main",x,-.62)
 for k in [-1,1]:
  for i in range(7):box(x+k*(w/2+.18),-.1,z+.32+i*.27,.3,.26,.25,pick(ap.rock))
 for i in range(9):
  a=i*pi/9+.01;b=(i+1)*pi/9-.01
  p=[(x+r*cos(t),z+2.1+r*sin(t)) for r,t in [(w/2+.02,a),(w/2+.32,a),(w/2+.32,b),(w/2+.02,b)]]
  solid(*[[(u,j,v) for u,v in p] for j in [.05,-.26]],pick(ap.rock))
 arch(x,-.04,z+2.1,w/2+.02,.12,C('dark'))
 for i in range(6):
  u=(i-2.5)*w/6;hh=1.88+sqrt(max(0,(w/2)**2-u*u))
  box(x+u,-.14,z+.2+hh/2,w/6-.01,.08,hh,pick([C('oak'),'965027','ae6532']))
 for zz in [z+.75,z+1.85]:box(x-.05,-.2,zz,w*.85,.05,.09,iron)
 cyl(x+.3,-.27,z+1.3,.08,.03,brass,10)
 place("step",x,-.5,w+.8,1.0,.15)
 for j in range(3):box(x+(j-1)*(w+.8)/3,-.45,.08,(w+.8)/3-.02,.9,.16,pick(ap.rock[1:]))
def brookmere_cloth_rack():
 """drying frame of dyed cloth lengths (Brookmere's coloured laundry yards): two trestles, poles, hanging bolts"""
 axis()
 for x in [-1.1,1.1]:
  for k in [-1,1]:box(x,k*.3,.9,.08,.08,1.85,C('wood'),0,k*.32)
 for z in [1.75,1.25]:box(0,0,z,2.5,.06,.06,C('oak'))
 for i,c in enumerate(['b0454a','3d6b3a','d9b23a','3f5f86','8a5ab0','e07a1c']):
  x=-.95+i*.38;box(x,0,1.75-.45,.32,.03,.85+.12*(i%2),c);box(x,0,1.75-.02,.34,.08,.06,c)
 place("rack",0,0,2.6,.7)
# ---------------------------------------------------------------- Willowshore (talchor · lake fishing village)
@recipe('willowshore',seed=302,palette=dict(TALCHOR,wall='e8e4d8',wood='4a3a2e',oak='7a6450',dark='2a221c',tiles='566070 4a5260 606a7a 525a68 5c6676 4e5664',ridge='3e4552 4a5260 566070 2c313a',rock='b8b2a6 c4beb2 a8a296 d0cabe'),
 plot=dict(fence=dict(type='picket',shape='front'),lot=dict(surf='sand',apron='gravel',edge='stones'),size=[10,12]),
 yard=[['trade-fish-rack',-3.4,4.6,0],['shop-willowshore-net-post',3.3,4.4,0],['decor-rowboat',5.2,1.0,1.57],['hero-barrel',2.0,3.9,0],['hero-sack',-1.5,3.6,0]])
def willowshore():
 """gable end to the street: clapboard on a low stone footing, a plank deck under a porch roof, a loft hatch with a hoist hook"""
 L,D,H,S=6.2,8.2,3.6,1.1
 COLS=['a8b8c0','b4c4ca','9cacb4','bccad0']
 axis();box(0,0,H/2+.3,L,D,H,C('wall'));place("wall",0,0,L+.3,D+.3)
 for a,(Lw,hole) in enumerate([(L,[(-.7,.7,.45,2.6),(-2.6,-1.2,1.2,2.4),(1.2,2.6,1.2,2.4)]),(D,[(-2.6,-1.6,1.3,2.3),(1.0,2.0,1.3,2.3)]),(L,[(-.6,.6,1.3,2.3)]),(D,[(-.5,.5,1.3,2.3)])]):
  axis(*[(0,-D/2),(L/2,0),(0,D/2),(-L/2,0)][a],a)
  for i in range(int(Lw/.6)):box(-Lw/2+(i+.5)*Lw/int(Lw/.6),-.04,.22,Lw/int(Lw/.6)-.02,.12,.44,pick(ap.rock))
  clap(Lw,.44,H+.3,COLS,hole)
  for k in [-1,1]:box(k*(Lw/2-.06),-.08,(H+.75)/2,.16,.16,H-.15,'f2efe6')
 axis(0,-D/2,0)
 plank_door(0,0,1.15,2.15,.45,'main',cols=['3f5f86','46688e','385578']);deck(-L/2,L/2,-2.2,0,.45)
 for x in [-1.9,1.9]:swin(x,0,1.8,1.0,['5a7a92','4e6c84','66869e','3c566a'],'roof',False);IS.goods(x-.5,x+.5,-.05,1.4,.25) if False else None
 posts_porch(-L/2,L/2,0,2.9,2.1,st.planks+['8a6a4a'])
 # gable end: timber cross boards, the loft hatch, a hoist beam with a block and hook
 end_gable_front(L,H+.3,S)
 box(0,-.08,H+1.1,.9,.1,1.0,C('oak'));box(0,-.14,H+1.1,1.0,.06,.08,iron)
 box(0,-.9,H+S*L/2-.2,.2,1.8,.22,C('wood'));cyl(0,-1.65,H+S*L/2-.5,.09,.25,iron,8)
 box(0,-1.65,H+1.2,.02,.02,1.6,'c9b48a');box(0,-1.65,H+.35,.16,.04,.12,iron)
 sign_board(0,-.02,3.05,1.6,.4,'3f5f86','bag')
 lamp(-1.0,-2.0,2.4)
 axis(L/2,0,1);swin(-2.1,0,2.1,.7,['5a7a92','4e6c84','66869e','3c566a']);swin(1.5,0,2.1,.7,['5a7a92','4e6c84','66869e','3c566a'])
 plank_door(3.0,0,.95,2.0,0,'side')
 axis(0,D/2,2);swin(0,0,2.1,.7,['5a7a92','4e6c84','66869e','3c566a'])
 axis(-L/2,0,3);swin(0,0,2.1,.7,['5a7a92','4e6c84','66869e','3c566a'])
 axis();end_gable(L,D,H+.3,S,.4)
 # stove pipe chimney (fishing huts), tarred
 axis();cyl(1.6,2.2,H+S*1.4+.9,.16,2.2,'3a3634',10);cyl(1.6,2.2,H+S*1.4+2.05,.24,.12,'2a2624',10);fx('smoke',1.6,2.2,H+S*1.4+2.3,r=.3)
def end_gable_front(L,H,S):
 """timbers on a street-facing gable at the current wall plane"""
 box(0,-.1,H+.05,L+.2,.22,.22,C('wood'))
 box(0,-.1,H+S*L/4+.1,.2,.2,S*L/2-.3,C('wood'))
 for k in [-1,1]:box(k*L/4,-.12,H+S*L/4,L/2,.2,.2,C('wood'),-k*S)
def willowshore_net_post():
 """post with a drying net, cork floats and a coil of rope"""
 axis()
 for x in [-.9,.9]:box(x,0,1.1,.14,.14,2.2,C('wood'))
 box(0,0,2.1,2.0,.1,.1,C('oak'))
 for i in range(11):
  for j in range(7):box(-.85+i*.17,-.03,2.0-j*.22-.05*sin(i*.6),.02,.02,.2,'8a8070')
 for i in range(6):gem(-.75+i*.3,-.06,.6+.08*(i%2)+1.2,.07,pick(['d9a85a','c94a3a','e8d8b0']))
 for k in range(3):cyl(.3,.4,.06+k*.07,.3-.03*k,.06,'c9b48a',14,.85)
 place("post",-.9,0,.25,.25);place("post",.9,0,.25,.25)
# ---------------------------------------------------------------- Deepcairn (talchor · crystal mine village, sooty)
@recipe('deepcairn',seed=303,palette=dict(TALCHOR,wall='d8cdb8',wood='3e2a1e',oak='6a4a32',dark='241812',rock='6e6a66 7a7672 86827c 66625e 908a84',tiles='4a5260 3e4552 566070 454c5a 5c6676 4e5664',ridge='3a404c 444a56 505868 2c313a'),
 plot=dict(fence=dict(type='wood',shape='court'),lot=dict(surf='gravel',apron='slate',edge='stones'),size=[11,10]),
 yard=[['kit-ore-cart',-3.8,4.2,0.3],['shop-deepcairn-tool-rack',3.4,3.9,0],['shop-deepcairn-oil-barrels',1.3,3.9,0],['war-supply-crates',-4.8,-1.0,1.57]])
def deepcairn():
 """squat dark stone shop, steep snow-dusted slate roof, a heavy timber canopy on posts, barred windows, a glowing crystal sign"""
 L,D,H,S=7.8,6.4,3.2,1.35
 axis();box(0,0,H/2,L,D,H,C('wall'));place("wall",0,0,L+.3,D+.3)
 holes=[[(-.7,.7,0,2.3),(-3.0,-1.6,1.0,2.3),(1.6,3.0,1.0,2.3)],[(-.5,.5,1.1,2.1)],[(-.5,.5,1.1,2.1)],[(-.5,.5,1.1,2.1)]]
 for a,Lw in enumerate([L,D,L,D]):
  axis(*[(0,-D/2),(L/2,0),(0,D/2),(-L/2,0)][a],a);stonewall(Lw,H,holes[a])
  for k in [-1,1]:   # big corner quoins
   for i in range(5):box(k*(Lw/2-.3),-.07,.35+i*.6,.62 if i%2 else .42,.16,.5,pick(['8a8682','96928c','7e7a76']))
 axis(0,-D/2,0)
 plank_door(0,0,1.2,2.2,0,'main',cols=['4a3324','553a28','40291c'],hinge='1c1c1c')
 for x in [-2.3,2.3]:
  swin(x,0,1.65,1.0,None,'roof',False)
  for i in range(4):box(x-.36+i*.24,-.3,1.65,.04,.04,.8,'2a2a2a')
 # heavy canopy over door and windows: posts, beams, plank roof
 for x in [-3.6,-.9,.9,3.6]:box(x,-1.5,1.35,.26,.26,2.7,C('wood'));box(x,-1.5,.12,.4,.4,.24,pick(ap.rock));place("post",x,-1.5,.35,.35)
 box(0,-1.5,2.75,7.6,.28,.28,C('wood'))
 for i in range(10):box(-3.9+i*.87,-.8,2.95,.8,1.9,.08,pick(st.planks),0,.28)
 for x in [-3.6,-.9,.9,3.6]:box(x,-.8,2.85,.14,1.6,.14,C('wood'),0,.28)
 snow_on(0,-.8,3.0,7.8,1.9) if False else None
 # glowing crystal sign on a bracket by the door
 box(-1.1,-.4,2.45,.08,.8,.08,iron);axis(-1.1,-D/2,0)
 for k,(h,c) in enumerate([(.5,'7ad0e8'),(.36,'9ae0f0'),(.3,'5ab8d8')]):gem((k-1)*.16,-.8,1.95-h*.3,h*.5,c)
 axis();fx('glow',-1.1,-D/2-.8,1.95,r=.7)
 lamp(1.0,-D/2-.5,2.3)
 axis(L/2,0,1);plank_door(1.6,0,1.0,2.0,0,'side',cols=['4a3324','553a28','40291c'],hinge='1c1c1c')
 axis();gable_roof(L,D,H,S,.38)
 # squat stone chimney, soot on the cap
 cx,cy=2.4,.9;z=H
 while z<H+S*D/2+.8:box(cx,cy,z+.16,1.0,1.0,.3,pick(ap.rock));z+=.32
 box(cx,cy,z+.06,1.15,1.15,.12,'3a3634');cyl(cx,cy,z+.25,.2,.3,'2a2624',10);fx('smoke',cx,cy,z+.5,r=.45)
def deepcairn_tool_rack():
 """rack of picks, shovels and hanging miner's lanterns"""
 axis();box(0,0,1.4,1.8,.1,.1,C('wood'));box(0,.05,.1,1.8,.4,.14,C('wood'))
 for x in [-.85,.85]:box(x,0,.75,.12,.12,1.5,C('wood'))
 for i in range(5):
  x=-.65+i*.32
  if i%2==0:box(x,-.08,.85,.05,.05,1.3,C('oak'));box(x,-.08,1.5,.45,.06,.08,'7a7a7a',0,.4) if False else box(x,-.08,1.5,.42,.07,.07,'6a6a6a')
  else:box(x,-.08,.8,.05,.05,1.2,C('oak'));box(x,-.08,.25,.22,.03,.3,'7a7a7a')
 for x in [-.5,.5]:cyl(x,-.18,1.15,.08,.18,'ffdf68',6);cyl(x,-.18,1.27,.09,.04,iron,8)
 place("rack",0,.05,1.9,.5)
def deepcairn_oil_barrels():
 """lamp-oil barrels (dark, tarred bands) and a small stack of crates with lantern glass"""
 axis()
 for x,y in [(-.4,0),(.4,.1),(0,.6)]:
  cyl(x,y,.45,.33,.9,'4a3a2a',16,.92);
  for z in [.15,.75]:cyl(x,y,z,.35,.05,'1c1c1c',16)
  cyl(x,y,.91,.3,.02,'3a2a1a',14);place("barrel",x,y,.36)
 crate(.9,-.3,0,.5)
# ---------------------------------------------------------------- Thornwatch (talchor · forest guild camp)
@recipe('thornwatch',seed=304,palette=dict(TALCHOR,wall='c8a878',wood='4e3422',oak='7e5434',dark='2c1c12',tiles='7a4a2e 8a5636 6e4029 93603c 7f4d30 865233',ridge='6e4029 7a4a2e 865233 3e2416',rock='8a8070 9a9080 7a7062'),
 plot=dict(fence=dict(type='rail',shape='front'),lot=dict(surf='earth',apron='mulch',edge='logs'),size=[10,9]),
 yard=[['shop-thornwatch-pelt-rack',-3.2,3.6,0],['street-woodpile',3.6,2.0,1.57],['decor-trail-bedroll-pack',1.6,3.7,0],['hero-chopping-stumps',-4.6,0.4,0]])
def thornwatch():
 """log cabin with a plank roof, an open counter window under a propped shutter flap, antlers over the door"""
 L,D,H,S=7.2,5.4,2.9,.85
 axis();box(0,0,H/2,L-.3,D-.3,H,C('wall'));place("wall",0,0,L+.4,D+.4)
 holes=[[(-2.1,-.9,0,2.2),(.2,2.9,.95,2.0)],[(-.5,.5,1.0,1.9)],[(-.5,.5,1.0,1.9)],[]]
 for a,Lw in enumerate([L,D,L,D]):axis(*[(0,-D/2),(L/2,0),(0,D/2),(-L/2,0)][a],a);kit.logwall(Lw,0,H,holes[a])
 axis(0,-D/2,0)
 plank_door(-1.5,0,1.05,2.1,0,'main')
 # counter window: a sill counter with goods, the shutter flap propped up on two sticks
 box(1.55,-.25,.95,2.9,.5,.08,C('oak'));IS.goods(.15,2.95,-.1,1.0,.36)
 box(1.55,-.05,1.5,2.7,.06,1.0,'2e1e14')
 box(1.55,-.55,2.25,2.9,.06,1.0,C('oak'),0,.9)
 for x in [.4,2.7]:box(x,-.6,1.4,.05,.05,1.6,C('wood'),0,0)
 sign_board(-1.5,0,2.55,.9,.34,'5e4430','antler')
 for k in [-1,1]:   # antlers above the door
  for j in range(4):box(-1.5+k*(.12+j*.1),-.18,2.95+j*.08,.05,.05,.24,'e8dcc0',0,k*.4)
 lamp(-2.4,-.5,2.2)
 axis(L/2,0,1);swin(0,0,1.45,.6,['6e4029','5a3420','7a4a2e','4a2a18'],'roof',False)
 axis(0,D/2,2);swin(0,0,1.45,.6,['6e4029','5a3420','7a4a2e','4a2a18'],'roof',False);plank_door(2.2,0,.9,1.9,0,'back')
 axis();gable_roof(L+.3,D+.2,H,S,.42)
 # fieldstone chimney on the west gable end
 cx=-L/2-.35;z=0
 while z<H+S*D/2+.6:box(cx,0,z+.17,.8,1.0,.32,pick(ap.rock));z+=.34
 cyl(cx,0,z+.12,.18,.24,'3a3634',10);fx('smoke',cx,0,z+.3,r=.4)
def thornwatch_pelt_rack():
 """stretching frames of pelts and a hanging string of dried herbs (the camp shop's trade)"""
 axis()
 for x in [-1.0,1.0]:box(x,0,1.0,.1,.1,2.0,C('wood'))
 box(0,0,1.95,2.2,.08,.08,C('wood'))
 for i,c in enumerate(['8a6a48','6e5038','a08060']):
  x=-.65+i*.65;box(x,0,1.25,.55,.03,.8,c);box(x,-.02,1.25,.6,.05,.05,C('oak'));box(x,-.02,1.25,.05,.05,.85,C('oak'))
 for i in range(6):flowers(-.8+i*.32,-.05,1.82,.25)
 place("rack",0,0,2.2,.5)
# ---------------------------------------------------------------- Lakenhold (talchor · Chorasa royal capital)
@recipe('lakenhold',seed=305,palette=dict(TALCHOR,wall='f4ead6',rock='d9c7a4 e4d4b4 eadfc4 d2bf9b c8b48f',tiles='3d5578 47618a 35496a 52709a 40597e',ridge='34486a 3e5478 48608a 26344e'),
 plot=dict(fence=dict(type='iron',shape='front'),lot=dict(surf='flag',apron='cobble',edge='kerb'),size=[9,10]),
 yard=[['kit-street-lamp',-3.3,3.6,0],['garden-stone-planter',2.9,3.4,0],['shop-lakenhold-display-cart',.8,4.4,0],['decor-banner-pole',-1.8,3.9,0]])
def lakenhold():
 """three storeys: dressed-stone shop floor with two glazed bays, plaster and timber above, an oriel, an iron balcony, blue slate"""
 L,D,H,S=7.0,6.2,8.4,1.25;F1,F2=3.2,5.8
 axis();kit.wallbox(0,0,H/2,L,D,H,C('wall'));place("wall",0,0,L+.3,D+.3)
 for a,Lw in enumerate([L,D,L,D]):
  axis(*[(0,-D/2),(L/2,0),(0,D/2),(-L/2,0)][a],a)
  ashlar(Lw,0,F1,ap.rock,[(-.8,.8,0,2.6),(-3.0,-1.3,.6,2.8),(1.3,3.0,.6,2.8)] if a==0 else [(-.5,.5,1.0,2.4)])
  box(0,-.12,F1,Lw+.2,.26,.26,'c8b48f')
  for z0,z1 in [(F1,F2),(F2,H)]:
   box(0,-.09,z1-.08,Lw+.22,.24,.2,C('wood'))
   for x in np.linspace(-Lw/2,Lw/2,5):box(x,-.08,(z0+z1)/2,.2,.22,z1-z0,C('wood'))
  for x in [-Lw/4-.05,Lw/4+.05]:
   if a!=0 or x>0:swin(x,0,F1+1.3,.75,['3d5a86','34507a','4b6c94','2c4366'])
   swin(x,0,F2+1.25,.7,['3d5a86','34507a','4b6c94','2c4366'])
 axis(0,-D/2,0)
 shop_door2(0,0,1.2)
 for x0,x1 in [(-3.0,-1.3),(1.3,3.0)]:
  IS.bay(x0,x1,.6,2.8,3)
  for k in range(3):box(x0+(k+.5)*(x1-x0)/3,-.42,1.7,.03,.03,2.2,'c9a243')
 kit.awning(-3.2,-1.1,3.05,'2f4f86',1.0);kit.awning(1.1,3.2,3.05,'2f4f86',1.0)
 ap.wall_saved=None
 kit.oriel(-1.75,1.6,F1+.25)
 # iron balcony on the second floor over the door
 box(1.4,-.55,F2+.05,2.4,1.1,.12,'8a7a6a')
 for x in np.linspace(.25,2.55,12):box(x,-1.05,F2+.55,.04,.04,.9,'2a2a2e')
 box(1.4,-1.08,F2+1.0,2.4,.06,.06,'2a2a2e')
 for k in [-1,1]:box(1.4+k*1.05,-.4,F2-.3,.14,.6,.14,'8a7a6a',0,.6)
 plank_door(1.4,0,.9,2.0,F2,None,cols=['3d5a86','34507a','46688e'])
 bracket_sign_y(-L/2+.3,F1+.6)
 lamp(-.95,-.5,2.5);lamp(.95,-.5,2.5)
 axis(L/2,0,1);plank_door(-1.6,0,1.0,2.2,0,'side')
 axis();gable_roof(L,D,H,S,.36)
 for x in [-1.6,1.6]:
  axis(x,-1.6,0);dormer(0,0,H+.5,'roof');axis(x,-1.65,0);roof(2.2,2.0,H+.5+1.32-.95*.4,.95,.3)
 axis()
 for cx in [-L/2+.6,L/2-.6]:
  z=H
  while z<H+S*D/2+.5:box(cx,.4,z+.17,.9,.9,.32,pick(ap.rock));z+=.34
  box(cx,.4,z+.06,1.05,1.05,.12,'c8b48f');cyl(cx,.4,z+.3,.14,.36,pot,10,.85)
 fx('smoke',L/2-.6,.4,z+.6,r=.35)
def bracket_sign_y(x,z):
 """bracket sign out of the front at x (in the front frame): blue board, gold coin"""
 box(x,-.6,z,.07,1.2,.08,iron);box(x,-.04,z-.4,.08,.08,.85,iron)
 for i in range(6):a=i*pi/10;box(x,-.25-.25*cos(a),z-.15-.2*sin(a),.05,.05,.05,iron)
 box(x,-.85,z-.6,.08,.9,.8,'2f4f86')
 box(x,-.85,z-.17,.12,1.0,.08,gold);box(x,-.85,z-1.03,.12,1.0,.08,gold)
 cyl(x-.05,-.85,z-.6,.0+.2,.02,gold,16) if False else None
 for k in [-1,1]:gem(x+k*.05,-.85,z-.6,.16,gold)
def lakenhold_display_cart():
 """painted hand cart with a glass-fronted case of potions and tools"""
 axis()
 box(0,0,.75,1.6,.8,.1,'2f4f86');box(0,0,1.15,1.4,.6,.7,'e8e0d0')
 for i in range(5):cyl(-.5+i*.25,-.1,1.05,.06,.3,pick(GOODS_BOT),8,.7)
 box(0,-.31,1.15,1.4,.02,.7,'cfe6f0');box(0,0,1.55,1.6,.8,.08,'2f4f86')
 for k in [-1,1]:st.spoked_wheel(k*.45,.5,.38,.36,ax='y') if False else wheel(k*.55,.42,.38,.36)
 box(-1.1,0,.8,.8,.06,.06,C('wood'),-.4)
 place("cart",0,0,1.7,1.0)
# ---------------------------------------------------------------- Haven (palfren · free merchant sea port)
@recipe('haven',seed=306,palette=dict(TALCHOR,wall='f1eee6',wood='3a2c24',oak='5e4636',dark='221a16',rock='5a5a5e 66666a 707074 525256 7a7a7e',tiles='4e5f70 5a6b7c 46576a 627384 52637a',ridge='3e4f60 4e5f70 5a6b7c 2a3a4a'),
 plot=dict(fence=dict(type='iron',shape='court'),lot=dict(surf='cobble',apron='slate',edge='kerb'),size=[8,11]),
 yard=[['shop-haven-salt-barrels',-2.4,4.0,0],['shop-haven-rope-crates',2.4,4.2,0],['trade-trade-chest',.2,4.6,0]])
def haven():
 """tall narrow whitewashed warehouse shop, gable end to the street, loading doors on every floor, a hoist beam, slate-blue shutters"""
 L,D,H,S=5.6,7.2,9.6,1.5;FLS=[0,3.0,5.4,7.6]
 BL=['5c7c99','4e6c88','6a8aa6','3e5a74']
 axis();kit.wallbox(0,0,H/2,L,D,H,C('wall'));place("wall",0,0,L+.3,D+.3)
 for a,Lw in enumerate([L,D,L,D]):
  axis(*[(0,-D/2),(L/2,0),(0,D/2),(-L/2,0)][a],a)
  ashlar(Lw,0,1.0,ap.rock,[(-.7,.7,0,2.3)] if a==0 else [],.5)
  for z in FLS[1:]:box(0,-.1,z,Lw+.2,.2,.18,C('dark'))
  if a!=0:
   for z in FLS[1:]:
    for x in ([-Lw/4,Lw/4] if Lw>6 else [0]):swin(x,0,z+1.2,.65,BL,'roof',False)
 axis(0,-D/2,0)
 # shop floor: dark ship-timber frame, door, two big bottle windows (the town's apothecary shops: cases full of bottles)
 plank_door(0,0,1.1,2.2,0,'main',cols=['3a2c24','46362a','2e221c'])
 for x in [-1.75,1.75]:
  box(x,-.08,1.75,1.5,.16,2.0,C('dark'));box(x,-.14,1.75,1.3,.04,1.8,'2a3a44')
  for r_ in range(4):
   box(x,-.3,1.0+r_*.45,1.3,.3,.04,C('oak'))
   for i in range(6):cyl(x-.55+i*.22,-.28,1.0+r_*.45+.13,.06,.24,pick(GOODS_BOT+['c9e0e8']),8,.7)
  box(x,-.32,1.75,.04,.04,1.8,C('dark'))
 # loading doors up the gable, the hoist beam with a block, a rope and a hanging crate
 for z in FLS[1:]:
  plank_door(0,0,1.0,1.7,z+.15,None,cols=['5c7c99','4e6c88','6a8aa6'])
  for x in [-1.7,1.7]:swin(x,0,z+1.15,.6,BL,'roof',False)
 end_gable_front(L,H,S)
 box(0,-1.0,H+S*L/2-.6,.24,2.2,.26,C('dark'));cyl(0,-1.95,H+S*L/2-.95,.12,.22,iron,10)
 box(0,-1.95,H-2.2,.025,.025,4.4,'c9b48a');crate(0,-1.95,H-5.0,.7) if False else None
 axis(0,-D/2-1.95,0);crate(0,0,FLS[2]+.6,.7);axis(0,-D/2,0)
 # painted geometric sign of the merchant council over the door
 sign_board(0,-.02,2.65,1.9,.42,'c94a3a','scale')
 for i,c in enumerate(['2f5a7a','d9b23a','c94a3a','2f5a7a']):box(-.7+i*.47,-.12,3.0,.4,.03,.12,c)
 lamp(-.95,-.5,2.4)
 axis();end_gable(L,D,H,S,.34)
 axis(L/2,0,1);plank_door(2.2,0,1.0,2.1,0,'side',cols=['3a2c24','46362a'])
 axis()
 cx,cy=0,D/2-.6;z=H+S*.8
 while z<H+S*L/2+.6:box(cx+1.4,cy,z+.17,.8,.8,.32,pick(ap.rock));z+=.34
 cyl(cx+1.4,cy,z+.2,.14,.36,pot,10,.85);fx('smoke',cx+1.4,cy,z+.5,r=.35)
def haven_salt_barrels():
 """brine barrels and an open tub of coarse salt (salt is cheap in Haven)"""
 axis()
 for x,y in [(-.45,0),(.4,-.1)]:barrel(x,y,1.0)
 cyl(.0,.75,.25,.45,.5,C('oak'),16,1.05);cyl(0,.75,.5,.4,.12,'f0efe8',16,.6);place("barrel",0,.75,.45)
def haven_rope_crates():
 """crates stamped with the warehouse marks, coils of rope, a cargo hook"""
 axis();crate(-.35,0,0,.8);crate(.45,.1,0,.7);crate(-.3,0,.68,.6)
 for k in range(4):cyl(.45,-.65,.06+k*.08,.34-.04*k,.07,'c9b48a',16,.85)
 for x,c in [(-.35,'2f5a7a'),(.45,'c94a3a')]:box(x,-.42,.42,.3,.02,.3,c)
 place("crate",0,0,1.5,.9)
# ---------------------------------------------------------------- Nirasa (nirtal · lake state that holds the water route)
@recipe('nirasa',seed=307,palette=dict(TALCHOR,wall='f2efe6',wood='4a3a2c',oak='7a5a3a',dark='2a2018',rock='a8a088 b4ac94 9c947c c0b8a0',tiles='4e7a76 5a8682 46706c 628e8a 527e7a',ridge='3e6a66 4e7a76 5a8682 2a4a46'),
 plot=dict(fence=dict(type='rail',shape='front'),lot=dict(surf='sandstone',apron='glaze',edge='kerb'),size=[11,11]),
 yard=[['shop-nirasa-buoy-post',-3.8,4.4,0],['decor-canal-mooring-posts',3.6,4.8,0],['plant-reeds',4.8,-1.8,0],['trade-goods-pallet',1.2,4.6,.3]])
def nirasa():
 """raised on a sandstone footing and timber piles: sea-green clapboard, white trim, a covered balcony with iron rails, low green-blue shingle roof"""
 L,D,H,S=8.4,6.4,4.2,.55;Z0=1.0
 G=['6e9a8e','78a498','649084','82ae a2'.replace(' ','')]
 axis();box(0,0,Z0+(H-Z0)/2,L,D,H-Z0,C('wall'));place("wall",0,0,L+.3,D+.3)
 box(0,0,Z0/2,L+.2,D+.2,Z0,pick(ap.rock))
 for a,Lw in enumerate([L,D,L,D]):
  axis(*[(0,-D/2),(L/2,0),(0,D/2),(-L/2,0)][a],a)
  ashlar(Lw,0,Z0,ap.rock,[],.5)
  clap(Lw,Z0,H,G,[(-.7,.7,Z0,Z0+2.3),(-3.4,-1.5,Z0+.7,Z0+2.3),(1.5,3.4,Z0+.7,Z0+2.3)] if a==0 else [(-.5,.5,Z0+.9,Z0+2.0)])
  for k in [-1,1]:box(k*(Lw/2-.06),-.09,(Z0+H)/2,.14,.14,H-Z0,'f2efe6')
  box(0,-.1,H-.1,Lw+.2,.16,.2,'f2efe6')
  if a:swin(0,0,Z0+1.45,.7,['c9a243','b8922f','d9b253','a8822a'],'roof',False)
 axis(0,-D/2,0)
 plank_door(0,0,1.1,2.2,Z0,'main',cols=['c9a243','b8922f','d9b253'])
 steps(0,0,1.8,3,Z0)
 for x in [-2.45,2.45]:IS.bay(x-.95,x+.95,Z0+.7,Z0+2.3,2)
 # covered balcony along the front at the shop floor, iron rails, brass rings on the posts
 deck(-L/2,-1.0,-1.6,0,Z0);deck(1.0,L/2,-1.6,0,Z0)
 for x in np.linspace(-L/2+.1,L/2-.1,15):
  if abs(x)<1.0:continue
  box(x,-1.55,Z0+.5,.04,.04,.9,'2a2a2e')
 for x0,x1 in [(-L/2,-1.0),(1.0,L/2)]:box((x0+x1)/2,-1.58,Z0+.95,x1-x0,.06,.06,'2a2a2e')
 for x in [-L/2+.1,-1.1,1.1,L/2-.1]:
  box(x,-1.55,(Z0+H-.2)/2+Z0/2,.18,.18,H-.2,C('wood'));cyl(x,-1.66,Z0+1.6,.09,.03,'c9a243',12)
 box(0,-1.55,H-.15,L+.3,.2,.2,C('wood'))
 for i in range(int((L+.6)/.42)):box(-L/2-.3+(i+.5)*(L+.6)/int((L+.6)/.42),-.85,H+.15,(L+.6)/int((L+.6)/.42)-.02,1.8,.06,pick(ap.red),0,.2)
 sign_board(0,-.02,Z0+2.65,1.8,.38,'2f6a6e','bottle')
 lamp(-.95,-.5,Z0+2.2)
 axis(L/2,0,1);plank_door(1.6,0,1.0,2.0,Z0,'side',cols=['c9a243','b8922f']);steps(1.6,0,1.3,3,Z0)
 axis();gable_roof(L,D,H,S,.4,1.2)
 for k in [-1,1]:   # upturned eave tips at the four corners
  for j in [-1,1]:box(k*(L/2+.45),j*(D/2+.75),H-.25,.5,.18,.12,C('wood'),0,0);gem(k*(L/2+.7),j*(D/2+.75),H-.12,.08,'c9a243')
 cyl(-2.6,1.4,H+S*1.8+.7,.14,1.8,'4a4644',10);cyl(-2.6,1.4,H+S*1.8+1.65,.2,.1,'c9a243',10);fx('smoke',-2.6,1.4,H+S*1.8+1.9,r=.3)
def nirasa_buoy_post():
 """tall painted post hung with striped buoys, a brass bell and a coiled mooring chain"""
 axis();box(0,0,1.5,.22,.22,3.0,'2f6a6e');gem(0,0,3.08,.14,'c9a243')
 box(0,-.4,2.6,.08,.8,.08,C('wood'))
 for i,c in enumerate(['c94a3a','f2efe6','2f6a6e']):cyl(-.0,-.25-i*.2,2.2-i*.35,.15,.3,c,12,.8)
 cyl(0,-.75,2.35,.12,.2,'c9a243',12,.6)
 for k in range(5):cyl(.35,.25,.05+k*.06,.28-.03*k,.05,'5a5a5e',14,.9)
 place("post",0,0,.3,.3)
# ---------------------------------------------------------------- Nolasa (noluth · western plains caravan state)
@recipe('nolasa',seed=308,palette=dict(TALCHOR,wall='f2ece0',wood='6a4428',oak='9a6a3a',dark='3a2414',rock='c8955a d2a068 bc8a50 dcac74 b88448',tiles='c8955a d2a068 bc8a50 dcac74',ridge='b88448 c8955a d2a068 8a5a30'),
 plot=dict(fence=dict(type='stone',shape='court'),lot=dict(surf='earth',apron='brick',edge='stones'),size=[13,11]),
 yard=[['trade-caravan-wagon',-4.6,4.8,0.2],['shop-nolasa-spice-sacks',2.0,4.0,0],['street-hay-bales',5.2,2.6,1.2],['trade-scales-table',-.6,4.2,0]])
def nolasa():
 """wide low honey-brick shop with two broad arches, a flat roof with a low parapet and projecting beam ends, striped awnings"""
 L,D,H=11.0,7.0,4.0
 HB='c8955a d2a068 bc8a50 dcac74 b88448'.split()
 axis();box(0,0,H/2,L,D,H,C('wall'));place("wall",0,0,L+.3,D+.3)
 for a,Lw in enumerate([L,D,L,D]):
  axis(*[(0,-D/2),(L/2,0),(0,D/2),(-L/2,0)][a],a)
  holes=[(-4.6,-1.4,0,3.0),(1.4,4.6,0,3.0)] if a==0 else [(-.5,.5,1.1,2.3)]
  brick(Lw,0,1.2,HB,holes);brick(Lw,3.2,H,HB,holes)
  if a:
   swin(0,0,1.7,.7,None,'roof',False)
   for i in range(5):box(-.5+i*.25,-.08,2.55,.2,.05,.1,pick(['b88448','f2ece0']))   # brick pattern over the window
  for x in np.linspace(-Lw/2+.4,Lw/2-.4,max(3,int(Lw/1.1))):cyl(x,-.25,H-.35,.11,.5,C('oak'),8) if False else box(x,-.3,H-.35,.2,.6,.2,C('oak'))
 axis(0,-D/2,0)
 # two broad brick arches: the left one the doorway into the shop court, the right one the counter
 for xc,door in [(-3.0,True),(3.0,False)]:
  r=1.6
  for i in range(14):
   a0=i*pi/14;a1=(i+1)*pi/14
   p=[(xc+rr_*cos(t),1.4+rr_*sin(t)) for rr_,t in [(r,a0),(r+.3,a0),(r+.3,a1),(r,a1)]]
   solid(*[[(u,j,v) for u,v in p] for j in [.06,-.12]],pick(HB))
  for k in [-1,1]:
   for i in range(5):box(xc+k*(r+.15),-.05,.14+i*.28,.3,.14,.26,pick(HB))
  box(xc,-.02,1.75,2*r,.04,3.5,'4a3020')
  if door:plank_door(xc,0,1.6,2.4,0,'main',cols=['9a6a3a','a87440','8a5a30'],arch=True)
  else:
   box(xc,-.35,1.0,2.9,.6,.1,C('oak'));box(xc,-.2,.5,2.8,.4,1.0,C('wood'));goods(xc-1.3,xc+1.3,-.15,1.05,.5)
   for i in range(3):box(xc,-.05,1.6+i*.5,2.8,.3,.04,C('oak'));goods(xc-1.3,xc+1.3,-.0,1.62+i*.5,.28)
 for xc,cs in [(-3.0,['c8402a','f2ece0']),(3.0,['e07a1c','9ab8d0'])]:
  for i in range(8):
   x=xc-1.7+(i+.5)*3.4/8;box(x,-.6,3.25,3.4/8+.005,1.2,.05,cs[i%2],0,.5);box(x,-1.22,2.85,3.4/8*.9,.04,.24,cs[i%2])
 # flat roof: parapet, a spout, two rooftop urns
 axis();box(0,0,H+.05,L-.3,D-.3,.1,'b88448')
 for a,(Lw,(x,y)) in enumerate([(L,(0,-D/2)),(D,(L/2,0)),(L,(0,D/2)),(D,(-L/2,0))]):
  axis(x,y,a);brick(Lw,H,H+.6,HB,[],.44,.2);box(0,-.0,H+.65,Lw+.1,.36,.1,'f2ece0')
 axis();cyl(-L/2+1,-D/2-.2,H-.1,.1,.5,'9a6a3a',8) if False else box(-L/2+1,-D/2-.35,H-.1,.16,.6,.16,'9a6a3a')
 for x in [-L/2+.6,L/2-.6]:jar(x,-D/2+.4,H+.6,.25,.6,'b85f39')
 sign_board(0,-D/2,3.6,1.8,.5,'c8402a','scale')
 axis(0,-D/2,0);lamp(-.9,-.5,2.6);lamp(.9,-.5,2.6);axis()
def nolasa_spice_sacks():
 """open sacks of spice and dyed grain in a row, a brass scoop (Nolasa's cloth and spice trade)"""
 axis();sacks_open(0,0,['c8402a','e0a020','7a8a3a','b0603a','d9c070','8a3a2a'])
 box(.9,-.4,.66,.3,.1,.05,gold)
 place("sack",0,.3,1.9,1.3)
# ---------------------------------------------------------------- Palasa (urathal · river confederation capital, meeting town)
@recipe('palasa',seed=309,palette=dict(TALCHOR,wall='a9553a',wood='5a3422',oak='8a5634',dark='301c12',rock='a89c88 b8ac96 9a8e7a c4b8a2 8e826e',tiles='c9a55a cfab60 c4a054 d2ae62 c6a258',ridge='b8944a c9a55a d9b56a 8a6a30'),
 plot=dict(fence=dict(type='stone',shape='ring'),lot=dict(surf='terracotta',apron='flag',edge='flowers'),size=[13,13]),
 yard=[['shop-palasa-amphora-rack',-4.0,4.6,0],['shop-palasa-vine-arbour',3.2,5.2,0],['garden-stone-planter',-1.8,5.0,0],['mira-garden-bench',5.6,1.2,-1.57]])
def palasa():
 """on a tall river-stone plinth with steps: burnished terracotta plaster, carved timber, a wraparound veranda, a golden thatch hip roof"""
 L,D,H,Z0=9.0,7.0,4.6,1.2
 axis();kit.wallbox(0,0,Z0+(H-Z0)/2,L,D,H-Z0,C('wall'));place("wall",0,0,L+3.4,D+3.4)
 box(0,0,Z0/2,L+3.2,D+3.2,Z0,pick(ap.rock))
 for a,Lw in enumerate([L+3.2,D+3.2,L+3.2,D+3.2]):axis(*[(0,-D/2-1.6),(L/2+1.6,0),(0,D/2+1.6),(-L/2-1.6,0)][a],a);stonewall(Lw,Z0,[(-1.2,1.2,0,Z0)] if a==0 else [])
 axis(0,-D/2-1.6,0);steps(0,0,2.4,4,Z0)
 for a,Lw in enumerate([L,D,L,D]):
  axis(*[(0,-D/2),(L/2,0),(0,D/2),(-L/2,0)][a],a)
  box(0,-.1,H-.15,Lw+.2,.2,.24,C('wood'))
  for x in np.linspace(-Lw/2+.15,Lw/2-.15,6):   # carved timber: vine-scroll bands between posts
   box(x,-.08,(Z0+H)/2,.2,.2,H-Z0,C('wood'))
  for x in np.linspace(-Lw/2+.15,Lw/2-.15,6)[:-1]:
   for i in range(5):gem(x+.3+i*.22,-.12,H-.45+.05*sin(i*1.7),.05,C('oak'))
  if a:
   for x in ([-Lw/4,Lw/4] if Lw>7.5 else [0]):swin(x,0,Z0+1.5,.75,['5a2a3e','4a2232','6a3a4e','3a1a28'],'lead',False)
 axis(0,-D/2,0)
 plank_door(0,0,1.2,2.3,Z0,'main',cols=['5a2a3e','6a3a4e','4a2232'],arch=True)
 for x in [-2.7,2.7]:IS.bay(x-1.0,x+1.0,Z0+.6,Z0+2.4,2)
 sign_board(0,-.02,Z0+2.85,1.7,.42,'5a2a3e','coin')
 lamp(-1.0,-.5,Z0+2.2)
 # wraparound veranda: posts on the plinth, beams, cloth valance in wine purple
 axis()
 for x in np.linspace(-L/2-1.3,L/2+1.3,6):
  for y in [-D/2-1.3,D/2+1.3]:box(x,y,(Z0+H)/2,.22,.22,H-Z0,C('wood'));place("post",x,y,.3,.3)
 for y in np.linspace(-D/2-1.3,D/2+1.3,5)[1:-1]:
  for x in [-L/2-1.3,L/2+1.3]:box(x,y,(Z0+H)/2,.22,.22,H-Z0,C('wood'))
 for x0,y0,x1,y1 in [(-L/2-1.3,-D/2-1.3,L/2+1.3,-D/2-1.3),(-L/2-1.3,D/2+1.3,L/2+1.3,D/2+1.3)]:box(0,y0,H-.12,L+2.8,.22,.22,C('wood'))
 for x in [-L/2-1.3,L/2+1.3]:box(x,0,H-.12,.22,D+2.8,.22,C('wood'))
 for i in range(16):box(-L/2-1.3+(i+.5)*(L+2.6)/16,-D/2-1.42,H-.42,(L+2.6)/16*.92,.04,.3,'5a2a3e' if i%2 else '7a3a4e')
 deck(-L/2-1.5,L/2+1.5,-D/2-1.5,-D/2,Z0+.03,['a89c88','b8ac96','9a8e7a'])
 # golden thatch hip roof over the veranda: thick trimmed eave, carved ridge piece
 hip_roof(0,0,H+.05,L+3.4,D+3.4,2.6,cols=st.STRAW,tile=.55,lip=.18)
 box(0,0,H+2.72,L-D+.6,.34,.26,C('oak'))
 for k in [-1,1]:box(k*((L-D)/2+.35),0,H+2.95,.3,.3,.5,C('oak'));gem(k*((L-D)/2+.35),0,H+3.25,.14,C('oak'))
 for a,(Lw,(x,y)) in enumerate([(L+3.4,(0,-D/2-1.7)),(D+3.4,(L/2+1.7,0)),(L+3.4,(0,D/2+1.7)),(D+3.4,(-L/2-1.7,0))]):
  axis(x,y,a);box(0,-.05,H+.02,Lw+.1,.3,.22,pick(st.STRAW))
 axis()
def palasa_amphora_rack():
 """wooden rack of wine amphorae and clay jars sealed with wax (wine and food are cheap in Palasa)"""
 axis();box(0,0,.5,2.0,.5,.06,C('oak'));box(0,0,1.15,2.0,.5,.06,C('oak'))
 for x in [-.95,.95]:box(x,0,.65,.1,.5,1.3,C('wood'))
 for i in range(4):jar(-.7+i*.47,0,.53,.17,.55,pick(['b85f39','a9553a','c46b42']))
 for i in range(5):jar(-.76+i*.38,0,1.18,.12,.38,pick(['b85f39','5a2a3e','c46b42']))
 place("rack",0,0,2.1,.6)
def palasa_vine_arbour():
 """small arbour of grape vines with hanging purple bunches over a bench"""
 axis()
 for x in [-1.0,1.0]:
  for y in [-.6,.6]:box(x,y,1.1,.12,.12,2.2,C('wood'));place("post",x,y,.2,.2)
 for y in [-.6,.6]:box(0,y,2.2,2.4,.1,.1,C('wood'))
 for i in range(6):box(-1.0+i*.4,0,2.27,.08,1.5,.06,C('oak'))
 for i in range(9):flowers(-1.0+i*.25,rr(-.4,.4),2.3,.4)
 for i in range(5):
  x=-.8+i*.4
  for j in range(5):gem(x+rr(-.05,.05),-.1,2.05-j*.07,.05-.006*j,'5a2a3e')
 box(0,.0,.45,1.4,.4,.06,C('oak'));box(0,.0,.22,1.3,.06,.44,C('wood'))
# ---------------------------------------------------------------- Vinehollow (urathal · village of the confederation, wine and a hot spring)
@recipe('vinehollow',seed=310,palette=dict(TALCHOR,wall='b8653f',wood='4a2c1c',oak='7a4a2c',dark='2a1810',rock='9a8e7a a89c88 8a7e6a b4a894',tiles='6e2e22 7a3628 62281e 863e2e 5a2418',ridge='5a2418 6e2e22 7a3628 3a160e'),
 plot=dict(fence=dict(type='hedge',shape='court'),lot=dict(surf='meadow',apron='terracotta',edge='flowers'),size=[11,10]),
 yard=[['shop-vinehollow-barrel-cradle',-3.5,4.0,0],['market-barrel',3.8,3.6,0],['street-cart',4.8,-.6,1.57],['garden-stone-planter',1.4,3.8,0]])
def vinehollow():
 """one storey of terracotta plaster on a stone plinth, a dark barrel-tile roof, a half-sunken cellar door, a vine pergola over the door"""
 L,D,H,S,Z0=8.0,6.0,3.6,.7,.6
 axis();kit.wallbox(0,0,Z0+(H-Z0)/2,L,D,H-Z0,C('wall'));place("wall",0,0,L+.3,D+.3)
 for a,Lw in enumerate([L,D,L,D]):
  axis(*[(0,-D/2),(L/2,0),(0,D/2),(-L/2,0)][a],a)
  stonewall(Lw,Z0,[(-.7,.7,0,Z0)] if a==0 else ([(-.9,.9,0,Z0)] if a==1 else []))
  box(0,-.1,H-.1,Lw+.2,.2,.2,C('wood'))
  for k in [-1,1]:box(k*(Lw/2-.08),-.08,(Z0+H)/2,.18,.18,H-Z0,C('wood'))
  if a>1:swin(0,0,Z0+1.4,.7,['3a5a2a','2e4a22','4a6a34','24381a'],'lead',False)
 axis(0,-D/2,0)
 plank_door(0,0,1.1,2.1,Z0,'main',arch=True);steps(0,0,1.6,2,Z0)
 swin(-2.4,0,Z0+1.4,1.1,['3a5a2a','2e4a22','4a6a34','24381a'],'lead',False);IS.bay(1.6,3.4,Z0+.5,Z0+2.2,2)
 # vine pergola over the door: posts, rafters, leaves and grapes
 for x in [-1.3,1.3]:box(x,-1.8,1.35,.14,.14,2.7,C('wood'));place("post",x,-1.8,.25,.25)
 box(0,-1.8,2.72,2.9,.14,.14,C('wood'))
 for i in range(6):box(-1.25+i*.5,-.9,2.82,.1,1.9,.08,C('oak'))
 for i in range(10):flowers(-1.3+i*.29,-.6-rr(0,1.1),2.9,.42)
 for x in [-1.3,1.3]:
  for j in range(6):flowers(x+.05*sin(j),-1.82,.4+j*.38,.32)
 for i in range(5):
  for j in range(4):gem(-1.0+i*.5,-1.2,2.6-j*.08,.05,'4a2a4e')
 sign_board(2.5,-.02,Z0+2.55,1.4,.36,'5a2a3e','bottle')
 lamp(-.9,-.5,Z0+2.1)
 # half-sunken cellar door on the east side
 axis(L/2,0,1)
 for i in range(3):box(0,-.4-i*.35,.08,1.6,.35,.16,pick(ap.rock))
 box(0,-.9,.35,1.5,1.3,.08,C('oak'),0,.45);box(0,-.9,.38,.06,1.3,.06,iron,0,.45)
 trigger('side',0,-1.6)
 swin(-1.9,0,Z0+1.4,.7,['3a5a2a','2e4a22','4a6a34','24381a'],'lead',False)
 axis();gable_roof(L,D,H,S,.32,.9)
 cx,cy=-2.4,.9;z=H
 while z<H+S*D/2+.6:box(cx,cy,z+.16,.7,.7,.3,'b8653f');z+=.32
 for k in [-1,1]:box(cx,cy+k*.2,z+.15,.6,.12,.3,pick(ap.red),0,0)
 fx('smoke',cx,cy,z+.4,r=.3)
def vinehollow_barrel_cradle():
 """wine barrels lying on a timber cradle, a tap and a cup on a stool"""
 axis()
 for x in [-.8,.8]:box(x,0,.15,.14,1.6,.3,C('wood'))
 for i,y in enumerate([-.45,.45]):
  ring=lambda q,s:[(q,y+s*cos(k*tau/16),.62+s*sin(k*tau/16)) for k in range(16)]
  solid(ring(-.75,.38),ring(.75,.38),pick([C('oak'),'965027','ae6532']))
  for q in [-.55,0,.55]:solid(ring(q-.03,.4),ring(q+.03,.4),iron)
  cyl(-.8,y,.62,.08,.04,brass,8) if False else box(-.78,y,.55,.1,.06,.06,brass)
 cyl(-1.3,.6,.25,.18,.5,C('wood'),10);cyl(-1.3,.6,.55,.06,.1,'d9c9b2',8)
 place("barrel",0,0,1.0)
# ---------------------------------------------------------------- Nulasa (nuleth · northern kingdom capital, winter)
@recipe('nulasa',seed=311,palette=dict(TALCHOR,wall='3a2a1c',wood='2a1c14',oak='4e3626',dark='1a120c',rock='8c949b 98a0a6 a7adb1 838b93 b3b9bc',tiles='3a4048 444a54 34393f 4a5058 40464e 3a4048 444a54',ridge='2c313a 343a42 3a404c 1e2228'),
 plot=dict(fence=dict(type='wood',shape='ring'),lot=dict(surf='snow',apron='slate',edge='stones'),size=[11,12]),
 yard=[['shop-nulasa-fur-sled',-3.4,4.6,.2],['street-woodpile',3.8,3.0,0],['war-brazier',1.4,4.6,0],['shop-nulasa-wind-screen',-5.0,.8,1.57]])
def nulasa():
 """granite ground floor, a dark log storey above, a very steep slate roof, an enclosed wind-break porch with double doors, deep small windows"""
 L,D,H,S,F1=7.4,7.0,5.6,1.65,2.8
 axis();box(0,0,H/2,L-.2,D-.2,H,'2a1c14');place("wall",0,0,L+.4,D+.4)
 for a,Lw in enumerate([L,D,L,D]):
  axis(*[(0,-D/2),(L/2,0),(0,D/2),(-L/2,0)][a],a)
  ashlar(Lw,0,F1,ap.rock,[(-2.4,-1.4,1.0,2.0),(1.4,2.4,1.0,2.0)] if a==0 else [(-.45,.45,1.0,2.0)],.46)
  kit.logwall(Lw,F1,H,[(-.5,.5,F1+.7,F1+1.7)] if a else [(-2.3,-1.5,F1+.7,F1+1.7),(1.5,2.3,F1+.7,F1+1.7)])
  for x in ([-1.9,1.9] if a==0 else [0]):
   swin(x,0,1.5,.6,['7a2430','6a1e28','8a2c38','5a1820'],'roof',False);swin(x,0,F1+1.2,.55,['7a2430','6a1e28','8a2c38','5a1820'],'roof',False)
   box(x,-.3,1.0,.9,.36,.12,pick(ap.rock))
 # carved geometric ridge board and gable boards
 axis();gable_roof(L,D,H,S,.34,1.4)
 axis(0,0,1)
 for j in [-L/2-.45,L/2+.45]:
  for k in [-1,1]:box(k*D/4,j,H+S*D/4+.2,D/2+.6,.12,.3,'7a2430',-k*S)
 axis()
 # wind-break porch: a small stone room with a steep roof and double doors
 axis(0,-D/2,0)
 for k in [-1,1]:box(k*1.2,-1.0,1.3,.4,2.0,2.6,pick(ap.rock))
 box(0,-1.0,2.7,2.8,2.1,.2,'7a2430')
 trigger("main",0,-2.6)
 for k in [-1,1]:
  for i in range(3):box(k*(.17+i*.33),-1.98,1.1,.32,.08,2.2,pick(['4a3324','553a28','40291c']))
  cyl(k*.15,-2.05,1.2,.07,.04,brass,10)
 box(0,-2.0,2.3,2.0,.12,.14,C('wood'))
 axis(0,-D/2-1.0,1)
 solid(*[[(-1.1,-1.5,2.8),(1.1,-1.5,2.8),(0,-1.5,4.1)] for _ in [0]][0:1]+[[(-1.1,-1.42,2.8),(1.1,-1.42,2.8),(0,-1.42,4.1)]],'7a2430') if False else None
 axis(0,-D/2-1.1,0);roof(2.9,2.4,2.7,1.2,.3)
 axis(0,-D/2-2.0,0);solid(*[[(-1.25,j,2.85),(1.25,j,2.85),(0,j,2.85+1.2*1.25)] for j in [.0,.08]],'7a2430')
 sign_board(0,-.12,3.5,1.1,.4,'7a2430','coin')
 axis();lamp(-1.6,-D/2-.5,2.5)
 for x in [-1.9,1.9]:box(x,-D/2-.32,1.06,.9,.4,.06,'eef2f6')
 axis(L/2,0,1);plank_door(2.0,0,1.0,2.1,0,'side',cols=['4a3324','553a28'])
 axis()
 cx,cy=-2.2,.8;z=H
 while z<H+S*D/2+.4:box(cx,cy,z+.17,1.1,1.1,.32,pick(ap.rock));z+=.34
 box(cx,cy,z+.08,1.3,1.3,.14,'5a5a5e');snow_on(cx,cy,z+.1,1.3,1.3);fx('smoke',cx,cy,z+.4,r=.45)
 for x in [-L/2-.3,L/2+.3]:snow_on(0,0,H-.4,.01,.01) if False else None
def nulasa_fur_sled():
 """wooden sled with curled runners, a load of furs and a lashed crate"""
 axis()
 for y in [-.4,.4]:
  box(0,y,.06,2.0,.06,.08,C('oak'));box(1.05,y,.2,.2,.06,.3,C('oak'),0,0)
  for x in [-.7,0,.7]:box(x,y,.2,.07,.07,.3,C('wood'))
 box(0,0,.38,2.0,1.0,.06,C('wood'))
 for i,c in enumerate(['8a6a48','e8e0d0','6e5038','a08060']):box(-.5+i*.3,0,.48+i*.04,.7,.9,.1,c,0,.1)
 crate(.6,0,.42,.45);box(0,0,.85,.05,1.05,.05,'c9b48a')
 place("sled",0,0,2.2,1.1)
def nulasa_wind_screen():
 """woven wattle wind screen on stakes, snow banked at its foot"""
 axis()
 for x in np.linspace(-1.4,1.4,6):box(x,0,.95,.1,.1,1.9,C('wood'))
 for z in np.linspace(.2,1.7,8):box(0,.0+(.04 if int(z*10)%2 else -.04),z,2.9,.05,.17,pick(['6e5038','7a5c40','5e4430']))
 box(0,-.2,.12,3.0,.6,.24,'eef2f6')
 place("wall",0,0,3.0,.3)
# ---------------------------------------------------------------- the parts of every recipe
PROPS={'brookmere':{'cloth-rack':brookmere_cloth_rack},'willowshore':{'net-post':willowshore_net_post},
 'deepcairn':{'tool-rack':deepcairn_tool_rack,'oil-barrels':deepcairn_oil_barrels},'thornwatch':{'pelt-rack':thornwatch_pelt_rack},
 'lakenhold':{'display-cart':lakenhold_display_cart},'haven':{'salt-barrels':haven_salt_barrels,'rope-crates':haven_rope_crates},
 'nirasa':{'buoy-post':nirasa_buoy_post},'nolasa':{'spice-sacks':nolasa_spice_sacks},'palasa':{'amphora-rack':palasa_amphora_rack,'vine-arbour':palasa_vine_arbour},
 'vinehollow':{'barrel-cradle':vinehollow_barrel_cradle},'nulasa':{'fur-sled':nulasa_fur_sled,'wind-screen':nulasa_wind_screen}}
if __name__=='__main__':
 if sys.argv[1]=='list':
  for t in SHOPS:print(t,'shop',*PROPS.get(t,{}))
  sys.exit()
 T=sys.argv[1];PART=sys.argv[2] if len(sys.argv)>2 else 'shop'
 S=SHOPS[T];palette(S['palette'],S['seed'])
 if PART=='shop':
  S['build']();ap.site['plot']=S['plot'];ap.site['yard']=S['yard']
  emit('building-shop-'+T,'Item shop · '+T)
 else:
  PROPS[T][PART]();emit('shop-'+T+'-'+PART,'Item shop prop · '+T+' · '+PART)
