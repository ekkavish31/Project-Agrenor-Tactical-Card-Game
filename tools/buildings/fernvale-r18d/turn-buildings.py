"""Fernvale houses face the fountain square, or the street that leads there (user, 22 Dec 2026: "หันไปด้านเดียวกันหมด แปลกๆ … พยายามหันไปทางลานน้ำพุ").
A building turns together with its whole plot (yard, kitchen garden, props), is nudged clear of roads and neighbours, and gets a new
straight footpath from its door. Run before fill-lots.py, which grows the plots and lays fences for the new fronts.
  python3 turn-buildings.py in.json out.json"""
import sys,json,os,importlib.util,numpy as np
from math import *
from PIL import Image,ImageDraw
s=importlib.util.spec_from_file_location('c',os.path.join(os.path.dirname(os.path.abspath(__file__)),'check-overlaps.py'));C=importlib.util.module_from_spec(s);src,out=sys.argv[1:3];sys.argv=['x'];s.loader.exec_module(C)
N,E,S_,W=(0,-1),(1,0),(0,1),(-1,0)
TURN=dict(npc9=N,npc8=N,npc10=N,npc4=N,npc7=N,npc14=N,npc3=N,npc12=N,npc13=W,npc11=W,npc1=N,npc6=W,npc15=W)
L=json.load(open(src));B=L['buildings'];G=1900;px=lambda p:((p[0]+95)*10,(p[1]+95)*10);R4=lambda v:round(float(v),3)
im=Image.new('1',(G,G));D=ImageDraw.Draw(im)
for r in L['roads']:D.line([px(p) for p in r['pts']],fill=1,width=int(r['w']*10)+4)
P=L['plaza'];D.rectangle([*px((P['x']-P['r'],P['z']-P['r'])),*px((P['x']+P['r'],P['z']+P['r']))],fill=1);ROAD=np.array(im)
corners=lambda o,g=0:np.array([[o['c'][k]+i*(o['h'][0]+g)*o['ax'][0][k]+j*(o['h'][1]+g)*o['ax'][1][k] for k in(0,1)] for i,j in((1,1),(1,-1),(-1,-1),(-1,1))])
def poly(objs,g=0):
 im=Image.new('1',(G,G));d=ImageDraw.Draw(im)
 for o in objs:d.polygon([px(p) for p in corners(o,g)],fill=1)
 return np.array(im)
inside=lambda o,x,z,g=0:all(abs((x-o['c'][0])*a[0]+(z-o['c'][1])*a[1])<=h+g for a,h in zip(o['ax'],o['h']))
def foot(b):
 w=C.place(C.points(b['model']),b);w=w[w[:,1]<2.3];return dict(c=[(w[:,0].min()+w[:,0].max())/2,(w[:,2].min()+w[:,2].max())/2],h=[np.ptp(w[:,0])/2+.35,np.ptp(w[:,2])/2+.35],ax=[[1,0],[0,1]])
# ---- the fountain square: the fountain stood off centre between its streets; now everything is set out round the true middle
F=(1.79,.6);L['plaza'].update(x=F[0],z=F[1]);L['square']=dict(c=list(F),h=[12.0,9.6],r=8.75)
for q in L['buildings']:
 if q['kind']=='fountain':q['x'],q['z'],q['rot']=F[0],F[1],0
L['props']=[p for p in L['props'] if not p.get('plaza')]
sq=lambda m,x,z,rot,**k:L['props'].append(dict(model=m,x=round(F[0]+x,2),z=round(F[1]+z,2),rot=round(rot,3),plaza=True,**k))
L['trees']=[t for t in L['trees'] if not(abs(t['x']-F[0])<11.5 and abs(t['z']-F[1])<9.2)]
for sx in(-1,1):
 for sz in(-1,1):
  a=atan2(sz*.80,sx);at=lambda r,t:(r*cos(t),r*sin(t))
  for t in(a-.225,a+.225):x,z=at(7.35,t);sq('street-bench',x,z,atan2(-x,-z))                          # in each corner two benches side by side, facing the water
  sq('mira-planter',*at(7.45,a),atan2(-cos(a),-sin(a)));sq('kit-street-lamp',*at(8.35,a),0)          # flowers between them, one lamp behind
  if sx+sz<2:                                                                                        # a shade tree in its own round bed; the corner nearest the camera stays low
   sq('plaza-tree-ring',sx*9.7,sz*7.6,0);L['trees'].append(dict(model='tree-round-b',x=round(F[0]+sx*9.7,2),z=round(F[1]+sz*7.6,2),s=.52,a=sx+sz*2,plaza=True))
  else:sq('kit-flower-bed',9.7,7.6,0)
# the well and the notice board stand on the far (west) side, so they never hide a bench
sq('gov-proclamation-board',-10.7,-2.9,pi/2);sq('street-well',-10.2,1.5,pi/2)
for z in(-2.6,2.6):sq('garden-flower-box',10.7,z,pi/2)
STREET=('kit-street-lamp','street-signpost','street-town-gate','street-bench','gov-','street-cart','street-hay')
groups={}
for i,b in enumerate(B):
 if b.get('id') not in TURN:continue
 lot=next((l for l in L['lots'] if l.get('bi')==i),None);base=lot or foot(b)
 plots=[p for p in L['plots'] if np.hypot(*(np.array(p['c'])-base['c']))<14 and any(inside(base,*q,1.2) for q in corners(p))]
 zone=[base]+plots;props=[p for p in L['props'] if not p['model'].startswith(STREET) and (p.get('bi')==i or p.get('bi') is None and any(inside(o,p['x'],p['z'],.9) for o in zone))]
 groups[i]=dict(lot=lot,base=base,plots=plots,props=props)
for i,g in groups.items():
 b=B[i];f0=np.array(b['face'],float);f1=np.array(TURN[b['id']],float);d=next(a for a in(0,pi/2,-pi/2,pi) if np.allclose([cos(a)*f0[0]+sin(a)*f0[1],-sin(a)*f0[0]+cos(a)*f0[1]],f1,atol=.02))
 pts=np.concatenate([corners(o) for o in [g['base']]+g['plots']]);ctr=(pts.min(0)+pts.max(0))/2;co,si=cos(d),sin(d)
 rot=lambda x,z,o=ctr:(o[0]+co*(x-o[0])+si*(z-o[1]),o[1]-si*(x-o[0])+co*(z-o[1]));vec=lambda v:[R4(co*v[0]+si*v[1]),R4(-si*v[0]+co*v[1])]
 old=np.array(b['door'])
 b['x'],b['z']=rot(b['x'],b['z']);b['door']=list(rot(*b['door']));b['face']=[int(round(v)) for v in f1];b['rot']=R4((b['rot']+d+pi)%(2*pi)-pi)
 areas=([g['lot']] if g['lot'] else [])+g['plots']
 for o in areas:
  o['c']=list(rot(*o['c']));o['ax']=[vec(a) for a in o['ax']]
  if o.get('apron'):o['apron']['c']=list(rot(*o['apron']['c']))
 for p in g['props']:p['x'],p['z']=rot(p['x'],p['z']);p['rot']=R4(p.get('rot',0)+d)
 # nudge until the plot and the house stand clear
 mine=areas+[foot(b)];others=[l for l in L['lots'] if l is not g['lot'] and l.get('bi')!=i]+[p for p in L['plots'] if p not in g['plots']]+L['fields']+[foot(q) for j,q in enumerate(B) if j!=i and not any(l.get('bi')==j for l in L['lots'])]
 bad=ROAD|poly(others,.15);M=poly(mine);ys,xs=np.nonzero(M);best=None
 for dx in range(-100,101,2):
  for dz in range(-100,101,2):
   n=hypot(dx,dz)
   if best and n*.06>=best[0]:continue
   hit=bad[(ys[::7]+dz).clip(0,G-1),(xs[::7]+dx).clip(0,G-1)].sum();q=hit*3+n*.06
   if best is None or q<best[0]:best=(q,dx/10,dz/10,int(hit))
 _,dx,dz,hit=best
 for o in areas:
  o['c']=[R4(o['c'][0]+dx),R4(o['c'][1]+dz)]
  if o.get('apron'):o['apron']['c']=[R4(o['apron']['c'][0]+dx),R4(o['apron']['c'][1]+dz)]
 for p in g['props']:p['x'],p['z']=R4(p['x']+dx),R4(p['z']+dz)
 b['x'],b['z']=R4(b['x']+dx),R4(b['z']+dz);b['door']=[R4(b['door'][0]+dx),R4(b['door'][1]+dz)]
 k=min(range(len(L['paths'])),key=lambda k:np.hypot(*(np.array(L['paths'][k]['pts'][0])-old)));t=0;q=np.array(b['door'])
 while t<20:
  x=((q+f1*t+95)*10).astype(int)
  if ROAD[x[1],x[0]]:break
  t+=.1
 L['paths'][k]['pts']=[b['door'],[R4(q[0]+f1[0]*(t+.15)),R4(q[1]+f1[1]*(t+.15))]]
 print(b['id'],b['model'],'faces',TURN[b['id']],'moved',(dx,dz),'still touching',hit,'path %.1f m'%t,len(g['props']),'props',len(g['plots']),'plots')
json.dump(L,open(out,'w'),separators=(',',':'),default=float)
