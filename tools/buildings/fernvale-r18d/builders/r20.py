"""What R20 adds to every building of Fernvale while r18_run.py builds it (AGRENOR_CLAY=2, the source for tools/buildings/clay/claypieces.py):
  chimneys   rubble stacks, wider at the foot, corbelled cap, instead of a pile of equal blocks
  windows    one that would stand half inside a swept eave is left out
  crafts     each house shows who lives there: two or three things of its owner's trade on the outer walls (CRAFTS), hung where the wall
             is free, never near a door. They are flat against the wall, so collision stays the game's.
Used by r18_run.py only. Lathe and bars as in decor_r18.py, which cannot be imported here (it installs the R18 hooks a second time)."""
import random
from math import *
import numpy as np
import agrenor_parts as ap
from agrenor_parts import box,solid,face,gem,pick,axis,rr
from talchor_roof import swept
from fx_markers import fx
IRON,DULL,WORN='38322e','504943','85807a';OAKS=['96602f','a56c38','8a552a','a26136'];LEAF='c9ccd2';ROPE='cdb585'
STONES=ap.rock[:5]
FLAT=lambda x,y,z:(lambda u,v,h:(x+u,y+v,z+h));FRONT=lambda x,y,z:(lambda u,v,h:(x+u,y-h,z+v));SIDE=lambda x,y,z:(lambda u,v,h:(x+h,y+u,z+v))
def turned(T,prof,c,n=16):
 cs=c if callable(c) else lambda i,j:c
 for j,((r0,z0),(r1,z1)) in enumerate(zip(prof,prof[1:])):
  for i in range(n):
   a,b=i*tau/n,((i+1)%n)*tau/n;P=lambda r,h,t:T(r*cos(t),r*sin(t),h);q=[P(r0,z0,a),P(r0,z0,b),P(r1,z1,b),P(r1,z1,a)]
   if r0<1e-4:q=q[1:]
   elif r1<1e-4:q=q[:3]
   face(cs(i,j),*q)
def bar(p,w,h,c,n=(0,-1,0)):swept(ap,[tuple(q) for q in p],w,h,c,n)
def arc(x,y,z,r,t,c,a0=0,a1=tau,n=16,sq=1):bar([(x+r*cos(a),y,z+r*sq*sin(a)) for a in np.linspace(a0,a1,n+1)],t,t,c)
def pot(x,y,z,s,c):turned(FLAT(x,y,z),[(a*s,b*s) for a,b in [(0,0),(.32,0),(.50,.30),(.52,.50),(.42,.74),(.24,.90),(.31,1.06),(.31,1.10),(.22,1.09),(0,.95)]],c,14)
# ---------------------------------------------------------------- chimney
def chimney(cx,cy,top,cap='iron',z0=4,wide=1.0):
 CW=1.02*wide;z=z0-.3;i=0
 while z<top-.05:
  hh=min(rr(.25,.38),top-z);k=1+.16*max(0,1-(z-z0)/max(.5,top-z0))**1.6;W=CW*k
  for side in range(4):
   n=pick([2,2,3]);e=[-W/2+(0 if (i+side)%2 else .15)]+[(-.5+(j+1)/n)*W+rr(-.07,.07) for j in range(n-1)]+[W/2-(.15 if (i+side)%2 else 0)]
   for a,b in zip(e,e[1:]):
    u,v,w,o=(a+b)/2,-W/2+.08,b-a-.02,rr(-.025,.025);px,py,dx,dy=[(u,v+o,w,.22),(-v+o,u,.22,w),(-u,-v+o,w,.22),(v+o,-u,.22,w)][side];box(cx+px,cy+py,z+hh/2,dx,dy,hh-.02,pick(STONES))
  box(cx,cy,z+hh/2,W-.2,W-.2,hh,STONES[2]);z+=hh;i+=1
 for dz,g,h in ((.05,.12,.11),(.16,.26,.12)):
  for a in (-1,1):
   for b in (-1,1):box(cx+a*(CW+g)/4,cy+b*(CW+g)/4,z+dz,(CW+g)/2-.015,(CW+g)/2-.015,h,pick(STONES))
 z+=.22
 if cap=='iron':
  for a in (-1,1):
   for b in (-1,1):box(cx+a*.32*wide,cy+b*.32*wide,z+.25,.08,.08,.55,IRON)
  turned(FLAT(cx,cy,z+.50),[(.56*wide,0),(.58*wide,.04),(.40*wide,.16),(.20*wide,.40),(.05,.62),(0,.64)],DULL,14);fx('smoke',cx,cy,top+1.25,r=.4*wide)
 else:
  for k in (-1,1) if wide<1.2 else (-1.5,0,1.5):turned(FLAT(cx+k*.23,cy,z),[(.20,0),(.20,.04),(.145,.09),(.155,.28),(.17,.42),(.205,.45),(.205,.53),(.15,.53),(.13,.40),(0,.36)],lambda i,j:'2a1d18' if j>7 else 'b56a45',16)
  fx('smoke',cx,cy,top+.7,r=.3*wide)
# ---------------------------------------------------------------- crafts: x along the wall, the wall at y=0, outside −y, B = how far things stand off it
B=-.30
def rail(w,z,pegs=0):
 box(0,-.20,z,w,.16,.13,pick(OAKS))
 for k in np.linspace(-w/2+.12,w/2-.12,max(2,pegs or 2)):turned(FRONT(k,-.26,z),[(.03,0),(.022,.08),(.034,.10),(0,.125)],pick(OAKS),8)
def head(x,z,s=1):turned(lambda u,v,h:(x+h*s,B-.03+u*s,z+v*s),[(0,-.13),(.05,-.13),(.055,-.09),(.04,-.05),(.048,0),(.04,.05),(.03,.10),(0,.14)],DULL,10)
def c_tools():
 """saw, hammer, mallet, square, auger on a peg rail"""
 rail(1.5,2.05,5);bar([(-.62,B,1.42),(-.60,B,1.98)],.05,.05,oak:=pick(OAKS))
 for x,a in ((-.42,1),):solid([(x-.07,B+.01,1.98),(x+.10,B+.01,1.98),(x+.05,B+.01,1.25),(x-.02,B+.01,1.25)],[(x-.07,B-.015,1.98),(x+.10,B-.015,1.98),(x+.05,B-.015,1.25),(x-.02,B-.015,1.25)],LEAF);box(x+.01,B,2.0,.24,.05,.13,oak)
 head(-.61,1.95);bar([(0,B,1.45),(.01,B,1.98)],.045,.045,pick(OAKS));box(0,B-.02,1.94,.26,.14,.15,pick(OAKS))
 box(.33,B,1.72,.05,.03,.52,WORN);box(.45,B,1.49,.28,.03,.05,WORN);bar([(.66,B,1.38),(.665,B,1.96)],.03,.03,DULL);bar([(.54,B,1.97),(.66,B,2.0),(.78,B,1.97)],.05,.05,pick(OAKS))
def c_axes():
 rail(1.2,2.0,4)
 for x,s in ((-.40,1),(.02,-1),(.42,1)):
  bar([(x,B,1.18),(x+.015,B,1.6),(x,B,2.0)],.05,.05,pick(OAKS));q=[(x+s*.02,1.98),(x+s*.13,2.02),(x+s*.25,2.10),(x+s*.27,1.90),(x+s*.23,1.76),(x+s*.12,1.86),(x+s*.02,1.88)]
  solid(*[[(u,B-.04*k,v) for u,v in q] for k in ((1,-1) if s>0 else (-1,1))],DULL)
def c_shoes():
 rail(1.3,1.98,4)
 for i,x in enumerate(np.linspace(-.48,.48,4)):arc(x,B-.03,1.78,.125,.045,DULL,-.95,pi+.95,14,1.12)
def c_ladder():
 """ladder hung lengthwise on two hooks"""
 for k in (-1,1):bar([(k*.7,-.16,1.60),(k*.7,-.42,1.58),(k*.7,-.44,1.70)],.05,.05,IRON,(1,0,0))
 for z in (1.68,2.06):bar([(-1.15,B,z),(0,B,z-.015),(1.15,B,z)],.075,.06,pick(OAKS))
 for x in np.linspace(-1.0,1.0,8):bar([(x,B,1.67),(x,B,2.07)],.045,.045,pick(OAKS))
def bunch(x,z,L,cols,r=.12):
 bar([(x,B,z),(x,B,z-.12)],.02,.02,ROPE)
 for i in range(26):a,q=rr(0,tau),rr(.3,1);u=r*q*cos(a);v=r*.7*q*sin(a);l=L*rr(.75,1.1);bar([(x+u*.15,B-.02+v*.15,z-.08),(x+u*.6,B-.04+v*.6,z-.10-l*.5),(x+u*1.3,B-.05+v*1.2,z-.10-l)],.045,.03,pick(cols),(0,-1,0))
 turned(FLAT(x,B-.01,z-.16),[(.045,0),(.052,.02),(.045,.05)],ROPE,8)
def c_herbs():
 """bunches of herbs drying on a pole"""
 for k in (-1,1):bar([(k*.72,-.1,2.12),(k*.72,-.34,2.10)],.06,.06,pick(OAKS),(1,0,0))
 bar([(-.85,B,2.13),(0,B,2.10),(.85,B,2.13)],.05,.05,pick(OAKS))
 for x,c in zip((-.62,-.32,-.02,.30,.60),(['819324','65721a','a3a84a'],['8a6fae','a58cc4','698c29'],['496121','698c29'],['d9b35a','c2963e','819324'],['b8586a','698c29','496121'])):bunch(x,2.10,rr(.42,.56),c)
def c_onions():
 """plaits of onions and maize under the eave"""
 rail(1.2,2.10,4)
 for x,cs,r in ((-.42,['c98a4a','b8763c','d9a45e'],.075),(.0,['e2b03a','d9982c','efc65a'],.055),(.42,['efe4cf','e0cfae','d8c0a0'],.065)):
  bar([(x,B,2.12),(x,B,1.2)],.03,.03,ROPE)
  for j in range(9):
   for k in (-1,0,1):gem(x+k*r*1.15+rr(-.01,.01),B-.05-(.05 if k==0 else 0),2.0-j*.095-(.04 if k==0 else 0),r*rr(.9,1.1),pick(cs))
def c_net():
 """fishing net over a pole with cork floats, two fish on a string"""
 for k in (-1,1):bar([(k*.8,-.1,2.12),(k*.8,-.36,2.10)],.06,.06,pick(OAKS),(1,0,0))
 bar([(-.95,B,2.13),(.95,B,2.13)],.05,.05,pick(OAKS));S=lambda u,v:(-.78+1.05*u,B-.03-.05*sin(u*9)*v,2.12-v*(.62+.22*sin(pi*u)))
 for i in range(11):
  for s in (0,1):bar([S(min(1,max(0,(i+(k if s else -k))/10)),k/6) for k in range(7)],.018,.018,'b8a888')
 for i in range(8):u,v,h=S(i/7,1);turned(SIDE(u,v,h),[(0,-.05),(.04,-.045),(.045,0),(.04,.045),(0,.05)],['c8643a','e4d3b0'][i%2],8)
 for x,l in ((.48,.46),(.68,.52)):
  bar([(x,B,2.12),(x,B,1.98)],.014,.014,ROPE);turned(lambda u,v,h:(x+u*.55,B-.03+v*.35,1.98-h),[(0,0),(.09,.07),(.125,.17),(.10,.29),(.04,l-.10),(.03,l-.07)],lambda i,j:'8fa9b4' if i%16<9 else 'd5dcd8',12);solid([(x-.02,B-.02,2.05-l),(x+.02,B-.02,2.05-l),(x+.10,B-.02,1.93-l),(x-.10,B-.02,1.93-l)],[(x-.02,B-.045,2.05-l),(x+.02,B-.045,2.05-l),(x+.10,B-.045,1.93-l),(x-.10,B-.045,1.93-l)],'7a96a4')
def c_oars():
 for k in (-1,1):bar([(k*.6,-.16,1.62),(k*.6,-.42,1.60),(k*.6,-.44,1.72)],.05,.05,IRON,(1,0,0))
 for z,s in ((1.70,1),(1.86,-1)):bar([(-s*1.0,B,z),(s*.55,B,z)],.05,.05,pick(OAKS));box(s*.83,B,z,.60,.035,.16,pick(OAKS));box(s*1.04,B,z,.17,.04,.165,'b8483a')
def c_hide():
 """a hide laced into a pole frame"""
 for k in (-1,1):bar([(k*.55,B,1.0),(k*.53,B,2.25)],.07,.07,pick(OAKS))
 for z in (1.08,2.17):bar([(-.66,B-.03,z),(.66,B-.03,z)],.07,.07,pick(OAKS))
 o=[(-.40,1.22),(-.20,1.30),(0,1.20),(.20,1.30),(.40,1.22),(.30,1.45),(.34,1.70),(.42,2.02),(.20,1.96),(.06,2.07),(-.06,2.07),(-.20,1.96),(-.42,2.02),(-.34,1.70),(-.30,1.45)]
 solid(*[[(x,B+k,z) for x,z in o] for k in (.012,-.022)],'b88a5c');solid(*[[(x*.55,B-.026+k,1.64+(z-1.64)*.55) for x,z in o] for k in (.012,-.012)],'94683f')
 for x,z in o[::2]:bar([(x,B-.02,z),(copysign(.54,x) if abs(x)>.1 else x,B-.02,z+(.02 if abs(x)>.1 else (.10 if z>1.6 else -.12)))],.014,.014,ROPE)
def c_antlers():
 solid(*[[(.17*cos(a),-.16+k,1.92+.23*sin(a)) for a in np.linspace(0,tau,15)[:-1]] for k in (0,-.09)],pick(OAKS));gem(0,-.30,1.95,.085,'e0cfae')
 for k in (-1,1):
  M=[(k*.05,-.32,2.0),(k*.22,-.38,2.06),(k*.38,-.40,2.22),(k*.42,-.38,2.46)];bar(M,.05,.05,'d8c3a0')
  for (x,y,z),(u,v) in zip(M[1:],((.05,.20),(.17,.13),(.10,.16))):bar([(x,y,z),(x+k*u*.6,y-.03,z+v*.6),(x+k*u,y-.05,z+v)],.035,.035,'e4d3b4')
def c_bow():
 rail(.9,2.02,3);bar([(-.30,B,1.05),(-.12,B,1.25),(-.07,B,1.55),(-.12,B,1.85),(-.30,B,2.05)],.045,.05,'8a552a');bar([(-.30,B,1.05),(-.30,B,2.05)],.012,.012,'e8dcc0')
 turned(lambda u,v,h:(.24+u+h*.10,B-.02+v,1.28+h),[(0,0),(.075,0),(.085,.25),(.095,.58),(.075,.58),(0,.50)],lambda i,j:'7a4a2c' if j!=2 else '9a6238',12)
 for i in range(5):x=.27+.03*(i-2);bar([(x,B-.02,1.75),(x+.02,B-.02,2.06)],.014,.014,'d8c3a0');box(x+.02,B-.02,2.0,.045,.012,.12,pick(['b8483a','efe4cf']))
def c_fleece():
 """shears, a crook and a washed fleece on a bar"""
 rail(1.4,2.08,4);bar([(.60,B,.95),(.60,B,1.95),(.56,B,2.14),(.44,B,2.18),(.38,B,2.06)],.05,.05,pick(OAKS))
 for i in range(70):u=rr(-1,1);gem(-.30+.30*u,B-.03-.06*rr(0,1),1.98-.72*rr(0,1)**.9*(1-.25*abs(u)),rr(.06,.10),pick(['f1e8d6','e6dac2','ddd0b6']))
 for k in (-1,1):solid([(.18+k*.015,B+.01,1.85),(.18+k*.06,B+.01,1.80),(.18+k*.02,B+.01,1.42)][::k],[(.18+k*.015,B-.015,1.85),(.18+k*.06,B-.015,1.80),(.18+k*.02,B-.015,1.42)][::k],WORN)
 arc(.18,B,1.90,.06,.024,DULL,0,pi,8)
def c_yarn():
 """skeins of dyed wool on pegs"""
 rail(1.5,2.05,6)
 for x,c in zip(np.linspace(-.63,.63,6),('b8483a','d9982c','6f8f4a','3f6f94','8a6fae','efe4cf')):
  for q in range(4):bar([(x-.05-.012*q,B-.02*q,2.03),(x-.085-.01*q,B-.03-.02*q,1.78),(x,B-.04-.02*q,1.56-.02*q),(x+.085+.01*q,B-.03-.02*q,1.78),(x+.05+.012*q,B-.02*q,2.03)],.035,.035,c)
  turned(FLAT(x,B-.04,1.92),[(.085,0),(.09,.02),(.085,.04)],ROPE,8)
def c_weave():
 """a woven blanket airing on a pole"""
 for k in (-1,1):bar([(k*.62,-.1,2.18),(k*.62,-.36,2.16)],.06,.06,pick(OAKS),(1,0,0))
 bar([(-.78,B,2.19),(.78,B,2.19)],.055,.055,pick(OAKS));cs=['b8483a','efe4cf','b8483a','3f6f94','3f6f94','efe4cf','d9982c','efe4cf','b8483a','b8483a','efe4cf'];S=lambda u,v:(-.52+1.04*u,B-.045-.03*sin(u*17)*(.3+v),2.21-.95*v-.02*sin(u*8))
 for j in range(11):
  for i in range(14):a,b,c,d=S(i/14,j/11),S((i+1)/14,j/11),S((i+1)/14,(j+1)/11),S(i/14,(j+1)/11);face(cs[j],d,c,b,a);face(cs[j],*[(x,y+.03,z) for x,y,z in (a,b,c,d)])
 for i in range(14):x,y,z=S((i+.5)/14,1);bar([(x,y,z),(x,y,z-.07)],.02,.02,'efe4cf')
def c_shield():
 """round shield over two spears"""
 for k in (-1,1):
  bar([(-k*.62,B+.03,1.12),(k*.50,B+.03,2.14)],.042,.042,pick(OAKS));x,z=k*.50,2.14;d=(k*.74,.67);n=(-d[1],d[0])
  P=lambda a,b:(x+d[0]*a+n[0]*b,z+d[1]*a+n[1]*b);q=[P(-.02,-.03),P(.06,-.065),P(.28,0),P(.06,.065),P(-.02,.03)];solid(*[[(u,B+.03+t,v) for u,v in q] for t in (.012,-.012)],LEAF)
 turned(FRONT(0,-.30,1.66),[(0,-.02),(.36,-.02),(.375,.01),(.36,.04),(.31,.045),(.17,.075),(.10,.09),(.09,.12),(0,.14)],lambda i,j:['8a552a',IRON,IRON,IRON,'35527a' if (i//4)%2 else 'd9c9a0','35527a' if (i//4)%2 else 'd9c9a0','eaa445','eaa445'][min(j,7)],24)
def c_scythe():
 rail(1.5,2.06,4);bar([(-.55,B,1.0),(-.30,B,1.5),(-.12,B,2.12)],.05,.05,pick(OAKS));bar([(-.12,B-.02,2.12),(.16,B-.03,2.20),(.42,B-.03,2.12),(.60,B-.03,1.94)],.10,.02,WORN)
 bar([(.42,B,.95),(.42,B,1.80)],.045,.045,pick(OAKS));box(.42,B,1.80,.46,.05,.05,pick(OAKS))
 for i in range(6):bar([(.22+i*.08,B,1.80),(.22+i*.08,B-.03,1.92)],.02,.02,'8a552a')
def c_shelf():
 """a shelf of crocks and jars"""
 box(0,-.24,1.62,1.3,.30,.06,pick(OAKS));box(0,-.40,1.60,1.33,.035,.09,'ce9154')
 for k in (-1,1):bar([(k*.45,-.06,1.28),(k*.45,-.12,1.46),(k*.45,-.33,1.58)],.06,.07,pick(OAKS),(1,0,0))
 for x,s,c in ((-.48,.30,'a8623c'),(-.17,.24,'6c8583'),(.08,.33,'c9b48a'),(.40,.27,'87543a')):pot(x,-.26,1.65,s,c)
def c_wood():
 """split logs stacked under a little ledge"""
 for k in (-1,1):box(k*.72,-.26,.55,.09,.30,1.1,pick(OAKS))
 box(0,-.28,1.13,1.66,.42,.06,pick(OAKS),0,.10)
 for j in range(6):
  for i in range(7-(j%2)):x=-.58+i*.193+(j%2)*.097;r=rr(.078,.104);turned(FRONT(x+rr(-.02,.02),-.10-rr(0,.05),.10+j*.165+rr(-.01,.01)),[(r,0),(r*rr(.9,1.05),.30),(r*.9,.315),(0,.32)],lambda a,b,c=pick(['5b3f24','6b4a2c','6a4a32']),d=pick(['d7a868','c9995a','dcb47a']):c if b==0 else d,8)
def c_peels():
 """a baker's peels, a sieve, and loaves on a board"""
 rail(1.3,2.12,4)
 for x in (-.46,-.18):bar([(x,B,1.0),(x,B,1.72)],.045,.045,pick(OAKS));solid(*[[(x+u,B+k,1.70+v) for u,v in ((-.03,0),(.03,0),(.13,.12),(.13,.34),(.06,.42),(-.06,.42),(-.13,.34),(-.13,.12))] for k in (.015,-.015)],'c9995a')
 turned(FRONT(.30,-.26,1.86),[(0,.02),(.20,.02),(.20,-.02),(.225,-.02),(.225,.09),(.20,.09),(.20,.03)],lambda i,j:'e8dcc0' if j==0 else 'a56c38',20);box(.30,-.26,1.38,.70,.30,.05,pick(OAKS))
 for i in range(3):turned(lambda u,v,h:(.08+i*.22+u*.9,-.27+h,1.45+v*.8),[(0,-.12),(.06,-.10),(.09,0),(.06,.10),(0,.12)],pick(['c8843c','b8722e','d49a50']),10)
def c_lute():
 """books on a shelf and a lute beside them"""
 box(-.18,-.24,1.55,.95,.28,.06,pick(OAKS));box(-.18,-.39,1.53,.98,.035,.09,'ce9154');x=-.60
 for i in range(8):w=rr(.05,.09);h=rr(.24,.34);box(x+w/2,-.25,1.58+h/2,w-.006,.20,h,pick(['8a3a2a','35527a','4a5a3a','7a5a30','6a3a5a']));x+=w
 pot(.12,-.25,1.58,.24,'6c8583');turned(FRONT(.52,-.20,1.42),[(0,0),(.17,.0),(.19,.05),(.15,.12),(0,.14)],lambda i,j:'b8722e' if j<3 else 'c98f4c',18);bar([(.52,-.30,1.55),(.52,-.27,2.02)],.05,.035,'5b3f24');box(.52,-.25,2.08,.09,.04,.14,'5b3f24')
#        half width, bottom, top
SIZE=dict(tools=(.85,1.2,2.2),axes=(.75,1.1,2.2),shoes=(.75,1.5,2.1),ladder=(1.2,1.5,2.2),herbs=(.92,1.3,2.25),onions=(.70,1.1,2.2),net=(1.0,1.1,2.25),oars=(1.2,1.5,2.05),hide=(.72,.9,2.35),antlers=(.65,1.6,2.75),bow=(.55,1.0,2.15),
 fleece=(.8,.95,2.25),yarn=(.85,1.45,2.15),weave=(.85,1.1,2.3),shield=(.85,1.0,2.4),scythe=(.85,.9,2.25),shelf=(.75,1.2,2.1),wood=(.90,.0,1.22),peels=(.75,.9,2.25),lute=(.78,1.2,2.25))
CRAFTS={'house':'shield shelf wood','villager-1':'tools ladder shelf','villager-2':'axes wood wood','villager-3':'hide antlers bow','villager-4':'net oars shelf','villager-5':'fleece wood shelf','villager-6':'yarn weave','villager-7':'herbs herbs shelf','villager-8':'weave shelf',
 'cottage-green':'shoes tools','cottage-timber':'shield wood','house-tall-half':'scythe onions','house-plaster-green':'onions ladder','farmhouse-long':'scythe onions wood','log-hut':'antlers axes wood','brookmere-watermill':'ladder shelf','fernvale-mill-granary':'ladder onions',
 'bakery-a':'peels wood','house-hero-a':'shield shelf wood','house-hero-b':'wood shelf','house-mira-a':'lute wood','house-mira-b':'herbs shelf'}
def craft(name):
 """hang the owner's things: longest free walls first, one a side, then a second round"""
 names=CRAFTS.get(name,'').split()
 if not names:return
 rng=random.Random(sum(map(ord,name)));axis();P=np.array(ap.V);T=P[np.array(ap.F)];lo,hi=T.min(1),T.max(1);walls=[b for b in ap.site['blocks'] if b['role']=='wall' and 'd' in b and min(b['w'],b['d'])>1.2];doors=[(d['x'],d['y']) for d in ap.site['doors']];spots=[]
 col=np.array([ap.C[f[0]] for f in ap.F]);timber=np.isin(col,[ap.wood,ap.oak,ap.dark,'965027','905934','ae6532',*ap.rock]);shut=np.isin(col,['707640','565f30','808144','465025']);glass=(col==ap.light)|shut;grow=np.zeros((len(col),2));grow[col==ap.light]=(.34,.22);grow[shut]=(.06,.02)
 for b in walls:
  for k,sg,f in ((1,-1,0),(0,1,1),(1,1,2),(0,-1,3)):
   L=b['w'] if k==1 else b['d'];c=(b['x'],b['y']);off=c[k]+sg*(b['d'] if k==1 else b['w'])/2
   a=(lo[:,k]-off)*sg;q=(hi[:,k]-off)*sg;rmax=np.maximum(a,q);rmin=np.minimum(a,q);near=((rmax>.24)&(rmin<1.0)&~timber)|(((rmax>.05)&(rmin<.6))&glass)|((rmax>.34)&(rmin<1.0));wall=(rmax>-.45)&(rmax<.2)
   spots.append((L,k,sg,f,off,c[1-k],lo[near][:,[1-k,2]]-grow[near],hi[near][:,[1-k,2]]+grow[near],lo[wall][:,[1-k,2]],hi[wall][:,[1-k,2]]))
 used=[];left=list(names);done=[]
 for turn,sc in ((0,1),(1,1),(0,.8),(1,.8),(1,.64)):   # where a wall is crowded the thing is made smaller
  for L,k,sg,f,off,c,nl,nh,wl,wh in sorted(spots,key=lambda s:(s[3] not in (0,1),-s[0])):
   if turn==0 and any(u[0]==f for u in used):continue
   for n in list(left):
    w,z0,z1=SIZE[n];zc=0 if z0<.1 else 1.72;w,z0,z1=w*sc,zc+(z0-zc)*sc,zc+(z1-zc)*sc;best=None
    for t in np.arange(-L/2+w+.12,L/2-w-.1,.15):
     a=c+t;x,y=(off,a) if k==0 else (a,off)
     if any(hypot(x-dx,y-dy)<w+1.05 for dx,dy in doors) or any(u[0]==f and abs(u[1]-off)<.6 and abs(u[2]-a)<w+u[3]+.15 for u in used):continue
     ox,oy=(off+sg*.6,a) if k==0 else (a,off+sg*.6)
     if any(abs(ox-b['x'])<b['w']/2+.1 and abs(oy-b['y'])<b['d']/2+.1 for b in walls):continue
     if ((nl[:,0]<a+w)&(nh[:,0]>a-w)&(nl[:,1]<z1)&(nh[:,1]>z0+.03)).any():continue
     if not all(((wl[:,0]<=a+i*w*.8)&(wh[:,0]>=a+i*w*.8)&(wl[:,1]<=z0+.2+j)&(wh[:,1]>=z0+.2+j)).any() for i in (-1,0,1) for j in (0,(z1-z0)*.8)):continue
     s=abs(t)+rng.random()*.3
     if best is None or s<best[0]:best=(s,x,y,a)
    if best:
     _,x,y,a=best;axis(x+(sg*-.10 if k==0 else 0),y+(sg*-.10 if k==1 else 0),f);v0=len(ap.V);globals()['c_'+n]()
     for i in range(v0,len(ap.V)):q=list(ap.V[i]);q[1-k]=a+(q[1-k]-a)*sc;q[2]=zc+(q[2]-zc)*sc;ap.V[i]=tuple(q)
     used.append((f,off,a,w));left.remove(n);done.append(n+'@'+'SENW'[f]);break
 axis();print('crafts',name,done,'no room for',left)
# ---------------------------------------------------------------- windows that the roof cuts through
WINS=[]
def watch(win):
 if getattr(win,'r20',False):return win
 def g(x,*a,**k):
  z=a[1] if len(a)>1 and win.__name__=='win' else a[0];n=len(ap.F);u=ap.pt(x,(a[0] if win.__name__=='win' else 0)-.18,z);r=win(x,*a,**k);WINS.append((n,len(ap.F),u));return r
 g.r20=True;g.__name__=win.__name__;return g
def buried(ROOFS):
 k=0
 for a,b,(x,y,z) in WINS:
  for X,Y,A,Bx,p in ROOFS:
   dx,dy=x-X,y-Y;lx=dx*A+dy*Bx;ly=-dx*Bx+dy*A
   if abs(lx)<p.r and abs(ly)<p.D-.05 and z-.55<p.height(1 if lx>=0 else -1,abs(lx)/p.r,ly)<z+.55:
    for i in range(a,b):ap.F[i]=(ap.F[i][0],)*3
    k+=1;break
 WINS.clear();print('windows inside a roof, left out:',k)
