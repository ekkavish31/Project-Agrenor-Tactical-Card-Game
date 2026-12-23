import numpy as np
from scipy import ndimage as nd
r=np.load('range0.npz'); t=np.load('rtile.npz'); H0=np.load('h0r.npy'); S=H0*(1-t['w'])+t['R']*t['w']; sh=S.shape
X=-99+2*np.arange(sh[1])[None,:]*np.ones((sh[0],1)); Z=-1779+2*np.arange(sh[0])[:,None]*np.ones((1,sh[1]))
for nm,A in(('new',S),('old',H0)):
  for part,zz in(('Dhai',(Z>-740)&(Z<540)),('Nul',(Z<-900)&(Z>-1450))):
    ok=~r['sea']&zz&~((r['GAP']>.05)); a,b=((X<330,X>1150) if part=='Dhai' else (X<20,X>400)); lo,hi=0,140
    for _ in range(12):
      m=(lo+hi)/2; l,n=nd.label(ok&(A<m)); w=set(np.unique(l[a]))-{0}; e=set(np.unique(l[b]))-{0}
      if w&e: hi=m
      else: lo=m
    print(nm,part,'lowest crossing',round(hi,1))
print('base width at h>12 (km), z=-300:',[(int((A[(int((-300+1779)/2))]>12).sum()*2)) for A in (H0,S)],'z=0',[(int((A[(int(1779/2))]>12).sum()*2)) for A in (H0,S)])
print('--')
for z0 in (-300,0,-1161,-560):
    k=int((z0+1779)/2); print(z0,'km wider than 20 high: old',int((H0[k]>20).sum()*2),'new',int((S[k]>20).sum()*2))
g=np.hypot(((X-272)*.55+(Z+818)*.83)/95,((X-272)*.83-(Z+818)*.55)/260)<1
for za,zb in((-1450,-900),(-1350,-900),(-1300,-950),(-1250,-1000)):
  for nm,A in(('new',S),('old',H0)):
    ok=~r['sea']&(Z>za)&(Z<zb)&~g; lo,hi=0,140
    for _ in range(12):
      m=(lo+hi)/2; l,n=nd.label(ok&(A<m)); w=set(np.unique(l[X<20]))-{0}; e=set(np.unique(l[X>400]))-{0}
      if w&e: hi=m
      else: lo=m
    print(za,zb,nm,round(hi,1))
