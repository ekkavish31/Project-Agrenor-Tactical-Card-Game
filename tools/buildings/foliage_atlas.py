"""Foliage atlas for the 3D trees (tools/buildings/trees.py) · procedural, no copied pictures.
  python3 tools/buildings/foliage_atlas.py [out.png]   → foliage.png (2048×3584 RGBA, alpha = cut-out) · folder agrenor-foliage-v3 (v2 was 2048×3072 without row 6, v1 2048×2048)
Layout (cells of 512 px): rows 0–3 = leaf cards, 4 per row; rows 4–5 = 8 bark strips, 256 wide × 1024 tall;
row 6 (v3, 2048×3584) = painted cells 24 oak-clump · 25 round-clump · 26 pine-paint · 27 fir-paint (look of the 2D trees).
  leaf cells : 0 broad-green · 1 round-green · 2 autumn · 3 blossom · 4 pine-needles · 5 fir-needles · 6 willow · 7 snow-needles
               8 maple · 9 birch · 10 apple · 11 flower-bush · 12 reeds · 13 cypress · 14 bush · 15 grass
  bark cells : 0 oak (deep fissures) · 1 pine (red-brown plates) · 2 willow (grey-brown ridges) · 3 dead (silver-grey)
               4 birch (white, black marks) · 5 maple (smooth grey) · 6 cypress (red fibres) · 7 stalk (green reed stem)
Colours are the natural colours; trees.py multiplies them by a near-white vertex tint for variation."""
import sys,math,random
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
CELL=512;SS=2   # supersample
CELLS=['broad-green','round-green','autumn','blossom','pine-needles','fir-needles','willow','snow-needles',
 'maple','birch','apple','flower-bush','reeds','cypress','bush','grass']
BARKS=['oak','pine','willow','dead','birch','maple','cypress','stalk']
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
def broad_cell(rnd,palette,n=150,L=(70,120),W=(.32,.45),flowers=None,petals=None,fruit=None):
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
   r=rnd.uniform(14,22)*SS;base=rnd.choice(petals or [(240,150,186),(232,122,166),(246,176,204),(222,104,150)])
   rot=rnd.uniform(0,6.3)
   for k in range(5):
    a=rot+k*2*math.pi/5;d.ellipse([cx+r*.55*math.cos(a)-r*.5,cy+r*.55*math.sin(a)-r*.5,cx+r*.55*math.cos(a)+r*.5,cy+r*.55*math.sin(a)+r*.5],fill=jitter(base,rnd,10)+(255,))
   d.ellipse([cx-r*.18,cy-r*.18,cx+r*.18,cy+r*.18],fill=(236,190,80,255))
 if fruit:
  for i in range(fruit):
   cx,cy=rnd.gauss(S/2,S*.2),rnd.gauss(S*.5,S*.18)
   if (cx-S/2)**2+(cy-S*.45)**2>(S*.42)**2:continue
   r=rnd.uniform(16,24)*SS;c=jitter(rnd.choice([(196,40,34),(214,62,40),(176,30,30),(222,120,40)]),rnd,10)
   d.ellipse([cx-r,cy-r,cx+r,cy+r],fill=c+(255,));d.ellipse([cx-r*.55,cy-r*.6,cx-r*.1,cy-r*.15],fill=(255,214,190,255))
   d.line([(cx,cy-r),(cx+r*.2,cy-r*1.4)],fill=(80,56,30,255),width=int(2*SS))
 return im
def star_leaf(cx,cy,R,rot,lobes=5,deep=.5,n=50):
 """palmate leaf outline (oak / maple-like lobes) round (cx,cy)"""
 f=lambda t:R*(1-deep+deep*abs(math.cos(lobes/2*t))**3)
 return [(cx+f(t)*math.cos(t+rot),cy+f(t)*math.sin(t+rot)) for t in [i/n*math.tau for i in range(n)]]
def mix(a,b,k):return tuple(int(a[i]+(b[i]-a[i])*k) for i in range(3))
def paint_clump(rnd,dark,mid,lit,n=150,R=(30,46),lobes=5,cx0=.5,cy0=.52,rad=.44,twigs=True):
 """painted leaf clump (atlas v3, 18 Dec 2026): small lobed leaves piled into a round clump, every leaf lit from the
 upper left like the 2D tree paintings (dark blue-green underneath, mid green, warm yellow-green on top), with a dark
 rim between leaves so the clump reads as many leaves, not a blur"""
 S=CELL*SS;im=Image.new('RGBA',(S,S),(0,0,0,0));d=ImageDraw.Draw(im)
 if twigs:
  for i in range(5):
   a=-math.pi/2+rnd.uniform(-1.0,1.0);L0=rnd.uniform(.25,.4)*S;x0,y0=S/2+rnd.uniform(-20,20),S*.98
   d.line([(x0,y0),(x0+L0*math.cos(a),y0+L0*math.sin(a)*1.4)],fill=(70,50,34,255),width=int(7*SS))
 pts=[]
 for i in range(n):
  a=rnd.uniform(0,math.tau);r=rad*S*math.sqrt(rnd.random())
  x,y=S*cx0+r*math.cos(a),S*cy0+r*math.sin(a)*.92
  # light: up-left, plus the dome of the clump (centre lit, rim dark)
  ux,uy=(x-S*cx0)/(rad*S),(y-S*cy0)/(rad*S)
  g=.55-.5*uy-.28*ux+.25*(1-ux*ux-uy*uy)+rnd.uniform(-.15,.15)
  pts.append((g,x,y))
 pts.sort()   # dark leaves first (underneath), lit leaves on top
 for g,x,y in pts:
  g=max(0,min(1,g));col=mix(dark,mid,g/.5) if g<.5 else mix(mid,lit,(g-.5)/.5)
  Rr=rnd.uniform(*R)*SS;rot=rnd.uniform(0,math.tau)
  rim=tuple(int(v*.55) for v in dark)
  d.polygon(star_leaf(x,y,Rr*1.12,rot,lobes),fill=rim+(255,))
  d.polygon(star_leaf(x,y,Rr,rot,lobes),fill=col+(255,))
  hi=mix(col,(255,250,200),.28)
  d.polygon(star_leaf(x-Rr*.18,y-Rr*.2,Rr*.5,rot,lobes),fill=hi+(255,))
  vein=tuple(int(v*.72) for v in col)
  for k in range(lobes):
   t=rot+k*math.tau/lobes;d.line([(x,y),(x+Rr*.8*math.cos(t),y+Rr*.8*math.sin(t))],fill=vein+(255,),width=max(1,int(1.2*SS)))
 return im
def paint_sprig(rnd,dark,mid,lit,dense=1.0):
 """painted pine tier seen from above and the side: needles shaded light on the upper side and the tip, dark under"""
 S=CELL*SS;im=Image.new('RGBA',(S,S),(0,0,0,0));d=ImageDraw.Draw(im)
 twigs=[((S/2,S*.98),(S/2,S*.06))]
 for i in range(9):
  t=.1+i*.095;y=S*.98-(S*.92)*t;side=1 if i%2 else -1;L0=S*(.4-.28*t)
  twigs.append(((S/2,y),(S/2+side*L0,y-L0*.55)))
 for (x0,y0),(x1,y1) in twigs:d.line([(x0,y0),(x1,y1)],fill=(84,56,38,255),width=int(4*SS))
 strokes=[]
 for (x0,y0),(x1,y1) in twigs:
  L=math.hypot(x1-x0,y1-y0);m=int(L/(2.6*SS)*dense);ang=math.atan2(y1-y0,x1-x0)
  for j in range(m):
   t=j/max(1,m);px,py=x0+(x1-x0)*t,y0+(y1-y0)*t;nl=rnd.uniform(24,38)*SS*(1-.3*t)
   for k in (-1,1):
    a=ang+k*rnd.uniform(.5,1.0);ex,ey=px+nl*math.cos(a),py+nl*math.sin(a)
    # light from above and the tip: needles pointing up and the outer ends are bright
    g=.32-.4*math.sin(a)+.3*t+rnd.uniform(-.18,.18)+(.1 if (ey<py) else -.25)
    strokes.append((g,px,py,ex,ey))
 strokes.sort()
 for g,px,py,ex,ey in strokes:
  g=max(0,min(1,g));col=mix(dark,mid,g/.5) if g<.5 else mix(mid,lit,(g-.5)/.5)
  d.line([(px,py),(ex,ey)],fill=col+(255,),width=max(2,int(3.2*SS)))
 return im
def grass_cell(rnd,palette,n=70,heads=None,tall=1.0):
 """upright blades from the bottom edge (grass, reeds), optional cattail heads"""
 S=CELL*SS;im=Image.new('RGBA',(S,S),(0,0,0,0));d=ImageDraw.Draw(im)
 for i in range(n):
  x=S*rnd.uniform(.1,.9);L=S*rnd.uniform(.45,.95)*tall;bend=rnd.uniform(-.35,.35)*S*.4;w=rnd.uniform(5,11)*SS
  col=jitter(palette[rnd.randrange(len(palette))],rnd,14)
  pts=[(x+bend*(t/12)**2,S-t/12*L) for t in range(13)]
  for (x0,y0),(x1,y1),k in zip(pts,pts[1:],range(12)):d.line([(x0,y0),(x1,y1)],fill=col+(255,),width=max(2,int(w*(1-k/13))))
  if heads and i%4==0:
   hx,hy=pts[-2];d.rounded_rectangle([hx-7*SS,hy-34*SS,hx+7*SS,hy+6*SS],radius=6*SS,fill=jitter(heads,rnd,12)+(255,))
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
  # thick pads (the painting shows heavy white loads, not specks); own random so the other cells stay the same
  sr=random.Random(707)
  for (x0,y0),(x1,y1) in twigs[1:]:
   for j in range(16):
    t=j/16*.8;px,py=x0+(x1-x0)*t,y0+(y1-y0)*t-sr.uniform(6,14)*SS;r=sr.uniform(12,19)*SS*(1-.4*t)
    d.ellipse([px-r*1.5,py-r*.5+r*.3,px+r*1.5,py+r*.5+r*.3],fill=(170,190,214,255))   # blue shadow lip below
   for j in range(16):
    t=j/16*.8;px,py=x0+(x1-x0)*t,y0+(y1-y0)*t-sr.uniform(6,14)*SS;r=sr.uniform(10,17)*SS*(1-.4*t)
    c=sr.choice([(244,248,252),(236,242,250),(250,252,255)])
    d.ellipse([px-r*1.5,py-r*.5,px+r*1.5,py+r*.5],fill=c+(255,))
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
def birch_bark(rnd):
 """white birch bark: chalky white with horizontal dark lenticels and a few black patches"""
 W,H=CELL,CELL*2;im=Image.new('RGBA',(W,H),(226,222,212,255));d=ImageDraw.Draw(im)
 for i in range(260):
  y=rnd.uniform(0,H);x=rnd.uniform(0,W);L=rnd.uniform(20,90);c=rnd.choice([(40,36,34),(70,64,58),(110,104,96)])
  d.line([(x,y),(x+L,y+rnd.uniform(-2,2))],fill=c+(255,),width=int(rnd.uniform(2,5)))
 for i in range(14):
  x,y=rnd.uniform(0,W),rnd.uniform(0,H);r=rnd.uniform(12,30);d.ellipse([x-r*1.6,y-r*.6,x+r*1.6,y+r*.6],fill=(34,30,28,255))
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
  needle_cell(rnd,[(40,70,48),(50,82,56),(34,62,44)],snow=True),
  broad_cell(rnd,[(196,48,32),(214,70,36),(170,36,30),(226,96,40),(150,30,28)],n=150,L=(60,95),W=(.55,.7)),
  broad_cell(rnd,[(150,176,66),(170,192,80),(132,160,58),(186,204,96)],n=230,L=(38,60),W=(.5,.62)),
  broad_cell(rnd,[(84,122,44),(100,138,52),(70,108,38)],n=150,fruit=34),
  broad_cell(rnd,[(70,104,40),(84,120,46),(60,92,34)],n=170,L=(40,64),W=(.4,.5),flowers=120,petals=[(246,244,236),(240,220,120),(178,140,214),(236,236,250)]),
  grass_cell(rnd,[(110,128,52),(128,140,60),(96,116,46),(140,150,74)],n=60,heads=(110,70,40),tall=1.0),
  needle_cell(rnd,[(30,58,36),(38,68,42),(26,50,32)],dense=1.6),
  broad_cell(rnd,[(58,92,36),(70,106,40),(50,82,32),(82,118,46)],n=210,L=(36,56),W=(.45,.58)),
  grass_cell(rnd,[(118,150,58),(134,166,66),(104,136,50),(150,176,80)],n=90,tall=.8)]
 # row 6 (atlas v3): painted cells in the look of the 2D trees (trees.py CELL 24-27)
 pr=random.Random(18)
 cells+=[paint_clump(pr,(50,86,46),(84,122,42),(170,196,66),n=16,R=(96,124),lobes=7,rad=.36),
  paint_clump(pr,(70,108,44),(124,158,50),(204,218,92),n=16,R=(92,118),lobes=7,rad=.36),
  paint_sprig(pr,(22,52,44),(62,112,52),(170,204,84),dense=1.5),
  paint_sprig(pr,(20,44,40),(44,88,56),(120,170,86),dense=1.7)]
 A=Image.new('RGBA',(CELL*4,CELL*7),(0,0,0,0))
 for i,c in enumerate(cells):
  c=c.resize((CELL,CELL),Image.LANCZOS)
  # bleed colour under the transparent pixels so mip maps do not halo dark
  a=np.asarray(c)[...,3];rgb=c.convert('RGB').filter(ImageFilter.MaxFilter(9))
  m=Image.fromarray(np.where(a[...,None]>0,np.asarray(c)[...,:3],np.asarray(rgb)).astype(np.uint8))
  m.putalpha(Image.fromarray(a));A.paste(m,((i%4)*CELL,(i//4+(2 if i>=16 else 0))*CELL))
 barks=[bark_cell(rnd,(110,82,58),(40,28,22)),bark_cell(rnd,(150,86,56),(58,34,26),plates=True),
  bark_cell(rnd,(112,100,82),(46,40,34)),bark_cell(rnd,(150,144,134),(70,64,58),smooth=False),
  birch_bark(rnd),bark_cell(rnd,(128,120,108),(70,64,58),smooth=True),bark_cell(rnd,(140,80,52),(70,40,28)),
  Image.new('RGBA',(CELL,CELL*2),(104,132,58,255))]
 for i,b in enumerate(barks):A.paste(b.resize((CELL//2,CELL*2),Image.LANCZOS),(i*CELL//2,CELL*4))
 A.save(out)
if __name__=='__main__':build(sys.argv[1] if len(sys.argv)>1 else 'foliage.png')
