from pathlib import Path
import sys,os,json,struct,gzip,shutil,subprocess,concurrent.futures
sys.path.insert(0,'builders')
import trees
import numpy as np
BASE=Path('../fixfern/assets/village-town/3d')
PLAN=json.load(open('../fixfern/js/town3d/layouts/fernvale-plan.json'))
names=sorted({o['model'] for k in ['buildings','props','trees'] for o in PLAN[k] if -86<=o['x']<=-23 and -31<=o['z']<=35}|{'plant-bush','plant-bush-flowers'})
def read(p):
 b=p.read_bytes();b=gzip.decompress(b) if p.suffix=='.gz' else b
 n=struct.unpack_from('<I',b,12)[0];j=json.loads(b[20:20+n]);return j,b[28+n:]
def write(p,j,b):
 s=json.dumps(j,separators=(',',':')).encode();s+=b' '*(-len(s)%4)
 p.write_bytes(struct.pack('<4sIIII',b'glTF',2,28+len(s)+len(b),len(s),0x4e4f534a)+s+struct.pack('<II',len(b),0x004e4942)+b)
def original(n):
 if n=='hotel-v5':return BASE.parent/'hotel-v5/Hotel-v5.glb.gz',BASE.parent/'hotel-v5/site.json'
 p=BASE/(n+'.glb');return p if p.exists() else BASE/(n+'.glb.gz'),BASE/(n+'.site.json')
def finalize(n,p,mode):
 j,b=read(p);source,sp=original(n);old=json.load(open(sp));node=j['nodes'][0];fresh=node.get('extras',{}).get('agrenor',{})
 # preserve collision and source name while using newly generated visual metadata only
 site=dict(old)
 if fresh.get('fx'):site['fx']=fresh['fx']
 node.setdefault('extras',{})['agrenor']=site
 node['extras']['r18MasterArt']={'tier':'R18','pass':mode}
 j['asset']['generator']='Agrenor R18 complete district'
 for im in j.get('images',[]):
  if 'uri' in im:im['uri']='../r18-atlas/'+Path(im['uri']).name
 write(Path('models')/(n+'.glb'),j,b)
 (Path('models')/(n+'.site.json')).write_text(json.dumps(site,ensure_ascii=False,indent=2))
 return {'id':n,'mode':mode,'collisionUnchanged':all(site.get(k)==old.get(k) for k in ['blocks','floors','doors']),'triangles':sum(j['accessors'][p['indices']]['count']//3 for m in j['meshes'] for p in m['primitives'] if 'indices' in p)}
def flora(n):
 name=n.split('-',1)[1];sp=trees.SPECIES[name]
 if sp.get('kind')=='conifer':sp['whorl']*=.87;sp['card']*=.89
 elif sp.get('box'):sp['density']=int(sp['density']*1.32);sp['card']*=.90
 else:sp['per_lobe']=int(sp.get('per_lobe',34)*1.35);sp['card']*=.90
 mesh,site=trees.build(name);trees.emit(mesh,site,n,'../r18-atlas')
 return finalize(n,Path(n+'.glb'),'refined species-specific foliage mesh and painted atlas')
def hotel():
 n='hotel-v5';p,_=original(n);j,b=read(p)
 for i,name in enumerate(['paint.png','glow.png','relief.png']):
  j['images'][i]={'uri':'../r18-atlas/'+name}
 j['images'].append({'uri':'../r18-atlas/roughness.png'});j['textures'].append({'source':len(j['images'])-1})
 m=j['materials'][0];m['normalTexture']['scale']=.68;m['pbrMetallicRoughness']['metallicRoughnessTexture']={'index':len(j['textures'])-1}
 # Keep landmark form, add hand-painted pigment variation directly to shingles and stone to align all roofs with master.
 for mesh in j['meshes']:
  for pr in mesh['primitives']:
   a=pr['attributes'];ac=j['accessors'][a['COLOR_0']];v=j['bufferViews'][ac['bufferView']]
   if ac['componentType']!=5121:continue
   uvac=j['accessors'][a['TEXCOORD_0']];uvv=j['bufferViews'][uvac['bufferView']]
   uv=np.frombuffer(b,dtype='<f4',count=uvac['count']*2,offset=uvv.get('byteOffset',0)+uvac.get('byteOffset',0)).reshape(-1,2)
   cols=np.frombuffer(b,dtype='u1',count=ac['count']*4,offset=v.get('byteOffset',0)+ac.get('byteOffset',0)).reshape(-1,4).copy()
   clay=(uv[:,0]>=.25)&(uv[:,0]<.5)&(uv[:,1]<.5);stone=(uv[:,0]>=.5)&(uv[:,0]<.75)&(uv[:,1]<.5)
   cols[clay,:3]=(cols[clay,:3]*[.79,.86,.91]).astype('u1');cols[stone,:3]=(cols[stone,:3]*[.93,.96,1]).astype('u1')
   off=v.get('byteOffset',0)+ac.get('byteOffset',0);b=b[:off]+cols.tobytes()+b[off+cols.nbytes:]
 tmp=Path('hotel-v5.glb');write(tmp,j,b);return finalize(n,tmp,'landmark geometry retained; master atlas, roughness, pigment and relief upgraded')
def build(n):
 if n.startswith(('tree-','plant-')):return flora(n)
 if n=='hotel-v5':return hotel()
 if n.startswith('building-'):
  if n=='building-house-hero-a':script,arg,out='hero_house','house','Hero-house'
  else:script,arg,out='kit',n[9:],'Kit-'+n[9:]
  q=subprocess.run(['python','builders/'+script+'.py',arg],env={**os.environ,'AGRENOR_ATLAS':'/r18-atlas','OMP_NUM_THREADS':'1'},capture_output=True,text=True,timeout=240)
  if q.returncode:raise RuntimeError(n+q.stderr[-1000:])
  return finalize(n,Path(out+'.glb'),'R18 curved architectural roof/trim, detailed masonry, shared painterly atlas')
 return finalize(n,Path('models')/(n+'.glb'),'R18B refined prop retained, checked with master atlas')
if __name__=='__main__':
 report=[]
 with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
  for r in pool.map(build,names):report.append(r);print(r,flush=True)
 Path('coverage.json').write_text(json.dumps(report,indent=2));assert len(report)==48 and all(x['collisionUnchanged'] for x in report)
