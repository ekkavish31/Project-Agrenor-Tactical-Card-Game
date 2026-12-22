"""Trees and low plants at R18 density (the same recipe as ../upgrade.py flora()): python3 flora_r18.py <tree-… | plant-…>"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import trees
n=sys.argv[1];name=n.split('-',1)[1];sp=trees.SPECIES[name]
if sp.get('kind')=='conifer':sp['whorl']*=.87;sp['card']*=.89
elif sp.get('box'):sp['density']=int(sp['density']*1.32);sp['card']*=.90
elif 'card' in sp:sp['per_lobe']=int(sp.get('per_lobe',34)*1.35);sp['card']*=.90
mesh,site=trees.build(name);trees.emit(mesh,site,n,'/r18-atlas')
