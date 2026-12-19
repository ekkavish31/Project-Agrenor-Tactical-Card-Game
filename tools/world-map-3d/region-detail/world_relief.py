# Run from the repo root:  python3 tools/world-map-3d/region-detail/world_relief.py   (writes $WORK, default /tmp/wmt)
# Rebuilds the v4.7 world relief (mkrelief.py part 1) from docs/lore/maps/world-wide.webp and the Nor'Chorthal 1.15 km grid (part 2), then saves the masks region_detail.py needs.
import os,sys; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,os.path.dirname(HERE))
WORK=os.environ.get('WORK','/tmp/wmt'); os.makedirs(WORK,exist_ok=True); os.makedirs('/tmp/wm/ph',exist_ok=True)
src=open(os.path.join(os.path.dirname(HERE),'mkrelief.py')).read().split('\n')

exec('\n'.join(l for l in src[:77]+src[85:100] if not l.startswith('sys.path.insert')))
for k,v in dict(w_sea=sea,w_inw=inw,w_base=base,w_h=h,w_mnt=mnt).items(): np.save(os.path.join(WORK,k+'.npy'),v)
