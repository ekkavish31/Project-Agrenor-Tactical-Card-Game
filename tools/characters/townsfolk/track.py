import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from lib import *
from walks import frames
import json
def load(p,k):   # any frame at in-game size, premultiplied, z=1
    im=Image.open(p).convert('RGBA');g=G(k);n=np.array(im).astype(np.float32);n[...,:3]*=n[...,3:]/255;M=np.float32([[g,0,192-192*g],[0,g,360-360*g]]);return cv2.warpAffine(n,M,(384,384),flags=cv2.INTER_CUBIC).clip(0,255)
HB={'sw':(135,28,235,104),'ne':(145,28,245,104)}
def track(k,d,box=None):
    fr=frames(k,d);s=norm(k,d);x0,y0,x1,y1=box or HB[d];bg=np.array([151,168,128],np.float32)
    comp=lambda a:a[...,:3]+bg*(1-a[...,3:]/255)
    S=comp(s);out=[]
    for p in fr:
        F=comp(load(p,k));best=None
        for sc in(.92,.95,.98,1,1.02,1.05,1.08):
            t=cv2.resize(S[y0:y1,x0:x1],None,fx=sc,fy=sc,interpolation=cv2.INTER_AREA);m=cv2.resize(s[y0:y1,x0:x1,3],(t.shape[1],t.shape[0]))
            X0,Y0=max(0,x0-35),max(0,y0-25);R=F[Y0:y1+30,X0:x1+35]
            r=cv2.matchTemplate(R,t,cv2.TM_CCOEFF_NORMED);_,v,_,l=cv2.minMaxLoc(r)
            if best is None or v>best[0]:best=(v,sc,l[0]+X0,l[1]+Y0)
        out.append(best)
    return out
if __name__=='__main__':
    from multiprocessing import Pool
    J=[(k,d) for k in 'mother vera mira may marta hilda tess ella ash'.split() for d in('sw','ne')]
    with Pool(4) as p:R=p.starmap(track,J)
    T={}
    for (k,d),r in zip(J,R):
        x0,y0,_,_=HB[d];T[f'{k}-{d}']=[[round(float(v),3),sc,x,y] for v,sc,x,y in r];print(k,d,' '.join(f'{v:.2f}/{sc}/{x-x0},{y-y0}' for v,sc,x,y in r))
    json.dump(T,open('track.json','w'))
