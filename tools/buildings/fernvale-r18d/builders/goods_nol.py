"""Nolasa's own street goods (26 Dec 2026): what fills the squares and yards of the caravan city. Front = −y. Loaded through town_nol."""
from town_kit import *
from goods_kit import *
from realm_nol import *
SPICE=['d9622a','e0b13c','8a3a2a','6f8f3a','c98a3a','5f3a2a'];STRIPE=['b23a2b','ede3cf','d9822b','ede3cf'];CLAYP=['b0653a','bf7446','a05d40']
def plinth(w,d,h):
 """low brick base with the diamond band"""
 body((-w/2,w/2,-d/2,d/2),0,h,B[0])
 for f in 'SENW':
  L=side((-w/2,w/2,-d/2,d/2),f);courses(L,0,h,.18,.40,B,[],.12,-.01);n=max(2,round(L/.31));[diamond(-L/2+(i+.5)*L/n,h*.55,.11,RED[0] if i%2 else LI[0],-.12,.05) for i in range(n)]
 axis();box(0,0,h+.04,w+.16,d+.16,.09,LI[0])
def spice_table():
 """Nolasa · spice seller: cones of colour in brass bowls under a striped awning, scoops, sacks open in front"""
 axis();place('stall',0,0,3.0,1.9);[box(x,y,(2.35 if y<0 else 2.65)/2,.11,.11,2.35 if y<0 else 2.65,BM[0]) for x in (-1.35,1.35) for y in (-.80,.80)];stripes(-1.5,1.5,-1.05,2.38,.95,2.78,STRIPE)
 legs([(x,y) for x in (-1.0,1.0) for y in (-.30,.30)],.78,.12,DO);box(0,0,.82,2.4,.95,.09,DO[1]);cloth(0,.86,2.0,.55,'b23a2b','ede3cf',-.52)
 for i in range(10):
  x,y=-.95+(i%5)*.475,-.22+(i//5)*.44;turned(FLAT(x,y,.87),[(0,0),(.12,0),(.20,.09),(.18,.09),(0,.05)],BRASS,14);heap(x,y,.93,.17,.30,SPICE[(i*2+i//5)%6],14)
 for i in range(3):openbag(-1.05+i*.62,-.98,0,.95,pick(['d8c39a','c9b080']),SPICE[(i+3)%6])
 jar(1.10,-.95,0,.24,.72,CLAYP[1]);finish()
def rug_stand():
 """Nolasa · carpet dealer: three patterned rugs over beams, rolled ones standing in a basket"""
 axis();place('stand',0,0,3.1,1.2)
 for x in (-1.45,1.45):[bar([(x,k*.50,0),(x,0,2.25)],.11,.11,BM[0],(1,0,0)) for k in (-1,1)]
 bar([(-1.65,0,2.25),(1.65,0,2.25)],.12,.12,BM[1])
 for i,(c,e,f) in enumerate((('b23a2b','ede3cf','d9822b'),('2a6a7a','e0b13c','ede3cf'),('8a3a5a','ede3cf','e0a13c'))):
  x=-.92+i*.92
  for k in (-1,1):
   Y=lambda z,o=0:k*(.05+(2.28-z)*.20+o)
   P=lambda a,b,z0,z1,cc,o:solid(*[[(q,Y(z,o+d),z) for q,z in ((x+a,z0),(x+b,z0),(x+b,z1),(x+a,z1))][::(1 if k<0 else -1)] for d in (0,.025)],cc)
   P(-.41,.41,.55,2.30,c,.0);P(-.41,.41,.55,.68,e,.026);P(-.41,.41,2.0,2.10,e,.026);P(-.34,-.28,.72,1.96,f,.026);P(.28,.34,.72,1.96,f,.026)
   for j in range(3):z=.98+j*.38;m=[(x-.17,z),(x,z-.17),(x+.17,z),(x,z+.17)];solid(*[[(q,Y(h,.026+d),h) for q,h in m][::(1 if k<0 else -1)] for d in (0,.02)],e if j%2 else f)
 for x,y,c,h in ((1.75,-.55,'b23a2b',1.5),(2.0,-.40,'2a6a7a',1.35),(1.82,-.28,'e0a13c',1.6)):turned(FLAT(x,y,.05),[(0,0),(.12,0),(.12,h),(.05,h),(0,h-.05)],lambda i,j,c=c:c if j<2 else 'ede3cf',12)
 turned(FLAT(1.86,-.42,0),[(0,0),(.34,0),(.38,.42),(.34,.42),(0,.30)],'b98a4c',16);finish()
def water_jars():
 """Nolasa · the traveller's water: four tall jars in a brick stand under a small shade, a dipper on a chain, free to all"""
 axis();place('jars',0,0,2.7,1.2);plinth(2.6,1.05,.55)
 for i in range(4):x=-.93+i*.62;turned(FLAT(x,0,.60),[(0,0),(.16,0),(.29,.32),(.27,.68),(.15,.88),(.20,.98),(.13,.97),(0,.94)],CLAYP[i%3],16);turned(FLAT(x,0,1.02),[(.29,0),(.305,.03),(.29,.08)],LI[0] if i%2 else RED[0],16);turned(FLAT(x,0,1.56),[(.20,0),(.18,.05),(.04,.08),(0,.14)],BM[0],12)
 [box(x,.42,1.25,.10,.10,2.5,BM[0]) for x in (-1.25,1.25)];[box(x,-.42,1.12,.10,.10,2.25,BM[0]) for x in (-1.25,1.25)];stripes(-1.4,1.4,-.70,2.22,.60,2.52,['2a7a8a','ede3cf'],.18)
 bar([(1.18,-.42,1.62),(1.18,-.50,1.2)],.02,.02,IRON);turned(FLAT(1.18,-.50,1.10),[(0,0),(.08,.0),(.10,.12),(.08,.12),(0,.04)],BRASS,12);finish()
def contract_post():
 """Nolasa · contract post: a brick foot, a tall mast, sealed tablets hung for every standing bargain and one pennant a trade"""
 axis();place('post',0,0,1.1);plinth(1.15,1.15,.62);box(0,0,.80,.62,.62,.30,B2[0]);box(0,0,.98,.74,.74,.09,LI[1]);box(0,0,2.3,.17,.17,2.8,BM[0]);[box(0,0,z,.26,.26,.09,BRASS) for z in (1.25,2.95)]
 for d in range(4):
  s=shift(0,0,d);box(0,-.38,2.78,.09,.78,.09,BM[1])
  for y,z,c in ((-.42,2.28,'e2c79a'),(-.68,2.36,'cfae7e')):bar([(0,y,2.74),(0,y,z+.2)],.02,.02,IRON);box(0,y,z,.05,.20,.36,c);ball(.0,y-.0,z-.10,.045,RED[0])
  axis(*s)
 pole(0,0,3.4,1.9,['b23a2b','e0a020','2a7a8a']);finish()
def wheel_stack():
 """Nolasa · wheelwright's stock: new wheels leaning in a rack, hubs and spokes, a jack"""
 import homes_nol as H
 axis();place('wheels',0,0,2.7,1.1);[box(x,.25,.55,.12,.12,1.1,BM[0]) for x in (-1.25,1.25)];box(0,.25,1.08,2.7,.12,.12,BM[1])
 for i,(x,r) in enumerate(((-.80,.62),(.02,.70),(.86,.58))):s=shift(0,-.05-.02*i);H.wheel(x,0,0,r);axis(*s)
 for i in range(4):turned(FLAT(-1.1+i*.34,-.62,0),[(0,0),(.12,0),(.15,.12),(.12,.26),(0,.26)],BM[i%2],12)
 for i in range(6):bar([(.55+.09*i,-.80,.04+.04*(i%2)),(.62+.09*i,-.36,.05+.04*(i%2))],.05,.05,pick(DO),(1,0,0))
 finish()
def brick_lamp():
 """Nolasa · street lamp: a brick pillar with lime coping and the diamond band, a pierced brass lantern on it"""
 axis();place('lamp',0,0,.36);b=(-.26,.26,-.26,.26);body(b,0,1.75,B[0])
 for f in 'SENW':L=side(b,f);courses(L+.06,0,1.75,.175,.30,B,[],.10,-.01);diamond(0,1.45,.15,RED[0],-.13,.05);diamond(0,1.45,.07,LI[0],-.17,.04)
 axis();box(0,0,.09,.80,.80,.18,B2[0]);box(0,0,1.80,.74,.74,.11,LI[0]);turned(FLAT(0,0,1.86),[(.20,0),(.28,.16),(.28,.44),(.18,.60),(0,.60)],LIT,12);[bar([(.21*cos(a),.21*sin(a),1.88),(.295*cos(a),.295*sin(a),2.04),(.295*cos(a),.295*sin(a),2.28),(.18*cos(a),.18*sin(a),2.47)],.045,.045,BRASS) for a in np.arange(0,tau,tau/8)]
 turned(FLAT(0,0,2.02),[(.29,0),(.315,.03),(.29,.06)],BRASS,14);turned(FLAT(0,0,2.42),[(.30,0),(.24,.08),(.08,.26),(.04,.40),(0,.44)],BRASS,14);lamps.append(pt(0,0,2.2));fx('glow',0,0,2.2,r=.6);finish()
