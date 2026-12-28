"""Draws a shoulder piece of overlapping plates round an arm of any direction and width. Used by companion-wear.py (marks = SHOULDER in companion_wear_spec.py)."""
import numpy as np,cv2
from PIL import Image
SS=4
rng=np.random.default_rng(3);NOISE=cv2.GaussianBlur(rng.normal(size=(1200,1200)).astype(np.float32),(0,0),3);NOISE/=NOISE.std();FINE=cv2.GaussianBlur(rng.normal(size=(1200,1200)).astype(np.float32),(0,0),1.1);FINE/=FINE.std()
C=lambda *a:np.array(a,np.float32)
STY={'steel':dict(hi=C(214,205,200),mid=C(134,122,120),lo=C(56,46,50),rim=C(186,140,78),rimlo=C(84,54,30)),
     'iron':dict(hi=C(176,166,164),mid=C(92,82,84),lo=C(38,31,35),rim=C(200,148,84),rimlo=C(90,54,30)),
     'leather':dict(hi=C(204,142,96),mid=C(124,74,48),lo=C(50,29,24),rim=C(222,176,104),rimlo=C(104,66,34))}
INK=C(38,26,24)
def smooth(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def armor(S,E,w,style,side,lames=3,top=.34,ws=None):
  """returns (picture, its top left corner): S shoulder seam, E middle of the hem, w half its width · side +1 = the outer side lies right of the way down"""
  st=STY[style];S=np.array(S,np.float32);E=np.array(E,np.float32);ax=E-S;L=np.hypot(*ax);ax/=L;pr=np.array([ax[1],-ax[0]])*side       # pr = towards the outside
  ws=ws or w*.92;R=int(L*.95+w*1.3)+4;c=(S+E)/2;x0,y0=int(c[0]-R),int(c[1]-R);n=2*R*SS
  yy,xx=np.mgrid[:n,:n].astype(np.float32);px=(xx+.5)/SS+x0-S[0];py=(yy+.5)/SS+y0-S[1]
  v=(px*ax[0]+py*ax[1])/L;d=px*pr[0]+py*pr[1]
  out=np.zeros((n,n,4),np.float32);tx=NOISE[:n,:n] if n<=1200 else cv2.resize(NOISE,(n,n));fx=FINE[:n,:n] if n<=1200 else cv2.resize(FINE,(n,n))
  ed=[-top]+[.30+(i)*(1.02-.30)/(lames-1) for i in range(lames)]                                  # lower edge of each plate
  def put(m,col):
    a=np.clip(m,0,1)[...,None];out[...,:3]=out[...,:3]*(1-a)+col*a;out[...,3:]=out[...,3:]*(1-a)+a
  for i in reversed(range(lames)):
    lo,hi=ed[i+1],ed[i]-(.10 if i else 0)
    hw=(ws+(w-ws)*np.clip(v,0,1))*(1.13+.05*np.clip((v-hi)/(lo-hi),0,1)-(.03*i))
    if i==0:                                                             # the dome
      t=np.clip((v+top)/(top+.16),0,1);hw=hw*np.sqrt(np.clip(1-(1-t)**2.6,0,1))
    u=d/np.maximum(hw,.1);bow=.13*(1-u*u)-.05*u                             # the edge hangs in a bow, a little longer outside
    e=(lo+bow-v)*L;s=(1-np.abs(u))*hw;tp=(v-hi)*L                       # px from the lower edge, the sides, the top
    ins=np.minimum(np.minimum(e,s),tp if i else 99);m=np.clip(ins*SS/2+.5,0,1)*(v>-top if i==0 else 1)
    # light from upper left, a round plate
    nx=u;shade=.62+.55*(1-(nx-(-.35 if pr[0]>0 else .35))**2*1.15)-.45*smooth(.0,1,(v-hi)/(lo+.13-hi))*.9
    shade=shade-.42*(np.clip(1-tp/(L*.12),0,1) if i else 0)+tx*.035+fx*.03
    gl=np.exp(-((nx-(-.38 if pr[0]>0 else .38)+.12*tx*.3)/.16)**2)*np.clip((lo+.1-v)/(lo-hi+.1),0,1);shade=shade*.86+.3*gl+np.clip(tx-1.1,0,1)*.10-np.clip(-tx-1.2,0,1)*.07;shade=np.clip(shade,0,1.15)[...,None]
    col=np.where(shade<.6,st['lo']+(st['mid']-st['lo'])*np.clip(shade/.6,0,1),st['mid']+(st['hi']-st['mid'])*np.clip((shade-.6)/.45,0,1))
    r=np.clip((3.3-e)*1.6,0,1)[...,None]*(e>-.5)[...,None];rl=np.clip(.35+shade*.75+.35*np.clip(1-np.abs(e-2.1)/.9,0,1)[...,None],0,1.2)
    col=col*(1-r)+(st['rimlo']+(st['rim']-st['rimlo'])*rl)*r
    ink=np.clip(1.25-np.minimum(e,s if i else np.minimum(s,99)),0,1)+np.clip(1-np.abs(e-3.7)/.5,0,1)*.65;ink=np.clip(ink,0,1)[...,None]
    col=col*(1-ink)+INK*ink
    put(m,np.clip(col,0,255))
    for q in(-.72,.72):                                                # rivets
      rv=np.hypot((u-q)*hw,e-6.8);k=np.clip((1.55-rv)*2,0,1);put(k*m,st['rimlo']);k=np.clip((1.05-np.hypot((u-q)*hw+.3,e-7.1))*2,0,1);put(k*m,st['rim']*1.12)
  a=out[...,3:]
  # premultiplied shrink
  q=np.concatenate([out[...,:3]*a,a],-1);q=cv2.resize(q,(2*R,2*R),interpolation=cv2.INTER_AREA);al=q[...,3:];rgb=np.where(al>0,q[...,:3]/np.maximum(al,1e-4),0)
  im=Image.fromarray(np.concatenate([np.clip(rgb,0,255),al*255],-1).astype(np.uint8));b=im.getbbox();return im.crop(b),(x0+b[0],y0+b[1])
