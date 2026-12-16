"""Hero house (บ้านของเรา) · 3D model from assets/village-town/buildings/house-hero.webp, built with the
create-agrenor-building skill: the Hotel V5 builder's parts (bevelled boxes, curved shingles, windows, lamps, leaves),
its painted atlas (paint/glow/relief from Hotel-v5.glb via the skill's prepare.py) and its AO bake.
Run in a work folder prepared by the skill (paint.png glow.png relief.png ao.so):
  python3 <repo>/tools/buildings/hero_house.py [part]  → Hero-house.glb (or hero-<part>.glb) · <name>.site.json · data · meta
Parts: house (body only) and the decoration props beside it, each a separate asset (see PARTS).
Parts copied from .claude/skills/create-agrenor-building/scripts/hotel.py are unchanged except: tile colours are green
(they still take the clay-tile path), ridge caps are dark green, seed 31."""
from math import *
import random as R,numpy as np,struct,json,gzip,base64
R.seed(31)
pick=R.choice
wood='71422c';dark='3c2120';oak='a26136';edge='ce9154';brass='eaa445';iron='30232a';wall='ffe5bc';light='ffbc39';cream='ffe1ac'
rock='b89982 c9ab8f d7b799 e4c7a6 b89c8b'.split()
# Hero house: green shingles take the hotel's clay-tile path (curved shingles, clay atlas tile, patina)
red='4f6b34 5b7a3a 46602f 627f3e 52703a 3f5a2c 597536 4a6532'.split()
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
def face(c,*p):
 typ=0
 if c in red:typ=1
 elif c in rock:typ=2
 elif c==wall:typ=3
 elif c in (wood,oak,dark,edge,'707640','565f30','808144','854d2b','915330','905934','ae6532','965027','884523'):typ=4
 elif c in (light,'ffdf68'):typ=5
 elif c in leaves:typ=6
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
  z+=rr(-.012,.012)
  def knot(a,b,k):
   return (x+a*w*.5,y+b*d*.5,z+(s*a*w+t*b*d)*.5+k)
  def strip(i):
   p=i/2-1
   if s:return [knot(q,p,h*.45+.026*(1-p*p)) for q in [-1,1]]
   return [knot(p,q,h*.45+.026*(1-p*p)) for q in [-1,1]]
  for j in range(4):
   l,r=strip(j),strip(j+1)
   if s:face(c,l[0],l[1],r[1],r[0])
   else:face(c,l[0],r[0],r[1],l[1])
   for k in range(2):
    v,u=l[k],r[k]
    face(c,v,u,(u[0],u[1],u[2]-.088),(v[0],v[1],v[2]-.088))
  for j in [0,4]:
   v,u=strip(j)
   face(c,v,u,(u[0],u[1],u[2]-.088),(v[0],v[1],v[2]-.088))
  return
 if (c in rock or c in [wood,oak,dark,edge,'4b562d']) and min(w,d,h)>.058:
  cut=min(.046 if c in rock else .03,min(w,d,h)*.183)
  def ring(dz,b):
   a=w/2-b;g=d/2-b;r=cut*(1-.69*b/cut)
   return [(x+i,y+j,z+dz+s*i+t*j)for i,j in [(-a+r,-g),(a-r,-g),(a,-g+r),(a,g-r),(a-r,g),(-a+r,g),(-a,g-r),(-a,-g+r)]]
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
def roof(w,d,z,s,tile=.34):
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
  n=ceil(w/2/tile);m=ceil(d/tile);a=w/2/n;b=d/m
  for i in range(n):
   u=(i+.5)*a
   for j in range(m+i%2):
    v=(j+.5-i%2*.5)*b-d/2;h=b
    if i%2 and j in (0,m):h=b/2;v-=copysign(b/4,v)
    box(k*(w/2-u),v,z+s*u+.148,a+.038,h-.009,.108,pick(red),-k*(s-.135))
  for j in [-1,1]:
   box(k*w/4,j*(d/2+.117),z+s*w/4-.122,w/2+.11,.101,.081,dark,-s*k)
   for idx in range(max(2,int(w*.87))):
    p=(idx+.5)/max(2,int(w*.87))
    gem(k*p*w*.5,j*(d/2+.145),z+(1.-p)*s*w*.5-.058,.037,iron)
   box(k*w/4,j*(d/2+.04),z+s*w/4,w/2+.14,.17,.3,oak,-k*s)
   box(k*w/4,j*(d/2+.136),z+s*w/4+.086,w/2+.14,.04,.05,edge,-k*s)
 for j in range(m):
  def ridge(y,r):return [(r*cos(i*pi/4),y,z+s*w/2+.131+r*sin(i*pi/4)) for i in range(8)]
  solid(ridge((j+1)*b-d/2,.184),ridge(j*b-d/2,.158),pick(['3e5a2c','4a6a33','557a3a']))
  solid(ridge(j*b-d/2+.029,.18),ridge(j*b-d/2,.183),'2f4522')
 for k in [-1,1]:
  gem(0,k*(d/2+.04),z+s*w/2+.145,.175,oak)
# ======================================================================================
# Hero house (บ้านของเรา · assets/village-town/buildings/house-hero.webp)
# Builder frame: Z up, ground x,y. Map camera sees the -y side (long facade, lower left)
# and the +x side (door gable, lower right). Heights below are before the ×1.109 factor.
# ======================================================================================
straw='d9b35a';canvas='f3dfb4';steel='c9ccd2';sackc='dcc79c';banner='3f5b33';gold='e2c06a';pot='b0653a';bark='5b3f24';cut='d7a868'
HX,HY,H,S=8.0,6.0,3.9,1.1      # main house: length along x, depth along y, wall height, roof slope (rise per run)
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
 cyl(x,y,r*.9,r,r*1.8,sackc,10,.55);cyl(x,y,r*1.95,r*.32,r*.3,sackc,8,1.6);cyl(x,y,r*1.82,r*.34,.04,'8a6a3c',8)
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
def door(x,y):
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
 for k in [-1,1]:
  box(x+k*1.0,y-.62,2.98,.14,1.25,.16,wood)
  box(x+k*1.0,y-.42,2.6,.12,.5,.12,wood,0,-1.2)
 lamp(x-1.28,y-.5,2.25)
def dormer(x,y,z):
 """dormer facing -y in the current axis frame, sitting on the slope at height z"""
 box(x,y,z+.62,1.6,1.9,1.4,wall)
 for k in [-1,1]:box(x+k*.78,y-.95,z+.62,.14,.14,1.4,wood)
 box(x,y-.97,z+1.3,1.72,.16,.16,wood)
 win(x,y-.97,z+.72,.72,False,'roof')
 solid(*[[(x-.8,q,z+1.32),(x+.8,q,z+1.32),(x,q,z+2.08)] for q in [y-.97,y+.9]],wall)
# ---------------- parts: the house body and each decoration prop is its own asset ----------------
# Every part keeps the coordinates it had beside the house; emit() moves it so its own centre sits at the origin.
def house():
 axis();box(0,0,H/2,HX,HY,H,wall);place("wall",0,0,HX+.3,HY+.3)
 axis(0,0,1)   # local x = world y, local y = world -x → ridge along world x
 # attic gables as two thin prisms so each outer cap faces outward (east = local y −HX/2, west = +HX/2)
 solid(*[[(-HY/2,j,H),(HY/2,j,H),(0,j,H+S*HY/2)] for j in [-HX/2+.12,-HX/2]],wall)
 solid(*[[(HY/2,j,H),(-HY/2,j,H),(0,j,H+S*HY/2)] for j in [HX/2-.12,HX/2]],wall)
 roof(HY+.7,HX+.8,H-S*.35,S,.36)
 # front long side (world -y), seen lower left
 axis(0,-HY/2,0)
 frame(HX,H,[-HX/2,-2.35,-1.45,1.5,2.7,HX/2],[(-3.4,1),(3.35,-1),(-1.9,-1),(2.1,1)])
 win(-.25,0,2.15,.95,True,'gallery');win(-3.05,0,2.25,.62,False,'roof')
 box(1.0,-.14,2.1,.62,.05,1.15,banner);box(1.0,-.15,2.72,.82,.06,.06,iron)
 for k in [-1,1]:box(1.0+k*.16,-.19,2.1,.07,.02,.62,gold,k*-1.1)
 gem(1.0,-.2,2.12,.07,gold)
 for x,z0,n in [(2.15,.5,12),(-1.65,.9,9),(3.95,.6,11),(-4.0,.4,13)]:
  for j in range(n):flowers(x+.16*sin(j*1.3),-.22,z0+j*.26,.48)
 # door gable (world +x), seen lower right
 axis(HX/2,0,1)
 frame(HY,H,[-HY/2,-1.75,.55,HY/2],[(-2.4,1)])
 door(-.65,0)
 axis(HX/2+.62,-.65,1);roof(2.0,1.3,3.02,.6,.3);axis(HX/2,0,1)
 win(1.85,0,2.1,.72,True,'gallery')
 box(0,-.1,H+.05,HY+.2,.22,.22,wood);box(0,-.1,H+S*HY/2*.55,HY*.5,.2,.2,wood)
 box(0,-.1,H+S*HY/4+.1,.2,.2,S*HY/2-.3,wood)
 for k in [-1,1]:box(k*HY/4,-.12,H+S*HY/4,HY/2,.2,.2,wood,-k*S)
 win(-.9,0,H+.95,.6,True,'gallery')
 for x,z0,n in [(2.95,.4,12),(-2.95,.5,10)]:
  for j in range(n):flowers(x+.12*sin(j*1.4),-.25,z0+j*.27,.5)
 # back side and west gable: plain frame
 axis(0,HY/2,2);frame(HX,H,[-HX/2,-1.3,1.3,HX/2])
 axis(-HX/2,0,3);frame(HY,H,[-HY/2,0,HY/2]);box(0,-.1,H+.05,HY+.2,.22,.22,wood)
 # dormer on the front slope
 DZ=H+.5
 axis(-.6,-1.55,0);dormer(0,0,DZ);axis(-.6,-1.6,0);roof(2.4,2.1,DZ+1.32-.95*.4,.95,.3)
 # stone chimney behind the ridge, west end
 axis();cx,cy,top=-2.55,.95,H+S*HY/2+1.25
 for i in range(int((top-H+.2)/.32)):
  for j in [-1,1]:
   k=.24*j if not i%2 else 0
   box(cx+k,cy+(.24*j if i%2 else 0),top-.16-i*.32,.466 if not i%2 else .977,.976 if not i%2 else .469,.305,pick(rock))
 for hh,r in [(.08,1.18),(.24,1.04)]:box(cx,cy,top+hh,r,r,.16,rock[3])
 cyl(cx,cy,top+.55,.2,.5,dark);cyl(cx,cy,top+.83,.25,.09,oak);cyl(cx,cy,top+.88,.19,.02,iron)
SX0,SX1,SY0,SY1,SH=-7.4,-4.0,-2.4,1.9,2.35
def woodshed():
 axis();place("wall",(SX0+SX1)/2,(SY0+SY1)/2+.2,SX1-SX0+.2,SY1-SY0-.2)
 for x,y in [(SX0,SY0),(SX0,SY1),(SX1,SY0),(SX1,SY1),(-5.7,SY0)]:box(x,y,SH/2,.22,.22,SH,wood);box(x,y,.12,.34,.34,.24,rock[2])
 for i in range(9):box(SX0+.19+i*(SX1-SX0-.38)/8,SY1,SH/2,(SX1-SX0)/9-.02,.1,SH,pick([oak,'965027','ae6532']))
 for x in [SX0,SX1]:
  for j in range(10):box(x,SY0+.21+j*(SY1-SY0-.42)/9,SH/2,.1,(SY1-SY0)/10-.02,SH,pick([oak,'965027','ae6532']))
 box((SX0+SX1)/2,SY0,SH,SX1-SX0+.3,.2,.2,wood)
 for k in [-1,1]:box((SX0+SX1)/2+k*.8,SY0-.04,SH-.3,.55,.14,.18,wood,-k*1.0)
 axis((SX0+SX1)/2,(SY0+SY1)/2,0);roof(SX1-SX0+.9,SY1-SY0+.9,SH+.05,.95,.34)
 for q0 in [SY0,SY1]:
  axis((SX0+SX1)/2,q0,0);solid(*[[(-(SX1-SX0)/2,q,SH+.15),((SX1-SX0)/2,q,SH+.15),(0,q,SH+.15+.95*(SX1-SX0)/2)] for q in ([.05,.2] if q0==SY0 else [-.2,-.05])],wall)
 axis((SX0+SX1)/2,SY0,0);box(0,-.06,SH+.18,SX1-SX0+.2,.18,.18,wood);box(0,-.06,SH+.95*(SX1-SX0)/4+.1,.18,.18,.95*(SX1-SX0)/2-.2,wood)
 axis()
 for r in range(5):
  for i in range(7-(r%2)):log(-7.05+i*.42+(r%2)*.21,0,.21+r*.37,.2,2.4)
def awning():
 axis();AX0,AX1,AY0,AY1=-9.1,-6.6,-5.2,-2.4
 for x,y in [(AX0,AY0),(AX1,AY0),(AX0,AY1-.1),(AX1,AY1-.1)]:
  ph=2.4 if y==AY0 else 2.95;box(x,y,ph/2,.17,.17,ph,wood);box(x,y,.1,.28,.28,.2,rock[2]);place("post",x,y,.3,.3)
 for y,z in [(AY0,2.36),(AY1-.1,2.9)]:box((AX0+AX1)/2,y,z,AX1-AX0+.2,.15,.15,wood)
 m=7
 for i in range(m):
  u=AX0-.15+(i+.5)*(AX1-AX0+.3)/m
  for j in range(6):
   v=AY1-(j+.5)*(AY1-AY0+.3)/6
   box(u,v,2.95-.2*(AY1-v)+.03*sin(i*1.7),(AX1-AX0+.3)/m-.006,(AY1-AY0+.3)/6+.01,.05,canvas,0,.2)
  for j in range(3):box(u+(j-1)*(AX1-AX0)/m/3,AY0-.17,2.3-.04*(j%2),(AX1-AX0)/m/3-.01,.04,.18,canvas)
LX0,LX1,LY0,LY1=4.15,6.5,.5,3.3
def leanto():
 axis()
 for y in [LY0,LY1]:
  box(LX1,y,1.05,.2,.2,2.1,wood);box(LX1,y,.1,.3,.3,.2,rock[2])
  box(LX0+.1,y,1.45,.2,.2,2.9,wood);box(LX0+.1,y,.1,.3,.3,.2,rock[2])
  place("post",LX1,y,.3,.3);place("post",LX0+.1,y,.3,.3)
 box(LX1,(LY0+LY1)/2,2.1,.22,LY1-LY0+.4,.2,wood);box(LX0+.1,(LY0+LY1)/2,2.9,.22,LY1-LY0+.4,.2,wood)
 for i in range(8):box((LX0+LX1)/2+.12,LY0-.25+i*(LY1-LY0+.5)/8+(LY1-LY0+.5)/16,2.62,LX1-LX0+.7,(LY1-LY0+.5)/8-.02,.09,pick([oak,'965027','ae6532','905934']),-.34)
 for y in [LY0-.2,(LY0+LY1)/2,LY1+.2]:box((LX0+LX1)/2+.12,y,2.5,LX1-LX0+.7,.12,.14,wood,-.34)
def crate_one():axis();crate(0,0,0,.75);place("crate",0,0,.8,.8)
def crate_stack():axis();crate(0,0,0,.85);crate(.05,-.05,.68,.72,0);place("crate",0,0,.95,.95)
def barrel_one():axis();barrel(0,0,1.05)
def sack_one():axis();sack(0,0,.32);place("sack",0,0,.34)
def weapon_rack():
 axis()
 box(0,0,1.25,2.5,.12,.12,wood);box(0,.05,.1,2.5,.45,.14,wood)
 for x in [-1.2,1.2]:box(x,0,.72,.14,.14,1.45,wood)
 for i in range(7):
  x=-1.0+i*.33;kind=i%3
  if kind==0:
   box(x,-.1,.95,.06,.03,1.25,steel);box(x,-.1,1.62,.3,.06,.06,brass);box(x,-.1,1.8,.06,.06,.3,dark);gem(x,-.1,1.97,.04,brass)
  elif kind==1:
   box(x,-.1,.95,.06,.06,1.7,oak);box(x+.14,-.1,1.66,.26,.03,.3,steel);box(x+.28,-.1,1.66,.04,.035,.34,'e8eaee')
  else:
   box(x,-.1,1.05,.05,.05,1.9,wood);gem(x,-.1,2.05,.07,steel);box(x,-.1,1.95,.09,.04,.06,iron)
 place("rack",0,.05,2.6,.6)
def shield():
 axis()
 for y,r,c in [(0,.52,iron),(-.04,.46,oak)]:
  for i in range(20):
   a=i*tau/20;b=a+tau/20;p=[(0,.55),(r*cos(a),.55+r*sin(a)),(r*cos(b),.55+r*sin(b))]
   solid(*[[(u,yy+(v-.55)*.28,v) for u,v in p] for yy in [y+.05,y-.03]],c)
 for i in range(6):box(-.38+i*.15,-.12,.55,.02,.02,.8*sqrt(max(0,1-((-.38+i*.15)/.46)**2)),dark)
 gem(0,-.2,.55,.1,steel);box(0,.25,.25,.5,.12,.5,wood,0,-.9)
def workbench():
 axis()
 box(0,0,.82,1.6,.7,.12,oak);box(0,0,.28,1.5,.6,.08,oak)
 for x,y in [(-.7,-.28),(.7,-.28),(-.7,.28),(.7,.28)]:box(x,y,.41,.12,.12,.82,wood)
 crate(.3,0,.88,.42);box(-.4,-.12,.92,.5,.08,.05,steel);box(-.55,-.12,.92,.2,.1,.06,wood)
 place("bench",0,0,1.7,.8)
def flower_pot():
 axis();cyl(0,0,.2,.24,.4,pot,12,1.2);cyl(0,0,.41,.3,.06,oak,12);place("pot",0,0,.3)
 for j in range(4):flowers(0,0,.5+j*.15,.55-j*.1)
def training_dummy():
 axis()
 box(0,0,.06,1.1,.16,.12,wood);box(0,0,.06,.16,1.1,.12,wood)
 cyl(0,0,.7,.08,1.3,wood,8);cyl(0,0,1.45,.3,.95,straw,12,.88);cyl(0,0,2.15,.2,.45,straw,10,.7)
 box(0,0,1.62,1.45,.18,.18,straw)
 for z in [1.15,1.62,1.82]:cyl(0,0,z,.31,.05,'8a6a3c',12)
 for k in [-1,1]:cyl(k*.72,0,1.62,.11,.2,straw,8)
 place("dummy",0,0,.45)
def chopping_stumps():
 axis()
 for x,y,h,r in [(0,0,.75,.38),(-1.1,.4,.45,.3),(1.0,-.7,.5,.32),(.2,-1.1,.35,.3)]:
  cyl(x,y,h/2,r,h,bark,14,.92);cyl(x,y,h,r*.9,.02,cut,14);place("stump",x,y,r+.02)
 box(.05,0,.98,.06,.06,.75,oak,0);box(.05,.0,.8,.3,.05,.2,steel)
def bush_one():axis();bush(0,0,.3,.8,5)
PARTS={'house':(house,(0,0)),'woodshed':(woodshed,((SX0+SX1)/2,(SY0+SY1)/2)),'awning':(awning,(-7.85,-3.8)),'lean-to':(leanto,((LX0+LX1)/2,(LY0+LY1)/2)),
 'crate':(crate_one,(0,0)),'crate-stack':(crate_stack,(0,0)),'barrel':(barrel_one,(0,0)),'sack':(sack_one,(0,0)),'weapon-rack':(weapon_rack,(0,0)),
 'shield':(shield,(0,0)),'workbench':(workbench,(0,0)),'flower-pot':(flower_pot,(0,0)),'training-dummy':(training_dummy,(0,0)),
 'chopping-stumps':(chopping_stumps,(0,0)),'bush':(bush_one,(0,0))}
import sys
PART=sys.argv[1] if len(sys.argv)>1 else 'house'
assert PART in PARTS,'parts: '+' '.join(PARTS)
fn,(ox,oy)=PARTS[PART];fn();axis()
V[:]=[(x-ox,y-oy,z) for x,y,z in V];lamps[:]=[(x-ox,y-oy,z) for x,y,z in lamps]
for k in ['blocks','floors','doors']:
 for b in site[k]:b['x']=round(b['x']-ox,5);b['y']=round(b['y']-oy,5)
OUT='Hero-house' if PART=='house' else 'hero-'+PART
v=np.array(V,'f');f=np.array(F,'I');c=np.array([list(bytes.fromhex(i))+[255] for i in C],'B')
v[:,2]*=1.109
lamps=[(x,y,z*1.109) for x,y,z in lamps]
print(len(v),len(f))
site['name']='Hero house (บ้านของเรา)' if PART=='house' else 'Hero house prop · '+PART
assert np.linalg.norm(v-[0,0,5],axis=1).max()<16.9, 'Increase AO bake coverage for this asset'
open(OUT+'.site.json','w').write(json.dumps(site,indent=2))
import ctypes as ct,io


ao=np.zeros(len(v),'f')
ct.CDLL('./ao.so').bake(len(v),f.size,*[ct.c_void_p(i.ctypes.data) for i in (v,f,ao)])
uv=np.array(UV,'f')
t=np.floor(uv[:,0]*4)+np.floor(uv[:,1]*2)*4
x,y,z=v.T
# Weathered masonry and clay surfaces with broad areas of patina.
m=(np.sin(x*1.87+y*.73+np.sin(z*1.8))+np.cos(y*2.6-x*.7+z*.65)+np.sin(x*4.5+z*2.37)*.47)/2.47
clay=t==1
a=np.clip((m-.15)*1.28,0,.64)[:,None]
c[clay,:3]=np.clip(c[clay,:3]*(1-a[clay]*.59)+np.array([112,100,49])*a[clay]*.51,0,255)
c[t==3,:3]=np.clip(c[t==3,:3]*(.97+.072*m[t==3,None]),0,255)
c[:,:3]=np.clip(c[:,:3]*np.where(t==5,1, (.49+.61*ao)*np.choose(t.astype(int),[1,1.085,1.14,1.082,1.32,1,1.19,1]))[:,None],0,255)
png=open('paint.png','rb').read()
data=v.tobytes()+c.tobytes()+f.tobytes()+uv.tobytes()
open(OUT+'.data','wb').write(gzip.compress(data))
open(OUT+'.meta','w').write(json.dumps([len(v),len(f)*3,lamps]))
v=v[:,[0,2,1]].copy();v[:,2]*=-1
c=np.round(255*(c/255)**2.2).astype('B')
d=v.tobytes()+c.tobytes()+f.tobytes()
g=dict(asset=dict(version='2.0'),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(mesh=0,name='Agrenor | Hero House' if PART=='house' else 'Agrenor | '+PART)],meshes=[dict(primitives=[dict(attributes=dict(POSITION=0,COLOR_0=1),indices=2,material=0)])],materials=[dict(doubleSided=True,pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=1))],buffers=[dict(byteLength=len(d))],bufferViews=[dict(buffer=0,byteOffset=o,byteLength=l) for o,l in [(0,v.nbytes),(v.nbytes,c.nbytes),(16*len(v),f.nbytes)]],accessors=[dict(bufferView=0,componentType=5126,count=len(v),type='VEC3',min=v.min(0).tolist(),max=v.max(0).tolist()),dict(bufferView=1,componentType=5121,count=len(v),type='VEC4',normalized=True),dict(bufferView=2,componentType=5125,count=f.size,type='SCALAR')])
g['bufferViews']+=[dict(buffer=0,byteOffset=len(d),byteLength=uv.nbytes),dict(buffer=0,byteOffset=len(d)+uv.nbytes,byteLength=len(png))]
g['accessors'].append(dict(bufferView=3,componentType=5126,count=len(v),type='VEC2'))
g['meshes'][0]['primitives'][0]['attributes']['TEXCOORD_0']=3
g['images']=[dict(bufferView=4,mimeType='image/png')]
g['textures']=[dict(source=0)]
g['materials'][0]['pbrMetallicRoughness']['baseColorTexture']=dict(index=0)
g['materials'][0]['name']='TalChor | timber, clay, stone'
d+=uv.tobytes()+png
d+=bytes(-len(d)%4)
for i,name in enumerate(['glow','relief']):
 pic=open(name+'.png','rb').read()
 g['bufferViews'].append(dict(buffer=0,byteOffset=len(d),byteLength=len(pic)))
 g['images'].append(dict(bufferView=5+i,mimeType='image/png'))
 g['textures'].append(dict(source=1+i))
 d+=pic
 d+=bytes(-len(d)%4)
g['materials'][0].update(emissiveTexture=dict(index=1),emissiveFactor=[.78,.74,.58],normalTexture=dict(index=2,scale=.54))
g['buffers'][0]['byteLength']=len(d)
g['nodes'][0]['extras']={'agrenor':site}
j=json.dumps(g).encode();j+=b' '*(-len(j)%4)
open(OUT+'.glb','wb').write(struct.pack('<4sIIII',b'glTF',2,28+len(j)+len(d),len(j),0x4e4f534a)+j+struct.pack('<II',len(d),0x004e4942)+d)
