"""Governance · 3D models for the rule / law / tax system (batch 11, 16 Dec 2026). No 2D pictures exist for these yet,
so they are designed in the same painted-wood / stone / cloth language as the street and trade pieces.
  python3 <repo>/tools/buildings/gov.py <part>   → gov-<part>.glb · .site.json  (run in the skill's work folder)
  node <repo>/tools/buildings/check-props.cjs gov
Frame: Z up, camera sees the −y (lower left) and +x (lower right) sides."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from street import *
import street as st
import kit
from garden import sphere
from trade import two,finial
paper='efe6cf e8dcc0 f4ecd8'.split();red_='8a2a2a';blue_='2f4f8a';gold_='d8a840'
def little_roof(w,d,z,s=.55,c=None):
 """small tiled gable roof, ridge along y, eaves at z"""
 for k in [-1,1]:
  box(k*w/4,0,z+s*w/4,w/2,d,.09,pick(red),-k*s)
  box(k*w/2,0,z-.03,.08,d+.06,.1,oak)
 box(0,0,z+s*w/2+.04,.1,d+.08,.08,dark)
def crest(x,y,z,r=.22,c=blue_):
 """realm crest on the −y face: a shield shape with a gold wheel"""
 box(x,y,z+r*.25,r*1.6,.04,r*1.3,c)
 two(c,(x-r*.8,y-.001,z-r*.4),(x+r*.8,y-.001,z-r*.4),(x,y-.001,z-r*1.05))
 gem(x,y-.03,z+.02,r*.35,gold_)
 for i in range(6):a=i*pi/3;box(x+r*.42*cos(a),y-.03,z+.02+r*.42*sin(a),.03,.01,.03,gold_)
def lines(x,y,z,w,n,dz=.07,c='5a4a3a'):
 """engraved / written lines on the −y face"""
 for i in range(n):box(x,y,z-i*dz,w*rr(.7,1.0),.008,.018,c)
def proclamation_board():
 """proclamation board: a big plank board on two posts with a small tiled roof, the realm crest,
 pinned decrees with wax seals, a lantern and a stone kerb"""
 axis();W,H=2.4,2.6
 for k in [-1,1]:st.ashlar(k*(W/2-.1),0,.42,.42,0,.35);box(k*(W/2-.1),0,.35+H/2,.18,.18,H,oak)
 box(0,0,1.55,W-.2,.1,1.5,pick(planks));box(0,-.06,2.32,W-.1,.04,.08,wood);box(0,-.06,.8,W-.1,.04,.08,wood)
 axis(0,0,1);little_roof(.7,W+.3,H+.35);axis()
 crest(0,-.07,2.05,.18)
 for x,z,w,h in [(-.75,1.65,.42,.55),(-.2,1.4,.38,.48),(.3,1.6,.36,.52),(.82,1.35,.4,.6),(-.65,1.05,.3,.3)]:
  box(x,-.065,z,w,.01,h,pick(paper));lines(x,-.072,z+h*.3,w*.75,int(h/.09)-1)
  gem(x,-.08,z-h*.32,.035,'a02020')
 lantern_bracket(W/2-.05,-.1,2.0,.3)
 place("board",0,0,W,.6)
def podium():
 """speaker's podium: a two-step timber platform with a railing, a carved lectern with an open scroll,
 blue banners on poles either side"""
 axis();W,D=2.6,1.8
 box(0,.15,.25,W,D,.5,pick(planks));box(0,-D/2+.15-.25,.12,W-.4,.5,.24,pick(planks))
 for x in [-W/2+.1,W/2-.1]:
  for y in [-D/2+.2,D/2+.1]:box(x,y,.25,.14,.14,.5,oak)
 for i in range(int(W/.22)):box(-W/2+.15+i*.22,-D/2+.16,.25,.16,.02,.44,pick(planks))
 for y in [D/2+.1]:
  box(0,y,1.0,W,.08,.08,oak)
  for i in range(7):box(-W/2+.1+i*(W-.2)/6,y,.75,.06,.06,.5,oak)
 for k in [-1,1]:box(k*(W/2-.05),.15,1.0,.08,D,.08,oak);box(k*(W/2-.05),-D/2+.2,.75,.08,.08,.5,oak)
 box(0,-.2,.95,.18,.18,.9,oak);box(0,-.24,1.45,.55,.4,.08,wood,0,-.35)
 box(0,-.28,1.5,.45,.3,.02,pick(paper));lines(0,-.29,1.55,.36,3,.06)
 crest(0,-.31,1.15,.12)
 for k in [-1,1]:
  box(k*(W/2+.15),.5,1.4,.08,.08,2.8,oak);finial(k*(W/2+.15),.5,2.8)
  box(k*(W/2+.15),.5,2.55,.6,.05,.05,iron);box(k*(W/2+.15),.45,2.0,.5,.02,1.0,blue_)
  two(blue_,(k*(W/2+.15)-.25,.44,1.5),(k*(W/2+.15)+.25,.44,1.5),(k*(W/2+.15),.44,1.3))
  gem(k*(W/2+.15),.43,2.15,.09,gold_)
 place("podium",0,.15,W,D,0.5)
def stocks():
 """the stocks: two posts on a sill, a split board with three holes and an iron hasp, a low bench behind"""
 axis();W=1.9
 box(0,0,.06,W+.3,.3,.12,oak)
 for k in [-1,1]:box(k*W/2,0,.6,.16,.16,1.1,oak);box(k*W/2,0,1.2,.22,.22,.08,wood)
 for z in [.5,.68]:box(0,0,z,W-.16,.12,.17,pick(planks))
 for x,r in [(-.55,.07),(-.35,.07),(.35,.12)] + [(.55,.07),(.75,.07)]:
  if abs(x)>W/2-.15:continue
  box(x,-.065,.59,r*1.6,.01,r*1.5,'2a1a14')
 box(0,-.07,.59,.06,.02,.12,iron);gem(0,-.09,.55,.03,iron)
 box(0,.45,.25,W*.8,.3,.06,pick(planks))
 for k in [-1,1]:box(k*W*.35,.45,.12,.08,.25,.24,oak)
 place("stocks",0,0,W+.2,.4)
def tax_desk():
 """tax collector's desk: a heavy table with a ledger, coin piles, an iron-bound strongbox, quill and ink,
 a stool, and a small sign board with the crest"""
 axis();W,D=1.7,.9
 box(0,0,.82,W,D,.08,wood);box(0,-D/2+.04,.7,W,.04,.18,oak)
 for x in [-W/2+.08,W/2-.08]:
  for y in [-D/2+.08,D/2-.08]:box(x,y,.39,.09,.09,.78,oak)
 box(0,0,.25,W-.2,D-.2,.04,oak)
 box(-.3,-.05,.88,.55,.38,.04,'7a2a20');box(-.3,-.06,.905,.5,.33,.01,pick(paper));lines(-.42,-.07,.91,.2,1);lines(-.18,-.07,.91,.2,1)
 for x,y,n in [(.15,-.2,6),(.28,-.12,4),(.22,.0,8)]:
  for i in range(n):cyl(x+rr(-.005,.005),y,.86+i*.012,.045,.011,gold_,10)
 box(.55,.18,.98,.42,.3,.28,'6b4a2c');box(.55,.18,1.14,.44,.32,.04,iron)
 for x in [.4,.7]:box(x,.18,.98,.03,.32,.3,iron)
 gem(.55,.02,1.0,.04,brass)
 cyl(.05,.25,.86,.04,.06,'2a2a3a',8);beam((.05,.25,.9),(.12,.28,1.15),.006,'efe6cf',3)
 cyl(0,.75,.24,.2,.06,oak,10);[box(.13*cos(a),.75+.13*sin(a),.11,.05,.05,.22,oak) for a in (0,2.1,4.2)]
 box(-W/2-.1,-.2,.6,.06,.06,1.2,oak);box(-W/2-.1,-.25,1.1,.5,.04,.36,pick(planks));crest(-W/2-.1,-.28,1.12,.1,red_)
 place("desk",0,0,W,D)
def sentry_box():
 """sentry box: a narrow timber booth open to the front, little tiled roof, a lantern, a spear leaning by the door,
 a painted stripe and a bench inside"""
 axis();W,D,H=1.2,1.0,2.3
 box(0,D/2-.04,H/2,W,.08,H,pick(planks))
 for k in [-1,1]:box(k*(W/2-.04),0,H/2,.08,D,H,pick(planks))
 for x in [-W/2,W/2]:
  for y in [-D/2,D/2]:box(x,y,H/2,.12,.12,H,oak)
 box(0,-D/2,H-.06,W+.1,.1,.12,oak);box(0,0,.05,W,D,.1,wood)
 for k in [-1,1]:box(k*(W/2+.005),0,1.1,.01,D-.1,.25,red_)
 axis(0,0,0);little_roof(W+.35,D+.4,H+.05,.6)
 box(0,D/2-.25,.45,W-.25,.35,.06,oak)
 beam((W/2+.18,-D/2-.05,0),(W/2+.3,-D/2-.1,2.3),.02,oak,5)
 face(steel_c,(W/2+.27,-D/2-.1,2.3),(W/2+.33,-D/2-.1,2.3),(W/2+.31,-D/2-.11,2.55))
 face(steel_c,(W/2+.33,-D/2-.1,2.3),(W/2+.27,-D/2-.1,2.3),(W/2+.31,-D/2-.11,2.55))
 lantern_bracket(-W/2-.02,-D/2+.1,1.8,.25)
 place("booth",0,0,W+.1,D+.1)
steel_c='a8b0b8'
def flagpole():
 """realm flagpole: a tall pole on a three-step stone base, a big blue flag with the gold wheel, rope cleat"""
 axis();grey_stone(True)
 for i,s in enumerate([1.6,1.15,.75]):st.ashlar(0,0,s,s,i*.3,(i+1)*.3)
 grey_stone(False);H=5.6
 cyl(0,0,.9+H/2,.07,H,oak,10,.6);gem(0,0,.9+H+.05,.09,gold_)
 fw,fh=2.4,1.45;top=.9+H-.15
 n=8
 for i in range(n):
  x0,x1=.07+i*fw/n,.07+(i+1)*fw/n
  y0,y1=.08*sin(i*.9),.08*sin((i+1)*.9)
  z0,z1=top-.04*i,top-.04*(i+1)
  for yy in [-.008,.008]:
   two(blue_,(x0,y0+yy,z0),(x1,y1+yy,z1),(x1,y1+yy,z1-fh),(x0,y0+yy,z0-fh))
 gem(.07+fw*.45,.08*sin(3.6)-.03,top-.15-fh/2,.2,gold_)
 for i in range(6):a=i*pi/3;box(.07+fw*.45+.28*cos(a),.08*sin(3.6)-.03,top-.15-fh/2+.28*sin(a),.07,.02,.07,gold_)
 beam((.09,0,top),(.09,-.02,1.2),.006,rope,3);box(.09,-.04,1.25,.04,.04,.12,iron)
 place("pole",0,0,1.6)
def boundary_stone():
 """boundary stone: a carved standing stone with the realm crest and engraved lines, moss and grass at its foot"""
 axis();grey_stone(True)
 st.ashlar(0,0,1.0,.7,0,.25)
 box(0,0,1.0,.7,.42,1.5,st.GREY[1]);box(0,0,1.8,.62,.36,.12,st.GREY[0])
 box(0,-.212,1.2,.5,.01,.5,st.GREY[3]);crest(0,-.22,1.32,.12,'6a7a8a');lines(0,-.215,.85,.4,3,.08,'5a6066')
 grey_stone(False)
 for i in range(8):a=i*tau/8;moss_tuft(.62*cos(a),.47*sin(a),0,.25)
 place("stone",0,0,1.0,.7)
def law_stele():
 """law stele: a tall engraved stone tablet on a stepped plinth, a rounded top with the crest, flowers at the foot"""
 axis();grey_stone(True)
 st.ashlar(0,0,1.8,1.0,0,.3);st.ashlar(0,0,1.4,.75,.3,.55)
 box(0,0,1.55,1.0,.3,2.0,st.GREY[2])
 n=10
 for i in range(n):
  a,b=i*pi/n,(i+1)*pi/n
  solid(*[[(.5*cos(a),y,2.55+.5*sin(a)),(.5*cos(b),y,2.55+.5*sin(b)),(0,y,2.55)] for y in [-.15,.15]],st.GREY[2])
 grey_stone(False)
 crest(0,-.16,2.6,.14,'7a5a2a');lines(0,-.155,2.25,.8,14,.1,'4a5058')
 flowers(-.6,-.35,.3,.5);flowers(.6,-.35,.3,.5)
 place("stele",0,0,1.8,1.0)
def throne_dais():
 """lord's seat: a carpeted three-step dais with a high-backed carved chair, a red canopy on four posts, banners"""
 axis();W,D=2.6,2.2
 for i,(w,d) in enumerate([(W,D),(W-.5,D-.4),(W-1.0,D-.8)]):box(0,.2*i,.1+i*.2,w,d,.2,pick(planks) if i==0 else oak)
 box(0,-.2,.22,.8,D+.2,.02,'8a2a2a')
 cz=.6;box(0,.5,cz+.3,.9,.7,.12,wood);box(0,.5,cz+.4,.8,.6,.08,red_)
 box(0,.82,cz+1.0,.9,.1,1.3,wood);box(0,.78,cz+1.1,.7,.02,1.0,red_);gem(0,.76,cz+1.7,.1,gold_);finial(-.4,.82,cz+1.65);finial(.4,.82,cz+1.65)
 for k in [-1,1]:box(k*.42,.5,cz+.55,.08,.7,.08,wood);box(k*.42,.2,cz+.25,.08,.08,.5,wood)
 for x in [-W/2+.15,W/2-.15]:
  for y in [-D/2+.2,D/2-.1]:box(x,y,1.6,.1,.1,3.0,oak)
 box(0,.05,3.1,W-.1,D-.1,.06,red_)
 for x in [-W/2+.1,W/2-.1]:box(x,.05,2.95,.02,D-.1,.3,red_)
 box(0,-D/2+.15,2.95,W-.1,.02,.3,red_)
 for i in range(9):gem(-W/2+.2+i*(W-.4)/8,-D/2+.14,2.78,.03,gold_)
 place("dais",0,.1,W,D)
PARTS={'proclamation-board':proclamation_board,'podium':podium,'stocks':stocks,'tax-desk':tax_desk,'sentry-box':sentry_box,
 'flagpole':flagpole,'boundary-stone':boundary_stone,'law-stele':law_stele,'throne-dais':throne_dais}
if __name__=='__main__':
 PART=sys.argv[1];assert PART in PARTS,'parts: '+' '.join(PARTS)
 R.seed(sum(map(ord,PART)));set_tiles(list(kit.HOTEL_RED),['c3592b','d06735','e17c41','813721']);PARTS[PART]();emit('gov-'+PART,'Governance · '+PART)
