// How closely the graphics card reads the painted pictures of the 3D towns (28 Dec 2026, for 30 pictures a second on a small Radeon).
// The clay models have triangles of two or three dots. A card always shades whole squares of 2 × 2 dots, so every dot of such a model is worked out several times, each time with
// some twenty look-ups in pictures, and "anisotropic" look-ups (sharp on slanting surfaces) cost several of the plain ones. On the light quality steps the slanting surfaces are read
// twice at most, and pictures that only shape the light (relief, roughness, glow, lumps) once.
//   keep(texture, 'paint' | 'form')  → texture        sharpness(THREE, R, n)   n = 8 (all) … 1
const kept = new Map(); let now = 0, far = 0, near = 0;   // far, near: three.js' two ways to read between sizes
const want = k => { const lean = now <= 2 && k.kind === 'form'; return [lean ? 1 : Math.min(k.full, now), lean && k.min === far ? near : k.min] };
export function keep(t, kind = 'paint') { if (t && !kept.has(t)) { const k = { kind, full: t.anisotropy, min: t.minFilter }; kept.set(t, k); if (now) [t.anisotropy, t.minFilter] = want(k) } return t }
export function sharpness(THREE, R, n = 8) {
  if (n === now) return; now = n; far = THREE.LinearMipmapLinearFilter; near = THREE.LinearMipmapNearestFilter;
  const gl = R.getContext(), ext = R.extensions.get('EXT_texture_filter_anisotropic'), most = R.capabilities.getMaxAnisotropy();
  for (const [t, k] of kept) {
    const [a, min] = want(k); t.anisotropy = a; t.minFilter = min;   // for a picture that is not on the card yet
    const x = R.properties.get(t).__webglTexture; if (!x) continue;   // one that is: only the way it is read changes, nothing is sent again
    R.state.bindTexture(gl.TEXTURE_2D, x); if (ext) gl.texParameterf(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, Math.max(1, Math.min(a, most)));
    if (k.min === far) gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min === near ? gl.LINEAR_MIPMAP_NEAREST : gl.LINEAR_MIPMAP_LINEAR); R.state.unbindTexture();
  }
}
