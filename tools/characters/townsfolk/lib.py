# Shared helpers of the townspeople parts (see kit.py). Needs numpy, opencv, scipy, Pillow and a checkout of agrenor-assets beside this repository (or AGRENOR_ASSETS).
import numpy as np,cv2,re,os
from PIL import Image,ImageDraw
R=os.path.dirname(os.path.abspath(__file__))+'/../../../';A=os.environ.get('AGRENOR_ASSETS',R+'../agrenor-assets')+'/';V=A+'village-town/'
s=open(R+'js/character-scale-adjust-data.js').read()
G=lambda k:float(re.search(r'"%s":([\d.]+)'%k,s)[1])/1.1034
def path(k,d='sw',p='stand'):
    return V+(f'vendors/{k}-{d}.webp' if k in('f1','f2','f3','g1','g4') else f'npc/{k}/{d}-{p}.webp') if k!='F' else A+'tactics/imported/idle-sw-mwcast2-f/frame-01.webp'
def norm(k,d='sw',p='stand',z=1):
    im=Image.open(path(k,d,p)).convert('RGBA');g=1 if k=='F' else G(k);n=np.array(im).astype(np.float32);n[...,:3]*=n[...,3:]/255;M=np.float32([[g*z,0,192*z-192*g*z],[0,g*z,360*z-360*g*z]]);return cv2.warpAffine(n,M,(384*z,384*z),flags=cv2.INTER_CUBIC)
def show(items,out,cols,box=(80,0,304,372),z=2,grid=True):
    w,h=(box[2]-box[0])*z,(box[3]-box[1])*z;W=np.full((h*-(-len(items)//cols),w*cols,3),(151,168,128),np.float32)
    for i,(n,a) in enumerate(items):
        a=cv2.resize(a,(384*z,384*z),interpolation=cv2.INTER_CUBIC) if a.shape[0]!=384*z else a
        a=np.clip(a,0,255)[box[1]*z:box[3]*z,box[0]*z:box[2]*z];r,c=divmod(i,cols);t=W[r*h:r*h+h,c*w:c*w+w];t[:]=t*(1-a[...,3:]/255)+a[...,:3]
    im=Image.fromarray(W.clip(0,255).astype(np.uint8));d=ImageDraw.Draw(im)
    for i,(n,a) in enumerate(items):
        r,c=divmod(i,cols);d.text((c*w+4,r*h+4),n,fill='blue')
        if grid:
            for g in range((box[1]+19)//20*20,box[3],20):d.line((c*w,r*h+(g-box[1])*z,c*w+w,r*h+(g-box[1])*z),fill=(200,90,90));d.text((c*w,r*h+(g-box[1])*z),str(g),fill='red')
            for g in range((box[0]+19)//20*20,box[2],20):d.line((c*w+(g-box[0])*z,r*h,c*w+(g-box[0])*z,r*h+h),fill=(200,130,130));d.text((c*w+(g-box[0])*z,r*h+12),str(g),fill='blue')
    im.save(out,quality=88)
