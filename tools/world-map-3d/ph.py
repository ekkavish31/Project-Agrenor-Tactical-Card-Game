import numpy as np, sys
from PIL import Image
from scipy import ndimage as nd
WWp='/home/user/project-agrenor-tactical-card-game/docs/lore/maps/world-wide.webp'
HDp='/home/user/project-agrenor-tactical-card-game/docs/lore/maps/norchorthal-close-hd.webp'
OUT='/tmp/wm/ph/'
def feats(A, px_km):
    r,g,b=A[...,0],A[...,1],A[...,2]
    mx=A.max(-1); mn=A.min(-1); L=0.3*r+0.59*g+0.11*b
    water=((b-r)/(b+1)>0.5)&(b>40)&(b>=g*0.85)
    snow=(mn>140)&(mx-mn<55)
    forest=(g>r*1.2)&(g>b*1.4)&(mx<120)&~water
    grass=(g>=r*0.82)&(b<g*0.72)&(mx>=90)&~water&~snow
    lava=(r>g*1.45)&(r>140)
    rock=~water&~snow&~forest&~grass&~lava
    s=max(1.0,3.0/px_km)  # ~3 km window
    m1=nd.gaussian_filter(L,s); m2=nd.gaussian_filter(L*L,s)
    en=np.sqrt(np.maximum(m2-m1*m1,0))
    return dict(L=L,water=water,snow=snow,forest=forest,grass=grass,lava=lava,rock=rock,en=en)
def save(a,name,lo=None,hi=None):
    a=np.asarray(a,np.float32); lo=a.min() if lo is None else lo; hi=a.max() if hi is None else hi
    Image.fromarray(np.clip((a-lo)/(hi-lo+1e-9)*255,0,255).astype(np.uint8)).save(OUT+name)
if __name__=='__main__':
    WW=np.asarray(Image.open(WWp).convert('RGB')).astype(np.float32)
    f=feats(WW,2.5158)
    cls=np.zeros(WW.shape,np.uint8)
    for k,c in [('grass',(150,160,60)),('forest',(20,90,20)),('rock',(140,100,70)),('snow',(240,240,250)),('water',(10,40,120)),('lava',(255,60,0))]:
        cls[f[k]]=c
    Image.fromarray(cls).save(OUT+'cls.png')
    save(f['en'],'en.png',0,60)

def ss(a,b,x):
    t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def nblur(v,m,s):
    """blur v over the mask m only (normalized convolution)"""
    num=nd.gaussian_filter(v*m,s); den=nd.gaussian_filter(m.astype(np.float32),s)
    return num/np.maximum(den,1e-4), den
def heights(A, KM, dbg=False):
    f=feats(A,KM); px=lambda km: km/KM
    water=f['water']; land=~water
    # sea = big water touching the border; the rest are rivers and lakes
    op=nd.binary_opening(water,iterations=2)
    lab,n=nd.label(op); edge=set(np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]]))-{0}
    sea=np.isin(lab,list(edge)); sea=nd.binary_dilation(sea,iterations=2)&water
    inw=water&~sea
    dC=nd.distance_transform_edt(~sea)*KM          # km from the sea (over land and inland water)
    dS=nd.distance_transform_edt(sea)*KM           # km into the sea
    L=f['L']; lf=land.astype(np.float32)
    # luminance texture over land only
    m1,_=nblur(L,lf,px(3)); m2,_=nblur(L*L,lf,px(3)); en=np.sqrt(np.maximum(m2-m1*m1,0))*lf
    rough=en>32
    rock=(f['rock']|f['lava']).astype(np.float32); snow=f['snow']
    R,_=nblur(rock+0.75*(snow&rough),lf,px(5))
    P,_=nblur((snow&~rough).astype(np.float32)+0.5*(snow&rough),lf,px(9))
    base=1.2+2.6*(1-np.exp(-dC/45))
    hm=13*R+68*ss(0.32,0.8,R)**1.2
    # ridges: the painting's light ridge crests / snow lines
    Lh,_=nblur(L,lf,px(5)); det=np.clip((L-Lh)/60,-1,1)
    det=nd.gaussian_filter(det,0.7)
    hm=hm+(5+16*ss(0.3,0.8,R))*det*ss(0.12,0.4,R)
    hp=16*ss(0.15,0.6,P)*(1-ss(0.45,0.85,R)*0.5)
    h=base+np.maximum(hm,hp+0.25*hm)
    h*=ss(0,22,dC)*0.75+0.25
    h=np.maximum(h,base*0.9)
    # river valleys: cut down toward the low country
    val=nd.gaussian_filter(inw.astype(np.float32),px(4))
    h=h-(h-base)*np.clip(val*2.2,0,0.85)
    h=np.where(inw,np.minimum(h-0.9,base*0.6-0.9) if False else h-0.9,h)
    h=np.where(inw&(base<3.2)&(h<3.5),-0.4,h)
    # the sea
    hs=-0.5-4.5*(1-np.exp(-dS/18))
    h=np.where(sea,hs,h)
    h=nd.gaussian_filter(h,0.6)
    if dbg: return h,dict(R=R,P=P,en=en,sea=sea,inw=inw,dC=dC)
    return h
def hill(h,KM,ex=1.0):
    gy,gx=np.gradient(h*ex,KM)
    n=np.dstack([-gx,-gy,np.ones_like(h)]); n/=np.linalg.norm(n,axis=-1,keepdims=True)
    l=np.array([-0.55,-0.72,0.42]); l/=np.linalg.norm(l)
    return np.clip((n*l).sum(-1),0,1)

def sfs(L, land, KM, ang_deg=-45, hp_km=6, alb_km=4):
    """shape from the painting's shading: faces turned to the light (upper left) are bright, so height rises toward the light"""
    lf=land.astype(np.float32)
    Lm,_=nblur(L,lf,alb_km/KM)
    q=np.clip((L-Lm)/np.maximum(Lm,30),-1,1)*lf
    # rotate so that the light comes from the left (-x), integrate along +x
    r=nd.rotate(q,ang_deg,reshape=True,order=1,mode='constant')
    hrot=-np.cumsum(r,axis=1)
    hrot-=nd.gaussian_filter(hrot,hp_km/KM)
    back=nd.rotate(hrot,-ang_deg,reshape=True,order=1,mode='constant')
    H,W=L.shape; bh,bw=back.shape; y0=(bh-H)//2; x0=(bw-W)//2
    return back[y0:y0+H,x0:x0+W]

def clean(m, min_px):
    lab,n=nd.label(m); 
    if n==0: return m
    sz=nd.sum(m,lab,range(1,n+1)); keep=np.zeros(n+1,bool); keep[1:]=sz>=min_px
    return keep[lab]
def heights2(A, KM, dbg=False, P_H=15, M_H=60):
    f=feats(A,KM); px=lambda km: km/KM
    water=f['water']; land=~water
    op=nd.binary_opening(water,iterations=2)
    lab,n=nd.label(op); edge=set(np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]]))-{0}
    sea=np.isin(lab,list(edge)); sea=nd.binary_dilation(sea,iterations=2)&water
    inw=water&~sea
    dC=nd.distance_transform_edt(~sea)*KM; dS=nd.distance_transform_edt(sea)*KM
    L=f['L']; lf=land.astype(np.float32)
    m1,_=nblur(L,lf,px(3)); m2,_=nblur(L*L,lf,px(3)); en=np.sqrt(np.maximum(m2-m1*m1,0))*lf
    rough=en>30
    rock=(f['rock']|f['lava']).astype(np.float32)*ss(3,12,dC); snow=f['snow']   # brown along the shore is beach, not mountain
    R,_=nblur(rock+0.8*(snow&rough),lf,px(3.5)); R*=lf
    Mm=(R>0.5)&land
    Mm=nd.binary_closing(Mm,iterations=1)
    big=clean(Mm,int(1500/KM/KM))           # ranges: more than ~1500 km²
    small=Mm&~big
    dM=nd.distance_transform_edt(big)*KM
    dm=nd.distance_transform_edt(small)*KM
    Ps,_=nblur((snow&~rough).astype(np.float32),lf,px(2.5)); Pm=(Ps>0.45)&land
    Pm=nd.binary_closing(Pm,iterations=2)&land; Pm=clean(Pm,int(400/KM/KM))
    dP=nd.distance_transform_edt(Pm)*KM
    base=0.3+3.0*(1-np.exp(-dC/40))
    Rb=nd.gaussian_filter(R,px(14))
    nearP=nd.gaussian_filter(Pm.astype(np.float32),px(18))
    # the creator: the north is high snow plateau, snow valleys and rivers (its rims stay low); Chel'Koranor is broken ash land, not one dome; Nor'Qrad keeps its full height
    reg=np.ones_like(R); H_,W_=R.shape
    reg[:int(H_*0.31),:int(W_*0.405)]=0.42
    reg[int(H_*0.66):,:]=0.62
    reg=nd.gaussian_filter(reg,px(45))
    hmount=M_H*reg*(1-np.exp(-dM/16))**1.15*(0.5+0.5*ss(0.35,0.7,Rb))*(1-0.4*ss(0.08,0.35,nearP))
    # the creator (16 Dec): the north and the south must leave room for people: plains and high plateaus, only the clearest mountains stay
    flat=np.zeros_like(R); flat[:int(H_*0.31),:int(W_*0.405)]=1; flat[int(H_*0.66):,:]=1; flat=nd.gaussian_filter(flat,px(45))
    keep=ss(0.6,0.85,Rb)
    upland=8*ss(0.25,0.55,Rb)*(1-np.exp(-dM/10))
    hmount=hmount*(1-flat)+flat*np.maximum(upland, hmount*(0.25+0.85*keep))
    hhill=np.minimum(9,dm*2.2)
    hpl=P_H*(1-np.exp(-dP/5))
    Lh,_=nblur(L,lf,px(5)); det=np.clip((L-Lh)/70,-1,1); det=nd.gaussian_filter(det,1.0)
    detw=ss(0.15,0.6,R)
    hhill=hhill*(1-0.5*flat); hpl=hpl*(1-0.25*flat)
    h=base+np.maximum(np.maximum(hmount,hhill),hpl+0.45*hmount)+det*(3+12*ss(0,20,dM))*detw*(1-0.65*flat)
    h=nd.gaussian_filter(h,0.8)
    val=nd.gaussian_filter(inw.astype(np.float32),px(3))
    h=h-(h-base)*np.clip(val*2.5,0,0.9)
    h=np.where(inw,h-0.8,h)
    h=np.where(inw&(h<3),np.minimum(h,-0.3),h)
    hs=-0.4-4.6*(1-np.exp(-dS/18))
    h=np.where(sea,hs,h)
    h=nd.gaussian_filter(h,0.5)
    if dbg: return h,dict(R=R,big=big,small=small,Pm=Pm,sea=sea,inw=inw,flat=flat)
    return h
def shade_img(h,KM,crop=None):
    hs=hill(h,KM)
    t=np.clip(h/80,0,1)[...,None]
    col=np.where((h<0)[...,None],[20,50,110],(1-t)*np.array([90,140,60])+t*np.array([240,240,240]))
    img=Image.fromarray((col*(0.35+0.75*hs[...,None])).clip(0,255).astype(np.uint8))
    return img.crop(crop) if crop else img
