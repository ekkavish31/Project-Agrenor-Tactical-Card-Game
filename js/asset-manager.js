/* v98.260 · 📋 Asset Manager — replaces the old "Illust" tab and the "จัดการตัว / วัตถุ | คลังไฟล์ | ภาพที่เลิกใช้" selector.
   One table of EVERY picture file in the game: thumbnail · file · where it is used (plain Thai) · status.
   "where" = the Asset Studio slot (if any, from the manifest) + data/asset-usage.js (made by tools/scan-asset-usage.cjs: pages really opened + code that names the file).
   Select many → delete (uses the studio's deleteByPath, so versions/slots/manifest stay consistent; nothing is final until ⬆ Push). */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pane = $('managerPane'), tabBtn = $('managerTab'); if (!pane || !tabBtn) return;
  const PAGE = 150;
  let q = '', status = 'all', folder = 'all', cat = 'all', sub = 'all', shown = PAGE, picked = new Set(), rows = null;
  let mode = 'tiles'; try { mode = localStorage.getItem('project-a-manager-mode') || 'tiles' } catch (e) { }   /* v98.303 · tiles (default) or the table */

  const twin = p => /\.png$/.test(p) ? p.replace(/\.png$/, '.webp') : /\.webp$/.test(p) ? p.replace(/\.webp$/, '.png') : p;
  /* v98.569 · how big a picture is really drawn on screen compared with its own pixels (samples recorded by js/texel.js in the game pages) */
  const texelLine = p => { try { const T = JSON.parse(localStorage.getItem('projectA.texelStats') || '{}'), e = T[p]; if (!e) return ''; const lvl = e.r > 1.15 ? ['ขยาย · นุ่ม', '#b5462e'] : e.r < .12 ? ['ย่อหนักมาก', '#b5462e'] : e.r < .5 ? ['ย่อ · ปรับให้อัตโนมัติ', '#2f7d4f'] : ['ใกล้ 1:1', '#2f7d4f']; return `<div style="margin:3px 0"><small>🔍 บนจอ ×${e.r.toFixed(2)} (ภาพ ${e.sw}px → จอ ${e.dw}px · ${e.p}) <b style="color:${lvl[1]}">${lvl[0]}</b></small></div>` } catch (x) { return '' } };
  const usageOf = p => { const U = window.ASSET_USAGE || {}, k = p.replace(/^assets\//, ''); return U[k] || U[twin(p).replace(/^assets\//, '')] || [] };

  function build() {
    const MF = typeof M !== 'undefined' ? M : window.ASSET_MANIFEST, list = new Map();
    const paths = new Set(Object.keys(window.ASSET_USAGE || {}).map(k => 'assets/' + k));
    try { if (typeof scanned !== 'undefined' && scanned) for (const p of scanned) paths.add(p) } catch (e) { }
    /* v98.533 · the ONE index of every picture file in the repo (data/image-index.js · tools/build-image-index.cjs): pictures outside assets/ and files the usage scan never saw are listed too */
    const IDX = new Map(); try { for (const it of (window.IMAGE_INDEX?.items || [])) { IDX.set(it[0], it); paths.add(it[0]) } } catch (e) { }
    const slotBy = new Map();
    try { for (const a of MF.assets || []) { if (a.file) slotBy.set(a.file, a); for (const h of a.history || []) if (h.file && !slotBy.has(h.file)) slotBy.set(h.file, { id: a.id, old: true }) } } catch (e) { }
    for (const p of [...paths].sort()) {
      if (/^assets\/(audio|fonts|models|_versions)\//.test(p) && !/\.(png|webp|jpe?g|gif)$/i.test(p)) continue;
      if (!/\.(png|webp|jpe?g|gif|svg)$/i.test(p)) continue;
      const u = usageOf(p), real = u.filter(x => x.startsWith('เห็นโหลดจริง')), code = u.filter(x => x.startsWith('เขียนไว้ใน')), guess = u.filter(x => x.startsWith('อาจใช้'));
      const slot = slotBy.get(p) || slotBy.get(twin(p));
      const keep = (window.ASSET_KEEP || []).find(k => p.startsWith(k.prefix));
      let st = real.length ? 'real' : code.length ? 'code' : guess.length ? 'guess' : 'none';
      if (/^assets\/_versions\//.test(p) || slot?.old) st = st === 'real' || st === 'code' ? st : 'old';
      if (keep && !['real', 'code'].includes(st)) st = 'keep';   /* v98.1352 · creator says keep: art waiting to be wired */
      const ws = [];
      if (keep) ws.push('🔒 เก็บไว้ · รอเชื่อม: ' + keep.why);
      if (slot && !slot.old) { let w = ''; try { w = typeof where === 'function' ? where(slot) : (slot.usedIn || '') } catch (e) { } ws.push('ช่องใน Asset Studio: ' + slot.id + (w ? ' (' + w + ')' : '')) }
      if (slot?.old) ws.push('ภาพเวอร์ชันเก่าของ ' + slot.id);
      ws.push(...real.map(x => x.replace('เห็นโหลดจริงตอน: ', 'เปิดแล้วเห็นโหลดจริงตอน ')), ...code.map(x => x.replace('เขียนไว้ใน: ', 'มีเขียนชื่อไว้ในส่วน ')), ...guess.map(x => x.replace('อาจใช้: ', 'อาจถูกใช้โดย ')));
      if (!ws.length) ws.push(slot ? '' : 'ไม่พบว่ามีส่วนไหนของเกมเรียกใช้');
      const ix = IDX.get(p), cc = ix ? { cat: ix[5], sub: ix[6] } : (window.ImageCatalog ? window.ImageCatalog.categoryOf(p) : { cat: 'other', sub: '' });
      if (!/^(assets|docs|archive|_archive|dev|tools|art-production)\//.test(p) && !ix) { }
      if (ix && st === 'none' && ix[9]) { st = ix[9] === 2 ? 'code' : 'guess'; ws.push(ix[10] ? ix[10] : ix[9] === 2 ? 'มีพาธ/ชื่อไฟล์นี้เขียนอยู่ในโค้ด (ตรวจโดยดัชนีรูป)' : 'มีโฟลเดอร์นี้เขียนอยู่ในโค้ด — ชื่อไฟล์อาจถูกประกอบตอนรัน') }
      if (cc.cat === 'archive' || cc.cat === 'lore') { if (st === 'none') st = cc.cat === 'archive' ? 'old' : 'none' }
      list.set(p, { p, st, where: ws.filter(Boolean), folder: p.split('/').slice(0, 2).join('/'), cat: cc.cat, sub: cc.sub || '', bytes: ix ? ix[1] : 0, w: ix ? ix[2] : 0, h: ix ? ix[3] : 0, dup: ix ? ix[8] : 0, hash: ix ? ix[4] : '', slot: ix ? ix[7] : (slot && !slot.old ? slot.id : '') });
    }
    /* v98.1352 · duplicates (byte-identical files, same hash): a copy is SAFE TO DELETE when nothing uses it AND another copy of the same picture is in use (or it is not the first of an all-unused group) */
    const rowsAll = [...list.values()], grp = new Map(); for (const r of rowsAll) if (r.hash && r.dup) (grp.get(r.hash) || grp.set(r.hash, []).get(r.hash)).push(r);
    const usedSt = r => r.st === 'real' || r.st === 'code';
    for (const g of grp.values()) { g.sort((a, b) => a.p.localeCompare(b.p)); const used = g.filter(usedSt); for (const r of g) { r.copies = g.filter(x => x !== r).map(x => x.p); r.copiesUsed = used.filter(x => x !== r).map(x => x.p); r.dupSafe = !usedSt(r) && r.st !== 'keep' && (used.length > 0 || (r.st !== 'guess' && r !== g[0])) } }
    return rowsAll;
  }
  const LABEL = { real: ['ใช้อยู่ (เห็นจริง)', '#2f7d3a'], code: ['ใช้อยู่ (พบในโค้ด)', '#4b7a3a'], guess: ['อาจใช้', '#b0701a'], keep: ['เก็บไว้ · รอเชื่อม', '#2a6fb0'], old: ['เวอร์ชันเก่า', '#8a7a52'], none: ['ไม่พบการใช้', '#a8402f'] };
  const view = () => { const L = viewRaw(); return status === 'dup' || status === 'dupdel' ? L.slice().sort((a, b) => (a.hash || '').localeCompare(b.hash || '') || a.p.localeCompare(b.p)) : L };
  const viewRaw = () => rows.filter(r => (status === 'all' || (status === 'dup' ? !!r.dup : status === 'dupdel' ? !!r.dupSafe : status === 'unused' ? ['none', 'old'].includes(r.st) : r.st === status || (status === 'used' && ['real', 'code'].includes(r.st)))) && (folder === 'all' || r.folder === folder) && (cat === 'all' || r.cat === cat) && (sub === 'all' || r.sub === sub) && (!q || (r.p + ' ' + r.where.join(' ')).toLowerCase().includes(q)));

  function draw() {
    if (!rows) rows = build();
    const all = rows, v = view(), cnt = k => all.filter(r => k === 'all' ? true : k === 'dup' ? !!r.dup : k === 'dupdel' ? !!r.dupSafe : k === 'used' ? ['real', 'code'].includes(r.st) : k === 'unused' ? ['none', 'old'].includes(r.st) : r.st === k).length;
    const folders = [...new Set(all.map(r => r.folder))].sort();
    const chip = (k, n) => `<button class="mg-chip ${status === k ? 'on' : ''}" data-st="${k}">${n} <small>${cnt(k)}</small></button>`;
    const pageRows = v.slice(0, shown), isUsed = r => ['real', 'code'].includes(r.st), kindOf = r => isUsed(r) ? 'used' : r.st === 'guess' || r.st === 'keep' ? 'guess' : 'unused';
    const tiles = `<div class="mg-grid">${pageRows.map(r => `<div class="mg-tile ${kindOf(r)} ${picked.has(r.p) ? 'on' : ''}" data-p="${esc(r.p)}"><input type="checkbox" ${picked.has(r.p) ? 'checked' : ''}><div class="mg-th"><img data-p="${esc(r.p)}" alt=""></div><div class="mg-nm">${esc(r.p.split('/').pop())}${r.dup ? '<span class="mg-dup" title="เนื้อหาเหมือนไฟล์อื่น '+r.dup+(r.dupSafe ? ' · สำเนานี้ไม่มีใครใช้ ลบได้' : '')+'" style="'+(r.dupSafe ? 'background:#2f7d3a' : '')+'">'+(r.dupSafe ? 'ซ้ำ·ลบได้' : 'ซ้ำ')+'</span>' : ''}</div></div>`).join('')}</div>`;
    const table = `<table class="mg-table"><thead><tr><th></th><th>ภาพ</th><th>ไฟล์</th><th>ใช้ที่ไหน</th><th>สถานะ</th></tr></thead><tbody>${v.slice(0, shown).map(r => `<tr data-p="${esc(r.p)}" class="${picked.has(r.p) ? 'on' : ''}"><td><input type="checkbox" ${picked.has(r.p) ? 'checked' : ''}></td><td><div class="mg-th"><img data-p="${esc(r.p)}" alt=""></div></td><td class="mg-path">${esc(r.p.replace(/^assets\//, ''))}</td><td class="mg-w">${r.where.map(esc).join('<br>')}</td><td><span class="mg-badge" style="background:${LABEL[r.st][1]}">${LABEL[r.st][0]}</span></td></tr>`).join('')}</tbody></table>`;
    pane.innerHTML = `<style>
 #managerPane{padding:10px 16px 60px;font-size:13px}.mg-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:8px;position:sticky;top:0;background:var(--panel);padding:6px 0;z-index:2}
 .mg-chip{border:1px solid var(--line);background:var(--panel);border-radius:14px;padding:4px 11px;cursor:pointer}.mg-chip.on{background:#c9a45a;color:#1d1608}.mg-chip small{opacity:.7}
 .mg-table{border-collapse:collapse;width:100%}.mg-table th{text-align:left;font-size:12px;color:var(--muted);border-bottom:1px solid var(--line);padding:4px 6px;position:sticky;top:46px;background:var(--panel)}
 .mg-table td{border-bottom:1px solid var(--line);padding:5px 6px;vertical-align:middle}.mg-table tr.on{background:#c9a45a22}.mg-th{width:64px;height:64px;background:repeating-conic-gradient(#e6e1d2 0 25%,#f4f1e8 0 50%) 0 0/12px 12px;display:flex;align-items:center;justify-content:center;border-radius:6px;overflow:hidden}
 .mg-th img{max-width:100%;max-height:100%}.mg-path{font-family:ui-monospace,monospace;font-size:11.5px;word-break:break-all}.mg-w{line-height:1.45}.mg-badge{display:inline-block;border-radius:10px;padding:1px 8px;color:#fff;font-size:11.5px;white-space:nowrap}
 .mg-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:10px}
 .mg-tile{position:relative;border:3px solid #9ccf9a;border-radius:10px;background:#f3faf0;padding:6px 6px 5px;cursor:pointer;text-align:center;transition:transform .08s}.mg-tile:hover{transform:translateY(-2px)}
 .mg-tile.unused{border-color:#b96a6a;background:#faeeee}.mg-tile.guess{border-color:#e0b25a;background:#fbf5e4}.mg-tile.on{outline:3px solid #3a5fa8;outline-offset:1px}
 .mg-tile .mg-th{width:100%;height:92px;margin:0 auto}.mg-tile input{position:absolute;left:6px;top:6px;z-index:1}.mg-nm{font-size:11px;margin-top:4px;word-break:break-all;line-height:1.2;max-height:2.4em;overflow:hidden;color:#3a3326}
 #mgTip{position:fixed;z-index:99999;max-width:360px;background:#2a2418f2;color:#fff3d8;border:1px solid #c9a45a;border-radius:9px;padding:9px 11px;font-size:12.5px;line-height:1.5;pointer-events:none;box-shadow:0 6px 20px #0006;display:none}#mgTip b{color:#ffd98a}#mgTip .tp{font-family:ui-monospace,monospace;font-size:11.5px;word-break:break-all;color:#cfe3c4}
 .mg-key{display:inline-flex;align-items:center;gap:5px;margin-left:6px;font-size:12px}.mg-key i{width:14px;height:14px;border-radius:4px;border:3px solid;display:inline-block}
 .mg-cats{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 8px}.mg-subs{flex-basis:100%;font-size:12.5px;margin-top:2px}.mg-dup{display:inline-block;background:#6a4aa8;color:#fff;border-radius:9px;padding:0 6px;font-size:10.5px;margin-left:3px}
 .mg-del{background:#a8402f;color:#fff;border:0;border-radius:8px;padding:6px 12px;cursor:pointer}.mg-del:disabled{opacity:.4;cursor:default}</style>
 <div class="mg-bar"><input type="search" id="mgQ" placeholder="ค้นหาชื่อไฟล์ หรือคำอธิบายการใช้งาน" value="${esc(q)}" style="min-width:220px">
 <button class="mg-chip ${mode === 'tiles' ? 'on' : ''}" data-mode="tiles">▦ ไทล์</button><button class="mg-chip ${mode === 'table' ? 'on' : ''}" data-mode="table">☰ ตาราง</button><span class="mg-key"><i style="border-color:#9ccf9a;background:#f3faf0"></i>ใช้อยู่ <i style="border-color:#b96a6a;background:#faeeee"></i>ไม่พบการใช้ <i style="border-color:#e0b25a;background:#fbf5e4"></i>อาจใช้</span> ${chip('unused', 'ไม่พบการใช้ / เก่า')}${chip('keep', '🔒 เก็บไว้ · รอเชื่อม')}${chip('guess', 'อาจใช้')}${chip('used', 'ใช้อยู่')}${chip('dup', 'ซ้ำ (เนื้อหาเหมือนกัน)')}${chip('dupdel', 'ซ้ำ · ลบได้')}${chip('all', 'ทั้งหมด')}
 <select id="mgF"><option value="all">ทุกโฟลเดอร์</option>${folders.map(f => `<option ${f === folder ? 'selected' : ''}>${esc(f)}</option>`).join('')}</select>
 <span class="grow" style="flex:1"></span><button id="mgAll">เลือกทั้งหมดที่เห็น (${Math.min(v.length, shown)})</button><button id="mgNone">ล้างที่เลือก</button><button class="mg-del" id="mgDel" ${picked.size ? '' : 'disabled'}>ลบที่เลือก (${picked.size})</button></div>
 <div class="mg-cats">${(() => { const C = window.ImageCatalog; if (!C) return ''; const n = {}; for (const r of all) n[r.cat] = (n[r.cat] || 0) + 1; const subs = {}; for (const r of all) if (cat === 'all' || r.cat === cat) subs[r.sub] = (subs[r.sub] || 0) + 1;
   return `<button class="mg-chip ${cat === 'all' ? 'on' : ''}" data-cat="all">ทุกหมวด <small>${all.length}</small></button>` + C.order().filter(c => n[c]).map(c => `<button class="mg-chip ${cat === c ? 'on' : ''}" data-cat="${c}">${esc(C.label(c))} <small>${n[c]}</small></button>`).join('')
   + (cat !== 'all' && Object.keys(subs).length > 1 ? `<div class="mg-subs"><b>หมวดย่อย:</b> <select id="mgSub"><option value="all">ทั้งหมดในหมวดนี้ (${Object.values(subs).reduce((a, b) => a + b, 0)})</option>${Object.entries(subs).sort((a, b) => b[1] - a[1]).map(([k, c]) => `<option value="${esc(k)}" ${k === sub ? 'selected' : ''}>${esc(k || '(ไม่ระบุ)')} (${c})</option>`).join('')}</select></div>` : '') })()}</div>
 <p class="muted" style="margin:0 0 8px">ไม่พบการใช้ ≠ ลบได้แน่นอนเสมอ: ชื่อไฟล์ที่เกมประกอบเอง (เช่น ตัวละครแต่ละเฟรม) อาจไม่ถูกจับ · รายการ "อาจใช้" ให้ดูภาพก่อนลบ · ลบแล้วต้องกด ⬆ Push ที่แก้ ถึงจะลบบน GitHub · ${v.length} จาก ${all.length} ไฟล์</p>
 ${mode === 'tiles' ? tiles : table}
 ${v.length > shown ? `<p><button id="mgMore">แสดงเพิ่ม (${v.length - shown} ที่เหลือ)</button></p>` : ''}`;
    try { hydrate(pane) } catch (e) { pane.querySelectorAll('img[data-p]').forEach(i => i.src = i.dataset.p) }
    pane.querySelectorAll('.mg-chip[data-st]').forEach(b => b.onclick = () => { status = b.dataset.st; shown = PAGE; draw() });
    pane.querySelectorAll('.mg-chip[data-mode]').forEach(b => b.onclick = () => { mode = b.dataset.mode; try { localStorage.setItem('project-a-manager-mode', mode) } catch (e) { } draw() });
    $('mgQ').oninput = e => { q = e.target.value.trim().toLowerCase(); shown = PAGE; clearTimeout(draw._t); draw._t = setTimeout(() => { draw(); const i = $('mgQ'); i.focus(); i.setSelectionRange(i.value.length, i.value.length) }, 250) };
    $('mgF').onchange = e => { folder = e.target.value; shown = PAGE; draw() };
    pane.querySelectorAll('.mg-chip[data-cat]').forEach(b => b.onclick = () => { cat = b.dataset.cat; sub = 'all'; shown = PAGE; draw() });
    if ($('mgSub')) $('mgSub').onchange = e => { sub = e.target.value; shown = PAGE; draw() };
    $('mgAll').onclick = () => { v.slice(0, shown).forEach(r => picked.add(r.p)); draw() };
    $('mgNone').onclick = () => { picked.clear(); draw() };
    if ($('mgMore')) $('mgMore').onclick = () => { shown += PAGE; draw() };
    /* tiles: click = select · hover = a tooltip with the file, where it is used and the status */
    let tip = document.getElementById('mgTip'); if (!tip) { tip = document.createElement('div'); tip.id = 'mgTip'; document.body.append(tip) } tip.style.display = 'none';
    const bar = () => { $('mgDel').disabled = !picked.size; $('mgDel').textContent = `ลบที่เลือก (${picked.size})` };
    pane.querySelectorAll('.mg-tile').forEach(el => {
      const p = el.dataset.p, r = rows.find(x => x.p === p), cb = el.querySelector('input'), t = () => { picked.has(p) ? picked.delete(p) : picked.add(p); el.classList.toggle('on', picked.has(p)); cb.checked = picked.has(p); bar() };
      cb.onclick = e => { e.stopPropagation(); t() }; el.onclick = t;
      const place = e => { const w = tip.offsetWidth, h = tip.offsetHeight; let x = e.clientX + 16, y = e.clientY + 16; if (x + w > innerWidth - 8) x = e.clientX - w - 12; if (y + h > innerHeight - 8) y = innerHeight - h - 8; tip.style.left = Math.max(8, x) + 'px'; tip.style.top = Math.max(8, y) + 'px' };
      el.onmouseenter = e => { if (!r) return; tip.innerHTML = `<div class="tp">${esc(p)}</div><div style="margin:3px 0"><span class="mg-badge" style="background:${LABEL[r.st][1]}">${LABEL[r.st][0]}</span> <small>โฟลเดอร์ ${esc(r.folder)}</small></div><div style="margin:2px 0"><small>${esc(window.ImageCatalog ? window.ImageCatalog.label(r.cat) : r.cat)}${r.sub ? ' › ' + esc(r.sub) : ''}${r.w ? ' · ' + r.w + '×' + r.h : ''}${r.bytes ? ' · ' + (r.bytes / 1024 | 0) + ' KB' : ''}${r.dup ? ' · <b>ซ้ำกับอีก ' + r.dup + ' ไฟล์</b>' : ''}${r.slot ? ' · slot ' + esc(r.slot) : ''}</small></div><div><b>ใช้ที่ไหน</b><br>${r.where.length ? r.where.map(esc).join('<br>') : 'ไม่พบว่ามีส่วนไหนของเกมเรียกใช้'}</div>${r.copies?.length ? '<div style="margin:4px 0"><b>สำเนาเหมือนกันทุกไบต์</b> ' + (r.dupSafe ? '<span class="mg-badge" style="background:#2f7d3a">ลบสำเนานี้ได้</span>' : '<span class="mg-badge" style="background:#8a7a52">เก็บไว้</span>') + '<br><small>' + r.copies.slice(0, 5).map(c => (r.copiesUsed.includes(c) ? '✔ ใช้อยู่ · ' : '· ') + esc(c)).join('<br>') + (r.copies.length > 5 ? '<br>… อีก ' + (r.copies.length - 5) : '') + '</small></div>' : ''}<small style="opacity:.75">คลิก = เลือก/ยกเลิกเพื่อลบ</small>`; tip.style.display = 'block'; place(e) };
      { const oe = el.onmouseenter; el.onmouseenter = e => { oe(e); const L = texelLine(p); if (L) tip.innerHTML += L } }   /* v98.569 · screen px ÷ picture px, from TexelNorm's samples */
      el.onmousemove = place; el.onmouseleave = () => { tip.style.display = 'none' };
    });
    pane.querySelectorAll('tbody tr').forEach(tr => { const p = tr.dataset.p, cb = tr.querySelector('input'); const t = () => { picked.has(p) ? picked.delete(p) : picked.add(p); tr.classList.toggle('on', picked.has(p)); cb.checked = picked.has(p); $('mgDel').disabled = !picked.size; $('mgDel').textContent = `ลบที่เลือก (${picked.size})` }; cb.onclick = e => { e.stopPropagation(); t() }; tr.onclick = t });
    $('mgDel').onclick = del;
  }
  async function del() {
    const locked = [...picked].filter(p => rows.find(x => x.p === p)?.st === 'keep'); if (locked.length) { alert('🔒 ' + locked.length + ' ไฟล์ในที่เลือกเป็น "เก็บไว้ · รอเชื่อม" (ผู้สร้างสั่งเก็บ) — ไม่ลบให้\nถ้าจะลบจริง ให้แก้รายการใน data/asset-keep.js ก่อน\n\n' + locked.slice(0, 8).join('\n')); return }
    const list = [...picked], risky = list.filter(p => { const r = rows.find(x => x.p === p); return r && ['real', 'code'].includes(r.st) });
    if (!list.length) return;
    if (!confirm(`ลบ ${list.length} ไฟล์?` + (risky.length ? `\n\n⚠ ${risky.length} ไฟล์ในนี้ "ถูกใช้อยู่" (เกมเห็นโหลดจริงหรือมีโค้ดเขียนชื่อไว้) ลบแล้วภาพจะหาย` : '') + '\n\n' + list.slice(0, 15).join('\n') + (list.length > 15 ? '\n…' : '') + '\n\n(ต้องกด “Push ที่แก้” ถึงจะลบบน GitHub)')) return;
    let ok = 0; const fail = [];
    for (const p of list) { try { await deleteByPath(p); ok++; picked.delete(p); rows = rows.filter(r => r.p !== p) } catch (e) { fail.push(p + ' — ' + (e.message || e)) } }
    toast(`ลบแล้ว ${ok} ไฟล์ · รอกด “Push ที่แก้”`); if (fail.length) alert('ลบไม่สำเร็จ:\n' + fail.slice(0, 10).join('\n')); draw();
  }
  function open() { window.scrollTo(0, 0); try { wsFit() } catch (e) { } hideWorkshop(); document.body.classList.add('workshop-open'); try { dimLibTabs() } catch (e) { } rows = null; pane.style.display = 'block'; tabBtn.classList.add('on'); draw() }
  function close() { pane.style.display = 'none'; tabBtn.classList.remove('on') }
  tabBtn.addEventListener('click', () => { if (pane.style.display === 'block') { close(); hideWorkshop(); try { showLibTabs() } catch (e) { } } else open() });
  for (const id of ['workshopTab', 'lineupTab', 'animTab']) $(id)?.addEventListener('click', close, true);
  if (/[?&]tab=(manager|illust|library)/.test(location.search)) setTimeout(open, 600);
})();
