"""Haven's own street goods (26 Dec 2026): what fills the squares and yards of a Palfren harbour town.
Front = −y. Warehouse marks are shapes (ring, triangle, anchor), never letters. Loaded through town_pal."""
from town_kit import *
from realm_pal import *
SIDE=lambda x,y,z:(lambda u,v,h:(x+h,y+u,z+v))
PALE=timber('a5794a','b0855a','96693e');SALT=lime('f4f1ea','e9e5db','fbf9f4');OCHRE='d9a441';RED='b8463a';NAVY='2f4a63';FISH=['8fa3ad','a9b9bf','c98a72'];PAPER='efe4c8'
def tri(x,z,r,c,y):solid(*[[(x+r*sin(i*tau/3),y+k*.02,z+r*cos(i*tau/3)) for i in range(3)] for k in (1,-1)],c)
def mark(kind,z,s,y,c):
 """a warehouse mark painted on the face at depth y of the current frame"""
 if kind=='ring':ring(0,z,.24*s,.07*s,c,y,16,.03)
 elif kind=='tri':tri(0,z-.03*s,.28*s,c,y)
 else:
  box(0,y,z,.055*s,.03,.46*s,c);box(0,y,z+.12*s,.26*s,.03,.055*s,c);ring(0,z+.27*s,.06*s,.035*s,c,y,10,.03)
  bar([(.21*s*sin(a),y,z-.03*s-.19*s*cos(a)) for a in np.linspace(-1.3,1.3,7)],.05*s,.03,c)
def case(x,y,z,s,kind,c=NAVY,a=0,h=.86):
 """a shipping case of pale boards in a dark frame, its mark on the front and one side"""
 o=shift(x,y,a);H=s*h;w=s/2
 for i in range(4):
  t=-w+(i+.5)*s/4;b=s/4-.015
  for k in (-1,1):box(t,k*(w-.03),z+H/2,b,.05,H-.04,pick(PALE));box(k*(w-.03),t,z+H/2,.05,b,H-.04,pick(PALE))
  box(t,0,z+H-.03,b,s-.03,.06,pick(PALE))
 for i in (-1,1):
  for j in (-1,1):box(i*w,j*w,z+H/2,.09,.09,H,SH[0])
  for q in (.05,H-.05):box(0,i*w,z+q,s,.07,.09,SH[1]);box(i*w,0,z+q,.07,s,.09,SH[1])
 for d in (0,1):r=shift(0,0,d);mark(kind,z+H/2,s,-w-.015,c);axis(*r)
 axis(*o)
def awning(x0,x1,y0,z0,y1,z1,cols,drop=.24):
 """a striped canvas as solid strips from (y0,z0) at the front to (y1,z1) at the back, with a hanging hem"""
 n=max(4,round((x1-x0)/.42));w=(x1-x0)/n
 for i in range(n):
  a,b=x0+i*w,x0+(i+1)*w;c=cols[i%len(cols)];S=lambda t:(y0+(y1-y0)*t,z0+(z1-z0)*t-.10*sin(pi*t))
  for t,u in ((0,.34),(.34,.67),(.67,1)):
   (p,q),(r,s)=S(t),S(u);solid([(a,p,q-.05),(b,p,q-.05),(b,r,s-.05),(a,r,s-.05)],[(a,p,q),(b,p,q),(b,r,s),(a,r,s)],c)
  box((a+b)/2,y0,z0-drop/2,w-.01,.06,drop,c);disc((a+b)/2,z0-drop,w*.46,c,y0,.06)
def posts(xs,y,z,t=.13):
 for x in xs:box(x,y,z/2,t,t,z,SH[0]);box(x,y,.08,t+.12,t+.12,.16,CP[0])
def jar(x,y,z,r,h,c,lid='c9a878'):turned(FLAT(x,y,z),[(0,0),(.70*r,0),(r,h*.30),(.98*r,h*.58),(.55*r,h*.82),(.62*r,h*.90)],c,14);turned(FLAT(x,y,z+h*.88),[(.66*r,0),(.62*r,h*.10),(0,h*.14)],lid,14)
def roll(x,y,z,r,L,c,core='c9a878'):
 """a roll of cloth lying along y"""
 turned(lambda u,v,h:(x+u,y+L/2-h,z+v),[(0,0),(r,0),(r*1.03,L*.5),(r,L),(0,L)],c,14);turned(lambda u,v,h:(x+u,y+L/2+.05-h,z+v),[(0,0),(.05,0),(.05,L+.1),(0,L+.1)],core,8)
def fishy(x,y,z,s=1.,a=0):
 """one fish lying along x"""
 c=pick(FISH);turned(lambda p,q,r:(x+(r-.22)*s*cos(a)-p*.6*s*sin(a),y+(r-.22)*s*sin(a)+p*.6*s*cos(a),z+.05*s+q*.55*s),[(0,0),(.08,.09),(.10,.20),(.035,.37),(.10,.46),(0,.45)],c,8)
def lamphead(x,y,z,s=1.):
 turned(FLAT(x,y,z),[(0,0),(.17*s,0),(.13*s,.06*s)],IRON,8);turned(FLAT(x,y,z+.05*s),[(.13*s,0),(.17*s,.30*s),(0,.30*s)],LIT,8)
 for i in range(4):a=i*pi/2+pi/4;bar([(x+.14*s*cos(a),y+.14*s*sin(a),z+.04*s),(x+.18*s*cos(a),y+.18*s*sin(a),z+.36*s)],.03,.03,IRON)
 turned(FLAT(x,y,z+.35*s),[(.25*s,0),(.12*s,.14*s),(.05*s,.20*s),(.06*s,.26*s),(0,.30*s)],IRON,8);lamps.append(pt(x,y,z+.2*s))
def scoop(x,y,z):bar([(x,y,z),(x+.25,y-.35,z+1.15)],.05,.05,SH[1]);box(x-.03,y+.05,z-.05,.26,.10,.32,WORN)

def anchor_monument():
 """Haven · the great anchor on the harbour square: three round steps of harbour stone, chain between mooring posts"""
 axis();place('monument',0,0,2.35)
 for r,z0,z1 in ((2.35,0,.24),(1.80,.24,.48)):disk(0,0,z0,z1,r,ST+CP,None,.62,ST[1])
 box(0,0,1.0,1.42,1.42,1.10,W);[box(i*.68,j*.68,.62+q*.255,.30,.30,.24,pick(ST)) for i in (-1,1) for j in (-1,1) for q in range(4)];box(0,0,1.60,1.78,1.78,.17,CP[0]);box(0,0,1.76,1.36,1.36,.16,CP[1])
 for d in range(4):s=shift(0,0,d);disc(0,1.02,.36,NAVY,-.74,.08);ring(0,1.02,.37,.06,BRASS,-.76,24,.10);mark('anchor',.98,.80,-.81,BRASS);axis(*s)
 # shank, stock, ring and arms, leaning a little as if just set down
 T=lambda u,w,d=0:(u+.10*w,d,1.84+w)
 bar([T(0,.10),T(0,1.4),T(0,3.05)],.27,.25,STEEL,(0,1,0));bar([T(-1.02,2.45),T(1.02,2.45)],.21,.23,SH[0],(0,1,0))
 for k in (-1,1):bar([T(k*.94,2.45),T(k*1.06,2.45)],.27,.29,IRON,(0,1,0));bar([T(k*.34,2.45),T(k*.42,2.45)],.26,.28,IRON,(0,1,0))
 bar([T(1.42*sin(a),1.42-1.36*cos(a)) for a in np.linspace(-1.22,1.22,17)],.25,.27,STEEL,(0,1,0))
 for k in (-1,1):x,z=1.42*sin(1.22),1.42-1.36*cos(1.22);solid(*[[T(k*(x-.36),z-.14,j),T(k*(x+.20),z-.20,j),T(k*(x+.12),z+.46,j)][::(1 if j*k<0 else -1)] for j in (-.21,.21)],IRON)
 bar([T(.25*cos(a),3.28+.25*sin(a)) for a in np.linspace(0,tau,17)],.10,.10,IRON,(0,1,0))
 pts=[(.42,-.25,4.95),(.60,-.62,3.9),(.55,-.70,2.8),(.62,-.92,1.98),(.95,-1.05,1.10),(1.25,-1.15,.60)]
 for i,(p,q) in enumerate(zip(pts,pts[1:])):
  n=max(1,round(dist(p,q)/.32))
  for j in range(n):A=lambda t:tuple(p[k]+(q[k]-p[k])*t for k in range(3));link(A(j/n),A((j+1)/n),.10,.055,IRON,(i+j)%2)
 for i in range(8):
  a=i*tau/8+tau/16;x,y=2.05*cos(a),2.05*sin(a);turned(FLAT(x,y,.24),[(.15,0),(.12,.08),(.11,.46),(.17,.54),(.15,.62),(0,.66)],IRON,12)
  b=a+tau/8;rope((x,y,.72),(2.05*cos(b),2.05*sin(b),.72),.20,.055)
 finish()
def hoist_frame():
 """Haven · quay hoist: a timber gantry with its drum, a marked case in the slings over a pallet"""
 axis();h=4.1
 for k in (-1,1):
  for j in (-1,1):bar([(k*1.75,j*.85,.12),(k*1.55,0,h)],.20,.20,SH[0],(1,0,0));box(k*1.75,j*.85,.10,.42,.42,.20,CP[0]);place('post',k*1.75,j*.85,.24)
  box(k*1.68,0,1.25,.15,1.35,.16,SH[1])
 box(0,0,h+.05,4.1,.28,.30,SH[1])
 for k in (-1,1):bar([(k*1.6,0,h-.95),(k*.75,0,h-.08)],.14,.14,SH[1],(0,1,0));box(k*1.55,0,h+.05,.12,.34,.36,IRON)
 turned(SIDE(-1.45,0,1.55),[(0,0),(.20,0),(.20,.55),(0,.55)],SH[1],12)
 for i in range(5):turned(SIDE(-1.40+i*.09,0,1.55),[(.21,0),(.25,.04),(.21,.09)],ROPE,14)
 for k in range(4):a=k*pi/2+.4;bar([(-1.98,0,1.55),(-1.98,.52*cos(a),1.55+.52*sin(a))],.07,.07,SH[0],(1,0,0))
 bar([(-1.1,.0,1.75),(-.10,0,h-.20)],.045,.045,ROPE,(0,1,0));s=shift(0,0,1);ring(0,h-.28,.15,.10,IRON,0,16,.14);axis(*s)
 z=1.55;bar([(0,0,h-.42),(0,0,z+1.35)],.05,.05,ROPE);turned(FLAT(0,0,z+1.25),[(0,0),(.08,.03),(.08,.16),(0,.2)],IRON,10)
 for i in (-1,1):
  for j in (-1,1):bar([(i*.44,j*.44,z+.78),(0,0,z+1.28)],.04,.04,ROPE,(1,0,0))
 case(0,0,z,.92,'anchor',NAVY)
 for i in range(5):box(-.72+i*.36,0,.24,.32,1.35,.08,pick(PALE))
 for x in (-.7,0,.7):box(x,0,.11,.12,1.35,.18,SH[1])
 case(-.36,.18,.28,.60,'ring',RED);case(.40,.12,.28,.52,'tri',NAVY);place('goods',0,0,1.9,1.4);finish()
def marked_cases():
 """Haven · shipping cases with the marks of three warehouses, roped for the next boat"""
 axis();place('goods',0,0,1.9,1.3);case(-.44,.02,0,.86,'anchor',NAVY);case(.46,.06,0,.80,'tri',RED);case(-.30,.05,.75,.68,'ring',NAVY);case(.50,-.02,.70,.46,'anchor',RED)
 bag(.06,-.62,0,.62,'d2b98a');bag(.42,-.60,0,.55);finish()
def salt_bay():
 """Haven · a boarded bay heaped with sea salt, shovel, baskets and a sack being filled"""
 axis();place('goods',0,.1,2.2,1.6)
 for x in (-1.05,1.05):
  for y in (-.55,.85):box(x,y,.48,.13,.13,.96,SH[0])
  for i in range(3):box(x,.15,.16+i*.27,.07,1.40,.25,pick(PALE))
 for i in range(3):box(0,.85,.16+i*.27,2.0,.07,.25,pick(PALE))
 box(0,-.55,.13,2.0,.07,.24,pick(PALE))
 f=lambda a,h:1+.07*sin(3*a+1)+.05*sin(5*a+h*4)
 for x,y,r,h in ((-.30,.22,.86,.98),(.48,.12,.64,.62)):
  P=[(r,0),(r*.93,h*.14),(r*.72,h*.42),(r*.46,h*.72),(r*.22,h*.92),(0,h)]
  for j,((r0,z0),(r1,z1)) in enumerate(zip(P,P[1:])):
   for i in range(18):
    a,b=i*tau/18,(i+1)*tau/18;Q=lambda q,t,z:(x+max(-1.0-x,min(1.0-x,q*f(t,z)*cos(t))),y+max(-.50-y,min(.80-y,q*f(t,z)*sin(t))),z+.03);q=[Q(r0,a,z0),Q(r0,b,z0),Q(r1,b,z1),Q(r1,a,z1)];face(pick(SALT),*(q if r1>1e-4 else q[:3]))
 scoop(.42,-.05,.58)
 for x,y,r in ((-.62,-.92,.27),(.70,-.90,.24)):
  turned(FLAT(x,y,0),[(0,0),(.72*r,0),(.92*r,.55*r),(1.05*r,1.05*r),(1.12*r,1.12*r),(.95*r,1.12*r)],'b58a4e',16);turned(FLAT(x,y,.95*r),[(.98*r,0),(.6*r,.30*r),(0,.46*r)],SALT[0],14)
 bag(.05,-.92,0,.70,'d9c8a0');finish()
def brine_row():
 """Haven · brine casks for the salt fish, one open with fish and a ladle, a crate of salt beside them"""
 axis();place('goods',0,0,1.9,1.0);cask(-.55,.12,0,1.0);cask(.86,.16,0,.94);tub(.14,.02,r=.44)
 turned(FLAT(.14,.02,.50),[(.40,0),(0,0)],'8fb0b4',16)
 for a,u,v in ((.4,.04,.10),(1.9,.22,-.02),(2.8,.06,-.14)):fishy(u,v,.50,.8,a)
 bar([(.30,-.05,.50),(.52,-.30,1.02)],.04,.04,SH[1]);box(-.24,-.52,.17,.62,.42,.32,PALE[0]);box(-.24,-.52,.34,.54,.34,.07,SALT[0]);turned(FLAT(-.55,.12,1.0),[(.36,0),(.34,.05),(0,.06)],PALE[1],14);axis()
 for i in range(3):fishy(-.62+i*.14,.10,1.04,.7,1.5)
 finish()
def auction_table():
 """Haven · the fish auction: sloping trays of the morning's catch under a striped canvas, scales and the auction bell"""
 axis();place('stall',0,.1,4.4,1.6);posts((-2.1,2.1),-.75,2.45);posts((-2.1,2.1),.95,2.95)
 for y,z in ((-.75,2.42),(.95,2.92)):box(0,y,z-.13,4.4,.12,.13,SH[1])
 awning(-2.3,2.3,-1.05,2.42,1.10,3.02,['5c7c99','efece2'])
 for x in (-1.9,0,1.9):
  for y in (-.45,.55):box(x,y,.40,.13,.13,.80,SH[0])
 box(0,.05,.80,4.2,1.25,.10,PALE[2])
 for i in range(5):
  x=-1.68+i*.84;box(x,-.05,.93,.78,.94,.14,'dfe8ec')
  for y in (-.54,.44):box(x,y,.96,.80,.05,.20,PALE[i%3])
  for e in (-1,1):box(x+e*.39,-.05,.96,.04,.98,.20,PALE[1])
  if i==2:
   for j in range(5):a=j*tau/5;ball(x+.2*cos(a),-.05+.26*sin(a),1.08,.13,RED)
  else:
   for j in range(4):fishy(x+rr(-.03,.03),-.40+j*.23,1.01,1.35,rr(-.12,.12))
 box(1.25,.78,1.75,.09,.09,1.7,SH[0]);bar([(1.25,.78,2.35),(1.25,.40,2.35)],.07,.07,IRON,(1,0,0));turned(FLAT(1.25,.42,1.98),[(.19,0),(.15,.08),(.12,.22),(.05,.31),(0,.33)],BRASS,14);ball(1.25,.42,1.97,.05,IRON)
 box(-1.2,.72,1.30,.07,.07,.90,BRASS);bar([(-1.62,.72,1.72),(-.78,.72,1.72)],.05,.05,BRASS,(0,1,0))
 for k in (-1,1):bar([(-1.2+k*.40,.72,1.72),(-1.2+k*.40,.72,1.36)],.025,.025,IRON);turned(FLAT(-1.2+k*.40,.72,1.28),[(0,0),(.12,.02),(.18,.08)],BRASS,14)
 for x in (-1.3,.7):turned(FLAT(x,-.98,0),[(0,0),(.24,0),(.31,.34),(.35,.36),(.29,.38)],'b58a4e',14);[fishy(x+rr(-.06,.06),-.98+rr(-.08,.08),.34,.75,rr(0,3)) for _ in range(3)]
 finish()
def harbour_desk():
 """Haven · the harbourmaster's booth: slate roof, open counter with the ledger, a board of tide marks, lantern"""
 axis();place('booth',0,.1,2.3,1.9);b=(-1.05,1.05,-.72,1.02);box(0,.15,.10,2.45,2.05,.20,CP[0])
 for x in (-1.05,1.05):
  for y,h in ((-.72,2.55),(1.02,3.05)):box(x,y,h/2+.1,.17,.17,h,SH[0])
 for i in range(7):box(-.9+i*.30,1.02,1.60,.285,.08,2.75,WT)
 for x in (-1.05,1.05):
  for i in range(5):box(x,-.52+i*.33,.70,.08,.31,1.05,pick(BL))
  box(x,.15,1.27,.16,1.75,.09,SH[1])
 for i in range(6):box(-.80+i*.32,-.72,.66,.305,.08,.95,pick(BL))
 box(0,-.80,1.18,2.35,.62,.10,SH[1]);mark('anchor',.68,.95,-.79,WT)
 axis(0,1.12,0);shed(-1.32,1.32,3.32,2.32,2.52,SLB,SH[0],.36,0,SH[1]);axis()
 solid([(-.42,-.98,1.24),(.12,-.98,1.24),(.12,-.60,1.34),(-.42,-.60,1.34)],[(-.42,-.98,1.29),(.12,-.98,1.29),(.12,-.60,1.39),(-.42,-.60,1.39)],PAPER);box(-.15,-.79,1.345,.03,.40,.02,NAVY)
 turned(FLAT(.42,-.78,1.23),[(0,0),(.09,0),(.10,.08),(.04,.12)],NAVY,10);bar([(.43,-.78,1.30),(.55,-.72,1.62)],.03,.015,'f4f1ea',(0,1,0));turned(FLAT(.80,-.82,1.23),[(.11,0),(.08,.03),(.03,.08),(.03,.20),(0,.22)],BRASS,12)
 box(-.35,.94,1.95,1.0,.06,.78,PAPER)
 for i in range(5):box(-.75+i*.20,.90,1.72+.05*[1,3,5,3,1][i],.09,.03,.14+.10*[1,3,5,3,1][i],BL[0])
 lantern(1.05,-1.0,2.10);cask(-.55,.45,0,.85);finish()
def physic_stall():
 """Haven · medicine from the sea trade: rows of stoppered jars, drying herbs and a mortar under a white and teal canvas"""
 axis();place('stall',0,0,2.8,1.5);posts((-1.3,1.3),-.65,2.30);posts((-1.3,1.3),.75,2.80);box(0,.75,2.60,2.75,.11,.12,SH[1]);box(0,-.65,2.14,2.75,.11,.12,SH[1]);awning(-1.45,1.45,-.95,2.30,.90,2.88,['efece2','4f8f86'])
 for i in range(8):box(-1.13+i*.323,-.42,.46,.305,.07,.88,pick(BL))
 box(0,-.20,.94,2.7,.74,.09,PALE[2]);box(0,.62,1.30,2.6,.34,.08,SH[1]);box(0,.66,1.84,2.6,.28,.08,SH[1]);box(0,.80,1.3,2.55,.06,1.6,SH[2])
 C=['4f8f86','c9a243','8a4a6a','efece2','2f4a63','b5633a']
 for i in range(8):jar(-1.10+i*.315,.60,1.34,.12,rr(.32,.40),C[i%6])
 for i in range(8):jar(-1.10+i*.315,.62,1.88,.11,rr(.26,.36),C[(i*5+2)%6])
 for i in range(3):jar(-1.05+i*.30,-.12,.985,.12,.30,C[(i+1)%6])
 turned(FLAT(.15,-.25,.985),[(0,0),(.12,0),(.10,.05),(.19,.22),(.15,.22),(.08,.12),(0,.10)],'e9e5db',14);bar([(.15,-.25,1.10),(.32,-.32,1.36)],.055,.055,PALE[1],(0,1,0));tray(.86,-.20,.985,.66,.50,'6f8f3a',PALE[0])
 for i in range(6):
  x=-1.0+i*.40;bar([(x,-.60,2.22),(x,-.60,2.0)],.02,.02,ROPE)
  for j in range(5):ball(x+rr(-.06,.06),-.60+rr(-.05,.05),1.96-j*.07,.085-.008*j,['5e7a3a','8a5a7a','c9a243'][i%3])
 jar(1.05,-.95,0,.26,.58,'4f8f86');finish()
def foreign_goods():
 """Haven · goods from across the water: bolts of cloth, painted jars, a carpet over the counter under an ochre canvas"""
 axis();place('stall',0,0,3.4,1.6);posts((-1.6,1.6),-.70,2.35);posts((-1.6,1.6),.80,2.85);box(0,.80,2.66,3.35,.11,.12,SH[1]);box(0,-.70,2.20,3.35,.11,.12,SH[1]);awning(-1.75,1.75,-1.0,2.35,.95,2.93,[OCHRE,'efece2',RED,'efece2'])
 box(0,-.10,.44,3.1,.95,.80,SH[1]);box(0,-.10,.88,3.25,1.12,.09,PALE[2])
 # carpet: bands of colour hanging over the front
 for i,c in enumerate((NAVY,OCHRE,RED,OCHRE,NAVY)):box(-.62,-.69,.80-i*.14,1.15,.06,.145,c)
 box(-.62,-.30,.945,1.15,.80,.05,RED);box(-.62,-.30,.955,.92,.58,.06,NAVY)
 for k in range(3):s=shift(-.62+(k-1)*.36,0);diamond(0,.52,.10,'efece2',-.735,.03);axis(*s)
 C=['7a2430','4f7f86','c9a243','8a5a7a','5e7a3a','d9ccb0','2f4a63']
 for i in range(5):roll(.25+i*.27,-.08,1.06,.125,.95,C[i])
 for i in range(4):roll(.385+i*.27,-.08,1.28,.125,.95,C[(i+3)%7])
 for i in range(3):roll(-1.35+i*.24,.62,.14,.11,.9,C[i+2])
 for x,y,r,h,c in ((-1.95,-.55,.27,.78,'4f7f86'),(1.95,-.62,.30,.86,'b5633a'),(1.55,-1.02,.20,.52,'efece2')):jar(x,y,0,r,h,c);band(x,y,h*.45,r*1.0,NAVY if c!='4f7f86' else OCHRE)
 jar(-1.32,-.18,.93,.13,.40,'c9a243');jar(-1.02+.0,.15,.93,.11,.34,'4f7f86');finish()
def band(x,y,z,r,c):turned(FLAT(x,y,z),[(r*.95,-.05),(r*1.05,-.03),(r*1.05,.03),(r*.95,.05)],c,16)
def crest_stand():
 """Haven · crests of the merchant families: three painted shields on an iron frame over a stone foot"""
 axis();place('stand',0,0,2.3,.7);box(0,0,.16,2.5,.86,.32,CP[0]);box(0,0,.40,2.2,.62,.20,ST[1])
 for x in (-1.0,1.0):bar([(x,0,.45),(x,0,3.05)],.11,.11,IRON);ball(x,0,3.14,.11,BRASS)
 for z in (1.05,2.85):bar([(-1.1,0,z),(1.1,0,z)],.08,.08,IRON,(0,1,0))
 for k in (-1,1):bar([(k*1.0,0,.60),(k*.55,0,1.02)],.06,.06,IRON,(0,1,0))
 for i,(x,z,c,t,m) in enumerate(((-.62,1.95,NAVY,'efece2','anchor'),(0,2.05,RED,OCHRE,'ring'),(.62,1.95,'4f8f86','efece2','tri'))):
  for w,y,q in ((.60,.03,BRASS),(.51,-.03,c)):S=lambda y:[(x+w/2*u,y,z+w*v) for u,v in ((-1,.62),(-1,-.05),(-.62,-.50),(0,-.80),(.62,-.50),(1,-.05),(1,.62))];solid(S(y+.03),S(y-.03),q)
  solid(S(.10),S(.05),c)
  for d in (0,2):s=shift(x,0,d);mark(m,z,.74,-.08 if d==0 else -.12,t);axis(*s)
  bar([(x,0,z+.34),(x,0,2.85)],.04,.04,IRON)
 finish()
def dock_lamp():
 """Haven · harbour lamp that burns all night: harbour stone, a ship-timber post, an iron arm with one lantern each side"""
 axis();place('lamp',0,0,.28);box(0,0,.20,.62,.62,.40,ST[0]);box(0,0,.45,.72,.72,.11,CP[0]);box(0,0,1.95,.18,.18,2.95,SH[0])
 for z in (.62,2.55):box(0,0,z,.24,.24,.10,IRON)
 bar([(-.62,0,3.22),(-.5,0,3.30),(.5,0,3.30),(.62,0,3.22)],.07,.07,IRON,(0,1,0));turned(FLAT(0,0,3.40),[(.12,0),(.10,.10),(0,.24)],IRON,8)
 for k in (-1,1):bar([(k*.10,0,2.80),(k*.38,0,3.26)],.05,.05,IRON,(0,1,0));bar([(k*.55,0,3.25),(k*.55,0,3.12)],.03,.03,IRON);lamphead(k*.55,0,2.50,.92);fx('glow',k*.55,0,2.7,r=.5)
 ring(0,1.45,.17,.05,ROPE,-.13,14,.06);finish()
