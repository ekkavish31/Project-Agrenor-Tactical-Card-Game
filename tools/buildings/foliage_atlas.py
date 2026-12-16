"""Foliage atlas for the 3D trees (tools/buildings/trees.py) · procedural, no copied pictures.
  python3 tools/buildings/foliage_atlas.py [out.png]   → foliage.png (2048×2048 RGBA, alpha = cut-out)
Layout (cells of 512 px): rows 0–1 = leaf cards, 4 per row; rows 2–3 = bark strips, 512 wide × 1024 tall.
  leaf cells : 0 broad-green · 1 round-green · 2 autumn · 3 blossom · 4 pine-needles · 5 fir-needles · 6 willow · 7 snow-needles
  bark cells : 0 oak (deep fissures) · 1 pine (red-brown plates) · 2 willow (grey-brown ridges) · 3 dead (silver-grey)
Colours are the natural colours; trees.py multiplies them by a near-white vertex tint for variation."""
import sys,math,random
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
CELL=512;SS=2   # supersample
CELLS=['broad-green','round-green','autumn','blossom','pine-needles','fir-needles','willow','snow-needles']
BARKS=['oak','pine','willow','dead']
def jitter(c,rnd,a=18):return tuple(max(0,min(255,int(v+rnd.uniform(-a,a)))) for v in c)
def leaf_poly(cx,cy,L,W,ang,tip=1.0,n=14):
 """leaf outline: pointed ellipse from the stem point (cx,cy) along angle ang"""
 pts=[]
 for i in range(n+1):
  t=i/n;w=W*math.sin(math.pi*t)**(.8 if tip>1 else 1.0)*(1-.25*t)
  pts.append((t*L,w))
 pts+= [(t,-w) for t,w in reversed(pts[1:-1])]
 ca,sa=math.cos(ang),math.sin(ang)
 return [(cx+x*ca-y*sa,cy+x*sa+y*ca) for x,y in pts]
def broad_cell(rnd,palette,n=150,L=(70,120),W=(.32,.45),flowers=None):
 S=CELL*SS;im=Image.new('RGBA',(S,S),(0,0,0,0));d=ImageDraw.Draw(im)
 # twigs from the bottom centre fanning out
 tips=[]
 for i in range(7):
  a=-math.pi/2+rnd.uniform(-1.1,1.1);L0=rnd.uniform(.25,.42)*S
  x0,y0=S/2+rnd.uniform(-30,30),S*.97;x1,y1=x0+L0*math.cos(a),y0+L0*math.sin(a)*1.5
  d.line([(x0,y0),(x1,y1)],fill=(78,56,36,255),width=int(9*SS*.6));tips.append((x0,y0,x1,y1))
 for i in range(n):
  # leaves sit on the twigs and fill a rounded clump
  x0,y0,x1,y1=rnd.choice(tips);t=rnd.uniform(.2,1.0);cx,cy=x0+(x1-x0)*t,y0+(y1-y0)*t
  cx+=rnd.gauss(0,S*.1);cy+=rnd.gauss(0,S*.1)
  if (cx-S/2)**2+(cy-S*.45)**2>(S*.47)**2:continue
  ang=math.atan2(cy-S*.98,cx-S/2)+rnd.uniform(-.9,.9);l=rnd.uniform(*L)*SS;w=l*rnd.uniform(*W)
  base=palette[rnd.randrange(len(palette))];shade=rnd.uniform(.72,1.08)
  col=tuple(max(0,min(255,int(v*shade))) for v in base)
  d.polygon(leaf_poly(cx,cy,l,w/2,ang),fill=col+(255,))
  # midrib and two veins, a lit edge
  ca,sa=math.cos(ang),math.sin(ang);dark=tuple(int(v*.7) for v in col)
  d.line([(cx,cy),(cx+l*.92*ca,cy+l*.92*sa)],fill=dark+(255,),width=max(1,int(1.5*SS)))
  hi=tuple(min(255,int(v*1.18)) for v in col)
  for k in (-1,1):
   px,py=cx+l*.45*ca,cy+l*.45*sa;d.line([(px,py),(px+l*.22*math.cos(ang+k*.7),py+l*.22*math.sin(ang+k*.7))],fill=dark+(255,),width=1)
  d.line(leaf_poly(cx,cy,l,w/2,ang)[:8],fill=hi+(255,),width=max(1,int(SS)))
 if flowers:
  for i in range(flowers):
   cx,cy=rnd.gauss(S/2,S*.2),rnd.gauss(S*.45,S*.2)
   if (cx-S/2)**2+(cy-S*.45)**2>(S*.46)**2:continue
   r=rnd.uniform(14,22)*SS;base=rnd.choice([(240,150,186),(232,122,166),(246,176,204),(222,104,150)])
   rot=rnd.uniform(0,6.3)
   for k in range(5):
    a=rot+k*2*math.pi/5;d.ellipse([cx+r*.55*math.cos(a)-r*.5,cy+r*.55*math.sin(a)-r*.5,cx+r*.55*math.cos(a)+r*.5,cy+r*.55*math.sin(a)+r*.5],fill=jitter(base,rnd,10)+(255,))
   d.ellipse([cx-r*.18,cy-r*.18,cx+r*.18,cy+r*.18],fill=(236,190,80,255))
 return im
def needle_cell(rnd,palette,snow=False,dense=1.0):
 """one flat sprig seen from above: a twig with side twigs, needles all round"""
 S=CELL*SS;im=Image.new('RGBA',(S,S),(0,0,0,0));d=ImageDraw.Draw(im)
 twigs=[((S/2,S*.98),(S/2,S*.04))]
 for i in range(9):
  t=.12+i*.09;y=S*.98-(S*.94)*t;side=1 if i%2 else -1;L0=S*(.36-.25*t)
  twigs.append(((S/2,y),(S/2+side*L0,y-L0*.8)))
 for (x0,y0),(x1,y1) in twigs:d.line([(x0,y0),(x1,y1)],fill=(92,60,40,255),width=int(4*SS))
 for (x0,y0),(x1,y1) in twigs:
  L=math.hypot(x1-x0,y1-y0);n=int(L/(3.2*SS)*dense);ang=math.atan2(y1-y0,x1-x0)
  for j in range(n):
   t=j/max(1,n);px,py=x0+(x1-x0)*t,y0+(y1-y0)*t;nl=rnd.uniform(26,40)*SS*(1-.35*t)
   for k in (-1,1):
    a=ang+k*rnd.uniform(.55,1.05)
    col=jitter(palette[rnd.randrange(len(palette))],rnd,14)
    d.line([(px,py),(px+nl*math.cos(a),py+nl*math.sin(a))],fill=col+(255,),width=max(2,int(2.2*SS)))
 if snow:
  # snow lies on the upper half of each side twig and along the top of the sprig
  for (x0,y0),(x1,y1) in twigs[1:]:
   for j in range(10):
    t=rnd.uniform(0,.9);px,py=x0+(x1-x0)*t,y0+(y1-y0)*t-rnd.uniform(4,20)*SS;r=rnd.uniform(10,22)*SS*(1-.5*t)
    c=rnd.choice([(244,248,252),(232,240,248),(250,252,255),(214,226,238)])
    d.ellipse([px-r*1.4,py-r*.7,px+r*1.4,py+r*.7],fill=c+(255,))
 return im
def willow_cell(rnd,palette):
 """hanging strands: thin whips from the top edge with narrow leaves down their length"""
 S=CELL*SS;im=Image.new('RGBA',(S,S),(0,0,0,0));d=ImageDraw.Draw(im)
 for i in range(5):
  x=S*(.12+.76*i/4)+rnd.uniform(-12,12);sway=rnd.uniform(-30,30)*SS;L=rnd.uniform(.75,1.0)*S
  pts=[(x+sway*(t/20)**2,t/20*L) for t in range(21)]
  d.line(pts,fill=(96,92,48,255),width=int(3*SS))
  for j in range(46):
   t=j/46;px=x+sway*t*t;py=t*L;l=rnd.uniform(40,64)*SS;side=1 if j%2 else -1
   a=math.pi/2+side*rnd.uniform(.3,.7);col=jitter(palette[rnd.randrange(len(palette))],rnd,14)
   d.polygon(leaf_poly(px,py,l,l*.14,a),fill=col+(255,))
 return im
def bark_cell(rnd,base,fiss,plates=False,smooth=False):
 """512×1024 bark strip, tiles vertically: ridges along the trunk with fissures, knots, lichen"""
 W,H=CELL,CELL*2;yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
 def noise(sx,sy,oct=4,seed=0):
  r=np.random.default_rng(seed);out=np.zeros((H,W),np.float32);amp=1
  for o in range(oct):
   gx,gy=int(sx*2**o),int(sy*2**o);g=r.random((gy+1,gx+1)).astype(np.float32);g[-1]=g[0];g[:,-1]=g[:,0]
   im=Image.fromarray((g*255).astype(np.uint8)).resize((W,H),Image.BICUBIC)
   out+=np.asarray(im,np.float32)/255*amp;amp*=.5
  return out/out.max()
 s=rnd.randrange(1<<30)
 n1=noise(10 if not plates else 6,3 if not plates else 4,4,s);n2=noise(40,8,3,s+1)
 ridge=np.abs(np.sin((xx/W*(9 if not plates else 6)+n1*2.2)*np.pi))
 if plates:ridge=np.minimum(ridge,np.abs(np.sin((yy/H*7+n1*1.5)*np.pi))+.25)
 if smooth:ridge=.6+.4*ridge
 v=np.clip(ridge**(.55 if not smooth else 1.2),0,1)*.75+n2*.25
 c=np.array(base,np.float32)[None,None,:]*(.45+.75*v[...,None])
 crack=(ridge<.16)&~np.array(smooth)
 c[crack]=np.array(fiss,np.float32)
 lich=noise(5,10,3,s+2)>.86
 c[lich]=c[lich]*.75+np.array([130,140,100],np.float32)*.25
 return Image.fromarray(np.clip(np.concatenate([c,np.full((H,W,1),255,np.float32)],2),0,255).astype(np.uint8),'RGBA')
def build(out='foliage.png'):
 rnd=random.Random(7)
 G=[(74,108,40),(92,128,48),(60,92,34),(108,142,56),(84,116,44)]
 cells=[broad_cell(rnd,G),
  broad_cell(rnd,[(118,150,52),(134,166,60),(100,134,46),(146,176,70)],n=190,L=(55,90),W=(.5,.62)),
  broad_cell(rnd,[(214,108,32),(232,148,40),(190,72,30),(240,178,60),(170,60,32),(222,130,36)]),
  broad_cell(rnd,[(246,182,204),(238,160,188),(250,206,222),(112,140,58)],n=120,L=(45,70),W=(.5,.6),flowers=150),
  needle_cell(rnd,[(92,136,50),(110,150,58),(78,120,44),(124,162,66)]),
  needle_cell(rnd,[(34,62,40),(42,72,46),(28,54,36),(50,82,52)],dense=1.3),
  willow_cell(rnd,[(128,150,60),(146,166,70),(110,134,52),(160,176,82)]),
  needle_cell(rnd,[(40,70,48),(50,82,56),(34,62,44)],snow=True)]
 A=Image.new('RGBA',(CELL*4,CELL*4),(0,0,0,0))
 for i,c in enumerate(cells):
  c=c.resize((CELL,CELL),Image.LANCZOS)
  # bleed colour under the transparent pixels so mip maps do not halo dark
  a=np.asarray(c)[...,3];rgb=c.convert('RGB').filter(ImageFilter.MaxFilter(9))
  m=Image.fromarray(np.where(a[...,None]>0,np.asarray(c)[...,:3],np.asarray(rgb)).astype(np.uint8))
  m.putalpha(Image.fromarray(a));A.paste(m,((i%4)*CELL,(i//4)*CELL))
 barks=[bark_cell(rnd,(110,82,58),(40,28,22)),bark_cell(rnd,(150,86,56),(58,34,26),plates=True),
  bark_cell(rnd,(112,100,82),(46,40,34)),bark_cell(rnd,(150,144,134),(70,64,58),smooth=False)]
 for i,b in enumerate(barks):A.paste(b,(i*CELL,CELL*2))
 A.save(out)
if __name__=='__main__':build(sys.argv[1] if len(sys.argv)>1 else 'foliage.png')
