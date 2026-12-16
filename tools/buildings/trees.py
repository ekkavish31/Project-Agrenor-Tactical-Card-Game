"""Realistic 3D trees for Agrenor, one species per 2D picture in assets/village-town/nature/ (16 Dec 2026).
Procedural: a branching skeleton of tapered round limbs (bark strips) and alpha cut-out leaf cards (clumps of leaves,
needle sprigs, willow strands) from the shared foliage atlas made by foliage_atlas.py. Crown normals point out of the crown
so the foliage lights as one soft mass; AO from the building skill's ao.so darkens the inside of the crown.
  python3 foliage_atlas.py foliage.png                     (once, in the work folder; ao.so must be there too)
  python3 <repo>/tools/buildings/trees.py <species> [seed]   → tree-<species>.glb · .site.json
  AGRENOR_FOLIAGE=agrenor-foliage-v1 → the GLB points at <folder>/foliage.png instead of embedding it.
Frame: Z up while building; the GLB is Y up like every kit model ((x,y,z) → (x,z,−y)). Units are metres."""
import sys,os,json,struct,math,random,ctypes as ct
import numpy as np
tau=math.tau
CELL={'broad-green':0,'round-green':1,'autumn':2,'blossom':3,'pine-needles':4,'fir-needles':5,'willow':6,'snow-needles':7}
BARK={'oak':0,'pine':1,'willow':2,'dead':3}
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
 def __init__(s):s.P=[];s.N=[];s.T=[];s.C=[];s.I=[];s.kind=[]   # kind 0 bark, 1 leaf
 def limb(s,p0,p1,r0,r1,bark,n=8,v0=0.0,tint=(1,1,1)):
  """tapered round limb p0→p1; returns the v where the bark texture stops so the next piece continues it"""
  d=norm(sub(p1,p0));u,v=basis(d);L=math.sqrt(dot(sub(p1,p0),sub(p1,p0)))
  circ=tau*max(r0,.02);span=L/(2*circ)
  cu=BARK[bark]/4;base=len(s.P)
  for k,(p,r,vv) in enumerate([(p0,r0,v0),(p1,r1,v0+span)]):
   for i in range(n+1):
    a=i/n*tau;nr=add(mul(u,math.cos(a)),mul(v,math.sin(a)))
    s.P.append(add(p,mul(nr,r)));s.N.append(nr);s.T.append((cu+.25*i/n*.98+.0025,.5+.5*((vv%1.0)*.98+.01)));s.C.append(tint);s.kind.append(0)
  # the strip may wrap past the bottom of the cell: split the v so it never runs backwards
  if (v0%1.0)>((v0+span)%1.0) and span<1:
   for i in range(n+1):s.T[base+n+1+i]=(s.T[base+n+1+i][0],.5+.5*.99)
  for i in range(n):
   a,b,c,d_=base+i,base+i+1,base+n+2+i,base+n+1+i
   s.I+= [a,b,c,a,c,d_]
  return v0+span
 def card(s,c,right,up,w,h,cell,tint,nrm,anchor='bottom'):
  """leaf card: centre-bottom (or centre) at c, spanning right·w × up·h, texture cell; nrm = lighting normal"""
  cx,cy=(CELL[cell]%4)*.25,(CELL[cell]//4)*.25;base=len(s.P)
  o=c if anchor=='center' else add(c,mul(up,h/2))
  for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]:
   s.P.append(add(o,add(mul(right,i*w/2),mul(up,j*h/2))));s.N.append(nrm)
   s.T.append((cx+.25*(i+1)/2*.99+.001,cy+.25*(1-(j+1)/2)*.99+.001));s.C.append(tint);s.kind.append(1)
  s.I+=[base,base+1,base+2,base,base+2,base+3]
# ---------------------------------------------------------------- broadleaf skeleton
def broadleaf(M,rnd,sp,origin=(0,0,0)):
 """trunk + recursive limbs; leaf clumps on the last two orders; returns the trunk radius and crown (centre, radii)"""
 H,r0=sp['trunk'],sp['r']
 crown_c=add(origin,(0,0,sp['crown_z']));crown_r=sp['crown']
 tips=[]
 # roots: flared buttresses that dive into the ground
 for i in range(sp.get('roots',5)):
  a=i*tau/sp.get('roots',5)+rnd.uniform(-.3,.3);L=r0*rnd.uniform(2.2,3.4)
  p0=add(origin,(math.cos(a)*r0*.3,math.sin(a)*r0*.3,r0*1.6));p1=add(origin,(math.cos(a)*L,math.sin(a)*L,-.15))
  M.limb(p0,p1,r0*.55,r0*.12,sp['bark'],7)
 # trunk with a gentle lean and wobble
 lean=(rnd.uniform(-.06,.06),rnd.uniform(-.06,.06),1);p=origin;v=rnd.random();d=norm(lean);n=5
 for k in range(n):
  q=add(p,mul(norm(add(d,(rnd.uniform(-.08,.08),rnd.uniform(-.08,.08),0))),H/n))
  v=M.limb(p,q,r0*(1-.32*k/n)*(1.15 if k==0 else 1),r0*(1-.32*(k+1)/n),sp['bark'],12,v);p=q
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
def foliage_cards(M,rnd,sp,tips,crown_c,crown_r):
 """leaf cards in lobes: clumps on the crown surface (each shaded as its own rounded mass, like the painted trees),
 inner clumps so the crown is not hollow, and a few cards on every twig tip so the clumps sit on real branches"""
 cell=sp['cell'];lobes=[]
 n=sp.get('lobes',26)
 for i in range(n):
  # spread lobe centres over the upper 4/5 of the ellipsoid (golden spiral), pushed in a little at random
  z=1-1.3*(i+.5)/n;a=i*2.39996+rnd.uniform(-.2,.2);rad=math.sqrt(max(0,1-z*z))
  k=rnd.uniform(.72,.9);lobes.append((add(crown_c,(crown_r[0]*rad*math.cos(a)*k,crown_r[1]*rad*math.sin(a)*k,crown_r[2]*z*k)),rnd.uniform(.9,1.25),rnd.uniform(.8,1.08)*(.92+.14*z)))
 for i in range(n//3):lobes.append((add(crown_c,(rnd.uniform(-.45,.45)*crown_r[0],rnd.uniform(-.45,.45)*crown_r[1],rnd.uniform(-.1,.5)*crown_r[2])),.9,.78))
 LR=sp.get('lobe_r',1.25)
 def put(p,lc,lk,tint_k=1.0):
  e=sub(p,crown_c);rel=math.sqrt((e[0]/crown_r[0])**2+(e[1]/crown_r[1])**2+(e[2]/crown_r[2])**2)
  out=norm((e[0]/crown_r[0]**2,e[1]/crown_r[1]**2,e[2]/crown_r[2]**2));lo=norm(sub(p,lc)) if lc else out
  nrm=norm(add(add(mul(out,.5),mul(lo,.4)),(0,0,.75)))   # foliage normals lean to the sky so no clump turns to the dark ground light
  up=norm(add(nrm,(rnd.uniform(-.8,.8),rnd.uniform(-.8,.8),rnd.uniform(-.1,.7))))
  right=norm(cross(up,(rnd.uniform(-1,1),rnd.uniform(-1,1),rnd.uniform(-1,1))))
  sz=sp['card']*rnd.uniform(.8,1.2)*lk
  shade=(.84+.16*min(1,rel))*(1+.16*max(0,nrm[2]))
  t=rnd.uniform(.9,1.06)*shade*tint_k*sp.get('bright',1.0);tint=(t*rnd.uniform(.95,1.04),t,t*rnd.uniform(.92,1.02))
  M.card(add(p,mul(up,-sz*.4)),right,up,sz,sz,cell,tint,nrm)
 per=sp.get('per_lobe',34)
 for lc,lk,lt in lobes:
  for i in range(per):
   d=norm((rnd.gauss(0,1),rnd.gauss(0,1),rnd.gauss(0,1)*.8));r=LR*lk*(rnd.random()**.35)
   # each clump keeps its own light: the lit upper half of a clump is brighter, its underside darker
   put(add(lc,mul(d,r)),lc,lk,lt*(.86+.2*max(-.5,d[2])))
 for q,d,depth in tips:
  for i in range(sp.get('cards',2)):put(add(q,(rnd.gauss(0,.3),rnd.gauss(0,.3),rnd.gauss(0,.25))),None,.8,.92)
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
    M.card(add(c,mul(tip,-s*.45)),side,tip,w,s,cell,(tt,tt,tt),norm(add(add(up_n,mul((math.cos(a),math.sin(a),0),.8)),(0,0,.6))))
    if j%2==0:
     M.card(add(c,mul(tip,-s*.4)),(0,0,1),tip,s*.7,s*.9,cell,(tt*.9,tt*.9,tt*.9),norm((math.cos(a),math.sin(a),.9)))
  z+=step*rnd.uniform(.8,1.2)
 # leader at the top
 for i in range(4):
  b=i*tau/4;c=add(origin,(0,0,H-.9));M.card(c,(math.cos(b),math.sin(b),0),(0,0,1),.9,1.5,cell,(1,1,1),norm((math.cos(b+tau/4),math.sin(b+tau/4),.5)))
 return R,H
# ---------------------------------------------------------------- willow strands
def willow_strands(M,rnd,tips,crown_c,crown_r,n_per):
 for q,d,depth in tips:
  for i in range(n_per):
   a=rnd.uniform(0,tau);right=(math.cos(a),math.sin(a),0);L=rnd.uniform(2.2,3.8)*min(1,(q[2]-.3)/3.5)
   top=add(q,(rnd.gauss(0,.3),rnd.gauss(0,.3),rnd.uniform(-.1,.25)))
   e=sub(top,crown_c);out=norm((e[0],e[1],max(e[2],0)+.3))
   t=rnd.uniform(.85,1.05)*(.7+.3*min(1,math.hypot(e[0],e[1])/crown_r[0]))
   M.card(add(top,(0,0,-L)),right,(0,0,1),rnd.uniform(.3,.45),L,'willow',(t,t,t),out)
# ---------------------------------------------------------------- species (one per 2D picture)
OAKB=dict(bark='oak',cell='broad-green',r=.58,trunk=3.0,crown_z=6.2,crown=(4.2,4.2,3.2),limbs=4,limb_angle=(.5,.95),limb_len=2.8,
 depth=4,kids=(2,3),spread=(.45,.85),cards=2,card=1.5,lobes=26,roots=6)
SPECIES={
 'oak':dict(OAKB,src='nature/w1-oak-tree.webp',seed=11),
 'broadleaf':dict(OAKB,src='nature/broadleaf.webp',seed=12,r=.5,trunk=2.6,crown_z=5.8,crown=(4.0,4.0,2.7),limb_angle=(.7,1.1),up=.04),
 'old-oak':dict(OAKB,src='nature/old-oak.webp',seed=13,r=1.0,trunk=2.4,crown_z=5.6,crown=(5.4,5.4,3.0),limbs=5,limb_angle=(.85,1.25),limb_len=3.4,
  up=-.02,roots=9,card=1.45,lobes=34),
 'round':dict(OAKB,src='nature/tree-round.webp',seed=14,cell='round-green',r=.42,trunk=2.0,crown_z=4.7,crown=(3.3,3.3,3.1),limb_len=2.0,
  limb_angle=(.35,.7),cards=2,card=1.3,lobes=24,per_lobe=40,roots=4),
 'round-b':dict(OAKB,src='nature/tree-round-2.webp',seed=15,cell='round-green',r=.44,trunk=2.2,crown_z=5.0,crown=(3.5,3.5,3.0),limb_len=2.1,
  limb_angle=(.4,.75),cards=2,card=1.3,lobes=22,per_lobe=40,roots=5),
 'autumn':dict(OAKB,src='nature/w1-autumn-tree.webp',seed=16,cell='autumn',r=.5,trunk=2.6,crown_z=5.6,crown=(3.8,3.8,2.9),ground='autumn'),
 'blossom':dict(OAKB,src='nature/tree-blossom.webp',seed=17,cell='blossom',bright=.88,r=.42,trunk=2.0,crown_z=4.6,crown=(3.4,3.4,2.9),limb_len=2.0,
  limb_angle=(.45,.8),cards=2,card=1.25,lobes=24,per_lobe=40,ground='blossom'),
 'dead':dict(OAKB,src='nature/w1-dead-tree.webp',seed=18,bark='dead',r=.7,trunk=3.0,crown_z=6.0,crown=(3.6,3.6,3.0),limbs=4,limb_angle=(.35,.8),
  limb_len=3.0,depth=5,kids=(2,3),spread=(.5,1.0),cards=0,lobes=0,roots=7),
 'grove':dict(OAKB,src='nature/w1-oak-grove.webp',seed=19,grove=[(0,0,1.0),(-3.4,2.2,.8),(3.0,1.8,.75)]),
 'willow':dict(OAKB,src='nature/w1-swamp-willow.webp',seed=20,bark='willow',cell='round-green',r=.7,trunk=2.2,crown_z=5.8,crown=(4.4,4.4,2.4),
  limbs=5,limb_angle=(.45,.8),limb_len=3.0,up=.12,depth=3,cards=1,lobes=16,per_lobe=14,card=1.0,strands=520,roots=7),
 'pine':dict(kind='conifer',src='nature/pine.webp',seed=21,bark='pine',cell='pine-needles',height=11.0,r=.3,crown=2.9,bare=1.8,whorl=.55,shape=.85,droop=.15),
 'pine-b':dict(kind='conifer',src='props/pine-tree.webp',seed=22,bark='pine',cell='pine-needles',height=10.0,r=.28,crown=2.6,bare=1.1,whorl=.45,shape=1.0,bright=1.1),
 'conifer':dict(kind='conifer',src='nature/tree-conifer.webp',seed=23,bark='pine',cell='fir-needles',height=10.5,r=.3,crown=2.8,bare=.7,whorl=.38,shape=1.0,card=1.1,bright=1.3),
 'fir':dict(kind='conifer',src='nature/w1-fir-tree.webp',seed=24,bark='pine',cell='fir-needles',height=12.0,r=.32,crown=2.6,bare=.9,whorl=.36,shape=1.05,droop=.35,bright=1.2),
 'snow-pine':dict(kind='conifer',src='nature/w1-snow-pine.webp',seed=25,bark='pine',cell='snow-needles',height=10.5,r=.3,crown=2.7,bare=.8,whorl=.4,shape=1.0,droop=.3,bright=1.25),
}
def build(name,seed=None):
 sp=SPECIES[name];rnd=random.Random(sp['seed'] if seed is None else seed);M=Mesh();blocks=[];canopy=None
 if sp.get('kind')=='conifer':
  R,H=conifer(M,rnd,sp);blocks.append(dict(role='trunk',x=0,y=0,r=round(sp['r']+.15,3)));canopy=dict(r=R,z0=sp['bare'],z1=H)
 else:
  for gx,gy,k in sp.get('grove',[(0,0,1.0)]):
   s=dict(sp);s.update(r=sp['r']*k,trunk=sp['trunk']*(.8+.2*k),crown_z=sp['crown_z']*(.75+.25*k),crown=tuple(c*k for c in sp['crown']),limb_len=sp['limb_len']*k,
    card=sp['card']*(.8+.2*k),lobes=max(0,int(sp.get('lobes',26)*k)) if sp.get('lobes',26) else 0)
   tips,cc,cr=broadleaf(M,rnd,s,(gx,gy,0))
   if s.get('lobes',26):foliage_cards(M,rnd,s,tips,cc,cr)
   if s.get('strands'):
    rim=[]
    for i in range(s['strands']):
     a=rnd.uniform(0,tau);z=rnd.uniform(-.2,.85);rad=math.sqrt(1-z*z)*rnd.uniform(.85,1.0)
     rim.append((add(cc,(cr[0]*rad*math.cos(a),cr[1]*rad*math.sin(a),cr[2]*z)),None,0))
    willow_strands(M,rnd,rim,cc,cr,1)
   blocks.append(dict(role='trunk',x=gx,y=gy,r=round(s['r']+.15,3)))
  canopy=dict(r=max(sp['crown'][0],4),z0=sp['trunk'],z1=sp['crown_z']+sp['crown'][2])
  if sp.get('ground'):ground_leaves(M,rnd,sp['ground'],sp['crown'][0]*.9,40)
 return M,dict(version=1,axes='GLB XZ ground, Y up. Gameplay local (u,v,h) maps to GLB (u,h,-v).',blocks=blocks,floors=[],doors=[],
  canopy={k:round(v,2) for k,v in canopy.items()},name='Tree · '+name,source='assets/village-town/'+sp['src'])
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
 light=np.where(K==1,.74+.26*ao,.42+.58*ao)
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
 emit(M,site,'tree-'+name,os.environ.get('AGRENOR_FOLIAGE'))
