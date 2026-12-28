"""Head pieces of the companions who fight in front (Guardian: steel band with a shield, Warrior: horned band or a brow plate), drawn by code.
Used by companion-wear.py. Points are px on the standing picture (384 px): band = from the far temple past the ear, horns = root to tip.
On the head because it is the one part that never bends; shoulders, back and waist were tried and refused (28 Dec 2026)."""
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
STY['bone']=dict(hi=C(250,236,206),mid=C(202,174,130),lo=C(96,66,46),rim=C(186,140,78),rimlo=C(84,54,30))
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
  def done(s):
    o=s.o;q=np.concatenate([o[...,:3]*o[...,3:],o[...,3:]],-1);x0,y0,x1,y1=s.box;q=cv2.resize(q,(x1-x0,y1-y0),interpolation=cv2.INTER_AREA);a=q[...,3:]
    im=Image.fromarray(np.concatenate([np.clip(q[...,:3]/np.maximum(a,1e-4),0,255)*(a>0),a*255],-1).astype(np.uint8));F=Image.new('RGBA',(384,384));F.paste(im,(x0,y0));return F
def new():return Art().new((90,0,290,300))
def shift(P,x,y):return [(a+x,b+y) for a,b in P]
SH=[(0,-8),(6,-6.5),(7,0),(4,6),(0,9),(-4,6),(-7,0),(-6,-6.5)]
def head(horn=True):
  o={}
  TB=(4,8,11,11,11,9,3.5)
  a=new();a.strip([(156,51),(164,45),(177,41),(193,42.5),(207,49),(217,57),(224,64)],0,'steel',rim=1.7,taper=TB)
  a.plate(shift([(x*1.35,y*1.4) for x,y in SH],172,41),'blue',rim=2.6)
  for p in((189,42.3),(200,45.5),(210,51.5)):a.dot(*p,1.4)
  o['bram','sw']=(a.done(),None)
  a=new();a.strip([(156,59),(166,65),(182,67),(198,62),(209,54),(215,46)],0,'steel',rim=1.7,taper=(4,10,11,11,9,4))
  for p in((170,66),(184,66.8),(198,62)):a.dot(*p,1.4)
  o['bram','ne']=(a.done(),None)
  def one(near,far,band,crest,sty,taper):
    a=new();a.strip(band,0,sty,rim=1.6,taper=taper);b=None
    if crest:
      if horn:a.plate(shift([(0,-7),(5.5,0),(0,8),(-5.5,0)],*crest),'red',rim=1.8,curve=False)
      else:
        x,y=crest;a.plate([(x-13,y+5),(x-9,y-5),(x,y-11),(x+10,y-7),(x+16,y+1),(x+9,y+5),(x+1,y+8)],sty,rim=2,curve=False);a.plate(shift([(0,-5),(4,0),(0,5.5),(-4,0)],x+.5,y-1),'red',rim=1.4,curve=False)
    if horn:
      a.strip(near,0,'bone',taper=(12,10.5,8,4.5,1),rings=4);a.dot(*near[0],5.2,'gold');b=new();b.strip(far,0,'bone',taper=(11,9.5,7,4,1),rings=4);b=b.done()
    return a.done(),b
  T=(4,7,9,9,9,8,3)
  o['sigrid','sw']=one([(207,51),(221,47),(230,37),(231,21)],[(152,43),(139,39),(131,29),(132,15)],[(150,48),(155,42),(163,38.5),(176,40),(192,46.5),(204,53),(211,59)],(163,38),'iron',T)
  o['sigrid','ne']=one([(218,60),(232,56),(240,45),(239,29)],[(165,63),(151,57),(144,46),(145,31)],[(184,74),(198,73),(212,66.5),(222,57),(228,49)],None,'iron',(5,9,9,8,3))
  o['kier','sw']=one([(211,98),(225,95),(234,85),(234,70)],[(154,92),(142,88),(134,78),(135,64)],[(157,98),(165,93),(179,89.5),(194,91),(205,96),(213,103)],(176,89),'leather',(4,7,9,9,8,4))
  o['kier','ne']=one([(218,112),(231,108),(238,97),(237,82)],[(170,112),(157,107),(149,96),(150,81)],[(188,127),(200,124.5),(212,118),(221,109),(226,102)],None,'leather',(5,8,8,7,3))
  return o
