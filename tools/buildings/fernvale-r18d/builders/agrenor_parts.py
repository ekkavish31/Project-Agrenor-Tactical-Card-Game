"""Agrenor building parts · shared by the building builders in this folder (hero_house.py, mira_house.py, market.py).
The primitives are the create-agrenor-building skill's Hotel V5 builder (.claude/skills/create-agrenor-building/scripts/hotel.py)
unchanged, plus small prop helpers made for the village houses, plus emit() = the hotel's output step (AO bake → GLB + site data).
Tile colours: set_tiles(list) — every colour in the list takes the curved-shingle path. Default = the hotel's red clay."""
from math import *
import random as R,numpy as np,struct,json,gzip,base64
R.seed(31)
pick=R.choice
wood='71422c';dark='3c2120';oak='a26136';edge='ce9154';brass='eaa445';iron='30232a';wall='ffe5bc';light='ffbc39';cream='ffe1ac'
rock='b89982 c9ab8f d7b799 e4c7a6 b89c8b'.split()
# tile colours (curved shingles); change with set_tiles()
red='874b39 9c5940 a96647 82513f 986149 7d4938 9f6b4b 91583e'.split()
leaves='354619 65721a 819324 496121 2e521a 698c29'.split()
V=[];C=[];F=[];lamps=[]
def axis(x=0,y=0,a=0):
 global X,Y,A,B
 X,Y,A,B=x,y,round(cos(a*pi/2)),round(sin(a*pi/2))
axis()
def pt(x,y,z):return X+A*x-B*y,Y+B*x+A*y,z
UV=[];
site=dict(version=1,axes='GLB XZ ground, Y up. Gameplay local (u,v,h) maps to GLB (u,h,-v).',blocks=[],floors=[],doors=[])
def place(role,x,y,w,d=0,level=None):
 u,v,_=pt(x,y,0)
 obj=dict(role=role,x=round(u,5),y=round(v,5))
 if d:
  obj.update(w=w if A else d,d=d if A else w)
 else:obj.update(r=w)
 if level is not None:obj.update(z=round(level*1.109,5))
 site['floors' if level is not None else 'blocks'].append(obj)
def trigger(name,x,y):
 u,v,_=pt(x,y,0)
 site['doors'].append(dict(role=name,x=u,y=v,nx=B,ny=-A,r=.86))
rand=R.Random(25);rr=rand.uniform
# colours that towns outside Fernvale add (as in tools/buildings/agrenor_parts.py): atlas cell by colour, plaster colours, wood-grain colours
TYP={};PLASTERS=set();GRAINS=set();CLEAN=set()   # CLEAN: colours that keep their hue in emit() (no Talchor moss, ochre or oak tint): grey granite, lime-wash, paint
def face(c,*p):
 typ=0
 if c in TYP:typ=TYP[c]
 elif c in red:typ=1
 elif c in rock or c in ('f6eee0','e9d7bd','e2ceb0','ece0c8','e2d4b8','eee0c8'):typ=2
 elif c==wall or c in PLASTERS:typ=3
 elif c in (wood,oak,dark,edge,'707640','565f30','808144','854d2b','915330','905934','ae6532','965027','884523','c0783c','b36d36') or c in GRAINS:typ=4
 elif c in (light,'ffdf68'):typ=5
 elif c in leaves:typ=6
 elif c in ('5b3f24','d7a868','8a6a3c'):typ=4
 elif c in ('dcc79c','f3dfb4','d9b35a'):typ=3
 if len(p)==4:
  coords=[(0,0),(1,0),(1,1),(0,1)]
  if typ==4 and dist(p[0],p[1])<dist(p[1],p[2]):coords=[(j,i)for i,j in coords]
 else:
  m=min(v[0] for v in p);n=min(v[2] for v in p);w=max(v[0] for v in p)-m;h=max(v[2] for v in p)-n
  coords=[((x-m)/(w+.0001),(z-n)/(h+.0001)) for x,y,z in p]
 du,dv=.96,.96
 if typ==4:
  du=rr(.55,.95);dv=rr(.095,.244)
 elif typ in [1,2]:
  du=rr(.155,.43);dv=rr(.14,.38)
 elif typ==3:du=rr(.61,.94);dv=rr(.65,.94)
 a,b=rr(.02,.98-du),rr(.02,.98-dv)
 UV.extend([((typ%4+a+du*i)/4,(typ//4+b+dv*j)/2) for i,j in coords])
 n=len(V);V.extend(pt(*v) for v in p);C.extend([c]*len(p))
 for i in range(2,len(p)):F.append((n,n+i-1,n+i))
def solid(l,h,c):
 face(c,*l[::-1]);face(c,*h)
 for i in range(len(l)):face(c,l[i-1],l[i],h[i],h[i-1])
def box(x,y,z,w,d,h,c,s=0,t=0):
 if c in red:
  # Curved shingles, individual rolled lips and tapered flanks
  z+=rr(-.019,.019)
  warp=R.uniform(-.016,.016);chip=R.uniform(.0,.034);taper=R.uniform(.015,.055)
  def knot(a,b,k):
   u=a*w*.5;v=b*d*.5
   # Each piece has subtly tapered, irregular sides and thicker curved lip.
   if s:v*=1-taper*(a*s/abs(s));v+=warp*(1-a*a)
   if t:u*=1-taper*(b*t/abs(t));u+=warp*(1-b*b)
   return (x+u,y+v,z+s*u+t*v+k+chip*(1-a*a)*(1-b*b))
  def strip(i):
   p=i/2-1
   if s:return [knot(q,p,h*.45+.040*(1-p*p)) for q in [-1,1]]
   return [knot(p,q,h*.45+.040*(1-p*p)) for q in [-1,1]]
  for j in range(4):
   l,r=strip(j),strip(j+1)
   if s:ps=[l[0],l[1],r[1],r[0]]
   else:ps=[l[0],r[0],r[1],l[1]]
   face(c,*ps)
   # One continuous UV island across a curved tile rather than a separate stretched patch per strip.
   hs=sin(x*23.31+y*17.19+z*21.43)*15473.43;hs-=floor(hs)
   ht=sin(x*13.87-y*31.73+z*11.27)*15731.72;ht-=floor(ht)
   extent=.59;ou=.035+hs*.32;ov=.035+ht*.32
   def uv_tile(p):
    u=(p[0]-x)/w+.5;v=(p[1]-y)/d+.5
    return ((1+ou+extent*max(0,min(1,u)))/4,(ov+extent*max(0,min(1,v)))/2)
   UV[-4:]=[uv_tile(p) for p in ps]
   for k in range(2):
    v,u=l[k],r[k]
    face(c,v,u,(u[0],u[1],u[2]-.088),(v[0],v[1],v[2]-.088))
  for j in [0,4]:
   v,u=strip(j)
   face(c,v,u,(u[0],u[1],u[2]-.088),(v[0],v[1],v[2]-.088))
  return
 if (c in rock or c in [wood,oak,dark,edge,'4b562d']) and min(w,d,h)>.058:
  # Each stone or beam keeps its envelope and acquires its own rounded/chipped profile.
  rgen=R.Random(round(x*13483+y*24763+z*94117+w*971+d*547+h*717))
  cut=min(rgen.uniform(.035,.073) if c in rock else rgen.uniform(.024,.044),min(w,d,h)*.235)
  deforms=[(rgen.uniform(-.019,.019),rgen.uniform(-.018,.018),rgen.uniform(-.013,.013)) for i in range(8)] if c in rock else [(rgen.uniform(-.006,.006),rgen.uniform(-.006,.006),rgen.uniform(-.006,.006)) for i in range(8)]
  def ring(dz,b):
   a=w/2-b;g=d/2-b;r=cut*(1-.69*b/cut)
   outline=[(-a+r,-g),(a-r,-g),(a,-g+r),(a,g-r),(a-r,g),(-a+r,g),(-a,g-r),(-a,-g+r)]
   return [(x+i+dx,y+j+dy,z+dz+s*i+t*j+dzj) for (i,j),(dx,dy,dzj) in zip(outline,deforms)]
  rows=[ring(-h/2,cut),ring(-h/2+cut,0),ring(h/2-cut,0),ring(h/2,cut)]
  for a,b in zip(rows,rows[1:]):
   for i in range(8):face(c,a[i-1],a[i],b[i],b[i-1])
  for row in (rows[0][::-1],rows[3]):
   face(c,row[0],row[1],row[4],row[5]);face(c,row[1],row[2],row[3],row[4]);face(c,row[5],row[6],row[7],row[0])
  return
 solid(*[[(x+i*w/2,y+j*d/2,z+k*h/2+(s*i*w+t*j*d)/2) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]] for k in [-1,1]],c)
def cyl(x,y,z,r,h,c,n=10,b=1):
 if r>.18:n=max(n,20)
 solid(*[[(x+q*r*cos(i*tau/n),y+q*r*sin(i*tau/n),z+k*h/2) for i in range(n)] for k,q in [(-1,1),(1,b)]],c)
def gem(x,y,z,r,c):
 p=[(x+r*cos(i*pi/2),y+r*sin(i*pi/2),z) for i in range(4)]
 for i in range(4):
  face(c,p[i-1],p[i],(x,y,z+r*1.4));face(c,p[i],p[i-1],(x,y,z-r))
def flowers(x,y,z,w):
 for i in range(int(28*w)):
  u=x+R.uniform(-.5,.5)*w;v=y+R.uniform(-.14,.14);k=z+R.uniform(-.14,.09)
  r=rr(.082,.176)
  for j in range(3):
   a=i*2.4+j*2.08
   vx=cos(a)*r;vy=sin(a)*r
   dz=rr(-1.4,.64)*r
   start=(u,v,k);tip=(u+vx*1.45,v+vy*1.45,k+dz);mid=(u+.69*vx,v+.69*vy,k+dz*.43+.045)
   for g in [-1,1]:
    l=(u+.52*vx-g*vy*.43,v+.52*vy+g*vx*.43,k+dz*.31)
    h=(u+.87*vx-g*vy*.41,v+.87*vy+g*vx*.41,k+dz*.66)
    col=pick(leaves)
    face(col,start,l,mid);face(col,l,h,tip,mid)
  if i%4==1:
   col=pick(['fffaf0','fffdb8','ffc547','fffdf4','ffd9aa','ef7560'])
   for j in range(5):
    a=j*tau/5
    face(col,(u,v-.154,k+.075),(u+.056*cos(a-.55),v-.19,k+.075+.056*sin(a-.55)),(u+.086*cos(a),v-.18,k+.075+.086*sin(a)),(u+.056*cos(a+.55),v-.19,k+.075+.056*sin(a+.55)))
   gem(u,v-.181,k+.075,.03,'f1a128')
def lamp(x,y,z):
 lamps.append(pt(x,y-.12,z))
 box(x,y+.13,z+.34,.08,.48,.07,iron)
 cyl(x,y,z,.148,.39,'ffdf68',6)
 for j in [-1,1]:
  cyl(x,y,z+j*.202,.178,.024,brass,12)
 for i in range(12):
  a=i*pi/6
  gem(x+.078*sin(a),y,z+.433+.078*cos(a),.022,iron)
 for j in range(6):box(x+.147*cos(j*pi/3),y+.147*sin(j*pi/3),z,.03,.034,.42,iron)
 for j in [-1,1]:cyl(x,y,z+j*.193,.18,.039,iron,6)
 box(x,y+.23,z+.395,.059,.47,.048,iron)
 cyl(x,y,z+.26,.235,.18,iron,6,.24);cyl(x,y,z-.24,.12,.09,brass,6,1.5)
 gem(x,y,z-.34,.07,iron)
def arch(x,y,z,r,d,c):
 box(x,y,(z+.42)/2,2*r,d,z-.42,c)
 for i in range(12):
  a=i*pi/12;b=a+pi/12
  p=[(x,z),(x+r*cos(a),z+r*sin(a)),(x+r*cos(b),z+r*sin(b))]
  solid(*[[(u,y+j*d/2,v) for u,v in p] for j in [1,-1]],c)
def win(x,y,z,w=1,sh=True,style='lead'):
 r=w/2
 square=style in ('roof','gallery')
 bot=z-(.405 if square else .53)
 top=z+(.405 if square else .235)
 def layer(a,d,c):
  if square:box(x,y-d,z,w+2*a,.078,top-bot+2*a,c)
  else:
   p=[(x-r-a,bot-a),(x+r+a,bot-a)]+[(x+(r+a)*cos(i*pi/14),top+(r+a)*.76*sin(i*pi/14)) for i in range(15)]
   solid(*[[(u,y-d+j,t)for u,t in p]for j in [.04,-.04]],c)
 for a,d,c in [(.157,.092,dark),(.121,.146,oak),(.052,.187,dark),(0,.221,light)]:layer(a,d,c)
 if style=='lead':
  for k in [-1,1]:
   for j in range(-4,5):
    def ht(u):return z+j*.34+k*u*1.28
    ok=[u for u in np.linspace(-r,r,81) if bot<=ht(u)<=top+.76*sqrt(max(0,r*r-u*u))]
    if len(ok)>2:
     u=(ok[0]+ok[-1])/2;box(x+u,y-.273,ht(u),ok[-1]-ok[0],.018,.025,'874118',k*1.28)
 else:
  for f in ([-.5,0,.5] if w>1 else [0]):
   h=top-bot+(0 if square else .76*r*sqrt(1-f*f))
   box(x+f*r,y-.279,bot+h/2,.047 if f else .081,.056,h,'743718')
  box(x,y-.282,z-.026,w,.04,.059,'793c1e')
  if w>1:box(x,y-.28,top,w,.04,.045,wood)
 if not square:
  for i in range(9):
   a=i*pi/9+.011;b=(i+1)*pi/9-.011
   R0=r+.30+(.068 if i==4 else 0)
   p=[(x+rad*cos(ang),top+rad*.76*sin(ang)) for rad,ang in [(r+.14,a),(R0,a),(R0,b),(r+.14,b)]]
   solid(*[[(u,y+k,v) for u,v in p] for k in [-.028,-.204-(.042 if i==4 else 0)]],pick(rock))
 else:
  box(x,y-.159,top+.15,w+.45,.31,.093,oak)
 box(x,y-.168,bot-.145,w+.48,.448,.132,pick(rock) if style in ('lead','roof') else oak)
 box(x,y-.165,bot-.245,w+.25,.31,.074,wood)
 for k in [-1,1]:
  if not sh and not square:
   for j in range(3):box(x+k*(r+.22),y-.1,bot+.125+j*.255,.166,.19,.24,pick(rock))
  if not sh:continue
  warm=style in ('gallery','front')
  W=.379 if warm else .47
  u=x+k*(r+.188+W/2)
  H=1.04 if square else 1.19
  mid=bot+H/2-.041
  box(u,y-.091,mid,W,.136,H,dark)
  for j in [-1,0,1]:
   box(u+j*W/3,y-.183,mid,W/3-.009,.07,H-.04,([oak,'905934','ae6532'] if warm else ['707640','565f30','808144'])[j])
  for j in [-1,1]:
   t=mid+j*(H/2-.167)
   box(u,y-.225,t,W,.046,.108,wood if warm else '465025')
   box(u-k*.033,y-.256,t,W*.79,.022,.049,iron)
   cyl(u-k*W*.51,y-.25,t,.036,.148,iron,6)
   for l in [-1,1]:gem(u+l*.105,y-.274,t,.021,brass)
def roof_linear(w,d,z,s,tile=.34):
 for k in [-1,1]:
  box(k*w/4,0,z+s*w/4,w/2,d,.21,wood,-k*s)
  box(k*w/2,0,z-.08,.18,d+.1,.24,dark)
  box(k*w/2,0,z-.21,.215,d+.15,.065,oak)
  for yy in np.linspace(-d*.47,d*.47,round(d/.66)):
   box(k*(w/2-.18),yy,z-.225,.46,.122,.13,wood,-k*.37)
  if d>3:
   for j in [-1,1]:
    cyl(k*(w/2-.08),j*(d/2-.165),z-.279,.159,.21,wood,12)
    cyl(k*(w/2-.08),j*(d/2-.165),z-.373,.15,.036,brass,12)
   box(k*(w/2+.04),0,z-.04,.154,d+.18,.111,'4a352e')
   for j in np.linspace(-d/2,d/2,int(d/1.2)+1):box(k*(w/2+.054),j,z-.043,.183,.042,.128,'9b6237')
  n=ceil(w/2/(tile*.85));m=ceil(d/(tile*.90));a=w/2/n;b=d/m
  for i in range(n):
   u=(i+.5)*a
   for j in range(m+i%2):
    v=(j+.5-i%2*.5)*b-d/2;h=b
    if i%2 and j in (0,m):h=b/2;v-=copysign(b/4,v)
    box(k*(w/2-u),v,z+s*u+.148,a+.055,h-.012,.115,pick(red),-k*(s-.16))
  for j in [-1,1]:
   box(k*w/4,j*(d/2+.117),z+s*w/4-.122,w/2+.11,.101,.081,dark,-s*k)
   for idx in range(max(2,int(w*.87))):
    p=(idx+.5)/max(2,int(w*.87))
    gem(k*p*w*.5,j*(d/2+.145),z+(1.-p)*s*w*.5-.058,.037,iron)
   box(k*w/4,j*(d/2+.04),z+s*w/4,w/2+.14,.17,.3,oak,-k*s)
   box(k*w/4,j*(d/2+.136),z+s*w/4+.086,w/2+.14,.04,.05,edge,-k*s)
 for j in range(m):
  def ridge(y,r):return [(r*cos(i*pi/4),y,z+s*w/2+.131+r*sin(i*pi/4)) for i in range(8)]
  solid(ridge((j+1)*b-d/2,.184),ridge(j*b-d/2,.158),pick(RIDGE[:3]))
  solid(ridge(j*b-d/2+.029,.18),ridge(j*b-d/2,.183),RIDGE[3])
 for k in [-1,1]:
  gem(0,k*(d/2+.04),z+s*w/2+.145,.175,oak)

def roof(w,d,z,s,tile=.34):
 import sys
 from talchor_roof import surface
 if w<1.2 or d<.7 or s<.18:return roof_linear(w,d,z,s,tile)
 return surface(sys.modules[__name__],w,d,z,s,tile)
# ======================================================================================
# Hero house (บ้านของเรา · assets/village-town/buildings/house-hero.webp)
# Builder frame: Z up, ground x,y. Map camera sees the -y side (long facade, lower left)
# and the +x side (door gable, lower right). Heights below are before the ×1.109 factor.
# ======================================================================================
straw='d9b35a';canvas='f3dfb4';steel='c9ccd2';sackc='dcc79c';banner='3f5b33';gold='e2c06a';pot='b0653a';bark='5b3f24';cut='d7a868'
def crate(x,y,z,s,a=0):
 """crate at local (x,y) of the current frame; the frame is restored afterwards"""
 saved=(X,Y,round(atan2(B,A)/(pi/2)));wx,wy,_=pt(x,y,0);axis(wx,wy,saved[2]+a);_crate(z,s);axis(*saved)
def _crate(z,s):
 box(0,0,z+s*.4,s,s,s*.8,pick([oak,'ae6532','965027']))
 for i in [-1,1]:
  for j in [-1,1]:box(i*s/2,j*s/2,z+s*.4,.07,.07,s*.8,wood)
  for zz in [z+.04,z+s*.8-.04]:box(0,i*s/2,zz,s+.03,.07,.07,wood);box(i*s/2,0,zz,.07,s+.03,.07,wood)
 box(0,-s/2-.02,z+s*.4,s*.82,.04,.07,wood,.78);box(-s/2-.02,0,z+s*.4,.04,s*.82,.07,wood,0,.78)
 for i in [-1,1]:gem(i*s*.36,-s/2-.04,z+s*.66,.025,iron)
 for i in [-.27,-.09,.09,.27]:
  for side in [-1,1]:
   box(i*s,side*s*.502,z+s*.4,.009,.008,s*.665,dark)
   box(side*s*.502,i*s,z+s*.4,.008,.009,s*.665,dark)
  box(i*s,0,z+s*.802,.009,s*.88,.008,dark)
def barrel(x,y,hgt=1.1):
 axis();place("barrel",x,y,.42)
 for i in range(16):
  a=i*tau/16+.008;b=(i+1)*tau/16-.008
  def stave(t,h):
   r=.34+.07*sin(h*pi/hgt);return (x+r*cos(t),y+r*sin(t),h)
  col=rand.choice([wood,oak,'965027','ae6532'])
  for j in range(6):lo=j*hgt/6;hi=lo+hgt/6;face(col,stave(a,lo),stave(b,lo),stave(b,hi),stave(a,hi))
 cyl(x,y,hgt-.03,.35,.05,oak,18);cyl(x,y,hgt/2,.33,hgt-.02,dark,16)
 for j in [.07,.3,.7,.93]:cyl(x,y,j*hgt,.355+.07*sin(j*pi),.05,iron,20)
def sack(x,y,r=.32):
 n=16
 def ring(z,scale):
  return [(x+r*scale*(1+.055*cos(i*5*tau/n))*cos(i*tau/n),y+r*scale*(1+.055*cos(i*5*tau/n))*sin(i*tau/n),z) for i in range(n)]
 rings=[ring(z*r,k) for z,k in [(.02,.77),(.22,.99),(.74,1.02),(1.28,.91),(1.66,.57),(1.83,.32),(2.10,.46)]]
 for lo,hi in zip(rings,rings[1:]):
  for i in range(n):face(sackc if i%4 else 'c8b598',lo[i-1],lo[i],hi[i],hi[i-1])
 face(sackc,*rings[-1]);face(sackc,*rings[0][::-1])
 cyl(x,y,r*1.82,r*.35,.035,'8a6a3c',16)
def log(x,y,z,r,L):
 n=10;solid(*[[(x+r*cos(i*tau/n),yy,z+r*sin(i*tau/n)) for i in range(n)] for yy in [y+L/2,y-L/2]],bark)
 face(cut,*[(x+r*.86*cos(i*tau/n),y-L/2-.012,z+r*.86*sin(i*tau/n)) for i in range(n)][::-1])
def bush(x,y,z,w,n=4):
 for i in range(n):
  a=i*2.4;flowers(x+cos(a)*w*.18,y+sin(a)*w*.2,z+i*.16,w*(1-.12*i))
def frame(L,h,posts,braces=(),bottom=True):
 """timber frame on a wall plane at local y=0 (outside = -y), length L centred on x=0"""
 if bottom:
  for i in range(2):
   m=round(L/.62)
   for j in range(m):box((j+.5)*L/m-L/2,-.05,.17+.32*i,L/m-.016,.24,.3,pick(rock))
 for z in [.72,h-.08]:box(0,-.09,z,L+.22,.24,.2,wood)
 for x in posts:box(x,-.08,(h+.62)/2,.22,.24,h-.62,pick([wood,dark]))
 for x,k in braces:box(x,-.07,1.35,.62,.16,.22,wood,k*1.05)
def door(x,y,hood=True,lampx=-1.28):
 """door in the current axis frame at local x, wall plane y (outside -y): arched planks, stone surround, hood, steps"""
 trigger("main",x,y-.62)
 for k in [-1,1]:
  for i in range(7):box(x+k*.78,y-.1,.62+i*.27,.3,.26,.25,pick(rock))
 for i in range(11):
  a=i*pi/11+.01;b=(i+1)*pi/11-.01
  p=[(x+r*cos(t),2.38+r*sin(t)) for r,t in [(.6,a),(.95,a),(.95,b),(.6,b)]]
  solid(*[[(u,y+j,v) for u,v in p] for j in [.05,-.26]],pick(rock))
 arch(x,y-.04,2.38,.62,.12,dark)
 for i in range(7):
  u=(i-3)*.165;hh=1.86+sqrt(max(0,.6**2-u*u))
  box(x+u,y-.14,.5+hh/2,.155,.08,hh,pick([oak,'965027','ae6532']))
 for z in [1.0,2.2]:
  box(x-.05,y-.2,z,1.0,.05,.09,iron)
  for q in [-.35,0,.35]:gem(x+q,y-.24,z,.035,brass)
 cyl(x+.34,y-.27,1.55,.09,.03,brass,10)
 for i in range(10):gem(x+.34+.09*cos(tau*i/10),y-.27,1.55+.09*sin(tau*i/10),.02,brass)
 for i in range(3):
  hgt=.5-i*.15;yy=y-.3-i*.38;t=2.0-i*.1
  place("step",x,yy-.19,t,.4,hgt)
  for j in range(4):box(x+t*(j-1.5)/4,yy-.19,hgt/2,t/4-.014,.39,hgt,pick(rock[1:]))
 # hood on knee braces
 if hood:
  for k in [-1,1]:
   box(x+k*1.0,y-.62,2.98,.14,1.25,.16,wood)
   box(x+k*1.0,y-.42,2.6,.12,.5,.12,wood,0,-1.2)
 if lampx:lamp(x+lampx,y-.5,2.25)
def dormer(x,y,z,style='roof'):
 """dormer facing -y in the current axis frame, sitting on the slope at height z"""
 box(x,y,z+.62,1.6,1.9,1.4,wall)
 for k in [-1,1]:box(x+k*.78,y-.95,z+.62,.14,.14,1.4,wood)
 box(x,y-.97,z+1.3,1.72,.16,.16,wood)
 win(x,y-.97,z+.72 if style in ('roof','gallery') else z+.62,.72 if style in ('roof','gallery') else .6,False,style)
 solid(*[[(x-.8,q,z+1.32),(x+.8,q,z+1.32),(x,q,z+2.08)] for q in [y-.97,y+.9]],wall)
def stonewall(L,h,holes=(),z0=0,seed_cols=None):
 """coursed stone facing on the wall plane at local y=0 (outside −y), from x=−L/2..L/2 and z0..h; holes = (x0,x1,z0,z1)"""
 cols=seed_cols or rock
 z=z0;i=0
 while z<h-.05:
  hh=min(rr(.23,.39),h-z);x=-L/2-(rr(.10,.36) if i%2 else 0)
  while x<L/2:
   w=rr(.30,.83);a,b=max(x,-L/2),min(x+w,L/2)
   if b-a>.08 and not any(a<x1 and b>x0 and z<zz1 and z+hh>zz0 for x0,x1,zz0,zz1 in holes):
    box((a+b)/2,rr(-.072,-.038),z+hh/2+rr(-.009,.009),b-a-.027,rr(.15,.21),hh-.027,pick(cols))
   x+=w
  z+=hh;i+=1
HOTEL_RED='874b39 9c5940 a96647 82513f 986149 7d4938 9f6b4b 91583e'.split()
RIDGE=['c3592b','d06735','e17c41','813721']
def set_tiles(cols,ridge=None):
 red[:]=cols
 if ridge:RIDGE[:]=ridge
import os
ATLAS=os.environ.get('AGRENOR_ATLAS') or None   # env AGRENOR_ATLAS = folder name (e.g. 'agrenor-atlas-v1') to reference the shared atlas instead of embedding it
def emit(OUT,name,ox=0,oy=0):
 """move the part so (ox,oy) is its origin, bake AO and write OUT.glb · OUT.site.json · OUT.data · OUT.meta"""
 axis()
 V[:]=[(x-ox,y-oy,z) for x,y,z in V];lamps[:]=[(x-ox,y-oy,z) for x,y,z in lamps]
 for k in ['blocks','floors','doors']:
  for b in site[k]:b['x']=round(b['x']-ox,5);b['y']=round(b['y']-oy,5)
 import fx_markers;fx_markers.fx_shift(ox,oy)
 for x,y,z in lamps:site.setdefault('fx',[]).append(dict(type='glow',x=round(x,4),y=round(y,4),z=round(z*1.109,4),r=.5))
 v=np.array(V,'f');f=np.array(F,'I');c=np.array([list(bytes.fromhex(i))+[255] for i in C],'B')
 v[:,2]*=1.109
 lp=[(x,y,z*1.109) for x,y,z in lamps]
 print(len(v),len(f))
 site['name']=name
 ext=np.linalg.norm(v-[0,0,5],axis=1).max();k=min(1.0,16.5/ext)   # big landmarks: bake AO on a scaled copy (AO does not depend on scale)
 open(OUT+'.site.json','w').write(json.dumps(site,indent=2))
 import ctypes as ct,io


 ao=np.zeros(len(v),'f')
 va=np.ascontiguousarray(((v-[0,0,5])*k+[0,0,5]).astype('f'))
 ct.CDLL('./ao.so').bake(len(va),f.size,*[ct.c_void_p(i.ctypes.data) for i in (va,f,ao)])
 uv=np.array(UV,'f')
 t=np.floor(uv[:,0]*4)+np.floor(uv[:,1]*2)*4
 x,y,z=v.T
 c0=c[:,:3].astype(float)
 # Weathered masonry and clay surfaces with broad areas of patina.
 m=(np.sin(x*1.87+y*.73+np.sin(z*1.8))+np.cos(y*2.6-x*.7+z*.65)+np.sin(x*4.5+z*2.37)*.47)/2.47
 clay=t==1
 a=np.clip((m-.15)*1.28,0,.64)[:,None]
 c[clay,:3]=np.clip(c[clay,:3]*(1-a[clay]*.59)+np.array([112,100,49])*a[clay]*.51,0,255)
 c[t==3,:3]=np.clip(c[t==3,:3]*(.95+.13*m[t==3,None]),0,255)
 fine=(np.sin(x*7.71+y*5.18+z*3.4)+np.cos(y*3.77+z*8.45-x*2.8))*.5
 for typ,amp in [(1,.10),(2,.14),(4,.08)]:
  k_=t==typ
  c[k_,:3]=np.clip(c[k_,:3]*(.97+amp*m[k_,None]+.035*fine[k_,None]),0,255)
 # Ground splash and damp stone tones plus irregular lichen on sheltered masonry.
 k_=t==2
 moss=np.clip((.50-z*.32)*(.75+.65*m),0,.43)
 c[k_,:3]=np.clip(c[k_,:3]*(1-moss[k_,None]*.36)+np.array([85,94,46])*moss[k_,None]*.27,0,255)
 # Soften tile-to-tile colour changes; aged oak and limestone avoid an orange plastic appearance.
 for typ,target,mixw in [(1,[82,97,74],.37),(2,[165,151,127],.31),(4,[103,83,64],.32)]:
  q=t==typ
  c[q,:3]=np.clip(c[q,:3]*(1-mixw)+np.array(target)*mixw,0,255)
 if CLEAN:
  q=np.isin(np.array(C),list(CLEAN));c[q,:3]=np.clip(c0[q]*(.97+.05*m[q,None]+.03*fine[q,None]),0,255)
 c[:,:3]=np.clip(c[:,:3]*np.where(t==5,1, (.49+.61*ao)*np.choose(t.astype(int),[1,1.085,1.14,1.082,1.32,1,1.19,1]))[:,None],0,255)
 png=open('paint.png','rb').read()
 data=v.tobytes()+c.tobytes()+f.tobytes()+uv.tobytes()
 open(OUT+'.data','wb').write(gzip.compress(data))
 open(OUT+'.meta','w').write(json.dumps([len(v),len(f)*3,lp]))
 v=v[:,[0,2,1]].copy();v[:,2]*=-1
 c=np.round(255*(c/255)**2.2).astype('B')
 ratios=np.array([[1,1,1],[2.76449,2.65896,2.54448],[1.57232,2.04626,3.00707],[1.54538,1.87675,2.37831],[1.70165,2.36242,3.42710],[1,1,1],[1,1,1],[1,1,1]])
 c[:,:3]=np.rint(np.minimum(255,c[:,:3]*ratios[t.astype(int)]))
 d=v.tobytes()+c.tobytes()+f.tobytes()
 g=dict(asset=dict(version='2.0'),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(mesh=0,name='Agrenor | '+name)],meshes=[dict(primitives=[dict(attributes=dict(POSITION=0,COLOR_0=1),indices=2,material=0)])],materials=[dict(doubleSided=True,pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=1))],buffers=[dict(byteLength=len(d))],bufferViews=[dict(buffer=0,byteOffset=o,byteLength=l) for o,l in [(0,v.nbytes),(v.nbytes,c.nbytes),(16*len(v),f.nbytes)]],accessors=[dict(bufferView=0,componentType=5126,count=len(v),type='VEC3',min=v.min(0).tolist(),max=v.max(0).tolist()),dict(bufferView=1,componentType=5121,count=len(v),type='VEC4',normalized=True),dict(bufferView=2,componentType=5125,count=f.size,type='SCALAR')])
 if ATLAS:png=b''
 g['bufferViews']+=[dict(buffer=0,byteOffset=len(d),byteLength=uv.nbytes)]+([] if ATLAS else [dict(buffer=0,byteOffset=len(d)+uv.nbytes,byteLength=len(png))])
 g['accessors'].append(dict(bufferView=3,componentType=5126,count=len(v),type='VEC2'))
 g['meshes'][0]['primitives'][0]['attributes']['TEXCOORD_0']=3
 g['images']=[dict(uri=ATLAS+'/paint.png')] if ATLAS else [dict(bufferView=4,mimeType='image/png')]
 g['textures']=[dict(source=0)]
 g['materials'][0]['pbrMetallicRoughness']['baseColorTexture']=dict(index=0)
 g['materials'][0]['name']='TalChor | timber, clay, stone'
 d+=uv.tobytes()+png
 d+=bytes(-len(d)%4)
 for i,name in enumerate(['glow','relief']):
  if ATLAS:
   g['images'].append(dict(uri=ATLAS+'/'+name+'.png'));g['textures'].append(dict(source=1+i));continue
  pic=open(name+'.png','rb').read()
  g['bufferViews'].append(dict(buffer=0,byteOffset=len(d),byteLength=len(pic)))
  g['images'].append(dict(bufferView=5+i,mimeType='image/png'))
  g['textures'].append(dict(source=1+i))
  d+=pic
  d+=bytes(-len(d)%4)
 g['materials'][0].update(emissiveTexture=dict(index=1),emissiveFactor=[.78,.74,.58],normalTexture=dict(index=2,scale=.68))
 # glTF metallic-roughness atlas: roughness in G, metalness stays zero.
 pic=open('roughness.png','rb').read()
 g['bufferViews'].append(dict(buffer=0,byteOffset=len(d),byteLength=len(pic)))
 g['images'].append(dict(bufferView=len(g['bufferViews'])-1,mimeType='image/png'))
 g['textures'].append(dict(source=len(g['images'])-1))
 g['materials'][0]['pbrMetallicRoughness']['metallicRoughnessTexture']=dict(index=len(g['textures'])-1)
 d+=pic;d+=bytes(-len(d)%4)
 g['buffers'][0]['byteLength']=len(d)
 g['nodes'][0]['extras']={'agrenor':site}
 if lp:g['nodes'][0]['extras']['lamps']=[[round(x,4),round(z,4),round(-y,4)] for x,y,z in lp]   # lantern centres in glTF X,Y,Z (same as Hotel V5): warm point lights
 j=json.dumps(g).encode();j+=b' '*(-len(j)%4)
 open(OUT+'.glb','wb').write(struct.pack('<4sIIII',b'glTF',2,28+len(j)+len(d),len(j),0x4e4f534a)+j+struct.pack('<II',len(d),0x004e4942)+d)

