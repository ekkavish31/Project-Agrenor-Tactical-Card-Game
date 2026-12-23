import sys; sys.path.insert(0,'/tmp/rcs')
from common import *
h=np.load('/tmp/v58/hg.npy').astype(np.float32); s=np.load('/tmp/v66/south_out.npz'); e=np.load('/tmp/v66/east_out.npz')
gz=(-2088+(np.arange(h.shape[0])+.5)*3)[:,None]*np.ones((1,h.shape[1])); gx=(-3336+(np.arange(h.shape[1])+.5)*3)[None,:]*np.ones((h.shape[0],1))
def S(q,box,cv=0,o=1): return nd.map_coordinates(nd.gaussian_filter(q.astype(np.float32),.8),[(gz-Z0)/KM-.5-box[0],(gx-X0)/KM-.5-box[2]],order=o,cval=cv)
b=s['box']; rl=np.clip(S(s['realm'],b)*1.15,0,1); sh=S(np.maximum(s['h'],0),b); wd=S(np.minimum(s['wd'],30),b,30); lava=S(s['lava'],b)
sh=np.where(sh>1.2,1.2+(sh-1.2)*(.35+.65*ss(0,14,wd)),sh); sh-=.35*lava
land=S(s['land'],b); h2=np.where((land>.5),h*(1-rl)+np.maximum(sh,.45)*rl,h)
h2=np.where((land<=.5)&(rl>.02)&(h>0),-.6,h2)
wd=S(np.minimum(e['wd'],40),e['box'],40); v=h>.3
h2=np.where(v&(wd<40),np.minimum(h2,np.maximum(.55,.6+.22*np.maximum(wd,0))+0.25*np.maximum(h2-4,0)*ss(2,30,wd)),h2)
gn=S(e['gone'],e['box']); h2=np.where(gn>.08,np.maximum(h2,np.maximum(.75,.6+.05*np.minimum(wd,10))),h2); h2=np.where((wd<0)&(gn>.08),.5,h2)
np.save('/tmp/v66/hg.npy',h2.astype(np.float32)); print(h2.max(),np.abs(h2-h).max())
