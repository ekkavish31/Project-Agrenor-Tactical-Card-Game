"""v98.1810 · paints the goods cards of the market (assets/ui/trade) in the look of the class cards: oil strokes on the goods, a plain ground, the class cards' frames.
  python3 tools/trade-cards/paint.py <source> <renders> <out> <card…>
  source  = the class cards' own tools (project files, job-cards-2026-12-31/source: paint16.py, jf/*.webp, fr-alpha.png)
  renders = what render.cjs wrote, plus iron.png = the ingots cut out of assets/item-iron.webp (corners: IRON)
Then shrink each to 560×822 webp."""
import sys,zlib,math
S,R,OUT=[x.rstrip('/')+'/' for x in sys.argv[1:4]]
IRON=[(171,372),(218,263),(370,238),(682,358),(712,448),(803,488),(846,632),(632,688),(578,664),(578,674),(345,730),(62,528),(104,410),(196,396)]
exec(open(S+'paint16.py').read().split('import os,zlib')[0])
from PIL import ImageDraw,ImageEnhance
C={'fire':'#6b2a2a','fusion':'#39456b','ice':'#27536a','light':'#73572c','nature':'#2d5a41','rogue':'#3a4050','dark':'#48386b'}
A='assets/'
G={'fish':(R+'market-haven-fish-crates_15.png','fire'),'salt':(R+'scape-pal-salt-bay_12.png','fire'),'cloth':(R+'market-nirasa-bales_15.png','dark'),'iron':(R+'iron.png','fusion'),'fur':(R+'market-nulasa-fur-frame_12.png','dark'),'ore':(R+'kit-ore-cart_-25.png','fusion'),'herbs':(A+'interior/herb-drying-rack.webp','nature'),'wood':(R+'street-woodpile_15.png','nature'),'dye':(R+'shop-brookmere-cloth-rack_12.png','dark'),'crystal':(R+'scape-crystals_0.png','fusion'),'wine':(R+'market-palasa-wine-barrels_18.png','fire'),
'cart0':(R+'market-nirasa-hand-cart_-35.png','light'),'wagon1':(R+'street-cart_-35.png','light'),'wagon2':(R+'trade-caravan-wagon_-35.png','light'),'guard':(R+'forge-weapons_10.png','light')}
# the metal of the frame = the level: 1 copper · 2 silver · 3 gold (as Novice, Veteran, Master) · the colour of the card = the kind (KIND in js/trade-ui.js, LEVEL there is the same table)
LEVEL=dict(fish=1,salt=2,wine=2,cloth=2,fur=2,dye=3,iron=1,ore=1,crystal=3,wood=1,herbs=1,guard=1,cart0=1,wagon1=2,wagon2=3)
def metal(im,lv):
  if lv==3:return im
  a=np.array(im).astype(float);g=a[...,:3].max(2);warm=(a[...,0]>a[...,2]*1.25)&(a[...,0]>=a[...,1]*.98);m=blur(np.where(warm,((g-88)/60).clip(0,1),0)*255,.5)[...,None]/255
  t=(g/255)[...,None];ramp=np.array([[58,24,14],[168,84,46],[255,190,148]],float) if lv==1 else np.array([[44,50,64],[140,152,172],[250,253,255]],float)
  c=np.where(t<.55,ramp[0]+(ramp[1]-ramp[0])*(t/.55),ramp[1]+(ramp[2]-ramp[1])*((t-.55)/.45).clip(0,1));a[...,:3]=a[...,:3]*(1-m)+c*m
  return Image.fromarray(a.clip(0,255).astype('uint8'),'RGBA')
CX,CY=375,440
for k in sys.argv[4:]:
  f,c=G[k];sd=zlib.crc32(k.encode())%9973
  # a plain ground: one quiet colour, a little lighter behind the goods (Arze 1 Jan 2027: no stained glass, it hurts the eyes)
  rgb=np.array([int(C[c][i:i+2],16) for i in (1,3,5)],float);y,x=np.mgrid[0:H,0:W];d=(np.hypot(x-CX,y-CY)/620).clip(0,1)[...,None]
  o=rgb*(1.12-.62*d**1.3)*(1+.05*noise(160,sd,2))[...,None]
  im=Image.open(f).convert('RGBA');a=np.array(im)[...,3]; 
  # 3D pictures carry a soft black shadow: take the solid part as the subject
  solid=Image.fromarray(((a>200)*255).astype('uint8'));bx=solid.getbbox();im.putalpha(Image.fromarray(np.where(a>200,a,0).astype('uint8')));im=im.crop(bx)
  z=min(560/im.width,520/im.height);im=im.resize((int(im.width*z),int(im.height*z)),1);pos=(CX-im.width//2,CY-im.height//2)
  al=Image.new('L',(W,H),0);al.paste(im.getchannel('A'),pos)
  # colours bleed outwards under the edge so that the strokes do not pick up the background
  sub=Image.new('RGBA',(W,H),(0,0,0,0));sub.paste(im,pos);B=sub.copy()
  for r in(30,8,3):
    q=sub.filter(ImageFilter.GaussianBlur(r));v=np.array(q).astype(float);v[...,:3]=v[...,:3];B.alpha_composite(Image.fromarray(v.astype('uint8')))
  B.alpha_composite(sub);P=Image.new('RGB',(W,H),(60,45,35));P.paste(B,(0,0),B)
  P=ImageEnhance.Contrast(ImageEnhance.Color(P).enhance(1.35)).enhance(1.12)
  q=np.array(P).astype(float);q*=(1+.28*noise(70,sd,3))[...,None];q[...,0]+=noise(60,sd+1,3)*34;q[...,2]+=noise(60,sd+2,3)*40
  s=strokes(q.clip(0,255),[(14,38,9,0),(8,22,5,16),(4,13,3,22),(3,8,2,40)],sd+1,.05,.9)
  aa=np.array(al).astype(float);hal=blur(aa,20)/255;o*=(1-.72*hal)[...,None]
  # a shadow on the ground
  sh=Image.new('L',(W,H),0);ImageDraw.Draw(sh).ellipse([CX-im.width*.55,pos[1]+im.height*.86,CX+im.width*.55,pos[1]+im.height*1.07],fill=190);o*=(1-np.array(sh.filter(ImageFilter.GaussianBlur(14)))/255.)[...,None]
  w=(blur(aa,.8)/255)[...,None];o=o*(1-w)+s*w
  big=np.array(al.filter(ImageFilter.MaxFilter(5))).astype(float)-np.array(al.filter(ImageFilter.MinFilter(3))).astype(float);o=gold(o,blur(big.clip(0,255),.6),sd+9,'oil') if 1 else o
  Q=Image.new('RGBA',(W,1101),(20,12,30,255));Q.paste(Image.fromarray(o.clip(0,255).astype('uint8')),(0,0));Q.alpha_composite(metal(Image.open(S+f'jf/{c}.webp').convert('RGBA'),LEVEL[k]))
  Q.putalpha(Image.open(S+'fr-alpha.png'));Q.save(f'{OUT}{k}.png')
