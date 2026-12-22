"""Furniture of the Fernvale fountain square (user, 22 Dec 2026: lamps look like blocks, seats are scattered, not a place to rest):
 plaza_r18.py street-lamp   wrought-iron lamp post with one lantern on a scrolled bracket head (replaces kit-street-lamp)
 plaza_r18.py plaza-tree-ring   round stone-edged bed with flowers for the shade trees
The seats are the town's own two-seat street-bench (user: a long curved bench read as a fence)."""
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
def tree_ring():
 """round bed for a shade tree in the paving: rounded kerb stones, soil, flowers at the foot"""
 axis();place('bed',0,0,1.35);n=15
 turned(0,0,[(1.28,.0),(1.28,.20),(.6,.27),(.0,.29)],'5b3f24',28)
 for i in range(n):
  a0,a1=i*tau/n+.018,(i+1)*tau/n-.018;c=pick(rock[:4]);h=.31+rand.uniform(-.015,.02);T=np.linspace(a0,a1,5);P=[(1.56,0),(1.57,h-.07),(1.51,h),(1.32,h),(1.27,h-.06),(1.27,.1)]
  for t0,t1 in zip(T,T[1:]):
   for (r0,z0),(r1,z1) in zip(P,P[1:]):face(c,(r0*cos(t0),r0*sin(t0),z0),(r0*cos(t1),r0*sin(t1),z0),(r1*cos(t1),r1*sin(t1),z1),(r1*cos(t0),r1*sin(t0),z1))
  for t,f in((a0,1),(a1,-1)):q=[(r*cos(t),r*sin(t),z) for r,z in P];face(c,*q[::f])
 for i in range(17):a=i*tau/17;r=1.0+.1*sin(i*2.3);flowers(r*cos(a),r*sin(a),.36,.46)
if __name__=='__main__':
 k=sys.argv[1];(street_lamp if k=='street-lamp' else tree_ring)();emit(k,'Fernvale square · '+k)
