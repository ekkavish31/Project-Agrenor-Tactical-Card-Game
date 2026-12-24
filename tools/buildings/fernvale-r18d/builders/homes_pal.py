"""Haven's wider choice of homes (24 Dec 2026 · user: the houses outside Talchor look bland, nothing sets one apart from the next).
The realm's locked parts stay (lime-wash between dark quoins, stepped gables with dark coping, plain slates, tall white windows, twin stacks);
each home has its own shape, wash and slate tone, shutter paint and the things of its owner's trade."""
from realm_pal import *
import realm_pal as N
WASH={'white':'f1eee6','cream':'f3e3bd','sea':'cfdde2','shell':'eecfbe','stone':'d9d3c4'}
SLATE={'blue':('586b80 62768a 4f6175 6c8196 5d7084','4b5c6e 586b80 667a8f 3d4b5a'),'slate':('4d555e 58616b 434b53 656f79 525b64','3d454d 4d555e 58616b 2f363d'),'green':('5a736c 657f78 4f675f 728d85 5f7972','4a605a 5a736c 657f78 3b4d48'),'violet':('65647c 706f88 5a596f 7d7c96 6a6982','53526a 65647c 706f88 434256')}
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
  lantern(dx-.95 if dx>0 else dx+.95,-.34,2.35)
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
