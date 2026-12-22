"""FX visibility (preview tool, v98.1493): python3 fx_vis.py <model.glb[.gz]> <site.json> — marks which fx markers the model itself hides from the
village camera at direction 0 (fire vis/top, glow vis) and writes them back into site.json. To move into tools/render-3d-batch (all 4 directions)."""
import sys,gzip,json,struct,numpy as np
glb,site=sys.argv[1],sys.argv[2]
b=gzip.open(glb).read() if glb.endswith('.gz') else open(glb,'rb').read()
n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);bin0=20+n+8
acc=j['accessors'];bv=j['bufferViews'];pr=j['meshes'][0]['primitives'][0]
def arr(i,dt,k):
  a=acc[i];v=bv[a['bufferView']];o=bin0+v.get('byteOffset',0)+a.get('byteOffset',0)
  return np.frombuffer(b,dt,a['count']*k,o).reshape(-1,k) if k>1 else np.frombuffer(b,dt,a['count'],o)
P=arr(pr['attributes']['POSITION'],'<f4',3).astype(np.float64);I=arr(pr['indices'],'<u4',1).reshape(-1,3)
T0,T1,T2=P[I[:,0]],P[I[:,1]],P[I[:,2]];E1=T1-T0;E2=T2-T0
D=np.array([1,np.tan(np.pi/6)*np.sqrt(2),1.]);D/=np.linalg.norm(D)   # towards the camera
def free(u,h,v,off=.02):
  o=np.array([u,h,-v])+D*off
  pv=np.cross(D,E2);det=(E1*pv).sum(1);ok=np.abs(det)>1e-9;inv=np.where(ok,1/np.where(ok,det,1),0)
  tv=o-T0;uu=(tv*pv).sum(1)*inv;qv=np.cross(tv,E1);vv=(D*qv).sum(1)*inv;t=(E2*qv).sum(1)*inv
  hit=ok&(uu>=0)&(vv>=0)&(uu+vv<=1)&(t>1e-4)
  return not hit.any()
s=json.load(open(site))
for o in s.get('fx',[]):
  if o['type']=='cloth':continue
  if o['type']=='fire':
    top=0
    for k in range(9):
      if free(o['x'],o['z']+.1+k*.15,o['y'],.2):top=k*.15
      elif k>0 and top<k*.15-.2:break
    o['vis']=1 if free(o['x'],o['z']+.1,o['y'],.2) or top>0 else 0;o['top']=round(top,2)
  elif o['type']=='ripple':
    o['hitsVis']=[1 if free(x,o['z']+.25,y) else 0 for x,y in o.get('hits',[])]
  elif o['type']=='glow':
    o['vis']=1 if free(o['x'],o['z'],o['y'],.35) else 0
json.dump(s,open(site,'w'),indent=1)
print(site,[(o['type'],o.get('vis'),o.get('top'),o.get('hitsVis')) for o in s['fx']])
