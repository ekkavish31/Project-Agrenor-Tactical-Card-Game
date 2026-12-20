"""Forge recipes (tools/buildings/forge.py): Fernvale's forge from assets/village-town/forge.webp, then one forge per town.
Builder frame: Z up, front (door) = −y, east = +x; the work shed stands on the east side (mirror=True puts it on the west).
Recipe keys: w d eave slope storeys fl (house) · base upper (wall kinds: frame stone plaster timber log brick board / half
plaster stone log board brick) · ridge 'y'|'x' · hip=<rise> · porch gable|hood|closed|arch|plain · door_x · windows ·
sign bracket|board|wall · chimney (x, y, width, above ridge, pots) · dormers · shed dict(kind gable|mono|awning, w, d, y,
eave, slope, bay, back, hearth, posts) · store (west lean-to) · extras [(name, args…)] · style (kit.STYLES tiles) · col
(timber / plaster colours) · pal (shutters, quoins, bricks, boards, sign, cloth, accent) · plot · yard [(prop, x, y, rot)]."""
HX_FV,HY_FV=7.0,8.4
RECIPES={
 # Fernvale (aldren village) · the painting
 'fernvale':dict(town='fernvale',seed=83,style='fernvale',w=7.6,d=8.4,eave=4.1,fl=2.7,slope=1.25,base='frame',upper='half',
  door_x=-.9,front_windows=[-.35],porch='gable',sign='bracket',chimney=(2.1,2.6,1.3,1.5,2),dormers=[-1.4],
  col=dict(wood='5c3622',oak='8c5530',dark='34201a'),tiles='a24c38 964635 ab5640 8e4231 a5513b 9a4a36 b05a40 8a4330'.split(),chim_c=['9a948a','8c867c','a8a296','928a7e','b0aa9e'],
  shed=dict(kind='gable',w=4.8,d=5.0,y=-4.0,eave=3.3,slope=.5,bay=dict(w=3.4,eave=3.0,d=4.4,dy=.25,slope=.6),hx=2.5),
  store=dict(w=2.2,y0=-3.3,y1=.9,eave=2.3),east_windows=[2.9],east_up=[2.4],ivy=False,
  plot=dict(w=19.6,d=19.6,fence='wall-fence-wood',surf='earth',gate='front'),
  yard=[('anvil',5.7,-1.7),('quench',7.2,-1.0),('bench',8.0,-1.1,1.5708),('woodpile',10.3,.4),('grindstone',10.3,-2.9,1.5708),
   ('barrels',-3.3,-5.3),('keg',-2.2,-6.0),('tools',1.7,-5.0),('ingots',3.1,-5.5),('coal',4.7,-.2)]),
}
