"""Offline Arz color trial. From repo root: python tools/arz-palette.py ../arz-trial
Requires Node, Pillow, NumPy, SciPy. Output must be outside the checkout.
"""
import sys,json,subprocess
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

paths=json.loads(subprocess.check_output(['node','-e',"""require('./js/arz-living.js')
console.log(JSON.stringify(['SW','NE'].flatMap(d=>ArzLiving.poses.map((_,i)=>ArzLiving.file(i,d)))))"""]))
dest=Path(sys.argv[1]).resolve()
if dest.is_relative_to(Path.cwd()) or len(paths)!=50: raise ValueError('Check output folder and pose list')
# Center of the hair mass on each 384px cell, including foreshortened poses.
centers=[(175,65),(170,156),(183,37),(180,51),(196,55),(189,62),(185,43),
 (173,110),(170,109),(168,109),(179,83),(177,83),(178,99),(172,84),(171,81),(171,98),
 (194,82),(166,95),(174,96),(168,112),(189,84),(180,82),(167,107),(186,91),(193,90),
 (186,66),(200,160),(194,49),(198,54),(196,57),(180,69),(195,50),
 (202,112),(209,113),(214,117),(200,97),(203,103),(204,103),(200,96),(208,94),(204,102),
 (190,87),(207,102),(214,107),(217,117),(211,85),(214,83),(225,109),(199,101),(182,90)]
M=np.array([[.4124564,.3575761,.1804375],[.2126729,.7151522,.072175],[.0193339,.119192,.9503041]])/np.array([.95047,1,1.08883])[:,None]
def lab(rgb):
 c=rgb/255
 xyz=np.where(c>.04045,((c+.055)/1.055)**2.4,c/12.92)@M.T
 x,y,z=np.moveaxis(np.where(xyz>(6/29)**3,np.cbrt(xyz),xyz*841/108+4/29),-1,0)
 return np.stack([116*y-16,500*(x-y),200*(y-z)],-1)
def rgb(v):
 l,a,b=np.moveaxis(v,-1,0); y=(l+16)/116
 u=np.stack([y+a/500,y,y-b/200],-1)
 c=np.maximum(0,np.where(u>6/29,u**3,(u-4/29)*108/841)@np.linalg.inv(M).T)
 return np.rint(255*np.clip(np.where(c>.0031308,1.055*c**(1/2.4)-.055,c*12.92),0,1)).astype('uint8')
def ramp(v,lo,hi):
 a=np.clip((v-lo)/(hi-lo),0,1)
 return a*a*(3-2*a)
def masks(im,i):
 r,g,b,a=np.moveaxis(im.astype(float),-1,0)
 y,x=np.indices(a.shape);cx,cy=centers[i]
 def smooth(v):return gaussian_filter(v,2.3)
 h=60*smooth((g-b)*a)/np.maximum(smooth((r-b)*a),1)
 valid=ramp(a,30,205)*ramp(r-b,5,23)
 head=1-ramp(((x-cx)/48)**2+((y-cy)/(43 if i>=25 else 38))**2,.82,1.43)
 hair=head*(1-ramp(h,17,23))*(1-ramp(r,208,253)*ramp(g,136,205))
 cloak=ramp(h,26,34)*(1-ramp(r,152,224))*(1-head)*ramp(y,cy+14,cy+39)*(1-ramp(y,283,316))
 boot=ramp(y,277,315)*(1-ramp(r,165,212))*(1-ramp(h,22,31))
 return {k:valid*v for k,v in [('hair',hair),('cloak',cloak),('boots',boot)]}
def stats(v,w):
 # Discard specular trim, edge antialiasing and the deepest outlines.
 p=v[(w>.67)&(v[:,:,0]>12)&(v[:,:,0]<72)]
 if len(p)<65:raise ValueError('Insufficient mask samples')
 return np.median(p,axis=0)
report=[]
for i,path in enumerate(paths):
 im=np.array(Image.open(path).convert('RGBA'))
 assert im.shape==(384,384,4)
 v=lab(im[:,:,:3]);delta=np.zeros_like(v);m=masks(im,i)
 if i%25==0:
  master={k:stats(v,w) for k,w in m.items()}
  continue
 for k,w in m.items():
  gap=master[k]-stats(v,w)
  change=np.clip(gap,[-12,-8,-8],[12,8,8])*[.91,.96,.96]
  delta+=w[:,:,None]*change
 # Preserve highlight and ink values. Never change alpha.
 out=im.copy()
 out[:,:,:3]=rgb(v+delta*(ramp(v[:,:,0],5,18)*(1-ramp(v[:,:,0],67,88)))[:,:,None])
 target=dest/path;target.parent.mkdir(exist_ok=True,parents=True)
 Image.fromarray(out).save(target,lossless=True,method=5)
 check=np.array(Image.open(target).convert('RGBA'))
 assert np.array_equal(check[:,:,3],im[:,:,3])
 after=lab(check[:,:,:3])
 for k,w in m.items():
  diffs=[round(float(np.linalg.norm(stats(p,w)-master[k])),2) for p in (v,after)]
  report.append([path,k,*diffs])
(dest/'distances.json').write_text(json.dumps(report,indent=2))
for k in master:
 pairs=np.array([r[2:] for r in report if r[1]==k])
 print(k,'median Lab distances',np.median(pairs,axis=0),'improved',sum(pairs[:,1]<pairs[:,0]))
