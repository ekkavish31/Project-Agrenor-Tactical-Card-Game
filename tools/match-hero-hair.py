#!/usr/bin/env python3
"""Match the hair colour of the male hero's walk frames (SW; SE = the same frames mirrored) to his standing picture.
usage: python3 tools/match-hero-hair.py [--write]   (without --write only prints / writes a preview)
Hair = head area (top 20% of the figure) pixels that are saturated brown-orange; the face (skin) is less saturated and is left alone.
The gain is fitted per channel (mean of the hair pixels), then applied with a soft mask so the hair edge does not get a halo."""
import sys, glob, colorsys
import numpy as np
from PIL import Image
IMP='assets/tactics/imported/'
IDLE=IMP+'idle-sw-mwfkzn64-62zu/frame-01.webp'
WALK=sorted(glob.glob(IMP+'walk-sw-mwr6501b-z1ea/frame-*.webp'))
def hsv(a):
    r,g,b=[a[...,i]/255. for i in range(3)]
    mx=np.maximum(np.maximum(r,g),b); mn=np.minimum(np.minimum(r,g),b); d=mx-mn+1e-9
    h=np.where(mx==r,((g-b)/d)%6,np.where(mx==g,(b-r)/d+2,(r-g)/d+4))*60
    return h,np.where(mx>0,d/(mx+1e-9),0),mx
def hair_mask(im):
    a=np.asarray(im.convert('RGBA')).astype(float); al=a[...,3]
    ys=np.where(al.max(1)>200)[0]; top,bot=ys[0],ys[-1]; lim=top+int((bot-top)*0.20)
    h,s,v=hsv(a[...,:3]); m=(al>200)&(h>6)&(h<32)&(s>0.45)&(v<0.85)
    m[lim:]=False
    return m,a
mi,ai=hair_mask(Image.open(IDLE)); tgt=ai[mi][:,:3].mean(0)
print('idle hair mean',tgt.round(1),'px',mi.sum())
write='--write' in sys.argv
for p in WALK:
    im=Image.open(p); m,a=hair_mask(im); cur=a[m][:,:3].mean(0); g=tgt/cur
    # fit on brightness AND keep shading: scale each channel
    soft=np.asarray(Image.fromarray((m*255).astype('uint8')).filter(__import__('PIL.ImageFilter',fromlist=['x']).GaussianBlur(1.2))).astype(float)/255
    out=a.copy(); rgb=a[...,:3]*g; out[...,:3]=a[...,:3]*(1-soft[...,None])+np.clip(rgb,0,255)*soft[...,None]
    res=Image.fromarray(out.astype('uint8'),'RGBA')
    if p.endswith('frame-01.webp'): res.save('/tmp/hair_after.png'); print('gain',g.round(3),'cur',cur.round(1))
    if write: res.save(p,'WEBP',quality=95,method=6)
print('written' if write else 'dry run')
