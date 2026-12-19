import os,sys; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,os.path.dirname(HERE))
WORK=os.environ.get('WORK','/tmp/wmt')
from ph import *
d=np.load(WORK+'/tile.npz'); hb=d['hb']; h2=d['h2']; hdh=d['hdh']; wHD=d['wHD']
N=hb.shape[0]
before=hb*(1-wHD)+hdh*wHD
up2=lambda a: nd.zoom(a,2,order=1)
after=h2*(1-up2(wHD))+up2(hdh)*up2(wHD)
before2=nd.zoom(before,2,order=3)
for name,a in [('before',before2),('after',after)]:
    a=a.astype(np.float32); a.tofile(WORK+'/'+name+'.f32')
    K=1.15/2; gy,gx=np.gradient(a*0.1*2,K)  # km, x2 exaggeration
    n=np.dstack([-gx,np.ones_like(a),-gy]); n/=np.linalg.norm(n,axis=-1,keepdims=True)
    print(name,a.shape,a.min(),a.max())
