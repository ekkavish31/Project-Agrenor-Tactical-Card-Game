"""Publish the low-setting model (and fallback) of buildings that exist only as R20 clay: the R20 source without clay, on the atlas
that the other models of village-town/3d use.
  python3 tools/buildings/fernvale-r18d/rebuild-town.py -o /tmp/low <models>     (without AGRENOR_CLAY)
  python3 tools/town/publish-realm-low.py /tmp/low <models>"""
import gzip, json, struct, sys
from pathlib import Path
OUT = Path(__file__).resolve().parents[2] / 'assets/village-town/3d'
src = Path(sys.argv[1])
for n in sys.argv[2:]:
    d = gzip.decompress((src / (n + '.glb.gz')).read_bytes())
    k = struct.unpack_from('<I', d, 12)[0]
    j, body = json.loads(d[20:20 + k]), d[20 + k:]
    j['images'] = [{'uri': 'agrenor-atlas-v1/' + f + '.png'} for f in ('paint', 'glow', 'relief')]   # that atlas has no roughness picture
    j['textures'] = [{'source': i} for i in range(3)]
    for m in j['materials']:
        m['pbrMetallicRoughness'].pop('metallicRoughnessTexture', None)
    s = json.dumps(j, separators=(',', ':'), ensure_ascii=False).encode()
    s += b' ' * (-len(s) % 4)
    g = struct.pack('<4sIIII', b'glTF', 2, 20 + len(s) + len(body), len(s), 0x4e4f534a) + s + body
    (OUT / (n + '.glb.gz')).write_bytes(gzip.compress(g, 9, mtime=0))
    print(n, len(g))
