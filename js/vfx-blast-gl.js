/* v98.1656 · THE WEIGHT OF A HIT, for every effect of the battle (user, 25 Dec 2026: more impact, richer light and colour, "โดยยังคุมเรื่องความแรงของแต่ละระดับสกิล").
   One layer drawn over the element's own picture, on the same clock, so the five levels stand in one order whatever the element is:
     before the contact (levels 3–5)  the light around is drawn in for a tenth of a second
     the contact                      a torn flash · light on the ground and along the edge of the body · the scene bends as the pressure passes · long fast streaks, then sparks that fall and skid (js/vfx-gl.js o.spray)
     after it (levels 3–5)            glowing motes hang in the air · a second, smaller blow when a great spell closes (timing.end)
   Every number that grows with the level is in LEVEL; every trait of an element is in KIND. A new element = one line there.
   BlastGL.draw(g, e, ms, p, a, cw) after the effect itself · BlastGL.mood(e) → the glow of VfxGL for this effect · BlastGL.level(e) → 0 (none) or 1–5 */
(function (root) {
  'use strict';
  /* size = reach in stage units (a person is 250) · light = on the ground and the body · bend = how far the scene is pushed · n = sparks · motes = those that stay in the air · life in ms · glow = VfxGL.mood · draw = the breath before the hit */
  const LEVEL = {
    1: { size: 96, light: .34, flash: .42, bend: 0, n: 18, motes: 0, speed: 330, life: 520, glow: .42, pull: 0 },
    2: { size: 150, light: .58, flash: .62, bend: 7, n: 52, motes: 0, speed: 470, life: 760, glow: .62, pull: 0 },
    3: { size: 225, light: .84, flash: .80, bend: 15, n: 110, motes: 22, speed: 640, life: 1200, glow: .80, pull: .35 },
    4: { size: 310, light: 1.12, flash: .95, bend: 24, n: 190, motes: 46, speed: 830, life: 1700, glow: .98, pull: .65 },
    5: { size: 430, light: 1.45, flash: 1.12, bend: 36, n: 320, motes: 90, speed: 1080, life: 2300, glow: 1.18, pull: 1 }
  };
  /* sparks: shape (0 spark · 1 splinter · 2 drop · 3 ember) · up, fall, drag · size, streak, life · n = share · torn = the rim of the flash (0 smooth … 1 ragged) · lit = how much light it throws on the ground */
  const E = (pal, shape, up, fall, drag, size, streak, life, n, torn, hue, lit = 1) => ({ pal: { u_deep: [...pal[0], 1], u_mid: [...pal[1], 1], u_hot: [...pal[2], 1], u_rock: [...(pal[3] || pal[1]), 1] }, shape, up, fall, drag, size, streak, life, n, torn, hue, lit });
  const KIND = {
    fire: E([[.60, .05, .004], [1.7, .46, .05], [1.5, 1.05, .46]], 0, 520, 620, 2.4, 3.4, .040, .78, 1.15, .8, [1, .80, .52]),
    blackfire: E([[.20, .03, .42], [.95, .16, 1.2], [1.4, .62, .9]], 0, 520, 420, 2.4, 3.6, .040, .82, 1.1, .9, [.80, .60, 1], .4),
    ice: E([[.04, .26, .62], [.36, .95, 1.45], [1.1, 1.45, 1.6]], 1, 430, 900, 2.0, 4.6, .02, .85, 1.0, .35, [.66, .90, 1]),
    water: E([[.02, .20, .40], [.24, .82, 1.2], [1.1, 1.4, 1.5]], 2, 620, 1500, 1.4, 4.4, .034, .80, 1.25, .3, [.62, .90, 1]),
    lightning: E([[.18, .16, .95], [.72, .80, 1.6], [1.4, 1.4, 1.6]], 0, 360, 260, 4.6, 2.8, .060, .46, 1.3, 1, [.74, .80, 1]),
    wind: E([[.10, .34, .26], [.50, 1.05, .80], [1.1, 1.4, 1.2]], 0, 260, 60, 2.0, 2.4, .085, .62, .75, .2, [.76, 1, .88]),
    earth: E([[.40, .14, .02], [1.3, .70, .20], [1.5, 1.2, .72]], 0, 640, 1500, 1.5, 3.8, .022, .85, 1.0, .7, [1, .84, .58]),
    arcane: E([[.16, .06, .70], [.90, .36, 1.45], [1.4, 1.1, 1.6]], 1, 380, 40, 2.6, 3.8, .03, .95, .95, .5, [.80, .68, 1], .6),
    holy: E([[.56, .30, .05], [1.5, 1.05, .40], [1.6, 1.45, 1.0]], 0, 560, -60, 2.8, 3.0, .046, 1.0, 1.0, .25, [1, .92, .66]),
    dark: E([[.16, .02, .44], [.66, .18, 1.35], [1.2, .72, 1.6]], 3, 330, -140, 2.6, 7.0, .02, 1.1, .85, 1, [.66, .50, 1], .55),
    nature: E([[.06, .24, .02], [.56, 1.15, .18], [1.3, 1.55, .72]], 1, 420, 320, 2.2, 4.2, .02, 1.05, .9, .5, [.80, 1, .52]),
    chaos: E([[.50, .03, .38], [1.45, .26, .92], [1.5, 1.05, 1.4]], 1, 420, 80, 3.4, 4.4, .05, .70, 1.15, 1, [1, .62, .86]),
    steel: E([[.62, .20, .03], [1.5, .84, .28], [1.6, 1.4, 1.1]], 0, 330, 1100, 2.6, 2.4, .034, .48, 1, .6, [1, .92, .74]),
    heal: E([[.05, .34, .12], [.42, 1.2, .55], [1.2, 1.5, 1.1]], 3, 240, -200, 2.6, 5, .02, 1.2, .8, .2, [.70, 1, .76])
  };
  /* the people's own moves: [element, level] — the same table as js/field-live-hit.js OWN */
  const OWN = { sigLightM: ['steel', 2], sigHeavyM: ['steel', 4], sigLightF: ['holy', 2], sigHeavyF: ['arcane', 4], allyTwin: ['steel', 1], allyAxe: ['earth', 3], allyAim: ['steel', 2], allyShade: ['dark', 2], allySnare: ['nature', 2] };
  /* a weapon's blow is judged by how it landed; it is smaller than a spell of the same number and thrown away from the attacker */
  const WEAPON = new Set(['sword', 'knife', 'blunt', 'spear', 'rapier', 'arrow']), TIER = { light: 1, heavy: 2, critical: 3, finisher: 4 };
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  function read(e) {
    if (OWN[e.kind]) { const [k, l] = OWN[e.kind]; return { K: KIND[k], lv: e.level === 1 ? 1 : l, own: true } }
    if (e.kind === 'impactCore') return WEAPON.has(e.of) ? { K: KIND.steel, lv: TIER[e.tier] || 1, weapon: true } : null;
    if (WEAPON.has(e.kind) || e.kind === 'parry') return { K: KIND.steel, lv: 1, quiet: true };
    const K = KIND[e.kind === 'fire' && e.black ? 'blackfire' : e.kind]; return K ? { K, lv: clamp(e.level || 2, 1, 5), quiet: e.kind === 'heal' } : null;
  }
  const level = e => read(e)?.lv || 0;
  const MOOD = { k: 0, hue: null };
  function mood(e) { const r = read(e); if (!r) return null; MOOD.k = LEVEL[r.lv].glow; MOOD.hue = r.K.hue; return MOOD }

  const BODY = `
uniform float u_lv;uniform float u_size0;uniform float u_light;uniform float u_flash;uniform float u_bend;uniform float u_pull;uniform float u_chest;uniform float u_torn;
void main(){
 vec2 px=u_off+vec2(v_uv.x,1.-v_uv.y)*u_size,q=px-u_feet,c=q+vec2(0.,u_chest);float a=max(u_t,0.),S=u_size0,r=length(c),live=step(0.,u_t),sd=u_seed*37.;
 float me=body(px),hidden=1.-me;vec2 d=c/max(r,.01);vec3 bg0=texture2D(u_bg,v_uv).rgb,sum=vec3(0.);
 // the pressure: the picture itself is pushed outward, red a little farther than blue; torn, never a clean ring
 float wob=n3(vec3(d*2.3+sd,a*3.))-.5,R=S*1.55*(1.-exp(-a*8.5)),w=S*(.13+.55*a),pr=live*exp(-pow((r-R*(1.+.30*wob))/w,2.))*exp(-a*7.5);
 vec2 sh=vec2(d.x,-d.y)*pr*u_bend/u_size;vec3 bg=u_bend>.5?vec3(texture2D(u_bg,clamp(v_uv-sh*1.35,0.,1.)).r,texture2D(u_bg,clamp(v_uv-sh,0.,1.)).g,texture2D(u_bg,clamp(v_uv-sh*.70,0.,1.)).b):bg0;
 vec2 g=q/vec2(1.,.42);float gr=length(g);
 // the breath before the hit: the ground round the target goes dim, so the flash is seen against the dark
 if(u_t<0.){float k=u_pull*smoothstep(-.12,-.01,u_t),hush=exp(-r*r/(S*S*2.4));bg*=1.-.40*k*hush*mix(1.,.45,me);}
 // light on the ground and on the body: it falls on what is there, so grass stays grass and stone stays stone
 float beat=exp(-a*7.)+.42*exp(-a*2.3),pool=exp(-gr*gr/(S*S*1.9))*(.35+.65*exp(-gr/(S*1.1)));
 float room=1.-smoothstep(.42,.92,max(bg.r,max(bg.g,bg.b)));bg*=1.+live*(u_mid.rgb*1.05+u_hot.rgb*.40)*u_light*beat*pool*1.15*mix(1.,.55,me)*room;sum+=live*u_mid.rgb*u_light*beat*pool*.050*hidden*room;
 if(me>.02){float edge=me*max(0.,1.-1.9*halo(px,7.+3.*u_light)),up=.55+.45*smoothstep(-230.,0.,q.y);sum+=live*mix(u_mid.rgb,u_hot.rgb,.45)*edge*up*u_light*(exp(-a*4.6)*1.25);}
 // the flash: gone in a tenth of a second, its rim torn; behind the body it stays full, over it half
 float fn=fbm(vec3(c*(.020+.010*u_torn)*(150./S)*1.2+sd,a*9.)),fr=r/(S*(.22+.46*(1.-exp(-a*26.))));
 float fl=live*smoothstep(1.,.05,fr+(fn-.5)*(.9+1.0*u_torn))*exp(-a*(17.-1.3*u_lv))*u_flash;sum+=(mix(u_mid.rgb,u_hot.rgb,smoothstep(.25,.85,fl))*fl*.80)*mix(1.,.42,me)*(.35+.65*room);
 // dust and light rolling out over the ground behind the pressure
 if(u_lv>1.5&&live>.5&&a<.9){float gn=fbm(vec3(g*.016*(200./S)+sd,a*1.6)),G=S*1.35*(1.-exp(-a*5.)),b=exp(-pow((gr-G*(.85+.4*(gn-.5)))/(S*(.13+.34*a)),2.))*exp(-a*4.6)*(q.y<-4.?hidden:1.);float m=smoothstep(.10,.60,b*1.35-(1.-gn)*.55);sum+=mix(u_deep.rgb,u_mid.rgb,.65)*m*u_light*.50;bg=mix(bg,bg*1.10+u_rock.rgb*.03,m*.5);}
 gl_FragColor=vec4(finish(bg+sum,bg0),1.);
}
`;
  let P = null; const prog = () => P || (root.EvolveGL?.HEAD && root.VfxGL ? P = root.VfxGL.make({ frag: root.EvolveGL.HEAD + BODY }) : null);
  const ready = () => !root.matchMedia?.('(prefers-reduced-motion: reduce)').matches && root.BattlePolish?.quality !== 'low' && !!prog()?.ready();
  function blow(g, r, L, t, at, e, cw, k, scale, seed) {
    const s = cw / 217 * scale, K = r.K, Z = L.size, chest = e.h ? clamp(e.h / s * .5, 60, 240) : 118, x = at.x - (at.a?.x ?? at.x), y = at.y - (at.a?.y ?? at.y), len = Math.hypot(x, y) || 1, way = r.weapon ? [x / len, y / len] : [0, 0], late = t > .42, bends = t < .34 && r.lv > 1, w = Math.min(Z * 2.1, late ? Z * 1.5 : 1e4);
    const o = { t, s, caster: at, target: at, feet: at, pad: { l: w, r: w, t: w * .95 + chest, b: w * .62 }, mask: e.maskCv, res: bends ? 1.25 : .7, add: !bends, vec4: K.pal,
      u: { u_lv: r.lv, u_size0: Z, u_light: L.light * K.lit * k, u_flash: L.flash * k, u_bend: !bends ? 0 : L.bend * k, u_pull: L.pull, u_chest: chest, u_torn: K.torn, u_h: 250, u_h1: 250, u_seed: seed } };
    if (t > 0) {
      const all = { t, at: [0, chest], aim: r.weapon ? [way[0], way[1] / .42, .55] : [0, 0, 0], pal: K.pal, seed }, big = r.weapon ? 1.5 : 1;   /* a blade throws fewer but thicker sparks, seen on bright ground */
      o.spray = [
        { ...all, n: L.n * K.n * k, fly: [L.speed * (r.weapon ? .8 : 1), K.up * (.55 + .16 * r.lv), K.fall, K.drag], look: [K.size * big * (.8 + .16 * r.lv), K.life * (.72 + .14 * r.lv), K.streak, K.shape], late: .05, k: 1.05 * big },
        /* the first tenth of a second: a few very fast, long streaks, each its own way */
        t < .24 && { ...all, n: 5 + r.lv * 7 * k, fly: [L.speed * 3.1, K.up * (1.1 + .2 * r.lv), 0, 9], look: [K.size * big * (.9 + .10 * r.lv), .20, .11, 0], late: .025, k: 1.25 * big, seed: seed + .13 },
        /* what stays in the air */
        t > .1 && L.motes && k > .8 && { ...all, n: L.motes, t: t - .1, fly: [Z * .95, 190 + 46 * r.lv, -70, 1.7], look: [6.5 + r.lv, L.life / 1000 * .62, .01, 3], aim: [0, 0, 0], late: L.life / 1000 * .30, k: .85, seed: seed + .31 }
      ];
    }
    prog().draw(g, o);
  }
  function draw(g, e, ms, p, a, cw) {
    if (e.reducedMotion || !ready()) return; const r = read(e); if (!r || r.quiet) return;
    const T = r.weapon ? { hit: 0, cast: 0 } : root.VfxKit?.timingOf?.(e.kind, e.level); if (!T) return;
    const L = LEVEL[r.lv], t = (ms - T.hit) / 1000, seed = (((e.seed || 7) * .6180339) % 1 + 1) % 1, at = { x: p.x, y: p.y, a: a || p }, scale = (r.weapon ? .74 : 1) * (e.scale && e.scale < 1 ? e.scale : 1);
    /* the spell leaves the hand: a short kick of sparks backward from the palm */
    if (T.cast && e.palm && r.lv > 1) { const c = (ms - T.cast) / 1000; if (c >= 0 && c < .26) { const s = cw / 217, d = p.x < e.palm.x ? 1 : -1; prog().draw(g, { t: 9, s, caster: e.palm, target: e.palm, feet: e.palm, pad: { l: 190, r: 190, t: 170, b: 150 }, res: .8, add: true, vec4: r.K.pal, u: { u_lv: 1, u_size0: 60, u_light: 0, u_flash: 0, u_bend: 0, u_pull: 0, u_chest: 0, u_torn: 0, u_h: 250, u_h1: 250, u_seed: seed },
      spray: [{ n: 8 + 9 * r.lv, t: c, at: [0, 0], fly: [230 + 60 * r.lv, 150, 200, 5], look: [2.6 + .3 * r.lv, .20, .035, 0], aim: [d, .1, .55], pal: r.K.pal, k: 1, seed }] }) } }
    if (t > -.12 * (L.pull ? 1 : 0) && t < L.life / 1000) blow(g, r, L, t, at, e, cw, 1, scale, seed);
    if (T.end) { const b = (ms - T.end) / 1000; if (b > 0 && b < .9) blow(g, r, L, b, at, e, cw, .62, scale * 1.08, seed + .47) }
  }
  root.BlastGL = { draw, mood, level, ready, LEVEL, KIND, OWN };
})(globalThis);
