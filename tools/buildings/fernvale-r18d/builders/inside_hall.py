"""The market hall itself: paved floor with plank aisles and what hangs on its walls. The walls are in inside_walls.py, in two parts each —
  low  = parapet or dado (always shown)     high = the rest (shown on the two far sides)
A wall is built along x, inside face at y=0 looking to −y, thickness behind it (+y). Sizes follow the 2D map: 24 × 23 cells of 0.787 m."""
from inside_kit import *
CELLM=.787;LX,LZ=24*CELLM,23*CELLM
T=.36;DADO=.86;H=4.05
# another room (inside_forge.py …) sets these (and H) before it calls the functions below: plaster and flag colours, SKIN = its material (N = smooth marble), soot(x, y) = how dark a flag is
PLASTER='e9d8b4';SKIN='P';FLAGS=['7c7c7c','6d6e70','87868a','65676b','75736f','807c74'];soot=lambda x,y:1
def bays(L,n):return [-L/2+L*(i+.5)/n for i in range(n)]
ARCH,DOOR_R,DOOR_S=.82,1.12,1.95   # rise of the openings in plaster() (0 = square) · its door: half width, springing
def arch_top(x,cx,r,spring):return spring+sqrt(max(0,r*r-(x-cx)**2))*ARCH
def plaster(L,wins,door=None,z0=.96,z1=H-.16):
 """plaster skin with real openings (window r, sill, spring / door), inside face and plain outside face, with reveals"""
 ops=[(cx,r,s,sp) for cx,r,s,sp in wins]+([(door,DOOR_R,0,DOOR_S)] if door is not None else [])
 xs=set(np.linspace(-L/2,L/2,int(L/.40)+1))
 for cx,r,s,sp in ops:
  xs=set(x for x in xs if not cx-r-.05<x<cx+r+.05)|set(cx+r*k for k in np.linspace(-1,1,15))
 xs=sorted(xs);c0=PLASTER
 tint=lambda x,z:shade(c0,.95+.05*sin(x*1.3+z*.9)+.03*sin(x*3.1-z*2.2)-.10*max(0,1-(z-z0)/.7)-.07*max(0,(z-z1+.5)))
 def strip(a,b,za0,zb0,za1,zb1,y,flip):
  if max(za1-za0,zb1-zb0)<.01:return
  n=max(1,round((za1-za0)/.42))
  for i in range(n):
   t0,t1=i/n,(i+1)/n;p=[(a,y,za0+(za1-za0)*t0),(b,y,zb0+(zb1-zb0)*t0),(b,y,zb0+(zb1-zb0)*t1),(a,y,za0+(za1-za0)*t1)];uv=[((q[0]/2.6)%1,(q[2]/2.6)%1) for q in p]
   if max(u for u,_ in uv)-min(u for u,_ in uv)>.5:uv=[(u+1 if u<.5 else u,v) for u,v in uv]
   if max(v for _,v in uv)-min(v for _,v in uv)>.5:uv=[(u,v+1 if v<.5 else v) for u,v in uv]
   uv=[(u*.45,v*.45) for u,v in uv];cs=[tint(q[0],q[2]) for q in p]
   if flip:p,uv,cs=p[::-1],uv[::-1],cs[::-1]
   quad(SKIN,cs,p,uv,(.02,.02,.96,.96) if SKIN=='P' else (.4,.4,.05,.05))
 for a,b in zip(xs,xs[1:]):
  m=(a+b)/2;op=next((o for o in ops if o[0]-o[1]<m<o[0]+o[1]),None)
  for y,fl in ((0,False),(T,True)):
   if not op:strip(a,b,z0,z0,z1,z1,y,fl)
   else:
    cx,r,s,sp=op
    if s>z0:strip(a,b,z0,z0,s,s,y,fl)
    strip(a,b,arch_top(a,cx,r,sp),arch_top(b,cx,r,sp),z1,z1,y,fl)
  if op:
   cx,r,s,sp=op;p=[(a,0,arch_top(a,cx,r,sp)),(b,0,arch_top(b,cx,r,sp)),(b,T,arch_top(b,cx,r,sp)),(a,T,arch_top(a,cx,r,sp))];quad('P','cdb98f',p)
   if s>z0:quad('P','e0cda6',[(a,0,s),(b,0,s),(b,T,s),(a,T,s)])
 for cx,r,s,sp in ops:
  for k in (-1,1):p=[(cx+k*r,0,max(s,z0)),(cx+k*r,T,max(s,z0)),(cx+k*r,T,sp),(cx+k*r,0,sp)];quad('P','d8c49a',p if k<0 else p[::-1])
def garland(x,w):
 """drying herbs, onions and flowers on a peg under the brace"""
 for j,(dx,c) in enumerate(((-.10,('6d8a3c','5b7a34')),(.02,('8a7a3c','a08f48')),(.13,('7a4a68','8c5c7c')))):
  zz=2.45-.06*j;tube('P','8a6a3c',[(x+dx,-.22,zz+.16),(x+dx,-.24,zz)],.010,4)
  for k in range(12):leafblade(pick(c),(x+dx,-.24,zz),k*.55+3.2,-1.05-.1*(k%3),.26,.045,.18,.2,3)
def banner_wall(x):
 lathe_dir('W','6d4526',[(0,0),(.03,0),(.03,1.02),(0,1.02)],(x-.51,-.16,3.30),(1,0,0),8)
 for k in (-1,1):ball('N',gold,x+k*.55,-.16,3.30,.05)
 hangcloth(x,-.18,3.28,.86,1.66,'2747a0',hem=gold,tail='swallow',nx=12,ny=10,emb=lambda a,y,z:star8(a,y-.004,z+.10,.31))
def shelf_wall(x):
 """goods shelf above the rail"""
 for z in (1.82,2.42):
  slab('W','99663a',x,-.17,z,1.62,.34,.055,.018)
  for k in (-1,1):beam3((x+k*.62,-.02,z-.30),(x+k*.62,-.28,z-.03),.06,.07,'7d5029',-.03)
 g=x-.70
 for i,(r,h,c) in enumerate(((.10,.30,'a8562e'),(.085,.24,'5f7a3c'),(.11,.34,'9fb0c4'),(.08,.22,'c9a86a'),(.10,.28,'7a4028'))):jar(g+.08+i*.23,-.17,1.85,r,h,c,.5,1 if i%2 else 0)
 folded(x+.62,-.17,1.85,.30,.26,.22,'8c3a40')
 wicker(x-.55,-.17,2.45,.15,.16);fruitheap(x-.55,-.17,2.60,.22,.22,YEL,.045,1);chestbox_(x-.08,-.17,2.45);
 for i,c in enumerate(('2f4f8a','a83838','3f7a48')):bolt(x+.46,-.24+i*.0,2.50+i*.095,.05,.50,c)
def chestbox_(x,y,z):
 slab('W','7a4a28',x,y,z+.12,.42,.26,.24,.03)
 for e in (-1,1):slab('N',goldd,x+e*.15,y,z+.12,.04,.275,.25,.008)
 slab('N',gold,x,y-.14,z+.14,.06,.02,.08,.01)
def doorway(x):
 """arched entrance with voussoirs, always open"""
 g=R.Random(3);r=1.12;sp=1.95
 for k in (-1,1):
  for i in range(4):slab('S',g.choice(('b3a894','a3998a','bfb4a0')),x+k*(r+.17),T/2,1.10+i*.27,.34-.06*(i%2),T+.16,.255,.04)
 n=13
 for i in range(n):
  a0,a1=pi*i/n+.008,pi*(i+1)/n-.008
  p=[(x-q*cos(t),sp+q*.82*sin(t)+(.0 if q==r else .02)) for q,t in ((r,a0),(r,a1),(r+.33,a1),(r+.33,a0))];solid(*[[(u,y,v) for u,v in p] for y in (T+.08,-.09)],g.choice(rock))
def floor():
 """hand-set flagstones in courses; plank aisles where the 2D map paints them: door → crossing (u −1.5..2.5) and the cross aisle"""
 g=R.Random(12);cols=FLAGS;x0,x1,y0,y1=-LX/2,LX/2,-LZ/2,LZ/2
 ai=AISLES
 inside=lambda a,b,c,d:any(a<q1 and b>q0 and c<r1 and d>r0 for q0,q1,r0,r1 in ai)
 quad('N','4a443c',[(x0,y0,-.05),(x1,y0,-.05),(x1,y1,-.05),(x0,y1,-.05)])
 ys=sorted(set([y0,y1]+[v for a in ai for v in a[2:]]))
 for ya,yb in zip(ys,ys[1:]):
  n=max(1,round((yb-ya)/.56))
  for r in range(n):
   a,b=ya+(yb-ya)*r/n,ya+(yb-ya)*(r+1)/n;cuts=sorted([(q0,q1) for q0,q1,r0,r1 in ai if r0<b-.01 and r1>a+.01]);spans_=[];x=x0
   for q0,q1 in cuts:
    if q0>x:spans_.append((x,q0))
    x=max(x,q1)
   if x<x1:spans_.append((x,x1))
   for s0,s1 in spans_:
    x=s0
    while x<s1-.02:
     w=g.uniform(.50,1.02);w=s1-x if s1-x-w<.34 else w;stone(x+w/2,(a+b)/2,w-.022,b-a-.022,shade(g.choice(cols),soot(x+w/2,(a+b)/2)),g);x+=w
 for q0,q1,r0,r1 in ai:
  along=(r1-r0)>(q1-q0)   # boards lie across the walking direction
  L0,L1=(r0,r1) if along else (q0,q1);n=round((L1-L0)/.225);w=(L1-L0)/n
  for i in range(n):
   c=g.choice(('8a6340','7d5836','956c46','735032','84603c'));m=L0+(i+.5)*w;k=.5+g.uniform(-.14,.14)
   A0,A1=(q0,q1) if along else (r0,r1)
   for s0,s1 in ((A0+.05,A0+(A1-A0)*k),(A0+(A1-A0)*k,A1-.05)):
    if along:slab('W',c,(s0+s1)/2,m,.0+g.uniform(-.004,.004),s1-s0-.008,w-.012,.05,.012)
    else:slab('W',c,m,(s0+s1)/2,.0+g.uniform(-.004,.004),w-.012,s1-s0-.008,.05,.012)
    for e in (s0+.07,s1-.07):(lathe('N','4a4040',[(.013,.026),(0,.031)],e,m,0,6) if along else lathe('N','4a4040',[(.013,.026),(0,.031)],m,e,0,6))
  for e in (0,1):   # kerb beams along the aisle
   if along:slab('W','5e4028',q0+.03 if e==0 else q1-.03,(r0+r1)/2,.004,.08,r1-r0,.07,.016)
   else:slab('W','5e4028',(q0+q1)/2,r0+.03 if e==0 else r1-.03,.004,q1-q0,.08,.07,.016)
def stone(x,y,w,d,c,g):
 """worn flagstone: uneven outline, softly domed top"""
 j=lambda:g.uniform(-.012,.012);r=.05;o=[(-w/2+r+j(),-d/2+j()),(w/2-r+j(),-d/2+j()),(w/2+j(),-d/2+r+j()),(w/2+j(),d/2-r+j()),(w/2-r+j(),d/2+j()),(-w/2+r+j(),d/2+j()),(-w/2+j(),d/2-r+j()),(-w/2+j(),-d/2+r+j())]
 h=g.uniform(-.006,.008);tx,ty=g.uniform(-.008,.008),g.uniform(-.008,.008);c=shade(c,g.uniform(.90,1.10));u0,v0=g.uniform(.02,.5),g.uniform(.02,.5)
 ring=lambda k,z:[(x+a*k,y+b*k,z+h+a/w*tx+b/d*ty) for a,b in o];uv=lambda k:[(a*k*.42+.24*0+.5*.42,b*k*.42+.21) for a,b in o]
 rows=[(1,-.03),(1,.004),(.965,.018),(.80,.022)]
 for (k0,z0),(k1,z1) in zip(rows,rows[1:]):
  A_,B_=ring(k0,z0),ring(k1,z1);ua,ub=uv(k0),uv(k1)
  for i in range(8):q=(i+1)%8;quad('S',shade(c,.80) if z1<.01 else c,[A_[i],A_[q],B_[q],B_[i]],[ua[i],ua[q],ub[q],ub[i]],(u0,v0,1,1))
 t,ut=ring(.80,.022),uv(.80);cc=(x,y,.024+h)
 for i in range(8):q=(i+1)%8;quad('S',c,[t[i],t[q],cc],[ut[i],ut[q],(.21,.21)],(u0,v0,1,1))
u=lambda a:a*CELLM
# plank aisles in builder axes (x = u, y = .5 − v, the floor runs v −11..12): the door aisle and the cross aisle of the 2D ground paint
AISLES=[(u(-1.35),u(2.35),-LZ/2,u(.5+3.3)),(u(-8.6),u(11.6),u(.5+3.3),u(.5+6.7))]
DOOR=u(.5)
def market_deco(i,x):(banner_wall if i%2 else shelf_wall)(x)
def _w():
 import inside_walls;return inside_walls   # it uses the helpers above
PARTS={'hall-floor':floor,'hall-ne-low':lambda:_w().arcade_low(LX),'hall-nw-low':lambda:_w().arcade_low(LZ),'hall-sw-low':lambda:_w().arcade_low(LX,-DOOR),'hall-se-low':lambda:_w().arcade_low(LZ),
 'hall-ne-high':lambda:_w().arcade_high(LX,6,(1,4),deco=market_deco),'hall-nw-high':lambda:_w().arcade_high(LZ,6,(0,3),deco=market_deco),
 'hall-sw-high':lambda:_w().arcade_high(LX,6,(),-DOOR),'hall-se-high':lambda:_w().arcade_high(LZ,6,(1,4),deco=market_deco),
 'hall-corner-low':lambda:_w().arcade_corner(False),'hall-corner-high':lambda:_w().arcade_corner(True)}
