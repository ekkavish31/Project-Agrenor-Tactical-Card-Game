// The website carries its 3D models in a packed form, about half the size of a gzipped .glb (tools/glb-pack.cjs packs them when the site is built,
// tools/build-site.cjs). The files in the asset repo stay plain .glb / .glb.gz, and the packed ones keep their names: a loader looks at the first bytes.
//   openGlb(buffer)   what fetch gave (.glb, gzipped .glb or packed .glb) → the plain .glb as an ArrayBuffer (a clay model comes back as it is: clay-pack.js)
// Layout after gunzip: 'GLBP' · u32 header length · header JSON { json: the .glb's own JSON text, bin: length, views } · then the data of every view.
// A view is a list of numbers, w to an item. Each number is stored as the step from the same number of the item before, one byte plane after another:
//   raw: copied · int: whole numbers of `size` bytes, exact · rgb: exact, red and blue against green · grid: floats on a grid of `step`, 3 byte planes · top: triangle corners
const GZ = u => u[0] === 0x1f && u[1] === 0x8b, PACK = u => u[0] === 71 && u[1] === 76 && u[2] === 66 && u[3] === 80;

export async function openGlb(buf) {
  if (GZ(new Uint8Array(buf, 0, 2))) buf = await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  return PACK(new Uint8Array(buf, 0, 4)) ? unpackGlb(buf) : buf;
}

export function unpackGlb(buf) {
  const B = new Uint8Array(buf), hl = new DataView(buf).getUint32(4, true), H = JSON.parse(new TextDecoder().decode(B.subarray(8, 8 + hl)));
  let j = new TextEncoder().encode(H.json); const jl = Math.ceil(j.length / 4) * 4, out = new ArrayBuffer(28 + jl + H.bin), D = new DataView(out), O = new Uint8Array(out), base = 28 + jl;
  [0x46546C67, 2, out.byteLength, jl, 0x4E4F534A].forEach((v, i) => D.setUint32(i * 4, v, true)); O.fill(32, 20, 20 + jl); O.set(j, 20); D.setUint32(20 + jl, H.bin, true); D.setUint32(24 + jl, 0x004E4942, true);
  let o = 8 + hl;
  for (const v of H.views) {
    const at = base + v.at, { n, w } = v;
    if (v.k === 'raw') { O.set(B.subarray(o, o + n), at); o += n }
    else if (v.k === 'int') for (let a = 0; a < w; a++) {   // two's complement of any size: add byte by byte with the carry
      if (v.size === 1) { let x = 0; for (let i = 0; i < n; i++) O[at + i * w + a] = x = (x + B[o + i]) & 255 }
      else { const S = v.size, bits = S * 8; for (let i = 0, x = 0, p = at + a * S; i < n; i++, p += w * S) {
        let q = 0; for (let s = 0; s < S; s++) q |= B[o + s * n + i] << (8 * s); q = (q >>> 1) ^ -(q & 1); x = (x + q) | 0; for (let s = 0; s < S; s++) O[p + s] = x >> (8 * s) } }
      o += n * v.size }
    else if (v.k === 'rgb') { for (let i = 0, g = 0, r = 0, b = 0, l = 0, p = at; i < n; i++, p += w) {
      g += B[o + i]; r += B[o + n + i]; b += B[o + 2 * n + i]; O[p] = r + g; O[p + 1] = g; O[p + 2] = b + g; if (w > 3) O[p + 3] = l += B[o + 3 * n + i] } o += n * w }
    else if (v.k === 'grid') { const F = new Float32Array(n * w); for (let a = 0; a < w; a++) { for (let i = 0, x = 0; i < n; i++) { const q = B[o + i] | B[o + n + i] << 8 | B[o + 2 * n + i] << 16; x += (q >>> 1) ^ -(q & 1); F[i * w + a] = x * v.step } o += 3 * n } O.set(new Uint8Array(F.buffer), at) }
    else if (v.k === 'top') { const S = v.size; for (let i = 0, top = 0, p = at; i < n; i++, p += S) { const x = top - (B[o + i] | B[o + n + i] << 8 | B[o + 2 * n + i] << 16); if (x === top) top++; for (let s = 0; s < S; s++) O[p + s] = x >> (8 * s) } o += 3 * n }
    else throw new Error('glb-pack: ' + v.k);
  }
  return out;
}
