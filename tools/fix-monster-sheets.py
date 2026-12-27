#!/usr/bin/env python3
"""v98.1687 · Repair monster animation sheets that were cut between two frames.

Some sheets in assets/enemies/animations were sliced a little too early: the end of a wing, a tail or a
splash of one frame sits at the edge of the next frame. This puts each piece back on its own frame, on
wider frames (same height and same centre, so size and pivot stay as they were).

  python3 tools/fix-monster-sheets.py          repair (a sheet that is already wide is skipped)
Writes the pictures and their size / frameSize in data/asset-manifest.json and js/asset-manifest.js (then run tools/build-play-manifest.cjs)."""
import json, os
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
DIR = 'assets/enemies/animations/'
PAD = 96
# sheet: [(frame that lost the piece, frame that holds it)]
JOBS = {
    'bat/se-walk': [(0, 1), (1, 2)], 'bat/ne-walk': [(0, 1), (1, 2)], 'bat/ne-windup': [(0, 1)],
    'bat/se-strike': [(0, 1)], 'bat/ne-strike': [(0, 1)],
    'slime/se-strike': [(0, 1)], 'slime/ne-strike': [(0, 1)], 'slime/ne-down': [(0, 1)],
    'kobold/ne-down': [(0, 1)], 'wolf/se-down': [(1, 0)],
}


def JS(data):
    return json.dumps(data, ensure_ascii=False, separators=(',', ':'))


def edge_piece(frame, right):
    """The parts that touch the first used column at the left (or last at the right): mask and column range."""
    labels, _ = ndimage.label(frame[..., 3] > 0, structure=np.ones((3, 3)))
    used = np.where((frame[..., 3] > 40).any(0))[0]
    edge = used[-1] if right else used[0]
    mask = np.isin(labels, np.unique(labels[:, edge][frame[:, edge, 3] > 40]))
    cols = np.where(mask.any(0))[0]
    return mask, cols[0], cols[-1] + 1


def repair(name, pairs, count):
    path = os.path.join(ROOT, DIR, name + '.webp')
    sheet = np.asarray(Image.open(path).convert('RGBA'))
    h, w = sheet.shape[0], sheet.shape[1] // count
    if w > h * 1.1:
        return None
    frames = [sheet[:, i * w:(i + 1) * w].copy() for i in range(count)]
    wide = [np.zeros((h, w + 2 * PAD, 4), np.uint8) for _ in frames]
    moves = []
    for lost, holder in pairs:
        mask, a, b = edge_piece(frames[holder], right=holder < lost)
        if mask.sum() > .4 * (frames[holder][..., 3] > 0).sum():
            raise SystemExit(f'{name}: the piece in frame {holder} is joined to the body')
        piece = frames[holder][:, a:b].copy()
        piece[~mask[:, a:b]] = 0
        moves.append((lost, holder, piece))
        frames[holder][mask] = 0
    for f, out in zip(frames, wide):
        out[:, PAD:PAD + w] = f
    for lost, holder, piece in moves:
        used = np.where((frames[lost][..., 3] > 40).any(0))[0]
        x = PAD + (used[-1] + 1 if holder > lost else used[0] - piece.shape[1])
        spot = wide[lost][:, x:x + piece.shape[1]]
        spot[piece[..., 3] > 0] = piece[piece[..., 3] > 0]
    Image.fromarray(np.concatenate(wide, 1)).save(path, quality=92, method=6)
    return [(w + 2 * PAD) * count, h], [w + 2 * PAD, h]


def snow_attacks(manifest):
    """The snow kobold's attack and guard figures touch each other on v32/snow-fixed: cut them apart into one clean sheet."""
    new = DIR + 'snowKobold/attacks.webp'
    if os.path.exists(os.path.join(ROOT, new)):
        return 'done before'
    sheet = np.asarray(Image.open(os.path.join(ROOT, DIR, 'v32/snow-fixed.webp')).convert('RGBA')).copy()
    sheet[1108, 368:386, 3] = 0   # the tip of the pick rests on the next figure's tail
    labels, count = ndimage.label(sheet[..., 3] > 40)
    boxes = ndimage.find_objects(labels)
    # old left edge, width, height, pivot x and drawn height of the frame -> a point on the body of the figure
    cells = [('se', 23, 360, 257, .3632, .788, (150, 480), ('strike', 'cast')), ('se', 356, 264, 260, .3987, .7971, (480, 480), ('guard',)),
             ('ne', 14, 599, 263, .2333, .8063, (150, 1090), ('strike', 'cast')), ('ne', 14, 599, 263, .7467, .8063, (470, 1090), ('guard',))]
    w, h = 384, 288
    out = np.zeros((h, w * len(cells), 4), np.uint8)
    extra = {}   # first frames (standing, pick raised), copied below the attack row
    for i, (view, left, width, height, pivot, drawn, (px, py), poses) in enumerate(cells):
        near = labels[py - 15:py + 15, px - 15:px + 15]
        name = np.bincount(near[near > 0]).argmax()
        ys, xs = boxes[name - 1]
        ys, xs = slice(ys.start - 1, ys.stop + 1), slice(xs.start - 1, xs.stop + 1)
        mask = ndimage.binary_dilation(labels[ys, xs] == name)
        fig = sheet[ys, xs] * mask[..., None]
        fh, fw = fig.shape[:2]
        out[h - fh - 4:h - 4, i * w + (w - fw) // 2:i * w + (w - fw) // 2 + fw] = fig
        foot = left + pivot * width - xs.start + (w - fw) // 2
        for pose in poses:
            a = next(a for a in manifest['assets'] if a['id'] == f'enemy-anim-snowKobold-{view}-{pose}')
            an = a['animation']
            first = an['regions'][0]
            if (view, pose == 'guard') not in extra:
                extra[view, pose == 'guard'] = (len(extra), sheet[first[1]:first[1] + first[3], first[0]:first[0] + first[2]])
            n = extra[view, pose == 'guard'][0]
            an['regions'] = [[n * w, h, first[2], first[3]], [i * w, 0, w, h]]
            an['pivots'][1] = [round(foot / w, 4), round((h - 5) / h, 4)]
            an['renderHeights'][1] = round(drawn / height * h, 4)
            an.pop('indices', None)
            a.update(file=new, size=[w * 4, h * 2 + 64])
    low = np.zeros((h + 64, w * 4, 4), np.uint8)
    for n, pic in extra.values():
        parts, _ = ndimage.label(pic[..., 3] > 0)
        pic = pic * (parts == np.bincount(parts[parts > 0]).argmax())[..., None]   # without the tip of a neighbour's pick
        low[:pic.shape[0], n * w:n * w + pic.shape[1]] = pic
    os.makedirs(os.path.dirname(os.path.join(ROOT, new)), exist_ok=True)
    Image.fromarray(np.concatenate([out, low])).save(os.path.join(ROOT, new), quality=92, method=6)
    return 'written'


def main():
    mf = os.path.join(ROOT, 'data/asset-manifest.json')
    manifest = json.load(open(mf, encoding='utf8'))
    for name, pairs in JOBS.items():
        entries = [a for a in manifest['assets'] if a.get('file') == DIR + name + '.webp']
        done = repair(name, pairs, entries[0]['animation']['columns'])
        print(name, done or 'already wide')
        for a in entries if done else []:
            a['size'], a['frameSize'] = done
    print('snowKobold', snow_attacks(manifest))
    json.dump(manifest, open(mf, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    js = os.path.join(ROOT, 'js/asset-manifest.js')
    head = open(js, encoding='utf8').read().split('window.ASSET_MANIFEST=')[0]
    open(js, 'w', encoding='utf8').write(head + 'window.ASSET_MANIFEST=' + JS(manifest) + ';\n')


if __name__ == '__main__':
    main()
