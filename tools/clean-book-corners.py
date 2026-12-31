"""Take the leaf ornaments out of the open-book pictures (creator 31 Dec 2026). usage: clean-book-corners.py <ui folder> <out folder>
Each box is clean paper + one ornament: the ornament is found as what differs from the paper, then filled with the paper's own soft shading and the grain of the paper beside it."""
import sys
from PIL import Image,ImageFilter
import numpy as np
U,O=sys.argv[1],sys.argv[2]
# box x0,y0,x1,y1 · dx,dy = where the clean grain is taken from
B={'cardbook3-open':[((222,139,447,332),(250,60)),((218,1385,447,1622),(260,-60)),((2888,1385,3127,1622),(-280,-60))],
'cardbook-open':[((127,64,222,147),(120,30)),((1558,64,1650,150),(-120,30)),((130,644,243,756),(130,-30)),((1533,644,1643,756),(-130,-30))],
'grimoire-open':[((1277,57,1393,157),(-150,10)),((1267,537,1388,640),(-140,-20))]}
def bl(a,r):
  n=int(r*2.5)+1;g=np.exp(-.5*(np.arange(-n,n+1)/r)**2);g/=g.sum()
  for ax in(0,1):
    a=np.apply_along_axis(lambda v:np.convolve(np.pad(v,n,mode='edge'),g,'valid'),ax,a)
  return a.astype(np.float32)
def run(n):
  im=Image.open(f'{U}/{n}.webp').convert('RGBA');A=np.asarray(im).astype(np.float32).copy();rgb=A[...,:3];k=im.width/1672
  for (x0,y0,x1,y1),(dx,dy) in B[n]:
    e=int(9*k);x0-=e;y0-=e;x1+=e;y1+=e
    P=rgb[y0:y1,x0:x1].copy();G=rgb[y0+dy:y1+dy,x0+dx:x1+dx]
    med=np.median(P.reshape(-1,3),0);d=np.abs(P-med).max(2);m=(d>20).astype(np.float32);I=np.zeros_like(m);I[e:-e,e:-e]=1;m*=I
    m=np.asarray(Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(int(5*k)|1))).astype(np.float32)/255
    w=(1-m)*(d<26);r=9*k;num=np.zeros_like(P);den=np.zeros(P.shape[:2],np.float32)
    for q in(r,r*2,r*4,r*8):
      a=bl(P*w[...,None],q);b=bl(w[...,None],q)[...,0];g=(den<.12);num[g]=a[g];den[g]=np.maximum(b[g],1e-6) if q==r*8 else b[g]
    low=num/np.maximum(den,1e-6)[...,None];low=bl(low,3*k);S=bl(P*w[...,None],1.5*k)/np.maximum(bl(w[...,None],1.5*k),1e-3);keep=(m<.5)[...,None]
    Z=np.where(keep,np.where(w[...,None]>0,S,P),low)   # soft paper outside, first guess inside; then let the shades of the rim flow in
    for _ in range(1500):Z[1:-1,1:-1]=np.where(keep[1:-1,1:-1],Z[1:-1,1:-1],(Z[:-2,1:-1]+Z[2:,1:-1]+Z[1:-1,:-2]+Z[1:-1,2:])/4)
    low=Z;hi=G-bl(G,6*k);f=np.asarray(Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.6*k))).astype(np.float32)/255
    rgb[y0:y1,x0:x1]=P*(1-f[...,None])+(low+np.clip(hi,-14,14))*f[...,None];print(n,(x0,y0),round(float(m.mean()),2))
  A[...,:3]=np.clip(rgb,0,255);r=Image.fromarray(A.astype(np.uint8),'RGBA');r.save(f'{O}/{n}.webp',quality=90,alpha_quality=100,method=6);return im,r
if __name__=='__main__':
  for n in B:run(n)
