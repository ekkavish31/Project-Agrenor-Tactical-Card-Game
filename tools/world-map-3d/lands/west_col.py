import sys; sys.path.insert(0,'/tmp/rcs')
from common import *
d=np.load('/tmp/v66/west.npz'); TX0,TZ0,TK,TW,TH=d['box']; TW=int(TW); TH=int(TH)
U=np.asarray(Image.open('/tmp/rc/U_nes.png')).copy()
i0=int((TX0-X0)/KM); i1=int((TX0+TW*TK-X0)/KM); j0=int((TZ0-Z0)/KM); j1=int((TZ0+TH*TK-Z0)/KM)
i0=max(i0,0)
sh=(j1-j0,i1-i0)
Xs=(X0+(np.arange(i0,i1)+.5)*KM)[None,:]*np.ones((sh[0],1),np.float32); Zs=(Z0+(np.arange(j0,j1)+.5)*KM)[:,None]*np.ones((1,sh[1]),np.float32)
ci=(Xs-TX0)/TK-0.5; cj=(Zs-TZ0)/TK-0.5
S=lambda k,o=1: nd.map_coordinates(d[k].astype(np.float32),[cj,ci],order=o,mode='nearest')
H=S('H',3); W=S('W'); T=S('T',0); cliff=S('cliff'); din=S('din'); dsea=S('dsea')
land=H>0
s=lambda km: km/KM
gy,gx=np.gradient(H); sl=np.hypot(gx,gy)/KM
n1=noise(H.shape,s(18),201,3); n2=noise(H.shape,s(3),202,3); nf=noise(H.shape,1.0,203,1)
grass=np.array([104,132,58],np.float32)*(1-ss(-1,1,n1)[...,None]*0.5)+np.array([140,150,70],np.float32)*(ss(-1,1,n1)[...,None]*0.5)
forest=np.array([40,82,38],np.float32)*(1+0.12*n2)[...,None]
fw=ss(0.05,0.45,n2*0.6+n1*0.5+0.25*ss(3,9,H))*ss(1.5,4,din)
col=grass*(1-fw[...,None])+forest*fw[...,None]
rock=np.array([128,118,106],np.float32)*(1+0.1*n2)[...,None]
rw=np.maximum(ss(11,20,H+2*n2),ss(1.1,2.3,sl))
col=col*(1-rw[...,None])+rock*rw[...,None]
snow=ss(33,38,H); col=col*(1-snow[...,None])+np.array([236,238,242],np.float32)*snow[...,None]
va=S('vash'); cr=S('cra'); an=(.5+.5*noise(H.shape,s(5),231,3)).clip(0,1); ash=np.array([74,66,62],np.float32)*(1-an[...,None])+np.array([124,108,98],np.float32)*an[...,None]
col=col*(1-va[...,None])+ash*va[...,None]; col=col*(1-cr[...,None])+np.array([196,74,28],np.float32)*cr[...,None]
# beaches and rock cliffs at the shore
bw=ss(3.6,1.0,din)*(1-ss(0.3,0.6,cliff))*ss(2.5,0.8,H)
col=col*(1-bw[...,None])+np.array([224,206,160],np.float32)*bw[...,None]
cw=ss(2.4,0.3,din)*ss(0.3,0.6,cliff)
col=col*(1-cw[...,None])+np.array([112,102,92],np.float32)*cw[...,None]
# World Tree island: golden meadows round the tree
dT=np.hypot(Xs+2859.5,Zs+90.7)
gw=ss(70,8,dT)*(T==3)*land*(1-bw)
gold=np.array([206,176,82],np.float32)*(1+0.1*n2)[...,None]
col=col*(1-0.75*gw[...,None])+gold*(0.75*gw[...,None])
col=col*(1+0.07*nf)[...,None]
# sea: shallows by distance from the new shores
sea0=np.asarray(Image.open('/tmp/rc/U.png'))[j0:j1,i0:i1].astype(np.float32)
deep=nd.gaussian_filter(sea0,(s(20),s(20),0))
deep=np.where(((sea0[...,2]>sea0[...,0]+25))[...,None],sea0,deep)
deep=np.minimum(deep,np.array([30,70,120],np.float32))
sh1=np.array([60,178,188],np.float32); sh2=np.array([28,110,156],np.float32)
t1=ss(0.,2.5,dsea)[...,None]; t2=ss(2.,14.,dsea)[...,None]
sea=sh1*(1-t1)+sh2*t1; sea=sea*(1-t2)+deep*t2
sea=np.where((cliff>0.45)[...,None]&(dsea<3)[...,None], sea*0.6+deep*0.4, sea)
north,_,_,_=regions(Xs,Zs)
sn=north*ss(0.2,1.2,H)*(1-0.7*ss(1.2,2.4,sl))
col=col*(1-sn[...,None])+np.array([236,240,246],np.float32)*(1+0.03*n2)[...,None]*sn[...,None]
la=ss(-0.12,0.12,H)[...,None]
new=sea*(1-la)+col*la
a=U[j0:j1,i0:i1].astype(np.float32)
out=a*(1-W[...,None])+new*W[...,None]
U[j0:j1,i0:i1]=np.clip(out,0,255).astype(np.uint8)
Image.fromarray(U).save('/tmp/v66/U_all.png')
# review: texture x a simple light from the new heights (the 3D map lights it itself)
Hf=np.load('/tmp/rc/hg2.npy')
def shade(Hb):
    gy,gx=np.gradient(Hb); n=np.dstack([-gx*0.8,-gy*0.8,np.ones_like(Hb)*KM]); n/=np.linalg.norm(n,axis=2,keepdims=True)
    return np.clip(0.55+0.6*(n@np.array([-0.5,-0.6,0.62])),0.35,1.25)
hsh=shade(np.where(W>0.5,H,np.maximum(H,-0.5)))
Image.fromarray(np.clip(new*hsh[...,None],0,255).astype(np.uint8)).save('/tmp/v66/west_shaded.png')
Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save('/tmp/v66/west_before.png')
print('box',i0,j0,i1,j1)
