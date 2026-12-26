"""Palasa's and Vinehollow's own street goods (26 Dec 2026): what fills the landings and yards of the river country. Front = −y. Loaded through town_ura."""
from town_kit import *
from goods_kit import *
from realm_ura import *
CL_=['b0563a','a9553a','b8664a','c9784e'];GRAPE=['6a2f48','5a2a3e','7a3a55'];BASK=['b98a4c','a87a40','c49a5a']
def hatlet(x,y,z,r,h):
 """a little straw hat on posts: two rings of bundles and a knot"""
 for k,(a,b,p,q) in enumerate(((1.0,.52,0,.55),(.60,.06,.46,1.0))):
  n=22-6*k
  for i in range(n):
   s,e=i*tau/n,(i+1)*tau/n;P=lambda t,rr_,v:(x+rr_*r*cos(t),y+rr_*r*sin(t),z+v*h);c=pick(TH);face(c,P(s,a,p),P(e,a,p),P(e,b,q),P(s,b,q));lo=[P(s,a,p-.09),P(e,a,p-.09)];face(pick(CUT),lo[0],lo[1],P(e,a,p),P(s,a,p));face(T[1],P(e,a,p-.09),P(s,a,p-.09),P(s,b,q-.09),P(e,b,q-.09))
 turned(FLAT(x,y,z+h*.94),[(.16*r,0),(.13*r,.10*h),(.05*r,.18*h),(0,.24*h)],TH[3],12);ball(x,y,z+h*1.24,.09*r,WI)
def wickerbowl(x,y,z,r,fill=None,balls=9):
 turned(FLAT(x,y,z),[(0,0),(.70*r,0),(r,.62*r),(.92*r,.62*r),(.80*r,.45*r),(0,.40*r)],lambda i,j:BASK[(i+j)%3],16)
 if fill:
  for i in range(balls):a=i*2.4;q=r*.62*sqrt(i/balls);ball(x+q*cos(a),y+q*sin(a),z+.55*r+.10*r*(1-i/balls),.24*r,pick(fill))
def wine_press():
 """Palasa · a wine press: slatted tub in iron hoops, a great wooden screw, must running into a jar"""
 axis();place('press',0,0,1.9,1.7);box(0,0,.16,2.0,1.5,.20,T[1]);[box(x,y,.05,.22,.22,.12,RV[0]) for x in (-.85,.85) for y in (-.6,.6)]
 turned(FLAT(0,0,.27),[(0,0),(.66,0),(.66,.80),(.58,.80),(.58,.55),(0,.55)],lambda i,j:pick(LV) if j<3 else GRAPE[0],22);[turned(FLAT(0,0,z),[(.665,0),(.69,.02),(.665,.07)],IRON,22) for z in (.40,.90)]
 for i in range(12):a=i*2.4;q=.45*sqrt(i/12);ball(q*cos(a),q*sin(a),.86,.12,pick(GRAPE))
 for k in (-1,1):box(k*.88,0,1.25,.20,.24,2.1,T[0]);ball(k*.88,0,2.42,.13,WI)
 box(0,0,2.12,2.1,.30,.28,T[1]);turned(FLAT(0,0,.98),[(.48,0),(.48,.12),(.16,.16),(.10,.18)]+[(.10+.025*(i%2),.20+i*.07) for i in range(21)]+[(0,1.66)],lambda i,j:T[2] if j>2 else T[1],16);bar([(-.75,.0,2.62),(.75,0,2.62)],.09,.09,T[2]);[ball(k*.78,0,2.62,.08,WI) for k in (-1,1)]
 bar([(.0,-.62,.40),(0,-.95,.34)],.12,.08,T[1],(1,0,0));turned(FLAT(0,-1.12,0),[(0,0),(.16,0),(.25,.16),(.20,.30),(.23,.34),(.17,.33),(0,.24)],lambda i,j:GRAPE[0] if j>4 else CL_[0],14);finish()
def jar_row():
 """Palasa · wine asleep in tall sealed jars, shoulder to shoulder in a carved rack, a vine leaf painted on each"""
 axis();place('jars',0,0,3.0,1.1);[box(0,y,.34,3.0,.12,.14,T[0]) for y in (-.40,.40)];[box(x,y,.34,.16,.16,.68,T[1]) for x in (-1.45,-.48,.48,1.45) for y in (-.40,.40)]
 for i in range(4):
  x=-1.08+i*.72;c=CL_[i%4];turned(FLAT(x,0,.04),[(0,0),(.14,0),(.33,.42),(.34,.80),(.18,1.16),(.22,1.30),(.15,1.29),(0,1.28)],c,16);turned(FLAT(x,0,1.30),[(.20,0),(.19,.08),(.05,.13),(0,.13)],'e8dcc0',12);bar([(x-.13,-.13,1.36),(x+.13,-.13,1.36)],.03,.03,'a07a38');ball(x,-.34,.84,.055,GR);[ball(x+q,-.335,.74-.04*abs(q)*10,.042,WI) for q in (-.06,0,.06)]
 for x in (-.72,0,.72):turned(FLAT(x,-.72,0),[(0,0),(.10,0),(.20,.22),(.18,.40),(.09,.50),(.12,.58),(0,.57)],pick(CL_),12)
 finish()
def rice_mats():
 """Palasa · new rice drying on round mats, a rake across, a winnowing tray and full baskets beside it"""
 axis();place('mats',0,0,.1)
 for x,y,r in ((-.95,.1,.88),(.95,-.15,.80)):
  turned(FLAT(x,y,0),[(r,0),(r,.06),(r*.93,.07),(r*.90,.04),(0,.04)],lambda i,j:BASK[i%3],26);turned(FLAT(x,y,.05),[(r*.84,0),(r*.60,.07),(r*.25,.10),(0,.10)],pick(['e8d9a0','dfcb8a']),20)
 bar([(-1.6,-.75,.10),(-.6,.55,.22)],.05,.05,BO[0],(0,0,1));bar([(-.82,.72,.14),(-.38,.38,.14)],.07,.07,BO[1],(0,0,1));[wickerbowl(x,y,0,.32,['efe3b4','e8d9a0'],8) for x,y in ((.05,.85),(1.6,.75))];finish()
def fruit_stall():
 """Palasa · river stall under a straw hat: grapes, gourds and greens in wicker, cloths of plum and gold"""
 axis();place('stall',0,0,2.7,1.9);[bar([(x,y,0),(x*.92,y*.92,2.25)],.13,.13,T[0]) for x in (-1.15,1.15) for y in (-.75,.75)];[box(0,y*.92,2.18,2.4,.12,.12,T[1]) for y in (-.75,.75)];[box(x*.92,0,2.18,.12,1.6,.12,T[1]) for x in (-1.15,1.15)]
 hatlet(0,0,2.16,1.95,1.25);legs([(x,y) for x in (-.95,.95) for y in (-.66,-.16)],.76,.12,T);box(0,-.41,.80,2.2,.74,.09,BO[0]);[cloth(-.72+i*.72,.84,.62,.50,c,None,-.80) for i,c in enumerate(('6a2f48','e0b64c','6f8a3a'))]
 for x,y,f in ((-.78,-.56,GRAPE),(-.28,-.52,['d9803a','e09a4a']),(.24,-.56,['7a9a4a','5e7a3a']),(.76,-.52,GRAPE),(-.52,-.20,['e0b64c','d9a03a']),(.50,-.20,['c8553a','b0453a'])):wickerbowl(x,y,.85,.24,f,8)
 for x in (-.6,.0,.6):bar([(x,-.62,2.12),(x,-.62,1.92)],.02,.02,'cdb585');[ball(x+.05*cos(i*2.1)*(1-i/9),-.62+.05*sin(i*2.1)*(1-i/9),1.88-i*.035,.055,pick(GRAPE)) for i in range(8)]
 wickerbowl(1.45,-.95,0,.34,['d9803a','c98a3a'],7);finish()
def flood_drum():
 """Palasa · the river drum: a hide drum on a carved stand under its own straw hat, struck when the water climbs"""
 axis();place('drum',0,0,1.7,1.4);disk(0,0,0,.16,1.15,RV,None,.45,RV[1]);[bar([(x,y,.1),(x*.88,y*.88,2.35)],.13,.13,T[0]) for x in (-.80,.80) for y in (-.55,.55)];[box(x*.90,0,1.05,.13,1.1,.13,T[1]) for x in (-.80,.80)];[box(0,y*.90,2.28,1.6,.11,.11,T[1]) for y in (-.55,.55)]
 turned(lambda u,v,h:(u,h-.52,1.42+v),[(0,0),(.46,0),(.58,.28),(.60,.52),(.58,.76),(.46,1.04),(0,1.04)],lambda i,j:'e8d6b0' if j in (0,5) else '8a3a30',22);[ball(.49*cos(a),-.50,1.42+.49*sin(a),.035,'b5813c') for a in np.arange(0,tau,tau/14)];hatlet(0,0,2.28,1.45,1.05)
 for k in (-1,1):bar([(k*.10-.2,-.80,.18),(k*.30+.2,-.72,.95)],.05,.05,BO[0]);ball(k*.30+.2,-.72,.98,.09,'e8dcc0')
 for i,z in enumerate((.55,.85,1.30,1.62)):box(-.74,-.52,z,.17,.17,.07,'ede3cf')
 finish()
def paper_lamp():
 """Palasa · river lamp: a carved post in a ring of river stones, two paper lanterns under a small straw brim"""
 axis();place('lamp',0,0,.28);disk(0,0,0,.16,.48,RV,None,.35,RV[0]);box(0,0,1.45,.16,.16,2.7,T[0]);[box(0,0,z,.24,.24,.10,T[1]) for z in (.35,2.35)];[ball(.09*(1 if j%2 else -1),-.09,.75+j*.28,.05,WI if j%2 else GR) for j in range(5)];hatlet(0,0,2.72,.78,.55)
 bar([(-.52,0,2.62),(.52,0,2.62)],.08,.08,T[2])
 for k in (-1,1):bar([(k*.46,0,2.60),(k*.46,0,2.42)],.025,.025,'cdb585');turned(FLAT(k*.46,0,1.92),[(.09,0),(.19,.10),(.21,.24),(.18,.40),(.09,.48),(0,.48)],LIT,14);[turned(FLAT(k*.46,0,1.90+z),[(.0,0),(.11,0),(.11,.05),(0,.05)],T[1],10) for z in (-.03,.49)];lamps.append(pt(k*.46,0,2.15))
 fx('glow',0,0,2.2,r=.6);finish()
