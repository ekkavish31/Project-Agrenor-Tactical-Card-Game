"""Extract the three embedded V5 textures and compile the local AO helper in the working directory."""
from pathlib import Path
import struct,json,sys,subprocess
g=Path(sys.argv[1]).read_bytes()
assert g[:4]==b'glTF'
n=struct.unpack_from('<I',g,12)[0]
doc=json.loads(g[20:20+n])
for name,img in zip(['paint','glow','relief'],doc['images']):
 view=doc['bufferViews'][img['bufferView']]
 start=28+n+view.get('byteOffset',0)
 content=g[start:start+view['byteLength']]
 assert content.startswith(b'\x89PNG')
 Path(name+'.png').write_bytes(content)
subprocess.run(['g++','-O3','-fPIC','-shared',str(Path(__file__).with_name('ao.cpp')),'-o','ao.so'],check=True)
