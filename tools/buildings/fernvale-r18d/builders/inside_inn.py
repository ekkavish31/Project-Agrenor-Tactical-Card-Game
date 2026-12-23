"""The inside of the Golden Stag inn of Fernvale at R20: a common room, 24 × 21 cells of 0.787 m, in the manner of the house outside
(sandstone foot, ochre plaster in a dark frame, round lattice windows, green shutters, hops, red tiles) with the guest rooms up on a gallery.
  python3 inside_inn.py <part>      (work folder as for inside_market.py · tools/buildings/fernvale-r18d/inside-build.py calls it)
Wall frame as in inside_guild.py. The cooking hearth stands at v −3.7 on the NW wall; its breast, with the golden stag, sinks with that wall."""
import sys;PART=sys.argv[1]
from inside_guild import *
HALL.LX,HALL.LZ=LX,LZ=24*C_,21*C_;HALL.H=3.88;SAND=WALLS.SAND;TIM=WALLS.TIM;FX=LZ/5
RED='8c2f2c';PEW='8f969c'
def floor():
 """herringbone of long oak boards, sandstone at the door and before the hearth, a runner to the bar, a round rug between the tables"""
 g=R.Random(5);w=.236;N=6;nx,ny=int(LX/w)+1,int(LZ/w)+1;x0,y0=-LX/2,-LZ/2
 quad('N','6e4a2a',[(-LX/2,-LZ/2,.006),(LX/2,-LZ/2,.006),(LX/2,LZ/2,.006),(-LX/2,LZ/2,.006)])
 def board(a,b,c,d):
  a,b,c,d=max(a,x0),max(b,y0),min(c,-x0),min(d,-y0)
  if c-a<.02 or d-b<.02:return
  along=c-a>d-b;z=.010+g.uniform(-.003,.004);e=.008;col=shade(g.choice(('a9743f','9c6a38','b57f48','936032','ad7a44')),g.uniform(.92,1.06));isl=(g.uniform(.02,.35),g.uniform(.02,.7),.6,.25);q=.003
  o=[(a+q,b+q),(c-q,b+q),(c-q,d-q),(a+q,d-q)];i_=[(a+q+e,b+q+e),(c-q-e,b+q+e),(c-q-e,d-q-e),(a+q+e,d-q-e)];uv=[(0,0),(1,0),(1,1),(0,1)] if along else [(0,0),(0,1),(1,1),(1,0)]
  quad('W',col,[(*p,z+.012) for p in i_],uv,isl)
  for k in range(4):m=(k+1)%4;quad('W',shade(col,.86),[(*o[k],z-.002),(*o[m],z-.002),(*i_[m],z+.012),(*i_[k],z+.012)],[uv[k],uv[m],uv[m],uv[k]],isl)
 for j in range(-N,ny+N):
  for i in range(-N,nx+N):
   k=(i-j)%(2*N)
   if k==0:board(x0+i*w,y0+j*w,x0+(i+N)*w,y0+(j+1)*w)
   if k==2*N-1:board(x0+i*w,y0+j*w,x0+(i+1)*w,y0+(j+N)*w)
 X=lambda u:u*C_
 Y=lambda v:-(v-.5)*C_
 for cx,cy,W,D in ((X(-9.7),Y(-3.7),2.7,3.5),(0,Y(10.1),3.6,1.35)):   # sandstone aprons
  n,m=max(2,round(W/.62)),max(2,round(D/.62));quad('N','6d5a3c',[(cx-W/2,cy-D/2,.026),(cx+W/2,cy-D/2,.026),(cx+W/2,cy+D/2,.026),(cx-W/2,cy+D/2,.026)])
  axis(0,0,0)
  for i in range(n):
   for j in range(m):n0=len(V);HALL.stone(cx-W/2+(i+.5)*W/n,cy-D/2+(j+.5)*D/m,W/n-.02,D/m-.02,g.choice(SAND),g);lift(n0,.030)
 cx,cy=X(0),Y(4.4);cols=['5e2a24','a9834c','7d3a2e','5b6a44','7d3a2e','a9834c','6d3128','a9834c'];rs=[1.95,1.80,1.74,1.36,1.30,.66,.62,.16,0]
 for c,a,b in zip(cols,rs,rs[1:]):grid('N',lambda u,v,c=c:shade(c,.93+.07*sin(u*tau*48)*(1 if a>.5 else 0)),lambda u,v,a=a,b=b:(cx+(a+(b-a)*v)*cos(u*tau),cy+(a+(b-a)*v)*sin(u*tau),.052+.006*sin(pi*v)),72,3)
 for i in range(16):t=i*tau/16;lathe('N','c9a86e',[(.075,.058),(.04,.064),(0,.064)],cx+1.55*cos(t),cy+1.55*sin(t),0,4,1,.6,t);leafblade('6d7a4a',(cx+.72*cos(t),cy+.72*sin(t),.056),t,.02,.48,.13,.02,.01,4)
def lift(n0,dz):
 for i in range(n0,len(V)):V[i]=(V[i][0],V[i][1],V[i][2]+dz)
def stag(x,z,y=-.70,s=1.0):
 """the golden stag of the sign: head, ears, spreading antlers on a dark roundel with an oak wreath"""
 lathe_dir('W',TIM[0],[(0,-.06),(.60*s,-.05),(.63*s,0),(.57*s,.05),(0,.07)],(x,y,z),(0,-1,0),30);lathe_dir('N','2f4a2c',[(0,.071),(.50*s,.071),(.505*s,.06)],(x,y,z),(0,-1,0),30)
 for i in range(34):
  a=-pi/2+(i%17+.6)/17.6*2.5*(1 if i<17 else -1)-0;leafblade(pick(('d9a441','c8932f','e6bb5c')),(x+.53*s*cos(a),y-.08,z+.53*s*sin(a)),a,.2,.13*s,.07*s,.4,.2,3)
 o=np.array([x,y-.05,z-.10*s]);N_=lambda a,b,c:tuple(o+s*np.array([a,b,c],float))
 lathe_dir('N','c8932f',[(.21*s,0),(.17*s,.12*s),(.13*s,.24*s),(.11*s,.32*s)],N_(0,0,-.12),(0,-.80,.62),14)
 lathe_dir('N',gold,[(0,0),(.09*s,.01*s),(.125*s,.08*s),(.115*s,.18*s),(.075*s,.30*s),(.058*s,.40*s),(.062*s,.45*s),(0,.48*s)],N_(0,-.20,.20),(0,-.86,-.50),14)
 ball('N','3a2418',*N_(0,-.625,-.045),.034*s,1,8,5)
 for k in (-1,1):
  ball('N','2a1a12',*N_(k*.095,-.36,.155),.021*s,1,7,4);leafblade('d9a441',N_(k*.10,-.20,.24),pi/2-k*pi/2-k*.25,.25,.23*s,.11*s,.3,.35,4)
  M=[N_(k*.055,-.20,.30),N_(k*.20,-.16,.44),N_(k*.40,-.16,.58),N_(k*.50,-.20,.80),N_(k*.44,-.24,1.00)];tube('N','e6bb5c',M,[.034*s,.034*s,.030*s,.022*s,.005*s],8)
  for p,q in ((M[1],(-k*.02,-.14,.22)),(M[2],(k*.20,-.06,.12)),(M[2],(-k*.10,-.06,.28)),(M[3],(k*.17,-.02,.13))):tube('N','e6bb5c',[p,tuple(np.array(p)+s*np.array(q)*.55+np.array([0,0,-.015])),tuple(np.array(p)+s*np.array(q))],[.026*s,.020*s,.004*s],7)
def breast():
 z=1.86;i=0;W=2.30
 while z<HALL.H+.02:
  hh=min(rr(.22,.32),HALL.H+.05-z);n=5-(i%2);e=[-W/2+W*k/n+(rr(-.06,.06) if 0<k<n else 0) for k in range(n+1)]
  for a,b in zip(e,e[1:]):slab('S',shade(pick(SAND),rr(.90,1.05)),FX+(a+b)/2,-.44+rr(-.012,.012),z+hh/2,b-a-.016,.26,hh-.016,.05)
  for k in (-1,1):slab('S',shade(pick(SAND),rr(.90,1.05)),FX+k*(W/2-.12),-.16,z+hh/2,.25,.34,hh-.016,.045)
  FORGE.box(FX,-.20,z+hh/2,W-.18,.38,hh,'7a6546');z+=hh;i+=1
 stag(FX,2.92,-.62,1.0)
def tankards(x,z=2.05):
 """a plate shelf: pewter, copper, jugs, mugs on hooks"""
 for k in (-1,1):beam3((x+k*.92,-.05,z-.34),(x+k*.92,-.27,z-.06),.08,.08,TIM[0],-.04)
 for zz in (z,z+.58):slab('W','7a4a28',x,-.17,zz,2.15,.32,.06,.02)
 slab('W',TIM[1],x,-.05,z+.30,2.10,.05,.66,.015)
 for i in range(6):lathe_dir('N',(PEW,'b87a4a')[i%2],[(0,.02),(.10,.018),(.165,0),(.17,.012),(.10,.034),(0,.036)],(x-.86+i*.345,-.10,z+.21),(0,-1,.22),16)
 for i in range(7):mug(x-.90+i*.30,-.21,z+.61,('9a6431','8f969c')[i%3==1])
 for i in range(7):tube('N',ironc,[(x-.88+i*.293,-.24,z-.03),(x-.88+i*.293,-.24,z-.09),(x-.88+i*.293,-.21,z-.11)],.009,4);mug(x-.88+i*.293,-.23,z-.27)
 jar(x+1.0,-.18,z+.03,.09,.26,'7a8a5a',handles=1)
def inscape(x,z=2.5):
 """a hunting picture in a gilt frame between two small shields"""
 painting(x,z,1.5,1.0)
def ne(i,x):
 if i==4:painting(x+.45,2.86,1.35,.88)
def nw(i,x):
 if i==4:tankards(x-.1)
def se(i,x):
 if i==1:stagecloth(x)
 elif i==3:tankards(x)
def twoskins(c,P,nu,nv,flip):
 """cloth of two skins, 4 cm apart: no shadow of itself"""
 grid('N',c,P,nu,nv,flip=flip);grid('N',c,lambda u,v:(P(u,v)[0],P(u,v)[1]+.04,P(u,v)[2]),nu,nv,flip=not flip)
def stagecloth(x):
 """the back of the stage: red curtains parted over a painted night sky, a gilt pelmet"""
 grid('P',lambda u,v:shade('2c3f5e',.80+.5*v),lambda u,v:(x-1.30+2.6*u,-.10,1.02+2.42*v),10,8)
 for i in range(26):g=R.Random(i);star8(x+g.uniform(-1.0,1.0),-.115,g.uniform(2.0,3.3),g.uniform(.02,.05),'ffe7a6')
 lathe_dir('G','ffe7a6',[(0,.0),(.17,0),(.175,-.01)],(x+.35,-.118,2.85),(0,-1,0),20)
 for k in (-1,1):
  P=lambda u,v,k=k:(x+k*(1.52-.98*u*(1-.62*sin(pi*min(1,v*1.12))**1.5)),-.26-.055*sin(u*22+k),3.46-2.42*v)
  twoskins(lambda u,v:shade(RED,.86+.22*sin(u*22+k*1.0)),P,26,14,k<0);tube('N',gold,[(q[0],q[1]-.05,q[2]) for q in [P(u/8,.58) for u in range(9)]],.022,6,False)
 Q=lambda u,v:(x-1.60+3.2*u,-.34-.03*sin(u*60),3.62-(.26+.13*abs(sin(u*pi*5)))*v);twoskins(lambda u,v:shade(gold if v>.86 else 'a23a32',.92+.12*sin(u*60)),Q,60,6,True)
 lathe_dir('W','8a5530',[(0,0),(.05,0),(.05,3.4),(0,3.4)],(x-1.7,-.31,3.64),(1,0,0),9)
 for k in (-1,1):finial_(x+k*1.72,-.31,3.58,.8)
# ---------- furniture (front = −y) ----------
def bottle(x,y,z,h,c,r=.045):lathe('N',c,[(0,0),(r,0),(r*1.06,.02),(r*1.06,h*.55),(r*.40,h*.74),(r*.40,h*.94),(r*.5,h),(0,h)],x,y,z,12);slab('P','ead9b2',x,y-r*1.02,z+h*.32,.055,.010,.075,.003)
def plate(x,y,z,r=.13,c='e9dfc8'):lathe('N',c,[(0,.004),(r*.6,.004),(r,.022),(r*.98,.030),(r*.6,.014),(0,.012)],x,y,z,18)
def ham(x,y,z):plate(x,y,z,.22,PEW);lathe_dir('N','a8553a',[(0,0),(.10,.02),(.135,.10),(.12,.20),(.06,.29),(.022,.32),(.020,.40),(0,.41)],(x-.15,y,z+.13),(1,0,.05),14);ball('N','efe6d0',x+.27,y,z+.15,.030,1,7,4)
def pie(x,y,z,r=.14):lathe('N','8a5a3a',[(0,0),(r*.8,0),(r,.06),(r*.95,.06)],x,y,z,18);lathe('P','d29a50',[(r*1.04,.055),(r*1.06,.075),(r*.8,.09),(0,.105)],x,y,z,20);[slab('P','a8702f',x+.05*cos(a),y+.05*sin(a),z+.103,.05,.012,.012,.004,a) for a in (0,2.1,4.2)]
def bar():
 """the long counter: sandstone foot, oak panels with stag roundels, brass rails, three taps, food under a dome"""
 W,D,H=6.70,.80,1.06;n=7
 for i in range(11):slab('S',shade(pick(SAND),rr(.92,1.05)),-W/2+(i+.5)*W/11,0,.13,W/11-.014,D+.02,.26,.045)
 slab('W',TIM[0],0,0,.62,W-.10,D-.12,.76,.02)
 for i in range(n):
  x=-W/2+(i+.5)*W/n
  for k in (-1,1):slab('W','7a4a28',x,k*(D/2-.05),.62,W/n-.20,.06,.58,.025);slab('W','9c6938',x,k*(D/2-.02),.62,W/n-.36,.05,.42,.022)
  if i%2:lathe_dir('N',gold,[(0,0),(.12,.0),(.13,.015),(.10,.03),(0,.035)],(x,-D/2-.0,.63),(0,-1,0),18);[tube('N','fff0c0',[(x,-D/2-.04,.60),(x+k*.045,-D/2-.045,.66),(x+k*.03,-D/2-.045,.71)],.008,4) for k in (-1,1)]
 for i in range(n+1):slab('W',TIM[1],-W/2+.05+i*(W-.1)/n,0,.63,.13,D+.02,.78,.03)
 boards_top(-W/2-.12,W/2+.12,-D/2-.14,D/2+.08,H+.02,4,.09,['a8683a','9c5f33','b0733f']);z=H+.068
 tube('N',gold,[(-W/2-.08,-D/2-.17,H-.01),(W/2+.08,-D/2-.17,H-.01)],.024,8);tube('N',gold,[(-W/2+.05,-D/2-.24,.24),(W/2-.05,-D/2-.24,.24)],.028,8)
 for i in range(n+1):x=-W/2+.05+i*(W-.1)/n;tube('N',goldd,[(x,-D/2,.32),(x,-D/2-.24,.24)],.018,6);ball('N',gold,x,-D/2-.24,.24,.042)
 lathe_dir('N',gold,[(0,0),(.07,.01),(.075,.05),(.075,.74),(.07,.78),(0,.80)],(-.40,.10,z+.40),(1,0,0),14)   # taps
 for x in (-.28,.28):lathe('N',goldd,[(.08,0),(.06,.03),(.035,.07),(.035,.36)],x,.10,z,12)
 for i,x in enumerate((-.24,0,.24)):tube('N',goldd,[(x,.04,z+.38),(x,-.06,z+.36),(x,-.07,z+.26)],.015,6);lathe('W',('6b2a22','35502f','2f4a6a')[i],[(.014,0),(.024,.04),(.032,.16),(0,.20)],x,.09,z+.46,9)
 mug(-.0,-.08,z);ham(1.05,.0,z);pie(1.75,-.05,z);pie(2.10,.10,z,.12)
 lathe('W','8a5a30',[(0,0),(.12,0),(.03,.03),(.03,.12),(.19,.15),(.19,.17),(0,.17)],2.65,0,z,18)   # buns on a stand
 for i in range(7):a=i*tau/6;bun(2.65+(.10*cos(a) if i<6 else 0),(.10*sin(a) if i<6 else 0),z+(.20 if i<6 else .27),.055)
 lathe('N',goldd,[(0,0),(.22,.005),(.235,.028),(.22,.028),(0,.016)],-1.05,-.10,z,22)
 for a in (0,1.57,3.14,4.7):mug(-1.05+.12*cos(a),-.10+.12*sin(a),z+.016)
 openbook(-2.55,-.06,z,.72);quill(-2.12,.10,z);lathe('N',gold,[(.085,0),(.09,.012),(.075,.05),(.03,.085),(.012,.10),(.016,.12),(0,.125)],-1.80,-.10,z,14)   # guest book, bell
 for i in range(3):bottle(-1.62+i*.11,.20,z,.30+.03*(i%2),('3f6b3a','7a3a24','3a5a7a')[i])
 for x in (-3.12,3.12):axis(x,.06,0);lathe('N',ironc,[(.12,0),(.12,.02),(.02,.05),(.02,.30)],0,0,z,12);lantern(0,0,z+.62,.85);axis()
 place('counter',0,0,W+.24,D+.34)
def backbar():
 """behind the counter, under the gallery: casks below, bottles, crocks and plates above, a cheese, hanging sausages"""
 W,D,H=6.2,.52,1.98
 for k in range(5):x=-W/2+.05+k*(W-.1)/4;slab('W',TIM[0],x,0,H/2,.12,D,H,.025)
 for z in (.98,1.42,1.90):slab('W','7a4a28',0,0,z,W,D,.065,.02)
 slab('W',TIM[1],0,D/2-.02,1.45,W-.1,.04,.95,.01);slab('W',TIM[0],0,-.02,H,W+.16,D+.10,.09,.03)
 for i in range(8):wbarrel(-W/2+.46+i*.755,.02,.36,.29,.50,(0,-1),tap=True);slab('W',TIM[1],-W/2+.46+i*.755,-.02,.05,.60,D,.09,.02)
 g=R.Random(4);x=-W/2+.20
 while x<W/2-.15:
  if min(abs(x-(-W/2+.05+k*(W-.1)/4)) for k in range(5))>.13:
   q=g.random()
   if q<.68:bottle(x,-.05,1.02,g.uniform(.26,.34),g.choice(('3f6b3a','7a3a24','3a5a7a','8a6a24','5a2f4a','2f5a50')));x+=.125;continue
   jar(x+.05,-.02,1.02,.10,g.uniform(.24,.30),g.choice(('c9a878','8a9a6a','b8653a')),handles=1);x+=.28;continue
  x+=.10
 for i in range(17):
  x=-W/2+.28+i*(W-.56)/16
  if min(abs(x-(-W/2+.05+k*(W-.1)/4)) for k in range(5))>.16:
   if i%5==4:lathe('N','e3b84e',[(0,0),(.15,0),(.16,.05),(.15,.13),(0,.14)],x,-.04,1.455,18)
   elif i%2:lathe_dir('N',('e9dfc8','8fa6b0','c9785a')[i%3],[(0,.02),(.09,.018),(.155,0),(.16,.012),(.09,.034),(0,.036)],(x,.08,1.62),(0,-1,.20),16)
   else:mug(x-.07,-.08,1.455);mug(x+.08,-.02,1.455,PEW)
 for i in range(9):
  x=-1.35+i*.13;tube('N','8c4030',[(x,-D/2-.03,1.86),(x-.04,-D/2-.04,1.70),(x,-D/2-.05,1.60),(x+.05,-D/2-.04,1.70),(x+.01,-D/2-.03,1.86)],[.010,.026,.028,.026,.010],7)
 WALLS.hops(-W/2+.1,-1.6,1.96,-D/2-.05,.10,31);WALLS.hops(.2,W/2-.1,1.96,-D/2-.05,.10,32)
 place('shelf',0,0,W,D)
def hearth():
 """the cooking hearth: a wide sandstone mouth under a great oak lintel, a cauldron on its crane, a roast on the spit"""
 W=2.86;S=SAND;b=lambda *a:slab('S',shade(a[6],rr(.93,1.05)),*a[:6],.045)
 for i in range(5):b(-W/2+(i+.5)*W/5,-.55,.05,W/5-.014,.62,.11,S[i%5])
 slab('S','8d7650',0,.05,.04,W,.70,.09,.03);z=.08
 for i in range(6):
  hh=.245
  for k in (-1,1):b(k*(W/2-.24+.02*(i%2)),-.04,z+hh/2,.50-.05*(i%2),.62,hh-.014,S[(i+k)%5])
  for k in range(4):b(-W/2+W*(k+.5)/4,.38,z+hh/2,W/4-.014,.14,hh-.014,S[(i+k)%5])
  z+=hh
 slab('N','2a201c',0,.29,.80,1.9,.06,1.5,.01);slab('W',TIM[0],0,-.12,1.66,W+.26,.74,.30,.06);slab('W','7a4a28',0,-.16,1.85,W+.44,.92,.09,.035)
 for i in range(9):lathe_dir('N',ironc,[(.03,0),(.02,.02),(0,.025)],(-W/2+.2+i*(W-.4)/8,-.49,1.66),(0,-1,0),7)
 for x,y,zz,r,L,s in ((0,-.12,.20,.09,1.35,1),(.05,.12,.20,.085,1.3,2),(-.05,.0,.36,.08,1.1,3)):logr(x,y,zz,r,L,'x',seed=s)
 for i in range(100):FORGE.gem(rr(-.70,.70),rr(-.20,.20),.10+rr(0,.07),rr(.028,.060),pick(FORGE.EMBER[:5]))
 for i in range(23):
  x=-.66+1.32*((i*7)%23)/22;h=(.18+.34*(1-(x/.75)**2))*rr(.75,1.1);y=.14-.28*(i%3)/2;c=('f07a1e','ffb030','ffe070')[i%3];r=.075-.016*(i%3);lean=-x*.2;q=[]
  for t in np.linspace(0,1,6):q.append((x+lean*t+.025*sin(t*6+i),y,.30-.03*(i%3)+h*(1-.14*(i%3))*t))
  tube('G',c,q,[r*.7,r,r*.85,r*.6,r*.32,.004],7,False)
 lamps.append((0,-.15,.62))
 tube('N',ironc,[(-.88,-.18,.1),(-.88,-.18,1.36),(-.70,-.18,1.42),(-.20,-.18,1.42)],.026,7);tube('N',ironc,[(-.84,-.18,1.0),(-.50,-.18,1.41)],.016,5);tube('N',ironc,[(-.34,-.18,1.42),(-.34,-.18,1.24)],.010,5)
 lathe('N','35302f',[(0,.0),(.13,.02),(.215,.12),(.23,.24),(.19,.34),(.21,.38),(.19,.38),(.17,.33),(0,.30)],-.34,-.18,.80,20);tube('N',ironc,[(-.34+.20*cos(t),-.18,1.16+.13*sin(t)) for t in np.linspace(0,pi,11)],.011,5,False);mound_heap(-.34,-.18,1.09,.14,.03,'b8763a',12,.02)
 for x in (.22,.98):tube('N',ironc,[(x,-.30,.08),(x,-.30,.86)],.022,6);tube('N',ironc,[(x-.06,-.30,.94),(x,-.30,.86),(x+.06,-.30,.94)],.016,5)
 tube('N','6d747b',[(.12,-.30,.90),(1.10,-.30,.90),(1.12,-.30,.80),(1.20,-.30,.80)],.016,6);lathe_dir('N','b5652f',[(0,0),(.08,.02),(.13,.10),(.14,.22),(.12,.34),(.06,.42),(0,.43)],(.38,-.30,.90),(1,0,0),14)
 for k in (-1,1):tube('N','a8582a',[(.68,-.30+k*.10,.92),(.80,-.30+k*.15,.98),(.88,-.30+k*.10,.95)],[.05,.04,.018],7)
 z=1.90;candle(-1.36,-.30,z,.20,.034);candle(-1.24,-.36,z,.13,.030);candle(1.38,-.32,z,.18,.034);lathe('N','b87a4a',[(0,0),(.12,0),(.16,.06),(.15,.16),(.08,.22),(.09,.26),(.07,.26),(0,.2)],-.92,-.34,z,18);jar(-.62,-.36,z,.09,.24,'8a9a6a',handles=1);cup(.95,-.34,z,.8);plate(.62,-.34,z,.12,PEW)
 for i in range(3):bottle(.24+i*.12,-.38,z,.26,('7a3a24','3f6b3a','8a6a24')[i])
 place('hearth',0,-.10,W+.1,1.45)
def settle():
 """high-backed settle by the fire: red cushions, a sheepskin"""
 W=1.75;slab('W','7a4a28',0,.04,.40,W,.52,.08,.025);slab('W',TIM[0],0,.05,.20,W-.10,.46,.32,.02)
 for i in range(7):slab('W',pick(('8a5530','7a4a28','94633a')),-W/2+.13+i*(W-.26)/6,.30,.86,(W-.2)/7-.012,.06,.96,.016)
 for k in (-1,1):slab('W',TIM[0],k*(W/2-.02),.06,.70,.09,.56,1.40,.05);slab('W','8a5530',k*(W/2-.02),-.12,.78,.13,.42,.08,.035);lathe_dir('N',gold,[(0,0),(.05,0),(.055,.015),(0,.03)],(k*(W/2+.02),-.0,1.18),(k,0,0),12)
 slab('W',TIM[0],0,.30,1.38,W+.06,.16,.12,.04)
 for i in (-1,1):slab('N',RED,i*.40,.0,.50,.76,.46,.12,.055);slab('N',(SH:='46643a') if i>0 else gold,i*.52,.20,.70,.36,.12,.34,.055,i*.1)
 grid('P',lambda u,v:shade('efe6d0',.94+.08*sin(u*31)*sin(v*27)),lambda u,v:(-.16+(u-.5)*(.62+.06*sin(v*9)),.24-.55*v,.575+.02*sin(u*20)*sin(v*17)-.22*max(0,v-.86)/.14),12,12,two=True);place('settle',0,.05,W+.1,.62)
def roundtable(kind):
 """pedestal table with a check cloth; kind 0 stew and bread · 1 roast supper · 2 a candle and two cups"""
 r=.74 if kind<2 else .52;H=.78
 for i in range(4):a=i*tau/4+pi/4;beam3((0,0,.20),(r*.72*cos(a),r*.72*sin(a),.05),.10,.10,TIM[0],.03);slab('W',TIM[0],r*.72*cos(a),r*.72*sin(a),.03,.13,.13,.06,.02,a)
 lathe('W','7a4a28',[(.10,.05),(.12,.12),(.07,.22),(.10,.34),(.06,.46),(.075,.60),(.16,.68),(.17,.72)],n=16);lathe('W','a06a3a',[(0,H-.05),(r-.03,H-.05),(r,H-.03),(r,H),(r-.02,H+.012),(0,H+.012)],n=36)
 c=('a23a32','46643a','35527a')[kind];rc=r*.98
 for q in range(4):   # the cloth: a square laid over, its corners hanging down
  pass
 s=r*1.36
 def P(u,v):
  x,y=(u-.5)*s,(v-.5)*s;d=sqrt(x*x+y*y);k=min(1,(r+.012)/max(d,1e-6));return (x*k*(1+.02*sin(atan2(y,x)*9)*(d>r)),y*k*(1+.02*sin(atan2(y,x)*9)*(d>r)),H+.020-max(0,d-r-.0)*1.0)
 m=20;grid('N',lambda u,v:shade(c if (int(u*m*.999)//2+int(v*m*.999)//2)%2 else 'f0e6d0',1),P,m,m,two=True);z=H+.026
 if kind<2:
  for a in (0.4,2.5,4.6):
   x,y=.48*cos(a),.48*sin(a);plate(x,y,z,.14)
   if kind==0:lathe('W','8a5a30',[(0,.01),(.06,.01),(.10,.05),(.105,.07),(.09,.07),(0,.05)],x,y,z,14);mound_heap(x,y,z+.05,.07,.02,'b8763a',9,.015)
   else:lathe_dir('N','a8553a',[(0,0),(.035,.02),(.045,.06),(.02,.12),(.010,.18),(0,.185)],(x-.07,y,z+.05),(1,.2,.05),9);ball('N','c9a24a',x+.04,y+.05,z+.04,.025,1,7,4);ball('N','c9a24a',x+.07,y+.01,z+.04,.022,1,7,4)
   b=a+.62;mug(.50*cos(b),.50*sin(b),z)
  if kind==0:loaf(-.10,.06,z+.06,.30,.075,(1,.3,0));candle(.12,-.12,z,.16,.032)
  else:ham(0,.02,z);candle(-.02,-.22,z,.14,.030)
 else:
  lathe('N',goldd,[(.09,0),(.095,.015),(.03,.03),(.025,.08),(.05,.10)],0,0,z,12);candle(0,0,z+.09,.20,.030);lamps.append((0,0,z+.36));mug(-.24,-.10,z);cup(.22,.10,z,.55,PEW);slab('P','ead9b2',.12,-.22,z+.004,.20,.15,.008,.003,.4)
 if kind<2:lamps.append((0,-.1,z+.30))
 place('table',0,0,2*r,2*r)
def stool():
 """three-legged stool with a green cushion"""
 lathe('W','8a5530',[(0,.41),(.18,.41),(.20,.43),(.20,.46),(.18,.475),(0,.475)],n=18);lathe('N','46643a',[(0,.475),(.165,.478),(.185,.505),(.17,.535),(.08,.55),(0,.548)],n=18)
 for i in range(3):a=i*tau/3+.5;tube('W',TIM[0],[(.11*cos(a),.11*sin(a),.42),(.20*cos(a),.20*sin(a),.0)],[.026,.032],8)
 place('stool',0,0,.42,.42)
def barstool():
 lathe('W','7a4a28',[(0,.70),(.18,.70),(.20,.72),(.20,.76),(0,.77)],n=18);lathe('N',RED,[(0,.765),(.175,.768),(.195,.795),(.18,.83),(0,.845)],n=18);lathe('N',gold,[(.198,.755),(.206,.765),(.198,.775)],n=18)
 for i in range(4):a=i*tau/4+pi/4;tube('W',TIM[0],[(.11*cos(a),.11*sin(a),.71),(.22*cos(a),.22*sin(a),.0)],[.028,.034],8)
 for z,r in ((.28,.185),(.50,.155)):
  for i in range(4):a,b=i*tau/4+pi/4,(i+1)*tau/4+pi/4;tube('W','8a5530',[(r*cos(a),r*sin(a),z),(r*cos(b),r*sin(b),z)],.016,6)
 place('stool',0,0,.44,.44)
def stage():
 """low boarded stage with a carpet, two steps at the front, footlights under tin hoods"""
 W,D,H=2.9,2.5,.34
 for i in range(13):slab('W',pick(('b57f48','a9743f','9c6a38')),-W/2+(i+.5)*W/13,0,H-.03,W/13-.012,D,.06,.014)
 slab('W',TIM[0],0,0,.15,W-.10,D-.10,.26,.02)
 for i in range(8):slab('W',('8c2f2c','c9a063')[i%2],-W/2+.10+(i+.5)*(W-.2)/8,-D/2+.02,.15,(W-.2)/8-.012,.06,.25,.016)
 slab('N',gold,0,-D/2-.005,H-.02,W+.04,.05,.05,.015)
 for k in (-1,1):
  slab('W',TIM[1],k*(W/2-.02),0,.16,.08,D,.32,.02)
  for y in (-D/2+.06,D/2-.06):slab('W',TIM[0],k*(W/2-.05),y,.21,.15,.15,.42,.03)
 slab('W','94633a',0,-D/2-.20,.115,1.0,.36,.05,.016);slab('W',TIM[1],0,-D/2-.18,.05,.94,.28,.09,.015)
 for x in (-1.15,-.78,.78,1.15):lathe_dir('N',goldd,[(.09,0),(.10,.03),(.085,.09),(.05,.12)],(x,-D/2+.10,H+.05),(0,-.5,.5),10);lathe('G','ffdf68',[(.022,0),(.036,.03),(.012,.08),(0,.10)],x,-D/2+.16,H+.02,8)
 lamps.append((0,-D/2+.2,H+.25))
 grid('N',lambda u,v:shade(gold if min(u,1-u,v,1-v)<.05 else '35502f' if min(u,1-u,v,1-v)<.12 else '7a332e',.95+.06*sin(u*50)*sin(v*44)),lambda u,v:((u-.5)*1.9,.12+(v-.5)*1.5,H+.012),24,20)
 place('stage',0,0,W,D)
def lutestand():
 for i in range(3):a=i*tau/3+.5;tube('W',TIM[0],[(0,0,.40),(.26*cos(a),.26*sin(a),.0)],[.022,.018],7)
 tube('W','7a4a28',[(0,0,.36),(0,.05,.95)],.020,7)
 lathe('N',lambda u,v:shade('d9a860',.96+.06*sin(v*40)) if .5<u<1 else ('b0733f','8a5530')[int(u*18)%2],[(.23*sin(pi*(i/14))**.75*(1-.25*(i/14)) if 0<i<14 else 0,.56*i/14) for i in range(15)],0,-.02,.34,24,1,.42);lathe_dir('N','3a2418',[(0,0),(.05,0),(.055,.008)],(0,-.108,.58),(0,-1,0),14)
 slab('W',TIM[0],0,-.085,1.06,.05,.035,.44,.012);slab('W',TIM[0],0,-.03,1.29,.075,.16,.035,.012)
 for i in range(4):tube('N','efe6d0',[(-.015+i*.01,-.100,.44),(-.015+i*.01,-.108,1.26)],.003,3,False);tube('W','c9a063',[(-.06 if i%2 else .06,-.07+i*.03,1.29),(0,-.07+i*.03,1.29)],.008,5)
 place('lute',0,0,.5,.5)
def drums():
 """a hand drum, a tall drum, a stool, a fiddle leaning on it"""
 for x,y,r,h,c in ((-.24,.05,.21,.62,'8c2f2c'),(.20,.16,.26,.42,'35502f')):
  lathe('W',c,[(r*.86,0),(r,.03),(r,h-.03),(r*.98,h)],x,y,0,20);lathe('P','efe2c2',[(r*.98,h),(r*.94,h+.015),(0,h+.02)],x,y,0,20)
  for zz in (.05,h-.05):lathe('N',goldd,[(r*1.0,-.02),(r*1.04,0),(r*1.0,.02)],x,y,zz,20)
  for i in range(10):a=i*tau/10;b=a+tau/20;tube('P','e2cfa4',[(x+r*1.03*cos(a),y+r*1.03*sin(a),.06),(x+r*1.03*cos(b),y+r*1.03*sin(b),h-.06)],.008,4)
 for k in (-1,1):tube('W','c9a063',[(.10+k*.02,.02,.455),(.34,.22+k*.05,.455)],.011,5)
 lathe('W','8a5530',[(0,.36),(.17,.36),(.18,.40),(0,.41)],.05,-.34,0,16);[tube('W',TIM[0],[(.05+.1*cos(a),-.34+.1*sin(a),.37),(.05+.17*cos(a),-.34+.17*sin(a),0)],.022,6) for a in (.4,2.5,4.6)]
 place('drums',0,0,.95,.95)
def winerack():
 """lattice wine rack with a tasting board on top"""
 W,D,H=1.55,.50,1.32
 for k in (-1,1):slab('W',TIM[0],k*W/2,0,H/2,.10,D,H,.025)
 for z in (.07,H-.02):slab('W','7a4a28',0,0,z,W+.12,D+.06,.08,.025)
 slab('W',TIM[2],0,D/2-.03,H/2,W-.06,.03,H-.1,.01);g=R.Random(3)
 for r_ in range(5):
  z=.21+r_*.225
  slab('W','8a5530',0,-.02,z-.095,W-.08,D-.08,.03,.008)
  for i in range(7):
   x=-.62+i*.207
   if g.random()<.86:c=g.choice(('3f6b3a','7a3a24','35302f','5a2f4a'));lathe_dir('N',c,[(0,0),(.055,.005),(.058,.02),(.058,.24),(.022,.33),(.022,.40),(.028,.41),(.028,.44),(0,.445)],(x,.18,z-.015),(0,-1,0),10);lathe_dir('N',g.choice((RED,gold)),[(.027,.38),(.031,.40),(.030,.448),(0,.452)],(x,.18,z-.015),(0,-1,0),10)
 z=H+.02;slab('W','b57f48',-.30,-.02,z+.02,.52,.34,.04,.012);lathe('N','e3b84e',[(0,0),(.11,0),(.115,.09),(0,.10)],-.40,.02,z+.04,16);bottle(.18,.05,z,.32,'5a2f4a');cup(.40,-.04,z,.5,PEW);cup(.56,.06,z,.5,PEW);grapes(-.14,-.06,z+.06)
 place('rack',0,0,W+.1,D)
def grapes(x,y,z):
 g=R.Random(2)
 for i in range(16):ball('N',('5a2f5a','6d3a6a')[i%2],x+g.uniform(-.07,.07),y+g.uniform(-.04,.04),z+g.uniform(-.01,.04),.022,1,6,4)
def casks():
 """three great ale casks, one on two, with a drip tub"""
 for k in (-1,1):slab('W',TIM[0],0,k*.28,.07,1.75,.14,.14,.03)
 for x,z in ((-.44,.52),(.44,.52),(0,1.22)):wbarrel(x,0,z,.42,.86,(0,-1),tap=z<1);lathe_dir('N',gold,[(0,0),(.09,0),(.10,.015),(0,.03)],(x,-.43,z+.12),(0,-1,0),14)
 for x in (-.44,.44):lathe('W','8a5a30',[(0,.02),(.12,.02),(.14,.14),(.12,.14),(0,.05)],x,-.62,0,14)
 place('casks',0,-.05,1.8,1.15)
def teamdesk():
 """the companions' board: a standing desk with the roll of the party, badges on hooks, packs ready below"""
 W=1.70
 for k in (-1,1):slab('W',TIM[0],k*W/2,.14,1.02,.12,.14,2.04,.03);slab('W',TIM[0],k*W/2,-.05,.05,.14,.74,.10,.03);ball('W','9c6938',k*W/2,.14,2.10,.085,1,10,6)
 slab('W','7a4a28',0,.16,1.52,W-.08,.06,.92,.02);slab('P','c9a36a',0,.12,1.52,W-.20,.03,.80,.01);slab('W',TIM[0],0,.10,2.00,W+.16,.36,.09,.03)
 for i in range(8):beam3((-W/2-.05+i*(W+.1)/7,-.12,2.03),(-W/2-.05+i*(W+.1)/7,.20,2.16),.235,.04,pick(WALLS.ROOF))
 for i in range(4):
  x=-.58+i*.385;paper(x,.095,1.62,.27,.34,seal=(RED,'35502f','35527a',gold)[i]);lathe_dir('N',(gold,PEW,'b87a4a',gold)[i],[(0,0),(.06,0),(.065,.012),(0,.02)],(x,.09,1.27),(0,-1,0),12);tube('N',(RED,'35502f','35527a','6d3326')[i],[(x,.10,1.38),(x,.085,1.32)],.022,5)
 for k in (-1,1):beam3((k*.6,.12,.62),(k*.6,-.28,.86),.08,.08,TIM[0])
 slab('W','94633a',0,-.16,.92,W-.16,.56,.06,.02);openbook(-.18,-.18,.955,.78);quill(.30,-.05,.95);candle(.56,-.05,.95,.16,.030);lamps.append((.56,-.05,1.25))
 for x,c in ((-.45,'6d7a3a'),(.10,'8a5a30'),(.52,'7a3a2c')):slab('P',c,x,.0,.27,.38,.30,.46,.11);slab('P',shade(c,.8),x,-.15,.36,.34,.06,.22,.03);lathe_dir('P','c9b48a',[(0,0),(.08,.0),(.08,.38),(0,.38)],(x-.19,.0,.55),(1,0,0),10);slab('N',goldd,x,-.19,.28,.05,.02,.06,.006)
 place('board',0,0,W+.1,.85)
def keydesk():
 """porter's desk at the foot of the stairs: numbered keys on a board, a lamp, a bell, bags"""
 W=1.25;axis(0,0,0);chestwork(W,.62,.92,'7a4a28',2);boards_top(-W/2-.07,W/2+.07,-.39,.36,.96,3,.06,['a8683a','9c5f33']);z=.995
 for k in (-1,1):slab('W',TIM[0],k*(W/2-.06),.28,1.42,.08,.08,.86,.02)
 slab('W','7a4a28',0,.28,1.52,W-.10,.05,.62,.018);slab('W',TIM[0],0,.27,1.87,W+.06,.13,.08,.025)
 for r_ in range(2):
  for i in range(4):x=-.40+i*.267;zz=1.68-r_*.30;tube('N',ironc,[(x,.26,zz),(x,.22,zz),(x,.21,zz+.02)],.008,4);lathe('N',gold,[(.0,0),(.028,.005),(.028,.012),(0,.015)],x,.21,zz-.015,10);tube('N',goldd,[(x,.215,zz-.01),(x,.215,zz-.12)],.009,5);slab('N',goldd,x+.02,.215,zz-.11,.04,.012,.03,.003);slab('W',('8c3f2a','35502f')[r_],x,.225,zz-.18,.075,.018,.075,.02)
 openbook(-.24,-.10,z,.66);lathe('N',gold,[(.075,0),(.08,.012),(.065,.045),(.025,.075),(.012,.09),(0,.11)],.16,-.18,z,14);axis(.44,.0,0);lathe('N',ironc,[(.09,0),(.09,.02),(.016,.04),(.016,.26)],0,0,z,10);lantern(0,0,z+.52,.72);axis()
 place('desk',0,0,W+.1,.75)
def luggage():
 trunk_=chest(-.10,.10,0,.95,.55,.52,0,'7a4a28');slab('P','8a5a30',-.16,.10,.68,.62,.36,.22,.07);[slab('N',goldd,-.16+k*.2,-.09,.68,.05,.02,.24,.006) for k in (-1,1)];slab('P','6d7a3a',.52,-.10,.20,.40,.34,.40,.10);lathe_dir('W','b57f48',[(0,0),(.10,.0),(.11,.03),(.11,.22),(.10,.25),(0,.25)],(.10,.10,.90),(0,-1,0),18)
 place('bags',0,0,1.4,.8)
def coats():
 for a in (0,pi/2):slab('W',TIM[0],0,0,.05,.66,.10,.09,.03,a)
 lathe('W','7a4a28',[(.06,.05),(.04,.12),(.035,1.0),(.05,1.05),(.032,1.1),(.030,1.72),(.05,1.78),(0,1.86)],n=12)
 for i,c in enumerate(('46643a','7a3a2c','35527a','8a6a3a')):
  a=i*tau/4+.4;x,y=.24*cos(a),.24*sin(a);tube('W','8a5530',[(0,0,1.60),(x*.7,y*.7,1.58),(x,y,1.68)],.016,6);ball('W','9c6938',x,y,1.69,.026,1,8,4)
  if i<3:lathe('P',lambda u,v,c=c:shade(c,.88+.16*sin(u*tau*6)),[(.19,.0),(.17,.35),(.13,.70),(.05,.86),(0,.88)],x*.95,y*.95,.74,18,.9,.62,a+pi/2)
  else:lathe('P',c,[(0,.13),(.09,.12),(.10,.02),(.20,.0),(.205,.015),(.11,.05),(.10,.14),(0,.17)],x,y,1.68,16)
 place('coats',0,0,.75,.75)
def floorlamp():
 lathe('N',ironc,[(.20,0),(.21,.02),(.06,.06),(.024,.12),(.020,1.44),(.03,1.48)],n=14);tube('N',ironc,[(0,0,1.46),(.0,-.10,1.66),(0,-.24,1.70),(0,-.30,1.60)],.018,6);lantern(0,-.30,1.38,1.0);WALLS.hops(-.02,.02,1.2,0,.0,3);place('lamp',0,0,.42,.42)
def basket():
 wicker(0,0,0,.30,.34,'a8763c',.18,2,22)
 for i in range(9):a=i*2.4;r=.17*sqrt((i+.5)/9);logr(r*cos(a),r*sin(a),.38+.03*(i%3),.058,.52,'z' if False else 'x',seed=i) if i<5 else logr(r*.5*cos(a),r*cos(a+1),.52,.052,.46,'y',seed=i)
 place('basket',0,0,.68,.68)
def tub():
 """half barrel with a bay tree and red flowers, as at the front door"""
 lathe('W','8a5530',[(0,0),(.27,0),(.31,.20),(.30,.42),(.27,.42),(.26,.36),(0,.36)],n=20);[lathe('N',ironc,[(r,-.02),(r+.008,0),(r,.02)],0,0,z,20) for r,z in ((.292,.09),(.312,.33))]
 tube('W','6b4a2a',[(0,0,.36),(.01,0,.70),(0,.01,1.0)],[.035,.028,.022],7);tufted(0,0,.86,.36,.62,('4f6b2a','5f7d33','6d8a3c','46602a'),90,.16,.08,5)
 tufted(0,0,.36,.29,.12,('5f7d33','6d8a3c'),26,.12,.06,7)
 for i in range(12):a=i*2.4;r=.27*sqrt((i+4)/16);daisy(r*cos(a),r*sin(a),.47,.055,pick(('d9534a','f0e6d0','c93a34')))
 place('tub',0,0,.66,.66)
H_=HALL.H;GAL=(-9.30,2.55);ST=(2.55,5.95)
PARTS={'inn-hall-floor':lambda:floor(),'inn-hall-ne-low':lambda:(WALLS.inn_low(LX),WALLS.stairs(*ST,'low')),'inn-hall-nw-low':lambda:WALLS.inn_low(LZ),'inn-hall-sw-low':lambda:WALLS.inn_low(LX,0),'inn-hall-se-low':lambda:WALLS.inn_low(LZ),
 'inn-hall-ne-high':lambda:(WALLS.inn_high(LX,6,(0,1,2,3,4),deco=ne,gallery=GAL),WALLS.gallery(*GAL,(-7.9,-5.3,-2.7,-.1)),WALLS.stairs(*ST,'high')),
 'inn-hall-nw-high':lambda:(WALLS.inn_high(LZ,5,(3,4),deco=nw,breast=FX),breast()),
 'inn-hall-sw-high':lambda:WALLS.inn_high(LX,6,(2,3),0),'inn-hall-se-high':lambda:WALLS.inn_high(LZ,5,(1,3),deco=se),
 'inn-hall-corner-low':lambda:WALLS.inn_corner(False),'inn-hall-corner-high':lambda:WALLS.inn_corner(True),
 'inn-bar':bar,'inn-backbar':backbar,'inn-hearth':hearth,'inn-settle':settle,'inn-table-a':lambda:roundtable(0),'inn-table-b':lambda:roundtable(1),'inn-table-c':lambda:roundtable(2),'inn-stool':stool,'inn-barstool':barstool,
 'inn-stage':stage,'inn-lute':lutestand,'inn-drums':drums,'inn-winerack':winerack,'inn-casks':casks,'inn-team':teamdesk,'inn-keys':keydesk,'inn-bags':luggage,'inn-coats':coats,'inn-lamp':floorlamp,'inn-logs':basket,'inn-tub':tub}
if __name__=='__main__':axis();PARTS[PART]();emit('inside-'+PART,'inside · '+PART)
