"""Everything that stands in Fernvale's market sub-map (village-place.html?place=market), modelled in 3D from its own 2D picture,
one part per picture:  python3 inside_market.py <part>   (inside-build.py runs them all and adds smooth normals)
Local frame: front = −y (the map's SW side when rot = 0), x to the right, Z up, metres."""
from inside_kit import *
CR='efe0bf'
def frame4(L,D,hb,hf,w=.15,ties=True,feet=True,caps=False):
 """four stall posts, side rails with braces, front and back bars; returns post x, y front, y back"""
 a,b=L/2-.02,D/2-.02
 for i in (-1,1):
  post(i*a,b,hb+.10,w,'8d5a30',feet);post(i*a,-b,hf+.10,w,'8d5a30',feet)
  for y,h in ((b,hb),(-b,hf)):
   if caps:finial_(i*a,y,h+.13,.62)
   else:slab('W','a06c3a',i*a,y,h+.13,w+.05,w+.05,.07,.02)
   if ties:rope_tie(i*a,y,h-.30,w*.66)
  beam3((i*a,b+.12,hb-.11),(i*a,-b-.12,hf-.11),.09,.11,'7d5029');beam3((i*a,b-.04,hb-.62),(i*a,b-.52,hb-.16),.06,.08,None,.03);beam3((i*a,-b+.04,hf-.55),(i*a,-b+.40,hf-.10),.06,.08,None,.03)
 for y,h in ((b,hb),(-b,hf)):lathe_dir('W','8a5a30',[(.0,0),(.05,.01),(.05,L+.42),(0,L+.43)],(-L/2-.215,y,h-.09),(1,0,0),10)
 return a,-b,b
def stall(L,D,hb,hf,cols,n=7,ch=.90,style='round',trim=None,val=.24,over=.16,caps=False,deep=.9):
 hb+=.20;hf+=.32   # high enough for the goods to be seen under the cloth from the game's camera
 a,yf,yb=frame4(L,D,hb,hf,caps=caps)
 h=counter(L-.10,D*deep-.16,ch,-.02)
 awning(L,yb+.05,yf-.12,hb+.09,hf+.07,cols,n,over,val,style,trim=trim,backdrop=.16)
 place('stall',0,0,L+.1,D+.05);return h,yf,yb
def shelfback(L,yb,z,cols=None):
 """raised back step on the counter for a second row of goods"""
 slab('W','8d5c32',0,yb-.24,z+.10,L-.42,.34,.20,.02)
 return z+.20
def drape(x,yf,z,w,h,c,over=.30,**k):
 """runner lying on the counter and hanging over its front edge"""
 grid('N',(lambda u,v:shade((k.get('stripe') or (lambda a,b:c))(u,v*.4),1.0)),lambda u,v:(x+(u-.5)*w,yf+over*(1-v),z+.006+.004*sin(u*9)),6,3)
 hangcloth(x,yf-.012,z+.004,w,h,c,**k)
# ------------------------------------------------------------------ stations
def stall_red():
 """แผงร้านของเรา — market-stall-red.webp"""
 z,yf,yb=stall(2.95,1.45,2.30,1.86,['b5342c',CR],7);f=-.02-(1.45*.9-.16)/2
 z2=shelfback(2.9,yb-.10,z)
 for i,k in enumerate((RED,GRN,ORG)):fruitcrate(-1.02+i*.60,f+.27,z,.52,.40,.17,k,.062)
 for i,k in enumerate((RED,['6d8a3c','7f9e36'],PUR)):fruitcrate(-1.02+i*.62,yb-.32,z2,.5,.30,.15,k,.055,1)
 wicker(.80,f+.24,z,.23,.20);fruitheap(.80,f+.24,z+.20,.36,.36,['a82a28','8a2030','c4402f'],.04,2)
 wsack(1.06,yb-.36,z,.20,.52,seed=4)
 lantern(-1.66,-.72,1.72,.8,(-.20,0))
def materials():
 """ร้านวัตถุดิบ — market-materials.webp : heavy timber stall, log store on the left, ingots, coal, sacks, baskets"""
 L,D=3.9,1.75
 for i in (-1,1):
  for y,h in ((.80,2.55),(-.80,2.02)):
   post(i*1.86,y,h,.20,'94622f');slab('W','a8743e',i*1.86,y,h+.06,.26,.26,.13,.03);band(i*1.86,y,1.30,.23);band(i*1.86,y,.62,.23);rope_tie(i*1.86,y,h-.24,.15,4)
  beam3((i*1.86,1.0,2.42),(i*1.86,-1.06,1.90),.12,.15,'7d5029');beam3((i*1.86,.70,1.86),(i*1.86,.18,2.24),.08,.10,None,.04);beam3((i*1.86,-.70,1.42),(i*1.86,-.30,1.92),.08,.10,None,.04)
 for y,h in ((.80,2.44),(-.80,1.92)):lathe_dir('W','94622f',[(0,0),(.075,.01),(.075,4.36),(0,4.37)],(-2.185,y,h-.10),(1,0,0),10)
 awning(3.62,.86,-.92,2.66,2.10,[CR,'a83a2c'],9,.12,.26,'point',.09,backdrop=.30)
 for x in (-.42,.83):   # iron diamonds on the valance
  quad('N','3a3a40',[(x-.05,-1.03,1.92),(x,-1.03,1.83),(x+.05,-1.03,1.92),(x,-1.03,2.01)]);quad('N','3a3a40',[(x-.05,-1.03,1.92),(x,-1.03,2.01),(x+.05,-1.03,1.92),(x,-1.03,1.83)])
 h=counter(3.15,1.20,.92,-.12);z=h;f=-.12-.60
 # left: open log store
 for zz in (.16,.80):slab('W','85552d',-1.86,-.02,zz,.16,1.50,.10,.02)
 for y in (-.55,-.20,.15,.50):
  for k,zz in enumerate((.29,.93)):
   logr(-1.80,y,zz,.095,.62,'x',seed=int(y*50)+k);logr(-1.80,y+.17,zz+.155,.088,.60,'x',seed=int(y*70)+k+9)
 axis(-1.99,.02,3);hangcloth(0,0,2.02,.86,.86,'e6d6b0',tail='flat',fringe=True,emb=lambda x,y,zz:(beam3((x-.22,y,zz-.24),(x+.16,y,zz+.20),.05,.03,'4a3a30'),beam3((x+.22,y,zz-.24),(x-.16,y,zz+.20),.05,.03,'4a3a30'),slab('N','4a3a30',x+.17,y,zz+.22,.24,.03,.10,.012),slab('N','4a3a30',x-.17,y,zz+.22,.24,.03,.10,.012)));axis()
 # ingots
 for r,(k,yy) in enumerate(((4,0),(3,0),(2,0))):
  for i in range(k):
   for j in range(2):ingot(-1.30+(i-(k-1)/2)*.165,f+.32+j*.31,z+r*.088,.29,.155,.086,ax=pi/2)
 for x,y,s in ((-1.36,.24,.21),(-.98,.28,.20)):wsack(x,y,z,s,.50,'bfa06c',seed=int(x*10))
 # coal tray with scoop
 slats(-.42,f+.46,z,.66,.50,.15,2);coalheap(-.42,f+.46,z+.11,.60,.44,46);tube('N','8a8f95',[(-.40,f+.40,z+.24),(-.28,f+.30,z+.36)],.018,6);lathe_dir('N','9aa0a6',[(.03,0),(.075,.05),(.075,.16)],(-.42,f+.44,z+.20),(-.6,.7,-.35),8)
 wsack(.12,f+.62,z,.17,.36,open_=True,fill='2f2f34',seed=6);wsack(.40,f+.52,z,.10,.24,seed=8)
 for x,k in ((.52,ORG+['c98a3c']),(.88,['8c2f3a','a03a44'])):
  wicker(x,f+.30 if x>.6 else f+.66,z,.19,.17);fruitheap(x,f+.30 if x>.6 else f+.66,z+.17,.30,.30,k,.052,2)
 for i in range(3):
  for j in range(2):slab('P','dcc79c',1.30,f+.50+j*.22,z+.06+i*.115,.42,.20,.11,.03);tube('P','9a7a4a',[(1.30,f+.395+j*.22,z+.01+i*.115),(1.30,f+.395+j*.22,z+.11+i*.115)],.008,4)
 slats(1.02,.22,z,.30,.30,.22,2)
 for i in range(16):
  a=i*2.4;d=.10*sqrt(i/16);x,y=1.02+d*cos(a),.22+d*sin(a);tube('N','d9ac4c',[(x,y,z+.1),(x+.05*cos(a),y+.05*sin(a),z+.52)],.008,4);lathe('N','e2b650',[(0,0),(.022,.03),(.022,.10),(0,.17)],x+.05*cos(a),y+.05*sin(a),z+.48,6)
 jar(1.52,f+.80,z,.075,.24,'5b626b',.8,1,mouth=.8)
 drape(1.12,f-.09,z,.62,.34,'e8d8b4',hem='a83a2c')
 tube('N',ironc,[(-1.7,-.80,1.70),(1.7,-.80,1.70)],.016,6)
 for x,k in ((-.62,'pot'),(-.22,'herb'),(.16,'bag')):
  tube('N',ironc,[(x,-.80,1.70),(x,-.80,1.58)],.008,4)
  if k=='pot':lathe('N','4a4c52',[(0,0),(.08,.01),(.10,.06),(.095,.15),(.105,.16),(.09,.16),(.085,.05)],x,-.80,1.38,12)
  elif k=='herb':
   for j in range(12):leafblade(pick(('5f7a34','4f6b2a','7a8f42')),(x,-.80,1.58),j*.9,-1.1,.22,.05,.2,.2,3)
  else:wsack(x,-.80,1.30,.085,.27,seed=3)
 lathe_dir('N','2f2b30',[(0,0),(.03,0),(.03,1.0),(0,1.0)],(-.72,f-.14,.80),(1,0,0),8);hangcloth(-.22,f-.155,.80,.74,.62,'9c2f28',hem=goldd,tail='point',emb=lambda x,y,zz:lily(x,y,zz,1.0))
 for x in (-.72,.28):band(x,f-.10,.80,.10,.16)
 lantern(-1.52,-1.02,1.72,.95,(.30,-.0))
 wbarrel(-1.52,-1.12,0,.17,.42);flowerpot(-1.52,-1.12,.40,.20,3)
 place('stall',0,-.02,4.05,1.85);place('barrel',-1.52,-1.12,.2)
def flowerpot(x,y,z,r,seed=1,white=9,purple=9,ivy=0,h=.16):
 tufted(x,y,z,r*1.15,h,('4f6b2a','5f7d33','6d8a3c','466226'),30,.15,.075,seed);g=R.Random(seed)
 for i in range(purple):
  a=g.uniform(0,tau);d=r*g.uniform(.1,.8);spike(x+d*cos(a),y+d*sin(a),z+h*.5,g.uniform(.20,.32),g.choice(('8466b8','9a7cc8','7458a8')))
 for i in range(white):
  a=i*2.4+g.uniform(0,.4);d=r*1.05*sqrt((i+.5)/white);daisy(x+d*cos(a),y+d*sin(a),z+h*(1.12-(d/r)**2*.45)+.05,.062,'f6f0e2')
 for i in range(ivy):
  a=i*tau/ivy+.3;ivytrail(x+r*1.0*cos(a),y+r*1.0*sin(a),z+.04,cos(a),sin(a),g.uniform(.28,.52),seed=i+seed)
def equipment():
 """ร้านรับซื้ออุปกรณ์ — market-equipment.webp : teal canopy with gold trim, chest, sword, shield, scales, boots"""
 L,D=3.35,1.75;teal='1f6570';a,b=L/2-.02,D/2-.02
 for i in (-1,1):
  for y,h in ((b,2.46),(-b,2.02)):post(i*a,y,h,.17,'6b4226');finial_(i*a,y,h,.80);band(i*a,y,h-.10,.20);band(i*a,y,1.02,.20)
  beam3((i*a,b,2.36),(i*a,-b,1.92),.09,.12,'5a3620');beam3((i*a,b-.05,1.80),(i*a,b-.50,2.20),.07,.09,'6b4226',.04);beam3((i*a,-b+.05,1.42),(i*a,-b+.42,1.90),.07,.09,'6b4226',.04)
 for y,h in ((b,2.36),(-b,1.94)):beam3((-L/2-.14,y,h-.20),(L/2+.14,y,h-.20),.09,.11,'5a3620')
 # canopy: one hammock-like cloth, gold bands near the ends, scalloped valance on front and both sides
 x0,x1,y0,y1=-L/2-.12,L/2+.12,b+.06,-b-.06
 def T(u,v):
  sag=.17*sin(pi*u)**.8*(.35+.65*sin(pi*min(1,v*1.02)));return (x0+(x1-x0)*u,y0+(y1-y0)*v,2.50+(2.05-2.50)*v-sag-.012*sin(u*23+v*3)*sin(pi*v))
 col=lambda u,v:shade(teal,1.12-.30*abs(sin(u*pi*2.0+v*.8))*sin(pi*v)*.5)
 sheet('N',col,T,22,10,.02)
 for u in (.07,.93):grid('N','d8a33e',lambda s,v,u=u:tuple(np.add(T(u-.012+.024*s,v),(0,0,.010))),2,12)
 for u in (0,1):tube('N',gold,[T(u,v) for v in np.linspace(0,1,13)],.022,6)
 def scal(P0,n,nrm,h=.25):
  for i in range(n):
   low=lambda s:h*(.42+.58*sqrt(max(0,1-(2*s-1)**2)))
   def Q(s,v):p=P0((i+s)/n);return (p[0]+nrm[0]*(.02+.03*sin(v*2)),p[1]+nrm[1]*(.02+.03*sin(v*2)),p[2]-low(s)*v)
   grid('N',lambda s,v:shade(teal,1.05-.14*abs(sin(s*pi))),Q,8,3,two=True)
   for q,rad in ((1,.016),(.0,.014)):tube('N',gold,[tuple(np.add(Q(k/8,q),(nrm[0]*.01,nrm[1]*.01,0))) for k in range(9)],rad,5,False)
   for s in (0,):tube('N',gold,[tuple(np.add(Q(s,k/3),(nrm[0]*.01,nrm[1]*.01,0))) for k in range(4)],.012,4,False)
   if nrm[1]:p=Q(.5,.52);lily(p[0],p[1]-.022,p[2]+.01,.36)
 scal(lambda t:T(t,1),7,(0,-1));scal(lambda t:T(1,1-t),4,(1,0));scal(lambda t:T(0,t),4,(-1,0))
 h=counter(L-.12,1.22,.92,-.06);z=h;f=-.06-.61
 # curtains tied to the back posts
 for i in (-1,1):
  def Cn(u,v):
   w=.34*(1-.62*exp(-((v-.55)/.16)**2));return (i*(a-.10)-i*w*u,b-.10-.04*sin(u*14)*(1-.4*v),2.28-1.42*v)
  grid('N',lambda u,v:shade('1c5862',.92+.22*sin(u*14)),Cn,12,12,two=True);tube('P','c9a04c',[(i*(a-.10)-i*w,b-.16,1.50) for w in (0,.07,.14)],.022,6)
 grid('N',lambda u,v:shade('174a54',.9+.1*sin(u*30)),lambda u,v:(-L/2+.25+(L-.5)*u,b-.04-.02*sin(u*30),2.25-1.3*v),30,3,two=True)
 chest(.36,.34,z,.98,.42,.42)
 slab('W','6b4226',-.32,.42,z+.14,.42,.30,.28,.03);lathe('N','8d939a',[(0,.24),(.07,.23),(.125,.16),(.145,.06),(.15,0),(.165,-.01),(.165,-.03)][::-1],-.32,.42,z+.31,14);tube('N',brass,[(-.32,.27,z+.30),(-.32,.30,z+.44),(-.32,.42,z+.55),(-.32,.55,z+.44)],.018,5)
 lathe('W','8a5a30',[(0,0),(.20,0),(.235,.14),(.215,.26),(.19,.26),(.19,.10)],-1.16,.10,z,14)
 for zz in (.06,.20):tube('N',ironc,[(-1.16+.236*cos(t),.10+.236*sin(t),z+zz) for t in np.linspace(0,tau,21)],.013,5,False)
 for k,c in enumerate(('e6d9b8','2f4a70','8c2f34','3f5f4a','e0cfa4','6d4a68')):
  t=k*tau/6;o=(-1.16+.10*cos(t),.10+.10*sin(t),z+.10);d=(.12*cos(t),.12*sin(t),1);lathe_dir('P',c,[(.05,0),(.05,.44),(.035,.44),(.03,.40),(0,.42)],o,d,10)
 # sword on its stand, on a teal runner
 drape(-.30,f-.09,z,.62,.66,teal,tail='point',hem=gold,emb=lambda x,y,zz:lily(x,y,zz+.03,1.15),over=.55)
 for x in (-.74,.10):slab('W','6b4226',x,f+.30,z+.07,.07,.20,.14,.02)
 sword(-.84,f+.30,z+.175,1.02,(1,0,.0),(0,.95,.3))
 lathe_dir('N','2f6470',[(.255,0),(.25,.02),(.16,.055),(.08,.07),(.08,.10),(.05,.12),(0,.125)],(.62,f+.20,z+.255),(.05,-1,.30),22);sh=np.array((.62,f+.185,z+.26));
 tube('N','a8adb2',[tuple(sh+np.array((.255*cos(t),-.03*0+.25*sin(t)*.28,.245*sin(t)))) for t in np.linspace(0,tau,27)],.024,6,False)
 for k in range(4):t=k*pi/2+pi/4;tube('N',gold,[tuple(sh+np.array((q*cos(t),-.075+q*.12+q*sin(t)*.28,q*sin(t)))) for q in (.10,.17,.22)],[.012,.026,.004],6)
 for x in (.98,1.16):boot(x,f+.24,z)
 balance(1.22,.26,z,.92)
 for i,c in enumerate(('26604f','8c2f34','31486e')):bolt(1.22,f+.10+i*.0+.0,z+.06,.055,.50,c,(1,0)) if i==0 else bolt(1.24,f+.10+i*.125,z+.06+.0*i,.055,.50,c,(1,0))
 for i,x in enumerate((-.98,-.70,.98)):   # belts and bags hanging from the back beam
  tube('P','5e3620',[(x,b-.18,2.10),(x-.05,b-.19,1.75),(x,b-.18,1.46),(x+.05,b-.19,1.75),(x,b-.18,2.10)],.02,5);slab('N',gold,x,b-.20,1.48,.06,.02,.05,.01)
 for x in (-L/2-.12,L/2+.10):tube('P','6d3f22',[(x,.2,1.62),(x,.2,1.40)],.012,5);slab('P','7a4526',x,.2,1.24,.13,.30,.32,.06);slab('P','8d5530',x,.2,1.32,.145,.31,.14,.05);ball('N',gold,x+(.08 if x>0 else -.08),.2,1.25,.022)
 for x in (-1.08,1.02):
  hangcloth(x,f-.115,.86,.62,.24,teal,tail='point',hem=gold)
 lantern(-L/2-.10,-b-.10,1.72,1.0,(-.26,-.0))
 beam3((a,-.1,2.04),(a+.62,-.1,2.04),.06,.07,'5a3620') if 0 else None
 lathe_dir('W','5a3620',[(0,0),(.028,0),(.028,.66),(0,.66)],(a,b-.30,2.10),(1,0,0),8);ball('N',gold,a+.68,b-.30,2.10,.045);hangcloth(a+.36,b-.31,2.08,.42,1.02,teal,tail='point',hem=gold,emb=lambda x,y,zz:lily(x,y,zz+.06,1.3))
 chest(L/2+.30,-.15,0,.42,.62,.40,turn=1);wsack(L/2+.30,.52,0,.17,.46,'8d6a44',seed=5)
 place('stall',0,0,L+.15,D+.05);place('chest',L/2+.30,-.1,.48,.72)
def chest(x,y,z,w,d,h,turn=0,c='7a4a28',lock=True):
 """domed travelling chest with iron straps"""
 sv=(X,Y,round(atan2(B,A)/(pi/2)));wx,wy,_=pt(x,y,0);axis(wx,wy,sv[2]+turn)
 if turn%2:w,d=d,w
 hb=h*.58;n=3
 for i in range(n):
  zz=z+hb*(i+.5)/n;slab('W',shade(c,rr(.9,1.12)),0,0,zz,w,d,hb/n-.008,.016)
 R_=d/2;hd=h-hb;m=8
 for i in range(m):
  a0,a1=pi*i/m+.01,pi*(i+1)/m-.01;q=lambda a,e,k=1:(e,-R_*cos(a)*k,z+hb+.012+hd*sin(a)*k)
  cc=shade(c,rr(.95,1.18));quad('W',cc,[q(a0,-w/2),q(a0,w/2),q(a1,w/2),q(a1,-w/2)],[(0,i/m),(1,i/m),(1,(i+1)/m),(0,(i+1)/m)],(.05,.1,.8,.6))
 for e in (-1,1):
  p=[(e*w/2,-R_*cos(pi*i/12),z+hb+.012+hd*sin(pi*i/12)) for i in range(13)];quad('W',shade(c,.92),p if e<0 else p[::-1]);quad('W',shade(c,.92),p[::-1] if e<0 else p)
 for e in (-.46,-.20,.20,.46):   # straps
  grid('N','4a464a',lambda u,v,e=e:(e*w+(v-.5)*.055,-(R_+.012)*cos(pi*u),z+hb+.012+(hd+.012)*sin(pi*u)),14,1);
  for s in (-1,1):slab('N','4a464a',e*w,s*(d/2+.004),z+hb/2,.055,.018,hb,.006)
  for t in (.08,.25,.4,.6,.75):ball('N','8a8084',e*w,-(R_+.016)*cos(pi*t),z+hb+.012+(hd+.016)*sin(pi*t),.014,1,6,3)
  for t in (.2,.8):ball('N','8a8084',e*w,-d/2-.016,z+hb*t,.014,1,6,3)
 for s in (-1,1):slab('N','4a464a',0,s*(d/2+.003),z+hb+.005,w+.012,.016,.045,.006)
 for e in (-1,1):
  slab('N','4a464a',e*(w/2+.004),0,z+hb+.005,.016,d,.045,.006);tube('P','8c3f24',[(e*(w/2+.02),-.09,z+hb*.72),(e*(w/2+.05),-.08,z+hb*.42),(e*(w/2+.055),.0,z+hb*.34),(e*(w/2+.05),.08,z+hb*.42),(e*(w/2+.02),.09,z+hb*.72)],.018,6)
 if lock:slab('N',gold,0,-d/2-.022,z+hb*.84,.13,.035,.17,.03);slab('N',goldd,0,-d/2-.03,z+hb*1.02,.09,.03,.06,.015);ball('N','2a2020',0,-d/2-.042,z+hb*.86,.018,1,6,3);slab('N','2a2020',0,-d/2-.041,z+hb*.80,.014,.006,.05,.002)
 axis(*sv)
def boot(x,y,z,c='6b3a20'):
 lathe('N',lambda u,v:shade(c,.86+.2*v),[(.062,.05),(.060,.12),(.055,.18),(.066,.27),(.072,.31),(.076,.33),(.066,.335),(.060,.25)],x,y+.04,z,12)
 P=lambda u,v:(x+.055*sin(u*pi*2)*(.75+.35*sin(pi*v)),y+.08-.22*v,z+.012+(.045+.05*(1-v))*(1+cos(u*tau))*.5+.0);grid('N',shade(c,.95),P,10,6);slab('N','2c1c14',x,y-.03,z+.012,.105,.25,.024,.012)
 for h in (.13,.24):tube('N',shade(c,.6),[(x+.066*cos(t),y+.04+.066*sin(t),z+h) for t in np.linspace(0,tau,13)],.012,5,False);slab('N',gold,x,y-.028,z+h,.03,.012,.03,.006)
def balance(x,y,z,s=1):
 """brass merchant's scale"""
 lathe('N',gold,[(0,0),(.12*s,0),(.125*s,.02*s),(.07*s,.045*s),(.035*s,.08*s),(.05*s,.11*s),(.022*s,.15*s),(.018*s,.40*s),(.035*s,.43*s),(.018*s,.46*s),(.018*s,.54*s),(.034*s,.57*s),(.0,.63*s)],x,y,z,14)
 tube('N',gold,[(x-.25*s,y,z+.50*s),(x-.13*s,y,z+.55*s),(x,y,z+.54*s),(x+.13*s,y,z+.55*s),(x+.25*s,y,z+.50*s)],[.010*s,.016*s,.02*s,.016*s,.010*s],7)
 for k in (-1,1):
  px=x+k*.25*s
  for j in range(3):a=j*tau/3+.5;tube('N',goldd,[(px,y,z+.50*s),(px+.10*s*cos(a),y+.10*s*sin(a),z+.24*s)],.004*s,4)
  lathe('N',gold,[(0,-.035*s),(.07*s,-.022*s),(.11*s,.01*s),(.115*s,.014*s),(.10*s,.01*s),(.05*s,-.012*s),(0,-.018*s)],px,y,z+.235*s,16)
def orders():
 """กระดานออร์เดอร์ — market-orders.webp : roofed notice wall, writing shelf with ledger, stone feet, flowers"""
 L=2.75;a=L/2
 for i in (-1,1):
  for k in range(3):   # stone plinths
   for j in (-1,1):slab('S',pick(('8f8d88','a09c94','84827e')),i*a+j*.17,-.02,.13+k*.235,.33 if k<2 else .30,.62-.07*k,.225,.05)
  slab('S','a39e94',i*a,-.02,.755,.60,.52,.09,.03)
  post(i*a,-.02,1.75,.24,'5e3a22',False,.79);slab('W','6b4428',i*a,-.02,.87,.36,.36,.16,.04);slab('N',goldd,i*a,-.02,.99,.30,.30,.10,.02);slab('N',goldd,i*a,-.02,2.26,.27,.27,.10,.02)
  for t in (-1,1):ball('N',gold,i*a+t*.09,-.18,.99,.02)
  beam3((i*a,-.12,1.95),(i*a,-.60,2.46),.10,.12,'6b4428',-.05);beam3((i*a,.10,1.95),(i*a,.55,2.46),.10,.12,'6b4428',-.05)
  beam3((i*(a-.10),-.04,1.92),(i*(a-.55),-.04,2.36),.09,.10,'6b4428',-.05)
 for k in range(9):slab('W',pick(('6d472b','7a5032','63402a')),-a+.14+(k+.5)*(L-.28)/9,.05,1.62,(L-.28)/9-.008,.06,1.55,.012)
 for z in (.92,2.42):slab('W','5e3a22',0,.0,z,L+.10,.18,.14,.03)
 # roof
 zr=smallroof(L+.62,.74,2.46,3.16,'b4472e c4573a a8402a cc6244 9c3c2a bb5236 b04a30 d06a48'.split(),'6b4428',4,11)
 for i in (-1,1):
  finial_(i*(L/2+.24),0,zr+.05,.80,goldd);slab('W','6b4428',i*(L/2+.24),0,zr,.20,.24,.18,.03)
 # shield on the eave
 zz=2.60;y=-.84;out=[(-.19,.20),(.0,.25),(.19,.20),(.20,-.02),(.12,-.17),(0,-.27),(-.12,-.17),(-.20,-.02)]
 for g,c,d in ((1.18,goldd,0),(1.0,'27426f',.03)):solid(*[[(u*g,y-d+q,zz+v*g) for u,v in out] for q in (.03,-.03)],c)
 lily(0,y-.075,zz+.01,.95)
 # papers: the painting's layout
 rows=[(-1.02,1.98,.32,.52,None,.03),(-.63,2.04,.25,.40,None,-.04),(-.33,1.90,.24,.50,'b02a2a',.02),(.10,1.90,.46,.62,None,-.01),(.58,2.02,.27,.34,None,.03),(.95,1.86,.31,.58,'b02a2a',-.03),(-.98,1.43,.27,.36,'2f4a7a',-.02),(-.62,1.40,.24,.40,'b02a2a',.04),(-.29,1.34,.27,.46,'c8952f',-.03),(.05,1.32,.22,.40,None,.02),(.38,1.40,.26,.40,'b02a2a',.03),(.72,1.38,.20,.30,None,-.04),(1.02,1.28,.26,.42,'b02a2a',.02)]
 for x,z,w,h,s,ro in rows:paper(x,.005,z,w,h,pick(('ecdcb6','e4d2a8','f0e2c0')),True,s,ro)
 # writing shelf
 boards_top(-a+.05,a-.05,-.62,-.06,.90,3,.075,['7d5232','8a5b38','74492b']);slab('W','5e3a22',0,-.60,.82,L-.12,.06,.11,.02)
 for i in (-1,1):beam3((i*(a-.30),-.10,.42),(i*(a-.30),-.56,.80),.09,.10,'6b4428',-.05)
 zt=.945
 for sx,ro in ((-1,.05),(1,-.05)):   # open ledger
  grid('P',lambda u,v:shade('f0e4c6',.86+.16*sin(pi*(u if sx>0 else 1-u)*.5+.7)),lambda u,v,sx=sx:(.12+sx*(.012+.26*(u if sx>0 else 1-u)) if sx>0 else .12-(.012+.26*(1-u)),-.46+.30*v,zt+.025+.035*sin(pi*(u if sx>0 else 1-u))**.7),6,2)
  for k in range(6):
   xx=.12+sx*.14;quad('N','8a7654',[(xx-.09,-.42+k*.04,zt+.066),(xx+.09,-.42+k*.04,zt+.066),(xx+.09,-.412+k*.04,zt+.066),(xx-.09,-.412+k*.04,zt+.066)])
 slab('P','5e3420',.12,-.31,zt+.008,.60,.34,.02,.01)
 chestbox(.86,-.28,zt,.42,.26,.20);paper_flat(.78,-.50,zt+.004,.34,.16)
 for i in range(3):lathe_dir('P',pick(('eadbb6','e2cfa2')),[(.045,0),(.045,.36),(.02,.36),(.02,.33),(0,.33)],(-1.22,-.30+i*.0+(.10 if i==1 else 0)-(.05 if i==2 else 0),zt+.045+(.08 if i==2 else 0)),(1,.06*i,0),10);
 for i in range(2):tube('N','a83028',[(-1.05,-.30+.1*i+.048*cos(t),zt+.045+.048*sin(t)) for t in np.linspace(0,tau,11)],.010,4,False)
 lathe('N',gold,[(0,0),(.07,0),(.075,.012),(.03,.035),(.03,.06),(.05,.075),(.05,.09),(0,.09)],-.74,-.36,zt,12)
 lathe('N','2a2a30',[(0,0),(.05,0),(.055,.05),(.03,.08),(.035,.095),(.02,.095)],-.42,-.40,zt,12);leafblade('f0ece2',(-.42,-.40,zt+.08),2.6,1.25,.36,.075,.25,.1,6,.5)
 hangcloth(-.40,-.665,.93,.26,.56,'27426f',tail='point',hem=gold,emb=lambda x,y,zz:lily(x,y,zz+.02,.62));ball('N',gold,-.40,-.67,.36,.028);
 # side banner with a crest, hanging flower ball, lantern
 lathe_dir('N',goldd,[(0,0),(.022,0),(.022,.56),(0,.56)],(-a,-.10,2.22),(-1,0,0),8);ball('N',gold,-a-.58,-.10,2.22,.045)
 hangcloth(-a-.36,-.11,2.20,.38,.98,'27426f',tail='swallow',hem=gold,emb=lambda x,y,zz:lily(x,y,zz+.08,1.1))
 for k in range(3):t=k*tau/3;tube('P','8a6a3c',[(-a-.02,-.46,2.10),(-a-.02+.14*cos(t),-.46+.14*sin(t),1.70)],.008,4)
 lathe('W','7a5030',[(0,-.12),(.10,-.09),(.16,0),(.15,.01),(0,.0)],-a-.02,-.46,1.70,12);flowerpot(-a-.02,-.46,1.68,.15,11,7,4,5,.12)
 lantern(a+.40,-.10,1.98,1.05,(.30,0))
 wbarrel(-a-.12,-.70,0,.27,.50);flowerpot(-a-.12,-.70,.47,.28,21,9,10,7,.20)
 slab('W','6d472b',a+.10,-.66,.25,.46,.42,.50,.03)
 for zz in (.05,.45):slab('N',goldd,a+.10,-.66,zz,.485,.445,.05,.012)
 hangcloth(a+.10,-.89,.44,.20,.32,'7a5030',tail='point',hem=gold,emb=lambda x,y,z_:lily(x,y,z_,.45));flowerpot(a+.10,-.66,.49,.22,31,7,8,6,.16)
 place('board',0,-.12,L+.6,.92);place('pot',-a-.12,-.70,.30);place('pot',a+.10,-.68,.5,.45)
def chestbox(x,y,z,w,d,h):
 slab('W','6b4228',x,y,z+h/2,w,d,h,.02)
 for e in (-1,1):slab('N',goldd,x+e*(w/2-.03),y,z+h/2,.035,d+.012,h+.012,.006)
 slab('N',goldd,x,y-d/2-.004,z+h*.62,w+.01,.012,.022,.004);slab('N',gold,x,y-d/2-.012,z+h*.52,.06,.02,.07,.01)
def paper_flat(x,y,z,w,d,seal='b02a2a'):
 grid('P','ecdcb6',lambda u,v:(x+(u-.5)*w,y+(v-.5)*d,z+.006+.03*max(0,abs(u-.5)*2-.7)),6,1);lathe('N',seal,[(.03,0),(.03,.012),(0,.016)],x,y,z+.006,10)
# ------------------------------------------------------------------ other stalls
def stall_veg():
 """v1-veg-stand.webp"""
 z,yf,yb=stall(2.45,1.35,2.36,1.92,[CR,'5d8bb5'],8,val=.05,style='flat');f=-.02-(1.35*.9-.16)/2
 slats(-.78,f+.32,z,.62,.52,.15,2)
 for i,(x,y) in enumerate(((-.98,-.10),(-.72,-.14),(-.88,.12),(-.60,.10),(-.82,0))):cabbage(x,f+.32+y,z+(.20 if i<4 else .33),.15)
 slats(-.10,f+.28,z,.58,.44,.13,2)
 for i in range(9):carrot(-.33+i*.055,f+.16+(i%2)*.07,z+.15+.035*(i%3))
 slats(.50,f+.26,z,.50,.40,.12,2)
 for i in range(6):turnip(.36+.14*(i%3),f+.17+.17*(i//3),z+.16,.07)
 fruitcrate(1.02,f+.36,z,.44,.46,.18,RED,.06)
 z2=shelfback(2.4,yb-.08,z)
 for i in range(7):leafy(-.95+i*.32,yb-.30,z2,.17)
 drape(-.92,f-.09,z,.42,.60,'5d8bb5',stripe=lambda u,v:['5d8bb5',CR][int(min(.99,u)*5)%2],fringe=True)
 chalk(1.22+.34,-.62,1.62);tube('N',ironc,[(1.22,-.62,1.72),(1.86,-.62,1.72)],.018,6);tube('N',ironc,[(1.24,-.62,1.46),(1.55,-.62,1.70)],.013,5)
def chalk(x,y,z,w=.34,h=.44):
 for k in (-1,1):tube('N',ironc,[(x+k*w*.35,y,z+.10),(x+k*w*.35,y,z)],.010,4)
 slab('N','2e3230',x,y,z-h/2,w,.03,h,.008)
 for k in (-1,1):slab('W','a87340',x+k*w/2,y,z-h/2,.045,.05,h+.05,.012);slab('W','a87340',x,y,z-h/2+k*h/2,w+.05,.05,.045,.012)
 for s in (-1,1):
  for i in range(4):quad('N','c9ccc4',[(x-.10,y+s*.018,z-.10-i*.075),(x-.10+.12+.02*(i%3),y+s*.018,z-.10-i*.075),(x-.10+.12+.02*(i%3),y+s*.018,z-.088-i*.075),(x-.10,y+s*.018,z-.088-i*.075)][::-s])
def cabbage(x,y,z,r,c='7f9f48'):
 ball('N',shade(c,1.15),x,y,z,r*.74,.9,10,6)
 for ring,(k,e,L) in enumerate(((5,1.25,1.05),(6,.85,1.15),(7,.35,1.1))):
  for i in range(k):leafblade(pick((c,shade(c,.86),shade(c,1.12))),(x+r*.42*cos(i*tau/k+ring),y+r*.42*sin(i*tau/k+ring),z-r*.5),i*tau/k+ring,e,r*L,r*.95,-.45,.32,4,.8)
def carrot(x,y,z,L=.26):
 lathe_dir('N',pick(('e07a28','d86f20','e88a38')),[(0,0),(.012,.02),(.026,.12),(.038,.22),(.036,.25),(.015,.265)],(x,y-.13,z-.03),(rr(-.1,.1),1,.18),9)
 for k in range(4):leafblade(pick(('5d7f30','6b8f3a')),(x,y+.13,z+.02),pi/2+rr(-.5,.5),rr(.2,.9),.20,.05,.5,.2,4)
def turnip(x,y,z,r):
 lathe('N',lambda u,v:lerpc('efe6d8','a2487c',min(1,max(0,(v-.45)*2.4))),[(0,-1.5*r),(.12*r,-1.1*r),(.65*r,-.72*r),(1.0*r,-.1*r),(.95*r,.35*r),(.55*r,.72*r),(0,.8*r)],x,y,z,11)
 for k in range(3):leafblade(pick(('5d7f30','6b8f3a')),(x,y,z+.7*r),k*2.1+x*9,1.1,.17,.06,.5,.2,4)
def leafy(x,y,z,r):
 for i in range(11):leafblade(pick(('4c6e2c','5b7f34','6b8f3e')),(x,y,z),i*2.4,.5+.09*(i%8),r*rr(1.0,1.35),r*.55,.7,.25,4)
def leek(x,y,z,L=.5,d=(.2,0,1)):
 d=np.array(d,float);d/=np.linalg.norm(d);q=np.array([x,y,z])+d*L*.45;tube('N','e8ecd0',[(x,y,z),tuple(q)],.026,8)
 for k in range(6):leafblade(pick(('4f7a3c','3f6a34','6a9450')),tuple(q-d*.04),atan2(d[1],d[0])+rr(-.7,.7),1.15+rr(-.25,.25),L*.75,.045,.35,.3,5)
def stall_green():
 """stall-green.webp : pottery and herbs"""
 z,yf,yb=stall(2.30,1.20,2.24,1.86,['50702f',CR],7);f=-.02-(1.20*.9-.16)/2
 jar(-.92,f+.30,z,.12,.30,'5f7a3c',.5,1)
 jar(-.62,yb-.34,z,.17,.48,'a8562e',.45,2,band_='8a4020');jar(-.62,f+.20,z,.12,.24,'b0603a',.6,0,mouth=.75);jar(-.28,f+.34,z,.135,.44,'b26238',.38,1,band_='8a4020');jar(-.02,yb-.30,z,.11,.32,'7a4028',.45,1);jar(.06,f+.18,z,.10,.18,'b8683e',.7,0,mouth=.85)
 for i,(x,y) in enumerate(((.38,f+.38),(.68,f+.24),(.70,yb-.28))):
  lathe('N',lambda u,v:shade('a8562e',.85+.25*v),[(0,0),(.08,0),(.105,.13),(.12,.13),(.12,.165),(.095,.165),(.09,.12),(0,.12)],x,y,z,14)
  for j in range(30):
   a=j*2.4;d=.02+.06*sqrt(j/30);leafblade(pick(('46622a','56762f','6a8a3c')),(x+d*cos(a),y+d*sin(a),z+.14+.26*(1-j/30)),a,.75,.12,.035,.6,.2,3)
 slats(1.0,f+.34,z,.26,.44,.16,2)
 for i in range(12):spike(.93+.07*(i%3),f+.18+.10*(i//3),z+.12,.34,pick(('8466b8','9a7cc8')))
 leafy(1.0,f+.34,z+.12,.14)
 drape(-.28,f-.09,z,.95,.36,CR,stripe=lambda u,v:'50702f' if u<.14 or u>.86 else CR,fringe=True)
def stall_gold():
 """stall-gold.webp : lanterns, horseshoes and tools"""
 z,yf,yb=stall(2.55,1.25,2.24,1.86,['d59a2c',CR],8);f=-.02-(1.25*.9-.16)/2
 for x,y,s in ((-1.0,f+.36,1.15),(-.66,f+.28,.92)):lantern(x,y,z+.535*s,s)
 drape(-.40,f-.09,z,1.05,.38,CR,fringe=True)
 for x,y,ro in ((-.36,f+.22,.3),(.10,f+.18,-.2),(.02,f+.50,.2)):horseshoe(x,y,z+.02,ro)
 for i,(x,y) in enumerate(((.20,yb-.34),(.55,yb-.30),(.85,f+.52))):   # hammers
  tube('W','9c6a38',[(x-.02,y-.14,z+.04),(x+.10,y+.20,z+.04)],.018,7);slab('N','4d4f56',x+.11,y+.22,z+.055,.18,.075,.09,.02,.33)
 for x in (.52,.70):tongs(x,f+.24,z+.02)
 drape(.62,yb-.62,z,.01,.01,CR) if 0 else None
 rope_coil(1.02,f+.26,z)
def rope_coil(x,y,z):
 for k in range(3):tube('P','b98f58',[(x+(.13-.012*k)*cos(a),y+(.13-.012*k)*sin(a),z+.025+k*.04) for a in np.linspace(0,tau,19)],.024,6,False)
def horseshoe(x,y,z,ro=0,r=.10):
 pts=[(x+r*cos(a+ro)*(.85 if abs(a-pi/2)>2 else 1),y+r*1.15*sin(a+ro),z) for a in np.linspace(-.9,pi+.9,15)];n=len(pts)
 for i in range(n-1):
  p,q=np.array(pts[i]),np.array(pts[i+1]);d=q-p;m=(p+q)/2;slab('N','3f4148',m[0],m[1],m[2],np.linalg.norm(d)+.02,.052,.024,.009,atan2(d[1],d[0]))
def tongs(x,y,z):
 for k in (-1,1):tube('N','45474e',[(x+k*.05,y-.22,z),(x+k*.035,y-.05,z),(x,y+.04,z+.01),(x-k*.05,y+.10,z),(x-k*.015,y+.19,z)],.014,6)
 ball('N','6a6d74',x,y+.04,z+.02,.026,.7)
def stall_blue():
 """market-stall-blue.webp : cloth and pottery"""
 z,yf,yb=stall(2.45,1.30,2.30,1.86,['2c569c',CR],7,val=.18);f=-.02-(1.30*.9-.16)/2;z2=shelfback(2.4,yb-.10,z)
 jar(-.98,f+.30,z,.14,.36,'9fb0c4',.5,2,band_='3a5a94');jar(-.72,f+.42,z,.10,.25,'b0603a',.55)
 for i,c in enumerate(('a83838','d8cba8','2f4f8a')):bolt(-.36+.02*i,f+.16+i*.17,z+.07,.07,.56,c)
 for i,c in enumerate(('c9b78f','31518c')):bolt(-.34,f+.25+i*.17,z+.19,.068,.54,c)
 for i,c in enumerate(('cdb98a','3f7a48','d8cba8')):folded(.24,f+.24,z+i*.09,.46,.30,.09,c,.04*i)
 for i,c in enumerate(('2f4f8a','8c3a40','3f6f6a')):folded(.36,yb-.32,z2+i*.09,.5,.28,.09,c)
 jar(.72,f+.18,z,.11,.26,'5f968c',.55);jar(.92,f+.22,z,.075,.20,'e4dcc4',.6);jar(.95,f+.44,z,.09,.24,'a88a5a',.55)
 for i in range(3):slab('W','7d5029',-.75+i*.42,yb-.30,z2+.12,.34,.24,.24,.02);ball('N',gold,-.75+i*.42,yb-.43,z2+.12,.02)
 drape(-.62,f-.09,z,.48,.50,'eadfc4',hem='4a6ca8',fringe=True,emb=lambda x,y,zz:[ball('N','4a6ca8',x+.05*k,y,zz-.12+.02*(k%2),.014) for k in range(-4,5)])
 lantern(1.40,-.66,1.72,.80,(.18,0));lantern(-1.40,-.66,1.72,.80,(-.18,0))
def stall_bread():
 """stall-red.webp (interior) : bakery stall"""
 z,yf,yb=stall(2.35,1.20,2.24,1.86,['b5342c',CR],7);f=-.02-(1.20*.9-.16)/2;z2=shelfback(2.3,yb-.06,z)
 slats(-.78,f+.28,z,.54,.42,.10,1)
 for i in range(6):bun(-.94+.16*(i%3),f+.18+.19*(i//3),z+.13,.085)
 for i in range(4):loaf(-.22+.0*i,f+.16+i*.135,z+.075,.40,.075)
 for i in range(3):loaf(-.20,f+.22+i*.14,z+.18,.36,.07)
 wicker(.52,f+.34,z,.24,.18);
 for i in range(6):a=i*.45-.9;loaf(.52+.10*sin(a),f+.36,z+.30+.01*i,.42,.05,(sin(a)*.5,.15,1))
 for i in range(4):round_loaf(-.75+i*.45,yb-.30,z2,.15)
 drape(.18,f-.09,z,1.25,.34,'b5342c',hem=CR)
 for x in (.95,):
  for i in range(3):bun(x+.05*(i%2),f+.20+i*.15,z+.05,.075)
def loaf(x,y,z,L,r,d=(1,0,0)):
 o=np.array([x,y,z],float);d=np.array(d,float);d/=np.linalg.norm(d)
 lathe_dir('N',lambda u,v:shade('c8843a',.86+.34*max(0,sin(v*pi*5))**4*(.5+.5*sin(u*tau+1.3))+.10*sin(u*tau)),[(r*sin(pi*(i/14))**.45 if 0<i<14 else 0,L*i/14) for i in range(15)],tuple(o-d*L/2),d,11)
def bun(x,y,z,r):
 lathe('N',lambda u,v:shade('c9803a',.78+.36*v),[(.6*r,-.45*r),(1.0*r,-.15*r),(.98*r,.2*r),(.7*r,.55*r),(.25*r,.70*r),(0,.70*r)],x,y,z,12)
 tube('N','8a4a20',[(x+(.72-.62*t)*r*cos(t*10),y+(.72-.62*t)*r*sin(t*10),z+r*(.56+.18*t)) for t in np.linspace(0,1,16)],.010,4,False)
def round_loaf(x,y,z,r):
 lathe('N',lambda u,v:shade('b8743a',.80+.38*v),[(.7*r,0),(1.0*r,.25*r),(.95*r,.55*r),(.6*r,.85*r),(0,.95*r)],x,y,z,14)
 for k in (-1,0,1):tube('N','e8c890',[(x-.5*r,y+k*.3*r,z+.78*r-.1*abs(k)*r),(x,y+k*.3*r,z+.96*r-.1*abs(k)*r),(x+.5*r,y+k*.3*r,z+.78*r-.1*abs(k)*r)],.012,4)
# ------------------------------------------------------------------ props
def bench():
 """bench.webp : oak slats on cast-iron scroll ends"""
 L=1.42
 for i in range(4):slab('W',pick(('a86b38','b27642','9c6232')),0,-.20+i*.125,.44-.008*i,L,.108,.045,.018)
 for i in range(3):slab('W',pick(('a86b38','b27642','9c6232')),0,.265+i*.028,.62+i*.135,L,.04,.118,.018,0)
 for k in (-1,1):
  x=k*(L/2-.02)
  tube('N',ironc,[(x,-.34,.02),(x,-.30,.06),(x,-.25,.22),(x,-.24,.36),(x,-.26,.42)],[.035,.028,.026,.028,.03],8);tube('N',ironc,[(x,.30,.02),(x,.27,.08),(x,.22,.24),(x,.22,.40),(x,.27,.62),(x,.345,.92),(x,.36,1.0),(x,.33,1.04),(x,.30,1.02)],[.035,.028,.026,.03,.028,.028,.03,.03,.02],8)
  tube('N',ironc,[(x,-.27,.41),(x,0,.40),(x,.23,.40)],.028,8);tube('N',ironc,[(x,.27,.66),(x,.10,.69),(x,-.12,.68),(x,-.27,.64)]+arcp(-.27,.555,.085,pi/2,pi/2+5.2,14,x,'yz'),.026,8);tube('N',ironc,arcp(-.14,.52,.07,-.5,5.0,12,x,'yz'),.018,6)
  for y in (-.34,.30):ball('N',ironc,x,y,.03,.045,.6)
  for i in range(3):ball('N','8a8084',k*(L/2-.10),.245+i*.028,.62+i*.135,.014,1,6,3)
 place('bench',0,.03,L+.1,.72)
def lamp_post():
 """lamp-post.webp : stepped fluted iron post, glass lantern"""
 c='3c3b42';lathe('N',c,[(.20,0),(.20,.06),(.175,.08),(.175,.15),(.15,.17),(.13,.20),(.125,.44),(.145,.46),(.145,.50),(.09,.54),(.075,.60),(.065,.66),(.085,.69),(.065,.72),(.05,.80),(.045,1.70),(.06,1.72),(.075,1.76),(.055,1.80),(.045,1.84),(.05,1.90),(.10,1.98),(.115,2.0),(.115,2.03),(0,2.03)],n=16)
 for i in range(8):a=i*tau/8;tube('N',shade(c,1.25),[(.048*cos(a),.048*sin(a),.80),(.043*cos(a),.043*sin(a),1.70)],.009,4)
 for i in range(4):a=i*pi/2+pi/4;slab('N',shade(c,.8),.128*cos(a),.128*sin(a),.32,.012,.10,.18,.004,a)
 lamps.append((0,0,2.22));lathe('G','ffdf68',[(.095,2.04),(.155,2.38)],n=6)
 for i in range(6):a=i*tau/6;tube('N',c,[(.10*cos(a),.10*sin(a),2.03),(.165*cos(a),.165*sin(a),2.40)],.013,5)
 for h,r in ((2.04,.108),(2.39,.168)):tube('N',c,[(r*cos(i*tau/6),r*sin(i*tau/6),h) for i in range(7)],.018,6,False)
 lathe('N',c,[(.20,2.39),(.195,2.42),(.13,2.50),(.085,2.56),(.075,2.58),(.05,2.61),(.03,2.64),(.045,2.67),(.02,2.71),(0,2.76)],n=6);lathe('N',c,[(.03,2.62),(.045,2.655),(.02,2.70),(0,2.78)],n=10)
 place('lamp',0,0,.22)
def wheel(x,y,z,r,t=.07,ax='y',n=22,spokes=10):
 d=(0,1,0) if ax=='y' else (1,0,0);q=lambda a,s,o=0:(x+s*cos(a),y+o,z+s*sin(a)) if ax=='y' else (x+o,y+s*cos(a),z+s*sin(a));o=tuple(np.array([x,y,z],float)-np.array(d)*t/2)
 lathe_dir('W','8d5a30',[(r*.80,.008),(r*.80,t-.008),(r*.82,t),(r*.955,t),(r*.955,0),(r*.82,0),(r*.80,.008)],o,d,n)
 lathe_dir('N','55525a',[(r*.95,-.006),(r*.99,-.006),(r,.006),(r,t-.006),(r*.99,t+.006),(r*.95,t+.006)],o,d,n)
 for i in range(spokes):a=i*tau/spokes+.1;tube('W','a06a38',[q(a,r*.14),q(a,r*.45),q(a,r*.82)],[r*.055,r*.042,r*.05],7)
 lathe_dir('W','7a4c28',[(0,-.05),(r*.13,-.045),(r*.17,-.01),(r*.19,t/2),(r*.17,t+.01),(r*.13,t+.045),(0,t+.05)],o,d,12);lathe_dir('N','6a6670',[(r*.10,-.065),(r*.10,-.045)],o,d,10)
 for e in (-.055,t+.055):c=tuple(np.array(o)+np.array(d)*e);ball('N','6a6670',*c,r*.09,1,8,4)
 for i in range(6):a=i*tau/6+.4;ball('N','8a8790',*q(a,r*.89,t/2+.004),.014,1,5,3);ball('N','8a8790',*q(a,r*.89,-t/2-.004),.014,1,5,3)
def turnfork(x0,p1,w=.0):pass
def wheelbarrow():
 """v1-wheelbarrow.webp"""
 def side(a,b,c,d,n=3):
  for i in range(n):
   f0,f1=i/n+.012,(i+1)/n-.012;L=lambda p,q,f:tuple(np.array(p)*(1-f)+np.array(q)*f);pp=[L(a,d,f0),L(b,c,f0),L(b,c,f1),L(a,d,f1)];cc=pick(woods)
   uv=[(0,0),(1,0),(1,1),(0,1)];nrm=np.cross(np.subtract(pp[1],pp[0]),np.subtract(pp[3],pp[0]));nrm/=np.linalg.norm(nrm);bk=[tuple(np.array(p)-nrm*.03) for p in pp]
   quad('W',cc,pp,uv,(.05,.1+.2*i,.7,.2));quad('W',cc,bk[::-1],uv,(.05,.1+.2*i,.7,.2))
   for k in range(4):quad('W',shade(cc,.85),[pp[k],bk[k],bk[(k+1)%4],pp[(k+1)%4]])
 z0,z1=.40,.70;lo=[(-.42,-.20,z0),(.28,-.20,z0),(.28,.20,z0),(-.42,.20,z0)];hi=[(-.50,-.31,z1),(.46,-.31,z1),(.46,.31,z1),(-.50,.31,z1)]
 for i in range(4):j=(i+1)%4;side(lo[i],lo[j],hi[j],hi[i]);tube('W','8a5a30',[lo[i],hi[i]],.028,7);tube('W','a06c3a',[hi[i],hi[j]],.024,7)
 slab('W','6d4526',-.07,0,z0-.01,.72,.42,.04,.012)
 for k in (-1,1):
  tube('W','9c6636',[(.68,k*.09,.26),(.30,k*.19,.34),(-.45,k*.25,.40),(-.75,k*.27,.52),(-.93,k*.27,.60),(-1.02,k*.27,.60)],[.028,.032,.032,.028,.026,.03],8);beam3((-.38,k*.24,.40),(-.44,k*.26,0),.055,.06,'8a5a30');beam3((-.20,k*.24,.36),(-.42,k*.25,.10),.035,.04,'8a5a30')
 wheel(.66,0,.255,.255,.06,'y',20,8)
 strawmound(-.05,0,z1-.09,.42,.26,.15)
 for x,y in ((.10,-.10),(.28,-.02),(.24,-.18)):turnip(x,y,z1+.06,.078)
 tube('W','a87340',[(.52,.30,.10),(.34,.34,1.18)],.020,7);
 for k in (-1,0,1):tube('N','4a4c52',[(.52,.30+k*.0,.14),(.525,.30+k*.05,.08),(.54,.30+k*.055,-.0+.02)],.010,5)
 place('barrow',-.12,0,1.75,.66)
def strawmound(x,y,z,rx,ry,h,n=110,seed=2):
 g=R.Random(seed);lathe('N','b98e36',[(1,0),(.85,h*.45),(.5,h*.85),(0,h)],x,y,z,16,rx,ry)
 for i in range(n):
  a=g.uniform(0,tau);d=sqrt(g.random())*1.02;px,py=x+rx*d*cos(a),y+ry*d*sin(a);pz=z+h*(1-d*d*.9)+.006;b=g.uniform(0,tau);L=g.uniform(.05,.11)
  tube('N',g.choice(('e2bf62','cfa544','f0d078','b98e36')),[(px-L*cos(b),py-L*sin(b),pz-.02),(px,py,pz+.012),(px+L*cos(b),py+L*sin(b),pz-.005+g.uniform(-.03,.05))],.0065,4,False)
def straws(P,n,seed):
 """loose straws lying on a surface point sampler P() → (point, normal, along)"""
 g=R.Random(seed)
 for i in range(n):
  p,nr,t,b=P(g);a=g.uniform(0,tau);L=g.uniform(.035,.085);d=t*cos(a)+b*sin(a);q=p+nr*.006
  tube('N',g.choice(('e2bf62','cfa544','f0d078','c69a3c','dcb656')),[tuple(q-d*L),tuple(q+nr*.010),tuple(q+d*L+nr*g.uniform(-.005,.028))],.0062,4,False)
def hay():
 """hay.webp : two stacked bales"""
 def bale(cx,cy,z,w,d,h,rot,seed):
  slab('N','c2963c',cx,cy,z+h/2,w,d,h,.055,rot);ca,sa=cos(rot),sin(rot);T=lambda a,b,c:np.array([cx+a*ca-b*sa,cy+a*sa+b*ca,z+h/2+c]);V3=lambda a,b,c:np.array([a*ca-b*sa,a*sa+b*ca,c],float)
  def smp(g):
   k=g.choice((0,0,0,1,1,2,2,3,4));u,v=g.uniform(-.49,.49),g.uniform(-.48,.48)
   if k==0:return T(u*w,v*d,h/2),V3(0,0,1),V3(1,0,0),V3(0,1,0)
   if k in (1,3):s=-1 if k==1 else 1;return T(u*w,s*d/2,v*h),V3(0,s,0),V3(1,0,0),V3(0,0,1)
   s=1 if k==2 else -1;return T(s*w/2,u*d,v*h),V3(s,0,0),V3(0,1,0),V3(0,0,1)
  straws(smp,430,seed)
  for f in (-.24,.24):
   e=.012;p=[T(f*w,-d/2-e,-h/2),T(f*w,-d/2-e,h/2-.03),T(f*w,-d/2+.03,h/2+e),T(f*w,d/2-.03,h/2+e),T(f*w,d/2+e,h/2-.03),T(f*w,d/2+e,-h/2)];tube('P','8a6434',[tuple(q) for q in p],.017,6)
 bale(0,0,0,1.05,.62,.40,0,1);bale(-.02,.02,.40,.98,.58,.38,.06,2)
 strawmound(.1,-.36,0,.55,.16,.03,40,5);place('hay',0,0,1.12,.70)
def fruit_crate():
 """fruit-crate.webp"""
 slats(0,0,0,.66,.60,.42);fruitheap(0,0,.40,.58,.52,RED+['c04a30','b9b945','c9c04e','e08a2c','e59a3a'],.075,2)
 for x,y,c in ((.20,-.40,'b8322b'),(.34,-.36,'c9b04a'),(.44,-.30,'e08a2c')):(pear if c=='c9b04a' else apple)(x,y,.066,.075,c)
 for i in range(3):leafblade('5b7f34',(.0+.18*(i-1),-.05,.60),i*2,.5,.13,.06)
 place('crate',0,0,.72,.66)
def veg_basket():
 """veg-basket.webp"""
 wicker(0,0,0,.36,.36,handles=2)
 for i in range(6):carrot(-.20+.03*i,-.16+.02*i,.44+.018*(i%2),.26)
 cabbage(.02,.02,.46,.17,'5f8038');cabbage(.06,-.20,.42,.13,'7f9f48');leafy(-.10,.18,.40,.24)
 for x,y in ((.22,-.12),(.28,.02)):turnip(x,y,.44,.075)
 for k in range(3):leek(.17+.04*k,.14,.36,.55,(.35+.08*k,.12,1))
 place('basket',0,0,.40)
def cheese_table():
 """cheese-table.webp"""
 boards_top(-.46,.46,-.30,.30,.58,3,.06)
 for i in (-1,1):
  for j in (-1,1):beam3((i*.38,j*.24,.56),(i*.44,j*.28,0),.075,.075,'8a5a30')
  beam3((i*.41,-.25,.20),(i*.41,.25,.20),.05,.055,'8a5a30')
 beam3((-.41,0,.20),(.41,0,.20),.05,.055,'8a5a30');wheel(-.52,-.16,.17,.17,.04,'x',16,8)
 z=.615;slab('W','9c6636',-.12,.07,z+.012,.56,.38,.024,.012)
 def wedge(x,y,zz,r,h,a0,a1,c='e3b84e'):
  n=max(3,int((a1-a0)/.25));P=lambda u,v:(x+r*cos(a0+(a1-a0)*u),y+r*sin(a0+(a1-a0)*u),zz+h*v)
  grid('N',lambda u,v:shade('d9a63c',.9+.15*v),P,n,2)
  for v,s in ((1,1),(0,-1)):
   for i in range(n):p=[(x,y,zz+h*v),P(i/n,v),P((i+1)/n,v)];quad('N',shade(c,1.08),p if s>0 else p[::-1])
  for a,s in ((a0,1),(a1,-1)):p=[(x,y,zz),(x+r*cos(a),y+r*sin(a),zz),(x+r*cos(a),y+r*sin(a),zz+h),(x,y,zz+h)];quad('N',shade(c,1.12),p if s>0 else p[::-1]);[lathe_dir('N','b98a34',[(.018,0),(0,.001)],(x+q*r*cos(a)+s*.003*sin(a),y+q*r*sin(a)-s*.003*cos(a),zz+h*w_),(s*sin(a),-s*cos(a),0),8) for q,w_ in ((.4,.4),(.7,.65),(.75,.28))]
 wedge(-.22,.12,z+.024,.19,.15,-.1,5.3);wedge(-.02,-.09,z+.024,.16,.10,3.6,4.8);wedge(.12,.14,z+.024,.16,.13,3.5,4.6)
 slab('N','c98a3c',.17,.20,z+.05,.13,.10,.09,.015)
 lathe('N','8c4526',[(0,0),(.09,0),(.13,.06),(.14,.10),(.125,.10),(.11,.05),(0,.04)],.33,.05,z,16);slab('N','f0dc92',.33,.05,z+.11,.10,.09,.06,.012)
 tube('W','b5622c',[(.05,-.24,z+.015),(.15,-.22,z+.015)],.018,6);quad('N','c4c9ce',[(.15,-.235,z+.02),(.36,-.19,z+.02),(.34,-.165,z+.02),(.15,-.205,z+.02)])
 drape(-.18,-.31,z,.34,.36,'eadfc6',stripe=lambda u,v:'b8473c' if .62<v<.68 or .74<v<.77 else 'eadfc6',hem='d8c8a4')
 place('table',0,0,1.05,.66)
def cloth_shelf():
 """cloth-shelf.webp"""
 W=1.35;D=.42
 for k in (-1,1):
  planks_y(-D/2+.02,D/2-.02,k*W/2,.08,.96,3,.055);slab('W','8a5a30',k*W/2,-D/2+.02,.50,.085,.07,1.0,.02);slab('W','8a5a30',k*W/2,D/2-.02,.52,.085,.07,1.04,.02);slab('W','6d4526',k*W/2,0,.05,.13,D+.10,.10,.025);slab('W','a06c3a',k*W/2,D/2-.03,1.06,.12,.12,.08,.03)
  for z in (.30,.80):band(k*W/2,-D/2+.02,z,.10,.06)
 for z in (.12,.43,.70,.95):boards_top(-W/2,W/2,-D/2,D/2,z,2,.045)
 planks(-W/2,W/2,D/2-.02,.1,.95,7,.03)
 for i,cs in enumerate(((['d8b0a8','e4c4b8','cfa098'],['4f6a3c','3f5a34','5d7a48'],['2f4a7a','28406c','3a5a90'],['d8cba0','c9b98a','e4dab8']),(['3a5a8c','2f4a7a','456aa0'],['a83a34','982e2c','b84a40'],['35503a','2c4632','40604a'],['d9a838','c99a2c','e2b850']))):
  for j,c in enumerate(cs):folded(-.48+j*.32,-.02,(.145,.455)[i],.28,.34,.22 if i==0 else .19,c[0],rr(-.03,.03));
 for j,c in enumerate(('8c6aa0','c4642c','3f6f6a','b8a878')):folded(-.48+j*.32,-.0,.725,.28,.32,.15,c)
 z=.975
 grid('P',lambda u,v:shade('27447c',1.0 if .12<u<.88 else 1.0) if .12<u<.88 else 'c9a04c',lambda u,v:(-.46+.34*(u-.5),(.20-.42*min(1,v*1.7)),z+.008-(max(0,v-.588)*.55)),8,8,two=True)
 for i,(c,x) in enumerate((('a83a34',-.02),('2f4f8a',.14),('b8322b',.30),('4f7a3c',.44))):
  h=.20-.02*i;lathe('W','c99a54',[(0,0),(.045,0),(.045,.02),(.018,.03),(.018,h-.03),(.045,h-.02),(.045,h),(0,h)],x,.04,z,12);lathe('P',c,[(.02,.03),(.036,.04),(.036,h-.04),(.02,h-.03)],x,.04,z,12)
 bolt(.50,-.10,z+.04,.035,.13,'e4dcc4',(.8,-.6))
 place('shelf',0,0,W+.12,D+.08)
def woodpile():
 """woodpile.webp : stacked logs with a chopping block and axe"""
 r=.088;n=8
 for l in range(5):
  k=n-l
  for i in range(k):
   x=(i-(k-1)/2)*r*2.02-.12;z=r+l*r*1.76
   if l==4 and i in (2,3):slab('W','c98f50',x,.14,z-.01,.13,.66,.10,.02,rr(-.05,.05));continue
   logr(x,.14,z,r*rr(.90,1.04),.68+rr(-.04,.04),'y',pick(('7a5636','8a6440','6d4a2e')),seed=l*9+i)
 stump(.52,-.34);place('logs',-.12,.14,1.50,.72);place('stump',.52,-.36,.24)
def stump(x,y,r=.20,h=.40):
 g=R.Random(5);w=[1+g.uniform(-.05,.05) for _ in range(18)]
 grid('W',lambda u,v:shade('8a623c',.75+.35*(int(round(u*18))%2)),lambda u,v:(x+r*w[int(round(u*18))%18]*(1.12-.12*min(1,v*2))*cos(u*tau),y+r*w[int(round(u*18))%18]*(1.12-.12*min(1,v*2))*sin(u*tau),h*v),18,3,swap=True)
 for q0,q1,c in ((1,.9,'7a5636'),(.9,.66,'dcb070'),(.66,.60,'bb8a4a'),(.60,.36,'dcb070'),(.36,.30,'bb8a4a'),(.30,0,'cf9f5e')):lathe('N',c,[(r*q0,h),(r*q1,h+.004)],x,y,0,18)
 tube('W','a06a38',[(x+.03,y-.02,h+.10),(x+.22,y+.04,h+.27),(x+.44,y+.09,h+.40),(x+.52,y+.10,h+.42)],[.018,.02,.02,.026],8)
 o=np.array([x+.02,y-.02,h]);P=[(-.085,.0),(-.07,.10),(-.0,.17),(.045,.16),(.05,.08),(.055,-.03)]
 for s in (-1,1):p=[tuple(o+np.array((a,s*(.004+.02*max(0,b/.17)),b))) for a,b in P];quad('N','8f959b' if s<0 else '6f757b',p if s>0 else p[::-1]);quad('N','8f959b',p[::-1] if s>0 else p)
 for a,b,ro in ((.28,-.14,.4),(-.26,-.10,1.2),(.10,-.28,.1)):slab('W','d0a060',x+a,y+b,.02,.09,.045,.03,.008,ro)
def sack_pile():
 """sack-pile.webp"""
 wsack(-.20,.16,0,.23,.62,seed=1);wsack(.20,.04,0,.24,.50,open_=True,seed=2);wsack(-.10,-.24,0,.165,.38,seed=3)
 tube('W','a06a38',[(.24,.02,.42),(.36,-.02,.62)],.016,6);slab('W','a06a38',.22,.02,.42,.10,.07,.05,.015,.3);place('sacks',.0,0,.88,.72)
def crate_stack():
 """crate-stack.webp : two iron-cornered crates"""
 ironcrate(0,0,0,.74,.60);ironcrate(-.03,.03,.60,.52,.42,.08);place('crate',0,0,.80,.80)
def ironcrate(x,y,z,s,h,ro=0):
 sv=(X,Y,A,B);ca,sa=cos(ro),sin(ro);T=lambda a,b:(x+a*ca-b*sa,y+a*sa+b*ca);t=.035;e=s/2
 slab('W','7d5029',x,y,z+h/2,s-.05,s-.05,h-.04,.01,ro)
 for k in range(5):
  q=(k-2)*(s-.10)/5
  for sgn in (-1,1):
   slab('W',pick(woods),*T(q,sgn*(e-.022)),z+h/2,(s-.10)/5-.008,.03,h-.06,.008,ro);slab('W',pick(woods),*T(sgn*(e-.022),q),z+h/2,.03,(s-.10)/5-.008,h-.06,.008,ro)
  slab('W',pick(woods),*T(q,0),z+h-.012,(s-.10)/5-.008,s-.08,.03,.008,ro)
 for a in (-1,1):
  for zz in (z+.045,z+h-.045):slab('W','a87340',*T(0,a*e),zz,s,.045,.085,.014,ro);slab('W','a87340',*T(a*e,0),zz,.045,s,.085,.014,ro)
  for b in (-1,1):
   slab('W','a87340',*T(a*(e-.03),b*(e-.0)),z+h/2,.085,.045,h,.014,ro);slab('W','a87340',*T(a*(e),b*(e-.03)),z+h/2,.045,.085,h,.014,ro)
   for zz in (z+.055,z+h-.055):
    slab('N','5a585e',*T(a*(e-.022),b*(e-.022)),zz,.125,.125,.13,.018,ro)
    ball('N','97949c',*T(a*(e-.04),b*(e+.046)),zz,.014,1,6,3);ball('N','97949c',*T(a*(e+.046),b*(e-.04)),zz,.014,1,6,3)
 L=s-.12
 for sgn in (-1,1):
  for ax_ in (0,1):
   n0=len(V);k=1 if sgn<0 else -1;p=(T(-L/2,sgn*(e-.0)),T(L/2,sgn*(e-.0))) if ax_==0 else (T(sgn*e,-L/2),T(sgn*e,L/2));beam3((*p[0],z+.10),(*p[1],z+h-.10),.035,.075,'a87340')
def ingots():
 """ingots.webp : iron bars on a pallet"""
 boards_top(-.52,.52,-.40,.40,.17,4,.055)
 for i in (-1,1):
  slab('W','7d5029',i*.42,0,.115,.12,.78,.06,.015)
  for j in (-1,1):slab('W','8a5a30',i*.42,j*.32,.05,.13,.13,.10,.02);ball('N','6a6670',i*.42,j*.36,.205,.016,1,6,3)
 z=.20
 for l,(nx,ny,c) in enumerate(((3,3,'565a62'),(2,3,'60646c'),(1,3,'7a5a4a'))):
  for i in range(nx):
   for j in range(ny if l<2 else 2):ingot((i-(nx-1)/2)*.30,(j-((ny if l<2 else 2)-1)/2)*.225,z+l*.115,.285,.21,.112,shade(c,rr(.88,1.14)) if l<2 or i%2 else c)
 place('ingots',0,0,1.08,.84)
def rackposts(W,D,h):
 for k in (-1,1):
  post(k*W/2,.10,h,.10,'8a5a30',False);slab('W','a06c3a',k*W/2,.10,h+.04,.14,.14,.08,.025);slab('W','6d4526',k*W/2,0,.05,.15,D,.10,.03);beam3((k*W/2,-D/2+.05,.08),(k*W/2,.06,.44),.07,.09,'8a5a30',.03);band(k*W/2,.10,h-.14,.125,.07)
def weapon_display():
 """weapon-display.webp : boarded rack with swords, mace, bow, axe, knives"""
 W=1.55;rackposts(W,.56,1.06);planks(-W/2+.05,W/2-.05,.13,.12,1.0,9,.035)
 slab('W','8a5a30',0,.06,.58,W-.08,.09,.09,.02);slab('W','8a5a30',0,-.02,.13,W-.08,.22,.09,.025);slab('W','a06c3a',0,.10,1.0,W-.06,.07,.08,.02)
 for i,x in enumerate((-.60,-.38,-.12)):sword(x,.0+.02*i,1.12-.05*i,.62-.06*i,(.10-.05*i,.06,-1),(1,0,0),guard=(gold,gold,'8f959b')[i],grip=('7a3a28','7a3a28','2f4a6a')[i])
 tube('W','7a4a28',[(.16,.02,.62),(.16,.02,.96)],.018,7);ball('N','6f747b',.16,.02,1.04,.085,1,12,8)
 for i in range(14):
  a=i*2.4;t=acos(1-2*(i+.5)/14);d=np.array((sin(t)*cos(a),sin(t)*sin(a),cos(t)));lathe_dir('N','a4a9ae',[(.014,0),(0,.045)],tuple(np.array((.16,.02,1.04))+d*.078),d,5)
 tube('W','9c6636',[(.60,.0,1.16),(.52,0,1.08),(.46,0,.90),(.50,0,.72),(.60,0,.60)],[.008,.014,.017,.014,.008],7);tube('N','e4dcc4',[(.60,0,1.16),(.60,0,.60)],.004,4)
 for i,x in enumerate((-.62,-.46,-.30,-.16)):sword(x,-.03,.50,.24,(0,0,-1),(1,0,0),guard=(steel,steel,gold,steel)[i])
 tube('W','8a5a30',[(.22,-.06,.16),(.22,-.06,.60)],.017,7)
 for k in (-1,1):
  arc=[(.22+k*(.13+.085*sin(t)),.385-.175*cos(t)) for t in np.linspace(0,pi,11)];mid=[(.22+k*(.03+.10*abs(2*i/10-1)**1.8),.385+(i/10-.5)*(.11+.22*abs(2*i/10-1)**1.6)) for i in range(11)]
  for lo,hi,c in ((0,.72,'7a828b'),(.72,1,'c3c9ce')):   # dark cheek, bright ground edge
   Q=lambda u,v:tuple(mid[int(round(u*10))][j]+(arc[int(round(u*10))][j]-mid[int(round(u*10))][j])*(lo+(hi-lo)*v) for j in (0,1))
   grid('N',c,lambda u,v:(Q(u,v)[0],-.085+.012*(lo+(hi-lo)*v),Q(u,v)[1]),10,1,two=True)
 for z,n in ((.80,6),(.36,5)):
  for i in range(n):ball('N','6a6670',-W/2+.15+i*(W-.3)/(n-1),.085 if z>.5 else .09,z,.013,1,5,3)
 lathe_dir('N','5f6a74',[(.11,0),(.10,.02),(.03,.04),(0,.045)],(W/2+.055,.05,.42),(1,0,0),6);place('rack',0,0,W+.16,.58)
def rack_weapons():
 """rack-weapons.webp : swords and spears"""
 W=1.02;rackposts(W,.50,.80)
 for z in (.22,.72):slab('W','a06c3a',0,.10,z,W,.07,.09,.02);
 slab('W','8a5a30',0,-.02,.14,W,.26,.08,.022)
 for i,(x,L,g,p) in enumerate(((-.22,.62,steel,'7a3a28'),(.02,.68,gold,'2c2620'),(.25,.56,steel,'7a3a28'))):sword(x,-.01,.86-.03*(i%2),L,(0,.02,-1),(1,0,0),guard=g,grip=p)
 for x in (-.42,.42):
  tube('W','8a5a30',[(x,.02,.14),(x,.02,1.28)],.018,7);lathe('N','6a6e76',[(.022,1.18),(.03,1.24),(.022,1.28),(.02,1.30)],x,.02,0,8)
  for s in (-1,1):
   for k in (-1,1):q=[(x,.02+s*.016,1.30),(x+k*.055,.02,1.38),(x,.02+s*.012,1.60)];quad('N','aab0b6' if k>0 else '8a9096',q);quad('N','aab0b6' if k>0 else '8a9096',q[::-1])
 place('rack',0,0,W+.16,.52)
def trunk():
 """trunk.webp"""
 chest(0,0,0,.95,.58,.62,c='8d5a30');place('chest',0,0,1.0,.64)
def till_scale():
 """till-scale.webp : counter chest with scale, coins, cash box and bell"""
 W,D,H=.86,.56,.56
 slab('W','8a5a30',0,0,H/2+.03,W-.06,D-.06,H-.04,.015);slab('W','a87340',0,0,H+.03,W+.06,D+.06,.06,.025);slab('W','6d4526',0,0,.045,W+.04,D+.04,.09,.025)
 for a in (-1,1):
  for b in (-1,1):slab('W','a06c3a',a*(W/2-.03),b*(D/2-.03),H/2,.08,.08,H,.018)
  slab('W','9c6636',0,a*(D/2-.012),H*.68,W-.20,.03,H*.34,.012);slab('W','9c6636',0,a*(D/2-.012),H*.27,W-.20,.03,H*.26,.012);slab('W','9c6636',a*(W/2-.012),0,H*.5,.03,D-.18,H*.6,.012)
 tube('N',ironc,[(-.08,-D/2-.01,H*.72),(-.07,-D/2-.045,H*.68),(.07,-D/2-.045,H*.68),(.08,-D/2-.01,H*.72)],.012,6);ball('N',gold,0,-D/2-.01,H*.30,.02)
 z=H+.06;balance(-.12,.10,z,.92)
 for x,y,k in ((-.18,-.17,5),(-.06,-.20,7),(.05,-.12,4),(.0,-.04,9)):
  for i in range(k):lathe('N',shade(gold,rr(.9,1.12)),[(0,0),(.036,0),(.038,.007),(.036,.015),(0,.015)],x+rr(-.004,.004),y+rr(-.004,.004),z+i*.016,12)
 slab('N','4c4a50',.27,.10,z+.075,.24,.20,.15,.02);slab('N','5a585e',.27,.10,z+.155,.255,.215,.05,.02);slab('N',gold,.27,-.005,z+.11,.04,.02,.05,.008);tube('N',gold,[(.22,.10,z+.18),(.23,.10,z+.215),(.31,.10,z+.215),(.32,.10,z+.18)],.010,5)
 lathe('N',gold,[(0,0),(.075,0),(.075,.012),(.062,.02),(.055,.055),(.03,.078),(.012,.082),(.014,.10),(0,.108)],.25,-.17,z,14);place('till',0,0,W+.08,D+.08)
def banner_pole():
 """banner-pole.webp"""
 for i in range(4):a=i*pi/2;slab('S','a7a195',.075*cos(a+.785),.075*sin(a+.785),.09,.15,.15,.18,.04)
 lathe('W','8a5a30',[(.055,.16),(.05,.6),(.042,2.55)],n=12);
 for z in (.24,.62,.70):tube('N','55525a',[(.062*cos(a),.062*sin(a),z) for a in np.linspace(0,tau,13)],.018,6,False)
 lathe_dir('W','6d4526',[(0,0),(.026,.0),(.026,.62),(0,.62)],(-.31,-.055,2.36),(1,0,0),8)
 for k in (-1,1):lathe_dir('N',gold,[(.03,0),(.045,.02),(.035,.05),(0,.06)],(k*.31,-.055,2.36),(k,0,0),8)
 rope_tie(0,-.02,2.31,.06,3)
 hangcloth(0,-.075,2.35,.50,1.30,'2747a0',hem=gold,tail='swallow',nx=10,ny=8,emb=lambda x,y,z:star8(x,y-.002,z+.06,.20))
 lathe('N','55525a',[(.045,2.52),(.06,2.56),(.04,2.60),(.055,2.64),(.03,2.68)],n=8)
 for s in (0,1):
  for k in (-1,1):
   for q in (-1,1):p=[(0,q*.018 if not s else 0,2.68),((k*.07) if not s else 0,(k*.07) if s else 0,2.78),(0,0,3.0)];quad('N','73707a',p);quad('N','73707a',p[::-1])
 place('pole',0,0,.18)
def planter_box(W,D,H):
 for i in range(2):
  zz=H*(i+.5)/2
  for k in (-1,1):slab('W',pick(('85552d','7a4c28')),0,k*(D/2),zz,W,.045,H/2-.01,.015);slab('W',pick(('85552d','7a4c28')),k*W/2,0,zz,.045,D,H/2-.01,.015)
 for a in (-1,1):
  for b in (-1,1):slab('W','9c6636',a*W/2,b*D/2,H/2+.02,.09,.09,H+.04,.02);band(a*W/2,b*D/2,H-.05,.11,.07)
 slab('N','3e2a1c',0,0,H*.8,W-.04,D-.04,.06,.01)
def flower_box():
 """flower-box.webp : red zinnias, white daisies, lavender, trailing ivy"""
 W,D,H=1.45,.42,.34;planter_box(W,D,H);g=R.Random(4)
 for i in range(7):tufted(-W/2+.13+i*.20,rr(-.03,.03),H-.02,.18,.15,('4f6b2a','5f7d33','6d8a3c','466226'),22,.14,.075,i)
 for i in range(17):x=-.62+.42*g.random();zinnia(x,g.uniform(-.17,.15),H+.17+g.uniform(-.03,.04),.075,g.choice(('c42a22','d43a2c','b02020')))
 for i in range(20):daisy(-.20+.52*g.random(),g.uniform(-.18,.16),H+.17+g.uniform(-.02,.05),.062,'f6f2ea')
 for i in range(13):spike(.30+.28*g.random(),g.uniform(-.13,.15),H+.10,g.uniform(.22,.32),g.choice(('6a50b0','8068c4','5a44a0')))
 for i in range(6):zinnia(.55+.13*g.random(),g.uniform(-.16,.14),H+.17,.07,'c42a22')
 for i in range(8):ivytrail(-W/2+.12+i*.175,-D/2-.01,H+.02,0,-1,g.uniform(.16,.36),seed=i)
 for i in range(2):ivytrail(W/2+.01,-.1+i*.2,H+.02,1,0,.3,seed=i+20)
 place('planter',0,0,W+.08,D+.08)
def zinnia(x,y,z,r,c):
 for q,n,dz in ((1,9,0),(.72,8,.014),(.42,6,.026)):daisy(x,y,z+dz,r*q,shade(c,1.18-.25*q),'e0a030',n)
def flower_bed():
 """flower-bed.webp : oval stone-edged bed"""
 rx,ry=.95,.55;n=24;g=R.Random(3)
 for i in range(n):
  a=i*tau/n;b=a+tau/n*.5;x,y=rx*cos(b),ry*sin(b);t=atan2(ry*cos(b),-rx*sin(b));L=hypot(rx*sin(b),ry*cos(b))*tau/n;slab('S',g.choice(('a3a09a','938f88','b3ada2','8a8780')),x,y,.075,L*.94,.13,.15+g.uniform(-.015,.02),.035,t)
 lathe('N','3e2a1c',[(1,0),(.96,.08),(0,.12)],n=22,sx=rx-.05,sy=ry-.05)
 for i in range(26):
  a=i*2.4;d=.86*sqrt((i+.5)/26);tufted(d*rx*cos(a),d*ry*sin(a),.09,.15,.12,('4f6b2a','5f7d33','6d8a3c','3f5c26'),12,.13,.07,i)
 for i in range(60):
  a=g.uniform(0,tau);d=.86*sqrt(g.random());u,v=d*cos(a),d*sin(a);x,y=rx*u,ry*v;z=.27+.05*(1-d)+g.uniform(-.02,.03)
  if u<-.42:daisy(x,y,z,.062,g.choice(('5a7fd0','6f94e0','4a6cc0')),'f0d050',5)
  elif u>.42:zinnia(x,y,z,.065,g.choice(('d8648c','e47ca0','c85480')))
  else:daisy(x,y,z,.060,'f6f2ea')
 for i in range(9):spike(-.05+g.uniform(-.22,.22),.22+g.uniform(-.1,.1),.20,g.uniform(.26,.36),g.choice(('4a62b8','5a74cc')))
 place('bed',0,0,2.0,1.2)
def well():
 """well.webp : stone ring, posts, windlass, shingle roof"""
 g=R.Random(8);r=.52
 for l in range(4):
  n=13
  for i in range(n):
   a=(i+.5*(l%2))*tau/n;h=.175;slab('S',g.choice(('a29c90','8f8a82','b0a99b','989286','847f78')),r*cos(a),r*sin(a),.09+l*.178,2*pi*r/n*.965,.21+g.uniform(-.015,.02),h,.045,a+pi/2)
 lathe('S','55504a',[(r-.09,.70),(r-.09,.30)],n=20);lathe('N','244a58',[(0,.34),(r-.08,.34)][::-1],n=20)
 for a in (.4,1.9,3.3,4.6,5.5):tufted((r+.09)*cos(a),(r+.09)*sin(a),.02,.09,.05,('5f7a34','6f8a3c'),8,.07,.05,int(a*9))
 for k in (-1,1):
  post(k*.54,0,1.50,.13,'8a5a30',False);beam3((k*.54,-.05,1.10),(k*.54,-.34,1.46),.06,.07,None,-.03);beam3((k*.54,.05,1.10),(k*.54,.34,1.46),.06,.07,None,-.03);band(k*.54,0,.98,.155)
  beam3((k*.54,-.44,1.45),(k*.54,.44,1.45),.09,.09,'7a4c28')
 logr(0,0,1.06,.075,1.0,'x','8a5a30')
 for i in range(9):tube('P','c4a068',[(-.24+i*.052,.088*cos(a),1.06+.088*sin(a)) for a in np.linspace(0,tau,11)],.026,6,False)
 tube('P','c4a068',[(0,-.08,1.04),(0,-.08,.78)],.012,5);bucket_(0,-.08,.50,.115,.20)
 tube('N',ironc,[(.60,0,1.06),(.72,0,1.06),(.73,0,1.02),(.73,0,.84),(.74,0,.82),(.86,0,.82)],.018,7);tube('W','a06a38',[(.76,0,.82),(.88,0,.82)],.028,7)
 smallroof(1.42,.66,1.44,2.02,'8a5236 965c3c 7c4830 a06644 87503a 74432c 925a40 9c6040'.split(),'7a4c28',4,8,flat=True)
 place('well',0,0,.66)
def bucket_(x,y,z,r,h):
 for i in range(12):
  a0,a1=i*tau/12+.02,(i+1)*tau/12-.02;c=pick(woods);grid('W',c,lambda u,v:(x+r*(.84+.16*v)*cos(a0+(a1-a0)*u),y+r*(.84+.16*v)*sin(a0+(a1-a0)*u),z+h*v),2,2,swap=True,two=True)
 lathe('N','2c3a40',[(r*.9,h*.8),(0,h*.8)],x,y,z,12)
 for v in (.2,.8):tube('N','55525a',[(x+r*(.85+.16*v)*cos(a),y+r*(.85+.16*v)*sin(a),z+h*v) for a in np.linspace(0,tau,17)],.013,6,False)
 tube('N',ironc,[(x+r*cos(a),y,z+h+r*1.1*sin(a)) for a in np.linspace(0,pi,9)],.008,5,False)
def cart():
 """cart.webp : two-wheeled cart with sacks and a barrel; shafts toward −x"""
 L,W,z=1.15,.72,.46
 boards_top(-L/2,L/2,-W/2,W/2,z,5,.05,woods);slab('W','6d4526',0,0,z-.06,L-.1,.08,.08,.02)
 for k in (-1,1):
  for i in range(2):slab('W',pick(woods),0,k*W/2,z+.11+i*.145,L,.045,.135,.015)
  for x in (-L/2+.06,L/2-.06):slab('W','8a5a30',x,k*(W/2+.02),z+.17,.075,.06,.38,.016);slab('N','4a464c',x,k*(W/2+.052),z+.17,.05,.014,.34,.004);[ball('N','8a8790',x,k*(W/2+.062),z+q,.013,1,5,3) for q in (.05,.17,.29)]
  tube('W','9c6636',[(L/2-.1,k*.30,z-.07),(-L/2,k*.30,z-.07),(-L/2-.50,k*.29,z-.05),(-L/2-.95,k*.27,z-.12)],[.032,.034,.032,.026],8);lathe_dir('N','4a464c',[(.03,0),(.034,.01),(.034,.10),(0,.11)],(-L/2-.92,k*.27,z-.115),(-1,0,-.12),8)
  wheel(.05,k*(W/2+.15),.40,.40,.065,'y',24,10)
 for i in range(2):slab('W',pick(woods),L/2,0,z+.11+i*.145,.045,W,.135,.015);slab('W',pick(woods),-L/2,0,z+.09+i*.10,.045,W,.09,.015)
 tube('N','4a464c',[(.05,-W/2-.2,.40),(.05,W/2+.2,.40)],.03,8);beam3((-L/2-.25,0,z-.05),(-L/2-.32,0,0),.05,.05,'8a5a30')
 wsack(-.33,-.10,z+.03,.19,.44,seed=7);wsack(-.12,.16,z+.03,.18,.40,seed=9);wsack(-.05,-.18,z+.03,.15,.32,seed=12)
 wbarrel(.26,.08,z+.03,.19,.42);slats(.42,-.20,z+.03,.22,.24,.2,2)
 place('cart',.05,0,1.25,1.12);place('shafts',-1.0,0,1.0,.62)
def map_table():
 """map-table.webp"""
 W,D,H=1.25,.78,.62
 boards_top(-W/2,W/2,-D/2,D/2,H,4,.06)
 for a in (-1,1):
  for b in (-1,1):slab('W','8a5a30',a*(W/2-.08),b*(D/2-.08),H/2,.10,.10,H,.022);slab('W','6d4526',a*(W/2-.08),b*(D/2-.08),.05,.14,.14,.10,.025);slab('N','5a585e',a*(W/2-.02),b*(D/2-.02),H,.13,.13,.08,.012)
  slab('W','9c6636',a*(W/2-.08),0,.22,.06,D-.16,.07,.015)
 for b in (-1,1):slab('W','9c6636',0,b*(D/2-.08),.22 if b>0 else .22,W-.16,.06,.07,.015)
 z=H+.034;pc='e2cb98'
 grid('P',lambda u,v:shade(pc,.94+.08*sin(u*9+v*5)),lambda u,v:(-.46+.88*u+.012*sin(v*21),-.30+.60*v+.012*sin(u*27),z+.006+.05*max(0,(.06-u))*8),14,8)
 lathe_dir('P','d8bd84',[(0,.01),(.045,0),(.045,.62),(0,.61)],(-.50,-.31,z+.045),(0,1,0),12)
 for i in range(16):   # little hills, a lake, a road
  a=i*2.4;d=.25*sqrt(i/16)+.09;x,y=-.02+d*1.35*cos(a),d*sin(a)*.95
  if abs(x)<.12 and abs(y)<.1:continue
  tube('N','8a6a44',[(x-.03,y-.01,z+.011),(x,y+.025,z+.011),(x+.03,y-.01,z+.011)],.0042,4,False)
 quad('N','8fa08c',[(-.02+.10*cos(t)*(1+.2*sin(3*t)),.0+.07*sin(t),z+.010) for t in np.linspace(0,tau,14)[:-1]])
 tube('N','8a6a44',[(-.40,-.20,z+.011),(-.2,-.10,z+.011),(.0,-.14,z+.011),(.2,.02,z+.011),(.36,.18,z+.011)],.005,4,False)
 lathe('N',gold,[(0,0),(.08,0),(.085,.02),(.08,.035),(.068,.035),(.068,.022),(0,.022)],-.32,-.14,z+.008,16);quad('N','efe6d0',[(-.32+.066*cos(t),-.14+.066*sin(t),z+.031) for t in np.linspace(0,tau,13)[:-1]]);tube('N','a8322a',[(-.36,-.16,z+.036),(-.28,-.12,z+.036)],.006,4)
 sword(.26,-.05,z+.03,.30,(-.9,-.35,0),(-.35,.9,0),grip='3c2a20');sword(.24,-.20,z+.03,.26,(-.2,.95,0),(.95,.2,0),grip='3c2a20')
 lathe('N',goldd,[(0,0),(.075,0),(.08,.015),(.03,.03),(.022,.07),(.055,.09),(.06,.10),(.03,.10)],.48,.20,z,14);lathe('N','f0e4c4',[(.028,.10),(.030,.24),(.02,.25),(0,.245)],.48,.20,z,10);lathe('G','ffdf68',[(0,.25),(.016,.275),(.010,.31),(0,.345)],.48,.20,z,8);lamps.append((.48,.20,z+.30))
 place('table',0,0,W+.06,D+.06)
def plant_large():
 """plant-large.webp : broad-leaved plant in a painted clay pot"""
 lathe('N',lambda u,v:shade('b4562a',.80+.28*v),[(0,0),(.15,0),(.165,.03),(.22,.16),(.235,.26),(.215,.35),(.21,.37),(.245,.38),(.25,.43),(.235,.44),(.205,.43),(.195,.38)],n=22);lathe('N','33241a',[(.20,.40),(0,.41)],n=16)
 pts=[((.238+.002)*cos(a),(.240)*sin(a),.25+(.022 if i%2 else -.022)) for i,a in enumerate(np.linspace(0,tau,33))];tube('N','e6b468',pts,.007,4,False)
 for z in (.205,.295):r=.233 if z<.25 else .232;tube('N','e6b468',[(r*cos(a),r*sin(a),z) for a in np.linspace(0,tau,33)],.006,4,False)
 g=R.Random(6)
 for i in range(26):
  a=i*2.4;t=i/26;e=1.45-1.0*t+g.uniform(-.08,.08);L=.42+.12*g.random();s=(.05*cos(a),.05*sin(a),.40);k=.16+.10*(1-t);q=(s[0]+k*cos(e)*cos(a),s[1]+k*cos(e)*sin(a),s[2]+k*sin(e));tube('N','4a6a34',[s,q],.008,5,False)
  leafblade(g.choice(('2f4f30','3a5c36','355638','44683e') if i>2 else ('9cc040','86ac3a')),q,a,e*.92,L,.17,.95,.24,9,.75)
 place('pot',0,0,.27)
PARTS={'stall-red':stall_red,'materials':materials,'equipment':equipment,'orders':orders,'stall-veg':stall_veg,'stall-green':stall_green,'stall-gold':stall_gold,'stall-blue':stall_blue,'stall-bread':stall_bread,'bench':bench,'lamp-post':lamp_post,'wheelbarrow':wheelbarrow,'hay':hay,'fruit-crate':fruit_crate,'veg-basket':veg_basket,'cheese-table':cheese_table,'cloth-shelf':cloth_shelf,'woodpile':woodpile,'sack-pile':sack_pile,'crate-stack':crate_stack,'ingots':ingots,'weapon-display':weapon_display,'rack-weapons':rack_weapons,'trunk':trunk,'till-scale':till_scale,'banner-pole':banner_pole,'flower-box':flower_box,'flower-bed':flower_bed,'well':well,'cart':cart,'map-table':map_table,'plant-large':plant_large}
if __name__=='__main__':
 import inside_hall;PARTS.update(inside_hall.PARTS)
 n=sys.argv[1];axis();PARTS[n]();emit('inside-'+n,'inside · '+n)
