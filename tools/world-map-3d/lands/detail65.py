# ---- v6.4 · map drawn at exaggerated scale: trees, dunes, cracked lava ground and rock large enough to read from far above
rep("const [imU, imLV, imWI] = await Promise.all([loadImg(PUD.u), loadImg(PUD.lv), loadImg(PUD.wh)]);","const [imU, imLV, imWI, imGD, imTR, imTC] = await Promise.all([loadImg(PUD.u), loadImg(PUD.lv), loadImg(PUD.wh), loadImg(PUD.gd), loadImg(PUD.tr), loadImg(PUD.tc)]);")
rep("tLV = ptex(imLV), tWW","tLV = ptex(imLV), tGD = (() => { const t = ptex(imGD); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = Math.min(4, t.anisotropy); return t; })(), tWW")
rep("tLV: { value: tLV }, uPL:","tLV: { value: tLV }, tGD: { value: tGD }, uPL:")
rep("uniform sampler2D tLV; uniform vec4 uPL;\n","uniform sampler2D tLV; uniform sampler2D tGD; uniform vec4 uPL;\n")
i=s.index("float lavaU(vec2 xz){"); e=s.index("\n",i)
s=s[:i]+"""/* the ground of the south: r heat, g dunes, b cracked crust */
vec3 lavaU(vec2 xz){ vec2 q = (xz - uPL.xy)/uPL.zw; if(q.x < 0. || q.y < 0. || q.x > 1. || q.y > 1.) return vec3(0.); return texture2D(tLV, q).rgb; }"""+s[e:]
rep("""          vec3 nd2 = n;
          if(kk > 0.001){""","""          vec3 nd2 = n;
          float kb = 1. - smoothstep(900., 2600., camD2);   /* v6.4 · broken rock at map scale, seen from far above */
          if(kb > 0.001){
            vec3 sb = vW/46., gr = vec3(0.); float hb = 0.; const float e = 1.5/1024.;
            if(tw.y > 0.04){ float h0 = texture2D(tGD, sb.xz).b; hb += h0*tw.y; gr.xz += vec2(texture2D(tGD, sb.xz + vec2(e, 0.)).b - h0, texture2D(tGD, sb.xz + vec2(0., e)).b - h0)*tw.y; }
            if(tw.x > 0.04){ float h0 = texture2D(tGD, sb.zy).b; hb += h0*tw.x; gr.zy += vec2(texture2D(tGD, sb.zy + vec2(e, 0.)).b - h0, texture2D(tGD, sb.zy + vec2(0., e)).b - h0)*tw.x; }
            if(tw.z > 0.04){ float h0 = texture2D(tGD, sb.xy).b; hb += h0*tw.z; gr.xy += vec2(texture2D(tGD, sb.xy + vec2(e, 0.)).b - h0, texture2D(tGD, sb.xy + vec2(0., e)).b - h0)*tw.z; }
            gr *= 3.0*kb/(e*46.); nd2 = normalize(n - (gr - n*dot(gr, n)));
            float cr = mix(1., 0.55 + 0.95*hb, kb); ratio *= cr; sratio *= mix(1., cr, 0.35);
          }
          if(kk > 0.001){""")
rep("nd2 = normalize(abs(det)*n - 0.42*sign(det)","nd2 = normalize(abs(det)*nd2 - 0.42*sign(det)")
rep("        pc = mix(pc, pc*0.7 + realm*0.38, Dr.a*uRealm*0.2);\n","""        if(Mg.g > 0.01){   /* sand: long windward backs, short steep lee sides */
          vec2 p = mat2(.94, -.34, .34, .94)*vW.xz/84.; const float e = 1.5/1024.; float h0 = texture2D(tGD, p).r;
          vec2 g = vec2(texture2D(tGD, p + vec2(e, 0.)).r - h0, texture2D(tGD, p + vec2(0., e)).r - h0)/(e*84.)*2.6; g = g*mat2(.94, -.34, .34, .94);
          float l = dot(normalize(nl + vec3(-g.x, 0., -g.y)), uSun)/uSun.y; pc = mix(pc, pc*clamp(0.5 + 0.5*l, 0.42, 1.35)*(0.88 + 0.26*h0), smoothstep(0.1, 0.7, Mg.g)); }
        if(Mg.b > 0.02){   /* cooled crust: plates and branching cracks */
          vec2 p = mat2(.8, .6, -.6, .8)*vW.xz/104.; const float e = 1.5/1024.; crk = texture2D(tGD, p).g;
          vec2 g = vec2(texture2D(tGD, p + vec2(e, 0.)).g - crk, texture2D(tGD, p + vec2(0., e)).g - crk)/(e*104.)*0.8; g = g*mat2(.8, .6, -.6, .8);
          float l = dot(normalize(nl + vec3(-g.x, 0., -g.y)), uSun)/uSun.y; pc *= mix(1., clamp(0.45 + 0.55*l, 0.4, 1.5)*(0.62 + 0.62*smoothstep(0.02, 0.35, crk)), smoothstep(0.02, 0.85, Mg.b)); }
        pc = mix(pc, pc*0.7 + realm*0.38, Dr.a*uRealm*0.2);
""")
rep("vec3 realm = Dr.rgb, c = vec3(0.);","vec3 realm = Dr.rgb, c = vec3(0.), Mg = lavaU(vW.xz); float crk = 1.;")
i=s.index("      { float lu = lavaU(vW.xz); if(lu > 0.01){"); e=s.index("\n",i)
s=s[:i]+"""      { float I = max(Mg.r, 0.2*smoothstep(0.62, 0.95, Mg.b)*smoothstep(0.42, 0.62, b3));   /* v6.4 · lava fills the cracks of the crust first; where the heat is strong the plates drown in it */
        if(I > 0.03){ if(crk > 0.999) crk = texture2D(tGD, mat2(.8, .6, -.6, .8)*vW.xz/104.).g;
          float q = I*1.12 - crk - 0.05, hot = smoothstep(0., 0.2, q), pulse = 0.88 + 0.12*sin(uTime*0.9 + vW.x*0.05 + b3*9.);
          vec3 lc = mix(vec3(0.62, 0.07, 0.015), vec3(1.0, 0.33, 0.05), smoothstep(0.02, 0.42, q)); lc = mix(lc, vec3(1.0, 0.72, 0.26), smoothstep(0.5, 0.95, q));
          c = mix(c, lc*pulse, hot*0.95); c += vec3(0.5, 0.11, 0.02)*I*I*0.4*(1. - hot); } }"""+s[e:]
rep("  function animate(t) {","""  // ---------------------------------------------------------------- v6.4 · forests of single small trees, at map scale (a tree here is far larger than a real one, as on an overworld map)
  const TCH = [];
  {
    await tick(0.9, 'กำลังปลูกป่า…');
    const px = im => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); return g.getImageData(0, 0, im.width, im.height).data; };
    const D = px(imTR), K = px(imTC), DW = imTR.width, DH = imTR.height, KW = imTC.width, r = mulberry(64), SP = { low: 6.6, mid: 5.0, high: 4.2 }[Q], CH = 260;
    const lump = (d, sq, list) => { const b = new GB(); list.forEach(([x, y, z, R], i) => b.add(d < 0 ? new THREE.OctahedronGeometry(1, 0) : blob(d, d ? 0.42 : 0.3, i * 2.7 + 1), M4(x, y, z, R, R * sq, R), W1, 1, [0, 0.42, 0], 0.5)); return b.build(); };
    const cone = list => { const b = new GB(); list.forEach(([y, R, h, n]) => b.add(new THREE.ConeGeometry(R, h, n, 1, true), M4(0, y, 0), W1, 1, [0, 0.45, 0], 0.55)); return b.build(); };
    const LOD = [
      [lump(1, 0.9, [[0, .56, 0, .42], [.3, .42, .1, .3], [-.24, .4, -.2, .32], [-.05, .36, .3, .28]]), lump(1, 0.95, [[0, .46, 0, .54]]), lump(0, 0.95, [[0, .46, 0, .58]]), lump(-1, 0.9, [[0, .44, 0, .66]])],
      [cone([[.32, .4, .56, 8], [.62, .31, .5, 8], [.92, .2, .46, 7]]), cone([[.4, .4, .7, 6], [.82, .27, .66, 6]]), cone([[.58, .4, 1.12, 5]]), cone([[.58, .44, 1.12, 4]])]];
    const m = mat({ p: { vertexColors: true }, v: TREE_V, f: `varying vec3 vC; varying vec3 vN; varying vec3 vW; varying float vL;
      void main(){   /* leaves: clumps of light and dark that also bend the light, so a crown is not a smooth ball */
        vec4 t = texture2D(uBrush, vec2(vW.x + vW.y*0.6, vW.z - vW.y*0.8)*0.085), q = texture2D(uBrush, vec2(vW.z + vW.y*0.7, vW.x + vW.y*0.5)*0.21);
        float near = smoothstep(1100., 250., distance(cameraPosition, vW));
        vec3 n = normalize(vN + (vec3(t.g, q.g, t.r) - 0.5)*2.6*near); float b = mix(0.5, t.g*0.55 + q.g*0.45, near);
        vec3 c = paint(vC*(0.35 + 1.3*b), n, vW, gshadow(vW), b);
        gl_FragColor = vec4(fogit(c, vW, 1.), 1.); }` }), B = new Map(), keep = PL.filter(p => ['capital', 'port', 'village', 'mine', 'camp', 'fort', 'elu', 'shrine', 'cave', 'sixc', 'oldcity'].includes(p.kind)).map(p => [p.x, p.z, p.kind === 'elu' ? 19 : p.kind === 'capital' ? 11 : 7]);
    keep.push([1978, -453, 17]);
    let n = 0;
    for (let z = -2088 + SP / 2; z < 1990; z += SP) { for (let x = -3336 + SP / 2; x < 4400; x += SP) {
      const X = x + (r() - .5) * SP * .9, Z = z + (r() - .5) * SP * .9, i = Math.floor((X + 3336) / 3), j = Math.floor((Z + 2088) / 3), o = (j * DW + i) * 4; if (i < 0 || j < 0 || i >= DW || j >= DH) continue;
      if (D[o] < 20 || r() * 235 > D[o]) continue; if (keep.some(k => Math.hypot(k[0] - X, k[1] - Z) < k[2])) continue;
      const y = heightAt(X, Z); if (y < 0.45) continue;
      const kind = r() * 255 < D[o + 1] ? 1 : 0, id = Math.floor(X / CH) + '_' + Math.floor(Z / CH) + '_' + kind; let c = B.get(id); if (!c) B.set(id, c = { kind, m: [], c: [], lo: 1e9, hi: -1e9, x0: Math.floor(X / CH) * CH, z0: Math.floor(Z / CH) * CH });
      const S = SP * (kind ? 1.0 : 1.12) * (0.78 + 0.5 * r()), k = (((j >> 1) * KW + (i >> 1)) * 4), v = 0.8 + 0.45 * r(), hu = (r() - .5) * .22, g = D[o + 2] / 255;
      dummy.position.set(X, y - S * .1, Z); dummy.rotation.set(0, r() * 6.28, 0); dummy.scale.set(S, S * (0.9 + .3 * r()), S); dummy.updateMatrix(); for (let q = 0; q < 16; q++) c.m.push(dummy.matrix.elements[q]);
      const f = v * 1.22 / 255; let R = K[k] * f * (1 + hu) + .015, G = K[k + 1] * f + .01, L = K[k + 2] * f * (1 - hu) * .85; { const cap = .34 * v; if (G > cap) { const q = cap / G; R *= q; G *= q; L *= q; } R = Math.min(R, G * .82); L = Math.min(L, G * .7); } R = mix(R, .80 * v, g * .8); G = mix(G, .62 * v, g * .8); L = mix(L, .17 * v, g * .8); c.c.push(R, G, L);
      c.lo = Math.min(c.lo, y); c.hi = Math.max(c.hi, y); n++;
    } if ((j_ => j_ % 40 === 0)(Math.round(z / SP))) await tick(0.9 + 0.05 * (z + 2088) / 4080); }
    for (const c of B.values()) {
      const N = c.m.length / 16, im = new THREE.InstancedMesh(LOD[c.kind][3], m, N), M = im.instanceMatrix.array, C = new Float32Array(N * 3), ord = Array.from({ length: N }, (_, i) => i);
      for (let i = N - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)), t = ord[i]; ord[i] = ord[j]; ord[j] = t; }   /* mixed order, so a part of them is an even thinning */
      ord.forEach((s, i) => { for (let q = 0; q < 16; q++) M[i * 16 + q] = c.m[s * 16 + q]; for (let q = 0; q < 3; q++) C[i * 3 + q] = c.c[s * 3 + q]; });
      im.instanceColor = new THREE.InstancedBufferAttribute(C, 3); im.frustumCulled = false; im.matrixAutoUpdate = false; scene.add(im);
      TCH.push({ im, N, g: LOD[c.kind], box: new THREE.Box3(V3(c.x0 - 4, c.lo - 1, c.z0 - 4), V3(c.x0 + CH + 4, c.hi + 8, c.z0 + CH + 4)) });
    }
    window.__trees = n;
  }
  function treesTick() {   /* after terrainTick: uses the same view frustum */
    const globe = U.uGlobe.value > 0.0005, cp = camera.position, k = innerHeight * PR / 900;
    for (const c of TCH) {
      const d = c.box.distanceToPoint(cp), vis = !globe && d < 3600 * k && tFr.intersectsBox(c.box); c.im.visible = vis; if (!vis) continue;
      const l = d < 60 * k ? 0 : d < 260 * k ? 1 : d < 620 * k ? 2 : 3, g = c.g[l]; if (c.im.geometry !== g) c.im.geometry = g; c.im.count = Math.ceil(c.N * clamp(1.0 - (d - 700 * k) / 1600, 0.4, 1));
    }
  }
  function animate(t) {""")
rep("    terrainTick();\n","    terrainTick(); treesTick();\n")
# ---- v6.5 · graphics cards on Windows read at most 16 pictures in one material; the ground used 17 and was not drawn at all.
# The old world picture (tWW) lies wholly under the newer world skin (tUU), so it is no longer read.
rep("uniform sampler2D tWW; uniform sampler2D tHD;","uniform sampler2D tHD;")
rep("  vec3 c = texture2D(tWW, (xz - uPW.xy)/uPW.zw, bias).rgb;\n","  vec3 c = vec3(0.);\n")
rep("{ float wu = edgeW(xz, uPU, 20.); if(wu > 0.) c = mix(c, texture2D(tUU, (xz - uPU.xy)/uPU.zw, bias).rgb, wu); }","c = texture2D(tUU, (xz - uPU.xy)/uPU.zw, bias).rgb;")
rep("  vec3 c = texture2D(tWW, (xz - uPW.xy)/uPW.zw).rgb;\n","  vec3 c = vec3(0.);\n")
rep("if(wu > 0.){ c = mix(c, texture2D(tUU, (xz - uPU.xy)/uPU.zw).rgb, wu); w = max(w, wu); }","c = texture2D(tUU, (xz - uPU.xy)/uPU.zw).rgb; w = max(w, wu);")
