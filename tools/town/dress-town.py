"""The last step of baking a drawn town plan (js/town3d/layouts/talchor.js): what fill-lots.py does for Fernvale, for any town. Every plot
reaches its street, fences and hedges follow the new edge, the land between becomes small greens, and all of it is filled by the town's
own look (grass village, mine, snow, log camp, capital). Water, rock, terraces, courts and the plan's own pieces are never built on.
  python3 tools/town/dress-town.py plan.json out.json     tools/town/finish-town.sh runs it with the overlap and tree checks after"""
import sys,json,os,random,importlib.util,numpy as np
from math import *
from PIL import Image,ImageDraw
from scipy import ndimage as nd
s=importlib.util.spec_from_file_location('c',os.path.join(os.path.dirname(os.path.abspath(__file__)),'../buildings/fernvale-r18d/check-overlaps.py'));C=importlib.util.module_from_spec(s);src,out=sys.argv[1:3];sys.argv=['x'];s.loader.exec_module(C)
L=json.load(open(src));B=L['buildings'];rng=random.Random(2212);HF=int(L['half'])+2;G=HF*20;town=L['town'].split('~')[0]
LOOK='snow' if L['ground']=='snow' else 'mine' if town=='deepcairn' else 'camp' if town=='thornwatch' else 'city' if town=='lakenhold' else 'coast' if town in('haven','nirasa') else 'steppe' if town=='nolasa' else 'river' if town in('palasa','vinehollow') else 'grass'
px=lambda p:((p[0]+HF)*10,(p[1]+HF)*10)
def raster(draw):
 im=Image.new('1',(G,G));draw(ImageDraw.Draw(im));return np.array(im)
def rect(c,h,ax,g=0):return [px((c[0]+i*(h[0]+g)*ax[0][0]+j*(h[1]+g)*ax[1][0],c[1]+i*(h[0]+g)*ax[0][1]+j*(h[1]+g)*ax[1][1])) for i,j in((1,1),(1,-1),(-1,-1),(-1,1))]
def lines(ls,g):
 def d(D):
  for l in ls:
   r=int(l['w']*5+g*10);D.line([px(p) for p in l['pts']],fill=1,width=2*r)
   for p in (l['pts'][0],l['pts'][-1]):x,y=px(p);D.ellipse([x-r,y-r,x+r,y+r],fill=1)
 return raster(d)
ROAD=lines(L['roads'],.32);P0=L['plaza'];FIELD=raster(lambda D:[D.polygon(rect(f['c'],f['h'],f['ax'],.25),fill=1) for f in L['fields']])
ROAD|=raster(lambda D:D.rectangle([*px((P0['x']-P0['r'],P0['z']-P0['r'])),*px((P0['x']+P0['r'],P0['z']+P0['r']))],fill=1))
SC=L['scape']
# fields of flowers: long beds with a path between
bloom=[f for f in L['fields'] if f['crop']=='flower'];L['fields']=[f for f in L['fields'] if f['crop']!='flower']
# pots and planters stand back from the footpath: a walker needs 1 m
def narrow(p):
 if p.get('plan') or p.get('fence') or p['model'].startswith(('wall-','plant-hedge')) or C.points(p['model']) is None:return False
 w=C.place(C.points(p['model']),p);w=w[w[:,1]<1.9][:,[0,2]]
 return len(w)>0 and any(C.near(w,q['pts'],1) and (C.polydist(w,q['pts'])<.8).any() for q in L['paths'])
L['props']=[p for p in L['props'] if not narrow(p)]
# ground nothing is built on: water with its bank, rock, the wall and ramps of a terrace, and the plan's own pieces
def river(o):
 P=[np.array(p,float) for p in o['line']];P=[P[0],*P,P[-1]];q=[]
 for i in range(1,len(P)-2):
  for t in np.linspace(0,1,8,endpoint=False):a,b,c,d=P[i-1:i+3];q.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
 return q+[P[-1]]
def nogo(D):
 for o in SC.get('water',[]):
  if 'line' in o:
   q=river(o);D.line([px(p) for p in q],fill=1,width=int((o['w']+2.6)*10),joint='curve')
  elif 'ell' in o:x,z,a,b=o['ell'];D.ellipse([*px((x-a-1.3,z-b-1.3)),*px((x+a+1.3,z+b+1.3))],fill=1)
  else:p=[px(p) for p in o['poly']];D.polygon(p,fill=1);D.line(p+p[:1],fill=1,width=16 if o.get('hard') else 26)
 for P in SC.get('cliffs',[]):p=[px(q) for q in P];D.polygon(p,fill=1);D.line(p+p[:1],fill=1,width=26)
 for t in SC.get('terr',[]):
  D.rectangle([*px((t['x0'],t['z']-1.1)),*px((t['x1'],t['z']+1.7))],fill=1)
  for x,h,l,b in ([*r,2][:4] for r in t['ramps']):D.rectangle([*px((x-h-b,t['z']-l/2)),*px((x+h+b,t['z']+l/2))],fill=1)
 for p in L['props']:
  if not p.get('plan'):continue
  w=C.place(C.points(p['model']),p);a,b=w.min(0),w.max(0);D.rectangle([*px((a[0]-.2,a[2]-.2)),*px((b[0]+.2,b[2]+.2))],fill=1)
FARM=raster(nogo)
FARM|=raster(lambda D:[D.polygon(rect(f['c'],f['h'],f['ax'],.3),fill=1) for f in bloom])
lots=L['lots']
for l in lots:   # the blue and white glaze shouts under a whole yard: slate instead
 if l['surf']=='glaze':l['surf']='slate'
 if (l.get('apron') or {}).get('surf')=='glaze':l['apron']['surf']='slate'
old=[dict(c=l['c'][:],h=l['h'][:]) for l in lots]
def lotmask(k):return raster(lambda D:D.polygon(rect(lots[k]['c'],lots[k]['h'],lots[k]['ax']),fill=1))
LAB=np.zeros((G,G),np.int16)
for k in range(len(lots)):LAB[lotmask(k)]=k+1
HOME=np.zeros((G,G),bool)
def look(l,ax,sg,reach=11):
 """distance from this side to the first thing in front of it, and what that is"""
 u=np.array(l['ax'][ax]);v=np.array(l['ax'][1-ax]);h,o=l['h'][ax],l['h'][1-ax];c=np.array(l['c'])
 t=np.arange(-o+.15,o-.1,.2)
 for d in np.arange(.1,reach,.1):
  q=c+u*sg*(h+d)+t[:,None]*v;x=((q+HF)*10).astype(int).clip(0,G-1);x=(x[:,1],x[:,0])
  if (r:=ROAD[x]).any():return d-.1,'road',r.mean()
  if FIELD[x].any():return d-.1,'field',1
  if FARM[x].any() or HOME[x].any():return d-.1,'farm',1
  if (LAB[x]>0).any():return d-.1,'lot',1
 return reach,'open',0
facing=[[None]*4 for _ in lots];frozen=[any(abs(a)>.01 and abs(a)<.99 for a in l['ax'][0]) or l['of']=='court' for l in lots]
for want in('road','rest'):
 for step in range(48):
  moved=False
  for k,l in enumerate(lots):
   if frozen[k]:continue
   for s_,(ax,sg) in enumerate(((0,1),(0,-1),(1,1),(1,-1))):
    d,what,_=look(l,ax,sg);facing[k][s_]=what if d<.35 else facing[k][s_]
    if want=='road' and what!='road':continue
    if want=='rest':
     if what=='open':
      g0=l['h'][ax]-old[k]['h'][ax]
      if abs(np.dot(np.array(l['c'])-old[k]['c'],l['ax'][ax])*sg*2-0)>9 or facing[k][s_]=='open':continue
      if d>=1.2:d=1.2;facing[k][s_]='open'
     elif d>7.5 and what!='lot':continue
    m=min(d,.25)
    if what=='lot':m=min(m,d-.12)
    if m<.04:continue
    u=np.array(l['ax'][ax]);LAB[LAB==k+1]=0;l['h'][ax]+=m/2;l['c']=[l['c'][0]+u[0]*sg*m/2,l['c'][1]+u[1]*sg*m/2];LAB[lotmask(k)&(LAB==0)]=k+1;moved=True
    if want=='rest' and facing[k][s_]=='open':
     m=.95;l['h'][ax]+=m/2;l['c']=[l['c'][0]+u[0]*sg*m/2,l['c'][1]+u[1]*sg*m/2];LAB[lotmask(k)&(LAB==0)]=k+1
  if not moved:break
gain=0
for k,l in enumerate(lots):
 l['c']=[round(float(x),2) for x in l['c']];l['h']=[round(float(x),2) for x in l['h']];a,b=4*l['h'][0]*l['h'][1],4*old[k]['h'][0]*old[k]['h'][1];gain+=a-b
 for s_,(ax,sg) in enumerate(((0,1),(0,-1),(1,1),(1,-1))):
  d,what,_=look(l,ax,sg,1.2);facing[k][s_]=what
 if l.get('apron'):   # the apron stays the front strip and follows both edges
  A=l['apron'];u,v=np.array(l['ax'][0]),np.array(l['ax'][1]);oc=np.array(old[k]['c']);sg=1 if np.dot(np.array(A['c'])-oc,v)>0 else -1
  inner=np.dot(np.array(A['c'])-oc,v)*sg-A['h'][1];off=np.dot(np.array(l['c'])-oc,v)*sg;outer=off+l['h'][1];outer=min(outer,inner+2*A['h'][1]+1.2) 
  c=np.array(l['c'])+0*u;c=oc+u*np.dot(np.array(l['c'])-oc,u)+v*sg*(inner+outer)/2;A['c']=[round(float(x),2) for x in c];A['h']=[l['h'][0],round((outer-inner)/2,2)]
 print(k,l['of'],'%.0f → %.0f m²'%(b,a),facing[k])
print('gained %.0f m²'%gain)
# a house in a wide yard stands in green: the gravel or paving stays on its front strip only
for k,l in enumerate(lots):
 if l['kind']=='house' and LOOK in('grass','camp') and l['surf'] in('gravel','earth','cobble','flag') and l['h'][0]*l['h'][1]*4>190:
  l['surf']=rng.choice(['lawn','lawn','meadow'])
  if not l.get('apron'):continue
  if l['apron']['surf']=='lawn':l['apron']['surf']='gravel'
# ---- what is left between plots and streets becomes small greens: the largest rectangle that fits, again and again
q=4;W=G//q
near=nd.distance_transform_edt(~ROAD)<75;core=nd.distance_transform_edt(~(LAB>0))<90
FREE=near&core&~ROAD&~FIELD&~FARM&~HOME&(LAB==0)&~lines(L['paths'],.1)
if G//q*q!=G:FREE=FREE[:G//q*q,:G//q*q]
FREE=FREE.reshape(W,q,W,q).all((1,3))
for n in range(80):
 h=np.zeros(W,int);best=(0,)
 for y in range(W):
  h=np.where(FREE[y],h+1,0);st=[]
  if not h.any():continue
  for x in range(W+1):
   v=min(h[x],30) if x<W else 0;x0=x
   while st and st[-1][1]>=v:
    x0,hh=st.pop();a=hh*min(x-x0,30)
    if min(hh,x-x0)>=4 and a>best[0]:best=(a,x0,min(x-x0,30),y-hh+1,hh)
   st.append((x0,v))
 if best[0]*.16<7:break
 a,x0,w,y0,hh=best;FREE[y0:y0+hh,x0:x0+w]=False;m=.12
 lots.append(dict(of='green',kind='house',c=[round((x0+w/2)*.4-HF,2),round((y0+hh/2)*.4-HF,2)],h=[round(w*.2-m,2),round(hh*.2-m,2)],ax=[[-1,0],[0,1]],surf='snow' if LOOK=='snow' else 'earth' if LOOK=='mine' and rng.random()<.5 else 'lawn',edge='none',mood='garden'));old.append(dict(c=lots[-1]['c'],h=lots[-1]['h']));frozen.append(True);facing.append([None]*4)
 LAB[lotmask(len(lots)-1)&(LAB==0)]=len(lots)
print(n,'small greens')
# ---- fences and hedges follow the edge
KINDS={'wall-fence-iron':[4,2,1],'wall-fence-picket':[4,2,1],'wall-fence-rail':[4,2,1],'wall-fence-wood':[4,1],'plant-hedge':[4,2,1]}
BASE=lambda m:next((k for k in KINDS if m==k or m.startswith(k+'-')),None)
new=[];gone=set()
for k,l in enumerate(lots):
 bi=l.get('bi')
 if frozen[k] or bi is None:continue
 mine=[(i,p) for i,p in enumerate(L['props']) if p.get('bi')==bi and BASE(p['model'])]
 if not mine:continue
 kind=BASE(next(p['model'] for _,p in mine));u=[np.array(l['ax'][0],float),np.array(l['ax'][1],float)];oc=np.array(old[k]['c']);sides={}
 for i,p in mine:
  gone.add(i);r=np.array([p['x'],p['z']])-oc;a=[r@u[0],r@u[1]];g=[old[k]['h'][0]-abs(a[0]),old[k]['h'][1]-abs(a[1])]
  if p['model'].endswith('-post'):continue
  ax=int(g[1]<g[0]);sides.setdefault((ax,1 if a[ax]>0 else -1),[]).append(p)
 ex=[(np.array(q),pp['w']) for pp in L['paths'] for q in (np.array(pp['pts'][0])+(np.array(pp['pts'][-1])-pp['pts'][0])*t for t in np.linspace(0,1,24))]
 inset=.72 if kind=='plant-hedge' else .62 if kind=='wall-fence-iron' else .42;corners=set()
 for (ax,sg),ps in sides.items():
  U,V=u[ax]*sg,u[1-ax];mid=np.array(l['c'])+U*(l['h'][ax]-inset);half=l['h'][1-ax]-inset
  rot=atan2(-V[1],V[0]);want=[p['rot'] for p in ps if 'gate' not in p['model']] or [rot];rot=rot if cos(rot-want[0])>0 else rot+pi
  holes=[]
  for q,w in ex:
   d=q-mid
   if abs(d@U)<.35 and abs(d@V)<half+.5:holes.append((d@V-w/2-.65,d@V+w/2+.65))
  if B[bi].get('door'):
   d=np.array(B[bi]['door'])-mid
   if not holes and np.dot(B[bi]['face'],U)>.9:holes=[(d@V-1.35,d@V+1.35)]
  if holes:
   holes.sort();m=[list(holes[0])]
   for a,b in holes[1:]:
    if a<=m[-1][1]+.8:m[-1][1]=max(b,m[-1][1])
    else:m.append([a,b])
   holes=m
  spans=[];a=-half
  for x,y in holes:spans.append((a,x));a=y
  spans.append((a,half))
  tmpl={x:y for x,y in ps[0].items() if x not in('model','x','z','rot')}
  posts=[]
  for a,b in spans:
   n=b-a
   if n<.9:continue
   pieces=[];r=n
   for size in KINDS[kind]:
    while r>=size-(.15 if size==KINDS[kind][-1] else 0) and len(pieces)<12:pieces.append(size);r-=size
   gap=r/max(1,len(pieces));t=a
   for z in pieces:
    q=mid+V*(t+z/2+gap/2);t+=z+gap;new.append({**tmpl,'model':kind+('' if z==4 else '-%d'%z),'x':round(float(q[0]),2),'z':round(float(q[1]),2),'rot':round(rot,3)})
   posts+=[a,b]
  if kind!='plant-hedge':
   for t in posts:
    q=mid+V*t;key=(round(float(q[0]),1),round(float(q[1]),1))
    if key not in corners:corners.add(key);new.append({**tmpl,'model':kind+'-post','x':round(float(q[0]),2),'z':round(float(q[1]),2),'rot':0})
L['props']=[p for i,p in enumerate(L['props']) if i not in gone]+new
# ---- what is taken, 10 cm cells
def stamp(M,w,grow):
 x=((w[:,[2,0]]+HF)*10).astype(int);k=((x>=0)&(x<G)).all(1);T=np.zeros((G,G),bool);T[x[k,0],x[k,1]]=1;M|=nd.binary_dilation(T,iterations=grow) if grow else T
HOUSE=np.zeros((G,G),bool);OCC=ROAD|FIELD|FARM|lines(L['paths'],.28)|raster(lambda D:[D.polygon(rect(f['c'],f['h'],f['ax'],.1),fill=1) for f in L['plots']])
allw=[]
for b in B:
 w=C.place(C.points(b['model']),b);w=w[w[:,1]<2.4];allw.append(w)
stamp(HOUSE,np.concatenate(allw),1);HOUSE=nd.binary_fill_holes(HOUSE);OCC|=nd.binary_dilation(HOUSE,iterations=1)
stamp(OCC,np.concatenate([(lambda w:w[w[:,1]<2.3])(C.place(C.points(p['model']),p)) for p in L['props'] if C.points(p['model']) is not None]),1)
trunk=raster(lambda D:[D.ellipse([*px((t['x']-.8,t['z']-.8)),*px((t['x']+.8,t['z']+.8))],fill=1) for t in L['trees']]);OCC|=trunk
CAN=raster(lambda D:[D.ellipse([*px((t['x']-2.2,t['z']-2.2)),*px((t['x']+2.2,t['z']+2.2))],fill=1) for t in L['trees']])
for b in B:
 if b.get('door'):
  d,f=np.array(b['door']),np.array(b['face'],float);t=np.array([-f[1],f[0]]);OCC|=raster(lambda D:D.polygon([px(p) for p in(d-.4*f+.9*t,d+2.4*f+.9*t,d+2.4*f-.9*t,d-.4*f-.9*t)],fill=1))
  if not any(np.hypot(*(np.array(q)-d))<2 for pp in L['paths'] for q in (pp['pts'][0],pp['pts'][-1])):   # no path of its own (a hall on its square): the way out through the gate stays free
   OCC|=raster(lambda D:D.polygon([px(p) for p in(d+t,d+8*f+t,d+8*f-t,d-t)],fill=1))
DIST,NEAR=nd.distance_transform_edt(~HOUSE,return_indices=True)
box={}
def dims(m):
 if m not in box:q=C.points(m);q=q[q[:,1]<2.3];box[m]=(q[:,0].min(),q[:,0].max(),q[:,2].min(),q[:,2].max())
 return box[m]
def cells(m,x,z,rot,g=.06,s=1):
 a,b,c,d=dims(m);xs=np.arange(a*s-g,b*s+g+.05,.1);zs=np.arange(c*s-g,d*s+g+.05,.1);X,Z=np.meshgrid(xs,zs);co,si=cos(rot),sin(rot)
 return (((z-si*X+co*Z+HF)*10).astype(int).clip(0,G-1).ravel(),((x+co*X+si*Z+HF)*10).astype(int).clip(0,G-1).ravel())
def put(k,m,x,z,rot,s=None):
 ix=cells(m,x,z,rot,s=s or 1)
 if OCC[ix].any() or (LAB[ix]!=k+1).any():return False
 OCC[ix]=True
 if s:L['trees'].append(dict(model=m,x=round(x,2),z=round(z,2),s=s,a=round(rot,2)))
 else:L['props'].append(dict(model=m,x=round(x,2),z=round(z,2),rot=round(rot,3),of=B[lots[k]['bi']]['model'] if 'bi' in lots[k] else 'green',fill=True))
 return True
HAVE=lambda ms:[m for m in ms if C.path(m)]
beds=[];count=0
TREES={'grass':[('tree-sapling',.62),('tree-birch',.5),('tree-apple',.6)],'mine':[('tree-sapling',.6),('tree-spruce',.42)],'camp':[('tree-pine',.45),('tree-fir',.45),('tree-birch',.5)],'snow':[('tree-snow-fir-young',.6),('tree-snow-pine',.42)],'coast':[('tree-olive',.55),('tree-sapling',.6),('tree-umbrella-pine',.45)],'steppe':[('tree-olive',.55),('tree-cypress',.42)],'river':[('tree-olive',.55),('tree-sapling',.6),('tree-willow',.4)],
 'city':[('tree-linden',.4),('tree-sapling',.6),('tree-birch',.45)]}[LOOK]
WALL={k:HAVE(v) for k,v in {'grass':['mira-planter','garden-flower-box','kit-herb-pots','street-rain-barrel','hero-flower-pot','garden-flower-box','street-woodpile','mira-lupins','hero-barrel','mira-planter'],
 'mine':['street-woodpile','hero-barrel','hero-crate','street-rain-barrel','shop-deepcairn-oil-barrels','hero-flower-pot','hero-crate-stack','mira-planter','trade-crates-barrel'],
 'camp':['street-woodpile','hero-barrel','decor-chopping-block','hero-crate','street-rain-barrel','hero-sack','shop-thornwatch-pelt-rack','street-woodpile'],
 'snow':['street-woodpile','hero-barrel','hero-crate','street-woodpile','hero-crate-stack','hero-sack','decor-chopping-block'],
 'coast':['market-haven-fish-crates','garden-flower-box','street-rain-barrel','market-haven-rope-coil','hero-flower-pot','market-haven-lobster-pots','hero-barrel','mira-planter','shop-haven-salt-barrels','kit-herb-pots'],
 'steppe':['hero-sack','market-nolasa-spice-sacks','hero-barrel','hero-flower-pot','kit-herb-pots','street-rain-barrel','hero-crate','market-nolasa-hay-bales','shop-basket'],
 'river':['market-palasa-sack-stack','kit-herb-pots','street-rain-barrel','shop-basket','market-palasa-pumpkins','hero-flower-pot','hero-barrel','garden-flower-box','market-palasa-wine-barrels'],
 'city':['garden-flower-box','mira-planter','hero-flower-pot','kit-herb-pots','street-rain-barrel','garden-flower-box','hero-crate','hero-barrel','mira-planter']}.items()}[LOOK]
YARD={k:HAVE(v) for k,v in {'grass':['garden-raised-vegetable-bed','mira-flower-bush','kit-garden-bed','hero-bush','mira-garden-bench','garden-flower-bed','mira-lupins','kit-flower-bed','mira-flower-bush','decor-chopping-block','hero-bush','street-wheelbarrow'],
 'mine':['hero-bush','garden-raised-vegetable-bed','street-woodpile','forge-orepile','hero-bush','street-wheelbarrow','decor-chopping-block','kit-garden-bed','trade-crates-barrel'],
 'camp':['hero-bush','street-woodpile','decor-trail-bedroll-pack','hero-bush','decor-chopping-block','garden-raised-vegetable-bed','war-spear-stack','hero-bush','street-wheelbarrow'],
 'snow':['street-woodpile','hero-crate-stack','decor-chopping-block','street-woodpile','war-supply-crates','street-wheelbarrow','hero-barrel'],
 'coast':['market-haven-net-rack','hero-bush','garden-raised-vegetable-bed','decor-laundry-line','mira-flower-bush','trade-fish-rack','hero-bush','market-haven-lobster-pots','mira-garden-bench','kit-flower-bed'],
 'steppe':['market-nolasa-hay-bales','hero-bush','decor-laundry-line','farm-trough','garden-raised-vegetable-bed','hero-bush','street-wheelbarrow','forge-wheels','mira-garden-bench','kit-garden-bed'],
 'river':['garden-raised-vegetable-bed','kit-garden-bed','hero-bush','shop-palasa-vine-arbour','market-palasa-pumpkins','decor-laundry-line','mira-flower-bush','hero-bush','street-wheelbarrow','garden-raised-vegetable-bed'],
 'city':['garden-raised-vegetable-bed','mira-flower-bush','garden-stone-planter','hero-bush','mira-garden-bench','garden-flower-bed','mira-lupins','kit-flower-bed','mira-planter','hero-bush']}.items()}[LOOK]
GREEN={k:HAVE(v) for k,v in {'grass':['mira-flower-bush','hero-bush','mira-lupins','garden-flower-bed','street-bench','kit-flower-bed','hero-bush'],'mine':['hero-bush','street-woodpile','hero-bush','street-bench','forge-orepile'],
 'camp':['hero-bush','hero-bush','street-woodpile','mira-lupins'],'snow':['street-woodpile','hero-crate-stack','street-bench'],'coast':['hero-bush','market-haven-net-rack','mira-flower-bush','street-bench','hero-bush'],'steppe':['hero-bush','hero-bush','street-hay-bales','street-bench'],'river':['hero-bush','mira-flower-bush','street-bench','hero-bush'],'city':['mira-flower-bush','garden-stone-planter','mira-lupins','garden-flower-bed','street-bench','kit-flower-bed','hero-bush']}.items()}[LOOK]
if town=='haven':   # the harbour's own goods (goods_pal.py) lean on the houses and stand in the yards
 WALL=['scape-pal-brine-row','garden-flower-box','market-haven-fish-crates','scape-pal-marked-cases','market-haven-rope-coil','kit-herb-pots','street-rain-barrel','market-haven-lobster-pots','hero-flower-pot','shop-haven-salt-barrels','mira-planter']
 YARD=['market-haven-net-rack','scape-pal-salt-bay','hero-bush','trade-fish-rack','garden-raised-vegetable-bed','scape-pal-marked-cases','decor-laundry-line','mira-flower-bush','market-haven-rowboat','scape-pal-brine-row','kit-flower-bed','market-haven-lobster-pots','mira-garden-bench']
 GREEN=['hero-bush','market-haven-net-rack','mira-flower-bush','scape-pal-marked-cases','street-bench','hero-bush']
OWN={   # the other realms' own goods (goods_nul, goods_nir, goods_nol, goods_ura): against the walls, in the yards, on the greens
 'nulasa':(['street-woodpile','scape-nul-loaded-sledge','hero-barrel','market-nulasa-fur-frame','hero-crate','street-rain-barrel','hero-sack','market-nulasa-firewood','hero-crate-stack','decor-chopping-block','market-nulasa-ingot-crates'],
  ['street-woodpile','scape-nul-fur-stand','market-nulasa-sledge','hero-bush','decor-chopping-block','scape-nul-loaded-sledge','market-nulasa-fur-frame','street-bench','market-nulasa-firewood','kit-brazier','hero-bush','shop-nulasa-fur-sled','street-wheelbarrow'],['hero-bush','street-woodpile','market-nulasa-sledge','street-bench','hero-bush']),
 'nirasa':(['garden-flower-box','market-nirasa-bales','hero-flower-pot','market-haven-rope-coil','kit-herb-pots','healer-nirasa-water-jars','street-rain-barrel','mira-planter','market-nirasa-cargo-net','shop-haven-salt-barrels','hero-barrel'],
  ['scape-nir-net-bench','hero-bush','garden-raised-vegetable-bed','scape-nir-boat-rack','mira-flower-bush','decor-laundry-line','trade-fish-rack','scape-nir-buoy-tree','kit-flower-bed','market-nirasa-hand-cart','mira-garden-bench','market-haven-rowboat','hero-bush'],['hero-bush','scape-nir-net-bench','mira-flower-bush','street-bench','hero-bush']),
 'nolasa':(['market-nolasa-spice-sacks','hero-flower-pot','hero-barrel','kit-herb-pots','hero-sack','shop-nolasa-spice-sacks','street-rain-barrel','shop-basket','forge-wheels','market-nolasa-hay-bales','mira-planter'],
  ['scape-nol-rug-stand','market-nolasa-hay-bales','hero-bush','decor-laundry-line','scape-nol-wheel-stack','garden-raised-vegetable-bed','farm-trough','scape-nol-water-jars','hero-bush','mira-garden-bench','kit-garden-bed','market-nolasa-caravan','street-wheelbarrow'],['hero-bush','market-nolasa-hay-bales','scape-nol-wheel-stack','street-bench','hero-bush']),
 'palasa':(['market-palasa-sack-stack','kit-herb-pots','street-rain-barrel','shop-basket','market-palasa-pumpkins','hero-flower-pot','garden-flower-box','market-palasa-wine-barrels','shop-palasa-amphora-rack','hero-barrel','mira-planter'],
  ['scape-ura-rice-mats','garden-raised-vegetable-bed','hero-bush','scape-ura-jar-row','shop-palasa-vine-arbour','market-palasa-pumpkins','decor-laundry-line','mira-flower-bush','scape-ura-wine-press','kit-garden-bed','market-palasa-veg-cart','mira-garden-bench','hero-bush'],['hero-bush','scape-ura-rice-mats','mira-flower-bush','street-bench','hero-bush'])}
OWN['vinehollow']=OWN['palasa']
if town in OWN:WALL,YARD,GREEN=OWN[town]
WORK={'smith','market','farm','work'}
for k,l in enumerate(lots):
 if l['of']=='court':continue
 LAB[lotmask(k)]=k+1;u,v=np.array(l['ax'][0],float),np.array(l['ax'][1],float);c=np.array(l['c']);H=l['h'];work=l['kind'] in WORK;area=4*H[0]*H[1];n0=len(L['props'])
 at=lambda a,b:c+u*a+v*b
 paved=l['surf'] in('cobble','flag','brick')
 # corner trees
 nt=0
 for i,j in rng.sample([(1,1),(1,-1),(-1,1),(-1,-1)],4):
  if nt>=(0 if l['kind'] in('temple','market','inn') else 1 if work or paved or l['of']=='green' else 2):break
  m,s_=rng.choice(TREES);q=at(i*(H[0]-1.9),j*(H[1]-1.9));x=((q+HF)*10).astype(int)
  if CAN[x[1].clip(0,G-1),x[0].clip(0,G-1)] or DIST[x[1].clip(0,G-1),x[0].clip(0,G-1)]<26:continue
  ok=~OCC[cells('hero-crate',q[0],q[1],0)].any()
  if ok:OCC[cells('hero-crate',q[0],q[1],0)]=True;L['trees'].append(dict(model=m,x=round(float(q[0]),2),z=round(float(q[1]),2),s=s_,a=round(rng.uniform(0,6.2),2)));nt+=1
 # flower beds hug the edges, broken where paths, gates or props stand
 for ax,sg in ((0,1),(0,-1),(1,1),(1,-1)):
  U,V=(u,v) if ax==0 else (v,u);U=U*sg;half=H[1-ax]-.25;fenced=any('bi' in l and p.get('bi')==l['bi'] and BASE(p['model']) and abs(((np.array([p['x'],p['z']])-c)@U)-H[ax])<.9 for p in L['props'])
  if LOOK=='snow' or rng.random()<{'mine':.75,'camp':.7,'steppe':.6,'coast':.3,'river':.25}.get(LOOK,0):continue
  dep=rng.choice([.42,.5,.55]);off=H[ax]-dep-(.62 if fenced else .22)-(.7 if fenced and any(BASE(p['model'])=='plant-hedge' for p in L['props'] if 'bi' in l and p.get('bi')==l['bi']) else 0)
  t=-half
  while t<half-.5:
   n=0
   while t+n<half:
    q=c+U*off+V*(t+n);xs=q+U*np.linspace(-dep,dep,9)[:,None];x=((xs+HF)*10).astype(int).clip(0,G-1)
    if OCC[x[:,1],x[:,0]].any() or (LAB[x[:,1],x[:,0]]!=k+1).any() or n>rng.uniform(3.2,7):break
    n+=.1
   if n>1.1:
    q=c+U*off+V*(t+n/2);beds.append(dict(c=[round(float(q[0]),2),round(float(q[1]),2)],h=[round(n/2-.05,2),dep],ax=[[round(float(V[0]),3),round(float(V[1]),3)],[round(float(U[0]),3),round(float(U[1]),3)]]));OCC|=raster(lambda D:D.polygon(rect(q,[n/2,dep],[V,U]),fill=1));t+=n+rng.choice([.15,.5,.9])
   else:t+=max(n,.2)
 # leaning on the house
 ring=np.argwhere((LAB==k+1)&(DIST>4)&(DIST<9)&~OCC);ring=ring[np.lexsort((ring[:,1],ring[:,0]))] if len(ring) else ring
 wall=['hero-crate','hero-barrel','street-woodpile','hero-sack','hero-crate-stack','street-rain-barrel','decor-chopping-block','trade-trade-chest'] if work else WALL
 tries=got=0
 while len(ring) and tries<90 and got<(7 if area>200 else 6):
  tries+=1;r,c_=ring[rng.randrange(len(ring))];z0,x0=NEAR[:,r,c_];d=np.array([c_-x0,r-z0],float);n=d/np.linalg.norm(d)
  n=max(([1,0],[-1,0],[0,1],[0,-1]),key=lambda e:e[0]*n[0]+e[1]*n[1]);m=wall[got%len(wall)] if rng.random()<.6 else rng.choice(wall);rot=atan2(n[0],n[1]);a,b,c1,d1=dims(m);w0=np.array([x0,z0])/10-HF;q=w0+np.array(n)*(.16-c1)
  got+=put(k,m,float(q[0]),float(q[1]),rot)
 # the open ground: kitchen garden, shrubs, a seat
 free=lambda:np.argwhere((LAB==k+1)&~OCC&(DIST>9))
 yard=['street-woodpile','hero-crate-stack','street-wheelbarrow','hero-bush','hero-barrel','mira-flower-bush','hero-crate','hero-sack'] if work else YARD
 if l['of']=='green':yard=GREEN
 if paved and LOOK not in('snow','mine'):yard=['mira-planter','garden-flower-box','street-bench','hero-flower-pot','mira-planter','hero-flower-pot'] if l['kind'] in('inn','temple','market') else ['garden-raised-vegetable-bed','mira-planter','mira-garden-bench','hero-flower-pot','garden-flower-box','kit-herb-pots','kit-flower-bed']
 f=free();goal=int(min(16,len(f)/100/(5.5 if not work else 9)));tries=got=0;i=rng.randrange(3)
 once=set()
 while len(f) and tries<220 and got<goal:
  tries+=1;r,c_=f[rng.randrange(len(f))];m=yard[i%len(yard)]
  if m in('mira-garden-bench','street-wheelbarrow','street-bench','decor-chopping-block') and m in once:i+=1;continue
  z,x=r/10-HF+.05,c_/10-HF+.05;base=atan2(u[0],u[1])+rng.choice([0,pi/2,pi,-pi/2])+(rng.uniform(-.25,.25) if 'bush' in m or 'crate' in m or 'barrow' in m else 0)
  if put(k,m,x,z,base):got+=1;i+=1;once.add(m)
 count+=len(L['props'])-n0
for f in bloom:
 (cx,cz),(hx,hz)=f['c'],f['h'];z=cz-hz+1
 while z<cz+hz-.6:
  x=cx-hx+.4
  while x<cx+hx-1.6:n=min(rng.uniform(4,7),cx+hx-.4-x);beds.append(dict(c=[round(x+n/2,2),round(z,2)],h=[round(n/2-.05,2),.62],ax=[[1,0],[0,1]]));x+=n+rng.choice([.1,.1,1.2])
  z+=2.1
L['beds']=beds
print(count,'props,',len(beds),'flower beds,',len(new),'fence pieces re-laid (was',len(gone),')')
json.dump(L,open(out,'w'),separators=(',',':'),default=float)
