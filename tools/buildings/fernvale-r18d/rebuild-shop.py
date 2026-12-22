"""Build the item shop group (body + 5 yard props) at R18 and write GLB/site pairs next to the R18D review models.
  python3 tools/buildings/fernvale-r18d/rebuild-shop.py [out folder] [part …]      (repo root, assets/ checked out)
Collision blocks, floors and doors must equal the game's current ones; the shared atlas stays external (roughness too)."""
import sys,os,json,struct,gzip,subprocess,tempfile,shutil
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
HERE=Path(__file__).resolve().parent;ROOT=HERE.parents[2];A=ROOT/'assets/village-town'
OUT=Path(sys.argv[1]) if len(sys.argv)>1 else A/'r18d-review/models'
IDS={'shop':'building-shop-fv','display-table':'shop-display-table','goods-crate':'shop-goods-crate','flower-barrel':'shop-flower-barrel','basket':'shop-basket','barrels':'shop-barrels'}
parts=sys.argv[2:] or list(IDS)
work=Path(tempfile.mkdtemp())
for f in ('paint','glow','relief','roughness'):shutil.copy(A/f'r18d-review/r18-atlas/{f}.png',work)
subprocess.run(['g++','-O3','-fPIC','-shared',str(HERE/'builders/ao.cpp'),'-o',str(work/'ao.so')],check=True)
def build(part):
 n=IDS[part]
 q=subprocess.run([sys.executable,str(HERE/'builders/item_shop_r18.py'),part],cwd=work,env={**os.environ,'AGRENOR_ATLAS':'/r18-atlas','OMP_NUM_THREADS':'1'},capture_output=True,text=True)
 if q.returncode:return n+' FAILED\n'+q.stderr[-1500:]
 b=(work/(n+'.glb')).read_bytes();k=struct.unpack_from('<I',b,12)[0];j=json.loads(b[20:20+k]);d=b[28+k:]
 old=json.load(open(A/f'3d/{n}.site.json'));new=j['nodes'][0]['extras']['agrenor']
 bad=[key for key in ('blocks','floors','doors') if json.dumps(old.get(key))!=json.dumps(new.get(key))]
 site={**old,'fx':new.get('fx',old.get('fx',[]))} if old.get('fx') or new.get('fx') else old
 j['nodes'][0]['extras'].update(agrenor=site,r18MasterArt={'tier':'R18','pass':'item shop trial group'})
 for im in j['images']:   # shared atlas by path; the emitted copy of roughness.png is dropped from the buffer
  if 'uri' in im:im['uri']='../r18-atlas/'+Path(im['uri']).name
  else:
   v=j['bufferViews'].pop(im.pop('bufferView'));im.pop('mimeType',None);im['uri']='../r18-atlas/roughness.png';d=d[:v['byteOffset']]
 j['buffers'][0]['byteLength']=len(d);j['asset']['generator']='Agrenor R18 complete district'
 s=json.dumps(j,separators=(',',':'),ensure_ascii=False).encode();s+=b' '*(-len(s)%4)
 glb=struct.pack('<4sIIII',b'glTF',2,28+len(s)+len(d),len(s),0x4e4f534a)+s+struct.pack('<II',len(d),0x004e4942)+d
 (OUT/(n+'.glb.gz')).write_bytes(gzip.compress(glb,9,mtime=0));(OUT/(n+'.site.json')).write_text(json.dumps(site,ensure_ascii=False,indent=2))
 t=sum(j['accessors'][p['indices']]['count']//3 for m in j['meshes'] for p in m['primitives'])
 return f"{n}: {t} tris, {(OUT/(n+'.glb.gz')).stat().st_size//1024} KB, collision "+('SAME' if not bad else 'DIFFERS '+str(bad))
with ThreadPoolExecutor(4) as pool:
 res=list(pool.map(build,parts))
print('\n'.join(res));shutil.rmtree(work)
sys.exit(any('FAILED' in r or 'DIFFERS' in r for r in res))
