// The soft random patches of the town's surfaces (weathered roofs, stained stone, grass and gravel), read from two small pictures (28 Dec 2026).
// They used to be worked out for every dot: eight sines for one patch in space, up to five patches on every dot of a roof. A small graphics card spent most of a frame on that.
// The pictures hold the same random numbers at whole coordinates, and the card's own filter blends between them, so one look-up gives what the eight sines gave.
//   sh.uniforms.noise3 = noise3(THREE)      + NOISE3 in the shader's head → float noiseAt(vec3)       repeats every 64
//   sh.uniforms.noise2 = noise2(THREE)      + NOISE2                      → float noiseAt(vec2)       repeats every 256
const at = (x, y, z) => { const v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return Math.floor((v - Math.floor(v)) * 255.999) };
let three = null, two = null;
const soft = (THREE, t) => { t.format = THREE.RedFormat; t.type = THREE.UnsignedByteType; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return { value: t } };
export function noise3(THREE) {
  if (three) return three; const N = 64, d = new Uint8Array(N * N * N), s = i => i < N / 2 ? i : i - N;   // the numbers round the middle of a house are the ones the sines gave
  for (let z = 0, k = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) d[k++] = at(s(x), s(y), s(z));
  return three = soft(THREE, new THREE.Data3DTexture(d, N, N, N));
}
export function noise2(THREE) {
  if (two) return two; const N = 256, d = new Uint8Array(N * N), s = i => i < N / 2 ? i : i - N;
  for (let y = 0, k = 0; y < N; y++) for (let x = 0; x < N; x++) d[k++] = at(s(x), s(y), 0);
  return two = soft(THREE, new THREE.DataTexture(d, N, N));
}
export const NOISE3 = 'uniform highp sampler3D noise3;float noiseAt(vec3 p){vec3 i=floor(p),f=p-i;return textureLod(noise3,(i+f*f*(3.-2.*f)+.5)/64.,0.).r;}';
export const NOISE2 = 'uniform sampler2D noise2;float noiseAt(vec2 p){vec2 i=floor(p),f=p-i;return textureLod(noise2,(i+f*f*(3.-2.*f)+.5)/256.,0.).r;}';
