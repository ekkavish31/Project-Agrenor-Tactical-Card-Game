import numpy as np, heapq
from numba import njit
@njit(cache=True)
def fill_receivers(h,sea):
    # priority flood from the sea: every land cell gets a receiver, an order and a filled height
    H,W=h.shape; N=H*W; rec=np.full(N,-1,np.int64); done=np.zeros(N,np.bool_); order=np.empty(N,np.int64); f=h.copy().ravel(); no=0
    hp=[(0.0,0)]; hp.pop()
    for i in range(N):
        if sea.flat[i]:
            done[i]=True
            y=i//W;x=i%W; b=False
            for dy in(-1,0,1):
                for dx in(-1,0,1):
                    yy=y+dy;xx=x+dx
                    if 0<=yy<H and 0<=xx<W and not sea[yy,xx]: b=True
            if b: heapq.heappush(hp,(f[i],i))
    while len(hp):
        z,i=heapq.heappop(hp); y=i//W;x=i%W; order[no]=i;no+=1
        for dy in(-1,0,1):
            for dx in(-1,0,1):
                yy=y+dy;xx=x+dx
                if 0<=yy<H and 0<=xx<W:
                    j=yy*W+xx
                    if not done[j]:
                        done[j]=True; rec[j]=i
                        if f[j]<=z: f[j]=z+1e-4
                        heapq.heappush(hp,(f[j],j))
    # steepest receiver on the filled surface
    for i in range(N):
        if rec[i]<0: continue
        y=i//W;x=i%W;b=0.;r=rec[i]
        for dy in(-1,0,1):
            for dx in(-1,0,1):
                yy=y+dy;xx=x+dx
                if (dy or dx) and 0<=yy<H and 0<=xx<W:
                    j=yy*W+xx; s=(f[i]-f[j])/np.sqrt(dy*dy+dx*dx)
                    if s>b: b=s;r=j
        rec[i]=r
    o=order[:no]
    return rec,o[np.argsort(f[o])],f.reshape(H,W)
@njit(cache=True)
def accum(rec,order,rain):
    a=rain.copy().ravel()
    for k in range(len(order)-1,-1,-1):
        i=order[k]
        if rec[i]>=0: a[rec[i]]+=a[i]
    return a
@njit(cache=True)
def step(h,rec,order,a,up,K,dt,W,m):
    f=h.ravel()
    for i in order:
        r=rec[i]
        if r<0: continue
        d=1.0 if (abs(i-r)==1 or abs(i-r)==W) else 1.4142
        c=K.flat[i]*dt*a[i]**m/d
        f[i]=(f[i]+up.flat[i]*dt+c*f[r])/(1+c)
    return f.reshape(h.shape)
