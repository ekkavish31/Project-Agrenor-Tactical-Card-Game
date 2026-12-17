import sys, time, json
sys.path.insert(0,'/tmp/wmtools')
from ph import *
from erode import *
from skimage.morphology import skeletonize
T0=time.time()
W,Hh=1596,1124; KM=1.15387
ld=lambda f: np.asarray(Image.open('/mnt/user-data/uploads/'+f).convert('RGB').resize((W,Hh),Image.LANCZOS)).astype(np.float32)
H=ld('38d0c202-H.png'); C=ld('3983df11-C.png'); B=ld('a0d96887-B.webp')
def match(src,ref):
    out=np.empty_like(src)
    for k in range(3):
        s=src[...,k].ravel(); r=np.sort(ref[...,k].ravel()); q=np.argsort(np.argsort(s))/(s.size-1)
        out[...,k]=np.interp(q,np.linspace(0,1,r.size),r).reshape(src.shape[:2])
    return out
Hm=0.75*match(H,B)+0.25*H
L=Hm.mean(-1,keepdims=True); Hm=L+(Hm-L)*0.85
# ---- the north from C: its flat snow plateau (lore: Nul'Duum is a high snow plateau with valleys), blended softly
fC=feats(C,KM); fH=feats(H,KM)
snowC=fC['snow']; mC,_=nblur(fC['L'],np.ones_like(fC['L']),3); 
plC=nd.gaussian_filter(snowC.astype(np.float32),6)
north=np.zeros((Hh,W),np.float32); north[:int(Hh*0.42),:int(W*0.62)]=1; north=nd.gaussian_filter(north,25)
wN=np.clip(plC*1.4,0,1)*north
Cm=0.8*match(C,B)+0.2*C
img=Hm*(1-wN[...,None])+Cm*wN[...,None]
# ---- clean the fine "seed dots and fibres": thin bright or dark marks narrower than ~5 px, never on water or its banks
f=feats(img,KM); water=f['water']; wprot=nd.binary_dilation(water,iterations=3)
Lm=img.mean(-1)
op=nd.grey_opening(Lm,size=(5,5)); cl=nd.grey_closing(Lm,size=(5,5))
m=np.clip((Lm-op-10)/25,0,1)+np.clip((cl-Lm-10)/25,0,1)
m=nd.gaussian_filter(np.clip(m,0,1),1.0)*(1-wprot)
mount=nd.gaussian_filter((f['rock']|f['snow']).astype(np.float32),4)
m*=1-0.7*np.clip(mount*1.5,0,1)        # mountains keep their own detail
med=np.dstack([nd.median_filter(img[...,k],size=5) for k in range(3)])
img=img*(1-m[...,None])+med*m[...,None]
Image.fromarray(img.clip(0,255).astype(np.uint8)).save('/tmp/nz/paint.png')
np.save('/tmp/nz/wN.npy',wN)
print('paint',time.time()-T0)
