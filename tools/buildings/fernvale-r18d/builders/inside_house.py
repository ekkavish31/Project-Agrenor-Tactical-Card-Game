"""The insides of the villagers' homes of Fernvale at R20: one builder, fifteen homes. HOMES holds what makes each home its owner's own: size, walls
(inside_walls_homes.py house_*), floor and rug, hearth, bed, table (inside_homekit.py). The pieces of their trade are the functions below.
Parts are named home-<owner>-….
  python3 inside_house.py <part>      (work folder as for inside_market.py · tools/buildings/fernvale-r18d/inside-build.py calls it)
  python3 inside_house.py --list      the names of all parts
Wall frame as in inside_guild.py: NE x = u · NW x = −(v − .5) (cells). The chimney breast belongs to its wall and sinks with it."""
import sys;PART=sys.argv[1]
from inside_homekit import *
import inside_homekit as KIT
T1,T2,T3=MIDT
def turned(x,y,z0,z1,c,r=.045):h=z1-z0;lathe('W',c,[(r,0),(r*1.3,h*.05),(r*.85,h*.16),(r*1.15,h*.42),(r*.9,h*.6),(r*1.3,h*.72),(r*1.2,h)],x,y,z0,12)
def moved(n0,x=0,y=0,z=0,a=0,s=1):
 """moves what was drawn since vertex n0: turn a, scale s, then shift"""
 ca,sa=cos(a),sin(a)
 for i in range(n0,len(V)):p,q,r=V[i];V[i]=(x+s*(p*ca-q*sa),y+s*(p*sa+q*ca),z+s*r)
# ---------- Tom, carpenter ----------
def workbench():
 """joiner's bench: thick top, screw vice, plane, chisels, half a dovetailed drawer, shavings below"""
 boards_top(-1.0,1.0,-.36,.36,.86,3,.11,('b98048','c08a50','ad7540'))
 for a in (-.82,.82):
  for b in (-.26,.26):slab('W',T1,a,b,.42,.13,.13,.82,.028)
  slab('W',T2,a,0,.22,.10,.50,.11,.02)
 slab('W',T3,0,.10,.24,1.60,.42,.05,.015);[slab('W',pick(PALEW),-.35+i*.05,.08,.30+i*.05,1.0,.20,.045,.01,.03*i) for i in range(4)];wbarrel(.50,.10,.27,.13,.26,lid=False)
 slab('W','8a5a30',-.62,-.46,.74,.42,.09,.24,.03);tube('N','8f979d',[(-.62,-.36,.68),(-.62,-.62,.68)],.028,9);tube('W','c9a062',[(-.76,-.62,.68),(-.48,-.62,.68)],.018,7);[ball('W','c9a062',-.62+k*.15,-.62,.68,.03,1,8,5) for k in (-1,1)]
 z=.918;slab('W','8a4f2a',.10,-.12,z+.04,.36,.09,.08,.02,.25);tube('W','6d3a20',[(-.02,-.15,z+.07),(-.03,-.15,z+.16),(.03,-.13,z+.17)],.022,7);slab('N','aab2b8',.12,-.12,z+.10,.07,.06,.10,.006,.25);ball('W','6d3a20',.22,-.09,z+.11,.032,1,8,5)
 for i,(x,h) in enumerate(((.44,.26),(.52,.22),(.60,.24))):tube('W','c08a50',[(x,-.24,z+.02),(x+.02,-.12,z+.02)],.018,7);slab('N','aab2b8',x+.03,-.05,z+.018,.028,h*.6,.010,.003,-.1)
 slab('W','d9ae70',.62,.18,z+.09,.42,.03,.17,.006);slab('W','d9ae70',.62,-.02,z+.09,.42,.03,.17,.006);slab('W','cfa060',.42,.08,z+.09,.03,.20,.17,.006);slab('W','c79a5a',.62,.08,z+.012,.40,.20,.02,.004);[slab('W','a9743f',.42,q,z+.03+i*.055,.036,.035,.028,.003) for i in range(3) for q in (-.02,.18)]
 tube('W','a06c3a',[(-.45,.16,z+.03),(-.12,.22,z+.03)],.019,7);slab('W','8a5a30',-.46,.16,z+.05,.11,.20,.10,.02,.18)
 g=R.Random(5)
 for i in range(46):x,y=g.uniform(-.95,.95),g.uniform(-.55,.30);zz=.03 if i<32 else z+.01;x,y=(x,y) if i<32 else (x*.4-.1,y*.4);a=g.uniform(0,6);tube('N',g.choice(('e6c890','dcb878','f0d8a4')),[(x+.035*cos(a+t*1.3),y+.035*sin(a+t*1.3),zz+.012+.012*t) for t in range(5)],.010,4,False)
 place('workbench',0,-.03,2.06,.86)
def halfchair():
 """a chair not yet done: three legs in, clamps on the back, the fourth leg and spindles beside it"""
 slab('W','d9ae70',0,0,.45,.46,.44,.05,.03)
 for x,y in ((-.18,-.17),(.18,-.17),(-.18,.17)):turned(x,y,0,.43,'cfa060',.026)
 for k in (-1,1):tube('W','cfa060',[(k*.19,.19,.44),(k*.21,.26,.98)],.021,8)
 for x in (-.09,0,.09):tube('W','e0bc80',[(x,.19,.46),(x*1.1,.25,.92)],.012,6)
 slab('W','d9ae70',0,.265,.96,.50,.04,.13,.03);tube('N',ironc,[(-.30,.25,.70),(.30,.25,.70)],.013,6);[slab('W','8a4f2a',k*.27,.25,.70,.05,.09,.13,.012) for k in (-1,1)]
 tube('W','cfa060',[(-.42,-.34,.03),(.02,-.44,.03)],.026,8);[tube('W','e0bc80',[(.14+i*.05,-.46,.02),(.30+i*.05,-.10,.02)],.012,6) for i in range(3)];lathe('N','a8562e',[(0,0),(.07,0),(.085,.10),(.09,.105),(0,.08)],-.36,-.08,0,14);tube('W','c9a062',[(-.36,-.08,.08),(-.30,-.10,.24)],.010,5)
 for i in range(12):a=i*2.4;tube('N','e6c890',[(.42*cos(a)+.03*cos(t),.40*sin(a)+.03*sin(t),.02+.008*t) for t in range(5)],.009,4,False)
 place('chair',0,-.05,.80,.90)
def lumber():
 """boards on edge in a rack, squared beams on the floor"""
 for a in (-.62,.62):slab('W',T2,a,.30,.70,.10,.10,1.40,.025);slab('W',T2,a,0,.05,.12,.72,.10,.025);tube('W',T2,[(a,-.24,.10),(a,-.24,.70)],.030,8);tube('W',T2,[(a,.02,.10),(a,.02,.95)],.030,8)
 g=R.Random(8);[slab('W',g.choice(PALEW+GOLDW),g.uniform(-.06,.06),.12+i*.055 if i<3 else -.18+(i-3)*.052,.40+.05*(i%2),1.72+g.uniform(-.1,.1),.040,g.uniform(.42,.62),.010) for i in range(7)]
 [slab('W',g.choice(PALEW),g.uniform(-.05,.05),-.42+(i%2)*.0,.08+i*.13,1.66,.14,.12,.02,.0) for i in range(2)]
 place('lumber',0,-.03,1.84,.92)
# ---------- Lin, widow with a garden of books ----------
def rocker():
 """rocking chair with a shawl and a cushion"""
 for k in (-1,1):
  tube('W','7a4a28',[(k*.26,-.46+.94*t,.045+.16*(2*t-1)**2) for t in np.linspace(0,1,11)],.030,8);turned(k*.25,-.24,.08,.42,'8a5a30',.024);turned(k*.25,.22,.08,.42,'8a5a30',.024);tube('W','8a5a30',[(k*.24,.22,.40),(k*.25,.42,1.12)],.024,8);ball('W','a9743f',k*.25,.42,1.14,.035,1,9,6)
  turned(k*.27,-.20,.44,.68,'8a5a30',.020);tube('W','a06c3a',[(k*.27,-.28,.69),(k*.28,.0,.71),(k*.26,.32,.70)],.027,8)
 slab('W','99663a',0,0,.43,.56,.54,.05,.03);[tube('W','a06c3a',[(x,.23,.45),(x*1.1,.41,1.02)],.013,6) for x in np.linspace(-.17,.17,5)];slab('W','99663a',0,.42,1.05,.52,.045,.17,.04)
 slab('P','a8504a',0,-.02,.49,.48,.46,.10,.045);hangcloth(0,.36,1.16,.44,.58,'6a7fa8',hem='f0e2c0',fringe=True,nx=10,ny=8,thick=.02,stripe=lambda u,v:'c9d4e6' if abs(u*5%1-.5)<.12 or abs(v*5%1-.5)<.10 else '6a7fa8')
 place('chair',0,0,.66,1.0)
def dresser(c='7d9a86',trim='8a5a30',seed=2):
 """painted kitchen dresser with plates on edge, jugs and hooks with cups"""
 W=1.50;slab('W',trim,0,0,.05,W+.02,.48,.10,.02);slab('W',c,0,0,.46,W,.46,.74,.02);slab('W',trim,0,-.02,.87,W+.10,.56,.07,.025)
 for i in range(3):
  x=(i-1)*W/3;slab('W',shade(c,1.12),x,-.235,.70,W/3-.07,.03,.17,.015);ball('N',goldd,x,-.265,.70,.022,1,8,5);slab('W',shade(c,1.12),x,-.235,.34,W/3-.07,.03,.40,.02);slab('W',shade(c,.90),x,-.252,.34,W/3-.19,.02,.27,.02);ball('N',goldd,x+W/6-.08,-.265,.36,.020,1,8,5)
 slab('W',shade(c,.82),0,.21,1.42,W,.04,1.08,.01);[slab('W',c,k*(W/2-.03),.09,1.42,.06,.26,1.08,.02) for k in (-1,1)];g=R.Random(seed)
 for j,z in enumerate((1.30,1.66)):
  slab('W',trim,0,.08,z,W-.06,.27,.045,.012)
  for i in range(5):x=-.56+i*.28;lathe_dir('N',('dfe6ea','9fb8cc','e6dcc4','c98a6a','a8c0a0')[(i+j*2)%5],[(0,.0),(.09,.01),(.125,.03),(.12,.04),(.08,.02),(0,.015)],(x,.17,z+.155),(0,-1,.2),18)
 for i in range(5):x=-.56+i*.28;tube('N',ironc,[(x,.0,1.28),(x,.0,1.24)],.007,4);lathe('N',('efe6d0','c98a6a','9fb8cc')[i%3],[(0,0),(.035,0),(.045,.07),(.038,.07),(0,.02)],x,.0,1.165,12)
 slab('W',trim,0,.06,2.0,W+.12,.36,.09,.03);jar(-.52,-.06,.905,.085,.26,'a8562e',.5,1);jar(-.28,-.02,.905,.07,.20,'9fb0c4',.5,0);lathe('N','efe6d0',[(0,0),(.09,0),(.13,.07),(.12,.075),(0,.03)],.18,-.08,.905,18);fruitheap(.18,-.08,.96,.17,.17,RED_+['e0b83a'],.04,2);round_loaf(.52,-.05,.905,.12);place('dresser',0,-.01,1.62,.60)
# ---------- Mira, teacher ----------
def schooldesk():
 """writing desk with drawers, open book, ink, a stack to correct, a small moon lamp"""
 boards_top(-.72,.72,-.34,.34,.76,3,.06,REDW)
 for k in (-1,1):
  slab('W','7a4024',k*.50,.0,.38,.38,.58,.70,.02);[(slab('W','9b5a36',k*.50,-.30,.16+i*.22,.31,.03,.18,.015),ball('N',goldd,k*.50,-.33,.16+i*.22,.020,1,8,5)) for i in range(3)]
 slab('W','8f4f2e',0,.28,.62,.62,.04,.20,.015);z=.80;openbook(0,-.08,z,.80);[slab('P',c,-.52,.12,z+.02+i*.036,.25,.19,.034,.006,.1*(i%3-1)) for i,c in enumerate(('efe2c2','35527a','7a2f2a','efe2c2','5a6a3a','efe2c2'))]
 quill(.36,.14,z);lathe('N',goldd,[(0,0),(.075,0),(.08,.015),(.02,.04),(.018,.30),(.03,.31)],.56,.12,z,14);lathe_dir('G','ffe28a',[(0,-.02),(.085,-.01),(.095,.01),(.085,.03),(0,.04)],(.56,.12,z+.40),(0,-1,.1),20);lamps.append((.56,.05,z+.40));paper_flat(.30,-.20,z+.004,.20,.15);place('desk',0,0,1.50,.74)
def globe():
 """a floor globe of the world in a brass ring"""
 lathe('W','7a4024',[(.20,0),(.22,.03),(.06,.08),(.045,.20),(.07,.30),(.04,.42),(.09,.50)],n=16);[tube('W','7a4024',[(.05*cos(a),.05*sin(a),.10),(.24*cos(a),.24*sin(a),.05),(.28*cos(a),.28*sin(a),.0)],[.03,.028,.035],8) for a in (0.5,2.6,4.7)]
 def col(u,v):
  q=sin(u*tau*2+v*5)+.8*sin(u*tau*3-v*9+1)+.6*cos(v*11+u*tau);return 'e8ece8' if v<.08 or v>.93 else ('8fa85a' if q>1.0 else 'b8a868') if q>.62 else ('3f7fa0' if q<0 else '5a9ab4')
 grid('N',col,lambda u,v:(.27*sin(pi*v)*cos(u*tau),.27*sin(pi*v)*sin(u*tau),.86-.27*cos(pi*v)),48,26);tube('N',goldd,[(.315*cos(t)*.94,0,.86+.315*sin(t)) for t in np.linspace(0,tau,41)],.018,6,False);lathe('W','8f4f2e',[(.32,.0),(.38,.0),(.38,.035),(.32,.035),(.32,0)],0,0,.84,34);[turned(.35*cos(a),.35*sin(a),.10,.84,'7a4024',.018) for a in (0.5,2.6,4.7)]
 place('globe',0,0,.76,.76)
def telescope():
 """brass telescope on three legs"""
 for a in (.5,2.6,4.7):tube('W','8f4f2e',[(.04*cos(a),.04*sin(a),1.08),(.36*cos(a),.36*sin(a),0)],.022,8);tube('N',goldd,[(.20*cos(a),.20*sin(a),.55),(0,0,.52)],.008,5)
 lathe('N',goldd,[(.06,0),(.07,.03),(.035,.06),(.035,.14)],0,0,1.05,14);d=(.15,-.80,.58);o=(-.075,.42,.92);lathe_dir('N',lambda u,v:shade('35527a' if .25<v<.55 else 'c99a3c',.95+.1*sin(u*tau)),[(0,0),(.035,0),(.035,.14),(.050,.15),(.050,.46),(.068,.48),(.068,.92),(.082,.93),(.082,1.0),(.066,1.0),(.06,.96),(0,.95)],o,d,18);place('telescope',0,0,.72,.80)
def rockinghorse():
 """a child's rocking horse, paints and a ball"""
 for k in (-1,1):tube('W','c4452f',[(-.48+.96*t,k*.15,.035+.17*(2*t-1)**2) for t in np.linspace(0,1,13)],.025,8);[tube('W','e6cfa4',[(x,k*.08,.44),(x*1.35,k*.15,.07)],[.045,.032],8) for x in (-.20,.20)]
 lathe_dir('N','efdcb8',[(0,0),(.10,.02),(.145,.10),(.13,.28),(.15,.46),(.10,.54),(0,.56)],(-.28,0,.50),(1,0,0),18);tube('N','efdcb8',[(.20,0,.54),(.30,0,.72),(.36,0,.86)],[.12,.090,.075],12);lathe_dir('N','efdcb8',[(0,0),(.08,.02),(.085,.10),(.055,.22),(.05,.25),(0,.27)],(.31,0,.88),(.85,0,-.45),12);[leafblade('efdcb8',(.33,k*.045,.93),k*.6,1.2,.11,.05,.2,.2,3) for k in (-1,1)];[ball('N','2a2420',.41,k*.072,.88,.015,1,6,4) for k in (-1,1)]
 for i in range(9):t=i/8;[tube('P','8a4a2a',[(.18+.13*t,0,.66+.30*t),(.12+.12*t,q*.05,.62+.29*t),(.08+.12*t,q*.09,.54+.27*t)],[.022,.018,.006],6) for q in (-1,1)]
 [tube('P','8a4a2a',[(-.28,q*.03,.56),(-.42,q*.05,.50),(-.44,q*.06,.30)],[.03,.035,.008],7) for q in (-1,0,1)];slab('P','3a6fa8',0,0,.655,.26,.25,.05,.022);slab('N',gold,0,0,.62,.29,.275,.02,.006);lathe('N',lambda u,v:('c4452f','f0e2c0','3a6fa8')[int(u*6)%3],[(.11*sin(pi*i/12),.11-.11*cos(pi*i/12)) for i in range(13)],.10,-.34,0,18);place('toy',0,-.05,1.02,.64)
# ---------- Ken, woodcutter ----------
def sawhorse():
 """log on a sawbuck, half sawn, with the bow saw in the cut; chopping block with an axe"""
 for x in (-.42,.32):[beam3((x,k*.34,0),(x,-k*.26,.82),.08,.08,pick((T1,T2)),0) for k in (-1,1)]
 beam3((-.42,0,.36),(.32,0,.36),.07,.07,T3);logr(-.05,0,.70,.15,1.40,'x',seed=4);P=[(.10,-.40),(.10,.40)]
 tube('W','a06c3a',[(.12,-.42,.84),(.12,-.40,1.24)],.020,7);tube('W','a06c3a',[(.12,.42,.84),(.12,.40,1.24)],.020,7);tube('W','a06c3a',[(.12,-.41,1.10),(.12,0,1.14),(.12,.41,1.10)],.017,7);tube('P','c9a062',[(.12,-.40,1.23),(.12,.40,1.23)],.008,5);slab('N','aab2b8',.12,0,.835,.012,.82,.06,.003)
 g=R.Random(2)
 for i in range(60):a=g.uniform(0,tau);r=g.uniform(0,.42);ball('N',g.choice(('e6c890','d9b070','f0d8a4')),.12+r*cos(a),r*.8*sin(a),.012,g.uniform(.012,.024),.5,5,3)
 stump(.92,-.05,.24,.42);tube('W','b07b45',[(.88,-.10,.55),(1.12,-.32,1.02)],.022,8);slab('N','8f979d',.87,-.09,.50,.05,.10,.22,.012,.5);slab('N','c9d0d4',.86,-.08,.42,.02,.12,.07,.005,.5);place('sawbuck',.16,0,2.0,.86)
def splitwood():
 """split logs between two posts with a basket of kindling"""
 for k in (-1,1):[tube('W',T2,[(k*.70,y,0),(k*.70,y,1.18)],.040,9) for y in (-.14,.18)];slab('W',T2,k*.70,.02,1.16,.09,.46,.07,.02)
 g=R.Random(4);z=.10;r_=0
 while z<1.0:
  x=-.58+(.08 if r_%2 else 0)
  while x<.62:logr(x,.02,z,g.uniform(.068,.082),.46+g.uniform(-.04,.04),'y',seed=int(x*50)+r_);x+=.158
  z+=.138;r_+=1
 wicker(.98,.02,0,.20,.26);[tube('W',g.choice(PALEW),[(.98+g.uniform(-.08,.08),.02+g.uniform(-.08,.08),.12),(.98+g.uniform(-.16,.16),.02+g.uniform(-.14,.14),.50)],.016,6) for _ in range(12)];place('woodpile',.20,.02,1.94,.56)
# ---------- Berg, hunter ----------
def hideframe():
 """a deer hide laced in a frame, a scraper and a bowl of tallow"""
 for k in (-1,1):tube('W','7d5029',[(k*.66,.10,0),(k*.60,.16,1.92)],.042,9);tube('W','7d5029',[(k*.64,.10,.30),(k*.56,.62,0)],.030,8)
 for z in (.26,1.80):tube('W','8a5a30',[(-.74,.13,z),(.74,.14,z)],.038,9)
 r=lambda t:.42+.08*cos(2*t)+.17*max(0,cos(4*t+pi))**2;P=lambda u,v:(1.0*r(u*tau)*v*cos(u*tau),.10-.02*(1-v),1.03+1.28*r(u*tau)*v*sin(u*tau));grid('P',lambda u,v:shade(lerpc('e0b884','a8743f',v**2),.94+.08*sin(u*tau*23+v*8)),P,64,8,two=True)
 for i in range(16):
  u=(i+.5)/16;p=P(u,.97);a=u*tau;s=min(.60/max(.01,abs(cos(a))),.75/max(.01,abs(sin(a))));tube('P','e6dcc0',[p,(s*cos(a),.13,1.03+s*sin(a))],.008,4)
 lathe('W','8a5a30',[(0,0),(.09,0),(.15,.09),(.14,.095),(0,.05)],.46,-.24,0,16);mound_heap(.46,-.24,.06,.11,.03,'efe2c2',6,.01);tube('W','6d3a20',[(-.40,-.26,.03),(-.22,-.20,.03)],.020,7);lathe_dir('N','aab2b8',[(0,0),(.08,0),(.085,.008),(0,.012)],(-.14,-.18,.02),(0,0,1),14);place('hide',0,.12,1.50,.92)
def quiverbarrel():
 """barrel of arrows and spears, a pack and a coil of rope"""
 wbarrel(0,.05,0,.24,.60,lid=False);g=R.Random(6)
 for i in range(16):
  a=i*2.4;q=.17*sqrt((i+.5)/16);x,y=q*cos(a),.05+q*sin(a);h=g.uniform(.98,1.12);b=(x*1.5,y*1.5,h);tube('W','c9a062',[(x,y,.3),b],.009,5);[quad('N',('d9534a','e8e0cc','4f7a4a')[i%3],[(b[0],b[1],h-.15),(b[0]+s*.030,b[1],h-.12),(b[0]+s*.030,b[1],h-.02),(b[0],b[1],h-.04)][::s]) for s in (-1,1)]
 for x in (-.10,.12):tube('W','a06c3a',[(x,.12,.2),(x*2.6,.24,1.72)],.017,7);lathe_dir('N','aab2b8',[(.018,0),(.045,.05),(.03,.14),(0,.24)],(x*2.6,.24,1.70),(x*1.6,.12,1.5),4)
 slab('P','8a5a34',.44,.05,.20,.36,.26,.38,.10);slab('P','6d4526',.44,-.09,.28,.30,.06,.20,.03);slab('N',gold,.44,-.125,.20,.05,.02,.05,.008);rope_coil(-.42,-.05,.0);place('barrel',.05,.05,1.20,.62)
# ---------- Joe, fisherman ----------
def fishrack():
 """drying rack: two rows of fish by the tail, a tub with the day's catch"""
 for k in (-1,1):[tube('W',T1,[(k*.72,y,0),(k*.70,0,1.70)],.036,8) for y in (-.28,.28)]
 n=0
 for z in (1.66,1.06):
  tube('W',T2,[(-.80,0,z),(.80,0,z)],.028,8)
  for i in range(6):
   x=-.56+i*.225;n+=1;tube('P','e6dcc0',[(x,0,z+.02),(x,-.02,z-.08)],.007,4);n0=len(V);fish_(0,0,0,.36,('8fa6ae','c98a6a','9ab0a0')[n%3]);[V.__setitem__(j,(x+V[j][2],-.02+V[j][1],z-.42+V[j][0])) for j in range(n0,len(V))]
 lathe('W',T3,[(0,0),(.25,0),(.29,.28),(.265,.28),(.24,.08),(0,.07)],.10,-.10,0,22);[lathe('N',ironc,[(.268+q*.10,q),(.274+q*.10,q+.03)],.10,-.10,0,22) for q in (.05,.20)];lathe('N','7fb0bc',[(0,.21),(.262,.21)],.10,-.10,0,22);[fish_(.0+i*.05-.12,-.20+i*.07,.235,.30,'8fa6ae',flat=True) for i in range(3)];place('fish',0,-.03,1.64,.66)
def rowboat():
 """the old boat, set on blocks as a seat, with net, floats and a lantern on the bow"""
 L=2.1;W_=lambda t:.40*max(0,sin(pi*(.06+.88*t)))**.62;sh=lambda t:.46+.26*(2*t-1)**4+.05*(2*t-1)**2
 def P(u,v,k,o=0):b=W_(u);z0=.12+.12*(2*u-1)**4;return (-L/2+L*u,k*(b*sin(v*pi/2)**.7-o),z0+(sh(u)-z0)*(1-cos(v*pi/2))**.9)
 for k in (-1,1):grid('W',lambda u,v,k=k:shade('3f7f92' if v>.62 else ('b07b45','a06c3a','bb8850')[int(v*7)%3],.96+.06*sin(u*40)),lambda u,v,k=k:P(u,v,k),28,8,flip=k<0);grid('W',lambda u,v:shade('99663a',.9+.1*(int(v*7)%2)),lambda u,v,k=k:P(u,v,k,.035*min(1,v*3)),28,8,flip=k>0);tube('W','e6d6b0',[P(t,1,k) for t in np.linspace(0,1,25)],.028,8)
 [slab('W','8a5a30',x,0,.36,.20,2*W_((x+L/2)/L)-.08,.045,.012) for x in (-.42,.30)];[slab('W',T1,x,0,.06,.16,.56,.14,.02) for x in (-.55,.55)];tube('W','e6d6b0',[(-L/2+.01,0,.20),(-L/2-.03,0,.78)],.035,8)
 slab('P','c4573a',.30,0,.41,.26,.44,.09,.04);g=R.Random(3)
 for i in range(26):a=g.uniform(0,tau);tube('P','c9b48a',[(-.05+g.uniform(-.2,.2)+.10*cos(a+t),g.uniform(-.12,.12)+.10*sin(a+t),.30+.10*g.random()) for t in range(5)],.008,4,False)
 [ball('W',('d9843a','c9693a','e8dcc0')[i%3],-.10+.08*(i%4),-.10+.06*(i%3),.42,.045,1,9,6) for i in range(6)];lantern(-L/2+.16,0,.98,.7);tube('N',ironc,[(-L/2-.02,0,.76),(-L/2+.02,0,1.06),(-L/2+.16,0,1.10)],.014,6);place('boat',0,0,2.16,.90)
# ---------- Shep, shepherd ----------
def spinwheel(c='99663a'):
 """spinning wheel with wool on the distaff, a stool and a basket of fleece"""
 slab('W',c,-.08,0,.44,.86,.18,.07,.03,0);[tube('W',T2,[(x,y*.5,.42),(x*1.15,y,0)],.026,8) for x,y in ((-.44,-.17),(-.44,.17),(.28,-.02))]
 wheel(.14,0,.80,.40,.05,'y',30,10);[tube('W',T2,[(.14,k*.085,.44),(.14,k*.085,.84)],.024,8) for k in (-1,1)];tube('N',ironc,[(.14,-.12,.80),(.14,.12,.80)],.016,7)
 [tube('W',T1,[(-.42,k*.08,.46),(-.44,k*.08,.80)],.018,7) for k in (-1,1)];lathe_dir('P','f0e6d0',[(0,0),(.05,0),(.05,.02),(.030,.04),(.030,.11),(.05,.13),(.05,.15),(0,.15)],(-.43,-.075,.76),(0,1,0),12);tube('P','e6dcc0',[(-.42,0,.79),(.14,0,1.20)],.005,4);tube('P','e6dcc0',[(-.42,0,.73),(.14,0,.40)],.005,4)
 tube('W',T1,[(-.30,.0,.46),(-.34,.02,1.24)],.016,7);ball('P','f3ead6',-.34,.02,1.24,.10,1.6,12,8);tube('P','f3ead6',[(-.34,.0,1.12),(-.38,-.04,.96),(-.43,-.03,.84)],[.03,.012,.005],6)
 wicker(-.34,-.42,0,.20,.22);[ball('P',shade('f3ead6',rr(.94,1.03)),-.34+.12*cos(a),-.42+.12*sin(a),.25+.03*(a>3),.085,.85,9,6) for a in np.linspace(0,5.3,6)];ball('P','f8f0de',-.34,-.42,.33,.10,.8,9,6);place('wheel',-.02,-.12,1.16,1.0)
def lambpen():
 """a corner with straw for the weak lambs, a hurdle fence and a milk pail"""
 W,D=1.7,1.25;strawmound(0,.05,0,.80,.56,.07,120,3)
 for x0,y0,x1,y1 in ((-W/2,-D/2,W/2,-D/2),(-W/2,-D/2,-W/2,D/2),(W/2,-D/2,W/2,D/2)):
  m=4 if x0!=x1 else 3
  for i in range(m+1):t=i/m;x,y=x0+(x1-x0)*t,y0+(y1-y0)*t;tube('W',T1,[(x,y,0),(x,y,.66)],[.034,.026],8);ball('W',T3,x,y,.67,.03,.8,8,4)
  [tube('W',pick(('a87340','99663a','b07b45')),[(x0+(x1-x0)*t,y0+(y1-y0)*t,z+.014*sin(t*9+z*20)) for t in np.linspace(0,1,9)],.024,7) for z in (.18,.36,.54)]
 sheep_(-.30,.14,.06,.62,1);sheep_(.42,-.10,.06,.52,-1,'e6dac0');lathe('W',T3,[(0,0),(.10,0),(.13,.20),(.115,.20),(.10,.05),(0,.05)],.62,.40,.02,16);lathe('N','f4efe0',[(0,.17),(.112,.17)],.62,.40,.02,16);place('pen',0,0,W+.1,D+.1)
def cheeseshelf():
 """ripening shelf: wheels of cheese, milk cans below"""
 for k in (-1,1):[slab('W',T2,k*.60,y,.86,.08,.08,1.72,.02) for y in (-.17,.17)]
 for j,z in enumerate((.52,.92,1.32,1.68)):
  slab('W',pick(PALEW),0,0,z,1.30,.44,.05,.015)
  if j<3:
   for i in range(4):x=-.44+i*.29;c=('e3b84e','d9963a','f0dca0','c4572f')[(i+j)%4];lathe('N',c,[(0,0),(.115,0),(.13,.03),(.13,.09),(.115,.12),(0,.125)],x,0,z+.025,20);(lathe('N',shade(c,1.1),[(0,0),(.10,0),(.112,.03),(.11,.08),(0,.10)],x,0,z+.15,18) if (i+j)%2 else None)
 for x,s in ((-.34,1),(.02,.86),(.36,1)):lathe('N','9aa3a8',[(0,0),(.12*s,0),(.125*s,.02),(.125*s,.24*s),(.065*s,.31*s),(.075*s,.37*s),(.055*s,.37*s),(0,.36*s)],x,-.02,0,18);[tube('N','7d868b',[(x+k*.12*s,-.02,.20*s),(x+k*.165*s,-.02,.24*s),(x+k*.12*s,-.02,.29*s)],.010,5) for k in (-1,1)]
 mantel('s',0,0,1.71,None);place('shelf',0,0,1.34,.48)
# ---------- Ella, weaver ----------
def loom():
 """standing loom with a half woven cloth, shuttle, bench"""
 W=1.5
 for k in (-1,1):
  for y in (-.42,.42):slab('W',T1,k*W/2,y,.78 if y>0 else .46,.11,.11,1.56 if y>0 else .92,.025)
  slab('W',T2,k*W/2,0,.22,.09,.90,.10,.02);slab('W',T2,k*W/2,0,.86,.09,.92,.09,.02);beam3((k*W/2,.40,1.50),(k*W/2,-.10,1.62),.08,.08,T3);slab('W',T2,k*W/2,.05,1.2,.08,.08,.75,.02)
 [lathe_dir('W','a87340',[(0,0),(.055,0),(.055,W-.02),(0,W-.02)],(-W/2+.01,y,z),(1,0,0),12) for y,z in ((-.42,.80),(.42,1.02))];slab('W',T3,0,.42,1.52,W+.16,.12,.11,.03);slab('W',T3,0,-.10,1.60,W+.10,.10,.09,.025)
 stripes=('c4452f','f0e2c0','3a6a8a','f0e2c0','e0a83a','f0e2c0');P=lambda u,v:(-.60+1.2*u,-.46+.42*v,.862+.03*v);grid('P',lambda u,v:shade(stripes[int(v*12)%6] if abs((u*8+int(v*12)*.5)%1-.5)<.33 else 'f0e2c0',.95+.08*sin(u*60)),P,48,24,two=True)
 grid('P',lambda u,v:shade(stripes[int((1-v)*10)%6],.95+.05*sin(u*60)),lambda u,v:(-.60+1.2*u,-.485-.01*sin(u*9),.86-.44*v),24,14,two=True)
 [tube('P','f0e6d0',[(x,-.06,.89),(x,.42,1.08)],.0045,3,False) for x in np.linspace(-.60,.60,41)]
 for y,z in ((.05,1.02),(.17,1.05)):[slab('W','b07b45',0,y,z+q,1.30,.03,.035,.008) for q in (-.17,.17)];[tube('N','d9c9a0',[(x,y,z-.16),(x,y,z+.16)],.004,3,False) for x in np.linspace(-.60,.60,25)];[tube('P','c9a062',[(k*.5,y,z+.17),(k*.5,-.10,1.60)],.007,4) for k in (-1,1)]
 lathe_dir('W','c08a50',[(0,0),(.022,.06),(.030,.14),(.022,.22),(0,.28)],(.05,-.20,.905),(1,.2,0),8);[skein_(-.95,-.25+i*.24,.0,c,.09) for i,c in enumerate(('c4452f','3a6a8a','e0a83a'))]
 slab('W',T3,0,-.80,.42,.90,.26,.06,.025);[slab('W',T2,k*.36,-.80,.20,.07,.22,.38,.02) for k in (-1,1)];slab('P','4f8a5a',0,-.80,.475,.60,.24,.06,.025);place('loom',-.06,-.18,1.80,1.42)
def dressform():
 """a dress on a stand, a tape and pins"""
 lathe('W',T1,[(.17,0),(.18,.03),(.04,.07),(.03,.80)],n=14);col=lambda u,v:shade('f0e2c0' if v<.06 or abs(v-.10)<.015 else 'b8455a',.86+.18*abs(sin(u*tau*4)));grid('P',col,lambda u,v:(lambda r:(r*cos(u*tau),r*.82*sin(u*tau),.20+.72*v))((.40-.26*v**.7)*(1+.05*sin(u*tau*8)*(1-v))),64,12,two=True)
 lathe('P',lambda u,v:shade('d9a03a' if v<.12 else 'c4556a',.95+.06*sin(u*tau)),[(.14,.90),(.135,.94),(.165,1.12),(.17,1.22),(.13,1.32),(.05,1.36),(.045,1.42),(0,1.44)],n=26,sx=1,sy=.8);ball('W',T3,0,0,1.46,.045,1,9,6);tube('N','e8d060',[(-.12,-.06,1.32),(-.10,-.15,1.15),(-.08,-.14,.92)],.012,5);tube('N','e8d060',[(.12,-.06,1.32),(.10,-.15,1.18)],.012,5)
 for k in (-1,1):lathe_dir('P','c4556a',[(.075,0),(.085,.05),(.06,.13),(0,.14)],(k*.12,0,1.26),(k,0,-.35),12)
 place('dress',0,0,.80,.70)
def yarnshelf():
 """pigeonholes full of yarn, bolts of cloth on top"""
 W,H=1.3,1.32;slab('W',T2,0,.18,H/2,W,.04,H,.01);n,m=5,4;cs=('c4452f','e0a83a','4f8a5a','3a6fa8','8a4a90','d9d0ba','d8748a','5fa0a0','a86c3a')
 for i in range(n+1):slab('W',T1,-W/2+i*W/n,0,H/2,.04,.36,H,.01)
 for j in range(m+1):slab('W',T3,0,0,.05+j*(H-.08)/m,W+.02,.38,.04,.012)
 for i in range(n):
  for j in range(m):
   x=-W/2+(i+.5)*W/n;z=.07+j*(H-.08)/m;c=cs[(i*2+j*3)%9]
   for dx,dz in ((-.055,0),(.055,0),(0,.095)):lathe_dir('P',lambda u,v,c=c:shade(c,.88+.16*sin(v*pi)+.06*sin(u*tau*7)),[(0,0),(.050,.01),(.058,.10),(.050,.27),(0,.28)],(x+dx,-.14,z+.06+dz),(0,1,0),11)
 for i,c in enumerate(('3a6a8a','c4452f','e0a83a')):bolt(-.0,-.09+i*.12,H+.10,.085,1.0,c)
 place('shelf',0,0,W+.08,.44)
# ---------- Saf, healer, at home ----------
def alembics():
 """work table: copper still, glass globes, burner, mortar, open herbal"""
 boards_top(-.80,.80,-.36,.36,.80,3,.06,('7a5230','8a5f38','6d4828'));[turned(a*.68,b*.26,0,.77,'6d4828',.042) for a in (-1,1) for b in (-1,1)];slab('W','6d4828',0,0,.22,1.36,.54,.05,.015);[jar(-.5+i*.25,.0,.245,.09,.24,('a8562e','5f7a3c','9fb0c4','c9a86a','6d4a7a')[i],.5,1) for i in range(5)];z=.835
 lathe('N','b87a4a',[(0,.10),(.10,.11),(.15,.19),(.13,.28),(.06,.34),(.05,.38),(.09,.42),(.08,.49),(0,.52)],-.48,.08,z,20);[tube('N',ironc,[(-.48+.10*cos(a),.08+.10*sin(a),z+.12),(-.48+.14*cos(a),.08+.14*sin(a),z)],.010,5) for a in (.5,2.6,4.7)];lathe('G','ffb040',[(0,.02),(.03,.04),(.018,.08),(0,.11)],-.48,.08,z,8);tube('N','b87a4a',[(-.42,.08,z+.46),(-.28,.08,z+.47),(-.10,.08,z+.36),(-.02,.08,z+.25)],[.03,.024,.018,.016],8)
 for x,y,c,r in ((.02,.08,'4f9a8a',.085),(.26,.14,'8a5aa8',.07),(.44,.02,'d9a03a',.075)):lathe('N',c,[(0,0),(r*.6,.002),(r,r*.7),(r*.92,r*1.35),(r*.3,r*1.9),(r*.3,r*2.6),(r*.42,r*2.65),(0,r*2.6)],x,y,z,16);lathe('N',shade(c,1.4),[(r*.75,r*1.62),(r*.60,r*1.72)],x,y,z,16)
 openbook(-.14,-.18,z,.62);lathe('S','a59c8c',[(0,0),(.07,0),(.075,.02),(.10,.10),(.085,.10),(.05,.04),(0,.035)],.30,-.18,z,16);tube('S','c9c0b0',[(.31,-.18,z+.05),(.39,-.15,z+.19)],[.026,.015],8);mantel('c',.64,-.14,z,None);tufted(.64,.16,z,.09,.08,('6d8a3c','8aa04a'),14,.12,.04);lamps.append((-.48,0,z+.15));place('table',0,0,1.66,.78)
def herbdrawers(c='7a5230',trim='6d4828',n=6,m=5,seed=1,W=1.5):
 """apothecary cabinet: many small drawers with labels, jars on top"""
 H=1.24;slab('W',trim,0,0,.05,W+.04,.46,.10,.02);slab('W',c,0,.01,H/2+.05,W,.42,H-.06,.015);slab('W',trim,0,-.01,H+.05,W+.10,.52,.07,.025);w=W/n;h=(H-.16)/m
 for i in range(n):
  for j in range(m):x=-W/2+(i+.5)*w;z=.12+(j+.5)*h;o=.05 if (i*7+j*3+seed)%11==0 else 0;slab('W',shade(c,1.18+.06*((i+j)%2)),x,-.205-o,z,w-.030,.035+2*o,h-.030,.012);quad('N','efe2c2',[(x-.05,-.226-2*o,z+.015),(x+.05,-.226-2*o,z+.015),(x+.05,-.226-2*o,z+.060),(x-.05,-.226-2*o,z+.060)]);ball('N',goldd,x,-.235-2*o,z-.035,.017,1,7,5)
 goodsrow(-W/2+.06,W/2-.06,-.02,H+.09,seed+4,'jbj');place('cabinet',0,-.01,W+.12,.56)
# ---------- Oren, village head ----------
def granddesk():
 """carved oak desk with the village seal, ledgers, lamp and a treasury box"""
 W=1.75;boards_top(-W/2,W/2,-.42,.42,.80,4,.07,('6d4526','7a4e2c','74482a'))
 for k in (-1,1):slab('W','5f3b20',k*.62,0,.38,.44,.74,.74,.025);[(slab('W','85552d',k*.62,-.385,.17+i*.225,.34,.03,.18,.02),ball('N',goldd,k*.62,-.41,.17+i*.225,.022,1,8,5)) for i in range(3)];lathe('W','85552d',[(.05,0),(.06,.05),(.035,.10),(.05,.60),(.06,.70)],k*.86,-.39,.04,10)
 slab('W','6d4526',0,.33,.42,.84,.05,.60,.02);star8(0,-.44,.80,.07);z=.84;slab('P','35543a',0,-.06,z+.004,.72,.44,.012,.004);openbook(-.02,-.06,z+.012,.75);quill(.42,.12,z);[slab('N',c,-.62,.14,z+.03+i*.06,.30,.22,.056,.010,.08*i) for i,c in enumerate(('7a2f2a','35527a','5a6a3a'))];mantel('c',.70,.14,z,None);lamps.append((.70,.1,z+.28));chest(.58,-.18,z,.30,.20,.18,c='6b4226');[lathe('N',gold,[(0,0),(.03,0),(.03,.010),(0,.012)],-.34+rr(-.05,.05),.18+rr(-.05,.05),z+.010*(i%4),10) for i in range(10)];paper_flat(-.42,-.20,z+.006,.22,.16);place('desk',0,0,1.84,.90)
def villagemodel():
 """the plan of Fernvale built small on a table: houses, the square, the river"""
 W,D=1.5,1.0;boards_top(-W/2,W/2,-D/2,D/2,.70,4,.06,GOLDW);[turned(a*(W/2-.10),b*(D/2-.10),0,.67,T1,.040) for a in (-1,1) for b in (-1,1)];z=.735
 grid('P',lambda u,v:('5a9ab4' if abs(v-.72-.10*sin(u*6))<.045 else 'd9c08a' if abs(v-.42-.06*sin(u*7))<.030 or abs(u-.45-.05*sin(v*8))<.022 or (u-.45)**2*2.2+(v-.42)**2<.012 else shade('86a454',.94+.10*sin(u*31)*sin(v*27))),lambda u,v:(-W/2+.05+(W-.10)*u,-D/2+.05+(D-.10)*v,z+.015+.030*(u-.5)**2+(-.012 if abs(v-.72-.10*sin(u*6))<.045 else 0)),46,32)
 for a in (-1,1):slab('W',T1,a*(W/2-.02),0,z+.01,.05,D,.08,.012);slab('W',T1,0,a*(D/2-.02),z+.01,W,.05,.08,.012)
 g=R.Random(2)
 for i,(x,y,s) in enumerate(((-.55,-.10,1),(-.38,.12,1.1),(-.50,-.32,1),(-.24,-.28,1.2),(.12,-.30,1),(.34,-.24,1.3),(.56,-.30,1),(.30,.08,1.1),(.54,.06,1),(-.14,.13,1),(.10,.12,.9))):
  c=('8a5a3c','4f6b45','3f6a86','8a5a3c')[i%4];a=g.uniform(-.4,.4);n0=len(V);w,d,h=.11*s,.085*s,.065*s;slab('N','f0dcb0',0,0,h/2,w,d,h,.008);[quad('N',shade(c,1+.1*k),[(-w*.62,k*d*.66,h*.92),(w*.62,k*d*.66,h*.92),(w*.62,0,h*2.0),(-w*.62,0,h*2.0)][::k*-1 if k<0 else -1]) for k in (-1,1)];[quad('N','f0dcb0',[(k*w*.5,-d*.5,h),(k*w*.5,d*.5,h),(k*w*.5,0,h*1.95)][::k]) for k in (-1,1)];moved(n0,x,y,z+.02,a)
 for i in range(26):x,y=g.uniform(-.68,.68),g.choice((g.uniform(-.44,-.40),g.uniform(.34,.44),g.uniform(-.2,.0)));lathe('N',g.choice(('4f6b2a','5f7d33','6d8a3c')),[(.006,0),(.006,.02),(.034,.03),(.024,.06),(0,.095)],x,y,z+.02,7)
 lathe('N','a59c8c',[(0,0),(.05,0),(.055,.02),(.04,.02),(.01,.03),(.012,.05),(0,.055)],-.07,-.08,z+.02,14);[tube('N',c,[(x,y,z+.02),(x,y,z+.13)],.004,4) or quad('N',c,[(x,y,z+.13),(x+.05,y,z+.115),(x,y,z+.10)]) for x,y,c in ((.42,-.10,'c4302a'),(-.62,.30,'3a6fa8'))]
 place('model',0,0,W+.08,D+.08)
# ---------- Gus, smith, at home ----------
def grindstone():
 """treadle grindstone with sparks of filings, a rack of blades to finish"""
 for k in (-1,1):[tube('W',T1,[(-.10+q*.34,k*.17,0),(-.10+q*.06,k*.17,.74)],.034,8) for q in (-1,1)]
 lathe_dir('S','9c9484',[(0,-.07),(.34,-.07),(.355,-.05),(.355,.05),(.34,.07),(0,.07)],(-.10,0,.76),(0,1,0),34);tube('N',ironc,[(-.10,-.26,.76),(-.10,.24,.76)],.022,8);tube('N',ironc,[(-.10,-.25,.76),(.02,-.27,.66),(.02,-.33,.66)],.016,6);slab('W',T3,-.10,0,.36,.66,.24,.05,.02);lathe('W',T2,[(0,0),(.10,0),(.12,.16),(.105,.16),(.09,.04),(0,.04)],-.10,0,.38,14)
 for k in (-1,1):slab('W',T2,.62,k*.20,.52,.07,.07,1.04,.02)
 for z in (.34,.86):slab('W',T3,.62,0,z,.09,.52,.07,.02)
 [sword(.55,-.16+i*.11,1.12-.05*i,.92,(.06,0,-1),(0,1,0)) for i in range(4)];place('grind',.12,0,1.40,.64)
def alebar():
 """two kegs on a cradle, tankards on a shelf plank"""
 for k in (-1,1):[slab('W',T1,x,k*.22,.24,.10,.10,.48,.02) for x in (-.62,.62)];slab('W',T2,0,k*.22,.50,1.44,.12,.10,.025)
 for x,h in ((-.34,1),(.34,1)):wbarrel(x,-.40,.84,.29,.76,lying=(0,1),tap=True)
 lathe('W',T3,[(0,0),(.13,0),(.16,.20),(.145,.20),(.12,.05),(0,.05)],-.34,-.42,.0,16);slab('W',T3,0,.0,1.16,1.30,.30,.05,.015);[tankard_(-.50+i*.25,-.02+.05*(i%2),1.19) for i in range(5)];place('kegs',0,-.02,1.50,.92)
# ---------- Dork, captain of the guard ----------
def halberds():
 """rack with halberds and shields of the watch"""
 slab('W',T1,0,.10,.07,1.44,.34,.14,.03)
 for k in (-1,1):slab('W',T1,k*.64,.14,.86,.11,.11,1.60,.025)
 for z in (.62,1.52):slab('W',T2,0,.16,z,1.40,.10,.12,.02)
 for i in range(4):
  x=-.42+i*.28;tube('W','a06c3a',[(x,.04,.12),(x,.06,2.06)],.019,7);lathe('N','aab2b8',[(.022,2.0),(.035,2.08),(.018,2.24),(0,2.40)],x,.06,0,8);q=[(.0,-.13),(.06,-.12),(.17,-.17),(.21,0),(.17,.15),(.06,.08),(0,.08)];P=[(x+u,.06,2.0+w) for u,w in q];quad('N','b9c0c6',P);quad('N','8f979d',P[::-1]);quad('N','aab2b8',[(x,.06,2.05),(x-.12,.06,1.98),(x,.06,1.94)][::-1]);quad('N','aab2b8',[(x,.06,2.05),(x-.12,.06,1.98),(x,.06,1.94)])
  hangcloth(x+.0,.03,1.92,.10,.20,'2f5590',hem=gold,tail='swallow',nx=3,ny=4)
 for x,c in ((-.38,'2f5590'),(.34,'35527a')):lathe_dir('N',c,[(0,-.02),(.24,-.01),(.26,.01),(.22,.05),(.08,.08),(0,.09)],(x,-.12,.40),(0,-1,.25),26);lathe_dir('N','8f969c',[(.255,-.02),(.285,0),(.255,.035)],(x,-.12,.40),(0,-1,.25),28);star8(x,-.23,.43,.14)
 place('rack',0,.02,1.50,.60)
def watchdesk():
 """the captain's table: map of the watch, lantern, keys, helmet"""
 boards_top(-.66,.66,-.36,.36,.76,3,.06,('8a5a30','7d5029','95643a'));[slab('W',DARKT[0],a*.56,b*.27,.37,.09,.09,.74,.02) for a in (-1,1) for b in (-1,1)];slab('W',DARKT[1],0,.24,.62,1.10,.05,.16,.015);z=.795
 grid('P',lambda u,v:shade('d9c08a' if abs(v-.5-.2*sin(u*7))<.05 or abs(u-.4)<.03 else 'ead9b2',.95+.05*sin(u*20)),lambda u,v:(-.40+.62*u,-.28+.40*v,z+.006+.03*max(0,abs(u-.5)-.42)*4),24,14);[ball('N',c,x,y,z+.03,.022,1,8,5) for x,y,c in ((-.2,-.1,'c4302a'),(.02,-.16,'c4302a'),(-.05,.03,'3a6fa8'))]
 lantern(.48,.16,z+.36,.8,None);lathe('N','8f969c',[(.13,0),(.135,.03),(.125,.12),(.08,.19),(0,.215)],-.48,.18,z,20);tube('N',gold,[(-.48,.04,z+.12),(-.48,.07,z+.20),(-.48,.18,z+.235),(-.48,.30,z+.18)],.016,6);slab('N','2a2420',-.48,.045,z+.075,.15,.02,.028,.006);tube('N',goldd,[(.36+.05*cos(t),-.20+.05*sin(t),z+.01) for t in np.linspace(0,tau,17)],.007,5,False);[tube('N','8f979d',[(.40+.02*i,-.22+.02*i,z+.01),(.50,-.26+.05*i,z+.01)],.010,5) for i in range(3)];place('desk',0,0,1.40,.78)
# ---------- Hilda, grower ----------
def churn():
 """butter churn, a yoke with pails, a crock of cream"""
 lathe('W',lambda u,v:shade(('a87340','99663a','b07b45')[int(u*14)%3],1),[(0,0),(.20,0),(.205,.03),(.15,.74),(.13,.74),(0,.72)],0,.06,0,28);[lathe('N',ironc,[(.205-q*.075,q),(.211-q*.075,q+.035)],0,.06,0,28) for q in (.08,.36,.62)];lathe('W',T1,[(.165,0),(.17,.05),(.05,.07),(0,.07)],0,.06,.73,20);tube('W','c9a062',[(0,.06,.75),(0,.06,1.34)],.020,8);tube('W','c9a062',[(-.10,.06,1.32),(.10,.06,1.32)],.018,7)
 for x in (-.44,.44):lathe('W',T3,[(0,0),(.12,0),(.15,.24),(.135,.24),(.11,.05),(0,.05)],x,-.02,0,18);[lathe('N',ironc,[(.127+q*.12,q),(.132+q*.12,q+.025)],x,-.02,0,18) for q in (.04,.17)];lathe('N','f4efe0',[(0,.20),(.134,.20)],x,-.02,0,18);tube('N',ironc,[(x+.14*cos(t),-.02,.23+.20*sin(t)) for t in np.linspace(0,pi,11)],.009,5,False)
 jar(.10,-.32,0,.12,.28,'c9a86a',.55,2);place('churn',0,-.06,1.18,.66)
def harvest():
 """a table of the best of the field: pumpkins, cabbages, carrots, leeks, a prize ribbon"""
 W=1.6
 for j,(y,z) in enumerate(((.20,.86),(-.16,.56))):boards_top(-W/2,W/2,y-.22,y+.22,z,2,.05,GOLDW);[slab('W',T1,a*(W/2-.08),y,z/2-.02,.09,.36,z-.04,.02) for a in (-1,1)]
 def pumpkin(x,y,z,r,c):
  grid('N',lambda u,v:shade(c,.80+.28*abs(sin(u*tau*4.5))),lambda u,v:(lambda q:(x+q*cos(u*tau),y+q*sin(u*tau),z+r*.72-r*.72*cos(pi*v)))(r*sin(pi*v)**.8*(.90+.13*abs(sin(u*tau*4.5)))),54,12);tube('N','6d7a34',[(x,y,z+r*1.36),(x+.02,y,z+r*1.75),(x+.07,y,z+r*1.9)],[.03,.022,.018],6)
 pumpkin(-.50,.20,.885,.22,'d9782a');pumpkin(-.12,.24,.885,.15,'e0963a');cabbage(.20,.20,1.0,.13);cabbage(.46,.22,1.0,.12,'a86a9a');[leek(.62+i*.05,.12,.92,.42,(.05*i,0.1,1)) for i in range(3)]
 z=.585;[carrot(-.62+i*.09,-.20+.04*(i%2),z+.04+.05*(i>4),.26) for i in range(7)];[turnip(.10+(i%4)*.13,-.24+.14*(i//4),z+.07,.065) for i in range(8)];wicker(.64,-.16,z,.13,.11);fruitheap(.64,-.16,z+.10,.20,.20,RED_,.045,2)
 lathe_dir('N','c4302a',[(0,0),(.07,0),(.085,.01),(.05,.02),(0,.022)],(-.50,-.04,1.02),(0,-1,.1),16);star8(-.50,-.07,1.02,.05);[slab('P','c4302a',-.50+k*.03,-.04,.92,.035,.008,.14,.003,0) for k in (-1,1)];wsack(-.58,-.48,0,.17,.34,open_=True,fill='d9ac4c',seed=4);wsack(-.18,-.50,0,.16,.30,open_=True,fill='6f8a3a',seed=5);place('harvest',0,-.10,1.68,.98)
# ---------- Bryn, miller ----------
def quern():
 """hand mill: two stones in a wooden tub, hopper, flour running into the trough"""
 [turned(.44*cos(a),.44*sin(a),0,.50,T1,.045) for a in (.78,2.36,3.93,5.5)];lathe('W',lambda u,v:shade(('99663a','8a5a30','a87340')[int(u*18)%3],1),[(0,.46),(.56,.46),(.58,.50),(.58,.74),(.53,.74),(.53,.56),(0,.56)],n=36);[lathe('N',ironc,[(.585,q),(.592,q+.03)],n=36) for q in (.50,.68)]
 lathe('S','a59c8c',[(0,.56),(.48,.56),(.49,.60),(.49,.68),(.46,.70),(0,.70)],n=34);lathe('S','bdb3a2',[(0,.71),(.45,.71),(.465,.74),(.46,.86),(.42,.89),(.10,.89),(.08,.85),(0,.85)],n=34);[tube('S','8a8274',[(.12*cos(a),.12*sin(a),.893),(.40*cos(a+.35),.40*sin(a+.35),.893)],.008,4) for a in np.linspace(0,tau,11)[:-1]];tube('W','b07b45',[(.34,-.08,.88),(.34,-.08,1.14)],.024,8);ball('W','c9a062',.34,-.08,1.16,.035,1,9,6)
 for a in (-1,1):slab('W',T1,a*.40,.40,1.08,.07,.07,.72,.02)
 slab('W',T1,0,.40,1.44,.90,.08,.08,.02);b=[(k*.22,q*.18+.10,1.52) for k,q in ((-1,-1),(1,-1),(1,1),(-1,1))];t=[(k*.06,q*.05+.06,1.14) for k,q in ((-1,-1),(1,-1),(1,1),(-1,1))]
 for i in range(4):j=(i+1)%4;q=[t[i],t[j],b[j],b[i]];quad('W',('b98048','a87340')[i%2],q);quad('W','8a5a30',q[::-1])
 mound_heap(0,.10,1.46,.17,.08,'d9ac4c',40,.014);slab('W',T3,0,-.66,.40,.34,.24,.05,.015,0);slab('W',T3,0,-.60,.50,.18,.10,.04,.01,0,.3);wsack(0,-.66,0,.20,.38,'d9c9a4',open_=True,fill='f4ecda',seed=3);[ball('N','f4ecda',rr(-.6,.6),rr(-.8,.5),.008,rr(.01,.03),.3,6,3) for _ in range(40)];place('mill',0,-.12,1.20,1.40)
def siftbench():
 """sieves, scoops and weighed bags of flour"""
 boards_top(-.74,.74,-.32,.32,.78,3,.06,PALEW);[turned(a*.62,b*.22,0,.75,T1,.040) for a in (-1,1) for b in (-1,1)];slab('W',T3,0,0,.24,1.24,.46,.05,.015);[wsack(-.42+i*.28,0,.265,.12,.30,('d9c9a4','c9a76a','e0d2b0','b58f58')[i],seed=i+2) for i in range(4)];z=.815
 lathe('W','c08a50',[(.19,0),(.20,0),(.205,.09),(.19,.09),(.19,0)],-.42,.02,z+.03,28);lathe('N','e8dcc0',[(0,.03),(.19,.03)],-.42,.02,z+.03,28);mound_heap(-.42,.02,z+.05,.12,.05,'f8f2e4',0,.01);mound_heap(-.10,-.06,z,.17,.09,'f4ecda',0,.01);balance(.38,.08,z,.8);[wsack(.12+i*.13,.18,z,.055,.13,'e0d2b0',seed=i) for i in range(2)];tube('W','a06c3a',[(.0,-.16,z+.05),(.18,-.24,z+.03)],.016,6);lathe_dir('W','b98a52',[(0,0),(.05,.01),(.06,.10),(.05,.10),(0,.03)],(-.02,-.13,z+.05),(-.6,.3,.1),12);place('bench',0,0,1.54,.70)
# ---------- Kier, swordsman ----------
def swordstand():
 """his swords on a low stand, whetstone and oil, a folded cloak"""
 for k in (-1,1):slab('W',DARKT[0],k*.52,.0,.05,.12,.44,.10,.025);beam3((k*.52,.12,.08),(k*.52,.02,1.10),.10,.09,DARKT[0]);[tube('W',DARKT[1],[(k*.52,-.02+.05*(1.0-z),z),(k*.52,-.13+.05*(1.0-z),z-.01),(k*.52,-.15+.05*(1.0-z),z+.05)],.018,6) for z in (.42,.70,.98)]
 slab('W',DARKT[1],0,.08,.22,1.0,.07,.09,.02)
 for i,z in enumerate((.99,.71,.43)):sword(-.66,-.10+.05*(1.0-z),z+.03,1.30-.12*i,(1,0,0),(0,0,1),('c9d0d4','aab2b8','b9c0c6')[i],(gold,goldd,'8f979d')[i],('7a2f2a','35527a','3a2a1c')[i])
 slab('S','8d8f92',-.24,-.24,.03,.26,.10,.06,.015);jar(.10,-.24,0,.05,.13,'5f7a3c',.5,0);folded(.38,-.22,.0,.30,.22,.12,'7a2f2a',trim=gold);place('swords',0,-.05,1.36,.58)
def dummy():
 """straw man for practice, with many cuts, a wooden sword leaning on it"""
 slab('W',T1,0,0,.05,.80,.12,.10,.025);slab('W',T1,0,0,.05,.12,.80,.10,.025);tube('W',T2,[(0,0,.08),(0,0,1.70)],.045,9);tube('W',T2,[(-.52,0,1.26),(.52,0,1.26)],.036,8)
 lathe('P',lambda u,v:shade(lerpc('d9b45a','c49a44',v),.90+.16*(int(u*40+v*3)%2)),[(0,.62),(.17,.64),(.22,.80),(.20,1.02),(.24,1.24),(.18,1.40),(.07,1.44)],n=40);lathe('P',lambda u,v:shade('d2bb84',.94+.07*sin(u*tau*5)),[(.05,1.42),(.10,1.46),(.145,1.58),(.12,1.72),(.05,1.79),(0,1.80)],n=22)
 for z,r in ((.80,.225),(1.12,.225),(1.44,.085)):tube('P','8a5a34',[(r*cos(t),r*sin(t),z) for t in np.linspace(0,tau,25)],.018,6,False)
 for k in (-1,1):lathe_dir('P',lambda u,v:shade('d9b45a',.90+.16*(int(u*24)%2)),[(0,0),(.085,.02),(.09,.20),(.06,.26),(.10,.33),(0,.32)],(k*.22,0,1.26),(k,0,0),18);tube('P','8a5a34',[(k*.47,.066*cos(t),1.26+.066*sin(t)) for t in np.linspace(0,tau,15)],.014,5,False)
 lathe_dir('N','7a4a28',[(0,0),(.19,0),(.205,.02),(.13,.06),(0,.08)],(0,-.21,1.08),(0,-1,0),24);lathe_dir('N','e8dcc0',[(.11,.03),(.145,.058),(.12,.066)],(0,-.21,1.08),(0,-1,0),22);ball('N','c4302a',0,-.285,1.08,.045,.9,10,6);[tube('N',pick(('d9b45a','c9a04a','e6c873')),[(x,y,.02),(x+rr(-.09,.09),y+rr(-.09,.09),rr(.025,.05))],.007,3) for x,y in ((rr(-.5,.5),rr(-.4,.4)) for _ in range(40))]
 tube('W','c08a50',[(.42,-.30,.02),(.24,-.10,1.0)],[.026,.022],8);tube('W','8a5a30',[(.22,-.20,.84),(.32,-.05,.84)],.022,7);place('dummy',0,0,1.08,.84)
# ---------- the homes ----------
# w, d = half width and depth in cells · hearth.at = (wall, bay) · walls = what fills the bays without a window, by wall and bay
def B(**k):return k
HOMES={
 'tom':B(w=6,d=4,tim=('6d4526','8a5a30','5a3820'),foot='plank',board=GOLDW,pl='ecd9ae',win='wood',shut='3f5f3c',sill='candle',band='x',tile=BROWN,ridge=RIDGE,joist=1,jamb=None,floor=lambda:(boards(PALEW,.22),carpet(1.6,1.8,2.3,1.6,'8c5a34','4f6b45','check')),
  hearth=B(at=('ne',1),form='beam',on='dkjd',over='wheel'),walls=B(ne={3:w_tools('wood')},nw={1:w_shelf(('toys','bj'))},sw={0:w_tools('axes')}),bed=B(head='arch',w=1.15,quilt=('4f6b45','e2cfa4','a8562e','c9a45a')),table=B(form='slab',w=1.05,on=(('cup',-.2,.15),('bread',.15,.1),('candle',0,-.25)))),
 'lin':B(w=5,d=4,tim=('7a5230','99683c','6b4628'),foot='panel',paint='8fa8a0',up='board',board=('d9cdb0','d0c2a2','e0d6bc'),win='stone',shut='3f6a86',curt='7f93b8',trim='f0e6d0',sill='flowers',band='studs',tile=BLU3,ridge='d6c6a8',floor=lambda:(herringfloor(GOLDW,.19),oval(.6,1.6,1.25,1.0,('6a7fa8','e8dcc0','8fa8a0','e8dcc0','a8504a'))),
  hearth=B(at=('ne',1),stone=['cfc4b0','c4b8a2','d9cfbc','b8ac96'],on='fpcp',over='wreath'),walls=B(ne={0:w_family},nw={1:w_shelf(('books','plates'))},sw={0:w_family,2:w_coat('6a7fa8','8a5a6a')}),bed=B(head='iron',w=1.30,quilt=('7f93b8','f0e6d0','c98a9a','a8bcae')),table=B(form='round',w=1.0,cloth='e8dcc0',trim='6a7fa8',on=(('tea',-.1,.1),('vase',.2,.2),('book',.1,-.2)))),
 'ken':B(w=5,d=4,tim=('6b4a30','7d5a3a','4f3521'),foot='log',up='log',win='wood',shut='7a3a24',sill='candle',tile=SLT,ridge='4a555b',flat=1,joist=1,floor=lambda:(boards(('7a5a3c','6d4f34','866545'),.36,'y'),fur(1.0,1.4,1.05,'8a6a4a',.5)),
  hearth=B(at=('nw',1),form='beam',w=2.1,stone=['8d8a82','7d7a72','9a968c','726e66'],on='juc',over='antlers'),walls=B(ne={0:w_tools('axes'),2:w_hide('8a5a34')},sw={0:w_coat('7a3a24','4f5a3a')},se={1:w_shelf(('cups','jb'))}),bed=B(head='log',w=1.10,quilt=('7a3a24','c9a45a','4f5a3a','8a6a4a'),two=False),table=B(form='slab',w=.95,on=(('bread',0,.15),('cup',.2,-.15),('cup',-.22,-.1)))),
 'berg':B(w=5,d=5,tim=('5f4024','7a5230','4b301b'),foot='rubble',up='board',board=('8a6440','7d5838','96704a'),win='wood',shut='4a5a34',sill='jars',band='loz',acc='a8562e',tile=BROWN,ridge='7a4a30',joist=1,floor=lambda:(flags(('8f8676','857c6c','9a9180','7a7162')),fur(1.0,2.0,1.2,'6d4a30',.2),fur(-2.9,.4,.75,'c9a878',1.2)),
  hearth=B(at=('ne',2),stone=['7d766a','8a8274','6f685d','958c7d'],form='beam',on='jucj',over='antlers'),walls=B(ne={0:w_tools('bow')},nw={1:w_hide(),},sw={0:w_antlers,2:w_hide('6d4a30')}),bed=B(head='plain',w=1.2,quilt=('6d4a30','a8743f','8a5a34'),blanket='4a5a34'),table=B(form='square',w=1.05,on=(('whetstone',0,.1),('cup',.3,-.25),('bread',-.2,-.2)))),
 'mira':B(w=6,d=4,tim=('7a4024','94502e','633219'),foot='brick',pl='f0e2c0',win='brick',curt='3f6a86',trim=gold,sill='books',band='arch',acc='3f6a86',tile=BROWN,ridge=RIDGE,floor=lambda:(squares(REDW),carpet(1.5,1.8,2.5,1.8,'35527a','c98a2e','diamond')),
  hearth=B(at=('nw',1),form='brick',stone=BRICK,on='bkpb',over='painting'),walls=B(ne={1:w_board,3:w_shelf(('books','books'))},sw={0:w_shelf(('toys','books'))},se={1:lambda i,x:mapwall(x)}),bed=B(head='box',w=1.35,quilt=('35527a','e8dcc0','c98a2e','94502e')),table=B(form='round',w=1.05,on=(('books',-.15,.12),('candle',.22,.15),('book',.0,-.2)))),
 'joe':B(w=5,d=4,tim=('7d7260','988a74','655b4c'),foot='lap',board=('6f98a0','7ba4aa','648c95'),pl='e8e4d2',win='wood',shut='3f7f92',sill='jars',band='studs',tile=('6d7f84','7a8c90','60727a'),ridge='c9c0a8',flat=1,floor=lambda:(boards(GREYW,.30),oval(.8,1.6,1.25,.95,('3f7f92','e6dcc0','6f98a0','e6dcc0','c9693a'))),
  hearth=B(at=('ne',0),stone=['a8a294','9a9486','b4ae9f','8c8678'],on='jcju',over='fish'),walls=B(ne={2:w_net},nw={1:w_tools('oars')},sw={0:w_net,2:w_shelf(('cups','jb'))}),bed=B(head='plain',w=1.10,quilt=('3f7f92','e6dcc0','6f98a0','c9693a')),table=B(form='square',w=1.0,on=(('fish',0,.12),('cup',-.3,-.2),('candle',.32,-.28)))),
 'shep':B(w=6,d=4,tim=('83562f','a06c3a','6a4425'),foot='cobble',pl='f3e8cc',win='stone',shut='4f6b45',sill='flowers',band='x',tile=BROWN,ridge=RIDGE,floor=lambda:(pavers(('b57a58','a86c4c','c28866','9c6244')),oval(1.0,1.8,1.35,1.0,('f0e6d0','c9b48a','f0e6d0','8a9a6a'))),
  hearth=B(at=('ne',2),pot=1,on='sjcs',over='sheep'),walls=B(ne={0:w_shelf(('yarn','jc'))},nw={1:w_coat('8a6a4a','4f6b45')},sw={0:w_corn}),bed=B(head='arch',w=1.55,quilt=('f0e6d0','8a9a6a','d9c08a','b8c0a0')),table=B(form='round',w=1.1,cloth='8a9a6a',check=1,on=(('cheese',-.1,.12),('cup',.25,.1),('bread',.05,-.25)))),
 'ella':B(w=6,d=4,tim=('8a5630','a86f40','6f4224'),foot='panel',paint='c98a9a',pl='f6ead2',win='stone',curt='b8455a',trim='f0e2c0',sill='flowers',band='loz',acc='b8455a',tile=BROWN,ridge=RIDGE,floor=lambda:(boards(('c9975a','bd8a50','d4a468'),.24),carpet(1.3,1.8,2.6,1.7,'b8455a','35607a','diamond')),
  hearth=B(at=('ne',1),stone=['d4c3a4','c8b594','dccdb0','bba786'],on='fcpf',over='tapestry'),walls=B(ne={3:w_cloths},nw={1:w_shelf(('yarn','yarn'))},sw={0:w_cloths}),bed=B(head='curtain',w=1.40,cloth='c4556a',quilt=('b8455a','f0e2c0','35607a','e0a83a')),table=B(form='round',w=1.0,cloth='35607a',on=(('yarn',-.1,.1),('candle',.25,.1),('tea',.05,-.22)))),
 'saf':B(w=5,d=4,tim=('6d5a44','85705a','574736'),foot='brick',grey=['aeb0a4','a2a498','babcb0'],pl='dfe6d4',win='stone',curt='6f9a7a',trim='e8e0c0',sill='herbs',band='arch',acc='6f9a7a',tile=SLT,ridge='a89468',flat=1,floor=lambda:(squares(('8a7258','7d664e'),.56),oval(.8,1.6,1.2,.95,('6f9a7a','e8e0c0','8466b8','e8e0c0'))),
  hearth=B(at=('nw',1),pot=1,stone=['aeb0a4','a2a498','babcb0','969888'],on='jbcj',over='wreath'),walls=B(ne={0:w_herbs,2:w_shelf(('jb','bj'))},sw={0:w_herbs},se={1:w_shelf(('books','jb'))}),bed=B(head='arch',w=1.15,quilt=('6f9a7a','e8e0c0','8466b8','b8ccb0')),table=B(form='round',w=.95,cloth='e8e0c0',trim='6f9a7a',on=(('herbs',.1,.1),('tea',-.15,-.1)))),
 'oren':B(w=6,d=5,tim=('5a3820','74482a','462a17'),foot='panel',paint='35543a',pl='f0dfb4',win='stone',curt='35543a',trim=gold,sill='candle',band='arch',acc='35543a',coping='stone',tile=BROWN,ridge=RIDGE,joist=1,floor=lambda:(herringfloor(('7a4e2c','6d4526','85582f'),.22),carpet(.6,1.8,3.2,2.2,'35543a','8c3a34','diamond')),
  hearth=B(at=('ne',2),w=2.15,stone=['c9b48f','bda67f','d6c39f','b09970'],on='ckbc',over='shield'),walls=B(ne={0:w_banner('35543a')},nw={1:w_shelf(('books','books'))},sw={0:w_notice,2:w_paint}),bed=B(head='curtain',w=1.55,cloth='35543a',quilt=('8c3a34','e2cfa4','35543a','c98a2e')),table=B(form='long',w=1.7,d=.85,cloth='8c3a34',on=(('candle',0,0),('fruit',.45,0),('cup',-.5,.2),('cup',-.5,-.2),('scroll',-.15,-.15)))),
 'gus':B(w=6,d=4,tim=('4b3a30','5f4a3a','3a2c24'),foot='rubble',up='stone',grey=['8f857a','827869','9b9184','756b5e'],win='brick',shut='6d2f24',sill='bottles',tile=GRN3,ridge='7a4a30',joist=1,floor=lambda:(flags(('7f776a','746c5f','8a8274','6b6458')),carpet(1.6,1.8,2.2,1.5,'6d2f24','4b3a30','stripe')),
  hearth=B(at=('nw',1),form='brick',w=2.1,stone=BRICK,on='ujuk',over='horseshoes'),walls=B(ne={0:w_tools('smith'),2:w_shelf(('cups','cups'))},sw={0:w_tools('smith')},se={1:w_shelf(('cups','jb'))}),bed=B(head='iron',w=1.40,quilt=('6d2f24','a8743f','4b5a68')),table=B(form='long',w=1.6,d=.85,on=(('dice',0,0),('cup',-.5,.2),('cup',.5,-.2),('bread',.45,.18),('cheese',-.5,-.18)))),
 'dork':B(w=5,d=4,tim=('55402c','6d5438','443322'),foot='rubble',grey=['9aa0a4','8d9397','a8aeb1','7f8589'],coping='stone',pl='dcd6c4',win='stone',shut='2f4f7a',sill='candle',band='studs',tile=BROWN,ridge='4a5a6a',floor=lambda:(pavers(('8f8f8c','838380','9b9b97','777774')),carpet(.8,1.6,2.1,1.5,'2f4f7a','c9a24a','stripe')),
  hearth=B(at=('ne',1),stone=['9aa0a4','8d9397','a8aeb1','7f8589'],on='cukc',over='shield'),acc='2f4f7a',walls=B(ne={0:w_notice},nw={1:w_tools('arms')},sw={0:w_banner('2f4f7a'),2:w_coat('2f4f7a','55402c')}),bed=B(head='plain',w=1.00,quilt=('2f4f7a','8d9397','c9c4b0'),blanket='6d2f24'),table=B(form='square',w=1.0,on=(('cards',0,.1),('cup',.3,-.25),('candle',-.32,.3)))),
 'hilda':B(w=6,d=4,tim=('80552f','9c6a3a','684222'),foot='cobble',grey=['b5a88e','a89b80','c2b69c','998c72'],coping='stone',pl='f4e0a8',win='wood',shut='c98a2e',curt='d9843a',trim='f0e6d0',sill='herbs',band='herring',tile=BROWN,ridge=RIDGE,floor=lambda:(pavers(('c08860','b57c54','cc966e','a87048'),.32,.16),oval(1.2,1.8,1.3,1.0,('d9843a','f0e2c0','6d8a3c','f0e2c0','c4452f'))),
  hearth=B(at=('ne',2),form='brick',stone=BRICK,pot=1,on='jfjj',over='pans'),walls=B(ne={0:w_corn},nw={1:w_tools('farm')},sw={0:w_tools('kitchen')}),bed=B(head='box',w=1.30,quilt=('d9843a','f0e2c0','6d8a3c','c4452f')),table=B(form='long',w=1.6,d=.85,cloth='6d8a3c',check=1,on=(('veg',0,.05),('pie',.45,.05),('fruit',-.48,.05)))),
 'bryn':B(w=6,d=4,tim=('8a7050','a48662','6f583c'),foot='cobble',grey=['c4bba6','b7ae98','cfc7b4','a89f88'],up='board',board=('c9a878','bd9b6a','d4b688'),win='stone',curt='e6d8b4',trim='8a9a4a',sill='bread',band='x',tile=GRN3,ridge='c9b48a',floor=lambda:(boards(('d0b080','c4a272','dabd90'),.20,'y'),carpet(1.7,1.9,2.0,1.4,'8a9a4a','c9a45a','check')),
  hearth=B(at=('nw',1),stone=['c4bba6','b7ae98','cfc7b4','a89f88'],form='arch',on='jcjk',over='wheel'),walls=B(ne={1:w_gears,3:w_shelf(('jf','jb'))},sw={0:w_gears},se={1:w_shelf(('plates','cups'))}),bed=B(head='arch',w=1.15,quilt=('8a9a4a','f0e6d0','c9a45a','a8b87a')),table=B(form='square',w=1.05,top=('d0b080','c4a272','dabd90'),on=(('bread',-.1,.12),('cup',.3,.2),('pie',.12,-.25)))),
 'kier':B(w=6,d=4,tim=('4f3a2c','66503c','3e2c20'),foot='plank',board=('6a5440','5f4a38','755e48'),pl='e2d2b4',win='brick',shut='7a2f2a',sill='candle',band='loz',acc='7a2f2a',tile=BROWN,ridge='7a2f2a',flat=1,joist=1,floor=lambda:(boards(('8a6a48','7d5e3e','967654'),.30),carpet(1.0,1.8,2.6,1.6,'7a2f2a','3e2c20','diamond')),
  hearth=B(at=('ne',1),form='beam',stone=['9a8a78','8c7c6a','a89886','7e6f5e'],on='cbuc',over='shield'),walls=B(ne={3:w_banner('7a2f2a')},nw={1:w_tools('arms')},sw={0:w_coat('7a2f2a','3e2c20')}),bed=B(head='plain',w=1.05,quilt=('7a2f2a','c9b48a','4f3a2c')),table=B(form='square',w=1.0,on=(('whetstone',0,.12),('book',-.1,-.2),('candle',.34,.3)))),
}
TRADE={'tom':(workbench,halfchair,lumber),'lin':(rocker,dresser),'mira':(schooldesk,globe,telescope,rockinghorse),'ken':(sawhorse,splitwood),'berg':(hideframe,quiverbarrel),'joe':(fishrack,rowboat),'shep':(spinwheel,lambpen,cheeseshelf),
 'ella':(loom,dressform,yarnshelf),'saf':(alembics,herbdrawers),'oren':(granddesk,villagemodel),'gus':(grindstone,alebar),'dork':(halberds,watchdesk),'hilda':(churn,harvest),'bryn':(quern,siftbench),'kier':(swordstand,dummy)}
CLOSET={'tom':None,'lin':('8fa8a0','7a5230','d9cdb0'),'mira':('94502e','7a4024','35527a'),'joe':('6f98a0','655b4c','e6dcc0'),'shep':('a06c3a','6a4425',None),'ella':('c98a9a','8a5630','f0e2c0'),'saf':None,'oren':('74482a','5a3820',None),'gus':('5f4a3a','3a2c24',None),'dork':('6d5438','443322','2f4f7a'),'hilda':('9c6a3a','684222','6d8a3c'),'bryn':('c4a272','8a7050','8a9a4a'),'kier':('66503c','3e2c20',None)}
STOOLS={'tom':('b98550',None,True),'lin':('99683c','7f93b8',True),'ken':('7d5a3a',None,False),'berg':('7a5230','6d4a30',False),'mira':('94502e','35527a',True),'joe':('988a74','3f7f92',False),'shep':('a06c3a','f0e6d0',False),'ella':('a86f40','b8455a',True),'saf':('85705a','6f9a7a',False),'oren':('74482a','8c3a34',True),'gus':('5f4a3a','6d2f24',False),'dork':('6d5438',None,False),'hilda':('9c6a3a','d9843a',True),'bryn':('a48662','8a9a4a',True),'kier':('66503c','7a2f2a',False)}
def wall(o,side,high):
 Q=HOMES[o];L=LX if side in('ne','sw') else LZ;door=0 if side=='sw' else None
 if not high:return HOME.house_low(L,Q,door)
 n=3 if door is not None else round(L/2.45);hw,hb=Q['hearth']['at'];b=HALL.bays(L,n);deco=Q['walls'].get(side) or (Q['walls'].get('nw') if side=='se' and hw!='nw' else None) or {};skip=set(deco);hx=None
 if side==hw:hx=b[hb];skip.add(hb)
 if door is not None and n%2:skip.add(n//2)
 HOME.house_high(L,n,Q,tuple(skip),door,lambda i,x:deco[i](i,x) if i in deco else None,breast=hx,bw=1.25)
 if hx is not None:breast(Q,hx)
def parts():
 P={}
 for o,Q in HOMES.items():
  a='home-'+o;P[a+'-hall-floor']=Q['floor'];sides=('ne','nw','sw')+(('se',) if Q['hearth']['at'][0]=='nw' else ())
  for s in sides:
   for h in (0,1):
    if s=='se' and not h:continue
    P[f'{a}-hall-{s}-{("low","high")[h]}']=lambda o=o,s=s,h=h:wall(o,s,h)
  for h in (0,1):P[f'{a}-hall-corner-{("low","high")[h]}']=lambda Q=Q,h=h:HOME.house_corner(h,Q)
  P[a+'-hearth']=lambda Q=Q:hearth(Q);P[a+'-bed']=lambda Q=Q:bed(Q);P[a+'-table']=lambda Q=Q:table(Q);P[a+'-stool']=lambda o=o:stool_(*STOOLS[o])
  if CLOSET.get(o):P[a+'-wardrobe']=lambda o=o:wardrobe(*CLOSET[o])
  for f in TRADE[o]:P[a+'-'+f.__name__]=f
 return P
PARTS=parts()
if __name__=='__main__':
 if PART=='--list':print('\n'.join(PARTS));sys.exit()
 Q=HOMES[PART.split('-')[1]];Q['jamb']=Q.get('jamb') or Q.get('grey',GREY)
 for m in (KIT,HALL,sys.modules[__name__]):m.LX,m.LZ=2*Q['w']*C_,(2*Q['d']+1)*C_
 HALL.H=3.5 if Q.get('band') else 3.3
 axis();PARTS[PART]();emit('inside-'+PART,'inside · '+PART)
