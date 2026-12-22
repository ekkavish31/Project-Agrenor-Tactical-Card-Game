"""The heroes' fenced home farm (user, 22 Dec 2026), laid over the finished town in two states:
  python3 farm.py in.json wild.json repaired.json
wild      what the player finds after the prologue: barn and coop in ruins, broken fences, stumps, stones, branches and weeds to clear
repaired  the same ground cleared and rebuilt. Positions of the buildings, pond, gate, 10 × 7 crop field and pasture are the same in both."""
import sys,json,random
from math import *
src,wild,done=sys.argv[1:4]
X0,X1,Z0,Z1=-90.6,-40.6,-10.8,34.2;FX=-70.6;GX=-52.85;FR=15.2;DV=-49.6      # fence corners, gate, house front line, pasture divider
FIELD=dict(c=(-80.61,.57),x=6.65,z=9.5)                                       # the game's 10 × 7 tiles, 1.9 m each
BARN=(-66,26);COOP=(-69.4,15.0);POND=(-81.6,25.4)
def inside(x,z,m=0):return X0-m<x<X1+m and (Z0-m<z<Z1+m if x<FX+m else (4.9-m if x<-55 else FR-m)<z<Z1+m)
LANES=[[(GX,14.0),(GX-.2,17.5),(-54.6,21.5),(-57.4,25.4),(-60.6,26)],[(-54.6,21.0),(-59.5,20.4),(-66,20.45),(-72.6,20.35),(-76.2,24.2)],[(-73.1,20.35),(-73.0,15.5),(-73.3,10.4)]]
def dist(x,z):
 m=99
 for l in LANES:
  for a,b in zip(l,l[1:]):dx,dz=b[0]-a[0],b[1]-a[1];t=max(0,min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));m=min(m,hypot(x-a[0]-dx*t,z-a[1]-dz*t))
 return m
def run(a,b,kind,wildness,R,out):
 """fence from a to b: whole 4 m pieces, then 2 m and 1 m; each piece carries the post at its start"""
 L=hypot(b[0]-a[0],b[1]-a[1]);ux,uz=(b[0]-a[0])/L,(b[1]-a[1])/L;rot=atan2(-uz,ux);s=0
 while L-s>.6:
  n=4 if L-s>=3.9 else 2 if L-s>=1.9 else 1;x,z=a[0]+ux*(s+n/2),a[1]+uz*(s+n/2);m=f'wall-fence-{kind}'+('' if n==4 else f'-{n}');q=R.random()
  if wildness and q<wildness:
   if n==4 and q>wildness*.22:m='farm-fence-broken-'+R.choice('ab')
   elif q<=wildness*.22:s+=n;continue
  out.append(dict(model=m,x=round(x,2),z=round(z,2),rot=round(rot,3),fence=True,bi='farm',of='farm'));s+=n
 out.append(dict(model=f'wall-fence-{kind}-post',x=round(b[0],2),z=round(b[1],2),rot=0,fence=True,bi='farm',of='farm'))
def build(is_wild):
 L=json.load(open(src));R=random.Random(11);P=L['props'];add=lambda m,x,z,rot=0,**k:P.append(dict(model=m,x=round(x,2),z=round(z,2),rot=round(rot,3),of='farm',**k))
 P[:]=[p for p in P if not(p['model']=='street-hay-bales' and p['x']<-70) and not(p['model']=='hero-bush' and inside(p['x'],p['z']))]
 L['fields']=[f for f in L['fields'] if not(-52<f['c'][0]<-40 and 15<f['c'][1]<29)]
 solid=[(BARN[0]+1,BARN[1],7.2,5.2),(COOP[0]+.2,COOP[1]+.9,3.6,4.2),(POND[0],POND[1],5.4,5.6),(FIELD['c'][0],FIELD['c'][1],7.2,10.1),(-61.3,10,7.6,7.8),(-62.6,18.0,1.9,1.9)]
 free=lambda x,z,r:all(abs(x-a)>w+r or abs(z-b)>h+r for a,b,w,h in solid)
 edge=lambda x,z:min(abs(x-X0),abs(z-Z1),abs(x-X1) if z>FR else 99,abs(z-Z0) if x<FX else 99,abs(x-FX) if z<5 else 99,abs(z-FR) if x>-55 else 99,abs(x-DV) if z>FR else 99)
 # the woods stay outside and along the west and south edge; inside, only trees that leave the ground usable
 T=[]
 for t in L['trees']:
  x,z=t['x'],t['z']
  if inside(x,z,2.5):
   if t['model']=='tree-grove' and inside(x,z,.5) or t['model'].startswith('tree-pine') and x>-82:continue      # a grove's crown would swallow the fence
   if not inside(x,z,-1.3):
    if edge(x,z)<1.3:continue
   elif not free(x,z,2.4 if x>-88 else 1.4) or dist(x,z)<2.6 or edge(x,z)<1.6 or (not is_wild and (x>-76 or z>29)):continue
  T.append(t)
 L['trees']=T
 for f in L['fields']:
  if is_wild and abs(f['c'][0]-FIELD['c'][0])<1 and abs(f['c'][1]-FIELD['c'][1])<1:f['fallow']=True      # grass has taken most of the old rows
 for l in LANES[:1] if is_wild else LANES:L['paths'].append(dict(w=1.1 if is_wild else 2.0 if l is LANES[0] else 1.6,pts=[list(p) for p in l]))
 for a,b in(((FX,Z0),(X0,Z0)),((X0,Z0),(X0,Z1)),((X0,Z1),(X1,Z1)),((X1,Z1),(X1,FR)),((X1,FR),(GX+2.35,FR)),((FX,4.6),(FX,Z0))):run(a,b,'rail',.42 if is_wild else 0,R,P)
 run((DV,FR+.5),(DV,23.2),'rail',.6 if is_wild else 0,R,P);run((DV,27.2),(DV,Z1-.4),'rail',.6 if is_wild else 0,R,P)
 if not is_wild:add('wall-fence-rail-gate',DV,25.2,pi/2,gate=True,fence=True,bi='farm')
 add('farm-gate',GX,FR,0,gate=True)
 s='-ruin' if is_wild else '';add('farm-barn'+s,*BARN,pi/2);add('farm-coop'+s,*COOP);add('farm-pond',*POND,pi/2);add('street-well',-62.6,18.0,0)
 grid=[(FIELD['c'][0]-FIELD['x']+.95+i*1.9,FIELD['c'][1]-FIELD['z']+.95+j*1.9) for j in range(10) for i in range(7)]
 put=[]
 def scatter(models,n,r,test,s=(1,1),lane=1.15,gap=.35):
  k=0
  for _ in range(n*60):
   if k>=n:break
   x,z=R.uniform(X0+1,X1-1),R.uniform(Z0+1,Z1-1)
   if not inside(x,z,-1) or edge(x,z)<r+.6 or dist(x,z)<r+lane or not free(x,z,r) or not test(x,z) or any(hypot(x-a,z-b)<r+c+gap for a,b,c in put) or any(hypot(x-t['x'],z-t['z'])<r+1.7 for t in L['trees']) or any(hypot(x-p['x'],z-p['z'])<r+.9 for p in P if p['x']<-40 and p['z']>4 and (p.get('of')!='farm' or not (p.get('fence') or p.get('clutter') or 'crop' in p['model'] or p['model'].startswith(('farm-barn','farm-coop','farm-pond'))))):continue
   put.append((x,z,r));k+=1;m=R.choice(models);q=round(R.uniform(*s),2)
   if q==1:add(m,x,z,R.uniform(0,6.28),clutter=True)
   else:L['trees'].append(dict(model=m,x=round(x,2),z=round(z,2),s=q,a=round(R.uniform(0,6.28),2),clutter=True))
 everywhere=lambda x,z:True;meadow=lambda x,z:x>DV
 if is_wild:
  # the crop field: about half its tiles hold something to clear (weed, stone, branch, stump as in the game's garden)
  R.shuffle(grid)
  for i,(x,z) in enumerate(grid[:66]):
   m='farm-stump' if i<8 else 'farm-rocks' if i<18 else 'farm-branches' if i<27 else 'farm-weeds' if i<43 else None
   if m:add(m,x,z,R.choice([0,pi/2,pi]) if m=='farm-branches' else R.uniform(0,6.28),clutter=True,onfield=True)
   else:L['trees'].append(dict(model=R.choice(['plant-tall-grass','plant-tall-grass','plant-bush']),x=round(x,2),z=round(z,2),s=round(R.uniform(.6,1.0),2),a=round(R.uniform(0,6),2),clutter=True))
  yard=lambda x,z:x>-63 and z<20.5                          # the house's own yard stays walkable, a few weeds only
  far=lambda x,z:not yard(x,z)
  scatter(['farm-snag'],5,1.0,far);scatter(['farm-boulder'],10,1.2,far);scatter(['farm-log'],8,1.5,far);scatter(['farm-stump'],15,.8,far)
  scatter(['farm-bramble'],26,1.15,far,lane=.9,gap=.1);scatter(['tree-sapling'],16,.8,far,(.55,1.0),gap=.2)
  scatter(['farm-branches'],14,.95,far,gap=.15);scatter(['farm-rocks'],16,.7,far,gap=.15)
  scatter(['plant-bush','plant-bush-flowers'],34,.7,far,(.5,.95),lane=.7,gap=.1)
  scatter(['farm-weeds'],95,.55,far,lane=.25,gap=.05);scatter(['farm-weeds'],7,.55,yard,lane=.3)
  scatter(['plant-tall-grass'],230,.4,far,(.75,1.3),lane=.1,gap=.02);scatter(['plant-tall-grass'],10,.4,yard,(.6,.9),lane=.3)
 else:
  kinds=['cabbage','carrot','tomato','pumpkin','strawberry','lettuce','potato'];per={}
  for j in range(10):
   for i in range(7):
    if j>=9 and i>3:continue                                # freshly tilled corner, ready to sow
    x,z=FIELD['c'][0]-FIELD['x']+.95+i*1.9,FIELD['c'][1]-FIELD['z']+.95+j*1.9;k=kinds[(j//2+(3 if i>3 else 0))%7];st=4 if j<7 else 3
    if (i,j)==(3,4):add('garden-scarecrow',x,z,pi/4,onfield=True);continue
    for a in((0,) if k=='pumpkin' else (-.47,.47)):
     for b in((0,) if k=='pumpkin' else (-.47,.47)):add(f'garden-crop-{k}-{st}',x+a,z+b,R.uniform(0,6.28))
  add('farm-bin',-57.6,17.4,pi/2);add('farm-compost',-71.9,7.2,pi/2);add('farm-trough',-46.6,18.4,0);add('street-hay-bales',-42.8,31.6,.2);add('street-hay-bales',-45.6,32.0,1.5);add('farm-trough',-42.2,25.0,pi/2)
  add('street-wheelbarrow',-70.7,10.4,1.4);add('hero-crate-stack',-60.0,21.9,0);add('hero-barrel',-60.1,30.9,0);
  add('street-woodpile',-58.6,32.9,0);add('kit-street-lamp',-52.2,21.6,0);add('kit-street-lamp',-75.0,18.8,0);add('street-bench',-75.4,20.0+9.6,pi/2)
  for x,z in((-86.2,31.8),(-80.6,31.9),(-74.8,32),(-68.9,32)):L['trees'].append(dict(model='tree-apple',x=x,z=z,s=.5,a=x%6))
  for x,z in((-85.9,13.6),(-78.6,14.6)):L['trees'].append(dict(model='tree-apple',x=x,z=z,s=.46,a=x%6))
  for x,z in((-51.9,31.4),(-54.9,31.4)):add('garden-raised-vegetable-bed',x,z,0)
  scatter(['mira-flower-bush','mira-lupins'],46,.55,lambda x,z:(edge(x,z)<1.9 or dist(x,z)<2.4 or hypot(x-POND[0],z-POND[1])<8.6) and x<DV-1);scatter(['plant-tall-grass'],10,.45,lambda x,z:edge(x,z)<1.8,(.5,.7));scatter(['hero-bush'],14,.7,lambda x,z:edge(x,z)<2.4)
 L['farm']=dict(state='wild' if is_wild else 'repaired',fence=[[X0,Z0],[X1,Z1]],gate=[GX,FR],field=[FIELD['c'][0],FIELD['c'][1],10,7,1.9])
 return L
for w,o in((True,wild),(False,done)):
 L=build(w);json.dump(L,open(o,'w'),separators=(',',':'));print(L['farm']['state'],sum(p.get('of')=='farm' for p in L['props']),'pieces',sum(bool(p.get('clutter')) for p in L['props']+L['trees']),'to clear')
