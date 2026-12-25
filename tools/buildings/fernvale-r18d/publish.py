"""Send the approved R18 Fernvale to the live game:  python3 publish.py [model …]
  models   assets/village-town/r18d-review/models → assets/village-town/3d-r18 (what village-3d.html loads), same shapes, smaller files:
           colours in bytes, texture coordinates and positions in 16 bits (the node carries the scale; leaf cards and models with cloth
           keep metres, the scene code measures them), 16-bit index where it fits, and no textures: js/town3d/r18.js gives the two
           shared materials their atlas (r18-atlas/*.webp), so nothing is decoded once per model
  layouts  art-production/fernvale-r18d-layout-farm-*.json → js/town3d/layouts/fernvale-r18-<wild|repaired>.json"""
import sys,os,json,gzip,struct,shutil,glob
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image
ROOT=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..'))
SRC=os.environ.get('AGRENOR_MODELS',ROOT+'/assets/village-town/r18d-review')+'/';DST=ROOT+'/assets/village-town/3d-r18/';LIVE=ROOT+'/assets/village-town/3d/'
CROPS=[f'garden-crop-{k}-{s}' for k in 'lettuce carrot potato wheat tomato strawberry pumpkin herb cabbage'.split() for s in(1,2,3,4)]   # js/town3d/farm3d.js draws the home farm's crops at every stage
CT={5121:np.uint8,5123:np.uint16,5125:np.uint32,5126:np.float32,5120:np.int8,5122:np.int16};NC=dict(SCALAR=1,VEC2=2,VEC3=3,VEC4=4,MAT4=16)
def pack(name):
 src=f'{SRC}models/{name}.glb.gz'
 if os.path.exists(src):raw=gzip.decompress(open(src,'rb').read())
 else:src=f'{LIVE}{name}.glb';raw=open(src,'rb').read()   # a growth stage the review town never showed: same atlas, so the R18 paint fits it
 n=struct.unpack('<I',raw[12:16])[0];g=json.loads(raw[20:20+n]);B=raw[28+n:]
 def read(i):
  a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];c=NC[a['type']];T=np.dtype(CT[a['componentType']]);o=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride',0)
  if st and st!=T.itemsize*c:return np.stack([np.frombuffer(B,T,c,o+k*st) for k in range(a['count'])])
  return np.frombuffer(B,T,a['count']*c,o).reshape(a['count'],c)
 use={}
 for m in g['meshes']:
  for p in m['primitives']:
   if 'indices' in p:use[p['indices']]='INDEX'
   for k,i in p['attributes'].items():use[i]=k
 sp=src.split('.glb')[0]+'.site.json';site=json.load(open(sp)) if os.path.exists(sp) else {}
 metres=any('foliage' in m['name'] for m in g['materials']) or any(o['type']=='cloth' for o in site.get('fx',[]))
 lo=hi=None
 if not metres:
  P=np.vstack([read(p['attributes']['POSITION']) for m in g['meshes'] for p in m['primitives']]).astype(np.float64);lo,hi=P.min(0),P.max(0);step=float((hi-lo).max())/65534;mid=(lo+hi)/2
 out=bytearray();views=[]
 def put(b,target=None,stride=None):
  while len(out)%4:out.append(0)
  v=dict(buffer=0,byteOffset=len(out),byteLength=len(b));out.extend(b)
  if target:v['target']=target
  if stride:v['byteStride']=stride
  views.append(v);return len(views)-1
 for i,a in enumerate(g['accessors']):
  d=read(i);k=use.get(i,'');nm=False;stride=None
  if k=='INDEX':d=d.astype(np.uint16 if d.max()<65535 else np.uint32);bv=put(d.tobytes(),34963)
  else:
   if k=='POSITION' and not metres:
    d=np.round((d.astype(np.float64)-mid)/step).astype(np.int16);a['min']=d.min(0).tolist();a['max']=d.max(0).tolist();d=np.hstack([d,np.zeros((len(d),1),np.int16)]);stride=8
   elif k=='POSITION':d=(np.round(d.astype(np.float64)*2000)/2000).astype(np.float32);a['min']=d.min(0).tolist();a['max']=d.max(0).tolist()
   elif k=='NORMAL' and d.dtype==np.float32:d=np.round(np.clip(d,-1,1)*127).astype(np.int8);d=np.hstack([d,np.zeros((len(d),1),np.int8)]);nm=True;stride=4
   elif k.startswith('TEXCOORD') and d.dtype==np.float32 and d.min()>=0 and d.max()<=1:d=np.round(d*65535).astype(np.uint16);nm=True
   elif k.startswith('COLOR') and d.dtype!=np.uint8:
    f=d/65535 if d.dtype==np.uint16 else d
    if f.max()<=1:
     d=np.round(np.clip(f,0,1)*255).astype(np.uint8);nm=True
     if d.shape[1]==3:d=np.hstack([d,np.full((len(d),1),255,np.uint8)]);a['type']='VEC4'
   bv=put(d.tobytes(),34962,stride)
   if nm:a['normalized']=True
   if k not in('POSITION',):a.pop('min',None);a.pop('max',None)
  a['componentType']={v:k for k,v in CT.items()}[d.dtype.type];a['bufferView']=bv;a.pop('byteOffset',None)
 for m in g['materials']:
  for k in('normalTexture','occlusionTexture','emissiveTexture'):m.pop(k,None)
  for k in('baseColorTexture','metallicRoughnessTexture'):m.get('pbrMetallicRoughness',{}).pop(k,None)
 for k in('images','textures','samplers'):g.pop(k,None)
 if not metres:
  for o in g['nodes']:
   if 'mesh' in o:assert not {'matrix','scale','rotation','translation'}&set(o),name;o['scale']=[step]*3;o['translation']=mid.tolist()
 g['bufferViews']=views;ext=set(g.get('extensionsUsed',[]))|{'KHR_mesh_quantization'};g['extensionsUsed']=sorted(ext);g['extensionsRequired']=sorted(set(g.get('extensionsRequired',[]))|{'KHR_mesh_quantization'})
 while len(out)%4:out.append(0)
 g['buffers']=[dict(byteLength=len(out))];j=json.dumps(g,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
 b=struct.pack('<III',0x46546C67,2,28+len(j)+len(out))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(out),0x004E4942)+bytes(out)
 z=gzip.compress(b,9,mtime=0);open(f'{DST}{name}.glb.gz','wb').write(z)
 if site:json.dump(site,open(f'{DST}{name}.site.json','w'),separators=(',',':'),ensure_ascii=False)
 return name,os.path.getsize(src),len(z),len(raw),len(b)
if __name__=='__main__':
 os.makedirs(DST+'r18-atlas',exist_ok=True);names=set()
 for st in('wild','repaired'):
  L=json.load(open(f'{ROOT}/art-production/fernvale-r18d-layout-farm-{st}.json'))
  names|={o['model'] for k in('buildings','props','trees') for o in L[k] if o.get('model')}
  json.dump(L,open(f'{ROOT}/js/town3d/layouts/fernvale-r18-{st}.json','w'),separators=(',',':'),ensure_ascii=False)
 names|={'plant-bush','plant-bush-flowers',*CROPS};todo=[n for n in sys.argv[1:]] or sorted(names)
 if not sys.argv[1:]:   # newer than the review town since 25 Dec 2026: trees (trees.py) and plants (tools/buildings/flora-r20)
  sys.path.insert(0,ROOT+'/tools/buildings/flora-r20');from species import SPECIES;from pots import PIECES;SPECIES.update(PIECES);todo=[n for n in todo if n not in SPECIES and not n.startswith('tree-')]
 with ProcessPoolExecutor() as ex:R=list(ex.map(pack,todo))
 t=[sum(r[i] for r in R)/1e6 for i in(1,2,3,4)];print(len(R),'models · gz %.1f → %.1f MB · unpacked %.1f → %.1f MB'%tuple(t))
 if 'AGRENOR_MODELS' not in os.environ:   # foliage.webp is made by tools/buildings/foliage-r20/atlas.py since 25 Dec 2026, not from the review's picture
  for n,q in(('glow',92),('paint',93),('relief',95),('roughness',90)):Image.open(f'{SRC}r18-atlas/{n}.png').save(DST+f'r18-atlas/{n}.webp',quality=q,method=6,alpha_quality=100,exact=True)
