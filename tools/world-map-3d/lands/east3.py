import sys; sys.path.insert(0,'/tmp/rcs')
from common import *
from scipy.spatial import cKDTree
from scipy.interpolate import CubicSpline
U=np.asarray(Image.open('/tmp/rc/U.png')); Hh=np.load('/tmp/rc/H.npy',mmap_mode='r')
I0,I1=int((60-X0)/KM),7680; J0,J1=int((-1300-Z0)/KM),int((1500-Z0)/KM)
a=U[J0:J1,I0:I1].astype(np.float32); S=a.shape[:2]; Hs=np.array(Hh[J0:J1,I0:I1])
Xs=(X0+(np.arange(I0,I1)+.5)*KM)[None,:]*np.ones((S[0],1),np.float32); Zs=(Z0+(np.arange(J0,J1)+.5)*KM)[:,None]*np.ones((1,S[1]),np.float32)
N=lambda km,seed,o=3,g=.5:noise(S,km/KM,seed,o,g)
north,east,south,west=regions(Xs,Zs)
tex=lambda c1,c2,t:(np.array(c1,np.float32)*(1-t[...,None])+np.array(c2,np.float32)*t[...,None])
def over(b,c,w): w=np.clip(w,0,1)[...,None]; return b*(1-w)+c*w
r,g,b=a[...,0],a[...,1],a[...,2]; w0=(b>r+25)&(b>g+5); wf=nd.gaussian_filter(w0.astype(np.float32),2.4); lab,n=nd.label(w0); big=np.bincount(lab.ravel()); w_all=w0
# v6.4 · the stray ponds of the UHD skin are not in the creator's 2D picture: only the sea and the large lakes stay
gone=(big<1400)[lab]&w0&(east>.3)
# v6.6 · the far east: three tenths of the water that cuts into the land goes; the smallest lakes first, then the arms get narrower
op=nd.binary_opening(np.pad(w0,40,mode='edge'),nd.generate_binary_structure(2,1),iterations=30)[40:-40,40:-40]; inl_=w0&~nd.binary_dilation(op,iterations=14)&(Xs>2330)&(Zs<560); A0=inl_.sum()
lb_,_n=nd.label(inl_|0); az=np.bincount(lb_.ravel()); az[0]=0; dry=np.zeros_like(w0)
for q_ in np.argsort(az):
    if az[q_]==0: continue
    if (dry.sum()+az[q_])>.20*A0: break
    dry|=lb_==q_
dt_=nd.distance_transform_edt(w0&~dry)+1.1*N(9,91,3)
for t_ in np.arange(.5,9,.1):
    d2=dry|(inl_&(dt_<t_))
    if d2.sum()>=.30*A0: break
gone|=d2; print('far east inland water',int(A0),'gone',round(float(d2.sum()/A0),3),'edge',round(float(t_),1))
 
w0=w0&~gone; wf=nd.gaussian_filter(w0.astype(np.float32),2.4)

wm=wf>.5
wcol=np.stack([nd.gaussian_filter(a[...,c]*w0,4) for c in range(3)],-1)/np.maximum(nd.gaussian_filter(w0.astype(np.float32),4),1e-3)[...,None]
lm=~nd.binary_dilation(w_all,iterations=2); lcol=np.stack([nd.gaussian_filter(a[...,c]*lm,5) for c in range(3)],-1)/np.maximum(nd.gaussian_filter(lm.astype(np.float32),5),1e-3)[...,None]
col=a.copy(); t=(wm&~w0); col[t]=wcol[t]; t=(~wm&nd.binary_dilation(w_all,iterations=2)); near_=nd.distance_transform_edt(~lm,return_distances=False,return_indices=True); fill=np.stack([nd.gaussian_filter(a[...,c][near_[0],near_[1]],3) for c in range(3)],-1); col[t]=fill[t]; land=~wm
n4=np.clip(.5+.3*N(16,4,3,.6),0,1); n2=np.clip(.5+.3*N(5,2,3),0,1)
L=(col*np.array([.3,.59,.11])).sum(-1)+1; De=np.clip(L/(nd.gaussian_filter(L,3)),.6,1.5); Dm=np.clip(nd.gaussian_filter(L,3)/nd.gaussian_filter(L,25),.75,1.3); De2=(De**1.15*Dm**.5)[...,None]
# where the 2D picture has open land; the crumbs and the thin coast strips go back to forest, whole clearings stay
open_=ss(-2,10,nd.gaussian_filter(col[...,0]-col[...,1]*.80-8,2.5))*land
inl=ss(6,22,nd.distance_transform_edt(land)*KM)
om=nd.gaussian_filter(open_,7); core=(om>.62); lb,k=nd.label(core); sz=np.bincount(lb.ravel()); keep=sz>1500; keep[0]=False
kp=nd.binary_dilation(keep[lb],iterations=12); opn=open_*nd.gaussian_filter(kp.astype(np.float32),4)
# five woods, each its own green and its own place
def pal(lo,hi): return tex(lo,hi,n4)*De2
wx,wz=N(80,31,4)*60,N(80,32,4)*60; Xq,Zq=Xs+wx,Zs+wz
SM=(1978.,-453.); EL=(1956.5,-340.)
F=pal([26,58,32],[46,92,42])                                                   # the old heart
mont=ss(1420,1180,Xq-(.12*Zq)); F=over(F,pal([26,52,42],[44,78,58]),mont)      # mountain pines under Nor'Qrad
lak=ss(2560,2800,Xq+.25*Zq); F=over(F,pal([40,74,34],[76,112,50]),lak)          # bright woods of the lake land
man=ss(300,430,Zq)*ss(1500,1700,Xq); F=over(F,pal([34,66,48],[66,98,64]),man*.9)      # mangrove south
nor=ss(-900,-1010,Zq)*(1-mont); F=over(F,pal([34,64,46],[62,92,64]),nor*.8)
gd=np.hypot(Xq*.6+Xs*.4-SM[0],Zq*.6+Zs*.4-SM[1]); gold=ss(135,45,gd)
F=over(F,pal([104,108,36],[190,164,60]),gold*(.7+.3*n2))
ME=tex([112,130,62],[152,156,84],n4)*(np.clip(De2,.8,1.2)); hill=ss(15,24,Hs); ME=over(ME,col*np.array([1.0,.98,.92]),.55+.45*hill)
new=over(F,ME,np.maximum(opn*(1-gold*.7)*np.maximum(.3+.7*inl,ss(3050,3300,Xs)),hill))
rockE=ss(17,27,Hs)*(1-0*Hs); new=over(new,col,rockE)
# ---------------- rivers, traced from the creator's painting: three arms meet at the City of Light
E=lambda x,y:(-2401.8+2.5158*(1000+x/2),-1187.3+2.5158*(150+y/2)); R1=lambda x,y:((4700+x)*KM+X0,(1300+y)*KM+Z0)
def smoothline(p,seed,amp=5,step=1.5):
    p=np.array(p,float); t=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; u=np.arange(0,t[-1],step); q=np.stack([CubicSpline(t,p[:,0])(u),CubicSpline(t,p[:,1])(u)],1); r_=np.random.default_rng(seed)
    for wl,am in((60,amp),(22,amp*.45)):
        k=nd.gaussian_filter1d(r_.standard_normal(len(u)),wl/step/3); k/=k.std()+1e-6; k*=np.minimum(1,np.minimum(u,t[-1]-u)/25); d=np.gradient(q,axis=0); d/=np.hypot(*d.T)[:,None]+1e-9; q=q+np.stack([-d[:,1],d[:,0]],1)*(k*am)[:,None]
    return q
def dline(q,wa,wb):
    d,i=cKDTree(q).query(np.stack([Xs.ravel(),Zs.ravel()],1),distance_upper_bound=60); i=np.minimum(i,len(q)-1); return (np.where(np.isfinite(d),d,120)-(wa+(wb-wa)*i/len(q))).reshape(S)
J=E(1435,388)
ARMS=[([J,E(1405,403),E(1368,420),E(1325,436),E(1280,452),E(1235,480),E(1185,495),E(1150,520),E(1095,540)],1,4.2,5.2),           # west arm, to the lake and the southern sea
      ([J,E(1462,404),E(1498,424),E(1540,446),E(1600,475),R1(770,590),R1(838,632),R1(930,700),R1(1060,760),R1(1150,825),R1(1228,885),R1(1265,960)],2,3.6,5.6),   # south-east arm, through the chain of lakes
      ([E(980,168),E(945,232),E(1035,285),E(1115,312),E(1200,330),E(1290,336),E(1365,350),E(1405,372),J],3,2.8,4.2),                   # north-west arm, from the northern inlet
      ([E(890,312),E(925,372),E(942,408),E(990,416),E(1025,465),E(1048,512),E(1082,540)],11,2.4,3.8),([E(735,396),E(790,420),E(870,430),E(935,410)],6,1.6,2.8),([R1(500,690),R1(420,600),R1(330,560),R1(230,590),R1(165,615)],7,1.0,2.4),([R1(760,120),R1(745,230),R1(700,330),R1(622,376),E(1492,338),E(1464,346),E(1443,362),J],8,1.2,4.0),([R1(860,330),R1(850,365),R1(890,440),R1(960,520)],9,1.4,2.4),([R1(1030,560),R1(1110,632),R1(1215,650)],10,1.4,2.4)]
wd=np.full(S,120,np.float32)
for p,s,wa,wb in ARMS: 
    g=dline(smoothline(p,s,6 if len(p)>3 else 1),wa,wb)
    k_=9.; q_=np.clip(.5+.5*(wd-g)/k_,0,1); wd=np.where(np.minimum(wd,g)<30,wd*(1-q_)+g*q_-k_*q_*(1-q_),np.minimum(wd,g))   # smooth union: rounded banks where arms meet
# the meeting of the waters: a broad pool with the city's island in it
lx,lz=EL; pool=(np.hypot((Xs+N(14,61,3)*3-J[0])/20,(Zs+N(14,62,3)*3-J[1])/13)-1)*13; q_=np.clip(.5+.5*(wd-pool)/12,0,1); wd=np.where(np.minimum(wd,pool)<30,wd*(1-q_)+pool*q_-12*q_*(1-q_),np.minimum(wd,pool)); wd=np.maximum(wd,14-np.hypot(Xs-lx,Zs-lz))   # the crossing of four arms; the city stands on its north-east bank
near=ss(26,3,wd)*(1-rockE); new=over(new,over(tex([96,124,56],[140,150,78],n4)*np.clip(De2,.85,1.15),pal([36,74,34],[64,104,46]),ss(-.1,.5,N(13,55,3))),near*.75*(1-gold*.6))   # green meadows along the banks
new=over(new,np.array([152,140,92],np.float32)[None,None],ss(2.6,.2,wd)*.8)
# Gaerr-Chor: the chasm of chaos, pushed out beyond the ring of the tree
gx,gz=SM[0]+120,SM[1]-120; q=np.hypot((Xs+N(20,71,3)*9-gx)/40,(Zs+N(20,72,3)*9-gz)/24); new=over(new,pal([48,40,58],[84,68,92]),ss(1.35,.75,q)); cr=dline(smoothline([(gx-34,gz+9),(gx-10,gz-5),(gx+12,gz+5),(gx+36,gz-8)],73,5),1.2,2.6); new=over(new,np.array([24,14,34],np.float32)[None,None],ss(2.5,-1,cr))
# shores
dsea=nd.distance_transform_edt(land)*KM; new=over(new,np.array([168,150,104],np.float32)[None,None]*De2,ss(3.2,.5,dsea)*.7)
new=over(new,tex([40,112,150],[14,56,104],ss(0,16,-wd*2)),ss(.6,-.5,wd))
cov=east*land*(1-ss(17,27,Hs)*ss(1250,1050,Xs))
B=np.asarray(Image.open('/tmp/v66/U_s.png')).copy(); sub=B[J0:J1,I0:I1].astype(np.float32)
eastw=(east>.01)&wm; sub=np.where(eastw[...,None],col,sub); sub=over(sub,new,cov); 
B[J0:J1,I0:I1]=np.clip(sub,0,255); Image.fromarray(B).save('/tmp/v66/U_new.png')
woods=np.clip((1-np.maximum(opn*(1-gold*.7)*np.maximum(.3+.7*inl,ss(3050,3300,Xs)),hill))*(1-rockE)*ss(2,6,wd)*(1-ss(1.4,1.0,q))*cov*ss(1,4,dsea),0,1)*land; woods=np.maximum(woods,gold*.8*cov*ss(3,7,wd)*(1-rockE)*land)
np.savez('/tmp/v66/east_out.npz',woods=woods,gold=gold*cov,pine=np.maximum(mont,nor*.6)*cov,gone=gone,wd=np.where(east>.3,wd,120),box=[J0,J1,I0,I1])
Image.fromarray(B[850:3000,4200:7680]).resize((1700,1050),Image.LANCZOS).save('/tmp/v66/e.jpg',quality=90)
Image.fromarray(B[1200:2400,4600:6200]).resize((1600,1200)).save('/tmp/v66/e1.jpg',quality=88)
