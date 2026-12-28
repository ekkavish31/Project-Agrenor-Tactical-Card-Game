#!/usr/bin/env python3
"""v98.1723 · cuts the two sheets of Mip's portraits (flat #00FF00) into assets/portraits/mip-<mood>.webp.
Run from the repo root:  python3 tools/cut-mip-portraits.py <folder with M1.png (2x2) and M2.png (2x1)>
All six share one scale and one ground line (900x900), so Mip does not grow or jump when the mood changes.  needs: Pillow numpy scipy"""
import sys
from PIL import Image
import numpy as np
from scipy import ndimage as nd
SHEETS = sys.argv[1] + "/"; O = "assets/portraits/"
S=900
for f,cells in (('M1.png',[('neutral',0,0),('happy',1,0),('worry',0,1),('sad',1,1)]),('M2.png',[('dark',0,0),('waver',1,0)])):
    im=np.array(Image.open(SHEETS+f).convert('RGB')).astype(np.float32)
    for n,cx,cy in cells:
        c=im[cy*1024:cy*1024+1024,cx*1024:cx*1024+1024]
        r,g,b=c[...,0],c[...,1],c[...,2]
        k=g-np.maximum(r,b)                       # how green
        a=np.clip(1-(k-8)/(200-8),0,1); a[k>235]=0
        lab,m=nd.label(a>.5); sz=np.bincount(lab.ravel());sz[0]=0; keep=nd.binary_dilation(lab==sz.argmax(),iterations=3)
        near=nd.binary_dilation(a<.02,iterations=4)
        a=np.where(near,a,np.where(k>60,a,1.))*keep
        g2=np.minimum(g,np.maximum(r,b))   # nothing on Mip is green
        # un-mix the edge: C = a*F + (1-a)*green
        A=np.maximum(a,.05)[...,None]; F=np.stack([r,np.minimum(g2,255),b],-1)
        F[...,0]=r/A[...,0];F[...,2]=b/A[...,0];F[...,1]=np.minimum((g-(1-a)*255)/A[...,0],np.maximum(F[...,0],F[...,2]))
        F=np.where((a<1)[...,None],F,np.stack([r,g2,b],-1)).clip(0,255)
        rgba=np.dstack([F,a*255]).astype(np.uint8)
        p=Image.fromarray(rgba);bb=p.getchannel('A').point(lambda v:255*(v>20)).getbbox();print(n,bb,bb[2]-bb[0],bb[3]-bb[1],'green left',int(((k>20)&(a>.9)).sum()))
        p=p.crop(bb);C=Image.new('RGBA',(S,S));C.paste(p,((S-p.width)//2,S-8-p.height));C.save(O+f'mip-{n}.webp',quality=92,method=6)
