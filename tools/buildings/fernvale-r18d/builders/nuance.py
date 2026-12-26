"""Doors and roof furniture of the realms outside Talchor (26 Dec 2026 · user: roofs, doors and windows varied enough that a town never looks repetitive, yet on theme).
The sister of windows.py: tables say what a building wears, the realm's file draws its own doors, the roof pieces here serve every realm.
DOORS     name → one entry per house door in the order the builder places them: (leaf, head, step)
CHIMNEYS  name → one kind per chimney in the order the builder places them
ROOFS     name → (number of the roof, piece, side of the ridge −1/1, t from ridge 0 to eave 1, y as a share of the half length, option)
The plain plank door and the twin chimney are the realm's own kinds; give houses that often stand side by side different ones."""
import sys
from realm_kit import *
NAME=sys.argv[-1].replace('building-','')
DOORS={
 # Haven: leaf plank · stable · panel · glazed · pair · arch   head light · hood · crest · plain   step slab · two · half · mat · pots
 'pal-narrow':[('plank','light','slab')],'pal-chandler':[('glazed','light','two')],'pal-fisher':[('stable','plain','mat')],'pal-merchant':[('panel','crest','two')],
 'pal-row':[('panel','light','pots'),('plank','hood','slab'),('stable','plain','mat')],'pal-apothecary':[('glazed','crest','pots')],'pal-corner':[('plank','hood','half')],'pal-lookout':[('pair','light','slab')],
 'pal-broker':[('panel','hood','two')],'pal-step':[('stable','hood','mat')],'pal-ropemaker':[('plank','crest','half')],'pal-warehouse-home':[('arch','','slab')],'pal-smokehouse':[('arch','','mat')],'pal-captain':[('pair','crest','half')],
 'inn-haven':[('panel','light','slab')],'shop-haven':[('glazed','light','slab'),('stable','plain','slab')],'market-haven':[('stable','plain','slab'),('plank','light','slab')],
}
CHIMNEYS={'pal-chandler':['broad'],'pal-fisher':['cowl'],'pal-merchant':['twin','cowl'],'pal-row':['cowl','broad','twin'],'pal-lookout':['cowl'],'pal-broker':['broad','twin'],'pal-step':['broad'],'pal-ropemaker':['cowl'],'pal-smokehouse':['cowl'],'pal-captain':['broad'],
 'inn-haven':['cowl','twin','broad'],'market-haven':['broad']}
ROOFS={
 'pal-narrow':[(0,'skylight',1,.42,.25),(0,'patch',1,.66,-.55),(0,'moss',1,.90,.72),(0,'moss',-1,.88,-.4),(0,'patch',-1,.45,-.3)],
 'pal-chandler':[(0,'ladder',-1,0,.30),(0,'moss',1,.88,0),(0,'vane',1,0,0,'ship'),(0,'patch',1,.26,-.05),(0,'skylight',-1,.5,-.45),(0,'moss',-1,.9,-.8)],
 'pal-fisher':[(0,'gull',1,0,.45),(0,'moss',1,.86,-.68),(0,'patch',1,.55,.72),(0,'boards',-1,.55,-.35),(0,'gull',1,0,.30)],
 'pal-merchant':[(0,'skylight',-1,.45,.30),(0,'skylight',-1,.45,-.10),(0,'vane',1,0,-.35,'arrow'),(0,'patch',1,.60,-.45),(0,'moss',1,.92,.55),(0,'skylight',1,.40,.05)],
 'pal-row':[(0,'patch',1,.55,.25),(0,'moss',-1,.88,.3),(1,'gull',1,0,.2),(1,'skylight',-1,.45,-.25),(2,'boards',1,.50,.25),(2,'moss',1,.90,-.45),(2,'moss',-1,.85,.1)],
 'pal-apothecary':[(0,'moss',1,.70,.30),(0,'moss',1,.92,-.30),(0,'moss',-1,.88,.40),(0,'skylight',-1,.40,-.30),(0,'vane',1,0,.25,'leaf')],
 'pal-corner':[(0,'patch',1,.50,-.50),(0,'moss',1,.90,.1),(2,'vane',1,0,.1,'fish'),(2,'patch',-1,.55,-.2),(2,'moss',1,.80,.5)],
 'pal-lookout':[(0,'vane',1,0,.05,'ship'),(0,'patch',-1,.55,-.35),(1,'hatch',1,.45,-.05),(1,'moss',1,.88,.55),(0,'moss',1,.86,.2)],
 'pal-broker':[(0,'skylight',-1,.40,-.30),(0,'skylight',-1,.40,.15),(1,'hatch',1,.45,.0),(1,'patch',1,.70,-.40),(0,'gull',1,0,.1),(1,'vane',1,0,-.1,'arrow')],
 'pal-step':[(0,'ladder',1,0,.0),(0,'skylight',1,.45,-.45),(0,'moss',1,.90,-.70),(0,'patch',-1,.5,.1)],
 'pal-ropemaker':[(1,'boards',1,.50,.35),(1,'patch',1,.45,-.35),(1,'moss',1,.88,-.05),(0,'gull',1,0,.1),(0,'hatch',-1,.45,.1),(1,'moss',-1,.85,.3)],
 'pal-warehouse-home':[(0,'hatch',1,.40,.0),(0,'moss',-1,.88,.35),(1,'patch',1,.50,-.35),(1,'moss',1,.90,-.75),(0,'patch',-1,.5,-.35),(1,'gull',1,0,-.1)],
 'pal-smokehouse':[(0,'boards',1,.45,.35),(0,'moss',1,.88,-.55),(0,'patch',-1,.5,.3),(1,'moss',1,.85,.4),(0,'gull',1,0,.55)],
 'pal-captain':[(0,'vane',1,0,.55,'ship'),(0,'patch',1,.55,-.70),(0,'moss',1,.90,.70),(0,'skylight',-1,.45,.35),(0,'gull',1,0,-.05)],
 'inn-haven':[(0,'patch',1,.5,.2),(0,'skylight',-1,.45,.3),(1,'moss',-1,.88,.0),(2,'moss',1,.90,.75),(2,'patch',-1,.55,.0),(2,'gull',1,0,.55)],
 'shop-haven':[(0,'skylight',1,.45,.0),(0,'patch',1,.60,-.60),(0,'vane',1,0,-.2,'ship'),(0,'moss',-1,.88,.3)],
 'market-haven':[(0,'skylight',-1,.45,.68),(0,'skylight',-1,.45,.48),(0,'patch',1,.55,.55),(0,'gull',1,0,.5),(0,'gull',1,0,.42),(0,'moss',-1,.9,-.6),(0,'moss',1,.9,-.6)],
 'hall-haven':[(0,'moss',1,.90,-.65),(0,'patch',-1,.5,-.3),(0,'skylight',1,.45,.55)],
}
class Turn:
 """the entries of a table, handed out in the builder's own order"""
 def __init__(s,table,default):s.q=list(table.get(NAME,[]));s.d=default
 def next(s):return s.q.pop(0) if s.q else s.d
_door=Turn(DOORS,('plank','light','slab'));_chimney=Turn(CHIMNEYS,'main');_roofs=[0]
next_door=_door.next;next_chimney=_chimney.next
# ---------------------------------------------------------------- pieces on a slope: p = the roof whose frame is current
MOSS=lime('4b5a37','43512f','566440','3c4a2b');LEAD=lime('6d747a','5f666c');GULL=lime('f3f1ea','aab2b8','d9962e')
def slab(p,k,t0,t1,y0,y1,z0,z1,c):
 """a flat piece lying on slope k from t0 (upper edge) to t1, y0 to y1, its faces z0 and z1 above the roof's own line"""
 q=[(t1,y0),(t1,y1),(t0,y1),(t0,y0)][::k];solid(*[[p.point(k,t,y,z) for t,y in q] for z in (z0,z1)],c)
def span(p,m):return m/hypot(p.r,p.rise)   # metres down the slope → t
def patch(p,k,t,y,cols=None,rows=3,n=4):
 """a mended place: newer slates, a shade off the rest, laid over the old ones"""
 cols=cols or ap.red;w,h=.36,span(p,.42)
 for i in range(rows):
  for j in range(n+(i%2)):
   if (i,j) in ((0,0),(rows-1,n)):continue
   a=y+(j-(n+(i%2))/2)*w;u=t+(i-rows/2)*h;e=rr(-.02,.02);slab(p,k,u,u+h*1.15,a+.015,a+w-.015,.10,.27+(.03 if i%2 else 0)+e,pick(cols))
def moss(p,k,t,y,s=1):
 """low cushions of moss, thick in the middle and thin at the rim, creeping up from the damp end"""
 lean=p.r/hypot(p.r,p.rise)   # a round cushion on the slope is this narrow seen from above
 for i in range(20):
  d=rr(0,1);e=rr(0,tau);v=y+cos(e)*d*.95*s;u=min(.97,max(.05,t+sin(e)*d*span(p,.75*s)));r=(.34-.16*d)*rr(.8,1.2)*s;x=k*u*p.r;c=pick(MOSS)
  turned(lambda a,b,h,x=x,v=v,r=r:(x+a*r*lean,v+b*r*1.15,p.height(k,min(1.02,abs(x+a*r*lean)/p.r),max(-p.D,min(p.D,v+b*r)))+.20+h*(.05+r*.22)),[(1,-.3),(.94,.40),(.60,.82),(0,1)],c,9)
def skylight(p,k,t,y,rim=None,w=.86,h=.95):
 """a glazed light in a lead frame, bars of the realm's window white"""
 a,b=t-span(p,h)/2,t+span(p,h)/2;d=span(p,.11);rim=rim or LEAD[0];slab(p,k,a-d,b+d,y-w/2-.11,y+w/2+.11,.08,.27,rim);slab(p,k,a,b,y-w/2,y+w/2,.27,.30,LIT)
 for q in (-1,1):slab(p,k,a-d,b+d,y+q*(w/2+.055)-.055,y+q*(w/2+.055)+.055,.25,.38,rim);u=(a if q<0 else b)+q*d/2;slab(p,k,u-d/2,u+d/2,y-w/2,y+w/2,.25,.38,rim)
 for q in (-1,1):slab(p,k,a,b,y+q*w/6-.02,y+q*w/6+.02,.29,.35,'efece2')
 slab(p,k,t-d*.2,t+d*.2,y-w/2,y+w/2,.29,.35,'efece2')
def hatch(p,k,t,y,cols,w=.95,h=1.0):
 """a boarded roof hatch with strap hinges"""
 a,b=t-span(p,h)/2,t+span(p,h)/2;slab(p,k,a-span(p,.10),b+span(p,.10),y-w/2-.10,y+w/2+.10,.08,.28,cols[0])
 for i in range(5):slab(p,k,a,b,y-w/2+i*w/5+.01,y-w/2+(i+1)*w/5-.01,.26,.36,cols[i%len(cols)])
 for u in (.22,.78):v=a+(b-a)*u;slab(p,k,v-span(p,.04),v+span(p,.04),y-w/2+.05,y+w/2-.05,.35,.39,IRON)
def boards(p,k,t,y,cols,w=1.5,h=.95):
 """a makeshift repair: tarred boards nailed over the hole, two stones to hold them"""
 a=t-span(p,h)/2;n=4
 for i in range(n):e=rr(-.12,.12);slab(p,k,a+i*span(p,h)/n,a+(i+.92)*span(p,h)/n,y-w/2+e,y+w/2+e,.14,.27+.03*(i%2),cols[i%len(cols)])
 for q in (-.3,.3):slab(p,k,a-span(p,.10),a+span(p,h+.10),y+q*w-.05,y+q*w+.05,.26,.34,cols[-1])
def ladder(p,k,y,cols,t1=.93):
 """the sweep's ladder, hooked over the ridge"""
 for q in (-1,1):bar([p.point(k,t,y+q*.24,.34) for t in np.linspace(-.02,t1,9)],.075,.075,cols[0])
 n=round(t1/span(p,.36))
 for i in range(1,n):t=i*t1/n;bar([p.point(k,t,y-.27,.36),p.point(k,t,y+.27,.36)],.055,.055,cols[1],(1,0,0))
def flat(pts,x,c,d=.03):solid(*[[(x+q*d/2,y,z) for y,z in pts] for q in (1,-1)],c)
def vane(p,y,kind):
 """an iron weather vane on the ridge: ship, fish, leaf or arrow"""
 z=p.height(1,0,y)+.20;bar([(0,y,z-.1),(0,y,z+1.35)],.07,.07,IRON);ball(0,y,z+.34,.07,BRASS);ball(0,y,z+1.38,.07,BRASS);z+=.78;bar([(0,y-.42,z),(0,y+.42,z)],.035,.035,IRON,(1,0,0))
 for f in ((1,-1) if kind=='ship' else (1,)):
  if kind=='ship':flat([(y-.30,z+.08),(y+.34,z+.08),(y+.24,z-.06),(y-.22,z-.06)][::f],0,IRON,.05);flat([(y-.02,z+.12),(y+.26,z+.12),(y-.02,z+.44)][::f],0,BRASS,.04);flat([(y-.06,z+.12),(y-.24,z+.12),(y-.06,z+.36)][::-f],0,BRASS,.04)
 if kind=='fish':drift(0,y+.03,z-.12,.05,.30,.26,BRASS);drift(0,y+.03,z-.12,.05,.30,-.10,BRASS);flat([(y-.24,z),(y-.44,z+.15),(y-.40,z),(y-.44,z-.15)],0,BRASS,.05)
 if kind=='leaf':
  for q in (-1,1):drift(0,y+q*.18,z-.02,.04,.17,.22,'5f8a5c')
 if kind=='arrow':flat([(y+.56,z),(y+.34,z+.13),(y+.34,z-.13)],0,IRON,.05);flat([(y-.28,z),(y-.46,z+.14),(y-.58,z+.14),(y-.42,z),(y-.58,z-.14),(y-.46,z-.14)],0,IRON,.05)
def gull(p,y):
 """a gull resting on the ridge"""
 z=p.height(1,0,y)+.27;s=1.25
 for q in (-1,1):bar([(q*.05,y,z-.02),(q*.05,y,z+.12)],.025,.025,GULL[2])
 blob=lambda a,b,c,u,v,w,col:turned(lambda i,j,h:(a+i*u,b+j*v,c+h*w),[(sin(t),-cos(t)) for t in np.linspace(0,pi,7)],col,10)
 blob(0,y,z+.24,.13*s,.24*s,.12*s,GULL[0]);blob(0,y+.24*s,z+.44,.085*s,.10*s,.085*s,GULL[0]);bar([(0,y+.31*s,z+.44),(0,y+.44*s,z+.41)],.05,.05,GULL[2],(1,0,0))
 for q in (-1,1):blob(q*.10*s,y-.07,z+.27,.05*s,.25*s,.09*s,GULL[1]);ball(q*.075*s,y+.29*s,z+.47,.022,'23252a')
def furnish(p,wood):
 """put on this roof (counted in the builder's order) what ROOFS lists for it; its frame must be current"""
 n=_roofs[0];_roofs[0]+=1
 for e in ROOFS.get(NAME,[]):
  if e[0]!=n:continue
  _,kind,k,t,y,*o=e;y*=p.D
  if kind in ('patch','moss','skylight'):dict(patch=patch,moss=moss,skylight=skylight)[kind](p,k,t,y)
  elif kind=='ladder':ladder(p,k,y,wood)
  elif kind=='vane':vane(p,y,o[0])
  elif kind=='gull':gull(p,y)
  else:dict(hatch=hatch,boards=boards)[kind](p,k,t,y,wood)
