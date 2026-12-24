"""Nulasa's wider choice of homes (24 Dec 2026 · user: the houses outside Talchor look bland, nothing sets one apart from the next).
The realm's locked parts stay (straight 58° slates with the snow-kick eave, granite foot, whole logs, notched ridge beam, wind porch, crimson cloth, bronze bell);
each home has its own shape, log and slate tone, shutter paint and the things of its owner's trade."""
from realm_nul import *
import realm_nul as N
LOGS={'brown':('6b4c38','765540','604432','80604a'),'honey':('a87a4a','b58654','9a6e40','c09262'),'grey':('8c867c','989287','7f796f','a39d92'),'tar':('4a3a30','54433a','413228','5e4c42')}
SLATE={'blue':('4c5560 565f6b 454d58 606a76 515a66','3e4650 4a535f 565f6b 303740'),'char':('45464a 505156 3c3d41 5b5c61 4a4b50','35363a 45464a 505156 2a2b2e'),
 'plum':('5e5262 695c6d 534858 75677a 645768','4a4050 5e5262 695c6d 3a3240'),'moss':('566358 616e62 4c584e 6c7a6d 5b685c','445046 566358 616e62 343e36')}
def coat(log_,slate_,shut):LOG[:]=timber(*LOGS[log_]);slates(*SLATE[slate_]);CR[:]=paint(*shut)
def footprint(*bs):
 axis()
 for x0,x1,y0,y1 in bs:place('wall',(x0+x1)/2,(y0+y1)/2,x1-x0+.3,y1-y0+.3)
def stonewindow(x,z):s=shift(x,-.11);deep(0,z);axis(*s)
def hide(x,z,w,h,c):
 """a pelt laced in its drying frame, leaning on the wall"""
 y=-.30;frame(x,z,w,h,.08,LOG[1],y,.08);P=[(-.38,.42),(-.12,.36),(0,.46),(.12,.36),(.38,.42),(.27,.12),(.33,-.40),(.10,-.32),(0,-.46),(-.10,-.32),(-.33,-.40),(-.27,.12)]
 solid(*[[(x+u*w,y+d,z+v*h) for u,v in P[::-1]] for d in (.02,-.03)],c)
 for u,v in ((-.38,.42),(.38,.42),(.33,-.40),(-.33,-.40)):bar([(x+u*w,y,z+v*h),(x+u*w*1.3,y,z+v*h*1.18)],.025,.025,'cdb585')
def sledge(x,y,L=1.9):
 s=shift(x,y)
 for k in (-1,1):bar([(-L/2,k*.36,.10),(L/2-.3,k*.36,.10),(L/2-.05,k*.36,.24),(L/2,k*.36,.46)],.07,.09,LOG[3])
 for i in range(6):box(-L/2+.15+i*(L-.5)/5,0,.30,.16,.92,.06,pick(LOG))
 for i in (-1,1):
  for k in (-1,1):box(i*L*.28,k*.36,.2,.07,.07,.2,DK)
 axis(*s);place('prop',x,y,L,1.0)
def nul_watch():
 """Nuleth · a wall guard's home: a slim granite tower two storeys high under a log top room, dark slates, a low log wing at its foot"""
 coat('tar','char',('7a2430','862a36'));b=(-1.9,1.9,-3.9,-.3);w=(-1.9,1.7,-.3,3.7);H1=5.15;H=7.25;footprint(b,w)
 granite(b,H1,{'S':[0],'E':[],'N':[],'W':[0]},{'E':[(-.6,.6,2.6)]})
 for f in 'SENW':side(b,f);stonewindow(0,4.0)
 u=(-2.0,2.0,-4.0,-.2);logs(u,H1,H,{f:[(-.8,H1+1.05),(.8,H1+1.05)] for f in 'SENW'});p=steep(u,H,0,1.55)
 granite(w,1.0,{},cap=True);v=(-1.95,1.75,-.3,3.75);logs(v,1.0,3.05,{'E':[(0,2.05)],'N':[(0,2.05)],'W':[(0,2.05)]});q=steep(v,3.05,0,1.40,(.75,.65),True,'N')
 hood(b,'E',0,1.95,.95);trigger('main',0,-.62);stack(-1.0,2.4,4.2,q.height(1,0,0)+.35,.8)
 side(u,'S');cloth(0,H1-.25,.7,1.9,'7a2431','c9b27a',-.34,True);axis()
 drift(-1.4,-4.35,0,.8,.3,.34,S);drift(2.3,3.3,0,.4,.6,.30,S);finish()
def nul_trapper():
 """Nuleth · a trapper's cabin: honey-coloured logs to the ground on a low granite foot, pelts drying on frames, a sledge by the wall, mossy slates"""
 coat('honey','moss',('4f6f52','587a5b'));b=(-2.5,2.0,-3.4,3.4);H=3.15;footprint(b);granite(b,.55,{},{'E':[(-.55,.75,.55)]},cap=True)
 u=(-2.55,2.05,-3.45,3.45);logs(u,.55,H,{'S':[(0,1.85)],'E':[(2.35,1.85),(-1.5,1.85)],'N':[(0,1.85)],'W':[(-1.7,1.85),(1.7,1.85)]},{'E':[(-.55,.75,0,2.6)]})
 p=steep(u,H,0,1.55,(1.05,.95));hood(b,'E',.1,2.0,1.15);trigger('main',.1,-.62);stack(-1.0,1.7,H+1.2,p.height(1,0,0)+.30,.9)
 side(b,'S');hide(-1.45,1.15,.95,1.35,'c9a27a');hide(1.45,1.10,.95,1.25,'8a7a6a');side(b,'E');hide(-2.75,1.15,.90,1.35,'d8d0c2');axis();sledge(2.75,2.75,1.5)
 side(b,'N');box(0,-.45,.05,2.8,.9,.10,G2[1]);woodpile(-1.2,10,4,-.8);banner('S',u,0,H+.35,.5,1.0);axis();drift(-2.7,-3.6,0,.6,.4,.32,S);finish()
def nul_elbow():
 """Nuleth · a cooper's home: two steep roofs at right angles, granite hall to the street, silvery log wing with an open workshop bay full of barrels, plum slates"""
 coat('grey','plum',('c08a3a','cc9644'));a=(-2.9,2.3,-4.1,-.3);c=(-2.9,.7,-.3,3.9);H1,H=2.75,4.7;footprint(a,(-2.9,.7,-.3,3.9))
 granite(a,H1,{'S':[-1.4,1.4],'E':[-1.1],'W':[0]},{'E':[(.25,1.45,2.6)]});ua=(-3.0,2.4,-4.2,-.2);logs(ua,H1,H,{'S':[(-1.5,3.87),(0,3.87),(1.5,3.87)],'E':[(-1,3.87),(1,3.87)],'W':[(0,3.87)]})
 p=steep(ua,H,1,1.50);granite(c,.8,{},cap=True);uc=(-2.95,.75,-.3,3.95);logs(uc,.8,3.1,{'N':[(0,2.0)],'W':[(-1.1,2.0),(1.1,2.0)]},{'E':[(-1.3,1.3,0,2.75)]});q=steep(uc,3.1,0,1.5,(.8,.7),True,'N')
 side(c,'E');box(0,-.05,1.4,2.5,.10,2.6,'2f2520');[box(k*1.35,-.12,1.45,.26,.34,2.9,LOG[1]) for k in (-1,1)];box(0,-.12,2.85,3.1,.36,.28,LOG[2]);box(0,-.45,.05,2.9,.9,.10,G2[1])
 for x,y,z in ((-.85,-.42,0),(-.2,-.40,0),(.5,-.42,0)):turned(FLAT(x,y,z+.1),[(.26,0),(.33,.35),(.33,.5),(.26,.85),(.22,.80),(0,.80)],lambda i,j:IRON if j in (1,) else LOG[i%4],14)
 hood(a,'E',.85,1.9,.95);trigger('main',.85,-.62);stack(-1.8,-1.2,H+1.0,p.height(1,0,0)+.35);middle(ua,1);dormer(p,1,-.2,.5,1.2,1.05);banner('S',ua,0,4.55,.6,1.35)
 axis();cask(1.9,2.6);cask(2.0,1.8);place('prop',1.95,2.2,.9,1.7);drift(-2.5,-4.55,0,.8,.3,.32,S);finish()
def nul_twin():
 """Nuleth · two generations side by side: a tall gable and a low gable to the street sharing one granite foot, blue shutters on dark logs"""
 coat('brown','blue',('4a6480','546f8c'));a=(-2.4,2.0,-4.0,.1);c=(-1.9,1.6,.1,3.9);H1=2.75;footprint(a,c)
 granite(a,H1,{'S':[-1.1,1.1],'E':[-1.3],'W':[0]},{'E':[(-.05,1.15,2.6)]});granite(c,1.1,{},cap=True)
 ua=(-2.5,2.1,-4.1,.2);uc=(-1.95,1.65,.2,3.95);logs(ua,H1,5.6,{'S':[(-1.1,3.9),(1.1,3.9)],'E':[(-1.1,3.9),(1.1,3.9)],'W':[(0,3.9)],'N':[]});logs(uc,1.1,3.2,{'E':[(-.95,2.15),(.95,2.15)],'N':[(0,2.15)],'W':[(0,2.15)]})
 p=steep(ua,5.6,1,1.55);q=steep(uc,3.2,1,1.45,(.55,.75));hood(a,'E',.55,1.9,.95);trigger('main',.55,-.62);stack(-1.3,-2.4,6.8,p.height(1,0,0)+.35);stack(-1.0,2.7,4.4,q.height(1,0,0)+.3,.8)
 side(c,'E');shift(0,0);box(0,-.45,.05,2.6,.9,.10,G2[1]);woodpile(-1.05,8,4,-.8);axis();drift(-2.0,-4.45,0,.7,.3,.32,S);drift(2.2,3.6,0,.4,.5,.28,S);finish()
