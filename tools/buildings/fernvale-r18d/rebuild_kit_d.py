from upgrade import build
import concurrent.futures,json
names=['building-house-mira-a','building-bakery-a','building-fernvale-mill-granary','building-temple-a']
q=json.load(open('coverage.json'));old={r['id']:r for r in q}
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
 for result in pool.map(build,names):
  old[result['id']]=result;print(result,flush=True)
open('coverage.json','w').write(json.dumps(list(old.values()),indent=2))
