"""Nirasa's wider choice of homes (24 Dec 2026 · user: the houses outside Talchor look bland, nothing sets one apart from the next).
The realm's locked parts stay (upturned-hull roof, clapboard, white trim, long windows, porthole gable, sandstone or piles, iron stovepipe);
each home has its own shape, paint, roof tone, wear and the things of its owner's trade."""
from realm_nir import *
import realm_nir as N
PAINT={'sea':('b4dccf','bde3d6','abd4c6','c4e8dc'),'lake':('9cc4dc','a6cde4','92bad2','b0d6ec'),'cream':('f2e4b8','f7ebc6','e9daac','fbf0d0'),'white':('eef0ea','f4f5f0','e6e9e2','fafaf6'),'ochre':('ebd39a','f0dba8','e2c98e','f5e3b6'),
 'rust':('d9ab98','e0b5a3','cfa08d','e7c0b0'),'sage':('c2d0a8','cbd8b3','b8c69d','d3dfbd'),'bare':('b9a88c','c4b498','ab9a7e','cdbfa5')}
ROOF={'teal':('628f8a 6c9b94 5a8581 76a59d 679690','5f8b85 6c9990 7aa99c 456963'),'deep':('4f7286 587c90 47697c 62889c 53778a','4c6f82 5a7f93 688da1 3a5666'),
 'moss':('84917a 8f9c84 78856e 9aa78f 8a977e','7e8b74 8c9981 9aa68f 5f6a57'),'weathered':('7f9a98 8ba5a2 748f8d 97b0ad 859f9c','78928f 87a09d 95adaa 586f6c')}
def coat(wall,roof,leaf):
 """paint, roof tone and door colour of one home"""
 GR[:]=paint(*PAINT[wall]);slates(*ROOF[roof]);N.DOOR[:]=paint(*leaf)
def entry(x,Z,yard=-.62,w=1.55,n=3):
 """door with its sandstone steps, walkable, in the wall frame"""
 door(x,Z);trigger('main',x,yard);sandsteps(x,Z,w,n)
 for i in range(n):place('step',x,-.35-i*.36,w,.38,Z-i*Z/(n+.5))
def upturned(x,y,z,L,c,a=0):
 """a rowing boat keel up on two trestles"""
 s=shift(x,y,a)
 for k in (-1,1):
  box(0,k*L*.28,z+.52,1.0,.10,.08,DECK[1])
  for e in (-1,1):bar([(e*.42,k*L*.28,z+.52),(e*.52,k*L*.28,z)],.07,.07,DECK[2],(0,1,0))
 drift(0,0,z+.58,.52,L/2,.46,c);turned(lambda u,v,q:(u*.55,v*L/2*1.03,z+.55+q),[(.90,0),(1,0),(1,.08),(.90,.08)],W,16);bar([(0,-L*.44,z+.78),(0,0,z+1.07),(0,L*.44,z+.78)],.06,.07,W,(1,0,0));axis(*s);place('prop',x,y,1.1 if a%2==0 else L,L if a%2==0 else 1.1)
def oars(x,Z,n=2):
 for i in range(n):bar([(x+i*.2,-.24,Z),(x+i*.2+.14,-.20,Z+2.3)],.06,.06,DECK[1]);box(x+i*.2+.01,-.24,Z+.28,.17,.05,.55,'d9a83c')
def net(x0,x1,z,h,y=-.22):
 """a net hung to dry along the wall"""
 n=max(4,round((x1-x0)/.22));m=max(3,round(h/.22));P=lambda i,j:(x0+(x1-x0)*i/n,y-.05*sin(i*1.3+j*.7),z-h*j/m-.16*sin(pi*i/n)*(j/m))
 bar([(x0-.1,y,z+.03),(x1+.1,y,z+.03)],.06,.06,DECK[1])
 for i in range(n+1):bar([P(i,j) for j in range(m+1)],.022,.022,'8a7a58',(1,0,0))
 for j in range(1,m+1):bar([P(i,j) for i in range(n+1)],.022,.022,'8a7a58')
 for i in range(0,n+1,2):x,yy,q=P(i,m);ball(x,yy,q-.05,.07,'c8553a')
def stonefloor(b,H,wins={},gaps={}):
 """a ground storey of sea sandstone"""
 body(b,0,H,SA[1])
 for f in 'SENW':
  L=side(b,f);ws=wins.get(f,[]);courses(L,0,H,.36,.72,SA,[(x-w/2-.1,x+w/2+.1,1.1,2.35) for x,w in ws]+gaps.get(f,[]),.18,-.03);quoins(L,0,H,SA[1:3])
  for x,w in ws:long(x,1.75,w,1.05)
def footprint(*bs):
 axis()
 for x0,x1,y0,y1 in bs:place('wall',(x0+x1)/2,(y0+y1)/2,x1-x0+.3,y1-y0+.3)
def nir_boathouse():
 """Nirtal · a boat builder's home: slip and double gates in the stone storey, the dwelling above, its gable and hoist to the street"""
 coat('lake','deep',('eec06a','e4b45e'));b=(-3.2,2.3,-2.7,2.7);u=(-3.2,2.75,-2.85,2.85);H1=3.0;H=5.55;footprint(b)
 stonefloor(b,H1,{'N':[(0,1.7)],'S':[(1.0,1.5)],'W':[(-1.0,1.5)]},{'E':[(-2.35,.55,0,2.7),(1.0,2.2,.3,2.5)]})
 side(b,'E')
 for k in (-1,1):planks(-.90+k*.70,.08,1.36,2.5,N.DOOR,-.08,6);[box(-.90+k*.70,-.15,z,1.36,.07,.14,W) for z in (.45,1.35,2.25)];bar([(-.90+k*1.30,-.16,.5),(-.90+k*.12,-.16,2.2)],.12,.05,W);ring(-.90+k*.22,1.3,.09,.035,BRASS,-.22,12,.05)
 box(-.90,-.16,2.70,3.2,.30,.26,W);entry(1.6,.36,w=1.4,n=2)
 axis();[bar([(2.35,-.90+k*.75,.10),(4.6,-.90+k*.75,.04)],.18,.14,DECK[2]) for k in (-1,1)]
 for i in range(6):box(2.75+i*.36,-.90,.07,.16,1.9,.10,pick(DECK))
 painted(u,[H1],H,{'S':[(-1.4,0,1.7),(1.4,0,1.7)],'E':[(1.7,0,1.5)],'N':[(-1.4,0,1.7),(1.4,0,1.7)],'W':[(0,0,2.2)]},{'E':[(-1.6,-.2,H1,H1+2.2)]},H1,False)
 side(u,'E');door(-.9,H1+.10,1.2,1.95);p=hull(u,H,1,.92);middle(u,1);pipe(p,-1.1,1.6)
 side(u,'E');z=H+2.0;box(-.9,-.62,H+.10,.18,1.9,.20,W);bar([(-.9,-1.35,H),(-.9,-1.35,H-1.7)],.045,.045,'cdb585');crates(-.9,-1.35,H-2.2,1,.5)
 side(b,'S');oars(-1.9,.1,3);buoys(2.4,2.5,3);axis();upturned(-.6,-4.0,0,3.4,PAINT['lake'][0],1);finish()
def nir_twin():
 """Nirtal · twin hulls: two gables side by side to the street, one family under both, a slate porch joining them"""
 coat('cream','teal',('6a9fb8','5f93ac'));a=(-2.9,2.1,-3.9,0);c=(-2.3,2.7,0,3.9);Z=.70;H=3.45;footprint(a,c)
 painted(a,[Z],H,{'S':[(-1.0,0,1.6),(1.1,0,1.6)],'E':[(-.5,0,1.7)],'W':[(0,0,1.7)]},{},Z);painted(c,[Z],H+.55,{'N':[(-1.0,0,1.6),(1.2,0,1.6)],'E':[(.95,0,1.4)],'W':[(0,0,1.7)]},{'E':[(-1.35,-.15,Z,Z+2.2)]},Z)
 p=hull(a,H,1,.95,(.55,.70));q=hull(c,H+.55,1,.95,(.55,.70));middle(c,1);pipe(q,1.0,-1.3);middle(a,1);hulldormer(p,1,.4,1.35,1.1,.8)
 axis();side(c,'E');entry(-.75,Z);lantern(-.05,-.30,2.75,BRASS);shed(-1.75,.35,3.35,1.15,2.95,ROOF['teal'][0].split(),W,.40,0,W)
 for x in (-1.62,.22):bar([(x,-.08,2.35),(x,-.95,2.98)],.11,.11,W,(1,0,0))
 side(a,'E');cask(1.45,-.55);cask(.85,-.50,0,.75);box(-.5,-.24,Z+.62,1.9,.34,.26,W)
 for i in range(9):ball(-1.3+i*.2,-.26,Z+.82,.12,['c8553a','d9a83c','7d9a5a'][i%3])
 buoys(1.72,2.6,3);finish()
def nir_lookout():
 """Nirtal · the pilot's house: a slim three-storey watch tower with a light on the roof and a low wing beside it"""
 coat('lake','deep',('5f93ac','5587a0'));t=(-2.1,2.1,-3.9,.1);w=(-2.5,1.6,.1,4.2);Z=.70;F=[Z,3.30,5.75];H=8.15;footprint(t,w)
 painted(w,[Z],3.25,{'E':[(.4,0,2.0)],'N':[(0,0,1.7)],'W':[(0,0,2.0)]},{},Z);p=hull(w,3.25,0,.86,(.6,.6),only='N');middle(w);hulldormer(p,1,.4,1.35,1.1,.8);middle(w);pipe(p,-1.0,1.0)
 painted(t,F,H,{'S':[(0,0,1.7),(0,1,1.7),(0,2,2.6)],'E':[(1.0,0,1.1),(0,1,2.2)],'N':[(0,2,2.6)],'W':[(0,0,1.7),(0,1,1.7),(0,2,2.6)]},{'E':[(-1.3,-.1,Z,Z+2.2),(-.6,.6,F[2],F[2]+2.2)]},Z)
 q=hull(t,H,0,.86,(.6,.65));middle(t);beacon(q,0,.80);side(t,'E');entry(-.7,Z);lantern(.10,-.30,2.75,BRASS);balcony(3.7,F[2]-.06,1.05);door(0,F[2]+.06,.98,1.95)
 bar([(1.4,-.95,F[2]+1.25),(1.75,-1.55,F[2]+1.45)],.13,.13,BRASS,(1,0,0));bar([(1.4,-.9,F[2]+.1),(1.5,-1.0,F[2]+1.25)],.06,.06,IR,(1,0,0))
 side(t,'S');buoys(-1.6,5.2,5);side(w,'E');upturned(.5,-1.25,0,2.6,PAINT['rust'][0],1);finish()
def nir_corner():
 """Nirtal · a house round its own corner: two hulls at right angles, a planked porch in the angle, rust-red boards"""
 coat('sea','weathered',('b4dccf','a9d2c5'));a=(-3.6,.4,-3.9,3.9);c=(.4,3.9,-3.9,-.3);Z=.70;H=3.45;footprint(a,c)
 painted(a,[Z],H,{'N':[(0,0,1.8)],'W':[(-1.8,0,1.6),(1.8,0,1.6)],'S':[(-1.0,0,1.6)],'E':[(3.0,0,1.1)]},{'E':[(.9,2.1,Z,Z+2.2)]},Z);painted(c,[Z],H,{'E':[(0,0,2.0)],'S':[(0,0,1.7)],'N':[(0,0,1.5)]},{},Z)
 p=hull(a,H,0,.95,(.55,.70));middle(a);pipe(p,-1.0,2.0);q=hull((-.8,3.9,-3.9,-.3),H,1,.95,(.5,.70),only='E');middle(a);hulldormer(p,-1,-1.0,1.3,1.1,.8)
 axis();piles(.6,2.5,-.1,3.7,Z-.12,1.8);deckboards(.45,2.65,-.25,3.85,Z);place('porch',1.55,1.8,2.2,4.1,Z);side(a,'E');door(1.5,Z);trigger('main',1.5,-2.9)
 axis(2.6,1.8,1);rail(1.5,Z,0,4,-1.2);rail(1.0,Z,0,4,1.5)
 for i in range(3):h=Z-.02-i*.2;box(.25,-.25-i*.34,h/2-.1,1.3,.34,h,pick(DECK));place('step',.25,-.25-i*.34,1.3,.36,Z-.2-i*.2)
 side(a,'E');shed(-.2,4.05,3.35,2.35,2.85,ROOF['weathered'][0].split(),W,.42,0,W);axis(2.55,1.8,1)
 for x in (-1.95,-.45,1.0,1.95):box(x,.02,(Z+2.75)/2+.2,.15,.15,2.2,W)
 side(c,'E');buoys(-1.4,2.8,4);axis();bigpot(3.0,.6,'4f7f86');finish()
def nir_netloft():
 """Nirtal · a netmaker's long house: bare silvered boards, a net loft with a hoist over the door, nets drying on the front"""
 coat('bare','moss',('c8553a','ba4c33'));b=(-2.0,1.9,-4.5,4.5);Z=.45;H=3.15;footprint(b)
 painted(b,[Z],H,{'S':[(0,0,1.6)],'N':[(0,0,1.6)],'E':[(1.75,0,1.1),(3.5,0,1.3)],'W':[(-3.0,0,1.5),(0,0,1.5),(3.0,0,1.5)]},{'E':[(-.6,.6,Z,Z+2.2)]},Z)
 p=hull(b,H,0,1.02,(.65,.70));middle(b);pipe(p,-.9,2.9);side(b,'E');entry(0,Z,n=2);net(-4.2,-1.1,2.85,1.7);lantern(.85,-.30,2.65,BRASS)
 l=(.1,2.15,-1.35,1.35);painted(l,[H],H+2.05,{},{'E':[(-.7,.7,H+.2,H+1.9)]},H,False);side(l,'E');planks(0,H+.22,1.3,1.62,N.DOOR,-.08,6);frame(0,H+1.03,1.3,1.62,.12,W,-.12,.14);hull((-1.2,2.15,-1.35,1.35),H+2.05,1,.80,(.40,.55),False,'E')
 side(l,'E');porthole(H+2.55,.24);box(0,-.62,H+2.15,.16,1.7,.18,W);bar([(0,-1.25,H+2.05),(0,-1.25,H+.2)],.04,.04,'cdb585');drift(0,-1.25,H-.25,.30,.30,.55,'c9b27a')
 side(b,'E');crates(2.5,-.55,0,2,.5);cask(4.0,-.55,0,.8);side(b,'N');oars(1.1,.1,2);finish()
def nir_captain():
 """Nirtal · a skipper's house: two tall storeys, a full bay to the street under its own hull, a railed porch on both sides of it"""
 coat('lake','teal',('f4f5f0','e6e9e2'));b=(-3.1,1.3,-4.0,4.0);c=(1.3,2.9,-1.45,1.45);Z=.70;F=[Z,3.30];H=5.70;footprint(b,c)
 painted(b,F,H,{'S':[(0,0,2.0),(0,1,2.0)],'N':[(0,0,2.0),(0,1,2.0)],'W':[(x,i,1.7) for x in (-2.4,0,2.4) for i in (0,1)],'E':[(k*2.75,i,1.7) for k in (-1,1) for i in (0,1)]},{},Z)
 painted(c,F,H,{'E':[(0,1,2.1)],'S':[(0,1,.9)],'N':[(0,1,.9)]},{'E':[(-.6,.6,Z,Z+2.2)]},Z)
 p=hull(b,H,0,.92,(.6,.7));hull((-.9,2.9,-1.45,1.45),H,1,.98,(.55,.60),only='E');side(c,'E');entry(0,Z);lantern(.92,-.30,2.8,BRASS)
 for k in (-1,1):middle(b);hulldormer(p,-1,k*2.0,1.4,1.15,.8);middle(b);hulldormer(p,1,k*2.75,1.5,1.0,.75)
 middle(b);pipe(p,-.9,3.0);middle(b);pipe(p,-.9,-3.0)
 for k in (-1,1):
  axis();deckboards(1.35,2.75,min(k*1.6,k*4.1),max(k*1.6,k*4.1),Z);box(2.05,k*2.85,Z/2-.05,1.4,2.5,Z-.12,SA[1]);place('porch',2.05,k*2.85,1.5,2.5)
  axis(2.72,k*2.85,1);rail(2.4,Z,0,8);side(b,'E');shed(k*2.85-1.25,k*2.85+1.25,3.20,1.55,2.80,ROOF['teal'][0].split(),W,.40,0,W)
  for x in (k*1.75,k*4.0):box(x,-1.42,(Z+2.7)/2,.16,.16,2.7-Z,W)
 side(b,'S');buoys(1.75,2.9,4);chain(-1.6,1.6,3.20,-.22,.35);finish()
def nir_cottage():
 """Nirtal · a ferryman's cottage: small and square, ochre boards, the roof reaching out over a porch on two posts"""
 coat('ochre','moss',('6a9fb8','5f93ac'));b=(-2.4,1.3,-2.2,2.2);o=(-2.4,2.4,-2.2,2.2);Z=.55;H=3.05;footprint(b)
 painted(b,[Z],H,{'S':[(0,0,1.6)],'N':[(0,0,1.6)],'W':[(0,0,2.0)],'E':[(1.35,0,1.1)]},{'E':[(-1.2,0,Z,Z+2.2)]},Z)
 axis();box(1.9,0,Z/2-.04,1.3,4.5,Z-.08,SA[2]);deckboards(1.35,2.6,-2.3,2.3,Z);place('porch',1.95,0,1.3,4.6,Z);side(b,'E');door(-.6,Z);trigger('main',-.6,-1.95)
 axis(2.55,-.6,1)
 for i in range(2):h=Z-.2-i*.18;box(0,-.22-i*.34,h/2,1.4,.34,h,pick(SA));place('step',0,-.22-i*.34,1.4,.36,h)
 axis(2.35,0,1)
 for x in (-2.05,2.05):
  box(x,0,(Z+H)/2,.20,.20,H-Z,W)
  for k in (-1,1):
   if abs(x+k*.6)<2.1:bar([(x+k*.08,0,H-.75),(x+k*.55,0,H-.15)],.10,.10,W)
 box(0,0,H-.05,4.5,.22,.22,W);rail(2.0,Z,.12,4,1.0);p=hull(o,H,1,.98,(.50,.55));middle(o,1);pipe(p,-1.0,1.2);side(b,'E');lantern(.25,-.30,2.55,BRASS);axis();bigpot(3.0,1.7,'4f7f86');side(b,'S');oars(-1.5,.1,2);buoys(1.45,2.5,3);finish()
# ================================================================ more trades (26 Dec 2026 · user: more kinds of buildings and windows, the town's theme kept)
def nir_row():
 """Nirtal · three narrow hulls moored side by side, each with its own paint, height and door"""
 Z=.70
 for (y0,y1),wall,rf,leaf_,H,n,dx in (((-4.8,-1.65),'cream','teal',('6a9fb8','5f93ac'),3.55,1,-.65),((-1.65,1.55),'lake','deep',('eec06a','e4b45e'),6.0,2,.65),((1.55,4.8),'rust','moss',('b4dccf','a9d2c5'),3.95,1,.60)):
  coat(wall,rf,leaf_);b=(-2.5,2.1,y0,y1);footprint(b);F=[Z,3.35][:n]
  painted(b,F,H,{'E':[(-dx*1.15,0,1.1)]+([(0,1,1.9)] if n==2 else []),'W':[(0,i,1.6) for i in range(n)],**({'S':[(-1.0,0,1.4),(1.0,0,1.4)]} if y0<-4 else {'N':[(-1.0,0,1.4),(1.0,0,1.4)]} if y1>4 else {})},{'E':[(dx-.6,dx+.6,Z,Z+2.2)]},Z)
  p=hull(b,H,1,.98,(.16,.66));middle(b,1);pipe(p,-.6,-1.0);side(b,'E')
  if n==2:entry(dx,Z);lantern(-.12,-.30,2.75,BRASS);buoys(-1.42,2.9,4)
  else:door(dx,Z);sandsteps(dx,Z,1.4);lantern(dx-.92*(1 if dx>0 else -1),-.30,2.75,BRASS)
 finish()
def nir_sailloft():
 """Nirtal · a sailmaker's loft: the whole upper gable is one rank of glass, barn doors below, a finished sail hung from the prow to dry"""
 coat('white','deep',('4f7690','587f99'));b=(-2.9,2.0,-3.1,3.1);H1=3.2;H=6.0;footprint(b);stonefloor(b,H1,{'S':[(-1.1,1.5),(1.1,1.5)],'N':[(-1.1,1.5),(1.1,1.5)],'W':[(0,1.7)]},{'E':[(-2.35,.15,0,2.7),(1.0,2.2,.3,2.5)]});u=(-2.9,2.35,-3.2,3.2)
 side(b,'E');[planks(-1.10+k*.62,.08,1.20,2.5,N.DOOR,-.08,6) or [box(-1.10+k*.62,-.15,z,1.20,.07,.14,W) for z in (.45,1.35,2.25)] for k in (-1,1)];box(-1.10,-.16,2.70,2.8,.30,.26,W);entry(1.6,.36,w=1.4,n=2);lantern(.62,-.30,2.5,BRASS)
 painted(u,[H1],H,{'E':[(-1.55,0,2.6),(1.55,0,2.6)],'S':[(-1.2,0,1.8),(1.2,0,1.8)],'N':[(-1.2,0,1.8),(1.2,0,1.8)],'W':[(-1.4,0,1.8),(1.4,0,1.8)]},{},H1,False)
 p=hull(u,H,1,.92);middle(u,1);pipe(p,-1.4,1.6);side(u,'E');bar([(-1.9,-.55,H+.15),(1.9,-.55,H+.15)],.11,.11,DECK[1]);[bar([(k*1.7,-.05,H+.05),(k*1.7,-.6,H+.12)],.10,.10,W,(1,0,0)) for k in (-1,1)]
 side(b,'S');P=lambda i,j:(-1.7+3.4*i/6*(1-j/6*.85),-.42-.16*sin(pi*i/6)*sin(pi*j/6),.15+2.5*j/6)
 axis();s=shift(1.0,-3.75);bar([(-1.95,0,0),(-1.95,0,3.9)],.13,.13,DECK[1]);bar([(-1.95,0,.55),(1.3,0,.55)],.09,.09,DECK[2]);Q=lambda i,j:(-1.88+3.0*i/6*(1-j/7),.16*sin(pi*i/6),.62+3.1*j/7)
 for i in range(6):
  for j in range(7):q=[Q(i,j),Q(i+1,j),Q(i+1,j+1),Q(i,j+1)];c='f1eadb' if j%3 else 'c8553a';face(c,*q);face(c,*[(a,d+.02,e) for a,d,e in q[::-1]])
 axis(*s);place('prop',.7,-3.75,3.6,.4);side(b,'N');oars(-.2,.1,2);finish()
def nir_chandlery():
 """Nirtal · a lake grocer's: a low shop with a counter hatch under a broad shingled hood, a row of coloured lamps, jars and floats, the living room under the hull behind"""
 coat('sea','weathered',('c8553a','ba4c33'));b=(-2.7,1.7,-4.0,4.0);Z=.45;H=3.35;footprint(b)
 painted(b,[Z],H,{'S':[(0,0,2.0)],'N':[(0,0,2.0)],'W':[(-2.4,0,1.5),(0,0,1.5),(2.4,0,1.5)],'E':[(3.1,0,1.0)]},{'E':[(-3.5,-.3,1.2,2.6),(.75,1.95,Z,Z+2.2)]},Z);p=hull(b,H,0,1.0,(.65,.70));middle(b);pipe(p,-1.0,-2.2);middle(b);hulldormer(p,1,-1.8,1.5,1.4,.9);middle(b);hulldormer(p,1,1.6,1.5,1.4,.9)
 side(b,'E');shelfwindow(-1.9,1.92,2.9,1.30,W,WH[1]);entry(1.35,Z,n=2);axis();L=side(b,'E');lift(.0,counter,-3.45,-.35,-.62,N.DOOR,DECK[1],1.12,.55,False,['ece9dc','d9a83c','4f7690']);shed(-3.75,-.05,3.25,1.45,2.78,ROOF['weathered'][0].split(),W,.36,0,W)
 for x in (-3.6,-.2):box(x,-1.36,1.38,.13,.13,2.75,W)
 for i in range(6):x=-3.35+i*.59;c=['c8553a','d9a83c','6a9fb8','7d9a5a','ece9dc','b0506a'][i];bar([(x,-1.42,2.72),(x,-1.42,2.55)],.02,.02,IR);turned(FLAT(x,-1.42,2.25),[(.05,0),(.12,.06),(.13,.18),(.06,.28),(0,.30)],c,10)
 buoys(2.32,2.7,3);cask(-4.0,-1.0,0,.85);crates(3.3,-.45,0,2,.5);side(b,'S');net(-1.9,-1.15,2.6,1.5);finish()
