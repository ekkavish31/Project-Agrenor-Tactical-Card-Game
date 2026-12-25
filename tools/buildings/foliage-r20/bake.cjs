// Photographs the R20 leaf cells (cells.js) and lays them and the carved bark (bark.py) into the leaf atlas of the towns:
//   node tools/dev-server.cjs --port 8810 &   node tools/buildings/foliage-r20/bake.cjs <out folder> [cell …]   → <out>/<cell>.png, 512 × 512
// then: python3 tools/buildings/foliage-r20/atlas.py <out folder>
const { chromium } = require('playwright'), fs = require('fs'), [out, ...only] = process.argv.slice(2);
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage();
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() === 'error' && console.log(m.text().slice(0, 600)));
  await p.route('**/__bake', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><script src="js/vendor/three-glb.js"></script>' }));
  await p.goto('http://localhost:8810/__bake');
  const all = await p.evaluate(async () => Object.keys((await import('/tools/buildings/foliage-r20/cells.js')).CELL_ID));
  for (const name of only.length ? only : all) {
    const t = Date.now(), r = await p.evaluate(async name => {
      const { THREE } = window.THREE3, { build, rng } = await import('/tools/buildings/foliage-r20/cells.js'), M = build(name), SS = 3, N = 512 * SS, SN = 1024;
      const R = window.__R ||= new THREE.WebGLRenderer({ preserveDrawingBuffer: true }); R.autoClear = false;
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(M.P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(M.C, 3)); g.setIndex(M.I); g.computeVertexNormals();
      const rt = (n, type) => new THREE.WebGLRenderTarget(n, n, { type, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), sum = rt(N, THREE.FloatType), alb = rt(N, THREE.FloatType), sh = rt(SN, THREE.FloatType);
      const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 6); cam.position.z = 3; cam.updateMatrixWorld();
      const L = new THREE.OrthographicCamera(-1.5, 1.5, 1.5, -1.5, 0, 6), u = { map: { value: sh.texture }, LM: { value: new THREE.Matrix4() }, l: { value: new THREE.Vector3() }, w: { value: 1 } };
      const vs = 'attribute vec3 color;varying vec3 c,n,p;void main(){c=color;n=normal;p=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', mat = (fs, o) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: 'varying vec3 c,n,p;' + fs, side: THREE.DoubleSide, ...o });
      const colour = mat('void main(){gl_FragColor=vec4(c,1.);}', {}), depth = mat('void main(){gl_FragColor=vec4(gl_FragCoord.z);}', {}),
        light = mat(`uniform sampler2D map;uniform mat4 LM;uniform vec3 l;uniform float w;void main(){vec3 N=normalize(n);if(N.z<0.)N=-N;vec4 q=LM*vec4(p+N*.006,1.);vec3 s=q.xyz*.5+.5;float v=0.;for(int i=0;i<4;i++){vec2 o=vec2(float(i%2)-.5,float(i/2)-.5)/${SN}.;v+=texture2D(map,s.xy+o).r+.0022>s.z?.25:0.;}
          float d=dot(N,l);gl_FragColor=vec4(vec3(w*v*max(0.,d*.8+.2)),w);}`, { uniforms: u, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthFunc: THREE.EqualDepth, depthWrite: false, transparent: true });
      const m = new THREE.Mesh(g, colour), S = new THREE.Scene(); S.add(m); m.frustumCulled = false;
      const draw = (mt, target, c, clear = true) => { m.material = mt; R.setRenderTarget(target); if (clear) { R.setClearColor(0, 0); R.clear() } R.render(S, c) };
      draw(colour, alb, cam); draw(mat('void main(){gl_FragColor=vec4(0.);}', {}), sum, cam);
      const r = rng(5), K = 18, SKY = 44, lamps = []; const key = new THREE.Vector3(-.46, .72, .55).normalize();   // the sun of the town pictures: upper left, a little toward the eye
      for (let i = 0; i < K; i++) lamps.push([key.clone().add(new THREE.Vector3(r() - .5, r() - .5, r() - .5).multiplyScalar(.3)).normalize(), .56 / K]);
      for (let i = 0; i < SKY; i++) { const z = (i + .5) / SKY, a = i * 2.39996, q = Math.sqrt(1 - z * z); lamps.push([new THREE.Vector3(q * Math.cos(a), q * Math.sin(a) + .35, z + .1).normalize(), .62 / SKY]) }
      for (const [d, w] of lamps) { L.position.copy(d).multiplyScalar(3); L.up.set(0, 1, .01); L.lookAt(0, 0, 0); L.updateMatrixWorld(); L.matrixWorldInverse.copy(L.matrixWorld).invert(); R.setClearColor(0xffffff, 1); m.material = depth; R.setRenderTarget(sh); R.clear(); R.render(S, L);
        u.LM.value.multiplyMatrices(L.projectionMatrix, L.matrixWorldInverse); u.l.value.copy(d); u.w.value = w; draw(light, sum, cam, false) }
      const A = new Float32Array(N * N * 4), B = new Float32Array(N * N * 4); R.readRenderTargetPixels(alb, 0, 0, N, N, A); R.readRenderTargetPixels(sum, 0, 0, N, N, B);
      const snow = name === 'snow-needles', px = new Uint8ClampedArray(512 * 512 * 4);
      for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) { let a = 0, c = [0, 0, 0];
        for (let j = 0; j < SS; j++) for (let i = 0; i < SS; i++) { const k = (((511 - y) * SS + j) * N + x * SS + i) * 4; if (A[k + 3] < .5) continue; a++; const s = Math.min(1.25, B[k]), white = snow && A[k + 2] > .85 ? 1 : 0;
          const lo = white ? [.66, .76, .92] : [.30, .36, .42], hi = white ? [1.02, 1.01, 1.0] : [1.24, 1.2, 1.02], t = Math.min(1, s / .85) ** (white ? .8 : 1.05); for (let q = 0; q < 3; q++) c[q] += A[k + q] * (lo[q] + (hi[q] - lo[q]) * t) }   // cool shade, warm light
        const o = (y * 512 + x) * 4; if (a) { for (let q = 0; q < 3; q++) px[o + q] = c[q] / a * 255; px[o + 3] = a / (SS * SS) * 255 } }
      for (const t of [sum, alb, sh]) t.dispose(); g.dispose();
      const cv = document.createElement('canvas'); cv.width = cv.height = 512; cv.getContext('2d').putImageData(new ImageData(px, 512, 512), 0, 0); return { png: cv.toDataURL('image/png').split(',')[1], tris: M.I.length / 3 };
    }, name);
    fs.writeFileSync(`${out}/${name}.png`, Buffer.from(r.png, 'base64')); console.log(name, r.tris, 'tris', (Date.now() - t) / 1000 + ' s');
  }
  await b.close();
})().catch(e => { console.error(e.message); process.exit(1) });
