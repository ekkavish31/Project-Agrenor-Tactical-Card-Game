"""R20 buildings of the realms outside Talchor (approved masters: docs/ART-MASTER-REALMS-TH.md; the five sample houses approved 24 Dec 2026).
A model that replaces an older one keeps its plan, door and collision, so the towns' baked plans stay valid.
  AGRENOR_CLAY=2 python3 tools/buildings/fernvale-r18d/rebuild-town.py -o /tmp/r20 building-nul-granite …"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import importlib,agrenor_parts as ap
def module(n):
 """nul-granite → realm_nul; inn-nulasa, market-haven … → the town's realm; scape-nul-belltower, forge-…, council-palasa → its town pieces (town_nul)"""
 if n.startswith('scape-'):return importlib.import_module('town_'+n.split('-')[1])
 t=n.split('-');k=t[0] if t[0] in ('nul','nir','nol','ura','pal') else {'nulasa':'nul','nirasa':'nir','nolasa':'nol','palasa':'ura','vinehollow':'ura','haven':'pal'}[t[-1]]
 m=importlib.import_module(('town_' if t[0] in ('forge','council') else 'realm_')+k)
 return m if hasattr(m,n.replace('-','_')) else importlib.import_module('homes_'+k)   # the wider choice of homes (24 Dec 2026): own shape, paint, roof tone, trade
if __name__=='__main__':
 n=sys.argv[1];m=module(n);f=getattr(m,(n.split('-',2)[2] if n.startswith('scape-') else n).replace('-','_'));f();ap.emit('Kit-'+n,(f.__doc__ or n).strip().split('\n')[0])
