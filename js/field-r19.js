/* v98.1558 · R19 (clay miniature) for the fixed battle scenes · how each scene is dressed: js/field-r19-scenes.js · sculpted pieces: js/field-r19-kit.js · surface: js/town3d/clay.js (the same as the 3D town).
   The battle stays a 2D canvas with 2D people. This file models the place, js/field-live-gl.js draws it for the camera of js/field-live.js.
   Fixed scenes come from their own map (js/set-pieces.js), random fields (T.auto) from the cells and heights of js/field-host.js, so the rules never change.
   The fight waits behind its cover until this is ready. If it cannot be made, js/only-3d.js says so; the plain code-drawn field is never shown instead (24 Dec 2026). */
import { loadModels } from './town3d/scene.js';
import { texture3d } from './town3d/fetch3d.js';
import { clayWalls, clayLeaves } from './town3d/clay.js';
import { sculptPieces, clayUrl } from './town3d/clay-sculpt.js';
import { isFlora, floraMaterial, FIELD_PLANTS } from './town3d/flora3d.js';
import { makeProps } from './field-r18-props.js';
import { makeKit } from './field-r19-kit.js';
import { makeLands, OWN_MODELS } from './field-r19-lands.js';
import { outer, keep, raise } from './field-grand.js?v=v98.1819';

const T = window.FieldR19, API = window.FieldR18, { THREE, GLTFLoader } = window.THREE3;
const HW = 28 * window.FIELD_K, CELL = 1.592, P = HW * Math.SQRT2 / CELL, R = T.map.R, EDGE = (R + .5) * CELL, OUT = 10;
const LV = 2 * window.TerrainHeight.LEVEL_PX / (P * Math.cos(Math.PI / 6));   /* metres per rule level */
const IN = 'assets/village-town/inside-r18/' /* v98.1819 · what stands in rooms */, DIR = 'assets/village-town/3d-r18/', TAU = Math.PI * 2;
const { abs, min, max, hypot, floor, round, sin, cos, pow, sign } = Math, cx = u => u * CELL, cl = (v, a = 0, b = 1) => max(a, min(b, v)), col = h => new THREE.Color(h);

/* ---------- the map ---------- */
const CELLS = new Map(), kk = (u, v) => u + ',' + v;
/* a random field (T.auto): cells and heights come from js/field-host.js, half levels, slopes, water, bridges and forts included · mat: 1 cobbles · 2 bridge · 3 fort or ruined wall · 4 fort stair */
if (T.auto) { const M = window.FieldHeight?.map, n = 2 * R + 1, ST = window.TerrainHeight.STEP; for (const c of FIELD.cells.values()) { const i = (c.v + R) * n + c.u + R, g = k => M?.[k]?.[i] || 0; CELLS.set(kk(c.u, c.v), { u: c.u, v: c.v, k: c.k, prop: c.prop || null, big: c.big || null, level: g('levels') / ST, ramp: g('ramp'), stair: g('stair'), water: g('water'), mat: g('mat'), road: g('flat'), seed: c.seed }) } }
else for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) { const c = window.SetPieces.cell(T.map, u, v); CELLS.set(kk(u, v), { u, v, k: c.k, prop: c.prop || null, big: c.big || null, level: c.level || 0, ch: T.map.map[v + R]?.[u + R], water: T.river && c.ch === 'W' ? 1 : 0, mat: T.river && c.ch === '=' ? 2 : 0, seed: ((u * 73856093 ^ v * 19349663) >>> 0) % 9973 / 9973 }) }
const at = (u, v) => CELLS.get(kk(u, v)), cl2 = q => max(-R, min(R, q)), near = (u, v) => at(cl2(u), cl2(v)), lv = (u, v) => near(u, v).level, inside = (u, v) => abs(u) <= R && abs(v) <= R, walk = c => c && c.k !== 'blocked', N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const hs = (x, y) => { const s = sin(x * 127.1 + y * 311.7) * 43758.5453; return s - floor(s) }, nz = (x, y) => { const i = floor(x), j = floor(y), f = x - i, g = y - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g); return (hs(i, j) * (1 - a) + hs(i + 1, j) * a) * (1 - b) + (hs(i, j + 1) * (1 - a) + hs(i + 1, j + 1) * a) * b };
const isPlank = c => c.mat === 2 || !!T.plank && c.level >= T.plank && walk(c), isWet = c => !!c.water, isPaved = c => c.mat ? c.mat !== 2 : !!T.paved?.(c.u, c.v, c.level) && c.ch !== 'x' && c.ch !== '~' && !isPlank(c);
/* level (rule levels) of a cell's ground at a point: a slope climbs half a level on either side of its middle · under water and bridges lies the bed */
const FH = window.FieldHeight || { deck: () => null, archIn: () => 0, swell: () => 0, STEP: 2 }, RAMP = window.TerrainHeight.RAMP_DIR, BED = -1.15, WET = -.4, ashlar = c => T.cliff === 'ashlar' || c.mat > 2;
function topAt(u, v, x, z) { const c = near(u, v); if (c.water || c.mat === 2) return BED; if (!c.ramp) return c.level; const [a, b] = RAMP[c.ramp]; return c.level + max(-.5, min(.5, ((x - cx(u)) * a + (z - cx(v)) * b) / CELL)) }
/* where people stand: height at the middle of a cell and how it leans (metres per metre) · js/field-live-gl.js tells ground from things with it */
const floorAt = (u, v) => { const c = near(u, v), [a, b] = RAMP[c.ramp || 0] || [0, 0]; const D = FH.deck(c.u, c.v); if (D) { const e = .5, y = (p, q) => FH.archIn(c.u, c.v, c.u + .5 + p, c.v + .5 + q) / FH.STEP * LV; return [c.level * LV + y(0, 0) * (D.len === 1 ? .9 : 1), D.len === 1 || D.alongV ? 0 : (y(e, 0) - y(-e, 0)) / CELL, D.len === 1 || !D.alongV ? 0 : (y(0, e) - y(0, -e)) / CELL] } const x = cx(u), z = cx(v), e = CELL * .4; return [(c.water ? WET : c.level) * LV + swell(x, z), a * LV / CELL + (swell(x + e, z) - swell(x - e, z)) / (2 * e), b * LV / CELL + (swell(x, z + e) - swell(x, z - e)) / (2 * e)] };
/* metres the open ground swells at a point (js/field-host.js) */
function swell(x, z) { const m = (R + .5) * CELL - .001; return FH.swell(max(-m, min(m, x)) / CELL + .5, max(-m, min(m, z)) / CELL + .5) / FH.STEP * LV }
/* height of a bridge's deck at a point of its cell c (js/field-host.js bows it) */
const deckY = (c, x, z) => c.level * LV + FH.archIn(c.u, c.v, x / CELL + .5, z / CELL + .5) / FH.STEP * LV;
/* height of the land: each cell flat at its level, its rim rounded down to a lower neighbour inside the higher cell (so nobody ever stands on a slope that the rules call flat) */
/* 27 Dec 2026 (user: no exact squares): the outer corners of raised natural ground are round and river banks wander. Only the look: cells, heights and where people stand do not change.
   A corner of cell (u, v) is outer when the ground falls on both its sides; boards and the banks beside a bridge keep their corners (laid stone turns them too: a round bastion, not a box). ?soft=0 = as before, to compare */
const SOFT = new URLSearchParams(location.search).get('soft') !== '0', CR = .5 * CELL, CORNER = new Map(), falls = (u, v, a, b) => { const c = near(u, v), n = near(u + a, v + b); return !c.water && n.mat !== 2 && !n.ramp && (n.water || c.level - n.level > .3) };
function corner(u, v, sx, sz) { const k = kk(u, v) + sx + sz; let on = CORNER.get(k); if (on == null) { const c = near(u, v); CORNER.set(k, on = SOFT && !c.ramp && c.mat !== 2 && falls(u, v, sx, 0) && falls(u, v, 0, sz) && (near(u + sx, v + sz).water || near(u + sx, v + sz).level < c.level)) } return on }
/* a point of the square cell → its place on the rounded one (dir 1), or back (dir -1) */
function round2(u, v, x, z, dir = 1) { const X = x - cx(u), Z = z - cx(v), sx = X < 0 ? -1 : 1, sz = Z < 0 ? -1 : 1, m = CELL / 2 - CR, a = abs(X) - m, b = abs(Z) - m; if (a <= 0 || b <= 0 || !corner(u, v, sx, sz)) return null; const k = pow(max(a, b) / hypot(a, b), dir); return [cx(u) + sx * (m + a * k), cx(v) + sz * (m + b * k)] }
const bankIn = (x, z) => SOFT ? .62 * max(0, nz(x * .5 + 3.1, z * .5 + 9.7) * 1.9 - .5) : 0;   /* how far (m) the water has eaten into the bank here */
/* the same for a step or a cliff of natural ground: how far its rim has worn back from the straight line of the cells towards (a, b) */
function wornIn(u, v, a, b, x, z) {
  if (!SOFT) return 0; if (a && !b) x = cx(u) + a * CELL / 2; else if (b && !a) z = cx(v) + b * CELL / 2;   /* read on the line itself, so ground and stones agree */
  const k = wearOf(u, v, a, b); if (!k) return 0; if (k === 'bank') return bankIn(x, z);
  return .40 * k * meets(u, v, a, b, x, z, k) * max(0, nz(x * .47 + 21.3, z * .47 + 5.1) * 1.9 - .5);
}
/* how much a rim wears: high rock most, a narrow ridge (a drop on the other side too) least · 'bank' = the edge of water */
function wearOf(u, v, a, b) {
  if (a && b) return 0;   /* past a corner the straight faces beside it decide */
  const c = near(u, v), n = near(u + a, v + b), D = c.level - n.level; if (c.mat === 2 || isPlank(c) || nearDoor(u, v)) return 0;
  const old = T.auto && c.mat === 3 && walk(c) && D > .3; if (n.water && !old) return c.level > .6 || c.mat > 2 ? 0 : 'bank';
  const tall = !walk(c) && D > 1.2 && !n.water; if (!walk(c) && ashlar(c) && !tall || c.ramp || n.ramp || n.mat === 2 || D < .3) return 0;
  return falls(u, v, -a, -b) ? .85 : old ? 1.2 : tall && !ashlar(c) ? 1.9 : 1.25;
}
/* a door stands in a straight piece of wall */
function nearDoor(u, v) { return (T.doors || []).some(([p, q]) => abs(p - u) + abs(q - v) < 2.5) }
/* 0 … 1: where a face runs into other high ground (an inner corner, a stair) or into a face that wears differently it stays on the line, so no gap opens there */
function meets(u, v, a, b, x, z, k) { const m = b ? x - cx(u) : z - cx(v), e = m < 0 ? -1 : 1, c = near(u, v), p = u + (b ? e : 0), q = v + (b ? 0 : e), n = near(p + a, q + b), s = near(p, q); return s.level >= c.level - .3 && n.level < c.level - .3 && !n.ramp && !s.ramp && wearOf(p, q, a, b) === k || s.level < c.level - .3 && !s.ramp && !n.ramp ? 1 : cl((CELL / 2 - abs(m)) / .5) }
/* the ground of a cell with its inner corners filled: a pool or a shallow hollow is round, not a box (a point outside the cell counts as the nearest one inside) */
function topF(u, v, x, z) {
  const L = topAt(u, v, x, z), c = near(u, v); if (!SOFT || c.ramp || c.mat === 2 || isPlank(c)) return L; const r = .74, X = max(-CELL / 2, min(CELL / 2, x - cx(u))), Z = max(-CELL / 2, min(CELL / 2, z - cx(v))), a = abs(X) - CELL / 2 + r, b = abs(Z) - CELL / 2 + r, d = hypot(a, b) - r; if (a <= 0 || b <= 0 || d <= 0) return L;
  const A = near(u + (X < 0 ? -1 : 1), v), B = near(u, v + (Z < 0 ? -1 : 1)); if ([A, B].some(q => q.ramp || q.water || q.mat === 2 || isPlank(q) || q.level < L + .06)) return L; const top = min(A.level, B.level); if (!c.water && top - L > .8) return L; const t = cl(d / .24); return L + (top - L) * t * t * (3 - 2 * t);
}
/* v98.1736 · a grand place (js/field-grand.js): how the land goes on more than two metres beyond the field */
const OUTER = outer[T.grand], KEEP = keep[T.grand];
function hIn(u, v, x, z) { const h = hField(u, v, x, z), o = OUTER ? max(abs(x), abs(z)) - EDGE : 0; return o > 2 ? OUTER(x, z, h, o) : h }
function hField(u, v, x, z) {
  const sq = round2(u, v, x, z, -1); if (sq) { [x, z] = sq; if (max(abs(x - cx(u)), abs(z - cx(v))) > CELL / 2) { const a = x > cx(u) ? 1 : -1, b = z > cx(v) ? 1 : -1; const A = topF(u + a, v, x, z), B = topF(u, v + b, x, z), t = cl((abs(x - cx(u)) - abs(z - cx(v))) / .3 + .5); return (B + (A - B) * t) * LV } }
  const L = topF(u, v, x, z); let h = L * LV; if (L > BED) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { if (!a && !b) continue; const n = topF(u + a, v + b, x, z); if (n >= L - .06) continue; const d = hypot(max(0, abs(x - cx(u + a)) - CELL / 2), max(0, abs(z - cx(v + b)) - CELL / 2)) - wornIn(u, v, a, b, x, z), w = (L - n > 1 ? ashlar(near(u, v)) ? .16 : .30 : SOFT && L - n < .8 && !isPlank(near(u, v)) && near(u, v).mat < 3 ? .40 : .15) * (.7 + .6 * nz(x * 1.9 + 7, z * 1.9)); if (d < w) h = min(h, (n + (L - n) * (1 - pow(1 - max(0, d) / w, 2.6))) * LV) }
  return h + (near(u, v).water || near(u, v).mat === 2 ? 0 : swell(x, z)) + (isPlank(near(u, v)) && !near(u, v).mat ? -.05 : (nz(x * 1.1, z * 1.1) - .5) * .05 * (abs(x) > EDGE + 1 || abs(z) > EDGE + 1 ? 5 : 1));
}
const H = (x, z) => hIn(round(x / CELL), round(z / CELL), x, z);

/* ---------- camera, light, picture finish ---------- */
let bad = null;
const RR = new THREE.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
RR.setPixelRatio(1); RR.setClearColor(0, 0); RR.shadowMap.enabled = true; RR.shadowMap.type = THREE.PCFShadowMap; RR.outputColorSpace = THREE.SRGBColorSpace; RR.toneMapping = THREE.NoToneMapping;
RR.debug.onShaderError = (gl, prog, vs, fs) => { bad = gl.getShaderInfoLog(fs) || gl.getShaderInfoLog(vs) || 'link'; console.warn('field-r19 shader', bad.slice(0, 700)) };
const S = new THREE.Scene(), root = new THREE.Group(), land = new THREE.Group(); S.add(root); root.add(land);
/* the sun keeps its place in the picture whichever way the field turns: js/unit-ground.js throws the fighters' shadows the same way */
const LIGHT = { day: { key: 0xffdfb0, power: 3.9, sky: 0xcfd9ee, ground: 0xb99266, amb: 1.75, fill: .4, warm: 1, gain: 1 }, night: { key: 0xbccbff, power: 2.0, sky: 0x9db0e4, ground: 0x766a78, amb: 2.05, fill: .3, warm: .25, gain: 1.12 },
  mine: { key: 0xf6d2a8, power: 2.2, sky: 0xa99cc2, ground: 0x8a6656, amb: 2.0, fill: .35, warm: .6, gain: 1.15 }, ember: { key: 0xffc09a, power: 2.3, sky: 0xb8a6a4, ground: 0xc0603a, amb: 2.3, fill: .4, warm: .6, gain: 1.3 } }[T.light];
const NIGHT = T.light !== 'day', sun = new THREE.DirectionalLight(LIGHT.key, LIGHT.power), hemi = new THREE.HemisphereLight(LIGHT.sky, LIGHT.ground, LIGHT.amb), fill = new THREE.DirectionalLight(0xbfd2ff, LIGHT.fill);
sun.position.set(-26, 62, 34); fill.position.set(40, 30, -10); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = NIGHT ? 7 : 4; { const s = EDGE * 1.42 + 6; Object.assign(sun.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 190 }) } S.add(sun, sun.target, hemi, fill);
const GLOWC = { warm: [0xffa850, 26, 7], fire: [0xff7a2e, 34, 8], ember: [0xff5a22, 15, 7], violet: [0xa060ff, 24, 7], moon: [0xbfd4ff, 22, 9] };
function glow(x, y, z, kind, k = 1) { const [c, p, d] = GLOWC[kind], l = new THREE.PointLight(c, p * k, d, 1.7); l.position.set(x, y, z); root.add(l); (API.glows ||= []).push({ x, y, z, r: d, k: Math.min(1, p * k / 34), c: [...new THREE.Color(c)].map(v => Math.pow(v, .6)), fire: kind === 'fire' || kind === 'ember' || kind === 'warm' }) }   /* glows: the fighters take this light too (js/unit-light-gl.js) */

/* every piece carries the cell it belongs to */
const idOf = (u, v, thing) => [(u + 64) / 255, (v + 64) / 255, thing ? 2 / 255 : 1 / 255], NOID = [0, 0, 0];

/* ---------- materials ---------- */
const tex = async (u, srgb, rep) => { const t = await texture3d(THREE, u); if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; else t.flipY = false; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t }, GT = n => tex('assets/terrain/ground/' + n + '.webp', true, true);
/* where things are: distance (cells) to the edge of slow ground · trodden path · paving, as one small picture · values −1 … 1, inside < 0 */
const paveOn = (u, v) => inside(u, v) ? isPaved(at(u, v)) : abs(u) <= R + 4 && abs(v) <= R + 4 && (T.cliff === 'ashlar' || near(u, v).mat > 2) && isPaved({ ...near(u, v), u, v });
/* paving (u, v in cells, not whole): < 0 inside. It ends in a worn, wandering line on level ground and runs straight up to steps, walls, boards and water */
function paveEdge(u, v) {
  const cu = round(u), cv = round(v), c = near(cu, cv), own = paveOn(cu, cv) || isPlank(c); let w = 0, o = 0;
  for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const n = near(cu + a, cv + b), g = Math.exp(-((u - cu - a) ** 2 + (v - cv - b) ** 2) / .5), flat = n.level === c.level && !n.ramp && !c.ramp && !n.water && n.mat !== 2 && isPlank(n) === isPlank(c) && n.k !== 'slow'; w += g; if (flat ? paveOn(cu + a, cv + b) || isPlank(n) : own) o += g }
  return cl((.44 - o / w) * 2.1 + (o > .02 * w && o < .98 * w ? (nz(u * 1.7 + 4, v * 1.7) - .5) * .5 : 0), -1, 1);
}
/* trodden paths and mud never run along a ruler */
const wander = (u, v) => [u + (nz(u * .55 + 31, v * .55 + 2) - .5) * 1.5 + (nz(u * 1.4, v * 1.4 + 17) - .5) * .5, v + (nz(u * .55 + 5, v * .55 + 47) - .5) * 1.5 + (nz(u * 1.4 + 23, v * 1.4) - .5) * .5];
function maskTex() {
  const q = 8, n = (2 * (R + OUT) + 1) * q, d = new Uint8Array(n * n * 4).fill(255), kinds = [c => c.k === 'slow', c => !!T.path?.(c.u, c.v), c => isPaved(c) || isPlank(c)];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const u0 = (i + .5) / q - (R + OUT) - .5, v0 = (j + .5) / q - (R + OUT) - .5; kinds.forEach((is, k) => { const [u, v] = SOFT && k < 2 ? wander(u0, v0) : [u0, v0], cu = round(u), cv = round(v), get = (a, b) => k === 1 && !inside(a, b) ? is({ u: a, v: b }) : inside(a, b) && is(at(a, b)), own = get(cu, cv); let m = 1; if (k === 2 && SOFT) m = paveEdge(u, v); else if (k === 2) { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (get(cu + a, cv + b) !== own) m = min(m, hypot(max(0, abs(u - cu - a) - .5), max(0, abs(v - cv - b) - .5))); m = own ? -m : m } else { let w = 0, o = 0; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const g = Math.exp(-((u - cu - a) ** 2 + (v - cv - b) ** 2) / .42); w += g; if (get(cu + a, cv + b)) o += g } m = cl((.46 - o / w) * 2.1, -1, 1) } d[(j * n + i) * 4 + k] = 127.5 + m * 127 }) }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return { t, span: n / q * CELL };
}
const F = n => '(' + Number(n).toFixed(3) + ')';
async function groundMat() {
  const [a, b, c, dirt, rockT, wet] = await Promise.all([...T.ground, T.dirt || 'dirt', 'mountain-rock', { ember: 'ash', snow: 'snow-deep', sand: 'sand-ripple' }[T.slow] || 'mud-wet'].map(GT)), mk = maskTex(), rc = col(T.rock[0]).toArray(), lit = T.light === 'mine' || T.light === 'ember';
  const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { g1: { value: a }, g2: { value: b }, g3: { value: c }, g4: { value: dirt }, g5: { value: rockT }, g6: { value: wet }, mk: { value: mk.t } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 gp,gn;').replace('#include <begin_vertex>', '#include <begin_vertex>\ngp=position;gn=normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 gp,gn;uniform sampler2D g1,g2,g3,g4,g5,g6,mk;float wetK=0.,emb=0.;
      float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}`)
      .replace('#include <map_fragment>', `vec2 p=gp.xz,q=mat2(.8,-.6,.6,.8)*p;float broad=nn(p*.23+7.),med=nn(p*.75),fine=nn(p*4.),grit=nn(p*17.);vec4 D=texture2D(mk,p/${F(mk.span)}+.5)*2.-1.;float wob=(med-.5)*.34+(fine-.5)*.16;
      vec3 c=mix(texture2D(g1,p/2.9,1.6).rgb,texture2D(g2,q/3.3,1.6).rgb,smoothstep(.34,.76,med*.6+broad*.4));c=mix(c,texture2D(g3,q/2.6,1.6).rgb,smoothstep(.56,.84,broad*.55+med*.45)*.6);
      c=mix(c,vec3(dot(c,vec3(.2126,.7152,.0722))),.10);c*=vec3${'(' + (T.tint).map(v => v.toFixed(3)).join(',') + ')'}*mix(.80,1.16,broad)*mix(.93,1.07,fine);
      vec3 dt=texture2D(g4,q/1.9,1.6).rgb;${T.path ? `float pa=1.-smoothstep(-.30,.22,D.g+wob);vec3 ea=${lit ? 'c*vec3(1.16,1.10,1.0)' : 'mix(dt,texture2D(g4,p/3.1,2.).rgb,.5)*vec3(1.16,1.0,.80)'}*mix(.86,1.12,broad)*mix(.93,1.06,fine);c=mix(c,ea,pa*.88);` : ''}
      ${T.paved || T.plank ? `float pv=1.-smoothstep(-.08,.12,D.b+wob*.3);c=mix(c,dt*vec3(.62,.54,.44)*mix(.85,1.1,fine),pv);` : ''}
      float sl=1.-smoothstep(-.20,.10,D.r+wob*.75);${T.slow === 'ember' ? `vec2 w=p*1.5+vec2(nn(p*1.7),nn(p*1.7+9.))*1.1;vec2 wi=floor(w),wf=fract(w);float d1=9.,d2=9.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(float(i),float(j)),s=o+vec2(hh(wi+o),hh(wi+o+31.))*.8+.1-wf;float dd=dot(s,s);if(dd<d1){d2=d1;d1=dd;}else if(dd<d2)d2=dd;}float cr=1.-smoothstep(.02,.17,sqrt(d2)-sqrt(d1));emb=cr*sl*mix(.5,1.2,fine);c=mix(c,texture2D(g6,p/2.).rgb*vec3(.42,.34,.34),sl*.9);`
      : T.slow === 'snow' || T.slow === 'sand' ? `vec3 dr=texture2D(g6,p/2.6,1.).rgb*vec3${T.slow === 'snow' ? '(1.12,1.14,1.18)' : '(1.10,.98,.80)'}*mix(.86,1.08,med);c=mix(c,c*.80,(1.-smoothstep(.0,.22,abs(D.r+wob*.75-.05)))*.7);c=mix(c,dr,sl*.95);`
      : `vec3 mud=texture2D(g6,p/2.3,1.).rgb*vec3(.98,.80,.62)*mix(.72,1.05,med);c=mix(c,c*.72,(1.-smoothstep(.0,.26,abs(D.r+wob*.75-.04)))*.8);c=mix(c,mud,sl*.93);wetK=sl*smoothstep(.30,.62,med*.5+fine*.5);`}
      float st=smoothstep(.90,.66,normalize(gn).y);vec3 rk=mix(texture2D(g5,vec2(p.x+p.y,gp.y*1.3)/2.4,1.5).rgb,vec3(.36),.35)*vec3${'(' + rc.map(v => (v * 3.6).toFixed(3)).join(',') + ')'};c=mix(c,rk*mix(.75,1.1,fine),st);
      diffuseColor.rgb=c;`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.34,wetK*.8);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(2.6,.62,.09)*emb;');
  };
  clayWalls(THREE, m, { lean: 0, lump: .34, sheen: 1 }); return m;
}

/* ---------- building ---------- */
const things = [];   /* town models and single sculptures: { o, far } */
let PR, KIT, LANDS, MODELS;
function place(o, x, z, { id = NOID, y, turn = 0, size = 1, far = false, shade } = {}) { const g = new THREE.Group(); o.scale.multiplyScalar(size); o.rotation.y += turn; g.add(o); g.position.set(x, y ?? H(x, z), z); g.traverse(q => { if (q.isMesh) { q.userData.id = id; if (shade) { q.material = q.material.clone(); q.material.color.multiply(Array.isArray(shade) ? new THREE.Color(...shade) : col(shade)) } } }); root.add(g); things.push({ o: g, far, x, z, model: o.name }); return g }
const model = n => { if (!MODELS[n]) throw Error('missing ' + n); const o = MODELS[n].clone(); o.name = n; return o };

function terrain(mat) {
  const ts = [0, .035, .075, .115, .155, .2, .27, .38, .5, .62, .73, .8, .845, .885, .925, .965, 1], n = ts.length, tc = [0, .25, .5, .75, 1], p = [], nn = [], ids = [], ix = [], E = .02;
  for (let v = -R - OUT; v <= R + OUT; v++) for (let u = -R - OUT; u <= R + OUT; u++) {
    const L = lv(u, v); let step = false; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (lv(u + a, v + b) < L) step = true; if (!step) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const q = near(u + a, v + b); if (q.ramp || q.water || q.mat === 2) step = true } const t = step ? ts : tc, m = t.length, b0 = p.length / 3, id = inside(u, v) ? idOf(u, v) : NOID;
    for (const b of t) for (const a of t) { const x = cx(u) + (a - .5) * CELL, z = cx(v) + (b - .5) * CELL, h = hIn(u, v, x, z), q = [x, h, z], gx = (hIn(u, v, x + E, z) - hIn(u, v, x - E, z)) / (2 * E), gz = (hIn(u, v, x, z + E) - hIn(u, v, x, z - E)) / (2 * E), l = hypot(gx, 1, gz); p.push(...q); nn.push(-gx / l, 1 / l, -gz / l); ids.push(...id) }
    for (let j = 0; j < m - 1; j++) for (let i = 0; i < m - 1; i++) { const k = b0 + j * m + i; ix.push(k, k + m, k + 1, k + 1, k + m, k + m + 1) }
  }
  /* where the rims of two neighbours do not meet, a wall of earth joins them, so nothing shows through */
  for (let v = -R - OUT; v < R + OUT; v++) for (let u = -R - OUT; u < R + OUT; u++) for (const [a, b] of [[1, 0], [0, 1]]) {
    const E2 = ts.map(t => { const x = cx(u) + (a ? .5 : t - .5) * CELL, z = cx(v) + (b ? .5 : t - .5) * CELL; return [x, hIn(u, v, x, z), hIn(u + a, v + b, x, z), z] }), id = inside(u, v) ? idOf(u, v) : NOID;
    for (let i = 0; i < n - 1; i++) { const q = E2[i], w = E2[i + 1], d = q[1] - q[2] + w[1] - w[2]; if (max(abs(q[1] - q[2]), abs(w[1] - w[2])) < .012) continue; const s = d > 0 ? 1 : -1, k = p.length / 3; for (const [e, y] of [[q, 1], [q, 2], [w, 1], [w, 2]]) { p.push(e[0], e[y], e[3]); nn.push(a * s * .96, .28, b * s * .96); ids.push(...id) } ix.push(k, k + 1, k + 2, k + 2, k + 1, k + 3, k, k + 2, k + 1, k + 2, k + 3, k + 1) }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); g.setAttribute('aId', new THREE.Float32BufferAttribute(ids, 3)); g.setIndex(ix); const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; m.userData.ids = true; land.add(m);
}
const ROCK = T.rock.map(h => col(h).toArray()), tone = (k = 1) => PR.mul(PR.pick(ROCK), PR.rr(.88, 1.12) * k);
/* stones along every drop of the land: rough courses on a cliff, laid ashlar on the city wall, kerb and treads where people step up */
/* the inner corner of a room or a gorge is never a right angle: laid walls turn in a quarter circle, rock comes down in a heap */
function nook(u, v, sx, sz, id) {
  const c = near(u, v), a = near(u + sx, v), b = near(u, v + sz), d = near(u + sx, v + sz), T0 = min(a.level, b.level, d.level) - c.level; if (T0 <= .3 || c.water || c.ramp || isPlank(c) || c.mat === 2 || a.ramp || b.ramp || isPlank(a) || isPlank(b) || a.water || b.water || nearDoor(u + sx, v) || nearDoor(u, v + sz)) return;
  const { rr, rnd } = PR, r = .66, hx = cx(u) + sx * (CELL / 2 - r), hz = cx(v) + sz * (CELL / 2 - r), y0 = c.level * LV, top = T0 * LV, laid = ashlar(a) && T0 > 1.2 && !walk(a) && !walk(b);
  if (laid) { const rows = round(top / .30), hh = top / rows; for (let i = 0; i < rows; i++) for (let q = 0; q < 3; q++) { const t = (q + (i % 2 ? .28 : .72)) / 3 * Math.PI / 2; if (t > 1.62) continue; const R1 = r + .05; KIT.put('brick', [hx + sx * cos(t) * R1, y0 + (i + .5) * hh - (i === rows - 1 ? .05 : 0), hz + sz * sin(t) * R1], [.17, hh * .55, .21], [0, Math.atan2(-sz * sin(t), sx * cos(t)), 0], tone(i ? 1 : .86), id) }
    for (const [p, q] of [[.86, .86], [1.0, .62], [.62, 1.0]]) KIT.put('block', [hx + sx * r * p, y0 + top - .16, hz + sz * r * q], [.24, .17, .24], [0, rr(-.3, .3), 0], tone(1.02), id); if (rnd() < .8) KIT.put('brick', [hx + sx * r * .74, y0 + top + .17, hz + sz * r * .74], [.17, .2, .24], [0, Math.atan2(-sz, sx), 0], tone(1.1), id) }
  else for (let i = 0, N = T0 > 1.2 ? 8 : 5; i < N; i++) { const t = i / (N - 1), k = rr(.72, 1.05), e = rr(.15, 1.42), q = rr(.24, .40) * (1 - t * .3) * (T0 > 1.2 ? 1 : T0 > .6 ? .8 : .62); KIT.put('rock', [hx + sx * cos(e) * r * (k + t * .25), y0 + top * .86 * t * rr(.7, 1) + q * .3, hz + sz * sin(e) * r * (k + t * .25)], [q * 1.15, q * rr(.9, 1.5), q], [rr(-.2, .2), rr(0, 3), rr(-.2, .2)], tone(rr(.86, 1)), id) }
}
function edges() {
  const { rr, rnd } = PR; let U = 0, V = 0, A = 0, B = 0;
  const turnOf = (x, z) => { if (!round2(U, V, x, z)) return 0; const X = x - cx(U), Z = z - cx(V), m = CELL / 2 - CR, t = Math.atan2(abs(Z) - m, abs(X) - m), s = sign(X) * sign(Z); return A ? -t * s : B ? (Math.PI / 2 - t) * s : 0 };   /* and a stone on the bend faces outwards */
  const put = (kind, p, size, rot, ...more) => { const [x, z] = follow(p[0], p[2]); KIT.put(kind, [x, p[1], z], size, [rot[0], rot[1] + turnOf(p[0], p[2]), rot[2]], ...more) }, follow = (x, z) => { const q = round2(U, V, x, z) || [x, z], w = A || B ? wornIn(U, V, A, B, ...q) : 0; return [q[0] - A * w, q[1] - B * w] };   /* stones follow the round corner and the worn rim */
  for (let v = -R - 3; v <= R + 3; v++) for (let u = -R - 3; u <= R + 3; u++) { const c = near(u, v), id = inside(u, v) ? idOf(u, v) : NOID; if (c.water || c.mat === 2) continue; U = u; V = v; A = B = 0;
    if (c.stair && c.ramp) { const [a, b] = RAMP[c.ramp], N = 4; for (let i = 0; i < N; i++) { const t = (i + .5) / N - .5, top = (c.level + t + .12) * LV; let s = -CELL / 2 + .03; while (s < CELL / 2 - .08) { let w = rr(.20, .31); if (s + 2 * w > CELL / 2 - .12) w = (CELL / 2 - .02 - s) / 2; const m = s + w; put('block', [cx(u) + a * t * CELL - b * m, top - .10, cx(v) + b * t * CELL + a * m], [w, .13, CELL / N * .56], [rr(-.02, .02), Math.atan2(-a, -b) + rr(-.04, .04), rr(-.02, .02)], tone(1.02), id); s += 2 * w } } }
    if (SOFT) for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) nook(u, v, sx, sz, id);
    for (const [a, b] of N4) { A = a; B = b; const ex = cx(u) + a * CELL / 2, ez = cx(v) + b * CELL / 2, L = topAt(u, v, ex, ez), n = topAt(u + a, v + b, ex, ez), D = L - n; if (D <= .06) continue; const o = near(u + a, v + b), tx = -b, tz = a, yaw = Math.atan2(-tz, tx), y0 = n * LV;
      if ((o.water || o.mat === 2) && !(SOFT && L > 1.2)) { if (c.mat > 2 || L > .6) { let s = -CELL / 2; while (s < CELL / 2 - .1) { const w = rr(.2, .34), m = s + w; put('block', [ex - a * .12 + tx * m, (y0 + L * LV) / 2, ez - b * .12 + tz * m], [w * 1.05, D * LV * .52, .24], [0, yaw + rr(-.1, .1), 0], tone(), id); s += 2 * w } } else for (let i = 0; i < 4; i++) { if (rnd() < .4) continue; const m = rr(-.75, .75), q = rr(.09, .24); const e = rr(-.12, .16); put('rock', [ex + a * e + tx * m, WET * LV + rr(-.1, .06), ez + b * e + tz * m], [q * 1.25, q * .8, q], [0, rr(0, 3), 0], tone(.86), NOID) } continue }
      if (D < .8) { for (let i = 0; i < 3; i++) { if (rnd() < .45) continue; const m = rr(-.72, .72), q = rr(.08, .20); put('rock', [ex + a * .02 + tx * m, y0 + q * .3, ez + b * .02 + tz * m], [q * 1.3, q * .8, q], [0, rr(0, 3), 0], tone(.95), id) } continue }
      if (T.face && c.mat < 3 && D >= .8) { LANDS.cliff(T.face, { warp: follow, ex, ez, a, b, tx, tz, yaw, y0, h: D * LV, half: CELL / 2, id, none: NOID }); continue }   /* a random field: the rock of its land */
      if (D > 1.2 && !ashlar(c)) { const top = D * LV; let s = -CELL / 2 + rr(-.1, .05); while (s < CELL / 2 - .12) { const w = rr(.26, .46), m = min(CELL / 2, s + w), hh = top * rr(.80, 1.03), two = hh > 1 && rnd() < .55, cut = two ? hh * rr(.45, .62) : hh, base = (q, r0) => [ex - a * q + tx * m, y0 + r0, ez - b * q + tz * m];
          put(rnd() < .5 ? 'block' : 'rock', base(.13, cut / 2 - .06), [w * 1.16, cut / 2 * 1.08, rr(.26, .34)], [rr(-.08, .08), yaw + rr(-.28, .28), rr(-.09, .09)], tone(.92), id); if (two) put('rock', base(.26, (cut + hh) / 2), [w * rr(.95, 1.15), (hh - cut) / 2 * 1.2, rr(.24, .32)], [rr(-.1, .1), yaw + rr(-.35, .35), rr(-.1, .1)], tone(1.03), id); s += w * 1.72 }
        for (let i = 0; i < 3; i++) { const m = rr(-.75, .75), q = rr(.09, .24); put('rock', [ex + a * rr(.02, .2) + tx * m, y0 + q * .4, ez + b * rr(.02, .2) + tz * m], [q * 1.2, q, q], [0, rr(0, 3), 0], tone(.9), NOID) }
      } else if (D > 1.2 || c.mat > 2 && !walk(c)) { const lay = ashlar(c), ch = lay ? .30 : .44, rows = round(D * LV / ch), hh = D * LV / rows; for (let r = 0; r < rows; r++) { let s = -CELL / 2 + (r % 2 ? -.12 : .04); while (s < CELL / 2 - .06) { const w = lay ? rr(.22, .30) : rr(.24, .44), m = min(CELL / 2 - .02, s + w), yr = (r + .5) / rows, inset = (lay ? (SOFT && T.auto && c.mat === 3 && walk(c) ? .07 - .20 * (1 - yr) * min(1, D / 3) : .07) : .30 * (1 - pow(1 - yr, .385)) + .05) + (lay ? 0 : rr(-.05, .06)), x = ex - a * inset + tx * m, z = ez - b * inset + tz * m;
        put('brick', [x, y0 + (r + .5) * hh - (r === rows - 1 ? .05 : 0), z], lay ? [abs(tx) * w * 1.02 + abs(tz) * .17, hh * .55, abs(tz) * w * 1.02 + abs(tx) * .17] : [w * 1.12, hh * rr(.58, .72), rr(.22, .32)], lay ? [0, rr(-.02, .02), 0] : [rr(-.12, .12), yaw + rr(-.22, .22), rr(-.10, .10)], tone(r ? 1 : .86), id); s += w * 2 } }
        const ruin = SOFT && T.auto && c.mat === 3 && walk(c);   /* an old fort: stones have fallen out of its rim and lie at its foot */
        if (ruin && rnd() < .55) { const m0 = rr(-.5, .5); for (let i = 0; i < 5; i++) { const q = rr(.12, .34) * (i ? .8 : 1.1), m = m0 + rr(-.45, .45); put(rnd() < .5 ? 'block' : 'rock', [ex + a * rr(.02, .40) + tx * m, max(y0, o.water ? WET * LV - .05 : y0) + q * .45, ez + b * rr(.02, .40) + tz * m], [q * 1.2, q * .8, q], [rr(-.3, .3), rr(0, 3), rr(-.3, .3)], tone(.94), NOID) } }
        if (ruin) for (let i = 0; i < 3; i++) { if (rnd() < .42) continue; const m = (i - 1) * CELL * .33 + rr(-.06, .06), h = rr(.10, .24); put('block', [ex - a * .15 + tx * m, y0 + D * LV + h * .8, ez - b * .15 + tz * m], [rr(.17, .25), h, rr(.15, .20)], [rr(-.08, .08), yaw + rr(-.25, .25), rr(-.08, .08)], tone(1.08), id) }
        else if (lay) for (let i = 0; i < 2; i++) { const m = (i - .25) * CELL * .5; if (SOFT && !walk(c) && rnd() < .22) continue; put('brick', [ex - a * .13 + tx * m, y0 + D * LV + .17, ez - b * .13 + tz * m], [abs(tx) * .24 + abs(tz) * .17, .20, abs(tz) * .24 + abs(tx) * .17], [0, 0, 0], tone(1.1), id) }
        if (!lay) for (let i = 0; i < 2; i++) { const m = rr(-.7, .7), q = rr(.08, .2); put('rock', [ex + a * rr(.02, .22) + tx * m, y0 + q * .4, ez + b * rr(.02, .22) + tz * m], [q * 1.2, q, q], [0, rr(0, 3), 0], tone(.9), NOID) }
      } else if (walk(c) && walk(o) && (!T.auto || c.mat)) { const wood = isPlank(c); let s = -CELL / 2 + .03; while (s < CELL / 2 - .08) { let w = wood ? CELL / 4 : rr(.20, .31); if (s + 2 * w > CELL / 2 - .12) w = (CELL / 2 - .02 - s) / 2; const m = s + w, x = ex + tx * m, z = ez + tz * m;
        if (wood) { put('plank', [x + a * .02, y0 + LV * .5, z + b * .02], [abs(tx) * w * .97 + abs(tz) * .045, LV * .49, abs(tz) * w * .97 + abs(tx) * .045], [0, 0, 0], PR.mul(PR.pick(KIT.WOOD), .95), id); }
        else { put('block', [x - a * .10, y0 + LV * .52, z - b * .10], [w * 1.0, LV * .50, .20], [rr(-.03, .03), yaw + rr(-.05, .05), rr(-.03, .03)], tone(1.02), id); put('block', [x + a * .19, y0 + LV * .22, z + b * .19], [w * .99, LV * .27, .19], [rr(-.02, .02), yaw + rr(-.05, .05), rr(-.02, .02)], tone(.98), id) } s += 2 * w } }
      else { let s = -CELL / 2; while (s < CELL / 2 - .1) { const w = rr(.16, .32), m = s + w; if (rnd() < .82) put('rock', [ex - a * .02 + tx * m, y0 + LV * .40, ez - b * .02 + tz * m], [w * 1.1, LV * rr(.42, .62), rr(.17, .26)], [rr(-.1, .1), yaw + rr(-.3, .3), rr(-.1, .1)], tone(.95), id); s += 2 * w } } } }
}
/* rivers and pools: one still, dark sheet a little below the banks · light on it by angle, foam and mud where it meets land */
async function waters() {
  const has = (u, v) => { const c = near(u, v); return c.water || c.mat === 2 }, p = [], uv = [], ix = [], E = R + OUT, sh = [];
  for (let v = -E; v <= E; v++) for (let u = -E; u <= E; u++) { if (!has(u, v)) continue; const k = p.length / 3, n = 4; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const a = i / n - .5, b = j / n - .5; let d = 1; for (let q = -1; q <= 1; q++) for (let w = -1; w <= 1; w++) if (!has(u + w, v + q)) d = min(d, hypot(max(0, abs(a - w) - .5), max(0, abs(b - q) - .5)) * 2); const gx = SOFT && (abs(a) === .5 && !has(u + sign(a), v) ? a * 1.3 : 0), gz = SOFT && (abs(b) === .5 && !has(u, v + sign(b)) ? b * 1.3 : 0); p.push(cx(u) + a * CELL + gx, WET * LV, cx(v) + b * CELL + gz); sh.push(d) } for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const o = k + j * (n + 1) + i; ix.push(o, o + n + 1, o + 1, o + 1, o + n + 1, o + n + 2) } }
  if (!ix.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('shore', new THREE.Float32BufferAttribute(sh, 1)); g.setIndex(ix); g.computeVertexNormals();
  const t = await GT(T.water || 'water-deep'), m = new THREE.MeshStandardMaterial({ roughness: .22, metalness: 0, transparent: true }), tint = col(T.waterTint || '#5f8a8c').toArray(), sky = col(NIGHT ? '#53658f' : '#cfdcd6').toArray();
  m.onBeforeCompile = s => { s.uniforms.wt = { value: t }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float shore;varying float vS;varying vec3 wp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvS=shore;wp=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying float vS;varying vec3 wp;uniform sampler2D wt;float wh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float wn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wh(i),wh(i+vec2(1,0)),f.x),mix(wh(i+vec2(0,1)),wh(i+vec2(1,1)),f.x),f.y);}`)
      .replace('#include <map_fragment>', `vec2 q=wp.xz+vec2(wn(wp.xz*1.3),wn(wp.xz*1.3+7.))*.5;vec3 w=mix(texture2D(wt,q/3.1).rgb,texture2D(wt,q.yx/2.1+.3).rgb,.5);float s0=vS+(wn(wp.xz*3.)-.5)*.35,rip=smoothstep(.70,1.05,wn(q*vec2(1.6,3.4))*.6+wn(q*vec2(3.7,7.))*.5);
      vec3 cc=w*vec3(${tint.map(v => (v * 2.1).toFixed(3)).join(',')})*mix(1.25,.85,smoothstep(.05,.9,s0));cc=mix(cc,vec3(dot(cc,vec3(.33)))*.5+vec3(${tint.map(v => (v * .42).toFixed(3)).join(',')}),.6);cc=mix(cc,vec3(${sky.map(v => v.toFixed(3)).join(',')}),rip*.16+(1.-smoothstep(.04,.16,abs(s0-.12)))*.28);diffuseColor.rgb=cc;diffuseColor.a=mix(.55,.95,smoothstep(-.05,.5,s0));`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=normalize(normal+vec3(wn(wp.xz*4.)-.5,wn(wp.xz*4.+3.)-.5,0.)*.16);') };
  const o = new THREE.Mesh(g, m); o.receiveShadow = true; o.renderOrder = 2; o.userData.noid = true; land.add(o);
}
/* snow settles on every leaf and roof that faces the sky */
function snowfall() {
  // trees and shrubs that are modelled with their snow keep their own green under it
  const own = new Map(); for (const [n, m] of Object.entries(MODELS)) if (/^tree-snow|-snow$/.test(n)) m.traverse(o => { if (!o.isMesh) return; const old = o.material; if (!own.has(old)) { const q = old.clone(); q.onBeforeCompile = old.onBeforeCompile; q.customProgramCacheKey = old.customProgramCacheKey; own.set(old, q) } o.material = own.get(old) });
  const done = new Set(own.values()); for (const [n, m] of Object.entries(MODELS)) m.traverse(o => { if (!o.isMesh || done.has(o.material)) return; const q = o.material; done.add(q); const prior = q.onBeforeCompile.bind(q), key = q.customProgramCacheKey();
    q.onBeforeCompile = (s, r) => { prior(s, r); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vUp;').replace('#include <begin_vertex>', `#include <begin_vertex>
      {vec3 un=normal;
      #ifdef USE_INSTANCING
       un=mat3(instanceMatrix)*un;
      #endif
      vUp=normalize(mat3(modelMatrix)*un).y;}`); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vUp;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.91,.97),smoothstep(.12,.62,vUp)*.86);') };
    q.customProgramCacheKey = () => key + '|snow'; q.needsUpdate = true });
}
/* set stones: a jittered pattern cut along its middle lines, each stone a pressed pillow */
function paving() {
  const { Geo, rr } = PR, g = new Geo(), ids = [], st = .46, seeds = new Map(), pal = ['#b9ab93', '#a99c88', '#c6b99e', '#9d9384', '#b3a28a', '#a7a08f'].map(h => PR.mul(col(h).toArray(), .92)), L = EDGE + 5 * CELL;
  const cellAt = (x, z) => [round(x / CELL), round(z / CELL)], ok = paveOn, bare = c => c.k !== 'slow' && !c.water && c.mat !== 2 && !c.ramp && !isPlank(c);
  const clip = (pol, nx, nzz, c) => { const o = []; for (let i = 0; i < pol.length; i++) { const a = pol[i], b = pol[(i + 1) % pol.length], da = a[0] * nx + a[1] * nzz - c, db = b[0] * nx + b[1] * nzz - c; if (da <= 0) o.push(a); if ((da <= 0) !== (db <= 0)) { const t = da / (da - db); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]) } } return o };
  for (let j = floor(-L / st); j <= L / st; j++) for (let i = floor(-L / st); i <= L / st; i++) seeds.set(kk(i, j), [i * st + rr(-.16, .16), j * st + rr(-.16, .16)]);
  for (const [k, [x, z]] of seeds) { const [u, v] = cellAt(x, z); if (near(u, v).ramp || (SOFT ? !(ok(u, v) || bare(near(u, v))) || paveEdge(x / CELL, z / CELL) > -.02 : !ok(u, v))) continue; const lvl = lv(u, v), [i, j] = k.split(',').map(Number); let pol = [[x - .7, z - .7], [x + .7, z - .7], [x + .7, z + .7], [x - .7, z + .7]];
    for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const q = (a || b) && seeds.get(kk(i + a, j + b)); if (q) pol = clip(pol, q[0] - x, q[1] - z, (q[0] * q[0] + q[1] * q[1] - x * x - z * z) / 2) }
    for (const [a, b] of N4) { const same = (ok(u + a, v + b) || SOFT && bare(near(u + a, v + b))) && lv(u + a, v + b) === lvl && !near(u + a, v + b).ramp, lower = lv(u + a, v + b) < lvl; if (!same) pol = clip(pol, a, b, (a ? cx(u) * a : cx(v) * b) + CELL / 2 - (lower ? .30 + wornIn(u, v, a, b, x, z) : .01)) }
    for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) if (corner(u, v, a, b)) for (const t of [.39, .785, 1.18]) { const p = a * cos(t), q = b * sin(t); pol = clip(pol, p, q, cx(u) * p + cx(v) * q + (CELL / 2 - CR) * (cos(t) + sin(t)) + CR - .30) }
    if (pol.length < 3) continue; let ar = 0; pol.forEach((q, n) => { const w = pol[(n + 1) % pol.length]; ar += q[0] * w[1] - w[0] * q[1] }); if (abs(ar) < .09) continue; const mx = pol.reduce((s, q) => s + q[0], 0) / pol.length, mz = pol.reduce((s, q) => s + q[1], 0) / pol.length;
    const ring = []; for (let n = 0; n < pol.length; n++) { const q = pol[n], a = pol[(n + pol.length - 1) % pol.length], b = pol[(n + 1) % pol.length], f = .16; for (const t of [[a, f], [null, 0], [b, f]]) ring.push(t[0] ? [q[0] + (t[0][0] - q[0]) * f, q[1] + (t[0][1] - q[1]) * f] : [q[0] + (mx - q[0]) * .06, q[1] + (mz - q[1]) * .06]) }
    const y = lvl * LV + swell(mx, mz), tl = swell(mx + .2, mz) - swell(mx - .2, mz), tv = swell(mx, mz + .2) - swell(mx, mz - .2), h = rr(.042, .062), C = PR.mul(PR.pick(pal), rr(.80, 1.10)), m = ring.length, id = inside(u, v) ? idOf(u, v) : NOID, n0 = g.p.length / 3; g.grid(m, 4, (s, t) => { const q = ring[round(s * m) % m], k2 = [.95, .95, .87, .60, 0][round(t * 4)], yy = [-.03, h * .45, h * .86, h * 1.04, h * 1.10][round(t * 4)]; return { p: [mx + (q[0] - mx) * k2, y + yy + (tl * (q[0] - mx) + tv * (q[1] - mz)) * k2 / .4, mz + (q[1] - mz) * k2], c: PR.mul(C, [.6, .74, .94, 1, 1.02][round(t * 4)]) } }, 0, true); for (let n = g.p.length / 3 - n0; n--;) ids.push(...id) }
  if (!g.p.length) return; for (let i = 0; i < g.i.length; i += 3) { const t = g.i[i]; g.i[i] = g.i[i + 1]; g.i[i + 1] = t } const m = g.build(PR.mat); m.geometry.setAttribute('aId', new THREE.Float32BufferAttribute(ids, 3)); m.castShadow = false; m.userData.ids = true; land.add(m);
}
const TREES = { meadow: [['tree-oak', .5], ['tree-broadleaf', .5], ['tree-round', .52], ['tree-birch', .5]], swamp: [['farm-snag', .95], ['farm-snag', .8], ['tree-oak', .5], ['tree-cypress', .6]], snow: [['tree-snow-pine', .6], ['tree-snow-spruce', .54], ['tree-pine-b', .6]], desert: [], pines: [['tree-pine', .62], ['tree-pine-b', .6], ['tree-birch', .5]], forest: [['tree-oak', .72], ['tree-pine', .62], ['tree-birch', .58], ['tree-round', .62]], houses: [['tree-round', .55], ['tree-birch', .5]] };
/* trees that stand inside a random field: 2×2 cells, small enough to see the fight behind */
const INFIELD = { tree: { meadow: [['tree-oak', .40], ['tree-broadleaf', .40], ['tree-round', .42], ['tree-birch', .42]], forest: [['tree-oak', .42], ['tree-broadleaf', .42], ['tree-birch', .44]], pines: [['tree-birch', .42], ['tree-pine-b', .44]], swamp: [['farm-snag', .9]], snow: [['tree-snow-pine', .44]], desert: [['farm-snag', .8]], cave: [['farm-snag', .8]] }, pine: [['tree-pine', .46], ['tree-pine-b', .47]], snowpine: [['tree-snow-pine', .46], ['tree-snow-fir-young', .84], ['tree-pine-b', .47]] };   // 25 Dec 2026: snow fields have trees under snow
const landOf = () => FIELD_PLANTS[T.snow ? 'snow' : T.far] || FIELD_PLANTS.pines, shrub = s => landOf().bush[floor(s * 613) % landOf().bush.length], blooms = s => landOf().bloom[floor(s * 389) % landOf().bloom.length];   // the modelled plants of this land (town3d/flora3d.js)
const infield = c => { const l = c.prop === 'pine' ? (T.far === 'snow' ? INFIELD.snowpine : INFIELD.pine) : c.prop === 'deadtree' ? [['farm-snag', .92]] : INFIELD.tree[T.far] || INFIELD.tree.meadow; return l[floor(c.seed * 997) % l.length] };
/* what a small stone cell shows, by land */
const LITTER = { forest: ['rock', 'rock', 'mushrooms', 'farm-log', 'farm-stump'], swamp: ['rock', 'farm-log', 'farm-stump', 'rock'], grass: ['rock', 'rock', 'farm-stump'] }, litter = c => { const l = LITTER[T.land] || ['rock']; return l[floor(c.seed * 997) % l.length] };
/* a land's own thing on a closed cell (js/field-r19-lands.js), or null for the plain stone */
const ownThing = c => { if (!T.auto) return null; const l = c.prop === 'rock' || c.prop === 'cactus' && T.land === 'sand' ? T.things : c.prop === 'boulder' ? T.big : null, k = l && l[floor(c.seed * 991) % l.length]; return k && k !== 'rock' ? k : null };
const HOUSES = ['building-house-tall-half', 'building-cottage-timber', 'building-bakery-a'];

async function build() {
  const used = new Set([...CELLS.values()].map(c => c.prop).filter(Boolean)), need = new Set(), want = (...a) => a.forEach(n => need.add(n));
  if (T.snow || TREES[T.far]) want(...landOf().bush);
  const COVER = T.cover; if (COVER === 'grass' || COVER === 'fern' || COVER === 'drift') want('plant-tall-grass', 'plant-bush');
  if (T.auto) for (const c of CELLS.values()) { if (['tree', 'pine', 'deadtree'].includes(c.prop)) want(infield(c)[0]); else if (c.prop === 'rock' && litter(c).startsWith('farm')) want(litter(c)); else if (c.prop === 'wagon') want('street-cart'); else if (c.prop === 'fallentree') want('farm-log', 'farm-branches'); else if (c.prop === 'bush') want('plant-bush', 'plant-bush-flowers', shrub(c.seed)); else if (c.prop === 'tuft') want(blooms(c.seed)); else if (c.prop === 'fence') want('wall-fence-picket') }
  for (const c of CELLS.values()) { const k = ownThing(c); if (k && OWN_MODELS[k]) want(...OWN_MODELS[k]) } for (const [n] of T.yonder || []) want(n);
  if (used.has('crates')) want('hero-crate-stack', 'hero-crate'); if (used.has('barrel')) want('hero-barrel'); if (used.has('sacks')) want('kit-flour-sacks'); if (used.has('cart')) want('street-wheelbarrow'); if (used.has('hay')) want('street-hay-bales'); if (used.has('lamp')) want('kit-street-lamp'); if (used.has('well')) want('street-well'); if (used.has('bench')) want('street-bench'); if (used.has('flowerbox')) want('garden-flower-box'); if (used.has('vegstand')) want('market-stall-produce'); if (used.has('stallR') || used.has('stallB')) want('shop-display-table', 'shop-basket', 'hero-crate');
  if (TREES[T.far]) TREES[T.far].forEach(t => want(t[0])), want('plant-bush', 'plant-bush-flowers'); if (T.grand === 'wood') want('tree-oak', 'tree-round');   /* v98.1819 · the big wood round a swamp plants them too: without this some swamp fields did not open */
  if (T.far === 'houses') want(...HOUSES); if (T.yard) want('war-archery-target', 'hero-weapon-rack', 'war-training-dummy'); for (const d of T.decor || []) want(d[0]); if (T.pillar === 'hut') want('farm-log', 'farm-stump'); if (TREES[T.far] && T.far !== 'houses') want('farm-log', 'farm-stump'); if (T.id === 'campDefense') want('hero-crate', 'hero-barrel', 'street-woodpile');
  THREE.DefaultLoadingManager.setURLModifier(u => /r18-atlas\/\w+\.png$/.test(u) ? u.replace(/\.png$/, '.webp') : u);
  const got = await loadModels(THREE, GLTFLoader, [...need], n => clayUrl(n, { glb: (n.startsWith('inside-') ? IN : DIR) + n + '.glb.gz', site: null }), (d, n) => { API.progress = d / n }); MODELS = got.MODELS; const miss = [...need].filter(n => !MODELS[n]); if (miss.length) throw Error('missing ' + miss.join(', '));
  const [paint, relief, rough, glowT, leafs, rockT] = await Promise.all([...[['paint', 1], ['relief'], ['roughness'], ['glow', 1], ['foliage', 1]].map(([n, s]) => tex(DIR + 'r18-atlas/' + n + '.webp', !!s)), GT('mountain-rock')]);
  const seen = new Set(); for (const [nm, m] of Object.entries(MODELS)) m.traverse(o => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = true; const q = o.material; if (seen.has(q)) return; seen.add(q); if (isFlora(q)) return void floraMaterial(THREE, q); if (/foliage/.test(q.name)) { q.map = leafs; q.roughness = 1; q.color.setRGB(1.5, 1.42, 1.08); clayLeaves(THREE, q); q.alphaToCoverage = false; q.userData.leaf = true } else { q.map = paint; q.normalMap = relief; q.normalScale?.set(.68, .68); q.roughnessMap = rough; q.emissiveMap = glowT; q.emissiveIntensity = T.light === 'night' ? 1.5 : .2; q.roughness = max(.9, q.roughness); q.metalness = 0; clayWalls(THREE, q, { lean: 0 }) } q.needsUpdate = true });
  sculptPieces(THREE, MODELS);   /* R20: what the town has as sculpted clay is the same model here */
  PR = makeProps(THREE, 4102); KIT = makeKit(THREE, PR, { rock: rockT }); KIT.rock.moss.value.set(T.moss[0]); KIT.rock.mossK.value = T.moss[1]; LANDS = makeLands(THREE, PR, KIT, { tone, model, place, land: T });
  const { rr, rnd, reseed, cover } = PR, { put } = KIT; reseed(R * 7 + T.id.length);
  terrain(await groundMat()); if (T.paved) paving(); edges(); if (T.auto || T.river) await waters();
  const linked = (c, same) => N4.filter(([a, b]) => { const n = at(c.u + a, c.v + b); return n && same(n) });

  /* what stands on the cells */
  for (const c of CELLS.values()) { const x = cx(c.u), z = cx(c.v), y = c.level * LV + swell(x, z), id = idOf(c.u, c.v, 1), s = c.seed, sp = { id, y, turn: 0, size: 1 };
    if (c.mat === 2) bridge(c, x, z, idOf(c.u, c.v)); else if (isPlank(c)) (SOFT ? stage : KIT.boards)(...(SOFT ? [c, x, z, y, idOf(c.u, c.v)] : [x, z, CELL / 2, y - .01, true, idOf(c.u, c.v), T.yard ? .92 : 1]));
    if (c.ch === 'o') { if (at(c.u - 1, c.v)?.ch !== 'o' && at(c.u, c.v - 1)?.ch !== 'o') millstone(x + CELL / 2, y, z + CELL / 2, id) }
    else if (ownThing(c)) LANDS.thing(ownThing(c), x, y, z, id, s, sp, k => linked(c, n => ownThing(n) === k));
    else if (c.prop === 'boulder') { reseed(1 + s * 1e5); const big = rr(.52, .66); put('rock', [x + rr(-.1, .1), y + big * .42, z + rr(-.1, .1)], [big * rr(.98, 1.14), big * rr(.74, 1.0), big * rr(.92, 1.08)], [rr(-.12, .12), rr(0, TAU), rr(-.12, .12)], tone(), id);
      for (let i = 0; i < 3; i++) { const a = rr(0, TAU), q = rr(.16, .30); put('rock', [x + cos(a) * .58, y + q * .42, z + sin(a) * .58], [q * 1.15, q * .9, q], [0, rr(0, TAU), 0], tone(), id) } for (const [a, b] of [[1, 0], [0, 1]]) { const n = at(c.u + a, c.v + b); if (n && (n.prop === 'boulder' || n.level > c.level + 1)) { const q = rr(.36, .48); put('rock', [x + a * CELL * .5, y + q * .5, z + b * CELL * .5], [q * 1.1, q * rr(.8, 1.05), q * 1.05], [0, rr(0, TAU), 0], tone(), id) } } }
    else if (c.prop === 'barricade') { const run = linked(c, n => n.prop === 'barricade'), hold = linked(c, n => !walk(n) && n.prop !== 'barricade' && n.prop !== 'tent'); KIT.palisade(x, z, CELL / 2, run.length ? run : hold.length ? [hold[0], hold[0].map(q => -q)] : [], H, id, { h: T.yard ? .92 : 1.12, bend: SOFT }) }
    else if (T.auto && wild(c, x, y, z, id, s, sp, linked)) { }
    else if (c.prop === 'pillar') pillar(c, x, y, z, id, s, linked);
    else if (c.prop === 'tent') place(KIT.tent(s, T.tent), x, z, { ...sp, turn: c.u < 0 ? -.2 : Math.PI + .25, size: .98 });
    else if (c.prop === 'bones') place(KIT.bones(s), x, z, T.auto ? { ...sp, size: .72, turn: s * TAU, shade: '#cfc4a8' } : sp);
    else if (c.prop === 'crates') { place(model('hero-crate-stack'), x - .08, z - .06, { ...sp, turn: s * .5 - .25, size: 1.12 }); place(model('hero-crate'), x + .46, z + .48, { ...sp, turn: s * 2, size: .52 }) }
    else if (c.prop === 'barrel') { place(model('hero-barrel'), x - .16, z - .12, { ...sp, turn: s * 6, size: 1.02 }); place(model('hero-barrel'), x + .44, z + .36, { ...sp, turn: s * 3, size: .7 }) }
    else if (c.prop === 'sacks') place(model('kit-flour-sacks'), x - .15, z, { ...sp, turn: s * 2, size: .95 }); else if (c.prop === 'cart') place(model('street-wheelbarrow'), x, z, { ...sp, turn: -.5, size: .84 }); else if (c.prop === 'hay') place(model('street-hay-bales'), x, z, { ...sp, turn: s > .5 ? 0 : 1.57, size: .94 });
    else if (c.prop === 'lamp') { place(model('kit-street-lamp'), x, z, { ...sp, size: .92 }); if (NIGHT) glow(x + .25, y + 2.4, z + .25, 'warm', 3) } else if (c.prop === 'well') place(model('street-well'), x, z, { ...sp, turn: .78, size: .66 }); else if (c.prop === 'bench') place(model('street-bench'), x, z, { ...sp, turn: s > .5 ? 0 : 1.57, size: .82 }); else if (c.prop === 'flowerbox') { place(model('garden-flower-box'), x, z, { ...sp, turn: s > .5 ? 0 : 1.57, size: 1.02 }) }
    else if (c.k === 'cover' && !c.prop) growth(c, x, y, z, id, s);
    if (c.big?.anchor && /^(vegstand|stall[RB])$/.test(c.big.kind)) { const X = x + CELL / 2, Z = z + CELL / 2, kind = c.big.kind, turn = abs(c.u) > abs(c.v) ? (c.u < 0 ? Math.PI / 2 : -Math.PI / 2) : c.v < 0 ? 0 : Math.PI; if (kind === 'vegstand') place(model('market-stall-produce'), X, Z, { id, y, turn, size: .86 }); else { const G = new THREE.Group(), t = model('shop-display-table'), b = model('shop-basket'), k = model('hero-crate'); G.add(KIT.canopy(kind === 'stallR')); t.scale.multiplyScalar(1.18); t.position.z = .35; G.add(t); b.position.set(-1.0, 0, 1.05); G.add(b); k.scale.multiplyScalar(.62); k.position.set(.95, 0, -.5); G.add(k); place(G, X, Z, { id, y, turn, size: .98 }) } } }
  /* the things of the random fields: 2×2 ones stand on the middle of their block */
  function wild(c, x, y, z, id, s, sp, link) {
    const X = x + CELL / 2, Z = z + CELL / 2, snow = T.snow;
    switch (c.prop) {
      case 'tree': case 'pine': case 'deadtree': { const [n, k] = infield(c), big = !!c.big; place(model(n), big ? X : x, big ? Z : z, { ...sp, turn: s * TAU, size: k * (big ? 1 : .72) * (.92 + s * .16), shade: snow && n !== 'farm-snag' ? undefined : T.leafIn }); reseed(1 + s * 1e5); for (let i = 0; i < 4; i++) { const a = rr(0, TAU), q = rr(.1, .24), d = big ? .95 : .5; put('rock', [(big ? X : x) + cos(a) * d, y + q * .35, (big ? Z : z) + sin(a) * d], [q * 1.2, q * .85, q], [0, rr(0, 6), 0], tone(), id) } return true }
      case 'wagon': place(model('street-cart'), X, Z, { ...sp, turn: s * TAU, size: 1.02 }).rotation.z = .10; put('log', [X + .9, y + .1, Z - .7], [.09, 1.1, .09], [1.5, s * 6, 0], KIT.WOOD[2], id); put('plank', [X - .9, y + .05, Z + .8], [.5, .04, .1], [0, s * 9, .05], KIT.WOOD[3], id); return true;
      case 'fallentree': { const t = s > .5 ? .55 : -.65; place(model('farm-log'), X, Z, { ...sp, turn: t, size: .98 }); place(model('farm-branches'), X + .5, Z + .75, { ...sp, turn: s * 6, size: .6 }); return true }
      case 'brokenwall': { reseed(60 + s * 1e5); const al = s > .5, top = [rr(.5, .9), rr(1.5, 2.0), rr(.7, 1.3)], q = t => t < .5 ? top[0] + (top[1] - top[0]) * t * 2 : top[1] + (top[2] - top[1]) * (t - .5) * 2, L = CELL * .93; KIT.wall(al ? [X - L, Z] : [X, Z - L], al ? [X + L, Z] : [X, Z + L], () => y, t => max(.4, q(t) + .18 * sin(t * 19)), .26, ROCK, id); for (let i = 0; i < 12; i++) { const g = rr(.10, .26), a = rr(-1.3, 1.3), b = rr(.35, 1.15) * (rnd() < .5 ? -1 : 1); put('block', [X + (al ? a : b), y + g * .5, Z + (al ? b : a)], [g * 1.3, g * .8, g], [rr(-.3, .3), rr(0, 3), rr(-.3, .3)], tone(), id) } return true }
      case 'rock': { const w = litter(c); if (w === 'mushrooms') { place(KIT.mushrooms(s), x, z, { ...sp, size: 1.15 }); put('rock', [x - .3, y + .18, z - .3], [.42, .32, .36], [0, s * 6, 0], tone(), id); return true } if (w !== 'rock') { place(model(w), x, z, { ...sp, turn: s * TAU, size: w === 'farm-log' ? .46 : .62 }); return true }
        reseed(1 + s * 1e5); const b = rr(.40, .54), tall = rnd() < .35 ? 1.5 : 1; put('rock', [x + rr(-.08, .08), y + b * .4 * tall, z + rr(-.08, .08)], [b * rr(1.0, 1.2), b * rr(.8, 1) * tall, b * rr(.95, 1.1)], [rr(-.12, .12), rr(0, TAU), rr(-.12, .12)], tone(), id); for (let i = 0; i < 4; i++) { const a = rr(0, TAU), q = rr(.12, .26); put('rock', [x + cos(a) * .5, y + q * .4, z + sin(a) * .5], [q * 1.15, q * .9, q], [0, rr(0, TAU), 0], tone(), id) } return true }
      case 'bush': if (!snow) place(model(s > .6 ? 'plant-bush-flowers' : 'plant-bush'), x - .16, z - .12, { ...sp, turn: s * 6, size: .33, shade: T.leafIn }); else place(model(shrub(s * 7 % 1)), x - .18, z - .14, { ...sp, turn: s * 6, size: 1.35 }); place(model(shrub(s)), x + .30, z + .28, { ...sp, turn: s * 9, size: snow ? .85 : .95 }); return true;
      case 'iceblock': place(KIT.ice(s), x, z, { ...sp, size: 1.15 }); return true;
      case 'cactus': place(KIT.cactus(s), x, z, { ...sp, turn: s * TAU }); return true;
      case 'fence': { const run = link(c, n => n.prop === 'fence'), t = run.length && run.every(q => q[0]) ? 0 : run.length && run.every(q => !q[0]) ? 1 : 2; if (t < 2) place(model('wall-fence-picket'), x, z, { ...sp, turn: t * Math.PI / 2, size: .365 }); else for (const [a, b] of run) { const m = model('wall-fence-picket'); m.scale.x *= .5; place(m, x + a * CELL / 4, z + b * CELL / 4, { ...sp, turn: a ? 0 : Math.PI / 2, size: .365 }) } return true }
      case 'pumpkinPlant': place(PR.plant(s, s < .8, .94 + .16 * s), x, z, { ...sp, turn: s * 6 }); return true;
      case 'scarecrow': place(PR.scarecrow(), x, z, { ...sp, turn: .7, size: 1.12 }); return true;
      case 'tuft': { const g = new PR.Geo(); reseed(9 + s * 1e5); for (let i = 0; i < 5; i++) PR.cover.bloom(g, rr(-.4, .4), 0, rr(-.4, .4), rr(.8, 1.2)); for (let i = 0; i < 4; i++) PR.cover.tuft(g, rr(-.4, .4), 0, rr(-.4, .4), rr(.8, 1.2)); const o = new THREE.Group(); o.add(g.build(PR.mat)); place(o, x, z, sp); for (let i = 0; i < 3; i++) { const a = i * 2.1 + s * 6; place(model(blooms(s)), x + cos(a) * .3, z + sin(a) * .3, { ...sp, turn: a, size: rr(.9, 1.25) }) } return true }
      case 'house': place(model(HOUSES[floor(s * 9) % HOUSES.length]), X, Z, { ...sp, size: .5 }); return true;
      case 'pool': return true;
    } return false;
  }
  /* one cell of a wooden stage: boards of uneven length, round outer corners, a log along the edge and a post with a rope ring at every corner */
  function stage(c, x, z, y, id) {
    reseed(90 + c.seed * 1e5); const h = CELL / 2, n = 6, w = CELL / n, dark = T.yard ? .92 : 1, open = (a, b) => { const o = near(c.u + a, c.v + b); return !isPlank(o) && o.level < c.level }, back = (o, sx) => { const sz = o < 0 ? -1 : 1, d = abs(o) - (h - CR); return corner(c.u, c.v, sx, sz) && d > 0 ? CR - Math.sqrt(max(0, CR * CR - d * d)) : 0 };
    for (let i = 0; i < n; i++) { const o = -h + (i + .5) * w, e = [-1, 1].map(s => open(s, 0) ? h + rr(-.03, .17) - back(o, s) : h), l = (e[0] + e[1]) / 2; put('plank', [x + (e[1] - e[0]) / 2, y - .01 + rr(0, .03), z + o], [l * .995, .042, w * .47], [rr(-.02, .02), rr(-.015, .015), rr(-.008, .008)], PR.mul(PR.pick(KIT.WOOD), rr(1.02, 1.36) * dark), id) }
    for (const s of [-1, 1]) if (open(0, s)) { const a = corner(c.u, c.v, -1, s) ? .5 : 1, b = corner(c.u, c.v, 1, s) ? .5 : 1; KIT.bar('log', [x - h * a, y - .10, z + s * (h + .03)], [x + h * b, y - .10, z + s * (h + .03)], .085, KIT.WOOD[2], id) }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) if (corner(c.u, c.v, sx, sz)) { const q = h - CR + CR * .74, X = x + sx * q, Z = z + sz * q, f = min(near(c.u + sx, c.v).level, near(c.u, c.v + sz).level) * LV; KIT.bar('stake', [X, f - .05, Z], [X, y + .62, Z], .11, KIT.WOOD[1], id); for (const t of [.30, .36]) put('plank', [X, y + t, Z], [.125, .028, .125], [0, .6, 0], [.62, .48, .29], id) }
  }
  /* a plank bridge: a bowed deck of single boards on two beams, a deep side beam with struts down to posts in the water, rails that follow the bow, a short ramp onto each bank */
  function bridge(c, x, z, id) {
    const D = FH.deck(c.u, c.v); if (!D) return flatBridge(c, x, z, id);
    reseed(70 + c.seed * 1e5); const L = D.alongV, h = CELL / 2, W = KIT.WOOD, P = (s, t) => L ? [x + s, z + t] : [x + t, z + s], Y = t => { const [X, Z] = P(0, cl(t, -h + .001, h - .001)); return deckY(c, X, Z) }, log = (a, b, r, k) => KIT.bar('log', [P(a[0], a[2])[0], a[1], P(a[0], a[2])[1]], [P(b[0], b[2])[0], b[1], P(b[0], b[2])[1]], r, k, id);   /* s = to the side, t = the way people walk */
    const nb = (s, t) => L ? near(c.u + s, c.v + t) : near(c.u + t, c.v + s), wet = (s, t) => !!nb(s, t).water, free = [-1, 1].map(e => wet(e, 0)), tilt = g => { const a = Math.atan(g); return L ? [-a, 0, 0] : [0, 0, a] };
    const board = (t, y, g, w, e0 = 0, e1 = 0, k = 1) => { const [X, Z] = P((e1 - e0) / 2, t), l = h * .995 + (e0 + e1) / 2; put('plank', [X, y, Z], L ? [l, .04, w] : [w, .04, l], tilt(g), PR.mul(PR.pick(W), rr(1.02, 1.36) * k), id) };
    const N = 7, w = CELL / N; for (let i = 0; i < N; i++) { const t = -h + (i + .5) * w; board(t, Y(t) - .03 + rr(0, .014), (Y(t + .1) - Y(t - .1)) / .2, w * .47, free[0] ? rr(.02, .24) : 0, free[1] ? rr(.02, .24) : 0) }
    const cut = 4, T4 = [...Array(cut + 1)].map((_, i) => -h + i * CELL / cut), beam = (s, dy, r, k) => { for (let i = 0; i < cut; i++) log([s, Y(T4[i]) + dy, T4[i]], [s, Y(T4[i + 1]) + dy, T4[i + 1]], r, k) }; for (const e of [-1, 1]) beam(e * h * .5, -.16, .085, W[4]);
    for (const [i, e] of [[0, -1], [1, 1]]) if (free[i]) { const s = e * h * .93, foot = BED * LV - .1;
      for (let q = 0; q < cut; q++) { const t = (T4[q] + T4[q + 1]) / 2, g = (Y(T4[q + 1]) - Y(T4[q])) / (T4[q + 1] - T4[q]), [X, Z] = P(s, t), l = CELL / cut * .53; put('plank', [X, Y(t) - .22, Z], L ? [.06, .15, l] : [l, .15, .06], tilt(g), PR.mul(W[2], rr(.92, 1.06)), id) }   /* the deep side beam: the thickness one sees */
      log([s, foot, 0], [s, Y(0) - .1, 0], .12, W[2]); for (const t of [-1, 1]) log([s, max(WET * LV - .05, Y(0) - 1.0), 0], [s, Y(t * h * .82) - .26, t * h * .82], .06, W[1]);   /* post and its two struts */
      for (const t of [-.5, .5]) { const o = t * h; log([s, Y(o) - .1, o], [s, Y(o) + .82, o], .062, W[1]) } for (const [dy, r] of [[.42, .036], [.80, .052]]) beam(s, dy, r, W[3]) }
    for (const t of [-1, 1]) { const o = nb(0, t); if (o.mat === 2) continue; const y1 = Y(t * h), rail = o.water;
      if (rail) { log([-h * .93, y1 + .80, t * h * .95], [h * .93, y1 + .80, t * h * .95], .05, W[3]); log([-h * .93, y1 + .42, t * h * .95], [h * .93, y1 + .42, t * h * .95], .036, W[3]); for (const s of [-1, 1]) log([s * h * .93, BED * LV - .1, t * h * .95], [s * h * .93, y1 + .95, t * h * .95], .085, W[2]); continue }
      const l = .36 * CELL, y0 = topAt(o.u ?? c.u, o.v ?? c.v, ...P(0, t * (h + l))) * LV + .02, m = 3; for (let i = 0; i < m; i++) { const f = (i + .5) / m; board(t * (h + l * f), y1 + (y0 - y1) * f - .01, (y0 - y1) / (t * l), l / m * .48, free[0] ? rr(-.04, .12) : 0, free[1] ? rr(-.04, .12) : 0, .94) }   /* the ramp */
      for (const [i, e] of [[0, -1], [1, 1]]) if (free[i]) { const s = e * h * .95; log([s, y0 - .2, t * h * .98], [s, y1 + 1.05, t * h * .98], .10, W[2]); put('rock', [P(s, t * (h + .12))[0], y0 + .04, P(s, t * (h + .12))[1]], [rr(.18, .26), .16, rr(.18, .24)], [0, rr(0, 3), 0], tone(), id) } }
  }
  /* ?soft=0: the flat deck of before */
  function flatBridge(c, x, z, id) {
    reseed(70 + c.seed * 1e5); const y = c.level * LV, wet = (a, b) => near(c.u + a, c.v + b).water, over = (wet(1, 0) ? 1 : 0) + (wet(-1, 0) ? 1 : 0) >= (wet(0, 1) ? 1 : 0) + (wet(0, -1) ? 1 : 0), D = CELL / 2 + (over ? .14 : .14);   /* over = people walk along v */
    KIT.boards(x, z, CELL / 2, y - .02, !over ? false : true, id); for (const e of [-1, 1]) { const o = e * CELL * .36; KIT.bar('log', over ? [x + o, y - .13, z - D] : [x - D, y - .13, z + o], over ? [x + o, y - .13, z + D] : [x + D, y - .13, z + o], .085, KIT.WOOD[4], id); for (const f of [-.55, .55]) KIT.bar('log', over ? [x + o, BED * LV - .1, z + f] : [x + f, BED * LV - .1, z + o], over ? [x + o, y - .1, z + f] : [x + f, y - .1, z + o], .075, KIT.WOOD[2], id) }
    for (const [a, b] of N4) if (wet(a, b)) { const px = x + a * CELL * .47, pz = z + b * CELL * .47; for (const e of [-.72, .72]) KIT.bar('log', [px + b * e, y - .1, pz + a * e], [px + b * e, y + .62, pz + a * e], .055, KIT.WOOD[1], id); KIT.bar('log', [px - b * CELL / 2, y + .52, pz - a * CELL / 2], [px + b * CELL / 2, y + .52, pz + a * CELL / 2], .042, KIT.WOOD[3], id) }
  }
  function pillar(c, x, y, z, id, s, link) {
    if (T.pillar === 'mine') return KIT.mineProp(x, z, y, id); reseed(40 + s * 1e5);
    if (T.pillar !== 'hut') return void place(KIT.column(s, s < .45, T.light === 'night' ? '#d3d3cf' : '#cfc6b2'), x, z, { id, y, size: 1 });
    const wallH = (X, Z) => .62 + 1.15 * nz(X * .55 + 3, Z * .55 + 8), top = (X, Z) => max(.34, wallH(X, Z)), dirs = link(c, n => n.prop === 'pillar'), straight = dirs.length === 2 && dirs[0][0] === -dirs[1][0] && dirs[0][1] === -dirs[1][1];
    for (const [a, b] of dirs) KIT.wall([x, z], [x + a * CELL / 2, z + b * CELL / 2], H, t => top(x + a * t * CELL / 2, z + b * t * CELL / 2), .20, ROCK, id);
    if (!straight) { const h = dirs.length < 2 ? 1.75 : 2.25; for (let i = 0; i < 3; i++) put('block', [x, y + .13 + i * .24, z], [.30, .14, .30], [0, rr(-.1, .1), 0], tone(), id); KIT.bar('log', [x, y + .5, z], [x, y + h, z], .115, PR.mul(KIT.WOOD[2], .95), id); KIT.bar('stake', [x + .1, y + .5, z + .06], [x + .14, y + h * .82, z + .1], .075, KIT.WOOD[4], id); if (dirs.length > 1) { const [a, b] = dirs[0]; KIT.bar('log', [x - a * .2, y + h - .12, z - b * .2], [x + a * CELL * .92, y + h - .5, z + b * CELL * .92], .085, KIT.WOOD[1], id) } }
    for (let i = 0; i < 2; i++) { const a = rr(0, TAU), q = rr(.09, .17); put('block', [x + cos(a) * .55, y + q * .5, z + sin(a) * .55], [q * 1.3, q * .8, q], [rr(-.3, .3), rr(0, 3), rr(-.3, .3)], tone(), id) }
  }
  /* a millstone on its stone bed, with the post and the push beam (a cell 'o' block of 2×2) */
  function millstone(x, y, z, id) {
    const g = new PR.Geo(), bed = col('#8f8371').toArray(), top = col('#b3a68d').toArray(), ring = (y0, y1, r, c) => g.lathe(x, y + y0, z, [[r * .96, 0], [r, .08], [r, y1 - y0 - .08], [r * .95, y1 - y0], [0, y1 - y0]], (u, v) => PR.mul(c, .84 + .2 * sin(u * 31) * sin(u * 13 + v * 5) + (v > .7 ? .1 : 0)), 40);
    ring(0, .62, CELL * .86, bed); ring(.66, 1.12, CELL * .70, top); place(g.build(PR.mat), 0, 0, { id, y: 0 });
    for (let i = 0; i < 9; i++) { const a = i * TAU / 9; KIT.bar('log', [x + cos(a) * .42, y + 1.14, z + sin(a) * .42], [x + cos(a + .35) * CELL * .64, y + 1.14, z + sin(a + .35) * CELL * .64], .03, PR.mul(bed, .55), id) }
    KIT.bar('log', [x, y + .9, z], [x, y + 2.3, z], .17, KIT.WOOD[2], id); KIT.bar('log', [x + .7, y + 1.62, z - .5], [x - CELL * 1.12, y + 1.62, z + CELL * .82], .10, KIT.WOOD[3], id);
    place(model('kit-flour-sacks'), x + CELL * .5, z - CELL * .5, { id, y: y + 1.10, turn: .6, size: .5 });
  }
  /* a winch: two posts, a drum with chain on it and a crank at each end (sc.chain) */
  function winch(u, v, dir) {
    const x = cx(u), z = cx(v), y = lv(u, v) * LV, id = idOf(u, v, 1), iron = col('#4d4a48').toArray();
    for (const e of [-1, 1]) { KIT.bar('log', [x, y, z + e * .5], [x, y + 1.25, z + e * .5], .11, KIT.WOOD[2], id); KIT.bar('log', [x - dir * .5, y + .02, z + e * .5], [x, y + .85, z + e * .5], .07, KIT.WOOD[1], id); KIT.bar('log', [x, y + 1.0, z + e * .5], [x, y + 1.0, z + e * .74], .05, iron, id); KIT.bar('log', [x, y + 1.0, z + e * .74], [x + .34, y + 1.24, z + e * .74], .045, iron, id) }
    KIT.bar('log', [x, y + 1.0, z - .46], [x, y + 1.0, z + .46], .2, KIT.WOOD[3], id); for (let i = -3; i <= 3; i++) KIT.bar('log', [x, y + 1.0, z + i * .1 - .035], [x, y + 1.0, z + i * .1 + .035], .25, PR.mul(iron, i % 2 ? .8 : 1.15), id);
  }
  /* the post in the river that carries the middle of the chain: an iron collar, and the pin that lets it go (sc.chain.pin) */
  function pinPost(u, v) {
    const x = cx(u), z = cx(v) + CELL * .3, id = idOf(u, v, 1), iron = col('#4d4a48').toArray(), top = LV + 1.35;
    KIT.bar('log', [x, -.6, z], [x, top, z], .17, KIT.WOOD[2], id); KIT.bar('log', [x - .5, -.5, z - .3], [x, top - .5, z], .08, KIT.WOOD[1], id); KIT.bar('log', [x, top - .42, z], [x, top - .16, z], .22, iron, id);
    KIT.bar('log', [x - .34, top - .29, z + .12], [x + .34, top - .29, z + .12], .05, PR.mul(iron, 1.5), id); KIT.bar('log', [x + .3, top - .29, z + .12], [x + .42, top - .29, z + .12], .1, col('#b0562c').toArray(), id);
  }
  /* a builder's corner on the deck: spare planks, a hammer lying on them, a bucket of nails (sc.touch.work) */
  function workTools(u, v) {
    const x = cx(u) + .42, z = cx(v) + .5, y = deckY(near(u, v), x, z), id = idOf(u, v, 1), iron = col('#5a5754').toArray();
    for (let i = 0; i < 4; i++) put('plank', [x + (i % 2 ? .04 : -.03), y + .05 + i * .075, z - .02 * i], [.62, .035, .13], [0, (i % 2 ? 1 : -1) * .06, 0], KIT.WOOD[i % 3], id);
    KIT.bar('log', [x - .3, y + .39, z + .02], [x + .22, y + .39, z - .04], .035, KIT.WOOD[4], id); KIT.bar('log', [x + .2, y + .4, z - .16], [x + .2, y + .4, z + .08], .075, iron, id);
    KIT.bar('log', [x - .72, y, z + .05], [x - .72, y + .28, z + .05], .15, KIT.WOOD[1], id); KIT.bar('log', [x - .72, y + .2, z + .05], [x - .72, y + .24, z + .05], .165, iron, id);
  }
  /* the river chain between the two winches: one hanging in the water, one pulled tight; the fight shows one of them */
  function riverChain([[u0, v0], [u1, v1]]) {
    const a = [cx(u0) + .2, lv(u0, v0) * LV + 1.0, cx(v0)], b = [cx(u1) - .2, lv(u1, v1) * LV + 1.0, cx(v1)], n = 64, link = new THREE.TorusGeometry(.13, .042, 6, 10), mat = new THREE.MeshStandardMaterial({ color: '#5b5552', roughness: .55, metalness: .35 }), out = {};
    for (const [name, sag] of [['slack', 1.9], ['tight', .22]]) { const m = new THREE.InstancedMesh(link, mat, n), o = new THREE.Object3D(); for (let i = 0; i < n; i++) { const f = (i + .5) / n, s = 4 * sag * f * (1 - f), slope = -4 * sag * (1 - 2 * f) / (b[0] - a[0]); o.position.set(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f - s, a[2]); o.rotation.set(i % 2 ? Math.PI / 2 : 0, 0, Math.atan(slope), 'ZYX'); o.scale.set(1.35, 1, 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix) } m.castShadow = true; m.userData.noid = true; m.frustumCulled = false; root.add(m); out[name] = m }
    out.tight.visible = false; API.chain = on => { if (out.tight.visible !== !!on) { out.tight.visible = !!on; out.slack.visible = !on; FieldLive.ver++ } };
  }
  /* a plank door set in the wall beside cell (u, v), the wall lying towards (a, b) */
  function door(u, v, a, b) {
    const x = cx(u) + a * (CELL / 2 - .04), z = cx(v) + b * (CELL / 2 - .04), y = lv(u, v) * LV, tx = abs(b), tz = abs(a), id = idOf(u, v, 1), slab = (o, yy, w, h, t, c, f = 0) => put('plank', [x + tx * o - a * f, y + yy, z + tz * o - b * f], [tx * w + tz * t, h, tz * w + tx * t], [0, 0, 0], c, id);
    for (let i = 0; i < 4; i++) slab((i - 1.5) * .38, 1.0, .185, .98, .07, KIT.WOOD[i % 3], .10); for (const yy of [.45, 1.5]) slab(0, yy, .74, .10, .05, KIT.WOOD[4], .2);
    for (const o of [-.92, .92]) slab(o, 1.1, .13, 1.12, .16, KIT.WOOD[2], .1); slab(0, 2.26, 1.14, .15, .18, KIT.WOOD[2], .1); const q = put; q('rock', [x + tx * .5 - a * .24, y + 1.0, z + tz * .5 - b * .24], [.06, .06, .06], [0, 0, 0], col('#c9a24a').toArray(), id);
  }
  function growth(c, x, y, z, id, s) {
    if (COVER === 'reeds') return LANDS.reeds(x, y, z, id, s);
    if (COVER === 'drift') { for (let i = 0; i < 4; i++) { const a = i * 1.7 + s * 6, q = rr(.34, .52); put('rock', [x + cos(a) * .36, y + q * .34, z + sin(a) * .36], [q * 1.25, q * .8, q * 1.1], [rr(-.12, .12), rr(0, 3), rr(-.12, .12)], col('#f4f8fd').toArray(), id) } place(model('plant-tall-grass'), x, z, { id, y, turn: s * 6, size: .85, shade: T.leaf }); return }   /* snow heaped over dry stalks: cover in the snow */
    if (COVER === 'mushrooms') { place(KIT.mushrooms(s), x, z, { id, y, size: 1.05 }); put('rock', [x - .35, y + .14, z - .3], [.34, .26, .28], [0, s * 6, 0], tone(), id) } else if (COVER === 'shards') { for (let i = 0; i < 5; i++) { const a = i * 1.3 + s * 6, q = rr(.17, .36); put('rock', [x + cos(a) * .36, y + q * .7, z + sin(a) * .36], [q * .72, q * 1.35, q * .7], [rr(-.3, .3), rr(0, 3), rr(-.3, .3)], tone(1.05), id) } }
    else { for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + s * 6; place(model('plant-tall-grass'), x + cos(a) * .34, z + sin(a) * .34, { id, y, turn: a, size: rr(.80, 1.02), shade: T.leaf || 0xd0cc98 }) } place(model('plant-bush'), x + .1, z - .1, { id, y, turn: s * 6, size: .20, shade: T.leaf }) }
  }
  if (T.snow) snowfall(); rim(); if (T.grand !== 'house') outskirts(); if (T.garlands) garlands(); if (T.grand) raise(T.grand, { THREE, PR, KIT, place, EDGE, tone, glow, NIGHT, model, root, T, things, H, trees: (TREES[T.far] || []).map(t => t[0]), taken: (x, z) => { const u = round(x / CELL), v = round(z / CELL), c = near(u, v); return isWet(c) || c.mat === 2 || !!T.path?.(u, v) && max(abs(u), abs(v)) < R + 8 } });
  if (T.hearths) { const fires = {};   /* braziers the player lights (js/town-battle.js): the flame stands there unseen until hearth(u, v, true) */
    for (const [u, v] of T.hearths) { const o = KIT.brazier(), f = o.children.find(m => m.material?.isMeshBasicMaterial); f.scale.set(1.5, 1.9, 1.5); f.position.y -= .74; f.material.color.setRGB(1, .42, .12); f.visible = false; (API.glows ||= []).push(f.glow = { x: cx(u), y: lv(u, v) * LV + 1.4, z: cx(v), r: 8, k: 1, c: [1, .62, .30], fire: true, on: false }); fires[u + ',' + v] = f; place(o, cx(u), cx(v), { id: idOf(u, v, 1), y: lv(u, v) * LV + swell(cx(u), cx(v)), size: 1.15 }) }
    API.hearth = (u, v, on) => { const f = fires[u + ',' + v]; if (f && f.visible !== !!on) { f.visible = f.glow.on = !!on; FieldLive.ver++ } } }
  if (T.winches) { for (const w of T.winches) winch(...w); riverChain(T.winches); if (T.pin) pinPost(...T.pin) }
  if (T.tools) workTools(...T.tools);
  for (const [u, v] of T.fires || []) { const c = at(u, v), x = cx(u) + .52, z = cx(v) + .52, y = (c?.level || 0) * LV + swell(x, z); place(KIT.brazier(), x, z, { id: idOf(u, v, 1), y, size: .92 }); glow(x, y + 1.3, z, 'fire', 1.1) } for (const [u, v, y, k] of T.lights || []) glow(cx(u), lv(u, v) * LV + y, cx(v), k);
  for (const d of T.doors || []) door(...d);
  for (const [n, u, v, t, s, up] of T.decor || []) place(model(n), cx(u), cx(v), { id: idOf(u, v, 1), y: lv(u, v) * LV + swell(cx(u), cx(v)) + (up || 0), turn: t, size: s });
  if (T.crystals) for (const c of CELLS.values()) { const free = !c.prop && c.k === 'blocked', by = N4.some(([a, b]) => walk(at(c.u + a, c.v + b))); if (free && by && c.seed < .34 || c.ch === '#' && c.seed < .3) { const [a, b] = N4.find(([p, q]) => walk(at(c.u + p, c.v + q))) || [0, 0]; const o = KIT.crystals(c.seed, T.crystals), low = free && c.level > 1; o.traverse(q => { if (q.isMesh) { q.material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .25, emissive: T.crystals, emissiveIntensity: .55, side: THREE.DoubleSide, flatShading: true }) } }); place(o, cx(c.u) + a * (low ? .2 : .55), cx(c.v) + b * (low ? .2 : .55), { id: idOf(c.u, c.v, 1), y: c.level * LV, turn: c.seed * 6, size: low ? .8 : .7 }) } }
  if (T.bones) { let n = 0; for (const c of CELLS.values()) if (!c.prop && c.ch === 'n' && c.seed < .12 && n++ < 3) place(KIT.bones(c.seed), cx(c.u), cx(c.v), { id: idOf(c.u, c.v, 1), y: c.level * LV, turn: c.seed * 9 }) }
  littles(); KIT.flush(land);
}
/* a town field ends at a low wall: it follows the edge between open and closed cells, with a post at every corner and end */
function rim() {
  const X = [...CELLS.values()].filter(c => c.ch === 'x' && !T.winches?.some(w => w[0] === c.u && w[1] === c.v)); if (!X.length) return; const open = (u, v) => { const c = at(u, v); return c && c.ch !== 'x' }, posts = new Map(), I = .24;
  for (const c of X) for (const [a, b] of N4) { if (!open(c.u + a, c.v + b)) continue; const tx = abs(b), tz = abs(a), ox = cx(c.u) + a * (CELL / 2 - I), oz = cx(c.v) + b * (CELL / 2 - I), id = idOf(c.u, c.v, 1);
    const end = e => { const q = at(c.u + tx * e, c.v + tz * e), go = q && q.ch === 'x' && open(c.u + tx * e + a, c.v + tz * e + b); if (go) return CELL / 2; const inner = !(q && q.ch === 'x'), l = inner ? CELL / 2 - I : CELL / 2 + I, px = ox + tx * e * l, pz = oz + tz * e * l; posts.set(px.toFixed(1) + ',' + pz.toFixed(1), [px, pz, id]); return l };
    const e0 = end(-1), e1 = end(1); KIT.wall([ox - tx * e0, oz - tz * e0], [ox + tx * e1, oz + tz * e1], H, () => .5, .155, ROCK, id, { cap: true, course: .24, sway: SOFT }) }
  if (MODELS['plant-bush-flowers']) for (const c of X) if (N4.filter(([a, b]) => open(c.u + a, c.v + b)).length > 1 && max(abs(c.u), abs(c.v)) >= R - 1) place(model('plant-bush-flowers'), cx(c.u), cx(c.v), { id: idOf(c.u, c.v, 1), y: c.level * LV, turn: c.seed * 6, size: .5 });
  for (const [x, z, id] of posts.values()) { const [X, Z] = SOFT ? KIT.sway(x, z) : [x, z]; KIT.post(X, Z, H(x, z), .68, .23, ROCK, id) };
}
/* beyond the field · far things show only while they are behind it, so nothing tall ever stands between the player and the fight */
function outskirts() {
  const { rr, rnd, reseed, pick } = PR, far = (o, x, z, opt) => place(o, x, z, { far: true, ...opt });
  (T.yonder || []).forEach(([n, size], i) => { reseed(700 + i + round(at(0, 0).seed * 999)); const t = rr(-.7, .7) * EDGE, d = EDGE + 2.3, [x, z] = [[t, -d], [-d, t], [d, t], [t, d]][floor(rnd() * 4)]; far(model(n), x, z, { turn: rr(0, 6.28), size }) });   /* what travellers left beyond the field */
  reseed(91);
  if (T.far === 'houses') { let i = 0; const D = EDGE + 3.9; for (let side = 0; side < 4; side++) for (const t of R > 5 ? [-.62, .06, .72] : [-.55, .5]) { const a = side * Math.PI / 2, lx = t * EDGE, x = side === 0 ? lx : side === 1 ? D : side === 2 ? -lx : -D, z = side === 0 ? -D : side === 1 ? lx : side === 2 ? D : -lx, n = HOUSES[i++ % HOUSES.length], door = n === 'building-house-tall-half' ? -Math.PI / 2 : 0; far(model(n), x, z, { y: 0, turn: -a + door, size: .86 }); if (NIGHT) { const g = side === 0 ? [x, z + 3.6] : side === 1 ? [x - 3.6, z] : side === 2 ? [x, z - 3.6] : [x + 3.6, z]; if (i % 2) glow(g[0], 2, g[1], 'warm', .7) } } }
  const set = TREES[T.far]; if (set?.length) { let n = 0; for (let k = 0; k < 400 && n < (T.far === 'forest' ? 54 : T.far === 'houses' ? 12 : 36); k++) { const x = rr(-EDGE - 8, EDGE + 8), z = rr(-EDGE - 8, EDGE + 8), o = max(abs(x), abs(z)) - EDGE; if (o < (T.far === 'houses' ? 7.6 : 1.1) || o > 7 || KEEP && !KEEP(x, z, o) || things.some(t => t.far && hypot(t.x - x, t.z - z) < (T.far === 'forest' ? 2.3 : 2.9))) continue; const [m, s] = pick(set); far(model(m), x, z, { turn: rr(0, TAU), size: s * rr(.8, 1.12), shade: NIGHT ? 0xb8c4d8 : undefined }); n++ }
    for (let k = 0; k < 46; k++) { const x = rr(-EDGE - 7, EDGE + 7), z = rr(-EDGE - 7, EDGE + 7), o = max(abs(x), abs(z)) - EDGE; if (o < .9 || o > 7 || KEEP && o > 2 && !KEEP(x, z, o) || T.cliff === 'ashlar' && near(round(x / CELL), round(z / CELL)).level > 1) continue; const own = T.snow || rnd() < .4, n = own ? shrub(rnd()) : rnd() < .35 ? 'plant-bush-flowers' : 'plant-bush'; place(model(n), x, z, { turn: rr(0, 6), size: own ? rr(1.0, 1.7) : rr(.36, .62), far: o < 2.2 }) } }
  if (T.far !== 'houses') for (let k = 0; k < 90; k++) { const x = rr(-EDGE - 8, EDGE + 8), z = rr(-EDGE - 8, EDGE + 8), o = max(abs(x), abs(z)) - EDGE, q = rr(.18, T.far === 'cave' ? 1.0 : .62); if (o < q + .5) continue; KIT.put('rock', [x, H(x, z) + q * .35, z], [q * 1.2, q * rr(.7, 1.1), q], [rr(-.1, .1), rr(0, 6), rr(-.1, .1)], tone(), NOID) }
  if (T.yard) { const y = R - .1; far(model('war-archery-target'), cx(-2), -EDGE + .8, { turn: 0, size: 1, y: 0 }); far(model('war-archery-target'), cx(2), -EDGE + .8, { turn: 0, size: 1, y: 0 }); far(model('hero-weapon-rack'), -EDGE + .8, cx(-1), { turn: 1.57, size: .9, y: 0 }); far(model('war-training-dummy'), -EDGE + .8, cx(2), { turn: 1.57, size: .9, y: 0 }) }
}
/* festival: ropes of small paper lanterns between tall poles on the two rims behind the field */
function garlands() { const { Geo } = PR, HUES = ['#e8693a', '#f0b43c', '#d84a5a', '#5a9a8a'].map(h => col(h).toArray()); for (let side = 0; side < 4; side++) { const g = new Geo(), f = new Geo(), n = 4, D = EDGE - .5, Pp = t => side === 0 ? [t, -D] : side === 1 ? [D, t] : side === 2 ? [-t, D] : [-D, -t]; for (let i = 0; i <= n; i++) { const [x, z] = Pp(-D + 2 * D * i / n); g.tube([[x, 0, z], [x, 1.6, z], [x, 3.3, z]], t => .065 - .015 * t, col('#7a5636').toArray(), 5, 8); if (i === n) continue; const [X, Z] = Pp(-D + 2 * D * (i + 1) / n), pts = []; for (let k = 0; k <= 12; k++) { const t = k / 12, y = 3.22 - .75 * sin(t * Math.PI); pts.push([x + (X - x) * t, y, z + (Z - z) * t]) } g.tube(pts, .016, col('#4a3a2c').toArray(), 0, 5); for (let k = 1; k < 12; k += 2) { const q = pts[k], c = HUES[(k + i) % 4]; f.lathe(q[0], q[1] - .36, q[2], [[.05, 0], [.12, .06], [.145, .15], [.12, .24], [.05, .30], [0, .31]], (w, v) => PR.mul(c, .8 + .6 * sin(v * 3.1)), 12) } } const o = new THREE.Group(), a = g.build(PR.mat), b = f.build(new THREE.MeshBasicMaterial({ vertexColors: true })); b.material.color.setScalar(1.05); b.castShadow = false; o.add(a, b); place(o, 0, 0, { far: true, y: 0 }).userData.side = side; things[things.length - 1].x = Pp(0)[0]; things[things.length - 1].z = Pp(0)[1]; const [gx, gz] = Pp(0); glow(gx * .92, 2.6, gz * .92, 'warm', 1.1) } }
/* small growth and pebbles, thick on open ground and against every stone, none on roads, paving or mud */
function littles() {
  const { Geo, rr, rnd, reseed, cover, pick } = PR, g = new Geo(), grow = new Geo(); reseed(303); const A = EDGE + 5.5, n = round(4 * A * A * 3.4);
  for (let i = 0; i < n; i++) { const x = rr(-A, A), z = rr(-A, A), u = round(x / CELL), v = round(z / CELL), c = near(u, v), out = !inside(u, v), L = c.level; if (!out && (c.k === 'slow' || isPaved(c) || isPlank(c)) || isWet(c) || c.mat === 2 || c.ramp && c.stair) continue; const y = H(x, z); if (abs(y - swell(x, z) - topAt(u, v, x, z) * LV) > .12) continue; const path = T.path?.(u, v), k = rnd(), edge = c.k === 'blocked' || out;
    if (!T.grass) { if (k < .4) cover.stone(g, x, y, z, rr(.02, .07)); continue } if (path) { if (k < .22) cover.stone(g, x, y, z, rr(.02, .06)); else if (k < .27) cover.tuft(grow, x, y, z, rr(.4, .7)); continue }
    if (k > T.grass * (edge ? .95 : .62)) continue; const s = edge ? 1.25 : .82; if (k < .5) cover.tuft(grow, x, y, z, rr(.6, 1.05) * s); else if (k < .66) cover.clover(grow, x, y, z, rr(.7, 1.1) * s); else if (k < .75) cover.bloom(grow, x, y, z, rr(.7, 1) * s); else cover.stone(g, x, y, z, rr(.03, .08)) }
  // what grows is a piece of its own: it moves in the wind (js/field-live-air.js)
  for (const [q, green] of [[g, 0], [grow, 1]]) { if (!q.p.length) continue; const m = q.build(green ? PR.mat.clone() : PR.mat); m.userData.noid = true; m.userData.growth = green; m.castShadow = !NIGHT; land.add(m) }
}

/* the picture is drawn by js/field-live-gl.js for whatever way the player looks */
Object.assign(API, { fill: T.beyond, ground: () => null, things: () => [], tile: () => null, sprite: () => null, scenery: () => [], has: () => false, want() { } });
try {
  const t0 = performance.now(); await build(); if (bad) throw Error('drawing failed');
  const { live } = await import('./field-live-gl.js?v=v98.1819'), gl = live({ THREE, S, rockMat: KIT.rockMat, root, at: near, WET, land, things, RR, LIGHT, T, CELL, LV, P, R, EDGE, OUT, H, lv, floorAt, inside, isWet, MODELS, PR, TREES, NIGHT, OUTER, KEEP });
  API.stats = { load: round(performance.now() - t0), live: gl.stats, things: things.length }; FieldLive.start(gl); FieldLive.gl.scene(); gl.trial(); if (bad || RR.getContext().isContextLost()) { FieldLive.on = false; try { sessionStorage.setItem('agrenor-nature-off', '1') } catch { }   /* v98.1679 · a graphics chip that cannot draw the weather still gets the field on the next try */
    throw Error('live drawing failed') }
  API.ready = true; API.settle(true);
} catch (e) { console.warn('field-r19', e); API.failed = String(e?.message || e); API.ready = false; RR.dispose(); window.Only3D?.fail(e) }
