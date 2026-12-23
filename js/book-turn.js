/* THE PAGE TURN of the card book (สมุดผนึก): one sheet of the book's own page picture, bent like real paper and lit with WebGL — replaces the 20 frame pictures of v98.904.
   • the cards travel WITH the paper: the open spread and the next one are each turned into a picture (an SVG copy of the page's own elements) and laid on the two sides of the sheet
   • the book itself is not redrawn: this canvas lies over .cb-open and holds only the cards, the sheet and its shadow, so the cover never blinks
   • no WebGL / a copy that is not ready in time / reduced motion: the page is switched as before, never a half-drawn turn
   API: BookTurn.warm(el) · BookTurn.shot(el) → Promise<picture|null> · BookTurn.play(el, dir, from, to, done) → false when it cannot draw */
(function () {
  'use strict';
  const BOOK = 'assets/ui/cardbook3-open.webp', MASK = 'assets/ui/cardbook3-page.webp';
  const MS = 620, W = 1672, H = 941, MX = 70, MY = 135;   /* book size in its own pixels · the canvas reaches past the book, the lifted sheet stands higher than the cover */
  const abs = u => new URL(u, document.baseURI).href;
  let gl = null, cv = null, P = null, T = null, warm = null, dead = false, NIDX = 0, va, ve, F, run = 0;
  const SW = 400, SH = 225;

  const VIEW = `uniform vec4 view;vec4 clip(vec2 b,float z){return vec4((b.x+view.x)/view.z*2.-1.,1.-(b.y+view.y)/view.w*2.,z,1.);}`;
  const QUAD = 'out vec2 q;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1);q=p;gl_Position=vec4(p*2.-1.,0,1);}';
  /* the sheet: angle at the spine + a bend that leads, then trails; summed along the paper so its length never changes */
  const SHEET = VIEW + `layout(location=0) in vec2 uv;uniform float t,sdw;out vec2 P;out float ph,Z;
const float PI=3.14159265;float es(float x){x=clamp(x,0.,1.);return x*x*x*(x*(x*6.-15.)+10.);}
void main(){float v=uv.y,tt=clamp(t*1.10-.10*(1.-v),0.,1.),th=PI*mix(es(tt),tt,.18);th*=smoothstep(0.,.02,tt);th=mix(th,PI,smoothstep(.98,1.,tt));
float d=1.15*sin(2.*PI*tt);if(d<0.)d*=.8;float x=0.,z=0.,f=0.;const int N=48;
for(int i=0;i<N;i++){float a=(float(i)+.5)/float(N);f=clamp(th+d*(a-.38),0.,PI);float w=clamp(uv.x*float(N)-float(i),0.,1.)/float(N);x+=cos(f)*w;z+=sin(f)*w;}
f=clamp(th+d*(uv.x-.38),0.,PI);ph=f;float w=mix(752.,750.,tt);x*=w;z*=w;Z=z;P=uv;
vec2 p=vec2(835.+x,v*941.);float k=5200./(5200.-z);p=vec2(835.,470.)+(p-vec2(835.,470.))*k;p.y-=z*.035;if(sdw>.5)p+=vec2(z*.22,z*.10);gl_Position=clip(p,-z/2000.);}`;
  const under = `uniform sampler2D cA,cB,shd,mask;uniform float on;uniform vec4 view;in vec2 q;out vec4 o;
void main(){vec2 b=vec2(q.x,1.-q.y)*view.zw-view.xy,u=b/vec2(1672.,941.);vec4 c=vec4(0.);if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.)c=b.x<835.?texture(cA,u):texture(cB,u);
float in_=step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.);float s=texture(shd,q).r*.62*in_*texture(mask,u).r;o=vec4(c.rgb*(1.-s)+vec3(.11,.055,.02)*s,c.a+s*(1.-c.a));}`;
  const leaf = `uniform sampler2D book,cA,cB,mask;in vec2 P;in float ph,Z;out vec4 o;
void main(){bool fr=gl_FrontFacing;vec2 u=vec2(fr?835.+P.x*752.:835.-P.x*750.,P.y*941.)/vec2(1672.,941.);float a=texture(mask,u).r;if(a<.01)discard;
vec4 c=fr?texture(cA,u):texture(cB,u);vec3 k=texture(book,u).rgb*(1.-c.a)+c.rgb;vec3 n=fr?vec3(-sin(ph),0.,cos(ph)):vec3(sin(ph),0.,-cos(ph));
float l=max(dot(n,normalize(vec3(-.42,0.,.9))),0.)/.906,s=min(mix(.68,1.,smoothstep(0.,1.,l)),1.),lift=smoothstep(2.,60.,Z);s=mix(1.,s+.035*lift,lift);
k*=s*mix(vec3(1.),vec3(1.,.95,.86),1.-s);o=vec4(k*a,a);}`;
  const shade = `uniform sampler2D mask;in vec2 P;in float ph,Z;out vec4 o;void main(){vec2 u=vec2(835.+P.x*752.,P.y*941.)/vec2(1672.,941.);o=vec4(texture(mask,u).r*smoothstep(3.,90.,Z)*(1.-.35*smoothstep(150.,760.,Z)));}`;
  const blur = `uniform sampler2D s;uniform vec2 d;in vec2 q;out vec4 o;void main(){float a=0.,w=0.;for(int i=-8;i<=8;i++){float g=exp(-float(i*i)/28.);a+=texture(s,q+d*float(i)).r*g;w+=g;}o=vec4(a/w);}`;

  const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, '#version 300 es\nprecision highp float;\n' + src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s) || 'shader'); return s };
  const program = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, shader(gl.VERTEX_SHADER, v)); gl.attachShader(p, shader(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p) || 'link'); return p };
  function texture(img, old) {
    const t = old || gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  }
  const picture = src => { const i = new Image(); i.src = abs(src); return i.decode().then(() => i) };
  function setup() {
    cv = document.createElement('canvas'); cv.className = 'cb-sheet'; cv.setAttribute('aria-hidden', 'true');
    gl = cv.getContext('webgl2', { antialias: true, premultipliedAlpha: true, alpha: true }); if (!gl) throw Error('no webgl2');
    cv.addEventListener('webglcontextlost', () => { dead = true; warm = null });
    P = { under: program(QUAD, under), leaf: program(SHEET, leaf), shade: program(SHEET, shade), blur: program(QUAD, blur) };
    const NX = 90, NY = 24, vb = [], ib = [];
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) vb.push(i / NX, j / NY);
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, c = a + NX + 1; ib.push(a, c, a + 1, a + 1, c, c + 1) }
    NIDX = ib.length; ve = gl.createVertexArray(); va = gl.createVertexArray(); gl.bindVertexArray(va);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vb), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ib), gl.STATIC_DRAW);
    F = [0, 1].map(() => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, SW, SH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
      const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f } });
  }
  const use = (p, o) => { gl.useProgram(p); let n = 0; for (const k in o) { const l = gl.getUniformLocation(p, k), v = o[k]; if (!l) continue; if (v instanceof WebGLTexture) { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, v); gl.uniform1i(l, n++) } else if (Array.isArray(v)) gl['uniform' + v.length + 'f'](l, ...v); else gl.uniform1f(l, v) } };
  /* t 0..1: the right page of A lifts and falls to the left as the left page of B */
  function draw(a, b, t) {
    const U = { book: T.book, mask: T.mask, cA: a, cB: b, t, view: [MX, MY, W + 2 * MX, H + 2 * MY] };
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.viewport(0, 0, SW, SH); gl.bindFramebuffer(gl.FRAMEBUFFER, F[0].f); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindVertexArray(va); gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE); use(P.shade, { ...U, sdw: 1 }); gl.drawElements(gl.TRIANGLES, NIDX, gl.UNSIGNED_SHORT, 0); gl.blendEquation(gl.FUNC_ADD); gl.disable(gl.BLEND);
    gl.bindVertexArray(ve); const r = .6 + Math.sin(Math.PI * t);
    for (let i = 0; i < 2; i++) { gl.bindFramebuffer(gl.FRAMEBUFFER, F[1].f); use(P.blur, { s: F[0].t, d: [r / SW, 0] }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.bindFramebuffer(gl.FRAMEBUFFER, F[0].f); use(P.blur, { s: F[1].t, d: [0, r / SH] }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4) }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); use(P.under, { ...U, shd: F[0].t }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(va); use(P.leaf, { ...U, sdw: 0 }); gl.drawElements(gl.TRIANGLES, NIDX, gl.UNSIGNED_SHORT, 0);
  }
  const ready = () => !!T && !dead;
  function warmUp() {
    if (warm) return warm;
    return warm = Promise.all([picture(BOOK), picture(MASK)]).then(([b, m]) => { dead = false; setup(); const none = document.createElement('canvas'); none.width = none.height = 1; T = { book: texture(b), mask: texture(m), none: texture(none), a: null, b: null }; draw(T.none, T.none, .3); return true })
      .catch(e => { dead = true; T = null; console.warn('[book-turn] page switches without the turn:', e && e.message); return false });
  }

  /* ---- a page as a picture ---- */
  const PROPS = ['display', 'position', 'top', 'right', 'bottom', 'left', 'z-index', 'box-sizing', 'width', 'height', 'min-width', 'min-height', 'max-width', 'max-height', 'margin-top', 'margin-right', 'margin-bottom', 'margin-left', 'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
    'border-top', 'border-right', 'border-bottom', 'border-left', 'border-top-left-radius', 'border-top-right-radius', 'border-bottom-left-radius', 'border-bottom-right-radius', 'border-image-source', 'border-image-slice', 'border-image-width', 'border-image-outset', 'border-image-repeat',
    'background-color', 'background-image', 'background-size', 'background-position', 'background-repeat', 'background-clip', 'background-origin', 'background-blend-mode', 'box-shadow', 'opacity', 'filter', 'transform', 'transform-origin', 'mix-blend-mode', 'isolation', 'overflow-x', 'overflow-y', 'clip-path', 'visibility',
    'mask-image', 'mask-size', 'mask-position', 'mask-repeat', 'object-fit', 'object-position', 'aspect-ratio',
    'flex-direction', 'flex-wrap', 'flex-grow', 'flex-shrink', 'flex-basis', 'align-items', 'align-content', 'align-self', 'justify-content', 'justify-items', 'justify-self', 'order', 'row-gap', 'column-gap', 'grid-template-columns', 'grid-template-rows', 'grid-row-start', 'grid-row-end', 'grid-column-start', 'grid-column-end', 'float', 'vertical-align',
    'color', 'font-family', 'font-size', 'font-weight', 'font-style', 'line-height', 'letter-spacing', 'text-align', 'text-transform', 'text-shadow', 'text-decoration-line', 'white-space', 'word-break', 'overflow-wrap', 'text-overflow', '-webkit-text-stroke-width', '-webkit-text-stroke-color', '-webkit-text-fill-color', '-webkit-line-clamp', '-webkit-box-orient', 'paint-order'];
  const DATA = new Map();   /* address → data address */
  const asData = blob => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(blob) });
  /* card art is kept at twice its size on the page, not at its full size: the copy is made in a moment instead of half a second */
  function inline(url, px) {
    if (!url || url.startsWith('data:')) return Promise.resolve(url);
    const key = px ? url + '@' + (px = Math.ceil(px / 128) * 128) : url; let p = DATA.get(key); if (p) return p;
    p = fetch(url).then(r => { if (!r.ok) throw Error(url); return r.blob() }).then(async b => {
      if (px && self.OffscreenCanvas && /webp|png|jpe?g/.test(b.type)) { const im = await createImageBitmap(b); if (im.width > px * 1.3) { const s = px / im.width, o = new OffscreenCanvas(px, Math.max(1, Math.round(im.height * s))), c = o.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(im, 0, 0, o.width, o.height); b = await o.convertToBlob({ type: 'image/webp', quality: .92 }) } im.close() }
      return asData(b) }).catch(() => ''); DATA.set(key, p); return p;
  }
  let fonts = null;
  /* a picture cannot see the page's fonts: every font file the page declares goes in with it */
  const fontCss = () => fonts || (fonts = Promise.all([...document.styleSheets].flatMap(sh => { let r = []; try { r = [...sh.cssRules] } catch (e) { } return r.filter(x => x instanceof CSSFontFaceRule).map(x => {
    const m = x.cssText.match(/url\("?([^")]+)"?\)/); if (!m) return ''; return inline(new URL(m[1], sh.href || document.baseURI).href).then(d => d ? x.cssText.split(m[0]).join(`url("${d}")`) : '') }) })).then(a => a.join('')));
  const dpr = () => Math.min(2, window.devicePixelRatio || 1);
  /* copy what is on the open page (cards, counter, arrows) → picture the size of the book */
  async function shot(el) {
    if (!el || !el.isConnected) return null;
    const box = el.getBoundingClientRect(); if (box.width < 50) return null;
    const jobs = [], scale = el.offsetWidth ? box.width / el.offsetWidth : 1;
    const style = (cs, node, wide) => {
      let s = ''; for (const p of PROPS) { const v = cs.getPropertyValue(p); if (v && v !== 'none' && v !== 'normal' && v !== 'auto') s += p + ':' + v + ';' }
      node.setAttribute('style', s + 'transition:none;animation:none;');
      for (const p of ['background-image', 'border-image-source', 'mask-image']) { const v = cs.getPropertyValue(p); if (!v || !v.includes('url(')) continue;
        jobs.push(Promise.all([...v.matchAll(/url\("?([^")]+)"?\)/g)].map(m => inline(m[1], p === 'border-image-source' ? 0 : wide).then(d => [m[0], d]))).then(r => { let x = v; for (const [a, d] of r) x = x.split(a).join(d ? `url("${d}")` : 'none'); node.style.setProperty(p, x) })) }
    };
    const copy = src => {
      if (src.nodeType === 3) return document.createTextNode(src.data);
      if (src.nodeType !== 1 || src.classList.contains('cb-close') || src.classList.contains('cb-sheet')) return null;
      const cs = getComputedStyle(src); if (cs.display === 'none') return null;
      const isImg = src.tagName === 'IMG', isSvg = src instanceof SVGElement, wide = src.offsetWidth * scale * dpr() || 0;
      if (isSvg) { const c = src.cloneNode(true); c.style.width = cs.width; c.style.height = cs.height; c.style.color = cs.color; return c }
      const out = document.createElement(isImg ? 'img' : 'div'); style(cs, out, wide);
      if (/\bcb-(page|nav)\b/.test(src.className)) out.style.opacity = '1';   /* hidden in the document while the sheet moves */
      if (isImg) { if (src.currentSrc || src.src) jobs.push(inline(src.currentSrc || src.src, wide).then(d => { if (d) out.setAttribute('src', d) })); return out }
      if (/^(BUTTON)$/.test(src.tagName) && !/flex|grid/.test(cs.display)) { out.style.display = cs.display.startsWith('inline') ? 'inline-flex' : 'flex'; out.style.alignItems = 'center'; out.style.justifyContent = 'center' }
      const side = w => { const ps = getComputedStyle(src, w); if (!ps.content || ps.content === 'none' || ps.content === 'normal' || ps.display === 'none') return; const n = document.createElement('div'); style(ps, n, wide); const m = ps.content.match(/^"((?:[^"\\]|\\.)*)"$/); if (m) n.textContent = m[1]; out.append(n) };
      side('::before'); for (const k of src.childNodes) { const c = copy(k); if (c) out.append(c) } side('::after'); return out;
    };
    const page = copy(el); if (!page) return null;
    page.style.cssText += `;position:relative;left:0;top:0;margin:0;transform:none;filter:none;box-shadow:none;width:${el.offsetWidth}px;height:${el.offsetHeight}px;overflow:hidden`;
    const [css] = await Promise.all([fontCss(), ...jobs]); page.style.background = 'none';   /* the paper is the book's own */
    const w = Math.round(box.width * dpr()), h = Math.round(box.height * dpr()), z = w / el.offsetWidth;
    const root = document.createElement('div'); root.setAttribute('xmlns', 'http://www.w3.org/1999/xhtml'); root.setAttribute('style', `width:${el.offsetWidth}px;height:${el.offsetHeight}px`); root.append(page);
    const xml = new XMLSerializer().serializeToString(root).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><style>${css}</style><g transform="scale(${z})"><foreignObject width="${el.offsetWidth}" height="${el.offsetHeight}">${xml}</foreignObject></g></svg>`;
    const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await im.decode(); return im;
  }

  /* begin(): the open spread as it lies, drawn by the canvas (the elements under it may now change) → go(next, done): the turn itself */
  function begin(el, dir, from) {
    if (!ready() || !el || !el.isConnected) return null;
    const id = ++run, back = dir < 0; let A, B, ended = false;
    const end = done => { if (ended) return; ended = true; if (id === run) { cv.remove(); el.classList.remove('cb-turning') } done?.() };
    const lost = e => { console.warn('[book-turn]', e); return null };
    try {
      if (from) T.a = texture(from, T.a);
      const old = from ? T.a : T.none, r = el.getBoundingClientRect(), k = r.width / W * dpr();
      cv.width = Math.round((W + 2 * MX) * k); cv.height = Math.round((H + 2 * MY) * k);
      cv.style.cssText = `position:absolute;pointer-events:none;z-index:5;left:${-MX / W * 100}%;top:${-MY / H * 100}%;width:${(W + 2 * MX) / W * 100}%;height:${(H + 2 * MY) / H * 100}%`;
      A = back ? T.none : old; B = back ? old : T.none; draw(A, B, back ? .999 : .001); el.append(cv); el.classList.add('cb-turning');
    } catch (e) { cv?.remove(); el.classList.remove('cb-turning'); return lost(e) }
    return {
      go(to, done) {
        try { const next = to ? (T.b = texture(to, T.b)) : T.none; if (back) A = next; else B = next } catch (e) { lost(e); return end(done) }
        let t0 = 0;
        const frame = now => { if (ended) return; if (id !== run || dead || !cv.isConnected) return end(done); t0 ||= now; const t = (now - t0) / MS; if (t >= 1) return end(done); const u = Math.min(.999, Math.max(.001, t)); draw(A, B, back ? 1 - u : u); requestAnimationFrame(frame) };
        requestAnimationFrame(frame); setTimeout(() => end(done), MS + 1500);   /* a hidden tab gets no frames: never leave the book covered */
      }
    };
  }
  window.BookTurn = { warm: warmUp, shot, begin, ready, MS };
})();
