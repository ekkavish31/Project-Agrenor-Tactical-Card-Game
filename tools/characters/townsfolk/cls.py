# colour classes of any frame of a body, learned from the strokes on the standing front picture (colour + height)
from mix2 import *
from walks import frames
from track import load
from scipy.spatial import cKDTree
def cl(a):   # premultiplied rgba at z=1 → lab, alpha at double size
    b=cv2.resize(a,(768,768),interpolation=cv2.INTER_CUBIC).clip(0,255);al=b[...,3];c=(b[...,:3]*255/np.maximum(al,1)[...,None]).clip(0,255);return lab(c),al/255,c
TR={}
def train(k,wl=.55,wy=.10):
    if k in TR:return TR[k]
    l,a,_=cl(norm(k,'sw'));sm=cv2.bilateralFilter(l,7,14,4);X=[];y=[]
    for c,ls in BP[k].items():
        if c=='r':continue
        for ln in ls:
            for (x0,y0),(x1,y1) in (zip(ln,ln[1:]) if len(ln)>1 else [(ln[0],ln[0])]):
                n=int(np.hypot(x1-x0,y1-y0)/1.2)+1
                for t in np.linspace(0,1,n):
                    x,yy=x0+(x1-x0)*t,y0+(y1-y0)*t;v=sm[int(yy*2),int(x*2)];X.append([v[0]*wl,v[1],v[2],yy*wy]);y.append(ord(c))
    TR[k]=(cKDTree(np.float32(X)),np.array(y));return TR[k]
def classes(k,a,wl=.55,wy=.10):
    T,y=train(k);l,al,c=cl(a);sm=cv2.bilateralFilter(l,7,14,4);gy=np.mgrid[:768,:768][0]/2
    f=np.dstack([sm[...,0]*wl,sm[...,1],sm[...,2],gy*wy]).reshape(-1,4).astype(np.float32);ok=al.ravel()>.05
    ds,ix=T.query(f[ok],7);w=1/(ds**2+2);nb=y[ix];out={}
    for ch in 'dcskt':
        p=np.zeros(f.shape[0],np.float32);p[ok]=(w*(nb==ord(ch))).sum(1)/w.sum(1);out[ch]=cv2.medianBlur((p.reshape(768,768)*255).astype(np.uint8),5).astype(np.float32)/255
    return l,al,c,out
def one(j):
    k,d,i=j;cv2.setNumThreads(1);a=norm(k,d) if i==0 else load(frames(k,d)[i-1],k);l,al,c,q=classes(k,a)
    col={'d':(70,120,255),'c':(255,255,255),'s':(255,150,120),'k':(90,60,40),'t':(0,220,120)};L=l[...,0:1]/100
    v=sum(q[g][...,None]*np.array(col[g],np.float32) for g in q)*(.35+.65*L);v=np.dstack([v,np.full(al.shape,255,np.float32)])*al[...,None];return f'{k} {d}{i}',v
if __name__=='__main__':
    from multiprocessing import Pool
    B='mother vera mira may marta hilda tess ella'.split();J=[(k,d,i) for d in('sw','ne') for i in(0,1) for k in B]
    with Pool(4) as p:it=p.map(one,J,1)
    show(it,'cls.jpg',8,z=2,grid=False,box=(90,20,294,366));im=Image.open('cls.jpg');im.resize((im.width*5//8,im.height*5//8)).save('cls.jpg')
