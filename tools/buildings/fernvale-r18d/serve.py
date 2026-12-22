from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
class Handler(SimpleHTTPRequestHandler):
 def translate_path(self, path):
  name=path.split('?')[0][1:]
  if name.startswith('models/') or name.startswith('r18-atlas/'):return os.path.abspath(name)
  if name=='Hero-house.glb':return os.path.abspath('models/building-house-hero-a.glb')
  if name=='Hero-house.site.json':return os.path.abspath('models/building-house-hero-a.site.json')
  if name=='.pilot-foliage-r7.png':return os.path.abspath('r18-atlas/foliage.png')
  if name in ('layout.json','pilot.html','Hero-house.glb','Hero-house.site.json','garden.mjs','Fernvale-R17-garden.glb','check.html'):return os.path.abspath(name)
  if name=='Fernvale-R15.glb':return os.path.abspath('../r15/'+name)
  if name=='Fernvale-R13.glb':return os.path.abspath('../r13/'+name)
  if name in ('.pilot-cottage-r6.glb','.pilot-foliage-r7.png'):return os.path.abspath('../fernvale-r12-handoff/'+name)
  return super().translate_path(path)
 def __init__(self,*args,**kwargs): super().__init__(*args,directory='../fixfern',**kwargs)
ThreadingHTTPServer(('127.0.0.1',8767),Handler).serve_forever()
