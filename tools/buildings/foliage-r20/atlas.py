"""Leaf atlas of the towns at R20 (25 Dec 2026):  python3 tools/buildings/foliage-r20/atlas.py <folder with the cells of bake.cjs>
Writes assets/village-town/3d-r18/r18-atlas/foliage.webp: the photographed cells and carved bark go in, every other cell (the oak, round and bush
leaves, flowers, grass: approved on 21–23 Dec) stays as it is. Bark is a height picture (stretched plates with grooves, tiling both ways) lit from the
upper left. Needs numpy, scipy and Pillow. Layout of the atlas: tools/buildings/foliage_atlas.py."""
import sys,os
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../assets/village-town/3d-r18/r18-atlas/foliage.webp')
CELL={'autumn':2,'blossom':3,'pine-needles':4,'fir-needles':5,'willow':6,'snow-needles':7,'maple':8,'birch':9,'apple':10,'reeds':12,'grass':15,'cypress':13,'pine-paint':26,'fir-paint':27}
W,H=256,1024
yy,xx=np.mgrid[0:H,0:W].astype(float)
def noise(nx,ny,seed,oct=3):
 """smooth noise, tiles both ways, −1…1"""
 r=np.random.default_rng(seed);out=np.zeros((H,W));amp=1.
 for o in range(oct):
  gx,gy=nx*2**o,ny*2**o;g=r.uniform(-1,1,(gy,gx));u,v=xx/W*gx,yy/H*gy;i,j=u.astype(int),v.astype(int);a,b=u-i,v-j;a=a*a*(3-2*a);b=b*b*(3-2*b)
  q=lambda y,x:g[y%gy,x%gx];out+=amp*((q(j,i)*(1-a)+q(j,i+1)*a)*(1-b)+(q(j+1,i)*(1-a)+q(j+1,i+1)*a)*b);amp*=.5
 return out/1.5
def plates(nx,ny,seed,wob=.5,groove=.16):
 """long plates of bark: 0 in the groove … 1 on the plate"""
 r=np.random.default_rng(seed);P=np.array([((i+.5*(j%2)+r.uniform(-.32,.32))/nx,(j+r.uniform(-.4,.4))/ny) for j in range(ny) for i in range(nx)])%1
 pts=np.concatenate([P+[a,b] for a in(-1,0,1) for b in(-1,0,1)]);k=np.array([nx,ny],float)
 u=xx/W+wob*noise(3,5,seed+1)/nx;v=yy/H+wob*noise(4,6,seed+2)/ny*.6
 d,_=cKDTree(pts*k).query(np.stack([u*k[0],v*k[1]],-1).reshape(-1,2),k=2);e=(d[:,1]-d[:,0]).reshape(H,W);return 1-np.exp(-(e/groove)**1.6)
def light(h,deep,mid,high,relief=9.,moss=0.,seed=0):
 wrap=lambda a,s:gaussian_filter(a,s,mode='wrap');h=wrap(h,.8)
 gx=(np.roll(h,-1,1)-np.roll(h,1,1))/2*relief;gy=(np.roll(h,-1,0)-np.roll(h,1,0))/2*relief;n=1/np.sqrt(1+gx*gx+gy*gy)
 s=(gx*.5+gy*.45+.74)*n;ao=np.clip(1+(h-wrap(h,9))*.9,.35,1.15);t=np.clip(wrap(h,2),0,1)[...,None]
 c=np.where(t<.5,np.array(deep)+(np.array(mid)-deep)*t*2,np.array(mid)+(np.array(high)-mid)*(t*2-1));c=c*(1+.10*noise(5,9,seed+9))[...,None]
 if moss:m=np.clip(noise(3,5,seed+20)*2.2-.75,0,1)[...,None]*moss;c=c*(1-m)+np.array([128,140,82])*m
 k=np.clip(.3+s*.82,.3,1.25)*ao;return np.clip(c*(k[...,None]*np.array([1.06,1.0,.9])+(1-k[...,None])*np.array([.05,.08,.13])),0,255)
def bark(name):
 f=noise(24,20,77)*.09
 if name=='oak':return light(plates(6,7,1)*(.82+.18*noise(9,14,3))+f,(74,54,40),(120,92,66),(150,120,88),8,.45,1)
 if name=='pine':return light(plates(5,8,11,.7,.17)*(.8+.25*noise(8,18,5))+f,(98,56,40),(150,88,58),(188,124,84),8,.12,2)
 if name=='willow':return light(plates(7,7,21,.8,.2)*(.85+.2*noise(8,10,7))+f,(76,68,52),(120,108,82),(154,142,110),8,.5,3)
 if name=='dead':return light(plates(9,4,31,.9,.14)*(.8+.3*noise(10,6,8))+f,(78,74,68),(152,146,134),(190,184,170),6,.1,4)
 if name=='maple':return light(.62+.3*noise(5,12,41)+f*.8,(98,92,82),(138,130,118),(172,166,152),5,.4,5)
 if name=='cypress':return light(plates(9,3,51,1.1,.18)*(.8+.3*noise(12,5,9))+f,(98,58,42),(146,88,60),(180,122,86),7,.1,6)
 if name=='birch':
  r=np.random.default_rng(61);h=.72+.14*noise(3,16,62)+f*.5;mark=np.zeros((H,W))
  for i in range(80):
   x,y,l,t=r.uniform(0,W),r.uniform(0,H),r.uniform(12,54),r.uniform(1.4,3.6);dx=(xx-x+W/2)%W-W/2;dy=(yy-y+H/2)%H-H/2-dx*dx*.0012;mark=np.maximum(mark,np.clip(1.6-np.hypot(dx/l,dy/t)*1.5,0,1)*r.uniform(.45,1))
  for i in range(7):   # old branch scars, dark and split
   x,y,q=r.uniform(0,W),(i+r.uniform(.2,.8))/7*H,r.uniform(12,20);dx=(xx-x+W/2)%W-W/2;dy=(yy-y+H/2)%H-H/2+abs(dx)*.35;mark=np.maximum(mark,np.clip(1.7-np.hypot(dx/q/1.5,dy/q*1.5)*1.4+noise(12,24,63+i)*.4,0,1))
  c=light(h-mark*.35,(150,140,126),(218,212,198),(242,238,228),7,.18,7);m=mark[...,None]*.86;return c*(1-m)+np.array([52,46,42])*m
if __name__=='__main__':
 d=sys.argv[1];im=np.asarray(Image.open(OUT).convert('RGBA')).copy()
 for n,c in CELL.items():
  a=np.asarray(Image.open(f'{d}/{n}.png').convert('RGBA'));y,x=c//4*512,c%4*512;im[y:y+512,x:x+512]=a
 for i,n in enumerate(['oak','pine','willow','dead','birch','maple','cypress']):im[2048:3072,i*256:i*256+256,:3]=bark(n);im[2048:3072,i*256:i*256+256,3]=255
 Image.fromarray(im).save(OUT,quality=90,alpha_quality=95,method=5);print(os.path.getsize(OUT))
