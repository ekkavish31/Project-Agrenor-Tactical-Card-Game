from upgrade import *
def newhotel():
 q=subprocess.run(['python','builders/hotel-r18.py'],capture_output=True,text=True,timeout=240)
 if q.returncode:raise RuntimeError(q.stderr[-1000:])
 p=Path('Hotel-v5.glb');j,b=read(p)
 j['images'].append({'uri':'../r18-atlas/roughness.png'});j['textures'].append({'source':len(j['images'])-1})
 j['materials'][0]['pbrMetallicRoughness']['metallicRoughnessTexture']={'index':len(j['textures'])-1}
 write(p,j,b)
 return finalize('hotel-v5',p,'R18 landmark remodel: curved roofs, sculpted overlapping shingles, updated stone/wood geometry and master map')
def run(n):
 return newhotel() if n=='hotel-v5' else build(n)
q=Path('coverage.json');report=json.loads(q.read_text());old={r['id']:r for r in report}
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
 for r in pool.map(run,[n for n in names if n.startswith('building-') or n=='hotel-v5']):old[r['id']]=r;print(r,flush=True)
q.write_text(json.dumps(list(old.values()),indent=2))
