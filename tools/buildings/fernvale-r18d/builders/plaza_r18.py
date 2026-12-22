"""Furniture of the Fernvale fountain square (user, 22 Dec 2026: lamps look like blocks, seats are scattered, not a place to rest):
 plaza_r18.py street-lamp   wrought-iron lamp post with one lantern on a scrolled bracket head (replaces kit-street-lamp)
 plaza_r18.py plaza-bench   curved oak bench on carved stone feet with a flower urn at each end; the seat looks at local −y,
                            where the fountain stands 7.6 m away (arc centre)"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import r18_run as rr18;rr18.setup()
import agrenor_parts as ap
from agrenor_parts import *
from talchor_roof import swept
R.seed(5);rand.seed(5);IR=iron;WARM='ffcf6a'
def turned(x,y,prof,c,n=18):
 """turned (lathe) shape from (radius, height) pairs"""
 for (r0,z0),(r1,z1) in zip(prof,prof[1:]):
  for i in range(n):
   a,b=i*tau/n,(i+1)*tau/n;q=[(x+r*cos(t),y+r*sin(t),z) for r,z,t in ((r0,z0,a),(r0,z0,b),(r1,z1,b),(r1,z1,a))]
   if r0<1e-4:q=q[1:]
   elif r1<1e-4:q=q[:3]
   face(c,*q)
def street_lamp():
 axis();place('lamp',0,0,.2)
 turned(0,0,[(.30,0),(.30,.10),(.27,.14),(.24,.16),(.23,.30),(.19,.36),(.0,.37)],pick(rock[:4]))
 turned(0,0,[(.15,.36),(.155,.44),(.10,.52),(.085,.62),(.12,.68),(.12,.72),(.07,.78),(.058,1.5),(.085,1.55),(.085,1.6),(.052,1.66),(.045,2.55),(.09,2.60),(.10,2.66),(.05,2.72),(.045,2.80)],IR,14)
 for i in range(4):   # leaf scrolls carrying the lantern
  a=i*pi/2+pi/4;q=[(.05+.20*sin(t*pi*.62),2.52+.30*t) for t in np.linspace(0,1,8)];swept(ap,[(r*cos(a),r*sin(a),z) for r,z in q],.032,.032,IR);gem(.235*cos(a),.235*sin(a),2.83,.038,brass)
 z0,z1,r0,r1=2.86,3.34,.145,.215   # tapered six-sided lantern, wider at the top
 turned(0,0,[(.0,2.79),(.12,2.80),(.17,2.84),(.17,2.88),(.0,2.885)],IR,6)
 for i in range(6):
  a,b=i*tau/6,(i+1)*tau/6;face(WARM,(r0*cos(a),r0*sin(a),z0),(r0*cos(b),r0*sin(b),z0),(r1*cos(b),r1*sin(b),z1),(r1*cos(a),r1*sin(a),z1))
  swept(ap,[(r0*1.05*cos(a),r0*1.05*sin(a),z0),(r1*1.05*cos(a),r1*1.05*sin(a),z1)],.026,.026,IR)
  m=(a+b)/2;k=.875;swept(ap,[(r*k*cos(m)*1.02,r*k*sin(m)*1.02,z) for r,z in((r0,z0),(r1,z1))],.012,.012,IR)
 turned(0,0,[(.0,3.32),(.27,3.33),(.275,3.37),(.20,3.44),(.12,3.55),(.085,3.60),(.09,3.63),(.06,3.66),(.03,3.72),(.045,3.76),(.0,3.82)],IR,12)
 lamps.append(pt(0,0,3.1))
def plaza_bench():
 axis();RC=7.6;W=.36;c=lambda r,t,z:(r*sin(t),-RC+r*cos(t),z);place('bench',0,.05,5.0,.8);T=np.linspace(-W,W,23)
 for i,(r,z) in enumerate(((7.32,.475),(7.46,.485),(7.60,.485),(7.74,.475))):swept(ap,[c(r,t,z) for t in T],.125,.05,pick(['96602f','a56c38','8a552a']),(0,0,1))
 for r,z in((7.88,.72),(7.93,.87),(7.98,1.02)):swept(ap,[c(r,t,z) for t in T],.045,.125,pick(['96602f','a56c38','8a552a']),(0,0,1))
 swept(ap,[c(8.0,t,1.11) for t in T],.09,.05,'7c4a24',(0,0,1))
 for t in np.linspace(-W+.03,W-.03,5):   # carved stone feet and curved iron back stays
  for r,h,w in((7.38,.42,.22),(7.70,.42,.22)):x,y,_=c(r,t,0);box(x,y,h/2,w,.2,h,pick(rock[:4]),t)
  x,y,_=c(7.54,t,0);box(x,y,.43,.2,.60,.06,pick(rock[:4]),0) if abs(t)<.02 else None
  swept(ap,[c(7.72+.27*u**1.5,t,.42+.70*u) for u in np.linspace(0,1,7)],.045,.05,IR);swept(ap,[c(7.33+.12*sin(u*pi),t,.44+.24*u) for u in np.linspace(0,1,6)],.035,.035,IR) if abs(t)>.3 else None
 for t in(-W-.10,W+.10):
  x,y,_=c(7.62,t,0);turned(x,y,[(.33,0),(.33,.09),(.24,.13),(.16,.22),(.15,.30),(.24,.38),(.37,.55),(.43,.72),(.47,.76),(.47,.82),(.40,.82),(.38,.76),(.0,.77)],pick(rock[:3]),20)
  for i in range(7):a=i*tau/6;q=0 if i==6 else .24;flowers(x+q*cos(a),y+q*sin(a),.86+(.16 if i==6 else 0),.62)
  for i in range(6):a=i*tau/6+.4;flowers(x+.40*cos(a),y+.40*sin(a),.70,.36)
if __name__=='__main__':
 k=sys.argv[1];(street_lamp if k=='street-lamp' else plaza_bench)();emit(k,'Fernvale square · '+k)
