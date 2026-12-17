import sys, io, json, base64
sys.path.insert(0,'/tmp/wmtools')
from ph import *
WW=np.asarray(Image.open(WWp).convert('RGB')).astype(np.float32)
h,d=heights2(WW,2.5158,True)
np.save('/tmp/wm/ph/hfinal.npy',h)
s=np.sqrt(np.clip((h+5)/100,0,1))*255
# G: how rugged the painted land is (rock and broken snow), for fine ridges under the 2.5 km grid; B: smooth snow plateau
rough=ss(0.2,0.6,d['R'])*(h>0.5)*(1-0.6*d['flat'])
plat=nd.gaussian_filter(d['Pm'].astype(np.float32),1.2)*(h>0.5)
rgb=np.dstack([np.round(s),np.round(rough*255),np.round(plat*255)]).astype(np.uint8)
buf=io.BytesIO(); Image.fromarray(rgb,'RGB').save(buf,'PNG',optimize=False); hp=buf.getvalue()
def b64(b,mime): return 'data:'+mime+';base64,'+base64.b64encode(b).decode()
ww=open(WWp,'rb').read(); hd=open(HDp,'rb').read()
out=dict(ww=b64(ww,'image/webp'),hd=b64(hd,'image/webp'),h=b64(hp,'image/png'),
  WW=[-2401.8,-1187.3,2.5158,2.5158,1870,841], HD=[-763.99,-767.16,1.15387,1.14600,1596,1124], hEnc=[-5,100])
json.dump(out,open('/home/user/worldmap/paint.json','w'))
print('height png',len(hp),'total json',sum(len(v) for v in out.values() if isinstance(v,str)))

# ---- v4.2 · finer heights over the close-up painting: the large shape from the world-wide grid, the detail from the HD picture
HDi=np.asarray(Image.open(HDp).convert('RGB')).astype(np.float32)
KH=1.15
hh,dh=heights2(HDi,KH,True)
Hh,Wh=hh.shape
# world-wide height sampled at every HD pixel (HD sits on world-wide at px (651,167), 732×512)
ys=167+(np.arange(Hh)+0.5)*512/Hh-0.5; xs=651+(np.arange(Wh)+0.5)*732/Wh-0.5
YY,XX=np.meshgrid(ys,xs,indexing='ij')
hw=nd.map_coordinates(h,[YY,XX],order=1)
sig=6/KH
detail=hh-nd.gaussian_filter(hh,sig)
landb=(hh>0.5)&(hw>0.5)
fl=nd.map_coordinates(d['flat'],[YY,XX],order=1)
hf=hw+np.where(landb,detail*(1-0.65*fl),0)
# keep the HD picture's own coastline and rivers: where it shows water, the land is low
water=dh['sea']|dh['inw']
hf=np.where(water,np.minimum(hf,np.where(dh['sea'],hw.clip(max=-0.4),-0.3)),np.maximum(hf,0.15))
np.save('/tmp/wm/ph/hhd.npy',hf)
s2=np.sqrt(np.clip((hf+5)/100,0,1))*255
rw=nd.map_coordinates(rough,[YY,XX],order=1); pw_=nd.map_coordinates(plat,[YY,XX],order=1)
rgb2=np.dstack([np.round(s2),np.round(rw*255),np.round(pw_*255)]).astype(np.uint8)
buf=io.BytesIO(); Image.fromarray(rgb2,'RGB').save(buf,'PNG',optimize=False); hp2=buf.getvalue()
out['h2']=b64(hp2,'image/png')
json.dump(out,open('/home/user/worldmap/paint.json','w'))
print('hd height png',len(hp2), 'total', sum(len(v) for v in out.values() if isinstance(v,str)))
