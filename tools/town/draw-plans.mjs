#!/usr/bin/env node
/* Drawings of the town plans in js/town3d/layouts/realms.js, for the user to approve before anything is built, with checks of each plan:
   every place of the 2D plan is there · no place or house on a road, in water or in another · all streets join · every door is near a street.
     node tools/town/draw-plans.mjs <out folder> [town[~district] …]      one picture per town with its districts side by side; exit code 1 when a check fails */
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath, pathToFileURL } from 'node:url';
const require = createRequire(import.meta.url), ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const js = f => import(pathToFileURL(path.join(ROOT, 'js', f)).href);
const { REALM_TOWNS, housesFor, apart, placeBox, roadGap, onBox } = await js('town3d/layouts/realms.js'), { makeScape } = await js('town3d/scape.js');
global.window = global; global.location = { search: '' }; for (const f of ['settlements', 'town-services', 'town-walk-maps', 'town-builder', 'town-maps']) require(path.join(ROOT, 'js', f + '.js'));
const [out, ...only] = process.argv.slice(2), keys = Object.keys(REALM_TOWNS).filter(k => !only.length || only.includes(k)); if (!out) { console.error('usage: draw-plans.mjs <out folder> [town …]'); process.exit(2) }
const NAMES = { inn: 'โรงแรม', shop: 'ร้านค้า', hall: 'ศาลาว่าการ' }, SPOT = { wall: 'ประตูกำแพง', board: 'กระดานข่าว', people: 'ลานคน', rest: 'ที่พัก', 'link-market': 'ไปย่านตลาด', 'link-hall': 'ไปย่านศาลากลาง', 'link-main': 'ไปย่านประตูเมือง' };
const COL = { pal: ['#5c7089', '#cfd9c2'], nul: ['#4a5260', '#eef1f4'], nir: ['#4c8a80', '#cddcb8'], nol: ['#bb8a4c', '#e6d9a8'], ura: ['#a8663f', '#dcdca2'] };
const CROP = { wheat: '#dcc268', green: '#a9c46c', vine: '#8a9c4c' }, SURF = { flag: '#d6d2c6', sand: '#e6d6a4', sandstone: '#e2c592', earth: '#cfa978', slate: '#bfc4c6', terracotta: '#dda27e' };
let bad = 0;
function draw(key) {
  const T = REALM_TOWNS[key], land = makeScape({ half: T.half, scape: T.scape }), H = housesFor(T, land), S = T.half, [roof, ground] = COL[T.homes[0].split('-')[1]], fail = m => { bad++; console.log('  ✗', key, m) };
  const hw = T.step - 1, houses = H.map(([x, z, a]) => ({ x, z, w: hw, d: 10.6, f: [Math.cos(a), Math.sin(a)] })), P = Object.entries(T.places).map(([id, p]) => ({ id, ...placeBox(p), o: p[5] || {} }));
  // checks
  const [id, d] = key.split('~'), want = TownMaps.get(id, d).base.map(b => b[0]).filter(i => i !== 'square' && !/^npc-house/.test(i)), npc = TownMaps.get(id, d).base.filter(b => /^npc-house/.test(b[0])).length;
  for (const i of want) if (!T.places[i] && !T.spots[i]) fail('no place for ' + i); if (H.length < npc) fail('houses ' + H.length + ' < ' + npc);
  for (const [n, p] of P.entries()) { const on = onBox(p, 1), r = Math.min(...on.map(([x, z]) => roadGap(T, x, z))); if (r < .4) fail(`${p.id} is on a street (${r.toFixed(1)} m)`); if (r > 7 && !T.square && !(T.courts || []).some(([x, z, w, e]) => !apart(p, { x: x + w / 2, z: z + e / 2, w, d: e, f: [0, 1] }, 3))) fail(`${p.id} is far from a street (${r.toFixed(1)} m)`);
    if (on.some(([x, z]) => land.wet(x, z) > -.8)) fail(p.id + ' is in water'); for (const q of P.slice(n + 1)) if (!apart(p, q, .5)) fail(p.id + ' touches ' + q.id);
    for (const [l, x, z, w, e, kind, turn = 0] of T.marks) if (p.id !== 'hall' || key !== 'palasa~hall') { const a = (90 + turn) * Math.PI / 180; if (!apart(p, { x, z, w, d: e, f: [Math.cos(a), Math.sin(a)] }, .2)) fail(p.id + ' touches ' + l) } }
  for (const [l, x, z, w, e, , turn = 0] of T.marks) { const a = (90 + turn) * Math.PI / 180, on = onBox({ x, z, w, d: e, f: [Math.cos(a), Math.sin(a)] }); if (!/สะพาน|ประตู|ท่า|โซ่|ทางไม้/.test(l) && on.some(p => roadGap(T, ...p) < 0)) fail(l + ' is on a street') }
  const link = T.roads.map((r, i) => i), root = i => link[i] === i ? i : root(link[i]);   // streets that meet
  T.roads.forEach((a, i) => T.roads.forEach((b, j) => { if (j > i && [[a, b], [b, a]].some(([p, q]) => p.ctrl.some(c => roadGap({ roads: [q] }, ...c) < .6) || p.ctrl.slice(1).some((c, k) => { const e = p.ctrl[k], L = Math.hypot(c[0] - e[0], c[1] - e[1]); for (let t = 0; t <= L; t += .5) if (roadGap({ roads: [q] }, e[0] + (c[0] - e[0]) * t / L, e[1] + (c[1] - e[1]) * t / L) < 0) return true }))) link[root(j)] = root(i) }));
  if (new Set(link.map((_, i) => root(i))).size > 1) fail('streets do not all join');
  for (const r of T.roads) for (let k = 1; k < r.ctrl.length; k++) { const a = r.ctrl[k - 1], b = r.ctrl[k], L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let t = 0; t <= L; t += 1) { const x = a[0] + (b[0] - a[0]) * t / L, z = a[1] + (b[1] - a[1]) * t / L;
    if (Math.abs(x) < S && Math.abs(z) < S && land.wet(x, z) > .6 && !T.marks.some(([l, mx, mz, w, e]) => /สะพาน|ท่า/.test(l) && Math.abs(x - mx) < w / 2 + 1.5 && Math.abs(z - mz) < e / 2 + 1.5)) { fail(`street in water without a bridge at ${x.toFixed(0)}, ${z.toFixed(0)}`); k = 99; break } } }
  for (const [i, [x, z]] of Object.entries(T.spots)) { if (land.wet(x, z) > -.5) fail(i + ' is in water'); if (P.some(p => !apart(p, { x, z, w: .8, d: .8, f: [0, 1] }))) fail(i + ' is inside a building') }
  console.log(key, 'houses', H.length, 'named places', want.length);
  // drawing
  const g = [], poly = (b, fill, st = '#3b332b', sw = .35) => { const [fx, fz] = b.f, w = b.w / 2, e = b.d / 2, c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [b.x - fz * w * i + fx * e * j, b.z + fx * w * i + fz * e * j].map(v => v.toFixed(2)).join()); g.push(`<polygon points="${c.join(' ')}" fill="${fill}" stroke="${st}" stroke-width="${sw}"/>`) };
  const seen = [], text = (x, z, s, o = {}) => { const size = o.size || 4.2, w = [...s.replace(/[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]/g, '')].length * size * .62; for (const dz of [0, 4, -4, 8, -8, 12, -12]) { const b = [x - w / 2, z + dz - size * .8, x + w / 2, z + dz + size * .4]; if (seen.every(q => b[0] > q[2] || q[0] > b[2] || b[1] > q[3] || q[1] > b[3])) { z += dz; seen.push(b); break } }
    x = Math.max(-S + w / 2 + 1, Math.min(S - w / 2 - 1, x)); late.push(`<text x="${x}" y="${z + size * .3}" font-size="${size}" text-anchor="middle" fill="${o.fill || '#2a231c'}" font-weight="${o.bold ? 700 : 500}" stroke="#fffdf5" stroke-width="${size * .28}" paint-order="stroke" stroke-linejoin="round">${s}</text>`) }, late = [];
  g.push(`<rect x="${-S}" y="${-S}" width="${2 * S}" height="${2 * S}" fill="${ground}"/>`);
  for (const t of T.scape.terr || []) g.push(`<rect x="${t.x0}" y="${-S}" width="${t.x1 - t.x0}" height="${t.z + S}" fill="#7a6a48" opacity=".09"/>`);
  for (const [x, z, w, e, c] of T.fields) { g.push(`<rect x="${x - w / 2}" y="${z - e / 2}" width="${w}" height="${e}" fill="${CROP[c]}"/>`); for (let k = 2; k < e; k += 3) g.push(`<path d="M${x - w / 2} ${z - e / 2 + k}h${w}" stroke="#5d6b2c" stroke-width="${c === 'vine' ? 1 : .3}" opacity=".5"/>`) }
  const cell = 1; let wet = ''; for (let z = -S; z < S; z += cell) { let from = null; for (let x = -S; x <= S; x += cell) { const w = x < S && land.wet(x + .5, z + .5) > 0; if (w && from === null) from = x; if (!w && from !== null) { wet += `M${from} ${z}h${x - from}v${cell + .05}h${from - x}z`; from = null } } } g.push(`<path d="${wet}" fill="#7fb2c4"/>`);
  for (const [x, z, w, e, s] of T.courts || []) g.push(`<rect x="${x}" y="${z}" width="${w}" height="${e}" fill="${SURF[s] || '#d6d2c6'}" stroke="#9a8f7b" stroke-width=".3"/>`);
  if (T.square) g.push(`<circle r="${T.square.r}" fill="#d6d2c6" stroke="#9a8f7b" stroke-width=".3"/>`); if (key === 'vinehollow') g.push('<ellipse cx="0" cy="4" rx="10" ry="7" fill="#7fd0cf"/>');
  for (const pass of [1, 0]) for (const r of T.roads) g.push(`<polyline points="${r.ctrl.map(p => p.join()).join(' ')}" fill="none" stroke="${pass ? '#8d8370' : r.type === 'dirt' ? '#cdab7d' : '#e9e4d6'}" stroke-width="${r.w + pass * .8}" stroke-linejoin="round"/>`);
  for (const t of T.scape.terr || []) { let x = t.x0; for (const [rx, hw] of [...t.ramps].sort((a, b) => a[0] - b[0]).concat([[t.x1, 0]])) { if (rx - hw > x) g.push(`<path d="M${x} ${t.z}H${rx - hw}" stroke="#6b5c49" stroke-width="1.6"/><path d="M${x} ${t.z + 1.4}H${rx - hw}" stroke="#6b5c49" stroke-width=".5" stroke-dasharray=".6 1.2"/>`); x = rx + hw } }
  for (const w of T.walls || []) g.push(`<path d="M${w[0]} ${w[1]}L${w[2]} ${w[3]}" stroke="#565d66" stroke-width="3.4"/>`); for (const w of T.walls || []) for (const p of [[w[0], w[1]], [w[2], w[3]]]) g.push(`<circle cx="${p[0]}" cy="${p[1]}" r="3.4" fill="#565d66"/>`);
  if (T.walls) for (const r of T.roads) g.push(`<polyline points="${r.ctrl.map(p => p.join()).join(' ')}" fill="none" stroke="${r.type === 'dirt' ? '#cdab7d' : '#e9e4d6'}" stroke-width="${r.w}" stroke-linejoin="round"/>`);
  for (const b of houses) { poly({ ...b, w: b.w - 2.4, d: 7.6 }, roof + 'cc', '#fff8', .3) }
  for (const [l, x, z, w, e, kind, turn = 0] of T.marks) { const a = (90 + turn) * Math.PI / 180; if (key === 'vinehollow' && l === 'บ่อน้ำร้อน') { text(x, z, l, { fill: '#a02c1e' }); continue } poly({ x, z, w, d: e, f: [Math.cos(a), Math.sin(a)] }, kind === 'new' ? '#d8593f' : '#b99a6acc'); if (!seen.some(q => q.l === l + Math.round(x / 40))) { text(x, z, l, { size: 3.4, fill: kind === 'new' ? '#a02c1e' : '#4a3b28' }); seen[seen.length - 1].l = l + Math.round(x / 40) } }
  for (const p of P) { if (key === 'palasa~hall') continue; poly({ ...p, w: p.w - 1, d: p.d - 1 }, '#e2a93b', '#3b2a12', .5); text(p.x, p.z, p.o.label || (p.id === 'hall' ? { haven: 'สภาพ่อค้า', nulasa: 'ราชสำนัก', nirasa: 'สภาเรือ', nolasa: 'สมาคมนายกอง', vinehollow: 'ศาลาหมู่บ้าน' }[id] : NAMES[p.id] || p.id), { bold: 1, size: 4.6 }) }
  for (const [i, [x, z]] of Object.entries(T.spots)) { const L = /^link/.test(i); g.push(`<circle cx="${x}" cy="${z}" r="${L ? 2.6 : 1.5}" fill="${L ? '#3565a8' : '#fff'}" stroke="#24406b" stroke-width=".6"/>`); if (L || i === 'wall') text(x, z + (z > S - 14 ? -6 : 6), SPOT[i], { fill: '#24406b' }) }
  g.push(`<rect x="${T.gate[0] - 2.4}" y="${T.gate[1] - 2.4}" width="4.8" height="4.8" fill="#24406b" stroke="#fff" stroke-width=".6"/>`); text(T.gate[0], T.gate[1] + (T.gate[1] > S - 14 ? -7 : 7), 'ทางเข้าเมือง', { fill: '#24406b', bold: 1 });
  return `<figure><h2>${T.title}</h2><p>${T.core}</p><svg viewBox="${-S} ${-S} ${2 * S} ${2 * S}">${g.join('')}${late.join('')}</svg></figure>`;
}
const towns = {}; for (const k of keys) (towns[k.split('~')[0]] ??= []).push(draw(k));
const { chromium } = require('playwright'), b = await chromium.launch(), p = await b.newPage({ deviceScaleFactor: 2, viewport: { width: 800, height: 700 } }); fs.mkdirSync(out, { recursive: true });
for (const [t, f] of Object.entries(towns)) {
  await p.setViewportSize({ width: 60 + f.length * 780, height: 900 });
  await p.setContent(`<style>body{margin:0;padding:24px 30px;background:#fbf7ec;font-family:Loma,'Noto Sans Thai',sans-serif;color:#2a231c}main{display:flex;gap:20px}figure{margin:0;width:760px}h2{margin:0;font-size:27px}p{margin:4px 0 10px;font-size:17px}svg{width:760px;border:2px solid #4a3b28}footer{margin-top:12px;font-size:16px}i{display:inline-block;width:17px;height:17px;margin:0 6px 0 16px;vertical-align:-3px;border:1px solid #3b332b}</style><main>${f.join('')}</main>
    <footer><i style="background:#e2a93b;margin-left:0"></i>สถานที่เข้าได้<i style="background:${COL[REALM_TOWNS[t].homes[0].split('-')[1]][0]}"></i>บ้าน<i style="background:#b99a6a"></i>ของที่มีอยู่แล้ว<i style="background:#d8593f"></i>ต้องปั้นใหม่<i style="background:#24406b"></i>ทางเข้าออก · ทิศเหนืออยู่บน</footer>`);
  await (await p.$('html')).screenshot({ path: path.join(out, t + '.png') });
}
await b.close(); console.log(bad ? bad + ' problems' : 'all plans pass'); process.exit(bad ? 1 : 0);
