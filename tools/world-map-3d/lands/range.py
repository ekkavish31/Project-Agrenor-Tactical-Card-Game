# v6.6 · Nor'Qrad again: the same height, a far wider foot, ridges that overlap like tiles, no valley that leads through
import sys; sys.path.insert(0,'/tmp/rcs'); sys.path.insert(0,'/tmp/v66')
from common import *; from flow import *; import time,heapq
H0=np.load('/tmp/v66/h0r.npy'); sh=H0.shape; X2=(-99.+2*np.arange(sh[1]))[None,:]*np.ones((sh[0],1)); Z2=(-1779.+2*np.arange(sh[0]))[:,None]*np.ones((1,sh[1]))
sea=H0<.3; big=nd.label(sea)[0]; cnt=np.bincount(big.ravel()); sea=sea&(cnt[big]>400)
dsea=nd.distance_transform_edt(~sea)*2
DH=[(335,-772),(430,-690),(555,-605),(660,-520),(755,-425),(815,-330),(880,-220),(935,-120),(930,-20),(905,80),(882,180),(868,290),(852,390),(868,480),(905,570)]
NU=[(40,-1350),(150,-1235),(238,-1140),(228,-1040),(205,-955),(188,-885)]
def seg(pts,X,Z):
    d=np.full(X.shape,1e9); s=np.zeros(X.shape); sd=np.zeros(X.shape); L=np.r_[0,np.cumsum([np.hypot(b[0]-a[0],b[1]-a[1]) for a,b in zip(pts,pts[1:])])]
    for k in range(len(pts)-1):
        (x1,z1),(x2,z2)=pts[k],pts[k+1]; vx,vz=x2-x1,z2-z1; t=np.clip(((X-x1)*vx+(Z-z1)*vz)/(vx*vx+vz*vz),0,1); q=np.hypot(X-x1-t*vx,Z-z1-t*vz); m=q<d
        d=np.where(m,q,d); s=np.where(m,L[k]+t*(L[k+1]-L[k]),s); sd=np.where(m,np.sign((X-x1)*vz-(Z-z1)*vx),sd)
    return d,s,sd,L[-1]
wx=noise(sh,46,5,5,.6)*34; wz=noise(sh,46,6,5,.6)*34
def smooth(p,n=60):
    from scipy.interpolate import CubicSpline
    p=np.array(p,float); t=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; u=np.linspace(0,t[-1],n); return np.stack([CubicSpline(t,p[:,0])(u),CubicSpline(t,p[:,1])(u)],1),t[-1]
rng=np.random.default_rng(12); up=np.zeros(sh); foot=np.zeros(sh); top=np.zeros(sh); 
for name,p,ww,we,peak in (('D',DH,205,250,lambda s:np.interp(s,[0,90,200,1150,1290,1420,1520],[48,92,104,108,98,66,44])),('N',NU,190,165,lambda s:np.interp(s,[0,130,250,350,520],[84,120,150,124,74]))):
    c,L=smooth(p); d,s,sd,_=seg(p,X2+wx,Z2+wz); d0,s0,sd0,_=seg(p,X2,Z2)
    end=np.minimum(ss(-10,110,s0+20*(d0<1e9)),1 if name=='D' else ss(-10,90,L-s0)); W=np.where(sd>0,ww,we)*(.62+.38*np.clip(end,0,1))*(1+.20*noise(sh,50,31,3))
    # beyond the two ends the distance itself rounds the foot off
    q=d/W; f=ss(1.,.62,q+.10*noise(sh,18,33,4,.6)); foot=np.maximum(foot,f)
    body=.66*np.clip(1-q,0,1)**.8; u=.62*np.exp(-(d/30)**2)
    # spurs leave the crest at a slant, bend outwards and pass behind one another, like tiles, on both sides
    t=np.gradient(c,axis=0); t/=np.hypot(*t.T)[:,None]; nrm=np.stack([-t[:,1],t[:,0]],1)
    for side in(-1,1):
        half=we if side>0 else ww
        for dr in(-1,1):
            pos=rng.uniform(0,50)
            while pos<L-10:
                k=int(pos/L*59); ln=half*rng.uniform(.65,1.05); a=np.linspace(0,1,9)[:,None]; ang=rng.uniform(.5,1.1)
                along=t[k]*dr*np.cos(ang); out=nrm[k]*side*np.sin(ang); r=c[k]+ln*(along*(a*1.15-.35*a**2)+out*(.55*a+.45*a**2))
                dd,s2,_,LL=seg([tuple(v) for v in r],X2+wx,Z2+wz); u=np.maximum(u,rng.uniform(.38,.62)*(1-.55*s2/LL)*np.exp(-(dd/(13+7*s2/LL))**2)); pos+=rng.uniform(55,120)
    u=u+body
    up=np.maximum(up,u*f); w_=np.exp(-d0/60)+1e-9; top=np.where(f>0,np.maximum(top,peak(s0)*(f>0)),top)
# the forest between the two halves stays low and open
gx,gz=272,-818; g=np.hypot(((X2-gx)*.55+(Z2-gz)*.83)/42,((X2-gx)*.83-(Z2-gz)*.55)/400); GAP=ss(1.5,.9,g+.12*noise(sh,20,41,2)); foot*=1-GAP; up*=1-GAP
foot*=np.where(Z2>380,ss(0,5,dsea),ss(3,22,dsea)); up*=np.where(Z2>380,ss(0,12,dsea),ss(3,45,dsea))*(1+.5*noise(sh,16,17,4,.65)).clip(.3,2.2)
base=nd.gaussian_filter(np.minimum(np.where(H0<.3,.6,H0),17),7); act=foot>.02
h=np.where(act,.02*rng.random(sh),-1.).astype(np.float64); K=np.full(sh,.05)*np.exp(.45*noise(sh,22,8,2)); rain=np.full(sh,4.); t0=time.time()
for it in range(75):
    rec,order,_=fill_receivers(h,~act); A=accum(rec,order,rain); h=step(h,rec,order,A,up.astype(np.float64)*act,K,1.0,sh[1],.42)
    if it%3==0: h=np.where(act,h+.05*nd.laplace(np.where(act,h,0)),-1.)
print('erosion',round(time.time()-t0),'s'); h=np.maximum(h,0)
env=nd.maximum_filter(h,31); env=nd.gaussian_filter(env,16); d1=np.minimum(seg(DH,X2,Z2)[0],seg(NU,X2,Z2)[0])
# height scale is read on the crest and carried out to the sides
idx=nd.distance_transform_edt(d1>4,return_distances=False,return_indices=True); sc=nd.gaussian_filter(env[idx[0],idx[1]],10); rel=np.clip(h/sc,0,1.12)
tp=nd.gaussian_filter(np.maximum(top,20),14); R=base+(tp-base)*np.where(rel>.8,.8+.2*np.tanh((rel-.8)/.2),rel)**.84
np.savez('/tmp/v66/range0.npz',R=R,foot=foot,rel=rel,base=base,sea=sea,GAP=GAP,A=A.reshape(sh),d1=d1)
wF=ss(0,.6,foot); S=H0*(1-wF)+R*wF
# lowest way through, west plain to east plain (the gap closed off)
def lowpass(S,block):
    best=np.full(sh,1e9); hp=[]; a=(int((300+99)/2)); 
    zi=lambda z:int((z+1779)/2); st=(zi(-100),int((450+99)/2)); en=(zi(-100),int((1250+99)/2)); best[st]=S[st]; hp=[(S[st],st)]; par={}
    while hp:
        v,(y,x)=heapq.heappop(hp)
        if (y,x)==en: break
        if v>best[y,x]: continue
        for dy,dx in((1,0),(-1,0),(0,1),(0,-1)):
            yy,xx=y+dy,x+dx
            if 0<=yy<sh[0] and 0<=xx<sh[1] and not block[yy,xx]:
                n=max(v,S[yy,xx])
                if n<best[yy,xx]: best[yy,xx]=n; par[(yy,xx)]=(y,x); heapq.heappush(hp,(n,(yy,xx)))
    y,x=en; m=(0,0,0)
    while (y,x)!=st:
        if S[y,x]>m[0]: m=(round(float(S[y,x]),1),-99+2*x,-1779+2*y)
        y,x=par[(y,x)]
    return m
bl=sea|(GAP>.05)|(Z2<-800)|(Z2>540)
print('lowest pass new',lowpass(S,bl),'old',lowpass(H0,bl)); print('max',S.max(),H0.max())
gy,gx_=np.gradient(S,2.); shd=np.clip(.62+(gx_*.6+gy*.65)*.45,.1,1.3)
im=np.where(S>.3,shd*(90+S*1.0),20).clip(0,255).astype(np.uint8); gy,gx_=np.gradient(H0,2.); im0=np.where(H0>.3,np.clip(.62+(gx_*.6+gy*.65)*.45,.1,1.3)*(90+H0),20).clip(0,255).astype(np.uint8)
Image.fromarray(np.hstack([im0,im])).save('/tmp/v66/rel.png')
