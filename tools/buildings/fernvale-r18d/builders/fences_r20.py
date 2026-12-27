"""Garden walls and fences of the realms outside Talchor (26 Dec 2026 · user: ground and streets varied enough that a town never looks repetitive, yet on theme).
Before this every realm had the same low stone wall and clipped hedge; js/town3d/realm-fences.js puts these in their place, lot by lot.
  fences_r20.py scape-fence-<realm>-<a|b>[-2|-1|-post|-gate]     same lengths and footprint as wall-stone-wall-low (4 · 2 · 1 m, post, 1.6 m gate)
  a = the masonry of the realm, b = its light fence · both faces finished, the post stands at the west end
nul  dressed granite with log rails, snow on top   |  stacked logs between granite posts
nir  shingle foot, white boards, brass caps        |  mooring posts, two sagging ropes, glass floats
nol  brick with pierced lime diamonds, tile cap    |  limed clay wall with a round back and a red band
ura  river stones under a timber cap               |  woven withies under a small straw roof
pal  white plaster on harbour stone, slate cap     |  blue pickets on a harbour-stone foot"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import importlib
from realm_kit import *
from walls import cap_pyramid
ME=sys.argv[1];_,_,REALM,KIND,*REST=ME.split('-');PART=REST[0] if REST else '4'
R=importlib.import_module('realm_'+REALM);axis()
def both(f):
 for t in (0,2):axis(0,0,t);f()
 axis()
def rows(L,z0,z1,h,w,cols,d,gap=.018):
 """free-standing blocks in bond, seen from both sides"""
 n=max(1,round((z1-z0)/h));h=(z1-z0)/n
 for i in range(n):
  k=max(1,round(L/w));u=L/k;x=[-L/2]+[-L/2+(j+(.5 if i%2 else 0))*u+rr(-.08,.08)*u for j in range(0 if i%2 else 1,k)]+[L/2]
  for p,q in zip(x,x[1:]):
   if q-p>.05:box((p+q)/2,rr(-.01,.01),z0+(i+.5)*h,q-p-gap,d+rr(-.02,.02),h-gap,pick(cols))
def cap(L,z,w,h,d,cols,gap=.02):
 n=max(1,round(L/w));u=L/n
 for i in range(n):box(-L/2+(i+.5)*u,rr(-.01,.01),z+h/2+rr(-.008,.008),u-gap,d,h,pick(cols))
def pier(x,s,h,cols,top):
 """a square pier of blocks; top(x, height) finishes it"""
 n=max(2,round(h/.30))
 for i in range(n):box(x,0,(i+.5)*h/n,s+(.04 if i%2 else 0),s+(0 if i%2 else .04),h/n-.016,pick(cols))
 top(x,h)
def slab(c,w,h=.10):return lambda x,z:box(x,0,z+h/2,w,w,h,c)
def drift(x0,x1,z,w):
 """snow lying on a rail or a coping"""
 n=max(3,round((x1-x0)/.22));xs=np.linspace(x0,x1,n);bar([(x,rr(-.01,.01),z+.03+.018*sin(x*4.1)) for x in xs],w,.09,'eef2f5')
def snowcap(x,z,r):turned(FLAT(x,0,z),[(r,0),(r*.98,.05),(r*.7,.12),(0,.16)],'eef2f5',14)
def roundpost(x,h,r,cols,capc=None):
 turned(FLAT(x,0,0),[(r*1.06,0),(r,.2),(r*.96,h-.04),(r*.82,h),(0,h+.02)],pick(cols),14)
 if capc:turned(FLAT(x,0,h-.03),[(r*1.18,0),(r*1.2,.05),(r*.8,.13),(0,.19)],capc,14)

# ---- every design gives run(L), post(x) and how deep it blocks
def nul_a():
 def post(x,h=1.12):pier(x,.52,h,R.G,slab(R.G2[0],.64,.12));snowcap(x,h+.12,.29)
 def run(L):
  rows(L,0,.52,.26,.62,R.G,.50);cap(L,.52,.8,.10,.60,R.G2);drift(-L/2+.05,L/2-.05,.62,.42)
  for i in range(max(1,round(L/1.33))):x=-L/2+(i+.5)*L/max(1,round(L/1.33));box(x,0,.80,.15,.15,.42,pick(R.LOG))
  log(-L/2,L/2,0,.98,.105,R.LOG,R.CUT);drift(-L/2+.05,L/2-.05,1.06,.15)
 return run,post,.62,.62
def nul_b():
 def post(x,h=1.16):pier(x,.40,h,R.G,slab(R.G2[1],.50,.10));snowcap(x,h+.10,.23)
 def run(L):
  for i in range(3):log(-L/2,L/2,0,.20+i*.285,.150,R.LOG,R.CUT)
  for i in range(max(1,round(L/2))):x=-L/2+(i+.5)*L/max(1,round(L/2));[box(x,k*.17,.48,.12,.08,.98,R.DK) for k in (-1,1)]
  drift(-L/2+.04,L/2-.04,.90,.24);post(-L/2+.02)
 return run,post,.45,.5
def nir_a():
 def post(x,h=1.14):box(x,0,h/2,.24,.24,h,R.WH[0]);box(x,0,h+.02,.31,.31,.06,R.WH[2]);ball(x,0,h+.15,.105,BRASS)
 def run(L):
  for t in (0,2):axis(0,0,t);rivers(L,0,.36,R.SA,-.12)
  axis();box(0,0,.17,L,.26,.32,R.SA[0]);cap(L,.36,.9,.07,.40,R.WH)
  n=round(L/.25)
  for i in range(n):box(-L/2+(i+.5)*L/n,0,.66,L/n-.075,.045,.48,pick(R.GR))
  box(0,0,.92,L,.12,.085,R.WH[1]);k=max(1,round(L/2))
  for i in range(k):post(-L/2+i*L/k+.02,1.08)
 return run,post,.45,.4
def nir_b():
 GL=['7fb8ad','5f9b95','d9a83c'];[lime(c) for c in GL[:2]]
 def post(x,h=1.18):
  roundpost(x,h,.135,R.DECK,BRASS)
  for j in range(4):turned(FLAT(x,0,h-.40+j*.045),[(.135,0),(.165,.022),(.135,.045)],'b08a55',14)
 def run(L):
  k=max(1,round(L/2));u=L/k
  for i in range(k):
   x=-L/2+i*u;post(x+.02,1.10)
   for z,s in ((.84,.14),(.48,.12)):bar([(x+u*t,0,z-s*4*t*(1-t)) for t in np.linspace(0,1,11)],.062,.062,'b08a55')
   for t in ((.32,.62) if u>1.5 else (.5,)):z=.84-.14*4*t*(1-t)-.14;ball(x+u*t,0,z,.115,GL[(i+int(t*10))%3]);turned(FLAT(x+u*t,0,z+.09),[(.05,0),(.05,.05),(0,.06)],'b08a55',8)
  for i in range(round(L/.42)):pebble2(-L/2+(i+.5)*L/round(L/.42),rr(-.10,.10))
 def pebble2(x,y):turned(FLAT(x,y,0),[(rr(.13,.2),0),(.17,.06),(.10,.12),(0,.14)],pick(R.SA),10)
 return run,post,.35,.35
def nol_a():
 def post(x,h=1.12):pier(x,.50,h,R.B2,slab(R.LI[0],.60,.08));turned(FLAT(x,0,h+.08),[(.22,0),(.24,.05),(.13,.16),(.06,.24),(0,.27)],R.B2[0],14)
 def run(L):
  rows(L,0,.40,.135,.34,R.B2,.40);rows(L,.80,.90,.10,.34,R.B,.36);box(0,0,.60,L,.10,.40,R.LI[1]);k=round(L/.40)
  def diamonds():
   for i in range(k):
    x=-L/2+(i+.5)*L/k;q=[(x-.17,.60),(x,.77),(x+.17,.60),(x,.43)];ap.solid([(u,-.15,v) for u,v in q],[(u,-.04,v) for u,v in q],R.RED[0] if i%2 else R.B[1])
  both(diamonds);n=round(L/.26)
  for i in range(n):bar([(-L/2+(i+.5)*L/n,y,.905+.10*(1-(y/.26)**2)) for y in np.linspace(-.26,.26,7)],L/n-.012,.05,pick(['b5562f','a94c2a','c0643a']),(1,0,0))
 return run,post,.55,.6
def nol_b():
 W_=lime('f0dcb6','f0dcb6')[0]
 def post(x,h=1.06):turned(FLAT(x,0,0),[(.30,0),(.27,.1),(.25,h-.1),(.31,h-.04),(.31,h+.04),(.20,h+.13),(0,h+.18)],lambda i,j:W_ if j not in (3,4) else R.RED[0],18)
 def run(L):
  n=max(3,round(L/.33));xs=np.linspace(-L/2,L/2,n+1);S=[(-.24,0),(-.21,.30),(-.19,.56),(-.17,.76),(-.11,.88),(0,.925),(.11,.88),(.17,.76),(.19,.56),(.21,.30),(.24,0)]
  wob=lambda x:.018*sin(x*2.3)
  for p,q in zip(xs,xs[1:]):
   for (y0,z0),(y1,z1) in zip(S,S[1:]):face(W_,(p,y0,z0*(1+wob(p))),(q,y0,z0*(1+wob(q))),(q,y1,z1*(1+wob(q))),(p,y1,z1*(1+wob(p))))
  for s in (-1,1):face(W_,*[(s*L/2,y,z) for y,z in S][::-s])
  both(lambda:(box(0,-.195,.62,L-.01,.05,.10,R.RED[0]),[box(-L/2+(i+.5)*L/round(L/.5),-.225,.12,L/round(L/.5)-.02,.08,.24,pick(R.B2)) for i in range(round(L/.5))]))
 return run,post,.5,.6
def ura_a():
 def post(x,h=1.05):box(x,0,h/2,.26,.26,h,R.T[0]);box(x,0,h+.03,.36,.36,.08,R.T[1]);cap_pyramid(x,0,h+.07,.34,R.T[2],.16)
 def run(L):
  both(lambda:rivers(L,0,.74,R.RV,-.17));box(0,0,.36,L,.36,.72,R.RV[2]);box(0,0,.80,L,.50,.11,pick(R.T))
  for i in range(max(1,round(L/1))):x=-L/2+(i+.5)*L/max(1,round(L/1));box(x,0,.725,.12,.56,.09,R.T[1])
 return run,post,.6,.45
def ura_b():
 def post(x,h=1.10):roundpost(x,h,.12,R.T,None)
 def run(L):
  n=max(2,round(L/.40));u=L/n
  for i in range(n):x=-L/2+(i+.5)*u;roundpost(x,.86,.035,R.T)
  for j in range(8):   # withies run in front of one stake and behind the next
   z=.09+j*.094;s=1 if j%2 else -1;xs=np.linspace(-L/2,L/2,n*3+1);bar([(x,s*.050*sin(pi*(x+L/2)/u+0),z+rr(-.004,.004)) for x in xs],.080,.055,pick(R.BO+R.LV),(0,0,1))
  box(0,0,.90,L,.07,.07,R.T[0]);m=round(L/.115)
  for k in (-1,1):
   for i in range(m):x=-L/2+(i+.5)*L/m;bar([(x,0,1.075),(x+rr(-.01,.01),k*.13,.99),(x+rr(-.02,.02),k*.27,.83+rr(-.03,.02))],L/m+.02,.05,pick(R.TH),(1,0,0))
  bar([(x,0,1.09) for x in np.linspace(-L/2,L/2,max(3,round(L*2)))],.13,.10,R.TH[1])
  for i in range(max(1,round(L))):x=-L/2+(i+.5)*L/max(1,round(L));bar([(x,-.13,1.01),(x,0,1.15),(x,.13,1.01)],.05,.04,R.T[0],(1,0,0))
  post(-L/2+.02)
 return run,post,.5,.35
def pal_a():
 def post(x,h=1.18):pier(x,.50,h,R.ST,slab(R.CP[0],.62,.10));ball(x,0,h+.24,.16,R.CP[1])
 def run(L):
  rows(L,0,.28,.28,.55,R.ST,.46);box(0,0,.56,L,.36,.56,R.W)
  cs=['586b80','62768a','4f6175','6c8196']
  m=round(L/.34)
  for k in (-1,1):
   for i in range(m):x=-L/2+(i+.5)*L/m;bar([(x,k*.01,1.00+rr(-.005,.005)),(x,k*.31,.85)],L/m-.014,.05,pick(cs),(1,0,0))
  cap(L,.985,.5,.07,.13,R.CP)
 return run,post,.6,.6
def pal_b():
 def post(x,h=1.16):box(x,0,h/2,.21,.21,h,R.BL[1]);box(x,0,h+.025,.29,.29,.06,R.WT);cap_pyramid(x,0,h+.05,.25,R.WT,.13)
 def run(L):
  rows(L,0,.24,.24,.55,R.ST,.34);[box(0,.045,z,L,.06,.08,R.BL[2]) for z in (.42,.80)];n=round(L/.20)
  for i in range(n):x=-L/2+(i+.5)*L/n;h=.98-.10*abs(sin(pi*x));box(x,-.01,(.26+h)/2,L/n-.065,.045,h-.26,pick(R.BL));cap_pyramid(x,-.01,h,L/n-.075,R.WT,.07)
  for i in range(max(1,round(L/2))):post(-L/2+i*L/max(1,round(L/2))+.02,1.08)
 return run,post,.42,.35
run,post,deep,wide=globals()[REALM+'_'+KIND]()
if PART in '421':L=float(PART);run(L);place('wall',0,0,L,deep)
elif PART=='post':post(0,1.16);place('post',0,0,wide,wide)
else:
 for k in (-1,1):post(k*1.2,1.42);place('pillar',k*1.2,0,wide+.1,wide+.1)
ap.emit(ME,'Agrenor R20 fence · '+ME)
