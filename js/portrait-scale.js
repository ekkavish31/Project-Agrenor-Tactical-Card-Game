/* v98.1646 · ผู้สร้างสั่ง 25 ธ.ค. 2026: two people who talk stand at the heights they have in battle.
   P[set] = [eye height in battle, picture size, eye row in the picture (%), {mood: its own eye row}]
     eye height   px from the ground to the eyes in the battle line-up (the male lead = 278) · read by eye from the standing pictures at their battle size, about ±3 px
                  corvin mierris lorrik serrien vik irene clerk torben boss have no battle picture: an estimate
     picture size how much larger or smaller the picture is drawn so that every head is as big as the lead's
   fit(src) → {top, height} in parts of the stand (the lead's picture = 1 high), or null for a picture that is not listed (monsters, bosses): drawn as before.
   Used by js/story-actors.js and js/battle-talk.js. A new portrait set needs a row here. */
(function (root) {
  'use strict';
  const LEAD = 278, LEAD_ROW = .36, PER_PX = .00477;   /* the lead's eyes stand at 36 % of the stand · one battle px = the lead's portrait head ÷ the lead's battle head */
  const LOWEST = .932;                                 /* the cut edge of a raised picture stays behind the bar at the bottom of the screen */
  const P = {
    'hero-male': [278, 0.99, 26.0, {'angry': 26.7, 'calm': 25.4, 'happy': 25.3, 'neutral': 25.4, 'sad': 28.5, 'worry': 25.0}],
    'hero-female': [263, 1.04, 26.0, {'angry': 24.4, 'sad': 30, 'worry': 25.1}],
    'kier': [290, 1.16, 26.0, {'worry': 26.6}],
    'bram': [330, 1.3, 37.0, {'angry': 37.5}],
    'ren': [280, 1.3, 35.0, {'angry': 35.6}],
    'berg': [302, 0.95, 26.0, {'angry': 26.7}],
    'olwen': [227, 1.24, 41.5, {'happy': 40.7, 'worry': 45.5}],
    'sigrid': [323, 1.28, 28.0],
    'luna': [270, 1.21, 28.5, {'angry': 29.0, 'worry': 29.3}],
    'nadia': [270, 1.13, 28.5, {'angry': 27.8, 'happy': 27.8, 'worry': 27.1}],
    'orla': [270, 1.3, 32.0],
    'mil': [265, 1.18, 29.0, {'angry': 30, 'worry': 29.5}],
    'oren': [300, 1.14, 17.0, {'angry': 17.5, 'worry': 19}],
    'gus': [310, 1.3, 33.0, {'happy': 31.9, 'worry': 33.8}],
    'grev': [303, 1.3, 31.5, {'worry': 32.4}],
    'hugo': [303, 1.01, 18.5],
    'marta': [282, 1.23, 31.0, {'worry': 31.8}],
    'may': [280, 1.22, 27.5],
    'mira': [282, 1.26, 31.0],
    'lin': [230, 0.97, 25.0],
    'saf': [302, 1.23, 21.0, {'angry': 21.9, 'worry': 22.4}],
    'tom': [298, 1.22, 31.0],
    'pip': [253, 1.09, 22.0, {'angry': 23.3, 'happy': 21.4, 'worry': 23.3}],
    'pim': [240, 0.86, 30.0, {'happy': 29.3}],
    'guard': [293, 0.9, 24.0],
    'story/darren': [285, 1.25, 28.0, {'angry': 29.9, 'worry': 30.2}],
    'story/helga': [280, 1.18, 21.5, {'angry': 25.9, 'worry': 25.4}],
    'story/ingrid': [278, 0.96, 20.0],
    'story/torben': [290, 0.91, 26.0],
    'story/corvin': [298, 1.25, 31.5, {'angry': 32.1, 'worry': 32.4}],
    'story/mierris': [282, 1.26, 26.0, {'worry': 25.4}],
    'story/lorrik': [292, 1.3, 31.5, {'angry': 32.3, 'worry': 32.7}],
    'story/serrien': [292, 1.3, 35.5, {'worry': 36.5}],
    'story/vik': [290, 1.25, 34.5, {'angry': 35.1, 'worry': 35.4}],
    'story/irene': [281, 1.15, 21.0, {'angry': 21.6, 'worry': 21.6}],
    'hilda': [280, 0.98, 26.0, {'angry': 26.7, 'surprised': 26.7}],
    'bryn': [299, 0.99, 20.0],
    'ella': [283, 0.98, 24.0, {'angry': 24.6}],
    'joe': [305, 0.95, 20.0],
    'ken': [310, 0.96, 24.0],
    'finn': [277, 1.01, 26.0],
    'shep': [297, 1.1, 23.0],
    'tess': [280, 1.03, 22.0],
    'ash': [282, 0.97, 23.0, {'angry': 24.2}],
    'pell': [300, 0.98, 22.0],
    'story/vera': [278, 0.93, 19.0],
    'mom': [283, 0.97, 19.0, {'angry': 17.9, 'sad': 22}],
    'story/clerk': [265, 0.9, 20.0],
    'story/boss': [302, 1.07, 17.0],
    /* v98.1697 · town people: no battle picture, the heights are estimates (a child 226-242, a woman about 280, a man about 296) */
    'local/anna': [280, 0.82, 23.0],
    'local/benedict': [288, 0.78, 14.0],
    'local/bodil': [300, 0.80, 20.0],
    'local/brann': [308, 0.78, 16.0],
    'local/carter': [296, 0.87, 21.0],
    'local/damien': [302, 0.87, 18.0],
    'local/diver': [281, 0.87, 17.0],
    'local/edrin': [298, 0.81, 18.0],
    'local/elder': [290, 0.83, 18.0],
    'local/fergus': [292, 0.84, 20.0],
    'local/foreman': [308, 0.78, 13.0],
    'local/gareth': [300, 0.83, 23.0],
    'local/granny': [230, 0.87, 28.0],
    'local/greta': [282, 0.86, 20.0],
    'local/halda': [262, 0.81, 19.0],
    'local/harold': [298, 0.82, 19.0],
    'local/ingvar': [302, 0.84, 17.0],
    'local/ivy': [280, 0.87, 19.0],
    'local/keeper': [270, 0.74, 19.0],
    'local/lis': [238, 0.87, 21.0],
    'local/marla': [285, 0.85, 20.0],
    'local/meril': [274, 0.87, 19.0],
    'local/millboss': [303, 0.87, 21.0],
    'local/nyla': [276, 0.87, 27.0],
    'local/odette': [286, 0.87, 20.0],
    'local/odric': [290, 0.78, 15.0],
    'local/oswin': [288, 0.86, 25.0],
    'local/rafter': [295, 0.87, 24.0],
    'local/renald': [298, 0.81, 17.0],
    'local/rowland': [306, 0.81, 18.0],
    'local/sabine': [282, 0.87, 22.0],
    'local/sanna': [226, 0.87, 25.0],
    'local/scout': [296, 0.82, 17.0],
    'local/seedman': [292, 0.87, 20.0],
    'local/selda': [284, 0.87, 22.0],
    'local/signe': [280, 0.79, 18.0],
    'local/silas': [300, 0.81, 16.0],
    'local/surveyor': [295, 0.82, 22.0],
    'local/telma': [270, 0.87, 22.0],
    'local/toby': [242, 0.87, 25.0],
    'local/trader': [299, 0.83, 17.0],
    'local/valen': [296, 0.77, 18.0],
    'local/warden': [290, 0.81, 12.0],
    'local/wharf': [304, 0.87, 18.0]
  };
  function fit(src) {
    const m = String(src || '').replace(/[?#].*$/, '').match(/portraits\/(.+)-([a-z]+)\.webp$/), r = m && P[m[1]]; if (!r) return null;
    const row = (r[3]?.[m[2]] ?? r[2]) / 100, height = r[1]; let top = LEAD_ROW - (r[0] - LEAD) * PER_PX - row * height;
    if (top + height < LOWEST) top = LOWEST - height;
    return { top, height };
  }
  /* an <img> inside a stand whose height is the lead's picture */
  function apply(im, src) { const f = fit(src); im.classList.toggle('fit', !!f); im.style.top = f ? (f.top * 100).toFixed(1) + '%' : ''; im.style.height = f ? (f.height * 100).toFixed(1) + '%' : ''; return !!f }
  root.PortraitScale = { P, fit, apply };
})(globalThis);
