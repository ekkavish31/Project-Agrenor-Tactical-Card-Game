// world-r20-test.html: the whole 3D world map without the game round it, to measure how smooth it runs. Saves nothing.
import { makeView, toUnit, toPx } from './view.js';
import { get3d } from '../town3d/fetch3d.js';
import { loadLands, repaint } from './lands.js';

const $ = i => document.getElementById(i), Q = new URLSearchParams(location.search), G = window.WorldGen, json = f => get3d(f, { as: 'json' }), note = (t, k) => { if (!$('loadText')) return; $('loadText').textContent = t; $('load').querySelector('i').style.width = k * 100 + '%' };
const HW = Math.sqrt(3) * 36, center = (c, r) => ({ x: 4 + HW * (c + .5 * (r & 1)) + HW / 2, y: 40 + 54 * r }), SIZE = 92;
async function start() {
  // two maps to compare: the game's own hexes (old) and the lands of the main map v6.9 (new); the other one is made when it is first asked for
  const maps = {}, build = async (kind, canvas) => { const world = G.generate(1), lands = kind === 'new' ? await loadLands() : null, changed = lands ? repaint(world, G, lands, { x0: -20, z0: -20, s: .5 }) : []; return maps[kind] = { kind, world, changed, canvas, v: await makeView({ world, G, canvas, lands, step: note }) } };
  let now = await build(Q.get('land') === 'old' ? 'old' : 'new', $('land')), { v, world } = now;
  const HERO = await json('data/world-r20/hero.json'), frames = await loadFrames(HERO);
  const over = $('over'), g = over.getContext('2d'), stops = [{ ...world.home, name: 'เฟิร์นเวล' }, ...world.towns, ...world.dests], start = center(world.home.c, world.home.r), cam = { ...start, z: 1.9 }, me = { ...start, dir: 'SE', way: [], t: 0 }; let W, H, day = 0, fog = false, stop = 0, dots = [], free = false, tour = false, busy = false;
  const size = () => { W = innerWidth; H = innerHeight; over.width = W * devicePixelRatio; over.height = H * devicePixelRatio; over.style.width = W + 'px'; over.style.height = H + 'px'; v.resize(W, H) }; addEventListener('resize', size); size();
  const known = new Set(), see = () => { const [c, r] = v.land.pick(...toUnit(me.x, me.y)), n = known.size; for (const [a, b] of G.within(c, r, 4)) known.add(a + ',' + b); if (fog && known.size !== n) v.known((c, r) => known.has(c + ',' + r) ? 1 : 0) };
  const show = () => { $('bMap').lastChild.textContent = now.kind === 'new' ? 'ใหม่ (ตาม v6.9)' : 'ในเกมตอนนี้'; $('bWalk').lastChild.textContent = tour ? 'หยุด' : 'เริ่ม'; $('bGo').lastChild.textContent = stops[stop].name; $('bDay').lastChild.textContent = ['กลางวัน', 'เย็น', 'กลางคืน'][day]; $('bFog').lastChild.textContent = fog ? 'เปิด' : 'ปิด'; $('bBlur').lastChild.textContent = v.V.blur ? 'เปิด' : 'ปิด'; $('bQ').lastChild.textContent = v.V.auto ? 'อัตโนมัติ (' + (v.V.step + 1) + ')' : 'ขั้น ' + (v.V.step + 1) + ' จาก ' + v.STEPS.length };
  const setFog = on => { fog = on; v.land.u.open.value = on ? 0 : 1; if (on) { known.add('-'); known.delete('-'); v.known((c, r) => known.has(c + ',' + r) ? 1 : 0, true) } }; setFog(false);
  const roadTo = t => { const [c, r] = v.land.pick(...toUnit(me.x, me.y)), p = G.path(world, { c, r }, t); if (!p || !p.length) return false; me.way = p.map(q => center(q.c, q.r)); dots = me.way.slice(); free = false; return true };
  $('bWalk').onclick = () => { tour = !tour; if (tour) roadTo(world.towns.find(t => t.id === 'thornwatch')); else { me.way = []; dots = [] } show() };
  $('bMap').onclick = async () => { const kind = now.kind === 'new' ? 'old' : 'new', b = $('bMap'); b.disabled = true; b.lastChild.textContent = 'กำลังโหลด'; busy = true; await new Promise(r => setTimeout(r, 60));
    try { if (!maps[kind]) { const c = document.createElement('canvas'); $('land').after(c); await build(kind, c) } const V = v.V; now.canvas.style.display = 'none'; now = maps[kind]; ({ v, world } = now); now.canvas.style.display = 'block'; v.V.blur = V.blur; v.V.auto = V.auto; v.V.step = V.step; size(); setFog(fog); await v.settle(cam) } finally { busy = false; b.disabled = false; show() } };
  $('bGo').onclick = () => { stop = (stop + 1) % stops.length; Object.assign(me, center(stops[stop].c, stops[stop].r), { way: [] }); dots = []; cam.x = me.x; cam.y = me.y; free = false; tour = false; v.jump(); see(); show() };
  $('bDay').onclick = () => { day = (day + 1) % 3; show() }; $('bFog').onclick = () => { setFog(!fog); show() }; $('bBlur').onclick = () => { v.V.blur = !v.V.blur; show() }; $('bQ').onclick = () => { v.setStep((v.V.step + 1) % v.STEPS.length); show() };
  let drag = null; over.onpointerdown = e => { over.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y } }; over.onpointermove = e => { if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (drag.moved ||= Math.hypot(dx, dy) > 5) { free = true; cam.x = drag.cx - dx / cam.z; cam.y = drag.cy - dy / cam.z / Math.sin(v.V.el * Math.PI / 180) * .866 } } else { const h = v.under(e.clientX, e.clientY); v.hover(h, h && G.stepCost(world.tiles[h.c + ',' + h.r]) < Infinity ? 0xffdb80 : 0xff5a40) } };
  over.onpointerup = e => { const d = drag; drag = null; if (d && !d.moved) { const h = v.under(e.clientX, e.clientY); if (h) { tour = false; roadTo(h); show() } } }; over.addEventListener('wheel', e => { e.preventDefault(); cam.z = Math.max(Math.min(W / 15100, H / 11300), Math.min(2.6, cam.z * (e.deltaY < 0 ? 1.12 : .89))) }, { passive: false });
  function paint(c) { const s = frames[me.dir][me.way.length ? 'walk' : 'idle'], f = s[me.way.length ? (me.t * 1000 / 85 | 0) % s.length : 0]; c.save(); c.translate(me.x, me.y); if (f.flip) c.scale(-1, 1); c.drawImage(f.img, -SIZE * HERO.anchor[0], -SIZE * HERO.anchor[1], SIZE, SIZE); c.restore() }
  function step(now, dt, gap) {
    me.t += dt; let go = 95 * dt; while (go > 0 && me.way.length) { const q = me.way[0], dx = q.x - me.x, dy = q.y - me.y, d = Math.hypot(dx, dy); if (d > 1) me.dir = (Math.abs(dy) < d * .12 ? me.dir[0] : dy > 0 ? 'S' : 'N') + (Math.abs(dx) < d * .12 ? me.dir[1] : dx > 0 ? 'E' : 'W'); if (d <= go) { me.x = q.x; me.y = q.y; me.way.shift(); go -= d; if (!me.way.length) { tour = false; show() } } else { me.x += dx / d * go; me.y += dy / d * go; go = 0 } }
    if (!free) { cam.x = me.x; cam.y = me.y } see();
    v.render(now, { cam, dt, night: day === 2 ? 1 : 0, dusk: day === 1 ? 1 : 0, gap });
    v.actors([{ key: 'hero', x: me.x, y: me.y, size: SIZE, paint }]);
    const D = devicePixelRatio; g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); g.fillStyle = '#ffc65a'; for (const q of me.way) { const s = v.spot(q.x, q.y); if (s.on) { g.beginPath(); g.ellipse(s.x, s.y, 4.5 * Math.min(1, s.k), 2.4 * Math.min(1, s.k), 0, 0, 7); g.fill() } }
    g.textAlign = 'center'; g.font = '600 15px "Sarabun","Noto Sans Thai",sans-serif'; g.lineWidth = 4; g.strokeStyle = '#000b'; g.fillStyle = '#fff1d0'; for (const p of stops) { const q = center(p.c, p.r), s = v.spot(q.x, q.y, 3.6); if (s.on) { g.strokeText(p.name, s.x, s.y); g.fillText(p.name, s.x, s.y) } }
  }
  await v.settle(cam, i => note('กำลังวางเมืองและป่า', .75 + Math.min(.24, i / 160))); step(0, .016, 0); show(); $('load').remove();
  let last = 0, n = 0, t0 = 0, worst = 0; const frame = t => { requestAnimationFrame(frame); const gap = t - last; last = t; if (busy) return; step(t, Math.min(.05, gap / 1000), gap); n++; worst = Math.max(worst, gap); if (t - t0 > 1000) { $('fps').textContent = Math.round(n * 1000 / (t - t0)) + ' เฟรม/วินาที'; $('more').textContent = `ช้าสุด ${Math.round(worst)} ms · ${(v.tris / 1e6).toFixed(2)} ล้านสามเหลี่ยม · ${v.calls} ชิ้น · ${v.gpu}`; n = worst = 0; t0 = t; show() } };
  if (Q.get('still') !== '1') requestAnimationFrame(t => { last = t0 = t; requestAnimationFrame(frame) });
  window.WR = { get kind() { return now.kind }, get v() { return v }, changed: now.changed, cam, me, world, center, toPx, step, setFog, day: d => { day = d }, free: f => { free = f } };
}
async function loadFrames(HERO) {
  const imgs = new Map(), get = src => { if (!imgs.has(src)) imgs.set(src, new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(src)); i.src = src })); return imgs.get(src) }, out = {};
  for (const [d, p] of Object.entries(HERO.dirs)) { out[d] = {}; for (const k of ['idle', 'walk']) out[d][k] = await Promise.all(p[k].map(async ([src, flip]) => ({ img: await get(src), flip }))) } return out;
}
start().catch(e => { console.error(e); $('loadText').textContent = 'โหลดแผนที่ไม่สำเร็จ ลองโหลดหน้าใหม่อีกครั้ง' });
