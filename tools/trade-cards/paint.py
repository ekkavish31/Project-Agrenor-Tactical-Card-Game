"""v98.1813 · paints the goods cards of the market (assets/ui/trade): the game's own card frames (leather + raised gold, assets/cards/frame), a plain ground, the goods seen from the front.
  python3 tools/trade-cards/paint.py <source> <renders> <out> <card… | signs | tags | stall [name…] | farm [name…]>      (run from the repo, with assets/)
  source  = the class cards' brush (project files, job-cards-2026-12-31/source: paint16.py)
  renders = what render.cjs (G: name_turn_height) and glyphs.cjs wrote
Each card comes in two sizes, like CardFace: <card>.webp (750x1101) and <card>-s.webp (432x632, small frame).
Arze, 1 Jan 2027: no stained glass behind the goods, no bright ground; frame and symbols like the other cards of the game; nothing tilted; goods have no element, so no glass orb: a plain gold sign in the ring; kind and level must be seen at once."""
import sys,zlib
S,R,OUT=[x.rstrip('/')+'/' for x in sys.argv[1:4]]
exec(open(S+'paint16.py').read().split('import os,zlib')[0])   # W, H, noise, blur, strokes
from PIL import ImageDraw,ImageEnhance
A='assets/';F=A+'cards/frame/'
# kind = the leather of the frame (the frame it is borrowed from), the plain ground · level = the corners of the game's rarities + as many stones at the foot (LEVEL in js/trade-ui.js is the same table)
KIND=dict(food=('fire',(156,112,88)),cloth=('dark',(122,110,144)),ore=('water',(100,122,144)),wild=('nature',(116,132,92)),guard=('plain',(160,126,76)),cart=('plain',(160,126,76)))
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
  B.alpha_composite(sub);P=Image.new('RGB',(W,H),(90,70,56));P.paste(B,(0,0),B);P=ImageEnhance.Brightness(ImageEnhance.Color(P).enhance(1.06)).enhance(1.10)
  s=strokes((np.array(P).astype(float)*(1+.18*nz(W,H,70,sd,3))[...,None].clip(.6,1.4)).clip(0,238),[(12,34,8,0),(7,20,5,16),(4,12,3,22)],sd+1,.06,.7)
  g=np.array(P.convert('L')).astype(float);ink=((blur(g,3.2)-blur(g,1))/255*4.2-.10).clip(0,.6)
  rim=(np.array(al.filter(ImageFilter.MaxFilter(5))).astype(float)-np.array(al.filter(ImageFilter.MinFilter(5))).astype(float)).clip(0,255);rim=blur(rim,.8)/255*.8
  sh=Image.new('L',(W,H),0);ImageDraw.Draw(sh).ellipse([cx-im.width*.56,py+im.height*.90,cx+im.width*.56,py+im.height*1.07],fill=255);o*=1-(np.array(sh.filter(ImageFilter.GaussianBlur(13))).astype(float)/255*.62)[...,None]
  aa=np.array(al).astype(float);w=(blur(aa,.8)/255)[...,None];o=o*(1-w)+s*w;I=np.maximum(ink*(aa/255),rim)[...,None];return im8(o*(1-I)+np.array([40,24,18.])*I)
def farm(ks):   # v98.1822 what the farm gives (farm.cjs): the same plain ground and brush, without a frame (js/shop-stall.js lays it over)
  for k in ks:
    G['farm-'+k]=('farm-'+k,'cloth' if k in('wool','yarn') else 'food' if k in('milk','goatmilk','cheese','goatcheese','flour','jam','soup','omelette','egg','fish','koi') else 'wild')
    scene('farm-'+k,(375,560,560,410)).crop((0,70,750,750)).resize((600,544),1).save(f'{OUT}farm-{k}.webp',quality=86,method=5)
def stones(n):   # the corner sign of the rarity, n times
  c=Image.open(f'{F}rank-{RANK[n]}.webp').convert('RGBA').crop((0,0,110,110));c=c.crop(c.getbbox());s=max(c.size);q=Image.new('RGBA',(s,s));q.paste(c,((s-c.width)//2,(s-c.height)//2));q=q.resize((88,88),1)
  o=Image.new('RGBA',(n*96,88));[o.alpha_composite(q,(i*96+4,0)) for i in range(n)];return o
def card(k):
  q=G[k][1];el=KIND[q][0];lv=LEVEL[k];orb=sign(q);g=stones(lv)
  for small in(0,1):
    w,h=(432,632) if small else (750,1101);fr=Image.open(F+('mini-' if small else '')+el+'.webp').convert('RGBA').resize((w,h),1)
    sc=scene(k,(375,535,600,440) if small else (375,590,590,455)).resize((w,h),1)
    m=Image.new('L',(w*2,h*2),0);ImageDraw.Draw(m).rounded_rectangle([w*.05,h*.035,w*1.95,h*1.97],w*.07,fill=255);o=Image.new('RGBA',(w,h));o.paste(sc,(0,0),m.resize((w,h),1));o.alpha_composite(fr)
    if not small:o.alpha_composite(Image.open(f'{F}rank-{RANK[lv]}.webp').convert('RGBA').resize((w,h),1))
    a,t,b=(.385,.476,.23) if small else (.376,.557,.248);b*=.86 if small else .74;a,t=(w*.5-w*b/2)/w,t+((.23 if small else .248)-b)/2*w/h;d=int(w*b);o.alpha_composite(orb.resize((d,d),1),(int(w*a),int(h*t)))
    if k!='guard':z=(w*.14 if small else w*.095)/88;e=g.resize((int(g.width*z),int(88*z)),1);o.alpha_composite(e,((w-e.width)//2,int(h*(.815 if small else .775))))
    o.save(f'{OUT}{k}{"-s" if small else ""}.webp',quality=88,method=5)
def sign(k):   # the sign of a kind in raised gold, like the star of the game's frame without an element
  g=Image.open(f'{R}glyph-{k}.png').convert('L');g=g.crop(g.getbbox());z=210/max(g.size);g=g.resize((int(g.width*z),int(g.height*z)),1);q=Image.new('L',(240,240),0);q.paste(g,((240-g.width)//2,(240-g.height)//2));m=np.array(q).astype(float)/255
  y,x=np.mgrid[0:240,0:240];h=blur(m*255,5)/255*1.3+blur(m*255,1.5)/255*.5;gy,gx=np.gradient(h);l=(-(gx+gy)*9+(.16-.3*y/240)).clip(-.62,.6);o=np.array([232,188,104.])*(1+l)[...,None]+np.array([255,246,214.])*(l.clip(0,1)*.45)[...,None]
  e=blur(np.array(q.filter(ImageFilter.MaxFilter(9))).astype(float),2)/255;a=np.maximum(m,e*.8);o=o*m[...,None]+np.array([26,14,6.])*(1-m[...,None]);r=im8(o).convert('RGBA');r.putalpha(im8(a*255));return r
def signs():   # the ring of the frame with its sign, for the text beside the big card
  for k,v in KIND.items():
    f=Image.open(F+v[0]+'.webp').convert('RGBA').resize((750,1101),1);c=f.crop((271,602,479,810)) ;M=Image.new('L',(416,416),0);ImageDraw.Draw(M).ellipse([6,6,410,410],fill=255);b=Image.new('RGBA',(208,208),(24,15,10,255));b.alpha_composite(c);g=sign(k).resize((132,132),1);b.alpha_composite(g,(38,38));b.putalpha(M.resize((208,208),1));b.resize((120,120),1).save(f'{OUT}sign-{k}.webp',quality=92,method=6)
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
def tmap():   # the trade map of the notebook, from the real land (roads.cjs <renders>/land.json)
  D=json.load(open(R+'land.json'));bx,by,bw,bh=D['BOX'];w,h=1184,1040;rows=D['rows'];R0,C0=len(rows),len(rows[0]);y,x=np.mgrid[0:h,0:w].astype(float)
  wx=x+nz(w,h,26,2,3)*26;wy=y+nz(w,h,26,7,3)*26;r=by+wy/h*bh;ri=np.rint(r).astype(int).clip(0,R0-1);c=bx+wx/w*bw-.5*(ri&1);ci=np.rint(c).astype(int).clip(0,C0-1)
  B=[[v.rstrip('+~') for v in l] for l in rows];names=sorted({v for l in B for v in l});I=np.array([[names.index(v) for v in l] for l in B])[ri,ci]
  col=dict(grass=(206,196,146),forest=(160,166,112),hills=(198,178,128),mountain=(172,156,132),water=(142,160,158),swamp=(158,160,122),snow=(222,220,210),sand=(222,202,150),ash=(150,138,128),stone=(184,172,148),highland=(188,172,136),volcano=(150,110,92))
  T=np.array([col[n] for n in names],float)[I];wa=(I==names.index('water')).astype(float);P=np.array([224,206,164.])
  o=np.stack([blur(T[...,i],7) for i in range(3)],-1);o=o*.78+P*.22;sm=blur(wa*255,2)/255;o=np.where((sm>.5)[...,None],np.array([136,156,156.])*(.92+.25*blur(wa*255,26)[...,None]/255),o);o*=(1+nz(w,h,110,3,4)*.22)[...,None]
  ed=np.exp(-((sm-.5)/.16)**2);o=o*(1-.75*ed[...,None])+np.array([84,62,44.])*.75*ed[...,None]
  for k in(14,26):e=np.exp(-((blur(wa*255,k)/255-.86)/.02)**2)*(sm>.5);o=o*(1-.18*e[...,None])
  im=im8(o);d=ImageDraw.Draw(im,'RGBA');P2=lambda c,r:((c+.5*(r&1)-bx)/bw*w,(r-by)/bh*h);rg=np.random.default_rng(5)
  riv=lambda s:'~' in s;road=lambda s:'+' in s
  def link(f,colr,wd):
    for rr in range(int(by)-1,int(by+bh)+2):
      for cc in range(int(bx)-1,int(bx+bw)+2):
        if not(0<=rr<R0 and 0<=cc<C0 and f(rows[rr][cc])):continue
        o_=rr&1
        for dc,dr in((1,0),(o_,1),(o_-1,1)):
          a,b=rr+dr,cc+dc
          if 0<=a<R0 and 0<=b<C0 and f(rows[a][b]):d.line([P2(cc,rr),P2(b,a)],fill=colr,width=wd)
  link(riv,(112,136,140,210),4);link(road,(112,74,44,190),4)
  for rr in range(int(by),int(by+bh)+1):
    for cc in range(int(bx),int(bx+bw)+1):
      if not(0<=rr<R0 and 0<=cc<C0):continue
      b=B[rr][cc];v=rows[rr][cc];X,Y=P2(cc,rr);X+=rg.uniform(-4,4);Y+=rg.uniform(-3,3)
      if '+' in v:continue
      if b in('mountain','volcano') and (cc+rr*2)%3==0:
        s=rg.uniform(13,19);d.polygon([(X-s,Y+s*.7),(X,Y-s),(X+s,Y+s*.7)],fill=(196,180,152,255));d.polygon([(X,Y-s),(X+s,Y+s*.7),(X+s*.15,Y+s*.7)],fill=(128,108,88,255));d.line([(X-s,Y+s*.7),(X,Y-s),(X+s,Y+s*.7)],fill=(76,54,38,255),width=2)
      elif b=='forest' and (cc*2+rr)%3==0:
        s=rg.uniform(6,9);d.ellipse([X-s,Y-s*1.5,X+s,Y+s*.5],fill=(122,134,82,255),outline=(74,76,44,255));d.line([(X,Y+s*.5),(X,Y+s*1.1)],fill=(74,56,38,255),width=2)
      elif b in('hills','highland') and (cc+rr)%4==0:s=rg.uniform(8,12);d.arc([X-s,Y-s*.6,X+s,Y+s],190,350,fill=(110,84,56,220),width=2)
  a=np.array(im).astype(float)*(1+nz(w,h,4,9,2)*.10)[...,None];M=shape(w,h,lambda dd:dd.rectangle([14,14,w*2-14,h*2-14],fill=255),3,6);e=blur(M*255,26)/255;a*=(1-.55*(1-e.clip(.5,1)))[...,None];q=im8(a).convert('RGBA');q.putalpha(im8(M*255));q.save(OUT+'st-map.webp',quality=88)
def note():   # the scrap of paper the merchant's words are written on
  w,h=1080,260;m=shape(w,h,lambda d:d.polygon([(20,26),(700,14),(1500,24),(2140,16),(2146,300),(2136,500),(1300,506),(600,498),(16,506),(24,260)],fill=255),2.6,17);t=np.array(Image.open(A+'ui/paper-ivory.webp').convert('RGB').resize((w,w),1)).astype(float)[:h]
  e=blur(m*255,22)/255;l=blur(m*255,2)/255;gy,gx=np.gradient(l);o=t*np.array([.86,.82,.76])*(1+nz(w,h,150,3,4)*.16)[...,None]*(1-.55*(1-e.clip(.5,1))*1.3)[...,None]*(1-(gx+gy)*1.6).clip(.7,1.2)[...,None]
  q=im8(o).convert('RGBA');q.putalpha(im8(m*255));q.save(OUT+'st-note.webp',quality=88)
def glint():   # the flash that runs over the gold
  n=96;y,x=np.mgrid[0:n,0:n]-(n-1)/2;a=np.exp(-np.abs(x)/2.2-np.abs(y)/15)+np.exp(-np.abs(y)/2.2-np.abs(x)/15)+1.1*np.exp(-(x*x+y*y)/40)+.25*np.exp(-(x*x+y*y)/300);a=(a*np.clip((n/2-np.hypot(x,y))/12,0,1)).clip(0,1)
  im8(np.stack([a*0+255,214+40*a,140+110*a,a*255],-1)).save(OUT+'st-glint.webp',quality=92)
def stall(ks):   # the 3D stall (stall.cjs writes to <renders>/stall) gone over with the brush, muted
  global W,H
  for f in ks:
    im=Image.open(f'{R}stall/{f}.png').convert('RGBA');big=f in('front','back');z=1 if big else 1.0;W,H=im.size;al=im.getchannel('A');B=Image.new('RGBA',im.size,(0,0,0,0))
    for r in(14,5,2):B.alpha_composite(im.filter(ImageFilter.GaussianBlur(r)))
    B.alpha_composite(im);a=np.array(B.convert('RGB')).astype(float);g=a.mean(2,keepdims=True);gold=f in('coin','chest') or f[:3]=='bag' or f[1:].isdigit();a=g+(a-g)*(1.08 if gold else .72 if big else .78);a=a if gold else a*np.array([.98,1.0,1.06]);a=255*(a.clip(0,255)/255)**(.88 if f!='back' else 1.02)
    if big:s=strokes(a.clip(0,238),[(9,30,7,0),(5,18,4,12),(3,10,2,16)],len(f),.05,.6);a=a*.35+s*.65
    l=a.mean(2);ink=((blur(l,2.6)-blur(l,.8))/255*3.2-.08).clip(0,.45)[...,None];a=a*(1-ink)+np.array([34,22,16.])*ink
    if f=='candle-on':
      y,x=np.mgrid[0:H,0:W];m=np.array(al).astype(float)/255;cy,cx=np.argwhere(m>.5)[:,0].min(),W/2;t=(y-(cy-14))/20.;fl=np.exp(-((x-cx)/(5.5*(1-.35*t.clip(-1,1).__neg__())))**2-t**2*(1+.9*(t<0)*0));gl=np.exp(-np.hypot(x-cx,y-cy+12)**2/420.)*.5;A_=np.maximum(m,np.maximum(fl,gl));c=np.array([255,176,88.])*(1-fl[...,None])+np.array([255,238,190.])*fl[...,None];w=np.maximum(fl,gl*(1-m))[...,None];a=a*(1-w)+c*w;al=im8(A_*255)
    q=im8(a).convert('RGBA')
    if f!='back':q.putalpha(al)
    else:k=Image.new('RGBA',im.size,(24,16,12,255));k.paste(q,(0,0));q=k
    q.save(f'{OUT}st-{f}.webp',quality=88,method=5)
if sys.argv[4]=='farm':farm(sys.argv[5:] or sorted(f[5:-4] for f in __import__('os').listdir(R) if f[:5]=='farm-'))
elif sys.argv[4]=='stall':import json;stall(sys.argv[5:] or note() or glint() or tmap() or sorted(f[:-4] for f in __import__('os').listdir(R+'stall')))
else:
  for k in sys.argv[4:]:{'signs':signs,'tags':tags,'tray':tray}.get(k,lambda:card(k))()
