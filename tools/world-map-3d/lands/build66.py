import sys,json,base64,io,re; sys.path.insert(0,'/tmp/rcs')
from common import *
s=open('/tmp/rc/out59.html',encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:80],s.count(a)); s=s.replace(a,b)
def getj(tag):
    i=s.find(tag); e=s.find(';</script>',i); return i,e,json.loads(s[i+len(tag):e])
def put(tag,i,e,P):
    global s
    s=s[:i]+tag+json.dumps(P,separators=(',',':'))+s[e:]
def enc(im,fmt,**k):
    o=io.BytesIO(); im.save(o,fmt,**k); return 'data:image/%s;base64,'%fmt.lower()+base64.b64encode(o.getvalue()).decode()
U=Image.open('/tmp/v66/U_m.png'); Ua=np.asarray(U)
i,e,P=getj('window.AGRP='); og=np.asarray(Image.open(io.BytesIO(base64.b64decode(P['hg'].split(',',1)[1]))).convert('RGB')); h=np.load('/tmp/v66/hg2.npy'); q=np.clip(np.round((h+6)/146*65535),0,65535).astype(np.uint32)
P['hg']=enc(Image.fromarray(np.dstack([(q>>8).astype(np.uint8),(q&255).astype(np.uint8),og[...,2]])),'PNG'); P['hd']=enc(Image.open('/tmp/v66/hd.png'),'WEBP',quality=88); put('window.AGRP=',i,e,P)
NP=np.asarray(Image.open('/tmp/rc/NP_ne.png')).copy(); hh,ww=NP.shape[:2]; Zn=(-1856+(np.arange(hh)+.5)*.75)[:,None]*np.ones((1,ww)); Xn=(-1428+(np.arange(ww)+.5)*.75)[None,:]*np.ones((hh,1))
k=(ss(.02,.35,regions(Xn,Zn)[1])*ss(-1250,-1150,Zn))[...,None]; up=np.dstack([nd.map_coordinates(Ua[...,c].astype(np.float32),[(Zn-Z0)/KM-.5,(Xn-X0)/KM-.5],order=1) for c in range(3)]); NP[...,:3]=NP[...,:3]*(1-k)+up*k
i,e,Q=getj('window.AGRN='); hx_=int((-100+1428)/.75); NM=np.asarray(Image.open('/tmp/v66/NP_m.png')); chg=(NM[...,:3]!=np.load('/tmp/v66/np0.npy')[...,:3]).any(-1); NP[chg]=NM[chg]; Q['np']=enc(Image.fromarray(NP),'WEBP',quality=88,exact=True); put('window.AGRN=',i,e,Q)
i,e,G=getj('window.AGRU='); G['u']=enc(U,'WEBP',quality=86); G.update(json.load(open('/tmp/v66/enc.json'))); G['wh']='data:image/png;base64,'+base64.b64encode(open('/tmp/v66/west_h.png','rb').read()).decode(); put('window.AGRU=',i,e,G)
exec(open('/tmp/v66/range66.py').read()); exec(open('/tmp/v66/perf.py').read()); exec(open('/tmp/v66/detail65.py').read())
s=re.sub(r'<title>([^<]*)</title>',lambda m:'<title>'+re.sub(r'v\d\.\d','v6.6',m.group(1))+'</title>',s,count=1)
open('/tmp/v66/out66.html','w',encoding='utf-8').write(s); print('written',len(s)//1024)
