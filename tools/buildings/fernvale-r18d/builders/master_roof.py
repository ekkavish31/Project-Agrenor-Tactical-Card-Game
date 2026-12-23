from agrenor_parts import *
import os
rng=R.Random(1197);CLAY=os.environ.get('AGRENOR_CLAY')=='2'   # R20: big thick tiles
D=3.56
CY=.30
def ss(t):
 t=min(1,max(0,t));return t*t*(3-2*t)
def brow(y):
 return (.5+.5*cos(pi*min(1,abs(y-CY)/1.67)))**1.08
def height(k,t,y):
 # A long sweep with bell-cast eaves and slightly raised gable ends.
 b=6.63-3.49*(1-max(0,1-t)**1.51)+.18*t**7
 b+=.235*(y/D)**4+.044*sin(1.14*y+.5)*t
 if k<0:b+=2.16*brow(y)*ss((t-.29)/.64)
 return b
def point(k,t,y,z=0):
 return (k*t*(3.19+.072*(y/D)**4)+.082*sin(.86*y)*(1-t)**2,y,height(k,t,y)+z)
def curve(pts,w,h,col,side=(0,1,0)):
 # sweep a timber or trim profile along a curve
 q=np.asarray(pts,float); v=np.array(side,float);rings=[]
 for i,mid in enumerate(q):
  a=q[min(i+1,len(q)-1)]-q[max(0,i-1)]
  a/=np.linalg.norm(a); b=np.cross(a,v);b/=np.linalg.norm(b);c=np.cross(b,a)
  rings.append([tuple(mid+w*x*c+h*y*b) for x,y in ([(-.5,-.34),(-.36,-.5),(.36,-.5),(.5,-.34),(.5,.34),(.36,.5),(-.36,.5),(-.5,.34)] if w>.185 else [(-.5,-.5),(.5,-.5),(.5,.5),(-.5,.5)])])
 for l,r in zip(rings,rings[1:]):
  for j in range(len(l)):face(col,l[j-1],l[j],r[j],r[j-1])
 face(col,*rings[0][::-1]);face(col,*rings[-1])
def rectbeam(a,b,w,c,side=(0,1,0)):curve([a,b],w,w,c,side)
def meshroof():
 axis()
 for k in [-1,1]:
  for i in range(14):
   lo=i/14;hi=(i+1)/14
   for j in range(52):
    y=D*(j/26-1);yy=y+D/26
    face(dark,point(k,lo,y),point(k,hi,y),point(k,hi,yy),point(k,lo,yy))
  # Staggered courses, individual edges with a shallow crown and an irregular rounded nose
  rows=9 if CLAY else 16
  for i in range(rows):
   a=(i/rows)**1.18;b=((i+1)/rows)**1.18
   count=22
   # Space the tile boundaries by arc length as the courses roll over the arched dormer.
   path=np.linspace(-D,D,201)
   prof=np.array([height(k,(a+b)*.5,y) for y in path])
   length=np.r_[0,np.cumsum(np.hypot(np.diff(path),np.diff(prof)))]
   count=round(length[-1]/(.40 if CLAY else .235))
   ys=[-D]+[-D+2*D*(j+.5*(i%2)+rng.uniform(-.12,.12))/count for j in range(1-i%2,count)]+[D]
   ys=np.interp((np.array(ys)+D)*length[-1]/(2*D),length,path)
   for j,(y0,y1) in enumerate(zip(ys,ys[1:])):
    col=rng.choice(red);u0=rng.uniform(.04,.57);v0=rng.uniform(.04,.54)
    nose=rng.uniform(.008,.024);tilt=rng.uniform(-.009,.009);lift=rng.uniform(.003,.05 if CLAY else .018)
    def tile(u,v):
     t=a-.006+(b-a+.006+nose)*u-.009*(v*2-1)**4*u
     y=y0+.004+(y1-y0-.008)*v+tilt*u
     return point(k,t,y,.035+(.10 if CLAY else .056)*u+lift+tilt*v+(.085 if CLAY else .052)*sin(v*pi))
    for m in range(4):
     u=m/4;v=(m+1)/4
     quad=[tile(0,u),tile(1,u),tile(1,v),tile(0,v)]
     coords=[(0,u),(1,u),(1,v),(0,v)]
     if k<0:quad.reverse();coords.reverse()
     face(col,*quad);UV[-4:]=[((1+u0+.36*vv)/4,(v0+.40*uu)/2) for uu,vv in coords]
     p,q=tile(1,u),tile(1,v)
     def low(p):return (*p[:2],p[2]-(.14 if CLAY else .081))
     face(col,p,q,low(q),low(p))
    for v in [0,1]:
     p,q=tile(0,v),tile(1,v)
     face(col,p,q,low(q),low(p))
  # Carved bargeboards with narrow inset band on the gable face
  for end in [-1,1]:
   for delta,dz,w,h,col in [(0,-.026,.21,.245,wood),(.111,.018,.056,.107,oak),(.14,.038,.019,.028,edge)]:
    curve([point(k,t,end*(D+delta),dz) for t in np.linspace(0,1.055,17)],w,h,col)
   for t in [.18,.44,.68,.88,.995]:gem(*point(k,t,end*(D+.151),-.043),.039,brass)
  for t,z,w,h,c in [(1,-.051,.215,.226,wood),(1.028,-.02,.057,.095,oak),(1.04,-.025,.02,.026,edge),(.98,-.175,.195,.059,dark)]:
   curve([point(k,t,y,z) for y in np.linspace(-D-.12,D+.12,47 if k<0 else 14)],w,h,c,(1,0,0))
  # Visible curved knee braces at eave, fixed into the wall above the lower windows.
  for y in [-2.85,-2.12,-1.24,-.41,.41,1.24,2.12,2.85]:
   if k<0 and abs(y-CY)<1.40:continue
   h=height(k,1,y)
   curve([(k*(2.67+.50*t*t),y,h-.72+.58*(1-(1-t)**2)) for t in np.linspace(0,1,8)],.126,.116,oak)
   rectbeam((k*2.61,y,h-.16),(k*3.19,y,h-.16),.134,wood)
  # articulated, curved ridge caps
 for j in range(22):
  y=-D+(2*D/22)*j
  def ridge(u,r):
   x,y1,z=point(1,0,u)
   return [(x+r*cos(i*pi/10),y1,z+.065+r*sin(i*pi/10)) for i in range(11)]
  solid(ridge(y+.35,.166),ridge(y,.192),rng.choice(RIDGE[:3]))
  solid(ridge(y+.052,.203),ridge(y,.206),RIDGE[3])
 for j in [-1,1]:
  x,y,h=point(1,0,j*(D+.035))
  cyl(x,y,h+.105,.135,.33,wood,8,.66);cyl(x,y,h+.24,.121,.07,brass,8)
  gem(x,y,h+.345,.112,oak)
def storywindow():
 # A third window bay on the camera side. Fluid eyebrow roof rises out of the eave.
 axis(-2.91,CY,3)
 def top(u):return height(-1,1,CY-u)-.055
 for u in np.linspace(-1.66,1.66,41)[:-1]:
  v=u+3.32/40
  face(wall,(u,0,3.18),(v,0,3.18),(v,0,top(v)),(u,0,top(u)))
  face(dark,(u,0,top(u)),(v,0,top(v)),(v,-.44,top(v)),(u,-.44,top(u)))
 box(0,-.067,3.25,3.6,.21,.172,wood)
 n=len(V)
 win(0,-.035,4.112,1.08,False,'front')
 for i in range(n,len(V)):
  x,y,z=V[i];V[i]=x,CY+(y-CY)*.95,3.52+(z-3.52)*.87
 for j in [-1,1]:
  box(j*.944,-.102,3.624,.153,.18,.735,wood)
  box(j*.96,-.182,3.68,.048,.04,.66,oak)
  box(j*.918,-.092,3.582,.52,.1,.101,wood,j*-.62)
  gem(j*.95,-.204,3.82,.047,brass)
 box(0,-.304,3.39,1.67,.43,.194,wood)
 box(0,-.536,3.45,1.77,.046,.055,oak)
 for j in [-1,1]:box(j*.61,-.26,3.195,.124,.41,.225,oak)
 flowers(0,-.425,3.555,1.40)
 axis()
def curvegable():
 # Recessed front framing. Timbers curve around the attic light.
 for y,sign in [(-3.23,-1),(3.23,1)]:
  for k in [-1,1]:
   curve([point(k,t,y+sign*.124,-.10) for t in np.linspace(.015,.86,12)],.14,.144,wood)
   if sign<0:
    curve([(k*(.48+.98*t),-3.34,4.76-1.37*(2*t-t*t)) for t in np.linspace(0,1,11)],.15,.133,wood)
    rectbeam((k*1.45,-3.34,3.39),(k*1.45,-3.34,height(k,1.45/3.19,-3)-.08),.145,wood)
    gem(k*1.45,-3.44,3.51,.059,brass)
  if sign>0:
   box(0,3.34,3.36,5.22,.19,.18,wood)
   box(0,3.34,5.,.18,.19,3.28,wood)
   for k in [-1,1]:
    rectbeam((0,3.34,3.38),(k*1.56,3.34,4.44),.14,wood)
    rectbeam((k*.84,3.34,3.37),(k*.84,3.34,5.49),.135,wood)
  if sign<0:
   box(0,-3.37,4.72,1.63,.24,.144,oak)
   box(0,-3.34,4.01,.145,.18,1.22,wood)
   for k in [-1,1]:gem(k*.51,-3.47,4.715,.045,brass)
   for k in [-1,1]:rectbeam((0,-3.36,3.4),(k*.57,-3.36,4.66),.09,wood)

# Adapt source roof without flattening its bell cast / eyebrow shape.
SX=6.7/(2*3.19); SY=8.8/(2*D); SZ=1.10
def to_hero(x,y,z):return (-SY*y,SX*x,3.90+SZ*(z-3.30))
def hero_roof():
 axis();n=len(V); start=len(lamps)
 meshroof();storywindow()
 # Fill the two curved gables with tessellated plaster, no straight triangle poking through the roof.
 for y in [-4/SY,4/SY]:
  for a,b in zip(np.linspace(-3/SX,3/SX,39)[:-1],np.linspace(-3/SX,3/SX,39)[1:]):
   def limit(u):return height(-1 if u<0 else 1,abs(u)/3.19,y)-.075
   face(wall,(a,y,3.3),(b,y,3.3),(b,y,limit(b)),(a,y,limit(a)))
 curvegable()
 for i in range(n,len(V)):V[i]=to_hero(*V[i])
 for i in range(start,len(lamps)):lamps[i]=to_hero(*lamps[i])
 axis()
