"""The town buildings of Talchor outside Fernvale on the R18/R20 parts (23 Dec 2026, user: roofs and details as the Talchor master art, i.e.
Fernvale's swept roofs with lifted eaves). Loaded by r18_run.py; the old builders (hotel.py, guild.py, towns3.py, market_hall.py,
temples.py …) keep their plan, doors and collision, and get here:
  hip_roof / hip    straight hip roofs of towns3 and market_hall → hip18, the swept hip
  inn(recipe)       hotel.py on the R18 parts: swept roofs with eyebrow dormers in one surface, gables fitted under them
  guild_roofs(m)    guild.py recipes other than Fernvale: swept gables and hips in the town's own tile colours
  temple parts      swept stone roofs and pediments that follow them"""
import types
from math import *
import numpy as np
import agrenor_parts as ap
from talchor_roof import surface,gable_fill
import r18_run as rr18
class tinted:
 """the roof makers take tiles from m.red and ridge caps from m.RIDGE: lend them a town's colours for one roof"""
 def __init__(s,m,cols=None,ridge=None):s.m,s.new=m,(cols,ridge)
 def __enter__(s):
  s.old=(s.m.red,s.m.RIDGE);cols,ridge=s.new
  if cols:s.m.red=list(cols)
  if ridge:s.m.RIDGE=list(ridge)
 def __exit__(s,*a):s.m.red,s.m.RIDGE=s.old
def shades(c,ks=(1,1.12,1.22,.72)):return [''.join('%02x'%min(255,round(int(c[i:i+2],16)*k)) for i in (0,2,4)) for k in ks]
def moved(m,cx,cy,fn):
 """run fn in the current frame moved to (cx,cy)"""
 X,Y,A,B=m.X,m.Y,m.A,m.B;m.X,m.Y=X+A*cx-B*cy,Y+B*cx+A*cy
 try:return fn()
 finally:m.X,m.Y,m.A,m.B=X,Y,A,B
def hip_roof(cx,cy,z,w,d,h,cols=None,tile=.38,lip=.06):
 with tinted(ap,cols):moved(ap,cx,cy,lambda:rr18.hip18(ap,w,d,z,h/(min(w,d)/2),.40))
# ---------------------------------------------------------------- inns
def inn(recipe):
 import sys
 here=rr18.HERE;f=rr18.source('hotel');s=f.read_text();master=(here/'hotel-r18.py').read_text()
 m=types.ModuleType('hotel_town');m.__file__=str(f);sys.modules['hotel_town']=m;sys.argv=[str(f),recipe]
 parts=master[master.index('\ndef solid('):master.index('\ndef roof_linear(')]
 a=s.index('def facade(');b=s.index('RC=RECIPES[RECIPE]');e=s.index("v=np.array(V,'f')",b)
 def ready():
  exec(compile(parts,'hotel-r18 parts','exec'),m.__dict__);m.RIDGE=list(rr18.RIDGE_CLAY)
  m.box=rr18.bowed(m,m.box);m.solid=rr18.fitted(m,m.solid)
 def pitched():
  """house() below replaces the straight-roofed one of hotel.py"""
  def roof(w,d,z,s,tile=.34,hip=False):
   with tinted(m,m.roofc()):return surface(m,w,d,z,s,tile)
  m.roof=roof
  def house(x,y,w,d,h,s,a,n,hip=True):
   core='3a2a1c' if m.LOG else m.wall;ax=lambda:m.axis(x,y,a)
   ax();m.box(0,0,h/2,w,d,h,core);m.place('wall',0,0,w+.29,d+.29);brows=[]
   for i in (-1,1):
    for j in range(n):
     along=([-4.325,-1.015][j] if j<2 else 9) if not a else ((j+.5)/n-.5)*d
     if a and (i==-1 or j==2) and -3.8<x+along<2.6:continue
     if (not a and (j>1 or i==-1)) or (a and (j!=1 or (x<0 and i==1))):continue
     half=min(1.40 if not a else 1.35,d/2-.5);lim=d/2+.35-half;brows.append((i,i*max(-lim,min(lim,along)),half,1.65))
   ridge=[m.PALETTE.get(q,q) for q in ('c3592b','d06735','e17c41','813721')] if 'c3592b' in m.PALETTE else None
   with tinted(m,m.roofc(),ridge):p=surface(m,w+.98,d+1,h-.09,s,.34,brows,w/2)
   u,v=m.pt(0,0,0)[:2];rr18.ROOFS.append((u,v,m.A,m.B,p))
   for yy,rot in ((-d/2,a),(d/2,a+2)):
    ax();u,v,_=m.pt(0,yy,0);m.axis(u-m.OX,v-m.OY,rot);gable_fill(m,w,h,p,yy,core if m.LOG else None,not m.LOG)
    if m.LOG:
     top=lambda q:p.height(1,min(1,abs(q)/p.r),yy)-.24
     for zz in np.arange(h+.15,top(0),.3):
      half=max((q for q in np.linspace(0,w/2,60) if top(q)>=zz),default=0)
      if half>.12:m.logx(0,-.04,zz,2*half,.16,m.pick(m.LOGC))
   for i in (0,2):ax();u,v,_=m.pt(0,(i-1)*d/2,0);m.axis(u-m.OX,v-m.OY,a+i);m.facade(w,h,1 if not a else 2,not a and not i,False if a else not i)
   for i in (-1,1):ax();u,v,_=m.pt(i*w/2,0,0);m.axis(u-m.OX,v-m.OY,a+i);m.facade(d,h,n,a==1 and i==1 and x>0,a==1 and i==-1 and x>0)
  m.house=house
 m.r18_ready,m.r18_pitched=ready,pitched
 i=s.index('def veranda(');body=s[b:e]
 exec(compile(s[:a]+'\nr18_ready()\n'+s[a:b]+'\nPALETTE=RECIPES[RECIPE].get("palette",{})\nr18_pitched()\n'+body,str(f),'exec'),m.__dict__)
 take(m);ap.emit('Inn-'+recipe,'Inn · '+recipe)
def take(m):
 """hand a builder's own geometry over to the shared parts, in the town's palette, with the atlas cells it chose"""
 pal=m.__dict__.get('PALETTE',{})
 for k in ('V','F','UV','lamps'):getattr(ap,k)[:]=getattr(m,k)
 ap.C[:]=[pal.get(c,c) for c in m.C];ap.site.clear();ap.site.update(m.site);rr18.settle(ap);rr18.LOW.clear();ap.axis()
# ---------------------------------------------------------------- guilds
CORE='3a2a1c'
def guild_roofs(m):
 """for guild.py: TILES and RIDGE are set by the recipe while it runs, so look them up at every roof"""
 colours=lambda:tinted(m,m.TILES,shades(m.RIDGE) if isinstance(m.RIDGE,str) else m.RIDGE)
 m.red=list(m.TILES);plain=m.box;m.box=rr18.bowed(m,plain);m.solid=rr18.fitted(m,m.solid)
 for c in shades('2c3f58')+shades('3e2c1e'):m.TILESET.add(c)
 def roof(w,d,z,s,tile=.3):
  with colours():p=surface(m,w,d,z+(.12 if w*d>12 else 0),s,.38 if w*d>40 else .34)
  rr18.ROOFS.append((m.X,m.Y,m.A,m.B,p));return p
 return roof
def guild_blocks(m):
 """second half, once guild.py has defined its town pieces: hips, log blocks with gables cut to the swept slope"""
 colours=lambda:tinted(m,m.TILES,shades(m.RIDGE) if isinstance(m.RIDGE,str) else m.RIDGE)
 def hiproof(w,d,z,s,tile=.3):
  with colours():rr18.hip18(m,w,d,z,s,.40)
 def hblock(x,y,w,d,h,s,core=None):
  """the concave slope is low over the walls: lift the eave until it clears the cornice"""
  m.axis(x,y,0);m.box(0,0,h/2,w,d,h,core or m.wall);m.place('wall',0,0,w+.29,d+.29)
  r=min(w,d)/2+.55;t=(min(w,d)/2+.32)/r;rise=s*r
  hiproof(w+1.1,d+1.1,h+.10-rise*(1-t)**1.42-min(.22,.075*rise)*t**7,s);m.axis()
 def tblock(x,y,w,d,h,s,ridge_u):
  m.axis(x,y,0);m.box(0,0,(h-.2)/2,w-.1,d-.1,h-.2,CORE);m.place('wall',0,0,w+.29,d+.29)
  a=1 if ridge_u else 0;W,D=(d,w) if ridge_u else (w,d);m.axis(x,y,a);p=m.roof(W+1.1,D+1.1,h-s*.55+.1,s)
  for yy,rot in ((-D/2,a),(D/2,a+2)):
   m.axis(x,y,a);u,v,_=m.pt(0,yy,0);m.axis(u,v,rot);gable_fill(m,W,h-.2,p,yy,CORE,False);log_gable(m,p,W,yy,h+.15)
  m.axis()
 logs=m.log_elev
 m.hiproof,m.hblock,m.tblock=hiproof,hblock,tblock
 m.log_elev=lambda w,h,gable=0,**k:logs(w,h,0,**k)
def log_gable(m,p,W,yy,z0,r=.158):
 top=lambda q:p.height(1,min(1,abs(q)/p.r),yy)-.24
 for zz in np.arange(z0,top(0),.3):
  half=max((q for q in np.linspace(0,W/2,60) if top(q)>=zz),default=0)
  if half>.12:m.logx(0,-.04,zz,2*half,r,m.pick(m.LOGC))
# ---------------------------------------------------------------- stone buildings: temples, healer, towers
def curve(L,z,rise):
 """height of a gable's edge at x, the same sweep as talchor_roof's profile"""
 e=1.51 if rise/(L/2)>=.65 else 1.22;lift=min(.22,.075*rise)
 return lambda x:z+rise*max(0,1-abs(x)/(L/2))**e+lift*min(1,abs(x)/(L/2))**7
def grid(c,x0,x1,z0,top,y=0,cell=.9):
 """a wall face in cells, so the painted texture is not stretched over it; top is a height or a function of x"""
 f=top if callable(top) else (lambda x:top);n=max(1,ceil((x1-x0)/(cell if not callable(top) else .3)))
 for i in range(n):
  a,b=x0+(x1-x0)*i/n,x0+(x1-x0)*(i+1)/n;k=max(1,ceil((max(f(a),f(b))-z0)/cell))
  q=lambda x,j:(x,y,z0+(max(z0,f(x))-z0)*j/k)
  for j in range(k):ap.face(c,q(a,j),q(b,j),q(b,j+1),q(a,j+1))
def temple(ns):
 """temples.py: swept stone roofs, pediments that follow them, walls in cells"""
 S=ns['S'];use0=ns['use']
 def use(pal):
  use0(pal)
  if pal=='lakenhold':ap.TYP.pop(S['dome'],None);S['dome']=S['gold']   # gilded domes: the metal cell, not roof tiles
 def stone_roof(w,d,z,s,tile=.36):
  old=(ap.wood,ap.oak,ap.edge);ap.wood,ap.oak,ap.edge=S['m2'],S['gold2'],S['gold']
  rr=(ap.RIDGE[:]);ap.RIDGE[:]=S['ridge']
  try:p=surface(ap,w+.5,d+.5,z,s,.40)
  finally:ap.wood,ap.oak,ap.edge=old;ap.RIDGE[:]=rr
  X,Y,A,B=ap.X,ap.Y,ap.A,ap.B
  for k in (-1,1):   # the end walls under it
   ap.X,ap.Y,ap.A,ap.B=X-B*k*d/2,Y+A*k*d/2,-k*A,-k*B;grid(S['m1'],-w/2,w/2,z-.15,lambda x:p.height(1,min(1,abs(x)/p.r),k*d/2)-.12)
  ap.X,ap.Y,ap.A,ap.B=X,Y,A,B
  for y in np.linspace(-d/2,d/2,max(2,int(d/1.4))):ap.gem(0,y,p.height(1,0,y)+.27,.09,S['gold'])
  return p
 def gable_end(L,z,rise,orn=True):
  f=curve(L,z,rise);grid(S['m1'],-L/2,L/2,z,f,-.05)
  for k in (-1,1):
   xs=k*np.linspace(L/2+.12,0,13)
   rr18.swept(ap,[(x,-.12,f(x)+.10) for x in xs],.30,.26,S['m2']);rr18.swept(ap,[(x,-.25,f(x)-.06) for x in xs],.08,.09,S['gold'])
  if orn:ns['sunburst'](0,-.16,z+rise*.34,rise*.19)
 ns.update(use=use,stone_roof=stone_roof,gable_end=gable_end)
def slope_at(u,back=.7):
 """height of the lowest swept roof just behind the current wall plane at u, or None"""
 x,y,_=ap.pt(u,back,0);best=None
 for X,Y,A,B,p in rr18.ROOFS:
  dx,dy=x-X,y-Y;lx=dx*A+dy*B;ly=-dx*B+dy*A
  if abs(lx)<=p.r+.05 and abs(ly)<=p.D+.05:
   h=p.height(1 if lx>=0 else -1,min(1,abs(lx)/p.r),ly);best=h if best is None else max(best,h)
 return best
def healer(ns):
 """healer.py: parapet gables and their copings follow the sweep of the roof behind them"""
 coping0,ashlar0=ns['coping'],ns['gable_ashlar'];rock=ap.rock;import random;R=random.Random(7)
 def edge(L,z0):
  if slope_at(0) is None:return None
  return lambda u:max(z0,(slope_at(max(-L/2+.45,min(L/2-.45,u))) or z0)+.16)
 def gable_ashlar(L,z0,rise,holes=(),cols=None,y=0):
  f=edge(L,z0)
  if not f:return ashlar0(L,z0,rise,holes,cols,y)
  cols=cols or rock;grid(R.choice(cols),-L/2,L/2,z0,f,y+.02);z=z0;i=0
  while z<f(0)-.15:
   hh=R.uniform(.27,.36);ok=[q for q in np.linspace(0,L/2,90) if f(q)>=z+hh*.7]
   if not ok:break
   half=max(ok);x=-half-(R.uniform(.05,.25) if i%2 else 0)
   while x<half:
    ww=R.uniform(.45,.8);a,b=max(x,-half),min(x+ww,half)
    if b-a>.1 and not ns['blocked'](a,b,z,z+hh,holes):ap.box((a+b)/2,y-.04,z+hh/2,b-a-.02,.12,hh-.02,R.choice(cols))
    x+=ww
   z+=hh;i+=1
 def coping(L,z0,rise,y=0,crockets=True,apex='cross',feet=True,w=.42,h=.3):
  f=edge(L,z0)
  if not f:return coping0(L,z0,rise,y,crockets,apex,feet,w,h)
  n=max(6,int(L/2/.5))
  for k in (-1,1):
   for i in range(n):
    a,b=[k*L/2*(1-q/n) for q in (i,i+1)];rr18.swept(ap,[(a+(b-a)*q,y+.12,f(a+(b-a)*q)+h*.3) for q in (.02,.5,.98)],w+.35,h,R.choice(rock))
   if feet:ap.box(k*(L/2-.1),y+.05,f(L/2)-.02,.6,w+.35,.36,R.choice(rock))
 ns.update(gable_ashlar=gable_ashlar,coping=coping)
def cone_roof(cx,cy,z,r,h,cols=None,rows=9,n=28,lip=.09):
 """kit.cone_roof with the master sweep: hollow slope, eave turned up"""
 import kit,random;R=random.Random(round(r*97+h*31));cols=list(cols or ap.red);rows=max(rows,8)
 H=lambda t:z+h*max(0,1-t)**1.42+min(.26,.06*h)*t**7
 P=lambda t,a,dz=0,o=0:(cx+(r*t+o)*cos(a),cy+(r*t+o)*sin(a),H(t)+dz)
 for j in range(rows):
  t0,t1=1-j/rows,1-(j+1)/rows;m=max(6,int(n*t0+.5))
  for i in range(m):
   a,b=(i+.5*(j%2))*tau/m,(i+1+.5*(j%2))*tau/m;c=R.choice(cols);mid=(a+b)/2;u=R.uniform(0,.03)
   for q0,q1,e0,e1 in ((a,mid,0,.05),(mid,b,.05,0)):
    ap.face(c,P(t0,q0,.06+u+e0,lip),P(t0,q1,.06+u+e1,lip),P(t1,q1,.03,.02),P(t1,q0,.03,.02))
    ap.face(c,P(t0,q0,-.05+u,lip),P(t0,q1,-.05+u,lip),P(t0,q1,.06+u+e1,lip),P(t0,q0,.06+u+e0,lip))
 for a in range(n):
  p,q=a*tau/n,(a+1)*tau/n;ts=np.linspace(.05,1,9)
  for u0,u1 in zip(ts,ts[1:]):ap.face(ap.wood,P(u0,p,-.14),P(u0,q,-.14),P(u1,q,-.14),P(u1,p,-.14))
  ap.face(ap.wood,P(1,p,-.24),P(1,q,-.24),P(1,q,.02),P(1,p,.02))
 ap.cyl(cx,cy,z+h+.12,.09,.4,ap.iron,8);ap.gem(cx,cy,z+h+.4,.13,kit.gold)
def dormer_cone(x,y,z,a,blue=('47618a','3d5578')):
 """small gabled dormer set into the swept cone, looking out at angle a"""
 ca,sa=cos(a),sin(a);P=lambda o,u,h:(ca*o-sa*u,sa*o+ca*u,z+h)
 import kit
 kit.box_r(0,0,2.55,a,z+.05,.95,1.3,1.1,ap.wall);kit.box_r(0,0,3.22,a,z+.05,.62,.06,.78,ap.wood);kit.box_r(0,0,3.26,a,z+.05,.46,.06,.62,'ffdf68');kit.box_r(0,0,3.30,a,z+.05,.05,.05,.62,ap.wood)
 ap.solid([P(3.2,-.47,.6),P(3.2,.47,.6),P(3.2,0,1.12)],[P(1.9,-.47,.6),P(1.9,.47,.6),P(1.9,0,1.12)],'e8dcc0')
 for k in (-1,1):
  for i in range(3):
   e=lambda q:(k*.72*(1-q),.50+.72*q**1.25+.05*(1-q)**6);(u0,h0),(u1,h1)=e(i/3),e((i+1)/3)
   q=[P(3.42,u0,h0),P(3.42,u1,h1),P(1.7,u1,h1),P(1.7,u0,h0)];w=[(a_,b_,c_+.13) for a_,b_,c_ in q]
   if k<0:q,w=q[::-1],w[::-1]
   ap.solid(q,w,blue[i%2])
# ---------------------------------------------------------------- shops
def shops(ns):
 """item_shops.py: the bare gables get the master's bowed framing, the log cabin's gables are logs"""
 import kit
 def framed(f,ends):
  def g(L,D,H,*a,**k):
   f(L,D,H,*a,**k);X,Y,A,B,p=rr18.ROOFS[-1];W=2*p.wallhalf;keep=(ap.X,ap.Y,ap.A,ap.B);half=p.D-.4
   for e in ends:
    ap.X,ap.Y,ap.A,ap.B=X-B*e*half,Y+A*e*half,-e*A,-e*B;c=ap.wood
    if ns['RECIPE_NAME']=='thornwatch':
     top=lambda q:p.height(1,min(1,abs(q)/p.r),e*half)-.24
     for z in np.arange(H+.1,top(0),.28):
      w=max((q for q in np.linspace(0,W/2,60) if top(q)>=z),default=0)
      if w>.15:kit.logwall(2*w,z-.14,z+.14,[],0)
    else:gable_fill(ap,W,H,p,e*half,None,True)
   ap.X,ap.Y,ap.A,ap.B=keep
  return g
 ns['gable_roof']=framed(ns['gable_roof'],(-1,1));ns['end_gable']=framed(ns['end_gable'],(1,))
# what the owners hang on their walls (r20.craft), by builder and town
CRAFTS={'item_shops-thornwatch':'bow hide axes','item_shops-deepcairn':'tools shelf','item_shops-willowshore':'net oars','item_shops-brookmere':'onions shelf wood',
 'forge-deepcairn':'tools shoes','forge-northgate':'shoes shield','forge-lakenhold':'shield tools','healer-northgate':'herbs shelf','guild-thornwatch':'bow hide shield','regional_houses-tal-bay':'shelf wood onions',
 'regional_houses-tal-semi':'tools onions wood','kit-lakenhold-rowhouse-c':'shelf','inn-thornwatch':'antlers wood','inn-willowshore':'oars net','inn-brookmere':'scythe wood','inn-deepcairn':'tools wood'}
def museum(plain):
 """towns3.museum with a back worth looking at now that the map turns: string courses and windows like the front's"""
 import kit
 def g():
  plain()
  for x,w,d,h in ((0,8.0,7.0,6.0),(-6.6,5.4,5.6,4.6),(6.6,5.4,5.6,4.6)):
   ap.axis(x,d/2,2);ap.box(0,-.05,h-.15,w+.4,.3,.3,ap.rock[2]);ap.box(0,-.05,1.0,w+.1,.2,.16,ap.rock[2]);n=int(w/1.8)
   for i in range(n):kit.win((i-(n-1)/2)*w/n,0,2.3,.7,False,'lead')
   if h>5:
    for i in range(3):kit.win((i-1)*2.3,0,4.6,.6,False,'lead')
  ap.axis()
 return g
# ---------------------------------------------------------------- small repairs where an old part met the lower, swept eave
FIXES={
 'temples':[("axis(0,tw/2-.1,0);stone_roof(W+.7,D-tw+.6,PH+H,1.25);axis()","axis();stone_roof(W+.7,D-.1,PH+H,1.25);axis()"),
  ("lathe([(w*.5,ht),(w*.44,ht+.4),(0,ht+sh)],S['dome'],tx,ty,8)","lathe([(w*.60*(1-q/12),ht-.1+sh*(q/12)**1.42+.22*(1-q/12)**7) for q in range(13)],S['dome'],tx,ty,8)"),
  (" for k in [-1,1]:\n  n=12;sl=2.2/4.2\n  for i in range(n):\n   u=(i+.5)*4.2/n\n   for yy in np.linspace(-PD/2-.4,PD/2+.4,9):box(k*(4.2-u),yy,PH+H+.0+sl*u,4.2/n+.04,(PD+.8)/9,.1,pick(red),-k*(sl-.1))\n box(0,0,PH+H+2.2,.3,PD+.9,.24,S['gold2']);axis()"," stone_roof(8.2,PD-.1,PH+H-.05,2.2/4.35);axis()")],
 'market_hall':[(" axis(X1,(IY+Y1)/2,1);side_door(0,1.0,2.2,0,'side')\n for i in [1,3]"," axis(CX,Y1,2);window(0,1.5,.72,'lead',False);axis(X1,(IY+Y1)/2,1);side_door(0,1.0,2.2,0,'side')\n for i in [1,3]"),
  ("roof(RW,D+.6,H+.02,S,.34);top","roof(RW,D-.36,H+.02,S,.34);top"),
  ("   box(0,-.1,z+S*W/2/steps/2+.12,wk,.36,S*W/2/steps+.24,pick(rock))","   sh_=(S*W/2/steps+.24)/3;nb_=max(1,round(wk/.8))\n   for c_ in range(3):\n    for b_ in range(nb_+c_%2):\n     a0,a1=[max(-wk/2,min(wk/2,-wk/2+(b_+e_-c_%2*.5)*wk/nb_)) for e_ in (0,1)];box((a0+a1)/2,-.1,z+sh_*(c_+.5),a1-a0-.015,.36,sh_-.015,pick(rock))"),
  ("   window(0,H+1.4,.6,'lead',False)\n   for x in [-2.4,2.4]:wall_banner","   axis(CX,Y0-.26,0);window(0,H+1.4,.6,'lead',False)\n   for x in [-2.4,2.4]:wall_banner")],
 'item_shops':[("[(-.5,.5,1.0,1.9)],[(-.5,.5,1.0,1.9)],[]]","[(-.5,.5,1.0,1.9)],[(-.5,.5,1.0,1.9),(1.65,2.75,0,1.95)],[]]"),
  ("0,1.0,2.0,0,'side',cols=['4a3324','553a28','40291c'],hinge='1c1c1c')\n","0,1.0,2.0,0,'side',cols=['4a3324','553a28','40291c'],hinge='1c1c1c')\n for a in (2,3):axis(*[(0,D/2),(-L/2,0)][a-2],a);swin(0,0,1.65,.8,['4a3324','553a28','40291c','2e1d14'],'roof',False)\n"),
  ("axis(0,-D/2-.4,0);roof(W+.6,2.4,","axis(0,-D/2,0);roof(W+.6,1.7,"),("finial(0,-D/2-1.6,H","finial(0,-D/2-.86,H"),
  ("2.9,2.1,st.planks+['8a6a4a'])","2.9,2.1,['6e5a48','7a6450','62503f','846c56'])"),(",1.9,.08,pick(st.planks),0,.28)",",1.9,.08,pick(['5e4836','6a5240','533f2f','735a46']),0,.28)"),
  ("box(-1.5+k*(.12+j*.1),-.18,2.95+j*.08,.05,.05,.24","box(-1.5+k*(.12+j*.1),-.24,2.32+j*.07,.05,.05,.24"),("sign_board(-1.5,0,2.55,.9,.34,'5e4430','antler')","sign_board(-.35,0,2.45,.9,.34,'5e4430','antler')"),
  ("box(x,-1.5,1.35,.26,.26,2.7,C('wood'))","box(x,-1.5,1.21,.26,.26,2.42,C('wood'))"),("box(0,-1.5,2.75,7.6","box(0,-1.5,2.47,7.6"),
  ("box(-3.9+i*.87,-.8,2.95,.8","box(-3.9+i*.87,-.8,2.67,.8"),("box(x,-.8,2.85,.14,1.6","box(x,-.8,2.57,.14,1.6")],
}
def fixed(name,s):
 for a,b in FIXES.get(name,()):
  if a not in s:raise SystemExit('talchor_towns.FIXES: text not found in %s: %s'%(name,a[:60]))
  s=s.replace(a,b)
 return s
