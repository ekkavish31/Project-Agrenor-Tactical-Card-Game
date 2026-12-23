"""The last word after fix-overlaps.py and check-trees.py: a loose decoration or tree that still stands in something is taken out.
What the plan itself put there (buildings, pieces, its own trees) stays and is reported.   python3 tools/town/clear-rest.py plan.json"""
import sys,json,os,importlib.util
s=importlib.util.spec_from_file_location('c',os.path.join(os.path.dirname(os.path.abspath(__file__)),'../buildings/fernvale-r18d/check-overlaps.py'));C=importlib.util.module_from_spec(s);f=sys.argv[1];sys.argv=['x'];s.loader.exec_module(C)
L=json.load(open(f));own=lambda x:x['k'] not in('prop','tree','fence') or x['o'].get('plan') or x['o'].get('fixed') or x['o'].get('gate') or x['list'] not in('props','trees');out={'props':set(),'trees':set()};left=0
for n,a,b,w in sorted(C.audit(L),key=lambda t:-t[0]):
 if any(x['list'] in out and x['i'] in out[x['list']] for x in(a,b)):continue
 c=[x for x in(b,a) if not own(x)]
 if c:x=min(c,key=lambda x:('prop','tree','fence').index(x['k']));out[x['list']].add(x['i'])
 else:left+=1;print('%5d %-8s %s (%.1f,%.1f) x %s (%.1f,%.1f)'%(n,w,a['o']['model'],a['o']['x'],a['o']['z'],b['o']['model'],b['o']['x'],b['o']['z']))
for k,v in out.items():
 for i in sorted(v,reverse=True):L[k].pop(i)
print('taken out',{k:len(v) for k,v in out.items()},'· left',left);json.dump(L,open(f,'w'),separators=(',',':'),ensure_ascii=False)
