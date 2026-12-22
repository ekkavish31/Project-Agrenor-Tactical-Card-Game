"""Do trees stand in, or push their leaves into, anything else? Stricter than check-overlaps.py: whole height (a lamp or a roof inside the leaves
counts), 30 cm cells with a one-cell margin because leaf cards turn to the camera, and tree against tree inside the plots.
  python3 check-trees.py layout.json [fixed.json]     with a second name: moves each such tree to the nearest free ground of its plot, or shrinks it,
  or takes it out when neither helps (user, 22 Dec 2026: trees must not overlap or stick into other things; fix what is found)"""
import sys,json,os,importlib.util,numpy as np
s=importlib.util.spec_from_file_location('c',os.path.join(os.path.dirname(os.path.abspath(__file__)),'check-overlaps.py'));C=importlib.util.module_from_spec(s);args=sys.argv[1:];sys.argv=['x'];s.loader.exec_module(C)
L=json.load(open(args[0]));V=.3;H=int(L['half'])+8;N=int(2*H/V)+2;Y=90
SKIP=('plant-','farm-','plaza-tree-ring','decor-fallen');SMALL=lambda m:m.startswith(SKIP)
def cells(o,m=None):
 q=C.points(o['model']);
 if q is None:return None
 g=np.unique(np.floor(C.place(q,o)/V).astype(int),axis=0);g[:,0]+=int(H/V);g[:,2]+=int(H/V);k=(g>=0).all(1)&(g[:,0]<N)&(g[:,2]<N)&(g[:,1]<Y);return g[k]
G=np.zeros((N,Y,N),np.int32);names=[None]
def grow(g):return np.unique(np.concatenate([g+d for d in((0,0,0),(1,0,0),(-1,0,0),(0,0,1),(0,0,-1))]),axis=0).clip(0,[N-1,Y-1,N-1])
for k in('buildings','props'):
 for o in L[k]:
  if SMALL(o['model']):continue
  g=cells(o)
  if g is None:continue
  names.append(o);G[tuple(g.T)]=len(names)-1
# ground a trunk may not stand on
def flat(x,z,m=.7):
 p=np.array([[x,z]]);
 for r in L['roads']+L['paths']:
  if C.polydist(p,r['pts'])[0]<r['w']/2+m*.6:return False
 for f in L['fields']:
  u=abs((p[0]-np.array(f['c']))@np.array(f['ax']).T)
  if (u<np.array(f['h'])+.3).all():return False
 return True
def lot(x,z):
 for i,l in enumerate(L['lots']):
  u=abs((np.array([x,z])-l['c'])@np.array(l['ax']).T)
  if (u<np.array(l['h'])).all():return i
 return None
T=L['trees'];real=[i for i,t in enumerate(T) if not SMALL(t['model'])];town=[i for i in real if lot(T[i]['x'],T[i]['z']) is not None or T[i].get('plaza')]
LIM=6
def hit(t,g=None):
 g=grow(cells(t));v=G[tuple(g.T)];u,c=np.unique(v[v>0],return_counts=True);return [(int(n),names[k]) for k,n in zip(u,c) if n>=LIM and not(t.get('plaza') and 'tree-ring' in names[k]['model'])]
def near(i,x=None,z=None):   # two crowns that share more than a third of the smaller one
 t=T[i];x=t['x'] if x is None else x;z=t['z'] if z is None else z;r=rad(t);return [T[j] for j in town if j!=i and not T[j].get('gone') and np.hypot(T[j]['x']-x,T[j]['z']-z)<(r+rad(T[j]))*.72]
R={}
def rad(t):
 if t['model'] not in R:q=C.points(t['model']);R[t['model']]=float(np.percentile(np.hypot(q[:,0],q[:,2]),95))
 return R[t['model']]*(t.get('s',1) or 1)
bad=[];P_=np.array([[o['x'],o['z']] for o in names[1:]]);R_=np.array([np.abs(C.points(o['model'])[:,[0,2]]).max()*1.42 for o in names[1:]])
for i in real:
 if i not in set(town) and (np.hypot(P_[:,0]-T[i]['x'],P_[:,1]-T[i]['z'])>R_+rad(T[i])*1.3+1).all():continue
 h=hit(T[i]);n=near(i) if i in set(town) else []
 if h or n:bad.append((sum(a for a,_ in h),i,h,n))
bad.sort(key=lambda b:-b[0])
for n,i,h,q in bad:print('%4d %-16s (%.1f,%.1f) s%.2f%s in %s%s'%(n,T[i]['model'],T[i]['x'],T[i]['z'],T[i].get('s',1) or 1,' plaza' if T[i].get('plaza') else '',', '.join('%s %d'%(o['model'],k) for k,o in h[:4]),' + crown of '+q[0]['model'] if q else ''))
print(len(bad),'of',len(real),'trees touch something ·',len(town),'stand in the plots')
if len(args)>1:
 log=dict(moved=0,shrunk=0,removed=0)
 for _,i,h,q in bad:
  t=T[i]
  if not hit(t) and not near(i):continue
  x0,z0,s0=t['x'],t['z'],t.get('s',1) or 1;home=lot(x0,z0);ok=False
  for s in(s0,s0*.86,s0*.74):
   for r in np.r_[0,np.arange(.4,7,.4)]:
    for a in np.arange(0,6.28,.52)+r:
     x,z=round(x0+r*np.cos(a),2),round(z0+r*np.sin(a),2)
     if r and (not flat(x,z) or lot(x,z)!=home):continue
     t.update(x=x,z=z,s=round(s,3))
     if not near(i) and not hit(t):ok=True;break
     if not r:break
    if ok:break
   if ok:break
  if ok:log['moved' if (t['x'],t['z'])!=(x0,z0) else 'shrunk']+=1
  else:t.update(x=x0,z=z0,s=s0,gone=True);log['removed']+=1
 L['trees']=[t for t in T if not t.get('gone')];json.dump(L,open(args[1],'w'),separators=(',',':'),default=float);print(log)
