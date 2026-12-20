from math import *
import random as R,numpy as np,struct,json,gzip,base64,sys
# python3 hotel.py [recipe]  ·  recipes at the end of this file; default fernvale = Hotel V5
RECIPE=sys.argv[1] if len(sys.argv)>1 else 'fernvale'
# python3 hotel.py <recipe> snow  ·  writes only the snow overlay (inn-<recipe>.snow.glb), a separate layer for winter/snow towns
SNOWPASS=len(sys.argv)>2 and sys.argv[2]=='snow';EMIT=not SNOWPASS;SNOWC='eef3fb'
R.seed(24)
pick=R.choice
wood='71422c';dark='3c2120';oak='a26136';edge='ce9154';brass='eaa445';iron='30232a';wall='ffe5bc';light='ffbc39';cream='ffe1ac'
rock='b89982 c9ab8f d7b799 e4c7a6 b89c8b'.split()
red='913e31 ad5038 b35035 9d4834 b85c3d 9d4431 b24c36 96402e'.split()
# log-lodge style (Thornwatch): LOG walls, ROOF='plank' shakes
LOG=False;ROOF='tile'
SLATE='5a6270 4e5663 646c79 555d6a'.split();THATCH='c9a55a b8944c d4b066 a88644'.split()  # ROOF='slate' / 'thatch' (20 Dec 2026)
def roofc():return PLANKS if ROOF=='plank' else SLATE if ROOF=='slate' else THATCH if ROOF=='thatch' else red
LOGC='6b4a2e 7a5434 5e4128 70502f'.split();PLANKS='8a5a34 7a4a2a 9b6a3f 85603a'.split();ENDG='c39a68'
leaves='354619 65721a 819324 496121 2e521a 698c29'.split()
V=[];C=[];F=[];lamps=[]
def axis(x=0,y=0,a=0):
 global X,Y,A,B
 X,Y,A,B=x,y,round(cos(a*pi/2)),round(sin(a*pi/2))
axis()
OX=OY=0  # group offset set by at()
def pt(x,y,z):return OX+X+A*x-B*y,OY+Y+B*x+A*y,z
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
 if not EMIT:return
 typ=0
 if c in red:typ=1
 elif c in rock or c in SLATE:typ=2
 elif c==wall:typ=3
 elif c in (wood,oak,dark,edge,'707640','565f30','808144','854d2b','915330','905934','ae6532','965027','884523')+tuple(LOGC)+tuple(PLANKS)+tuple(THATCH)+(ENDG,):typ=4
 elif c in (light,'ffdf68'):typ=5
 elif c in leaves:typ=6
 if len(p)==4:
  coords=[(0,0),(1,0),(1,1),(0,1)]
  if typ==4 and dist(p[0],p[1])<dist(p[1],p[2]):coords=[(j,i)for i,j in coords]
 else:
  m=min(v[0] for v in p);n=min(v[2] for v in p);w=max(v[0] for v in p)-m;h=max(v[2] for v in p)-n
  coords=[((x-m)/(w+.0001),(z-n)/(h+.0001)) for x,y,z in p]
 du,dv=.96,.96
 if c in SNOWS:
  UV.extend([(.03,.03)]*len(p));n=len(V);V.extend(pt(*v) for v in p);C.extend([c]*len(p))
  for i in range(2,len(p)):F.append((n,n+i-1,n+i))
  return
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
def door(x,y,base=0):
 trigger("main",x,y-.62)
 for k in [-1,1]:
  for j in [.47,2.22,2.46]:
   box(x+k*1.16,y-.37,j,.56,.37,.099,rock[3])
  for i in range(6):box(x+k*.98,y-.11,.55+i*.34,.32,.34,.326,pick(rock))
  lamp(x+k*1.62,y-.69,2.22)
  for i in range(7):box(x+k*1.23,y-.16,.56+i*.307,.18,.46,.29,pick(rock))
  box(x+k*1.11,y-.22,2.41,.56,.53,.163,rock[3])
  box(x+k*1.11,y-.22,.56,.56,.53,.26,rock[2])
 for i in range(13):
  a=i*pi/13+.008;b=(i+1)*pi/13-.008
  p=[(x+r*cos(t),2.41+r*sin(t)) for r,t in [(.79,a),(1.33,a),(1.33,b),(.79,b)]]
  solid(*[[(u,y+j,v) for u,v in p] for j in [.05,-.445 if i%2 else -.42]],pick(rock))
 arch(x,y-.06,2.41,.81,.13,dark)
 for i in range(18):
  a=i*pi/18;b=(i+1)*pi/18
  p=[(x+r*cos(t),2.41+r*sin(t))for r,t in [(.739,a),(.856,a),(.856,b),(.739,b)]]
  solid(*[[(u,y+j,v) for u,v in p]for j in [-.12,-.38]],wood)
 for k in [-1,1]:
  box(x+k*.8,y-.29,1.415,.117,.17,2.035,wood)
  for z in [.83,2.18]:
   box(x+k*.475,y-.251,z,.51,.08,.067,iron)
   for q in [.3,.51,.68]:gem(x+k*q,y-.307,z,.041,brass)
  box(x+k*.142,y-.239,1.55,.115,.08,.31,iron)
  for i in range(10):gem(x+k*.142+.078*cos(tau*i/10),y-.351,1.492+.104*sin(tau*i/10),.032,brass)
 for j in range(17):
  a=pi*j/16
  gem(x+.791*cos(a),y-.399,2.41+.791*sin(a),.034,brass)
 for i in range(10):
  u=(i-4.5)*.145;h=1.96+sqrt(.733**2-u*u)
  box(x+u,y-.155,.42+h/2,.135,.08,h,pick([oak,'965027','ae6532']))
 for k in [-1,1]:
  for z in [.83,2.26]:box(x+k*.48,y-.21,z,.5,.05,.09,iron);gem(x+k*.31,y-.25,z,.048,brass)
  gem(x+k*.14,y-.26,1.53,.085,brass)
 for i in range(4):
  for j in range(5):
   t=3.4+i*.135
   if j==0:place("step",x,y-.43-i*.423,t,.428,.43-i*.11)
   box(x+t*(j-2)/5,y-.43-i*.423,.215-i*.055,t/5-.013,.416,.43-i*.11,pick(rock[1:]))
 for k in [-1,1]:
  u=x+1.81*k
  place("rail",u,-1.04,.46,1.72)
  box(u,-1.04,.23,.39,1.65,.46,rock[2])
  box(u,-1.64,.48,.41,.41,.75,wood);box(u,-1.64,.183,.49,.49,.24,rock[1])
  box(u,-1.64,.89,.53,.53,.12,rock[3])
  lamp(u,-1.68,1.22)
  for i in range(6):gem(x+.37*k,-.255,.81+i*.29,.028,brass)
def service(x):
 trigger("service",x,-.6)
 place("step",x,-.49,1.86,.85,.218)
 y=0
 box(x,-.15,1.34,1.6,.22,2.54,dark)
 for i in range(7):
  box(x+(i-3)*.187,-.284,1.34,.178,.085,2.21,pick(['905934','915330','854d2b']))
 for k in [-1,1]:
  box(x+k*.74,-.245,1.34,.15,.28,2.42,wood)
  box(x-.38,-.335,1.35+k*.77,.53,.06,.075,iron)
  gem(x-.18,-.375,1.35+k*.77,.035,'8d755a')
 box(x,-.245,2.55,1.7,.28,.18,wood)
 box(x+.47,-.345,1.29,.119,.054,.25,iron)
 gem(x+.47,-.42,1.3,.075,'ba8749')
 box(x,-.49,.109,1.86,.85,.218,rock[2])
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
SNOWS=('eaf1fc','dde7f6','cbd8ee','b6c6e2')  # lit top, thin, shade, underside
def nz(x,y,k):
 # smooth 0..1 value noise from a few sines (seeded per call site, keeps the main RNG untouched)
 g=R.Random(k);t=0
 for f in (.9,1.7,3.1):
  a,b,c=g.uniform(0,6.3),g.uniform(-1,1),g.uniform(0,6.3)
  t+=sin(f*x+a+b*y)*cos(f*y*.8+c)/f
 return min(1,max(0,.5+.5*t/1.9))
def sstep(a,b,x):
 x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)
def sheet(P,N,U,Vl,key,nu,nv,lip=True):
 # snow blanket over a roof plane. P(u,v) -> surface point (u metres up from the eave, v metres along it),
 # N outward normal, Vl(u) -> (v0,v1). Rounded ragged edge, lumps, overhang lip at the eave.
 u0=-.16 if lip else 0
 us=[u0+(U-u0)*i/nu for i in range(nu+1)]
 G=[];T=[]
 for u in us:
  v0,v1=Vl(max(u,0));row=[];tr=[]
  for j in range(nv+1):
   v=v0+(v1-v0)*j/nv
   ed=-.1+.55*nz(v*.9,0,key)**1.6
   cov=sstep(ed,ed+.32,u)
   cov*=1-sstep(.7,.85,nz(u*1.6,v*1.3,key+7))*(1-sstep(.15,.45,u))
   cov*=sstep(0,.22,min(v-v0,v1-v)+.05)
   th=cov*(.1+.09*nz(u*3.2,v*2.6,key+3))
   x,y,z=P(u,v)
   if u<0:z-=2.4*u*u
   row.append((x,y,z));tr.append(th)
  G.append(row);T.append(tr)
 for i in range(nu):
  for j in range(nv):
   t4=(T[i][j],T[i+1][j],T[i+1][j+1],T[i][j+1])
   if max(t4)<.004:continue
   q=[(i,j),(i+1,j),(i+1,j+1),(i,j+1)]
   top=[tuple(G[a][b][m]+N[m]*(T[a][b]-.035) for m in range(3)) for a,b in q]
   tm=sum(t4)/4
   c=SNOWS[0] if tm>.09 else SNOWS[1] if tm>.04 else SNOWS[2]
   face(c,*top)
   if us[i]<.06:
    bot=[tuple(G[a][b][m]-N[m]*.03 for m in range(3)) for a,b in q]
    face(SNOWS[3],*bot[::-1])
def roll(p0,p1,r,key,n=7):
 # lumpy half tube of snow along a ridge or hip line
 dx,dy,dz=(p1[i]-p0[i] for i in range(3));L=sqrt(dx*dx+dy*dy+dz*dz)
 if L<.2:return
 ax=(dx/L,dy/L,dz/L);sx=(-ax[1],ax[0],0);sl=sqrt(sx[0]**2+sx[1]**2) or 1;sx=(sx[0]/sl,sx[1]/sl,0)
 up=(ax[1]*sx[2]-ax[2]*sx[1],ax[2]*sx[0]-ax[0]*sx[2],ax[0]*sx[1]-ax[1]*sx[0])
 if up[2]<0:up=tuple(-c for c in up)
 m=max(2,int(L/.18));ring=[]
 for i in range(m+1):
  t=i/m;rr_=r*(.75+.5*nz(t*L*2.3,0,key))*sstep(0,.35,min(t*L,(1-t)*L)+.12)
  c=[p0[k]+(p1[k]-p0[k])*t for k in range(3)]
  ring.append([tuple(c[k]+rr_*cos(pi*a/n)*sx[k]+rr_*.8*sin(pi*a/n)*up[k] for k in range(3)) for a in range(n+1)])
 for i in range(m):
  for a in range(n):face(SNOWS[0] if 1<a<n-1 else SNOWS[1],ring[i][a],ring[i+1][a],ring[i+1][a+1],ring[i][a+1])
def snowcap(w,d,z,s,hip,e):
 # snow pass only: soft blanket with lumps, ragged rounded edge, bare patches, eave lip, ridge and hip rolls
 global EMIT
 if not SNOWPASS:return
 EMIT=True
 key=int(abs(w*97+d*31+z*13))
 U=w/2;h=sqrt(1+s*s);off=.22
 for k in [-1,1]:
  N=(k*s/h,0,1/h)
  P=lambda u,v,k=k:(k*(w/2-u),v,z+s*u+off)
  Vl=(lambda u:(-d/2,min(d/2,e+w/2-u))) if hip else (lambda u:(-d/2,d/2))
  sheet(P,N,U,Vl,key+k,max(4,int(U/.14)),max(6,int(d/.14)))
 if hip:
  N=(0,s/h,1/h)
  sheet(lambda u,x:(x,d/2-u,z+s*u+off),N,U,lambda u:(-(w/2-u),w/2-u),key+5,max(4,int(U/.14)),max(6,int(w/.14)))
  for k in [-1,1]:roll((0,e,z+s*w/2+.3),(k*w/2,d/2,z+.3),.13,key+9+k)
 roll((0,-d/2,z+s*w/2+.32),(0,e if hip else d/2,z+s*w/2+.32),.22,key+2)
 EMIT=False
def roof(w,d,z,s,tile=.34,hip=False):
 # hip=True slopes the +d/2 end down to the eaves like the 2D art (no tall back gable)
 e=d/2-w/2 if hip else d/2
 snowcap(w,d,z,s,hip,e)
 for k in [-1,1]:
  if not hip:box(k*w/4,0,z+s*w/4,w/2,d,.21,wood,-k*s)
  else:solid(*[[(k*w/2,-d/2,z+t),(k*w/2,d/2,z+t),(0,e,z+s*w/2+t),(0,-d/2,z+s*w/2+t)][::k] for t in (-.105,.105)],wood)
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
  if ROOF=='thatch':
   for i in range(n):
    u=(i+.5)*a;L=d-(u if hip else 0)+.24;q=max(1,round(L/.42))
    for j in range(q):box(k*(w/2-u),-(u/2 if hip else 0)-L/2+(j+.5)*L/q,z+s*u+.22+rr(-.03,.03),a+.12,L/q+.05,.3,pick(roofc()),-k*(s-.1))
  for i in ([] if ROOF=='thatch' else range(n)):
   u=(i+.5)*a
   for j in range(m+i%2):
    v=(j+.5-i%2*.5)*b-d/2;h=b
    if i%2 and j in (0,m):h=b/2;v-=copysign(b/4,v)
    if hip and v>d/2-u:continue
    box(k*(w/2-u),v,z+s*u+.148,a+.038,h-.009,.108,pick(roofc()),-k*(s-.135))
  for j in ([-1] if hip else [-1,1]):
   box(k*w/4,j*(d/2+.117),z+s*w/4-.122,w/2+.11,.101,.081,dark,-s*k)
   for idx in range(max(2,int(w*.87))):
    p=(idx+.5)/max(2,int(w*.87))
    gem(k*p*w*.5,j*(d/2+.145),z+(1.-p)*s*w*.5-.058,.037,iron)
   box(k*w/4,j*(d/2+.04),z+s*w/4,w/2+.14,.17,.3,oak,-k*s)
   box(k*w/4,j*(d/2+.136),z+s*w/4+.086,w/2+.14,.04,.05,edge,-k*s)
 def ridge(y,r,x=0,dz=0):return [(x+r*cos(i*pi/4),y,z+s*w/2+.131+dz+r*sin(i*pi/4)) for i in range(8)]
 for j in range(m):
  if (j+1)*b-d/2>e+b*.5:break
  solid(ridge((j+1)*b-d/2,.184),ridge(j*b-d/2,.158),pick(['c3592b','d06735','e17c41']))
  solid(ridge(j*b-d/2+.029,.18),ridge(j*b-d/2,.183),'813721')
 for k in ([-1] if hip else [-1,1]):
  gem(0,k*(d/2+.04),z+s*w/2+.145,.175,oak)
 if hip:
  # hip end: tiles climbing from the end eave, hip ridges, eave beam
  box(0,d/2,z-.08,w+.1,.18,.24,dark);box(0,d/2+.04,z-.21,w+.15,.215,.065,oak)
  for xx in np.linspace(-w*.4,w*.4,round(w/.66)):box(xx,d/2-.18,z-.225,.122,.46,.13,wood,0,-.37)
  n=ceil(w/2/tile);a=w/2/n;q=ceil(w/tile);lat=w/q
  if ROOF=='thatch':
   for i in range(n):
    u=(i+.5)*a;L=max(.3,w-2*u+.24);q=max(1,round(L/.42))
    for j in range(q):box(-L/2+(j+.5)*L/q,d/2-u,z+s*u+.22+rr(-.03,.03),L/q+.05,a+.12,.3,pick(roofc()),0,-(s-.1))
  for i in ([] if ROOF=='thatch' else range(n)):
   u=(i+.5)*a
   for j in range(q+i%2):
    x=(j+.5-i%2*.5)*lat-w/2
    if abs(x)>w/2-u:continue
    box(x,d/2-u,z+s*u+.148,lat-.009,a+.038,.108,pick(roofc()),0,-(s-.135))
  solid(*[[(-w/2,d/2,z+t),(w/2,d/2,z+t),(0,e,z+s*w/2+t)] for t in (-.105,.105)],wood)
  for k in [-1,1]:
   # hip ridge: wide rolled caps hide the cut tile ends on both faces
   for t in range(12):
    p0,p1=t/12,(t+1)/12
    solid(ridge(d/2-p1*w/2,.235,k*(1-p1)*w/2,-(1-p1)*s*w/2),ridge(d/2-p0*w/2,.205,k*(1-p0)*w/2,-(1-p0)*s*w/2),pick(['c3592b','d06735','e17c41']))
    solid(ridge(d/2-p0*w/2+.02,.23,k*(1-p0)*w/2,-(1-p0)*s*w/2),ridge(d/2-p0*w/2,.24,k*(1-p0)*w/2,-(1-p0)*s*w/2),'813721')
  gem(0,e,z+s*w/2+.145,.175,oak)
PLINTH=2  # stone courses at the wall foot (0.35 m each)
def logx(x,y,z,L,r,c):
 # one round log along local x, with lighter end grain
 ring=lambda xx,rr_:[(xx,y+rr_*cos(i*tau/8),z+rr_*sin(i*tau/8)) for i in range(8)]
 solid(ring(x-L/2,r),ring(x+L/2,r),c)
 for k in [-1,1]:solid(ring(x+k*L/2,r*.8),ring(x+k*(L/2+.012),r*.8),ENDG)
def facade(w,h,n,entry=False,bal=False):
 for i in range(PLINTH):
  m=round(w/.69)
  for j in range(m):box((j+.5)*w/m-w/2,-.05,.19+.35*i,w/m-.017,.27,.327,pick(rock))
 if LOG:
  # horizontal logs with crossed, overhanging corner ends
  for z in np.arange(.86,h,.3):logx(0,-.04,z,w+.62,.165,pick(LOGC))
 else:
  for z in [.78,3.66,h-.1]+([6.62] if h>8.5 else []):box(0,-.09,z,w+.21,.25,.19,wood)
 side=n==5 and B==1
 gallery=n==3 and bal
 bays=[-6,-2.65,.62,3.6,6] if side else ([-w/2,0,w/2] if gallery else list(np.linspace(-w/2,w/2,n+1)))
 for i,x in enumerate([] if LOG else bays):
  if n==2 and w==5.84 and i==1:
   box(x,-.077,1.98,.19,.22,3.36,wood)
   continue
  box(x,-.077,h/2+.28,.19,.22,h-.47,wood)
  for k in [-1,1]:
   if 0<=i+k*.5<=n:box(x+k*.36,-.06,h-.63,.69,.14,.25,wood,-k*1.32)
 for i in range(n):
  x=((i+.5)/n-.5)*w
  if side or gallery:
   if i<2:
    m=(bays[i]+bays[i+1])/2
    win(m,0,4.98 if gallery else 5.22,.89,True,'gallery' if gallery else 'lead')
    for k in [-1,1]:
     box(bays[i+(k==1)]-k*.38,-.079,4.12,.73,.153,.18,wood,k*1.11)
   continue
  if entry and n>1 and i==0:service(x)
  elif entry and n==1:door(x,0)
  elif not entry or w>7:win(x,0,2.12,.9,False)
  if n==2 and w==5.84:
   if i==0:
    win(0,0,5.05,1.15,True,'pair')
    box(0,-.38,3.82,5.37,.81,.18,wood)
    box(0,-.765,4.54,5.42,.156,.138,oak)
    for u in np.linspace(-2.56,2.56,21):box(u,-.76,4.18,.102,.11,.73,wood)
    for k in [-1,1]:
     box(k*2.6,-.76,4.19,.17,.2,.96,oak)
     box(k*2.6,-.38,4.54,.14,.79,.135,oak)
     box(k*1.96,-.35,3.48,.17,.71,.19,wood,0,-.8)
    box(0,-.42,4.23,2.23,.58,.32,wood)
    flowers(0,-.89,4.56,2.78)
    for dx in [-1.13,1.13]:
     box(dx,-.34,4.07,.13,.62,.14,oak)
     box(dx,-.35,4.57,.1,.76,.095,wood)
    box(0,-.74,4.59,2.45,.128,.106,wood)
  elif entry and n==1:
   win(0,0,5.35,1.04,True,"front")
   if h>8.5:win(0,0,8.05,1.04,True,"front")
  elif h>8.5:  # three storeys
   for zz in (5.15,8.05):win(x,0,zz,1 if n>1 else 1.36,w/n>2.19)
  else:win(x,0,(h+3.64)/2,1 if n>1 else 1.36,w/n>2.19)
 if entry and n==1:
  for k in [-1,1]:
   lamp(k*1.24,-.39,5.32)
   box(k*1.44,-.1,5.18,.16,.2,2.88,wood)
   box(k*1.99,-.13,6.04,1.07,.18,.19,wood,k*.85)
  flowers(0,-1.21,4.55,1.46)
 if bal:
  box(0,-.54,3.78,w+.25,1.14,.23,wood);box(0,-1.05,4.61,w+.28,.15,.135,oak)
  for x in np.linspace(-w/2,w/2,int(w*4)+1):
   box(x,-1.04,4.2,.092,.105,.85,wood)
   for j in [-1,1]:box(x,-1.04,4.2+j*.27,.139,.142,.09,oak)
  for x in [-w/2,0,w/2]:box(x,-1.05,4.23,.16,.18,1,oak);gem(x,-1.05,4.84,.105,brass)
  for x in [-w*.26,w*.26]:
   box(x,-1.18,4.29,w*.35,.34,.33,oak);flowers(x,-1.27,4.55,w*.36)
def house(x,y,w,d,h,s,a,n,hip=True):
 axis(x,y,a);box(0,0,h/2,w,d,h,'3a2a1c' if LOG else wall)
 place("wall",0,0,w+.29,d+.29)
 solid(*[[(-w/2,j,h),(w/2,j,h),(0,j-(w/2 if hip and j>0 else 0),h+s*w/2)] for j in [d/2,-d/2]],'3a2a1c' if LOG else wall)
 roof(w+.98,d+1,h-s*.49,s,hip=hip)
 for i in [0,2]:
  axis(x,y,a);u,v,_=pt(0,(i-1)*d/2,0);axis(u,v,a+i)
  facade(w,h,1 if not a else 2,not a and not i,False if a else not i)
  if LOG:
   for zz in np.arange(h+.15,h+s*w/2-.2,.3):logx(0,-.04,zz,max(.3,w-2*(zz-h)/s),.16,pick(LOGC))
  elif not(hip and i==2):box(0,-.09,h+s*w/4,.21,.21,s*w/2,wood)
  if i==0:
   for k in [-1,1]:
    for j in range(1,10):
     xx=.137+j*.24;hh=(w/2-xx)*s
     if hh>0 and j<3:box(k*xx,-.024,h+hh/2,.226,.051,hh,rand.choice([wood,oak,'ae6532']),-k*s*.48)
    for j in [1,2,3]:
     box(k*j*.56,-.22,h-.03,.146,.32,.227,wood)
     gem(k*j*.56,-.4,h,.052,'ac7e45')
   box(0,-.184,h-.01,w+.01,.24,.24,wood)
   box(0,-.32,h+.095,w+.09,.073,.061,oak)
  for k in ([] if hip and i==2 else [-1,1]):
   box(k*w/4,-.12,h+s*w/4,w/2,.21,.2,wood,-s*k)
   box(k*w*.14,-.1,h+s*w*.14,w*.28,.17,.23,wood,s*k)
 for i in [-1,1]:
  axis(x,y,a);u,v,_=pt(i*w/2,0,0);axis(u,v,a+i)
  
  facade(d,h,n,a==1 and i==1 and x>0,a==1 and i==-1 and x>0)
  for j in range(n):
   if a and (i==-1 or j==2) and -3.8 < x+((j+.5)/n-.5)*d < 2.6:continue
   if not a and j not in [0,1]:continue
   if not a and i==-1:continue
   if a and (j!=1 or (x<0 and i==1)):continue
   axis(u,v,a+i);xx,yy,_=pt(([-4.325,-1.015][j] if not a else ((j+.5)/n-.5)*d),.9,0);axis(xx,yy,a+i)
   box(0,0,h+.54,1.45,1.94,1.38,wall);win(0,-.97,h+.652,.74,False,"roof")
   solid(*[[(-.73,q,h+1.22),(.73,q,h+1.22),(0,q,h+1.89)] for q in [.97,-.97]],wood)
   roof(1.94,2.26,h+1,.91,.31)
def veranda(x,y,w,a=0,cloth=False):
 global EMIT
 axis(x,y-.0,a)
 m=round(w/(.48 if cloth else .37))
 for i in range(m):
  u=(i+.5)*w/m-w/2
  if cloth:
   c=['ac3924','ffe0ac'][i%2]; 
   for j in range(5):
    v=(j+.5)*.35
    box(u,-v,3.66-.61*v+.106*v*v,w/m,.354,.063,c,0,.61-.212*v)
   box(u,-1.74,2.81,w/m,.08,.24,c)
   for j in range(5):box(u+(j-2)*w/m/5,-1.74,2.682+.012*j*(j-4),w/m/5,.08,.09,c)
  else:
   for j in range(8):box(u,-.18-.355*j,3.535-.102*j,w/m-.01,.399,.11,pick(roofc()),0,.165)
 if not cloth:box(0,-1.41,3.05,w,2.79,.105,wood,0,.287)
 if not cloth and SNOWPASS:
  EMIT=True;hv=sqrt(1+.287**2);sheet(lambda u,v:(v,-2.8+u/hv,2.81+.287*u/hv),(0,-.287/hv,1/hv),2.6,lambda u:(-w/2+.05,w/2-.05),int(w*13+x*7),18,max(6,int(w/.14)));EMIT=False
 if not cloth:box(0,-2.80,2.71,w+.1,.2,.21,wood)
 for u in ([-w/2+.15,w/2-.15] if cloth else [-w/2+.23,w/2-.22]):
  if not cloth:
   if x>0 and u<0:u+=1.53
   place("post",u,-2.49,.44,.44)
   box(u,-2.49,1.36,.35,.35,2.72,wood);box(u,-2.49,.28,.44,.44,.56,rock[2])
   for z in [.6,2.48]:box(u,-2.49,z,.39,.39,.134,oak)
   for k in [-1,1]:box(u+k*.26,-2.49,2.44,.512,.14,.166,wood,k*.95)
   lamp(u,-2.99,2.01)
   continue
  box(u,-1.78,1.39,.19,.22,2.78,wood);place("post",u,-1.78,.39,.42);box(u,-1.78,.28,.39,.42,.56,rock[1]);lamp(u,-2.09,2.17)
  if not cloth:
   flowers(u,-2.13,2.65,.96)
   for j in range(3):flowers(u+.06,-2.13,2.55-j*.18,.38-j*.1)
   for z in [.62,2.49]:box(u,-1.78,z,.33,.36,.11,oak)
 if not cloth:
  for u in np.linspace(-w*.396,w*.396,5):
   for k in range(3):
    flowers(u,-2.68,2.55-k*.144,.46-k*.12)
  axis(x,y-.62,a)
  place("deck",0,-.91,w,3.01,.13)
  for i in range(round(w/.65)):
   u=w*((i+.5)/round(w/.65)-.5)
   box(u,-.91,.065,w/round(w/.65)-.014,3.01,.13,pick(rock))
   box(u,-2.38,.087,w/round(w/.65)-.026,.18,.174,pick(rock))
  for u in np.linspace(-w*.41,w*.41,6):
   flowers(u,-2.16,2.63,.75)
   if abs(u)<w*.38:lamp(u,-.62,2.06)
  for cx in ([.06,2.69] if x>0 else [-1.6,1.34]):
   place("table",cx,-.82,1.96,.90)
   for side in [-1,1]:place("bench",cx,-.82+side*.715,1.89,.33)
   for k in [-1,1]:
    box(cx+k*.83,-.82,.37,.134,.79,.124,wood)
    box(cx+k*.83,-.82,.76,.134,.79,.124,wood)
   box(cx,-.82,.36,1.81,.13,.13,wood)
   for i in range(4):box(cx,-1.15+i*.22,1.02,1.96,.21,.12,oak)
   for k in [-1,1]:
    box(cx,-.82+k*.715,.55,1.89,.33,.112,oak)
    for j in [-1,1]:
     box(cx+.74*j,-.82+k*.31,.5,.134,.13,1,wood)
     box(cx+.73*j,-.82+k*.715,.27,.134,.23,.54,wood)
   cyl(cx,-.83,1.19,.127,.24,iron,8)
   cyl(cx,-.83,1.43,.111,.23,'ffdf68',8)
   cyl(cx,-.83,1.61,.166,.14,iron,8,.16)
   lamps.append(pt(cx,-.87,1.46))
   for k in [-1,1]:cyl(cx+k*.53,-.94,1.2,.102,.23,oak,8);cyl(cx+k*.53,-.94,1.322,.103,.026,cream,8)
  return
 box(0,-1.14,.64,w*.66,.64,1.18,wood)
 place("counter",0,-1.32,w*.7,1.36)
 for u in [-1.51,1.48]:
  lamp(u,-1.38,1.98)
 for k in [-1,1]:
  box(1.39*k,-1.18,.74,.144,.82,1.35,wood)
 cyl(.86,-1.17,1.58,.31,.56,oak,12)
 for z in [1.37,1.73,1.88]:cyl(.86,-1.17,z,.326,.048,iron,12)
 for i in range(5):
  box(-.64+i*.24,-1.78,.547,.215,.33,.31,oak)
  gem(-.64+i*.24,-1.78,.79,.146,pick(leaves))
  gem(-.64+i*.24,-1.81,.895,.088,pick(['ffd569','ed572f']))
 box(-.16,-1.98,.53,1.39,.087,.177,wood)
 for u in np.linspace(-w*.32,w*.32,m):box(u,-1.48,.65,w*.6/m,.065,.96,pick([oak,'884523']))
 for z in [.22,1.24]:box(0,-1.16,z,w*.7,.87,.13,oak)
 for i in range(6):
  u=R.uniform(-.27,.08)*w;v=R.uniform(-1.4,-.93);c=pick(['46572b','722825','af6129','405251'])
  cyl(u,v,1.46,.077,.34,c,7);cyl(u,v,1.69,.038,.14,c,7);cyl(u,v,1.75,.04,.05,brass,7)

# ---- reusable inn pieces ----
# Written around the Fernvale positions. at(dx,dy) shifts a whole group, so a recipe can move it.
def at(dx=0,dy=0):
 global OX,OY
 OX,OY=dx,dy
 axis()
def corner_vines(P):
 axis()  # every piece starts from the plain axes
 for x,y in P:
  for j in range(13):flowers(x,y,.56+j*.168,.377)
def rwing_vines():
 axis()  # every piece starts from the plain axes
 for j in range(13):
  flowers(11.026,.84,.45+j*.238,.42)
 for j in range(10):
  flowers(10.92,1.1+j*.48,3.22+.28*sin(j*.8),.69)
def stall_vines():
 axis()  # every piece starts from the plain axes
 for j in range(7):
  flowers(2.74,-1.86,2.18+j*.275,.46)
def rwing_lamps():
 axis()  # every piece starts from the plain axes
 axis(10.835,3.7,1)
 lamp(0,-.42,2.31);lamp(2.99,-.43,2.35)
 axis()
def chimneys(P):
 axis()  # every piece starts from the plain axes
 for x,y,z in P:
  box(x,y,z-2,.892,.892,4,'776455')
  for j in [-1,1]:
   box(x,y+j*.51,z-2.94,1.18,.16,.28,'645453')
   box(x+j*.51,y,z-2.94,.16,1.18,.28,'645453')
   for k in [-1,1]:gem(x+j*.34,y+.49*k,z-.36,.089,iron)
  for i in range(11):
   for j in [-1,1]:
    k=.24*j if not i%2 else 0
    box(x+k,y+(.24*j if i%2 else 0),z-i*.32,.466 if not i%2 else .977,.976 if not i%2 else .469,.305,pick(rock))
  for h,r in [(.16,1.22),(.33,1.08)]:box(x,y,z+h,r,r,.166,rock[3])
  for j in ([-1,1] if abs(x)<2 else [0]):
   cyl(x+.228*j,y,z+.655,.146,.52,dark);cyl(x+.228*j,y,z+.94,.19,.089,oak);cyl(x+.228*j,y,z+.989,.142,.019,iron)
def pots(P):
 axis()  # every piece starts from the plain axes
 for x,y in P:
  cyl(x,y,.46,.365,.85,'984624',12,1.24);place("pot",x,y,.51);cyl(x,y,.9,.515,.14,oak)
  for j in range(5):flowers(x,y,1+j*.193,.69-j*.118)
def barrels(P):
 axis()  # every piece starts from the plain axes
 for x,y in P:
  place("barrel",x,y,.49)
  for i in range(18):
   a=i*tau/18+.008;b=(i+1)*tau/18-.008
   def stave(t,h):
    r=.396+.081*sin(h*pi/1.18)
    return (x+r*cos(t),y+r*sin(t),h)
   col=rand.choice([wood,oak,'965027','ae6532'])
   for j in range(6):
    lo=j*.194;hi=lo+.194;face(col,stave(a,lo),stave(b,lo),stave(b,hi),stave(a,hi))
  cyl(x,y,1.12,.405,.056,oak,20)
  cyl(x,y,.55,.389,1.12,dark,18)
  for j in [.075,.31,.84,1.108]:
   cyl(x,y,j,.414+.081*sin(j*pi/1.18),.057,iron,24)
   for q in range(7):gem(x+.49*cos(q*tau/7),y+.49*sin(q*tau/7),j,.018,brass)
def porch_vines():
 axis()  # every piece starts from the plain axes
 for k in [-1,1]:
  for j in range(8):
   flowers(-.65+k*(.22+.149*j),-7.49,3.86-.017*j*j,.39)
  for j in range(7):flowers(-.65+2.7*k,-8.05,4.72-j*.175,.48-j*.045)
 for k in [-1,1]:
  for j in range(10):flowers(-.65+2.77*k,-7.42,2.62+j*.27,.44)
  for j in range(14):
   flowers(-.65+2.799*k,-7.25,.76+j*.243,.52)
  for j in range(10):
   flowers(-.65+k*(.12+.151*j),-8.235,4.63-j*.072,.43)
  for a in [-1,1]:
   box(-.65+k*.582,-7.14,7.379,1.04,.16,.16,oak,k*1.05)
   box(-.65+k*1.89,-7.12,7.08,.68,.173,.12,wood,-k*.82)
def rwing_post_vines():
 axis()  # every piece starts from the plain axes
 for j in range(15):flowers(10.972,.79,.28+j*.242,.573)
def door_vines():
 axis()  # every piece starts from the plain axes
 for x in [-3.24,1.95]:
  for j in range(11):flowers(x,-7.23,3.25+j*.29,.43)
def sign():
 axis()  # every piece starts from the plain axes
 axis(-2.85,-7,1)
 box(-1,0,3.96,2.1,.1,.114,iron)
 for i in [-1,1]:box(-1.49+i*.31,0,3.67,.046,.05,.58,brass)
 for y,r,c in [(0,.76,iron),(-.07,.686,brass),(-.11,.605,'57291d')]:
  for i in range(18):
   a=i*tau/18;b=a+tau/18
   p=[(-1.5,2.91),(-1.5+r*cos(a),2.91+r*sin(a)),(-1.5+r*cos(b),2.91+r*sin(b))]
   solid(*[[(u,v,t) for u,t in p] for v in [y+.08,y-.04]],c)
 box(-.14,0,3.67,.123,.16,.93,iron)
 box(-.61,0,3.62,.96,.092,.089,iron,-.68)
 for k in [-1,1]:
  for cx,cz,r0 in [(-.48,3.78,.182),(-1.78,4.015,.165),(-.92,4.01,.234)]:
   for j in range(18):
    def curve(t,r):
     a=t*.41-pi/2
     return (cx+r*cos(a),k*.054,cz+r*sin(a))
    a,b=j,j+1
    p=[curve(t,r0*(1-.041*t)+d)for t,d in [(a,-.024),(a,.024),(b,.024),(b,-.024)]]
    solid(p,[(u,v-.036,z) for u,v,z in p],iron)
  gem(-2.04,k*.055,3.96,.092,brass)
 box(-1.57,-.17,2.86,.49,.07,.55,brass)
 for i in range(4):box(-1.76+i*.12,-.216,2.86,.082,.045,.45,oak)
 for j in [-1,1]:box(-1.57,-.239,2.86+j*.182,.5,.04,.047,'ffce76')
 for i in range(4):gem(-1.77+.13*i,-.22,3.14,.117,cream)
 for i in [-1,1]:box(-1.24,-.174,2.89+i*.147,.19,.05,.06,brass)
 box(-1.14,-.17,2.89,.055,.05,.326,brass)
 axis()
def pilasters():
 axis()  # every piece starts from the plain axes
 for k in [-1,1]:
  for i in range(9):
   u=-.65+k*(1.36+.142*i)
   box(u,-7.115,1.97,.134,.21,3.38,rand.choice(rock)) if False else None
  for j in range(9):
   for i in range(2):
    u=-.65+k*(1.68+.604*i)
    box(u,-7.058,.56+.314*j,.582,.148,.297,rand.choice(rock))
def stall_vines2():
 axis()  # every piece starts from the plain axes
 for j in range(12):
  flowers(2.437,-2.195,2.41+j*.19,.37)
def stall_shelf():
 axis()  # every piece starts from the plain axes
 axis(2.325,-4.65,1)
 box(0,-.21,1.9,2.86,.087,1.84,dark)
 for u in [-1.42,1.42]:box(u,-.33,1.85,.148,.24,1.86,oak)
 for z in [1.37,1.98,2.59]:
  box(0,-.382,z,2.8,.33,.082,wood)
  for j in range(10):
   u=j*.261-1.16
   if j in [2,5]:continue
   c=pick(['92713b','7e3a23','697337','416057'])
   cyl(u,-.392,z+.17,.081,.261,c,8)
   cyl(u,-.392,z+.35,.041,.108,c,8)
   cyl(u,-.392,z+.41,.049,.038,brass,8)
def gallery():
 axis()  # every piece starts from the plain axes
 axis(6.51,.78)
 for u in [-2.1,2.1]:
  win(u,0,1.93,.85,False,'gallery')
  for k in [-1,1]:
   box(u+k*.8,-.13,1.94,.13,.184,2.07,wood)
   for j in range(5):flowers(u+k*.81,-1.82,2.71-j*.149,.41-j*.057)
def rwing_box_vines():
 axis()  # every piece starts from the plain axes
 axis(10.835,3.7,1)
 for u in [-1.04,-.29,.8]:
  for j in range(4):flowers(u,-.952,4.48-j*.133,.39-j*.055)
 axis()

def fernvale():
 # Fernvale Hotel V5: the approved original. Keep this call order: it fixes the random draws, so the GLB stays byte-identical.
 house(-7.39,-1.34,5.9,8.1,5.8,.6,1,3)
 house(6.51,3.7,5.84,8.65,6.1,.7,1,3)
 house(-.65,-1.,5.95,12.,6.72,.97,0,5)
 veranda(6.64,.78,8.6);veranda(-7.52,-4.29,7.9);veranda(2.325,-4.65,4.22,1,True)
 axis()
 corner_vines([(10.64,-1.81),(-11.29,-6.91)]);rwing_vines();stall_vines();rwing_lamps()
 chimneys([(-6.35,-2.48,9.52),(9.38,3.52,10.21),(.64,1.21,11.15)])
 pots([(-3,-7.56), (1.68,-7.56),(-11.72,-6.49)])
 barrels([(2.87,-7.24),(3.12,-.41),(3.43,-1.36),(-4.03,-7.42),(1.18,-7.95)])
 porch_vines();rwing_post_vines();door_vines();sign();pilasters();stall_vines2();stall_shelf();gallery();rwing_box_vines()


# ---- small props for other towns (same detail rules: bevelled wood, iron bands, brass studs) ----
def wheel(x,y,z,r,a=0,c=None):
 # upright wheel; a=0 axle along local y, a=1 along local x
 c=c or wood
 for k,(r0,r1,col) in enumerate([(r*.78,r,c),(r*.95,r*1.04,iron)]):
  for i in range(16):
   t0,t1=i*tau/16,(i+1)*tau/16
   q=[(r0,t0),(r1,t0),(r1,t1),(r0,t1)]
   pts=lambda o:[((x+o) if a else x+rr_*cos(tt), (y+rr_*cos(tt)) if a else y+o, z+rr_*sin(tt)) for rr_,tt in q]
   solid(pts(-.06-.02*k),pts(.06+.02*k),col)
 for i in range(6):
  t=i*pi/6
  box(x if a else x+r*.39*cos(t),y+r*.39*cos(t) if a else y,z+r*.39*sin(t),.07 if a else r*.8*abs(cos(t))+.06,r*.8*abs(cos(t))+.06 if a else .07,r*.8*abs(sin(t))+.06,oak)
 cyl(x,y,z-.05,.07,.1,iron,8)
def crates(P):
 axis()  # every piece starts from the plain axes
 for x,y,n in P:
  for i in range(n):
   z=.3+i*.6;dx=.08*((i%2)*2-1)
   box(x+dx,y,z,.66,.66,.58,pick([oak,'965027','ae6532']))
   for k in [-1,1]:
    box(x+dx,y-.34,z+k*.22,.68,.04,.08,wood);box(x+dx+k*.3,y-.34,z,.06,.04,.56,wood)
   gem(x+dx,y-.36,z,.04,brass)
def ore_cart(x,y):
 axis()  # every piece starts from the plain axes
 # Deepcairn signature: tipped mine cart on short rails with an ore heap
 for k in [-1,1]:box(x+k*.42,y,.05,.08,3.2,.1,iron)
 for j in range(7):box(x,y-1.4+j*.47,.03,1.2,.16,.06,wood)
 box(x,y,.72,1.05,1.5,.7,dark);box(x,y,1.1,1.15,1.6,.1,iron)
 for j in [-.55,.55]:box(x,y+j,.72,1.1,.06,.72,iron)
 for k in [-1,1]:
  for j in [-.5,.5]:wheel(x+k*.5,y+j,.28,.25,1,iron)
 for i in range(14):gem(x+R.uniform(-.38,.38),y+R.uniform(-.6,.6),1.12+R.uniform(0,.22),R.uniform(.09,.16),pick(['5d6068','6f737a','8a8d93','b07a3a']))
def cart(x,y):
 axis()  # every piece starts from the plain axes
 # Northgate signature: two-wheel supply cart with tied sacks
 box(x,y,1.0,1.5,2.4,.14,oak)
 for k in [-1,1]:
  box(x+k*.72,y,1.28,.08,2.4,.42,wood);wheel(x+k*.86,y+.2,.62,.6,1)
  box(x+k*.35,y-2.0,.8,.09,1.8,.09,wood,0,.25)
 for j in [-1,1]:box(x,y+j*1.18,1.28,1.5,.08,.42,wood)
 for i in range(4):
  u,v=x+(-.35,.35,-.3,.3)[i],y+(-.6,-.5,.45,.5)[i]
  cyl(u,v,1.34,.3,.5,pick(['d8c49a','c9b184','e0cfa6']),10,.7);cyl(u,v,1.62,.08,.08,wood,6)
def banners(P,col):
 axis()  # every piece starts from the plain axes
 # Lakenhold signature: royal banners on poles
 for x,y in P:
  cyl(x,y,2.6,.07,5.2,dark,8);gem(x,y,5.28,.12,brass)
  box(x,y-.1,4.95,.9,.06,.08,iron)
  box(x,y-.12,3.95,.82,.04,1.9,col);box(x,y-.15,3.95,.08,.03,1.9,brass)
  for k in [-1,1]:box(x+k*.37,y-.15,3.95,.05,.03,1.9,'e8c66b')
  for i in range(3):gem(x-.27+i*.27,y-.14,2.95,.1,col)
def woodpile(x,y,w):
 axis()  # every piece starts from the plain axes
 for j in range(4):
  for i in range(int(w/.32)):
   cyl(x-w/2+.16+i*.32+(j%2)*.16,y,.18+j*.3,.15,.6,pick(['8a5a34','9b6a3f','7a4a2a']),8)
 box(x,y,1.38,w+.3,.9,.08,wood,0,.2)

def antlers(x,y,z):
 # Thornwatch signature: stag antlers on a shield board above the door
 box(x,y-.05,z,.7,.08,.5,oak);box(x,y-.1,z,.5,.06,.36,wood)
 gem(x,y-.2,z-.05,.13,'e6d8bc')
 for k in [-1,1]:
  px,pz=x+k*.08,z+.05
  for t in range(7):
   nx,nz=px+k*.13,pz+.11+.01*t
   box((px+nx)/2,y-.2,(pz+nz)/2,.13,.06,.06,'e6d8bc',k*.85)
   if t in (2,4,6):box(nx-k*.02,y-.2,nz+.12,.05,.05,.22,'e6d8bc',0)
   px,pz=nx,nz
def side_windows(x,y,a,P,z=2.12):
 # extra ground-floor windows on a wall that the Fernvale plan leaves blank
 axis(x,y,a)
 for u in P:win(u,0,z,.9,False)
 axis()
def pelt_rack(x,y,w):
 # hides stretched on a pole frame
 for k in [-1,1]:box(x+k*w/2,y,1.1,.12,.12,2.2,wood);box(x+k*w/2,y,.06,.4,.4,.12,dark)
 box(x,y,2.15,w+.2,.12,.12,oak)
 for i in range(int(w/.75)):
  u=x-w/2+.45+i*.75;col=pick(['8a5a34','6f4a2c','a37244','5b3d24'])
  box(u,y-.05,1.45,.55,.05,1.25,col);box(u,y-.05,2.05,.62,.04,.1,col)
  for k in [-1,1]:box(u+k*.3,y-.05,1.45,.04,.06,1.3,wood)
# ---- pieces for the eight later towns (20 Dec 2026): signature props, sign variants by realm, waterside posts ----
def millstones(x,y):
 axis()  # Brookmere signature: two worn millstones leaning on a frame, flour sacks
 box(x,y+.35,.7,2.2,.12,1.4,wood,0,.35)
 for k,r in [(-1,.62),(1,.55)]:
  u=x+k*.55
  for i in range(16):
   t0,t1=i*tau/16,(i+1)*tau/16
   q=lambda rr_,t:(u+rr_*cos(t),y,r+.04+rr_*sin(t))
   solid([q(.12,t0),q(r,t0),q(r,t1),q(.12,t1)],[(a,b+.22,c) for a,b,c in [q(.12,t0),q(r,t0),q(r,t1),q(.12,t1)]],pick(['a8a59c','9a978e','b3afa5']))
  cyl(u,y+.11,r+.04,.12,.24,dark,10)
 for i in range(3):
  u,v=x-.9+i*.85,y-.85
  cyl(u,v,.34,.3,.62,pick(['e4d8bc','d8c9a6','eee3c8']),10,.72);cyl(u,v,.68,.09,.08,wood,6)
def rowboat(x,y):
 axis()  # Willowshore signature: an upturned rowboat on two trestles, oars beside it
 for k in [-1,1]:
  box(x+k*1.1,y,.42,.12,1.1,.84,wood);box(x+k*1.1,y,.86,.16,1.25,.08,oak)
 N=12;M=8;cols=['3f5a6e','4a6880','35505f']
 sec=[]
 for i in range(N+1):
  u=i/N*2-1;wd=.62*sqrt(max(.02,1-u**4));ht=.48*sqrt(max(.05,1-u*u))
  sec.append([(x+u*1.95,y+wd*cos(j*pi/M),.9+ht*sin(j*pi/M)) for j in range(M+1)])
 for i in range(N):
  for j in range(M):
   c=cols[j%3];q=[sec[i][j],sec[i+1][j],sec[i+1][j+1],sec[i][j+1]]
   face(c,*q);face(c,*q[::-1])
 for i in range(N+1):
  for k in [0,M]:gem(*sec[i][k],.03,oak)
 box(x,y,1.39,3.9,.1,.07,oak)
 for k in [-1,1]:box(x+.3*k,y-1.05,.06,2.6,.1,.05,oak);box(x+.3*k+1.35,y-1.05,.06,.45,.2,.04,oak)
def piles(P,h=1.1):
 axis()  # waterside posts: dark timber piles with iron bands and mooring rings
 for x,y in P:
  cyl(x,y,h/2,.16,h,'2e2622',10);cyl(x,y,h,.18,.06,iron,10);cyl(x,y,.35,.17,.05,iron,10)
  for t in range(10):a=t*tau/10;gem(x+.2+.12*cos(a),y,h*.7+.12*sin(a),.02,brass)
def hoist(x,y,z):
 axis()  # Haven signature: hoist beam out of the street gable, pulley, rope and a hanging crate
 box(x,y-.9,z,.26,2.1,.3,'4a3a2c');box(x,y-.25,z-.55,.2,.2,1.1,'4a3a2c',0,.6)
 cyl(x,y-1.85,z-.25,.17,.08,iron,12);box(x,y-1.85,z-.12,.06,.06,.3,iron)
 box(x,y-1.85,z-1.85,.025,.025,3.2,'c9b184')
 box(x,y-1.85,z-3.75,.75,.75,.62,'965027')
 for k in [-1,1]:box(x,y-1.85-k*.38,z-3.75,.77,.04,.08,iron);box(x+k*.38,y-1.85,z-3.75,.04,.77,.08,iron)
def marks(x,y,a,P):
 # Haven: painted warehouse marks (circle, triangle, anchor, no letters) on a wall, P = (u,z,shape,colour)
 axis(x,y,a)
 for u,z,sh,c in P:
  if sh=='circle':
   for i in range(14):
    t0,t1=i*tau/14,(i+1)*tau/14
    solid([(u+.34*cos(t0),-.02,z+.34*sin(t0)),(u+.44*cos(t0),-.02,z+.44*sin(t0)),(u+.44*cos(t1),-.02,z+.44*sin(t1)),(u+.34*cos(t1),-.02,z+.34*sin(t1))],
     [(u+.34*cos(t0),-.06,z+.34*sin(t0)),(u+.44*cos(t0),-.06,z+.44*sin(t0)),(u+.44*cos(t1),-.06,z+.44*sin(t1)),(u+.34*cos(t1),-.06,z+.34*sin(t1))],c)
  elif sh=='tri':
   p=[(u-.45,z-.32),(u+.45,z-.32),(u,z+.42)]
   solid(*[[(a_,yy,b_) for a_,b_ in p] for yy in (-.02,-.06)],c)
  else:  # anchor
   box(u,-.05,z,.09,.04,.8,c);box(u,-.05,z+.28,.42,.04,.08,c);gem(u,-.05,z+.46,.08,c)
   for k in [-1,1]:box(u+k*.2,-.05,z-.33,.34,.04,.08,c,0,0);box(u+k*.36,-.05,z-.22,.08,.04,.26,c)
 axis()
def trellis(x,y,w,d=2.2):
 axis()  # Vinehollow signature: grape pergola with hanging bunches
 for i in range(int(w/1.4)+1):
  for j in [0,1]:
   u,v=x-w/2+i*w/int(w/1.4),y-j*d;box(u,v,1.25,.14,.14,2.5,oak);box(u,v,.06,.3,.3,.12,rock[1])
 for j in [0,1]:box(x,y-j*d,2.5,w+.3,.12,.14,wood)
 for i in range(int(w/.45)):box(x-w/2+.2+i*.45,y-d/2,2.62,.08,d+.4,.08,wood)
 for i in range(int(w*5)):
  u=x-w/2+R.uniform(0,w);v=y-R.uniform(0,d);flowers(u,v,2.55,.6)
  if i%2:
   for t in range(6):gem(u+R.uniform(-.06,.06),v,2.3-t*.06,.05-.005*t,pick(['5a2a3e','6b3350','4a2234']))
def amphorae(P):
 axis()  # wine jars in a row on a low stone kerb
 for x,y in P:
  cyl(x,y,.12,.26,.24,'9b5a3a',12,1.35);cyl(x,y,.48,.35,.5,'a9603e',14,.8);cyl(x,y,.82,.14,.2,'9b5a3a',10)
  cyl(x,y,.94,.17,.05,'8a4f33',10);place("pot",x,y,.38)
def granary(x,y):
 axis()  # Palasa signature: small granary raised on mushroom staddle stones, thatched
 for i in [-1,1]:
  for j in [-1,1]:
   cyl(x+i*.95,y+j*.85,.3,.12,.6,rock[1],8,.7);cyl(x+i*.95,y+j*.85,.64,.3,.1,rock[2],12)
 place("wall",x,y,2.6,2.3)
 box(x,y,.74,2.5,2.2,.1,wood);box(x,y,1.55,2.3,2.0,1.6,'a9553a')
 for i in [-1,1]:box(x+i*1.16,y,1.55,.12,2.05,1.62,wood);box(x,y+i*1.01,1.55,2.35,.1,.14,wood)
 for k in [-1,1]:
  for i in range(5):box(x+k*(.12+i*.26),y,2.45+(4-i)*.2-.1,.3,2.6,.22,pick(THATCH),-k*.75)
 box(x,y-1.02,1.3,.6,.08,1.0,dark)
def chainpost(P):
 axis()  # Nirasa signature: toll-chain posts with brass rings and a sagging chain
 for x,y in P:
  cyl(x,y,.65,.2,1.3,'2e2622',10);cyl(x,y,1.32,.24,.1,brass,12);gem(x,y,1.42,.12,brass)
  for t in range(10):a=t*tau/10;gem(x+.22,y+.1*cos(a),1.05+.1*sin(a),.025,brass)
 for (x0,y0),(x1,y1) in zip(P,P[1:]):
  for i in range(14):
   t=(i+.5)/14;gem(x0+(x1-x0)*t,y0+(y1-y0)*t,1.05-.45*sin(pi*t),.06,'7a4a2a')
def buoys(P):
 axis()  # painted buoys hung from a beam (Nirtal shop signs)
 for x,y,z in P:
  box(x,y,z+.45,.04,.04,.5,iron)
  cyl(x,y,z,.2,.18,'c9a243',12,.6);cyl(x,y,z-.16,.2,.18,'2f5f5a',12,1);cyl(x,y,z+.14,.13,.12,'e4e2d6',12,.5)
def pennants(P):
 axis()  # Nolasa signature: tall poles flying plain striped trade pennants (no letters)
 for x,y in P:
  cyl(x,y,3.4,.08,6.8,wood,8);gem(x,y,6.9,.13,brass);box(x,y,.15,.5,.5,.3,rock[2])
  for i,c in enumerate(['b23a2a','d9822b','7fa6c2']):
   z=6.4-i*.34
   solid([(x,y-.05,z+.15),(x,y-.05,z-.15),(x+1.7-.3*i,y-.05,z)],[(x,y+.05,z+.15),(x,y+.05,z-.15),(x+1.7-.3*i,y+.05,z)],c)
def spare_wheels(x,y):
 axis()  # caravan spare wheels leaning on a rail
 box(x,y+.2,.55,2.4,.12,.12,wood)
 for i in range(3):wheel(x-.8+i*.8,y,.58,.55,1)
def belfry(x,y,z):
 axis()  # Nulasa signature: a small open bell turret on the ridge, steep slate cap, bell
 box(x,y,z+.25,1.4,1.4,.5,'7e848a')  # base on the ridge
 for i in [-1,1]:
  for j in [-1,1]:box(x+i*.58,y+j*.58,z+1.2,.2,.2,1.5,'3a2a20')
 box(x,y,z+2.0,1.5,1.5,.14,'3a2a20')
 for k in [-1,1]:
  for i in range(4):box(x+k*(.12+i*.2),y,z+2.65-i*.22,.24,1.7,.1,pick(SLATE),-k*1.2)
 gem(x,y,z+3.15,.12,brass)
 cyl(x,y,z+1.25,.3,.45,'b07a3a',14,.55);gem(x,y,z+.98,.06,iron);box(x,y,z+1.55,.08,.08,.22,iron)
def windbreak(x,y,w):
 axis()  # Nuleth log wind screen beside the door
 for i in range(int(w/.28)):cyl(x-w/2+.14+i*.28,y,.95,.13,1.9,pick(LOGC),8)
 for z in [.5,1.5]:box(x,y-.15,z,w+.1,.08,.12,iron)
def plaque(x,y,z,col):
 axis()  # sign fixed flat to the wall (cold windy towns): carved board with a painted cup and a cloth strip
 box(x,y,z,1.5,.1,.8,dark);box(x,y-.06,z,1.36,.06,.66,oak)
 box(x,y-.1,z-.02,.36,.04,.3,'e8c66b');box(x,y-.1,z+.18,.48,.04,.08,'e8c66b')
 box(x,y-.07,z-.72,.36,.03,.62,col);box(x,y-.07,z-.72,.1,.035,.62,brass)
def cloth_sign(x,y,z,col,col2):
 axis()  # hand-dyed cloth sign on a short pole out from the wall
 box(x,y-.5,z+.6,.08,1.1,.08,wood);gem(x,y-1.06,z+.6,.07,brass)
 box(x,y-.55,z,.05,.8,1.1,col);box(x,y-.55,z+.28,.06,.82,.12,col2);box(x,y-.55,z-.3,.06,.82,.12,col2)
GREY_STONE={'b89982':'8d8f94','c9ab8f':'9a9ca1','d7b799':'a8a9ad','e4c7a6':'b6b7ba','b89c8b':'85878d','776455':'7d7f85','645453':'5f6167'}
RIDGE_SLATE={'c3592b':'4a515c','d06735':'555c68','e17c41':'5f6672','813721':'3a4049'}
RIDGE_THATCH={'c3592b':'a88644','d06735':'b8944c','e17c41':'c9a55a','813721':'6b5530'}
RIDGE_BROWN={'c3592b':'8c4430','d06735':'95503a','e17c41':'a05a40','813721':'5e2a1e'}
RECIPES={
 'fernvale':dict(build=fernvale),
 'deepcairn':dict(  # mining village · small L plan · tall stone plinth · sooty
  palette=dict(GREY_STONE,**{'71422c':'4e3426','a26136':'6f4a31','ce9154':'9a7a5c','ac3924':'3d5a86','ffe0ac':'e9e4d6','707640':'5a4230','565f30':'4a3627','808144':'6a4d36'}),
  wear=1.6,plinth=5,
  plot=dict(w=17,d=16,fence='wall-stone-low',yard='gravel',gate='front'),
  build=lambda:(house(-.65,-1.,5.95,12.,6.72,.9,0,5,hip=False),house(4.75,3.2,5.84,5.1,6.1,.75,1,2,hip=False),
   chimneys([(5.6,3.1,9.9),(.64,1.21,10.9)]),pots([(-3,-7.56),(1.68,-7.56)]),
   barrels([(2.87,-7.24),(3.4,-.2),(-4.03,-7.42),(1.18,-7.95)]),
   porch_vines(),door_vines(),sign(),pilasters(),
   crates([(3.4,-6.0,2),(4.3,-6.3,1),(-4.6,-5.9,3)]),ore_cart(-6.2,-4.6))),
 'lakenhold':dict(  # royal capital · big U plan · three storeys · well kept
  palette={'b89982':'d9cfbf','c9ab8f':'e3dacb','d7b799':'ece4d6','e4c7a6':'f2ebdf','b89c8b':'d2c8b8',
   '707640':'2f4b78','565f30':'27406a','808144':'3d5a86','ac3924':'3d5a86','ffe0ac':'f4efe2','776455':'cfc6b6','645453':'b9b0a0',
   '913e31':'7f2e25','ad5038':'99382a','b35035':'9b3a2b','9d4834':'8a3326','b85c3d':'a3432f','9d4431':'87312a','b24c36':'97382b','96402e':'822f25'},
  wear=.5,
  plot=dict(w=21,d=17,fence='wall-iron-fence',yard='paved-court',gate='front'),
  build=lambda:(house(-.65,-1.,5.95,12.,9.6,1.0,0,5),house(-5.84,-3.6,5.9,5.0,9.2,.85,1,2,hip=False),house(4.6,-3.6,5.84,5.0,9.2,.85,1,2,hip=False),
   chimneys([(-6.4,-3.9,12.6),(5.2,-3.9,12.9),(.64,1.21,14.0)]),pots([(-3,-7.56),(1.68,-7.56)]),
   barrels([(2.87,-7.24),(-4.03,-7.42)]),porch_vines(),door_vines(),sign(),pilasters(),
   banners([(-3.9,-9.2),(2.6,-9.2)],'3d5a86'))),
 'thornwatch':dict(  # hunters' lodge in the forest · log walls · shake roof · compact T plan
  log=True,roof='plank',
  palette={'b89982':'6f6a5e','c9ab8f':'7a7466','d7b799':'857e6f','e4c7a6':'908979','b89c8b':'66614f','776455':'6f6a5e','645453':'5a5546',
   'c3592b':'6b4a2e','d06735':'7a5434','e17c41':'5e4128','813721':'4a3220','707640':'3f5230','565f30':'33452a','808144':'4c6138'},
  wear=1.2,
  plot=dict(w=17,d=16,fence='wall-palisade',yard='packed-earth',gate='front'),
  build=lambda:(house(-.65,-1.,5.95,12.,6.72,.8,0,5,hip=False),house(-5.84,.6,5.9,5.0,5.8,.8,1,2,hip=False),
   veranda(-5.97,-2.35,4.8),
   chimneys([(-5.6,1.2,9.3),(.64,1.21,10.3)]),pots([(-3,-7.56)]),
   barrels([(2.87,-7.24),(-4.03,-7.42)]),door_vines(),sign(),pilasters(),antlers(-.65,-7.1,6.3),
   side_windows(2.325,-1.,1,[-4.4,-1.4,1.6,4.4]),pelt_rack(3.9,-6.4,2.6),woodpile(3.3,2.6,2.4),crates([(1.9,-8.2,1)]))),
 'northgate':dict(  # mountain pass fort · long steep wings · slate · weathered
  palette=dict(GREY_STONE,**{'913e31':'4a4f5a','ad5038':'5a606c','b35035':'555b66','9d4834':'4f5560','b85c3d':'636a76','9d4431':'4b5059','b24c36':'59606b','96402e':'474c56',
   'c3592b':'3f444d','d06735':'4a4f58','e17c41':'555a63','813721':'30343b','ac3924':'7a2a22','ffe0ac':'e6dcc6'}),
  wear=1.3,plinth=3,
  plot=dict(w=19,d=16,fence='wall-palisade',yard='cart-yard',gate='side'),
  build=lambda:(house(-.65,-1.,5.95,12.,6.72,1.1,0,5,hip=False),house(-5.84,-1.34,5.9,5.0,5.8,.95,1,2,hip=False),house(4.75,3.4,5.84,4.6,6.1,.7,1,2),
   veranda(-5.97,-4.29,4.8),
   chimneys([(-6.2,-2.48,10.2),(5.6,3.3,10.0),(.64,1.21,11.6)]),pots([(-3,-7.56),(1.68,-7.56)]),
   barrels([(2.87,-7.24),(-4.03,-7.42),(1.18,-7.95),(-8.6,-6.2)]),porch_vines(),door_vines(),sign(),pilasters(),
   cart(4.6,-6.9),woodpile(-9.4,-2.2,2.6),crates([(-8.4,-7.4,2)]))),
 # ---- the eight later towns (20 Dec 2026) · front door always at y=-7 (main wing centre y = -7 + length/2) ----
 'brookmere':dict(  # Talchor mill village by a stream · T plan (cross wing behind) · moss-green shutters · brown tiles · millstones
  palette={**RIDGE_BROWN,'707640':'4f6b3a','565f30':'3f5a2f','808144':'5f7d45','465025':'34482a','71422c':'5e3f26','a26136':'8a6338',
   '913e31':'7e3b2a','ad5038':'8c4430','b35035':'91462f','9d4834':'7a3d2c','b85c3d':'95503a','9d4431':'7b3a2b','b24c36':'8d4331','96402e':'783829'},
  wear=.8,
  plot=dict(w=19,d=17,fence='wall-fence-picket',yard='lawn',gate='front',terrain='stream behind'),
  build=lambda:(house(-.65,-2.,5.95,10.,6.4,.95,0,4),house(-.65,4.2,5.9,13.,6.0,.85,1,4,hip=False),
   chimneys([(-5.4,4.2,9.4),(.64,-.6,10.4)]),pots([(-3,-7.56),(1.68,-7.56)]),
   barrels([(2.87,-7.24),(-4.03,-7.42),(3.3,-2.4)]),porch_vines(),door_vines(),sign(),pilasters(),
   millstones(4.9,-5.6),crates([(-5.3,-5.6,2),(-6.1,-4.9,1)]),corner_vines([(5.6,1.5),(-6.9,1.5)]))),
 'willowshore':dict(  # Talchor lake village · long hall with dormers · blue slate · whitewash · lakeside deck on piles · rowboat
  roof='slate',
  palette={**RIDGE_SLATE,'ffe5bc':'f1ede2','71422c':'4e4039','a26136':'6f6052','ce9154':'9a8a76','707640':'3d5a86','565f30':'34507a','808144':'4a6a96','465025':'2d4466'},
  wear=.7,
  plot=dict(w=18,d=20,fence='wall-fence-rail',yard='shingle',gate='front',terrain='lake shore on the right: deck on piles'),
  build=lambda:(house(-.65,.5,5.95,15.,5.9,.8,0,6),veranda(2.33,1.5,7.,1),
   piles([(5.35,y) for y in (-1.6,.4,2.4,4.4)]),
   chimneys([(.64,5.,9.2)]),pots([(-3,-7.56),(1.68,-7.56)]),
   barrels([(2.87,-7.24),(-4.03,-7.42)]),porch_vines(),door_vines(),sign(),pilasters(),
   rowboat(5.6,-5.4),crates([(-4.6,-5.8,1)]))),
 'haven':dict(  # Palfren sea-port capital · tall narrow warehouse inn · steep blue-grey slate · lime-white · hoist beam · warehouse marks
  roof='slate',
  palette={**RIDGE_SLATE,'ffe5bc':'f1eee6','71422c':'4a3a2c','a26136':'5e4a38','ce9154':'7d6650','3c2120':'2c2420',
   '707640':'5c7c99','565f30':'4d6a85','808144':'6b8aa6','465025':'3f566d',
   'b89982':'6a6560','c9ab8f':'78736d','d7b799':'85807a','e4c7a6':'938d86','b89c8b':'625d58','776455':'6f6a64','645453':'57524d',
   '5a6270':'4e5f70','4e5663':'45556a','646c79':'5a6b7c','555d6a':'4a5a6b'},
  wear=.9,plinth=3,
  plot=dict(w=17,d=18,fence='wall-stone-wall-low',yard='flag',gate='side',terrain='harbour quay in front'),
  build=lambda:(house(-.65,-2.,5.95,10.,9.8,1.25,0,4,hip=False),house(-6.4,1.2,5.4,6.0,8.8,1.1,1,2,hip=False),house(4.6,2.6,5.0,4.6,6.4,1.1,1,2),
   chimneys([(-6.4,2.6,13.2),(.64,1.4,14.4)]),pots([(-3,-7.56)]),
   barrels([(2.87,-7.24),(-4.03,-7.42),(1.18,-7.95)]),door_vines(),sign(),pilasters(),
   hoist(-.65,-7.0,12.2),marks(-6.4,-1.5,0,[(-1.3,2.6,'circle','b23a2a'),(1.4,2.6,'anchor','2f4b78'),(0,5.6,'tri','c9a243')]),
   crates([(-5.4,-5.4,3),(-7.4,-5.2,2),(4.4,-1.4,2)]))),
 'vinehollow':dict(  # Urathal vineyard village · thatched hip roofs · terracotta walls · river-stone plinth · grape pergola · wine jars
  roof='thatch',
  palette={**RIDGE_THATCH,'ffe5bc':'b5603f','71422c':'6b4a2e','a26136':'7d5a3a','ce9154':'a07c55','ac3924':'5a2a3e','ffe0ac':'c9a55a',
   '707640':'5e7a3a','565f30':'4e6a30','808144':'6e8a46','465025':'3f5628',
   'b89982':'8e8a80','c9ab8f':'9a968b','d7b799':'a6a296','e4c7a6':'b2ada1','b89c8b':'86827a','776455':'857f74','645453':'6d675e'},
  wear=.9,plinth=4,
  plot=dict(w=19,d=18,fence='plant-hedge',yard='dry',gate='front',terrain='gentle slope, hot spring steam behind'),
  build=lambda:(house(-.65,-1.5,5.95,11.,6.0,.75,0,4),house(4.9,-3.4,5.6,5.6,5.4,.7,1,2),veranda(-3.65,-1.5,6.,3),
   chimneys([(.64,1.,10.0)]),pots([(-3,-7.56),(1.68,-7.56)]),
   barrels([(2.87,-7.24)]),porch_vines(),door_vines(),pilasters(),cloth_sign(-3.3,-7.05,3.6,'5a2a3e','c9a55a'),
   trellis(-7.6,-6.2,4.2),amphorae([(-4.4,-8.6),(-5.0,-8.6),(-5.6,-8.6),(3.1,-8.3)]))),
 'palasa':dict(  # Urathal river capital · H plan (two rear wings) · three storeys · dark barrel tiles · tall river-stone plinth · granary
  palette={'913e31':'5e2a22','ad5038':'6e3226','b35035':'733428','9d4834':'5a2a21','b85c3d':'7a3a2c','9d4431':'582920','b24c36':'6d3126','96402e':'552720',
   'c3592b':'6a3024','d06735':'763628','e17c41':'7e3c2c','813721':'401c16',
   'ffe5bc':'a9553a','71422c':'5a3d25','a26136':'6b4a2e','ce9154':'8f6a45','ac3924':'5a2a3e','ffe0ac':'c9a55a',
   '707640':'5e7a3a','565f30':'4e6a30','808144':'6e8a46','465025':'3f5628',
   'b89982':'8e8a80','c9ab8f':'9a968b','d7b799':'a6a296','e4c7a6':'b2ada1','b89c8b':'86827a','776455':'857f74','645453':'6d675e'},
  wear=.6,plinth=5,
  plot=dict(w=22,d=20,fence='wall-stone-wall-low',yard='terracotta',gate='front',terrain='river bank, raised against floods'),
  build=lambda:(house(-.65,0.,5.95,14.,9.4,.7,0,6),house(-6.0,4.4,5.4,5.2,6.4,.65,1,2),house(4.7,4.4,5.4,5.2,6.4,.65,1,2),veranda(-6.0,1.7,5.0),
   chimneys([(-6.0,5.0,9.8),(.64,2.0,12.4)]),pots([(-3,-7.56),(1.68,-7.56)]),
   barrels([(2.87,-7.24),(-4.03,-7.42)]),porch_vines(),door_vines(),pilasters(),cloth_sign(-3.3,-7.05,3.6,'5a2a3e','c9a55a'),
   granary(-7.4,-5.0),amphorae([(3.4,-5.0),(3.9,-5.6)]),crates([(5.2,-1.2,2)]))),
 'nirasa':dict(  # Nirtal lake capital (toll port) · low-pitched green-blue shingles · off-white + sea-green trim · balcony deck on piles · toll chain
  roof='plank',
  palette={'8a5a34':'4f6f6a','7a4a2a':'456560','9b6a3f':'5a7a74','85603a':'4a6a66',
   'c3592b':'4a6a66','d06735':'557570','e17c41':'5e7e78','813721':'34504c',
   'ffe5bc':'e4e2d6','71422c':'4f7f7a','a26136':'6e9a8e','ce9154':'8fb3a8','3c2120':'2e3a38',
   '707640':'6e9a8e','565f30':'5e8a7e','808144':'7eaa9e','465025':'4f7a70',
   'b89982':'8c8a72','c9ab8f':'97957c','d7b799':'a2a086','e4c7a6':'adab90','b89c8b':'86846c','776455':'84826c','645453':'6c6a56'},
  wear=.6,plinth=3,
  plot=dict(w=20,d=17,fence='wall-fence-iron',yard='slate',gate='front',terrain='lake edge on the right: balcony deck on piles'),
  build=lambda:(house(-.65,-1.,5.95,12.,9.2,.5,0,6,hip=False),house(5.6,-3.,5.4,6.4,6.2,.5,1,2,hip=False),veranda(8.8,-3.,5.0,1),
   piles([(11.3,y) for y in (-5.2,-3.,-.8)]),
   chimneys([(.64,2.4,11.0)]),pots([(-3,-7.56),(1.68,-7.56)]),
   barrels([(2.87,-7.24),(-4.03,-7.42)]),porch_vines(),door_vines(),pilasters(),
   buoys([(-2.9,-7.4,3.4),(-3.5,-7.4,3.1)]),chainpost([(-6.2,-8.6),(-6.2,-5.4),(-6.2,-2.2)]))),
 'nolasa':dict(  # Noluth caravan capital · wide low T (wings flush at the back) · honey brick + lime-white · low honey tiles · striped awning · pennants
  palette={'913e31':'b9824a','ad5038':'c8955a','b35035':'c48e52','9d4834':'b07a44','b85c3d':'cf9c62','9d4431':'ad7843','b24c36':'c18b50','96402e':'a87340',
   'c3592b':'b07a44','d06735':'bd864d','e17c41':'c99358','813721':'8a5a30',
   'ffe5bc':'ede3cf','71422c':'7a5a3a','a26136':'93704a','ce9154':'b08d62','ac3924':'b23a2a','ffe0ac':'d9822b',
   '707640':'7fa6c2','565f30':'6f96b2','808144':'8fb6d2','465025':'5f86a2',
   'b89982':'b98450','c9ab8f':'c8955a','d7b799':'d2a26a','e4c7a6':'dcae78','b89c8b':'b07c4a','776455':'a8784a','645453':'8e643c'},
  wear=.7,plinth=3,
  plot=dict(w=24,d=17,fence='wall-stone-wall-low',yard='packed-earth',gate='front',terrain='flat grassland, caravan yard in front'),
  build=lambda:(house(-.65,-1.,5.95,12.,5.6,.35,0,6),house(-7.0,2.4,5.6,6.8,4.8,.35,1,3),house(5.7,2.4,5.6,6.8,4.8,.35,1,3),
   veranda(5.7,-.4,6.,0,True),
   chimneys([(.64,1.6,8.0)]),pots([(-3,-7.56),(1.68,-7.56)]),
   barrels([(2.87,-7.24),(-4.03,-7.42)]),door_vines(),pilasters(),cloth_sign(-3.3,-7.05,3.6,'b23a2a','d9822b'),
   pennants([(-9.6,-3.2),(-6.2,-5.6),(9.4,-4.4)]),spare_wheels(-7.2,-1.4),crates([(-4.8,-5.6,2)]))),
 'nulasa':dict(  # Nuleth northern capital · compact square block · very steep dark slate · granite ground floor · dark oiled wood · belfry
  roof='slate',
  palette={**RIDGE_SLATE,'ffe5bc':'84634a','71422c':'45311f','a26136':'5a4030','ce9154':'7a5e48','ac3924':'7a2430',
   '707640':'4a3426','565f30':'3e2c20','808144':'56402e','465025':'33241a',
   'b89982':'767c82','c9ab8f':'7e848a','d7b799':'878d93','e4c7a6':'90969b','b89c8b':'70767c','776455':'7e848a','645453':'62686e',
   '5a6270':'3e444c','4e5663':'363c44','646c79':'464c55','555d6a':'3a4048'},
  wear=1.1,plinth=6,
  plot=dict(w=17,d=15,fence='wall-fence-wood',yard='flag',gate='front',terrain='snowy ground, wind from the north'),
  build=lambda:(house(-.65,-2.5,5.95,9.,7.4,1.45,0,3,hip=False),house(-5.8,1.6,5.0,4.4,7.0,1.4,1,2,hip=False),house(4.5,1.6,5.0,4.4,7.0,1.4,1,2,hip=False),
   chimneys([(-5.8,2.4,12.0),(4.5,2.4,12.0)]),pots([(1.68,-7.56)]),
   barrels([(2.87,-7.24),(-4.03,-7.42)]),door_vines(),pilasters(),plaque(-2.75,-7.08,3.9,'7a2430'),
   belfry(-.65,-.5,11.0),windbreak(-4.6,-8.2,1.9),woodpile(3.6,-5.2,2.2),crates([(-5.6,-5.4,2)]))),
}
RC=RECIPES[RECIPE]
PALETTE=RC.get('palette',{});WEAR=RC.get('wear',1);PLINTH=RC.get('plinth',2);LOG=RC.get('log',False);ROOF=RC.get('roof','tile')
RC['build']()
OUT='' if RECIPE=='fernvale' else 'inn-'+RECIPE+'.'
if OUT:site.update(recipe=RECIPE,plot=RC['plot'])

v=np.array(V,'f');f=np.array(F,'I');c=np.array([list(bytes.fromhex(PALETTE.get(i,i)))+[255] for i in C],'B')
v[:,2]*=1.109
lamps=[(x,y,z*1.109) for x,y,z in lamps]
print(len(v),len(f))
ext=np.linalg.norm(v-[0,0,5],axis=1).max()
# the AO bake covers 16.9 m around (0,0,5); bigger recipes bake on a shrunk copy (same directions, coarser texels)
vb=v if ext<16.9 else ((v-[0,0,5])*(16.5/ext)+[0,0,5]).astype('f')
SNOWPASS or open(OUT+'site.json','w').write(json.dumps(site,indent=2))
import ctypes as ct,io


ao=np.zeros(len(v),'f')
ct.CDLL('./ao.so').bake(len(v),f.size,*[ct.c_void_p(i.ctypes.data) for i in (vb,f,ao)])
uv=np.array(UV,'f')
t=np.floor(uv[:,0]*4)+np.floor(uv[:,1]*2)*4
x,y,z=v.T
# Weathered masonry and clay surfaces with broad areas of patina.
m=(np.sin(x*1.87+y*.73+np.sin(z*1.8))+np.cos(y*2.6-x*.7+z*.65)+np.sin(x*4.5+z*2.37)*.47)/2.47
clay=t==1
a=np.clip((m-.15)*1.28*WEAR,0,.64)[:,None]
c[clay,:3]=np.clip(c[clay,:3]*(1-a[clay]*.59)+np.array([112,100,49])*a[clay]*.51,0,255)
c[t==3,:3]=np.clip(c[t==3,:3]*(.97+.072*m[t==3,None]),0,255)
c[:,:3]=np.clip(c[:,:3]*np.where(t==5,1, (.49+.61*ao)*np.choose(t.astype(int),[1,1.085,1.14,1.082,1.32,1,1.19,1]))[:,None],0,255)
png=open('paint.png','rb').read()
# env AGRENOR_ATLAS = folder name (e.g. 'agrenor-atlas-v1'): reference the shared atlas beside the catalog models instead of
# embedding it (same paint/glow/relief PNGs; saves ~4 MB a model). Unset = embedded, so fernvale stays byte-identical.
import os;ATLAS=os.environ.get('AGRENOR_ATLAS') or None
data=v.tobytes()+c.tobytes()+f.tobytes()+uv.tobytes()
SNOWPASS or open(OUT+'data','wb').write(gzip.compress(data))
SNOWPASS or open(OUT+'meta','w').write(json.dumps([len(v),len(f)*3,lamps]))
v=v[:,[0,2,1]].copy();v[:,2]*=-1
c=np.round(255*(c/255)**2.2).astype('B')
d=v.tobytes()+c.tobytes()+f.tobytes()
g=dict(asset=dict(version='2.0'),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(mesh=0,name='Agrenor | TalChor Inn')],meshes=[dict(primitives=[dict(attributes=dict(POSITION=0,COLOR_0=1),indices=2,material=0)])],materials=[dict(doubleSided=True,pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=1))],buffers=[dict(byteLength=len(d))],bufferViews=[dict(buffer=0,byteOffset=o,byteLength=l) for o,l in [(0,v.nbytes),(v.nbytes,c.nbytes),(16*len(v),f.nbytes)]],accessors=[dict(bufferView=0,componentType=5126,count=len(v),type='VEC3',min=v.min(0).tolist(),max=v.max(0).tolist()),dict(bufferView=1,componentType=5121,count=len(v),type='VEC4',normalized=True),dict(bufferView=2,componentType=5125,count=f.size,type='SCALAR')])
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
g['materials'][0].update(emissiveTexture=dict(index=1),emissiveFactor=[1,.8,.46],normalTexture=dict(index=2,scale=.54))
g['buffers'][0]['byteLength']=len(d)
# Lantern centres in glTF space (X,Y up,Z): hosts and tools/render-glb-iso add warm point lights here.
g['nodes'][0]['extras']={'agrenor':site,'lamps':[[round(x,4),round(z,4),round(-y,4)] for x,y,z in lamps]}
j=json.dumps(g).encode();j+=b' '*(-len(j)%4)
open(OUT+('snow.glb' if SNOWPASS else 'glb') if OUT else 'Hotel-v5.glb','wb').write(struct.pack('<4sIIII',b'glTF',2,28+len(j)+len(d),len(j),0x4e4f534a)+j+struct.pack('<II',len(d),0x004e4942)+d)
