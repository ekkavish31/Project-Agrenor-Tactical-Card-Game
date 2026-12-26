"""Haven's wider choice of homes (24 Dec 2026 · user: the houses outside Talchor look bland, nothing sets one apart from the next).
The realm's locked parts stay (lime-wash between dark quoins, stepped gables with dark coping, plain slates, tall white windows, twin stacks);
each home has its own shape, wash and slate tone, shutter paint and the things of its owner's trade."""
from realm_pal import *
import realm_pal as N
WASH={'white':'f1eee6','cream':'f3e3bd','sea':'cfdde2','shell':'eecfbe','stone':'d9d3c4'}
SLATE={'blue':('586b80 62768a 4f6175 6c8196 5d7084','4b5c6e 586b80 667a8f 3d4b5a'),'slate':('4d555e 58616b 434b53 656f79 525b64','3d454d 4d555e 58616b 2f363d'),'green':('587178 637d84 4d656c 708a91 5d767d','495e65 587178 637d84 3b4c52'),'violet':('5d667d 687189 525b70 757e97 626b82','4d566a 5d667d 687189 3f4656')}
def coat(wash,slate_,shut):
 N.W=lime(WASH[wash])[0];slates(*SLATE[slate_]);BL[:]=paint(*shut);return N.W
def footprint(*bs):
 axis()
 for x0,x1,y0,y1 in bs:place('wall',(x0+x1)/2,(y0+y1)/2,x1-x0+.3,y1-y0+.3)
def coil(x,y,z,r=.32,c='c9ad74'):
 """a coil of rope lying flat"""
 for i in range(3):turned(FLAT(x,y,z+i*.11),[(r*.45,0),(r*.9,0),(r,.055),(r*.9,.11),(r*.45,.11)],c,18)
def boat(x,y,L,c,a=0):
 """a rowing boat keel up on two trestles"""
 s=shift(x,y,a)
 for k in (-1,1):
  box(0,k*L*.28,.52,1.0,.10,.08,SH[1])
  for e in (-1,1):bar([(e*.42,k*L*.28,.52),(e*.52,k*L*.28,0)],.07,.07,SH[2],(0,1,0))
 drift(0,0,.58,.52,L/2,.46,c);turned(lambda u,v,q:(u*.55,v*L/2*1.03,.55+q),[(.90,0),(1,0),(1,.08),(.90,.08)],WT,16);bar([(0,-L*.44,.78),(0,0,1.07),(0,L*.44,.78)],.06,.07,WT,(1,0,0));axis(*s);place('prop',x,y,1.1 if a%2==0 else L,L if a%2==0 else 1.1)
def pal_row():
 """Palfren · three narrow homes in one row, each family its own wash, height and door, three stepped gables to the street"""
 F=(.62,3.15,5.5)
 for (y0,y1),wash,sl,sh,H,n,dx in (((-4.8,-1.7),'cream','blue',('5c7c99','547390','6585a2'),5.6,2,-.6),((-1.7,1.6),'sea','slate',('a8483c','9c4036','b35246'),7.7,3,.65),((1.6,4.7),'shell','green',('4f7a68','578472','477060'),5.0,2,.6)):
  coat(wash,sl,sh);b=(-2.7,2.3,y0,y1);footprint(b);D=-dx*1.1
  lime_house(b,F[:n],H,{'E':[(D,0)]+[(x,i) for i in range(1,n) for x in (-.75,.75)],'W':[-.7,.7],**({'S':[-1.4,1.0]} if y0<-4 else {'N':[-1.0,1.4]} if y1>4 else {})},{'E':[(dx-.6,dx+.6)]})
  p=slate_roof(b,H,1,1.40,.02);t=p.height(1,0,0);stacks(p,.0,1.3 if n==3 else -1.2,.8,1);stepgable(b,'E',H,t,4 if n==2 else 5,True,n==3);stepgable(b,'W',H,t,4 if n==2 else 5);side(b,'E');housedoor(dx)
  if n==3:trigger('main',dx,-.62);hoist(H+2.08,F[1]+2.6,0,1.30,False)
  lantern(dx-1.04 if dx>0 else dx+1.04,-.34,2.35)
 finish()
def pal_fisher():
 """Palfren · a fisher's cottage: one storey and an attic, sea-blue wash, broad side to the street, boat on its trestles, fish drying under the eave"""
 coat('sea','green',('d08a3a','c67f30','da9646'));b=(-2.6,1.9,-3.7,3.1);F=(.62,);H=3.35;footprint(b)
 lime_house(b,F,H,{'S':[-1.2,1.2],'E':[-2.5,-1.1,2.1],'N':[-1.2,1.2],'W':[-2.2,0,2.2]},{'E':[(-.1,1.1)]});p=slate_roof(b,H,0,1.30);t=p.height(1,0,0);stacks(p,-1.0,1.6,.8);stepgable(b,'S',H,t,5);stepgable(b,'N',H,t,5)
 c=(.3,1.9,-1.1,1.1);body(c,H-.1,H+1.15,N.W);v=slate_roof((-.8,1.9,-1.1,1.1),H+1.15,1,1.2,.2);stepgable(c,'E',H+1.15,v.height(1,0,0)-.1,3,False);side(b,'E');tall(0,H+.55,.60,.9)
 side(b,'E');housedoor(.5);trigger('main',.5,-.62);lantern(-.45,-.34,2.35);bar([(1.45,-.40,2.75),(3.0,-.40,2.75)],.07,.07,SH[1])
 for k in (1.5,2.95):bar([(k,-.02,2.75),(k,-.40,2.75)],.06,.06,SH[1],(1,0,0))
 for i in range(6):
  x=1.62+i*.24;solid(*[[(x+u,-.40+d,2.70-v) for u,v in ((0,0),(.07,.16),(.05,.38),(.09,.52),(-.09,.52),(-.05,.38),(-.07,.16))] for d in (.02,-.02)],pick(['b9c4c8','a3b0b6','cdd5d6']))
 crates(2.35,-.42,0,3,.5);axis();boat(3.0,-2.2,2.6,paint('c8553a')[0]);coil(2.4,2.75,0);finish()
def pal_ropemaker():
 """Palfren · a ropemaker's home: a slim gabled house of cream wash and a long low rope-walk beside it, open to the street between stone piers, coils and hemp"""
 coat('cream','violet',('5f8a7c','679486','568072'));a=(-2.4,1.9,-4.5,-1.3);w=(-2.4,1.1,-1.3,4.5);F=(.62,3.15,5.5);H=7.7;footprint(a);place('wall',-2.2,1.6,.5,5.8);place('wall',-.65,4.35,3.5,.4)
 lime_house(a,F,H,{'S':[-1.1,.0,1.1],'E':[(-.85,0),(-.8,1),(.8,1),(-.8,2),(.8,2)],'N':[(-.6,2),(.8,2)],'W':[-.8,.8]},{'E':[(.05,1.25)]});p=slate_roof(a,H,1,1.45);t=p.height(1,0,0);stacks(p,.0,-1.2,.8,2);stepgable(a,'E',H,t,5,True,True);stepgable(a,'W',H,t,5)
 side(a,'E');housedoor(.65);trigger('main',.65,-.62);lantern(-.25,-.34,2.35);hoist(H+2.08,F[1]+3.6,0,1.30,False)
 axis();core(-2.2,1.6,1.6,.4,5.8,3.2,N.W);core(-.65,4.3,1.6,3.5,.4,3.2,N.W);L=side(w,'N');courses(L,0,.62,.31,.62,ST,[],.24,-.05);quoins(L,.62,3.2,ST,.40,.40,.24,.13);tall(0,2.0)
 L=side(w,'W');courses(L,0,.62,.31,.62,ST,[],.24,-.05);[tall(x,2.0) for x in (-1.8,0,1.8)]
 L=side(w,'E');xs=(-2.65,-.75,1.05,2.65)
 for x in xs:
  for j in range(7):box(x,.18,.2+j*.40,.44 if j%2 else .38,.44 if j%2 else .38,.385,pick(ST))
 box(0,.18,2.98,L,.40,.40,SH[0]);box(0,1.7,.04,L-.2,3.2,.08,CP[0]);p=slate_roof(w,3.2,0,1.05,.30,-.05);stepgable(w,'N',3.2,p.height(1,0,0),4)
 side(w,'E')
 for z in (1.0,1.35,1.7):bar([(-2.6,.9,z),(-.8,.98,z-.10),(.9,.98,z-.10),(2.6,.9,z)],.07,.07,'c9ad74')
 for x in (-1.7,.15,1.85):box(x,.95,.85,.14,.5,1.7,SH[1])
 for x,y in ((-1.9,-.45),(-1.1,-.42),(.2,-.45)):coil(x,y,0)
 coil(-1.5,-.44,.33,.28);turned(FLAT(1.7,-.5,0),[(.36,0),(.46,.4),(.36,.8),(0,.95)],lambda i,j:'e0c98e' if i%2 else 'd4bc7e',14);finish()
def pal_lookout():
 """Palfren · a harbour pilot's home: four storeys on a tiny plot, white wash and blue-red door, a railed platform with a lamp behind the gable, a low kitchen wing"""
 coat('white','slate',('a8483c','9c4036','b35246'));a=(-1.9,1.9,-3.2,.4);w=(-1.9,1.4,.4,3.4);F=(.62,3.15,5.5,7.8);H=10.0;footprint(a,w)
 lime_house(a,F,H,{'S':[-.85,.85],'E':[(-.95,0)]+[(x,i) for i in (1,2,3) for x in (-.85,.85)],'N':[(0,2),(0,3)],'W':[-.85,.85]},{'E':[(-.05,1.15)]});p=slate_roof(a,H,1,1.45);t=p.height(1,0,0);stacks(p,0,-1.1,.7,1);stepgable(a,'E',H,t,5);stepgable(a,'W',H,t,5)
 lime_house(w,F[:1],3.3,{'E':[-.7,.7],'N':[-.7,.7],'W':[0]});p=slate_roof(w,3.3,0,1.2);stepgable(w,'N',3.3,p.height(1,0,0),4)
 side(a,'E');housedoor(.55);trigger('main',.55,-.62);lantern(1.45,-.34,2.35);anchor(0,F[1]+1.35,.42);box(0,-.55,F[3]+.05,3.3,1.1,.12,SH[0])
 for k in (-1.3,0,1.3):bar([(k,-.05,F[3]-.75),(k,-.95,F[3])],.12,.12,SH[1],(1,0,0))
 for z in (.55,.95):bar([(-1.6,-1.05,F[3]+z),(1.6,-1.05,F[3]+z)],.05,.05,IRON);[bar([(k*1.6,-1.05,F[3]+z),(k*1.6,-.05,F[3]+z)],.05,.05,IRON,(1,0,0)) for k in (-1,1)]
 for x in np.linspace(-1.6,1.6,6):bar([(x,-1.05,F[3]+.1),(x,-1.05,F[3]+.97)],.05,.05,IRON)
 lantern(1.6,-1.05,F[3]+1.25);axis();coil(1.9,2.6,0);finish()
# ================================================================ more trades (26 Dec 2026 · user: more kinds of buildings and windows, the town's theme kept)
def canvas(x,L,z,dep,cols):
 """striped sailcloth awning on iron arms"""
 n=max(4,round(L/.28))
 for i in range(n):
  a,c=[x-L/2+(i+e)*L/n for e in (0,1)];col=cols[i%len(cols)];Q=lambda u,t:(u,-.08-dep*t,z-.45*dep*t-.05*sin(pi*t))
  for s,e in ((0,.5),(.5,1)):face(col,Q(a,e),Q(c,e),Q(c,s),Q(a,s));face(col,*[(q[0],q[1],q[2]-.03) for q in (Q(a,s),Q(c,s),Q(c,e),Q(a,e))])
  y,h=Q(a,1)[1:];solid(*[[(a,y+k,h),(a,y+k,h-.18),(c,y+k,h-.18),(c,y+k,h)] for k in (.015,-.015)],col)
 for k in (-1,1):u=x+k*(L/2-.05);bar([(u,-.05,z-.87),(u,-dep-.06,z-.50*dep)],.05,.05,IRON,(1,0,0))
def bundle(x,y,z,c,n=5):
 """herbs hung heads down"""
 bar([(x,y,z),(x,y,z-.16)],.02,.02,'cdb585')
 for i in range(n):a=i*tau/n;bar([(x,y,z-.12),(x+.09*cos(a),y+.09*sin(a),z-.42)],.045,.045,c)
def crossgable(b,x,w,H,h,pitch=1.2,steps=3,k=None,door=False,back=2.4):
 """a stepped wall dormer standing on the street wall (face E) at x along it"""
 y=(b[2]+b[3])/2+x;c=(b[1]-1.9,b[1],y-w/2,y+w/2);body(c,H-.1,H+h,N.W);v=slate_roof((b[1]-back,b[1],y-w/2,y+w/2),H+h,1,pitch,.2);stepgable(c,'E',H+h,v.height(1,0,0)-.1,steps,False);side(b,'E')
 if door:loading(x,H+.02,.92,1.45)
 else:tall(x,H+h*.52,.60,min(1.0,h*.8),k is None,k)
def pal_chandler():
 """Palfren · ship's chandler: shop windows either side of the door under striped sailcloth, sail loft above with two stepped dormers, a wheel for a sign"""
 coat('cream','slate',('3f6a78','3a626f','487684'));b=(-2.7,2.0,-3.9,3.9);F=(.62,3.15);H=5.45;footprint(b)
 lime_house(b,F,H,{'S':[-1.4,0,1.4],'N':[-1.4,0,1.4],'W':[-2.6,-.9,.9,2.6],'E':[(-2.9,1),(-1.45,1),(0,1),(1.45,1),(2.9,1)]},{'E':[(-.6,.6)]});p=slate_roof(b,H,0,1.35);t=p.height(1,0,0);stacks(p,-1.0,2.2,.8);stepgable(b,'S',H,t,5);stepgable(b,'N',H,t,5)
 for x in (-1.95,1.95):crossgable(b,x,2.1,H,1.35)
 side(b,'E');housedoor(0,1.0,2.05);trigger('main',0,-.62)
 for x in (-2.15,2.15):shelfwindow(x,1.72,1.75,1.35,WT,CP[0]);canvas(x,2.35,2.95,.95,['3f6a78','f1eadb'])
 lantern(-.88,-.34,2.35);bar([(0,-.02,3.55),(0,-.80,3.55)],.08,.08,IRON,(1,0,0));s=shift(0,-.62,1);ring(0,3.05,.32,.08,SH[1],0,18,.08);disc(0,3.05,.09,BRASS,0,.12);[bar([(.08*cos(a),0,3.05+.08*sin(a)),(.48*cos(a),0,3.05+.48*sin(a))],.05,.05,SH[0],(0,1,0)) for a in np.arange(0,tau,pi/4)];axis(*s)
 coil(-1.0,-.52,0);cask(3.45,-.55,0,.8);crates(-3.5,-.45,0,3,.5);finish()
def pal_apothecary():
 """Palfren · apothecary: a tall shell-washed gable with two glazed bays, jars in the shop window, a glass lean-to where the herbs grow, bundles drying"""
 coat('shell','green',('4f7a68','578472','477060'));b=(-2.6,1.9,-4.1,1.1);g=(-2.2,1.6,1.1,4.1);F=(.62,3.15,5.5);H=7.7;footprint(b,g)
 lime_house(b,F,H,{'E':[(-1.25,1),(1.25,1),(-1.45,2),(0,2),(1.45,2)],'S':[-1.2,1.2],'W':[-1.5,0,1.5],'N':[(-1.0,2),(1.0,2)]},{'E':[(.45,1.65)]});p=slate_roof(b,H,1,1.40);t=p.height(1,0,0);stacks(p,-1.1,-.9,.8);stepgable(b,'E',H,t,5);stepgable(b,'W',H,t,5)
 side(b,'E');housedoor(1.05);trigger('main',1.05,-.62);shelfwindow(-1.0,1.70,1.95,1.40,WT,CP[0]);lantern(.22,-.34,2.4)
 bar([(-1.9,-.42,2.92),(-.1,-.42,2.92)],.05,.05,SH[1]);[bar([(x,-.02,2.92),(x,-.42,2.92)],.05,.05,SH[1],(1,0,0)) for x in (-1.85,-.15)];[bundle(-1.65+i*.33,-.42,2.90,['6f8f5a','8aa06a','9a7fae','5f7d4a','c0a34e'][i]) for i in range(5)]
 # the glasshouse: white bars on a stone foot, a glass slope under thin ribs
 for f,L0 in (('E',3.0),('N',3.8),('W',3.0)):
  L=side(g,f);courses(L,0,.75,.31,.62,ST,[],.24,-.05);box(0,-.08,.80,L+.2,.30,.10,CP[0]);n=round(L/.62)
  for i in range(n+1):box(-L/2+i*L/n,-.05,1.70,.08,.10,1.75,WT)
  for z in (.92,1.70,2.55):box(0,-.05,z,L,.10,.08,WT)
  box(0,.03,1.70,L-.05,.04,1.6,'dfe9c9');[puffs(-L/2+(i+.5)*L/9,1.05+.35*(i%3)) for i in range(9)]
 axis();y0,y1=1.1,4.25;x0,x1=-2.35,1.75
 solid([(x0,y0,3.55),(x0,y1,2.55),(x1,y1,2.55),(x1,y0,3.55)][::-1],[(x0,y0,3.62),(x0,y1,2.62),(x1,y1,2.62),(x1,y0,3.62)][::-1],'cfe0d4')
 for x in np.linspace(x0,x1,8):bar([(x,y0,3.65),(x,y1+.05,2.64)],.07,.07,WT,(1,0,0))
 for q in (.33,.66,1):box((x0+x1)/2,y0+(y1-y0)*q,3.64-q,x1-x0,.06,.05,WT)
 side(g,'E');[turned(FLAT(x,-.48,0),[(.15,0),(.23,.32),(.25,.36),(0,.32)],'b0653a',12) or puffy(x,-.48,.52,.21,c) for x,c in ((-1.0,'8aa06a'),(-.45,'9a7fae'),(.85,'6f8f5a'))];finish()
def puffy(x,y,z,r,c):
 for i in range(5):a=i*tau/5;ball(x+r*.55*cos(a),y+r*.55*sin(a),z+.05*(i%2),r*.62,c)
def puffs(x,z):ball(x,-.01,z,.16,pick(['5f7d45','6f8c4e','7f9a5a']))
def pal_broker():
 """Palfren · broker's counting house: one broad front of three storeys with two stepped gables, a cart passage in the middle, bays for watching the quay, brass scales over the arch"""
 coat('stone','blue',('7a3a3e','703438','854348'));b=(-2.7,2.1,-4.5,4.5);F=(.62,3.15,5.5);H=7.7;footprint(b)
 lime_house(b,F,H,{'E':[(-3.55,0),(3.6,0),(-3.5,1),(-1.35,1),(1.35,1),(3.5,1)]+[(x,2) for x in (-3.35,-2.25,-1.15,1.15,2.25,3.35)],'S':[-1.4,0,1.4],'N':[-1.4,0,1.4],'W':[-3.3,-1.1,1.1,3.3]},{'E':[(-1.3,1.3),(1.75,2.95)]})
 for q in (-1,1):
  c=(-2.7,2.1,min(0,q*4.5),max(0,q*4.5));p=slate_roof(c,H,1,1.40);t=p.height(1,0,0);stepgable(c,'E',H,t,5,True,q>0);stepgable(c,'W',H,t,5);middle(c,1);stacks(p,-q*.9,-1.3,.8,1)
 axis();box(-.3,0,H+.10,4.6,.5,.24,CP[1]);side(b,'E');bigarch(0,2.1,2.62);housedoor(2.35);trigger('main',2.35,-.62);lantern(1.36,-.34,2.35);lantern(-1.55,-.34,2.35)
 box(0,-.10,4.5,1.5,.14,1.3,BL[1]);frame(0,4.5,1.5,1.3,.10,CP[0],-.12,.18);box(0,-.22,4.75,1.0,.05,.06,BRASS);box(0,-.22,4.5,.06,.05,.85,BRASS);[turned(FRONT(k*.42,-.20,4.35),[(0,0),(.20,0),(.16,.08),(0,.10)],BRASS,14) for k in (-1,1)];[bar([(k*.45,-.22,4.73),(k*.42,-.22,4.38)],.025,.025,BRASS) for k in (-1,1)]
 for x in (-2.25,2.25):anchor(x,F[1]-.45,.30)
 crates(-2.6,-.45,0,3,.52);finish()
def pal_smokehouse():
 """Palfren · smokehouse: a low sea-washed home and a tarred smoke tower with slatted vents, herring on racks under the eave, split wood by the door"""
 coat('sea','slate',('c67f30','d08a3a','da9646'));a=(-2.6,1.9,-4.4,1.0);t_=(-2.2,1.5,1.0,4.3);F=(.62,);H=3.35;HT=6.3;footprint(a,t_)
 lime_house(a,F,H,{'S':[-1.2,1.2],'E':[-1.9,-.4],'W':[-1.6,0,1.6]},{'E':[(.65,1.85)]});p=slate_roof(a,H,0,1.30);stacks(p,-.9,-1.2,.8,1);stepgable(a,'S',H,p.height(1,0,0),5);side(a,'E');housedoor(1.25);trigger('main',1.25,-.62);lantern(.26,-.34,2.35)
 lime_house(t_,F,3.6,{'N':[0],'W':[0]},{'E':[(-.75,.75)]},corner=True);body((-2.15,1.45,1.05,4.25),3.6,HT,SH[2]);TAR=timber('3a332d','443b33','2f2924')
 for f in 'SENW':
  L=side(t_,f);n=round(L/.24);box(0,-.08,3.62,L+.2,.26,.16,SH[0])
  if f!='S':
   for i in range(n):box(-L/2+(i+.5)*L/n,.0,4.95,L/n-.02,.10,2.6,pick(TAR))
  for j in range(5):box(0,-.10,5.05+j*.21,L*.52,.10,.10,TAR[1],0);box(0,-.05,5.15+j*.21,L*.50,.04,.08,'140f0c')
  for k in (-1,1):box(k*L*.29,-.11,5.47,.12,.12,1.25,SH[1])
 q=slate_roof(t_,HT,1,1.05,.34,-.30);middle(t_,1)
 for f in 'EW':L=side(t_,f);infill(L,HT,under(q,0,.10),TAR[0])
 middle(t_,1);z=q.height(1,0,0);[box(0,k*.7,z+.25,.70,.75,.75,TAR[1]) or box(0,k*.7,z+.70,.95,1.0,.12,CP[0]) for k in (-1,1)];fx('smoke',0,0,z+.9,r=.5)
 side(t_,'E');bigarch(0,1.4,2.45,TAR);side(a,'E');bar([(-2.6,-.42,2.92),(.05,-.42,2.92)],.07,.07,SH[1]);[bar([(k,-.02,2.92),(k,-.42,2.92)],.06,.06,SH[1],(1,0,0)) for k in (-2.55,0)]
 for i in range(10):
  x=-2.42+i*.255;solid(*[[(x+u,-.42+d,2.87-v) for u,v in ((0,0),(.07,.16),(.05,.38),(.09,.52),(-.09,.52),(-.05,.38),(-.07,.16))] for d in (.02,-.02)],pick(['c08a4a','b07a3e','cf9c5c']))
 side(t_,'E')
 for i in range(4):
  for j in range(5-i):x=1.02+j*.21+i*.10;turned(FRONT(x,-.12,.12+i*.19),[(0,0),(.10,0),(.10,.55),(0,.55)],pick(['a5794a','8f683f','b78a58']),8) if x<1.95 else None
 cask(-1.25,-.55,0,.8);finish()
