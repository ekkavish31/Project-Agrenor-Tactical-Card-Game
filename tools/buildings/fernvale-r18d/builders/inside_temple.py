"""The inside of Fernvale's temple of the earth at R20: a nave, 20 × 25 cells of 0.787 m, in the manner of the house outside (white marble, red dome
tiles, gold suns, portico columns) with stained glass, the altar under a gold sun and the harvest laid before the goddess.
  python3 inside_temple.py <part>      (work folder as for inside_market.py · tools/buildings/fernvale-r18d/inside-build.py calls it)
Wall frame as in inside_guild.py. The altar stands on the NE wall, the door is on the SW."""
import sys;PART=sys.argv[1]
from inside_guild import *
HALL.LX,HALL.LZ=LX,LZ=20*C_,25*C_;HALL.H=3.88
MARB=WALLS.MARB;PORPH=WALLS.PORPH;VERD=WALLS.VERD;sundisc=WALLS.sundisc;WALN=('6b4226','7a4c2c','5e3920');BLUE='2f4a7e';RED='96342c'
X=lambda u:u*C_
Y=lambda v:-(v-.5)*C_
def tile(x,y,w,d,c,g,z=.0,gap=.012):
 """polished marble tile with an eased edge"""
 e=.012;c=shade(c,g.uniform(.95,1.05));w-=gap;d-=gap;o=[(x-w/2,y-d/2),(x+w/2,y-d/2),(x+w/2,y+d/2),(x-w/2,y+d/2)];i_=[(x-w/2+e,y-d/2+e),(x+w/2-e,y-d/2+e),(x+w/2-e,y+d/2-e),(x-w/2+e,y+d/2-e)]
 quad('N',[shade(c,g.uniform(.955,1.03)) for _ in i_],[(*p,z+.020) for p in i_])
 for k in range(4):m=(k+1)%4;quad('N',shade(c,.86),[(*o[k],z),(*o[m],z),(*i_[m],z+.020),(*i_[k],z+.020)])
def ringfloor(cx,cy,r0,r1,c,z,n=48):grid('N',c,lambda u,v:(cx+(r1+(r0-r1)*v)*cos(u*tau),cy+(r1+(r0-r1)*v)*sin(u*tau),z),n,1)
def floor():
 """pale and honey marble in a chequer, red key stones at the crossings, a dark border; the sun in stone before the altar; a blue runner"""
 g=R.Random(9);quad('N','8f8370',[(-LX/2,-LZ/2,.004),(LX/2,-LZ/2,.004),(LX/2,LZ/2,.004),(-LX/2,LZ/2,.004)])
 b=.42;nx,ny=16,21;w,d=(LX-2*b)/nx,(LZ-2*b)/ny
 for i in range(nx):
  for j in range(ny):tile(-LX/2+b+(i+.5)*w,-LZ/2+b+(j+.5)*d,w,d,('d2c4a8','b0946a')[(i+j)%2],g)
 for i in range(1,nx):
  for j in range(1,ny):
   if (i+j)%2:x,y=-LX/2+b+i*w,-LZ/2+b+j*d;q=.115;quad('S',PORPH[(i+j)%3],[(x,y-q,.0235),(x+q,y,.0235),(x,y+q,.0235),(x-q,y,.0235)])
 for k in (-1,1):
  for i in range(18):tile(-LX/2+(i+.5)*LX/18,k*(LZ/2-b/2),LX/18,b,VERD[i%3],g)
  for j in range(22):tile(k*(LX/2-b/2),-LZ/2+b+(j+.5)*(LZ-2*b)/22,b,(LZ-2*b)/22,VERD[j%3],g)
 cx,cy=0,Y(-5.6)   # the sun
 for r0,r1,c in ((1.30,1.46,PORPH[0]),(1.24,1.30,gold),(0,1.24,'dccdb0')):ringfloor(cx,cy,r0,r1,c,.044+.002*(r0<1))
 for i in range(16):
  a=i*tau/16;L=(1.18,.90)[i%2];n=(-sin(a),cos(a));p=(cx+.44*cos(a),cy+.44*sin(a));q=.115
  for k in (-1,1):quad('S',('d9a441','b8862f')[k>0],[(p[0],p[1],.050),(p[0]+k*n[0]*q,p[1]+k*n[1]*q,.050),(cx+L*cos(a),cy+L*sin(a),.050)][::-k])
 ringfloor(cx,cy,.36,.44,PORPH[1],.052);ringfloor(cx,cy,0,.36,'e2b048',.052)
 y0,y1=Y(12.2),cy-1.56;W=1.55   # the runner: blue with a gold border of wheat ears
 grid('N',lambda u,v:shade(gold if abs(u-.5)>.455 or .385<abs(u-.5)<.40 else BLUE if abs(u-.5)<.385 else '263c68',.95+.05*sin(u*60)*sin(v*400)),lambda u,v:((u-.5)*W,y0+(y1-y0)*v,.038+.003*sin(v*40)),40,60)
 m=round((y1-y0)/.62)
 for i in range(m):
  y=y0+(i+.5)*(y1-y0)/m
  star8_flat(0,y,.045,.17)
  for k in (-1,1):q=.055;x=k*.36;yy=y+(y1-y0)/m/2;quad('N',gold,[(x,yy-q*1.7,.045),(x+q,yy,.045),(x,yy+q*1.7,.045),(x-q,yy,.045)])
 for i in range(30):x=-W/2+(i+.5)*W/30;tube('N','e2cfa4',[(x,y0,.035),(x+rr(-.01,.01),y0-.10,.030)],.009,4)
def star8_flat(x,y,z,s):
 for i in range(8):a=i*tau/8;n=(-sin(a),cos(a));quad('N',gold,[(x,y,z),(x+.35*s*cos(a)-.18*s*n[0],y+.35*s*sin(a)-.18*s*n[1],z),(x+s*cos(a),y+s*sin(a),z),(x+.35*s*cos(a)+.18*s*n[0],y+.35*s*sin(a)+.18*s*n[1],z)])
def scale(n0,s,z0=0):
 for i in range(n0,len(V)):x,y,z=V[i];V[i]=(x*s,y*s,z0+(z-z0)*s)
def shift(n0,dx,dy,dz=0):
 for i in range(n0,len(V)):x,y,z=V[i];V[i]=(x+dx,y+dy,z+dz)
def ear(x,y,z,h,lean=(0,0),c='e0b040'):
 """an ear of wheat on its stalk"""
 t=(x+lean[0],y+lean[1],z+h);tube('N','c79a3a',[(x,y,z),(x+lean[0]*.45,y+lean[1]*.45,z+h*.6),t],.008,4)
 lathe_dir('N',c,[(0,0),(.020,.025),(.026,.07),(.018,.13),(0,.18)],t,(lean[0]*1.6,lean[1]*1.6,h*.8),7)
def sheaf(x,y,z,h=.62,n=26,r=.16,tie=RED):
 for i in range(n):a=i*2.4;q=sqrt((i+.5)/n);ear(x+.05*q*cos(a),y+.05*q*sin(a),z+.0,h*(1-.12*q),(r*q*cos(a),r*q*sin(a)),pick(('e0b040','d3a035','ebc25a')))
 lathe('N',tie,[(.075,-.03),(.085,0),(.075,.03)],x,y,z+h*.34,14)
def altar():
 """marble table on two steps: gold sun and wheat on the front, white cloth with a red fall, candles, the book, bread and a sheaf"""
 for w,d,h,z,c in ((4.1,1.75,.12,.06,MARB[1]),(3.7,1.40,.12,.18,MARB[0])):slab('S',c,0,-.02,z,w,d,h,.035);slab('N',gold,0,-.02-d/2+.0,z+.02,w-.10,.03,.025,.008)
 W,D,z0=3.0,.86,.24;slab('S',MARB[2],0,0,z0+.07,W+.12,D+.12,.14,.04);slab('S',MARB[0],0,0,z0+.44,W-.10,D-.10,.66,.02);slab('S',MARB[2],0,0,z0+.82,W+.16,D+.16,.12,.045)
 for k in (-1,1):
  for j in (-1,1):lathe('S',MARB[2],[(.10,0),(.085,.05),(.075,.10),(.070,.50),(.085,.56),(.10,.62)],k*(W/2-.10),j*(D/2-.08),z0+.14,14);lathe('N',gold,[(.074,-.02),(.088,0),(.074,.02)],k*(W/2-.10),j*(D/2-.08),z0+.66,14)
 for s in (-1,1):
  for q in (-1,1):slab('S',PORPH[1],q*.90,s*(D/2-.045),z0+.45,.78,.05,.42,.02)
 sundisc(0,-D/2+.03,z0+.45,.27,gold,16)
 for q in (-1,1):
  for i in range(5):a=(i-2)*.24;lathe_dir('N',gold,[(0,0),(.022,.03),(.026,.08),(0,.17)],(q*.90+.30*sin(a),-D/2-.03,z0+.42+.10*cos(a)),(sin(a),0,1),7);tube('N',goldd,[(q*.90,-D/2-.03,z0+.27),(q*.90+.30*sin(a),-D/2-.03,z0+.43+.10*cos(a))],.008,4)
 z=z0+.885
 grid('P',lambda u,v:shade('f6f0e2',.95+.05*sin(u*70)*sin(v*30)),lambda u,v:((u-.5)*(W+.10),(v-.5)*(D+.10),z+.004),30,8)
 def fall(x0,x1,h,c,y,tip=0):
  grid('N',lambda u,v:shade(gold if v>.90 else c,.92+.10*sin(u*26)),lambda u,v:(x0+(x1-x0)*u,y-.012*sin(u*26)*v,z+.006-(h+tip*(1-abs(2*u-1)))*v),26,8,two=True)
 fall(-W/2-.05,W/2+.05,.13,'f6f0e2',-D/2-.10);fall(-.30,.30,.34,RED,-D/2-.125,.10)
 grid('N',lambda u,v:shade(gold if abs(u-.5)>.43 else RED,.95+.05*sin(v*40)),lambda u,v:((u-.5)*.60,-D/2-.12+(D+.14)*v,z+.012),16,10)
 z+=.016;slab('N',goldd,0,-.12,z+.03,.52,.36,.03,.01);openbook(0,-.14,z+.045,.92)
 for k in (-1,1):
  for x,h in ((.62,.34),(.92,.26),(1.22,.18)):lathe('N',gold,[(.075,0),(.08,.015),(.03,.04),(.02,.08),(.032,.12),(.018,.16),(.018,h-.05),(.05,h-.02),(.05,h)],k*x,.20,z,14);candle(k*x,.20,z+h,.18,.026)
 lamps.append((-.92,.1,z+.62));lamps.append((.92,.1,z+.62))
 lathe('N',gold,[(0,.10),(.05,.10),(.02,.05),(.07,0),(.075,.01),(.03,.05),(.03,.10),(.17,.15),(.19,.19),(.17,.19),(0,.14)],-.72,-.18,z,18)
 for i in range(3):bun(-.72+.08*cos(i*2.1),-.18+.08*sin(i*2.1),z+.20,.06)
 lathe('N',gold,[(.06,0),(.065,.012),(.018,.05),(.018,.12),(.06,.17),(.075,.27),(.065,.27),(0,.20)],.52,-.20,z,16)   # chalice
 n0=len(V);sheaf(0,0,0,.50,22,.10);
 for i in range(n0,len(V)):x,y,q=V[i];V[i]=(1.05+q*.9-.22,-.18+y,z+.07+x*.8)
 place('altar',0,-.02,4.1,1.75)
def goddess():
 """the lady of the earth in white marble on a tall plinth: a sheaf on her arm, a bowl held out, a gold wreath and a sun behind her"""
 slab('S',MARB[1],0,0,.08,1.30,1.10,.16,.04);slab('S',MARB[2],0,0,.22,1.14,.96,.12,.035);slab('S',PORPH[0],0,0,.62,.92,.76,.72,.02);slab('S',MARB[2],0,0,1.02,1.12,.94,.12,.04)
 for k in (-1,1):slab('S',MARB[0],k*.44,-.35,.62,.10,.12,.70,.03)
 slab('N',gold,0,-.385,.62,.62,.03,.44,.015);slab('S',MARB[0],0,-.395,.62,.56,.03,.38,.015);[ear(.07*i,-.42,.46,.18,(.035*i,0)) for i in range(-2,3)]
 n0=len(V);c='dccfb6'
 lathe('N',lambda u,v:shade(c,.86+.18*abs(sin(u*tau*5.5))*(1-v*.6)+.03*v),[(.27,0),(.28,.03),(.235,.25),(.19,.50),(.150,.68),(.165,.78),(.18,.92),(.15,1.02),(.06,1.08),(.05,1.13)],0,0,0,48,1,.84)
 lathe('N',shade(c,.93),[(.30,.02),(.27,.30),(.225,.62),(.215,.92),(.17,1.05)],0,.055,0,30,1,.70)
 lathe('N',gold,[(.156,.66),(.170,.69),(.156,.72)],0,0,0,24,1,.86)
 ball('N',c,0,-.01,1.23,.095,1.18,16,9);lathe('N',shade(c,.88),[(.13,-.34),(.135,-.10),(.112,.06),(.075,.12),(0,.135)],0,.065,1.23,20)
 ball('N',c,0,-.103,1.215,.018,1.3,8,5)
 for k in (-1,1):ball('N',shade(c,.62),k*.034,-.094,1.245,.011,.6,7,4)
 ball('N',shade(c,.72),0,-.097,1.178,.014,.4,7,4)
 for i in range(18):a=i*tau/18;leafblade(('e6bb5c','d9a441')[i%2],(.112*cos(a),.01+.112*sin(a),1.31),a,1.1,.10,.04,.3,.2,3)
 for s,p,m,h in ((1,(.17,0,.95),(.29,-.05,.74),(.24,-.25,.72)),(-1,(-.17,0,.95),(-.26,-.05,.73),(-.12,-.20,.66))):tube('N',shade(c,.96),[p,m,h],[.066,.056,.034],10);ball('N',c,*h,.036,1,8,5)
 lathe('N',gold,[(0,0),(.05,.01),(.115,.07),(.105,.08),(0,.05)],.24,-.29,.735,18)
 for i in range(5):ball('N',('b8432f','d98a2c','7f9e36')[i%3],.24+.055*cos(i*2.1),-.29+.055*sin(i*2.1),.815,.032,1,8,5)
 for i in range(15):a=-1.2+.17*i;ear(-.10+.02*(i%3),-.21-.012*(i%4),.50,.62+.05*cos(a),(-.14+.16*sin(a),-.03+.02*(i%3)),pick(('e0b040','d3a035','ebc25a')))
 for i in range(20):   # rays behind her
  a=i*tau/20;L=.40 if i%2 else .31;lathe_dir('N',gold,[(.017,0),(.012,L*.6),(0,L)],(.20*cos(a),.11,1.24+.20*sin(a)),(cos(a),0,sin(a)),6)
 tube('N',gold,[(.20*cos(t),.11,1.24+.20*sin(t)) for t in np.linspace(0,tau,29)],.014,6,False)
 scale(n0,1.30);shift(n0,0,0,1.08)
 for k in (-1,1):sheaf(k*.45,-.42,.28,.46,16,.10)
 place('statue',0,0,1.30,1.10)
def pew():
 """walnut pew: carved ends with a gold sun, blue cushions, hymn books on the rail behind"""
 W=3.05
 slab('W',WALN[1],0,-.04,.42,W,.46,.07,.022)
 for i in range(3):slab('N',shade(BLUE,1.05),(i-1)*.98,-.05,.475,.92,.40,.07,.032);[ball('N',gold,(i-1)*.98+q*.24,-.05,.512,.014,.6,7,4) for q in (-1,1)]
 for i in range(11):slab('W',pick(WALN),-W/2+.14+i*(W-.28)/10,.21,.70,(W-.2)/11-.008,.045,.50,.012)
 slab('W',WALN[2],0,.21,.97,W,.10,.08,.03);slab('W',WALN[2],0,.19,.19,W-.10,.05,.16,.012);slab('W',WALN[0],0,.33,.72,W-.14,.17,.035,.012)
 for i,x in enumerate((-1.10,-.38,.40,1.12)):slab('N',('7a2e2a','2f4a7e','35502f','7a2e2a')[i],x,.33,.765,.15,.12,.05,.01,.2*(i%2));slab('P','efe4c8',x,.33,.765,.142,.125,.034,.004,.2*(i%2))
 for k in (-1,1):
  x=k*(W/2+.03);slab('W',WALN[2],x,.0,.05,.13,.74,.10,.03);slab('W',WALN[0],x,.02,.44,.09,.62,.72,.03);slab('W',WALN[0],x,.17,.94,.09,.30,.34,.05);ball('W','8a5a34',x,.17,1.16,.075,1,12,7)
  lathe_dir('W','8a5a34',[(0,0),(.17,0),(.185,.012),(.15,.025),(0,.026)],(x+k*.045,.0,.52),(k,0,0),20);lathe_dir('N',gold,[(0,0),(.075,0),(.08,.015),(0,.035)],(x+k*.068,.0,.52),(k,0,0),16)
  for i in range(10):a=i*tau/10;lathe_dir('N',gold,[(.014,0),(.010,.03),(0,.06)],(x+k*.075,.092*cos(a),.52+.092*sin(a)),(0,cos(a),sin(a)),5)
 place('pew',0,.04,W+.16,.80)
def candelabra():
 """seven-branched stand of gilt bronze"""
 for i in range(3):a=i*tau/3+.5;tube('N',goldd,[(0,0,.20),(.14*cos(a),.14*sin(a),.16),(.26*cos(a),.26*sin(a),.03)],[.03,.028,.035],8);ball('N',gold,.27*cos(a),.27*sin(a),.035,.045,1,9,6)
 lathe('N',gold,[(.05,.14),(.07,.22),(.03,.30),(.026,.62),(.055,.68),(.026,.74),(.022,1.18),(.06,1.25),(.02,1.32),(.018,1.62)],n=16)
 for r_ in (.18,.34,.50):
  for k in (-1,1):tube('N',gold,[(k*r_*sin(t),0,1.56-r_*.92*cos(t)) for t in np.linspace(.12,pi/2,9)]+[(k*r_,0,1.62)],.017,7,False)
 for x in (-.50,-.34,-.18,0,.18,.34,.50):lathe('N',gold,[(0,0),(.055,.0),(.06,.02),(.03,.03)],x,0,1.62,12);candle(x,0,1.64,.20-.10*abs(x)*.6,.024)
 lamps.append((0,-.05,1.95));place('candles',0,0,1.05,.55)
def votive():
 """stepped iron stand with rows of small lights in red and amber glass"""
 for k in (-1,1):
  for y in (-.26,.26):tube('N',ironc,[(k*.62,y,0),(k*.62,y,.62 if y<0 else 1.02)],.022,7)
  tube('N',ironc,[(k*.62,-.26,.60),(k*.62,.26,1.00)],.018,6)
 for r_ in range(3):
  y,z=-.22+r_*.22,.62+r_*.18;slab('N',ironc,0,y,z,1.30,.19,.03,.01);tube('N',gold,[(-.65,y-.10,z+.05),(.65,y-.10,z+.05)],.010,6)
  for i in range(7):
   x=-.54+i*.18;c=('c23a2c','e08a2c','c23a2c','f0c050')[(i+r_)%4];lathe('G' if (i*3+r_)%5 else 'N',c if (i*3+r_)%5 else shade(c,.55),[(0,0),(.040,0),(.050,.05),(.046,.085),(.036,.085),(0,.045)],x,y,z+.015,12)
   if (i*3+r_)%5:lathe('G','ffe9a0',[(0,.0),(.014,.02),(.008,.05),(0,.07)],x,y,z+.075,7)
 slab('W',WALN[1],0,-.05,.20,1.20,.44,.05,.02);[lathe('P','f0e6cc',[(0,0),(.018,0),(.018,.16),(0,.17)],-.42+i*.09,-.06,.225,8) for i in range(8)]
 sundisc(0,.27,1.24,.13,gold,12);tube('N',ironc,[(0,.28,1.0),(0,.28,1.24)],.016,6)
 lamps.append((-.3,-.1,.98));lamps.append((.3,.1,1.12));place('candles',0,0,1.36,.70)
def lectern():
 """a gilt sheaf of wheat that carries the great book"""
 lathe('S',MARB[1],[(.30,0),(.31,.05),(.25,.08),(.25,.12),(0,.12)],n=24);lathe('N',goldd,[(.16,.12),(.10,.17),(.045,.24),(.05,.60),(.085,.66),(.045,.72),(.05,.88)],n=16)
 for i in range(16):a=i*tau/16;ear(.045*cos(a),.045*sin(a),.62,.27,(.17*cos(a),.12*sin(a)),pick(('e6bb5c',gold)))
 slab('W',WALN[1],0,-.02,1.02,.66,.50,.05,.02,tilt=0);n0=len(V);slab('W',WALN[0],0,0,0,.70,.50,.05,.02);slab('W','8a5a34',0,-.25,.03,.70,.05,.07,.015);slab('N','7a2e2a',0,0,.045,.60,.42,.035,.01);openbook(0,0,.06,1.02)
 for i in range(n0,len(V)):x,y,z=V[i];V[i]=(x,y*.90-z*.42-.02,1.10+z*.90+y*.42)
 slab('N',RED,.05,-.33,.86,.055,.012,.22,.004);place('lectern',0,0,.72,.66)
def font():
 """marble basin on a stem, gold rim, still water with petals"""
 lathe('S',MARB[1],[(.44,0),(.45,.06),(.36,.09),(.36,.15),(0,.15)],n=8);lathe('S',MARB[0],[(.24,.15),(.17,.24),(.14,.40),(.19,.55),(.32,.64)],n=20)
 lathe('S',lambda u,v:shade(MARB[2],.92+.10*abs(sin(u*tau*8))),[(.28,.60),(.44,.70),(.50,.84),(.50,.92),(.43,.92),(.40,.84),(0,.82)],n=48);lathe('N',gold,[(.495,.90),(.515,.925),(.47,.945),(.42,.925)],n=36)
 lathe('N',lambda u,v:shade('78b4c8',.94+.12*sin(u*tau*3+v*9)),[(.425,.885),(.2,.888),(0,.886)],n=30)
 for i in range(9):a=i*2.4;r=.34*sqrt((i+.5)/9);ball('N',('f4ede0','e9a8a0')[i%2],r*cos(a),r*sin(a),.892,.026,.35,7,4)
 for i in range(8):a=i*tau/8;ball('N',gold,.505*cos(a),.505*sin(a),.78,.032,1,8,5)
 place('font',0,0,1.0,1.0)
def brazier():
 """bronze bowl of coals on lion feet"""
 for i in range(3):a=i*tau/3+.5;tube('N',goldd,[(.20*cos(a),.20*sin(a),.62),(.30*cos(a),.30*sin(a),.40),(.20*cos(a),.20*sin(a),.20),(.28*cos(a),.28*sin(a),.04)],[.030,.034,.024,.036],8);ball('N',gold,.30*cos(a),.30*sin(a),.035,.045,.8,9,6)
 lathe('N',goldd,[(.17,.20),(.19,.22),(.17,.24)],n=24);lathe('N',gold,[(0,.52),(.14,.54),(.29,.64),(.34,.76),(.38,.80),(.35,.82),(.30,.78),(0,.72)],n=28)
 for i in range(8):a=i*tau/8;ball('N','e6bb5c',.345*cos(a),.345*sin(a),.72,.026,1,7,4)
 lathe('N','2c1f1a',[(.31,.775),(.2,.79),(0,.80)],n=24)
 for i in range(46):a=i*2.4;r=.29*sqrt((i+.5)/46);FORGE.gem(r*cos(a),r*sin(a),.81+.05*(1-r/.3)+rr(0,.03),rr(.028,.05),pick(FORGE.EMBER[:5]))
 for i in range(9):
  a=i*2.4;r=.17*sqrt((i+.5)/9);h=(.36-.9*r)*rr(.8,1.1);x,y=r*cos(a),r*sin(a);q=[(x*(1-.5*t)+.02*sin(t*6+i),y*(1-.5*t),.80+h*t) for t in np.linspace(0,1,6)];tube('G',('f07a1e','ffb030','ffe070')[i%3],q,[.035,.05,.045,.03,.016,.003],7,False)
 lamps.append((0,0,1.08));place('brazier',0,0,.76,.76)
def offering():
 """the offering chest on a marble step: a slot, a gold sun, coins; on the shelf flasks of holy water and candles to take"""
 slab('S',MARB[1],0,0,.06,1.50,.92,.12,.035);W=.92
 slab('W',WALN[1],-.20,-.04,.46,W,.56,.66,.03);slab('W',WALN[2],-.20,-.04,.82,W+.08,.64,.09,.035);slab('N','2a1a12',-.20,-.04,.868,.26,.045,.006,.002);slab('N',gold,-.20,-.04,.864,.34,.10,.012,.004)
 for x in (-.62,.22):slab('N',goldd,x,-.04,.46,.06,.585,.68,.010)
 for z in (.20,.72):slab('N',goldd,-.20,-.04,z,W+.02,.585,.05,.010)
 sundisc(-.20,-.33,.47,.15,gold,12)
 for i in range(16):a=i*2.4;r=.16*sqrt((i+.5)/16);lathe('N',(gold,'e6bb5c')[i%2],[(0,0),(.026,0),(.026,.008),(0,.009)],-.45+r*cos(a)*.8,-.10+r*sin(a),.868+.008*(i%2),10)
 for z in (.50,.90,1.28):slab('W',WALN[0],.52,.10,z,.42,.40,.035,.012)
 for k in (-1,1):slab('W',WALN[2],.52+k*.20,.10,.74,.045,.40,1.24,.012)
 slab('W',WALN[2],.52,.29,.74,.40,.03,1.20,.008)
 for z in (.525,.925):
  for i in range(3):x=.40+i*.12;lathe('N',('8fd0de','a6dbe4')[i%2],[(0,0),(.040,.005),(.046,.05),(.038,.10),(.014,.13),(.014,.17),(0,.17)],x,.02,z,12);lathe('N',gold,[(.017,.15),(.024,.16),(.02,.20),(0,.215)],x,.02,z,9)
 for i in range(5):lathe('P','f0e6cc',[(0,0),(.018,0),(.018,.20),(0,.21)],.40+i*.055,.05,1.30,8)
 place('offering',0,0,1.50,.92)
def harvest():
 """what the village brings: sheaves, pumpkins, baskets and bread on a cloth-covered table"""
 W,D,H=2.0,.72,.78
 for x in (-W/2+.12,W/2-.12):
  for y in (-D/2+.10,D/2-.10):lathe('W',WALN[0],[(.05,0),(.06,.05),(.035,.14),(.05,.40),(.035,.62),(.055,.72)],x,y,0,12)
 slab('W',WALN[1],0,0,H-.03,W,D,.07,.025)
 grid('P',lambda u,v:shade(gold if v>.90 and v<.95 else 'f3ead6',.93+.07*sin(u*44)),lambda u,v:(-W/2-.03+(W+.06)*u,-D/2-.03-.010*sin(u*44)*v,H+.012-.34*v),44,8,two=True)
 grid('P',lambda u,v:shade(gold if v>.90 and v<.95 else 'f3ead6',.93+.07*sin(u*44)),lambda u,v:(-W/2-.03+(W+.06)*u,D/2+.03+.010*sin(u*44)*v,H+.012-.34*v),44,8,two=True)
 grid('P','f3ead6',lambda u,v:(-W/2-.03+(W+.06)*u,-D/2-.03+(D+.06)*v,H+.012),12,6);z=H+.018
 def pumpkin(x,y,z,r,c):
  lathe('N',lambda u,v:shade(c,.80+.22*abs(sin(u*tau*4))),[(0,0),(r*.6,.0),(r*.97,r*.30),(r,r*.62),(r*.8,r*1.05),(r*.35,r*1.24),(0,r*1.14)],x,y,z,32);tube('N','6d7a3a',[(x,y,z+r*1.15),(x+.01,y,z+r*1.40),(x+r*.25,y,z+r*1.55)],[.026,.020,.015],6)
 pumpkin(-.66,.04,z,.21,'d8752a');pumpkin(-.30,.14,z,.15,'e2913a');pumpkin(-1.18,-.25,0,.27,'cf6a24');pumpkin(1.22,-.18,0,.22,'d9a23a')
 wicker(.10,-.02,z,.20,.16,'c08c4a',.2,1,24);fruitheap(.10,-.02,z+.16,.30,.30,RED_+GRN,.055,2)
 loaf(.52,-.16,z+.05,.32,.075,(1,.2,0));loaf(.56,.0,z+.05,.32,.070,(1,-.1,0));loaf(.54,-.08,z+.14,.30,.070,(1,.1,0));sheaf(.86,.14,z,.56,24,.15)
 jar(-.02,.24,z,.08,.22,'b8653a',handles=1)
 wsack(1.20,.22,0,.20,.46,'b58f58',True,'e0b040',3)
 place('table',0,-.02,2.8,.95)
RED_=['b8322b','c4402f']
def organ():
 """small pipe organ: walnut case, gilt pipes in three towers, two keyboards, a bench"""
 W=2.5;slab('W',WALN[2],0,.10,.07,W+.10,.80,.14,.03);slab('W',WALN[1],0,.14,.62,W,.64,.98,.025);slab('W',WALN[0],0,.12,1.14,W+.14,.76,.10,.035)
 for i in range(4):x=-W/2+(i+.5)*W/4;(slab('W',WALN[2],x,-.18,.58,W/4-.12,.05,.72,.025),slab('W','8a5a34',x,-.20,.58,W/4-.28,.05,.54,.022)) if i in (0,3) else None
 slab('W',WALN[2],0,-.30,.80,1.26,.40,.08,.025)
 for r_ in range(2):
  y,z=-.38+r_*.14,.86+r_*.08;slab('W',WALN[0],0,y,z-.03,1.16,.15,.05,.01)
  for i in range(26):slab('N','f2ead8',-.545+i*.0436,y,z+.005,.040,.13,.022,.004)
  for i in range(26):
   if i%7 not in (2,6):slab('N','2a2220',-.523+i*.0436,y+.025,z+.022,.022,.08,.02,.004)
 for k in (-1,1):
  for i in range(4):lathe_dir('N','efe4c8',[(0,0),(.022,0),(.026,.03),(0,.035)],(k*.70,-.18,.84+i*.08),(0,-1,0),8)
 def pipe(x,y,h,r):lathe('N',lambda u,v:shade(gold,.90+.14*abs(sin(u*tau))),[(r*.45,0),(r,.16),(r,h),(r*.86,h),(r*.86,h-.04)],x,y,1.19,14);slab('N','4a3018',x,y-r*.97,1.19+.20,r*.9,.02,.045,.006)
 for t,(cx,n,h0,s) in enumerate(((-.88,5,1.50,1),(0,7,1.15,-1),(.88,5,1.50,1))):
  for i in range(n):
   q=i-(n-1)/2;h=h0-.11*abs(q) if s>0 else h0+.07*abs(q);pipe(cx+q*.135,-.06-(.09*(1-(abs(q)/((n+1)/2))**2) if s>0 else 0),h,.056)
  w=n*.135+.10
  for k in (-1,1):slab('W',WALN[2],cx+k*w/2,.04,1.19+h0*.5+.06,.07,.34,h0+.16,.02)
  slab('W',WALN[0],cx,.0,1.19+h0+.16,w+.14,.44,.09,.03);slab('W',WALN[1],cx,.24,1.19+h0*.5,w,.05,h0+.10,.01)
  if s>0:sundisc(cx,-.21,1.19+h0+.16,.085,gold,10);lathe('W','8a5a34',[(0,0),(.09,0),(.04,.05),(.06,.12),(0,.19)],cx,0,1.19+h0+.20,14)
 slab('W',WALN[1],0,-.82,.46,1.10,.32,.06,.025);slab('N',shade(BLUE,1.05),0,-.82,.51,1.02,.28,.06,.028)
 for k in (-1,1):slab('W',WALN[2],k*.46,-.82,.22,.07,.28,.44,.02)
 for k in (-1,1):candle(k*1.10,-.12,1.19,.18,.028)
 lamps.append((0,-.3,1.45));place('organ',0,-.22,2.65,1.55)
def urnflowers():
 """marble urn with white lilies and ferns"""
 slab('S',MARB[1],0,0,.05,.50,.50,.10,.03);lathe('S',MARB[0],[(.18,.10),(.10,.18),(.10,.24),(.24,.40),(.28,.56),(.25,.66),(.31,.72),(.27,.74),(.22,.68),(0,.66)],n=26);lathe('N',gold,[(.275,.55),(.29,.57),(.27,.59)],n=26)
 tufted(0,0,.68,.24,.22,('4f6b2a','5f7d33','6d8a3c','46602a'),46,.26,.06,4)
 for i in range(11):
  a=i*2.4;r=.22*sqrt((i+.5)/11);x,y,z=r*cos(a),r*sin(a),.98+.14*(1-r/.22)+.04*(i%3);tube('N','5f7d33',[(x*.4,y*.4,.70),(x,y,z)],.010,4)
  for k in range(6):leafblade(('fbf6ea','f3e2d8')[i%2],(x,y,z),k*tau/6+i,.75,.13,.055,.5,.2,3)
  ball('N','e8b830',x,y,z+.03,.018,1,6,4)
 place('plant',0,0,.62,.62)
def bannerstand():
 """red processional banner with the sun"""
 lathe('N',goldd,[(.22,0),(.23,.03),(.08,.08),(.03,.14)],n=18);tube('W',WALN[0],[(0,0,.10),(0,0,2.42)],.026,8);lathe('N',gold,[(.03,0),(.06,.04),(.03,.09),(.05,.13),(0,.24)],0,0,2.40,12)
 lathe_dir('W',WALN[0],[(0,0),(.022,0),(.022,.92),(0,.92)],(-.46,-.04,2.28),(1,0,0),8);[ball('N',gold,k*.48,-.04,2.28,.04) for k in (-1,1)]
 hangcloth(0,-.07,2.27,.80,1.42,RED,hem=gold,tail='swallow',nx=12,ny=12,thick=.03,emb=lambda a,y,z:sundisc(a,y-.012,z+.14,.24,'e6bb5c',12));place('banner',0,0,.60,.45)
def relief(i,x):
 """closed bays: a framed marble relief of the sun over wheat, or a long banner"""
 z=2.12;slab('S',MARB[2],x,-.03,z,1.62,.12,1.62,.04);slab('N',gold,x,-.085,z,1.44,.04,1.44,.015);slab('S',VERD[i%3],x,-.112,z,1.36,.04,1.36,.015)
 sundisc(x,-.133,z+.26,.34,'e6bb5c',16)
 for k in range(-3,4):ear(x+k*.10,-.14,z-.60,.42-.05*abs(k),(k*.045,0),'e6bb5c')
 lathe('N',RED,[(.07,-.02),(.08,0),(.07,.02)],x,-.14,z-.44,12)
PARTS={'temple-hall-floor':floor,'temple-hall-ne-low':lambda:WALLS.temple_low(LX),'temple-hall-nw-low':lambda:WALLS.temple_low(LZ),'temple-hall-sw-low':lambda:WALLS.temple_low(LX,0),'temple-hall-se-low':lambda:WALLS.temple_low(LZ),
 'temple-hall-ne-high':lambda:WALLS.temple_high(LX,5,(2,),deco=lambda i,x:WALLS.apse(x),kinds=(1,0,2,1)),'temple-hall-nw-high':lambda:WALLS.temple_high(LZ,6,(2,),kinds=(2,0,1,0,2)),
 'temple-hall-sw-high':lambda:WALLS.temple_high(LX,5,(2,),0,kinds=(0,2,1,0)),'temple-hall-se-high':lambda:WALLS.temple_high(LZ,6,(1,4),deco=relief,kinds=(0,1,2,0)),
 'temple-hall-corner-low':lambda:WALLS.temple_corner(False),'temple-hall-corner-high':lambda:WALLS.temple_corner(True),
 'temple-altar':altar,'temple-goddess':goddess,'temple-pew':pew,'temple-candelabra':candelabra,'temple-votive':votive,'temple-lectern':lectern,'temple-font':font,'temple-brazier':brazier,'temple-offering':offering,'temple-harvest':harvest,
 'temple-organ':organ,'temple-urn':urnflowers,'temple-banner':bannerstand}
if __name__=='__main__':axis();PARTS[PART]();emit('inside-'+PART,'inside · '+PART)
