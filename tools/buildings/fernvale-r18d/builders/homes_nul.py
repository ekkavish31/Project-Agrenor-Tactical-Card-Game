"""Nulasa's wider choice of homes (24 Dec 2026 · user: the houses outside Talchor look bland, nothing sets one apart from the next).
The realm's locked parts stay (straight 58° slates with the snow-kick eave, granite foot, whole logs, notched ridge beam, wind porch, crimson cloth, bronze bell);
each home has its own shape, log and slate tone, shutter paint and the things of its owner's trade."""
from realm_nul import *
import realm_nul as N
LOGS={'brown':('6b4c38','765540','604432','80604a'),'honey':('a87a4a','b58654','9a6e40','c09262'),'grey':('8c867c','989287','7f796f','a39d92'),'tar':('4a3a30','54433a','413228','5e4c42')}
SLATE={'blue':('4c5560 565f6b 454d58 606a76 515a66','3e4650 4a535f 565f6b 303740'),'char':('45464a 505156 3c3d41 5b5c61 4a4b50','35363a 45464a 505156 2a2b2e'),
 'plum':('53535f 5d5d6a 494a55 686876 585864','42434e 53535f 5d5d6a 34353e'),'moss':('505b5c 5a6666 475152 657171 556061','3f494a 505b5c 5a6666 323a3b')}
def coat(log_,slate_,shut):LOG[:]=timber(*LOGS[log_]);slates(*SLATE[slate_]);CR[:]=paint(*shut)
def footprint(*bs):
 axis()
 for x0,x1,y0,y1 in bs:place('wall',(x0+x1)/2,(y0+y1)/2,x1-x0+.3,y1-y0+.3)
def stonewindow(x,z,k=None):s=shift(x,-.11);k=k or kind(0,'g');GWIN[k](0,z) if k else deep(0,z);axis(*s)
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
# ================================================================ more trades (26 Dec 2026 · user: more kinds of buildings and windows, the town's theme kept)
def logrows(L,z,y,n,x=0):
 """railing of peeled poles with crossed sticks, along x at depth y"""
 for q in (.18,.92):bar([(x-L/2,y,z+q),(x+L/2,y,z+q)],.10,.10,LOG[1])
 for i in range(n+1):box(x-L/2+i*L/n,y,z+.55,.12,.12,1.05,DK)
 for i in range(n):a,b=x-L/2+i*L/n,x-L/2+(i+1)*L/n;bar([(a,y,z+.20),(b,y,z+.90)],.06,.06,LOG[3]);bar([(a,y-.03,z+.90),(b,y-.03,z+.20)],.06,.06,LOG[2])
def nul_gallery():
 """Nuleth · a furrier's house: granite shop floor with a broad display window, a log gallery the length of the upper storey under the kick of the eave, furs airing on its rail"""
 coat('honey','blue',('7a2430','862a36'));b=(-2.8,1.3,-4.1,4.1);H1,H=2.75,5.0;footprint(b);granite(b,H1,{'S':[-.9,.9],'E':[3.0],'N':[0],'W':[-2.6,0,2.6]},{'E':[(-3.35,-1.05,2.3),(.35,1.55,2.6)]});u=(-2.9,1.4,-4.2,4.2);z=H1+1.12
 logs(u,H1,H,{'S':[(-1.0,z),(1.0,z)],'N':[(-1.0,z),(1.0,z)],'W':[(-2.6,z),(0,z),(2.6,z)],'E':[(-2.7,z),(2.7,z)]},{'E':[(-.6,.6,H1,H1+2.1)]});side(u,'E');lift(H1+.10,crimson_door,0,.95,1.85,-.10)
 p=steep((-2.9,2.4,-4.2,4.2),H,0,1.45,(.80,.75),True,'SN');middle((-2.9,2.4,-4.2,4.2));dormer(p,1,-2.0,.55,1.2,1.05);middle((-2.9,2.4,-4.2,4.2));dormer(p,1,2.0,.55,1.2,1.05)
 L=side(u,'E')
 for i in range(30):box(-L/2+(i+.5)*L/30,-.58,H1+.10,L/30-.02,1.15,.08,pick(LOG))
 for x in (-4.0,-1.35,1.35,4.0):box(x,-1.02,(H1+H)/2+.05,.22,.22,H-H1,LOG[0]);bar([(x,-.10,H1-.70),(x,-.95,H1)],.16,.16,LOG[2],(1,0,0));[bar([(x,-1.02,H-.65),(x+k*.5,-1.02,H-.08)],.12,.12,LOG[1]) for k in (-1,1) if abs(x+k*.5)<4.1]
 box(0,-1.02,H1-.02,L+.1,.22,.24,LOG[2]);box(0,-1.02,H,L+.2,.24,.24,LOG[2]);[logrows(2.5,H1+.12,-1.02,3,x) for x in (-2.68,0,2.68)]
 for x,c in ((-3.1,'c9a27a'),(-2.2,'8a7a6a'),(2.4,'d8d0c2'),(3.2,'6b5a4c')):cloth(x,H1+1.08,.62,.80,c,None,-1.12,True)
 side(b,'E');shelfwindow(-2.2,1.50,1.95,1.25,LOG[1],G2[0]);lintel(-2.2,1.30,2.42,-.30);crimson_door(.95,.98,2.05,-.08);lintel(.95,.86,2.42,-.30);trigger('main',.95,-.62);lantern(1.75,-.34,2.05);bronze(.05,.9);box(.95,-.40,.06,1.5,.6,.13,G2[1])
 stack(-1.4,2.2,H+1.5,p.height(1,0,0)+.35);banner('S',u,0,H1+1.95);axis();drift(1.9,-4.0,0,.5,.4,.3,S);finish()
def nul_storehouse():
 """Nuleth · the grain keeper's home: a granite house low to the ground and, joined to it by a stair, a log store standing on stone mushrooms where no rat climbs"""
 coat('grey','char',('4a6480','546f8c'));a=(-2.5,1.9,-4.2,.4);c=(-2.1,1.7,1.2,4.6);H=2.95;Z=1.15;footprint(a,c);granite(a,H,{'S':[-1.1,1.1],'E':[-1.2],'W':[-1.1,1.1],'N':[]},{'E':[(.35,1.55,2.6)]},cap=False)
 for f in 'SENW':L=side(a,f);box(0,-.05,H-.10,L+.3,.26,.24,LOG[1])
 p=steep(a,H,0,1.55,(.85,.75));middle(a);dormer(p,1,-.9,.52,1.25,1.1);hood(a,'E',.95,1.9,1.0);trigger('main',.95,-.62);stack(-1.2,-1.2,H+1.4,p.height(1,0,0)+.35)
 axis()
 for x in (-1.75,-.2,1.35):
  for y in (1.5,2.9,4.3):turned(FLAT(x,y,0),[(.30,0),(.20,.70),(.20,.74)],pick(G),12);turned(FLAT(x,y,.72),[(0,0),(.46,0),(.48,.09),(.30,.22),(0,.25)],pick(G2),16)
 box(-.2,2.9,Z,4.1,3.7,.24,DK);logs(c,Z,4.05,{'N':[(0,2.7)],'W':[(0,2.7)]},{'E':[(-.6,.6,Z,Z+2.3)]});q=steep(c,4.05,1,1.55,(.70,.75),False)
 side(c,'E');lift(Z+.14,crimson_door,0,1.0,1.85,-.10)
 for i in range(4):h=Z-(i+1)*Z/4.6;box(0,-.35-i*.30,h,1.25,.32,.09,pick(LOG))
 for k in (-1,1):bar([(k*.62,-.10,Z),(k*.62,-1.45,.10)],.10,.16,DK,(1,0,0))
 bar([(0,-.05,5.3),(0,-1.0,5.3)],.16,.16,LOG[2],(1,0,0));bar([(0,-.9,5.2),(0,-.9,3.7)],.04,.04,'cdb585');turned(FLAT(0,-.9,3.05),[(0,0),(.28,.05),(.32,.35),(.20,.60),(.08,.66),(0,.70)],'c9b27a',12)
 side(c,'N');bag=lambda x,y,z:turned(FLAT(x,y,z),[(0,0),(.26,.02),(.30,.26),(.20,.48),(.07,.54),(.11,.62),(0,.62)],pick(['c9b27a','d8c39a','b8a070']),12);[bag(-1.2+i*.52,-.42,0) for i in range(3)];axis();drift(2.2,-3.9,0,.5,.45,.3,S);drift(-2.3,4.9,0,.6,.3,.28,S);finish()
def nul_ringer():
 """Nuleth · a bell founder's home: dressed granite to the eaves, round lights, a cross gable to the street and a bell of his own astride the ridge"""
 coat('tar','plum',('7a2430','862a36'));b=(-2.6,2.0,-3.6,3.6);H1,H=2.75,4.9;footprint(b);granite(b,H1,{'S':[-1.2,1.2],'E':[-2.2,2.2],'N':[-1.2,1.2],'W':[-2.0,0,2.0]},{'E':[(-.62,.62,2.6)]});body(b,H1,H,G[0])
 for f in 'SENW':
  L=side(b,f);xs=[-2.2,2.2] if f=='E' else [-1.2,1.2] if f in 'SN' else [-2.0,0,2.0];courses(L,H1+.16,H,.39,.74,G,[(x-.55,x+.55,H1+.55,H1+1.75) for x in xs],.18,-.04);quoins(L,H1+.16,H,G2)
  for x in xs:stonewindow(x,H1+1.12,'round')
  box(0,-.06,H-.08,L+.3,.28,.24,LOG[1])
 p=steep(b,H,0,1.50);middle(b);belfry(p,-1.9,.95);c=(-.3,2.1,-1.35,1.35);logs(c,H-.1,H+1.35,{'E':[(0,H+.70)]});v=steep(c,H+1.35,1,1.50,(.60,.55),False,'E');hood(b,'E',0,2.1,1.10);trigger('main',0,-.62);stack(-1.3,1.9,H+1.4,p.height(1,0,0)+.35)
 side(b,'E')
 for x,s in ((-2.75,1.5),(-1.85,1.05),(2.75,1.25)):turned(FLAT(x,-.62,0),[(.32*s,0),(.30*s,.08*s),(.21*s,.24*s),(.18*s,.42*s),(.10*s,.54*s),(0,.57*s)],'b5813c',16)
 banner('S',b,0,H+.4,.6,1.5);axis();drift(-2.3,-3.95,0,.7,.3,.32,S);finish()
