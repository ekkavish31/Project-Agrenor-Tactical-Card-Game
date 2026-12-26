"""Palasa's and Vinehollow's town pieces: raised rice barns, the flood post, the raft, the round council house with its six equal doors,
the hot spring and the old shrine (its lore names no god, so nothing here shows one), two forges."""
from town_kit import *
from realm_ura import *
def ricebarn():
 """Palasa · rice barn on stone staddles: no mouse and no flood reaches the floor; the ladder is taken away at night"""
 axis();X=(-3.1,-1.05,1.05,3.1);Y=(-3.9,-1.3,1.3,3.9);Z=1.35;g=(-3.4,3.4,-4.2,4.2);H=4.3
 for x in X:
  for y in Y:turned(FLAT(x,y,0),[(.34,0),(.22,.14),(.19,.88),(.21,.92)],pick(RV),12);turned(FLAT(x,y,.90),[(0,0),(.52,0),(.54,.08),(.32,.22),(0,.24)],pick(RV),16)
 for y in Y:box(0,y,Z-.08,7.4,.28,.28,T[0])
 for x in (-3.3,0,3.3):box(x,0,Z+.10,.26,9.0,.22,T[1])
 place('wall',0,0,7.0,8.6);body(g,Z+.15,H,T[1]);h=H-Z-.2
 for f in 'SENW':
  L=side(g,f);n=round(L/.27)
  for i in range(n):box(-L/2+(i+.5)*L/n,-.03,Z+.2+h/2,L/n-.02,.09,h,pick(LV))
  for z in (Z+.32,H-.12):box(0,-.09,z,L+.20,.20,.20,T[0])
  for x in np.linspace(-L/2+.05,L/2-.05,4 if L>7 else 3):box(x,-.08,Z+.2+h/2,.22,.20,h,T[0])
  for x in np.linspace(-L/2,L/2,7 if L>7 else 5)[1::2]:
   for j in range(4):box(x,-.10,H-.95+j*.16,1.1,.06,.07,'33241a')
  vine(L,H-.12,-.22)
 side(g,'S');planks(0,Z+.42,1.25,1.75,CUT,-.12,5);frame(0,Z+1.30,1.25,1.75,.13,T[1],-.14,.14);ball(.42,-.22,Z+1.25,.06,'b5813c');boardfloor(-1.3,1.3,0,-.95,Z+.22)
 for k in (-1,1):bar([(k*.33,-2.0,0),(k*.33,-.92,Z+.25)],.09,.09,T[2],(1,0,0));bar([(k*1.15,-.85,0),(k*1.15,-.85,Z+.2)],.13,.13,T[0])
 for i in range(5):t=(i+.6)/5.4;box(0,-2.0+1.08*t,(Z+.25)*t,.68,.09,.08,T[2])
 axis();straw(4.75,5.65,2.2,3.9,3.4,H)
 for x,y in ((2.3,-5.0),(2.85,-4.95),(2.55,-5.45)):bag(x,y,0,1.,'d8c08a')
 jar(-2.4,-5.0,0,.95,'a9553a');place('goods',2.55,-5.1,1.2,1.0);place('jar',-2.4,-5.0,.4);finish()
def floodmark():
 """Palasa · the river post: every high water is a white band on it, and the ferrymen read the season from it"""
 axis();disk(0,0,-.9,.16,1.35,RV,None,.6,RV[1]);disk(0,0,.16,.42,.85,RV,None,.5,RV[1]);place('post',0,0,.95);h=5.6;bar([(0,0,.3),(0,0,h)],.40,.40,T[0])
 for i,z in enumerate((.95,1.35,1.95,2.30,2.95,3.60,4.35)):box(0,0,z,.46,.46,.13,'ede3cf');box(0,-.24,z+.20,.10,.04,.10,WI) if i%2 else None
 for j in range(9):ball(.22*(1 if j%2 else -1),-.20,.8+j*.47,.075,WI if j%2 else GR)
 straw(.95,.95,.0,.75,.45,h-.15);bar([(.24,0,h-.8),(1.0,0,h-.7)],.08,.08,T[1]);turned(FLAT(.95,0,h-1.25),[(.10,0),(.17,.12),(.17,.30),(.05,.42)],LIT,10);lamps.append(pt(.95,-.1,h-1.05));fx('glow',.95,0,h-1.05,r=.6);finish()
def raft():
 """Palasa · a grain raft of whole logs, steering oar, sacks and jars under a small straw hat"""
 axis();z=WATER+.06
 for i in range(11):x=-1.75+i*.35;L=rr(3.3,3.7);log_y(x,-L,L,z,.19)
 for y in (-2.6,0,2.6):box(0,y,z+.22,4.0,.20,.14,T[0])
 boardfloor(-1.6,1.6,1.9,-2.3,z+.36)
 for x in (-1.2,1.2):
  for y in (-1.0,1.5):box(x,y,z+1.2,.12,.12,1.7,T[1])
 axis(0,.25);straw(1.75,1.95,.55,.95,1.2,z+2.0,crown=False);axis()
 for x,y in ((-.6,.2),(0,.3),(.6,.1),(-.3,.9),(.4,.9)):bag(x,y,z+.38,1.,'d8c08a')
 jar(-.9,-1.6,z+.38,.8,'a9553a');jar(-.35,-1.8,z+.38,.65,'b8664a');bar([(.5,2.2,z+1.5),(.75,3.6,z+.6),(1.0,4.7,z-.15)],.09,.09,T[2],(1,0,0));box(1.02,4.75,z-.2,.10,.9,.36,T[1]);bar([(-1.7,-2.9,z),(-1.7,-2.9,z+3.4)],.09,.09,T[2]);finish()
def log_y(x,y0,y1,z,r):
 c=pick(T+LV);f=lambda y,k:[(x+k*r*cos(i*tau/10),y,z+k*r*sin(i*tau/10)) for i in range(10)];solid(f(y1,1),f(y0,1),c);face(CUT[0],*f(y0-.006,.78));face(CUT[0],*f(y1+.006,.78)[::-1])
def roundhat(RB,rise,H,wall,rows=13,r0=.35,col=TH,rim=CUT):
 """a round straw hat: bundles in rings over a dark underside; clears a round wall of radius `wall` that is H high"""
 f=lambda r:H+.12+rise*(hat((r-r0)/(RB-r0))-hat((wall-r0)/(RB-r0)));P=lambda r,a,dz=0:(r*cos(a),r*sin(a),f(max(r0,min(RB,r)))+dz)
 e=[r0+(RB-r0)*(i/rows)**.92 for i in range(rows+1)]
 for i in range(rows):
  a,c=e[i],e[i+1];n=max(14,round(tau*c/.30));o=rr(0,1)
  for j in range(48):s,t=j*tau/48,(j+1)*tau/48;face(T[1],P(a,s,-.18),P(a,t,-.18),P(c,t,-.18),P(c,s,-.18))
  for j in range(n):
   s,t=(j+o)*tau/n+.004,(j+o+1)*tau/n-.004;m=(s+t)/2;k=pick(col);last=i==rows-1;th=rr(.12,.17) if not last else rr(.22,.27);lap=c+(.10 if not last else 0)+rr(-.03,.03);q=(t-s)*.2;A=[s,s+q,m,t-q,t]
   U=[P(a,x,h) for x,h in zip(A,(0,.05,.06,.05,0))];D=[P(lap,x,th*h) for x,h in zip(A,(.62,.95,1,.95,.62))];Lw=[(x,y,z-(.15 if not last else .30)) for x,y,z in D]
   for x in range(4):face(k,U[x],D[x],D[x+1],U[x+1]);face(rim[0] if not last else pick(rim),D[x],Lw[x],Lw[x+1],D[x+1])
   face(k,U[0],Lw[0],D[0]);face(k,U[4],D[4],Lw[4])
 return f
def council_palasa():
 """Palasa · the round council house: six equal doors for the six rivers' people, a gallery post at every spoke, a ring of light between two round straw hats; no side is the front"""
 R1=7.3;Z=.62;H=4.5;n=24;axis()
 for r,z0,z1 in ((9.6,0,.21),(9.15,.21,.42),(8.7,.42,Z)):disk(0,0,z0,z1,r,RV,None,1.0,RV[1])
 for r,z in ((9.6,.21),(9.15,.42),(8.7,Z)):
  for i in range(6):   # what a foot stands on: slabs that together fill the ring
   a=i*tau/6;
  for k in range(-8,9):
   w=2*sqrt(max(0,r*r-(abs(k)*1.1+.5)**2));w>1 and deck(0,k*1.1,w,1.12,z)
 doors=[i*tau/6-pi/2 for i in range(6)];A=lambda i:-pi/2+(i+.5)*tau/n
 seg=2*R1*sin(pi/n);S_=R1*cos(pi/n)
 def at(t,r):   # frame with its wall plane at radius r, looking out along angle t (axis() only knows quarter turns)
  k=len(ap.V),len(lamps),len(site['blocks']),len(site['doors']);return t,r,k
 def turn(m):
  t,r,(v,l,_,_)=m;c,s=cos(t+pi/2),sin(t+pi/2)
  for L_,i in ((ap.V,v),(lamps,l)):
   for j in range(i,len(L_)):x,y,z=L_[j];y-=r;L_[j]=(c*x-s*y,s*x+c*y,z)
 for i in range(n):
  t=-pi/2+i*tau/n;isd=i%4==0;m=at(t,S_);axis();body((-seg/2,seg/2,0,.4),Z,H,CL);axis()
  for k in (-1,1):box(k*seg/2,-.04,(Z+H)/2,.24,.26,H-Z,pick(T))
  box(0,-.10,Z+.08,seg+.1,.26,.18,T[1]);box(0,-.10,H-.42,seg+.1,.26,.26,T[0]);vine(seg,H-.42,-.25)
  if isd:leafdoor(0,Z,1.36,2.35);cloth(0,H-.62,.62,.62,['6a2f48','5e7a3a','d9b35a','a9553a','7fa6c2','b8664a'][i//4],'ede3cf',-.30)
  elif i%4==2:louvre(0,Z+1.5,1.05,1.35)
  else:louvre(0,Z+1.5,.72,1.2)
  turn(m)
 for i in range(12):
  t=-pi/2+(i+.5)*tau/12;m=at(t,8.35);axis();cpost(0,0,Z,H-.72,.24);lantern(0,-.32,Z+2.1) if i%2 else None;turn(m);axis();place('post',8.35*cos(t),8.35*sin(t),.22)
 for i in range(12):
  t0,t1=-pi/2+(i+.5)*tau/12,-pi/2+(i+1.5)*tau/12;bar([(8.35*cos(t0),8.35*sin(t0),H-.70),(8.35*cos(t1),8.35*sin(t1),H-.70)],.24,.22,T[0],(0,0,1))
 axis();turned(FLAT(0,0,0),[(R1-.35,Z),(R1-.35,H)],CL,24);low=roundhat(9.9,3.7,H,R1,12,2.7);t=low(3.2)-.05
 turned(FLAT(0,0,t-.6),[(2.95,0),(2.95,2.1)],CL,24);turned(FLAT(0,0,t+.35),[(3.0,0),(3.0,.80)],LIT,24)
 for i in range(24):a=i*tau/24;bar([(3.05*cos(a),3.05*sin(a),t-.2),(3.05*cos(a),3.05*sin(a),t+1.5)],.18,.18,T[i%3])
 turned(FLAT(0,0,t+1.22),[(3.02,0),(3.16,.02),(3.16,.24),(3.0,.26)],T[0],24);top=roundhat(4.5,2.7,t+1.45,3.0,8,.25);z=top(.3)
 turned(FLAT(0,0,z-.15),[(.62,0),(.66,.20),(.50,.34),(.44,.60),(.52,.72),(.30,.86),(.16,1.3),(.24,1.42),(.10,1.62),(0,1.7)],lambda i,j:TH[j%5] if j<4 else WI,18)
 for i in range(6):a=doors[i];lamps.append(pt(3.3*cos(a),3.3*sin(a),t+.8))
 for a in range(16):w=2*pi*R1/16;t=a*tau/16;place('wall',(R1-.3)*cos(t),(R1-.3)*sin(t),1.5)
 place('wall',0,0,9.6,9.6);trigger('main',0,-R1-.75)
 fx('smoke',0,0,z+1.9,r=.3);axis();finish()
def hotspring():
 """Vinehollow · the warm spring: mossy boulders round the pool, a bathing deck, wash tubs and drying cloths; steam lies on the water day and night"""
 axis();RX,RZ=10.2,7.2;n=58
 for i in range(n):
  a=i*tau/n
  if abs((a-3*pi/2+pi)%tau-pi)<.30 or abs((a-pi/2+pi)%tau-pi)<.16:continue
  for o,s in ((0,1.),(.62,.62)):
   if o and i%3==1:continue
   r=rr(.42,.72)*s;x,y=(RX+o+rr(-.15,.15))*cos(a),(RZ+o+rr(-.15,.15))*sin(a);turned(lambda u,v,h,x=x,y=y,q=rr(.85,1.2):(x+u*q,y+v,h-.22*s),[(r*.8,-.55),(r,0),(r*.94,r*.42),(r*.64,r*.78),(r*.25,r*.92),(0,r*.93)],pick(RV),11)
   if rr(0,1)<.6:turned(lambda u,v,h,x=x,y=y:(x+u*1.1,y+v,h+r*.66-.22*s),[(r*.72,-.05),(r*.6,.10),(r*.25,.17),(0,.18)],pick(MOSS),10)
 for i in range(16):a=i*tau/16;place('rim',(RX+.2)*cos(a),(RZ+.2)*sin(a),.62) if i not in (12,4) else None
 for k in (-1,0,1):paving(-3.0,3.0,-RZ-1.0+.42*(k+1),-RZ-.6+.42*(k+1),.10-.14*(k+1),RV,.7,.5)
 deckw=2.6;boardfloor(-deckw,deckw,RZ-2.6,RZ+1.0,.16);deck(0,RZ-.8,2*deckw,3.6,.16)
 for x in (-2.4,0,2.4):
  for y in (RZ-2.4,RZ+.7):turned(FLAT(x,y,-1.2),[(.14,0),(.13,1.4)],T[0],10)
 for x in (-2.45,2.45):cpost(x,RZ-2.4,.16,2.5,.18);cpost(x,RZ+.8,.16,2.5,.18);crossrail_y(x,RZ-2.3,RZ+.7,.16)
 axis(0,RZ-.8,1);straw(2.25,3.35,1.4,1.35,1.65,2.45);axis()
 tub(1.7,RZ+.2,r=.34);tub(-1.7,RZ+.1,r=.34);bar([(-2.4,RZ-2.4,1.9),(2.4,RZ-2.4,1.9)],.05,.05,T[1])
 for x,c in ((-1.3,'ede3cf'),(-.3,'6a2f48'),(.8,'ede3cf')):axis(x,RZ-2.4,0);cloth(0,1.88,.7,.85,c,None,-.02)
 axis()
 for x,y in ((-5.5,1.5),(-2.4,-2.6),(2.8,-2.0),(5.8,1.8),(0,1.2)):fx('smoke',x,y,.05,r=.75)
 for x,y,s in ((-6.8,-3.0,1.),(7.0,-2.6,.8),(6.4,3.6,.9)):turned(FLAT(x,y,-1.0),[(1.0*s,0),(.95*s,.6*s),(.7*s,.95*s),(.3*s,1.1*s),(0,1.12*s)],pick(RV),13);turned(FLAT(x,y,-1.0+.93*s),[(.66*s,0),(.45*s,.12),(0,.24)],pick(MOSS),12)
 finish()
def crossrail_y(x,a,c,Z):s=shift(x,(a+c)/2,1);crossrail(-(c-a)/2,(c-a)/2,Z);axis(*s)
def shrine():
 """Vinehollow · the old shrine over the spring: four carved posts and a mossy straw hat above a spring stone; what it was built for nobody writes down"""
 axis();Z=.74
 for s,z in ((7.4,.25),(6.6,.50),(5.8,Z)):paving(-s/2,s/2,-s/2,s/2,z,RV,.7,.27);deck(0,0,s,s,z)
 for f in 'SENW':L=side((-2.9,2.9,-2.9,2.9),f);[pebble(rr(-L/2,L/2),-.03,rr(.55,.74),rr(.14,.30),.07,pick(MOSS)) for _ in range(9)]
 axis();H=3.6
 for i in (-1,1):
  for j in (-1,1):cpost(i*2.1,j*2.1,Z,H,.30);place('post',i*2.1,j*2.1,.30)
 for f in 'SENW':L=side((-2.1,2.1,-2.1,2.1),f);box(0,0,H-.02,L+.7,.26,.26,T[0]);vine(L,H-.30,-.16)
 for f in 'ENW':side((-2.1,2.1,-2.1,2.1),f);crossrail(-1.95,1.95,Z)
 axis();straw(3.75,3.75,.55,2.7,2.1,H,VT)
 turned(FLAT(0,.3,Z),[(1.0,0),(.94,.12),(.70,.20),(.62,.62),(.86,.80),(.92,.98),(.80,1.0),(.72,.86),(0,.84)],lambda i,j:RV[(i+j)%4],20);turned(FLAT(0,.3,Z+.92),[(.74,0),(0,0)],'3f7f86',20);place('basin',0,.3,.95)
 for k in (-1,1):jar(k*1.4,.9,Z,.8,'a9553a');turned(FLAT(k*1.25,-1.1,Z),[(.22,0),(.20,.05),(.09,.10),(.08,.62),(.20,.70),(.22,.80),(0,.78)],RV[1],12);ball(k*1.25,-1.1,Z+.90,.10,LIT);lamps.append(pt(k*1.25,-1.2,Z+.95));fx('glow',k*1.25,-1.1,Z+.95,r=.5)
 fx('smoke',0,.3,Z+1.1,r=.4);axis()
 for x,y in ((-3.3,-3.4),(3.4,-3.2),(3.3,3.4),(-3.4,3.2)):turned(FLAT(x,y,0),[(.42,0),(.40,.25),(.22,.44),(0,.48)],pick(RV),11);turned(FLAT(x,y,.36),[(.30,0),(.16,.12),(0,.15)],pick(MOSS),10)
 finish()
def forge_(town):
 b=(-3.6,1.0,-2.6,2.6);Z,H=.60,3.6;P=TH if town=='palasa' else VT
 clay(b,Z,H,{'S':[0],'N':[0],'W':[0]},{'S':[1.3],'N':[-1.2,1.2],'W':[-1.3,1.3]});place('wall',-1.3,0,4.9,5.5);side(b,'S');leafdoor(-1.1,Z);riversteps(-1.1,Z+.15,-.1);trigger('main',-1.1,-1.5)
 axis(-1.3,0,0);top=straw(3.35,3.75,1.0,3.2,2.3,H,P);axis();jarpot(-2.6,1.3,top(-1.3,1.3));h=3.0;q=(1.1,6.4,-2.3,2.3);axis();paving(1.05,6.6,-2.6,2.5,.12,RV,.7)
 for x in (3.9,6.3):cpost(x,-2.2,.10,h,.22);place('post',x,-2.2,.22)
 for x in (3.9,6.3):box(x,2.2,h/2,.24,.24,h,T[0])
 for y in (-2.2,2.2):box(3.8,y,h-.02,5.4,.24,.24,T[0])
 side(q,'N');rivers(5.3,0,1.0,RV)
 for i in range(18):box(-2.6+i*.30,.03,1.95,.27,.09,1.9,pick(LV))
 place('wall',0,0,5.4,.4);axis(3.85,0,1);v=straw(3.05,3.35,1.6,1.7,2.2,h,P);axis();smithy(5.0,1.4,RV,h+2.6);place('hearth',5.0,1.4,2.1,1.4)
 return b,q
def forge_palasa():
 """Palasa · the small smith: red clay house and an open hearth under a second straw hat, sickles, ploughshares and boat nails"""
 b,q=forge_('palasa');anvil(3.7,-.5);place('anvil',3.7,-.5,.42);tub(5.8,-.6);place('tub',5.8,-.6,.42);axis(2.4,2.2,0);tools(1.9,1.95);axis();floodpost(1.35,-2.55);jar(-3.1,-3.0,0,.9,'a9553a');side(b,'S');lantern(.25,-.34,2.6);finish()
def forge_vinehollow():
 """Vinehollow · the cooper: casks for the winery, iron hoops heated at the hearth, staves drying under a moss-dulled hat"""
 b,q=forge_('vinehollow');cask(3.6,-.5);place('cask',3.6,-.5,.45);cask(4.5,-1.0,0,1.1);place('cask',4.5,-1.0,.5);cask(5.7,-1.2);place('cask',5.7,-1.2,.45);tub(2.3,.9);axis(2.4,2.2,0);tools(1.9,1.95);axis()
 for i in range(3):bar([(1.42+i*.04,-1.4+.42*cos(a),.6+.42*sin(a)) for a in np.linspace(0,tau,17)],.05,.03,STEEL,(1,0,0))
 for i in range(7):bar([(1.9+i*.13,-2.9,0),(1.9+i*.13,-2.35,2.1)],.09,.04,pick(CUT))
 mossy(b,20);side(b,'S');lantern(.25,-.34,2.6);finish()
from goods_ura import *   # the street goods of the landings and yards
