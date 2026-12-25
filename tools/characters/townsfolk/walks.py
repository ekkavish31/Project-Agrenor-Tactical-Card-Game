import sys,os,glob;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from lib import *
I=A+'tactics/imported/'
def frames(k,d):
    v=[V+f'npc/{k}/{d}-walk{i}.webp' for i in range(1,13)]
    if os.path.exists(v[11]):return v
    g=[x for x in glob.glob(I+f'ally-{k}-walk-{d}*') if os.path.isdir(x)]
    if g:return sorted(glob.glob(g[0]+'/*.webp'))
    return [x for x in v if os.path.exists(x)]
if __name__=='__main__':
    for k in 'mother vera mira may marta hilda tess ella ash'.split():
        for d in('sw','ne'):
            f=frames(k,d);print(k,d,len(f),f and f[0][len(A):],Image.open(f[0]).size if f else '')
    W=Image.new('RGB',(13*150,9*190*2),(151,168,128));y=0
    for d in('sw','ne'):
        for k in 'mother vera mira may marta hilda tess ella ash'.split():
            for i,p in enumerate([path(k,d)]+frames(k,d)[:12]):
                m=Image.open(p).convert('RGBA');s=m.width/384;m=m.crop([int(v*s) for v in(72,0,312,380)]).resize((120,190),Image.LANCZOS);W.paste(m,(i*150,y),m)
            y+=190
    W.crop((0,0,1950,1710)).save('w_sw.jpg',quality=88);W.crop((0,1710,1950,3420)).save('w_ne.jpg',quality=88)
