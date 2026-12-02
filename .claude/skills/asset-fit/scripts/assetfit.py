#!/usr/bin/env python3
"""Asset fit tools for Project A (TODO 48.15 step 1) — see ../SKILL.md and docs/ASSET-FIT-METHOD-TH.md.

  python3 assetfit.py grid  <picture> <out.png>                      picture at 800 px wide with a labelled grid (pick points here)
  python3 assetfit.py crop  <picture> <out.png> x0 y0 x1 y1         zoom in ORIGINAL pixel coordinates (refine a point)
  python3 assetfit.py edge  <picture> x0 x1                          lowest opaque pixel per column (snap a base point)
  python3 assetfit.py review <spec.json> <out-prefix>               review sheet (<out>.png) + proposal data (<out>.json) + BAKED picture (docs/asset-fit/baked/)
  python3 assetfit.py register <spec.json> <out.json> <batch> <status>   put the pieces in docs/asset-fit/registry.json with an id (AF-###) · status: proposed (waiting for the creator) | ready (checked by the creator, ready to use)
  python3 assetfit.py status <AF-id|art-path> <proposed|ready|in-game>  change one piece's status after the creator's check

Spec (points in ORIGINAL picture pixels; the "800 px grid" values must be divided by the scale `grid` prints):
  {"batch": "3", "items": [{
     "no": 1, "name": "...", "src": "assets/...webp", "art": "img:assets/...webp",
     "L": [x,y], "M": [x,y], "R": [x,y],          base fit: left · front corner · right (main body, see method §2)
     "ground": [[x,y],...],                         optional: ground-contact points for the frames when they differ from L/M/R
     "mode": "split" | "affine",                    split = two-side shear (default) · affine = whole-picture fit (round parts)
     "front": [[x,y],...] | [[[x,y],...],...], "depth": 1.5,   optional depth push: polygon(s) of the face that stays · factor (cap 1.5)
     "holes": [[[x,y],...]],                        optional: openings in that face (an arch) — what is seen through them is behind
     "size": {"what": "...", "frac": 0.21, "target": 1.0},   a feature of height frac × picture width must be target × hero high
     "kind": "building" | "prop" | "deco",         building (default) = entrance dots · prop / deco (benches, crates, wagons, ornaments) = never an entrance
     "enter": [[x, y, "+v" | "through"]],           door x on the left base line → entrance in front (through = both sides)
     "passage": [x0, x1],                           optional: walk-through opening along the front base (red frame leaves it open)
     "now": 440, "note": "..."}]}
Repo root is found from this file's location. Needs Pillow + numpy."""
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..', '..'))
S = 45                                   # sub-map cell: project(u,v) x = (u-v)*S, y = (u+v)*S/2  (village-place.html)
HERO = 93.6 * .96 * (90 / 56)            # sub-map hero reference px (AssetSize 'place', MapScale inside = 1)
ANCHOR_Y = .92                           # img: pictures are drawn with the anchor at 92 % of their height (drawArt0)

def font(size, bold=False):
    for f in (f'/usr/share/fonts/opentype/tlwg/Loma{"-Bold" if bold else ""}.otf', '/usr/share/fonts/truetype/tlwg/Loma.ttf'):
        if os.path.exists(f): return ImageFont.truetype(f, size)
    return ImageFont.load_default()

def path(p): return p if os.path.isabs(p) else os.path.join(ROOT, p)

# ---------------- point picking helpers ----------------
def grid(src, out):
    im = Image.open(path(src)).convert('RGBA'); W, H = im.size; s = 800 / W; im = im.resize((800, int(H * s)))
    bg = Image.new('RGBA', im.size, (40, 60, 50, 255)); bg.alpha_composite(im); d = ImageDraw.Draw(bg)
    for x in range(0, 800, 50): d.line([(x, 0), (x, bg.height)], fill=(255, 255, 255, 90 if x % 100 else 160)); d.text((x + 2, 2), str(x), fill=(255, 255, 0))
    for y in range(0, bg.height, 50): d.line([(0, y), (800, y)], fill=(255, 255, 255, 90 if y % 100 else 160)); d.text((2, y + 2), str(y), fill=(255, 255, 0))
    bg.convert('RGB').save(out); print(f'{W}x{H} · grid scale {s:.5f} (original = grid ÷ scale)')

def crop(src, out, x0, y0, x1, y1):
    im = Image.open(path(src)).convert('RGBA').crop((x0, y0, x1, y1)); k = 900 / (x1 - x0); im = im.resize((900, int((y1 - y0) * k)))
    bg = Image.new('RGBA', im.size, (40, 60, 50, 255)); bg.alpha_composite(im); d = ImageDraw.Draw(bg); st = 20 if (x1 - x0) < 500 else 50
    for X in range(-(-x0 // st) * st, x1, st):
        sx = (X - x0) * k; d.line([(sx, 0), (sx, bg.height)], fill=(255, 255, 255, 70 if X % (st * 5) else 170))
        if X % (st * 5) == 0: d.text((sx + 2, 2), str(X), fill=(255, 255, 0))
    for Y in range(-(-y0 // st) * st, y1, st):
        sy = (Y - y0) * k; d.line([(0, sy), (900, sy)], fill=(255, 255, 255, 70 if Y % (st * 5) else 170))
        if Y % (st * 5) == 0: d.text((2, sy + 2), str(Y), fill=(255, 255, 0))
    bg.convert('RGB').save(out)

def edge(src, x0, x1):
    a = np.array(Image.open(path(src)).convert('RGBA'))[:, :, 3] > 40
    for x in range(x0, x1 + 1, max(1, (x1 - x0) // 20)):
        ys = np.where(a[:, x])[0]; print(x, int(ys.max()) if len(ys) else None)

# ---------------- geometry ----------------
def slopes(L, M, R): return (M[1] - L[1]) / (M[0] - L[0]), (R[1] - M[1]) / (R[0] - M[0])
def uv(x, y): return ((x / S + y / (S / 2)) / 2, (y / (S / 2) - x / S) / 2)
h2 = lambda v: round(v * 2) / 2
q4 = lambda v: round(v * 4) / 4

def warp_split(A, Mx, sl, sr, nearest=False):
    """two-side shear: every column moves vertically by sl·(x−Mx) left of the corner, sr·(x−Mx) right of it"""
    Hh, Ww = A.shape[:2]; xs = np.arange(Ww); dy = np.where(xs < Mx, sl * (xs - Mx), sr * (xs - Mx))
    top = int(math.ceil(max(0, -dy.min()))); bot = int(math.ceil(max(0, dy.max()))); OH = Hh + top + bot
    out = np.zeros((OH, Ww) + A.shape[2:], np.float32); yy = np.arange(OH)
    for x in range(Ww):
        s = yy - top - dy[x]
        if A.ndim == 3:
            for ch in range(A.shape[2]): out[:, x, ch] = np.interp(s, np.arange(Hh), A[:, x, ch], left=0, right=0)
        else: out[:, x] = np.interp(np.round(s) if nearest else s, np.arange(Hh), A[:, x].astype(np.float32), left=0, right=0)
    return out, top

def deepen(P, Fs, f, T=420):
    """depth push: pixels outside the front mask move back along the depth axis (up-right, 2:1) by (f−1) × their depth"""
    h, w = Fs.shape; ext = int(T * (f - 1)) + 4; OW = w + ext; OH = h + ext // 2 + 4; oy = ext // 2 + 4
    Pp = np.zeros((OH, OW, 4), np.float32); Pp[oy:oy + h, :w] = P; Fp = np.zeros((OH, OW), bool); Fp[oy:oy + h, :w] = Fs
    Y, X = np.mgrid[0:OH, 0:OW].astype(np.float32); hit = np.full((OH, OW), -1.0, np.float32)
    for t in range(1, int(T * f) + 1):
        xx = np.round(X - t).astype(int); yy = np.round(Y + t * .5).astype(int); ok = (xx >= 0) & (yy < OH) & (hit < 0)
        hh = ok & Fp[yy.clip(0, OH - 1), xx.clip(0, OW - 1)]; hit[hh] = t
    sx = X.copy(); sy = Y.copy(); m = (hit > 0) & ~Fp; sh = hit * (1 - 1 / f); sx[m] -= sh[m]; sy[m] += .5 * sh[m]
    x0 = np.floor(sx).astype(int); y0 = np.floor(sy).astype(int); ax = (sx - x0)[..., None]; ay = (sy - y0)[..., None]
    def Sm(xi, yi):
        v = (xi >= 0) & (xi < OW) & (yi >= 0) & (yi < OH); o = np.zeros((OH, OW, 4), np.float32); o[v] = Pp[yi[v], xi[v]]; return o
    out = Sm(x0, y0) * (1 - ax) * (1 - ay) + Sm(x0 + 1, y0) * ax * (1 - ay) + Sm(x0, y0 + 1) * (1 - ax) * ay + Sm(x0 + 1, y0 + 1) * ax * ay
    return out, oy

# ---------------- review sheet ----------------
def review(spec_path, outp):
    spec = json.load(open(spec_path)); out = {}; panels = []; PH1 = str(spec.get('phase', '2')) == '1'   # phase 1 = base + size ONLY (creator 2 Dec: pass base + size first, THEN do the blue/red frames + entrances)
    for o in spec['items']:
        im = Image.open(path(o['src'])).convert('RGBA'); iw, ih = im.size; A = np.array(im).astype(np.float32)
        L, M, R = [tuple(o[k]) for k in 'LMR']; m1, m2 = slopes(L, M, R); mode = o.get('mode', 'split'); f = float(o.get('depth', 1))
        if mode == 'affine':   # PieceGeometry.fit 'balanced' about the front corner
            k_ = m1 - m2; a = math.sqrt(k_); d = 1 / a; c = -d * (m1 + m2) / 2
            def tr_img(p): return (M[0] + a * (p[0] - M[0]), M[1] + c * (p[0] - M[0]) + d * (p[1] - M[1]))
            corners = [tr_img(p) for p in ((0, 0), (iw, 0), (0, ih), (iw, ih))]; ox = -min(p[0] for p in corners); oyy = -min(p[1] for p in corners)
            OW = int(max(p[0] for p in corners) + ox) + 1; OH = int(max(p[1] for p in corners) + oyy) + 1
            coef = (1 / a, 0, M[0] - (M[0] + ox) / a, -c / (a * d), 1 / d, M[1] + (c * (M[0] + ox) / a - (M[1] + oyy)) / d)
            W2 = im.transform((OW, OH), Image.AFFINE, coef, resample=Image.BICUBIC); P = np.array(W2).astype(np.float32)
            place = lambda p: (tr_img(p)[0] + ox, tr_img(p)[1] + oyy); dscale = d; how = f'ดัดทั้งภาพ (กว้าง ×{a:.2f} สูง ×{d:.2f})'
            geo = {'pm': [round(a, 4), round(c, 4), 0, round(d, 4)]}
        else:
            sl, sr = .5 - m1, -.5 - m2; P, top = warp_split(A, M[0], sl, sr)
            dyf = lambda x: sl * (x - M[0]) if x < M[0] else sr * (x - M[0])
            place = lambda p: (p[0], p[1] + dyf(p[0]) + top); dscale = 1; how = 'เฉือนแยกสองฝั่ง (กว้าง/สูงเท่าเดิม)'
            geo = {'ps': {'cx': round((M[0] - iw / 2) / iw, 4), 'l': round(sl, 4), 'r': round(sr, 4)}}
            if f > 1:
                Fm = Image.new('L', (iw, ih), 0); dF = ImageDraw.Draw(Fm)
                polys = o['front'] if isinstance(o['front'][0][0], (list, tuple)) else [o['front']]
                for pg in polys: dF.polygon([tuple(p) for p in pg], fill=255)
                for pg in o.get('holes', []): dF.polygon([tuple(p) for p in pg], fill=0)
                Fa = (np.array(Fm) > 0) & (A[:, :, 3] > 20); Fs, _ = warp_split(Fa.astype(np.float32), M[0], sl, sr, True)
                P, oy = deepen(P, Fs > .5, f); place0 = place; place = lambda p, _o=oy: (place0(p)[0], place0(p)[1] + _o)
                how += f' + ดันข้างหลัง ×{f:g}'; geo['depth'] = {'front': o['front'], 'f': f}
        sz = o['size']; Wm = round(sz['target'] * HERO / (sz['frac'] * dscale) / 5) * 5; k = Wm / iw
        anc_old = place((iw / 2, ANCHOR_Y * ih))   # where the ORIGINAL anchor pixel went after the warp
        anc = (P.shape[1] / 2, ANCHOR_Y * P.shape[0])   # BAKED picture: its own anchor pixel (centre · 92 %) — no padding; the frames are measured from it (below)
        tr = lambda p: ((place(p)[0] - anc[0]) * k, (place(p)[1] - anc[1]) * k)
        gp = [uv(*tr(p)) for p in o.get('ground', [L, M, R])]
        u0 = h2(min(p[0] for p in gp)); u1 = h2(max(p[0] for p in gp)); v0 = min(p[1] for p in gp); v1 = h2(max(p[1] for p in gp))
        if f > 1 and 'ground' not in o: v0 = v1 - (v1 - v0) * f
        v0 = h2(v0); sw, sh = u1 - u0, v1 - v0; oU, oV = (u0 + u1) / 2, (v0 + v1) / 2
        tpl = dict(ref=Wm, sw=sw, sh=sh, orderU=q4(oU), orderV=q4(oV), fw=sw + .5, fh=sh + .5, blockU=q4(oU + .25), blockV=q4(oV + .25), block=True)
        zb = None
        if o.get('passage'):
            pu = [uv(*tr((x, L[1] + m1 * (x - L[0]))))[0] for x in o['passage']]; pu0, pu1 = min(pu), max(pu)
            zb = [[i, j] for i in range(int(round(u0 / .5)), int(round((u1 + .5) / .5))) if not (pu0 + .1 < (i + .5) * .5 < pu1 - .1)
                  for j in range(int(round(v0 / .5)), int(round((v1 + .5) / .5)))]
            tpl.update(zb=zb, blockU=0, blockV=0); tpl.pop('fw'); tpl.pop('fh')
        ents = []
        for (x, y, kind) in (o.get('enter', []) if o.get('kind', 'building') == 'building' else []):   # kind: building = has an entrance · prop (blocks / hides) · deco (ornament) = NO entrance (creator 2 Dec)
            yb = (L[1] + m1 * (x - L[0])) if x <= M[0] else (M[1] + m2 * (x - M[0]))
            eu, _ = uv(*tr((x, yb))); ents.append((eu, v1 + .1))   # creator 2 Dec: the entrance sits AT the door / door step (just in front of the wall), not 0.6 away
            if kind == 'through': ents.append((eu, v0 - .1))
        # ---- walk-block NOTCH (creator 2 Dec): where an entrance stands inside the red frame, the red frame is cut away (a 1-cell-wide gap from the wall to the front edge) so the hero can reach the door
        if ents:
            cells = zb if zb is not None else [[i, j] for i in range(int(round(u0 / .5)), int(round((u1 + .5) / .5))) for j in range(int(round(v0 / .5)), int(round((v1 + .5) / .5)))]
            gap = lambda i, j: any(abs((i + .5) * .5 - eu_) < .5 and (j + .5) * .5 > v1 - .01 and ev_ >= v1 - .01 for (eu_, ev_) in ents)
            zb = [[i, j] for i, j in cells if not gap(i, j)]; tpl.update(zb=zb, blockU=0, blockV=0); tpl.pop('fw', None); tpl.pop('fh', None)
        # ---- BAKE (creator 2 Dec: "fix the ORIGINAL picture — the map already draws by one formula"): the corrected picture saved as a file (no runtime shear).
        #      The map draws every picture with its anchor pixel (centre · 92 % of height) on (u,v); the template above is measured from THAT pixel of the baked file, so frames/entrances stay exact.
        #      shift_uv = how far to move the station (u,v) if the picture must stay where it looked before (the anchor pixel is a different ground point now). width_for_map = drawn width px.
        bk = Image.fromarray(P.clip(0, 255).astype(np.uint8), 'RGBA'); bdir = os.path.join(ROOT, 'docs', 'asset-fit', 'baked'); os.makedirs(bdir, exist_ok=True); bname = os.path.basename(o['src'])
        bk.save(os.path.join(bdir, bname), 'WEBP', quality=95, method=6)
        shv = ((anc[0] - anc_old[0]) * k, (anc[1] - anc_old[1]) * k); su, sv = uv(*shv)
        bake = dict(file='docs/asset-fit/baked/' + bname, original=o['src'], size=[bk.width, bk.height], width_for_map=int(round(bk.width * k)), shift_uv=[round(su, 2), round(sv, 2)],
                    note='replace the original file with this one; draw at width_for_map; add shift_uv to the station u,v to keep the picture where it was')
        out[o['art']] = dict(template={**tpl, **geo}, heroRatio=round(Wm / HERO, 3), enter=[[round(a_, 2), round(b_, 2)] for a_, b_ in ents], bake=bake)
        # ---- preview on the sub-map grid
        CW, CH = 2600, 2200; cv = Image.new('RGBA', (CW, CH), (52, 74, 60, 255)); g = ImageDraw.Draw(cv)
        ax, ay = CW / 2 - (u0 + u1 - v0 - v1) * S / 2, CH * .80 - (u0 + u1 + v0 + v1) * S / 4
        Pm = lambda u, v: (ax + (u - v) * S, ay + (u + v) * S / 2)
        for gu in range(-16, 17): g.line([Pm(gu, -16), Pm(gu, 16)], fill=(80, 104, 88, 255)); g.line([Pm(-16, gu), Pm(16, gu)], fill=(80, 104, 88, 255))
        wi = Image.fromarray(P.clip(0, 255).astype(np.uint8), 'RGBA'); wi = wi.resize((max(1, int(wi.width * k)), max(1, int(wi.height * k))), Image.LANCZOS)
        px0, py0 = int(ax - anc[0] * k), int(ay - anc[1] * k); cv.alpha_composite(wi, (px0, py0))
        if PH1: zb = None; ents_draw = []
        else: ents_draw = ents
        ov = Image.new('RGBA', (CW, CH), (0, 0, 0, 0)); go = ImageDraw.Draw(ov); dia = lambda a0, b0, a1, b1: [Pm(a0, b0), Pm(a1, b0), Pm(a1, b1), Pm(a0, b1)]
        if PH1: pass
        elif zb:
            for i, j in zb: go.polygon(dia(i * .5, j * .5, (i + 1) * .5, (j + 1) * .5), fill=(255, 60, 60, 70))
        else:
            bu, bv = tpl['blockU'], tpl['blockV']; go.polygon(dia(bu - tpl['fw'] / 2, bv - tpl['fh'] / 2, bu + tpl['fw'] / 2, bv + tpl['fh'] / 2), fill=(255, 60, 60, 55), outline=(255, 70, 70, 255))
        if not PH1: go.polygon(dia(u0, v0, u1, v1), outline=(70, 180, 255, 255), width=3)
        cv.alpha_composite(ov); g = ImageDraw.Draw(cv)
        fx, fy = Pm(u1, v1); g.line([(fx - 300, fy - 150), (fx, fy), (fx + 300, fy - 150)], fill=(90, 240, 130, 255), width=2)
        for (eu, ev) in ents_draw: x, y = Pm(eu, ev); g.ellipse([x - 9, y - 9, x + 9, y + 9], fill=(255, 210, 0, 255), outline=(60, 40, 0, 255))
        hu, hv = ents[0] if ents else (u1 + .3, (v0 + v1) / 2 + 1.2); hx, hy = Pm(hu, hv); Wb = HERO * .30
        g.ellipse([hx - Wb * .6, hy - 6, hx + Wb * .6, hy + 6], fill=(0, 0, 0, 90)); g.rounded_rectangle([hx - Wb / 2, hy - HERO * .78, hx + Wb / 2, hy], radius=int(Wb / 2.5), fill=(225, 90, 70, 235))
        g.ellipse([hx - HERO * .11, hy - HERO, hx + HERO * .11, hy - HERO * .78], fill=(245, 205, 170, 255))
        fr = [Pm(u0 - .5, v1 + 1.5), Pm(u1 + 1, v0 - .5), Pm(u1 + 1, v1 + 1.5), Pm(u0 - .5, v0 - .5)]
        X0 = max(0, min([px0] + [p[0] for p in fr]) - 30); X1 = min(CW, max([px0 + wi.width] + [p[0] for p in fr]) + 30); Y0 = max(0, py0 - 20); Y1 = min(CH, max(p[1] for p in fr) + 30)
        side = max(X1 - X0, (Y1 - Y0) * 760 / 620); cxm, cym = (X0 + X1) / 2, (Y0 + Y1) / 2
        cv = cv.crop((int(cxm - side / 2), int(cym - side * 310 / 760), int(cxm + side / 2), int(cym + side * 310 / 760))).resize((760, 620), Image.LANCZOS)
        th = 280; ok = th / ih; sm = im.resize((max(1, int(iw * ok)), th)); orig = Image.new('RGBA', (sm.width + 20, th + 20), (40, 60, 50, 255)); orig.alpha_composite(sm, (10, 10)); d2 = ImageDraw.Draw(orig)
        pp = [(10 + x * ok, 10 + y * ok) for (x, y) in (L, M, R)]; d2.line(pp, fill=(255, 40, 40, 255), width=3)
        for p_ in pp: d2.ellipse([p_[0] - 5, p_[1] - 5, p_[0] + 5, p_[1] + 5], fill=(255, 210, 0, 255))
        for (x, y) in o.get('ground', []): X, Y = 10 + x * ok, 10 + y * ok; d2.ellipse([X - 4, Y - 4, X + 4, Y + 4], fill=(70, 180, 255, 255))
        if orig.width > 760: orig = orig.resize((760, int(orig.height * 760 / orig.width)))
        lines = [f"{o['no']}. {o['name']}",
                 f"มุมฐานเดิม ซ้าย {math.degrees(math.atan(m1)):.1f}° · ขวา {-math.degrees(math.atan(m2)):.1f}°  ปรับเป็น 26.6° · {how}",
                 f"ขนาด: กว้าง {Wm} px บนแมพย่อย = {Wm / HERO:.2f} เท่าความสูงตัวละคร (ตอนนี้ในแมพเมือง {o.get('now', '—')} px)",
                 f"   เกณฑ์: {sz['what']}",
                 f"กรอบฟ้า {sw:g}×{sh:g} ช่อง · กรอบแดง {'เว้นช่องเปิดให้เดินผ่าน' if zb else 'กรอบฟ้า + 0.5 ด้านหน้า'} · ทางเข้า {len(ents) or 'ไม่มี'} จุด",
                 f"หมายเหตุ: {o.get('note', '')}"]
        txt = Image.new('RGBA', (760, 24 * len(lines) + 16), (28, 40, 34, 255)); gt = ImageDraw.Draw(txt)
        for i, l in enumerate(lines): gt.text((12, 8 + 24 * i), l, font=font(19, True) if i == 0 else font(16), fill=(255, 230, 150, 255) if i == 0 else (235, 240, 225, 255))
        col = Image.new('RGBA', (760, txt.height + orig.height + cv.height), (20, 28, 24, 255)); col.alpha_composite(txt, (0, 0)); col.alpha_composite(orig, ((760 - orig.width) // 2, txt.height)); col.alpha_composite(cv, (0, txt.height + orig.height))
        panels.append(col)
    Wt = sum(p.width for p in panels) + 20 * (len(panels) - 1); Ht = max(p.height for p in panels) + 44
    sheet = Image.new('RGB', (Wt, Ht), (12, 16, 14))
    ImageDraw.Draw(sheet).text((12, 8), f"ชุดที่ {spec.get('batch', '?')} · ฟ้า = กรอบฟ้า · แดง = กรอบแดง · เหลือง = ทางเข้า · คนสีแดง = ขนาดตัวละครจริงบนแมพย่อย · เส้นเขียว = มุมเกม 2:1", font=font(20, True), fill=(255, 230, 150))
    x = 0
    for p_ in panels: sheet.paste(p_.convert('RGB'), (x, 44)); x += p_.width + 20
    sheet.save(outp + '.png'); json.dump(out, open(outp + '.json', 'w'), ensure_ascii=False, indent=1); print('wrote', outp + '.png', outp + '.json')

REG = os.path.join(ROOT, 'docs', 'asset-fit', 'registry.json')
def reg_load():
    return json.load(open(REG)) if os.path.exists(REG) else {'note': 'one row per fitted picture · id AF-### never changes · status: proposed = waiting for the creator · ready = fixed + checked, ready to use · in-game = already replaced in the game', 'items': []}
def register(spec_path, data_path, batch, status):
    import datetime
    R = reg_load(); spec = json.load(open(spec_path)); data = json.load(open(data_path)); today = datetime.date.today().isoformat()
    for o in spec['items']:
        d = data[o['art']]; row = next((r for r in R['items'] if r['art'] == o['art']), None)
        if not row: row = {'id': 'AF-%03d' % (len(R['items']) + 1), 'art': o['art']}; R['items'].append(row)
        row.update(name=o['name'], src=o['src'], batch=str(batch), status=status, updated=today, baked=d['bake']['file'], width_for_map=d['bake']['width_for_map'], shift_uv=d['bake']['shift_uv'],
                   heroRatio=d['heroRatio'], enter=d['enter'], template=d['template'], size_rule=o['size'], note=o.get('note', ''))
    json.dump(R, open(REG, 'w'), ensure_ascii=False, indent=1); print('registry:', len(R['items']), 'pieces ·', ', '.join(r['id'] + ' ' + r['status'] for r in R['items'][-len(spec['items']):]))
def set_status(key, status):
    R = reg_load(); n = 0
    for r in R['items']:
        if key in (r['id'], r['art'], r['src']): r['status'] = status; n += 1
    json.dump(R, open(REG, 'w'), ensure_ascii=False, indent=1); print('updated', n)

if __name__ == '__main__':
    c = sys.argv[1] if len(sys.argv) > 1 else ''
    if c == 'grid': grid(sys.argv[2], sys.argv[3])
    elif c == 'crop': crop(sys.argv[2], sys.argv[3], *map(int, sys.argv[4:8]))
    elif c == 'edge': edge(sys.argv[2], int(sys.argv[3]), int(sys.argv[4]))
    elif c == 'review': review(sys.argv[2], sys.argv[3])
    elif c == 'register': register(sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5])
    elif c == 'status': set_status(sys.argv[2], sys.argv[3])
    else: print(__doc__)
