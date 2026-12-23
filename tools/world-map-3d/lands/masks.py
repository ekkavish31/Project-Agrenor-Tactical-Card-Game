# tree cover of the whole world (3 km cells): how dense, which kind, which colour · and the heat / crust / dune masks of the south
import sys; sys.path.insert(0,'/tmp/rcs')
from common import *
import base64,io,json
s=open('/tmp/v63/out63.html',encoding='utf-8').read()
def getj(tag):
    i=s.find(tag); e=s.find(';</script>',i); return json.loads(s[i+len(tag):e])
im=lambda d:np.asarray(Image.open(io.BytesIO(base64.b64decode(d.split(',',1)[1]))))
P=getj('window.AGRP='); Q=getj('window.AGRN='); print({k:(v if len(str(v))<60 else '..') for k,v in P.items()}); print({k:(v if len(str(v))<60 else '..') for k,v in Q.items()})
h=np.load('/tmp/v66/hg2.npy'); HH,WW=h.shape; so=np.load('/tmp/v66/south_out.npz'); ea=np.load('/tmp/v66/east_out.npz')
gz=(-2088+(np.arange(HH)+.5)*3)[:,None]*np.ones((1,WW)); gx=(-3336+(np.arange(WW)+.5)*3)[None,:]*np.ones((HH,1))
def S(q,box=(0,0,0,0),cv=0): return nd.map_coordinates(nd.gaussian_filter(q.astype(np.float32),1.1),[(gz-Z0)/KM-.5-box[0],(gx-X0)/KM-.5-box[2]],order=1,cval=cv)
U=np.asarray(Image.open('/tmp/v66/U_m.png')).astype(np.float32); C=np.dstack([S(U[...,c]) for c in range(3)])
np.save('/tmp/v66/C.npy',C.astype(np.float32))
wE=S(ea['woods'],ea['box']); wS=S(so['woods'],so['box']); gd=S(ea['gold'],ea['box']); pn=S(ea['pine'],ea['box']); rl=S(so['realm'],so['box'])
nr,e,sr,we=regions(gx,gz)
L=(C*np.array([.3,.59,.11])).sum(-1); green=ss(1.03,1.16,C[...,1]/(np.maximum(C[...,0],C[...,2])+4))*ss(92,66,L)*(h>.6)
np.savez('/tmp/v66/m0.npz',green=green,wE=wE,wS=wS)
im2=np.dstack([np.maximum(wE,wS)*255,green*255*(1-e)*(1-rl),(h>.3)*70.]).clip(0,255).astype(np.uint8); Image.fromarray(im2).resize((1722,908)).save('/tmp/v66/m0.jpg')
wm=ss(-.2,.35,h-.5)
oth=nd.gaussian_filter(green*(1-e)*(1-np.clip(rl*1.5,0,1)),.7); oth=np.where(oth>.3,np.minimum(1,oth*1.3),0)
den=np.clip(np.maximum(np.maximum(wE,wS),oth),0,1)*wm
mm=np.load('/tmp/v66/mwood.npz'); den=den*(1-np.clip(mm['mw']*1.4,0,1))+np.clip(mm['wood'],0,1)*.85*(h>.3)
snow=ss(-250,-900,gz)*(gx<1100); pine=np.clip(np.maximum(pn,np.maximum(snow,ss(12,24,h))),0,1)
def enc(a,**k):
    o=io.BytesIO(); Image.fromarray(a).save(o,'WEBP',**k); return 'data:image/webp;base64,'+base64.b64encode(o.getvalue()).decode()
q=lambda a,n:(np.round(np.clip(a,0,1)*n)*(255//n)).astype(np.uint8)
C2=nd.zoom(np.where((den>.05)[...,None],C,0),(.5,.5,1),order=1); 
tr=enc(np.dstack([q(den,15),q(pine,5),q(gd,5)]),lossless=True); tc=enc(C.clip(0,255).astype(np.uint8)[::2,::2],quality=85)
lm=np.dstack([so['lint'],so['dune'],so['crk']]); lv=enc((np.clip(lm,0,1)*255).round().astype(np.uint8),quality=92)
o=io.BytesIO(); Image.open('/tmp/v66/dtex.png').save(o,'WEBP',quality=94); gdt='data:image/webp;base64,'+base64.b64encode(o.getvalue()).decode()
json.dump(dict(tr=tr,tc=tc,lv=lv,gd=gdt),open('/tmp/v66/enc.json','w')); print([len(x)//1024 for x in (tr,tc,lv,gdt)],'trees at 5.2:',int((den*9/27).sum()))
