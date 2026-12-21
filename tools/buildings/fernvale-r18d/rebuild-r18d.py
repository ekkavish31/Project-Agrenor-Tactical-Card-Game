"""Rebuild the eight revised architecture/secondary-roof GLBs, keep R18C's other models.
Requires the provided builders, atlas files and adjacent compatible game checkout ../fixfern.
Compile ao.so with g++ -O3 -shared -fPIC builders/ao.cpp -o ao.so if not present.
Run this file from the unpacked R18D root.
"""
import json,os,subprocess
from pathlib import Path
from upgrade import finalize
subprocess.run(['python','buildings-final.py'],check=True,env={**os.environ,'OMP_NUM_THREADS':'1'})
for name,script,arg in [('hero-woodshed','hero_house','woodshed'),('garden-chicken-coop','garden','chicken-coop')]:
 subprocess.run(['python','builders/'+script+'.py',arg],check=True,env={**os.environ,'AGRENOR_ATLAS':'/r18-atlas','OMP_NUM_THREADS':'1'})
 finalize(name,Path(name+'.glb'),'R18D secondary curved roof')
subprocess.run(['python','validate-r18d.py'],check=True)
