"""Nuleth · Nulasa · R20"""
from realm_kit import *
from windows import kind,plate,trough,propped,baybox,hoop
import nuance_realms as nr
G=stone('7e848a','8a9096','747a80','90969b',cell=1);G2=stone('a3a8ac','979da2',cell=1);S='eef2f5';lime(S);LOG=timber('6b4c38','765540','604432','80604a');DK=timber('3a2920')[0];CUT=timber('b48a5c')[0];CR=paint('7a2430','862a36');lime('7a2431','c9b27a')
slates('4c5560 565f6b 454d58 606a76 515a66','3e4650 4a535f 565f6b 303740')
def deep(x,z,w=.52,h=.86):
 pane(x,z,w,h,-.02)
 for k in (-1,1):box(x+k*(w/2+.12),-.11,z,.24,.28,h+.06,pick(G2));solid(*[[(x+k*u,y,z+h/2+v) for u,v in ((-.02,.36),(-.02,.60),(w/2+.36,.21),(w/2+.36,-.03))][::(k if y<0 else -k)] for y in (.02,-.30)],G2[0])
 box(x,-.16,z-h/2-.10,w+.62,.36,.18,pick(G2))
# relatives of the two windows (windows.py says who wears them): same dressed granite, logs, shutter paint, slates and snow
def two(x,z):
 """two lights with a granite post between, one gabled lintel"""
 for k in (-1,1):pane(x+k*.26,z,.36,.92,-.02,1,3);box(x+k*.55,-.11,z,.22,.28,.98,pick(G2))
 box(x,-.13,z,.15,.26,.96,G2[1]);plate([(x-.82,z+.46),(x+.82,z+.46),(x+.82,z+.64),(x,z+.88),(x-.82,z+.64)],.02,-.30,G2[0]);box(x,-.16,z-.55,1.46,.36,.18,pick(G2))
def slit(x,z):
 """a guard's slit in splayed blocks"""
 box(x,-.02,z,.24,.05,1.10,LIT);box(x,-.06,z,.24,.05,.05,'33241a')
 for k in (-1,1):
  for j in range(3):box(x+k*(.30 if j%2 else .34),-.10,z-.37+j*.37,.34 if j%2 else .42,.26,.355,pick(G2))
 box(x,-.13,z+.68,1.0,.32,.26,G2[0]);box(x,-.13,z-.64,.86,.30,.17,G2[1])
def round_(x,z):
 """a round light in cut granite"""
 disc(x,z,.33,LIT,-.05);hoop(x,z,.31,.22,9,G2,.02,-.26);box(x,-.12,z,.60,.05,.06,DK);box(x,-.12,z,.06,.05,.60,DK)
def shutstone(x,z):
 """the deep window with boarded winter shutters folded back on the stone"""
 deep(x,z,.50,.84)
 for k in (-1,1):
  planks(x+k*.70,z-.44,.36,.88,CR,-.27,2)
  for v in (-.26,.26):box(x+k*.70,-.325,z+v,.38,.03,.07,IRON)
def rowlog(x,z):
 """three small square lights under one notched board"""
 for k in (-1,0,1):pane(x+k*.38,z,.27,.52,-.10,1,2)
 for u in (-.62,-.19,.19,.62):box(x+u,-.20,z,.12,.20,.62,DK)
 box(x,-.24,z+.40,1.48,.28,.18,LOG[3]);box(x,-.24,z-.36,1.44,.28,.14,DK);n=8
 for i in range(n):u=x-.70+(i+.5)*1.40/n;plate([(u-.08,z+.31),(u,z+.20),(u+.08,z+.31)],-.36,-.40,LOG[1])
def baylog(x,z):
 """a boarded window seat over the street, slates and snow of its own"""
 baybox(x,z,1.14,1.12,.52,LOG[0],DK,lambda w,h,n=3:pane(0,0,w,h,-.02,n,2),ap.red,DK);planks(x,z-.54,1.10,.26,CR,-.54,6);drift(x,-.34,z+.76,.62,.20,.12,S)
def hunglog(x,z):
 """a storm shutter hinged above, propped on sticks, snow lying on it"""
 pane(x,z,.62,.72,-.10,2,2);frame(x,z,.62,.72,.12,DK,-.20,.18);propped(x,z+.50,.88,.80,CR,DK,-.24);drift(x,-.50,z+.30,.36,.16,.09,S)
def headlog(x,z):
 """carved gable board above, shutters, a box of fir sprigs and red berries below"""
 lightlog(x,z);plate([(x-.66,z+.52),(x+.66,z+.52),(x+.50,z+.66),(x,z+.92),(x-.50,z+.66)],-.10,-.32,LOG[3]);diamond(x,z+.68,.10,CUT,-.34,.05);trough(x,z-.46,.92,[LOG[1],DK],-.34,['a8323a','c04a44','eef2f5'],('3f5a44','4c6a50'))
GWIN=dict(two=two,slit=slit,round=round_,shut=shutstone);LWIN=dict(row=rowlog,bay=baylog,hung=hunglog,head=headlog);WIDE=dict(row=.70,bay=.54,hung=.46)
def lightlog(x,z,w=.52,h=.80,shut=True):
 pane(x,z,w,h,-.10);frame(x,z,w,h,.12,DK,-.20,.18)
 if shut:
  for k in (-1,1):
   for i in range(2):box(x+k*(w/2+.23+i*.16),-.24,z,.15,.06,h+.10,pick(CR))
   for v in (-.28,.28):box(x+k*(w/2+.31),-.285,z+v,.30,.03,.06,IRON)
def nul_granite():
 """granite below, whole logs above, a 58° slate roof that flares at the eave, carved ridge beam, wind porch; a bronze bell by the door"""
 b=(-2.4,2.4,-2.6,2.6);H1,H=2.75,4.95;up=(-2.5,2.5,-2.7,2.7)
 axis();box(0,0,H1/2,4.8,5.2,H1,G[0]);core(0,0,(H1+H)/2,4.9,5.3,H-H1,DK);place('wall',0,0,5.1,5.5)
 for f in 'SENW':
  L=side(b,f);xs=[-1.45,1.45] if f in 'EW' else [-1.2,1.2]
  if f=='E':xs=[-1.55]
  holes=[(x-.5,x+.5,1.15,2.55) for x in xs]
  courses(L,0,.42,.42,.95,G2,[],.30,-.08);courses(L,.42,H1,.39,.74,G,holes,.18,-.04);quoins(L,.42,H1,G2)
  for i,x in enumerate(xs):k=kind(i,'g');GWIN[k](x,1.80) if k else deep(x,1.80)
  box(0,-.10,H1+.07,L+.42,.40,.17,G2[1])
  L=side(up,f);xs=[-1.3,1.3] if f in 'EW' else [-1.05,1.05];holes=[(x-.36,x+.36,H1+.62,H1+1.62) for x in xs]
  logwall(L,H1+.16,H+.1,LOG,CUT,holes,.34,'SENW'.index(f)%2)
  for i,x in enumerate(xs):k=kind(i,'l');LWIN[k](x,H1+1.12) if k else lightlog(x,H1+1.12)
 axis();p=roof_on(Kick,5.0+1.75,5.4+1.5,2.5,H,1.60,.36,(DK,LOG[1],timber('7a5a40')[0],DK,IRON))
 for f in 'SN':
  L=side(up,f);t=under(p,2.7);infill(L,H,t,DK);logwall(L,H+.1,H+3.6,LOG,CUT,[(-.36,.36,H+.62,H+1.62)],0,0,half(under(p,2.7,.24),L));lightlog(0,H+1.12,.48,.80,False)
 axis()
 for k in (-1,1):snow(p,k,.80,1.035,.13,S)
 # the carved ridge beam, sawtooth cut, and its two posts
 rz=p.height(1,0,0)+.30;D=p.D+.22;box(0,0,rz,.26,2*D,.36,DK);n=round(2*D/.42)
 for i in range(n):y=-D+(i+.5)*2*D/n;solid([(-.10,y-.17,rz+.17),(.10,y-.17,rz+.17),(.10,y+.17,rz+.17),(-.10,y+.17,rz+.17)],[(-.08,y-.02,rz+.42),(.08,y-.02,rz+.42),(.08,y+.02,rz+.42),(-.08,y+.02,rz+.42)],LOG[1])
 for k in (-1,1):
  y=k*D;box(0,y,rz+.18,.24,.24,1.45,DK)
  for z in (-.16,.38):box(0,y,rz+z,.66,.15,.15,LOG[3])
  solid([(-.02,y-.02,rz+.86),(.02,y-.02,rz+.86),(.02,y+.02,rz+.86),(-.02,y+.02,rz+.86)],[(-.21,y-.21,rz+1.10),(.21,y-.21,rz+1.10),(.21,y+.21,rz+1.10),(-.21,y+.21,rz+1.10)],LOG[3]);solid([(-.21,y-.21,rz+1.10),(.21,y-.21,rz+1.10),(.21,y+.21,rz+1.10),(-.21,y+.21,rz+1.10)],[(-.02,y-.02,rz+1.36),(.02,y-.02,rz+1.36),(.02,y+.02,rz+1.36),(-.02,y+.02,rz+1.36)],LOG[3])
 nr.roofwork(p,LOG[1:],LOG[3],[DK,LOG[1]])
 # granite stack, a flat slab on four stubs
 cx,cy=-1.2,1.4;t=rz+.35;blocks_stack(cx,cy,H+1.3,t,.98,G);box(cx,cy,t+.07,1.14,1.14,.15,G2[0])
 for i in (-1,1):
  for j in (-1,1):box(cx+i*.38,cy+j*.38,t+.29,.22,.22,.30,G2[1])
 box(cx,cy,t+.53,1.30,1.30,.19,G2[0]);drift(cx,cy,t+.61,.60,.60,.15,S);fx('smoke',cx,cy,t+.9,r=.3)
 # wind porch on the +x side: its own walls, door and roof
 q=(2.4,3.8,-.15,1.75);axis();box(3.1,.8,1.2,1.4,1.9,2.4,G[0]);place('wall',3.1,.8,1.4,1.9)
 for f in 'SN':L=side(q,f);courses(L,0,2.42,.39,.7,G,[],.18,-.02)
 L=side(q,'E');courses(L,0,2.42,.39,.5,G2,[(-.52,.52,0,2.5)],.24,-.03);planks(0,.06,.98,2.02,CR,-.06,5);trigger('main',0,-.62)
 for z in (.45,1.05,1.65):box(0,-.125,z,.94,.04,.09,IRON)
 ball(.34,-.16,1.1,.05,BRASS);nr.dress_door(nr.next_dress(),0,.06,.98,2.02,-.14,LOG[3])
 for k in (-1,1):solid(*[[(k*u,y,v) for u,v in ((-.02,2.40),(-.02,2.66),(.86,2.24),(.86,1.98))][::(k if y<0 else -k)] for y in (.02,-.26)],G2[0])
 box(0,-.42,.06,1.5,.62,.13,G2[1])
 axis(3.2,.8,1);v=roof_on(Kick,1.9+.95,2.15,.95,2.42,1.55,.32,(DK,LOG[1],LOG[3],DK,IRON))
 for k in (-1,1):snow(v,k,.70,1.03,.10,S,.04)
 L=side(q,'E');axis(3.8,.8,1);infill(1.9,2.42,lambda x:v.height(1,min(1,abs(x)/v.r),v.D-.3)-.12,DK);logwall(1.9,2.62,4.0,LOG,CUT,[],0,0,half(lambda x:v.height(1,min(1,abs(x)/v.r),0)-.22,1.9))
 # Nulasa: a small bronze bell beside the door, and the crimson cloth
 axis(3.8,.8,1);bar([(-.90,-.02,2.30),(-.90,-.34,2.36),(-.90,-.52,2.28)],.07,.07,DK,(1,0,0));turned(FLAT(-.90,-.46,1.80),[(.215,0),(.20,.05),(.145,.16),(.125,.28),(.07,.36),(0,.38)],'b5813c',16);bar([(-.90,-.46,2.18),(-.90,-.46,2.28)],.03,.03,IRON);ball(-.90,-.46,1.80,.05,IRON)
 lantern(.86,-.40,2.05)
 side(up,'S');cloth(0,H1+1.75,.62,1.45,'7a2431','c9b27a',-.30,True)
 axis();drift(-2.1,-2.95,0,.75,.34,.36,S);drift(2.75,2.3,0,.36,.62,.34,S)
 finish()
# ---------------------------------------------------------------- the locked parts as pieces
def granite(b,H1,wins,gaps={},w=.52,h=.86,cap=True):
 """ground storey; wins: face → x of the deep windows; gaps: face → [(x0,x1,top)] left open for doors"""
 body(b,0,H1,G[0])
 for f in 'SENW':
  L=side(b,f);xs=wins.get(f,[]);gp=gaps.get(f,[]);K=[kind(i,'g'+f,'g') for i in range(len(xs))];holes=[(x-w/2-(.40 if k=='two' else .24),x+w/2+(.40 if k=='two' else .24),1.80-h/2-.22,1.80+h/2+.32) for x,k in zip(xs,K)]+[(p,q,0,t) for p,q,t in gp]
  courses(L,0,.42,.42,.95,G2,[(p,q,0,.42) for p,q,_ in gp],.30,-.08);courses(L,.42,H1,.39,.74,G,holes,.18,-.04);quoins(L,.42,H1,G2)
  for x,k in zip(xs,K):GWIN[k](x,1.80) if k else deep(x,1.80,w,h)
  if cap:box(0,-.10,H1+.07,L+.42,.40,.17,G2[1])
def logs(b,z0,H,wins,gaps={},shut=True):
 """log storey(s) above; wins: face → [(x, z of the middle)]"""
 body((b[0]+.05,b[1]-.05,b[2]+.05,b[3]-.05),z0,H,DK)
 for i,f in enumerate('SENW'):
  L=side(b,f);w=wins.get(f,[]);K=[kind(j,'l'+f,'l') for j in range(len(w))];logwall(L,z0+.16,H+.1,LOG,CUT,[(x-WIDE.get(k,.36),x+WIDE.get(k,.36),z-.5,z+.5) for (x,z),k in zip(w,K)]+gaps.get(f,[]),.34,i%2)
  for (x,z),k in zip(w,K):LWIN[k](x,z) if k else lightlog(x,z,shut=shut)
def steep(b,H,a=0,s=1.60,over=(.875,.75),attic=True,sides=None,drifts=True,beam=True,tile=.36):
 """the straight 58° slates with the snow-kick eave, log gables, snow and the notched ridge beam; ridge along y (a = 0) or x (1). Leaves the frame on the roof"""
 W,D=middle(b,a);p=roof_on(Kick,W+2*over[0],D+2*over[1],W/2,H,s,tile,(DK,LOG[1],LOG[3],DK,IRON))
 for f in sides or ends(a):
  L=side(b,f);infill(L,H,under(p,D/2),DK);hole=[(-.36,.36,H+.62,H+1.62)] if attic else []
  logwall(L,H+.1,H+s*W/2+.3,LOG,CUT,hole,0,0,half(under(p,D/2,.24),L))
  if attic:lightlog(0,H+1.12,.48,.80,False)
 middle(b,a)
 if drifts:
  for k in (-1,1):snow(p,k,.80,1.035,.13,S)
 if beam:ridgebeam(p)
 nr.roofwork(p,LOG[1:],LOG[3],[DK,LOG[1]])   # the main roofs, not the small ones over a porch
 return p
def ridgebeam(p,h=1.45):
 rz=p.height(1,0,0)+.30;D=p.D+.22;box(0,0,rz,.26,2*D,.36,DK);n=round(2*D/.42);q=h/1.45
 for i in range(n):y=-D+(i+.5)*2*D/n;solid([(-.10,y-.17,rz+.17),(.10,y-.17,rz+.17),(.10,y+.17,rz+.17),(-.10,y+.17,rz+.17)],[(-.08,y-.02,rz+.42),(.08,y-.02,rz+.42),(.08,y+.02,rz+.42),(-.08,y+.02,rz+.42)],LOG[1])
 for k in (-1,1):
  y=k*D;box(0,y,rz+.18,.24,.24,h,DK)
  for z in (-.16,.38):box(0,y,rz+z,.66,.15,.15,LOG[3])
  t=rz+.18+h/2-.045;sq=lambda e,z:[(-e,y-e,z),(e,y-e,z),(e,y+e,z),(-e,y+e,z)]
  solid(sq(.02,t),sq(.21*q,t+.24*q),LOG[3]);solid(sq(.21*q,t+.24*q),sq(.02,t+.50*q),LOG[3])
def stack(x,y,z0,t,s=.98):
 """granite chimney at world (x,y): a flat slab on four stubs, snow on top; or a round fieldstone one, or two clay pots on the stack"""
 axis();k=nr.next_chimney()
 if k=='round':
  r=s*.52;n=round((t+.35-z0)/.28)
  for i in range(n):
   m=9;zz=z0+(i+.5)*(t+.35-z0)/n
   for j in range(m):e=(j+(i%2)*.5)*tau/m;ball(x+r*.86*cos(e),y+r*.86*sin(e),zz,.20,pick(G+G2))
  turned(FLAT(x,y,z0),[(r*.85,0),(r*.85,t+.35-z0)],G[0],14);turned(FLAT(x,y,t+.30),[(r+.24,0),(r+.24,.10),(.10,.62),(0,.64)],pick(ap.red),14);turned(FLAT(x,y,t+.46),[(r+.10,0),(r*.72,.28),(.06,.56),(0,.56)],S,14);fx('smoke',x,y,t+1.1,r=.3);return
 if k=='pots':
  blocks_stack(x,y,z0,t,s,G);box(x,y,t+.08,s+.22,s+.22,.18,G2[0])
  for e in (-1,1):turned(FLAT(x+e*s*.25,y,t+.16),[(.17,0),(.15,.10),(.13,.62),(.18,.68),(.18,.78),(.11,.78),(.10,.5)],lime('b5633f','a4562f')[0],14)
  drift(x,y-s*.3,t+.17,s*.5,.16,.10,S);fx('smoke',x-s*.25,y,t+1.0,r=.25);return
 blocks_stack(x,y,z0,t,s,G);box(x,y,t+.07,s+.16,s+.16,.15,G2[0])
 for i in (-1,1):
  for j in (-1,1):box(x+i*s*.39,y+j*s*.39,t+.29,.22,.22,.30,G2[1])
 box(x,y,t+.53,s+.32,s+.32,.19,G2[0]);drift(x,y,t+.61,s*.61,s*.61,.15,S);fx('smoke',x,y,t+.9,r=.3)
def crimson_door(x,w=.98,h=2.02,y=-.06):
 planks(x,.06,w,h,CR,y,5 if w<1.3 else 8)
 for z in (.45,1.05,1.65):box(x,y-.065,z,w-.04,.04,.09,IRON)
 for k in ((1,) if w<1.3 else (-1,1)):ball(x+(k*.34 if w<1.3 else k*.12),y-.10,1.1,.05,BRASS)
 if w<1.3:nr.dress_door(nr.next_dress(),x,.06,w,h,y-.08,LOG[3])
def lintel(x,w,z,y=-.26,c=0):
 for k in (-1,1):solid(*[[(x+k*u,v,t) for u,t in ((-.02,z),(-.02,z+.26),(w,z-.16),(w,z-.42))][::(k if v<0 else -k)] for v in (.02,y)],G2[c])
def wind(b,f,x,w=1.9,dep=1.4,bell=True,dw=.98,H0=2.42):
 """the wind porch on face f of block b, at x along it: own walls, own steep roof, its door outward"""
 side(b,f);shift(x,0);box(0,-dep/2,H0/2,w,dep,H0,G[0])
 for k in (-1,1):s=shift(k*w/2,-dep/2,1 if k>0 else 3);courses(dep,0,H0,.39,.7,G,[],.18,-.02);axis(*s)
 s=shift(0,-dep);courses(w,0,H0,.39,.5,G2,[(-dw/2-.03,dw/2+.03,0,2.5)],.24,-.03);crimson_door(0,dw);lintel(0,dw/2+.37,2.40);box(0,-.42,.06,dw+.5,.62,.13,G2[1])
 lantern(w/2-.09,-.40,2.05)
 if bell:bronze(-w/2+.05)
 axis(*s);shift(0,-dep/2+.10);v=roof_on(Kick,w+.95,dep+.75,w/2,H0,1.55,.32,(DK,LOG[1],LOG[3],DK,IRON))
 for k in (-1,1):snow(v,k,.70,1.03,.10,S,.04)
 shift(0,-dep/2-.10);infill(w,H0,lambda q:v.height(1,min(1,abs(q)/v.r),v.D-.3)-.12,DK);logwall(w,H0+.2,H0+w*.85,LOG,CUT,[],0,0,half(lambda q:v.height(1,min(1,abs(q)/v.r),0)-.22,w))
def bronze(x,s=1,z=1.80):
 """Nulasa's bronze bell on its bracket"""
 bar([(x,-.02,z+.5),(x,-.34,z+.56),(x,-.52,z+.48)],.07,.07,DK,(1,0,0));turned(FLAT(x,-.46,z),[(.215*s,0),(.20*s,.05*s),(.145*s,.16*s),(.125*s,.28*s),(.07*s,.36*s),(0,.38*s)],'b5813c',16);bar([(x,-.46,z+.38*s),(x,-.46,z+.48)],.03,.03,IRON);ball(x,-.46,z,.05*s,IRON)
def hood(b,f,x,w=2.1,dep=1.05,dw=.98,bell=True,H0=2.55):
 """where the street leaves no room for a closed porch: the same steep little roof on two log posts and granite cheeks"""
 side(b,f);shift(x,0);crimson_door(0,dw,2.05,-.10);lintel(0,dw/2+.37,2.42,-.30)
 for k in (-1,1):box(k*(dw/2+.16),-.12,1.1,.28,.32,2.2,G2[0]);box(k*(w/2-.14),-dep/2,.45,.30,dep-.05,.90,pick(G));box(k*(w/2-.14),-dep+.16,H0/2+.42,.22,.22,H0-.84,LOG[0]);bar([(k*(w/2-.14),-dep+.16,H0-.7),(k*(w/2-.62),-dep+.16,H0-.12)],.13,.13,LOG[1])
 box(0,-dep+.16,H0,w+.1,.24,.24,LOG[2]);box(0,-dep/2,.06,w-.5,dep,.13,G2[1]);lantern(w/2-.14,-dep-.10,1.95)
 if bell:bronze(-w/2-.12)
 shift(0,-dep/2+.02);v=roof_on(Kick,w+.75,dep+.55,w/2,H0+.05,1.5,.32,(DK,LOG[1],LOG[3],DK,IRON))
 for k in (-1,1):snow(v,k,.70,1.03,.09,S,.04)
 shift(0,-dep/2+.02);t=lambda q:v.height(1,min(1,abs(q)/v.r),v.D-.3)-.12;infill(w,H0+.1,t,DK);logwall(w,H0+.12,H0+w*.8,LOG,CUT,[],0,0,half(lambda q:t(q)-.1,w))
def dormer(p,k,y,t=.52,w=1.25,h=1.15):
 """a log dormer on slope k of the roof whose frame is current, at y along the ridge"""
 r=p.r;x=k*t*r;z=p.height(1,t,y);s=shift(x,y,1 if k>0 else 3);dep=h/1.6+.7;zb=z-.25;zt=z+h
 box(0,dep/2-.05,(zb+zt)/2,w,dep,zt-zb,DK);logwall(w,zb,zt,LOG,CUT,[(-.36,.36,z+.18,z+1.02)],.14);lightlog(0,z+.60,.48,.74,False)
 q=shift(0,dep/2+.18);v=roof_on(Kick,w+.65,dep+1.05,w/2,zt,1.45,.32,(DK,LOG[1],LOG[3],DK,IRON))
 for e in (-1,1):snow(v,e,.62,1.03,.08,S,.03)
 axis(*q);infill(w,zt,lambda q:v.height(1,min(1,abs(q)/v.r),v.D-.3)-.12,LOG[0]);axis(*s)
def banner(f,b,x,z,w=.62,h=1.45):side(b,f);cloth(x,z,w,h,'7a2431','c9b27a',-.30,True)
def woodpile(x0,n,m,y=-.95):
 """split logs, ends to the street, in the current wall frame"""
 for i in range(m):
  for j in range(n):r=rr(.115,.135);log_end(x0+j*.27+(i%2)*.13,y,.15+i*.235,r)
def log_end(x,y,z,r):
 c=pick(LOG);f=lambda v,k:[(x+k*r*cos(i*tau/8),v,z+k*r*sin(i*tau/8)) for i in range(8)]
 solid(f(-.08,1),f(y,1),c);face(CUT,*f(y-.004,.86))
# ================================================================ Nulasa's houses
def nul_loghouse():
 """Nuleth · long house: granite below, whole logs above, two log dormers in the snow slope, a lean-to for firewood"""
 b=(-2.3,2.3,-3.8,3.8);H1,H=2.75,4.95;u=(-2.4,2.4,-3.9,3.9);z=H1+1.12
 granite(b,H1,{'S':[-1.05,1.05],'E':[.45,2.9],'N':[0],'W':[-2.4,0,2.4]},{'E':[(-2.0,-.9,2.6)]})
 logs(u,H1,H,{'S':[(-1.05,z),(1.05,z)],'E':[(-2.6,z),(0,z),(2.6,z)],'N':[(0,z)],'W':[(-2.4,z),(0,z),(2.4,z)]})
 p=steep(u,H)
 for y in (-1.7,1.7):middle(u);dormer(p,1,y)
 hood(b,'E',-1.45);banner('S',u,0,H1+1.95)
 side(b,'E');shift(2.2,0);k=(-1.1,1.1);box(0,-.52,.05,2.4,1.0,.10,G2[1]);woodpile(-.95,8,5)
 for q in k:box(q,-1.0,1.0,.18,.18,2.0,LOG[1])
 for i in range(6):solid(*[[(-1.35+i*.45,y,h),(-1.35+(i+1)*.45-.02,y,h),(-1.35+(i+1)*.45-.02,y,h+.07),(-1.35+i*.45,y,h+.07)] for y,h in ((-1.35,1.92),(-.02,2.42))],pick(LOG))
 drift(0,-.95,2.12,1.1,.32,.14,S)
 stack(-1.1,-2.4,H+1.4,p.height(1,0,0)+.35);stack(-1.1,2.5,H+1.4,p.height(1,0,0)+.15,.86)
 drift(-1.6,-4.1,0,.8,.34,.36,S);finish()
def nul_porch():
 """Nuleth · one-storey granite cottage under a slate roof that comes down low, wind porch in the middle of the long side"""
 b=(-2.6,2.6,-2.4,2.4);H=2.75
 granite(b,H,{'S':[-1.85,1.85],'E':[-1.1,1.1],'N':[-1.4,1.4],'W':[-1.1,1.1]},cap=False)
 for f in 'SENW':L=side(b,f);box(0,-.05,H-.26,L+.3,.26,.24,LOG[1])
 p=steep(b,H,1,1.60,(1.0,.75));wind(b,'S',0,2.0,1.5);stack(1.4,.8,H+1.4,p.height(1,0,0)+.35)
 middle(b,1);dormer(p,1,1.6,.55,1.1,1.0);middle(b,1);dormer(p,1,-1.6,.55,1.1,1.0)
 banner('E',b,0,H+.5,.55,1.25);axis();drift(-2.3,-2.75,0,.8,.34,.34,S);drift(2.5,-2.8,0,.6,.36,.30,S);side(b,'W');box(0,-.45,.05,2.6,.9,.10,G2[1]);woodpile(-1.1,9,4,-.8);finish()
def nul_tall():
 """Nuleth · tall townhouse: granite shop floor, two log storeys, the gable to the street with a hoist beam and the crimson cloth"""
 b=(-2.45,2.45,-2.85,2.85);u=(-2.55,2.55,-2.95,2.95);H1,H2,H=2.75,4.95,7.10;z,z2=H1+1.12,H2+1.06
 granite(b,H1,{'S':[-1.65,1.65],'E':[-1.5,1.5],'N':[-1.1,1.1],'W':[-1.5,1.5]},{'S':[(-.6,.6,2.6)]})
 w={f:[(x,q) for x in ((-1.45,1.45) if f in 'EW' else (-1.25,1.25)) for q in (z,z2)] for f in 'SENW'}
 logs(u,H1,H,w)
 for f in 'SENW':L=side(u,f);box(0,-.16,H2-.02,L+.3,.24,.24,LOG[3])
 p=steep(u,H,0,1.60);hood(b,'S',0,1.95,.95);banner('S',u,0,H2+.75,.7,1.9)
 stack(1.05,1.6,H+1.4,p.height(1,0,0)+.35);axis();drift(2.0,-3.2,0,.5,.3,.3,S);finish()
def nul_house():
 """Nuleth · broad family house: log upper storey, a cross gable over the door, two chimneys"""
 b=(-2.75,2.75,-3.25,3.25);u=(-2.85,2.85,-3.35,3.35);H1,H=2.75,4.95;z=H1+1.12
 granite(b,H1,{'S':[-1.6],'E':[-1.9,0,1.9],'N':[-1.3,1.3],'W':[-1.9,0,1.9]},{'S':[(.2,1.4,2.6)]})
 logs(u,H1,H,{'S':[(-1.5,z),(1.5,z)],'E':[(-2,z),(0,z),(2,z)],'N':[(-1.3,z),(1.3,z)],'W':[(-2,z),(0,z),(2,z)]})
 p=steep(u,H,0,1.55);hood(b,'S',.8,1.9,.95);banner('S',u,0,H1+1.95)
 middle(u);dormer(p,1,0,.50,1.5,1.2);middle(u);dormer(p,-1,0,.50,1.5,1.2)
 stack(-1.2,2.0,H+1.4,p.height(1,0,0)+.35);axis();drift(-2.2,-3.65,0,.8,.34,.34,S);finish()
# ================================================================ Nulasa's public buildings
def belfry(p,y,s=1):
 """bronze bell under its own steep roof astride the ridge of the current roof frame"""
 z=p.height(1,0,y);box(0,y,z+.12,1.35*s,1.35*s,.75,LOG[0])
 for i in (-1,1):
  for j in (-1,1):box(i*.52*s,y+j*.52*s,z+1.05,.20,.20,1.5,LOG[1])
 for i in (-1,1):box(0,y+i*.52*s,z+1.70,1.3*s,.18,.18,LOG[2]);box(i*.52*s,y,z+1.70,.18,1.3*s,.18,LOG[2])
 turned(FLAT(0,y,z+.72),[(.40*s,0),(.37*s,.10),(.27*s,.30),(.23*s,.52),(.13*s,.68),(0,.72)],'b5813c',18);bar([(0,y,z+1.40),(0,y,z+1.75)],.05,.05,IRON);ball(0,y,z+.70,.09,IRON)
 f=shift(0,y);v=roof_on(Kick,1.3*s+.85,1.3*s+.75,.60*s,z+1.78,1.5,.32,(DK,LOG[1],LOG[3],DK,IRON))
 for k in (-1,1):snow(v,k,.68,1.03,.08,S,.03)
 for e in 'SN':
  g=shift(0,-.60*s if e=='S' else .60*s,0 if e=='S' else 2);infill(1.2*s,z+1.78,lambda q:v.height(1,min(1,abs(q)/v.r),v.D-.3)-.12,LOG[0]);axis(*g)
 ridgebeam(v,.8);axis(*f)
def brazier(x,y):
 axis()
 for i in range(3):a=i*tau/3;bar([(x+.30*cos(a),y+.30*sin(a),0),(x+.12*cos(a),y+.12*sin(a),.85)],.06,.06,IRON)
 turned(FLAT(x,y,.80),[(0,0),(.20,.02),(.34,.26),(.30,.28),(0,.20)],IRON,14)
 for i in range(7):a=i*2.4;ball(x+.13*cos(a),y+.13*sin(a),1.05+.03*(i%3),.10,LIT)
def inn_nulasa():
 """Nuleth · the inn of Nulasa: a tall log hall between two lower wings, a bell on the ridge, a broad hooded stair"""
 b=(-3.6,2.3,-6.97,1.97);w=(-8.0,-3.6,-.9,4.1);e=(2.3,6.7,-.9,4.1);H1,H2,H=2.75,4.95,7.10;z,z2=H1+1.12,H2+1.06;g=.1
 for q,fs in ((w,'SNW'),(e,'SNE')):
  xs=[-1.1,1.1];granite(q,H1,{f:xs for f in fs if not(f=='N' and q is e)},{'N':[(-1.7,-.5,2.6)]} if q is e else {});u=(q[0]-(g if q is w else 0),q[1]+(g if q is e else 0),q[2]-g,q[3]+g);logs(u,H1,H2,{f:[(x,z) for x in xs] for f in fs})
  p=steep(u,H2,1,1.55,sides='W' if q is w else 'E')
  for y in (-1.0,1.0):middle(u,1);dormer(p,1,y,.55,1.1,1.0)
  stack((q[0]+q[1])/2,3.2,H2+1.4,p.height(1,0,0)+.35)
 side(e,'N');lift(.22,crimson_door,-1.1);lintel(-1.1,.86,2.62,-.26)
 side(e,'N');box(-1.1,-.45,.11,1.8,.85,.22,G2[0])
 granite(b,H1,{'S':[-2.25,2.25],'E':[-3.2,-1.2],'N':[-1.6,1.6],'W':[1.2,3.2]},{'S':[(-.95,.95,3.0)]});u=(b[0]-g,b[1]+g,b[2]-g,b[3]+g)
 logs(u,H1,H,{'S':[(-2.1,z),(0,z),(2.1,z),(-2.1,z2),(0,z2),(2.1,z2)],'E':[(-3.3,z),(-1.3,z)]+[(x,z2) for x in (-3.3,-1.1,1.1,3.3)],'N':[(-1.6,z2),(1.6,z2)],'W':[(3.3,z),(1.3,z)]+[(x,z2) for x in (-3.3,-1.1,1.1,3.3)]})
 for f in 'SENW':L=side(u,f);box(0,-.16,H2-.02,L+.3,.24,.24,LOG[3])
 p=steep(u,H,0,1.45)
 for y in (-1.6,1.6):
  for k in (-1,1):middle(u);dormer(p,k,y,.52,1.35,1.15)
 middle(u);belfry(p,-3.0);stack(.9,1.2,H+1.4,p.height(1,0,0)+.45,1.05)
 innsteps(G2,G[0],False);lift(.42,hood,b,'S',0,3.9,1.75,1.55,False,2.75)
 side(b,'S')
 for k in (-1,1):box(k*1.81,-1.0,.42,.46,1.72,.84,G[1]);banner('S',u,k*1.15,H2+.55,.62,1.8);side(b,'S')
 bronze(-2.75,1.3,2.2);sign(0,H1+2.55,'inn','7a2431',DK,BRASS,-.36,1.0)
 cask(-4.03,-7.42);cask(2.87,-7.24);axis();drift(-6.6,-1.35,0,1.1,.4,.42,S);drift(5.0,-1.35,0,1.0,.4,.40,S);side(w,'W');box(0,-.45,.05,3.0,.9,.10,G2[1]);woodpile(-1.3,10,5,-.8);finish()
def shop_nulasa():
 """Nuleth · trading house of Nulasa: display windows in the granite either side of a deep wind porch, sled leaning at the wall"""
 b=(-3.75,3.75,-3.55,3.55);u=(-3.85,3.85,-3.65,3.65);H1,H=2.90,5.10;z=H1+1.12
 granite(b,H1,{'E':[-1.9,-.1],'N':[-2.4,0,2.4],'W':[-1.9,0,1.9]},{'S':[(-3.25,-1.55,2.35),(1.55,3.25,2.35)],'E':[(1.4,2.6,2.6)]})
 side(b,'S')
 for x in (-2.4,2.4):shelfwindow(x,1.52,1.45,1.35,LOG[1],G2[0]);lintel(x,1.05,2.62,-.34)
 side(b,'E');crimson_door(2.0);lintel(2.0,.86,2.42)
 logs(u,H1,H,{'S':[(-2.6,z),(2.6,z)],'E':[(-2,z),(0,z),(2,z)],'N':[(-2.6,z),(0,z),(2.6,z)],'W':[(-2,z),(0,z),(2,z)]})
 p=steep(u,H,1,1.50)
 for y in (-2.3,2.3):middle(u,1);dormer(p,-1,y,.45,1.4,1.2);middle(u,1);dormer(p,1,y,.52,1.4,1.2)
 wind(b,'S',0,2.4,1.95,True,1.25,2.6);side(b,'S');shift(0,-1.95);sign(0,3.35,'shop','7a2431',DK,BRASS,-.42,.8)
 stack(2.2,1.6,H+1.4,p.height(1,0,0)+.4);banner('E',u,-1.0,H1+1.95)
 side(b,'S');shift(-3.2,-.35)   # a sled against the wall, furs on it
 for k in (-1,1):bar([(k*.26,-.35,.05),(k*.26,-.18,1.2),(k*.26,-.10,1.75),(k*.26,-.30,1.95)],.07,.07,LOG[3],(1,0,0))
 for i in range(5):box(0,-.28+i*.035,.35+i*.30,.66,.06,.12,CUT)
 axis();drift(3.3,-4.0,0,.8,.36,.36,S);finish()
def market_nulasa():
 """Nuleth · covered market of Nulasa: logs on a high granite foot, fire bowls at the stair, a counter under a slate lean-to"""
 b=(-3.45,3.45,-4.25,3.25);u=(-3.55,3.55,-4.35,3.35);H1,H=3.55,5.85;z=H1+1.15
 granite(b,H1,{'S':[-2.35,2.35],'N':[-1.4],'W':[-2.4,0,2.4]},{'S':[(-1.05,1.05,3.4)],'N':[(.8,2.0,2.6)]})
 logs(u,H1,H,{'S':[(-1.9,z),(1.9,z)],'E':[(-2.4,z),(0,z),(2.4,z)],'N':[(-1.7,z),(1.7,z)],'W':[(-2.4,z),(0,z),(2.4,z)]})
 p=steep(u,H,0,1.45);middle(u);belfry(p,0,.95);stack(1.3,2.0,H+1.4,p.height(1,0,0)+.3)
 side(b,'S');lift(1.0,crimson_door,0,1.75,2.1);lintel(0,1.30,3.40,-.36)
 axis()
 for y,h in ((-4.62,1.05),(-5.02,.70),(-5.42,.35)):
  for i in range(3):box((i-1)*.7,y,h/2,.68,.42,h,pick(G2))
 for k in (-1,1):box(k*1.25,-4.95,.55,.34,1.3,1.1,G[0]);box(k*1.25,-4.95,1.13,.44,1.4,.12,G2[0])
 brazier(-1.7,-5.95);brazier(1.7,-5.95)
 side(b,'S');sign(0,H1+.85,'market','7a2431',DK,BRASS,-.36,1.05)
 for k in (-1,1):banner('S',u,k*3.0,H1+1.6,.5,1.5)
 side(b,'N');crimson_door(1.4);lintel(1.4,.86,2.42)
 side(b,'E');box(0,-1.0,.10,7.3,2.0,.20,G2[1]);shed(-3.75,3.75,3.35,2.25,2.35,slab,DK,.42,-.05,DK)
 for x in (-3.5,-1.75,0,1.75,3.5):box(x,-1.95,1.18,.22,.22,2.3,LOG[1]);bar([(x,-1.9,1.75),(x,-1.2,2.45)],.12,.12,LOG[2],(1,0,0))
 lift(.2,counter,-3.1,3.1,-1.55,LOG,CUT,.92,.62,False,['7a2431','c9b27a']);lantern(-3.5,-2.25,1.9);lantern(3.5,-2.25,1.9);x0=[('8a6a4a',-2.6),('5a4a3e',-.9),('a08a6a',.9),('6b5a4c',2.6)]
 for c,x in x0:cloth(x,2.55,.9,1.0,c,None,-.22,True)
 finish()
slab='4c5560 565f6b 454d58 606a76 515a66'.split()
def hall_nulasa():
 """Nuleth · council hall of Nulasa: two storeys of dressed granite, a log crown, the great bell, crimson cloths beside the stair"""
 b=(-3.0,3.0,-3.3,3.3);u=(-3.1,3.1,-3.4,3.4);H1,H2,H=2.75,5.30,7.35;z=H2+1.08
 granite(b,H1,{'S':[-2.1,2.1],'E':[-2,0,2],'N':[-1.4,1.4],'W':[-2,0,2]},{'S':[(-.75,.75,3.05)]})
 body(b,H1,H2,G[0])
 for f in 'SENW':
  L=side(b,f);xs=[-2.1,0,2.1] if f!='N' else [-1.4,1.4];courses(L,H1+.16,H2,.39,.74,G,[(x-.5,x+.5,H1+.75,H1+2.35) for x in xs],.18,-.04);quoins(L,H1+.16,H2,G2)
  for x in xs:deep(x,H1+1.48,.56,1.05)
  box(0,-.10,H2+.05,L+.42,.40,.17,G2[1])
 logs(u,H2,H,{'S':[(-1.9,z),(1.9,z)],'E':[(-2,z),(0,z),(2,z)],'N':[(-1.4,z),(1.4,z)],'W':[(-2,z),(0,z),(2,z)]})
 p=steep(u,H,0,1.55);middle(u);belfry(p,-1.6,1.1);stack(1.3,2.0,H+1.5,p.height(1,0,0)+.3)
 hallsteps(G2,G[0]);lift(.50,hood,b,'S',0,2.5,1.25,1.20,False,2.60);side(b,'S');sign(0,H2+1.15,'hall','7a2431',DK,BRASS,-.38,1.0)
 for k in (-1,1):banner('S',b,k*1.05,H2-.1,.62,2.0)
 axis();drift(2.4,-3.7,0,.6,.34,.32,S);finish()
