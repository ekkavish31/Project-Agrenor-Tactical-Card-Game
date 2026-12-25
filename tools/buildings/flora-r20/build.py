"""Builds the R20 plants:  python3 tools/buildings/flora-r20/build.py [model …]   → assets/village-town/3d-r18/<model>.glb.gz + .site.json
Then: node tools/town/list-r18-models.cjs. A model that exists already keeps its site.json (name, collision)."""
import sys, os, json, zlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit
from species import SPECIES
from pots import PIECES; SPECIES.update(PIECES)   # plants of the pots and beds, hedges, the older plant-… models
from concurrent.futures import ProcessPoolExecutor
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../assets/village-town/3d-r18/')
def build(name):
    kit.rnd.seed(zlib.crc32(name.encode())); p = kit.Plant(); SPECIES[name](p); lo, hi = p.save(OUT + name + '.glb.gz', name); site = OUT + name + '.site.json'
    if not os.path.exists(site): json.dump(dict(version=1, axes='GLB XZ ground, Y up. Gameplay local (u,v,h) maps to GLB (u,h,-v).', blocks=[], floors=[], doors=[], name='Plant · ' + name.replace('flora-', '')), open(site, 'w'), ensure_ascii=False)
    return f'{name:24} {p.tris():6} tris  {os.path.getsize(OUT + name + ".glb.gz") // 1024:4} KB  w {hi[0] - lo[0]:.2f} h {hi[1]:.2f}'
if __name__ == '__main__':
    with ProcessPoolExecutor(3) as ex: [print(r) for r in ex.map(build, sys.argv[1:] or SPECIES)]
