"""Agrenor landmarks that are not box houses: the Fernvale temple (assets/village-town/temple.webp) and the square
fountain (assets/village-town/fountain.webp), built with the create-agrenor-building parts (agrenor_parts.py).
Round pieces here: ring walls, spheres, water streams, arched panels on a curved wall, gold pinnacles, figures.
Used by kit.py (recipes temple-a, fountain-a); kit.py owns the run step (emit) and the surroundings."""
from agrenor_parts import *
import agrenor_parts as ap
from market import gable
from fx_markers import fx as fxm
marble='f6eee0';marble2='ece0c8';marble3='e2d4b8';water='36bfc6';water2='8fe6e2';foam='dff8fb';caust='7fdcd6';deep='2aa4b4';stone_st='eee0c8'
tiles_blue='3f8fa6';glass=['ffbc39','ffdf68']
# ---------------------------------------------------------------- round pieces
def P(r,a,z,cx=0,cy=0):return (cx+r*cos(a),cy+r*sin(a),z)
def ringwall(r0,r1,z0,z1,c,cx=0,cy=0,a0=0,a1=tau,n=72,top=True,inner=True,outer=True,bottom=False):
 """thick ring (or arc a0..a1) between radii r0<r1, heights z0..z1, faces wound outward"""
 m=max(3,round(n*(a1-a0)/tau))
 for i in range(m):
  a,b=a0+(a1-a0)*i/m,a0+(a1-a0)*(i+1)/m
  if outer:face(c,P(r1,a,z0,cx,cy),P(r1,b,z0,cx,cy),P(r1,b,z1,cx,cy),P(r1,a,z1,cx,cy))
  if inner and r0>0:face(c,P(r0,b,z0,cx,cy),P(r0,a,z0,cx,cy),P(r0,a,z1,cx,cy),P(r0,b,z1,cx,cy))
  if top:face(c,P(r0,a,z1,cx,cy),P(r1,a,z1,cx,cy),P(r1,b,z1,cx,cy),P(r0,b,z1,cx,cy)) if r0>0 else face(c,(cx,cy,z1),P(r1,a,z1,cx,cy),P(r1,b,z1,cx,cy))
  if bottom:face(c,P(r0,b,z0,cx,cy),P(r1,b,z0,cx,cy),P(r1,a,z0,cx,cy),P(r0,a,z0,cx,cy)) if r0>0 else face(c,(cx,cy,z0),P(r1,b,z0,cx,cy),P(r1,a,z0,cx,cy))
 if a1-a0<tau-1e-6:
  for a,sgn in [(a0,1),(a1,-1)]:
   q=[P(r0,a,z0,cx,cy),P(r1,a,z0,cx,cy),P(r1,a,z1,cx,cy),P(r0,a,z1,cx,cy)]
   face(c,*(q if sgn<0 else q[::-1]))
def lathe(profile,c,cx=0,cy=0,n=40):
 """surface of revolution from (r,z) points listed bottom to top; outward faces"""
 for (r0,z0),(r1,z1) in zip(profile,profile[1:]):
  for i in range(n):
   a,b=i*tau/n,(i+1)*tau/n
   if r0<1e-4:face(c,(cx,cy,z0),P(r1,b,z1,cx,cy),P(r1,a,z1,cx,cy))
   elif r1<1e-4:face(c,P(r0,a,z0,cx,cy),P(r0,b,z0,cx,cy),(cx,cy,z1))
   else:face(c,P(r0,a,z0,cx,cy),P(r0,b,z0,cx,cy),P(r1,b,z1,cx,cy),P(r1,a,z1,cx,cy))
def tiled_dome(profile,cx,cy):
 lathe(profile,dark,cx,cy,48)
 for (r0,z0),(r1,z1) in zip(profile,profile[1:]):
  L=hypot(r1-r0,z1-z0);rows=max(1,ceil(L/.24))
  for i in range(rows):
   a,b=i/rows,(i+1)/rows
   r=r0+(r1-r0)*a;count=max(5,round(tau*max(r,.12)/.28))
   for j in range(count):
    t0=(j+.5*(i%2))*tau/count;t1=t0+tau/count;col=pick(ap.red)
    def tile(u,v):
     q=a+(b-a)*u-.010*(1-u);r=r0+(r1-r0)*q+.036+.035*sin(pi*v)
     z=z0+(z1-z0)*q
     t=t0+(t1-t0)*v
     return (cx+r*cos(t),cy+r*sin(t),z)
    for k in range(3):
     u=k/3;v=(k+1)/3;face(col,tile(0,u),tile(0,v),tile(1,v),tile(1,u))
def elathe(profile,c,cx=0,cy=0,n=24,sx=1.0,sy=1.0):
 """lathe whose rings are ellipses (sx,sy) and may shift: profile items (r,z) or (r,z,dx,dy)"""
 pr=[(p+(0,0))[:4] for p in profile]
 Q=lambda r,a,z,dx,dy:(cx+dx+r*sx*cos(a),cy+dy+r*sy*sin(a),z)
 for (r0,z0,x0,y0),(r1,z1,x1,y1) in zip(pr,pr[1:]):
  for i in range(n):
   a,b=i*tau/n,(i+1)*tau/n
   if r0<1e-4:face(c,(cx+x0,cy+y0,z0),Q(r1,b,z1,x1,y1),Q(r1,a,z1,x1,y1))
   elif r1<1e-4:face(c,Q(r0,a,z0,x0,y0),Q(r0,b,z0,x0,y0),(cx+x1,cy+y1,z1))
   else:face(c,Q(r0,a,z0,x0,y0),Q(r0,b,z0,x0,y0),Q(r1,b,z1,x1,y1),Q(r1,a,z1,x1,y1))
def _n(v):
 l=sqrt(sum(a*a for a in v)) or 1;return tuple(a/l for a in v)
def _x(a,b):return (a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])
def _frame(d):
 d=_n(d);u=_n(_x(d,(0,0,1) if abs(d[2])<.9 else (1,0,0)));return u,_x(d,u),d
def lathe_ax(profile,o,d,c,n=16):
 """lathe around any axis: profile (r,t) along unit direction d from point o"""
 u,v,d=_frame(d)
 Q=lambda r,a,t:tuple(o[k]+d[k]*t+(u[k]*cos(a)+v[k]*sin(a))*r for k in range(3))
 for (r0,t0),(r1,t1) in zip(profile,profile[1:]):
  for i in range(n):
   a,b=i*tau/n,(i+1)*tau/n
   if r0<1e-4:face(c,Q(0,0,t0),Q(r1,b,t1),Q(r1,a,t1))
   elif r1<1e-4:face(c,Q(r0,a,t0),Q(r0,b,t0),Q(0,0,t1))
   else:face(c,Q(r0,a,t0),Q(r0,b,t0),Q(r1,b,t1),Q(r1,a,t1))
 return tuple(o[k]+d[k]*profile[-1][1] for k in range(3))
def tube(pts,r,c,n=8,taper=1.0):
 """round tube swept along a polyline (parallel-transported frame); r shrinks to r*taper at the end"""
 rings=[];u=None
 for i,p in enumerate(pts):
  j=min(i+1,len(pts)-1);k=max(i-1,0);t=_n(tuple(pts[j][m]-pts[k][m] for m in range(3)))
  if u is None:u=_frame(t)[0]
  else:
   dp=sum(u[m]*t[m] for m in range(3));u=_n(tuple(u[m]-dp*t[m] for m in range(3)))
  v=_x(t,u);rr_=r*(1+(taper-1)*i/max(1,len(pts)-1))
  rings.append([tuple(p[m]+(u[m]*cos(a*tau/n)+v[m]*sin(a*tau/n))*rr_ for m in range(3)) for a in range(n)])
 for A,B in zip(rings,rings[1:]):
  for i in range(n):face(c,A[i],A[(i+1)%n],B[(i+1)%n],B[i])
def caustics(R0,z,cx=0,cy=0,cell=.42,c=None,rmin=0):
 """light net on a round water surface: thin irregular rings"""
 c=c or caust;k=int(R0/cell)+1
 for i in range(-k,k+1):
  for j in range(-k,k+1):
   x=i*cell+rr(-.12,.12)*cell;y=j*cell*.87+(i%2)*cell*.43+rr(-.1,.1)*cell
   if not rmin+cell*.5<hypot(x,y)<R0-cell*.45:continue
   m=R.choice([5,6]);rad=cell*rr(.42,.55);pts=[(cx+x+rad*rr(.8,1.15)*cos(t*tau/m+.3),cy+y+rad*rr(.8,1.15)*sin(t*tau/m+.3)) for t in range(m)]
   for a,b in zip(pts,pts[1:]+pts[:1]):
    dx,dy=b[0]-a[0],b[1]-a[1];l=hypot(dx,dy) or 1;w=.011*cell/.42;ox,oy=-dy/l*w,dx/l*w
    face(c,(a[0]-ox,a[1]-oy,z),(b[0]-ox,b[1]-oy,z),(b[0]+ox,b[1]+oy,z),(a[0]+ox,a[1]+oy,z))
def sphere(x,y,z,r,c,n=12,sz=1.0):
 lathe([(r*sin(i*pi/8),z-r*sz*cos(i*pi/8)) for i in range(9)],c,x,y,n)
def ring_panel(R,a,z0,w,h,c,arch=True,cx=0,cy=0,lift=.012):
 """flat-looking panel laid on the outer face of a ring of radius R at angle a (width w along the arc, height h)"""
 pts=[(-w/2,z0),(w/2,z0)]
 if arch:
  hr=w/2;pts+=[(w/2,z0+h-hr)]+[(hr*cos(t*pi/10),z0+h-hr+hr*sin(t*pi/10)) for t in range(1,10)]+[(-w/2,z0+h-hr)]
 else:pts+=[(w/2,z0+h),(-w/2,z0+h)]
 face(c,*[P(R+lift,a+u/R,zz,cx,cy) for u,zz in pts])
def ribbon(pts,w,c):
 """two-sided strip along a polyline, its width horizontal and across the direction of travel"""
 L=[];Rr=[]
 for i,(x,y,z) in enumerate(pts):
  j=min(i+1,len(pts)-1);k=max(i-1,0);dx,dy=pts[j][0]-pts[k][0],pts[j][1]-pts[k][1];n=hypot(dx,dy) or 1
  ux,uy=-dy/n*w/2,dx/n*w/2;L.append((x+ux,y+uy,z));Rr.append((x-ux,y-uy,z))
 for i in range(len(pts)-1):
  face(c,L[i],Rr[i],Rr[i+1],L[i+1]);face(c,L[i+1],Rr[i+1],Rr[i],L[i])
def _hex(rgb):return '%02x%02x%02x'%tuple(max(0,min(255,round(v))) for v in rgb)
def _rgb(h):return tuple(int(h[k:k+2],16) for k in (0,2,4))
def _mix(a,b,t):return tuple(x+(y-x)*t for x,y in zip(a,b))
def vface(pts,cols):
 """face with one colour per corner (smooth gradients); samples the plain white corner of the atlas"""
 n=len(ap.V);ap.V.extend(ap.pt(*v) for v in pts);ap.C.extend(cols);ap.UV.extend([(.125,.25)]*len(pts))
 for k in range(2,len(pts)):ap.F.append((n,n+k-1,n+k))
W_DEEP,W_MID,W_LIGHT,W_FOAM=_rgb('0f86a2'),_rgb('1fb0c0'),_rgb('9af2ea'),_rgb('f0fffc')
_CJ={}
def _caust(x,y,S=.46):
 """soft caustic network: bright where two jittered cell centres are equally near (cell borders), fading inward"""
 x+=.06*sin(y*5.1);y+=.06*sin(x*4.3);i0,j0=floor(x/S),floor(y/S);d1=d2=9
 for i in range(i0-1,i0+2):
  for j in range(j0-1,j0+2):
   if (i,j) not in _CJ:g=R.Random(i*7919+j*104729);_CJ[i,j]=((i+g.uniform(.15,.85))*S,(j+g.uniform(.15,.85))*S)
   d=hypot(x-_CJ[i,j][0],y-_CJ[i,j][1])
   if d<d1:d1,d2=d,d1
   elif d<d2:d2=d
 return max(0,1-(d2-d1)/(.16*S))**1.6
def water_surface(r0,r1,z,hits=(),cx=0,cy=0,cell=.065):
 """round water surface with smooth colour: darker at the wall, soft light bands, ripples spreading from the falls"""
 nr=max(2,round((r1-r0)/cell));na=max(24,round(tau*r1/cell))
 def col(r,a):
  x,y=cx+r*cos(a),cy+r*sin(a);e=(r-r0)/(r1-r0+1e-6)
  c=_mix(W_MID,W_DEEP,max(0,e-.55)/.45)                      # deeper colour toward the wall
  if r0>0:c=_mix(c,W_DEEP,max(0,.25-e)/.25*.6)                 # and at the foot of the pedestal
  t=_caust(x,y)*.62+max(0,sin(1.3*x-.9*y))**2*.1             # soft light cells like sunlight through ripples
  for hx,hy in hits:
   d=hypot(x-hx,y-hy)
   if d<1.6:t=max(t,(.5+.5*cos(d*9.0))*(1-d/1.6)**1.5*.75)
   if d<.32:t=max(t,1-d/.32)
  return _hex(_mix(c,W_LIGHT if t<.7 else W_FOAM,min(1,t)))
 R_=[r0+(r1-r0)*k/nr for k in range(nr+1)];A_=[tau*k/na for k in range(na+1)]
 G=[[col(r,a) for a in A_] for r in R_]
 for k in range(nr):
  for m in range(na):
   a,b,ra,rb=A_[m],A_[m+1],R_[k],R_[k+1]
   q=[P(ra,a,z,cx,cy),P(ra,b,z,cx,cy),P(rb,b,z,cx,cy),P(rb,a,z,cx,cy)];cs=[G[k][m],G[k][m+1],G[k+1][m+1],G[k+1][m]]
   if ra<1e-4:vface([q[0],q[3],q[2]],[cs[0],cs[3],cs[2]])
   else:vface(q[::-1],cs[::-1])
def vtube(pts,radii,cols,n=8):
 """tube with a radius and colour per point"""
 rings=[];u=None
 for i,p in enumerate(pts):
  j=min(i+1,len(pts)-1);k=max(i-1,0);t=_n(tuple(pts[j][m]-pts[k][m] for m in range(3)))
  if u is None:u=_frame(t)[0]
  else:dp=sum(u[m]*t[m] for m in range(3));u=_n(tuple(u[m]-dp*t[m] for m in range(3)))
  v=_x(t,u);rings.append([tuple(p[m]+(u[m]*cos(a*tau/n)+v[m]*sin(a*tau/n))*radii[i] for m in range(3)) for a in range(n)])
 for i in range(len(rings)-1):
  A_,B_=rings[i],rings[i+1]
  for k in range(n):vface([A_[k],A_[(k+1)%n],B_[(k+1)%n],B_[k]],[cols[i],cols[i],cols[i+1],cols[i+1]])
def stream(x0,y0,z0,vx,vy,z1,w=.2,c=None,g=4.0,vz=0.0,strands=5):
 """falling water: a loose bundle of thin strands that spread and thin out as they fall, white at the lip,
 clearer below, with spray where they land. Returns the landing point."""
 R2=R.Random(int(x0*97+y0*31)&0xffff);end=None
 fxm('fall',x0,y0,z0,v=(vx,vy,vz),g=g,z1=z1,w=w)
 for s_ in range(strands):
  f=1+(s_-(strands-1)/2)*.07;off=(s_-(strands-1)/2)*w*.085
  sx,sy=-vy,vx;l=hypot(sx,sy) or 1;ox,oy=sx/l*off,sy/l*off
  T=(vz*f+sqrt((vz*f)**2+4*g*max(z0-z1,.01)))/(2*g);N=14;pts=[];rad=[];cols=[]
  for i in range(N+1):
   t=T*i/N;wob=.012*sin(i*1.7+s_*2.1)
   pts.append((x0+ox*(1+i/N*.8)+vx*f*t+wob,y0+oy*(1+i/N*.8)+vy*f*t-wob,z0+vz*f*t-g*t*t))
   rad.append(w*(.2 if s_ in (strands//2,) else .15)*(1-.35*i/N)*R2.uniform(.85,1.1))
   cols.append(_hex(_mix(W_FOAM,W_LIGHT,min(1,i/N*1.2)*(.5 if s_==strands//2 else .8))))
  vtube(pts,rad,cols,7)
  if s_==strands//2:end=pts[-1]
 x,y,_=end
 for i in range(12):                                  # spray: droplets thrown up and out
  a=i*tau/12+R2.uniform(-.2,.2);d=R2.uniform(.08,.26)
  gem(x+d*cos(a),y+d*sin(a),z1+R2.uniform(.04,.16),R2.uniform(.025,.05),'f4fffd')
 nfo=20;rim=[(x+w*1.5*cos(k*tau/nfo)*R2.uniform(.8,1.2),y+w*1.5*sin(k*tau/nfo)*R2.uniform(.8,1.2),z1+.012) for k in range(nfo)]
 for k in range(nfo):vface([(x,y,z1+.03),rim[k],rim[(k+1)%nfo]],[_hex(W_FOAM),_hex(_mix(W_FOAM,W_LIGHT,.7)),_hex(_mix(W_FOAM,W_LIGHT,.7))])
 return x,y
def capsule(p0,p1,r0,r1,c):
 """smooth tapered rod with round ends (limbs, folds, hair)"""
 tube([tuple(a+(b-a)*f for a,b in zip(p0,p1)) for f in (0,.5,1)],r0,c,10,r1/r0)
 sphere(*p0,r0,c,10);sphere(*p1,r1,c,10)
def pinnacle(x,y,z,h=1.0,c=gold):
 cyl(x,y,z+.06,.16*h,.12,c,8);cyl(x,y,z+.25*h,.1*h,.3*h,c,8,.6);sphere(x,y,z+.5*h,.11*h,c,8);cyl(x,y,z+.78*h,.06*h,.45*h,c,6,.2)
def urn(x,y,z,s=1.0,c=marble2,fl=True):
 lathe([(0,z),(.18*s,z),(.22*s,z+.08*s),(.12*s,z+.18*s),(.16*s,z+.26*s),(.34*s,z+.42*s),(.38*s,z+.55*s),(.3*s,z+.58*s),(0,z+.58*s)],c,x,y,16)
 cyl(x,y,z+.27*s,.17*s,.04,gold,12);cyl(x,y,z+.56*s,.39*s,.04,gold,16)
 if fl:
  flowers(x,y,z+.7*s,.7*s);flowers(x,y+.05,z+.62*s,.6*s)
  for i in range(5):a=i*tau/5+.3;flowers(x+.36*s*cos(a),y+.36*s*sin(a),z+.35*s-i%2*.15,.22*s)
def figure(x,y,z,s=1.0,c=stone_st,wings=False,staff=False,urn_pour=None):
 """standing robed woman (statue) facing −y, weight on one hip; s = scale (1 → about 2.1 m). Returns the urn lip when urn_pour."""
 q=s;Z=lambda h:z+h*q;X=lambda u:x+u*q;Y=lambda v:y+v*q
 # gown: elliptical rings, hips shifted to her left (+x), narrow waist, bodice
 prof=[(.33,0,0,0),(.34,.05,0,0),(.31,.3,.01,0),(.27,.62,.03,0),(.245,.88,.05,0),(.25,1.0,.06,0),(.21,1.12,.05,0),
  (.15,1.25,.03,0),(.16,1.36,.015,0),(.19,1.47,0,0),(.2,1.56,0,0),(.21,1.63,0,.01),(.13,1.7,0,.01),(.07,1.73,0,.01),(0,1.74,0,.01)]
 elathe([(r*q,Z(h),dx*q,dy*q) for r,h,dx,dy in prof],c,x,y,28,1.0,.72)
 for k in [-1,1]:sphere(X(k*.075),Y(-.085),Z(1.47),.06*q,c,10)                        # bust
 # folds: ridges down the front and sides of the skirt, a sash across the body
 for i in range(11):
  a=-pi/2+(i-5)*.3;cx_=lambda r,h:(X(r*cos(a)+.05*min(1,h)),Y(r*.72*sin(a)),Z(h))
  capsule(cx_(.32,.04),cx_(.24,1.0),.03*q,.016*q,c)
 capsule((X(-.2),Y(-.08),Z(1.62)),(X(.18),Y(-.17),Z(1.1)),.045*q,.04*q,c)
 capsule((X(.18),Y(-.17),Z(1.1)),(X(.34),Y(.05),Z(.9)),.04*q,.05*q,c)
 for i in range(4):capsule((X(.3+.03*i),Y(.08+.04*i),Z(.95-.02*i)),(X(.45+.07*i),Y(.25+.06*i),Z(.05)),.05*q,.07*q,c)   # train
 for i in range(6):capsule((X(-.2-.02*i),Y(-.05+.04*i),Z(1.55-.08*i)),(X(-.36-.05*i),Y(.0+.05*i),Z(.05)),.05*q,.075*q,c)   # mantle on her right
 lathe([(.21*q,Z(1.11)),(.215*q,Z(1.14)),(.2*q,Z(1.17))],gold,X(.05),y,20)                            # gold girdle
 for k in [-1,1]:sphere(X(k*.19),Y(0),Z(1.62),.065*q,c,10)                               # shoulders
 # neck, head tilted down toward the urn, hair
 cyl(X(.01),Y(-.01),Z(1.78),.055*q,.12*q,c,10)
 hx,hy,hz=X(.04),Y(-.04),Z(1.92)
 sphere(hx,hy,hz,.1*q,c,14,1.28);sphere(hx,Y(-.13),Z(1.88),.04*q,c,8)                   # head, nose/chin
 sphere(hx,Y(.045),Z(1.95),.112*q,c,12,1.1);sphere(X(.02),Y(.12),Z(1.9),.08*q,c,10)        # hair mass, bun
 for k in [-1,1]:capsule((X(.04+k*.1),Y(0),Z(1.92)),(X(.03+k*.17),Y(.06),Z(1.55)),.05*q,.035*q,c)   # locks over shoulders
 capsule((X(.02),Y(.12),Z(1.88)),(X(.06),Y(.16),Z(1.4)),.07*q,.04*q,c)
 elathe([(.122*q,Z(1.99)),(.124*q,Z(2.02)),(.118*q,Z(2.04))],gold,hx,Y(.0),16)          # circlet
 for k in [-1,1]:gem(X(.04+k*.07),Y(-.09),Z(2.03),.03*q,gold)
 if urn_pour:
  # both arms to her left: urn held at the hip, tipped forward so the water runs to +x / −y
  ub=(X(.38),Y(-.12),Z(1.2));d=_n((.75,-.45,-.5))
  for sh,el,ha in [((X(.2),Y(0),Z(1.62)),(X(.33),Y(.02),Z(1.36)),(X(.42),Y(-.04),Z(1.16))),
                   ((X(-.2),Y(0),Z(1.62)),(X(-.06),Y(-.2),Z(1.38)),(X(.4),Y(-.26),Z(1.32)))]:
   capsule(sh,el,.055*q,.045*q,c);capsule(el,ha,.045*q,.035*q,c)
   lathe([(.05*q,el[2]-.025*q),(.055*q,el[2]),(.05*q,el[2]+.025*q)],gold,el[0],el[1],10)
  u0=(ub[0]-d[0]*.18*q,ub[1]-d[1]*.18*q,ub[2]-d[2]*.18*q)
  lip=lathe_ax([(0,0),(.08*q,0),(.11*q,.04*q),(.17*q,.14*q),(.18*q,.22*q),(.13*q,.3*q),(.07*q,.36*q),(.065*q,.42*q),(.1*q,.46*q),(.085*q,.48*q)],u0,d,gold,16)
  capsule((ub[0]-.06*q,ub[1]+.08*q,ub[2]+.14*q),(ub[0]+.05*q,ub[1]+.1*q,ub[2]-.02*q),.025*q,.025*q,gold)  # handle
  return lip,d
 for k in [-1,1]:capsule((X(k*.2),Y(0),Z(1.62)),(X(k*.25),Y(-.12),Z(1.05)),.055*q,.045*q,c)
 if wings:
  for k in [-1,1]:
   for i in range(5):capsule((X(k*.12),Y(.18),Z(1.7-.05*i)),(X(k*(.55+.06*i)),Y(.32),Z(2.15-.28*i)),.07*q,.03*q,c)
 if staff:
  sx=X(-.34);cyl(sx,Y(-.16),Z(1.3),.035*q,2.6*q,gold,6)
  for i in range(10):a=i*tau/10;gem(sx+.22*q*cos(a),Y(-.16),Z(2.65)+.22*q*sin(a),.05*q,gold)
  gem(sx,Y(-.16),Z(2.65),.09*q,gold);capsule((X(-.2),Y(0),Z(1.62)),(sx+.04*q,Y(-.16),Z(1.35)),.06*q,.05*q,c)
# ---------------------------------------------------------------- fountain
def fountain(r):
 R.seed(r.get('seed',1));axis()
 RO=r.get('r',4.2);RI=RO-.5;HR=.95;WL=.62
 # basin: plinth, decorated outer wall, gold trims, cap, inner wall, water
 ringwall(0,RO+.25,0,.18,marble3,n=96)
 ringwall(RI,RO,.18,HR,marble2,n=96,top=False)
 ringwall(RI-.08,RO+.1,HR,HR+.14,marble,n=96)
 ringwall(RO+.08,RO+.11,HR-.05,HR+.02,gold,n=96,top=True,inner=False)
 ringwall(RO+.02,RO+.05,.3,.36,gold,n=96)
 steps_a=-pi/2;gap=.55
 for i in range(28):
  a=i*tau/28
  if abs(((a-steps_a+pi)%tau)-pi)<gap+.1:continue
  ring_panel(RO,a,.4,.56,.48,gold);ring_panel(RO+.01,a,.43,.48,.42,tiles_blue)
  for j in range(7):                                   # gold shell fan
   t0,t1=pi*(j+.12)/7,pi*(j+.88)/7;rf=.2;u0,z0=0,.47
   face(gold,P(RO+.025,a,z0),P(RO+.025,a+rf*cos(t1)/RO,z0+rf*sin(t1)),P(RO+.025,a+rf*cos(t0)/RO,z0+rf*sin(t0)))
  ring_panel(RO+.025,a,.44,.24,.03,gold,False)
 # pedestals with urn planters
 for k,deg in enumerate([-128,-52,0,60,120,180]):
  a=radians(deg);x,y,_=P(RO+.05,a,0)
  box(x,y,.7,.85,.85,1.4,marble2);box(x,y,1.43,1.0,1.0,.1,marble);box(x,y,.12,1.0,1.0,.24,marble3)
  for fx,fy in [(0,-1),(1,0)]:
   box(x+fx*.43,y+fy*.43,.75,.5 if fy else .02,.02 if fy else .5,.7,tiles_blue);gem(x+fx*.45,y+fy*.45,.75,.12,gold)
   box(x+fx*.44,y+fy*.44,.75,.58 if fy else .02,.02 if fy else .58,.78,gold) if False else None
  urn(x,y,1.48,1.2);cyl(x,y,2.35,.05,.25,gold,6);gem(x,y,2.55,.12,gold)
 # curved steps hugging the basin, scroll cheeks either side (front, −y)
 sa,sw=-pi/2,.42
 for i in range(3):
  hh=HR+.14-(i+1)*.3;r0=RO+.12+i*.42
  ringwall(r0-.3,r0+.42,0,hh,marble if i%2 else marble2,a0=sa-sw-.04*i,a1=sa+sw+.04*i,n=96)
  ringwall(r0+.4,r0+.43,hh-.06,hh-.02,gold,a0=sa-sw-.04*i,a1=sa+sw+.04*i,n=96,top=False,inner=False)
  place("step",0,-(r0+.2),2*(r0+.2)*sin(sw),.42,hh)
 for k in [-1,1]:
  a=sa+k*(sw+.12);x,y,_=P(RO+.75,a,0)
  box(x,y,.5,.34,1.1,1.0,marble2);disc_x(x+k*.18,y-.28,.72,.24,gold);disc_x(x+k*.19,y-.28,.72,.14,marble);gem(x+k*.2,y-.28,.72,.07,gold)
  disc_x(x+k*.18,y+.2,.38,.16,gold)
 # central pedestal, upper bowl with spouts, statue pouring from an urn
 lathe([(1.35,WL-.1),(1.35,WL+.25),(1.15,WL+.35),(.62,WL+.45)],marble2,0,0,48);cyl(0,0,WL+.3,1.37,.06,gold,48)
 lathe([(.62,WL+.4),(.52,WL+.55),(.46,WL+.85),(.52,WL+1.0),(.7,WL+1.08)],marble,0,0,32)
 for i in range(10):a=i*tau/10;gem(.5*cos(a),.5*sin(a),WL+.72,.13,gold);gem(.48*cos(a),.48*sin(a),WL+.9,.08,gold)
 bz=WL+1.08
 lathe([(.6,bz),(1.0,bz+.08),(1.35,bz+.3),(1.55,bz+.6),(1.6,bz+.75)],marble2,0,0,48)
 for i in range(16):a=i*tau/16;capsule(P(.9,a,bz+.1),P(1.5,a,bz+.58),.05,.07,marble)
 for i in range(8):a=i*tau/8+tau/16;gem(1.38*cos(a),1.38*sin(a),bz+.36,.12,gold)
 ringwall(1.45,1.7,bz+.74,bz+.86,marble,n=64);ringwall(1.66,1.72,bz+.64,bz+.72,gold,n=64)
 for i in range(16):a=i*tau/16;sphere(1.7*cos(a),1.7*sin(a),bz+.8,.07,marble,6)
 low=[]
 for i in range(4):
  a=i*tau/4+tau/8;x,y,_=P(1.7,a,0)
  sphere(x,y,bz+.62,.17,gold,10);sphere(x+.1*cos(a),y+.1*sin(a),bz+.6,.09,'c99a3a',8)
  low.append(stream(x+.16*cos(a),y+.16*sin(a),bz+.56,.5*cos(a),.5*sin(a),WL+.01,.3,strands=7))
 cyl(0,0,bz+.8,.55,.2,marble,24);cyl(0,0,bz+.91,.57,.05,gold,24)
 (lx,ly,lz),d=figure(-.12,.12,bz+.94,1.6,urn_pour=True)
 up=[stream(lx,ly,lz,d[0]*.9,d[1]*.9,bz+.73,.24,vz=d[2]*.9,strands=6)]
 water_surface(1.35,RI,WL,low);water_surface(0,1.47,bz+.72,up)
 fxm('ripple',0,0,WL,r0=1.4,r1=RI-.05,hits=low);fxm('ripple',0,0,bz+.72,r0=.62,r1=1.45,hits=up)
 place("basin",0,0,RO+.35)
def disc_x(x,y,z,r,c,t=.06,n=16):
 """vertical disc facing ±x (scroll ends of the steps)"""
 ring=lambda xx:[(xx,y+r*cos(i*tau/n),z+r*sin(i*tau/n)) for i in range(n)]
 solid(ring(x-t/2),ring(x+t/2),c)
# ---------------------------------------------------------------- temple
def sbox(x,y,z,w,d,h,c,cell=.9):
 """box whose big faces are split into a grid, so the per-vertex AO does not smear dark corners across a whole wall"""
 l=[(x-w/2,y-d/2),(x+w/2,y-d/2),(x+w/2,y+d/2),(x-w/2,y+d/2)];z0,z1=z-h/2,z+h/2;nz=max(1,round(h/cell))
 for i in range(4):
  a,b=l[i-1],l[i];nu=max(1,round(dist(a,b)/cell))
  L=lambda f:(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f)
  for u in range(nu):
   for v in range(nz):
    (p0,q0),(p1,q1)=L(u/nu),L((u+1)/nu);za,zb=z0+h*v/nz,z0+h*(v+1)/nz
    face(c,(p0,q0,za),(p1,q1,za),(p1,q1,zb),(p0,q0,zb))
 nx,ny=max(1,round(w/cell)),max(1,round(d/cell))
 for i in range(nx):
  for j in range(ny):
   xa,xb,ya,yb=x-w/2+w*i/nx,x-w/2+w*(i+1)/nx,y-d/2+d*j/ny,y-d/2+d*(j+1)/ny
   face(c,(xa,ya,z1),(xb,ya,z1),(xb,yb,z1),(xa,yb,z1))
def disc_y(x,y,z,r,c,t=.08,n=20):
 ring=lambda yy:[(x+r*cos(i*tau/n),yy,z+r*sin(i*tau/n)) for i in range(n)][::-1]
 solid(ring(y-t/2),ring(y+t/2),c)
def sunburst(x,y,z,s=1.0):
 disc_y(x,y,z,.55*s,gold,.1,24);disc_y(x,y-.06,z,.35*s,'c99a3a',.06,20);disc_y(x,y-.1,z,.18*s,gold,.06,16)
 for i in range(16):a=i*tau/16;L=(.95 if i%2 else .75)*s;gem(x+L*cos(a),y-.04,z+L*sin(a),(.14 if i%2 else .1)*s,gold)
def column(x,y,z,h,r=.42,cap=gold):
 box(x,y,z+.15,r*2.6,r*2.6,.3,marble2);cyl(x,y,z+.38,r*1.15,.16,marble,16)
 cyl(x,y,z+.3+h/2,r,h-.6,marble,20,.92)
 for i in range(12):a=i*tau/12;box(x+r*.97*cos(a),y+r*.97*sin(a),z+.3+h/2,.04,.04,h-.8,marble2)
 cyl(x,y,z+h-.2,r*1.2,.2,cap,16,1.25);box(x,y,z+h-.05,r*2.6,r*2.6,.14,cap)
 for i in range(4):a=i*tau/4+tau/8;gem(x+r*1.2*cos(a),y+r*1.2*sin(a),z+h-.2,.12,cap)
def pilaster(x,z,h,w=.55):
 """on the wall plane y=0 of the current frame"""
 box(x,-.14,z+h/2,w,.28,h,marble2);box(x,-.2,z+h-.18,w+.2,.36,.3,gold);box(x,-.18,z+.18,w+.16,.34,.36,marble3)
def tall_window(x,z,w=1.1,h=3.2):
 """arched stained-glass window with marble surround and gold keystone, wall plane y=0"""
 r=w/2;pts=[(x-r,z),(x+r,z)]+[(x+r*cos(t*pi/12),z+h-r+r*sin(t*pi/12)) for t in range(13)]
 for d,c,g in [(.05,marble2,.22),(.1,'c99a3a',.08),(.14,glass[0],0)]:
  rr_=r+g;pp=[(x-rr_,z-g*.5),(x+rr_,z-g*.5)]+[(x+rr_*cos(t*pi/12),z+h-r+rr_*sin(t*pi/12)) for t in range(13)]
  solid([(u,-d+.04,v) for u,v in pp],[(u,-d,v) for u,v in pp],c)
 for k in [-1,0,1]:box(x+k*r*.5,-.16,z+(h-r)/2+.1,.04,.03,h-r,'7a5a22')
 for j in range(1,4):box(x,-.16,z+j*(h-r)/4,w,.03,.04,'7a5a22')
 for i in range(5):gem(x+rr(-r*.7,r*.7),-.17,z+rr(.3,h-r),.07,pick(['3a6ab0','b03a3a','3a8a5a']))
 gem(x,-.22,z+h+.12,.15,gold);box(x,-.12,z-.15,w+.6,.3,.16,marble2)
def banner_y(x,z,w=.9,h=2.4):
 box(x,-.18,z,w,.05,h,redc);box(x,-.2,z+h/2+.05,w+.15,.07,.07,gold)
 for k in [-1,1]:box(x+k*w/4,-.18,z-h/2-.15,w/2,.05,.3,redc)
 sunburst(x,-.24,z+.2,.4)
 box(x,-.21,z-h/2+.05,w,.02,.06,gold)
redc='a8322a'
def bell_tower(tx,ty,base,top,w=3.4,dome_r=1.5):
 """square tower from base to top: plain shaft, cornice, bell stage with arched openings and gold bells, small dome"""
 sbox(tx,ty,(base+top)/2,w,w,top-base,marble)
 for i in [-1,1]:
  for j in [-1,1]:box(tx+i*w/2,ty+j*w/2,(base+top)/2,.45,.45,top-base,marble2);pinnacle(tx+i*w/2,ty+j*w/2,top+.95,1.0)
 bs=top-3.0
 for fr in [(tx,ty-w/2,0),(tx+w/2,ty,1),(tx,ty+w/2,2),(tx-w/2,ty,3)]:
  axis(*fr)
  box(0,-.12,bs-.2,w+.3,.3,.3,gold);box(0,-.12,top-.1,w+.5,.4,.35,marble2);box(0,-.2,top+.08,w+.6,.4,.12,gold)
  face(dark,*[(u,-.04,v) for u,v in [(-.68,bs+.45),(.68,bs+.45)]+[(.68*cos(t*pi/12),bs+1.7+.68*sin(t*pi/12)) for t in range(13)]])
  sphere(0,.25,bs+1.6,.36,gold,10);cyl(0,.25,bs+2.1,.05,.3,iron,6)
  for q in range(9):a=q*pi/8;box(.85*cos(a),-.1,bs+1.7+.85*sin(a),.2,.16,.2,marble2)
  for k in [-1,1]:cyl(k*1.05,-.2,bs+1.0,.13,2.0,marble,10);cyl(k*1.05,-.2,bs+2.0,.17,.12,gold,10)
  box(0,-.18,bs+.35,1.6,.16,.18,marble2)
  for q in range(7):cyl(-.6+q*.2,-.18,bs+.15,.05,.3,marble2,6)
  if top-base>8:tall_window(0,base+2.0,.9,2.6);banner_y(0,base+6.0,1.0,2.2) if fr[2] in (0,1) else None
  axis()
 box(tx,ty,top+.35,w*.8,w*.8,.5,marble2)
 tiled_dome([(dome_r,top+.6),(dome_r*.98,top+.6+dome_r*.3),(dome_r*.85,top+.6+dome_r*.6),(dome_r*.6,top+.6+dome_r*.88),(dome_r*.3,top+.6+dome_r*1.02),(.015,top+.6+dome_r*1.06)],tx,ty)
 for i in range(8):
  a=i*tau/8
  for t in range(10):f=t/10;gem(tx+dome_r*1.02*cos(f*pi/2)*cos(a),ty+dome_r*1.02*cos(f*pi/2)*sin(a),top+.6+dome_r*1.04*sin(f*pi/2),.05,gold)
 cyl(tx,ty,top+.62,dome_r+.06,.08,gold,24)
 pinnacle(tx,ty,top+.6+dome_r*1.04,1.6)
def temple(r):
 R.seed(r.get('seed',1));axis()
 W,D,H,PH=r.get('w',15.0),r.get('d',18.0),r.get('h',8.6),1.4          # main block across x, along y, wall height, podium height
 tw=3.6
 # podium with panels, then the main block
 sbox(0,0,PH/2,W+2.4,D+2.4,PH,marble2);place("wall",0,0,W+.3,D+.3)
 box(0,0,PH-.05,W+2.6,D+2.6,.12,marble)
 for fr,L in [((0,-(D+2.4)/2,0),W+2.4),(((W+2.4)/2,0,1),D+2.4)]:
  axis(*fr)
  for i in range(int(L/1.8)):
   x=-L/2+.9+i*1.8;box(x,-.03,PH*.5,1.2,.06,.7,marble3);gem(x,-.08,PH*.5,.12,gold)
  axis()
 sbox(0,0,PH+H/2,W,D,H,marble)
 # side walls: pilasters, tall stained-glass windows, cornice, balustrade with urns and pinnacles
 for fr,L,side in [((0,-D/2,0),W,'front'),((W/2,0,1),D,'east'),((-W/2,0,3),D,'west'),((0,D/2,2),W,'back')]:
  axis(*fr);n=round(L/2.6)
  for i in range(n+1):pilaster(-L/2+i*L/n,PH,H)
  for i in range(n):
   x=-L/2+(i+.5)*L/n
   if side=='front' and abs(x)<5:continue
   if (side=='front' and abs(x)>W/2-tw) or (side in('east','west') and (x<-L/2+tw or x>L/2-tw)):continue
   tall_window(x,PH+1.2,1.2,4.6);box(x,-.1,PH+H-1.6,1.3,.2,.6,marble2);gem(x,-.22,PH+H-1.6,.18,gold)
   box(x,-.15,PH+.6,1.6,.3,1.0,marble3)
  box(0,-.2,PH+H+.05,L+.5,.5,.3,marble2);box(0,-.3,PH+H-.2,L+.3,.25,.12,gold);box(0,-.25,PH+H+.3,L+.7,.6,.2,marble)
  box(0,-.08,PH+H+1.15,L,.3,.14,marble)
  for q in range(int(L/.32)):lathe([(.08,PH+H+.4),(.13,PH+H+.6),(.07,PH+H+.85),(.1,PH+H+1.08)],marble2,-L/2+.16+q*.32,-.08,8)
  for i in range(n+1):
   x=-L/2+i*L/n;box(x,-.08,PH+H+.75,.45,.45,.9,marble2);pinnacle(x,-.08,PH+H+1.2,1.0)
  axis()
 # roofs: cross of low red roofs behind the balustrade
 saved=red[:];set_tiles(['a8453a','b8503f','9c3f33','b04a3a']);
 axis();roof(W-1.0,D-1.0,PH+H+.2,.38,.4);axis(0,0,1);roof(D*.55,W-1.0,PH+H+.2,.38,.4);axis();set_tiles(saved)
 # towers at the corners: front-left chapel dome (low), front-right, back corners tall
 for tx,ty,top,dr in [(-W/2+tw/2-.3,-D/2+tw/2-.3,PH+H+2.2,1.45),(W/2-tw/2+.3,-D/2+tw/2-.3,PH+H+3.6,1.55),(W/2-tw/2+.3,D/2-tw/2+.3,PH+H+5.0,1.6),(-W/2+tw/2-.3,D/2-tw/2+.3,PH+H+5.0,1.6)]:
  bell_tower(tx,ty,PH,top,tw,dr)
 # portico: six columns, entablature, pediment with the gold sun, golden door, banners
 PD=3.0;y0=-D/2
 for x in [-4.7,-3.2,-1.9,1.9,3.2,4.7]:column(x,y0-PD+.6,PH,H-.2,.4)
 box(0,y0-PD/2,PH+H+.05,10.4,PD+.4,.55,marble2);box(0,y0-PD-.05,PH+H-.05,10.6,.12,.2,gold)
 box(0,y0-PD/2,PH+H+.45,10.8,PD+.6,.3,marble);box(0,y0-PD/2,PH+.04,10.4,PD,.08,marble)
 for i in range(14):box(-5+i*10/13,y0-PD-.1,PH+H+.05,.18,.1,.3,gold)
 axis(0,y0-PD-.15,0);gable(10.8,PH+H+.6,2.6,.3);axis()
 saved=red[:];set_tiles(['a8453a','b8503f','9c3f33','b04a3a']);axis(0,y0-PD/2+.3,0);roof(11.0,PD+1.2,PH+H+.62,2.6/5.4,.36);axis();set_tiles(saved)
 axis(0,y0-PD-.45,0);gable(10.2,PH+H+.72,2.35,.06) if False else None;axis()
 for k in [-1,1]:
  axis(0,y0-PD-.15,0);box(k*2.75,-.15,PH+H+.6+1.3,5.9,.5,.3,marble2,-k*.5);axis()
 pinnacle(0,y0-PD-.1,PH+H+3.3,1.6)
 for k in [-1,1]:pinnacle(k*5.3,y0-PD-.1,PH+H+.75,1.3)
 sunburst(0,y0-PD-.5,PH+H+1.55,1.25)
 for k in [-1,1]:
  for i in range(3):gem(k*(1.5+i*.9),y0-PD-.5,PH+H+1.0+(.9-i*.35)*1.0,.13,gold)
 axis(0,y0,0)
 box(0,-.05,PH+2.9,3.6,.1,5.8,marble2)
 arch(0,-.1,PH+4.2,1.55,.12,'c99a3a')
 box(0,-.16,PH+2.1,3.1,.08,4.2,'d8a840');box(0,-.2,PH+2.1,.08,.06,4.2,'8a6420')
 for k in [-1,1]:
  for j in range(3):box(k*.78,-.22,PH+.9+j*1.3,1.1,.04,1.05,'e8c050');gem(k*.78,-.26,PH+.9+j*1.3,.16,gold)
  gem(k*.2,-.3,PH+2.2,.1,gold)
 for q in range(13):a=q*pi/12;box(1.75*cos(a),-.2,PH+4.2+1.75*sin(a),.26,.2,.26,gold if q==6 else marble2)
 for x in [-3.6,3.6]:banner_y(x,PH+4.4,1.0,2.6)
 trigger("main",0,-.62)
 axis()
 # grand stairs with side balustrades, urn posts, angel statues on pedestals
 SW=9.4;n=7;sd=.5;ys=y0-PD
 for i in range(n):
  hh=PH-(i+1)*PH/(n+1);yy=ys-.25-i*sd
  box(0,yy,hh/2,SW,sd,hh,marble if i%2 else marble2);box(0,yy-sd/2,hh-.03,SW,.04,.05,marble3)
  place("step",0,yy,SW,sd,hh)
 place("step",0,y0-PD/2,10.4,PD,PH)
 L=n*sd+.4
 for k in [-1,1]:
  x=k*(SW/2+.3)
  box(x,ys-L/2,PH/2+.3,.6,L,PH+.6,marble2,0,PH/L*.0)
  box(x,ys-L/2,PH+.75,.35,L,.14,marble,0,PH/L)
  for q in range(int(L/.4)):yy=ys-.2-q*.4;hz=PH-(q*.4/L)*PH;cyl(x,yy,hz+.35+.1,.07,.6,marble2,6,.7)
  box(x,ys-L-.4,PH*.5,1.6,1.6,PH,marble2);box(x,ys-L-.4,PH+.05,1.8,1.8,.12,marble)
  for fx,fy in [(0,-1)]:box(x,ys-L-1.21,PH*.5,1.0,.04,.7,marble3);sunburst(x,ys-L-1.25,PH*.5,.35)
  figure(x,ys-L-.4,PH+.1,1.05,wings=True,staff=True)
  box(k*(SW/2+2.2),ys-.8,.6,1.2,1.2,1.2,marble2);urn(k*(SW/2+2.2),ys-.8,1.2,1.1,gold,False);pinnacle(k*(SW/2+2.2),ys-.8,1.85,1.0)
 # cypress trees in gold-rimmed planters along the east base
 for y in np.linspace(-D/2+4.5,D/2-4.5,4):
  x=W/2+1.6;box(x,y,.4,1.0,1.0,.8,marble2);cyl(x,y,.82,.52,.06,gold,12)
  lathe([(.40,.85),(.43,1.4),(.35,2.2),(.22,3.0),(.08,3.6),(0,3.9)],leaves[0],x,y,14)
  for q in range(220):
   h=rr(.87,3.87);r=max(.03,.48*(1-(max(0,h-.9)/3)**1.4));a=rr(0,tau)
   u=x+r*cos(a);v=y+r*sin(a);d=rr(.055,.11);c=pick(leaves)
   # individual textured leaf tuft wedge, no flat untextured cone silhouette
   face(c,(u-d*sin(a),v+d*cos(a),h-.08),(u+d*sin(a),v-d*cos(a),h-.08),(u+.065*cos(a),v+.065*sin(a),h+.10))

 # main dome: drum with paired columns and stained glass, gold-ribbed red dome, lantern and the sun finial
 DX,DY=0,1.0;dz=PH+H+.5;DR=4.3
 cyl(DX,DY,dz+.3,DR+.6,.6,marble2,40)
 ringwall(0,DR,dz+.6,dz+4.0,marble,DX,DY,n=64,inner=False)
 for i in range(12):
  a=i*tau/12+tau/24;x,y,_=P(DR+.05,a,0,DX,DY)
  for d in [-.25,.25]:
   xx,yy,_=P(DR+.12,a+d/DR,0,DX,DY);cyl(xx,yy,dz+2.3,.14,3.2,marble2,10);cyl(xx,yy,dz+3.85,.2,.18,gold,10)
  ax,ay,_=P(DR+.02,a+tau/24,0,DX,DY)
 for i in range(12):
  a=i*tau/12;ring_panel(DR,a,dz+1.0,1.0,2.4,'c99a3a',True,DX,DY,.015);ring_panel(DR,a,dz+1.1,.8,2.2,glass[0],True,DX,DY,.03)
  for j in range(3):ring_panel(DR,a+(j-1)*.07,dz+1.2,.04,1.7,'7a5a22',False,DX,DY,.04)
 ringwall(DR-.2,DR+.45,dz+4.0,dz+4.35,marble2,DX,DY,n=64);ringwall(DR+.4,DR+.47,dz+3.95,dz+4.1,gold,DX,DY,n=64,inner=False)
 for i in range(12):
  a=i*tau/12;x,y,_=P(DR+.2,a,0,DX,DY);pinnacle(x,y,dz+4.35,.9)
  if i%3==0:gem(*P(DR+.1,a+tau/24,0,DX,DY)[:2],dz+4.6,.32,gold)
 prof=[(DR,dz+4.35)]+[(DR*cos(t*pi/2/10)*1.0,dz+4.35+DR*1.05*sin(t*pi/2/10)) for t in range(1,10)]+[(.9,dz+4.35+DR*1.04)]
 tiled_dome(prof,DX,DY)
 for i in range(8):
  a=i*tau/8
  for t in range(26):f=t/26;x,y,_=P(DR*cos(f*pi/2*.93)+.05,a,0,DX,DY);box(x,y,dz+4.35+DR*1.05*sin(f*pi/2*.93),.22,.22,.24,gold)
 for i in range(8):
  a=i*tau/8+tau/16;x,y,_=P(DR*.98,a,0,DX,DY);gem(x,y,dz+4.7,.3,gold);gem(x,y,dz+5.1,.16,gold)
 lz=dz+4.35+DR*1.04
 cyl(DX,DY,lz+.1,1.1,.2,gold,24);cyl(DX,DY,lz+.9,.75,1.4,marble,16)
 for i in range(8):a=i*tau/8;cyl(*P(.78,a,0,DX,DY)[:2],lz+.9,.09,1.4,gold,6)
 lathe([(.95,lz+1.6),(.7,lz+2.0),(.35,lz+2.35),(0,lz+2.5)],gold,DX,DY,20)
 cyl(DX,DY,lz+3.0,.08,1.4,gold,8);sphere(DX,DY,lz+2.6,.2,gold,10)
 for i in range(12):a=i*tau/12;box(DX+.5*cos(a),DY-.0,lz+3.6+.5*sin(a),.12,.08,.12,gold)
 disc_y(DX,DY,lz+3.6,.32,gold,.08,16);gem(DX,DY-.06,lz+3.6,.16,'c99a3a')
