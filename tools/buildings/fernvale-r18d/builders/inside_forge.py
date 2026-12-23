"""The inside of Fernvale's forge at R20: a smoky workshop, 14 × 13 cells of 0.787 m, made with the stone walls of inside_walls.py, the floor of inside_hall.py and the
masonry hearth, tools and shelves of the forge's own outside (forge_r20.py), so that both sides of the door are one building.
  python3 inside_forge.py <part>      (work folder as for inside_market.py · tools/buildings/fernvale-r18d/inside-build.py calls it)
Wall frame: x along the wall, inside face y=0, the room on −y. NE wall x = u; the hearth stands at u −3.6 and its stack belongs to the wall
above it, so it sinks with the wall when the view turns."""
import sys;PART=sys.argv[1];sys.argv[1:]=['forge-inside']
import forge_r20 as FORGE
import inside_hall as HALL
import inside_walls as WALLS
from inside_market import *
HALL.LX,HALL.LZ=LX,LZ=14*.787,13*.787;HALL.AISLES=[];HALL.PLASTER='cbb48e'
HALL.FLAGS=['8b7d6c','7d7061','958774','72675a','857564','8f7f6b']
HX=-3.6*.787+.42   # the fire on the NE wall
HALL.soot=lambda x,y:.56+.44*min(1,max(0,(hypot(x-HX,(y-LZ/2+1.2)*1.1)-1.2)/3.2))   # builder y = −(v − .5): the NE wall is at +LZ/2
def hooks(x,w):
 """on a post: a coil of rope or a chain with a hook"""
 FORGE.chain(x,-.24,2.75,1.95);FORGE.ringbar(lambda u,v,h:(x+u,-.24,1.86+v),.07,.026,FORGE.IRON,-pi*.95,pi*.35,10);FORGE.bar([(x,-.12,2.78),(x,-.26,2.80),(x,-.26,2.72)],.035,.035,FORGE.IRON,(1,0,0))
def stack():
 """the hearth's breast from the hood up through the roof"""
 z=2.86;i=0
 while z<HALL.H+.02:
  hh=min(rr(.24,.32),HALL.H+.05-z);W=1.16-.14*(z-2.86);n=3-(i%2);e=[-W/2+W*k/n+(rr(-.05,.05) if 0<k<n else 0) for k in range(n+1)]
  for a,b in zip(e,e[1:]):FORGE.box(HX+(a+b)/2,-.52,z+hh/2,b-a-.02,.24,hh-.018,pick(FORGE.STONES))
  for k in (-1,1):
   for a,b in ((-.40,-.20),(-.20,.0)):FORGE.box(HX+k*(W/2-.10),(a+b)/2,z+hh/2,.22,b-a-.015,hh-.018,pick(FORGE.STONES))
  FORGE.box(HX,-.25,z+hh/2,W-.18,.46,hh,'6f665a');z+=hh;i+=1
 FORGE.box(HX,-.32,3.42,1.13,.70,.09,FORGE.IRON)
 for k in (-1,0,1):FORGE.stud(HX+k*.42,-.69,3.42,.028)
def on_wall(f,x,*a):   # the forge's own wall pieces are drawn round x=0
 axis(x,0,0);f(*a);axis()
def ne(i,x):
 if i==0:on_wall(FORGE.tool_rail,x-.55,.95,2.35,'tht')
 elif i==3:on_wall(FORGE.tool_rail,x,2.3,1.95,'hthrsot');on_wall(FORGE.shelf,x,2.2,2.50,['jar','bar','helm','jar','box'])
def nw(i,x):
 if i==0:on_wall(FORGE.shelf,x,2.1,2.42,['box','jar','bar','jar','jar']);on_wall(FORGE.tool_rail,x,2.0,1.85,'oohoo')
 else:shields(x)
def se(i,x):
 if i==1:on_wall(FORGE.tool_rail,x,2.0,2.30,'sthrt')
 else:shields(x)
def shields(x):
 """a round shield over two crossed blades: the smith's best work"""
 for k in (-1,1):sword(x+k*.52,-.10,3.10,1.35,(-k*.62,0,-.78),(k*.78,0,-.62))
 lathe_dir('W','8a5a30',[(.0,-.06),(.44,-.04),(.46,0),(.44,.03),(.30,.07),(.12,.10)],(x,-.14,2.62),(0,-1,0),26)
 lathe_dir('N','a83a32',[(.41,.035),(.29,.078),(.14,.105)],(x,-.145,2.62),(0,-1,0),26)
 lathe_dir('N','6d6a6e',[(.455,-.03),(.485,0),(.455,.04),(.40,.045)],(x,-.14,2.62),(0,-1,0),28);lathe_dir('N',gold,[(.14,.08),(.13,.13),(.08,.18),(0,.20)],(x,-.14,2.62),(0,-1,0),16)
 for i in range(10):a=i*tau/10;ball('N',gold,x+.43*cos(a),-.185,2.62+.43*sin(a),.018,1,6,3)
smoke=lambda x,z:.62+.38*min(1,max(0,(hypot(x-HX,(z-2.4)*.8)-.7)/2.6))   # soot on the stones round the hearth
def wall_ne():WALLS.stone_high(LX,4,(0,1,3),deco=ne,hang=hooks,dark=smoke);stack()
def furnace():
 """the hearth with its hood closed on top (the stack above it is the wall's), a pile of coal in reach, poker and shovel"""
 FORGE.hearth(.42,0,2.2,1.5);slab('N','3a3234',.42,.52,2.95,.58,.52,.06,.02)
 z=0;i=0   # the back is seen when the view turns and the wall behind it is cut low
 while z<2.12:
  hh=min(.265,2.14-z);n=5-(i%2)
  for k in range(n):FORGE.box(.42-1.08+2.16*(k+.5)/n,.79,z+hh/2,2.16/n-.02,.11,hh-.018,pick(FORGE.STONES))
  z+=hh;i+=1
 for k,(x,c) in enumerate(((1.40,'6a6264'),(1.30,'5b5356'))):tube('N',c,[(x+.02,-.50-.1*k,.02),(x+.10,-.30-.1*k,1.12)],.017,6)
def tub():
 """long quenching trough: thick staves in iron, dark water, a blade and tongs left in it"""
 W,D,H=1.40,.74,.66
 planks(-W/2+.04,W/2-.04,-D/2+.04,.10,H,6,.07);planks(-W/2+.04,W/2-.04,D/2-.04,.10,H,6,.07);planks_y(-D/2+.06,D/2-.06,-W/2+.04,.10,H,3,.07);planks_y(-D/2+.06,D/2-.06,W/2-.04,.10,H,3,.07)
 for k in (-1,1):slab('W',darkw,k*(W/2-.20),0,.06,.16,D+.10,.12,.03);slab('W','a87340',k*(W/2-.03),0,H+.01,.13,D+.06,.07,.025);slab('W','a87340',0,k*(D/2-.03),H+.01,W-.14,.12,.07,.025)
 for z in (.22,.50):
  for k in (-1,1):slab('N',ironc,0,k*(D/2+.005),z,W+.04,.03,.06,.010);slab('N',ironc,k*(W/2+.005),0,z,.03,D+.03,.06,.010)
  for i in range(6):
   for k in (-1,1):ball('N','6a6264',-W/2+.12+i*(W-.24)/5,k*(D/2+.022),z,.018,1,6,3)
 grid('N',lambda u,v:lerpc('2f4c56','5f8790',.5+.5*sin(u*7+v*4)),lambda u,v:(-W/2+.09+(W-.18)*u,-D/2+.09+(D-.18)*v,.545+.006*sin(u*17+v*9)),12,6)
 sword(.10,.02,1.10,.95,(-.42,.05,-.90),(.90,0,-.42),c='9aa2a8');FORGE.tongs(-.42,-D/2-.05,.96,.80)
 slab('P','c9b48c',.42,-D/2-.035,.56,.34,.05,.30,.02);place('tub',0,0,W+.08,D+.12)
def book():
 """the smith's lectern: sloped oak desk on trestle feet, open pattern book, quill, candle, rolled plans in a crock"""
 W,D=1.12,.66;sl=lambda x,y,z=0:(x,y,.98+.30*(y+D/2)/D+z)
 for k in (-1,1):
  slab('W','7d5029',k*(W/2-.10),0,.06,.13,D+.10,.12,.035);slab('W','8a5a30',k*(W/2-.10),.02,.50,.11,.34,.82,.03);slab('W','6d4526',k*(W/2-.10),.02,.92,.14,.50,.09,.025)
 slab('W','85552d',0,.02,.34,W-.22,.09,.12,.02);slab('W','99663a',0,.06,.58,W-.24,.34,.045,.015)
 m=5
 for i in range(m):   # sloping boards with a lip
  y0,y1=-D/2+D*i/m+.004,-D/2+D*(i+1)/m-.004;p=[sl(-W/2,y0),sl(W/2,y0),sl(W/2,y1),sl(-W/2,y1)];q=[(x,y,z-.055) for x,y,z in p];c=pick(('a87340','b07b45','9c6636'))
  quad('W',c,p);quad('W','7d5029',q[::-1]);[quad('W','8a5a30',[q[j],q[(j+1)%4],p[(j+1)%4],p[j]]) for j in range(4)]
 slab('W','6d4526',0,-D/2-.01,1.0,W+.04,.05,.12,.018);slab('W','6d4526',0,D/2+.02,1.285,W+.04,.16,.05,.018)
 for k in (-1,1):   # two swelling pages on a leather cover
  quad('N','6a2f26',[sl(k*.0,-.25,.008),sl(k*.39,-.25,.008),sl(k*.39,.25,.008),sl(0,.25,.008)][::k])
  pg=lambda u,v,k=k:sl(k*.36*u,-.225+.45*v,.022+.050*sin(pi*min(1,u*1.05+.08))**.7)
  grid('P',lambda u,v:shade('ecdcb6',1-.22*max(0,1-u*7)),pg,8,5,flip=k<0)
  for j in range(6):tube('N','7a6248',[pg(.18+.66*t,.16+.13*j) if j%5 else pg(.3+.4*t,.16+.13*j) for t in (0,.5,1)],.0045,4,False)
 pts=[pg(.5+.17*cos(t),.52+.22*sin(t)) for t in np.linspace(0,tau,13)];tube('N','a8322a',[(x,y,z+.004) for x,y,z in pts],.006,4,False)
 tube('N','a8322a',[sl(.0,-.22,.07),sl(.01,-.30,.05),(.02,-D/2-.045,.90)],.012,5)
 z=1.31;lathe('N',goldd,[(0,0),(.075,0),(.08,.015),(.03,.03),(.022,.06),(.05,.08),(.03,.09)],.44,D/2+.02,z,14);lathe('N','f0e4c4',[(.028,.08),(.030,.24),(.02,.25),(0,.245)],.44,D/2+.02,z,10);lathe('G','ffdf68',[(0,.25),(.016,.275),(.010,.31),(0,.345)],.44,D/2+.02,z,8);lamps.append((.44,D/2+.02,z+.30))
 jar(-.44,D/2+.02,z,.05,.10,'35404a');tube('N','efe6d0',[(-.44,D/2+.02,z+.06),(-.40,D/2+.0,z+.24),(-.31,D/2-.02,z+.36)],[.006,.026,.004],6)
 wicker(-.24,.06,.61,.13,.17)
 for i in range(4):lathe_dir('P',('e2cb98','d8bd84')[i%2],[(0,0),(.030,0),(.030,.36),(0,.36)],(-.28+.06*(i%3),.03+.06*(i//2),.64),(.15*(i-1.5),-.05,1),10)
 for i,(c,h) in enumerate((('7a2f2a',.07),('35527a',.06),('5a6a3a',.07))):slab('N',c,.20+.01*i,.06,.64+i*.067,.32,.24,h-.006,.014,.08*i);slab('P','e2d3ac',.20+.01*i,.055,.64+i*.067,.31,.245,h-.03,.004,.08*i)
 place('desk',0,0,W+.06,D+.12)
PARTS={'forge-hall-floor':lambda:HALL.floor(),'forge-hall-ne-low':lambda:WALLS.stone_low(LX,dark=smoke),'forge-hall-nw-low':lambda:WALLS.stone_low(LZ),'forge-hall-sw-low':lambda:WALLS.stone_low(LX,0),'forge-hall-se-low':lambda:WALLS.stone_low(LZ),
 'forge-hall-ne-high':wall_ne,'forge-hall-nw-high':lambda:WALLS.stone_high(LZ,4,(0,3),deco=nw,hang=hooks),'forge-hall-sw-high':lambda:WALLS.stone_high(LX,4,(1,2),0,hang=hooks),'forge-hall-se-high':lambda:WALLS.stone_high(LZ,4,(1,2),deco=se,hang=hooks),
 'forge-hall-corner-low':lambda:WALLS.stone_corner(False),'forge-hall-corner-high':lambda:WALLS.stone_corner(True),
 'forge-furnace':furnace,'forge-tub':tub,'forge-book':book}
if __name__=='__main__':axis();PARTS[PART]();emit('inside-'+PART,'inside · '+PART)
