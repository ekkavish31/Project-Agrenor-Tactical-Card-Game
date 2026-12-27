"""What sets one home apart from the next, seen from the town camera, in the four realms beside Haven (26 Dec 2026 · user: roofs, doors and windows varied enough
that a town never looks repetitive, yet on theme). Haven has its own tables in nuance.py; the pieces for tiled slopes are shared with it.
TILED     Nulasa and Nirasa: name → (number of the roof, piece, …) in the order the builder lays its roofs
THATCH    Palasa and Vinehollow: name → (number of the hat, piece, …)
TERRACE   Nolasa: name → (number of the flat roof, piece, x, y, …) in the building's own coordinates
DOOR      name → one dress per door in the builder's order · CHIMNEY name → one kind per chimney"""
import nuance as nu
from realm_kit import *
from windows import puff
NAME=nu.NAME
TILED={
 # snow / turf: slope of the ridge, t from ridge 0 to eave 1 (from, to), share of the half length (from, to)
 'nul-granite':[(0,'turf',1,.05,.82,-1,-.05),(0,'patch',1,.42,.55),(0,'skylight',-1,.45,.35)],
 'nul-loghouse':[(0,'turf',1,.05,.82,-1,1),(0,'turf',-1,.05,.82,-1,1)],
 'nul-porch':[(0,'snow',1,.10,.84,-1,1),(0,'snow',-1,.10,.84,-1,1)],
 'nul-tall':[(0,'dragon',),(0,'skylight',1,.50,-.45),(0,'skylight',1,.50,-.05),(0,'hatch',-1,.45,.1)],
 'nul-house':[(0,'snow',1,.06,.84,.34,1),(0,'snow',-1,.06,.84,-1,-.30),(0,'moss',1,.75,-.7)],
 'nul-watch':[(0,'deck',.0,2.3),(1,'turf',1,.08,.82,-1,1)],
 'nul-trapper':[(0,'turf',1,.05,.84,-1,1),(0,'turf',-1,.05,.84,-1,1),(0,'dragon',)],
 'nul-elbow':[(0,'lucarne',-1,-.10,2.2),(1,'boards',1,.50,.2),(1,'ladder',1,-.35),(1,'snow',-1,.10,.84,-1,1)],
 'nul-twin':[(0,'snow',-1,.08,.84,-1,.1),(0,'patch',-1,.5,.55),(1,'turf',1,.06,.82,-1,1),(1,'turf',-1,.06,.82,-1,1)],
 'nul-gallery':[(0,'dragon',),(0,'cupola',.0,1.15),(0,'lucarne',-1,.30,2.0),(0,'patch',1,.35,-.8)],
 'nul-storehouse':[(0,'hatch',1,.45,.55),(0,'moss',1,.8,.2),(1,'snow',-1,.06,.84,-1,1),(1,'snow',1,.06,.84,-1,1)],
 'nul-ringer':[(0,'snow',1,.10,.84,.30,1),(0,'patch',1,.5,-.75),(0,'turf',-1,.10,.82,-1,1)],
 'nir-balcony':[(0,'deck',.18,2.6),(0,'gull',-.35)],
 'nir-clapboard':[(0,'cupola',.42,1.15),(0,'patch',1,.55,-.62),(0,'lucarne',-1,-.15,1.9)],
 'nir-pilehouse':[(0,'lucarne',1,-.05,2.6),(0,'gull',.7),(0,'moss',-1,.7,-.4)],
 'nir-boathouse':[(0,'boat',-1,.52,-.12),(0,'boat',1,.52,-.30),(0,'gull',.6)],
 'nir-twin':[(0,'deck',-.25,2.0),(1,'cupola',.10,1.1),(1,'moss',1,.7,-.4)],
 'nir-lookout':[(0,'turf',1,.12,.92,-1,1),(0,'gull',.6)],
 'nir-corner':[(0,'lucarne',1,.45,1.8),(0,'patch',-1,.55,.35),(1,'vane',.55,'fish')],
 'nir-netloft':[(0,'turf',1,.10,.94,-1,-.42),(0,'turf',-1,.10,.94,-1,1),(0,'gull',-.75)],
 'nir-captain':[(0,'deck',.0,2.4),(0,'vane',.72,'ship')],
 'nir-cottage':[(0,'turf',-1,.08,.94,-1,1),(0,'turf',1,.08,.94,-1,1)],
 'nir-row':[(0,'skylight',-1,.45,.2),(1,'cupola',.0,1.05),(2,'patch',-1,.5,.1),(2,'gull',.4)],
 'nir-sailloft':[(0,'lucarne',-1,-.05,3.0),(0,'vane',.62,'ship')],
 'nir-chandlery':[(0,'deck',.0,1.7),(0,'patch',1,.55,.72),(0,'boat',-1,.50,.1)],
}
THATCH={
 # eye: side E S W N, along the side · vines: side, from, to along it · mats: side, along · moss: side, along · cap: a smoke lantern on the ridge
 'ura-veranda':[(0,'eye','E',-.2),(0,'eye','S',0)],
 'ura-corner':[(0,'mats','E',0),(1,'vines','W',-.8,.8),(1,'vines','E',.0,.9)],
 'ura-granary-home':[(0,'mats','E',-.45),(0,'mats','E',-.05),(0,'moss','E',.6),(0,'moss','S',.0),(0,'moss','W',.1)],
 'ura-longhouse':[(0,'cap',),(0,'vines','S',-.7,.7),(0,'vines','W',-.9,.1),(0,'moss','E',-.75)],
 'ura-twostorey':[(0,'eye','E',.0),(0,'eye','S',.0),(0,'eye','W',.0)],
 'ura-perch':[(0,'vines','E',-.8,.8),(1,'cap',),(1,'moss','S',.1)],
 'ura-vintner':[(0,'vines','E',-.9,.35),(0,'vines','S',-.8,.8),(0,'vines','W',-.2,.9)],
 'ura-twin':[(0,'cap',),(1,'moss','E',.1),(1,'moss','S',-.2),(1,'moss','N',.0)],
 'ura-cook':[(0,'cap',),(0,'mats','E',.0),(0,'mats','S',.1)],
 'ura-stilts':[(0,'eye','E',.25),(0,'moss','S',.0),(0,'moss','E',-.65),(0,'moss','W',.2)],
 'ura-loom':[(0,'eye','E',-.42),(0,'eye','E',.12),(0,'mats','S',.0)],
 'ura-tiered':[(0,'moss','E',-.6),(0,'moss','S',.3),(1,'vines','E',-.7,.7),(1,'vines','S',-.7,.7)],
}
TERRACE={
 'nol-flat':[(0,'garden',1.62,1.1,1.5,2.6),(1,'rug',-.45,1.15,1.6,1.2)],
 'nol-courtyard':[(0,'reed',-1.15,-1.15,2.3,2.4),(1,'dome',-1.5,2.0,1.08,'lime')],
 'nol-tilehouse':[(0,'rug',-.2,-.95,2.2,1.5),(0,'wind',1.45,1.0,.95),(1,'garden',-1.0,2.6,1.7,1.7)],
 'nol-watch':[(1,'reed',.95,2.75,1.8,1.8),(3,'dome',-.1,-1.8,.98,'glaze')],
 'nol-weaver':[(1,'dome',-.75,-2.25,.92,'rose')],
 'nol-stable':[(0,'wind',.55,.2,1.05)],
 'nol-potter':[(1,'dome',-1.05,-2.0,1.02,'glaze')],
 'nol-terrace':[(1,'garden',-1.6,2.5,1.6,2.0)],
 'nol-gatehome':[(2,'dome',-.35,-2.8,1.0,'clay'),(3,'rug',-.6,2.5,1.4,1.2)],
 'nol-arcade':[(1,'wind',-1.7,-2.6,1.05),(1,'garden',.2,-1.4,1.2,2.6)],
 'nol-dovecote':[(1,'dome',-.6,2.1,1.12,'lime')],
 'nol-waterhouse':[(1,'reed',-1.1,-2.5,2.0,2.1)],
}
DOOR={'nul-granite':['panels'],'nul-porch':['light'],'nul-tall':['cross'],'nul-house':['diamond'],'nul-trapper':['cross'],'nul-elbow':['light'],'nul-twin':['panels'],'nul-gallery':['light','diamond'],'nul-storehouse':['cross','cross'],'nul-ringer':['panels'],
 'nir-balcony':['light','light'],'nir-twin':['panels'],'nir-corner':['light'],'nir-netloft':['cross'],'nir-captain':['panels'],'nir-cottage':['stable'],'nir-row':['light','panels','stable'],'nir-sailloft':['stable'],
 'nol-courtyard':['panels'],'nol-watch':['cross'],'nol-weaver':['diamond'],'nol-potter':['light'],'nol-terrace':['panels'],'nol-gatehome':['diamond'],'nol-arcade':['light'],'nol-waterhouse':['diamond'],
 'ura-corner':['light'],'ura-perch':['diamond'],'ura-twin':['panels','light'],'ura-cook':['light'],'ura-loom':['diamond'],'ura-tiered':['panels'],'ura-stilts':['light']}
CHIMNEY={'nul-trapper':['round'],'nul-porch':['pots'],'nul-elbow':['round'],'nul-twin':['pots','round'],'nul-watch':['round'],'nul-gallery':['pots'],'nul-loghouse':['round','main'],
 'nir-clapboard':['brick'],'nir-twin':['brick'],'nir-captain':['brick','main'],'nir-cottage':['bent'],'nir-sailloft':['bent'],'nir-corner':['bent'],'nir-row':['main','brick'],
 'nol-courtyard':['cone'],'nol-weaver':['cone'],'nol-terrace':['cone'],'nol-watch':['pots'],'nol-gatehome':['pots'],
 'ura-corner':['clay'],'ura-vintner':['clay'],'ura-twin':['main','clay'],'ura-loom':['clay'],'ura-twostorey':['clay'],'ura-granary-home':['clay']}
_door=nu.Turn(DOOR,'');_chimney=nu.Turn(CHIMNEY,'main');_n=[0];_nested=[False]
next_dress=_door.next;next_chimney=_chimney.next
def entries(T):
 n=_n[0];_n[0]+=1;return [e[1:] for e in T.get(NAME,[]) if e[0]==n]
# ---------------------------------------------------------------- doors: dress over the realm's own leaf (its front at depth y)
def dress_door(kind,x,z,w,h,y,c,metal=BRASS):
 if kind=='light':
  a,b=w*.62,h*.38;m=z+h*.70;box(x,y-.02,m,a+.12,.05,b+.12,c);pane(x,m,a,b,y-.045,3,2,c,.05)
 elif kind=='panels':
  for i in (-1,1):
   for v,e in ((.22,.24),(.52,.24),(.80,.20)):box(x+i*w*.23,y-.025,z+h*v,w*.36,.06,h*e,c);box(x+i*w*.23,y-.055,z+h*v,w*.24,.04,h*e-.13,c)
 elif kind=='cross':
  for v in (.14,.50,.86):box(x,y-.03,z+h*v,w-.06,.06,.13,c)
  for v in (.16,.52):bar([(x-w*.42,y-.03,z+h*v),(x+w*.42,y-.03,z+h*(v+.32))],.05,.11,c)
 elif kind=='diamond':
  diamond(x,z+h*.68,w*.20,LIT,y-.035,.04);diamond(x,z+h*.68,w*.10,c,y-.06,.04)
  for v in (.12,.42):box(x,y-.03,z+h*v,w-.06,.06,.11,c)
 elif kind=='stable':
  box(x,y-.05,z+h*.50,w,.12,.09,c);bar([(x-w*.42,y-.03,z+h*.08),(x+w*.42,y-.03,z+h*.44)],.05,.10,c);bar([(x+w*.42,y-.035,z+h*.08),(x-w*.42,y-.035,z+h*.44)],.05,.10,c);pane(x,z+h*.75,w*.46,h*.26,y-.02,2,2,c,.05)
# ---------------------------------------------------------------- tiled slopes
SNOWC='eef2f5';TURF=lime('6a7d3c','5b6e35','7b8a44','8a8f4c','4e6231');STEM=['8a9450','6f8240','a39a55']
def blanket(p,k,t0,t1,y0,y1,c,th,hem=.10,step=.24,cols=None):
 """a soft cover lying on slope k: thick in the middle, a wavy hem, thin at its rim"""
 a,b=y0*p.D,y1*p.D;n=max(4,round((b-a)/step));m=max(4,round((t1-t0)*hypot(p.r,p.rise)/step));ph=rr(0,6);P=[]
 for i in range(n+1):
  y=a+(b-a)*i/n;w0=hem*.5*sin(y*2.3+ph);w1=hem*sin(y*1.9+ph*2)+hem*.6*sin(y*4.3+ph);row=[]
  for j in range(m+1):
   q=j/m;t=max(.01,t0+w0+(t1+min(0,w1)-t0-w0)*q);yy=y+(hem*2.2*sin(t*7+ph)*(1 if i==0 else -1) if i in (0,n) and abs((y0,y1)[i==n])<.99 else 0)
   e=min(1,min(i,n-i)*.55,min(j,m-j)*.55);row.append(p.point(k,t,max(-p.D,min(p.D,yy)),.06+(.12+th*e+.035*sin(y*3.1+t*9+ph)*e if e>0 else 0)))
  P.append(row)
 for r,s in zip(P,P[1:]):
  for j in range(m):q=[r[j],r[j+1],s[j+1],s[j]];face(pick(cols) if cols else c,*(q if k>0 else q[::-1]))
 return a,b
def turf(p,k,t0,t1,y0,y1):
 """a sod roof: living grass on birch bark, tufts and small flowers"""
 a,b=blanket(p,k,t0,t1,y0,y1,None,.16,.05,.26,TURF[:3])
 for i in range(int((b-a)*(t1-t0)*11)):
  t=rr(t0+.05,t1-.06);y=rr(a+.2,b-.2);x,_,z=p.point(k,t,y,.30)
  for j in range(3):e=rr(0,tau);bar([(x,y,z-.08),(x+.05*cos(e),y+.05*sin(e),z+.10),(x+.13*cos(e),y+.13*sin(e),z+rr(.16,.27))],.045,.035,pick(STEM),(.3,1,.1))
  if i%5==0:ball(x,y,z+.18,.055,pick(['f1eadb','d9a83c','c98aa0']))
def snowfield(p,k,t0,t1,y0,y1):blanket(p,k,t0,t1,y0,y1,SNOWC,.20)
def dragon(p,wood):
 """carved beast heads look out from both ends of the ridge"""
 for k in (-1,1):
  y=k*(p.D+.30);z=p.height(1,0,0)+.45;Q=[(0,y-k*.5,z),(0,y,z+.30),(0,y+k*.24,z+.80),(0,y+k*.20,z+1.25),(0,y+k*.44,z+1.58),(0,y+k*.86,z+1.52)];bar(Q,.24,.26,wood[0],(1,0,0));bar([(0,y+k*.40,z+1.40),(0,y+k*.78,z+1.28)],.18,.09,wood[2],(1,0,0))
  for q in (-1,1):ball(q*.12,y+k*.50,z+1.66,.06,BRASS);bar([(q*.07,y+k*.34,z+1.66),(q*.12,y+k*.08,z+1.86),(q*.10,y-k*.16,z+1.84)],.08,.08,wood[1],(1,0,0))
  for i in range(4):bar([(0,y+k*(.10-i*.03),z+1.20-i*.22),(0,y-k*(.14+i*.03),z+1.28-i*.22)],.06,.12,wood[1],(1,0,0))
def boat(p,k,t,y,c=('c8553a','efece2')):
 """a rowing boat stored keel up on the slope, lashed over two battens"""
 L=2.9;y*=p.D;n,m=14,8;tt=nu.span(p,.56)
 for q in (-.30,.30):nu.slab(p,k,t-tt*1.25,t+tt*1.25,y+q*L-.06,y+q*L+.06,.10,.26,'8f7756')
 P=lambda i,j:(lambda v,w:p.point(k,t+tt*w*(1-abs(v)**2.6)**.5*.98,y+v*L/2,.24+.46*max(0,1-w*w)**.5*(1-abs(v)**3)**.5))(-1+2*i/n,-1+2*j/m)
 for i in range(n):
  for j in range(m):q=[P(i,j),P(i,j+1),P(i+1,j+1),P(i+1,j)];face(lime(c[1] if j in (0,m-1) else c[0])[0],*(q if k>0 else q[::-1]))
 bar([P(i,m//2) for i in range(1,n)],.07,.09,c[1],(1,0,0))
 for v in (-.22,.22):bar([p.point(k,t+tt*w,y+v*L,.30+.46*max(0,1-w*w)**.5) for w in np.linspace(-1.1,1.1,9)],.05,.04,'cdb585',(0,1,0))
def roofwork(p,wood,white,rim):
 """dress the roof whose frame is current with what TILED lists for it"""
 if _nested[0]:return
 for kind,*e in entries(TILED):
  D=p.D
  if kind=='turf':turf(p,*e)
  elif kind=='snow':snowfield(p,*e)
  elif kind=='dragon':dragon(p,wood)
  elif kind=='boat':boat(p,*e)
  elif kind=='deck':nu.deck(p,e[0]*D,e[1],wood,white)
  elif kind=='cupola':nu.cupola(p,e[0]*D,e[1],white,rim)
  elif kind=='lucarne':nu.lucarne(p,e[0],e[1]*D,e[2],white,rim)
  elif kind=='vane':nu.vane(p,e[0]*D,e[1])
  elif kind=='gull':nu.gull(p,e[0]*D)
  elif kind=='ladder':nu.ladder(p,e[0],e[1]*D,wood)
  elif kind in ('hatch','boards'):getattr(nu,kind)(p,e[0],e[1],e[2]*D,wood)
  else:getattr(nu,kind)(p,e[0],e[1],e[2]*D)
# ---------------------------------------------------------------- straw hats: top(x, y) is the height of the straw, ridge along y
GOURD=lime('d9862f','c9a23a','e0a04a','8fa04a');LEAF=lime('5f7a38','6f8a44','4f6a30','7f9a4e')
def thatchwork(top,RX,RY,E,rise,straw,cols,wood,horn):
 if _nested[0]:return
 for kind,*e in entries(THATCH):
  f=e[0] if e else '';W={'E':RY,'W':RY,'S':RX,'N':RX}.get(f,1)
  at=lambda u,t,f=f,W=W:{'E':(t*RX,u*(E+t*(RY-E))),'W':(-t*RX,-u*(E+t*(RY-E))),'S':(u*t*RX,-(E+t*(RY-E))),'N':(-u*t*RX,E+t*(RY-E))}[f]
  if kind=='eye':
   x,y=at(e[1],.60);z=top(x,y);s=shift(x,y,{'S':0,'E':1,'N':2,'W':3}[f]);w=1.5;box(0,.55,z+.28,w,1.5,1.30,cols[-1]);frame(0,z+.42,.98,.62,.11,wood[0],-.26,.12);pane(0,z+.42,.98,.62,-.22,5,1,wood[1],.06)
   for k in (-1,1):box(k*w/2,-.18,z+.30,.13,.13,1.15,wood[0])
   shift(0,.55);_nested[0]=True;straw(1.30,1.45,.62,.95,.78,z+.90,horn=horn);_nested[0]=False;axis(*s)
  elif kind=='cap':
   z=rise+top(0,0)-rise;box(0,0,z+.35,1.15,1.55,.95,cols[-1])
   for i in (-1,1):
    for j in (-1,1):box(i*.62,j*.80,z+.42,.14,.14,1.10,wood[0])
    for j in range(-2,3):box(i*.60,j*.30,z+.45,.06,.10,.62,wood[1])
    box(0,i*.79,z+.45,.8,.05,.5,LIT)
   _nested[0]=True;straw(1.35,1.55,.55,1.10,.70,z+.85,horn=horn);_nested[0]=False
  elif kind=='mats':
   for i,(du,t,c) in enumerate(((-.16,.62,'c23a26'),(.10,.52,'e2b24a'),(.05,.80,'b5502c'))):
    x,y=at(e[1]+du,t);z=top(x,y)+.20;h=.05;gx=(top(x+h,y)-top(x-h,y))/(2*h);gy=(top(x,y+h)-top(x,y-h))/(2*h);r=.50-.05*i
    T=lambda u,v,q,x=x,y=y,z=z,gx=gx,gy=gy:(x+u-gx*q*.6,y+v-gy*q*.6,z+gx*u+gy*v+q)
    turned(T,[(0,0),(r,0),(r+.05,.10),(r-.03,.10),(r-.06,.05)],'b98a4e',16);turned(T,[(r-.05,.04),(r*.6,.10),(0,.12)],lime(c)[0],12)
    for j in range(12):a=j*2.4;q=r*.8*sqrt((j+.5)/12);ball(*T(q*cos(a),q*sin(a),.13),.055,lime(c)[0])
  elif kind=='moss':
   for i in range(70):
    d,a=rr(0,1)**.7,rr(0,tau);u=max(-.95,min(.95,e[1]+cos(a)*d*.34));t=min(.96,max(.16,.70+sin(a)*d*.26));x,y=at(u,t);r=(.25-.12*d)*rr(.75,1.25);h=.05
    turned(lambda i_,j_,q,x=x,y=y,r=r:(x+i_*r*.85,y+j_*r*.85,top(x+i_*r*.85,y+j_*r*.85)+.15+q*(.05+r*.20)),[(1,-.4),(.92,.4),(.55,.85),(0,1)],pick(nu.MOSS+TURF[:2]),9)
  elif kind=='vines':
   a,b=e[1],e[2];n=max(3,round((b-a)*W/.75))
   for i in range(n):
    u0=a+(b-a)*(i+.5)/n;ph=rr(0,6);T0=rr(.18,.42);Q=[]
    for t in np.linspace(1.0,T0,9):x,y=at(max(-.97,min(.97,u0+.05*sin(t*9+ph))),t);Q.append((x,y,top(x,y)+.22))
    bar(Q,.06,.06,'6a6a34',(0,1,0) if f in 'EW' else (1,0,0))
    for q0 in range(17):
     t=1.0-(1.0-T0)*q0/17;x,y=at(max(-.97,min(.97,u0+.05*sin(t*9+ph)+rr(-.45,.45)/W)),t);r=rr(.16,.27);z=top(x,y)+.24
     turned(lambda i_,j_,q,x=x,y=y,z=z,r=r:(x+i_*r,y+j_*r,top(x+i_*r,y+j_*r)+.24+q*r*.5),[(1,-.2),(.75,.35),(0,.5)],pick(LEAF),6)
     if q0%6==2:s_=rr(.8,1.25);turned(FLAT(x,y,z),[(0,-.05),(.20*s_,.0),(.25*s_,.14*s_),(.13*s_,.30*s_),(.14*s_,.40*s_),(0,.48*s_)],pick(GOURD),12)
# ---------------------------------------------------------------- flat roofs
GLAZE=dict(lime=('f2e6cc','e8dabb'),glaze=('4f9a94','438a85'),clay=('c96a3c','b85c32'),rose=('c98a86','b97a76'))
def ground(bb,z,cols):
 """a floor of square tiles in place of bare earth"""
 x0,x1,y0,y1=bb;x0,x1,y0,y1=x0+.28,x1-.28,y0+.28,y1-.28;n,m=max(1,round((x1-x0)/.52)),max(1,round((y1-y0)/.52));u,v=(x1-x0)/n,(y1-y0)/m
 for i in range(n):
  for j in range(m):box(x0+(i+.5)*u,y0+(j+.5)*v,z+.11,u-.02,v-.02,.05,cols[(i+j)%2] if len(cols)==2 else pick(cols))
FLOOR={'nol-flat':('d9b98c','c98a5c'),'nol-courtyard':('e6d6b4','d9c49a'),'nol-tilehouse':('c96f45','bd6239'),'nol-watch':('8f6a4a','a57c56'),'nol-weaver':('efe2c6','c98a86'),'nol-stable':('c9a878','bb9868'),'nol-potter':('c96f45','e0b184'),
 'nol-terrace':('e6d6b4','6fa0a4'),'nol-gatehome':('e2c79a','c96f45'),'nol-arcade':('e6d6b4','b5633f'),'nol-dovecote':('d8c39a','c9ae82'),'nol-waterhouse':('9fc0b8','e6d6b4')}
def dome(x,y,z,r,c):
 """a plastered dome on a low drum, a ring of small lights, brass on top"""
 a,b=lime(*GLAZE[c]);turned(FLAT(x,y,z),[(r+.10,0),(r+.10,.12),(r,.16),(r,.62),(r+.12,.66),(r+.12,.78),(r*.98,.82)],a if c=='lime' else lime('efe0c0')[0],24)
 turned(FLAT(x,y,z+.80),[(r*.98,0),(r*1.02,.18*r),(r*.97,.45*r),(r*.80,.78*r),(r*.52,1.04*r),(r*.22,1.20*r),(.05,1.32*r),(0,1.34*r)],lambda i,j:(a,b)[i%4==0],24)
 for i in range(8):t=i*tau/8+.2;s=shift(x+(r)*cos(t),y+r*sin(t));box(0,0,z+.40,.17,.17,.30,LIT);axis(*s)
 turned(FLAT(x,y,z+.78+1.32*r),[(.05,0),(.13,.10),(.05,.20),(.09,.28),(.02,.40),(.02,.62),(0,.64)],BRASS,12)
def windtower(x,y,z,s,wall,band,wood):
 """a wind catcher: open slots high up on all four sides, beam ends to climb by"""
 h=2.3;box(x,y,z+h/2,s,s,h,wall[0]);box(x,y,z+.12,s+.16,s+.16,.24,wall[1]);box(x,y,z+h+.06,s+.24,s+.24,.14,wall[1]);box(x,y,z+h+.20,s+.06,s+.06,.16,band)
 for k in range(4):
  f=shift(x,y,k);shift(0,-s/2)
  for i in range(3):u=(i-1)*s*.29;box(u,-.015,z+1.62,s*.17,.05,.86,'2f221a');box(u,-.05,z+2.10,s*.22,.10,.08,band)
  for i in range(2):[bar([(u,.0,z+.62+i*.5),(u,-.30,z+.62+i*.5)],.09,.09,wood[0],(1,0,0)) for u in (-s*.26,s*.26)]
  axis(*f)
def garden(x,y,z,w,d,wall):
 """a kitchen garden in a brick bed, a small date palm in the corner"""
 box(x,y,z+.20,w,d,.40,wall[0]);box(x,y,z+.40,w+.08,d+.08,.07,wall[1]);box(x,y,z+.42,w-.22,d-.22,.08,'5a3f2a')
 for i in range(int(w*d*7)):u,v=x+rr(-w/2+.2,w/2-.2),y+rr(-d/2+.2,d/2-.2);puff(u,v,z+rr(.52,.66),rr(.13,.22),pick(LEAF));i%4==0 and ball(u,v,z+.80,.07,pick(['c8362a','e0a13c','d9702c']))
 px,py=x-w/2+.38,y+d/2-.38;T=lambda q:(px+.10*sin(q*1.2),py,z+.4+q);bar([T(q) for q in np.linspace(0,1.7,7)],.17,.17,'8a6440');X_,Y_,Z_=T(1.7)
 for i in range(9):
  a=i*tau/9;L=1.05;f=lambda q,o:(X_+cos(a)*L*q-sin(a)*o,Y_+sin(a)*L*q+cos(a)*o,Z_+.35*sin(pi*q*.9)-.42*q*q-abs(o)*.5)
  for j in range(5):
   q0,q1=j/5,(j+1)/5;w0,w1=[.17*sin(pi*min(1,q*.86+.10)) for q in (q0,q1)];c=LEAF[i%4]
   for sg in (-1,1):q=[f(q0,0),f(q1,0),f(q1,sg*w1),f(q0,sg*w0)];face(c,*q);face(c,*q[::-1])
def reed(x,y,z,w,d,wood):
 """a shade of reeds on four poles over a rug and cushions"""
 h=1.95
 for i in (-1,1):
  for j in (-1,1):bar([(x+i*w/2,y+j*d/2,z),(x+i*w/2,y+j*d/2,z+h)],.11,.11,wood[0],(1,0,0))
  bar([(x+i*w/2,y-d/2-.2,z+h),(x+i*w/2,y+d/2+.2,z+h)],.10,.10,wood[0],(1,0,0))
 n=round((d+.3)/.13)
 for i in range(n):v=y-d/2-.15+(i+.5)*(d+.3)/n;bar([(x-w/2-.25+rr(-.08,.08),v,z+h+.09),(x,v,z+h+.12),(x+w/2+.25+rr(-.08,.08),v,z+h+.09)],.105,.06,pick(timber('d9b866','c9a552','e4c87c')))
 rug(x,y,z,w-.4,d-.4)
def rug(x,y,z,w,d,cols=('a8322c','e0a13c','2f6f78','efe2c6')):
 """a woven rug in bands and diamonds with cushions along one edge"""
 c=lime(*cols);n=max(5,round(w/.2))
 for i in range(n):box(x-w/2+(i+.5)*w/n,y,z+.17,w/n+.002,d,.05,c[(0,1,0,2,0,3,0)[min(i,n-1-i)%7]])
 for j in range(max(2,round(d/.5))):v=y-d/2+(j+.5)*d/max(2,round(d/.5));solid([(x-.2,v,z+.19),(x,v-.2,z+.19),(x+.2,v,z+.19),(x,v+.2,z+.19)],[(x-.2,v,z+.22),(x,v-.2,z+.22),(x+.2,v,z+.22),(x,v+.2,z+.22)],c[1])
 for i in range(max(2,round(w/.55))):nu.solid;u=x-w/2+.28+i*(w-.56)/max(1,round(w/.55)-1);turned(FLAT(u,y+d/2-.12,z+.19),[(.18,0),(.25,.08),(.24,.18),(.12,.25),(0,.26)],c[(i+1)%4],10)
def terracework(bb,z,brick,limes,band,wood):
 n=_n[0];z+=.05
 if NAME in FLOOR:ground(bb,z-.05,lime(*FLOOR[NAME]));z+=.05
 for kind,x,y,*e in entries(TERRACE):
  if kind=='dome':dome(x,y,z,*e)
  elif kind=='wind':windtower(x,y,z,e[0],[limes[0],brick[0]],band[0],wood)
  elif kind=='garden':garden(x,y,z,*e,[brick[0],limes[0]])
  elif kind=='reed':reed(x,y,z,*e,wood)
  else:rug(x,y,z,*e)
