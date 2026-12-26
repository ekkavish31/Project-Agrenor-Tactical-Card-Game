"""Walls of the inside maps, part two (inside_walls.py has the halls): the homes of Fernvale, May's bakery and the healer's ward. Same frame as inside_walls.py.
  house_*    villagers' homes, all of one village: grey stone or timber foot, plaster in an oak frame, arched lattice windows. What tells them apart is a
             recipe (inside_house.py HOMES): foot · upper wall · frame band · window trim and cloth · roof edge · colours
  bakery_*   warm brick foot with a tiled rail · honey plaster, brick arches over the windows, a string of brick teeth, round brown tiles
  ward_*     healer: pale dressed ashlar with a sea-green tiled dado · slender shafts, tall blue and gold lancets, a frieze of healing herbs, blue slates"""
from inside_walls import *
GREY=['a59c8c','958c7d','b0a797','8a8274','9d9484'];DARKT=('55371f','5f3f25','4b301b');MIDT=('8a5a30','7d5029','95643a')
def cuts(a,b,holes,m,least=.07):
 """what is left of a..b at height m beside the openings; holes = [(half width at height, centre)]"""
 parts=[(a,b)]
 for f,c in holes:
  w=f(m)
  if w>0:parts=[r for u,v in parts for r in ((u,min(v,c-w)),(max(u,c+w),v)) if r[1]-r[0]>least]
 return parts
def opening(r,s,sp,k=1):return lambda z:0 if z<s else r if z<sp else r*sqrt(max(0,1-((z-sp)/(r*k))**2))
def arch(r,sp,n=18):return [(-r*cos(t),sp+r*sin(t)) for t in np.linspace(0,pi,n+1)]
def pieces(L,n):n=max(1,n);return [(-L/2+(i+.5)*L/n,L/n) for i in range(n)]
# ---- windows ----
def lattice(cx,r,s,sp,y,lead='4b3a30',cols=('ffdf8a','ffe7a6','f8d47c'),st=.20,frame=None):
 """glowing glass with diamond leading in a round-headed opening"""
 top=lambda x:sp+sqrt(max(0,r*r-(x-cx)**2));m=10
 for i in range(m):
  a,b=cx-r+2*r*i/m,cx-r+2*r*(i+1)/m;zs=[s+(sp-s)*k/4 for k in range(5)]
  for k in range(5):
   q=[(a,zs[k]),(b,zs[k]),(b,zs[k+1]),(a,zs[k+1])] if k<4 else [(a,sp),(b,sp),(b,top(b)),(a,top(a))];c=cols[(i*2+k*3)%len(cols)]
   if k==4 and max(top(a),top(b))-sp<.004:continue
   for yy,f in ((y,False),(y+.012,True)):v=[(u,yy,w) for u,w in q];quad('G',c,v[::-1] if f else v)
 hh=sp+r-s
 for d in (-1,1):
  c=-3.0
  while c<3.0:
   p=[(cx-r+.02+2*(r-.02)*t/40,s+hh/2+d*1.35*(-r+2*r*t/40)+c) for t in range(41)];p=[q for q in p if s<q[1]<top(q[0])]
   if len(p)>2:tube('N',lead,[(p[0][0],y-.012,p[0][1]),(p[-1][0],y-.012,p[-1][1])],.009,4,False)
   c+=st*1.35
 if frame:
  P=[(cx-r+.03,s)]+[(cx+u*.95,z) for u,z in arch(r,sp)]+[(cx+r-.03,s)];swept(ap,[(u,y-.01,z) for u,z in P],.075,.075,frame);slab('W',frame,cx,y-.01,s+hh/2,.045,.05,hh,.012);slab('W',frame,cx,y-.01,sp-.02,2*r-.04,.05,.045,.012)
def shutters(cx,r,s,sp,c,strap=ironc):
 """two boarded leaves with a cut-out diamond, folded back on the wall"""
 for k in (-1,1):
  w=r*.94;x0=cx+k*(r+.17)
  for i in range(3):
   e=(i+.5)*w/3;x=x0+k*e;h=sp-s+r*.72*(1-.55*(i/2)**1.4);slab('W',shade(c,(1.0,.92,1.05)[i]),x,-.062,s+.02+h/2,w/3-.008,.045,h,.014)
  for z in (s+.17,sp-.02):slab('W',shade(c,.80),x0+k*w/2,-.095,z,w-.03,.035,.085,.014);slab('N',strap,x0+k*w*.30,-.117,z,w*.55,.012,.030,.005)
  q=.055;xx,z=x0+k*w/2,(s+sp)/2+.10;quad('N','3a2a1c',[(xx,-.088,z-q*1.4),(xx+q,-.088,z),(xx,-.088,z+q*1.4),(xx-q,-.088,z)])
def curtains(cx,r,s,sp,c,trim=gold,w=.13,y=-.13):
 """a pair of cloths on a rod, tied back"""
 S1=sp+r+.05
 for k in (-1,1):
  P=lambda u,v,k=k:(cx+k*(r+w-.32*u*(1-.55*sin(pi*min(1,v*1.25)))),y-.030*sin(u*15),S1-(S1-s+.12)*v);grid('P',lambda u,v:shade(trim if v>.95 else c,.90+.16*sin(u*15)-(.10 if .72<v<.80 else 0)),P,14,12,two=True);tube('N',trim,[P(u,.78) for u in (0,.25,.5,.75,1)],.016,5,False)
 tube('W','6d4526',[(cx-r-w-.12,y,S1+.02),(cx+r+w+.12,y,S1+.02)],.022,7);[ball('N',trim,cx+k*(r+w+.14),y,S1+.02,.036) for k in (-1,1)]
def sill(cx,r,s,kind,seed=0,c='99663a'):
 """the inner window board and what this family keeps on it"""
 g=R.Random(seed*7+3);slab('W',c,cx,-.10,s-.035,2*r+.42,.34,.075,.025);x=cx-r+.10;y=-.12
 while x<cx+r-.02:
  if kind=='flowers':lathe('N','b4562a',[(0,0),(.055,0),(.080,.10),(.088,.115),(.070,.12),(0,.10)],x,y,s,12);tufted(x,y,s+.12,.09,.10,('4f6b2a','5f7d33','6d8a3c'),12,.11,.06,seed+int(x*9));[daisy(x+rr(-.05,.05),y-.05+rr(-.03,.03),s+.22+rr(0,.05),.042,g.choice(('d9534a','f0e6d0','e8b83a','b86aa0'))) for _ in range(3)];x+=.25
  elif kind=='herbs':lathe('N',g.choice(('a8562e','c9b48a','7f8f6a')),[(0,0),(.05,0),(.07,.10),(.078,.105),(0,.10)],x,y,s,12);tufted(x,y,s+.10,.075,.14,(('6d8a3c','8aa04a'),('4f7a4a','6a9a5a'),('8a9a7a','a5b392'))[g.randrange(3)],14,.13,.035,seed+int(x*9));x+=.22
  elif kind=='jars':jar(x,y,s,.07,g.uniform(.17,.24),g.choice(('a8562e','5f7a3c','9fb0c4','c9a86a','7a4028')),.5,1 if g.random()<.4 else 0);x+=.21
  elif kind=='books':
   for k in range(g.choice((2,3))):slab('P',g.choice(('7a2e2a','2f4a7a','35502f','8a6a24','5b3f58')),x+.03,y,s+.025+k*.05,.22,.16,.046,.008,g.uniform(-.2,.2))
   x+=.31
  elif kind=='candle':lathe('N',goldd,[(0,0),(.055,0),(.06,.015),(.02,.03),(.02,.05),(.04,.06)],x,y,s,12);lathe('N','f0e4c4',[(.024,.05),(.026,.17),(0,.175)],x,y,s,9);lathe('G','ffdf68',[(0,.175),(.014,.20),(.009,.235),(0,.265)],x,y,s,7);x+=.36
  elif kind=='bread':loaf_(x+.04,y,s,.24,.065);x+=.31
  elif kind=='bottles':lathe('N',g.choice(('3f6b3a','7a3a24','3a5a7a','4f9a8a','c4302a')),[(0,0),(.045,.004),(.055,.05),(.040,.10),(.017,.135),(.017,.18),(.024,.185),(0,.19)],x,y,s,12);x+=.15
  else:break
def loaf_(x,y,z,L,r):lathe_dir('N',lambda u,v:shade('c8843a',.86+.34*max(0,sin(v*pi*5))**4*(.5+.5*sin(u*tau+1.3))+.10*sin(u*tau)),[(r*sin(pi*(i/12))**.45 if 0<i<12 else 0,L*i/12) for i in range(13)],(x-L/2,y,z+r*.8),(1,0,0),10)
def window(cx,r,s,sp,Q,seed=0):
 """one arched light; Q: win = trim (stone | wood | brick), shut, curt = colours, sill = goods, tim = timber"""
 kind=Q.get('win','stone');cols={'stone':Q.get('grey',GREY),'brick':BRICK}.get(kind)
 if cols:
  n=9 if kind=='stone' else 15;d=.19 if kind=='stone' else .16
  for i in range(n):a0,a1=pi*i/n+.012,pi*(i+1)/n-.012;e=(.03 if i%2 else 0) if kind=='stone' else 0;p=[(cx-q*cos(t),sp+q*sin(t)) for q,t in ((r,a0),(r,a1),(r+d+e,a1),(r+d+e,a0))];solid(*[[(u,y,v) for u,v in p] for y in (T+.05,-.065)],cols[(i*3)%len(cols)])
  m=3 if kind=='stone' else 7
  for k in (-1,1):
   for i in range(m):h=(sp-s)/m;slab('S',cols[(i*2+k)%len(cols)],cx+k*(r+.10-.012*(i%2)),T/2-.01,s+(i+.5)*h,.20-.03*(i%2),T+.11,h-.012,.03)
 else:
  P=[(cx-r-.05,s-.02)]+[(cx+u*(r+.05)/r,sp+(z-sp)*(r+.05)/r) for u,z in arch(r,sp)]+[(cx+r+.05,s-.02)]
  for y in (-.02,T):swept(ap,[(u,y,z) for u,z in P],.14,.13,Q['tim'][1])
  slab('W',Q['tim'][0],cx,-.05,sp+r+.07,.17,.16,.24,.03)
 lattice(cx,r,s,sp,T*.45,frame=Q['tim'][2])
 if Q.get('shut'):shutters(cx,r+(.05 if cols else .03),s,sp,Q['shut'])
 if Q.get('curt'):curtains(cx,r,s,sp,Q['curt'],Q.get('trim',gold))
 sill(cx,r,s,Q.get('sill'),seed,Q['tim'][1]);slab('W',Q['tim'][0],cx,T+.13,s-.10,2*r+.10,.20,.17,.025)
 for i in range(6):tufted(cx-r+.10+i*(2*r-.2)/5,T+.13,s-.02,.09,.10,('5b7a34','6d8a3c'),7,.09,.05,i);daisy(cx-r+.10+i*(2*r-.2)/5,T+.13,s+.10,.045,pick(('d9534a','f0e6d0','e8b83a')))
# ---- homes ----
def house_low(L,Q,door=None):
 foot,tim=Q['foot'],Q['tim'];g=Q.get('grey',GREY)
 for a,b in runs(L,door,1.36):
  W=b-a;c=(a+b)/2;slab('S','6f675b',c,T/2,.42,W-.02,T-.12,.82,.01)
  if foot in('rubble','cobble'):
   for y in (.0,T):
    z=0;k=0
    while z<.80:
     h=min(rr(.18,.26) if foot=='rubble' else .17,.85-z);h=.85-z if .85-z-h<.09 else h;x=a
     while x<b-.02:
      w=rr(.30,.66) if foot=='rubble' else rr(.17,.27);w=b-x if b-x-w<.12 else w;slab('S',shade(pick(g),rr(.90,1.08)),x+w/2,y+rr(-.018,.012),z+h/2,w-.014,.15,h-.014,.045 if foot=='rubble' else .075);x+=w
     z+=h;k+=1
  elif foot=='brick':
   for y in (.0,T):
    for r_ in range(6):
     n=round(W/.32);w=W/n
     for i in range(n+1):
      x0,x1=max(a,a+(i-(.5 if r_%2 else 0))*w),min(b,a+(i+1-(.5 if r_%2 else 0))*w)
      if x1-x0>.05:slab('S',shade(pick(BRICK),rr(.92,1.06)),(x0+x1)/2,y+rr(-.006,.006),.01+(r_+.5)*.139,x1-x0-.014,.12,.126,.018)
  elif foot=='log':
   for i in range(3):
    for y in (.02,T-.02):lathe_dir('W',shade(pick(tim),rr(.95,1.12)),[(0,0),(.135,0),(.143,.03),(.140,W*.5),(.143,W-.03),(.135,W),(0,W)],(a,y,.15+i*.275),(1,0,0),12)
  elif foot=='panel':
   n=max(1,round(W/.80));w=W/n
   for i in range(n):
    x=a+(i+.5)*w
    for y,k in ((-.005,-1),(T+.005,1)):slab('W',tim[1],x,y,.48,w-.11,.06,.62,.02);slab('W',Q.get('paint',tim[0]),x,y+k*.030,.48,w-.26,.05,.46,.028)
   for i in range(n+1):
    for y in (-.012,T+.012):slab('W',tim[0],min(max(a+i*w,a+.05),b-.05),y,.47,.10,.085,.76,.016)
   for y in (-.02,T+.02):[slab('W',tim[2],c,y,z,W,.09,.10,.02) for z in (.07,.82)]
  else:   # plank: upright boards · lap: long boards one over the other
   if foot=='plank':
    n=round(W/.21)
    for y in (.0,T):[slab('W',shade(pick(Q.get('board',tim)),rr(.94,1.06)),a+(i+.5)*W/n,y,.46,W/n-.010,.075,.80,.018) for i in range(n)]
   else:
    for y in (.0,T):
     for i in range(4):
      m=max(1,round(W/2.3))
      for j in range(m):slab('W',shade(pick(Q.get('board',tim)),rr(.94,1.06)),a+(j+.5)*W/m,y+(-.012 if y==0 else .012)*(3-i)*.6,.115+i*.205,W/m-.010,.08,.215,.022)
   for y in (-.03,T+.03):slab('W',tim[2],c,y,.06,W,.10,.12,.03)
  m=max(1,round(W/1.5))
  if Q.get('coping')=='stone':cap_=[slab('S',pick(CAP),a+(i+.5)*W/m,T/2,.90,W/m-.012,T+.18,.12,.035) for i in range(m)]
  else:[slab('W',shade(pick(tim),1.12),a+(i+.5)*W/m,T/2,.90,W/m-.008,T+.18,.11,.04) for i in range(m)]
 if door is not None:jambs(door,Q.get('jamb',g))
def roofedge(L,H,Q):
 """two courses of the roof's own tiles on the wall head"""
 cols=Q['tile'];q=L/round(L/.27)
 if Q.get('flat'):
  for r_ in (0,1):[beam3((x,-.12,H+.27-.055*r_),(x+rr(-.01,.01),T+.10+.20*(1-r_),H+.05+.04*r_),w-.014,.05,pick(cols)) for x,w in pieces(L,round(L/.25))]
 else:
  for r_ in (0,1):[lathe_dir('C',shade(pick(cols),rr(.94,1.06)),[(0,0),(w*.50,0),(w*.53,.03),(w*.44,.42),(0,.42)],(x,T+.30-.30*r_,H+.05+.10*r_),(0,-1,.38),10) for x,w in pieces(L,round(L/.27))]
 for x,w in pieces(L,round(L/.42)):lathe_dir('C',shade(Q.get('ridge',cols[0]),rr(.94,1.06)),[(0,0),(.095,0),(.105,.03),(.088,w+.02),(0,w+.02)],(x-w/2,-.15,H+.27),(1,0,0),11)
def bandwork(L,H,Q,n,free):
 """the strip under the wall plate: x crosses · studs · brick herringbone · arches cut in a board · lozenges painted in the family's colour"""
 k=Q.get('band');tim=Q['tim'];z0,z1=H-.62,H-.20;m=round(L/.62)
 if not k:return
 for x,w in pieces(L,m):
  if not free(x):continue
  if k=='x':beam3((x-w*.44,-.035,z0),(x+w*.44,-.035,z1),.085,.09,pick(tim));beam3((x+w*.44,-.030,z0),(x-w*.44,-.030,z1),.085,.085,pick(tim));slab('W',tim[0],x-w/2,-.04,(z0+z1)/2,.09,.11,z1-z0,.02)
  elif k=='studs':[slab('W',pick(tim),x+q*w/4,-.035,(z0+z1)/2,.10,.10,z1-z0,.02) for q in (-1,1)]
  elif k=='herring':
   slab('W',tim[0],x-w/2,-.04,(z0+z1)/2,.09,.11,z1-z0,.02)
   for i in range(4):
    for s in (-1,1):slab_=beam3((x+s*w*.03,-.015,z0+.02+i*.095),(x+s*w*.40,-.015,z0+.11+i*.095),.065,.07,pick(BRICK))
  elif k=='arch':
   slab('W',tim[1],x,-.02,(z0+z1)/2,w-.01,.06,z1-z0,.012)
   for i in range(9):t0,t1=pi*i/9,pi*(i+1)/9;quad('N',shade(tim[2],.55),[(x-w*.34*cos(t0),-.054,z0+.03),(x-w*.34*cos(t1),-.054,z0+.03),(x-w*.34*cos(t1),-.054,z0+.06+.26*sin(t1)),(x-w*.34*cos(t0),-.054,z0+.06+.26*sin(t0))])
   ball('N',Q.get('acc',gold),x-w/2,-.06,(z0+z1)/2,.035,1,8,5)
  elif k=='loz':
   slab('W',Q['acc'],x,-.02,(z0+z1)/2,w-.012,.06,z1-z0-.03,.012)
   for q,c in ((.15,'efe2c4'),(.095,Q['acc'])):quad('N',c,[(x,-.052-(.15-q)*.05,(z0+z1)/2-q),(x+q*1.15,-.052-(.15-q)*.05,(z0+z1)/2),(x,-.052-(.15-q)*.05,(z0+z1)/2+q),(x-q*1.15,-.052-(.15-q)*.05,(z0+z1)/2)])
 for x0,x1 in stretch(L,free):slab('W',tim[2],(x0+x1)/2,-.045,z0-.04,x1-x0,.13,.10,.025)
def stretch(L,free,step=.05):
 o=[];x=-L/2+.01;a=None
 while x<L/2:
  if free(x) and a is None:a=x
  if not free(x) and a is not None:o.append((a,x));a=None
  x+=step
 return o+([(a,L/2-.01)] if a is not None else [])
def house_high(L,n,Q,skip=(),door=None,deco=None,hang=None,breast=None,bw=1.0):
 """breast = x of the chimney (inside_house.py draws it); skip = bays without a window, deco(i, x) fills them"""
 H=HALL.H;b=bays(L,n);w=L/n;tim=Q['tim'];R0,S0,SP=Q.get('r',.46),1.56,Q.get('sp',2.18);wins=[(i,c) for i,c in enumerate(b) if i not in skip];up=Q.get('up','plaster')
 free=lambda x,g=0:not((door is not None and abs(x-door)<1.50+g) or (breast is not None and abs(x-breast)<bw+g))
 holes=[(opening(R0+.12,S0-.08,SP,1.0),c) for _,c in wins]+([(opening(1.20,0,1.95,.86),door)] if door is not None else [])
 if up=='plaster':
  HALL.PLASTER=Q['pl'];HALL.SKIN='P';HALL.ARCH=1.0;HALL.DOOR_R,HALL.DOOR_S=1.14,1.92;plaster(L,[(c,R0,S0,SP) for _,c in wins],door,.94,H-.08)
 elif up=='stone':masonry(L,.95,H-.10,holes,Q.get('grey',GREY),lambda x,z:1,hh=(.20,.29))
 elif up=='log':
  z=1.09
  while z<H-.14:
   for a,e in cuts(-L/2,L/2,holes,z,.12):lathe_dir('W',shade(pick(tim),rr(1.0,1.22)),[(0,0),(.140,0),(.150,.03),(.147,(e-a)*.5),(.150,e-a-.03),(.140,e-a),(0,e-a)],(a,T/2,z),(1,0,0),12)
   for a,e in cuts(-L/2,L/2,holes,z+.135,.12):[slab('P','cdbb95',(a+e)/2,y,z+.137,e-a,.05,.06,.02) for y in (T/2-.075,T/2+.075)] if z<H-.35 else None
   z+=.275
 else:   # board: wide upright boards with cover strips
  m=round(L/.30);bw_=L/m;slab('W','4a301c',0,T/2,H-.30,L-.02,.10,.50,.01)
  for i in range(m):
   x=-L/2+(i+.5)*bw_;z=.95;zs=[k*.05+.95 for k in range(int((H-1.03)/.05)+1)];ok=[all(abs(x-c)>f(q)+.02 for f,c in holes) for q in zs];s=None;c=shade(pick(Q.get('board',tim)),rr(.93,1.07))
   for q,o in list(zip(zs,ok))+[(H-.08,False)]:
    if o and s is None:s=q
    if not o and s is not None:
     if q-s>.08:slab('W',c,x,T/2-.02,(s+q)/2,bw_-.008,T-.08,q-s,.016);slab('W',shade(c,.85),x-bw_/2,.045,(s+q)/2,.055,.06,q-s,.012) if all(abs(x-bw_/2-c_)>f(q_) for f,c_ in holes for q_ in (s+.02,q-.06)) else None
     s=None
 for i,c in wins:window(c,R0,S0,SP,Q,i+int(L*7))
 for i in range(n+1):
  x=-L/2+i*w+(.12 if i==0 else -.12 if i==n else 0)
  if not free(x):continue
  if up in('plaster','board') or i in(0,n):slab('W',pick(tim),x,-.04,(H+.94)/2,.21,.18,H-.96,.035);slab('W',pick(tim),x,T,(H+.94)/2,.21,.12,H-.96,.03)
  for k in (-1,1):
   if (i==0 and k<0) or (i==n and k>0) or not free(x+k*.5) or up in('stone','log'):continue
   z=H-.62 if Q.get('band') else H-.2;beam3((x+k*.08,-.05,z-.55),(x+k*.50,-.05,z-.06),.11,.11,pick(tim),Q.get('bow',-.08))
  if 0<i<n:
   if hang:hang(i,x)
   elif i%2 or n<3:lantern(x,-.42,2.36,.90,(0,-.28))
 bandwork(L,H,Q,n,free)
 slab('W',tim[2],0,-.07,H-.12,L-.02,.24,.22,.05);slab('W',tim[1],0,T/2,H,L-.02,T+.22,.13,.04)
 if Q.get('joist'):[slab('W',tim[0],x,-.24,H-.12,.13,.16,.13,.025) for x,_ in pieces(L,round(L/.72))]
 roofedge(L,H,Q)
 for i in skip:
  if deco and free(b[i],.15):deco(i,b[i])
 if door is not None:doorway(door)
def house_corner(high_,Q):
 g=Q.get('grey',GREY);tim=Q['tim']
 if not high_:
  if Q['foot'] in('rubble','cobble','brick'):
   for i,(z,h) in enumerate(((0,.32),(.32,.28),(.60,.25))):slab('S',(BRICK if Q['foot']=='brick' else g)[i],0,0,z+h/2,.60-.05*(i%2),.60-.05*((i+1)%2),h-.012,.05)
  else:slab('S',g[0],0,0,.12,.60,.60,.24,.05);slab('W',tim[0],0,0,.54,.46,.46,.62,.05)
  slab('W',shade(tim[1],1.12),0,0,.90,.64,.64,.12,.04)
 else:
  H=HALL.H;stone=Q.get('up')=='stone'
  if stone:
   for i in range(9):h=(H-1.2)/9;slab('S',pick(g),0,0,.96+(i+.5)*h,.54-.06*(i%2),.54-.06*((i+1)%2),h-.012,.045)
  else:slab('W',tim[0],0,0,(H+.96)/2,.42,.42,H-.96,.06)
  slab('W',tim[2],0,0,H-.08,.60,.60,.36,.05);lathe('C',Q.get('ridge',Q['tile'][0]),[(.44,0),(.45,.03),(.28,.11),(.08,.17),(0,.18)],0,0,H+.12,12);lathe('W',tim[1],[(.07,0),(.10,.05),(.045,.10),(.085,.17),(.06,.25),(0,.29)],0,0,H+.26,12)
# ---- bakery ----
CRUST=('b9603a','a95432','c56f45','9c4c2e');HONEY='f0d9a4';BTILE=('8a5a3c','7c4e32','96633f','6e452e');GLZ=('e8dcc0','c98a3c','6f8f9c')
BQ=dict(win='brick',tim=('6a4226','7a4e2c','5a3820'),curt='c4573a',trim='f0e2c0',sill='bread',tile=BTILE,ridge='c4643a')
def bricks(a,b,y,z0,rows,h=.139,w=.32,cols=CRUST,d=.12):
 n=max(1,round((b-a)/w));w=(b-a)/n
 for r_ in range(rows):
  for i in range(n+1):
   x0,x1=max(a,a+(i-(.5 if r_%2 else 0))*w),min(b,a+(i+1-(.5 if r_%2 else 0))*w)
   if x1-x0>.05:slab('S',shade(pick(cols),rr(.92,1.07)),(x0+x1)/2,y+rr(-.006,.006),z0+(r_+.5)*h,x1-x0-.013,d,h-.013,.018)
def bakery_low(L,door=None):
 for a,b in runs(L,door,1.36):
  slab('S','8a6a54',(a+b)/2,T/2,.42,b-a-.02,T-.12,.82,.01)
  for y in (.0,T):bricks(a,b,y,.0,4)
  m=round((b-a)/.24)   # a row of glazed tiles, wheat ears on every third, under the oak rail
  for i in range(m):
   x=a+(i+.5)*(b-a)/m
   for y,k in ((-.01,-1),(T+.01,1)):
    slab('N',GLZ[0] if i%3 else GLZ[1],x,y,.685,(b-a)/m-.012,.11,.225,.016)
    if i%3==0:
     for j in range(5):[lathe_dir('N','f4dc98',[(0,0),(.014,.02),(0,.05)],(x+s*.008,y+k*.06,.62+j*.026),(s*.7,0,1),5) for s in (-1,1)]
    else:quad('N',GLZ[2],[(x-.05,y+k*.058,.685),(x,y+k*.058,.635),(x+.05,y+k*.058,.685),(x,y+k*.058,.735)][::-k])
  m=max(1,round((b-a)/1.7));[slab('W',pick(('9a683a','8a5a30','a87340')),a+(i+.5)*(b-a)/m,T/2,.87,(b-a)/m-.008,T+.24,.12,.045) for i in range(m)]
 if door is not None:jambs(door,['c9b89a','bba98b','d6c6a8'])
def bakery_high(L,n,skip=(),door=None,deco=None,breast=None,bw=1.5):
 H=HALL.H;b=bays(L,n);w=L/n;R0,S0,SP=.56,1.50,2.12;wins=[(i,c) for i,c in enumerate(b) if i not in skip];free=lambda x,g=0:not((door is not None and abs(x-door)<1.50+g) or (breast is not None and abs(x-breast)<bw+g));tim=BQ['tim']
 HALL.PLASTER=HONEY;HALL.SKIN='P';HALL.ARCH=1.0;HALL.DOOR_R,HALL.DOOR_S=1.14,1.92;plaster(L,[(c,R0,S0,SP) for _,c in wins],door,.93,H-.08)
 for i,c in wins:
  window(c,R0,S0,SP,BQ,i+int(L*5));slab('S','d6c6a8',c,-.07,SP+R0+.10,.22,.18,.30,.04)
  for k in (-1,1):bricks(c+k*(R0+.34)-.10,c+k*(R0+.34)+.10,.0,.97,3,.13,.2)   # loose bricks where the plaster has come away
 for i in range(n+1):   # brick piers, corbelled out under the beam
  x=-L/2+i*w+(.17 if i==0 else -.17 if i==n else 0)
  if not free(x):continue
  z=.94;r_=0
  while z<H-.62:slab('S',shade(pick(CRUST),rr(.93,1.06)),x+(.0 if r_%2 else .015),-.03,z+.069,.34 if r_%2 else .30,.20,.126,.018);slab('S',pick(CRUST),x,T,z+.069,.32,.12,.126,.018);z+=.139;r_+=1
  for j in range(3):slab('S',CRUST[j],x,-.05-.045*j,H-.56+.115*j,.36+.08*j,.22+.09*j,.105,.02)
  if 0<i<n:lantern(x,-.44,2.42,.92,(0,-.30))
 for x,q in pieces(L,round(L/.20)):   # brick teeth
  if free(x):slab('S',shade(CRUST[int(x*50)%2],1.02),x,-.05,H-.33,q*.55,.16,.13,.016)
 for x0,x1 in stretch(L,free):slab('S',CRUST[1],(x0+x1)/2,-.03,H-.43,x1-x0,.12,.07,.016)
 slab('W',tim[0],0,-.10,H-.15,L-.02,.30,.22,.05);slab('W',tim[2],0,T/2,H,L-.02,T+.22,.13,.04)
 for x,q in pieces(L,round(L/.80)):slab('W',tim[1],x,-.30,H-.13,.15,.18,.14,.03)
 roofedge(L,H,BQ)
 for i in skip:
  if deco and free(b[i],.15):deco(i,b[i])
 if door is not None:doorway(door)
def bakery_corner(high_):
 if not high_:
  for i in range(6):[slab('S',shade(pick(CRUST),rr(.93,1.06)),q*.145*(i%2),q*.145*((i+1)%2),(i+.5)*.139,.29 if i%2 else .58,.58 if i%2 else .29,.126,.02) for q in (-1,1)]
  slab('W','9a683a',0,0,.88,.68,.68,.13,.045)
 else:
  H=HALL.H;z=.95;i=0
  while z<H-.30:[slab('S',shade(pick(CRUST),rr(.93,1.06)),q*.125*(i%2),q*.125*((i+1)%2),z+.069,.25 if i%2 else .50,.50 if i%2 else .25,.126,.02) for q in (-1,1)];z+=.139;i+=1
  slab('W','6a4226',0,0,H-.12,.64,.64,.36,.05);lathe('C','c4643a',[(.46,0),(.47,.03),(.30,.12),(0,.17)],0,0,H+.12,12);lathe('N','c8843a',[(0,0),(.11,.02),(.16,.09),(.13,.16),(.05,.20),(0,.205)],0,0,H+.27,14)
# ---- healer ----
WHT=('e6e0d0','dcd5c3','eee9db','d2cab7');SEA=('5f9a92','6faaa0','548a86','7db5a8');SLATE=('3f6a86','4a7894','365d78','558099');LAP='2f5590'
def ward_low(L,door=None):
 for a,b in runs(L,door,1.38):
  slab('S','a9a08e',(a+b)/2,T/2,.42,b-a-.02,T-.10,.82,.01);m=max(1,round((b-a)/.78))
  for y in (.0,T):[slab('S',shade(pick(WHT),rr(.95,1.03)),a+(i+.5)*(b-a)/m,y,.12,(b-a)/m-.012,.17,.23,.035) for i in range(m)]
  q=round((b-a)/.20)
  for i in range(q):
   x=a+(i+.5)*(b-a)/q
   for r_ in range(3):
    for y in (.0,T):slab('N',shade(SEA[(i*3+r_*2)%4],rr(.94,1.05)),x,y,.325+r_*.165,(b-a)/q-.010,.10,.155,.018)
  for y in (-.02,T+.02):slab('N',gold,(a+b)/2,y,.80,b-a,.10,.030,.01)
  m=max(1,round((b-a)/1.2));[slab('S',WHT[(i*2)%4],a+(i+.5)*(b-a)/m,T/2,.88,(b-a)/m-.010,T+.20,.13,.045) for i in range(m)]
 if door is not None:jambs(door,list(WHT))
def wardwin(cx,r,s,sp,k):
 """tall pointed light: blue and gold panes round a sprig of healing leaves"""
 y=T*.45;hh=r*1.35;top=lambda x:sp+hh*(1-abs((x-cx)/r)**1.7);n=10
 for i in range(n):
  a,b=cx-r+2*r*i/n,cx-r+2*r*(i+1)/n;m=9
  for j in range(m):
   z=lambda x,t:s+(top(x)-s)*t;e=i in(0,n-1) or j in(0,m-1);c=('3a68a8','4a7cc0','34609c')[(i+j)%3] if e else ('e9c25c' if (i in(1,n-2) or j in(1,m-2)) else ('d8ecec','c4e2e4','e8f3ee')[(i*2+j)%3]);p=[(a,y,z(a,j/m)),(b,y,z(b,j/m)),(b,y,z(b,(j+1)/m)),(a,y,z(a,(j+1)/m))]
   if p[2][2]-p[1][2]+p[3][2]-p[0][2]<.005:continue
   quad('G',c,p);quad('G',c,[(u,yy+.012,w) for u,yy,w in p][::-1])
 for i in range(1,n,2):x=cx-r+2*r*i/n;tube('N','3d4650',[(x,y-.012,s),(x,y-.012,top(x))],.008,4,False)
 for j in range(1,5):z=s+(sp-s)*j/4;tube('N','3d4650',[(cx-r,y-.012,z),(cx+r,y-.012,z)],.008,4,False)
 c=('3f8a4a','4f9a52','2f7a5a')[k%3];tube('N',c,[(cx,y-.02,s+.18),(cx+.01,y-.02,sp+.12)],.013,5)
 for j in range(6):
  for q in (-1,1):z=s+.30+j*(sp-s)*.16;w=.20-.018*j;quad('N',shade(c,1+.08*q),[(cx,y-.022,z),(cx+q*w*.55,y-.022,z+.02),(cx+q*w,y-.022,z+.15),(cx+q*w*.30,y-.022,z+.12)][::-q])
 [ball('N',('e8f0ff','f0c84a','e88aa0')[k%3],cx+q*.07,y-.03,sp+.17+.05*(q==0),.035,.8,8,5) for q in (-1,0,1)]
 P=[(cx-r-.07,s)]+[(cx-(r+.07)+2*(r+.07)*t,sp+(hh+.09)*(1-abs(2*t-1)**1.7)) for t in np.linspace(0,1,21)]+[(cx+r+.07,s)]
 for yy in (-.02,T):swept(ap,[(u,yy,z) for u,z in P],.17,.16,WHT[2])
 swept(ap,[(cx+(u-cx)*.93,-.07,s+(z-s)*.985) for u,z in P],.04,.05,gold);slab('S',WHT[2],cx,-.03,s-.06,2*r+.46,.36,.12,.04);lathe('N',gold,[(.045,0),(.06,.03),(.02,.07),(.045,.11),(.01,.22),(0,.24)],cx,-.06,sp+hh+.12,10)
def wardroof(L,H):
 """two courses of blue slates with cut corners under a gilt ridge, as on the house"""
 m=round(L/.26);q=L/m
 for r_ in (0,1):[slab('N',shade(pick(SLATE),rr(.92,1.06)),-L/2+(i+.5)*q,T*.30+.17*(1-r_)*1.4-.06,H+.13+.07*r_,q-.014,.42,.050,.014,0) for i in range(m)]
 lathe_dir('N',shade(SLATE[2],.85),[(0,0),(.085,0),(.09,.02),(.09,L-.04),(0,L-.02)],(-L/2+.01,-.05,H+.25),(1,0,0),12);tube('N',goldd,[(-L/2+.02,-.05,H+.345),(L/2-.02,-.05,H+.345)],.016,5)
def warddoor(x):
 """round-headed doorway: jambs and voussoirs of the pale stone, a gold sprig on the keystone"""
 r,sp=1.12,1.95;n=13
 for k in (-1,1):[slab('N',shade(WHT[i%4],.95),x+k*(r+.17),T/2,1.10+i*.27,.34-.06*(i%2),T+.16,.255,.04) for i in range(4)]
 for i in range(n):
  a0,a1=pi*i/n+.010,pi*(i+1)/n-.010;e=.40 if i==n//2 else .33;P=[(x-q*cos(t),sp+q*.82*sin(t)) for q,t in ((r,a0),(r,a1),(r+e,a1),(r+e,a0))];F,B=[(u,-.09,v) for u,v in P],[(u,T+.08,v) for u,v in P];c=shade(WHT[(i*3)%4],.97 if i!=n//2 else 1.02)
  quad('N',c,F[::-1]);quad('N',c,B);[quad('N',shade(c,.88),[F[j-1],F[j],B[j],B[j-1]]) for j in range(4)]
 lathe_dir('N',gold,[(0,0),(.085,0),(.09,.012),(0,.03)],(x,-.10,sp+(r+.20)*.82),(0,-1,0),16)
def ward_high(L,n,skip=(),door=None,deco=None,breast=None):
 H=HALL.H;b=bays(L,n);w=L/n;R0,S0,SP=.54,1.20,2.26;wins=[(i,c) for i,c in enumerate(b) if i not in skip];free=lambda x,g=0:not((door is not None and abs(x-door)<1.55+g) or (breast is not None and abs(x-breast)<1.2+g))
 hole=lambda z:0 if z<S0-.08 else R0+.13 if z<SP else (R0+.13)*max(0,1-(z-SP)/(R0*1.35+.1))**(1/1.7);holes=[(hole,c) for _,c in wins]+([(opening(1.20,0,1.95,.86),door)] if door is not None else [])
 z=.95;r_=0
 while z<H-.50:   # dressed ashlar, fine joints
  h=min(.30,H-.44-z);x=-L/2-(.45 if r_%2 else 0)
  while x<L/2:
   a,e=max(x,-L/2),min(x+.90,L/2);x+=.90
   for u,v in cuts(a,e,holes,z+h/2) if e-a>.05 else ():slab('N',shade(pick(WHT),rr(.88,.98)),(u+v)/2,T/2,z+h/2,v-u-.012,T,h-.012,.026)
  z+=h;r_+=1
 for i,c in wins:wardwin(c,R0,S0,SP,i)
 for i in range(n+1):   # slender shafts with leaf capitals carry the ribs
  x=-L/2+i*w+(.20 if i==0 else -.20 if i==n else 0)
  if not free(x):continue
  for q,r in ((0,.075),(-.10,.048),(.10,.048)):lathe('S',WHT[2] if q==0 else SEA[2],[(r*1.5,0),(r*1.6,.05),(r,.11),(r,H-2.02),(r*1.35,H-1.98),(r*1.9,H-1.78),(r*2.0,H-1.72)],x+q,-.11+abs(q)*.4,.96,12)
  for k in range(5):leafblade(gold,(x+(k-2)*.05,-.20,H-1.02),-pi/2+(k-2)*.5,1.1,.24,.08,.55,.2,4)
  for k in (-1,1):
   if (i==0 and k<0) or (i==n and k>0) or not free(x+k*.5):continue
   tube('S',WHT[3],[(x+k*.42*(1-cos(t)),-.12,H-.80+.40*sin(t)) for t in np.linspace(0,pi/2,7)],.050,7,False)
  slab('S',WHT[1],x,T+.03,(H+.5)/2,.34,.14,H-1.4,.03)
  if 0<i<n:lantern(x,-.46,2.26,.92,(0,-.30))
 slab('S',LAP,0,-.045,H-.30,L-.02,.16,.25,.012);[slab('N',gold,0,-.13,z,L-.04,.035,.022,.008) for z in (H-.40,H-.20)]   # frieze: leaves and drops on blue
 for k,(x,q) in enumerate(pieces(L,round(L/.46))):
  if k%2:[quad('N',('8fc08a','a8d09a')[s>0],[(x,-.130,H-.385),(x+s*.075,-.130,H-.33),(x+s*.035,-.130,H-.235),(x,-.130,H-.28)][::s]) for s in (-1,1)]
  else:lathe_dir('N','e8eef4',[(0,0),(.045,0),(.05,.012),(.02,.025),(0,.027)],(x,-.125,H-.32),(0,-1,0),12);quad('N','e8eef4',[(x-.04,-.130,H-.30),(x+.04,-.130,H-.30),(x,-.130,H-.225)])
 slab('S',WHT[2],0,-.08,H-.10,L-.02,.38,.15,.05);slab('S',WHT[1],0,T/2,H,L-.02,T+.22,.14,.04)
 wardroof(L,H)
 for x,q in pieces(L,round(L/1.3)):lathe('N',gold,[(.05,0),(.06,.03),(.025,.07),(.045,.12),(.008,.28),(0,.30)],x,-.15,H+.34,10)
 for i in skip:
  if deco and free(b[i],.15):deco(i,b[i])
 if door is not None:warddoor(door)
def ward_corner(high_):
 if not high_:
  for i,(z,h) in enumerate(((0,.32),(.32,.27),(.59,.24))):slab('S',WHT[i],0,0,z+h/2,.66-.05*(i%2),.66-.05*((i+1)%2),h-.012,.05)
  slab('S',WHT[2],0,0,.89,.74,.74,.13,.045)
 else:
  H=HALL.H
  for i in range(9):h=(H-1.25)/9;slab('N',shade(WHT[(i*3)%4],.94),0,0,.96+(i+.5)*h,.56-.06*(i%2),.56-.06*((i+1)%2),h-.012,.045)
  slab('S',LAP,0,0,H-.30,.60,.60,.25,.03);slab('S',WHT[2],0,0,H-.08,.72,.72,.18,.05);lathe('N',SLATE[1],[(.40,0),(.41,.03),(.20,.16),(.05,.26),(0,.27)],0,0,H+.0,8);lathe('N',gold,[(.05,0),(.065,.04),(.025,.08),(.05,.14),(.008,.32),(0,.34)],0,0,H+.22,10)
