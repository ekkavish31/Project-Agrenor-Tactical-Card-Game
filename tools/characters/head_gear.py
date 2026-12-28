"""The war crest of the Warriors (brow guard with a nose piece, cheek guard, comb of red bristles), drawn by code, and the brush (Art) that breastplate.py uses too.
Used by companion-wear.py. Points are px on the standing picture (384 px): band = from the far temple past the ear, comb = from the brow over the crown.
On the head because it never bends; shoulders, back, waist and horns were tried and refused (28 Dec 2026)."""
import cv2
import numpy as np
from PIL import Image
from scipy.interpolate import PchipInterpolator
from scipy.spatial import cKDTree
C=lambda *a:np.array(a,np.float32);K=6                                 # drawn 6 times larger
rng=np.random.default_rng(3);NOISE=cv2.GaussianBlur(rng.normal(size=(1200,1200)).astype(np.float32),(0,0),3);NOISE/=NOISE.std()
INK=C(38,26,24)
STY={'steel':dict(hi=C(214,205,200),mid=C(134,122,120),lo=C(56,46,50),rim=C(186,140,78),rimlo=C(84,54,30)),
     'iron':dict(hi=C(176,166,164),mid=C(92,82,84),lo=C(38,31,35),rim=C(200,148,84),rimlo=C(90,54,30)),
     'leather':dict(hi=C(204,142,96),mid=C(124,74,48),lo=C(50,29,24),rim=C(222,176,104),rimlo=C(104,66,34))}
STY['gold']=dict(hi=C(255,226,150),mid=C(196,142,70),lo=C(86,52,28),rim=C(230,190,120),rimlo=C(110,70,34))
STY['blue']=dict(hi=C(150,196,226),mid=C(62,104,150),lo=C(26,40,72),rim=C(206,164,92),rimlo=C(112,76,38))
STY['red']=dict(hi=C(232,120,96),mid=C(168,46,42),lo=C(74,20,26),rim=C(206,164,92),rimlo=C(112,76,38))
def smooth(P,n=160):
  P=np.array(P,float);t=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];I=PchipInterpolator
  u=np.linspace(0,t[-1],n);return np.c_[I(t,P[:,0])(u),I(t,P[:,1])(u)]
def ramp(st,s):s=np.clip(s,0,1.1)[...,None];return np.where(s<.55,st['lo']+(st['mid']-st['lo'])*s/.55,st['mid']+(st['hi']-st['mid'])*np.clip((s-.55)/.45,0,1))
class Art:
  def new(s,box):s.box=box;x0,y0,x1,y1=box;s.o=np.zeros(((y1-y0)*K,(x1-x0)*K,4),np.float32);yy,xx=np.mgrid[:s.o.shape[0],:s.o.shape[1]].astype(np.float32);s.X=(xx+.5)/K+x0;s.Y=(yy+.5)/K+y0;s.T=cv2.resize(NOISE[:600,:600],(s.o.shape[1],s.o.shape[0]));return s
  def put(s,m,c):m=np.clip(m,0,1)[...,None];s.o[...,:3]=s.o[...,:3]*(1-m)+c*m;s.o[...,3:]=s.o[...,3:]*(1-m)+m
  def strip(s,P,w,sty,rim=0,taper=None,rings=0,light=-.35):
    """a band along the curve P, w wide (taper = width at the ends)"""
    q=smooth(P);n=len(q)
    D,I=cKDTree(q).query(np.c_[s.X.ravel(),s.Y.ravel()]);D=D.reshape(s.X.shape);I=I.reshape(s.X.shape)
    t=np.gradient(q,axis=0);t/=np.hypot(*t.T)[:,None];nx,ny=-t[:,1],t[:,0];sg=(s.X-q[I,0])*nx[I]+(s.Y-q[I,1])*ny[I];f=I/(n-1)
    ww=np.interp(f,np.linspace(0,1,len(taper)),taper)/2 if taper else np.full_like(f,w/2)
    al=(s.X-q[I,0])*t[I,0]+(s.Y-q[I,1])*t[I,1];end=((I==0)|(I==n-1))*np.abs(al);e=ww-np.abs(sg);m0=np.minimum(e,.4-end);u=sg/np.maximum(ww,.1)
    m=m0*K/1.5+.5;sh=.78-.62*(u-light)**2+s.T*.03-.35*np.clip(f-.75,0,1)*2-.25*np.clip(.2-f,0,1)*3;st=STY[sty];c=ramp(st,sh+.3*np.exp(-((u-light)/.18)**2))
    if rings:c=c*(1-.28*(np.sin(f*rings*6.28)>.72)[...,None])
    if rim:r=np.clip((rim-e)*3,0,1)[...,None];c=c*(1-r)+ramp(STY['gold'],.5+.35*(-u))*r
    k=np.clip(1.15-e,0,1)[...,None];k=np.maximum(k,.55*np.clip(1-np.abs(e-rim)/.45,0,1)[...,None]*(rim>0));c=c*(1-k)+INK*k;s.put(m,c)
  def plate(s,P,sty,rim=1.8,curve=True,lit=(-.5,-.6)):
    Q=smooth(list(P)+[P[0]],240) if curve else np.array(P,float);x0,y0=s.box[:2];M=np.zeros(s.X.shape,np.uint8);cv2.fillPoly(M,[np.round((Q-[x0,y0])*K).astype(np.int32)],255)
    e=cv2.distanceTransform(M,cv2.DIST_L2,5)/K;c0=Q.mean(0);R=np.abs(Q-c0).max(0);u=(s.X-c0[0])/R[0];v=(s.Y-c0[1])/R[1]
    st=STY[sty];g=np.exp(-((u-lit[0]*.6)**2+(v-lit[1]*.6)**2)/.12);c=ramp(st,.62+.28*(u*lit[0]+v*lit[1])+.32*g+s.T*.03)
    if rim:r=np.clip((rim-e)*3,0,1)[...,None];c=c*(1-r)+ramp(STY['gold'],.6+.3*(u*lit[0]+v*lit[1]))*r
    k=np.clip(1.1-e,0,1)[...,None];k=np.maximum(k,.6*np.clip(1-np.abs(e-rim-.2)/.4,0,1)[...,None]*(rim>0));c=c*(1-k)+INK*k;s.put(cv2.GaussianBlur(M,(0,0),1.2).astype(np.float32)/255*1.0,c)
  def dot(s,x,y,r,sty='gold'):s.plate([(x+r*np.cos(a),y+r*np.sin(a)) for a in np.linspace(0,6.28,12,endpoint=False)],sty,rim=0)
  def comb(s,P,h,both=False,n=46,w=1.9,lean=.35):
    """red bristles h long standing on the line P (both = seen from behind, they part to the two sides)"""
    q=smooth(P,n);t=np.gradient(q,axis=0);t/=np.hypot(*t.T)[:,None];nr=np.c_[t[:,1],-t[:,0]];r=np.random.default_rng(5);x0,y0=s.box[:2]
    H=h*np.sin(np.linspace(.32,2.95,n))**.45*(1+r.normal(size=n)*.07);M=np.zeros(s.X.shape,np.uint8);col=np.zeros((*s.X.shape,3),np.float32)
    for g in((1,-1) if both else (1,)):
      for i in list(range(0,n,2))+list(range(1,n,2)):
        a=q[i];b=a+nr[i]*H[i]*g+t[i]*H[i]*lean;p=np.array([a-t[i]*w,a+(b-a)*.6-t[i]*w*.8,b,a+(b-a)*.6+t[i]*w*.8,a+t[i]*w])
        z=np.round((p-[x0,y0])*K).astype(np.int32);l,u=np.maximum(z.min(0),0);R,B=z.max(0)+1;W=np.s_[u:B,l:R];L=np.zeros(M[W].shape,np.uint8);cv2.fillPoly(L,[z-[l,u]],1)
        X,Y=s.X[W]-a[0],s.Y[W]-a[1];d=(X*(b-a)[0]+Y*(b-a)[1])/((b-a)**2).sum();c=ramp(STY['red'],.3+.55*np.clip(d,0,1)+(.12 if i%2 else -.1)-.1*nr[i][0]*g)
        c=c*(1-.3*np.clip((X*t[i][0]+Y*t[i][1])/w,0,1))[...,None];col[W][L>0]=c[L>0];M[W][L>0]=255
    e=cv2.distanceTransform(M,cv2.DIST_L2,5)/K;k=np.clip(1.2-e,0,1)[...,None];s.put(cv2.GaussianBlur(M,(0,0),1.2).astype(np.float32)/255,col*(1-k)+C(60,16,22)*k)
  def done(s):
    """the picture, and where its corner lies"""
    o=s.o;q=np.concatenate([o[...,:3]*o[...,3:],o[...,3:]],-1);x0,y0,x1,y1=s.box;q=cv2.resize(q,(x1-x0,y1-y0),interpolation=cv2.INTER_AREA);a=q[...,3:]
    im=Image.fromarray(np.concatenate([np.clip(q[...,:3]/np.maximum(a,1e-4),0,255)*(a>0),a*255],-1).astype(np.uint8));b=im.getbbox();return im.crop(b),(x0+b[0],y0+b[1])
BROW=[(-15,2),(-11,-6),(-3,-5),(0,-12),(4,-5),(13,-5),(20,3),(10,5),(4,6),(1.5,17),(-2,17),(-3,6),(-9,7)]
CREST={
  'sigrid':dict(metal='iron',
    sw=dict(band=[(150,48),(155,42),(163,38.5),(176,40),(192,46.5),(204,53),(211,59)],brow=(165,41),cheek=[(191,50),(203,54),(204,62),(196,71),(189,76),(190,64)],comb=[(168,34),(172,24),(180,16),(191,13),(203,16),(212,25)]),
    ne=dict(band=[(184,74),(198,73),(212,66.5),(222,57),(228,49)],comb=[(214,19),(203,20),(192,27),(183,38),(177,51),(175,66)])),
  'kier':dict(metal='steel',
    sw=dict(band=[(157,98),(165,93),(179,89.5),(194,91),(205,96),(213,103)],brow=(176,93),cheek=[(194,95),(206,98),(208,106),(202,115),(194,122),(195,109)],comb=[(178,86),(180,76),(186,68),(195,64),(205,67),(212,76)]),
    ne=dict(band=[(172,122),(188,125),(200,123),(212,117),(221,109),(226,102)],comb=[(215,71),(204,71),(193,77),(184,88),(179,100),(177,113)]))}
def crests():
  """(who, 'sw' | 'ne') -> (picture, its corner on the standing picture)"""
  o={}
  for k,e in CREST.items():
    m=e['metal']
    for d in('sw','ne'):
      p=e[d];a=Art().new((120,-30,260,150));a.comb(p['comb'],16 if d=='sw' else 10,d=='ne')
      a.strip(p['comb'],0,m if d=='sw' else 'red',rim=1.1 if d=='sw' else 0,taper=(4,5.5,5.5,5.5,4) if d=='sw' else (3,4.5,4.5,4.5,3))
      a.strip(p['band'],0,m,rim=1.8,taper=(4,8,10,10,10,8,4))
      if d=='sw':a.plate(p['cheek'],m,rim=1.7);a.plate([(p['brow'][0]+u,p['brow'][1]+v) for u,v in BROW],m,rim=1.7,curve=False)
      a.dot(*p['band'][-2],2.4);o[k,d]=a.done()
  return o
