"""Nirasa's own street goods (26 Dec 2026): what fills the quays and yards of the lake gate. Front = −y. Loaded through town_nir."""
from town_kit import *
from goods_kit import *
from realm_nir import *
CB=['c8553a','d9a83c','ece9dc','4f7690'];ROPEC='cdb585'
def boatcup(x,y,z,L,c,a=0,up=False):
 """a slim lake boat, lying in its rack"""
 s=shift(x,y,a);turned(lambda u,v,q:(u*.36,v*L/2,z+q),[(.02,0),(.55,.04),(.88,.20),(1,.40),(.92,.40),(.80,.22),(0,.10)],lambda i,j:c if j<3 else DECK[i%3],22);turned(lambda u,v,q:(u*.365,v*L/2*1.01,z+.38+q),[(.93,0),(1.02,0),(1.02,.06),(.93,.06)],W,22);[box(0,k*L*.2,z+.30,.60,.16,.05,DECK[1]) for k in (-1,1)];axis(*s)
def toll_desk():
 """Nirasa · toll keeper's desk: a little hull of a roof on white posts, ledger and coin tray, floats for the paid and the unpaid"""
 axis();place('desk',0,0,2.3,1.7);deckboards(-1.2,1.2,-.85,.85,.16);[box(x,y,1.2,.14,.14,2.2,W) for x in (-1.0,1.0) for y in (-.62,.62)]
 box(0,-.40,.62,1.8,.42,.94,GR[0]);[box(-.78+i*.26,-.62,.62,.24,.05,.90,GR[i%4]) for i in range(7)];box(0,-.42,1.12,2.0,.62,.08,DECK[1]);solid([(-.42,-.60,1.18),(.18,-.60,1.18),(.18,-.22,1.18),(-.42,-.22,1.18)],[(-.42,-.60,1.22),(.18,-.60,1.22),(.18,-.22,1.32),(-.42,-.22,1.32)],'f4f0e2');box(-.12,-.41,1.28,.02,.38,.04,'8a5a40')
 turned(FLAT(.62,-.42,1.16),[(0,0),(.20,0),(.22,.07),(.19,.07),(0,.03)],BRASS,16);[ball(.56+.06*i,-.40-.04*(i%2),1.22,.035,'e8c050') for i in range(4)]
 axis(0,0,1);v=roof_on(Hull,1.7+.5,2.3+.5,.80,2.28,.80,.28,(W,WH[1],WH[2],DECK[2],BRASS))
 for e in (0,2):axis(0,0,1);q=shift(0,-1.12 if e==0 else 1.12,e);infill(1.4,2.28,under(v,0,.12),GR[1]);axis(*q)
 axis()
 for x,c in ((-.95,CB[0]),(.95,CB[2])):[buoy(x,-.82,2.02-i*.42,c,.72) for i in range(2)];bar([(x,-.82,2.25),(x,-.82,1.35)],.025,.025,ROPEC)
 lantern(0,-.80,2.05,BRASS);finish()
def boat_rack():
 """Nirasa · a rack of painted lake boats, three high, oars tied at the end"""
 axis();place('rack',0,0,1.5,3.6)
 for y in (-1.05,1.05):
  for k in (-1,1):box(k*.62,y,1.15,.14,.14,2.3,DECK[2]);bar([(k*.62,y-.35,.0),(k*.62,y,.75)],.09,.09,DECK[1],(1,0,0))
  for z in (.32,1.02,1.72):box(0,y,z,1.5,.14,.12,W)
 for z,c in ((.36,'b4dccf'),(1.06,'e8c070'),(1.76,'d08a72')):boatcup(0,0,z,3.5,c)
 for i in range(3):bar([(.80+.06*i,-1.6+.1*i,.05),(.72,-1.0+.1*i,2.5)],.06,.06,DECK[1],(1,0,0));box(.81+.06*i,-1.58+.1*i,.32,.06,.18,.60,CB[i])
 finish()
def buoy_tree():
 """Nirasa · a post hung with every float the lake gives back"""
 axis();place('tree',0,0,.7);box(0,0,.12,1.2,1.2,.24,SA[2]);box(0,0,.30,.8,.8,.16,SA[0]);turned(FLAT(0,0,.3),[(.13,0),(.11,3.0),(0,3.05)],W,12);ball(0,0,3.42,.13,BRASS)
 for j,(z,n,r) in enumerate(((2.9,5,.62),(2.25,6,.72),(1.6,6,.80))):
  turned(FLAT(0,0,z+.05),[(.13,0),(.18,.03),(.13,.08)],BRASS,14)
  for i in range(n):a=i*tau/n+j*.5;bar([(0,0,z+.12),(r*cos(a),r*sin(a),z+.02)],.05,.05,IR);bar([(r*cos(a),r*sin(a),z+.02),(r*cos(a),r*sin(a),z-.12)],.02,.02,ROPEC);buoy(r*cos(a),r*sin(a),z-.34,CB[(i+j)%4],.85)
 finish()
def chain_heap():
 """Nirasa · spare links of the harbour chain, brass polished to a mirror, coiled round a white bollard"""
 axis();place('heap',0,0,1.05);disk(0,0,0,.14,1.35,SA,None,.5,SA[1]);turned(FLAT(0,0,.14),[(.30,0),(.24,.12),(.22,.72),(.34,.82),(.34,.98),(.20,1.06),(0,1.08)],W,18);turned(FLAT(0,0,.74),[(.23,0),(.27,.03),(.23,.08)],BRASS,18)
 for j,(r,n) in enumerate(((1.02,13),(.80,11),(.56,8))):
  for i in range(n):a,b=(i-.08)*tau/n+j*.2,(i+1.08)*tau/n+j*.2;z=.28+j*.17;link((r*cos(a),r*sin(a),z),(r*cos(b),r*sin(b),z),.15,.055,BRASS,i%2)
 for i in range(5):link((1.02+i*.26,-.55-.05*i,.22),(1.36+i*.26,-.60-.05*i,.22),.15,.055,BRASS,i%2)
 finish()
def net_bench():
 """Nirasa · netmaker's bench: a net stretched over a frame, shuttles and floats, a stool"""
 axis();place('bench',0,0,2.7,1.2)
 for k in (-1,1):bar([(k*1.2,.45,0),(k*1.2,.30,2.1)],.12,.12,DECK[2],(1,0,0));bar([(k*1.2,-.35,0),(k*1.2,.32,1.6)],.08,.08,DECK[1],(1,0,0))
 bar([(-1.35,.30,2.08),(1.35,.30,2.08)],.11,.11,DECK[1]);n,m=11,7;Q=lambda i,j:(-1.12+2.24*i/n,.24-.075*j-.06*sin(pi*i/n),2.02-.24*j-.10*sin(pi*i/n)*j/m)
 for i in range(n+1):bar([Q(i,j) for j in range(m+1)],.025,.025,'8a7a58',(1,0,0))
 for j in range(1,m+1):bar([Q(i,j) for i in range(n+1)],.025,.025,'8a7a58')
 for i in range(0,n+1,2):x,y,z=Q(i,m);ball(x,y,z-.06,.075,CB[(i//2)%4])
 box(.1,-.62,.44,.95,.34,.08,DECK[1]);[box(.1+k*.36,-.62,.20,.08,.28,.40,DECK[2]) for k in (-1,1)];turned(FLAT(-.85,-.55,0),[(0,0),(.26,.0),(.34,.36),(.30,.36),(0,.28)],'b98a4c',14);[ball(-.85+.15*cos(i*1.5),-.55+.15*sin(i*1.5),.38,.11,CB[i%4]) for i in range(5)];finish()
def lake_lamp():
 """Nirasa · quay lamp: a white post on a sandstone foot, a brass and glass lantern under a green copper cap"""
 axis();place('lamp',0,0,.28);box(0,0,.14,.70,.70,.28,SA[0]);turned(FLAT(0,0,.28),[(.20,0),(.12,.16),(.10,2.2),(.20,2.32),(.20,2.40),(0,2.40)],W,14);[turned(FLAT(0,0,z),[(.12,0),(.16,.03),(.12,.09)],BRASS,14) for z in (.75,1.9)]
 turned(FLAT(0,0,2.68),[(.20,0),(.26,.10),(.26,.42),(0,.42)],LIT,12);[bar([(.27*cos(i*tau/6),.27*sin(i*tau/6),2.72),(.27*cos(i*tau/6),.27*sin(i*tau/6),3.12)],.035,.035,BRASS) for i in range(6)];turned(FLAT(0,0,3.10),[(.42,-.02),(.40,.04),(.28,.22),(.08,.34),(0,.35)],lambda i,j:pick(['628f8a','6c9b94','5a8581']),16);ball(0,0,3.52,.07,BRASS);lamps.append(pt(0,0,2.9));fx('glow',0,0,2.9,r=.6)
 bar([(0,0,2.0),(.46,0,2.12)],.05,.05,IR,(0,1,0));buoy(.44,0,1.78,CB[0],.70);finish()
