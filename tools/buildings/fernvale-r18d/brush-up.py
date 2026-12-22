"""Light brush-up of the first R18 buildings: the ridge caps were a much brighter orange than anything else in town; re-tints them to the
fired clay of the later models. Reads the committed model from the assets repository, so running it twice is safe."""
import gzip,json,struct,subprocess,os,numpy as np
ROOT=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..'));A=os.path.realpath(ROOT+'/assets')
lin=lambda h:np.array([(v/255/12.92 if v/255<=.04045 else ((v/255+.055)/1.055)**2.4) for v in bytes.fromhex(h)])
OLD='c3592b d06735 e17c41'.split();NEW='9c5738 aa6040 b66a40'.split()
for n in('building-house-mira-a','building-bakery-a','building-fernvale-mill-granary','hotel-v5'):
 rel='village-town/r18d-review/models/%s.glb.gz'%n;d=bytearray(gzip.decompress(subprocess.run(['git','-C',A,'show','HEAD:'+rel],capture_output=True,check=True).stdout))
 k=struct.unpack('<I',d[12:16])[0];J=json.loads(d[20:20+k]);tot=0
 for m in J['meshes']:
  for p in m['primitives']:
   if 'COLOR_0' not in p['attributes']:continue
   a=J['accessors'][p['attributes']['COLOR_0']];v=J['bufferViews'][a['bufferView']];o=28+k+v.get('byteOffset',0)+a.get('byteOffset',0);assert a['componentType']==5121 and a['type']=='VEC4'
   c=np.frombuffer(d,np.uint8,a['count']*4,o).reshape(-1,4).copy();f=c[:,:3].astype(float);L=np.linalg.norm(f,axis=1).clip(1)
   for x,y in zip(OLD,NEW):
    x,y=lin(x),lin(y);s=((f/L[:,None])@(x/np.linalg.norm(x))>.9992)&(L>25);c[s,:3]=(f[s]*(y/x)).clip(0,255);tot+=int(s.sum());L[s]=1e9
   d[o:o+a['count']*4]=c.tobytes()
 open(A+'/'+rel,'wb').write(gzip.compress(bytes(d),9));print(n,tot,'vertices re-tinted')
