/* Fit the two-handed stances in the battle picture cache. Coordinates are in the
   original 480px pose. Keep the torso, elbows, grip and equipment anchors rigid. */
(function (root) {
  'use strict';
  // [vertical travel, inward travel per foot, last fixed row, middle of the stance].
  // A hand crosses the near knee during impact. Start below it on those frames.
  const poses = {
    bram: [
      [17, 12, 336, 240], [16, 12, 319, 236], [16, 13, 358, 226], [17, 13, 370, 220],
      [17, 12, 324, 230], [16, 12, 320, 225], [16, 13, 326, 235], [17, 13, 370, 230]
    ],
    sigrid: [
      [9, 8, 295, 242], [10, 9, 316, 235], [10, 9, 354, 229], [9, 8, 354, 233],
      [9, 8, 302, 240], [10, 9, 311, 235], [10, 9, 332, 230], [9, 8, 344, 230]
    ]
  };
  // Only correct the original walk cycles. Leave the head steady as the near boot
  // comes towards the camera. These are sole offsets from y=360, not frame scales.
  const soles = {
    front: [1, -1, -6, 0, 17, 22, 21, 21, 14, 5, -1, 1],
    rear: [11, 12, 7, -2, 2, 4, 4, 9, 1, -1, 7, 7]
  };
  function walk(src) {
    const f = /\/ally-sigrid-walk-(sw-mw4fgmyj|se-mw4fgu81|ne-mw2xic65|nw-mw2xi4so)\/frame-(0[1-9]|1[0-2])\.webp(?:[?#]|$)/.exec(src);
    if (!f) return 0;
    const d = soles[f[1][0] === 's' ? 'front' : 'rear'][Number(f[2]) - 1];
    return Math.abs(d) > 2 ? d : 0;
  }
  function stance(src) {
    const m = /\/companion-attacks\/(bram|sigrid)\/slash2-(ne-)?([1-4])\.webp(?:[?#]|$)/.exec(src);
    return m && poses[m[1]][Number(m[3]) - 1 + (m[2] ? 4 : 0)];
  }
  // Inverse two-region skinning. A boot moves as one piece from the ankle down.
  // Interpolate premultiplied colours to avoid a dark fringe around the silhouette.
  function fit(ctx, key) {
    const w = ctx.canvas.width, pose = stance(key);
    const drawn = /\/companion-attacks\/(bram|sigrid)\/slash2-(ne-)?[5-7]\.webp/.exec(key);   /* v98.1760 · the in-between pictures were drawn from picture 4 as it stands here: nothing to bend, only how far the feet went down */
    if (drawn && w === 480) return poses[drawn[1]][drawn[2] ? 7 : 3][0] / w;
    if (!pose || w !== 480 || w !== ctx.canvas.height) return 0;
    const [dy, dx, hip, mid] = pose, ankle = 418;
    try {
      const strip = ctx.getImageData(0, hip, w, w - hip), a = strip.data, old = a.slice();
      for (let y = 1; y < w - hip; ++y) {
        const t = Math.min(1, y / (ankle + dy - hip));
        const sy = y - dy * t, row = Math.floor(sy), fy = sy - row;
        const shift = dx * t * (.6 + .4 * t);
        for (let x = 0; x < w; ++x) {
          const sx = x + shift * Math.max(-1, Math.min(1, (x - mid) / 50)), col = Math.floor(sx), fx = sx - col;
          const out = (y * w + x) * 4, p = (row * w + col) * 4, q = p + w * 4;
          if (col < 0 || col >= w - 1 || !(old[p+3] || old[p+7] || old[q+3] || old[q+7])) { a[out + 3] = 0; continue }
          if (!fx && !fy) { for (let k = 0; k < 4; k++) a[out + k] = old[p + k]; continue }
          const A = old[p+3] * (1-fx) * (1-fy), B = old[p+7] * fx * (1-fy);
          const C = old[q+3] * (1-fx) * fy, D = old[q+7] * fx * fy, sum = A+B+C+D;
          a[out+3] = sum;
          if (sum) for (let k = 0; k < 3; k++) a[out+k] = (old[p+k]*A + old[p+4+k]*B + old[q+k]*C + old[q+4+k]*D) / sum;
        }
      }
      ctx.putImageData(strip, 0, hip);
      return dy / w;
    } catch (_) { return 0 }
  }
  root.CompanionStance = { fit, walk };
})(globalThis);
