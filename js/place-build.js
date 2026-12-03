/* v82.1 · Build Mode for the sub-maps (market / forge / home) — same flow as the village editor.
   Map level: hover a work station = white ring around it and its decorations · click = open it · drag = move it (decorations follow).
   A station holds everything about it: picture, base (footprint), service point + name + actions, its own decorations.
   The room (floor, walls, exit and loose decorations) is a place of its own: click a loose decoration or the exit, or "🏠 พื้น/ห้อง".
   Inside a place the rest dims and is locked; changes show at once (Ctrl+Z works); ✓ เสร็จ keeps it, ยกเลิก restores it.
   Characters: the hero's size / picture on this map (or "ตามหมู่บ้าน"). Data lives in M (localStorage 'place-maps-v1') → ⬆ push. */
// hero picture swap (used in play and in the editor)
const PB_ART = (() => {
 /* ---------- hero picture on this map ---------- */
 const imgs = {},
  trims = new WeakMap();
 const img = src => imgs[src] || (imgs[src] = Object.assign(new Image(), {
  src
 }));

 function trim(m) {
  let t = trims.get(m);
  if (t) return t;
  t = {
   x0: 0,
   y0: 0,
   x1: 1,
   y1: 1
  };
  try {
   const S = 128,
    c = document.createElement('canvas');
   c.width = c.height = S;
   const q = c.getContext('2d');
   q.drawImage(m, 0, 0, S, S);
   const d = q.getImageData(0, 0, S, S).data;
   let x0 = S,
    y0 = S,
    x1 = -1,
    y1 = -1;
   for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++)
     if (d[(y * S + x) * 4 + 3] > 24) {
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y
     } if (x1 >= 0) t = {
    x0: x0 / S,
    y0: y0 / S,
    x1: (x1 + 1) / S,
    y1: (y1 + 1) / S
   }
  } catch (e) {}
  trims.set(m, t);
  return t
 }

 function drawHero(gg, p, face, size, c) {
  if (!c?.img) return false;
  const src = /^N/.test(face || '') && c.back ? c.back : c.img,
   m = img(src);
  if (!m.complete || !m.naturalWidth) return true;
  const t = trim(m),
   sc = size * .78 / Math.max(1, (t.y1 - t.y0) * m.naturalHeight),
   w = m.naturalWidth * sc,
   h = m.naturalHeight * sc,
   flip = (/W$/.test(face || '')) !== !!c.flip;
  gg.save();
  gg.translate(p.x, p.y);
  if (flip) gg.scale(-1, 1);
  gg.drawImage(m, -w * (t.x0 + t.x1) / 2, -h * t.y1, w, h);
  gg.restore();
  return true
 }
 return {
  drawHero
 }
})();
(function() {
 'use strict';
 if (Q.get('edit') !== '1') return;
 const MAPS = (() => {
  let all = {}, hid = [];
  try { all = JSON.parse(localStorage.getItem(KEY) || '{}') || {} } catch (e) {}
  try { hid = JSON.parse(localStorage.getItem('project-a-village-hidden-places-v1') || '[]') || [] } catch (e) {}
  const list = [['market', 'ตลาด'], ['forge', 'โรงตีเหล็ก'], ['home', 'บ้านของเรา']].filter(([k]) => !hid.includes('map:' + k) || k === PLACE);
  for (const [k, m] of Object.entries(all)) if (!['market', 'forge', 'home'].includes(k) && m) list.push([k, '🗺 ' + (m.name || k)]);
  if (!list.some(([k]) => k === PLACE)) list.push([PLACE, PLACE]);
  return list
 })();
 /* v98.526 · dropdown = EVERY sub-map grouped by town (js/place-catalog.js); an entry that has no map yet creates an empty room when chosen */
 const CAT = (() => {
  try { let all = {}, hid = []; try { all = JSON.parse(localStorage.getItem(KEY) || '{}') || {} } catch (e) {} try { hid = JSON.parse(localStorage.getItem('project-a-village-hidden-places-v1') || '[]') || [] } catch (e) {} return window.PlaceCatalog ? window.PlaceCatalog.groups(all, hid, PLACE) : null } catch (e) { return null }
 })();
 const mapOptions = () => CAT ? CAT.filter(g => g.items.length).map(g => `<optgroup label="${g.icon} ${g.name} (${g.items.filter(i => i.exists).length}/${g.items.length})">${g.items.map(i => `<option value="${i.key}" data-new="${i.exists ? '' : '1'}" data-town="${i.town}" data-name="${i.name.replace(/"/g, '&quot;')}" ${i.key === PLACE ? 'selected' : ''}>${i.exists ? '✔' : '＋'} ${i.name}${i.exists ? '' : ' (ยังไม่มีแมพ · สร้างให้)'}</option>`).join('')}</optgroup>`).join('') : MAPS.map(([k, l]) => `<option value="${k}" ${k === PLACE ? 'selected' : ''}>${l}</option>`).join('');
 let tool = 'select',
  place = null, // {type:'station', id, tab, sel:[prop i]} | {type:'room', tab, sel:[]}
  hover = null, // {type:'station', i} | {type:'prop', i} | {type:'exit'}
  hoverProp = null,
  grab = null,
  press = null,
  sliding = false,
  undoS = [],
  redoS = [];
 const snap = () => JSON.stringify(M);
 const PREFAB_KEY='project-a-place-prefabs-v1',CLIP_KEY='project-a-place-clipboard-v1';
 function ownerAnchor(id){const s=stOf(id);return s?{u:s.u,v:s.v}:{u:0,v:0}}
 function selectedObjects(){return place?.sel?.map(i=>M.props[i]).filter(Boolean)||[]}
 function copySelected(){const list=selectedObjects();if(!list.length){status('เลือกของประดับก่อนคัดลอก');return}const owner=list[0].owner||null,a=ownerAnchor(owner);localStorage.setItem(CLIP_KEY,JSON.stringify({props:list.map(o=>({...copy(o),du:o.u-a.u,dv:o.v-a.v}))}));status('คัดลอกของประดับ '+list.length+' ชิ้นแล้ว · Ctrl+V เพื่อวางข้ามสถานที่')}
 function pasteObjects(records,label='วางชุด'){if(!place){status('เปิดสถานที่ปลายทางก่อนวาง');return}const owner=place.type==='station'?place.id:null,s=owner?stOf(owner):null,a=s?{u:s.u+s.w+.8,v:s.v+s.d+.4}:{u:1,v:1};checkpoint();const ids=[];for(const rec of records){const o=copy(rec);delete o.du;delete o.dv;o.u=q4(a.u+(rec.du||0));o.v=q4(a.v+(rec.dv||0));if(owner)o.owner=owner;else delete o.owner;M.props.push(o);ids.push(M.props.length-1)}place.sel=ids;save();render();status(label+' '+ids.length+' ชิ้นแล้ว')}
 function pasteSelected(){let p=null;try{p=JSON.parse(localStorage.getItem(CLIP_KEY)||'null')}catch(e){}if(!p?.props?.length){status('ยังไม่มีของที่คัดลอก');return}pasteObjects(p.props,'วางของ')}
 function duplicateSelected(){const list=selectedObjects();if(!list.length){status('เลือกของประดับก่อนทำสำเนา');return}checkpoint();const ids=[];for(const o of list){M.props.push({...copy(o),u:q4(o.u+.75),v:q4(o.v+.75)});ids.push(M.props.length-1)}place.sel=ids;save();render();status('ทำสำเนา '+ids.length+' ชิ้นแล้ว')}
 function transformSelected(kind){const list=selectedObjects();if(!list.length)return;checkpoint();if(kind==='rotate'){const cu=list.reduce((s,o)=>s+o.u,0)/list.length,cv=list.reduce((s,o)=>s+o.v,0)/list.length;for(const o of list){const u=o.u-cu,v=o.v-cv;o.u=q4(cu-v);o.v=q4(cv+u)}}else for(const o of list)o.f=!o.f;save();render();status(kind==='rotate'?'หมุนกลุ่มแล้ว':'กลับด้านของที่เลือกแล้ว')}
 // v85 · layer / size steps for the selection
 function groupStep(what,dir){const list=selectedObjects();if(!list.length)return;checkpoint();for(const o of list){if(what==='layer'){o.z=Math.max(-20,Math.min(20,(o.z||0)+dir));if(!o.z)delete o.z}else o.s=+Math.max(.2,Math.min(4,(o.s||1)*(dir>0?1.1:1/1.1))).toFixed(3)}save();render()}
 const groupHtml=n=>`<b class="sec">จัดการ${n>1?'ทั้งกลุ่ม':''}</b><div class="row"><button id="gUp" title="PageUp">＋ ชั้น (+1)</button><button id="gDown" title="PageDown">－ ชั้น (−1)</button><button id="gBig" title="+">＋ ใหญ่ขึ้น</button><button id="gSmall" title="-">－ เล็กลง</button></div><div class="row"><button id="gDup">ทำสำเนา <small>Ctrl+D</small></button><button id="gCopy">คัดลอก <small>Ctrl+C</small></button><button id="gPaste">วาง <small>Ctrl+V</small></button></div>
  <b class="sec" title="ของหลายชิ้นที่ต่อกัน (รั้ว กำแพง) ใช้กรอบเรียงลำดับร่วมกันเป็นชิ้นเดียว">ชิ้นประกอบ</b>
  <div class="row"><button id="cmpToggle">▣ กรอบรวมของชิ้นที่เลือก: เปิด/ปิด</button></div>
  <div class="row" style="align-items:center"><span>เรียงซ้ำ ×</span><input id="cmpN" type="number" value="4" min="2" max="40" style="width:46px"><select id="cmpAx"><option value="u">↘ แกน u</option><option value="v">↙ แกน v</option></select><span>ห่าง</span><input id="cmpStep" type="number" step="0.5" min="0.5" style="width:52px" placeholder="1"><button id="cmpRep">เรียง</button></div>`;
 /* v98.293 · composite props: props sharing a `cmp` id share ONE order footprint (union box + member boxes) in village-place.html */
 function toggleCmp(){const list=(place?.sel||[]).filter(i=>M.props[i]);if(list.length<2){status('เลือกหลายชิ้นก่อน (Shift+คลิก) หรือใช้ “เรียงซ้ำ” กับชิ้นเดียว');return}const on=!list.some(i=>M.props[i].cmp),id=list.map(i=>M.props[i].cmp).find(Boolean)||'c'+Date.now().toString(36);checkpoint();for(const i of list){const p=M.props[i];if(on)p.cmp=id;else delete p.cmp}dirty=true;save();render();status(on?'ตั้งเป็นชิ้นประกอบแล้ว':'ยกเลิกกรอบรวมแล้ว')}
 function repeatCmp(){const i=place?.sel?.[0],o=M.props[i];if(!o){status('เลือกชิ้นเดียวก่อน');return}const n=Math.max(2,Math.min(40,+panel.querySelector('#cmpN').value||4)),ax=panel.querySelector('#cmpAx').value,step=+panel.querySelector('#cmpStep').value||(ax==='u'?o.sw:o.sh)||1;checkpoint();const id=o.cmp||'c'+Date.now().toString(36);o.cmp=id;if(o.sw==null)o.sw=ax==='u'?step:.5;if(o.sh==null)o.sh=ax==='v'?step:.5;const ids=[i];for(let k=1;k<n;k++){M.props.push({...copy(o),u:o.u+(ax==='u'?step*k:0),v:o.v+(ax==='v'?step*k:0)});ids.push(M.props.length-1)}place.sel=ids;dirty=true;save();render();status('เรียงซ้ำ '+n+' ชิ้นเป็นชิ้นประกอบแล้ว')}
 function bindGroup(){act('#gUp',()=>groupStep('layer',1));act('#gDown',()=>groupStep('layer',-1));act('#gBig',()=>groupStep('size',1));act('#gSmall',()=>groupStep('size',-1));act('#gDup',duplicateSelected);act('#cmpToggle',toggleCmp);act('#cmpRep',repeatCmp);act('#gCopy',copySelected);act('#gPaste',pasteSelected)}
 const zRow=(id,label,v,hint)=>`<div style="display:grid;grid-template-columns:1fr 34px 46px 34px;gap:4px;align-items:center;margin:6px 0"><span>${label}${hint?`<small style="display:block;color:#b9b49a;font-size:11px">${hint}</small>`:''}</span><button data-zid="${id}" data-zd="-1">−</button><b style="text-align:center;font-size:16px;color:#e5c06b">${v>0?'+':''}${v}</b><button data-zid="${id}" data-zd="1">+</button></div>`;
 function bindZ(id,fn){panel.querySelectorAll(`[data-zid="${id}"]`).forEach(b=>b.onclick=()=>{checkpoint();fn(+b.dataset.zd);save();render()})}
 function readPrefabs(){try{return JSON.parse(localStorage.getItem(PREFAB_KEY)||'[]')}catch(e){return[]}}
 function savePrefab(){const list=selectedObjects();if(!list.length){status('เลือกของประดับก่อนบันทึกเป็นชุด');return}const name=prompt('ชื่อชุดของแต่ง เช่น หน้าร้านแบบตลาด');if(!name?.trim())return;const cu=list.reduce((s,o)=>s+o.u,0)/list.length,cv=list.reduce((s,o)=>s+o.v,0)/list.length,prefabs=readPrefabs();prefabs.push({id:'pf'+Date.now().toString(36),name:name.trim(),props:list.map(o=>({...copy(o),du:q4(o.u-cu),dv:q4(o.v-cv)}))});localStorage.setItem(PREFAB_KEY,JSON.stringify(prefabs));status('บันทึกชุด “'+name.trim()+'” แล้ว')}
 function openPrefabPicker(){const prefabs=readPrefabs();if(!prefabs.length){status('ยังไม่มีชุดของแต่ง · เลือกหลายชิ้นแล้วกดบันทึกเป็นชุด');return}let d=document.getElementById('pbPrefabPicker');if(!d){d=document.createElement('dialog');d.id='pbPrefabPicker';d.style.cssText='max-width:420px;width:90vw;border:1px solid #8caa8c;border-radius:12px;padding:16px;background:#182a24;color:#f2e9cf';document.body.append(d)}d.innerHTML='<h3>ชุดของแต่งที่บันทึกไว้</h3><div style="display:grid;gap:6px">'+prefabs.map((p,i)=>'<button data-pf="'+i+'">'+String(p.name).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))+' · '+p.props.length+' ชิ้น</button>').join('')+'</div><div style="text-align:right;margin-top:10px"><button data-close>ปิด</button></div>';d.querySelectorAll('[data-pf]').forEach(b=>b.onclick=()=>{const p=prefabs[+b.dataset.pf];d.close();pasteObjects(p.props,'วางชุด '+p.name)});d.querySelector('[data-close]').onclick=()=>d.close();d.showModal()
 }

 function checkpoint() {
  undoS.push(snap());
  if (undoS.length > 60) undoS.shift();
  redoS = []
 }

 function restore(json) {
  M = JSON.parse(json);
  window.PlacePaint?.load(M.ground || null);
  dirty = true;
  persist();
  shortcuts();
  if (place?.type === 'station' && !stOf(place.id)) place = null;
  if (place) place.sel = place.sel.filter(i => M.props[i]);
  render()
 }

 function doUndo() {
  if (!undoS.length) return;
  redoS.push(snap());
  restore(undoS.pop())
 }

 function doRedo() {
  if (!redoS.length) return;
  undoS.push(snap());
  restore(redoS.pop())
 }
 const save = () => {
  persist();
  shortcuts()
 };
 const stOf = id => M.stations.find(s => s.id === id);
 const stIndex = id => M.stations.findIndex(s => s.id === id);
 const ownProps = id => M.props.map((p, i) => [p, i]).filter(([p]) => (p.owner || null) === id);
 const propName = o => (ART_LIST.find(([a]) => a === o.art) || [, o.art.replace(/^\w+:/, '')])[1];
 const q4 = x => Math.round(x * 4) / 4;
 const z = () => scale * zoom;
 const near = (a, p, px) => Math.hypot(a.x - p.x, a.y - p.y) * z() < px;
 const status = t => $('status').textContent = t;

 /* ---------- silhouettes → white ring + dimmed veil (same technique as the village editor) ---------- */
 const bufs = {};

 function buf(n) {
  const Wd = g.canvas.width,
   Hd = g.canvas.height;
  let b = bufs[n];
  if (!b) b = bufs[n] = {
   cv: document.createElement('canvas'),
   used: false
  };
  if (b.cv.width !== Wd || b.cv.height !== Hd) {
   b.cv.width = Wd;
   b.cv.height = Hd
  }
  return b
 }

 function stamp(n, inner, op) {
  const b = buf(n),
   o = b.cv.getContext('2d'),
   main = g;
  if (!b.used) {
   o.setTransform(1, 0, 0, 1, 0, 0);
   o.globalCompositeOperation = 'source-over';
   o.clearRect(0, 0, b.cv.width, b.cv.height);
   b.used = true
  }
  o.setTransform(main.getTransform());
  o.globalCompositeOperation = op || 'source-over';
  g = o;
  try {
   inner(o)
  } catch (e) {} finally {
   g = main;
   o.globalCompositeOperation = 'source-over'
  }
 }
 let cutLater = [];
 const live = () => editing && !!place || editing && tool === 'select';

 function litTag(t) {
  if (!editing) return false;
  if (place) {
   if (t.type === 'prop') return place.sel.includes(t.i) || hoverProp === t.i;
   return place.type === 'station' && place.tab === 'art' && M.stations[t.i]?.id === place.id
  }
  if (tool !== 'select' || !hover) return false;
  if (hover.type === 'station') {
   const id = M.stations[hover.i]?.id;
   return t.type === 'station' ? t.i === hover.i : (M.props[t.i]?.owner || null) === id && !!id
  }
  return hover.type === 'prop' && t.type === 'prop' && t.i === hover.i
 }

 function inPlace(t) {
  if (!place) return false;
  if (place.type === 'station') return t.type === 'station' ? M.stations[t.i]?.id === place.id : M.props[t.i]?.owner === place.id;
  return t.type === 'prop' && !M.props[t.i]?.owner
 }

 function drawObj(o) {
  o.draw();
  if (!o.tag || !live()) return;
  if (litTag(o.tag)) stamp('ring', o.draw);
  if (inPlace(o.tag)) stamp('hole', o.draw);
  else if (place?.type === 'room') cutLater.push(o.draw) // the room is lit as a whole; things that are not part of it get cut back out
 }

 function screen(gg, c, a = 1) {
  gg.save();
  gg.setTransform(1, 0, 0, 1, 0, 0);
  gg.globalAlpha = a;
  gg.drawImage(c, 0, 0);
  gg.restore()
 }
 const poly = (q, pts) => {
  q.beginPath();
  pts.forEach((p, i) => q[i ? 'lineTo' : 'moveTo'](p.x, p.y));
  q.closePath()
 };

 function floorPts(extra = 0) {
  const F = M.floor;
  return [
   [-F.w - extra, -F.d - extra],
   [F.w + extra, -F.d - extra],
   [F.w + extra, F.d + 1 + extra],
   [-F.w - extra, F.d + 1 + extra]
  ].map(([u, v]) => project(u, v))
 }

 /* v98.714 · the lit area shown around the selected work point while editing = its BLUE frame + 1 cell (2 half-grid steps) on every side — display only, no gameplay effect (the 🔲 ฐาน tab is gone) */
 function lightPts(s, extra = 1) {
  let f; try { f = typeof stationFp === 'function' ? stationFp(s) : stationFp(s) } catch (e) { f = { u0: s.u - s.w, u1: s.u + s.w, v0: s.v - s.d, v1: s.v + s.d } }
  return [[f.u0 - extra, f.v0 - extra], [f.u1 + extra, f.v0 - extra], [f.u1 + extra, f.v1 + extra], [f.u0 - extra, f.v1 + extra]].map(([a, b]) => project(a, b))
 }

 function basePts(s, extra = 0) {
  return [
   [-s.w - extra, -s.d - extra],
   [s.w + extra, -s.d - extra],
   [s.w + extra, s.d + extra],
   [-s.w - extra, s.d + extra]
  ].map(([a, b]) => project(s.u + a, s.v + b))
 }

 function overlay(gg) {
  try {
   if (editing) drawOverlay(gg)
  } finally {
   for (const b of Object.values(bufs)) b.used = false;
   cutLater = []
  }
 }

 function drawOverlay(gg) {
  const Z = z();
  if (place) {
   if (place.type === 'room') {
    stamp('hole', q => {
     poly(q, floorPts(.3));
     q.fill();
     if (M.floor.walls) {
      const p = floorPts(.3);
      q.beginPath();
      q.moveTo(p[3].x, p[3].y);
      q.lineTo(p[0].x, p[0].y);
      q.lineTo(p[1].x, p[1].y);
      q.lineTo(p[1].x, p[1].y - 140);
      q.lineTo(p[0].x, p[0].y - 140);
      q.lineTo(p[3].x, p[3].y - 140);
      q.closePath();
      q.fill()
     }
    });
    for (const d of cutLater) stamp('hole', d, 'destination-out')
   } else {
    const s = stOf(place.id);
    if (s) stamp('hole', q => {
     poly(q, lightPts(s));
     q.fill();
     const d = project(door(s).u, door(s).v);
     q.beginPath();
     q.ellipse(d.x, d.y, 34, 20, 0, 0, 7);
     q.fill()
    })
   }
   const V = buf('veil'),
    v = V.cv.getContext('2d');
   v.setTransform(1, 0, 0, 1, 0, 0);
   v.globalCompositeOperation = 'source-over';
   v.clearRect(0, 0, V.cv.width, V.cv.height);
   v.fillStyle = 'rgba(5,14,11,.6)';
   v.fillRect(0, 0, V.cv.width, V.cv.height);
   if (bufs.hole?.used) {
    v.globalCompositeOperation = 'destination-out';
    v.drawImage(bufs.hole.cv, 0, 0);
    v.globalCompositeOperation = 'source-over'
   }
   screen(gg, V.cv)
  }
  if (bufs.ring?.used) {
   const R = bufs.ring.cv,
    O = buf('ringOut'),
    q = O.cv.getContext('2d'),
    d = Math.max(1.5, devicePixelRatio * 1.3);
   q.setTransform(1, 0, 0, 1, 0, 0);
   q.globalCompositeOperation = 'source-over';
   q.clearRect(0, 0, O.cv.width, O.cv.height);
   for (const [dx, dy] of [
     [d, 0],
     [-d, 0],
     [0, d],
     [0, -d],
     [d * .7, d * .7],
     [-d * .7, d * .7],
     [d * .7, -d * .7],
     [-d * .7, -d * .7]
    ]) q.drawImage(R, dx, dy);
   q.globalCompositeOperation = 'source-in';
   q.fillStyle = '#fff';
   q.fillRect(0, 0, O.cv.width, O.cv.height);
   q.globalCompositeOperation = 'destination-out';
   q.drawImage(R, 0, 0);
   q.globalCompositeOperation = 'source-over';
   screen(gg, O.cv, .95)
  }
  const pin = (p, col, r, label) => {
   gg.save();
   gg.fillStyle = col;
   gg.strokeStyle = '#fff';
   gg.lineWidth = 2 / Z;
   gg.beginPath();
   gg.arc(p.x, p.y, r / Z, 0, 7);
   gg.fill();
   gg.stroke();
   if (label) {
    gg.font = `${12/Z}px TownThai,system-ui`;
    gg.textAlign = 'center';
    gg.fillStyle = '#fff';
    gg.fillText(label, p.x, p.y - (r + 6) / Z)
   }
   gg.restore()
  };
  const handles = (pts, col) => {
   gg.save();
   gg.setLineDash([8 / Z, 6 / Z]);
   gg.lineWidth = 2 / Z;
   gg.strokeStyle = col;
   poly(gg, pts);
   gg.stroke();
   gg.setLineDash([]);
   for (const p of pts) {
    gg.fillStyle = col;
    gg.strokeStyle = '#fff';
    gg.lineWidth = 1.5 / Z;
    gg.fillRect(p.x - 7 / Z, p.y - 7 / Z, 14 / Z, 14 / Z);
    gg.strokeRect(p.x - 7 / Z, p.y - 7 / Z, 14 / Z, 14 / Z)
   }
   gg.restore()
  };
  if (tool === 'chars') {
   const p = project(hero.u, hero.v),
    s = window.placeScale ? placeScale() / (window.PLACE_CHAR_K || 1) : (heroCast().s || 1);
   gg.save();
   gg.lineWidth = 2.5 / Z;
   gg.strokeStyle = '#9ff3f5';
   gg.beginPath();
   gg.ellipse(p.x, p.y, 22 * s, 10 * s, 0, 0, 7);
   gg.stroke();
   gg.restore();
   return
  }
  const ex = project(M.exit.u, M.exit.v);
  if (!place) {
   pin(ex, '#e8a04a', 6);
   return
  }
  if (place.type === 'station') {
   const s = stOf(place.id);
   if (!s) return;
   const d = project(door(s).u, door(s).v);
   pin(d, '#9ff3f5', place.tab === 'door' ? 9 : 6, place.tab === 'door' ? 'จุดใช้งาน' : '');
   if (s.vendor?.kind) { const vp = vendorPos(s); pin(project(vp.u, vp.v), '#ffd166', place.tab === 'vendor' ? 9 : 6, place.tab === 'vendor' ? 'คนขาย' : '') }   /* v98.554 */
   if (place.tab === 'base') handles(basePts(s), '#7fe3ff')
  } else {
   pin(ex, '#e8a04a', place.tab === 'exit' ? 9 : 6, place.tab === 'exit' ? 'ทางออก' : '');
   if (place.tab === 'floor') handles(floorPts(), '#7fe3ff')
  }
  for (const i of place.sel) {
   const o = M.props[i];
   if (!o) continue;
   const p = project(o.u, o.v);
   pin(p, '#9ff3f5', 4)
  }
 }

 const CAST_ART = (() => {
  const A = window.ASSET_MANIFEST?.assets || [],
   files = new Set(A.map(a => a.file)),
   out = [],
   backOf = f => {
    const b = f.replace(/\.(\w+)$/, '-back.$1');
    return files.has(b) ? b : null
   };
  for (const a of A) {
   if (!a.file) continue;
   if (a.category === 'allies' && /^ally-[a-z]+$/.test(a.id)) out.push({
    id: a.file,
    label: a.id.slice(5),
    group: 'พวกพ้อง'
   });
   else if (a.category === 'characters' && !/faces/.test(a.id)) out.push({
    id: a.file,
    label: a.id.slice(5),
    group: 'ตัวละคร'
   });
   else if (a.category === 'enemies' && /^enemy-[a-z-]+$/.test(a.id) && !/-back$/.test(a.id)) out.push({
    id: a.file,
    back: backOf(a.file),
    label: a.id.slice(6),
    group: 'สัตว์ / ศัตรู'
   })
  }
  return out
 })();

 /* ---------- enter / leave ---------- */
 function focusOn(pts) {
  let x0 = 1e9,
   y0 = 1e9,
   x1 = -1e9,
   y1 = -1e9;
  for (const p of pts) {
   x0 = Math.min(x0, p.x);
   y0 = Math.min(y0, p.y);
   x1 = Math.max(x1, p.x);
   y1 = Math.max(y1, p.y)
  }
  const side = Math.min(360, W * .4);
  zoom = Math.max(.35, Math.min(2.2, Math.min((W - side - 80) / Math.max(60, x1 - x0) / scale, (H - 160) / Math.max(60, y1 - y0) / scale)));
  pan = {
   x: -((x0 + x1) / 2 - 1100) * z() - side / 2,
   y: -((y0 + y1) / 2 - 700) * z() + 20
  }
 }

 function stationPts(s) {
  const r = artRect(s.art, s.u, s.v, s.width || 120, s.s || 1);
  return [...basePts(s, .5), {
   x: r.x,
   y: r.y
  }, {
   x: r.x + r.w,
   y: r.y + r.h
  }, project(door(s).u, door(s).v), ...ownProps(s.id).map(([o]) => project(o.u, o.v))]
 }

 function enter(p) {
  if (!editing || place) return;
  place = {
   tab: p.type === 'station' ? 'art' : 'props',
   sel: [],
   ...p,
   before: snap(),
   mark: undoS.length
  };
  hover = null;
  hidePick();
  if (p.type === 'station') {
   const s = stOf(p.id);
   if (s) focusOn(stationPts(s))
  } else focusOn(floorPts());
  render();
  status('กำลังแก้ ' + placeName() + ' · ✓ เสร็จ (Enter) หรือ ยกเลิก (Esc)')
 }

 function leave(ok = true) {
  if (!place) return;
  const p = place;
  place = null;
  grab = null;
  if (!ok) {
   M = JSON.parse(p.before);
   dirty = true;
   undoS.length = Math.min(undoS.length, p.mark);
   redoS = [];
   status('ยกเลิกแล้ว · คืนค่าเหมือนก่อนเปิด')
  } else {
   if (snap() === p.before) undoS.length = Math.min(undoS.length, p.mark);
   status('บันทึกแล้ว · กด ⬆ push เมื่อพร้อม')
  }
  save();
  render()
 }
 const placeName = () => !place ? '' : place.type === 'room' ? 'พื้น / ห้อง' : stOf(place.id)?.name || 'จุดทำงาน';

 function shake() {
  panel.classList.remove('pb-shake');
  void panel.offsetWidth;
  panel.classList.add('pb-shake');
  status('กำลังแก้ ' + placeName() + ' · กด ✓ เสร็จ ก่อนไปแก้ที่อื่น')
 }

 /* ---------- pointer (runs before the play handlers on the canvas) ---------- */
 function topHit(p) {
  for (let k = hits.length - 1; k >= 0; k--) {
   const h = hits[k],
    r = h.r;
   if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) return h
  }
  return null
 }

 function cornerAt(pts, p) {
  return pts.findIndex(q => near(q, p, 14))
 }

 function moveSet(st) { // a station and the decorations it owns
  return {
   st,
   props: ownProps(st.id).map(([o]) => o),
   orig: [st, ...ownProps(st.id).map(([o]) => o)].map(o => ({
    u: o.u,
    v: o.v
   }))
  }
 }
 addEventListener('pointerdown', e => {
  if (e.target !== cv || !editing || e.button !== 0) return;
  const p = world(e),
   q = inv(p.x, p.y),
   take = (g0, extra = {}) => {
    e.stopPropagation();
    e.preventDefault();
    grab = {
     id: e.pointerId,
     start: q,
     moved: false,
     ...g0,
     ...extra
    }
   };
  if (tool === 'chars') return;
  if (!place) {
   const ex = project(M.exit.u, M.exit.v);
   if (near(ex, p, 12)) return take({
    kind: 'press',
    open: {
     type: 'room',
     tab: 'exit'
    }
   }, {
    x: e.clientX,
    y: e.clientY
   });
   const h = topHit(p);
   if (!h) return;
   if (h.type === 'station') {
    const s = M.stations[h.i];
    return take({
     kind: 'station',
     open: {
      type: 'station',
      id: s.id
     },
     set: moveSet(s)
    }, {
     x: e.clientX,
     y: e.clientY
    })
   }
   const o = M.props[h.i],
    open = o.owner && stOf(o.owner) ? {
     type: 'station',
     id: o.owner,
     tab: 'props',
     sel: [h.i]
    } : {
     type: 'room',
     tab: 'props',
     sel: [h.i]
    };
   return take({
    kind: 'props',
    open,
    keys: [h.i],
    orig: [{
     u: o.u,
     v: o.v
    }]
   }, {
    x: e.clientX,
    y: e.clientY
   })
  }
  // inside a place
  if (place.type === 'station') {
   const s = stOf(place.id);
   if (!s) return;
   if (place.tab === 'base') {
    const c = cornerAt(basePts(s), p);
    if (c >= 0) return take({
     kind: 'base',
     c
    })
   }
   if (s.vendor?.kind && near(project(vendorPos(s).u, vendorPos(s).v), p, 13)) {   /* v98.554 · drag the vendor */
    if (place.tab !== 'vendor') { place.tab = 'vendor'; render() }
    const df = window.vendorDefault(s); return take({ kind: 'vendor', orig: { du: s.vendor.du ?? df.du, dv: s.vendor.dv ?? df.dv } })
   }
   if (near(project(door(s).u, door(s).v), p, 13)) {
    if (place.tab !== 'door') {
     place.tab = 'door';
     render()
    }
    return take({
     kind: 'door',
     orig: {
      ...s.door
     }
    })
   }
  } else {
   if (place.tab === 'floor') {
    const c = cornerAt(floorPts(), p);
    if (c >= 0) return take({
     kind: 'floor',
     c
    })
   }
   if (near(project(M.exit.u, M.exit.v), p, 13)) {
    if (place.tab !== 'exit') {
     place.tab = 'exit';
     render()
    }
    return take({
     kind: 'exit',
     orig: {
      ...M.exit
     }
    })
   }
  }
  const h = topHit(p);
  if (h?.type === 'prop' && inPlace(h)) {
   if (e.shiftKey) {
    e.stopPropagation();
    e.preventDefault();
    const k = place.sel.indexOf(h.i);
    if (k < 0) place.sel.push(h.i);
    else place.sel.splice(k, 1);
    place.tab = 'props';
    render();
    return
   }
   if (!place.sel.includes(h.i)) place.sel = [h.i];
   if (place.tab !== 'props') place.tab = 'props';
   render();
   return take({
    kind: 'props',
    keys: [...place.sel],
    orig: place.sel.map(i => ({
     u: M.props[i].u,
     v: M.props[i].v
    }))
   })
  }
  if (h?.type === 'station' && place.type === 'station' && M.stations[h.i]?.id === place.id) {
   place.sel = [];
   place.tab = 'art';
   render();
   return take({
    kind: 'station',
    set: moveSet(M.stations[h.i])
   })
  }
  if (h) {
   e.stopPropagation();
   e.preventDefault();
   shake()
  } // empty floor → camera pan (play handler)
 }, true);
 addEventListener('pointermove', e => {
  if (!editing || e.target !== cv && !grab) return;
  const p = world(e);
  if (!grab) {
   const h = topHit(p);
   if (place) {
    hover = null;
    hoverProp = h?.type === 'prop' && inPlace(h) ? h.i : null
   } else {
    hoverProp = null;
    hover = tool === 'select' ? h && {
     type: h.type,
     i: h.i
    } : null
   }
   cv.style.cursor = (place ? hoverProp != null : !!hover) ? 'pointer' : 'grab';
   return
  }
  if (e.pointerId !== grab.id) return;
  if (!grab.moved) {
   if (grab.x != null ? Math.hypot(e.clientX - grab.x, e.clientY - grab.y) < 5 : false) return;
   if (grab.kind === 'press') return;
   grab.moved = true;
   checkpoint()
  }
  const q = inv(p.x, p.y),
   du = q4(q.u - grab.start.u),
   dv = q4(q.v - grab.start.v);
  if (grab.kind === 'station') {
   [grab.set.st, ...grab.set.props].forEach((o, k) => {
    o.u = grab.set.orig[k].u + du;
    o.v = grab.set.orig[k].v + dv
   })
  } else if (grab.kind === 'props') grab.keys.forEach((i, k) => {
   if (M.props[i]) {
    M.props[i].u = grab.orig[k].u + du;
    M.props[i].v = grab.orig[k].v + dv
   }
  });
  else if (grab.kind === 'vendor') {
   const s = stOf(place.id); s.vendor = { ...s.vendor, du: +(grab.orig.du + du).toFixed(2), dv: +(grab.orig.dv + dv).toFixed(2) }
  } else if (grab.kind === 'door') {
   const s = stOf(place.id);
   s.door = {
    du: grab.orig.du + du,
    dv: grab.orig.dv + dv
   }
  } else if (grab.kind === 'exit') M.exit = {
   u: grab.orig.u + du,
   v: grab.orig.v + dv
  };
  else if (grab.kind === 'base') {
   const s = stOf(place.id);
   s.w = Math.max(.3, Math.min(5, Math.round(Math.abs(q.u - s.u) * 10) / 10));
   s.d = Math.max(.3, Math.min(5, Math.round(Math.abs(q.v - s.v) * 10) / 10))
  } else if (grab.kind === 'floor') {
   const F = M.floor;
   F.w = Math.max(3, Math.min(16, Math.round(Math.abs(q.u) * 2) / 2));
   F.d = Math.max(3, Math.min(16, Math.round((grab.c >= 2 ? Math.abs(q.v - 1) : Math.abs(q.v)) * 2) / 2));
   dirty = true
  }
 }, true);
 addEventListener('pointerup', e => {
  if (!grab || e.pointerId !== grab.id) return;
  const g0 = grab;
  grab = null;
  if (!g0.moved) {
   if (g0.open) enter(g0.open);
   return
  }
  save();
  render()
 }, true);

 /* ---------- keys ---------- */
 addEventListener('keydown', e => {
  if (!editing && !(e.key === 't' || e.key === 'T')) return;
  if (e.target.closest?.('input,select,textarea') || document.querySelector('dialog[open]')) return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
   e.preventDefault();
   e.shiftKey ? doRedo() : doUndo();
   return
  }
  if ((e.ctrlKey || e.metaKey) && place) {const k=e.key.toLowerCase();if(k==='c'){e.preventDefault();copySelected();return}if(k==='v'){e.preventDefault();pasteSelected();return}if(k==='d'){e.preventDefault();duplicateSelected();return}}
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if(place&&place.sel?.length&&(e.key==='PageUp'||e.key==='PageDown')){e.preventDefault();groupStep('layer',e.key==='PageUp'?1:-1);return}
  if(place&&place.sel?.length&&(e.key==='+'||e.key==='='||e.key==='-')){e.preventDefault();groupStep('size',e.key==='-'?-1:1);return}
  if(place&&place.sel?.length&&(e.key==='r'||e.key==='R')){e.preventDefault();transformSelected('rotate');return}
  if(place&&place.sel?.length&&(e.key==='f'||e.key==='F')){e.preventDefault();transformSelected('flip');return}
  if (place) {
   if (e.key === 'Enter') {
    e.preventDefault();
    leave(true);
    return
   }
   if (e.key === 'Escape') {
    e.preventDefault();
    if (place.sel.length) {
     place.sel = [];
     render()
    } else if (snap() === place.before || confirm('ยกเลิกการแก้ทั้งหมดของ ' + placeName() + '?')) leave(false);
    return
   }
   if (e.key === 'Delete' || e.key === 'Backspace') {
    e.preventDefault();
    delProps();
    return
   }
   const k = {
    ArrowLeft: [-.25, .25],
    ArrowRight: [.25, -.25],
    ArrowUp: [-.25, -.25],
    ArrowDown: [.25, .25]
   } [e.key];
   if (k) {
    e.preventDefault();
    const n = e.shiftKey ? 4 : 1;
    checkpoint();
    const list = place.sel.length ? place.sel.map(i => M.props[i]) : place.type === 'station' ? (() => {
     const s = stOf(place.id);
     return [s, ...ownProps(s.id).map(([o]) => o)]
    })() : [];
    for (const o of list)
     if (o) {
      o.u += k[0] * n;
      o.v += k[1] * n
     } save();
    return
   }
  }
  if (e.key === '1') setTool('select');
  else if (e.key === '2') setTool('chars');
  else if (e.key === 't' || e.key === 'T') toggleTest()
 });

 function setTool(t) {
  if (!editing) toggleTest();
  if (place) leave(true);
  tool = t;
  render()
 }

 function toggleTest() {
  if (place) leave(true);
  editing = !editing;
  path = [];
  target = null;
  hidePick();
  if (!editing) {
   hero.u = M.exit.u;
   hero.v = M.exit.v - .6;
   status('ทดสอบเดิน · คลิกจุดทำงานเพื่อเดินไปใช้ (ในหน้านี้จะไม่ทำงานจริง)')
  } else status('โหมดแก้ไข');
  render()
 }

 function delProps() {
  if (!place?.sel.length) return;
  checkpoint();
  const kill = new Set(place.sel);
  M.props = M.props.filter((_, i) => !kill.has(i));
  place.sel = [];
  save();
  render()
 }

 /* ---------- top bar ---------- */
 const bar = document.createElement('div');
 bar.id = 'placeTools';
 bar.innerHTML = `<select id="pbMap" title="เลือกแผนที่ย่อย · แบ่งตามเมือง · ✔ มีแมพแล้ว · ＋ ยังไม่มี (เลือกแล้วสร้างห้องว่างให้)">${mapOptions()}</select><i></i>
 <button data-t="select"><b>👆</b><span>เลือก / ย้าย</span><kbd>1</kbd></button><button data-t="chars"><b>👤</b><span>ตัวละคร</span><kbd>2</kbd></button><i></i>
 <button data-a="undo"><b>↶</b><span>ย้อน</span></button><button data-a="redo"><b>↷</b><span>ทำซ้ำ</span></button><button data-a="fit"><b>⤢</b><span>ดูทั้งหมด</span></button><i></i>
 <button data-a="test"><b>▶</b><span>ทดสอบ</span><kbd>T</kbd></button><button data-a="push" class="pp" title="บันทึกลง Cart (ยังไม่ push ขึ้นเกม — กด Cart to Push ที่แถบบนเพื่อส่งจริง)"><b>🛒</b><span>To Cart</span></button>`;
 document.body.append(bar);
 if (window.GitHubPush) {
  const s = GitHubPush.settingsButton();
  s.innerHTML = '<b>⚙</b><span>GitHub</span>';
  s.title = 'ตั้งค่า GitHub (token / repo)';
  bar.append(s)
 }
 if (window.GroundPaint && window.PlacePaint) GroundPaint.ui(PlacePaint, { bar: () => bar, canvas: cv, toWorld: e => world(e), before: () => checkpoint(), after: j => { if (j) M.ground = j; else delete M.ground; save() }, ensureEdit: () => { if (!editing) toggleTest() }, onOpen: () => { if (place) leave(true); tool = 'select' } });
 bar.querySelector('#pbMap').onchange = e => {
  if (place) leave(true);
  persist();
  const op = e.target.selectedOptions[0];
  if (op && op.dataset.new === '1' && window.PlaceCatalog) {   /* v98.526 · first visit to a place that has no sub-map yet: an empty room from the same template as ＋ สถานที่ใหม่ */
   try { const A = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; if (!A[op.value]) { A[op.value] = window.PlaceCatalog.template(op.dataset.name, op.dataset.town); localStorage.setItem(KEY, JSON.stringify(A)) } } catch (err) { alert('สร้างแมพย่อยไม่สำเร็จ'); return }
  }
  location.search = '?edit=1&place=' + e.target.value
 };
 bar.onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.t) setTool(b.dataset.t);
  else if (b.dataset.a === 'undo') doUndo();
  else if (b.dataset.a === 'redo') doRedo();
  else if (b.dataset.a === 'fit') fitView();
  else if (b.dataset.a === 'test') toggleTest();
  else if (b.dataset.a === 'push') pushMaps()
 };
 async function pushMaps() {
  if (place) leave(true);
  persist();
  if (!GitHubPush.config().token) {
   GitHubPush.openSettings();
   return
  }
  try {
   const sha = await GitHubPush.pushSettings([KEY, 'map-char-scale-v1', 'place-art-frames-v1', 'art-lights-v1', 'art-meta-v1', 'asset-hero-ratio-v1'], 'แผนที่ย่อย', [], status);
   status(sha ? '⬆ push แผนที่ย่อยแล้ว · ' + sha : 'ไม่มีค่าที่ต้อง push')
  } catch (err) {
   status('push ไม่สำเร็จ: ' + err.message)
  }
 }

 /* ---------- side panel ---------- */
 const css = document.createElement('style');
 css.textContent = `#edit{display:none!important}
#placeTools{position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:9;display:flex;gap:4px;align-items:stretch;background:#1b302af2;border:1px solid #b9c48f;border-radius:12px;padding:5px;box-shadow:0 8px 24px #0006}#placeTools button{display:flex;flex-direction:column;align-items:center;gap:1px;min-width:60px;padding:5px 6px;font-size:11px;position:relative;border-radius:8px}#placeTools b{font-size:17px;line-height:1.1}#placeTools kbd{position:absolute;right:3px;top:2px;font-size:9px;color:#9fb19a;font-family:inherit}#placeTools .on{background:#e5c06b;color:#1b302a;border-color:#e5c06b}#placeTools i{width:1px;background:#4d6656;margin:2px 3px}#placeTools .pp{background:#c9893a;color:#fff;border-color:#8a5a20}#placeTools select{padding:4px 8px;border-radius:8px;background:#132621;color:#f3ead0;border:1px solid #7f9170;font:inherit}
#pbPanel{position:fixed;right:14px;top:78px;z-index:9;width:340px;max-height:calc(100dvh - 96px);display:flex;flex-direction:column;background:#1b302af7;color:#f3ead0;border:1px solid #b9c48f;border-radius:12px;font-size:12px;box-shadow:0 10px 30px #0006}#pbPanel[hidden]{display:none}
#pbPanel .head{padding:11px 12px 0}#pbPanel .body{overflow:auto;padding:10px 12px 12px;flex:1}#pbPanel h3{margin:0 0 3px;font-size:16px;color:#fff0c7}#pbPanel .sub{color:#c9d2b8;margin:0 0 8px;line-height:1.55}#pbPanel .chip{display:inline-block;background:#e5c06b;color:#1b302a;border-radius:20px;padding:1px 8px;font-size:11px;margin-left:6px;vertical-align:2px}
#pbPanel .tabs{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:3px;margin:8px 0 0}#pbPanel .tabs button{padding:6px 2px;font-size:11px;border-radius:8px 8px 0 0;background:#132621}#pbPanel .tabs button.on{background:#e5c06b;color:#1b302a;border-color:#e5c06b}
#pbPanel label{display:grid;grid-template-columns:96px 1fr 46px;gap:6px;align-items:center;margin:6px 0}#pbPanel label.two{grid-template-columns:96px 1fr}#pbPanel label.chk{display:flex;gap:6px}#pbPanel input[type=range]{width:100%}#pbPanel select,#pbPanel input[type=text]{width:100%;padding:5px;background:#132621;color:inherit;border:1px solid #7f9170;border-radius:6px;font:inherit}
#pbPanel .row{display:flex;gap:5px;flex-wrap:wrap;margin:7px 0}#pbPanel button{padding:6px 9px;font-size:12px}#pbPanel hr{border:0;border-top:1px solid #4d6656;margin:10px 0}#pbPanel output{text-align:right}#pbPanel b.sec{display:block;margin:4px 0 2px;color:#fff0c7}
#pbPanel .art{display:flex;gap:10px;align-items:center;background:#132621;border:1px solid #4d6656;border-radius:10px;padding:8px}#pbPanel .th{width:112px;height:92px;flex:none;display:grid;place-items:center;background:repeating-conic-gradient(#20372e 0 25%,#1a2f27 0 50%) 0 0/16px 16px;border-radius:8px}#pbPanel .th img{max-width:104px;max-height:86px}#pbPanel canvas{width:auto;height:auto}
#pbPanel .foot{display:flex;gap:6px;padding:10px 12px;border-top:1px solid #4d6656;background:#16281f;border-radius:0 0 12px 12px}#pbPanel .foot button{flex:1;padding:9px;font-size:13px}#pbPanel .foot .reset{flex:none}#pbPanel .ok{background:#4f7a3c;border-color:#b8d39a}#pbPanel .cancel{background:#5b3a30;border-color:#c49a8a}
#pbPanel .items{display:grid;gap:3px;max-height:280px;overflow:auto}#pbPanel .items button{display:flex;align-items:center;gap:8px;text-align:left}#pbPanel .items button.on{border-color:#9ff3f5;background:#24443d}#pbPanel .mini{width:44px;height:36px;flex:none;display:grid;place-items:center;background:#132621;border-radius:6px;overflow:hidden}#pbPanel .mini canvas,#pbPanel .mini img{max-width:44px!important;max-height:36px!important}#pbPanel .items small{color:#c9d2b8}
#pbPanel .acts{display:grid;grid-template-columns:1fr 1fr;gap:2px 8px}#pbPanel .acts label{display:flex;gap:5px;margin:2px 0}
#pbPanel.pb-shake{animation:pbShake .35s}@keyframes pbShake{20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}
#pbPick{width:min(760px,94vw);max-height:86vh;padding:0;border:1px solid #b9c48f;border-radius:14px;background:#1b302a;color:#f3ead0}#pbPick::backdrop{background:#071c17aa}#pbPick .pk-head{display:flex;gap:8px;align-items:center;padding:12px;border-bottom:1px solid #4d6656}#pbPick .pk-head b{flex:1;font-size:15px;color:#fff0c7}#pbPick .pk-tabs{display:flex;gap:4px;flex-wrap:wrap;padding:8px 12px}#pbPick .pk-tabs .on{background:#e5c06b;color:#1b302a}#pbPick .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px;padding:12px;overflow:auto;max-height:60vh}#pbPick .grid button{display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px;background:#132621}#pbPick .grid .cur{border-color:#9ff3f5}#pbPick .th{width:112px;height:92px;display:grid;place-items:center;background:repeating-conic-gradient(#20372e 0 25%,#1a2f27 0 50%) 0 0/16px 16px;border-radius:8px}#pbPick img{max-width:104px;max-height:86px}`;
 document.head.append(css);
 const panel = document.createElement('section');
 panel.id = 'pbPanel';
 document.body.append(panel);
 /* v98.562 · picture slant, the same four numbers as Object Workshop / Asset Studio: ix = แกนเฉียง ↗↙ (%) · iy = แกนเฉียง ↖↘ (%) · sky = เอียงฐาน ° (ยกขอบขวา) · skx = เอียงเสา ° (บิดแนวตั้ง)
    drawn as scale(ix, iy) then transform(1, tan sky, tan skx, 1) (village-place.html drawArt) · 📐 วัด/ปรับมุมฐาน = the same 3-point 2:1 base fit. Bends the drawing only — the order / block frames stay. */
 const SLANT_KEYS = ['ix', 'iy', 'skx', 'sky'];
 const slantRows = o => `<b class="sec">เอียงภาพ (แบบ Asset Studio)</b><div class="two2" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 8px">
  <label style="display:block;min-width:0;font-size:12px">แกนเฉียง ↗↙ (%)<input style="width:100%;box-sizing:border-box" type="number" data-sl="ix" min="50" max="200" step="1" value="${+((o.ix ?? 1) * 100).toFixed(2)}"></label><label style="display:block;min-width:0;font-size:12px">แกนเฉียง ↖↘ (%)<input style="width:100%;box-sizing:border-box" type="number" data-sl="iy" min="50" max="200" step="1" value="${+((o.iy ?? 1) * 100).toFixed(2)}"></label>
  <label style="display:block;min-width:0;font-size:12px">เอียงฐาน ° (ยกขอบขวา)<input style="width:100%;box-sizing:border-box" type="number" data-sl="sky" min="-60" max="60" step="0.5" value="${+(o.sky || 0).toFixed(2)}"></label><label style="display:block;min-width:0;font-size:12px">เอียงเสา ° (บิดแนวตั้ง)<input style="width:100%;box-sizing:border-box" type="number" data-sl="skx" min="-60" max="60" step="0.5" value="${+(o.skx || 0).toFixed(2)}"></label></div>
  <div class="row"><button id="slFit" title="จิ้ม 3 จุดที่ขอบฐานของภาพ แล้วปรับมุมฐานเป็น 2:1">📐 วัด/ปรับมุมฐาน</button><button id="slReset">⟲ คืนค่าเอียง</button></div>`;
 function bindSlant(body, o) {
  body.querySelectorAll('[data-sl]').forEach(i => i.onchange = once(() => { const k = i.dataset.sl, v = +i.value; if (!Number.isFinite(v)) return; if (k === 'ix' || k === 'iy') { const r = Math.max(.5, Math.min(2, v / 100)); if (Math.abs(r - 1) < .0005) delete o[k]; else o[k] = +r.toFixed(4) } else if (Math.abs(v) < .005) delete o[k]; else o[k] = +Math.max(-60, Math.min(60, v)).toFixed(2) }));
  act('#slReset', once(() => { for (const k of SLANT_KEYS) delete o[k] }));
  act('#slFit', () => openBaseFit(o))
 }
 /* the 3-point base fit (same maths as Object Workshop bfApplyMode): click left corner · front (lowest) corner · right corner of the picture's base → angles of the two edges → balance (2:1) / keep height / keep width */
 function openBaseFit(o) {
  let d = document.getElementById('pbFit'); if (!d) { d = document.createElement('dialog'); d.id = 'pbFit'; d.style.cssText = 'background:#1b2a23;color:#eef2dc;border:1px solid #6f8b5b;border-radius:12px;padding:12px;font:13px AgThai,system-ui,sans-serif;max-width:94vw'; document.body.append(d) }
  const CW = 620, CH = 520, Z = Math.min(4, 360 / Math.max(60, (o.width || 110) * (o.s || 1)) * 1.4), pts = [];
  d.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><b>📐 ปรับมุมฐานเป็น 2:1</b><button id="bfX">ปิด (Esc)</button></div><p style="margin:6px 0">จิ้ม 3 จุดตามขอบฐานของภาพ: <b>ซ้าย → หน้าสุด (ต่ำสุด) → ขวา</b> · ลากจุดปรับได้ · ดับเบิลคลิกจุด = ลบ</p><canvas id="bfCv" width="${CW}" height="${CH}" style="background:repeating-conic-gradient(#2d3a33 0 25%,#26322c 0 50%) 0 0/20px 20px;border:1px solid #4d6656;border-radius:8px;cursor:crosshair;display:block;margin:0 auto;width:auto;height:auto;max-width:100%;max-height:58vh"></canvas><p id="bfMsg" style="margin:6px 0;color:#b9d6a0">ยังไม่มีจุด</p><div class="row" style="display:flex;gap:6px;flex-wrap:wrap"><button data-m="b" disabled>ปรับ 2:1 (สมดุล)</button><button data-m="h" disabled>รักษาความสูง</button><button data-m="w" disabled>รักษาความกว้าง</button><button id="bfClr">ล้างจุด</button></div>`;
  const cv2 = d.querySelector('#bfCv'), q = cv2.getContext('2d'), msg = d.querySelector('#bfMsg');
  const E = () => pts.length === 3 ? window.PieceGeometry.edges(pts) : null;
  function paint() {
   q.clearRect(0, 0, CW, CH); q.save(); q.translate(CW / 2, CH * .82); q.scale(Z, Z);
   const main = g; g = q; try { const p0 = project(0, 0); q.translate(-p0.x, -p0.y); drawArt(o.art, 0, 0, o.width || 110, o.s || 1, o.f, 0, null, o) } catch (e) { } finally { g = main } q.restore();
   const e = E();
   if (e) { q.setLineDash([8, 6]); q.strokeStyle = '#39e07a'; q.lineWidth = 2; q.beginPath(); q.moveTo(e.M.x, e.M.y); q.lineTo(e.M.x + 700, e.M.y - 350); q.moveTo(e.M.x, e.M.y); q.lineTo(e.M.x - 700, e.M.y - 350); q.stroke(); q.setLineDash([]) }
   if (pts.length > 1) { const s2 = pts.slice().sort((a, b) => a.x - b.x); q.strokeStyle = '#ffd166'; q.lineWidth = 2; q.beginPath(); s2.forEach((a, i) => q[i ? 'lineTo' : 'moveTo'](a.x, a.y)); q.stroke() }
   q.fillStyle = '#ffd166'; for (const a of pts) { q.beginPath(); q.arc(a.x, a.y, 5, 0, 7); q.fill() }
   if (e) { q.fillStyle = '#fff'; q.font = 'bold 14px AgThai,system-ui'; q.textAlign = 'center'; q.fillText(e.a1.toFixed(1) + '°', (e.L.x + e.M.x) / 2 - 22, (e.L.y + e.M.y) / 2 + 22); q.fillText(e.a2.toFixed(1) + '°', (e.R.x + e.M.x) / 2 + 22, (e.R.y + e.M.y) / 2 + 22) }
   msg.textContent = e ? (e.ok ? `ขอบฐานซ้าย ${e.a1.toFixed(1)}° · ขวา ${e.a2.toFixed(1)}° → เป้า 26.57° ทั้งสองด้าน` : 'จุดวางไม่เป็นรูปฐาน (ขอบสองด้านต้องเอียงเข้าหาจุดหน้าสุด)') : `ยังขาดอีก ${3 - pts.length} จุด`;
   d.querySelectorAll('[data-m]').forEach(b => b.disabled = !(e && e.ok))
  }
  let dragI = -1;
  const at = ev => { const r = cv2.getBoundingClientRect(); return { x: (ev.clientX - r.left) * CW / r.width, y: (ev.clientY - r.top) * CH / r.height } };
  cv2.onpointerdown = ev => { const p = at(ev), k = pts.findIndex(a => Math.hypot(a.x - p.x, a.y - p.y) < 9); if (k >= 0) { dragI = k; cv2.setPointerCapture(ev.pointerId); return } if (pts.length < 3) { pts.push(p); dragI = pts.length - 1; cv2.setPointerCapture(ev.pointerId); paint() } };
  cv2.onpointermove = ev => { if (dragI >= 0) { pts[dragI] = at(ev); paint() } };
  cv2.onpointerup = () => { dragI = -1 };
  cv2.ondblclick = ev => { const p = at(ev), k = pts.findIndex(a => Math.hypot(a.x - p.x, a.y - p.y) < 9); if (k >= 0) { pts.splice(k, 1); paint() } };
  d.querySelector('#bfClr').onclick = () => { pts.length = 0; paint() };
  d.querySelector('#bfX').onclick = () => d.close();
  d.querySelectorAll('[data-m]').forEach(b => b.onclick = () => {
   const e = E(); if (!e || !e.ok) return; const m1 = e.m1, m2 = e.m2, k = m1 - m2, mode = b.dataset.m; let a, dd; if (mode === 'h') { dd = 1; a = k } else if (mode === 'w') { a = 1; dd = 1 / k } else { a = Math.sqrt(k); dd = 1 / a }
   const c = -dd * (m1 + m2) / 2, ix = o.ix ?? 1, iy = o.iy ?? 1, tX = Math.tan((o.skx || 0) * Math.PI / 180), tY = Math.tan((o.sky || 0) * Math.PI / 180),
    mul = (A, B) => [[A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]], [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]]],
    M = mul([[ix, 0], [0, iy]], [[1, tX], [tY, 1]]), N = mul([[a, 0], [c, dd]], M);   /* screen-space correction applied after the current matrix */
   if (!(N[0][0] > 0 && N[1][1] > 0)) { msg.textContent = 'ปรับอัตโนมัติไม่ได้กับค่าปัจจุบัน — ลองคืนค่าเอียงก่อน'; return }
   once(() => { const r = (v, n = 4) => +v.toFixed(n); o.ix = r(N[0][0]); o.iy = r(N[1][1]); o.skx = r(Math.atan(N[0][1] / N[0][0]) * 180 / Math.PI, 2); o.sky = r(Math.atan(N[1][0] / N[1][1]) * 180 / Math.PI, 2); for (const kk of SLANT_KEYS) if ((kk === 'ix' || kk === 'iy') ? Math.abs(o[kk] - 1) < .0005 : Math.abs(o[kk]) < .005) delete o[kk] })();
   d.close(); status('ปรับมุมฐานเป็น 2:1 แล้ว — ย้อนกลับได้ (Ctrl+Z)')
  });
  paint(); d.showModal()
 }
 const pct = x => Math.round(x * 100) + '%',
  one = x => (+x).toFixed(1);
 const sl = (k, l, v, a, b, st, f = x => x) => `<label>${l}<input type="range" data-k="${k}" data-f="${f===pct?'pct':f===one?'one':''}" min="${a}" max="${b}" step="${st}" value="${v}"><output>${f(v)}</output></label>`;
 const act = (sel, fn) => {
  const b = panel.querySelector(sel);
  if (b) b.onclick = fn
 };
 /* v98.576 · AssetSize (js/asset-size.js): each picture remembers how big it is next to the hero — a NEW piece starts at that size, resizing one stores the new number */
 const artSrc = a => { try { return typeof imgOf === 'function' && a && !/^code:/.test(a) ? (imgOf(a)?.src || '') : '' } catch (e) { return '' } };
 const startW = (a, fb) => { const k = artSrc(a), r = k && window.AssetSize?.get(k); return r ? Math.max(30, Math.round(r * AssetSize.heroPx('place'))) : (typeof artWidth === 'function' ? artWidth(a, fb) : (a.startsWith('vt:') ? 400 : fb || 110)) };
 const recSize = o => { const k = artSrc(o?.art); if (k && window.AssetSize) AssetSize.record(k, (+o.width || 110) * (+o.s || 1), 'place') };
 const sizeKey = k => k === 'width' || k === 's';
 const once = fn => () => {
  checkpoint();
  fn();
  dirty = true;
  save();
  render()
 };

 function sliders(write, done) {
  panel.querySelectorAll('input[type=range][data-k]').forEach(i => {
   i.oninput = () => {
    if (!sliding) {
     checkpoint();
     sliding = true
    }
    write(i.dataset.k, +i.value);
    const f = i.dataset.f === 'pct' ? pct : i.dataset.f === 'one' ? one : x => x;
    i.nextElementSibling.textContent = f(+i.value)
   };
   i.onchange = () => {
    sliding = false;
    done?.(i.dataset.k);
    save()
   }
  })
 }

 function thumbInto(slot, a, w) {
  if (slot) putThumb(slot, a, w)
 }

 function render() {
  bar.querySelectorAll('[data-t]').forEach(b => b.classList.toggle('on', editing && b.dataset.t === tool));
  bar.querySelector('[data-a=test]').classList.toggle('on', !editing);
  $('shortcuts').style.display = editing ? 'none' : '';
  panel.hidden = !editing;
  if (!editing) return;
  if (place) return renderPlace();
  if (tool === 'chars') return renderChars();
  renderMap()
 }

 function renderMap() {
  const loose = M.props.filter(o => !o.owner).length;
  panel.innerHTML = `<div class="body"><h3>🗺 ${M.name}</h3><p class="sub">ชี้จุดทำงาน = เห็นกรอบขาว · <b>คลิก</b> = เปิดแก้ทุกอย่างของจุดนั้น · <b>ลาก</b> = ย้ายทั้งจุด (ของประดับของจุดตามไปด้วย)</p>
  <b class="sec">จุดทำงาน</b><div class="items">${M.stations.map((s,i)=>`<button data-st="${s.id}"><span class="mini"></span><span style="flex:1">${s.name}</span><small>${s.actions.map(a=>ACTIONS[a]).join(', ')}</small></button>`).join('')}</div>
  <div class="row"><button id="mRoom">🏠 พื้น / ห้อง · ทางออก · ของประดับทั่วไป (${loose})</button><button id="mAdd" style="background:#4f7a3c;border-color:#b8d39a">＋ จุดทำงานใหม่…</button></div><hr>
  <div class="row"><button id="mReset">คืนแผนที่นี้เป็นค่าเริ่มต้น</button></div></div>`;
  panel.querySelectorAll('[data-st]').forEach(b => {
   const s = stOf(b.dataset.st);
   thumbInto(b.querySelector('.mini'), s.art, s.width || 120);
   b.onmouseenter = () => hover = {
    type: 'station',
    i: stIndex(s.id)
   };
   b.onmouseleave = () => hover = null;
   b.onclick = () => enter({
    type: 'station',
    id: s.id
   })
  });
  act('#mRoom', () => enter({
   type: 'room',
   tab: 'floor'
  }));
  act('#mAdd', () => openArtPicker('ภาพของจุดทำงานใหม่', '', a => {
   checkpoint();
   const id = 'st' + Date.now().toString(36);
   M.stations.push({
    id,
    name: 'จุดทำงานใหม่',
    actions: [Object.keys(ACTIONS)[0]],
    u: 0,
    v: 0,
    w: .8,
    d: .8,
    door: {
     du: 0,
     dv: 1.6
    },
    art: a,
    width: startW(a, 120)   /* v98.434 · catalogue width · v98.576 · the picture's own size next to the hero */
   });
   save();
   enter({
    type: 'station',
    id,
    tab: 'door'
   })
  }));
  act('#mReset', () => {
   if (!confirm('คืนแผนที่ ' + M.name + ' เป็นค่าเริ่มต้นทั้งหมด?')) return;
   once(() => {
    const cast = M.cast;
    M = window.defaultMap ? defaultMap(PLACE) : copy(DEFAULTS[PLACE]);
    if (cast) M.cast = cast;
    window.PlacePaint?.load(null)
   })()
  })
 }

 function renderChars() {
  const own = M.cast?.hero,
   c = heroCast(),
   heroSrc = c.img || (typeof TACTICS_SPRITES !== 'undefined' ? TACTICS_SPRITES.directions?.SE?.idle?.src : '');
  panel.innerHTML = `<div class="body"><h3>👤 ตัวละครใน${M.name}</h3><p class="sub">ค่าในหน้านี้ใช้เฉพาะแผนที่นี้ · ถ้าติ๊ก "ตามหมู่บ้าน" จะใช้ขนาดและภาพเดียวกับหมู่บ้าน</p>
  <b class="sec">ตัวเอก</b><div class="art"><span class="th">${heroSrc?`<img src="${heroSrc}">`:''}</span><div><label class="chk"><input type="checkbox" id="cFollow" ${own?'':'checked'}> ตามหมู่บ้าน</label>${own?`<div class="row"><button id="cSwap">เปลี่ยนภาพ…</button>${own.img?'<button id="cOrig">ใช้ภาพเดิม</button>':''}</div>`:''}</div></div>
  ${sl('s','ขนาดตัวละครทั้งแผนที่',window.placeScale?placeScale():(c.s||1),.4,4,.05,pct)}<p class="sub">ตัวคูณเดียวสำหรับตัวละครทุกตัวในแผนที่นี้ (ไม่ตั้ง = ตามหมู่บ้าน) · สัดส่วนระหว่างตัวละครตั้งที่ ⚖ Scale Lineup</p>${own?.img?`<label class="chk"><input type="checkbox" id="cFlip" ${own.flip?'checked':''}> กลับด้านภาพ</label>`:''}</div>`;
  panel.querySelector('#cFollow').onchange = e => once(() => {
   if (e.target.checked) {
    if (M.cast) delete M.cast.hero;
    if (M.cast && !Object.keys(M.cast).length) delete M.cast
   } else {
    M.cast = M.cast || {};
    M.cast.hero = {
     s: +(VILLAGE_HERO.s || 1).toFixed(2),
     ...(VILLAGE_HERO.img ? {
      img: VILLAGE_HERO.img,
      back: VILLAGE_HERO.back,
      flip: VILLAGE_HERO.flip
     } : {})
    }
   }
  })();
  sliders((k, v) => { if (k === 's' && window.MapScale) MapScale.set('place', window.PLACE_ID || (new URLSearchParams(location.search).get('place') || 'market'), v / (window.PLACE_CHAR_K || 1)) });   /* v98.139 · one multiplier per sub-map */
  act('#cSwap', () => openList('ภาพตัวเอกใน' + M.name, CAST_ART, own?.img, it => once(() => {
   M.cast.hero.img = it.id;
   if (it.back) M.cast.hero.back = it.back;
   else delete M.cast.hero.back
  })()));
  act('#cOrig', once(() => {
   delete M.cast.hero.img;
   delete M.cast.hero.back;
   delete M.cast.hero.flip
  }));
  const f = panel.querySelector('#cFlip');
  if (f) f.onchange = once(() => M.cast.hero.flip = f.checked || undefined)
 }

 function openList(title, items, cur, onPick) {
  let d = document.getElementById('pbPick');
  if (!d) {
   d = document.createElement('dialog');
   d.id = 'pbPick';
   document.body.append(d)
  }
  const groups = [...new Set(items.map(i => i.group))];
  let tab = 'ทั้งหมด';
  const draw = () => {
   d.innerHTML = `<div class="pk-head"><b>${title}</b><button data-x>ปิด (Esc)</button></div><div class="pk-tabs">${['ทั้งหมด',...groups].map(x=>`<button data-tab="${x}" class="${x===tab?'on':''}">${x}</button>`).join('')}</div><div class="grid">${items.map((it,i)=>tab==='ทั้งหมด'||it.group===tab?`<button data-i="${i}" class="${it.id===cur?'cur':''}"><span class="th"><img src="${it.id}"></span><span>${it.label}</span></button>`:'').join('')}</div>`;
   d.querySelectorAll('[data-i]').forEach(b => b.onclick = () => {
    d.close();
    onPick(items[+b.dataset.i])
   });
   d.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => {
    tab = b.dataset.tab;
    draw()
   });
   d.querySelector('[data-x]').onclick = () => d.close()
  };
  draw();
  d.showModal()
 }

 function renderPlace() {
  const st = place.type === 'station',
   s = st ? stOf(place.id) : null;
  if (st && !s) {
   place = null;
   return render()
  }
  const props = st ? ownProps(s.id) : ownProps(null);
  place.sel = place.sel.filter(i => props.some(([, k]) => k === i));
  const tabs = st ? [
   ['art', '🖼 ภาพ'],   /* v98.706 · the 🔲 ฐาน tab is gone: the blue / red frames of 🔍 แก้ละเอียด decide order and blocking */
   ['door', '🚪 จุดใช้งาน'],
   ['vendor', '🧑‍🌾 คนขาย'],
   ['props', '🪴 ของประดับ ' + props.length]
  ] : [
   ['floor', '🔲 พื้น / ผนัง'],
   ['props', '🪴 ของประดับ ' + props.length],
   ['exit', '🚪 ทางออก']
  ];
  if (!tabs.some(([t]) => t === place.tab)) place.tab = tabs[0][0];
  panel.innerHTML = `<div class="head"><h3>${placeName()}<span class="chip">${snap()!==place.before?'แก้แล้ว':'กำลังแก้'}</span></h3><p class="sub" style="margin:0">ที่อื่นถูกล็อกไว้ · ✓ เสร็จ = เก็บ · ยกเลิก = คืนทั้งหมดของ${st?'จุดนี้':'ห้องนี้'}</p>
  <div class="tabs">${tabs.map(([t,l])=>`<button data-tab="${t}" class="${place.tab===t?'on':''}">${l}</button>`).join('')}</div></div><div class="body" id="pbBody"></div>
  <div class="foot"><button class="reset" id="pReset" title="คืนค่าเริ่มต้นของ${st?'จุดนี้':'ห้องนี้'}">⟲</button><button class="ok" id="pOk">✓ เสร็จ <small>Enter</small></button><button class="cancel" id="pCancel">ยกเลิก <small>Esc</small></button></div>`;
  panel.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => {
   place.tab = b.dataset.tab;
   if (place.tab !== 'props') place.sel = [];
   render()
  });
  act('#pOk', () => leave(true));
  act('#pCancel', () => leave(false));
  act('#pReset', () => {
   if (!confirm('คืนค่าเริ่มต้นของ ' + placeName() + '?')) return;
   once(() => resetPlace(s))()
  });
  const body = panel.querySelector('#pbBody');
  if (place.tab === 'props') return tabProps(body, props, st ? s.id : null);
  if (st) ({
   art: tabArt,
   base: tabBase,
   door: tabDoor,
   vendor: tabVendor
  })[place.tab](body, s);
  else ({
   floor: tabFloor,
   exit: tabExit
  })[place.tab](body)
 }

 function resetPlace(s) {
  const D = DEFAULTS[PLACE];
  if (s) {
   const d = D.stations.find(x => x.id === s.id);
   if (d) Object.assign(s, copy(d));
   else {
    s.w = s.d = .8;
    s.door = {
     du: 0,
     dv: 1.6
    };
    s.s = 1;
    delete s.f
   }
  } else {
   M.floor = copy(D.floor);
   M.exit = copy(D.exit);
   M.name = D.name;
   M.sub = D.sub;
   M.props = [...M.props.filter(o => o.owner), ...copy(D.props)];
   place.sel = []
  }
 }

 function tabArt(body, s) {
  body.innerHTML = `<div class="art">${window.PieceDetail?.gauge?.(s.chk) || ''}<span class="th" id="aTh"></span><div><button id="aSwap">เปลี่ยนภาพ…</button> <button id="aDetail">🔍 แก้ละเอียด…</button><p class="sub" style="margin:6px 0 0">${propName(s)}</p></div></div>
  ${sl('width','ความกว้างภาพ',s.width||120,30,700,5)}${sl('s','ขนาด',s.s||1,.3,2.5,.05,pct)}${slantRows(s)}
  <label class="chk"><input type="checkbox" id="aFlip" ${s.f?'checked':''}> กลับด้านภาพ</label>
  ${zRow('sz','ชั้นของจุดทำงาน',s.z||0,'เทียบกับของประดับของจุดนี้ · ของที่เลขมากกว่าจะทับ')}
  <p class="sub">ลากตัวจุดบนแผนที่เพื่อย้าย (ของประดับของจุดนี้ตามไปด้วย) · ลูกศร = ขยับทีละ ¼ ช่อง</p>
  <hr><div class="row"><button id="aDel">ลบจุดทำงานนี้</button></div>`;
  thumbInto(body.querySelector('#aTh'), s.art, s.width || 120);
  bindZ('sz', d => { s.z = Math.max(-20, Math.min(20, (s.z || 0) + d)); if (!s.z) delete s.z });
  act('#aDetail', () => window.PieceDetail?.open('st:' + s.id));   /* v98.702 · the same asset window as a prop: picture, slant, 📐 base, blue / red frames */
  act('#aSwap', () => openArtPicker('เปลี่ยนภาพ ' + s.name, s.art, a => once(() => { if (/^code:/.test(s.art || '') && !/^code:/.test(a) && typeof artWidth === 'function') s.width = Math.max(+s.width || 0, artWidth(a)); s.art = a; if (window.AssetSize?.get(artSrc(a))) { s.width = startW(a); delete s.s } })())   /* v98.577 · a picture that knows its size next to the hero takes it when swapped in */);   /* v98.434 · code shape → picture: start at the picture's own width */
  body.querySelector('#aFlip').onchange = e => once(() => s.f = e.target.checked || undefined)();
  act('#aDel', () => {
   if (M.stations.length <= 1) {
    status('ต้องมีจุดทำงานอย่างน้อย 1 จุด');
    return
   }
   if (!confirm('ลบ ' + s.name + ' และของประดับของจุดนี้?')) return;
   checkpoint();
   M.stations = M.stations.filter(x => x !== s);
   M.props = M.props.filter(o => o.owner !== s.id);
   place = null;
   save();
   render()
  });
  bindSlant(body, s);
  sliders((k, v) => s[k] = v, k => { if (sizeKey(k)) recSize(s) })
 }

 function tabBase(body, s) {
  body.innerHTML = `<p class="sub">ฐาน = พื้นที่ที่เดินทะลุไม่ได้ · ลาก <b style="color:#7fe3ff">มุมสีฟ้า</b> บนแผนที่ หรือปรับที่นี่</p>${sl('w','กว้างฐาน',s.w,.3,5,.1,one)}${sl('d','ลึกฐาน',s.d,.3,5,.1,one)}`;
  sliders((k, v) => s[k] = v)
 }

 function tabDoor(body, s) {
  body.innerHTML = `<label class="two">ชื่อ<input type="text" id="dName" value="${s.name}"></label>
  <b class="sec">กิจกรรมที่จุดนี้</b><div class="acts">${Object.entries(ACTIONS).map(([id,l])=>`<label><input type="checkbox" data-act="${id}" ${s.actions.includes(id)?'checked':''}> ${l}</label>`).join('')}</div>
  <p class="sub">ลาก <b style="color:#9ff3f5">หมุดฟ้า</b> = จุดที่ตัวเอกยืนใช้งาน (วางลึกเข้าไปในภาพได้)</p><div class="row"><button id="dReset">คืนจุดใช้งานหน้าฐาน</button></div>`;
  body.querySelector('#dName').onchange = e => once(() => s.name = e.target.value.trim() || s.name)();
  body.querySelectorAll('[data-act]').forEach(c => c.onchange = once(() => {
   const on = [...body.querySelectorAll('[data-act]:checked')].map(x => x.dataset.act);
   s.actions = on.length ? on : [c.dataset.act]
  }));
  act('#dReset', once(() => s.door = {
   du: 0,
   dv: +(s.d + .8).toFixed(2)
  }))
 }

/* v98.554 · 🧑‍🌾 vendor: who stands at this station, where (drag the gold pin on the map or nudge), which way they look */
 const vendorPos = s => { const df = window.vendorDefault(s); return { u: s.u + (s.vendor?.du ?? df.du), v: s.v + (s.vendor?.dv ?? df.dv) } };
 function tabVendor(body, s) {
  const K = window.VENDOR_KINDS || {}, df = window.vendorDefault(s), v = s.vendor || {}, cur = v.kind || '';
  body.innerHTML = `<p class="sub">คนขายที่ยืนประจำจุดนี้ · เป็นพ่อค้า/แม่ค้าทั่วไป (ไม่ใช่ชาวบ้านมีชื่อ) · มีแค่ 2 ทิศ SW / SE · ตอนนี้วาดด้วยโค้ดชั่วคราว — ใส่ภาพจริงที่ <code>assets/village-town/vendors/&lt;แบบ&gt;-sw.webp</code> และ <code>-se.webp</code> (ผืน 384×384 เท้าที่ y=360) ระบบใช้ภาพแทนโค้ดเอง · ลาก <b style="color:#ffd166">หมุดทอง</b> บนแมพเพื่อย้ายที่ยืน · คลิกคนขายในเกม = ใช้จุดนี้</p>
  <label class="two">แบบคนขาย<select id="vKind"><option value="">— ไม่มี —</option>${Object.entries(K).map(([k, o]) => `<option value="${k}" ${cur === k ? 'selected' : ''}>${k} · ${o.name}</option>`).join('')}</select></label>
  ${cur ? `<label class="two">หันหน้า<select id="vFace">${[['', 'ตามหน้าร้าน (' + df.face + ')'], ['SW', 'SW ↙'], ['SE', 'SE ↘']].map(([k, l]) => `<option value="${k}" ${(v.face || '') === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
  <div class="row"><button data-vn="-.25,0">◤ u −</button><button data-vn=".25,0">u + ◢</button><button data-vn="0,-.25">◥ v −</button><button data-vn="0,.25">v + ◣</button></div>
  <div class="row"><button id="vReset">⟲ วางหน้าร้านตามค่าเริ่มต้น</button></div>` : ''}`;
  body.querySelector('#vKind').onchange = e => once(() => { if (e.target.value) s.vendor = { ...(s.vendor || {}), kind: e.target.value }; else delete s.vendor })();
  const f = body.querySelector('#vFace'); if (f) f.onchange = e => once(() => { if (e.target.value) s.vendor.face = e.target.value; else delete s.vendor.face })();
  body.querySelectorAll('[data-vn]').forEach(b => b.onclick = once(() => { const [a, c] = b.dataset.vn.split(',').map(Number), d0 = window.vendorDefault(s); s.vendor.du = +((s.vendor.du ?? d0.du) + a).toFixed(2); s.vendor.dv = +((s.vendor.dv ?? d0.dv) + c).toFixed(2) }));
  act('#vReset', once(() => { delete s.vendor.du; delete s.vendor.dv; delete s.vendor.face }))
 }

 function tabFloor(body) {
  const F = M.floor;
  body.innerHTML = `<label class="two">ชื่อแผนที่<input type="text" id="fName" value="${M.name}"></label><label class="two">คำอธิบาย<input type="text" id="fSub" value="${M.sub||''}"></label>
  <p class="sub">ลาก <b style="color:#7fe3ff">มุมสีฟ้า</b> บนแผนที่เพื่อขยาย/หดพื้น</p>${sl('fw','กว้างพื้น',F.w,3,16,.5)}${sl('fd','ลึกพื้น',F.d,3,16,.5)}
  <label class="two">ลายพื้น<select id="fTex">${[['paving','ดินอัด'],['soil','ดิน'],['grass','หญ้า'],['ground/cobble.png','หินก้อน'],['ground/plaza-slabs.png','แผ่นหิน'],['plank','พื้นไม้']].map(([k,l])=>`<option value="${k}" ${F.tex===k?'selected':''}>${l}</option>`).join('')}</select></label>
  <label class="chk"><input type="checkbox" id="fWalls" ${F.walls?'checked':''}> ผนังด้านหลัง (ในอาคาร)</label>
  <label class="two">รั้วรอบขอบพื้น<select id="fFence">${[['','ไม่มี'],['wood','รั้วไม้'],['stone','กำแพงหินเตี้ย'],['hedge','แนวพุ่มไม้'],['flowers','แปลงดอกไม้']].map(([k,l])=>`<option value="${k}" ${(F.fence||'')===k?'selected':''}>${l}</option>`).join('')}</select></label>
  <p class="sub">รั้วล้อมขอบพื้นให้อัตโนมัติ · เว้นช่องที่ทางออก และตรงที่วาดถนน (🖌 วาดพื้น) ตัดผ่านขอบ · ถ้ามีผนัง จะล้อมเฉพาะด้านที่ไม่มีผนัง</p>`;
  body.querySelector('#fName').onchange = e => once(() => M.name = e.target.value.trim() || M.name)();
  body.querySelector('#fSub').onchange = e => once(() => M.sub = e.target.value.trim())();
  body.querySelector('#fTex').onchange = e => once(() => F.tex = e.target.value)();
  body.querySelector('#fWalls').onchange = e => once(() => F.walls = e.target.checked)();
  body.querySelector('#fFence').onchange = e => once(() => { if (e.target.value) F.fence = e.target.value; else delete F.fence })();
  sliders((k, v) => {
   F[k === 'fw' ? 'w' : 'd'] = v;
   dirty = true
  })
 }

 function tabExit(body) {
  body.innerHTML = `<p class="sub">ลาก <b style="color:#e8a04a">หมุดส้ม</b> ไปวางที่ทางออก · ตัวเอกเริ่มที่นี่เมื่อเข้าแผนที่ และเดินมาที่นี่เพื่อกลับหมู่บ้าน</p><div class="row"><button id="xReset">คืนทางออกเดิม</button></div>`;
  act('#xReset', once(() => M.exit = copy(DEFAULTS[PLACE].exit)))
 }

 function tabProps(body, props, owner) {
  const sel = place.sel;
  if (sel.length === 1) {
   const i = sel[0],
    o = M.props[i];
   body.innerHTML = `<div class="row" style="margin-top:0"><button id="pBack">← ของประดับทั้งหมด</button></div><b class="sec">${propName(o)}</b>
   <div class="art">${window.PieceDetail?.gauge?.(window.ArtFrames?.chkOf ? window.ArtFrames.chkOf(o, window.ArtFrames.isOwn(o)) : o.chk) || ''}<span class="th" id="pTh"></span><div><button id="pSwap">เปลี่ยนภาพ…</button> <button id="pDetail">🔍 แก้ละเอียด…</button></div></div>
   ${sl('width','ความกว้างภาพ',o.width||110,30,700,5)}${sl('s','ขนาด',o.s||1,.2,4,.05,pct)}${slantRows(o)}${zRow('pz1','ชั้นของชิ้นนี้',o.z||0,o.owner?'ในจุดทำงานนี้ · จุดทำงาน = '+(stOf(o.owner)?.z||0):'ของประดับทั่วไป (ไม่อยู่ในชุดจุดทำงาน)')}
   <label class="chk"><input type="checkbox" id="pFlip" ${o.f?'checked':''}> กลับด้าน</label>${groupHtml(1)}
   <div class="row"><button id="pDup">ทำสำเนา</button><button id="pDel">ลบ (Delete)</button></div><div class="row"><button id="pSavePrefab">บันทึกเป็นชุด</button><button id="pUsePrefab">วางชุดที่บันทึก</button></div><p class="sub">ลากบนแผนที่เพื่อย้าย · ลูกศร = ขยับทีละ ¼ ช่อง · R หมุน · F กลับด้าน</p>`;
   thumbInto(body.querySelector('#pTh'), o.art, o.width || 110);
   act('#pBack', () => {
    place.sel = [];
    render()
   });
   act('#pDetail', () => window.PieceDetail?.open(i));
   act('#pSwap', () => openArtPicker('เปลี่ยนภาพ', o.art, a => once(() => { if (/^code:/.test(o.art || '') && !/^code:/.test(a) && typeof artWidth === 'function') o.width = artWidth(a); o.art = a; if (window.AssetSize?.get(artSrc(a))) { o.width = startW(a); o.s = 1 } })()));
   body.querySelector('#pFlip').onchange = e => once(() => o.f = e.target.checked || undefined)();
   act('#pDup', once(() => {
    M.props.push({
     ...copy(o),
     u: o.u + .75,
     v: o.v + .75
    });
    place.sel = [M.props.length - 1]
   }));
   act('#pDel', delProps);
   act('#pSavePrefab',savePrefab);act('#pUsePrefab',openPrefabPicker);bindGroup();bindZ('pz1',d=>{o.z=Math.max(-20,Math.min(20,(o.z||0)+d));if(!o.z)delete o.z});
   bindSlant(body, o);
   sliders((k, v) => o[k] = v, k => { if (sizeKey(k)) recSize(o) });
   return
  }
  body.innerHTML = `<p class="sub">คลิกชิ้นบนแผนที่หรือในรายการ · Shift+คลิก = เลือกหลายชิ้น${sel.length>1?` · <b>เลือก ${sel.length} ชิ้น</b> ลากชิ้นใดก็ได้เพื่อย้ายทั้งกลุ่ม`:''}</p>
  <div class="row"><button id="pAdd" style="background:#4f7a3c;border-color:#b8d39a">＋ เพิ่มของประดับ…</button><button id="pUsePrefab">วางชุด</button><button id="pSavePrefab">บันทึกชุด</button>${sel.length>1?'<button id="pDelAll">ลบที่เลือก</button><button id="pNone">เลิกเลือก</button>':''}<button id="pAll">เลือกทั้งหมด</button></div>${sel.length>1?groupHtml(sel.length):`<div class="row"><button id="gPaste">วางที่คัดลอก <small>Ctrl+V</small></button></div>`}
  <div class="items">${props.map(([o,i])=>`<button data-i="${i}" class="${sel.includes(i)?'on':''}"><span class="mini"></span><span style="flex:1">${propName(o)}</span></button>`).join('')||'<p class="sub">ยังไม่มีของประดับ</p>'}</div>`;
  body.querySelectorAll('[data-i]').forEach(b => {
   const i = +b.dataset.i;
   thumbInto(b.querySelector('.mini'), M.props[i].art, M.props[i].width || 110);
   b.onmouseenter = () => hoverProp = i;
   b.onmouseleave = () => hoverProp = null;
   b.onclick = e => {
    if (e.shiftKey) {
     const k = sel.indexOf(i);
     if (k < 0) sel.push(i);
     else sel.splice(k, 1)
    } else place.sel = [i];
    render()
   }
  });
  act('#pDelAll', delProps);bindGroup();act('#pAll',()=>{place.sel=props.map(([,i])=>i);render()});
  act('#pNone', () => {
   place.sel = [];
   render()
  });
  act('#pSavePrefab',savePrefab);act('#pUsePrefab',openPrefabPicker);
  act('#pAdd', () => openArtPicker('เพิ่มของประดับ', '', a => once(() => {
   const s = owner && stOf(owner),
    at = s ? {
     u: s.u + s.w + .8,
     v: s.v + s.d + .4
    } : {
     u: 1,
     v: 1
    };
   M.props.push({
    art: a,
    u: q4(at.u),
    v: q4(at.v),
    s: 1,
    ...(startW(a) !== 110 ? { width: startW(a) } : {}),   /* v98.434 · the picture's own starting width (110 = the old default, left out) */
    ...(owner ? {
     owner
    } : {})
   });
   place.sel = [M.props.length - 1];
   status('วางของใหม่แล้ว · ลากไปวางตำแหน่งที่ต้องการ')
  })()))
 }

 // keep the panel in step (undo, test toggle…)
 let sig = '';
 (function tick() {
  const n = [editing, tool, place?.type, place?.id, place?.tab, place?.sel.join(), undoS.length, redoS.length, M.stations.length, M.props.length].join('|');
  if (n !== sig && !sliding && !document.querySelector('dialog[open]') && !panel.contains(document.activeElement)) {
   sig = n;
   render()
  }
  requestAnimationFrame(tick)
 })();

 window.PlaceBuild = {
  drawObj,
  overlay,
  drawHero: PB_ART.drawHero,
  render,
  /* v98.292 · bridge for js/piece-detail.js: a prop of this sub-map (key = index in M.props) */
  detail: (() => {
   /* v98.702 · keys: '<index>' = a loose prop · 'st:<id>' = a station (work point): frames are its own (no picture template), red frame = what blocks walking (default = the old box ±w ±d) */
   let curKey = '';
   const isSt = k => String(k).startsWith('st:'), stOfKey = k => M.stations.find(x => x.id === String(k).slice(3));
   const STF = ['sw', 'sh', 'orderU', 'orderV', 'zo', 'zb', 'fw', 'fh', 'blockU', 'blockV'];
   /* v98.723 · stations can follow their PICTURE's frame template too (ArtFrames keyed by s.art): own frame fields (or s.fo) win, then the template, then the old box (±w ±d) */
   const STFR = ['sw', 'sh', 'orderU', 'orderV', 'zo', 'zb', 'fw', 'fh', 'blockU', 'blockV', 'block'];
   const stOwn = s => !!s.fo || STFR.some(k => s[k] != null && !(Array.isArray(s[k]) && !s[k].length));
   const stTpl = s => !!(window.ArtFrames && !stOwn(s) && ArtFrames.has(s.art));
   const stBase = s => stTpl(s) ? ArtFrames.effective({ ...s, width: s.width || 120 }) : s;
   const stView = s0 => { const s = stBase(s0), o = { ...s }; if (o.sw == null && o.fw == null && !(o.zo && o.zo.length)) { o.sw = s0.w * 2; o.sh = s0.d * 2 } if (o.fw == null && !(o.zb && o.zb.length)) { o.fw = s0.w * 2; o.fh = s0.d * 2 } o.block = s.block !== false; return o };
   const stMaterialize = s => { const v = stView(s); for (const k of STFR) if (s[k] == null && v[k] != null) s[k] = Array.isArray(v[k]) ? v[k].map(c => [...c]) : v[k]; if (s.block == null) s.block = true; s.fo = true };
   const stFrames = {
    autoNote: 'ตามกรอบเดิมของจุดนี้',
    state: key => { const s = stOfKey(key); if (!s || !window.ArtFrames) return null; return { own: stOwn(s), tpl: ArtFrames.has(s.art), uses: M.stations.filter(x => x.art === s.art && !stOwn(x)).length } },
    saveToArt: key => { const s = stOfKey(key), AF = window.ArtFrames; if (!s || !AF) return; checkpoint(); AF.saveFrom({ ...stView(s), art: s.art, width: s.width || 120, s: s.s, f: s.f }); recSize({ art: s.art, width: s.width || 120, s: s.s }); for (const k of [...STFR, 'fo']) delete s[k]; dirty = true; save(); render() },
    useArt: key => { const s = stOfKey(key); if (!s) return; checkpoint(); for (const k of [...STFR, 'fo']) delete s[k]; dirty = true; save(); render() }
   };
   const propDetail = {
    caps: { rot: false, slant: false, note: 'แมพย่อย: ยังไม่ตั้งกรอบ = เรียงตามความลึก (y) เหมือนเดิม · กรอบฟ้า = ใครอยู่หน้า/หลังชิ้นนี้ (กฎเดียวกับหมู่บ้าน) · กรอบแดง = ส่วนที่ห้ามเดิน (ติ๊ก "บล็อกเดิน" ถึงจะบล็อก)' },   /* v98.712 · props have the red (walk-block) frame too */
    item: key => { const o = M.props[+key]; return o ? { key, label: propName(o), ax: 0, ay: 0 } : null },
    ov: key => { const o = M.props[+key]; return o ? (window.ArtFrames ? ArtFrames.effective(o) : o) : {} },   /* v98.567 · the window shows the frame the piece really uses (own → picture's template → automatic) */
    edit(key, fn, cp) {
     const o = M.props[+key]; if (!o) return; if (cp) checkpoint();
     const AF = window.ArtFrames, wasOwn = !AF || AF.isOwn(o);
     if (!wasOwn) AF.materialize(o);   // edit on top of what is shown
     fn(o); for (const k of Object.keys(o)) if (o[k] === undefined || o[k] === false) delete o[k];
     if (!wasOwn) { const tmp = { ...o }; AF.strip(tmp); const eff = AF.effective(tmp), same = AF.FIELDS.every(k => JSON.stringify(o[k] ?? null) === JSON.stringify(eff[k] ?? null)); if (same) AF.strip(o); else o.fo = true }   // nothing in the frame really changed → keep following the picture
     dirty = true; save(); render()
    },
    frames: {
     state: key => { const o = M.props[+key], AF = window.ArtFrames; if (!o || !AF) return null; return { own: AF.isOwn(o), tpl: AF.has(o.art) } },
     saveToArt: key => { const o = M.props[+key], AF = window.ArtFrames; if (!o || !AF) return; checkpoint(); AF.saveFrom({ ...o, chk: AF.chkOf ? AF.chkOf(o, AF.isOwn(o)) : o.chk }); recSize(o); /* v98.718 · also the picture's size next to the hero (new pieces of it start at this size) */ AF.strip(o); delete o.chk; propDetail.frames.applyAll(key); dirty = true; save(); render() },
     /* v98.727 · every other piece of this picture drops its own frame and follows the template — on this map and on the other saved sub-maps (the lamp saved once = all lamps, placed before or after) */
     applyAll: key => { const o = M.props[+key], AF = window.ArtFrames; if (!o || !AF) return 0; let n = 0; const art = o.art; checkpoint(); const tc = AF.get?.(art)?.chk; for (const p of M.props) if (p.art === art && (AF.isOwn(p) || (tc && p.chk))) { const own = AF.isOwn(p); AF.strip(p); for (const k of ['sw', 'sh', 'orderU', 'orderV', 'zo', 'cmp']) delete p[k]; if (tc) delete p.chk; if (own) n++ }   /* v98.832 · the picture's ticks come along */
      try { const all = JSON.parse(localStorage.getItem('place-maps-v1') || '{}'), me = window.PLACE_ID || new URLSearchParams(location.search).get('place') || 'market'; let ch = false; for (const [id, m] of Object.entries(all)) { if (id === me || !m?.props) continue; for (const p of m.props) if (p.art === art && (AF.isOwn(p) || (tc && p.chk))) { const own = AF.isOwn(p); AF.strip(p); for (const k of ['sw', 'sh', 'orderU', 'orderV', 'zo', 'cmp']) delete p[k]; if (tc) delete p.chk; if (own) n++; ch = true } } if (ch) localStorage.setItem('place-maps-v1', JSON.stringify(all)) } catch (e) { }
      dirty = true; save(); return n },
     useArt: key => { const o = M.props[+key], AF = window.ArtFrames; if (!o || !AF) return; checkpoint(); AF.strip(o); dirty = true; save(); render() }
    }
   };
   return {
    get caps() { return isSt(curKey) ? { rot: false, slant: false, note: 'จุดทำงาน: กรอบฟ้า = ใครอยู่หน้า/หลังแผงนี้ · กรอบแดง = ส่วนที่ห้ามเดิน (ค่าเริ่มต้น = กรอบเดิมของจุดนี้) · ติ๊ก "บล็อกเดิน" ออก = เดินทะลุได้' } : propDetail.caps },
    get frames() { return isSt(curKey) ? (window.ArtFrames ? stFrames : null) : propDetail.frames },
    item: key => { curKey = String(key); if (isSt(key)) { const s = stOfKey(key); return s ? { key, label: s.name || propName(s), ax: 0, ay: 0 } : null } return propDetail.item(key) },
    ov: key => { curKey = String(key); if (isSt(key)) { const s = stOfKey(key); return s ? stView(s) : {} } return propDetail.ov(key) },
    edit(key, fn, cp) {
     if (!isSt(key)) return propDetail.edit(key, fn, cp);
     const s = stOfKey(key); if (!s) return; if (cp) checkpoint();
     stMaterialize(s); fn(s); for (const k of Object.keys(s)) if (s[k] === undefined || (s[k] === false && k !== 'block')) delete s[k];
     dirty = true; save(); render()
    },
    get frameFields() { return STF },
    check: key => { const o = isSt(key) ? stOfKey(key) : M.props[+key]; if (!o) return {}; const AF = window.ArtFrames; return !isSt(key) && AF?.chkOf ? AF.chkOf(o, AF.isOwn(o)) : (o.chk || {}) },   /* v98.832 · a prop with no ticks of its own shows its picture's */
    setCheck(key, f, v) { const o = isSt(key) ? stOfKey(key) : M.props[+key]; if (!o) return; const AF = window.ArtFrames, c = { ...(!isSt(key) && AF?.chkOf ? AF.chkOf(o, AF.isOwn(o)) : (o.chk || {})) }; if (v) c[f] = 1; else delete c[f]; if (Object.keys(c).length) o.chk = c; else delete o.chk; dirty = true; save(); render() },
    /* v98.736 · where the picture's light points (js/art-lights.js) are inside the piece window: picture fraction ⇄ the window's local pixels (same geometry as drawTo) */
    lightMap(key) {
     const st = isSt(key), s = st ? stOfKey(key) : M.props[+key]; if (!s || !s.art || /^code:/.test(s.art) || typeof artLightMap !== 'function') return null;
     const ov = st ? stView(s) : propDetail.ov(key), m = artLightMap(s.art, 0, 0, (st ? s.width : ov.width) || (st ? 120 : 110), (st ? s.s : ov.s) || 1, st ? s.f : ov.f, ov); if (!m) return null;
     const p0 = project(0, 0), inv = m.M.inverse();
     return { art: s.art, hero: window.AssetSize ? AssetSize.heroPx('place') : 144,
      toLocal: (fx, fy) => { const P = m.M.transformPoint({ x: m.x + fx * m.w, y: m.y + fy * m.h }); return { x: P.x - p0.x, y: P.y - p0.y } },
      toFrac: (x, y) => { const P = inv.transformPoint({ x: x + p0.x, y: y + p0.y }); return { x: (P.x - m.x) / m.w, y: (P.y - m.y) / m.h } } }
    },
    drawTo(q, E, ov) { const main = g; g = q; try { q.save(); const p0 = project(0, 0); q.translate(-p0.x, -p0.y); const o = isSt(E.key) ? ov : ov; drawArt(isSt(E.key) ? stOfKey(E.key)?.art : ov.art, 0, 0, (isSt(E.key) ? stOfKey(E.key)?.width : ov.width) || (isSt(E.key) ? 120 : 110), (isSt(E.key) ? stOfKey(E.key)?.s : ov.s) || 1, isSt(E.key) ? stOfKey(E.key)?.f : ov.f, 0, null, o); q.restore() } catch (e) { } finally { g = main } }
   }
  })(),
  enter,
  leave: () => leave(true),
  state: () => ({
   tool,
   editing,
   place: place && {
    type: place.type,
    id: place.id,
    tab: place.tab,
    sel: [...place.sel]
   }
  })
 };
 setTimeout(() => {
  fitView();
  render()
 }, 0)
})();
// outside the editor page the draw hooks still exist but do nothing special
window.PlaceBuild = window.PlaceBuild || {
 drawObj: o => o.draw(),
 overlay: () => {},
 drawHero: PB_ART.drawHero,
 render: () => {}
};
