import numpy as np
from scipy import ndimage as nd
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
X0,Z0,KM=-3336.,-2088.,7746./7680
SPINE=[[100,-1700],[170,-1150],[210,-900],[480,-700],[660,-450],[830,-290],[930,-100],[920,80],[870,260],[900,700],[950,1400]]
def ss(a,b,x):
    t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def lineX(Z):
    zs=[p[1] for p in SPINE]; xs=[p[0] for p in SPINE]; return np.interp(Z,zs,xs)
def noise(shape,scale_px,seed,octaves=1,gain=0.5):
    rng=np.random.default_rng(seed); out=np.zeros(shape,np.float32); amp=1.; tot=0
    for o in range(octaves):
        sc=scale_px/(2**o)
        # make at reduced res then zoom
        f=max(1,int(sc/4)); sh=(shape[0]//f+3,shape[1]//f+3)
        r=nd.gaussian_filter(rng.standard_normal(sh).astype(np.float32),sc/f)
        r/= r.std()+1e-6
        if f>1: r=nd.zoom(r,f,order=1)
        out+=amp*r[:shape[0],:shape[1]]; tot+=amp; amp*=gain
    return out/tot
def regions(Xw,Zw):
    lx=lineX(Zw)
    east=ss(lx+40,lx+120,Xw)*np.maximum(ss(-1080,-960,Zw),ss(450,600,Xw))*(1-ss(620,760,Zw)*(Xw<1300))
    north=ss(-400,-600,Zw)*(1-east)
    south=ss(380,470,Zw)*(Xw<1300)*(1-east)
    west=ss(-880,-980,Xw)
    return north,east,south,west
