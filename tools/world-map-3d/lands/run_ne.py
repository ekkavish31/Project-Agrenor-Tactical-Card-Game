import sys; sys.path.insert(0,'/tmp/rcs')
from ne import *
U=np.asarray(Image.open('/tmp/rc/U.png'))
H=np.load('/tmp/rc/H.npy'); Sl=np.load('/tmp/rc/slope.npy')
Z=(Z0+(np.arange(U.shape[0])+.5)*KM)[:,None]*np.ones((1,U.shape[1]),np.float32)
X=(X0+(np.arange(U.shape[1])+.5)*KM)[None,:]*np.ones((U.shape[0],1),np.float32)
out,w2=recolor_ne(U,X,Z,H,Sl,KM)
Image.fromarray(out).save('/tmp/rc/U_ne.png')
np.save('/tmp/rc/water2.npy',w2)
# NP
NPX0,NPZ0,NPK=-1428.,-1856.,0.75
NP=np.asarray(Image.open('/tmp/rc/NP.png'))
h,w=NP.shape[:2]
Zn=(NPZ0+(np.arange(h)+.5)*NPK)[:,None]*np.ones((1,w),np.float32); Xn=(NPX0+(np.arange(w)+.5)*NPK)[None,:]*np.ones((h,1),np.float32)
ci=(Xn-X0)/KM-0.5; cj=(Zn-Z0)/KM-0.5
Hn=nd.map_coordinates(H,[cj,ci],order=1); Sn=nd.map_coordinates(Sl,[cj,ci],order=1)
o2,_=recolor_ne(NP[...,:3],Xn,Zn,Hn,Sn,NPK,seed=5,valid=NP[...,3]>0)
Image.fromarray(np.dstack([o2,NP[...,3]])).save('/tmp/rc/NP_ne.png')
print('ok')
