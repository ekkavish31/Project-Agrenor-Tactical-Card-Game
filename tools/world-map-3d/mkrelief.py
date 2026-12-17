import sys, io, json, base64, time
sys.path.insert(0,'/tmp/wmtools')
from ph import *
from erode import *
from skimage.morphology import skeletonize
T0=time.time()
WW=np.asarray(Image.open(WWp).convert('RGB')).astype(np.float32)
KM=2.5158
h0,d=heights2(WW,KM,True)
H,W=h0.shape
sea,inw,big,flat,Pm,R=d['sea'],d['inw'],d['big'],d['flat'],d['Pm'],d['R']
land=~sea
px=lambda km: km/KM
def n1(t,scale,seed):
    r=np.random.default_rng(seed).random(4096); x=t/scale; i=np.floor(x).astype(int)%4095; f=x-np.floor(x); f=f*f*(3-2*f)
    return r[i]*(1-f)+r[i+1]*f
# ---- Nor'Qrad, the world's spine, along the creator's line
SP=[[100,-1700],[170,-1150],[210,-900],[480,-700],[660,-450],[830,-290],[930,-100],[920,80],[870,260]]
P=np.array([[(x+2401.8)/KM,(z+1187.3)/KM] for x,z in SP])
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
dsp=np.full((H,W),1e9,np.float32); tpar=np.zeros((H,W),np.float32); acc=0
for (x0,y0),(x1,y1) in zip(P[:-1],P[1:]):
    vx,vy=x1-x0,y1-y0; l2=vx*vx+vy*vy; t=np.clip(((xx-x0)*vx+(yy-y0)*vy)/l2,0,1)
    dd=np.hypot(xx-x0-t*vx,yy-y0-t*vy); m=dd<dsp; dsp=np.where(m,dd,dsp); tpar=np.where(m,acc+t*np.sqrt(l2),tpar); acc+=np.sqrt(l2)
dsp*=KM; tpar*=KM
# ---- the other ranges: the painting's mountain zones, merged, and their long axes (skeleton) as crests
zone=nd.gaussian_filter(big.astype(np.float32),px(10))>0.3
zone=clean(zone&land,int(2500/KM/KM))
sk=skeletonize(zone)
lab,n=nd.label(sk,structure=np.ones((3,3)))
sz=nd.sum(sk,lab,range(1,n+1)); keepL=np.zeros(n+1,bool); keepL[1:]=sz>=px(40); sk=keepL[lab]
edz=nd.distance_transform_edt(zone)*KM
dsk,ind=nd.distance_transform_edt(~sk,return_indices=True); dsk=dsk*KM
hw=np.maximum(edz[ind[0],ind[1]],8)       # half-width of the zone at the nearest crest point
sky,skx=ind
tsk=(skx*0.7+sky*1.3)*KM                    # a coordinate along the crest for slow variation
Rb=nd.gaussian_filter(R,px(14)); keepS=ss(0.5,0.8,Rb)
crestO=(26+16*n1(tsk,120,3))*(1-flat*(1-keepS))
other=np.exp(-(dsk/(hw*0.75))**2)*crestO*zone.astype(np.float32)
other=nd.gaussian_filter(other,px(3))
# Nor'Qrad
wid=42+16*n1(tpar,180,1); crest=(50+10*n1(tpar,140,2))*(0.8+0.2*n1(tpar,22,5))
core=np.exp(-(dsp/wid)**1.6); spine=core*crest
other=other*(1-ss(0.1,0.5,core))
base=0.3+3.0*(1-np.exp(-nd.distance_transform_edt(~sea)*KM/40))
plat=12*nd.gaussian_filter(Pm.astype(np.float32),px(6))*(1-ss(0.2,0.6,core))*(1-ss(0.2,0.6,other/30))
mnt=np.maximum(spine,other)
T=base+np.maximum(mnt,plat)
rng=np.random.default_rng(11)
noise=nd.gaussian_filter(rng.random((H,W)),1.0)-0.5
noise2=nd.gaussian_filter(rng.random((H,W)),3.0)-0.5
h=np.where(land,T+(noise*3+noise2*14)*ss(2,10,mnt),h0)
inwB=clean(inw,int(30/KM/KM))&(mnt<6)   # small painted ponds and streams inside ranges are not kept as pits
inw=inwB
fixed=sea|inw
print('setup',time.time()-T0)
h=erode(h,KM,mnt*0.004,land&~inw,iters=140,K=0.07,m=0.5,diff=0.11,fixed=fixed)
print('eroded',time.time()-T0)
mt=np.clip(h-base,0,None)
# restore each range's crest height
sm=nd.maximum_filter(mt,int(px(30))); tg=nd.maximum_filter(mnt,int(px(30)))
fac=np.where(sm>2,np.clip(tg/np.maximum(sm,1e-3),0.6,2.2),1); fac=nd.gaussian_filter(fac,px(25))
h=np.where(land&~inw,base+mt*np.where(mnt>1,fac,1),h)
h=np.where(land&~inw,np.maximum(h,base+plat*0.85),h)
val=nd.gaussian_filter(inw.astype(np.float32),px(3))
h=h-(h-base)*np.clip(val*2.5,0,0.9)
h=np.where(inw,np.where(h<3,-0.3,h-0.8),h)
h=np.where(sea,h0,h)
np.save('/tmp/wm/ph/hrel.npy',h); np.save('/tmp/wm/ph/mnt.npy',mnt); np.save('/tmp/wm/ph/plat.npy',plat)
print('done',time.time()-T0,'max',h.max())

# ---- foothills: the spurs run out into the plains instead of ending in cliffs; the plains get low swells
mtn=np.clip(h-base,0,None)*(land&~inw)
apron=nd.gaussian_filter(mtn,px(10))*0.45
sw=(nd.gaussian_filter(rng.random((H,W)),px(10))-0.5)*7*(1-ss(2,8,mnt))*(1-0.8*ss(0.1,0.5,nd.gaussian_filter(Pm.astype(np.float32),px(8))))*ss(4,20,nd.distance_transform_edt(~sea)*KM)
h=np.where(land&~inw,np.maximum(h,base+apron)+np.clip(sw,-0.6,None)*ss(0,1.5,base),h)
np.save('/tmp/wm/ph/hrel.npy',h)
# ---- write the WW height picture (R height, G rugged = 0: the old fine ridges are gone, B snow plateau)
def b64(b,mime): return 'data:'+mime+';base64,'+base64.b64encode(b).decode()
out=json.load(open('/home/user/worldmap/paint.json'))
plt=nd.gaussian_filter(Pm.astype(np.float32),1.2)*(h>0.5)
s=np.sqrt(np.clip((h+5)/100,0,1))*255
rgb=np.dstack([np.round(s),np.zeros_like(s),np.round(plt*255)]).astype(np.uint8)
buf=io.BytesIO(); Image.fromarray(rgb,'RGB').save(buf,'PNG'); out['h']=b64(buf.getvalue(),'image/png')
# ---- the close-up grid (1.15 km): the same relief, carved a little more at its own resolution; the HD painting's coast and rivers kept
HDi=np.asarray(Image.open(HDp).convert('RGB')).astype(np.float32)
KH=1.15
hh,dh=heights2(HDi,KH,True); Hh,Wh=hh.shape
ys=167+(np.arange(Hh)+0.5)*512/Hh-0.5; xs=651+(np.arange(Wh)+0.5)*732/Wh-0.5
YY,XX=np.meshgrid(ys,xs,indexing='ij')
hw=nd.map_coordinates(h,[YY,XX],order=3)
mh=nd.map_coordinates(mnt,[YY,XX],order=1)
mh0=nd.map_coordinates(mnt,[YY,XX],order=1)
water=dh['sea']|(clean(dh['inw'],int(30/KH/KH))&(mh0<6))
nz=(nd.gaussian_filter(np.random.default_rng(5).random((Hh,Wh)),1.0)-0.5)*2.5*ss(3,12,mh)
hf=np.where(water,hw,hw+nz)
hf=erode(hf,KH,mh*0.002,~water,iters=40,K=0.05,m=0.5,diff=0.09,fixed=water)
bw=nd.map_coordinates(base,[YY,XX],order=1)
hf=np.where(water,np.minimum(hf,np.where(dh['sea'],hw.clip(max=-0.4),-0.3)),np.maximum(hf,0.15))
np.save('/tmp/wm/ph/hhdrel.npy',hf)
s2=np.sqrt(np.clip((hf+5)/100,0,1))*255
pw_=nd.map_coordinates(plt,[YY,XX],order=1)
rgb2=np.dstack([np.round(s2),np.zeros_like(s2),np.round(pw_*255)]).astype(np.uint8)
buf=io.BytesIO(); Image.fromarray(rgb2,'RGB').save(buf,'PNG'); out['h2']=b64(buf.getvalue(),'image/png')
json.dump(out,open('/home/user/worldmap/paint.json','w'))
print('written',time.time()-T0)
