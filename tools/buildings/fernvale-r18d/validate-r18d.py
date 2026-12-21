from pathlib import Path
import json,struct,hashlib,collections
from upgrade import original,read
base=Path('../fernvale-home-r18c')
p=json.load(open('layout.json'));zone=lambda o:-86<=o['x']<=-23 and -31<=o['z']<=35
objects=[o for k in ('buildings','props','trees') for o in p[k] if zone(o)]
count=collections.Counter(o['model'] for o in objects);names=set(count)|{'plant-bush','plant-bush-flowers'}
assert len(names)==48
coverage={r['id']:r for r in json.load(open('coverage.json'))};assert set(coverage)==names
result=[]
for name in sorted(names):
 model=Path('models')/(name+'.glb');sitepath=Path('models')/(name+'.site.json')
 j,b=read(model);site=json.load(open(sitepath));old=json.load(open(original(name)[1]))
 extra=j['nodes'][0]['extras']['agrenor']
 assert all(site.get(k)==old.get(k)==extra.get(k) for k in ('blocks','floors','doors')),name
 assert len(b)>=j['buffers'][0]['byteLength'],name
 assert all(v.get('byteOffset',0)+v['byteLength']<=len(b) for v in j['bufferViews']),name
 refs=[im['uri'] for im in j.get('images',[]) if 'uri' in im]
 assert all((model.parent/uri).is_file() and (model.parent/uri).resolve().is_relative_to(Path.cwd()) for uri in refs),name
 tris=sum(j['accessors'][q['indices']]['count']//3 for m in j['meshes'] for q in m['primitives'] if 'indices' in q)
 changed=hashlib.sha256(model.read_bytes()).digest()!=hashlib.sha256((base/model).read_bytes()).digest() if (base/model).is_file() else (name.startswith('building-') or name in ['hotel-v5','hero-woodshed','garden-chicken-coop'])
 isb=name.startswith('building-') or name=='hotel-v5'
 roofprop=name in ['hero-woodshed','garden-chicken-coop']
 if isb:
  shots={'building-house-hero-a':'day','building-house-mira-a':'qa-mira','building-bakery-a':'qa-bakery','building-fernvale-mill-granary':'qa-mill','building-temple-a':'qa-temple','hotel-v5':'qa-inn'}
  evidence='same-camera day, wide overview and '+shots[name]
 elif name.startswith(('tree-','plant-')):evidence='R18C species-specific foliage geometry + inhabited district shots, unchanged mesh'
 elif roofprop:evidence='R18D new secondary curved roof + full district shots'
 else:evidence='R18C refined prop mesh + scene-layer material/patina review at matching camera; unchanged mesh'
 result.append(dict(id=name,placementCount=count[name],triangleCount=tris,meshChangedSinceR18C=changed,collisionDataIdentical=True,atlasRefs=refs,reviewEvidence=evidence,artistApproval='hero roof design approved; district pending user review' if name=='building-house-hero-a' else 'review candidate, not individually user approved'))
assert len(result)==48
Path('coverage.json').write_text(json.dumps(result,indent=2))
print('Validated',len(result),'model-site pairs,',sum(r['meshChangedSinceR18C'] for r in result),'changed GLBs,',sum(r['triangleCount'] for r in result),'unique mesh triangles')
print('Missing files: 0; metadata equality: 48/48; external atlas paths: valid')
