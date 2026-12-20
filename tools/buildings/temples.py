"""Agrenor temples (วิหารธาตุ) · one builder, a recipe per town, at the Hotel V5 standard (create-agrenor-building skill parts,
shared painted atlas, AO bake). 19-20 Dec 2026, user: "ปรับปรุง 3d วิหาร ให้ดี เทียบเท่า 2d original ... วิหารควรมีหลายๆแบบ
สำหรับแต่ละเมืองที่มี ไม่ให้ซ้ำกัน ทั้งตัวอาคาร เขตที่ดิน ของตกแต่งในพื้นที่ดิน".

Run in a work folder prepared by the skill (paint.png glow.png relief.png ao.so):
  AGRENOR_ATLAS=agrenor-atlas-v1 python3 <repo>/tools/buildings/temples.py <recipe>        → Temple-<recipe>.glb + .site.json
  AGRENOR_ATLAS=agrenor-atlas-v1 python3 <repo>/tools/buildings/temples.py prop <name>     → temple-<name>.glb (yard decoration)
Recipes (each town's temple differs in plan, size, palette, roof, towers, entrance, signature piece and yard):
  fernvale   the 2D original assets/village-town/temple.webp: white marble cross plan, red ribbed dome with gold ribs and lantern,
             four domed bell towers, six-column portico with the gold sun pediment, golden doors, grand stair with two angel statues
  lakenhold  the capital's golden-dome temple (gazetteer: "ลานวิหาร (โดมทอง)", blue + gold accents): a long basilica, twin front
             towers with gold onion caps, a tall drum and gold dome over the crossing, transept arms, round apse, blue-slate roofs,
             blue banners, side arcade, wide stair with robed statues holding lamps
  northgate  the snowbound pass temple of grey granite (pilgrims on the way to the elemental temple stop here): steep slate
             gables for snow, buttresses, one massive front bell tower with a slate spire, rose window, iron-strapped door under a
             deep round arch, braziers by the door, low stair, polygonal apse
Builder frame: Z up, ground x,y; the main door faces -y; the map camera sees -y (lower left) and +x (lower right). All four
sides are finished (the 3D town camera turns four ways). Body only: the yard props are separate assets (PROPS), placed by the
town's plan from the catalog entry's `yard` list (js/asset-catalog-3d.js)."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from agrenor_parts import *
import agrenor_parts as ap
import landmarks as lm
from landmarks import P,ringwall,lathe,sphere,ring_panel,pinnacle,urn,figure,sbox,disc_y,gem as _gem,elathe
from fx_markers import fx
# ---------------------------------------------------------------- palettes (one per town; colours route to atlas cells via TYP)
PAL={
 'fernvale':dict(m1='f2f0eb',m2='e3dfd6',m3='cfc7b8',joint='aca292',gold='e2bc5a',gold2='b88a30',lead='6a4a1c',
   tiles=['8e3a32','9a4238','86342c','a0463a'],ridge=['9a4238','8e3a32','86342c','6a2a22'],dome='a84a3a',dome2='7e3226',
   glass=['ffbc39','ffdf68'],chips=['3a6ab0','b03a3a','3a8a5a'],banner='a8322a',bell='d8a840',inner='b8a684',door='d8a840',wtyp=3),
 'lakenhold':dict(m1='efece4',m2='e0ddd3',m3='d0ccc0',joint='aaa597',gold='e6c25a',gold2='c4983a',lead='4a4a5a',
   tiles=['4a6a8e','557aa0','3f5f82','5f84a8'],ridge=['5f84a8','4a6a8e','3f5f82','2f4766'],dome='e0b44a',dome2='c4983a',
   glass=['ffcf58','ffe7a0'],chips=['2f5fb0','3a7ac0','b03a3a'],banner='2f4f86',bell='d8a840',inner='a9a69c',door='c8a040',wtyp=3),
 'northgate':dict(m1='b4b8bc',m2='a2a7ac',m3='8f959b',joint='60666c',gold='c9a04a',gold2='a07a32',lead='3a3530',
   tiles=['5a626c','66707a','525a63','6e7882'],ridge=['6e7882','5a626c','525a63','3c434a'],dome='6a737d',dome2='4b525c',
   glass=['ffb43a','ffd468'],chips=['b04a2a','3a5aa0','c08a2a'],banner='2f4f86',bell='b88a3a',inner='7a756c',door='4a3022',wtyp=2),
}
S={}
def use(pal):
 S.clear();S.update(PAL[pal])
 for k in ('m1','m2','m3'):ap.TYP[S[k]]=S['wtyp']
 ap.TYP[S['joint']]=2;ap.TYP[S['inner']]=S['wtyp'];ap.TYP[S['dome']]=1
 set_tiles(S['tiles'],S['ridge'])
def gem(x,y,z,r,c=None):_gem(x,y,z,r,c or S['gold'])
# ---------------------------------------------------------------- wall dressing on the plane y=0 of the current frame (outside −y)
def joints(L,z0,z1,course=.62,block=1.3,holes=()):
 """ashlar coursing: thin joint lines over a wall face, staggered head joints, kept out of holes [(x0,x1,z0,z1)]"""
 j=S['joint'];z=z0+course;row=0
 inh=lambda x0,x1,za,zb:any(x0<h[1] and x1>h[0] and za<h[3] and zb>h[2] for h in holes)
 while z<z1-.1:
  segs=[];x=-L/2
  cuts=sorted([h for h in holes if h[2]<z<h[3]],key=lambda h:h[0])
  for h in cuts:
   if h[0]>x:segs.append((x,h[0]))
   x=max(x,h[1])
  if x<L/2:segs.append((x,L/2))
  for a,b in segs:
   if b-a>.1:box((a+b)/2,-.012,z,b-a,.024,.035,j)
  off=(row%2)*block/2;x=-L/2+off+block
  while x<L/2-.1:
   if not inh(x-.02,x+.02,z-course,z):box(x,-.012,z-course/2,.035,.024,course,j)
   x+=block
  z+=course;row+=1
def apts(x,z,w,h,g=0,n=12):
 r=w/2+g;return [(x-r,z-g*.5),(x+r,z-g*.5)]+[(x+r*cos(t*pi/n),z+h-w/2+r*sin(t*pi/n)) for t in range(n+1)]
def lancet(x,z,w,h,g=0,n=8):
 """pointed (gothic) arch outline"""
 r=w+2*g;cx0,cx1=x-w/2-g,x+w/2+g;zs=z+h-w*.85
 L=[(cx1-r*cos(t*pi/3/n),zs+r*sin(t*pi/3/n)) for t in range(n+1)];Rr=[(cx0+r*cos(t*pi/3/n),zs+r*sin(t*pi/3/n)) for t in range(n+1)]
 return [(cx0,z-g*.5),(cx1,z-g*.5)]+L+Rr[::-1][1:]
def window(x,z,w=1.2,h=4.0,shape='round',deep=True):
 """stained-glass window: moulded surround, gold bead, glass with coloured chips and leading, sill and keystone"""
 o=apts if shape=='round' else lancet
 for d,c,g in [(.06,S['m2'],.24),(.1,S['gold2'],.09),(.15,S['glass'][0],0)]:
  pp=o(x,z,w,h,g);solid([(u,-d+.05,v) for u,v in pp],[(u,-d,v) for u,v in pp],c)
 if deep:pp=o(x,z,w,h,.36);solid([(u,-.01,v) for u,v in pp],[(u,-.05,v) for u,v in pp],S['m3'])
 top=z+h-w/2
 for k in [-1,0,1]:box(x+k*w*.25,-.17,z+(h-w*.5)/2,.04,.03,h-w*.55,S['lead'])
 for j in range(1,int(h/.8)+1):
  zz=z+j*(h-w*.5)/(int(h/.8)+1);box(x,-.17,zz,w,.03,.04,S['lead'])
 for k in [-1,1]:                                                     # diamond quarries
  for j in range(-int(h/.3),int(h/.3)+1):
   ok=[u for u in np.linspace(-w/2+.04,w/2-.04,25) if z+.05<=z+(h-w*.5)/2+j*.3+k*u*1.3<=z+h-w*.5]
   if len(ok)>2:u=(ok[0]+ok[-1])/2;box(x+u,-.165,z+(h-w*.5)/2+j*.3+k*u*1.3,ok[-1]-ok[0],.02,.022,S['lead'],k*1.3)
 cyl(x,-.17,top+.05,w*.18,.03,S['lead'],10) if False else None
 for i in range(int(w*h*1.6)):gem(x+rr(-w*.38,w*.38),-.18,z+rr(.25,h-w*.45),.06,pick(S['chips']))
 gem(x,-.24,z+h+.18,.16);box(x,-.14,z-.14,w+.66,.32,.18,S['m2']);box(x,-.12,z-.3,w+.4,.24,.18,S['m3'])
def relief(x,z,w=.9,h=1.1):
 """carved panel between bays: sunk field, frame, gold rosette and four leaves"""
 box(x,-.04,z,w+.14,.08,h+.14,S['m2']);box(x,-.07,z,w,.04,h,S['m3'])
 disc_y(x,-.11,z,.2,S['gold'],.05,14);disc_y(x,-.14,z,.1,S['gold2'],.04,10)
 for a in range(4):
  t=a*pi/2+pi/4;box(x+.3*cos(t)*w/.9,-.1,z+.36*sin(t)*h/1.1,.16,.04,.1,S['m2'],0,0)
def pilaster(x,z,h,w=.6,cap=True):
 box(x,-.15,z+h/2,w,.3,h,S['m2']);box(x,-.2,z+.2,w+.18,.4,.4,S['m3'])
 if cap:
  box(x,-.22,z+h-.22,w+.24,.44,.34,S['gold']);box(x,-.24,z+h-.02,w+.34,.48,.1,S['m1'])
  for k in [-1,1]:gem(x+k*w*.32,-.42,z+h-.25,.09)
 for k in [-.15,.15]:box(x+k*w,-.31,z+h/2,.05,.03,h-.9,S['m3'])
def cornice(L,z,balu=True,urns=0):
 box(0,-.2,z+.05,L+.5,.5,.3,S['m2']);box(0,-.3,z-.2,L+.3,.25,.12,S['gold']);box(0,-.25,z+.3,L+.7,.6,.2,S['m1'])
 for q in range(int(L/.6)):box(-L/2+.3+q*.6,-.42,z-.05,.14,.1,.16,S['m3'])          # dentils
 if balu:
  box(0,-.08,z+1.15,L,.3,.14,S['m1'])
  for q in range(int(L/.32)):lathe([(.08,z+.4),(.13,z+.6),(.07,z+.85),(.1,z+1.08)],S['m2'],-L/2+.16+q*.32,-.08,8)
def stone_roof(w,d,z,s,tile=.36):
 """tiled gable roof (tiles along ±x slopes, ridge along y) with stone coping and a gold ridge crest; no timber"""
 for k in [-1,1]:
  n=ceil(w/2/tile);m=ceil(d/tile);a=w/2/n;b=d/m
  box(k*w/4,0,z+s*w/4-.05,w/2,d,.14,S['m3'],-k*s)
  for i in range(n):
   u=(i+.5)*a
   for j in range(m+i%2):
    v=(j+.5-i%2*.5)*b-d/2;h=b
    if i%2 and j in (0,m):h=b/2;v-=copysign(b/4,v)
    box(k*(w/2-u),v,z+s*u+.1,a+.038,h-.009,.108,pick(red),-k*(s-.135))
  box(k*w/2,0,z-.05,.3,d+.3,.2,S['m2'])
 for j in [-1,1]:
  solid(*[[(-w/2-.15,yy,z-.1),(w/2+.15,yy,z-.1),(0,yy,z+s*w/2+.25)] for yy in [j*(d/2+.15),j*(d/2-.1)]][::(1 if j>0 else -1)],S['m2'])
 box(0,0,z+s*w/2+.2,.3,d+.3,.24,S['gold2'])
 for yy in np.linspace(-d/2,d/2,max(2,int(d/1.4))):gem(0,yy,z+s*w/2+.36,.09)
def gable_end(L,z,rise,orn=True):
 """triangular stone pediment on the wall plane y=0 with gold raking mouldings and a sun"""
 solid(*[[(-L/2,yy,z),(L/2,yy,z),(0,yy,z+rise)] for yy in [.1,-.05]],S['m1'])
 sl=rise/(L/2)
 for k in [-1,1]:box(k*L/4,-.12,z+rise/2+.08,L/2+.3,.3,.26,S['m2'],-k*sl);box(k*L/4,-.25,z+rise/2-.06,L/2+.2,.08,.08,S['gold'],-k*sl)
 if orn:sunburst(0,-.16,z+rise*.42,rise*.22)
def sunburst(x,y,z,s=1.0):
 disc_y(x,y,z,.55*s,S['gold'],.1,24);disc_y(x,y-.06,z,.35*s,S['gold2'],.06,20);disc_y(x,y-.1,z,.18*s,S['gold'],.06,16)
 for i in range(16):a=i*tau/16;L=(.95 if i%2 else .75)*s;gem(x+L*cos(a),y-.04,z+L*sin(a),(.14 if i%2 else .1)*s)
def banner(x,z,w=.9,h=2.4,c=None):
 c=c or S['banner']
 box(x,-.2,z,w,.05,h,c);box(x,-.23,z+h/2+.05,w+.18,.08,.08,S['gold'])
 for k in [-1,1]:box(x+k*w/4,-.2,z-h/2-.15,w/2,.05,.3,c)
 for k in [-1,1]:box(x+k*(w/2-.06),-.23,z,.04,.02,h-.1,S['gold'])
 sunburst(x,-.26,z+.25,.38)
def column(x,y,z,h,r=.42):
 box(x,y,z+.25,r*2.7,r*2.7,.5,S['m2']);box(x,y,z+.55,r*2.5,r*2.5,.1,S['m3']);cyl(x,y,z+.7,r*1.18,.2,S['m1'],16)
 cyl(x,y,z+.75+(h-1.3)/2,r,h-1.4,S['m1'],20,.9)
 for i in range(14):a=i*tau/14;box(x+r*.96*cos(a),y+r*.96*sin(a),z+.8+(h-1.4)/2,.04,.04,h-1.6,S['m3'])
 cyl(x,y,z+h-.4,r*1.25,.32,S['gold'],16,1.3);box(x,y,z+h-.1,r*2.7,r*2.7,.2,S['gold'])
 for i in range(8):a=i*tau/8;gem(x+r*1.3*cos(a),y+r*1.3*sin(a),z+h-.38,.12)
def podium(W,D,PH):
 sbox(0,0,PH/2,W,D,PH,S['m2']);box(0,0,PH-.05,W+.2,D+.2,.14,S['m1']);box(0,0,.1,W+.3,D+.3,.2,S['m3'])
 for fr,L in [((0,-D/2,0),W),((W/2,0,1),D),((0,D/2,2),W),((-W/2,0,3),D)]:
  axis(*fr)
  for i in range(int(L/1.8)):
   x=-L/2+.9+i*1.8;box(x,-.03,PH*.52,1.2,.06,PH*.5,S['m3']);gem(x,-.08,PH*.52,.12)
  axis()
def bell_stage(tx,ty,bs,top,w,openings=1,shape='round'):
 """four faces of a bell stage: open arches showing the bells inside, paired colonnettes, gold bands"""
 for fr in [(tx,ty-w/2,0),(tx+w/2,ty,1),(tx,ty+w/2,2),(tx-w/2,ty,3)]:
  axis(*fr)
  box(0,-.12,bs-.15,w+.3,.3,.3,S['gold']);box(0,-.12,top-.1,w+.5,.4,.35,S['m2']);box(0,-.2,top+.08,w+.6,.4,.12,S['gold'])
  ow=(w-.9)/openings
  for k in range(openings):
   ox=-w/2+.45+ow*(k+.5);aw=ow*.62;hh=top-bs-.75
   o=apts if shape=='round' else lancet
   face(S['inner'],*[(u,-.03,v) for u,v in o(ox,bs+.25,aw,hh)])
   pp=o(ox,bs+.25,aw,hh,.14);solid([(u,-.02,v) for u,v in pp],[(u,-.14,v) for u,v in pp][::1],S['m2']) if False else None
   for q in range(9):a=q*pi/8;box(ox+(aw/2+.12)*cos(a),-.12,bs+.25+hh-aw/2+(aw/2+.12)*sin(a),.2,.16,.2,S['m2'])
   for s_ in [-1,1]:cyl(ox+s_*(aw/2+.1),-.18,bs+.25+(hh-aw/2)/2,.11,hh-aw/2,S['m1'],10);cyl(ox+s_*(aw/2+.1),-.18,bs+.25+hh-aw/2,.15,.12,S['gold'],10)
   # the bell hangs inside the opening, a little behind the wall plane, with its yoke
   bz=bs+.25+hh*.55;lathe([(0,bz-.55),(.34*aw/1.1,bz-.55),(.36*aw/1.1,bz-.46),(.26*aw/1.1,bz-.2),(.2*aw/1.1,bz+.05),(.12*aw/1.1,bz+.12),(0,bz+.14)],S['bell'],ox,.12,14)
   box(ox,.12,bz+.2,aw*.8,.12,.1,S['door'] if S['door']!=S['bell'] else S['lead'])
   box(ox,-.12,bs+.15,aw+.2,.22,.14,S['m2'])
   for q in range(int(aw/.2)):cyl(ox-aw/2+.1+q*.2,-.14,bs+.38,.045,.36,S['m2'],6)
  axis()
def tower(tx,ty,base,top,w,cap='dome',dome_r=None,lower=True,openings=1,shape='round'):
 """square tower: jointed shaft with corner pilasters, windows and a banner on the lower stage, bell stage, cap"""
 sbox(tx,ty,(base+top)/2,w,w,top-base,S['m1'])
 bs=top-3.1
 for fr in [(tx,ty-w/2,0),(tx+w/2,ty,1),(tx,ty+w/2,2),(tx-w/2,ty,3)]:
  axis(*fr)
  holes=[]
  if lower and bs-base>5:
   wz=base+1.6;wh=min(2.6,bs-base-3.0);holes=[(-.6,.6,wz-.3,wz+wh+.4)]
   window(0,wz,.8,wh,shape);
   if bs-base>7.5:banner(0,bs-1.6,.9,1.8) if fr[2] in (0,1) else relief(0,bs-1.5,.7,1.0)
  joints(w,base,bs-.3,.6,1.2,holes)
  box(0,-.1,bs-.55,w+.2,.24,.2,S['m2'])
  axis()
 for i in [-1,1]:
  for j in [-1,1]:box(tx+i*w/2,ty+j*w/2,(base+top)/2,.48,.48,top-base,S['m2'])
 bell_stage(tx,ty,bs,top,w,openings,shape)
 for i in [-1,1]:
  for j in [-1,1]:pinnacle(tx+i*w/2,ty+j*w/2,top+.3,1.1,S['gold'])
 box(tx,ty,top+.32,w*.86,w*.86,.45,S['m2'])
 dr=dome_r or w*.44
 if cap in ('dome','gold','onion'):
  cyl(tx,ty,top+.75,dr*1.02,.5,S['m1'],24)
  for i in range(8):a=i*tau/8;cyl(*P(dr*1.03,a,0,tx,ty)[:2],top+.75,.07,.5,S['gold'],6)
  if cap=='onion':
   prof=[(dr,top+1.0),(dr*1.12,top+1.0+dr*.35),(dr*1.05,top+1.0+dr*.7),(dr*.7,top+1.0+dr*1.05),(dr*.3,top+1.0+dr*1.35),(dr*.12,top+1.0+dr*1.6),(0,top+1.0+dr*1.75)]
  else:
   prof=[(dr,top+1.0)]+[(dr*cos(t*pi/16),top+1.0+dr*1.05*sin(t*pi/16)) for t in range(1,8)]+[(0,top+1.0+dr*1.05)]
  lathe(prof,S['dome'],tx,ty,24)
  for i in range(8):                                                                                       # gold ribs
   a=i*tau/8
   for (r0,z0),(r1,z1) in zip(prof,prof[1:]):
    for f in (0,.5):r_=r0+(r1-r0)*f;z_=z0+(z1-z0)*f;box(*P(r_+.03,a,0,tx,ty)[:2],z_,.11,.11,(z1-z0)/2+.06,S['gold2'] if cap=='gold' else S['gold'])
  cyl(tx,ty,top+1.0,dr+.06,.08,S['gold'],24);ht=prof[-1][1]
  pinnacle(tx,ty,ht-.05,1.5,S['gold'])
 elif cap=='spire':
  ht=top+.55;sh=w*2.1
  lathe([(w*.5,ht),(w*.44,ht+.4),(0,ht+sh)],S['dome'],tx,ty,8)
  for i in range(4):                                                                  # lucarnes at the foot of the spire
   a=i*tau/4;x,y,_=P(w*.38,a,0,tx,ty)
   axis(x,y,i+1 if i<3 else 0)
   axis()
  for i in range(8):a=i*tau/8+tau/16;box(*P(w*.43,a,0,tx,ty)[:2],ht+.2,.18,.18,.4,S['m2'])
  sphere(tx,ty,ht+sh+.05,.16,S['gold'],10);cyl(tx,ty,ht+sh+.7,.05,1.2,S['gold'],6)
  for i in range(10):a=i*tau/10;gem(tx+.32*cos(a),ty,ht+sh+1.1+.32*sin(a),.06)
 return
def stair(x0,y_top,W,PH,n,sd=.5,balu=True):
 """front stair from the podium (y_top) down toward −y, side walls with coping and balusters; returns its foot y"""
 for i in range(n):
  hh=PH-(i+1)*PH/(n+1);yy=y_top-.25-i*sd
  box(x0,yy,hh/2,W,sd,hh,S['m1'] if i%2 else S['m2']);box(x0,yy-sd/2,hh-.03,W,.05,.05,S['m3'])
  place("step",x0,yy,W,sd,hh)
 L=n*sd+.4
 if balu:
  for k in [-1,1]:
   x=x0+k*(W/2+.3)
   box(x,y_top-L/2,PH/2+.3,.6,L,PH+.6,S['m2'])
   box(x,y_top-L/2,PH+.7,.4,L,.16,S['m1'],0,PH/L)
   for q in range(int(L/.4)):yy=y_top-.2-q*.4;hz=PH-(q*.4/L)*PH;cyl(x,yy,hz+.45,.07,.6,S['m2'],6,.7)
 return y_top-L
def cypress(x,y,s=1.0,planter=True):
 if planter:box(x,y,.4,1.0,1.0,.8,S['m2']);cyl(x,y,.82,.52,.06,S['gold'],12);z=.85
 else:z=0
 lathe([(.45*s,z),(.52*s,z+.6*s),(.44*s,z+1.4*s),(.3*s,z+2.2*s),(.14*s,z+2.8*s),(0,z+3.1*s)],pick(['3f6a2e','365f28','47753a']),x,y,10)
 for i in range(14):
  a=rr(0,tau);t=rr(.1,.85);rad=(.5*(1-t)+.08)*s
  sphere(x+rad*cos(a),y+rad*sin(a),z+t*3.0*s,rr(.12,.2)*s,pick(['3f6a2e','2f5a22','4a7a36']),6,1.4)
def statue_on_pedestal(x,y,s=1.45,wings=True,staff=True,lampz=None):
 box(x,y,.8,1.8,1.8,1.6,S['m2']);box(x,y,1.65,2.0,2.0,.14,S['m1']);box(x,y,.12,2.0,2.0,.24,S['m3'])
 axis(x,y-.91,0);relief(0,.85,1.0,.8);axis()
 figure(x,y,1.72,s,S['m1'],wings=wings,staff=staff)
 if lampz:lamp(x-.62*s,y-.3,1.72+lampz*s)
# ================================================================ main dome (drum, columns, glass, lucarnes, ribbed dome, lantern)
def main_dome(DX,DY,dz,DR,cap='ribbed',drum=4.0,lucarnes=8):
 cyl(DX,DY,dz+.3,DR+.7,.6,S['m2'],48)
 ringwall(0,DR,dz+.6,dz+drum,S['m1'],DX,DY,n=72,inner=False)
 n=12
 for i in range(n):
  a=i*tau/n+tau/24
  for d in [-.25,.25]:
   xx,yy,_=P(DR+.14,a+d/DR,0,DX,DY);cyl(xx,yy,dz+.6+(drum-.6)/2,.15,drum-.7,S['m2'],10);cyl(xx,yy,dz+drum-.12,.21,.18,S['gold'],10)
 for i in range(n):
  a=i*tau/n
  ring_panel(DR,a,dz+1.0,1.06,drum-1.5,S['gold2'],True,DX,DY,.015);ring_panel(DR,a,dz+1.08,.86,drum-1.66,S['glass'][0],True,DX,DY,.03)
  for j in range(3):ring_panel(DR,a+(j-1)*.07,dz+1.15,.04,drum-2.1,S['lead'],False,DX,DY,.04)
  for j in range(5):x,y,_=P(DR+.05,a+rr(-.08,.08),0,DX,DY);gem(x,y,dz+rr(1.3,drum-1),.06,pick(S['chips']))
 ringwall(DR-.2,DR+.5,dz+drum,dz+drum+.35,S['m2'],DX,DY,n=72);ringwall(DR+.45,DR+.52,dz+drum-.05,dz+drum+.1,S['gold'],DX,DY,n=72,inner=False)
 for q in range(int(tau*(DR+.5)/.6)):a=q*.6/(DR+.5);x,y,_=P(DR+.5,a,0,DX,DY);box(x,y,dz+drum-.16,.14,.14,.14,S['m3'])
 bz=dz+drum+.35
 for i in range(n):
  a=i*tau/n;x,y,_=P(DR+.25,a,0,DX,DY);pinnacle(x,y,bz,.9,S['gold'])
 # lucarnes: small gold-edged gables round the foot of the dome, as the painting has
 for i in range(lucarnes):
  a=i*tau/lucarnes+tau/lucarnes/2;x,y,_=P(DR*.93,a,0,DX,DY)
  ca,sa=cos(a),sin(a)
  def L(u,v,h):return (x+ca*v-sa*u,y+sa*v+ca*u,h)
  w=.9;hh=.75
  for side,c in [(.12,S['m1']),(.2,S['gold'])]:
   pts=[L(-w/2-(side-.12)*2,side,bz),L(w/2+(side-.12)*2,side,bz),L(0,side,bz+hh+.45+(side-.12)*2)]
   face(c,*pts)
  face(S['glass'][1],L(-.2,.22,bz+.1),L(.2,.22,bz+.1),L(.2,.22,bz+.5),L(-.2,.22,bz+.5))
  gem(*L(0,.25,bz+hh+.55),.1)
 if cap=='onion-gold':
  prof=[(DR,bz)]+[(DR*(1+.08*sin(t*pi/6)),bz+DR*.45*t/6) for t in range(1,7)]+[(DR*cos(t*pi/2/8)*1.08,bz+DR*.45+DR*.85*sin(t*pi/2/8)) for t in range(1,8)]+[(.8,bz+DR*1.32)]
 else:
  prof=[(DR,bz)]+[(DR*cos(t*pi/2/10),bz+DR*1.05*sin(t*pi/2/10)) for t in range(1,10)]+[(.9,bz+DR*1.04)]
 lathe(prof,S['dome'],DX,DY,48)
 # gold ribs: raised half-round ribs following the dome curve, with small gold leaves between
 nr=8 if cap=='ribbed' else 16
 for i in range(nr):
  a=i*tau/nr
  for (r0,z0),(r1,z1) in zip(prof,prof[1:]):
   x0,y0,_=P(r0+.06,a,0,DX,DY);x1,y1,_=P(r1+.06,a,0,DX,DY)
   capsule_((x0,y0,z0),(x1,y1,z1),.13 if cap=='ribbed' else .08,S['gold'])
 if cap=='ribbed':
  for i in range(8):
   a=i*tau/8+tau/16;x,y,_=P(DR*.96,a,0,DX,DY);gem(x,y,bz+.5,.28);gem(x,y,bz+.95,.14)
   for t in (.35,.6):r_=DR*cos(t*pi/2)*1.0;x,y,_=P(r_+.04,a,0,DX,DY);gem(x,y,bz+DR*1.05*sin(t*pi/2),.12,S['dome2'])
 lz=prof[-1][1]
 cyl(DX,DY,lz+.1,1.15,.22,S['gold'],24);cyl(DX,DY,lz+.95,.78,1.5,S['m1'],16)
 for i in range(8):a=i*tau/8;cyl(*P(.8,a,0,DX,DY)[:2],lz+.95,.09,1.5,S['gold'],6);ring_panel(.78,a+tau/16,lz+.45,.3,1.0,S['glass'][1],True,DX,DY,.02)
 lathe([(1.0,lz+1.7),(.75,lz+2.1),(.38,lz+2.45),(0,lz+2.6)],S['gold'],DX,DY,20)
 cyl(DX,DY,lz+3.1,.08,1.4,S['gold'],8);sphere(DX,DY,lz+2.7,.22,S['gold'],10)
 for i in range(12):a=i*tau/12;box(DX+.5*cos(a),DY,lz+3.7+.5*sin(a),.12,.08,.12,S['gold'])
 disc_y(DX,DY,lz+3.7,.32,S['gold'],.08,16);gem(DX,DY-.06,lz+3.7,.16,S['gold2'])
 for k in [-1,1]:box(DX+k*.55,DY,lz+3.7,.5,.07,.07,S['gold'])
def capsule_(p0,p1,r,c):
 lm.tube([p0,tuple((a+b)/2 for a,b in zip(p0,p1)),p1],r,c,6)
# ================================================================ walls of a hall block
def hall_walls(W,D,PH,H,sides,front_gap=0,tw=0,bay=2.6,win_w=1.2,shape='round',reliefs=True,balu=True,skip_front=True):
 """the four walls of a block centred at 0: pilasters, windows (not behind the corner towers or the portico), relief panels,
 ashlar joints, cornice and balustrade"""
 for fr,L,side in [((0,-D/2,0),W,'front'),((W/2,0,1),D,'east'),((-W/2,0,3),D,'west'),((0,D/2,2),W,'back')]:
  if side not in sides:continue
  axis(*fr);n=max(1,round(L/bay));holes=[]
  for i in range(n+1):pilaster(-L/2+i*L/n,PH,H)
  for i in range(n):
   x=-L/2+(i+.5)*L/n
   if side=='front' and abs(x)<front_gap:continue
   if tw and ((side in('front','back') and abs(x)>W/2-tw) or (side in('east','west') and (x<-L/2+tw or x>L/2-tw))):
    if reliefs:relief(x,PH+H*.45,.8,1.2)
    continue
   wh=H-3.0;window(x,PH+1.3,win_w,wh,shape);holes.append((x-win_w/2-.4,x+win_w/2+.4,PH+.9,PH+1.3+wh+.4))
   if reliefs:relief(x,PH+H-1.0,.9,.7) if H>7 else None
   box(x,-.15,PH+.6,1.6,.3,1.0,S['m3'])
  joints(L,PH,PH+H-.4,.62,1.3,holes+[(-L/2+i*L/n-.4,-L/2+i*L/n+.4,0,99) for i in range(n+1)])
  cornice(L,PH+H,balu)
  if balu:
   for i in range(n+1):x=-L/2+i*L/n;box(x,-.08,PH+H+.75,.45,.45,.9,S['m2']);pinnacle(x,-.08,PH+H+1.2,1.0,S['gold'])
  axis()
# ================================================================ FERNVALE (the 2D original)
def fernvale(r):
 W,D,H,PH=15.0,18.0,8.6,1.4;tw=3.6
 podium(W+2.4,D+2.4,PH);place("wall",0,0,W+.3,D+.3)
 sbox(0,0,PH+H/2,W,D,H,S['m1'])
 hall_walls(W,D,PH,H,('front','east','west','back'),front_gap=5,tw=tw)
 # low red roofs behind the balustrade (the painting shows only their upper strips)
 # mid-side pavilions (the painting's long side has a projecting bay with its own pediment under the dome)
 for side in (-1,1):
  PW=5.0;PX=side*(W/2+.45)
  sbox(PX,1.0,PH+(H+.4)/2,.9,PW,H+.4,S['m1'])
  axis(side*(W/2+.9),1.0,1 if side>0 else 3)
  for x in [-PW/2+.3,PW/2-.3]:pilaster(x,PH,H+.4,.75)
  for x in [-PW/2+1.0,PW/2-1.0]:pilaster(x,PH,H+.4,.45,False)
  window(0,PH+1.2,1.5,H-3.2,'round');relief(0,PH+H-.9,1.1,.7)
  joints(PW,PH,PH+H,.62,1.3,[(-1.3,1.3,PH+.8,PH+H-1.3)]+[(x-.5,x+.5,0,99) for x in (-PW/2+.3,PW/2-.3,-PW/2+1,PW/2-1)])
  cornice(PW,PH+H+.4,False);gable_end(PW+.5,PH+H+.75,1.6)
  pinnacle(0,-.1,PH+H+2.4,1.3,S['gold'])
  axis()
 # flat stone terrace behind the parapet, low red roofs on the four arms of the cross only (the painting shows these strips)
 box(0,0,PH+H+.1,W-.6,D-.6,.2,S['m3'])
 axis(0,-D/4-.3,0);stone_roof(6.4,D/2-1.0,PH+H+.2,.3);axis()
 axis(0,D/4+1.3,0);stone_roof(6.4,D/2-3.0,PH+H+.2,.3);axis()
 axis(0,1.0,1);stone_roof(6.4,W-1.2,PH+H+.15,.28);axis()
 for tx,ty,top,dr in [(-W/2+tw/2-.3,-D/2+tw/2-.3,PH+H+3.0,1.5),(W/2-tw/2+.3,-D/2+tw/2-.3,PH+H+3.6,1.55),(W/2-tw/2+.3,D/2-tw/2+.3,PH+H+5.4,1.6),(-W/2+tw/2-.3,D/2-tw/2+.3,PH+H+5.4,1.6)]:
  tower(tx,ty,PH,top,tw,'dome',dr)
 # portico: six columns, entablature, pediment with the gold sun, golden door, banners
 PD=3.0;y0=-D/2
 for x in [-4.7,-3.2,-1.9,1.9,3.2,4.7]:column(x,y0-PD+.6,PH,H-.2,.42)
 box(0,y0-PD/2,PH+H+.05,10.4,PD+.4,.55,S['m2']);box(0,y0-PD-.06,PH+H-.08,10.6,.12,.22,S['gold'])
 box(0,y0-PD/2,PH+H+.45,10.8,PD+.6,.3,S['m1']);box(0,y0-PD/2,PH+.04,10.4,PD,.08,S['m1']);place("step",0,y0-PD/2,10.4,PD,PH)
 axis(0,y0-PD-.1,0)
 for i in range(14):box(-5+i*10/13,-.05,PH+H+.05,.18,.12,.3,S['gold'])
 for q in range(18):box(-5.2+q*.61,-.12,PH+H+.32,.16,.12,.14,S['m3'])
 gable_end(10.8,PH+H+.6,2.6);axis()
 axis(0,y0-PD/2+.3,0);stone_roof(11.0,PD+1.2,PH+H+.62,2.6/5.4) if False else None;axis()
 saved=red[:]
 axis(0,y0-PD/2+.2,0);
 for k in [-1,1]:
  n=16;sl=2.6/5.4
  for i in range(n):
   u=(i+.5)*5.4/n
   for yy in np.linspace(-PD/2-.4,PD/2+.4,10):box(k*(5.4-u),yy,PH+H+.72+sl*u,5.4/n+.04,(PD+.8)/10,.1,pick(red),-k*(sl-.1))
 box(0,0,PH+H+.72+2.6,.3,PD+.9,.24,S['gold2']);axis()
 pinnacle(0,y0-PD-.1,PH+H+3.3,1.7,S['gold']);sunburst(0,y0-PD-.45,PH+H+4.2,.5)
 for k in [-1,1]:pinnacle(k*5.3,y0-PD-.1,PH+H+.75,1.4,S['gold'])
 # door wall: carved surround, gold double doors with panels, arch with keystone, banners either side
 axis(0,y0,0)
 box(0,-.05,PH+2.9,3.8,.1,5.8,S['m2'])
 for q in range(13):a=q*pi/12;box(1.8*cos(a),-.2,PH+4.25+1.8*sin(a),.28,.22,.28,S['gold'] if q==6 else S['m2'])
 face(S['door'],*[(u,-.16,v) for u,v in apts(0,PH,3.1,4.25+1.55)])
 box(0,-.2,PH+2.6,.08,.08,5.0,S['gold2'])
 for k in [-1,1]:
  for j in range(3):box(k*.78,-.22,PH+.9+j*1.3,1.1,.04,1.05,'e8c050');disc_y(k*.78,-.25,PH+.9+j*1.3,.22,S['gold2'],.03,12)
  gem(k*.2,-.3,PH+2.2,.1)
  for j in range(8):box(k*1.66,-.18,PH+.3+j*.68,.3,.16,.5,S['m3'])
 for x in [-3.9,3.9]:banner(x,PH+4.4,1.0,2.8)
 trigger("main",0,-.62)
 axis()
 ft=stair(0,y0-PD,9.4,PH,7)
 for k in [-1,1]:
  x=k*(9.4/2+1.1);statue_on_pedestal(x,ft-.5,1.8)
  box(k*(9.4/2+3.2),ft+.6,.6,1.2,1.2,1.2,S['m2']);urn(k*(9.4/2+3.2),ft+.6,1.2,1.1,S['gold'],False);pinnacle(k*(9.4/2+3.2),ft+.6,1.85,1.0,S['gold'])
 for y in np.linspace(-D/2+4.5,D/2-4.5,4):cypress(W/2+1.7,y)
 for y in np.linspace(-D/2+4.5,D/2-4.5,4):cypress(-W/2-1.7,y)
 main_dome(0,1.0,PH+H+.5,4.3,'ribbed')
# ================================================================ LAKENHOLD (capital · golden dome basilica)
def lakenhold(r):
 W,D,H,PH=13.0,22.0,9.4,1.6;tw=4.2;AW=3.2;AH=6.2
 podium(W+2*AW+2.4,D+2.4,PH);place("wall",0,0,W+2*AW+.3,D+.3)
 sbox(0,0,PH+H/2,W,D,H,S['m1'])
 # nave clerestory walls (above the aisles) and the aisles with their own arcade windows
 for side in (-1,1):
  cx=side*(W/2+AW/2)
  sbox(cx,0,PH+AH/2,AW,D-2*tw,AH,S['m1'])
  axis(cx+side*AW/2,0,1 if side>0 else 3);L=D-2*tw;n=round(L/2.4);holes=[]
  for i in range(n+1):pilaster(-L/2+i*L/n,PH,AH,.5)
  for i in range(n):x=-L/2+(i+.5)*L/n;window(x,PH+1.1,1.0,AH-2.4,'round');holes.append((x-.9,x+.9,PH+.8,PH+AH-.8))
  joints(L,PH,PH+AH-.4,.62,1.3,holes);cornice(L,PH+AH,True)
  for i in range(n+1):x=-L/2+i*L/n;box(x,-.08,PH+AH+.75,.45,.45,.9,S['m2']);urn(x,-.08,PH+AH+1.2,.8,S['gold'],False)
  axis()
  # lean-to roof of the aisle
  axis(cx,0,0)
  sl=.35
  for j,yy in enumerate(np.linspace(-(D-2*tw)/2,(D-2*tw)/2,int((D-2*tw)/.36))):
   for i in range(int(AW/.36)):
    u=(i+.5)*AW/int(AW/.36);box(-side*(AW/2-u),yy,PH+AH+.15+sl*(AW-u)*.5,AW/int(AW/.36)+.04,.36,.1,pick(red),side*sl*.5)
  axis()
 hall_walls(W,D,PH+AH-PH if False else PH,H,('front','back'),front_gap=4.5,tw=tw,bay=2.6)
 for fr,L in [((W/2,0,1),D),((-W/2,0,3),D)]:      # clerestory above the aisle roofs
  axis(*fr);n=round((D-2*tw)/2.6);L2=D-2*tw
  for i in range(n):x=-L2/2+(i+.5)*L2/n;window(x,PH+AH+1.2,.9,H-AH-1.9,'round',False)
  for i in range(n+1):pilaster(-L2/2+i*L2/n,PH+AH,H-AH,.45)
  cornice(L,PH+H,True)
  axis()
 axis();stone_roof(W-.6,D-1.0,PH+H+.15,.55);axis()
 # transept arms with gable pediments
 TY=3.0;TW=7.0;TL=W/2+AW+1.6
 for side in (-1,1):
  sbox(side*(W/2+AW/2+.8),TY,PH+(H+.5)/2,AW+1.6,TW,H+.5,S['m1'])
  axis(side*TL,TY,1 if side>0 else 3)
  for x in [-TW/2+.4,TW/2-.4]:pilaster(x,PH,H+.5,.7)
  window(0,PH+1.6,1.6,H-3.6,'round');relief(0,PH+H-.9,1.2,.8)
  joints(TW,PH,PH+H,.62,1.3,[(-1.4,1.4,PH+1.2,PH+H-1.6)]);cornice(TW,PH+H+.5,False);gable_end(TW+.6,PH+H+.85,2.2)
  axis()
  axis(side*(W/2+AW/2+.8),TY,1);stone_roof(TW,AW+1.6,PH+H+.85,2.2/(TW/2));axis()
 # round apse at the back with a half dome
 AY=D/2;AR=4.6
 ringwall(0,AR,PH,PH+H-1.2,S['m1'],0,AY,a0=0,a1=pi,n=40,inner=False)
 for i in range(7):a=(i+.5)*pi/7;x,y,_=P(AR+.02,a,0,0,AY);ring_panel(AR,a,PH+1.3,1.0,H-4.0,S['gold2'],True,0,AY,.015);ring_panel(AR,a,PH+1.38,.8,H-4.16,S['glass'][0],True,0,AY,.03)
 for i in range(8):a=i*pi/7;x,y,_=P(AR+.15,a,0,0,AY);cyl(x,y,PH+(H-1.2)/2,.22,H-1.2,S['m2'],10);pinnacle(x,y,PH+H-1.1,1.0,S['gold'])
 lathe([(AR+.3,PH+H-1.2)]+[(AR*cos(t*pi/16)+.3,PH+H-1.2+AR*.8*sin(t*pi/16)) for t in range(1,9)],S['tiles'][1],0,AY,40)
 for i in range(9):a=i*pi/8;capsule_(P(AR+.36,a,PH+H-1.2,0,AY),(0,AY,PH+H-1.2+AR*.8+.05),.07,S['gold'])
 # twin front towers with gold onion caps flanking the portico
 for k in [-1,1]:tower(k*(W/2-tw/2+.6),-D/2+tw/2-.4,PH,PH+H+6.5,tw,'onion',1.75,True,2)
 # portico: four columns, deep entablature, pediment
 PD=3.4;y0=-D/2
 for x in [-3.3,-1.15,1.15,3.3]:column(x,y0-PD+.6,PH,H-.6,.46)
 box(0,y0-PD/2,PH+H-.4,8.0,PD+.4,.6,S['m2']);box(0,y0-PD-.06,PH+H-.6,8.2,.12,.22,S['gold']);place("step",0,y0-PD/2,8.0,PD,PH)
 box(0,y0-PD/2,PH+.04,8.0,PD,.08,S['m1'])
 axis(0,y0-PD-.1,0);gable_end(8.4,PH+H-.1,2.2);axis()
 axis(0,y0-PD/2+.2,0)
 for k in [-1,1]:
  n=12;sl=2.2/4.2
  for i in range(n):
   u=(i+.5)*4.2/n
   for yy in np.linspace(-PD/2-.4,PD/2+.4,9):box(k*(4.2-u),yy,PH+H+.0+sl*u,4.2/n+.04,(PD+.8)/9,.1,pick(red),-k*(sl-.1))
 box(0,0,PH+H+2.2,.3,PD+.9,.24,S['gold2']);axis()
 pinnacle(0,y0-PD-.1,PH+H+2.1,1.5,S['gold'])
 axis(0,y0,0)
 box(0,-.05,PH+2.8,3.6,.1,5.6,S['m2'])
 face(S['door'],*[(u,-.16,v) for u,v in apts(0,PH,2.9,4.6)])
 for q in range(13):a=q*pi/12;box(1.65*cos(a),-.2,PH+3.15+1.65*sin(a),.26,.22,.26,S['gold'] if q%3==0 else S['m2'])
 for k in [-1,1]:
  for j in range(2):box(k*.72,-.22,PH+1.0+j*1.5,1.0,.04,1.25,S['gold']);disc_y(k*.72,-.25,PH+1.0+j*1.5,.25,S['gold2'],.03,12)
 window(0,PH+5.4,1.8,1.8,'round',False) if False else None
 sunburst(0,-.2,PH+5.3,.7)
 for x in [-2.9,2.9]:banner(x,PH+4.6,.9,3.0)
 trigger("main",0,-.62)
 axis()
 ft=stair(0,y0-PD,11.0,PH,7)
 for k in [-1,1]:
  statue_on_pedestal(k*6.6,ft-.4,1.3,wings=False,staff=False,lampz=1.35)
  for q in range(3):x=k*(W/2+AW-.5);y=-D/2+3+q*3;box(x+k*.9,y,0,0,0,0,S['m1']) if False else None
 for k in [-1,1]:
  for y in np.linspace(-D/2+2,D/2-5,6):
   x=k*(W/2+AW+1.6)
   if abs(y-TY)<TW/2+1:continue
   cypress(x,y,1.05)
 main_dome(0,TY,PH+H+1.0,4.4,'gold',drum=5.2,lucarnes=0)
# ================================================================ NORTHGATE (granite pass temple · snow roofs, front bell tower)
def northgate(r):
 W,D,H,PH=10.0,15.0,6.4,.7;tw=4.6
 podium(W+1.6,D+1.6,PH);place("wall",0,0,W+.3,D+.3)
 sbox(0,0,PH+H/2,W,D,H,S['m1'])
 # buttressed long walls with lancet windows
 for fr,L,side in [((W/2,0,1),D,'east'),((-W/2,0,3),D,'west')]:
  axis(*fr);n=4;holes=[];y_tower=tw-.8
  for i in range(n+1):
   x=-L/2+y_tower+i*(L-y_tower)/n
   box(x,-.45,PH+H*.4,.8,.9,H*.8,S['m2']);box(x,-.3,PH+H*.85,.7,.6,H*.3,S['m2'],0,0)
   solid([(x-.4,-.9,PH+H*.8),(x+.4,-.9,PH+H*.8),(x+.4,0,PH+H*.8)],[(x-.4,-.9,PH+H*.8),(x+.4,-.9,PH+H*.8),(x+.4,0,PH+H*.8)],S['m2']) if False else None
   box(x,-.68,PH+H*.8+.18,.86,.5,.36,S['m3'],0,0)
  for i in range(n):
   x=-L/2+y_tower+(i+.5)*(L-y_tower)/n
   window(x,PH+1.0,.8,H-2.4,'lancet');holes.append((x-.8,x+.8,PH+.6,PH+H-1))
  joints(L,PH,PH+H-.3,.5,1.0,holes)
  box(0,-.18,PH+H-.1,L+.3,.4,.25,S['m2'])
  axis()
 # steep slate roof for the snow, with iron snow guards and a ridge crest
 axis();stone_roof(W+.6,D-tw+1.0+.4,PH+H,1.25) if False else None
 axis(0,tw/2-.1,0);stone_roof(W+.7,D-tw+.6,PH+H,1.25);axis()
 for k in [-1,1]:
  for yy in np.linspace(-D/2+tw+.6,D/2-.6,10):box(k*(W/4+.1),yy,PH+H+1.25*(W/4+.1)+.32,.06,.06,.2,S['lead'])
 # back gable with a round rose window, polygonal apse with its own roof
 axis(0,D/2,2);gable_end(W,PH+H,1.25*W/2,False)
 lm.disc_y(0,-.45,PH+H+2.0,1.1,S['m2'],.14,24);lm.disc_y(0,-.54,PH+H+2.0,.9,S['glass'][0],.06,20)
 for i in range(8):a=i*tau/8;box(.42*cos(a),-.6,PH+H+2.0+.42*sin(a),.12,.04,.12,S['lead'])
 for i in range(12):a=i*tau/12;gem(1.0*cos(a),-.56,PH+H+2.0+1.0*sin(a),.08)
 joints(W,PH,PH+H,.5,1.0,[(-3.4,3.4,PH,PH+H+.2)])
 axis()
 AR=3.2;AY=D/2
 ringwall(0,AR,PH,PH+H-1.4,S['m1'],0,AY,a0=0,a1=pi,n=6,inner=False)
 for i in range(3):a=(i+.5)*pi/3;x,y,_=P(AR*.9,a,0,0,AY);ring_panel(AR*.87,a,PH+1.0,.7,H-3.6,S['glass'][0],True,0,AY,.08)
 for i in range(4):a=i*pi/3;x,y,_=P(AR,a,0,0,AY);box(x,y,PH+(H-1.4)/2,.6,.6,H-1.4,S['m2'])
 lathe([(AR+.3,PH+H-1.4),(0,PH+H+1.6)],S['dome'],0,AY,6)
 # the front: a massive bell tower that is also the porch, slate spire, gold sun finial
 TY=-D/2+tw/2;TT=PH+H+6.0
 tower(0,TY,PH,TT,tw,'spire',None,False,2,'lancet')
 axis(0,-D/2,0)
 holes=[(-1.9,1.9,PH,PH+4.6)]
 # deep round arch over the door, iron-strapped oak door, braziers either side
 for g,c,d in [(.9,S['m2'],.5),(.6,S['m3'],.35),(.35,S['m2'],.2)]:
  pp=apts(0,PH,2.2,3.7,g);solid([(u,0,v) for u,v in pp],[(u,-d,v) for u,v in pp],c)
 face(S['door'],*[(u,-.52,v) for u,v in apts(0,PH,2.2,3.7)])
 for j in range(4):box(0,-.56,PH+.5+j*.85,2.0,.04,.12,S['lead'])
 for k in [-1,1]:
  for j in range(4):gem(k*.6,-.58,PH+.5+j*.85,.07,S['lead'])
 box(0,-.58,PH+1.7,.08,.04,3.0,S['lead'])
 for q in range(9):a=q*pi/8;box(2.0*cos(a),-.55,PH+2.6+2.0*sin(a),.3,.2,.3,S['gold'] if q==4 else S['m2'])
 window(0,PH+6.0,1.1,2.6,'lancet',False)
 for k in [-1,1]:banner(k*1.6,PH+7.3,.8,2.6)
 sunburst(0,-.55,PH+4.75,.45)
 for k in [-1,1]:
  x=k*1.95;box(x,-.9,.8,.6,.6,1.6,S['m2']);cyl(x,-.9,1.72,.4,.24,S['lead'],10,1.3)
  for q in range(6):gem(x+.2*cos(q),-.9+.2*sin(q),1.9,.12,'ff8a2a')
  fx('fire',x,-.9,1.95,r=.4);lamps.append(pt(x,-.9,2.1))
 trigger("main",0,-.95)
 axis()
 ft=stair(0,-D/2-.5,6.0,PH,3,.5,False)
 # carved boundary stones at the stair foot (a road shrine look) and two short stone posts with lanterns
 for k in [-1,1]:
  x=k*4.6;box(x,ft+.4,.7,.9,.9,1.4,S['m2']);box(x,ft+.4,1.45,1.05,1.05,.12,S['m3']);lamp(x,ft+.4,1.9)
 for k in [-1,1]:
  for y in np.linspace(-D/2+tw+1.0,D/2-2.4,3):cypress(k*(W/2+1.6),y,.85,False)
# ================================================================ yard decorations (separate assets; each temple has its own set)
def p_herb_altar():
 """Fernvale (Sister Orla tends the earth shrine and heals): a low stone altar with herb pots, candles and an offering bowl"""
 use('fernvale')
 box(0,0,.35,1.6,.9,.7,S['m2']);box(0,0,.74,1.8,1.05,.1,S['m1']);box(0,-.46,.35,1.2,.04,.4,S['m3']);sunburst(0,-.5,.38,.18)
 cyl(0,0,.86,.28,.12,S['gold2'],14);sphere(0,0,.92,.16,'c8a040',10,.4)
 for k in [-1,1]:
  for j,(dx,dy) in enumerate([(.55,.25),(.45,-.25)]):
   cyl(k*dx,dy,.88,.13,.18,pot,10,1.2)
   for q in range(5):sphere(k*dx+rr(-.08,.08),dy+rr(-.08,.08),1.02+rr(0,.08),.08,pick(leaves),6)
 for x in [-.2,.2]:cyl(x,.3,.92,.035,.22,'f4ecd8',6);sphere(x,.3,1.07,.035,'ffdf68',6)
 lamps.append(pt(0,.3,1.05));place('wall',0,0,1.8,1.05)
def p_lake_pool():
 """Lakenhold: a long marble reflecting pool on the temple axis (the capital by the lake), gold-rimmed, with lotus pads"""
 use('lakenhold')
 L,Wd=6.0,2.2
 for fr,l in [((0,-Wd/2,0),L),((L/2,0,1),Wd),((0,Wd/2,2),L),((-L/2,0,3),Wd)]:
  axis(*fr);box(0,.15,.25,l+.3,.3,.5,S['m2']);box(0,.15,.52,l+.4,.4,.08,S['m1']);box(0,0,.45,l,.04,.06,S['gold']);axis()
 lm.vface([(-L/2+.15,-Wd/2+.15,.38),(L/2-.15,-Wd/2+.15,.38),(L/2-.15,Wd/2-.15,.38),(-L/2+.15,Wd/2-.15,.38)],['3fa8c0','36bfc6','2aa4b4','4fb8c8'])
 for i in range(6):x=rr(-L/2+.5,L/2-.5);y=rr(-Wd/2+.4,Wd/2-.4);cyl(x,y,.4,rr(.18,.26),.02,'4a7a36',10)
 for i in range(3):x=rr(-L/2+.6,L/2-.6);y=rr(-Wd/2+.4,Wd/2-.4);sphere(x,y,.47,.08,'f0c0d0',6)
 for k in [-1,1]:box(k*L/2,0,.75,.5,.5,.5,S['m2']);urn(k*L/2,0,1.0,.8,S['gold'],True)
 place('wall',0,0,L+.3,Wd+.3)
def p_lake_obelisk():
 """Lakenhold: a slender marble obelisk with a gold cap and a blue-and-gold royal plaque"""
 use('lakenhold')
 box(0,0,.3,1.4,1.4,.6,S['m2']);box(0,0,.7,1.1,1.1,.2,S['m1'])
 solid([(-.38,-.38,.8),(.38,-.38,.8),(.38,.38,.8),(-.38,.38,.8)],[(-.24,-.24,4.6),(.24,-.24,4.6),(.24,.24,4.6),(-.24,.24,4.6)],S['m1'])
 lathe([(.26,4.6),(0,5.1)],S['gold'],0,0,4)
 axis(0,-.36,0);box(0,-.02,1.8,.5,.04,.7,S['banner']);sunburst(0,-.06,1.85,.18);axis()
 place('wall',0,0,1.4,1.4)
def p_frost_brazier():
 """Northgate: a deep iron brazier on a granite drum, the pilgrims' fire against the cold"""
 use('northgate')
 cyl(0,0,.4,.55,.8,S['m2'],12);cyl(0,0,.84,.62,.1,S['m3'],12)
 lathe([(.25,.9),(.55,1.0),(.65,1.35),(.6,1.4),(0,1.3)],S['lead'],0,0,12)
 for i in range(4):a=i*tau/4;box(.62*cos(a),.62*sin(a),1.2,.08,.08,.5,S['lead'])
 for q in range(9):gem(rr(-.35,.35),rr(-.35,.35),1.42,rr(.1,.16),pick(['ff8a2a','ffb43a','e8582a']))
 fx('fire',0,0,1.5,r=.55);lamps.append(pt(0,0,1.6));place('wall',0,0,1.3,1.3)
def p_prayer_cairn():
 """Northgate: a pilgrims' cairn of stacked stones, prayer ribbons on a pole, a small carved sun stone in front"""
 use('northgate')
 z=0
 for i,(r_,h) in enumerate([(.8,.35),(.65,.32),(.5,.3),(.38,.28),(.26,.24)]):
  for q in range(6 if i<3 else 4):a=q*tau/(6 if i<3 else 4)+i;sphere(r_*.55*cos(a),r_*.55*sin(a),z+h/2,r_*.45,pick(rock[:3]+[S['m2'],S['m3']]),7,.7)
  z+=h*.85
 cyl(0,0,z+1.0,.04,2.2,'5b3f24',6)
 for i in range(5):lm.ribbon([(0,0,z+1.9-i*.18),(.25+i*.05,-.05,z+1.8-i*.2),(.5+i*.08,-.1,z+1.75-i*.24)],.12,pick(['2f4f86','c8a040','a8322a','e8e0d0']))
 box(0,-.9,.35,.7,.25,.7,S['m2']);sunburst(0,-1.04,.42,.2)
 place('wall',0,0,1.6,1.6)
PROPS={'herb-altar':p_herb_altar,'lake-pool':p_lake_pool,'lake-obelisk':p_lake_obelisk,'frost-brazier':p_frost_brazier,'prayer-cairn':p_prayer_cairn}
RECIPES={'fernvale':fernvale,'lakenhold':lakenhold,'northgate':northgate}
if __name__=='__main__':
 R.seed(121);rand.seed(121)
 if sys.argv[1]=='prop':
  n=sys.argv[2];PROPS[n]();emit('temple-'+n,'Temple yard · '+n)
 else:
  n=sys.argv[1];use(n);axis();RECIPES[n](dict());axis()
  emit('Temple-'+n,'Temple · '+n)
