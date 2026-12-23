/* v98.1576 · the game moved from GitHub Pages to Cloudflare (saves belong to a web address, so they do not follow by themselves).
   Old address: a card tells the player the new address and can send the save there. New address opened by that card (?movesave=1): receives the save.
   The two windows talk by postMessage, each checks the other's exact origin. The editor's GitHub token is never sent. */
(function () {
'use strict';
const OLD = 'https://ekkavish31.github.io', NEW = 'https://agrenor.ekkavish31.workers.dev', FORMAT = 'agrenor-save-move', PRIVATE = ['projectA.github'];
const here = location.origin; if (here !== OLD && here !== NEW) return;
const receiving = here === NEW && new URLSearchParams(location.search).get('movesave') === '1'; if (here === NEW && !receiving) return;

function card(title, text, buttons) {
  document.getElementById('siteMove')?.remove();
  const box = document.createElement('div'); box.id = 'siteMove'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', title);
  box.innerHTML = `<style>#siteMove{position:fixed;inset:0;z-index:2147482000;display:grid;place-items:center;background:#1a120bb0;font:16px/1.6 AgThai,"Noto Sans Thai",system-ui,sans-serif}
#siteMove .pn{box-sizing:border-box;width:min(560px,94vw);border:44px solid transparent;border-image:url(assets/ui/va-frame.webp) 128 fill/44px stretch;color:#493019;text-align:center}
#siteMove h2{margin:0 0 6px;font-size:22px;color:#6b2b1c}#siteMove p{margin:0 0 14px}
#siteMove button{display:block;width:100%;margin:8px 0 0;padding:10px 14px;border:1px solid #b98a45;border-radius:10px;background:#fff6df;color:#493019;font:inherit;cursor:pointer}
#siteMove button.main{background:#7c3222;border-color:#5b2116;color:#fff3d6;font-weight:700}#siteMove button:focus-visible{outline:3px solid #d79b3c;outline-offset:2px}</style><div class="pn"><h2></h2><p></p></div>`;
  const pn = box.querySelector('.pn'); pn.querySelector('h2').textContent = title;
  const say = t => { pn.querySelector('p').textContent = t }; say(text);
  for (const [label, run, main] of buttons) { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; if (main) b.className = 'main'; b.onclick = run; pn.append(b) }
  for (const type of ['keydown', 'keyup', 'pointerdown', 'click']) box.addEventListener(type, e => e.stopPropagation());   /* the title screen behind must not react */
  document.documentElement.append(box);   /* not in body: the title screen hides everything else there */
  pn.querySelector('button')?.focus(); return { say, close: () => box.remove() }
}
const readKeys = () => { const keys = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (!PRIVATE.includes(k)) keys[k] = localStorage.getItem(k) } return keys };

function oldSite() {
  let win = null;
  const c = card('เกมย้ายไปเว็บใหม่แล้ว', 'เว็บนี้จะไม่อัปเดตอีก เล่นต่อได้ที่ agrenor.ekkavish31.workers.dev', [
    ['ย้ายเซฟไปเว็บใหม่', () => { win = window.open(NEW + '/index.html?movesave=1', '_blank'); c.say(win ? 'เปิดเว็บใหม่แล้ว ทำต่อในหน้าต่างนั้น และอย่าเพิ่งปิดหน้านี้' : 'เบราว์เซอร์ไม่ให้เปิดหน้าต่างใหม่ อนุญาตป๊อปอัปแล้วกดอีกครั้ง') }, true],
    ['ไปเว็บใหม่โดยไม่ย้ายเซฟ', () => { location.href = NEW + '/' }],
    ['ดูเว็บเดิมต่อ', () => c.close()]]);
  addEventListener('message', e => {
    if (e.origin !== NEW || !win || e.data?.format !== FORMAT) return;   /* e.source is empty when the new page has already moved on */
    if (e.data.type === 'ready') win.postMessage({ format: FORMAT, type: 'save', keys: readKeys() }, NEW);
    if (e.data.type === 'done') c.say('ย้ายเซฟเรียบร้อย ปิดหน้านี้ได้เลย เซฟเดิมในเว็บนี้ยังอยู่')
  })
}
function newSite() {
  const home = () => location.replace('index.html');
  if (!window.opener) return home();
  const c = card('กำลังรับเซฟจากเว็บเดิม', 'รอสักครู่…', [['ยกเลิก', home]]);
  const ask = () => window.opener?.postMessage({ format: FORMAT, type: 'ready' }, OLD);
  let got = false; ask(); const timer = setInterval(() => got || ask(), 1000);
  const late = setTimeout(() => { if (!got) c.say('ยังไม่ได้รับเซฟ เปิดหน้าเว็บเดิมค้างไว้แล้วกดย้ายเซฟอีกครั้ง') }, 15000);
  addEventListener('message', e => {
    if (got || e.origin !== OLD || e.source !== window.opener || e.data?.format !== FORMAT || e.data.type !== 'save') return;
    const keys = e.data.keys; if (!keys || typeof keys !== 'object' || Object.values(keys).some(v => typeof v !== 'string')) return;
    got = true; clearInterval(timer); clearTimeout(late); const n = Object.keys(keys).length;
    if (!n) { card('ไม่มีเซฟให้ย้าย', 'เว็บเดิมในเบราว์เซอร์นี้ไม่มีเซฟเก็บไว้', [['เริ่มเล่นที่เว็บใหม่', home, true]]); return }
    card('พบเซฟจากเว็บเดิม', 'กดใช้เซฟนี้แล้วเซฟและการตั้งค่าในเว็บใหม่ (ถ้ามี) จะถูกแทนที่', [
      ['ใช้เซฟนี้', () => {
        const keep = {}; for (const k of PRIVATE) { const v = localStorage.getItem(k); if (v !== null) keep[k] = v }
        try { window.SaveBackup.restore({ ...keys, ...keep }) } catch (err) { card('ย้ายเซฟไม่ได้', err.message, [['กลับไปหน้าเกม', home, true]]); return }
        window.opener?.postMessage({ format: FORMAT, type: 'done' }, OLD); home()
      }, true],
      ['ไม่ใช้ เก็บของเว็บใหม่ไว้', home]])
  })
}
const start = here === OLD ? oldSite : newSite;
if (document.readyState === 'loading') addEventListener('DOMContentLoaded', start); else start();
})();
