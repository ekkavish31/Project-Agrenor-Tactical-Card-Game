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
 'fernvale':dict(town='fernvale',seed=83,style='fernvale',w=7.6,d=8.4,eave=3.95,fl=2.7,slope=1.0,base='frame',upper='half',
  door_x=-.9,front_windows=[-.35],porch='gable',sign='bracket',chimney=(2.1,2.6,1.3,1.5,2),dormers=[-1.4],
  col=dict(wood='5c3622',oak='8c5530',dark='34201a'),tiles='a24c38 964635 ab5640 8e4231 a5513b 9a4a36 b05a40 8a4330'.split(),chim_c=['8c949b','98a0a6','a7adb1','838b93','b3b9bc'],
  shed=dict(kind='gable',w=5.6,d=4.4,y=-4.0,eave=3.2,slope=.45,bay=dict(w=3.0,eave=2.9,d=3.9,dy=.25,slope=.6),hx=3.0,posts=[9.25]),
  store=dict(w=2.2,y0=-3.3,y1=.9,eave=2.3),east_windows=[2.9],east_up=[2.4],ivy=False,
  plot=dict(w=19.6,d=19.6,fence='wall-fence-wood',surf='earth',gate='front'),
  yard=[('anvil',6.3,-1.5),('quench',4.6,-3.3),('bench',8.4,.2),('woodpile',11.0,.3),('grindstone',10.8,-2.9,1.5708),
   ('barrels',-3.3,-5.3),('keg',-2.2,-6.0),('tools',1.7,-5.0),('ingots',3.1,-5.5),('coal',8.6,-2.6)]),
}
# ---------------------------------------------------------------- one forge per town (20 Dec 2026)
# Each differs from Fernvale and from the others in colour (realm palette, docs/ART-DIRECTION-SETTLEMENTS-TH.md §3), structure
# (roof form, which side the shed is on, shed kind, wing), size, land plot (size, boundary, surface) and yard decoration,
# plus one signature piece. Snow stays a separate overlay layer (variety standard §9), never baked into the colours.
def sx(r):   # shed x range helper: east wall of the house + shed width
 return r['w']/2,r['w']/2+r['shed']['w']
GREY=['8c949b','98a0a6','a7adb1','838b93','b3b9bc']
RIVER=['8e8a80','9a968c','a8a398','847f75','b0aca2']
SAND=['8c8a72','98967e','a4a28a','84826a','aeac94']
def town(name,**k):
 r=dict(town=name,**k);RECIPES[name]=r;return r
# Brookmere · aldren forest village, a farrier's forge: long low house, eaves to the road, steep green tiles, two dormers,
# half-timber on a stone plinth, a lean-to shed with a single slope; hedge plot with a hitching post
town('brookmere',seed=211,style='fernvale-green',w=9.4,d=6.2,eave=3.1,slope=1.15,storeys=1,ridge='x',base='frame',upper='half',
 front_posts=[-4.25,-2.2,2.2,4.25],door_x=.6,front_windows=[-2.6,3.1],ground_windows=[],porch='hood',sign='bracket',
 dormers=[-2.4,2.6],chimney=(-2.6,1.2,1.0,1.0,2),east_windows=[],back_windows=[-2.6,0,2.6],back_door=None,west_windows=[0],
 col=dict(wood='4e3420',oak='7c5432',dark='2e1e14'),pal=dict(shut=('3e5a2c','4a6a33','557a3a','2e4422')),
 shed=dict(kind='mono',w=3.8,d=5.4,y=-2.9,eave=2.5,slope=.32,posts=[6.6,8.4]),ivy=True,
 plot=dict(w=20,d=16,fence='hedge',surf='meadow',gate='front'),
 yard=[('anvil',6.6,-1.0),('quench',7.9,-1.9),('horseshoe',10.2,-1.6),('horseshoe',10.2,1.2,3.1416),('street-hay-bales',11.0,-.2),
  ('woodpile',-6.1,.5,1.5708),('barrels',-3.4,-4.2),('tools',-1.3,-4.0),('trellis',3.3,-4.3)])
# Willowshore · aldren lake village: one storey, hipped blue-grey slate, white-washed boards on stone, a plank deck to the lake,
# shed with its gable to the front; picket fence and sand, the boat-smith's anchor and chain
town('willowshore',seed=223,style='harbor',w=7.2,d=6.4,eave=3.2,slope=.75,storeys=1,hip=True,base='board',door_x=-.9,
 front_windows=[1.9],porch='plain',sign='bracket',extras=[('deck',1.7)],chimney=(-1.8,1.6,.95,.9,1),east_windows=[1.6],
 back_windows=[-1.6,1.6],west_windows=[-1.4,1.4],col=dict(wood='4a3a2c',oak='7a6248',dark='2c241c'),
 pal=dict(board=['e4e2d6','dcdacc','ecebe2','d4d2c4'],trim='5c7c99',shut=('5c7c99','4e6a86','6a8aa6','3e566e')),
 shed=dict(kind='gable',w=4.6,d=4.6,y=-3.2,eave=3.0,slope=.55,hw=1.8,posts=[7.95],finial=False),
 plot=dict(w=17,d=17,fence='wall-fence-picket',surf='sand',gate='front'),
 yard=[('anvil',5.2,-1.6),('quench',6.6,-.6),('anchor',8.9,-2.6),('anchor',-4.8,1.8,1.5708),('barrels',-4.6,-1.4),('keg',3.1,-5.4),('ingots',6.6,1.9,1.5708)])
# Deepcairn · aldren mining village: squat all-stone forge, tall plinth, steep grey slate, huge stone chimney, the shed on the
# west (mirrored) with its ridge along the house; no fence, a gravel yard with the ore pile and the mine cart
town('deepcairn',seed=229,style='snow',tiles=['4a5260','566070','3e4552','5c6676','454c5a','505868'],w=6.6,d=7.4,eave=4.5,fl=2.6,slope=1.45,
 base='stone',upper='stone',gable_mat='stone',door_x=.4,front_windows=[-1.6],porch='hood',sign='bracket',chimney=(1.6,2.2,1.5,1.6,0),gable='none',
 gable_window=False,dormers=[],east_windows=[-1.6],east_up=[],back_windows=[-1.2],west_windows=[-1.9,1.9],mirror=True,
 col=dict(wood='3e2a1e',oak='6a4a32',dark='241812'),pal=dict(quoin=GREY,shut=('4a3a2c','5a4636','3e3024','2c2219')),chim_c=GREY,
 shed=dict(kind='gable',ridge='x',w=4.2,d=5.6,y=-3.4,eave=2.9,slope=.75,posts=[5.4,7.35],open_end=False),
 plot=dict(w=16,d=15,fence=None,surf='gravel',gate='front'),
 yard=[('anvil',5.0,-1.4),('quench',6.4,-2.6),('orepile',8.9,-.4),('kit-ore-cart',8.8,-3.2,1.5708),('coal',-4.6,-2.6),('coal',-4.4,-.4),('tools',2.0,-4.7)])
# Northgate · garrison town at the pass: long two-storey stone and half-timber armoury forge, eaves to the road, steep slate,
# arched door, armour and weapon racks for the garrison, royal blue banner; a stone-walled court with flagstones
town('northgate',seed=233,style='snow',tiles=['3e4552','4a5260','454c5a','566070','3a404c'],w=11.0,d=6.6,eave=4.6,fl=2.6,slope=1.35,ridge='x',
 base='stone',upper='half',front_posts=[],door_x=-2.6,front_windows=[-3.8,-1.2,1.4,3.9],ground_windows=[1.0,3.6],porch='arch',sign='board',
 dormers=[-2.6,1.2],chimney=(3.6,1.4,1.2,1.2,0),east_windows=[],east_up=[],back_windows=[-3.6,0,3.6],west_windows=[0],
 col=dict(wood='3a2a20',oak='6a4a34',dark='22180f'),pal=dict(quoin=GREY,shut=('3d5a86','34507a','4b6c94','2c4366'),sign='3d5a86',accent='3d5a86'),chim_c=GREY,
 shed=dict(kind='gable',w=4.4,d=5.2,y=-3.0,eave=3.1,slope=.55,posts=[9.75],bay=dict(w=2.6,eave=2.7,d=4.6,dy=.3,slope=.5)),
 plot=dict(w=24,d=17,fence='wall-stone-wall-low',surf='flag',gate='front'),
 yard=[('anvil',7.0,-1.2),('quench',8.4,-1.9),('armor',-1.2,-4.3),('armor',.3,-4.4),('weapons',2.7,-4.3),('weapons',-6.6,-.4,1.5708),
  ('banner',-4.4,-4.6),('ingots',11.6,.4),('coal',11.5,-2.6)])
# Thornwatch · the guild's forest camp: a small log forge, one storey, warm terracotta, the work shed a log lean-to on the west,
# a charcoal kiln smoking in the clearing; rail fence and bare earth
town('thornwatch',seed=239,style='fernvale',w=6.2,d=5.8,eave=2.7,slope=1.05,storeys=1,base='log',door_x=-.6,front_windows=[1.6],
 porch='hood',sign='bracket',chimney=(1.2,1.6,.9,.7,1),gable='king',east_windows=[0],back_windows=[0],back_door=None,west_windows=[-1.2,1.2],mirror=True,
 col=dict(wood='5a3a24',oak='8a5a34',dark='2e1e12'),pal=dict(shut=('6a4a2e','7a5636','5a3e26','3e2a1a')),
 shed=dict(kind='mono',w=3.6,d=4.8,y=-2.7,eave=2.3,slope=.3,back='log',posts=[5.0,6.75]),
 plot=dict(w=17,d=15,fence='wall-fence-rail',surf='earth',gate='front'),
 yard=[('anvil',4.6,-1.2),('quench',5.9,-2.3),('kiln',9.4,1.0),('woodpile',8.9,-2.6,1.5708),('woodpile',-4.4,.8,1.5708),('screen',-3.0,-4.4)])
# Lakenhold · the royal capital: a big stone smithy with a plaster upper floor, hipped blue slate, an arched door, a stone arcade
# in front of the work shed and a back wing; iron railing and brick paving, swords on display and the crown's blue banners
town('lakenhold',seed=241,style='slate-blue',w=9.2,d=8.2,eave=5.6,fl=3.0,slope=.75,hip=True,base='stone',upper='plaster',door_x=-1.4,
 front_windows=[-2.8,0,2.8],ground_windows=[1.8,3.4],porch='arch',sign='bracket',chimney=(2.6,2.4,1.2,.9,0),east_windows=[2.6],east_up=[-2.0,0,2.0],
 back_windows=[-3,-1,1,3],west_windows=[-2.4,0,2.4],col=dict(wood='4a3020',oak='7a5236',dark='2a1a12',wall='f4ead6'),
 pal=dict(quoin=['e4d4b4','d9c7a4','eadfc4','d2bf9b','c8b48f'],shut=('3d5a86','34507a','4b6c94','2c4366'),accent='3d5a86'),
 shed=dict(kind='gable',w=5.8,d=5.6,y=-3.9,eave=3.6,slope=.5,posts=[],arches=2),extras=[('arcade',)],
 store=dict(w=2.6,y0=-2.6,y1=2.8,eave=3.0,wall='stone'),
 plot=dict(w=22,d=20,fence='wall-fence-iron',surf='brick',gate='front'),
 yard=[('anvil',6.9,-1.6),('quench',8.4,-.6),('weapons',-3.6,-5.6),('armor',3.4,-5.6),('banner',-5.6,-5.2),('banner',11.4,-4.8),('bench',9.6,1.0,1.5708),('ingots',11.6,-1.4)])
# Haven · Palfren salt-port city: tall narrow white-washed warehouse forge, gable to the quay, steep blue-grey slate, a hoist beam
# and loading door in the gable, painted board sign; kerbed flagstones, anchors and chain for the ships
town('haven',seed=251,style='harbor',tiles=['4e5f70','56687a','465666','5e7082','4a5a6a'],w=6.2,d=9.6,eave=6.2,fl=3.0,slope=1.45,base='stone',upper='plaster',
 door_x=1.2,front_windows=[-1.4,1.6],ground_windows=[-1.6],porch='plain',sign='wall',gable='none',gable_window=False,extras=[('hoist',0)],
 chimney=(-1.6,3.0,1.0,.9,1),east_windows=[-3,0,3],east_up=[-3,-1,1,3],back_windows=[-1.4,1.4],west_windows=[-3,0,3],
 col=dict(wood='4a3a2c',oak='6e5440',dark='2a2018',wall='f1eee6'),pal=dict(quoin=['d8cba8','cfc1a0','e2d6b6','c6b894','dcd0ae'],shut=('5c7c99','4e6a86','6a8aa6','3e566e'),sign='5c7c99'),
 shed=dict(kind='mono',w=3.4,d=5.6,y=-4.6,eave=2.6,slope=.4,posts=[5.0,6.25]),
 plot=dict(w=15,d=19,fence=None,surf='flag',gate='front'),
 yard=[('anvil',4.4,-2.6),('quench',5.6,-1.2),('anchor',6.6,-6.4),('keg',-2.2,-5.9),('barrels',-3.6,-6.2),('ingots',5.4,1.8)])
# Nirasa · Nirtal lake city: painted green clapboard on a sandstone plinth, low muted-green roof with the eaves to the water, a plank
# deck along the front, a painted buoy for a sign; low stone edge, boardwalk
town('nirasa',seed=257,style='fernvale',tiles=['5e7a6e','6a8a7c','547064','72908a','587468'],w=9.6,d=6.0,eave=3.4,slope=.62,storeys=1,ridge='x',
 base='board',door_x=-1.4,front_windows=[-3.4,1.4,3.4],porch='plain',sign='none',extras=[('deck',1.9)],chimney=(3.2,1.0,.9,.8,1),
 dormers=[],east_windows=[0],back_windows=[-3,0,3],west_windows=[0],col=dict(wood='4a3a2a',oak='7a6248',dark='2a2218'),
 pal=dict(board=['6e9a8e','648f84','78a497','5d877c'],trim='e4e2d6',quoin=SAND,shut=('e4e2d6','dcdacc','ecebe2','c9a243')),
 shed=dict(kind='gable',w=4.4,d=4.6,y=-2.8,eave=3.1,slope=.4,posts=[9.05],finial=False),
 plot=dict(w=21,d=15,fence='wall-stone-wall-low',surf='boardwalk',gate='front'),
 yard=[('buoy',-5.6,-3.4),('anvil',6.6,-1.0),('quench',7.9,-2.0),('anchor',10.6,-3.6),('keg',-3.0,-4.6),('coal',11.0,.6)])
# Nolasa · Noluth caravan city: wide low honey-brick forge with a low hipped roof of honey tiles, an arched door, the work area
# under a striped canvas awning on posts; low brick wall, packed earth, the caravans' spare wheels and a trade-contract flag
town('nolasa',seed=263,style='fernvale',tiles=['c8955a','b9864e','d4a068','bf8a52','ca9a62','b07a46'],w=9.8,d=7.2,eave=3.5,slope=.5,storeys=1,hip=True,
 base='brick',door_x=-1.8,front_windows=[1.6,3.6],porch='arch',sign='bracket',chimney=(2.6,1.8,1.0,.8,1),east_windows=[-1.6,1.6],
 back_windows=[-3,0,3],west_windows=[-1.6,1.6],col=dict(wood='6a4a2e',oak='9a7048',dark='3e2a1a',wall='ede3cf'),
 pal=dict(quoin=['ede3cf','e2d6bc','f4ecdc','d8cbae'],shut=('b23a2a','d9822b','c0532e','8a2c20'),cloth='d9822b',flagc=['b23a2a','d9822b','7fa6c2']),
 shed=dict(kind='awning',w=5.0,d=5.6,y=-3.6,eave=2.9,posts=[7.4,9.75]),
 plot=dict(w=23,d=18,fence='wall-stone-wall-low',surf='earth',gate='front'),
 yard=[('anvil',7.4,-1.2),('quench',8.9,-.4),('wheels',-6.6,-.6,1.5708),('flag',-4.0,-5.0),('street-cart',12.6,-1.2,1.5708),('ingots',-1.0,-4.8),('barrels',3.6,-4.8)])
# Palasa · Urathal river city: red polished plaster over smooth river stone, a thick hipped roof of dark red-brown tiles, a water
# wheel on the west wall that works the bellows, a two-storey house on a plinth; hedge and river-stone yard
town('palasa',seed=269,style='fernvale',tiles=['6e3a2a','7a4230','62322a','824a34','5e3024'],w=8.2,d=7.8,eave=5.0,fl=2.8,slope=.8,hip=True,
 base='stone',upper='plaster',door_x=-1.0,front_windows=[-2.2,0,2.2],ground_windows=[2.2],porch='hood',sign='bracket',
 extras=[('waterwheel',.6,-1)],chimney=(2.2,2.0,1.0,.9,1),east_windows=[2.4],east_up=[-1.6,1.6],back_windows=[-2,2],west_windows=[2.6],
 col=dict(wood='5a3a22',oak='8a6040',dark='2e1e12',wall='c8735a'),pal=dict(quoin=RIVER,shut=('5e7a3a','4e6a2e','6e8a46','3e5426'),accent='5a2a3e'),
 shed=dict(kind='gable',w=4.8,d=5.0,y=-3.8,eave=3.2,slope=.6,posts=[8.75],hearth='brick'),
 plot=dict(w=20,d=18,fence='hedge',surf='river',gate='front'),
 yard=[('anvil',5.8,-1.6),('quench',7.3,-.6),('grindstone',7.8,-3.3,1.5708),('barrels',-3.4,-5.0),('tools',1.6,-4.9),('woodpile',9.6,.6)])
# Vinehollow · Urathal temple village among the vines: a small one-storey red-plaster forge under a straw-coloured roof, the shed
# on the west; the smith makes barrel hoops for the wine; vine trellis and a wooden fence round a grass plot
town('vinehollow',seed=271,style='fernvale',tiles=['c9a55a','bf9a50','d4b066','b8924a','ccaa60'],w=6.4,d=7.0,eave=2.9,slope=1.3,storeys=1,base='stone',
 door_x=.8,front_windows=[-1.6],porch='hood',sign='bracket',gable='cross',chimney=(-1.6,2.2,.9,.9,1),east_windows=[-1.8,1.8],
 back_windows=[0],west_windows=[-1.8,1.8],mirror=True,col=dict(wood='6b4a2e',oak='9a6a40',dark='3a2616',wall='b8644a'),
 pal=dict(quoin=RIVER,shut=('5e7a3a','4e6a2e','6e8a46','3e5426'),accent='5a2a3e'),
 shed=dict(kind='mono',w=3.4,d=5.2,y=-3.3,eave=2.4,slope=.32,posts=[5.0,6.45],hearth='brick'),
 plot=dict(w=17,d=17,fence='wall-fence-wood',surf='grass',gate='front'),
 yard=[('anvil',4.6,-1.0),('quench',5.8,-2.4),('hoops',8.4,-.6,1.5708),('trellis',-3.8,-4.6),('trellis',-6.0,-1.4,1.5708),('barrels',2.4,-4.8),('keg',8.4,-3.4)])
# Nulasa · Nuleth northern city (enemy realm): cold granite ground floor, a log upper floor with notched corners, a very steep dark
# slate roof, an enclosed porch against the wind with a carved wall sign, a log wind screen; the war smith Brann's weapon racks
# and the dark red banner; a palisade round a flagstone court
town('nulasa',seed=277,style='snow',tiles=['3e444c','464c56','363c44','4e545e','3a4048'],w=7.6,d=7.8,eave=4.6,fl=2.6,slope=1.7,base='stone',upper='log',gable_mat='plank',
 door_x=0,front_windows=[-2.2,2.2],porch='closed',sign='wall',gable='none',gable_window=False,extras=[('windbreak',)],chimney=(2.0,2.4,1.2,1.2,0),
 east_windows=[-2.0],east_up=[],back_windows=[-1.8,1.8],west_windows=[-1.8,1.8],col=dict(wood='4a3426',oak='6e5038',dark='241a12'),
 pal=dict(quoin=GREY,shut=('7a2430','6a1e28','8a2c38','4a1418'),sign='7a2430',accent='7a2430'),chim_c=GREY,
 shed=dict(kind='gable',ridge='x',w=4.6,d=5.4,y=-3.7,eave=3.0,slope=.8,back='log',posts=[6.0,8.25],open_end=False),
 plot=dict(w=19,d=18,fence='wall-palisade',surf='flag',gate='front'),
 yard=[('anvil',6.0,-1.2),('quench',7.4,-2.3),('weapons',-5.0,-1.0,1.5708),('weapons',-5.0,1.6,1.5708),('banner',-3.4,-5.2),('banner',3.4,-5.2),('screen',10.2,-1.6,1.5708),('coal',9.6,.8)])
