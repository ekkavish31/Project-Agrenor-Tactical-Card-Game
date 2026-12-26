"""Nolasa's wider choice of homes (24 Dec 2026 · user: the houses outside Talchor look bland, nothing sets one apart from the next).
The realm's locked parts stay (stepped flat-roofed brick boxes, corner posts, the diamond band, cart-wide flat arch, pierced windows, kiln chimney, trade pennants);
each home has its own shape, brick tone, share of lime, band colour, door paint, awning and the things of its owner's trade."""
from realm_nol import *
import realm_nol as N
BRICK={'honey':(('c8955a','d0a066','bd8a50','c99a60'),('a9733f','9c6838','b37c46')),'dusk':(('a8703f','b57b49','9b6638','ad7644'),('82522d','764a28','8d5b34')),
 'sand':(('dcb88a','e4c398','d2ad7e','dfbd90'),('bd9361','b08756','c79d6b')),'rose':(('c98562','d29070','bd7a58','cc8a68'),('a05d40','935438','ab6748'))}
def coat(brick,band,door,cloths,plaster=('fbf0da','f4e7cc')):
 """brick tone, colour of the diamond band, door paint, awning and pennant colours, lime"""
 b,c=BRICK[brick];B[:]=stone(*b);B2[:]=stone(*c);RED[:]=paint(*band);DO[:]=paint(*door);LI[:]=lime(*plaster)
 k=list(cloths);lime(*k);AW[:]=[k[0],'ede3cf',k[1%len(k)],'ede3cf'];return k
def footprint(*bs):
 axis()
 for x0,x1,y0,y1 in bs:place('wall',(x0+x1)/2,(y0+y1)/2,x1-x0+.3,y1-y0+.3)
def bare(b,z0,z1,wins,doors={}):
 """the lime field left off: brick from ground to beam"""
 for f in 'SENW':
  L=side(b,f);w=[(q if isinstance(q,tuple) else (q,z0+(1.72 if z0<1 else 1.32))) for q in wins.get(f,[])]
  h=[(x-.60,x+.60,z-.74,z+.92) for x,z in w]+([(doors[f]-1.05,doors[f]+1.05,z0,z0+2.75)] if f in doors else [])
  courses(L,z0+(1.02 if z0<1 else .48),z1-.62,.255,.50,B,h,.13,-.02)
def entry(x,w=1.2):cartdoor(x,w);trigger('main',x,-.62)
def wheel(x,y,z,r=.62):
 """a spare cart wheel leaning on the wall, in the wall frame"""
 s=shift(x,y);ring(0,z+r,r-.10,.12,DO[0],0,20,.12);ring(0,z+r,.07,.09,BRASS,-.02,12,.16)
 for i in range(8):a=i*tau/8;bar([(.10*cos(a),0,z+r+.10*sin(a)),((r-.08)*cos(a),0,z+r+(r-.08)*sin(a))],.06,.06,BM[0],(0,1,0))
 axis(*s)
def trough(x,y,L=1.8):
 s=shift(x,y)
 for k in (-1,1):box(0,k*.30,.32,L,.12,.52,BM[0]);box(k*(L/2-.06),0,.32,.12,.6,.52,BM[1])
 box(0,0,.44,L-.2,.5,.04,'7fa6c2');axis(*s);place('prop',x,y,L,.75)
def sacks(x,y,z,n=3):
 for i in range(n):turned(FLAT(x+(i%2)*.46,y+(i//2)*.44,z),[(0,0),(.24,.02),(.28,.26),(.20,.48),(.06,.54),(.10,.62),(0,.62)],pick(['d8c39a','c9b080','e2d2ae']),12)
def shade(x0,x1,y0,y1,z,h,cols):
 """a cloth roof on four posts over a terrace"""
 axis()
 for x in (x0,x1):
  for y in (y0,y1):bar([(x,y,z),(x,y,z+h)],.09,.09,BM[0]);ball(x,y,z+h+.07,.09,BRASS)
 n=max(4,round((y1-y0)/.34));m=7;P=lambda i,j:(x0+(x1-x0)*j/m,y0+(y1-y0)*i/n,z+h-.05-.30*sin(pi*j/m)-.10*sin(pi*i/n))
 for i in range(n):
  for j in range(m):q=[P(i,j),P(i,j+1),P(i+1,j+1),P(i+1,j)];c=cols[i%len(cols)];face(c,*q);face(c,*[(a,b,d-.03) for a,b,d in q[::-1]])
def courses_x(a,c,z,h=.25,w=.5):
 """one course of brick from a to c"""
 n=max(1,round((c-a)/w))
 if c-a>.12:
  for i in range(n):box(a+(i+.5)*(c-a)/n,-.02,z+h/2,(c-a)/n-.018,.12,h-.018,pick(B))
def stair(b,f,x0,H,n=12,run=.34,w=1.1):
 """brick stair climbing along a wall to the roof"""
 side(b,f)
 L=n*run;s=shift(x0+L/2,-w-.02)
 for k in range(round(H/.25)):
  a=L*(k*.25/H);courses_x(-L/2+a,L/2,k*.25)
 axis(*s)
 for i in range(n):h=H*(i+1)/n;box(x0+(i+.5)*run,-w/2,h/2-.05,run+.01,w-.06,h-.1,B[0]);box(x0+(i+.5)*run,-w/2-.07,h-.05,run+.05,w+.12,.10,LI[i%2])
 e=shift(x0+L,-w/2,1);courses(w,0,H-.1,.255,.5,B,[],.12,-.02);axis(*e)
 place('wall',x0+n*run/2,-w/2,n*run,w)
def nol_watch():
 """Noluth · a caravan captain's home: a slim three-storey brick tower over a low wing, dark brick, a lamp and pennants to call the wagons in"""
 k=coat('dusk',('d9822b','cc7726'),('8a4a2a','96542f'),['d9822b','b23a2b']);b=(-2.0,1.8,-3.7,.1);w=(-2.3,2.2,.1,3.9);H=3.3;footprint(b,w)
 u=(-1.8,1.6,-3.5,-.1);t=(-1.6,1.4,-3.3,-.3);W1={'S':[0],'E':[],'W':[0]};box_of(b,0,H,W1,{'E':0});bare(b,0,H,W1,{'E':0});W2={f:[0] for f in 'SENW'}
 box_of(w,0,2.95,{'N':[-1.1,1.1],'E':[-.95,.95],'W':[0]});box_of(u,H+.1,H+2.75,W2);bare(u,H+.1,H+2.75,W2);box_of(t,H+2.85,H+5.2,W2)
 side(b,'E');entry(0,1.25);lantern(1.15,-.34,2.4);side(w,'E');awning(0,3.2,2.8,1.0);wheel(-.2,-.32,0,.66);side(u,'E');awning(0,1.6,H+2.55,.7)
 kiln(-1.4,3.1,2.95,1.2,.7);axis();pole(-.1,-1.8,H+5.2+.6,2.4,k+['ede3cf']);pole(1.8,3.5,3.75,2.2,k);pot(.7,1.2,3.03,.6);sacks(-.6,1.0,3.03,3)
 axis();crates(2.75,3.0,0,3,.55);place('prop',2.8,3.0,.9,1.2);finish()
def nol_weaver():
 """Noluth · weavers' home: the whitest lime in town as a ground for dyed cloths hung from the beam ends, more drying on the roof"""
 k=coat('sand',('b0506a','a34761'),('b0506a','a84a64'),['b0506a','e0a13c','5f8a8c'],('fffaf0','f8f1e2'));b=(-2.6,1.4,-4.3,4.3);u=(-2.6,.4,-4.3,-.9);H=3.2;footprint(b)
 box_of(b,0,H,{'S':[0],'E':[-.2,3.3],'N':[0],'W':[-2.6,0,2.6]},{'E':1.5});box_of(u,H+.1,H+2.7,{'S':[0],'E':[0],'N':[0],'W':[0]})
 side(b,'E');entry(1.5,1.2);lantern(2.45,-.34,2.35)
 for i,x in enumerate((-3.75,-2.95,-2.15,-1.35)):cloth(x,H-.42,.66,2.0,k[i%3],'fbf0da',-.44)
 side(u,'E');[cloth(x,H+2.35,.55,1.5,c,None,-.40) for x,c in ((-1.15,k[1]),(1.15,k[2]))]
 axis()
 for x in (-1.9,.6):
  bar([(x,.2,H+.1),(x,.2,H+2.0)],.09,.09,BM[0]);bar([(x,3.7,H+.1),(x,3.7,H+2.0)],.09,.09,BM[0]);bar([(x,.0,H+1.95),(x,3.9,H+1.95)],.07,.07,BM[1],(1,0,0))
  s=shift(x,1.95,1);[cloth((i-1.5)*.88,H+1.9,.74,1.25,k[(i+(x>0))%3],None,0) for i in range(4)];axis(*s)
 kiln(-2.0,-3.6,H+2.7,1.1,.62)
 for y,c in ((-3.5,k[0]),(-2.4,k[2])):turned(FLAT(2.25,y,0),[(0,0),(.40,0),(.52,.16),(.52,.62),(.44,.62),(.42,.48),(0,.48)],lambda i,j,c=c:c if j>=4 else B2[0],18);place('prop',2.25,y,1.05,1.05)
 axis();pole(.9,3.9,H+.9,2.2,k);finish()
def nol_stable():
 """Noluth · a drover's home: one long low house of dusty brick, an open stable bay beside the door, hay kept on the roof, trough and spare wheels"""
 k=coat('dusk',('8a4a2a','7d4225'),('5f7f6a','688a74'),['d9822b','8a4a2a'],('efdfc0','e6d4b2'));b=(-2.6,1.6,-4.7,1.3);s_=(-2.6,1.6,1.3,4.7);H=3.0;footprint(b,(-2.6,-2.2,1.3,4.7),(-2.6,1.6,4.4,4.7))
 W1={'S':[-1.0,1.0],'E':[-1.9,1.9],'W':[-1.8,.0,1.8]};box_of(b,0,H,W1,{'E':0});bare(b,0,H,W1,{'E':0})
 axis();core(-2.35,3.0,H/2,.5,3.4,H,B[0]);core(-.5,4.45,H/2,4.2,.5,H,B[0]);core(-.5,3.0,H-.2,4.2,3.4,.4,B2[0])
 for f in 'NW':L=side(s_,f);courses(L,0,H,.255,.5,B,[],.15,-.03);beams(L,H-.3)
 parapet(s_,H);L=side(s_,'E')
 for x in (-1.45,1.45):
  for j in range(9):box(x,.22,.14+j*.27,.50 if j%2 else .44,.50 if j%2 else .44,.255,B2[j%3])
 arch(0,2.42,2.35,.30,.42,.46,13);box(0,.18,3.0,3.3,.40,.30,B[1])
 for i in range(7):box(-1.05+i*.35,.32,.62,.10,.08,1.2,BM[i%2])
 box(0,.30,1.18,2.4,.12,.12,BM[0]);box(0,1.6,.42,2.3,1.6,.8,'d9b45a')
 axis()
 for i in range(3):
  for j in range(2+(i<2)):s=shift(-1.7+j*.95,2.1+i*.85);turned(lambda u,v,h:(h-.42,u*.42,H+.52+v*.42),[(0,0),(1,0),(1,.84),(0,.84)],pick(['e0bd62','d6b055','e8c874']),14);axis(*s)
 side(b,'E');entry(0,1.35);lantern(-1.0,-.34,2.35);awning(-1.95,1.7,2.75,.9);wheel(2.35,-.34,0,.60)
 kiln(-1.9,-3.9,H,1.25);axis();trough(2.6,3.0,.8);bar([(2.4,1.6,0),(2.4,1.6,1.2)],.12,.12,BM[0]);pole(1.0,-4.2,H+.9,2.4,k);pot(.3,-2.6,H+.08,.7);sacks(-1.2,-1.0,H+.08,4);finish()
def nol_potter():
 """Noluth · a potter's home: rosy brick from the ground up, two low boxes and a great domed kiln between them, pots drying on every ledge"""
 k=coat('rose',('fbf0da','f2e2c2'),('4f8a8c','5a9698'),['4f8a8c','d9822b']);b=(-2.6,1.8,-3.9,.3);u=(-2.6,.2,-3.9,-.6);w=(-2.6,.6,.3,2.4);H=3.25;footprint(b,w);place('wall',-.3,3.5,3.0,2.6)
 W1={'S':[-1.0,1.0],'E':[-1.3],'W':[0]};box_of(b,0,H,W1,{'E':.6});bare(b,0,H,W1,{'E':.6});W2={f:[0] for f in 'SENW'};box_of(u,H+.1,H+2.6,W2);bare(u,H+.1,H+2.6,W2)
 box_of(w,0,2.6,{'E':[],'W':[0]},{},.35)
 turned(FLAT(-.3,3.55,0),[(1.55,0),(1.55,.5),(1.48,1.2),(1.28,1.9),(.92,2.5),(.50,2.9),(.46,4.0),(.60,4.05),(.60,4.25),(.34,4.25),(.30,3.8),(0,3.8)],lambda i,j:LI[0] if j in (7,8) else B[(i*7+j*3)%4] if j%2 else B2[(i+j)%3],22);fx('smoke',-.3,3.55,4.7,r=.35)
 axis(1.18,3.55,1);box(0,-.10,.62,.9,.35,1.1,'2a1d18');box(0,-.18,.42,.62,.25,.5,LIT);arch(0,1.05,.85,.22,.30,.42,9)
 for q in (-1,1):box(q*.56,-.12,.55,.22,.42,1.1,B2[0])
 side(b,'E');entry(.6,1.25);lantern(1.55,-.34,2.35);awning(-1.3,1.7,2.92,.9)
 axis();box(2.55,-2.6,.50,.7,2.2,.10,BM[0]);[box(2.55,y,.24,.55,.12,.48,BM[1]) for y in (-3.5,-1.7)];place('prop',2.55,-2.6,.8,2.3)
 for i in range(5):pot(2.5+.1*(i%2),-3.45+i*.42,.55,.42+.12*(i%3))
 for i in range(5):pot(1.2-.55*(i%2),-3.3+i*.68,H+.08,.45+.14*(i%3))
 for i in range(3):pot(.2,.8+i*.6,2.68,.5)
 for x,y,s in ((1.9,2.6,.95),(2.2,3.4,.7),(1.7,1.6,.6)):pot(x,y,0,s)
 pole(-2.1,-3.4,H+3.4,1.9,k);finish()
def nol_terrace():
 """Noluth · a merchant family's home: a square house, a brick stair outside up to the roof, where the family lives under a striped cloth"""
 k=coat('honey',('4f7fa0','487694'),('4f7fa0','5a8aab'),['4f7fa0','e0a13c']);b=(-2.8,2.0,-2.5,3.9);u=(-2.8,-.4,1.0,3.9);H=3.3;footprint(b)
 box_of(b,0,H,{'E':[-1.9,2.2],'N':[-1.2,1.2],'W':[-2.0,0,2.0]},{'E':.2});box_of(u,H+.1,H+2.7,{f:[0] for f in 'SENW'})
 stair(b,'S',-2.3,H+.45,13,.33,1.15);side(b,'E');entry(.2,1.5);awning(2.2,1.7,2.92,.95);awning(-1.9,1.5,2.92,.95);lantern(1.25,-.34,2.35)
 shade(-.1,1.7,-1.9,2.9,H+.1,2.15,[k[0],'f4ead2',k[1],'f4ead2']);lift(H+.06,table,.8,.2,DO,.8,1.6);kiln(-2.1,-1.6,H,1.3,.74)
 axis();pole(-2.4,1.4,H+3.5,1.9,k);pot(1.5,3.4,H+.08,.7);pot(.9,3.5,H+.08,.5);bigpot(2.7,-1.0,'b0653a','6f8f3a');bigpot(2.7,3.4,'b0653a','6f8f3a');finish()
def nol_gatehome():
 """Noluth · two brothers' homes joined over a cart passage: twin towers of unequal height, a room on the flat arch between them"""
 k=coat('sand',('b23a2a','a83425'),('b23a2a','bd4634'),['b23a2b','e0a13c']);a=(-2.3,1.7,-4.6,-1.4);c=(-2.3,1.7,1.4,4.6);m=(-2.0,1.2,-1.5,1.5);H=3.2;footprint(a,c)
 box_of(a,0,H,{'S':[-.9,.9],'E':[-1.02],'W':[0],'N':[]},{'E':.65});box_of(c,0,H,{'N':[-.9,.9],'E':[-.0],'W':[0],'S':[]})
 a2=(-2.1,1.3,-4.4,-1.5);box_of(a2,H+.1,H+2.75,{f:[0] for f in 'SENW'});c2=(-2.1,.4,1.6,4.3);box_of(c2,H+.1,H+2.2,{f:[0] for f in 'ENW'})
 box_of(m,H-.45,H+1.75,{'E':[(0,H+.75)],'W':[(0,H+.75)]},{},.4)
 for f in 'EW':side(m,f);arch(0,2.38,2.4,.26,.42,.40,13)
 side(a,'E');entry(.65,1.15);lantern(-.32,-.34,2.35);side(c,'E');awning(0,2.3,2.92,1.0);side(a2,'E');awning(0,1.6,H+2.5,.7)
 kiln(-1.6,3.8,H+2.2,1.2,.66);axis()
 for x in (-1.6,-.6,.4,1.3):
  for y in (-.9,0,.9):box(x,y,.03,.96,.86,.06,pick(['d8bf93','cfb385','e0c9a0','c9ab7b']))
 pole(-1.7,-4.0,H+3.5,2.3,k);pole(1.3,4.2,H+.9,2.3,k[::-1]);pot(.9,2.2,H+.08,.6);side(c,'E');wheel(-1.15,-.34,0,.52);axis();sacks(2.2,3.6,0,3);place('prop',2.4,3.7,.9,.9);finish()
# ================================================================ more trades (26 Dec 2026 · user: more kinds of buildings and windows, the town's theme kept)
def arcade(b,f,H,n,d=.44):
 """a row of flat arches on brick piers along face f of block b"""
 L=side(b,f);e=(L-.4)/n
 for i in range(n+1):
  x=-L/2+.2+i*e
  for j in range(8):box(x,.22,.14+j*.27,.46 if j%2 else .42,.46 if j%2 else .42,.255,B2[j%3])
  box(x,.22,2.24,.56,.56,.12,LI[0])
 for i in range(n):arch(-L/2+.2+(i+.5)*e,2.18,e-.62,.22,.34,.46,9)
def nol_arcade():
 """Noluth · a spice dealer's house: three open arches of sacks and trays on the street, lattice rooms above, a striped roof shade"""
 k=coat('honey',('8a3a5a','7e3452'),('8a4a6a','965572'),['c9622a','e0a13c']);b=(-2.8,.5,-3.9,3.9);a=(.5,2.3,-3.9,3.9);H=3.2;footprint(b);place('wall',1.4,-3.7,1.8,.4);place('wall',1.4,3.7,1.8,.4);box_of(b,0,H,{'S':[0],'N':[0],'W':[-2.2,0,2.2]},{'E':0})
 axis();box(1.4,0,.05,1.9,7.7,.10,B2[1]);core(1.4,0,2.98,1.7,7.6,.44,LI[0]);arcade(a,'E',H,3)
 for f in 'SN':L=side(a,f);courses(L,0,2.8,.255,.5,B,[],.18,-.02);body((.55,2.2,-3.88,-3.6) if f=='S' else (.55,2.2,3.6,3.88),0,2.9,B[0])
 L=side(a,'E');courses(L,2.70,H,.17,.46,B,[],.12,.0);beams(L,2.92);whole=(-2.8,2.3,-3.9,3.9);parapet(whole,H);u=(-2.7,1.2,-3.8,.6);box_of(u,H+.1,H+2.7,{'E':[-1.05,1.05],'S':[0],'N':[0],'W':[-1,1]})
 side(b,'E');cartdoor(0,1.25);trigger('main',0,-2.4);side(a,'E')
 for x in (-2.45,2.45):lift(.1,counter,x-.95,x+.95,.35,DO,BM[0],.80,.62,False,[k[0],'f4ead2'])
 for i,c in enumerate(('d9622a','e0b13c','8a3a2a','6f8f3a')):turned(FLAT(-3.3+i*.55 if i<2 else 2.2+(i-2)*.6,-.42,0),[(0,0),(.24,.02),(.28,.30),(.25,.34),(.02,.56),(0,.56)],lambda p,q,c=c:c if q>=3 else 'd8c39a',12)
 lantern(-1.2,-.34,2.35);lantern(1.2,-.34,2.35);shade(-1.9,1.9,1.1,3.5,H+.1,2.0,[k[0],'f4ead2',k[1],'f4ead2']);kiln(-2.1,-3.0,H+2.7,1.1,.66);axis();pole(1.9,3.5,H+.9,2.4,k);pot(1.8,-3.3,H+.08,.7);sacks(1.5,.9,H+.08,2);finish()
def nol_dovecote():
 """Noluth · a message keeper's home: a low limed house and a tall brick tower pierced with nest holes, perches all round, doves on the ledge"""
 k=coat('rose',('4f7fa0','487694'),('4f7fa0','5a8aab'),['4f7fa0','fbf0da'],('fffaf0','f8f1e2'));b=(-2.7,2.0,-3.9,.6);t=(-2.1,.9,.6,3.6);H=3.15;footprint(b,t);box_of(b,0,H,{'S':[-1.1,1.1],'E':[-1.35],'W':[-1.1,1.1]},{'E':.85})
 HT=7.9;body(t,0,HT,B[0])
 for f in 'SENW':
  L=side(t,f);nest=[(-L/2+.62+i*.44,3.75+j*.62) for j in range(6) for i in range(round((L-.8)/.44))];courses(L,0,HT,.255,.50,B,[(x-.11,x+.11,z-.13,z+.13) for x,z in nest],.14,-.03);quoins(L,0,HT,B2,.33,.52,.34,.20)
  for x,z in nest:box(x,-.03,z,.22,.05,.26,'2a1d18');box(x,-.18,z-.17,.30,.22,.06,LI[0])
  box(0,-.12,3.40,L+.2,.24,.14,LI[0]);beams(L,HT-.28)
 parapet(t,HT,.42);side(t,'E');rose(0,2.0);D=['f3efe6','dcd6cc','b9b4ae']
 for x,y,z in ((-.8,-.32,3.50),(.1,-.32,3.50),(.75,-.26,5.0),(-.4,-.10,HT+.62),(.5,-.05,HT+.62)):ball(x,y,z+.10,.11,D[0]);ball(x+.10,y,z+.22,.065,D[1]);box(x-.14,y,z+.09,.16,.08,.04,D[2])
 side(b,'E');entry(.85,1.25);awning(-1.35,1.7,2.85,.95);lantern(1.75,-.34,2.35);kiln(-2.0,-3.2,H,1.2,.7);axis();pole(1.6,-3.5,H+.9,2.3,k);pot(.9,-1.0,H+.08,.7);pot(1.3,-.5,H+.08,.5);sacks(1.5,2.4,0,3);place('prop',1.7,2.6,.9,.9);finish()
def nol_waterhouse():
 """Noluth · the water keeper's house: a great limed cistern on brick arches over the yard, a clay pipe down to a tiled trough, the dwelling stepping up behind"""
 k=coat('sand',('4f8a8c','488082'),('4f8a8c','5a9698'),['4f8a8c','e0a13c']);b=(-2.7,1.9,-4.2,.3);u=(-2.6,.4,-4.1,-1.0);c=(-2.3,1.5,.6,4.2);H=3.2;footprint(b);place('wall',-.4,2.4,3.8,3.6)
 box_of(b,0,H,{'S':[-1.1,1.1],'E':[-1.35],'W':[0]},{'E':.75});box_of(u,H+.1,H+2.65,{f:[0] for f in 'SENW'});axis();box(-.4,2.4,.05,3.8,3.6,.10,B2[1]);body((-2.0,1.0,1.0,3.9),0,2.9,'7a5636')
 for f in 'ENW':arcade(c,f,2.9,2)
 L=side(c,'S');core(0,.1,1.4,L,.2,2.8,LI[0]);axis();core(-.4,2.4,2.95,3.75,3.55,.34,LI[0]);z=3.1
 turned(FLAT(-.4,2.4,z),[(1.66,0),(1.72,.10),(1.66,.20),(1.66,1.55),(1.76,1.62),(1.76,1.80),(1.48,1.80),(1.46,1.50),(0,1.50)],lambda i,j:'5f93a6' if j==7 else LI[j%2],24)
 for i in range(24):a=i*tau/24;s=shift(-.4+1.70*cos(a),2.4+1.70*sin(a));turned(FLAT(0,0,z+.95),[(0,-.14),(.10,0),(0,.14)],RED[0] if i%2 else 'fbf0da',6);axis(*s)
 bar([(1.35,2.4,z+.35),(1.85,2.4,z+.30),(1.90,2.4,z-.1),(1.90,2.4,1.15),(2.05,2.4,1.0)],.17,.17,'b0653a',(0,1,0))
 s=shift(2.45,2.4,1);[box(0,q*.36,.34,2.1,.14,.60,LI[0]) or box(q*1.0,0,.34,.14,.80,.60,LI[0]) for q in (-1,1)];box(0,0,.52,1.9,.62,.04,'6fa3b4');[diamond(-.85+i*.34,.36,.13,RED[0] if i%2 else 'e0a13c',-.44,.05) for i in range(6)];axis(*s);place('prop',2.45,2.4,.95,2.2)
 side(b,'E');entry(.75,1.25);awning(-1.35,1.7,2.92,.95);lantern(1.62,-.34,2.35);kiln(.9,-3.4,H,1.2,.7);axis();pole(1.5,-.2,H+.9,2.4,k);[pot(2.35+.1*(i%2),.2+i*.42,0,.55+.12*(i%2)) for i in range(2)];finish()
