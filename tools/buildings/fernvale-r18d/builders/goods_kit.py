"""Shared by the street goods of every realm outside Talchor (goods_pal, goods_nul, goods_nir, goods_nol, goods_ura): awnings, jars, cloth rolls, lamp heads."""
from town_kit import *
def stripes(x0,x1,y0,z0,y1,z1,cols,drop=.24):
 """a striped canvas as solid strips from (y0,z0) at the front to (y1,z1) at the back, with a hanging hem"""
 n=max(4,round((x1-x0)/.42));w=(x1-x0)/n
 for i in range(n):
  a,b=x0+i*w,x0+(i+1)*w;c=cols[i%len(cols)];S=lambda t:(y0+(y1-y0)*t,z0+(z1-z0)*t-.10*sin(pi*t))
  for t,u in ((0,.34),(.34,.67),(.67,1)):
   (p,q),(r,s)=S(t),S(u);solid([(a,p,q-.05),(b,p,q-.05),(b,r,s-.05),(a,r,s-.05)],[(a,p,q),(b,p,q),(b,r,s),(a,r,s)],c)
  box((a+b)/2,y0,z0-drop/2,w-.01,.06,drop,c);disc((a+b)/2,z0-drop,w*.46,c,y0,.06)
def jar(x,y,z,r,h,c,lid='c9a878'):turned(FLAT(x,y,z),[(0,0),(.70*r,0),(r,h*.30),(.98*r,h*.58),(.55*r,h*.82),(.62*r,h*.90)],c,14);turned(FLAT(x,y,z+h*.88),[(.66*r,0),(.62*r,h*.10),(0,h*.14)],lid,14)
def roll(x,y,z,r,L,c,core='c9a878'):
 """a roll of cloth lying along y"""
 turned(lambda u,v,h:(x+u,y+L/2-h,z+v),[(0,0),(r,0),(r*1.03,L*.5),(r,L),(0,L)],c,14);turned(lambda u,v,h:(x+u,y+L/2+.05-h,z+v),[(0,0),(.05,0),(.05,L+.1),(0,L+.1)],core,8)
def lamphead(x,y,z,s=1.):
 turned(FLAT(x,y,z),[(0,0),(.17*s,0),(.13*s,.06*s)],IRON,8);turned(FLAT(x,y,z+.05*s),[(.13*s,0),(.17*s,.30*s),(0,.30*s)],LIT,8)
 for i in range(4):a=i*pi/2+pi/4;bar([(x+.14*s*cos(a),y+.14*s*sin(a),z+.04*s),(x+.18*s*cos(a),y+.18*s*sin(a),z+.36*s)],.03,.03,IRON)
 turned(FLAT(x,y,z+.35*s),[(.25*s,0),(.12*s,.14*s),(.05*s,.20*s),(.06*s,.26*s),(0,.30*s)],IRON,8);lamps.append(pt(x,y,z+.2*s))
def legs(pts,z,t,c):
 for x,y in pts:box(x,y,z/2,t,t,z,pick(c))
def heap(x,y,z,r,h,c,n=16):turned(FLAT(x,y,z),[(r,0),(r*.72,h*.42),(r*.34,h*.80),(0,h)],c,n)
def openbag(x,y,z,s,c,fill=None):
 turned(FLAT(x,y,z),[(0,0),(.27*s,.02),(.32*s,.28*s),(.27*s,.46*s),(.30*s,.52*s),(.24*s,.50*s),(0,.46*s)],c,12)
 if fill:heap(x,y,z+.44*s,.24*s,.18*s,fill,12)
