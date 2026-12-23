"""The inside of the Adventurers' Guild at R20: a tall hall, 24 × 21 cells of 0.787 m, in the manner of its outside (cream ashlar, close studs, green and gold).
  python3 inside_guild.py <part>      (work folder as for inside_market.py · tools/buildings/fernvale-r18d/inside-build.py calls it)
Wall frame: x along the wall, inside face y=0, the room on −y. NE x = u · NW x = −(v − .5) · SW x = −u · SE x = v − .5 (cells).
The grand fireplace stands at v 6.8 on the NW wall; its breast belongs to that wall and sinks with it."""
import sys;PART=sys.argv[1];sys.argv[1:]=['guild-inside']
import forge_r20 as FORGE
import inside_hall as HALL
import inside_walls as WALLS
from inside_market import *
C_=.787;HALL.LX,HALL.LZ=LX,LZ=24*C_,21*C_;HALL.PLASTER='ecdcb8';HALL.H=4.22
GREEN='2f6b3a';OAKD='6b4226';OAKM='8a5a30';OAKL='a9743f';FX=-(6.8-.5)*C_
def candle(x,y,z,h=.18,r=.026):
 lathe('N','f0e4c4',[(r,0),(r*1.08,h*.9),(r*.7,h),(0,h*.98)],x,y,z,10);lathe('G','ffdf68',[(0,h),(.016,h+.025),(.010,h+.06),(0,h+.095)],x,y,z,8)
def quill(x,y,z):jar(x,y,z,.05,.10,'35404a');tube('N','efe6d0',[(x,y,z+.06),(x+.05,y-.02,z+.26),(x+.15,y-.05,z+.40)],[.006,.030,.004],6)
def openbook(x,y,z,s=1):
 for k in (-1,1):
  quad('N','6a2f26',[(x,y-.22*s,z+.006),(x+k*.33*s,y-.22*s,z+.006),(x+k*.33*s,y+.22*s,z+.006),(x,y+.22*s,z+.006)][::k])
  P=lambda u,v,k=k:(x+k*.30*s*u,y+(-.20+.40*v)*s,z+.02+.045*sin(pi*min(1,u*1.05+.08))**.7);grid('P',lambda u,v:shade('ecdcb6',1-.22*max(0,1-u*7)),P,8,4,flip=k<0)
  for j in range(5):tube('N','7a6248',[P(.18+.62*t,.16+.15*j) for t in (0,.5,1)],.0045,4,False)
def scroll(x,y,z,L=.30,r=.030,d=(1,0,0),c='e2cb98',tie='a8322a'):
 d=np.array(d,float);d/=np.linalg.norm(d);o=np.array([x,y,z])-d*L/2;lathe_dir('P',c,[(0,.01),(r,0),(r*.94,L*.5),(r,L),(0,L-.01)],tuple(o),tuple(d),10)
 if tie:lathe_dir('N',tie,[(r*1.10,L*.46),(r*1.12,L*.5),(r*1.10,L*.54)],tuple(o),tuple(d),10)
def floor():
 """chequered stone flags, a dark border, the braided hearth rug, the guild carpet under the map table, the runner from the door"""
 g=R.Random(21);x0,y0=-LX/2,-LZ/2;nx,ny=22,19;w,d=LX/nx,LZ/ny
 quad('N','4a443c',[(-LX/2,-LZ/2,-.05),(LX/2,-LZ/2,-.05),(LX/2,LZ/2,-.05),(-LX/2,LZ/2,-.05)])
 for i in range(nx):
  for j in range(ny):
   edge=i in (0,nx-1) or j in (0,ny-1);c=g.choice(('6a705f','626856')) if edge else g.choice(('c4b69a','b9ab8f','cdbfa4')) if (i+j)%2 else g.choice(('8d927c','848a74','969a84'));HALL.stone(x0+(i+.5)*w,y0+(j+.5)*d,w-.020,d-.020,c,g)
 cx,cy=-8.2*C_,-(6.7-.5)*C_;cols=['5e3a2c','8a5a40','7a4434','9c6e4a','6f4a36','94614a','7a4434','a67c52'];rs=[1.42,1.24,1.06,.88,.70,.52,.34,.17,0]
 for c,a,b in zip(cols,rs,rs[1:]):grid('N',lambda u,v,c=c:shade(c,.92+.10*sin(u*tau*30)),lambda u,v,a=a,b=b:(cx+(a+(b-a)*v)*cos(u*tau),cy+(a+(b-a)*v)*sin(u*tau),.056+.006*sin(pi*v)),60,3)
 def carpet(x,y,w,d,c,trim,mark=False):
  grid('N',lambda u,v:shade(trim if min(u*w,(1-u)*w,v*d,(1-v)*d)<.09 else gold if min(u*w,(1-u)*w,v*d,(1-v)*d)<.13 else c,.95+.05*sin(u*w*31)*sin(v*d*29)),lambda u,v:(x+(u-.5)*w,y+(v-.5)*d,.056),max(8,round(w/.045)),max(8,round(d/.045)))
  for k in (-1,1):
   if w>d:
    for i in range(int(d/.05)):q=y-d/2+.025+i*.05;tube('P','e2cfa4',[(x+k*w/2,q,.052),(x+k*(w/2+.09),q+rr(-.008,.008),.034)],.008,4,False)
   else:
    for i in range(int(w/.05)):q=x-w/2+.025+i*.05;tube('P','e2cfa4',[(q,y+k*d/2,.052),(q+rr(-.008,.008),y+k*(d/2+.09),.034)],.008,4,False)
 carpet(.2*C_,-(-1.9-.5)*C_,4.1,2.9,'2c5a35','7a332e');carpet(0,-(7.9-.5)*C_,1.7,4.3,'7a332e','2f6b3a')
def breast():
 z=1.62;i=0
 while z<HALL.H+.02:
  hh=min(rr(.27,.35),HALL.H+.05-z);W=2.05-.50*min(1,max(0,(z-1.9)/1.1));n=4-(i%2);e=[-W/2+W*k/n+(rr(-.05,.05) if 0<k<n else 0) for k in range(n+1)]
  for a,b in zip(e,e[1:]):slab('S',pick(WALLS.ASH),FX+(a+b)/2,-.50,z+hh/2,b-a-.014,.24,hh-.014,.035)
  for k in (-1,1):slab('S',pick(WALLS.ASH),FX+k*(W/2-.11),-.20,z+hh/2,.23,.38,hh-.014,.035)
  FORGE.box(FX,-.22,z+hh/2,W-.18,.42,hh,'6f665a');z+=hh;i+=1
 slab('S','d8ccb4',FX,-.42,HALL.H-.72,1.78,.52,.13,.04)
 for dy,r,c in ((0,.56,OAKD),(-.03,.50,GREEN)):lathe_dir('W' if dy==0 else 'N',c,[(0,-.02),(r,-.01),(r*1.03,.02),(r*.96,.05),(0,.07)],(FX,-.62+dy,2.72),(0,-1,0),28)
 lathe_dir('N',gold,[(.49,.03),(.53,.05),(.49,.08)],(FX,-.65,2.72),(0,-1,0),28);WALLS.crossed(FX,-.78,2.72,1.05)
def fireplace():
 """grand hearth: carved jambs, wide arch, a deep oak mantel with cups and candles, a tall fire on logs"""
 W=2.36;b=lambda *a:slab('S',a[6],*a[:6],.03);S=WALLS.ASH
 slab('S','a3998a',0,-.52,.05,W+.24,.80,.10,.035);z=.02
 for i in range(5):
  hh=.27
  for k in (-1,1):b(k*.98,-.14,z+hh/2,.42-.05*(i%2),.42,hh-.014,S[i%4]);b(k*1.03,.22,z+hh/2,.26,.34,hh-.014,S[(i+1)%4])
  for k in range(5):b(-W/2+W*(k+.5)/5,.40,z+hh/2,W/5-.014,.12,hh-.014,S[(i+k)%4])
  z+=hh
 slab('N','2f2522',0,.31,.68,1.6,.06,1.3,.01)
 for i in range(13):a=i*pi/12;slab('S',S[i%4],.78*cos(a),-.18,.78+.46*sin(a),.19,.42,.20,.03)
 for k in (-1,1):
  for x,zz in ((.80,1.24),(.62,1.30)):b(k*x,-.14,zz,.22,.40,.16,S[1])
 for i in range(6):b(-.96+i*.385,-.14,1.45,.37,.42,.18,S[(i*3)%4])
 b(0,.24,1.47,W-.06,.40,.20,S[2]);star8(0,-.37,1.45,.09)
 for k in (-1,1):lathe('S','d8ccb4',[(.10,0),(.12,.05),(.075,.10),(.070,1.10),(.11,1.18),(.13,1.26)],k*.98,-.42,.10,14)
 slab('W','74492b',0,-.14,1.61,W+.34,.74,.13,.04);slab('W',OAKD,0,-.46,1.51,W+.12,.08,.09,.02)
 for k in (-1,1):tube('N',ironc,[(k*.42,-.30,.09),(k*.42,-.30,.44)],.026,6);ball('N',gold,k*.42,-.30,.49,.052);tube('N',ironc,[(k*.42,-.30,.20),(k*.42,.20,.20)],.020,6)
 for x,y,zz,r,L,s in ((0,-.10,.28,.085,1.15,1),(.02,.12,.28,.08,1.1,2),(-.03,.02,.43,.075,.95,3)):logr(x,y,zz,r,L,'x',seed=s)
 for i in range(90):FORGE.gem(rr(-.55,.55),rr(-.14,.20),.12+rr(0,.08),rr(.028,.060),pick(FORGE.EMBER[:5]))
 for i in range(19):   # many thin tongues: dark orange behind, yellow in front, leaning to the middle
  x=-.52+1.04*((i*7)%19)/18;h=(.24+.42*(1-(x/.6)**2))*rr(.75,1.1);y=.12-.24*(i%3)/2;c=('f07a1e','ffb030','ffe070')[i%3];r=.075-.016*(i%3);lean=-x*.22;q=[]
  for t in np.linspace(0,1,6):q.append((x+lean*t+.025*sin(t*6+i),y,.40-.04*(i%3)+h*(1-.14*(i%3))*t))
  tube('G',c,q,[r*.7,r,r*.85,r*.6,r*.32,.004],7,False)
 lamps.append((0,-.10,.75));z=1.68
 for x,s in ((-.95,1),(-.62,.8),(.95,1)):cup(x,-.16,z,s)
 for x in (-.30,.30,.62):lathe('N',goldd,[(0,0),(.07,0),(.075,.015),(.03,.03),(.02,.09),(.05,.11),(.03,.115)],x,-.16,z,12);candle(x,-.16,z+.11,.16)
 slab('W','7a4a28',0,-.14,z+.15,.26,.12,.30,.03);quad('N','efe6d0',[(.09*cos(t),-.205,z+.17+.09*sin(t)) for t in np.linspace(0,tau,17)[:-1]]);tube('N','3a3034',[(0,-.21,z+.17),(.045,-.21,z+.21)],.006,4)
 for i in range(7):logr(1.42+.0*(i%2),-.18+.13*(i%3)-.02,.10+.14*(i//3),.065,.42,'x',seed=i+4)
 place('hearth',0,-.10,W+.2,1.15)
def cup(x,y,z,s=1,c=gold):
 lathe('N',c,[(0,0),(.075*s,0),(.08*s,.02*s),(.03*s,.05*s),(.022*s,.11*s),(.06*s,.15*s),(.095*s,.22*s),(.105*s,.32*s),(.085*s,.32*s),(.06*s,.20*s),(0,.18*s)],x,y,z,14)
 for k in (-1,1):tube('N',c,[(x+k*.095*s,y,z+.29*s),(x+k*.155*s,y,z+.27*s),(x+k*.14*s,y,z+.20*s),(x+k*.075*s,y,z+.18*s)],.011*s,5,False)
def antlers(x,z):
 slab('W',OAKD,x,-.06,z,.50,.08,.66,.06);slab('W',OAKL,x,-.09,z,.40,.05,.55,.05)
 lathe_dir('N','e6d8b8',[(0,0),(.12,.02),(.135,.10),(.09,.22),(.065,.36),(.05,.42),(0,.43)],(x,-.10,z+.10),(0,-.62,-.78),12)
 for k in (-1,1):
  ball('N','2a2220',x+k*.075,-.235,z+.05,.030,1,7,4);M=[(x+k*.07,-.14,z+.18),(x+k*.28,-.22,z+.30),(x+k*.48,-.30,z+.52),(x+k*.50,-.32,z+.80)];tube('N','c9a878',M,[.036,.034,.026,.007],7)
  for p,q in ((M[1],(k*.02,-.10,.30)),(M[2],(k*.18,-.06,.20)),(M[2],(-k*.06,-.12,.26))):tube('N','c9a878',[p,tuple(np.array(p)+np.array(q)*.6),tuple(np.array(p)+np.array(q))],[.026,.019,.005],6)
def bigshield(x,z):
 for k in (-1,1):sword(x+k*.62,-.12,z+.62,1.62,(-k*.66,0,-.75),(k*.75,0,-.66))
 lathe_dir('W',OAKM,[(0,-.06),(.56,-.04),(.58,0),(.55,.03),(.36,.09),(.14,.12)],(x,-.16,z),(0,-1,0),30);lathe_dir('N',GREEN,[(.53,.030),(.36,.098),(.16,.128)],(x,-.205,z),(0,-1,0),30)
 lathe_dir('N','8f969c',[(.575,-.03),(.61,0),(.575,.05),(.51,.055)],(x,-.16,z),(0,-1,0),32);lathe_dir('N',gold,[(.17,.10),(.16,.16),(.10,.22),(0,.24)],(x,-.16,z),(0,-1,0),18)
 for i in range(12):a=i*tau/12;ball('N',gold,x+.545*cos(a),-.215,z+.545*sin(a),.020,1,6,3)
def sheet(x,y,z,w,h,rot=0,seal=None,lines=True):
 """a pinned paper, one skin only: a sheet with a back throws its shadow on itself"""
 c,s=cos(rot),sin(rot);Q=lambda a,b,d=0:(x+a*c-b*s,y-d,z+a*s+b*c)
 quad('N',pick(('ead9b2','e2cfa0','efe2c2')),[Q(-w/2,-h/2),Q(w/2,-h/2),Q(w/2,h/2),Q(-w/2,h/2)])
 for i in range(1,5) if lines else ():quad('N','8a7654',[Q(-w*.36,h*(.42-.17*i)-.006,.004),Q(w*(.36-.12*(i%2)),h*(.42-.17*i)-.006,.004),Q(w*(.36-.12*(i%2)),h*(.42-.17*i)+.006,.004),Q(-w*.36,h*(.42-.17*i)+.006,.004)])
 px,py,pz=Q(0,h*.44,.01);ball('N',ironc,px,py,pz,.016,1,6,3)
 if seal:px,py,pz=Q(w*.26,-h*.34,.002);lathe_dir('N',seal,[(0,0),(.034,0),(.030,.014),(0,.016)],(px,py,pz),(0,-1,0),10)
def notice(x,z,w=1.15,h=1.05):
 slab('W','b58a56',x,-.05,z,w,.06,h,.015)
 for k in (-1,1):slab('W',OAKD,x+k*w/2,-.07,z,.10,.10,h+.14,.025);slab('W',OAKD,x,-.07,z+k*h/2,w+.08,.10,.10,.025)
 for dx,dz,a,b,r in ((-.28,.14,.34,.46,.05),(.18,.24,.30,.30,-.06),(.24,-.16,.26,.34,.03),(-.24,-.32,.32,.22,-.04)):sheet(x+dx,-.125,z+dz,a,b,rot=r,seal='a8322a' if a>.32 else None)
def painting(x,z,w=1.35,h=.95):
 for k in (-1,1):slab('W',goldd,x+k*w/2,-.07,z,.12,.11,h+.12,.035);slab('W',goldd,x,-.07,z+k*h/2,w+.12,.11,.12,.035)
 X_=lambda a:x+(a-.5)*w;Z_=lambda b:z+(b-.5)*h;quad('N',['f0dcb0','f0dcb0','7fa9c4','7fa9c4'],[(X_(0),-.06,Z_(0)),(X_(1),-.06,Z_(0)),(X_(1),-.06,Z_(1)),(X_(0),-.06,Z_(1))])
 for y,c,f in ((.064,'7d93a0',lambda t:.56+.14*abs(sin(t*7))),(.068,'6d8a4a',lambda t:.40+.07*sin(t*5+1)),(.072,'4f6f38',lambda t:.24+.06*sin(t*8))):
  for i in range(14):a,q=i/14,(i+1)/14;quad('N',c,[(X_(a),-y,Z_(0)),(X_(q),-y,Z_(0)),(X_(q),-y,Z_(f(q))),(X_(a),-y,Z_(f(a)))])
 for a,b,s in ((.40,.40,.10),(.50,.42,.12),(.60,.40,.09)):quad('N','e8d8b4',[(X_(a),-.074,Z_(b)),(X_(a+s*.7),-.074,Z_(b)),(X_(a+s*.7),-.074,Z_(b+s)),(X_(a),-.074,Z_(b+s))]);quad('N','a5482f',[(X_(a-.01),-.076,Z_(b+s)),(X_(a+s*.7+.01),-.076,Z_(b+s)),(X_(a+s*.35),-.076,Z_(b+s*1.9))])
def ne(i,x):
 if i==2:WALLS.longbanner(x+.35,3.62,.92,1.95)
 elif i==3:bigshield(x+.6,2.62)
 elif i==5:antlers(x+.3,2.98)
def nw(i,x):
 if i==1:notice(x+.62,2.40)
 elif i==3:painting(x,2.68)
def se(i,x):
 if i==1:WALLS.longbanner(x,3.62,.92,1.95)
 else:HALL.shelf_wall(x)
# ---------- furniture (front = −y) ----------
def chestwork(W,D,H,c=OAKM,n=3):
 """panelled desk body with corner posts, plinth and iron angles"""
 slab('W',OAKD,0,0,H/2,W-.10,D-.10,H-.06,.02)
 for s,(L,off_) in ((0,(W,D/2)),(1,(D,W/2))):
  for k in (-1,1):
   m=n if s==0 else 1
   for i in range(m):
    p=-L/2+L*(i+.5)/m
    for w_,h_,t_,cc in ((L/m-.20,H-.34,.03,c),(L/m-.36,H-.50,.05,OAKL)):
     (slab('W',cc,p,k*(off_-.05),H/2,w_,t_*2,h_,.02) if s==0 else slab('W',cc,k*(off_-.05),p,H/2,t_*2,w_,h_,.02))
 for a in (-1,1):
  slab('W','74492b',0,a*(D/2-.03),.08,W,.10,.16,.03);slab('W','74492b',a*(W/2-.03),0,.08,.10,D,.16,.03);slab('W','74492b',0,a*(D/2-.04),H-.08,W-.02,.09,.10,.02)
  for b in (-1,1):slab('W','74492b',a*(W/2-.05),b*(D/2-.05),H/2,.14,.14,H,.03);slab('N',ironc,a*(W/2-.05),b*(D/2-.05),H-.12,.165,.165,.12,.012);slab('N',ironc,a*(W/2-.05),b*(D/2-.05),.13,.165,.165,.12,.012)
def register():
 """registrar's desk: guild cloth, open ledger, quill, bell, seal, a drawer of files"""
 W,D,H=2.10,.92,.94;chestwork(W,D,H,n=3);boards_top(-W/2-.07,W/2+.07,-D/2-.07,D/2+.07,H+.02,4,.08);z=H+.062
 hangcloth(-.05,-D/2-.105,z-.005,.52,.66,GREEN,hem=gold,tail='swallow',nx=8,ny=8,thick=.02,emb=lambda a,y,q:WALLS.crossed(a,y-.005,q+.05,.52));slab('P',GREEN,-.05,-.20,z+.004,.52,.62,.012,.004)
 openbook(-.05,-.05,z+.01,1.05);quill(.50,.10,z);lathe('N',gold,[(0,0),(.10,0),(.10,.015),(.075,.03),(.07,.08),(.04,.12),(0,.125)],.78,-.12,z,14);ball('N',goldd,.78,-.12,z+.145,.022)
 lathe('W','8c3a34',[(.03,0),(.035,.03),(.02,.05),(.03,.10),(0,.13)],.62,-.22,z,10);lathe('N',goldd,[(0,0),(.075,0),(.08,.015),(.03,.03),(.022,.07),(.055,.09),(.03,.10)],-.82,.16,z,14);candle(-.82,.16,z+.10,.16);lamps.append((-.82,.16,z+.32))
 for i,(c,h) in enumerate((('7a2f2a',.07),('35527a',.06),('5a6a3a',.07))):slab('N',c,-.62,-.14,z+.035+i*.066,.34,.25,h-.006,.014,.10*i);slab('P','e2d3ac',-.615,-.15,z+.035+i*.066,.33,.255,h-.03,.004,.10*i)
 scroll(.55,.28,z+.03,.34);place('desk',0,0,W+.14,D+.14)
def contracts():
 """the contract counter: long, iron-bound, pigeonholes, stamped papers, a purse and scales"""
 W,D,H=2.90,.84,1.00;chestwork(W,D,H,'7d5029',5);boards_top(-W/2-.07,W/2+.07,-D/2-.07,D/2+.07,H+.02,4,.09);z=H+.068
 for x in (-W/4,W/4):
  for k in (-1,1):slab('N',ironc,x,k*(D/2+.0),H/2,.08,.05,H-.10,.010)
  slab('N',ironc,x,0,z-.0,.08,D+.17,.012,.005)
 for i,(x,y,r) in enumerate(((-1.10,-.12,.1),(-.72,-.05,-.12),(-.30,-.14,.06),(.12,-.06,-.05))):
  slab('P',('ead9b2','e2cfa0')[i%2],x,y,z+.008+.002*i,.26,.34,.010,.004,r);[tube('N','7d6a4c',[(x-.08,y+.10-.05*j,z+.016+.002*i),(x+.07,y+.10-.05*j,z+.016+.002*i)],.004,4,False) for j in range(4)];lathe('N','a8322a',[(0,0),(.032,0),(.030,.012),(0,.014)],x+.06,y-.12,z+.012,10)
 slab('W',OAKD,1.02,.18,z+.20,.72,.34,.40,.02)
 for i in range(3):
  for j in range(2):slab('N','2a1c12',.80+i*.22,.02,z+.11+j*.18,.18,.04,.145,.008);[scroll(.76+i*.22+.05*k,.02,z+.07+j*.18+.03*(k%2),.16,.022,(0,1,0),tie=None) for k in range(3)]
 slab('W',OAKL,1.02,.17,z+.41,.80,.40,.04,.012);quill(.52,.10,z);wsack(.62,-.22,z,.085,.17,'8a5a34',seed=5)
 for i in range(9):lathe('N',gold,[(0,0),(.022,0),(.022,.006),(0,.006)],.76+.028*(i%3),-.26+.03*(i//3),z+.004*(i%2),10)
 candle(-1.32,.22,z,.22,.030);lamps.append((-1.32,.22,z+.30));place('counter',0,0,W+.14,D+.14)
def bounty():
 """the wanted board on trestle feet: carved head with the star, posters with seals, the guild pennant"""
 W=2.10
 for k in (-1,1):
  slab('W','74492b',k*W/2,0,1.02,.15,.15,2.04,.03);slab('W',OAKD,k*W/2,0,.08,.20,.86,.16,.04);slab('W',OAKD,k*W/2,0,.20,.17,.46,.12,.03);lathe('N',goldd,[(.06,0),(.075,.03),(.03,.06),(.05,.11),(0,.17)],k*W/2,0,2.04,12)
  for s in (-1,1):beam3((k*W/2,s*.36,.16),(k*W/2,s*.06,.62),.08,.09,OAKM)
 for i in range(6):slab('W',pick(('a67c4a','9c7240','b08652')),0,0,.74+i*.20,W-.12,.07,.192,.014)
 for z in (.62,1.88):slab('W','74492b',0,0,z,W,.13,.13,.03)
 smallroof(W+.44,.32,2.02,2.30,('3f6330','4a7038','365628','557c40'),OAKD,3,11,True)
 lathe_dir('W',OAKD,[(0,0),(.20,0),(.21,.03),(.16,.06),(0,.07)],(0,-.10,1.90),(0,-1,0),20);star8(0,-.19,1.90,.16)
 for i,(x,z,a,b) in enumerate(((-.76,1.42,.36,.50),(-.32,1.50,.32,.40),(.10,1.38,.38,.54),(.54,1.52,.30,.36),(.86,1.36,.28,.44),(-.70,.94,.32,.32),(-.28,.98,.30,.36),(.56,1.02,.34,.40),(.14,.86,.28,.26))):
  sheet(x,-.085,z,a,b,rot=(-.05,.04,.0,-.06,.05)[i%5],seal=('a8322a','2f6b3a')[i%2],lines=i not in (0,2))
  if i in (0,2):lathe_dir('N','6d5842',[(0,0),(.075,0),(.07,.008),(0,.010)],(x,-.12,z+.07),(0,-1,0),12);slab('N','6d5842',x,-.123,z-.045,.19,.008,.09,.003)   # a wanted face
 hangcloth(-W/2-.02,-.12,1.80,.26,.62,GREEN,hem=gold,tail='swallow',nx=6,ny=6,emb=lambda a,y,q:star8(a,y-.004,q+.05,.09));lantern(W/2+.02,-.34,1.78,.80,(0,-.24));place('board',0,0,W+.2,.86)
def cards():
 """the card keeper's desk: sloped top with an open album, card drawers, a glass case of sealed cards"""
 W,D,H=1.30,.76,.86;chestwork(W,D,H,n=2);boards_top(-W/2-.05,W/2+.05,-D/2-.05,D/2+.05,H+.02,4,.07);z=H+.058
 for i in range(2):
  for j in range(2):slab('W',OAKL,-W/4+i*W/2,-D/2-.02,.32+j*.30,W/2-.18,.05,.24,.018);ball('N',gold,-W/4+i*W/2,-D/2-.06,.32+j*.30,.024)
 openbook(-.24,-.06,z,.95)
 for k in (-1,1):
  for i in range(2):
   for j in range(2):slab('N',('a83a32','35607a','c98a2e','6d8a4a')[i*2+j],-.24+k*(.09+.11*i),-.14+.17*j,z+.078,.075,.115,.006,.002)
 slab('W',OAKD,.36,.12,z+.02,.42,.34,.04,.012);[slab('W',OAKL,.36+a*.19,.12+b*.15,z+.20,.03,.03,.34,.008) for a in (-1,1) for b in (-1,1)];slab('W',OAKD,.36,.12,z+.38,.44,.36,.035,.012)
 for i,c in enumerate(('7a4a8a','2f6b3a','b08a2a')):slab('N',c,.25+i*.11,.12+.02*(i%2),z+.17,.085,.012,.20,.004,.15*(i-1));slab('N',gold,.25+i*.11,.108+.02*(i%2),z+.17,.045,.010,.05,.003,.15*(i-1))
 quill(.18,-.24,z);candle(-.56,.24,z,.20,.028);lamps.append((-.56,.24,z+.28))
 for j in range(7):slab('P',('efe2c2','a83a32')[j%2],.46+rr(-.006,.006),-.22,z+.006+j*.010,.11,.16,.009,.003,rr(-.05,.05))
 place('desk',0,0,W+.1,D+.12)
def bookcase():
 W,D,H=2.50,.52,2.35;slab('W',OAKD,0,D/2-.03,H/2,W-.06,.05,H-.05,.01);g=R.Random(3)
 for k in (-1,0,1):slab('W','74492b',k*(W/2-.05),0,H/2,.10,D,H,.022)
 for i in range(6):slab('W',OAKM,0,0,.12+i*.42,W-.06,D-.04,.055,.014)
 slab('W','74492b',0,-.02,.06,W+.08,D+.08,.12,.03);slab('W','74492b',0,-.02,H+.02,W+.14,D+.12,.12,.04);slab('W',OAKM,0,-.03,H+.10,W+.04,D+.04,.06,.025)
 for s in (-1,1):
  for r_ in range(5):
   q=s*W/4-W/4+.11;e=q+W/2-.20;z=.15+r_*.42
   if (s,r_) in ((1,2),(-1,3)):
    for i in range(4):scroll(q+.12+i*.10,-.02,z+.035+.05*(i%2),.32,.032,(0,1,0))
    lathe('N',goldd,[(0,0),(.07,0),(.02,.04),(.02,.09)],e-.22,-.04,z,12);ball('N','4f86a0',e-.22,-.04,z+.19,.105,1,14,8);tube('N',gold,[(e-.22+.125*cos(t),-.04,z+.19+.125*sin(t)) for t in np.linspace(0,tau,17)],.008,5,False);q+=.56;e-=.42
   while q<e:
    w,h=g.uniform(.045,.085),g.uniform(.24,.34)
    if g.random()<.07:q+=.05;continue
    slab('N',g.choice(('7a2f2a','35527a','4a6a3a','8a5a30','5b3f58','b08a4a','2f6b3a')),q+w/2,-.03+g.uniform(0,.03),z+h/2,w-.005,.26,h,.012);slab('N',gold,q+w/2,-.165,z+h*.74,w-.02,.012,.016,.002);q+=w
 for k in (-1,1):tube('W',OAKL,[(-W/2+.42+k*.17,-.62,.03),(-W/2+.42+k*.17,-.30,H-.12)],.028,6)   # the ladder
 for i in range(7):t=(i+.6)/7.4;tube('W','b98044',[(-W/2+.25,-.62+.32*t,.03+(H-.15)*t),(-W/2+.59,-.62+.32*t,.03+(H-.15)*t)],.020,6)
 place('bookcase',0,0,W+.1,D+.1)
def trophy():
 """trophy case: glazed doors on turned feet, cups, a shield and a ribbon"""
 W,D,H=1.14,.50,2.00
 slab('W',OAKD,0,D/2-.03,H/2+.06,W-.06,.05,H-.10,.01);slab('W','74492b',0,0,.12,W+.06,D+.06,.18,.035);slab('W','74492b',0,0,H+.02,W+.12,D+.12,.12,.04);lathe_dir('W','74492b',[(0,0),(.26,0),(.26,.07),(0,.09)],(0,-D/2+.0,H+.10),(0,-1,0),24);star8(0,-D/2-.12,H+.14,.13)
 for a in (-1,1):
  for b in (-1,1):slab('W','74492b',a*(W/2-.04),b*(D/2-.04),H/2+.05,.09,.09,H-.1,.02)
 for i in range(3):slab('W',OAKM,0,0,.24+i*.58,W-.08,D-.08,.04,.01)
 slab('W',OAKM,0,-D/2+.02,H/2+.08,.07,.05,H-.32,.014)
 for x in (-.28,.24):cup(x,.02,1.42,1.25)
 cup(-.30,.02,.84,1.0,'c4ccd2');lathe_dir('N','8f969c',[(0,.05),(.12,.035),(.19,0),(.17,-.02)],(.24,.06,1.07),(0,-1,.12),18);star8(.24,-.02,1.08,.09)
 cup(.26,.02,.26,.9);lathe_dir('N','2f5f96',[(0,0),(.11,0),(.10,.02),(0,.025)],(-.26,-.02,.50),(0,-1,.1),16);[quad('N','2f5f96',[(-.26+k*.05-.03,-.02,.42),(-.26+k*.05+.03,-.02,.42),(-.26+k*.09+.03,-.03,.27),(-.26+k*.09-.03,-.03,.27)]) for k in (-1,1)];ball('N',gold,-.26,-.05,.50,.045)
 for k in (-1,1):ball('N',gold,k*.07,-D/2-.02,1.05,.024)
 place('case',0,0,W+.1,D+.1)
def scrollrack():
 W,D,H=.92,.40,1.55;slab('W',OAKD,0,D/2-.03,H/2,W-.04,.04,H-.04,.01)
 for i in range(4):slab('W','74492b' if i in (0,3) else OAKM,-W/2+.03+i*(W-.06)/3,0,H/2,.06,D,H,.014)
 for i in range(5):slab('W',OAKM,0,0,.10+i*.34,W,D,.05,.012)
 slab('W','74492b',0,0,.05,W+.06,D+.06,.10,.025);slab('W','74492b',0,-.01,H+.02,W+.10,D+.08,.09,.03);finial_(0,0,H+.06,.55)
 for i in range(3):
  for j in range(4):
   for k in range(3 if (i+j)%3 else 2):scroll(-W/3+i*W/3+(-.07+.07*k)*.95,-.06,.165+j*.34+(.055 if k==1 else 0),.34,.034,(0,1,0),('e2cb98','d8bd84','ead9b2')[k],('a8322a','2f6b3a','2f5f96')[(i+j)%3])
 place('rack',0,0,W+.08,D+.08)
def bookstack():
 z=0
 for i,(c,w,d,h,r) in enumerate((('35527a',.62,.46,.13,.05),('7a2f2a',.58,.43,.12,-.10),('4a6a3a',.54,.40,.12,.08))):
  slab('N',c,0,0,z+.012,w,d,.024,.008,r);slab('P','e6d8b4',.01,0,z+h/2,w-.04,d-.03,h-.03,.01,r);slab('N',c,0,0,z+h-.012,w,d,.024,.008,r);slab('N',c,-w/2*cos(r),-w/2*sin(r),z+h/2,.03,d,h,.012,r);z+=h
 scroll(.10,-.04,z+.045,.46,.045,(.8,.5,0));place('books',0,0,.66,.52)
def leather(P,c,nu,nv,btn=()):
 grid('N',lambda u,v:shade(c,.90+.16*sin(pi*v)*sin(pi*u)),P,nu,nv,two=True)
 for u,v in btn:x,y,z=P(u,v);ball('N',shade(c,.6),x,y-.004,z,.016,1,6,3)
def armchair():
 """wing chair in oxblood leather, footstool, a small round table with tea and a book"""
 c='8c2f2c';x0=-.38
 slab('N',c,x0,-.02,.30,.78,.76,.22,.06);slab('N',shade(c,1.10),x0,-.08,.46,.58,.62,.15,.065)
 for k in (-1,1):
  slab('N',c,x0+k*.38,-.04,.42,.17,.72,.44,.07);lathe_dir('N',shade(c,1.08),[(0,0),(.09,.01),(.10,.05),(.10,.70),(.09,.74),(0,.75)],(x0+k*.38,-.42,.66),(0,1,0),12);lathe_dir('N',gold,[(.05,0),(.055,.01),(0,.02)],(x0+k*.38,-.425,.66),(0,-1,0),10)
  slab('N',c,x0+k*.36,.26,.92,.12,.26,.52,.055)
  for y in (-.32,.30):lathe('W',OAKD,[(.03,0),(.045,.03),(.03,.07),(.05,.14),(.05,.20)],x0+k*.32,y,0,10)
 leather(lambda u,v:(x0+(u-.5)*.70,.26+.10*v-.055*sin(pi*u)*sin(pi*min(1,v*1.02))+.012*cos(u*tau*3)*cos(v*tau*2),.50+(.66+.10*sin(pi*u))*v),c,18,14,[((i+.5+(j%2)*.5)/4,.28+j*.2) for j in range(4) for i in range(4 if j%2==0 else 3)]);slab('N',c,x0,.40,.78,.72,.12,.74,.05)
 slab('N',GREEN,x0,.14,.68,.34,.11,.30,.05,.12)
 slab('N',c,x0,-.78,.32,.52,.36,.18,.07);[lathe('W',OAKD,[(.025,0),(.04,.04),(.03,.09),(.045,.24)],x0+a*.19,-.78+b*.12,0,9) for a in (-1,1) for b in (-1,1)]
 for i in range(11):ball('N',gold,x0-.24+i*.048,-.965,.265,.010,1,5,3)
 lathe('W',OAKM,[(0,.60),(.28,.60),(.30,.62),(.29,.645),(0,.65)],.48,-.10,0,22);lathe('W',OAKD,[(.10,.06),(.045,.14),(.06,.28),(.035,.42),(.10,.60)],.48,-.10,0,12)
 for i in range(3):a=i*tau/3+.4;tube('W',OAKD,[(.48+.05*cos(a),-.10+.05*sin(a),.12),(.48+.16*cos(a),-.10+.16*sin(a),.08),(.48+.24*cos(a),-.10+.24*sin(a),.02)],.026,7)
 lathe('N','efe6d0',[(0,0),(.09,.012),(.095,.018)],.40,-.16,.652,14);lathe('N','efe6d0',[(.03,.015),(.055,.05),(.06,.09),(.05,.09),(0,.075)],.40,-.16,.652,14);slab('N','35527a',.58,-.02,.68,.18,.24,.05,.012,.3)
 place('chair',0,-.18,1.75,1.5)
def firetools():
 lathe('N',ironc,[(.16,0),(.17,.02),(.05,.05),(.022,.08),(.018,1.02),(.03,1.04),(.02,1.08)],0,0,0,14);tube('N',ironc,[(.045*cos(t),0,1.12+.045*sin(t)) for t in np.linspace(0,tau,13)],.012,5,False);tube('N',ironc,[(-.17,0,.92),(0,0,.96),(.17,0,.92)],.013,5);tube('N',ironc,[(0,-.17,.92),(0,0,.96),(0,.17,.92)],.013,5)
 for (x,y),k in zip(((.17,0),(-.17,0),(0,-.17),(0,.17)),range(4)):
  tube('N','5b5356',[(x,y,.93),(x,y,.24)],.011,6);ball('N',goldd,x,y,.96,.024,1,8,4)
  if k==0:slab('N','5b5356',x,y,.17,.13,.03,.18,.010)
  elif k==1:lathe('P','a8803c',[(.02,.26),(.045,.20),(.075,.06),(0,.05)],x,y,0,10)
  elif k==2:tube('N','5b5356',[(x,y,.24),(x,y,.16),(x+.05,y,.13)],.012,5)
 place('tools',0,0,.40,.40)
def candlestand():
 for a in (0,pi/2):slab('W',OAKD,0,0,.06,.72,.13,.12,.035,a)
 slab('W','74492b',0,0,.48,.15,.15,.80,.03);slab('N',ironc,0,0,.20,.19,.19,.07,.012);slab('N',ironc,0,0,.84,.19,.19,.06,.012)
 for i in range(4):a=i*tau/4+pi/4;tube('N',ironc,[(.07*cos(a),.07*sin(a),.80),(.22*cos(a),.22*sin(a),.84),(.30*cos(a),.30*sin(a),.98)],.018,6)
 lathe('N',ironc,[(0,.92),(.36,.95),(.40,.98),(.41,1.06),(.38,1.06),(.36,1.00),(0,.98)],n=24)
 for i in range(12):a=i*tau/12;ball('N','6a6264',.41*cos(a),.41*sin(a),1.02,.014,1,5,3)
 for i in range(9):a=i*tau/9;candle(.27*cos(a),.27*sin(a),.99,.12+.05*(i%3),.030)
 for i in range(3):a=i*tau/3+.5;candle(.10*cos(a),.10*sin(a),.99,.24+.04*i,.034)
 lamps.append((0,0,1.34));place('candles',0,0,.82,.82)
def mug(x,y,z,c='9a6431'):
 lathe('W',c,[(0,0),(.05,0),(.055,.02),(.050,.13),(.042,.13),(.040,.10),(0,.10)],x,y,z,12);tube('N',ironc,[(x+.053*cos(a),y+.053*sin(a),z+.03) for a in np.linspace(0,tau,13)],.006,4,False);tube('W',c,[(x+.05,y,z+.11),(x+.095,y,z+.09),(x+.05,y,z+.03)],.010,5);lathe('N','f3ead6',[(.040,.105),(.036,.135),(0,.145)],x,y,z,10)
def partytable():
 """the long table laid for a party: bread, stew, mugs, a route sketch, the big lantern"""
 W,D,H=2.20,.84,.76;boards_top(-W/2,W/2,-D/2,D/2,H,4,.08);z=H+.042
 for k in (-1,1):
  for s in (-1,1):beam3((k*(W/2-.34),s*.36,.02),(k*(W/2-.34),s*.20,H-.05),.12,.11,'74492b')
  slab('W','74492b',k*(W/2-.34),0,H-.09,.13,D-.16,.10,.025);slab('W',OAKM,k*(W/2-.34),0,.26,.09,.60,.09,.02)
 slab('W',OAKM,0,0,.26,W-.70,.09,.10,.02);slab('N',ironc,0,0,z+.012,.32,.32,.024,.008)
 for a in (-1,1):
  for b in (-1,1):slab('N',ironc,a*.11,b*.11,z+.18,.030,.030,.30,.006)
 lathe('G','ffdf68',[(.09,.03),(.10,.12),(.09,.30)],0,0,z,8);slab('N','4a4244',0,0,z+.34,.30,.30,.04,.012);lathe('N','4a4244',[(.17,.36),(.06,.46),(.05,.50),(0,.50)],0,0,z,4,1,1,pi/4);tube('N',ironc,[(.06*cos(t),0,z+.55+.06*sin(t)) for t in np.linspace(0,tau,13)],.012,5,False);lamps.append((0,0,z+.2))
 for x,y in ((-.82,-.24),(-.50,.26),(.46,-.26),(.84,.22)):mug(x,y,z)
 for x,y,c in ((-.72,.10,'a8763c'),(.56,.12,'8a4a2a')):lathe('W','8a5a30',[(0,0),(.07,0),(.13,.05),(.14,.07),(.12,.07),(0,.045)],x,y,z,16);mound_heap(x,y,z+.045,.10,.03,c,14,.018)
 lathe('P','c98f4a',[(0,0),(.10,.01),(.115,.05),(.08,.10),(0,.115)],-.36,-.20,z,14,1.35);slab('P','ead9b2',.30,-.02,z+.006,.34,.26,.010,.004,.25);tube('N','a8322a',[(.18,-.06,z+.014),(.28,.02,z+.014),(.40,.02,z+.014)],.005,4,False)
 place('table',0,0,W,D)
def bench2():
 W,D,H=2.10,.36,.46;boards_top(-W/2,W/2,-D/2,D/2,H,2,.07)
 for k in (-1,1):slab('W','74492b',k*(W/2-.24),0,H/2-.02,.10,D-.06,H-.06,.03);slab('W',OAKD,k*(W/2-.24),0,.05,.14,D+.04,.10,.03)
 slab('W',OAKM,0,0,.22,W-.50,.07,.11,.018);place('bench',0,0,W,D)
def gametable():
 W,D,H=1.55,.82,.74;boards_top(-W/2,W/2,-D/2,D/2,H,4,.07);z=H+.036
 for k in (-1,1):slab('W','74492b',k*(W/2-.20),0,H/2,.13,.30,H-.06,.03);slab('W',OAKD,k*(W/2-.20),0,.06,.17,D-.10,.12,.035);slab('W','74492b',k*(W/2-.20),0,H-.09,.14,D-.12,.09,.02)
 slab('W',OAKM,0,0,.30,W-.44,.08,.11,.02);slab('W',OAKD,-.36,0,z+.015,.56,.56,.03,.010)
 for i in range(8):
  for j in range(8):x,y=-.36-.245+(i+.5)*.06125,-.245+(j+.5)*.06125;quad('N',('ead9b2','5b3a22')[(i+j)%2],[(x-.0306,y-.0306,z+.0312),(x+.0306,y-.0306,z+.0312),(x+.0306,y+.0306,z+.0312),(x-.0306,y+.0306,z+.0312)])
 g=R.Random(8)
 for i in range(8):
  for j in (0,1,2,5,6,7):
   if g.random()<(.35 if j in (2,5) else .8):x,y=-.36-.245+(i+.5)*.06125,-.245+(j+.5)*.06125;h=.05+.03*(j in (0,7));lathe('N','f0e2c0' if j<4 else '3a2418',[(.020,0),(.020,.010),(.010,.02),(.009,h*.6),(.017,h*.8),(0,h)],x,y,z+.031,8)
 grid('P',lambda u,v:shade('8c3a34',.95+.06*sin(u*30)),lambda u,v:(.20+.42*u,-D/2-.06+(D+.12)*v,z+.008-(.16*max(0,abs(v-.5)-.46)/.04 if abs(v-.5)>.46 else 0)),8,24,two=True)
 for i in range(5):slab('P','efe2c2',.30+.055*i,-.16+.02*abs(i-2),z+.016+.002*i,.075,.11,.006,.002,.18*(2-i))
 for x,y in ((.34,.10),(.42,.16)):slab('N','f3ead6',x,y,z+.036,.05,.05,.05,.010,.4)
 for i in range(8):lathe('N',gold,[(0,0),(.024,0),(.024,.007),(0,.007)],.52+.03*(i%3),.18-.035*(i//3),z+.012+.006*(i%2),10)
 mug(-.0,.30,z);place('table',0,0,W,D)
def bar():
 """the bar: brass rail and foot rail, polished top, taps, bottles, a tray"""
 W,D,H=2.60,.74,1.04;chestwork(W,D,H,'7d5029',4);boards_top(-W/2-.09,W/2+.09,-D/2-.11,D/2+.07,H+.02,4,.08,['9c5f33','a86a3a','955a30']);z=H+.062
 tube('N',gold,[(-W/2-.05,-D/2-.13,H-.02),(W/2+.05,-D/2-.13,H-.02)],.022,8);tube('N',gold,[(-W/2+.05,-D/2-.20,.20),(W/2-.05,-D/2-.20,.20)],.024,8)
 for i in range(4):x=-W/2+.14+i*(W-.28)/3;tube('N',goldd,[(x,-D/2-.0,.26),(x,-D/2-.20,.20)],.018,6);ball('N',gold,x,-D/2-.20,.20,.036)
 lathe_dir('N',gold,[(0,0),(.06,.01),(.065,.05),(.065,.50),(.06,.54),(0,.55)],(.12,.12,z+.34),(1,0,0),12)
 for x in (.20,.59):lathe('N',goldd,[(.06,0),(.05,.03),(.03,.06),(.03,.30)],x,.12,z,10)
 for x in (.26,.40,.54):tube('N',goldd,[(x,.06,z+.32),(x,-.02,z+.30),(x,-.03,z+.22)],.013,6);lathe('W','6b2a22',[(.012,0),(.020,.03),(.026,.12),(0,.15)],x,.10,z+.39,8)
 for i,(x,h,c) in enumerate(((-1.12,.32,'3f6b3a'),(-1.00,.28,'7a3a24'),(-.88,.34,'3a5a7a'),(-.77,.27,'8a6a24'))):lathe('N',c,[(0,0),(.045,0),(.048,.02),(.048,h*.55),(.018,h*.74),(.018,h*.95),(.022,h),(0,h)],x,.18,z,12);slab('P','ead9b2',x,.132,z+h*.32,.05,.010,.07,.003)
 lathe('N',goldd,[(0,0),(.20,.005),(.215,.025),(.20,.025),(0,.014)],-.42,-.10,z,20)
 for a in (0,2.1,4.2):mug(-.42+.10*cos(a),-.10+.10*sin(a),z+.014)
 mug(.92,-.16,z);place('counter',0,0,W+.18,D+.2)
def barstool():
 lathe('N','9c332e',[(0,.72),(.19,.72),(.215,.75),(.21,.79),(.15,.815),(0,.82)],n=18);lathe('W',OAKD,[(0,.66),(.19,.66),(.20,.70),(.19,.725),(0,.725)],n=18)
 for i in range(14):a=i*tau/14;ball('N',gold,.205*cos(a),.205*sin(a),.735,.011,1,5,3)
 for i in range(4):a=i*tau/4+pi/4;tube('W','74492b',[(.12*cos(a),.12*sin(a),.68),(.21*cos(a),.21*sin(a),.0)],[.030,.034],8)
 tube('N',ironc,[(.195*cos(a),.195*sin(a),.26) for a in np.linspace(0,tau,25)],.016,6,False);place('stool',0,0,.46,.46)
def barrelrack():
 W,D=1.40,.72
 for k in (-1,1):
  for s in (-1,1):slab('W','74492b',k*W/2,s*D/2,.72,.12,.12,1.44,.028)
  for z in (.14,.80,1.38):slab('W',OAKM,k*W/2,0,z,.10,D,.11,.022)
 for s in (-1,1):
  for z in (.14,.80):slab('W',OAKM,0,s*(D/2-.02),z,W,.10,.11,.022)
 for i in (0,1):
  for j in (0,1):wbarrel(-.33+i*.66,0,.47+j*.66,.29,.72,(0,-1),tap=True)
 place('barrels',0,0,W+.14,D+.14)
def keg():
 for a in (0,pi/2):slab('W',OAKD,0,0,.05,.62,.14,.10,.03,a)
 wbarrel(0,0,.10,.38,.98);lathe_dir('W','b98044',[(.045,0),(.04,.12),(.055,.13),(.055,.18),(0,.19)],(0,-.33,.32),(0,-1,0),9);tube('W',OAKL,[(0,-.46,.32),(0,-.46,.43)],.020,6);mug(.10,-.02,1.08);place('keg',0,0,.80,.80)
def gearbench():
 """the outfitting bench: pack, bedroll, rope, boots, a map case"""
 W,D,H=1.70,.56,.48;boards_top(-W/2,W/2,-D/2,D/2,H,3,.07);z=H+.036
 for a in (-1,1):
  for b in (-1,1):slab('W','74492b',a*(W/2-.10),b*(D/2-.08),H/2,.12,.12,H-.04,.028)
  slab('W',OAKM,a*(W/2-.10),0,.16,.08,D-.16,.09,.02)
 slab('W',OAKM,0,0,.16,W-.2,.08,.09,.02)
 slab('N','7a4a2c',-.56,.04,z+.22,.42,.27,.44,.08);slab('N','8c5634',-.56,-.06,z+.34,.40,.16,.22,.06);slab('N','8c5634',-.56,-.13,z+.13,.28,.10,.17,.04);[slab('N','4a2c1a',-.56+k*.11,-.15,z+.25,.035,.03,.30,.008) for k in (-1,1)];[slab('N',gold,-.56+k*.11,-.17,z+.22,.045,.015,.04,.005) for k in (-1,1)]
 lathe_dir('P',lambda u,v:shade('4f6b3a',.92+.10*sin(u*tau*3)),[(0,.012),(.06,0),(.065,.012),(.115,0),(.12,.02),(.12,.44),(.115,.46),(0,.45)],(-.79,.06,z+.56),(1,0,0),16);[lathe_dir('N','4a2c1a',[(.124,q),(.127,q+.015),(.124,q+.03)],(-.79,.06,z+.56),(1,0,0),16) for q in (.10,.32)]
 for i in range(5):tube('P',shade('c8a468',.92+.04*(i%3)),[((.15-.008*i)*cos(a)-.02,(.13-.007*i)*sin(a),z+.025+i*.030) for a in np.linspace(0,tau,25)],.020,6,False)
 for k in (0,1):
  x=.36+k*.19;lathe('N','6a3f26',[(.065,.08),(.062,.18),(.070,.30),(.078,.32),(.055,.32),(0,.25)],x,.08,z,12);slab('N','6a3f26',x,-.02,z+.06,.125,.29,.10,.045);slab('N','2f1d12',x,-.02,z+.012,.13,.30,.024,.010);[tube('N','d9b878',[(x-.03,-.01-.03*j,z+.115-.012*j),(x+.03,-.01-.03*j,z+.115-.012*j)],.005,4) for j in range(3)]
 scroll(.68,.02,z+.05,.42,.050,(.25,1,0),'8c5634','d9a441');place('bench',0,0,W,D)
def armor():
 """a knight's harness on its stand, shield at the side"""
 for a in (0,pi/2):slab('W',OAKD,0,0,.05,.66,.12,.10,.03,a)
 slab('W','74492b',0,0,.70,.11,.11,1.24,.022);slab('W','74492b',0,0,1.32,.66,.09,.09,.022);st=lambda u,v:shade('a3abb2',.78+.34*abs(cos(u*tau*.5+.5)))
 lathe('N',st,[(.17,.70),(.20,.74),(.185,.86),(.235,1.06),(.245,1.20),(.21,1.34),(.11,1.41),(.09,1.42)],0,0,0,22,1.06,.78);tube('N',gold,[(0,-.165,.80),(0,-.196,1.06),(0,-.17,1.32)],.009,5,False)
 for i in range(4):lathe('N',st,[(.185+.018*i,.72-.055*i),(.205+.018*i,.66-.055*i),(.195+.018*i,.66-.055*i)],0,0,0,22,1.06,.82)
 for k in (-1,1):
  for i in range(3):lathe('N',st,[(0,.12-.05*i),(.075+.01*i,.09-.05*i),(.115,.01-.05*i),(.105,.0-.05*i)],k*.30,0,1.27,14)
  tube('N','8f969c',[(k*.35,0,1.16),(k*.37,-.02,.98),(k*.35,-.08,.82)],[.055,.062,.045],10);lathe('N','7a4a2c',[(.05,.0),(.06,.08),(.045,.13)],k*.35,-.08,.70,10)
 lathe('N',st,[(.11,1.44),(.125,1.48),(.135,1.62),(.12,1.74),(.07,1.81),(0,1.83)],0,0,0,20,1,1.1);slab('N','2a2628',0,-.140,1.635,.17,.03,.022,.006);slab('N','8f969c',0,-.148,1.56,.03,.03,.15,.008);[slab('N','2a2628',s*.045,-.140,1.54-.03*j,.05,.02,.010,.003) for s in (-1,1) for j in range(3)]
 for i in range(9):t=i/8;leafblade('8c2f2c',(0,.02+.05*t,1.82),pi/2+.3*sin(i*2),1.1-.9*t,.26,.06,.8,.2,5)
 lathe_dir('W',OAKM,[(0,.09),(.14,.07),(.27,.02),(.29,0),(.27,-.02)],(-.42,-.22,.40),(-.25,-1,.32),24);lathe_dir('N','8f969c',[(.27,.03),(.305,.0),(.275,-.03)],(-.42,-.22,.40),(-.25,-1,.32),24);lathe_dir('N',gold,[(.09,.08),(.08,.12),(0,.15)],(-.42,-.22,.40),(-.25,-1,.32),14)
 place('armor',0,0,.90,.80)
def weaponbarrel():
 wbarrel(0,0,0,.33,.74,lid=False);lathe('N','2c2018',[(.27,.60),(0,.60)],n=14)
 for i,(a,r,L) in enumerate(((.3,.14,.9),(1.6,.16,.8),(2.8,.13,.95),(4.0,.15,.85))):x,y=r*cos(a),r*sin(a);sword(x*1.25,y*1.25,1.02+.05*i,.55,(-x*.5,-y*.5,-1),(cos(a+1),sin(a+1),0),guard=(gold,'8f969c')[i%2])
 for a,h in ((.9,1.65),(3.4,1.5)):x,y=.12*cos(a),.12*sin(a);tube('W',OAKL,[(x,y,.5),(x*1.9,y*1.9,h)],.016,6);lathe('N','b9c0c6',[(.016,0),(.045,.06),(.02,.17),(0,.24)],x*1.9,y*1.9,h,6)
 tube('W','a87040',[(.24+.10*sin(pi*t),.05,.58+.95*t) for t in np.linspace(0,1,11)],[.010]+[.017]*9+[.010],6);tube('N','efe6d0',[(.24,.05,.58),(.24,.05,1.53)],.004,4,False)
 for i in range(6):a=5.0+.12*i;x,y=.20*cos(a),.20*sin(a);tube('W','c9a86a',[(x*.9,y*.9,.5),(x*1.15,y*1.15,1.08)],.007,5);[quad('N',('a83a32','efe6d0')[i%2],[(x*1.13,y*1.13,1.0),(x*1.13+.03*cos(b),y*1.13+.03*sin(b),1.02),(x*1.15+.03*cos(b),y*1.15+.03*sin(b),1.09),(x*1.15,y*1.15,1.09)]) for b in (0,pi/2,pi,3*pi/2)]
 place('barrel',0,0,.72,.72)
def bannerstand():
 lathe('W',OAKD,[(0,0),(.26,0),(.27,.04),(.20,.08),(.09,.12),(.05,.20)],n=22);lathe('N',goldd,[(.275,.02),(.285,.035),(.27,.05)],n=22);lathe('W',OAKM,[(.030,.16),(.030,2.10)],n=10);lathe('N',gold,[(.05,2.06),(.055,2.10),(.025,2.14),(.05,2.20),(.055,2.26),(.0,2.44)],n=8)
 tube('W',OAKD,[(-.36,-.05,1.98),(.36,-.05,1.98)],.024,8);[ball('N',gold,k*.38,-.05,1.98,.042) for k in (-1,1)];[(tube('N',gold,[(k*.33,-.06,1.96),(k*.33,-.07,1.72)],.009,5),lathe('P',gold,[(.012,0),(.03,-.03),(.026,-.12),(0,-.12)],k*.33,-.07,1.72,8)) for k in (-1,1)]
 hangcloth(0,-.075,1.96,.56,1.22,GREEN,hem=gold,tail='swallow',nx=10,ny=10,thick=.02,emb=lambda a,y,q:WALLS.crossed(a,y-.01,q+.10,.60));place('banner',0,0,.56,.56)
def statue():
 """the founder in pale stone: robe, sheaf and bowl, on a carved plinth"""
 c='e0d6c0';slab('S','cfc3ab',0,0,.06,.74,.74,.12,.03);slab('S','d8ccb4',0,0,.34,.60,.60,.46,.02);slab('S','cfc3ab',0,0,.60,.70,.70,.10,.035);star8(0,-.31,.36,.13)
 lathe('N',lambda u,v:shade(c,.84+.20*abs(sin(u*tau*4.5))*(1-v*.6)+.04*v),[(.24,0),(.25,.03),(.215,.25),(.18,.50),(.155,.66),(.165,.78),(.18,.92),(.15,1.02),(.06,1.08),(.05,1.13)],0,0,.65,36,1,.84)
 ball('N',c,0,-.01,1.88,.095,1.18,16,9);lathe('N',shade(c,.90),[(.115,-.16),(.125,-.02),(.115,.08),(.07,.13),(0,.14)],0,.025,1.88,16)
 for k in (-1,1):tube('N',shade(c,.97),[(k*.17,0,1.58),(k*.25,-.06,1.38),(k*.17,-.19,1.32)],[.062,.052,.034],10);ball('N',c,k*.15,-.21,1.33,.036,1,8,5)
 lathe('N',shade(c,.95),[(0,0),(.05,.01),(.10,.06),(.09,.07),(0,.05)],.15,-.23,1.35,14);[ball('N',shade(c,1.02),.15+.04*cos(i*2.1),-.23+.04*sin(i*2.1),1.425,.028,1,7,4) for i in range(4)]
 for i in range(11):a=-1.3+.26*i;p=(-.15,-.23,1.22);q=(-.17+.13*sin(a),-.25-.02*(i%3),1.62+.07*cos(a));tube('N',shade(c,.92),[p,(-.155,-.23,1.36),q],.008,5);lathe_dir('N',shade(c,1.0),[(0,0),(.018,.03),(.014,.08),(0,.12)],q,(sin(a)*.5,-.1,1),6)
 place('statue',0,0,.74,.74)
def fern():
 lathe('N',lambda u,v:shade('e6dcc4',.82+.22*v),[(0,0),(.15,0),(.17,.03),(.24,.18),(.25,.28),(.22,.38),(.25,.40),(.255,.44),(.21,.44),(.20,.38)],n=24);lathe('N','33241a',[(.21,.40),(0,.42)],n=16);tube('N','3f6f98',[(.252*cos(a),.252*sin(a),.25+.018*sin(a*8)) for a in np.linspace(0,tau,49)],.008,4,False)
 g=R.Random(6)
 for i in range(22):
  a=i*2.39996;e=1.35-.95*(i/22);L=.50+.18*g.random();p=np.array([.05*cos(a),.05*sin(a),.42]);pts=[]
  for t in np.linspace(0,1,9):q=e-1.9*t*(.55+.45*i/22);pts.append(tuple(p));p=p+np.array([cos(a)*cos(q),sin(a)*cos(q),sin(q)])*L/8
  tube('N','5b7a34',pts,.006,4,False)
  for j,q in enumerate(pts[1:],1):
   for s in (-1,1):leafblade(g.choice(('4f7a34','5f8d3c','456c2e')),q,a+s*1.15,.10-.05*j,.135*(1-.085*j),.042,.6,.15,3)
 place('plant',0,0,.56,.56)
PARTS={'guild-hall-floor':lambda:floor(),'guild-hall-ne-low':lambda:WALLS.hall_low(LX),'guild-hall-nw-low':lambda:WALLS.hall_low(LZ),'guild-hall-sw-low':lambda:WALLS.hall_low(LX,0),'guild-hall-se-low':lambda:WALLS.hall_low(LZ),
 'guild-hall-ne-high':lambda:WALLS.hall_high(LX,6,(0,2,3,5),deco=ne,torches=(1,3,4)),'guild-hall-nw-high':lambda:(WALLS.hall_high(LZ,5,(0,1,3),deco=nw,breast=FX,torches=(2,4)),breast()),
 'guild-hall-sw-high':lambda:WALLS.hall_high(LX,6,(2,3),0,torches=(1,2,4,5)),'guild-hall-se-high':lambda:WALLS.hall_high(LZ,5,(1,3),deco=se,torches=(1,3)),
 'guild-hall-corner-low':lambda:WALLS.hall_corner(False),'guild-hall-corner-high':lambda:WALLS.hall_corner(True),
 'guild-register':register,'guild-contracts':contracts,'guild-bounty':bounty,'guild-cards':cards,'guild-fireplace':fireplace,'guild-bookcase':bookcase,'guild-trophy':trophy,'guild-scrolls':scrollrack,'guild-books':bookstack,
 'guild-armchair':armchair,'guild-firetools':firetools,'guild-candles':candlestand,'guild-table':partytable,'guild-bench':bench2,'guild-games':gametable,'guild-bar':bar,'guild-barstool':barstool,'guild-barrels':barrelrack,'guild-keg':keg,
 'guild-gear':gearbench,'guild-armor':armor,'guild-weapons':weaponbarrel,'guild-banner':bannerstand,'guild-statue':statue,'guild-fern':fern}
if __name__=='__main__':axis();PARTS[PART]();emit('inside-'+PART,'inside · '+PART)
