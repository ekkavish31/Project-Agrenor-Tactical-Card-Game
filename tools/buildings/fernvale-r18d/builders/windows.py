"""Window kinds of the realms outside Talchor (26 Dec 2026 · user: "เพิ่มความหลากหลายของตึก และหน้าต่างตึกด้วย โดยยังพยายามคุมธีมเมืองนั้น").
Each realm keeps its own window as the main one; the kinds here are its relatives, made of the same stone, timber, paint and roof covering.
LOOKS says which kinds a building wears: 'E1' = face E, storey 1 · '1' = storey 1 on every face · '*' = everywhere; a list repeats along the wall ('-' = the realm's own window).
In all kinds: x, z = the middle of the opening in the wall frame, outside is −y."""
import sys
from realm_kit import *
NAME=sys.argv[-1].replace('building-','')
LOOKS={
 # Haven: tall · pair · port · bay · box · grid · hung
 'pal-narrow':{'E1':['box','-'],'W1':['-','box'],'2':['pair']},'pal-fisher':{'S0':'hung','E0':['box','box','port'],'N0':'hung'},'pal-merchant':{'0':['grid'],'E1':['bay','-','bay'],'S1':['-','box']},
 'pal-row':{'E1':['box'],'E2':['pair']},'pal-corner':{'0':['-','grid'],'E1':['bay'],'2':['pair'],'S1':['box','-']},'pal-lookout':{'1':['box'],'2':['port'],'3':['pair'],'0':['-']},
 'pal-step':{'E1':['-','bay','-'],'E0':['grid'],'S1':['box','-','box'],'W0':'grid'},'pal-ropemaker':{'E1':'pair','E2':'hung','W1':'pair'},'pal-warehouse-home':{'1':['hung'],'S1':['port','bay','bay'],'E0':'grid'},
 'pal-captain':{'S1':['port'],'E1':['bay','-','bay'],'E0':['box']},'inn-haven':{'1':['box','-'],'2':['pair']},'hall-haven':{'0':['grid','-'],'1':['pair']},'shop-haven':{'1':['bay','-']},
 'pal-chandler':{'E1':['-','pair','port','pair','-'],'S1':'box','N1':'box'},'pal-apothecary':{'E1':'bay','E2':'box','S1':'pair','S2':'pair'},'pal-broker':{'E1':['-','bay','bay','-'],'E2':['pair','port','pair'],'0':['grid'],'S1':'box'},'pal-smokehouse':{'E0':'hung','S0':'grid','0':'grid'},
 # Nulasa: granite deep · two · slit · round · shut / log own · row · bay · hung · head
 'nul-granite':{'g':['two'],'l':['head']},'nul-loghouse':{'g':['-','two'],'l':['row','head','row']},'nul-porch':{'g':['shut']},'nul-tall':{'g':['two'],'lE':['bay','-'],'lW':['bay','-'],'lS':['head']},
 'nul-house':{'g':['shut','round','shut'],'lE':['-','bay','-'],'lS':['head']},'nul-watch':{'g':['slit'],'l':['hung']},'nul-trapper':{'l':['hung','head']},'nul-elbow':{'g':['two'],'l':['row']},
 'nul-twin':{'g':['round','two'],'l':['bay','head']},'inn-nulasa':{'g':['two','-'],'l':['head','-']},'shop-nulasa':{'l':['head']},'hall-nulasa':{'g':['two'],'l':['row']},'market-nulasa':{'l':['row']},
 'nul-gallery':{'gW':['shut'],'gS':'two','g':['shut'],'lS':['head'],'l':['row']},'nul-storehouse':{'g':['round','two'],'l':['hung']},'nul-ringer':{'g':['two'],'l':['row']},
 # Nirasa: long · bow · port · sash · shut · box · hung
 'nir-balcony':{'0':['box'],'1':['sash']},'nir-clapboard':{'S0':'bow','E0':'box','W0':'shut'},'nir-pilehouse':{'S0':'hung','E0':'box','W0':'hung'},'nir-boathouse':{'0':['sash'],'g':['-']},
 'nir-twin':{'S0':'box','E0':['shut'],'N0':'shut'},'nir-lookout':{'0':'port','1':'sash','2':'-'},'nir-corner':{'E0':'bow','S0':'shut','W0':'port','N0':'shut'},'nir-netloft':{'S0':'hung','N0':'hung','E0':'box','W0':'shut'},
 'nir-captain':{'0':['shut'],'1':['sash'],'S0':'bow'},'nir-cottage':{'S0':'shut','E0':'box','W0':'shut'},'inn-nirasa':{'1':['sash','-']},'hall-nirasa':{'1':['sash']},'shop-nirasa':{'1':['shut']},
 'nir-row':{'E0':'box','E1':'bow','S0':'shut','N0':'port','0':['sash']},'nir-sailloft':{'E0':'sash','S0':'hung','N0':'hung','W0':'shut'},'nir-chandlery':{'S0':'bow','N0':'shut','E0':'port','W0':'box'},
 # Nolasa: pierced · mash · slots · rose · leaf · twin · pot
 'nol-courtyard':{'0':['leaf'],'1':['mash','twin']},'nol-flat':{'0':['pot','-'],'1':['mash']},'nol-tilehouse':{'0':['twin','-'],'1':['rose']},'nol-watch':{'0':['slots'],'1':['slots'],'2':['twin']},
 'nol-weaver':{'0':['leaf'],'1':['twin']},'nol-stable':{'0':['slots','leaf']},'nol-potter':{'0':['pot'],'1':['rose']},'nol-terrace':{'0':['leaf'],'1':['mash']},'nol-gatehome':{'0':['-'],'1':['mash','twin']},
 'inn-nolasa':{'1':['mash','-','twin']},'hall-nolasa':{'1':['twin']},'shop-nolasa':{'1':['mash']},'market-nolasa':{'1':['rose']},
 'nol-arcade':{'0':['slots'],'1':['mash'],'S1':'twin'},'nol-dovecote':{'0':['leaf'],'S0':['pot','leaf']},'nol-waterhouse':{'0':['twin'],'1':['rose'],'E1':'mash'},
 # Palasa and Vinehollow: louvre · bay · moon · bars · hung · box
 'ura-veranda':{'S':['box'],'W':['-','bars','-']},'ura-longhouse':{'*':['bars','-']},'ura-twostorey':{'*':['-','box']},'ura-granary-home':{'*':['hung']},'ura-corner':{'S':['bay'],'E':['moon'],'*':['-']},
 'ura-perch':{'S':['moon'],'N':['moon'],'*':['hung']},'ura-vintner':{'S':['box'],'*':['bars','-']},'ura-twin':{'S':['moon'],'N':['hung'],'*':['box']},'ura-cook':{'*':['hung','-']},
 'ura-stilts':{'S':['hung'],'N':['hung'],'E':['box'],'*':['bars','-']},'ura-loom':{'S':['bay'],'E':['bars'],'W':['moon']},'ura-tiered':{'S':['moon'],'E':['bars'],'N':['bay'],'*':['-','hung']},
 'inn-palasa':{'*':['-','box']},'inn-vinehollow':{'*':['bars','-']},'hall-palasa':{'*':['moon','-']},'hall-vinehollow':{'*':['bars']},
}
LOOK=LOOKS.get(NAME,{})
def kind(n,*keys):
 """the kind of the n-th window of a wall; keys from the closest to the widest"""
 for k in (*keys,'*'):
  if k in LOOK:v=LOOK[k];v=v if isinstance(v,str) else v[n%len(v)];return None if v=='-' else v
def plate(q,y0,y1,c):
 """a flat piece cut to the outline q (counter-clockwise, seen from outside) from y0 out to y1"""
 solid([(x,y0,z) for x,z in q],[(x,y1,z) for x,z in q],c)
def puff(x,y,z,r,c):turned(FLAT(x,y,z),[(0,-r),(r*.87,-r*.5),(r*.87,r*.5),(0,r)],c,7)
FLOWERS=['c8553a','f3efe2','d9a83c','b0506a']
def trough(x,z,w,c,y=-.24,blooms=FLOWERS,leaf=('5f7d45','6f8c4e')):
 """a planted box on two brackets under a sill, top at z"""
 box(x,y,z-.11,w,.24,.22,c[0]);box(x,y-.125,z-.03,w+.06,.03,.07,c[-1])
 for k in (-1,1):box(x+k*w*.36,y+.08,z-.27,.07,.16,.12,c[-1])
 n=max(4,round(w/.15))
 for i in range(n):
  u=x-w/2+(i+.5)*w/n;puff(u,y+.02,z+.05,.10,pick(leaf));puff(u+rr(-.03,.03),y-.05-rr(0,.05),z+.10+rr(0,.07),.062,pick(blooms))
  if i%2:puff(u,y-.14,z-.05-rr(0,.08),.07,pick(leaf))
def propped(x,zt,w,l,cols,rim,y=-.12,out=.80,n=4):
 """a shutter hinged at the top edge zt, held open by a stick on each side"""
 Y=lambda t:y-l*out*t;Z=lambda t:zt-l*sqrt(1-out*out)*t
 for i in range(n):a,b=x-w/2+i*w/n+.007,x-w/2+(i+1)*w/n-.007;solid([(a,Y(1),Z(1)),(b,Y(1),Z(1)),(b,Y(0),Z(0)),(a,Y(0),Z(0))],[(a,Y(1),Z(1)+.06),(b,Y(1),Z(1)+.06),(b,Y(0),Z(0)+.06),(a,Y(0),Z(0)+.06)],pick(cols))
 for t in (.18,.82):box(x,Y(t),Z(t)+.085,w-.04,.08,.05,rim)
 for k in (-1,1):bar([(x+k*(w/2-.07),y,zt-l*1.02),(x+k*(w/2-.07),Y(.88),Z(.88))],.04,.04,rim,(1,0,0))
def baybox(x,z,w,h,d,wall,trim,glass,cols,rim,tile=.24,knee=True):
 """a window built out from the wall: body, corner posts, its own little roof, knees below; glass(w,h) draws the lights in the current frame"""
 box(x,-d/2,z,w,d,h,wall)
 for e in (-1,1):box(x,-d/2-.01,z+e*(h/2),w+.12,d+.12,.12,trim)
 for k in (-1,1):box(x+k*(w/2-.03),-d+.02,z,.11,.11,h,trim)
 s=shift(x,-d);lift(z,glass,w-.16,h-.18);axis(*s)
 for k in (-1,1):s=shift(x+k*w/2,-d/2,1 if k>0 else 3);lift(z,glass,d-.14,h-.18,1);axis(*s)
 if cols:shed(x-w/2-.14,x+w/2+.14,z+h/2+.40,d+.20,z+h/2+.06,cols,rim,tile);plate([(x-w/2,z+h/2),(x+w/2,z+h/2),(x+w/2,z+h/2+.10),(x-w/2,z+h/2+.10)],0,-d,trim)
 if knee:
  for k in (-1,1):bar([(x+k*(w/2-.12),-.02,z-h/2-.42),(x+k*(w/2-.12),-d*.45,z-h/2-.26),(x+k*(w/2-.12),-d+.06,z-h/2-.05)],.11,.11,trim,(1,0,0))
def hoop(x,z,r,t,n,cols,y0=.02,y1=-.24,gap=.96):
 """a round of cut stones or bricks"""
 for i in range(n):a,b=i*tau/n,(i+gap)*tau/n;plate([(x+s*cos(q),z+s*sin(q)) for s,q in ((r,a),(r+t,a),(r+t,b),(r,b))],y0,y1,cols[i%len(cols)])
