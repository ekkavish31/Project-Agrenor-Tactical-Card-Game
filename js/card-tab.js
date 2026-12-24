/* v98.1619 · Editor › 🃏 การ์ด (card-tab.html). Every card of the game on the paper face (js/card-face.js), as a gallery + one big card + its fields.
   What is edited here: name, type line, element, rarity, the sentence on the card, the picture (place, zoom, own file), a note for the AI. Kept in this browser (js/card-studio.js store) until ⬆ Push.
   What is NOT edited here: the numbers. They are read from the rules (js/flat-battle.js · tactics-decks.js), so a card can never show a number the battle does not use. */
(function () {
  'use strict';
  const S = window.CardStudio, F = window.CardFace, $ = id => document.getElementById(id), esc = v => String(v ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const D = S.data(), RAR = D.rarities, clone = o => JSON.parse(JSON.stringify(o)), LAST = 'card-tab-last-v1';
  let cur = D.cards[localStorage.getItem(LAST)] ? localStorage.getItem(LAST) : D.order.find(i => D.cards[i].family === 'action') || D.order[0], q = '', filter = '', back = false, undo = [], redo = [];
  const card = () => D.cards[cur], fam = () => card().family;

  /* ---------- what is wrong with a card ---------- */
  const noArt = new Set();   // pictures that failed to load
  function problems(c) {
    const P = [], src = c.art?.data || c.art?.src;
    if (!src) P.push('ยังไม่มีภาพ'); else if (noArt.has(src)) P.push('ไฟล์ภาพหาย');
    if (!String(F.text(c)).trim() && !F.extras(c).length) P.push('ยังไม่มีข้อความ');
    if ((c.family === 'action' || c.family === 'consumable') && !F.ruleOf(c)) P.push('ยังไม่มีกติกาในสนามรบ');
    if (c.ref && c.family === 'action' && !window.TacticsDecks.COMBAT[c.ref]) P.push('ไม่มีการ์ดนี้ในเกมแล้ว');
    return P;
  }
  const edited = c => { const s = S.shipped(c.id); if (!s) return true; const k = x => JSON.stringify([x.name, x.type, x.element, x.rarity, x.paperText ?? null, x.notes || '', x.art?.data ? 1 : 0, x.art?.src || '', +x.art?.x || 0, +x.art?.y || 0, x.art?.scale || 1, +x.art?.rot || 0, !!x.art?.flipX, x.art?.fit || '']); return k(s) !== k(c) };
  const FILTERS = [['', 'ทุกใบ'], ['bad', 'ใบที่ต้องแก้'], ['edited', 'ใบที่แก้ในเครื่องนี้'], ['note', 'ใบที่มีโน้ตถึง AI']];
  const pass = c => c.family === fam() && (!q || c.name.toLowerCase().includes(q)) && (!filter || (filter === 'bad' ? problems(c).length : filter === 'edited' ? edited(c) : !!c.notes));

  /* ---------- drawing ---------- */
  const thumb = c => { const p = problems(c)[0]; return F.html(c, { mini: true }) + (p ? `<em>${esc(p)}</em>` : '') };
  function top() {
    const n = {}; for (const id of D.order) { const f = D.cards[id].family; n[f] = (n[f] || 0) + 1 }
    $('fams').innerHTML = Object.entries(S.FAMILIES).map(([k, t]) => `<button data-fam="${k}" class="${k === fam() ? 'on' : ''}">${t}<i>${n[k] || 0}</i></button>`).join('');
    $('filter').innerHTML = FILTERS.map(([k, t]) => `<option value="${k}" ${k === filter ? 'selected' : ''}>${t}</option>`).join('');
    $('undo').disabled = !undo.length; $('redo').disabled = !redo.length;
  }
  function grid() {
    const ids = D.order.filter(id => pass(D.cards[id]));
    $('grid').innerHTML = ids.map(id => `<button data-id="${esc(id)}" class="${id === cur ? 'on' : ''}" aria-label="${esc(D.cards[id].name)}">${thumb(D.cards[id])}</button>`).join('') || '<p>ไม่มีการ์ดที่ตรงกับตัวกรอง</p>';
    F.fit($('grid'));
  }
  function gridOne() { const b = $('grid').querySelector(`[data-id="${CSS.escape(cur)}"]`); if (b) { b.innerHTML = thumb(card()); F.fit(b) } }
  function stage() {
    const c = card();
    $('big').innerHTML = back ? F.back() : F.html(c); $('hand').innerHTML = F.html(c, { mini: true });
    $('cmpLabel').textContent = back ? 'หน้าการ์ด' : 'หลังการ์ด'; $('other').innerHTML = `<button id="flip" style="all:unset;cursor:pointer;display:block;width:100%" title="พลิกการ์ด">${back ? F.html(c, { mini: true }) : F.back()}</button>`;
    F.fit($('stage')); $('hint').textContent = back ? 'กดใบเล็กด้านข้างเพื่อพลิกกลับ' : 'ลากบนภาพเพื่อเลื่อน · ล้อเมาส์เพื่อซูม · กดหลังการ์ดเพื่อพลิก';
  }
  const field = (path, label, v) => `<label>${label}<input data-f="${path}" value="${esc(v)}"></label>`;
  function form() {
    const c = card(), st = F.stats(c), k = F.cost(c), P = problems(c), X = F.extras(c), el = F.element(c), fixed = c.family === 'action' && !!window.FlatBattle.CARD_EL[c.ref];
    const types = (S.FIELDS[c.family] || []).find(f => f[0] === 'type')?.[2] || [], list = [...new Set([...types, ...D.order.map(i => D.cards[i]).filter(x => x.family === c.family).map(x => x.type).filter(Boolean)])];
    $('form').innerHTML = `${P.length ? `<div><h3>ต้องแก้</h3><ul>${P.map(p => `<li>${esc(p)}</li>`).join('')}</ul></div>` : ''}
 <div>${field('name', 'ชื่อการ์ด', c.name)}<div class="r2"><label>ชนิด<input data-f="type" list="types" value="${esc(c.type)}"></label><label>ความหายาก<select data-f="rarity">${RAR.map(r => `<option value="${r.key}" ${r.key === c.rarity ? 'selected' : ''}>${esc(r.name)}</option>`).join('')}</select></label></div><datalist id="types">${list.map(t => `<option value="${esc(t)}">`).join('')}</datalist></div>
 <div><h3>ธาตุ (สีกรอบ)</h3><div class="els">${Object.entries(S.ELEMENTS).map(([e, n]) => `<button data-el="${e}" class="${e === el ? 'on' : ''}" title="${n}" aria-label="${n}" ${fixed ? 'disabled' : ''}><img src="assets/cards/elements/${e}.webp" alt=""></button>`).join('')}</div>${fixed ? '<p>ธาตุของใบนี้มาจากกติกาในเกม</p>' : ''}</div>
 <div><h3>ตัวเลขบนการ์ด</h3><div class="nums">${k !== '' && k != null ? `<span>แรงที่ใช้ ${esc(k)}</span>` : ''}${st.map(([s, v]) => `<span>${F.sym(s)}${F.SYMBOLS[s]} ${esc(v)}</span>`).join('') || (k === '' ? '<span>ไม่มี</span>' : '')}</div><p>ดึงจากกติกาจริงในเกม ถ้าอยากปรับ ให้เขียนไว้ในโน้ตถึง AI</p></div>
 <div><h3>ข้อความบนการ์ด</h3><textarea data-f="paperText" aria-label="ข้อความบนการ์ด">${esc(F.text(c))}</textarea><div class="syms">${Object.keys(F.SYMBOLS).map(s => `<button data-sym="${s}" title="แทรก: ${F.SYMBOLS[s]}">${F.sym(s)}</button>`).join('')}</div>${X.length ? `<p>เกมเติมต่อท้ายให้เอง: ${esc(X.join(' · ').replace(/\{(\w+)\}/g, (m, s) => F.SYMBOLS[s] || m))}</p>` : ''}</div>
 <div><h3>ภาพ</h3><div class="row" style="margin-top:0"><button data-a="upload">เลือกไฟล์ภาพ</button><button data-a="flipX" class="${c.art.flipX ? 'on' : ''}">กลับซ้ายขวา</button><button data-a="fit">${(c.art.fit || 'cover') === 'contain' ? 'เห็นทั้งภาพ' : 'เต็มช่อง'}</button><button data-a="artReset">จัดภาพใหม่</button></div><p>${c.art.data ? 'ภาพที่เลือกเอง ยังอยู่ในเครื่องนี้' : esc(c.art.src || 'ยังไม่มีไฟล์')}</p></div>
 <div><h3>โน้ตถึง AI</h3><textarea data-f="notes" style="min-height:60px" placeholder="เช่น อยากให้แรงขึ้นแต่ใช้แรงมากขึ้น" aria-label="โน้ตถึง AI">${esc(c.notes || '')}</textarea></div>
 <div class="row"><button data-a="reset" ${edited(c) ? '' : 'disabled'}>คืนค่าเดิมทั้งใบ</button></div>`;
  }
  const all = () => { top(); grid(); stage(); form() };

  /* ---------- changes ---------- */
  let msgT; const say = t => { $('msg').textContent = t; $('msg').classList.add('on'); clearTimeout(msgT); msgT = setTimeout(() => $('msg').classList.remove('on'), 2600) };
  function keep() { if (!S.save()) say('พื้นที่เบราว์เซอร์เต็ม งานล่าสุดยังไม่ถูกเก็บ กด Push แล้วลองใหม่') }
  let snapKey = null;
  function change(fn, key) { if (!key || key !== snapKey) { undo.push([cur, clone(card())]); if (undo.length > 80) undo.shift(); redo = [] } snapKey = key || null; fn(card()); keep(); stage(); gridOne(); top() }
  function step(from, to) { const e = from.pop(); if (!e) return; const [id, old] = e; to.push([id, clone(D.cards[id])]); D.cards[id] = old; cur = id; snapKey = null; keep(); all() }
  function pick(id) { cur = id; back = false; snapKey = null; try { localStorage.setItem(LAST, id) } catch (e) { } $('grid').querySelectorAll('button.on').forEach(b => b.classList.remove('on')); $('grid').querySelector(`[data-id="${CSS.escape(id)}"]`)?.classList.add('on'); stage(); form() }

  $('q').oninput = e => { q = e.target.value.trim().toLowerCase(); grid() };
  $('filter').onchange = e => { filter = e.target.value; grid() };
  $('fams').onclick = e => { const b = e.target.closest('[data-fam]'); if (!b) return; cur = D.order.find(i => D.cards[i].family === b.dataset.fam) || cur; back = false; snapKey = null; all(); $('grid').scrollTop = 0 };
  $('grid').onclick = e => { const b = e.target.closest('[data-id]'); if (b) pick(b.dataset.id) };
  $('undo').onclick = () => step(undo, redo); $('redo').onclick = () => step(redo, undo);
  $('side').onclick = e => { if (e.target.closest('#flip')) { back = !back; stage() } };
  $('form').oninput = e => { const t = e.target, f = t.dataset.f; if (!f) return; change(c => { if (f === 'paperText' && t.value === F.baseText(c)) delete c.paperText; else c[f] = t.value }, cur + f) };
  $('form').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
    if (b.dataset.el) { change(c => c.element = b.dataset.el); form() }
    else if (b.dataset.sym) { const t = $('form').querySelector('[data-f=paperText]'), i = t.selectionStart ?? t.value.length; t.setRangeText('{' + b.dataset.sym + '} ', i, t.selectionEnd ?? i, 'end'); t.focus(); t.dispatchEvent(new Event('input', { bubbles: true })) }
    else if (a === 'upload') $('file').click();
    else if (a === 'flipX') { change(c => c.art.flipX = !c.art.flipX); form() }
    else if (a === 'fit') { change(c => c.art.fit = (c.art.fit || 'cover') === 'contain' ? 'cover' : 'contain'); form() }
    else if (a === 'artReset') { change(c => Object.assign(c.art, { x: 0, y: 0, scale: 1, rot: 0, flipX: false })); form() }
    else if (a === 'reset') { const s = S.shipped(cur); if (s) { change(() => D.cards[cur] = s); form() } }
  };
  $('file').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; const im = new Image(), u = URL.createObjectURL(f);
    im.onload = () => { const k = Math.min(1, 1100 / Math.max(im.width, im.height)), v = document.createElement('canvas'); v.width = Math.round(im.width * k); v.height = Math.round(im.height * k); v.getContext('2d').drawImage(im, 0, 0, v.width, v.height); URL.revokeObjectURL(u); change(c => Object.assign(c.art, { data: v.toDataURL('image/webp', .9), src: 'assets/cards/art/' + c.id + '.webp', x: 0, y: 0, scale: 1, rot: 0, flipX: false })); form() };
    im.onerror = () => { URL.revokeObjectURL(u); say('เปิดไฟล์ภาพนี้ไม่ได้') }; im.src = u };

  /* the picture: drag = move · wheel = zoom */
  let drag = null; const big = $('big');
  big.addEventListener('pointerdown', e => { const box = big.querySelector('.cf-art'); if (!box || back || e.button) return; const r = box.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return; drag = { x: e.clientX, y: e.clientY, w: r.width, h: r.height, a: { ...card().art }, key: 'drag' + e.timeStamp }; big.setPointerCapture(e.pointerId); e.preventDefault() });
  big.addEventListener('pointermove', e => { if (!drag) return; const r = v => Math.round(v * 10) / 10; change(c => { c.art.x = r((+drag.a.x || 0) + (e.clientX - drag.x) / drag.w * 100); c.art.y = r((+drag.a.y || 0) + (e.clientY - drag.y) / drag.h * 100) }, drag.key); big.querySelector('.cface')?.classList.add('drag') });
  for (const n of ['pointerup', 'pointercancel']) big.addEventListener(n, () => { if (drag) { drag = null; big.querySelector('.cface')?.classList.remove('drag'); form() } });
  big.addEventListener('wheel', e => { if (back) return; e.preventDefault(); change(c => c.art.scale = Math.max(.2, Math.min(6, Math.round((c.art.scale || 1) * (e.deltaY > 0 ? .95 : 1.05) * 100) / 100)), cur + 'zoom') }, { passive: false });

  addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return; const k = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && (k === 'z' || k === 'y')) { e.preventDefault(); k === 'z' && !e.shiftKey ? step(undo, redo) : step(redo, undo) }
    else if (k === 'arrowleft' || k === 'arrowright') { const L = [...$('grid').querySelectorAll('[data-id]')].map(b => b.dataset.id), i = L.indexOf(cur); if (L.length) { e.preventDefault(); pick(L[(i + (k === 'arrowright' ? 1 : -1) + L.length) % L.length]); $('grid').querySelector('.on')?.scrollIntoView({ block: 'nearest' }) } } });
  document.addEventListener('error', e => { const im = e.target; if (im.tagName !== 'IMG' || !im.closest('.cf-art')) return; const s = im.getAttribute('src'); if (noArt.has(s)) return; noArt.add(s); const b = im.closest('[data-id]'); if (b) { const c = D.cards[b.dataset.id]; b.innerHTML = thumb(c); F.fit(b) } if ((card().art.data || card().art.src) === s) form() }, true);
  addEventListener('resize', () => { F.fit($('stage')); F.fit($('grid')) });

  /* ---------- push: the design files + uploaded pictures go into the cart of the editor ---------- */
  $('push').onclick = async () => { const G = window.GitHubPush, b = $('push'); if (!G) return say('ระบบ Push ยังไม่พร้อม'); b.disabled = true;
    try { const MAP = { 'card-design.json': 'data/card-design.json', 'card-design.js': 'js/card-design.js' }; await G.pushSettings([], 'การ์ด', S.exportFiles().map(f => ({ path: MAP[f.name] || f.name, content: f.data })), say) }
    catch (e) { say('Push ไม่สำเร็จ: ' + e.message) } finally { b.disabled = false } };

  all(); document.fonts?.ready.then(() => { F.fit($('stage')); F.fit($('grid')) });
  $('grid').querySelector('.on')?.scrollIntoView({ block: 'center' });
})();
