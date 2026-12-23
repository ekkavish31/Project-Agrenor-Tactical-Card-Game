
# ---- v6.6 · Nor'Qrad as one modelled range (2 km heights, 1 km normals, weight in the third / alpha channel); it takes the place of the old test tile, so the ground still reads 16 pictures
rt=np.load('/tmp/v66/rtile.npz'); q=np.clip(np.round((rt['R']+6)/146*65535),0,65535).astype(np.uint32); RH_,RW_=q.shape
i,e,G=getj('window.AGRX='); G['HX']=[-100,-1780,2,RW_,RH_]
G['hx']=enc(Image.fromarray(np.dstack([(q>>8).astype(np.uint8),(q&255).astype(np.uint8),(rt['w']*255).round().astype(np.uint8)])),'PNG')
nx_,nz_=rt['nx'],rt['nz']; ny_=np.sqrt(np.clip(1-nx_**2-nz_**2,0,1)); G['nx']=enc(Image.fromarray((np.dstack([nx_*.5+.5,ny_*.5+.5,nz_*.5+.5,rt['wn']])*255).round().clip(0,255).astype(np.uint8)),'WEBP',quality=88,exact=True); put('window.AGRX=',i,e,G)
rep("  const XHh = new Float32Array(XW * XHn);","  const XHh = new Float32Array(XW * XHn), XHw = new Float32Array(XW * XHn);")
rep("XHh[i] = (d[i * 4] * 256 + d[i * 4 + 1]) / 65535 * 146 - 6; }\n  function xsm","{ XHh[i] = (d[i * 4] * 256 + d[i * 4 + 1]) / 65535 * 146 - 6; XHw[i] = d[i * 4 + 2] / 255; } }\n  function xsm")
rep("  const xwAt = (X, Z) => smooth(0, 30, Math.min(X - XX0, XX0 + XW * XK - X, Z - XZ0, XZ0 + XHn * XK - Z));","  const xwAt = (X, Z) => (X < XX0 || Z < XZ0 || X > XX0 + XW * XK || Z > XZ0 + XHn * XK) ? 0 : bil(XHw, XW, XHn, XX0, XZ0, XK, X, Z);\n  const rangeH = (h, X, Z) => { const w = xwAt(X, Z); return w > 0 ? mix(h, xsm(X, Z), w) : h; };   // v6.6 · the new Nor'Qrad lies over every other height map")
rep("  const gxAt0 = (X, Z) => { const w = xwAt(X, Z), h = ghAt(X, Z); return w > 0 ? mix(h, xsm(X, Z), w) : h; };","  const gxAt0 = (X, Z) => ghAt(X, Z);")
rep("return hw > 0 ? mix(h, qsm(ZH, X, Z), hw) : h; };","return rangeH(hw > 0 ? mix(h, qsm(ZH, X, Z), hw) : h, X, Z); };")
rep("let h = hw > 0 ? mix(gxAt(X, Z), qsm(ZH, X, Z), hw) : gxAt(X, Z);","let h = rangeH(hw > 0 ? mix(gxAt(X, Z), qsm(ZH, X, Z), hw) : gxAt(X, Z), X, Z);")
a=s.index("      { float wx = edgeW(vW.xz, uPX, 30.)"); b_=s.index("      /* v5.8 · Nul-Nor'Qrad: its own 0.58 km normal map"); s=s[:a]+s[b_:]
rep("      vec2 uv = (vW.xz - uG.xy)*uG.zw;\n      vec4 A = texture2D(tA, uv), B","""      { vec2 q = (vW.xz - uPX.xy)/uPX.zw;
        if(vW.y > 0.3 && q.x > 0. && q.y > 0. && q.x < 1. && q.y < 1.){ vec4 t = texture2D(tNX, q);
          if(t.a > 0.){ vec3 Nx = normalize(t.xyz*2. - 1.); n = normalize(mix(n, Nx, 0.92*t.a)); nl = normalize(mix(nl, Nx, 0.92*t.a*(1. - uGlobe))); } } }
      vec2 uv = (vW.xz - uG.xy)*uG.zw;
      vec4 A = texture2D(tA, uv), B""")
rep("const VOLC = [{ x: vx0 - 6, z: vz0, r: 80, h: 44, main: 1 }, { x: 144, z: 882, r: 105, h: 56, vakor: 1 }, { x: 792, z: 990, r: 55, h: 30 }];","const VOLC = [{ x: -136, z: 1123, r: 84, h: 46, main: 1 }, { x: 160, z: 925, r: 105, h: 56, vakor: 1 }, { x: 792, z: 990, r: 55, h: 30 }];")
rep("  for (const v of VOLC) for (let q = 0;","  for (const [x, z, r] of [[-1345, -215, 34], [-1400, 395, 32], [-1265, 790, 38], [-1330, 625, 26], [-2045, 235, 24]]) for (let q = 0; q < 5; q++) SP.push([x, H(x, z) + 1, z, r, 2, q / 5, 1, 0.55, 0.42, 0.4, 0.4]);\n  for (const v of VOLC) for (let q = 0;")

i=s.index("OLD({ id: 'vakor'"); e=s.index("\n",i); L=s[i:e]; L2=re.sub(r"x: 144\b","x: 160",re.sub(r"z: 882\b","z: 925",L)); print('vakor moved',L!=L2,L[-160:]); s=s[:i]+L2+s[e:]

rep("smooth(-2500, -2300, x) * smooth(2450, 2250, x)","smooth(-3080, -2960, x) * smooth(2450, 2250, x)")   # the islets on the way to the World Tree need the fine mesh too
