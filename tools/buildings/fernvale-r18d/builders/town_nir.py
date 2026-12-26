"""Nirasa's town pieces: the toll towers and the two harbour chains between them, the boat smith's forge."""
from town_kit import *
from realm_nir import *
def tolltower():
 """Nirasa · toll tower: sea-stone foot in the water, painted clapboard, an iron balcony toward the ships, the light in its upturned hull roof, the windlass of the chain"""
 axis();b=(-2.4,2.4,-2.4,2.4);f0=(-3.5,3.5,-3.5,3.5);body(f0,-1.5,.95,SA[3]);place('foot',0,0,7.4,7.4)
 for f in 'SENW':L=side(f0,f);courses(L,-1.5,.95,.40,.80,SA,[],.34,-.06);box(0,.10,1.0,L+.30,.62,.16,SA[2])
 axis();paving(-3.2,3.2,-3.2,3.2,1.02,SA,.8,.12);Z=1.0;F=(Z,3.75,6.35);H=8.9
 painted(b,F,H,{'S':[(0,1,2.4),(0,2,2.4)],'E':[(0,0,1.8),(0,1,2.0),(0,2,2.4)],'W':[(0,0,1.8),(0,1,2.0),(0,2,2.4)],'N':[(0,1,1.8),(0,2,2.4)]},{'N':[(-.75,.75,Z,Z+2.5)],'S':[(-.75,.75,Z,Z+2.5)]},Z,False)
 side(b,'N');door(0,Z,1.05);side(b,'S');door(0,Z,1.05)
 for f in 'SEW':side(b,f);balcony(3.9,F[2]-.1,1.0,0,f=='S')
 p=hull(b,H);beacon(p,0,1.15)
 for k in (-1,1):   # windlass and fairlead on both sides: either tower can stand left or right
  axis(k*3.0,-1.1,1);
  for e in (-1,1):box(e*.62,0,1.55,.18,.9,1.1,DECK[1])
  turned(lambda u,v,h:(h-.55,u,1.65+v),[(.10,0),(.34,0),(.34,.12),(.25,.14),(.25,.96),(.34,.98),(.34,1.1),(0,1.1)],lambda i,j:BRASS if j in (1,5) else DECK[i%3],16)
  axis();ring_=[(k*3.62,-1.1+.30*cos(a),.35+.30*sin(a)) for a in np.linspace(0,tau,13)];bar(ring_,.13,.13,BRASS,(1,0,0))
 side(f0,'S');buoys(-2.6,.7,3);buoys(2.6,.7,3)
 for f in 'SENW':
  L=side(f0,f)
  for x in (-1.75,1.75):rail(2.7,1.05,.20,None,x,False)
 finish()
def chains(half,ends_,mid,step,r,t,cols,buoy_):
 f=lambda x:mid+(ends_-mid)*abs(x/half)**3.2;axis();bigchain(f,-half,half,step,r,t,cols)
 for x in np.linspace(-half*.72,half*.72,buoy_):   # floats carry the chain where it sags to the water
  turned(FLAT(x,0,WATER),[(0,-.45),(.42,-.32),(.60,0),(.46,.30),(.17,.46),(.12,.80),(0,.84)],lambda i,j:'c8553a' if j<2 else 'ece9dc' if j==2 else 'c8553a',18)
def chain_inner():
 """Nirasa · the inner harbour chain of black iron"""
 chains(27.4,.45,-.18,.78,.27,.13,['3f4648','4a5254','363d3f'],7);finish()
def chain_brass():
 """Nirasa · the outer harbour chain, brass kept polished"""
 chains(30,.45,-.12,.95,.35,.17,['d9a83c','cf9c34','e0b24a'],8)
 for k in (-1,1):
  axis(k*30.6,0)
  for i in range(5):box(0,0,-1.3+i*.45,1.5-.06*i,1.5-.06*i,.44,pick(SA))
  box(0,0,.98,1.5,1.5,.16,SA[2]);turned(FLAT(0,0,1.05),[(.30,0),(.24,.1),(.22,.55),(.34,.66),(.32,.78),(0,.88)],BRASS,16)
 finish()
def forge_nirasa():
 """Nirasa · the boat smith: painted boards under an upturned hull, the hearth on a stone floor beside it, buoys and chain on the wall"""
 b=(-3.2,1.4,-2.7,2.7);Z=.70;H=3.5;painted(b,(Z,),H,{'S':[(1.2,0,1.5)],'W':[(-1.2,0,1.5),(1.2,0,1.5)],'N':[(0,0,2.2)]},{'S':[(-1.65,-.35,Z,Z+2.5)]});place('wall',-.9,0,4.9,5.7)
 side(b,'S');door(-1.0,Z);sandsteps(-1.0,Z);trigger('main',-1.0,-1.5);p=hull(b,H);pipe(p,-1.1,1.3)
 h=3.0;axis();paving(1.45,6.7,-2.6,2.4,.12,SA,.7);q=(1.4,6.6,-2.3,2.3)
 for x in (4.1,6.4):
  for y in (-2.2,2.2):box(x,y,h/2,.24,.24,h,W);place('post',x,y,.2)
 for y in (-2.2,2.2):box(4.0,y,h-.05,5.3,.26,.26,W)
 side(q,'N');courses(5.0,0,.62,.31,.62,SA,[],.22,-.05);boards(5.0,.62,h,GR);place('wall',0,0,5.2,.35);v=hull((1.5,6.5,-2.2,2.2),h,1,.62,(.6,.5),True,'E',True,GR);axis();smithy(5.2,1.4,SA,v.height(1,0,0)+.8);place('hearth',5.2,1.4,2.1,1.4);anvil(3.8,-.5);place('anvil',3.8,-.5,.42);tub(6.0,-.6);place('tub',6.0,-.6,.42)
 side(q,'N');s=shift(1.6,0,2);axis(*s);axis(2.7,2.2,0);tools(1.8,1.95);side(b,'S');buoys(.15,2.9,4);side(b,'E');chain(-1.8,.6,2.6,-.2,.5);finish()
from goods_nir import *   # the street goods of the quays and yards
