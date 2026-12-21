"""FX cloth layer (preview tool, v98.1493): python3 fx_cloth.py <full.webp> <body.webp> <out-cloth.webp> — the cloth layer = pixels where the picture
rendered with the cloth faces differs from the one rendered without them (faces = site.fx cloth.faces). To move into tools/render-3d-batch."""
import sys
from PIL import Image, ImageFilter
import numpy as np
full,body,out=sys.argv[1:4]
f=np.array(Image.open(full).convert('RGBA')).astype(np.int16)
b=np.array(Image.open(body).convert('RGBA')).astype(np.int16)
d=(np.abs(f-b).sum(2)>36).astype(np.uint8)*255
m=np.array(Image.fromarray(d).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3)))>0
c=f.astype(np.uint8).copy();c[...,3]=np.where(m,c[...,3],0)
Image.fromarray(c).save(out,lossless=True)
print(out,int(m.sum()))
