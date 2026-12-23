/* v98.1572 · what the numbers of the 3D performance check mean, in plain Thai: a verdict per scene, one for the whole game, and what to do.
   No DOM in here (perf-check.html, js/auto-test.js and tools/test-perf-check.cjs share it).
     PerfAdvice.gpu(rendererName) → { name, soft, weak }     PerfAdvice.level(sample) → 'good' | 'ok' | 'bad'
     PerfAdvice.limit(sample) → 'gpu' | 'cpu' | null         PerfAdvice.judge(report) → { level, title, text, tips: [] }     PerfAdvice.text(report) → the copyable report */
(function (root) {
  'use strict';
  const GOOD = 50, LOW = 30, PLAY = 30, FAIL = 20, BUSY = 14;   // fps · fps of the worst 1 % · fps · fps · ms of a frame's 16.7
  const TEX_HEAVY = 1500, MB = 1048576, LINE = 50;              // MB of pictures on the graphics card · bytes · Mbit/s of a common home line
  function gpu(name) {
    name = String(name || ''); const soft = !name || /swiftshader|llvmpipe|software|basic render/i.test(name);
    const weak = !soft && /intel/i.test(name) && !/\barc\b/i.test(name) || /radeon\(?(tm)?\)? (vega \d+ )?graphics/i.test(name);
    return { name: name.replace(/^ANGLE \((.*)\)$/, '$1').replace(/^[^,]*, (?=.*,)/, '').replace(/ \(0x[0-9a-f]+\)/ig, '').replace(/ (Direct3D|vs_|ps_|D3D|OpenGL Engine).*$|,.*$/i, '') || 'ไม่พบ WebGL', soft, weak };
  }
  const level = s => !s || !s.frames ? 'bad' : s.fps >= GOOD && s.low1 >= LOW ? 'good' : s.fps >= PLAY ? 'ok' : 'bad';
  const limit = s => !s ? null : s.gpu != null && s.gpu > BUSY && s.gpu >= s.cpu ? 'gpu' : s.cpu > BUSY ? 'cpu' : null;
  const WORD = { good: 'ลื่น', ok: 'เล่นได้', bad: 'กระตุก' };
  const n0 = x => Math.round(x).toLocaleString('en-US'), n1 = x => (Math.round(x * 10) / 10).toFixed(1);
  const tris = x => x >= 1e6 ? n1(x / 1e6) + ' ล้าน' : x >= 1000 ? n0(x / 1000) + ' พัน' : n0(x);
  const firstLoad = mb => mb * 8 / LINE;   // seconds to download that much on such a line

  function judge(R) {
    const S = R.scenes.filter(s => s.ok && s.move && !s.move.hidden), tips = [], broke = R.scenes.filter(s => !s.ok), G = R.gpu;
    if (G.soft) return { level: 'none', title: 'ยังสรุปไม่ได้: เบราว์เซอร์ไม่ได้ใช้การ์ดจอ', text: 'ภาพ 3D ถูกคำนวณด้วยซีพียูล้วน ตัวเลขรอบนี้จึงไม่ใช่ความเร็วจริงของเครื่อง',
      tips: ['เปิด "ใช้การเร่งกราฟิกเมื่อพร้อมใช้งาน" ในตั้งค่าเบราว์เซอร์ หมวดระบบ แล้วเปิดเบราว์เซอร์ใหม่และตรวจอีกครั้ง', 'ถ้าเปิดอยู่แล้ว ให้อัปเดตไดรเวอร์การ์ดจอ'] };
    if (!S.length) return { level: 'none', title: 'ยังไม่มีตัวเลขที่ใช้ได้', text: broke.length ? 'เปิดฉากไม่สำเร็จ: ' + broke.map(s => s.name).join(' · ') : 'แท็บถูกซ่อนระหว่างวัด', tips: ['ตรวจอีกครั้งโดยเปิดแท็บนี้ค้างไว้จนจบ'] };
    const slow = [...S].sort((a, b) => a.move.fps - b.move.fps)[0], f = slow.move.fps, bad = S.filter(s => level(s.move) === 'bad'), good = S.every(s => level(s.move) === 'good');
    const lv = broke.length ? 'bad' : good ? 'good' : f >= PLAY ? 'ok' : 'bad';
    const title = broke.length ? 'มีฉากที่เปิดไม่สำเร็จ' : good ? 'เครื่องนี้เล่นบนเว็บได้ลื่น' : f >= PLAY ? 'เครื่องนี้เล่นบนเว็บได้ แต่ยังไม่ลื่นทุกฉาก' : f >= FAIL ? 'เครื่องนี้พอเล่นได้ แต่กระตุก ต้องลดงานภาพ' : 'เครื่องนี้ยังเล่นฉากที่หนักที่สุดไม่ไหว';
    const text = 'ฉากที่หนักที่สุดคือ' + slow.name + ' เฉลี่ย ' + n0(f) + ' fps ช่วงแย่สุด 1% อยู่ที่ ' + n0(slow.move.low1) + ' fps' + (broke.length ? ' · เปิดไม่ได้: ' + broke.map(s => s.name).join(' · ') : '');
    const lim = limit(slow.move);
    if (!good && G.weak) tips.push('เบราว์เซอร์ใช้การ์ดจอออนบอร์ด (' + G.name.split(',').slice(0, 2).join(',').trim() + ') ถ้าเครื่องมีการ์ดจอแยก: Windows → การตั้งค่า → ระบบ → จอแสดงผล → กราฟิก → เลือกเบราว์เซอร์ → ประสิทธิภาพสูง แล้วตรวจใหม่');
    if (!good && lim === 'gpu') tips.push('คอขวดคือการ์ดจอ (' + n1(slow.move.gpu) + ' ms ต่อเฟรม งบ 16.7) ลดได้ด้วยหน้าต่างเกมที่เล็กลง ส่วนฝั่งเกมต้องลดสามเหลี่ยม เงา และเลนส์เบลอ · ย้ายออกจากเว็บไปเป็นโปรแกรมน่าจะไม่ช่วยมาก');
    if (!good && lim === 'cpu') tips.push('คอขวดคือซีพียู (' + n1(slow.move.cpu) + ' ms ต่อเฟรม งบ 16.7) ฝั่งเกมต้องลดจำนวนคำสั่งวาด (' + n0(slow.move.calls) + ' ต่อเฟรม) และโค้ดที่ทำทุกเฟรม');
    if (slow.lite && !good) tips.push('แบบเบา (ไม่มีเงา ใบไม้น้อยลง) ใน' + slow.name + 'ได้ ' + n0(slow.lite.fps) + ' fps เทียบกับแบบเต็ม ' + n0(f) + (slow.lite.fps >= PLAY && f < PLAY ? ' จึงควรทำตัวเลือกคุณภาพภาพในตั้งค่า' : ''));
    if (good && slow.move.gpu != null) tips.push(slow.move.gpu < 8 ? 'การ์ดจอยังเหลือแรงอีกมาก (ใช้ ' + n1(slow.move.gpu) + ' จาก 16.7 ms ต่อเฟรม)' : 'การ์ดจอใช้ไป ' + n1(slow.move.gpu) + ' จาก 16.7 ms ต่อเฟรม เพิ่มของในฉากได้อีกไม่มาก');
    const hitch = S.filter(s => s.move.worst > 150 && level(s.move) !== 'bad'); if (hitch.length) tips.push('มีจังหวะสะดุดยาวใน ' + hitch.map(s => s.name + ' (' + n0(s.move.worst) + ' ms)').join(' · '));
    const tex = [...S].sort((a, b) => b.mem.tex - a.mem.tex)[0]; if (tex.mem.tex / MB > TEX_HEAVY) tips.push('ภาพพื้นผิวใน' + tex.name + 'ใช้หน่วยความจำการ์ดจอราว ' + n0(tex.mem.tex / MB) + ' MB การ์ดจอ 2 GB อาจไม่พอ ควรย่อหรือบีบอัด texture');
    const big = [...S].sort((a, b) => b.mb - a.mb)[0]; if (big.mb > 40) tips.push('เข้า' + big.name + 'ครั้งแรกต้องโหลดราว ' + n0(big.mb) + ' MB (เน็ต ' + LINE + ' Mbps ใช้ประมาณ ' + n0(firstLoad(big.mb)) + ' วินาที) ครั้งต่อไปอ่านจากเครื่อง');
    const flat = S.filter(s => !s.is3d); if (flat.length) tips.push('เวอร์ชันนี้ยังเป็นภาพ 2D: ' + flat.map(s => s.name).join(' · ') + ' ถ้าเปลี่ยนเป็น 3D แล้วต้องตรวจใหม่');
    if (R.scenes.some(s => s.move?.hidden)) tips.push('บางฉากวัดตอนแท็บถูกซ่อน จึงไม่ถูกนับ ถ้าอยากได้ครบให้ตรวจอีกครั้ง');
    return { level: lv, title, text, tips };
  }
  const GPUMS = s => s.gpu == null ? 'วัดไม่ได้' : n1(s.gpu) + ' ms';
  function text(R) {
    const J = judge(R), L = ['== ตรวจประสิทธิภาพ 3D · ' + R.v + ' · ' + new Date(R.at).toLocaleString('th-TH') + ' ==', J.title, J.text, '',
      'การ์ดจอ: ' + R.gpu.name, 'จอ: ' + R.screen.w + '×' + R.screen.h + ' · อัตราพิกเซล ' + R.screen.dpr + ' · รีเฟรช ~' + R.screen.hz + ' Hz', 'เครื่อง: ' + (R.cores || '?') + ' คอร์ · RAM ~' + (R.ram || '?') + ' GB · ' + R.browser, ''];
    for (const s of R.scenes) {
      if (!s.ok) { L.push(s.name + ': เปิดไม่สำเร็จ (' + s.err + ')', ''); continue } const m = s.move;
      L.push(s.name + (s.is3d ? ' [3D]' : ' [2D]') + ': ' + WORD[level(m)] + (m.hidden ? ' (แท็บถูกซ่อน ใช้ตัวเลขไม่ได้)' : ''),
        '  ขยับกล้อง: เฉลี่ย ' + n1(m.fps) + ' fps · แย่สุด 1% ' + n1(m.low1) + ' fps · เฟรมช้าสุด ' + n0(m.worst) + ' ms · เฟรมเกิน 50 ms ' + m.slow + '/' + m.frames,
        ...(s.still ? ['  ยืนนิ่ง: เฉลี่ย ' + n1(s.still.fps) + ' fps · แย่สุด 1% ' + n1(s.still.low1) + ' fps'] : []),
        '  ต่อเฟรม: ซีพียู ' + n1(m.cpu) + ' ms · การ์ดจอ ' + GPUMS(m) + ' · สามเหลี่ยม ' + tris(m.tris) + ' · draw call ' + n0(m.calls),
        '  หน่วยความจำการ์ดจอ (ประมาณ): texture ' + n0(s.mem.tex / MB) + ' MB · โมเดล ' + n0(s.mem.buf / MB) + ' MB · บัฟเฟอร์ภาพ ' + n0(s.mem.rt / MB) + ' MB' + (s.heap ? ' · JS ' + n0(s.heap / MB) + ' MB' : ''),
        '  เปิดฉาก ' + n1(s.load) + ' วินาที · ไฟล์ ' + n0(s.mb) + ' MB (' + s.files + ' ไฟล์ โหลดจากเน็ตรอบนี้ ' + n0(s.netMb) + ' MB)', ...(s.lite ? ['  แบบเบา: เฉลี่ย ' + n1(s.lite.fps) + ' fps · แย่สุด 1% ' + n1(s.lite.low1) + ' fps'] : []), ...(s.note ? ['  ' + s.note] : []), '');
    }
    if (J.tips.length) L.push('คำแนะนำ', ...J.tips.map(t => '- ' + t));
    return L.join('\n');
  }
  root.PerfAdvice = { gpu, level, limit, judge, text, WORD, fmt: { n0, n1, tris, gpu: GPUMS, MB } };
  if (typeof module !== 'undefined') module.exports = root.PerfAdvice;
})(typeof globalThis !== 'undefined' ? globalThis : this);
