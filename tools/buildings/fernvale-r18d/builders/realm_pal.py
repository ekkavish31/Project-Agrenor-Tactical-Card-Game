"""Palfren · harbour district · R20"""
from realm_kit import *
from windows import kind,plate,trough,propped,baybox,hoop
from nuance import next_door,next_chimney,furnish,gable_kind,shaped,skin,dress
ST=stone('5f5e5a','6b6a66','767570','565550',cell=1);W=lime('f1eee6','f1eee6')[0];CP=stone('4f4e4b','5a5955',cell=1);SH=timber('4a3a2c','54432f','3f3226');BL=paint('5c7c99','547390','6585a2');WT=paint('efece2')[0];lime('e6e2d6')
slates('586b80 62768a 4f6175 6c8196 5d7084','4b5c6e 586b80 667a8f 3d4b5a')
def tall(x,z,w=.50,h=1.12,sh=True,k=None):
 if k:return PANES[k](x,z)
 pane(x,z,w,h,-.02,2,4,WT,.04);frame(x,z,w,h,.07,WT,-.07,.10);box(x,-.08,z+h/2+.19,w+.36,.20,.22,CP[0]);box(x,-.12,z+h/2+.20,.17,.22,.29,CP[1]);box(x,-.11,z-h/2-.13,w+.34,.26,.12,CP[0])
 if sh:
  for k in (-1,1):
   box(x+k*(w/2+.21),-.10,z,.26,.07,h+.06,pick(BL))
   for v in (-.40,-.2,0,.2,.40):box(x+k*(w/2+.21),-.145,z+v*h,.21,.03,.07,BL[2])
# the tall window's relatives (windows.py says who wears them): same white bars, harbour-stone lintels, shutter paint and slates
def pair(x,z):
 """two narrow lights under one lintel"""
 for k in (-1,1):pane(x+k*.27,z,.34,1.12,-.02,1,4,WT,.04);frame(x+k*.27,z,.34,1.12,.06,WT,-.07,.10)
 box(x,-.09,z,.13,.20,1.24,CP[0]);box(x,-.09,z+.76,1.28,.22,.24,CP[1]);box(x,-.12,z-.69,1.22,.26,.12,CP[0])
def port(x,z):
 """a ship's porthole set in stone"""
 disc(x,z,.36,LIT,-.05);hoop(x,z,.34,.19,10,CP);ring(x,z,.30,.07,BRASS,-.24,20,.05);box(x,-.13,z,.64,.05,.05,WT);box(x,-.13,z,.05,.05,.64,WT)
def bay(x,z):
 """a glazed box over the street under its own slates"""
 baybox(x,z,1.16,1.36,.46,W,WT,lambda w,h,n=3:pane(0,0,w,h,-.02,n,4,WT,.04),ap.red,CP[0]);box(x,-.24,z-.56,1.18,.50,.20,BL[0])
def flowerbox(x,z):tall(x,z);trough(x,z-.60,1.02,BL)
def grid(x,z):
 """low window of a store: iron bars before the glass, a heavy frame"""
 z-=.02;pane(x,z,.66,.74,-.02,2,2,WT,.04)
 for i in range(4):box(x-.255+i*.17,-.13,z,.04,.04,.80,IRON)
 for v in (-.17,.17):box(x,-.14,z+v,.72,.03,.05,IRON)
 for k in (-1,1):
  for j in range(3):box(x+k*.45,-.08,z-.29+j*.29,.26 if j%2 else .20,.22,.275,pick(CP))
 box(x,-.09,z+.53,1.18,.24,.24,CP[1]);box(x,-.12,z-.50,1.10,.28,.14,CP[0])
def hung(x,z):
 """top-hung storm shutter, propped open"""
 pane(x,z,.72,1.0,-.02,3,3,WT,.04);frame(x,z,.72,1.0,.07,WT,-.07,.10);box(x,-.08,z+.68,1.06,.20,.18,CP[0]);box(x,-.11,z-.63,1.02,.26,.12,CP[0]);propped(x,z+.60,.86,.88,BL,SH[0])
PANES=dict(pair=pair,port=port,bay=bay,box=flowerbox,grid=grid,hung=hung)
def loading(x,z,w=.98,h=1.62):
 for k in (-1,1):
  planks(x+k*w/4,z,w/2-.015,h,SH,-.07,3)
  for v in (.28,h-.28):box(x+k*w/4,-.13,z+v,w/2-.05,.05,.10,IRON)
 for k in (-1,1):box(x+k*(w/2+.09),-.08,z+h/2,.17,.18,h,CP[0])
 box(x,-.09,z+h+.10,w+.44,.20,.20,CP[1]);box(x,-.20,z-.07,w+.34,.42,.13,SH[0])
def pal_narrow():
 """tall and narrow, lime-washed between dark quoins, stepped gables to the street, loading doors on every floor under a working hoist"""
 b=(-1.9,1.9,-3.4,3.4);F=(.62,3.15,5.5);H=7.8
 axis();core(0,0,H/2,3.8,6.8,H,W);place('wall',0,0,4.1,7.1)
 for f in 'SENW':
  L=side(b,f);courses(L,0,F[0],.31,.62,ST,[(-1.36,-.24,0,1)] if f=='S' else [],.24,-.05);box(0,-.08,F[0]+.04,L+.24,.30,.10,CP[0]);quoins(L,F[0]+.09,H,ST,.40,.40,.24,.13)
  for z in F[1:]:box(0,-.03,z,L-.5,.10,.13,'e6e2d6')
  if f=='S':continue
  for z in F:
   for m,x in enumerate([-2.0,0,2.0] if f in 'EW' else [-.85,.85]):tall(x,z+1.38,k=kind(m,f+str(F.index(z)),str(F.index(z))))
 # street front
 side(b,'S');housedoor(-.8);trigger('main',-.8,-.62)
 tall(.98,F[0]+1.30,.62);loading(.12,F[1]+.18);loading(.12,F[2]+.18)
 for z in F[1:]:tall(-1.22,z+1.30,.36);tall(1.36,z+1.30,.32,1.12,False)
 axis();p=roof_on(Plain,3.8+.62,6.35,1.9,H,1.50,.34,(CP[1],CP[0],CP[0],SH[2],IRON))
 furnish(p,SH)
 # stepped gables, street and yard: they stand above the slates and carry dark coping
 top=p.height(1,0,0);n=5
 for f in 'SN':
  L=side(b,f);w0=L+.12;dz=(top+.62-H)/n
  for i in range(n):
   w=w0*(1-i/(n+.25));z=H+i*dz;nx=w0*(1-(i+1)/(n+.25)) if i<n-1 else 0
   X,Y,A,B=ap.X,ap.Y,ap.A,ap.B;u,v,_=pt(0,.12,0);axis();core(u,v,z+dz/2,w,.44,dz+.02,W,.4);ap.X,ap.Y,ap.A,ap.B=X,Y,A,B
   for k in (-1,1):
    s=(w-nx)/2 if nx else w/2;box(k*(w/2-s/2+.03),.12,z+dz+.05,s+.14,.60,.13,pick(CP))
  for q in (-1,1):box(q*(w0/2-.02),.10,H-.02,.34,.56,.18,CP[0])
  if f=='S':
   loading(.0,H+.30,.92,1.45);box(0,-.62,H+2.38,.20,1.95,.22,SH[0]);bar([(0,-.08,H+1.92),(0,-.35,H+2.10),(0,-.72,H+2.28)],.13,.13,SH[1],(1,0,0));y=-1.38
   axis(0,-3.4+y,1);ring(0,H+2.08,.05,.14,IRON,0,16,.10);disc(0,H+2.08,.06,BRASS,0,.16);side(b,'S')
   bar([(0,y-.17,H+2.05),(0,y-.17,F[1]+2.05)],.045,.045,'cdb585');bar([(0,y+.17,H+2.05),(0,y+.10,F[1]+1.0),(0,-.75,1.5)],.035,.035,'cdb585',(1,0,0))
   c=F[1]+1.42;box(0,y-.17,c,.62,.62,.58,'a5794a')
   for u in (-1,1):
    for v in (-1,1):box(u*.30,y-.17+v*.30,c,.09,.09,.66,SH[1]);box(0,y-.17+v*.31,c+u*.27,.62,.06,.09,SH[1]);box(v*.31,y-.17,c+u*.27,.06,.62,.09,SH[1])
   for u in (-1,1):bar([(u*.31,y-.17,c+.32),(0,y-.17,c+.66)],.04,.04,'cdb585')
  else:shift(0,-.10);tall(0,H+1.15,.46,1.0,False)
 # the harbour's ring mark, two white stacks with slates leaning together
 axis();cy=2.35
 for cx in (-1.0,):
  z=p.height(-1,1.0/p.r,cy);t=top+.95
  for k in (-1,1):
   x=cx+k*.33;box(x,cy,(z-.3+t)/2,.60,.74,t-z+.3,W);box(x,cy,t+.03,.72,.86,.12,CP[0]);box(x,cy,z+.18,.68,.82,.12,CP[1])
   for q in (-1,1):solid(*[[(x+q*.27,cy+e,t+.10),(x+q*.33,cy+e,t+.10),(x+q*.03,cy+e,t+.52),(x-q*.03,cy+e,t+.50)][::(q if e<0 else -q)] for e in (.34,-.34)],ap.red[1])
  fx('smoke',cx,cy,t+.9,r=.3)
 # harbour goods against the wall, iron ring and lantern
 side(b,'S');lantern(-.05,-.34,2.35);side(b,'E');n=len(site['blocks']);crate(-1.0,-.38,0,.54);crate(-.38,-.36,0,.46);crate(-.86,-.37,.47,.38);del site['blocks'][n:]
 finish()
# ---------------------------------------------------------------- the locked parts as pieces
def lime_house(b,floors,H,wins,gaps={},doors={},corner=True,shut=True):
 """lime-wash between dark quoins on a harbour-stone foot; floors: heights of the storeys, the first is the foot; wins: face → [(x, floor)] or [x] for every floor; gaps: face → holes in the foot; doors: face → [(x, floor)] of loading doors"""
 body(b,0,H,W);F=floors
 for f in 'SENW':
  L=side(b,f);courses(L,0,F[0],.31,.62,ST,[(p,q,0,1) for p,q in gaps.get(f,[])],.24,-.05)
  for p,q in spans(-L/2-.12,L/2+.12,0,1,[(p,q,0,1) for p,q in gaps.get(f,[])]):box((p+q)/2,-.08,F[0]+.04,q-p,.30,.10,CP[0])
  if corner:quoins(L,F[0]+.09,H,ST,.40,.40,.24,.13)
  for z in F[1:]:box(0,-.03,z,L-.5,.10,.13,'e6e2d6')
  if skin():
   at=[(q if isinstance(q,tuple) else (q,range(len(F)))) for q in wins.get(f,[])];dress(f,L,F,H,[(x,F[i]+(1.30 if i==0 else 1.38)) for x,fl in at for i in ([fl] if isinstance(fl,int) else fl)],[(x,F[i]+.18) for x,i in doors.get(f,[])],gaps.get(f,[]),CP[0])
  for m,q in enumerate(wins.get(f,[])):
   x,fl=q if isinstance(q,tuple) else (q,range(len(F)))
   for i in ([fl] if isinstance(fl,int) else fl):tall(x,F[i]+(1.30 if i==0 else 1.38),sh=shut,k=kind(m,f+str(i),str(i)))
  for x,i in doors.get(f,[]):loading(x,F[i]+.18)
def slate_roof(b,H,a=0,s=1.50,over=.31,back=.2):
 """plain straight slates between the stepped gables; leaves the frame on the roof"""
 Wd,D=middle(b,a);p=roof_on(Plain,Wd+2*over,D-2*back,Wd/2,H,s,.34,(CP[1],CP[0],CP[0],SH[2],IRON));furnish(p,SH);return p
def stepgable(b,f,H,top,n=5,win=True,door=False,ring_=None):
 """the stepped gable on face f, standing above the slates with dark coping"""
 L=side(b,f)
 if gable_kind()!='step' and L>2.4:
  shaped(gable_kind(),L,H,top,W,CP)
  if door:loading(0,H+.30,.92,1.45)
  elif win:s=shift(0,-.10);tall(0,H+1.10,.46,1.0,False);axis(*s)
  return
 w0=L+.12;dz=(top+.62-H)/n
 for i in range(n):
  w=w0*(1-i/(n+.25));z=H+i*dz;nx=w0*(1-(i+1)/(n+.25)) if i<n-1 else 0
  s=keep();u,v,_=pt(0,.12,0);q=s[2]%2;axis();core(u,v,z+dz/2,.44 if q else w,w if q else .44,dz+.02,W,.4);axis(*s)
  for k in (-1,1):e=(w-nx)/2 if nx else w/2;box(k*(w/2-e/2+.03),.12,z+dz+.05,e+.14,.60,.13,pick(CP))
 for q in (-1,1):box(q*(w0/2-.02),.10,H-.02,.34,.56,.18,CP[0])
 if door:loading(0,H+.30,.92,1.45)
 elif win:s=shift(0,-.10);tall(0,H+1.10,.46,1.0,False);axis(*s)
def hoist(z,down,x=0,out=1.38,load=True):
 """working hoist in the current wall frame: beam at height z, rope down to height `down`"""
 y=-out;box(x,-.62,z+.30,.20,1.95,.22,SH[0]);bar([(x,-.08,z-.16),(x,-.35,z+.02),(x,-.72,z+.20)],.13,.13,SH[1],(1,0,0))
 s=shift(x,y,1);ring(0,z,.05,.14,IRON,0,16,.10);disc(0,z,.06,BRASS,0,.16);axis(*s)
 bar([(x,y-.17,z),(x,y-.17,down+.6)],.045,.045,'cdb585');bar([(x,y+.17,z),(x,y+.10,(z+down)/2),(x,-.62,max(1.2,down-1.6))],.035,.035,'cdb585',(1,0,0))
 if load:
  c=down;box(x,y-.17,c,.62,.62,.58,'a5794a')
  for u in (-1,1):
   for v in (-1,1):box(x+u*.30,y-.17+v*.30,c,.09,.09,.66,SH[1]);box(x,y-.17+v*.31,c+u*.27,.62,.06,.09,SH[1]);box(x+v*.31,y-.17,c+u*.27,.06,.62,.09,SH[1])
   bar([(x+u*.31,y-.17,c+.32),(x,y-.17,c+.66)],.04,.04,'cdb585')
def jambs(x,w,h):
 for k in (-1,1):
  for j in range(6):box(x+k*(w/2+.10),-.08,.21+j*.42*h/2.05,.20 if j%2 else .25,.24,.40,pick(CP))
def housedoor(x,w=.92,h=2.05,col=None):
 """the street door: leaf, head and step come from nuance.py; the boarded leaf under a glazed light is the harbour's own"""
 leaf,head,step=next_door();col=col or BL
 if leaf=='arch':
  bigarch(x,w+.12,2.42,col,False);box(x,-.12,1.72,.34,.05,.34,LIT)
  for i in range(3):box(x-.10+i*.10,-.16,1.72,.03,.04,.36,IRON)
  frame(x,1.72,.34,.34,.05,IRON,-.14,.07);ball(x+w*.33,-.14,1.05,.05,BRASS)
 else:LEAVES[leaf](x,w,h,col);jambs(x,w,h)
 if head in ('light','hood'):
  box(x,-.04,h+.25,w,.05,.34,LIT)
  for i in range(1,4):box(x-w/2+i*w/4,-.08,h+.25,.04,.05,.34,WT)
  box(x,-.09,h+.05,w+.04,.10,.07,WT)
 if head=='light':box(x,-.09,h+.57,w+.53,.24,.23,CP[1])
 if head=='hood':
  box(x,-.07,h+.50,w+.40,.18,.13,WT);shed(x-w/2-.34,x+w/2+.34,h+1.00,.72,h+.62,ap.red,CP[0],.24)
  for k in (-1,1):bar([(x+k*(w/2+.22),-.03,h+.10),(x+k*(w/2+.22),-.25,h+.34),(x+k*(w/2+.22),-.60,h+.56)],.10,.10,SH[0],(1,0,0))
 if head in ('crest','plain'):box(x,-.10,h+.17,w+.55,.26,.24,CP[1])
 if head=='crest':   # the stepped gable once more, in small
  for i,q in enumerate((1.12,.72,.32)):box(x,-.07,h+.38+i*.19,q*(w+.1),.18,.19,W);box(x,-.09,h+.48+i*.19,q*(w+.1)+.12,.24,.07,CP[i%2])
  ring(x,h+.45,.07,.045,BRASS,-.20,14,.05)
 y0=-.30
 if step=='half':turned(lambda u,v,q:(x+u*(w/2+.32),min(0,v*.72),q),[(1,0),(1,.10),(.95,.13),(0,.13)],CP[0],22)
 else:box(x,y0,.06,w+.38,.46,.13,CP[0])
 if step=='two':box(x,-.52,.035,w+.86,.62,.07,CP[1])
 if step=='mat':
  box(x,-.36,.135,w*.72,.32,.035,'c9ad74')
  for i in range(4):box(x-w*.36+(i+.5)*w*.18,-.36,.155,.03,.30,.02,'a88a52')
  u=x+w/2+.36;[bar([(u+k*.13,-.30,0),(u+k*.13,-.30,.24)],.03,.03,IRON) for k in (-1,1)];box(u,-.30,.17,.26,.02,.07,IRON)
 if step=='pots':
  for k in (-1,1):
   u=x+k*(w/2+.40);turned(FLAT(u,-.34,0),[(0,0),(.14,0),(.20,.30),(.23,.33),(.23,.38),(0,.36)],'b0653a',12)
   for i in range(7):a=i*tau/7;ball(u+.12*cos(a),-.34+.12*sin(a),.46+.09*(i%2),.105,pick(['5f7d45','6f8c4e','7f9a5a']))
   ball(u,-.34,.62,.12,'6f8c4e');[ball(u+.13*cos(a),-.34+.13*sin(a),.62+.05*sin(a*2),.045,pick(['c8553a','f3efe2','d9a83c'])) for a in np.arange(0,tau,tau/6)]
def strap(x,z,w):box(x,-.13,z,w,.04,.075,IRON)
def plankleaf(x,w,h,c):planks(x,.05,w,h,c,-.07,5);ball(x+w*.35,-.14,1.05,.05,BRASS)
def stableleaf(x,w,h,c):
 """cut across the middle, so that the upper half stands open on a fine day"""
 m=1.10;planks(x,.05,w,m-.05,c,-.07,4);planks(x,m+.06,w,h-m-.01,c,-.09,4);box(x,-.17,m+.02,w+.02,.20,.07,SH[0])
 bar([(x-w*.40,-.125,.18),(x+w*.40,-.125,.96)],.09,.045,c[2],(0,1,0))
 for z in (.17,.98,m+.17,h-.10):box(x,-.125,z,w-.05,.045,.10,c[2])
 z=(m+h)/2+.05;box(x,-.14,z,.36,.04,.32,LIT);frame(x,z,.36,.32,.05,c[1],-.16,.06);box(x,-.17,z,.03,.03,.32,c[1]);box(x,-.17,z,.36,.03,.03,c[1]);ball(x+w*.38,-.17,.86,.045,BRASS)
def panelleaf(x,w,h,c):
 """a joiner's door: six raised panels, brass knocker and letter plate"""
 box(x,-.05,.05+h/2,w,.08,h,SH[2])
 for k in (-1,0,1):box(x+k*(w/2-.06),-.10,.05+h/2,.12,.06,h,c[0])
 for z in (.14,.80,1.42,h-.02):box(x,-.10,z,w,.06,.15,c[0])
 for k in (-1,1):
  for a,b in ((.27,.68),(.92,1.30),(1.54,h-.14)):box(x+k*(w/4-.015),-.11,(a+b)/2,w/2-.24,.07,b-a,c[1])
 ring(x,1.52,.055,.03,BRASS,-.17,12,.04);ball(x,-.17,1.60,.035,BRASS);box(x,-.15,.80,.24,.03,.055,BRASS);ball(x+w*.40,-.17,1.05,.05,BRASS)
def glazedleaf(x,w,h,c):
 """a shop door: glass above, two panels below, a brass bar to push"""
 box(x,-.05,.05+h/2,w,.08,h,c[1]);z=1.50;q=w-.26;pane(x,z,q,.94,-.10,3,4,WT,.035);frame(x,z,q,.94,.06,c[2],-.13,.07)
 for k in (-1,1):box(x+k*w*.22,-.11,.52,w*.34,.06,.62,c[2]);box(x+k*w*.22,-.14,.52,w*.24,.04,.48,c[0])
 bar([(x-q/2,-.19,1.05),(x+q/2,-.19,1.05)],.045,.045,BRASS)
def pairleaf(x,w,h,c):
 """two narrow leaves with a ship's light in each"""
 for k in (-1,1):
  u=x+k*w/4;planks(u,.05,w/2-.02,h,c,-.07,3);disc(u,1.58,.12,LIT,-.13,.05);ring(u,1.58,.115,.04,IRON,-.15,16,.07);box(u,-.165,1.58,.24,.02,.025,IRON);box(u,-.165,1.58,.025,.02,.24,IRON)
  for z in (.32,1.18,h-.12):strap(u,z,w/2-.07)
  ball(x+k*.07,-.16,1.02,.04,BRASS)
 box(x,-.12,.05+h/2,.04,.06,h,c[2])
LEAVES=dict(plank=plankleaf,stable=stableleaf,panel=panelleaf,glazed=glazedleaf,pair=pairleaf)
def stacks(p,x,y,h=.95,n=2):
 """white stacks with two slates leaning together, x, y in the frame of roof p"""
 kind=next_chimney();z=p.height(1,min(1,abs(x)/p.r),y);t=p.height(1,0,0)+h
 leaning=lambda u,v,e:[solid(*[[(u+q*.27,v+d,t+.10),(u+q*.33,v+d,t+.10),(u+q*.03,v+d,t+.52),(u-q*.03,v+d,t+.50)][::(q if d<0 else -q)] for d in (e,-e)],ap.red[1]) for q in (-1,1)]
 if kind=='broad':   # one long stack along the ridge, its flues under a row of leaning slates
  box(x,y,(z-.4+t)/2,.68,1.42,t-z+.4,W);box(x,y,z+.18,.78,1.52,.14,CP[1]);box(x,y,t-.24,.76,1.50,.09,CP[0]);box(x,y,t+.03,.84,1.58,.13,CP[0]);[leaning(x,y+v,.19) for v in (-.48,0,.48)];fx('smoke',x,y,t+.9,r=.3);return
 if kind=='cowl':   # a single stack banded with dark stone, an iron cowl that turns its back to the sea wind
  box(x,y,(z-.4+t)/2,.70,.74,t-z+.4,W);box(x,y,z+.18,.80,.84,.13,CP[1]);box(x,y,(z+t)/2+.12,.77,.81,.10,CP[0]);box(x,y,t+.03,.86,.90,.13,CP[0])
  turned(FLAT(x,y,t+.08),[(.20,0),(.20,.08),(.14,.12),(.14,.42),(.19,.44),(.19,.50),(0,.50)],IRON,14);drift(x,y+.02,t+.56,.27,.31,.27,IRON);box(x,y-.02,t+.60,.50,.55,.05,IRON);bar([(x,y-.26,t+.78),(x,y-.52,t+.90)],.03,.20,IRON,(1,0,0));fx('smoke',x,y,t+1.0,r=.3);return
 for k in range(n):
  u=x+(k-(n-1)/2)*.66;box(u,y,(z-.3+t)/2,.60,.74,t-z+.3,W);box(u,y,t+.03,.72,.86,.12,CP[0]);box(u,y,z+.18,.68,.82,.12,CP[1])
  for q in (-1,1):solid(*[[(u+q*.27,y+e,t+.10),(u+q*.33,y+e,t+.10),(u+q*.03,y+e,t+.52),(u-q*.03,y+e,t+.50)][::(q if e<0 else -q)] for e in (.34,-.34)],ap.red[1])
 fx('smoke',x,y,t+.9,r=.3)
def anchor(x,z,s=.5,c=IRON,y=-.12):
 """wall anchor: the iron tie of a warehouse, shaped as the harbour's sign"""
 bar([(x,y,z-s),(x,y,z+s)],.07,.07,c);box(x,y,z+s*.62,s*.8,.06,.07,c);ring(x,z+s*1.12,.07,.05,c,y,12,.06)
 pts=[(x+s*.62*sin(a),y,z-s*.42-s*.55*cos(a)) for a in np.linspace(-1.35,1.35,9)];bar(pts,.07,.07,c)
def bigarch(x,w,h,cols=SH,seam=True):
 """ground-floor loading arch with a round stone head"""
 n=round(w/.19);r=w/2;z0=h-r*.62
 for i in range(n):
  u=x-r+(i+.5)*w/n;q=(u-x)/r;t=z0+r*.62*sqrt(max(0,1-q*q));box(u,-.05,t/2,w/n-.014,.08,t,pick(cols))
 for z in (.45,z0-.15):box(x,-.11,z,w-.06,.05,.11,IRON)
 m=11
 if seam:box(x,-.11,h/2-.1,.05,.06,h-.3,'33241a')
 for i in range(m):
  a,c=pi*i/m,pi*(i+.94)/m;P=lambda t,e:(x+(r+e)*cos(t),z0+(r*.62+e)*sin(t));q=[P(a,.02),P(a,.32),P(c,.32),P(c,.02)];solid(*[[(s,y,t) for s,t in q] for y in (.0,-.24)],pick(CP))
 for k in (-1,1):
  for j in range(max(2,round(z0/.40))):e=z0/max(2,round(z0/.40));box(x+k*(r+.15),-.08,(j+.5)*e,.27 if j%2 else .33,.26,e-.02,pick(CP))
# ================================================================ Haven's houses
def pal_warehouse_home():
 """Palfren · warehouse and home side by side: two stepped gables, a cart arch, the hoist over it"""
 b=(-3.4,3.4,-2.6,2.6);F=(.62,3.15);H=5.75
 lime_house(b,F,H,{'S':[(.40,0),(-2.75,1),(.75,1),(2.65,1)],'E':[-1.3,1.3],'N':[-2.4,-.8,.8,2.4],'W':[-1.3,1.3]},{'S':[(-2.95,-.45),(1.1,2.3)]},{'S':[(-1.7,1)]})
 for q in (-1.7,1.7):
  c=(q-1.7,q+1.7,-2.6,2.6);p=slate_roof(c,H,0,1.35);t=p.height(1,0,0)
  if q>0:stacks(p,.75,1.1,.9)
  stepgable(c,'S',H,t,4,True,q<0);stepgable(c,'N',H,t,4)
 side(b,'S');bigarch(-1.7,2.0,2.55);shift(-1.7,0);hoist(H+2.08,F[1]+1.5);side(b,'S');housedoor(1.7);lantern(2.76,-.34,2.35);anchor(0,F[1]+1.35,.42);axis();box(0,0,H+.10,.5,5.0,.24,CP[1])
 side(b,'E');crates(-1.5,-.42,0,3,.52);finish()
def pal_corner():
 """Palfren · corner house: a three-storey hoist tower on the corner, two lower wings with stepped gables"""
 t=(-.2,3.0,-3.0,.2);w=(-3.0,3.0,.2,3.0);v=(-3.0,-.2,-3.0,.2);F=(.62,3.15,5.5);HT,HW=7.75,5.5
 lime_house(w,F[:2],HW,{'E':[-.65,.75],'N':[-2.0,0,2.0],'W':[0]});lime_house(v,F[:2],HW,{'S':[-.6,.75],'W':[0]})
 lime_house(t,F,HT,{'S':[(-1.0,0),(1.0,0),(-1.05,1),(1.05,1),(-1.05,2),(1.05,2)],'E':[(.75,0),(-.8,1),(.75,1),(-.8,2),(.75,2)],'N':[(0,2)],'W':[(0,2)]},{'E':[(-1.4,-.2)]},{'S':[(0,1),(0,2)]})
 p=slate_roof(w,HW,1,1.30);q=p.height(1,0,0);stacks(p,-.55,1.9,.9);stepgable(w,'E',HW,q,4);stepgable(w,'W',HW,q,4)
 p=slate_roof((-3.0,-.2,-3.0,1.6),HW,0,1.30);stepgable(v,'S',HW,q,4)
 p=slate_roof(t,HT,0,1.45);q=p.height(1,0,0);stepgable(t,'S',HT,q,5,True,True);stepgable(t,'N',HT,q,5)
 side(t,'S');hoist(HT+2.08,F[1]+1.42);side(t,'E');housedoor(-.8);lantern(.12,-.34,2.35);side(w,'E');anchor(.05,F[1]+1.35,.42);finish()
def pal_merchant():
 """Palfren · merchant's house, broad side to the street: a stepped cross gable over the door, warm lamps, blue shutters"""
 b=(-3.5,3.5,-2.9,2.9);F=(.62,3.15);H=5.6
 lime_house(b,F,H,{'S':[-2.4,-.8,.8,2.4],'E':[(-2.0,0),(2.0,0),(-2.0,1),(0,1),(2.0,1)],'N':[-2.4,0,2.4],'W':[-1.9,0,1.9]},{'E':[(-.62,.62)]})
 p=slate_roof(b,H,1,1.30);t=p.height(1,0,0);stacks(p,-1.0,1.9);middle(b,1);stacks(p,1.0,-2.0,.8,1)
 stepgable(b,'W',H,t,5);stepgable(b,'E',H,t,5,True,True);side(b,'E');housedoor(0,1.05,2.05);hoist(H+2.08,F[1]+3.4,0,1.38,False)
 for k in (-1,1):lantern(k*.95,-.34,2.35);anchor(k*1.05,F[1]+1.35,.36)
 finish()
def pal_captain():
 """Palfren · captain's house: ridge along the street, a lookout dormer with a stepped gable, a rope rail at the door"""
 b=(-3.2,3.2,-2.7,2.7);F=(.62,3.15);H=5.6
 lime_house(b,F,H,{'S':[-2.1,-.7,.7,2.1],'E':[(-1.75,0),(1.75,0),(-1.75,1),(0,1),(1.75,1)],'N':[-2.1,0,2.1],'W':[-1.7,0,1.7]},{'E':[(-.62,.62)]})
 p=slate_roof(b,H,0,1.40);t=p.height(1,0,0);stacks(p,-1.2,-1.3);stepgable(b,'S',H,t,5);stepgable(b,'N',H,t,5)
 c=(1.2,3.2,-1.1,1.1);body(c,H-.1,H+1.45,W);p=slate_roof((.2,3.2,-1.1,1.1),H+1.45,1,1.25,.22);stepgable(c,'E',H+1.45,p.height(1,0,0)-.1,3,False);side(b,'E');tall(0,H+.72,.62,1.0,True)
 side(b,'E');housedoor(0,1.05,2.05);lantern(.95,-.34,2.35)
 for k in (-1,1):turned(FLAT(k*1.0,-.95,0),[(.13,0),(.15,.05),(.10,.12),(.10,.85),(.15,.92),(0,1.0)],SH[0],12);bar([(k*1.0,-.95,.80),(k*1.02,-.5,.62),(k*1.0,-.06,.86)],.05,.05,'cdb585',(1,0,0))
 finish()
def pal_step():
 """Palfren · narrow family house, stepped gable to the street, loading door only in the attic, a bench of ship timber"""
 b=(-2.7,2.7,-3.1,3.1);F=(.62,3.15);H=5.6
 lime_house(b,F,H,{'S':[(1.35,0),(-1.6,1),(0,1),(1.6,1)],'E':[-2.0,0,2.0],'N':[-1.3,1.3],'W':[-2.0,0,2.0]},{'S':[(-1.42,-.18)]})
 p=slate_roof(b,H,0,1.42);t=p.height(1,0,0);stacks(p,1.1,1.6);stepgable(b,'S',H,t,5,True,True);stepgable(b,'N',H,t,5)
 side(b,'S');housedoor(-.8);hoist(H+2.08,F[1]+2.9,0,1.30,False);lantern(.10,-.34,2.35);box(1.4,-.42,.46,1.5,.42,.10,SH[1])
 for k in (-1,1):box(1.4+k*.6,-.42,.21,.12,.36,.42,SH[0])
 finish()
# ================================================================ Haven's public buildings
SLB='586b80 62768a 4f6175 6c8196 5d7084'.split()
def seasign(x,z,kind,y=-.30,s=1):sign(x,z,kind,'2f4a63',SH[0],BRASS,y,s)
def inn_haven():
 """Palfren · the harbour inn: a tall stepped front with working hoist, two lower wings with gables of their own, blue shutters by the dozen"""
 b=(-3.6,2.3,-6.97,2.97);w=(-9.4,-3.6,-1.5,3.9);e=(2.3,6.9,.1,5.1);Z=.45;F=(.62,3.15,5.5);H=7.75;Hw=5.5
 lime_house(w,F[:2],Hw,{'S':[-1.9,0,1.9],'N':[-1.9,0,1.9],'W':[-1.6,1.6]});lime_house(e,F[:2],Hw,{'S':[-1.0,1.0],'E':[-1.4,1.4],'N':[(1.2,0),(-1.15,1),(1.2,1)]},{'N':[(-1.75,-.55)]})
 for q,f,k in ((w,'W',-1),(e,'E',1)):p=slate_roof(q,Hw,1,1.25);stacks(p,1.1,-1.0*k,.9,1);stepgable(q,f,Hw,p.height(1,0,0),5)
 side(e,'N');housedoor(-1.15)
 lime_house(b,F,H,{'S':[(-2.15,0),(2.15,0),(-2.15,1),(2.15,1),(-2.15,2),(-.9,2),(.9,2),(2.15,2)],'E':[(-4.0,0),(-1.6,0),(-4.0,1),(-1.6,1),(-4.0,2),(-1.6,2),(.8,2),(3.4,2)],'N':[-1.6,1.6],'W':[(4.0,0),(1.6,0),(4.0,1),(1.6,1),(4.0,2),(1.6,2),(-.8,2),(-3.4,2)]},{'S':[(-1.1,1.1)]},{'S':[(0,1)]})
 p=slate_roof(b,H,0,1.30);t=p.height(1,0,0);stacks(p,-1.0,3.3);stepgable(b,'S',H,t,6,True,True);stepgable(b,'N',H,t,6)
 for y in (-2.2,1.0):   # lookout dormers
  c=(.6,2.25,-2.0+y-.85,-2.0+y+.85);z=H+.55;body(c,z-.4,z+1.35,W);v=slate_roof((-.4,2.25,c[2],c[3]),z+1.35,1,1.2,.2);stepgable(c,'E',z+1.35,v.height(1,0,0)-.15,3,False);side(c,'E');tall(0,z+.68,.56,.95)
 innsteps(ST,CP[0]);side(b,'S');lift(.43,bigarch,0,1.9,2.35,BL);hoist(H+2.08,F[1]+2.75);side(b,'S');seasign(-1.05,F[1]+1.42,'inn',-.30,.62)
 for k in (-1,1):lantern(k*1.5,-.34,2.75)
 cask(-4.03,-7.42);cask(2.87,-7.24);bigpot(-3.0,-7.56,'5c7c99');cask(1.95,-7.45,0,.8);side(e,'S');crates(-.6,-.45,0,3,.55);finish()
def shop_haven():
 """Palfren · ship's chandler of Haven: four narrow storeys, two shop windows, loading doors one above another to the hoist"""
 b=(-2.8,2.8,-3.6,3.6);F=(.62,3.15,5.4,7.6);H=9.75
 lime_house(b,F,H,{'S':[(x,i) for x in (-1.75,1.75) for i in (1,2,3)],'E':[(-2.2,0),(0,0)]+[(x,i) for x in (-2.2,0,2.2) for i in (1,2,3)],'N':[-1.3,1.3],'W':[-2.2,0,2.2]},{'S':[(-2.45,2.45)],'E':[(1.65,2.75)]},{'S':[(0,1),(0,2),(0,3)]})
 p=slate_roof(b,H,0,1.42);t=p.height(1,0,0);stacks(p,-1.1,2.0);stepgable(b,'S',H,t,5,True,True);stepgable(b,'N',H,t,5)
 side(b,'S');housedoor(0,1.0)
 for x in (-1.62,1.62):shelfwindow(x,1.62,1.25,1.65,SH[0],CP[0],.12,3);box(x,-.12,.32,1.6,.26,.60,CP[1])
 hoist(H+2.08,F[1]+3.0);side(b,'S');seasign(0,F[1]-.02,'shop',-.34,.46);lantern(-.72,-.34,2.35);lantern(.72,-.34,2.35);side(b,'E');housedoor(2.2);anchor(1.1,F[1]+1.3,.42)
 side(b,'E');s=shift(-1.0,-.40)   # rope coils and a net float line for sale
 for i in range(3):
  for j in range(3):turned(FLAT(i*.52-.5,0,j*.11),[(.10,0),(.21,.0),(.23,.055),(.21,.11),(.10,.11)],pick(['cdb585','bfa674','d8c396']),16)
 finish()
def market_haven():
 """Palfren · fish market of Haven: broad lime-washed hall with a stepped gable at each end and one over the door, counters under a slate roof along the quay"""
 b=(-5.6,5.6,-2.4,3.0);F=(.62,);H=4.05;Z=.38
 lime_house(b,F,H,{'S':[-4.3,-2.4,2.4,4.3],'E':[-.1,1.6],'N':[(-4.0,0),(-1.6,0),(1.0,0),(2.9,0)],'W':[-1.4,1.4]},{'S':[(-1.15,1.15)],'E':[(-1.95,-.80)],'N':[(4.0,5.2)]})
 p=slate_roof(b,H,1,1.30);t=p.height(1,0,0);stacks(p,1.0,-3.0);stepgable(b,'E',H,t,5);stepgable(b,'W',H,t,5)
 c=(-1.7,1.7,-2.4,.0);body(c,H-.2,H+1.7,W);v=slate_roof(c,H+1.7,0,1.35,.31,.0);stepgable(c,'S',H+1.7,v.height(1,0,0),4,False);side(c,'S');quoins(3.4,H,H+1.7,ST,.40,.40,.24,.13);loading(0,H+.55,1.1,1.75);hoist(H+3.55,H-.1,0,1.45);side(c,'S');seasign(-1.12,H+1.25,'market',-.24,.42);anchor(1.15,H+1.25,.38)
 # quay deck, slate lean-to on timber posts, counters
 axis();box(0,-3.85,Z/2-.02,12.2,2.9,Z-.06,CP[1])
 for i in range(42):box(-6.05+i*.2951,-3.85,Z-.03,.28,2.92,.07,pick(SH))
 for i,(y,z) in enumerate(((-5.50,.42),(-5.86,.22))):
  for k in range(4):box((k-1.5)*.6,y,z*UP/2,.58,.38,z*UP,pick(ST))
 side(b,'S');bigarch(0,2.0,2.75,BL)
 for k in (-1,1):shed(*((-6.0,-1.55) if k<0 else (1.55,6.0)),3.35,3.0,2.55,SLB,SH[0],.42,0,SH[1])
 shed(-1.55,1.55,3.45,3.1,2.65,SLB,SH[0],.42,0,SH[1])
 for x in (-5.45,-3.27,-1.09,1.09,3.27,5.45):
  box(x,-2.75,(Z+2.55)/2,.22,.22,2.55-Z,SH[0])
  for k in (-1,1):bar([(x+k*.08,-2.75,1.85),(x+k*.40,-2.75,2.42)],.11,.11,SH[1])
 lift(Z,counter,-5.2,-1.6,-2.25,BL,CP[1],.92,.72,True);lift(Z,counter,1.6,5.2,-2.25,BL,CP[1],.92,.72,True);lantern(-1.09,-2.95,2.0);lantern(1.09,-2.95,2.0)
 side(b,'E');housedoor(-1.4);side(b,'N');housedoor(4.6)
 side(b,'W');n=12
 for i in range(n):
  a,c=-2.4+i*.4,-2.0+i*.4;col=['5c7c99','efece2'][i%2];face(col,(a,-1.6,2.25),(c,-1.6,2.25),(c,-.05,2.95),(a,-.05,2.95));face(col,(a,-.05,2.92),(c,-.05,2.92),(c,-1.6,2.22),(a,-1.6,2.22));solid(*[[(a,-1.6+k,2.25),(a,-1.6+k,2.05),(c,-1.6+k,2.05),(c,-1.6+k,2.25)] for k in (.015,-.015)],col)
 for x in (-2.3,2.3):box(x,-1.5,1.12,.13,.13,2.25,SH[0])
 counter(-2.2,2.2,-1.0,BL,CP[1],.92,.66,True);side(b,'E');crates(.9,-.5,0,3,.55);finish()
def hall_haven():
 """Palfren · harbour hall of Haven: tall stepped front with the port's clock, a lantern turret astride the slates"""
 b=(-3.0,3.0,-3.3,3.3);F=(.62,3.25,5.75);H=8.05
 lime_house(b,F,H,{'S':[(-2.1,0),(2.1,0),(-2.1,1),(0,1),(2.1,1),(-2.1,2),(2.1,2)],'E':[-1.9,0,1.9],'N':[-1.4,1.4],'W':[-1.9,0,1.9]},{'S':[(-1.05,1.05)]})
 p=slate_roof(b,H,0,1.45);t=p.height(1,0,0)
 z=t-.1;box(0,.4,z+.35,1.5,1.5,.9,W);box(0,.4,z+.84,1.75,1.75,.12,CP[0]);box(0,.4,z+1.42,.95,.95,1.05,LIT);lamps.append(pt(0,.4,z+1.5))
 for i in (-1,1):
  for j in (-1,1):box(i*.52,.4+j*.52,z+1.42,.18,.18,1.1,WT)
 box(0,.4,z+1.98,1.45,1.45,.12,CP[1]);solid([(-.80,-.40,z+2.04),(.80,-.40,z+2.04),(.80,1.20,z+2.04),(-.80,1.20,z+2.04)],[(-.05,.35,z+3.5),(.05,.35,z+3.5),(.05,.45,z+3.5),(-.05,.45,z+3.5)],SLB[0]);bar([(0,.4,z+3.4),(0,.4,z+4.1)],.06,.06,BRASS);ball(0,.4,z+4.15,.13,BRASS)
 stacks(p,-1.1,2.2);stepgable(b,'S',H,t,6,False);stepgable(b,'N',H,t,6);hallsteps(ST,CP[0]);side(b,'S');lift(.50,bigarch,0,1.8,2.35,BL);shift(0,-.10)
 c=H+1.15;disc(0,c,.86,'f1eee6',-.10,.10);ring(0,c,.84,.14,CP[0],-.13,28,.16)
 for i in range(12):a=i*tau/12;box(.68*sin(a),-.17,c+.68*cos(a),.07 if i%3 else .10,.03,.07 if i%3 else .16,'2f4a63')
 bar([(0,-.19,c),(.30,-.19,c+.36)],.07,.04,'2f4a63');bar([(0,-.21,c),(-.12,-.21,c+.58)],.05,.04,'2f4a63');ball(0,-.21,c,.07,BRASS)
 side(b,'S');seasign(0,F[2]+1.35,'hall',-.26,.80)
 for k in (-1,1):lantern(k*1.35,-.34,2.85);cloth(k*1.05,F[1]+2.25,.5,1.7,'2f4a63','d9a83c',-.20,True)
 finish()
