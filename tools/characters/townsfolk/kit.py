# Makes the parts the game puts together (js/town-folk-kit.js): one sheet pair per body and per head + positions and colour ramps.
#   python3 tools/characters/townsfolk/kit.py <out folder>   → body-*.webp, head-*.webp (copy to agrenor-assets/village-town/folk-kit/) + kit.json (= the women's half of js/town-folk-kit-data.js, without `people`; the men's half comes from men.py)
# mix.py / mix2.py = the standing front pictures (SET, SET2: the ten approved people) · cls.py = which pixels are dress, cream, skin, leather · parts.py = walking and back pictures without their head · walks.py, track.py = frames and head movement
from parts import *
import json,sys,os
SET=mix.SET+SET2
BOD={}
for n,(b,h,*_) in enumerate(SET):BOD.setdefault(b,n)
HDS={'tess':5,'mira':1,'may':2,'marta':3,'mother':4,'hilda':6,'ella':8,'ash':9}
STOPS=[0,10,22,40,60,80,100]
def ramp(f):
    l=np.array([[[L,0,0] for L in STOPS]],np.float32);return ['%02x%02x%02x'%tuple(int(round(v)) for v in c) for c in rgb(f(l))[0]]
cloth=lambda c:ramp(lambda l:soft(l,np.ones(l.shape[:2],np.float32),*c))
def hairr(c):
    g,off,a_,b_=c
    def f(l):L=l[...,0];x=np.clip(L*g+off*ss(L,8,30),0,94);k=np.clip(.35+x/70,.4,1.15);return np.dstack([x,a_*k,b_*k]).astype(np.float32)
    return ramp(f)
def skinr(t):
    def f(l):L=l[...,0]*t[0]/75;d=(L-t[0]).clip(-45,20);return np.dstack([L.clip(0,97),t[1]-.26*d*np.clip(L/40,0,1),t[2]-.12*d-(1-np.clip(L/40,0,1))*t[2]*.6]).astype(np.float32)
    return ramp(f)
half=lambda x:cv2.resize(x,(384,384),interpolation=cv2.INTER_AREA)
def lay(X,A,z):   # premultiplied layer → 384 px straight colours
    p=np.dstack([X[...,i]*A for i in range(X.shape[2])]);p=half(p);a=half(A.astype(np.float32));return p/np.maximum(a,1e-3)[...,None],a
def stand(b):   # the approved standing front body, without its head
    n=BOD[b];bb,h,dress,hair,ker,kw=SET[n];make(bb,h,dress,hair,ker,**kw);l,a,q,bs,dl=mix.LAST['b'];ba,nm,cream,und,off,chin,chb,back=mix.LAST['geo'];S,D,cr,lea=q['s'],q['d'],q['c'],q['k'];tr=q.get('t',0*S)
    o=l.copy();t=l.copy();t[...,0]=np.minimum(97,l[...,0]*1.03+3);t[...,1:]*=cream[0];o=o*(1-cr[...,None])+t*cr[...,None]
    t=l.copy();t[...,0]=l[...,0]+(l[...,0]-14).clip(0,12)*.6;t[...,1:]*=.78;o=o*(1-lea[...,None])+t*lea[...,None]
    if kw.get('trim'):o=o*(1-tr[...,None])+soft(l,np.ones_like(D),*CREAM)*tr[...,None]
    ws=S*(1-cr)*(1-lea)*(1-D)*(1-tr if kw.get('trim') else 1);g=(D*dl+ws*l[...,0]*75/bs[0])/np.maximum(D+ws,1e-3);X=np.dstack([rgb(o),D*255,ws*255,(g*2.55).clip(0,255)]).astype(np.float32)
    G_=[np.zeros((N,N,6),np.float32),np.zeros((N,N),np.float32)]
    for m,w1 in und:put(G_,np.array([170,140,120,255*(w1=='d'),255*(w1!='d'),(42 if w1=='d' else 66)*2.55],np.float32),bl(m,.3))
    if b=='hilda':   # pin holes where the old braid crossed the sleeve
        c_=cv2.morphologyEx((ba>.6).astype(np.uint8),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)))*(np.mgrid[:N,:N][0]>104*Z);v=bl(ba,1.5);put(G_,cv2.GaussianBlur(X*ba[...,None],(0,0),1.5*Z)/np.maximum(v,1e-3)[...,None],bl(c_,.2)*a)
    put(G_,np.array([170,120,100,0,255,60*2.55],np.float32),nm);put(G_,X,ba)
    if b in SMO:m=bl(pm(SMO[b]),1.2)[...,None];G_[0]=G_[0]*(1-m)+cv2.GaussianBlur(G_[0],(0,0),1.8*Z)*m
    return lay(*G_,Z),HEAD[b][0]
def bodyset(b):
    cv2.setNumThreads(1);X,an=stand(b);F={'sw':[X],'ne':[]};P={'sw':[an],'ne':[]}
    F['ne'].append(lay(*body(b,'ne',0,norm(b,'ne'),(0,0)),Q));P['ne'].append(B[(b,'ne',0)][0])
    for d in('sw','ne'):
        fr,sh=shifts(b,d);ba=B[(b,d,1)][0]
        for i,(a,(x,y,v)) in enumerate(zip(fr,sh),1):F[d].append(lay(*body(b,d,i,a,(x,y)),Q));P[d].append((ba[0]+x,ba[1]+y))
    al=np.max([a for d in F for _,a in F[d]],0);ys,xs=np.where(al>.02);x0,y0,x1,y1=xs.min()//2*2,ys.min()//2*2,xs.max()+2,ys.max()+2
    return b,F,P,(int(x0),int(y0),int(x1-x0),int(y1-y0))
def headset(hd):
    cv2.setNumThreads(1);n=HDS[hd];b,h,dress,hair,ker,kw=SET[n];make(b,h,dress,hair,ker,**kw);hl,HM,K,_=mix.LAST['hq'];hr=mix.LAST['hr'];_,H,tgt=mix.LAST['head'];back=mix.LAST['geo'][7];out={}
    X=np.dstack([rgb(hr),HM*255,K*255,hl[...,0]*2.55]).astype(np.float32);G_=[np.zeros((N,N,6),np.float32),np.zeros((N,N),np.float32)]
    if back:put(G_,np.array([*back[1],0,0,0],np.float32),bl(pm(back[0]),.4))
    put(G_,X,H);sh=lambda H,z,f:1-(1-.30*np.clip(f(np.roll(H,int(3.2*z),0),1.4),0,1))*(1-.20*np.clip(f(np.roll(H,(int(2*z),int(.6*z)),(0,1)),1.3),0,1))
    out['sw']=(*lay(*G_,Z),half(sh(H,Z,bl)),HEAD[hd][0])
    X,H,an=headn(hd);m=(X[...,3]+X[...,4]<40)&(X[...,5]>62*2.55)&(H>.9);m&=(pq(*[p_ for c,p_ in FXN[hd] if c=='s'])>.5) if hd!='hilda' else np.mgrid[:NN,:NN][0]/Q<110
    if m.sum()>50:   # skin of the back view = skin of the front view
        l=lab(X[...,:3]);w=(1-(X[...,3]+X[...,4])/255).clip(0,1)*(pq(*[p_ for c,p_ in FXN[hd] if c=='s'])>.3 if hd!='hilda' else (np.degrees(np.arctan2(l[...,2],l[...,1]))<62)*(np.mgrid[:NN,:NN][0]/Q>86));X[...,:3]=rgb(l+bq(w,.4)[...,None]*(tgt-np.median(l[m],0)))
    out['ne']=(*lay(X,H,Q),half(sh(H,Q,bq)),an);al=np.max([out[d][1]+(out[d][2]>.004) for d in out],0);ys,xs=np.where(al>.02);x0,y0=xs.min()//2*2,ys.min()//2*2
    return hd,out,tgt,(int(x0),int(y0),int(xs.max()+2-x0),int(ys.max()+2-y0))
def save(OUT,name,F,box):   # F = rows of (X,a[,shadow])
    x0,y0,w,h=box;W=max(len(r) for r in F);H_=len(F);k=1+len(F[0][0]);C=np.zeros((H_*h,W*w,4),np.uint8);M=np.zeros((H_*h*k,W*w),np.uint8)
    for r,row in enumerate(F):
        for c,f in enumerate(row):
            X,a=f[0],f[1];s=np.s_[y0:y0+h,x0:x0+w];C[r*h:r*h+h,c*w:c*w+w,:3]=X[s][...,:3].clip(0,255).round();C[r*h:r*h+h,c*w:c*w+w,3]=(a[s]*255).round();pl=[X[s][...,3],X[s][...,4],X[s][...,5]]+[e[s]*255 for e in f[2:]]
            for j,p in enumerate(pl):y=(r*k+j)*h;M[y:y+h,c*w:c*w+w]=p.clip(0,255).round()
    Image.fromarray(C).save(f'{OUT}/{name}.webp',quality=88,method=4);Image.fromarray(M).convert('RGB').save(f'{OUT}/{name}-mask.webp',quality=86,method=4)
if __name__=='__main__':
    from multiprocessing import Pool
    OUT=sys.argv[1];os.makedirs(OUT,exist_ok=True);rd=lambda p:[round(float(v),1) for v in p]
    with Pool(4) as p:hs=p.map_async(headset,list(HDS),1);bs=p.map(bodyset,list(BOD),1);hs=hs.get()
    D={'bodies':{},'heads':{},'cloth':{},'hair':{},'people':[]}
    for b,F,P,box in bs:save(OUT,'body-'+b,[F['sw'],F['ne']],box);D['bodies'][b]=dict(box=box,neck={d:[rd(v) for v in P[d]] for d in P})
    for h,o,t,box in hs:save(OUT,'head-'+h,[[o['sw'][:3]],[o['ne'][:3]]],box);D['heads'][h]=dict(box=box,neck={d:rd(o[d][3]) for d in o},skin=skinr(t))
    CN=dict(blue=BLUE,mint=MINT,rose=ROSE,lavender=LAV,peach=PEACH,sage=SAGE,butter=YEL,teal=TEAL,lilac=LILAC,salmon=SALMON,cream=CREAM,sky=SKY,pink=PINK,straw=BUTTER,coral=(66,27,17))
    D['cloth']={k:cloth(v) for k,v in CN.items()};HN_=['gold','black','ash','','chestnut','copper','brown','umber','raven','ginger'];nm=lambda v:next(k for k,c in CN.items() if c==v)
    for n,(b,h,d,hr,k,kw) in enumerate(SET):
        if hr:D['hair'][HN_[n]]=hairr(hr)
        D['people'].append(dict(body=b,head=h,dress=nm(d),hair=HN_[n] or None,scarf=nm(k) if k else None,seam=kw.get('seam',(0,0))))
    json.dump(D,open(OUT+'/kit.json','w'));print({k:v['box'] for k,v in D['bodies'].items()})
