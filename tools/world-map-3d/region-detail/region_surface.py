import os,sys; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,os.path.dirname(HERE))
WORK=os.environ.get('WORK','/tmp/wmt')
import time
from ph import *
T0=time.time()
R=os.path.join(HERE,'../../../docs/lore/maps/')
d=np.load(WORK+'/tile.npz'); paint=d['paint']; water=d['water']; h2=d['h2']; wHD=d['wHD']; hdp=d['hdp']
HDi=np.asarray(Image.open(R+'norchorthal-close-hd.webp').convert('RGB')).astype(np.float32)
fh=feats(HDi,1.15)
S=3; N=paint.shape[0]; M=N*S
# ---- material swatches from the Nor'Chorthal painting: the densest 96x96 window of each class
def swatch(mask,sz=96):
    wat=nd.uniform_filter(fh['water'].astype(np.float32),sz+24); en=nd.uniform_filter(fh['en'],sz)
    m=nd.uniform_filter(mask.astype(np.float32),sz)-6*wat-en/120; m[:sz,:]=0;m[-sz:,:]=0;m[:,:sz]=0;m[:,-sz:]=0
    y,x=np.unravel_index(np.argmax(m),m.shape); p=HDi[y-sz//2:y+sz//2,x-sz//2:x+sz//2]
    p=np.concatenate([p,p[::-1]],0); p=np.concatenate([p,p[:,::-1]],1)   # mirror -> tileable
    return p,(y,x,float(m.max()))
cls=['grass','forest','rock','snow']
sw={}
for c in cls:
    sw[c],info=swatch(fh[c]); print(c,info)
# tile the swatches over the output at 0.38 km/px; the swatch pixel (1.15 km) is shown at 1.15/0.38 = 3 px -> zoom swatch x S
yy,xx=np.mgrid[0:M,0:M]
def tiled(p,rot):
    p=nd.zoom(p,(S,S,1),order=1); H,W=p.shape[:2]
    a=np.deg2rad(rot); u=(xx*np.cos(a)-yy*np.sin(a)).astype(int)%W; v=(xx*np.sin(a)+yy*np.cos(a)).astype(int)%H
    return p[v,u]
T={c:tiled(sw[c],r) for c,r in zip(cls,[0,23,47,71])}
print('tiled',time.time()-T0)
# class weights from the WORLD painting (where things are), slope/height from the new relief (rock on steep, snow high)
fw=feats(paint,1.15)
UP=lambda a: nd.zoom(a.astype(np.float32),S,order=1)
fw['rock']=nd.binary_opening(fw['rock'],iterations=2)   # painted roads/paths are thin: not rock
fw['grass']=fw['grass']|(feats(paint,1.15)['rock']&~fw['rock'])
w={c:nd.gaussian_filter(fw[c].astype(np.float32),1.2) for c in cls}
hU=nd.zoom(h2,S/2,order=1); gy,gx=np.gradient(hU*0.1,1.15/S); slope=np.hypot(gx,gy)  # h unit ~100 m, km grid
W={c:UP(w[c]) for c in cls}
nearW=1-ss(1.5,4,nd.distance_transform_edt(~UP(water).astype(bool))*1.15/S)
W['rock']=W['rock']+1.5*ss(0.3,0.7,slope)*(1-W['snow'])*(1-nearW)
W['snow']=W['snow']*ss(8,18,hU)+ss(32,45,hU)
W['grass']=W['grass']*(1-ss(0.3,0.7,slope)*(1-nearW)); W['forest']=W['forest']*(1-0.7*ss(0.3,0.7,slope))
tot=sum(W.values())+1e-3
out=sum(T[c]*(W[c]/tot)[...,None] for c in cls)
# keep the world painting's tone: match the low frequencies (~15 km) to the painting
P=np.dstack([nd.zoom(paint[...,k],S,order=1) for k in range(3)])
lm=1-UP(water)
g=lambda a: np.dstack([nblur(a[...,k],lm,15/0.38)[0] for k in range(3)])
out=out*np.clip(g(P)/np.maximum(g(out),1),0.6,1.6)
# water keeps the painting
wU=nd.gaussian_filter(UP(water),1.0)[...,None]
out=out*(1-wU)+P*wU
# Nor'Chorthal side keeps its HD painting
hd=np.dstack([nd.zoom(hdp[...,k],S,order=1) for k in range(3)]); wh=UP(wHD)[...,None]
after=out*(1-wh)+hd*wh; before=P*(1-wh)+hd*wh
Image.fromarray(np.clip(after,0,255).astype(np.uint8)).save(WORK+'/tex_after.jpg',quality=90)
Image.fromarray(np.clip(before,0,255).astype(np.uint8)).save(WORK+'/tex_before.jpg',quality=90)
print('done',time.time()-T0)
