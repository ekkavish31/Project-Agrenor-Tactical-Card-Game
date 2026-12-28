# Measures every townsfolk part, so that the game can fit a big head to a slim body (fit() in js/town-folk-kit.js).
#   python3 tools/characters/townsfolk/fit.py [parts folder]   → heads.<id>.face, bodies.<id>.build and fit in js/town-folk-kit-data.js · atlas.py runs it by itself; run it after kit.py and men.py
# face = the square root of the bare face below the eyes, standing front (a man's beard counts, hair, hats and ribbons do not), so a round face measures more than a narrow one of the same height.
# build = the width across the chest and arms, standing front, in pixels of the 384 picture (what is held apart from the body does not count).
# mass = the square root of the whole head above the chin (hair and hat too), standing front.
# fit = the middle face and the middle build of women (f) and men (m).
import json,os,sys
import numpy as np
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__))
DATA=HERE+'/../../../js/town-folk-kit-data.js'
EYES=dict(f=80,m=55)      # rows of the 384 picture for a head on its usual place
BEARD=(69,95)             # rows where a man's hair between his cheeks is a beard
CHEST=dict(f=(126,152),m=(108,134))
LOAD=dict(collier=245)     # a load on the back starts right of this column and is not the body
def load(): s=open(DATA).read();a=s.index('{"bodies"');b=s.index('; if (typeof module',a);return s,a,b,json.loads(s[a:b])
def face(folder,name,h):
    x0,y0,w,H=h['box'];a=np.array(Image.open(f'{folder}/head-{name}.webp').convert('RGBA'))[:H,:w,3]/255;M=np.array(Image.open(f'{folder}/head-{name}-mask.webp').convert('L'));plane=lambda k:M[k*H:k*H+H,:w]/255
    man='tone' in h;skin=plane(4)*a if man else a*(1-plane(0))*(1-plane(1));on=skin>.5;on[:max(EYES['m' if man else 'f']-y0,0)]=0
    if man:xs=np.where(on.sum(0)>2)[0];beard=(plane(0)>.5)&(a>.5);beard[:BEARD[0]-y0]=0;beard[BEARD[1]-y0:]=0;beard[:,:xs[0]]=0;beard[:,xs[-1]+1:]=0;on|=beard
    return round(float(on.sum())**.5,1)
CHINROW=dict(f=103,m=89)   # the chin on the 384 picture
def mass(folder,name,h):
    x0,y0,w,H=h['box'];a=np.array(Image.open(f'{folder}/head-{name}.webp').convert('RGBA'))[:H,:w,3]>128;return round(float(a[:CHINROW['m' if 'tone' in h else 'f']-y0].sum())**.5,1)
def build(folder,name,b):
    x0,y0,w,H=b['box'];a=np.array(Image.open(f'{folder}/body-{name}.webp').convert('RGBA'))[:H,:w,3]>128;nx,ny=b['neck']['sw'][0];n=int(nx-x0);r=[];w=min(w,LOAD.get(name,9999)-x0)
    for y in range(*CHEST['f' if ny>90 else 'm']):
        gap=np.where(~a[y-y0][:w])[0];l=gap[gap<n];q=gap[gap>n];r.append((q[0] if len(q) else w)-(l[-1]+1 if len(l) else 0))
    return round(float(np.median(r)),1)
def main(folder):
    s,a,b,K=load();sex=lambda k:'m' if k else 'f';F={'f':[],'m':[]};B={'f':[],'m':[]}
    for n,h in K['heads'].items():h['face']=face(folder,n,h);h['mass']=mass(folder,n,h);F[sex('tone' in h)].append(h['face'])
    for n,v in K['bodies'].items():v['build']=build(folder,n,v);B[sex(v['neck']['sw'][0][1]<90)].append(v['build'])
    K['fit']={g:[round(float(np.median(F[g])),1),round(float(np.median(B[g])),1)] for g in 'fm'};open(DATA,'w').write(s[:a]+json.dumps(K,separators=(',',':'),ensure_ascii=False)+s[b:]);print('fit',K['fit'])
if __name__=='__main__':main(sys.argv[1] if len(sys.argv)>1 else HERE+'/../../../assets/village-town/folk-kit')
