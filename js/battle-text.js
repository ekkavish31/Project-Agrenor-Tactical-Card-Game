/* v98.1582 · BATTLE TEXT — the damage numbers and words that rise over a fighter (user's pick, 23 Dec 2026: raised ivory and gold numerals, no outline, no frame).
   One hit = one block above the HP bar: the number on top, the reason and its icon under it. More hits on the same fighter add up in ONE number, one small needle per hit.
   Colour says what happened: ivory we hit · gold critical · red we are hit · green healing · orange / green burning, poison. Long Thai text is broken at spaces first, never inside a word.
   The numbers are drawn in WebGL from a distance picture made once per digit; they pop up, hold still, then burn away along the stroke like a one-use card.
   BattleText.push(list, unit, text, o) — o.crit, o.dot ('burn' …) · BattleText.draw(g, list, env) → the list that is still alive. js/town-battle.js floatText() is the only caller. */
(function (root) {
  'use strict';
  const NUM_FONT = 'assets/fonts/battle-num.woff2', ICON = k => 'assets/ui/status-cut/' + k + '.webp';
  const cl = v => Math.max(0, Math.min(1, v)), out3 = v => 1 - (1 - cl(v)) ** 3, back = (v, k = 1.7) => { v = cl(v) - 1; return 1 + (k + 1) * v ** 3 + k * v * v };
  const rnd = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v) };

  /* ---------- what the words are ---------- */
  const WORDS = {
    'CHARGE!': 'บุก', FOLLOW: 'ตามมา', HOLD: 'คุ้มกัน', AI: 'ให้ AI เล่น', MANUAL: 'สั่งเอง', CURED: 'หายจากอาการ', 'EVADE READY': 'พร้อมหลบ', WATCHTOWER: 'ตั้งหอยิง', OVERWATCH: 'ยิงรับ', COVERED: 'มีคนรับแทน', READY: 'แรงเต็ม', 'STAND FIRM': 'ยืนมั่น', 'CRYSTAL +1': 'คริสตัล +1', 'COUNTER READY': 'พร้อมสวนกลับ', MIRROR: 'พร้อมสะท้อน',
    UNDO: 'ย้อนกลับ', DOUSED: 'ดับไฟแล้ว', SWAP: 'สลับที่', ROOTED: 'ติดราก', MISS: 'หลบพ้น', BLOCKED: 'กันได้หมด', DOWN: 'ล้ม', COUNTER: 'สวนกลับ', FROZEN: 'แข็ง', 'FROZEN — SKIP': 'แข็งอยู่ ข้ามเทิร์น', 'SLEEP — SKIP': 'หลับอยู่ ข้ามเทิร์น', 'YOUR MOVE': 'ตาของคุณ', TARGET: 'เป้าหมาย',
  };
  const STARTS = [[/^AMBUSH /, 'ซุ่มโจมตี '], [/^FOCUS /, 'เพ่งสมาธิ '], [/^MARK /, 'ตรา '], [/^MOVE \+/, 'เดินเพิ่ม '], [/^STAMINA \+/, 'แรง +'], [/^STAMINA −/, 'แรง −'], [/^GUARD /, 'ตั้งรับ '], [/ ATK (\d)/, ' พลังโจมตี $1'], [/^ATK (\d)/, 'พลังโจมตี $1'], [/ATK ↑/, 'พลังโจมตีเพิ่ม'], [/^ป้องกัน −/, 'กันไว้ '], [/^กำบัง /, 'ที่กำบัง '], [/^เกราะ −/, 'เกราะลดไป ']];
  const HARM = { FALL: 'ตกจากที่สูง', 'ชน': 'กระแทก', BOUNCE: 'กระดอน', 'กระดอน': 'กระดอน', THORNS: 'โดนหนาม' };   /* "word −n": the number is damage, the word is the reason */
  const PICS = [['burn', /ไหม้/], ['poison', /พิษ/], ['freeze', /แข็ง/], ['stun', /สตันท์/], ['shock', /^ชา$/], ['weak', /อ่อนแรง/], ['sleep', /หลับ/], ['silence', /ใบ้|ผนึก/], ['root', /เถาวัลย์|ติดราก|ตรึง/], ['armor', /เกราะ/], ['guard', /กันได้|กันไว้|ตั้งรับ|กำบัง/], ['haste', /หลบ|เดินเพิ่ม|เดินฉุกเฉิน/], ['regen', /เมล็ด/], ['attack-up', /พลังโจมตี|สวนกลับ/], ['aim', /เป้าหมาย|ตรา|เปิดช่อง/]];
  /* v98.1680 · a multiplier or a bonus is a symbol and its number, never a sentence (user, 26 Dec 2026). The rules (js/flat-battle.js notes) keep their Thai wording for the log.
     Dark ink symbols of the cards sit on a cream seal; the three missing ones (flank, higher, lower) are drawn here in the same flat ink. */
  const ink = d => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">${d}</svg>`), CARD_SYM = k => 'assets/cards/paper/sym/' + k + '.webp', PACK = k => 'assets/icons/pack/' + k + '.webp';
  const SIDE = ink('<g fill="#54235f"><circle cx="48" cy="22" r="13"/><path d="M29 84V60a19 19 0 0 1 38 0v24z"/><path d="M4 36l18 18L4 72zM92 36L74 54l18 18z"/></g>');
  const HIGH = ink('<g fill="#1d6b52"><path d="M6 88V70h26V54h26V38h32v50z"/><path d="M28 6l20 22H36v18H20V28H8z"/></g>'), LOW = ink('<g fill="#8a4a12"><path d="M90 88V70H64V54H38V38H6v50z"/><path d="M68 46L48 24h12V6h16v18h12z"/></g>');
  const SIGNS = [[/^(ด้านหลัง|ข้างหลัง) /, CARD_SYM('behind'), 1], [/^ด้านข้าง /, SIDE, 1], [/^(ที่สูง|ขึ้นสูง) /, HIGH, 1], [/^ต่ำกว่า /, LOW, 1], [/^กำบัง /, CARD_SYM('def'), 1], [/^(กระโจนจากที่สูง|ระดับเดียวกัน) /, CARD_SYM('leap'), 1], [/^(ต่อยอด|แรงส่ง) /, CARD_SYM('evade'), 1], [/^ดูดเลือด /, CARD_SYM('heal'), 1],
    [/^ป้องกัน −/, ICON('guard')], [/^เกราะ(แตก)? /, ICON('armor')], [/^เสริมพลัง /, ICON('attack-up')], [/^ตรา ×/, ICON('aim')], [/^(ไม้เท้า|สมาธิ) /, PACK('magic')], [/^ซุ่ม /, PACK('eye')], [/^เปิดช่อง /, ICON('aim')], [/^ตั้งรับหน้า /, CARD_SYM('def'), 1], [/^หลบไว /, CARD_SYM('evade'), 1], [/^เฉียดไป /, CARD_SYM('evade'), 1], [/^จำทาง /, PACK('eye')]];
  const ELS = ['fire', 'water', 'light', 'dark', 'wind', 'ice', 'earth', 'nature', 'chaos'], elPic = name => { const W = root.ElementWheel; return 'assets/cards/elements/' + (ELS.find(id => W?.info(id)?.k === name) || 'fusion') + '.webp' };
  /* 'ด้านข้าง ×1.1' → { pic, seal, txt: '×1.1', down } · null = not a number note */
  function sym(raw) {
    const s = String(raw); let m;
    if ((m = /^(.+?) (ชนะ|แพ้) .+ ×([\d.]+)$/.exec(s))) return { pic: elPic(m[1]), seal: false, txt: '×' + m[3], down: +m[3] < 1 };
    if (!(m = /([×+−])([\d.]+)(%?)$/.exec(s))) return null; const e = SIGNS.find(([re]) => re.test(s)); if (!e) return null;
    return { pic: e[1], seal: !!e[2], txt: m[0], down: m[1] === '−' || m[1] === '×' && +m[2] < 1 };
  }
  const strip = s => s.replace(/[\p{Extended_Pictographic}\uFE0F✦☠☣⚡❄⬇]/gu, '').replace(/\s+/g, ' ').trim();
  function thai(s) { s = strip(s); if (WORDS[s]) return WORDS[s]; for (const [re, to] of STARTS) if (re.test(s)) return s.replace(re, to); return s }
  const picOf = s => PICS.find(([, re]) => re.test(s))?.[0] || null;
  /* a raw battle text → { n, kind, word } */
  function read(unit, raw, o) {
    const sg = sym(raw); if (sg) return { kind: 'word', sym: sg };
    const s = strip(String(raw)); let m; const ours = unit.side !== 'monster';
    if ((m = /^(?:(.+?) )?−(\d+)$/.exec(s)) && (!m[1] || HARM[m[1]])) return { n: +m[2], kind: o.dot ? (o.dot === 'burn' ? 'burn' : 'poison') : o.crit ? 'crit' : ours ? 'hurt' : 'hit', word: m[1] ? HARM[m[1]] : null, pic: o.dot ? picOf(thai(root.FlatBattle?.STATUS?.[o.dot]?.name || '')) : null };
    if ((m = /^\+(\d+)$/.exec(s))) return { n: +m[1], kind: 'heal' };
    if ((m = /^≈ −(\d+)$/.exec(s))) return { kind: 'word', word: 'ราว ' + m[1] + (/☠/.test(raw) ? ' ล้มได้' : '') };
    const w = thai(s); return w ? { kind: 'word', word: w, big: /^(หลบพ้น|กันได้หมด)$/.test(w) } : null;
  }

  /* ---------- line breaking ---------- */
  const mc = document.createElement('canvas').getContext('2d'), FT = s => `600 ${s}px KanitBattle,AgThai,system-ui,sans-serif`;
  let seg = null; try { seg = new Intl.Segmenter('th', { granularity: 'word' }) } catch (e) { }
  function wrap(txt, font, max) {
    mc.font = font; const w = s => mc.measureText(s.trim()).width; if (w(txt) <= max) return [txt];
    const parts = [], cuts = [], words = seg ? [...seg.segment(txt)].map(s => s.segment) : txt.split(/( )/);
    for (const x of words) if (/^(การ|ความ|ไม่|ที่|จะ|ได้)$/.test(parts[parts.length - 1])) parts[parts.length - 1] += x; else parts.push(x);   /* a prefix stays with its word */
    for (let i = 1; i < parts.length; i++) if (parts[i] !== ' ') cuts.push(i);
    let best = null;
    const go = (from, lines, cost) => {
      const rest = parts.slice(from).join('');
      if (w(rest) <= max || lines.length === 2) { const all = [...lines, rest.trim()], ws = all.map(w), top = Math.max(...ws), c = cost + all.length * 60 + top - Math.min(...ws) + Math.max(0, top - max) * 9; if (!best || c < best.c) best = { c, all } }
      if (lines.length < 2) for (const c of cuts) if (c > from) { const l = parts.slice(from, c).join(''); if (w(l) <= max) go(c, [...lines, l.trim()], cost + (parts[c - 1] === ' ' ? 0 : 130)) }
    };
    go(0, [], 0); return best.all;
  }

  /* ---------- the digits ---------- */
  /* strokes [x, y, half width]: only 'i' (the hit needle) and '+' are drawn from them */
  const GLYPH = {
    i: [.2, [[.2, -.02, 0], [.13, .42, .105], [.04, 1.02, 0]]],
    '+': [.5, [[.0, .55, 0], [.24, .53, .1], [.5, .5, 0]], [[.27, .26, 0], [.25, .53, .1], [.22, .82, 0]]],
  };
  const GS = 160, GP = 48, GH = 288;   /* px per digit height, margin, picture height */
  const DIGITS = '0123456789+i', atlas = {};
  function spline(P, n = 34) { const out = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const t = k / n, f = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3); out.push([f(0), f(1), Math.max(0, f(2))]) } } out.push(P[P.length - 1]); return out }
  /* squared distance transform (Felzenszwalb) */
  function edt1(f, n) { const d = new Float32Array(n), v = new Int32Array(n), z = new Float32Array(n + 1); let k = 0; z[0] = -1e9; z[1] = 1e9; for (let q = 1; q < n; q++) { let t; do { const r = v[k]; t = (f[q] + q * q - f[r] - r * r) / (2 * q - 2 * r) } while (t <= z[k] && --k > -1); k++; v[k] = q; z[k] = t; z[k + 1] = 1e9 } k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) ** 2 + f[v[k]] } return d }
  function edt(a, w, h) { const o = Float32Array.from(a); for (let x = 0; x < w; x++) { const c = new Float32Array(h); for (let y = 0; y < h; y++) c[y] = o[y * w + x]; const d = edt1(c, h); for (let y = 0; y < h; y++) o[y * w + x] = d[y] } for (let y = 0; y < h; y++) o.set(edt1(o.slice(y * w, y * w + w), w), y * w); return o }
  function buildGlyph(ch) {
    const S = GLYPH[ch]?.slice(1), needle = ch === 'i', drawn = !!S, c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true });
    g.font = 'italic 800 1000px AgrenorNum'; const cap = g.measureText('0').actualBoundingBoxAscent / 1000, f = `italic 800 ${GS / cap}px AgrenorNum`; g.font = f;
    const adv = drawn ? GLYPH[ch][0] + (needle ? 0 : .1) : g.measureText(ch).width / GS, w = Math.ceil(adv * GS + GP * 2 + 20), h = GH; c.width = w; c.height = h; g.font = f; g.fillStyle = '#fff';
    if (drawn) for (const s of S) for (const p of spline(s)) { g.beginPath(); g.arc(GP + (p[0] - (needle ? (p[1] - .5) * .1 : 0)) * GS, GP + 10 + p[1] * GS, p[2] * 1.12 * GS, 0, 7); g.fill() } else g.fillText(ch, GP, GP + 10 + GS);
    const src = g.getImageData(0, 0, w, h).data, N = w * h, A = new Float32Array(N), I = new Float32Array(N);
    for (let k = 0; k < N; k++) { const v = src[k * 4 + 3] / 255; A[k] = v >= 1 ? 0 : v <= 0 ? 1e8 : Math.max(0, .5 - v) ** 2; I[k] = v <= 0 ? 0 : v >= 1 ? 1e8 : Math.max(0, v - .5) ** 2 }
    const o = edt(A, w, h), n = edt(I, w, h), D = new Float32Array(N), px = new Uint8Array(N * 4); for (let k = 0; k < N; k++) D[k] = Math.sqrt(n[k]) - Math.sqrt(o[k]);
    const at = (x, y) => D[Math.max(0, Math.min(h - 1, y)) * w + Math.max(0, Math.min(w - 1, x))];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const s = needle ? (y - GP - 10) / GS : ((x - GP) / GS / adv * .62 + (y - GP - 10) / GS * .5) / 1.12, k = (y * w + x) * 4; let gx = 0, gy = 0;   /* s: when the writing (and the burning) reaches this point */
      for (const r of [2, 4]) { gx += (at(x + r, y) - at(x - r, y)) / r; gy += (at(x, y + r) - at(x, y - r)) / r }
      px[k] = Math.max(0, Math.min(255, 128 + at(x, y) * 3)); px[k + 1] = cl(s) * 255; px[k + 2] = 128 + 127 * Math.max(-1, Math.min(1, (gx * .55 + gy * .83) / 4)); px[k + 3] = 255;
    }
    return { ch, w, h, px, adv };
  }

  /* ---------- WebGL ---------- */
  const VS = 'attribute vec2 a;uniform vec4 r;uniform vec2 v;uniform float rot;varying vec2 q;void main(){q=a*.5+.5;vec2 e=a*.5*r.zw,c=vec2(cos(rot),sin(rot));vec2 p=(r.xy+.5*r.zw+vec2(e.x*c.x-e.y*c.y,e.x*c.y+e.y*c.x))/v*2.-1.;gl_Position=vec4(p.x,-p.y,0,1);}';
  const FS = `precision highp float;varying vec2 q;uniform sampler2D t;uniform vec3 cl,cd,ce,ch;uniform vec4 u;/*write,burn,hot,crack*/uniform vec4 z;/*sharp, seed, alpha, texel h*/
float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}
void main(){vec4 s=texture2D(t,q);float d=(s.r*255.-128.)/3.,n=N(q*vec2(9.,14.)+z.y)*.6+N(q*31.+z.y)*.4,aa=z.x;
 float w=smoothstep(0.,.03,u.x-s.g),bt=u.y*1.35-s.g-(n-.5)*.34,burn=smoothstep(0.,.04,bt)*step(.001,u.y),vis=w*(1.-burn);
 float body=smoothstep(-aa,aa,d),d2=(texture2D(t,q-vec2(0.,z.w/288.)).r*255.-128.)/3.,dep=smoothstep(-aa,aa,max(d2,(texture2D(t,q-vec2(0.,z.w*.5/288.)).r*255.-128.)/3.)),rim=max(body,dep);
 float ds=(texture2D(t,q-vec2(0.,(z.w+5.)/288.)).r*255.-128.)/3.,sh=max(smoothstep(-26.,3.,ds)*.72,smoothstep(-10.,1.,ds)*.88);     /* no outline: thickness below + soft shade */
 float lit=(s.b*255.-128.)/127.,Y=(q.y*288.-58.)/160.;
 vec3 c=mix(cl,cd,smoothstep(.36,.66,Y));c=mix(c,cd*.86,smoothstep(.66,1.05,Y)*.6);            /* ivory above, gold below: the first look */
 c*=1.+.15*lit*(1.-smoothstep(3.,10.,d));                                                       /* soft cut edge */
 float in_=smoothstep(10.5,12.5,d);c=mix(c,mix(cd*.9,cl,smoothstep(.45,.75,Y)),in_*.55);        /* a needle laid into the middle of every stroke */
 c=mix(c,vec3(1.,.99,.95),smoothstep(3.4,1.2,d)*smoothstep(-.1,.7,lit)*.9);                     /* light catches the upper edge */
 float sw=q.x*.8+q.y*.35-u.w;c+=vec3(1.,.95,.8)*smoothstep(.09,0.,abs(sw))*step(.001,u.w)*.85;     /* a light runs across once (crit) */
 c=mix(ce*1.5+cd*.16,c,body);
 float head=smoothstep(.34,0.,u.x-s.g)*step(s.g,u.x)*u.z;c=mix(c,ch*1.5+.25,clamp(head*1.15,0.,1.));
 float em=smoothstep(-.16,0.,bt)*step(.001,u.y);c=mix(c,vec3(.13,.05,.02),em*.75);c+=ch*smoothstep(-.055,0.,bt)*step(.001,u.y)*1.5;
 vec3 col=c;float al=max(rim,sh*(1.-em));al*=vis*z.z;col=mix(vec3(.07,.03,.015),col,rim);
 float glow=(head*.55+0.)*smoothstep(-34.,0.,d)*(1.-rim)*vis*z.z;
 gl_FragColor=vec4(col*al+ch*glow,al);}`;
  const MET = { hit: ['#fffdf2', '#efc984', '#3a1c0c', '#ffb347'], crit: ['#fff4b0', '#f29a22', '#4a1405', '#ff8a24'], hurt: ['#ffb8a0', '#d92a1c', '#3d0a08', '#ff5a3a'], heal: ['#f3ffd8', '#6cc454', '#12330f', '#b8ff7a'], burn: ['#fff0c4', '#f2742a', '#431405', '#ff8a2a'], poison: ['#f4ffc8', '#94c43c', '#1d2c0a', '#b9ff4a'] };   /* light, deep, edge, heat */
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), METAL = Object.fromEntries(Object.entries(MET).map(([k, v]) => [k, v.map(rgb)]));
  let cv = null, gl = null, U = null, state = 'none';   /* none → loading → ready · failed: the numbers are then drawn as plain text */
  const V = { z: 1, x: 0, y: 0 };
  function upload(o) { o.t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, o.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, o.w, o.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, o.px); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b) }
  function program() {
    const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error('BattleText shader: ' + gl.getShaderInfoLog(o)); return o };
    const P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(P, 0, 'a'); gl.linkProgram(P); gl.useProgram(P);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    U = {}; for (const n of ['r', 'v', 'rot', 'cl', 'cd', 'ce', 'ch', 'u', 'z']) U[n] = gl.getUniformLocation(P, n);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); for (const c of DIGITS) upload(atlas[c]);
  }
  const face = async (n, f, d) => { const F = new FontFace(n, `url(${f})`, d); document.fonts.add(await F.load()) };
  async function preload() {
    if (state !== 'none') return; state = 'loading';
    face('KanitBattle', 'assets/fonts/kanit-thai-600.woff2', { weight: '600', unicodeRange: 'U+0E00-0E7F' }).catch(() => { }); face('KanitBattle', 'assets/fonts/kanit-latin-600.woff2', { weight: '600', unicodeRange: 'U+0-FF,U+2000-22FF' }).catch(() => { });
    for (const [k] of PICS) pic(ICON(k)); pic(ROSE); for (const [, p] of SIGNS) pic(p); for (const e of [...ELS, 'fusion']) pic('assets/cards/elements/' + e + '.webp');
    try {
      await face('AgrenorNum', NUM_FONT, { style: 'italic', weight: '800' }); for (const c of DIGITS) { atlas[c] = buildGlyph(c); await new Promise(r => setTimeout(r)) }   /* one digit at a time, so loading never stalls */
      cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; gl = cv.getContext('webgl', { premultipliedAlpha: true, antialias: false, depth: false, stencil: false }); if (!gl) throw Error('no WebGL');
      cv.addEventListener('webglcontextlost', e => { e.preventDefault(); state = 'failed' }); cv.addEventListener('webglcontextrestored', () => { try { program(); state = 'ready' } catch (e) { state = 'failed' } });
      program(); state = 'ready';
    } catch (e) { state = 'failed'; console.warn('BattleText', e.message) }
  }
  function glyph(ch, x, y, size, kind, o) {
    const G = atlas[ch], k = size / GS, m = METAL[kind], Z = V.z; gl.bindTexture(gl.TEXTURE_2D, G.t);
    gl.uniform4f(U.r, (x - GP * k - V.x) * Z, (y - (GP + 10) * k - V.y) * Z, G.w * k * Z, G.h * k * Z); gl.uniform1f(U.rot, o.rot || 0); ['cl', 'cd', 'ce', 'ch'].forEach((n, i) => gl.uniform3fv(U[n], m[i]));
    gl.uniform4f(U.u, o.write ?? 2, o.burn || 0, o.hot || 0, o.sweep || 0); gl.uniform4f(U.z, Math.max(.8, .62 / (k * Z)), o.seed || 0, o.alpha ?? 1, ch === 'i' ? 10 : 9); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  const numW = (s, size) => { let w = 0; for (const c of s) w += (atlas[c]?.adv || .55) * size; return w };

  /* ---------- pictures ---------- */
  const ROSE = 'assets/ui/hud/compass-rose.webp', pics = {};
  function pic(src) { let i = pics[src]; if (!i) { i = pics[src] = new Image(); i.onload = () => { i.ok = true }; i.src = src } return i.ok ? i : null }
  /* a line of text with a soft shade and no outline, made once */
  function line(txt, size, col = '#fff1d2') {
    const f = FT(size); mc.font = f; const w = mc.measureText(txt).width, c = document.createElement('canvas'), R = 3, W = w + 24, H = size * 1.6 + 12; c.width = Math.ceil(W * R); c.height = Math.ceil(H * R); const g = c.getContext('2d'), y = 6 + size * 1.16; g.scale(R, R); g.font = f; g.fillStyle = '#1c0d06';
    for (const [bl, oy, n] of [[21, 3, 2], [7, 4, 2]]) { g.shadowColor = 'rgba(24,9,2,.9)'; g.shadowBlur = bl; g.shadowOffsetY = oy; for (let i = 0; i < n; i++) g.fillText(txt, 12, y) }
    g.shadowColor = 'transparent'; g.fillStyle = col; g.fillText(txt, 12, y); return { c, w: W, h: H, adv: w, size };
  }

  /* ---------- blocks (sizes in px of a 1920 × 1080 screen) ---------- */
  const SY = 32, SIZE = { hit: 50, crit: 80, hurt: 50, heal: 48, burn: 38, poison: 38 }, BURN = 330, TAIL = 420, JOIN = 700, TINT = { 'หลบพ้น': '#f1ede2', 'กันได้หมด': '#cfe6fa' };
  const still = root.matchMedia?.('(prefers-reduced-motion:reduce)');
  const live = (b, t) => t < b.end - BURN;
  function layout(b) {
    const s = b.size = b.hits.length ? SIZE[b.kind] : 0; b.str = b.hits.length ? (b.kind === 'heal' ? '+' : '') + b.hits.reduce((a, x) => a + x, 0) : ''; b.numH = s * 1.17;
    const big = b.big && !s, sz = big ? 34 : s ? 22 : 25;
    b.lines = b.words.slice(0, 3).flatMap((w, n) => { const z = big && n ? 22 : sz; return wrap(w, FT(z), 225).map(x => (b.made[x + z] ||= line(x, z, TINT[w]))) }).slice(0, 4); let top = 0; b.lineY = b.lines.map(l => { const y = top + l.size * .67; top += l.size * 1.34; return y });
    b.rows = []; b.syms.slice(0, 6).forEach((x, i) => { if (i % 3 === 0) b.rows.push({ w: -12, L: [] }); const r = b.rows[b.rows.length - 1], l = b.made['s' + x.txt + x.down] ||= line(x.txt, 25, x.down ? '#ffb9a6' : '#ffe08a'); r.L.push({ ...x, l }); r.w += SY + 5 + l.adv + 12 }); b.symH = b.rows.length * (SY + 6);
    b.many = b.hits.length > 1 && b.kind !== 'heal' ? 28 : 0; b.crit = b.kind === 'crit' ? (b.critLine ||= line('คริติคอล', 24, '#ffc65a')) : null;
    b.iw = b.pic ? (b.lines.length > 1 ? 48 : big ? 38 : b.lines.length ? 30 : 34) : 0; b.txtW = Math.max(0, ...b.lines.map(l => l.adv)) + (b.lines.length && b.iw ? b.iw + 8 : 0); b.txtH = top;
    b.w = Math.max(s ? numW(b.str, s) + (b.iw && !b.lines.length ? b.iw + 8 : 0) : 0, b.txtW, 40, ...b.rows.map(r => r.w)); b.h = b.numH + b.many + b.symH + b.txtH + (b.crit ? 34 : 0);
  }
  const hold = b => Math.min(2600, Math.max(b.kind === 'crit' ? 1500 : 1050, 900 + (b.words.join('').length + b.syms.length * 7) * 38 + (b.hits.length > 1 ? 250 : 0)));
  /* the same fighter within a moment: hits add up, words go under the number */
  function push(list, unit, raw, o = {}) {
    const t = o.t, r = read(unit, raw, o); if (!r) return null; const harm = r.n != null && r.kind !== 'heal';
    let b = null; for (let i = list.length - 1; i >= 0 && !b; i--) if (list[i].unit === unit && live(list[i], t)) b = list[i];
    if (b && t - b.last > JOIN) b = null;
    const dot = k => k === 'burn' || k === 'poison';
    if (b && harm && (!b.hits.length || b.kind === 'heal' || dot(b.kind) !== dot(r.kind))) b = null; if (b && r.kind === 'heal' && (b.kind !== 'heal' || !b.hits.length)) b = null; if (b && r.n == null && !r.sym && (b.words.length >= 3 || !!r.big)) b = null;
    if (!b) { b = { unit, kind: r.kind, hits: [], words: [], syms: [], made: {}, t0: t, u: unit.vu, v: unit.vv, dx: null, lift: 0, seed: t % 97 }; list.push(b) }
    if (r.n != null) { b.hits.push(r.n); b.hitAt = t; if (r.kind === 'crit') b.kind = 'crit' }
    if (r.word && !b.words.includes(r.word)) { b.words.push(r.word); b.wordAt ??= t } b.big ||= r.big; b.pic ||= r.pic || (r.word ? picOf(r.word) : null);
    if (r.sym && !b.syms.some(x => x.pic === r.sym.pic && x.txt === r.sym.txt)) { b.syms.push(r.sym); b.symAt ??= t }
    b.last = t; b.at = b.at || {}; layout(b); b.end = Math.max(b.end || 0, t + hold(b)); b.dx = null; return b;
  }

  function drawBlock(g, b, X, Y, f, t, T) {
    const e = t - b.t0, left = b.end - t, s = b.size, crit = b.kind === 'crit', heal = b.kind === 'heal', fade = cl(left / 200), calm = still?.matches, y0 = Y - b.h + (b.crit ? 34 : 0);
    g.save(); g.translate(X, Y); g.scale(f, f); g.translate(-X, -Y);
    if (s) {
      const k = b.hits.length - 1, he = t - b.hitAt, z = calm ? 1 : k ? 1 + .22 * (1 - out3(he / 150)) : crit ? 1.7 - .7 * back(e / 210) : 1.4 - .4 * back(e / 190), S = s * z, side = b.iw && !b.lines.length, w = numW(b.str, S);
      const x0 = X - w / 2 + (side ? (b.iw + 8) / 2 : 0), y = y0 + s * .04 + (s - S) * .5 + (calm ? 0 : 26 * (1 - back(e / 230, 1.6))) + (heal ? 34 * (1 - cl(left / 260)) ** 2 : 0), rose = crit && pic(ROSE);
      if (rose && e < 620 && !calm) { const q = back(e / 230, 1.6), r = 210; g.save(); g.translate(X, y + S * .5); g.rotate((1 - q) * -1.1); g.globalAlpha = .8 * (e < 260 ? cl(e / 60) : 1 - (e - 260) / 360); g.drawImage(rose, -r / 2, -r / 2, r, r); g.restore() }   /* the game's own compass swings, locks, and is gone */
      if (side && pic(ICON(b.pic))) { g.save(); g.globalAlpha = cl(e / 90) * fade; const i = pic(ICON(b.pic)), m = Math.max(i.width, i.height), iw = b.iw * i.width / m, ih = b.iw * i.height / m; g.drawImage(i, x0 - 8 - b.iw / 2 - iw / 2, y + s * .5 - ih / 2, iw, ih); g.restore() }
      if (state === 'ready') {
        const pad = 74, bx = X - Math.max(w, 60) / 2 - pad - 20, by = y - pad, bw = Math.max(w, 60) + pad * 2 + 40, bh = S * 1.2 + pad * 2 + b.many, Z = f * T.a; let W = Math.ceil(bw * Z), H = Math.ceil(bh * Z);
        if (W > 2048 || H > 2048) { W = Math.min(W, 2048); H = Math.min(H, 2048) } if (cv.width < W || cv.height < H) { cv.width = Math.max(cv.width, Math.ceil(W / 256) * 256); cv.height = Math.max(cv.height, Math.ceil(H / 256) * 256) }
        V.z = Z; V.x = bx; V.y = by; gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(U.v, cv.width, cv.height);
        let x = x0; const chars = [...b.str];
        chars.forEach((ch, i) => {
          const dt = he - i * (k ? 14 : crit ? 40 : 30), wr = dt / (crit ? 120 : 95), burn = heal ? 0 : Math.max(0, (BURN - left - i * 30) / BURN);
          if ((dt > 0 || k) && burn < 1.05 && (!heal || left > 0)) glyph(ch, x, y, S, b.kind, { write: k ? 2 : .35 + wr, hot: 1, burn, sweep: crit && e > 330 && e < 800 ? (e - 330) / 470 * 1.5 - .15 : 0, seed: b.seed + i * 3.7, alpha: heal ? cl(left / 220) : 1 });
          if (burn > 0 && !calm) for (let n = crit ? 11 : 6, j = 0; j < n; j++) {   /* thin needles leave the burning edge */
            const at = (j + .5) / n, a = (burn - at / 1.35) * BURN; if (a < 0 || a > TAIL) continue; const r = rnd(b.seed + i * 31 + j), r2 = rnd(b.seed + i * 31 + j + 9), q = a / TAIL, l = S * (.11 + .15 * r) * (1 - q * .6);
            glyph('i', x + (.1 + .75 * at) * atlas[ch].adv * S + (r - .4) * 34 * q, y + (.1 + .8 * rnd(j * 3 + i)) * S - (18 + 44 * r2) * out3(q), l, 'burn', { rot: r * 2.6 + q * 1.5, alpha: 1 - q * q });
          }
          x += atlas[ch].adv * S;
        });
        if (b.many) { const n = Math.min(8, b.hits.length), step = 19; for (let i = 0; i < n; i++) glyph('i', X - n * step / 2 + i * step, y0 + b.numH + 2, 24, 'crit', { write: i === n - 1 ? he / 90 : 2, hot: 1, burn: Math.max(0, (BURN - left) / BURN), seed: i }) }
        g.drawImage(cv, 0, 0, W, H, bx, by, W / Z, H / Z);
      } else { const col = MET[b.kind][crit ? 1 : 0], l = b.made[b.str + b.kind] ||= line(b.str, s, col); g.save(); g.globalAlpha = fade; g.drawImage(l.c, X - l.w / 2, y - s * .3, l.w, l.h); g.restore() }
      if (b.crit) { const q = out3((e - 110) / 180); g.save(); g.globalAlpha = q * fade; g.drawImage(b.crit.c, X - b.crit.w / 2, y0 - 43 + 8 * (1 - q), b.crit.w, b.crit.h); g.restore() }
    }
    if (b.rows.length && left > 0) {   /* the multipliers: symbol and number, side by side under the blow */
      const t1 = t - b.symAt - (s ? 150 : 0), y1 = Y - b.txtH - b.symH; let n = 0;
      b.rows.forEach((r, ri) => { let x = X - r.w / 2; const cy = y1 + ri * (SY + 6) + SY / 2 + 3; for (const q of r.L) {
        const a = cl((t1 - n++ * 70) / 150); if (a) { const z = calm ? 1 : back(a, 1.8), i = pic(q.pic); g.save(); g.globalAlpha = a * fade;
          if (q.seal) { g.fillStyle = '#3a1c0c'; g.beginPath(); g.arc(x + SY / 2, cy, (SY / 2 + 1.5) * z, 0, 7); g.fill(); g.fillStyle = '#d8a64a'; g.beginPath(); g.arc(x + SY / 2, cy, SY / 2 * z, 0, 7); g.fill(); g.fillStyle = '#f6e7c4'; g.beginPath(); g.arc(x + SY / 2, cy, (SY / 2 - 1.8) * z, 0, 7); g.fill() }
          if (i) { const k = (q.seal ? SY * .66 : SY) * z / Math.max(i.width, i.height); g.drawImage(i, x + SY / 2 - i.width * k / 2, cy - i.height * k / 2, i.width * k, i.height * k) }
          g.drawImage(q.l.c, x + SY + 5 - 12, cy - q.l.h / 2 + 2, q.l.w, q.l.h); g.restore() }
        x += SY + 5 + q.l.adv + 12 } });
    }
    if (b.lines.length && left > 0) {
      const t1 = t - (b.wordAt ?? b.t0) - (s ? 150 : 0), xl = X - b.txtW / 2, yt = Y - b.txtH; if (t1 > 0) {
        g.save(); g.globalAlpha = fade; const i = b.iw && pic(ICON(b.pic)); if (i) { const z = b.iw * (calm ? 1 : back(t1 / 200, 1.8)) / Math.max(i.width, i.height); g.drawImage(i, xl + b.iw / 2 - i.width * z / 2, yt + b.txtH / 2 - i.height * z / 2, i.width * z, i.height * z) }
        b.lines.forEach((l, n) => { const d = calm ? 1 : cl((t1 - n * 70) / 150); if (d) g.drawImage(l.c, 0, 0, l.c.width * d, l.c.height, (b.iw ? xl + b.iw + 8 : X - l.adv / 2) - 12, yt + b.lineY[n] - l.h / 2, l.w * d, l.h) }); g.restore();   /* written from left to right */
      }
    }
    g.restore();
  }
  /* env: t · at(unit, block) → { x, y } the middle of the top of the HP bar, in the units of g · box { l, t, r, b } the part of the field on screen · px = screen px per unit of g */
  function draw(g, list, env) {
    const t = env.t, T = g.getTransform(), f = Math.max(1 / 1.63, .62 / env.px); const placed = [];   /* 1.63 = units of the field on a 1920 screen; when the camera is far the text stops shrinking */
    list = list.filter(b => t < b.end + TAIL);
    for (const b of list) {
      const p = env.at(b.unit, b), w = b.w * f, h = b.h * f; let y = p.y - 7 * f;
      if (b.dx == null) { b.dx = 0; b.lift = 0; for (let n = 0; n < 4; n++) { const o = placed.find(o => live(o.b, t) && Math.abs(p.x + b.dx - o.x) < (w + o.w) / 2 + 6 * f && y - b.lift - h < o.y && y - b.lift > o.y - o.h); if (!o) break; if (o.b.unit === b.unit) b.lift = y - (o.y - o.h) + 4 * f; else { const d = (w + o.w) / 2 + 8 * f, go = p.x >= o.x ? 1 : -1; b.dx = o.x + d * go - p.x } } }   /* never on top of each other */
      const x = Math.max(env.box.l + w / 2 + 6, Math.min(env.box.r - w / 2 - 6, p.x + b.dx)); y = Math.max(env.box.t + h + 6, Math.min(env.box.b - 6, y - b.lift)); placed.push({ b, x, y, w, h }); drawBlock(g, b, x, y, f, t, T);
    }
    return list;
  }
  root.BattleText = { push, draw, preload, read, sym, wrap, thai, state: () => state, busy: (list, unit, t) => list.some(b => b.unit === unit && live(b, t)) };
})(globalThis);
