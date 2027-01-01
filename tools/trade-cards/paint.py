"""v98.1813 · paints the goods cards of the market (assets/ui/trade): the game's own card frames (leather + raised gold, assets/cards/frame), a plain ground, the goods seen from the front.
  python3 tools/trade-cards/paint.py <source> <renders> <out> <card… | orbs | tags | tray>      (run from the repo, with assets/)
  source  = the class cards' brush (project files, job-cards-2026-12-31/source: paint16.py)
  renders = what render.cjs (G: name_turn_height) and glyphs.cjs wrote
Each card comes in two sizes, like CardFace: <card>.webp (750x1101) and <card>-s.webp (432x632, small frame).
Arze, 1 Jan 2027: no stained glass behind the goods, no bright ground; frame and symbols like the other cards of the game; nothing tilted; kind and level must be seen at once."""
import sys,zlib
S,R,OUT=[x.rstrip('/')+'/' for x in sys.argv[1:4]]
exec(open(S+'paint16.py').read().split('import os,zlib')[0])   # W, H, noise, blur, strokes
from PIL import ImageDraw,ImageEnhance
A='assets/';F=A+'cards/frame/'
# kind = the leather of the frame (the element it is borrowed from), the plain ground, the glass of the orb · level = the corners of the game's rarities + as many stones at the foot (LEVEL in js/trade-ui.js is the same table)
KIND=dict(food=('fire',(146,110,92),(150,38,22)),cloth=('dark',(120,112,130),(92,56,150)),ore=('water',(108,120,132),(36,84,160)),wild=('nature',(118,126,100),(52,112,40)),guard=('plain',(146,124,90),(150,98,26)),cart=('plain',(146,124,90),(150,98,26)))
RANK={1:'common',2:'good',3:'rare'}
LEVEL=dict(fish=1,salt=2,wine=2,cloth=2,fur=2,dye=3,iron=1,ore=1,crystal=3,wood=1,herbs=1,guard=1,cart0=1,wagon1=2,wagon2=3)
G={'fish':('market-haven-fish-crates_0_1.15','food'),'salt':('scape-pal-salt-bay_0_1.6','food'),'wine':('market-palasa-wine-barrels_0_1.15','food'),
'cloth':('market-nirasa-bales_0_1.15','cloth'),'fur':('market-nulasa-fur-frame_0_1.15','cloth'),'dye':('shop-brookmere-cloth-rack_0_1.15','cloth'),
'iron':('ingots_0_1.9','ore'),'ore':('kit-ore-cart_0_1.15','ore'),'crystal':('scape-crystals_0_1.15','ore'),'wood':('street-woodpile_0_1.15','wild'),'herbs':('','wild'),
'guard':('forge-weapons_0_1.15','guard'),'cart0':('market-nirasa-hand-cart_0_1.15','cart'),'wagon1':('street-cart_0_1.15','cart'),'wagon2':('trade-caravan-wagon_0_1.15','cart')}
im8=lambda a:Image.fromarray(np.asarray(a).clip(0,255).astype('uint8'))
def nz(w,h,s,seed,oct=3):
  global W,H;o=(W,H);W,H=w,h;r=noise(s,seed,oct);W,H=o;return r
def shape(w,h,f,rough,seed):   # a drawn mask whose edge is not straight
  m=Image.new('L',(w*2,h*2),0);f(ImageDraw.Draw(m));m=np.array(m.resize((w,h),1)).astype(float)
  return ((blur(m,4)/255-.5)*9+.5+nz(w,h,26,seed,4)*rough).clip(0,1)
def goods(k):
  if k!='herbs':im=Image.open(R+G[k][0]+'.png').convert('RGBA')
  else:   # the painted rack hangs on a slope: shear it until its bars are level
    im=Image.open(A+'interior/herb-drying-rack.webp').convert('RGBA');e=Image.new('RGBA',(im.width,int(im.height*1.5)));e.paste(im,(0,int(im.height*.35)));im=e.transform(e.size,Image.AFFINE,(1,0,0,.206,1,-.206*im.width/2),3)
  if k=='iron':r,g,b,a=im.split();im=Image.merge('RGBA',(r.point(lambda v:v*.86),g.point(lambda v:v*.98),b.point(lambda v:min(255,v*1.16)),a))
  a=np.array(im)[...,3];im.putalpha(im8(np.where(a>200,a,0)));return im.crop(im8((a>200)*255).getbbox())
def scene(k,box):   # the plain ground and the painted goods, 750x1101; box = the room for the goods: middle x, foot y, width, height
  c=np.array(KIND[G[k][1]][1],float);sd=zlib.crc32(k.encode())%9973;y,x=np.mgrid[0:H,0:W];cx,fy,bw,bh=box
  o=c*(1.26-.62*(np.hypot((x-cx)/480,(y-fy+bh*.55)/560)**1.6).clip(0,1)+nz(W,H,170,sd+5,4)*.20+nz(W,H,26,sd+6,2)*.05)[...,None]
  im=goods(k);z=min(bw/im.width,bh/im.height);im=im.resize((int(im.width*z),int(im.height*z)),1);px,py=int(cx-im.width/2),int(fy-im.height-max(0,(bh-im.height)*.32))
  sub=Image.new('RGBA',(W,H),(0,0,0,0));sub.paste(im,(px,py));al=sub.getchannel('A');B=sub.copy()
  for r in(30,8,3):B.alpha_composite(sub.filter(ImageFilter.GaussianBlur(r)))
  B.alpha_composite(sub);P=Image.new('RGB',(W,H),(90,70,56));P.paste(B,(0,0),B);P=ImageEnhance.Brightness(ImageEnhance.Color(P).enhance(.86)).enhance(1.06)
  s=strokes((np.array(P).astype(float)*(1+.18*nz(W,H,70,sd,3))[...,None].clip(.6,1.4)).clip(0,238),[(12,34,8,0),(7,20,5,16),(4,12,3,22)],sd+1,.06,.7)
  g=np.array(P.convert('L')).astype(float);ink=((blur(g,3.2)-blur(g,1))/255*4.2-.10).clip(0,.6)
  rim=(np.array(al.filter(ImageFilter.MaxFilter(5))).astype(float)-np.array(al.filter(ImageFilter.MinFilter(5))).astype(float)).clip(0,255);rim=blur(rim,.8)/255*.8
  sh=Image.new('L',(W,H),0);ImageDraw.Draw(sh).ellipse([cx-im.width*.56,py+im.height*.90,cx+im.width*.56,py+im.height*1.07],fill=255);o*=1-(np.array(sh.filter(ImageFilter.GaussianBlur(13))).astype(float)/255*.62)[...,None]
  aa=np.array(al).astype(float);w=(blur(aa,.8)/255)[...,None];o=o*(1-w)+s*w;I=np.maximum(ink*(aa/255),rim)[...,None];return im8(o*(1-I)+np.array([40,24,18.])*I)
def stones(n):   # the corner sign of the rarity, n times
  c=Image.open(f'{F}rank-{RANK[n]}.webp').convert('RGBA').crop((0,0,110,110));c=c.crop(c.getbbox());s=max(c.size);q=Image.new('RGBA',(s,s));q.paste(c,((s-c.width)//2,(s-c.height)//2));q=q.resize((88,88),1)
  o=Image.new('RGBA',(n*96,88));[o.alpha_composite(q,(i*96+4,0)) for i in range(n)];return o
def card(k):
  q=G[k][1];el=KIND[q][0];lv=LEVEL[k];orb=Image.open(OUT+f'orb-{q}.webp').convert('RGBA');g=stones(lv)
  for small in(0,1):
    w,h=(432,632) if small else (750,1101);fr=Image.open(F+('mini-' if small else '')+el+'.webp').convert('RGBA').resize((w,h),1)
    sc=scene(k,(375,535,600,440) if small else (375,590,590,455)).resize((w,h),1)
    m=Image.new('L',(w*2,h*2),0);ImageDraw.Draw(m).rounded_rectangle([w*.05,h*.035,w*1.95,h*1.97],w*.07,fill=255);o=Image.new('RGBA',(w,h));o.paste(sc,(0,0),m.resize((w,h),1));o.alpha_composite(fr)
    if not small:o.alpha_composite(Image.open(f'{F}rank-{RANK[lv]}.webp').convert('RGBA').resize((w,h),1))
    a,t,b=(.385,.476,.23) if small else (.376,.557,.248);d=int(w*b);o.alpha_composite(orb.resize((d,d),1),(int(w*a),int(h*t)))
    if k!='guard':z=(w*.14 if small else w*.095)/88;e=g.resize((int(g.width*z),int(88*z)),1);o.alpha_composite(e,((w-e.width)//2,int(h*(.815 if small else .775))))
    o.save(f'{OUT}{k}{"-s" if small else ""}.webp',quality=88,method=5)
def orbs():   # the gold claws and the glass of the element orbs (assets/cards/elements/light.webp) with the sign of a kind in it
  L=Image.open(A+'cards/elements/light.webp').convert('RGBA');a=np.array(L).astype(float);y,x=np.mgrid[0:256,0:256];r=np.hypot(x-128,y-128);R0=84
  for k,(el,_,c) in KIND.items():
    c=np.array(c,float);t=(r/R0).clip(0,1);g=c*(1.55-1.15*t**2.2)[...,None]*(1+nz(256,256,46,zlib.crc32(k.encode())%99,4)[...,None]*.9)
    g+=np.array([255,240,215.])*(.55*np.exp(-(((x-102)/30)**2+((y-82)/15)**2)))[...,None]+c*(.9*np.exp(-((r-72)/7)**2)*(((y-128)/60).clip(0,1)))[...,None]
    gl=np.zeros((256,256));G0=np.array(Image.open(f'{R}glyph-{k}.png').convert('L').resize((136,136),1)).astype(float);gl[60:196,60:196]=G0;hal=blur(gl,9)/255;g=g*(1-.30*hal[...,None])+(c*1.5+60)*(hal*.55)[...,None];g=g*(1-gl[...,None]/255)+np.array([255,244,214.])*(gl/255)[...,None]
    gold=(a[...,3]>150)&((np.abs(y-128)>62)&(np.abs(x-128)<44))&(a[...,0]-a[...,2]>20);gm=blur(gold*255.,1)/255;gm=gm*(a[...,3]/255)
    rg=(1-np.abs(r-R0)/4.5).clip(0,1);ring=np.array([236,186,92.])*(.55+.6*((x+y<250)*.6+.3*(r<R0)))[...,None]
    m=((R0-r)/1.5).clip(0,1);o=g*(1-rg[...,None])+ring*rg[...,None];al=np.maximum(m,rg.clip(0,1));o=o*(1-gm[...,None])+a[...,:3]*gm[...,None];al=np.maximum(al,gm)
    q=im8(o).convert('RGBA');q.putalpha(im8(al*255));q.save(f'{OUT}orb-{k}.webp',quality=92,method=6)
  for n in RANK:e=stones(n);e.resize((e.width//2,44),1).save(f'{OUT}gems{n}.webp',quality=92,method=6)
def tags():   # a leather tag with a raised gold edge, for the words cheap and dear
  for n,c in(('lo',(38,82,34)),('hi',(122,34,20))):
    w,h=300,110;P=lambda i:[(x*2,y*2) for x,y in[(26+i,10+i),(w-26-i,10+i),(w-8-i*1.4,h/2),(w-26-i,h-10-i),(26+i,h-10-i),(8+i*1.4,h/2)]]
    f=lambda i:np.array((lambda m:(ImageDraw.Draw(m).polygon(P(i),fill=255),m.resize((w,h),1))[1])(Image.new('L',(w*2,h*2),0))).astype(float)/255
    out,inn=f(0),f(7);y,x=np.mgrid[0:h,0:w];o=np.array(c,float)*(1.12-.5*y/h+nz(w,h,7,4,2)*.5)[...,None];gd=out-inn;hg=blur(gd*255,1.5);gy,gx=np.gradient(hg);li=-(gx+gy)/255*3
    o=o*(1-gd[...,None])+np.array([222,172,84.])*(1+li.clip(-.5,.5))[...,None]*gd[...,None];q=im8(o).convert('RGBA');q.putalpha(im8(out*255));q.resize((200,73),1).save(f'{OUT}tag-{n}.webp',quality=92,method=6)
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
for k in sys.argv[4:]:{'orbs':orbs,'tags':tags,'tray':tray}.get(k,lambda:card(k))()
