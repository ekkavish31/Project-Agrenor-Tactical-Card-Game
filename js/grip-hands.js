/* v98.1730 · GRIP HANDS — a hand that really closes round the shaft (user, 28 Dec 2026: "กำหมัดและมือทับอาวุธ ไม่ได้กำจริง").
   The front attack pictures were drawn as fists without a weapon: knuckles toward the viewer, so the weapon only lay behind a fist. Here the old fingers become glove,
   the weapon goes over them and a painted hand with four fingers across the shaft (assets/tactics/grip-hands/<who>.webp, tools/characters/grip-hands.py) closes on it. It turns with the shaft.
   ELBOW = the way from each fist to its elbow in the picture facing SW, degrees, 0 = right, 90 = up · [the anchor's own point, ...its f] · null = that point is not a hand (the middle of two) · stance:* = the lead's waiting pictures (js/hero-stances.js).
   js/weapon-anchors.js asks here (get → e, who · gripped → hands · fistDraw → draw). Rear pictures (layer 'under') already hold the shaft and stay as they are. */
(function (root) {
  'use strict';
  const ELBOW = {
    'hero-male': { guard: [-100, -30], 'stance:heavy': [75, 60], 'slash:1': [-90], 'slash:2': [-25], 'slash:3': [140], 'slash:4': [140], 'slash:5': [140], 'slash:6': [140], 'slash:7': [140], 'slash:8': [140],
      'thrust:1': [134], 'thrust:2': [202], 'thrust:3': [5], 'thrust:4': [5], 'thrust:5': [5], 'thrust:6': [5], 'thrust:7': [5], 'thrust:8': [5], 'thrust:9': [5], 'thrust:10': [5],
      'slash2:1': [-50, -95], 'slash2:2': [-70, -110], 'slash2:3': [-20, -25], 'slash2:4': [-8, -10], 'slash2:5': [45, 50], 'slash2:6': [45, 50], 'slash2:7': [45, 50], 'slash2:8': [45, 50], 'slash2:9': [45, 50], 'slash2:10': [45, 50] },   /* v98.1814 · his spear stance and two-hand thrust: the fists are drawn closed round the shaft (front hand palm up, rear palm down), no painted hands over them */
    'hero-female': { guard: [-100, -30], 'stance:heavy': [-100, 25], 'stance:long': [-20, 80], 'slash:1': [-115], 'slash:2': [-35], 'slash:3': [45], 'slash:4': [50], 'slash:5': [50], 'slash:6': [50], 'slash:7': [50], 'thrust:1': [60], 'thrust:2': [-20], 'thrust:3': [0], 'thrust:4': [20],
      'slash2:1': [-50, -85], 'slash2:2': [0, 20], 'slash2:3': [55, 40], 'slash2:4': [80, 80], 'thrust2:1': [45, 80], 'thrust2:2': [5, 90], 'thrust2:3': [5, 115], 'thrust2:4': [20, 60] },
    bram: { guard: [-60, 215], 'slash2:1': [200, 'own'], 'slash2:2': ['own', 'own'], 'slash2:3': ['own', 'own'], 'slash2:4': ['own', 'own'], 'slash2:5': ['own', 'own'], 'slash2:6': ['own', 'own'], 'slash2:7': ['own', 'own'] },
    sigrid: { guard: [-95, -35], 'slash:1': [-100], 'slash:2': [-80], 'slash:3': [55], 'slash:4': [50], 'slash:5': [50], 'slash:6': [50], 'slash:7': [50], 'slash2:1': [-100, -15], 'slash2:2': [30, 20], 'slash2:3': [45, 45], 'slash2:4': [75, 50], 'slash2:5': [75, 50], 'slash2:6': [75, 50], 'slash2:7': [75, 50] },
    luna: { guard: [-95, -60], 'slash:1': [-95], 'slash:2': [-95], 'slash:3': [70], 'slash:4': [65], 'slash:5': [65], 'slash:6': [65], 'slash:7': [65], 'thrust2:1': [10, 35], 'thrust2:2': [10, 35], 'thrust2:3': [5, 30], 'thrust2:4': [10, 30] },
    olwen: { guard: [190, -5], 'thrust2:1': [60, 35], 'thrust2:2': [25, 40], 'thrust2:3': [20, 15], 'thrust2:4': [20, 15] },
    orla: { guard: [-95, -60], 'thrust2:1': [135, 30], 'thrust2:2': [35, 20], 'thrust2:3': [25, 10], 'thrust2:4': [25, 5] },
    kier: { guard: [-95], 'slash:1': [-95], 'slash:2': [50], 'slash:3': [45], 'slash:4': [95], 'slash:5': [95], 'slash:6': [95], 'slash:7': [95] },
    mil: { guard: [-80], 'thrust:1': [30], 'thrust:2': [45], 'thrust:3': [0], 'thrust:4': [60] },
    nadia: { guard: [-85], 'thrust:1': [-30], 'thrust:2': [20], 'thrust:3': [0], 'thrust:4': [25] }
  };
  /* v98.1730 · WHICH hand, in the picture facing SW: the arm on the viewer's left is the right one, so a pair is R, L · here the pictures with crossed arms.
     Both thumbs point to the weapon's head, so hand + the side its wrist is on decide what the camera sees: a right hand with its wrist on the right of the shaft (head up) shows the palm side,
     fingertips over the shaft; the left hand there shows its back, the shaft behind it. The user (28 Dec): "ดูแนวแขน มุมกล้อง ก่อนเลือกใช้มือ และทิศมือ" */
  const HAND = { 'hero-male|slash2:1': 'LR', 'hero-male|slash2:2': 'LR', 'hero-female|slash2:1': 'LR', 'bram|guard': 'LR' };
  /* 'own' instead of a direction = the picture's own fist already closes the right way (Bram's sheets, drawn for a hammer): no other hand, the fist itself goes over the shaft.
     Its outline round the fist's point, shares of the frame, so nothing behind the hand comes along (user, 28 Dec: "บรัมยังแปลกๆ") */
  const OWN = {
    'bram|slash2:1|1': [[-.023, -.02], [-.008, -.027], [.004, -.038], [.048, -.033], [.047, .001], [.038, .021], [.018, .03], [.004, .027], [-.013, .009], [-.024, -.008]],
    'bram|slash2:2|0': [[-.04, .001], [-.032, -.027], [-.003, -.035], [.028, -.03], [.035, -.003], [.034, .009], [.014, .026], [-.006, .035], [-.044, .025]],
    'bram|slash2:2|1': [[-.033, -.013], [-.027, -.019], [.004, -.018], [.025, -.004], [.035, .018], [.028, .035], [.004, .035], [-.023, .021], [-.032, .006]],
    'bram|slash2:3|0': [[-.036, -.003], [-.03, -.02], [-.008, -.033], [-.006, -.047], [.038, -.044], [.048, -.01], [.035, .001], [.034, .021], [.018, .035], [.004, .042], [-.027, .021]],
    'bram|slash2:3|1': [[-.037, -.008], [-.027, -.03], [.014, -.044], [.048, -.027], [.052, .018], [.028, .028], [.016, .035], [.001, .031], [-.013, .014], [-.03, .006]],
    'bram|slash2:4|0': [[-.035, -.003], [-.028, -.02], [-.015, -.033], [-.015, -.05], [.042, -.044], [.038, -.013], [.034, .004], [.03, .016], [.004, .034], [-.027, .018]],
    'bram|slash2:4|1': [[-.033, -.001], [-.027, -.027], [.001, -.04], [.042, -.03], [.047, .004], [.038, .025], [.018, .034], [.004, .028], [-.013, .013], [-.028, .007]]
  };
  for (const n of [5, 6, 7]) for (const h of [0, 1]) OWN[`bram|slash2:${n}|${h}`] = OWN[`bram|slash2:4|${h}`];   /* v98.1760 · the same fists */
  const HAND_SIZE = { bram: 1.1 };
  const GLOVE = { 'hero-male': [104, 75, 63], 'hero-female': [110, 78, 68], 'bram': [107, 69, 48], 'sigrid': [104, 72, 55], 'luna': [107, 72, 58], 'olwen': [92, 59, 44], 'orla': [110, 63, 44], 'kier': [116, 82, 71], 'mil': [111, 69, 47], 'nadia': [90, 61, 52] };   /* printed by the tool */
  const KINDS = new Set(['sword', 'knife', 'oldKnife', 'rapier', 'axe', 'hammer', 'log', 'spear', 'staff']);
  const OUT = .013, SIZE = 1.12, RAD = Math.PI / 180;   /* OUT: the shaft lies under the fingers, not in the middle of the fist */
  const pics = {}, pic = who => pics[who] || (pics[who] = Object.assign(new Image(), { src: `assets/tactics/grip-hands/${who}.webp?v=v98.1730` }));
  const elbows = (who, key, dir) => { const e = ELBOW[who]?.[key]; if (!e || dir === 'NE' || dir === 'NW') return null; pic(who); pic(who + '-back'); const m = dir === 'SE' ? -1 : 1, r = e.map(v => typeof v !== 'number' || m > 0 ? v : 180 - v), h = [...(HAND[who + '|' + key] || 'RL')]; r.m = m; r.own = e.map((v, i) => v === 'own' ? OWN[who + '|' + key + '|' + i] : null); r.hand = e.map(v => v == null ? null : h.shift()); return r };
  /* the unit vector from the shaft toward the wrist · an arm in line with the shaft: the side this camera sees of a weapon held forward */
  function side(e, a, m) {
    const r = a * RAD, q = e * RAD, d = [Math.cos(q), -Math.sin(q)]; let n = [Math.cos(r), Math.sin(r)]; const s = d[0] * n[0] + d[1] * n[1];
    if (Math.abs(s) < .4 ? m < 0 : s < 0) n = [-n[0], -n[1]]; return n;
  }
  /* tail = how much of the butt shows behind a big fist of the picture itself */
  /* the anchor's hands and the anchor moved so that the shaft runs under their fingers → { a, hands } | null */
  function hands(a, def) {
    if (!a?.e || !a.who || a.layer !== 'over' || !KINDS.has(def?.wk)) return null; const rest = a.a0 ?? a.a;
    const H = [[a.x, a.y], ...(a.f || [])].map((p, i) => ({ p, e: a.e[i], hand: a.e.hand?.[i], own: a.e.own?.[i], m: a.e.m || 1 })).filter(h => h.e != null); if (!H.length) return null;
    for (const h of H) { if (h.own) { h.q = h.p; continue } const n = side(h.e, rest, a.e.m || 1); h.wrist = n[0] * Math.cos(rest * RAD) + n[1] * Math.sin(rest * RAD) > 0 ? 1 : -1; h.back = (h.hand === 'R') !== (h.wrist * (a.e.m || 1) > 0); h.q = [h.p[0] - n[0] * OUT, h.p[1] - n[1] * OUT] }
    return { a: { ...a, x: H[0].q[0], y: H[0].q[1], f: H.length > 1 ? H.slice(1).map(h => h.q) : undefined, e: undefined, tail: H[H.length - 1].own ? .085 : 0 }, hands: H };
  }
  /* the old fingers in the glove's colour, so none look out behind the new hand (made once per picture) */
  const done = new WeakMap();
  function patch(img, who, pts) {
    const key = pts.map(p => p.map(v => v.toFixed(3))).join(), C = done.get(img); if (C?.key === key) return C.cv; let cv = null;
    try {
      const N = img.naturalWidth || img.width, R = .05 * 384, g = (cv = document.createElement('canvas')).getContext('2d', { willReadFrequently: true }); cv.width = cv.height = N; g.drawImage(img, 0, 0, N, N);
      const D = g.getImageData(0, 0, N, N), d = D.data, G = GLOVE[who];
      const raw = d.slice(), skin = i => raw[i + 3] ? Math.min(1, Math.max(0, (raw[i] - 125) / 30)) * Math.min(1, Math.max(0, (raw[i] - raw[i + 2] - 25) / 15)) : 0;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4; let r = 9, w = 0; for (const p of pts) r = Math.min(r, Math.hypot(x - p[0] * N, y - p[1] * N) / R);
        /* the skin and its reddish outline: 2 px round every skin pixel */
        if (r < 1) for (let v = Math.max(0, y - 2); v <= Math.min(N - 1, y + 2); v++) for (let u = Math.max(0, x - 2); u <= Math.min(N - 1, x + 2); u++) w = Math.max(w, skin((v * N + u) * 4));
        w *= Math.min(1, (1 - r) * 6); if (!(w > 0)) { d[i + 3] = 0; continue }
        const l = Math.min(1.25, .35 + (.3 * raw[i] + .59 * raw[i + 1] + .11 * raw[i + 2]) / 260); for (let c = 0; c < 3; c++) d[i + c] = raw[i + c] * (1 - w) + G[c] * l * w }
      g.putImageData(D, 0, 0);
    } catch (e) { cv = null }
    if (img.complete !== false) done.set(img, { key, cv }); return cv;
  }
  /* after the weapon: glove over the old fingers, the weapon again there, the closed hands · false = not ready, the old fist is used */
  function draw(g, img, flipped, a, size, x0, y0, weapon) {
    const ok = i => i.complete && i.naturalWidth, palm = pic(a.who), back = pic(a.who + '-back'); if (!ok(palm) || !ok(back) || !GLOVE[a.who]) return false; const N = img.naturalWidth || img.width, New = a.hands.filter(h => !h.own), P = New.map(q => flipped ? [1 - q.p[0], q.p[1]] : q.p), cv = a.who === 'luna' || !New.length ? null : patch(img, a.who, P);
    if (cv) { g.save(); if (flipped) { g.translate(2 * x0 + size, 0); g.scale(-1, 1) } g.drawImage(cv, x0, y0, size, size); g.restore() }
    g.save(); g.beginPath(); const R = .052 * 384 / N * size; for (const { p } of New) { g.moveTo(x0 + p[0] * size + R, y0 + p[1] * size); g.arc(x0 + p[0] * size, y0 + p[1] * size, R, 0, 7) } g.clip(); weapon(); g.restore();
    const r = a.a * RAD, t = [Math.sin(r), -Math.cos(r)], px = size / N * .53 * SIZE * (HAND_SIZE[a.who] || 1);
    for (const { q, e, wrist, back: b } of New) {
      const u = (q[0] - a.x) * t[0] + (q[1] - a.y) * t[1], n = [Math.cos(r) * wrist, Math.sin(r) * wrist], along = Math.cos(e * RAD) * t[0] - Math.sin(e * RAD) * t[1];
      g.save(); g.translate(x0 + (a.x + t[0] * u) * size, y0 + (a.y + t[1] * u) * size); g.rotate(r); g.scale(-wrist, 1); g.rotate(Math.asin(Math.max(-1, Math.min(1, along))) * (a.who === 'bram' ? .6 : .35));   /* Bram's forearm comes in low from the side: his hand leans with it */
      g.drawImage(b ? back : palm, -37 * px, -31 * px, 64 * px, 64 * px); g.restore();
    }
    for (const { p, own, m } of a.hands) if (own) {
      g.save(); g.beginPath(); own.forEach(([dx, dy], i) => g[i ? 'lineTo' : 'moveTo'](x0 + (p[0] + dx * m) * size, y0 + (p[1] + dy) * size)); g.clip();
      if (flipped) { g.translate(2 * x0 + size, 0); g.scale(-1, 1) } g.drawImage(img, x0, y0, size, size); g.restore();
    }
    return true;
  }
  root.GripHands = { ELBOW, GLOVE, elbows, hands, draw, preload: who => { pic(who); pic(who + '-back') } };
})(window);
