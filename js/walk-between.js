/* v98.1733 · WALK BETWEEN — twice as many pictures for the walks in town (Arze, 28 Dec 2026: "ยังเดินแบบกระตุกกระตุก … เฟรมน้อยเกินไป").
   The painted walks have 8-12 pictures at 0.1 s: ten changes a second. Between every two there is now one more (assets/tactics/walk-between/, made by tools/characters/walk-between.py),
   and where the head jumped from picture to picture the painted ones have an evened-out copy there. The list is js/walk-between-data.js: first picture of a walk → [folder, painted pictures, evened out?].
   A walk that is not in the list (a new one from Asset Studio) plays its own pictures, as before.
   API: WalkBetween.{ of(srcs) → [src, …] twice as long | null, frames(walk) → the lead's frames twice as long, half as long each (js/hero-motion.js snapshot),
        pair(src) → [painted picture before, painted picture after] of a picture in between | null (js/job-look.js) } */
(function (root) {
  'use strict';
  const DIR = 'assets/tactics/walk-between/', bare = s => String(s || '').split('?')[0], two = n => String(n).padStart(2, '0'), pairs = new Map(), done = new WeakMap();
  function of(srcs) {
    const e = srcs?.length && root.WALK_BETWEEN?.[bare(srcs[0])]; if (!e || e[1] !== srcs.length) return null; const [name, n, even] = e, out = [];
    srcs.forEach((s, i) => { const own = even ? DIR + name + '/' + two(i + 1) + 'a.webp' : s, mid = DIR + name + '/' + two(i + 1) + 'b.webp'; if (even) pairs.set(own, [bare(s), bare(s)]); pairs.set(mid, [bare(s), bare(srcs[(i + 1) % n])]); out.push(own, mid) });
    return out;
  }
  const half = (a, b) => a && b ? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] : a;
  function frames(walk) {
    if (!walk?.length) return walk; let r = done.get(walk); if (r) return r; const src = of(walk.map(f => f.src)); if (!src) return walk;
    r = walk.flatMap((f, i) => { const q = walk[(i + 1) % walk.length], ms = (Number(f.ms) || 110) / 2; return [{ ...f, src: src[i * 2], ms }, { ...f, src: src[i * 2 + 1], ms, right: half(f.right, q.right), left: half(f.left, q.left), rotation: ((f.rotation || 0) + (q.rotation || 0)) / 2 }] });
    done.set(walk, r); return r;
  }
  root.WalkBetween = { of, frames, pair: src => pairs.get(bare(src)) || null };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.WalkBetween;
})(typeof window !== 'undefined' ? window : globalThis);
