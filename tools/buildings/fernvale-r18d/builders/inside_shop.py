"""The inside of Fernvale's item shop at R20: one well filled room, 18 × 17 cells of 0.787 m, in the manner of the house outside (pale stone foot,
dark brown timber, blue paint, blue and cream striped cloth, round red tiles). Vera's drawer counter runs along the NE wall with the goods behind it.
  python3 inside_shop.py <part>      (work folder as for inside_market.py · tools/buildings/fernvale-r18d/inside-build.py calls it)
Wall frame as in inside_guild.py. The door is on the SW."""
import sys;PART=sys.argv[1]
from inside_inn import *
HALL.LX,HALL.LZ=LX,LZ=18*C_,17*C_;HALL.H=3.88
BLU=WALLS.BLU;BLUD=WALLS.BLUD;CREAM=WALLS.CREAM;SHT=WALLS.SHT;PALE=WALLS.PALE;HON=('b98048','ad7540','c08a50','a56e3a');GRN_='35543a'
X=lambda u:u*C_
Y=lambda v:-(v-.5)*C_
def floor():
 """broad honey boards in long runs, slate tiles behind the counter, a stone at the door, the green knotwork carpet"""
 g=R.Random(12);quad('N','5c3d22',[(-LX/2,-LZ/2,.004),(LX/2,-LZ/2,.004),(LX/2,LZ/2,.004),(-LX/2,LZ/2,.004)])
 w=.315;n=round(LX/w);w=LX/n;yb=Y(-5.2)
 for i in range(n):
  y=-LZ/2-g.uniform(0,2.2)
  while y<yb:
   L=g.uniform(2.2,3.6);a,b=max(y,-LZ/2),min(y+L,yb)
   if b-a>.05:
    x=-LX/2+(i+.5)*w;slab('W',shade(g.choice(HON),g.uniform(.90,1.05)),x,(a+b)/2,.012,w-.010,b-a-.008,.026,.006)
    for yy in (a+.07,b-.07):[ball('N','4a3020',x+k*.09,yy,.025,.010,.4,6,3) for k in (-1,1)] if b-a>.4 else None
   y+=L
 m=round(LX/.46);k=round((LZ/2-yb)/.46);d=(LZ/2-yb)/k
 for i in range(m):
  for j in range(k):slab('S',shade(('8a9099','c9c0ae')[(i+j)%2],g.uniform(.94,1.05)),-LX/2+(i+.5)*LX/m,yb+(j+.5)*d,.014,LX/m-.010,d-.010,.030,.008)
 slab('W',SHT[0],0,yb,.022,LX,.09,.036,.010)
 for i in range(4):slab('S',PALE[i%4],(i-1.5)*.66,-LZ/2+.34,.030,.645,.66,.050,.018)
 cx,cy,W,D=0,Y(1.7),4.0,2.6;GR,GD='3f5f3c','d2a94e'   # the carpet: border, knot of four loops
 grid('N',lambda u,v:shade(GD if .085<min(u*W,(1-u)*W,v*D,(1-v)*D)<.12 or .34<min(u*W,(1-u)*W,v*D,(1-v)*D)<.375 else '2c4630' if min(u*W,(1-u)*W,v*D,(1-v)*D)<.36 else GR,.95+.05*sin(u*W*40)*sin(v*D*38)),lambda u,v:(cx+(u-.5)*W,cy+(v-.5)*D,.046),110,72)
 def line(P,r=.024):tube('N',GD,[(cx+a,cy+b,.050) for a,b in P],r,5,False)
 for k in (-1,1):
  t=np.linspace(0,tau,41);line([(k*.42+.62*cos(q),.44*sin(q)) for q in t]);line([(.62*cos(q)*1.45,k*.20+.34*sin(q)) for q in t]);line([(k*1.05+.24*cos(q),.24*sin(q)) for q in t],.018)
 Q=((0,.72),(1.35,0),(0,-.72),(-1.35,0),(0,.72));[line([Q[i],Q[i+1]],.020) for i in range(4)]
 for i in range(20):   # leaves in the border
  a=i/20;x=cx-W/2+.45+(W-.9)*((i%10)+.5)/10;y=cy+(D/2-.23)*(1 if i<10 else -1);leafblade(GD,(x,y,.050),0 if i%2 else pi,.02,.20,.09,.02,.01,3)
 for k in (-1,1):
  for i in range(int(D/.055)):y=cy-D/2+.03+i*.055;tube('P','e2cfa4',[(cx+k*W/2,y,.042),(cx+k*(W/2+.12),y+rr(-.01,.01),.032)],.009,4,False)
def goodsrow(x0,x1,y,z,seed,kinds='jbfkc'):
 """a shelf filled from x0 to x1"""
 g=R.Random(seed);x=x0
 while x<x1-.10:
  q=g.choice(kinds)
  if q=='j':r=g.uniform(.085,.115);jar(x+r,y,z,r,g.uniform(.22,.30),g.choice(('a8562e','5f7a3c','9fb0c4','c9a86a','7a4028','4a6f8a')),.5,g.randrange(2));x+=2*r+.04
  elif q=='b':c=g.choice(('3f6b3a','7a3a24','3a5a7a','8a6a24','5a2f4a'));bottle(x+.05,y,z,g.uniform(.24,.32),c);bottle(x+.17,y-.03,z,g.uniform(.22,.28),g.choice(('b8322b','3a6fa8','4f8a4a')));x+=.27
  elif q=='f':
   if x+.30>x1:break
   folded(x+.15,y,z,.27,.28,g.uniform(.15,.24),g.choice(('a83a34','2f4a7a','4f6a3c','d9a838','8c6aa0','d8c8a0')));x+=.33
  elif q=='k':
   if x+.26>x1:break
   wsack(x+.12,y,z,.10,.26,g.choice(('b58f58','c9a76a','a07c48')),seed=g.randrange(9));x+=.27
  else:
   if x+.30>x1:break
   slab('W',g.choice(('8a5a30','9c6938','6b4226')),x+.14,y,z+.10,.27,.24,.20,.02);slab('N',goldd,x+.14,y-.122,z+.12,.05,.02,.06,.008);[slab('N',ironc,x+.14+k*.09,y,z+.10,.025,.25,.208,.004) for k in (-1,1)];x+=.32
def wallshelf(x):
 """long two-tier shelf high on the wall, bunches of herbs hanging under it"""
 for z in (2.28,2.76):
  slab('W',SHT[1],x,-.18,z,3.0,.36,.055,.018);slab('W',BLU[1],x,-.355,z,3.0,.03,.075,.012)
  for k in (-1,0,1):beam3((x+k*1.3,-.02,z-.28),(x+k*1.3,-.29,z-.03),.06,.07,BLU[0],-.03)
 goodsrow(x-1.45,x+1.45,-.19,2.31,int(x*7)+3,'jbjbk');goodsrow(x-1.45,x+1.35,-.19,2.79,int(x*5)+11,'jfcjk')
 for i in range(6):
  a=x-1.15+i*.46;c=(('8466b8','9a7cc8'),('e0b040','d3a035'),('7a8f42','5f7a34'))[i%3];tube('P','c9a86a',[(a,-.30,2.25),(a,-.30,2.14)],.012,5)
  for j in range(16):q=j*2.4;d=.075*sqrt((j+.5)/16);tube('N','5f7a34',[(a,-.30,2.15),(a+d*cos(q),-.30+d*sin(q),1.96)],.006,3);ball('N',c[j%2],a+d*1.15*cos(q),-.30+d*1.15*sin(q),1.90+.05*(j%3),.024,1.7,6,4)
def toolsboard(x):
 """a blue board of tools, rope and lanterns for the road"""
 slab('W',BLUD,x,-.03,2.08,2.5,.06,1.42,.02);[slab('W',BLU[2],x,-.045,z,2.62,.08,.09,.02) for z in (1.36,2.80)];[slab('W',BLU[2],x+k*1.27,-.045,2.08,.09,.08,1.5,.02) for k in (-1,1)]
 def coil(cx,z,r,c):
  for i in range(4):tube('P',shade(c,.92+.05*i),[(cx+(r-.012*i)*cos(t),-.10-.018*i,z+(r-.01*i)*1.15*sin(t)) for t in np.linspace(0,tau,25)],.020,6,False)
  slab('P',shade(c,.85),cx,-.13,z+r*1.12,.07,.09,.09,.02);ball('N',ironc,cx,-.10,z+r*1.28,.03,1,7,4)
 coil(x-.90,2.38,.23,'c9a062');coil(x-.90,1.76,.19,'b08a50')
 tube('W','9c6938',[(x-.36,-.11,1.48),(x-.36,-.11,2.40)],.024,8);tube('N','8f969c',[(x-.62,-.11,2.30),(x-.50,-.12,2.42),(x-.36,-.12,2.46),(x-.22,-.12,2.42),(x-.10,-.11,2.30)],[.006,.026,.034,.026,.006],7)   # pickaxe
 tube('W','a06c3a',[(x+.10,-.11,1.50),(x+.10,-.11,2.12)],.020,8);slab('N','7a828b',x+.10,-.12,2.18,.28,.09,.10,.02)   # hammer
 tube('W','9c6636',[(x+.42,-.11,1.90),(x+.42,-.11,2.56)],.022,8);slab('N','8f969c',x+.42,-.12,1.70,.24,.035,.36,.03);slab('N','aab0b6',x+.42,-.13,1.54,.19,.03,.06,.012)   # spade
 for z,k in ((2.42,0),(1.82,1)):lantern(x+.88,-.16,z-.18,.80);tube('N',ironc,[(x+.88,-.05,z+.22),(x+.88,-.16,z+.24)],.012,5)
def mapwall(x):
 """a framed map of the roads and the price board"""
 slab('W',SHT[1],x-.42,-.04,2.12,1.42,.07,1.16,.03);slab('P','e6d3a4',x-.42,-.075,2.12,1.24,.03,.98,.008);g=R.Random(5)
 for c,P in (('6f97b0',[(-.5,.30),(-.30,.16),(-.14,.20),(.06,.02),(.20,-.12),(.50,-.20)]),('9a6a3a',[(-.44,-.30),(-.18,-.16),(.02,-.20),(.24,.10),(.48,.26)])):tube('N',c,[(x-.42+a,-.094,2.12+b) for a,b in P],.016 if c[0]=='6' else .010,5)
 for i in range(16):a,b=g.uniform(-.52,.10),g.uniform(-.40,.42);quad('N',g.choice(('5f7d33','6d8a3c')),[(x-.42+a-.035,-.093,2.12+b),(x-.42+a+.035,-.093,2.12+b),(x-.42+a,-.093,2.12+b+.09)])
 for i in range(5):a=.12+i*.09;quad('N','8d8477',[(x-.42+a-.06,-.093,2.34),(x-.42+a+.06,-.093,2.34),(x-.42+a,-.093,2.50)])
 for a,b in ((-.18,-.16),(.24,.10)):ball('N','b8322b',x-.42+a,-.10,2.12+b,.028,1,8,5)
 slab('W','99663a',x+.72,-.05,2.12,.70,.07,1.06,.03);slab('N','2f3532',x+.72,-.09,2.12,.58,.02,.92,.008)
 for i in range(6):z=2.46-i*.135;ball('N',('b8322b','e0b040','d8cba0','3a6fa8','8fae3c','e08a2c')[i],x+.52,-.108,z,.030,.9,8,5);slab('N','e8e4d4',x+.71,-.103,z,.22,.006,.022,.002);slab('N','e8c860',x+.91,-.103,z,.10,.006,.030,.002)
def ne(i,x):wallshelf(x)
def counter_():
 """Vera's counter: two rows of small drawers under a green runner; scales, ledger, bell, parcels and what sells every day"""
 W,D,H=6.30,.84,.96;n=10
 slab('S',PALE[1],0,0,.05,W+.06,D+.04,.10,.03);slab('W',SHT[0],0,0,.50,W-.10,D-.14,.80,.02)
 for i in range(n):
  x=-W/2+.08+(i+.5)*(W-.16)/n;w=(W-.16)/n
  for j in range(3):
   z=.23+j*.245
   for s in (-1,1):
    slab('W',shade(pick(HON),rr(.95,1.05)),x,s*(D/2-.055),z,w-.045,.07,.215,.020)
    if s<0:slab('W',shade('c89458',rr(.96,1.03)),x,-D/2+.015,z,w-.15,.035,.125,.014);lathe_dir('N',goldd,[(0,0),(.030,0),(.030,.008),(.010,.016),(.012,.030),(0,.036)],(x,-D/2-.002,z+.02),(0,-1,0),10);tube('N',gold,[(x+.040*cos(t),-D/2-.030,z+.044*sin(t)) for t in np.linspace(-pi,0,9)],.009,5,False)
 for i in range(n+1):
  if i%5==0:slab('W',BLU[1],-W/2+.08+i*(W-.16)/n,0,.50,.15,D+.02,.84,.03);slab('W',BLU[2],-W/2+.08+i*(W-.16)/n,-D/2-.015,.50,.08,.03,.66,.012)
 for k in (-1,1):slab('W',BLU[1],k*(W/2-.02),0,.50,.05,D-.20,.60,.02)
 boards_top(-W/2-.10,W/2+.10,-D/2-.10,D/2+.08,H-.01,3,.085,['a8683a','9c5f33','b0733f']);z=H+.034
 grid('N',lambda u,v:shade(gold if abs(abs(v-.5)-.40)<.028 or abs(abs(u-.5)-.484)<.004 else GRN_,.95+.05*sin(u*260)*sin(v*40)),lambda u,v:((u-.5)*(W-.10),(v-.5)*.62,z+.010),120,24)
 for k in (-1,1):hangcloth(k*(W/2-.55),-D/2-.115,z+.004,.62,.34,GRN_,hem=gold,tail='point',thick=.02,emb=lambda x,y,zz:star8(x,y,zz+.02,.09))
 z+=.014;balance(-.15,.08,z,1.12)
 for x,y,k in ((.30,-.15,6),(.39,-.05,9),(.47,-.17,4),(.36,-.24,3)):
  for i in range(k):lathe('N',shade(gold,rr(.9,1.12)),[(0,0),(.036,0),(.038,.007),(.036,.015),(0,.015)],x+rr(-.004,.004),y+rr(-.004,.004),z+i*.016,12)
 openbook(-1.15,-.06,z,.82);quill(-.72,.16,z);lathe('N',gold,[(.085,0),(.09,.012),(.075,.05),(.03,.085),(.012,.10),(.016,.12),(0,.125)],.78,-.10,z,14)
 slab('W','8a5a30',-2.25,.02,z+.05,.82,.46,.10,.02);slab('W','5a3622',-2.25,.02,z+.085,.74,.38,.05,.01)   # healing draughts in a rack
 for i in range(5):
  for j in range(2):lathe('N',('c4302a','c4302a','b8322b','3a74b8','4f9a52')[i],[(0,0),(.045,.004),(.060,.055),(.045,.105),(.018,.135),(.018,.185),(0,.185)],-2.53+i*.14,-.07+j*.18,z+.09,12);lathe('W','c99a62',[(.022,.18),(.024,.225),(0,.23)],-2.53+i*.14,-.07+j*.18,z+.09,8)
 for x,y,r in ((1.30,.05,.20),(1.62,-.10,.17),(1.46,-.05,.18)):   # travel food tied in cloth
  zz=z+(.24 if x==1.46 else 0);c=('d8c49a','c86a4a','8fa6b8')[int(x*10)%3];lathe('P',lambda u,v,c=c:shade(c,.90+.12*abs(sin(u*tau*3))),[(0,0),(r*.75,.0),(r*.95,.07),(r*.78,.18),(r*.25,.23),(r*.20,.25)],x,y,zz,18,1,.8)
  for k in range(4):leafblade(shade(c,1.05),(x,y,zz+.24),k*tau/4+.4,.7,.15,.09,.6,.2,3)
 lathe('W','8a5a30',[(0,0),(.17,0),(.18,.20),(.165,.20),(.155,.04),(0,.04)],2.35,.05,z,16)   # flares for the wagon
 for i in range(7):a=i*tau/7;x,y=2.35+.09*cos(a),.05+.09*sin(a);lean=(.10*cos(a),.10*sin(a));tube('N',('b8322b','2f5a90','e0b040')[i%3],[(x,y,z+.05),(x+lean[0]*.8,y+lean[1]*.8,z+.34)],.030,8);lathe_dir('N',CREAM,[(.034,0),(.022,.04),(0,.10)],(x+lean[0]*.8,y+lean[1]*.8,z+.34),(lean[0],lean[1],.32),8)
 for i in range(3):slab('P',('d9c08a','c9a86a','e2cfa0')[i],2.82-.02*i,-.02+.02*i,z+.06+i*.115,.36-.04*i,.30-.03*i,.11,.02,.12*i);tube('P','8c3f24',[(2.82-.02*i-.17+.02*i,-.02+.02*i,z+.118+i*.115),(2.82-.02*i+.17-.02*i,-.02+.02*i,z+.118+i*.115)],.008,4)
 lamps.append((-1.7,.1,z+.5));place('counter',0,0,W+.20,D+.20)
def tallshelf(kind):
 """open case of goods as high as Vera can reach"""
 W,D,H=1.62,.50,2.02
 for k in (-1,1):slab('W',SHT[1],k*(W/2-.04),0,H/2,.09,D,H,.022);slab('W',BLU[1],k*(W/2-.04),-D/2-.012,H/2,.10,.04,H-.10,.015)
 slab('W',SHT[2],0,D/2-.02,H/2,W-.08,.04,H-.06,.008);slab('W',SHT[0],0,0,.07,W+.04,D+.04,.14,.03);slab('W',BLU[1],0,-.02,H+.02,W+.14,D+.12,.10,.035);slab('W',BLU[2],0,-.02,H+.09,W+.06,D+.06,.06,.02)
 for i,z in enumerate((.14,.62,1.08,1.52)):
  if i:slab('W',pick(HON),0,0,z-.022,W-.10,D-.04,.045,.012)
  if kind=='a':goodsrow(-W/2+.12,W/2-.12,-.05,z,41+i,('kck','jfj','bjb','fjc')[i])
  else:goodsrow(-W/2+.12,W/2-.12,-.05,z,63+i,('ckc','fff','jkj','bcb')[i])
 z=H+.12
 if kind=='a':wicker(-.42,0,z,.20,.18);[bolt(-.42,-.06+.12*i,z+.20,.055,.36,c) for i,c in enumerate(('2f4f8a','a83838'))];jar(.12,0,z,.13,.32,'4a6f8a',.5,1);wicker(.52,0,z,.15,.13)
 else:slab('W','7a4a28',-.40,0,z+.15,.46,.34,.30,.03);[slab('N',goldd,-.40+q*.15,0,z+.15,.035,.35,.31,.006) for q in (-1,1)];jar(.02,.02,z,.12,.30,'a8562e',.5,1);lathe('N','b87a4a',[(0,0),(.12,0),(.17,.08),(.15,.20),(.09,.25),(.10,.28),(.08,.28),(0,.2)],.44,0,z,18)
 place('shelf',0,0,W+.10,D+.06)
def potions():
 """stepped stand of coloured flasks under a red cloth, lit from behind"""
 W,D=1.40,.62
 for k in (-1,1):slab('W',SHT[1],k*(W/2-.05),0,.42,.10,D,.84,.02)
 slab('W',SHT[2],0,D/2-.03,.80,W-.08,.05,1.50,.01);slab('W',SHT[0],0,0,.06,W+.04,D+.04,.12,.03);slab('W',HON[0],0,0,.42,W-.10,D-.06,.72,.015)
 for i in range(3):slab('W',HON[2],-W/3+i*W/3,-D/2+.02,.42,W/3-.06,.04,.56,.02);ball('N',gold,-W/3+i*W/3+.12,-D/2-.01,.46,.024,1,8,5)
 for r_ in range(3):
  y,z=-.16+.17*r_,.80+.20*r_;slab('W',SHT[1],0,y,z-.10,W-.10,.18,.20,.012);grid('N',lambda u,v:shade(gold if v>.86 else '8c2f2c',.95+.05*sin(u*70)),lambda u,v,y=y,z=z:(-W/2+.07+(W-.14)*u,y+.085-.19*min(1,v*1.6),z+.012-.16*max(0,v-.62)/.38),30,10,two=True)
  for i in range(7):
   x=-W/2+.17+i*(W-.34)/6;c=('c4302a','3a74b8','4f9a52','c4302a','d9962c','7a4aa0','c4302a')[(i+r_*2)%7]
   if (i+r_)%3:lathe('N',lambda u,v,c=c:shade(c,.92+.2*v),[(0,0),(.05,.004),(.070,.06),(.052,.115),(.018,.145),(.018,.20),(.026,.205),(0,.21)],x,y,z+.016,14);lathe('W','c99a62',[(.018,.20),(.022,.235),(0,.24)],x,y,z+.016,8)
   else:lathe('N',lambda u,v,c=c:shade(c,.92+.2*v),[(0,0),(.042,0),(.045,.15),(.030,.18),(.016,.20),(.016,.25),(0,.25)],x,y,z+.016,12);slab('P','ead9b2',x,y-.045,z+.09,.05,.01,.06,.003)
 slab('W',BLU[1],0,D/2-.06,1.56,W+.06,.16,.11,.03);star8(0,D/2-.16,1.56,.09);lamps.append((0,.1,1.62));place('shelf',0,0,W+.06,D+.06)
def jewels():
 """low case with a sloping glass, rings and chains on red velvet"""
 W,D=1.55,.86
 for i in (-1,1):
  for j in (-1,1):slab('W',SHT[0],i*(W/2-.06),j*(D/2-.06),.36,.12,.12,.72,.02);ball('N',gold,i*(W/2-.06),j*(D/2-.06),.03,.05,.7,8,5)
 slab('W',HON[1],0,0,.40,W-.10,D-.10,.52,.02)
 for i in range(3):slab('W',HON[2],-W/3+i*W/3,-D/2+.02,.40,W/3-.10,.04,.38,.024);star8(-W/3+i*W/3,-D/2-.012,.40,.07)
 n0=len(V);slab('W',SHT[1],0,0,0,W+.04,D+.02,.09,.025);slab('N','8c1f2c',0,0,.052,W-.12,D-.14,.03,.02)
 for x,c in ((-.52,'c4302a'),(-.17,'3a74b8'),(.18,'4f9a52'),(.52,'8a4ab0')):
  tube('N',gold,[(x+.115*sin(t),.08+.17*cos(t),.075) for t in np.linspace(-2.6,2.6,21)],.010,5,False);lathe('N',gold,[(0,0),(.045,0),(.045,.014),(0,.02)],x,-.10,.068,14);lathe('N',shade(c,1.15),[(.032,.012),(.036,.022),(.018,.040),(0,.042)],x,-.10,.070,8)
 for i in range(6):x=-.62+i*.25;tube('N',(gold,'c3c9ce')[i%2],[(x+.034*cos(t),-.27,.10+.034*sin(t)) for t in np.linspace(0,tau,15)],.009,5,False);ball('N',('c4302a','4f9a52','3a74b8')[i%3],x,-.27,.142,.018,1,7,4)
 for i in range(n0,len(V)):x,y,z=V[i];V[i]=(x,y*.97-z*.24,.72+z*.97+y*.24)
 for k in (-1,1):   # gilt rim round the glass, propped open
  tube('N',goldd,[(k*(W/2),-D/2,.66),(k*(W/2),D/2,.88)],.022,7)
 tube('N',goldd,[(-W/2,-D/2,.66),(W/2,-D/2,.66)],.022,7);tube('N',goldd,[(-W/2,D/2,.88),(W/2,D/2,.88)],.022,7)
 slab('W',SHT[1],0,D/2+.02,1.10,W+.04,.05,.50,.02);slab('N','8c1f2c',0,D/2-.01,1.10,W-.12,.02,.38,.01)
 for i in range(4):x=-.52+i*.35;tube('N',(gold,'c3c9ce')[i%2],[(x-.10,D/2-.03,1.24),(x-.05,D/2-.035,1.06),(x,D/2-.035,1.00),(x+.05,D/2-.035,1.06),(x+.10,D/2-.03,1.24)],.010,5,False);ball('N',('3a74b8','c4302a','4f9a52','e0b040')[i],x,D/2-.04,.975,.030,1.2,8,5)
 place('counter',0,0,W+.10,D+.12)
def toolstand():
 """rack of long tools: rakes, forks, brooms, staves"""
 W=1.45
 for k in (-1,1):slab('W',SHT[1],k*W/2,0,.50,.10,.12,1.0,.025);slab('W',SHT[0],k*W/2,0,.05,.14,.56,.10,.03)
 for z in (.24,.92):slab('W',BLU[1],0,.0,z,W+.10,.10,.10,.025)
 slab('W',SHT[1],0,0,.10,W,.40,.06,.02)
 for i in range(7):
  x=-.60+i*.20;h=(1.62,1.48,1.70,1.40,1.66,1.52,1.60)[i];l=.03*((i%3)-1);tube('W',('9c6938','b07b45','8a5a30')[i%3],[(x,-.10,.12),(x+l,-.07,h)],.020,7);x+=l;y=-.07
  if i==0:tube('N',ironc,[(x-.16,y,h),(x+.16,y,h)],.016,6);[tube('N',ironc,[(x-.15+j*.06,y,h),(x-.15+j*.06,y-.03,h+.11)],.009,4) for j in range(6)]
  elif i==1:slab('N','8f969c',x,y,h+.14,.20,.03,.30,.03);slab('N','6d747b',x,y,h,.06,.05,.10,.015)
  elif i==2:[tube('N','8f969c',[(x+j*.05,y,h-.02),(x+j*.075,y-.01,h+.14),(x+j*.075,y,h+.30)],[.014,.011,.004],5) for j in (-1,0,1)]
  elif i==3:lathe('P','d2a552',[(.025,-.04),(.05,.02),(.10,.18),(.115,.30),(.0,.30)],x,y,h,14,1,.55);tube('P','8c3f24',[(x+.055*cos(t),y+.03*sin(t),h+.06) for t in np.linspace(0,tau,13)],.010,4,False)
  elif i==4:ball('W','8a5a34',x,y,h+.03,.045,1.1,9,6);tube('P','7a3a28',[(x,y,h-.32),(x,y,h-.16)],.026,7)
  elif i==5:tube('N','8f969c',[(x,y,h),(x+.07,y,h+.13),(x+.20,y,h+.17),(x+.33,y,h+.10)],[.018,.024,.020,.004],6)
  else:slab('N','7a828b',x+.05,y,h-.02,.26,.05,.16,.03)
 place('rack',0,0,W+.20,.62)
def rugbarrel():
 """barrel of rolled carpets, more folded beside it"""
 wbarrel(-.22,0,0,.34,.72,lid=False)
 for i,(c,e) in enumerate((('a83a34','e0b040'),('2f4a7a','d8c8a0'),('4f6a3c','e0b040'),('8c5a2c','2f4a7a'),('7a3a5c','d8c8a0'),('c9a86a','8c2f2c'))):
  a=i*tau/6;x,y=-.22+.17*cos(a),.17*sin(a);h=(1.32,1.18,1.42,1.22,1.36,1.16)[i];d=(.10*cos(a),.10*sin(a),1);lathe_dir('P',lambda u,v,c=c,e=e:shade(e if .90<v<.96 else c,.92+.1*sin(u*tau*2)),[(.085,0),(.088,.2),(.088,.5),(.088,h-.62),(.088,h-.56),(.088,h-.52),(.06,h-.50),(.055,h-.53),(.03,h-.50),(0,h-.52)],(x,y,.55),d,14)
 for i,c in enumerate(('8c2f2c','2f4a7a','b08a4a','4f6a3c','a83a34')):slab('P',c,.52,.02*(i%2),.045+i*.085,.60-.02*i,.62,.080,.035);slab('P','e2cfa4',.52,-.315+.02*(i%2),.045+i*.085,.52-.02*i,.03,.045,.012)
 place('barrel',.12,0,1.44,.80)
def barrels():
 """three casks and a keg of nails"""
 wbarrel(-.38,.10,0,.33,.82);wbarrel(.36,.16,0,.31,.76);wbarrel(.05,-.42,0,.24,.48,lid=False);mound_heap(.05,-.42,.44,.20,.05,'6d747b',40,.02)
 slab('P','d8c8a0',-.38,.10,.845,.46,.46,.02,.008,.3);lathe('W','8a5a30',[(0,0),(.12,0),(.13,.12),(.115,.12),(.105,.03),(0,.03)],-.40,.08,.855,16);fruitheap(-.40,.08,.95,.18,.18,RED_,.045,2);lantern(.36,.16,.94,.75)
 place('barrel',0,-.08,1.40,1.20)
RED_=['b8322b','c4402f']
def goodstable():
 """round-cornered table in the middle of the shop with the week's offers under a striped cloth"""
 W,D,H=2.30,1.20,.80
 for i in (-1,1):
  for j in (-1,1):lathe('W',SHT[1],[(.055,0),(.065,.05),(.04,.14),(.055,.40),(.04,.60),(.06,.72)],i*(W/2-.16),j*(D/2-.16),0,12)
 slab('W',HON[1],0,0,H-.04,W,D,.08,.03);st=lambda u:CREAM if int(u*12)%2 else '3a5f94';z=H+.012
 grid('N',lambda u,v:st(min(.999,u)),lambda u,v:(-W/2-.02+(W+.04)*u,-D/2-.02+(D+.04)*v,z),48,4)
 for s in (-1,1):grid('N',lambda u,v:shade(st(min(.999,u)),.95-.08*v),lambda u,v,s=s:(-W/2-.02+(W+.04)*u,s*(D/2+.022+.012*abs(sin(u*pi*12))*v),z-.30*v*(.80+.20*abs(sin(u*pi*12)))),48,4,two=True)
 z+=.004
 for x,y,c in ((-.86,-.30,RED_+['e0b83a']),(-.86,.24,GRN)):slats(x,y,z,.48,.44,.16,2);fruitheap(x,y,z+.12,.42,.38,c,.058,2)
 for i in range(3):loaf(-.32,-.36+i*.16,z+.06,.34,.080,(1,.15*(i-1),0))
 loaf(-.32,-.28,z+.17,.32,.075,(1,.1,0));loaf(-.32,-.12,z+.17,.32,.075,(1,-.1,0));lathe('N','e3b84e',[(0,0),(.17,0),(.18,.06),(.17,.13),(0,.14)],-.28,.34,z,22);lathe('N','c8452f',[(0,0),(.12,0),(.13,.05),(.12,.10),(0,.11)],-.28,.34,z+.14,20)
 for i in range(2):chest(.34,-.24+.44*i,z,.52,.32,.30,c=('7a4a28','8d5a30')[i])
 for i,c in enumerate(('a83a34','2f4a7a','4f6a3c','d9a838')):folded(.88,-.34,z+.055*i,.34,.30,.055,c)
 for i in range(4):bottle(.76+.10*(i%2),.12+.12*(i//2),z,.27,('3f6b3a','7a3a24','3a5a7a','8a6a24')[i])
 lathe('W','8a5a30',[(.07,0),(.02,.03),(.02,.30)],1.02,.36,z,12);lathe('P','5a4632',[(0,.26),(.17,.27),(.18,.285),(.10,.30),(.095,.40),(.06,.42),(0,.42)],1.02,.36,z,20)   # a hat on a stand
 place('table',0,0,W+.08,D+.08)
def ladder():
 """rolling ladder that leans on the shelf rail"""
 P=lambda k,t:(k*(.27-.03*t),-.42+.62*t,2.42*t+.05)
 for k in (-1,1):beam3(P(k,0),P(k,1),.07,.09,HON[1]);lathe_dir('N',ironc,[(0,-.03),(.055,-.03),(.055,.03),(0,.03)],(k*.27,-.42,.055),(1,0,0),14)
 for i in range(8):t=(i+.7)/8.4;a,b=P(-1,t),P(1,t);tube('W',HON[0],[a,b],.026,8)
 for k in (-1,1):tube('N',goldd,[P(k,1),(k*.24,.26,2.50),(k*.24,.30,2.44)],.018,6)
 place('ladder',0,-.10,.66,.76)
def packs():
 """travelling packs, bedrolls and a walking staff on a low trunk"""
 chest(0,.08,0,1.10,.56,.50,c='6b4226')
 for x,c in ((-.28,'8a5a34'),(.28,'5f6b3a')):
  slab('P',c,x,.04,.72,.40,.28,.46,.10);slab('P',shade(c,.85),x,-.11,.80,.36,.08,.22,.035);slab('N',gold,x,-.155,.72,.05,.02,.05,.008);lathe_dir('P',shade(c,1.25),[(0,0),(.095,0),(.10,.02),(.10,.42),(.09,.44),(0,.44)],(x-.22,.04,1.03),(1,0,0),14)
  for k in (-1,1):tube('P','4a2f1c',[(x+k*.12,-.07,1.12),(x+k*.12,-.15,.92),(x+k*.12,-.13,.52)],.013,5)
 boot(-.70,-.12,0);boot(-.52,-.16,0);tube('W','8a5a34',[(.68,.20,0),(.62,.24,1.62)],.024,8);ball('W','7a4a28',.62,.24,1.66,.045,1,9,6)
 place('chest',0,.02,1.55,.75)
def sacks():
 """open sacks of beans, grain and salt with scoops"""
 for x,y,c,f,s in ((-.42,.10,'b58f58','d9ac4c',3),(.08,.18,'c9a76a','8a3a2c',4),(.50,.02,'a98450','e8e2d4',5),(-.14,-.34,'bfa06c','6f8a3a',6),(.36,-.42,'b58f58','b8763a',7)):
  wsack(x,y,0,.23,.54 if y>0 else .44,c,open_=True,fill=f,seed=s);z=.54 if y>0 else .44;tube('W','8a5a30',[(x+.03,y-.02,z+.02),(x+.13,y-.10,z+.20)],.014,6);slab('N','eadfc4',x-.02,y-.235,z*.55,.15,.015,.10,.006)
 place('sack',.03,-.10,1.42,1.10)
def crates():
 """banded crates with rope handles, straw and pots in the open one"""
 for x,y,s,h,ro in ((-.36,.12,.70,.62,.05),(.40,.10,.66,.58,-.08),(-.10,.12,.60,.50,.22)):
  z=.62 if ro==.22 else 0
  for k in range(3):slab('W',shade(pick(HON),rr(.92,1.05)),x,y,z+h*(k+.5)/3,s,s*.92,h/3-.010,.018,ro)
  for a in (-1,1):
   for b_ in (-1,1):ca,sa=cos(ro),sin(ro);dx,dy=a*(s/2-.03),b_*(s*.46-.03);slab('W',SHT[1],x+dx*ca-dy*sa,y+dx*sa+dy*ca,z+h/2,.10,.10,h+.01,.018,ro);[slab('N','6d747b',x+dx*ca*1.02-dy*sa,y+dx*sa+dy*ca*1.02,z+q,.112,.112,.07,.012,ro) for q in (.05,h-.05)]
  tube('P','c9a062',[(x-.13,y-s*.47,z+h*.68),(x-.07,y-s*.55,z+h*.48),(x+.07,y-s*.55,z+h*.48),(x+.13,y-s*.47,z+h*.68)],.018,6)
 g=R.Random(3);z=1.12
 for i in range(60):a,b_=g.uniform(-.24,.24),g.uniform(-.22,.22);tube('N',g.choice(('d9b45a','c9a04a','e6c873')),[(-.10+a,.12+b_,z),(-.10+a+g.uniform(-.09,.09),.12+b_+g.uniform(-.09,.09),z+g.uniform(.03,.09))],.007,3)
 for i,c in enumerate(('a8562e','4a6f8a','c9a86a')):jar(-.24+i*.15,.10+.05*(i%2),z+.02,.085,.24,c,.5,1)
 place('crate',0,.10,1.56,.80)
PARTS={'shop-hall-floor':floor,'shop-hall-ne-low':lambda:WALLS.shop_low(LX),'shop-hall-nw-low':lambda:WALLS.shop_low(LZ),'shop-hall-sw-low':lambda:WALLS.shop_low(LX,0),'shop-hall-se-low':lambda:WALLS.shop_low(LZ),
 'shop-hall-ne-high':lambda:WALLS.shop_high(LX,4,(0,1,2,3),deco=ne),'shop-hall-nw-high':lambda:WALLS.shop_high(LZ,3,(1,),deco=lambda i,x:toolsboard(x)),
 'shop-hall-sw-high':lambda:WALLS.shop_high(LX,5,(2,),0),'shop-hall-se-high':lambda:WALLS.shop_high(LZ,3,(1,),deco=lambda i,x:mapwall(x)),
 'shop-hall-corner-low':lambda:WALLS.shop_corner(False),'shop-hall-corner-high':lambda:WALLS.shop_corner(True),
 'shop-counter':counter_,'shop-shelf-a':lambda:tallshelf('a'),'shop-shelf-b':lambda:tallshelf('b'),'shop-potions':potions,'shop-jewels':jewels,'shop-tools':toolstand,'shop-rugs':rugbarrel,'shop-casks':barrels,'shop-offers':goodstable,
 'shop-ladder':ladder,'shop-packs':packs,'shop-sacks':sacks,'shop-boxes':crates}
if __name__=='__main__':axis();PARTS[PART]();emit('inside-'+PART,'inside · '+PART)
