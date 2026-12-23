"""Lay the smith's yard of Fernvale in the three R18 layouts (23 Dec 2026, R20 forge): the tools stand where the smith uses them and the
yard in front stays open. Run once per fresh layout; running it again changes nothing.   python3 forge-yard.py  → then publish.py"""
import json
from pathlib import Path
ART=Path(__file__).resolve().parents[3]/'art-production';OF='building-forge-fv'
# metres from the forge (x east, z south to the road)
NEW=[('forge-anvil',6.6,1.8,.35),('forge-bench',7.75,.47,0),('forge-quench',6.05,.50,0),('forge-coal',10.35,.95,0),('forge-grindstone',7.4,5.4,.5),('forge-weapons',2.35,4.88,0)]
MOVE=[('street-woodpile',(2.21,9.12),(-5.15,5.30,1.571)),('hero-sack',(2.12,6.02),(3.72,4.98,-1.571))]
DROP=[('street-woodpile',(4.62,7.32))]
for n in ('','-farm-wild','-farm-repaired'):
 f=ART/f'fernvale-r18d-layout{n}.json';s=f.read_text();L=json.loads(s);b=next(b for b in L['buildings'] if b['model']==OF);bi=L['buildings'].index(b)
 at=lambda p,m,q:p['model']==m and p.get('of')==OF and abs(p['x']-b['x']-q[0])<.05 and abs(p['z']-b['z']-q[1])<.05
 L['props']=[p for p in L['props'] if not any(at(p,m,q) for m,q in DROP) and not (p['model'].startswith('forge-') and p.get('of')==OF)]
 for p in L['props']:
  for m,q,(x,z,r) in MOVE:
   if at(p,m,q):p.update(x=round(b['x']+x,2),z=round(b['z']+z,2),rot=r)
 L['props']+=[dict(model=m,x=round(b['x']+x,2),z=round(b['z']+z,2),rot=r,of=OF,bi=bi) for m,x,z,r in NEW]
 f.write_text(json.dumps(L,separators=(',',':') if ', ' not in s[:200] else None,ensure_ascii=False));print(f.name,len(L['props']))
