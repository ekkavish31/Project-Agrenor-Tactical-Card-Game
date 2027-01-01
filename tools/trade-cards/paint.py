"""v98.1810 · paints the goods cards of the market (assets/ui/trade) in the look of the class cards: oil strokes, gold lines, the class cards' frames.
  python3 tools/trade-cards/paint.py <source> <renders> <out> <card…>
  source  = the class cards' own tools (project files, job-cards-2026-12-31/source: paint16.py, jf/*.webp, fr-alpha.png)
  renders = what render.cjs wrote, plus iron.png = the ingots cut out of assets/item-iron.webp (corners: IRON)
Then shrink each to 560×822 webp."""
import sys,zlib,math
S,R,OUT=[x.rstrip('/')+'/' for x in sys.argv[1:4]]
IRON=[(171,372),(218,263),(370,238),(682,358),(712,448),(803,488),(846,632),(632,688),(578,664),(578,674),(345,730),(62,528),(104,410),(196,396)]
exec(open(S+'paint16.py').read().split('import os,zlib')[0])
from PIL import ImageDraw,ImageEnhance
C={'fire':['#6a1520','#96231f','#c04a28','#451019'],'fusion':['#28306e','#3a4a94','#5f78bd','#191c48'],'ice':['#0f3d55','#1d6382','#3f93b0','#0a2737'],'light':['#8a5a18','#b07c26','#d0a248','#5a3a12'],'nature':['#12492f','#1f6b3a','#4f9440','#0c3022'],'rogue':['#1d2130','#333a52','#515a77','#10121b'],'dark':['#2f1a5c','#46278a','#6b46b8','#1b0f3a']}
A='assets/'
G={'fish':(R+'market-haven-fish-crates_15.png','ice'),'salt':(R+'scape-pal-salt-bay_12.png','ice'),'cloth':(R+'market-nirasa-bales_15.png','light'),'iron':(R+'iron.png','fusion'),'fur':(R+'market-nulasa-fur-frame_12.png','fire'),'ore':(R+'kit-ore-cart_-25.png','rogue'),'herbs':(A+'interior/herb-drying-rack.webp','nature'),'wood':(R+'street-woodpile_15.png','light'),'dye':(R+'shop-brookmere-cloth-rack_12.png','dark'),'crystal':(R+'scape-crystals_0.png','dark'),'wine':(R+'market-palasa-wine-barrels_18.png','fire'),
'cart0':(R+'market-nirasa-hand-cart_-35.png','light'),'wagon1':(R+'street-cart_-35.png','light'),'wagon2':(R+'trade-caravan-wagon_-35.png','nature'),'guard':(R+'forge-weapons_10.png','ice')}
CX,CY=375,440
for k in sys.argv[4:]:
  f,c=G[k];sd=zlib.crc32(k.encode())%9973;X=2
  bg=Image.new('RGB',(W*X,H*X));d=ImageDraw.Draw(bg);ln=Image.new('L',(W*X,H*X),0);e=ImageDraw.Draw(ln);n=20
  pt=lambda r,a:((CX+r*math.cos(a))*X,(CY+r*math.sin(a))*X)
  for i in range(n):
    a,b=i*2*math.pi/n-math.pi/2,(i+1)*2*math.pi/n-math.pi/2;m=170 if i%2 else 215
    d.polygon([pt(0,a),pt(m,a),pt(m,b),pt(0,b)],fill=C[c][[3,0][i%2]]);d.polygon([pt(m,a),pt(1100,a),pt(1100,b),pt(m,b)],fill=C[c][[0,1,0,2][i%4]])
    e.line([pt(40,a),pt(1100,a)],fill=255,width=5);e.line([pt(m,a),pt(m,b)],fill=255,width=5)
  for r in(232,300):e.ellipse([(CX-r)*X,(CY-r)*X,(CX+r)*X,(CY+r)*X],outline=120,width=4)
  p=np.array(bg.resize((W,H),1)).astype(float);l=np.array(ln.resize((W,H),1)).astype(float)
  o=gold(oil(p,l,sd),l,sd+5,'oil')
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
  Q=Image.new('RGBA',(W,1101),(20,12,30,255));Q.paste(Image.fromarray(o.clip(0,255).astype('uint8')),(0,0));Q.alpha_composite(Image.open(S+f'jf/{c}.webp').convert('RGBA'))
  Q.putalpha(Image.open(S+'fr-alpha.png'));Q.save(f'{OUT}{k}.png')
