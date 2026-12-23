"""Fernvale's forge at R20: the R18 forge the town already has (tools/buildings/forge.py through r18_run.py), same footprint, doors, steps
and collision, with its working half rebuilt: masonry hearth with an arched mouth, riveted hood, tools and shelves on the walls, flag floor,
banded posts, iron over the ridges, a tapering rubble chimney, the hanging anvil. Plus the smith's own yard pieces as separate assets.
  python3 forge_r20.py body | <prop>      (work folder as for r18_run.py · tools/buildings/fernvale-r18d/rebuild-forge.py calls it)
The model it follows is the 3D town itself (user, 23 Dec 2026: the old 2D pictures are no longer a reference)."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
WHAT=sys.argv[1];sys.argv[1:]=['kit-anvil-stand']
import decor_r18 as D   # hooks the R18 roofs and timbers in, brings the lathe and the bent bars
from decor_r18 import *
import r18_run as rr18,agrenor_parts as ap
from fx_markers import fx
IRON,DULL,WORN='38322e','504943','85807a';HOT='ffbc39';EMBER=['ffbc39','ffbc39','e06030','c84a24','3a3032','2a2426']
STONES='d9c9b2 cdbca4 c4b49a b8a88e d0c0aa bcae98'.split();FLAGS='b49a7c c0a686 a89072 b8a084 9c8a72'.split();BRICKS='a8644a b06e50 9a5a42 b87a5a'.split()
for c in STONES+FLAGS+BRICKS:
 if c not in rock:rock.append(c)
ang=lambda:round(atan2(ap.B,ap.A)/(pi/2))
def ringbar(T,r,t,c,a0=0,a1=tau,n=16,nrm=(0,-1,0)):bar([T(r*cos(a),r*sin(a),0) for a in np.linspace(a0,a1,n+1)],t,t,c,nrm)
def stud(x,y,z,r=.024,c=WORN):gem(x,y,z,r,c)
def chain(x,y,z0,z1,c=IRON):
 """links hung from z0 down to z1, every second one turned"""
 n=max(2,round((z0-z1)/.085))
 for i in range(n):
  z=z0-(i+.5)*(z0-z1)/n;q=[(.026*cos(a),.052*sin(a)) for a in np.linspace(0,tau,9)]
  bar([(x+u,y,z+v) if i%2 else (x,y+u,z+v) for u,v in q],.016,.016,c,(0,-1,0) if i%2 else (1,0,0))
def shoe(x,y,z,s=1.):
 ringbar(FRONT(x,y,z),.105*s,.034*s,DULL,-.95,pi+.95,14)
 for a in (-.4,.2,2.94,3.54):stud(x+.105*s*cos(a),y-.02,z+.105*s*sin(a),.009,'2a2428')
# ---- tools: y is the wall, everything stands off it by a hand
def tongs(x,y,z,L=.95):
 for k in (-1,1):bar([(x+k*.075,y,z-L),(x+k*.06,y,z-L*.55),(x+k*.012,y-.01*k,z-.24),(x-k*.045,y,z-.14),(x-k*.05,y,z-.05),(x-k*.012,y,z)],.026,.022,DULL,(0,-1,0))
 stud(x,y-.02,z-.235,.026)
def hammer(x,y,z,L=.62,head=.10,c=DULL):
 bar([(x,y,z-L),(x+.008,y,z-L*.5),(x,y,z)],.036,.036,pick(OAKS),(0,-1,0))
 turned(lambda u,v,h:(x+h,y+u,z+v),[(0,-head*1.25),(.052,-head*1.25),(.058,-head*.9),(.042,-head*.5),(.05,0),(.042,head*.5),(.035,head*.95),(.012,head*1.3),(0,head*1.32)],c,10)
def rasp(x,y,z,L=.55):
 turned(FLAT(x,y,z-L*.02),[(0,0),(.026,.01),(.022,.06),(.026,.12),(.015,.15)],oak,8);box(x,y,z-L*.36,.04,.016,L*.68,WORN)
def tool_rail(L,z,seq):
 """a board on forged hooks with the smith's tools on it, wall plane y=0 (outside −y)"""
 box(0,-.05,z,L,.055,.15,wood)
 for k in np.linspace(-L/2+.12,L/2-.12,4):stud(k,-.085,z,.02)
 for i,t in enumerate(seq):
  x=-L/2+.18+i*(L-.36)/max(1,len(seq)-1);bar([(x,-.07,z+.03),(x,-.13,z),(x,-.13,z+.05)],.02,.02,IRON,(1,0,0))
  dict(t=lambda:tongs(x,-.13,z+.02,rr(.85,1.0)),h=lambda:hammer(x,-.13,z,rr(.55,.66)),s=lambda:hammer(x,-.13,z,.82,.15),r=lambda:rasp(x,-.13,z),o=lambda:shoe(x,-.13,z-.09))[t]()
def shelf(L,z,stock):
 box(0,-.19,z,L,.36,.06,oak);box(0,-.38,z-.01,L+.03,.035,.09,edge)
 for k in (-1,1):bar([(k*(L/2-.2),-.05,z-.36),(k*(L/2-.2),-.12,z-.16),(k*(L/2-.2),-.33,z-.05)],.07,.08,wood,(1,0,0))
 x=-L/2+.12
 for s in stock:
  if s=='jar':r=rr(.075,.10);pot(x+r,-.2,z+.03,rr(.24,.30),pick(['a8623c','8d8f86','87543a','6c8583','c9b48a']));x+=2*r+.09
  elif s=='bar':
   for j in range(3):
    for i in range(3-j):box(x+.10+i*.10+j*.05,-.2,z+.065+j*.062,.085,.30,.055,pick([WORN,DULL,'8a5a3a']))
   x+=.42
  elif s=='box':box(x+.15,-.2,z+.13,.28,.26,.2,pick(OAKS));box(x+.15,-.2,z+.245,.31,.29,.035,wood);stud(x+.15,-.345,z+.17,.025,brass);x+=.38
  elif s=='helm':
   turned(FLAT(x+.14,-.2,z+.03),[(.15,0),(.145,.10),(.14,.18),(.11,.26),(.05,.31),(0,.32)],WORN,16);hoop(FLAT(x+.14,-.2,z+.03),.146,.03,.018,DULL,16);bar([(x+.14,-.2-.15*cos(t),z+.03+.32*sin(t)) for t in np.linspace(.15,pi-.15,9)],.03,.03,DULL,(1,0,0));x+=.36
# ---- masonry
def hearth(hx,hy,w=2.,d=1.3,back=True,kind='stone'):
 """raised masonry hearth in front of a chimney breast: ash holes, a bed of coals, arched mouth, riveted hood on chains, leather bellows"""
 z=0
 for i,hh in enumerate((.28,.26,.26)):
  n=5-(i%2);e=[-w/2]+[(-.5+(j+1)/n)*w+rr(-.05,.05) for j in range(n-1)]+[w/2]
  for a,b in zip(e,e[1:]):
   if i<2 and any(abs((a+b)/2-k*w/4)<.17 for k in (-1,1)):continue
   box(hx+(a+b)/2,hy-d/2+.10,z+hh/2,b-a-.02,.24,hh-.018,pick(STONES))
  for k in (-1,1):
   for a,b in ((-d/2+.23,.02),(.02,d/2)):box(hx+k*(w/2-.11),hy+(a+b)/2,z+hh/2,.25,b-a-.02,hh-.018,pick(STONES))
  z+=hh
 box(hx,hy+.08,.40,w-.3,d-.3,.8,'2a2426')
 for k in (-1,1):   # arched ash holes
  for i in range(7):a=i*pi/6;box(hx+k*w/4+.21*cos(a),hy-d/2-.02,.33+.17*sin(a),.10,.13,.10,pick(BRICKS))
  for i in range(7):gem(hx+k*w/4+rr(-.12,.12),hy-d/2+.06,.06+rr(0,.05),rr(.04,.07),pick(EMBER[2:]))
 n=6
 for j in range(n):box(hx-w/2+(j+.5)*w/n,hy-d/2+.13,.87,w/n-.02,.34,.15,pick(STONES))
 for k in (-1,1):
  for a in (-.12,.36):box(hx+k*(w/2-.13),hy+a,.87,.30,.46,.15,pick(STONES))
 box(hx,hy+.14,.86,w-.5,d-.5,.06,HOT)   # the fire: light between dark lumps
 for i in range(210):
  u,v=rr(-1,1),rr(-1,1);q=1-max(abs(u),abs(v))**2;gem(hx+u*(w/2-.32),hy+.12+v*(d/2-.32),.89+.15*q*rr(.5,1),rr(.05,.10),EMBER[min(5,int(rr(0,2.2)+3.2*(1-q)))])
 fx('fire',hx,hy,1.05,r=.42)   # its own glow only: a lamp glow on top of it burnt the picture out
 by=hy+d/2-.15   # chimney breast with the arched mouth
 for k in (-1,1):
  z=.95
  while z<1.95:hh=rr(.20,.27);box(hx+k*(w/2-.17),by-.05,z+hh/2,.36,.42,hh-.018,pick(STONES));z+=hh
 for i in range(11):a=i*pi/10;box(hx+.66*cos(a),by-.09,1.42+.50*sin(a),.18,.34,.19,pick(BRICKS))
 box(hx,by+.10,1.42,1.25,.07,.95,'5a2a1c');[gem(hx+rr(-.5,.5),by+.02,.95+rr(0,.22),rr(.05,.09),pick(EMBER[1:4])) for i in range(26)]
 for i in range(7):box(hx-w/2+.15+i*(w-.3)/6,by,2.05,(w-.3)/6-.02,.36,.20,pick(STONES))
 A0=[(-w/2+.05,-d/2+.02),(w/2-.05,-d/2+.02),(w/2-.05,d/2),(-w/2+.05,d/2)];R1=[(-.24,d/2-.46),(.24,d/2-.46),(.24,d/2),(-.24,d/2)];m=6   # hood, a little hollow like beaten sheet
 for i in range(m):
  f=lambda t:([(hx+a[0]+(b[0]-a[0])*(1-(1-t)**1.55),hy+a[1]+(b[1]-a[1])*(1-(1-t)**1.55),2.02+.92*t) for a,b in zip(A0,R1)])
  a,b=f(i/m),f((i+1)/m)
  for j in range(4):face('463c3e',a[j-1],a[j],b[j],b[j-1]);face('2c2426',b[j-1],b[j],a[j],a[j-1])
 box(hx,hy-d/2+.02,2.02,w-.04,.06,.11,IRON)
 for k in (-1,1):box(hx+k*(w/2-.05),hy,2.02,.06,d,.11,IRON);chain(hx+k*(w/2-.10),hy-d/2+.05,2.95,2.06)
 for i in range(9):stud(hx-w/2+.1+i*(w-.2)/8,hy-d/2-.015,2.02,.02)
 place('hearth',hx,hy,w+.1,d+.1)
 bx=hx-w/2-.45   # bellows on a trestle: two pear-shaped boards, folded leather
 for k in (-1,1):
  for j in (-1,1):box(bx+k*.22,hy+j*.24,.40,.09,.09,.8,wood)
  box(bx+k*.22,hy,.74,.08,.62,.08,wood)
 pear=lambda t:.27*sin(pi*min(1,.12+t*.92))**.7
 for lay in range(7):
  u=lay/6;pts=[];g=.03*(lay%2) if 0<lay<6 else -.02
  for s in (1,-1):
   for t in (np.linspace(0,1,9) if s>0 else np.linspace(1,0,9)):pts.append((bx+s*(pear(t)-g),hy-.46+.92*t,.82+(.02+.42*u)*(1-t)**.8+.04*u))
  if lay:
   for i in range(len(pts)):face('7a4a2c' if lay%2 else '64381f',old[i-1],old[i],pts[i],pts[i-1])
  if lay in (0,6):solid([(x,y,z-.03) for x,y,z in pts],[(x,y,z+.03) for x,y,z in pts],oak)
  old=pts
 bar([(bx,hy-.40,1.33),(bx,hy-.62,1.40),(bx,hy-.74,1.30)],.05,.05,wood,(1,0,0));bar([(bx,hy+.44,.86),(bx+.18,hy+.50,.92),(bx+.40,hy+.42,.98)],.07,.07,IRON)
 place('bellows',bx,hy,.7,.7);return hy+d/2-.22
def flue(x,y,z0,z1):
 z=z0+.18
 while z<z1:   # rolled sheet lengths with seams
  h=min(.8,z1-z);turned(FLAT(x,y,z),[(.185,0),(.165,.03),(.165,h),(.18,h+.02)],'463c3e',14);hoop(FLAT(x,y,z),.175,.05,.022,IRON,14);z+=h
 for a in range(4):bar([(x+.14*cos(a*pi/2),y+.14*sin(a*pi/2),z1),(x+.16*cos(a*pi/2),y+.16*sin(a*pi/2),z1+.2)],.03,.03,IRON)
 turned(FLAT(x,y,z1+.18),[(.30,0),(.31,.03),(.18,.13),(.05,.22),(0,.24)],'463c3e',14);fx('smoke',x,y,z1+.4,r=.35)
def flags(x0,x1,y0,y1,z=.13):
 """worn flagstones laid in courses of different width, soot near the hearth"""
 box((x0+x1)/2,(y0+y1)/2,.045,x1-x0,y1-y0,.09,'5b3f24');y=y0
 while y<y1-.05:
  h=min(rr(.46,.68),y1-y);h=y1-y if y1-y-h<.3 else h;x=x0
  while x<x1-.05:
   w=rr(.5,.95);w=x1-x if x1-x-w<.35 else w;k=min(1,max(0,(x-4.6)/2.2));c=pick(FLAGS);c=''.join('%02x'%int(int(c[i:i+2],16)*(.62+.38*k)) for i in (0,2,4))
   rock.append(c);box(x+w/2,y+h/2,.075+rr(-.006,.010),w-.03,h-.03,.13,c);x+=w
  y+=h
def post(x,y,z1,base=True,c=None):
 """squared oak on a two-step stone, iron shoe and collar"""
 box(x,y,z1/2+.15,.25,.25,z1-.3,c or wood);box(x,y,.11,.46,.46,.22,pick(STONES));box(x,y,.29,.36,.36,.15,pick(STONES))
 for z in (.46,z1-.62):
  box(x,y,z,.29,.29,.09,IRON)
  for k in (-1,1):stud(x+k*.07,y-.15,z);stud(x+.15,y+k*.07,z)
 place('post',x,y,.34,.34)
def chimney(cx,cy,z0,top,CW=1.3,pots=2,cols=None):
 """rubble stack, wider at the foot, iron band, corbelled cap, two clay pots"""
 z=z0;i=0
 while z<top-.05:
  hh=min(rr(.25,.38),top-z);k=1+.20*max(0,1-(z-z0)/(top-z0))**1.6;W=CW*k
  for side in range(4):
   n=pick([2,3]);e=[-W/2+(.0 if (i+side)%2 else .16)]+[(-.5+(j+1)/n)*W+rr(-.08,.08) for j in range(n-1)]+[W/2-(.16 if (i+side)%2 else 0)]
   for a,b in zip(e,e[1:]):
    u,v,w,o=(a+b)/2,-W/2+.08,b-a-.02,rr(-.025,.025);px,py,dx,dy=[(u,v+o,w,.22),(-v+o,u,.22,w),(-u,-v+o,w,.22),(v+o,-u,.22,w)][side];box(cx+px,cy+py,z+hh/2,dx,dy,hh-.02,pick(STONES))
  box(cx,cy,z+hh/2,W-.2,W-.2,hh,STONES[2]);z+=hh;i+=1
 for zz in (z0+(top-z0)*.55,):
  for s in range(4):W=CW*1.075;px,py,dx,dy=[(0,-W/2,W+.08,.05),(W/2,0,.05,W+.08),(0,W/2,W+.08,.05),(-W/2,0,.05,W+.08)][s];box(cx+px,cy+py,zz,dx,dy,.12,IRON);[stud(cx+px+(q*.4 if s%2==0 else copysign(.03,px)),cy+py+(q*.4 if s%2 else copysign(.03,py)),zz,.03) for q in (-1,0,1)]
 for dz,g,h in ((.06,.14,.12),(.18,.30,.13),(.29,.14,.10)):
  for a in (-1,1):
   for b in (-1,1):box(cx+a*(CW+g)/4,cy+b*(CW+g)/4,z+dz,(CW+g)/2-.015,(CW+g)/2-.015,h,pick(STONES))
 for k in (-1,1):turned(FLAT(cx+k*.27,cy,z+.32),[(.23,0),(.23,.05),(.17,.10),(.18,.30),(.20,.50),(.235,.53),(.235,.62),(.17,.62),(.15,.45),(0,.40)],lambda i,j:'2a1d18' if j>7 else 'b56a45',18)
 fx('smoke',cx+.26,cy,z+.8,r=.45);return z
def anvil18(x,y,z,s,c=DULL,T=None):
 """anvil along x: footed, waisted, long swept horn, stepped heel; the worn face shines"""
 q=[(.27,.17,0),(.27,.17,.05),(.20,.125,.09),(.12,.085,.16),(.115,.08,.22),(.18,.10,.29),(.27,.118,.33),(.28,.118,.45)]
 R4=lambda w,d,h:[(x+s*u,y+s*v,z+s*h) for u,v in ((-w,-d),(w,-d),(w,d),(-w,d))]
 for a,b in zip(q,q[1:]):
  a,b=R4(*a),R4(*b)
  for i in range(4):face(c,a[i-1],a[i],b[i],b[i-1])
 face(c,*R4(*q[0])[::-1]);face(WORN,*R4(*q[-1]))
 turned(lambda u,v,h:(x-s*(.28+h),y+s*u,z+s*(.385+v*.62+.05*(h/.36)**2)),[(0,0),(.105,0),(.095,.10),(.07,.20),(.036,.31),(0,.36)],c,14)
 box(x+s*.35,y,z+s*.40,s*.16,s*.17,s*.095,c)
def bracket_sign(x,y,z,out=1.6,kind='anvil'):
 """wrought bracket with scrolls and a hanging anvil"""
 bar([(x,y,z),(x-out*.5,y,z+.03),(x-out,y,z)],.075,.075,IRON,(0,-1,0));box(x-.03,y,z-.36,.08,.13,1.15,IRON)
 bar([(x-.06-out*.60*sin(t*pi/2),y,z-.80*cos(t*pi/2)) for t in np.linspace(0,1,14)],.055,.06,IRON,(0,-1,0))
 for cx,cz,r,s in ((x-.40,z-.22,.15,1),(x-.80,z-.14,.09,-1),(x-out-.02,z+.10,.10,1)):bar([(cx+s*r*(1-t*.75)*cos(t*8.4),y,cz+r*(1-t*.75)*sin(t*8.4)) for t in np.linspace(0,1,22)],.035,.035,IRON,(0,-1,0))
 bx=x-out*.62;s=1.75
 for k in (-1,1):chain(bx+k*.26,y,z-.02,z-.44)
 bar([(bx-.36,y,z-.44),(bx,y,z-.40),(bx+.36,y,z-.44)],.05,.05,IRON,(0,-1,0));anvil18(bx+.06,y,z-.44-.45*s,s,DULL)
def ridge_straps(L,top,along='y'):
 """beaten iron over the main ridge, down both slopes along the swept curve"""
 X_,Y_,A_,B_,p=MAIN[0]
 for y in (-p.D*.40,p.D*.02):
  for k in (-1,1):
   pts=[p.point(k,t,y,.30-.03*t) for t in np.linspace(0,.50,10)];bar(pts,.21,.06,IRON,(0,1,0))
   for q in pts[1::2]:stud(*(q[0],q[1],q[2]+.035),.035)
# ---- what the smithy has besides the shared recipe
def workshop():
 axis(7.6,.10,0)   # back wall over the bench: a pale board, so that the iron reads from the town camera
 for i in range(5):box(0,-.025,1.02+i*.19,2.9,.05,.18,pick(['b98a58','a87a4a','c0935f']))
 tool_rail(2.8,1.88,'hthrsoth');shelf(2.7,2.32,['jar','bar','helm','jar','box','jar'])
 axis(3.83,-3.35,1);tool_rail(.8,2.30,'tht')
 axis()
 for x,z in ((6.35,2.35),(7.9,2.15)):   # hooks on the front beam
  chain(x,-3.80,3.05,z);ringbar(lambda u,v,h:(x+u,-3.80,z-.08+v),.08,.028,IRON,-pi*.95,pi*.35,10)
 T=lambda u,v,h:(9.45+h,-3.85+u,2.12+v)   # a tyre and spokes hung on the corner post, facing the lane
 ringbar(T,.36,.055,IRON,n=24,nrm=(1,0,0));ringbar(T,.30,.06,oak,n=24,nrm=(1,0,0))
 for i in range(8):a=i*pi/4;bar([T(.06*cos(a),.06*sin(a),0),T(.29*cos(a),.29*sin(a),0)],.04,.04,oak,(1,0,0))
 turned(lambda u,v,h:T(u,v,h-.05),[(0,0),(.08,0),(.09,.05),(.07,.11),(0,.12)],wood,12)
 for i in range(5):x=9.75+i*.17;bar([(x,-.62-.03*i,.04),(x+rr(-.05,.05),-.30,1.75+rr(-.2,.25))],.045,.045,pick([DULL,WORN,'8a5a3a']),(1,0,0))   # bar stock against the boards
 axis(2.35,-4.2,0)   # front wall: horseshoes for luck
 for i,(u,v) in enumerate(((-.55,2.12),(0,2.24),(.55,2.12))):shoe(u,-.16,v,1.35)
MAIN=[]
def body():
 global MAIN
 rr18.DRESS=True;f=rr18.source('forge');s=f.read_text();mark="if __name__=='__main__'";sys.argv=[str(f),'fernvale'];ns={'__name__':'__main__','__file__':str(f)}
 exec(compile(s[:s.index(mark)],str(f),'exec'),ns);rr18.patch(ns)
 import forge_recipes;r=dict(forge_recipes.RECIPES['fernvale']);W0,dorm=ns['W'],ns['dormer'];r['col']=dict(wood='7d4c2d',oak='a56d3e',dark='4a2c1e')
 def W(x,y,z,w=.8,sh=True,style='lead'):
  if ang()%2 and z>3.9:return   # these stood half inside the swept eaves
  W0(x,y,z,w,sh,style)
  if style=='roof':ns['diamonds'](x,y-.275,z,w,.78)
 def dormer(x,y,z,style='roof'):dorm(x,y,z,style);ns['diamonds'](x,y-1.245,z+.72,.72,.78)
 def straps(*a):MAIN[:]=[rr18.ROOFS[-1]];ridge_straps(*a)
 ns.update(W=W,dormer=dormer,hearth=hearth,flue=flue,flags=flags,post=post,stone_chimney=chimney,bracket_sign=bracket_sign,ridge_straps=straps,tool_wall=lambda L,z=1.2:None)
 for m in (ns,D.__dict__):m.update(r['col'])   # the recipe's timber, known to every part by the same name, so all of it gets the wood grain
 ns['forge'](r);ap.axis();workshop();ap.site['name']='Forge · fernvale';emit('forge-body','Forge · fernvale')
# ---------------------------------------------------------------- the smith's yard, one asset each
def stump(r,h):
 turned(FLAT(0,0,0),[(r*1.24,0),(r*1.10,.06),(r*1.0,.20),(r*.98,h-.10),(r,h-.03),(r*.92,h)],lambda i,j:pick([bark,'6b4a2c','5b3f24','4a321c']),26,lambda a,z:1+.045*sin(5*a)*(1-z)+.02*sin(13*a))
 for k in range(5):turned(FLAT(0,0,h),[(r*(.93-k*.19),-.002),(r*(.93-(k+1)*.19)*.99+.001,.004)],['d7a868','b98a50'][k%2],24)
 for z in (.12,h-.14):hoop(FLAT(0,0,0),r*1.0+.015,z,.028,IRON,26)
def p_anvil():
 """big anvil on a banded stump, a blade still glowing on its face, hammer, tongs in a ring"""
 axis();place('anvil',0,0,.45);stump(.42,.62);anvil18(.03,0,.62,1.30)
 box(-.02,-.02,1.225,.62,.075,.022,HOT);solid([(-.33,-.057,1.214),(-.33,.017,1.214),(-.33,.017,1.236),(-.33,-.057,1.236)],[(-.46,-.022,1.218),(-.46,-.018,1.218),(-.46,-.018,1.232),(-.46,-.022,1.232)],HOT);box(.34,-.02,1.225,.12,.05,.02,'e06030');box(.43,-.02,1.225,.10,.035,.02,DULL)
 bar([(.14,.16,1.245),(.30,.04,1.26),(.46,-.08,1.28)],.036,.036,oak);turned(lambda u,v,h:(.13+h*.7,.165+h*.7,1.27+v),[(0,-.11),(.045,-.11),(.05,-.05),(.04,0),(.05,.05),(.04,.11),(0,.11)],DULL,10)
 for a in (-2.2,-.7):x,y=.47*cos(a),.47*sin(a);ringbar(lambda u,v,h:(x+u*-sin(a),y+u*cos(a),.48+v),.05,.022,IRON,n=10,nrm=(cos(a),sin(a),0))
 x,y=.52*cos(-.7),.52*sin(-.7);tongs(x,y,.93,.88)
def p_bench():
 """heavy bench: thick planks on splayed legs, leg vice, blades and a shield in the making, drawer, bar stock below"""
 axis();place('table',0,0,1.9,.8)
 for i in range(3):box(rr(-.01,.01),-.255+i*.255,.86,1.88,.245,.11,pick(OAKS))
 for k in (-1,1):
  for j in (-1,1):bar([(k*.80,j*.31,0),(k*.76,j*.27,.45),(k*.74,j*.25,.82)],.13,.13,wood)
  box(k*.76,0,.70,.09,.56,.10,wood);box(k*.78,0,.20,.08,.58,.09,wood)
 box(0,0,.22,1.6,.58,.055,oak);box(0,-.31,.72,1.45,.05,.16,wood);box(.25,-.345,.72,.42,.03,.13,oak);stud(.25,-.375,.72,.025,brass)
 for i in range(7):turned(SIDE(rr(-.05,.05),-.22+(i%4)*.13+(i//4)*.06,.29+(i//4)*.08),[(0,-.62),(.036,-.62),(.036,.62),(0,.62)],pick([WORN,DULL,'8a5a3a']),8)
 x=.66;box(x,-.40,.80,.16,.07,.44,DULL);box(x,-.48,.80,.15,.06,.42,DULL);box(x,-.44,1.03,.20,.13,.05,WORN);turned(FRONT(x,-.50,.86),[(0,0),(.035,0),(.035,.12),(0,.12)],IRON,10);bar([(x-.13,-.60,.80),(x,-.60,.86),(x+.13,-.60,.92)],.024,.024,WORN,(0,-1,0))
 for i,(u,a) in enumerate(((-.70,.10),(-.52,-.06))):   # two sword blanks
  L=.62;c,s=sin(a),cos(a);P=lambda t,o,h:(u+c*t+s*o,-.30+s*t-c*o,.922+h);solid([P(0,-.032,0),P(0,.032,0),P(L*.86,.026,0),P(L,0,0),P(L*.86,-.026,0)],[P(0,-.032,.018),P(0,.032,.018),P(L*.86,.026,.018),P(L,0,.018),P(L*.86,-.026,.018)],'c9ccd2')
 turned(FLAT(-.12,.02,.915),[(.25,0),(.255,.03),(.21,.055),(.10,.09),(.07,.12),(0,.135)],lambda i,j:[IRON,IRON,'8a3a2a','8a3a2a',brass,brass][min(j,5)],24);[stud(-.12+.225*cos(a),.02+.225*sin(a),.972,.018,brass) for a in np.linspace(0,tau,11)[:-1]]
 T=lambda u,v,h:(.30+u,.05+v,.93+h);bar([T(-.05,-.26,.03),T(0,-.05,.03),T(.04,.16,.03)],.036,.036,oak);turned(lambda u,v,h:T(.04+h,.17+u,.055+v),[(0,-.11),(.048,-.11),(.05,-.05),(.04,0),(.05,.05),(.04,.11),(0,.11)],DULL,10)
 pot(.62,.17,.915,.24,'87543a');box(.86,.12,.96,.12,.30,.09,'b8a88e')
def tub(x,y,h,r,water='4f7f8a'):
 n=16
 for i in range(n):
  a,b=i*tau/n+.02,(i+1)*tau/n-.02;c=pick(OAKS);P=lambda t,z,o=0:(x+(r*(.90+.14*z/h)+o)*cos(t),y+(r*(.90+.14*z/h)+o)*sin(t),z);H=h+rr(-.012,.012)
  face(c,P(a,0),P(b,0),P(b,H),P(a,H));face(c,P(a,H),P(b,H),P(b,H,-.05),P(a,H,-.05));face(c,P(b,h*.6,-.05),P(a,h*.6,-.05),P(a,H,-.05),P(b,H,-.05))
 for z in (.10*h,.46*h,.86*h):hoop(FLAT(x,y,0),r*(.90+.14*z/h)+.004,z,.026,IRON,22)
 turned(FLAT(x,y,h-.09),[(r*.99,0),(r*.5,.005),(0,0)],water,20)
def p_quench():
 """slack tub with tongs and two blades cooling in it, and a small bucket"""
 axis();place('barrel',0,0,.45);tub(0,0,.78,.42)
 for i,(a,l) in enumerate(((.5,.62),(1.3,.55),(3.9,.66))):x,y=.20*cos(a),.20*sin(a);bar([(x,y,.55),(x*1.9,y*1.9,.55+l*.6),(x*2.3,y*2.3,.55+l)],.03,.03,pick([DULL,WORN]))
 for k in (-1,1):bar([(.05+k*.02,-.15,.5),(.08-k*.03,-.33,.92),(.10+k*.05,-.46,1.28)],.026,.026,DULL)
def p_grind():
 """grindstone in a trestle: thick worn wheel, water trough under it, crank"""
 axis();place('grindstone',0,0,1.2,.7);S='a8a090';rock.append(S)
 turned(SIDE(0,0,.86),[(0,-.13),(.10,-.13),(.10,-.095),(.42,-.095),(.47,-.075),(.475,0),(.47,.075),(.42,.095),(.10,.095),(.10,.13),(0,.13)],lambda i,j:wood if j in (0,1,8,9) else S,34,lambda a,h:1+.006*sin(3*a)+.004*sin(8*a))
 for k in (-1,1):
  for j in (-1,1):bar([(k*.46,j*.30,0),(k*.40,j*.16,.45),(k*.36,j*.05,.86)],.10,.10,wood)
  box(k*.36,0,.88,.13,.22,.13,oak);box(k*.43,0,.24,.07,.46,.08,oak);turned(SIDE(k*.36,0,.86),[(0,-.09),(.06,-.09),(.06,.09),(0,.09)],IRON,10)
 bar([(-.42,0,.86),(.46,0,.86)],.045,.045,IRON);bar([(.46,0,.86),(.48,0,.70),(.48,0,.62)],.045,.045,IRON,(1,0,0));turned(SIDE(.55,0,.62),[(0,-.08),(.032,-.08),(.036,0),(.032,.10),(0,.10)],oak,10)
 for j in (-1,1):box(0,j*.17,.36,.60,.035,.20,oak)
 for k in (-1,1):box(k*.30,0,.36,.035,.33,.20,oak)
 box(0,0,.28,.58,.32,.03,wood);box(0,0,.40,.55,.30,.02,'4f7f8a')
def p_coal():
 """coal in a bin of rough planks, shovel stuck in, lumps spilled in front"""
 axis();place('coal',0,0,.65);K=['2a2628','352f30','1f1c1d','3a3436']
 for z in (.10,.31,.50):
  for j in (-1,1):
   if j<0 and z>.4:continue
   box(rr(-.01,.01),j*.50,z,1.12,.06,.185,pick(OAKS))
  for k in (-1,1):box(k*.53,rr(-.01,.01),z,.06,1.0,.185,pick(OAKS))
 for k in (-1,1):
  for j in (-1,1):box(k*.53,j*.50,.33,.11,.11,.66 if j>0 else .5,wood)
 box(0,0,.22,1.02,.96,.44,'2a2628')
 for i in range(110):a,q=rr(0,tau),sqrt(rr(0,1));u,v=.47*q*cos(a),.44*q*sin(a);gem(u,v,.44+.27*(1-q*q)+.08*(v+.4),rr(.055,.105),pick(K))
 for i in range(14):gem(rr(-.5,.5),-.60-rr(0,.22),.04,rr(.035,.065),pick(K))
 bar([(.10,.02,.62),(.24,-.10,1.0),(.36,-.20,1.42)],.042,.042,oak);bar([(.27,-.24,1.42),(.36,-.20,1.44),(.45,-.16,1.42)],.05,.05,wood)
def sword(x,z0,L,y,hilt):
 """standing in the rack, point down"""
 solid([(x-.036,y-.006,z0+.10),(x+.036,y-.006,z0+.10),(x+.036,y-.006,z0+L),(x-.036,y-.006,z0+L)],[(x-.036,y+.012,z0+.10),(x+.036,y+.012,z0+.10),(x+.036,y+.012,z0+L),(x-.036,y+.012,z0+L)],'c9ccd2')
 bar([(x-.15,y,z0+L+.01),(x,y,z0+L+.03),(x+.15,y,z0+L+.01)],.045,.045,brass,(0,-1,0));turned(FLAT(x,y,z0+L+.04),[(0,0),(.024,0),(.03,.08),(.024,.17),(.042,.20),(.03,.25),(0,.26)],lambda i,j:brass if j>2 else hilt,10)
def p_weapons():
 """finished work for sale: swords, a spear, an axe in a rack with a shield leaning on it"""
 axis();place('rack',0,0,1.6,.6)
 for k in (-1,1):bar([(k*.76,.10,0),(k*.76,.10,.75),(k*.76,.10,1.42)],.12,.12,wood);bar([(k*.76,-.27,.05),(k*.76,0,.13),(k*.76,.27,.05)],.12,.12,wood,(1,0,0));turned(FLAT(k*.76,.10,1.42),[(.075,0),(.085,.05),(.05,.12),(0,.14)],oak,10)
 box(0,.06,1.05,1.6,.10,.11,oak);box(0,-.02,.24,1.6,.36,.08,oak);box(0,-.20,.29,1.56,.04,.09,wood)
 for x,L,h in ((-.58,.92,'7a2f2a'),(-.34,.98,'4a5a3a'),(-.10,.90,'5b3f24')):sword(x,.26,L,-.03,h)
 bar([(.16,-.02,.28),(.17,-.01,1.0),(.16,0,1.78)],.04,.04,oak);solid([(.10,-.012,1.80),(.16,-.012,1.74),(.22,-.012,1.80),(.16,-.012,2.08)],[(.10,.012,1.80),(.16,.012,1.74),(.22,.012,1.80),(.16,.012,2.08)],'c9ccd2')
 bar([(.42,-.02,.28),(.43,-.01,.8),(.42,0,1.42)],.045,.045,oak)
 for k in (-1,1):q=[(.42,1.18),(.42+k*.10,1.17),(.42+k*.24,1.05),(.42+k*.27,1.24),(.42+k*.24,1.43),(.42+k*.10,1.31),(.42,1.30)];solid(*[[(u,y,v) for u,v in q] for y in ((.022,-.022) if k>0 else (-.022,.022))],WORN)
 T=lambda u,v,h:(.50+u,-.26-h+(v)*.28,.40+v);turned(T,[(0,-.02),(.33,-.02),(.345,.0),(.335,.03),(.29,.035),(.16,.07),(.10,.085),(.09,.12),(0,.14)],lambda i,j:[wood,IRON,IRON,IRON,'35527a' if (i//3)%2 else 'd9c9a0','35527a' if (i//3)%2 else 'd9c9a0',brass,brass][min(j,7)],24)
PROPS={'forge-anvil':p_anvil,'forge-bench':p_bench,'forge-quench':p_quench,'forge-grindstone':p_grind,'forge-coal':p_coal,'forge-weapons':p_weapons}
if __name__=='__main__':
 if WHAT=='body':body()
 else:R.seed(sum(map(ord,WHAT)));rand.seed(sum(map(ord,WHAT)));PROPS[WHAT]();emit(WHAT,'Forge yard · '+WHAT[6:])
