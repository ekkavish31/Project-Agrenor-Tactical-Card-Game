"""Clears what check-overlaps.py reports by moving decorations the shortest distance to a free spot. Buildings, doors, roads, paths and
fields stay. The front fences that ran through the temple, inn and guild steps are re-laid by hand below.
  python3 tools/buildings/fernvale-r18d/fix-overlaps.py in.json out.json [--keep-fences]"""
import sys,json,os,importlib.util,numpy as np
s=importlib.util.spec_from_file_location('c',os.path.join(os.path.dirname(os.path.abspath(__file__)),'check-overlaps.py'));C=importlib.util.module_from_spec(s);src,out=sys.argv[1:3];opt=sys.argv[3:];sys.argv=['x'];s.loader.exec_module(C)
L=json.load(open(src));Pr=L['props']
# the home farm waits for the user's own layout orders (22 Dec 2026)
HOLD=lambda o:o.get('plaza') or o.get('plan') or o.get('fixed') or bool(L.get('farm')) and -92<o['x']<-39 and -34<o['z']<36 and (o['model'].startswith('tree') or o['model']=='street-hay-bales')
FR=dict(fence=True)
def drop(f):Pr[:]=[p for p in Pr if not f(p)]
def fence(m,x,z,rot,like):Pr.append({**{k:v for k,v in like.items()},'model':m,'x':x,'z':z,'rot':rot})
if '--keep-fences' not in opt:      # first pass only: fill-lots.py lays them again on the grown plots
 t=[p for p in Pr if p.get('of')=='building-temple-a' and p.get('fence')];like=t[0]
 drop(lambda p:p.get('of')=='building-temple-a' and p['model'].startswith('wall') and abs(p['z']+16.73)<.05 and -31.9<p['x']<-15.2)
 for m,x in(('wall-fence-iron-2',-31.05),('wall-fence-iron-1',-29.5),('wall-fence-iron',-17.03)):fence(m,x,-16.73,-3.142,like)
 for x in(-28.45,-19.1):fence('wall-fence-iron-post',x,-16.73,0,like)
 like=[p for p in Pr if p.get('of')=='hotel-v5' and p.get('fence')][0]
 for p in Pr:
  if p.get('of')=='hotel-v5' and p['model'].startswith('wall') and p['z']>6.5:p['z']=round(p['z']+.6,2)
 drop(lambda p:p.get('of')=='hotel-v5' and p['model']=='wall-fence-iron-gate')
 for x in(-40.8,-34.9):fence('wall-fence-iron-post',x,8.82,0,like)
 drop(lambda p:p.get('of')=='hotel-v5' and p['model']=='wall-fence-iron-1' and abs(p['x']+35.51)<.1)
 for p in Pr:
  if p.get('of')=='hotel-v5' and p['model']=='wall-fence-iron' and abs(p['x']+41.56)<.1:p['x']=-43.2
 drop(lambda p:p.get('of')=='hotel-v5' and p['model']=='wall-fence-iron' and abs(p['x']+45.56)<.1)
 for m,x in(('wall-fence-iron-2',-46.4),):fence(m,x,8.82,-3.142,like)
 for p in Pr:
  if p.get('of')=='guild-v1' and p['model'].startswith('wall') and abs(p['z']-57.4)<.05:p['z']=57.75
# ground to keep clear, drawn once at 10 cm: roads, footpaths, fields, doorways
from PIL import Image,ImageDraw
G=1900;im=Image.new('1',(G,G));dr=ImageDraw.Draw(im);px=lambda p:((p[0]+95)*10,(p[1]+95)*10)
for r_ in L['roads']+L['paths']:
 dr.line([px(p) for p in r_['pts']],fill=1,width=int(r_['w']*10)+1,joint='curve')
for f in L['fields']:
 c,(u,v),(a,b)=np.array(f['c']),np.array(f['ax']),f['h'];dr.polygon([px(c+i*a*u+j*b*v) for i,j in((1,1),(1,-1),(-1,-1),(-1,1))],fill=1)
for h in L['buildings']:
 if h.get('door'):
  d=np.array(h['door']);f=np.array(h.get('face',[0,1]),float);t=np.array([-f[1],f[0]]);dr.polygon([px(p) for p in(d-.3*f+.6*t,d+1.4*f+.6*t,d+1.4*f-.6*t,d-.3*f-.6*t)],fill=1)
BLOCK=np.array(im);thin={}
def light(m):
 if m not in thin:
  q=C.points(m);_,k=np.unique(C.key(np.floor(q/.13).astype(np.int64)),return_index=True);thin[m]=q[k]
 return thin[m]
log=[]
for turn in range(4):   # something still in the way after two moves is taken out
 bad=[t for t in C.audit(L)];todo={}
 rank={'prop':0,'tree':1,'fence':2}
 for n,a,b,w in bad:
  c=[x for x in(a,b) if x['k'] in rank and 'gate' not in x['o']['model'] and not (x['o'].get('plan') or x['o'].get('fixed'))];c.sort(key=lambda x:rank[x['k']]+('crop' in x['o']['model'])*.5)
  if w=='overlap' and len(c)==2 and c[0]['k']=='prop' and c[1]['k']=='tree':c=c[::-1]
  if c and not HOLD(c[0]['o']):todo[c[0]['list'],c[0]['i']]=(n,w)
 print('round',turn,len(bad),'conflicts',len(todo),'to move',flush=True)
 if not todo:break
 GRID=np.zeros((1340,130,1340),bool);dead=[]      # one cell per voxel, trees seen only by their lower 19 m
 vox=lambda w:tuple(np.floor(w/C.VX).astype(int).T+np.array([[670],[0],[670]]))
 def cells(w):
  x,y,z=vox(w);k=(x>=0)&(x<1340)&(z>=0)&(z<1340)&(y>=0)&(y<130);return x[k],y[k],z[k]
 for lst in('buildings','props','trees'):
  for i,o in enumerate(L[lst]):
   if (lst,i) in todo or C.points(o['model']) is None:continue
   w=C.place(light(o['model']),o);GRID[cells(w if lst!='props' else w[w[:,1]<C.TOP])]=True
 for (lst,i),(n,w) in sorted(todo.items(),key=lambda t:-t[1][0]):
  o=L[lst][i];q=C.points(o['model']);k='tree' if lst=='trees' else 'fence' if o.get('fence') or 'hedge' in o['model'] or o['model'].startswith('wall') else 'prop'
  if k=='fence' or turn>=2:dead.append((lst,i));log.append(('removed',o['model'],o['x'],o['z']));continue
  x0,z0=o['x'],o['z'];found=False;whole=light(o['model']);lw=whole[:,1]*(o.get('s',1) or 1);whole=whole if k=='tree' else whole[lw<C.TOP];low=whole[whole[:,1]*(o.get('s',1) or 1)<1.9];low=low[np.unique(np.round(low[:,0]/.12)*9999+np.round(low[:,2]/.12),return_index=True)[1]]
  for r in np.r_[np.arange(.15,3,.15),np.arange(3,9,.5)]:
   for a in np.linspace(0,2*np.pi,16,endpoint=False)+r:
    o['x'],o['z']=round(x0+r*np.cos(a),2),round(z0+r*np.sin(a),2);g=C.place(low,o)
    ix=((g[:,[2,0]]+95)*10).astype(int).clip(0,G-1)
    if BLOCK[ix[:,0],ix[:,1]].any():continue
    lim=4 if k!='tree' else 12
    if GRID[cells(C.place(whole[::9],o))].sum()>=lim:continue
    c=np.unique(np.stack(cells(C.place(whole,o))),axis=1);h=int(GRID[tuple(c)].sum())
    if h<lim:found=True;break
   if found:break
  if found:GRID[tuple(c)]=True;log.append(('moved',o['model'],x0,z0,o['x'],o['z'],round(float(r),2)))
  else:dead.append((lst,i));log.append(('removed',o['model'],x0,z0))
 for lst,i in sorted(dead,reverse=True):L[lst].pop(i)
for l in log:print(*l)
json.dump(L,open(out,'w'),separators=(',',':'),ensure_ascii=False)
