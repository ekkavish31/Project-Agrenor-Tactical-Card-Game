# v98.1689 · step 2 of build-frames.cjs: lights the shapes. Raised gold on embossed leather, shadows on the picture under it. argv: folder of the shapes, folder for the pictures
import numpy as np, sys
from PIL import Image
f32=np.float32
def L(n,k): return np.asarray(Image.open(f'{sys.argv[1]}/{n}-{k}.png').convert('L')).astype(f32)/255
def blur(a,s):
    if s>12: # wide blurs at quarter size
        h,w=a.shape; q=np.asarray(Image.fromarray(a).resize((w//4,h//4),Image.BOX)); q=blur(q,s/4); return np.asarray(Image.fromarray(q).resize((w,h),Image.BICUBIC))
    r=int(s*3)+1; x=np.arange(-r,r+1); k=np.exp(-x*x/(2*s*s)); k=(k/k.sum()).astype(f32)
    p=np.pad(a,((r,r),(0,0)),'edge'); o=np.zeros_like(a)
    for i,v in enumerate(k): o+=v*p[i:i+a.shape[0]]
    p=np.pad(o,((0,0),(r,r)),'edge'); o=np.zeros_like(a)
    for i,v in enumerate(k): o+=v*p[:,i:i+a.shape[1]]
    return o
rng=np.random.default_rng(7)
def noise(sh,s,sx=None):
    a=blur(rng.standard_normal(sh).astype(f32),s); return a/a.std()
def shift(a,dx,dy): return np.roll(np.roll(a,dy,0),dx,1)
def hexc(h): return np.array([int(h[i:i+2],16) for i in (1,3,5)],f32)/255
def ramp(v,stops):
    xs=[s[0] for s in stops]; c=np.array([hexc(s[1]) for s in stops]); return np.stack([np.interp(v,xs,c[:,i]) for i in range(3)],-1).astype(f32)
GOLD=[(0,'#2a1204'),(.22,'#6b3a10'),(.42,'#b0742a'),(.6,'#dba94f'),(.76,'#ffe08f'),(.9,'#fff6d2'),(1,'#ffffff')]
PALE=[(0,'#2c1606'),(.2,'#7a4c1c'),(.4,'#c89446'),(.56,'#efc97a'),(.72,'#fff0bd'),(.88,'#fffbe8'),(1,'#ffffff')]
#           dark leather, lit leather, foot glow
PAL={'fire':('#2c0906','#6e1f10','#a83a18'),'ice':('#081a30','#17476e','#2f7fa8'),'wind':('#06201a','#15563f','#2b8263'),'water':('#061734','#153f7c','#2460a8'),'light':('#2b1905','#7a5012','#b08a2c'),'dark':('#120a26','#36256a','#58409a'),'earth':('#20140a','#5a3c1a','#86602c'),'nature':('#0c1f09','#2c5a1c','#4a8a30'),'chaos':('#25061e','#651c4e','#9a2f78'),'plain':('#1c120a','#5a4026','#7a5a36'),'fusion':('#10142a','#3a4278','#7078b0')}
def leather(sh,el,eng,calm):
    h0=noise(sh,2.0)*.55+noise(sh,3.6)*.9; h0=np.tanh(h0*1.1)*1.25*calm-blur(eng,1.2)*5.2
    gy,gx=np.gradient(blur(h0,.8)); s=-(gx*.5+gy*.86)
    lit=np.clip(.27+s*.55,0,1.1); d,m,l=map(hexc,PAL[el]); spec=np.clip(s-.26,0,1)[...,None]*calm[...,None]
    e=blur(eng,.8)[...,None]
    return (d*.42+(m-d*.42)*lit[...,None]+spec*(l*.75+.28)*1.15)*(1-.35*e)
def wall(G,n):
    # the side of the raised metal, seen below and to the right of its face
    o=np.zeros_like(G)
    for i in range(1,n+1): o=np.maximum(o,shift(G,round(i*.75),i)*(1-.55*i/n))
    return o
def gold(G,pal,F=None,rim=None):
    # low relief: a flat bright face with a narrow bevel, lit from the upper left, old-gold patina
    h,w=G.shape; yy,xx=np.mgrid[0:h,0:w].astype(f32)
    H=blur(G,1.3)*3.2+blur(G,2.8)*3.4+(0 if rim is None else noise(G.shape,2.6)*.07*rim+noise(G.shape,2.2)*.05); gy,gx=np.gradient(H); n=np.sqrt(gx*gx+gy*gy+.35)
    lam=(gx*.55+gy*.83)/n
    pat=np.tanh(noise(G.shape,26)*.6)*.5+np.tanh(noise(G.shape,7)*.6)*.22+noise(G.shape,1.6)*.10
    sheen=np.sin((xx*.9+yy)/h*11+.8)
    v=.745+.07*sheen+.09*pat+np.where(lam>0,.26*lam,.74*lam)
    if rim is not None: v-=rim*(.20+.06*sheen-.10*pat)
    if F is not None: v=np.where(F>.02,.16+.80*F+.04*pat,v)
    return ramp(np.clip(v,0,1),pal)
def gem(rgb,a,cx,cy,r,col):
    h,w=a.shape; yy,xx=np.mgrid[0:h,0:w].astype(f32); dx,dy=(xx-cx)/r,(yy-cy)/r; d=np.sqrt(dx*dx+dy*dy); m=np.clip((1-d)*r,0,1)
    c=hexc(col); ang=np.arctan2(dy,dx); facet=.5+.5*np.cos(np.round(ang/(np.pi/4))*2.4+.7)
    v=np.where(d<.52,.62-.3*dy,.28+.55*facet*.8); 
    base=c*v[...,None]*1.35+np.clip(.35-np.hypot(dx+.28,dy+.34),0,1)[...,None]*2.0+np.clip(.55-np.hypot(dx-.2,dy-.6),0,1)[...,None]*c*.9
    base*=np.clip(1.25-.5*d**4,0,1)[...,None]
    return rgb*(1-m[...,None])+base*m[...,None],np.maximum(a,m)
def make(n,el,out=None,mini=False,pal=GOLD):
    G,Le,Di,Ca,W,E,F=[L(n,k) for k in ('gold','leather','disc','card','window','engrave','facet')]; sh=G.shape; h,w=sh
    yy=np.mgrid[0:h,0:w][0].astype(f32)/h
    y0,y1=(.40,.60) if mini else (.50,.675)
    t=np.clip((yy-y0)/(y1-y0),0,1); foot=t*t*(3-2*t)
    E=E*np.clip((yy-.66)/.03,0,1)*W*(1-np.clip((yy-.90)/.02,0,1)*0)
    calm=1-.62*np.clip((yy-.66)/.04,0,1)*W; lea=leather(sh,el,E,calm); d,m,gl=map(hexc,PAL[el])
    if not mini:
        # a quiet glow of the element round the medallion; the rest of the foot stays dark for the words
        xx=np.mgrid[0:h,0:w][1].astype(f32)/w; q=np.exp(-(((xx-.5)/.36)**2+((yy-.655)/.07)**2)); lea=lea+gl*q[...,None]*.30
        lea*=(1-.30*np.clip((yy-.72)/.2,0,1)*W)[...,None]
    # soft inner edge: the picture sinks under the frame
    vig=np.clip(blur(1-W,34)*1.5,0,1)*.80*W
    a=np.maximum(foot,0)*W; a=1-(1-a)*(1-vig)
    rgb=np.where((foot*W>.001)[...,None],lea,d*.25); mix=np.clip(foot*W/np.maximum(a,1e-3),0,1)[...,None]; rgb=lea*mix+d*.2*(1-mix)
    solid=np.maximum(Le,Di); 
    s_sh=np.clip(blur(shift(solid,0,8),9)*1.0,0,1)*.62*W*(1-foot); a2=1-(1-a)*(1-s_sh); rgb=rgb*(a/np.maximum(a2,1e-3))[...,None]; a=a2
    rgb=rgb*(1-solid[...,None])+lea*solid[...,None]; a=np.maximum(a,solid)
    # black contact shadow all round, a cast shadow, the brown side wall, then the face
    ao=np.clip(blur(G,3.6)*1.7,0,1)*.80; cs=np.clip(blur(shift(G,7,10),4.5)*1.3,0,1)*.80; sd=1-(1-ao)*(1-cs)
    a2=1-(1-a)*(1-sd); rgb=rgb*(a/np.maximum(a2,1e-3))[...,None]*(1-sd*a)[...,None]; a=a2
    wl=wall(G,5); wc=ramp(np.clip(wl*.25-.01,0,1),GOLD); wa=np.clip(wl*2.4,0,1); rgb=rgb*(1-wa[...,None])+wc*wa[...,None]; a=np.maximum(a,wa)
    y,x=np.mgrid[0:h,0:w].astype(f32); rr=70; dx=np.abs(x-w/2)-(w/2-rr); dy=np.abs(y-h/2)-(h/2-rr); sdf=rr-np.hypot(np.maximum(dx,0),np.maximum(dy,0))-np.minimum(np.maximum(dx,dy),0); rim=np.clip((34-sdf)/3,0,1)
    gd=gold(G,pal,F,rim); g=np.clip(G*1.15,0,1); rgb=rgb*(1-g[...,None])+gd*g[...,None]; a=np.maximum(a,g)
    save(rgb,a*Ca,out)
GEM={'good':'#c0562a','rare':'#2f8fe8','epic':'#9a4fe0','legend':'#f0a020'}
def rank(name):
    # only the corners: laid over any frame. Legend also repaints every gold line in paler gold
    G,Ca,F=[L('rank-'+name,k) for k in ('gold','card','facet')]; sh=G.shape
    a=1-(1-np.clip(blur(G,3.6)*1.7,0,1)*.80)*(1-np.clip(blur(shift(G,7,10),4.5)*1.3,0,1)*.80); rgb=np.zeros(sh+(3,),f32)
    def over(col,m): # normal 'over' of a colour with coverage m
        nonlocal rgb,a
        o=m+a*(1-m); rgb=(col*m[...,None]+rgb*(a*(1-m))[...,None])/np.maximum(o,1e-3)[...,None]; a=o
    wl=wall(G,5); over(ramp(np.clip(wl*.25-.01,0,1),GOLD),np.clip(wl*2.4,0,1))
    if name=='legend':
        G,F=L('all','gold'),L('all','facet'); h,w=sh; y,x=np.mgrid[0:h,0:w].astype(f32); r=70; dx=np.abs(x-w/2)-(w/2-r); dy=np.abs(y-h/2)-(h/2-r); sdf=r-np.hypot(np.maximum(dx,0),np.maximum(dy,0))-np.minimum(np.maximum(dx,dy),0)
        over(gold(G,PALE,F,np.clip((34-sdf)/3,0,1)),np.clip(G*1.15,0,1))
    else: over(gold(G,GOLD,F),np.clip(G*1.15,0,1))
    if name in GEM:
        for x,y in ((40,40),(710,40),(40,1061),(710,1061))+(((22,392),(728,392)) if name=='legend' else ()): rgb,a=gem(rgb,a,x*2,y*2,(14.5 if y!=392 else 9.5)*2,GEM[name])
    save(rgb,a*Ca,'rank-'+name)
def save(rgb,a,out):
    im=Image.fromarray((np.dstack([np.clip(rgb,0,1),np.clip(a,0,1)])*255+.5).astype(np.uint8),'RGBA')
    im.resize((im.width//2,im.height//2),Image.LANCZOS).save(f'{sys.argv[2]}/{out}.webp',quality=88,method=6)
def badge(n,el,out):
    G,Ca=L(n,'gold'),L(n,'card'); h,w=G.shape; yy,xx=np.mgrid[0:h,0:w].astype(f32); dx,dy=(xx-w/2)/(w/2),(yy-h/2)/(h/2); r=np.hypot(dx,dy)
    if n=='coin': rgb=hexc('#fbeecb')*(1.02-.22*np.clip(dy+.4,0,1))[...,None]
    else:
        d,m,gl=map(hexc,PAL[el]); rgb=d*.9+(gl*1.15-d*.9)*np.clip(.55-dy*.75+.25*np.clip(dy-.3,0,1)*3,0,1)[...,None]; rgb=rgb*np.clip(1.15-.55*r**5,0,1)[...,None]
        rgb+= (np.clip(1-np.hypot(dx/.52,(dy+.42)/.22),0,1)**.8*.42)[...,None]
        ring=np.clip((r-.72)*60,0,1)[...,None]; rgb=rgb*(1-ring)+d*.8*ring
    sd=np.clip(blur(shift(G,2,5),4)*1.2,0,1)*(.45 if n=='coin' else .75); rgb=rgb*(1-sd[...,None]); g=np.clip(G*1.15,0,1)[...,None]; rgb=rgb*(1-g)*1+gold(G,GOLD)*g
    save(rgb,Ca,out) if n=='cost' else Image.fromarray((np.dstack([np.clip(rgb,0,1),Ca])*255+.5).astype(np.uint8),'RGBA').resize((96,96),Image.LANCZOS).save(f'{sys.argv[2]}/{out}.webp',quality=90)
def job(j):
    k,e=j
    if k=='big': make('plain' if e=='plain' else 'base',e,out=e)
    elif k=='mini': make('mini-plain' if e=='plain' else 'mini',e,out='mini-'+e,mini=True); badge('cost',e,'cost-'+e)
    elif k=='rank': rank(e)
    else: badge('coin','fire','coin')
if __name__=='__main__':
    from multiprocessing import Pool
    with Pool(3) as p: p.map(job,[('big',e) for e in PAL]+[('mini',e) for e in PAL]+[('rank',e) for e in ('common','good','rare','epic','legend')]+[('coin','')],chunksize=1)
