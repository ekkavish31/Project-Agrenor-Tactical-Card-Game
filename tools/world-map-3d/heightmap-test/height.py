import sys, time, io
sys.path.insert(0,'/tmp/wmtools')
from ph import *
from erode import *
from skimage.morphology import skeletonize
T0=time.time()
W,Hh=1596,1124; KM=1.15387; px=lambda km: km/KM
img=np.asarray(Image.open('/tmp/nz/paint.png')).astype(np.float32)
H=np.asarray(Image.open('/mnt/user-data/uploads/38d0c202-H.png').convert('RGB').resize((W,Hh),Image.LANCZOS)).astype(np.float32)
wN=np.load('/tmp/nz/wN.npy')
f=feats(img,KM); fh=feats(H,KM)
water=f['water']
op=nd.binary_opening(water,iterations=2)
lab,n=nd.label(op); edge=set(np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]]))-{0}
sea=np.isin(lab,list(edge)); sea=nd.binary_dilation(sea,iterations=2)&water
inw=clean(water&~sea,int(20/KM/KM)); land=~sea
dC=nd.distance_transform_edt(~sea)*KM; dS=nd.distance_transform_edt(sea)*KM
# ---- mountain zones read from H (its ranges are drawn clearly: brown rock and white peaks)
rockH=(fh['rock']|(fh['snow']&(fh['en']>18))).astype(np.float32)*ss(2,8,dC)
R=nd.gaussian_filter(rockH,px(4))*land
zone=clean((nd.gaussian_filter(R,px(4))>0.38)&land,int(300/KM/KM))
# the north plateau (from C) is not mountains
zone&=~(wN>0.5)
zone=nd.binary_fill_holes(nd.binary_closing(zone,iterations=int(px(5))))&land
sk=skeletonize(zone)
lab,n=nd.label(sk,structure=np.ones((3,3))); sz=nd.sum(sk,lab,range(1,n+1)); keepL=np.zeros(n+1,bool); keepL[1:]=sz>=px(15); sk=keepL[lab]
edz=nd.distance_transform_edt(zone)*KM
dsk,ind=nd.distance_transform_edt(~sk,return_indices=True); dsk=dsk*KM
hw=np.maximum(edz[ind[0],ind[1]],5)
def n1(t,scale,seed):
    r=np.random.default_rng(seed).random(8192); x=t/scale; i=np.floor(x).astype(int)%8191; fr=x-np.floor(x); fr=fr*fr*(3-2*fr)
    return r[i]*(1-fr)+r[i+1]*fr
sky,skx=ind; tsk=(skx*0.7+sky*1.3)*KM
# Nor'Qrad: crests near the creator's spine line are the tallest in the world
SP=[[480,-700],[660,-450],[830,-290],[930,-100],[920,80],[870,260],[850,400]]
P=np.array([[(x+763.99)/KM,(z+767.16)/1.146] for x,z in SP])
yy,xx=np.mgrid[0:Hh,0:W].astype(np.float32)
dsp=np.full((Hh,W),1e9,np.float32)
for (x0,y0),(x1,y1) in zip(P[:-1],P[1:]):
    vx,vy=x1-x0,y1-y0; l2=vx*vx+vy*vy; t=np.clip(((xx-x0)*vx+(yy-y0)*vy)/l2,0,1)
    dsp=np.minimum(dsp,np.hypot(xx-x0-t*vx,yy-y0-t*vy))
dsp*=KM
spineW=np.exp(-(dsp/90)**2)
# north top (Nul'Duum rim) and the south (Chel'Koranor): lower, broken ranges with plains between
south=np.zeros((Hh,W),np.float32); south[int(Hh*0.8):,:]=1; south=nd.gaussian_filter(south,px(30))
crest=(24+12*n1(tsk,80,3))*(1-0.35*south)
other=np.exp(-(dsk/(hw*0.9))**1.7)*crest*zone*(1-ss(0.2,0.7,spineW))
# Nor'Qrad itself: one long ridge along the creator's line, not the skeleton of a zone (that made a honeycomb of rims)
tpar=np.zeros((Hh,W),np.float32); acc=0; dd0=np.full((Hh,W),1e9,np.float32)
for (x0,y0),(x1,y1) in zip(P[:-1],P[1:]):
    vx,vy=x1-x0,y1-y0; l2=vx*vx+vy*vy; t=np.clip(((xx-x0)*vx+(yy-y0)*vy)/l2,0,1)
    dd=np.hypot(xx-x0-t*vx,yy-y0-t*vy); mm=dd<dd0; dd0=np.where(mm,dd,dd0); tpar=np.where(mm,acc+t*np.sqrt(l2),tpar); acc+=np.sqrt(l2)
tpar*=KM
wid=48+14*n1(tpar,160,1); cr=(52+8*n1(tpar,120,2))*(0.82+0.18*n1(tpar,20,5))
spine=np.exp(-(dsp/wid)**1.6)*cr*land
mnt=np.maximum(other,spine)
mnt=nd.gaussian_filter(mnt,px(2.5))
base=0.3+3.0*(1-np.exp(-dC/40))
plat=12*nd.gaussian_filter((wN>0.35).astype(np.float32),px(16))*(1-ss(2,10,mnt))
T=base+np.maximum(mnt,plat)
rng=np.random.default_rng(11)
nz=(nd.gaussian_filter(rng.random((Hh,W)),1.0)-0.5)*3+(nd.gaussian_filter(rng.random((Hh,W)),3.0)-0.5)*14
h=np.where(land,T+nz*ss(2,10,mnt),-0.4-4.6*(1-np.exp(-dS/18)))
fixed=sea|inw
print('setup',time.time()-T0)
h=erode(h,KM,mnt*0.004,land&~inw,iters=140,K=0.06,m=0.5,diff=0.11,fixed=fixed)
print('eroded',time.time()-T0)
mt=np.clip(h-base,0,None)
sm=nd.maximum_filter(mt,int(px(25))); tg=nd.maximum_filter(mnt,int(px(25)))
fac=np.where(sm>2,np.clip(tg/np.maximum(sm,1e-3),0.6,2.2),1); fac=nd.gaussian_filter(fac,px(20))
h=np.where(land&~inw,base+mt*np.where(mnt>1,fac,1),h)
h=np.where(land&~inw,np.maximum(h,base+plat*0.9),h)
# foothills and gentle swells on the plains
mtn=np.clip(h-base,0,None)*(land&~inw)
apron=nd.gaussian_filter(mtn,px(9))*0.45
sw=(nd.gaussian_filter(rng.random((Hh,W)),px(10))-0.5)*6*(1-ss(2,8,mnt))*(1-0.8*ss(0.2,0.6,wN))*ss(4,20,dC)
h=np.where(land&~inw,np.maximum(h,base+apron)+np.clip(sw,-0.5,None),h)
val=nd.gaussian_filter(inw.astype(np.float32),px(2.5))
h=h-(h-base)*np.clip(val*2.5,0,0.9)*land
h=np.where(inw,np.where(h<3,-0.3,h-0.8),h)
# cap: nothing outside Nor'Qrad higher than 48
cap=48+16*spineW; c0=cap*0.62
h=np.where(h>c0,c0+(cap-c0)*np.tanh((h-c0)/(cap-c0)),h)
np.save('/tmp/nz/h.npy',h)
# 16-bit height as R (high) G (low), range -6..70
q=np.clip((h+6)/76,0,1)*65535; q=q.astype(np.uint32)
rgb=np.dstack([(q>>8),(q&255),np.zeros_like(q)]).astype(np.uint8)
Image.fromarray(rgb).save('/tmp/nz/height.png')
hs=hill(h,KM,1.0); t=np.clip(h/60,0,1)[...,None]
col=np.where((h<0)[...,None],[20,50,110],(1-t)*np.array([90,140,60])+t*np.array([240,240,240]))
Image.fromarray((col*(0.3+0.8*hs[...,None])).clip(0,255).astype(np.uint8)).resize((1197,843)).save('/tmp/nz/relief.jpg',quality=85)
print('done',time.time()-T0,h.max())
