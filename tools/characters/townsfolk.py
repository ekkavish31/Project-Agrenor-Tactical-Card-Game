"""Unnamed townspeople tf01 .. tf10 (js/town-folk.js), approved by Arze 24 Dec 2026.

Heads: the shop and guild staff (village-town/vendors, front only), hair / skin / hat recoloured, hair cut shorter.
Bodies and rear heads: the walking pictures of the first townspeople set, recoloured to light faded cloth.
Size: docs/ART-MASTER-TH.md. Head = the leads' eyes-chin triangle (HS), height in metres and body width per person (PP). 330 px = 1.70 m, feet at y=360.

  git -C ../agrenor-assets archive 1379a53b village-town/npc | tar x -C OLD
  ASSETS=../agrenor-assets OLD=OLD python3 tools/characters/townsfolk.py OUTDIR [number ...]

H = head outlines on the seller pictures (px of a 4x crop from 125,75) · E, SWW = outline of the old head to take away: standing, walking · NES, NEW = the same for the rear.
PP = body, head, cloth, hair, skin, hat, metres, body width. Cloth / hair = Lab (gain, lift, a, b), skin = (gain, a gain, b gain).
"""
import multiprocessing as mp, os, sys
import cv2, numpy as np
from PIL import Image, ImageDraw

V=os.environ['ASSETS']+'/village-town/vendors/';F=os.environ['OLD']+'/village-town/npc/';OUT=sys.argv[1]+'/'
ss=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
lab=lambda r:cv2.cvtColor((r/255).astype(np.float32),cv2.COLOR_RGB2LAB)
unlab=lambda l:np.clip(cv2.cvtColor(l.astype(np.float32),cv2.COLOR_LAB2RGB)*255,0,255)
def pmask(pts,n=384,S=4):
    M=Image.new('L',(n*S,n*S));ImageDraw.Draw(M).polygon([(x*S,y*S) for x,y in pts],fill=255)
    return np.array(M.resize((n,n),Image.LANCZOS)).astype(np.float32)/255
H={
'f1':dict(p=[(0,0),(0,240),(135,238),(160,262),(172,275),(195,292),(220,299),(245,290),(268,268),(285,300),(325,312),(350,262),(400,298),(497,332),(580,330),(580,0)],chin=(220,297),gap=65,hat=[(130,105),(200,72),(270,85),(320,120),(350,180),(358,265),(400,298),(500,335),(580,0),(100,0)],face=(218,200,62,98)),
'f2':dict(p=[(0,0),(0,305),(165,305),(175,268),(200,282),(225,288),(250,278),(268,265),(285,305),(315,300),(345,250),(365,255),(385,300),(420,315),(470,265),(580,0)],chin=(225,285),gap=60,hat=[(150,95),(210,68),(270,80),(330,120),(365,200),(358,250),(400,320),(480,270),(580,0),(100,0)],face=(225,200,60,88)),
'g1':dict(p=[(0,0),(0,255),(150,262),(170,262),(195,288),(225,299),(252,288),(275,262),(300,255),(330,262),(365,252),(385,225),(400,240),(430,250),(450,235),(580,0)],chin=(225,297),gap=67,hat=[(368,100),(362,140),(375,190),(400,250),(460,250),(460,90)],face=(222,205,62,92)),
'g3':dict(p=[(0,0),(0,280),(155,280),(185,300),(220,312),(255,302),(288,280),(310,262),(330,262),(350,285),(420,250),(580,0)],chin=(220,310),gap=69,hat=None,face=(215,215,66,98)),
'g4':dict(p=[(0,0),(0,290),(140,300),(165,292),(195,318),(225,328),(255,318),(280,298),(300,315),(335,300),(365,262),(400,290),(480,300),(580,280),(580,0)],chin=(225,327),gap=72,hat=[(170,112),(225,120),(290,140),(340,175),(362,215),(365,262),(400,290),(500,310),(580,0),(100,0)],face=(225,240,62,88)),
'm1':dict(p=[(0,0),(0,240),(140,280),(165,300),(195,315),(225,322),(270,312),(310,292),(345,295),(385,295),(420,250),(580,0)],chin=(225,320),gap=70,hat=[(100,185),(150,140),(215,125),(280,140),(340,165),(400,190),(440,150),(440,0),(100,0)],face=(225,225,78,98)),
'm2':dict(p=[(0,0),(0,250),(140,270),(170,300),(200,312),(228,314),(265,302),(300,272),(330,262),(355,262),(400,240),(580,0)],chin=(225,312),gap=73,hat=None,face=(220,205,68,105)),
'm3':dict(p=[(0,0),(0,250),(150,262),(180,290),(205,302),(235,309),(268,300),(300,275),(320,258),(350,262),(420,230),(580,0)],chin=(235,308),gap=67,hat=[(100,150),(150,140),(200,125),(290,140),(340,165),(390,195),(440,190),(440,0),(100,0)],face=(230,215,72,98)),
'g2':dict(p=[(0,0),(0,220),(160,250),(185,272),(210,285),(235,291),(275,282),(315,258),(345,250),(400,240),(420,200),(580,0)],chin=(230,290),gap=73,hat=[(100,160),(150,125),(215,118),(290,140),(345,155),(400,175),(440,170),(440,0),(100,0)],face=(232,200,74,92)),
}
E={
'folk02':dict(p=[(0,0),(0,300),(112,308),(140,295),(165,300),(195,282),(215,275),(222,305),(250,312),(310,308),(500,300),(500,0)],chin=(160,298),k=1.),
'folk06':dict(p=[(0,0),(0,240),(140,240),(172,232),(195,245),(222,230),(245,225),(262,240),(275,243),(290,262),(330,272),(375,267),(500,265),(500,0)],chin=(195,243),k=1.08),
'folk16':dict(p=[(0,0),(0,290),(150,290),(185,302),(215,288),(240,282),(255,300),(290,318),(300,332),(360,337),(500,330),(500,0)],chin=(188,298),k=1.),
'folk20':dict(p=[(0,0),(0,290),(140,285),(165,298),(190,298),(222,280),(245,262),(262,258),(290,254),(500,250),(500,0)],chin=(180,293),k=.94),
'folk25':dict(p=[(0,0),(0,295),(140,295),(165,302),(195,300),(235,275),(255,258),(270,265),(300,272),(345,264),(500,250),(500,0)],chin=(185,295),k=.94),
'folk26':dict(p=[(0,0),(0,190),(110,197),(140,219),(170,224),(200,207),(225,190),(245,182),(290,177),(500,170),(500,0)],chin=(160,216),k=1.02),
}
E['folk22']=E['folk20']
def skinmask(l,a):
    L,A,B=l[...,0],l[...,1],l[...,2];C=np.hypot(A,B);h=np.degrees(np.arctan2(B,A))
    return ss(L,48,58)*ss(C,18,24)*ss(h,34,42)*(1-ss(h,68,76))*(1-ss(C,46,54))
def tone(l,m,t):  # t = (gain, lift, a, b)
    n=l.copy();g,off,ta,tb=t;n[...,0]=np.clip(l[...,0]*g+off,0,97);f=np.clip(n[...,0]/45,.25,1.25);n[...,1]=ta*f;n[...,2]=tb*f
    return l*(1-m[...,None])+n*m[...,None]
def skin(l,m,t):
    n=l.copy();n[...,0]=l[...,0]*t[0];n[...,1]=l[...,1]*t[1];n[...,2]=l[...,2]*t[2];return l*(1-m[...,None])+n*m[...,None]
def over(b,t):
    A=t[...,3:]/255;B=b[...,3:]/255;O=A+B*(1-A);c=(t[...,:3]*A+b[...,:3]*B*(1-A))/np.maximum(O,1e-4);return np.dstack([c,O*255])
def warp(r,M,n=384):
    p=np.dstack([r[...,:3]*r[...,3:]/255,r[...,3]]).astype(np.float32);k=4;Mz=np.array(M)*1.;Mz=Mz*k;Mz[:,2]+=(k-1)/2
    o=cv2.resize(cv2.warpAffine(p,Mz.astype(np.float32),(n*k,n*k),flags=cv2.INTER_CUBIC),(n,n),interpolation=cv2.INTER_AREA);A=np.clip(o[...,3:],0,255);return np.dstack([np.clip(o[...,:3]*255/np.maximum(A,1e-3),0,255),A])
BROW={'m2':(100,150,300,204),'g2':(100,130,330,172),'m1':(100,160,300,192),'g3':None,'m3':(100,180,300,190)}
MOU={'m2':(150,232,262,284),'g2':(160,212,290,266)}
HAND={'folk25':[(192,220,219,249),(110,230,130,258)],'folk26':[(112,215,135,245),(212,220,242,250)],'folk20':[(112,215,136,246)],'folk22':[(112,215,136,246)]}
box=lambda b,o=(0,0):np.pad(np.zeros((1,1)),0) if b is None else (lambda yy,xx:((xx>=b[0]+o[0])&(xx<b[2]+o[0])&(yy>=b[1]+o[1])&(yy<b[3]+o[1])).astype(np.float32))(*np.mgrid[:384,:384])
def head(k,hair=None,sk=None,hat=None):
    d=H[k];q=lambda pts:[(125+x/4,75+y/4) for x,y in pts];g=lambda b:box([125+b[0]/4,75+b[1]/4,125+b[2]/4,75+b[3]/4])
    a=np.array(Image.open(V+k+'-sw.webp').convert('RGBA')).astype(np.float32);l=lab(a[...,:3]);L=l[...,0];C=np.hypot(l[...,1],l[...,2]);m=pmask(q(d['p']));hm=pmask(q(d['hat'])) if d['hat'] else np.zeros((384,384),np.float32)
    fx,fy,rx,ry=d['face'];yy,xx=np.mgrid[:384,:384];e=np.hypot((xx-125-fx/4)/(rx/4),(yy-75-fy/4)/(ry/4))
    ec=[125+fx/4,75+fy/4]
    s=skinmask(l,a)*(1-hm)
    if k in('f2','m3','m1'):s=s*(1-ss(C,37,43))*ss(L,60,68)
    if k=='g3':s=np.maximum(s,(1-ss(e,.95,1.05)))*(e<1.7)
    prot=(1-ss(e,.86,1.))*(yy>75+(d['chin'][1]-(128 if k[0]=='f' or k in('g1','g4') else 150))/4)   # eyes, nose, mouth stay
    if k=='g3':prot=(1-ss(e,.95,1.05))
    hr=(1-hm)*(1-s)*(1-prot)
    for b in (BROW.get(k),MOU.get(k)):
        if b:hr=np.maximum(hr,g(b)*(1-ss(L,42,56))*(1-hm)*(e<1.02))
    if k=='f2':hr=np.maximum(hr,(C>37)*(np.degrees(np.arctan2(l[...,2],l[...,1]))<56)*(1-hm)*(yy<75+215/4))
    hr=cv2.GaussianBlur(hr.astype(np.float32),(0,0),.6);o=l
    if sk:
        fs=np.clip(np.maximum(s,prot*ss(L,45,58)*ss(C,12,18)),0,1)*(1-hm)*(1-hr);o=skin(o,fs,sk)
    if hair:o=tone(o,hr,hair)
    if hat:o=tone(o,hm,hat)
    cut=cv2.GaussianBlur(((a[...,3]>128)&(m<.5)).astype(np.float32),(0,0),1.1)*(m>.3);o[...,0]*=1-np.clip(cut*1.5,0,.7)
    r=a.copy();r[...,:3]=unlab(o);r[...,3]*=m;return r
def smooth(r):   # the walking pictures were enlarged: round off their stair-stepped outline, take the edge colour from inside
    A=r[...,3]/255;w=(A>.9).astype(np.float32);w=cv2.erode(w,np.ones((3,3)));b=cv2.GaussianBlur(r[...,:3]*w[...,None],(0,0),1.6)/np.maximum(cv2.GaussianBlur(w,(0,0),1.6),1e-3)[...,None]
    k=(w<.5)&(cv2.GaussianBlur(w,(0,0),1.6)>.01);o=r.copy();o[...,:3]=np.where(k[...,None],b*.72,r[...,:3]);o[...,3]=ss(cv2.GaussianBlur(A,(0,0),1.5),.3,.7)*255;return o
def body(b,pic,cl,sk,off=(0,0)):
    a=np.array(Image.open(F+f'{b}/{pic}.webp').convert('RGBA')).astype(np.float32);l=lab(a[...,:3]);L,A,B=l[...,0],l[...,1],l[...,2];C=np.hypot(A,B);h=np.degrees(np.arctan2(B,A))%360
    s=skinmask(l,a);yy,xx=np.mgrid[:384,:384]
    if b=='folk16':s=s*~((xx<172)&(yy>165)&(yy<235)&(pic=='sw-stand'))*~((xx-off[0]<164)&(yy>150)&(yy<218)&('sw-walk' in pic));s=s*((yy<255)|('walk' in pic)&(yy>302))
    if b in('folk20','folk22'):s=s*~((xx>146)&(xx<172)&(yy>150))
    if b in HAND and 'sw' in pic:
        hb=sum(box(x,off) for x in HAND[b]);s=(s*(yy<150) if b in('folk25','folk26') else s);wk='walk' in pic and b in('folk25','folk26');s=np.maximum(s,np.minimum(hb,1)*ss(L,*((58,66) if wk else (42,54)))*ss(C,8,13)*(h>20)*(h<(76 if wk else 85))*(1 if not wk else 0))
    if b in('folk25','folk26') and pic!='sw-stand':
        X,Y=xx-off[0],yy-off[1];c=((L>(52 if b=='folk25' else 62))&(C>(11 if b=='folk25' else 9))&(C<38)&(h>28)&(h<82)&(Y>(np.where(X>180,226,208) if b=='folk25' else 218))&(Y<268)&((X<133)|(X>200)|(b=='folk26')&(X>178)&(X<212))).astype(np.uint8)
        if b=='folk26' and 'ne' in pic:c=((L>58)&(C<30)&(h>20)&(h<85)&(Y>222)&(Y<272)&((X<168)|(X>205))).astype(np.uint8)
        c=cv2.morphologyEx(c,cv2.MORPH_OPEN,np.ones((3,3)));n,lb,st,_=cv2.connectedComponentsWithStats(c);m=np.isin(lb,[q for q in range(1,n) if 45<st[q][4]<520 and st[q][2]<34 and st[q][3]<40]);s=np.maximum(s*(yy<150),cv2.morphologyEx(cv2.dilate(m.astype(np.uint8),np.ones((3,3))),cv2.MORPH_CLOSE,np.ones((5,5)))*(L>42))
        if b=='folk25' and 'sw' in pic:   # the near hand, also where it touches the purse or the cuff
            c=((L>56)&(C<32)&(h>18)&(h<74)&(X>184)&(X<226)&(Y>224)&(Y<264)).astype(np.uint8);c=cv2.morphologyEx(c,cv2.MORPH_OPEN,np.ones((3,3)));n,lb,st,_=cv2.connectedComponentsWithStats(c)
            if n>1:q=1+int(np.argmax(st[1:,4]));s=np.maximum(s,cv2.morphologyEx((lb==q).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5))).astype(np.float32)) if st[q][4]>60 else s
    s=cv2.GaussianBlur(s.astype(np.float32),(0,0),.6)
    lea=((h>25)&(h<85)&(C>10)&(L<48)).astype(np.float32);cr=cv2.GaussianBlur(((L>62)&(C<26)&((C<7)|(h>25)&(h<100))).astype(np.float32),(0,0),.8)
    if b=='folk16':lea=lea*((yy<240)&(xx<172)|(yy>318)|('walk' in pic)&(xx>222)&(yy>302-(xx-222)*.6))
    if b in('folk20','folk22'):tu=((h>48)&(h<105)&(L>38)&(C>7)).astype(np.float32);tu=cv2.medianBlur(tu.astype(np.uint8),5).astype(np.float32) if 'walk' in pic else tu;lea=lea*(1-tu);cr=np.maximum(cr,cv2.GaussianBlur(tu,(0,0),.8))
    if 'walk' in pic and b!='folk16':lea=np.maximum(lea,ss(yy,*((322,328) if b in('folk20','folk22') else (341,346)))*(L<60))
    lea=cv2.GaussianBlur(lea.astype(np.float32),(0,0),.7);main=(1-s)*(1-cr)*(1-lea)
    o=tone(l,main*.93,cl);n=o.copy();n[...,0]=np.where(l[...,0]>62,l[...,0]*1.0,l[...,0]*1.12+3);n[...,1:]=l[...,1:]*.85;w=(1-s)*np.maximum(cr,lea)*(1-main);o=o*(1-w[...,None])+n*w[...,None]
    if b=='folk16':
        X,Y=xx-off[0],yy-off[1];bk=((X<168)&(Y>165)&(Y<235)) if pic=='sw-stand' else ((X<164)&(Y>150)&(Y<218)) if 'sw' in pic else ((X>222)&(Y>150)&(Y<205))
        bk=bk&(L>50)|(('sw-walk' in pic)&(X>=164)&(X<184)&(Y>150)&(Y<212)&(C>20)&(L>40)&((h<90)|(h>150)))
        bk=cv2.GaussianBlur((bk).astype(np.float32),(0,0),.7);o=tone(o,bk*(1-s),(.95,4,7,19))
        if 'walk' in pic:
            fo=cv2.GaussianBlur(((yy>302)&((s>.3)|(h>130)&(h<280)&((yy>316)|(xx>222)&(yy>302-(xx-222)*.6)))).astype(np.float32),(0,0),.8);o=tone(o,fo,(.62,-6,10,15));s=s*(yy<=302)
    if b in('folk25','folk26'):
        w=(s*(yy>150))[...,None];t=o.copy();t[...,1]=np.maximum(o[...,1],13);t[...,2]=np.maximum(o[...,2],22);t[...,0]=o[...,0]*.95;o=o*(1-w)+t*w
    if sk:o=skin(o,s,sk)
    r=a.copy();r[...,:3]=unlab(o);return smooth(r) if 'walk' in pic else r
N02=[(100,0),(100,156),(150,158),(168,157),(182,150),(192,146),(200,150),(206,152),(212,158),(240,158),(260,0)]
N20=[(100,0),(100,138),(165,139),(176,139),(200,139),(208,140),(216,143),(260,143),(260,0)]
C20=[(160,60),(160,121),(185,123),(200,117),(212,110),(222,113),(240,112),(240,60)]
HS=dict(f1=1.13,f2=1.20,g1=1.18,g4=1.13,m1=1.07,m2=1.08,m3=1.17,g2=1.07,g3=1.17)
BD=dict(folk02=(364,178),folk06=(356,192),folk16=(364,185),folk20=(362,183),folk22=(362,183),folk25=(364,187),folk26=(356,185))
OLIVE,GREY,MUD,SLATE,SAND,PLUM,MOSS,RUST=(.9,2,-2,9),(.85,4,0,2),(.85,2,4,10),(.85,2,-1,-5),(1.05,6,2,12),(.85,2,5,1),(.85,2,-3,6),(.85,2,9,10)
BR,DK,GI,BL,GR,AS=(.9,6,9,16),(.5,2,3,2),(1.05,6,26,34),(1.25,14,8,30),(.9,30,0,3),(.9,14,4,9)
TAN,DARK,PALE=(.88,1.08,1.06),(.72,1.12,1.02),(1.03,.92,.85)
BLUE,SAGE,ROSE,STRAW,LAV=(1.2,10,-3,-7),(1.15,9,-5,9),(1.2,9,9,8),(1.25,11,2,16),(1.2,11,4,-5)
CLAY,TEAL,TANC,CREAM,BARK=(1.3,8,9,14),(1.2,10,-6,-2),(1.35,11,3,13),(1.0,2,1,9),(1.05,6,8,16)
GREYH=(.95,24,1,5)
PP=[('folk02','g1',BLUE,BL,PALE,ROSE,1.64,1),('folk06','f1',SAGE,BR,TAN,CREAM,1.66,1),('folk16','f2',ROSE,DK,DARK,(.95,0,2,13),1.62,1),('folk02','g4',STRAW,GI,None,(1.2,8,-5,8),1.67,1),('folk16','f1',LAV,GREYH,PALE,(.97,0,3,6),1.58,1),
 ('folk20','m1',(1.3,11,-3,11),DK,TAN,STRAW,1.70,.92),('folk25','m3',TANC,BL,None,SAGE,1.66,.86),('folk22','m2',(1.3,11,-3,-6),GI,PALE,None,1.74,.92),('folk26','g2',CLAY,GREYH,TAN,(1.2,8,-2,-6),1.76,.92),('folk25','g3',(1.35,11,8,13),(.5,0,3,5),DARK,None,1.64,.86)]
nat=lambda e:[(110+x/2.778 if 0<x<500 else x*2-20,40+y/2.778 if y else -5) for x,y in e['p']]
SWW={'folk02':([(100,0),(100,155),(172,156),(175,150),(186,149),(194,143),(197,150),(201,158),(206,157),(208,150),(215,154),(225,154),(250,148),(260,0)],(179,148)),
'folk06':([(100,0),(100,122),(142,121),(150,119),(160,124),(168,123),(178,117),(186,113),(190,118),(196,123),(204,130),(214,134),(236,132),(250,120),(250,0)],(163,123)),
'folk16':([(100,0),(100,137),(158,137),(168,135),(178,140.5),(186,139.5),(196,131),(201,130),(207,137),(215,145),(230,151),(246,147),(255,120),(255,0)],(180,139.5)),
'folk20':([(100,0),(100,146),(158,143),(166,146),(175,147.5),(183,144),(190,139),(200,133),(210,131),(225,131),(250,125),(250,0)],(172,146.5)),
'folk25':([(100,0),(100,148),(160,148),(168,149),(178,152),(187,149),(194,143),(201,137),(210,134),(219,135),(235,128),(250,120),(250,0)],(178,148.5)),
'folk26':([(100,0),(100,125),(138,123),(148,131),(154,136),(163,141),(172,137),(182,128),(188,120),(195,119),(210,116),(230,110),(230,0)],(163,138.5))}
NES={'folk02':(N02,(190,158)),'folk06':([(100,0),(100,146),(150,149),(165,149),(178,144),(186,138),(192,131),(203,128),(215,128),(235,120),(240,0)],(197,130)),
'folk16':([(100,0),(100,166),(145,168),(160,170),(170,166),(179,162),(184,158),(190,162),(196,158),(201,152),(205,149),(212,151),(225,145),(240,0)],(201,153)),
'folk20':(N20,(195,140)),'folk25':([(100,0),(100,138),(160,141),(170,144),(185,143),(200,144),(209,150),(218,154),(228,151),(245,130),(245,0)],(193,143)),
'folk26':([(100,0),(100,104),(165,106),(180,108),(205,107),(212,111),(221,114),(226,100),(245,95),(245,0)],(197,107))}
NEW={'folk02':([(100,0),(100,152),(150,154),(170,155),(185,153),(192,148),(200,149),(206,150),(212,150),(217,157),(225,157),(245,150),(245,0)],(195,156)),
'folk06':([(100,0),(100,152),(150,152),(160,155),(168,157),(180,153),(192,146),(202,138),(208,131),(215,129),(222,131),(232,125),(245,118),(250,0)],(213,132)),
'folk16':([(100,0),(100,163),(148,163),(155,168),(168,170),(182,168),(192,160),(200,152),(208,147),(216,145),(224,143),(235,130),(245,0)],(209,150)),
'folk20':([(100,0),(100,137),(162,137),(172,138),(185,141),(205,141),(216,141),(222,139),(245,135),(245,0)],(192,140)),
'folk25':([(100,0),(100,137),(160,140),(170,143),(185,142),(200,143),(210,146),(218,152),(228,152),(240,140),(245,0)],(185,141.5)),
'folk26':([(100,0),(100,119),(170,121),(185,123),(205,123),(215,123),(222,126),(230,129),(238,120),(250,110),(250,0)],(198,121.5))}
for D in(SWW,NES,NEW):D['folk22']=D['folk20']
K06=[(140,50),(140,106),(148,110),(145,122),(155,124),(160,141),(168,140),(172,128),(182,132),(186,118),(196,108),(206,92),(217,70),(220,60),(215,50)]
RH={'02':('folk02',None),'06':('folk06',K06),'20':('folk20',C20),'22':('folk22',None)}   # rear heads
RHAT={3:(.6,3,-5,8),5:(.8,-3,2,13),6:(.74,0,-5,9),8:(.52,2,-2,-6)}
REAR=['02','06','06','06','06','20','20','22','20','22']
load=lambda b,p:np.array(Image.open(F+f'{b}/{p}.webp').convert('RGBA')).astype(np.float32)
flat=lambda x:(x[...,:3]*x[...,3:]/255).astype(np.uint8)
low=lambda a:np.where((a[...,3]>128).any(1))[0][-1]+1
nw=lambda b:len([f for f in os.listdir(F+b) if f.startswith('ne-walk')])
def chinE(b):e=E[b];return (110+e['chin'][0]/2.778,40+e['chin'][1]/2.778)
def track(b,d,n):
    P,(cx,cy)=(SWW if d=='sw' else NEW)[b];r0=load(b,f'{d}-walk1');x0,y0,x1,y1=(int(cx)-22,int(cy)-46,int(cx)+26,int(cy)-1) if d=='sw' else (int(cx)-26,int(cy)-52,int(cx)+20,int(cy)-6)
    T=cv2.resize(flat(r0)[y0:y1,x0:x1],None,fx=3,fy=3,interpolation=cv2.INTER_CUBIC);o=[]
    for i in range(1,n+1):
        I=flat(load(b,f'{d}-walk{i}'))[max(0,y0-24):y1+24,x0-34:x1+34];r=cv2.matchTemplate(cv2.resize(I,None,fx=3,fy=3,interpolation=cv2.INTER_CUBIC),T,cv2.TM_CCOEFF_NORMED);_,v,_,p=cv2.minMaxLoc(r);o.append((p[0]/3-34,p[1]/3-min(24,y0),v))
    return o
def rear(i,hair,sk,hat):
    if i==9:hair=(.8,16,2,5)
    b,hp=RH[REAR[i]];a=load(b,'ne-stand');P,an=NES[b];l=lab(a[...,:3]);m=pmask(P);hm=pmask(hp) if hp else np.zeros((384,384),np.float32);s=skinmask(l,a)*(l[...,0]>58)*(1-hm);yy,xx=np.mgrid[:384,:384]
    q=tone(l,cv2.GaussianBlur(((1-s)*(1-hm)).astype(np.float32),(0,0),.5),hair)
    if REAR[i]=='20':be=cv2.GaussianBlur(((xx>207)&(yy>121)&(l[...,0]<56)).astype(np.float32),(0,0),.6);q=tone(q,be,(.55,36,12,18));s=np.maximum(s,be)
    if sk:q=skin(q,s.astype(np.float32),sk)
    if hat and hp:q=tone(q,hm,RHAT.get(i,hat))
    a[...,:3]=unlab(q);a[...,3]*=m;return a,an
def make(i):
    cv2.setNumThreads(1);b,k,cl,hair,sk,hat,hm,bw=PP[i];wom=k[0]=='f' or k in('g1','g4');chinpx=(250/1.64 if wom else 259/1.70)*hm;d0=f'{OUT}tf{i+1:02d}/';os.makedirs(d0,exist_ok=True);log=[]
    hd=head(k,hair,sk,hat);hx,hy=125+H[k]['chin'][0]/4,75+H[k]['chin'][1]/4;yy4,xx4=np.mgrid[:384,:384];fm=np.hypot((xx4-125-H[k]['face'][0]/4)/8,(yy4-75-H[k]['face'][1]/4-6)/8)<1;nc=np.median(hd[fm][:,:3],0)*np.array([.72,.62,.58])
    rh,ra=rear(i,hair,sk,hat);sbs=chinpx/(BD[b][0]-chinE(b)[1]);rb=RH[REAR[i]][0];rs=(250 if wom else 259)/(BD[rb][0]-chinE(rb)[1])*(1.0)
    ys,xs=np.mgrid[:384,:384]
    for d,pics in (('sw',['stand']+[f'walk{j}' for j in range(1,13)]),('ne',['stand']+[f'walk{j}' for j in range(1,nw(b)+1)])):
        tr=track(b,d,len(pics)-1);wf=float(np.median(sorted(low(load(b,f'{d}-{p}')) for p in pics[1:])[-6:]))-2
        for j,p in enumerate(pics):
            if j==0:
                P,(cx,cy)=(nat(E[b]),chinE(b)) if d=='sw' else NES[b];sx=sy=0;ft=low(load(b,f'{d}-stand'))-2;bs=sbs
            else:
                P,(cx,cy)=(SWW if d=='sw' else NEW)[b];sx,sy,v=tr[j-1];ft=wf
                bs=chinpx/(ft-cy-np.mean([t[1] for t in tr])) if d=='sw' else sbs*(low(load(b,'ne-stand'))-2-NES[b][1][1])/(ft-cy-np.mean([t[1] for t in tr]))
                if v<.8:log.append((d,p,round(v,2)))
            bd=body(b,f'{d}-{p}',cl,sk,(sx,sy));bd[...,3]*=1-pmask([(x+sx,y+sy if y>60 else y) for x,y in P])
            n,lb,st,_=cv2.connectedComponentsWithStats((bd[...,3]>20).astype(np.uint8));keep=np.isin(lb,[q for q in range(1,n) if st[q][4]>150]);bd[...,3]*=cv2.dilate(keep.astype(np.uint8),np.ones((3,3)))
            X=lambda x:192+(x-192)*bs*bw
            W=lambda y:360+(y-ft)*bs
            B=warp(bd,[[bs*bw,0,192-192*bs*bw],[0,bs,360-ft*bs]]);tx,ty=X(cx+sx),W(cy+sy)
            nk=np.zeros((384,384,4),np.float32)
            if d=='sw':
                z=HS[k];ty+=1.5;hh=warp(hd,[[z,0,tx-z*hx],[0,z,ty-z*hy]]);nk[...,:3]=nc;nk[...,3]=cv2.GaussianBlur(((np.abs(xs-tx-8)<13)&(ys>ty-16)&(ys<ty+11)).astype(np.float32),(0,0),.8)*255
            else:
                z=rs;hh=warp(rh,[[z,0,tx-z*ra[0]],[0,z,ty-z*ra[1]]]);nk[...,:3]=nc*(.55 if REAR[i] in('20','22') else 1);nk[...,3]=cv2.GaussianBlur(((np.abs(xs-tx-2)<(17 if REAR[i] in('20','22') else 11))&(ys>ty-14)&(ys<ty+7)).astype(np.float32),(0,0),.8)*255
            sh=cv2.GaussianBlur(np.roll(hh[...,3],(4,1),(0,1)),(0,0),2)/255;B[...,:3]*=(1-.35*sh)[...,None]
            o=over(over(nk,B),hh);im=Image.fromarray(o.round().clip(0,255).astype(np.uint8));im.save(f'{d0}{d}-{p}.webp',quality=90,method=4)
            bb=im.getbbox()
            if bb[0]<2 or bb[1]<2 or bb[2]>382:log.append((d,p,'edge',bb))
    return i+1,log
if __name__ == '__main__':
    with mp.Pool() as po:
        for r in po.imap_unordered(make, [int(x)-1 for x in sys.argv[2:]] or range(10)): print(r, flush=True)
