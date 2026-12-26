"""Haven's town pieces: the harbour signal tower, the sea steps of the merchants' council, the shipwright's forge."""
from town_kit import *
from realm_pal import *
def signal():
 """Haven · the signal tower: lime-wash between dark quoins, a lamp room under slates, the yard with the harbour's flags"""
 axis();paving(-4.2,4.2,-4.2,4.2,.14,ST+CP,.8,.16);deck(0,0,8.4,8.4,.14);b=(-2.2,2.2,-2.2,2.2);F=(.62,3.15,5.5,7.85);H=10.1
 lime_house(b,F,H,{f:[(0,1),(0,3)] if f=='S' else [(-.8,0),(.8,1),(-.8,2),(.8,3)] for f in 'SENW'},{'S':[(-.7,.7)]});place('wall',0,0,4.7,4.7);side(b,'S');housedoor(0,1.05);side(b,'S');anchor(0,F[2]+1.4,.75)
 axis();box(0,0,H+.10,5.7,5.7,.24,CP[0])
 for f in 'SENW':
  L=side((-2.7,2.7,-2.7,2.7),f)
  for x in np.linspace(-L/2,L/2,10)[:-1]:box(x,0,H+.70,.07,.07,1.0,IRON)
  for z in (.62,1.18):box(0,0,H+z,L+.05,.07,.07,IRON)
  side(b,f)
  for x in (-1.7,-.55,.55,1.7):box(x,-.28,H-.18,.26,.56,.30,CP[1])
 axis();turned(FLAT(0,0,H+.2),[(1.55,0),(1.55,.7),(1.62,.72),(1.62,.86),(1.42,.88)],WT,8);turned(FLAT(0,0,H+1.0),[(1.30,0),(1.30,1.7)],LIT,8)
 for i in range(8):a=(i)*tau/8;bar([(1.38*cos(a),1.38*sin(a),H+1.0),(1.38*cos(a),1.38*sin(a),H+2.75)],.13,.13,WT);lamps.append(pt(1.2*cos(a),1.2*sin(a),H+1.9))
 turned(FLAT(0,0,H+2.7),[(1.62,0),(1.66,.12),(1.5,.14)],WT,8);R=[1.86,1.42,.98,.54,.12];n=5
 for j in range(4):
  for i in range(16):
   a,c=i*tau/16+.01,(i+1)*tau/16-.01;P=lambda r,t,z:(r*cos(t),r*sin(t),z);z0,z1=H+2.82+j*.46,H+2.82+(j+1)*.46+.05;solid([P(R[j],a,z0-.07),P(R[j],c,z0-.07),P(R[j+1],c,z1-.07),P(R[j+1],a,z1-.07)],[P(R[j]+.03,a,z0+.05),P(R[j]+.03,c,z0+.05),P(R[j+1],c,z1),P(R[j+1],a,z1)],pick(SL_))
 ball(0,0,H+4.78,.16,BRASS);bar([(0,0,H+4.8),(0,0,H+5.6)],.06,.06,IRON);fx('glow',0,0,H+1.9,r=1.2)
 # the signal mast stands on the seaward corner
 bar([(3.3,3.3,0),(3.3,3.3,12.4)],.24,.24,SH[1]);place('mast',3.3,3.3,.3);bar([(1.5,3.3,10.4),(5.1,3.3,10.4)],.15,.15,SH[0]);ball(3.3,3.3,12.5,.15,BRASS)
 for x,c,t in ((1.7,'5c7c99','efece2'),(3.6,'c9a243','5c7c99')):flag(x,3.3,10.2,1.3,.85,c,t);flag(x,3.3,9.1,1.3,.85,t,c)
 for k in (-1,1):bar([(3.3+k*1.7,3.3,10.4),(3.3,3.3,12.2)],.035,.035,ROPE);bar([(3.3+k*.9,3.3,.2),(3.3+k*.1,3.3,10.3)],.035,.035,ROPE)
 crates(-3.4,-3.2);place('goods',-3.2,-3.2,1.2,.8);cask(3.2,-3.3);place('cask',3.2,-3.3,.45);finish()
SL_='586b80 62768a 4f6175 6c8196 5d7084'.split()
def seasteps():
 """Haven · broad steps from the council square down into the sea, lamps and mooring posts at both ends"""
 axis();L=24;n=6
 for i in range(n):
  z=.12-i*.17;y=1.9-i*.62;x=-L/2
  while x<L/2-.05:w=min(rr(1.1,1.9),L/2-x);w=L/2-x if L/2-x-w<.5 else w;box(x+w/2,y-.31,z-.45,w-.02,.70,.90,pick(ST+CP[1:]));x+=w
 paving(-L/2,L/2,1.8,2.6,.12,ST,.8,.3);deck(0,1.9,L,1.6,.12)
 for k in (-1,1):
  X=k*(L/2+.38)
  for i in range(8):y=-1.9+i*.60;box(X,y,-.42,.74,.58,1.8,pick(ST))
  box(X,.2,.54,.92,5.0,.16,CP[0]);place('cheek',X,.2,.9,5.0)
  for y in (-1.8,2.2):box(X,y,.95,.62,.62,.70,pick(ST));box(X,y,1.34,.78,.78,.12,CP[1]);turned(FLAT(X,y,1.40),[(.10,0),(.07,.12),(.07,.85),(.20,.92),(.22,.98)],IRON,10);turned(FLAT(X,y,2.36),[(.17,0),(.21,.22),(.17,.44)],LIT,8);turned(FLAT(X,y,2.80),[(.27,0),(.12,.18),(0,.34)],IRON,8);lamps.append(pt(X,y,2.6));fx('glow',X,y,2.6,r=.6)
 for x in (-7,0,7):turned(FLAT(x,2.25,.10),[(.24,0),(.19,.10),(.17,.46),(.26,.56),(.25,.66),(0,.74)],IRON,16);place('post',x,2.25,.24)
 finish()
def forge_haven():
 """Haven · the shipwright's smith: a lime-washed house with a stepped gable, the hearth under slates beside it, anchors and chain for the yard"""
 b=(-2.9,1.7,-3.0,3.0);F=(.62,3.15);H=5.4
 lime_house(b,F,H,{'S':[(1.35,0),(-1.35,1),(1.35,1)],'N':[-1.1,1.1],'W':[-1.7,0,1.7],'E':[(-1.6,1),(1.6,1)]},{'S':[(-1.5,-.4)]});place('wall',-.6,0,4.9,6.3)
 side(b,'S');housedoor(-.95);trigger('main',-.95,-.62);loading(0,F[1]+.18);p=slate_roof(b,H)
 top=p.height(1,0,0);stacks(p,-.9,1.7);stepgable(b,'S',H,top,5,False);side(b,'S');hoist(H+1.4,H-1.2);stepgable(b,'N',H,top)
 h=3.0;axis();paving(1.75,6.7,-2.9,2.6,.12,ST+CP[1:],.7)
 for x in (4.2,6.4):box(x,-2.5,h/2,.26,.26,h,SH[0]);place('post',x,-2.5,.2)
 box(4.15,-2.5,h-.1,4.9,.28,.28,SH[1]);side((1.7,6.6,-2.6,2.5),'N');body((1.7,6.6,2.2,2.5),0,3.9,W);side((1.7,6.6,-2.6,2.2),'N');axis();place('wall',4.15,2.35,5.0,.45)
 side((1.7,6.6,-2.6,2.5),'N');courses(4.9,0,.62,.31,.62,ST,[],.24,-.05);quoins(4.9,.7,3.9,ST,.40,.40,.24,.13)
 axis(4.15,2.55,0);shed(-2.55,2.65,4.05,5.6,2.95,SL_,CP[1],.40,0,SH[2])
 axis();smithy(5.2,1.55,ST,5.1);place('hearth',5.2,1.55,2.1,1.4);anvil(3.7,-.4);place('anvil',3.7,-.4,.42);tub(6.0,-.5);place('tub',6.0,-.5,.42)
 axis(2.7,2.2,0);tools(1.7,1.95);side(b,'E');s=shift(-1.6,0);anchor(0,1.55,.72,IRON,-.20);axis(*s);axis()
 for i in range(9):a=i*tau/9;link((3.0+.42*cos(a),-3.5+.42*sin(a),.10),(3.0+.42*cos(a+.7),-3.5+.42*sin(a+.7),.10),.10,.045,IRON,i%2)
 side(b,'S');lantern(-.05,-.34,2.35);finish()
from goods_pal import *   # the street goods of the squares and yards
