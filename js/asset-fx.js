/* v98.1493 · ASSET FX — light 2D motion drawn over a 3D asset's picture: fire, smoke, lamp glow, falling water, ripples, waving cloth.

   A 3D building / prop is drawn as a picture rendered once per direction (js/building-3d.js, js/prop-3d.js). Where it moves is written by
   the builders into its site data (tools/buildings/fx_markers.py):  site.fx = [{ type, x, y, z, … }]  (x, y site metres · z GLB height).
   This file projects each marker with the picture's own camera (cam) and places sprites that WebGL baked once (js/asset-fx-gl.js ·
   rule "WebGL-only"): per frame only a few drawImage() calls per effect, no GL work, so a whole village stays cheap on phones.
   Without WebGL the motion is skipped and cloth is drawn still.

     fire   { r }                  flickering flame tongues + warm glow + embers (hearth, oven, brazier)
            · per direction the render tool adds vis 0 (the model hides it: only the light shows) and top (visible flame height, m)
     smoke  { r }                  puffs rising from a chimney, drifting with the wind
     glow   { r }                  lamp / window light that breathes; stronger at night · vis 0 = hidden in this direction
     fall   { v:[vx,vy,vz], g, z1, w }   light streaks run down the same parabola as the model's water strands + splash drops
     ripple { r0, r1, hits:[[x,y]] }     rings where the water lands + sparkles over the surface ring r0…r1
     cloth  { w, h, swing? }       a banner / hanging sign cut out of the picture (its own layer, opt.cloth) and waved (or swung) from the top

   AssetFX.draw(g, fx, cam, rect, t, opt)
     g     canvas 2D context (village px)   fx  site.fx list   cam  the picture's camera {W,H,ppu,fx,fz,ax,ay,yaw}
     rect  where the picture is drawn {x,y,w,h}   t  seconds   opt { night 0…1, wind −1…1, cloth: Image (cloth layer, same size as the
           picture), clothOnly: true (static cloth when motion is off), flip: true (picture drawn mirrored), lights: false (do not add
           DayLight pools — by default every visible lamp / fire adds one, so 3D lamps light the town at night like the street lamps) }
   AssetFX.project(cam, u, v, h) → picture pixel [x, y]                                                                        */
(function (root) {
  'use strict';
  const R2 = Math.SQRT2, COS30 = Math.cos(Math.PI / 6), TAU = Math.PI * 2;

  function project(cam, u, v, h) {
    const c = Math.cos(cam.yaw || 0), s = Math.sin(cam.yaw || 0), X0 = u, Z0 = -v, X = X0 * c + Z0 * s, Z = -X0 * s + Z0 * c;
    return [cam.ax * cam.W + ((X - Z) - (cam.fx - cam.fz)) / R2 * cam.ppu,
            cam.ay * cam.H + ((X + Z) - (cam.fx + cam.fz)) * cam.ppu / (2 * R2) - (h || 0) * cam.ppu * COS30];
  }
  /* a stable 0…1 number per marker, so two chimneys never puff in step */
  const seedOf = o => { const s = Math.sin((o.x || 0) * 12.9898 + (o.y || 0) * 78.233 + (o.z || 0) * 37.719) * 43758.5453; return s - Math.floor(s) };
  const noise = (t, s) => (Math.sin(t * 7.1 + s * 40) + Math.sin(t * 13.3 + s * 17) * .6 + Math.sin(t * 23.7 + s * 5) * .3) / 1.9;

  /* every shape is a sprite baked once by WebGL (js/asset-fx-gl.js); here they are only placed */
  let A = null;
  function spr(g, name, x, y, w, h, a) {
    if (!A || !(a > 0) || !(w > 0)) return; const p = A.at(name); if (!p) return;
    g.globalAlpha = Math.min(1, a); g.drawImage(A.cv, p[0], p[1], A.cell, A.cell, x - w / 2, y - h / 2, w, h);
  }

  function smoke(g, P, m, o, t, opt) {
    const s = seedOf(o), N = 8, period = 5.6, rise = 3.4 * m * COS30, wind = (opt.wind ?? .55) * 1.5 * m, r0 = (o.r || .35) * m;
    for (let i = 0; i < N; i++) {
      const a = ((t / period + i / N + s) % 1), e = a * a, r = r0 * (1 + 2.8 * a);
      const x = P[0] + wind * e + Math.sin(a * 5 + i * 1.7 + s * 9) * .14 * m, y = P[1] - rise * a;
      const al = .7 * Math.min(1, a / .1) * Math.pow(1 - a, 1.6) * (1 - .45 * (opt.night || 0));
      spr(g, 'puff' + ((i + Math.floor(s * 4)) % 4), x, y, r * 2, r * 2, al);
    }
  }
  function fire(g, P, m, o, t, opt) {
    const s = seedOf(o), r = (o.r || .5) * m, fl = noise(t, s), night = opt.night || 0;
    g.globalCompositeOperation = 'lighter';
    const gr = r * (2.6 + .25 * fl) * (1 + night * .8);
    spr(g, 'warm', P[0], P[1] - r * .3, gr * 2, gr * 2, .4 + .12 * fl + .35 * night);
    g.globalCompositeOperation = 'source-over';
    if (o.vis === 0) return;                            /* the fire itself is hidden (under a hood / behind a wall): only its light shows */
    /* flame: two copies of the baked loop, out of step, so it never looks like one clip */
    const fw = r * 1.4, fh = Math.min(r * 1.7, o.top != null ? (o.top + .25) * m * COS30 * 1.6 : 1e9) * (1 + .08 * fl);
    for (let i = 0; i < 2; i++) {
      const f = Math.floor((t * 14 + i * 7 + s * 16) % 16);
      spr(g, 'flame' + f, P[0] + (i ? .22 : -.18) * r, P[1] - fh * .45, fw * (i ? .8 : 1), fh * (i ? .85 : 1), i ? .8 : 1);
    }
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) {
      const a = ((t / 1.6 + i / 6 + s) % 1), x = P[0] + Math.sin(i * 2.4 + a * 6) * r * .5 + (i - 2.5) * r * .12, y = P[1] - r * .3 - a * 1.4 * m;
      spr(g, 'ember', x, y, Math.max(3, .12 * m), Math.max(3, .12 * m), (1 - a));
    }
    g.globalCompositeOperation = 'source-over';
  }
  function glow(g, P, m, o, t, opt) {
    if (o.vis === 0) return;                            /* the lamp is on the far side of the model in this direction */
    const s = seedOf(o), night = opt.night || 0, br = 1 + .08 * Math.sin(t * 1.7 + s * 20) + .04 * noise(t * .5, s), r = (o.r || .5) * m * (1.4 + 1.6 * night) * br;
    g.globalCompositeOperation = 'lighter';
    spr(g, 'lamp', P[0], P[1], r * 2, r * 2, (.16 + .6 * night) * br);
    g.globalCompositeOperation = 'source-over';
  }
  function fall(g, cam, k, rect, o, t, opt, m) {
    const v = o.v || [0, 0, 0], gg = o.g || 4.4, z1 = o.z1 ?? 0, dz = o.z - z1;
    const T = (v[2] + Math.sqrt(v[2] * v[2] + 4 * gg * Math.max(dz, .01))) / (2 * gg);
    const at = f => { const tt = T * f, p = project(cam, o.x + v[0] * tt, o.y + v[1] * tt, o.z + v[2] * tt - gg * tt * tt); return [rect.x + p[0] * k, rect.y + p[1] * k] };
    const s = seedOf(o), bw = Math.max(2, (o.w || .2) * m * .55);
    /* beads of light sliding down the stream (fast near the bottom, like falling water) */
    for (let d = 0; d < 7; d++) {
      const a = (t * .9 + d / 7 + s) % 1, f = a * a * .35 + a * .65, q = at(f);
      spr(g, 'drop', q[0], q[1], bw, bw * 1.6, .55 * Math.sin(Math.PI * a) + .15);
    }
    const e = at(1);                                     /* splash drops hopping where it lands */
    for (let i = 0; i < 5; i++) {
      const a = (t / .7 + i / 5 + s) % 1, ang = i * 1.3 + s * 6, d = a * .35 * m, z = Math.max(2, .07 * m);
      spr(g, 'drop', e[0] + Math.cos(ang) * d, e[1] + Math.sin(ang) * d * .5 - Math.sin(Math.PI * a) * .3 * m, z, z, .85 * (1 - a));
    }
  }
  function ripple(g, cam, k, rect, o, t, opt, m) {
    const s = seedOf(o);
    for (const [hx, hy] of o.hits || []) {
      const p = project(cam, hx, hy, o.z), x = rect.x + p[0] * k, y = rect.y + p[1] * k;
      for (let i = 0; i < 3; i++) {
        const a = (t / 1.8 + i / 3 + hx * .37) % 1, r = (.15 + .85 * a) * .8 * m;
        spr(g, 'ring', x, y, r * 2, r, .5 * (1 - a));
      }
    }
    /* sparkles: fixed spots on the ring that twinkle in turn */
    const n = Math.round(10 + 5 * ((o.r1 || 1) - (o.r0 || 0)));
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
      const h1 = Math.sin(i * 91.7 + s * 13) * 43758.5453, h2 = Math.sin(i * 17.3 + s * 7) * 24634.6345;
      const fa = h1 - Math.floor(h1), fr = h2 - Math.floor(h2), ang = fa * TAU, rr = (o.r0 || 0) + ((o.r1 || 1) - (o.r0 || 0)) * Math.sqrt(fr);
      const tw = Math.pow(Math.max(0, Math.sin(t * (1.6 + fr) + fa * 40)), 10);
      if (tw < .02) continue;
      const p = project(cam, o.x + Math.cos(ang) * rr, o.y + Math.sin(ang) * rr, o.z), z = Math.max(5, .22 * m) * (.6 + tw);
      spr(g, 'star', rect.x + p[0] * k, rect.y + p[1] * k, z, z, tw);
    }
    g.globalCompositeOperation = 'source-over';
  }
  /* cloth: the part of the cloth layer around this marker, redrawn in thin rows that sway (wave grows to the free end), or turned as one
     piece about the top (a sign on chains). Drawn even when motion is off, since the body picture was rendered without it. */
  function cloth(g, cam, k, rect, o, t, opt, m, still) {
    const img = opt.cloth; if (!img || !(img.width || img.naturalWidth)) return;
    const P = project(cam, o.x, o.y, o.z), pad = .25 * cam.ppu, hw = (o.w || 1) * cam.ppu * .75 + pad, hh = (o.h || 1.5) * cam.ppu * COS30 + pad;
    const sx = Math.max(0, Math.round(P[0] - hw)), sy = Math.max(0, Math.round(P[1] - pad)), sw = Math.round(hw * 2), sh = Math.round(hh);
    const s = seedOf(o), dx = rect.x + sx * k, dy = rect.y + sy * k;
    g.globalAlpha = 1;
    if (still) { g.drawImage(img, sx, sy, sw, sh, dx, dy, sw * k, sh * k); return }
    if (o.swing) {
      const ang = .07 * Math.sin(t * 1.4 + s * 9) + .025 * Math.sin(t * 3.1 + s), px = rect.x + P[0] * k, py = rect.y + P[1] * k;
      g.save(); g.translate(px, py); g.rotate(ang); g.drawImage(img, sx, sy, sw, sh, dx - px, dy - py, sw * k, sh * k); g.restore();
      return;
    }
    const rows = Math.max(6, Math.min(48, Math.round(sh * k / 2))), A = (o.h || 1.5) * .07 * m * (1 + .4 * (opt.wind ?? .55));
    for (let j = 0; j < rows; j++) {
      const f0 = j / rows, f = (j + .5) / rows, off = A * f * Math.sin(t * 2.3 - f * 4.5 + s * 7);
      g.drawImage(img, sx, sy + sh * f0, sw, sh / rows + .5, dx + off, dy + sh * f0 * k, sw * k, (sh / rows + .5) * k);
    }
  }

  function draw(g, fx, cam, rect, t, opt = {}) {
    if (!g || !fx || !fx.length || !cam) return;
    A = root.AssetFXGL ? root.AssetFXGL.atlas() : null;
    const k = rect.w / cam.W, m = cam.ppu * k, still = !!opt.clothOnly || !A;
    g.save();
    if (opt.flip) { g.translate(rect.x * 2 + rect.w, 0); g.scale(-1, 1) }
    for (const o of fx) {
      if (o.type === 'cloth') { cloth(g, cam, k, rect, o, t, opt, m, still); continue }
      if (still) continue;
      const p = project(cam, o.x, o.y, o.z), P = [rect.x + p[0] * k, rect.y + p[1] * k];
      /* lamps and fires also light the town at night: a warm pool in the day/night light map (js/day-light.js) */
      if ((o.type === 'glow' && o.vis !== 0 || o.type === 'fire') && opt.lights !== false && root.DayLight?.add) {
        const q = project(cam, o.x, o.y, 0);
        root.DayLight.add(opt.flip ? rect.x * 2 + rect.w - P[0] : P[0], P[1], { groundY: rect.y + q[1] * k, r: m * 2.6 * (o.r || .5) / .5, k: o.type === 'fire' ? 1.1 : .9 });
      }
      if (o.type === 'smoke') smoke(g, P, m, o, t, opt);
      else if (o.type === 'fire') fire(g, P, m, o, t, opt);
      else if (o.type === 'glow') glow(g, P, m, o, t, opt);
      else if (o.type === 'fall') fall(g, cam, k, rect, o, t, opt, m);
      else if (o.type === 'ripple') ripple(g, cam, k, rect, o, t, opt, m);
    }
    g.restore();
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }

  root.AssetFX = { draw, project, TYPES: ['fire', 'smoke', 'glow', 'fall', 'ripple', 'cloth'] };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.AssetFX;
})(typeof window !== 'undefined' ? window : globalThis);
