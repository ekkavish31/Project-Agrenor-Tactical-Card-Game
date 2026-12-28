"""v98.1736 · smooth walks for the twelve monsters of tools/import-monster-walks.py: 4 pictures a step -> 16.
Between every two painted pictures three are painted by GMFSS (optical flow for drawn art). Flow alone loses a paw that travels far, so the limbs are marked by hand (L)
and the flow is bent to them; every bone turns, it does not slide. The rear view of the crab has its claw and lifted leg turned as whole pieces.
All pictures of a sheet then share one size and one pivot. Walks that go 1-2-3-2 store 9 pictures and play them there and back (`indices`).

  python3 tools/import-monster-walks.py <folder>                                  (the 4-picture sheets; this tool needs them, it does not read its own result)
  python3 tools/characters/monster-between.py <folder with vsgmfss_fortuna/> [kind,kind]      (about 8 s a pair of pictures on 4 cores)
  node tools/build-play-manifest.cjs
GMFSS is not part of the repo: pip download vsgmfss_fortuna==1.0.0 --no-deps, unzip; needs torch (CPU is enough)."""
import importlib, json, os, sys, types
import cv2, numpy as np, torch, torch.nn.functional as F
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
wb = importlib.import_module('walk-between')      # load / save of premultiplied pictures
MANIFEST = f'{ROOT}/data/asset-manifest.json'
M = {a['id']: a for a in json.load(open(MANIFEST, encoding='utf-8'))['assets']}
FOUR = {'nulethSoldier', 'blightApe', 'blightWolf'}      # four different pictures; the others go 1-2-3-2
KINDS = ['nulethSoldier', 'blightApe', 'blightWolf', 'charger', 'forestBear', 'iceStag', 'sandCrab', 'sandCentipede', 'swampCroc', 'thornHog', 'leech', 'blightBat']
SC = .75

# limbs: kind-view: (half width px, {limb: [(joint, bend, tip) per picture]}) in the cropped cell; None = hidden there.
# limb name + ':55' own half width · '!' bent right from the joint on · '~' straight instead of an arc
L={
'nulethSoldier-se':(36,{'L':[[(200,345),(145,385),(168,445)],[(175,360),(165,425),(130,470)],[(200,360),(185,430),(205,475)],[(190,345),(125,370),(130,430)]],
 'R':[[(240,340),(265,420),(310,470)],[(290,350),(310,420),(330,475)],[(270,310),(275,360),(285,405)],[(270,330),(325,410),(360,460)]],'skip':{('L',0),('L',1)}}),
'nulethSoldier-ne':(36,{'L':[[(220,350),(185,410),(165,470)],[(165,360),(165,430),(150,475)],[(230,350),(225,430),(235,475)],[(210,350),(150,410),(95,465)]],
 'R':[[(290,350),(310,420),(345,450)],[(310,360),(325,430),(345,475)],[(320,300),(305,350),(315,400)],[(310,340),(355,410),(395,460)]]}),
'blightApe-se':(46,{'LA':[[(100,200),(75,260),(100,320)],[(130,200),(130,290),(185,380)],[(90,200),(75,260),(110,320)],[(140,200),(150,270),(240,360)]],
 'LF!':[[(240,350),(170,380),(170,430)],[(170,350),(155,430),(155,475)],[(200,350),(195,420),(215,475)],[(180,350),(105,385),(85,435)]],
 'RF':[[(260,330),(300,420),(350,470)],[(300,330),(310,410),(370,440)],[(290,280),(310,360),(340,395)],[(310,330),(360,410),(400,470)]],
 'RA':[[(360,190),(420,230),(400,285)],[(390,200),(420,270),(405,340)],[(360,190),(420,230),(405,285)],[(390,200),(425,270),(410,335)]]}),
'blightApe-ne':(46,{'LA':[[(90,200),(60,260),(85,320)],[(90,200),(75,260),(95,320)],[(90,200),(60,260),(85,320)],[(90,200),(60,260),(80,325)]],
 'RA':[[(300,200),(340,260),(405,305)],[(310,200),(340,290),(360,390)],[(290,190),(350,225),(400,195)],[(300,200),(350,260),(410,305)]],
 'L':[[(200,350),(150,380),(125,450)],[(150,350),(105,390),(110,435)],[(190,350),(210,430),(230,475)],[(200,350),(110,400),(90,460)]],
 'R':[[(240,340),(270,400),(330,445)],[(230,350),(260,420),(280,470)],[(290,280),(320,330),(340,365)],[(290,330),(330,400),(385,440)]],'skip':{('L',1),('R',1)}}),
'blightWolf-se':(32,{'FR':[[(370,320),(410,390),(460,450)],[(370,310),(370,350),(345,395)],[(370,320),(410,390),(465,450)],[(370,320),(395,350),(375,390)]],
 'FL':[[(290,330),(290,390),(300,430)],[(290,330),(295,390),(310,455)],[(270,320),(290,350),(285,395)],[(290,330),(300,390),(315,450)]],
 'BL':[[(130,290),(85,350),(55,390)],[(170,270),(140,320),(135,390)],[(130,290),(85,330),(60,385)],[(170,270),(140,300),(150,350)]],
 'BR':[[(215,300),(215,340),(235,380)],[(220,290),(215,330),(220,375)],[(200,290),(215,370),(240,440)],[(220,300),(205,350),(215,410)]]}),
'blightWolf-ne':(32,{'FR':[[(370,250),(410,290),(450,330)],[(370,250),(395,280),(375,315)],[(370,250),(400,290),(445,310)],[(350,250),(370,300),(390,350)]],
 'FL':[[(310,280),(305,320),(320,360)],[(340,270),(345,330),(355,380)],[(310,280),(300,330),(315,370)],[(330,270),(345,295),(325,315)]],
 'BL':[[(170,290),(100,380),(80,430)],[(160,300),(115,360),(115,425)],[(150,300),(80,380),(60,430)],[(170,290),(160,320),(155,360)]],
 'BR':[[(230,300),(230,340),(250,370)],[(240,300),(255,360),(260,395)],[(230,300),(255,370),(290,410)],[(240,300),(240,370),(255,430)]]}),
'charger-se':(36,{'BL':[[(130,250),(80,300),(60,355)],[(140,250),(115,310),(120,380)],[(130,250),(110,310),(95,350)]],'FR':[[(370,290),(420,350),(450,410)],[(370,290),(400,330),(425,380)],[(370,290),(400,315),(360,350)]]}),
'charger-ne':(36,{'BL':[[(150,270),(90,330),(70,385)],[(130,270),(115,310),(120,360)],[(130,260),(130,330),(145,385)]],'FR':[[(350,250),(410,300),(450,345)],[(340,250),(380,300),(395,355)],[(370,240),(380,280),(355,320)]],
 'M':[[(270,300),(285,320),(290,340)],[(250,280),(255,330),(285,390)],[(220,270),(230,320),(225,365)]]}),
'forestBear-se':(38,{'FR':[[(370,240),(420,290),(455,350)],[(390,240),(400,290),(410,345)],[(390,240),(400,270),(375,310)]],'B':[None,[(220,260),(215,310),(225,340)],[(180,250),(190,270),(200,295)]]}),
'forestBear-ne':(38,{'X':[None,[(310,320),(312,350),(320,385)],[(325,310),(320,340),(340,370)]],'BL':[[(150,290),(80,340),(65,405)],[(150,280),(140,340),(145,395)],[(140,290),(145,350),(155,405)]],'M':[[(280,300),(285,330),(300,355)],[(260,280),(255,340),(275,405)],[(240,280),(225,320),(255,355)]],
 'FR':[[(370,240),(430,310),(480,355)],[(370,240),(375,320),(410,395)],[(370,230),(420,260),(415,310)]]}),
'iceStag-se':(28,{'FR':[[(340,340),(395,410),(440,480)],[(340,340),(350,400),(370,465)],[(330,310),(360,345),(325,395)]],'BL':[[(160,320),(95,370),(50,435)],[(160,320),(145,390),(140,460)],[(170,320),(165,380),(185,450)]],
 'BR':[[(210,340),(205,390),(235,445)],[(220,340),(210,390),(230,445)],[(210,340),(220,380),(225,415)]]}),
'iceStag-ne':(28,{'BL':[[(160,330),(90,400),(55,475)],[(170,320),(140,400),(130,465)],[(160,330),(130,410),(130,475)]],'M':[None,[(225,330),(215,400),(245,480)],[(220,330),(210,370),(240,415)]],
 'X':[[(260,350),(260,400),(270,435)],[(270,340),(265,400),(270,445)],[(290,330),(285,400),(295,460)]],'FR':[[(330,330),(390,390),(440,445)],[(330,330),(335,400),(350,460)],[(340,300),(365,330),(335,390)]]}),
'sandCrab-se':(30,{'C:55':[[(390,110),(440,140),(410,200)],[(410,150),(420,200),(350,270)],[(410,160),(420,210),(385,270)]],'R!':[[(430,220),(465,250),(490,290)],[(430,180),(450,230),(450,280)],[(440,180),(460,220),(475,260)]],
 'S:40':[[(190,190),(200,230),(260,280)],[(200,190),(210,230),(270,270)],[(190,160),(220,180),(280,190)]],'L2':[[(130,180),(95,210),(80,260)],[(130,170),(95,190),(85,240)],[(140,180),(80,220),(40,265)]],'L3':[[(140,200),(150,215),(155,235)],[(180,190),(145,220),(150,285)],None]}),
'sandCrab-ne':(30,{'C:52':[[(410,150),(440,110),(490,60)],[(430,200),(470,200),(505,270)],[(430,190),(480,200),(520,270)]],'R':[[(400,220),(470,260),(520,310)],[(390,220),(430,260),(460,330)],[(400,230),(430,270),(440,330)]],
 'L1':[None,[(150,190),(100,210),(75,265)],[(150,180),(115,140),(145,95)]],'L2':[None,[(150,220),(115,260),(95,330)],[(170,220),(90,280),(40,345)]]}),
'sandCentipede-se':(48,{'T':[None,[(300,380),(290,440),(200,500)],[(345,380),(310,440),(170,500)]]}),
'sandCentipede-ne':(48,{'T':[None,[(310,350),(310,420),(220,480)],[(290,370),(260,430),(110,480)]]}),
'swampCroc-se':(38,{'FL':[None,[(250,170),(260,220),(300,280)],[(240,150),(270,190),(295,230)]],'T~':[None,[(150,150),(130,210),(200,275)],[(150,190),(90,210),(45,150)]],'B':[None,[(200,170),(180,220),(195,240)],[(200,170),(195,230),(210,280)]]}),
'swampCroc-ne':(38,{'FR':[None,[(400,170),(400,240),(450,285)],[(420,140),(455,180),(435,215)]],'T':[None,[(130,240),(150,300),(280,330)],[(60,260),(60,310),(130,330)]]}),
'thornHog-se':(38,{'FR':[[(370,300),(410,360),(445,400)],[(380,300),(390,330),(400,365)],[(380,290),(385,320),(370,345)]]}),
'thornHog-ne':(38,{'BL':[[(130,350),(80,390),(65,425)],[(150,330),(140,370),(150,390)],[(150,350),(140,390),(160,425)]],'M':[[(250,350),(270,370),(295,385)],[(260,330),(260,380),(290,425)],[(240,330),(250,360),(245,400)]],
 'FR':[[(360,280),(400,340),(440,385)],[(360,280),(375,340),(390,385)],[(360,280),(395,310),(380,355)]]}),
'blightBat-se':(90,{'L':[[(165,220),(150,110),(45,60)],[(165,230),(145,170),(60,260)],[(165,240),(130,235),(45,400)]],'R':[[(250,200),(265,90),(350,60)],[(250,200),(310,130),(375,140)],[(290,240),(310,250),(375,395)]]}),
'blightBat-ne':(90,{'L':[[(190,200),(170,90),(80,40)],[(230,190),(175,125),(40,215)],[(190,190),(140,200),(55,330)]],'R':[[(270,200),(295,90),(390,40)],[(300,190),(355,90),(480,110)],[(270,190),(330,205),(415,330)]]}),
}


def at(A,B,t,straight=False,down=False):
    """the limb at time t: the joint moves straight, every bone turns"""
    A,B=np.float32(A),np.float32(B)
    if straight:return A*(1-t)+B*t
    P=[A[0]*(1-t)+B[0]*t]
    for s in(0,1):
        d,e=A[s+1]-A[s],B[s+1]-B[s];x,y=np.arctan2(d[1],d[0]),np.arctan2(e[1],e[0]);z=(y-x+np.pi)%(2*np.pi)-np.pi;z=z+2*np.pi if down and z<0 else z;l=np.hypot(*d)*(1-t)+np.hypot(*e)*t;g=x+z*t;P.append(P[-1]+np.float32([np.cos(g),np.sin(g)])*l)
    return np.float32(P)
def guide(name,pair,h,w,t=None):
    """flow A->B and B->A of the marked limbs with weights, crop px; with t: flow A->t and B->t"""
    if name not in L: return None
    r0,D=L[name];n=max(len(v) for k,v in D.items() if k!='skip');i,j=pair,(pair+1)%4
    if n==3 and j>2: return None
    yy,xx=np.mgrid[0:h,0:w].astype(np.float32);out=[]
    for a,b in((i,j),(j,i)):
        F=np.zeros((h,w,2),np.float32);best=np.full((h,w),1e9,np.float32);W=np.zeros((h,w),np.float32)
        for k,v in D.items():
            if k=='skip' or v[a] is None or v[b] is None or (k,pair) in D.get('skip',()): continue
            r=float(k.split(':')[1]) if ':' in k else r0
            A=np.float32(v[a]);B=np.float32(v[b]) if t is None else at(v[i],v[j],t,'~' in k,'@' in k);acc=np.zeros((h,w,2),np.float32);sw=np.zeros((h,w),np.float32);dm=np.full((h,w),1e9,np.float32);tap=np.zeros((h,w),np.float32)
            for s in(0,1):
                d=A[s+1]-A[s];l=np.hypot(*d);d/=l;e=B[s+1]-B[s];m=np.hypot(*e);e/=m
                px,py=xx-A[s,0],yy-A[s,1];c=px*d[0]+py*d[1];q=-px*d[1]+py*d[0];tc=np.clip(c,0,l);dist=np.hypot(c-tc,q)
                tt=tc*m/l+(c-tc);X=B[s,0]+tt*e[0]-q*e[1];Y=B[s,1]+tt*e[1]+q*e[0]
                ww=1/(dist+3)**4;acc+=ww[...,None]*np.stack([X-xx,Y-yy],-1);sw+=ww;near=dist<dm;tap=np.where(near,1 if s else np.clip(tc/l,0,1),tap);dm=np.minimum(dm,dist)
            u=np.clip((r*1.5-dm)/(r*.5),0,1);u=u*u*(3-2*u)*(1 if '!' in k else np.clip(tap*1.6-.2,0,1));near=dm/r<best
            F=np.where(near[...,None],acc/sw[...,None],F);W=np.where(near,u,W);best=np.minimum(best,dm/r)
        out.append((F,W))
    return out


# GMFSS on the CPU: its own splatting needs a graphics card
def splat(x,flow,metric,strMode='soft'):
    x=torch.cat([x*metric.exp(),metric.exp()],1);b,c,h,w=x.shape
    yy,xx=torch.meshgrid(torch.arange(h),torch.arange(w),indexing='ij')
    X=(xx+flow[0,0]).flatten();Y=(yy+flow[0,1]).flatten();x0=X.floor();y0=Y.floor();v=x[0].reshape(c,-1);o=torch.zeros(c,h*w)
    for dx in(0,1):
        for dy in(0,1):
            px=x0+dx;py=y0+dy;k=(1-(X-px).abs())*(1-(Y-py).abs());ok=(px>=0)&(px<w)&(py>=0)&(py<h)
            o.index_add_(1,(py[ok]*w+px[ok]).long(),v[:,ok]*k[ok])
    o=o.view(1,c,h,w);return o[:,:-1]/(o[:,-1:]+1e-7)


class GM:
    def __init__(s,R,kind='base'):
        p=types.ModuleType('g');p.__path__=[R];sys.modules['g']=p
        m=types.ModuleType('g.softsplat');m.softsplat=splat;sys.modules['g.softsplat']=m
        import g.gmflow.transformer as T
        f=T.generate_shift_window_attn_mask
        T.generate_shift_window_attn_mask=lambda *a,**k:f(*a,**{**k,'device':torch.device('cpu')})
        from g.GMFSS import GMFSS
        s.m=GMFSS(R+'/models',kind,1.0,False).eval()


def run(s,a,b,ts,name=None,pair=0,up=1.25):
    h,w=a.shape[:2];H,W=[-(-int(v*up)//64)*64 for v in(h,w)];g=guide(name,pair,h,w) if name else None;Fl=F
    def ten(f,bg):
        t=torch.from_numpy(np.ascontiguousarray(f.transpose(2,0,1)))[None];t=Fl.interpolate(t,(H,W),mode='bicubic',align_corners=False).clamp(0,1);return (t[:,:3]+(1-t[:,3:])*bg).clamp(0,1)
    M=s.m;out=[];net=M.flownet.forward;cache=[];raw=[]
    def bend(f,gg,k=1):
        gf,gw=gg;q=torch.from_numpy(np.concatenate([gf*np.float32([W/w/2,H/h/2])/k,gw[...,None]],-1).transpose(2,0,1))[None];q=Fl.interpolate(q,f.shape[2:],mode='bilinear');return f*(1-q[:,2:])+q[:,:2]*q[:,2:]
    with torch.no_grad():
        # one flow for both backgrounds, bent to the marked limbs
        for n,(x,y) in enumerate(((a,b),(b,a))):
            f=net(Fl.interpolate(ten(x,.6),scale_factor=.5,mode='bilinear'),Fl.interpolate(ten(y,.6),scale_factor=.5,mode='bilinear'))
            raw.append(f)
            if g: f=bend(f,g[n])
            cache.append(f)
        R={}
        for bg in(.12,.88):
            it=iter(cache);M.flownet.forward=lambda x,y,it=it:next(it)
            R[bg]=M.reuse(ten(a,bg),ten(b,bg))
        M.flownet.forward=net;old=M.reuse
        for t in ts:
            o=[];gt=guide(name,pair,h,w,t) if g else None;fl=(bend(raw[0],gt[0],t),bend(raw[1],gt[1],1-t)) if g else tuple(raw)
            for bg in(.12,.88):
                M.reuse=lambda x,y,bg=bg:(*fl,*R[bg][2:])
                o.append(M(ten(a,bg),ten(b,bg),torch.tensor([t])))
            D,L=o;al=(1-(L-D).mean(1,True)/.76).clamp(0,1);c=((D-.12*(1-al))+(L-.88*(1-al)))/2
            r=Fl.interpolate(torch.cat([c,al],1),(h,w),mode='area')[0].numpy().transpose(1,2,0);r[...,:3]=np.clip(r[...,:3],0,r[...,3:]);r[r[...,3]<.02]=0;out.append(r)
        M.reuse=old
    return out


def align(kind,view):
    a=M[f'enemy-anim-{kind}-{view}-walk'];an=a['animation'];im=wb.load(a['file'])
    base=an['renderHeights'][1]   # picture 2 keeps its own pixels
    F=[]
    S=768;cx,cy=384,700
    for i in range(4):
        k=an['renderHeights'][i]/base;px,py=[v*512 for v in an['pivots'][i]]
        F.append(np.clip(cv2.warpAffine(np.ascontiguousarray(im[:,i*512:i*512+512]),np.float32([[k,0,cx-px*k],[0,k,cy-py*k]]),(S,S),flags=cv2.INTER_CUBIC),0,1))
    return F
def crop(F,m=32):
    al=np.max([f[...,3] for f in F],0)>.05
    y=np.where(al.any(1))[0];x=np.where(al.any(0))[0]
    h=y[-1]-y[0]+2*m;w=x[-1]-x[0]+2*m;h=-(-h//32)*32;w=-(-w//32)*32
    y0=max(0,min(768-h,y[0]-m));x0=max(0,min(768-w,x[0]-m))
    return [f[y0:y0+h,x0:x0+w] for f in F],(384-x0,700-y0)


SOFT={'blightApese':(.08,.35)}
def hard(r,lo=.3,wd=.45):   # haze of a limb that melts away → gone, solid stays
    a=r[...,3:];b=np.clip((a-lo)/wd,0,1);n,lab,st,_=cv2.connectedComponentsWithStats((b[...,0]>.1).astype(np.uint8))
    for c in range(1,n):
        if st[c,4]<220:b[lab==c]=0
    return np.where(a>.02,np.clip(r[...,:3]/np.maximum(a,.02),0,1),0)*b,b


def crab(g):
    """rear view of the crab: the claw and the leg it lifts turn as whole pieces, the network only sees the body"""
    F,_=crop(align('sandCrab','ne'));F=[np.clip(f,0,1).copy() for f in F[:3]]
    h,w=F[0].shape[:2]
    def poly(p):m=np.zeros((h,w),np.uint8);cv2.fillPoly(m,[np.int32(p)],1);return m>0
    def red(f):
        a=np.maximum(f[...,3:],.05);c=f[...,:3]/a;m=((c[...,0]-c[...,1]>.27)&(f[...,3]>.3)).astype(np.uint8)
        m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((13,13)));return cv2.dilate(m,np.ones((7,7)))>0
    P=[poly([(395,25),(530,25),(530,165),(448,165),(425,140),(400,135)]),poly([(425,150),(530,150),(530,310),(480,310),(455,235),(430,190)]),poly([(425,150),(550,150),(550,310),(490,310),(462,235),(435,190)])]
    claw=[]
    for i in range(3):
        m=P[i]&(red(F[i])|(P[i]&(F[i][...,0]<.35)&(F[i][...,3]>.02)));m=cv2.GaussianBlur(m.astype(np.float32),(0,0),.8)[...,None];claw.append(F[i]*m);F[i]=F[i]*(1-m)
    m=cv2.GaussianBlur(poly([(90,80),(150,80),(165,118),(135,130),(140,160),(158,185),(130,190),(95,160)]).astype(np.float32),(0,0),.8)[...,None]
    leg3=F[2]*m;F[2]=F[2]*(1-m)
    m=cv2.GaussianBlur(poly([(60,185),(110,170),(140,178),(150,195),(118,212),(95,232),(82,275),(60,275)]).astype(np.float32),(0,0),.8)[...,None]
    leg2=F[1]*m;F[1]=F[1]*(1-m)
    def turn(l,piv,to,ang,k=1):
        M=cv2.getRotationMatrix2D(piv,-ang,k);M[:,2]+=np.float32(to)-np.float32(piv);return np.clip(cv2.warpAffine(l,np.float32(M),(w,h),flags=cv2.INTER_CUBIC),0,1)
    under=lambda top,l:top+l*(1-top[...,3:])
    r0,D=L['sandCrab-ne'];L['crab-body']=(r0,{k:v for k,v in D.items() if k not in('C:52','L1')})
    out={}
    for p in(0,1):
        r=run(g,F[p],F[p+1],[.25,.5,.75],'crab-body',p);o=[]
        for t,x in zip((.25,.5,.75),r):
            x=np.concatenate(hard(x),-1)
            if p==0:
                A,B=(422,150),(440,190);to=[A[0]*(1-t)+B[0]*t,A[1]*(1-t)+B[1]*t]
                x=under(x,turn(claw[0],A,to,88*t) if t<.6 else turn(claw[1],B,to,-88*(1-t)))
            else:
                A,B=(440,190),(448,190);to=[A[0]*(1-t)+B[0]*t,190];x=under(x,turn(claw[1],A,to,0))
                A,B=(140,190),(148,182);to=[A[0]*(1-t)+B[0]*t,A[1]*(1-t)+B[1]*t]
                x=under(x,turn(leg2,A,to,45*t/.25*.7) if t<.4 else turn(leg3,B,to,-95*(1-t)))
            o.append(x)
        out[p]=o
    return out


def pictures(g, k, v):
    F,piv=crop(align(k,v));F=[np.clip(f,0,1) for f in F];o=[];own=crab(g) if (k,v)==('sandCrab','ne') else None
    for p in range(4 if k in FOUR else 2):
        o.append(F[p])
        o+=own[p] if own else run(g,F[p],F[(p+1)%4],[.25,.5,.75],k+'-'+v,p)
        if own: o[-3:]=[np.concatenate(hard(x),-1) for x in o[-3:]]
        else: o[-3:]=[np.concatenate(hard(x,*SOFT.get(k+v,())),-1) for x in o[-3:]]
    return o+([] if k in FOUR else [F[2]]),piv


ORDER9=[0,1,2,3,4,5,6,7,8,7,6,5,4,3,2,1]
def sheet(g,k,v):
    a=json.loads(json.dumps(M[f'enemy-anim-{k}-{v}-walk']));assert a['animation']['frames']==4,'run import-monster-walks.py first';an=a['animation'];s,(px,py)=pictures(g,k,v);rh=an['renderHeights'][1]
    al=np.max([f[...,3] for f in s],0)>.03;y=np.where(al.any(1))[0];x=np.where(al.any(0))[0];y0,y1,x0,x1=max(0,y[0]-4),y[-1]+5,max(0,x[0]-4),x[-1]+5
    s=[f[y0:y1,x0:x1] for f in s];h,w=s[0].shape[:2];W,H=round(w*SC),round(h*SC);c=4 if len(s)==16 else 3;r=-(-len(s)//c)
    S=np.zeros((r*H,c*W,4),np.float32)
    for i,f in enumerate(s):S[i//c*H:(i//c+1)*H,i%c*W:(i%c+1)*W]=cv2.resize(np.ascontiguousarray(f),(W,H),interpolation=cv2.INTER_AREA)
    wb.save(S,f"{ROOT}/{a['file']}")
    n=16;R=round(rh*h/512,4);P=[round((px-x0)/w,4),round((py-y0)/h,4)]
    a.update(size=[c*W,r*H],frameSize=[W,H],pivot=P,renderHeight=R,barHeight=round(1/R,4))
    ms=an['timings'][0]*4/n
    a['animation']={'columns':c,'rows':r,'frames':n,**({'indices':ORDER9} if len(s)==9 else {}),'timings':[ms]*n,'loop':True,'renderHeights':[R]*n,'pivots':[P]*n,'barHeights':[round(1/R,4)]*n}
    return a


if __name__ == '__main__':
    g = GM(os.path.join(sys.argv[1], 'vsgmfss_fortuna')); new = {}
    for k in (sys.argv[2].split(',') if len(sys.argv) > 2 else KINDS):
        for v in ('se', 'ne'):
            a = sheet(g, k, v); new[a['id']] = a; print(a['id'], a['size'], flush=True)
    raw = open(MANIFEST, encoding='utf-8').read(); m = json.loads(raw); m['assets'] = [new.get(a['id'], a) for a in m['assets']]
    open(MANIFEST, 'w', encoding='utf-8').write(json.dumps(m, ensure_ascii=False, indent=1) + ('\n' if raw.endswith('\n') else ''))
    p = f'{ROOT}/js/asset-manifest.js'; raw = open(p, encoding='utf-8').read(); i = raw.index('{', raw.index('ASSET_MANIFEST=')); m, end = json.JSONDecoder().raw_decode(raw, i)
    m['assets'] = [new.get(a['id'], a) for a in m['assets']]
    open(p, 'w', encoding='utf-8').write(raw[:i] + json.dumps(m, ensure_ascii=False, separators=(',', ':')) + raw[end:])
