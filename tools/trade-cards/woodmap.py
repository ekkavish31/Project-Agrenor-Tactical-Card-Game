"""v98.1815 · the surfaces of the market stall (stall.cjs lays them on the 3D stall): wood with grain and knots, worn linen, wool, hide.
  python3 tools/trade-cards/woodmap.py <out>"""
import sys,numpy as np
from PIL import Image
O=sys.argv[1].rstrip('/')+'/'
def up(r,w,h,nx,ny):return np.array(Image.fromarray((r.random((ny,nx))*255).astype('uint8')).resize((w,h),3)).astype(float)/255-.5
def fbm(r,w,h,nx,ny,o=4):return sum(up(r,w,h,min(w,nx*2**i),min(h,ny*2**i))/1.7**i for i in range(o))
def save(a,n):Image.fromarray(a.clip(0,255).astype('uint8')).save(O+n)
def wood(seed,w=2048,h=256):
  r=np.random.default_rng(seed);y,x=np.mgrid[0:h,0:w].astype(float);v=y/h*9+fbm(r,w,h,5,2)*2.6
  knot=np.zeros((h,w))
  for _ in range(r.integers(1,4)):
    cx,cy=r.uniform(80,w-80),r.uniform(30,h-30);d=np.hypot((x-cx)/3.2,y-cy);s=r.uniform(7,13);v+=np.sign(y-cy)*2.2*np.exp(-d/(s*2.2));knot+=np.exp(-(d/s)**2.2)
  ring=(v*2.3)%1;ring=np.where(ring<.8,ring/.8,(1-ring)/.2);fib=fbm(r,w,h,60,128,2);g=.62+.26*ring+.22*fib+.30*fbm(r,w,h,9,3)
  crack=np.exp(-((fbm(r,w,h,7,5,3)-.02)/.012)**2)*(fbm(r,w,h,6,4,2)>.16);g=g*(1-.62*knot.clip(0,1))*(1-.55*crack)
  c=np.array([66,45,32.])*(1-g[...,None])+np.array([150,116,84.])*g[...,None];wear=(fbm(r,w,h,12,4)*1.5).clip(0,.5)[...,None];c=c*(1-wear)+np.array([138,120,98.])*wear*(.55+.5*g[...,None]);return c,g
for i in range(7):c,g=wood(i+1);save(c,f'wood{i}.png');save(np.repeat(g[...,None]*200,3,2),f'woodh{i}.png')
def cloth(n,base,seed,stripes=None,band=None,w=1400,h=760,thread=3.1):
  r=np.random.default_rng(seed);y,x=np.mgrid[0:h,0:w].astype(float);t=.5+.5*np.sin(x*6.283/thread)*np.sign(np.sin(y*3.1416/thread));o=np.ones((h,w,3))*np.array(base,float)
  if stripes:
    u=(x+fbm(r,w,h,20,3)*7)/w*stripes[1];o[(u.astype(int)%2)==0]=stripes[0]
  if band:
    d=np.minimum(np.minimum(x,w-x),np.minimum(y,h-y))+fbm(r,w,h,40,30)*4;u=np.where(np.minimum(x,w-x)<np.minimum(y,h-y),y,x)
    for a,b in band[1]:o[(d>a)&(d<b)]=band[0]
    z=(d>22)&(d<48)&(np.abs((u%38)-19)+np.abs(d-35)<11);o[z]=band[0]
  o*=(.80+.20*t+fbm(r,w,h,6,4)*.34+fbm(r,w,h,160,90,2)*.16)[...,None];st=(fbm(r,w,h,5,3,5)-.13).clip(0,.3)[...,None];o*=1-st*.9;save(o,n+'.png')
cloth('linen',(150,138,114),21,((104,62,50),16));cloth('wool',(74,52,50),22,None,((150,122,82),((11,17),(54,58))))
def hide(w=2048,h=420):
  r=np.random.default_rng(31);a=fbm(r,w,h,150,32,3);o=np.array([82,58,42.])*(1+a[...,None]*.34+fbm(r,w,h,9,3)[...,None]*.5);cr=np.exp(-(fbm(r,w,h,16,6,4)/.014)**2);o*=(1-.22*cr)[...,None];save(o,'hide.png')
hide()
