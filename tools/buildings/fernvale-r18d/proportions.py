"""Building sizes measured against people (user, 22 Dec 2026: "บางอันเล็กใหญ่แปลกๆ ควรเทียบจากหน้าต่าง ประตู กับตัวละคร").
Every kit door is the same 2.75 m opening and a character reads 2.5 m, so a building looks wrong when it was shrunk whole (door lower than
a person: temple, clinic) or when its walls are only two doors wide (narrow cottages, the tower-like tall houses, the market).
  python3 proportions.py bake                 stretches the R18 models and their site.json (once; the factor is kept in the GLB)
  python3 proportions.py layout in out        new instance sizes; the front stays on its line, doors and paths follow, plots grow to fit"""
import sys,json,gzip,struct,numpy as np
from math import *
from pathlib import Path
ROOT=Path(__file__).resolve().parents[3];M=ROOT/'assets/village-town/r18d-review/models'
# along x, along z (GLB), up
BODY={'building-villager-5':(1.22,1.25,.92),'building-villager-2':(1.15,1.12,1),'building-villager-3':(1.15,1.18,1),'building-villager-7':(1.18,1.04,1),
 'building-villager-8':(1.12,1.06,.95),'building-log-hut':(1.13,1.17,1),'building-cottage-timber':(1.12,1.08,1),'building-house-tall-half':(1.12,1.17,.94),
 'building-house-hero-b':(1.12,1.06,.95),'building-villager-1':(1.12,1.04,1),'building-market-fv':(1.16,1.16,1.04)}
WHOLE={'building-temple-a':.92,'building-healer-fv':.86}     # instance size in the town (was .777 and .738)
def bake():
 for n,(sx,sz,sy) in BODY.items():
  f=M/(n+'.glb.gz');b=gzip.decompress(f.read_bytes());k=struct.unpack_from('<I',b,12)[0];j=json.loads(b[20:20+k]);d=bytearray(b[28+k:]);e=j['nodes'][0]['extras'];old=e.get('proportion',[1,1,1]);q=[sx/old[0],sy/old[1],sz/old[2]]
  if max(abs(v-1) for v in q)<1e-6:print(n,'already');continue
  a=j['accessors'][j['meshes'][0]['primitives'][0]['attributes']['POSITION']];v=j['bufferViews'][a['bufferView']];o=v.get('byteOffset',0);P=np.frombuffer(d,np.float32,count=a['count']*3,offset=o).reshape(-1,3)*np.float32(q)
  d[o:o+P.nbytes]=P.tobytes();a['min'],a['max']=P.min(0).tolist(),P.max(0).tolist();s=json.load(open(M/(n+'.site.json')))
  for key in('blocks','floors','doors','fx'):
   for t in s.get(key) or []:
    t['x']=round(t['x']*q[0],4);t['y']=round(t['y']*q[2],4)
    if 'z' in t:t['z']=round(t['z']*q[1],4)
    if key!='fx':
     if 'w' in t:t['w']=round(t['w']*q[0],4)
     if 'd' in t:t['d']=round(t['d']*q[2],4)
  e.update(agrenor=s,proportion=[sx,sy,sz]);t=json.dumps(j,separators=(',',':'),ensure_ascii=False).encode();t+=b' '*(-len(t)%4)
  f.write_bytes(gzip.compress(struct.pack('<4sIIII',b'glTF',2,28+len(t)+len(d),len(t),0x4e4f534a)+t+struct.pack('<II',len(d),0x004e4942)+bytes(d),9,mtime=0));(M/(n+'.site.json')).write_text(json.dumps(s,ensure_ascii=False,indent=2));print(n,'x%.2f z%.2f up%.2f'%(sx,sz,sy))
def head(n):
 b=gzip.decompress((M/(n+'.glb.gz')).read_bytes());j=json.loads(b[20:20+struct.unpack_from('<I',b,12)[0]]);a=j['accessors'][j['meshes'][0]['primitives'][0]['attributes']['POSITION']];return np.array(a['min']),np.array(a['max']),j['nodes'][0]['extras'].get('proportion',[1,1,1])
def layout(src,out):
 L=json.load(open(src))
 for i,b in enumerate(L['buildings']):
  n=b['model']
  if n not in BODY and n not in WHOLE:continue
  lo,hi,p=head(n);s0=b.get('s') or 1;s1=WHOLE.get(n,s0);c,s=cos(b['rot']),sin(b['rot']);R=lambda x,z:np.array([c*x+s*z,-s*x+c*z])
  def box(k,q):
   w=np.array([R(x/q[0]*k,z/q[2]*k) for x in(lo[0],hi[0]) for z in(lo[2],hi[2])]);return w.min(0),w.max(0)
  a0,a1=box(s0,p);b0,b1=box(s1,[1,1,1]);f=np.array(b['face'],float) if b.get('face') else np.array([0,1.]);pos=np.array([b['x'],b['z']]);new=pos.copy()
  for k in(0,1):
   if f[k]>.5:new[k]+=a1[k]-b1[k]
   elif f[k]<-.5:new[k]+=a0[k]-b0[k]
   else:new[k]+=((a0[k]+a1[k])-(b0[k]+b1[k]))/2
  D=[t for t in json.load(open(M/(n+'.site.json')))['doors'] if t['role']=='main']
  if b.get('door') and D:
   old=np.array(b['door'],float);door=new+R(D[0]['x']*s1,-D[0]['y']*s1);near=min(L['paths'],key=lambda q:np.hypot(*(np.array(q['pts'][0])-old)))
   if np.hypot(*(np.array(near['pts'][0])-old))<.6:
    near['pts'][0]=[round(v,3) for v in door];t=near['pts'][1];side=0 if abs(f[1])>.5 else 1
    if len(near['pts'])==2:t[side]=round(door[side],3)
   b['door']=[round(float(v),3) for v in door]
  b['x'],b['z']=[round(float(v),3) for v in new]
  if s1!=1:b['s']=s1
  for l in L['lots']:
   if l.get('bi')!=i:continue
   for ax in(0,1):
    u=l['ax'][ax];e=max(abs((x-l['c'][0])*u[0]+(z-l['c'][1])*u[1]) for x in(new[0]+b0[0],new[0]+b1[0]) for z in(new[1]+b0[1],new[1]+b1[1]))
    if e+.9>l['h'][ax] and e<l['h'][ax]+4:l['h'][ax]=round(e+.9,3)   # room for a fence behind the wall
  print(b.get('id') or b['kind'],n,'size %.1f × %.1f → %.1f × %.1f'%(*(a1-a0),*(b1-b0)),'moved',np.round(new-pos,2))
 json.dump(L,open(out,'w'),separators=(',',':'),default=float)
if __name__=='__main__':bake() if sys.argv[1]=='bake' else layout(*sys.argv[2:4])
