import numpy as np
from PIL import Image,ImageDraw
r=np.load('range0.npz'); t=np.load('rtile.npz'); H0=np.load('h0r.npy'); S=H0*(1-t['w'])+t['R']*t['w']; X=-99+2*np.arange(S.shape[1])
im=Image.new('RGB',(1550,1000),'white'); d=ImageDraw.Draw(im)
for n,z in enumerate((-1161,-560,-300,-100,150)):
    k=int((z+1779)/2); y0=190+n*195
    for A,c in((H0,'red'),(S,'blue')): d.line([(i,y0-v*1.2) for i,v in enumerate(A[k-15:k+16].mean(0))],fill=c,width=2)
    d.text((5,y0-150),str(z),fill='black'); print(z,{h:(int((H0[k-15:k+16].mean(0)>h).sum()*2),int((S[k-15:k+16].mean(0)>h).sum()*2)) for h in (10,20,30,45,60)})
def sh(A):
    gy,gx=np.gradient(A,2.); return np.where(A>.3,np.clip(.6+(gx*.6+gy*.65)*.5,0,1.2)*(.55+A/250),.08)
im.paste(Image.fromarray((np.hstack([sh(H0),sh(S)])*255).clip(0,255).astype(np.uint8)).resize((790,632)),(755,5)); im.save('prof.png')
