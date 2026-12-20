# v5.2 tile: python3 tools/world-map-3d/tile_detail.py <paint.json> <out tile.json>
# refines the world heightmap (paint.json 'hg', 3 km) over one tile: erosion at 1.15 km then 0.58 km (Nor'Chorthal's recipes),
# keeps the world map's shape above ~6 km, writes 'hx' (16-bit heights, 1.15 km) + 'nx' (normal map, 0.58 km) + 'HX' bounds
import os,sys,time,io,base64,json; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from ph import *; from erode import *
T0=time.time()
PJ=json.load(open(sys.argv[1])); OUTJ=sys.argv[2]
g=np.asarray(Image.open(io.BytesIO(base64.b64decode(PJ['hg'].split(',',1)[1]))).convert('RGB')).astype(np.float64)
GH=(g[...,0]*256+g[...,1])/65535*146-6; GX0,GZ0,GK=PJ['GH'][0],PJ['GH'][1],PJ['GH'][2]
PX0,PX1,PZ0,PZ1,KH=1000.,1750.,-735.,272.,1.15
W=int(round((PX1-PX0)/KH)); H=int(round((PZ1-PZ0)/KH))
X=PX0+(np.arange(W)+0.5)*KH; Z=PZ0+(np.arange(H)+0.5)*KH
ZZ,XX=np.meshgrid((Z-GZ0)/GK-0.5,(X-GX0)/GK-0.5,indexing='ij')
h=nd.map_coordinates(GH,[ZZ,XX],order=3,mode='nearest')
sea=h<0; land=~sea
base=nd.gaussian_filter(h,40/KH)
rel=nd.maximum_filter(h,int(20/KH))-nd.minimum_filter(h,int(20/KH))   # local relief over 20 km
mm=ss(4,14,rel)*land                      # 0 on plains and rolling hills, 1 on real ranges
mt=np.clip(h-base,0,None)*mm+mm*6
nz=(nd.gaussian_filter(np.random.default_rng(5).random((H,W)),1.0)-0.5)*2.5*ss(3,12,mt)
h1=np.where(sea,h,h+nz)
h1=erode(h1,KH,mt*0.003,land,iters=40,K=0.05,m=0.5,diff=0.1,fixed=sea)
h1=np.where(sea,h,np.maximum(h1,0.05)); h1=h+(h1-h)*mm
print('1.15',time.time()-T0)
h2=nd.zoom(h1,2,order=3); K2=KH/2; s2=nd.zoom(sea.astype(np.float32),2,order=1)>0.5
m2=np.clip(nd.zoom(mt,2,order=1),0,None); mm2=np.clip(nd.zoom(mm,2,order=1),0,1); h2u=h2.copy()
n2=(nd.gaussian_filter(np.random.default_rng(3).random(h2.shape),1.2)-0.5)*4*ss(4,14,m2)
h2=np.where(s2,h2,h2+n2)
h2=erode(h2,K2,m2*0.002,~s2,iters=45,K=0.035,m=0.5,diff=0.08,fixed=s2); h2=h2u+(h2-h2u)*mm2
# keep the world map's own shape at scales above ~6 km (no flattened tops), take only the carved detail below that from the erosion
hb2=nd.zoom(h,2,order=3); sg_=6/K2
h2=np.where(s2,h2,hb2+(h2-nd.gaussian_filter(h2,sg_))-0.4*(hb2-nd.gaussian_filter(hb2,sg_)))
print('0.58',time.time()-T0)
# the height patch at 1.15 km = the 0.58 km result averaged back (so the mesh follows the carved valleys)
hx=h2.reshape(H,2,W,2).mean((1,3)); hx=np.where(sea,h,hx)
# fade the patch's low frequencies to the world map so its edge never steps
print('diff mean',float(np.abs(hx-h).mean()),'max',float(np.abs(hx-h).max()))
v=np.clip(np.round((hx+6)/146*65535),0,65535).astype(np.uint32)
rgb=np.dstack([v>>8,v&255,np.zeros_like(v)]).astype(np.uint8)
b=io.BytesIO(); Image.fromarray(rgb).save(b,'PNG'); hxs='data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
gy,gx=np.gradient(h2,K2)
n=np.dstack([-gx,np.ones_like(h2),-gy]); n/=np.linalg.norm(n,axis=-1,keepdims=True)
nrgb=((n*0.5+0.5)*255).round().astype(np.uint8)
b=io.BytesIO(); Image.fromarray(nrgb).save(b,'WEBP',quality=85); nxs='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
json.dump({'hx':hxs,'nx':nxs,'HX':[PX0,PZ0,KH,W,H]},open(OUTJ,'w'))
print('done',W,H,len(hxs)//1024,len(nxs)//1024,'KB',time.time()-T0)
