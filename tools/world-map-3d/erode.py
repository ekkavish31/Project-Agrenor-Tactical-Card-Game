import numpy as np
from scipy import ndimage as nd
D8=[(-1,-1),(-1,0),(-1,1),(0,-1),(0,1),(1,-1),(1,0),(1,1)]
def receivers(h, KM):
    H,W=h.shape; best=np.zeros_like(h); rec=np.arange(H*W).reshape(H,W); dist=np.full(h.shape,KM,np.float32)
    hp=np.pad(h,1,mode='edge'); idx=np.pad(np.arange(H*W).reshape(H,W),1,mode='edge')
    for dy,dx in D8:
        d=KM*(1.4142 if dy and dx else 1.0)
        nb=hp[1+dy:1+dy+H,1+dx:1+dx+W]; s=(h-nb)/d
        m=s>best; best=np.where(m,s,best); rec=np.where(m,idx[1+dy:1+dy+H,1+dx:1+dx+W],rec); dist=np.where(m,d,dist)
    return rec.ravel(), best.ravel(), dist.ravel()
def accumulate(rec, w):
    n=rec.size; A=w.astype(np.float64).copy()
    self_=rec==np.arange(n)
    donors=np.bincount(rec[~self_],minlength=n)
    act=np.nonzero((donors==0)&~self_)[0]
    while act.size:
        r=rec[act]; np.add.at(A,r,A[act])
        np.subtract.at(donors,r,1)
        cand=np.unique(r); act=cand[(donors[cand]==0)&~self_[cand]]
    return A
def erode(h, KM, uplift, land, iters=60, K=0.0025, m=0.5, dt=1.0, diff=0.08, fixed=None):
    """stream-power incision + hillslope diffusion; uplift keeps the ranges standing while valleys and spurs carve in"""
    h=h.astype(np.float64).copy(); H,W=h.shape
    fx=(~land) if fixed is None else fixed
    for it in range(iters):
        rec,S,dist=receivers(h,KM)
        A=accumulate(rec,np.where(land.ravel(),KM*KM,0.))
        e=K*dt*np.power(A,m)*S
        hr=h.ravel(); hmin=hr[rec]
        hn=hr-np.minimum(e, np.maximum(hr-hmin-1e-3,0))
        hn=hn.reshape(H,W)+uplift*dt
        lap=nd.laplace(hn)
        hn=hn+diff*lap
        h=np.where(fx,h,hn)
    return h
