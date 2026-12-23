"""Adapt the approved cottage roof profile to the dimensions of TalChor building bays.
Backend = compatible agrenor_parts or Hotel module. Local z up. No collision changes.
The source-cottage profile is retained in master_roof.py; this is the scalable adaptation:
a concave power-curve slope, lifted ends, eyebrow integrated into the same mesh,
arc-length tile spacing, swept trim; shallow monumental roofs have a gentler sweep.
"""
from math import *
import numpy as np
import random,os
CLAY=os.environ.get('AGRENOR_CLAY') in ('1','2')   # big thick tiles, each laid by hand, for the clay models (tools/buildings/clay): 1 for clayify.py, 2 for claypieces.py
def smooth(t):
 t=max(0,min(1,t));return t*t*(3-2*t)
class Profile:
 def __init__(self,w,d,z,s,brows=(),wallhalf=None):
  self.w=w; self.d=d;self.z=z;self.s=s;self.r=w/2;self.D=d/2;self.rise=s*w/2
  self.brows=tuple(brows);self.wallhalf=wallhalf or max(.4,self.r-.22)
  self.exp=1.51 if s>=.65 else 1.22
  self.lift=min(.22,.075*self.rise)
  self.end=min(.235,.06*self.rise)
 def arch(self,k,y):
  return max([h*(.5+.5*cos(pi*min(1,abs(y-c)/half)))**1.08 for side,c,half,h in self.brows if side==k]+[0.])
 def height(self,k,t,y):
  return self.z+self.rise*max(0,1-t)**self.exp+self.lift*t**7+self.end*(y/self.D)**4+.028*sin(1.14*y+.5)*t + self.arch(k,y)*smooth((t-.27)/.64)
 def point(self,k,t,y,z=0):
  return (k*t*(self.r+.045*(y/self.D)**4)+.025*sin(.86*y)*(1-t)**2,y,self.height(k,t,y)+z)
def swept(m,pts,w,h,col,side=(0,1,0)):
 q=np.asarray(pts,float);v=np.asarray(side,float);rings=[]
 for i,mid in enumerate(q):
  a=q[min(i+1,len(q)-1)]-q[max(0,i-1)];a/=np.linalg.norm(a);b=np.cross(a,v);b/=np.linalg.norm(b);c=np.cross(b,a)
  corners=[(-.5,-.34),(-.36,-.5),(.36,-.5),(.5,-.34),(.5,.34),(.36,.5),(-.36,.5),(-.5,.34)]
  rings.append([tuple(mid+w*x*c+h*y*b) for x,y in corners])
 for l,r in zip(rings,rings[1:]):
  for j in range(len(l)):m.face(col,l[j-1],l[j],r[j],r[j-1])
 m.face(col,*rings[0][::-1]);m.face(col,*rings[-1])
def surface(m,w,d,z,s,tile=.34,brows=(),wallhalf=None,post=True):
 p=Profile(w,d,z,s,brows,wallhalf);rng=random.Random(round(813+w*1237+d*127+z*199+s*312))
 P=p.point; D=p.D
 if CLAY:tile*=1.8
 thick,crown,drop,wob=(.10,.085,.15,3.2) if CLAY else (.054,.049,.077,1)
 rows=max(5,ceil(p.r/(tile*.65))); strips=4
 for k in [-1,1]:
  for i in range(rows):
   for a,b in zip(np.linspace(-D,D,max(7,ceil(d/.3))+1)[:-1],np.linspace(-D,D,max(7,ceil(d/.3))+1)[1:]):
    m.face(m.wood,P(k,i/rows,a,-.09),P(k,(i+1)/rows,a,-.09),P(k,(i+1)/rows,b,-.09),P(k,i/rows,b,-.09))
  for i in range(rows):
   a=(i/rows)**1.18;b=((i+1)/rows)**1.18
   path=np.linspace(-D,D,max(81,int(d*26)));h=np.array([p.height(k,(a+b)/2,y) for y in path])
   lengths=np.r_[0,np.cumsum(np.hypot(np.diff(path),np.diff(h)))]
   count=max(4,round(lengths[-1]/(tile*.82)))
   steps=[0]+[(j+.5*(i%2)+rng.uniform(-.12,.12))/count for j in range(1-i%2,count) if j+.5*(i%2)>0]+[1]
   ys=np.interp(np.array(steps)*lengths[-1],lengths,path)
   for y0,y1 in zip(ys,ys[1:]):
    col=rng.choice(m.red);u0=rng.uniform(.04,.57);v0=rng.uniform(.04,.54);nose=rng.uniform(.008,.020);tilt=wob*rng.uniform(-.008,.008);lift=wob*rng.uniform(.003,.018)
    def T(u,v):
     t=a-.006+(b-a+.006+nose)*u-.009*(v*2-1)**4*u
     return P(k,t,y0+.003+(y1-y0-.006)*v+tilt*u,.035+thick*u+lift+tilt*v+crown*sin(v*pi))
    def low(q):return (*q[:2],q[2]-drop)
    for j in range(strips):
     u=j/strips;v=(j+1)/strips
     quad=[T(0,u),T(1,u),T(1,v),T(0,v)];uv=[(0,u),(1,u),(1,v),(0,v)]
     if k<0:quad.reverse();uv.reverse()
     m.face(col,*quad);m.UV[-4:]=[((1+u0+.36*vv)/4,(v0+.40*uu)/2) for uu,vv in uv]
     q,r=T(1,u),T(1,v);m.face(col,q,r,low(r),low(q))
    for v in [0,1]:
     q,r=T(0,v),T(1,v);m.face(col,q,r,low(r),low(q))
  for end in [-1,1]:
   for delta,dz,wi,he,col in [(0,-.026,.21,.245,m.wood),(.109,.016,.056,.105,m.oak),(.138,.037,.019,.028,m.edge)]:
    swept(m,[P(k,t,end*(D+delta),dz) for t in np.linspace(0,1.039,21)],wi,he,col)
   for t in [.18,.44,.68,.88,.995]:m.gem(*P(k,t,end*(D+.15),-.043),.031,m.brass)
  for t,dz,wi,he,col in [(1,-.045,.215,.214,m.wood),(1.025,-.016,.056,.090,m.oak),(1.038,-.023,.019,.027,m.edge),(.98,-.17,.18,.055,m.dark)]:
   swept(m,[P(k,t,y,dz) for y in np.linspace(-D-.09,D+.09,max(13,ceil(d/.15)))],wi,he,col,(1,0,0))
  for y in np.linspace(-D*.86,D*.86,max(3,round(d/.7))):
   if p.arch(k,y)>.20:continue
   hh=p.height(k,1,y)
   swept(m,[(k*(p.wallhalf-.06+(p.r-p.wallhalf+.06)*t*t),y,hh-.56+.45*(1-(1-t)**2)) for t in np.linspace(0,1,7)],.12,.105,m.oak)
  # eyebrow wall and mullioned arch, in the same roof module's local orientation.
  for side,center,half,rise in brows:
   if side!=k:continue
   ox,oy,ang=m.X,m.Y,round(atan2(m.B,m.A)/(pi/2));wc=p.wallhalf+.025
   u,v,_=m.pt(k*wc,center,0);m.axis(u,v,ang+k)
   def top(x):return p.height(k,p.wallhalf/p.r,center+k*x)-.045
   for a,b in zip(np.linspace(-half,half,25)[:-1],np.linspace(-half,half,25)[1:]):
    m.face(m.wall,(a,0,z-.06),(b,0,z-.06),(b,0,top(b)),(a,0,top(a)))
   # Wood-only arch fits inside the swept brow; avoid the ordinary stone voussoirs which
   # intersect the adjacent roof tiles on small dormers.
   width=min(1.02,half*.76);bottom=z+.12;spring=z+rise*.48;arc=rise*.24
   def layer(w,lo,dep,he,col):
    r=w/2
    q=[(-r,lo),(r,lo)]+[(r*cos(i*pi/18),min(spring+he*sin(i*pi/18),top(r*cos(i*pi/18))-.09)) for i in range(19)]
    m.solid(*[[(u,y,h) for u,h in q] for y in [dep+.025,dep-.025]],col)
   layer(width+.21,bottom-.07,-.07,arc+.09,m.dark)
   layer(width+.13,bottom-.036,-.12,arc+.046,m.oak)
   layer(width,bottom,-.17,arc,m.light)
   for f in [-.5,0,.5]:
    u=f*width/2;high=min(spring+arc*sqrt(1-f*f),top(u)-.11)
    m.box(u,-.209,(high+bottom)/2,.044 if f else .065,.045,high-bottom,m.wood)
   m.box(0,-.211,bottom+(spring-bottom)*.62,width,.044,.049,m.wood)
   m.box(0,-.28,z+.085,width+.35,.35,.13,m.wood)
   m.axis(ox,oy,ang)
 count=max(6,round(d/.30));step=d/count
 for j in range(count):
  y=-D+j*step
  def ridge(y,r):
   x,y,h=P(1,0,y);return [(x+r*cos(i*pi/10),y,h+.066+r*sin(i*pi/10)) for i in range(11)]
  m.solid(ridge(y+step+.018,.165),ridge(y,.192),rng.choice(m.RIDGE[:3]))
  m.solid(ridge(y+.045,.198),ridge(y,.204),m.RIDGE[3])
 if post:
  for j in [-1,1]:
   x,y,h=P(1,0,j*(D+.028));m.cyl(x,y,h+.11,.108,.26,m.wood,8,.68);m.gem(x,y,h+.27,.093,m.brass)
 return p
def gable_fill(m,L,z,p,y,c=None,framing=True):
 # current axis must face the gable; y is in the roof profile's own coordinate system.
 def top(u):return p.height(1,min(1,abs(u)/p.r),y)-.11
 xx=np.linspace(-L/2,L/2,max(19,ceil(L/.18))+1)
 for a,b in zip(xx[:-1],xx[1:]):
  m.face(c or m.wall,(a,0,z),(b,0,z),(b,0,max(z,top(b))),(a,0,max(z,top(a))))
 if framing:
  m.box(0,-.08,z+.04,L+.08,.20,.19,m.wood)
  high=max(z+.3,top(0)-.10)
  m.box(0,-.085,(z+.12+high)/2,.15,.16,high-z-.12,m.wood)
  for k in [-1,1]:
   swept(m,[(k*t*L/2,-.10,max(z+.05,top(k*t*L/2)-.08)) for t in np.linspace(.03,.98,13)],.13,.15,m.wood)
   x=k*L*.30;h=max(z+.14,top(x)-.10)
   m.box(x,-.10,(z+.12+h)/2,.125,.15,h-z-.12,m.wood)
   swept(m,[(k*L*.30*t,-.13,z+.10+min(p.rise*.42,1.30)*(1-t)**2) for t in np.linspace(0,1,11)],.125,.13,m.wood)
