"""Build the inside-map models (market hall and everything in it) as R18 GLB/site pairs with smooth normals.
  python3 tools/buildings/fernvale-r18d/inside-build.py [-o out folder] [part … or 'home-tom-*']      (repo root, assets/ checked out)
Parts: the PARTS tables of builders/inside_market.py + inside_hall.py, inside_forge.py, inside_home.py, inside_guild.py, inside_inn.py, inside_temple.py, inside_shop.py, inside_bakery.py, inside_healer.py; the villagers' homes (home-<owner>-…) come from inside_house.py --list. Default output assets/village-town/inside-r18/."""
import sys,os,json,struct,gzip,subprocess,tempfile,shutil,re
from fnmatch import fnmatch
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import numpy as np
HERE=Path(__file__).resolve().parent;ROOT=HERE.parents[2];A=ROOT/'assets/village-town'
def normals(v,f,crease=50):
 """per-corner normals: faces that meet at less than `crease` degrees share a smooth one"""
 a,b,c=v[f[:,0]],v[f[:,1]],v[f[:,2]];fn=np.cross(b-a,c-a);ar=np.linalg.norm(fn,axis=1);un=fn/np.maximum(ar,1e-12)[:,None]
 vf=np.zeros(len(v),int);vn=np.zeros_like(v)
 for k in range(3):np.add.at(vn,f[:,k],fn)
 l=np.linalg.norm(vn,axis=1);vn/=np.maximum(l,1e-12)[:,None]          # every face owns its vertices: this is the (area weighted) polygon normal
 w=np.maximum(l,1e-9)
 key=np.round(v*2000).astype(np.int64);_,g=np.unique(key,axis=0,return_inverse=True);g=g.ravel();o=np.argsort(g,kind='stable');gs=g[o]
 st=np.r_[0,np.flatnonzero(np.diff(gs))+1];n=np.diff(np.r_[st,len(gs)]);out=vn*w[:,None];cs=np.cos(np.radians(crease))
 pos=np.arange(len(gs))-np.repeat(st,n);first=np.repeat(st,n);cnt=np.repeat(n,n)
 for s in range(1,int(min(n.max(),40))):
  m=cnt>s;i=o[m];j=o[first[m]+(pos[m]+s)%cnt[m]];ok=(vn[i]*vn[j]).sum(1)>cs;np.add.at(out,i[ok],vn[j[ok]]*w[j[ok],None])
 return out/np.maximum(np.linalg.norm(out,axis=1),1e-12)[:,None]
def finish(n,b,out):
 k=struct.unpack_from('<I',b,12)[0];j=json.loads(b[20:20+k]);d=b[28+k:];p=j['meshes'][0]['primitives'][0];ac=j['accessors'];bv=j['bufferViews']
 raw=lambda i:d[bv[ac[i]['bufferView']].get('byteOffset',0)+ac[i].get('byteOffset',0):]
 nv=ac[p['attributes']['POSITION']]['count'];ni=ac[p['indices']]['count'];v=np.frombuffer(raw(p['attributes']['POSITION']),'<f4',nv*3).reshape(-1,3).astype('f8');f=np.frombuffer(raw(p['indices']),'<u4',ni).reshape(-1,3)
 nm=np.zeros((nv,4),'i1');nm[:,:3]=np.round(normals(v,f)*127)
 for im in j['images']:
  if 'uri' in im:im['uri']='../3d-r18/r18-atlas/'+Path(im['uri']).stem+'.webp'
  else:q=bv.pop(im.pop('bufferView'));im.pop('mimeType',None);im['uri']='../3d-r18/r18-atlas/roughness.webp';d=d[:q['byteOffset']]
 d+=bytes(-len(d)%4);bv.append(dict(buffer=0,byteOffset=len(d),byteLength=nv*4,byteStride=4));ac.append(dict(bufferView=len(bv)-1,componentType=5120,normalized=True,count=nv,type='VEC3'));p['attributes']['NORMAL']=len(ac)-1;d+=nm.tobytes()
 j['extensionsUsed']=j['extensionsRequired']=['KHR_mesh_quantization']
 j['buffers'][0]['byteLength']=len(d);j['asset']['generator']='Agrenor R18 inside maps';site=j['nodes'][0]['extras']['agrenor']
 s=json.dumps(j,separators=(',',':'),ensure_ascii=False).encode();s+=b' '*(-len(s)%4)
 g=struct.pack('<4sIIII',b'glTF',2,28+len(s)+len(d),len(s),0x4e4f534a)+s+struct.pack('<II',len(d),0x004e4942)+d
 (out/(n+'.glb.gz')).write_bytes(gzip.compress(g,7,mtime=0));(out/(n+'.site.json')).write_text(json.dumps(site,ensure_ascii=False,indent=1))
 return f"{n}: {ni//3} tris, {(out/(n+'.glb.gz')).stat().st_size//1024} KB, size {np.round(v.max(0)-v.min(0),2).tolist()}"
def main():
 a=sys.argv[1:];out=A/'inside-r18'
 if a[:1]==['-o']:out=Path(a[1]);a=a[2:]
 out.mkdir(parents=True,exist_ok=True);work=Path(tempfile.mkdtemp())
 for f in('paint','glow','relief','roughness'):shutil.copy(A/f'r18d-review/r18-atlas/{f}.png',work)
 subprocess.run(['g++','-O3','-fPIC','-shared',str(HERE/'builders/ao.cpp'),'-o',str(work/'ao.so')],check=True)
 file={m:('inside_market' if f=='inside_hall' else f) for f in('inside_market','inside_hall','inside_forge','inside_home','inside_guild','inside_inn','inside_temple','inside_shop','inside_bakery','inside_healer') if (HERE/f'builders/{f}.py').exists() for m in re.findall(r"'([a-z][a-z-]+)':(?:lambda|[a-z_]+)",(HERE/f'builders/{f}.py').read_text().split('PARTS={')[1])}   # part → the builder that is run for it
 q=subprocess.run([sys.executable,str(HERE/'builders/inside_house.py'),'--list'],cwd=work,env={**os.environ,'AGRENOR_ATLAS':'/r18-atlas'},capture_output=True,text=True,check=True);file.update((m,'inside_house') for m in q.stdout.split() if m.startswith('home-'))
 names=[n for x in a for n in (file if '*' in x else [x]) if fnmatch(n,x)] or list(file)
 def build(n):
  q=subprocess.run([sys.executable,str(HERE/f'builders/{file[n]}.py'),n],cwd=work,env={**os.environ,'AGRENOR_ATLAS':'/r18-atlas','OMP_NUM_THREADS':'1','PYTHONHASHSEED':'0'},capture_output=True,text=True);g=work/f'inside-{n}.glb'
  if q.returncode or not g.exists():return n+': FAILED '+q.stderr[-900:]
  return finish('inside-'+n,g.read_bytes(),out)
 with ThreadPoolExecutor(4) as p:r=list(p.map(build,names))
 print('\n'.join(r));shutil.rmtree(work);sys.exit(any('FAILED' in x for x in r))
if __name__=='__main__':main()
