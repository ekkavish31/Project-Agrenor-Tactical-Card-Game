import sys; sys.path.insert(0,'/tmp/rcs')
from common import *
def lum(a): return a[...,0]*0.3+a[...,1]*0.59+a[...,2]*0.11
def recolor_ne(img, Xw, Zw, Hs, Sl, px_km, seed=1, valid=None):
    a=img.astype(np.float32)
    r,g,b=a[...,0],a[...,1],a[...,2]
    water=(b>r+25)&(b>g+5)
    north,east,south,west=regions(Xw,Zw)
    L=lum(a)+1
    s=lambda km: max(0.6,km/px_km)
    # --- smooth staircase lake/coast edges in the east
    wm=water.astype(np.float32)
    wn=nd.gaussian_filter(wm,s(2.2))>0.5
    eastm=east>0.01
    wcol=np.stack([nd.gaussian_filter(a[...,c]*wm,s(4)) for c in range(3)],-1)/np.maximum(nd.gaussian_filter(wm,s(4)),1e-3)[...,None]
    tow=eastm&wn&~water; a[tow]=wcol[tow]
    water2=np.where(eastm,wn,water)
    # --- north: snow
    D=np.clip(L/nd.gaussian_filter(L,s(5)),0.8,1.18)**0.75
    rockW=ss(0.9,2.0,Sl)
    forest=(g>r*1.1)&(g>b*1.2)&(L<125)
    n1=noise(L.shape,s(30),seed,3)
    snow=np.array([238,242,248],np.float32)*(1+0.025*n1)[...,None]*D[...,None]
    rockc=(a*0.55+np.array([120,118,118])*0.45)
    snowf=a*np.array([0.55,0.62,0.7])*0.85
    snowf=snowf*0.3+snow*0.7
    land=~water2
    cov=north*(1-0.8*rockW)*land
    tgt=np.where(forest[...,None],snowf,snow)
    tgt=np.where((rockW>0.5)[...,None], rockc*(1-0.5)+snow*0.5, tgt)
    a=a*(1-cov[...,None])+tgt*cov[...,None]
    # --- east: dark green old-growth forest (keeps the picture's own canopy and relief detail, recoloured)
    nb=noise(L.shape,s(18),seed+2,3); nf=noise(L.shape,s(1.2),seed+3,1)
    De=np.clip(L/nd.gaussian_filter(L,s(3)),0.6,1.5)
    Dm=np.clip(nd.gaussian_filter(L,s(3))/nd.gaussian_filter(L,s(25)),0.75,1.3)
    hi=np.array([44,86,40],np.float32); lo=np.array([22,48,26],np.float32)
    t=np.clip(0.5+0.22*nb,0,1)[...,None]
    F=lo*(1-t)+hi*t
    F=F*((De**1.25)*(Dm**0.5)*(1+0.07*nf))[...,None]
    # thin dark shore along lakes and rivers
    dw=nd.distance_transform_edt(~water2)*px_km
    F=F*(1-0.25*ss(1.5,0.,dw))[...,None]+np.array([70,66,48])*(0.35*ss(1.2,0.,dw))[...,None]
    # a few other lands among the trees: meadows, open woodland, marsh by the lakes, rocky tops
    pm=noise(L.shape,s(26),seed+11,3); pw=noise(L.shape,s(9),seed+12,2)
    tex=(De**1.1)[...,None]
    mead=ss(0.95,1.25,pm+0.25*pw)
    wood=ss(0.45,0.85,pm+0.25*pw)*(1-mead)
    marsh=ss(7,1.5,dw)*ss(0.3,0.8,pw)*(1-mead)
    rocky=ss(10,16,Hs)*ss(0.2,0.7,noise(L.shape,s(6),seed+13,2))
    F=F*(1-0.55*wood[...,None])+np.array([62,104,46],np.float32)*tex*(0.55*wood[...,None])
    F=F*(1-mead[...,None])+(np.array([122,140,64],np.float32)*(1+0.08*nb)[...,None])*tex*mead[...,None]
    F=F*(1-0.7*marsh[...,None])+np.array([74,92,56],np.float32)*tex*(0.7*marsh[...,None])
    F=F*(1-0.75*rocky[...,None])+np.array([118,110,98],np.float32)*tex*(0.75*rocky[...,None])
    rockE=ss(16,26,Hs)
    cove=east*land*(1-rockE)
    cove=np.where(water2,0,cove)
    a=a*(1-cove[...,None])+F*cove[...,None]
    if valid is not None: a=np.where(valid[...,None],a,img)
    return np.clip(a,0,255).astype(np.uint8), water2
