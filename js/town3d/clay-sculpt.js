// R20 (23 Dec 2026, named and approved by the user): the item shop and the forge of Fernvale and what stands round them, sculpted as clay piece by piece.
//   await sculptPieces(THREE, loader, MODELS)      after r18.materials(): swaps the models that have a clay version
//   makeBlobs(THREE)                               grass, leaves and flowers on the ground as small pressed pieces (used by r18.js)
import { lumpTexture } from './clay.js';

export const ZONE = { x: -13, z: 1, r: 25 };   // the sample's ground, metres

/** matte clay: colour from the vertices, thumb dents, and fingerprints here and there */
export function clayMaterial(THREE, o = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .66, metalness: 0, ...o });
  m.onBeforeCompile = sh => {
    sh.uniforms.clayLumps = { value: lumpTexture(THREE) };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vClay;').replace('#include <project_vertex>', `#include <project_vertex>
      {vec4 w=vec4(transformed,1.);
      #ifdef USE_INSTANCING
       w=instanceMatrix*w;
      #endif
      vClay=(modelMatrix*w).xyz;}`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vClay;uniform sampler2D clayLumps;
      vec3 lumpAt(vec2 q){return texture2D(clayLumps,q).rgb-.5;}
      vec3 hash3(vec3 p){return fract(sin(vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6))))*43758.5453);}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      {vec3 L=lumpAt(vClay.xz*.55+vClay.y*vec2(.37,.61))+.75*lumpAt(vClay.zx*1.9+vClay.y*vec2(1.7,1.1));
       // a fingerprint: rings round a point, in some cells only
       vec3 c=floor(vClay/.62),h=hash3(c),o=(c+.3+.4*h)*.62-vClay;float d=length(o),on=step(.62,h.x)*(1.-smoothstep(.12,.26,d));
       L+=o/max(d,.01)*sin(d*150.+h.y*6.)*on*.42*(1.-smoothstep(.012,.035,length(fwidth(vClay))));
       normal=normalize(normal+mat3(viewMatrix)*L*.55);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      {float v=lumpAt(vClay.zx*.31+vClay.y*vec2(.21,.43)).x;diffuseColor.rgb*=1.+v*.30;}`);   // clay kneaded from two batches
  };
  m.customProgramCacheKey = () => 'clay-sculpt'; return m;
}

/** made by tools/buildings/clay/claypieces.py, every tile and beam rounded by itself, the painted atlas kept as scraped, washed detail */
// Trees stay as in R19: the user finds them prettier than both clay versions (23 Dec 2026).
export const PIECES_DIR = 'assets/village-town/3d-clay2/';
export const PIECES = ['building-shop-fv', 'plaza-tree-ring', 'street-well', 'street-bench', 'garden-flower-box', 'kit-street-lamp', 'gov-proclamation-board', 'hero-flower-pot', 'mira-lupins', 'mira-planter',
  'shop-barrels', 'shop-basket', 'shop-display-table', 'shop-flower-barrel', 'shop-goods-crate', 'wall-fence-iron', 'wall-fence-iron-1', 'wall-fence-iron-2', 'wall-fence-iron-post',
  // 23 Dec 2026 · the forge and its yard
  'building-forge-fv', 'forge-anvil', 'forge-bench', 'forge-quench', 'forge-grindstone', 'forge-coal', 'forge-weapons', 'kit-anvil-stand', 'kit-quench-barrel', 'kit-sign-forge', 'street-woodpile', 'street-wheelbarrow', 'trade-trade-chest',
  'hero-barrel', 'hero-crate', 'hero-crate-stack', 'hero-sack', 'hero-bush', 'mira-flower-bush', 'wall-fence-wood', 'wall-fence-wood-1', 'wall-fence-wood-post'];
const unpack = async url => { const r = await fetch(url); if (!r.ok) return null; const b = await r.arrayBuffer(), u = new Uint8Array(b); return u[0] === 0x1f && u[1] === 0x8b ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b };

/** from the town's wall material (its atlas pictures and weathering stay): colour calm like kneaded clay, the painted lines as a dark wash in the grooves, deeper relief */
function piecesMaterial(old) {
  const m = old.clone(), prior = old.onBeforeCompile; m.vertexColors = true; m.normalScale.set(1.05, 1.05); m.name = 'clay-pieces';
  m.onBeforeCompile = (sh, r) => {
    prior.call(m, sh, r);
    sh.fragmentShader = sh.fragmentShader.replace(/fineP\.rgb=mix\(.*?;(?=diffuseColor)/, `vec3 kn=texture2D(map,vMapUv,4.5).rgb;float wash=dot(fineP.rgb,vec3(.34))/max(dot(kn,vec3(.34)),.02);
        fineP.rgb=mix(kn,fineP.rgb,.30)*mix(1.,clamp(wash,.45,1.25),.62);`)
      .replace('roughnessFactor=min(roughnessFactor,0.80)', 'roughnessFactor=min(roughnessFactor,.68)')
      .replace('#include <lights_physical_fragment>', `{vec3 L=texture2D(clayLumps,vClay.zx*3.1+vClay.y*vec2(2.3,1.9)).rgb-.5;normal=normalize(normal+mat3(viewMatrix)*L*.34);}\n#include <lights_physical_fragment>`);   // small dents of a modelling tool
  };
  m.customProgramCacheKey = () => old.customProgramCacheKey() + '|pieces'; return m;
}

export async function sculptPieces(THREE, loader, MODELS) {
  const made = new Map(); 
  await Promise.all(PIECES.filter(n => MODELS[n]).map(async n => {
    const b = await unpack(PIECES_DIR + n + '.glb.gz').catch(() => null); if (!b) return;
    let old = null; MODELS[n].traverse(o => { if (o.isMesh) old ??= o.material }); if (!made.has(old)) made.set(old, piecesMaterial(old));
    const g = await loader.parseAsync(b, ''); g.scene.traverse(o => { if (o.isMesh) { o.material = made.get(old); o.castShadow = o.receiveShadow = true } });
    g.scene.userData = { ...MODELS[n].userData, clayPieces: true }; MODELS[n] = g.scene;
  }));
}

/** small pressed pieces: add(x, y, z, [rx, ry, rz], lean, turn, colour) … mesh(S) */
export function makeBlobs(THREE) {
  const list = [], d = new THREE.Object3D(), c = new THREE.Color();
  return {
    in: (x, z) => Math.hypot(x - ZONE.x, z - ZONE.z) < ZONE.r,
    add(x, y, z, r, lean, turn, col) { list.push([x, y, z, r, lean, turn, col]) },
    mesh(S) {
      const g = new THREE.IcosahedronGeometry(1, 2); g.computeVertexNormals(); g.setAttribute('normal', g.attributes.position.clone());
      const n = g.attributes.position.count; g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(1), 3));
      const m = new THREE.InstancedMesh(g, clayMaterial(THREE), list.length); m.name = 'r18-clay-bits'; d.rotation.order = 'YXZ';
      list.forEach(([x, y, z, r, lean, turn, col], i) => { d.position.set(x, y, z); d.scale.set(...r); d.rotation.set(lean, turn, 0); d.updateMatrix(); m.setMatrixAt(i, d.matrix); m.setColorAt(i, c.setRGB(...col)) });
      m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); S.add(m); return list.length;
    },
  };
}
