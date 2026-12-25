"""Realistic 3D trees and plants for Agrenor: one species per 2D picture in assets/village-town/nature/ (16 Dec 2026),
plus species with no picture (maple, birch, cypress, apple, sapling) and low plants (bushes, hedge, reeds, tall grass) → plant-*.
Procedural: a branching skeleton of tapered round limbs (bark strips) and alpha cut-out leaf cards (clumps of leaves,
needle sprigs, willow strands) from the shared foliage atlas made by foliage_atlas.py. Crown normals point out of the crown
so the foliage lights as one soft mass; AO from the building skill's ao.so darkens the inside of the crown.
  python3 foliage_atlas.py foliage.png                     (once, in the work folder; ao.so must be there too)
  python3 <repo>/tools/buildings/trees.py <species> [seed]   → tree-<species>.glb · .site.json
  AGRENOR_FOLIAGE=agrenor-foliage-v2 → the GLB points at <folder>/foliage.png instead of embedding it.
Frame: Z up while building; the GLB is Y up like every kit model ((x,y,z) → (x,z,−y)). Units are metres."""
import sys,os,json,struct,math,random,ctypes as ct
import numpy as np
tau=math.tau
CELL={'broad-green':0,'round-green':1,'autumn':2,'blossom':3,'pine-needles':4,'fir-needles':5,'willow':6,'snow-needles':7,
 'maple':8,'birch':9,'apple':10,'flower-bush':11,'reeds':12,'cypress':13,'bush':14,'grass':15,
 'oak-clump':24,'round-clump':25,'pine-paint':26,'fir-paint':27}   # 24-27: row 6 of atlas v3, painted like the 2D trees
BARK={'oak':0,'pine':1,'willow':2,'dead':3,'birch':4,'maple':5,'cypress':6,'stalk':7}
ROWS=7     # atlas v3: 4 rows of leaf cells, bark strips (1/8 wide) over rows 4-5, painted cells in row 6
BV0,BDV=4/ROWS,2/ROWS
# ---------------------------------------------------------------- vectors
def add(a,b):return (a[0]+b[0],a[1]+b[1],a[2]+b[2])
def sub(a,b):return (a[0]-b[0],a[1]-b[1],a[2]-b[2])
def mul(a,k):return (a[0]*k,a[1]*k,a[2]*k)
def dot(a,b):return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
def cross(a,b):return (a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])
def norm(a):
 n=math.sqrt(dot(a,a)) or 1;return (a[0]/n,a[1]/n,a[2]/n)
def basis(d):
 a=(0,0,1) if abs(d[2])<.95 else (1,0,0);u=norm(cross(a,d));return u,cross(d,u)
def turn(d,angle,phi):
 u,v=basis(d);return norm(add(mul(d,math.cos(angle)),mul(add(mul(u,math.cos(phi)),mul(v,math.sin(phi))),math.sin(angle))))
# ---------------------------------------------------------------- mesh
class Mesh:
 def __init__(s):s.P=[];s.N=[];s.T=[];s.C=[];s.I=[];s.kind=[];s.bark_tint=(1,1,1)   # kind 0 bark, 1 leaf
 def limb(s,p0,p1,r0,r1,bark,n=8,v0=0.0,tint=None):
  """tapered round limb p0→p1; returns the v where the bark texture stops so the next piece continues it"""
  d=norm(sub(p1,p0));u,v=basis(d);L=math.sqrt(dot(sub(p1,p0),sub(p1,p0)))
  circ=tau*max(r0,.02);span=L/(2*circ)
  cu=BARK[bark]/8;base=len(s.P);tint=tint or s.bark_tint
  for k,(p,r,vv) in enumerate([(p0,r0,v0),(p1,r1,v0+span)]):
   for i in range(n+1):
    a=i/n*tau;nr=add(mul(u,math.cos(a)),mul(v,math.sin(a)))
    s.P.append(add(p,mul(nr,r)));s.N.append(nr);s.T.append((cu+.125*i/n*.98+.0012,BV0+BDV*((vv%1.0)*.98+.01)));s.C.append(tint);s.kind.append(0)
  # the strip may wrap past the bottom of the cell: split the v so it never runs backwards
  if (v0%1.0)>((v0+span)%1.0) and span<1:
   for i in range(n+1):s.T[base+n+1+i]=(s.T[base+n+1+i][0],BV0+BDV*.99)
  for i in range(n):
   a,b,c,d_=base+i,base+i+1,base+n+2+i,base+n+1+i
   s.I+= [a,b,c,a,c,d_]
  return v0+span
 def card(s,c,right,up,w,h,cell,tint,nrm,anchor='bottom'):
  """leaf card: centre-bottom (or centre) at c, spanning right·w × up·h, texture cell; nrm = lighting normal"""
  cx,cy=(CELL[cell]%4)*.25,(CELL[cell]//4)/ROWS;base=len(s.P)
  o=c if anchor=='center' else add(c,mul(up,h/2))
  for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]:
   s.P.append(add(o,add(mul(right,i*w/2),mul(up,j*h/2))));s.N.append(nrm)
   s.T.append((cx+.25*(i+1)/2*.99+.001,cy+(1-(j+1)/2)*.99/ROWS+.0007));s.C.append(tint);s.kind.append(1)
  s.I+=[base,base+1,base+2,base,base+2,base+3]
 def quad(s,pts,uv,cols,nrm,cell):
  """leaf card with free corners (stem left, stem right, tip right, tip left): uv = its part of the cell (u0,v0,u1,v1; v from the stem up), one tint per corner"""
  cx,cy=(CELL[cell]%4)*.25,(CELL[cell]//4)/ROWS;base=len(s.P);u0,v0,u1,v1=uv
  for p,(u,v),c in zip(pts,[(u0,v0),(u1,v0),(u1,v1),(u0,v1)],cols):
   s.P.append(p);s.N.append(nrm);s.T.append((cx+.25*u*.99+.001,cy+(1-v)*.99/ROWS+.0007));s.C.append(c);s.kind.append(1)
  s.I+=[base,base+1,base+2,base,base+2,base+3]
 def ball(s,c,r,tint,nu=6,nv=4,sq=1.0):
  """fruit: a small solid ball in one colour"""
  uv=white_uv();base=len(s.P)
  for j in range(nv+1):
   for i in range(nu):
    a,b=i/nu*tau+j*.4,j/nv*math.pi;n=(math.sin(b)*math.cos(a),math.sin(b)*math.sin(a),math.cos(b))
    s.P.append(add(c,(n[0]*r,n[1]*r,n[2]*r*sq)));s.N.append(norm(add(n,(0,0,.25))));k=.8+.2*n[2];s.T.append(uv);s.C.append(mul(tint,k));s.kind.append(1)
  for j in range(nv):
   for i in range(nu):
    a,b=base+j*nu+i,base+j*nu+(i+1)%nu;s.I+=[a,a+nu,b+nu,a,b+nu,b]
_WHITE=None
def white_uv():
 """uv of a solid white, opaque spot inside the snow-needles cell (snow lumps sample one texel area of it)"""
 global _WHITE
 if _WHITE is None:
  from PIL import Image
  im=np.asarray(Image.open('foliage.png').convert('RGBA')).astype(int);H,W=im.shape[:2];cs=W//4
  cx,cy=(CELL['snow-needles']%4)*cs,(CELL['snow-needles']//4)*cs;best=None
  for y in range(cy+20,cy+cs-20,4):
   for x in range(cx+20,cx+cs-20,4):
    b=im[y-5:y+6,x-5:x+6]
    if b[...,3].min()==255 and b[...,:3].min()>=238:best=(x,y);break
   if best:break
  assert best,'no white spot in the snow cell'
  _WHITE=((best[0]+.5)/W,(best[1]+.5)/H)
 return _WHITE
def snow_ridge(M,rnd,pts,w,h,tint=1.0,round_=5):
 """snow lying along a branch: one soft ridge that follows the points, lumpy, thin at both ends (25 Dec 2026, in place of the separate egg-shaped lumps)"""
 uv=white_uv();base=len(M.P);n=len(pts);ph=rnd.uniform(0,tau)
 for k,p in enumerate(pts):
  t=k/(n-1);d=norm(sub(pts[min(n-1,k+1)],pts[max(0,k-1)]));side=norm(cross(d,(0,0,1)));e=math.sin(math.pi*(.06+.9*t))**.55*(1+.24*math.sin(ph+t*11))
  for i in range(round_):
   a=math.pi*i/(round_-1);x,z=math.cos(a),math.sin(a)
   M.P.append(add(p,add(mul(side,x*w*e),(0,0,z*h*e-.02))));M.N.append(norm(add(mul(side,x*.8),(0,0,z+.45))));M.T.append(uv);k_=.86+.14*z;M.C.append((tint*.95*k_,tint*.98*k_,tint*1.06*k_));M.kind.append(1)
 for k in range(n-1):
  for i in range(round_-1):
   a=base+k*round_+i;M.I+=[a,a+1,a+round_+1,a,a+round_+1,a+round_]
# ---------------------------------------------------------------- broadleaf skeleton
def broadleaf(M,rnd,sp,origin=(0,0,0)):
 """trunk + recursive limbs; leaf clumps on the last two orders; returns the trunk radius and crown (centre, radii)"""
 H,r0=sp['trunk'],sp['r']
 LX,LY=sp.get('lean',(0,0))   # windswept trees (20 Dec 2026): trunk and crown lean downwind; 0 for every older species
 crown_c=add(origin,(LX*sp['crown_z'],LY*sp['crown_z'],sp['crown_z']));crown_r=sp['crown']
 tips=[];snowy=sp['_segs']=[]
 # roots: flared buttresses that dive into the ground
 for i in range(sp.get('roots',5)):
  a=i*tau/sp.get('roots',5)+rnd.uniform(-.3,.3);L=r0*rnd.uniform(1.5,2.3)
  p0=add(origin,(math.cos(a)*r0*.3,math.sin(a)*r0*.3,r0*1.3));p1=add(origin,(math.cos(a)*L,math.sin(a)*L,-.05))
  if sp.get('paint',True):
   # painted trunks flare smoothly: a thick root shoulder, then a long tapering root that runs over the ground
   p0=add(origin,(math.cos(a)*r0*.25,math.sin(a)*r0*.25,r0*1.9));pm=add(origin,(math.cos(a)*L*.55,math.sin(a)*L*.55,r0*.35))
   p1=add(origin,(math.cos(a)*L*1.15,math.sin(a)*L*1.15,-.06))
   v=M.limb(p0,pm,r0*.66,r0*.34,sp['bark'],10);M.limb(pm,p1,r0*.34,r0*.07,sp['bark'],8,v)
  else:M.limb(p0,p1,r0*.62,r0*.2,sp['bark'],7)
 # trunk with a gentle lean and wobble
 lean=(rnd.uniform(-.06,.06)+LX,rnd.uniform(-.06,.06)+LY,1);p=origin;v=rnd.random();d=norm(lean);n=5
 for k in range(n):
  q=add(p,mul(norm(add(d,(rnd.uniform(-.08,.08),rnd.uniform(-.08,.08),0))),H/n))
  v=M.limb(p,q,r0*(1-.32*k/n)*(1.15 if k==0 else 1)*(1.12 if sp.get('paint',True) and k==0 else 1),r0*(1-.32*(k+1)/n),sp['bark'],16 if sp.get('paint',True) else 12,v);p=q
 top=p;rt=r0*.68
 def grow(p,d,L,r,depth,v):
  segs=3;q=p
  for k in range(segs):
   # tropism: limbs bend up (or droop for old oaks) and away from the trunk axis
   d=norm(add(d,(rnd.uniform(-.18,.18),rnd.uniform(-.18,.18),sp.get('up',.08)-.05*depth)))
   nq=add(q,mul(d,L/segs));rr=r*(1-.45*(k+1)/segs)
   v=M.limb(q,nq,r*(1-.45*k/segs),rr,sp['bark'],8 if r>.12 else 6 if r>.04 else 4,v)
   if rr>.018 and d[2]<.9:snowy.append((q,nq,rr))
   q=nq
  if depth>=sp['depth'] or r<.025:tips.append((q,d,depth));return
  if depth>=sp['depth']-1:tips.append((q,d,depth))
  kids=rnd.randint(*sp['kids'])
  for i in range(kids):
   phi=rnd.uniform(0,tau);ang=rnd.uniform(*sp['spread'])
   nd=turn(d,ang,phi)
   # keep the crown inside its ellipsoid: steer back toward the centre when a branch leaves it
   e=sub(q,crown_c);out=(e[0]/crown_r[0])**2+(e[1]/crown_r[1])**2+(e[2]/crown_r[2])**2
   if out>.8:nd=norm(add(nd,mul(norm(sub(crown_c,q)),.6*(out-.6))))
   at=add(p,mul(sub(q,p),rnd.uniform(.55,1.0)))
   grow(at,nd,L*rnd.uniform(.62,.78),r*rnd.uniform(.5,.66),depth+1,rnd.random())
 for i in range(sp['limbs']):
  phi=i*tau/sp['limbs']+rnd.uniform(-.4,.4);ang=rnd.uniform(*sp['limb_angle'])
  grow(add(top,(0,0,-rnd.uniform(0,H*.25))),turn((0,0,1),ang,phi),sp['limb_len']*rnd.uniform(.85,1.15),rt*rnd.uniform(.62,.8),1,rnd.random())
 return tips,crown_c,crown_r
# painted clump light (18 Dec 2026, "trees at Hotel V5 level"): the 2D trees read as round clumps, each with a warm
# yellow-green lit top toward the upper left of the picture and a cool blue-green underside, with dark gaps between clumps.
# g = 0 (deep shade) … 1 (full light) picks a tint along RAMP and, for the brightest cards, the lighter twin cell.
SUN=(-.42,-.5,.76)            # builder frame: the light comes over the lower-left (−y) face and from above, like the paintings
RAMP={'green':((.26,.42,.5),(.7,.8,.7),(.98,.97,.66)),'warm':((.5,.42,.5),(.86,.82,.84),(1.0,.98,.9)),
 'pink':((.70,.52,.64),(.98,.88,.93),(1.0,1.0,1.0)),
 # 20 Dec 2026 · regional variants: the same painted cells, tinted for each species (older species never use these)
 'lime':((.3,.44,.38),(.8,.88,.6),(1.0,1.0,.58)),'dark':((.2,.33,.42),(.55,.68,.6),(.84,.9,.62)),
 'silver':((.4,.48,.52),(.78,.86,.84),(.97,1.0,.9)),'copper':((.40,.26,.36),(.62,.42,.46),(.88,.62,.56)),
 'gold':((.6,.48,.22),(1.0,.88,.3),(1.0,.98,.42)),
 # 25 Dec 2026 · for the photographed R20 cells, which carry their own light: quieter tints, near the olive of the oaks
 'leaf':((.40,.46,.50),(.80,.82,.74),(1.0,.98,.80)),'linden':((.36,.44,.46),(.74,.80,.62),(.98,.98,.70)),'alder':((.32,.42,.50),(.62,.72,.72),(.88,.92,.76)),
 'needle':((.36,.46,.54),(.74,.84,.86),(.98,1.0,.86)),'cypress':((.42,.52,.52),(.92,.98,.86),(1.0,1.0,.84)),'willow':((.36,.42,.40),(.78,.80,.66),(1.0,.98,.80))}
LIT_CELL={'broad-green':'round-green','bush':'round-green','birch':'round-green','apple':'apple','maple':'maple','autumn':'autumn','blossom':'blossom','round-green':'round-green'}
def ramp(sp,g):
 r=RAMP[sp.get('ramp','green')];g=max(0.,min(1.,g))
 a,b,k=(r[0],r[1],g/.55) if g<.55 else (r[1],r[2],(g-.55)/.45)
 return tuple(a[i]+(b[i]-a[i])*k for i in range(3))
def foliage_cards(M,rnd,sp,tips,crown_c,crown_r):
 """leaf cards in lobes: clumps on the crown surface (each shaded as its own rounded mass, like the painted trees),
 inner clumps so the crown is not hollow, and a few cards on every twig tip so the clumps sit on real branches"""
 cell=sp['cell'];lobes=[];stint=sp.get('tint',(1,1,1));paint=sp.get('paint',True)
 n=sp.get('lobes',26)
 for i in range(n):
  # spread lobe centres over the upper 4/5 of the ellipsoid (golden spiral), pushed in a little at random
  z=1-(1.1 if paint else 1.3)*(i+.5)/n;a=i*2.39996+rnd.uniform(-.2,.2);rad=math.sqrt(max(0,1-z*z))
  k=rnd.uniform(.8,.95) if paint else rnd.uniform(.72,.9)
  lobes.append((add(crown_c,(crown_r[0]*rad*math.cos(a)*k,crown_r[1]*rad*math.sin(a)*k,crown_r[2]*z*k)),rnd.uniform(.9,1.25),rnd.uniform(.8,1.08)*(.92+.14*z)))
 for i in range(n//3):lobes.append((add(crown_c,(rnd.uniform(-.45,.45)*crown_r[0],rnd.uniform(-.45,.45)*crown_r[1],rnd.uniform(-.1,.5)*crown_r[2])),.9,.78))
 LR=sp.get('lobe_r',1.25)*(1.08 if paint else 1)
 def put(p,lc,lk,tint_k=1.0,g=None):
  e=sub(p,crown_c);rel=math.sqrt((e[0]/crown_r[0])**2+(e[1]/crown_r[1])**2+(e[2]/crown_r[2])**2)
  out=norm((e[0]/crown_r[0]**2,e[1]/crown_r[1]**2,e[2]/crown_r[2]**2));lo=norm(sub(p,lc)) if lc else out
  nrm=norm(add(add(mul(out,.5),mul(lo,.4)),(0,0,.75)))   # foliage normals lean to the sky so no clump turns to the dark ground light
  up=norm(add(nrm,(rnd.uniform(-.8,.8),rnd.uniform(-.8,.8),rnd.uniform(-.1,.7))))
  right=norm(cross(up,(rnd.uniform(-1,1),rnd.uniform(-1,1),rnd.uniform(-1,1))))
  sz=sp['card']*rnd.uniform(.8,1.2)*lk
  c=sp['cell2'] if sp.get('cell2') and rnd.random()<sp.get('mix',.4) else cell
  if paint and g is not None:
   # painted clump card (atlas v3): the texture is a whole lit clump, so the card stands upright (its light stays at
   # the top) and faces out of its lobe; the ramp tints it, lit cards take the lighter clump
   pc=sp.get('paint_cell','oak-clump')
   c=sp.get('paint_lit','round-clump') if g>.86 and rnd.random()<.6 else pc
   if sp.get('cell2') and rnd.random()<sp.get('mix',.4)*.5:c=sp['cell2']
   sz*=sp.get('paint_size',1.0)
   q=ramp(sp,g);t=rnd.uniform(.94,1.05)*sp.get('bright',1.0)
   tint=(q[0]*t*stint[0],q[1]*t*stint[1],q[2]*t*stint[2])
  else:
   shade=(.84+.16*min(1,rel))*(1+.16*max(0,nrm[2]))
   t=rnd.uniform(.9,1.06)*shade*tint_k*sp.get('bright',1.0);tint=(t*rnd.uniform(.95,1.04)*stint[0],t*stint[1],t*rnd.uniform(.92,1.02)*stint[2])
  M.card(add(p,mul(up,-sz*.4)),right,up,sz,sz,c,tint,nrm)
 per=int(sp.get('per_lobe',34)*(sp.get('paint_per',.75) if paint else 1))
 top=crown_c[2]+crown_r[2]
 for li,(lc,lk,lt) in enumerate(lobes):
  inner=li>=n
  hz=max(0,min(1,(lc[2]-(crown_c[2]-crown_r[2]))/(2*crown_r[2])))   # clump height in the crown: high clumps catch more sky
  for i in range(per):
   d=norm((rnd.gauss(0,1),rnd.gauss(0,1),rnd.gauss(0,1)*.8))
   # painted clumps are shells: cards sit near the clump surface so each clump keeps a round, readable edge
   r=LR*lk*((.55+.45*rnd.random()**.5) if paint else rnd.random()**.35)
   # each clump keeps its own light: the lit upper half of a clump is brighter, its underside darker
   g=.3+.36*d[2]+.42*dot(d,SUN)+.26*(hz-.5)+.12*(r/(LR*lk))
   if inner:g=g*.4-.05
   put(add(lc,mul(d,r)),lc,lk,lt*(.72+.42*max(-.5,d[2])),g)
 for q,d,depth in tips:
  for i in range(sp.get('cards',2)):put(add(q,(rnd.gauss(0,.3),rnd.gauss(0,.3),rnd.gauss(0,.25))),None,.8,.92,.25)
def base_tufts(M,rnd,r0,origin=(0,0,0),n=16):
 """grass and a few flowers round the foot of the trunk (the painted trees stand in a tuft of grass)"""
 for i in range(n):
  a=rnd.uniform(0,tau);d=r0*rnd.uniform(1.1,2.6);c=add(origin,(d*math.cos(a),d*math.sin(a),0))
  b=rnd.uniform(0,tau);h=rnd.uniform(.3,.55);t=rnd.uniform(.75,1.0)
  M.card(c,(math.cos(b),math.sin(b),0),(rnd.uniform(-.15,.15),rnd.uniform(-.15,.15),1),h*1.2,h,'grass',(t*.9,t,t*.7),norm((math.cos(b+tau/4),math.sin(b+tau/4),1.2)))
def ground_leaves(M,rnd,cell,R,n):
 for i in range(n):
  a=rnd.uniform(0,tau);d=R*math.sqrt(rnd.random());c=(d*math.cos(a),d*math.sin(a),.03+i*.0004)
  b=rnd.uniform(0,tau);right=(math.cos(b),math.sin(b),0);up=(-math.sin(b),math.cos(b),0)
  t=rnd.uniform(.7,.95);M.card(c,right,up,.5,.5,cell,(t,t,t),(0,0,1),'center')
# ---------------------------------------------------------------- conifer
def bough(M,rnd,sp,p0,az,L,W,droop,g0,g1,cell,snow=0,n=0):
 """one bough: a needle spray bent along the branch, hanging in the middle and lifting at its tip, folded down a little on both sides of the twig"""
 d=(math.cos(az),math.sin(az),0);s=(math.sin(az),-math.cos(az),0);n=n or(3 if L>1.5 else 2);fold=sp.get('fold',.30);mid=[]
 for k in range(n+1):
  t=k/n;mid.append(add(p0,add(mul(d,L*t*(1-.06*droop)),(0,0,L*(-droop*t+droop*.55*t*t*t+.05)))))
 br=sp.get('paint_bright',1.0);wh=cell=='snow-needles'
 def tint(t,k):
  if wh:q=(.92+.08*t,.95+.05*t,1.0)
  else:q=ramp(sp,g0+(g1-g0)*t)
  return tuple(min(1.0,v*br*k) for v in q)
 for k in range(n):
  a,b=mid[k],mid[k+1];ta,tb=k/n,(k+1)/n;along=norm(sub(b,a))
  for sd in(-1,1):
   j=rnd.uniform(.94,1.06);out=mul(s,sd*W/2);dz=(0,0,-W*fold);A,B=add(a,add(out,dz)),add(b,add(out,dz))
   nr=norm(add(add(mul(s,sd*.34),mul(d,.42)),(0,0,.95)))
   if sd<0:M.quad([A,a,b,B],(0,ta,.5,tb),[tint(ta,j),tint(ta,j),tint(tb,j),tint(tb,j)],nr,cell)
   else:M.quad([a,A,B,b],(.5,ta,1,tb),[tint(ta,j),tint(ta,j),tint(tb,j),tint(tb,j)],nr,cell)
 if snow:
  q=[];N=6
  for k in range(N):
   t=.14+.74*k/(N-1);x=t*n;i=min(n-1,int(x));q.append(add(mid[i],mul(sub(mid[i+1],mid[i]),x-i)))
  snow_ridge(M,rnd,q,W*.17*snow,W*.15*snow,1.0)
 return mid
def conifer(M,rnd,sp,origin=(0,0,0)):
 """fir, spruce, pine: whorls of boughs like overlapping shelves, long and hanging below, short and rising near the top (R20, 25 Dec 2026)"""
 H,r0,R=sp['height'],sp['r'],sp['crown'];v=rnd.random();n=6;p=origin
 for i in range(5):
  a=i*tau/5+rnd.uniform(-.3,.3);pm=add(origin,(math.cos(a)*r0*1.1,math.sin(a)*r0*1.1,r0*.5));q=M.limb(add(origin,(math.cos(a)*r0*.3,math.sin(a)*r0*.3,r0*1.9)),pm,r0*.55,r0*.32,sp['bark'],8)
  M.limb(pm,add(origin,(math.cos(a)*r0*2.5,math.sin(a)*r0*2.5,-.08)),r0*.32,r0*.08,sp['bark'],6,q)
 for k in range(n):
  q=add(origin,(rnd.uniform(-.03,.03),rnd.uniform(-.03,.03),(H-.4)*(k+1)/n));v=M.limb(p,q,r0*(1-.95*k/n),r0*(1-.95*(k+1)/n)+.004,sp['bark'],12,v);p=q
 z=sp['bare'];step=sp.get('whorl',.42);cell=sp['paint_cell'];under=sp.get('cell_side','fir-needles');snow=sp.get('snow',0);w=sp.get('bough',.62);lay=0
 while z<H-.55:
  t=(z-sp['bare'])/(H-sp['bare']);shelf=1+sp.get('shelf',.10)*(1 if lay%2 else -1);L=(R*(1-t)**sp.get('shape',.95)*shelf+.28)*rnd.uniform(.95,1.05)
  k=max(5,min(9,round(5+L*1.1)));phase=lay*1.1+rnd.uniform(-.2,.2);dr=sp.get('droop',.3)*(1-t)**.6-.22*t
  for i in range(k):
   a=phase+i*tau/k+rnd.uniform(-.13,.13);l=L*rnd.uniform(.86,1.1);W=max(.5,l*w)*rnd.uniform(.92,1.1);g=dot((math.cos(a),math.sin(a),.35),SUN)*.22+rnd.uniform(-.06,.06)
   p0=add(origin,(0,0,z+rnd.uniform(-.06,.06)))
   s=snow and rnd.random()<snow
   m=bough(M,rnd,sp,p0,a,l,W,dr+rnd.uniform(-.05,.07),.02+.16*t+g,.52+.34*t+g,'snow-needles' if s else cell,rnd.uniform(.75,1.15) if s and rnd.random()<.8 else 0)
   if l>1.5:   # long boughs carry a side spray on each hand, half way out
    for sd in(-1,1):
     s2=snow and rnd.random()<snow;b=m[1];bough(M,rnd,sp,add(b,(0,0,.03)),a+sd*rnd.uniform(.5,.72),l*.52,W*.62,dr+.1,.14+g,.5+.3*t+g,'snow-needles' if s2 else cell,.8 if s2 and rnd.random()<.3 else 0,2)
   if t<.93:   # the dark spray below keeps the shelf thick
    bough(M,rnd,sp,add(p0,(0,0,-.16)),a+rnd.uniform(-.2,.2),l*.84,W*1.05,dr+.24,-.1+g*.5,.16+g*.5,under,0,1)
  z+=step*rnd.uniform(.9,1.1)*(1-.25*t);lay+=1
 for ring,(k,l,zz,dr) in enumerate([(5,.62,H-.72,-.55),(4,.5,H-.42,-.95),(3,.42,H-.16,-1.7)]):   # the leader: short boughs closing upward to a point
  for i in range(k):bough(M,rnd,sp,add(origin,(0,0,zz)),ring*.7+i*tau/k,l*(.55 if ring==2 else .8),.34,dr,.55,.95,'snow-needles' if snow and rnd.random()<snow*.8 else cell)
 for i in range(3):   # and an upright tuft round its tip, so no bare stick shows
  b=i*tau/6+.3;M.card(add(origin,(0,0,H-1.15)),(math.cos(b),math.sin(b),0),(0,0,1),.62,1.2,cell,tuple(min(1.0,v*sp.get('paint_bright',1.0)) for v in ramp(sp,.72)),norm((math.cos(b+tau/4)*.4,math.sin(b+tau/4)*.4,.9)))
 return R,H
def column(M,rnd,sp,origin=(0,0,0)):
 """cypress, poplar: a slim column of upright sprays, full to the ground, closing in a soft point"""
 H,r0,R=sp['height'],sp['r'],sp['crown'];v=rnd.random();p=origin
 for k in range(4):
  q=add(origin,(0,0,H*.8*(k+1)/4));v=M.limb(p,q,r0*(1-.8*k/4)*(1.25 if k==0 else 1),r0*(1-.8*(k+1)/4),sp['bark'],10,v);p=q
 for i in range(4):
  a=i*tau/4+.4;M.limb(add(origin,(math.cos(a)*r0*.3,math.sin(a)*r0*.3,r0*1.5)),add(origin,(math.cos(a)*r0*2.2,math.sin(a)*r0*2.2,-.06)),r0*.5,r0*.1,sp['bark'],7)
 z=sp['bare'];j=0;sz=sp['card']
 while z<H-sz*.55:
  t=(z-sp['bare'])/(H-sp['bare']);rr=R*min(1,(t*5+.55))*max(0,1-t**2.2)**.72+.03;k=max(3,round(rr*6.2/sz*sp.get('dense',1.0)))
  for i in range(k):
   a=j*.9+i*tau/k+rnd.uniform(-.2,.2);o=(math.cos(a),math.sin(a),0);lump=math.sin(a*3+z*1.7)*math.sin(z*2.6+a);wob=1+.16*lump;c=add(origin,(o[0]*rr*.72*wob,o[1]*rr*.72*wob,z))
   g=.42+.5*dot(o,SUN)+.18*(t-.4)+.28*lump+rnd.uniform(-.16,.16);q=mul(ramp(sp,g),sp.get('bright',1.0)*rnd.uniform(.95,1.05));s=sz*rnd.uniform(.85,1.15)*(1-.3*t);b=a+tau/4
   M.card(add(c,(0,0,-s*.12)),(math.cos(b),math.sin(b),0),(0,0,1),s*sp.get('slim',.85),s*1.25,sp['cell'],tuple(min(1.0,x) for x in q),norm(add(o,(0,0,.55))))
  if j%2==0:M.card(add(origin,(0,0,z)),(1,0,0),(0,0,1),rr*1.3,sz*1.2,sp['cell'],ramp(sp,-.1),(0,0,1))
  z+=sz*.36;j+=1
 for i in range(3):M.card(add(origin,(0,0,H-sz*(1.1-.12*i))),(math.cos(i*2.1),math.sin(i*2.1),0),(0,0,1),sz*.5,sz*1.05,sp['cell'],ramp(sp,.85),norm((math.cos(i*2.1+1.5),math.sin(i*2.1+1.5),.8)))
 return R,H
def fruits(M,rnd,sp,cc,cr):
 """apples one by one, rowan berries in flat bunches, on the outside of the crown"""
 kind,n=sp['fruit'];pal={'apple':[(.86,.16,.10),(.80,.24,.10),(.92,.42,.14),(.72,.10,.09)],'berry':[(.90,.20,.08),(.84,.13,.07),(.95,.32,.10)]}[kind]
 for i in range(n):
  z=1-1.45*(i+.5)/n;a=i*2.39996+rnd.uniform(-.3,.3);rad=math.sqrt(max(0,1-z*z));k=.88;b=sp.get('lobe_r',1.25)*rnd.uniform(1.0,1.18);c=add(cc,((cr[0]*k+b)*rad*math.cos(a),(cr[1]*k+b)*rad*math.sin(a),(cr[2]*k+b)*z-.1));t=rnd.choice(pal)
  if kind=='apple':M.ball(c,rnd.uniform(.15,.19),t,7,5,.92)
  else:
   for j in range(6):b=j*2.39996;q=.12*math.sqrt(j);M.ball(add(c,(q*math.cos(b),q*math.sin(b),-.02*j)),.105,mul(t,rnd.uniform(.85,1.05)),5,2)
# ---------------------------------------------------------------- willow boughs
def willow_clumps(M,rnd,sp,cc,cr):
 """weeping crown (R20, 25 Dec 2026): hanging boughs laid over a wide dome like a thatched roof, short on top, longest at the rim; dark ones inside"""
 n=sp['strands']
 for i in range(n):
  inner=i>=n*.8;z=1-1.12*((i%(n*.8))+.5)/(n*.8);a=i*2.39996+rnd.uniform(-.2,.2);rad=math.sqrt(max(0,1-z*z));k=.6 if inner else rnd.uniform(.86,1.06);lump=1+.09*math.sin(a*4+z*3)
  o=(rad*math.cos(a),rad*math.sin(a),z);top=add(cc,(cr[0]*o[0]*k*lump,cr[1]*o[1]*k*lump,cr[2]*z*k+.35));L=min(top[2]-.35,rnd.uniform(1.5,1.9)*(1+1.0*(1-max(0,z))**1.5));w=rnd.uniform(1.25,1.6)
  g=(-.05 if inner else .34+.4*dot(norm(o),SUN)+.22*z)+rnd.uniform(-.1,.1);q=mul(ramp(sp,g),rnd.uniform(.94,1.05)*sp.get('bright',1.0));b=a+tau/4
  M.card(add(top,(0,0,-L)),(math.cos(b),math.sin(b),0),(0,0,1),w,L,'willow',tuple(min(1.0,x) for x in q),norm(add(mul(o,.8),(0,0,.6))))
def hedge_box(M,rnd,sp):
 """clipped hedge: a solid rounded block of leaf cards laid flat on its top and four sides, plus a few tufts"""
 X,Y,Z=sp['crown'];X*=1.0;Y*=.75;Z*=1.25
 for i in range(5):
  M.limb((rnd.uniform(-X*.8,X*.8),0,0),(rnd.uniform(-X*.8,X*.8),0,Z*.8),.05,.02,'oak',5)
 faces=[((0,0,1),(1,0,0),(0,1,0),X,Y,(0,0,Z)),((0,-1,0),(1,0,0),(0,0,1),X,Z/2,(0,-Y,Z/2)),((0,1,0),(-1,0,0),(0,0,1),X,Z/2,(0,Y,Z/2)),
        ((1,0,0),(0,1,0),(0,0,1),Y,Z/2,(X,0,Z/2)),((-1,0,0),(0,-1,0),(0,0,1),Y,Z/2,(-X,0,Z/2))]
 for n,u,v,hu,hv,c in faces:
  cnt=int(hu*hv*sp.get('density',95))
  for i in range(cnt):
   a=rnd.uniform(-1,1);b=rnd.uniform(-1,1)
   # round the box edges: pull points near an edge inward
   inset=.18*max(abs(a),abs(b))**6
   p=add(add(add(c,mul(u,a*hu*.98)),mul(v,b*hv*.98)),mul(n,rnd.uniform(-.06,.08)-inset))
   up=norm(add(v if n[2]==0 else u,(rnd.uniform(-.35,.35),rnd.uniform(-.35,.35),rnd.uniform(-.2,.2))));right=norm(cross(up,n))
   up=norm(cross(n,right));nrm=norm(add(n,(0,0,.5)))
   sz=sp['card']*rnd.uniform(.4,.65);shade=(1.25 if n[2]>0 else 1.05)*rnd.uniform(.9,1.06)
   cl=sp['cell2'] if rnd.random()<sp.get('mix',.4) else sp['cell']
   M.card(add(p,mul(up,-sz*.5)),right,up,sz,sz,cl,(shade,shade,shade*.95),nrm)
 return (X,Y,Z/2)
# ---------------------------------------------------------------- species (one per 2D picture)
OAKB=dict(bark='oak',cell='broad-green',r=.58,trunk=3.0,crown_z=6.2,crown=(4.2,4.2,3.2),limbs=4,limb_angle=(.5,.95),limb_len=2.8,
 depth=4,kids=(2,3),spread=(.45,.85),cards=2,card=1.5,lobes=26,roots=6)
SPECIES={
 'oak':dict(OAKB,src='nature/w1-oak-tree.webp',seed=11),
 'broadleaf':dict(OAKB,src='nature/broadleaf.webp',seed=12,lobes=16,lobe_r=1.55,r=.5,trunk=2.6,crown_z=5.8,crown=(4.0,4.0,2.7),limb_angle=(.7,1.1),up=.04),
 'old-oak':dict(OAKB,src='nature/old-oak.webp',seed=13,r=1.0,trunk=2.4,crown_z=5.6,crown=(5.4,5.4,3.0),limbs=5,limb_angle=(.85,1.25),limb_len=3.4,
  up=-.02,roots=9,card=1.45,lobes=34),
 'round':dict(OAKB,src='nature/tree-round.webp',seed=14,cell='round-green',r=.42,trunk=2.0,crown_z=4.7,crown=(3.3,3.3,3.1),limb_len=2.0,
  limb_angle=(.35,.7),cards=2,card=1.3,lobes=24,per_lobe=40,roots=4),
 'round-b':dict(OAKB,src='nature/tree-round-2.webp',seed=15,cell='round-green',r=.44,trunk=2.2,crown_z=5.0,crown=(3.5,3.5,3.0),limb_len=2.1,
  limb_angle=(.4,.75),cards=2,card=1.3,lobes=22,per_lobe=40,roots=5),
 'autumn':dict(OAKB,paint_cell='autumn',paint_lit='autumn',ramp='warm',src='nature/w1-autumn-tree.webp',seed=16,cell='autumn',r=.5,trunk=2.6,crown_z=5.6,crown=(3.8,3.8,2.9),ground='autumn'),
 'blossom':dict(OAKB,paint_cell='blossom',paint_lit='blossom',ramp='pink',src='nature/tree-blossom.webp',seed=17,cell='blossom',bright=.95,tint=(1.0,.93,.96),r=.42,trunk=2.0,crown_z=4.6,crown=(3.4,3.4,2.9),limb_len=2.0,
  limb_angle=(.45,.8),cards=2,card=1.25,lobes=24,per_lobe=40,ground='blossom'),
 'dead':dict(OAKB,src='nature/w1-dead-tree.webp',seed=18,bark='dead',r=.7,trunk=3.0,crown_z=6.0,crown=(3.6,3.6,3.0),limbs=4,limb_angle=(.35,.8),
  limb_len=3.0,depth=5,kids=(2,3),spread=(.5,1.0),cards=0,lobes=0,roots=7),
 'grove':dict(OAKB,src='nature/w1-oak-grove.webp',seed=19,grove=[(0,0,1.0),(-3.4,2.2,.8),(3.0,1.8,.75)]),
 'willow':dict(OAKB,paint=False,ramp='willow',src='nature/w1-swamp-willow.webp',seed=20,bark='willow',cell='round-green',r=.7,trunk=2.2,crown_z=5.6,crown=(4.3,4.3,2.3),limbs=6,limb_angle=(.5,.85),limb_len=3.0,up=.14,depth=3,cards=0,lobes=0,strands=430,roots=7),
 'pine':dict(kind='conifer',src='nature/pine.webp',seed=21,bark='pine',paint_cell='pine-paint',cell_side='pine-paint',paint_bright=1.0,height=10.5,r=.34,crown=3.4,bare=1.6,whorl=.62,shape=.85,droop=.12,shelf=.16,bough=.66),
 'pine-b':dict(kind='conifer',src='props/pine-tree.webp',seed=22,bark='pine',paint_cell='fir-paint',paint_bright=1.12,height=10.0,r=.3,crown=3.1,bare=1.1,whorl=.55,shape=.95,droop=.3),
 'conifer':dict(kind='conifer',src='nature/tree-conifer.webp',seed=23,bark='pine',paint_cell='fir-paint',height=10.0,r=.3,crown=3.3,bare=.7,whorl=.5,shape=.95,droop=.38,bough=.66),
 'fir':dict(kind='conifer',src='nature/w1-fir-tree.webp',seed=24,bark='pine',paint_cell='fir-paint',paint_bright=.95,height=11.5,r=.32,crown=3.0,bare=.9,whorl=.52,shape=1.0,droop=.28,shelf=.14),
 'snow-pine':dict(kind='conifer',src='nature/w1-snow-pine.webp',seed=25,bark='pine',paint_cell='fir-paint',snow=.72,height=10.0,r=.32,crown=3.2,bare=.8,whorl=.58,shape=.95,droop=.36,bough=.66),
 # no 2D picture: species that widen the choice per biome (src None)
 'maple':dict(OAKB,paint_cell='maple',paint_lit='maple',ramp='warm',src=None,seed=31,cell='maple',bark='maple',r=.46,trunk=2.8,crown_z=5.8,crown=(3.9,3.9,3.0),ground='maple',lobes=26,per_lobe=38),
 'birch':dict(OAKB,paint_cell='birch',paint_lit='birch',ramp='leaf',bright=.9,src=None,seed=32,cell='birch',bark='birch',r=.24,trunk=4.2,crown_z=7.0,crown=(2.5,2.5,3.4),limbs=5,limb_angle=(.25,.55),limb_len=2.2,
  up=.14,card=1.05,lobes=22,per_lobe=30,roots=3),
 'cypress':dict(kind='column',src=None,seed=33,bark='cypress',cell='cypress',ramp='cypress',height=9.0,r=.26,crown=1.25,bare=.3,card=.95,slim=.95,dense=1.25,bright=1.15),
 'apple':dict(OAKB,paint_cell='apple',paint_lit='apple',src=None,seed=34,cell='apple',ramp='leaf',fruit=('apple',30),r=.3,trunk=1.5,crown_z=3.5,crown=(2.6,2.6,1.9),limbs=4,limb_angle=(.7,1.1),
  limb_len=1.9,depth=3,card=1.15,lobes=18,per_lobe=30,roots=3),
 'sapling':dict(OAKB,src=None,seed=35,r=.13,trunk=1.7,crown_z=3.0,crown=(1.4,1.4,1.3),limbs=3,limb_len=1.0,depth=3,card=.9,lobes=10,per_lobe=24,roots=0),
 # 20 Dec 2026 · regional variants (user: "more tree variants for variety that still suit each town's style"): no 2D picture;
 # each reuses the painted cells of atlas v3 with its own shape, bark and colour ramp, so the foliage atlas is unchanged
 # temperate (Talchor heartland)
 'linden':dict(OAKB,paint_cell='birch',paint_lit='birch',cell='birch',ramp='linden',src=None,seed=51,r=.5,trunk=3.2,crown_z=6.6,crown=(3.3,3.3,3.9),limbs=5,limb_angle=(.3,.6),
  limb_len=2.6,up=.12,lobes=28,per_lobe=36),
 'beech':dict(OAKB,paint_cell='apple',paint_lit='apple',cell='apple',ramp='leaf',src=None,seed=52,bark='dead',bark_tint=(1.25,1.25,1.3),r=.55,trunk=3.4,crown_z=7.0,crown=(4.5,4.5,3.5),limbs=5,
  limb_angle=(.45,.8),limb_len=3.0,up=.1,lobes=32,per_lobe=36),
 'copper-beech':dict(OAKB,paint_cell='maple',paint_lit='maple',ramp='copper',src=None,seed=53,bark='dead',bark_tint=(1.25,1.25,1.3),r=.52,trunk=3.0,
  crown_z=6.4,crown=(4.0,4.0,3.2),limbs=5,limb_angle=(.45,.85),limb_len=2.8,lobes=28,per_lobe=36,bright=.82),
 'elm':dict(OAKB,src=None,seed=54,r=.5,trunk=3.6,crown_z=8.0,crown=(5.0,5.0,2.1),limbs=6,limb_angle=(.3,.55),limb_len=3.9,up=.16,
  spread=(.35,.7),lobe_r=1.05,lobes=30,per_lobe=32),
 'hazel':dict(OAKB,paint_cell='birch',paint_lit='birch',cell='birch',src=None,seed=55,ramp='linden',r=.13,trunk=1.1,crown_z=2.5,crown=(1.7,1.7,1.5),limbs=3,limb_angle=(.25,.55),limb_len=1.1,depth=3,
  card=.95,lobes=11,per_lobe=26,roots=0,grove=[(0,0,1.0),(.9,.4,.85),(-.6,.8,.8)]),
 'blossom-b':dict(OAKB,paint_cell='blossom',paint_lit='blossom',ramp='pink',src=None,seed=56,cell='blossom',bright=.97,tint=(1.0,.96,.99),r=.4,trunk=1.8,
  crown_z=4.0,crown=(4.0,4.0,2.2),limbs=5,limb_angle=(.75,1.15),limb_len=2.4,up=.03,card=1.2,lobes=26,per_lobe=36,ground='blossom'),
 'autumn-gold':dict(OAKB,paint_cell='birch',paint_lit='birch',cell2='autumn',mix=.5,ramp='gold',src=None,seed=57,cell='autumn',r=.5,trunk=2.9,crown_z=6.0,crown=(3.7,3.7,3.2),
  limb_angle=(.4,.8),lobes=26,ground='autumn'),
 'birch-gold':dict(OAKB,paint_cell='birch',paint_lit='birch',ramp='gold',src=None,seed=58,cell='birch',bark='birch',r=.24,trunk=4.2,crown_z=7.0,
  crown=(2.4,2.4,3.4),limbs=5,limb_angle=(.25,.55),limb_len=2.2,up=.14,card=1.05,lobes=22,per_lobe=30,roots=3,ground='autumn'),
 # lake shore and wet ground
 'alder':dict(OAKB,paint_cell='apple',paint_lit='apple',cell='apple',ramp='alder',src=None,seed=59,bark='willow',r=.36,trunk=3.0,crown_z=6.0,crown=(2.7,2.7,3.6),limbs=5,limb_angle=(.35,.65),limb_len=2.2,
  up=.1,card=1.2,lobes=24,per_lobe=34,roots=4),
 'poplar':dict(kind='column',src=None,seed=60,bark='birch',cell='birch',ramp='leaf',height=12.5,r=.3,crown=1.55,bare=1.3,card=1.35,slim=1.0),
 # warm south and west (Urathal river farms, Noluth plains, Palfren coast)
 'olive':dict(OAKB,paint_cell='birch',paint_lit='birch',ramp='silver',src=None,seed=61,bark='dead',bark_tint=(1.1,1.08,1.05),r=.5,trunk=2.1,crown_z=4.4,
  crown=(3.2,3.2,1.7),lobe_r=1.0,bright=.88,limbs=5,limb_angle=(.6,1.05),limb_len=2.2,up=.02,card=1.05,lobes=24,per_lobe=32,roots=6),
 'umbrella-pine':dict(OAKB,paint_cell='pine-needles',paint_lit='pine-needles',cell='pine-needles',ramp='leaf',src=None,seed=62,bark='pine',bark_tint=(1.2,1.1,1.05),r=.42,trunk=5.4,
  crown_z=8.0,crown=(4.4,4.4,1.3),limbs=5,limb_angle=(.55,.95),limb_len=3.0,up=.12,card=1.4,lobes=26,per_lobe=32,roots=4),
 'holm-oak':dict(OAKB,paint_lit='oak-clump',ramp='dark',src=None,seed=63,r=.5,trunk=2.2,crown_z=5.0,crown=(3.4,3.4,2.9),limb_len=2.3,limb_angle=(.45,.85),
  card=1.3,lobes=26,per_lobe=40,roots=5),
 'windswept-pine':dict(OAKB,paint_cell='pine-needles',paint_lit='pine-needles',cell='pine-needles',ramp='needle',src=None,seed=64,bark='pine',bark_tint=(1.2,1.1,1.05),r=.38,
  trunk=4.2,crown_z=6.2,crown=(3.6,2.4,1.5),lean=(.32,.06),limbs=5,limb_angle=(.6,1.0),limb_len=2.6,up=.06,card=1.35,lobes=22,per_lobe=32,roots=4),
 # cold north (Nuleth, mines, northern forest)
 'spruce':dict(kind='conifer',src=None,seed=65,bark='pine',paint_cell='fir-paint',paint_bright=.88,height=13.0,r=.34,crown=2.5,bare=.6,whorl=.5,shape=1.0,droop=.5,bough=.6),
 'larch':dict(kind='conifer',src=None,seed=66,bark='pine',paint_cell='pine-paint',cell_side='pine-paint',ramp='lime',paint_bright=1.12,height=11.5,r=.3,crown=2.9,bare=1.4,whorl=.72,shape=.9,droop=.05,shelf=.2,bough=.5),
 'snow-spruce':dict(kind='conifer',src=None,seed=67,bark='pine',paint_cell='fir-paint',snow=.78,height=12.0,r=.32,crown=2.4,bare=.6,whorl=.54,shape=1.0,droop=.48,bough=.62),
 'snow-fir-young':dict(kind='conifer',src=None,seed=68,bark='pine',paint_cell='fir-paint',snow=.7,height=5.2,r=.17,crown=1.8,bare=.35,whorl=.42,shape=.95,droop=.3,bough=.72),
 'birch-winter':dict(OAKB,src=None,seed=69,bark='birch',r=.24,trunk=4.2,crown_z=7.0,crown=(2.5,2.5,3.4),limbs=5,limb_angle=(.25,.55),limb_len=2.2,
  up=.14,depth=5,cards=0,lobes=0,roots=3,tufts=False,snow_tips=.8),
 'rowan':dict(OAKB,paint_cell='apple',paint_lit='apple',src=None,seed=70,cell='apple',ramp='leaf',fruit=('berry',26),r=.26,trunk=2.0,crown_z=4.2,
  crown=(2.3,2.3,2.2),limbs=4,limb_angle=(.4,.8),limb_len=1.8,depth=3,card=1.1,lobes=18,per_lobe=30,roots=3),
 # low plants (plant-*): no trunk to speak of
 'bush':dict(kind='bush',src='nature/bush-small.webp',seed=41,cell='bush',cell2='broad-green',mix=.35,crown=(1.1,1.1,.8),card=.95,lobes=9,per_lobe=34),
 'bush-flowers':dict(kind='bush',src='nature/w1-bush-flowers.webp',seed=42,cell='bush',cell2='flower-bush',mix=.22,tint=(.7,.85,.66),crown=(1.2,1.2,.85),card=1.0,lobes=10,per_lobe=34),
 'hedge':dict(kind='bush',src='decor/hedge-row.webp',seed=43,cell='round-green',cell2='bush',mix=.3,crown=(2.0,.6,.8),card=.9,density=240,box=True),
 'hedge-2':dict(kind='bush',src='decor/hedge-row.webp',seed=46,cell='round-green',cell2='bush',mix=.3,crown=(1.0,.6,.8),card=.9,density=240,box=True),
 'hedge-1':dict(kind='bush',src='decor/hedge-row.webp',seed=47,cell='round-green',cell2='bush',mix=.3,crown=(.5,.6,.8),card=.9,density=240,box=True),
 # hedge gate: two clipped stubs either side of a 1.6 m opening joined by a leafy arch over it (17 Dec 2026, fence plan)
 'hedge-gate':dict(kind='arch',src='decor/hedge-row.webp',seed=48,cell='round-green',cell2='bush',mix=.3,crown=(.35,.6,.8),card=.9,density=240,box=True,gap=1.6,top=2.35),
 'juniper':dict(kind='bush',src=None,seed=49,cell='pine-needles',crown=(.8,.8,1.1),card=.75,lobes=9,per_lobe=34),
 'reeds':dict(kind='tuft',src='nature/w1-reeds.webp',seed=44,cell='reeds',r=1.0,h=1.8,n=46),
 'tall-grass':dict(kind='tuft',src='nature/tall-grass.webp',seed=45,cell='grass',r=.85,h=1.0,n=40),
}
def bush(M,rnd,sp):
 """low rounded shrub (or a hedge block when sp['box']): a few stems and leaf lobes from the ground up"""
 cr=sp['crown'];cc=(0,0,cr[2]*.95)
 for i in range(5):
  a=i*tau/5+rnd.uniform(-.3,.3);M.limb((0,0,0),(math.cos(a)*cr[0]*.5,math.sin(a)*cr[1]*.5,cr[2]*1.1),.05,.015,'oak',5)
 s=dict(OAKB);s.update(sp);s.setdefault('lobe_r',min(cr)*.75);s.setdefault('paint',False)   # bushes and hedges keep their own leaves
 if sp.get('box'):
  # hedge: lobes along a rounded box rather than over an ellipsoid
  lobes=[]
  for i in range(s['lobes']):
   lobes.append(((rnd.uniform(-1,1)*cr[0]*.85,rnd.uniform(-1,1)*cr[1]*.6,rnd.uniform(.35,1.6)*cr[2]),rnd.uniform(.85,1.1),1.0))
  s['lobes']=0;foliage_cards(M,rnd,s,[],cc,cr)
  for lc,lk,lt in lobes:foliage_cards(M,rnd,dict(s,lobes=1,per_lobe=s['per_lobe']),[],lc,(cr[1]*.7,cr[1]*.7,cr[2]*.6))
 else:foliage_cards(M,rnd,s,[],cc,cr)
 return cr
def tuft(M,rnd,sp):
 """clump of upright blade cards (reeds, tall grass) crossing at random angles"""
 for i in range(sp['n']):
  a=rnd.uniform(0,tau);d=sp['r']*math.sqrt(rnd.random());c=(d*math.cos(a),d*math.sin(a),0)
  b=rnd.uniform(0,tau);right=(math.cos(b),math.sin(b),0);h=sp['h']*rnd.uniform(.7,1.15)
  t=rnd.uniform(.85,1.05);M.card(c,right,(rnd.uniform(-.1,.1),rnd.uniform(-.1,.1),1),h*rnd.uniform(.8,1.1),h,sp['cell'],(t,t,t),norm((math.cos(b+tau/4),math.sin(b+tau/4),.9)))
def build(name,seed=None):
 sp=SPECIES[name];rnd=random.Random(sp['seed'] if seed is None else seed);M=Mesh();blocks=[];canopy=None
 M.bark_tint=sp.get('bark_tint',((1.95,1.62,1.32) if sp.get('paint',True) else (1.3,1.25,1.2)) if sp.get('bark','oak')=='oak' else (1.1,1.1,1.1))   # painted trunks are light, warm brown
 if sp.get('kind')=='bush':
  cr=hedge_box(M,rnd,sp) if sp.get('box') else bush(M,rnd,sp);blocks.append(dict(role='bush',x=0,y=0,w=round(2*cr[0]*.8,2),d=round(2*cr[1]*.8,2)) if sp.get('box') else dict(role='bush',x=0,y=0,r=round(cr[0]*.75,2)))
  canopy=dict(r=max(cr[:2]),z0=0,z1=round(cr[2]*2,2))
 elif sp.get('kind')=='arch':
  X,G=sp['crown'][0],sp['gap']/2
  for k in (-1,1):
   n0=len(M.P);hedge_box(M,rnd,sp)
   for i in range(n0,len(M.P)):M.P[i]=(M.P[i][0]+k*(G+X),M.P[i][1],M.P[i][2])
   blocks.append(dict(role='bush',x=round(k*(G+X),2),y=0,w=round(2*X,2),d=round(2*sp['crown'][1]*.75*.8,2)))
  Z0=sp['crown'][2]*1.25;R0=G+X*.6;top=sp['top']
  for i in range(int(sp.get('density',240)*1.1)):
   a=rnd.uniform(0,math.pi);y=rnd.uniform(-.32,.32);rr_=R0+rnd.uniform(-.25,.2)
   c=(-math.cos(a)*rr_,y,Z0+math.sin(a)*(top-Z0)+rnd.uniform(-.15,.15))
   out=norm((-math.cos(a)*.6,y,math.sin(a)+.3));right=norm(cross(out,(0,0,1)) if abs(out[2])<.95 else (1,0,0));up=norm(cross(right,out))
   sz=sp['card']*rnd.uniform(.45,.7);t=rnd.uniform(.95,1.15);cl=sp['cell2'] if rnd.random()<sp['mix'] else sp['cell']
   M.card(c,right,up,sz,sz,cl,(t,t,t*.95),out,'center')
  for k in (-1,1):M.limb((k*(G+.05),0,0),(k*(G+.05),0,top-.3),.04,.025,'oak',5)
  canopy=dict(r=G+2*X,z0=0,z1=top+.3)
 elif sp.get('kind')=='tuft':
  tuft(M,rnd,sp);canopy=dict(r=sp['r'],z0=0,z1=sp['h'])
 elif sp.get('kind')=='conifer':
  R,H=conifer(M,rnd,sp);blocks.append(dict(role='trunk',x=0,y=0,r=round(sp['r']+.15,3)));canopy=dict(r=R,z0=sp['bare'],z1=H)
 elif sp.get('kind')=='column':
  R,H=column(M,rnd,sp);blocks.append(dict(role='trunk',x=0,y=0,r=round(sp['r']+.15,3)));canopy=dict(r=R,z0=sp['bare'],z1=H)
 else:
  for gx,gy,k in sp.get('grove',[(0,0,1.0)]):
   s=dict(sp);s.update(r=sp['r']*k,trunk=sp['trunk']*(.8+.2*k),crown_z=sp['crown_z']*(.75+.25*k),crown=tuple(c*k for c in sp['crown']),limb_len=sp['limb_len']*k,
    card=sp['card']*(.8+.2*k),lobes=max(0,int(sp.get('lobes',26)*k)) if sp.get('lobes',26) else 0)
   tips,cc,cr=broadleaf(M,rnd,s,(gx,gy,0))
   if s.get('paint',True) and s.get('roots',5) and s.get('tufts',True):base_tufts(M,rnd,s['r'],(gx,gy,0))
   if s.get('lobes',26):foliage_cards(M,rnd,s,tips,cc,cr)
   if s.get('fruit'):fruits(M,rnd,s,cc,cr)
   if s.get('strands'):
    # strands hang in separate cascades (like the painting), not as one even curtain round the crown
    willow_clumps(M,rnd,s,cc,cr)
   blocks.append(dict(role='trunk',x=gx,y=gy,r=round(s['r']+.15,3)))
   if s.get('snow_tips'):
    # bare winter tree (20 Dec 2026): snow lies in small pads on the twig ends
    for q,e,r in s['_segs']:
     if rnd.random()<s['snow_tips']:
      up=(0,0,r*.55);w=r*.95+.012;snow_ridge(M,rnd,[add(add(q,mul(sub(e,q),t/3)),up) for t in range(4)],w*rnd.uniform(1.1,1.6),w*1.4+.02,1.0,4)
  canopy=dict(r=max(sp['crown'][0],4),z0=sp['trunk'],z1=sp['crown_z']+sp['crown'][2])
  if sp.get('ground'):ground_leaves(M,rnd,sp['ground'],sp['crown'][0]*.9,40)
 return M,dict(version=1,axes='GLB XZ ground, Y up. Gameplay local (u,v,h) maps to GLB (u,h,-v).',blocks=blocks,floors=[],doors=[],
  canopy={k:round(v,2) for k,v in canopy.items()},name=('Plant · ' if sp.get('kind') in ('bush','tuft','arch') else 'Tree · ')+name,
  source=('assets/village-town/'+sp['src']) if sp.get('src') else 'procedural (no 2D picture)')
# ---------------------------------------------------------------- output
def emit(M,site,out,foliage=None):
 P=np.array(M.P,'f');N=np.array(M.N,'f');T=np.array(M.T,'f');C=np.array(M.C,'f');I=np.array(M.I,'I');K=np.array(M.kind)
 # single-sided material, every triangle twice (both windings): three.js flips the normal of a back face on double-sided
 # materials, which turns half the crown toward the dark ground light; with two copies both sides keep the crown normal
 I=np.concatenate([I,I.reshape(-1,3)[:,::-1].ravel()])
 ao=np.zeros(len(P),'f')
 if os.path.exists('./ao.so'):
  # ao.so (from the building skill) assumes a model of about 16 m around z=5: bake on a scaled copy
  ext=np.linalg.norm(P-[0,0,5],axis=1).max();k=min(1.0,16.5/ext)
  va=np.ascontiguousarray(((P-[0,0,5])*k+[0,0,5]).astype('f'));f=np.ascontiguousarray(I.reshape(-1,3))
  ct.CDLL('./ao.so').bake(len(va),f.size,*[ct.c_void_p(a.ctypes.data) for a in (va,f,ao)])
 else:ao[:]=1
 light=np.where(K==1,.74+.26*ao,.56+.44*ao)
 col=np.clip(C*light[:,None],0,1)
 rgba=np.concatenate([np.round(255*col**2.2*1.0).clip(0,255),np.full((len(P),1),255)],1).astype('B')
 Pg=P[:,[0,2,1]].copy();Pg[:,2]*=-1;Ng=N[:,[0,2,1]].copy();Ng[:,2]*=-1
 Ng/=np.linalg.norm(Ng,axis=1,keepdims=True)+1e-9
 bufs=[Pg.astype('f').tobytes(),Ng.astype('f').tobytes(),T.tobytes(),rgba.tobytes(),I.tobytes()]
 views=[];d=b''
 for b in bufs:views.append(dict(buffer=0,byteOffset=len(d),byteLength=len(b)));d+=b+bytes(-len(b)%4)
 g=dict(asset=dict(version='2.0',generator='agrenor trees.py'),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(mesh=0,name='Agrenor | '+site['name'])],
  meshes=[dict(primitives=[dict(attributes=dict(POSITION=0,NORMAL=1,TEXCOORD_0=2,COLOR_0=3),indices=4,material=0)])],
  materials=[dict(name='Agrenor | foliage atlas',doubleSided=False,alphaMode='MASK',alphaCutoff=.5,pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=1,baseColorTexture=dict(index=0)))],
  textures=[dict(source=0,sampler=0)],samplers=[dict(magFilter=9729,minFilter=9987,wrapS=33071,wrapT=33071)],
  accessors=[dict(bufferView=0,componentType=5126,count=len(P),type='VEC3',min=Pg.min(0).tolist(),max=Pg.max(0).tolist()),
   dict(bufferView=1,componentType=5126,count=len(P),type='VEC3'),dict(bufferView=2,componentType=5126,count=len(P),type='VEC2'),
   dict(bufferView=3,componentType=5121,count=len(P),type='VEC4',normalized=True),dict(bufferView=4,componentType=5125,count=I.size,type='SCALAR')])
 if foliage:g['images']=[dict(uri=foliage+'/foliage.png')]
 else:
  png=open('foliage.png','rb').read();g['bufferViews']=None
  views.append(dict(buffer=0,byteOffset=len(d),byteLength=len(png)));d+=png+bytes(-len(png)%4);g['images']=[dict(bufferView=5,mimeType='image/png')]
 g['bufferViews']=views;g['buffers']=[dict(byteLength=len(d))];g['nodes'][0]['extras']={'agrenor':site}
 j=json.dumps(g).encode();j+=b' '*(-len(j)%4)
 open(out+'.glb','wb').write(struct.pack('<4sIIII',b'glTF',2,28+len(j)+len(d),len(j),0x4e4f534a)+j+struct.pack('<II',len(d),0x004e4942)+d)
 open(out+'.site.json','w').write(json.dumps(site,indent=2))
 print(out,len(P),'verts',I.size//3,'tris (both windings)')
if __name__=='__main__':
 name=sys.argv[1];assert name in SPECIES,'species: '+' '.join(SPECIES)
 M,site=build(name,int(sys.argv[2]) if len(sys.argv)>2 else None)
 emit(M,site,('plant-' if SPECIES[name].get('kind') in ('bush','tuft','arch') else 'tree-')+name,os.environ.get('AGRENOR_FOLIAGE'))
