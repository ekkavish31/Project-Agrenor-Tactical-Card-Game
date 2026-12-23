/* v98.397 NPC emote — the mood emoji and the speech bubble used when villagers talk WITHOUT the conversation screen
   (lines said aloud in town and indoors). One place so town (js/town-npcs.js) and rooms (js/interior.js) look the same.
     NpcEmote.pick(text)                     → an emoji that fits the line (keywords; falls back to ❗ ❓ 💭 💬)
     NpcEmote.idle({walking, period, near})  → an emoji for a villager who says nothing (hums, thinks, waves, yawns)
     NpcEmote.bubble(g, x, tipY, text, o)    → draws the bubble with its tail at (x, tipY); o = { emoji, name, k (1/screen scale), minX, maxX, placed[] }
     NpcEmote.pop(g, x, tipY, emoji, o)      → a small round emoji-only bubble; o = { k, age (ms) }
   The text size is fixed in SCREEN pixels (o.k undoes the map zoom) so it reads the same at any zoom. */
(function (root) {
  'use strict';
  /* v98.1361 · only confident matches get a badge; vague lines show none (the old catch-all 💬 ❗ and one-syllable keywords like กิน/งาน/พร/ไอ้ made the faces look random) */
  const RULES = [
    [/ฮ่า|ฮะฮะ|555|ตลกดี|ดีใจ|ยินดีด้วย|เยี่ยมไปเลย/, '😄'], [/ขอบใจ|ขอบคุณ|ขอบพระคุณ/, '😊'], [/คิดถึง|ที่รัก|หวานใจ/, '🥰'],
    [/กลัว|อันตราย|โจร|สัตว์ร้าย|ปีศาจ|น่าขนลุก/, '😨'], [/โกรธ|โมโห|บ้าเอ๊ย|เหลืออด/, '😠'], [/เศร้า|เสียใจ|ร้องไห้|อาลัย/, '😢'],
    [/เหนื่อย|ง่วง|เมื่อยล้า|หาวนอน|นอนไม่หลับ/, '😩'], [/เหล้า|เบียร์|เอลสด|ดื่มกัน/, '🍺'], [/หิวจัง|อร่อย|ขนมปัง|ซุปร้อน|สตูว์/, '🍞'],
    [/เสียงเพลง|ร้องเพลง|พิณ|ขลุ่ย/, '🎵'], [/ฝนตก|หนาวจัด|อากาศร้อน|หิมะ/, '☁️'], [/เหรียญทอง|ราคา|กำไร|ขายดี/, '💰'],
    [/ตีเหล็ก|ค้อน|ซ่อมแซม|เก็บเกี่ยว/, '🔨'], [/ได้ยินว่า|เขาลือ|เขาว่ากันว่า/, '👂'], [/สวดมนต์|ภาวนา|วิหาร/, '🙏'], [/สวัสดี|อรุณสวัสดิ์|ราตรีสวัสดิ์|หวัดดี/, '👋']
  ];
  function pick(text) { const s = String(text || ''); for (const [re, e] of RULES) if (re.test(s)) return e; return /[?？]|ไหมนะ|หรือเปล่า|เหรอ\?/.test(s) ? '❓' : '' }
  function idle(o = {}) { const L = o.near ? ['👋', '😊', '👋'] : o.walking ? ['🎵', '💭', '😊', '🎵'] : ['💭', '😌', '🤔', '🎵']; if (o.period === 'evening' || o.period === 'night') L.push('🥱', '🌙'); if (o.period === 'morning') L.push('☀️'); return L[Math.floor(Math.random() * L.length)] }
  const SIZE = .5;   /* v98.1580 · bubbles over heads at half their old size (text, frame, tail and emoji together) */
  const EMOJI = '"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
  function wrap(g, txt, maxW) { const lines = []; let cur = ''; for (const ch of [...String(txt)]) { if (ch === '\n') { lines.push(cur); cur = ''; continue } if (cur && g.measureText(cur + ch).width > maxW) { lines.push(cur); cur = ch.trim() ? ch : '' } else cur += ch } if (cur) lines.push(cur); return lines }
  const paper = typeof Image !== 'undefined' ? new Image() : null;
  if(paper)paper.src='assets/ui/ivory-plain.webp';
  function paperFrame(g,x,y,w,h,k){
    if(!paper?.complete||!paper.naturalWidth)return false;
    const sw=paper.naturalWidth,sh=paper.naturalHeight,bx=sw*.03,by=sh*.03,d=Math.min(8*k,w/3,h/3);
    const Sx=[0,bx,sw-bx,sw],Sy=[0,by,sh-by,sh],Dx=[x,x+d,x+w-d,x+w],Dy=[y,y+d,y+h-d,y+h];
    for(let j=0;j<3;j++)for(let i=0;i<3;i++)g.drawImage(paper,Sx[i],Sy[j],Sx[i+1]-Sx[i],Sy[j+1]-Sy[j],Dx[i],Dy[j],Dx[i+1]-Dx[i],Dy[j+1]-Dy[j]);
    return true;
  }
  function bubble(g, x, tipY, text, o = {}) {
    const view=g.getTransform?.();if(!o.free&&view&&g.canvas&&view.a>0&&view.d>0)o={minX:(8*(root.devicePixelRatio||1)-view.e)/view.a,maxX:(g.canvas.width-(o.edgeR||8)*(root.devicePixelRatio||1)-view.e)/view.a,minY:(8*(root.devicePixelRatio||1)-view.f)/view.d,...o};
    const k = (o.k || 1) * SIZE, F = 18 * k, NF = 14 * k, LH = 26 * k, PAD = 13 * k, maxW = Math.max(60*k,Math.min(300*k,(o.maxX??Infinity)-(o.minX??0)-60*k)), ER = o.emoji ? 19 * k : 0;
    g.save(); g.font = `600 ${F}px VillageThai,AgThai,system-ui,"Noto Sans Thai",sans-serif`;
    const lines = wrap(g, text, maxW), nameW = o.name ? (g.font = `800 ${NF}px VillageThai,AgThai,system-ui,sans-serif`, g.measureText(o.name).width) : 0; g.font = `600 ${F}px VillageThai,AgThai,system-ui,"Noto Sans Thai",sans-serif`;
    const w = Math.max(nameW, ...lines.map(l => g.measureText(l).width), 60 * k) + PAD * 2, h = lines.length * LH + PAD * 1.5 + (o.name ? NF + 5 * k : 0), tail = 11 * k;
    let bx = x - w / 2, by = tipY - tail - h; if (o.minX != null) bx = Math.max(o.minX + ER, bx); if (o.maxX != null) bx = Math.min(o.maxX - w, bx);
    if(o.minY!=null)by=Math.max(o.minY+ER,by);
    if (o.placed) { for (let n = 0; n < 8; n++) { const hit = o.placed.find(r => bx < r.x + r.w + 4 * k && bx + w + 4 * k > r.x && by < r.y + r.h + 4 * k && by + h + 4 * k > r.y); if (!hit) break; by = hit.y - h - 10 * k } if (o.minY != null) by = Math.max(o.minY + ER, by); o.placed.push({ x: bx, y: by, w, h }) }
    g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 10 * k; g.shadowOffsetY = 3 * k;
    g.fillStyle = '#fffaeb'; g.strokeStyle = '#6b4a22'; g.lineWidth = 2.2 * k; if(!paperFrame(g,bx,by,w,h,k)){g.beginPath(); g.roundRect(bx, by, w, h, 8 * k); g.fill(); g.shadowColor = 'transparent'; g.stroke()}g.shadowColor='transparent';
    const tx = Math.max(bx + 16 * k, Math.min(bx + w - 16 * k, x)); g.beginPath(); g.moveTo(tx - 9 * k, by + h - 1 * k); g.lineTo(x, by + h + tail); g.lineTo(tx + 9 * k, by + h - 1 * k); g.closePath(); g.fill(); g.beginPath(); g.moveTo(tx - 9 * k, by + h); g.lineTo(x, by + h + tail); g.lineTo(tx + 9 * k, by + h); g.stroke();
    g.textAlign = 'left'; g.textBaseline = 'alphabetic'; let ty = by + PAD * .75;
    if (o.name) { g.font = `800 ${NF}px VillageThai,AgThai,system-ui,sans-serif`; g.fillStyle = '#9a4a14'; g.fillText(o.name, bx + PAD, ty + NF); ty += NF + 5 * k }
    g.font = `600 ${F}px VillageThai,AgThai,system-ui,"Noto Sans Thai",sans-serif`; g.fillStyle = '#2b1c0a'; lines.forEach((l, i) => g.fillText(l, bx + PAD, ty + LH * (i + .78)));
    if (o.emoji) badge(g, bx + 2 * k, by + 2 * k, ER, o.emoji, k);
    g.restore(); return { x: bx, y: by, w, h };
  }
  function badge(g, cx, cy, r, emoji, k) { g.save(); g.fillStyle = '#f4e8cb'; g.strokeStyle = '#9d793e'; g.lineWidth = 2.2 * k; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.stroke(); g.font = `${r * 1.25}px ${EMOJI}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2b1c0a'; g.fillText(emoji, cx, cy + r * .08); g.restore() }
  function pop(g, x, tipY, emoji, o = {}) { const k = (o.k || 1) * SIZE, age = o.age ?? 999, s = age < 220 ? .4 + .6 * (age / 220) + .25 * Math.sin(age / 220 * Math.PI) : 1, r = 20 * k * s, cy = tipY - 10 * k - r + Math.sin((age || 0) * .005) * 2 * k;
    g.save(); g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 8 * k; g.fillStyle = '#fffaeb'; g.beginPath(); g.moveTo(x - 6 * k, cy + r * .8); g.lineTo(x, tipY); g.lineTo(x + 6 * k, cy + r * .8); g.fill(); g.restore(); badge(g, x, cy, r, emoji, k) }
  root.NpcEmote = { pick, idle, bubble, pop, badge };
})(globalThis);
