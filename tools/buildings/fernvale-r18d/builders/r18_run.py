"""Run one of the game's existing Agrenor builders on the R18 parts, without editing that builder.
  python3 r18_run.py <builder> <args…>        e.g. r18_run.py villager villager-3 · r18_run.py guild fernvale
The builder's own shapes, door, steps and collision stay; what changes on the way through:
  roofs      roof() and hip() become the approved swept TalChor roofs (talchor_roof.surface, hip18 below)
  gables     walls and timbers under a gable are lowered to the new concave slope (they were cut for a straight one)
  timbers    slanted braces become bowed, sculpted ones
  flare()    dropped: the swept roof has its own lifted eave
Builders are looked up here first, then in tools/buildings, then in the create-agrenor-building skill's scripts."""
import sys,os,types
from pathlib import Path
HERE=Path(__file__).resolve().parent;REPO=HERE.parents[3]
PATHS=[HERE,REPO/'tools/buildings',REPO/'.claude/skills/create-agrenor-building/scripts']
sys.path[:0]=[str(p) for p in PATHS]
import agrenor_parts as ap
from math import *
import numpy as np,random
from talchor_roof import surface,swept
MASTER_GREEN=('3c5541 4d6247 52694a 394e40 45624c 607151 465744'.split(),['3c5140','51664b','566b50','334239'])
RIDGE_CLAY='9c5738 aa6040 b66a40 733b2c'.split()
ROOFS=[];LOW=[];CLAY=os.environ.get("AGRENOR_CLAY")=="2";NAME=""   # R20: r20.py adds its parts
def frame(m):return m.X,m.Y,m.A,m.B
# ---------------------------------------------------------------- timbers
_box=ap.box
def bowed(m,box0):
 woods=lambda:(m.wood,m.oak,m.dark,'ae6532','965027','905934','71422c','a26136')
 def box(x,y,z,w,d,h,c,s=0,t=0):
  if s and not t and abs(s)>.42 and w>.4 and d<=.27 and h<=.27 and c in woods():
   L=w*hypot(1,s);bow=.075*L*(1 if s>0 else -1) if L<2.6 else 0;n=8
   nx,nz=-s/hypot(1,s),1/hypot(1,s)
   return swept(m,[(x+w*(q-.5)+nx*bow*4*q*(1-q),y,z+s*w*(q-.5)+nz*bow*4*q*(1-q)) for q in np.linspace(0,1,n+1)],h*.92,d,c)
  return box0(x,y,z,w,d,h,c,s,t)
 return box
# ---------------------------------------------------------------- roofs
def tile_patch(m,col,T,flip,rng,strips=3):
 """one moulded tile from T(u down the slope 0..1, v along the eave 0..1)"""
 u0,v0=rng.uniform(.04,.57),rng.uniform(.04,.54);low=lambda q:(q[0],q[1],q[2]-.077)
 for j in range(strips):
  a,b=j/strips,(j+1)/strips;quad=[T(0,a),T(1,a),T(1,b),T(0,b)];uv=[(0,a),(1,a),(1,b),(0,b)]
  if flip:quad.reverse();uv.reverse()
  m.face(col,*quad);m.UV[-4:]=[((1+u0+.36*vv)/4,(v0+.40*uu)/2) for uu,vv in uv]
  q,r=T(1,a),T(1,b);m.face(col,q,r,low(r),low(q))
def hip18(m,w,d,z,s,tile=.40,caps=True):
 """swept hip roof in the current frame: eave rectangle w × d (either may be longer) at height z; returns the ridge height"""
 if CLAY:tile*=1.6
 r=min(w,d)/2;ex,ey=max(0,w/2-r),max(0,d/2-r);rise=s*r;lift=min(.22,.075*rise);rng=random.Random(round(w*991+d*77+z*13))
 H=lambda t:z+rise*max(0,1-t)**1.42+lift*t**7
 rows=max(5,ceil(r/(tile*.65)))
 for k in range(4):   # 0 +x · 1 +y · 2 −x · 3 −y
  c,sn=[(1,0),(0,1),(-1,0),(0,-1)][k];eo,el=(ex,ey) if k%2==0 else (ey,ex)
  def P(t,v,dz=0,out=0):
   o=eo+t*r+out;return (c*o-sn*v,sn*o+c*v,H(t)+dz)
  lim=lambda t:el+t*r
  for i in range(rows):
   a,b=(i/rows)**1.12,((i+1)/rows)**1.12
   m.face(m.wood,P(a,-lim(a),-.09),P(b,-lim(b),-.09),P(b,lim(b),-.09),P(a,lim(a),-.09))
   n=max(1,round(2*lim(b)/(tile*.86)));edges=[-lim(b)]+[(-1+2*(j+.5*(i%2)+rng.uniform(-.1,.1))/n)*lim(b) for j in range(1-i%2,n)]+[lim(b)]
   for y0,y1 in zip(edges,edges[1:]):
    if y1-y0<.05:continue
    li=rng.uniform(.003,.05 if CLAY else .018);nose=rng.uniform(.006,.016)
    def T(u,v):
     t=max(.002,a-.006+(b-a+.006+nose)*u);y=y0+.003+(y1-y0-.006)*v
     return P(t,max(-lim(t),min(lim(t),y)),.035+(.10 if CLAY else .054)*u+li+(.085 if CLAY else .049)*sin(v*pi))
    tile_patch(m,rng.choice(m.red),T,False,rng)
  for t,dz,wi,he,col in [(1,-.045,.215,.214,m.wood),(1.025,-.016,.056,.090,m.oak),(.98,-.17,.18,.055,m.dark)]:
   L=lim(1);swept(m,[P(t,y,dz) for y in np.linspace(-L-.05,L+.05,max(9,ceil(L/.3)))],wi,he,col,(c,sn,0))
  for y in np.linspace(-lim(1)*.84,lim(1)*.84,max(3,round(lim(1)*2/.75))):
   o=eo+r;swept(m,[(c*(o-.42+.40*t*t)-sn*y,sn*(o-.42+.40*t*t)+c*y,H(1)-.50+.40*(1-(1-t)**2)) for t in np.linspace(0,1,6)],.12,.105,m.oak)
 if caps:
  def cap(pts,R0=.155):
   for q,(p0,p1) in enumerate(zip(pts,pts[1:])):
    p0,p1=np.array(p0),np.array(p1);dv=(p1-p0)/np.linalg.norm(p1-p0);u=np.cross(dv,[0,0,1]);u/=np.linalg.norm(u);v=np.cross(u,dv)
    ring=lambda c0,rr:[tuple(c0+rr*(cos(i*pi/5)*u+sin(i*pi/5)*v)) for i in range(10)]
    m.solid(ring(p0,R0*1.12)[::-1] if False else ring(p0,R0*1.12),ring(p1+dv*.03,R0*.95),rng.choice(m.RIDGE[:3]));m.solid(ring(p0-dv*.01,R0*1.2),ring(p0+dv*.05,R0*1.2),m.RIDGE[3])
  ts=np.linspace(1.0,0.0,max(5,ceil(hypot(r*1.4,rise)/.34)))
  for i in (-1,1):
   for j in (-1,1):
    cap([(i*(ex+t*r),j*(ey+t*r),H(t)+.10) for t in ts]);m.gem(i*(w/2+.05),j*(d/2+.05),H(1)+.14,.13,m.oak)
  top=H(0)
  if max(ex,ey)>.05:
   n=max(2,round(2*max(ex,ey)/.36));cap([((-1+2*q/n)*ex,(-1+2*q/n)*ey,top+.09) for q in range(n+1)],.175)
  for j in ((-1,1) if max(ex,ey)>.05 else (0,)):m.cyl(j*ex,j*ey,top+.30,.13,.34,m.wood,8,.68);m.gem(j*ex,j*ey,top+.53,.10,m.brass)
 return H(0)
def hook_roof(m,plain):
 def roof(w,d,z,s,tile=.34):
  if w<1.2 or d<.7 or s<.18:return plain(w,d,z,s,tile)
  p=surface(m,w,d,z,s,max(tile,.34)*(1.12 if w*d>40 else 1));ROOFS.append((*frame(m),p));return p
 return roof
def lower(m,fn):
 def g(*a,**k):
  n=len(m.V);r=fn(*a,**k);LOW.append((n,len(m.V)));return r
 g.r18=True;return g
def settle(m):
 """bring gable walls and timbers under the concave slope that covers them"""
 idx=np.array(sorted({i for a,b in LOW for i in range(a,b)}),int)
 if not len(idx) or not ROOFS:return
 P=np.array([m.V[i] for i in idx],float);cap=np.full(len(idx),-1e9)
 for X,Y,A,B,p in ROOFS:
  dx,dy=P[:,0]-X,P[:,1]-Y;lx=dx*A+dy*B;ly=-dx*B+dy*A;ok=(abs(lx)<=p.r+.12)&(abs(ly)<=p.D+.75)
  for i in np.nonzero(ok)[0]:cap[i]=max(cap[i],p.height(1 if lx[i]>=0 else -1,min(1,abs(lx[i])/p.r),max(-p.D,min(p.D,ly[i])))-.115)
 for i,z,c in zip(idx,P[:,2],cap):
  if c>-1e8 and z>c:m.V[i]=(m.V[i][0],m.V[i][1],float(c))
def fitted(m,solid0):
 """a plaster prism with a triangular outline is the wall under a gable roof: only its two ends are wanted, cut to the swept slope"""
 def solid(l,h,c):
  if c!=m.wall or len(l)!=3:return solid0(l,h,c)
  n0=len(m.V)
  for (p,q,a),flip in ((l,False),(h,True)):
   L=hypot(q[0]-p[0],q[1]-p[1]);n=max(10,ceil(L/.2))
   def P(u,f):
    top=a[2]*(1-abs(2*u-1))+p[2]*abs(2*u-1);x=p[0]+(q[0]-p[0])*u;y=p[1]+(q[1]-p[1])*u;return (x,y,p[2]+(top-p[2])*f)
   for i in range(n):
    s=[P(i/n,0),P((i+1)/n,0),P((i+1)/n,1),P(i/n,1)];m.face(c,*(s[::-1] if flip else s))
  LOW.append((n0,len(m.V)))
 return solid
def subdivided_gable(m):
 def gable(L,z,rise,dy=.12,cell=.3,c=None):
  xs=np.linspace(-L/2,L/2,max(14,ceil(L/.26))+1);h=lambda x:z+rise*(1-abs(x)/(L/2))
  for a,b in zip(xs,xs[1:]):
   n=max(1,ceil(max(h(a),h(b))-z)//1 or 1)
   for j in range(n):
    q=lambda x,f:(x,0,z+(h(x)-z)*f)
    m.face(c or m.wall,q(a,j/n),q(b,j/n),q(b,(j+1)/n),q(a,(j+1)/n))
 return lower(m,gable)
GABLES=('gend','gable_timbers','gable_fill')
def patch(ns):
 """swap the shared helpers inside a builder's namespace"""
 for k in ('gable','kgable','pgable'):
  if callable(ns.get(k)):ns[k]=subdivided_gable(ap)
 for k in GABLES:
  f=ns.get(k)
  if callable(f) and not getattr(f,'r18',False) and getattr(f,'__module__','')!='talchor_roof':ns[k]=lower(ap,f)
 if CLAY:
  import r20
  for k in ('win','gwin'):
   if callable(ns.get(k)):ns[k]=r20.watch(ns[k])
 if 'flare' in ns:ns['flare']=lambda *a,**k:None
 if 'brace' in ns and 'tw' in ns:
  ns['brace']=lambda xa,za,xb,zb,y=-.07:swept(ap,[(xa+(xb-xa)*t+(1 if zb>za else -1)*-.10*(zb-za)*4*t*(1-t)*(1 if xb>xa else -1),y,za+(zb-za)*t) for t in np.linspace(0,1,9)],.19,.16,'ae6532')
 if callable(ns.get('hip')) and 'hroof' in ns:ns['hip']=lambda w,d,z,s,tile=.34,caps=True:hip18(ap,w,d,z,s,.40,caps)
 elif callable(ns.get('hip')) and 'tri_courses' in ns:   # market_hall has its own: hip(cx,cy,z,w,d,h)
  import talchor_towns;ns['hip']=lambda cx,cy,z,w,d,h,tile=.34:talchor_towns.hip_roof(cx,cy,z,w,d,h)
def setup():
 ap.box=bowed(ap,_box);ap.solid=fitted(ap,ap.solid);ap.RIDGE[:]=RIDGE_CLAY;ap.roof=hook_roof(ap,ap.roof_linear);e=ap.emit
 def emit(*a,**k):
  if CLAY:
   import r20;r20.buried(ROOFS);r20.craft(NAME)
  if DRESS:dress(sum(map(ord,a[0])))
  settle(ap);LOW.clear();return e(*a,**k)
 ap.emit=emit
 import kit,market,villager,landmarks,towns3,talchor_towns
 towns3.hip_roof,towns3.cone_roof,towns3.dormer_cone=talchor_towns.hip_roof,talchor_towns.cone_roof,talchor_towns.dormer_cone;towns3.PARTS['museum']=talchor_towns.museum(towns3.museum)
 for st in kit.STYLES.values():
  if st['ridge'][0]=='c3592b':st['ridge']=RIDGE_CLAY
 for m in (kit,market,villager,landmarks):patch(m.__dict__)
 if CLAY:
  import r20;kit.chimney=r20.chimney
def dress(seed):
 """finish bare walls (every side is seen when the map turns): on each plaster plane, a shuttered window with a flower box where
 there is room for one, else a patch of rubble showing through; climbing roses up bare corners. Nothing is added in front of or
 over anything the builder already put there, and nothing below door height near an entrance."""
 rng=random.Random(seed);ap.axis();P=np.array(ap.V);n0=len(ap.V);C=ap.C;planes={}
 from kit import win
 doors=[(d['x'],d['y']) for d in ap.site['doors']]
 for a,b,c in ap.F:
  if C[a]!=ap.wall:continue
  p,q,r=P[a],P[b],P[c];n=np.cross(q-p,r-p);l=np.linalg.norm(n)
  if l<1e-6:continue
  n/=l;k=0 if abs(n[0])>.98 else 1 if abs(n[1])>.98 else None
  if k is None:continue
  planes.setdefault((k,round(float(p[k]),2)),[]).append((p,q,r,l/2))
 made=[0,0 if RUBBLE else 99,0,0];full=[]
 for (k,off),tris in sorted(planes.items(),key=lambda t:-sum(x[3] for x in t[1])):
  if sum(t[3] for t in tris)<5:continue
  T=np.array([t[:3] for t in tris]);u=T[:,:,1-k];z=T[:,:,2];mid=P[:,k].mean()
  sg=1 if off>np.median(P[:,k]) else -1
  rel=(P[:,k]-off)*sg
  if (rel>1.0).mean()>.5:continue
  face={(1,-1):0,(0,1):1,(1,1):2,(0,-1):3}[(k,sg)]
  boxes=np.c_[u.min(1),u.max(1),z.min(1),z.max(1)]
  covered=lambda a,h:bool(((boxes[:,0]<=a+.02)&(boxes[:,1]>=a-.02)&(boxes[:,2]<=h+.02)&(boxes[:,3]>=h-.02)).any())
  def free(a,h,w,g,out,back=.02):
   if not all(covered(a+i*w,h+j*g) for i in(-1,0,1) for j in(-1,0,1)):return False
   sel=(rel>back)&(rel<out)&(abs(P[:,1-k]-a)<w)&(abs(P[:,2]-h)<g);return not sel.any()
  def front(a):ap.axis(*((off,a) if k==0 else (a,off)),face)
  spots=[(a,h) for a in np.arange(u.min()+.5,u.max()-.4,.2) for h in np.arange(z.min()+.5,z.max()-.4,.2)];used=[]
  ordered=sorted(spots,key=lambda q:abs(q[1]-(1.95 if q[1]<3.4 else 4.75))+rng.random()*.25)
  for a,h in ordered:   # windows
   if made[0]>=5:break
   x,y=(off,a) if k==0 else (a,off)
   if any(hypot(x-dx,y-dy)<1.7 for dx,dy in doors) and h<3.2:continue
   if h>1.6 and free(a,h,.92,.95,1.5) and all(abs(a-b)>2.2 or abs(h-c)>2.2 for b,c in used):
    front(a);win(0,0,h,.62,True,'lead');used.append((a,h));made[0]+=1
    ap.box(0,-.34,h-.80,1.15,.32,.22,ap.oak);ap.flowers(0,-.40,h-.58,1.0);ap.flowers(.15,-.55,h-.86,.55)
  rng.shuffle(spots);got=0
  for a,h in spots:   # rubble showing through old plaster
   if made[1]>=9 or got>=2:break
   if free(a,h,.40,.27,.5) and all(abs(a-b)>1.4 or abs(h-c)>1.2 for b,c in used):
    front(a);s=rng.uniform(.75,1.05)
    for du,dv in [(-.26,-.09),(.05,-.12),(.29,-.05),(-.12,.11),(.17,.12)]:ap.box(du*s,-.035,h+dv*s,.27*s,.085,.18*s,rng.choice(ap.rock[:5]))
    used.append((a,h));made[1]+=1;got+=1
 for b in ap.site['blocks']:   # climbing roses at the ends of the ground-floor walls
  if b['role']!='wall' or 'd' not in b or min(b['w'],b['d'])<3:continue
  for k,sg in ((1,-1),(0,1),(1,1),(0,-1)):   # a blank stretch of wall gets a full climbing rose on a trellis
   L=b['w'] if k==1 else b['d'];c=(b['x'],b['y']);off=c[k]+sg*(b['d'] if k==1 else b['w'])/2-sg*.15
   for t in np.arange(-L/2+1.5,L/2-1.4,.4):
    a=c[1-k]+t;x,y=(off,a) if k==0 else (a,off);rel=(P[:,k]-off)*sg
    if made[3]>=4 or any(abs(a-q)<2.6 and k==kk and sg==ss for q,kk,ss in full) or any(hypot(x-dx,y-dy)<2.1 for dx,dy in doors):continue
    if ((rel>.29)&(rel<1.0)&(abs(P[:,1-k]-a)<.85)&(P[:,2]<2.9)).any():continue
    ap.axis(x,y,{(1,-1):0,(0,1):1,(1,1):2,(0,-1):3}[(k,sg)]);full.append((a,k,sg));made[3]+=1
    for u in (-.5,0,.5):ap.box(u,-.24,1.35,.05,.05,2.5,ap.oak)
    for h in (.5,1.2,1.9,2.5):ap.box(0,-.27,h,1.25,.04,.05,ap.oak)
    for j in range(15):ap.flowers(rng.uniform(-.5,.5)*(1-.4*(j/15)),-.32,.25+j*.165,.44)
  for k,sg in ((1,-1),(0,1),(1,1),(0,-1)):
   L=b['w'] if k==1 else b['d'];e=rng.choice((-1,1))
   if made[2]>=3 or rng.random()<.35:continue
   for e in (e,-e):
    c=(b['x'],b['y']);off=c[k]+sg*(b['d'] if k==1 else b['w'])/2-sg*.15;a=c[1-k]+e*(L/2-.75)
    rel=(P[:,k]-off)*sg;sel=(rel>.28)&(rel<1.0)&(abs(P[:,1-k]-a)<.42)&(P[:,2]<3.2)
    x,y=(off,a) if k==0 else (a,off)
    if sel.any() or any(hypot(x-dx,y-dy)<1.9 for dx,dy in doors):continue
    ap.axis(x,y,{(1,-1):0,(0,1):1,(1,1):2,(0,-1):3}[(k,sg)]);top=rng.uniform(2.3,3.4);n=int(top/.31)
    for j in range(n):ap.flowers(.13*sin(j*1.37),-.24-.02*sin(j),.2+j*.31,.42*(1.15-.55*j/n))
    made[2]+=1;break
 ap.axis()
DRESS=False;RUBBLE=True
def source(name):
 for p in PATHS:
  f=p/(name+'.py')
  if f.exists():return f
 raise SystemExit('no builder '+name)
def run(name,args):
 f=source(name);sys.argv=[str(f)]+args;ns={'__name__':'__main__','__file__':str(f)}
 s=f.read_text();mark="if __name__=='__main__'"
 if name in('kit','market','villager','landmarks','towns3'):   # run the patched module itself, so its imports and it share one state
  ns=sys.modules[name].__dict__;ns['__name__']='__main__';s=s[s.index(mark):]
  exec(compile(s,str(f),'exec'),ns);return
 import talchor_towns;s=talchor_towns.fixed(name,s)
 if name=='market_hall' and args[0]=='lakenhold':sys.modules['kit'].cone_roof=talchor_towns.cone_roof
 i=s.index(mark);exec(compile(s[:i],str(f),'exec'),ns);patch(ns)
 town={'temples':'temple','healer':'healer','item_shops':'shops'}.get(name)
 if town and args[0]!='fernvale':ns['RECIPE_NAME']=args[0];getattr(talchor_towns,town)(ns)
 exec(compile(s[i:],str(f),'exec'),ns)
def guild(recipe):
 """guild.py carries its own copy of the primitives and builds at import: feed it the R18 box and roofs, then emit through the parts"""
 f=source('guild');s=f.read_text();s=s[:s.index("site['name']=RC['name']")]
 m=types.ModuleType('guild_r18');m.__file__=str(f);sys.modules['guild_r18']=m;sys.argv=[str(f),recipe]
 a,b=s.index('def elevation('),s.index('def cyl(')
 import talchor_towns;m.r18=lambda:guild_patch(m)
 b=s.index('def crest(');m.r18_blocks=lambda:talchor_towns.guild_blocks(m) if recipe!='fernvale' else None
 exec(compile(s[:a]+'\nr18()\n'+s[a:b]+'\nr18_blocks()\n'+s[b:],str(f),'exec'),m.__dict__)
 if recipe!='fernvale':talchor_towns.take(m);return ap.emit('Guild-'+recipe,m.RC['name'])
 for k in ('V','C','F','UV','lamps'):getattr(ap,k)[:]=getattr(m,k)
 ap.site.clear();ap.site.update(m.site);settle(ap);LOW.clear();ap.axis();ap.emit('Guild-v1',"Fernvale Adventurers' Guild")
def guild_patch(m):
 if m.RECIPE!='fernvale':
  import talchor_towns;m.roof=talchor_towns.guild_roofs(m);return
 m.red=list(m.TILES);m.slate[:]=MASTER_GREEN[0];m.TILES[:]=MASTER_GREEN[0];m.TILESET=set(MASTER_GREEN[0]);m.red=m.TILES
 plain=m.box;m.RIDGE=MASTER_GREEN[1]
 for c in MASTER_GREEN[1]:m.TILESET.add(c)
 m.box=bowed(m,types.FunctionType(_box.__code__,m.__dict__,'box',_box.__defaults__))
 m.solid=fitted(m,m.solid)
 def roof(w,d,z,s,tile=.3):
  p=surface(m,w,d,z,s,.38 if w*d>40 else .34);ROOFS.append((*frame(m),p))
 m.roof=roof
if __name__=='__main__':
 sys.modules['r18_run']=sys.modules['__main__']   # talchor_towns uses this very module, with its ROOFS and LOW
 name,args=sys.argv[1],sys.argv[2:];NAME=args[0] if args else name;setup();import kit   # hooks first: kit copies the shared parts when it is imported
 DRESS=name in('villager','forge','item_shops','regional_houses') or (name=='kit' and args[0] not in kit.KIT_PROPS and args[0]!='fountain-a')
 RUBBLE=not(name=='item_shops' and args[0] in('willowshore','thornwatch'))   # boards and logs: no plaster to fall off
 import talchor_towns
 if CLAY:
  import r20;r20.CRAFTS.update({k.split('-',1)[1] if k==name+'-'+args[0] else k:v for k,v in talchor_towns.CRAFTS.items()})
 guild(args[0]) if name=='guild' else talchor_towns.inn(args[0]) if name=='inn' else run(name,args)
