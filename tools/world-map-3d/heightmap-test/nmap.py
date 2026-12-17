import sys, time
sys.path.insert(0,'/tmp/wmtools')
from ph import *
from erode import *
T0=time.time()
h=np.load('/tmp/nz/h.npy'); KM=1.15387
# 2x finer: cubic upsample, a little noise on the mountains, then erosion at 0.58 km carves the small gullies and spurs
h2=nd.zoom(h,2,order=3); K2=KM/2
H2,W2=h2.shape
mt=np.clip(h2-3,0,None)
rng=np.random.default_rng(3)
nz=(nd.gaussian_filter(rng.random((H2,W2)),1.2)-0.5)*4*ss(4,14,mt)
sea=h2<-0.2
h2=np.where(sea,h2,h2+nz)
print('setup',time.time()-T0)
h2=erode(h2,K2,mt*0.0015,~sea,iters=45,K=0.05,m=0.5,diff=0.06,fixed=sea)
print('eroded',time.time()-T0)
np.save('/tmp/nz/h2.npy',h2)
gy,gx=np.gradient(h2,K2)
n=np.dstack([-gx,np.ones_like(h2),-gy]); n/=np.linalg.norm(n,axis=-1,keepdims=True)   # x, y(up), z(south)
rgb=((n*0.5+0.5)*255).round().astype(np.uint8)
Image.fromarray(rgb).save('/tmp/nz/normal.png')
Image.fromarray(rgb).save('/tmp/nz/normal.webp',quality=85)
import os; print('done',time.time()-T0, os.path.getsize('/tmp/nz/normal.webp'))
