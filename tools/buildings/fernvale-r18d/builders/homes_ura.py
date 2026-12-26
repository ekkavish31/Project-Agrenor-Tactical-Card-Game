"""Urathal's wider choice of homes, for Palasa and Vinehollow (24 Dec 2026 · user: the houses outside Talchor look bland).
The realm's locked parts stay (straw hat with a smooth brim and crossed horns, polished red clay, carved posts, a veranda, river-stone plinth, the lidded jar for a chimney);
each home has its own shape, clay and straw tone, shutter paint and the things of its owner's trade."""
from realm_ura import *
import realm_ura as N
CLAY={'red':'ea8560','rose':'e59a7e','deep':'cf6a4c','amber':'e8a066'}
STRAW={'gold':('ffc64a','f7ba3e','ffd25c','eeb036','fcc044'),'new':('fff0a8','fbe698','fff6bc','f3dc8a','feeca0'),'aged':('b08a4c','a47f43','bc9658','987438','ac8648'),'smoke':('9a8f7c','8d8270','a69b88','817664','958a77')}
def coat(clay_,straw_,leaf,horn):
 N.CL=lime(CLAY[clay_])[0];TH[:]=timber(*STRAW[straw_]);LV[:]=paint(*leaf);return lime(horn)[0]
def footprint(*bs):
 axis()
 for x0,x1,y0,y1 in bs:place('wall',(x0+x1)/2,(y0+y1)/2,x1-x0+.3,y1-y0+.3)
def under_hat(top,ps):
 """height of a veranda beam that stays under the thatch at every one of the points"""
 return min(top(x,y) for x,y in ps)-.44
def deck(b,Z,x0,x1,d,door=None,rails=(),posts=(),H=3.6,f='E'):
 """veranda on river stone along wall f, from x0 to x1, d deep; steps at door"""
 side(b,f);s=shift((x0+x1)/2,-d);rivers(x1-x0,0,Z-.08,RV);axis(*s)
 for x,a in ((x0,3),(x1,1)):s=shift(x,-d/2,a);rivers(d,0,Z-.08,RV);axis(*s)
 box((x0+x1)/2,-d/2,Z/2-.05,x1-x0-.05,d-.05,Z-.12,RV[2]);boardfloor(x0,x1,0,-d-.05,Z);place('floor',(x0+x1)/2,-d/2,x1-x0,d,Z)
 s=shift(0,-d+.14)
 for x in posts:cpost(x,0,Z,H)
 for a,c in rails:crossrail(a,c,Z)
 if posts:box((posts[0]+posts[-1])/2,0,H,posts[-1]-posts[0]+.4,.20,.20,T[0]);vine(posts[-1]-posts[0]+.3,H,-.13) if posts[0]==-posts[-1] else None
 axis(*s)
 if door is not None:
  riversteps(door,Z,-d)
  for i in range(3):place('step',door,-d-.19-i*.38,1.6,.4,Z-(i+1)*Z/3.5)
def basket(x,y,z,c,s=1):
 turned(FLAT(x,y,z),[(0,0),(.26*s,0),(.36*s,.34*s),(.32*s,.34*s),(.30*s,.28*s),(0,.28*s)],pick(['b98a4c','a87a40']),14)
 for i in range(7):a=i*2.4;ball(x+.15*s*cos(a)*(i>0),y+.15*s*sin(a)*(i>0),z+.33*s,.10*s,c)
def ura_corner():
 """Urathal · two hats at right angles round a sheltered veranda: the family's hall to the street, sleeping rooms behind; amber clay, sea-green shutters"""
 h=coat('amber','gold',('6f9a86','7aa692'),'2f6a5c');a=(-3.4,2.4,-4.0,-.6);c=(-3.4,-.2,-.6,4.0);Z,H=.70,3.6;footprint(a,c)
 clay(a,Z,H,{'S':[0],'E':[],'W':[0]},{'S':[-1.5,1.5],'E':[0],'W':[-.8,.8]});clay(c,Z,H,{'N':[0],'E':[.2],'W':[0]},{'N':[-.8,.8],'E':[1.25],'W':[-1.1,1.1]})
 side(c,'E');leafdoor(-1.0,Z);trigger('main',-1.0,-.62);lantern(.05,-.34,Z+2.0)
 axis(-.5,-2.3,1);straw(2.65,3.95,1.35,2.75,1.7,H,horn=h);axis(-1.4,1.7,0);top=straw(3.75,3.25,1.0,3.1,1.6,H+.1,horn=h);jarpot(-1.5,1.0,top(-1.5,1.0))
 deck(c,Z,-2.25,2.2,1.8,-1.0,[(.15,2.1)],(-2.1,.0,2.1),under_hat(top,[(2.86,0),(2.86,1.6)]))
 axis();jar(1.1,1.5,Z,.75,'b8664a');jar(.7,1.75,Z,.55,'a9553a');floodpost(2.75,-3.9);side(a,'E');drying(0,H-.7,.44,['e0b64c','2f6a5c'],-.45);finish()
def ura_perch():
 """Urathal · a river watcher's home: small and tall, two rooms one over the other on a man-high stone foot, a long stair to the porch, the flood drum above"""
 h=coat('deep','aged',('c9a34e','d6b05a'),'d89a3a');b=(-2.2,1.6,-2.1,2.1);Z,H1,H=1.45,3.95,6.2;footprint(b)
 clay(b,Z,H1,{'S':[0],'N':[0],'W':[0]},{'S':[-.95,.95],'E':[-1.2],'N':[-.95,.95],'W':[-1.05,1.05]},False);u=(-1.9,1.3,-1.8,1.8);clay(u,H1,H,{},{'S':[0],'E':[0],'N':[0],'W':[0]},True,False)
 side(b,'E');leafdoor(.45,Z,1.15);trigger('main',.45,-.62);deck(b,Z,-1.9,1.9,1.35,None,[(-1.75,-.45),(1.35,1.75)],(-1.8,1.8),H1-.1)
 side(b,'E')
 for i in range(5):
  z=Z-(i+1)*Z/5.6;[box(.45+(q-1)*.5,-1.54-i*.36,z/2,.485,.38,z,pick(RV)) for q in range(3)];place('step',.45,-1.54-i*.36,1.5,.38,z)
 axis(1.55,0,1);straw(2.45,1.75,.9,1.0,.9,H1-.25,horn=h)
 axis(-.3,0,0);top=straw(2.95,3.05,.55,3.1,1.65,H,horn=h);jarpot(-1.0,-.6,top(-1.0,-.6))
 axis();floodpost(2.0,-2.6,3.4)
 side(u,'S');s=shift(0,-.62);turned(lambda u_,v,q:(q-.4,u_,H1+1.1+v),[(0,0),(.34,0),(.40,.4),(.34,.8),(0,.8)],lambda i,j:'e8d6b0' if j in (0,3) else '8a3a30',16);[bar([(k*.35,.62,H1+1.75),(k*.35,0,H1+1.45)],.05,.05,T[1],(1,0,0)) for k in (-1,1)];axis(*s)
 axis();jar(2.4,1.3,Z,.6,'b8664a');finish()
def ura_vintner():
 """Urathal · a vintner's home: cellar doors half under the ground in a tall stone foot, a grape arbour carried out from the brim, green shutters"""
 h=coat('red','smoke',('6c8a44','78964f'),'5e7a3a');b=(-2.9,1.3,-4.0,3.0);Z,H=1.15,4.1;footprint(b)
 clay(b,Z,H,{'S':[0],'E':[.4],'N':[0],'W':[-1.1,1.1]},{'S':[-1.05,1.05],'E':[-2.9,-.9],'N':[-1.05,1.05],'W':[-2.3,0,2.3]})
 side(b,'E');leafdoor(1.6,Z);trigger('main',1.6,-.62);riversteps(1.6,Z+.1,-.12,1.6,4);[place('step',1.6,-.31-i*.38,1.6,.4,Z-(i+1)*Z/4.5) for i in range(4)];lantern(.62,-.34,Z+2.0)
 for x in (-2.7,):   # the cellar
  box(x,-.30,.55,2.0,.55,1.1,RV[0]);planks(x-.42,.06,.82,.92,LV,-.60,4);planks(x+.42,.06,.82,.92,LV,-.60,4);box(x,-.62,1.04,2.1,.20,.18,T[0]);[ring(x+k*.2,.55,.07,.03,'b5813c',-.68,12,.05) for k in (-1,1)]
 pergola(1.6,4.2,-3.9,-.4,2.75);axis()
 for x in (1.7,4.1):
  for y in (-3.8,-.5):place('prop',x,y,.3,.3)
 axis(-.8,-.5,0);top=straw(3.3,4.75,2.0,3.3,2.1,H,horn=h);jarpot(-1.1,1.3,top(-1.1,1.3))
 axis();cask(3.2,-2.9);cask(3.2,-2.0);basket(2.2,-.9,0,'6a2f48',1.1);basket(2.9,-1.0,0,'5e7a3a',.9);finish()
def ura_twin():
 """Urathal · two sisters' homes under two hats, one tall, one low, joined by an open porch; rose clay, plum shutters"""
 h=coat('rose','new',('8a4a66','965572'),'5a2a3e');a=(-2.2,1.6,-4.6,-1.2);c=(-1.9,1.9,1.4,4.6);Z,H=.70,4.35;Hc=3.45;footprint(a,c)
 clay(a,Z,H,{'S':[0]},{'S':[-.95,.95],'E':[-.75],'W':[-.7,.7],'N':[]});clay(c,Z,Hc,{'N':[0]},{'N':[-.95,.95],'E':[-.6],'W':[-.6,.6],'S':[]})
 axis();box(-.2,.1,Z/2,3.4,2.6,Z-.06,RV[2]);s=shift(0,.1,1);boardfloor(-1.35,1.35,-1.5,1.9,Z);axis(*s);place('floor',-.2,.1,3.4,2.6,Z);axis(1.55,.1,1);rivers(2.7,0,Z-.08,RV);riversteps(0,Z,0);[place('step',0,-.19-i*.38,1.6,.4,Z-(i+1)*Z/3.5) for i in range(3)]
 crossrail(-1.3,-.85,Z,.1);crossrail(.85,1.3,Z,.1);axis(-1.9,.1,3);crossrail(-1.3,1.3,Z,.1)
 side(a,'N');s=shift(.0,0);leafdoor(-.4,Z,1.1);axis(*s);side(a,'E');leafdoor(.85,Z,1.05);trigger('main',.85,-.62);riversteps(.85,Z+.2,-.10,1.3);lantern(1.55,-.34,Z+1.9)
 side(c,'E');leafdoor(.75,Z,1.05);riversteps(.75,Z+.2,-.10,1.3)
 axis(-.3,-2.9,0);top=straw(3.0,2.9,.6,3.5,1.95,H,horn=h);jarpot(-1.3,-.6,top(-1.3,-.6));axis(0,3.0,0);t2=straw(2.95,2.75,.6,2.5,1.95,Hc,horn=h);jarpot(-1.2,.5,t2(-1.2,.5))
 axis()
 for x in (-1.6,-.7,.2,1.1):bar([(x,-1.25,Z+2.45),(x,1.45,Z+2.45)],.09,.09,T[0],(1,0,0))
 s=shift(0,.1,1);drying(0,Z+2.4,.50,['8a4a66','e0b64c','f1e3c4','5e7a3a'],-.9);axis(*s);jar(-1.4,.9,Z,.75,'b8664a');basket(.9,-.8,Z,'d9803a',.8);floodpost(2.05,-4.6);finish()
def ura_cook():
 """Urathal · the village cook's home: a square house under one great peaked hat, veranda on two sides, bread oven and jars along the wall; blue-grey shutters"""
 h=coat('amber','aged',('5f7f92','6b8b9e'),'5f7f92');b=(-3.0,1.2,-1.8,3.0);Z,H=.70,3.85;footprint(b)
 clay(b,Z,H,{'S':[],'N':[0],'E':[.55],'W':[0]},{'S':[-.9,.9],'E':[1.45],'N':[-1.05,1.05],'W':[-1.2,1.2]})
 side(b,'E');leafdoor(-.75,Z,1.3);trigger('main',-.75,-.62);lantern(.25,-.34,Z+2.0)
 axis(-.25,-.25,0);top=straw(4.0,4.25,.45,4.1,2.6,H,horn=h);jarpot(-1.6,1.4,top(-1.6,1.4))
 q=under_hat(top,[(3.0,3.0),(3.0,-2.8),(-2,-2.95)]);deck(b,Z,-3.2,2.4,1.7,-.75,[(-3.05,-1.75),(.55,2.2)],(-3.05,-1.75,.4,2.25),q);deck(b,Z,-2.1,2.1,1.45,None,[(-1.95,1.9)],(-1.95,.0,1.95),q,'S')
 axis();turned(FLAT(-2.2,-4.6,0),[(.95,0),(.95,.55),(.86,.95),(.60,1.30),(.22,1.46),(0,1.48)],lambda i,j:RV[(i+j)%4] if j==0 else N.CL,18);place('prop',-2.2,-4.6,1.9,1.9)
 axis(-1.33,-4.6,1);box(0,-.05,.72,.56,.30,.46,'2a1d18');box(0,-.12,.60,.40,.22,.20,LIT);axis();fx('smoke',-2.2,-4.6,2.0,r=.25)
 for i in range(4):jar(2.45,1.0+i*.42,Z,.5+.16*(i%2),['a9553a','b8664a','d8a070'][i%3])
 basket(2.3,-3.2,Z,'d9803a',.9);basket(1.7,-3.45,Z,'5e7a3a',.8);finish()
# ================================================================ more trades (26 Dec 2026 · user: more kinds of buildings and windows, the town's theme kept)
def ura_stilts():
 """Urathal · a raftsman's home on tall posts: the river may come and go beneath it, a long boat sleeps between the posts, a stair and a landing to the street"""
 h=coat('red','new',('6f9a86','7aa692'),'2f6a5c');b=(-2.7,1.0,-3.2,3.2);Z,H=2.05,4.95;clay(b,Z,H,{'S':[0],'E':[-1.2],'N':[0],'W':[-1.1,1.1]},{'S':[-.95,.95],'E':[-2.15,1.95],'N':[-.95,.95],'W':[-2.1,0,2.1]},True,False);axis()
 for x in (-2.55,-.85,.85,2.25):
  for y in (-3.05,-1.05,1.05,3.05):turned(FLAT(x,y,0),[(.34,0),(.30,.22),(.17,.30)],pick(RV),12);bar([(x,y,.2),(x,y,Z-.1)],.24,.24,pick(T),(1,0,0));place('prop',x,y,.4,.4)
 for y in (-3.05,-1.05,1.05,3.05):box(-.15,y,Z-.14,5.2,.22,.24,T[0])
 s=shift(1.75,0,1);boardfloor(-3.3,3.3,-.75,.75,Z);axis(*s);s=shift(-.85,0,1);boardfloor(-3.3,3.3,-1.9,1.9,Z-.03);axis(*s);axis(2.38,0,1);[cpost(x,0,Z,H-.15) for x in (-3.1,-1.1,1.1,3.1)];box(0,0,H-.15,6.5,.20,.20,T[0]);vine(6.3,H-.15,-.13);crossrail(-3.0,-1.2,Z);crossrail(1.2,3.0,Z);box(0,.02,Z-.12,6.6,.16,.26,T[1])
 for i in range(7):
  z=Z-(i+1)*Z/7.6;box(0,-.22-i*.29,z,1.5,.33,.10,pick(BO));place('step',2.6+i*.29,0,.32,1.5,z)
 for k in (-1,1):bar([(k*.78,-.05,Z-.08),(k*.78,-2.15,.06)],.10,.20,T[0],(1,0,0));bar([(k*.78,-.05,Z+.85),(k*.78,-2.0,.95)],.08,.08,T[1],(1,0,0));bar([(k*.78,-2.0,0),(k*.78,-2.0,1.0)],.12,.12,T[0])
 side(b,'E');leafdoor(-.1,Z);trigger('main',-.1,-3.7);lantern(.85,-.34,Z+2.0);axis(-.15,0,0);top=straw(3.75,4.3,1.6,3.2,2.55,H,horn=h);jarpot(-1.3,1.4,top(-1.3,1.4))
 axis(.2,.2,0);drift(0,0,.35,.55,2.6,.42,LV[0]);turned(lambda u,v,q:(u*.58,v*2.68,.34+q),[(.90,0),(1,0),(1,.09),(.90,.09)],T[0],18);axis();[bar([(.95+i*.16,-2.6,.12),(.95+i*.16,1.2,.30)],.07,.07,BO[i],(1,0,0)) for i in range(2)];jar(2.0,2.75,Z,.7,'b8664a');basket(2.0,-2.7,Z,'5e7a3a',.9);floodpost(2.9,-3.4,3.0);finish()
def ura_loom():
 """Urathal · a weaver's home: half of the house is an open bay under the brim with the great loom in it, dyed lengths hung to the street"""
 h=coat('rose','gold',('b0506a','bb5d76'),'8a3a5a');b=(-2.6,1.4,-4.3,.4);o=(-2.6,1.4,.4,4.3);Z,H=.70,3.75;footprint(b);place('wall',-2.45,2.35,.3,3.9);clay(b,Z,H,{'S':[0],'E':[-.3],'W':[0]},{'S':[-1.0,1.0],'E':[-1.35],'W':[-1.1,1.1]})
 axis();box(-.6,2.35,Z/2,4.0,3.9,Z-.08,RV[2]);L=side(o,'E');rivers(L,0,Z-.08,RV);L=side(o,'N');rivers(L,0,Z-.08,RV);L=side(o,'W');rivers(L,0,Z,RV);body((-2.6,-2.35,.4,4.3),Z,H,N.CL);box(0,-.10,H-.40,L+.16,.24,.24,T[0]);louvre2(0,'W',0,Z+1.42)
 side(o,'E');boardfloor(-1.95,1.95,.0,3.9,Z);place('floor',-.6,2.35,4.0,3.9,Z);[cpost(x,.16,Z,H-.15) for x in (-.15,1.80)];box(0,.16,H-.15,3.9,.22,.22,T[0]);side(o,'N');[cpost(x,.16,Z,H-.15) for x in (-.1,)];box(0,.16,H-.15,3.9,.22,.22,T[0]);crossrail(-1.8,1.7,Z,.16)
 # the loom, its warp and the cloth growing on it
 axis(-.6,2.3,1)
 for k in (-1,1):box(k*1.05,0,Z+1.05,.14,1.5,.12,T[1]);[box(k*1.05,q*.68,Z+1.0,.14,.14,2.0,T[0]) for q in (-1,1)]
 for y,z in ((-.68,1.0),(.68,1.0),(.68,1.95),(-.68,1.95)):bar([(-1.1,y,Z+z),(1.1,y,Z+z)],.12,.12,T[2])
 for i in range(20):bar([(-.85+i*.09,-.6,Z+1.02),(-.85+i*.09,.66,Z+1.05),(-.85+i*.09,.66,Z+1.9)],.018,.018,'f1e3c4',(1,0,0))
 for i,c in enumerate(('b0506a','e0b64c','f1e3c4','2f6a5c')):box(0,-.56+i*.14,Z+1.06,1.72,.135,.03,c)
 cloth(0,Z+1.0,1.72,.75,'b0506a','e0b64c',-.78);side(b,'E');leafdoor(.95,Z,1.15);trigger('main',.95,-.62);riversteps(.95,Z+.1,-.10,1.4);[place('step',.95,-.29-i*.38,1.4,.4,Z-(i+1)*Z/3.5) for i in range(3)];lantern(-.05,-.34,Z+2.0)
 axis(-.6,0,0);top=straw(3.35,5.35,2.6,3.2,2.0,H,horn=h);jarpot(-1.2,-1.8,top(-1.2,-1.8));axis();[bar([(2.35,y,0),(2.35,y,2.75)],.12,.12,T[0]) for y in (.7,4.1)];bar([(2.35,.5,2.7),(2.35,4.3,2.7)],.09,.09,T[1],(1,0,0));axis(2.35,2.4,1);[cloth(-1.2+i*.8,2.66,.62,1.75,c,None,0) for i,c in enumerate(('b0506a','e0b64c','2f6a5c','d9803a'))];axis();place('prop',2.35,2.4,.3,3.8)
 basket(1.0,3.9,Z,'b0506a',.9);basket(.4,4.0,Z,'e0b64c',.9);finish()
def ura_tiered():
 """Urathal · the elder's house: a small upper room with a hat of its own rises through the great brim below, a veranda along the street"""
 h=coat('amber','gold',('6a2f48','763852'),'6a2f48');b=(-3.0,1.2,-3.6,3.6);u=(-2.2,.4,-1.9,1.9);Z,H,H1,H2=.70,3.55,5.15,6.95;footprint(b)
 clay(b,Z,H,{'S':[0],'E':[-1.15,1.15],'N':[0],'W':[-1.2,1.2]},{'S':[-1.05,1.05],'E':[-2.35,2.35],'N':[-1.05,1.05],'W':[-2.4,0,2.4]});body(u,H,H1,T[1]);clay(u,H1-.35,H2,{},{'S':[0],'E':[-.95,.95],'N':[0],'W':[0]},True,False)
 side(b,'E');leafdoor(0,Z,1.3);trigger('main',0,-.62);lantern(-.95,-.34,Z+2.0);lantern(.95,-.34,Z+2.0);axis(-.9,0,0);top=straw(3.65,5.1,1.5,2.35,2.1,H,horn=h,crown=False);q=under_hat(top,[(3.45,3.4),(3.45,-3.4),(3.45,0)])
 deck(b,Z,-3.5,3.5,1.45,0,[(-3.3,-1.0),(1.0,3.3)],(-3.35,-1.0,1.0,3.35),q);axis(-.9,0,0);t2=straw(2.35,3.0,.8,2.35,1.3,H2,horn=h);jarpot(-.9,.7,t2(-.9,.7))
 axis();jar(2.0,-3.1,Z,.8,'b8664a');jar(2.0,-2.6,Z,.6,'a9553a');basket(2.0,2.9,Z,'6a2f48',.9);side(u,'E');drying(0,H2-.55,.42,['6a2f48','e0b64c','6a2f48'],-.45);floodpost(2.95,-3.9);finish()
