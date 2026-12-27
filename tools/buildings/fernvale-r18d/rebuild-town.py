"""Build every Fernvale model that is not R18 yet on the R18 parts and write GLB/site pairs next to the R18D review models.
  python3 tools/buildings/fernvale-r18d/rebuild-town.py [-o out folder] [model id …]     (repo root, assets/ checked out)
R20 sources for the clay models: AGRENOR_CLAY=2 python3 …/rebuild-town.py -o /tmp/r20 <buildings> (builders/r20.py), then CLAY_SRC=/tmp/r20 …/clay/claypieces.py.
The model list is the game's own plan (art-production/fernvale-r18d-layout.json). Collision blocks, floors and doors are compared
with the game's site.json; the game's values are always the ones written, so walking stays as it is."""
import sys,os,json,struct,gzip,subprocess,tempfile,shutil
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
HERE=Path(__file__).resolve().parent;ROOT=HERE.parents[2];A=ROOT/'assets/village-town'
KIT={'garden':'garden','street':'street','wall':'walls','trade':'trade','gov':'gov','war':'war','hero':'hero_house','mira':'mira_house','market':'market','decor':'decor3','kit':'kit'}
SPECIAL={'hotel-v5':('hotel-r18','','Hotel-v5'),'building-house-hero-a':('hero_house','house','Hero-house'),'guild-v1':('guild','fernvale','Guild-v1'),'building-forge-fv':('forge','fernvale','Forge-fernvale'),'building-market-fv':('market_hall','fernvale','Market-fernvale'),
 'building-healer-fv':('healer','fernvale','Healer-fernvale'),'building-temple-a':('temple_r18','','Temple-r18'),'kit-street-lamp':('plaza_r18','street-lamp','street-lamp'),'plaza-tree-ring':('plaza_r18','plaza-tree-ring','plaza-tree-ring')}
SCULPTED='hero-sack kit-flour-sacks street-hay-bales kit-display-table kit-anvil-stand war-training-dummy trade-trade-chest wall-fence-wood-post wall-fence-picket-post wall-stone-wall-low-post hero-lean-to hero-awning kit-sign-forge kit-sign-healer kit-sign-market'.split()
SPECIAL.update({n:('decor_r18',n,n) for n in SCULPTED})
FARM=['farm-'+k for k in 'barn barn-ruin coop coop-ruin pond gate fence-broken-a fence-broken-b stump boulder rocks branches log bin compost trough bramble weeds snag'.split()]
SPECIAL.update({n:('farm_r18',n,n) for n in FARM})
SCAPE=['scape-'+k for k in 'pier pier-wide bridge-timber bridge-foot bridge-stone quay bollard retaining stairs rail rail-buffer crystals ore-scale bonfire log-seat beacon crane barge ferry washhouse slipway lilies'.split()]   # bridges, quays and town centres (23 Dec 2026)
SPECIAL.update({n:('scape_r20',n,n) for n in SCAPE})
# the other Talchor towns' own buildings (builders/talchor_towns.py): inn, shop, forge, healer, guild, market, temple, landmarks
TOWNS='brookmere willowshore deepcairn thornwatch northgate lakenhold'.split()
SPECIAL.update({'building-inn-'+t:('inn',t,'Inn-'+t) for t in TOWNS})
SPECIAL.update({'building-shop-'+t:('item_shops',t,'building-shop-'+t) for t in TOWNS if t!='northgate'})
SPECIAL.update({f'building-{k}-{t}':(b,t,f'{o}-{t}') for k,b,o,ts in (('forge','forge','Forge','deepcairn northgate lakenhold'),('healer','healer','Healer','northgate'),('guild','guild','Guild','thornwatch lakenhold'),
 ('market','market_hall','Market','lakenhold haven'),('temple','temples','Temple','lakenhold northgate')) for t in ts.split()})
SPECIAL.update({f'building-{m}':('towns3',a,'Town-'+a) for m,a in (('lakenhold-museum','museum'),('lakenhold-arcane-tower','arcane-tower'),('willowshore-ferry-shelter','ferry-shelter'))})
SPECIAL.update({'building-'+k:('regional_houses',k,'Kit-'+k) for k in ('tal-bay','tal-semi')})
# the master house of each realm outside Talchor (builders/realms_r20.py, docs/ART-MASTER-REALMS-TH.md)
REALM=('nul-granite nul-loghouse nul-porch nul-tall nul-house nir-balcony nir-clapboard nir-pilehouse nol-flat nol-courtyard nol-tilehouse '
 'ura-veranda ura-longhouse ura-twostorey ura-granary-home pal-narrow pal-warehouse-home pal-corner pal-merchant pal-captain pal-step').split()
REALM+=[f'{k}-{t}' for k in ('inn','shop','market','hall') for t in 'nulasa nirasa nolasa palasa vinehollow haven'.split() if (k,t)!=('market','vinehollow')]
SPECIAL.update({'building-'+k:('realms_r20',k,'Kit-'+k) for k in REALM})
# what the drawn plans outside Talchor needed new (24 Dec 2026, builders/town_*.py): town centres, landmarks, the forges with their hearths
TOWNPIECES=['scape-'+k for k in 'nul-belltower nul-granary nul-barracks nul-palacewing pal-signal pal-seasteps nir-tolltower nir-chain-inner nir-chain-brass nol-scales nol-gate nol-wagonshed ura-ricebarn ura-floodmark ura-raft ura-hotspring ura-shrine'.split()]
TOWNPIECES+=['scape-pal-'+k for k in 'anchor-monument hoist-frame marked-cases salt-bay brine-row auction-table harbour-desk physic-stall foreign-goods crest-stand dock-lamp'.split()]   # street goods of Haven (26 Dec 2026)
TOWNPIECES+=['scape-'+k for k in ('nul-fire-bowl nul-broth-stall nul-fur-stand nul-loaded-sledge nul-granite-lamp nul-hand-bell '
 'nir-toll-desk nir-boat-rack nir-buoy-tree nir-chain-heap nir-net-bench nir-lake-lamp '
 'nol-spice-table nol-rug-stand nol-water-jars nol-contract-post nol-wheel-stack nol-brick-lamp '
 'ura-wine-press ura-jar-row ura-rice-mats ura-fruit-stall ura-flood-drum ura-paper-lamp ').split()]   # and of the other four realms
TOWNPIECES+=['building-council-palasa']+['building-forge-'+t for t in 'nulasa nirasa nolasa palasa vinehollow haven'.split()]
SPECIAL.update({n:('realms_r20',n.replace('building-',''),'Kit-'+n.replace('building-','')) for n in TOWNPIECES})
# more homes per realm, each with its own silhouette, paint, roof tone and trade (24 Dec 2026, builders/homes_*.py)
HOMES=['building-'+k for k in ('nir-boathouse nir-twin nir-lookout nir-corner nir-netloft nir-captain nir-cottage '
 'nol-watch nol-weaver nol-stable nol-potter nol-terrace nol-gatehome ura-corner ura-perch ura-vintner ura-twin ura-cook nul-watch nul-trapper nul-elbow nul-twin pal-row pal-fisher pal-ropemaker pal-lookout '
 'pal-chandler pal-apothecary pal-broker pal-smokehouse nul-gallery nul-storehouse nul-ringer nir-row nir-sailloft nir-chandlery nol-arcade nol-dovecote nol-waterhouse ura-stilts ura-loom ura-tiered').split()]   # last two lines: 26 Dec 2026
SPECIAL.update({n:('realms_r20',n[9:],'Kit-'+n[9:]) for n in HOMES})
# small props, fences and city walls of the other towns (24 Dec 2026, builders/props_r20.py)
PROPS="""forge-anchor forge-buoy wall-city-wall garden-stone-planter market-haven-net-rack decor-laundry-line market-haven-lobster-pots market-haven-rope-coil market-palasa-pumpkins wall-palisade war-supply-crates shop-palasa-vine-arbour trade-fish-rack decor-rowboat market-nolasa-hay-bales forge-orepile mira-book-stack market-nolasa-caravan forge-wheels wall-city-wall-tower-round shop-haven-salt-barrels decor-canal-hand-pump forge-flag-nolasa war-brazier trade-goods-pallet decor-banner-pole mira-scroll-barrel kit-brazier decor-trail-bedroll-pack trade-crates-barrel war-army-tent wall-city-wall-tower trade-merchant-tent kit-statue forge-screen market-stall-cloth market-nolasa-trough shop-nolasa-spice-sacks trade-scales-table war-spear-stack market-haven-fish-crates wall-fence-wood-2 market-nulasa-sledge healer-willowshore-laundry-line street-town-gate-stone street-market-stall-red trade-sack-pile kit-ore-cart decor-festival-ribbon-pole
 market-palasa-sack-stack war-weapon-rack market-palasa-wine-barrels market-stall-goods wall-village-gate gov-sentry-box decor-trail-tent shop-nirasa-buoy-post wall-watchtower shop-vinehollow-barrel-cradle war-barricade war-ballista garden-pond-lilies market-nirasa-bales temple-lake-obelisk shop-nulasa-fur-sled decor-festival-pennant-line decor-trail-milestone shop-haven-rope-crates decor-trail-map-shelter market-palasa-veg-cart shop-palasa-amphora-rack market-barrel wall-fence-wood-gate mira-fence market-nirasa-cargo-net market-nulasa-firewood market-nulasa-fur-frame market-nolasa-spice-sacks trade-caravan-wagon market-orange-crate decor-trail-cairn trade-veg-stand
 decor-canal-waterwheel trade-stall-equipment trade-ore-trough healer-willowshore-wash-tub gov-boundary-stone decor-stepping-stones market-fruit-crate market-palasa-balance forge-trellis temple-frost-brazier temple-prayer-cairn gov-flagpole market-haven-rowboat decor-outdoor-stairs-ruin market-nirasa-hand-cart shop-willowshore-net-post shop-deepcairn-tool-rack trade-orders-board market-grain-sacks street-notice-board street-lamp-post market-nulasa-ingot-crates shop-nulasa-wind-screen
 kit-bread-oven kit-sign-bakery decor-canal-sluice-gate shop-brookmere-cloth-rack wall-fence-iron-gate wall-gatehouse healer-northgate-supply-sled healer-northgate-sign decor-canal-mooring-posts healer-willowshore-sign wall-gate-mine shop-deepcairn-oil-barrels forge-ingots gov-law-stele street-market-stall-blue trade-money-changer market-lakenhold-flower-stand market-lakenhold-crate-cart market-lakenhold-crest-board shop-lakenhold-display-cart temple-lake-pool market-nirasa-jar-rack healer-nirasa-water-jars wall-gate-forest shop-thornwatch-pelt-rack""".split()
PROPS+=' mira-planter garden-flower-box hero-flower-pot garden-raised-vegetable-bed kit-garden-bed kit-herb-pots shop-flower-barrel healer-fernvale-herb-planter'.split()   # what holds plants (25 Dec 2026), empty: flora-r20 fills it
SPECIAL.update({n:('props_r20',n,n) for n in PROPS})
SNOWY=[k+'-snow' for k in 'garden-stone-planter garden-crop-cabbage-4 garden-crop-herb-4 garden-crop-potato-4 garden-raised-vegetable-bed kit-garden-bed mira-planter garden-flower-box hero-flower-pot garden-flower-bed kit-flower-bed'.split()];SPECIAL.update({n:('props_r20',n,n) for n in SNOWY})
# garden walls and fences per realm (26 Dec 2026, builders/fences_r20.py)
FENCES=[f'scape-fence-{r}-{k}{p}' for r in 'nul nir nol ura pal'.split() for k in 'ab' for p in ('','-2','-1','-post','-gate')];SPECIAL.update({n:('fences_r20',n,n) for n in FENCES})
REDESIGNED={*SNOWY,*FENCES,'plaza-tree-ring',*FARM,*SCAPE,*TOWNPIECES,*HOMES}   # new pieces the game has no collision for yet
def job(n):
 if n in SPECIAL:return SPECIAL[n]
 if n.startswith('building-villager-'):return 'villager',n[9:],'Kit-'+n[9:]
 if n.startswith('building-'):return 'kit',n[9:],'Kit-'+n[9:]
 if n.startswith(('tree-','plant-')):return 'flora',n,n
 a,b=n.split('-',1);return KIT[a],b,n
def plan():
 L=json.load(open(ROOT/'art-production/fernvale-r18d-layout.json'));return sorted({o['model'] for k in('buildings','props','trees') for o in L[k]})
def old_site(n):return json.load(open(A/f'{n}/site.json' if n in('guild-v1','hotel-v5') else A/f'3d/{n}.site.json'))
def near(a,b):
 if isinstance(a,dict):return isinstance(b,dict) and a.keys()==b.keys() and all(near(a[k],b[k]) for k in a)
 if isinstance(a,list):return isinstance(b,list) and len(a)==len(b) and all(near(x,y) for x,y in zip(a,b))
 return abs(a-b)<.012 if isinstance(a,(int,float)) and isinstance(b,(int,float)) else a==b
def finish(n,b,out,note):
 k=struct.unpack_from('<I',b,12)[0];j=json.loads(b[20:20+k]);d=b[28+k:]
 old={} if n in REDESIGNED else old_site(n);new=j['nodes'][0]['extras']['agrenor']
 bad=[] if n in REDESIGNED else [q for q in('blocks','floors','doors') if not near(old.get(q) or [],new.get(q) or [])]
 site=new if n in REDESIGNED else ({**old,'fx':new.get('fx') or old['fx']} if old.get('fx') or new.get('fx') else old)
 if new.get('fx'):site['fx']=new['fx']
 j['nodes'][0]['extras'].update(agrenor=site,r18MasterArt={'tier':'R18','pass':note})
 if n=='hotel-v5':   # an older emit(): its pictures are inside the file, after the geometry
  first=min(im['bufferView'] for im in j['images'] if 'bufferView' in im);d=d[:j['bufferViews'][first]['byteOffset']];j['bufferViews']=j['bufferViews'][:first];j['images']=[{'uri':f+'.png'} for f in('paint','glow','relief')]
 for im in j['images']:
  if 'uri' in im:im['uri']='../r18-atlas/'+Path(im['uri']).name
  else:v=j['bufferViews'].pop(im.pop('bufferView'));im.pop('mimeType',None);im['uri']='../r18-atlas/roughness.png';d=d[:v['byteOffset']]
 j['buffers'][0]['byteLength']=len(d);j['asset']['generator']='Agrenor R18 complete district'
 s=json.dumps(j,separators=(',',':'),ensure_ascii=False).encode();s+=b' '*(-len(s)%4)
 g=struct.pack('<4sIIII',b'glTF',2,28+len(s)+len(d),len(s),0x4e4f534a)+s+struct.pack('<II',len(d),0x004e4942)+d
 (out/(n+'.glb.gz')).write_bytes(gzip.compress(g,9,mtime=0));(out/(n+'.site.json')).write_text(json.dumps(site,ensure_ascii=False,indent=2))
 t=sum(j['accessors'][p['indices']]['count']//3 for m in j['meshes'] for p in m['primitives'])
 return f"{n}: {t} tris, {(out/(n+'.glb.gz')).stat().st_size//1024} KB, collision "+('REDESIGNED' if n in REDESIGNED else 'SAME' if not bad else 'DIFFERS '+' '.join(bad))
def main():
 a=sys.argv[1:];out=A/'r18d-review/models'
 if a[:1]==['-o']:out=Path(a[1]);a=a[2:];out.mkdir(parents=True,exist_ok=True)
 work=Path(tempfile.mkdtemp())
 for f in('paint','glow','relief','roughness'):shutil.copy(A/f'r18d-review/r18-atlas/{f}.png',work)
 subprocess.run(['g++','-O3','-fPIC','-shared',str(HERE/'builders/ao.cpp'),'-o',str(work/'ao.so')],check=True)
 def build(n):
  s,arg,o=job(n)
  cmd=[s+'.py' if s!='flora' else 'flora_r18.py'] if s in('flora','temple_r18','plaza_r18','decor_r18','farm_r18','scape_r20','props_r20','fences_r20','hotel-r18') else ['r18_run.py',s]
  q=subprocess.run([sys.executable,str(HERE/'builders'/cmd[0]),*cmd[1:]]+([arg] if arg else []),cwd=work,env={**os.environ,'AGRENOR_ATLAS':'/r18-atlas','OMP_NUM_THREADS':'1','PYTHONHASHSEED':'0'},capture_output=True,text=True)
  f=work/(o+'.glb')
  if q.returncode or not f.exists():return n+': FAILED '+q.stderr[-900:]
  for l in q.stdout.splitlines():
   if l.startswith(('crafts','windows')) and not l.endswith((' 0','left []')):print(n,l)
  try:return finish(n,f.read_bytes(),out,'whole town')
  except Exception as e:return n+': FAILED '+repr(e)
 with ThreadPoolExecutor(4) as p:
  res=list(p.map(build,a or [n for n in plan() if not (out/(n+'.glb.gz')).exists()]))
 print('\n'.join(res));shutil.rmtree(work);sys.exit(any('FAILED' in r for r in res))
if __name__=='__main__':main()
