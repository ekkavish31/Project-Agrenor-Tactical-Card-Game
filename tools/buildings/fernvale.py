"""Fernvale landmarks that only Fernvale has (17 Dec 2026), from the village illustration assets/v03/village-map.webp:
  hall   the grand hall at the top of the square: stone and half-timber nave with a steep red roof and dormers,
         two square back towers with tall pyramid spires, blue banners either side of the arched door, broad stairs
  python3 <repo>/tools/buildings/fernvale.py <part>   → Fernvale-<part>.glb (+ .site.json), run in the skill's work folder
The Fernvale inn and the blue chapel are kit recipes (kit.py: fernvale-inn, chapel-blue).
Frame: Z up, the map camera sees the −y side (lower left) and the +x side (lower right)."""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import kit
from kit import *
import street as st
from towns3 import hip_roof
def hall():
 axis()
 MX,MY=8.6,11.0
 r=dict(seed=251,style='fernvale',storeys=2,w=MX,d=MY,eave=6.2,slope=1.45,jetty=.25,base='stone',upper='half',flare=None,posts=False,banner=False,
  entry='arch-hood',door_x=0,front_windows=[-2.4,2.4],shop=None,side_door=None,east_windows=[-3.0,0,3.0],dormers=[(1,-2.6),(1,0),(1,2.6)],
  awnings=[],chimney=(2.6,3.2,'stone',1.2),yard='home',trailing=False,cross=[(1,0,3.2)])
 kit.building(r)
 TW,TH=3.3,10.2
 for sx in [-1,1]:
  tx,ty=sx*(MX/2+TW/2-.6),MY/2-TW/2+.6;axis()
  wallbox(tx,ty,TH/2,TW,TW,TH,rock[2],.7);place("wall",tx,ty,TW+.3,TW+.3)
  for fr in [(tx,ty-TW/2,0),(tx+TW/2,ty,1),(tx,ty+TW/2,2),(tx-TW/2,ty,3)]:
   axis(*fr)
   for k in [-1,1]:
    for i in range(int(TH/.36)):box(k*TW/2,-.06,.18+i*.36,.4 if i%2 else .26,.32,.34,pick(rock))
   for z in [2.4,5.2,8.2]:win(0,-.12,z,.5,False,'lead')
   box(0,-.1,TH-.5,TW+.1,.2,.22,rock[1])
  axis();box(tx,ty,TH+.1,TW+.5,TW+.5,.28,rock[1])
  hip_roof(tx,ty,TH+.25,TW+.7,TW+.7,4.4,red)
  cyl(tx,ty,TH+4.85,.07,.7,iron,6);gem(tx,ty,TH+5.3,.16,gold)
 # blue banners either side of the door, on the front wall
 axis()
 for x in [-1.9,1.9]:st.banner_cloth(x,-MY/2-.34,4.5,.9,2.4,'2f4f8a')
 # broad stairs down to the square, stone cheeks with lamps
 for i in range(5):box(0,-MY/2-.5-i*.36,.42-i*.085,4.6+i*.5,.38,.18,pick(rock))
 for k in [-1,1]:box(k*2.9,-MY/2-1.2,.5,.42,1.9,1.0,rock[1]);lamp(k*2.9,-MY/2-2.0,1.2)
 for k in [-1,1]:flowers(k*3.6,-MY/2-.35,.2,1.2)
PARTS={'hall':hall}
if __name__=='__main__':
 name=sys.argv[1];R.seed(hash(name)%997);PARTS[name]();emit('Fernvale-'+name,'Fernvale landmark · '+name)
