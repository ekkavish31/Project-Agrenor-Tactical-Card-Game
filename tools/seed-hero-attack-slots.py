#!/usr/bin/env python3
"""v98.1207 · puts the hero's weapon-attack sets into the Asset Studio manifest as real Animation-Editor slots (heroVariants.male.studioPoses.<slash|thrust|thrust2>.SW, SE = mirror of SW),
   so they show up (filled) in A.Studio › Animation Editor and in 📐 เรียงท่า / ⚖ Scale Lineup like every other pose. Idempotent: running it again replaces the same entries. Writes data/asset-manifest.json AND js/asset-manifest.js.
   The pictures are assets/characters/hero-male/attack/<set>-<1..4>.webp (tools/build-hero-attack.py).   python3 tools/seed-hero-attack-slots.py """
import json, re, os, datetime
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
J, JS = 'data/asset-manifest.json', 'js/asset-manifest.js'   # the studio's source of truth (data/…json) + the generated game copy (js/…js), same as tools/register-hero-looks.py
M = json.load(open(J, encoding='utf-8')); head = open(JS, encoding='utf-8').read().split('window.ASSET_MANIFEST=')[0]
SETS = {'slash': 'ฟัน', 'thrust': 'แทงมือเดียว', 'thrust2': 'แทงสองมือ'}
MS = {'slash': [90, 120, 110, 160], 'thrust': [90, 120, 90, 180], 'thrust2': [90, 120, 90, 180]}
now = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%S.000Z')
V = M['heroVariants']['male']; V.setdefault('studioPoses', {}); V.setdefault('studioPoseMirrors', {})
M['assets'] = [a for a in M['assets'] if not re.match(r'^studio-hero-sw-(slash|thrust|thrust2)-seed-', a['id'])]
for pose in SETS:
    frames = []
    for i in range(1, 5):
        file = 'assets/characters/hero-male/attack/%s-%d.webp' % (pose, i); aid = 'studio-hero-sw-%s-seed-%d' % (pose, i)
        assert os.path.exists(file), file
        M['assets'].append({'id': aid, 'file': file, 'category': 'tactics-hero', 'status': 'final', 'size': [384, 384], 'transparent': True, 'view': 'SW', 'pose': pose, 'frame': i, 'frames': 4, 'ms': MS[pose][i - 1], 'pivot': [.5, .9375], 'studioImportedPose': True, 'studioOwner': {'id': 'hero', 'name': 'ตัวหลัก · Hero', 'group': 'characters'}, 'artRevision': 'seed'})
        frames.append({'assetId': aid, 'src': file, 'ms': MS[pose][i - 1]})
    V['studioPoses'][pose] = {'SW': {'version': 1, 'canvas': [384, 384], 'anchor': [.5, .9375], 'loop': False, 'createdAt': now, 'frames': frames}}
    V['studioPoseMirrors'][pose] = {'SE': 'SW'}
json.dump(M, open(J, 'w', encoding='utf-8'), ensure_ascii=False, indent=1); open(J, 'a').write('\n')
open(JS, 'w', encoding='utf-8').write(head + 'window.ASSET_MANIFEST=' + json.dumps(M, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('seeded', list(SETS), 'assets now', len(M['assets']))
