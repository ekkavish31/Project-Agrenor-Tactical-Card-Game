"""Agrenor healer houses (สถานพยาบาล / บ้านหมอยา) · one family, a different building per town (19 Dec 2026).
User: "ปรับปรุง 3d Hospital ให้ดี เทียบเท่า 2d original และความละเอียดคุณภาพระดับ hotel3d" and "Hospital ควรมีหลายๆแบบ สำหรับ
แต่ละเมืองที่มี ไม่ให้ซ้ำกัน ทั้งตัวอาคาร, เขตที่ดิน, ของตกแต่งในพื้นที่ดิน".
Built with the create-agrenor-building skill at the Hotel V5 standard (agrenor_parts: bevelled stones and beams, curved shingles,
the shared painted atlas, AO bake) and its variety rules (references/variety.md: region colour, structure, size, land plot,
small decor, age, one signature piece, sign by owner).

Run in a work folder prepared by the skill (paint.png glow.png relief.png ao.so):
  AGRENOR_ATLAS=agrenor-atlas-v1 python3 <repo>/tools/buildings/healer.py <recipe>        → Healer-<recipe>.glb + .site.json
  AGRENOR_ATLAS=agrenor-atlas-v1 python3 <repo>/tools/buildings/healer.py <recipe>:<prop> → healer-<recipe>-<prop>.glb (+ .site.json)
  python3 <repo>/tools/buildings/healer.py list                                             → every recipe and its props
Recipes (towns that have a healer in docs/ART-SETTLEMENTS-GAZETTEER-TH.md):
  fernvale     assets/village-town/healer.webp: cream ashlar gothic chapel, teal fish-scale slate, gold pinnacles and crosses,
               stained-glass lancets, a tall entrance gable on a flight of steps, a slender flèche at the crossing
  lakenhold    the capital's royal hospital: two storeys of cool grey ashlar, blue slate hip roofs, a three-arch loggia under a
               pedimented centre pavilion with an octagonal bell cupola, end pavilions, rows of round-arched windows
  willowshore  assets/village-town/buildings/towns/willowshore-infirmary.webp: long whitewashed timber hall, grey-blue slate,
               two dormers and two chimneys, a gabled porch with lanterns, three canvas lean-to wards along one side
  northgate    the pass garrison's infirmary: low thick grey stone, a very steep dark slate roof, stone parapet gables with big
               end chimneys, small deep windows with iron grilles, an open timber stretcher shed
  nirasa       the lake-state capital's harbour clinic: white plaster and blue timber on a plank deck raised on piles, a wide
               verandah with rails and hanging herbs, a hipped roof with deep eaves, a ladder stair and a little lookout
Frame: Z up; the map camera sees the -y side (front, lower left) and the +x side (lower right). The main door faces -y.
Every side is finished (the 3D village camera turns four ways). The body is the building only; everything in the yard is its
own prop (PROPS[recipe]). PLOT[recipe] is the land plot (size, boundary, surface, gate side) for the town generator."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import agrenor_parts as ap
from agrenor_parts import *
import street as st
from towns3 import hip_roof
from kit import wallbox,gable as pgable,STYLES,cone_roof
from fx_markers import fx,cloth_begin,cloth_end
beam=st.beam
ROCK0=list(rock)
gold='e0ad48';gold2='f2c75e';goldd='b8862e';AMBER=['f0a83a','e89a2c','f6c050','eeb040'];blueg=['3f7ad6','5592e6','2f66c4','6aa6f0','3a72d0','7fb8f4']
def palette(p):
 """region colours: stone (rock list, stone texture), tiles + ridge (curved shingles), timber"""
 rock[:]=p['rock'];set_tiles(list(p['tiles']),list(p['ridge']))
 for k in ['wood','oak','dark']:
  if k in p:setattr(ap,k,p[k]);globals()[k]=p[k]
PAL={
 'fernvale':dict(rock='f2e8d2 ebdfc4 f6eedc e4d7ba efe3ca e8dcc0'.split(),
   tiles='4a86a2 5692ae 417a96 629fb8 3d7490 5290aa 6ca8c0 4882a0'.split(),ridge=['3c6f88','467a94','5086a0','2c566c']),
 'lakenhold':dict(rock='a9b0b5 b6bcc0 9fa7ad c2c7ca b0b6ba 98a0a6'.split(),
   tiles='3d5578 47618a 35496a 52709a 40597e 4a6890'.split(),ridge=['34486a','3e5478','48608a','26344e']),
 'willowshore':dict(rock='d8ccb4 e2d7c0 cfc2a8 e8dfcc d4c7ae'.split(),
   tiles='5d6fa6 53649a 6a7cb2 4e5e92 7385b8 6072aa'.split(),ridge=['4e5c8c','586898','6474a4','3e4a74'],
   wood='9a6c3c',oak='b8844a',dark='6a4426'),
 'northgate':dict(rock='8894a2 94a0ac a2acb6 7e8a98 b0b8c0 76828e'.split(),
   tiles='5a6678 667284 4e5a6c 707c8c 56627a 627090'.split(),ridge=['3e4858','4a5466','566072','2e3644'],
   wood='4e3424',oak='6e4a30',dark='2e1e16'),
 'nirasa':dict(rock='c9c2b4 d6d0c4 bfb7a8 e0dbd0 cdc6b8'.split(),
   tiles='6f8fa8 7b9bb4 6484a0 86a6bc 7090aa'.split(),ridge=['5a7890','668498','7290a6','46607a'],
   wood='7a5a3e',oak='9c7650',dark='4a3424'),
}
# ======================================================================================================================
# shared pieces · they draw on the wall plane y=0 of the current axis() frame, outside -y
# ======================================================================================================================
def arch_pts(cx,z0,w,h,k=1.0,off=0.,n=7):
 """pointed (k>=.5) arch outline: bottom left, up the left side, over the two arcs, down to bottom right; off = offset outward"""
 R=k*w;zs=z0+h-sqrt(R*R-(R-w/2)**2);RR=R+off
 tl=acos(max(-1,min(1,(w/2-R)/RR)));tr=acos(max(-1,min(1,(R-w/2)/RR)))
 L=[(cx-w/2+R+RR*cos(t),zs+RR*sin(t)) for t in np.linspace(pi,tl,n+1)]
 Rt=[(cx+w/2-R+RR*cos(t),zs+RR*sin(t)) for t in np.linspace(tr,0,n+1)]
 return [(cx-w/2-off,z0)]+L+Rt[1:]+[(cx+w/2+off,z0)]
def round_pts(cx,z0,w,h,off=0.,n=9):
 """round-headed arch outline (semicircle of w/2 on posts), same order as arch_pts"""
 r=w/2+off;zs=z0+h-w/2
 return [(cx-r,z0)]+[(cx+r*cos(t),zs+r*sin(t)) for t in np.linspace(pi,0,n+1)]+[(cx+r,z0)]
def ring(inner,outer,y0,y1,cols):
 """voussoirs between two outlines of the same length, extruded from y0 to y1"""
 for i in range(len(inner)-1):
  a,b,c_,d=inner[i],inner[i+1],outer[i+1],outer[i]
  solid([(a[0],y0,a[1]),(b[0],y0,b[1]),(c_[0],y0,c_[1]),(d[0],y0,d[1])],[(a[0],y1,a[1]),(b[0],y1,b[1]),(c_[0],y1,c_[1]),(d[0],y1,d[1])],pick(cols) if isinstance(cols,list) else cols)
def inside(P,u,z):
 """point in a convex outline (u,z)"""
 s=0
 for i in range(len(P)):
  (a,b),(c_,d)=P[i],P[(i+1)%len(P)];cr=(c_-a)*(z-b)-(d-b)*(u-a)
  if cr and s and (cr>0)!=(s>0):return False
  if cr:s=cr
 return True
def stained(P,y,blue=True,cell=(.12,.16),cols=None,keep=.82):
 """stained glass: a glowing pane over the outline, coloured quarries on it with lit gaps (lead lines read as gold)"""
 face(light,*[(u,y,z) for u,z in P])
 if not blue:return
 us=[p[0] for p in P];zs_=[p[1] for p in P];cw,ch=cell
 for u in np.arange(min(us)+cw*.6,max(us)-cw*.4,cw+.035):
  for z in np.arange(min(zs_)+ch*.6,max(zs_)-ch*.4,ch+.035):
   if all(inside(P,u+du,z+dz) for du in [-cw/2,cw/2] for dz in [-ch/2,ch/2]) and rand.random()<keep:
    edge_=not all(inside(P,u+du,z+dz) for du in [-cw*1.6,cw*1.6] for dz in [-ch*1.6,ch*1.6])
    box(u,y-.012,z,cw,.014,ch,pick(cols or (blueg if edge_ or rand.random()<.45 else AMBER)))
def lancet(cx,z0,w,h,k=1.0,shape='point',frame=.22,glass='blue',mullion=None,cross=False,foil=True,hood=True,sill=True,gilt=True):
 """a window: stone surround (voussoirs), gilt inner frame, glowing glass with quarries, mullions, a quatrefoil in the head,
 hood moulding and sill. shape point = gothic lancet, round = round-headed, square = flat lintel"""
 pts=(lambda o:arch_pts(cx,z0,w,h,k,o)) if shape=='point' else (lambda o:round_pts(cx,z0,w,h,o)) if shape=='round' else (lambda o:[(cx-w/2-o,z0),(cx-w/2-o,z0+h+o),(cx+w/2+o,z0+h+o),(cx+w/2+o,z0)])
 P=pts(0)
 stained(P,-.06,glass=='blue' if glass else False,cols=None if glass in ('blue',True) else glass) if glass else face(dark,*[(u,-.06,z) for u,z in P])
 if shape=='square':
  for o0,o1,y0,y1,c in [(0,frame,0,-.2,rock)]:
   box(cx,-.1,z0+h+frame/2,w+2*frame,.2,frame,pick(rock));
   for s_ in [-1,1]:box(cx+s_*(w/2+frame/2),-.1,z0+h/2,frame,.2,h,pick(rock))
 else:ring(P,pts(frame),-.0,-.2,rock)
 if gilt:ring(pts(-.05),pts(.0),-.1,-.16,gold)
 if hood and shape!='square':ring(pts(frame),pts(frame+.1),-.05,-.27,rock)
 n=mullion if mullion is not None else (1 if w>1.05 else 0)
 if glass=='plain':   # sash bars
  zt_=max(p[1] for p in P)
  for u in np.linspace(cx-w/2,cx+w/2,4)[1:-1]:box(u,-.09,(z0+zt_)/2,.045,.05,zt_-z0,'e8e2d6')
  for z in np.arange(z0+.45,zt_-.2,.5):
   xs_=[p[0] for p in P if True];box(cx,-.09,z,w*.98 if z<zt_-w/2 else w*.7,.05,.045,'e8e2d6')
 zh=P[1+len(P)//2-1][1] if shape!='square' else z0+h
 zsp=min(p[1] for p in P[1:-1]) if shape!='square' else z0+h
 for i in range(n):
  u=cx-w/2+(i+1)*w/(n+1);box(u,-.1,(z0+zsp)/2+.1,.07,.09,zsp-z0+.2,gold if gilt else pick(rock))
 if n and shape!='square':box(cx,-.1,z0+(zsp-z0)*.62,w,.08,.06,gold if gilt else pick(rock))
 if foil and shape=='point' and w>.9:quatrefoil(cx,zsp+(zh-zsp)*.42,w*.2,-.11)
 if cross:
  zc=z0+h*.55;box(cx,-.12,zc,.09,.03,h*.5,gold2);box(cx,-.12,zc+h*.08,w*.5,.03,.09,gold2)
  for a in range(4):gem(cx+[0,w*.25,0,-w*.25][a],-.13,zc+h*.08+[h*.25-h*.08,0,-h*.25-h*.08,0][a],.05,gold2)
 if sill:box(cx,-.18,z0-.07,w+2*frame+.15,.36,.14,pick(rock));box(cx,-.16,z0-.2,w+2*frame-.1,.26,.1,pick(rock))
 O=pts(frame+.04);return (cx-w/2-frame-.05,cx+w/2+frame+.05,z0-.25,z0+h+frame+.15,O+[(cx+w/2+frame,z0-.25),(cx-w/2-frame,z0-.25)])
def quatrefoil(cx,z,r,y=-.1,c=None):
 """four gilt rings round a glowing centre"""
 c=c or gold
 for a in range(4):
  u,v=cx+r*.55*cos(a*pi/2+pi/4),z+r*.55*sin(a*pi/2+pi/4)
  for i in range(10):
   t0,t1=i*tau/10,(i+1)*tau/10
   box(u+r*.5*cos((t0+t1)/2),y,v+r*.5*sin((t0+t1)/2),r*.34,.04,.04,c,0) if False else None
  solid(*[[(u+rr_*cos(t),y+q,v+rr_*sin(t)) for t in np.linspace(0,tau,13)[:-1]] for rr_,q in [(r*.5,0)]],c) if False else None
  P=[(u+r*.52*cos(t),v+r*.52*sin(t)) for t in np.linspace(0,tau,13)[:-1]]
  Q=[(u+r*.42*cos(t),v+r*.42*sin(t)) for t in np.linspace(0,tau,13)[:-1]]
  ring(Q+Q[:1],P+P[:1],y,y-.05,c)
def roundel(cx,z,r,y=0,lobes=4):
 """round window in a stone ring: glass, gilt quatrefoil"""
 P=[(cx+r*cos(t),z+r*sin(t)) for t in np.linspace(0,tau,19)[:-1]]
 face(light,*[(u,y-.06,v) for u,v in P])
 O=[(cx+(r+.2)*cos(t),z+(r+.2)*sin(t)) for t in np.linspace(0,tau,19)]
 ring(P+P[:1],O,y,y-.2,rock)
 if lobes:quatrefoil(cx,z,r*1.15,y-.1)
 return (cx-r-.25,cx+r+.25,z-r-.25,z+r+.25,O[:-1])
def blocked(a,b,z0,z1,holes):
 """does the stone a..b × z0..z1 overlap an opening? rect (x0,x1,z0,z1) or outline (x0,x1,z0,z1,P) where P is convex"""
 for H_ in holes:
  x0,x1,q0,q1=H_[:4]
  if not(a<x1 and b>x0 and z0<q1 and z1>q0):continue
  if len(H_)<5:return True
  P=H_[4]
  if any(inside(P,u,v) for u in (a+.03,(a+b)/2,b-.03) for v in (z0+.03,(z0+z1)/2,z1-.03)):return True
 return False
def ashlar(L,z0,z1,holes=(),cols=None,y=0,course=(.3,.4),w=(.55,.95)):
 """coursed stone facing on the plane y (outside -y), x -L/2..L/2; stones that would cover an opening are left out"""
 cols=cols or rock;z=z0;i=0
 while z<z1-.05:
  hh=min(rr(*course),z1-z);x=-L/2-(rr(.1,.3) if i%2 else 0)
  while x<L/2:
   ww=rr(*w);a,b=max(x,-L/2),min(x+ww,L/2)
   if b-a>.08:
    if not blocked(a,b,z,z+hh,holes):box((a+b)/2,y-.04,z+hh/2,b-a-.02,.12,hh-.02,pick(cols))
    else:   # split round the opening in thirds so the stone reaches the surround
     for k in range(3):
      p,q=a+(b-a)*k/3,a+(b-a)*(k+1)/3
      if not blocked(p,q,z,z+hh,holes):box((p+q)/2,y-.04,z+hh/2,q-p-.02,.12,hh-.02,pick(cols))
   x+=ww
  z+=hh;i+=1
def gable_ashlar(L,z0,rise,holes=(),cols=None,y=0):
 """coursed stone in the gable triangle above z0 (apex z0+rise), backing triangle behind"""
 cols=cols or rock;face(pick(cols),(-L/2,y+.02,z0),(L/2,y+.02,z0),(0,y+.02,z0+rise))
 z=z0;i=0
 while z<z0+rise-.2:
  hh=rr(.27,.36);zm=z+hh;half=L/2*(1-(zm-z0)/rise)-.05;x=-half-(rr(.05,.25) if i%2 else 0)
  while x<half:
   ww=rr(.45,.8);a,b=max(x,-half),min(x+ww,half)
   if b-a>.1 and not blocked(a,b,z,zm,holes):box((a+b)/2,y-.04,z+hh/2,b-a-.02,.12,hh-.02,pick(cols))
   x+=ww
  z=zm;i+=1
def coping(L,z0,rise,y=0,crockets=True,apex='cross',feet=True,w=.42,h=.3):
 """stone coping along both edges of a parapet gable, gilt crockets, a finial at the apex and pinnacle feet"""
 s=rise/(L/2);n=max(3,int(L/2/.55))
 for k in [-1,1]:
  for i in range(n):
   u0,u1=i*L/2/n,(i+1)*L/2/n;um=(u0+u1)/2
   box(k*(L/2-um),y-.05,z0+s*um+h*.35,(u1-u0)+.02,w,h,pick(rock),-k*s)
   if crockets and i%2==1 and i<n-1:gem(k*(L/2-um),y-.1,z0+s*um+h*.9,.07,gold)
 if apex=='cross':cross(0,y-.05,z0+rise+.1,1.0)
 elif apex is None:pass
 elif apex=='pinnacle':pinnacle(0,y-.05,z0+rise,.32,1.5)
 elif apex=='ball':cyl(0,y-.05,z0+rise+.25,.16,.4,pick(rock),10);gem(0,y-.05,z0+rise+.5,.12,gold)
 if feet:
  for k in [-1,1]:box(k*(L/2-.1),y-.05,z0+.15,.55,w+.1,.35,pick(rock))
def cross(x,y,z,s=1.0,c=None):
 c=c or gold2
 box(x,y,z+.55*s,.11*s,.11*s,1.1*s,c);box(x,y,z+.78*s,.62*s,.11*s,.11*s,c)
 for dx,dz in [(0,1.12),(.33,.78),(-.33,.78)]:gem(x+dx*s,y,z+dz*s,.07*s,c)
 cyl(x,y,z+.1*s,.12*s,.2*s,goldd,8,.6)
def pinnacle(x,y,z,s=.34,h=1.5,top=None,cols=None):
 """square stone shaft, gablet cap, a gilt spirelet with crockets and a ball"""
 cols=cols or rock;top=top or gold
 box(x,y,z+h*.22,s,s,h*.44,pick(cols));box(x,y,z+h*.46,s+.08,s+.08,.08,pick(cols))
 for a in range(4):
  dx,dy=[(0,-1),(1,0),(0,1),(-1,0)][a];gem(x+dx*s*.5,y+dy*s*.5,z+h*.5,.06,top)
 # spire as a true square pyramid with its corners on the shaft's corners
 zb,zt=z+h*.5,z+h;q=s*.42
 C=[(x-q,y-q),(x+q,y-q),(x+q,y+q),(x-q,y+q)]
 for i in range(4):face(top,(C[i][0],C[i][1],zb),(C[(i+1)%4][0],C[(i+1)%4][1],zb),(x,y,zt))
 for f_ in [.35,.65]:
  for a in range(4):gem(x+(C[a][0]-x)*(1-f_),y+(C[a][1]-y)*(1-f_),zb+(zt-zb)*f_,.045,top)
 gem(x,y,zt+.03,.07,top)
def buttress(x,H,out=.62,w=.56,top='pinnacle',ph=1.6,cols=None):
 """stepped buttress against the wall at local x, courses of stone, weathered set-offs, a pinnacle on top"""
 cols=cols or rock;h1=H*.5;z=0
 while z<H-.05:
  hh=min(rr(.34,.44),H-z);o=out if z<h1 else out*.66;ww=w if z<h1 else w*.88
  box(x,-o/2,z+hh/2,ww,o,hh-.015,pick(cols));z+=hh
 box(x,-out*.75,h1+.05,w+.02,out*.5,.22,pick(cols),0,.55)
 if top=='pinnacle':pinnacle(x,-out*.33,H,w*.7,ph,cols=cols)
 elif top=='cap':box(x,-out*.33,H+.1,w*.95,out*.75,.22,pick(cols),0,.6)
 axis_place(x,-out/2,w,out)
def axis_place(x,y,w,d,role='post'):place(role,x,y,w,d)
def plinth(L,h,holes=(),cols=None):
 """proud base course with a chamfered top"""
 cols=cols or [shade(c,.88) for c in rock]
 ashlar(L,0,h,holes,cols,y=-.1,course=(.28,.34),w=(.6,1.0))
 for x0,x1 in spans(L,holes,h):box((x0+x1)/2,-.24,h+.04,x1-x0,.2,.1,pick(rock),0,.5)
def spans(L,holes,z):
 cut=sorted((a,b) for a,b,c_,d in holes if c_<z<=d);out=[];x=-L/2
 for a,b in cut:
  if a>x+.1:out.append((x,a))
  x=max(x,b)
 if x<L/2-.1:out.append((x,L/2))
 return out
def shade(c,k):return ''.join('%02x'%max(0,min(255,int(int(c[i:i+2],16)*k))) for i in (0,2,4))
def lantern(x,z):lamp(x,-.42,z)
def banner(x,z,c='2f4f8a',w=.55,h=1.9,emb='cross'):
 """hanging banner with a gilt rod and point, the healer's cross (or a realm emblem) in gold; waves in the game"""
 f0=cloth_begin()
 box(x,-.12,z-h/2,w,.03,h,c)
 face(c,(x-w/2,-.12,z-h),(x+w/2,-.12,z-h),(x,-.12,z-h-.32));face(c,(x+w/2,-.14,z-h),(x-w/2,-.14,z-h),(x,-.14,z-h-.32))
 for k in [-1,1]:box(x+k*(w/2-.03),-.14,z-h/2,.04,.02,h,gold)
 if emb=='cross':box(x,-.15,z-h*.5,.07,.02,h*.45,gold);box(x,-.15,z-h*.42,w*.6,.02,.07,gold)
 elif emb:gem(x,-.15,z-h*.45,.12,emb)
 cloth_end(f0,x,-.12,z,w,h+.3)
 box(x,-.14,z+.03,w+.2,.06,.06,gold);gem(x-w/2-.12,-.14,z+.03,.05,gold);gem(x+w/2+.12,-.14,z+.03,.05,gold)
 box(x,-.07,z+.03,.06,.14,.06,iron)
def pointed_door(cx,z0,w,h,orders=3,leaves=2,k=.9,studs=True,boss=True,shape='point'):
 """deep doorway: receding arch orders of stone and gold, two plank leaves fitted to the head, studs, a gilt boss"""
 P=arch_pts if shape=='point' else (lambda cx_,z_,w_,h_,k_,o:round_pts(cx_,z_,w_,h_,o))
 for i in range(orders):
  o=.22*(orders-i);ring(P(cx,z0,w,h,k,o-.22),P(cx,z0,w,h,k,o),-.06*i,-.22-.06*i,rock if i%2==0 else rock)
  if i==orders-1:ring(P(cx,z0,w,h,k,-.04),P(cx,z0,w,h,k,0),-.1,-.26,gold)
 inner=P(cx,z0,w,h,k,0);face(dark,*[(u,.02,z) for u,z in inner])
 n=8;pw=w/n
 for i in range(n):
  u=cx-w/2+(i+.5)*pw;top=max(z for (a,z) in [(p[0],p[1]) for p in inner] if True) if False else None
  # height of the head at u
  hs=[pp for pp in inner[1:-1]];zt=z0
  for a_,b_ in zip(hs,hs[1:]):
   if min(a_[0],b_[0])<=u<=max(a_[0],b_[0]):zt=a_[1]+(b_[1]-a_[1])*((u-a_[0])/((b_[0]-a_[0]) or 1))
  box(u,-.04,(z0+zt)/2-.02,pw-.02,.08,zt-z0-.06,pick(['6a4024','5c3820','73462a']))
 for zz in [z0+.55,z0+h*.42,z0+h*.7]:
  for k_ in [-1,1]:box(cx+k_*w/4,-.09,zz,w/2-.14,.03,.08,goldd)
  if studs:
   for q in np.linspace(cx-w/2+.15,cx+w/2-.15,6):gem(q,-.11,zz,.03,gold)
 box(cx,-.09,z0+h*.42,.06,.04,h*.75,goldd)
 if boss:
  cyl(cx,-.12,z0+h*.5,.001,.001,gold) if False else None
  P2=[(cx+.26*cos(t),z0+h*.48+.26*sin(t)) for t in np.linspace(0,tau,17)]
  ring([(cx+.18*cos(t),z0+h*.48+.18*sin(t)) for t in np.linspace(0,tau,17)],P2,-.08,-.14,gold)
  for a in range(8):gem(cx+.22*cos(a*pi/4),-.15,z0+h*.48+.22*sin(a*pi/4),.04,gold2)
 for k_ in [-1,1]:cyl(cx+k_*.16,-.14,z0+h*.38,.06,.03,gold,10)
 O=P(cx,z0,w,h,k,.22*orders+.04);return (cx-w/2-.22*orders-.05,cx+w/2+.22*orders+.05,z0-.1,z0+h+.22*orders+.1,O+[(O[-1][0],z0-.1),(O[0][0],z0-.1)])
def steps(cx,y0,w,top,n,depth=.38,cheek=.42,post='pinnacle',cols=None):
 """a flight of n steps from the ground up to 'top' in front of a wall at y0 (outside -y), with cheek walls"""
 cols=cols or rock;rise=top/n
 for i in range(n):
  hgt=top-i*rise;yy=y0-(i+.5)*depth
  place("step",cx,yy,w,depth,hgt)
  m=max(2,round(w/.7))
  for j in range(m):box(cx-w/2+(j+.5)*w/m,yy,hgt/2,w/m-.015,depth-.01,hgt,pick(cols))
  box(cx,yy-depth/2+.03,hgt-.03,w+.02,.08,.06,pick(cols))
 L=n*depth
 for k in [-1,1]:
  xc=cx+k*(w/2+cheek/2)
  for i in range(n):
   yy=y0-(i+.5)*depth;hgt=top-i*rise+.45
   box(xc,yy,hgt/2,cheek,depth+.01,hgt,pick(cols))
  box(xc,y0-L/2,top-rise*(n-1)/2+.5,cheek+.08,L+.1,.14,pick(cols),0,rise/depth)
  if post=='pinnacle':
   box(xc,y0-L+.2,.45,cheek+.12,.5,.9,pick(cols));pinnacle(xc,y0-L+.2,.9,.34,1.2)
  elif post=='newel':box(xc,y0-L+.2,.55,cheek+.1,.4,1.1,pick(cols));gem(xc,y0-L+.2,1.16,.14,pick(cols))
  place("wall",xc,y0-L/2,cheek,L)
def door_trigger(cx,y,name='main'):trigger(name,cx,y-.62)
def gdormer(x,y,z,w=1.3,d=1.9,hgt=1.25,s=1.35,win='point',cols=None):
 """small dormer with a stone face, a lancet and its own shingle roof, gilt finial; in the world frame at (x,y) front"""
 axis(x,y,0)
 box(0,d/2,z+hgt/2,w,d,hgt,pick(rock))
 ashlar(w,z,z+hgt,[(-w*.22,w*.22,z+.12,z+hgt+.6)],y=0,course=(.24,.3),w=(.3,.5))
 rise=s*w/2;gable_ashlar(w,z+hgt,rise,[(-w*.22,w*.22,z,z+hgt+.75)])
 if win=='point':lancet(0,z+.18,w*.38,hgt+.35,1.0,'point',.12,'blue',0,foil=False,hood=False,sill=False)
 else:lancet(0,z+.18,w*.42,hgt*.7,1,'round',.12,'plain',0,foil=False,hood=False,sill=False,gilt=False)
 axis(x,y+d/2-.1,0);roof(w+.3,d+.3,z+hgt-s*.18,s,.24)
 axis(x,y,0);gem(0,-.12,z+hgt+rise+.2,.09,gold);cyl(0,-.12,z+hgt+rise+.4,.04,.4,gold,6,.2)
 axis()
def cresting(x0,x1,y,z,step=.48,h=.32):
 box((x0+x1)/2,y,z,x1-x0,.06,.05,goldd)
 for x in np.arange(x0+step/2,x1,step):cyl(x,y,z+h/2,.05,h,gold,4,.05);gem(x,y,z+h*.42,.04,gold2)
def pyramid(x,y,zb,s,h,c,hips=None):
 C=[(x-s,y-s),(x+s,y-s),(x+s,y+s),(x-s,y+s)]
 n=max(3,int(h/.28))
 for j in range(n):   # rows of shingle-coloured faces
  t0,t1=j/n,(j+1)/n
  for i in range(4):
   a,b=C[i],C[(i+1)%4]
   p=lambda P,t:(x+(P[0]-x)*(1-t),y+(P[1]-y)*(1-t),zb+h*t)
   face(pick(c) if isinstance(c,list) else c,p(a,t0),p(b,t0),p(b,t1),p(a,t1))
 if hips:
  for P in C:beam((P[0],P[1],zb),(x,y,zb+h),.035,hips)
def chimney(cx,cy,z0,top,cw=1.0,cols=None,cap='plain',pots=0):
 cols=cols or rock;z=z0;i=0
 while z<top-.05:
  hh=rr(.27,.34)
  for side in range(4):
   n=3 if (i+side)%2 else 2;xs=np.linspace(-cw/2,cw/2,n+1)
   for a,b in zip(xs,xs[1:]):
    u,v=(a+b)/2,-cw/2+.07;w=b-a-.03;col=pick(cols)
    if side==0:box(cx+u,cy+v,z+hh/2,w,.16,hh-.03,col)
    elif side==1:box(cx-v,cy+u,z+hh/2,.16,w,hh-.03,col)
    elif side==2:box(cx-u,cy-v,z+hh/2,w,.16,hh-.03,col)
    else:box(cx+v,cy-u,z+hh/2,.16,w,hh-.03,col)
  box(cx,cy,z+hh/2,cw-.2,cw-.2,hh,pick(cols));z+=hh;i+=1
 box(cx,cy,z+.08,cw+.2,cw+.2,.16,pick(cols));box(cx,cy,z+.22,cw+.05,cw+.05,.12,pick(cols))
 for k in range(pots):
  px=cx+(k-(pots-1)/2)*.36;cyl(px,cy,z+.5,.15,.45,'b0653a',12,.85);cyl(px,cy,z+.74,.16,.06,'9a5530',12)
 fx('smoke',cx,cy,z+.8,r=.35)
 return z
# ======================================================================================================================
# FERNVALE · the gothic chapel infirmary of the painting
# ======================================================================================================================
def fernvale():
 palette(PAL['fernvale'])
 HX,HY,H,S=12.6,9.6,6.3,.86;PL=.9
 TX,TW,TP,TS=-4.3,3.4,.55,1.6         # west front cross gable (the painting's left gable)
 PX,PW,PD,PH,PS=1.0,4.6,1.9,6.9,1.7   # entrance gable: centre, width, how far out, eave, slope
 RT=H-.3+S*(HY+.6)/2                  # main ridge height
 # --- body and collision
 axis();box(0,0,H/2,HX-.3,HY-.3,H,rock[0]);place("wall",0,0,HX+.3,HY+.3)
 axis();box(TX,-HY/2-TP/2+.2,H/2,TW-.3,TP,H,rock[0]);place("wall",TX,-HY/2-TP/2,TW+.3,TP+.3)
 axis();box(PX,-HY/2-PD/2+.2,PH/2,PW-.3,PD,PH,rock[0]);place("wall",PX,-HY/2-PD/2,PW+.3,PD+.3)
 # --- main roof (ridge along x) and the two end gables (parapets)
 axis(0,0,1);roof(HY+.6,HX+.1,H-.3,S,.34)
 for sgn,a in [(1,1),(-1,3)]:
  axis(sgn*HX/2,0,a);rd=roundel(0,H+1.5,.55);gable_ashlar(HY+.2,H,S*(HY+.2)/2+.35,[rd]);coping(HY+.7,H-.12,S*(HY+.7)/2+.2,-.06,apex='pinnacle',w=.55,h=.36)
 # --- front wall (-y): the main facade between the cross gable and the entrance gable, and right of the entrance
 axis(0,-HY/2,0)
 holes=[(TX-TW/2-.05,TX+TW/2+.05,0,9),(PX-PW/2-.05,PX+PW/2+.05,0,9)]
 holes.append(lancet(-1.75,PL+1.1,.9,3.4,1.0,'point',.2,'blue',0))
 holes.append(lancet(4.6,PL+1.0,1.3,3.6,1.0,'point',.2,'blue',1))
 ashlar(HX,PL,H,holes);plinth(HX,PL,[(TX-TW/2,TX+TW/2,0,2),(PX-PW/2,PX+PW/2,0,2)])
 for x in [-2.5,PX+PW/2+.55,HX/2-.25]:buttress(x,H-.2 if abs(x)<6 else H+.2,.7,.6,'pinnacle',1.8)
 lantern(-2.95,PL+2.9);lantern(PX+PW/2+1.15,PL+2.9)
 banner(-.7,H-.6,'2f4f8a',.5,1.8)
 box(0,-.2,H-.12,HX,.3,.24,pick(rock));box(0,-.32,H-.3,HX,.12,.12,goldd)   # cornice with a gilt string
 for x in np.arange(-HX/2+.6,HX/2,0.9):
  if not any(a-.1<x<b+.1 for a,b,c_,d in holes[:2]):box(x,-.3,H-.42,.16,.28,.18,pick(rock))   # corbel table
 # --- west cross gable (the painting's left gable: big stained lancet, quatrefoil above)
 axis(TX,-HY/2-TP,0)
 h2=[lancet(0,PL+.9,1.5,4.0,1.0,'point',.24,'blue',1,False)]
 ashlar(TW,PL,H,h2);plinth(TW,PL)
 rise=TS*TW/2;gable_ashlar(TW,H,rise,[roundel(0,H+1.0,.42)])
 coping(TW+.4,H-.05,TS*(TW+.4)/2,-.06,apex='cross')
 box(0,-.2,H-.12,TW,.3,.24,pick(rock))
 axis(TX+TW/2,-HY/2-TP/2,1);ashlar(TP,PL,H,[]);axis(TX-TW/2,-HY/2-TP/2,3);ashlar(TP,PL,H,[])
 axis(TX,-HY/2-TP,0)
 for x in [-TW/2-.05,TW/2+.05]:buttress(x,H+.3,.6,.52,'pinnacle',1.9)
 D=TP+HY/2;axis(TX,-HY/2-TP+D/2-.1,0);roof(TW+.45,D+.1,H-.2,TS,.32)
 # --- entrance gable: deep pointed doorway on a flight of steps, a tall stained lancet with a gilt cross, banners
 axis(PX,-HY/2-PD,0)
 h3=[pointed_door(0,PL,1.9,3.1,3)]
 h3.append(lancet(0,PL+4.25,1.35,3.6,1.0,'point',.22,'blue',1,True,False))
 ashlar(PW,PL,PH,h3);plinth(PW,PL,[(-1.6,1.6,0,2)])
 rise=PS*PW/2;gable_ashlar(PW,PH,rise,h3[1:])
 coping(PW+.45,PH-.05,PS*(PW+.45)/2,-.06,apex='cross')
 for x in [-PW/2-.08,PW/2+.08]:buttress(x,PH+.2,.75,.6,'pinnacle',2.2)
 axis(PX,-HY/2-PD-.78,0)
 for x in [-PW/2-.08,PW/2+.08]:banner(x,PL+3.6,'2f4f8a',.46,1.75)
 axis(PX,-HY/2-PD,0)
 lantern(-1.25,PL+2.45);lantern(1.25,PL+2.45)
 door_trigger(0,0);steps(0,-.05,3.0,PL,5,.4,.42)
 for k,a in [(1,1),(-1,3)]:   # the entrance gable's sides
  axis(PX+k*PW/2,-HY/2-PD/2,a);ashlar(PD,PL,PH,[(-.4,.4,PL+1.2,PL+3.4)] if True else []);plinth(PD,PL)
  lancet(0,PL+1.3,.5,1.9,1.0,'point',.14,'blue',0,foil=False,sill=False)
 D=PD+HY/2-1.0;axis(PX,-HY/2-PD+D/2-.05,0);roof(PW+.5,D+.1,PH-.25,PS,.32)
 # --- dormers on the front slope and the flèche over the crossing
 gdormer(-1.65,-HY/2+1.4,H+.45,1.2,2.0,1.2)
 gdormer(4.5,-HY/2+1.4,H+.45,1.2,2.0,1.2)
 axis();fleche(PX,0,RT,1.55)
 # ridge cresting with gilt spikes, both sides of the flèche
 cresting(-HX/2+.3,PX-1.0,0,RT+.36);cresting(PX+1.0,HX/2-.3,0,RT+.36)
 # chimney behind the ridge, right half (the painting's tall pale stack)
 axis();chimney(4.3,1.6,H+2.0,RT+1.2,1.0,cap='plain')
 axis();pinnacle(4.3,1.6,RT+1.55,.4,1.2)
 # --- east gable (+x, lower right): the big stained lancet, buttresses, a low vent arch, the vestry annex at the back
 axis(HX/2,0,1)
 h4=[lancet(-.7,PL+.8,2.0,4.6,1.0,'point',.26,'blue',2,False)]
 h4.append(lancet(2.9,PL+.4,.7,1.4,.9,'round',.18,False,0,foil=False,gilt=False,hood=False))
 ashlar(HY,PL,H,h4+[(1.4,HY/2,0,3.9)]);plinth(HY,PL,[(1.4,HY/2,0,2)])
 for x in [-HY/2+.2,-2.4]:buttress(x,H-.1,.65,.56,'pinnacle',1.8)
 P=arch_pts(-3.3,.05,.6,.7,.6);face(dark,*[(u,-.13,z) for u,z in P]);ring(P,arch_pts(-3.3,.05,.6,.7,.6,.14),-.08,-.2,rock)   # cellar vent
 lantern(-3.3,PL+2.7)
 box(0,-.2,H-.12,HY,.3,.24,pick(rock))
 vestry(HX/2,1.4,HY/2,PL)
 # --- back (+y) and west gable (-x): finished for the turning camera
 axis(0,HY/2,2)
 hb=[lancet(x,PL+1.0,1.0,3.4,1.0,'point',.2,'blue',0) for x in [-4.0,-1.2,1.6,4.4]]
 hb.append(pointed_door(-5.4,PL,1.1,2.4,1,1,studs=False,boss=False))
 ashlar(HX,PL,H,hb);plinth(HX,PL,[(-6.0,-4.8,0,2)])
 for x in [-2.6,.2,3.0]:buttress(x,H-.2,.6,.52,'pinnacle',1.6)
 door_trigger(-5.4,0,'back');steps(-5.4,-.05,1.4,PL,3,.36,.3,'newel')
 box(0,-.2,H-.12,HX,.3,.24,pick(rock))
 gdormer(0,0,0) if False else None
 axis(-HX/2,0,3)
 hw=[lancet(x,PL+1.0,1.0,3.4,1.0,'point',.2,'blue',0) for x in [-2.2,2.2]]
 ashlar(HY,PL,H,hw);plinth(HY,PL)
 for x in [-HY/2+.2,0,HY/2-.2]:buttress(x,H-.1,.6,.52,'pinnacle',1.7)
 box(0,-.2,H-.12,HY,.3,.24,pick(rock))
 # back dormers
 axis(0,0,2);gdormer(-1.0,-HY/2+1.25,H+.75,1.3,1.9,1.25)
 axis()
def fleche(x,y,zr,s):
 """slender crossing tower: stone base with lancet openings and corner pinnacles, a tall shingled spire with gilt hips, cross"""
 zb=zr-.9;zt=zr+1.9
 box(x,y,(zb+zt)/2,s,s,zt-zb,pick(rock))
 for a in range(4):
  dx,dy=[(0,-1),(1,0),(0,1),(-1,0)][a]
  axis(x+dx*s/2,y+dy*s/2,a);ashlar(s,zb+.4,zt,[(-.3,.3,zr,zt)],course=(.24,.3),w=(.3,.5))
  lancet(0,zr+.05,.44,1.5,1.0,'point',.12,'blue',0,foil=False,hood=False,sill=False)
  box(0,-.12,zt+.05,s+.1,.16,.14,goldd)
 axis()
 for dx in [-1,1]:
  for dy in [-1,1]:pinnacle(x+dx*s/2,y+dy*s/2,zt-.2,.24,1.3)
 box(x,y,zt+.1,s+.16,s+.16,.18,pick(rock))
 pyramid(x,y,zt+.18,s*.5+.02,3.6,red,gold)
 cross(x,y,zt+3.7,1.15)
def vestry(X0,y0,y1,PL):
 """low vestry against the east gable's back half: stone, lean-to roof of the same slate, a small door, pinnacles"""
 axis();Wd=2.4;Hh=3.6;yc=(y0+y1)/2;L=y1-y0
 box(X0+Wd/2,yc,Hh/2,Wd,L,Hh,rock[0]);place("wall",X0+Wd/2,yc,Wd+.2,L+.2)
 axis(X0+Wd,yc,1);ashlar(L,PL*.6,Hh,[lancet(-.4,PL+.3,.6,1.6,1.0,'point',.14,'blue',0,foil=False,sill=False)]);plinth(L,PL*.6)
 for x in [-L/2+.1,L/2-.1]:buttress(x,Hh,.45,.42,'pinnacle',1.4)
 axis(X0+Wd/2,y1,2);ashlar(Wd,PL*.6,Hh,[]);plinth(Wd,PL*.6)
 axis(X0+Wd/2,y0,0);ashlar(Wd,PL*.6,Hh,[]);plinth(Wd,PL*.6)
 # lean-to roof: shingles sloping down to the east
 axis();sl=.42;n=8;m=int(L/.34)+1
 for i in range(n):
  u=X0+(i+.5)*(Wd+.4)/n
  for j in range(m+i%2):
   v=y0-.15+(j+.5-i%2*.5)*(L+.3)/m
   if v<y0-.17 or v>y1+.17:continue
   box(u,v,Hh+1.0-sl*(u-X0),(Wd+.4)/n+.04,(L+.3)/m-.01,.1,pick(red),-sl)
 box(X0+Wd+.3,yc,Hh+1.0-sl*(Wd+.3)-.1,.14,L+.4,.2,pick(rock))
# ======================================================================================================================
# LAKENHOLD (Chorasa, the capital) · the royal hospital: two storeys of cool grey ashlar, blue slate hips, centre loggia
# ======================================================================================================================
def quoins(x,z0,z1,cols=None,ax=1):
 """long-and-short corner stones standing proud of the wall at local x (ax = which way the long block runs)"""
 cols=cols or [shade(c,1.08) for c in rock];z=z0;i=0
 while z<z1-.05:
  hh=min(.42,z1-z);l=.75 if i%2 else .45
  box(x-ax*l/2,-.1,z+hh/2,l,.2,hh-.03,pick(cols));z+=hh;i+=1
def string(L,z,c=None,y=0,d=.26,h=.18):box(0,y-d/2,z,L,d,h,c or pick(rock))
def cupola(x,y,z,r=1.05,h=2.1,n=8):
 """octagonal bell cupola: drum of stone piers with round-arched openings, a bell, a shingled cone and a gilt ball"""
 cyl(x,y,z+.15,r+.2,.3,pick(rock),n)
 for i in range(n):
  a=(i+.5)*tau/n;px,py=x+r*cos(a),y+r*sin(a)
  box(px,py,z+.3+h/2,.28,.28,h,pick(rock))
 cyl(x,y,z+.3+h*.55,.42,.7,goldd,12,.55);cyl(x,y,z+.3+h*.2,.08,.2,iron,6)
 cyl(x,y,z+.42+h,r+.28,.24,pick(rock),n)
 cone_roof(x,y,z+.54+h,r+.32,1.9,red,6,16)
 gem(x,y,z+h+2.75,.22,gold2);cyl(x,y,z+h+3.1,.05,.6,gold,6,.3)
def lakenhold():
 palette(PAL['lakenhold'])
 HX,HY,H,FL,PL=18.0,9.0,8.2,4.3,.75
 CW,CP=6.4,2.0          # centre pavilion width, how far it stands out
 EW,EP=3.2,.6           # end pavilions
 axis();box(0,0,H/2,HX-.3,HY-.3,H,rock[0]);place("wall",0,0,HX+.3,HY+.3)
 axis();box(0,-HY/2-CP/2+.2,(H+1.3)/2,CW-.3,CP,H+1.3,rock[0]);place("wall",0,-HY/2-CP/2-.1,CW+.3,CP+.1)
 for k in [-1,1]:axis();box(k*(HX/2-EW/2),-HY/2-EP/2+.1,(H+.6)/2,EW-.2,EP,H+.6,rock[0])
 # --- roofs: main hip, pavilion hips and the centre pediment roof
 axis();hip_roof(0,0,H+.05,HX+.7,HY+.7,3.4,red,.36)
 for k in [-1,1]:hip_roof(k*(HX/2-EW/2),-HY/2+.2,H+.65,EW+.6,3.0,2.0,red,.34)
 # --- front (-y): rows of round-headed windows between the pavilions
 axis(0,-HY/2,0)
 hl=[(-HX/2-.1,-HX/2+EW+.05,0,20),(-CW/2-.05,CW/2+.05,0,20),(HX/2-EW-.05,HX/2+.1,0,20)]
 for x in [-5.6,-4.0] :pass
 for x in [-5.3,-3.95,3.95,5.3]:
  hl.append(lancet(x,PL+.9,.85,2.4,1,'round',.18,'plain',0,False,foil=False,gilt=False,hood=True))
  hl.append(lancet(x,FL+.7,.85,2.2,1,'round',.18,'plain',0,False,foil=False,gilt=False,hood=True))
 ashlar(HX,PL,H,hl,course=(.34,.44),w=(.7,1.15));plinth(HX,PL,hl[:3])
 string(HX,FL,y=-.04);box(0,-.22,H-.15,HX,.42,.3,pick(rock));box(0,-.4,H-.36,HX,.16,.14,pick(rock))
 for x in np.arange(-HX/2+.35,HX/2,.55):box(x,-.34,H-.48,.14,.22,.16,pick(rock))
 # end pavilions
 for k in [-1,1]:
  axis(k*(HX/2-EW/2),-HY/2-EP,0)
  he=[lancet(0,PL+.9,1.1,2.6,1,'round',.2,'plain',1,False,foil=False,gilt=False),lancet(0,FL+.7,1.1,2.4,1,'round',.2,'plain',1,False,foil=False,gilt=False)]
  ashlar(EW,PL,H+.6,he,course=(.34,.44),w=(.7,1.1));plinth(EW,PL)
  quoins(-EW/2+.05,PL,H+.6,ax=-1);quoins(EW/2-.05,PL,H+.6,ax=1)
  string(EW+.1,FL,y=-.04);box(0,-.22,H+.45,EW+.2,.42,.3,pick(rock))
  for s_,a in [(-1,3),(1,1)]:axis(k*(HX/2-EW/2)+s_*EW/2,-HY/2-EP/2,a);ashlar(EP,PL,H+.6,[]);plinth(EP,PL)
 # --- centre pavilion: three-arch loggia on columns, a pediment with a roundel, banners
 axis(0,-HY/2-CP,0);HP=H+1.3
 ar=[]
 for x in [-2.0,0,2.0]:
  P=round_pts(x,PL,1.55,3.0);O=round_pts(x,PL,1.55,3.0,.26);ring(P,O,0,-.3,rock);ar.append((x-1.05,x+1.05,PL,PL+3.3,O+[(O[-1][0],PL),(O[0][0],PL)]))
 for x in [-2.0+.0,0,2.0]:pass
 for x in [-2.9,-1.0,1.0,2.9]:   # columns between the arches
  cyl(x,-.25,PL+1.45,.2,2.7,pick(rock),14);cyl(x,-.25,PL+.1,.3,.2,pick(rock),8);cyl(x,-.25,PL+2.85,.3,.22,pick(rock),8)
 hu=[lancet(x,FL+.9,.95,2.3,1,'round',.2,'plain',0,False,foil=False,gilt=False) for x in [-2.0,0,2.0]]
 ashlar(CW,PL,HP,ar+hu,course=(.34,.44),w=(.7,1.1));plinth(CW,PL,[(-CW/2+.5,CW/2-.5,0,2)])
 quoins(-CW/2+.05,PL,HP,ax=-1);quoins(CW/2-.05,PL,HP,ax=1)
 string(CW+.1,FL+.05,y=-.04)
 for s_,a in [(-1,3),(1,1)]:
  axis(s_*CW/2,-HY/2-CP/2,a);hs_=[lancet(0,FL+.9,.8,2.1,1,'round',.18,'plain',0,False,foil=False,gilt=False)];ashlar(CP,PL,HP,hs_,course=(.34,.44),w=(.7,1.1));plinth(CP,PL);string(CP,FL+.05,y=-.04)
 # loggia floor and back wall (the door is under the middle arch)
 axis(0,-HY/2-CP,0)
 box(0,1.1,PL/2,CW-.6,2.2,PL,pick(rock))
 axis(0,-HY/2-.02,0);pointed_door(0,PL,1.4,2.6,1,2,shape='round')
 for x in [-2.0,2.0]:lantern(x,PL+2.2)
 axis(0,-HY/2-CP,0)
 door_trigger(0,0);steps(0,-.05,4.0,PL,4,.4,.42,'newel')
 # pediment
 rise=.55*CW/2;axis(0,-HY/2-CP,0);box(0,-.24,HP-.15,CW+.3,.48,.32,pick(rock))
 gable_ashlar(CW,HP,rise,[roundel(0,HP+1.05,.5,lobes=0)]);coping(CW+.6,HP+.05,.55*(CW+.6)/2,-.1,crockets=False,apex='ball',feet=False,w=.55,h=.3)
 axis(0,-HY/2-CP/2-.1,0);roof(CW+.4,CP+3.0,HP-.2,.55,.32)
 axis(0,-HY/2-CP-.32,0)
 for x in [-2.9,2.9]:banner(x,FL-.4,'2c4a86',.5,2.0,emb='f2c75e')
 axis();cupola(0,.3,H+3.35)
 # --- chimneys on the hip
 axis()
 for x in [-5.0,5.0]:chimney(x,1.6,H+1.2,H+4.2,.9,cols=rock)
 # --- east (+x) and west (-x) ends, back (+y)
 for a,X0,L,(winx) in [(1,HX/2,HY,[-2.4,0,2.4]),(3,-HX/2,HY,[-2.4,0,2.4])]:
  axis(X0*1,0,a);hs=[]
  for x in winx:
   hs.append(lancet(x,PL+.9,.85,2.4,1,'round',.18,'plain',0,False,foil=False,gilt=False))
   hs.append(lancet(x,FL+.7,.85,2.2,1,'round',.18,'plain',0,False,foil=False,gilt=False))
  ashlar(L,PL,H,hs,course=(.34,.44),w=(.7,1.15));plinth(L,PL);string(L,FL,y=-.04)
  box(0,-.22,H-.15,L,.42,.3,pick(rock));quoins(-L/2+.05,PL,H,ax=-1);quoins(L/2-.05,PL,H,ax=1)
 axis(0,HY/2,2);hb=[]
 for x in [-7.2,-5.4,-3.6,-1.8,1.8,3.6,5.4,7.2]:
  hb.append(lancet(x,PL+.9,.85,2.4,1,'round',.18,'plain',0,False,foil=False,gilt=False))
  hb.append(lancet(x,FL+.7,.85,2.2,1,'round',.18,'plain',0,False,foil=False,gilt=False))
 hb.append(pointed_door(0,PL,1.3,2.5,1,2,False,False,shape='round'))
 ashlar(HX,PL,H,hb,course=(.34,.44),w=(.7,1.15));plinth(HX,PL,[(-1.2,1.2,0,2)]);string(HX,FL,y=-.04)
 box(0,-.22,H-.15,HX,.42,.3,pick(rock))
 door_trigger(0,0,'back');steps(0,-.05,2.2,PL,3,.36,.3,'newel')
 axis()
# ======================================================================================================================
# WILLOWSHORE · the refugee infirmary (buildings/towns/willowshore-infirmary.webp): whitewashed timber hall, slate, wards
# ======================================================================================================================
canvas_c=['efe5cf','e9dec4','f3ead8','e4d8bc'];copper='b8743a'
def timber_wall(L,z0,z1,posts,braces=(),girts=(),c_wall=None):
 """whitewashed panels with a timber frame on the plane y=0: posts, girts, braces (x0,x1,up) between z0 and z1"""
 wallbox(0,.12,(z0+z1)/2,L,.24,z1-z0,c_wall or wall)
 box(0,-.1,z0+.08,L+.2,.24,.18,wood);box(0,-.1,z1-.08,L+.2,.24,.2,wood)
 for z in girts:box(0,-.1,z,L+.2,.22,.18,wood)
 for x in posts:box(x,-.09,(z0+z1)/2,.2,.22,z1-z0,pick([wood,dark,wood]))
 for x0,x1,up in braces:
  za,zb=(z0+.15,z0+1.1) if up else (z0+1.1,z0+.15);box((x0+x1)/2,-.07,(za+zb)/2,abs(x1-x0)+.08,.15,.18,wood,(zb-za)/(x1-x0))
def sh_win(x,z,w=.8,style='lead'):win(x,0,z,w,True,style)
def ward(x0,x1,y0,z_wall,z_out,dep):
 """canvas lean-to ward against the wall (plane y0, outside -y): posts on stone pads, a sagging canvas roof, curtains"""
 axis();L=x1-x0;xc=(x0+x1)/2;place("wall",xc,y0-dep/2,L,dep)
 for x in [x0+.1,x1-.1]:
  box(x,y0-dep+.1,.2,.5,.5,.4,pick(rock));box(x,y0-dep+.1,(z_out+.4)/2,.22,.22,z_out-.4,pick([wood,dark]))
  box(x,y0-dep/2,z_out+.1+(z_wall-z_out)/2,.2,dep,.2,wood,0,(z_wall-z_out)/dep)
 box(xc,y0-dep+.1,z_out+.08,L,.22,.2,wood);box(xc,y0-.12,z_wall,L,.24,.24,wood)
 n=10;m=5;cc=pick(canvas_c)   # canvas roof: one smooth sheet that sags between the end rafters
 def cz(i,j):return z_out+(z_wall-z_out)*(1-i/m)+.22-.25*sin(j/n*pi)*sin(min(1,(i+.3)/m)*pi*.5+.2)
 for j in range(n):
  for i in range(m):
   P=[(x0+j*L/n,y0-i*dep/m,cz(i,j)),(x0+(j+1)*L/n,y0-i*dep/m,cz(i,j+1)),(x0+(j+1)*L/n,y0-(i+1)*dep/m,cz(i+1,j+1)),(x0+j*L/n,y0-(i+1)*dep/m,cz(i+1,j))]
   face(cc,*P);face(cc,*P[::-1])
 for j in [0,n]:box(x0+j*L/n,y0-dep/2,(cz(0,j)+cz(m,j))/2+.06,.12,dep,.12,wood,0,(z_wall-z_out)/dep)
 for j in range(6):   # front curtain with folds, a scalloped valance and rope ties
  u=x0+.25+(j+.5)*(L-.5)/6
  box(u,y0-dep+.08,(z_out+.6)/2+.05,(L-.5)/6+.01,.06+.03*(j%2),z_out-.6,pick(canvas_c))
 for j in range(int(L/.6)):
  u=x0+(j+.5)*L/int(L/.6);P=[(u+.3*cos(a),z_out-.05-.16*sin(a)) for a in np.linspace(0,pi,7)]
  face(pick(canvas_c),*[(p,y0-dep-.02,q) for p,q in P])
 for x in [x0+.35,x1-.35]:cyl(x,y0-dep-.02,z_out-.7,.06,.25,'a88a5a',8);box(x,y0-dep-.03,z_out-.4,.03,.03,.55,'a88a5a')
 for x in [x0+.1,x1-.1]:pass
 axis(xc,y0-dep+.12,0);ashlar(L-.4,0,.55,[],course=(.25,.3),w=(.4,.7));box(0,.0,.6,L-.3,.3,.1,pick(rock));axis()
def willowshore():
 palette(PAL['willowshore'])
 HX,HY,H,FL,S,PL=14.0,7.6,4.7,2.95,.8,.6
 axis();box(0,0,H/2,HX-.3,HY-.3,H,wall);place("wall",0,0,HX+.3,HY+.3)
 RT=H-.3+S*(HY+.8)/2
 axis(0,0,1);roof(HY+.8,HX+.6,H-.3,S,.36)
 for a,X0 in [(1,HX/2),(3,-HX/2)]:axis(X0,0,a);pgable(HY,H,S*HY/2)
 # --- front (-y): plinth, ground frame, upper frame, windows; three canvas wards along it
 axis(0,-HY/2,0)
 ashlar(HX,0,PL,[],course=(.25,.32));
 timber_wall(HX,PL,FL,[-HX/2,-4.6,-2.4,-.2,2.0,4.4,HX/2],[(-4.6,-3.8,1),(4.4,3.6,1)])
 timber_wall(HX,FL,H,[-HX/2,-5.4,-3.6,-1.6,.6,2.6,4.6,HX/2],[(-5.4,-4.8,1),(4.6,5.2,1),(-1.6,-1.0,1),(.6,1.2,0)])
 for x in [-4.5,-1.1,2.3,5.6]:sh_win(x,FL+.85,.72,'roof')
 for x in [-5.6,-2.6,.4]:pass
 axis(0,-HY/2-.02,0);box(0,-.2,H-.28,HX+.4,.16,.16,copper)
 for x in [-6.6,6.6]:cyl(x,-.3,(H-.4)/2+.2,.07,H-.4,copper,8)
 for i,(x0,x1) in enumerate([(-6.6,-3.0),(-3.0,.6),(.6,4.2)]):ward(x0,x1,-HY/2,FL-.1,2.15,2.7)
 axis(5.6,-HY/2,0);sh_win(0,PL+1.4,.85)
 # --- east gable (+x): the entrance porch with its own gable, arched double door, lanterns, steps
 axis(HX/2,0,1)
 ashlar(HY,0,PL,[],course=(.25,.32))
 timber_wall(HY,PL,FL,[-HY/2,-2.0,2.0,HY/2],[(-2.0,-2.8,1),(2.0,2.8,1)])
 timber_wall(HY,FL,H,[-HY/2,-1.8,-.4,.4,1.8,HY/2],[(-1.8,-1.2,1),(1.8,1.2,1)])
 sh_win(-2.9,PL+1.4,.8);sh_win(2.9,PL+1.4,.8)
 sh_win(0,H+.95,.62,'roof')
 box(0,-.1,H+.05,HY+.2,.22,.22,wood);box(0,-.1,H+S*HY/4,.2,.2,S*HY/2-.3,wood)
 for k in [-1,1]:box(k*HY/4,-.12,H+S*HY/4,HY/2,.2,.2,wood,-k*S)
 PW,PD,PH,PS=3.8,1.9,3.6,1.0
 axis(HX/2+PD/2,0,0);box(0,0,PH/2,PD-.2,PW-.3,PH,wall);place("wall",0,0,PD+.1,PW+.3)
 axis(HX/2+PD,0,1)
 ashlar(PW,0,PL+.35,[(-1.0,1.0,0,4)],course=(.25,.32))
 P=round_pts(0,PL,1.7,2.65);O=round_pts(0,PL,1.7,2.65,.3);ring(P,O,0,-.24,rock)
 face(dark,*[(u,.02,z) for u,z in P])
 for i in range(8):
  u=-.85+(i+.5)*1.7/8;zt=PL+2.65-.85+sqrt(max(0,.85**2-u*u))
  box(u,-.04,(PL+zt)/2,1.7/8-.02,.08,zt-PL-.05,pick([oak,'8c5a32','9a6638']))
 for z in [PL+.6,PL+1.6]:
  for k in [-1,1]:box(k*.42,-.1,z,.7,.03,.09,iron)
 for k in [-1,1]:cyl(k*.18,-.12,PL+1.2,.07,.03,brass,10)
 timber_wall(PW,PL+.35,PH,[-PW/2,PW/2],[]) if False else None
 for k in [-1,1]:
  box(k*(PW/2-.35),-.08,(PL+PH)/2,.7,.16,PH-PL,wall);box(k*(PW/2-.05),-.1,(PL+PH)/2,.2,.22,PH-PL,wood)
 box(0,-.1,PH-.1,PW+.2,.22,.2,wood);box(0,-.08,PH-.45,PW-.4,.16,.5,wall)
 pgable(PW,PH,PS*PW/2)
 box(0,-.1,PH+PS*PW/4,.2,.2,PS*PW/2-.3,wood)
 for k in [-1,1]:box(k*PW/4,-.12,PH+PS*PW/4,PW/2,.2,.2,wood,-k*PS);box(k*PW*.3,-.1,PH+PS*PW*.11,.18,.2,PS*PW*.2,wood)
 lamp(-1.35,-.45,PL+2.2);lamp(1.35,-.45,PL+2.2)
 door_trigger(0,0);steps(0,-.05,2.2,PL,3,.36,.32,'newel')
 for k,a in [(-1,0),(1,2)]:
  axis(HX/2+PD/2,k*PW/2,a);timber_wall(PD,PL,PH,[-PD/2,PD/2],[]);ashlar(PD,0,PL,[],course=(.25,.32))
 axis(HX/2+PD/2+.2,0,1);roof(PW+.6,PD+.9,PH-.25,PS,.32)
 # --- back (+y) and west gable (-x)
 axis(0,HY/2,2)
 ashlar(HX,0,PL,[(-5.0,-3.6,0,3)],course=(.25,.32))
 timber_wall(HX,PL,FL,[-HX/2,-3.0,0,3.0,HX/2],[(-3.0,-2.2,1),(3.0,2.2,1)])
 timber_wall(HX,FL,H,[-HX/2,-4.0,-1.4,1.4,4.0,HX/2],[(-4.0,-3.4,1),(4.0,3.4,1)])
 for x in [-1.5,1.5,5.0]:sh_win(x,PL+1.4,.8)
 for x in [-5.0,-2.5,0,2.5,5.0]:sh_win(x,FL+.85,.7,'roof')
 axis(-4.3,HY/2,2);door(0,0,True,-1.3);site['doors'][-1]['role']='back'
 axis(-HX/2,0,3)
 ashlar(HY,0,PL,[],course=(.25,.32))
 timber_wall(HY,PL,FL,[-HY/2,0,HY/2],[(0,-.8,1),(0,.8,1)])
 timber_wall(HY,FL,H,[-HY/2,-1.6,1.6,HY/2],[])
 for x in [-2.2,2.2]:sh_win(x,PL+1.4,.8);sh_win(x,FL+.85,.7,'roof')
 sh_win(0,H+.95,.62,'roof');box(0,-.1,H+.05,HY+.2,.22,.22,wood)
 for k in [-1,1]:box(k*HY/4,-.12,H+S*HY/4,HY/2,.2,.2,wood,-k*S)
 # --- dormers on the front slope, chimneys
 for x in [-2.3,2.6]:
  axis(x,-HY/2+1.55,0);dormer(0,0,H+.15,'roof');axis(x,-HY/2+1.55,0);roof(2.2,2.3,H+.15+1.32-.95*.4,.95,.3)
 axis()
 for x,y in [(-3.0,.4),(4.4,.4)]:chimney(x,y,H+1.5,RT+1.5,1.0,pots=2)
 box(0,0,RT+.38,HX+.7,.3,.26,pick(RIDGE))
 axis()
# ======================================================================================================================
# NORTHGATE (Miernul pass) · the garrison infirmary: low thick grey stone, a very steep dark slate roof, end chimneys
# ======================================================================================================================
def grille_win(cx,z0,w=.75,h=1.0):
 """small deep window: thick stone surround and lintel, warm glass, iron bars"""
 face(light,*[(cx-w/2,-.0,z0),(cx+w/2,-.0,z0),(cx+w/2,-.0,z0+h),(cx-w/2,-.0,z0+h)])
 for k in [-1,1]:
  for i in range(3):box(cx+k*(w/2+.17),-.12,z0+(i+.5)*h/3,.34+.1*(i%2),.3,h/3-.02,pick(rock))
 box(cx,-.14,z0+h+.2,w+.9,.34,.4,pick(rock));box(cx,-.18,z0-.1,w+.6,.4,.18,pick(rock))
 for u in np.linspace(cx-w/2+.15,cx+w/2-.15,3):box(u,-.06,z0+h/2,.04,.04,h,iron)
 for z in [z0+h*.35,z0+h*.7]:box(cx,-.06,z,w,.04,.04,iron)
 return (cx-w/2-.4,cx+w/2+.4,z0-.2,z0+h+.42)
def northgate():
 palette(PAL['northgate'])
 HX,HY,H,S,PL=15.0,8.0,3.7,1.55,.45
 RT=H-.3+S*(HY+.7)/2
 axis();box(0,0,H/2,HX-.4,HY-.4,H,rock[0]);place("wall",0,0,HX+.4,HY+.4)
 axis(0,0,1);roof(HY+.7,HX-.1,H-.3,S,.34)
 # parapet gables with built-in end chimneys
 for sgn,a in [(1,1),(-1,3)]:
  axis(sgn*HX/2,0,a)
  hs=[grille_win(0,PL+1.0,.7,1.0),grille_win(0,H+1.4,.55,.8)]
  ashlar(HY,0,H,hs[:1],course=(.32,.42),w=(.6,1.05));gable_ashlar(HY+.3,H,S*(HY+.3)/2+.3,hs[1:])
  coping(HY+.8,H-.15,S*(HY+.8)/2+.2,-.08,crockets=False,apex=None,feet=True,w=.62,h=.4)
  for x in [-HY/2+.05,HY/2-.05]:
   z=0
   while z<H:hh=min(.42,H-z);box(x,-.12,z+hh/2,.7,.3,hh-.03,pick(rock));z+=hh
 for sgn in [1,-1]:axis();chimney(sgn*(HX/2-.55),0,H+2.0,RT+1.4,1.3,pots=0)
 # front (-y): heavy round-arched door under a stone hood, grille windows, dormers, a realm banner
 axis(0,-HY/2,0)
 hf=[grille_win(x,PL+1.0) for x in [-5.6,-3.4,3.0,5.4]]
 P=round_pts(0,PL,1.6,2.5);O=round_pts(0,PL,1.6,2.5,.38);hf.append((-1.3,1.3,0,PL+2.9,O+[(O[-1][0],0),(O[0][0],0)]))
 ashlar(HX,0,H,hf,course=(.32,.42),w=(.6,1.05))
 ring(P,O,0,-.3,rock);face(dark,*[(u,.02,z) for u,z in P])
 for i in range(7):
  u=-.8+(i+.5)*1.6/7;zt=PL+2.5-.8+sqrt(max(0,.8**2-u*u))
  box(u,-.04,(PL+zt)/2,1.6/7-.02,.08,zt-PL-.05,pick([oak,dark,'5a3c28']))
 for z in [PL+.5,PL+1.3,PL+2.0]:box(0,-.1,z,1.55,.04,.12,iron)
 for i in range(5):gem(-.6+i*.3,-.12,PL+1.3,.04,iron)
 cyl(.45,-.12,PL+1.15,.1,.03,iron,10)
 # gabled stone hood on brackets over the door
 axis(0,-HY/2-.6,0);roof(2.6,1.3,PL+2.95,.9,.28);axis(0,-HY/2-1.2,0);gable_ashlar(2.4,PL+2.95,1.0,[]) if False else None
 axis(0,-HY/2,0)
 for k in [-1,1]:box(k*1.15,-.45,PL+2.7,.3,.9,.3,pick(rock),0,0);box(k*1.15,-.3,PL+2.35,.26,.5,.5,pick(rock),0,-.6)
 box(0,-.15,H-.1,HX,.32,.22,pick(rock))
 for k in [-1,1]:
  z=0
  while z<H:hh=min(.42,H-z);box(k*(HX/2-.05),-.12,z+hh/2,.75,.3,hh-.03,pick(rock));z+=hh
 lantern(-1.7,PL+2.2);banner(1.9,H-.25,'6e2a2a',.55,1.8,emb='c9ccd2')
 door_trigger(0,0);steps(0,-.05,2.0,PL,2,.4,.3,None)
 # dormers: stone faced, slate roofs
 for x in [-4.4,4.4]:gdormer(x,-HY/2-.42,H-.3,1.2,2.6,1.15,1.45,'round')
 # back (+y) with a plank back door, west/east done above
 axis(0,HY/2,2)
 hb=[grille_win(x,PL+1.0) for x in [-5.0,-2.5,2.5,5.0]]
 hb.append((-.7,.7,0,PL+2.3))
 ashlar(HX,0,H,hb,course=(.32,.42),w=(.6,1.05));box(0,-.15,H-.1,HX,.32,.22,pick(rock))
 box(0,-.1,(PL+2.2)/2,1.2,.1,2.2-PL+.4,pick(rock));
 for i in range(5):box(-.4+i*.2,-.17,PL+.95,.18,.06,1.9,pick([oak,dark]))
 door_trigger(0,0,'back');steps(0,-.05,1.4,PL,2,.36,.25,None)
 for x in [-HX/2+.05,HX/2-.05]:
  z=0
  while z<H:hh=min(.42,H-z);box(x,-.12,z+hh/2,.75,.3,hh-.03,pick(rock));z+=hh
 # open stretcher shed against the east gable: posts, slate lean-to, stretchers on racks, a firewood stack
 axis();X0=HX/2;Wd,L=2.6,5.4;Hh=2.9
 for y in [-L/2,0,L/2]:
  box(X0+Wd,y,.12,.42,.42,.24,pick(rock));box(X0+Wd,y,(Hh+.2)/2,.24,.24,Hh-.2,pick([wood,dark]));place("post",X0+Wd,y,.3,.3)
  box(X0+Wd/2,y,Hh+.35,Wd+.3,.2,.2,wood,-.32)
 box(X0+Wd,0,Hh,.24,L+.3,.24,wood);box(X0+.15,0,Hh+.8,.26,L+.3,.24,wood)
 sl=.32;n=8;m=int(L/.34)+1
 for i in range(n):
  u=X0+(i+.5)*(Wd+.5)/n
  for j in range(m+i%2):
   v=-L/2-.25+(j+.5-i%2*.5)*(L+.5)/m
   if abs(v)>L/2+.27:continue
   box(u,v,Hh+1.05-sl*(u-X0),(Wd+.5)/n+.04,(L+.5)/m-.01,.1,pick(red),-sl)
 for z in [.55,1.35]:   # rack with two stretchers each level
  for y in [-1.4,1.3]:
   box(X0+.9,y,z,1.5,.06,.06,wood);
   for k in [-1,1]:box(X0+.9+k*.7,y,z/2,.06,.06,z,wood)
   box(X0+.9,y,z+.06,1.4,.62,.04,'b8a888');
   for k in [-1,1]:box(X0+.9,y+k*.3,z+.08,2.0,.05,.05,oak)
 for i in range(4):
  for j in range(6-i):cyl(X0+Wd-.5,-2.2+j*.3+i*.15,.15+i*.27,.13,1.0,'6e4a30',8) if False else st.hlog(X0+Wd-.55,-2.4+j*.29+i*.145,.15+i*.26,.13,.9,ax='x')
 place("wood",X0+Wd-.55,-1.6,1.0,1.9)
 place("rack",X0+.9,0,1.6,3.4)
 axis()
# ======================================================================================================================
# NIRASA (lake-state capital, harbour) · the harbour clinic on piles: white plaster, blue timber, plank deck, verandah
# ======================================================================================================================
blue_t='3f6488';blue_t2='35587a';blue_s='4f7aa2'
def blue_win(x,z,w=.8,style='roof'):
 n0=len(C);win(x,0,z,w,True,style)
 SH={'707640':blue_s,'565f30':blue_t,'808144':'5f8ab0','465025':blue_t2}
 for i in range(n0,len(C)):C[i]=SH.get(C[i],C[i])
def rails(x0,x1,z,gap=None):
 """verandah rail along x from x0 to x1 at deck level z (plane y=0): posts, top and bottom rails, square balusters"""
 L=x1-x0;xc=(x0+x1)/2
 box(xc,0,z+1.0,L,.12,.1,blue_t);box(xc,0,z+.18,L,.08,.08,blue_t)
 for x in np.arange(x0+.12,x1,.16):
  if gap and gap[0]<x<gap[1]:continue
  box(x,0,z+.6,.05,.05,.82,'eef0ec')
def nirasa():
 palette(PAL['nirasa'])
 DX,DY,DH=14.0,10.6,1.5;HX,HY,H,YC=9.4,6.2,3.4,1.0
 axis();place("wall",0,0,DX+.2,DY+.2)
 # piles with stone feet, bracing, deck beams and planks
 for x in np.linspace(-DX/2+.2,DX/2-.2,7):
  for y in np.linspace(-DY/2+.2,DY/2-.2,5):
   cyl(x,y,.12,.28,.24,pick(rock),8);cyl(x,y,(DH)/2,.16,DH,pick([wood,dark]),10)
 for y in np.linspace(-DY/2+.2,DY/2-.2,5):box(0,y,DH-.22,DX,.22,.26,wood)
 for x in np.linspace(-DX/2+.2,DX/2-.2,7):
  box(x,0,DH-.42,.2,DY,.22,dark)
  if abs(x)>1:beam((x,-DY/2+.2,.3),(x,-DY/2+2.8,DH-.5),.05,dark)
 for k in [-1,1]:
  for x in np.linspace(-DX/2+.2,DX/2-2.3,6):beam((x,k*(DY/2-.2),.3),(x+2.2,k*(DY/2-.2),DH-.5),.05,dark)
 for i in range(int(DX/.3)):
  x=-DX/2+(i+.5)*DX/int(DX/.3);box(x,0,DH-.04,DX/int(DX/.3)-.025,DY,.08,pick([oak,'b08a60','a07a52','8c6844']))
 box(0,-DY/2-.02,DH-.12,DX+.1,.1,.26,wood);box(0,DY/2+.02,DH-.12,DX+.1,.1,.26,wood)
 for k in [-1,1]:box(k*(DX/2+.02),0,DH-.12,.1,DY+.1,.26,wood)
 # the house on the deck: plaster panels in a blue painted frame
 z0=DH
 for a,(cx,cy),L in [(0,(0,YC-HY/2),HX),(1,(HX/2,YC),HY),(2,(0,YC+HY/2),HX),(3,(-HX/2,YC),HY)]:
  axis(cx,cy,a)
  wallbox(0,.12,z0+H/2,L,.24,H,'f4f1ea')
  box(0,-.1,z0+.1,L+.2,.22,.2,blue_t);box(0,-.1,z0+H-.1,L+.2,.22,.22,blue_t);box(0,-.1,z0+1.05,L+.2,.18,.12,blue_t2)
  for x in np.linspace(-L/2,L/2,int(L/1.6)+1):box(x,-.09,z0+H/2,.18,.2,H,blue_t)
 axis(0,YC-HY/2,0)
 for x in [-3.2,-1.6,1.6,3.2]:blue_win(x,z0+1.75,.75)
 # double door, painted blue, a fanlight, two lamps, a herb wreath
 box(0,-.05,z0+1.15,1.5,.1,2.3,blue_t2)
 for i in range(6):box(-.62+i*.25,-.12,z0+1.1,.22,.06,2.1,pick([blue_s,blue_t,'567fa6']))
 P=round_pts(0,z0+2.2,1.3,.65);face(light,*[(u,-.08,z) for u,z in P]);ring(P,round_pts(0,z0+2.2,1.3,.65,.14),-.02,-.16,'f4f1ea')
 for k in [-1,1]:cyl(k*.2,-.16,z0+1.1,.06,.03,brass,10)
 lamp(-1.05,-.45,z0+2.05);lamp(1.05,-.45,z0+2.05)
 cyl(0,-.15,z0+2.5,.001,.001,'6a8a3a') if False else None
 axis(HX/2,YC,1)
 for x in [-1.6,1.6]:blue_win(x,z0+1.75,.75)
 axis(0,YC+HY/2,2)
 for x in [-3.0,0,3.0]:blue_win(x,z0+1.75,.75)
 axis(-HX/2,YC,3)
 for x in [-1.6,1.6]:blue_win(x,z0+1.75,.75)
 # deep hipped roof over the house and the verandah, posts at the eave line, the lookout on top
 axis();RW,RD=HX+3.4,HY+3.2;SL=.62;YR=YC-.3
 axis(0,YR,1);roof(RD,RW,z0+H-.15,SL,.34);RTn=z0+H-.15+SL*RD/2
 for k,a in [(1,1),(-1,3)]:   # open gables over the side verandahs: plaster, blue frame, carved bargeboard drops
  axis(k*RW/2-k*.25,YR,a);pgable(RD-.4,z0+H-.05,SL*(RD-.4)/2-.1,c='f4f1ea')
  box(0,-.1,z0+H,RD-.2,.22,.2,blue_t);box(0,-.1,z0+H+SL*RD/4,.18,.2,SL*RD/2-.4,blue_t)
  for x in np.linspace(-RD/2+.6,RD/2-.6,7):box(x,-.14,z0+H-.25,.08,.06,.4,blue_s);gem(x,-.14,z0+H-.48,.06,blue_s)
  roundel(0,z0+H+.95,.32,-.0,lobes=0)
 axis()
 for x in np.linspace(-RW/2+.35,RW/2-.35,6):
  for y in [YR-RD/2+.4,YR+RD/2-.4]:box(x,y,z0+H/2,.2,.2,H,blue_t);place("post",x,y,.25,.25);box(x,y,z0+H-.35,.5,.12,.12,blue_t2,0,0)
 for y in [YR-RD/2+.4,YR+RD/2-.4]:box(0,y,z0+H-.12,RW-.5,.22,.22,blue_t2)
 for x in np.arange(-RW/2+.8,RW/2-.6,.55):   # hanging herb bundles under the front eave
  if abs(x)<1.2:continue
  yb=YR-RD/2+.55;box(x,yb,z0+H-.4,.02,.02,.3,'8a6a3c');cyl(x,yb,z0+H-.75,.1,.42,pick(['7a9a4a','8aa85a','9a8a4a','6a8a3a']),7,.4)
 # things on the deck: benches under the front windows, water jars, potted herbs, a rope coil
 for x in [-3.2,3.0]:
  box(x,YC-HY/2-.45,z0+.45,1.6,.42,.08,oak)
  for k in [-1,1]:box(x+k*.7,YC-HY/2-.45,z0+.22,.08,.38,.44,wood)
 for x,y in [(-5.8,-3.6),(-5.4,-4.0),(5.6,-3.8),(6.0,-3.4),(5.9,2.0)]:cyl(x,y,z0+.32,.22,.6,pick(['b0653a','a85a30','c07a4a']),12,.7);cyl(x,y,z0+.65,.13,.08,'9a5530',12)
 for x,y in [(-6.2,-1.0),(-6.2,1.4),(6.2,-1.2)]:cyl(x,y,z0+.2,.24,.4,'b0653a',12,1.2);flowers(x,y,z0+.5,.4)
 for i in range(5):cyl(4.6,-4.4,z0+.05+i*.05,.32-.02*i,.05,'c9b48a',14,1)
 zc=RTn-.9;box(0,YC-.3,zc+.6,1.7,1.7,1.4,'f4f1ea')
 for a in range(4):
  dx,dy=[(0,-1),(1,0),(0,1),(-1,0)][a];axis(dx*.85,YC-.3+dy*.85,a);blue_win(0,zc+.75,.6)
  for x in [-.85,.85]:box(x,-.06,zc+.6,.14,.14,1.4,blue_t)
 axis();hip_roof(0,YC-.3,zc+1.32,2.4,2.4,1.1,red,.3);cyl(0,YC-.3,zc+2.6,.04,.5,iron,6);gem(0,YC-.3,zc+2.85,.09,blue_s)
 # verandah rails round the deck edge, the stair down the front, a ladder stair at the back
 axis(0,-DY/2+.08,0);rails(-DX/2,DX/2,DH,gap=(-1.0,1.0))
 axis(DX/2-.08,0,1);rails(-DY/2,DY/2,DH);axis(-DX/2+.08,0,3);rails(-DY/2,DY/2,DH)
 axis(0,DY/2-.08,2);rails(-DX/2,DX/2,DH,gap=(2.2,3.6))
 for x in [-DX/2,DX/2]:
  for y in [-DY/2,DY/2]:axis();box(x,y,DH+.55,.18,.18,1.1,blue_t2);gem(x,y,DH+1.14,.1,blue_s)
 axis(0,-DY/2,0);door_trigger(0,0);steps(0,-.02,1.8,DH,6,.32,.14,'newel',[oak,'a07a52','8c6844'])
 axis(-2.9,DY/2,2);door_trigger(0,0,'back');steps(0,-.02,1.2,DH,6,.3,.12,None,[oak,'a07a52'])
 axis()
# ======================================================================================================================
# yard props · each its own small asset (healer-<town>-<prop>), placed by the plot's yard list
# ======================================================================================================================
water_c='6f9fb4'
def p_sign(board='2f4f8a',post='stone',emb='cross',w=1.1,h=.8,frame=None):
 """standing sign by the path: a post (stone pier / timber / iron), a board with the healer's mark"""
 axis();place("sign",0,0,.35)
 if post=='stone':
  for i in range(4):box(0,0,.15+i*.3,.36 if i%2 else .32,.32 if i%2 else .36,.28,pick(rock))
  pinnacle(0,0,2.25,.3,1.0);zb=1.7
  for k in [-1,1]:box(k*(w/2+.02),0,zb,.1,.1,h+.2,goldd);box(k*.25,0,zb+h/2+.12,.04,.04,.25,gold)
 elif post=='iron':
  cyl(0,0,1.2,.05,2.4,iron,8);box(.0,0,2.3,w+.3,.06,.06,iron);gem(w/2+.15,0,2.3,.06,iron);zb=1.75
  for k in [-1,1]:box(k*w*.35,0,2.12,.02,.02,.3,iron)
 else:
  for k in [-1,1]:box(k*(w/2+.06),0,1.05,.14,.14,2.1,pick([wood,dark]));gem(k*(w/2+.06),0,2.14,.09,oak)
  zb=1.45;box(0,0,zb+h/2+.12,w+.4,.16,.12,wood)
 box(0,0,zb,w,.08,h,board);box(0,0,zb,w+.08,.1,h+.08,frame or (gold if post=='stone' else oak)) if False else None
 for k in [-1,1]:box(0,k*.045,zb+h/2,w+.08,.03,.06,frame or (gold if post=='stone' else oak));box(0,k*.045,zb-h/2,w+.08,.03,.06,frame or (gold if post=='stone' else oak))
 for k in [-1,1]:
  for s_ in [-1,1]:box(s_*(w/2),k*.045,zb,.06,.03,h,frame or (gold if post=='stone' else oak))
  c=gold2 if post=='stone' else 'efe6cf'
  if emb=='cross':box(0,k*.05,zb,.1,.02,h*.6,c);box(0,k*.05,zb+.03,h*.55,.02,.1,c)
  elif emb=='leaf':
   box(0,k*.05,zb-.02,.04,.02,h*.6,c)
   for i,(dx,dz) in enumerate([(-.1,.12),(.1,.04),(-.1,-.06),(.1,-.14),(0,.22)]):gem(dx,k*.06,zb+dz,.07,c)
  else:gem(0,k*.06,zb,.15,c)
def herb_planter():
 """Fernvale: raised stone bed with lavender, sage and a small clipped bay"""
 axis();place("bed",0,0,1.9,.95)
 for k in [-1,1]:
  for i in range(4):box(-.7+i*.47,k*.42,.24,.45,.16,.48,pick(rock))
  box(k*.88,0,.24,.16,.98,.48,pick(rock))
 box(0,0,.5,2.0,1.0,.08,pick(rock));box(0,0,.42,1.62,.7,.1,'5a3a22')
 for i in range(9):
  x=-.65+i*.16
  for j in range(5):cyl(x,rr(-.25,.25),.6+rr(0,.15),.015,.3,'5e7a3a',4,.3);gem(x+rr(-.04,.04),rr(-.25,.25),.8+rr(0,.12),.045,pick(['8a6ac8','9a7ad8','7a5ab8']))
 flowers(.55,0,.6,.5);flowers(.62,.1,.75,.35)
def stone_bench():
 axis();place("bench",0,0,1.7,.6)
 for x in [-.6,.6]:box(x,0,.22,.32,.5,.44,pick(rock));box(x,0,.04,.4,.58,.08,pick(rock))
 box(0,0,.5,1.7,.56,.14,pick(rock));box(0,.22,.82,1.6,.12,.5,pick(rock))
 for x in [-.8,.8]:box(x,.22,1.08,.14,.14,.1,pick(rock));gem(x,.22,1.16,.06,gold)
def basin():
 """stone basin on a pedestal for washing hands at the door, with water"""
 axis();place("basin",0,0,.6)
 cyl(0,0,.06,.45,.12,pick(rock),12);cyl(0,0,.45,.18,.7,pick(rock),10,.8);cyl(0,0,.86,.55,.2,pick(rock),16,1.25)
 cyl(0,0,.97,.62,.04,pick(rock),18);cyl(0,0,.96,.55,.02,water_c,18)
 cyl(0,0,1.25,.06,.5,pick(rock),8);gem(0,0,1.52,.1,gold)
def stretcher_cart():
 """Lakenhold: two-wheeled handcart with a canvas litter, a folded blanket, blue pennant"""
 axis();place("cart",0,0,2.2,1.1)
 for k in [-1,1]:st.spoked_wheel(0,k*.62,.55,.55,.1,10,'y')
 box(0,0,.7,1.8,1.1,.08,oak);box(0,0,.76,1.7,.95,.06,'d8ccb0')
 for k in [-1,1]:box(0,k*.53,.85,1.9,.07,.25,wood);beam((.9,k*.45,.75),(1.9,k*.35,.55),.04,wood)
 box(.55,0,.86,.5,.8,.12,'5a6e9a');box(-.4,0,.84,.36,.5,.08,'efe8d8')
 beam((-.85,-.45,.8),(-.85,-.45,1.9),.02,iron);box(-.85,-.32,1.75,.02,.25,.18,'2c4a86')
 box(1.9,-.35,.3,.06,.06,.55,wood);box(1.9,.35,.3,.06,.06,.55,wood)
def bay_tub():
 axis();place("tub",0,0,.5)
 for i in range(12):
  a=i*tau/12;box(.42*cos(a),.42*sin(a),.3,.2,.06,.6,pick([oak,wood]),0) if False else None
 cyl(0,0,.32,.45,.64,oak,12,1.1);for_=None
 for z in [.12,.52]:cyl(0,0,z,.48,.05,iron,14)
 cyl(0,0,.66,.42,.04,'5a3a22',12);cyl(0,0,1.0,.05,.7,wood,6)
 for i in range(7):a=i*tau/7;flowers(.25*cos(a),.25*sin(a),1.5+.1*sin(i),.55)
 flowers(0,0,1.8,.55);flowers(0,0,1.35,.6)
def trough():
 """long stone horse-and-hands trough with a lion spout pillar"""
 axis();place("trough",0,0,2.4,.8)
 for k in [-1,1]:box(0,k*.34,.35,2.4,.14,.7,pick(rock));box(k*1.14,0,.35,.14,.8,.7,pick(rock))
 box(0,0,.08,2.4,.8,.16,pick(rock));box(0,0,.62,2.15,.55,.02,water_c)
 box(-1.0,.5,.8,.45,.32,1.6,pick(rock));cyl(-1.0,.3,1.15,.06,.25,goldd,8);gem(-1.0,.5,1.68,.16,pick(rock))
 fx('fall',-1.0,.18,1.1,v=(0,-.6,0),g=4,z1=.62)
def laundry_line():
 """Willowshore: two posts, a rope and clean sheets drying (they sway in the game)"""
 axis();place("post",-1.9,0,.2);place("post",1.9,0,.2)
 for x in [-1.9,1.9]:box(x,0,1.15,.14,.14,2.3,pick([wood,dark]));box(x,0,2.25,.5,.1,.1,wood)
 for k in [-1,1]:beam((-1.9,k*.2,2.24),(1.9,k*.2,2.24),.012,'c9b48a',6)
 for i,(x,w,h) in enumerate([(-1.25,.9,1.2),(-.15,1.0,1.35),(.95,.85,1.05)]):
  f0=cloth_begin();c=pick(['f4efe2','eae4d4','f0ead8'])
  for j in range(4):box(x-w/2+(j+.5)*w/4,(-.2 if i%2 else .2),2.22-h/2,w/4+.01,.02+.03*(j%2),h,c)
  cloth_end(f0,x,(-.2 if i%2 else .2),2.22,w,h)
  for q in [x-w/2+.05,x+w/2-.05]:box(q,(-.2 if i%2 else .2),2.25,.04,.05,.08,oak)
def wash_tub():
 axis();place("tub",0,0,.65)
 cyl(0,0,.25,.55,.5,oak,16,1.12)
 for z in [.1,.42]:cyl(0,0,z,.6,.05,iron,16)
 cyl(0,0,.47,.55,.03,'a8c0c8',16)
 box(.2,.1,.6,.35,.06,.6,wood,0,.4);for_=[box(.2,.06,.45+i*.06,.3,.02,.02,'8a8a8a') for i in range(5)]
 st.bucket(.85,-.2,0);box(-.75,.2,.15,.5,.4,.3,'e8e0cc')
def cot_stack():
 """crates of folded blankets and a stack of camp cots for the wards"""
 axis();place("crate",0,0,1.8,1.0)
 crate(-.5,0,0,.8);crate(-.5,0,.64,.7,0)
 for i in range(4):box(-.5,0,1.2+i*.08,.6,.6,.08,pick(['b85a4a','5a6e9a','c9a24a','efe8d8']))
 for i in range(4):
  z=.08+i*.18;box(.45,0,z+.08,1.0,.75,.05,'d8ccb0')
  for k in [-1,1]:box(.45,k*.36,z+.08,1.05,.05,.07,oak)
  for k in [-1,1]:box(.45+k*.45,0,z,.05,.75,.12,wood)
def supply_sled():
 """Northgate: a heavy sled of supply crates and medicine chests, lashed under a tarp"""
 axis();place("sled",0,0,2.3,1.2)
 for k in [-1,1]:
  box(0,k*.5,.08,2.0,.1,.12,oak)
  P=[(1.0+.25*sin(a),k*.5,.08+.3*(1-cos(a))) for a in np.linspace(0,pi/2,6)]
  for a,b in zip(P,P[1:]):beam(a,b,.05,oak)
  for x in [-.8,0,.8]:box(x,k*.5,.22,.08,.08,.28,wood)
 box(0,0,.38,1.9,1.1,.08,wood)
 crate(-.45,0,.42,.7);crate(.35,-.2,.42,.55,0);crate(.35,.28,.42,.45,0)
 box(-.4,0,1.18,.85,.9,.08,'6e5a40');box(.3,0,1.0,.7,1.0,.06,'7a6a4a',0,.0)
 for x in [-.7,0,.6]:beam((x,-.55,.4),(x,.55,.4),.015,'a88a5a',6) if False else box(x,0,.8,.03,1.12,.03,'a88a5a')
 box(.35,.28,1.0,.35,.3,.18,'7a2a2a');box(.35,.28,1.1,.1,.32,.03,'f0e8d8');box(.35,.28,1.1,.32,.1,.03,'f0e8d8')
 beam((1.35,0,.5),(1.75,0,.3),.03,'a88a5a')
def brazier_p():
 axis();place("brazier",0,0,.45)
 for a in range(3):t=a*tau/3;beam((.35*cos(t),.35*sin(t),0),(.2*cos(t),.2*sin(t),.75),.035,iron)
 cyl(0,0,.85,.42,.25,iron,12,1.3);cyl(0,0,.97,.4,.05,'3a2a22',12)
 for i in range(6):gem(rr(-.2,.2),rr(-.2,.2),1.0,.08,pick(['e85a1a','f0a030','c83a12']))
 fx('fire',0,0,1.0,r=.45)
def woodstack():
 axis();place("wood",0,0,1.8,.8)
 for i in range(5):
  for j in range(7-i):st.hlog(-.75+j*.25+i*.125,0,.12+i*.22,.11,.75,ax='y')
 box(0,0,1.25,2.0,1.0,.06,'6e5a40') if False else None
 for k in [-1,1]:box(k*.95,0,.6,.1,.1,1.2,wood)
def rowboat():
 """Nirasa: a small clinker rowboat upside-down on trestles, oars beside it"""
 axis();place("boat",0,0,2.9,1.2)
 for k in [-1,1]:
  for s_ in [-1,1]:beam((k*.9,s_*.45,0),(k*.9,0,.7),.04,wood)
  box(k*.9,0,.7,.1,.9,.08,wood)
 n=12;L=2.8
 for i in range(5):   # planks, upside down: keel on top
  r0=.55-.1*i;z=.78+.06*i
  for j in range(n):
   u0,u1=-L/2+j*L/n,-L/2+(j+1)*L/n;w0,w1=r0*sqrt(max(0,1-(2*u0/L)**2))+.04,r0*sqrt(max(0,1-(2*u1/L)**2))+.04
   for s_ in [-1,1]:face(pick(['3f6488','4a7096','f0ece2' if i==0 else '3f6488']),(u0,s_*w0,z),(u1,s_*w1,z),(u1,s_*w1*.85,z+.1),(u0,s_*w0*.85,z+.1))
 box(0,0,1.12,L*.95,.08,.06,oak)
 for k in [-1,1]:beam((-1.2,k*.75,.05),(1.2,k*.8,.12),.03,oak);box(1.25,k*.8,.12,.4,.04,.14,oak)
def water_jars():
 axis();place("jars",0,0,1.5,.6)
 box(0,0,.42,1.6,.55,.06,oak)
 for x in [-.7,.7]:
  for y in [-.22,.22]:box(x,y,.2,.06,.06,.4,wood)
 for x in [-.5,0,.5]:
  c=pick(['b0653a','a85a30','c07a4a']);cyl(x,0,.6,.18,.3,c,12,1.4);cyl(x,0,.88,.25,.26,c,12,.55);cyl(x,0,1.06,.1,.12,c,12,1.2);cyl(x,0,1.13,.13,.04,'9a5530',12)
 cyl(.9,.1,.25,.22,.5,'b0653a',12,.7)
def net_rack():
 axis();place("rack",0,0,2.2,.4)
 for x in [-1.0,1.0]:box(x,0,1.0,.12,.12,2.0,pick([wood,dark]))
 for z in [1.95,1.3]:box(0,0,z,2.2,.08,.08,wood)
 for i in range(8):
  x=-.85+i*.24
  if i%2:box(x,0,1.6,.18,.02,.7,'8a7a5a')
  else:cyl(x,0,1.62,.08,.4,pick(['7a9a4a','8aa85a','9a8a4a']),7,.4);box(x,0,1.88,.01,.01,.12,'8a6a3c')
 for i in range(3):cyl(-.7+i*.7,0,1.0,.22,.4,'c9b48a',10,.8) if False else None
PROPS={
 'fernvale':{'sign':(lambda:p_sign('2f4f8a','stone','cross'),),'herb-planter':(herb_planter,),'bench':(stone_bench,),'basin':(basin,)},
 'lakenhold':{'sign':(lambda:p_sign('2c4a86','iron','cross',1.0,.7,'d9dde2'),),'stretcher-cart':(stretcher_cart,),'bay-tub':(bay_tub,),'trough':(trough,)},
 'willowshore':{'sign':(lambda:p_sign('4a6a3a','wood','leaf'),),'laundry-line':(laundry_line,),'wash-tub':(wash_tub,),'cot-stack':(cot_stack,)},
 'northgate':{'sign':(lambda:p_sign('6e2a2a','wood','cross',1.0,.7),),'supply-sled':(supply_sled,),'brazier':(brazier_p,),'woodstack':(woodstack,)},
 'nirasa':{'sign':(lambda:p_sign('3f6488','wood','leaf',1.0,.7,'f0ece2'),),'rowboat':(rowboat,),'water-jars':(water_jars,),'net-rack':(net_rack,)},
}
# land plots (site.json 'plot', for the town generator; grounds stay outside the GLB). size = metres along the front (x) and
# depth (y, door side -y), boundary = fence kind in the 3D catalog, gate = side of the plot the gate is on.
# yard = [prop, x, y, quarter turns] in the builder frame (front -y); GLB frame: (x, -y).
PLOT={
 'fernvale':dict(size=[24,15],surface='gravel',apron='flag',boundary='hedge',gate='front',mood='garden',
   yard=[['sign',-4.2,-9.2,0],['herb-planter',-8.6,-7.4,0],['herb-planter',8.4,-6.6,0],['bench',6.3,-8.2,0],['basin',3.6,-8.3,0]]),
 'lakenhold':dict(size=[26,18],surface='paved',apron='slabs',boundary='iron',gate='front',mood='grand',
   yard=[['sign',3.4,-10.4,0],['stretcher-cart',8.4,-8.4,0],['bay-tub',-3.6,-9.6,0],['bay-tub',3.6,-9.0,0],['trough',-8.2,-8.0,0]]),
 'willowshore':dict(size=[22,16],surface='gravel',apron='plank',boundary='rail',gate='east',mood='rustic',terrain='waterside',
   yard=[['sign',10.4,-3.2,1],['laundry-line',-2.0,-9.2,0],['wash-tub',-6.2,-8.6,0],['cot-stack',10.0,3.0,1]]),
 'northgate':dict(size=[24,15],surface='packed snow and gravel',apron='slabs',boundary='stone',gate='front',mood='rustic',terrain='slope',
   yard=[['sign',-2.6,-6.4,0],['supply-sled',-6.0,-6.6,0],['brazier',2.6,-5.6,0],['woodstack',-9.4,1.5,1]]),
 'nirasa':dict(size=[20,17],surface='sand',apron='boardwalk',boundary='rail',gate='front',mood='harbour',terrain='piles over the shore',
   yard=[['sign',-2.4,-7.8,0],['rowboat',5.2,-7.6,0],['water-jars',-5.4,-7.2,0],['net-rack',-8.8,-2.4,1]]),
}
# ======================================================================================================================
RECIPES={'fernvale':fernvale,'lakenhold':lakenhold,'willowshore':willowshore,'northgate':northgate,'nirasa':nirasa}
if __name__=='__main__':
 arg=sys.argv[1] if len(sys.argv)>1 else 'fernvale'
 if arg=='list':print('\n'.join(r+': '+' '.join(PROPS[r]) for r in RECIPES));sys.exit()
 rec,_,prop=arg.partition(':')
 R.seed(sum(map(ord,rec)));rand.seed(53)
 if prop:
  palette(PAL[rec]);PROPS[rec][prop][0]();emit('healer-'+rec+'-'+prop,'Healer prop · '+rec+' · '+prop)
 else:
  RECIPES[rec]()
  site['plot']=PLOT[rec]
  emit('Healer-'+rec,'Healer · '+rec)
