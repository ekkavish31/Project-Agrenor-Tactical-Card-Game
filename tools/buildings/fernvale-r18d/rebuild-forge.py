"""Build the R20 forge group and write GLB/site pairs:  python3 tools/buildings/fernvale-r18d/rebuild-forge.py [-o out folder] [body|<prop> …]
  body   only a source for claypieces.py: the low setting keeps the R18 forge, so write it to a folder of its own (default /tmp/forge-r20)
  props  forge-anvil forge-bench forge-quench forge-grindstone forge-coal forge-weapons, collision as in the game's site.json
Then: CLAY_SRC=<out> python3 tools/buildings/clay/claypieces.py assets/village-town/3d-clay2 building-forge-fv forge-anvil …
The low setting needs the props too: copy them to r18d-review/models and run publish.py <props>."""
import sys,os,subprocess,tempfile,shutil,importlib.util
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
HERE=Path(__file__).resolve().parent;s=importlib.util.spec_from_file_location('town',HERE/'rebuild-town.py');T=importlib.util.module_from_spec(s);s.loader.exec_module(T)
PROPS=['forge-'+k for k in 'anvil bench quench grindstone coal weapons'.split()]
a=sys.argv[1:];out=Path('/tmp/forge-r20')
if a[:1]==['-o']:out=Path(a[1]);a=a[2:]
out.mkdir(parents=True,exist_ok=True);work=Path(tempfile.mkdtemp())
for f in('paint','glow','relief','roughness'):shutil.copy(T.A/f'r18d-review/r18-atlas/{f}.png',work)
subprocess.run(['g++','-O3','-fPIC','-shared',str(HERE/'builders/ao.cpp'),'-o',str(work/'ao.so')],check=True)
def build(n):
 q=subprocess.run([sys.executable,str(HERE/'builders/forge_r20.py'),n],cwd=work,env={**os.environ,'AGRENOR_ATLAS':'/r18-atlas','AGRENOR_CLAY':'2','OMP_NUM_THREADS':'1','PYTHONHASHSEED':'0'},capture_output=True,text=True)
 if q.returncode:return n+': FAILED '+q.stderr[-1500:]
 return T.finish('building-forge-fv' if n=='body' else n,(work/('forge-body.glb' if n=='body' else n+'.glb')).read_bytes(),out,'R20 forge')
with ThreadPoolExecutor(4) as p:res=list(p.map(build,a or ['body',*PROPS]))
print('\n'.join(res));shutil.rmtree(work);sys.exit(any('FAILED' in r or 'DIFFERS' in r for r in res))
