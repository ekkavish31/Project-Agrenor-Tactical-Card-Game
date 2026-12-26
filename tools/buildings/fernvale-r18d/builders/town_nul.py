"""Nulasa's town pieces: the dawn bell tower, the winter granary, the barracks, a wing of the stone palace, the armourer's forge."""
from town_kit import *
from realm_nul import *
import realm_nul as M
def ground(b,z0,z1,wins,gaps={},foot=True,row=.39,sides='SENW'):
 """granite storey at any height with deep windows"""
 body(b,z0,z1,G[0]);zc=(z0+z1)/2+.12
 for f in sides:
  L=side(b,f);xs=wins.get(f,[]);gp=gaps.get(f,[]);holes=[(x-.5,x+.5,zc-.65,zc+.75) for x in xs]+[(p,q,z0,t) for p,q,t in gp];a=z0
  if foot:courses(L,z0,z0+.42,.42,.95,G2,[(p,q,z0,z0+.42) for p,q,_ in gp],.30,-.08);a+=.42
  courses(L,a,z1,row,.74*row/.39,G,holes,.18,-.04);quoins(L,a,z1,G2);box(0,-.10,z1+.07,L+.42,.40,.17,G2[1])
  for x in xs:deep(x,zc)
def belltower():
 """Nulasa · the dawn bell: a granite tower in two steps, an open log belfry with the great bronze bell under a steep slate roof"""
 axis();paving(-4.2,4.2,-4.2,4.2,.17,G2,.8,.17);deck(0,0,8.4,8.4,.17)
 b=(-2.55,2.55,-2.55,2.55);u=(-2.15,2.15,-2.15,2.15);H1,H2,H=4.1,8.0,11.4
 ground(b,.17,H1,{'E':[0],'N':[0],'W':[0]},{'S':[(-.68,.68,2.75)]});place('wall',0,0,5.6,5.6)
 side(b,'S');lift(.17,crimson_door,0,1.3,2.2);lift(.17,lintel,0,1.0,2.55);box(0,-.45,.25,2.0,.7,.17,G2[1])
 ground(u,H1+.15,H2,{f:[0] for f in 'SENW'},{},False)
 for f in 'SN':banner(f,u,1.45,H2-.35,.6,2.0);banner(f,u,-1.45,H2-.35,.6,2.0)
 axis();box(0,0,H2+.12,5.0,5.0,.24,LOG[0])
 for f in 'SENW':
  L=side((-2.2,2.2,-2.2,2.2),f)
  for x in np.linspace(-L/2,L/2,6)[:-1]:box(x,0,H2+.60,.13,.13,.95,LOG[1])
  box(0,0,H2+1.02,L+.3,.17,.17,LOG[2]);box(0,0,H-.12,L+.7,.30,.32,LOG[0])
  for k in (-1,1):bar([(k*(L/2-.1),0,H-1.2),(k*(L/2-.95),0,H-.25)],.17,.17,LOG[1])
 axis()
 for i in (-1,1):
  for j in (-1,1):box(i*2.2,j*2.2,(H2+H)/2,.36,.36,H-H2,LOG[2])
 turned(FLAT(0,0,H2+.72),[(1.12,0),(1.10,.08),(.98,.22),(.80,.55),(.70,1.05),(.62,1.38),(.42,1.60),(.16,1.68),(0,1.68)],lambda i,j:'b5813c' if j not in (1,4) else 'd9a83c',28);ball(0,0,H2+.74,.20,IRON);bar([(0,0,H2+.8),(0,0,H2+1.6)],.07,.07,IRON)
 box(0,0,H-.40,4.6,.34,.34,LOG[3])
 for k in (-1,1):bar([(k*.16,0,H2+2.35),(k*.16,0,H-.4)],.09,.09,IRON)
 rope((.25,-.1,H2+.7),(.6,-.6,H2+.3),.1);steep(u,H,0,1.60,(.95,.85),False)
 for i in (-1,1):
  for j in (-1,1):brazier(i*3.55,j*3.55);place('brazier',i*3.55,j*3.55,.36);fx('fire',i*3.55,j*3.55,1.2,r=.25)
 drift(-2.9,2.9,.17,.7,.6,.4,S);drift(2.8,-2.95,.17,.5,.35,.28,S);finish()
def granary():
 """Nulasa · the winter store: grain and salt meat behind granite, logs above, a loft door with its hoist, sledges loaded at the front"""
 b=(-5.2,5.2,-3.1,3.1);u=(-5.3,5.3,-3.2,3.2);H1,H=2.85,5.0;z=H1+1.12
 granite(b,H1,{'S':[-3.9,3.9],'E':[-1.5,1.5],'N':[-3.4,0,3.4],'W':[-1.5,1.5]},{'S':[(-1.15,1.15,2.6)]});place('wall',0,0,10.7,6.5)
 logs(u,H1,H,{'S':[(-3.9,z),(-2.1,z),(2.1,z),(3.9,z)],'E':[(0,z)],'N':[(-3.4,z),(0,z),(3.4,z)],'W':[(0,z)]})
 p=steep(u,H,1);middle(u,1);dormer(p,1,0,.50,1.7,1.35);middle(u,1);dormer(p,-1,0,.50,1.5,1.2)
 side(b,'S');crimson_door(0,2.1,2.35);lintel(0,1.5,2.62);box(0,-.6,.06,3.4,1.1,.13,G2[1]);lantern(1.6,-.42,2.1);banner('S',u,-3.0,H-.15,.7,1.6);banner('S',u,3.0,H-.15,.7,1.6)
 axis()
 for x,y in ((2.1,-3.65),(2.65,-3.7),(3.2,-3.62),(2.4,-4.15),(2.95,-4.2)):bag(x,y,0,1.)
 bag(2.7,-3.8,.5,.9);place('goods',2.65,-3.9,1.5,1.0);cask(-2.2,-3.7);cask(-3.05,-3.65);place('goods',-2.6,-3.7,1.7,.9)
 stack(-3.6,1.0,H+1.4,p.height(1,0,0)+.4);drift(-4.9,-3.45,0,.8,.34,.36,S);drift(5.1,-3.5,0,.6,.36,.30,S);side(b,'N');box(0,-.45,.05,4.6,.9,.10,G2[1]);woodpile(-2.1,15,5,-.8);place('wood',0,-.5,4.6,.9);finish()
def barracks():
 """Nulasa · the garrison house: one long granite hall under a low snow roof with three log dormers, a porch in the middle, spears and shields on the wall"""
 b=(-5.3,5.3,-2.9,2.9);H=2.95
 granite(b,H,{'S':[-4.3,-2.6,2.6,4.3],'E':[-1.3,1.3],'N':[-3.6,-1.2,1.2,3.6],'W':[-1.3,1.3]},cap=False);place('wall',0,0,10.9,6.1);place('porch',0,-3.7,2.2,1.6)
 for f in 'SENW':L=side(b,f);box(0,-.05,H-.26,L+.3,.26,.24,LOG[1])
 p=steep(b,H,1,1.55,(1.0,.8))
 for y in (-3.3,3.3):middle(b,1);dormer(p,1,y,.55,1.2,1.05);middle(b,1);dormer(p,-1,y,.55,1.2,1.05)
 wind(b,'S',0,2.2,1.55)
 for x in (-3.0,3.0):banner('S',b,x*1.15,H-.2,.6,1.5)
 side(b,'S')
 for x,c in ((-1.75,'7a2430'),(1.75,'862a36')):disc(x,1.75,.42,c,-.16,.08);ring(x,1.75,.40,.07,IRON,-.18,20,.10);ball(x,-.22,1.75,.12,BRASS)
 for i in range(6):bar([(-3.9+i*.26,-.85,0),(-3.85+i*.26,-.16,2.35)],.05,.05,LOG[1]);x=-3.85+i*.26;solid([(x-.06,-.18,2.33),(x+.06,-.18,2.33),(x+.06,-.13,2.33),(x-.06,-.13,2.33)],[(x-.01,-.14,2.75),(x+.01,-.14,2.75),(x+.01,-.13,2.75),(x-.01,-.13,2.75)],'c9ccd2')
 box(-3.25,-.55,.85,1.8,.12,.12,LOG[2]);place('spears',-3.25,-.5,1.9,.8)
 stack(-3.3,1.0,H+1.4,p.height(1,0,0)+.35);stack(3.3,1.0,H+1.4,p.height(1,0,0)+.25,.86);drift(5.0,-3.3,0,.8,.34,.36,S);finish()
def palacewing():
 """Nulasa · a wing of the stone palace: two granite storeys between corner pavilions, steep slates, bronze lamps; the same from both ends, so it stands on either side"""
 b=(-7.4,7.4,-3.2,3.2);H1,H=3.3,6.3
 ground(b,0,H1,{'S':[-5.2,-3.2,3.2,5.2],'N':[-5.2,-2.6,0,2.6,5.2]},{'S':[(-1.0,1.0,2.75)]},True,.48,'SN');ground(b,H1+.15,H,{'S':[-5.2,-3.2,-1.1,1.1,3.2,5.2],'N':[-5.2,-2.6,0,2.6,5.2]},{},False,.48,'SN')
 p=steep(b,H,1,1.45,(.8,.2),False,'',True,False,.50)
 for y in (-4.2,0,4.2):middle(b,1);dormer(p,-1,y,.42,1.35,1.2)
 for k in (-1,1):
  q=(k*8.7-2.0,k*8.7+2.0,-4.3,4.3);w={'S':[0],'E':[-2.3,0,2.3],'N':[0],'W':[-2.3,0,2.3]};w['EW'[(k+1)//2]]=[];ground(q,0,H1,w,{},True,.48);ground(q,H1+.15,H+.7,w,{},False,.48);steep(q,H+.7,0,1.75,(.75,.65),tile=.50);place('wall',k*8.7,0,4.3,8.9)
  banner('S',q,0,H1+.05,.75,1.9);stack(k*4.6,.4,H+3.4,p.height(1,0,0)+.7)
 place('wall',0,0,14.8,6.7);side(b,'S');crimson_door(0,1.8,2.45);lintel(0,1.35,2.75);box(0,-.6,.07,3.2,1.2,.15,G2[1])
 for k in (-1,1):lantern(k*1.45,-.42,2.2);banner('S',b,k*2.2,H-.15,.6,1.9);side(b,'S')
 axis();drift(-6.0,-3.6,0,1.0,.4,.36,S);drift(5.2,-3.55,0,.8,.34,.3,S);finish()
def forge_nulasa():
 """Nulasa · the armourer: granite house with a log loft, the hearth in an open log hall beside it, arms on the wall"""
 b=(-3.6,1.2,-2.7,2.7);u=(-3.7,1.3,-2.8,2.8);H1,H=2.75,4.75;z=H1+1.05
 granite(b,H1,{'S':[1.2],'N':[-1.2,1.2],'W':[-1.4,1.4]},{'S':[(-1.35,-.15,2.6)]});logs(u,H1,H,{'S':[(-1.2,z),(1.2,z)],'N':[(0,z)],'W':[(-1.4,z),(1.4,z)]});place('wall',-1.2,0,5.1,5.7)
 side(b,'S');crimson_door(-.75,1.1,2.1);trigger('main',-.75,-.62);lintel(-.75,.95,2.42);box(-.75,-.42,.06,1.6,.7,.13,G2[1]);p=steep(u,H)
 stack(-2.4,1.2,H+1.4,p.height(1,0,0)+.3);banner('S',u,1.55,H-.1,.6,1.5)
 s=(1.3,7.2,-2.2,2.4);h=3.0;axis();paving(1.35,7.3,-2.6,2.4,.12,G2,.7)
 for x in (4.2,7.0):
  for y in (-2.1,2.2):box(x,y,h/2,.34,.34,h,pick(LOG));place('post',x,y,.24)
 for y in (-2.1,2.2):box(4.2,y,h-.06,6.3,.34,.34,LOG[0])
 for x in (1.6,4.2,7.0):box(x,0,h+.08,.28,5.0,.28,LOG[1])
 side((1.3,7.15,-2.2,2.35),'N');courses(5.8,0,1.5,.38,.7,G,[],.34,.05);logwall(5.8,1.5,h,LOG,CUT,(),.1);place('wall',0,.1,5.9,.5)
 q=steep((1.35,7.1,-2.2,2.3),h,1,1.15,(.7,.55),False,'E');axis();smithy(5.4,1.45,G,q.height(1,0,0)+.9);place('hearth',5.4,1.45,2.1,1.4)
 anvil(4.0,-.5);place('anvil',4.0,-.5,.42);tub(6.6,-.6);place('tub',6.6,-.6,.42);side((1.3,7.15,-2.2,2.05),'N');s=shift(1.7,0);tools(2.2,1.95);axis(*s)
 axis();side(b,'S');disc(.45,1.75,.40,'7a2430',-.16,.08);ring(.45,1.75,.38,.07,IRON,-.18,20,.10);axis();drift(-3.2,-3.0,0,.7,.34,.34,M.S);finish()
from goods_nul import *   # the street goods of the squares and yards
