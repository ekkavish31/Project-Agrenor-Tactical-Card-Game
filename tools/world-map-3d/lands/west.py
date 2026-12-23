import sys; sys.path.insert(0,'/tmp/rcs')
from common import *
TREE=(-2859.5,-90.7)
h2=np.load('/tmp/rc/hg2.npy'); gk=3.
lab,n=nd.label(h2>-0.5); sizes=nd.sum(np.ones_like(h2),lab,range(1,n+1)); cont=lab==(1+int(np.argmax(sizes)))
# tile grid 1.5 km
TK=1.5; TX0,TZ0,TX1,TZ1=-3336.,-1150.,-860.,1650.
TW,TH=int((TX1-TX0)/TK),int((TZ1-TZ0)/TK)
tz=(TZ0+(np.arange(TH)+.5)*TK)[:,None]*np.ones((1,TW),np.float32); tx=(TX0+(np.arange(TW)+.5)*TK)[None,:]*np.ones((TH,1),np.float32)
ci=(tx+3336)/gk-0.5; cj=(tz+2088)/gk-0.5
H0=nd.map_coordinates(h2,[cj,ci],order=3)
C0=nd.map_coordinates(cont.astype(np.float32),[cj,ci],order=1)
land0=(H0>-0.5)&(C0<0.5)
s=lambda km: km/TK
sd=np.where(land0,nd.distance_transform_edt(land0),-nd.distance_transform_edt(~land0))*TK
sdS=nd.gaussian_filter(sd,s(3))
def warpn(sc,seed,amp,oct=3):
    n_=noise(sd.shape,s(sc),seed,oct)
    wx=noise(sd.shape,s(sc*2),seed+1,2)*s(sc*0.6); wz=noise(sd.shape,s(sc*2),seed+2,2)*s(sc*0.6)
    jj,ii=np.mgrid[0:TH,0:TW].astype(np.float32)
    return nd.map_coordinates(n_,[jj+wz,ii+wx],order=1,mode='reflect')*amp
sdn=sdS+warpn(28,101,5.5)+warpn(9,111,2.2)+warpn(3.2,121,0.9,2)+1.0
# the World Tree island: a broad round island far west
dT=np.hypot(tx-TREE[0],tz-TREE[1])
dTe=np.hypot((tx-TREE[0])*0.85,(tz-TREE[1])*1.18)
sdT=(112-dTe)+warpn(26,131,24)+warpn(8,141,7)+warpn(3,145,2,2)
sdn=np.maximum(sdn,sdT)
# v6.6 · a string of small islands from the archipelago to the World Tree island: three loose, winding lines that thin out and swell
rc=np.random.default_rng(66); CH=[]
for (x0,z0),(x1,z1),bow,m in (((-2330,-250),(-2735,-150),-70,11),((-2320,60),(-2740,-70),45,12),((-2340,330),(-2790,40),110,11)):
    for k in range(m):
        a=(k+rc.uniform(.1,.9))/m; CH.append((x0+(x1-x0)*a+rc.normal()*12,z0+(z1-z0)*a+bow*np.sin(3.1416*a)+rc.normal()*20,rc.choice([5,7,9,13,18],p=[.25,.28,.22,.16,.09])))
nA=warpn(16,161,5)+warpn(5,171,2)
for cx,cz,rr in CH:
    if np.hypot(cx-TREE[0],cz-TREE[1])<128: continue
    th=rc.uniform(0,3.14); ex=rc.uniform(1.0,1.9); u=(tx-cx)*np.cos(th)+(tz-cz)*np.sin(th); v=-(tx-cx)*np.sin(th)+(tz-cz)*np.cos(th)
    sdn=np.maximum(sdn,rr-np.hypot(u/ex,v*ex**.4)+nA*min(1,rr/9))
land=sdn>0
lab2,n2=nd.label(land)
area=nd.sum(np.ones_like(sdn),lab2,range(1,n2+1))*TK*TK
din=nd.distance_transform_edt(land)*TK; dsea=nd.distance_transform_edt(~land)*TK
rng=np.random.default_rng(7)
typ=np.zeros(n2+1,np.int8); pk=np.zeros(n2+1,np.float32)
for k in range(1,n2+1):
    A=area[k-1]; r=rng.random()
    typ[k]=2 if (A>900 and r<0.55) or (A>300 and r<0.2) else (1 if r<0.75 else 0)
    pk[k]=8+14*rng.random() if typ[k]==2 else (3+3*rng.random() if typ[k]==1 else 1.2+rng.random())
tl=lab2[dT<160]; tl=tl[tl>0]
treeL=np.bincount(tl).argmax() if tl.size else -1
if treeL>0: typ[treeL]=3; pk[treeL]=6
T=typ[lab2]; PK=pk[lab2]
# island 'size' for scaling the inland rise
rid=1-np.abs(noise(sd.shape,s(22),151,3)); rid=rid**2
hil=noise(sd.shape,s(10),161,3)*0.5+0.5
cliff=ss(0.25,0.6,noise(sd.shape,s(24),171,2))*(T!=3)
base=np.minimum(0.15+0.22*din,0.9+0.04*din)
mount=PK*ss(2,22,din)*(0.35+0.9*rid)
hill=PK*ss(1.5,10,din)*hil
hl=np.where(T==2,base+mount+0.3*hill,np.where(T==1,base+hill,base+0.4*hill))
# World Tree island: green swells rising to a broad meadow crown
hl=np.where(T==3,base+5.5*ss(10,75,din)*(0.8+0.2*hil)+0.6*hill,hl)
ch=(3.5+4*hil)*cliff
hl=np.maximum(hl,ch*ss(0,1.6,din))
# v6.6 · mountains on the large islands (ridged massifs, wide foot) and small volcanoes with a crater
def massif(cx,cz,rx,rz,ang,H,seed):
    u=((tx-cx)*np.cos(ang)+(tz-cz)*np.sin(ang))/rx+warpn(40,seed,.16); v=(-(tx-cx)*np.sin(ang)+(tz-cz)*np.cos(ang))/rz+warpn(40,seed+5,.16); q=np.hypot(u,v)
    rg=1-np.abs(warpn(26,seed+9,1.,4)); rg=np.clip(rg,0,1)**1.4; crest=np.exp(-(v/.22)**2)
    return H*np.clip(1-q,0,1)**1.15*(.45+.75*rg+.35*crest)
def volcano(cx,cz,R,H,seed):
    d=np.hypot(tx-cx,tz-cz)*(1+warpn(20,seed,.05)); t=np.clip(1-d/R,0,1); an=np.arctan2(tz-cz,tx-cx); g=1+.10*np.sin(an*13+2*np.sin(an*4+seed))*4*t*(1-t)
    return H*(.65*t**2.1+.35*t)*g-H*.30*ss(.12*R,.02*R,d)
MS=[(-1290,-300,120,62,.95,30,301),(-1190,-175,85,48,.7,22,311),(-1430,330,95,60,1.2,27,321),(-1330,700,110,60,.6,26,331),(-1235,850,90,55,.9,24,341),(-1860,445,62,34,.4,18,351),(-2190,-150,48,30,.8,15,361),(-1190,480,70,34,.3,16,371)]
VS=[(-1345,-215,46,27),(-1400,395,42,24),(-1265,790,50,29),(-1330,625,34,19),(-2045,235,30,16)]
inl=ss(1,26,din)*(T!=3); mv=np.zeros_like(hl); vv=np.zeros_like(hl); cra=np.zeros_like(hl)
for k,m in enumerate(MS): mv=np.maximum(mv,massif(*m))
for k,(x,z,R,H) in enumerate(VS): mv*=1-.75*ss(R*1.05,R*.5,np.hypot(tx-x,tz-z)); vv=np.maximum(vv,volcano(x,z,R,H,401+k*7)); cra=np.maximum(cra,ss(.13*R,.07*R,np.hypot(tx-x,tz-z)))
hl=hl+(mv+vv)*inl; vash=np.zeros_like(hl)
for x,z,R,H in VS: vash=np.maximum(vash,ss(R*.95,R*.45,np.hypot(tx-x,tz-z)+warpn(8,451,4)))
hs=np.maximum(-5,-0.25-0.45*dsea-1.6*cliff*ss(0,2,dsea))
Hn=np.where(land,hl,hs)
# weight: whole tile, away from the continent and the snowy north-west islands, faded at the tile edges
cdist=nd.distance_transform_edt(C0<0.5)*TK
wt=ss(10,40,cdist)*ss(0,40,np.minimum.reduce([tx-TX0+40,TX1-tx,tz-TZ0,TZ1-tz]))
np.savez('/tmp/v66/west.npz',H=Hn.astype(np.float32),W=wt.astype(np.float32),T=T,cliff=cliff.astype(np.float32),din=din.astype(np.float32),dsea=dsea.astype(np.float32),land=land,vash=(vash*land).astype(np.float32),cra=cra.astype(np.float32),box=np.array([TX0,TZ0,TK,TW,TH]))
enc=np.clip((Hn+6)/146*65535,0,65535).astype(np.uint32)
img=np.dstack([(enc>>8).astype(np.uint8),(enc&255).astype(np.uint8),(wt*255).astype(np.uint8)])
Image.fromarray(img).save('/tmp/v66/west_h.png')
print('tile',TW,TH,'islands',n2,'tree label',treeL, 'types',np.bincount(typ[1:]))
