"""Fernvale villager houses · 3D models of the eight villager house paintings
assets/village-town/buildings/npc-house-1..8.webp (village-town.html NPC_HOUSE_OF picks one per villager home).
Built with the building kit's parts (agrenor_parts = the create-agrenor-building skill's Hotel V5 parts, market.py gable /
ridge posts / corbels, kit.py chimney and regional styles) plus the pieces villager houses need that the kit lacks:
  hip roof        hip(): four slopes of curved shingles clipped at the hips, rolled hip caps, eave boards, corner blocks
  timber wall     tw(): stone plinth, rails, posts and long diagonal braces on plaster (the paintings' half-timber)
  gable end       gend(): plaster triangle with tie beam, king post, collar and struts
  door hood       hood(): small gable roof over a door on two brackets or two posts on stone bases
  porch / veranda deck(): wooden deck on a stone base, posts, rails, steps
  lean-to         mono(): single-slope shingle roof (the workshop of house 3)
Each house is a recipe function (house body only; yard props stay separate assets). Regional tiles come from kit.STYLES.
  python3 <repo>/tools/buildings/villager.py <name> [style]   names: villager-1 … villager-8   → Kit-villager-<n>[-style].glb
Run in the work folder prepared by the create-agrenor-building skill (paint.png glow.png relief.png ao.so).
Builder frame: Z up; the map camera sees the −y side (lower left of the picture) and the +x side (lower right)."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import agrenor_parts as ap
from agrenor_parts import *
import kit
from market import gable,ridge_post,corbel
SLATE=dict(tiles=['56606e','5f6a78','4d5765','687080','5a6472','6e6c6a'],ridge=['8f6a44','9c7448','7e5b38','5a3c24'])
copper='a0553a';board='3a2a22';deckc='a26136'
TIM=['ae6532',oak,'965027']          # warm timbers of the paintings (all take the wood-grain path)
# ---------------------------------------------------------------- frames
def side(b,f):
 """put the axis on face f of the box b=(x0,x1,y0,y1): 'S' = −y (lower left), 'E' = +x (lower right), 'N' = +y, 'W' = −x · returns the face length"""
 x0,x1,y0,y1=b
 if f=='S':axis((x0+x1)/2,y0,0);return x1-x0
 if f=='E':axis(x1,(y0+y1)/2,1);return y1-y0
 if f=='N':axis((x0+x1)/2,y1,2);return x1-x0
 axis(x0,(y0+y1)/2,3);return y1-y0
def keep():return ap.X,ap.Y,round(atan2(ap.B,ap.A)/(pi/2))
def sub(x,y):
 """axis at local (x,y) of the current frame, same orientation"""
 s=keep();wx,wy,_=pt(x,y,0);axis(wx,wy,s[2]);return s
def body(b,h,z0=0,role=True):
 # plaster cut into half-metre quads (kit.wallbox): one big quad per side spreads the eave AO over the wall (18 Dec 2026)
 x0,x1,y0,y1=b;axis();kit.wallbox((x0+x1)/2,(y0+y1)/2,z0+h/2,x1-x0,y1-y0,h,wall)
 if role:place("wall",(x0+x1)/2,(y0+y1)/2,x1-x0+.3,y1-y0+.3)
def brace(xa,za,xb,zb,y=-.07):
 box((xa+xb)/2,y,(za+zb)/2,abs(xb-xa),.16,.2,'ae6532',(zb-za)/(xb-xa))
def tw(L,z0,h,posts,braces=(),rails=(),plinth=False,corners=True):
 """half-timber facing on the wall plane y=0 (outside −y): optional stone plinth, sill rail, top plate, posts, diagonal braces"""
 zb=z0+.1
 if plinth:
  for i in range(2):
   m=round(L/.62)
   for j in range(m):box((j+.5)*L/m-L/2,-.05,.17+.32*i,L/m-.016,.24,.3,pick(rock))
  if corners:
   for k in [-1,1]:box(k*(L/2-.12),-.1,.36,.56,.34,.72,pick(rock[1:]))
  zb=.72
 box(0,-.09,zb,L+.22,.24,.2,oak);box(0,-.09,z0+h-.08,L+.22,.24,.2,oak)
 for z in rails:box(0,-.09,z,L+.1,.2,.17,'ae6532')
 for x in posts:box(x,-.08,(zb+z0+h)/2,.22,.24,z0+h-zb,pick(TIM))
 for b in braces:brace(*b)
def gend(L,z,rise,attic=None,timber=True):
 """gable triangle with its timbers on the plane y=0 (outside −y), base z"""
 gable(L,z,rise)
 if not timber:return
 box(0,-.1,z+.06,L+.2,.22,.22,'965027')
 zc=z+rise*.42;box(0,-.1,zc,L*(1-.42)-.1,.2,.2,'965027')
 box(0,-.1,z+rise*.5,.22,.2,rise*.9,'905934')
 for k in [-1,1]:brace(k*L*.36,z+.12,k*.16,zc-.05,-.1)
 if attic:win(attic[0],0,z+attic[1],attic[2] if len(attic)>2 else .5,False,'lead')
PANE='pane'   # the paintings show four-pane casements (cross bars), not the Hotel's leaded diamonds (18 Dec 2026)
def gwin(x,z,w=.62,shut=True,box_=True,trail=True):
 """window with green shutters, stone arch and a flower box (as on the paintings)"""
 win(x,0,z,w,shut,PANE)
 if box_:
  box(x,-.4,z-.75,w+.7,.36,.24,wood);flowers(x,-.45,z-.5,w+.6)
  if trail:flowers(x,-.6,z-.9,w+.3)
def sign(x,z):
 box(x,-.12,z,.82,.07,.58,oak);box(x,-.16,z,.66,.04,.44,board)
 for k in [-1,1]:box(x+k*.25,-.14,z+.38,.03,.03,.2,iron)
 box(x,-.14,z+.48,.62,.05,.05,iron)
def ivy(x,z0,z1,y=-.22):
 for j in range(int((z1-z0)/.27)):flowers(x+.13*sin(j*1.3),y,z0+j*.27,.48)
def downpipe(x,z0,z1):
 cyl(x,-.16,(z0+z1)/2,.07,z1-z0,copper,8)
 for z in np.linspace(z0+.3,z1-.3,max(2,int((z1-z0)/1.2))):box(x,-.08,z,.16,.12,.05,iron)
 box(x,-.28,z0+.1,.14,.28,.1,copper)
def back(b,faces,H,H1=None,plinth=True):
 """the sides the paintings never show (18 Dec 2026, Hotel V5 standard: every side finished, the 3D map turns):
 half-timber frame with braces on the stone plinth, one or two shuttered windows per floor, a downpipe at one corner"""
 for f in faces:
  L=side(b,f)
  posts=[-L/2,0,L/2] if L<5.2 else [-L/2,-L/6,L/6,L/2]
  br=[(-L/2+.1,.8,-L/2+min(1.1,L*.22),(H1 or H)-.1),(L/2-.1,.8,L/2-min(1.1,L*.22),(H1 or H)-.1)]
  tw(L,0,H,posts,br,[H1+.05] if H1 else [],plinth)
  xs=[-L/4,L/4] if L>=4.4 else [0]
  for x in xs:win(x,0,1.75,.55,True,PANE)
  if H1:
   for x in xs:win(x,0,H1+1.35,.5,True,PANE)
  side(b,f);downpipe(L/2-.15,.3,H-.15)
# ---------------------------------------------------------------- roofs
def groof(b,H,S,along='x',oy=.35,ox=.45,ends='EW',attic=None,posts=True):
 """gable roof over box b with eaves at height H; along = ridge direction; ends = gable faces to build"""
 x0,x1,y0,y1=b;cx,cy=(x0+x1)/2,(y0+y1)/2
 if along=='x':span,ln=y1-y0,x1-x0;axis(cx,cy,1)
 else:span,ln=x1-x0,y1-y0;axis(cx,cy,0)
 RW,RD=span+2*oy,ln+2*ox;roof(RW,RD,H-S*oy,S,.34);top=H-S*oy+S*RW/2
 if posts:
  for k in [-1,1]:ridge_post(0,k*(RD/2+.02),top+.05,.75)
 for f in ends:
  side(b,f);gend(span,H,S*span/2,attic.get(f) if attic else None)
 return top
def tube(p0,p1,r,cols,seg=.36,ring=True):
 p0,p1=np.array(p0,'f'),np.array(p1,'f');d=p1-p0;L=float(np.linalg.norm(d));d/=L
 u=np.cross(d,[0,0,1]);u/=np.linalg.norm(u);v=np.cross(u,d)
 n=max(1,round(L/seg))
 def rg(c,rad):return [tuple(c+rad*(cos(i*pi/4)*u+sin(i*pi/4)*v)) for i in range(8)]
 for i in range(n):
  a,b=p0+d*L*i/n,p0+d*L*(i+1)/n
  solid(rg(a,r*.88),rg(b,r),pick(cols[:3]))
  if ring:solid(rg(b-d*.03,r*1.02),rg(b,r*1.02),cols[3])
def hip(w,d,z,s,tile=.34,caps=True):
 """hip roof in the current frame: eave rectangle w (x) × d (y, d ≥ w) at height z, slope s on all four sides"""
 zr=z+s*w/2;e=max(0,d/2-w/2)
 solid([(-w/2,-d/2,z),(w/2,-d/2,z),(w/2,d/2,z),(-w/2,d/2,z)],[(-.02,-e,zr),(.02,-e,zr),(.02,e,zr),(-.02,e,zr)],'4a352e')
 n=ceil(w/2/tile);a=w/2/n
 m=ceil(d/tile);b=d/m;m2=ceil(w/tile);b2=w/m2
 for i in range(n):
  u=(i+.5)*a;zz=z+s*u+.148
  lim=d/2-u
  for k in [-1,1]:
   for j in range(m+1):
    v=(j+.5-i%2*.5)*b-d/2;lo,hi=max(v-b/2,-lim),min(v+b/2,lim)
    if hi-lo>.06:box(k*(w/2-u),(lo+hi)/2,zz,a+.038,hi-lo-.009,.108,pick(red),-k*(s-.135))
  lim=w/2-u
  for k in [-1,1]:
   for j in range(m2+1):
    v=(j+.5-i%2*.5)*b2-w/2;lo,hi=max(v-b2/2,-lim),min(v+b2/2,lim)
    if hi-lo>.06:box((lo+hi)/2,k*(d/2-u),zz,hi-lo-.009,a+.038,.108,pick(red),0,-k*(s-.135))
 for k in [-1,1]:
  box(k*w/2,0,z-.06,.18,d+.12,.24,dark);box(0,k*d/2,z-.06,w+.12,.18,.24,dark)
  box(k*(w/2+.04),0,z-.04,.154,d+.18,.111,'4a352e');box(0,k*(d/2+.04),z-.04,w+.18,.154,.111,'4a352e')
 if caps:
  for i in [-1,1]:
   for j in [-1,1]:
    tube((i*(w/2+.02),j*(d/2+.02),z+.2),(0,j*e,zr+.17),.16,RIDGE)
    box(i*(w/2+.02),j*(d/2+.02),z+.12,.32,.32,.3,oak);box(i*(w/2+.02),j*(d/2+.02),z+.3,.22,.22,.08,wood)
  if e>.05:tube((0,-e,zr+.17),(0,e,zr+.17),.18,RIDGE)
  for j in ([-1,1] if e>.05 else [0]):box(0,j*e,zr+.32,.36,.36,.34,oak);box(0,j*e,zr+.52,.26,.26,.1,wood)
 return zr
def hroof(b,H,S,o=.42):
 x0,x1,y0,y1=b;cx,cy=(x0+x1)/2,(y0+y1)/2
 if x1-x0<=y1-y0:axis(cx,cy,0);return hip(x1-x0+2*o,y1-y0+2*o,H-S*o,S)
 axis(cx,cy,1);return hip(y1-y0+2*o,x1-x0+2*o,H-S*o,S)
def mono(run,ln,z,s,tile=.34):
 """single slope in the current frame: high edge on local x=0, low eave at x=run (height z), length ln along y"""
 box(run/2,0,z+s*run/2,run,ln,.21,wood,-s)
 n=ceil(run/tile);a=run/n;m=ceil(ln/tile);b=ln/m
 for i in range(n):
  u=(i+.5)*a
  for j in range(m+i%2):
   v=(j+.5-i%2*.5)*b-ln/2;h=b
   if i%2 and j in (0,m):h=b/2;v-=copysign(b/4,v)
   box(run-u,v,z+s*u+.148,a+.038,h-.009,.108,pick(red),-(s-.135))
 box(run,0,z-.08,.18,ln+.1,.24,dark);box(run+.04,0,z-.04,.154,ln+.18,.111,'4a352e')
 for j in [-1,1]:box(run/2,j*(ln/2+.04),z+s*run/2,run+.14,.17,.3,oak,-s)
def dormer_on(x,y,face,zs,flower=False):
 """dormer on a roof slope facing +x (face 1), −y (0) or −x (3) at world (x,y); zs = roof surface height under its front"""
 z=zs-.25;axis(x,y,face);dormer(0,0,z,'lead')
 if flower:box(0,-1.12,z+.08,1.3,.34,.2,'905934');flowers(0,-1.16,z+.3,1.1)
 rz=z+1.32-.95*.4;roof(2.3,2.15,rz,.95,.3);ridge_post(0,-1.1,rz+.95*1.15+.05,.45)
def hood(x,depth,width,z,s=.75,posts=False,tz=None):
 """gable hood over a door at local x of the current face: ridge goes outward; on brackets or on two posts"""
 sv=sub(x,-depth/2+.05);roof(width,depth+.1,z,s,.3);ridge_post(0,-depth/2-.08,z+s*width/2+.08,.5)
 axis(*sv);sv2=sub(x,-depth);gend(width-.36,z+s*.18,s*(width-.36)/2,None)
 axis(*sv)
 for k in [-1,1]:
  if posts:
   box(x+k*(width/2-.3),-depth+.15,z/2+.3,.26,.26,z-.6,wood);box(x+k*(width/2-.3),-depth+.15,.3,.5,.5,.6,pick(rock))
   box(x+k*(width/2-.3),-depth+.15,z-.25,.36,.36,.14,oak)
   box(x+k*(width/2-.3),-depth/2,z-.12,.18,depth,.2,wood)
  else:
   box(x+k*(width/2-.3),-depth/2,z-.08,.14,depth,.16,wood)
   box(x+k*(width/2-.3),-.3,z-.45,.12,.5,.12,wood,0,-1.2)
def deck(x0,x1,dep,zt,posts,steps=None,rail=True,stone=True):
 """deck in the current face frame: from local x0..x1, from the wall (y=0) out to y=−dep, top at zt;
 posts at local x list; steps = (x, width) leaves a gap in the rail and adds steps outward"""
 if stone:
  for i in range(int((x1-x0)/.6)+1):
   xx=x0+i*(x1-x0)/max(1,int((x1-x0)/.6));box(min(xx,x1-.3)+.0,-dep+.12,zt/2-.05,.6,.3,zt-.1,pick(rock))
  for k in [x0,x1]:
   for i in range(int(dep/.6)):box(k,-.3-i*.6,zt/2-.05,.3,.6,zt-.1,pick(rock))
 for i in range(int(dep/.2)):box((x0+x1)/2,-.1-i*.2,zt-.04,x1-x0,.18,.08,pick([oak,'965027','905934']))
 place("floor",(x0+x1)/2,-dep/2,x1-x0,dep,zt)
 if steps:
  sx,sw=steps
  for i in range(3):
   hgt=zt-(i+1)*zt/3.5;yy=-dep-.2-i*.38
   if hgt>.05:
    box(sx,yy,hgt/2,sw,.38,hgt,pick(rock[1:]) if stone else pick(['905934','965027']));place("step",sx,yy,sw,.4,hgt)
 for x in posts:box(x,-dep+.15,zt+1.35,.24,.24,2.7,wood);box(x,-dep+.15,zt+.08,.36,.36,.16,oak)
 if rail:
  segs=[(x0,x1)]
  if steps:segs=[(x0,steps[0]-steps[1]/2),(steps[0]+steps[1]/2,x1)]
  for a,b in segs:
   if b-a<.3:continue
   box((a+b)/2,-dep+.15,zt+.95,b-a,.12,.12,oak);box((a+b)/2,-dep+.15,zt+.2,b-a,.1,.1,wood)
   for i in range(int((b-a)/.22)):box(a+.11+i*.22,-dep+.15,zt+.57,.07,.07,.75,wood)
  for k,xx in [(-1,x0),(1,x1)]:
   box(xx,-dep/2,zt+.95,.12,dep,.12,oak);box(xx,-dep/2,zt+.2,.1,dep,.1,wood)
   for i in range(int(dep/.22)):box(xx,-.15-i*.22,zt+.57,.07,.07,.75,wood)
def chim(x,y,top,base):kit.chimney(x,y,top,'pot',base)
# ---------------------------------------------------------------- the eight houses
def v1():
 """npc-house-1 · 1½-storey cottage: gable to the lower left, long side with door gable, dormer and ivy"""
 b=(-2.5,2.5,-3.2,3.2);H,S=3.6,1.1
 body(b,H);back(b,'NW',H)
 L=side(b,'S');tw(L,0,H,[-L/2,-.1,L/2],[(-L/2+.1,.8,-1.0,3.4),(L/2-.1,.8,1.0,3.4)],[2.25],True)
 gwin(-1.3,1.75,.62,True,False);gwin(1.25,1.75,.62,True,False)
 ivy(-2.35,.7,3.4);ivy(2.35,.8,3.4)
 for i in range(14):flowers(-2.2+i*.17,-.25,3.15-abs(i-6.5)*.03,.42)
 top=groof(b,H,S,'y',ends='SN',attic={'S':(0,1.05,.5)})
 L=side(b,'E');tw(L,0,H,[-L/2,-2.2,-.4,L/2],[(-2.1,.8,-.5,2.3)],[],True)
 gwin(-1.35,1.75,.62,True,False);ivy(-2.4,.6,3.4);ivy(-.45,.7,3.3)
 # door bay with its own gable
 GW,GY=3.0,1.6;axis(2.5,GY,1)
 box(0,.4,H/2+.15,GW,.8,H+.3,wall);tw(GW,0,H+.3,[-GW/2,GW/2],[],[],True,False)
 door(-.25,0,False,0);lamp(1.05,-.45,2.55);sign(1.05,1.45)
 axis(2.5+.05,GY,1);gend(GW,H+.3,.85*GW/2)
 axis(2.5+.4-1.0,GY,1);roof(GW+.5,2.2,H+.3-.85*.25,.85,.32);ridge_post(0,-1.12,H+.3-.85*.25+.85*(GW+.5)/2+.05,.6)
 axis(2.5,GY-GW/2-.05,1);downpipe(0,.3,H-.2)
 dormer_on(1.15,-1.2,1,H+S*.38,flower=True)
 axis();chim(1.0,2.2,top+.35,H)
def v2():
 """npc-house-2 · small square cottage, slate hip roof, gabled porch with a wooden deck"""
 set_tiles(SLATE['tiles'],SLATE['ridge'])
 b=(-2.4,2.4,-2.6,2.6);H=3.3
 body(b,H);back(b,'NW',H)
 L=side(b,'S');tw(L,0,H,[-L/2,-.9,.9,L/2],[(-L/2+.1,.8,-1.0,3.0),(L/2-.1,.8,1.0,3.0)],[],True)
 gwin(0,1.75,.62,True,True,False)
 L=side(b,'E');tw(L,0,H,[-L/2,-.25,L/2],[(-L/2+.1,.8,-.35,3.0)],[],True)
 gwin(-1.35,1.75,.62,True,True,False)
 # porch: deck, door at the back, gable hood on two posts
 axis(2.4,1.05,1);door(0,0,False,0)
 for s_ in range(3):pass
 deck(-1.4,1.4,1.5,.62,[-1.25,1.25],None,True)
 site['floors'][:]=[f for f in site['floors'] if f['role']!='step']
 for i in range(3):
  hgt=.5-i*.17;yy=-1.75-i*.36;box(0,yy,hgt/2,1.4,.36,hgt,pick(['905934','965027']));place("step",0,yy,1.4,.38,hgt)
 lamp(1.0,-.45,2.3)
 axis(2.4,1.05,1);s=sub(0,-.6);roof(3.0,2.0,H-.05,.8,.32);axis(*s)
 axis(2.4,1.05,1);s=sub(0,-1.55);gend(2.6,H+.12,.8*1.3,None);axis(*s)
 axis(2.4,1.05,1);box(0,-1.42,H-.05,2.8,.22,.22,wood)
 # the door wall shows a little window to the right of the porch
 hroof(b,H,.8)
 axis();chim(-1.3,1.5,H+.8*2.6+.6,H)
def v3():
 """npc-house-3 · cottage with a lean-to along the lower-left side: a closed store room at the back and an open
 workshop at the front (tool wall, shelves, workbench, barrel, cart wheel)"""
 b=(-2.3,2.3,-2.0,2.2);H,S=3.7,1.0
 body(b,H);back(b,'W',H)
 L=side(b,'E');tw(L,0,H,[-L/2,-1.3,.25,L/2],[],[],True)
 door(-.45,0,False,0);lamp(-1.55,-.45,2.55);sign(-1.6,1.5)
 gwin(1.3,1.8,.6,True,False)
 top=groof(b,H,S,'x',ends='EW')
 L=side(b,'N');tw(L,0,H,[-L/2,0,L/2],[(-L/2+.1,.8,-.9,H-.1),(L/2-.1,.8,.9,H-.1)],[],True)
 for x in (-L/4,L/4):win(x,0,1.75,.55,True,PANE)
 L=side(b,'S');tw(L,0,H,[-L/2,L/2],[],[],True)
 # lean-to: y from −2.0 out to −4.4 · store room x −2.3…−.1 · open bay x −.1…2.3
 Y0,Y1,XM=-4.4,-2.0,-.1;HL=2.15;s2=.42
 sb=(-2.3,XM,Y0,Y1);body(sb,HL+.05)
 L=side(sb,'S');tw(L,0,HL,[-L/2,0,L/2],[(-L/2+.1,.8,-.1,HL-.1)],[],True)
 win(.6,0,1.45,.42,False,'lead')
 L=side(sb,'W');tw(L,0,HL,[-L/2,L/2],[],[],True);win(0,0,1.45,.42,True,PANE)
 L=side(sb,'E');box(0,-.04,HL/2+.2,L,.08,HL+.4,'6a4a32')
 for i in range(int(L/.3)):box(-L/2+.15+i*.3,-.1,HL/2+.2,.26,.06,HL+.35,pick(['7a5232','6a4a32','805838']))
 axis(2.3-.12,Y0+.15,0);box(0,0,HL/2,.24,.24,HL,'965027');box(0,0,.25,.42,.42,.5,pick(rock))
 axis();box(XM+1.2,Y0+.15,HL-.1,2.6,.22,.22,'965027');box(XM+.6,Y0+.15,HL-.55,.7,.14,.18,'905934',.7)
 box(2.2,(Y0+Y1)/2,HL-.1,.2,2.4,.2,'965027')
 axis();box((XM+2.3)/2,(Y0+Y1)/2,.06,2.4,2.4,.12,rock[1]);place("floor",(XM+2.3)/2,(Y0+Y1)/2,2.4,2.4,.12)
 # inside the open bay: tools on the store-room wall, shelves, bench, barrel, crate, wheel
 axis(XM+.08,(Y0+Y1)/2,1)
 for z in [1.25,1.85]:box(0,-.18,z,1.9,.3,.06,oak)
 for i in range(4):cyl(-.6+i*.4,-.18,1.98,.08,.2,pick(['6a8ab0','c88a42','8a5a2a','5a7a4a']),8)
 for i in range(3):box(-.5+i*.35,-.18,1.36,.24,.2,.18,pick([oak,'965027']))
 for i,x in enumerate([-.75,-.45,.15,.45,.75]):
  box(x,-.1,1.0,.05,.05,1.2 if i%2 else .9,wood)
  if i==0:box(x,-.12,.4,.22,.04,.3,iron)
  elif i==2:box(x,-.12,.45,.06,.25,.06,iron)
  elif i==4:gem(x,-.12,.42,.08,steel)
 cyl(.45,-.12,1.5,.18,.04,'b08a52',12)
 axis();barrel(XM+.55,Y0+.8,.95)
 bx,by=XM+1.3,Y1-.55;box(bx,by,.82,1.3,.6,.08,oak)
 for i in [-1,1]:
  for j in [-1,1]:box(bx+i*.58,by+j*.24,.4,.08,.08,.8,'905934')
 box(bx,by,.25,1.2,.5,.05,oak);crate(bx+.2,by-.02,.88,.42);box(bx-.35,by,.9,.3,.08,.06,steel)
 crate(XM+1.4,Y0+.75,.12,.55)
 cx,cy=2.0,Y0+.95
 for i in range(16):t=i*tau/16;box(cx,cy+.52*cos(t),.6+.52*sin(t),.1,.2,.2,'965027')
 for i in range(6):t=i*pi/6;box(cx,cy,.6,.06,1.0*abs(cos(t))+.07,1.0*abs(sin(t))+.07,'905934')
 cyl(cx,cy,.6,.12,.14,iron,8)
 # lean-to roof: one slope from under the main eave down to the posts
 axis(0,Y1,3);run=Y1-Y0+.35;mono(run,4.6+.5,HL+.15-s2*.35,s2)
 axis();chim(1.25,1.15,top+.65,H)
def v4():
 """npc-house-4 · two-storey: jettied gable to the lower right, dormer on the left slope"""
 b=(-2.9,2.9,-2.5,2.5);H1,H,S,J=3.3,4.4,1.15,.35
 body(b,H);back(b,'NW',H,H1)
 axis(2.9+J/2,0,0);box(0,0,(H1+H)/2-.05,J,5.0,H-H1-.1,wall)
 L=side(b,'S');tw(L,0,H,[-L/2,-1.6,-.2,.75,2.75,L/2],[(-L/2+.1,.8,-1.7,3.2),(-.3,.8,.65,3.2)],[H1+.05],True)
 for x in np.linspace(-L/2+.45,L/2-.45,9):box(x,-.08,(H1+H)/2+.05,.16,.2,H-H1-.15,pick(TIM))
 gwin(1.75,1.75,.62,True,False)
 eb=(-2.9,2.9+J,-2.5,2.5)
 top=groof(eb,H,S,'x',ends='W')
 L=side(b,'E');tw(L,0,H1,[-L/2,-1.75,-.05,1.55,L/2],[],[],True)
 win(-.95,0,1.75,.5,False,'lead');door(.75,0,False,0);lamp(1.95,-.5,2.55);sign(1.98,1.55)
 for x in [-2.3,-.9,.75,2.3]:corbel(x,H1+.15,J,.8)
 axis(2.9+J,0,1);tw(5.0,H1+.15,H-H1-.15,[-2.5,-.05,2.5],[],[],False)
 box(0,-.1,H1+.25,5.3,.3,.26,wood)
 for x in [-1.25,1.25]:gwin(x,H1+.95+.25,.55,True,True,False)
 axis(2.9+J,0,1);gend(5.0,H,S*2.5,None)
 dormer_on(1.2,-1.2,0,H+S*.33)
 axis();chim(-2.0,-1.05,top+.9,H)
def v5():
 """npc-house-5 · tall narrow two-storey house, gabled porch on posts over the door"""
 b=(-2.4,2.4,-2.0,2.0);H1,H,S=3.3,6.2,1.25
 body(b,H);back(b,'NW',H,H1)
 L=side(b,'S');tw(L,0,H,[-L/2,-1.3,-.3,L/2],[(-2.2,.8,-1.4,3.2),(-1.2,.8,-.4,3.2),(-2.2,H1+.15,-1.4,H-.15),(-1.2,H1+.15,-.4,H-.15)],[H1+.05,1.9,H1+1.6],True)
 gwin(1.1,1.8,.6,True,False);gwin(1.1,H1+1.4,.6,True,False)
 L=side(b,'E');tw(L,0,H,[-L/2,-.6,L/2],[(-1.9,H1+.15,-.7,H-.15)],[H1+.05],True)
 gwin(-1.2,H1+1.4,.6,True,False)
 door(.75,0,False,0);lamp(1.75,-.75,2.6)
 axis(2.4,0,1);hood(.75,1.35,2.5,3.45,.95,True)
 top=groof(b,H,S,'x',ends='EW',attic={'E':(0,1.0,.45)})
 dormer_on(.2,-.8,0,H+S*.23)
 axis();chim(.9,1.0,top+.8,H)
def v6():
 """npc-house-6 · L-shaped cottage: gable to the lower left, cross wing with the door to the lower right"""
 b=(-2.3,2.3,-3.8,3.4);w=(2.3,5.2,-.4,3.4);H,S=3.4,1.05
 body(b,H);body(w,H);back(b,'NW',H);back(w,'N',H)
 L=side(b,'S');tw(L,0,H,[-L/2,-.2,L/2],[(-2.1,.8,-.3,3.3),(2.1,.8,.1,3.3)],[],True)
 gwin(-1.15,1.75,.6,True,False);gwin(1.15,1.75,.6,True,False)
 L=side((2.3,2.3,-3.8,-.4),'E');axis(2.3,-2.1,1);tw(3.4,0,H,[-1.7,-.05,1.7],[(-1.6,.8,-.2,3.3)],[],True)
 gwin(-.95,1.75,.5,True,True,True);gwin(.85,1.75,.5,True,True,True)
 axis(2.3,-.45,1);downpipe(0,.3,H-.2)
 L=side(w,'S');tw(L,0,H,[-L/2,L/2],[],[],True)
 L=side(w,'E');tw(L,0,H,[-L/2,-.25,L/2],[(L/2-.1,.8,1.45,3.3)],[],True)
 door(-.75,0,False,0);lamp(-1.7,-.5,2.4);lamp(.2,-.5,2.4);gwin(1.25,1.75,.6,True,False)
 top=groof(b,H,S,'y',ends='SN',attic={'S':(0,1.05,.45)})
 groof((1.2,5.2,-.4,3.4),H,S,'x',ends='E',attic={'E':(0,1.05,.45)},ox=.45)
 dormer_on(1.1,-2.0,1,H+S*.23)
 axis();chim(1.05,-.1,top+.6,H)
def v7():
 """npc-house-7 · wide single-storey house, low slate hip roof over a veranda along the whole lower-right side"""
 set_tiles(SLATE['tiles'],SLATE['ridge'])
 R0=(-2.6,2.9,-3.6,3.6);VX=1.25;H=3.3
 b=(-2.6,VX,-3.6,3.6);body(b,H);back(b,'NW',H)
 L=side(R0,'S');tw(L,0,H,[-L/2,-.25,L/2],[(-2.65,.8,-1.35,3.2),(.15,.8,1.35,3.2)],[],True)
 gwin(-1.4,1.75,.58,True,False);gwin(1.3,1.75,.58,True,False)
 # veranda: the house wall with the door and windows, deck, posts with knee braces, rails, stone steps
 L=side(b,'E');tw(L,0,H,[-L/2,-1.5,.95,L/2],[],[],True,False)
 door(-.25,0,False,0);site['floors'][:]=[f for f in site['floors'] if f['role']!='step']
 lamp(-1.15,-.45,2.4);lamp(.65,-.45,2.4);gwin(2.25,1.75,.55,True,False);gwin(-2.6,1.75,.55,True,False)
 dep=2.9-VX+.1
 deck(-3.6,3.6,dep,.62,[-3.5,-1.5,-1.05,.55,1.0,3.5],(-.25,1.8),True,True)
 axis(2.9+.05,0,1);box(0,-.04,H-.12,7.3,.26,.26,'965027')
 for x in [-3.5,-1.5,1.0,3.5]:
  for k in [-1,1]:
   if -3.6<x+k*.55<3.6:brace(x,H-.85,x+k*.55,H-.22,-.04)
 hroof(R0,H,.7)
 axis();chim(-.5,0,H+.7*3.1+.9,H)
def v8():
 """npc-house-8 · two-storey house, hip roof with two dormers and two chimneys, gabled door hood"""
 b=(-2.6,2.6,-3.2,3.2);H1,H=3.3,6.0;S=.85
 body(b,H);back(b,'NW',H,H1)
 L=side(b,'S');tw(L,0,H,[-L/2,-.35,1.65,L/2],[(-2.5,H1+.15,-.7,H-.15),(2.5,H1+.15,1.3,H-.15)],[H1+.05],True)
 axis(-2.6+.9,-3.2,0);box(0,-.06,1.25,1.15,.1,2.5,dark)
 for i in range(5):box(-.4+i*.2,-.12,1.25,.18,.07,2.35,pick([oak,'965027','ae6532']))
 for z in [.6,1.3,1.95]:box(0,-.17,z,1.05,.04,.08,iron)
 axis(0,-3.2,0);win(.35,0,1.8,.45,False,'lead');gwin(-1.6,H1+1.35,.5,True,False);gwin(.9,H1+1.35,.5,True,False)
 L=side(b,'E');tw(L,0,H,[-L/2,-.3,1.95,L/2],[(-3.1,H1+.15,-1.5,H-.15)],[H1+.05],True)
 gwin(-1.75,1.75,.6,True,False)
 door(.85,0,False,0);lamp(1.85,-.5,2.6)
 gwin(-2.25,H1+1.35,.5,True,False);gwin(-.6,H1+1.35,.5,True,False);gwin(2.45,H1+1.35,.5,True,False)
 axis(2.6,0,1);hood(.85,.9,2.4,3.5,.85,False)
 for f,x in [('E',-L/2+.15),('S',L/2-.15)]:
  side(b,f);downpipe(x if f=='E' else 2.45,.3,H-.15)
 zr=hroof(b,H,S)
 for y in [-1.3,1.4]:dormer_on(1.4,y,1,H+S*.23)
 axis();chim(-1.25,-2.0,zr+.9,H);chim(-1.1,2.3,zr+.6,H)
HOUSES={'villager-%d'%(i+1):f for i,f in enumerate([v1,v2,v3,v4,v5,v6,v7,v8])}
if __name__=='__main__':
 name=sys.argv[1];sty=sys.argv[2] if len(sys.argv)>2 else 'fernvale'
 R.seed(int(name.split('-')[1])*13+len(sty));kit.style(sty)
 HOUSES[name]()
 emit('Kit-'+name+('' if sty=='fernvale' else '-'+sty),'Villager house · '+name+' · '+sty)
