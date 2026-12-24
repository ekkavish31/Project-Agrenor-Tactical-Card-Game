// Picture sheet of town models in the game's own R20 materials and light: node tools/town/sheet-models.cjs <out.jpg> <model> …   (needs node tools/dev-server.cjs --port 8810)
// OLD=1 shows the versions in 3d/ instead of the R18 / clay ones · COLS=6 · TILE=320 · TURN=quarter turns of the camera
const { chromium } = require('playwright'), fs = require('fs'), [out, ...names] = process.argv.slice(2);
const cfg = { names, old: !!process.env.OLD, cols: +process.env.COLS || 6, tile: +process.env.TILE || 320, turn: +process.env.TURN || 0 };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage();
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() === 'error' && console.log(m.text().slice(0, 300)));
  await p.route('**/__sheet', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><body><script src="js/vendor/three-glb.js"></script><script src="js/asset-catalog-3d.js"></script></body>' }));
  await p.goto('http://localhost:8810/__sheet');
  const { img, size } = await p.evaluate(async cfg => {
    const { THREE, GLTFLoader } = window.THREE3, at = f => import('/js/town3d/' + f);
    const { loadModels } = await at('scene.js'), { loadR18, R18_DIR } = await at('r18.js'), { R18_MODELS } = await at('r18-models.js'), { sculptPieces, clayUrl } = await at('clay-sculpt.js');
    const urlOf = n => { const packed = !cfg.old && (R18_MODELS.has(n) || n.startsWith('scape-')), e = window.AssetCatalog3D?.byId(n), f = packed ? R18_DIR + n + '.glb.gz' : e?.file ? 'assets/' + e.file : 'assets/village-town/3d/' + n + (n.startsWith('building-') ? '.glb.gz' : '.glb'), u = { glb: '/' + f, site: '/' + f.replace(/\.glb(\.gz)?$/, '.site.json') }, c = cfg.old ? u : clayUrl(n, u); return { glb: '/' + c.glb.replace(/^\//, ''), site: '/' + c.site.replace(/^\//, '') } };
    const [{ MODELS, info }, r18] = await Promise.all([loadModels(THREE, GLTFLoader, cfg.names, urlOf, null, { loose: true }), loadR18(THREE, { sculpt: true })]);
    r18.materials(MODELS); sculptPieces(THREE, MODELS);
    const T = cfg.tile, H = Math.round(T * .82), R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setSize(T, H); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
    R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.2;
    const S = new THREE.Scene(); S.background = new THREE.Color(0x7d8a5c); S.add(new THREE.HemisphereLight(0xffeccc, 0x4a3a24, 1.4)); const sun = new THREE.DirectionalLight(0xffdcae, 3); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.normalBias = .02; S.add(sun, sun.target);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ color: 0x8a8a5a, roughness: 1 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; S.add(floor);
    const C = new THREE.OrthographicCamera(-1, 1, 1, -1, -300, 300), cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = cfg.cols * T; cv.height = Math.ceil(cfg.names.length / cfg.cols) * H; const size = {};
    cfg.names.forEach((n, i) => {
      const m = MODELS[n], x = i % cfg.cols * T, y = Math.floor(i / cfg.cols) * H; g.font = '13px sans-serif'; g.fillStyle = '#fff'; if (!m) { g.fillText(n + ' missing', x + 6, y + 20); return }
      S.add(m); const B = new THREE.Box3().setFromObject(m), c = B.getCenter(new THREE.Vector3()), r = B.getSize(new THREE.Vector3()).length() / 2 * .92, a = Math.PI / 4 + cfg.turn * Math.PI / 2; let tris = 0; m.traverse(o => { if (o.isMesh) tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3 });
      sun.position.copy(c).add(new THREE.Vector3(-.45, 1, .75).multiplyScalar(40)); sun.target.position.copy(c); Object.assign(sun.shadow.camera, { left: -r * 1.5, right: r * 1.5, top: r * 1.5, bottom: -r * 1.5, near: 1, far: 120 }); sun.shadow.camera.updateProjectionMatrix(); sun.shadow.needsUpdate = true;
      C.position.copy(c).add(new THREE.Vector3(Math.sin(a), .62, Math.cos(a)).multiplyScalar(60)); C.lookAt(c); C.left = -r; C.right = r; C.top = r * .82; C.bottom = -r * .82; C.updateProjectionMatrix();
      R.render(S, C); g.drawImage(R.domElement, x, y); g.fillStyle = '#0009'; g.fillRect(x, y, T, 18); g.fillStyle = '#fff'; size[n] = Math.round(tris); g.fillText(`${n} · ${(tris / 1000).toFixed(1)}k`, x + 4, y + 13); S.remove(m);
    });
    return { img: cv.toDataURL('image/jpeg', .88), size };
  }, cfg);
  fs.writeFileSync(out, Buffer.from(img.split(',')[1], 'base64')); console.log(JSON.stringify(size)); await b.close();
})().catch(e => { console.error(e.message); process.exit(1) });
