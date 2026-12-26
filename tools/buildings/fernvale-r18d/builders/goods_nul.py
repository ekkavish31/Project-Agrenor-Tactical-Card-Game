"""Nulasa's own street goods (26 Dec 2026): what fills the squares and yards of the grey-walled winter capital. Front = −y. Loaded through town_nul."""
from town_kit import *
from goods_kit import *
from realm_nul import *
BRONZE='b5813c';FUR=['c9a27a','8a7a6a','d8d0c2','6b5a4c'];CRIM=['7a2431','c9b27a'];ICE=lime('cfe0e8','e4eef2')
def granite_ring(r0,r1,z0,z1,c=G2):disk(0,0,z0,z1,r1,c,None,.5,c[0])
def capped(w,d,H,over=.45,ridge=0):
 """a small steep roof with its snow on four posts, for stalls and stands"""
 axis(0,0,ridge);v=roof_on(Kick,w+2*over,d+2*over,w/2,H,1.35,.32,(DK,LOG[1],LOG[3],DK,IRON))
 for k in (-1,1):snow(v,k,.66,1.03,.09,S,.03)
 for e in (0,2):
  axis(0,0,ridge);q=shift(0,-d/2 if e==0 else d/2,e);infill(w,H,lambda x:v.height(1,min(1,abs(x)/v.r),v.D-.3)-.12,LOG[0]);axis(*q)
 axis(0,0,ridge);ridgebeam(v,.7);axis();return v
def fire_bowl():
 """Nulasa · a great iron fire bowl on two rings of dressed granite, where people stop to warm their hands"""
 axis();place('bowl',0,0,1.3);granite_ring(0,1.45,0,.22,G2);granite_ring(0,1.02,.22,.44,G)
 for i in range(4):a=i*pi/2+pi/4;bar([(.62*cos(a),.62*sin(a),.44),(.46*cos(a),.46*sin(a),1.0),(.74*cos(a),.74*sin(a),1.42)],.10,.10,IRON);ball(.76*cos(a),.76*sin(a),1.48,.09,BRONZE)
 turned(FLAT(0,0,.86),[(0,0),(.40,.02),(.74,.24),(.90,.54),(.82,.54),(.60,.36),(0,.30)],IRON,22);turned(FLAT(0,0,1.26),[(.93,0),(.97,.05),(.93,.10)],BRONZE,22)
 for i in range(5):a=i*1.256;bar([(.55*cos(a),.55*sin(a),1.28),(-.10*cos(a),-.10*sin(a),1.62)],.15,.15,pick(LOG),(0,0,1))
 for i in range(16):a=i*2.4;ball(.40*sqrt(i/16)*cos(a),.40*sqrt(i/16)*sin(a),1.32+.05*(i%3),.11,LIT if i%3==0 else ['5a2f26','b5482a','3a2a26'][i%3])
 fx('fire',0,0,1.5,r=.6);lamps.append(pt(0,0,1.6));axis();drift(1.35,-.95,0,.5,.32,.18,S);finish()
def broth_stall():
 """Nulasa · hot broth stall: a snow-laden little roof on log posts, a steaming kettle, bowls on the counter, a crimson cloth"""
 axis();place('stall',0,.1,2.9,2.2);[box(x,y,1.25,.20,.20,2.5,LOG[1]) for x in (-1.25,1.25) for y in (-.85,.85)];box(0,0,.05,2.9,2.1,.10,G2[1])
 for y in (-.85,.85):box(0,y,2.44,2.9,.20,.20,LOG[2])
 capped(1.9,2.7,2.5,.45,1);axis();counter(-1.15,1.15,-.62,LOG,CUT,1.0,.56,False,CRIM)
 turned(FLAT(-.55,.35,.62),[(0,0),(.34,.04),(.46,.30),(.40,.58),(.46,.62),(.36,.60),(0,.52)],IRON,18);turned(FLAT(-.55,.35,1.12),[(.37,0),(0,.02)],'b06a34',16);fx('smoke',-.55,.35,1.4,r=.25)
 for i in range(3):a=i*tau/3;bar([(-.55+.50*cos(a),.35+.50*sin(a),.08),(-.55+.30*cos(a),.35+.30*sin(a),.78)],.06,.06,IRON)
 for i in range(6):a=i*1.05;ball(-.55+.20*cos(a),.35+.20*sin(a),.24,.13,LIT if i%2 else '4a3630')
 for i in range(4):turned(FLAT(-.75+i*.44,-.66,1.06),[(0,0),(.08,0),(.14,.10),(.12,.10),(0,.06)],pick(['b48a5c','a87a4a']),12)
 for i in range(3):jar(.55+i*.28,.55,.10,.15,.55,pick(['7a4a34','8a5a40','6b4038']))
 lantern(1.25,-1.0,2.0);cloth(0,2.28,2.1,.42,'7a2431','c9b27a',-.98);finish()
def fur_stand():
 """Nulasa · furrier's stand: pelts laced in log frames either side of a table of rolled furs and caps"""
 axis();place('stand',0,0,3.4,1.3);legs([(x,y) for x in (-.62,.62) for y in (-.35,.35)],.80,.13,LOG);box(0,0,.84,1.6,1.0,.10,CUT)
 for i,c in enumerate(FUR):roll(-.52+i*.35,.05,1.05,.15,.82,c,LOG[0])
 for k in (-1,1):
  s=shift(k*1.42,.05)
  for q in (-1,1):bar([(q*.50,-.05,0),(q*.46,.12,2.15)],.12,.12,LOG[1],(1,0,0))
  for z in (.45,1.95):bar([(-.60,.02+.05*(z>1),z),(.60,.02+.05*(z>1),z)],.10,.10,LOG[3])
  P=[(-.38,.42),(-.12,.36),(0,.50),(.12,.36),(.38,.42),(.27,.12),(.33,-.40),(.10,-.32),(0,-.48),(-.10,-.32),(-.33,-.40),(-.27,.12)]
  solid(*[[(u*1.02,.03+d+.08*(v+.5),1.20+v*1.32) for u,v in P[::-1]] for d in (.03,-.03)],FUR[(k+1)//2*2]);[bar([(u*1.02,.03,1.20+v*1.32),(u*1.35,.03,1.20+v*1.55)],.025,.025,'cdb585') for u,v in ((-.38,.42),(.38,.42),(.33,-.40),(-.33,-.40))];axis(*s)
 for x in (-.35,.30):turned(FLAT(x,-.38,.90),[(.17,0),(.19,.07),(.16,.10),(.12,.22),(0,.26)],pick(FUR),14)
 drift(1.9,-.55,0,.4,.25,.14,S);finish()
def loaded_sledge():
 """Nulasa · a freight sledge packed for the road: sacks and casks under a rope, a crimson pennant"""
 axis();place('sledge',0,0,1.35,2.9)
 for k in (-1,1):bar([(k*.52,-1.65,.62),(k*.52,-1.42,.22),(k*.52,-1.0,.08),(k*.52,1.35,.08)],.10,.13,LOG[3],(1,0,0));[bar([(k*.52,y,.10),(k*.48,y,.46)],.09,.09,DK) for y in (-.85,.1,1.05)]
 for i in range(8):box(0,-1.15+i*.33,.50,1.22,.29,.07,pick(LOG))
 bar([(-.52,-1.62,.60),(.52,-1.62,.60)],.09,.09,LOG[1])
 for x,y in ((-.30,-.65),(.30,-.60)):turned(FLAT(x,y,.54),[(0,0),(.26,.0),(.31,.36),(.26,.72),(.22,.70),(0,.70)],lambda i,j:LOG[i%4],14);turned(FLAT(x,y,.70),[(.29,0),(.32,.03),(.31,.09)],IRON,14);turned(FLAT(x,y,1.06),[(.31,0),(.31,.06),(.27,.08)],IRON,14)
 for i,(x,y,z) in enumerate(((-.30,.10,.54),(.28,.12,.54),(-.28,.75,.54),(.30,.80,.54),(0,.42,.92))):openbag(x,y,z,1.0,pick(['c9b27a','b8a070','d8c39a']))
 for y in (-.25,.95):bar([(-.62,y,.56),(-.42,y,1.06),(0,y,1.38),(.42,y,1.06),(.62,y,.56)],.045,.045,'cdb585',(0,1,0))
 bar([(.55,1.25,.5),(.55,1.25,2.0)],.07,.07,DK);solid([(.55,1.27,1.95),(.55,1.27,1.45),(-.15,1.27,1.72)],[(.55,1.23,1.95),(.55,1.23,1.45),(-.15,1.23,1.72)],'7a2431');drift(0,.42,1.42,.26,.24,.06,S);finish()
def granite_lamp():
 """Nulasa · street lamp of the capital: a squared granite post, an iron cage under a steep slate cap, snow on it"""
 axis();place('lamp',0,0,.36);box(0,0,.16,.86,.86,.32,G2[0]);box(0,0,.95,.44,.44,1.35,G[0]);[box(0,0,.52+j*.42,.50,.50,.38,pick(G)) for j in range(3)];box(0,0,1.72,.66,.66,.16,G2[1])
 box(0,0,2.10,.36,.36,.58,LIT);[box(i*.23,j*.23,2.10,.07,.07,.64,IRON) for i in (-1,1) for j in (-1,1)];lamps.append(pt(0,0,2.1));fx('glow',0,0,2.1,r=.6)
 sq=lambda e,z:[(-e,-e,z),(e,-e,z),(e,e,z),(-e,e,z)];box(0,0,2.43,.66,.66,.08,DK);solid(sq(.42,2.47),sq(.05,3.10),'4c5560');solid(sq(.33,2.66),sq(.16,2.96),S);ball(0,0,3.16,.08,BRONZE);side((-.22,.22,-.22,.22),'S');cloth(0,1.52,.34,.72,'7a2431','c9b27a',-.10,True);finish()
def hand_bell():
 """Nulasa · a quarter's bell: bronze under its own small snow roof, a rope to the hand, granite step"""
 axis();place('bell',0,0,1.5,1.1);box(0,0,.12,2.0,1.4,.24,G2[0]);box(0,0,.34,1.6,1.0,.20,G[1])
 for k in (-1,1):box(k*.68,0,1.55,.20,.20,2.3,LOG[0]);[bar([(k*.68,q*.42,.44),(k*.68,q*.08,1.35)],.12,.12,LOG[1],(1,0,0)) for q in (-1,1)];bar([(k*.66,0,2.05),(k*.30,0,2.52)],.12,.12,LOG[2],(0,1,0))
 box(0,0,2.62,1.75,.22,.22,LOG[2]);turned(FLAT(0,0,1.62),[(.44,0),(.41,.10),(.30,.32),(.26,.58),(.15,.76),(0,.80)],BRONZE,20);turned(FLAT(0,0,1.70),[(.43,0),(.45,.03),(.42,.07)],'d9a83c',20);bar([(0,0,2.40),(0,0,2.56)],.07,.07,IRON);ball(0,0,1.58,.11,IRON);bar([(0,0,1.55),(.02,-.08,1.0),(.0,-.05,.72)],.04,.04,'cdb585');ball(0,-.05,.70,.07,'7a2431')
 capped(1.1,1.9,2.74,.32,1);axis();drift(-.85,.55,0,.4,.3,.16,S);finish()
