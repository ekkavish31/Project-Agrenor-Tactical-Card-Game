import sys; sys.path.insert(0,'/tmp/rcs'); sys.path.insert(0,'/tmp/v66')
from common import *; from flow import *; import time
from scipy.ndimage import map_coordinates
VOLC=[(-136,1123,84,46),(160,925,105,56),(792,990,55,30)]
C=lambda x,y:(x*1.849-1319,y*1.849+282)     # from the crop picture to km
U=np.asarray(Image.open('/tmp/rc/U.png')).astype(np.float32)
j0,j1=int((350-Z0)/KM),int((1700-Z0)/KM); i0,i1=int((-1300-X0)/KM),int((1350-X0)/KM)
a=U[j0:j1,i0:i1]; H_,W_=a.shape[:2]
Xs=(X0+(np.arange(i0,i1)+.5)*KM)[None,:]*np.ones((H_,1),np.float32); Zs=(Z0+(np.arange(j0,j1)+.5)*KM)[:,None]*np.ones((1,W_),np.float32)
hg=np.load('/tmp/v58/hg.npy').astype(np.float32)
samp=lambda h:map_coordinates(h,[(Zs+2088)/3-.5,(Xs+3336)/3-.5],order=1)
water=(a[...,2]>a[...,0]+25)&(a[...,2]>a[...,1]+5)
lab,n=nd.label(water); sea=np.isin(lab,[k for k in range(1,n+1) if (lab==k).sum()>6000]) if n<4000 else water
sea=nd.gaussian_filter(sea.astype(np.float32),1.6)>.5
# which land is the southern realm
brown=((a[...,0]>a[...,1]+6)&(a[...,0]>a[...,2]+14)&~water).astype(np.float32)
bm=nd.binary_fill_holes(nd.gaussian_filter(brown,6)>.22)
cx=(Xs+1319)/1.849; cy=(Zs-282)/1.849
other=((cx<655)&(cy<165))|((cx>1075)&(cy<190))
realm=nd.gaussian_filter((bm&~other).astype(np.float32),6)*ss(-1090,-1040,Xs)*ss(415,470,Zs+14*noise(a.shape[:2],30,3,3)); realm=np.clip(realm*1.5,0,1)
land=~sea
# ---------------- shape of the land at 2 km
f=2; sc=slice(None,None,f); L2=land[sc,sc]; X2,Z2=Xs[sc,sc],Zs[sc,sc]; sh=L2.shape; km2=KM*f
wx=noise(sh,36,5,4,.6)*26; wz=noise(sh,36,6,4,.6)*26
def seg(pts,X,Z):
    d=np.full(X.shape,1e9,np.float32); s=np.zeros(X.shape,np.float32); m=len(pts)-1
    for k in range(m):
        (x1,z1),(x2,z2)=pts[k],pts[k+1]; vx,vz=x2-x1,z2-z1; t=np.clip(((X-x1)*vx+(Z-z1)*vz)/(vx*vx+vz*vz),0,1)
        q=np.hypot(X-x1-t*vx,Z-z1-t*vz); s=np.where(q<d,(k+t)/m,s); d=np.minimum(d,q)
    return d,s
P=lambda *q:[C(*p) for p in q]
RANGES=[(P((905,255),(872,285),(835,310),(800,345)),24,.8),              # spine: north volcano - Va-Kor
        (P((800,345),(842,382),(905,405),(955,440),(1000,490)),30,1.0),              # spine: Va-Kor - south-east cape
        (P((735,318),(660,322),(590,300),(520,300),(455,335),(395,352),(330,392)),26,.85), # the western wall
        (P((520,440),(585,425),(640,455),(700,462),(745,492),(778,535)),24,.8),                 # southern coast hills
        (P((945,150),(985,185),(1000,215)),18,.32),(P((575,235),(640,205),(700,180)),20,.5),
        (P((1120,395),(1160,440),(1150,500)),22,.6)]
up=np.full(sh,.16,np.float32)+.22*np.clip(noise(sh,20,71,3,.6)+.2,0,3); 
for pts,w,s in RANGES:
    d,_=seg(pts,X2+wx,Z2+wz); up+=s*np.exp(-(d/w)**2)*1.0+s*.35*np.exp(-(d/(w*2.6))**2)
up*=np.clip(1+.55*noise(sh,14,17,3,.6),.25,2.2); up+=.10*np.clip(noise(sh,30,18,3),0,3)
BAS=[(C(850,195),80,55,.9),(C(560,360),70,30,.5),(C(935,262),95,50,.9),(C(655,250),95,40,.8),(C(330,440),130,45,.5)]
for (bx,bz),rx,rz,s in BAS: up*=1-s*np.exp(-((X2+wx-bx)/rx)**2-((Z2+wz-bz)/rz)**2)
rng=np.random.default_rng(3); h=np.where(L2,.6+rng.random(sh)*.5,-1.).astype(np.float64)
K=np.full(sh,.05)*np.exp(.5*noise(sh,25,8,2)); rain=np.ones(sh)*km2*km2
t0=time.time()
for it in range(90):
    rec,order,_=fill_receivers(h,~L2); A=accum(rec,order,rain); h=step(h,rec,order,A,up.astype(np.float64)*L2,K,1.0,sh[1],.42)
    if it%3==0: h=np.where(L2,h+.06*nd.laplace(np.where(L2,h,0)),-1.)
print('erosion',time.time()-t0,np.percentile(h[L2],[5,50,90,99,100]))
hs=h/np.percentile(h[L2],99.5)*34; din=nd.distance_transform_edt(L2)*km2
hs=np.where(L2,hs+5.5*ss(1,9,din)*1.0,-1)      # high coast: cliffs
# volcanoes for the look and for the way lava runs
def cone(X,Z):
    o=np.zeros(X.shape,np.float32)
    for vx,vz,vr,vh in VOLC:
        d=np.hypot(X-vx,Z-vz); R=.75*vr; t=np.clip(1-d/R,0,1); o+=vh*.85*(.7*t**2.3+.3*t)-vh*.16*ss(.07*vr,0,d)*(d<R)
    return o
# Va-Kor stands inside an old caldera: a ring wall with a low moat
d=np.hypot(X2+wx*.5-160,Z2+wz*.5-925); hs=np.where(L2,hs*(1-.75*ss(95,70,d))+7*np.exp(-((d-98)/9)**2)*ss(-.4,.5,noise(sh,30,13,2)+.7),hs)
tot=hs+cone(X2,Z2)
rec,order,fl=fill_receivers(tot.astype(np.float64),~L2); A=accum(rec,order,rain)
np.savez('/tmp/v66/s2k.npz',hs=hs,A=A.reshape(sh),rec=rec,fl=fl,L2=L2)
up1=lambda q,o=1:nd.zoom(q.astype(np.float32),(H_/sh[0],W_/sh[1]),order=o)[:H_,:W_]
np.savez('/tmp/v66/sbase.npz',land=land,realm=realm,water=water,other=other&bm,box=[j0,j1,i0,i1])
im=np.clip(hs/45,0,1); gy,gx=np.gradient(tot); shd=np.clip(.6+(gx*.6+gy*.65)*.35,0,1.3)
Image.fromarray(np.clip(np.where(L2,shd*170,30),0,255).astype(np.uint8)).save('/tmp/v66/rel.jpg')
