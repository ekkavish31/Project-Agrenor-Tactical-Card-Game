# v6.6 · puts the new Nor'Qrad and the broad mountain of the south-east island on the map: heights, normals and the paint of all three skins
import sys; sys.path.insert(0,'/tmp/rcs')
from common import *
import json,base64,io
s=open('/tmp/rc/out59.html',encoding='utf-8').read()
def getj(tag):
    i=s.find(tag); return json.loads(s[i+len(tag):s.find(';</script>',i)])
im=lambda d:np.asarray(Image.open(io.BytesIO(base64.b64decode(d.split(',',1)[1]))))
r=np.load('/tmp/v66/range0.npz'); R,foot,rel=r['R'].astype(np.float32),r['foot'].astype(np.float32),r['rel'].astype(np.float32)
RX,RZ,RK=-100.,-1780.,2.; RH_,RW_=R.shape
rx_=(-99+2*np.arange(RW_))[None,:]*np.ones((RH_,1)); rz_=(-1779+2*np.arange(RH_))[:,None]*np.ones((1,RW_))
# the crowning peak of Nul comes to a point instead of a flat top (140 is also the highest value the height picture can hold)
pd=np.hypot(rx_-199,rz_+1161); pa=np.arctan2(rz_+1161,rx_-199); pd=pd*(1+.35*np.cos(pa*2.0-.9)*ss(0,20,pd)+.22*np.sin(pa*5+1)*ss(4,25,pd)); R=R*(1-ss(.5,.85,rel)*(.34*(1-np.exp(-pd/26)))*ss(230,90,pd)); R=np.where(R>100,100+(R-100)*39.7/max(39.7,R.max()-100),R).astype(np.float32); print('peak',R.max(),(R>130).sum())
# the forest between Nul and Dhai: one low, wooded saddle, without the old lakes and their sand rims
ax_=(rx_-272)*.55+(rz_+818)*.83; bx_=(rx_-272)*.83-(rz_+818)*.55; gq=np.hypot(ax_/74,bx_/205)+.16*noise(R.shape,18,45,3); GF=(ss(1.05,.8,gq)*ss(.55,.12,foot)*ss(4,16,nd.distance_transform_edt(~r['sea'])*2)).astype(np.float32)
low_=nd.gaussian_filter(np.maximum(r['base'],1.2),9)+.9*noise(R.shape,9,46,3); R=np.where(foot>.02,R*ss(0,.3,foot)+low_*(1-ss(0,.3,foot)),low_).astype(np.float32); WT=np.maximum(ss(0,.6,foot),GF)
# finer relief for the light: 1 km normals, with small gullies on the slopes
z=nd.zoom(R,2,order=3); f=np.clip(nd.zoom(foot,2,order=1),0,1); q=noise(z.shape,9,55,4,.6); q2=noise(z.shape,4,56,3,.6); g0=np.hypot(*np.gradient(nd.gaussian_filter(z,2)))
z=z+(1-np.abs(q))*2.2*ss(.5,1.8,g0)+q2*.5*ss(.5,1.6,g0); gy,gx=np.gradient(z); n=np.dstack([-gx,-gy,np.ones_like(z)]); n/=np.linalg.norm(n,axis=2,keepdims=True)
np.savez('/tmp/v66/rtile.npz',R=R,w=WT,nx=n[...,0],nz=n[...,1],wn=np.maximum(ss(.03,.5,f),np.clip(nd.zoom(GF,2,order=1),0,1)))
hg=np.load('/tmp/v66/hg.npy'); HH,WW=hg.shape; gz=(-2088+(np.arange(HH)+.5)*3)[:,None]*np.ones((1,WW)); gxx=(-3336+(np.arange(WW)+.5)*3)[None,:]*np.ones((HH,1))
# the island south-east of the great forest: one broad, low mountain
CX,CZ=2715.,752.; N=lambda km,sd,o=3,g=.5:noise(hg.shape,km/3,sd,o,g); wx,wz=N(60,61,3)*26,N(60,62,3)*26
u,v=(gxx+wx-CX),(gz+wz-CZ); th=np.arctan2(v,u); d=np.hypot(u/205,v/150); rg=1-np.abs(np.sin(th*6.5+1.3*np.sin(th*2+1)+1.6*N(50,63,3)+d*2.2)); t=np.clip(1-d,0,1)
SE=46*(t**1.25)*(.5+.5*(rg**.8*(1-ss(.55,.95,t))+ss(.55,.95,t)))*(1+.13*N(20,64,3)); seW=ss(0,.10,t); hg=np.where(t>0,np.where(hg>.3,np.maximum(hg,3)*(1-seW*.6)+SE,hg),hg); np.save('/tmp/v66/hg2.npy',hg)
def S(A,x,z_,X0_,Z0_,K,o=1): return nd.map_coordinates(A.astype(np.float32),[(z_-Z0_)/K-.5,(x-X0_)/K-.5],order=o,mode='constant')
def paint(img,x0,z0,k,X,Z,base=None):
    """rock, scree and high meadow over the picture wherever the new mountains stand"""
    a=img.astype(np.float32); w=S(ss(.05,.45,foot),X,Z,RX,RZ,RK); h=S(R,X,Z,RX,RZ,RK); rl=S(rel*(foot>.02),X,Z,RX,RZ,RK)
    w2=S(seW*ss(.02,.12,t),X,Z,-3336,-2088,3.); h2=S(hg,X,Z,-3336,-2088,3.); 
    sh=X.shape; nn=lambda km,sd,o=3,g=.5:noise(sh,km/k,sd,o,g); n1=np.clip(.5+.3*nn(14,71,4,.6),0,1)[...,None]; n2=np.clip(.5+.3*nn(4,72,3),0,1)[...,None]; n3=nn(26,73,4,.6)
    mx=lambda A,B,T:np.array(A,np.float32)*(1-T)+np.array(B,np.float32)*T
    gf=S(GF,X,Z,RX,RZ,RK); hh=np.where(w2>w,h2,h); ww_=np.maximum(np.maximum(w,w2),gf); lx=lineX(Z); e=ss(-20,40,X-lx)
    rock=mx([104,90,76],[150,136,118],.55*n1+.45*n2)*(1+.10*np.sin(hh*.55+n3*2))[...,None]
    low=mx([116,118,62],[150,140,86],n1); wood=mx([34,64,36],[58,88,46],n2)                    # west foot: dry high grass; east foot: forest
    fo=np.maximum(ss(-.35,.25,n3+.55*e-.35*(1-e)),ss(.25,.7,gf))[...,None]; fl=low*(1-fo)+wood*fo
    tl=np.where(w2>w,17,33)-6*n3*.6; hi=ss(tl-7,tl+5,hh)[...,None]
    c=fl*(1-hi)+rock*hi; cz_=Z+n3*70+e*170; cold=np.clip(ss(-560,-860,cz_)*(.55+.45*ss(6,30,hh+n3*5))+ss(24,33,hh+n3*7)*ss(-200,-520,cz_)*.8,0,1)*np.where(w2>w,0,1)*(1-.93*ss(.2,.7,gf)*ss(.35,.1,w)); c=c*(1-cold[...,None]*.92)+np.array([238,242,248],np.float32)*(.93+.07*n2)*cold[...,None]*.92
    out=a.copy(); W_=ww_[...,None]; out[...,:3]=a[...,:3]*(1-W_)+c*W_
    return np.clip(out,0,255).astype(np.uint8),ww_,fo[...,0]*(1-hi[...,0])*ww_
G=lambda x0,z0,kx,kz,w,h:((x0+(np.arange(w)+.5)*kx)[None,:]*np.ones((h,1),np.float32),(z0+(np.arange(h)+.5)*kz)[:,None]*np.ones((1,w),np.float32))
P=getj('window.AGRP='); Q=getj('window.AGRN=')
# world skin (two windows), close-up picture, northern picture
U=np.asarray(Image.open('/tmp/v66/U_new.png').convert('RGB')).copy(); X,Z=None,None; wood=np.zeros(hg.shape,np.float32); mw=np.zeros(hg.shape,np.float32)
for xa,xb,za,zb in((-100,1400,-1780,620),(2440,3000,540,960)):
    i0,i1,j0,j1=int((xa-X0)/KM),int((xb-X0)/KM),int((za-Z0)/KM),int((zb-Z0)/KM); X,Z=G(X0+i0*KM,Z0+j0*KM,KM,KM,i1-i0,j1-j0); o,w,fo=paint(U[j0:j1,i0:i1],0,0,KM,X,Z); sea=(U[j0:j1,i0:i1,2].astype(int)>U[j0:j1,i0:i1,0].astype(int)+25)&(S(hg,X,Z,-3336,-2088,3.)<.4)
    U[j0:j1,i0:i1]=np.where(sea[...,None],U[j0:j1,i0:i1],o)
    a0,a1,b0,b1=int((xa+3336)/3),int((xb+3336)/3),int((za+2088)/3),int((zb+2088)/3); yy,xx=gz[b0:b1,a0:a1],gxx[b0:b1,a0:a1]; wood[b0:b1,a0:a1]=S(fo*~sea,xx,yy,X0+i0*KM,Z0+j0*KM,KM); mw[b0:b1,a0:a1]=S(w*~sea,xx,yy,X0+i0*KM,Z0+j0*KM,KM)
# the last yellow capes and islets of the deep south turn to burnt rock like the land beside them
i0,i1,j0,j1=int((-1000-X0)/KM),int((1200-X0)/KM),int((770-Z0)/KM),int((1500-Z0)/KM); V=U[j0:j1,i0:i1].astype(np.float32); r_,g_,b_=V[...,0],V[...,1],V[...,2]
y_=nd.gaussian_filter(((g_>b_*1.55)&(r_>g_*.86)&(r_<g_*1.22)&(r_>85)).astype(np.float32),2.2); y_=ss(.25,.6,y_)[...,None]; lu=(V@np.array([.3,.59,.11],np.float32))[...,None]
U[j0:j1,i0:i1]=np.clip(V*(1-y_)+(np.array([82,64,56],np.float32)*(.45+lu/210))*y_,0,255).astype(np.uint8)
Image.fromarray(U).save('/tmp/v66/U_m.png'); np.savez('/tmp/v66/mwood.npz',wood=wood,mw=mw)
hd=im(P['hd'])[...,:3]; b=P['HD']; X,Z=G(b[0],b[1],b[2],b[3],b[4],b[5]); o,_,_=paint(hd,0,0,b[2],X,Z); Image.fromarray(o).save('/tmp/v66/hd.png')
np_=np.asarray(Image.open('/tmp/rc/NP_ne.png')).copy(); np.save('/tmp/v66/np0.npy',np_); b=Q['NP']; X,Z=G(b[0],b[1],b[2],b[2],b[3],b[4]); i0=int((-100-b[0])/b[2]); o,_,_=paint(np_[:,i0:],0,0,b[2],X[:,i0:],Z[:,i0:]); np_[:,i0:,:3]=o[...,:3]; Image.fromarray(np_).save('/tmp/v66/NP_m.png')
Image.fromarray(U[300:2900,3000:7300]).resize((1720,1040),Image.LANCZOS).save('/tmp/v66/um.jpg',quality=88)
