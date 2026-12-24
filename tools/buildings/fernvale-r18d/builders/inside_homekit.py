"""Pieces every villager's home of Fernvale at R20 shares in kind but not in looks: floors, rugs, hearths, wall things, beds, tables, wardrobes.
The homes themselves are in inside_house.py; Q = one home's recipe (HOMES there)."""
from inside_shop import *
import inside_walls_homes as HOME
from inside_walls_homes import GREY,DARKT,MIDT,BRICK,CRUST,arch
BROWN=('8a5a3c','7c4e32','96633f','6e452e');SLT=('5e6a70','6c787c','525d63','67747c');GRN3=('4f6b45','5a7a4e','466040','64845a');BLU3=('3f6a86','4a7894','365d78','558099');RIDGE='b85a36'
PALEW=('c79a62','bd8f58','d1a66e','b58750');GOLDW=('a9743f','9c6938','b5804a','a26d3b');REDW=('8f4f2e','854628','9b5a36','7a4024');GREYW=('8d7f6a','83765f','988a74','7a6d58')
# ---------- floors ----------
def boards(cols,w=.27,along='x',nails=True,seed=5,joint=(1.9,3.1)):
 g=R.Random(seed);A,B=(LX,LZ) if along=='x' else (LZ,LX);n=round(B/w);w=B/n;quad('N','3a2a1c',[(-LX/2,-LZ/2,-.05),(LX/2,-LZ/2,-.05),(LX/2,LZ/2,-.05),(-LX/2,LZ/2,-.05)])
 for i in range(n):
  q=-B/2+(i+.5)*w;p=-A/2-g.uniform(.4,2.2)
  while p<A/2-.05:
   L=g.uniform(*joint);a,b=max(p,-A/2),min(p+L,A/2);p+=L
   if b-a<.12:continue
   m,l=(a+b)/2,b-a-.010;c=shade(g.choice(cols),g.uniform(.94,1.05));slab('W',c,*((m,q) if along=='x' else (q,m)),g.uniform(-.004,.004),*((l,w-.012) if along=='x' else (w-.012,l)),.05,.012)
   if nails:
    for e in (a+.07,b-.07):[lathe('N','4a4040',[(.012,.026),(0,.031)],*((e,q+k*w*.27) if along=='x' else (q+k*w*.27,e)),0,6) for k in (-1,1)]
def herringfloor(cols,w=.20,N=5,seed=4):
 g=R.Random(seed);quad('N','4a321e',[(-LX/2,-LZ/2,.0),(LX/2,-LZ/2,.0),(LX/2,LZ/2,.0),(-LX/2,LZ/2,.0)])
 def b(x0,y0,x1,y1):
  x0,x1=max(x0,-LX/2),min(x1,LX/2);y0,y1=max(y0,-LZ/2),min(y1,LZ/2)
  if x1-x0>.03 and y1-y0>.03:slab('W',shade(g.choice(cols),g.uniform(.92,1.06)),(x0+x1)/2,(y0+y1)/2,.012,x1-x0-.010,y1-y0-.010,.026,.007)
 for j in range(-N*2,int(LZ/w)+N*2):
  for i in range(-1,int(LX/w/(2*N))+2):x=-LX/2+(i*2*N+j%(2*N))*w;y=-LZ/2+j*w;b(x,y,x+N*w,y+w);b(x+N*w,y-(N-1)*w,x+(N+1)*w,y+w)
def flags(cols,s=.56,seed=9):
 g=R.Random(seed);quad('N','4a443c',[(-LX/2,-LZ/2,-.05),(LX/2,-LZ/2,-.05),(LX/2,LZ/2,-.05),(-LX/2,LZ/2,-.05)]);n=round(LZ/s)
 for j in range(n):
  x=-LX/2
  while x<LX/2-.02:w=g.uniform(.42,.86);w=LX/2-x if LX/2-x-w<.30 else w;HALL.stone(x+w/2,-LZ/2+(j+.5)*LZ/n,w-.022,LZ/n-.022,g.choice(cols),g);x+=w
def pavers(cols,w=.36,d=.18,seed=3):
 """basket-weave bricks"""
 g=R.Random(seed);quad('N','5e4a3a',[(-LX/2,-LZ/2,.0),(LX/2,-LZ/2,.0),(LX/2,LZ/2,.0),(-LX/2,LZ/2,.0)]);nx,ny=round(LX/w),round(LZ/w);a,b=LX/nx,LZ/ny
 for i in range(nx):
  for j in range(ny):
   x,y=-LX/2+(i+.5)*a,-LZ/2+(j+.5)*b
   for k in (-1,1):slab('S',shade(g.choice(cols),g.uniform(.92,1.07)),*((x,y+k*b/4,.010,a-.012,b/2-.012) if (i+j)%2 else (x+k*a/4,y,.010,a/2-.012,b-.012)),.030,.012)
def squares(cols,s=.62,seed=6):
 """parquet squares: boards one way, then the other"""
 g=R.Random(seed);quad('N','4a321e',[(-LX/2,-LZ/2,.0),(LX/2,-LZ/2,.0),(LX/2,LZ/2,.0),(-LX/2,LZ/2,.0)]);nx,ny=round(LX/s),round(LZ/s);a,b=LX/nx,LZ/ny
 for i in range(nx):
  for j in range(ny):
   x,y=-LX/2+(i+.5)*a,-LZ/2+(j+.5)*b;c=cols[(i+j)%2]
   for k in range(4):slab('W',shade(c,g.uniform(.92,1.06)),*((x,y+(k-1.5)*b/4,.012,a-.012,b/4-.008) if (i+j)%2 else (x+(k-1.5)*a/4,y,.012,a/4-.008,b-.012)),.026,.006)
def oval(cu,cv,rx,ry,cols,fringe='d9b878'):
 """braided oval rug, centre in cells"""
 cx,cy=X(cu),Y(cv);n=len(cols);P=lambda t,q:(cx+rx*q*cos(t),cy+ry*q*sin(t))
 for i,c in enumerate(cols):a,b=1-i/n,1-(i+1)/n;grid('P',lambda u,v,c=c:shade(c,.93+.09*sin(u*tau*26)),lambda u,v,a=a,b=b:(*P(u*tau,a+(b-a)*v),.052+.006*sin(pi*v)),60,3)
 if fringe:[tube('P',fringe,[(*P(i*tau/70,.99),.044),(*P(i*tau/70,1+.09/max(rx,ry)),.034)],.010,4,False) for i in range(70)]
def carpet(cu,cv,W,D,base,trim,mark='diamond',fr='e2cfa4'):
 """woven rug: a border and rows of figures"""
 cx,cy=X(cu),Y(cv)
 def col(u,v):
  x,y=u*W,v*D;e=min(x,W-x,y,D-y)
  if e<.07:c=trim
  elif e<.11:c=fr
  elif e<.20:c=trim if int((x+y)/.09)%2 else base
  elif mark=='diamond':q=abs((x/.42)%1-.5)+abs((y/.42)%1-.5);c=fr if q<.13 else trim if q<.27 else base
  elif mark=='stripe':c=(base,trim,base,fr)[int(x/.13)%4]
  elif mark=='check':c=(base,shade(base,.82),trim)[(int(x/.22)%2)+(int(y/.22)%2)]
  else:c=base
  return shade(c,.95+.05*sin(x*42)*sin(y*39))
 grid('N',col,lambda u,v:(cx+(u-.5)*W,cy+(v-.5)*D,.056),max(8,round(W/.035)),max(8,round(D/.035)))
 along=W>=D
 for k in (-1,1):
  for i in range(int((D if along else W)/.055)):q=-(D if along else W)/2+.03+i*.055;a=(cx+k*W/2,cy+q) if along else (cx+q,cy+k*D/2);b=(a[0]+k*.10,a[1]) if along else (a[0],a[1]+k*.10);tube('P',fr,[(*a,.050),(*b,.034)],.009,4,False)
def fur(cu,cv,s,c,rot=0):
 """a hide laid flat, with legs and a ruffled edge"""
 cx,cy=X(cu),Y(cv);r=lambda t:s*(.62+.10*cos(2*t)+.20*max(0,cos(4*t+pi))**2*1.6+.02*sin(23*t));ca,sa=cos(rot),sin(rot)
 P=lambda u,v:(lambda a,b:(cx+a*ca-b*sa,cy+a*sa+b*ca,.052+.030*(1-v)**.5+.008*sin(u*tau*19)*v))(1.35*r(u*tau)*v*cos(u*tau),r(u*tau)*v*sin(u*tau));grid('P',lambda u,v:shade(lerpc(shade(c,.72),c,min(1,v*1.3)),.92+.12*sin(u*tau*31+v*9)),P,72,7)
# ---------- hearths ----------
def fire(x,y,z,W,n=17,h0=.18,h1=.30,logs=True):
 if logs:[logr(x+a,y+b,z+c,r*.9,W*l,'x',seed=s) for a,b,c,r,l,s in ((0,-.08,.12,.078,1.0,1),(.03,.11,.12,.072,.95,2),(-.03,.02,.25,.066,.82,3))]
 for i in range(int(70*W)):FORGE.gem(x+rr(-.5,.5)*W,y+rr(-.14,.18),z+.02+rr(0,.06),rr(.026,.055),pick(FORGE.EMBER[:5]))
 for i in range(n):
  a=-.46*W+.92*W*((i*7)%n)/(n-1);h=(h0+h1*(1-(a/(.52*W))**2))*rr(.75,1.1);b=.10-.20*(i%3)/2;c=('f07a1e','ffb030','ffe070')[i%3];r=.066-.014*(i%3);q=[(x+a-a*.22*t+.02*sin(t*6+i),y+b,z+.20-.03*(i%3)+h*(1-.14*(i%3))*t) for t in np.linspace(0,1,6)];tube('G',c,q,[r*.7,r,r*.85,r*.6,r*.32,.004],7,False)
 lamps.append((x,y-.05,z+.45))
def hearth(Q):
 """fireplace of a home: form arch | beam | brick · stone, width, what stands on the mantel"""
 h=Q['hearth'];W=h.get('w',1.96);S=h.get('stone',GREY);f=h.get('form','arch');b=lambda x,y,z,w,d,hh,c:slab('S',shade(c,rr(.94,1.05)),x,y,z,w,d,hh,.035 if f!='brick' else .018);o=W/2-.42;g=R.Random(3)
 for i in range(4):b(-W/2+(i+.5)*W/4,-.46,.045,W/4-.014,.62,.10,S[i%len(S)])
 z=.02;i=0;step=.235 if f!='brick' else .141
 while z<1.26:
  hh=min(step,1.27-z)
  for k in (-1,1):
   m=1 if f!='brick' else 2
   for j in range(m):b(k*(o+.21+(j-(m-1)/2)*.21+.014*(i%2)),-.10,z+hh/2,.42/m-.014,.36,hh-.014,S[(i*3+j+k)%len(S)])
   b(k*(W/2-.12),.20,z+hh/2,.24,.32,hh-.014,S[(i+1)%len(S)])
  for k in range(4):b(-W/2+W*(k+.5)/4,.36,z+hh/2,W/4-.014,.10,hh-.014,S[(i+k)%len(S)])
  z+=hh;i+=1
 slab('N','2a201c',0,.27,.66,2*o+.1,.06,1.24,.01)
 if f=='beam':slab('W',Q['tim'][0],0,-.13,1.34,W+.12,.52,.26,.055);[lathe_dir('N',ironc,[(.028,0),(.018,.02),(0,.025)],(-W/2+.2+i*(W-.4)/6,-.39,1.34),(0,-1,0),7) for i in range(7)]
 else:
  n=11 if f=='arch' else 17;c=S if f=='arch' else BRICK
  for i in range(n):t0,t1=pi*i/n+.02,pi*(i+1)/n-.02;P=[(q*cos(t),.70+q*.80*sin(t)) for q,t in ((o-.02,t0),(o-.02,t1),(o+.17,t1),(o+.17,t0))];solid(*[[(u,y,v) for u,v in P[::-1]] for y in (.10,-.30)],c[(i*3)%len(c)])
  for k in (-1,1):[b(k*x,-.10,zz,w,.34,.17,S[1]) for x,zz,w in ((o+.06,1.18,.30),)]
  for i in range(6):b(-W/2+(i+.5)*W/6,-.12,1.35,W/6-.014,.38,.17,S[i%len(S)])
 b(0,.24,1.38,W-.05,.36,.16,S[2%len(S)]);slab('W',Q['tim'][1],0,-.12,1.495,W+.26,.60,.11,.035);slab('W',Q['tim'][0],0,-.38,1.41,W+.06,.07,.08,.02)
 fire(0,-.02,.06,2*o-.25)
 [(tube('N',ironc,[(k*(o-.16),-.26,.09),(k*(o-.16),-.26,.38)],.022,6),ball('N',goldd,k*(o-.16),-.26,.42,.042)) for k in (-1,1)]
 if h.get('pot'):
  tube('N',ironc,[(-o+.06,-.12,.1),(-o+.06,-.12,1.10),(-o+.2,-.12,1.16),(0,-.12,1.16)],.020,7);tube('N',ironc,[(-.06,-.12,1.16),(-.06,-.12,1.02)],.010,5);lathe('N','35302f',[(0,.0),(.11,.02),(.18,.10),(.19,.20),(.16,.28),(.175,.31),(.155,.31),(.14,.27),(0,.25)],-.06,-.12,.66,18);tube('N',ironc,[(-.06+.165*cos(t),-.12,.95+.10*sin(t)) for t in np.linspace(0,pi,11)],.010,5,False);mound_heap(-.06,-.12,.90,.12,.03,'b8763a',12,.02)
 z=1.55
 for x,q in zip(np.linspace(-W/2+.12,W/2-.12,len(h['on'])),h['on']):mantel(q,x,-.14,z,g)
 place('hearth',0,-.10,W+.1,1.05)
def mantel(q,x,y,z,g):
 if q=='j':jar(x,y,z,.08,.23,g.choice(('a8562e','5f7a3c','9fb0c4','c9a86a')),.5,1)
 elif q=='c':lathe('N',goldd,[(0,0),(.06,0),(.065,.015),(.025,.03),(.02,.08),(.045,.10),(.03,.105)],x,y,z,12);candle(x,y,z+.10,.15)
 elif q=='k':slab('W','7a4a28',x,y,z+.13,.24,.12,.26,.03);quad('N','efe6d0',[(x+.08*cos(t),y-.065,z+.15+.08*sin(t)) for t in np.linspace(0,tau,17)[:-1]]);tube('N','3a3034',[(x,y-.07,z+.15),(x+.04,y-.07,z+.19)],.006,4)
 elif q=='p':slab('W',goldd,x,y+.04,z+.13,.24,.03,.26,.012,0);quad('N','9fc0cf',[(x-.09,y+.02,z+.04),(x+.09,y+.02,z+.04),(x+.09,y+.02,z+.22),(x-.09,y+.02,z+.22)]);quad('N','6d8a4a',[(x-.09,y+.018,z+.04),(x+.09,y+.018,z+.04),(x+.09,y+.018,z+.10),(x-.09,y+.018,z+.13)])
 elif q=='f':lathe('N','35607a',[(0,0),(.05,0),(.075,.08),(.04,.15),(.05,.19),(0,.17)],x,y,z,14);[(tube('N','5f7a34',[(x,y,z+.16),(x+.10*cos(a),y+.06*sin(a),z+.32)],.006,4),daisy(x+.10*cos(a),y+.06*sin(a),z+.33,.05,('f3ead6','d9606a','e8b040')[i%3])) for i,a in enumerate(np.linspace(0,5.4,6))]
 elif q=='b':[slab('N',('7a2f2a','35527a','5a6a3a','8a5a30')[i],x-.09+i*.06,y,z+.12+.01*(i%2),.052,.17,.24+.02*(i%2),.010) for i in range(4)]
 elif q=='s':sheep_(x,y,z,.42)
 elif q=='u':cup(x,y,z,.75)
 elif q=='d':lathe('W','b98a52',[(0,0),(.05,0),(.055,.02),(.03,.04)],x,y,z,12);tube('W','a9743f',[(x,y,z+.03),(x+.02,y,z+.12),(x-.05,y,z+.17),(x-.12,y,z+.16)],[.02,.045,.030,.008],8);ball('W','a9743f',x+.05,y,z+.18,.035,1,8,5)   # a carved duck
 elif q=='t':lathe('N','b87a4a',[(0,0),(.09,0),(.115,.05),(.10,.12),(.05,.16),(0,.17)],x,y,z,16);tube('N','b87a4a',[(x+.10,y,z+.06),(x+.17,y,z+.13)],[.022,.012],6);tube('N',ironc,[(x-.08,y,z+.13),(x-.05,y,z+.22),(x+.05,y,z+.22),(x+.08,y,z+.13)],.010,5)
def breast(Q,hx):
 """the chimney above the mantel, on its wall, and what hangs there"""
 h=Q['hearth'];W0=h.get('w',1.96)-.34;S=h.get('stone',GREY);brick=h.get('form')=='brick';z=1.55;i=0;y=-.40;HH=HALL.H
 while z<HH+.02:
  hh=min(.141 if brick else rr(.23,.31),HH+.05-z);W=W0-h.get('taper',.24)*min(1,max(0,(z-1.55)/1.0));n=(4 if brick else 3)+(i%2);e=[-W/2+W*k/n+(rr(-.05,.05) if 0<k<n and not brick else 0) for k in range(n+1)]
  for a,b in zip(e,e[1:]):slab('S',shade(pick(S),rr(.94,1.05)),hx+(a+b)/2,y,z+hh/2,b-a-.014,.22,hh-.014,.018 if brick else .035)
  for k in (-1,1):slab('S',shade(pick(S),rr(.94,1.05)),hx+k*(W/2-.10),-.16,z+hh/2,.21,.34,hh-.014,.018 if brick else .035)
  FORGE.box(hx,-.18,z+hh/2,W-.16,.38,hh,'6f665a');z+=hh;i+=1
 over(h.get('over'),hx,y-.13,2.38,Q)
def over(k,x,y,z,Q):
 if k=='antlers':n0=len(V);antlers(0,0);lift2(n0,x,y+.03,z-.12)
 elif k=='painting':n0=len(V);painting(0,0,1.0,.72);lift2(n0,x,y+.02,z)
 elif k=='shield':lathe_dir('N',Q.get('acc','2f5570'),[(0,-.02),(.27,-.01),(.29,.01),(.25,.04),(.09,.07),(0,.08)],(x,y,z),(0,-1,0),24);lathe_dir('N','8f969c',[(.285,-.02),(.31,0),(.285,.03)],(x,y,z),(0,-1,0),26);star8(x,y-.10,z,.17);[sword(x+k_*.36,y-.01,z+.42,1.05,(-k_*.66,0,-.75),(k_*.75,0,-.66)) for k_ in (-1,1)]
 elif k=='wreath':
  for i in range(34):a=i*tau/34;leafblade(pick(('4f6b2a','5f7d33','6d8a3c')),(x+.27*cos(a),y-.02,z+.27*sin(a)),a+1.2,rr(-.2,.9),.17,.06,.4,.2,3)
  for i in range(9):a=i*tau/9;daisy(x+.27*cos(a),y-.10,z+.27*sin(a),.05,('d9534a','f0e6d0','e8b83a')[i%3])
 elif k=='fish':
  slab('W','7a5230',x,y,z,.95,.05,.42,.05);fish_(x-.36,y-.07,z,.72,'7f9aa6')
 elif k=='wheel':gear_(x,y,z,.36,12,'9a683a')
 elif k=='horseshoes':[tube('N','6d747b',[(x+dx+.12*cos(t),y-.02,z+dz+.13*sin(t)) for t in np.linspace(-2.2+pi*0,pi+2.2-pi*1+0,14)],.024,6) for dx,dz in ((-.27,.08),(.27,.08),(0,-.16))]
 elif k=='pans':[(tube('N',ironc,[(x+dx,y-.02,z+.30),(x+dx,y-.03,z+.10)],.014,5),lathe_dir('N',c,[(0,0),(r,.005),(r*1.08,.05),(r,.05),(r*.9,.02)],(x+dx,y-.02,z-.05),(0,-1,0),18)) for dx,r,c in ((-.36,.16,'b87a4a'),(0,.19,'c0824e'),(.36,.14,'a86c40'))];tube('N',ironc,[(x-.55,y-.02,z+.30),(x+.55,y-.02,z+.30)],.016,6)
 elif k=='sheep':lathe_dir('W','8a5a30',[(0,0),(.32,0),(.34,.02),(.30,.05),(0,.05)],(x,y,z),(0,-1,0),24);n0=len(V);sheep_(0,0,0,.95);lift2(n0,x,y-.09,z-.20,.25)
 elif k=='tapestry':hangcloth(x,y,z+.48,.92,.98,Q['acc'],hem=gold,tail='flat',fringe=True,nx=12,ny=10,thick=.02,emb=lambda a,b,c:star8(a,b-.01,c,.26))
def lift2(n0,x,y,z,flat=None):
 for i in range(n0,len(V)):a,b,c=V[i];V[i]=(a+x,b*(flat or 1)+y,c+z)
# ---------- wall things: f(i, x) on a closed bay ----------
def w_shelf(kind,c=('99663a','8a5a30'),z0=1.86):
 def f(i,x):
  for j,z in enumerate((z0,z0+.55)):
   slab('W',c[0],x,-.16,z,1.44,.32,.055,.018);[beam3((x+k*.54,-.02,z-.27),(x+k*.54,-.26,z-.03),.06,.07,c[1],-.03) for k in (-1,1)];n=kind[j%len(kind)]
   if n=='plates':[lathe_dir('N',q,[(0,.0),(.11,.01),(.15,.03),(.145,.04),(.10,.02),(0,.015)],(x-.52+k*.35,-.10,z+.18),(0,-1,.18),20) for k,q in enumerate(('dfe6ea','9fb8cc','e6dcc4','c98a6a'))]
   elif n=='books':
    g=R.Random(int(x*9)+j);q=x-.66
    while q<x+.60:w,h=g.uniform(.045,.08),g.uniform(.22,.31);slab('N',g.choice(('7a2f2a','35527a','5a6a3a','8a5a30','5b3f58','b08a4a')),q+w/2,-.15,z+.03+h/2,w-.006,.19,h,.010);slab('N',gold,q+w/2,-.247,z+.03+h*.72,w-.02,.006,.016,.002);q+=w+(.10 if g.random()<.1 else 0)
   elif n=='yarn':[skein_(x-.58+k*.165,-.16,z+.03,('c4452f','e0a83a','4f8a5a','3a6fa8','8a4a90','d9d0ba','d8748a','5fa0a0')[(k+j*3)%8]) for k in range(8)]
   elif n=='toys':sheep_(x-.45,-.16,z+.03,.42);ball('N','c4452f',x-.12,-.16,z+.12,.09,1,12,8);slab('N','3a6fa8',x+.12,-.16,z+.10,.13,.13,.13,.02,.2);slab('N','e0a83a',x+.14,-.16,z+.23,.11,.11,.11,.02,-.3);mantel('d',x+.48,-.16,z+.03,None)
   elif n=='cups':[tankard_(x-.50+k*.25,-.17,z+.03) for k in range(5)]
   else:goodsrow(x-.68,x+.68,-.17,z+.03,int(x*7)+j*5+len(n),n)
 return f
def tankard_(x,y,z,c='9a6431'):lathe('W',c,[(0,0),(.058,0),(.060,.02),(.054,.15),(.046,.15),(.046,.04),(0,.04)],x,y,z,12);[lathe('N',ironc,[(.060,q),(.064,q+.01),(.058,q+.025)],x,y,z,12) for q in (.02,.11)];tube('W',c,[(x+.055,y,z+.13),(x+.10,y,z+.11),(x+.095,y,z+.05),(x+.055,y,z+.04)],.011,6)
def skein_(x,y,z,c,r=.072):
 lathe('P',lambda u,v:shade(c,.86+.18*sin(v*pi)+.07*sin(u*tau*9+v*14)),[(0,0),(r*.8,.01),(r,.05),(r*1.04,.11),(r,.17),(r*.75,.205),(0,.20)],x,y,z,14)
def w_tools(kind):
 """tools on pegs: wood (saws, chisels) · farm · axes · smith · bow · arms · oars · kitchen"""
 def f(i,x):
  slab('W','7d5029',x,-.03,2.62,1.7,.07,.12,.02)
  peg=lambda a:lathe_dir('W','c9a062',[(.018,0),(.018,.12),(.024,.13),(0,.135)],(x+a,-.05,2.60),(0,-1,0),7);H1=lambda a,z0,z1,c='a06c3a',r=.020:tube('W',c,[(x+a,-.10,z0),(x+a,-.10,z1)],r,8)
  if kind=='wood':
   [peg(a) for a in (-.72,-.42,-.12,.18,.46,.72)]
   P=[(x-.80,-.09,2.44),(x-.62,-.09,2.50),(x-.60,-.09,1.78),(x-.70,-.09,1.74)];quad('N','aab2b8',P);quad('N','8f979d',P[::-1]);slab('W','8a5a30',x-.70,-.10,2.52,.20,.05,.14,.03)
   for k in range(9):q=[(x-.80+k*.011,-.092,2.40-k*.075),(x-.83+k*.011,-.092,2.36-k*.075),(x-.795+k*.011,-.092,2.33-k*.075)];quad('N','aab2b8',q);quad('N','8f979d',q[::-1])
   for k,h in enumerate((.42,.36,.30)):H1(-.42+k*.15,2.30,2.50,'c08a50',.022);slab('N','9fa6ac',x-.42+k*.15,-.10,2.30-h/2,.035+.012*k,.014,h,.004)
   H1(.18,1.90,2.42);slab('N','7a828b',x+.18,-.11,2.46,.26,.08,.09,.02);slab('W','8a5a30',x+.52,-.10,2.24,.09,.05,.50,.015);slab('W','9c6938',x+.64,-.10,2.02,.30,.05,.08,.015);tube('P','c9a062',[(x+.74+.10*cos(t),-.10,2.38+.13*sin(t)) for t in np.linspace(0,tau,19)],.016,5,False)
  elif kind=='farm':
   [peg(a) for a in (-.66,-.30,.06,.40,.70)];H1(-.66,1.02,2.42);[tube('N','8f969c',[(x-.66+j*.05,-.10,2.40),(x-.66+j*.08,-.12,2.52),(x-.66+j*.08,-.10,2.70)],[.014,.011,.004],5) for j in (-1,0,1)]
   H1(-.30,1.02,2.44);tube('N',ironc,[(x-.46,-.10,2.46),(x-.14,-.10,2.46)],.016,6);[tube('N',ironc,[(x-.45+j*.06,-.10,2.46),(x-.45+j*.06,-.16,2.36)],.009,4) for j in range(6)]
   H1(.06,1.30,2.44);slab('N','8f969c',x+.06,-.11,1.16,.20,.03,.32,.03);tube('W','a06c3a',[(x+.50,-.10,1.30),(x+.46,-.11,1.85),(x+.40,-.10,2.44)],.020,7);tube('N','aab2b8',[(x+.40,-.10,2.44),(x+.58,-.11,2.50),(x+.78,-.11,2.42),(x+.90,-.11,2.22)],[.016,.030,.024,.004],6)
  elif kind=='axes':
   [peg(a) for a in (-.6,-.15,.35)]
   for a,L,s in ((-.60,1.05,1.2),(-.15,.72,.9),):H1(a,2.52-L,2.52,'b07b45',.022);q=[(.0,-.07),(.05,-.09),(.17,-.16),(.20,0),(.17,.14),(.05,.07),(0,.06)];P=[(x+a+u*s,-.12,2.42+v*s) for u,v in q];quad('N','a9b1b7',P);quad('N','8f979d',P[::-1]);slab('N','7a828b',x+a-.02,-.11,2.42,.10,.07,.13*s,.02)
   for z in (2.30,):tube('W','a06c3a',[(x+.18,-.10,2.52),(x+.16,-.10,2.10)],.018,7);tube('W','a06c3a',[(x+.86,-.10,2.52),(x+.88,-.10,2.10)],.018,7);tube('W','a06c3a',[(x+.17,-.10,2.42),(x+.52,-.10,2.46),(x+.87,-.10,2.42)],.015,6);slab('N','aab2b8',x+.52,-.10,2.13,.72,.010,.07,.003);[quad('N','aab2b8',[(x+.18+j*.045,-.106,2.10),(x+.225+j*.045,-.106,2.10),(x+.20+j*.045,-.106,2.055)][::-1]) for j in range(15)]
  elif kind=='smith':
   [peg(a) for a in (-.7,-.42,-.12,.2,.5,.76)]
   for a,L in ((-.70,.72),(-.42,.62)):[tube('N','4a4648',[(x+a+k*.07,-.11,2.52-L),(x+a+k*.05,-.11,2.52-L*.35),(x+a,-.11,2.52-L*.22),(x+a-k*.05,-.11,2.44),(x+a-k*.02,-.11,2.36+.16)],.013,6) for k in (-1,1)]
   for a,s in ((-.12,1),(.20,.8)):H1(a,1.86,2.44);slab('N','6d747b',x+a,-.12,2.48,.28*s,.11,.12*s,.02)
   horseshoe(x+.50,-.10,2.34);horseshoe(x+.76,-.10,2.42);horseshoe(x+.63,-.10,2.06)
  elif kind=='bow':
   [peg(a) for a in (-.5,.05,.55)]
   for a,h in ((-.45,.66),(.10,.58)):tube('W','9c5f33',[(x+a-.26*cos(t)*1+.0,-.11,2.08+h*sin(t)) for t in np.linspace(-1.35,1.35,15)],[.008+.013*cos(t)**.7 for t in np.linspace(-1.35,1.35,15)],7);tube('P','e6dcc0',[(x+a-.057,-.11,2.08-h*.975),(x+a-.057,-.11,2.08+h*.975)],.004,4);slab('P','6b3a20',x+a-.26,-.11,2.08,.05,.05,.16,.02)
   lathe('P','7a4a28',[(0,0),(.075,0),(.085,.10),(.09,.50),(.08,.50),(0,.40)],x+.60,-.14,1.92,14);[(tube('W','c9a062',[(x+.60+.05*cos(k),-.14+.05*sin(k),2.2),(x+.60+.07*cos(k),-.14+.05*sin(k),2.62)],.007,4),[quad('N',('d9534a','e8e0cc')[k%2],[(x+.60+.07*cos(k),-.14+.05*sin(k),2.50),(x+.60+.07*cos(k)+s*.03,-.14+.05*sin(k),2.54),(x+.60+.07*cos(k)+s*.03,-.14+.05*sin(k),2.63),(x+.60+.07*cos(k),-.14+.05*sin(k),2.61)][::s]) for s in (-1,1)]) for k in range(7)]
  elif kind=='arms':
   lathe_dir('N','35527a',[(0,-.02),(.30,-.01),(.32,.01),(.28,.05),(.10,.09),(0,.10)],(x,-.12,2.14),(0,-1,0),26);lathe_dir('N','8f969c',[(.315,-.02),(.345,0),(.315,.035)],(x,-.12,2.14),(0,-1,0),28);star8(x,-.23,2.14,.17)
   [sword(x+k*.62,-.10,2.44,1.05,(0,0,-1),(1,0,0)) for k in (-1,1)]
  elif kind=='oars':
   for k in (-1,1):tube('W','b98a52',[(x-k*.72,-.09-.03*k,1.32),(x+k*.50,-.09-.03*k,2.34)],.024,8);n0=len(V);slab('W','c99a62',0,0,0,.17,.035,.56,.05);a=k*.873;[V.__setitem__(j,(V[j][0]*cos(a)+V[j][2]*sin(a)+x+k*.70,V[j][1]-.09-.03*k,-V[j][0]*sin(a)+V[j][2]*cos(a)+2.51)) for j in range(n0,len(V))]
   [lathe_dir('N' ,c,[(0,0),(.12,.02),(.15,.06),(.12,.10),(0,.12)],(x+a,-.08,z),(0,-1,0),18) for a,z,c in ((-.02,1.86,'d9534a'),)]
  elif kind=='kitchen':
   tube('N',ironc,[(x-.75,-.12,2.54),(x+.75,-.12,2.54)],.016,6)
   for k,(a,r,c) in enumerate(((-.62,.13,'b87a4a'),(-.30,.17,'a86c40'),(.06,.12,'c0824e'),(.36,.15,'5a5658'))):tube('N',ironc,[(x+a,-.12,2.54),(x+a,-.12,2.24)],.012,5);lathe_dir('N',c,[(0,0),(r,.005),(r*1.08,.06),(r,.06),(r*.9,.02)],(x+a,-.10,2.24-r),(0,-1,0),18)
   tube('W','b98a52',[(x+.66,-.12,2.52),(x+.66,-.12,2.10)],.014,6);ball('W','b98a52',x+.66,-.12,2.05,.055,1,9,6)
 return f
def w_net(i,x):
 P=lambda u,v:(x+(u-.5)*1.7,-.10-.10*sin(pi*v)*(.6+.4*sin(u*9)),2.86-(1.35-.35*abs(2*u-1))*v-.16*sin(pi*u)*(1-v));n=13
 for k in range(-n,n+1):
  for s in (1,-1):q=[P(u,v) for u,v in ((t/20,(k/n+s*t/20*1.0) if s>0 else (k/n+1-t/20)) for t in range(21)) if 0<=v<=1];(tube('P','c9b48a',q,.0075,4,False) if len(q)>2 else None)
 tube('P','a98a52',[P(t/16,0) for t in range(17)],.018,5,False);tube('P','a98a52',[P(t/16,1) for t in range(17)],.014,5,False)
 for t in range(8):a=P((t+.5)/8,1);lathe('W',('d9843a','c9693a')[t%2],[(0,-.05),(.045,-.03),(.050,0),(.045,.03),(0,.05)],*a,10)
 [star5(x+a,-.17,z,.10) for a,z in ((-.45,2.2),(.38,2.42))]
def star5(x,y,z,s,c='d98a5a'):
 for k in range(5):a=k*tau/5+.3;p=lambda r,t:(x+r*cos(t),y,z+r*sin(t));quad('N',shade(c,1.05),[(x,y-.04*s*5,z),p(s*.42,a-.63),p(s,a)]);quad('N',shade(c,.9),[(x,y-.04*s*5,z),p(s,a),p(s*.42,a+.63)])
def w_herbs(i,x):
 tube('W','7d5029',[(x-.80,-.22,2.70),(x+.80,-.22,2.70)],.024,7);[tube('N',ironc,[(x+k*.7,-.02,2.76),(x+k*.7,-.22,2.70)],.012,5) for k in (-1,1)]
 for j in range(6):
  a=x-.66+j*.265;c=(('8466b8','9a7cc8'),('e0b040','d3a035'),('7a8f42','5f7a34'),('c9606a','d98a90'),('6d8a3c','5b7a34'),('d8d0b8','c4bca0'))[(j+i)%6];tube('P','c9a86a',[(a,-.22,2.70),(a,-.22,2.52)],.012,5)
  for k in range(20):q=k*2.4;d=.10*sqrt((k+.5)/20);tube('N','5f7a34',[(a,-.22,2.54),(a+d*cos(q),-.22+d*sin(q),2.28)],.006,3);ball('N',c[k%2],a+d*1.15*cos(q),-.22+d*1.15*sin(q),2.20+.06*(k%3),.027,1.7,6,4)
def w_paint(i,x):painting(x,2.18,1.15,.80)
def w_family(i,x):
 for dx,z,w,h,sky,land in ((-.52,2.30,.52,.44,'9fc0cf','6d8a4a'),(.05,2.16,.44,.56,'d9b878','7a4a3a'),(.56,2.36,.40,.34,'c9d8c0','5f7d4a'),(.54,1.90,.30,.36,'e0c8a8','8a5a4a')):
  lathe_dir('W','8a5a30',[(0,0),(.001,0)],(x,0,2),(0,-1,0),3) if 0 else slab('W',pick(('6d4526','a9743f',goldd)),x+dx,-.05,z,w,.06,h,.02);quad('N',sky,[(x+dx-w/2+.05,-.085,z-h/2+.05),(x+dx+w/2-.05,-.085,z-h/2+.05),(x+dx+w/2-.05,-.085,z+h/2-.05),(x+dx-w/2+.05,-.085,z+h/2-.05)])
  if w<h:[ball('N',c,x+dx+a,-.09,z+b,r,.9,9,6) for a,b,r,c in ((-.07,.02,.055,'e8c4a0'),(.08,-.02,.050,'e8c4a0'),(-.07,.05,.058,'6a4630'),(.08,.02,.053,'c9a05a'))];slab('N','5a7a9a',x+dx-.07,-.088,z-.13,.13,.01,.16,.02);slab('N','a8504a',x+dx+.08,-.088,z-.15,.12,.01,.13,.02)
  else:quad('N',land,[(x+dx-w/2+.05,-.089,z-h/2+.05),(x+dx+w/2-.05,-.089,z-h/2+.05)]+[(x+dx+(w/2-.05)*(1-2*t),-.089,z-.04+.06*sin(t*7+dx*3)) for t in np.linspace(0,1,8)])
def w_notice(i,x):notice(x,2.14,1.25,1.0)
def w_antlers(i,x):n0=len(V);antlers(0,0);lift2(n0,x,0,2.02)
def w_hide(c='a8743f'):
 def f(i,x):
  slab('W','7d5029',x,-.05,2.86,1.5,.06,.08,.02);r=lambda t:.52+.10*cos(2*t)+.26*max(0,cos(4*t+pi))**2+.015*sin(21*t);grid('P',lambda u,v:shade(lerpc(shade(c,1.25),shade(c,.75),v),.92+.1*sin(u*tau*27+v*8)),lambda u,v:(x+1.05*r(u*tau)*v*cos(u*tau),-.10-.02*(1-v),2.12+1.15*r(u*tau)*v*sin(u*tau)),64,7,flip=False);[tube('P','c9a062',[(x+a,-.10,2.83),(x+a*.9,-.11,2.62)],.010,4) for a in (-.40,.40)]
 return f
def w_corn(i,x):
 tube('P','c9a062',[(x-.85+1.7*t,-.14,2.78-.26*sin(pi*t)) for t in np.linspace(0,1,13)],.018,5,False)
 for k in range(9):
  t=(k+.5)/9;a=x-.85+1.7*t;z=2.78-.26*sin(pi*t)
  if k%3==0:[ball('N',('e8e0c8','c98a5a')[j%2],a+.03*(j%2*2-1),-.15,z-.08-j*.075,.045,1,9,6) for j in range(6)]   # onions, garlic
  elif k%3==1:
   for s in (-1,1):lathe_dir('N',lambda u,v:shade(('e8b83a','d99a2c','c4702a')[int(u*20+v*14)%3],1),[(0,0),(.035,.03),(.040,.14),(.022,.27),(0,.29)],(a+s*.04,-.15,z-.10),(s*.12,-.05,-1),10);[leafblade('d8c48a',(a+s*.04,-.15,z-.08),s*1.2+j,-.9+.4*j,.20,.05,.3,.2,3) for j in range(3)]
  else:[tube('N','c4302a',[(a+q*.03,-.15,z-.06),(a+q*.055,-.17,z-.16),(a+q*.05,-.16,z-.25)],[.018,.022,.003],6) for q in (-2,-1,0,1,2)]
def w_gears(i,x):gear_(x-.28,-.10,2.22,.46,16,'9a683a');gear_(x+.42,-.13,1.86,.28,10,'7a5230');gear_(x+.50,-.12,2.50,.22,8,'b07b45')
def gear_(x,y,z,r,n,c):
 lathe_dir('W',c,[(r*.76,-.04),(r,-.04),(r,.04),(r*.76,.04),(r*.76,-.04)],(x,y,z),(0,-1,0),28);lathe_dir('W',shade(c,.8),[(0,-.05),(r*.20,-.05),(r*.20,.07),(0,.07)],(x,y,z),(0,-1,0),14);lathe_dir('N',ironc,[(0,.07),(r*.09,.07),(r*.08,.10),(0,.11)],(x,y,z),(0,-1,0),10)
 for k in range(4):a=k*pi/4*2+.4;beam3((x+r*.15*cos(a),y,z+r*.15*sin(a)),(x+r*.80*cos(a),y,z+r*.80*sin(a)),r*.17,.05,shade(c,1.1))
 for k in range(n):a=k*tau/n;beam3((x+r*.96*cos(a),y,z+r*.96*sin(a)),(x+r*1.16*cos(a),y,z+r*1.16*sin(a)),tau*r/n*.45,.065,shade(c,1.15))
def w_cloths(i,x):
 tube('W','8a5a30',[(x-.95,-.20,2.74),(x+.95,-.20,2.74)],.026,8);[ball('N',gold,x+k*.97,-.20,2.74,.04) for k in (-1,1)]
 for a,w,h,c,q in ((-.62,.50,1.10,'b8455a',0),(0,.58,1.30,'3a6a8a',1),(.62,.50,1.00,'d9a03a',2)):hangcloth(x+a,-.21,2.74,w,h,c,hem=('f0e2c0','e0b040','8a3a3a')[q],fringe=True,nx=10,ny=9,thick=.02,stripe=lambda u,v,c=c,q=q:('f0e2c0' if (abs(v*7%1-.5)<.10 if q==0 else abs(u*6%1-.5)+abs(v*9%1-.5)<.25 if q==1 else abs(u*5%1-.5)<.12) else c))
def w_banner(c):return lambda i,x:hangcloth(x,-.10,2.84,.86,1.30,c,hem=gold,tail='swallow',nx=12,ny=10,thick=.02,emb=lambda a,b,z:star8(a,b-.01,z+.06,.27))
def w_board(i,x):
 """blackboard with sums and a drawing of the sun and the moon"""
 slab('W','8a5a30',x,-.05,2.14,1.62,.07,1.12,.03);slab('N','2f4038',x,-.09,2.14,1.46,.02,.96,.006);W=lambda p,r=.007:tube('N','e8e8dc',[(x+a,-.105,2.14+b) for a,b in p],r,4,False)
 W([(-.42+.13*cos(t),.20+.13*sin(t)) for t in np.linspace(0,tau,17)]);[W([(-.42+.17*cos(t),.20+.17*sin(t)),(-.42+.23*cos(t),.20+.23*sin(t))]) for t in np.linspace(0,tau,9)[:-1]];W([(.05+.12*cos(t),.20+.12*sin(t)) for t in np.linspace(.6,5.7,15)]+[(.05+.03,.20-.0)]+[(.05+.12*cos(.6),.20+.12*sin(.6))])
 for j in range(3):
  for k in range(5):a=.28+k*.075;b=.30-j*.13;W([(a,b),(a+.025,b+.05),(a+.045,b)]) if (j+k)%3 else W([(a+.02+.02*cos(t),b+.025+.025*sin(t)) for t in np.linspace(0,tau,8)])
 [W([(-.60,-.12-j*.10),(-.60+.9-.2*j,-.12-j*.10+.01*sin(j))],.006) for j in range(3)];slab('W','99663a',x,-.13,1.58,1.5,.12,.04,.01);[tube('N',c,[(x-.3+k*.2,-.14,1.61),(x-.22+k*.2,-.14,1.61)],.012,5) for k,c in enumerate(('f0f0e8','e8c860','d98a90'))]
def w_map(i,x):n0=len(V);mapwall(.42);[V.__setitem__(j,(V[j][0]+x,V[j][1],V[j][2])) for j in range(n0,len(V)) if True]
def w_coat(c1='5a6a3a',c2='6b3a20'):
 def f(i,x):
  slab('W','7d5029',x,-.04,2.44,1.3,.07,.14,.03)
  for a,c in ((-.42,c1),(.05,c2)):
   lathe_dir('W','c9a062',[(.02,0),(.02,.12),(.03,.14),(0,.15)],(x+a,-.06,2.42),(0,-1,0),8);lathe('P',lambda u,v,c=c:shade(c,.86+.16*abs(sin(u*tau*3))),[(.20,0),(.21,.10),(.17,.55),(.15,.78),(.05,.90),(0,.91)],x+a,-.16,1.52,20,1,.55);[tube('P',shade(c,.92),[(x+a+k*.13,-.17,2.26),(x+a+k*.21,-.18,2.02),(x+a+k*.20,-.19,1.76)],[.06,.055,.045],8) for k in (-1,1)]
  lathe_dir('W','c9a062',[(.02,0),(.02,.12),(.03,.14),(0,.15)],(x+.50,-.06,2.42),(0,-1,0),8);lathe('P','c9a45a',[(.0,0),(.20,.0),(.21,.015),(.11,.035),(.10,.12),(.05,.15),(0,.15)],x+.50,-.20,2.36,20,1,.8);tube('P','8c3a34',[(x+.50+.112*cos(t),-.20+.09*sin(t),2.41) for t in np.linspace(0,tau,17)],.014,5,False)
 return f
# ---------- beds and tables ----------
def quilt(W,L,z,cols,seed=0,foot=.14):
 """patchwork over the bed's edges"""
 def q(u,v):s=(u-.5)*2;o=max(0,abs(s)-.80)/.20;x=(W/2-.02)*min(1,abs(s)/.80)*copysign(1,s)*(1+.05*o);return (x,-L/2+foot+(L*.64)*v,z-.32*o**1.2+.028*sin(v*13+u*3+seed)*(1-o)+.016*sin(u*19)-.05*(1-min(1,v*9)))
 NU,NV=max(6,round(W/.17)),8
 for i in range(NU):
  for j in range(NV):grid('P',lambda u,v,c=cols[(i*3+j*5+seed)%len(cols)]:shade(c,.90+.14*sin(pi*u)*sin(pi*v)),lambda u,v,i=i,j=j:(lambda p:(p[0],p[1],p[2]+.016*sin(pi*u)*sin(pi*v)))(q((i+u)/NU,(j+v)/NV)),4,3,two=True)
 grid('P',lambda u,v:shade('f0e6d0',.92+.10*sin(pi*v)),lambda u,v:(lambda p:(p[0]*1.005,p[1],p[2]+.035+.02*sin(pi*v)))(q(u,.90+.14*v)),20,4,two=True)
def pillow(x,y,z,w=.33,d=.21,c='f3ead6'):
 def P(a,b):t=a*tau;f=pi*(b-.5);cx=lambda w_,e:copysign(abs(w_)**e,w_);return (x+w*cx(cos(t),.55)*cos(f)**.6,y+d*cx(sin(t),.55)*cos(f)**.6,z+.10*sin(f)+.03*(.5-abs(cos(t))*.5))
 grid('P',lambda u,v:shade(c,.93+.07*v),P,24,10)
def bed(Q):
 """head = arch (boards) | log | iron | curtain | box (panelled, painted) | plain; w = width; two=True: a bunk above"""
 q=Q['bed'];W=q.get('w',1.10);L=2.0;H=q.get('head','arch');tim=Q['tim'];cs=q['quilt'];Z=.68;c0=tim[1];decks=(0,1.12) if q.get('two') else (0,)
 for dz in decks:
  slab('P','e9dcc0',0,0,dz+.49,W-.12,L-.18,.24,.08)
  for k in (-1,1):slab('W',tim[1],k*(W/2-.02),0,dz+.33,.07,L-.10,.22,.02) if H!='log' else lathe_dir('W',shade(tim[1],1.15),[(0,0),(.085,0),(.09,.02),(.09,L),(0,L)],(k*(W/2-.02),-L/2,dz+.34),(0,1,0),11)
  slab('W',tim[2],0,-L/2+.05,dz+.36,W-.1,.06,.26,.02);quilt(W,L,dz+Z,cs,int(dz)+len(cs));[pillow(x,L/2-.34,dz+.72,min(.33,W*.36 if W<1.3 else .33)) for x in ((0,) if W<1.3 else (-W*.23,W*.23))];folded(0,-L/2+.34,dz+Z+.02,W*.62,.32,.09,q.get('blanket',cs[0]),trim=gold)
 if q.get('two'):
  for k in (-1,1):
   for y in (-1,1):slab('W',tim[0],k*(W/2-.02),y*(L/2-.05),1.02,.12,.12,2.04,.028);ball('W',tim[1],k*(W/2-.02),y*(L/2-.05),2.07,.06,.9,9,6)
   slab('W',tim[1],k*(W/2-.02),0,1.92,.06,L-.1,.10,.02)
  for y in (-1,1):[slab('W',pick(MIDT),0,y*(L/2-.05),z,W-.1,.05,.14,.02) for z in (.62,.84,1.74,1.95)]
  for k in (0,1):beam3((-W/2-.10+.0*k,-.62+k*.38,.02),(-W/2-.02,-.62+k*.38,1.92),.06,.07,tim[1])
  [tube('W',MIDT[1],[(-W/2-.09+.012*i,-.62,.28+i*.27),(-W/2-.09+.012*i,-.24,.28+i*.27)],.022,7) for i in range(6)]
 else:
  y=L/2-.05
  if H=='iron':
   for yy,h in ((y,1.15),(-y,.80)):
    [tube('N',ironc,[(k*(W/2-.02),yy,0),(k*(W/2-.02),yy,h)],.026,8) for k in (-1,1)];[ball('N',goldd,k*(W/2-.02),yy,h+.03,.045,1,10,6) for k in (-1,1)];tube('N',ironc,[((W/2-.02)*-cos(t),yy,h-.08+.20*sin(t)) for t in np.linspace(0,pi,15)],.020,7);[tube('N',ironc,[(x,yy,.36),(x,yy,h-.08+.20*sqrt(max(0,1-(x/(W/2))**2)))],.011,5) for x in np.linspace(-W/2+.18,W/2-.18,5)];tube('N',goldd,[(.13*cos(t),yy-.01,h-.22+.13*sin(t)) for t in np.linspace(0,tau,17)],.012,5,False)
  elif H=='log':
   for yy,h in ((y,1.18),(-y,.76)):[lathe('W',shade(tim[1],1.1),[(0,0),(.085,0),(.09,.03),(.088,h-.02),(.06,h),(0,h)],k*(W/2-.02),yy,0,11) for k in (-1,1)];[lathe_dir('W',shade(pick(tim),1.2),[(0,0),(.065,0),(.07,.02),(.07,W),(0,W)],(-W/2,yy,z),(1,0,0),10) for z in np.arange(.44,h-.05,.145)]
  else:
   hh=1.22 if H!='box' else 1.34
   for k in (-1,1):
    for yy,h in ((y,hh),(-y,.74)):slab('W',tim[0],k*(W/2-.02),yy,h/2,.12,.12,h,.028);lathe('W',shade(tim[1],1.15),[(.045,0),(.068,.03),(.068,.07),(.03,.12),(0,.13)],k*(W/2-.02),yy,h-.01,12)
   if H=='box':
    for yy,h in ((y,1.24),(-y,.66)):slab('W',Q.get('paint',tim[1]),0,yy,.30+(h-.30)/2,W-.10,.055,h-.30,.015);n=2 if W<1.3 else 3;[slab('W',shade(Q.get('paint',tim[1]),1.18),-W/2+.06+(i+.5)*(W-.12)/n,yy-.035,.32+(h-.30)/2,(W-.12)/n-.10,.03,h-.46,.03) for i in range(n)];slab('W',tim[1],0,yy,h+.02,W+.02,.12,.08,.025);[daisy(-W/2+.06+(i+.5)*(W-.12)/n,yy-.06,.34+(h-.30)/2,.08,'f0e6d0') for i in range(n)]
   else:
    n=round((W-.2)/.17)
    for i in range(n):x=-W/2+.1+(W-.2)*(i+.5)/n;h=.62+(.26*sqrt(max(0,1-(x/(W*.55))**2)) if H!='plain' else .10);slab('W',shade(pick(MIDT),1.08),x,y,.36+h/2,(W-.2)/n-.008,.055,h,.012);slab('W',shade(pick(MIDT),1.08),x,-y,.46,(W-.2)/n-.008,.05,.34,.012)
    tube('W',tim[0],[(x,y,.99+(.26*sqrt(max(0,1-(x/(W*.55))**2)) if H!='plain' else .10)) for x in np.linspace(-W/2+.06,W/2-.06,13)],.040,8)
   if H=='curtain':
    for k in (-1,1):
     for yy in (-y,y):slab('W',tim[0],k*(W/2-.02),yy,1.22,.09,.09,1.90,.02)
    for yy in (-y,y):slab('W',tim[1],0,yy,2.16,W+.06,.10,.12,.03)
    for k in (-1,1):slab('W',tim[1],k*(W/2-.02),0,2.16,.10,L,.12,.03)
    c=q['cloth'];grid('P',lambda u,v:shade(c,.95+.07*sin(u*22)),lambda u,v:((u-.5)*(W+.04),(v-.5)*L,2.22+.16*sin(pi*u)*sin(pi*v)),14,14,two=True)
    for a,b,d in ((-1,0,1),(1,0,1),(0,-1,0)):
     Lh=L if d else W;P=lambda u,v,a=a,b=b,d=d,Lh=Lh:((a*(W/2+.03),(u-.5)*Lh,2.20-v*(.20+.05*abs(sin(u*pi*6)))) if d else ((u-.5)*Lh,b*(L/2+.02),2.20-v*(.20+.05*abs(sin(u*pi*5)))));grid('P',lambda u,v:shade(gold if v>.9 else c,.95),P,30,4,two=True)
    for k in (-1,1):P=lambda u,v,k=k:(k*(W/2+.02+.02*sin(u*17)),y-.02-.30*u*(1-.45*sin(pi*v)),2.06-1.72*v);grid('P',lambda u,v:shade(c,.88+.15*sin(u*17)),P,14,8,two=True);tube('N',gold,[P(u,.55) for u in (0,.3,.6,1)],.016,5,False)
 place('bed',0,0,W+.14,L+.1)
def tabletop(q,W,D,z,g):
 """what is on the table: a string of (what, x, y)"""
 for k,x,y in q:
  if k=='vase':mantel('f',x,y,z,g)
  elif k=='candle':mantel('c',x,y,z,g)
  elif k=='cup':tankard_(x,y,z)
  elif k=='plate':plate(x,y,z,.13)
  elif k=='bread':plate(x,y,z,.16,'a9743f');loaf(x,y,z+.075,.27,.070,(1,.3,0))
  elif k=='pie':pie(x,y,z,.15)
  elif k=='cheese':plate(x,y,z,.15,'a9743f');lathe('N','e3b84e',[(0,0),(.11,0),(.118,.05),(.11,.09),(0,.095)],x,y,z+.02,20)
  elif k=='fruit':lathe('W','8a5a30',[(0,0),(.08,0),(.16,.07),(.15,.075),(.07,.02),(0,.02)],x,y,z,18);fruitheap(x,y,z+.08,.20,.20,RED_+['e0b83a','8fae3c'],.045,2)
  elif k=='book':openbook(x,y,z,.62)
  elif k=='books':[slab('N',c,x,y,z+.025+i*.05,.24,.18,.046,.008,.15*i) for i,c in enumerate(('7a2f2a','35527a','8a6a24'))]
  elif k=='tea':mantel('t',x,y,z,g);[lathe('N','efe6d0',[(0,0),(.03,0),(.045,.05),(.05,.06),(.04,.055),(0,.045)],x+a,y-.18,z,12) for a in (-.12,.12)]
  elif k=='dice':[slab('N','f0e8d8',x+a,y+b,z+.022,.042,.042,.042,.008,c) for a,b,c in ((0,0,.3),(.09,.04,.9),(.03,-.09,.1))];[lathe('N',shade(gold,rr(.9,1.1)),[(0,0),(.03,0),(.03,.010),(0,.012)],x-.16+rr(-.05,.05),y+rr(-.06,.06),z+.010*(i%3),10) for i in range(9)]
  elif k=='cards':[slab('P','efe2c2',x+i*.10,y,z+.008,.085,.13,.010,.003,.10*(1-i)) for i in range(3)];[slab('P','8c2f2c',x-.16,y+.03,z+.006+i*.009,.085,.13,.009,.003,rr(-.05,.05)) for i in range(6)]
  elif k=='fish':plate(x,y,z,.18,PEW);fish_(x-.17,y,z+.045,.34,'8fa6ae',flat=True)
  elif k=='veg':plate(x,y,z,.20,'a9743f');cabbage(x-.05,y+.03,z+.09,.09);[carrot(x+.10,y-.02+.05*i,z+.05,.2) for i in (-1,0)]
  elif k=='whetstone':slab('S','8d8f92',x,y,z+.03,.26,.08,.05,.012);sword(x+.02,y+.16,z+.03,.42,(1,.1,0),(0,1,0))
  elif k=='yarn':wicker(x,y,z,.14,.10);[ball('P',c,x+a,y+b,z+.13,.062,1,10,7) for a,b,c in ((-.05,0,'c4452f'),(.06,.03,'e0a83a'),(.0,-.06,'4f8a5a'))]
  elif k=='herbs':lathe('S','a59c8c',[(0,0),(.07,0),(.075,.02),(.10,.10),(.085,.10),(.05,.04),(0,.035)],x,y,z,16);tube('S','c9c0b0',[(x+.01,y,z+.05),(x+.09,y+.03,z+.19)],[.026,.015],8);tufted(x-.22,y,z,.08,.06,('6d8a3c','8aa04a'),12,.11,.04)
  elif k=='scroll':[scroll(x,y+i*.07,z+.03,.30,.028,(1,.2*i,0)) for i in range(3)]
def table(Q):
 """form round | square | long | slab; cloth, things"""
 q=Q['table'];f=q.get('form','round');W=q.get('w',1.10);D=q.get('d',W);H=.74;tim=Q['tim'];g=R.Random(5);top=q.get('top',('b07b45','a87340','b98550'))
 if f=='round':
  lathe('W',top[0],[(0,H-.07),(W/2-.03,H-.07),(W/2,H-.05),(W/2,H-.02),(W/2-.03,H),(0,H)],n=30);lathe('W',tim[1],[(.09,.10),(.06,.18),(.10,.34),(.055,.50),(.14,H-.07)],n=14);[tube('W',tim[1],[(.04*cos(a),.04*sin(a),.20),(.22*cos(a),.22*sin(a),.13),(.34*cos(a),.34*sin(a),.03)],[.045,.038,.045],8) for a in np.linspace(.4,.4+tau,5)[:-1]]
 elif f=='slab':   # one thick slice of a trunk
  lathe('W',lambda u,v:shade('8a5a34',.85+.2*(int(u*40)%2)),[(W/2*.97,H-.13),(W/2,H-.10),(W/2*1.01,H-.03),(W/2*.97,H)],n=40);[lathe('N',c,[(a,H),(b,H+.002)],n=36) for a,b,c in ((W/2*.97,W/2*.78,'d9ac6c'),(W/2*.78,W/2*.74,'b98648'),(W/2*.74,W/2*.50,'dcb274'),(W/2*.50,W/2*.46,'b98648'),(W/2*.46,W/2*.2,'d9ac6c'),(W/2*.2,0,'c2924e'))]
  [tube('W',tim[1],[(W*.22*cos(a),W*.22*sin(a),H-.11),(W*.36*cos(a),W*.36*sin(a),0)],[.055,.045],9) for a in np.linspace(.5,.5+tau,4)[:-1]]
 else:
  boards_top(-W/2,W/2,-D/2,D/2,H-.035,max(3,round(D/.22)),.07,list(top))
  for a in (-1,1):
   if f=='long':slab('W',tim[1],a*(W/2-.30),0,.07,.12,D-.10,.12,.03);slab('W',tim[1],a*(W/2-.30),0,H-.11,.11,D-.14,.10,.025);[beam3((a*(W/2-.30),k*(D/2-.12),.10),(a*(W/2-.30),-k*(D/2-.16),H-.14),.09,.09,tim[k>0]) for k in (-1,1)]
   else:[lathe('W',tim[1],[(.045,0),(.058,.03),(.038,.10),(.052,.30),(.042,.42),(.058,.50),(.058,H-.05)],a*(W/2-.12),k*(D/2-.12),0,12) for k in (-1,1)];slab('W',tim[2],a*(W/2-.12),0,H-.10,.05,D-.28,.11,.015);slab('W',tim[2],0,a*(D/2-.12),H-.10,W-.28,.05,.11,.015)
  if f=='long':slab('W',tim[2],0,0,.40,W-.5,.09,.11,.025)
 z=H+.004;c=q.get('cloth')
 if c:
  t=q.get('trim','f0e2c0');st=q.get('check')
  if f=='round':r=W/2+.012;n=60;col=lambda u,v:shade(t if v>.93 or (st and int(u*24)%2) else c,.95+.08*sin(u*tau*9)*v);grid('P',col,lambda u,v:((r*min(1,v*1.6)+(.02+.03*sin(u*tau*9))*max(0,v-.62)/.38)*cos(u*tau),(r*min(1,v*1.6)+(.02+.03*sin(u*tau*9))*max(0,v-.62)/.38)*sin(u*tau),z+.006-.26*max(0,v-.625)/.375),n,14,flip=True)
  else:   # a runner across the middle
   w=D*.42;grid('P',lambda u,v:shade(t if v<.10 or v>.90 or (st and int(u*W/.12)%2) else c,.95+.05*sin(u*40)),lambda u,v:(-W/2-.03+(W+.06)*u,(v-.5)*w,z+.010-(.16*max(0,abs(u-.5)-.475)/.025 if abs(u-.5)>.475 else 0)),40,10,two=True)
  z+=.014
 tabletop(q['on'],W,D,z,g);place('table',0,0,W+.06,D+.06)
def stool_(c,cush=None,back=False):
 lathe('W',c,[(0,.40),(.19,.40),(.215,.42),(.215,.455),(.19,.475),(0,.475)],n=22)
 for i in range(4 if back else 3):a=i*tau/(4 if back else 3)+pi/4;tube('W',shade(c,.8),[(.13*cos(a),.13*sin(a),.42),(.20*cos(a),.20*sin(a),.0)],[.030,.024],8)
 if back:
  for k in (-1,0,1):tube('W',shade(c,.9),[(k*.12,.16,.46),(k*.15,.21,.92)],.018,7)
  slab('W',c,0,.21,.92,.42,.05,.15,.03);[tube('W',shade(c,.8),[(k*.17,.15,.44),(k*.19,.21,.95)],.024,8) for k in (-1,1)]
 if cush:lathe('P',cush,[(.0,.47),(.18,.475),(.195,.50),(.17,.53),(0,.54)],n=22)
 place('stool',0,0,.24)
def wardrobe(c,trim,paint=None):
 """two doors with panels, a cornice, folded blankets and a box on top"""
 W,D,H=1.24,.62,1.88;slab('W',trim,0,0,.08,W+.06,D+.05,.16,.035);slab('W',c,0,.02,H/2+.05,W-.04,D-.06,H-.10,.02);slab('W',trim,0,0,H+.02,W+.14,D+.12,.11,.04);slab('W',trim,0,0,H+.09,W+.04,D+.03,.06,.02)
 for k in (-1,1):
  slab('W',shade(c,1.06),k*W/4,-D/2+.02,H/2+.05,W/2-.05,.06,H-.32,.02)
  for z,h in ((.56,.62),(1.32,.76)):slab('W',paint or shade(c,1.22),k*W/4,-D/2-.018,z,W/2-.20,.04,h,.035);daisy(k*W/4,-D/2-.045,z,.075,'f0e6d0') if paint else star8(k*W/4,-D/2-.045,z,.07,shade(c,1.5))
  slab('W',trim,k*(W/2-.03),-D/2+.02,H/2+.05,.09,.09,H-.20,.02);ball('N',gold,k*.05,-D/2-.035,.98,.026,1,9,6)
 folded(-.26,.02,H+.12,.46,.34,.17,'a8504a');wicker(.30,.02,H+.12,.17,.16);place('wardrobe',0,0,W+.12,D+.08)
def fish_(x,y,z,L,c,flat=False):
 """a fish from the nose at x towards +x; flat: lying on its side"""
 A=(lambda r,t:(y+r*cos(t),z+r*.38*sin(t))) if flat else (lambda r,t:(y+r*.38*cos(t),z+r*sin(t)))
 pr=lambda v:L*.17*sin(pi*min(1,v*1.02)**.72)**.8*(1-.15*v);grid('N',lambda u,v:shade(lerpc(c,'e6e8e0',.5-.5*sin(u*tau)),.95+.08*(int(v*18)%2)),lambda u,v:(x+L*.84*v,*A(pr(v)+.002,u*tau)),12,14)
 T_=lambda a,b:(x+L*a,y+b*L if flat else y,z if flat else z+b*L)
 for f in (1,-1):quad('N',shade(c,.85),[T_(.80,0),T_(1.0,.15),T_(.94,0),T_(1.0,-.15)][::f]);quad('N',shade(c,.8),[T_(.30,.14),T_(.55,.13),T_(.50,.22)][::f])
 [ball('N','20242a',x+L*.08,*((y+.045*L,z+.05*L) if flat else (y+s*.055*L,z+.03*L)),.016*L*2,1,6,4) for s in (-1,1)]
def sheep_(x,y,z,s,face=1,c='f0e8d8'):
 """a lamb: curly fleece, dark face; s = length in metres"""
 g=R.Random(int(s*100));B=lambda a,b,h,r,cc,q=1:ball('P',shade(cc,g.uniform(.93,1.05)),x+face*a*s,y+b*s,z+h*s,r*s,q,9,6)
 B(0,0,.42,.26,c,.85)
 for i in range(46):a=i*2.4;t=1-2*(i+.5)/46;q=sqrt(1-t*t);B(.36*t,.225*q*cos(a),.42+.21*q*sin(a),.085,c)
 for a in (-.20,.20):[tube('N','3a3230',[(x+face*a*s,y+b*s,z+.28*s),(x+face*a*s,y+b*s,z)],.036*s,7) for b in (-.10,.10)]
 lathe_dir('N','3f3634',[(0,0),(.09*s,.03*s),(.10*s,.12*s),(.07*s,.22*s),(.03*s,.26*s),(0,.265*s)],(x+face*.36*s,y,z+.60*s),(face,0,-.45),12);[B(.36+.04*(i%2),(i-1.5)*.05,.68+.02*(i%2),.065,c) for i in range(4)]
 for b in (-1,1):leafblade('3f3634',(x+face*.40*s,y+b*.07*s,z+.62*s),b*1.45 if face>0 else pi-b*1.45,.0,.15*s,.08*s,.5,.2,3);ball('N','f4f0e8',x+face*.50*s,y+b*.065*s,z+.57*s,.022*s,1,6,4);ball('N','16120f',x+face*.512*s,y+b*.070*s,z+.57*s,.014*s,1,6,4)
