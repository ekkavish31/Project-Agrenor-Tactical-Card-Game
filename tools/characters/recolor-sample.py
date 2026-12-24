"""SAMPLE ONLY: recolours hair and skin of NPCs that share a face, on the standing front picture (docs/HANDOFF-CHARACTER-ART-TH.md).

  python3 tools/characters/recolor-sample.py OUT.jpg      writes a before/after sheet, changes no game picture

D  = hair outlines drawn by hand on sw-stand: canvas origin (384 px picture) + polygons in 1/4 canvas px. Other poses and
     the portraits need outlines of their own.
R  = the look per person. hair (gain, lift, a, b) and skin (gain, lift, a gain, b gain) work in Lab; hi = lightness where
     hair ends and skin begins. The portrait of vera already has ginger hair, so her black here must change.
"""
import os, sys
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont

A = os.path.join(os.environ.get('ASSETS', os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets')), 'village-town/')
def picture(k): return A + (f'vendors/{k}-sw.webp' if k in ('f1', 'f2', 'f3', 'g1', 'g4') else f'npc/{k}/sw-stand.webp')
ss=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# cell px of hg.png: origin per picture, 4 px = 1 canvas px. hair = polygons; skip = polygons kept (eyes, mouth); hi = L where skin begins
D={
'marta':(138,66,[[(60,95),(130,55),(195,62),(262,95),(300,150),(306,178),(284,172),(262,140),(228,118),(195,110),(165,130),(140,150),(134,190),(122,268),(98,225),(62,170)],[(282,250),(318,262),(345,240),(385,215),(436,225),(436,300),(400,325),(345,285)]],[]),
'vera':(133,78,[[(50,140),(80,75),(150,52),(215,75),(285,120),(312,170),(308,200),(290,190),(262,240),(215,205),(238,175),(205,150),(170,135),(140,175),(125,210),(110,250),(60,205)],[(270,195),(300,185),(320,235),(370,265),(405,215),(412,290),(390,322),(330,300),(285,260)]],[]),
'mira':(138,53,[[(50,150),(80,85),(140,70),(215,85),(290,150),(306,205),(284,200),(268,180),(225,165),(190,135),(150,150),(118,190),(108,235),(130,300),(104,318),(75,270),(48,215)],[(262,235),(290,180),(330,185),(400,215),(406,285),(370,322),(300,322),(262,285)]],[]),
'ella':(133,59,[[(36,180),(60,100),(130,68),(200,85),(270,140),(312,200),(300,250),(270,245),(255,205),(228,165),(180,145),(130,150),(100,195),(92,240),(120,340),(85,330),(50,235)],[(262,240),(312,205),(345,280),(405,290),(445,400),(440,475),(400,440),(352,372),(300,345),(268,300)]],[]),
'joe':(133,68,[[(98,115),(130,100),(290,140),(330,165),(350,210),(300,250),(285,215),(300,180),(268,160),(262,215),(250,262),(190,268),(140,255),(140,205),(165,205),(225,195),(240,165),(225,140),(140,135),(120,170),(98,140)]],[]),
'bryn':(130,58,[[(88,115),(130,95),(285,140),(345,165),(355,215),(300,240),(285,215),(300,180),(268,160),(262,225),(240,280),(160,284),(140,240),(145,215),(165,205),(225,195),(240,165),(225,140),(140,135),(120,170),(88,160)]],[]),
'saf':(129,57,[[(70,130),(95,55),(150,50),(235,95),(262,130),(275,190),(255,240),(228,262),(170,272),(128,225),(150,200),(215,195),(235,165),(205,110),(140,110),(125,150),(105,190),(72,165)]],[]),
'pim':(131,151,[[(105,130),(120,50),(200,20),(300,30),(365,130),(345,190),(300,220),(285,200),(300,160),(270,150),(262,170),(235,125),(160,125),(150,185),(105,170)]],[]),
'f1':(137,75,[[(40,180),(90,105),(160,75),(230,100),(300,150),(312,190),(268,200),(250,240),(285,400),(245,410),(215,310),(240,250),(232,180),(190,120),(135,130),(110,210),(120,280),(135,310),(80,260)],[(290,245),(330,225),(480,300),(480,480),(395,480),(345,330),(300,290)]],[]),
'f2':(138,75,[[(80,190),(110,110),(170,80),(250,110),(300,160),(320,205),(285,215),(255,200),(240,240),(262,300),(240,295),(215,225),(228,170),(190,125),(145,130),(120,215),(125,280),(100,295),(82,240)],[(262,220),(320,215),(420,270),(475,370),(440,420),(385,370),(330,300),(262,262)]],[])}
def lab(rgb):return cv2.cvtColor((rgb/255).astype(np.float32),cv2.COLOR_RGB2LAB)
def unlab(l):return np.clip(cv2.cvtColor(l.astype(np.float32),cv2.COLOR_LAB2RGB)*255,0,255)
def hairmask(k,l,S=4):
    ox,oy,pol,_=D[k];M=Image.new('L',(384*S,384*S),0);d=ImageDraw.Draw(M)
    for p in pol:d.polygon([(x+ox*S,y+oy*S) for x,y in p],fill=255)
    m=np.array(M.resize((384,384),Image.LANCZOS)).astype(np.float32)/255
    return cv2.GaussianBlur(m,(0,0),1.0)*np.clip(m*4,0,1)
def draw(k, hair=None,skin=None,hi=(52,66),grey=False):
    im=Image.open(picture(k)).convert('RGBA');a=np.array(im);l=lab(a[...,:3].astype(np.float32));o=l.copy()
    m=hairmask(k,l) if k in D else np.zeros((384,384));L_,A_,B_=l[...,0],l[...,1],l[...,2];C=np.hypot(A_,B_)
    w=m*(1-ss(L_,*hi)) if not grey else m*(1-ss(C,18,30))
    if hair:
        g,off,ta,tb=hair;n=l.copy();n[...,0]=np.clip(L_*g+off,0,97);f=np.clip(n[...,0]/45,.25,1.25);n[...,1]=ta*f;n[...,2]=tb*f;o=o*(1-w[...,None])+n*w[...,None]
    if skin:
        g,off,ca,cb=skin;h=np.degrees(np.arctan2(B_,A_));s=ss(L_,34,46)*(ss(C,17,23))*(ss(h,28,36))*(1-ss(h,68,74))*(1-w)
        s=cv2.GaussianBlur(cv2.morphologyEx(s.astype(np.float32),cv2.MORPH_CLOSE,np.ones((5,5))),(0,0),.8)*(1-w);n=o.copy();n[...,0]=o[...,0]*g+off;n[...,1]=o[...,1]*ca;n[...,2]=o[...,2]*cb;o=o*(1-s[...,None])+n*s[...,None]
    r=a.copy();r[...,:3]=unlab(o).round();return im,Image.fromarray(r),w
R=dict(marta=dict(hair=(.8,34,1,5),hi=(56,70)),vera=dict(hair=(.55,2,4,-7)),mira=dict(hair=(.5,2,4,2),skin=(.84,0,1.12,1.08)),ella=dict(hair=(1.05,8,29,36)),
 joe=dict(hair=(.5,2,4,2),skin=(.88,0,1.08,1.05),hi=(44,56)),bryn=dict(hair=(1.05,10,26,38),hi=(48,60)),saf=dict(skin=(.72,0,1.12,1.02)),pim=dict(hair=(.5,2,3,-2)),
 f1=dict(hair=(.55,2,5,2)),f2=dict(hair=(1.05,8,29,36)))
N=dict(may='ป้าเมย์',mother='แม่',marta='มาร์ธา',vera='เวร่า',mira='ครูมิรา',ella='เอลลา',f1='แม่ค้า ก',f2='แม่ค้า ข',f3='แม่ค้า ค',g1='ฟรีดา',g4='ไนลา',joe='โจ',bryn='บริน',gus='กัส',oren='โอเรน',saf='ซาฟ',hugo='ฮิวโก',tom='ลุงทอม',pim='พิม',pip='ปิ๊บ')
G=['may mother marta vera mira ella','f1 f2 f3 g1 g4','joe bryn gus | pim pip','oren saf hugo tom']

def font(s):
    p = '/usr/share/fonts/opentype/tlwg/Loma.otf'
    return ImageFont.truetype(p, s) if os.path.exists(p) else ImageFont.load_default(s)
f = font
if __name__ == '__main__':
    c=250;rh=2*c+50;W=Image.new('RGB',(70+6*c,4*rh),'#d9d8d2');g=ImageDraw.Draw(W)
    for r,ks in enumerate(G):
        Y=r*rh;g.text((6,Y+110),'ก่อน',font=f(24),fill='#b3261e');g.text((6,Y+c+110),'หลัง',font=f(24),fill='#1f7a4d')
        for i,k in enumerate(ks.split()):
            if k=='|':continue
            im=Image.open(picture(k)).convert('RGBA');z=im.width/384;a=np.array(im)[...,3]>128;y=np.where(a.any(1))[0][0];x=int(np.median(np.where(a[y:y+int(90*z)])[1]));o=draw(k,**R[k])[1] if k in R else im
            X=70+i*c
            for j,q in enumerate((im,o)):
                if j and k in R:W.paste('#c6d9c6',(X+2,Y+c,X+c-2,Y+2*c))
                s=62*z;q=q.crop((int(x-s),int(y-6*z),int(x+s),int(y-6*z+2*s))).resize((c,c),Image.LANCZOS);W.paste(q,(X,Y+j*c),q)
            g.text((X+c/2-g.textlength(N[k],font=f(26))/2,Y+2*c+6),N[k],font=f(26),fill='#1f7a4d' if k in R else '#555')
    W.save(sys.argv[1], quality=92)
