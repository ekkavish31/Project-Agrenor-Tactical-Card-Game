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
def snow_lump(M,c,fl,rx,ry,rz,tint=1.0):
 """flattened half-dome of snow lying on a branch: fl = branch direction (horizontal)"""
 side=norm(cross((0,0,1),fl));uv=white_uv();base=len(M.P);nu,nv=8,3
 for j in range(nv+1):
  ph=j/nv*math.pi/2
  for i in range(nu):
   a=i/nu*tau;dx,dy,dz=math.cos(a)*math.cos(ph),math.sin(a)*math.cos(ph),math.sin(ph)
   M.P.append(add(c,add(add(mul(fl,dx*rx),mul(side,dy*ry)),(0,0,dz*rz-.03))))
   M.N.append(norm(add(add(mul(fl,dx),mul(side,dy)),(0,0,dz*1.6+.4))));M.T.append(uv);M.C.append((tint*.94,tint*.98,tint*1.08));M.kind.append(0)
 for j in range(nv):
  for i in range(nu):
   a,b=base+j*nu+i,base+j*nu+(i+1)%nu;c_,d=b+nu,a+nu
   M.I+=[a,b,c_,a,c_,d]
# ---------------------------------------------------------------- broadleaf skeleton
def broadleaf(M,rnd,sp,origin=(0,0,0)):
 """trunk + recursive limbs; leaf clumps on the last two orders; returns the trunk radius and crown (centre, radii)"""
 H,r0=sp['trunk'],sp['r']
 LX,LY=sp.get('lean',(0,0))   # windswept trees (20 Dec 2026): trunk and crown lean downwind; 0 for every older species
 crown_c=add(origin,(LX*sp['crown_z'],LY*sp['crown_z'],sp['crown_z']));crown_r=sp['crown']
 tips=[]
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
   v=M.limb(q,nq,r*(1-.45*k/segs),rr,sp['bark'],8 if r>.12 else 6 if r>.04 else 4,v);q=nq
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
 'pink':((.62,.48,.62),(.9,.84,.9),(1.0,.98,.96)),
 # 20 Dec 2026 · regional variants: the same painted cells, tinted for each species (older species never use these)
 'lime':((.3,.44,.38),(.8,.88,.6),(1.0,1.0,.58)),'dark':((.2,.33,.42),(.55,.68,.6),(.84,.9,.62)),
 'silver':((.4,.48,.52),(.78,.86,.84),(.97,1.0,.9)),'copper':((.26,.13,.2),(.46,.24,.32),(.7,.4,.42)),
 'gold':((.6,.48,.22),(1.0,.88,.3),(1.0,.98,.42))}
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
def conifer(M,rnd,sp,origin=(0,0,0)):
 H,r0,R=sp['height'],sp['r'],sp['crown']
 v=rnd.random();n=6;p=origin
 for i in range(4):
  a=i*tau/4+rnd.uniform(-.3,.3);M.limb(add(origin,(0,0,r0*1.2)),add(origin,(math.cos(a)*r0*2.4,math.sin(a)*r0*2.4,-.1)),r0*.5,r0*.1,sp['bark'],6)
 for k in range(n):
  q=add(origin,(rnd.uniform(-.03,.03),rnd.uniform(-.03,.03),H*(k+1)/n))
  v=M.limb(p,q,r0*(1-.9*k/n),r0*(1-.9*(k+1)/n)+.01,sp['bark'],10,v);p=q
 z=sp['bare'];cell=sp['cell'];step=sp.get('whorl',.42)
 paint=sp.get('paint',False);pcell=sp.get('paint_cell','pine-paint');pside=sp.get('cell_side') and pcell=='pine-paint' and 'fir-paint' or pcell
 while z<H-.3:
  t=(z-sp['bare'])/(H-sp['bare']);L=R*(1-t)**sp.get('shape',.95)*rnd.uniform(.85,1.1)+.35
  k=rnd.randint(5,7);phase=rnd.uniform(0,tau)
  for i in range(k):
   a=phase+i*tau/k+rnd.uniform(-.25,.25);droop=sp.get('droop',.25)*(1-t)+rnd.uniform(-.05,.1)
   d=norm((math.cos(a),math.sin(a),-droop));p0=add(origin,(0,0,z));p1=add(p0,mul(d,L))
   M.limb(p0,p1,max(.02,r0*.35*(1-t)),.01,sp['bark'],4)
   right=norm((-math.sin(a),math.cos(a),0))
   # sprigs along the branch, flat and slightly tipped up, plus one standing card for depth
   m=max(2,int(L/.55))
   for j in range(m):
    f=(j+.6)/m;c=add(p0,mul(d,L*f*.95));s=(.85+.6*(1-f))*sp.get('card',1.0)*min(1.3,.5+L*.35)
    tip=norm(add(d,(0,0,rnd.uniform(.05,.3))));side=norm(cross(tip,(0,0,1)))
    w=s*rnd.uniform(.9,1.2);up_n=norm(cross(side,tip))
    tt=(.82+.18*t)*rnd.uniform(.92,1.05)*sp.get('bright',1.0)
    if paint:
     # painted tiers (18 Dec 2026): each whorl is a lit skirt, bright toward its tips and the top of the tree, dark at the trunk
     q=ramp(sp,.12+.55*f+.3*t+rnd.uniform(-.1,.1));tt3=tuple(v*rnd.uniform(.95,1.05)*sp.get('paint_bright',1.0) for v in q)
    else:tt3=(tt,tt,tt)
    M.card(add(c,mul(tip,-s*.45)),side,tip,w,s,pcell if paint and rnd.random()<sp.get('snow_mix',1.0) else cell if rnd.random()<sp.get('snow_mix',1.0) else sp.get('cell_side',cell),tt3,norm(add(add(up_n,mul((math.cos(a),math.sin(a),0),.8)),(0,0,.6))))
    if sp.get('snow_pads') and j==min(1,m-2):
     # heavy snow load lying flat on the branch (seen from the game camera as the painted white pads)
     fl=norm((d[0],d[1],0));sz=s*(.6+.3*(1-t))
     snow_lump(M,add(c,mul(fl,L*.12)),fl,L*.42,sz*.42,sz*.2,rnd.uniform(1.35,1.5))
    if j%2==0:
     M.card(add(c,mul(tip,-s*.4)),(0,0,1),tip,s*.7,s*.9,pside if paint else sp.get('cell_side',cell),tuple(v*.62 for v in tt3) if paint else (tt*.9,tt*.9,tt*.9),norm((math.cos(a),math.sin(a),.9)))
  z+=step*rnd.uniform(.8,1.2)
 # leader at the top
 for i in range(4):
  b=i*tau/4;c=add(origin,(0,0,H-.9));M.card(c,(math.cos(b),math.sin(b),0),(0,0,1),.9,1.5,pcell if paint else sp.get('cell_side',cell),ramp(sp,.9) if paint else (1,1,1),norm((math.cos(b+tau/4),math.sin(b+tau/4),.5)))
 return R,H
# ---------------------------------------------------------------- willow strands
def willow_strands(M,rnd,tips,crown_c,crown_r,n_per):
 for q,d,depth in tips:
  for i in range(n_per):
   a=rnd.uniform(0,tau);right=(math.cos(a),math.sin(a),0);L=rnd.uniform(2.2,3.8)*min(1,(q[2]-.3)/3.5)
   top=add(q,(rnd.gauss(0,.3),rnd.gauss(0,.3),rnd.uniform(-.1,.25)))
   e=sub(top,crown_c);out=norm((e[0],e[1],max(e[2],0)+.3))
   t=rnd.uniform(.85,1.05)*(.7+.3*min(1,math.hypot(e[0],e[1])/crown_r[0]))
   M.card(add(top,(0,0,-L)),right,(0,0,1),rnd.uniform(.45,.7),L,'willow',(t,t,t),out)
def willow_clumps(M,rnd,sp,cc,cr):
 """the painted willow is tiers of rounded clumps, each with a fringe of strands that bow out and then hang;
 lower tiers hang longer, so the tree reads as stacked umbrellas instead of one straight curtain"""
 K=sp.get('cascades',14);per=sp['strands']//K
 for c_ in range(K):
  tier=c_%3;z=(.75,.35,-.05)[tier]+rnd.uniform(-.08,.08);a0=c_*2.39996+rnd.uniform(-.2,.2)
  rad=math.sqrt(max(0,1-z*z))*(.82+.12*tier)
  lc=add(cc,(cr[0]*rad*math.cos(a0),cr[1]*rad*math.sin(a0),cr[2]*z))
  foliage_cards(M,rnd,dict(sp,cell='willow',cell2=sp['cell'],mix=.45,lobes=0,cards=0),[],lc,(1.3,1.3,.8))
  for _ in range(18):
   d=norm((rnd.gauss(0,1),rnd.gauss(0,1),abs(rnd.gauss(0,1))*.6));p=add(lc,mul(d,rnd.uniform(.4,1.1)))
   up=norm(add(d,(0,0,.6)));right=norm(cross(up,(0,0,1)))
   t=rnd.uniform(.9,1.05);M.card(add(p,mul(up,-.4)),right,up,1.0,1.0,'willow' if rnd.random()<.6 else sp['cell'],(t,t,t),norm(add(d,(0,0,.8))))
  for i in range(per):
   a=a0+rnd.gauss(0,.55);r0=rnd.uniform(.6,1.25)
   top=add(lc,(r0*math.cos(a),r0*math.sin(a),rnd.uniform(-.35,.15)))
   outd=(math.cos(a),math.sin(a),0);right=(-math.sin(a),math.cos(a),0)
   e=sub(top,cc);out=norm((e[0],e[1],max(e[2],0)+.4))
   t=rnd.uniform(.85,1.05)*(.78+.1*tier+.12*(1-tier/2))
   # bow: a short card leaning out and down from the clump
   b=.55;bow_up=norm((-outd[0]*.8,-outd[1]*.8,1));M.card(add(top,mul(bow_up,-b)),right,bow_up,rnd.uniform(.4,.6),b,'willow',(t,t,t),out)
   # hang: longer straight-down card below the bow; low tiers longer
   L=rnd.uniform(1.0,1.9)*(1+.35*tier)*min(1,(top[2]-.4)/3.0)
   if L>.3:M.card(add(add(top,(outd[0]*b*.8,outd[1]*b*.8,-b*.6)),(0,0,-L)),right,(0,0,1),rnd.uniform(.4,.62),L,'willow',(t*.96,t*.96,t*.96),out)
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
 'blossom':dict(OAKB,paint_cell='blossom',paint_lit='blossom',ramp='pink',src='nature/tree-blossom.webp',seed=17,cell='blossom',bright=.95,tint=(1.0,.84,.9),r=.42,trunk=2.0,crown_z=4.6,crown=(3.4,3.4,2.9),limb_len=2.0,
  limb_angle=(.45,.8),cards=2,card=1.25,lobes=24,per_lobe=40,ground='blossom'),
 'dead':dict(OAKB,src='nature/w1-dead-tree.webp',seed=18,bark='dead',r=.7,trunk=3.0,crown_z=6.0,crown=(3.6,3.6,3.0),limbs=4,limb_angle=(.35,.8),
  limb_len=3.0,depth=5,kids=(2,3),spread=(.5,1.0),cards=0,lobes=0,roots=7),
 'grove':dict(OAKB,src='nature/w1-oak-grove.webp',seed=19,grove=[(0,0,1.0),(-3.4,2.2,.8),(3.0,1.8,.75)]),
 'willow':dict(OAKB,paint=False,src='nature/w1-swamp-willow.webp',seed=20,bark='willow',cell='round-green',r=.7,trunk=2.2,crown_z=5.8,crown=(4.4,4.4,2.4),
  limbs=6,limb_angle=(.5,.85),limb_len=3.2,up=.14,depth=3,cards=1,lobes=6,per_lobe=10,card=1.0,strands=900,cascades=15,roots=7),
 'pine':dict(kind='conifer',paint=True,src='nature/pine.webp',seed=21,bark='pine',cell='pine-needles',height=10.5,r=.34,crown=3.4,bare=1.6,whorl=.4,shape=.9,droop=.15,card=1.3),
 'pine-b':dict(kind='conifer',paint=True,paint_cell='fir-paint',paint_bright=1.3,src='props/pine-tree.webp',seed=22,bark='pine',cell='pine-needles',height=10.0,r=.3,crown=3.1,bare=1.1,whorl=.38,shape=1.0,bright=1.1,card=1.25),
 'conifer':dict(kind='conifer',paint=True,paint_cell='fir-paint',src='nature/tree-conifer.webp',seed=23,bark='pine',cell='fir-needles',height=10.0,r=.3,crown=3.3,bare=.7,whorl=.32,shape=1.0,card=1.35,bright=1.35),
 'fir':dict(kind='conifer',paint=True,paint_cell='fir-paint',src='nature/w1-fir-tree.webp',seed=24,bark='pine',cell='fir-needles',height=11.5,r=.32,crown=3.0,bare=.9,whorl=.32,shape=1.05,droop=.35,bright=1.25,card=1.25),
 'snow-pine':dict(kind='conifer',src='nature/w1-snow-pine.webp',seed=25,bark='pine',cell='snow-needles',cell_side='fir-needles',snow_mix=.25,snow_pads=True,height=10.0,r=.32,crown=3.2,bare=.8,whorl=.34,shape=1.0,droop=.3,bright=1.3,card=1.3),
 # no 2D picture: species that widen the choice per biome (src None)
 'maple':dict(OAKB,paint_cell='maple',paint_lit='maple',ramp='warm',src=None,seed=31,cell='maple',bark='maple',r=.46,trunk=2.8,crown_z=5.8,crown=(3.9,3.9,3.0),ground='maple',lobes=26,per_lobe=38),
 'birch':dict(OAKB,paint_cell='birch',paint_lit='birch',src=None,seed=32,cell='birch',bark='birch',r=.24,trunk=4.2,crown_z=7.0,crown=(2.5,2.5,3.4),limbs=5,limb_angle=(.25,.55),limb_len=2.2,
  up=.14,card=1.05,lobes=22,per_lobe=30,roots=3),
 'cypress':dict(kind='conifer',src=None,seed=33,bark='cypress',cell='cypress',height=9.0,r=.26,crown=1.35,bare=.35,whorl=.26,shape=.55,droop=-.45,card=1.05,bright=1.25),
 'apple':dict(OAKB,paint_cell='apple',paint_lit='apple',src=None,seed=34,cell='apple',cell2='broad-green',mix=.35,r=.3,trunk=1.5,crown_z=3.5,crown=(2.6,2.6,1.9),limbs=4,limb_angle=(.7,1.1),
  limb_len=1.9,depth=3,card=1.15,lobes=18,per_lobe=30,roots=3),
 'sapling':dict(OAKB,src=None,seed=35,r=.13,trunk=1.7,crown_z=3.0,crown=(1.4,1.4,1.3),limbs=3,limb_len=1.0,depth=3,card=.9,lobes=10,per_lobe=24,roots=0),
 # 20 Dec 2026 · regional variants (user: "more tree variants for variety that still suit each town's style"): no 2D picture;
 # each reuses the painted cells of atlas v3 with its own shape, bark and colour ramp, so the foliage atlas is unchanged
 # temperate (Talchor heartland)
 'linden':dict(OAKB,paint_lit='round-clump',ramp='lime',src=None,seed=51,r=.5,trunk=3.2,crown_z=6.6,crown=(3.3,3.3,3.9),limbs=5,limb_angle=(.3,.6),
  limb_len=2.6,up=.12,lobes=28,per_lobe=36),
 'beech':dict(OAKB,ramp='dark',src=None,seed=52,bark='dead',bark_tint=(1.25,1.25,1.3),r=.55,trunk=3.4,crown_z=7.0,crown=(4.5,4.5,3.5),limbs=5,
  limb_angle=(.45,.8),limb_len=3.0,up=.1,lobes=32,per_lobe=36),
 'copper-beech':dict(OAKB,paint_cell='maple',paint_lit='maple',ramp='copper',src=None,seed=53,bark='dead',bark_tint=(1.25,1.25,1.3),r=.52,trunk=3.0,
  crown_z=6.4,crown=(4.0,4.0,3.2),limbs=5,limb_angle=(.45,.85),limb_len=2.8,lobes=28,per_lobe=36,bright=.82),
 'elm':dict(OAKB,src=None,seed=54,r=.5,trunk=3.6,crown_z=8.0,crown=(5.0,5.0,2.1),limbs=6,limb_angle=(.3,.55),limb_len=3.9,up=.16,
  spread=(.35,.7),lobe_r=1.05,lobes=30,per_lobe=32),
 'hazel':dict(OAKB,src=None,seed=55,ramp='lime',r=.13,trunk=1.1,crown_z=2.5,crown=(1.7,1.7,1.5),limbs=3,limb_angle=(.25,.55),limb_len=1.1,depth=3,
  card=.95,lobes=11,per_lobe=26,roots=0,grove=[(0,0,1.0),(.9,.4,.85),(-.6,.8,.8)]),
 'blossom-b':dict(OAKB,paint_cell='blossom',paint_lit='blossom',ramp='pink',src=None,seed=56,cell='blossom',bright=.97,tint=(1.0,.88,.94),r=.4,trunk=1.8,
  crown_z=4.0,crown=(4.0,4.0,2.2),limbs=5,limb_angle=(.75,1.15),limb_len=2.4,up=.03,card=1.2,lobes=26,per_lobe=36,ground='blossom'),
 'autumn-gold':dict(OAKB,paint_cell='birch',paint_lit='birch',cell2='autumn',mix=.5,ramp='gold',src=None,seed=57,cell='autumn',r=.5,trunk=2.9,crown_z=6.0,crown=(3.7,3.7,3.2),
  limb_angle=(.4,.8),lobes=26,ground='autumn'),
 'birch-gold':dict(OAKB,paint_cell='birch',paint_lit='birch',ramp='gold',src=None,seed=58,cell='birch',bark='birch',r=.24,trunk=4.2,crown_z=7.0,
  crown=(2.4,2.4,3.4),limbs=5,limb_angle=(.25,.55),limb_len=2.2,up=.14,card=1.05,lobes=22,per_lobe=30,roots=3,ground='autumn'),
 # lake shore and wet ground
 'alder':dict(OAKB,ramp='dark',src=None,seed=59,bark='willow',r=.36,trunk=3.0,crown_z=6.0,crown=(2.7,2.7,3.6),limbs=5,limb_angle=(.35,.65),limb_len=2.2,
  up=.1,card=1.2,lobes=24,per_lobe=34,roots=4),
 'poplar':dict(kind='conifer',src=None,seed=60,bark='birch',cell='round-green',cell_side='bush',height=12.5,r=.3,crown=1.7,bare=1.6,whorl=.3,
  shape=.45,droop=-.6,card=1.25,bright=1.05),   # Lombardy poplar: a leafy column (upswept branches), lighter and taller than the cypress
 # warm south and west (Urathal river farms, Noluth plains, Palfren coast)
 'olive':dict(OAKB,paint_cell='birch',paint_lit='birch',ramp='silver',src=None,seed=61,bark='dead',bark_tint=(1.1,1.08,1.05),r=.5,trunk=2.1,crown_z=4.4,
  crown=(3.2,3.2,1.7),lobe_r=1.0,bright=.88,limbs=5,limb_angle=(.6,1.05),limb_len=2.2,up=.02,card=1.05,lobes=24,per_lobe=32,roots=6),
 'umbrella-pine':dict(OAKB,paint_cell='pine-paint',paint_lit='pine-paint',src=None,seed=62,bark='pine',bark_tint=(1.2,1.1,1.05),r=.42,trunk=5.4,
  crown_z=8.0,crown=(4.4,4.4,1.3),limbs=5,limb_angle=(.55,.95),limb_len=3.0,up=.12,card=1.4,lobes=26,per_lobe=32,roots=4),
 'holm-oak':dict(OAKB,paint_lit='oak-clump',ramp='dark',src=None,seed=63,r=.5,trunk=2.2,crown_z=5.0,crown=(3.4,3.4,2.9),limb_len=2.3,limb_angle=(.45,.85),
  card=1.3,lobes=26,per_lobe=40,roots=5),
 'windswept-pine':dict(OAKB,paint_cell='pine-paint',paint_lit='pine-paint',ramp='dark',src=None,seed=64,bark='pine',bark_tint=(1.2,1.1,1.05),r=.38,
  trunk=4.2,crown_z=6.2,crown=(3.6,2.4,1.5),lean=(.32,.06),limbs=5,limb_angle=(.6,1.0),limb_len=2.6,up=.06,card=1.35,lobes=22,per_lobe=32,roots=4),
 # cold north (Nuleth, mines, northern forest)
 'spruce':dict(kind='conifer',paint=True,paint_cell='fir-paint',src=None,seed=65,bark='pine',cell='fir-needles',height=13.0,r=.34,crown=2.5,bare=.6,
  whorl=.3,shape=1.0,droop=.45,bright=1.0,paint_bright=.9,card=1.15),
 'larch':dict(kind='conifer',paint=True,paint_cell='pine-paint',paint_bright=1.12,src=None,seed=66,bark='pine',cell='pine-needles',height=11.5,r=.3,
  crown=3.0,bare=1.4,whorl=.5,shape=.95,droop=.3,card=1.1),
 'snow-spruce':dict(kind='conifer',src=None,seed=67,bark='pine',cell='snow-needles',cell_side='fir-needles',snow_mix=.3,snow_pads=True,height=12.0,r=.32,
  crown=2.4,bare=.6,whorl=.3,shape=1.0,droop=.4,bright=1.15,card=1.15),
 'snow-fir-young':dict(kind='conifer',src=None,seed=68,bark='pine',cell='snow-needles',cell_side='fir-needles',snow_mix=.3,snow_pads=True,height=5.2,
  r=.17,crown=1.8,bare=.35,whorl=.3,shape=1.0,droop=.3,bright=1.3,card=.95),
 'birch-winter':dict(OAKB,src=None,seed=69,bark='birch',r=.24,trunk=4.2,crown_z=7.0,crown=(2.5,2.5,3.4),limbs=5,limb_angle=(.25,.55),limb_len=2.2,
  up=.14,depth=5,cards=0,lobes=0,roots=3,tufts=False,snow_tips=.3),
 'rowan':dict(OAKB,paint_cell='apple',paint_lit='apple',src=None,seed=70,cell='apple',cell2='broad-green',mix=.4,r=.26,trunk=2.0,crown_z=4.2,
  crown=(2.3,2.3,2.2),limbs=4,limb_angle=(.4,.8),limb_len=1.8,depth=3,card=1.1,lobes=18,per_lobe=30,roots=3),
 # low plants (plant-*): no trunk to speak of
 'bush':dict(kind='bush',src='nature/bush-small.webp',seed=41,cell='bush',cell2='broad-green',mix=.35,crown=(1.1,1.1,.8),card=.95,lobes=9,per_lobe=34),
 'bush-flowers':dict(kind='bush',src='nature/w1-bush-flowers.webp',seed=42,cell='bush',cell2='flower-bush',mix=.22,tint=(.7,.85,.66),crown=(1.2,1.2,.85),card=1.0,lobes=10,per_lobe=34),
 'hedge':dict(kind='bush',src='decor/hedge-row.webp',seed=43,cell='round-green',cell2='bush',mix=.3,crown=(2.0,.6,.8),card=.9,density=240,box=True),
 'hedge-2':dict(kind='bush',src='decor/hedge-row.webp',seed=46,cell='round-green',cell2='bush',mix=.3,crown=(1.0,.6,.8),card=.9,density=240,box=True),
 'hedge-1':dict(kind='bush',src='decor/hedge-row.webp',seed=47,cell='round-green',cell2='bush',mix=.3,crown=(.5,.6,.8),card=.9,density=240,box=True),
 # hedge gate: two clipped stubs either side of a 1.6 m opening joined by a leafy arch over it (17 Dec 2026, fence plan)
 'hedge-gate':dict(kind='arch',src='decor/hedge-row.webp',seed=48,cell='round-green',cell2='bush',mix=.3,crown=(.35,.6,.8),card=.9,density=240,box=True,gap=1.6,top=2.35),
 'juniper':dict(kind='bush',src=None,seed=49,cell='fir-needles',cell2='pine-needles',mix=.35,crown=(.8,.8,1.1),card=.85,lobes=9,per_lobe=34),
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
 else:
  for gx,gy,k in sp.get('grove',[(0,0,1.0)]):
   s=dict(sp);s.update(r=sp['r']*k,trunk=sp['trunk']*(.8+.2*k),crown_z=sp['crown_z']*(.75+.25*k),crown=tuple(c*k for c in sp['crown']),limb_len=sp['limb_len']*k,
    card=sp['card']*(.8+.2*k),lobes=max(0,int(sp.get('lobes',26)*k)) if sp.get('lobes',26) else 0)
   tips,cc,cr=broadleaf(M,rnd,s,(gx,gy,0))
   if s.get('paint',True) and s.get('roots',5) and s.get('tufts',True):base_tufts(M,rnd,s['r'],(gx,gy,0))
   if s.get('lobes',26):foliage_cards(M,rnd,s,tips,cc,cr)
   if s.get('strands'):
    # strands hang in separate cascades (like the painting), not as one even curtain round the crown
    willow_clumps(M,rnd,s,cc,cr)
   blocks.append(dict(role='trunk',x=gx,y=gy,r=round(s['r']+.15,3)))
   if s.get('snow_tips'):
    # bare winter tree (20 Dec 2026): snow lies in small pads on the twig ends
    for q,d,depth in tips:
     if rnd.random()<s['snow_tips']:
      fl=norm((d[0],d[1],0)) if abs(d[2])<.97 else (1,0,0);k_=rnd.uniform(.7,1.1)
      snow_lump(M,add(q,(0,0,.02)),fl,.24*k_,.11*k_,.07*k_,rnd.uniform(1.3,1.45))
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
