# one tile (1024 px) with three grounds drawn at map scale: R sand dunes, G cracked crust (0 = crack, 1 = middle of a plate), B broken rock
import numpy as np; from PIL import Image; from scipy import ndimage as nd; from scipy.spatial import cKDTree
n=1024; y,x=np.mgrid[0:n,0:n]/n
def pn(wl,seed,o=4,g=.5):   # periodic noise, wl = parts per tile
    r=np.random.default_rng(seed); out=0; a=1; fy,fx=np.meshgrid(np.fft.fftfreq(n)*n,np.fft.fftfreq(n)*n,indexing='ij'); f=np.hypot(fx,fy)
    for k in range(o):
        q=np.fft.ifft2(np.fft.fft2(r.standard_normal((n,n)))*np.exp(-((f-wl*2**k)/(wl*2**k*.45))**2)).real; out=out+a*q/q.std(); a*=g
    return out/np.std(out)
T=2*np.pi
ph=3*x+8*y+.34*pn(2,1,3); p=ph%1; saw=np.where(p<.72,p/.72,(1-p)/.28); saw=saw**1.25
amp=np.clip(.75+.3*pn(3,2,2),.25,1.25); rip=.5+.5*np.sin(T*(11*x+37*y+.5*pn(5,3,2)))
D=saw*amp+.09*rip; D=nd.gaussian_filter(D,1.3,mode='wrap'); D=(D-D.min())/np.ptp(D)
def vor(m,seed,wx,wy):
    r=np.random.default_rng(seed); g=int(m**.5); c=(np.stack(np.meshgrid(np.arange(g),np.arange(g)),-1).reshape(-1,2)+.5+r.uniform(-.42,.42,(g*g,2)))/g
    P=np.concatenate([c+[i,j] for i in(-1,0,1) for j in(-1,0,1)]); d,_=cKDTree(P).query(np.stack([(x+wx).ravel(),(y+wy).ravel()],1),k=2); return ((d[:,1]-d[:,0])*g).reshape(n,n)
w=lambda s,a,k=6:a*pn(k,s,4,.6)
a=vor(100,11,w(5,.012),w(6,.012)); b=vor(576,12,w(7,.006,12),w(8,.006,12))
br=np.clip(.35+.5*pn(4,9,2),0,1)       # only part of the plates is broken up again: branches that die out
G=np.minimum(np.clip(a*1.35,0,1),np.clip(b*.75+.12+.75*br,0,1)); G=np.clip(G**.8+.05*pn(60,10,2),0,1)
R=0; am=1
for k,wl in enumerate((5,11,23,47)):
    q=1-np.abs(pn(wl,20+k,1))/1.6; R=R+am*np.clip(q,0,1)**1.5; am*=.52
c=vor(256,14,w(15,.012,9),w(16,.012,9)); R=R+.55*np.clip(c,0,.5); R=nd.gaussian_filter(R,.7,mode='wrap'); R=(R-R.min())/np.ptp(R)
im=(np.dstack([D,G,R])*255).round().astype(np.uint8); Image.fromarray(im).save('/tmp/v66/dtex.png'); Image.fromarray(np.hstack([im[...,k] for k in range(3)])).resize((1536,512)).save('/tmp/v66/dtex.jpg'); print([float(im[...,k].mean()/255) for k in range(3)])
