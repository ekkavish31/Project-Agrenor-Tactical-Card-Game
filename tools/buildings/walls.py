"""Walls, fences and gates · 3D models from village-town/decor, village-town/props, objects/fence-*, buildings/mirnul-gatehouse
and world/watchtower (batch 4, 16 Dec 2026). Straight pieces are one SEGMENT (4 m along x, centred) so a town can chain them
end to end; posts / towers sit on the joints. Gates keep the opening between their pillars walkable.
  python3 <repo>/tools/buildings/walls.py <part>   → wall-<part>.glb · .site.json  (run in the skill's work folder)
  node <repo>/tools/buildings/check-props.cjs wall
Frame: Z up, the map camera sees the −y side (lower left) and the +x side (lower right); a segment's outside is −y."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from street import *
from street import boulder
import street as st
import kit
SEG=4.0
paint='efe8d6 e8dfc8 f3ecdc e2d8bf'.split()          # white-washed pickets
weath='8a7a62 7a6a52 96866c 6e604a'.split()          # weathered grey wood (coast, swamp)
ivy='4d6a2a 5d7a30 3f5a24 6b8434 557a2e'.split()
def ivy_n(L):return 3 if L>=SEG else 2 if L>=2 else 1
def ivy_patch(x,y,z,w,h,n=6):
 for i in range(n):flowers(x+rr(-w/2,w/2),y,z+rr(0,h),rr(.25,.45))
def cap_pyramid(x,y,z,w,c,h=None):
 h=h or w*.7;p=[(x-w/2,y-w/2,z),(x+w/2,y-w/2,z),(x+w/2,y+w/2,z),(x-w/2,y+w/2,z)]
 for i in range(4):face(c,p[i],p[(i+1)%4],(x,y,z+h))
def post(x,y,h,w,c,cap=None):
 box(x,y,h/2,w,w,h,c)
 if cap=='pyr':box(x,y,h+.04,w+.08,w+.08,.08,c);cap_pyramid(x,y,h+.08,w+.02,c)
 elif cap=='flat':box(x,y,h+.05,w+.1,w+.1,.1,c)
def stake(x,y,h,r,c=None):
 """sharpened log stake"""
 c=c or pick([bark,'6b4a2c','5b3f24'])
 cyl(x,y,h/2-.2,r,h-.4,c,8);solid([(x+r*cos(i*tau/8),y+r*sin(i*tau/8),h-.4) for i in range(8)],[(x+.02*cos(i*tau/8),y+.02*sin(i*tau/8),h) for i in range(8)],cut)
# ---------------------------------------------------------------- fences (one 4 m segment + the post at its west end)
def fence_picket(L=SEG):
 """white-washed picket fence (decor/fence-picket.webp): square posts with pyramid caps, pointed pickets, two rails, ivy"""
 axis()
 post(-L/2,0,1.15,.2,pick(paint),'pyr')
 for z in [.32,.78]:box(0,.05,z,L,.06,.09,pick(paint))
 n=int(L/.24)
 for i in range(n):
  x=-L/2+.2+i*(L-.25)/n;h=rr(.95,1.02)
  box(x,-.01,h/2,.11,.035,h,pick(paint));cap_pyramid(x,-.01,h,.11,pick(paint),.1)
 for i in range(ivy_n(L)):ivy_patch(rr(-L/2,L/2),-.06,.05,min(.8,L*.4),.6,4)
 place("fence",0,0,L,.3)
def fence_wood(L=SEG):
 """dark plank fence (props/picket-fence.webp): heavy capped posts, flat-topped pickets, rails, creeper"""
 axis()
 post(-L/2,0,1.35,.24,'6b4a2c','flat');box(-L/2,0,1.47,.18,.18,.1,wood)
 for z in [.35,.9]:box(0,.05,z,L,.07,.1,wood)
 n=int(L/.27)
 for i in range(n):
  x=-L/2+.25+i*(L-.3)/n;h=rr(1.05,1.2)
  c=pick([wood,'5a3a22','6b4a2c']);box(x,-.01,h/2,.15,.045,h,c);cap_pyramid(x,-.01,h,.15,c,.12)
  if i%3==0:gem(x,-.05,.9,.025,iron);gem(x,-.05,.35,.025,iron)
 for i in range(ivy_n(L)):ivy_patch(rr(-L/2,L/2),-.06,.05,min(.6,L*.3),.9,5)
 place("fence",0,0,L,.3)
def fence_rail(L=SEG):
 """split-rail field fence (objects/fence-wood-long.webp): posts and two long rails"""
 axis()
 for x in ([-L/2,-1,0,1] if L==SEG else [-L/2+i for i in range(int(L))]):box(x,0,.55,.14,.14,1.1,pick([wood,'5a3a22']));cap_pyramid(x,0,1.1,.14,wood,.08)
 for z in [.45,.85]:beam((-L/2,-.09,z),(L/2,-.09,z+rr(-.03,.03)),.05,pick([wood,'6b4a2c']),6)
 place("fence",0,0,L,.25)
def fence_iron(L=SEG):
 """iron railing on a stone plinth between stone pillars (props/iron-fence.webp)"""
 axis();grey_stone(False)
 ashlar(-L/2,0,.6,.6,0,1.55);box(-L/2,0,1.6,.72,.72,.1,rock[3]);cap_pyramid(-L/2,0,1.65,.6,rock[2],.55);gem(-L/2,0,2.22,.06,rock[3])
 ashlar(0,0,L-.6,.36,0,.5);box(0,0,.53,L-.5,.44,.06,rock[3])
 box(0,0,.66,L-.6,.04,.04,iron);box(0,0,1.32,L-.6,.04,.04,iron)
 for i in range(int((L-.7)/.16)):
  x=-L/2+.45+i*.16;cyl(x,0,1.02,.017,.9,iron,6);gem(x,0,1.5,.04,iron)
 for i in range(int((L-.8)/.5)):
  x=-L/2+.65+i*.5
  for j in range(8):a=j*tau/8;box(x+.1*cos(a),0,.98+.1*sin(a),.035,.03,.035,iron)
 for i in range(ivy_n(L)):ivy_patch(rr(-L/2,L/2),-.25,.1,min(.7,L*.35),1.0,5)
 place("wall",0,0,L,.6)
def wall_stone_low(L=SEG):
 """dry-stone garden wall (decor/stone-wall-low.webp): rough coursed blocks, cap stones, moss and flowers"""
 axis();grey_stone(True)
 ashlar(0,0,L,.7,0,.85)
 x=-L/2
 while x<L/2-.05:
  w=min(rr(.45,.7),L/2-x);box(x+w/2,0,.92,w-.03,.8,.16,pick(rock));x+=w
 for i in range(round(9*L/SEG)):moss_tuft(rr(-L/2,L/2),rr(-.3,.3),1.0,.35)
 for i in range(round(8*L/SEG)):moss_tuft(rr(-L/2,L/2),-.4,.02,.45)
 for i in range(ivy_n(L)):ivy_patch(rr(-L/2,L/2),-.4,.05,min(.6,L*.3),.5,4)
 place("wall",0,0,L,.75);grey_stone(False)
def palisade():
 """log palisade (world/watchtower.webp): sharpened stakes on a low earth bank, back rail"""
 axis();L=SEG
 box(0,.15,.1,L,.9,.2,'7a6044')
 n=int(L/.3)
 for i in range(n):stake(-L/2+.15+i*L/n,rr(-.03,.03),rr(2.5,2.9),.15)
 box(0,.2,1.9,L,.1,.14,wood);box(0,.2,.7,L,.1,.14,wood)
 place("wall",0,0,L,.5)
# ---------------------------------------------------------------- city wall
def crenel_top(L,D,z,c=None):
 """walkway slab with merlons on the outside (−y) edge and a low parapet inside"""
 box(0,0,z+.06,L+.02,D+.1,.12,rock[3])
 n=int(L/.9)
 for i in range(n):box(-L/2+(i+.5)*L/n,-D/2+.15,z+.12+.4,L/n*.55,.3,.8,pick(rock))
 box(0,-D/2+.15,z+.12+.12,L,.3,.24,pick(rock));box(0,D/2-.1,z+.12+.25,L,.2,.5,pick(rock))
def city_wall():
 """town curtain wall: 4 m of coursed stone 4.5 m high, battered foot, walkway with merlons, arrow slits, moss"""
 axis();grey_stone(True);L,D,H=SEG,1.6,4.5
 ashlar(0,0,L,D,0,H);ashlar(0,-.15,L,D+.3,0,.6)
 crenel_top(L,D,H)
 for x in [-1.0,1.0]:box(x,-D/2-.04,2.8,.12,.04,.8,dark)
 for i in range(4):moss_tuft(rr(-L/2,L/2),-D/2-.1,rr(.1,1.5),.4)
 place("wall",0,0,L,D+.2);grey_stone(False)
def city_wall_tower():
 """square wall tower that sits on a joint: taller, own crenellations, slits, flag pole"""
 axis();grey_stone(True);T,H=2.8,6.4
 ashlar(0,0,T,T,0,H);ashlar(0,0,T+.3,T+.3,0,.7)
 box(0,0,H+.05,T+.3,T+.3,.12,rock[3]);merlons(0,0,T+.25,T+.25,H+.1,3)
 for z in [2.5,4.6]:
  for fr in [(0,-T/2,0),(T/2,0,1)]:axis(*fr);box(0,-.03,z,.14,.05,.85,dark);axis()
 axis()
 cyl(T/2-.4,T/2-.4,H+1.5,.05,2.8,wood,6);box(T/2-.4+.45,T/2-.4,H+2.55,.9,.03,.55,'8a2a2a')
 place("tower",0,0,T,T);grey_stone(False)
def city_wall_tower_round():
 """round wall tower with a conical slate roof (corner piece)"""
 axis();grey_stone(True);r,H=1.6,6.2
 kit.round_wall(0,0,r+.2,0,.7,rock[2],24);kit.round_wall(0,0,r,.7,H,rock[3],24,bands=())
 for i in range(24):
  a=i*tau/24
  for z in [1.2,2.6,4.0,5.3]:kit.box_r(0,0,r+.03,a+(z%1.3)*.08,z,.45,.08,.32,pick(rock))
 for a in [-pi/2,0.3]:
  kit.box_r(0,0,r+.04,a,3.2,.14,.06,.9,dark)
 box(0,0,H+.04,.1,.1,.08,rock[3])
 kit.cone_roof(0,0,H,r+.45,2.6,'4a5260 566070 3e4552 5c6676 454c5a'.split(),9,26)
 place("tower",0,0,2*r+.4,2*r+.4);grey_stone(False)
def gatehouse():
 """stone gatehouse (buildings/mirnul-gatehouse.webp): two flanking blocks joined over a round arch, portcullis raised,
 crenellations, arrow slits, blue banner. The road through the arch is walkable."""
 axis();grey_stone(True);W,T,H,D=3.0,2.2,6.6,3.4
 for k in [-1,1]:
  x=k*(W/2+T/2);ashlar(x,0,T,D,0,H);place("tower",x,0,T,D)
  box(x,0,H+.05,T+.2,D+.2,.12,rock[3]);merlons(x,0,T+.15,D+.15,H+.1,2)
  axis(x,-D/2,0);box(0,-.03,3.0,.14,.05,.9,dark);box(0,-.03,4.9,.14,.05,.9,dark);axis()
 ashlar(0,0,W+.1,D,4.4,H-.6)
 box(0,0,H-.55,W+2*T+.1,D+.1,.14,rock[3]);merlons(0,0,W+.1,D+.1,H-.48,3)
 for i in range(13):                                  # voussoirs of the arch
  a=pi*i/12;box(-1.6*cos(a),-D/2-.05,3.0+1.6*sin(a),.42,.3,.5,pick(rock))
 for y in [-D/2+.1,D/2-.1]:
  for i in range(12):
   a,b=pi*i/12,pi*(i+1)/12
   q=[(-1.5*cos(a),y,3.0+1.5*sin(a)),(-1.5*cos(b),y,3.0+1.5*sin(b)),(-1.5*cos(b),y,4.45),(-1.5*cos(a),y,4.45)]   # spandrel above the arch
   face(rock[2],*(q if y<0 else q[::-1]))
 for i in range(7):box(-1.3+i*.43,-D/2+.35,3.6,.07,.07,1.3,iron);gem(-1.3+i*.43,-D/2+.35,2.9,.06,iron)
 box(0,-D/2+.35,3.2,2.8,.07,.07,iron);box(0,-D/2+.35,4.1,2.8,.07,.07,iron)
 st.banner_cloth(W/2+T/2,-D/2,4.6,.7,1.6)
 for k in [-1,1]:lamp(k*(W/2+.15),-D/2-.3,2.4)
 grey_stone(False)
# ---------------------------------------------------------------- village gates
def lantern_hang(x,y,z):
 """glass lantern hanging from a bracket at (x,y), its body centred near z"""
 beam((x,y+.25,z+.55),(x,y,z+.55),.025,iron);beam((x,y,z+.55),(x,y,z+.3),.012,iron)
 axis(x,y,0);st.lantern(z-.15,.13,.32);axis()
def base_cluster(x,y,r=.8,n=4,grass=6):
 """boulders, grass and a few flowers heaped round a gate foot"""
 for i in range(n):
  a=i*tau/n+rr(-.4,.4);d=rr(.2,r)
  boulder(x+d*cos(a),y+d*sin(a)*.8,0,rr(.3,.55),rr(.35,.7),GREY)
 for i in range(grass):moss_tuft(x+rr(-r,r),y+rr(-r*.7,r*.7),.02,rr(.3,.5))
 for i in range(2):flowers(x+rr(-r,r),y+rr(-r*.6,r*.6),.15,.35)
def gate_frame(W,H,c,beam_c=None,post_w=.5,cross=True):
 for k in [-1,1]:box(k*(W/2+post_w/2),0,H/2,post_w,post_w,H,c);place("post",k*(W/2+post_w/2),0,post_w+.1,post_w+.1)
 box(0,0,H+.2,W+2*post_w+.6,post_w*.9,.4,beam_c or c)
 if cross:
  for k in [-1,1]:beam((k*(W/2),0,H-.75),(k*(W/2-.65),0,H+.02),.08,beam_c or c)
def village_gate():
 """village gate (scenes/dialogue/village-gate.webp): log posts on stone feet, small shingle roof, two plank leaves
 swung open, picket stubs either side"""
 axis();W,H=3.4,2.9
 for k in [-1,1]:
  x=k*(W/2+.25);grey_stone(True);boulder(x,0,0,.42,.55,GREY);grey_stone(False);cyl(x,0,H/2+.3,.22,H,bark,10);place("post",x,0,.7,.7)
  for i in range(6):fx=x+k*(.45+i*.32);stake(fx,0,rr(1.4,1.6),.08,pick([wood,'6b4a2c']))
  for z in [.5,1.1]:box(x+k*1.3,.06,z,2.0,.06,.1,wood)
  place("fence",x+k*1.3,0,2.0,.3);base_cluster(x+k*.3,-.3,.6,2,4)
 box(0,0,H+.42,W+1.4,.34,.3,oak)
 axis(0,0,1);kit.roof(1.4,W+1.8,H+.6,.6,.3);axis()
 st.gate_doors(W,2.4,1.25);st.hanging_sign(0,-.2,H-.3,1.1)
 for k in [-1,1]:lantern_hang(k*(W/2+.25),-.45,H-.4)
def gate_mine():
 """mine-town gate (decor/gate-mine.webp): squat iron-strapped timber frame on a rock heap, crossed-picks sign,
 rails through the opening, an ore cart beside it"""
 axis();W,H=3.0,2.7;grey_stone(True);gate_frame(W,H,wood,oak,.55)
 for k in [-1,1]:
  x=k*(W/2+.28)
  for z in [.5,1.4,2.3]:box(x,-.29,z,.6,.04,.12,iron);gem(x+.2,-.32,z,.035,iron);gem(x-.2,-.32,z,.035,iron)
  box(x+k*.55,0,.9,.45,.45,1.8,wood);beam((x+k*.3,0,1.7),(x+k*1.1,0,.2),.12,wood)
  base_cluster(x+k*.9,.1,1.1,6,5)
  for i in range(3):box(x+k*1.3,-.5+i*.4,.2,.5,.35,.4,pick(planks))
  lantern_hang(x-k*.05,-.5,H-.6)
 box(0,-.28,H+.72,1.4,.08,.6,pick(planks))
 for k in [-1,1]:beam((-.45*k,-.34,H+.47),(.45*k,-.34,H+.97),.035,steel);gem(.45*k,-.35,H+.97,.08,iron)
 for k in [-1,1]:beam((k*.55,-2.6,0.07),(k*.55,2.6,0.07),.04,iron)
 for i in range(9):box(0,-2.4+i*.6,.04,1.5,.18,.08,wood)
 axis(W/2+1.6,-1.2,0);kit.ore_cart();axis();grey_stone(False)
def gate_forest():
 """forest-village gate (decor/gate-forest.webp): mossy log arch smothered in ivy on boulders, leaf banner, lantern, rail stubs"""
 axis();W,H=3.0,2.9;grey_stone(True)
 for k in [-1,1]:
  x=k*(W/2+.28);cyl(x,0,H/2+.2,.27,H,bark,10);place("post",x,0,.75,.75)
  base_cluster(x,0,.75,5,6)
  for z in [.5,1.0]:beam((x+k*.25,0,z),(x+k*1.9,0,z-.05),.06,wood)
  box(x+k*1.9,0,.6,.14,.14,1.2,wood);place("fence",x+k*1.1,0,1.8,.3)
  for j in range(14):flowers(x+rr(-.3,.3),rr(-.32,.32),rr(.3,H+.3),.5)
 beam((-W/2-.6,0,H+.15),(W/2+.6,0,H+.35),.25,bark)
 for j in range(16):flowers(rr(-W/2-.4,W/2+.4),rr(-.3,.3),H+.45,.55)
 st.banner_cloth(0,-.28,H-.75,.75,1.2,'3f6b3a');lantern_hang(W/2+.75,-.3,H-.5)
 grey_stone(False)
def gate_swamp():
 """swamp-village gate (decor/gate-swamp.webp): rope-lashed mossy poles on reed banks, skull on the lintel, trident banner,
 green lanterns, water pools with lily pads"""
 axis();W,H=3.0,3.0;grey_stone(True)
 for x0,y0,r0 in [(-2.6,.4,1.1),(2.6,.3,1.2),(-.5,-1.2,.7)]:
  for i in range(14):a=i*tau/14;face('2a4650',(x0+r0*cos(a),y0+r0*sin(a)*.7,.03),(x0+r0*cos(a+tau/14),y0+r0*sin(a+tau/14)*.7,.03),(x0,y0,.03))
  for i in range(3):cyl(x0+rr(-r0,r0)*.6,y0+rr(-.3,.3),.05,.16,.02,'5a7a3a',8)
 for k in [-1,1]:
  x=k*(W/2+.25);cyl(x,0,H/2,.25,H,pick(['5a5a3a','4d5a34']),10);place("post",x,0,.7,.7)
  for z in [.7,2.0,H-.35]:cyl(x,0,z,.28,.2,rope,10)
  for j in range(6):moss_tuft(x+rr(-.2,.2),-.25,rr(.4,H),.35)
  for i in range(5):stake(x+k*(.5+i*.3),0,rr(1.0,1.3),.08,pick(weath))
  for i in range(18):a=rr(0,tau);d=rr(.3,.9);cyl(x+k*.9+cos(a)*d,.1+sin(a)*d*.6,.55,.022,rr(.8,1.2),'7a8a3a',4)
  base_cluster(x,0,.6,3,5)
  axis(x,-.4,0);st.lantern(H-1.0,.12,.3);axis()
 beam((-W/2-.5,0,H+.1),(W/2+.5,0,H-.05),.2,'5a5a3a');cyl(-W/2-.25,0,H+.05,.24,.24,rope,10);cyl(W/2+.25,0,H-.05,.24,.24,rope,10)
 for j in range(6):moss_tuft(rr(-W/2,W/2),-.15,H+.15,.4)
 gem(W/2-.1,-.25,H+.25,.18,'e8e0c8');st.banner_cloth(0,-.25,H-.85,.65,1.2,'4a6a3a');grey_stone(False)
def gate_coast():
 """coast-village gate (decor/gate-coast.webp): twisted driftwood arch on stone footings, wave banner, net, rope,
 barrel, shells, low drift fence"""
 axis();W,H=3.0,2.9;grey_stone(True)
 for k in [-1,1]:
  x=k*(W/2+.28);ashlar(x,0,.8,.8,0,.8);place("post",x,0,.85,.85)
  beam((x,0,.8),(x-k*.12,0,H),.24,pick(['b0a088','a09078']),8);beam((x+k*.15,.05,.9),(x+k*.2,.05,H-.4),.1,'9a8a70',6)
  base_cluster(x+k*.4,-.2,.8,4,4)
  for i in range(4):box(x+k*(.75+i*.3),0,.5,.1,.06,1.0,pick(weath))
  box(x+k*1.2,0,.75,1.3,.05,.08,pick(weath))
 beam((-W/2-.7,0,H+.05),(W/2+.6,0,H+.4),.24,'b0a088',8);beam((-W/2-.5,0,H+.35),(-W/2-1.0,0,H+.85),.14,'a09078',8)
 for i in range(5):cyl(rr(-W/2,W/2),0,H+.25,.28,.12,rope,10)
 st.banner_cloth(0,-.26,H-.8,.75,1.2,'2a5a8a');lantern_hang(W/2+.55,-.3,H-.45)
 for i in range(7):beam((W/2+.3,-.15,H-.1-i*.28),(W/2+.95,-.15,H-.35-i*.28),.012,rope,4)
 barrel(W/2+1.4,-.5,.9);gem(-W/2-.5,-.6,.85,.12,'f0b49a');gem(W/2+.3,-.55,.82,.1,'e8d8c0');grey_stone(False)
def gate_ruins():
 """ruins gate (decor/gate-ruins.webp): carved stone arch, its east shoulder broken away, glowing violet runes,
 eye banner, a broken column stump, fallen blocks and ivy"""
 axis();grey_stone(True);W,H=3.0,2.6;R0=W/2+.35
 for k in [-1,1]:
  x=k*R0;ashlar(x,0,.75,.8,0,H);place("pillar",x,0,.8,.85)
  for i in range(2):box(x,-.42,.9+i*.8,.3,.03,.55,'9a6ae0');lamps.append((x,-.45,.9+i*.8))
  base_cluster(x,0,.9,5,5)
 n=11
 for i in range(n):
  a=pi*i/(n-1)
  if a>pi*.72:continue
  box(-R0*cos(a),0,H+R0*.75*sin(a),.55,.8,.42,pick(rock))
 box(-.35,-.42,H+R0*.72,.34,.03,.34,'9a6ae0');lamps.append((-.35,-.45,H+R0*.72))
 st.banner_cloth(-.25,-.3,H-.25,.65,1.2,'4a2a6a')
 for i in range(6):box(rr(-2.8,2.8),rr(-1.3,1.3),.18,rr(.4,.7),rr(.3,.5),rr(.25,.4),pick(rock))
 cyl(R0+1.0,.7,.6,.22,1.2,rock[3],10);cyl(R0+1.0,.7,1.25,.28,.1,rock[2],10)
 for i in range(14):flowers(rr(-R0,R0),rr(-.4,.4),rr(.1,H+.8),.45)
 grey_stone(False)
def gate_frost():
 """frost-village gate (decor/gate-frost.webp): stone-footed timber posts with iron spike caps, snow on every top, mountain
 banner, snowy firs either side"""
 import trees as tr
 axis();W,H=3.0,2.8;snow='eef3f6'
 for k in [-1,1]:
  x=k*(W/2+.3);grey_stone(True);ashlar(x,0,.9,.9,0,1.1);grey_stone(False)
  box(x,0,1.1+(H-1.1)/2,.5,.5,H-1.1,wood);box(x,0,H+.05,.58,.58,.1,snow);cap_pyramid(x,0,H+.1,.32,iron,.45)
  box(x,0,1.15,1.0,1.0,.1,snow);place("post",x,0,.95,.95)
  for i in range(4):fx=x+k*(.75+i*.32);box(fx,0,.55,.14,.12,1.1,wood);box(fx,0,1.13,.18,.16,.06,snow)
  lantern_hang(x-k*.05,-.45,H-.6)
  for i in range(4):boulder(x+k*rr(.6,1.6),rr(-.8,.6),0,rr(.25,.4),None,['e9eef2','dfe8ee','f2f6f8'])
 box(0,0,H+.25,W+1.6,.45,.4,oak);box(0,0,H+.5,W+1.7,.55,.12,snow)
 for i in range(10):box(-W/2-.5+i*.45,-.25,H-.0,.06,.06,rr(.15,.4),'dceaf2')
 st.banner_cloth(0,-.28,H-.75,.75,1.2,'2f5a9a')
def watchtower():
 """watchtower (world/watchtower.webp): round stone tower, timber look-out with a conical roof and red banner, palisade ring"""
 axis();grey_stone(True);r=1.5;H=6.0
 kit.round_wall(0,0,r+.15,0,.6,rock[2],24);kit.round_wall(0,0,r,.6,H,rock[3],24)
 for i in range(24):
  a=i*tau/24
  for z in [1.0,2.4,3.8,5.0]:kit.box_r(0,0,r+.03,a+(z%1.1)*.1,z,.45,.08,.32,pick(rock))
 axis(r-.05,0,1);door(0,0,False,0);axis()
 kit.box_r(0,0,r+.02,-pi/2,4.0,.7,.06,1.4,'8a2a2a')
 cyl(0,0,H+.05,r+.55,.14,oak,24)
 for i in range(16):kit.box_r(0,0,r+.5,i*tau/16,H+.55,.08,.08,.95,wood)
 for i in range(24):a,b=i*tau/24,(i+1)*tau/24;face(oak,((r+.55)*cos(a),(r+.55)*sin(a),H+1.0),((r+.55)*cos(b),(r+.55)*sin(b),H+1.0),((r+.55)*cos(b),(r+.55)*sin(b),H+1.1),((r+.55)*cos(a),(r+.55)*sin(a),H+1.1))
 for i in range(4):kit.box_r(0,0,r+.45,i*tau/4+pi/4,H+1.6,.14,.14,1.3,wood)
 kit.cone_roof(0,0,H+2.2,r+.9,1.8,None,7,24)
 cyl(0,0,H+4.3,.04,.9,iron,6);box(.35,0,H+4.6,.7,.02,.25,'b03a2a')
 place("tower",0,0,2*r+.3,2*r+.3)
 R0=r+2.6
 for i in range(40):
  a=i*tau/40
  if abs(((a-0)+pi)%tau-pi)<.38:continue                     # opening on the +x side, in front of the door
  stake(R0*cos(a),R0*sin(a),rr(1.9,2.3),.13)
 grey_stone(False)
# ---------------------------------------------------------------- short pieces, end / corner posts, open gates (17 Dec 2026)
# A run of fence = whole 4 m pieces, then 2 m and 1 m pieces to fill it (each piece carries the post at its west end),
# a POST piece on every corner and open end (a little stouter than a piece's own post, so it wraps it without flicker),
# and a GATE piece in the gap a yard is entered by. A gate piece is centred on its opening; its leaves stand open inward
# (+y side) so the opening stays walkable; only the posts / pillars and the open leaves block.
GATE_W={'picket':1.6,'wood':1.6,'iron':3.0,'rail':4.0,'stone':1.6}   # clear opening of each gate (m)
def post_piece(kind):
 axis()
 if kind=='picket':post(0,0,1.23,.25,pick(paint),'pyr');w=.3
 elif kind=='wood':post(0,0,1.43,.29,'6b4a2c','flat');box(0,0,1.55,.22,.22,.1,wood);w=.34
 elif kind=='rail':box(0,0,.6,.19,.19,1.2,pick([wood,'5a3a22']));cap_pyramid(0,0,1.2,.19,wood,.1);w=.24
 elif kind=='iron':
  grey_stone(False);ashlar(0,0,.68,.68,0,1.6);box(0,0,1.65,.8,.8,.1,rock[3]);cap_pyramid(0,0,1.7,.66,rock[2],.58);gem(0,0,2.3,.07,rock[3]);w=.8
 elif kind=='stone':
  grey_stone(True);ashlar(0,0,.8,.8,0,1.05);box(0,0,1.1,.92,.92,.12,rock[3]);moss_tuft(0,-.45,.05,.4);grey_stone(False);w=.9
 place("post",0,0,w,w)
def leaf(hx,k,L,H,kind):
 """one gate leaf hinged at (hx,0) and swung open 90° inward: it lies along +y, k = which side of the opening it hangs on"""
 axis(hx,0,1)
 if kind=='picket':
  for z in [.32,.78]:box(L/2,-k*.05,z,L,.06,.09,pick(paint))
  n=max(3,int(L/.2))
  for i in range(n):x=.1+i*(L-.15)/n;h=rr(.92,.98);box(x,0,h/2,.1,.035,h,pick(paint));cap_pyramid(x,0,h,.1,pick(paint),.09)
  beam((.08,-k*.06,.3),(L-.08,-k*.06,.8),.03,pick(paint))
 elif kind=='wood':
  for z in [.35,.9]:box(L/2,-k*.06,z,L,.07,.1,wood)
  n=max(3,int(L/.17))
  for i in range(n):x=.1+i*(L-.15)/n;h=rr(1.05,1.15);c=pick([wood,'5a3a22','6b4a2c']);box(x,0,h/2,.14,.045,h,c);cap_pyramid(x,0,h,.14,c,.11)
  beam((.1,-k*.07,.35),(L-.1,-k*.07,.9),.035,wood);gem(.12,-k*.1,.35,.03,iron);gem(.12,-k*.1,.9,.03,iron)
 elif kind=='iron':
  box(L/2,0,.12,L,.05,.05,iron);box(L/2,0,1.45,L,.05,.05,iron);box(L/2,0,.8,L,.04,.04,iron)
  for i in range(int(L/.13)):x=.08+i*.13;cyl(x,0,.85,.017,1.5,iron,6);gem(x,0,1.62,.04,iron)
  for j in range(10):a=j*tau/10;box(L/2+.16*cos(a),0,1.1+.16*sin(a),.035,.03,.035,iron)
 elif kind=='rail':
  for z in [.3,.65,1.0]:box(L/2,0,z,L,.06,.11,pick([wood,'6b4a2c']))
  box(.06,0,.55,.12,.08,1.15,wood);box(L-.06,0,.55,.12,.08,1.15,wood);beam((.1,-.05,.3),(L-.1,-.05,1.0),.04,wood)
  for z in [.3,1.0]:gem(.05,-.06,z,.035,iron)
 axis()
 place("gate-leaf",hx,L/2,.12,L)
def gate_piece(kind):
 W=GATE_W[kind];axis()
 if kind=='picket':
  for k in [-1,1]:post(k*(W/2+.12),0,1.3,.24,pick(paint),'pyr');place("post",k*(W/2+.12),0,.3,.3)
  box(0,0,1.95,W+.5,.12,.1,pick(paint))   # a light arch bar over the opening with climbing roses
  for k in [-1,1]:box(k*(W/2+.12),0,1.65,.1,.1,.6,pick(paint))
  for i in range(10):flowers(rr(-W/2-.2,W/2+.2),rr(-.12,.12),rr(1.55,2.05),.35)
  for k in [-1,1]:leaf(k*W/2,k,W/2-.04,1.0,'picket')
 elif kind=='wood':
  for k in [-1,1]:post(k*(W/2+.14),0,1.5,.28,'6b4a2c','flat');box(k*(W/2+.14),0,1.62,.2,.2,.1,wood);place("post",k*(W/2+.14),0,.34,.34)
  for k in [-1,1]:leaf(k*W/2,k,W/2-.04,1.1,'wood')
 elif kind=='iron':
  grey_stone(False)
  for k in [-1,1]:
   x=k*(W/2+.35);ashlar(x,0,.7,.7,0,1.9);box(x,0,1.95,.82,.82,.1,rock[3]);cap_pyramid(x,0,2.0,.66,rock[2],.55);gem(x,0,2.58,.07,rock[3]);place("pillar",x,0,.8,.8)
   lamps.append((x,-.4,1.7));gem(x,-.38,1.7,.08,'ffe9a8')
  for k in [-1,1]:leaf(k*W/2,k,W/2-.04,1.5,'iron')
 elif kind=='rail':
  for k in [-1,1]:box(k*(W/2+.1),0,.65,.2,.2,1.3,wood);cap_pyramid(k*(W/2+.1),0,1.3,.2,wood,.1);place("post",k*(W/2+.1),0,.26,.26)
  leaf(-W/2,-1,W-.08,1.0,'rail')    # one long field gate on the west post, swung right open
 elif kind=='stone':
  for k in [-1,1]:
   x=k*(W/2+.42);grey_stone(True);ashlar(x,0,.8,.8,0,1.15);box(x,0,1.2,.92,.92,.12,rock[3]);moss_tuft(x,-.45,.05,.4);grey_stone(False);place("pillar",x,0,.85,.85)
 grey_stone(False)
PARTS={'fence-picket':fence_picket,'fence-wood':fence_wood,'fence-rail':fence_rail,'fence-iron':fence_iron,'stone-wall-low':wall_stone_low,
 'palisade':palisade,'city-wall':city_wall,'city-wall-tower':city_wall_tower,'city-wall-tower-round':city_wall_tower_round,'gatehouse':gatehouse,
 'village-gate':village_gate,'gate-mine':gate_mine,'gate-forest':gate_forest,'gate-swamp':gate_swamp,'gate-coast':gate_coast,'gate-ruins':gate_ruins,
 'gate-frost':gate_frost,'watchtower':watchtower}
FENCE_FN={'fence-picket':fence_picket,'fence-wood':fence_wood,'fence-rail':fence_rail,'fence-iron':fence_iron,'stone-wall-low':wall_stone_low}
for _n,_f in FENCE_FN.items():
 for _l in (2,1):PARTS[f'{_n}-{_l}']=(lambda f=_f,l=_l:f(float(l)))
FENCE_KIND={'picket':'fence-picket','wood':'fence-wood','rail':'fence-rail','iron':'fence-iron','stone':'stone-wall-low'}   # piece names: <base>-2 · -1 · -post · -gate
for _k,_b in FENCE_KIND.items():
 PARTS[_b+'-post']=(lambda k=_k:post_piece(k));PARTS[_b+'-gate']=(lambda k=_k:gate_piece(k))

if __name__=='__main__':
 PART=sys.argv[1];assert PART in PARTS,'parts: '+' '.join(PARTS)
 R.seed(sum(map(ord,PART)));set_tiles(list(kit.HOTEL_RED),['c3592b','d06735','e17c41','813721']);PARTS[PART]();emit('wall-'+PART,'Wall / fence / gate · '+PART)
