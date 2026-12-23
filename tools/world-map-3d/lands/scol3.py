import sys; sys.path.insert(0,'/tmp/rcs'); sys.path.insert(0,'/tmp/v66')
from common import *; from flow import *
exec(open('/tmp/v66/south2.py').read().split("# ---------------- shape")[0])
D=np.load('/tmp/v66/s2k.npz'); hs,A,rec,L2=D['hs'],D['A'],D['rec'],D['L2']; sh=hs.shape
VC=VOLC
def up1(q,o=1):
    return map_coordinates(q.astype(np.float32),[(np.arange(H_)[:,None]+.5)/2-.5+0*Xs,(np.arange(W_)[None,:]+.5)/2-.5+0*Xs],order=o,mode='nearest')
def seg(pts,X,Z):
    d=np.full(X.shape,1e9,np.float32); s=np.zeros(X.shape,np.float32); m=len(pts)-1
    for k in range(m):
        (x1,z1),(x2,z2)=pts[k],pts[k+1]; vx,vz=x2-x1,z2-z1; t=np.clip(((X-x1)*vx+(Z-z1)*vz)/(vx*vx+vz*vz),0,1)
        q=np.hypot(X-x1-t*vx,Z-z1-t*vz); s=np.where(q<d,(k+t)/m,s); d=np.minimum(d,q)
    return d,s
S=(H_,W_); N=lambda km,seed,o=3,g=.5:noise(S,km/KM,seed,o,g)
wx,wz=N(46,31,5,.62)*40,N(46,32,5,.62)*40; Xq,Zq=Xs+wx,Zs+wz
h=up1(hs,3)*1.0; h=np.where(h>18,18+22*(1-np.exp(-(h-18)/34)),h); h=np.where(land,np.maximum(h,.5),-1)
dist=[np.hypot(Xs-v[0],Zs-v[1]) for v in VC]
con=np.zeros(S,np.float32); conA=np.zeros(S,np.float32); crat=np.zeros(S,np.float32); gul=np.zeros(S,np.float32)
for (vx,vz,vr,vh),d in zip(VC,dist):
    R=.75*vr; t=np.clip(1-d/R,0,1); con+=vh*.85*(.7*t**2.3+.3*t)-vh*.16*ss(.07*vr,0,d)*(d<R); conA=np.maximum(conA,ss(R*1.05,R*.6,d)); crat=np.maximum(crat,ss(.075*vr,.045*vr,d))
    th=np.arctan2(Zs-vz,Xs-vx); gul=np.maximum(gul,(.5+.5*np.sin(th*19+2*np.sin(th*5+vx)+N(9,abs(int(vx))+50,2)*1.2))*ss(R,R*.25,d)*ss(.07*vr,.16*vr,d))
tot=h+con
# ---------------- the lands (each one place on the map)
def blob(cx_,cy_,rx,rz,k=1.5):
    rx*=1.32; rz*=1.32
    x,z=C(cx_,cy_); return np.clip(k*(1.05-np.hypot((Xq-x)/rx,(Zq-z)/rz)),0,1)
W={}
NR=1-ss(610,860,Zs+wz*1.6+26*N(60,81,2))      # v6.6 · nearness to Nor'Chorthal: 1 at the isthmus, 0 in the deep south
HT=ss(800,1010,Zs+wz*1.4)                          # heat of the deep south
W['green']=np.maximum(blob(856,203,84,40),blob(800,186,52,30))                       # the vale of fertile ash
W['obs']=np.maximum(blob(655,246,150,62),blob(545,240,80,36))                        # the obsidian plain
W['dune']=np.maximum(blob(938,262,125,72),blob(905,320,80,40))                      # the ash desert
W['rust']=np.maximum(blob(925,460,130,62),blob(850,455,90,60))                       # the rust canyons
W['old']=np.clip(NR*(1.15+.55*N(34,82,3))-.25,0,1); W['old']*=1-W['green'] # the old cooled west: scrub and dry woods
W['jung']=np.maximum(blob(1150,470,120,90),blob(760,625,120,50)); W['jung']=np.maximum(W['jung'],np.maximum(blob(985,565,70,60),blob(1090,575,70,60)))
W['jung']*=ss(75,115,dist[2])*(.62-.2*(dist[2]<330))
W['spr']=np.maximum(blob(690,480,120,48),blob(770,500,70,60))                         # the steaming springs of the south coast
tex=lambda c1,c2,t:(np.array(c1,np.float32)*(1-t[...,None])+np.array(c2,np.float32)*t[...,None])
n1=np.clip(.5+.28*N(24,1),0,1); n2=np.clip(.5+.3*N(5,2,3),0,1); n3=N(1.6,3,1); n4=np.clip(.5+.3*N(11,4,3,.6),0,1)
base=tex([54,49,49],[108,94,85],np.clip(.5*n1+.3*n2+.2*n4+.10*n3,0,1))                             # basalt
mt=ss(9,20,h+2*(n2-.5)); base=mixc=base*(1-mt[...,None])+tex([92,82,76],[134,122,112],n2)*mt[...,None]
def over(b,c,w): w=np.clip(w,0,1)[...,None]; return b*(1-w)+c*w
sl=np.hypot(*np.gradient(tot))/KM; steep=ss(.7,1.6,sl); hmap=h
flat=1-mt*.85
col=base
# forests come in whole woods with a clear edge
wood=lambda seed,km,th,sf=.16: ss(th,th+sf,N(km,seed,4,.55))
grain=np.clip(1+.16*N(1.3,6,1)+.12*N(2.6,7,1),.6,1.45)
FO=tex([30,58,30],[54,88,42],n4)*grain[...,None]; GR=tex([104,120,56],[150,150,78],n4)*(1+.05*n3)[...,None]
ag=up1(np.log10(A+1),1); damp=ss(2.7,3.7,ag)
col=over(col,tex([84,88,50],[128,124,70],n4),ss(.2,.75,W['old'])*(1-.55*mt)*.80); burn=HT*np.clip(.5+.5*N(30,83,3),0,1)*(1-W['jung']); col=col*(1-.34*burn[...,None]); col=over(col,tex([72,40,34],[112,62,46],n2),burn*.45); col=over(col,FO*1.1,ss(.25,.6,W['old'])*flat*np.maximum(wood(41,20,.62),.5*damp))
col=over(col,GR,ss(.25,.55,W['green'])*(1-.7*mt)); col=over(col,FO*1.15,ss(.25,.55,W['green'])*(1-.6*mt)*np.maximum(wood(42,18,.25),.5*damp))
col=over(col,FO*1.1,ss(.2,.5,W['jung'])*(1-.35*mt)*np.maximum(.35,wood(43,22,-.2))); 
ob=ss(.25,.6,W['obs'])*flat; glass=np.clip(1-np.abs(N(13,44,3,.6))*2.6,0,1)**2
col=over(col,tex([30,29,36],[52,50,60],n2)+(glass*46)[...,None]*np.array([.75,.85,1.15]),ob)
du=ss(.25,.6,W['dune'])*(1-.7*mt); ph=(Xq*.42+Zs*.9)*.42+N(14,45,2)*2.2; dun=.5+.5*np.sin(ph); dun=dun**1.6
col=over(col,tex([160,148,132],[190,178,160],.6*n1+.4*n2),du)
ru=ss(.25,.6,W['rust'])*(1-.5*mt); st=.5+.5*np.sin(h*2.3+n2*1.2)
col=over(col,tex([112,68,52],[168,112,80],.45*st+.55*n4),ru); col=over(col,np.array([86,46,38],np.float32)[None,None],ru*ss(2.4,3.6,ag)*.75)
sp=ss(.25,.6,W['spr'])*flat; col=over(col,tex([128,114,92],[172,158,130],n4),sp*.8)
col=over(col,np.array([128,118,108],np.float32)*(.86+.3*n2)[...,None],steep*(1-conA)*.55*(1-du))
# pale ash caps on the high ranges, ash fans round the cones
col=over(col,np.array([188,182,176],np.float32)*(.92+.14*n2)[...,None],ss(24,34,h+4*(n2-.5))*(1-steep*.5)*.8)
col=over(col,tex([70,66,66],[132,126,122],np.clip(.35+.5*gul+.3*(n2-.5),0,1)),conA*.92)
fan=ss(150,60,seg([(160,925),(262,960),(330,925)],Xq,Zq)[0]*2.2)*(1-conA)*.55; col=over(col,np.array([146,138,132],np.float32)[None,None]*(.9+.2*n2)[...,None],fan*(1-W['green']))
# ---------------- light from the north-west, as in the northern painting (fine relief only; the large shape is lit by the 3D sun)
det=tot-nd.gaussian_filter(tot,9)*.75+.35*N(3.2,77,2); gz,gx=np.gradient(nd.gaussian_filter(det,.6)); lit=np.clip(1+(gx*.62+gz*.66)*.40,.45,1.6); col=col*lit[...,None]
hollow=np.clip((nd.gaussian_filter(tot,7)-tot)*.035,-.12,.3); col*=(1-hollow)[...,None]
# ---------------- water: one river system in the green vale, a lake, spring pools
import math
def smoothline(pts,seed,amp=5,step=1.5):
    p=np.array(pts,float); t=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; from scipy.interpolate import CubicSpline
    u=np.arange(0,t[-1],step); q=np.stack([CubicSpline(t,p[:,0])(u),CubicSpline(t,p[:,1])(u)],1); r=np.random.default_rng(seed)
    for wl,am in((55,amp),(20,amp*.45)):
        k=nd.gaussian_filter1d(r.standard_normal(len(u)),wl/step/3); k/=k.std()+1e-6; k*=np.minimum(1,np.minimum(u,t[-1]-u)/25)
        d=np.gradient(q,axis=0); d/=np.hypot(*d.T)[:,None]+1e-9; q=q+np.stack([-d[:,1],d[:,0]],1)*(k*am)[:,None]
    return q
from scipy.spatial import cKDTree
def dline(q,w0,w1):   # signed distance outside a line whose width goes w0 -> w1
    d,i=cKDTree(q).query(np.stack([Xs.ravel(),Zs.ravel()],1),distance_upper_bound=40); i=np.minimum(i,len(q)-1); w=w0+(w1-w0)*i/len(q)
    return (np.where(np.isfinite(d),d,99)-w).reshape(S)
wd=np.full(S,99,np.float32)
V=lambda q:[C(*p) for p in q]
for q,s,w0,w1 in [(V([(905,252),(884,226),(868,212),(854,204)]),1,.9,2.0),(V([(832,306),(838,268),(842,236),(850,206)]),2,.8,1.8),(V([(742,176),(780,188),(815,200),(850,204)]),3,.8,2.0),
                  (V([(854,202),(880,186),(915,172),(945,164),(978,158)]),4,2.0,3.4)]:
    wd=np.minimum(wd,dline(smoothline(q,s),w0,w1))
lx,lz=C(852,204); lake=(np.hypot((Xs+N(16,61,3)*9-lx)/34,(Zs+N(16,62,3)*9-lz)/17)-1)*17; isl=np.hypot(Xs-lx-9,Zs-lz+1)-4.2; lake=np.maximum(lake,-isl); wd=np.minimum(wd,lake)
pools=np.full(S,99,np.float32); 
for px,py,r in [(672,474,4.6),(690,484,3.2),(708,476,3.8),(650,478,2.8),(728,492,3.4),(765,505,3.6),(782,517,2.6),(612,262,4.0),(690,232,3.4),(640,228,2.8)]:
    x,z=C(px,py); pools=np.minimum(pools,np.hypot(Xs+N(6,63,2)*1.6-x,Zs+N(6,64,2)*1.6-z)-r)
def water_paint(col,wd,deep,shal,bank,dw=7):
    col=over(col,np.array(bank,np.float32)[None,None],ss(2.4,.2,wd)*.75*(wd>-.3)); w=ss(.55,-.45,wd); return over(col,tex(shal,deep,ss(0,dw,-wd*2)),w)
col=water_paint(col,wd,[16,52,92],[44,112,140],[122,112,72]); 
col=over(col,np.array([206,150,64],np.float32)[None,None],ss(3.2,.4,pools)*.85); col=over(col,np.array([222,212,168],np.float32)[None,None],ss(1.2,.0,pools)*.8); col=over(col,tex([92,206,196],[20,120,150],ss(0,2.6,-pools)),ss(.4,-.4,pools))
# ---------------- lava: named rivers of fire from the craters to the sea, lakes at the bends, dark cooled levees
lint=np.zeros(S,np.float32); lava=np.zeros(S,np.float32); crust=np.zeros(S,np.float32)
LR=[(V([(800,345),(775,318),(748,292),(722,268),(690,252),(655,246),(612,238),(560,232),(520,240),(498,248)]),11,1.0,1.9),   # west across the obsidian plain
    (V([(800,345),(830,356),(858,362),(888,354),(915,342),(940,330)]),12,1.0,1.8),                                               # east to the bay
    (V([(800,345),(798,372),(802,398),(806,425),(812,462),(822,490),(832,512)]),13,1.0,2.2),                                      # south to the boiling coast
    (V([(640,455),(664,430),(700,410),(740,404),(775,410),(806,425)]),14,1.0,1.8),                                                # from the southern volcano to the great fire lake
    (V([(640,455),(610,432),(572,418),(530,412),(488,420),(450,436),(425,462),(412,486)]),15,1.0,2.2),                            # west through the old green vale
    (V([(640,455),(634,478),(622,500),(610,520)]),19,1.0,1.8),(V([(488,420),(452,404),(410,398),(362,404),(318,420),(290,442)]),20,1.0,1.6),
    (V([(1141,382),(1128,402),(1108,420),(1085,430)]),16,.8,1.4),(V([(806,425),(840,432),(872,425),(905,436)]),17,.9,1.2),(V([(655,246),(662,226),(655,206),(640,196)]),18,.9,.8)]
for q,s,w0,w1 in LR:
    g=dline(smoothline(q,s,6),w0,w1); br=.45+.55*np.clip(.75+.6*N(6,s+70,2),0,1); lava=np.maximum(lava,ss(.5,-.6,g)*br)
    # v6.4 · heat of the ground, not a line: strong and weak stretches, wide and narrow; the shader opens the cracks of the crust by it
    m1=np.clip(.62+.42*N(26,s+40,2),.12,1.05); g2=g+N(9,s+20,3)*2.4; wr=2.5+7*np.clip(.5+.5*N(38,s+60,2),0,1); lint=np.maximum(lint,np.exp(-np.maximum(g2,0)/wr)*m1); crust=np.maximum(crust,ss(15,0,g2+3*N(5,s+21,2)))
for px,py,rx,rz,s in [(655,248,17,9,81),(806,428,12,9,82),(572,418,15,9,83),(450,436,10,7,85),(742,404,10,6,86),(888,350,10,7,84)]:
    x,z=C(px,py); g=(np.hypot((Xs+N(15,s,3)*5-x)/rx,(Zs+N(15,s+9,3)*5-z)/rz)-1)*rz; lava=np.maximum(lava,ss(.5,-.6,g)*.95); lint=np.maximum(lint,np.exp(-np.maximum(g+N(7,s+30,3)*2,0)/6)*1.0); crust=np.maximum(crust,ss(14,.5,g+3*N(5,s+31,2)))
# short streams on the cones
for k,((vx,vz,vr,vh)) in enumerate(VC):
    r=np.random.default_rng(90+k); nq=5 if vr>70 else 4; a0=r.random()*6.28
    for m in range(nq):
        th=a0+6.283*m/nq+r.normal()*.18; L=vr*(.18+.34*r.random()); q=[(vx+math.cos(th+.10*math.sin(u*5+m))*(vr*.05+u*L),vz+math.sin(th+.10*math.sin(u*5+m))*(vr*.05+u*L)) for u in np.linspace(0,1,7)]
        g=dline(smoothline(q,100+k*10+m,1.6),1.0,.25); lava=np.maximum(lava,ss(.5,-.5,g)*.95); lint=np.maximum(lint,np.exp(-np.maximum(g+.8*N(4,140+k*10+m,2),0)/2.0)*np.clip(.75+.4*N(12,150+k*10+m,2),.2,1)); crust=np.maximum(crust,ss(5,.5,g)*.7)
rv=np.minimum(np.abs(N(44,84,4,.55)),np.abs(N(30,86,4,.55))*1.25+.02); vein=HT*ss(.10,.0,rv)*np.clip(.22+.55*N(40,85,2),0,.62)*(1-W['jung'])*(1-ss(.3,.8,W['rust'])*.5); lint=np.maximum(lint,vein); crust=np.maximum(crust,HT*ss(.3,.03,rv)*.75)
lava=np.maximum(lava,crat)*land; lava*=1-ss(.4,-.4,wd); lint=np.maximum(lint,crat)*land*(1-ss(.4,-.4,wd))
col=over(col,np.array([38,31,31],np.float32)[None,None]*(.85+.35*n2)[...,None],np.clip(crust,0,1)*.8)
glow=nd.gaussian_filter(lint,3); col=over(col,np.array([120,46,24],np.float32)[None,None],np.clip(glow*.5,0,.32))
# ---------------- coast: cliffs, black sand, steam where fire meets the sea
dsea=nd.distance_transform_edt(land)*KM; dl=nd.distance_transform_edt(~land)*KM
beach=ss(.1,.7,N(34,65,2)); col=over(col,np.array([58,54,56],np.float32)[None,None],ss(4.5,.5,dsea)*beach*.85*(1-lava)); col=over(col,np.array([146,122,100],np.float32)*(.8+.4*n2)[...,None],ss(3.4,.8,dsea)*(1-beach)*.75*(1-lava))
# ---------------- put it on the world skin
B=np.asarray(Image.open('/tmp/v66/U_all.png')).astype(np.float32)
# outside the realm the brown patches on Nor'Chorthal's own south coast go back to its grass and tan
o=B[j0:j1,i0:i1].copy()
Lm=(a*np.array([.3,.59,.11])).sum(-1); rel=np.clip(Lm/(nd.gaussian_filter(Lm,5)+1),.75,1.3)
oth=nd.gaussian_filter((bm&other).astype(np.float32),7)*1.4; oth=np.clip(oth,0,1)*land*ss(365,450,Zs)
gt=tex([116,122,60],[158,142,84],n4)*rel[...,None]; gt=over(gt,FO*1.2,wood(48,16,.5)); gt=over(gt,np.array([176,152,110],np.float32)[None,None],ss(4,.5,dsea)*.8); o=over(o,gt,oth)
# sea near the new coast: keep it blue where the old skin had land edges
r2=realm*land
seaC=over(o,tex([44,120,150],[12,44,86],ss(0,14,dl)),(~land)*nd.binary_dilation(realm>.2,iterations=18)*ss(16,10,dl))
steam=np.clip(nd.gaussian_filter(lava,7)*7,0,1)*(~land)*ss(16,2,dl); seaC=over(seaC,np.array([196,214,218],np.float32)[None,None],steam*np.clip(.5+.5*N(6,66,2),0,1)*.75)
out=np.where(land[...,None],over(o,col,r2),seaC)
B[j0:j1,i0:i1]=np.clip(out,0,255); Image.fromarray(B.astype(np.uint8)).save('/tmp/v66/U_s.png')
vg=np.clip(1-1.0*np.maximum.reduce([W['green'],W['old'],W['jung'],W['dune']]),0,1)*(1-.6*mt); crk=np.maximum(np.maximum(ob,(.36+.44*HT)*vg),np.clip(crust,0,1))*(1-ss(1,-.5,wd))
wS=np.maximum.reduce([ss(.25,.6,W['old'])*flat*np.maximum(wood(41,20,.62),.5*damp),ss(.25,.55,W['green'])*(1-.6*mt)*np.maximum(wood(42,18,.25),.5*damp),ss(.2,.5,W['jung'])*(1-.35*mt)*np.maximum(.35,wood(43,22,-.2))])*(1-np.clip(crust,0,1))*ss(1.5,5,wd)*ss(1,4,dsea)
np.savez('/tmp/v66/south_out.npz',lint=lint*realm,dune=du*realm*(1-np.clip(crust,0,1)),crk=crk*realm*land,woods=wS*realm*land,h=h,lava=lava*realm,realm=realm*land,wd=np.minimum(wd,pools),land=land,box=[j0,j1,i0,i1])
Image.fromarray(B[2250:3850,2000:4750].astype(np.uint8)).resize((1800,1047),Image.LANCZOS).save('/tmp/v66/s.jpg',quality=90)
