"""The inside of the siblings' house at R20: one warm room, 12 × 11 cells of 0.787 m, with the cottage walls of inside_walls.py.
  python3 inside_home.py <part>      (work folder as for inside_market.py · tools/buildings/fernvale-r18d/inside-build.py calls it)
Wall frame: x along the wall, inside face y=0, the room on −y. The fireplace stands at u −1.5; its breast belongs to the NE wall and sinks with it."""
import sys;PART=sys.argv[1];sys.argv[1:]=['home-inside']
import forge_r20 as FORGE
import inside_hall as HALL
import inside_walls as WALLS
from inside_market import *
HALL.LX,HALL.LZ=LX,LZ=12*.787,11*.787;HALL.PLASTER='f0e2c0';HALL.H=3.45
HX=-1.5*.787
def floor():
 """wide oak boards from wall to wall, joints broken, and a woven rug"""
 g=R.Random(5);x0,x1,y0,y1=-LX/2,LX/2,-LZ/2,LZ/2;n=round((y1-y0)/.27);w=(y1-y0)/n
 quad('N','3a2a1c',[(x0,y0,-.05),(x1,y0,-.05),(x1,y1,-.05),(x0,y1,-.05)])
 for i in range(n):
  y=y0+(i+.5)*w;x=x0+(-g.uniform(.4,2.4))
  while x<x1-.05:
   L=g.uniform(1.9,3.1);a,b=max(x,x0),min(x+L,x1);x+=L
   if b-a<.12:continue
   slab('W',g.choice(('9a6d42','8d6139','a4764a','84592f','946840')),(a+b)/2,y,g.uniform(-.004,.004),b-a-.010,w-.012,.05,.012)
   for e in (a+.07,b-.07):
    for k in (-1,1):lathe('N','4a4040',[(.012,.026),(0,.031)],e,y+k*w*.27,0,6)
 cx,cy=.2*.787,-.5*.787;cols=['8c3a34','d9b878','2f5570','d9b878','8c3a34','c98a4a','6d2c2a'];rs=[1.42,1.30,1.22,1.00,.92,.56,.44,0]   # oval rug
 for c,a,b in zip(cols,rs,rs[1:]):grid('P',lambda u,v,c=c:shade(c,.94+.08*sin(u*tau*24)),lambda u,v,a=a,b=b:(cx+1.25*(a+(b-a)*v)*cos(u*tau),cy+(a+(b-a)*v)*sin(u*tau),.040+.004*sin(u*tau*16)*(v if b else 1-v)),56,2)
 for i in range(72):a=i*tau/72;tube('P','d9b878',[(cx+1.25*1.41*cos(a),cy+1.41*sin(a),.040),(cx+1.25*1.52*cos(a),cy+1.52*sin(a),.034)],.010,4,False)
def breast():
 """chimney breast above the mantel"""
 z=1.50;i=0
 while z<HALL.H+.02:
  hh=min(rr(.24,.33),HALL.H+.05-z);W=1.62-.24*min(1,(z-1.5)/1.2);n=4-(i%2);e=[-W/2+W*k/n+(rr(-.05,.05) if 0<k<n else 0) for k in range(n+1)]
  for a,b in zip(e,e[1:]):FORGE.box(HX+(a+b)/2,-.44,z+hh/2,b-a-.02,.22,hh-.018,pick(FORGE.STONES))
  for k in (-1,1):FORGE.box(HX+k*(W/2-.10),-.17,z+hh/2,.22,.33,hh-.018,pick(FORGE.STONES))
  FORGE.box(HX,-.20,z+hh/2,W-.18,.40,hh,'6f665a');z+=hh;i+=1
 for k in (-1,1):sword(HX+k*.40,-.60,2.92,1.05,(-k*.70,0,-.71),(k*.71,0,-.70))   # the parents' blades over the fire
 lathe_dir('N','2f5570',[(0,-.02),(.24,-.01),(.26,.01),(.22,.04),(.08,.07),(0,.08)],(HX,-.60,2.55),(0,-1,0),22);star8(HX,-.70,2.55,.15)
def pictures(x):
 """two framed pictures: a valley and a family portrait in shadow play"""
 for dx,z,w,h,sky,land in ((-.36,2.45,.62,.50,'9fc0cf','6d8a4a'),(.38,2.36,.46,.60,'d9b878','7a4a3a')):
  slab('W','6d4526',x+dx,-.05,z,w,.06,h,.02);quad('N',sky,[(x+dx-w/2+.05,-.085,z-h/2+.05),(x+dx+w/2-.05,-.085,z-h/2+.05),(x+dx+w/2-.05,-.085,z+h/2-.05),(x+dx-w/2+.05,-.085,z+h/2-.05)])
  p=[(x+dx-w/2+.05,-.089,z-h/2+.05),(x+dx+w/2-.05,-.089,z-h/2+.05)]+[(x+dx+(w/2-.05)*(1-2*t),-.089,z-.04+.07*sin(t*7+dx*3)) for t in np.linspace(0,1,8)];quad('N',land,p)
def books(x):
 """a shelf of books and a lantern"""
 slab('W','99663a',x,-.15,2.10,1.45,.30,.05,.016)
 for k in (-1,1):beam3((x+k*.55,-.02,1.82),(x+k*.55,-.25,2.07),.06,.07,'7d5029',-.03)
 q=x-.66;g=R.Random(9)
 while q<x+.30:
  w,h=g.uniform(.045,.085),g.uniform(.24,.34);slab('N',g.choice(('7a2f2a','35527a','5a6a3a','8a5a30','5b3f58','b08a4a')),q+w/2,-.15,2.13+h/2,w-.006,.20,h,.012);slab('N',gold,q+w/2,-.252,2.13+h*.72,w-.02,.006,.018,.002);q+=w
 jar(x+.48,-.15,2.13,.09,.24,'9fb0c4',.5,1)
def ne(i,x):HALL.shelf_wall(x)
def side(i,x):(books if i%2 else pictures)(x)
def wall_ne():WALLS.cottage_high(LX,4,(1,2),deco=lambda i,x:None if i==1 else HALL.shelf_wall(x),hang=HALL.garland);breast()
def fireplace():
 """stone fireplace: hearthstone, arched mouth, fire on logs, oak mantel with the family's things"""
 S=FORGE.STONES;W=1.96;b=FORGE.box
 slab('S','a3998a',0,-.40,.045,W+.10,.62,.09,.03)
 z=.02;i=0
 while z<1.26:
  hh=min(.235,1.28-z)
  for k in (-1,1):
   e=((.56,.98),) if i%2 else ((.56,.77),(.77,.98))
   for a,c in e:b(k*(a+c)/2,-.12,z+hh/2,c-a-.018,.34,hh-.018,pick(S))
   b(k*.86,.20,z+hh/2,.24,.32,hh-.018,pick(S))
  for k in range(5):b(-.98+1.96*(k+.5)/5,.36,z+hh/2,1.96/5-.02,.10,hh-.018,pick(S))
  z+=hh;i+=1
 b(0,.28,.62,1.2,.06,1.2,'2f2522')
 for i in range(11):a=i*pi/10;b(.60*cos(a),-.15,.72+.44*sin(a),.17,.36,.18,pick(FORGE.BRICKS))
 for k in (-1,1):
  for x in (.66,.88):b(k*x,-.12,1.18,.20,.33,.16,pick(S))
 for i in range(6):b(-.80+i*.32,-.12,1.36,.30,.36,.16,pick(S))
 b(0,.24,1.37,1.92,.36,.16,S[2])   # closes the top behind the mantel: seen when the wall is cut
 slab('W','85552d',0,-.10,1.485,W+.22,.56,.11,.035);slab('W','6d4526',0,-.34,1.40,W+.06,.07,.08,.02)
 for k in (-1,1):   # fire-dogs
  tube('N',ironc,[(k*.30,-.24,.09),(k*.30,-.24,.36)],.022,6);ball('N','6a6264',k*.30,-.24,.40,.045);tube('N',ironc,[(k*.30,-.24,.18),(k*.30,.20,.18)],.018,6)
 logr(0,-.06,.24,.075,.86,'x',seed=1);logr(.02,.12,.24,.070,.80,'x',seed=2);logr(-.03,.03,.37,.065,.74,'x',seed=3)
 for i in range(70):gem_=FORGE.gem;gem_(rr(-.40,.40),rr(-.12,.18),.10+rr(0,.07),rr(.025,.055),pick(FORGE.EMBER[:5]))
 for i,(x,y,h) in enumerate(((-.22,.02,.34),(-.06,.06,.50),(.10,.0,.42),(.25,.05,.30),(.02,-.05,.28))):lathe('G',('ffdf68','ffbc39')[i%2],[(.03,0),(.075,h*.18),(.06,h*.45),(.028,h*.75),(0,h)],x,y,.36,9)
 lamps.append((0,-.10,.62))
 jar(-.72,-.10,1.54,.085,.24,'a8562e',.5,1);jar(-.50,-.12,1.54,.06,.16,'5f7a3c');z=1.54
 for x in (.42,.78):lathe('N',goldd,[(0,0),(.06,0),(.065,.015),(.025,.03),(.02,.08),(.045,.10),(.03,.105)],x,-.10,z,12);lathe('N','f0e4c4',[(.026,.10),(.028,.22),(0,.225)],x,-.10,z,10);lathe('G','ffdf68',[(0,.23),(.014,.25),(.009,.285),(0,.315)],x,-.10,z,8)
 slab('W','7a4a28',.60,-.08,z+.10,.20,.10,.20,.02);quad('N','efe6d0',[(.60+.07*cos(t),-.134,z+.11+.07*sin(t)) for t in np.linspace(0,tau,15)[:-1]])
 wicker(-.05,-.10,z,.10,.09)
 place('hearth',0,-.10,W+.1,1.05)
def bed():
 """double oak bed: arched headboard at the wall, patchwork quilt that hangs over the sides, two pillows, a folded blanket"""
 W,L=1.62,2.02
 for k in (-1,1):
  for y,h in ((L/2-.06,1.28),(-L/2+.06,.78)):slab('W','7d5029',k*(W/2-.02),y,h/2,.13,.13,h,.03);lathe('W','a06c3a',[(.05,0),(.075,.03),(.075,.08),(.03,.13),(0,.14)],k*(W/2-.02),y,h-.01,14)
  slab('W','8d5c32',k*(W/2-.02),0,.34,.07,L-.12,.22,.02)
 for i in range(8):
  x=-W/2+.12+(W-.24)*(i+.5)/8;h=.72+.26*sqrt(max(0,1-(x/(W*.55))**2));slab('W',pick(('99663a','a3703f','8d5c32')),x,L/2-.06,.36+h/2,(W-.24)/8-.008,.055,h,.012)
  slab('W',pick(('99663a','a3703f','8d5c32')),x,-L/2+.06,.44,(W-.24)/8-.008,.05,.34+.08*sqrt(max(0,1-(x/(W*.55))**2)),.012)
 tube('W','7d5029',[(x,L/2-.06,1.09+.26*sqrt(max(0,1-(x/(W*.55))**2))) for x in np.linspace(-W/2+.06,W/2-.06,13)],.042,8)
 slab('P','e9dcc0',0,0,.50,W-.14,L-.22,.26,.08)
 cols=['8c3a34','e2cfa4','35607a','c98a4a','6d8a4a','e8dcc0','a8562e']
 def q(u,v):   # across the bed u, from the foot up v
  s=(u-.5)*2;over=max(0,abs(s)-.80)/.20;x=(W/2-.02)*min(1,abs(s)/.80)*copysign(1,s)*(1+.05*over);y=-L/2+.14+1.28*v
  return (x,y,.70-.34*over**1.2+.030*sin(v*13+u*3)*(1-over)+.018*sin(u*19)-.05*(1-min(1,v*9)))
 NU,NV=10,8;isl=lambda i,j:shade(cols[(i*3+j*5)%7],1)
 for i in range(NU):
  for j in range(NV):grid('P',lambda u,v,c=isl(i,j):shade(c,.90+.14*sin(pi*u)*sin(pi*v)),lambda u,v,i=i,j=j:(lambda p:(p[0],p[1],p[2]+.018*sin(pi*u)*sin(pi*v)))(q((i+u)/NU,(j+v)/NV)),4,3,two=True)
 grid('P',lambda u,v:shade('f0e6d0',.92+.10*sin(pi*v)),lambda u,v:(lambda p:(p[0]*1.005,p[1]+.0,p[2]+.035+.02*sin(pi*v)))(q(u,.90+.14*v)),20,4,two=True)
 for k in (-1,1):
  def P(a,b,k=k):
   t=a*tau;f=pi*(b-.5);cx=lambda w,e:copysign(abs(w)**e,w);return (k*.37+.33*cx(cos(t),.55)*cos(f)**.6,L/2-.36+.21*cx(sin(t),.55)*cos(f)**.6,.74+.10*sin(f)+.03*(.5-abs(cos(t))*.5))
  grid('P',lambda u,v:shade('f3ead6',.93+.07*v),P,24,10)
 folded(0,-L/2+.36,.71,1.0,.34,.10,'2f5570',trim=gold)
 place('bed',0,0,W+.14,L+.1)
def table():
 """the card table: square oak top, blue runner, decks and cards laid out, candle, two cups"""
 W,H=1.16,.74
 boards_top(-W/2,W/2,-W/2,W/2,H,5,.065)
 for a in (-1,1):
  for b in (-1,1):lathe('W','8a5a30',[(.045,0),(.06,.03),(.04,.10),(.055,.30),(.045,.42),(.06,.50),(.06,H-.05)],a*(W/2-.13),b*(W/2-.13),0,12)
  slab('W','7d5029',a*(W/2-.13),0,H-.09,.05,W-.30,.11,.015);slab('W','7d5029',0,a*(W/2-.13),H-.09,W-.30,.05,.11,.015)
 z=H+.034;grid('P',lambda u,v:shade('2f5570',.95+.06*sin(u*40)),lambda u,v:(-W/2-.03+(W+.06)*u,-.24+.48*v,z+.007-(.10*max(0,abs(u-.5)-.475)/.025 if abs(u-.5)>.475 else 0)),22,4,two=True)
 for b in (-1,1):tube('N',gold,[(-W/2,b*.225,z+.012),(W/2,b*.225,z+.012)],.007,4,False)
 def card(x,y,ro,c,zz=z+.012):
  slab('P','efe2c2',x,y,zz,.115,.165,.010,.004,ro);ca,sa=cos(ro),sin(ro);quad('N',c,[(x+a*ca-b*sa,y+a*sa+b*ca,zz+.0065) for a,b in ((-.042,-.062),(.042,-.062),(.042,.062),(-.042,.062))])
 for i,c in enumerate(('a83a32','35607a','6d8a4a','c98a2e','7a4a8a')):card(-.30+i*.15,-.10-.02*abs(i-2),.12*(2-i),c)
 for x,c in ((-.36,'6d2c2a'),(-.20,'2f4f8a')):
  for j in range(6):card(x+rr(-.004,.004),.13,.05+rr(-.03,.03),c,z+.014+j*.010)
 for i,c in enumerate(('d9a441','3f7a48')):card(.12+i*.16,.12,-.1+.2*i,c)
 lathe('N',goldd,[(0,0),(.075,0),(.08,.015),(.03,.03),(.022,.06),(.05,.08),(.03,.09)],.44,.40,z,14);lathe('N','f0e4c4',[(.028,.08),(.030,.22),(0,.225)],.44,.40,z,10);lathe('G','ffdf68',[(0,.23),(.016,.255),(.010,.29),(0,.325)],.44,.40,z,8);lamps.append((.44,.40,z+.28))
 for x,y in ((-.44,.42),(.42,-.42)):lathe('W','a06c3a',[(0,0),(.05,0),(.055,.02),(.052,.11),(.044,.11),(.044,.05),(0,.05)],x,y,z,14);tube('W','85552d',[(x+.052,y,z+.09),(x+.09,y,z+.075),(x+.085,y,z+.035),(x+.052,y,z+.03)],.010,6)
 place('table',0,0,W+.06,W+.06)
def stool():
 """three-legged stool with a woven cushion"""
 lathe('W','a06c3a',[(0,.40),(.19,.40),(.215,.42),(.215,.455),(.19,.475),(0,.475)],n=22)
 for i in range(3):a=i*tau/3+.5;tube('W','7d5029',[(.13*cos(a),.13*sin(a),.42),(.20*cos(a),.20*sin(a),.0)],[.030,.024],8)
 for i in range(3):a=i*tau/3+.5;c=a+tau/3;tube('W','8a5a30',[(.17*cos(a),.17*sin(a),.17),(.17*cos(c),.17*sin(c),.17)],.014,6)
 lathe('P','8c3a34',[(.0,.47),(.18,.475),(.195,.50),(.17,.53),(0,.54)],n=22);place('stool',0,0,.24)
def vase():
 """round side table with a glazed vase of garden flowers"""
 lathe('W','99663a',[(.0,.66),(.30,.66),(.32,.68),(.32,.70),(.30,.72),(0,.72)],n=26);lathe('W','7d5029',[(.05,.05),(.07,.12),(.04,.22),(.065,.40),(.04,.55),(.09,.66)],n=14)
 for i in range(3):a=i*tau/3+.3;tube('W','7d5029',[(.03*cos(a),.03*sin(a),.20),(.17*cos(a),.17*sin(a),.12),(.25*cos(a),.25*sin(a),.025)],[.032,.028,.034],8)
 lathe('P','f0e6d0',[(.0,.723),(.21,.723),(.22,.728),(.0,.732)],n=24)
 lathe('N','35607a',[(0,0),(.065,0),(.075,.02),(.115,.12),(.10,.21),(.052,.27),(.06,.31),(.075,.325),(.05,.32),(.04,.26),(0,.25)],0,0,.73,20);lathe('N',gold,[(.112,.135),(.117,.145),(.112,.155)],0,0,.73,20)
 g=R.Random(4)
 for i in range(15):
  a=i*2.4;r=.05+.15*sqrt(i/15);h=1.32-.5*r+g.uniform(-.03,.05);x,y=r*cos(a),r*sin(a);tube('N','5f7a34',[(x*.15,y*.15,1.02),(x*.6,y*.6,1.18),(x,y,h)],.007,4)
  if i%3==0:spike(x,y,h-.10,.24,'7a5aa8')
  else:daisy(x,y,h,.062,('f3ead6','d9606a','e8b040')[i%3 if i%2 else 0],tilt=.3)
  leafblade(pick(('4f6b2a','6d8a3c')),(x*.4,y*.4,1.08),a,.5,.20,.05,.5)
 place('table',0,0,.32)
PARTS={'home-hall-floor':floor,'home-hall-ne-low':lambda:WALLS.cottage_low(LX),'home-hall-nw-low':lambda:WALLS.cottage_low(LZ),'home-hall-sw-low':lambda:WALLS.cottage_low(LX,0),'home-hall-se-low':lambda:WALLS.cottage_low(LZ),
 'home-hall-ne-high':wall_ne,'home-hall-nw-high':lambda:WALLS.cottage_high(LZ,4,(1,2),deco=side,hang=HALL.garland),'home-hall-sw-high':lambda:WALLS.cottage_high(LX,4,(1,2),0,hang=HALL.garland),'home-hall-se-high':lambda:WALLS.cottage_high(LZ,4,(1,2),deco=side,hang=HALL.garland),
 'home-hall-corner-low':lambda:WALLS.cottage_corner(False),'home-hall-corner-high':lambda:WALLS.cottage_corner(True),
 'home-fireplace':fireplace,'home-bed':bed,'home-table':table,'home-stool':stool,'home-vase':vase}
if __name__=='__main__':axis();PARTS[PART]();emit('inside-'+PART,'inside · '+PART)
