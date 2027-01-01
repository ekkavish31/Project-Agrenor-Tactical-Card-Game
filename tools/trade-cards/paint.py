"""v98.1813 · paints the goods cards of the market (assets/ui/trade): old printed paper cards, a quiet wash behind the goods, ink lines, worn foil.
  python3 tools/trade-cards/paint.py <source> <renders> <out> <card… | seals | coin | label | tray>      (run from the repo, with assets/)
  source  = the class cards' brush (project files, job-cards-2026-12-31/source: paint16.py)
  renders = what render.cjs and glyphs.cjs wrote, plus iron.png = the ingots cut out of assets/item-iron.webp (corners: IRON)
Then shrink the cards to 560x822 webp.
Arze, 1 Jan 2027: no stained glass behind the goods, no bright colours, it must feel like a real paper card and not like code; kind and level must be seen at once."""
import sys,zlib,math,os
S,R,OUT=[x.rstrip('/')+'/' for x in sys.argv[1:4]]
IRON=[(171,372),(218,263),(370,238),(682,358),(712,448),(803,488),(846,632),(632,688),(578,664),(578,674),(345,730),(62,528),(104,410),(196,396)]
exec(open(S+'paint16.py').read().split('import os,zlib')[0])   # W, H, noise, blur, strokes
from PIL import ImageDraw,ImageEnhance
A='assets/';H=1101
# kind = the wash and the wax · level = the foil: 1 copper · 2 silver · 3 gold (LEVEL in js/trade-ui.js is the same table)
WASH=dict(food=(176,112,88),cloth=(142,122,152),ore=(112,134,152),wild=(134,148,104),guard=(176,150,98),cart=(176,150,98))
WAX=dict(food=(140,48,38),cloth=(98,70,124),ore=(58,88,122),wild=(78,106,58),guard=(150,108,42),cart=(150,108,42),count=(128,40,32))
FOIL={1:[(74,34,20),(172,98,62),(244,190,154)],2:[(62,66,74),(150,156,164),(246,247,246)],3:[(92,58,14),(196,146,52),(255,234,166)]}
LEVEL=dict(fish=1,salt=2,wine=2,cloth=2,fur=2,dye=3,iron=1,ore=1,crystal=3,wood=1,herbs=1,guard=1,cart0=1,wagon1=2,wagon2=3)
G={'fish':(R+'market-haven-fish-crates_15.png','food'),'salt':(R+'scape-pal-salt-bay_12.png','food'),'wine':(R+'market-palasa-wine-barrels_18.png','food'),
'cloth':(R+'market-nirasa-bales_15.png','cloth'),'fur':(R+'market-nulasa-fur-frame_12.png','cloth'),'dye':(R+'shop-brookmere-cloth-rack_12.png','cloth'),
'iron':(R+'iron.png','ore'),'ore':(R+'kit-ore-cart_-25.png','ore'),'crystal':(R+'scape-crystals_0.png','ore'),'wood':(R+'street-woodpile_15.png','wild'),'herbs':(A+'interior/herb-drying-rack.webp','wild'),
'guard':(R+'forge-weapons_10.png','guard'),'cart0':(R+'market-nirasa-hand-cart_-35.png','cart'),'wagon1':(R+'street-cart_-35.png','cart'),'wagon2':(R+'trade-caravan-wagon_-35.png','cart')}
im8=lambda a:Image.fromarray(np.asarray(a).clip(0,255).astype('uint8'))
def nz(w,h,s,seed,oct=3):
  global W,H;o=(W,H);W,H=w,h;r=noise(s,seed,oct);W,H=o;return r
def shape(w,h,f,rough,seed):   # a drawn mask whose edge is not straight
  m=Image.new('L',(w*2,h*2),0);f(ImageDraw.Draw(m));m=np.array(m.resize((w,h),1)).astype(float)
  return ((blur(m,4)/255-.5)*9+.5+nz(w,h,26,seed,4)*rough).clip(0,1)
def light(h,k=1.):   # light from the upper left on a height field
  gy,gx=np.gradient(h);return -(gx+gy)*k
def grain(w,h,seed):   # the game's own ivory paper, as a factor round 1
  t=Image.open(A+'ui/ivory-panel.webp').convert('L').crop((120,120,1130,1130)).resize((max(w,h),)*2,1);t=np.array(t).astype(float)[:h,:w];t=t-blur(t,40);r=np.random.default_rng(seed)
  return 1+t/255*1.6+blur(r.random((h,w))*255,.7)/255*.16-.08+nz(w,h,5,seed+3,2)*.07
def foil(o,m,lv,seed):   # worn metal leaf pressed into the paper
  h,w=m.shape;m=m*(1-.85*(nz(w,h,9,seed,3)>.235));t=(.5+nz(w,h,70,seed+1,2)*1.5+light(blur(m*255,1.6),.016)).clip(0,1)[...,None];a,b,c=[np.array(x,float) for x in FOIL[lv]]
  col=np.where(t<.5,a+(b-a)*t*2,b+(c-b)*(t-.5)*2);e=(1-.35*np.roll(blur(m*255,2)/255,(2,1),(0,1))*(1-m))[...,None];return o*e*(1-m[...,None])+col*m[...,None]
def card(k):
  f,c=G[k];sd=zlib.crc32(k.encode())%9973;y,x=np.mgrid[0:H,0:W]
  # paper: worn outline, old edges, a stain, a soft bend
  A0=shape(W,H,lambda d:d.rounded_rectangle([14,14,W*2-14,H*2-14],50,fill=255),1.5,sd);edge=blur(A0*255,26)/255
  p=np.array([233,218,184.])*np.ones((H,W,1));p*=(1-.30*(1-edge.clip(.45,1))*1.6)[...,None];p*=(1+nz(W,H,240,sd+1,3)*.13)[...,None]
  ring=np.hypot(x-(560 if sd%2 else 190),y-(960 if sd%3 else 130));p*=(1-.05*np.exp(-((ring-92)/7)**2)*(nz(W,H,60,sd+2,2)>-.1))[...,None]
  # the picture field: a wash that is thin in the middle and gathers at the edge
  q=shape(W,H,lambda d:d.rounded_rectangle([104,104,W*2-104,1610],26,fill=255),2.2,sd+4);e=blur(q*255,34)/255
  t=(.60-.34*((e-.5)*2).clip(0,1)+nz(W,H,150,sd+5,5)*.55+.20*np.exp(-((e-.53)/.05)**2)+.16*(y/800.)).clip(.12,.95)*q
  wash=np.array(WASH[c],float)/255;p*=(1-t[...,None])+t[...,None]*wash**1.25
  # the goods: brush strokes, quieter colours, ink on the edges
  im=Image.open(f).convert('RGBA');a=np.array(im)[...,3];im.putalpha(im8(np.where(a>200,a,0)));im=im.crop(im8((a>200)*255).getbbox())
  z=min(575/im.width,545/im.height);im=im.resize((int(im.width*z),int(im.height*z)),1);px,py=375-im.width//2,430-im.height//2
  al=Image.new('L',(W,H),0);al.paste(im.getchannel('A'),(px,py));sub=Image.new('RGBA',(W,H),(0,0,0,0));sub.paste(im,(px,py));B=sub.copy()
  for r in(30,8,3):B.alpha_composite(sub.filter(ImageFilter.GaussianBlur(r)))
  B.alpha_composite(sub);P=Image.new('RGB',(W,H),(120,95,75));P.paste(B,(0,0),B);P=ImageEnhance.Contrast(ImageEnhance.Color(P).enhance(.78)).enhance(.95)
  s=strokes(np.array(P).astype(float)*(1+.22*nz(W,H,70,sd,3))[...,None].clip(.6,1.4),[(12,34,8,0),(7,20,5,16),(4,12,3,22)],sd+1,.06,.7)
  s=s*.86+np.array([233,214,178.])*.14                                          # the paper shines through
  g=np.array(P.convert('L')).astype(float);ink=((blur(g,3.2)-blur(g,1))/255*5.2-.10).clip(0,.75)
  aa=np.array(al).astype(float);rim=(np.array(al.filter(ImageFilter.MaxFilter(5))).astype(float)-np.array(al.filter(ImageFilter.MinFilter(5))).astype(float)).clip(0,255);rim=blur(rim,.8)/255*(.62+nz(W,H,24,sd+7,3)*1.3).clip(.15,.95)
  sh=Image.new('L',(W,H),0);ImageDraw.Draw(sh).ellipse([375-im.width*.5,py+im.height*.87,375+im.width*.54,py+im.height*1.06],fill=255);sh=np.array(sh.filter(ImageFilter.GaussianBlur(11))).astype(float)/255*(.8+nz(W,H,30,sd+8,3)*.9).clip(0,1)
  p*=1-(sh*.52)[...,None]*np.array([.75,.9,1.])
  w=(blur(aa,.8)/255)[...,None];p=p*(1-w)+s*w;I=np.maximum(ink*(aa/255),rim)[...,None];p=p*(1-I)+np.array([62,38,26.])*I
  # foil: a line round the picture, one or more stones at the foot · ink: a fine line inside the card's edge
  lv=LEVEL[k];dr=Image.new('L',(W*2,H*2),0);d=ImageDraw.Draw(dr);d.rounded_rectangle([86,86,W*2-86,1628],34,outline=255,width=26)
  n=0 if k=='guard' else lv
  for i in range(n):
    X,Y,Z=(375+(i-(n-1)/2)*98)*2,1028*2,76;d.polygon([(X,Y-Z),(X+Z*.86,Y),(X,Y+Z),(X-Z*.86,Y)],fill=255)
  if n:
    for m in(-1,1):X=375+m*(n*49+24);d.polygon([(X*2,1028*2-6),((X+m*(200-n*28))*2,1028*2-1),((X+m*(200-n*28))*2,1028*2+1),(X*2,1028*2+6)],fill=255)
  m=np.array(dr.resize((W,H),1)).astype(float)/255;p=foil(p,m,lv,sd+11)
  if n:   # the stones are cut: two lit sides, two dark ones
    for i in range(n):
      X=375+(i-(n-1)/2)*98;u=np.abs(x-X)/32.7+np.abs(y-1028)/38.;f2=np.where(y<1028,1.13,.84)*np.where(x<X,1.07,.9);p*=np.where(u<1,f2,1)[...,None]
      p*=np.where(np.abs(u-1)<.09,.55,1)[...,None]
  p*=grain(W,H,sd)[...,None];spk=(nz(W,H,3,sd+13,1)>.43)&(nz(W,H,40,sd+14,2)>.04);p=np.where((spk&(q>.5))[...,None],p*.55+np.array([233,218,184.])*.45,p)
  p*=(1+.05*np.cos((x*.9+y*.45)/W*3.1+sd))[...,None]                            # the bend
  hi=light(blur(A0*255,1.6),.0055);p*=(1+hi.clip(-.34,.30))[...,None]           # thickness of the paper
  Q=im8(p).convert('RGBA');Q.putalpha(im8(blur(A0*255,.6)));Q.save(f'{OUT}{k}.png')
  if k in('wood','salt','dye'):   # the stones alone, for the text beside the big card
    mk=Image.new('L',(W,H),0);d=ImageDraw.Draw(mk)
    for i in range(n):X=375+(i-(n-1)/2)*98;d.polygon([(X,988),(X+35,1028),(X,1068),(X-35,1028)],fill=255)
    Q.putalpha(mk);Q=Q.crop((int(375-n*49),986,int(375+n*49),1070));Q.resize((n*49,42),1).save(f'{OUT}gems{n}.webp',quality=92,method=6)
def seals():
  N=240;y,x=np.mgrid[0:N,0:N]
  for k,c in WAX.items():
    sd=zlib.crc32(k.encode())%997;an=np.arctan2(y-120,x-120);r=np.hypot(x-120,y-120);R0=99+nz(N,N,60,sd,2)*26+4*np.sin(an*3+sd)+3*np.sin(an*5+2*sd)
    m=((R0-r)/1.6).clip(0,1);hg=np.minimum((R0-r).clip(0,26)/26,1)**.5*30-9*(1/(1+np.exp((r-74)/2.2)))+nz(N,N,22,sd+1,3)*5
    if k!='count':hg+=np.pad(blur(np.array(Image.open(f'{R}glyph-{k}.png').convert('L').resize((150,150),1)).astype(float),1.3),45)/255*11
    gy,gx=np.gradient(blur((hg*4+60).clip(0,255),1.1)/4);L=(-(gx+gy)*.42);o=np.array(c,float)*(1+L.clip(-.55,.75)+nz(N,N,40,sd+2,3)*.18)[...,None]+255*((L-.42).clip(0,1)*.55)[...,None]
    if k!='count':
      gl=np.pad(np.array(Image.open(f'{R}glyph-{k}.png').convert('L').resize((150,150),1)).astype(float),45)/255;o=o*(1-.42*gl[...,None])+np.array([240,214,170.])*.42*gl[...,None]
    o=(o*.8+o.mean(-1,keepdims=True)*.2)*.86
    Q=im8(o).convert('RGBA');Q.putalpha(im8(m*255));Q.resize((120,120),1).save(f'{OUT}seal-{k}.webp',quality=92,method=6)
def coin():   # a struck gold coin, worn in the middle, room for a number
  N=240;y,x=np.mgrid[0:N,0:N];r=np.hypot(x-120,y-120);R0=110+nz(N,N,50,4,2)*5;m=((R0-r)/1.5).clip(0,1);an=np.arctan2(y-120,x-120)
  hg=9*((R0-r)/9).clip(0,1)-7*(1/(1+np.exp((r-90)/1.6)))+3.2*np.exp(-((r-98)/3.)**2)*(np.cos(an*44)>.1)+nz(N,N,14,6,3)*3.2
  gy,gx=np.gradient(blur((hg*8+80).clip(0,255),1.)/8);L=-(gx+gy)*.55+nz(N,N,60,7,3)*.3;o=np.array([206,162,82.])*(1+L.clip(-.6,.6))[...,None]+np.array([255,240,200.])*((L-.3).clip(0,1)*.5)[...,None];o=o*(1-.38*(nz(N,N,18,9,4)>.2)*(r>86))[...,None]
  Q=im8(o).convert('RGBA');Q.putalpha(im8(m*255));Q.resize((120,120),1).save(OUT+'coin.webp',quality=92,method=6)
def scrap():   # a torn paper label for short words
  w,h=300,120;a=shape(w,h,lambda d:d.rectangle([18,18,w*2-18,h*2-18],fill=255),2.6,5);e=blur(a*255,9)/255;p=np.array([240,228,198.])*(1-.22*(1-e))[...,None]*grain(w,h,3)[...,None]*(1+light(blur(a*255,1.5),.005).clip(-.3,.3))[...,None]
  Q=im8(p).convert('RGBA');Q.putalpha(im8(a*255));Q.resize((200,80),1).save(OUT+'label.webp',quality=92,method=6)
def tray():   # the floor of the cart: old boards between two beams
  w,h=1164,380;t=np.array(Image.open(A+'interior/tex-floor-wood-dark.webp').convert('RGB').resize((1164,1164),1)).astype(float)[:h];y,x=np.mgrid[0:h,0:w]
  b=nz(w,h,8,1,1)*0;o=np.zeros((h,w,3));r=np.random.default_rng(4);bh=h/4
  for i in range(4):
    y0,y1=int(i*bh),int((i+1)*bh);yy,xx=y[y0:y1],x[y0:y1];st=nz(w,y1-y0,6,20+i,2)
    L=Image.fromarray((r.random((y1-y0,26))*255).astype('uint8')).resize((w,y1-y0),3);L=np.array(L).astype(float)/255-.5
    d=np.minimum(yy-y0,y1-1-yy);v=(1+L*.34+st*.10+(r.random()-.5)*.16)*(1-.62*np.exp(-d/2.2))*(1+.10*np.exp(-((yy-y0-6)/3.)**2));o[y0:y1]=np.array([124,86,54.])*v[...,None]
    for X in(26+r.integers(0,8),w-30-r.integers(0,8)):
      q=np.hypot(xx-X,yy-(y0+y1)/2);o[y0:y1]*=np.where(q<7,.42+.35*(xx-X+yy-(y0+y1)/2<-3),1-.28*np.exp(-(q/12)**2))[...,None]
  e=np.minimum(np.minimum(x,w-1-x),np.minimum(y,h-1-y));o*=(1-.55*np.exp(-e/26.))[...,None];o*=(1+nz(w,h,120,9,4)*.3)[...,None]
  a=shape(w,h,lambda d:d.rounded_rectangle([6,6,w*2-6,h*2-6],30,fill=255),1.2,8);Q=im8(o).convert('RGBA');Q.putalpha(im8(a*255));Q.save(OUT+'tray.webp',quality=86,method=6)
for k in sys.argv[4:]:{'seals':seals,'coin':coin,'label':scrap,'tray':tray}.get(k,lambda:card(k))()
