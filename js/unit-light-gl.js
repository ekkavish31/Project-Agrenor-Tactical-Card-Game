/* v98.1734 · UNIT LIGHT (user, 28 Dec 2026): the painted 2D fighters take the light of the place they stand in, so they no longer look pasted on it.
     · the tone of the scene: moonlight, a mine, glowing rock (T.light of js/field-r19.js) · by day nothing changes and nothing is drawn, except while a spell burns
     · warm light and a lit edge from the real lamps, braziers and fires near them (FieldR18.glows, filled by glow() in js/field-r19.js), on the side the fire is on, with its flicker
     · the light of a spell on everybody near it, in the spell's colour (FieldImpact.lights, js/field-live-hit.js)
   How: once a frame every fighter is painted small into one picture (their figures only, no bars), WebGL turns that into two light pictures: what darkens (multiply) and what is added (screen),
   and each is laid over its own fighter. The fighter itself is never redrawn from the small picture, so faces and lines stay as sharp as before.
   The roundness of a body is read from its outline. No WebGL, quality "low", or a failure = nothing is laid, the fighters look as before.
     UnitLight.frame(X)  X = { L: FieldLive, t, units, box(u) → [x, y, w, h] in canvas px, paint(ctx, u, x, y, k) , effects, lantern(u) }      UnitLight.lay(g, u, alpha) after the fighter was drawn */
(function (root) {
  'use strict';
  /* what is left of the painted colours in each kind of light, the main light (moon, opening of the mine …) and where it stands (the same as the place's own) */
  const TONE = { night: { amb: [.56, .60, .80], key: [.36, .40, .50] }, mine: { amb: [.66, .60, .60], key: [.30, .25, .20] }, ember: { amb: [.72, .60, .58], key: [.30, .22, .16] }, day: { amb: [1, 1, 1], key: [0, 0, 0] } };
  const SUN = [-26, 62, 34].map(x => x / Math.hypot(26, 62, 34)), MAX = 5, K = .5, CHEST = .95;
  let gl = null, cv = null, tex = null, U = {}, dead = false, atlas = null, out = null, slots = new Map();
  const VS = 'attribute vec2 p;varying vec2 v;uniform vec4 box;uniform vec2 size;void main(){v=box.xy+(p*.5+.5)*box.zw;gl_Position=vec4(p.x,-p.y,0.,1.);}';
  const FS = `precision highp float;varying vec2 v;uniform sampler2D s;uniform vec4 box;uniform vec2 size;uniform float r,mode;uniform vec3 amb,key,kd,ld[${MAX}],lc[${MAX}];
float A(vec2 o){vec2 q=v+o;vec2 e=step(box.xy,q)*step(q,box.xy+box.zw);return texture2D(s,q/size).a*e.x*e.y;}
void main(){vec4 c=texture2D(s,v/size);if(c.a<.04){gl_FragColor=vec4(0.);return;}
 vec2 n=vec2(0.);for(int i=0;i<10;i++){float a=float(i)*.6283;vec2 d=vec2(cos(a),sin(a));n+=d*((1.-A(d*r))*.6+(1.-A(d*r*2.6))*.4);}n*=.30;float m=length(n);n*=min(1.,.97/max(m,.001));m=min(m,.97);
 vec3 N=vec3(n.x,-n.y,sqrt(1.-m*m)),col=c.rgb/c.a,L=amb+key*max(0.,(dot(N,kd)+.35)/1.35),rim=vec3(0.);float edge=smoothstep(.45,.95,m);
 rim+=key*edge*max(0.,dot(N,kd))*.35;
 for(int i=0;i<${MAX};i++){float d=dot(N,ld[i]);L+=lc[i]*max(0.,(d+.30)/1.30);rim+=lc[i]*edge*max(0.,dot(N.xy,ld[i].xy)+.10*ld[i].z)*1.15;}
 float a=smoothstep(.30,.85,c.a),lum=dot(col,vec3(.3,.59,.11));
 if(mode<.5)gl_FragColor=vec4(min(L,vec3(1.))*a,a);
 else{vec3 x=col*max(L-1.,vec3(0.))*1.7+rim*(.45+.9*lum);x=x/(1.+x*.45);gl_FragColor=vec4(x*a,max(x.r,max(x.g,x.b))*a);}}`;
  function init() {
    if (gl || dead) return !!gl;
    try {
      cv = document.createElement('canvas'); atlas = document.createElement('canvas'); out = document.createElement('canvas'); gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true }); if (!gl) throw 0;
      const sh = (k, src) => { const o = gl.createShader(k); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(o); return o }, pg = gl.createProgram();
      gl.attachShader(pg, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pg, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pg); if (!gl.getProgramParameter(pg, gl.LINK_STATUS)) throw gl.getProgramInfoLog(pg); gl.useProgram(pg);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); const l = gl.getAttribLocation(pg, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, tex = gl.createTexture()); for (const [p, x] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, p, x);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); for (const n of ['box', 'size', 'r', 'mode', 'amb', 'key', 'kd', 'ld', 'lc']) U[n] = gl.getUniformLocation(pg, n);
      cv.addEventListener('webglcontextlost', () => { gl = null; dead = true }); return true;
    } catch (e) { gl = null; dead = true; console.warn('unit-light', e); return false }
  }
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], eye = (B, d) => [dot(d, B.right), dot(d, B.up), -dot(d, B.fwd)];
  /* the strongest lights on a body whose chest is at p (metres): [{ d: direction seen from the camera, c: colour }] */
  function on(p, lamps, B) {
    const all = [];
    for (const l of lamps) {
      const d = [l.x - p[0], l.y - p[1], l.z - p[2]], far = Math.hypot(...d); if (far >= l.r) continue;
      const k = l.k * Math.min(1, Math.pow(Math.max(.9, far) / 2.5, -1.7)) * (1 - (far / l.r) ** 4) ** 2; if (k < .02) continue;
      const near = Math.max(0, 1 - far / .8), e = eye(B, d).map(x => x / Math.max(.01, far)), v = [e[0] * (1 - near), e[1] * (1 - near) + .25 * near, e[2] * (1 - near) + near], n = Math.hypot(...v) || 1;
      all.push({ k, d: v.map(x => x / n), c: l.c.map(x => x * k) });
    }
    return all.sort((a, b) => b.k - a.k).slice(0, MAX);
  }
  function frame(X) {
    slots.clear(); const { L, t, units } = X, F = root.FieldR18, kind = root.FieldR19?.light || 'day', tone = TONE[kind] || TONE.day, B = L?.basis; if (api.off || !B || !units.length || L.bird() > .5 || root.BattlePolish?.quality === 'low') return;
    const calm = root.matchMedia?.('(prefers-reduced-motion: reduce)').matches, lamps = (F?.glows || []).filter(l => l.on !== false).map((l, i) => ({ ...l, k: l.k * (l.fire && !calm ? .90 + .10 * Math.sin(t * .011 + i * 2.1) * Math.sin(t * .0067 + i) : 1) })), spells = root.FieldImpact?.lights?.(X.effects, t) || [];
    if (kind === 'day') lamps.length = 0; if (tone === TONE.day && !spells.length) return; if (!init()) return;
    /* a place for everybody in the small picture */
    const W = 1024, list = units.map(u => ({ u, b: X.box(u) })).filter(s => s.b); let k = K, h = 0;
    for (let go = 0; go < 6; go++, k *= .8) { let x = 0, y = 0, row = 0; for (const s of list) { s.w = Math.ceil(s.b[2] * k); s.h = Math.ceil(s.b[3] * k); if (x + s.w > W) { x = 0; y += row + 2; row = 0 } s.x = x; s.y = y; x += s.w + 2; row = Math.max(row, s.h) } h = y + row; if (h <= 1536 && list.every(s => s.w <= W)) break }
    if (!list.length || h < 2 || h > 2048) return; const H = Math.max(atlas.height, Math.ceil(h / 128) * 128); if (atlas.width !== W || atlas.height !== H) { atlas.width = cv.width = out.width = W; atlas.height = H; cv.height = out.height = H * 2 }
    const x = atlas.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H);
    for (const s of list) { x.save(); x.beginPath(); x.rect(s.x, s.y, s.w, s.h); x.clip(); X.paint(x, s.u, s.x - s.b[0] * k, s.y - s.b[1] * k, k); x.restore() }
    try {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas); gl.viewport(0, 0, W, H * 2); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(U.size, W, H); gl.uniform3fv(U.amb, tone.amb); gl.uniform3fv(U.key, tone.key); gl.uniform3fv(U.kd, eye(B, SUN));
      for (const s of list) {
        const u = s.u, wx = (u.vu - .5) * L.CELL, wz = (u.vv - .5) * L.CELL, y = root.FieldHeight ? FieldHeight.liftAt(u.vu, u.vv) / (TerrainHeight.LEVEL_PX * TerrainHeight.STEP) * L.LV : 0, l = on([wx, y + CHEST, wz], lamps.concat(spells), B), hand = X.lantern?.(u); if (hand) { l.length = Math.min(l.length, MAX - 1); l.push({ d: [.45, -.35, .82], c: [.34, .21, .08] }) }
        const ld = new Float32Array(MAX * 3), lc = new Float32Array(MAX * 3); l.forEach((q, i) => { ld.set(q.d, i * 3); lc.set(q.c, i * 3) }); gl.uniform3fv(U.ld, ld); gl.uniform3fv(U.lc, lc); gl.uniform4f(U.box, s.x, s.y, s.w, s.h); gl.uniform1f(U.r, Math.max(1.2, s.h * .014));
        for (const m of [0, 1]) { gl.uniform1f(U.mode, m); gl.viewport(s.x, H * 2 - (s.y + m * H) - s.h, s.w, s.h); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4) }
        slots.set(u, s);
      }
      const o = out.getContext('2d'); o.globalCompositeOperation = 'copy'; o.drawImage(cv, 0, 0);
    } catch (e) { slots.clear(); dead = true; gl = null; console.warn('unit-light', e) }
  }
  function lay(g, u, a = 1) {
    const s = slots.get(u); if (!s || a <= .01) return; const H = atlas.height; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.imageSmoothingQuality = 'medium';
    g.globalCompositeOperation = 'multiply'; g.drawImage(out, s.x, s.y, s.w, s.h, ...s.b); g.globalCompositeOperation = 'screen'; g.drawImage(out, s.x, s.y + H, s.w, s.h, ...s.b); g.restore();
  }
  const api = root.UnitLight = { frame, lay, on, TONE, off: false, get seen() { return slots.size }, get dead() { return dead } };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
