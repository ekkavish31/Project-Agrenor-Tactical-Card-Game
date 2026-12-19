import os,sys; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,os.path.dirname(HERE))
WORK=os.environ.get('WORK','/tmp/wmt')
import time
from ph import *; from erode import *
T0=time.time()
KM=2.5158; KH=1.15
R=os.path.join(HERE,'../../../docs/lore/maps/')
h=np.load(WORK+'/w_h.npy'); mnt=np.load(WORK+'/w_mnt.npy'); sea=np.load(WORK+'/w_sea.npy'); inw=np.load(WORK+'/w_inw.npy'); base=np.load(WORK+'/w_base.npy')
WW=np.asarray(Image.open(R+'world-wide.webp').convert('RGB')).astype(np.float32)
# tile in world px; HD (Nor'Chorthal) covers x 651..1383, y 167..679
X0,X1,Y0,Y1=1250,1650,180,580
N=int(round((X1-X0)*KM/KH)); f=(X1-X0)/N
ys=Y0+(np.arange(N)+0.5)*f-0.5; xs=X0+(np.arange(N)+0.5)*f-0.5
YY,XX=np.meshgrid(ys,xs,indexing='ij')
up=lambda a,o=3: nd.map_coordinates(a.astype(np.float32),[YY,XX],order=o,mode='nearest')
hw=up(h); mh=up(mnt,1); sw=up(sea,1)>0.5; iw=up(inw,1)>0.5
iw=clean(iw,int(30/KH/KH))&(mh<6)
water=sw|iw
paint=np.dstack([up(WW[...,k],1) for k in range(3)])
# ---- BEFORE: what the map shows now east of Nor'Chorthal = the 2.5 km world grid, smoothly upsampled
hb=hw.copy()
# ---- AFTER, step 1: the same recipe that made Nor'Chorthal's 1.15 km grid (mkrelief.py), but from the world grid only
nz=(nd.gaussian_filter(np.random.default_rng(5).random((N,N)),1.0)-0.5)*2.5*ss(3,12,mh)
# rolling hills on the low country: read from the world painting's own shading (light from upper left), the same idea as ph.sfs
Lp=feats(paint,KH)['L']; land_=~water
lf=land_.astype(np.float32); Lm,_=nblur(Lp,lf,6/KH); q=np.clip((Lp-Lm)/np.maximum(Lm,30),-1,1)*lf
# integrate the shading along the light direction in Fourier space, regularised so no stripes run across the light
ky=np.fft.fftfreq(N)[:,None]; kx=np.fft.fftfreq(N)[None,:]
ux,uy=-0.707,-0.707; ku=kx*ux+ky*uy; k2=kx*kx+ky*ky; k0=KH/40
Hf=np.fft.fft2(q)*(-1j*ku)/(ku*ku+0.35*k2+k0*k0+1e-9)/(2*np.pi)
hl=np.real(np.fft.ifft2(Hf)); hl=-nd.gaussian_filter(hl,1.0)
hl=hl/(hl[land_].std()+1e-6)*1.6*(1-ss(3,10,mh))*ss(1.5,5,nd.distance_transform_edt(land_)*KH)
hl=np.clip(hl,-2,4)
ha=np.where(water,hw,hw+nz+np.maximum(hl,-0.6*np.maximum(hw-0.5,0)))
ha=erode(ha,KH,mh*0.002,~water,iters=40,K=0.05,m=0.5,diff=0.09,fixed=water)
ha=np.where(water,np.minimum(ha,np.where(sw,hw.clip(max=-0.4),-0.3)),np.maximum(ha,0.15))
print('1.15 km',time.time()-T0)
# ---- AFTER, step 2: 2x finer + erosion at 0.58 km (the heightmap-test nmap.py recipe)
h2=nd.zoom(ha,2,order=3); K2=KH/2; N2=h2.shape[0]
w2=nd.zoom(water.astype(np.float32),2,order=1)>0.5; sw2=nd.zoom(sw.astype(np.float32),2,order=1)>0.5
b2=nd.zoom(up(base,1),2,order=1)
mt=np.clip(h2-b2-1,0,None)
nz=(nd.gaussian_filter(np.random.default_rng(3).random((N2,N2)),1.2)-0.5)*4*ss(4,14,mt)
h2=np.where(w2,h2,h2+nz)
h2=erode(h2,K2,mt*0.0015,~w2,iters=45,K=0.05,m=0.5,diff=0.06,fixed=w2)
print('0.58 km',time.time()-T0)
# ---- the Nor'Chorthal part of the tile (x < 1383) keeps the existing HD grid, as in the real map
HDi=np.asarray(Image.open(R+'norchorthal-close-hd.webp').convert('RGB')).astype(np.float32)
hhd=np.load('/tmp/wm/ph/hhdrel.npy'); Hh,Wh=hhd.shape
# world px -> HD px
hx=(XX-651+0.5)*Wh/732-0.5; hy=(YY-167+0.5)*Hh/512-0.5
inHD=(XX<1383-0.5)&(YY>167)&(YY<679)
hdh=nd.map_coordinates(hhd,[hy,hx],order=3,mode='nearest')
hdp=np.dstack([nd.map_coordinates(HDi[...,k],[hy,hx],order=1,mode='nearest') for k in range(3)])
# soft seam 12 km wide
dxs=(1383-XX)*KM; wHD=ss(-6,6,dxs)*inHD
np.savez_compressed(WORK+'/tile.npz',hb=hb,ha=ha,h2=h2,water=water,sw=sw,paint=paint,hdh=hdh,hdp=hdp,wHD=wHD,mh=mh)
print('saved',N,N2,time.time()-T0)
