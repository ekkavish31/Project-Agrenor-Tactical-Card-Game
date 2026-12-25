/* v98.1574 · perf-check.html: opens the real game pages one after another, measures each and writes the report (js/perf-advice.js).
   Per scene: open (timed) → let it settle → stand still → walk and turn the camera → what it holds in memory. A 3D scene that stays under 30 fps on the first
   town is measured once more in the town page's light quality (?quality=low), so the report can say whether a lighter setting would be enough.
   ?run=quick | full starts at once · the last 5 reports stay in localStorage 'projectA.perfReports' (js/settings.js reads them). */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), A = window.PerfAdvice, D = window.BenchDrive, V = window.GAME_VERSION?.v || '', KEY = 'projectA.perfReports', Q = new URLSearchParams(location.search);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const SETTLE = 3500, STILL = 4000, MOVE = +Q.get('move') || 9000, OPEN_MAX = 120000;
  const town = (id, name) => ({ id: 'town-' + id, name, kind: 'town', url: 'village-3d.html?bench=1' + (id === 'fernvale' ? '' : '&town=' + id) });
  const battle = (id, name, q) => ({ id: 'battle-' + id, name, kind: 'battle', url: 'battle-field.html?battle=1&embed=1&noflee=1&imm=1&r=7&seed=4100&m=wolf&ms=wolf*3,slime*3,bandit*3&party=kier:60:60:charge:3:0,luna:50:50:charge:3:0&title=' + encodeURIComponent('ตรวจประสิทธิภาพ') + q + (Q.get('look') ? '&look=' + Q.get('look') : '') });
  const FERN = town('fernvale', 'เฟิร์นเวล'), WORLD = { id: 'world', name: 'แผนที่โลก', kind: 'world', url: 'world-map.html?bench=1' };
  const PLAN = {
    quick: [FERN, town('lakenhold', 'นครหลวงชอราซา'), battle('grass', 'สนามรบทุ่งหญ้า', '&biome=grass'), battle('pass', 'สนามรบช่องเขา', '&scene=convoyPass'), WORLD],
    full: [FERN, ...[['thornwatch', 'ธอร์นวอตช์'], ['willowshore', 'วิลโลว์ชอร์'], ['brookmere', 'บรู๊คเมียร์'], ['vinehollow', 'ไวน์ฮอลโลว์'], ['lakenhold', 'นครหลวงชอราซา'], ['northgate', 'ด่านเมียร์นูล'], ['deepcairn', 'ดีปแคร์น'], ['haven', 'ท่าเรือฟาลเฟรน'], ['nirasa', 'นครเนียราซา'], ['nolasa', 'นครโนลาซา'], ['palasa', 'นครฟาลาซา'], ['nulasa', 'นครนูลาซา'], ['talmir', 'ป้อมทาลมีร์'], ['logham', 'บ้านรอยขวาน'], ['raftham', 'บ้านแพสองฝั่ง']].map(t => town(...t)),
      ...[['grass', 'ทุ่งหญ้า'], ['forest', 'ป่า'], ['snow', 'หิมะ'], ['sand', 'ทราย'], ['swamp', 'หนองน้ำ']].map(([b, n]) => battle(b, 'สนามรบ' + n, '&biome=' + b)), battle('pass', 'สนามรบช่องเขา', '&scene=convoyPass'), battle('festival', 'สนามรบงานเทศกาล', '&scene=festivalRaid'), WORLD]
  };
  let frame = null, stopped = false, report = null;

  /* ---------- one scene ---------- */
  function open(sc, extra = '') {
    return new Promise((ok, no) => {
      const f = document.createElement('iframe'), t0 = performance.now(); let battleReady = false, timer = 0; frame = f;
      const msg = e => { if (e.source === f.contentWindow && e.data?.type === 'agrenor-battle-ready') battleReady = true };
      const end = (fn, x) => { clearInterval(timer); removeEventListener('message', msg); fn(x) };
      addEventListener('message', msg); f.src = sc.url + extra + '&v=' + V; $('stage').append(f);
      timer = setInterval(() => {
        let w, up = false; try { w = f.contentWindow; if (stopped) return end(no, Error('หยุดกลางคัน'));
          if (sc.kind === 'town') { if (/village-town/.test(w.location.pathname)) return end(no, Error('เปิดเมือง 3D ไม่ได้ เกมถอยไปใช้ 2D')); up = !!w.__townDrawnAt }
          else if (sc.kind === 'battle') up = battleReady && (!w.FieldR18 || w.FieldR18.ready); else up = !!w.WorldMap;
          if (battleReady && w.FieldR18?.failed) return end(no, Error('สนามรบ 3D เปิดไม่ขึ้น เกมใช้ 2D แทน')) } catch (e) { }
        const ms = performance.now() - t0; if (up) end(ok, { w, load: ms / 1000 }); else if (ms > OPEN_MAX) end(no, Error('ไม่เสร็จใน ' + OPEN_MAX / 1000 + ' วินาที'));
      }, 50);
    });
  }
  const close = async () => { frame?.remove(); frame = null; await wait(600) };   // the browser frees the scene's graphics memory once its frame is gone
  async function still(w) { w.BenchMeter.start(); await wait(STILL); return w.BenchMeter.stop() }
  async function moving(w, sc) {
    if (sc.kind === 'battle') w.TownBattle?.dev?.auto(true);   // the fight's own Auto: people walking, spells and hits are part of the cost
    const M = w.BenchMeter, t0 = performance.now(); let last = t0, leg = -1, go = true;
    M.start();
    const loop = t => { if (!go) return; const s = Math.max(0, t - t0) / 1000, dt = Math.min(.1, Math.max(0, t - last) / 1000); last = t; try { D.sway(w, s, dt); if (sc.kind === 'town' && Math.floor(s / 3) !== leg) { leg = Math.floor(s / 3); D.walkOn(w, leg) } } catch (e) { console.warn('[perf-check]', e) } requestAnimationFrame(loop) };
    requestAnimationFrame(loop); await wait(sc.kind === 'battle' ? MOVE * 1.6 : MOVE); go = false; const r = M.stop(); D.letGo(w); return r;
  }
  /* a picture that many models share is asked for again and again but downloaded once: count each address once */
  function files(w) { const size = new Map(); let net = 0; for (const e of w.performance.getEntriesByType('resource')) { size.set(e.name, Math.max(size.get(e.name) || 0, e.encodedBodySize || 0)); net += e.transferSize || 0 } return { mb: [...size.values()].reduce((a, b) => a + b, 0) / A.fmt.MB, netMb: net / A.fmt.MB, files: size.size } }
  const slim = ({ dts, ...r }) => r;
  async function measure(sc, step) {
    const o = { id: sc.id, name: sc.name, kind: sc.kind, ok: false };
    try {
      step('กำลังเปิดฉาก'); const { w, load } = await open(sc); o.load = load; Object.assign(o, files(w)); step('รอให้ฉากนิ่ง'); await wait(SETTLE);
      if (sc.kind !== 'battle') { step('วัดตอนยืนนิ่ง'); o.still = slim(await still(w)) }
      step(sc.kind === 'battle' ? 'วัดตอนต่อสู้' : 'วัดตอนเดินและหมุนกล้อง'); const m = await moving(w, sc); o.hz = refresh(m.dts); o.move = slim(m);
      o.mem = w.BenchMeter.memory(); o.is3d = D.is3d(w); try { o.heap = performance.memory?.usedJSHeapSize } catch (e) { }
      if (o.mem.lost) throw Error('การ์ดจอหลุดระหว่างวัด หน่วยความจำอาจไม่พอ'); if (!m.frames) throw Error('ฉากไม่วาดเฟรมเลย');
      if (stopped) throw Error('หยุดกลางคัน'); o.ok = true;
    } catch (e) { o.err = e.message }
    await close(); return o;
  }
  /* the screen's own rhythm: the shortest frame the browser keeps giving */
  function refresh(dts) { if (dts.length < 30) return 60; const s = [...dts].sort((a, b) => a - b), hz = 1000 / s[Math.floor(s.length * .1)]; return [60, 75, 90, 100, 120, 144, 165, 240].reduce((b, x) => Math.abs(x - hz) < Math.abs(b - hz) ? x : b, 60) }
  function gpuName() { try { const gl = document.createElement('canvas').getContext('webgl2'), x = gl.getExtension('WEBGL_debug_renderer_info'), n = gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER); gl.getExtension('WEBGL_lose_context')?.loseContext(); return n } catch (e) { return '' } }
  const browser = () => { const u = navigator.userAgent, m = u.match(/(Edg|OPR|Firefox|Chrome|Version)\/([\d]+)/g)?.pop() || u.slice(0, 40); return m.replace('Edg/', 'Edge ').replace('OPR/', 'Opera ').replace('Version/', 'Safari ').replace('/', ' ') };

  /* ---------- the whole run ---------- */
  async function run(mode) {
    const list = PLAN[mode].filter(s => !Q.get('only') || Q.get('only').split(',').includes(s.id)); stopped = false; $('home').hidden = true; $('run').hidden = false; report = null;
    const R = { v: V, at: Date.now(), mode, gpu: A.gpu(gpuName()), screen: { w: innerWidth, h: innerHeight, dpr: +devicePixelRatio.toFixed(2), hz: 60 }, cores: navigator.hardwareConcurrency, ram: navigator.deviceMemory, browser: browser(), scenes: [] };
    for (const [i, sc] of list.entries()) {
      const step = t => { $('runName').textContent = sc.name + ' ' + (i + 1) + '/' + list.length; $('runStep').textContent = t; $('runBar').style.width = (i / list.length * 100) + '%' };
      const o = await measure(sc, step); if (stopped) break; R.scenes.push(o); if (o.hz) R.screen.hz = Math.max(R.screen.hz, o.hz);
      if (sc === FERN && o.ok && !R.gpu.soft && A.level(o.move) === 'bad') { step('ลองแบบเบา'); try { const { w } = await open(sc, '&quality=low'); await wait(SETTLE); o.lite = slim(await moving(w, sc)) } catch (e) { } await close() }
    }
    await close(); $('run').hidden = true; $('home').hidden = false; if (!R.scenes.length) return;
    report = R; keep(R); show(R); console.log(A.text(R));
  }
  const past = () => { try { return JSON.parse(window.__AG_REAL.get(KEY) || '[]') } catch (e) { return [] } };
  function keep(R) { try { window.__AG_REAL.set(KEY, JSON.stringify([R, ...past()].slice(0, 5))) } catch (e) { console.warn('[perf-check] report not kept', e) } }

  /* ---------- the report ---------- */
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e };
  function show(R) {
    const J = A.judge(R), F = A.fmt, box = $('result'); box.replaceChildren(); box.hidden = false; $('copy').hidden = false; $('intro').hidden = true; $('copy').textContent = 'คัดลอกผล';
    const v = el('div', 'verdict ' + J.level); v.append(el('b', '', J.title), el('p', '', J.text)); box.append(v);
    if (J.tips.length) { const u = el('ul', 'tips'); for (const t of J.tips) u.append(el('li', '', t)); box.append(el('h2', '', 'คำแนะนำ'), u) }
    const t = el('table'), head = el('tr'); for (const h of ['ฉาก', 'ผล', 'fps เฉลี่ย', 'fps แย่สุด 1%', 'การ์ดจอ/เฟรม', 'ซีพียู/เฟรม', 'สามเหลี่ยม', 'draw call', 'texture', 'เปิดฉาก']) head.append(el('th', '', h)); t.append(head);
    for (const s of R.scenes) {
      const r = el('tr'), nm = el('td', '', s.name); nm.append(el('small', '', s.ok ? s.is3d ? '3D' : 'ยังเป็น 2D' : s.err)); r.append(nm);
      if (s.ok) { const m = s.move, lv = A.level(m), c = el('td'); c.append(el('span', 'lv ' + lv, A.WORD[lv])); r.append(c, ...[F.n0(m.fps), F.n0(m.low1), F.gpu(m), F.n1(m.cpu) + ' ms', F.tris(m.tris), F.n0(m.calls), F.n0(s.mem.tex / F.MB) + ' MB', F.n1(s.load) + ' วิ'].map(x => el('td', '', x))) }
      else { const c = el('td'); c.colSpan = 9; c.append(el('span', 'lv bad', 'เปิดไม่สำเร็จ')); r.append(c) }
      t.append(r);
    }
    const w = el('div', 'wide'); w.append(t); box.append(el('h2', '', 'ตัวเลขแต่ละฉาก (ตอนเดินและหมุนกล้อง)'), w,
      el('p', 'machine', R.gpu.name + ' · จอ ' + R.screen.w + '×' + R.screen.h + ' ที่ ' + R.screen.hz + ' Hz · ' + R.browser + ' · ' + R.v + ' · ' + new Date(R.at).toLocaleString('th-TH')), el('h2', '', 'ตรวจอีกครั้ง'), $('modes'));
    scrollTo(0, 0);
  }
  $('modes').onclick = e => { const b = e.target.closest('[data-mode]'); if (b) run(b.dataset.mode) };
  $('stop').onclick = () => { stopped = true; $('runStep').textContent = 'กำลังหยุด' };
  $('back').onclick = () => { location.href = 'index.html' };
  $('copy').onclick = async () => { try { await navigator.clipboard.writeText(A.text(report)); $('copy').textContent = 'คัดลอกแล้ว' } catch (e) { $('copy').textContent = 'คัดลอกไม่ได้ ลองอีกครั้ง' } };
  window.PerfCheck = { run, report: () => report, text: () => A.text(report), PLAN };
  if (PLAN[Q.get('run')]) run(Q.get('run')); else if (Q.has('last') && past()[0]) show(report = past()[0]);
})();
