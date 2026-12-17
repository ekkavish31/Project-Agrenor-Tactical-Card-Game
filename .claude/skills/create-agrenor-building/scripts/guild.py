"""Fernvale Adventurers' Guild V1 builder, adapted from hotel.py.

Run in a working directory prepared by prepare.py (paint.png, glow.png, relief.png, ao.so).
Writes Guild-v1.glb, site.json, data and meta. Reference art: assets/objects/adventurer-guild.webp.
Local axes as in the Hotel: (u,v,h) with the front (main door) on -v, GLB (u,h,-v).
"""
from math import *
import random as R,numpy as np,struct,json,gzip
R.seed(31)
pick=R.choice
rand=R.Random(32);rr=rand.uniform

wood='6b3f26';dark='3b2219';oak='9c6034';edge='c58a50';brass='e0a646';iron='2e2428';wall='f4dfb8';light='ffbc39';cream='f2e3bf';gold='d9a640'
rock='c4b293 cfbd9d d9c8a8 bba98c d2c2a4 c8b596'.split()
slate='3f5b30 47643a 3b562d 506e40 37512a 43603a 4c693b 405b31'.split()
green='4f8f55 58985c 4a8550'.split()
leaves='354619 4f6a1c 65721a 496121 2e521a 5f8429'.split()
woods={wood,oak,dark,edge,'854d2b','915330','905934','ae6532','965027','884523','7a4a2a'}
V=[];C=[];F=[];UV=[];lamps=[]
VF=1.109  # vertical factor shared with Hotel V5

AXA=0
def axis(x=0,y=0,a=0):
 global X,Y,A,B,AXA
 X,Y,A,B,AXA=x,y,round(cos(a*pi/2)),round(sin(a*pi/2)),a
axis()
def pt(x,y,z):return X+A*x-B*y,Y+B*x+A*y,z
def sub(x,y,da=0):
 """Re-centre the frame on local (x,y), optionally turning it by da quarter turns."""
 u,v,_=pt(x,y,0);axis(u,v,AXA+da)

site=dict(version=1,name='Fernvale Adventurers Guild V1',axes='GLB XZ ground, Y up. Gameplay local (u,v,h) maps to GLB (u,h,-v).',blocks=[],floors=[],doors=[])
def place(role,x,y,w,d=0,level=None):
 u,v,_=pt(x,y,0)
 obj=dict(role=role,x=round(u,5),y=round(v,5))
 if d:obj.update(w=round(w if A else d,5),d=round(d if A else w,5))
 else:obj.update(r=w)
 if level is not None:obj.update(z=round(level*VF,5))
 site['floors' if level is not None else 'blocks'].append(obj)
def trigger(name,x,y):
 u,v,_=pt(x,y,0)
 site['doors'].append(dict(role=name,x=round(u,5),y=round(v,5),nx=B,ny=-A,r=.86))

def face(c,*p):
 typ=0
 if c in slate:typ=1
 elif c in rock:typ=2
 elif c==wall:typ=3
 elif c in woods:typ=4
 elif c in (light,'ffdf68'):typ=5
 elif c in leaves:typ=6
 if len(p)==4:
  coords=[(0,0),(1,0),(1,1),(0,1)]
  if typ==4 and dist(p[0],p[1])<dist(p[1],p[2]):coords=[(j,i)for i,j in coords]
 else:
  m=min(v[0] for v in p);n=min(v[2] for v in p);w=max(v[0] for v in p)-m;h=max(v[2] for v in p)-n
  coords=[((x-m)/(w+.0001),(z-n)/(h+.0001)) for x,y,z in p]
 du,dv=.96,.96
 if typ==4:du=rr(.55,.95);dv=rr(.095,.244)
 elif typ in [1,2]:du=rr(.155,.43);dv=rr(.14,.38)
 elif typ==3:du=rr(.61,.94);dv=rr(.65,.94)
 a,b=rr(.02,.98-du),rr(.02,.98-dv)
 UV.extend([((typ%4+a+du*i)/4,(typ//4+b+dv*j)/2) for i,j in coords])
 n=len(V);V.extend(pt(*v) for v in p);C.extend([c]*len(p))
 for i in range(2,len(p)):F.append((n,n+i-1,n+i))
def solid(l,h,c):
 face(c,*l[::-1]);face(c,*h)
 for i in range(len(l)):face(c,l[i-1],l[i],h[i],h[i-1])
def box(x,y,z,w,d,h,c,s=0,t=0):
 if (c in rock or c in woods) and min(w,d,h)>.058:
  cut=min(.046 if c in rock else .03,min(w,d,h)*.183)
  def ring(dz,b):
   a=w/2-b;g=d/2-b;r=cut*(1-.69*b/cut)
   return [(x+i,y+j,z+dz+s*i+t*j)for i,j in [(-a+r,-g),(a-r,-g),(a,-g+r),(a,g-r),(a-r,g),(-a+r,g),(-a,g-r),(-a,-g+r)]]
  rows=[ring(-h/2,cut),ring(-h/2+cut,0),ring(h/2-cut,0),ring(h/2,cut)]
  for a,b in zip(rows,rows[1:]):
   for i in range(8):face(c,a[i-1],a[i],b[i],b[i-1])
  for row in (rows[0][::-1],rows[3]):
   face(c,row[0],row[1],row[4],row[5]);face(c,row[1],row[2],row[3],row[4]);face(c,row[5],row[6],row[7],row[0])
  return
 solid(*[[(x+i*w/2,y+j*d/2,z+k*h/2+(s*i*w+t*j*d)/2) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]] for k in [-1,1]],c)
def cyl(x,y,z,r,h,c,n=10,b=1):
 if r>.18:n=max(n,20)
 solid(*[[(x+q*r*cos(i*tau/n),y+q*r*sin(i*tau/n),z+k*h/2) for i in range(n)] for k,q in [(-1,1),(1,b)]],c)
def gem(x,y,z,r,c):
 p=[(x+r*cos(i*pi/2),y+r*sin(i*pi/2),z) for i in range(4)]
 for i in range(4):
  face(c,p[i-1],p[i],(x,y,z+r*1.4));face(c,p[i],p[i-1],(x,y,z-r))
def prism(poly,y0,y1,c):
 """Extrude an (x,z) outline between two wall depths."""
 solid([(u,y0,t) for u,t in poly],[(u,y1,t) for u,t in poly],c)

def flowers(x,y,z,w,bloom=True,dense=28):
 for i in range(int(dense*w)):
  u=x+R.uniform(-.5,.5)*w;v=y+R.uniform(-.14,.14);k=z+R.uniform(-.14,.09)
  r=rr(.082,.176)
  for j in range(3):
   a=i*2.4+j*2.08
   vx=cos(a)*r;vy=sin(a)*r
   dz=rr(-1.4,.64)*r
   start=(u,v,k);tip=(u+vx*1.45,v+vy*1.45,k+dz);mid=(u+.69*vx,v+.69*vy,k+dz*.43+.045)
   for g in [-1,1]:
    l=(u+.52*vx-g*vy*.43,v+.52*vy+g*vx*.43,k+dz*.31)
    h=(u+.87*vx-g*vy*.41,v+.87*vy+g*vx*.41,k+dz*.66)
    col=pick(leaves)
    face(col,start,l,mid);face(col,l,h,tip,mid)
  if bloom and i%5==1:
   col=pick(['fffaf0','fffdb8','ffc547','ffd9aa'])
   for j in range(5):
    a=j*tau/5
    face(col,(u,v-.154,k+.075),(u+.056*cos(a-.55),v-.19,k+.075+.056*sin(a-.55)),(u+.086*cos(a),v-.18,k+.075+.086*sin(a)),(u+.056*cos(a+.55),v-.19,k+.075+.056*sin(a+.55)))
   gem(u,v-.181,k+.075,.03,'f1a128')
def ivy(x,y,z0,z1,w=.45,spread=0):
 """Climbing ivy column on a wall (frame y=0 is the wall, outward -y)."""
 n=int((z1-z0)/.22)
 for j in range(n):
  t=j/max(1,n-1)
  flowers(x+spread*sin(j*1.7)*t,y,z0+(z1-z0)*t,w*(1-.45*t),False,24)

def lamp(x,y,z):
 lamps.append(pt(x,y-.12,z))
 box(x,y+.13,z+.34,.08,.48,.07,iron)
 cyl(x,y,z,.148,.39,'ffdf68',6)
 for j in [-1,1]:cyl(x,y,z+j*.202,.178,.024,brass,12)
 for i in range(12):
  a=i*pi/6
  gem(x+.078*sin(a),y,z+.433+.078*cos(a),.022,iron)
 for j in range(6):box(x+.147*cos(j*pi/3),y+.147*sin(j*pi/3),z,.03,.034,.42,iron)
 for j in [-1,1]:cyl(x,y,z+j*.193,.18,.039,iron,6)
 box(x,y+.23,z+.395,.059,.47,.048,iron)
 cyl(x,y,z+.26,.235,.18,iron,6,.24);cyl(x,y,z-.24,.12,.09,brass,6,1.5)
 gem(x,y,z-.34,.07,iron)

# ---------------------------------------------------------------- openings
def lancet_outline(x,zb,r,hs,a=0,n=7):
 """Equilateral pointed arch: springing at zb+hs, span 2r, grown by a."""
 r2=r+a;zs=zb+hs;lo=zb-a
 right=[(x-r2+2*r2*cos(t),zs+2*r2*sin(t)) for t in np.linspace(0,pi/3,n)]
 left=[(x+r2-2*r2*cos(t),zs+2*r2*sin(t)) for t in np.linspace(pi/3,0,n)][1:]
 return [(x-r2,lo),(x+r2,lo)]+right+left
def lancet(x,y,zb,r=.32,hs=.8,stone=False,shut=False):
 """Pointed-arch casement: frame layers, warm glass, lead cames, sill; optional stone voussoirs."""
 top=zb+hs+sqrt(3)*r
 for a,d,c in [(.15,.07,dark),(.105,.12,oak),(.045,.16,dark),(0,.19,light)]:
  prism(lancet_outline(x,zb,r,hs,a),y-d+.035,y-d-.035,c)
 box(x,y-.245,(zb+top)/2,.045,.05,top-zb,dark)
 for z in [zb+hs*.45,zb+hs]:box(x,y-.245,z,2*r,.05,.045,dark)
 box(x,y-.19,zb-.13,2*r+.42,.42,.12,pick(rock))
 box(x,y-.13,zb-.24,2*r+.24,.28,.09,pick(rock))
 if stone:
  zs=zb+hs
  for side in [-1,1]:
   cx=x-side*r
   for i in range(5):
    def at(rad,f):
     t=acos(r/rad)*f
     return (cx+side*rad*cos(t),zs+rad*sin(t))
    f0=i/5+.01;f1=(i+1)/5-.01
    pts=[at(2*r+.13,f0),at(2*r+.38,f0),at(2*r+.38,f1),at(2*r+.13,f1)]
    if side<0:pts=pts[::-1]
    prism(pts,y+.02,y-.26-(.03 if i%2 else 0),pick(rock))
  for k in [-1,1]:
   for j in range(int(hs/.3)+1):box(x+k*(r+.24),y-.12,zb+.12+j*.3,.3+(.1 if j%2 else 0),.26,.28,pick(rock))
 if shut:
  for k in [-1,1]:
   u=x+k*(r+.33);H=hs+.5
   box(u,y-.1,zb+H/2,.42,.1,H,dark)
   for j in [-1,0,1]:box(u+j*.135,y-.17,zb+H/2,.125,.06,H-.04,pick(['4f6a32','5c773a','465f2c']))
   for j in [-1,1]:box(u,y-.21,zb+H/2+j*(H/2-.16),.42,.04,.09,iron)

def arch_door(x,y,r=.82,zs=2.15,base=0,role='main',steps=True,leaves=True):
 """Round-arched double door in a stone portal."""
 zb=base
 for k in [-1,1]:
  for i in range(7):
   h=(zs-zb)/7
   box(x+k*(r+.2+(.05 if i%2 else 0)),y-.1,zb+(i+.5)*h,.42+(.1 if i%2 else 0),.36,h-.03,pick(rock))
  box(x+k*(r+.25),y-.16,zs+.02,.6,.44,.16,rock[2])
 for i in range(13):
  a=i*pi/13+.008;b=(i+1)*pi/13-.008
  p=[(x+rad*cos(t),zs+rad*sin(t)) for rad,t in [(r+.02,a),(r+.5+(.06 if i==6 else 0),a),(r+.5+(.06 if i==6 else 0),b),(r+.02,b)]]
  prism(p,y+.05,y-.34-(.08 if i==6 else 0),pick(rock))
 # dark reveal
 prism([(x-r,zb),(x+r,zb)]+[(x+r*cos(t),zs+r*sin(t)) for t in np.linspace(0,pi,14)],y+.04,y-.02,dark)
 if not leaves:return
 for i in range(10):
  u=(i-4.5)*(2*r-.05)/10;h=zs-zb+sqrt(max(0,(r-.04)**2-u*u))
  box(x+u,y-.09,zb+h/2,(2*r-.05)/10-.012,.08,h,pick([oak,'965027','ae6532','884523']))
 box(x,y-.14,zb+(zs-zb+r)/2,.06,.07,zs-zb+r-.05,dark)
 for k in [-1,1]:
  for z in [zb+.55,zb+1.55]:
   box(x+k*r*.5,y-.15,z,r*.9,.04,.08,iron)
   for q in [.2,.45,.7]:gem(x+k*q*r,y-.18,z,.034,brass)
  for i in range(10):gem(x+k*.2+.075*cos(tau*i/10),y-.19,zb+1.12+.075*sin(tau*i/10),.024,brass)
  gem(x+k*.2,y-.2,zb+1.2,.05,iron)
 for j in range(17):
  a=pi*j/16
  gem(x+(r-.05)*cos(a),y-.17,zs+(r-.05)*sin(a),.03,brass)

# ---------------------------------------------------------------- cloth
def banner(x,y,ztop,w,L,emblem=True,wave=.02,col=None):
 """Hanging guild banner: iron rod, green cloth with a pointed tail, gold trim and crossed swords."""
 col=col or pick(green)
 zb=ztop-L
 box(x,y-.04,ztop+.06,w+.34,.07,.07,iron)
 for k in [-1,1]:gem(x+k*(w/2+.2),y-.04,ztop+.06,.06,brass)
 def bot(u):return zb+.38*abs(u-x)/(w/2)
 xs=np.linspace(x-w/2,x+w/2,7)
 for a,b in zip(xs,xs[1:]):
  da=wave*sin((a-x)*5);db=wave*sin((b-x)*5)
  p=[(a,y+da,ztop),(b,y+db,ztop),(b,y+db,bot(b)),(a,y+da,bot(a))]
  solid([(u,v-.025,z) for u,v,z in p],[(u,v,z) for u,v,z in p],col)  # outward face first: winding gives -y
 # gold trim
 box(x,y-.04,ztop-.05,w+.02,.04,.07,gold)
 for k in [-1,1]:box(x+k*(w/2-.04),y-.04,(ztop+bot(x+k*w/2))/2,.05,.04,ztop-bot(x+k*w/2),gold)
 for k in [-1,1]:
  m=x+k*w/4
  box(m,y-.045,(bot(x)+bot(x+k*w/2))/2+.1,w/2,.035,.06,gold,k*.38/(w/2))
 if emblem:
  zc=ztop-min(L*.42,1.0);s=min(w*.36,.55)
  for k in [-1,1]:
   box(x,y-.09,zc,2*s,.03,.075,'e9e4d4',k*.95)
   gx=x-k*s*.68;gz=zc-.95*s*.68
   box(gx,y-.1,gz,.28,.03,.05,'e6c15f',-k*1.05)
   box(x-k*s*.84,y-.095,zc-.95*s*.84,.16,.035,.06,dark,k*.95)
   gem(x-k*s*1.0,y-.1,zc-.95*s,.045,brass)
  for i in range(18):
   a=i*tau/18;b=a+tau/18
   p=[(x+rad*cos(t),zc+rad*sin(t)) for rad,t in [(s*1.12,a),(s*1.24,a),(s*1.24,b),(s*1.12,b)]]
   prism(p,y-.075,y-.09,gold)
def pennant(x,y,z,L=2.1,h=.7):
 """Green pennant streaming toward +x in the frame."""
 xs=np.linspace(0,L,9)
 for a,b in zip(xs,xs[1:]):
  ha=h*(1-.62*a/L)/2;hb=h*(1-.62*b/L)/2
  ya=.18*sin(a*2.3);yb=.18*sin(b*2.3)
  za=z-.22*a/L+.08*sin(a*3);zb=z-.22*b/L+.08*sin(b*3)
  p=[(x+a,y+ya,za-ha),(x+b,y+yb,zb-hb),(x+b,y+yb,zb+hb),(x+a,y+ya,za+ha)]
  solid(p,[(u,v-.03,t) for u,v,t in p],green[1])
  if a<.6:
   for q in [p]:
    box(x+(a+b)/2,y+(ya+yb)/2-.035,(za+zb)/2+ha-.05,b-a,.02,.05,gold)
def awning(w,depth,ztop,zlow,cols,scallop=True):
 """Striped cloth awning in the current frame, wall at y=0, outward -y."""
 m=max(2,round(w/.46))
 for i in range(m):
  u=(i+.5)*w/m-w/2;c=cols[i%len(cols)]
  for j in range(5):
   v0=j*depth/5;v1=(j+1)*depth/5
   z0=ztop-(ztop-zlow)*(v0/depth)**.9;z1=ztop-(ztop-zlow)*(v1/depth)**.9
   p=[(u-w/m/2,-v0,z0),(u+w/m/2,-v0,z0),(u+w/m/2,-v1,z1),(u-w/m/2,-v1,z1)]
   solid(p,[(a,b,c_-.05) for a,b,c_ in p],c)
  if scallop:
   for j in range(3):
    a=u-w/m/2+j*w/m/3;b=a+w/m/3
    prism([(a,zlow),(b,zlow),((a+b)/2,zlow-.17)],-depth+.03,-depth-.01,c)
   box(u,-depth,zlow-.06,w/m,.04,.12,c)
 box(0,-.06,ztop+.06,w+.1,.14,.14,wood)
 for k in [-1,1]:
  box(k*(w/2-.05),-depth/2,(ztop+zlow)/2+.06,.05,depth,.05,iron,0,(ztop-zlow)/depth)

# ---------------------------------------------------------------- props
def barrel(x,y,role=True):
 if role:place("barrel",x,y,.45)
 for i in range(16):
  a=i*tau/16+.008;b=(i+1)*tau/16-.008
  def stave(t,h):
   r=.36+.07*sin(h*pi/1.05)
   return (x+r*cos(t),y+r*sin(t),h)
  col=rand.choice([wood,oak,'965027','ae6532'])
  for j in range(5):
   lo=j*.21;hi=lo+.21;face(col,stave(a,lo),stave(b,lo),stave(b,hi),stave(a,hi))
 cyl(x,y,1.04,.37,.05,oak,18)
 cyl(x,y,.52,.35,1.04,dark,16)
 for j in [.08,.3,.76,1.0]:cyl(x,y,j,.37+.07*sin(j*pi/1.05),.05,iron,20)
def crate(x,y,z,s=.62,c=None):
 c=c or pick([oak,'965027','ae6532'])
 box(x,y,z+s/2,s,s,s,c)
 for k in [-1,1]:
  box(x,y-s/2-.012,z+s/2+k*(s/2-.05),s+.02,.03,.09,wood)
  box(x+k*(s/2-.05),y-s/2-.012,z+s/2,.09,.03,s,wood)
 box(x,y-s/2-.015,z+s/2,s*1.25,.025,.08,wood,.9)
def weapon_rack(x,y,w=1.6):
 """Free-standing rack with spears, swords and a round shield in the current frame."""
 for k in [-1,1]:box(x+k*w/2,y,.62,.12,.12,1.24,wood)
 for z in [.32,1.05]:box(x,y,z,w+.1,.1,.09,oak)
 n=int(w/.26)
 for i in range(n):
  u=x-w/2+.16+i*(w-.3)/max(1,n-1)
  if i%3==2:
   box(u,y-.08,.75,.06,.025,1.0,'c9c3b6');box(u,y-.08,.36,.2,.05,.05,brass);gem(u,y-.08,.26,.04,brass)
  else:
   cyl(u,y-.05,.85,.025,1.7,wood,6);gem(u,y-.05,1.74,.065,'b8b4a8')
def shield(x,y,z,r=.32,col=None):
 col=col or pick(['7b3424','2f5b33','8a5a2a'])
 solid([(x+r*cos(t),y,z+r*sin(t)) for t in np.linspace(0,tau,16,endpoint=False)],[(x+r*cos(t),y-.06,z+r*sin(t)) for t in np.linspace(0,tau,16,endpoint=False)],col)
 solid([(x+r*1.04*cos(t),y+.01,z+r*1.04*sin(t)) for t in np.linspace(0,tau,16,endpoint=False)],[(x+r*1.04*cos(t),y-.04,z+r*1.04*sin(t)) for t in np.linspace(0,tau,16,endpoint=False)],iron)
 gem(x,y-.08,z,.09,brass)
 for i in range(8):gem(x+r*.8*cos(i*tau/8),y-.07,z+r*.8*sin(i*tau/8),.025,brass)
def shrub_pot(x,y):
 place("pot",x,y,.48)
 cyl(x,y,.32,.36,.64,rock[1],12,1.2);cyl(x,y,.66,.46,.1,rock[3],12)
 for i in range(6):
  t=i/6
  z=.8+t*1.45;r=.5*(1-t)+.06
  for j in range(int(10*r)+5):
   a=j*2.4+i
   u=x+r*cos(a)*rr(.5,1);v=y+r*sin(a)*rr(.5,1)
   flowers(u,v,z+rr(-.1,.1),.22,False,26)
def chimney(x,y,z,h,w=.9):
 box(x,y,z-h/2,w,w,h,'776455')
 for i in range(int(h/.32)):
  for j in [-1,1]:
   k=(w*.27)*j if not i%2 else 0
   box(x+k,y+((w*.27)*j if i%2 else 0),z-.16-i*.32,(w*.52 if not i%2 else w+.09),(w+.09 if not i%2 else w*.52),.3,pick(rock))
 for hh,r in [(.16,w+.32),(.33,w+.18)]:box(x,y,z+hh,r,r,.166,rock[3])
 box(x,y,z+.5,w*.55,w*.55,.25,dark)
 for j in [-1,1]:box(x+j*.36,y,z+.66,.14,w*.75,.08,rock[2])

# ---------------------------------------------------------------- roof
def roof(w,d,z,s,tile=.3):
 """Gable roof in the current frame: slopes in x, ridge along y; z is the eave height at x=±w/2."""
 for k in [-1,1]:
  box(k*w/4,0,z+s*w/4,w/2,d,.21,wood,-k*s)
  box(k*w/2,0,z-.08,.18,d+.1,.24,dark)
  box(k*w/2,0,z-.21,.215,d+.15,.065,oak)
  for yy in np.linspace(-d*.47,d*.47,max(2,round(d/.7))):
   box(k*(w/2-.18),yy,z-.225,.46,.12,.13,wood,-k*.37)
  n=ceil(w/2/tile);m=ceil(d/.42);a=w/2/n;b=d/m
  for i in range(n):
   u=(i+.5)*a
   for j in range(m+i%2):
    v=(j+.5-i%2*.5)*b-d/2;h=b
    if i%2 and j in (0,m):h=b/2;v-=copysign(b/4,v)
    col=pick(slate)
    if rand.random()<.05:col=pick(['5a6a3c','61703f'])
    box(k*(w/2-u),v,z+s*u+.15+rr(-.008,.008),a+.05,h-.012,.07,col,-k*(s-.16))
  for j in [-1,1]:
   box(k*w/4,j*(d/2+.04),z+s*w/4,w/2+.14,.17,.3,oak,-k*s)
   box(k*w/4,j*(d/2+.13),z+s*w/4+.09,w/2+.14,.04,.05,edge,-k*s)
   for idx in range(max(2,int(w*.8))):
    p=(idx+.5)/max(2,int(w*.8))
    gem(k*p*w*.5,j*(d/2+.15),z+(1-p)*s*w*.5-.05,.035,iron)
 top=z+s*w/2
 box(0,0,top+.18,.26,d+.24,.2,'3f5530')
 box(0,0,top+.31,.14,d+.3,.08,dark)
 for yy in np.linspace(-d/2+.25,d/2-.25,max(3,round(d/.75))):box(0,yy,top+.4,.11,.14,.16,wood)
 for j in [-1,1]:gem(0,j*(d/2+.14),top+.33,.16,oak)
def dormer(x,y,z,s,w=1.3,depth=2.0,h=1.25):
 """Dormer on a roof slope; frame wall at y=0 facing -y, the dormer face at local y."""
 box(x,y+depth/2,z+h/2-.1,w,depth,h+.2,wall)
 for k in [-1,1]:box(x+k*(w/2+.02),y-.01,z+h/2-.1,.11,.12,h+.1,wood)
 box(x,y-.02,z-.12,w+.2,.14,.12,wood)
 lancet(x,y,z+.05,.24,.38)
 axis_save=(X,Y,AXA);sub(x,y+depth/2)
 roof(w+.5,depth+.5,z+h-.1-.25*s,s,.24)
 solid(*[[(-w/2,j,z+h-.1),(w/2,j,z+h-.1),(0,j,z+h-.1+s*w/2)] for j in [-depth/2,depth/2]],wall)
 box(0,-depth/2-.06,z+h-.1+s*w/4,.12,.1,s*w/2,wood)
 axis(*axis_save)

# ---------------------------------------------------------------- walls
def elevation(w,h,z1,up=(),lo=(),skip=(),gable=0,braces=True,frame_up=True):
 """Stone ground storey, half-timbered upper storey (and gable when gable=slope)."""
 rows=max(1,round(z1/.32));rh=z1/rows
 for r in range(rows):
  x=-w/2+(.25 if r%2 else 0)*rand.random()
  first=True
  while x<w/2-.02:
   L=rr(.42,.8)
   if first and r%2:L=rr(.22,.4)
   first=False
   if w/2-x-L<.22:L=w/2-x
   cx=x+L/2;z=(r+.5)*rh
   if not any(a<=cx<=b and z<=t for a,b,t in skip):
    box(cx,-.05,z,L-.035,.13+rr(-.02,.03),rh-.035,pick(rock))
   x+=L
 for k in [-1,1]:
  for r in range(rows):
   L=.5 if r%2 else .32
   box(k*(w/2-L/2+.03),-.08,(r+.5)*rh,L,.2,rh-.03,pick(rock[2:]))
 if not frame_up:return
 box(0,-.1,z1+.1,w+.14,.24,.2,wood)
 box(0,-.1,h-.1,w+.14,.24,.2,wood)
 n=max(2,round(w/1.3));xs=np.linspace(-w/2,w/2,n+1)
 for x in xs:box(x,-.11,(z1+h)/2,.2,.22,h-z1-.02,wood)
 for i in range(n):
  m=(xs[i]+xs[i+1])/2;bw=xs[i+1]-xs[i]
  if any(abs(m-u)<bw*.6 for u in up):
   box(m,-.1,z1+.55,bw-.2,.16,.14,wood)
   continue
  if braces:
   sg=1 if i%2 else -1
   box(m,-.1,(z1+h)/2,bw-.18,.15,.16,wood,sg*(h-z1-.4)/(bw-.18))
   box(m,-.1,(z1+h)/2,.15,.15,h-z1-.3,wood)
 for u in up:lancet(u,0,z1+.6,.3,.75,shut=False)
 for u in lo:lancet(u,0,.95,.3,.6,stone=True)
 if gable:
  top=h+gable*w/2
  for x in xs[1:-1]:
   hh=(w/2-abs(x))*gable
   if hh>.25:box(x,-.11,h+hh/2-.02,.2,.22,hh,wood)
  box(0,-.11,h+gable*w/2*.5,.22,.22,gable*w/2*.98,wood)
  box(0,-.1,h+gable*w/4,w*.52,.2,.18,wood)
  for k in [-1,1]:box(k*w/4,-.12,h+gable*w/4-.04,w/2,.16,.22,wood,-k*gable)

def hall(x,y,w,d,h,s,ridge_u,z1=2.55):
 """Walls, gables and roof of one block; returns the face frames for later detailing."""
 axis(x,y,0)
 box(0,0,h/2,w,d,h,wall)
 place("wall",0,0,w+.29,d+.29)
 # gable ends carry the wall up to the ridge
 a=1 if ridge_u else 0
 axis(x,y,a)
 W,D=(d,w) if ridge_u else (w,d)
 solid(*[[(-W/2,j,h),(W/2,j,h),(0,j,h+s*W/2)] for j in [D/2,-D/2]],wall)
 roof(W+1.0,D+1.0,h-s*.5,s)
 axis()

def frame_face(x,y,w,d,side):
 """Set the frame on one face of a block: local x along the wall, outward -y. side in S,E,N,W."""
 a={'S':0,'E':1,'N':2,'W':3}[side]
 off={'S':(0,-d/2),'E':(w/2,0),'N':(0,d/2),'W':(-w/2,0)}[side]
 axis(x+off[0],y+off[1],a)
 return w if side in 'SN' else d

# ================================================================ massing
# Hall A: long two-storey hall, ridge along u, open weapon gallery at the front.
A_=(-5.7,-.5,9.4,7.0,5.4,.78)
# Block B: entry cross-gable, ridge along v, front gable faces -v with the main door.
B_=(1.6,-.6,6.0,10.0,6.0,.9)
# Wing C: lower supply wing, ridge along u, gable to +u, stall at the front.
C_=(7.6,-.7,6.0,7.0,4.2,.78)
hall(*A_[:6],True)
hall(*B_[:6],False)
hall(*C_[:6],True)

# ---------------------------------------------------------------- hall A faces
ax,ay,aw,ad,ah,As=A_
L=frame_face(ax,ay,aw,ad,'S')
elevation(L,ah,2.55,up=[-.6,1.05,2.7],skip=[(-4.6,-1.0,2.6),(.05,2.35,2.6)],braces=True)
# open loggia upstairs on the left: dark recess, railing and spears
box(-3.05,-.05,3.86,2.9,.06,2.1,dark)
for u in np.linspace(-4.4,-1.7,9):
 cyl(u,-.12,3.95,.025,1.95,wood,6);gem(u,-.12,4.95,.07,'b8b4a8')
box(-3.05,-.32,3.2,3.0,.5,.12,oak)
for u in np.linspace(-4.5,-1.6,13):box(u,-.5,3.5,.07,.08,.6,wood)
box(-3.05,-.5,3.82,3.1,.12,.1,oak)
for u in [-4.55,-1.55]:box(u,-.48,3.45,.14,.14,.8,oak)
flowers(-3.05,-.62,3.75,2.7,True,14)
# ground: rack wall under the striped awning
box(-2.8,-.03,1.25,3.5,.05,2.3,dark)
for u in np.linspace(-4.3,-1.3,11):
 if int((u+4.3)*3)%4==3:
  box(u,-.12,1.25,.07,.03,1.25,'c9c3b6');box(u,-.12,.66,.24,.06,.06,brass)
 else:
  cyl(u,-.12,1.15,.028,2.0,wood,6);gem(u,-.12,2.2,.07,'b8b4a8')
box(-2.8,-.18,.45,3.5,.16,.1,oak);box(-2.8,-.18,1.85,3.5,.16,.1,oak)
for u,z in [(-3.9,.9),(-2.2,.85),(-1.5,1.35)]:shield(u,-.22,z)
axis_save=(X,Y,AXA);sub(-2.8,0)
awning(3.9,1.55,2.55,1.9,['3f6b3a','efe2c0'])
axis(*axis_save)
for u in [-4.65,-.95]:place("post",u,-1.55,.2,.2);box(u,-1.5,1.0,.12,.12,2.0,wood)
# arched side opening with weapons inside
arch_door(1.2,0,.78,1.55,0,leaves=False)
for u in np.linspace(.6,1.8,5):cyl(u,.0,1.0,.025,1.8,wood,6);gem(u,0,1.95,.06,'b8b4a8')
shield(1.2,-.02,1.05,.3)
lancet(3.55,0,.95,.28,.6,stone=True)
# ivy on the left corner and between bays
ivy(-4.45,-.15,.3,5.0,.55,.2);ivy(.25,-.15,2.6,4.8,.4,.1)
place("rack",-2.8,-.45,3.6,.55)
weapon_rack(-.1,-1.1,1.3)
place("rack",-.1,-1.1,1.5,.35)
shield(.55,-1.2,.75,.34,'7b3424')
# dormers on the front slope
for u in [.15,2.15]:dormer(u,.75,ah+.62*As,As)
# chimney (left, external) and ridge chimney at the back
axis()
chimney(-10.9,-3.0,9.0,9.0,1.05)
place("chimney",-10.9,-3.0,1.2,1.2)
axis(-10.9,-3.0-.56,0)
for j in range(9):flowers(rr(-.3,.3),0,.6+j*.42,.5,False,22)
axis()
chimney(-8.6,.6,9.5,3.0)
# rear and west faces: simpler detailing for rotated views
L=frame_face(ax,ay,aw,ad,'N')
elevation(L,ah,2.55,up=[-2.6,0,2.6],lo=[-3.3,3.4],skip=[(.9,2.9,2.5)])
arch_door(1.9,0,.55,1.55,0,leaves=True)
trigger("service",1.9,-.62)
place("step",1.9,-.45,1.5,.8,.12)
box(1.9,-.45,.06,1.5,.8,.12,rock[2])
L=frame_face(ax,ay,aw,ad,'W')
elevation(L,ah,2.55,up=[-1.6,1.6],lo=[2.2],gable=As)

# ---------------------------------------------------------------- block B faces
bx,by,bw,bd,bh,Bs=B_
L=frame_face(bx,by,bw,bd,'S')
elevation(L,bh,2.75,up=[],skip=[(-1.45,1.45,3.4)],gable=Bs,braces=True)
arch_door(0,0,.85,2.15,0)
trigger("main",0,-.62)
# landing and steps
for i in range(4):
 t=3.0;y0=-.45-i*.42;lev=.6-i*.15
 place("step",0,y0,t,.43,lev)
 for j in range(5):box(t*(j-2)/5,y0,lev/2,t/5-.014,.41,lev,pick(rock[1:]))
for k in [-1,1]:
 place("rail",k*1.72,-1.0,.4,1.9)
 box(k*1.72,-1.0,.33,.38,1.85,.66,rock[2])
 box(k*1.72,-1.82,.5,.44,.44,1.0,rock[1]);box(k*1.72,-1.82,1.05,.52,.52,.12,rock[3])
 lamp(k*1.5,-.55,2.45)
 banner(k*2.35,-.35,5.25,.8,2.85)
 box(k*2.35,-.2,5.33,.12,.4,.12,iron)
# upper storey: windows either side of the crest
banner(0,-.25,7.3,1.55,1.9,col=green[0])
box(0,-.2,7.38,.14,.42,.14,iron)
lancet(-1.12,0,3.75,.24,.6);lancet(1.12,0,3.75,.24,.6)
for k in [-1,1]:ivy(k*2.85,-.12,.3,4.2,.45,.15)
# flag on the apex
fz=bh+Bs*bw/2+.45
cyl(0,-.62,fz+1.6,.065,3.3,brass,8);gem(0,-.62,fz+3.32,.14,brass);cyl(0,-.62,fz+.05,.12,.2,iron,8)
axis_save=(X,Y,AXA)
pennant(0.06,-.62,fz+2.75,3.0,1.0)
axis(*axis_save)
L=frame_face(bx,by,bw,bd,'E')
elevation(L,bh,2.75,up=[-4.3],skip=[(-3.6,5.1,9)],frame_up=True,braces=False)
L=frame_face(bx,by,bw,bd,'N')
elevation(L,bh,2.75,up=[-1.3,1.3],gable=Bs)
L=frame_face(bx,by,bw,bd,'W')
elevation(L,bh,2.75,up=[4.3,-4.2],skip=[(-3.6,3.4,9)])

# ---------------------------------------------------------------- wing C faces
cx_,cy_,cw,cd,ch,Cs=C_
L=frame_face(cx_,cy_,cw,cd,'S')
elevation(L,ch,2.4,up=[],skip=[],braces=True)
dormer(-.4,.7,ch+.6*Cs,Cs,1.2,1.8,1.1)
# stall: cloth awning on the left, plank lean-to on the right
axis_save=(X,Y,AXA);sub(-1.45,0)
awning(2.7,1.7,2.55,1.95,['efe2c0','e6d6b0'],True)
axis(*axis_save)
for u in [-2.75,-.15]:box(u,-1.7,1.0,.13,.13,2.0,wood);place("post",u,-1.7,.22,.22)
for i in range(7):
 u=.2+i*.4
 box(u,-1.1,2.55-.18*1.1,.38,2.3,.07,pick([oak,'965027','884523']),0,.25)
box(1.45,-2.25,2.0,2.9,.16,.16,wood)
for u in [.15,2.75]:box(u,-2.2,1.0,.16,.16,2.0,wood);place("post",u,-2.2,.24,.24)
for u in [.15,2.75]:box(u,-1.2,2.25,.12,2.1,.12,wood,0,.0)
box(1.45,-.6,.45,2.5,.8,.9,oak);place("counter",1.45,-.6,2.6,.9)
for i in range(4):crate(.55+i*.62,-.6,.9,.42) if i%2 else None
for u,y,z in [(-2.2,-1.0,0),(-1.55,-1.05,0),(-1.9,-1.0,.62),(-.8,-.6,0),(-.7,-1.25,0)]:crate(u,y,z,.6)
place("crates",-1.6,-.95,2.2,1.15)
lamp(.15,-2.55,1.6)
for u in np.linspace(.4,2.5,6):
 cyl(u,-.62,.98,.07,.16,pick(['46572b','722825','af6129']),8)
L=frame_face(cx_,cy_,cw,cd,'E')
elevation(L,ch,2.4,up=[0],lo=[-1.6,1.6],gable=Cs)
banner(-2.4,-.3,3.6,.75,2.2,col=green[2])
ivy(2.95,-.15,.3,3.6,.5,.15)
L=frame_face(cx_,cy_,cw,cd,'N')
elevation(L,ch,2.4,up=[],lo=[-1.5,1.5])
axis()
chimney(8.9,.5,8.0,3.1,.85)

# ---------------------------------------------------------------- yard props
axis()
for x,y in [(-.85,-6.3),(4.05,-6.3)]:shrub_pot(x,y)
for x,y in [(10.15,-4.9),(10.45,-5.75)]:barrel(x,y)
barrel(-1.95,-4.65)
# guild notice board, the quest board of the art
axis(6.0,-7.7,0)
place("board",0,0,2.5,.5)
for k in [-1,1]:
 box(k*1.12,0,1.25,.18,.18,2.5,wood);box(k*1.12,0,.12,.34,.34,.24,rock[2])
box(0,-.02,1.45,2.1,.1,1.35,oak)
box(0,-.05,1.45,2.0,.04,1.25,'b98e5c')
for i in range(9):
 u=-.78+(i%4)*.52+rr(-.05,.05);z=1.92-(i//4)*.42+rr(-.04,.04)
 if i==8:u=.0;z=1.06
 box(u,-.09,z,.36,.02,.3+rr(-.04,.05),pick(['f4ead2','efe0bd','e8d6ae']))
 gem(u,-.11,z+.13,.025,'b0403a')
box(0,-.02,2.2,2.6,.14,.14,wood);box(0,-.02,.72,2.3,.14,.12,wood)
for k in [-1,1]:box(k*.66,0,2.5,1.45,.75,.08,wood,-k*.45)
box(0,0,2.83,.12,.8,.12,dark)
gem(0,-.12,2.42,.14,green[0]);gem(0,-.16,2.42,.06,gold)
axis()

v=np.array(V,'f');f=np.array(F,'I');c=np.array([list(bytes.fromhex(i))+[255] for i in C],'B')
v[:,2]*=VF
lamps=[(x,y,z*VF) for x,y,z in lamps]
print(len(v),len(f))
assert np.linalg.norm(v-[0,0,5],axis=1).max()<16.9, 'Increase AO bake coverage for this asset'
open('site.json','w').write(json.dumps(site,indent=2))
import ctypes as ct
ao=np.zeros(len(v),'f')
ct.CDLL('./ao.so').bake(len(v),f.size,*[ct.c_void_p(i.ctypes.data) for i in (v,f,ao)])
uv=np.array(UV,'f')
t=np.floor(uv[:,0]*4)+np.floor(uv[:,1]*2)*4
x,y,z=v.T
m=(np.sin(x*1.87+y*.73+np.sin(z*1.8))+np.cos(y*2.6-x*.7+z*.65)+np.sin(x*4.5+z*2.37)*.47)/2.47
moss=t==1
a=np.clip((m-.2)*1.1,0,.5)[:,None]
c[moss,:3]=np.clip(c[moss,:3]*(1-a[moss]*.3)+np.array([84,92,46])*a[moss]*.3,0,255)
c[t==3,:3]=np.clip(c[t==3,:3]*(.97+.072*m[t==3,None]),0,255)
c[:,:3]=np.clip(c[:,:3]*np.where(t==5,1,(.49+.61*ao)*np.choose(t.astype(int),[1.05,1.12,1.14,1.082,1.32,1,1.19,1]))[:,None],0,255)
png=open('paint.png','rb').read()
data=v.tobytes()+c.tobytes()+f.tobytes()+uv.tobytes()
open('data','wb').write(gzip.compress(data))
open('meta','w').write(json.dumps([len(v),len(f)*3,lamps]))
v=v[:,[0,2,1]].copy();v[:,2]*=-1
c=np.round(255*(c/255)**2.2).astype('B')
d=v.tobytes()+c.tobytes()+f.tobytes()
g=dict(asset=dict(version='2.0'),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(mesh=0,name='Agrenor | Fernvale Adventurers Guild')],meshes=[dict(primitives=[dict(attributes=dict(POSITION=0,COLOR_0=1),indices=2,material=0)])],materials=[dict(doubleSided=True,pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=1))],buffers=[dict(byteLength=len(d))],bufferViews=[dict(buffer=0,byteOffset=o,byteLength=l) for o,l in [(0,v.nbytes),(v.nbytes,c.nbytes),(16*len(v),f.nbytes)]],accessors=[dict(bufferView=0,componentType=5126,count=len(v),type='VEC3',min=v.min(0).tolist(),max=v.max(0).tolist()),dict(bufferView=1,componentType=5121,count=len(v),type='VEC4',normalized=True),dict(bufferView=2,componentType=5125,count=f.size,type='SCALAR')])
g['bufferViews']+=[dict(buffer=0,byteOffset=len(d),byteLength=uv.nbytes),dict(buffer=0,byteOffset=len(d)+uv.nbytes,byteLength=len(png))]
g['accessors'].append(dict(bufferView=3,componentType=5126,count=len(v),type='VEC2'))
g['meshes'][0]['primitives'][0]['attributes']['TEXCOORD_0']=3
g['images']=[dict(bufferView=4,mimeType='image/png')]
g['textures']=[dict(source=0)]
g['materials'][0]['pbrMetallicRoughness']['baseColorTexture']=dict(index=0)
g['materials'][0]['name']='TalChor | timber, slate, stone'
d+=uv.tobytes()+png
d+=bytes(-len(d)%4)
for i,name in enumerate(['glow','relief']):
 pic=open(name+'.png','rb').read()
 g['bufferViews'].append(dict(buffer=0,byteOffset=len(d),byteLength=len(pic)))
 g['images'].append(dict(bufferView=5+i,mimeType='image/png'))
 g['textures'].append(dict(source=1+i))
 d+=pic
 d+=bytes(-len(d)%4)
g['materials'][0].update(emissiveTexture=dict(index=1),emissiveFactor=[.78,.74,.58],normalTexture=dict(index=2,scale=.54))
g['buffers'][0]['byteLength']=len(d)
g['nodes'][0]['extras']={'agrenor':site}
j=json.dumps(g).encode();j+=b' '*(-len(j)%4)
open('Guild-v1.glb','wb').write(struct.pack('<4sIIII',b'glTF',2,28+len(j)+len(d),len(j),0x4e4f534a)+j+struct.pack('<II',len(d),0x004e4942)+d)
