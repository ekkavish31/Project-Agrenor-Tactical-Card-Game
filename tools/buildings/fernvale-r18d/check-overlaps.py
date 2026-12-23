"""Does any decoration stand inside something else? Real mesh geometry is voxelised (15 cm) for every placed model in the Fernvale
layout and every pair is compared: fences, props, bushes and trees against buildings, each other, doorways, footpaths and roads.
  python3 tools/buildings/fernvale-r18d/check-overlaps.py [layout.json]     exit code 1 when anything overlaps"""
import sys,json,gzip,tempfile,struct,glob,os,collections
import numpy as np
ROOT=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..'));A=ROOT+'/assets/village-town/'
LAY=sys.argv[1] if len(sys.argv)>1 else ROOT+'/art-production/fernvale-r18d-layout.json'
VX=.15;TOP=2.3
def path(name):
 for p in (A+'r18d-review/models/%s.glb.gz'%name,A+'3d/%s.glb.gz'%name):
  if os.path.exists(p):return p
 hits=[p for p in glob.glob(A+'**/*.glb*',recursive=True) if os.path.basename(p).split('.')[0].lower() in(name.lower(),name.lower().replace('-v5','')+'-v5')]
 return hits[0] if hits else None
T={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'};N={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def tris(name):
 p=path(name)
 if not p:return None
 d=open(p,'rb').read();d=gzip.decompress(d) if d[:2]==b'\x1f\x8b' else d
 n=struct.unpack('<I',d[12:16])[0];J=json.loads(d[20:20+n]);B=d[28+n:]
 def acc(i):
  a=J['accessors'][i];v=J['bufferViews'][a['bufferView']];t=np.dtype(T[a['componentType']]);k=N[a['type']];st=v.get('byteStride') or t.itemsize*k
  o=v.get('byteOffset',0)+a.get('byteOffset',0);raw=np.frombuffer(B,np.uint8,count=st*(a['count']-1)+t.itemsize*k,offset=o)
  x=np.lib.stride_tricks.as_strided(raw,(a['count'],t.itemsize*k),(st,1)).copy().view(t).reshape(a['count'],k)
  if a.get('normalized'):x=x/np.iinfo(t).max
  return x
 out=[]
 def walk(i,M):
  nd=J['nodes'][i]
  if 'matrix' in nd:L=np.array(nd['matrix'],float).reshape(4,4).T
  else:
   x,y,z,w=nd.get('rotation',[0,0,0,1]);L=np.eye(4);L[:3,:3]=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])*np.array(nd.get('scale',[1,1,1]));L[:3,3]=nd.get('translation',[0,0,0])
  M=M@L
  if 'mesh' in nd:
   for p in J['meshes'][nd['mesh']]['primitives']:
    v=acc(p['attributes']['POSITION']).astype(float);v=v@M[:3,:3].T+M[:3,3];f=acc(p['indices']).reshape(-1,3).astype(int) if 'indices' in p else np.arange(len(v)).reshape(-1,3);out.append(v[f])
  for c in nd.get('children',[]):walk(c,M)
 for r in J['scenes'][J.get('scene',0)]['nodes']:walk(r,np.eye(4))
 return np.concatenate(out)
cache={}
def key(v):return (v[:,0]+4096)*(1<<26)+(v[:,1]+16)*(1<<13)+(v[:,2]+4096)
def points(name):
 """surface samples about 9 cm apart, one per 5 cm cell"""
 if name in cache:return cache[name]
 f=path(name);k=f and os.path.join(tempfile.gettempdir(),'agrenor-points',name+'-%d.npy'%os.stat(f).st_mtime)   # kept between runs: reading the models takes a minute
 if k and os.path.exists(k):cache[name]=np.load(k);return cache[name]
 t=tris(name)
 if t is None:cache[name]=None;return None
 rng=np.random.default_rng(1);t=t[t[:,:,1].max(1)>.06];a=np.linalg.norm(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]),axis=1)/2
 m=np.ceil(a/.008).astype(int).clip(1,4000);i=np.repeat(np.arange(len(t)),m);r=rng.random((len(i),2));s=r.sum(1)>1;r[s]=1-r[s]
 q=t[i,0]+(t[i,1]-t[i,0])*r[:,:1]+(t[i,2]-t[i,0])*r[:,1:]
 q=q[(q[:,1]>.06)];_,i=np.unique(key(np.floor(q/.09).astype(np.int64)),return_index=True);cache[name]=q[i].astype(np.float32);os.makedirs(os.path.dirname(k),exist_ok=True);np.save(k,cache[name]);return cache[name]
def place(q,o):
 s=o.get('s',1) or 1;r=o.get('rot',o.get('a',0)) or 0;c,n=np.cos(r),np.sin(r);x,y,z=(q*s).T;return np.c_[o['x']+c*x+n*z,y,o['z']-n*x+c*z]
def near(P,pts,m):
 q=np.array(pts);return (P.min(0)<q.max(0)+m).all() and (P.max(0)>q.min(0)-m).all()
def polydist(P,pts):
 d=np.full(len(P),1e9)
 for a,b in zip(pts,pts[1:]):
  a,b=np.array(a),np.array(b);e=b-a;t=((P-a)@e/max(1e-9,e@e)).clip(0,1);d=np.minimum(d,np.linalg.norm(P-a-t[:,None]*e,axis=1))
 return d
def ground(L,b):
 """what a decoration stands on that has to stay clear: doorways, footpaths, roads, crops"""
 bad=[];w=b['w'];m0=b['o']['model'];P=w[w[:,1]<(1.9 if b['k']!='tree' else 1.5)][:,[0,2]]
 if b['k']=='building' or not len(P) or b['o'].get('plan') and m0.startswith('scape-'):return bad      # a drawn plan's bridge, stair or rail lies on the road
 P=np.unique(np.round(P/.1).astype(int),axis=0)*.1;gate='gate' in m0
 for h in L['buildings']:
  if h.get('door') and not gate:
   d=np.array(h['door']);f=np.array(h.get('face',[0,1]));u=P-d;al=u@f;ac=abs(u@np.array([-f[1],f[0]]));m=int(((al>-.2)&(al<1.3)&(ac<.5)).sum())
   if m>3:bad.append((m,dict(k='door',o=h,i=0,list='buildings'),b,'doorway'))
 for p in L['paths']:
  if not gate and near(P,p['pts'],p['w']) and (m:=int((polydist(P,p['pts'])<p['w']/2-.2).sum()))>5:bad.append((m,dict(k='path',o=dict(model='path',x=p['pts'][0][0],z=p['pts'][0][1]),i=0,list='paths'),b,'on path'))
 for r in L['roads']:
  if not gate and near(P,r['pts'],r['w']) and (m:=int((polydist(P,r['pts'])<r['w']/2-.15).sum()))>5:bad.append((m,dict(k='road',o=dict(model='road '+r['type'],x=r['pts'][0][0],z=r['pts'][0][1]),i=0,list='roads'),b,'on road'))
 for f in L['fields']:
  c,ax,h=np.array(f['c']),np.array(f['ax']),f['h']
  if 'crop' not in m0 and not b['o'].get('field'):      # a cart or a scarecrow left on a field belongs there
   u=abs((P-c)@ax.T)
   if (m:=int(((u[:,0]<h[0]-.1)&(u[:,1]<h[1]-.1)).sum()))>8:bad.append((m,dict(k='field',o=dict(model='field',x=c[0],z=c[1]),i=0,list='fields'),b,'in field'))
 return bad
# standing against its own building by design: the lean-to woodshed is part of the hero's house
# and the smith's tools stand on the flag floor of the open forge
JOINED={('building-house-hero-a','hero-woodshed'),*(('building-forge-fv','forge-'+k) for k in('anvil','bench','quench'))}
def audit(L):
 objs=[]
 for kind in('buildings','props','trees'):
  for i,o in enumerate(L[kind]):
   q=points(o['model'])
   if q is None:print('no model file',o['model']);continue
   w=place(q,o);k='building' if kind=='buildings' else 'tree' if kind=='trees' else 'fence' if o.get('fence') or o.get('gate') or 'hedge' in o['model'] or o['model'].startswith('wall-') else 'prop'
   objs.append(dict(k=k,o=o,i=i,list=kind,w=w))
 keys=[];ids=[];lo=[];hi=[]
 for n,b in enumerate(objs):
  w=b['w'];band=w if b['k'] in('building','tree') else w[w[:,1]<TOP]
  if not len(band):continue
  k=np.unique(key(np.floor(band/VX).astype(np.int64)));keys.append(k);ids.append(np.full(len(k),n))
 K=np.concatenate(keys);I=np.concatenate(ids);o=np.lexsort((I,K));K,I=K[o],I[o];pair=collections.Counter()
 d=1
 while True:   # objects sharing a voxel stand next to each other in the sorted list
  same=K[d:]==K[:-d]
  if not same.any() or d>12:break
  u,c=np.unique(I[:-d][same]*100000+I[d:][same],return_counts=True)
  for x,m in zip(u,c):pair[int(x)//100000,int(x)%100000]+=int(m)
  d+=1
 bad=[]
 for (a,b),n in pair.items():
  A_,B_=objs[a],objs[b];ks={A_['k'],B_['k']}
  if ks=={'tree'} or ks=={'fence'} and n<200 or ks=={'building'} and n<30:continue      # woods grow together, fence pieces meet at posts
  if ks=={'fence'} and A_['o'].get('bi')==B_['o'].get('bi'):continue
  if 'tree' in ks and any('tree-ring' in x['o']['model'] for x in(A_,B_)):continue      # a shade tree stands in its own round bed
  if n<(12 if 'tree' in ks else 4) or A_['o'].get('plan') and B_['o'].get('plan'):continue      # quay to quay, crane on its pier
  if B_['k']=='building':A_,B_=B_,A_
  if 'crop' in A_['o']['model'] and 'crop' in B_['o']['model'] or (A_['o']['model'],B_['o']['model']) in JOINED:continue   # leaves of one bed touch
  bad.append((n,A_,B_,'overlap'))
 for b in objs:bad+=ground(L,b)
 return bad
if __name__=='__main__':
 bad=audit(json.load(open(LAY)));bad.sort(key=lambda t:-t[0]);c=collections.Counter(tuple([w,a['k'],b['k']]) for n,a,b,w in bad)
 for n,a,b,w in bad:print('%5d %-8s %-32s (%.1f,%.1f)  x  %-26s (%.1f,%.1f) %s#%d'%(n,w,a['o']['model'],a['o']['x'],a['o']['z'],b['o']['model'],b['o']['x'],b['o']['z'],b['list'],b['i']))
 print(len(bad),'conflicts',dict(c));sys.exit(bool(bad))
