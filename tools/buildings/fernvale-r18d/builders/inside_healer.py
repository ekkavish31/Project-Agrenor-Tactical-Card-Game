"""The inside of Fernvale's infirmary at R20: one long ward, 16 × 19 cells of 0.787 m, in the manner of the house outside (pale ashlar, tall
pointed blue and gold lights, sea-green and blue slates, gilt finials). Saf's dispensary stands along the NE wall, three beds along the NW wall.
  python3 inside_healer.py <part>      (work folder as for inside_market.py · tools/buildings/fernvale-r18d/inside-build.py calls it)
Wall frame as in inside_guild.py: NE x = u · NW x = −(v − .5) (cells). The walls are ward_* in inside_walls_homes.py. The door is on the SW."""
import sys;PART=sys.argv[1]
from inside_homekit import *
WARD=HOME;HALL.LX,HALL.LZ=LX,LZ=16*C_,19*C_;HALL.H=3.88
WHT,SEA,LAP=WARD.WHT,WARD.SEA,WARD.LAP;WOOD=('b98a55','ad7e4b','c4965f','a57645');WD='7a5230';LINEN='f1ebdc';HERB=('5f8a3c','6f9a48','4f7a3a','86a454');LAV=('8466b8','9a7cc8','7458a8')
def leg(x,y,h,c=WD,r=.034):lathe('W',c,[(r,0),(r*1.35,h*.06),(r*.85,h*.16),(r*1.2,h*.45),(r*.9,h*.64),(r*1.35,h*.78),(r*1.2,h)],x,y,0,12)
def sprig(x,y,z,s,c=gold,n=3,m='N'):
 """the infirmary's mark in the plane y (front −y): a stem with paired leaves"""
 tube(m,c,[(x,y,z-.5*s),(x+.02*s,y,z),(x,y,z+.42*s)],.022*s,6)
 for j in range(n):
  for k in (-1,1):
   a=z-.26*s+j*.22*s;w=(.34-.05*j)*s;P=[(x,y-.004,a),(x+k*w*.55,y-.016,a+.02*s),(x+k*w,y-.004,a+.22*s),(x+k*w*.35,y-.016,a+.19*s)];quad(m,shade(c,1.08 if k>0 else .90),P if k>0 else P[::-1])
 ball(m,c,x,y-.006,z+.46*s,.05*s,1,8,5)
def flask(x,y,z,c,s=1,round_=True):
 if round_:lathe('N',lambda u,v:shade(c,.90+.22*v),[(0,0),(.05*s,.004*s),(.070*s,.06*s),(.052*s,.115*s),(.018*s,.145*s),(.018*s,.20*s),(.026*s,.205*s),(0,.21*s)],x,y,z,14)
 else:lathe('N',lambda u,v:shade(c,.90+.22*v),[(0,0),(.042*s,0),(.045*s,.15*s),(.030*s,.18*s),(.016*s,.20*s),(.016*s,.25*s),(0,.25*s)],x,y,z,12);slab('P','ead9b2',x,y-.045*s,z+.09*s,.05*s,.01,.06*s,.003)
 h=(.20 if round_ else .25)*s;lathe('W','c99a62',[(.018*s,h),(.022*s,h+.035*s),(0,h+.04*s)],x,y,z,8)
def bandage(x,y,z,r=.05,h=.09):
 lathe('P',lambda u,v:shade(LINEN,.93+.08*(int(v*9)%2)),[(0,0),(r,0),(r,h),(r*.7,h+.003),(r*.68,h-.012),(r*.35,h-.012),(r*.33,h+.003),(0,h+.003)],x,y,z,18)
def bunch(x,y,z,c,L=.30,n=16,flower=None):
 """herbs tied with string, hanging heads down from z"""
 tube('P','c9a86a',[(x,y,z),(x,y,z-.10)],.008,5);lathe('P','c9a86a',[(.026,-.14),(.030,-.12),(.026,-.09)],x,y,z,8)
 for j in range(n):
  q=j*2.4;d=.095*sqrt((j+.5)/n);b=(x+d*cos(q),y+d*sin(q),z-.12-L*rr(.72,1));tube('N',shade(c,.85),[(x,y,z-.10),(x+d*.55*cos(q),y+d*.55*sin(q),z-.12-L*.45),b],.005,3)
  for t in (.45,.75):leafblade(shade(c,rr(.9,1.12)),(x+d*t*cos(q),y+d*t*sin(q),z-.12-L*t),q,-.7,.10,.045,.5,.2,3)
  if flower:ball('N',shade(flower,rr(.9,1.12)),*b,.022,1.8,6,4)
def floor():
 """pale worn flags with sea-green corner stones, a band of blue tiles round the ward, a round mosaic of healing leaves, a green runner to the counter"""
 g=R.Random(21);quad('N','8f8672',[(-LX/2,-LZ/2,.004),(LX/2,-LZ/2,.004),(LX/2,LZ/2,.004),(-LX/2,LZ/2,.004)]);n,m=round(LX/.78),round(LZ/.78);a,b=LX/n,LZ/m
 for i in range(n):
  for j in range(m):
   e=i in (0,n-1) or j in (0,m-1);slab('S',shade((g.choice(('7fa6a0','8bb0a8','749c98')) if e else g.choice(('d6cdb8','cbc1ab','ded6c3','d0c6b1'))),g.uniform(.95,1.04)),-LX/2+(i+.5)*a,-LZ/2+(j+.5)*b,.012,a-.014,b-.014,.030,.010)
 for i in range(1,n):
  for j in range(1,m):slab('N',shade(g.choice(SEA),.92),-LX/2+i*a,-LZ/2+j*b,.016,.17,.17,.032,.010,pi/4)
 cx,cy=0,Y(1.6);z=.042   # mosaic
 for c,r0,r1 in ((LAP,1.62,1.46),(goldd,1.46,1.42),('e9e2d0',1.42,.62),(goldd,.62,.58),(SEA[0],.58,0)):grid('N',lambda u,v,c=c:shade(c,.93+.10*(int(u*56)%2)*(1 if r1 else 0)+.03*sin(u*90)),lambda u,v,r0=r0,r1=r1:(cx+(r0+(r1-r0)*v)*cos(u*tau),cy+(r0+(r1-r0)*v)*sin(u*tau),z),56,2)
 lathe('S','8f8672',[(1.66,.0),(1.62,.042)],cx,cy,0,56)
 for i in range(12):
  t=i*tau/12
  for s in (-1,1):leafblade((SEA[2],HERB[0])[i%2],(cx+.68*cos(t),cy+.68*sin(t),z+.006),t+s*.30,.02,.58,.17,.02,.01,5)
  ball('N',gold,cx+1.32*cos(t),cy+1.32*sin(t),z,.040,.25,8,4);ball('N','eef2f0',cx+1.54*cos(t+.26),cy+1.54*sin(t+.26),z,.035,.25,8,4)
 for i in range(8):t=i*tau/8;leafblade('f2ead2',(cx,cy,z+.006),t,.02,.50,.16,.02,.01,4)
 ball('N',gold,cx,cy,z,.09,.3,12,5)
 def runner(x,y0,y1,W=1.30):
  L=y1-y0
  def col(u,v):
   e=min(u*W,(1-u)*W);d=min(v*L,(1-v)*L);p=((v*L)%.62)/.62-.5;q=(u-.5)*W;c='3f7a68'
   if e<.06 or d<.06:c='2f5f55'
   elif e<.10 or d<.10:c=gold
   elif abs(q)<.018 or abs(abs(q)-(.20-.30*abs(p)))<.030 and abs(p)<.40:c='cfe0c0'
   return shade(c,.95+.05*sin(u*W*50)*sin(v*L*46))
  grid('N',col,lambda u,v:(x+(u-.5)*W,y0+L*v,.052),46,max(8,round(L/.045)))
  for yy,s in ((y0,-1),(y1,1)):[tube('P','e2d6b4',[(x-W/2+.03+i*.05,yy,.046),(x-W/2+.03+i*.05,yy+s*.09,.034)],.008,4,False) for i in range(int(W/.05))]
 runner(0,-LZ/2+.95,cy-1.78);runner(0,cy+1.78,Y(-3.5))
 for i in range(4):slab('S',WHT[i%4],(i-1.5)*.62,-LZ/2+.36,.030,.605,.66,.050,.018)
def remedies(x):
 """two long shelves of jars and flasks over the dispensary, herbs drying on the rail below"""
 for z in (2.12,2.62):
  slab('W',WOOD[1],x,-.19,z,2.7,.36,.055,.018);slab('W',SEA[2],x,-.365,z,2.7,.03,.075,.012)
  for k in (-1,0,1):beam3((x+k*1.15,-.02,z-.28),(x+k*1.15,-.30,z-.03),.06,.07,WD,-.03)
 g=R.Random(int(x*9)+40);a=x-1.24
 while a<x+1.2:
  q=g.randrange(3);z=2.15
  if q==0:r=g.uniform(.09,.115);jar(a+r-.04,-.20,z,r,g.uniform(.24,.31),g.choice(('dfe8e4','7db5a8','e8dcc0','5f9a92','c9a86a')),.55,0,'N',.6,LAP);a+=2*r+.04
  elif q==1:flask(a+.05,-.20,z,g.choice(('c4302a','3a74b8','4f9a52','d9962c','7a4aa0')),1.15);a+=.19
  else:flask(a+.04,-.20,z,g.choice(('b8322b','4f8a4a','3a6fa8')),1.1,False);a+=.15
 a=x-1.22
 while a<x+1.15:
  q=g.randrange(3);z=2.65
  if q==0:jar(a+.08,-.20,z,.105,.28,g.choice(('a8562e','9fb0c4','7db5a8','e8dcc0')),.5,1);a+=.26
  elif q==1:
   for i in range(4):slab('P',g.choice((LAP,'7a2e2a','35604c','8a6a24')),a+.02+i*.062,-.19,z+.13,.052,.20,.25+.02*(i%2),.010);slab('N',gold,a+.02+i*.062,-.293,z+.17,.040,.008,.014,.002)
   a+=.31
  else:wicker(a+.10,-.20,z,.11,.14);[bandage(a+.10+.05*cos(t),-.20+.05*sin(t),z+.10,.042,.07) for t in (0,2.1,4.2)];a+=.29
 tube('W',WD,[(x-1.3,-.24,2.00),(x+1.3,-.24,2.00)],.016,7)
 for i in range(7):bunch(x-1.14+i*.38,-.24,2.00,HERB[i%4],.24,13,(LAV[i%3],'e0b040',None,'e8dcf0')[i%4])
def ne(i,x):remedies(x)
def chart(x):
 """two charts on rollers: the herbs of the valley, the body's rivers of life"""
 for q,(dx,W,H) in enumerate(((-.62,1.02,1.34),(.62,.92,1.34))):
  a,z=x+dx,2.12;slab('P','ecdfbf',a,-.055,z,W,.022,H,.006)
  for s in (-1,1):lathe_dir('W',WD,[(0,0),(.034,0),(.034,W+.12),(0,W+.12)],(a-W/2-.06,-.07,z+s*H/2),(1,0,0),9);[ball('N',gold,a+k*(W/2+.07),-.07,z+s*H/2,.040,1,8,5) for k in (-1,1)]
  tube('P','c9a86a',[(a-W/2+.1,-.07,z+H/2),(a,-.06,z+H/2+.20),(a+W/2-.1,-.07,z+H/2)],.009,4);ball('N',goldd,a,-.05,z+H/2+.20,.03,1,7,4);y=-.074
  if q==0:
   for i in range(6):
    p,r=a+((i%3)-1)*.31,z+.33-(i//3)*.62;c=HERB[i%4];tube('N',c,[(p,y,r-.22),(p+.01,y,r+.10)],.009,4)
    for j in range(3):
     for k in (-1,1):P=[(p,y-.004,r-.14+j*.09),(p+k*.07,y-.004,r-.12+j*.09),(p+k*.10,y-.004,r-.05+j*.09),(p+k*.03,y-.004,r-.07+j*.09)];quad('N',shade(c,1+.1*k),P if k>0 else P[::-1])
    ball('N',('8466b8','e0b040','d9534a','e8f0f4','e08a2c','6f97d0')[i],p+.01,y-.004,r+.13,.036,.9,8,5);[slab('N','8a7656',p,y-.002,r-.26-.035*k,.16-.05*k,.006,.010,.002) for k in (0,1)]
  else:
   lathe_dir('N','b98d6a',[(0,0),(.095,0),(.10,.006),(0,.010)],(a,y,z+.44),(0,-1,0),20)
   for w,p in ((.085,[(a,y-.004,z+.34),(a,y-.004,z+.10),(a,y-.004,z-.10)]),(.045,[(a+.07,y-.004,z+.27),(a+.21,y-.004,z+.06),(a+.29,y-.004,z-.14)]),(.045,[(a-.07,y-.004,z+.27),(a-.21,y-.004,z+.06),(a-.29,y-.004,z-.14)]),(.055,[(a+.05,y-.004,z-.08),(a+.11,y-.004,z-.32),(a+.12,y-.004,z-.56)]),(.055,[(a-.05,y-.004,z-.08),(a-.11,y-.004,z-.32),(a-.12,y-.004,z-.56)])):
    for u,v in zip(p,p[1:]):
     d=np.array(v)-np.array(u);o=np.array([d[2],0,-d[0]])/np.hypot(d[0],d[2])*w;P=[tuple(np.array(u)-o),tuple(np.array(v)-o*.85),tuple(np.array(v)+o*.85),tuple(np.array(u)+o)];quad('N','c49a76',P);quad('N','c49a76',P[::-1])
   for c,p in (('3a6fa8',[(0,.44),(0,.2),(0,-.05),(.09,-.3),(.12,-.52)]),('3a6fa8',[(0,-.05),(-.09,-.3),(-.12,-.52)]),('5f9a92',[(-.27,-.1),(-.18,.08),(0,.24),(.18,.08),(.27,-.1)])):tube('N',c,[(a+u,y-.014,z+v) for u,v in p],.010,5)
   for u,v in ((0,.44),(0,.24),(0,-.05)):ball('N',gold,a+u,y-.016,z+v,.028,.8,8,5)
def drape(x):
 """long sea-green cloth with the gold sprig"""
 lathe_dir('W',WD,[(0,0),(.03,0),(.03,1.16),(0,1.16)],(x-.58,-.16,3.12),(1,0,0),8);[ball('N',gold,x+k*.62,-.16,3.12,.05) for k in (-1,1)]
 hangcloth(x,-.18,3.10,1.0,1.72,'3f7a72',hem=gold,tail='swallow',nx=14,ny=10,thick=.02,emb=lambda a,y,z:sprig(a,y-.02,z+.10,1.05))
def counter_():
 """Saf's dispensary counter: tiled front under an oak top; scales, mortar, ledger, bell, bandages and the draughts of the day"""
 W,D,H=4.50,.86,.96;n=5;slab('S',WHT[1],0,0,.06,W+.06,D+.04,.12,.03);slab('S',WHT[0],0,0,.50,W-.06,D-.10,.80,.02)
 for i in range(n):
  x=-W/2+.12+(i+.5)*(W-.24)/n;w=(W-.24)/n
  for s in (-1,1):
   for a in range(4):
    for b in range(3):slab('N',shade(SEA[(a*3+b*2+i)%4],rr(.95,1.05)),x+(a-1.5)*(w-.18)/4,s*(D/2-.035),.27+b*.205,(w-.18)/4-.010,.05,.195,.016)
  slab('S',WHT[2],x,-D/2+.00,.475,.40,.06,.50,.04);sprig(x,-D/2-.036,.46,.42)
 for i in range(n+1):
  for s in (-1,1):slab('W',WOOD[1],-W/2+.12+i*(W-.24)/n,s*(D/2-.01),.50,.11,.09,.82,.025)
 boards_top(-W/2-.10,W/2+.10,-D/2-.10,D/2+.08,H-.01,3,.085,['b98a55','a97b47','c4965f']);z=H+.034;slab('N',gold,0,-D/2-.105,H-.012,W+.10,.012,.020,.004)
 grid('N',lambda u,v:shade(gold if abs(abs(v-.5)-.40)<.03 or abs(abs(u-.5)-.47)<.008 else '3f7a72',.95+.05*sin(u*140)*sin(v*40)),lambda u,v:(-.35+(u-.5)*1.5,(v-.5)*.60,z+.008),60,20);z+=.006
 balance(-1.55,.06,z,1.05);openbook(-.42,-.04,z+.006,.80);quill(.02,.16,z);lathe('N',gold,[(.085,0),(.09,.012),(.075,.05),(.03,.085),(.012,.10),(.016,.12),(0,.125)],.28,-.12,z,14)
 lathe('S','cfc6b4',[(0,0),(.10,0),(.09,.03),(.145,.16),(.150,.18),(.125,.18),(.08,.07),(0,.06)],.72,.02,z,22);tube('S','e6e0d0',[(.72,.02,z+.08),(.80,-.02,z+.22),(.86,-.05,z+.31)],[.040,.022,.028],9);mound_heap(.72,.02,z+.07,.085,.03,'6f9a48',10,.014)
 slab('W','8a5a30',1.32,.03,z+.05,.66,.40,.10,.02);slab('W','5a3622',1.32,.03,z+.085,.60,.34,.05,.01)
 for i in range(4):
  for j in range(2):flask(1.09+i*.155,-.05+j*.17,z+.085,('c4302a','4f9a52','3a74b8','d9962c')[i])
 for x,y,q in ((1.86,-.10,0),(1.98,-.02,0),(1.88,.05,0),(1.91,-.03,.092)):bandage(x,y,z+q,.056,.09)
 slab('W','9c6938',2.02,.24,z+.05,.34,.18,.10,.02);[leafblade(HERB[i%4],(2.02+rr(-.13,.13),.24+rr(-.05,.05),z+.09),i*2.4,.8,.13,.05,.7,.2,3) for i in range(16)]
 lamps.append((0,.1,z+.5));place('counter',0,0,W+.20,D+.20)
def drawers():
 """apothecary cabinet: thirty labelled drawers below, glazed doors with jars above"""
 W,D=1.80,.50;n,m=6,4;slab('W',WD,0,0,.05,W+.04,D+.04,.10,.02);slab('W',WOOD[1],0,.01,.56,W,D-.04,.96,.015);slab('W',WD,0,-.01,1.07,W+.10,D+.08,.07,.025)
 for i in range(n):
  for j in range(m):x=-W/2+.05+(i+.5)*(W-.10)/n;z=.13+(j+.5)*.225;o=.06 if (i*7+j*3)%11==4 else 0;slab('W',shade(WOOD[(i+j)%4],1.08),x,-D/2+.01-o,z,(W-.10)/n-.026,.04+2*o,.195,.014);slab('P','f0e4c6',x,-D/2-.014-2*o,z+.035,.11,.008,.045,.002);ball('N',goldd,x,-D/2-.026-2*o,z-.045,.018,1,8,5)
 slab('W',WD,0,D/2-.05,1.58,W-.04,.04,.96,.01);[slab('W',WOOD[0],k*(W/2-.04),.05,1.58,.08,.34,.96,.02) for k in (-1,1)];slab('W',WOOD[0],0,.05,1.58,.07,.32,.96,.02);slab('W',SEA[2],0,.03,2.09,W+.14,.46,.10,.035);slab('W',WD,0,.03,2.16,W+.04,.40,.05,.02);g=R.Random(6)
 for j,z in enumerate((1.115,1.41,1.71)):
  if j:slab('W',WOOD[2],0,.05,z-.018,W-.12,.30,.035,.010)
  for i in range(10):
   x=-W/2+.15+i*(W-.30)/9
   if abs(x)<.06:continue
   if (i+j)%3:jar(x,.04,z,.068,.21,('dfe8e4','7db5a8','a8562e','e8dcc0','5f7a3c')[(i*3+j)%5],.6,0,'N',.65,LAP)
   else:flask(x,.04,z,('c4302a','3a74b8','4f9a52','d9962c')[(i+j)%4],.95,False)
 for k in (-1,1):tube('N',goldd,[(k*W/4-W/4+.10,-.13,1.12),(k*W/4+W/4-.10,-.13,1.12),(k*W/4+W/4-.10,-.13,2.02),(k*W/4-W/4+.10,-.13,2.02),(k*W/4-W/4+.10,-.13,1.12)],.012,6,False);ball('N',gold,k*.10,-.145,1.56,.024,1,8,5)
 wicker(-.5,.03,2.185,.15,.16);[bandage(-.5+.06*cos(t),.03+.06*sin(t),2.30,.05,.08) for t in (0,2.1,4.2)];jar(.10,.03,2.185,.12,.30,'5f9a92',.5,1);lathe('N','b87a4a',[(0,0),(.12,0),(.16,.07),(.13,.18),(.08,.22),(.10,.25),(0,.2)],.56,.03,2.185,18)
 place('cabinet',0,0,W+.12,D+.08)
def linen():
 """open press of folded sheets, blankets and pillows"""
 W,D,H=1.50,.52,2.05
 for k in (-1,1):slab('W',WOOD[1],k*(W/2-.04),0,H/2,.09,D,H,.022);slab('W',SEA[2],k*(W/2-.04),-D/2-.008,H/2,.06,.03,H-.20,.012)
 slab('W',WD,0,D/2-.02,H/2,W-.08,.04,H-.06,.008);slab('W',WD,0,0,.06,W+.04,D+.04,.12,.03);slab('W',SEA[2],0,-.01,H+.02,W+.14,D+.10,.10,.035);g=R.Random(9)
 for j,z in enumerate((.12,.60,1.06,1.52)):
  if j:slab('W',WOOD[2],0,0,z-.022,W-.10,D-.04,.045,.012)
  for i in range(3):x=(i-1)*.44;(pillow(x,-.03,z+.09,.38,.26,LINEN),pillow(x,-.03,z+.24,.37,.25,shade(LINEN,.96))) if j==0 and i<2 else folded(x,-.03,z,.38,.36,g.uniform(.20,.34),((LINEN,'5f9a92','dfe8e4'),('8fbab0',LINEN,'c9d6e4'),(LINEN,'3f6a86','7db5a8'),('dfe8e4',LINEN,'5f9a92'))[j][i],trim=gold if (i+j)%3==0 else None)
 wicker(-.36,0,H+.07,.19,.20);jar(.10,0,H+.07,.11,.28,'dfe8e4',.6,0,'N',.6,LAP);wicker(.46,0,H+.07,.15,.15);place('cabinet',0,0,W+.10,D+.06)
def bed_(kind):
 """ward bed: pale wooden frame, tall panelled head with the gold sprig, white linen, a soft blanket"""
 W,L=1.14,2.04;cs=(('5f9a92','7db5a8'),('4a7894','8fb4c8'),('6f9a6a','a8c49a'))[kind]
 for y,h in ((L/2-.05,1.24),(-L/2+.05,.78)):
  for k in (-1,1):slab('W',WOOD[0],k*(W/2-.01),y,h/2,.11,.11,h,.028);lathe('N',gold,[(.045,0),(.060,.03),(.045,.075),(0,.09)],k*(W/2-.01),y,h-.005,12)
  slab('W',WOOD[2],0,y,(.30+h-.10)/2,W-.10,.055,h-.40,.02);slab('W',WD,0,y,h-.09,W-.02,.10,.09,.030)
 slab('N',shade(SEA[1],1.02),0,L/2-.085,.90,W-.34,.03,.34,.05);sprig(0,L/2-.108,.885,.30);slab('N',shade(SEA[1],1.02),0,-L/2+.015,.50,W-.34,.03,.24,.04);sprig(0,-L/2-.006,.49,.22)
 for k in (-1,1):slab('W',WOOD[1],k*(W/2-.02),0,.36,.07,L-.10,.20,.02)
 slab('P','e6ddc8',0,0,.50,W-.10,L-.18,.22,.085);z=.625;y0,y1=-L/2+.13,L/2-.12;t=.60 if kind==1 else .70
 def top(x,y):return z+.030*(1-(2*x/W)**4)+.010*sin(x*9+y*5)+.008*sin(y*13-x*4)+(.045*np.exp(-((x-.05)**2/.05+(y+.25)**2/.45)) if kind!=1 else 0)
 def sheet_(c,ya,yb,dz,drop,over=.055):
  def P(u,v):
   s=(u-.5)*2;q=min(1,abs(s)/.80);x=np.sign(s)*(W/2+over-.05)*min(1,q)*1.0 if abs(s)<=.80 else np.sign(s)*(W/2+over-.05+.05*((abs(s)-.8)/.2)**.5);y=ya+(yb-ya)*v
   return (x,y,top(min(W/2,max(-W/2,x)),y)+dz-(0 if abs(s)<=.80 else drop*((abs(s)-.8)/.2)*(1+.10*sin(y*15+s))))
  grid('P',c,P,24,18,two=True)
 sheet_(lambda u,v:shade(LINEN,.96+.05*sin(v*20+u*7)),y0,y1,0,.16);b=y0+(y1-y0)*t
 def cloth(u,v):
  c=cs[0];a=abs(v-.86);d=abs(v-.14)
  if a<.022 or d<.022:c='efe6d0'
  elif a<.055 or d<.055:c=cs[1]
  elif .1<abs(u-.5)<.112:c=cs[1]
  return shade(c,.95+.06*sin(u*38)*sin(v*44))
 sheet_(cloth,y0-.01,b,.026,.27,.072);sheet_(lambda u,v:shade('f6f1e4',.97+.04*sin(u*30)),b-.03,b+.17,.040,.24,.078);lathe_dir('P','f6f1e4',[(0,0),(.030,0),(.034,.03),(.034,W+.04),(0,W+.06)],(-W/2-.03,b-.03,top(0,b)+.024),(1,0,0),10)
 pillow(0,L/2-.36,z+.085,.40,.23,'f6f1e4')
 if kind==1:folded(.02,-L/2+.36,z+.05,.62,.34,.11,'8fb4c8',trim=gold)
 slab('W','8a5a30',.30,-L/2-.005,.62,.22,.014,.28,.006);slab('P','f3ead2',.30,-L/2-.016,.61,.18,.006,.22,.002);[slab('N','7d6a4c',.29,-L/2-.022,.67-i*.040,.12-.03*(i%2),.004,.008,.001) for i in range(4)]
 place('bed',0,0,W+.10,L+.06)
def screen():
 """three-leaf folding screen: linen in a wooden frame, herbs embroidered"""
 for k,(x,y,a) in enumerate(((-.60,.03,.30),(0,.03,-.30),(.60,.03,.30))):
  n0=len(V);w=.61
  for s in (-1,1):slab('W',WOOD[1],s*(w/2-.02),0,.86,.045,.05,1.72,.014);ball('N',gold,s*(w/2-.02),0,1.74,.030,1,8,5)
  for z in (.16,1.02,1.66):slab('W',WOOD[1],0,0,z,w-.05,.042,.055,.012)
  for z0,z1 in ((.19,.99),(1.05,1.63)):grid('P',lambda u,v:shade('efe9da',.94+.07*sin(u*22)),lambda u,v:((u-.5)*(w-.08),.006+.010*sin(u*22),z0+(z1-z0)*v),16,2,two=True)
  for yy in (-.016,):
   tube('N',HERB[k%3],[(0,yy,.30),(.02,yy,.55),(-.01,yy,.84)],.008,4)
   for j in range(4):
    for s in (-1,1):P=[(0,yy-.002,.38+j*.10),(s*.07,yy-.004,.40+j*.10),(s*.12,yy-.002,.48+j*.10),(s*.04,yy-.004,.46+j*.10)];quad('N',shade(HERB[(j+k)%4],1+.1*s),P if s>0 else P[::-1])
   for j in range(5):ball('N',(LAV[1],'e0b040','d97a7a')[k],.05*cos(j*tau/5),yy,.88+.05*sin(j*tau/5),.024,.9,7,4)
   ball('N','f2dc8a',0,yy-.004,.88,.022,.9,7,4);sprig(0,yy,1.32,.34,SEA[2])
  ca,sa=cos(a),sin(a)
  for i in range(n0,len(V)):p,q,r=V[i];V[i]=(x+p*ca-q*sa,y+p*sa+q*ca,r)
 place('screen',0,0,1.84,.36)
def bedside():
 """small round table: water jug, cup, candle, a posy"""
 lathe('W',WOOD[1],[(0,.58),(.27,.58),(.285,.60),(.285,.625),(.27,.64),(0,.64)],n=26);lathe('W',WD,[(.04,.10),(.055,.20),(.03,.30),(.05,.48),(.07,.58)],n=12);[tube('W',WD,[(0,0,.16),(.14*cos(a),.14*sin(a),.12),(.24*cos(a),.24*sin(a),.02)],[.03,.028,.03],8) for a in (.4,2.5,4.6)];z=.64
 lathe('N',lambda u,v:shade('e8eef0' if not .35<v<.5 else LAP,.95+.1*v),[(0,0),(.055,0),(.085,.06),(.075,.13),(.045,.18),(.055,.22),(.045,.22),(0,.12)],-.10,.06,z,18);tube('N','e8eef0',[(-.15,.10,z+.19),(-.21,.14,z+.15),(-.17,.12,z+.07)],.011,6)
 lathe('N','c9d6d8',[(0,0),(.03,0),(.036,.07),(.030,.07),(0,.02)],.03,-.10,z,12);candle(.13,.13,z,.14,.022);lathe('N',goldd,[(0,0),(.06,0),(.065,.015),(0,.012)],.13,.13,z,14)
 lathe('N','5f9a92',[(0,0),(.03,0),(.045,.05),(.028,.09),(.034,.10),(0,.08)],.12,-.07,z,12)
 for i in range(6):a=i*2.4;p=(.12+.05*cos(a),-.07+.05*sin(a),z+.20+.02*(i%3));tube('N','5f7a34',[(.12,-.07,z+.08),p],.005,4);daisy(*p,.034,('f3ecd8','e8b8c4','cfd8f0')[i%3])
 place('table',0,0,.62,.62)
def wash():
 """wash stand: marble top, basin and jug, towels on the rail, a round mirror"""
 W,D=1.10,.52
 for a in (-1,1):
  for b in (-1,1):leg(a*(W/2-.07),b*(D/2-.07),.80)
 slab('W',WOOD[1],0,0,.26,W-.10,D-.08,.05,.015);slab('W',WOOD[0],0,0,.72,W-.06,D-.06,.14,.02);slab('S',WHT[2],0,0,.83,W+.06,D+.06,.07,.025);z=.865;[slab('N',SEA[i%4],-W/2+.09+i*(W-.18)/5,D/2-.02,z+.09,(W-.18)/5-.010,.035,.18,.012) for i in range(6)]
 lathe('N',lambda u,v:shade('eef2f0' if v<.8 else LAP,.95+.06*v),[(0,0),(.11,0),(.13,.02),(.225,.11),(.235,.12),(.215,.12),(.12,.045),(0,.035)],-.16,-.03,z,28);lathe('N','8fc4d0',[(.17,.085),(0,.087)],-.16,-.03,z,24)
 lathe('N',lambda u,v:shade('eef2f0' if not .30<v<.42 else LAP,.95+.08*v),[(0,0),(.07,0),(.115,.09),(.10,.19),(.055,.26),(.075,.33),(.06,.33),(0,.2)],.30,.02,z,20);tube('N','eef2f0',[(.36,.03,z+.29),(.46,.04,z+.24),(.40,.03,z+.10)],.015,7)
 slab('N','e9dfb8',.12,-.17,z+.02,.09,.06,.035,.014);jar(-.32,0,.29,.13,.28,'7db5a8',.6,0);[folded(.18,0,.285+i*.075,.40,.32,.07,c) for i,c in enumerate((LINEN,'8fbab0',LINEN))]
 tube('N',goldd,[(-W/2-.05,-.16,.68),(-W/2-.10,-.16,.68),(-W/2-.10,.16,.68),(-W/2-.05,.16,.68)],.012,6);P=lambda u,v:(-W/2-.105-.018*abs(sin(u*9)),(u-.5)*.26,.70-.42*v);grid('P',lambda u,v:shade('5f9a92' if .78<v<.86 else LINEN,.95+.05*sin(u*20)),P,10,10,two=True)
 for k in (-1,1):tube('W',WD,[(k*.24,D/2-.03,z),(k*.24,D/2-.03,z+.42)],.018,7)
 lathe_dir('W',WOOD[2],[(.20,0),(.25,.0),(.255,.03),(.20,.045)],(0,D/2-.02,z+.50),(0,-1,-.08),28);lathe_dir('N','cfe0e6',[(0,.018),(.205,.018)],(0,D/2-.02,z+.50),(0,-1,-.08),28)
 place('stand',-.03,0,W+.22,D+.08)
def rack():
 """drying rack: three rails of herb bunches, trays of petals below"""
 for k in (-1,1):
  tube('W',WOOD[1],[(k*.78,-.26,0),(k*.70,0,1.86)],.034,8);tube('W',WOOD[1],[(k*.78,.26,0),(k*.70,0,1.86)],.034,8);tube('W',WD,[(k*.765,-.21,.36),(k*.765,.21,.36)],.022,7)
 for z,y in ((1.80,0),(1.34,-.10),(1.34,.10)):tube('W',WD,[(-.80,y,z),(.80,y,z)],.024,8)
 for i in range(6):bunch(-.60+i*.24,0,1.78,HERB[i%4],.26,14,(LAV[0],None,'e0b040','e8dcf0',None,'d97a7a')[i])
 for i in range(5):bunch(-.50+i*.25,-.10 if i%2 else .10,1.32,HERB[(i+2)%4],.30,14,('e0b040',LAV[1],None,LAV[2],'e8b0a0')[i])
 for x,c in ((-.36,('8466b8','9a7cc8')),(.36,('e0b040','d98a3a'))):slats(x,0,.36,.62,.40,.08,1);[ball('N',shade(c[i%2],rr(.9,1.1)),x+rr(-.26,.26),rr(-.16,.16),.42,.026,.6,6,3) for i in range(46)]
 place('rack',0,0,1.72,.62)
def brew():
 """potion bench: copper still over a flame, a rack of tubes, glass globes, an open herbal"""
 W,D=1.90,.72;boards_top(-W/2,W/2,-D/2,D/2,.84,3,.075,WOOD);[leg(a*(W/2-.10),b*(D/2-.10),.80,WD,.045) for a in (-1,1) for b in (-1,1)];slab('W',WOOD[1],0,0,.24,W-.18,D-.16,.05,.015);z=.88
 for i in range(6):jar(-.68+i*.27,.02,.265,.10,.27,('7db5a8','a8562e','dfe8e4','5f7a3c','c9a86a','4a7894')[i],.5,i%2)
 lathe('N','c07a45',[(0,.14),(.12,.15),(.18,.24),(.16,.35),(.07,.42),(.055,.48),(.10,.53),(.09,.61),(0,.65)],-.58,.06,z,24);[tube('N',ironc,[(-.58+.12*cos(a),.06+.12*sin(a),z+.16),(-.58+.17*cos(a),.06+.17*sin(a),z)],.012,5) for a in (.5,2.6,4.7)];lathe('G','ffb040',[(0,.02),(.036,.05),(.02,.10),(0,.14)],-.58,.06,z,8)
 tube('N','c07a45',[(-.50,.06,z+.57),(-.34,.06,z+.59),(-.16,.06,z+.48),(-.08,.06,z+.34)],[.036,.030,.022,.018],9);lathe('N',lambda u,v:shade('7dc4b0',.9+.2*v),[(0,0),(.07,.003),(.115,.09),(.105,.16),(.04,.24),(.035,.33),(.045,.34),(0,.33)],-.08,.06,z,18)
 slab('W',WD,.34,.16,z+.03,.52,.12,.05,.012);[slab('W',WD,.34+k*.24,.16,z+.14,.03,.10,.24,.008) for k in (-1,1)];slab('W',WD,.34,.16,z+.21,.50,.10,.025,.006)
 for i in range(5):lathe('N',('c4302a','3a74b8','4f9a52','d9962c','8a5aa8')[i],[(0,.05),(.022,.06),(.024,.24),(.028,.30),(0,.30)],.16+i*.09,.16,z,10)
 openbook(.24,-.15,z,.72);lathe('S','cfc6b4',[(0,0),(.075,0),(.07,.02),(.11,.12),(.095,.12),(.05,.05),(0,.04)],.74,-.12,z,18);tube('S','e6e0d0',[(.74,-.12,z+.06),(.82,-.09,z+.22)],[.028,.016],8)
 flask(.70,.18,z,'d9962c',1.3);flask(.84,.14,z,'8a5aa8',1.2);candle(-.86,-.18,z,.16,.024);tufted(-.24,-.20,z,.10,.07,('6d8a3c','8aa04a'),16,.12,.045);lamps.append((-.58,-.2,z+.25));place('table',0,0,W+.06,D+.06)
def desk():
 """the healer's desk with the ward book, and the high chair where wounds are looked at"""
 W,D=1.50,.70;boards_top(-W/2,W/2,-D/2,D/2,.79,3,.07,WOOD)
 for k in (-1,1):slab('W',WOOD[1],k*.52,0,.40,.38,.60,.70,.02);[(slab('W',WOOD[2],k*.52,-.31,.18+i*.215,.30,.03,.18,.018),ball('N',goldd,k*.52,-.335,.18+i*.215,.021,1,8,5)) for i in range(3)]
 z=.825;slab('P','3f7a72',0,-.05,z+.004,.66,.42,.010,.004);openbook(0,-.05,z+.010,.85);quill(.44,.14,z);[slab('P',c,-.56,.10,z+.03+i*.058,.30,.22,.054,.010,.07*(i%3-1)) for i,c in enumerate((LAP,'7a2e2a','35604c'))];bandage(.36,-.18,z);bandage(.46,-.20,z,.045,.08);flask(.60,-.10,z,'c4302a',1.05)
 lathe('N',goldd,[(0,0),(.075,0),(.08,.015),(.02,.04),(.018,.24),(.03,.25)],-.20,.22,z,14);lathe('G','ffdf8a',[(0,.25),(.045,.27),(.055,.33),(.03,.40),(0,.41)],-.20,.22,z,12);lamps.append((-.2,.1,z+.35));place('desk',0,0,W+.06,D+.06)
def chair():
 """high chair with a foot rest, sea-green leather and gold studs"""
 for a in (-1,1):leg(a*.26,-.22,.46,WD,.034);slab('W',WOOD[1],a*.28,.26,.70,.08,.09,1.40,.022);tube('W',WOOD[0],[(a*.29,.24,.74),(a*.31,-.06,.76),(a*.29,-.28,.70)],.034,8);leg(a*.29,-.24,.72,WOOD[1],.026);ball('N',gold,a*.28,.26,1.42,.042,1,9,6)
 slab('W',WOOD[1],0,0,.47,.62,.60,.07,.025);slab('N','4f8a80',0,-.02,.54,.54,.52,.11,.048);slab('W',WOOD[1],0,.28,1.02,.52,.05,.74,.03);slab('N','4f8a80',0,.24,1.00,.44,.07,.62,.035);slab('N','4f8a80',0,.20,1.24,.36,.08,.15,.038)
 [ball('N',gold,k*.20,.20,.76+i*.10,.013,1,6,3) for k in (-1,1) for i in range(6)];slab('W',WOOD[1],0,-.56,.17,.46,.28,.05,.018);[tube('W',WD,[(a*.18,-.56+b*.09,.16),(a*.20,-.56+b*.11,0)],.018,7) for a in (-1,1) for b in (-1,1)];slab('N','4f8a80',0,-.56,.215,.42,.24,.06,.028);place('chair',0,-.17,.72,1.06)
def basket():
 """baskets of rolled bandages and clean cloths"""
 wicker(-.20,.04,0,.25,.32,handles=2);g=R.Random(4)
 for i in range(13):a=i*2.4;q=.18*sqrt((i+.5)/13);bandage(-.20+q*cos(a),.04+q*sin(a),.28+.05*(1-q/.18),.052,.09)
 wicker(.28,-.06,0,.20,.22);[folded(.28+dx,-.06+dy,.12+h,.22,.18,.10,c,r) for dx,dy,h,c,r in ((-.03,.03,0,LINEN,.2),(.03,-.02,.09,'7db5a8',-.3),(0,.01,.18,LINEN,.5))];place('basket',.02,0,1.0,.60)
def bench():
 """waiting bench: carved back with sprigs, two cushions"""
 W=1.90
 for k in (-1,1):leg(k*(W/2-.10),-.20,.42);slab('W',WD,k*(W/2-.05),.22,.55,.09,.09,1.10,.022);ball('N',gold,k*(W/2-.05),.22,1.13,.042,1,9,6);slab('W',WOOD[1],k*(W/2-.04),0,.66,.08,.50,.06,.022);leg(k*(W/2-.05),-.21,.64,WOOD[1],.024)
 boards_top(-W/2,W/2,-.27,.25,.44,3,.06,WOOD);slab('W',WD,0,.23,1.02,W-.10,.07,.11,.028);slab('W',WD,0,.23,.60,W-.10,.05,.07,.02)
 for i in range(5):x=(i-2)*.33;slab('W',WOOD[2],x,.23,.80,.25,.035,.32,.02);sprig(x,.205,.79,.24,SEA[2])
 for x,c in ((-.42,'5f9a92'),(.44,'4a7894')):slab('P',c,x,-.02,.505,.62,.42,.085,.040);tube('N',gold,[(x-.29,-.225,.505),(x+.29,-.225,.505)],.008,5);slab('P',shade(c,1.15),x+.02,.15,.68,.34,.12,.30,.055)
 place('bench',0,0,W+.06,.62)
def teatable():
 """round table for the ones who wait: herb tea, honey, biscuits, a linen cloth"""
 lathe('W',WD,[(.26,0),(.28,.04),(.08,.12),(.055,.30),(.09,.44),(.06,.60),(.16,.68)],n=16);n=48
 lathe('W',WOOD[1],[(0,.68),(.56,.68),(.58,.70),(.58,.73),(.56,.745),(0,.745)],n=36);z=.752
 grid('P',lambda u,v:shade('5f9a92' if .80<v<.88 else LINEN,.95+.06*sin(u*tau*12)*v),lambda u,v:((.60*min(1,v*1.35)+.025*max(0,v-.74)*sin(u*tau*12)*4)*cos(u*tau),(.60*min(1,v*1.35)+.025*max(0,v-.74)*sin(u*tau*12)*4)*sin(u*tau),z+.004-.24*max(0,v-.74)/.26),60,16,two=True);z+=.006
 lathe('N',lambda u,v:shade('4f8a80' if not .4<v<.55 else 'efe6d0',.92+.14*v),[(0,0),(.075,0),(.12,.05),(.115,.11),(.06,.155),(.05,.165),(.02,.18),(.026,.20),(0,.215)],-.10,.10,z,22);tube('N','4f8a80',[(.0,.07,z+.06),(.08,.05,z+.09),(.12,.04,z+.15)],[.026,.018,.012],7);tube('N','4f8a80',[(-.20,.13,z+.12),(-.28,.15,z+.11),(-.26,.15,z+.04),(-.20,.13,z+.04)],.011,6)
 for x,y in ((.24,-.12),(-.22,-.22),(.10,.32)):lathe('N','eef2f0',[(0,0),(.055,0),(.075,.012),(0,.010)],x,y,z,16);lathe('N','eef2f0',[(0,.01),(.026,.01),(.045,.06),(.040,.06),(0,.045)],x,y,z,14);lathe('N','a86a34',[(.038,.050),(0,.051)],x,y,z,12)
 plate(.06,-.30,z,.11);[lathe('N','d9a860',[(0,0),(.034,.002),(.036,.014),(0,.018)],.06+.05*cos(a),-.30+.05*sin(a),z+.026+.012*(i%2),10) for i,a in enumerate(np.linspace(0,5,6))];jar(.32,.16,z,.055,.12,'d9962c',.7,0);place('table',0,0,1.24,1.24)
def stool():
 lathe('W',WOOD[1],[(0,.42),(.17,.42),(.185,.435),(.185,.455),(.17,.47),(0,.47)],n=22);[tube('W',WD,[(.10*cos(a),.10*sin(a),.43),(.17*cos(a),.17*sin(a),0)],.021,7) for a in (.6,2.7,4.8)];lathe('P',lambda u,v:shade('5f9a92',.92+.12*v),[(.165,.47),(.185,.495),(.165,.53),(0,.545)],n=22);ball('N',gold,0,0,.545,.018,.6,7,4);place('stool',0,0,.40,.40)
def trough():
 """stone trough of growing remedies under the window: sage, lavender, marigold, aloe"""
 W,D,H=1.80,.52,.56;slab('S',WHT[1],0,0,H/2,W,D,H,.05);slab('S',WHT[2],0,0,H-.03,W+.08,D+.08,.09,.035);slab('N','3a2a1c',0,0,H+.005,W-.10,D-.10,.03,.01)
 for i in range(8):slab('N',SEA[i%4],-W/2+.14+i*(W-.28)/7,-D/2-.006,H/2,(W-.28)/7-.018,.03,.26,.016)
 g=R.Random(12);z=H+.01
 for i in range(3):tufted(-.70+i*.20,.04*(i%2),z,.13,.16,('8aa58a','9ab49a','7a987c'),22,.15,.055,seed=i+2)
 for i in range(15):x=-.10+g.uniform(-.17,.17);y=g.uniform(-.15,.15);spike(x,y,z,g.uniform(.30,.44),LAV[i%3])
 tufted(-.10,0,z,.18,.12,('7a987c','6d8a5a'),18,.15,.03)
 for i in range(10):x=.32+g.uniform(-.17,.17);y=g.uniform(-.15,.15);h=g.uniform(.16,.28);tube('N','5f7a34',[(x,y,z),(x,y,z+h)],.007,4);daisy(x,y,z+h,.052,('e8932c','f0b23a')[i%2],'8a4a20',9)
 tufted(.32,0,z,.18,.12,HERB,20,.14,.05,seed=9)
 for i in range(13):a=i*2.4;leafblade(('5f9a72','6fa982','4f8a64')[i%3],(.68+.04*cos(a),.04*sin(a),z),a,1.35-.045*i,.36-.008*i,.07,.25,.5,5,.45)
 place('planter',0,0,W+.10,D+.10)
PARTS={'healer-hall-floor':floor,'healer-hall-ne-low':lambda:WARD.ward_low(LX),'healer-hall-nw-low':lambda:WARD.ward_low(LZ),'healer-hall-sw-low':lambda:WARD.ward_low(LX,0),'healer-hall-se-low':lambda:WARD.ward_low(LZ),
 'healer-hall-ne-high':lambda:WARD.ward_high(LX,4,(1,2),deco=ne),'healer-hall-nw-high':lambda:WARD.ward_high(LZ,5,(4,),deco=lambda i,x:drape(x)),
 'healer-hall-sw-high':lambda:WARD.ward_high(LX,5,(2,),0),'healer-hall-se-high':lambda:WARD.ward_high(LZ,5,(1,3),deco=lambda i,x:(chart if i==3 else drape)(x)),
 'healer-hall-corner-low':lambda:WARD.ward_corner(False),'healer-hall-corner-high':lambda:WARD.ward_corner(True),
 'healer-counter':counter_,'healer-drawers':drawers,'healer-linen':linen,'healer-bed-a':lambda:bed_(0),'healer-bed-b':lambda:bed_(1),'healer-bed-c':lambda:bed_(2),'healer-screen':screen,'healer-bedside':bedside,'healer-wash':wash,
 'healer-rack':rack,'healer-brew':brew,'healer-desk':desk,'healer-chair':chair,'healer-bandages':basket,'healer-bench':bench,'healer-teatable':teatable,'healer-stool':stool,'healer-trough':trough}
if __name__=='__main__':axis();PARTS[PART]();emit('inside-'+PART,'inside · '+PART)
