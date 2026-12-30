import os,cv2,numpy as np
from PIL import Image
"""v98.1765 · smaller head for the male lead's victory pictures (front). ORIG = folder with the untouched pictures."""
A='/home/user/agrenor-assets/characters/hero-male/victory/'
S=.91
# head outline (frame px), chin point the head is scaled about, strip behind the cheek to fill
C={1:dict(f='victory-sw-1.webp',m=[(152,14),(268,14),(268,112),(246,113),(232,109),(219,107),(208,103),(203,109),(195,113),(186,113),(177,109),(171,102),(168,96),(165,91),(159,90),(153,85),(146,79),(146,61),(151,52)],c=(188,114),fill=[(160,86),(178,86),(196,120),(222,112),(222,120),(166,122)]),
2:dict(f='victory-sw-2.webp',m=[(144,12),(268,12),(268,110),(244,110),(230,105),(216,103),(207,99),(201,105),(194,109),(184,109),(176,105),(170,98),(166,91),(160,91),(153,84),(144,72)],c=(188,110),fill=[(160,86),(178,82),(196,116),(222,108),(222,116),(166,118)])}
def poly(p,b=.6):
    m=np.zeros((384*4,384*4),np.uint8);cv2.fillPoly(m,[(np.array(p)*4).astype(np.int32)],255)
    return cv2.GaussianBlur(cv2.resize(m,(384,384),interpolation=cv2.INTER_AREA),(0,0),b).astype(np.float32)/255
def run(n,s=S):
    k=C[n];im=np.asarray(Image.open(os.environ.get('ORIG','/tmp/w/orig/')+k['f']).convert('RGBA')).astype(np.float32);a=im[...,3:]/255
    m=poly(k['m'])[...,None];pre=np.dstack([im[...,:3]*a,im[...,3:]])
    head=pre*m
    hole=((m[...,0]>.02)*255).astype(np.uint8)
    fill=poly(k['fill'],.8)[...,None]*(cv2.dilate(hole,np.ones((3,3)))>0)[...,None]
    src=im[...,:3].astype(np.uint8)
    bad=(cv2.dilate(hole,np.ones((3,3)))|((im[...,3]<200)*255).astype(np.uint8))
    ip=cv2.inpaint(src,bad,3,cv2.INPAINT_TELEA).astype(np.float32)*.8
    back=pre*(1-m)
    under=np.dstack([ip*fill*1,fill*255]);back=back+under*(1-back[...,3:]/255)
    x,y=k['c'];M=np.float32([[s,0,x-s*x],[0,s,y-s*y]])
    big=cv2.warpAffine(head,M,(384,384),flags=cv2.INTER_CUBIC).clip(0,255)
    # a touch of sharpening so the smaller head keeps the drawing's crispness
    big=(big*1.25-cv2.GaussianBlur(big,(0,0),.8)*.25).clip(0,255);big[...,:3]=np.minimum(big[...,:3],big[...,3:])
    o=big+back*(1-big[...,3:]/255);al=np.maximum(o[...,3:],1);r=np.dstack([o[...,:3]*255/al,o[...,3:]]).clip(0,255).round().astype(np.uint8);r[r[...,3]==0]=0
    n,l,st,_=cv2.connectedComponentsWithStats((r[...,3]>0).astype(np.uint8),connectivity=8)
    for q in range(1,n):
        if st[q,4]<80:r[l==q]=0
    return Image.fromarray(r,'RGBA')
if __name__=='__main__':
    bg=lambda i:(lambda o:(o.paste(i,(0,0),i),o)[1])(Image.new('RGB',(384,384),'#7a8b9c'))
    idle=Image.open('/home/user/agrenor-assets/tactics/imported/idle-sw-mwfkzn64-62zu/frame-01.webp').convert('RGBA')
    L=[idle]
    for n in(1,2):L+=[Image.open(os.environ.get('ORIG','/tmp/w/orig/')+C[n]['f']).convert('RGBA'),run(n)]
    o=Image.new('RGB',(5*250,370))
    for j,i in enumerate(L):o.paste(bg(i).crop((70,10,320,380)),(j*250,0))
    o.save('hv.png')
    o=Image.new('RGB',(4*560,560))
    for j,i in enumerate(L[1:]):o.paste(bg(i).crop((120,15,260,155)).resize((560,560),3),(j*560,0))
    o.save('hz.png')
