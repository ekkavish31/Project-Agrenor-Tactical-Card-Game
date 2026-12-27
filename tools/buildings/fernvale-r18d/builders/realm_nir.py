"""Nirtal · Nirasa · R20"""
from realm_kit import *
from windows import kind,plate,trough,propped,baybox,hoop
import nuance_realms as nr
SA=stone('8c8a72','98967e','a3a189','85836b');GR=paint('b4dccf','bde3d6','abd4c6','c4e8dc');WH=paint('ece9dc','e4e0d0','f1eee2');DECK=timber('8f7756','9b8261','846d4e');IR='37433f'
slates('628f8a 6c9b94 5a8581 76a59d 679690','5f8b85 6c9990 7aa99c 456963')
W=WH[0]
# the long window's relatives (windows.py says who wears them): same white trim, brass and shingles; w = the width the wall leaves
def bow(x,z,w):
 """a glazed bay, shingled like the roof"""
 w=min(w,2.0)+.16;baybox(x,z+.02,w,1.34,.50,GR[2],W,lambda a,h,n=None:(pane(0,-.10,a,h*.72,-.02,n or max(3,round(a/.42)),1,W,.05),pane(0,h*.38,a,h*.20,-.02,(n or max(3,round(a/.42)))*2,1,W,.04),box(0,-.05,h*.24,a,.07,.07,W)),ap.red,W,.24)
def portlight(x,z,w):
 """big brass portholes instead of a long pane"""
 n=2 if w>1.75 else 1
 for i in range(n):u=x+(i-(n-1)/2)*1.08;disc(u,z,.42,LIT,-.10);ring(u,z,.40,.13,W,-.15,22,.14);ring(u,z,.38,.06,BRASS,-.23,22,.05);box(u,-.15,z,.80,.05,.05,W);box(u,-.15,z,.05,.05,.80,W);[ball(u+.465*cos(a),-.24,z+.465*sin(a),.03,BRASS) for a in np.arange(.4,6.6,1.05)]
def sash(x,z,w):
 """a rank of tall narrow sashes under one board"""
 n=max(2,round(w/.62));e=w/n
 for i in range(n):u=x-w/2+(i+.5)*e;pane(u,z+.02,e-.20,1.16,-.06,1,3,W,.05);frame(u,z+.02,e-.20,1.16,.10,W,-.14,.13)
 box(x,-.20,z+.76,w+.36,.28,.11,W);box(x,-.21,z-.68,w+.34,.30,.09,W)
def shutters(x,z,w):
 """a shorter pane between boarded shutters in the colour of the door"""
 a=max(.62,w-.86);long(x,z,a)
 for k in (-1,1):
  planks(x+k*(a/2+.32),z-.55,.36,1.10,DOOR or GR[1:3],-.19,2)
  for v in (-.32,.32):box(x+k*(a/2+.32),-.25,z+v,.38,.04,.09,W)
def longbox(x,z,w):long(x,z,w);trough(x,z-.64,w*.88,[W,WH[1]],-.42)
def storm(x,z,w):
 """a weather board hinged above, propped out over the glass"""
 a=min(w,1.7);long(x,z,a);propped(x,z+.72,a+.34,.86,DOOR or GR[1:3],W,-.20,.86,max(4,round(a/.3)))
PANES=dict(bow=bow,port=portlight,sash=sash,shut=shutters,box=longbox,hung=storm)
def glaze(m,f,i,x,z,w):k=kind(m,f+str(i),str(i));PANES[k](x,z,w) if k else long(x,z,w)
def long(x,z,w,h=1.12):
 n=max(2,round(w/.46));pane(x,z-h*.13,w,h*.72,-.06,n,1,W,.06);pane(x,z+h*.37,w,h*.23,-.06,n*2,1,W,.05);box(x,-.12,z+h*.24,w,.10,.07,W);frame(x,z,w,h,.12,W,-.14,.13)
 box(x,-.21,z-h/2-.15,w+.50,.30,.09,W);box(x,-.20,z+h/2+.17,w+.52,.26,.10,W)
DOOR=[]   # a house's own door colour (homes_nir.py); empty = the wall paint
def door(x,z,w=1.0,h=2.05):
 d=nr.next_dress();planks(x,z,w,h,DOOR or GR[1:3],-.09,5)
 if d:nr.dress_door(d,x,z,w,h,-.15,W)
 else:disc(x,z+h*.68,.22,LIT,-.13,.06);ring(x,z+h*.68,.20,.10,BRASS,-.17)
 ball(x+w*.36,-.20,z+h*.42,.055,BRASS);box(x,-.14,z+.22,w-.06,.03,.20,BRASS)
 for k in (-1,1):box(x+k*(w/2+.07),-.13,z+h/2,.14,.15,h+.10,W)
 box(x,-.14,z+h+.09,w+.44,.19,.17,W)
def buoy(x,y,z,c,s=1):turned(FLAT(x,y,z),[(0,-.27*s),(.10*s,-.22*s),(.17*s,-.05*s),(.17*s,.05*s),(.11*s,.20*s),(0,.25*s)],lambda i,j:c if j<2 else W if j==2 else c,14)
def nir_balcony():
 """painted clapboard with white trim under a roof like an upturned hull, porthole in the gable, brass, an iron balcony to the water"""
 b=(-2.6,2.0,-2.8,2.8);Z,H1,H=.70,3.30,5.75
 axis();core(-.3,0,H/2,4.6,5.6,H,GR[2]);place('wall',-.3,0,4.9,5.9)
 for f in 'SENW':
  L=side(b,f);courses(L,0,Z-.06,.32,.62,SA,[],.24,-.05);box(0,-.10,Z-.02,L+.30,.32,.12,SA[2])
  lo=[(0,1.55+Z,2.3)] if f=='S' else [(1.35,1.55+Z,1.6)] if f=='E' else [(0,1.55+Z,2.0)] if f=='W' else [(0,1.55+Z,1.7)];hi=[(0,H1+1.32,2.1)] if f in 'SN' else [(1.35,H1+1.32,1.5)] if f=='E' else [(0,H1+1.32,2.4)]
  hole=[(x-w/2-.1,x+w/2+.1,z-.66,z+.66) for x,z,w in lo+hi]
  if f=='E':hole+=[(-1.5,-.3,Z,Z+2.2),(-1.75,-.55,H1,H1+2.25)]
  boards(L,Z+.05,H1,GR,hole);boards(L,H1,H+.1,GR,hole)
  for i,ws in enumerate((lo,hi)):
   for x,z,w in ws:glaze(0,f,i,x,z,w)
  for k in (-1,1):box(k*(L/2-.02),-.10,(Z+H)/2+.05,.26,.16,H-Z,W)
  box(0,-.13,H1,L+.10,.16,.20,W);box(0,-.12,H-.05,L+.10,.16,.24,W)
 side(b,'E');door(-.9,Z);trigger('main',-.9,-.62)
 for i in range(3):h=.70-i*.2;box(-.9,-.35-i*.36,h/2,1.55,.38,h,SA[i])
 for i,z in enumerate((.70,.50,.30)):place('step',-.9,-.35-i*.36,1.55,.38,z)
 door(-1.15,H1+.12,.98,1.98)
 # the balcony: decking on white knees, wrought railing
 L=5.3;Y=1.22
 for i in range(round(L/.26)):box(-L/2+.13+i*.26*(L/(round(L/.26)*.26)),-Y/2-.02,H1+.09,.24,Y,.07,pick(DECK))
 box(0,-Y,H1+.0,L+.08,.12,.22,W)
 for x in np.linspace(-L/2+.12,L/2-.12,5):box(x,-Y/2,H1-.04,.13,Y,.15,W);bar([(x,-.08,H1-.82),(x,-.40,H1-.62),(x,-.78,H1-.28),(x,-Y+.08,H1-.10)],.11,.11,W,(1,0,0))
 for z in (.20,1.02):bar([(-L/2,-Y,H1+z),(L/2,-Y,H1+z)],.07,.07,IR)
 for k in (-1,1):
  for z in (.20,1.02):bar([(k*L/2,-.06,H1+z),(k*L/2,-Y,H1+z)],.07,.07,IR,(1,0,0))
 for i,x in enumerate(np.linspace(-L/2,L/2,17)):
  m=i%4==0;box(x,-Y,H1+.62,.085 if m else .035,.085 if m else .035,1.05 if m else .84,IR)
  if m:ball(x,-Y,H1+1.20,.075,BRASS)
  elif i%4==2:ring(x,H1+.61,.13,.035,IR,-Y,14,.04)
 for k in (-1,1):
  for y in (-.35,-.65,-.95):box(k*L/2,y,H1+.62,.035,.035,.84,IR)
 # buoys on a line by the door, a polished chain along the balcony beam
 for i in range(4):buoy(-1.72,-.27,2.55-i*.47,['c8553a','d9a83c','ece9dc','c8553a'][i],.92)
 bar([(-1.72,-.27,2.95),(-1.72,-.27,.98)],.03,.03,'cdb585')
 for a in np.linspace(-L/2+.12,L/2-.12,5)[1:-1]:
  for i in range(11):
   t=(i+.5)/11;x=a+t*L*.24;z=H1-.16-.42*4*t*(1-t)
   if x<L/2-.1:box(x,-Y-.10,z,.13 if i%2 else .10,.035 if i%2 else .09,.09 if i%2 else .035,BRASS,-(1-2*t)*1.2)
 lantern(-.18,-.30,2.70,BRASS)
 axis(-.3,0,0);p=roof_on(Hull,4.6+1.35,5.6+1.5,2.3,H,.86,.33,(W,WH[1],WH[2],DECK[2],BRASS))
 for f in 'SN':
  L=side(b,f);t=under(p,2.8);h=half(under(p,2.8,.10),L);infill(L,H,t,GR[2]);z=H+.08
  while z<H+2.6:
   m=min(h(z+.13),L/2)
   if m>.2:boards(2*m,z,z+.27,GR,[(-.52,.52,H+.32,H+1.36)])
   z+=.27
  disc(0,H+.84,.40,LIT,-.10);ring(0,H+.84,.38,.15,W,-.14,22,.13);ring(0,H+.84,.36,.05,BRASS,-.21,22,.04);box(0,-.15,H+.84,.78,.05,.05,W);box(0,-.15,H+.84,.05,.05,.78,W)
 axis(-.3,0,0)
 for k in (-1,1):   # bow and stern
  x,y,z=p.point(1,0,k*p.D);bar([(0,y-k*.35,z+.12),(0,y+k*.22,z+.42),(0,y+k*.50,z+.95)],.18,.18,W,(1,0,0));ball(0,y+k*.53,z+1.08,.17,BRASS)
 nr.roofwork(p,DECK,W,[ap.red[0],BRASS])
 cx,cy=-1.3,-1.6;z=p.height(-1,1.3/p.r,cy);t=p.height(1,0,0)+.85;turned(FLAT(cx,cy,0),[(.24,z-.15),(.24,z+.14),(.15,z+.20),(.15,t),(0,t)],'4c4f50',14)
 for q in (z+.45,t-.35):turned(FLAT(cx,cy,q),[(.15,0),(.19,.01),(.19,.10),(.15,.11)],BRASS,14)
 for i in range(3):a=i*tau/3;box(cx+.13*cos(a),cy+.13*sin(a),t+.10,.03,.03,.22,'4c4f50')
 turned(FLAT(cx,cy,t+.18),[(.36,0),(.35,.04),(.06,.32),(0,.34)],'4c4f50',16);axis();fx('smoke',-1.6,-1.6,t+.7,r=.3)
 finish()
# ---------------------------------------------------------------- the locked parts as pieces
class Small(Hull):sheer=.05   # dormers: the same curve without the raised ends
def painted(b,floors,H,wins,gaps={},Z=.70,foot=True,trim=True,cols=GR):
 """clapboard storeys between white corner boards; floors: heights of the storey floors, the first is Z; wins: face → [(x, floor index, width)]; gaps: face → holes for doors"""
 body(b,0 if foot else Z,H,cols[2]);fl=list(floors)+[H+.1]
 for f in 'SENW':
  L=side(b,f)
  if foot:courses(L,0,Z-.06,.32,.62,SA,[],.24,-.05);box(0,-.10,Z-.02,L+.30,.32,.12,SA[2])
  ws=[(x,floors[i]+(1.55 if i==0 else 1.32),w) for x,i,w in wins.get(f,[])];fi=[i for _,i,_ in wins.get(f,[])];hole=[(x-w/2-.1,x+w/2+.1,z-.66,z+.66) for (x,z,w),i in zip(ws,fi) if kind(0,f+str(i),str(i)) not in ('port','shut')]+gaps.get(f,[])
  for i,(p,q) in enumerate(zip(fl,fl[1:])):boards(L,p+(.05 if i==0 else 0),q,cols,hole)
  for m,((x,z,w),i) in enumerate(zip(ws,fi)):glaze(m,f,i,x,z,w)
  for k in (-1,1):box(k*(L/2-.02),-.10,(Z+H)/2+.05,.26,.16,H-Z,W)
  for z in floors[1:]:box(0,-.13,z,L+.10,.16,.20,W)
  box(0,-.12,H-.05,L+.10,.16,.24,W)
def porthole(z,r=.38,x=0):disc(x,z,r+.02,LIT,-.10);ring(x,z,r,.15,W,-.14,22,.13);ring(x,z,r-.02,.05,BRASS,-.21,22,.04);box(x,-.15,z,r*2.05,.05,.05,W);box(x,-.15,z,.05,.05,r*2.05,W)
def hull(b,H,a=0,s=.86,over=(.675,.75),port=True,only=None,prows=True,cols=GR,wall=None):
 """the upturned-hull roof over block b, its boarded gables with a porthole, bow and stern posts; leaves the frame on the roof"""
 Wd,D=middle(b,a);p=roof_on(Hull,Wd+2*over[0],D+2*over[1],Wd/2,H,s,.33,(W,WH[1],WH[2],DECK[2],BRASS));m=Wd/4.6
 for f in only or ends(a):
  L=side(b,f);h=half(under(p,D/2,.10),L);infill(L,H,under(p,D/2),cols[2]);z=H+.08;q=min(1.15,.84*m)
  while z<H+2.6*m:
   e=min(h(z+.13),L/2)
   if e>.2:boards(2*e,z,z+.27,cols,[(-.52,.52,H+q-.52,H+q+.52)] if port else [])
   z+=.27
  if port:porthole(H+q)
 middle(b,a)
 if prows:
  for k in (-1,1):x,y,z=p.point(1,0,k*p.D);bar([(0,y-k*.35,z+.12),(0,y+k*.22,z+.42),(0,y+k*.50,z+.95)],.18,.18,W,(1,0,0));ball(0,y+k*.53,z+1.08,.17,BRASS)
 nr.roofwork(p,DECK,W,[ap.red[0],BRASS])
 return p
def pipe(p,x,y,h=.85,r=.15):
 """slender iron stovepipe with a cone hat and brass bands, x, y in the frame of roof p"""
 c='4c4f50';z=p.height(1,min(1,abs(x)/p.r),y);t=p.height(1,0,0)+h;k=nr.next_chimney()
 if k=='brick':
  blocks_stack(x,y,z-.3,t,.72,stone('b5694a','a65c3e','c27a58'),.22);box(x,y,t+.05,.90,.90,.13,W);[turned(FLAT(x,y+e*.16,t+.10),[(.12,0),(.10,.40),(.13,.46),(.08,.46)],c,12) for e in (-1,1)];fx('smoke',x,y,t+.7,r=.3);return
 if k=='bent':
  turned(FLAT(x,y,0),[(r+.09,z-.15),(r+.09,z+.14),(r,z+.20),(r,t-.1)],c,14);bar([(x,y,t-.2),(x,y,t+.12),(x,y-.14,t+.34),(x,y-.46,t+.42)],.30,.30,c,(1,0,0));bar([(x,y-.40,t+.41),(x,y-.52,t+.43)],.38,.38,BRASS,(1,0,0));fx('smoke',x,y-.6,t+.7,r=.3);return
 turned(FLAT(x,y,0),[(r+.09,z-.15),(r+.09,z+.14),(r,z+.20),(r,t),(0,t)],c,14)
 for q in (z+.45,t-.35):turned(FLAT(x,y,q),[(r,0),(r+.04,.01),(r+.04,.10),(r,.11)],BRASS,14)
 for i in range(3):a=i*tau/3;box(x+r*.87*cos(a),y+r*.87*sin(a),t+.10,.03,.03,.22,c)
 turned(FLAT(x,y,t+.18),[(r*2.4,0),(r*2.3,.04),(.06,.32),(0,.34)],c,16);fx('smoke',x,y,t+.7,r=.3)
def sandsteps(x,Z=.70,w=1.55,n=3):
 for i in range(n):h=Z-i*Z/(n+.5);box(x,-.35-i*.36,h/2,w,.38,h,SA[i%4])
def rail(L,z,y,n=None,x=0,big=True):
 """wrought iron rail along x at depth y"""
 for q in (.20,1.02):bar([(x-L/2,y,z+q),(x+L/2,y,z+q)],.07,.07,IR)
 n=n or 4*max(1,round(L/1.3))
 for i,u in enumerate(np.linspace(-L/2,L/2,n+1)):
  m=i%4==0;box(x+u,y,z+.62,.085 if m else .035,.085 if m else .035,1.05 if m else .84,IR)
  if m:ball(x+u,y,z+1.20,.075,BRASS)
  elif i%4==2 and big:ring(x+u,z+.61,.13,.035,IR,y,14,.04)
def buoys(x,z=2.95,n=4,y=-.27):
 for i in range(n):buoy(x,y,z-.40-i*.47,['c8553a','d9a83c','ece9dc','c8553a'][i%4],.92)
 bar([(x,y,z),(x,y,z-.50-n*.47)],.03,.03,'cdb585');bar([(x,-.02,z+.05),(x,y-.03,z+.05)],.06,.06,IR,(1,0,0))
def chain(x0,x1,z,y,drop=.42,n=None):
 """the polished brass chain of Nirasa"""
 n=n or max(7,round((x1-x0)/.12))
 for i in range(n):t=(i+.5)/n;box(x0+t*(x1-x0),y,z-drop*4*t*(1-t),.13 if i%2 else .10,.035 if i%2 else .09,.09 if i%2 else .035,BRASS,-(1-2*t)*drop*4/(x1-x0))
def deckboards(x0,x1,y0,y1,z,along='x'):
 n=max(1,round((x1-x0)/.26));w=(x1-x0)/n
 for i in range(n):box(x0+(i+.5)*w,(y0+y1)/2,z-.035,w-.02,y1-y0,.07,pick(DECK))
PILE=timber('4a3f36','55483d','3f352e')
def piles(x0,x1,y0,y1,Z,step=1.3):
 for x in np.linspace(x0,x1,max(2,round((x1-x0)/step)+1)):
  for y in np.linspace(y0,y1,max(2,round((y1-y0)/step)+1)):
   if x in (x0,x1) or y in (y0,y1):turned(FLAT(x,y,0),[(.19,0),(.17,.1),(.15,Z)],pick(PILE),10);turned(FLAT(x,y,Z*.55),[(.17,0),(.20,.02),(.20,.10),(.17,.12)],'cdb585',10)
# ================================================================ Nirasa's houses
def nir_clapboard():
 """Nirtal · one-storey clapboard house on a sandstone footing, the hull roof low over the door, buoys and a brass chain"""
 b=(-2.3,2.3,-3.0,3.0);H=3.45;Z=.70
 painted(b,[Z],H,{'S':[(0,0,2.2)],'E':[(-1.95,0,1.25),(1.95,0,1.25)],'N':[(0,0,1.7)],'W':[(-1.4,0,1.5),(1.4,0,1.5)]},{'E':[(-.6,.6,Z,Z+2.2)]})
 side(b,'E');door(0,Z);sandsteps(0);buoys(-.98,2.95,4);buoys(.98,2.95,3);lantern(.62,-.30,2.72,BRASS)
 p=hull(b,H,0,.98);pipe(p,-1.0,1.6)
 middle(b)   # an eyebrow dormer over the door: a round light in a little hull of its own
 x=2.0;z=p.height(1,x/p.r,0)-.20;shift(x,0,1);box(0,.62,z+.35,1.3,1.2,1.1,GR[2]);boards(1.3,z-.1,z+.90,GR);shift(0,.30);v=roof_on(Small,1.3+.5,1.15,.65,z+.90,.62,.30,(W,WH[1],WH[2],DECK[2],BRASS));shift(0,-.30);infill(1.3,z+.90,under(v,0),GR[2]);porthole(z+.74,.26)
 finish()
def nir_pilehouse():
 """Nirtal · waterside house on dark piles: a boarded porch under the hull roof, stair at its end, iron rail towards the water"""
 b=(-2.3,1.0,-3.2,3.2);o=(-2.3,2.3,-3.2,3.2);Z=1.25;H=Z+2.95
 axis();piles(-2.25,2.25,-3.15,3.15,Z-.12);deckboards(-2.45,2.45,-3.3,3.3,Z)
 for f in 'SENW':L=side(o,f);box(0,-.12,Z-.16,L+.34,.12,.24,W)
 painted(b,[Z],H,{'S':[(0,0,1.7)],'E':[(-2.0,0,1.3),(2.0,0,1.3)],'N':[(0,0,1.7)],'W':[(-1.6,0,1.7),(1.6,0,1.7)]},{'E':[(-.6,.6,Z,Z+2.2)]},Z,False)
 side(b,'E');door(0,Z);buoys(-1.0,Z+2.4,4);buoys(1.0,Z+2.4,3)
 axis(2.2,0,1);rail(6.4,Z,0,20)
 for x in (-3.1,-1.05,1.05,3.1):
  box(x,.02,Z+1.42,.20,.20,2.84,W)
  for k in (-1,1):
   if abs(x+k*.6)<3.2:bar([(x+k*.08,.02,Z+2.15),(x+k*.26,.02,Z+2.45),(x+k*.62,.02,Z+2.72)],.10,.10,W)
 box(0,.02,Z+2.86,6.6,.22,.22,W);chain(-3.0,-1.15,Z+2.70,-.12);chain(1.15,3.0,Z+2.70,-.12)
 axis(1.65,3.2,2);rail(1.0,Z,0,4)
 axis(1.65,-3.2,0)
 for i in range(6):h=Z-(i+1)*Z/6.5;box(0,-.25-i*.3,h-.04,1.15,.31,.08,pick(DECK));box(0,-.36-i*.3,h/2-.02,1.0,.05,h,PILE[0])
 for k in (-1,1):bar([(k*.60,0,Z-.12),(k*.60,-1.9,.02)],.12,.22,W,(1,0,0));bar([(k*.60,-.02,Z+1.0),(k*.60,-1.85,1.05)],.07,.07,IR,(1,0,0));box(k*.60,-1.85,.55,.09,.09,1.05,IR);ball(k*.60,-1.85,1.13,.08,BRASS)
 p=hull(o,H,0,.84,(.55,.75),only='SN');pipe(p,-1.2,1.8)
 # nets drying on the back wall, an oar pair by the stair
 side(b,'S')
 for x in (-1.25,-1.08):bar([(x,-.22,Z+.1),(x+.12,-.20,Z+2.2)],.06,.06,DECK[1]);box(x-.01,-.22,Z+.28,.17,.05,.5,DECK[0])
 finish()
# ================================================================ Nirasa's public buildings
SL='628f8a 6c9b94 5a8581 76a59d 679690'.split()
def balcony(L,z,Y=1.22,x=0,chains=True):
 """boarded balcony on white knees with the wrought rail"""
 s=shift(x,0);n=round(L/.26)
 for i in range(n):box(-L/2+(i+.5)*L/n,-Y/2-.02,z+.09,L/n-.02,Y,.07,pick(DECK))
 box(0,-Y,z,L+.08,.12,.22,W);k=max(2,round(L/1.3)+1)
 for u in np.linspace(-L/2+.12,L/2-.12,k):box(u,-Y/2,z-.04,.13,Y,.15,W);bar([(u,-.08,z-.82),(u,-.40,z-.62),(u,-.78,z-.28),(u,-Y+.08,z-.10)],.11,.11,W,(1,0,0))
 rail(L,z,-Y)
 for e in (-1,1):
  for q in (.20,1.02):bar([(e*L/2,-.06,z+q),(e*L/2,-Y,z+q)],.07,.07,IR,(1,0,0))
  for y in (-.35,-.65,-.95):box(e*L/2,y,z+.62,.035,.035,.84,IR)
 if chains:
  g=np.linspace(-L/2+.12,L/2-.12,k)
  for a,c in zip(g,g[1:]):chain(a+.1,c-.1,z-.16,-Y-.10,.34)
 axis(*s)
def bigdoor(x,z,w=1.7,h=2.15):
 """double door, a round light in each leaf"""
 for k in (-1,1):door(x+k*w/4,z,w/2-.10,h)
 box(x,-.16,z+h+.20,w+.7,.24,.16,W)
def beacon(p,y,s=1):
 """glazed lantern astride the ridge: Nirtal keeps a light on every public roof for the boats"""
 z=p.height(1,0,y);box(0,y,z+.15,1.5*s,1.5*s,.70,W);box(0,y,z+.52,1.75*s,1.75*s,.10,WH[1]);box(0,y,z+1.12,.98*s,.98*s,1.05,LIT)
 for i in (-1,1):
  for j in (-1,1):box(i*.54*s,y+j*.54*s,z+1.12,.14,.14,1.15,W)
  box(i*.51*s,y,z+1.12,.05,.05,1.1,W);box(0,y+i*.51*s,z+1.12,.05,.05,1.1,W)
 lamps.append(pt(0,y,z+1.2));turned(FLAT(0,y,z+1.68),[(.98*s,-.02),(.96*s,.06),(.80*s,.34),(.48*s,.62),(.12*s,.80),(0,.82)],lambda i,j:pick(SL),20);turned(FLAT(0,y,z+1.62),[(1.02*s,0),(1.04*s,.10),(.90*s,.10)],W,20);bar([(0,y,z+2.4),(0,y,z+2.95)],.07,.07,BRASS);ball(0,y,z+3.0,.13,BRASS)
def hulldormer(p,k,y,x,w=1.3,h=1.0,rnd=True):
 """porthole dormer on slope k of the current roof frame"""
 z=p.height(1,x/p.r,y)-.10;s=shift(k*x,y,1 if k>0 else 3);box(0,.55,z+h/2-.1,w,1.1,h+.2,GR[2]);boards(w,z-.1,z+h,GR);porthole(z+h*.62,min(.30,w*.22))
 for e in (-1,1):box(e*(w/2-.02),-.07,z+h/2,.14,.12,h,W)
 q=shift(0,.28);v=roof_on(Small,w+.5,1.25,w/2,z+h,.62,.30,(W,WH[1],WH[2],DECK[2],BRASS));axis(*q);infill(w,z+h,under(v,0),GR[2]);axis(*s)
def inn_nirasa():
 """Nirtal · the lake inn of Nirasa: three painted storeys under one long hull, balconies to the water, a deck with tables, a beacon on the ridge"""
 b=(-3.6,2.3,-6.97,4.97);e=(2.3,8.75,-5.7,-.35);Z=.45;F=[Z,3.20,5.60];H=7.85
 painted(e,F[:2],F[2],{'S':[(-1.6,0,1.9),(1.2,0,1.9),(-1.6,1,1.9),(1.2,1,1.9)],'E':[(1.5,0,1.4),(0,1,2.2)],'N':[(1.4,0,1.7),(-1.5,1,1.7),(1.4,1,1.7)]},{'E':[(-1.35,-.15,Z,Z+2.2)],'N':[(-2.3,-1.1,Z,Z+2.2)]},Z)
 p=hull(e,F[2],1,.86,only='E');pipe(p,1.0,-1.2)
 for y in (-1.6,.9):middle(e,1);hulldormer(p,-1,y,1.75)
 side(e,'N');door(-1.7,Z);box(-1.7,-.45,.11,1.8,.85,.22,SA[1])
 painted(b,F,H,{'S':[(-2.05,0,1.0),(2.05,0,1.0),(0,2,2.4)],'E':[(3.6,0,1.8),(-3.4,2,1.8),(-1.1,2,1.8),(1.2,2,1.8),(3.5,2,1.8),(3.6,1,1.8)],'N':[(0,0,2.2),(0,1,2.2),(0,2,2.2)],'W':[(x,i,1.8) for x in (-4,-1.4,1.4,4) for i in range(3)]},{'S':[(-.95,.95,Z,Z+2.35),(-.6,.6,F[1],F[1]+2.25)]},Z)
 p=hull(b,H,0,.86);middle(b);beacon(p,-1.2);middle(b);pipe(p,-1.5,3.0)
 for y in (-3.7,1.9):
  for k in (-1,1):middle(b);hulldormer(p,k,y,2.0)
 innsteps(SA,SA[3]);side(b,'S');bigdoor(0,Z);balcony(5.4,F[1]);door(0,F[1]+.12,.98,1.98);sign(0,F[2]-.10,'inn','4f7f86',W,BRASS,-.36,.92)
 for k in (-1,1):lantern(k*1.25,-.30,2.75,BRASS);buoys(k*2.80,2.95,4)
 side(b,'W');balcony(6.0,F[2],1.1)
 # deck with tables under a slate lean-to
 axis();deckboards(8.75,11.30,-6.15,-1.1,.24);side(e,'E');door(-.75,Z)
 shift(-.55,0);shed(-2.75,2.75,3.05,2.75,2.35,SL,W,.42,0,W)
 axis()
 for y in (-5.9,-3.74,-1.35):box(11.29,y,1.2,.20,.20,2.35,W);ball(11.29,y,2.45,.10,BRASS)
 for y in (-3.56-1.0,-.93-1.0):lift(.24,table,9.95,y,DECK)
 cask(2.87,-7.24);cask(-4.03,-7.42);bigpot(-3.0,-7.56,'4f7f86');bigpot(1.95,-7.45,'4f7f86')
 finish()
def shop_nirasa():
 """Nirtal · chandlery of Nirasa: raised on piles with two boarded landings, shop windows between white posts"""
 b=(-4.2,4.2,-3.2,3.2);Z=.90;H=4.0
 painted(b,[Z],H,{'E':[(-1.4,0,1.7)],'N':[(-2.4,0,1.8),(0,0,1.8),(2.4,0,1.8)],'W':[(-1.5,0,1.7),(1.5,0,1.7)]},{'S':[(-.65,.65,Z,Z+2.2),(-3.45,-1.75,Z+.6,Z+2.3),(1.75,3.45,Z+.6,Z+2.3)],'E':[(1.0,2.2,Z,Z+2.2)]},Z)
 side(b,'S');door(0,Z,1.05)
 for x in (-2.6,2.6):shelfwindow(x,Z+1.45,1.6,1.45,W,W)
 sandsteps(0,Z,1.8,3);side(b,'E');door(1.6,Z);sandsteps(1.6,Z,1.3,3)
 axis()
 for k in (-1,1):
  piles(k*2.6-1.45,k*2.6+1.45,-4.75,-3.5,Z-.1,1.45);deckboards(k*2.6-1.6,k*2.6+1.6,-4.85,-3.25,Z);axis(k*2.6,-4.78,0);box(0,0,Z-.14,3.3,.12,.20,W);rail(3.1,Z,0);axis()
 side(b,'S');shed(-4.45,4.45,H-.10,1.85,H-.85,SL,W,.42,0,W)
 for x in (-4.1,-1.12,1.12,4.1):box(x,-1.58,(Z+H-.85)/2,.18,.18,H-.85-Z,W);bar([(x,-1.5,H-1.45),(x,-.95,H-.72)],.10,.10,W,(1,0,0))
 for x in (-4.1,1.12):chain(x+.1,x+2.88,H-1.02,-1.68,.34)
 p=hull(b,H,1,.80);middle(b,1);beacon(p,0,.72);middle(b,1);pipe(p,1.3,2.2)
 side(b,'S');sign(0,H-1.12,'shop','4f7f86',W,BRASS,-1.80,.62);buoys(-.95,Z+2.4,3);buoys(.95,Z+2.4,4);finish()
def market_nirasa():
 """Nirtal · lake market of Nirasa: painted hall carried over an arcade of sandstone piers, a hoist dormer, a striped stall at the end"""
 b=(-5.0,5.0,-1.95,3.0);u=(-5.3,5.3,-4.0,3.05);H1=3.35;H=5.75
 body(b,0,H1,SA[1])
 for f in 'SENW':
  L=side(b,f);ds={'S':[(-.95,.95)],'N':[(-3.2,-2.0)]}.get(f,[]);courses(L,0,H1,.36,.72,SA,[(p,q,0,2.6) for p,q in ds],.18,-.03);quoins(L,0,H1,SA)
  for x in ([-2.6,2.6] if f=='S' else [0,2.6] if f=='N' else [.4]):long(x,1.75,1.9)
 side(b,'S');bigdoor(0,.10);side(b,'N');door(-2.6,.05)
 axis();box(0,-2.95,.05,10.3,2.0,.10,SA[2])
 for i in range(17):
  for j in range(3):box(-4.8+i*.6,-3.65+j*.66,.11,.58,.64,.05,pick(SA))
 for x in (-4.7,-2.82,-.94,.94,2.82,4.7):
  for j in range(7):box(x,-3.88,.20+j*.37,.60 if j%2 else .54,.55 if j%2 else .50,.355,pick(SA))
  box(x,-3.88,2.70,.74,.68,.16,WH[1])
 for q in range(5):
  x=-3.76+q*1.88;n=9
  for i in range(n):
   a,c=[pi*(i+e)/n for e in (.03,.97)];P=lambda t,r:(x+r*cos(t),2.48+(r-.05)*.62*sin(t));w=[P(a,.67),P(a,.98),P(c,.98),P(c,.67)];solid(*[[(s,y,t) for s,t in w] for y in (-3.66,-4.12)],pick(SA))
 box(0,-3.88,3.16,10.4,.50,.34,SA[1])
 for k in (-1,1):box(k*5.05,-2.95,3.16,.42,2.0,.34,SA[1])
 painted(u,[H1],H,{'S':[(x,0,1.7) for x in (-4.0,-1.35,1.35,4.0)],'E':[(-1.7,0,1.7),(1.7,0,1.7)],'N':[(x,0,1.7) for x in (-4.0,-1.35,1.35,4.0)],'W':[(-1.7,0,1.7),(1.7,0,1.7)]},{},H1,False)
 p=hull(u,H,1,.74);middle(u,1);beacon(p,2.6,.9);middle(u,1);pipe(p,1.6,-3.4)
 # hoist dormer to the street
 for y in (-3.4,3.4):middle(u,1);hulldormer(p,-1,y,2.0,1.5,1.05)
 middle(u,1);hulldormer(p,-1,0,2.35,2.1,1.7);side(u,'S');box(0,-.75,H+1.95,.18,2.1,.20,W);bar([(0,-1.6,H+1.85),(0,-1.6,H-.65)],.045,.045,'cdb585');crates(0,-1.6,H-1.25,1,.6)
 side(u,'S');sign(0,H1+1.25,'market','4f7f86',W,BRASS,-.30,.95)
 side(b,'S')
 for x in (-3.4,-1.8,1.8,3.4):counter(x-.7,x+.7,-.32,GR,DECK[1],.9,.60,x<0)
 side(b,'E');shift(.2,0)
 n=10
 for i in range(n):
  a,c=-2.0+i*.4,-1.6+i*.4;col=['4f7f86','ece9dc'][i%2]
  face(col,(a,-1.7,2.25),(c,-1.7,2.25),(c,-.35,2.95),(a,-.35,2.95));face(col,(a,-.35,2.92),(c,-.35,2.92),(c,-1.7,2.22),(a,-1.7,2.22));solid(*[[(a,-1.7+k,2.25),(a,-1.7+k,2.08),((a+c)/2,-1.7+k,1.98),(c,-1.7+k,2.08),(c,-1.7+k,2.25)] for k in (.015,-.015)],col)
 for x in (-1.95,1.95):box(x,-1.55,1.15,.14,.14,2.3,W);ball(x,-1.55,2.36,.09,BRASS)
 counter(-1.8,1.8,-1.12,GR,DECK[1],.95,.62,True);finish()
def hall_nirasa():
 """Nirtal · water council of Nirasa: two painted storeys on a high foot, balcony over the stair, the great beacon on the ridge"""
 b=(-3.0,3.0,-3.3,3.3);Z=.50;F=[Z,3.30];H=5.95
 painted(b,F,H,{'S':[(-2.05,0,1.0),(2.05,0,1.0),(-1.95,1,1.2),(1.95,1,1.2)],'E':[(-1.6,0,1.8),(1.6,0,1.8),(-1.6,1,1.8),(1.6,1,1.8)],'N':[(-1.4,0,1.7),(1.4,0,1.7),(0,1,2.4)],'W':[(-1.6,0,1.8),(1.6,0,1.8),(-1.6,1,1.8),(1.6,1,1.8)]},{'S':[(-.95,.95,Z,Z+2.35),(-.7,.7,F[1],F[1]+2.25)]},Z)
 p=hull(b,H,0,.92);middle(b);beacon(p,-.6,1.15);middle(b);pipe(p,-1.4,2.3)
 for k in (-1,1):middle(b);hulldormer(p,k,.9,2.0)
 hallsteps(SA,SA[3]);side(b,'S');bigdoor(0,Z,1.6);balcony(5.3,F[1],1.0);door(0,F[1]+.12,1.0,1.98)
 for k in (-1,1):lantern(k*1.2,-.30,2.75,BRASS);cloth(k*1.0,F[1]+2.35,.42,1.3,'4f7f86','d9a83c',-.20,True)
 finish()
