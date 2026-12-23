"""One-off town landmarks of batch 3 (16 Dec 2026), from village-town/buildings/towns/*.webp, built from the kit's pieces:
  arcane-tower   Lakenhold arcane tower: round stone foot, two balconies, plaster upper drum, blue cone roof
  museum         Lakenhold museum: hip-roofed centre block with a column portico and pediment, two wings, cupola, broad stairs
  toll-fort      Talmir toll fort: two square stone towers with hip roofs either side of a half-timber gate hall
  ferry-shelter  Willowshore ferry shelter: open timber pavilion on a plank deck, slate roof, benches, closed end room
  python3 <repo>/tools/buildings/towns3.py <part>   → Town-<part>.glb (+ .site.json), run in the skill's work folder
Frame: Z up, the map camera sees the −y side (lower left) and the +x side (lower right)."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import kit
from kit import *
import street as st
BLUE=STYLES['slate-blue']['tiles'];SLATE=['4a5260','566070','3e4552','5c6676','454c5a']
def hip_roof(cx,cy,z,w,d,h,cols=None,tile=.38,lip=.06):
 """hipped roof over a w×d rectangle (ridge along the longer side), shingle rows with a lip, eave boards, ridge caps"""
 cols=cols or red;rows=max(3,int(h/.28));long_y=d>=w
 for j in range(rows):
  t0,t1=j/rows,(j+1)/rows;z0,z1=z+h*t0,z+h*t1
  def rect(t):
   m=min(w,d)/2*t;return [(cx-w/2+m,cy-d/2+m),(cx+w/2-m,cy-d/2+m),(cx+w/2-m,cy+d/2-m),(cx-w/2+m,cy+d/2-m)]
  A,B=rect(t0),rect(t1)
  for i in range(4):
   a0,b0=A[i],A[(i+1)%4];a1,b1=B[i],B[(i+1)%4]
   L=hypot(b0[0]-a0[0],b0[1]-a0[1]);n=max(1,int(L/tile))
   ox,oy=(b0[1]-a0[1])/max(L,1e-6),-(b0[0]-a0[0])/max(L,1e-6)          # outward normal of this side
   for k in range(n):
    f0,f1=(k+.5*(j%2))/n,min(1,(k+1+.5*(j%2))/n)
    if f0>=1:continue
    if j%2 and k==0:f0=0
    p=lambda P0,P1,f:(P0[0]+(P1[0]-P0[0])*f,P0[1]+(P1[1]-P0[1])*f)
    l0,l1,u0,u1=p(a0,b0,f0),p(a0,b0,f1),p(a1,b1,f0),p(a1,b1,f1)
    c=pick(cols)
    face(c,(l0[0]+ox*lip,l0[1]+oy*lip,z0-.05),(l1[0]+ox*lip,l1[1]+oy*lip,z0-.05),(u1[0],u1[1],z1+.01),(u0[0],u0[1],z1+.01))
    face(c,(l0[0]+ox*lip,l0[1]+oy*lip,z0-.05),(l0[0],l0[1],z0+.03),(l1[0],l1[1],z0+.03),(l1[0]+ox*lip,l1[1]+oy*lip,z0-.05))
 m=min(w,d)/2
 if long_y:box(cx,cy,z+h+.05,.26,d-2*m+.3,.16,RIDGE[3])
 else:box(cx,cy,z+h+.05,w-2*m+.3,.26,.16,RIDGE[3])
 for sx in [-1,1]:
  for sy in [-1,1]:
   x1,y1=cx+sx*(w/2-m),cy+sy*(d/2-m);st.beam((cx+sx*w/2,cy+sy*d/2,z+.02),(x1,y1,z+h+.02),.08,RIDGE[3])
 box(cx,cy-d/2-.02,z-.1,w+.3,.16,.2,wood);box(cx,cy+d/2+.02,z-.1,w+.3,.16,.2,wood)
 box(cx-w/2-.02,cy,z-.1,.16,d+.3,.2,wood);box(cx+w/2+.02,cy,z-.1,.16,d+.3,.2,wood)
def balcony(cx,cy,r,z,n=28,floor=None):
 """round balcony: plank ring on corbels, turned balusters, rail"""
 for i in range(n):
  a,b=i*tau/n,(i+1)*tau/n;ro,ri=r+.75,r-.05
  face(floor or oak,(cx+ri*cos(a),cy+ri*sin(a),z),(cx+ri*cos(b),cy+ri*sin(b),z),(cx+ro*cos(b),cy+ro*sin(b),z),(cx+ro*cos(a),cy+ro*sin(a),z))
  face(wood,(cx+ro*cos(a),cy+ro*sin(a),z),(cx+ro*cos(b),cy+ro*sin(b),z),(cx+ro*cos(b),cy+ro*sin(b),z-.16),(cx+ro*cos(a),cy+ro*sin(a),z-.16))
  face(rock[2],(cx+ro*cos(a),cy+ro*sin(a),z+.85),(cx+ro*cos(b),cy+ro*sin(b),z+.85),(cx+(ro-.12)*cos(b),cy+(ro-.12)*sin(b),z+.85),(cx+(ro-.12)*cos(a),cy+(ro-.12)*sin(a),z+.85))
  face(rock[1],(cx+ro*cos(a),cy+ro*sin(a),z+.72),(cx+ro*cos(b),cy+ro*sin(b),z+.72),(cx+ro*cos(b),cy+ro*sin(b),z+.86),(cx+ro*cos(a),cy+ro*sin(a),z+.86))
  if i%2==0:box_r(cx,cy,r+.75,a,z+.38,.1,.1,.7,pick(rock))
  if i%4==0:box_r(cx,cy,r+.1,a,z-.35,.18,.7,.3,wood)
def arcane_tower():
 axis();cx=cy=0;r=2.5
 rock[:]='d9c7a4 e4d4b4 eadfc4 d2bf9b c8b48f'.split()   # pale ashlar like the painting (was the dark default stone)
 round_wall(cx,cy,r+.35,0,.9,rock[4],30);round_wall(cx,cy,r,.9,6.2,rock[3],30,bands=(.95,))
 for i in range(30):
  a=i*tau/30
  for z in [1.3,2.0,3.4,4.1,5.5]:box_r(cx,cy,r+.04,a+(z*7%1)*.1,z,.42,.08,.3,pick(rock))
 round_wall(cx,cy,r-.15,6.2,11.4,wall,28,bands=(6.25,8.8,11.35))
 for i in range(6):
  a=i*tau/6+.3
  for z in [2.6,4.9]:tower_window(cx,cy,r,a,z,.55,1.0)
  for z in [7.6,10.2]:tower_window(cx,cy,r-.15,a+.5,z,.5,.95)
 for i in range(10):box_r(cx,cy,r-.1,i*tau/10,8.8+.0,.14,.1,5.1,pick([wood,dark]))
 balcony(cx,cy,r,6.2,floor=rock[0]);balcony(cx,cy,r-.15,8.85,floor=rock[0])
 cone_roof(cx,cy,11.4,r+.9,5.2,BLUE,13,34)
 for a in [-pi/2+.2,.9]:
  dx,dy=cos(a)*(r+.4),sin(a)*(r+.4)
  dormer_cone(cx+dx*1.0,cy+dy*1.0,12.0,a)
 # entrance: little gabled porch on the lower-right (+x) side
 axis(r-.05,0,1);door(0,0,False,0)
 for k in [-1,1]:lamp(k*1.1,-.45,2.0)
 axis(r+.7,0,1)
 for k in [-1,1]:box(k*1.05,-.4,1.4,.2,.2,2.8,wood)
 axis(r+.55,0,1);set_tiles(BLUE,STYLES['slate-blue']['ridge']);roof(2.6,1.6,2.85,.85,.3);set_tiles(list(HOTEL_RED),['c3592b','d06735','e17c41','813721'])
 axis(r+.1,0,1);gable(2.4,2.85,1.0)
 axis();place("wall",0,0,2*r+.2,2*r+.2)
 box(r+1.0,0,.08,1.6,2.0,.16,pick(rock))
def dormer_cone(x,y,z,a):
 """small dormer on a cone roof pointing out at angle a"""
 box_r(0,0,hypot(x,y)+.25,a,z,.8,.7,.9,wall);box_r(0,0,hypot(x,y)+.62,a,z,.45,.06,.6,'ffdf68')
 box_r(0,0,hypot(x,y)+.3,a,z+.62,1.0,.9,.12,pick(BLUE))
def museum():
 axis();set_tiles(BLUE,STYLES['slate-blue']['ridge'])
 CW,CD,CH=8.0,7.0,6.0;WW,WD,WH=5.4,5.6,4.6
 rock[:]='e4d4b4 eadfc4 d9c7a4 f0e6d0 d2bf9b'.split()
 for x,w,d,h in [(0,CW,CD,CH),(-(CW+WW)/2+.1,WW,WD,WH),((CW+WW)/2-.1,WW,WD,WH)]:
  axis();wallbox(x,0,h/2,w,d,h,rock[3]);place("wall",x,0,w+.3,d+.3)
  for k in [-1,1]:box(x+k*w/2,-d/2,h/2,.45,.45,h,rock[1]);box(x+k*w/2,d/2,h/2,.45,.45,h,rock[1])
  box(x,-d/2-.05,h-.15,w+.4,.3,.3,rock[2]);box(x,-d/2-.05,1.0,w+.1,.2,.16,rock[2])
  axis(x,-d/2,0)
  n=int(w/1.5)
  for i in range(n):
   xx=-w/2+(i+.5)*w/n
   if x==0 and abs(xx)<2.2:continue
   win(xx,0,2.2,.6,False,'lead')
   if h>5:win(xx,0,4.5,.5,False,'lead')
  axis(x+w/2,0,1)
  for i in range(int(d/1.6)):win(-d/2+(i+.5)*d/int(d/1.6),0,2.2,.6,False,'lead')
  axis();hip_roof(x,0,h+.1,w+.5,d+.5,2.0 if h>5 else 1.7,BLUE)
 # portico: six columns, entablature, pediment, steps
 axis()
 for k in range(-2,3):
  if k==0:continue
  cx=k*1.15;cyl(cx,-CD/2-1.4,2.3,.24,4.2,rock[3],14);cyl(cx,-CD/2-1.4,.25,.34,.3,rock[1],12);cyl(cx,-CD/2-1.4,4.45,.34,.26,rock[1],12)
 box(0,-CD/2-.75,4.75,5.6,1.7,.5,rock[2])
 axis(0,-CD/2-1.6,0);gable(5.8,5.0,1.5,.6);axis(0,-CD/2-.75,0);roof(6.0,1.9,5.0,.52,.34)
 axis(0,-CD/2,0);door(0,0,False,0)
 for k in [-1,1]:lamp(k*1.3,-.45,2.1)
 axis()
 for i in range(6):box(0,-CD/2-2.2-i*.38,.42-i*.08,6.4+i*.5,.42,.26,pick(rock[:3]))
 for k in [-1,1]:box(k*3.4,-CD/2-2.6,.5,.5,2.2,1.0,rock[1]);lamp(k*3.4,-CD/2-3.4,1.25)
 # cupola
 box(0,0,CH+2.4,2.0,2.0,1.3,wall)
 for k in range(4):axis(*[(0,-1.0,0),(1.0,0,1),(0,1.0,2),(-1.0,0,3)][k]);win(0,0,CH+2.45,.38,False,'lead')
 axis();hip_roof(0,0,CH+3.05,2.5,2.5,1.0,BLUE);cyl(0,0,CH+4.25,.07,.5,iron,6);gem(0,0,CH+4.55,.14,gold)
 for x in [-CW/2+1.0,CW/2-1.0]:kit.chimney(x,1.8,CH+2.6,'pot',CH+1)
 set_tiles(list(HOTEL_RED),['c3592b','d06735','e17c41','813721']);rock[:]=ROCK0
def toll_fort():
 axis()
 r=dict(seed=211,style='fernvale',storeys=2,w=6.0,d=6.4,eave=4.8,slope=1.1,jetty=.3,base='stone',upper='half',flare=None,posts=False,banner=False,
  entry='arch-hood',door_x=0,front_windows=[-1.5,1.5],shop=None,side_door=None,east_windows=[],dormers=[(1,0)],awnings=[(0,-1.3,1.3,'2f4f86')],
  chimney=None,yard='home',trailing=False)
 kit.building(r)
 TW,TH=3.2,7.4
 for sx in [-1,1]:
  tx=sx*(3.0+TW/2-.2);axis()
  wallbox(tx,0,TH/2,TW,TW,TH,rock[2],.7);place("wall",tx,0,TW+.3,TW+.3)
  for fr in [(tx,-TW/2,0),(tx+TW/2,0,1),(tx,TW/2,2),(tx-TW/2,0,3)]:
   axis(*fr)
   for k in [-1,1]:
    for i in range(int(TH/.36)):box(k*TW/2,-.06,.18+i*.36,.4 if i%2 else .26,.32,.34,pick(rock))
   for z in [2.0,4.4,6.4]:win(0,-.12,z,.48,False,'lead')
  axis();box(tx,0,TH+.1,TW+.4,TW+.4,.25,rock[1])
  hip_roof(tx,0,TH+.25,TW+.6,TW+.6,2.4,red)
  cyl(tx,0,TH+2.85,.07,.5,iron,6);gem(tx,0,TH+3.15,.14,gold)
 axis()
 site['floors'][:]=[f for f in site['floors'] if f['y']>-3.9]   # the kit's two lower steps lie under the broad flight below
 for i in range(4):box(0,-3.2-.9-i*.34,.36-i*.09,3.6+i*.4,.36,.2,pick(rock));place('step',0,-3.2-.9-i*.34,3.6+i*.4,.36,.46-i*.09)
 for k in [-1,1]:box(k*2.2,-4.3,.55,.4,1.4,1.1,rock[1]);lamp(k*2.2,-4.8,1.3)
def ferry_shelter():
 axis();set_tiles(SLATE,['3a404c','454c5a','505868','2c313a'])
 W,D,H=4.4,10.0,2.9
 box(0,0,.35,W+.8,D+.8,.12,oak)
 for i in range(int((D+.8)/.3)):box(0,-D/2-.4+.15+i*.3,.43,W+.7,.28,.04,pick(st.planks))
 for x in [-W/2-.2,W/2+.2]:
  for y in np.linspace(-D/2-.2,D/2+.2,6):box(x,y,.15,.3,.3,.4,pick(rock))
 place("wall",0,D/2-1.2,W+.2,2.6)
 place("deck",0,0,W+.8,D+.8,.47)
 posts=np.linspace(-D/2,D/2-2.4,4)
 for x in [-W/2,W/2]:
  for y in posts:box(x,y,.45+H/2,.24,.24,H,wood);box(x,y+.35,.45+H-.35,.14,.7,.14,wood,0,.9);box(x,y-.35,.45+H-.35,.14,.7,.14,wood,0,-.9)
  box(x,0,.45+H-.08,.24,D+.2,.24,wood);box(x,-.8,.45+.9,.12,D-2.6,.12,oak)
 # closed end room (half-timber gable end with a door) at +y
 axis();wallbox(0,D/2-1.2,.45+H/2,W,2.4,H)
 axis(0,D/2-2.4,0);kit.half_timber(W,.45,H,[-W/2,0,W/2]);axis(0,D/2,2);kit.half_timber(W,.45,H,[-W/2,-1,1,W/2])
 axis(W/2,D/2-1.2,1);door(0,0,False,0);axis(-W/2,D/2-1.2,3);win(0,0,1.9,.5,True,'lead')
 axis(0,0,0);roof(W+.4,D+1.2,.45+H+.05,1.0,.34)
 axis(0,-D/2-.6,0);gable(W+.3,.45+H+.05,(W+.4)/2*1.0,.12);axis(0,D/2+.6,2);gable(W+.3,.45+H+.05,(W+.4)/2*1.0,.12)
 axis()
 for y in [-D/2+1.2,-D/2+3.4]:
  for x in [-W/2+.45,W/2-.45]:box(x,y,.8,.45,1.6,.08,oak);box(x,y-.6,.62,.4,.08,.38,wood);box(x,y+.6,.62,.4,.08,.38,wood)
 for y in [-D/2-.2,D/2-2.6]:lamp(W/2+.25,y,2.2)
 for y in np.linspace(-D/2,D/2,3):
  for side in [-1,1]:flowers(side*(W/2+.1),y,2.9,.5)
 set_tiles(list(HOTEL_RED),['c3592b','d06735','e17c41','813721'])
PARTS={'arcane-tower':arcane_tower,'museum':museum,'toll-fort':toll_fort,'ferry-shelter':ferry_shelter}
if __name__=='__main__':
 name=sys.argv[1];R.seed(hash(name)%997);PARTS[name]();emit('Town-'+name,'Town landmark · '+name)
