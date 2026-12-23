# ---- 1. the ground mesh in pieces: only what is in view is drawn, far pieces with fewer triangles (the borders stay whole, so no gaps)
rep("  tg.setIndex(new THREE.BufferAttribute(gridIndex(NU, NV), 1));\n  tg.computeVertexNormals();\n","""  // v6.3 · the ground was one mesh of 7 million triangles, all drawn every frame. Now it is cut in pieces; see terrainTick
  {
    const n = new Float32Array(tpos.length), W = NU + 1;
    for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
      const o = (j * W + i) * 3, l = (i > 0 ? -3 : 0), r = (i < NU ? 3 : 0), u = (j > 0 ? -W * 3 : 0), d = (j < NV ? W * 3 : 0);
      const nx = -(tpos[o + r + 1] - tpos[o + l + 1]) / (tpos[o + r] - tpos[o + l]), nz = -(tpos[o + d + 1] - tpos[o + u + 1]) / (tpos[o + d + 2] - tpos[o + u + 2]), q = 1 / Math.sqrt(nx * nx + nz * nz + 1);
      n[o] = nx * q; n[o + 1] = q; n[o + 2] = nz * q;
    }
    tg.setAttribute('normal', new THREE.BufferAttribute(n, 3));
  }
""")
rep("  const terrain = new THREE.Mesh(tg, mat(TOPT));\n\n  terrain.frustumCulled = false; scene.add(terrain);\n","""  const terrain = new THREE.Group(), TPC = []; scene.add(terrain);
  {
    const m = mat(TOPT), W = NU + 1, C = 96;
    // one piece at stride s; along its border every point is kept, so pieces of different detail always meet
    const pieceIndex = (i0, j0, i1, j1, s) => {
      const id = [], at = (i, j) => j * W + i;
      for (let j = j0; j < j1; j += s) for (let i = i0; i < i1; i += s) {
        const a = Math.min(i + s, i1), b = Math.min(j + s, j1), L = i === i0, R = a === i1, T = j === j0, B = b === j1;
        if (s === 1 || !(L || R || T || B)) { id.push(at(i, j), at(i, b), at(a, j), at(a, j), at(i, b), at(a, b)); continue; }
        const ring = [];
        if (L) for (let q = j; q < b; q++) ring.push(at(i, q)); else ring.push(at(i, j));
        if (B) for (let q = i; q < a; q++) ring.push(at(q, b)); else ring.push(at(i, b));
        if (R) for (let q = b; q > j; q--) ring.push(at(a, q)); else ring.push(at(a, b));
        if (T) for (let q = a; q > i; q--) ring.push(at(q, j)); else ring.push(at(a, j));
        // fan from a point in the middle of the cell
        const c = at((i + a) >> 1, (j + b) >> 1); for (let q = 0; q < ring.length; q++) id.push(c, ring[q], ring[(q + 1) % ring.length]);
      }
      return new THREE.BufferAttribute(new Uint32Array(id), 1);
    };
    for (let j = 0; j < NV; j += C) for (let i = 0; i < NU; i += C) {
      const i1 = Math.min(i + C, NU), j1 = Math.min(j + C, NV); let lo = 1e9, hi = -1e9;
      for (let q = j; q <= j1; q++) for (let p = i; p <= i1; p++) { const y = tpos[(q * W + p) * 3 + 1]; if (y < lo) lo = y; if (y > hi) hi = y; }
      const o0 = (j * W + i) * 3, o1 = (j1 * W + i1) * 3, box = new THREE.Box3(V3(tpos[o0], lo, tpos[o0 + 2]), V3(tpos[o1], hi, tpos[o1 + 2]));
      const g = [1, 2, 4].map(s => { const q = new THREE.BufferGeometry(); q.setAttribute('position', tg.attributes.position); q.setAttribute('normal', tg.attributes.normal); q.setIndex(pieceIndex(i, j, i1, j1, s)); q.boundingSphere = box.getBoundingSphere(new THREE.Sphere()); return q; });
      const me = new THREE.Mesh(g[2], m); me.matrixAutoUpdate = false; me.frustumCulled = false; terrain.add(me); TPC.push({ me, g, box, deep: hi < -0.02 });
    }
  }
  const tFr = new THREE.Frustum(), tMx = new THREE.Matrix4();
  function terrainTick() {
    const globe = U.uGlobe.value > 0.0005, cp = camera.position; camera.updateMatrixWorld(); tFr.setFromProjectionMatrix(tMx.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    const px = innerHeight * PR / 900;   /* a taller picture keeps full detail further out */
    for (const p of TPC) {
      const d = globe ? cp.distanceTo(GC0) - GRX : p.box.distanceToPoint(cp), vis = globe ? !p.deep : tFr.intersectsBox(p.box) && !(p.deep && d > 2200);
      p.me.visible = vis; if (vis) { const g = p.g[d < 750 * px ? 0 : d < 1900 * px ? 1 : 2]; if (p.me.geometry !== g) p.me.geometry = g; }
    }
  }
""")
rep("    renderer.setRenderTarget(rt); renderer.render(scene, camera);\n","    terrainTick();\n    renderer.setRenderTarget(rt); renderer.render(scene, camera);\n")
# ---- 2. the shader: where the creator's painting covers the land (now everywhere) the old invented ground under it is not worked out at all
rep("      // v3 look, from the creator's high-res Nor'Chorthal painting","""      vec4 P = painted(vW.xz); float nA = northP(vW.xz, 0.).a, slope = 1. - n.y, sh = mix(C.a, 1., uGlobe); vec3 realm = Dr.rgb, c = vec3(0.);
      if(P.a < 0.999){   /* v6.3 · hidden ground is skipped */
      // v3 look, from the creator's high-res Nor'Chorthal painting""")
rep("      float slope = 1. - n.y;\n","")
rep("      vec3 realm = Dr.rgb;\n","")
rep("      float sh = mix(C.a, 1., uGlobe);\n      vec3 c = paint(","      c = paint(")
rep("smoothstep(-0.25, 0.9, dot(nl, uSun));   /* v3 · more relief: sunlit and shaded faces of a ridge read apart */\n","smoothstep(-0.25, 0.9, dot(nl, uSun));   /* v3 · more relief: sunlit and shaded faces of a ridge read apart */\n      }\n")
rep("      vec4 P = painted(vW.xz);\n      float nA = northP(vW.xz, 0.).a;\n","")
# ---- 3. the fine ground near the camera: its normals are made row by row too, so swapping it in never stalls a frame
rep("const j = o.job, P = j.g.attributes.position.array, t0 = performance.now(), PS = o.PS;","const j = o.job, P = j.g.attributes.position.array, Nn = j.g.attributes.normal.array, t0 = performance.now(), PS = o.PS, st = 2 * PS / PN, W3 = (PN + 1) * 3;")
rep("    if (j.row > PN) {\n","""    while (j.row > PN && j.row <= 2 * PN + 1 && performance.now() - t0 < budget) {
      const r = j.row - PN - 1;
      for (let i = 0; i <= PN; i++) {
        const k = r * W3 + i * 3, l = i > 0 ? k - 3 : k, q = i < PN ? k + 3 : k, u = r > 0 ? k - W3 : k, d = r < PN ? k + W3 : k;
        const nx = -(P[q + 1] - P[l + 1]) / (P[q] - P[l]), nz = -(P[d + 1] - P[u + 1]) / (P[d + 2] - P[u + 2]), m = 1 / Math.sqrt(nx * nx + nz * nz + 1);
        Nn[k] = nx * m; Nn[k + 1] = m; Nn[k + 2] = nz * m;
      }
      j.row++;
    }
    if (j.row > 2 * PN + 1) {
""")
rep("j.g.attributes.position.needsUpdate = true; j.g.computeVertexNormals();","j.g.attributes.position.needsUpdate = true; j.g.attributes.normal.needsUpdate = true;")
rep("patchStep(o, 5)","patchStep(o, 3)")
# ---- 4. the old guessed river ribbons no longer cross the painted rivers
rep("*(1. - edgeW(vW.xz, uPW, 140.))*","*(1. - edgeW(vW.xz, uPU, 20.))*")
# ---- 5. the lands of the south as places (working names, no canon yet)
ZN=[('sz_gate', 'ด่านทุ่งเหนือ', 'ประตูจากนอร์ชอร์ธัล', 299, 500, 'คอคอดทุ่งแห้งแซมป่าโปร่ง ทางบกจากนอร์ชอร์ธัลลงมาแดนใต้ เป็นส่วนที่ยังเขียวที่สุดของแดน'), ('sz_old', 'แดนเย็นตัว', 'ทุ่งแห้งและป่าโปร่ง', 37, 582, 'ลาวาเก่าที่เย็นนานแล้ว มีทุ่งแห้งกับป่าเป็นหย่อม เดินทางง่ายที่สุดในแดนใต้'), ('sz_green', 'หุบเถ้าอุดม', 'ทะเลสาบและที่ราบเขียว', 253, 643, 'เถ้าแร่จากภูเขาไฟทางใต้ทำให้ดินดีที่สุดในแดน ลำธารลงทะเลสาบแล้วออกทะเลทางตะวันออก'), ('sz_obs', 'ทุ่งออบซิเดียน', 'ที่ราบแก้วดำ', -117, 720, 'ที่ราบแก้วดำที่ธารลาวาตัดผ่าน แหล่งออบซิเดียนอาบมานาไฟ'), ('sz_dune', 'ทะเลทรายเถ้า', 'เนินเถ้าสีซีดใต้ฝนเถ้าเวท', 422, 767, 'แอ่งตะวันออกที่ฝนเถ้าเวทตกทับถมเป็นเนิน ลมเปลี่ยนทางเดินทุกฤดู'), ('sz_wall', 'กำแพงเขี้ยวเถ้า', 'แนวเขากั้นความร้อน', -150, 845, 'แนวเขากั้นแดนลาวาทางใต้ออกจากทุ่งทางเหนือ ช่องเขามีน้อย'), ('sz_fire', 'ทุ่งธารลาวา', 'แผ่นดินไหม้และลาวา', -425, 1059, 'แผ่นดินหินไหม้ที่ความร้อนแทรกขึ้นมาตามรอยแตก มีธารลาวาหลายสายไหลลงทะเลใต้'), ('sz_spr', 'ชายฝั่งบ่อเดือด', 'บ่อน้ำร้อนและผาไอน้ำ', -71, 1190, 'บ่อน้ำร้อนสีฟ้าเขียวบนผาริมทะเลเดือด'), ('sz_rust', 'แคนยอนสนิม', 'หุบผาหินแดง', 400, 1121, 'หุบผาหินแดงซ้อนชั้น แร่หายากและทางลับใต้หน้าผา'), ('sz_isle', 'เกาะไฟตะวันออก', 'ภูเขาไฟและป่าชื้นกลางเกาะ', 808, 1095, 'เกาะหินไหม้มีภูเขาไฟทางเหนือ และป่าชื้นบนดินเถ้ากลางเกาะ')]
js=''.join("  place(%s);\n"%json.dumps(dict(id=i,th=t,en='',sub=u,d=d+' (ร่างผังโดย Claude 23 ธ.ค. ชื่อยังไม่ใช่ canon)',src='Codex v10a #GR4 · ผังแดนใต้ v6.6',guess='ชื่อและขอบเขตเป็นร่าง รอผู้สร้างยืนยัน',x=x,z=y,kind='zone',tier=2),ensure_ascii=False) for i,t,u,x,y,d in ZN)
rep("  place({ id: 'elu', th:",js+"  place({ id: 'elu', th:")
rep("['ภูมิภาคของโลก', p => p.kind === 'region'],","['ภูมิภาคของโลก', p => p.kind === 'region'], ['เขตใน Chel\\'Koranor (ร่าง)', p => p.kind === 'zone'],")
rep("elukhor: 0, oldcity: 5,","elukhor: 0, zone: 6, oldcity: 5,")
rep("if (!p.v) p.v = { region:","if (!p.v) p.v = { zone: [10, 34, 300], region:")
