"""Trade · 3D models for the trade system (batch 9, 16 Dec 2026): the market stalls of village-town/market-*.webp,
village-town/props/crates-barrel.webp, decor/v1-veg-stand, decor/willowshore-fish-rack, decor/deepcairn-ore-trough,
and procedural trade pieces with no 2D picture yet (caravan wagon, scales table, merchant tent, sack pile, goods pallet,
money changer, trade chest).
  python3 <repo>/tools/buildings/trade.py <part>   → trade-<part>.glb · .site.json  (run in the skill's work folder)
  node <repo>/tools/buildings/check-props.cjs trade
Frame: Z up, camera sees the −y (lower left) and +x (lower right) sides; stall counters face −y."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from street import *
import street as st
import market as mk
import kit
from garden import sphere,leaf,G
teal='1f5a66 246470 1a4e5a'.split();gold='d8a840'
silver='a8b0b8 b8c0c8 9aa2aa'.split();coin='e0b040 d8a030 eac050'.split()
canvas='e8dcc0 ded0b0 f0e6cc'.split()
def stall_with(st_,w=2.5,d=1.7):
 keep=list(mk.stripe);mk.stripe[:]=st_;mk.stall_frame(w,d);mk.stripe[:]=keep
def finial(x,y,z):cyl(x,y,z+.06,.05,.12,gold,8,.4);gem(x,y,z+.16,.04,gold)
# ---------------------------------------------------------------- stalls from the 2D pictures
def stall_equipment():
 """equipment stall (market-equipment.webp): deep teal canopy with gold trim, swords, shield, boots, a chest, blue banner"""
 axis();stall_with([teal[0],teal[1]])
 for x in [-1.25,1.25]:
  for y,h in [(-.85,2.3),(.85,2.75)]:finial(x,y,h)
 for i in range(7):box(-1.2+i*.4,-1.04,2.15,.34,.03,.1,gold)
 beam((-.9,-.6,1.0),(.3,-.6,1.0),.03,silver[1]);box(-.95,-.6,1.0,.06,.2,.04,gold);box(-1.05,-.6,1.0,.14,.05,.05,dark)
 beam((-.7,-.35,1.0),(.4,-.35,1.0),.025,silver[0]);box(-.75,-.35,1.0,.05,.16,.04,gold)
 cyl(.75,-.55,1.25,.32,.06,'7a3a2a',16);cyl(.75,-.58,1.25,.12,.07,gold,12)
 for k in [-1,1]:box(.85+k*.12,-.1,1.08,.1,.24,.16,'4a2a1a');box(.85+k*.12,-.16,1.2,.1,.1,.18,'4a2a1a')
 box(-.2,.2,1.12,.6,.4,.3,'7a4a2a');box(-.2,.2,1.29,.62,.42,.06,gold)
 for i in range(3):box(-1.15+.12*i,.6,1.5,.08,.08,1.2,pick(['6a4a2a','5a3a20']))
 for i in range(5):box(-.55+i*.09,-.15,1.1,.08,.22,.28,pick(['7a2a2a','2a4a7a','5a3a20','2a5a3a']))
 for k in range(3):beam((1.0+k*.12,.7,.96),(1.05+k*.12,.7,2.2),.02,silver[k%3]);box(1.05+k*.12,.7,1.2,.14,.04,.03,gold)
 cyl(-.95,-.05,1.2,.14,.3,'7a7a80',10,.8);gem(-.95,-.05,1.38,.06,'7a7a80')
 st.banner_cloth(1.42,-.86,1.6,.4,.9,'2f4f8a');box(1.42,-.86,2.15,.08,.08,.2,wood)
 box(1.6,.1,.25,.7,.5,.5,'7a4a2a');box(1.6,.1,.52,.72,.52,.06,'5a3418')
 lamp(-1.35,-.9,1.95)
def stall_materials():
 """building-materials stall (market-materials.webp): red and cream awning, iron ingots, a bundle of planks, coal, pots, a hammer sign"""
 axis();stall_with(['b8322a','f1dfb4'])
 for i in range(3):
  for j in range(3-i):box(-.8+j*.24+i*.12,-.55,1.0+i*.08,.22,.12,.08,pick(silver))
 for i in range(5):box(-.1,-.65+i*.13,1.05,.9,.11,.06,pick(planks))
 cyl(.75,-.45,1.08,.22,.16,'4a4a4a',12)
 for i in range(10):gem(.75+rr(-.15,.15),-.45+rr(-.15,.15),1.2,.06,'2a2a2a')
 for x,y,h in [(.6,.15,.3),(.9,.25,.26)]:cyl(x,y,.96+h/2,.13,h,'b0653a',12,.75)
 box(-1.25,-.9,1.7,.04,.5,.6,'efe6cf');beam((-1.27,-.8,1.5),(-1.27,-1.0,1.9),.02,dark);box(-1.27,-.95,1.88,.04,.14,.08,'4a4a4a')
 box(.2,-1.04,.55,.5,.03,.7,'b0322a');gem(.2,-1.06,.62,.08,gold)
 for i in range(4):
  for j in range(3-i%2):box(1.65+j*.14,0,.06+i*.1,.13,1.3,.09,pick(planks))
 box(1.79,-.5,.2,.32,.03,.36,rope);box(1.79,.5,.2,.32,.03,.36,rope)
 lamp(-1.35,-.9,1.95)
def orders_board():
 """trade orders board (market-orders.webp): roofed timber frame on stone feet, pinned orders and maps, crest, lantern, flower pots"""
 axis();W,H=2.2,2.1
 for k in [-1,1]:
  x=k*W/2;st.ashlar(x,0,.4,.4,0,.5);box(x,0,.5+H/2,.18,.18,H,oak);finial(x,0,.5+H+.4)
  place("post",x,0,.4,.4)
 box(0,0,1.05,W,.14,.1,wood);box(0,0,.5+H-.05,W+.2,.2,.14,wood)
 box(0,.02,1.7,W-.15,.06,1.2,'6a4a2c')
 g=R.Random(3)
 for i in range(11):
  x,z=g.uniform(-W/2+.3,W/2-.3),g.uniform(1.2,2.2);c=g.choice(paper)
  box(x,-.04,z,.26,.01,.32,c);gem(x,-.06,z+.13,.02,'b8322a')
 box(-.6,-.05,1.45,.5,.01,.35,'e4d0a0')
 cyl(0,-.06,2.45,.18,.03,'2f4f8a',4);gem(0,-.08,2.45,.08,gold)
 set_tiles(list(kit.HOTEL_RED),['c3592b','d06735','e17c41','813721'])
 axis(0,0,1);roof(.9,W+.6,.5+H+.05,.75,.3);axis()
 box(-.2,-.35,1.05,1.2,.5,.08,oak)
 for i in range(3):box(-.6+i*.35,-.35,1.11,.22,.3,.02,pick(paper))
 lamp(W/2+.3,-.2,2.2);box(W/2+.15,-.1,2.5,.3,.05,.05,iron)
 for x in [-W/2-.45,W/2+.45]:cyl(x,-.3,.2,.2,.4,'8a5a3a',12,1.15);flowers(x,-.3,.48,.4)
 st.banner_cloth(-W/2-.15,-.1,1.9,.3,.7,'2f4f8a')
def crates_barrel():
 """crates and barrel (props/crates-barrel.webp)"""
 axis();crate(-.35,-.1,0,.8);crate(.35,-.35,0,.6,1);barrel(.6,.45,1.05);axis();crate(-.3,.1,.64,.5)
 place("crate",-.2,-.1,1.3,1.0)
def veg_stand():
 """vegetable stand (decor/v1-veg-stand.webp): blue and cream awning, crates of cabbages, carrots, turnips and apples, chalk sign"""
 axis();stall_with(['3a6aa8','f1dfb4'],2.4,1.6)
 for i,(x,kind) in enumerate([(-.85,'cab'),(-.3,'car'),(.25,'tur'),(.8,'app')]):
  crate(x,-.5,.96,.5)
  for j in range(5 if kind=='cab' else 9):
   px,py=x+rr(-.17,.17),-.5+rr(-.17,.17)
   if kind=='cab':sphere(px,py,1.42,.1,None,.9,8,4,G['head'])
   elif kind=='car':beam((px-.1,py,1.38),(px+.12,py,1.4),.03,'e07a30',6,.005)
   elif kind=='tur':sphere(px,py,1.39,.06,'f0e8e8',.9,8,4);gem(px,py,1.45,.03,'9a4a8a')
   else:sphere(px,py,1.4,.055,'c83a2a',.95,8,4)
 box(-.3,-.86,.65,.5,.03,.55,'f1dfb4')
 for i in range(4):box(-.3+(i-1.5)*.12,-.88,.65,.06,.02,.55,'3a6aa8')
 box(1.45,-.9,1.95,.5,.04,.4,'2a2a2a');box(1.45,-.9,1.95,.56,.03,.46,wood);beam((1.25,-.9,2.17),(1.25,-.9,2.4),.01,iron);beam((1.65,-.9,2.17),(1.65,-.9,2.4),.01,iron)
 box(1.4,-.9,2.42,.5,.05,.05,iron)
def fish_rack():
 """fish drying rack (decor/willowshore-fish-rack.webp): two A-frames, a pole, fish hung on twine"""
 axis();L=2.6;H=1.6
 for k in [-1,1]:
  x=k*L/2
  for q in [-1,1]:beam((x,q*.5,0),(x,0,H),.05,'8a7a62')
  box(x,0,.55,.07,.8,.07,'8a7a62');place("post",x,0,.3,.9)
 beam((-L/2-.1,0,H),(L/2+.1,0,H),.05,'7a6a52',6)
 for i in range(4):
  x=-.8+i*.55;beam((x,0,H),(x,0,H-.35),.006,rope,3)
  z=H-.62
  for s,dz in [(.03,.24),(.06,.15),(.065,.05),(.05,-.05)]:cyl(x,0,z+dz,s,.1,pick(['a8b0b0','98a0a4','b8c0c0']),8,1)
  face('8a9498',(x,0,z-.08),(x-.07,0,z-.18),(x+.07,0,z-.18));face('8a9498',(x+.07,0,z-.18),(x-.07,0,z-.18),(x,0,z-.08))
def ore_trough():
 """ore trough (decor/deepcairn-ore-trough.webp): heavy plank trough on short legs with lumps of grey ore"""
 axis();W,D,H=1.8,1.0,.55
 for k in [-1,1]:
  for q in [-1,1]:box(k*(W/2-.08),q*(D/2-.08),H/2,.14,.14,H,wood)
 for k in [-1,1]:
  for z in [.25,.45]:box(0,k*D/2,z,W,.08,.2,pick(planks));box(k*W/2,0,z,.08,D,.2,pick(planks))
 box(0,0,.18,W-.1,D-.1,.06,oak)
 for k in [-1,1]:box(k*W/2,-D/2-.03,.35,.1,.02,.35,iron)
 grey_stone(True)
 for x,y,r in [(-.45,0,.24),(.1,-.1,.27),(.5,.15,.22),(-.1,.25,.2)]:boulder(x,y,.2,r,r*1.1,['5a6066','6a7076','4e545a','7a8086'],int(x*100+7))
 grey_stone(False)
 for i in range(10):gem(rr(-.6,.6),rr(-.3,.3),.45,.025,'c0c8d0')
 place("trough",0,0,W,D)
# ---------------------------------------------------------------- procedural trade pieces
def caravan_wagon():
 """covered caravan wagon: plank bed on four spoked wheels, cream canvas on hoops, a lantern, a pole and crates at the tail"""
 axis();L,Wd,Z=3.0,1.4,.8
 box(0,0,Z,L,Wd,.1,pick(planks))
 for j in [-1,1]:box(0,j*Wd/2,Z+.25,L,.07,.4,pick(planks))
 box(L/2,0,Z+.25,.07,Wd,.4,pick(planks))
 for x in [-L/2+.5,L/2-.5]:
  box(x,0,Z-.15,.14,Wd+.3,.12,dark)
  for j in [-1,1]:spoked_wheel(x,j*(Wd/2+.15),.55,.55,.1,12)
 n=9;hoops=[-L/2+.2+i*(L-.4)/4 for i in range(5)]
 for x in hoops:
  for i in range(n):
   a,b=pi*i/n,pi*(i+1)/n;beam((x,(Wd/2+.02)*cos(a),Z+.45+.9*sin(a)),(x,(Wd/2+.02)*cos(b),Z+.45+.9*sin(b)),.025,wood)
 for i in range(n):
  a,b=pi*i/n,pi*(i+1)/n
  for j in range(4):
   x0,x1=hoops[j],hoops[j+1];c=pick(canvas)
   p=lambda x,t:(x,(Wd/2+.05)*cos(t),Z+.45+.95*sin(t))
   two(c,p(x0,a),p(x1,a),p(x1,b),p(x0,b))
 beam((-L/2,0,Z-.05),(-L/2-1.4,0,Z-.3),.05,oak);box(-L/2-1.4,0,Z-.3,.1,.7,.08,oak)
 box(-L/2+.15,0,Z+.45,.3,Wd-.1,.1,oak)
 lamp(-L/2-.1,-.5,Z+1.2)
 crate(L/2-.4,.2,Z+.05,.45);barrel(L/2-.35,-.3,.6);axis();site['blocks'].pop()
 place("wagon",0,0,L+.2,Wd+.5)
def two(c,*p):face(c,*p);face(c,*p[::-1])
def scales_table():
 """merchant scales: a table with a brass balance, weights, a ledger and an ink pot, a stool"""
 axis();W,D,H=1.3,.75,.85
 for k in [-1,1]:
  for q in [-1,1]:box(k*(W/2-.06),q*(D/2-.06),H/2,.08,.08,H,wood)
 box(0,0,H,W+.06,D+.06,.06,oak);box(0,-D/2,H-.1,W,.04,.16,wood)
 box(0,.05,H+.04,.24,.18,.04,gold);box(0,.05,H+.4,.04,.04,.7,gold);box(0,.05,H+.75,.8,.04,.04,gold)
 for k in [-1,1]:
  for q in [-1,1]:beam((k*.38,.05,H+.74),(k*.38+q*.08,.05,H+.42),.004,gold,3)
  cyl(k*.38,.05,H+.4,.13,.02,gold,14);gem(0,.05,H+.8,.03,gold)
 cyl(-.38,.05,H+.44,.06,.06,'c8a070',10)
 for i,s in enumerate([.06,.05,.04,.03]):cyl(.45-i*.11,-.22,H+.03+s/2,s,s,'7a7a80',8)
 box(-.35,-.2,H+.05,.36,.26,.05,'6a2a1a');box(-.35,-.2,H+.08,.32,.24,.01,pick(paper))
 cyl(.15,-.25,H+.06,.04,.08,'2a2a3a',8)
 cyl(.0,.7,.25,.2,.05,oak,12);[box(.12*cos(a),.7+.12*sin(a),.12,.04,.04,.24,wood) for a in (0,2.1,4.2)]
 place("table",0,0,W,D)
def merchant_tent():
 """merchant tent: four poles, a peaked red and cream canvas roof with a valance, an open front, rug, rolled cloth and pots"""
 axis();W=2.6;H=2.1;P=1.0
 for k in [-1,1]:
  for q in [-1,1]:box(k*W/2,q*W/2,H/2,.1,.1,H,wood)
 cols=['a8322a','efe2c2']
 n=8
 for side in range(4):
  for i in range(n):
   t0,t1=i/n,(i+1)/n
   c=cols[i%2]
   ang=side*pi/2
   def q(t):
    x,y=-W/2+t*W,-W/2-.05
    return (x*cos(ang)-y*sin(ang),x*sin(ang)+y*cos(ang),H)
   a,b=q(t0),q(t1);top=(0,0,H+P)
   two(c,a,b,top)
   two(c,a,b,(b[0]*1.0,b[1]*1.0,H-.25),(a[0],a[1],H-.25))
 for side in [1,2,3]:
  ang=side*pi/2
  for i in range(n):
   t0,t1=i/n,(i+1)/n
   def q2(t,z):
    x,y=-W/2+t*W,-W/2+.02
    return (x*cos(ang)-y*sin(ang),x*sin(ang)+y*cos(ang),z)
   two(pick(canvas),q2(t0,0),q2(t1,0),q2(t1,H-.25),q2(t0,H-.25))
 cyl(0,0,H+P+.1,.04,.3,wood,6);box(.2,0,H+P+.2,.35,.02,.18,'b0322a')
 box(0,-.2,.02,1.8,1.6,.02,'8a2a2a');box(0,-.2,.03,1.6,1.4,.01,'c08a3a')
 for i in range(4):mk.roll(-.6,.4+i*.18,.1+.0,.09,1.0,pick(mk.goods['cloth']))
 for x,y,h in [(.7,.6,.4),(.95,.3,.3),(.8,-.1,.35)]:cyl(x,y,h/2,.15,h,'b0653a',12,.7)
 box(-.6,-.6,.35,.8,.5,.7,oak);box(-.6,-.6,.72,.84,.54,.04,wood)
 for i in range(6):gem(-.8+i*.08,-.65,.78,.04,pick(mk.goods['apple']+coin))
 lamp(-W/2-.1,-W/2-.05,1.8)
 place("tent",0,0,W,W)
def sack_pile():
 """grain sack pile: tied burlap sacks stacked in two rows and leaning on top"""
 axis()
 for i,(x,y,z,a) in enumerate([(-.5,-.2,0,.2),(.1,-.25,0,-.1),(.65,-.15,0,.3),(-.25,.3,0,0),(.35,.3,0,.4),(-.2,.0,.38,1.4),(.35,.05,.38,1.7)]):
  sack_lying(x,y,z,.24,.62,a)
 for i in range(8):gem(rr(-.6,.6),-.6+rr(-.05,.05),.02,.03,'e8d08a')
 place("sacks",0,0,1.7,1.2)
def goods_pallet():
 """trade goods on a pallet: crates and a barrel under a rope net, a tag with a seal"""
 axis()
 box(0,0,.06,1.6,1.2,.12,oak)
 for i in range(5):box(-.7+i*.35,0,.13,.3,1.2,.03,pick(planks))
 crate(-.38,-.25,.15,.62);crate(.36,-.25,.15,.6,1);crate(-.38,.32,.15,.5);crate(0,0,.77,.55)
 barrel(.4,.33,.85);axis();site['blocks'].pop()
 for i in range(6):beam((-.75+i*.3,-.6,.15),(-.2+i*.1,0,1.35),.012,rope,3);beam((-.75+i*.3,.6,.15),(-.2+i*.1,0,1.35),.012,rope,3)
 box(.0,-.63,.6,.18,.01,.12,pick(paper));gem(.0,-.645,.6,.03,'b8322a')
 place("pallet",0,0,1.6,1.2)
def money_changer():
 """money changer: a cloth-covered table under a striped parasol, coin stacks, an iron strongbox, a small scale"""
 axis();W,D,H=1.4,.8,.85
 box(0,0,H/2,W,D,H,'2f4f8a');box(0,0,H+.02,W+.1,D+.1,.04,'26427a')
 for i in range(6):box(-W/2+.12+i*.23,-D/2-.06,H-.15,.18,.02,.3,gold)
 for i,(x,y) in enumerate([(-.45,-.15),(-.3,-.1),(-.15,-.2),(.1,-.15),(.25,-.05)]):
  for j in range(3+i%3):cyl(x,y,H+.06+j*.025,.05,.02,pick(coin),10)
 box(.45,.15,H+.15,.36,.26,.24,'3a3a42')
 for x in [.33,.57]:box(x,.15,H+.15,.03,.27,.25,iron)
 gem(.45,.01,H+.2,.03,gold);box(.45,.15,H+.29,.38,.28,.04,'2a2a32')
 cyl(-.5,.25,H+.04,.1,.04,'7a4a2a',12)
 box(.0,.55,1.3,.06,.06,2.6,wood)
 n=12
 for i in range(n):
  a,b=i*tau/n,(i+1)*tau/n;c=['b8322a','efe2c2'][i%2]
  two(c,(0,.55,2.75),(1.2*cos(a),.55+1.2*sin(a),2.3),(1.2*cos(b),.55+1.2*sin(b),2.3))
 place("table",0,0,W,D)
def trade_chest():
 """open trade chest (farmprop chest): iron-bound wooden chest, lid open, cloth, coins and a necklace inside"""
 axis();W,D,H=1.0,.6,.5
 box(0,0,H/2,W,D,H,'8a5232')
 for x in [-W/2+.05,-.15,.15,W/2-.05]:box(x,0,H/2,.06,D+.02,H+.02,iron)
 box(0,-D/2-.01,H*.7,.14,.03,.16,gold)
 box(0,0,H-.06,W-.08,D-.08,.04,'b8322a')
 for i in range(14):gem(rr(-.38,.38),rr(-.2,.2),H-.02,.035,pick(coin))
 for i in range(8):a=i*tau/8;gem(.2+.08*cos(a),.05+.05*sin(a),H,.02,'e8e8f0')
 axis(0,D/2,0);box(0,.03,H+.24,W,.07,.5,'8a5232',0,-.35)
 for x in [-W/2+.05,-.15,.15,W/2-.05]:box(x,.05,H+.24,.06,.09,.52,iron,0,-.35)
 axis();place("chest",0,0,W,D)
PARTS={'stall-equipment':stall_equipment,'stall-materials':stall_materials,'orders-board':orders_board,'crates-barrel':crates_barrel,
 'veg-stand':veg_stand,'fish-rack':fish_rack,'ore-trough':ore_trough,'caravan-wagon':caravan_wagon,'scales-table':scales_table,
 'merchant-tent':merchant_tent,'sack-pile':sack_pile,'goods-pallet':goods_pallet,'money-changer':money_changer,'trade-chest':trade_chest}
if __name__=='__main__':
 PART=sys.argv[1];assert PART in PARTS,'parts: '+' '.join(PARTS)
 R.seed(sum(map(ord,PART)));set_tiles(list(kit.HOTEL_RED),['c3592b','d06735','e17c41','813721']);PARTS[PART]();emit('trade-'+PART,'Trade · '+PART)
